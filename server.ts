import express from 'express';
import fs from 'fs';
import http from 'http';
import multer from 'multer';
import path from 'path';
import dotenv from 'dotenv';
import type { GenerateContentResponse } from '@google/genai';
import {
  ALLOWED_MODELS,
  createGeminiClient,
  extractTokenCounts,
  getAISettings,
  getAIUsage,
  getConfiguredApiKey,
  getThinkingConfigForModel,
  normalizeGeminiError,
  recordAIUsage,
  runWithModelFallback,
  updateAISettings,
  withGeminiRetry,
} from './server/gemini.ts';
import {
  deleteTrainingDocument,
  getDocumentSections,
  ingestTrainingDocument,
  listTrainingDocuments,
  retrieveRelevantChunks,
  syncBundledDocuments,
  toggleDocumentOutdated,
} from './server/rag.ts';
import { checkRateLimit, redactCandidatePII } from './server/security.ts';
import { attachLiveCallWebSocket } from './server/liveCall.ts';

dotenv.config();

const app = express();
const portFlagIdx = process.argv.indexOf('--port');
const cliPort = portFlagIdx !== -1 ? Number(process.argv[portFlagIdx + 1]) : NaN;
const PORT = Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT || 3000);

app.use(express.json({ limit: '2mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

// Helper: check daily usage quotas and per-minute rate limit
function enforceGuards(req: express.Request, res: express.Response): boolean {
  const settings = getAISettings();
  const usage = getAIUsage();

  if (usage.requestsToday >= settings.dailyRequestLimit) {
    res.status(429).json({
      error: `Daily request limit (${settings.dailyRequestLimit}) reached. Adjust limits in AI Admin Settings if needed.`,
      code: 'DAILY_REQUEST_LIMIT',
    });
    return false;
  }

  if (usage.totalTokensToday >= settings.dailyTokenLimit) {
    res.status(429).json({
      error: `Daily token limit (${settings.dailyTokenLimit.toLocaleString()}) reached. Adjust limits in AI Admin Settings if needed.`,
      code: 'DAILY_TOKEN_LIMIT',
    });
    return false;
  }

  const clientKey = req.ip || 'local-session';
  const rate = checkRateLimit(clientKey, settings.requestsPerMinuteLimit);
  if (!rate.allowed) {
    res.status(429).json({
      error: `Rate limit exceeded (${settings.requestsPerMinuteLimit} requests/min). Please retry in ${rate.retryAfterSec}s.`,
      code: 'RATE_LIMITED',
      retryAfterSec: rate.retryAfterSec,
    });
    return false;
  }

  return true;
}

// ---------------------------------------------------------------------------
// Health Probe for Render / Koyeb / Container Hosts
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  const { documents, totalChunks } = listTrainingDocuments();
  const bundledDocuments = documents.filter((d) => d.sourceOrigin === 'bundled').length;
  res.json({
    ok: true,
    status: 'healthy',
    environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    uptimeSeconds: Math.round(process.uptime()),
    keyConfigured: Boolean(getConfiguredApiKey()),
    kbDocuments: documents.length,
    bundledDocuments,
    totalChunks,
  });
});

// ---------------------------------------------------------------------------
// AI Settings, Health & Verification Endpoints
// ---------------------------------------------------------------------------
app.get('/api/ai/status', (_req, res) => {
  const settings = getAISettings();
  const usage = getAIUsage();
  const hasKey = Boolean(getConfiguredApiKey());
  res.json({
    keyConfigured: hasKey,
    verified: Boolean(hasKey && usage.lastVerifiedAt),
    settings,
    usage,
    availableModels: ALLOWED_MODELS,
  });
});

app.put('/api/ai/settings', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const updated = updateAISettings({
    model: typeof body.model === 'string' ? body.model : undefined,
    enableRAG: typeof body.enableRAG === 'boolean' ? body.enableRAG : undefined,
    enableStreaming: typeof body.enableStreaming === 'boolean' ? body.enableStreaming : undefined,
    enablePiiRedaction: typeof body.enablePiiRedaction === 'boolean' ? body.enablePiiRedaction : undefined,
    preferGovComplianceSources:
      typeof body.preferGovComplianceSources === 'boolean' ? body.preferGovComplianceSources : undefined,
    requestsPerMinuteLimit:
      typeof body.requestsPerMinuteLimit === 'number' ? body.requestsPerMinuteLimit : undefined,
    dailyTokenLimit: typeof body.dailyTokenLimit === 'number' ? body.dailyTokenLimit : undefined,
    dailyRequestLimit: typeof body.dailyRequestLimit === 'number' ? body.dailyRequestLimit : undefined,
  });
  res.json({ settings: updated });
});

