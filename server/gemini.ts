import path from 'path';
import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';
import { getWritableDataDir, readJsonStorage, writeJsonStorage } from './storage.ts';

export interface AdminAISettings {
  model: string;
  enableRAG: boolean;
  enableStreaming: boolean;
  enablePiiRedaction: boolean;
  preferGovComplianceSources: boolean;
  requestsPerMinuteLimit: number;
  dailyTokenLimit: number;
  dailyRequestLimit: number;
}

export interface AIUsageStats {
  date: string;
  requestsToday: number;
  totalTokensToday: number;
  promptTokensToday: number;
  outputTokensToday: number;
  lastError: string | null;
  lastVerifiedAt: string | null;
  lastVerifiedModel: string | null;
}

export const ALLOWED_MODELS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Fast & Capable — Recommended)', tier: 'standard' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash Lite (Low Latency)', tier: 'standard' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Complex Reasoning — Billing Key)', tier: 'paid' },
  { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Deep Reasoning — Billing Key)', tier: 'paid' },
] as const;

const DATA_DIR = getWritableDataDir();
const SETTINGS_PATH = path.resolve(DATA_DIR, 'ai-settings.json');
const USAGE_PATH = path.resolve(DATA_DIR, 'ai-usage.json');

function getDefaultSettings(): AdminAISettings {
  const allowedIds = new Set<string>(ALLOWED_MODELS.map((m) => m.id));
  const envModel = process.env.GEMINI_MODEL;
  const envRpm = Number(process.env.AI_RPM_LIMIT);
  const envDailyReq = Number(process.env.AI_DAILY_REQUEST_LIMIT);
  const envDailyTokens = Number(process.env.AI_DAILY_TOKEN_LIMIT);

  return {
    model: envModel && allowedIds.has(envModel) ? envModel : 'gemini-4-hydrogen',
    enableRAG: true,
    enableStreaming: true,
    enablePiiRedaction: true,
    preferGovComplianceSources: true,
    requestsPerMinuteLimit: Number.isFinite(envRpm) && envRpm >= 1 && envRpm <= 120 ? Math.round(envRpm) : 25,
    dailyTokenLimit: Number.isFinite(envDailyTokens) && envDailyTokens >= 1000 ? Math.round(envDailyTokens) : 500000,
    dailyRequestLimit: Number.isFinite(envDailyReq) && envDailyReq >= 5 ? Math.round(envDailyReq) : 300,
  };
}

export function getAISettings(): AdminAISettings {
  const defaults = getDefaultSettings();
  try {
    const parsed = readJsonStorage<Partial<AdminAISettings>>(SETTINGS_PATH, {});
    const allowedIds = new Set<string>(ALLOWED_MODELS.map((m) => m.id));
    return {
      model: parsed.model && allowedIds.has(parsed.model) ? parsed.model : defaults.model,
      enableRAG: typeof parsed.enableRAG === 'boolean' ? parsed.enableRAG : defaults.enableRAG,
      enableStreaming: typeof parsed.enableStreaming === 'boolean' ? parsed.enableStreaming : defaults.enableStreaming,
      enablePiiRedaction: typeof parsed.enablePiiRedaction === 'boolean' ? parsed.enablePiiRedaction : defaults.enablePiiRedaction,
      preferGovComplianceSources:
        typeof parsed.preferGovComplianceSources === 'boolean'
          ? parsed.preferGovComplianceSources
          : defaults.preferGovComplianceSources,
      requestsPerMinuteLimit:
        typeof parsed.requestsPerMinuteLimit === 'number' && parsed.requestsPerMinuteLimit >= 1 && parsed.requestsPerMinuteLimit <= 120
          ? parsed.requestsPerMinuteLimit
          : defaults.requestsPerMinuteLimit,
      dailyTokenLimit:
        typeof parsed.dailyTokenLimit === 'number' && parsed.dailyTokenLimit >= 1000
          ? parsed.dailyTokenLimit
          : defaults.dailyTokenLimit,
      dailyRequestLimit:
        typeof parsed.dailyRequestLimit === 'number' && parsed.dailyRequestLimit >= 5
          ? parsed.dailyRequestLimit
          : defaults.dailyRequestLimit,
    };
  } catch {
    return defaults;
  }
}

