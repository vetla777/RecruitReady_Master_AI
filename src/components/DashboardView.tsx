import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  PhoneCall,
  RotateCcw,
  SlidersHorizontal,
  Target,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { CAPSTONE_REQUISITIONS, DEMO_REQ_ID } from '../data/capstoneData';
import { CURRICULUM_MODULES } from '../data/curriculum';
import type {
  CurriculumModule,
  DailyTargetHistoryEntry,
  LearnerProgress,
  TopicArea,
} from '../types';

interface DashboardViewProps {
  progress: LearnerProgress;
  dailyHistory: DailyTargetHistoryEntry[];
  cloudSynced: boolean;
  summary: {
    totalModules: number;
    completedCount: number;
    remainingCount: number;
    progressPercent: number;
    masteredIds: string[];
    partialIds: string[];
    revisionIds: string[];
    quizAccuracy: number;
    practicalAccuracy: number;
    callAvg: number;
    callCount: number;
    capstoneReqsCompleted: number;
    vmsPassedCount: number;
    certificationEligible: boolean;
    certificationGates: Array<{
      id: string;
      label: string;
      currentText: string;
      targetText: string;
      passed: boolean;
    }>;
    weakAreas: Array<{ area: TopicArea; label: string; reason: string; recommendedModuleId: string }>;
    nextRecommendedModule: CurriculumModule;
  };
  onOpenModule: (moduleId: string) => void;
  onNavigate: (
    tab:
      | 'dashboard'
      | 'curriculum'
      | 'practice'
      | 'virtual_call'
      | 'kb'
      | 'capstone'
      | 'certification'
      | 'cohort'
      | 'about'
      | 'admin'
  ) => void;
  onOpenPracticeTool?: (tool: 'timed_sourcing' | 'vms_sim') => void;
  onOpenVirtualCall: () => void;
  onAskTutor: (prompt: string) => void;
  onUpdateDailyTargets: (goals: {
    targetModules: number;
    targetQuizzes: number;
    targetPractice: number;
    targetCalls: number;
  }) => void;
  onResetProgress: () => void;
}

