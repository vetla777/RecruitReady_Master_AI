import { useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, ClipboardCheck, Copy, ShieldAlert } from 'lucide-react';
import { VMS_SIMULATOR_SCENARIOS } from '../data/agencySimData';

interface MockVmsSimulatorProps {
  passedScenarioIds: string[];
  onRecordVmsSubmission: (scenarioId: string, scorePercent: number, passed: boolean) => void;
}

export function MockVmsSimulator({ passedScenarioIds, onRecordVmsSubmission }: MockVmsSimulatorProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = VMS_SIMULATOR_SCENARIOS[scenarioIdx] ?? VMS_SIMULATOR_SCENARIOS[0];

  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(scenario.candidates[0].id);
  const candidate =
    scenario.candidates.find((c) => c.id === selectedCandidateId) ?? scenario.candidates[0];

  const [submittedRate, setSubmittedRate] = useState<number>(candidate.askedRate);
  const [rtrVerified, setRtrVerified] = useState(false);
  const [i94Verified, setI94Verified] = useState(false);
  const [exclusiveConfirmed, setExclusiveConfirmed] = useState(false);
  const [submittalNotes, setSubmittalNotes] = useState('');
  const [copiedRtr, setCopiedRtr] = useState(false);
  const [submissionOutcome, setSubmissionOutcome] = useState<{
    passed: boolean;
    score: number;
    receiptId: string;
    reasons: string[];
  } | null>(null);

  const handleSelectScenario = (idx: number) => {
    const next = VMS_SIMULATOR_SCENARIOS[idx] ?? VMS_SIMULATOR_SCENARIOS[0];
    setScenarioIdx(idx);
    setSelectedCandidateId(next.candidates[0].id);
    setSubmittedRate(next.candidates[0].askedRate);
    setRtrVerified(false);
    setI94Verified(false);
    setExclusiveConfirmed(false);
    setSubmittalNotes('');
    setSubmissionOutcome(null);
  };

  const handleSelectCandidate = (candId: string) => {
    const nextCand = scenario.candidates.find((c) => c.id === candId) ?? scenario.candidates[0];
    setSelectedCandidateId(nextCand.id);
    setSubmittedRate(nextCand.askedRate);
    setSubmissionOutcome(null);
  };

  const loadedCost = useMemo(() => {
    if (candidate.taxTerm === 'W2') {
      return submittedRate * (1 + scenario.w2BurdenPct / 100);
    }
    return submittedRate;
  }, [candidate.taxTerm, submittedRate, scenario.w2BurdenPct]);

  const grossMarginDollar = scenario.billRate - loadedCost;
  const grossMarginPct = scenario.billRate > 0 ? (grossMarginDollar / scenario.billRate) * 100 : 0;
  const marginMeetsFloor = grossMarginDollar >= scenario.minGrossMarginDollar;
  const termAllowed = scenario.allowedTerms.includes(candidate.taxTerm);

  const rtrTemplate = `Subject: Right to Represent (RTR) — ${scenario.title} (${scenario.reqCode})

Hi ${candidate.candidateName},
Please reply "I confirm" to grant RecruitReady Staffing exclusive Right to Represent you for ${scenario.title} with ${scenario.clientName} (${scenario.location}) at an agreed ${candidate.taxTerm} pay rate of $${submittedRate}/hr.
Work Authorization Confirmed: ${candidate.workAuth} (${candidate.i94ExpiryNote})
Thanks,
RecruitReady Delivery Desk`;

  const handleCopyRtr = async () => {
    try {
      await navigator.clipboard.writeText(rtrTemplate);
      setCopiedRtr(true);
      window.setTimeout(() => setCopiedRtr(false), 1800);
    } catch {
      // Ignore restricted clipboard contexts
    }
  };

  const handleSubmitToVms = () => {
    const blockers: string[] = [];
    let score = 100;

    if (!termAllowed) {
      blockers.push(
        `Tax term mismatch: ${scenario.reqCode} allows ${scenario.allowedTerms.join('/')} only, not ${candidate.taxTerm}.`
      );
      score -= 35;
    }

    if (!candidate.isCompliant && candidate.hiddenIssue) {
      // Check if candidate's issue was purely a negotiable rate margin issue solved by lowering rate
      const rateOnlyIssue =
        termAllowed &&
        grossMarginDollar >= scenario.minGrossMarginDollar &&
        candidate.hiddenIssue.toLowerCase().includes('margin');
      if (!rateOnlyIssue) {
        blockers.push(candidate.hiddenIssue);
        score -= 40;
      }
    }

    if (!marginMeetsFloor) {
      blockers.push(
        `Gross margin $${grossMarginDollar.toFixed(2)}/hr is below agency floor of $${scenario.minGrossMarginDollar}/hr.`
      );
      score -= 25;
    }

    if (!rtrVerified || !i94Verified || !exclusiveConfirmed) {
      blockers.push('Complete all 3 VMS pre-submittal compliance checkboxes (RTR, I-94/Auth, Non-Duplicate).');
      score -= 20;
    }

    if (submittalNotes.trim().length < 20) {
      blockers.push('Include a concise 1–2 line Recruiter Submittal Summary justifying candidate fit.');
      score -= 10;
    }

    const finalScore = Math.max(0, Math.min(100, score));
    const passed = blockers.length === 0 && finalScore >= 80;
    const receiptId = `${scenario.reqCode}-${candidate.id.toUpperCase().slice(-4)}-${Date.now().toString().slice(-4)}`;

    setSubmissionOutcome({
      passed,
      score: finalScore,
      receiptId,
      reasons: blockers,
    });
    onRecordVmsSubmission(scenario.id, finalScore, passed);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-700">
            Mock ATS / VMS Desk · Fieldglass, Beeline &amp; Bullhorn Workflow
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
            ATS / VMS Submittal &amp; Rate Margin Simulator
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Spot hidden visa, tax-term, and margin traps before clicking Submit. Agency recruiters get blacklisted for non-compliant VMS submittals.
          </p>
        </div>
        <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs shrink-0">
          <div className="text-slate-500">Clean VMS Submittals</div>
          <div className="font-mono text-base font-semibold text-emerald-700 tabular-nums">
            {passedScenarioIds.length} / {VMS_SIMULATOR_SCENARIOS.length} Portals Passed
          </div>
        </div>
      </div>

      {/* Portal Req Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {VMS_SIMULATOR_SCENARIOS.map((sc, idx) => {
          const passed = passedScenarioIds.includes(sc.id);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(idx)}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                scenarioIdx === idx
                  ? 'bg-blue-50/70 border-blue-600'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                <span className="text-blue-700">{sc.portalName}</span>
                {passed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
              </div>
              <div className="text-xs font-semibold text-slate-900 mt-1">{sc.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {sc.reqCode} · Bill ${sc.billRate}/hr · {sc.allowedTerms.join('/')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Portal Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 Cols: Requisition Policy & Candidate Packet Picker */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-900 text-sm">
                {scenario.reqCode}: {scenario.title}
              </span>
              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                Bill ${scenario.billRate}/hr
              </span>
            </div>
            <div className="text-slate-600">
              Client: {scenario.clientName} · {scenario.location}
            </div>
            <div className="text-slate-700 font-medium pt-1 border-t border-slate-200">
              VMS Policy: {scenario.visaPolicyNote}
            </div>
            <div className="text-slate-600 tabular-nums">
              Approved Tax Terms: {scenario.allowedTerms.join(', ')} · W2 Burden: {scenario.w2BurdenPct}% · Min Margin Floor: ${scenario.minGrossMarginDollar}/hr
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-900">
              Select Candidate Packet to Submit ({scenario.candidates.length} on bench):
            </div>
            {scenario.candidates.map((cand) => {
              const selected = cand.id === candidate.id;
              return (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => handleSelectCandidate(cand.id)}
                  className={`w-full p-3.5 rounded-xl border text-left space-y-1.5 transition-colors ${
                    selected ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{cand.candidateName}</span>
                    <span className="text-xs font-mono text-slate-700 tabular-nums">
                      {cand.taxTerm} · Target ${cand.askedRate}/hr
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {cand.workAuth} · {cand.location}
                  </div>
                  <div className="text-[11px] text-slate-500">{cand.i94ExpiryNote}</div>
                  <p className="text-xs text-slate-700 pt-1">{cand.summary}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 6 Cols: Rate Margin Lock, RTR Generator & VMS Submission Gate */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 border border-slate-200 rounded-xl space-y-4">
            <div className="text-sm font-semibold text-slate-900">
              Rate Margin &amp; Tax Term Lock ({candidate.candidateName})
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Submitted Pay Rate ($/hr {candidate.taxTerm})
                </label>
                <input
                  type="number"
                  min={20}
                  max={200}
                  value={submittedRate}
                  onChange={(e) => setSubmittedRate(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tax Term Check</label>
                <div
                  className={`px-3 py-2 rounded-lg border text-xs font-medium ${
                    termAllowed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {candidate.taxTerm} {termAllowed ? '(Allowed)' : `(Blocked — Req is ${scenario.allowedTerms.join('/')})`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-[11px] text-slate-500">Loaded Cost</div>
                <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                  ${loadedCost.toFixed(2)}/hr
                </div>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-[11px] text-slate-500">Gross Margin</div>
                <div
                  className={`text-sm font-mono font-semibold tabular-nums ${
                    marginMeetsFloor ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  ${grossMarginDollar.toFixed(2)}/hr
                </div>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-[11px] text-slate-500">Margin %</div>
                <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                  {grossMarginPct.toFixed(1)}%
                </div>
              </div>
            </div>

            {!marginMeetsFloor && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  Margin is below the ${scenario.minGrossMarginDollar}/hr desk minimum. Negotiate pay rate down or switch candidate.
                </span>
              </div>
            )}

            {/* Quick RTR Generator */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800">Right-to-Represent (RTR) Dispatch</span>
                <button
                  type="button"
                  onClick={() => void handleCopyRtr()}
                  className="inline-flex items-center gap-1 text-blue-700 font-medium hover:underline"
                >
                  {copiedRtr ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRtr ? 'Copied RTR' : 'Copy RTR Email'}</span>
                </button>
              </div>
              <pre className="text-[11px] font-mono text-slate-600 whitespace-pre-wrap leading-relaxed">
                {rtrTemplate}
              </pre>
            </div>

            {/* 3 Compliance Checkboxes */}
            <div className="space-y-2 text-xs">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rtrVerified}
                  onChange={(e) => setRtrVerified(e.target.checked)}
                  className="mt-0.5 accent-blue-700"
                />
                <span className="text-slate-700">Written Right-to-Represent (RTR) received from candidate/employer.</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={i94Verified}
                  onChange={(e) => setI94Verified(e.target.checked)}
                  className="mt-0.5 accent-blue-700"
                />
                <span className="text-slate-700">
                  Verified Work Authorization &amp; I-94/EAD date meets client policy.
                </span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exclusiveConfirmed}
                  onChange={(e) => setExclusiveConfirmed(e.target.checked)}
                  className="mt-0.5 accent-blue-700"
                />
                <span className="text-slate-700">Confirmed candidate has not been double-submitted to {scenario.reqCode}.</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                VMS Submittal Justification Note
              </label>
              <textarea
                rows={2}
                value={submittalNotes}
                onChange={(e) => setSubmittalNotes(e.target.value)}
                placeholder="Summarize mandatory tech match, local commute, work auth, and interview availability..."
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <button
              type="button"
              onClick={handleSubmitToVms}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Submit Candidate to {scenario.portalName}</span>
            </button>
          </div>

          {submissionOutcome && (
            <div
              className={`p-4 border rounded-xl space-y-2 text-xs ${
                submissionOutcome.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}
            >
              <div className="font-semibold flex items-center gap-2 text-sm tabular-nums">
                {submissionOutcome.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
                )}
                <span>
                  {submissionOutcome.passed
                    ? `VMS Submittal Accepted · Score ${submissionOutcome.score}/100`
                    : `VMS Compliance Audit Rejected · Score ${submissionOutcome.score}/100`}
                </span>
              </div>
              {submissionOutcome.passed ? (
                <div className="space-y-1">
                  <div className="font-mono text-emerald-800">Receipt ID: {submissionOutcome.receiptId}</div>
                  <p>
                    Clean submittal! Margin (${grossMarginDollar.toFixed(2)}/hr), work authorization, tax model, and RTR checks all cleared portal validation.
                  </p>
                </div>
              ) : (
                <ul className="list-disc pl-5 space-y-1">
                  {submissionOutcome.reasons.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
