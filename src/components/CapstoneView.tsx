import { useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronRight, Eye, MessageSquare, ShieldAlert } from 'lucide-react';
import {
  CAPSTONE_REQUISITIONS,
  DEMO_REQ_ID,
  createEmptyCapstoneStepData,
  type CapstoneRequisition,
  type CapstoneStack,
} from '../data/capstoneData';
import type { CapstoneStepData, LearnerProgress } from '../types';
import { FormattedText } from './FormattedText';

interface CapstoneViewProps {
  progress: LearnerProgress;
  onUpdateCapstone: (
    stepNumber: number,
    partialData: Partial<CapstoneStepData>,
    markComplete?: boolean,
    reqId?: string
  ) => void;
  onAskTutor: (prompt: string) => void;
  onSelectRequisition?: (req: CapstoneRequisition) => void;
}

type StackFilter = 'All' | CapstoneStack;

const STACK_FILTERS: StackFilter[] = ['All', '.NET', 'Java', 'DevOps', 'Data'];

function getStepDefinitions(req: CapstoneRequisition) {
  return [
    { num: 1, title: `Receive ${req.stack} Requirement` },
    { num: 2, title: 'Understand the Job Description' },
    { num: 3, title: 'Identify Primary & Secondary Skills' },
    { num: 4, title: 'Understand the Technologies' },
    { num: 5, title: 'Create Boolean Search String' },
    { num: 6, title: 'Search for Candidates' },
    { num: 7, title: 'Evaluate Resumes' },
    { num: 8, title: 'Contact Candidates (Outreach)' },
    { num: 9, title: 'Conduct Initial Screening' },
    { num: 10, title: 'Verify Work Authorization Questions' },
    { num: 11, title: 'Align Availability & Pay Expectations' },
    { num: 12, title: 'Prepare Candidate Submission' },
    { num: 13, title: 'Coordinate Interviews' },
    { num: 14, title: 'Track Client Feedback' },
    { num: 15, title: 'Follow Up Until Placement' },
  ];
}

