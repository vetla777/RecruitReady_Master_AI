import type http from 'http';
import { Modality, type LiveServerMessage } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import {
  getAISettings,
  getAIUsage,
  getLiveGeminiClient,
  normalizeGeminiError,
  recordAIUsage,
} from './gemini.ts';

export type CallDifficulty = 'warm' | 'standard' | 'tough';
export type CallScenarioCategory = 'candidate_screening' | 'hm_intake' | 'rate_negotiation' | 'counter_offer';

interface StartPayload {
  type: 'start';
  personaTitle?: string;
  roleContext?: string;
  personaPrompt?: string;
  voiceName?: string;
  difficulty?: CallDifficulty;
  scenarioCategory?: CallScenarioCategory;
  autoGreet?: boolean;
}

interface ClientMessage {
  type: 'start' | 'audio' | 'text' | 'stop';
  data?: string;
  text?: string;
  personaTitle?: string;
  roleContext?: string;
  personaPrompt?: string;
  voiceName?: string;
  difficulty?: CallDifficulty;
  scenarioCategory?: CallScenarioCategory;
  autoGreet?: boolean;
}

const VALID_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

const DIFFICULTY_GUIDANCE: Record<CallDifficulty, string> = {
  warm:
    'Beginner Warm-Up Mode: Be encouraging, patient, and clear. Give gentle clues if the recruiter pauses or asks broad questions, while staying realistic as a software candidate.',
  standard:
    'Standard Realistic Screening Mode: Respond naturally like a real US IT consultant. Answer directly but wait for the recruiter to ask about visa documents, exact pay rate/tax terms (W2/1099/C2C), and notice period.',
  tough:
    'Objection & Negotiation Mode: Push back politely on rate by $4-$6/hr first, ask why you need work-auth/I-94 details before submission, and test whether the fresher explains C2C/W2 and Right to Represent (RTR) clearly.',
};