export function updateAISettings(partial: Partial<AdminAISettings>): AdminAISettings {
  const current = getAISettings();
  const allowedIds = new Set<string>(ALLOWED_MODELS.map((m) => m.id));
  const next: AdminAISettings = {
    model: partial.model && allowedIds.has(partial.model) ? partial.model : current.model,
    enableRAG: typeof partial.enableRAG === 'boolean' ? partial.enableRAG : current.enableRAG,
    enableStreaming: typeof partial.enableStreaming === 'boolean' ? partial.enableStreaming : current.enableStreaming,
    enablePiiRedaction: typeof partial.enablePiiRedaction === 'boolean' ? partial.enablePiiRedaction : current.enablePiiRedaction,
    preferGovComplianceSources:
      typeof partial.preferGovComplianceSources === 'boolean'
        ? partial.preferGovComplianceSources
        : current.preferGovComplianceSources,
    requestsPerMinuteLimit:
      typeof partial.requestsPerMinuteLimit === 'number'
        ? Math.max(1, Math.min(120, Math.round(partial.requestsPerMinuteLimit)))
        : current.requestsPerMinuteLimit,
    dailyTokenLimit:
      typeof partial.dailyTokenLimit === 'number'
        ? Math.max(1000, Math.min(5000000, Math.round(partial.dailyTokenLimit)))
        : current.dailyTokenLimit,
    dailyRequestLimit:
      typeof partial.dailyRequestLimit === 'number'
        ? Math.max(5, Math.min(5000, Math.round(partial.dailyRequestLimit)))
        : current.dailyRequestLimit,
  };
  writeJsonStorage(SETTINGS_PATH, next);
  return next;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getAIUsage(): AIUsageStats {
  const today = todayKey();
  const emptyStats: AIUsageStats = {
    date: today,
    requestsToday: 0,
    totalTokensToday: 0,
    promptTokensToday: 0,
    outputTokensToday: 0,
    lastError: null,
    lastVerifiedAt: null,
    lastVerifiedModel: null,
  };
  try {
    const parsed = readJsonStorage<AIUsageStats | null>(USAGE_PATH, null);
    if (!parsed) return emptyStats;
    if (parsed.date !== today) {
      return {
        ...emptyStats,
        lastVerifiedAt: parsed.lastVerifiedAt ?? null,
        lastVerifiedModel: parsed.lastVerifiedModel ?? null,
      };
    }
    return parsed;
  } catch {
    return emptyStats;
  }
}

export function recordAIUsage(delta: {
  requests?: number;
  promptTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  lastError?: string | null;
  verifiedModel?: string;
}): AIUsageStats {
  const usage = getAIUsage();
  usage.requestsToday += delta.requests ?? 0;
  usage.promptTokensToday += delta.promptTokens ?? 0;
  usage.outputTokensToday += delta.outputTokens ?? 0;
  usage.totalTokensToday += delta.totalTokens ?? (delta.promptTokens ?? 0) + (delta.outputTokens ?? 0);
  if (delta.lastError !== undefined) {
    usage.lastError = delta.lastError;
  }
  if (delta.verifiedModel) {
    usage.lastVerifiedAt = new Date().toISOString();
    usage.lastVerifiedModel = delta.verifiedModel;
    usage.lastError = null;
  }
  writeJsonStorage(USAGE_PATH, usage);
  return usage;
}

export function getConfiguredApiKey(): string | undefined {
  const raw = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!raw || raw.trim() === '' || raw === 'MY_GEMINI_API_KEY') {
    return undefined;
  }
  return raw.trim();
}

let cachedLiveClient: { apiKey: string; client: GoogleGenAI } | null = null;