export function CapstoneView({
  progress,
  onUpdateCapstone,
  onAskTutor,
  onSelectRequisition,
}: CapstoneViewProps) {
  const [stackFilter, setStackFilter] = useState<StackFilter>('All');
  const [activeReqId, setActiveReqId] = useState<string>(DEMO_REQ_ID);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showCandidateReviewNotes, setShowCandidateReviewNotes] = useState(false);
  const [aiReview, setAiReview] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const activeReq = useMemo(
    () => CAPSTONE_REQUISITIONS.find((r) => r.id === activeReqId) ?? CAPSTONE_REQUISITIONS[0],
    [activeReqId]
  );

  const getReqProgress = (reqId: string) => {
    const fromMap = progress.capstoneByReq?.[reqId];
    if (fromMap) return fromMap;
    if (reqId === DEMO_REQ_ID) {
      return {
        stepsCompleted: progress.capstoneStepsCompleted,
        data: progress.capstoneData,
      };
    }
    return {
      stepsCompleted: [],
      data: createEmptyCapstoneStepData(),
    };
  };

  const activeReqProgress = getReqProgress(activeReq.id);
  const data = activeReqProgress.data;
  const completedSet = useMemo(() => new Set(activeReqProgress.stepsCompleted), [activeReqProgress.stepsCompleted]);
  const stepDefinitions = useMemo(() => getStepDefinitions(activeReq), [activeReq]);

  const filteredRequisitions = useMemo(() => {
    if (stackFilter === 'All') return CAPSTONE_REQUISITIONS;
    return CAPSTONE_REQUISITIONS.filter((r) => r.stack === stackFilter);
  }, [stackFilter]);

  const deskStats = useMemo(() => {
    let completedReqs = 0;
    let dotNetCompleted = 0;
    let dotNetTotal = 0;
    for (const req of CAPSTONE_REQUISITIONS) {
      const doneCount = getReqProgress(req.id).stepsCompleted.length;
      if (doneCount >= 15) completedReqs += 1;
      if (req.stack === '.NET') {
        dotNetTotal += 1;
        if (doneCount >= 15) dotNetCompleted += 1;
      }
    }
    return {
      totalReqs: CAPSTONE_REQUISITIONS.length,
      completedReqs,
      dotNetCompleted,
      dotNetTotal,
    };
  }, [progress]);

  const stackCounts = useMemo(() => {
    const counts: Record<StackFilter, number> = {
      All: CAPSTONE_REQUISITIONS.length,
      '.NET': 0,
      Java: 0,
      DevOps: 0,
      Data: 0,
    };
    for (const req of CAPSTONE_REQUISITIONS) {
      counts[req.stack] += 1;
    }
    return counts;
  }, []);

  const handleSelectReq = (req: CapstoneRequisition) => {
    setActiveReqId(req.id);
    setAiReview(null);
    setAiError(null);
    setShowCandidateReviewNotes(false);
    const reqSteps = new Set(getReqProgress(req.id).stepsCompleted);
    const nextIncomplete = Array.from({ length: 15 }, (_, idx) => idx + 1).find((n) => !reqSteps.has(n));
    setActiveStep(nextIncomplete ?? 1);
    onSelectRequisition?.(req);
  };

  const handleFilterChange = (filter: StackFilter) => {
    setStackFilter(filter);
    if (filter !== 'All' && activeReq.stack !== filter) {
      const firstMatch = CAPSTONE_REQUISITIONS.find((r) => r.stack === filter);
      if (firstMatch) handleSelectReq(firstMatch);
    }
  };

  const nextUnfinishedReq = useMemo(
    () =>
      CAPSTONE_REQUISITIONS.find(
        (r) => r.id !== activeReq.id && getReqProgress(r.id).stepsCompleted.length < 15
      ) ?? null,
    [activeReq.id, progress]
  );

  const runCapstoneReview = async () => {
    setReviewing(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: 'capstone',
          promptContext: activeReq.jdFull,
          userSubmission: JSON.stringify(
            {
              requisitionCode: activeReq.reqCode,
              roleTitle: activeReq.title,
              stack: activeReq.stack,
              clientName: activeReq.clientName,
              ...data,
            },
            null,
            2
          ),
        }),
      });
      const json = await res.json();
      if (!res.ok) setAiError(json.error || 'Evaluation failed.');
      else setAiReview(json.feedback);
    } catch {
      setAiError('Network error requesting Capstone review.');
    } finally {
      setReviewing(false);
    }
  };

  const minPrimaryRequired = Math.min(3, activeReq.primarySkillOptions.length);

  return (
    <div className="space-y-6">
      {/* Requisition Desk Header + Switcher */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs font-medium text-blue-700">
              Full-Cycle US IT Recruitment Desk · Demo #1 + Additional Requisitions
            </div>
            <h1 className="text-xl font-semibold text-slate-900 mt-0.5">
              Capstone Requisition Library ({deskStats.totalReqs} Requirements)
            </h1>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              {deskStats.completedReqs} / {deskStats.totalReqs} requisitions completed · {deskStats.dotNetCompleted} /{' '}
              {deskStats.dotNetTotal} .NET track completed · Each requisition tracks all 15 steps independently.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STACK_FILTERS.map((filter) => {
              const isSelected = stackFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => handleFilterChange(filter)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {filter} ({stackCounts[filter]})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {filteredRequisitions.map((req) => {
            const reqStepsCount = getReqProgress(req.id).stepsCompleted.length;
            const isSelected = req.id === activeReq.id;
            const isComplete = reqStepsCount >= 15;
            return (
              <button
                key={req.id}
                onClick={() => handleSelectReq(req)}
                className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-blue-700 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-slate-700">
                      {req.reqCode}
                      {req.isDemo ? ' · Demo #1' : ''}
                    </span>
                    <span className="font-medium text-blue-700">{req.stack}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
                    {req.title}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {req.location} · {req.billRate}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-200/80 tabular-nums">
                  <span className="text-slate-600">{req.level}</span>
                  <span className={isComplete ? 'font-semibold text-emerald-700' : 'font-medium text-slate-700'}>
                    {reqStepsCount}/15 {isComplete ? 'Done' : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 15-Step Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 15-Step Navigation Rail */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="min-w-0 pr-2">
              <div className="text-[11px] font-mono text-blue-700">
                {activeReq.reqCode}
                {activeReq.isDemo ? ' · Demo Assignment' : ` · ${activeReq.stack}`}
              </div>
              <h2 className="text-base font-semibold text-slate-900 truncate">{activeReq.title}</h2>
              <p className="text-xs text-slate-500 tabular-nums">{completedSet.size} / 15 steps completed</p>
            </div>
            <span className="text-xs font-mono font-semibold text-blue-700 tabular-nums shrink-0">
              {Math.round((completedSet.size / 15) * 100)}%
            </span>
          </div>

          <div className="space-y-1 max-h-[68vh] overflow-y-auto pr-1">
            {stepDefinitions.map((s) => {
              const done = completedSet.has(s.num);
              const active = activeStep === s.num;
              return (
                <button
                  key={s.num}
                  onClick={() => setActiveStep(s.num)}
                  className={`w-full py-2 px-2.5 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                    active ? 'bg-blue-50 text-blue-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="truncate">
                    {s.num}. {s.title}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Step Workspace */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {/* Active Requisition Context Bar */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-slate-900">
              {activeReq.reqCode} · {activeReq.clientName}
            </div>
            <div>
              {activeReq.location} ({activeReq.workMode}) · {activeReq.duration} · Bill Rate {activeReq.billRate} · Target:{' '}
              {activeReq.targetPayRange}
            </div>
            <div className="text-slate-600">Allowed Work Auth: {activeReq.allowedWorkAuth}</div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs text-blue-700 font-medium">
                {activeReq.reqCode} · Step {activeStep} of 15
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mt-0.5">{stepDefinitions[activeStep - 1].title}</h2>
            </div>
            <button
              onClick={() =>
                onAskTutor(
                  `Help me complete Step ${activeStep} (${stepDefinitions[activeStep - 1].title}) for requisition ${activeReq.reqCode}: ${activeReq.title} at ${activeReq.clientName} (${activeReq.location}, ${activeReq.billRate}, ${activeReq.allowedWorkAuth}) without giving away everything immediately.`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5 text-blue-700" />
              <span>Tutor Guidance</span>
            </button>
          </div>

          {/* Step 1 & 2: Receive & Understand JD */}
          {(activeStep === 1 || activeStep === 2) && (
            <div className="space-y-4">
              <pre className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">
                {activeReq.jdFull}
              </pre>
              <p className="text-sm text-slate-600">
                {activeStep === 1 ? activeReq.step1Prompt : activeReq.step2Notes}
              </p>
              <button
                onClick={() => {
                  onUpdateCapstone(activeStep, {}, true, activeReq.id);
                  setActiveStep(activeStep + 1);
                }}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800"
              >
                Confirm &amp; Advance to Step {activeStep + 1}
              </button>
            </div>
          )}

          {/* Step 3: Identify Primary & Secondary Skills */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-slate-900 mb-2">
                  Select Primary (Mandatory) Skills (pick at least {minPrimaryRequired}):
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeReq.primarySkillOptions.map((skill) => {
                    const selected = data.identifiedPrimarySkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        onClick={() => {
                          const next = selected
                            ? data.identifiedPrimarySkills.filter((s) => s !== skill)
                            : [...data.identifiedPrimarySkills, skill];
                          onUpdateCapstone(3, { identifiedPrimarySkills: next }, false, activeReq.id);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                          selected
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-slate-900 mb-2">Select Secondary (Desirable) Skills:</div>
                <div className="flex flex-wrap gap-2">
                  {activeReq.secondarySkillOptions.map((skill) => {
                    const selected = data.identifiedSecondarySkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        onClick={() => {
                          const next = selected
                            ? data.identifiedSecondarySkills.filter((s) => s !== skill)
                            : [...data.identifiedSecondarySkills, skill];
                          onUpdateCapstone(3, { identifiedSecondarySkills: next }, false, activeReq.id);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                          selected
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => {
                  onUpdateCapstone(3, {}, true, activeReq.id);
                  setActiveStep(4);
                }}
                disabled={data.identifiedPrimarySkills.length < minPrimaryRequired}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Save Skills &amp; Continue
              </button>
            </div>
          )}

          {/* Step 4: Understand Technologies */}
          {activeStep === 4 && (
            <div className="space-y-4 text-sm text-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeReq.techCards.map((card) => (
                  <div key={card.title} className="p-3.5 border border-slate-200 rounded-lg">
                    <div className="font-semibold text-slate-900">{card.title}</div>
                    <p className="text-xs mt-1 text-slate-600 leading-relaxed">{card.description}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  onUpdateCapstone(4, {}, true, activeReq.id);
                  setActiveStep(5);
                }}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800"
              >
                Mark Tech Understood &amp; Continue
              </button>
            </div>
          )}

          {/* Step 5: Create Boolean String */}
          {activeStep === 5 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">{activeReq.booleanPrompt}</p>
              <textarea
                rows={3}
                value={data.booleanString}
                onChange={(e) => onUpdateCapstone(5, { booleanString: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.booleanPlaceholder}
                className="w-full font-mono text-sm border border-slate-300 rounded-lg p-3"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(5, {}, true, activeReq.id);
                  setActiveStep(6);
                }}
                disabled={data.booleanString.trim().length < 15}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Run Boolean Search in Step 6
              </button>
            </div>
          )}

          {/* Step 6 & 7: Search & Evaluate Resumes */}
          {(activeStep === 6 || activeStep === 7) && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-slate-600">
                  Your search returned 4 candidates for {activeReq.title}. Shortlist ONLY candidates who pass mandatory
                  tech, work mode/location, rate, and visa rules:
                </p>
                <button
                  type="button"
                  onClick={() => setShowCandidateReviewNotes((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>
                    {showCandidateReviewNotes || completedSet.has(7)
                      ? 'Hide Recruiter Answer Key'
                      : 'Check Candidate Answer Key'}
                  </span>
                </button>
              </div>
              <div className="space-y-3">
                {activeReq.candidates.map((cand) => {
                  const picked = data.shortlistedCandidateIds.includes(cand.id);
                  const showNote = showCandidateReviewNotes || completedSet.has(7);
                  return (
                    <label
                      key={cand.id}
                      className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                        picked ? 'border-blue-600 bg-blue-50/60' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={picked}
                          onChange={() => {
                            const next = picked
                              ? data.shortlistedCandidateIds.filter((id) => id !== cand.id)
                              : [...data.shortlistedCandidateIds, cand.id];
                            onUpdateCapstone(activeStep, { shortlistedCandidateIds: next }, false, activeReq.id);
                          }}
                          className="mt-1 accent-blue-700"
                        />
                        <div className="text-sm space-y-1 flex-1">
                          <div className="font-semibold text-slate-900">
                            {cand.candidateLabel} · {cand.workAuth} · {cand.rateExpectation}
                          </div>
                          <div className="text-xs text-slate-500">{cand.location}</div>
                          <p className="text-xs text-slate-700">{cand.highlight}</p>
                          {showNote && (
                            <div
                              className={`mt-2 p-2.5 rounded-md border text-xs flex items-start gap-2 ${
                                cand.verdict === 'strong'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                  : 'bg-amber-50 border-amber-200 text-amber-900'
                              }`}
                            >
                              {cand.verdict === 'strong' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              ) : (
                                <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                              )}
                              <span>
                                <strong>{cand.verdict === 'strong' ? 'Qualified Match:' : 'Screening Trap:'}</strong>{' '}
                                {cand.recruiterNote}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
              <button
                onClick={() => {
                  onUpdateCapstone(6, {}, true, activeReq.id);
                  onUpdateCapstone(7, {}, true, activeReq.id);
                  setShowCandidateReviewNotes(true);
                  setActiveStep(8);
                }}
                disabled={data.shortlistedCandidateIds.length === 0}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Lock Shortlist &amp; Move to Outreach
              </button>
            </div>
          )}

          {/* Step 8: Outreach Message */}
          {activeStep === 8 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">{activeReq.outreachPrompt}</p>
              <textarea
                rows={5}
                value={data.outreachDraft}
                onChange={(e) => onUpdateCapstone(8, { outreachDraft: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.outreachPlaceholder}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(8, {}, true, activeReq.id);
                  setActiveStep(9);
                }}
                disabled={data.outreachDraft.trim().length < 25}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Save Outreach &amp; Move to Screening
              </button>
            </div>
          )}

          {/* Step 9: Screening Notes */}
          {activeStep === 9 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">{activeReq.screeningPrompt}</p>
              <textarea
                rows={4}
                value={data.screeningNotes}
                onChange={(e) => onUpdateCapstone(9, { screeningNotes: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.screeningPlaceholder}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(9, {}, true, activeReq.id);
                  setActiveStep(10);
                }}
                disabled={data.screeningNotes.trim().length < 20}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Save Screening Notes &amp; Verify Work Auth
              </button>
            </div>
          )}

          {/* Step 10: Work Authorization Verification */}
          {activeStep === 10 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Select the compliant work authorization verification path for your lead candidate ({activeReq.allowedWorkAuth}):
              </p>
              <select
                value={data.verifiedVisaCandidateId}
                onChange={(e) =>
                  onUpdateCapstone(10, { verifiedVisaCandidateId: e.target.value }, false, activeReq.id)
                }
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
              >
                <option value="">Select verified work authorization &amp; tax term...</option>
                {activeReq.visaOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  onUpdateCapstone(10, {}, true, activeReq.id);
                  setActiveStep(11);
                }}
                disabled={!data.verifiedVisaCandidateId}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Confirm Work Auth &amp; Proceed to Rate Alignment
              </button>
            </div>
          )}

          {/* Step 11: Availability & Pay Rate */}
          {activeStep === 11 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">{activeReq.ratePrompt}</p>
              <input
                type="text"
                value={data.agreedPayRate}
                onChange={(e) => onUpdateCapstone(11, { agreedPayRate: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.ratePlaceholder}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(11, {}, true, activeReq.id);
                  setActiveStep(12);
                }}
                disabled={data.agreedPayRate.trim().length < 5}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Lock Rate &amp; Prepare Submission
              </button>
            </div>
          )}

          {/* Step 12: Candidate Submission Package */}
          {activeStep === 12 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Write the formal Submission Summary for your Account Manager &amp; Client VMS (include skills alignment,
                work auth, location, rate/availability, and RTR confirmation).
              </p>
              <textarea
                rows={5}
                value={data.submissionSummary}
                onChange={(e) => onUpdateCapstone(12, { submissionSummary: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.submissionPlaceholder}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(12, {}, true, activeReq.id);
                  setActiveStep(13);
                }}
                disabled={data.submissionSummary.trim().length < 25}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Submit Package &amp; Coordinate Interview
              </button>
            </div>
          )}

          {/* Step 13: Coordinate Interviews */}
          {activeStep === 13 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Log the confirmed L1/L2 interview date/time and list your candidate interview prep checklist items.
              </p>
              <input
                type="text"
                value={data.interviewSlot}
                onChange={(e) => onUpdateCapstone(13, { interviewSlot: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.interviewPlaceholder}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(13, {}, true, activeReq.id);
                  setActiveStep(14);
                }}
                disabled={data.interviewSlot.trim().length < 10}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Confirm Interview &amp; Track Feedback
              </button>
            </div>
          )}

          {/* Step 14: Track Feedback */}
          {activeStep === 14 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Record your immediate post-interview candidate debrief and client hiring manager feedback.
              </p>
              <textarea
                rows={3}
                value={data.feedbackNotes}
                onChange={(e) => onUpdateCapstone(14, { feedbackNotes: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.feedbackPlaceholder}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm"
              />
              <button
                onClick={() => {
                  onUpdateCapstone(14, {}, true, activeReq.id);
                  setActiveStep(15);
                }}
                disabled={data.feedbackNotes.trim().length < 10}
                className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                Save Feedback &amp; Move to Placement Follow-up
              </button>
            </div>
          )}

          {/* Step 15: Follow up until placement */}
          {activeStep === 15 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Outline your post-offer follow-up plan through background check, Form I-9 completion, laptop delivery,
                day-1 start confirmation, and week-1 check-in.
              </p>
              <textarea
                rows={3}
                value={data.followUpPlan}
                onChange={(e) => onUpdateCapstone(15, { followUpPlan: e.target.value }, false, activeReq.id)}
                placeholder={activeReq.followUpPlaceholder}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm"
              />
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => onUpdateCapstone(15, {}, true, activeReq.id)}
                  disabled={data.followUpPlan.trim().length < 15}
                  className="px-4 py-2 bg-emerald-700 text-white text-sm font-medium rounded-lg hover:bg-emerald-800 disabled:opacity-50"
                >
                  Complete Final Assignment
                </button>
                <button
                  onClick={runCapstoneReview}
                  disabled={reviewing}
                  className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
                >
                  {reviewing ? 'Reviewing Full Assignment...' : 'Get AI Mentor Final Review'}
                </button>
              </div>

              {completedSet.size === 15 && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Award className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-emerald-900">
                        {activeReq.reqCode} ({activeReq.title}) — All 15 Steps Completed!
                      </div>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        You executed a full-cycle {activeReq.stack} recruitment workflow from JD analysis and Boolean
                        sourcing to candidate submission, interview tracking, and placement follow-up.
                      </p>
                    </div>
                  </div>
                  {nextUnfinishedReq && (
                    <button
                      onClick={() => handleSelectReq(nextUnfinishedReq)}
                      className="px-3.5 py-2 bg-emerald-700 text-white text-xs font-medium rounded-lg hover:bg-emerald-800 whitespace-nowrap shrink-0"
                    >
                      Next: {nextUnfinishedReq.reqCode} ({nextUnfinishedReq.stack})
                    </button>
                  )}
                </div>
              )}

              {aiError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900">{aiError}</div>
              )}
              {aiReview && (
                <div className="p-4 border border-blue-200 bg-blue-50/40 rounded-lg">
                  <div className="text-xs font-semibold text-blue-800 mb-2">
                    Recruiter Tutor AI Capstone Review ({activeReq.reqCode})
                  </div>
                  <FormattedText content={aiReview} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