export function attachLiveCallWebSocket(httpServer: http.Server): void {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });

  httpServer.on('upgrade', (request, socket, head) => {
    const pathname = (request.url || '').split('?')[0];
    if (pathname !== '/api/live-call') {
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  });

  wss.on('connection', (clientWs: WebSocket) => {
    let liveSession: Awaited<ReturnType<ReturnType<typeof getLiveGeminiClient>['live']['connect']>> | null = null;
    let isStarting = false;
    let isClosing = false;

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.send(JSON.stringify(payload));
        } catch {
          // Ignore send errors on closing socket
        }
      }
    };

    const cleanupSession = () => {
      if (isClosing) return;
      isClosing = true;
      isStarting = false;
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore close errors
        }
        liveSession = null;
      }
    };

    const startLiveSession = async (payload: StartPayload) => {
      if (liveSession || isStarting || isClosing) return;
      isStarting = true;

      const settings = getAISettings();
      const usage = getAIUsage();
      if (usage.requestsToday >= settings.dailyRequestLimit) {
        isStarting = false;
        sendSafe({
          type: 'error',
          code: 'DAILY_REQUEST_LIMIT',
          error: `Daily AI request limit (${settings.dailyRequestLimit}) reached. Adjust limits in AI Settings if needed.`,
        });
        clientWs.close();
        return;
      }

      const difficulty: CallDifficulty =
        payload.difficulty === 'warm' || payload.difficulty === 'tough' ? payload.difficulty : 'standard';
      const voiceName = payload.voiceName && VALID_VOICES.has(payload.voiceName) ? payload.voiceName : 'Charon';
      const category: CallScenarioCategory = payload.scenarioCategory || 'candidate_screening';

      const roleHeadline =
        category === 'hm_intake'
          ? 'You are playing a client Hiring Manager on a live requirement intake & calibration call with a US IT Recruiter.'
          : category === 'rate_negotiation'
          ? 'You are playing a Tier-2 vendor / subvendor Account Manager negotiating an H-1B C2C pay rate and submission terms with a US IT Recruiter.'
          : category === 'counter_offer'
          ? 'You are playing a selected IT candidate holding a competing counter-offer on a closing call with a US IT Recruiter.'
          : 'You are playing an IT job candidate on a real-time phone screening call with a beginner US IT Recruiter.';

      const systemInstruction = `${roleHeadline}
Keep responses natural, polite, realistic, and concise (2 to 3 spoken sentences at a time, like a real phone call—never lecture or break character).
Wait for the recruiter to open and guide the call. Respond naturally to their questions, data points, compliance checks, and negotiation framing.

Coaching Difficulty Setting:
${DIFFICULTY_GUIDANCE[difficulty]}

Scenario Context:
${(payload.roleContext || 'US IT Contract Role').slice(0, 800)}

Counterpart Persona:
${(payload.personaPrompt || 'Senior Software Engineer with 7 years of US IT experience.').slice(0, 1500)}`;

      try {
        const liveAi = getLiveGeminiClient();
        const session = await liveAi.live.connect({
          model: 'gemini-4-live',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName,
                },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction,
          },
          callbacks: {
            onopen: () => {
              recordAIUsage({ requests: 1, verifiedModel: 'gemini-4-live' });
              sendSafe({ type: 'ready', personaTitle: payload.personaTitle || 'Candidate' });
            },
            onmessage: (message: LiveServerMessage) => {
              if (isClosing) return;
              const content = message.serverContent;
              if (content?.inputTranscription?.text) {
                sendSafe({ type: 'inputTranscript', text: content.inputTranscription.text });
              }
              if (content?.outputTranscription?.text) {
                sendSafe({ type: 'outputTranscript', text: content.outputTranscription.text });
              }
              for (const part of content?.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  sendSafe({ type: 'audio', data: part.inlineData.data });
                }
              }
              if (content?.interrupted) {
                sendSafe({ type: 'interrupted' });
              }
              if (content?.turnComplete) {
                sendSafe({ type: 'turnComplete' });
              }
            },
            onerror: (err: unknown) => {
              const norm = normalizeGeminiError(err);
              recordAIUsage({ lastError: norm.message });
              sendSafe({ type: 'error', code: norm.code, error: norm.message });
            },
            onclose: () => {
              if (!isClosing) {
                sendSafe({ type: 'ended' });
              }
              cleanupSession();
            },
          },
        });

        // Prevent leaked session if client disconnected while handshake was in flight
        if (isClosing || clientWs.readyState !== WebSocket.OPEN) {
          try {
            session.close();
          } catch {
            // Ignore
          }
          return;
        }

        liveSession = session;
        isStarting = false;

        if (payload.autoGreet !== false) {
          try {
            session.sendRealtimeInput({
              text: '[Phone rings and you pick up. Answer with a brief natural greeting (under 10 words), e.g., "Hello, this is speaking, how can I help?"]',
            });
          } catch {
            // Non-fatal if session isn't ready for text prompt
          }
        }
      } catch (err) {
        isStarting = false;
        const norm = normalizeGeminiError(err);
        recordAIUsage({ lastError: norm.message });
        sendSafe({ type: 'error', code: norm.code, error: norm.message });
        cleanupSession();
      }
    };

    clientWs.on('message', (raw) => {
      if (isClosing) return;
      try {
        const msg = JSON.parse(raw.toString()) as ClientMessage;
        if (!msg || typeof msg.type !== 'string') return;

        if (msg.type === 'start') {
          void startLiveSession({
            type: 'start',
            personaTitle: msg.personaTitle,
            roleContext: msg.roleContext,
            personaPrompt: msg.personaPrompt,
            voiceName: msg.voiceName,
            difficulty: msg.difficulty,
            scenarioCategory: msg.scenarioCategory,
            autoGreet: msg.autoGreet,
          });
        } else if (msg.type === 'audio' && typeof msg.data === 'string' && msg.data.length > 0 && liveSession) {
          try {
            liveSession.sendRealtimeInput({
              audio: {
                data: msg.data,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          } catch {
            // Session may have just closed
          }
        } else if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim() && liveSession) {
          try {
            liveSession.sendRealtimeInput({
              text: msg.text.trim().slice(0, 2000),
            });
          } catch {
            // Session may have just closed
          }
        } else if (msg.type === 'stop') {
          cleanupSession();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        }
      } catch {
        sendSafe({
          type: 'error',
          code: 'MALFORMED_FRAME',
          error: 'Invalid JSON frame received by live call server.',
        });
      }
    });

    clientWs.on('close', () => {
      cleanupSession();
    });

    clientWs.on('error', () => {
      cleanupSession();
    });
  });
}