app.post('/api/ai/test', async (req, res) => {
  if (!enforceGuards(req, res)) return;
  const settings = getAISettings();
  const started = Date.now();
  try {
    const ai = createGeminiClient();
    const response = await withGeminiRetry(() =>
      ai.models.generateContent({
        model: settings.model,
        contents: 'Reply with exactly: READY',
        config: {
          ...getThinkingConfigForModel(settings.model),
        },
      })
    );
    const tokens = extractTokenCounts(response);
    const usage = recordAIUsage({
      requests: 1,
      promptTokens: tokens.promptTokens,
      outputTokens: tokens.outputTokens,
      totalTokens: tokens.totalTokens,
      verifiedModel: settings.model,
    });
    res.json({
      ok: true,
      model: settings.model,
      latencyMs: Date.now() - started,
      reply: (response.text || '').trim(),
      usage,
    });
  } catch (err) {
    const norm = normalizeGeminiError(err);
    recordAIUsage({ lastError: norm.message });
    res.status(norm.status).json({
      ok: false,
      error: norm.message,
      code: norm.code,
    });
  }
});

// ---------------------------------------------------------------------------
// Knowledge Base (RAG) Endpoints — DOC, DOCX, PPT, PPTX, PDF
// ---------------------------------------------------------------------------
app.get('/api/kb/documents', (_req, res) => {
  res.json(listTrainingDocuments());
});

app.post('/api/kb/rescan', async (_req, res) => {
  const syncResult = await syncBundledDocuments();
  res.json({
    ...listTrainingDocuments(),
    bundledLoaded: syncResult.loadedCount,
    errors: syncResult.errors,
  });
});

app.get('/api/kb/documents/:id/sections', (req, res) => {
  const sections = getDocumentSections(req.params.id);
  res.json({ sections });
});

app.post('/api/kb/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No document file uploaded.' });
      return;
    }
    const rawSlot = req.body?.slotNumber;
    const parsedSlot =
      rawSlot !== undefined && rawSlot !== '' && !Number.isNaN(Number(rawSlot))
        ? Math.max(1, Math.min(3, Math.round(Number(rawSlot))))
        : null;

    const result = await ingestTrainingDocument({
      originalName: req.file.originalname,
      buffer: req.file.buffer,
      slotNumber: parsedSlot,
    });

    res.json({
      document: result.document,
      chunkCount: result.chunks.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to extract document text.';
    res.status(400).json({ error: message });
  }
});

app.patch('/api/kb/documents/:id/outdated', (req, res) => {
  const markedOutdated = Boolean(req.body?.markedOutdated);
  const updated = toggleDocumentOutdated(req.params.id, markedOutdated);
  if (!updated) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }
  res.json({ document: updated });
});

