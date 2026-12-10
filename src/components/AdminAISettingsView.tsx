import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Cpu, Server, Shield, Zap } from 'lucide-react';

export interface AIStatusPayload {
  keyConfigured: boolean;
  verified: boolean;
  settings: {
    model: string;
    enableRAG: boolean;
    enableStreaming: boolean;
    enablePiiRedaction: boolean;
    preferGovComplianceSources: boolean;
    requestsPerMinuteLimit: number;
    dailyTokenLimit: number;
    dailyRequestLimit: number;
  };
  usage: {
    date: string;
    requestsToday: number;
    totalTokensToday: number;
    promptTokensToday: number;
    outputTokensToday: number;
    lastError: string | null;
    lastVerifiedAt: string | null;
    lastVerifiedModel: string | null;
  };
  availableModels: Array<{ id: string; label: string; tier: 'standard' | 'paid' }>;
}

interface AdminAISettingsViewProps {
  onStatusChanged?: (status: AIStatusPayload) => void;
}

interface HealthPayload {
  ok: boolean;
  status: string;
  environment: string;
  kbDocuments: number;
  bundledDocuments: number;
  totalChunks: number;
}

export function AdminAISettingsView({ onStatusChanged }: AdminAISettingsViewProps) {
  const [status, setStatus] = useState<AIStatusPayload | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, healthRes] = await Promise.all([fetch('/api/ai/status'), fetch('/api/health')]);
      const data = (await statusRes.json()) as AIStatusPayload;
      setStatus(data);
      onStatusChanged?.(data);
      if (healthRes.ok) {
        setHealth((await healthRes.json()) as HealthPayload);
      }
    } catch {
      setTestResult({ ok: false, message: 'Failed to reach backend AI status endpoint.' });
    } finally {
      setLoading(false);
    }
  }, [onStatusChanged]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const updateSetting = async (patch: Partial<AIStatusPayload['settings']>) => {
    if (!status) return;
    setSaving(true);
    try {
      const res = await fetch('/api/ai/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        const next = { ...status, settings: data.settings };
        setStatus(next);
        onStatusChanged?.(next);
      }
    } finally {
      setSaving(false);
    }
  };

  const runLiveTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/ai/test', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setTestResult({
          ok: false,
          message: data.error || 'Gemini connection test failed.',
        });
      } else {
        setTestResult({
          ok: true,
          message: `Verified live connection to ${data.model} in ${data.latencyMs}ms (Response: "${data.reply}").`,
        });
      }
      await loadStatus();
    } catch {
      setTestResult({ ok: false, message: 'Network error testing Gemini endpoint.' });
    } finally {
      setTesting(false);
    }
  };

  if (loading || !status) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        Loading Gemini AI administration settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">AI Configuration & Usage Governance</h1>
          <p className="text-sm text-slate-600 mt-1">
            Configure the server-side Google Gemini model, RAG grounding, PII redaction guardrails, and daily rate/token limits. API keys are managed securely via server-side Secrets.
          </p>
        </div>
        <button
          onClick={runLiveTest}
          disabled={testing}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Zap className="w-4 h-4" />
          <span>{testing ? 'Testing Connection...' : 'Test Gemini Connection'}</span>
        </button>
      </div>

      {/* Honest Connection & Verification Status */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-700" />
          <span>API Readiness & Verification</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Server Key Status</div>
            <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
              {status.keyConfigured ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Configured in Server Env</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-amber-700">Not Configured</span>
                </>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {status.keyConfigured
                ? 'Stored safely on server only.'
                : 'Set GEMINI_API_KEY in server environment variables (.env).'}
            </div>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Live Handshake</div>
            <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
              {status.verified ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">Tested & Verified</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-amber-700">Pending Live Test</span>
                </>
              )}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {status.usage.lastVerifiedAt
                ? `Verified ${new Date(status.usage.lastVerifiedAt).toLocaleString()}`
                : 'Click "Test Gemini Connection" above.'}
            </div>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Today&apos;s Token & Request Usage</div>
            <div className="mt-1 text-lg font-mono font-semibold text-slate-900 tabular-nums">
              {status.usage.requestsToday} reqs · {status.usage.totalTokensToday.toLocaleString()} tokens
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              Prompt: {status.usage.promptTokensToday.toLocaleString()} / Output:{' '}
              {status.usage.outputTokensToday.toLocaleString()}
            </div>
          </div>
        </div>

        {testResult && (
          <div
            className={`p-3.5 rounded-lg border text-sm ${
              testResult.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {testResult.message}
          </div>
        )}
      </section>

      {/* Model & Feature Toggles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-700" />
            <span>Model & Feature Controls</span>
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-1.5">Active Gemini Model</label>
            <select
              value={status.settings.model}
              disabled={saving}
              onChange={(e) => updateSetting({ model: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              {status.availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              Standard models work with default keys; models marked &ldquo;Billing Key&rdquo; require a paid API key in Settings &gt; Secrets.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              {
                key: 'enableRAG' as const,
                title: 'RAG Training Document Grounding',
                desc: 'Retrieve and cite sections with page/slide references from uploaded DOC/DOCX/PPT/PPTX/PDF files.',
              },
              {
                key: 'enableStreaming' as const,
                title: 'Streaming Responses (SSE)',
                desc: 'Stream tutor replies live token-by-token.',
              },
              {
                key: 'enablePiiRedaction' as const,
                title: 'Candidate PII Redaction Shield',
                desc: 'Automatically mask emails, phone numbers, SSNs, I-94 numbers, and street addresses before sending text to Gemini.',
              },
              {
                key: 'preferGovComplianceSources' as const,
                title: 'Prefer Official Gov Sources for Legal/Visa Topics',
                desc: 'Prioritize current USCIS, DOL, and IRS guidance over potentially outdated internal training notes.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 p-3 border border-slate-200 rounded-lg cursor-pointer"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900">{item.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={status.settings[item.key]}
                  onChange={(e) => updateSetting({ [item.key]: e.target.checked })}
                  className="mt-1 accent-blue-700 w-4 h-4 shrink-0"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Rate & Usage Limits */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-700" />
            <span>Usage & Rate Limits</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Rate Limit (Requests per minute)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={status.settings.requestsPerMinuteLimit}
                onChange={(e) => updateSetting({ requestsPerMinuteLimit: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Daily Request Cap
              </label>
              <input
                type="number"
                min={5}
                max={5000}
                value={status.settings.dailyRequestLimit}
                onChange={(e) => updateSetting({ dailyRequestLimit: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Daily Token Limit
              </label>
              <input
                type="number"
                min={1000}
                max={5000000}
                step={10000}
                value={status.settings.dailyTokenLimit}
                onChange={(e) => updateSetting({ dailyTokenLimit: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          {status.usage.lastError && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
              <span className="font-semibold">Last Recorded API Notice:</span> {status.usage.lastError}
            </div>
          )}
        </div>
      </section>

      {/* Free Hosting & Deployment Readiness */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-700" />
            <span>Free Hosting Readiness (Render &amp; Koyeb)</span>
          </h2>
          <span className="text-xs text-slate-500">
            Health endpoint: <code className="font-mono">/api/health</code> ·{' '}
            {health?.ok ? 'Healthy' : 'Checking'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 border border-slate-200 rounded-lg space-y-1">
            <div className="text-xs text-slate-500">Bundled Training Docs</div>
            <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
              {health?.bundledDocuments ?? 0} bundled · {health?.kbDocuments ?? 0} total
            </div>
            <p className="text-xs text-slate-600">
              Place your 3 PDF/DOCX/PPTX manuals in <code className="font-mono">training_docs/</code> before pushing to GitHub so they survive free-tier restarts.
            </p>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg space-y-1">
            <div className="text-xs text-slate-500">Render Free Web Service</div>
            <div className="text-sm font-semibold text-slate-900">render.yaml Blueprint Included</div>
            <p className="text-xs text-slate-600">
              Build: <code className="font-mono">npm install &amp;&amp; npm run build</code> · Start:{' '}
              <code className="font-mono">npm start</code> · Set <code className="font-mono">GEMINI_API_KEY</code> in Render Environment.
            </p>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg space-y-1">
            <div className="text-xs text-slate-500">Koyeb Free Nano Tier</div>
            <div className="text-sm font-semibold text-slate-900">Node 22 Dockerfile Included</div>
            <p className="text-xs text-slate-600">
              Deploy directly via GitHub + Docker builder on port <code className="font-mono">3000</code> with{' '}
              <code className="font-mono">GEMINI_API_KEY</code> and <code className="font-mono">NODE_ENV=production</code>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
