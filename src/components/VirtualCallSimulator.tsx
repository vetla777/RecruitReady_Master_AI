import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  History,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { MOCK_CALL_PERSONAS } from '../data/practiceData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { TopicArea, VirtualCallRecord } from '../types';
import { FormattedText } from './FormattedText';

export type CallDifficulty = 'warm' | 'standard' | 'tough';

interface VirtualCallSimulatorProps {
  onRecordPracticeScore: (
    category: 'jd' | 'boolean' | 'visa' | 'resume' | 'screening',
    scorePercent: number,
    mistakeArea?: TopicArea
  ) => void;
  onCallCompleted: () => void;
  selectedPersonaIdx?: number;
  onSelectPersonaIdx?: (idx: number) => void;
}

interface TranscriptLine {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

type CallStatus = 'idle' | 'connecting' | 'connected' | 'ended';

function downsampleBuffer(buffer: Float32Array, inputRate: number, targetRate = 16000): Float32Array {
  if (!inputRate || inputRate === targetRate) return buffer;
  if (inputRate < targetRate) return buffer;
  const ratio = inputRate / targetRate;
  const newLength = Math.max(1, Math.round(buffer.length / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(buffer.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += buffer[j];
      count += 1;
    }
    result[i] = count > 0 ? sum / count : buffer[Math.min(start, buffer.length - 1)];
  }
  return result;
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function pcm16Base64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function extractNumericScore(feedback: string): number {
  const slashMatch = feedback.match(/(\d{1,3})\s*\/\s*100/);
  if (slashMatch) {
    return Math.max(0, Math.min(100, Number(slashMatch[1])));
  }
  const outOfMatch = feedback.match(/(\d{1,3})\s+out\s+of\s+100/i);
  if (outOfMatch) {
    return Math.max(0, Math.min(100, Number(outOfMatch[1])));
  }
  const pctMatch = feedback.match(/score\s*[:\-]?\s*(\d{1,3})\s*%/i);
  if (pctMatch) {
    return Math.max(0, Math.min(100, Number(pctMatch[1])));
  }
  return 75;
}

export function VirtualCallSimulator({
  onRecordPracticeScore,
  onCallCompleted,
  selectedPersonaIdx,
  onSelectPersonaIdx,
}: VirtualCallSimulatorProps) {
  const { user, authReady, ensureUserProfile, signInWithGoogle } = useAuth();

  const [internalPersonaIdx, setInternalPersonaIdx] = useState(0);
  const personaIdx = selectedPersonaIdx ?? internalPersonaIdx;
  const setPersonaIdx = (idx: number) => {
    setInternalPersonaIdx(idx);
    onSelectPersonaIdx?.(idx);
  };

  const [difficulty, setDifficulty] = useState<CallDifficulty>('warm');
  const [autoGreet, setAutoGreet] = useState(true);
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micLevel, setMicLevel] = useState(0);

  const [testingHardware, setTestingHardware] = useState(false);
  const [hardwareStatus, setHardwareStatus] = useState<string | null>(null);

  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [textInput, setTextInput] = useState('');
  const [textSending, setTextSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [evalFeedback, setEvalFeedback] = useState<string | null>(null);
  const [evalScore, setEvalScore] = useState<number | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [savedCallHistory, setSavedCallHistory] = useState<VirtualCallRecord[]>([]);
  const [expandedCallId, setExpandedCallId] = useState<string | null>(null);
  const [lastCallMode, setLastCallMode] = useState<'live_voice' | 'text_simulation'>('live_voice');
  const [cloudSaveMessage, setCloudSaveMessage] = useState<string | null>(null);
  const [savingLog, setSavingLog] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const micMutedRef = useRef(false);
  const speakerMutedRef = useRef(false);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const testTimerRef = useRef<number | null>(null);
  const callCountedRef = useRef(false);
  const sessionTokenRef = useRef(0);

  const persona = MOCK_CALL_PERSONAS[personaIdx] ?? MOCK_CALL_PERSONAS[0];

  useEffect(() => {
    micMutedRef.current = micMuted;
  }, [micMuted]);

  useEffect(() => {
    speakerMutedRef.current = speakerMuted;
  }, [speakerMuted]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript.length]);

  useEffect(() => {
    if (callStatus !== 'connected') return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [callStatus]);

  useEffect(() => {
    if (!authReady || !user) {
      setSavedCallHistory([]);
      return;
    }
    const path = `users/${user.uid}/virtualCalls`;
    const q = query(collection(db, 'users', user.uid, 'virtualCalls'), where('userId', '==', user.uid), limit(15));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: VirtualCallRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const created =
            typeof data.createdAt?.toDate === 'function'
              ? (data.createdAt.toDate() as Date).toISOString()
              : new Date().toISOString();
          return {
            id: d.id,
            personaId: String(data.personaId || ''),
            personaTitle: String(data.personaTitle || ''),
            callMode: data.callMode === 'text_simulation' ? 'text_simulation' : 'live_voice',
            durationSeconds: Number(data.durationSeconds || 0),
            transcriptCount: Number(data.transcriptCount || 0),
            transcriptPreview: String(data.transcriptPreview || ''),
            evaluationScore: Number(data.evaluationScore ?? -1),
            evaluationFeedback: String(data.evaluationFeedback || ''),
            createdAt: created,
          };
        });
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setSavedCallHistory(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return () => unsub();
  }, [authReady, user]);

  const stopAudioQueue = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const cleanupCallResources = useCallback(() => {
    if (testTimerRef.current) {
      window.clearTimeout(testTimerRef.current);
      testTimerRef.current = null;
      setTestingHardware(false);
    }
    stopAudioQueue();
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      void inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      void outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        if (wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'stop' }));
        }
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    setMicLevel(0);
  }, [stopAudioQueue]);

  useEffect(() => {
    return () => {
      cleanupCallResources();
    };
  }, [cleanupCallResources]);

  const resetCallSession = useCallback(
    (nextPersonaIdx?: number) => {
      sessionTokenRef.current += 1;
      cleanupCallResources();
      if (typeof nextPersonaIdx === 'number') {
        setInternalPersonaIdx(nextPersonaIdx);
        onSelectPersonaIdx?.(nextPersonaIdx);
      }
      callCountedRef.current = false;
      setTranscript([]);
      setEvalFeedback(null);
      setEvalScore(null);
      setErrorMsg(null);
      setCloudSaveMessage(null);
      setElapsedSec(0);
      setTextSending(false);
      setCallStatus('idle');
    },
    [cleanupCallResources, onSelectPersonaIdx]
  );

  const appendTranscriptDelta = useCallback((role: 'user' | 'assistant', chunk: string) => {
    if (!chunk) return;
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        return [...prev.slice(0, -1), { ...last, content: last.content + chunk }];
      }
      return [
        ...prev,
        {
          id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          role,
          content: chunk.trimStart(),
        },
      ];
    });
  }, []);

  const schedulePcmPlayback = useCallback((base64Audio: string) => {
    if (speakerMutedRef.current) return;
    const outputCtx = outputCtxRef.current;
    if (!outputCtx) return;

    const float32 = pcm16Base64ToFloat32(base64Audio);
    const buffer = outputCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outputCtx.destination);

    const startTime = Math.max(outputCtx.currentTime, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  }, []);

  const runMicSpeakerTest = async () => {
    if (testingHardware || callStatus === 'connecting' || callStatus === 'connected') return;
    setErrorMsg(null);
    setHardwareStatus('Playing speaker test chime & checking mic...');
    setTestingHardware(true);

    try {
      // Play soft two-tone verification chime
      const chimeCtx = new AudioContext();
      if (chimeCtx.state === 'suspended') await chimeCtx.resume();
      const osc = chimeCtx.createOscillator();
      const gain = chimeCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, chimeCtx.currentTime);
      osc.frequency.setValueAtTime(659.25, chimeCtx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.06, chimeCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, chimeCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(chimeCtx.destination);
      osc.start();
      osc.stop(chimeCtx.currentTime + 0.36);
      window.setTimeout(() => void chimeCtx.close().catch(() => {}), 500);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHardwareStatus('Speaker ready. Browser microphone API unavailable—use Text Call Mode below.');
        setTestingHardware(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const inputCtx = new AudioContext({ sampleRate: 16000 });
      if (inputCtx.state === 'suspended') await inputCtx.resume();
      inputCtxRef.current = inputCtx;

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      let peak = 0;
      processor.onaudioprocess = (e) => {
        const channel = e.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < channel.length; i++) {
          sum += channel[i] * channel[i];
        }
        const rms = Math.sqrt(sum / channel.length);
        const level = Math.min(100, Math.round(rms * 350));
        if (level > peak) peak = level;
        setMicLevel(level);
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);

      const sampleInfo =
        inputCtx.sampleRate === 16000
          ? '16kHz native'
          : `${Math.round(inputCtx.sampleRate / 1000)}kHz auto-resampled to 16kHz`;
      setHardwareStatus(`Mic listening (${sampleInfo}) — say "Testing 1-2-3"...`);

      testTimerRef.current = window.setTimeout(() => {
        cleanupCallResources();
        setTestingHardware(false);
        setHardwareStatus(
          peak >= 3
            ? `Audio verified (${sampleInfo}). Your mic & speakers are ready for Live Voice Calling.`
            : `Mic opened (${sampleInfo}) cleanly, though signal was quiet. Speak closer or use Text Call Mode.`
        );
      }, 3200);
    } catch (err) {
      cleanupCallResources();
      setTestingHardware(false);
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission is blocked. Allow mic access in your browser address bar, or practice using Text Call Mode.'
          : err instanceof Error
          ? err.message
          : 'Could not access microphone.';
      setHardwareStatus(null);
      setErrorMsg(msg);
    }
  };

  const startLiveVoiceCall = async () => {
    if (callStatus === 'connecting' || callStatus === 'connected') return;

    cleanupCallResources();
    const token = ++sessionTokenRef.current;
    callCountedRef.current = false;

    setErrorMsg(null);
    setHardwareStatus(null);
    setEvalFeedback(null);
    setEvalScore(null);
    setCloudSaveMessage(null);
    setElapsedSec(0);
    setMicMuted(false);
    setSpeakerMuted(false);
    setLastCallMode('live_voice');
    setCallStatus('connecting');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Your browser does not support microphone capture. Use the Text Call Mode input below instead.');
      setCallStatus('idle');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (sessionTokenRef.current !== token) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;

      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${wsProto}//${window.location.host}/api/live-call`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (sessionTokenRef.current !== token) {
          ws.close();
          return;
        }
        ws.send(
          JSON.stringify({
            type: 'start',
            personaTitle: persona.title,
            roleContext: persona.roleContext,
            personaPrompt: persona.personaPrompt,
            voiceName: persona.voiceName,
            difficulty,
            scenarioCategory: persona.scenarioCategory ?? 'candidate_screening',
            autoGreet,
          })
        );
      };

      ws.onmessage = (event) => {
        if (sessionTokenRef.current !== token) return;
        try {
          const msg = JSON.parse(event.data as string) as {
            type: string;
            data?: string;
            text?: string;
            error?: string;
          };

          if (msg.type === 'ready') {
            setCallStatus('connected');

            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              if (micMutedRef.current) {
                setMicLevel(0);
                return;
              }
              const rawChannel = e.inputBuffer.getChannelData(0);
              const channel = downsampleBuffer(rawChannel, inputCtx.sampleRate, 16000);
              let sum = 0;
              for (let i = 0; i < channel.length; i++) {
                sum += channel[i] * channel[i];
              }
              const rms = Math.sqrt(sum / channel.length);
              setMicLevel(Math.min(100, Math.round(rms * 350)));

              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                const base64 = float32ToPcm16Base64(channel);
                wsRef.current.send(JSON.stringify({ type: 'audio', data: base64 }));
              }
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          } else if (msg.type === 'audio' && msg.data) {
            schedulePcmPlayback(msg.data);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendTranscriptDelta('user', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendTranscriptDelta('assistant', msg.text);
          } else if (msg.type === 'interrupted') {
            stopAudioQueue();
          } else if (msg.type === 'error') {
            setErrorMsg(msg.error || 'Voice call error.');
            cleanupCallResources();
            setCallStatus('ended');
          } else if (msg.type === 'ended') {
            cleanupCallResources();
            setCallStatus('ended');
          }
        } catch {
          // Ignore invalid socket JSON
        }
      };

      ws.onerror = () => {
        if (sessionTokenRef.current !== token) return;
        setErrorMsg('Unable to open live voice WebSocket connection. Check your Gemini API key or switch to Text Call Mode below.');
        cleanupCallResources();
        setCallStatus('idle');
      };

      ws.onclose = () => {
        if (sessionTokenRef.current !== token) return;
        setCallStatus((prev) => (prev === 'connected' || prev === 'connecting' ? 'ended' : prev));
      };
    } catch (err) {
      if (sessionTokenRef.current !== token) return;
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone access was blocked. Allow microphone permission in your browser bar or practice using Text Call Mode below.'
          : err instanceof Error
          ? err.message
          : 'Failed to access microphone.';
      setErrorMsg(msg);
      cleanupCallResources();
      setCallStatus('idle');
    }
  };

  const endLiveVoiceCall = () => {
    cleanupCallResources();
    setCallStatus('ended');
    if (transcript.length > 0 && !callCountedRef.current) {
      callCountedRef.current = true;
      onCallCompleted();
    }
  };

  const handleSendTextTurn = async (overrideMsg?: string) => {
    const msg = (overrideMsg ?? textInput).trim();
    if (!msg || textSending) return;

    const token = sessionTokenRef.current;
    setErrorMsg(null);
    if (!overrideMsg) setTextInput('');

    // Inject directly into live voice call if active
    if (callStatus === 'connected' && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setTranscript((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', content: msg }]);
      wsRef.current.send(JSON.stringify({ type: 'text', text: msg }));
      return;
    }

    // Text simulation mode fallback
    setLastCallMode('text_simulation');
    const historySnapshot = transcript.map((t) => ({ role: t.role, content: t.content }));
    setTranscript((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', content: msg }]);
    setTextSending(true);

    try {
      const res = await fetch('/api/ai/mock-candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaPrompt: `${persona.roleContext}\nDifficulty: ${difficulty}\n${persona.personaPrompt}`,
          scenarioCategory: persona.scenarioCategory ?? 'candidate_screening',
          history: historySnapshot,
          recruiterMessage: msg,
        }),
      });
      if (sessionTokenRef.current !== token) return;
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Mock candidate AI error.');
      } else {
        setTranscript((prev) => [...prev, { id: `a_${Date.now()}`, role: 'assistant', content: data.reply || '' }]);
      }
    } catch {
      if (sessionTokenRef.current !== token) return;
      setErrorMsg('Network error reaching Mock Candidate AI endpoint.');
    } finally {
      if (sessionTokenRef.current === token) {
        setTextSending(false);
      }
    }
  };

  const saveCallRecordToCloud = async (score: number, feedback: string) => {
    if (!user) return;
    await ensureUserProfile();
    const callId = `call_${Date.now()}`;
    const callPath = `users/${user.uid}/virtualCalls/${callId}`;
    const transcriptText = transcript
      .map((t) => `${t.role === 'user' ? 'Recruiter' : 'Candidate'}: ${t.content}`)
      .join('\n')
      .slice(0, 12000);

    try {
      await setDoc(doc(db, 'users', user.uid, 'virtualCalls', callId), {
        userId: user.uid,
        personaId: persona.id.slice(0, 80),
        personaTitle: persona.title.slice(0, 140),
        callMode: lastCallMode,
        durationSeconds: Math.max(0, Math.min(7200, elapsedSec)),
        transcriptCount: Math.min(500, transcript.length),
        transcriptPreview: transcriptText || 'No transcript recorded.',
        evaluationScore: Math.max(-1, Math.min(100, Math.round(score))),
        evaluationFeedback: feedback.slice(0, 8000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCloudSaveMessage(
        score >= 0
          ? 'Saved score and transcript to your Google account history.'
          : 'Transcript logged to your Google account history.'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, callPath);
    }
  };

  const handleSaveCallLogOnly = async () => {
    if (!user || transcript.length === 0 || savingLog) return;
    setSavingLog(true);
    setErrorMsg(null);
    try {
      const checklistSummary = checklist
        .map((c) => `${c.done ? '[x]' : '[ ]'} ${c.label}`)
        .join('\n');
      await saveCallRecordToCloud(-1, `5-Gate Self-Check (${completedGates}/5):\n${checklistSummary}`);
      if (!callCountedRef.current) {
        callCountedRef.current = true;
        onCallCompleted();
      }
    } finally {
      setSavingLog(false);
    }
  };

  const handleCopyTranscript = async () => {
    if (transcript.length === 0) return;
    const text = transcript
      .map((t) => `${t.role === 'user' ? 'Recruiter' : persona.shortLabel}: ${t.content}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTranscript(true);
      window.setTimeout(() => setCopiedTranscript(false), 1800);
    } catch {
      // Clipboard blocked in restricted iframe contexts
    }
  };

  const handleEvaluateCall = async () => {
    if (transcript.length === 0 || evaluating) return;
    const token = sessionTokenRef.current;
    setEvaluating(true);
    setErrorMsg(null);
    setCloudSaveMessage(null);
    try {
      const cat = persona.scenarioCategory ?? 'candidate_screening';
      const evalFocus =
        cat === 'hm_intake'
          ? 'Evaluate this Hiring Manager Intake call: 1) Rapport & intake framing, 2) Separating must-have vs nice-to-have skills, 3) Work auth/hybrid alignment, 4) Using market data to raise budget/bill rate, and 5) Securing a fast interview SLA. Explicitly include "Score: XX/100".'
          : cat === 'rate_negotiation'
          ? 'Evaluate this Subvendor Margin Negotiation call: 1) Clear direct-client context, 2) Tech verification, 3) H-1B I-94/MSA compliance check, 4) Defending the $78/hr C2C margin ceiling without disclosing client bill rate, and 5) Fast RTR close. Explicitly include "Score: XX/100".'
          : cat === 'counter_offer'
          ? 'Evaluate this Counter-Offer Closing call: 1) Empathetic rapport, 2) Re-anchoring career motivation & direct-client stability, 3) STEM OPT E-Verify/I-983 security, 4) Value vs rate negotiation framing, and 5) Verbal commitment & Monday start close. Explicitly include "Score: XX/100".'
          : 'Evaluate my entire screening call performance: 1) Greeting & clear role pitch, 2) Open-ended technical probing, 3) Work authorization/visa verification, 4) Pay rate & tax term (W2/1099/C2C) alignment, and 5) Availability/notice/RTR close. Explicitly include "Score: XX/100" and give 2 encouraging tips for a beginner US IT recruiter.';

      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'mock_call',
          promptContext: `${persona.title} (Category: ${cat}, Difficulty: ${difficulty})\n${persona.roleContext}`,
          conversation: transcript.map((m) => ({ role: m.role, content: m.content })),
          userSubmission: evalFocus,
        }),
      });
      if (sessionTokenRef.current !== token) return;
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not evaluate call.');
      } else {
        const fb = String(data.feedback || '');
        const score = extractNumericScore(fb);
        setEvalFeedback(fb);
        setEvalScore(score);
        onRecordPracticeScore('screening', score, 'screening');
        if (!callCountedRef.current) {
          callCountedRef.current = true;
          onCallCompleted();
        }
        if (user) {
          await saveCallRecordToCloud(score, fb);
        }
      }
    } catch {
      if (sessionTokenRef.current !== token) return;
      setErrorMsg('Network error evaluating call.');
    } finally {
      if (sessionTokenRef.current === token) {
        setEvaluating(false);
      }
    }
  };

  // Accurate 5-gate call checklist derived from recruiter lines
  const checklist = useMemo(() => {
    const userText = transcript
      .filter((t) => t.role === 'user')
      .map((t) => t.content.toLowerCase())
      .join(' ');
    const cat = persona.scenarioCategory ?? 'candidate_screening';
    const hasGreeting = /(hello|hi|hey|thanks|good morning|good afternoon|calling from|recruitready|staffcraft)/.test(userText);
    const hasTopicAnchor = /(role|position|contract|opening|developer|engineer|intake|requisition|plano|dallas|austin|chicago|atlanta|hybrid|remote|onsite|lonestar)/.test(
      userText
    );
    return [
      {
        key: 'greeting',
        label:
          cat === 'hm_intake'
            ? 'Warm Greeting & Intake Agenda'
            : cat === 'rate_negotiation'
            ? 'Direct-Client Context & Greeting'
            : cat === 'counter_offer'
            ? 'Congratulate & Open Candidly'
            : 'Greeting & Role / Location Pitch',
        done: hasGreeting && hasTopicAnchor,
        suggestedLine: persona.suggestedOpener,
      },
      {
        key: 'tech',
        label:
          cat === 'hm_intake'
            ? 'Trim Must-Have vs Nice-to-Have'
            : cat === 'counter_offer'
            ? 'Re-Anchor Career & Tech Motivation'
            : 'Open-Ended Tech & Project Probing',
        done: /(walk me through|tell me about|how did|recent project|experience|must-have|nice-to-have|excite|react|node|java|spring|\.net|azure|aws|kubernetes|terraform|sap|abap|sql)/.test(
          userText
        ),
        suggestedLine: persona.checklistHints.techProbe,
      },
      {
        key: 'visa',
        label:
          cat === 'hm_intake'
            ? 'Work Auth & Hybrid Alignment'
            : cat === 'counter_offer'
            ? 'STEM OPT / Stability Reassurance'
            : 'Visa, I-94 & Compliance Verification',
        done: /(visa|work auth|authorized|citizen|green card|h-1b|h1b|h4|h-4|opt|stem|ead|i-94|i-797|i-983|e-verify|sponsor|hybrid|msa|w-9)/.test(
          userText
        ),
        suggestedLine: persona.checklistHints.visaQuestion,
      },
      {
        key: 'rate',
        label:
          cat === 'hm_intake'
            ? 'Market Rate & Budget Calibration'
            : cat === 'rate_negotiation'
            ? 'Defend C2C Ceiling & Margin Floor'
            : 'Pay Rate & Tax Term Alignment',
        done: /(rate|pay|compensation|budget|bill|margin|ceiling|hourly|\$|w2|w-2|1099|c2c|corp|net-30)/.test(userText),
        suggestedLine: persona.checklistHints.rateQuestion,
      },
      {
        key: 'close',
        label:
          cat === 'hm_intake'
            ? 'Lock Interview Panel SLA'
            : cat === 'counter_offer'
            ? 'Confirm Decline & Start Date'
            : 'Availability, Notice & RTR Close',
        done: /(available|availability|notice|start|interview|submit|resume|rtr|right to represent|monday|onboard|decline|hours|tomorrow|week)/.test(
          userText
        ),
        suggestedLine: persona.checklistHints.closeQuestion,
      },
    ];
  }, [transcript, persona]);

  const talkRatio = useMemo(() => {
    const countWords = (text: string) =>
      text
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    const recruiterWords = transcript
      .filter((t) => t.role === 'user')
      .reduce((sum, t) => sum + countWords(t.content), 0);
    const counterpartWords = transcript
      .filter((t) => t.role === 'assistant')
      .reduce((sum, t) => sum + countWords(t.content), 0);
    const total = recruiterWords + counterpartWords;
    if (total === 0) return { recruiterPct: 0, counterpartPct: 0, totalWords: 0 };
    const recruiterPct = Math.round((recruiterWords / total) * 100);
    return {
      recruiterPct,
      counterpartPct: 100 - recruiterPct,
      totalWords: total,
    };
  }, [transcript]);

  const completedGates = checklist.filter((c) => c.done).length;
  const nextSuggestedGate = checklist.find((c) => !c.done) ?? null;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      {/* Studio Header & Candidate Switcher */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-blue-700" />
              <span>Live Screening Call Studio</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Speak live over your microphone with two-way Gemini Voice Audio, or practice silently line-by-line below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Difficulty Mode */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Call difficulty">
              {(
                [
                  { id: 'warm', label: 'Warm-Up' },
                  { id: 'standard', label: 'Realistic' },
                  { id: 'tough', label: 'Objection' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  disabled={callStatus === 'connecting' || callStatus === 'connected'}
                  onClick={() => setDifficulty(d.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap disabled:opacity-50 ${
                    difficulty === d.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => resetCallSession()}
              disabled={callStatus === 'connecting'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Call</span>
            </button>
          </div>
        </div>

        {/* Persona Switcher Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
          {MOCK_CALL_PERSONAS.map((p, idx) => (
            <button
              key={p.id}
              disabled={callStatus === 'connecting' || callStatus === 'connected'}
              onClick={() => resetCallSession(idx)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap disabled:opacity-50 ${
                personaIdx === idx ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Main Call Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Active Dialer, Pre-Flight Check & Transcript */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-blue-700 font-medium">
                {persona.level} · {persona.workAuthType} · {persona.targetRate}
              </div>
              <div className="text-sm font-semibold text-slate-900">{persona.title}</div>
              <div className="text-xs text-slate-600">{persona.roleContext}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {callStatus === 'idle' || callStatus === 'ended' ? (
                <>
                  <button
                    type="button"
                    onClick={() => void runMicSpeakerTest()}
                    disabled={testingHardware}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-100 disabled:opacity-60 whitespace-nowrap"
                  >
                    <Mic className="w-3.5 h-3.5 text-blue-700" />
                    <span>{testingHardware ? 'Testing...' : 'Test Mic & Speaker'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void startLiveVoiceCall()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 text-white text-sm font-medium rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{callStatus === 'ended' ? 'Call Again (Live Voice)' : 'Start Live Voice Call'}</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setMicMuted((m) => !m)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap ${
                      micMuted
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-700" />}
                    <span>{micMuted ? 'Mic Muted' : 'Mic Live'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeakerMuted((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border bg-white border-slate-300 text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                  >
                    {speakerMuted ? <VolumeX className="w-4 h-4 text-amber-700" /> : <Volume2 className="w-4 h-4 text-blue-700" />}
                    <span>{speakerMuted ? 'Speaker Off' : 'Speaker On'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={endLiveVoiceCall}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 whitespace-nowrap"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>End Call</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Hardware test or auto-greet option bar */}
          {(hardwareStatus || callStatus === 'idle') && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <div className="text-slate-700">
                {hardwareStatus ? (
                  <span className="font-medium text-slate-900">{hardwareStatus}</span>
                ) : (
                  <span>New to phone calls? Click Test Mic &amp; Speaker first, or start in Silent Text Mode below.</span>
                )}
              </div>
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={autoGreet}
                  onChange={(e) => setAutoGreet(e.target.checked)}
                  disabled={callStatus === 'connecting' || callStatus === 'connected'}
                  className="accent-blue-700"
                />
                <span>Candidate answers &ldquo;Hello&rdquo; first</span>
              </label>
            </div>
          )}

          {/* Live Call Telemetry Bar when connecting/connected */}
          {(callStatus === 'connecting' || callStatus === 'connected' || testingHardware) && (
            <div className="px-4 py-2.5 bg-slate-900 text-white rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-medium tabular-nums">
                  {testingHardware
                    ? 'Mic Hardware Check'
                    : callStatus === 'connecting'
                    ? 'Connecting live audio line...'
                    : `On Call · ${formatDuration(elapsedSec)}`}
                </span>
                <span className="text-slate-300">
                  {callStatus === 'connected' ? 'Speak clearly into your microphone' : 'Checking voice link'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-300">Mic input</span>
                <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-75"
                    style={{ width: `${micMuted ? 0 : micLevel}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Call Ended Prompt */}
          {callStatus === 'ended' && transcript.length > 0 && !evalFeedback && (
            <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs text-blue-950">
              <span>Call ended cleanly ({transcript.length} dialogue turns). Click Score &amp; Save Call for senior recruiter coaching feedback.</span>
              <button
                type="button"
                onClick={() => void handleEvaluateCall()}
                disabled={evaluating}
                className="px-3 py-1.5 bg-blue-700 text-white font-medium rounded-md hover:bg-blue-800 whitespace-nowrap"
              >
                {evaluating ? 'Scoring Call...' : 'Score Call Now'}
              </button>
            </div>
          )}

          {/* Live Confidence Teleprompter ("What to Say Next") */}
          {nextSuggestedGate && (
            <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
                  Confidence Cue ({completedGates}/5 covered) · Next: {nextSuggestedGate.label}
                </div>
                <p className="text-slate-600 italic">&ldquo;{nextSuggestedGate.suggestedLine}&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={() => void handleSendTextTurn(nextSuggestedGate.suggestedLine)}
                disabled={textSending}
                className="px-3 py-1.5 bg-white border border-slate-300 text-slate-800 font-medium rounded-lg hover:border-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                {callStatus === 'connected' ? 'Send Prompt' : 'Practice This Line'}
              </button>
            </div>
          )}

          {/* Live Captions & Transcript Feed */}
          <div className="border border-slate-200 rounded-xl p-4 h-[300px] overflow-y-auto space-y-3 bg-slate-50/40">
            {transcript.length === 0 ? (
              <div className="py-10 px-4 text-center space-y-3">
                <p className="text-sm text-slate-600 max-w-lg mx-auto">
                  Ready when you are. Click <span className="font-semibold text-slate-900">Start Live Voice Call</span> to talk aloud, or use the sample opener below for quiet Text Call practice.
                </p>
                <button
                  type="button"
                  onClick={() => void handleSendTextTurn(persona.suggestedOpener)}
                  disabled={textSending}
                  className="text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:border-blue-600 hover:text-blue-700 transition-colors"
                >
                  Use Sample Opener: &ldquo;{persona.suggestedOpener}&rdquo;
                </button>
              </div>
            ) : (
              transcript.map((m) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-lg text-sm max-w-[85%] ${
                    m.role === 'user'
                      ? 'bg-blue-700 text-white ml-auto'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="text-[11px] opacity-75 mb-1">
                    {m.role === 'user' ? 'You (Recruiter)' : persona.shortLabel}
                  </div>
                  <div>{m.content}</div>
                </div>
              ))
            )}
            <div ref={transcriptEndRef} />
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              {user && transcript.length > 0 && !cloudSaveMessage && (
                <button
                  type="button"
                  onClick={() => void handleSaveCallLogOnly()}
                  disabled={savingLog}
                  className="px-3 py-1 bg-white border border-red-300 text-red-900 text-xs font-medium rounded-md hover:bg-red-100 whitespace-nowrap shrink-0"
                >
                  {savingLog ? 'Saving...' : 'Save Transcript Anyway'}
                </button>
              )}
            </div>
          )}

          {cloudSaveMessage && !evalFeedback && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 font-medium">
              {cloudSaveMessage}
            </div>
          )}

          {/* Text Input Fallback / Mid-call Message + Score Call */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleSendTextTurn();
              }}
              placeholder={
                callStatus === 'connected'
                  ? 'Optional: type a quick line into the live voice call...'
                  : 'Type your next recruiter question in Text Call Mode...'
              }
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={() => void handleSendTextTurn()}
              disabled={textSending || !textInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>{textSending ? 'Replying...' : 'Send Line'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleEvaluateCall()}
              disabled={evaluating || transcript.length === 0}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>{evaluating ? 'Scoring Call...' : 'Score & Save Call'}</span>
            </button>
            {transcript.length > 0 && (
              <button
                type="button"
                onClick={() => void handleCopyTranscript()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                {copiedTranscript ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTranscript ? 'Copied' : 'Copy Log'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right 4 Cols: Live 5-Gate Checklist + Persona Cheat Sheet */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">5-Gate Screening Checklist</div>
              <span className="text-xs font-mono text-blue-700 font-semibold tabular-nums">
                {completedGates}/5
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Each gate checks off automatically as you speak or type it during the call:
            </p>
            <ul className="space-y-2.5 text-xs">
              {checklist.map((item) => (
                <li key={item.key} className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      item.done ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span className={item.done ? 'text-slate-900 font-medium' : 'text-slate-600'}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-medium text-slate-800">Key Focus Points:</div>
              <p className="text-slate-700">{persona.focusSkills.join(' · ')}</p>
            </div>
          </div>

          <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-900">Talk-to-Listen Ratio</span>
              <span className="font-mono text-slate-700 tabular-nums">
                {talkRatio.totalWords > 0
                  ? `${talkRatio.recruiterPct}% You / ${talkRatio.counterpartPct}% Them`
                  : 'Waiting for call'}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-blue-700 transition-all"
                style={{ width: `${talkRatio.totalWords > 0 ? talkRatio.recruiterPct : 50}%` }}
              />
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${talkRatio.totalWords > 0 ? talkRatio.counterpartPct : 50}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Best practice: keep recruiter talk ratio near 35–48% so the counterpart shares project, visa, or budget details openly.
            </p>
          </div>

          {!user && (
            <div className="p-4 border border-blue-200 bg-blue-50/60 rounded-xl space-y-2 text-xs">
              <div className="font-semibold text-slate-900">Save Call Scores &amp; Transcripts</div>
              <p className="text-slate-600">
                Sign in with Google to save evaluated call scores, transcripts, and daily call progress across devices.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-3 py-1.5 bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-800"
              >
                Sign in with Google
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Coach Evaluation Result */}
      {evalFeedback && (
        <div className="p-4 border border-blue-200 bg-blue-50/50 rounded-xl space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-blue-800">
              Call Coach Evaluation {evalScore !== null ? `· Score: ${evalScore}/100` : ''}
            </div>
            {cloudSaveMessage && <div className="text-xs text-emerald-700 font-medium">{cloudSaveMessage}</div>}
          </div>
          <FormattedText content={evalFeedback} />
        </div>
      )}

      {/* Expandable Saved Virtual Screening Call History */}
      {user && savedCallHistory.length > 0 && (
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-blue-700" />
            <span>Saved Screening Call History</span>
          </div>
          <div className="space-y-2.5">
            {savedCallHistory.slice(0, 6).map((call) => {
              const isExpanded = expandedCallId === call.id;
              return (
                <div key={call.id} className="border border-slate-200 rounded-lg bg-slate-50/60 text-xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedCallId(isExpanded ? null : call.id)}
                    className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{call.personaTitle}</div>
                      <div className="text-slate-500 mt-0.5">
                        {call.callMode === 'live_voice' ? 'Live Voice Call' : 'Text Call'} · {formatDuration(call.durationSeconds)} · {call.transcriptCount} lines · {call.createdAt.slice(0, 10)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-blue-700 font-semibold tabular-nums">
                        {call.evaluationScore >= 0 ? `${call.evaluationScore}/100` : 'Logged'}
                      </span>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200 bg-white space-y-3">
                      {call.evaluationFeedback && (
                        <div>
                          <div className="font-semibold text-slate-800 mb-1">Coach Evaluation</div>
                          <FormattedText content={call.evaluationFeedback} />
                        </div>
                      )}
                      {call.transcriptPreview && (
                        <div>
                          <div className="font-semibold text-slate-800 mb-1">Saved Transcript</div>
                          <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 max-h-48 overflow-y-auto">
                            {call.transcriptPreview}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