export function createGeminiClient(): GoogleGenAI {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    throw new GeminiConfigError(
      'API key is not configured on the server. Add GEMINI_API_KEY (or GOOGLE_API_KEY) to your server environment variables (.env) to enable Recruiter Tutor AI.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'recruitready-app',
      },
    },
  });
}

// Live API (BidiGenerateContent) requires v1beta
export function getLiveGeminiClient(): GoogleGenAI {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    throw new GeminiConfigError(
      'API key is not configured on the server. Add GEMINI_API_KEY (or GOOGLE_API_KEY) to your server environment variables (.env) to enable Live Voice Virtual Calling.'
    );
  }
  if (!cachedLiveClient || cachedLiveClient.apiKey !== apiKey) {
    cachedLiveClient = {
      apiKey,
      client: new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'recruitready-app',
          },
        },
      }),
    };
  }
  return cachedLiveClient.client;
}

export class GeminiConfigError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function normalizeGeminiError(err: unknown): { status: number; message: string; code: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (err instanceof GeminiConfigError) {
    return { status: err.statusCode, message: err.message, code: 'API_KEY_MISSING' };
  }
  if (lower.includes('permission_denied') || lower.includes('403') || lower.includes('api_key_invalid') || lower.includes('api key not valid')) {
    return {
      status: 403,
      message: 'The configured Gemini API key was rejected (PERMISSION_DENIED / API_KEY_INVALID). Please verify GEMINI_API_KEY in your server environment variables.',
      code: 'API_KEY_INVALID',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Gemini API quota exceeded (RESOURCE_EXHAUSTED). Wait a moment, switch to Gemini 4 Hydrogen / Flash Lite, or configure a billing-enabled GEMINI_API_KEY.',
      code: 'QUOTA_EXCEEDED',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found. Switch to Gemini 4 Hydrogen in AI Settings.',
      code: 'MODEL_NOT_FOUND',
    };
  }
  if (lower.includes('fetch') || lower.includes('network') || lower.includes('econnrefused') || lower.includes('etimedout')) {
    return {
      status: 502,
      message: 'Network failure reaching the Gemini API. Check connectivity and retry.',
      code: 'NETWORK_ERROR',
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      message: 'The selected Gemini model is temporarily experiencing high demand (503). Retry shortly or switch to Gemini 3.1 Flash Lite in AI Settings.',
      code: 'MODEL_UNAVAILABLE',
    };
  }
  return {
    status: 500,
    message: `Gemini API request failed: ${rawMessage}`,
    code: 'UPSTREAM_ERROR',
  };
}

export async function withGeminiRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      const isTransient = msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand') || msg.includes('502');
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function isTransientCapacityError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return msg.includes('503') || msg.includes('unavailable') || msg.includes('high demand') || msg.includes('502');
}

export async function runWithModelFallback<T>(
  primaryModel: string,
  exec: (modelId: string) => Promise<T>
): Promise<{ result: T; modelUsed: string }> {
  try {
    const result = await withGeminiRetry(() => exec(primaryModel), 1);
    return { result, modelUsed: primaryModel };
  } catch (err) {
    if (isTransientCapacityError(err) && primaryModel !== 'gemini-3.1-flash-lite') {
      const result = await withGeminiRetry(() => exec('gemini-3.1-flash-lite'), 1);
      return { result, modelUsed: 'gemini-3.1-flash-lite' };
    }
    throw err;
  }
}

export function extractTokenCounts(resp: GenerateContentResponse | undefined): {
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
} {
  const meta = resp?.usageMetadata;
  return {
    promptTokens: meta?.promptTokenCount ?? 0,
    outputTokens: meta?.candidatesTokenCount ?? 0,
    totalTokens: meta?.totalTokenCount ?? 0,
  };
}

export function getThinkingConfigForModel(model: string): { thinkingConfig?: { thinkingLevel: ThinkingLevel } } {
  if (model === 'gemini-3.1-flash-lite') {
    return {};
  }
  return {
    thinkingConfig: {
      thinkingLevel: ThinkingLevel.LOW,
    },
  };
}