export function DashboardView({
  progress,
  dailyHistory,
  cloudSynced,
  summary,
  onOpenModule,
  onNavigate,
  onOpenPracticeTool,
  onOpenVirtualCall,
  onAskTutor,
  onUpdateDailyTargets,
  onResetProgress,
}: DashboardViewProps) {
  const { user, signInWithGoogle } = useAuth();
  const daily = progress.dailyTarget;
  const targetCalls = daily.targetCalls ?? 1;
  const callsDone = daily.callsCompletedToday ?? 0;

  const completedCapstoneReqs = CAPSTONE_REQUISITIONS.filter((req) => {
    const count =
      progress.capstoneByReq?.[req.id]?.stepsCompleted.length ??
      (req.id === DEMO_REQ_ID ? progress.capstoneStepsCompleted.length : 0);
    return count >= 15;
  }).length;

  const [editingTargets, setEditingTargets] = useState(false);
  const [targetModulesInput, setTargetModulesInput] = useState(daily.targetModules);
  const [targetQuizzesInput, setTargetQuizzesInput] = useState(daily.targetQuizzes);
  const [targetPracticeInput, setTargetPracticeInput] = useState(daily.targetPractice);
  const [targetCallsInput, setTargetCallsInput] = useState(targetCalls);

  useEffect(() => {
    setTargetModulesInput(daily.targetModules);
    setTargetQuizzesInput(daily.targetQuizzes);
    setTargetPracticeInput(daily.targetPractice);
    setTargetCallsInput(daily.targetCalls ?? 1);
  }, [daily.targetModules, daily.targetQuizzes, daily.targetPractice, daily.targetCalls]);

  const levels: Array<'Beginner' | 'Intermediate' | 'Advanced' | 'Real-World Practice'> = [
    'Beginner',
    'Intermediate',
    'Advanced',
    'Real-World Practice',
  ];

  const handleSaveTargets = () => {
    onUpdateDailyTargets({
      targetModules: targetModulesInput,
      targetQuizzes: targetQuizzesInput,
      targetPractice: targetPracticeInput,
      targetCalls: targetCallsInput,
    });
    setEditingTargets(false);
  };

  return (
    <div className="space-y-8">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-blue-700 tracking-wide">
              Structured Learning Track · Beginner to Job-Ready
            </div>
            <h1 className="text-2xl lg:text-4xl font-semibold text-slate-900 leading-tight">
              Master US IT Recruitment from first principles to client placement
            </h1>
            <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
              Built for complete beginners. Learn staffing chains, W2/1099/C2C models, US work authorizations, software ecosystems, Boolean sourcing, and practice live virtual screening calls step by step.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onOpenModule(summary.nextRecommendedModule.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Continue: {summary.nextRecommendedModule.order}. {summary.nextRecommendedModule.title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenVirtualCall}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 text-white text-sm font-medium rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Start Virtual Call</span>
            </button>
            <button
              onClick={() =>
                onAskTutor(
                  'I am a complete beginner. Walk me through what a US IT Recruiter does every day in simple English.'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-900 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4 text-blue-700" />
              <span>Ask Recruiter Tutor AI</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
          <img
            src="/src/assets/images/academy_hero_banner_1796319301284.jpg"
            alt="Modern US IT recruiter training workspace"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Modules</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{summary.totalModules}</div>
          <div className="text-xs text-slate-500 mt-1">4 progressive stages</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Mastered</div>
          <div className="text-2xl font-semibold text-emerald-700 mt-1 tabular-nums">{summary.completedCount}</div>
          <div className="text-xs text-slate-500 mt-1">Quiz ≥ 80% + exercise</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Remaining</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{summary.remainingCount}</div>
          <div className="text-xs text-slate-500 mt-1">{summary.partialIds.length} in progress</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Overall Progress</div>
          <div className="text-2xl font-semibold text-blue-700 mt-1 tabular-nums">{summary.progressPercent}%</div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-blue-700 h-full transition-all" style={{ width: `${summary.progressPercent}%` }} />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Quiz Accuracy</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{summary.quizAccuracy}%</div>
          <div className="text-xs text-slate-500 mt-1">{progress.quizHistory.length} quizzes taken</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Practical Lab Avg</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{summary.practicalAccuracy}%</div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            Capstone: {completedCapstoneReqs}/{CAPSTONE_REQUISITIONS.length} reqs · Demo{' '}
            {progress.capstoneStepsCompleted.length}/15
          </div>
        </div>
      </section>

      {/* Agency Readiness & Operations Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              <span>Job-Ready Recruiter Certification</span>
            </div>
            <div className="text-base font-semibold text-slate-900 tabular-nums">
              {progress.agencyMetrics?.certificateId
                ? `Certified · ${progress.agencyMetrics.certificateId}`
                : `${summary.certificationGates.filter((g) => g.passed).length} / ${summary.certificationGates.length} Verification Gates Passed`}
            </div>
            <p className="text-xs text-slate-600">
              Verified across Curriculum, Quizzes, Fieldglass/Beeline VMS, AI Calls, and 10-Req Capstone.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenPracticeTool && (
              <button
                type="button"
                onClick={() => onOpenPracticeTool('vms_sim')}
                className="px-3 py-2 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                VMS Simulator
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('certification')}
              className="px-3.5 py-2 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800 whitespace-nowrap"
            >
              Scorecard &amp; Cert →
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>Trainer Cohort &amp; Client Demo Console</span>
            </div>
            <div className="text-base font-semibold text-slate-900">
              {progress.agencyMetrics?.activeCohortId
                ? `Enrolled in Cohort: ${progress.agencyMetrics.activeCohortId}`
                : 'Live Batch Analytics & Client Demo Matrix'}
            </div>
            <p className="text-xs text-slate-600">
              Enroll in an agency cohort, manage trainee batches, inspect timed sourcing, or export CSV reports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenPracticeTool && (
              <button
                type="button"
                onClick={() => onOpenPracticeTool('timed_sourcing')}
                className="px-3 py-2 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                Sourcing Sprint
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('cohort')}
              className="px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              Cohort Console →
            </button>
          </div>
        </div>
      </section>

      {/* Two-Column Action Row: Daily Targets + Adaptive Revision */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-700" />
              <span>Daily Learning Targets</span>
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 tabular-nums">{daily.date}</span>
              <button
                onClick={() => setEditingTargets((e) => !e)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{editingTargets ? 'Cancel' : 'Edit Targets'}</span>
              </button>
            </div>
          </div>

          {editingTargets ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-slate-700 font-medium block">Modules / day</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={targetModulesInput}
                    onChange={(e) => setTargetModulesInput(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-700 font-medium block">Quizzes / day</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={targetQuizzesInput}
                    onChange={(e) => setTargetQuizzesInput(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-700 font-medium block">Practice Drills / day</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={targetPracticeInput}
                    onChange={(e) => setTargetPracticeInput(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-700 font-medium block">Virtual Calls / day</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={targetCallsInput}
                    onChange={(e) => setTargetCallsInput(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 font-mono text-sm"
                  />
                </label>
              </div>
              <button
                onClick={handleSaveTargets}
                className="px-3.5 py-1.5 bg-blue-700 text-white font-medium rounded-lg hover:bg-blue-800"
              >
                Save Daily Targets
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">Modules Mastered Today</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {daily.modulesStudiedToday} / {daily.targetModules}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-700"
                    style={{ width: `${Math.min(100, (daily.modulesStudiedToday / daily.targetModules) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">Assessments &amp; Quizzes</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {daily.quizzesCompletedToday} / {daily.targetQuizzes}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600"
                    style={{ width: `${Math.min(100, (daily.quizzesCompletedToday / daily.targetQuizzes) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">Hands-On Practice Drills</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {daily.practiceCompletedToday} / {daily.targetPractice}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-700"
                    style={{ width: `${Math.min(100, (daily.practiceCompletedToday / daily.targetPractice) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700">Virtual Screening Calls</span>
                  <span className="font-mono text-slate-900 tabular-nums">
                    {callsDone} / {targetCalls}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600"
                    style={{ width: `${Math.min(100, (callsDone / targetCalls) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Account Sync Status + Saved Daily History Log */}
          {user ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-700" />
                  <span>Saved Daily Target History</span>
                </span>
                <span className="text-emerald-700 font-medium">
                  {cloudSynced ? 'Cloud Synced' : 'Syncing...'}
                </span>
              </div>
              {dailyHistory.length > 0 ? (
                <div className="space-y-1.5 max-h-28 overflow-y-auto">
                  {dailyHistory.slice(0, 5).map((entry) => (
                    <div
                      key={entry.date}
                      className="flex items-center justify-between text-xs text-slate-600 py-1 border-b border-slate-200/70 last:border-b-0"
                    >
                      <span className="font-mono tabular-nums text-slate-800">{entry.date}</span>
                      <span className="tabular-nums">
                        {entry.modulesStudiedToday}m · {entry.quizzesCompletedToday}q · {entry.practiceCompletedToday}p · {entry.callsCompletedToday}c
                      </span>
                      <span
                        className={`font-medium ${
                          entry.goalAchieved ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {entry.goalAchieved ? 'Goal Met' : 'Active'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-500">Today&apos;s daily targets are saved to your account.</div>
              )}
            </div>
          ) : (
            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-700">
                Sign in with Google to save daily target logs and chat history across devices.
              </span>
              <button
                onClick={() => void signInWithGoogle()}
                className="px-3 py-1.5 bg-blue-700 text-white font-medium rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              onClick={() => onNavigate('practice')}
              className="text-sm font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Open Practice Lab →
            </button>
            <button
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Adaptive Guidance &amp; Areas Requiring Revision</h2>
            <span className="text-xs text-slate-500">Live skill diagnostics</span>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-blue-700">
                Next Recommended Lesson · {summary.nextRecommendedModule.level}
              </div>
              <div className="text-base font-semibold text-slate-900">
                {summary.nextRecommendedModule.order}. {summary.nextRecommendedModule.title}
              </div>
              <div className="text-sm text-slate-600">{summary.nextRecommendedModule.whatItMeans}</div>
            </div>
            <button
              onClick={() => onOpenModule(summary.nextRecommendedModule.id)}
              className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Start Lesson
            </button>
          </div>

          {summary.weakAreas.length > 0 ? (
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-amber-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Recommended Revision Topics</span>
              </div>
              {summary.weakAreas.map((weak) => (
                <div
                  key={weak.area + weak.recommendedModuleId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-amber-200 bg-amber-50/60 rounded-lg"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{weak.label}</div>
                    <div className="text-xs text-slate-600">{weak.reason}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onOpenModule(weak.recommendedModuleId)}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50 whitespace-nowrap"
                    >
                      Revise Lesson
                    </button>
                    <button
                      onClick={() =>
                        onAskTutor(
                          `I am struggling with ${weak.label} (${weak.reason}). Please re-explain it simply with an analogy and give me 2 practice questions.`
                        )
                      }
                      className="px-3 py-1.5 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 whitespace-nowrap"
                    >
                      Tutor Help
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 border border-slate-200 rounded-lg text-sm text-slate-600 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-slate-900">No weak areas flagged yet</div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Modules are only marked Mastered after completing both the practice exercise and scoring ≥ 80% on the assessment. Any topic with repeated errors will automatically surface here.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Curriculum Progression Roadmap (4 Stages) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Learning Roadmap by Stage</h2>
            <p className="text-sm text-slate-600">
              Complete prerequisites sequentially before advancing to complex sourcing and live placements.
            </p>
          </div>
          <button
            onClick={() => onNavigate('capstone')}
            className="px-4 py-2 text-sm font-medium border border-slate-300 bg-white text-slate-900 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Open 10-Req Capstone Desk
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {levels.map((lvl) => {
            const mods = CURRICULUM_MODULES.filter((m) => m.level === lvl);
            const lvlMastered = mods.filter((m) => progress.modules[m.id]?.status === 'mastered').length;
            return (
              <div key={lvl} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="font-semibold text-slate-900">{lvl}</div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {lvlMastered} / {mods.length} Mastered
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {mods.map((mod) => {
                    const st = progress.modules[mod.id]?.status ?? 'not_started';
                    const statusText =
                      st === 'mastered'
                        ? 'Mastered'
                        : st === 'requires_revision'
                        ? 'Needs Revision'
                        : st === 'partially_understood'
                        ? 'In Progress'
                        : 'Not Started';
                    const statusColor =
                      st === 'mastered'
                        ? 'text-emerald-700'
                        : st === 'requires_revision'
                        ? 'text-amber-700'
                        : st === 'partially_understood'
                        ? 'text-blue-700'
                        : 'text-slate-500';
                    return (
                      <button
                        key={mod.id}
                        onClick={() => onOpenModule(mod.id)}
                        className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 px-2 -mx-2 rounded-lg transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">
                            {mod.order}. {mod.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {mod.estimatedMinutes} min · 14-point guide · {mod.knowledgeAssessment.length} quiz Qs
                          </div>
                        </div>
                        <div className={`text-xs font-medium shrink-0 flex items-center gap-1 ${statusColor}`}>
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{statusText}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