app.delete('/api/kb/documents/:id', (req, res) => {
  const deleted = deleteTrainingDocument(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Recruiter Tutor AI Chat (Streaming SSE + RAG + Context Awareness)
// ---------------------------------------------------------------------------
interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

app.post('/api/ai/chat', async (req, res) => {
  if (!enforceGuards(req, res)) return;

  const settings = getAISettings();
  const body = req.body as {
    message?: string;
    mode?: 'tutor' | 'assistant';
    quickCommand?: string;
    history?: ChatMessageInput[];
    appContext?: {
      screen?: string;
      title?: string;
      details?: string;
      learnerStats?: {
        completedCount?: number;
        totalCount?: number;
        quizAccuracy?: number;
        weakAreas?: string[];
        masteredTopics?: string[];
      };
    };
  };

  const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!userMessage) {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  const mode = body.mode === 'assistant' ? 'assistant' : 'tutor';
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

  // Redact PII if enabled
  let sanitizedMessage = userMessage;
  let totalRedacted = 0;
  const redactedTypes = new Set<string>();

  if (settings.enablePiiRedaction) {
    const msgRed = redactCandidatePII(userMessage);
    sanitizedMessage = msgRed.sanitized;
    totalRedacted += msgRed.redactedCount;
    msgRed.redactedTypes.forEach((t) => redactedTypes.add(t));
  }

  const sanitizedHistory = history.map((h) => {
    const raw = typeof h.content === 'string' ? h.content : '';
    if (!settings.enablePiiRedaction) return { role: h.role, content: raw };
    const r = redactCandidatePII(raw);
    totalRedacted += r.redactedCount;
    r.redactedTypes.forEach((t) => redactedTypes.add(t));
    return { role: h.role, content: r.sanitized };
  });

  // Retrieve RAG chunks from uploaded training documents
  const { documents } = listTrainingDocuments();
  const retrievedChunks = settings.enableRAG ? retrieveRelevantChunks(sanitizedMessage, 5) : [];

  const ragContextText =
    retrievedChunks.length > 0
      ? retrievedChunks
          .map(
            (c, i) =>
              `[DOC_CHUNK_${i + 1}] Source: "${c.docName}" | Ref: ${c.referenceLabel} | Compliance/Outdated Flag: ${
                c.requiresVerification || c.markedOutdated ? 'REQUIRES_VERIFICATION' : 'STANDARD'
              }\n${c.text}`
          )
          .join('\n\n')
      : documents.length === 0
      ? 'No training documents have been uploaded yet into the Knowledge Base.'
      : 'No matching sections were found inside the uploaded training documents for this specific query.';

  const contextScreen = body.appContext?.screen || 'Dashboard';
  const contextTitle = body.appContext?.title || '';
  const contextDetailsRaw = body.appContext?.details || '';
  const contextDetails = settings.enablePiiRedaction
    ? redactCandidatePII(contextDetailsRaw).sanitized
    : contextDetailsRaw;

  const learner = body.appContext?.learnerStats;
  const learnerSummary = learner
    ? `Learner Progress: ${learner.completedCount ?? 0}/${learner.totalCount ?? 14} modules mastered. Quiz accuracy: ${
        learner.quizAccuracy ?? 0
      }%. Weak areas needing revision: ${
        learner.weakAreas && learner.weakAreas.length > 0 ? learner.weakAreas.join(', ') : 'None flagged yet'
      }.`
    : '';

  const compliancePolicy = settings.preferGovComplianceSources
    ? 'COMPLIANCE RULE: For US immigration (H-1B, OPT, CPT, STEM OPT, I-94, I-797, H-4 EAD, TN, L-1, Green Card), tax classification (W2 vs 1099 vs C2C), and I-9 compliance, always prioritize current official USCIS, DOL, and IRS rules over potentially outdated internal training notes, and clearly flag if a training document note appears outdated or requires verification.'
    : '';

  const ragPolicy = `KNOWLEDGE BASE (RAG) RULE:
- Uploaded training documents count: ${documents.length}.
- When answering from uploaded training documents, cite the exact document name and Page/Slide reference (e.g., "[Source: Training_Deck.pptx · Slide 4]").
- If the uploaded training documents do NOT contain the answer to an internal policy or specific document question, explicitly state that the uploaded documents do not cover it rather than inventing internal company notes. For general US IT recruitment education, you may still teach standard industry concepts while noting whether it came from the uploaded docs or standard industry knowledge.`;

  const modeInstructions =
    mode === 'tutor'
      ? `You are "Recruiter Tutor AI" in MODE A: FRESHER LEARNING TUTOR.
Audience: A complete beginner learning US IT Recruitment from zero prior knowledge.
Style rules:
- Explain in simple, friendly, crystal-clear English without assuming prior knowledge.
- Break complicated concepts into small step-by-step pieces.
- Use everyday analogies, comparisons (e.g., W2 vs 1099 vs C2C), and real US IT recruitment examples.
- Translate technical buzzwords (Java, .NET, SAP ABAP, Apps DBA, Kubernetes) into what the person actually builds and how a recruiter spots them on a resume.
- Adapt to the learner's progress and weak areas (${learnerSummary}).
- If a quick command is requested (${body.quickCommand || 'None'}), follow it faithfully.`
      : `You are "Recruiter Tutor AI" in MODE B: RECRUITMENT ASSISTANT.
Audience: A junior or working US IT Recruiter performing daily recruiting tasks.
Style rules:
- Provide structured, actionable output: JD breakdowns (Mandatory vs Desirable skills), Boolean search strings (valid syntax with AND/OR/NOT/quotes/parens), resume-to-JD gap analysis, targeted screening questions, call scripts, submission summaries, recruiter emails, work authorization document checklists, or rate/margin math.
- Remind the user clearly at the end of external-facing drafts (emails, call scripts, submission summaries, follow-up messages) that human review and approval are required before sending externally.`;

  const systemInstruction = `${modeInstructions}

${ragPolicy}

${compliancePolicy}

CURRENT APPLICATION CONTEXT:
- Screen: ${contextScreen}
${contextTitle ? `- Active Topic/Item: ${contextTitle}` : ''}
${contextDetails ? `- Active Context Details:\n${contextDetails.slice(0, 3500)}` : ''}
${learnerSummary ? `- ${learnerSummary}` : ''}

RETRIEVED TRAINING DOCUMENT EXCERPTS:
${ragContextText}`;

  const conversationTurns = [
    ...sanitizedHistory.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    {
      role: 'user',
      parts: [
        {
          text: body.quickCommand
            ? `[Quick Command: ${body.quickCommand}]\n${sanitizedMessage}`
            : sanitizedMessage,
        },
      ],
    },
  ];

  const sourceRefs = retrievedChunks.map((c) => ({
    docName: c.docName,
    referenceLabel: c.referenceLabel,
    requiresVerification: c.requiresVerification || c.markedOutdated,
    verificationReason: c.verificationReason,
    excerpt: c.text.slice(0, 180) + (c.text.length > 180 ? '...' : ''),
  }));

  const wantsStream = settings.enableStreaming && req.headers.accept?.includes('text/event-stream');

  try {
    const ai = createGeminiClient();

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      res.write(
        `data: ${JSON.stringify({
          type: 'meta',
          sources: sourceRefs,
          piiRedactedCount: totalRedacted,
          piiRedactedTypes: Array.from(redactedTypes),
          model: settings.model,
        })}\n\n`
      );

      const { result: stream, modelUsed } = await runWithModelFallback(settings.model, (activeModel) =>
        ai.models.generateContentStream({
          model: activeModel,
          contents: conversationTurns,
          config: {
            systemInstruction,
            ...getThinkingConfigForModel(activeModel),
          },
        })
      );

      let lastChunk: GenerateContentResponse | undefined;
      for await (const chunk of stream) {
        lastChunk = chunk;
        const delta = chunk.text ?? '';
        if (delta) {
          res.write(`data: ${JSON.stringify({ type: 'chunk', text: delta })}\n\n`);
        }
      }

      const tokens = extractTokenCounts(lastChunk);
      const usage = recordAIUsage({
        requests: 1,
        promptTokens: tokens.promptTokens,
        outputTokens: tokens.outputTokens,
        totalTokens: tokens.totalTokens,
        verifiedModel: modelUsed,
      });

      res.write(`data: ${JSON.stringify({ type: 'done', tokens, usage })}\n\n`);
      res.end();
    } else {
      const { result: response, modelUsed } = await runWithModelFallback(settings.model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: conversationTurns,
          config: {
            systemInstruction,
            ...getThinkingConfigForModel(activeModel),
          },
        })
      );

      const tokens = extractTokenCounts(response);
      const usage = recordAIUsage({
        requests: 1,
        promptTokens: tokens.promptTokens,
        outputTokens: tokens.outputTokens,
        totalTokens: tokens.totalTokens,
        verifiedModel: modelUsed,
      });

      res.json({
        text: response.text ?? '',
        sources: sourceRefs,
        piiRedactedCount: totalRedacted,
        piiRedactedTypes: Array.from(redactedTypes),
        model: modelUsed,
        tokens,
        usage,
      });
    }
  } catch (err) {
    const norm = normalizeGeminiError(err);
    recordAIUsage({ lastError: norm.message });
    if (wantsStream && res.headersSent) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: norm.message, code: norm.code })}\n\n`);
      res.end();
    } else {
      res.status(norm.status).json({ error: norm.message, code: norm.code });
    }
  }
});

// ---------------------------------------------------------------------------
// AI Practice Evaluator (Boolean, Mock Call, Resume Fit, Capstone Review)
// ---------------------------------------------------------------------------
app.post('/api/ai/evaluate', async (req, res) => {
  if (!enforceGuards(req, res)) return;
  const settings = getAISettings();
  const body = req.body as {
    taskType?: 'boolean' | 'mock_call' | 'jd_analysis' | 'resume_eval' | 'capstone';
    promptContext?: string;
    userSubmission?: string;
    conversation?: ChatMessageInput[];
  };

  if (!body.taskType || !body.userSubmission) {
    res.status(400).json({ error: 'taskType and userSubmission are required.' });
    return;
  }

  const cleanContext = settings.enablePiiRedaction
    ? redactCandidatePII(body.promptContext || '').sanitized
    : body.promptContext || '';
  const cleanSubmission = settings.enablePiiRedaction
    ? redactCandidatePII(body.userSubmission).sanitized
    : body.userSubmission;

  const systemInstruction = `You are a senior US IT Recruitment Trainer evaluating a fresher's practice work.
Evaluate fairly, encourage beginners, point out exact strengths, specific gaps/mistakes, and give a score from 0 to 100.
Keep feedback practical and concise.`;

  const contents =
    body.taskType === 'mock_call' && Array.isArray(body.conversation)
      ? `Task: Roleplay or evaluate this mock candidate screening call.
Scenario:\n${cleanContext}\n\nTranscript so far:\n${body.conversation
          .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
          .join('\n')}\n\nLatest Recruiter Message:\n${cleanSubmission}`
      : `Task Type: ${body.taskType}\nScenario/Prompt:\n${cleanContext}\n\nFresher Submission:\n${cleanSubmission}\n\nRespond with clear structured feedback including:
1. Score (e.g., Score: 85/100)
2. What you got right
3. What needs improvement
4. Model answer / tip`;

  try {
    const ai = createGeminiClient();
    const { result: response, modelUsed } = await runWithModelFallback(settings.model, (activeModel) =>
      ai.models.generateContent({
        model: activeModel,
        contents,
        config: {
          systemInstruction,
          ...getThinkingConfigForModel(activeModel),
        },
      })
    );
    const tokens = extractTokenCounts(response);
    recordAIUsage({
      requests: 1,
      promptTokens: tokens.promptTokens,
      outputTokens: tokens.outputTokens,
      totalTokens: tokens.totalTokens,
      verifiedModel: modelUsed,
    });
    res.json({
      feedback: response.text ?? '',
      model: modelUsed,
      tokens,
    });
  } catch (err) {
    const norm = normalizeGeminiError(err);
    recordAIUsage({ lastError: norm.message });
    res.status(norm.status).json({ error: norm.message, code: norm.code });
  }
});

// ---------------------------------------------------------------------------
// Mock Candidate Persona Reply (for interactive Candidate Call Simulation)
// ---------------------------------------------------------------------------
app.post('/api/ai/mock-candidate', async (req, res) => {
  if (!enforceGuards(req, res)) return;
  const settings = getAISettings();
  const body = req.body as {
    personaPrompt?: string;
    scenarioCategory?: 'candidate_screening' | 'hm_intake' | 'rate_negotiation' | 'counter_offer';
    history?: ChatMessageInput[];
    recruiterMessage?: string;
  };

  if (!body.recruiterMessage) {
    res.status(400).json({ error: 'recruiterMessage is required.' });
    return;
  }

  const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
  const roleDesc =
    body.scenarioCategory === 'hm_intake'
      ? 'a Hiring Manager (VP of Engineering) on an intake calibration call'
      : body.scenarioCategory === 'rate_negotiation'
      ? 'a subvendor Account Manager negotiating an H-1B C2C pay rate and submission terms'
      : body.scenarioCategory === 'counter_offer'
      ? 'a selected IT candidate discussing a competing counter-offer before start date'
      : 'an IT candidate on a phone screening call';

  const systemInstruction = `You are playing the role of ${roleDesc} with a US IT recruiter.
Stay strictly in character according to the persona below. Answer naturally and concisely (2-3 spoken sentences) like a real business call—do not break character unless the recruiter asks for feedback.
Persona:\n${body.personaPrompt || 'Senior .NET Full-Stack Developer on H-1B visa looking for a W2 or C2C contract.'}`;

  const turns = [
    ...history.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: body.recruiterMessage }] },
  ];

  try {
    const ai = createGeminiClient();
    const { result: response, modelUsed } = await runWithModelFallback(settings.model, (activeModel) =>
      ai.models.generateContent({
        model: activeModel,
        contents: turns,
        config: {
          systemInstruction,
          ...getThinkingConfigForModel(activeModel),
        },
      })
    );
    const tokens = extractTokenCounts(response);
    recordAIUsage({
      requests: 1,
      promptTokens: tokens.promptTokens,
      outputTokens: tokens.outputTokens,
      totalTokens: tokens.totalTokens,
      verifiedModel: modelUsed,
    });
    res.json({ reply: response.text ?? '', model: modelUsed, tokens });
  } catch (err) {
    const norm = normalizeGeminiError(err);
    recordAIUsage({ lastError: norm.message });
    res.status(norm.status).json({ error: norm.message, code: norm.code });
  }
});

// ---------------------------------------------------------------------------
// Vite Dev Middleware or Static Production Build
// ---------------------------------------------------------------------------
async function startServer() {
  const httpServer = http.createServer(app);
  attachLiveCallWebSocket(httpServer);

  const distDir = path.resolve(process.cwd(), 'dist');
  const hasDist = fs.existsSync(path.join(distDir, 'index.html'));
  const isTsxDev = process.execArgv.some((arg) => arg.includes('tsx'));
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (!isTsxDev && hasDist && process.env.NODE_ENV !== 'development');
  const disableHmr = process.env.DISABLE_HMR === 'true';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: disableHmr
        ? [
            {
              name: 'disable-vite-client-ws',
              transform(code: string, id: string) {
                if (id.includes('vite/dist/client/client.mjs')) {
                  return code
                    .replace(
                      'transport.connect(createHMRHandler(handleMessage));',
                      '/* HMR WebSocket disabled via DISABLE_HMR=true */'
                    )
                    .replace(
                      'setupForwardConsoleHandler(transport, forwardConsole);',
                      '/* Forward console disabled via DISABLE_HMR=true */'
                    )
                    .replace(
                      'else throw new SendBeforeConnectError("send was called before connect");',
                      'else return;'
                    )
                    .replace(
                      'else throw new SendBeforeConnectError("invoke was called before connect");',
                      'else return;'
                    )
                    .replace(
                      'ws.send(JSON.stringify(data));',
                      'ws?.send(JSON.stringify(data));'
                    );
                }
                return null;
              },
            },
          ]
        : [],
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('index.html') ||
            filePath.endsWith('sw.js') ||
            filePath.endsWith('manifest.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/') ||
        /\.[a-zA-Z0-9]+$/.test(req.path)
      ) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Bind HTTP port immediately so Cloud Run / Render / Koyeb health probes pass without delay
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`RecruitReady server listening on http://localhost:${PORT} (mode=${isProd ? 'production' : 'development'})`);
  });

  // Index pre-bundled training documents asynchronously right after boot
  void syncBundledDocuments()
    .then((syncResult) => {
      if (syncResult.loadedCount > 0) {
        console.log(`Indexed ${syncResult.loadedCount} bundled training document(s) from training_docs/.`);
      }
      if (syncResult.errors.length > 0) {
        console.warn('Bundled document extraction warnings:', syncResult.errors);
      }
    })
    .catch((err) => {
      console.warn('Bundled document sync skipped on startup:', err instanceof Error ? err.message : String(err));
    });
}

startServer();
