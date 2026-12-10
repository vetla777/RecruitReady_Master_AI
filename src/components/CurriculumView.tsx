import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronRight, Lock, MessageSquare, ShieldCheck, Cpu } from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import type { CurriculumModule, LearnerProgress, SkillLevel, TopicArea } from '../types';

interface CurriculumViewProps {
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  progress: LearnerProgress;
  onModuleOpened: (moduleId: string) => void;
  onSubmitPractice: (moduleId: string, responseText: string, passed: boolean) => void;
  onSubmitAssessment: (module: CurriculumModule, scorePercent: number, mistakeAreas: TopicArea[]) => void;
  onAskTutor: (prompt: string) => void;
}

const LEVELS: Array<'All' | SkillLevel> = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Real-World Practice'];

export function CurriculumView({
  selectedModuleId,
  onSelectModule,
  progress,
  onModuleOpened,
  onSubmitPractice,
  onSubmitAssessment,
  onAskTutor,
}: CurriculumViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | SkillLevel>('All');
  const [practiceInput, setPracticeInput] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState<{ passed: boolean; message: string } | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ scorePercent: number; details: boolean[] } | null>(null);

  const activeModule =
    CURRICULUM_MODULES.find((m) => m.id === selectedModuleId) ?? CURRICULUM_MODULES[0];

  const moduleState = progress.modules[activeModule.id];
  const unmetPrerequisites = activeModule.prerequisites
    .filter((preId) => progress.modules[preId]?.status !== 'mastered')
    .map((preId) => CURRICULUM_MODULES.find((m) => m.id === preId))
    .filter((m): m is CurriculumModule => Boolean(m));

  useEffect(() => {
    onModuleOpened(activeModule.id);
    setPracticeInput(progress.modules[activeModule.id]?.practiceResponse ?? '');
    setPracticeFeedback(null);
    setQuizAnswers({});
    setQuizResult(null);
  }, [activeModule.id]);

  const filteredModules =
    levelFilter === 'All'
      ? CURRICULUM_MODULES
      : CURRICULUM_MODULES.filter((m) => m.level === levelFilter);

  const handleCheckPractice = () => {
    const trimmed = practiceInput.trim();
    if (trimmed.length < 15) {
      setPracticeFeedback({
        passed: false,
        message: 'Please write a complete answer (at least a few words covering the core concepts).',
      });
      return;
    }
    const lower = trimmed.toLowerCase();
    const matched = activeModule.practiceExercise.expectedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
    const passed = matched.length >= Math.min(2, activeModule.practiceExercise.expectedKeywords.length);
    onSubmitPractice(activeModule.id, trimmed, passed);
    setPracticeFeedback({
      passed,
      message: passed
        ? `Exercise completed! You covered key concepts (${matched.join(', ')}). Compare your answer with the model solution below.`
        : `Your answer needs a bit more detail. Make sure to address: ${activeModule.practiceExercise.expectedKeywords.join(', ')}.`,
    });
  };

  const handleGradeQuiz = () => {
    const questions = activeModule.knowledgeAssessment;
    const details: boolean[] = [];
    const mistakeAreas: TopicArea[] = [];
    let correct = 0;

    questions.forEach((q) => {
      const chosen = quizAnswers[q.id];
      const isRight = chosen === q.correctIndex;
      details.push(isRight);
      if (isRight) {
        correct += 1;
      } else {
        mistakeAreas.push(q.topicArea);
      }
    });

    const scorePercent = Math.round((correct / questions.length) * 100);
    setQuizResult({ scorePercent, details });
    onSubmitAssessment(activeModule, scorePercent, mistakeAreas);
  };

  const statusLabel = (() => {
    const st = moduleState?.status ?? 'not_started';
    if (st === 'mastered') return { text: 'Mastered', cls: 'text-emerald-700' };
    if (st === 'requires_revision') return { text: 'Requires Revision', cls: 'text-amber-700' };
    if (st === 'partially_understood') return { text: 'Partially Understood', cls: 'text-blue-700' };
    return { text: 'Not Started', cls: 'text-slate-500' };
  })();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: Module Selector */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-4 lg:sticky lg:top-20">
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900">Curriculum Modules</h2>
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'Real-World Practice' ? 'Practice' : lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-[65vh] overflow-y-auto pr-1">
          {filteredModules.map((mod) => {
            const st = progress.modules[mod.id]?.status ?? 'not_started';
            const isSelected = mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                onClick={() => onSelectModule(mod.id)}
                className={`w-full py-3 px-2.5 text-left rounded-lg transition-colors flex items-start justify-between gap-2 ${
                  isSelected ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">
                    Module {mod.order} · {mod.level}
                  </div>
                  <div className="text-sm font-medium leading-snug mt-0.5">{mod.title}</div>
                  <div className="text-xs mt-1 text-slate-500">
                    {st === 'mastered'
                      ? 'Mastered'
                      : st === 'requires_revision'
                      ? 'Requires Revision'
                      : st === 'partially_understood'
                      ? 'In Progress'
                      : 'Not Started'}
                    {progress.modules[mod.id]?.bestQuizScore
                      ? ` · Best Quiz ${progress.modules[mod.id]?.bestQuizScore}%`
                      : ''}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Content: 14-Section Standard Concept Format */}
      <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-8">
        {/* Header & Prerequisite Notice */}
        <header className="space-y-4 border-b border-slate-200 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              Module {activeModule.order} · {activeModule.level} · {activeModule.estimatedMinutes} min ·{' '}
              <span className={`font-medium ${statusLabel.cls}`}>{statusLabel.text}</span>
            </div>
            <button
              onClick={() =>
                onAskTutor(
                  `Explain "${activeModule.title}" to me like a complete beginner, and quiz me after.`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask Tutor About This Lesson</span>
            </button>
          </div>

          <h1 className="text-2xl lg:text-3xl font-semibold text-slate-900">
            1. {activeModule.title}
          </h1>

          {unmetPrerequisites.length > 0 && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm text-amber-900">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <span className="font-medium">Recommended Prerequisite:</span> Complete{' '}
                  {unmetPrerequisites.map((p) => `${p.order}. ${p.title}`).join(', ')} first so no foundational terms are skipped.
                </div>
              </div>
              <button
                onClick={() => onSelectModule(unmetPrerequisites[0].id)}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-amber-300 text-amber-900 rounded-md hover:bg-amber-100 whitespace-nowrap shrink-0"
              >
                Go to Prerequisite
              </button>
            </div>
          )}
        </header>

        {/* Sections 2 to 7 */}
        <section className="space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">2. What does it mean?</h2>
            <p className="text-slate-700 mt-1.5 leading-relaxed">{activeModule.whatItMeans}</p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-900">3. Why should a US IT recruiter learn it?</h2>
            <p className="text-slate-700 mt-1.5 leading-relaxed">{activeModule.whyLearnIt}</p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <h2 className="text-base font-semibold text-slate-900">4. Simple explanation in beginner-friendly English</h2>
            <p className="text-slate-700 mt-1.5 leading-relaxed">{activeModule.simpleExplanation}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 border border-slate-200 rounded-lg">
              <h2 className="text-base font-semibold text-slate-900">5. Real-world example</h2>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{activeModule.realWorldExample}</p>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <h2 className="text-base font-semibold text-slate-900">6. Practical recruitment scenario</h2>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{activeModule.practicalScenario}</p>
            </div>
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-900">7. How to use it in daily recruitment</h2>
            <p className="text-slate-700 mt-1.5 leading-relaxed">{activeModule.dailyUsage}</p>
          </div>
        </section>

        {/* Specialized Technical or Visa Breakdown when applicable */}
        {activeModule.technicalBreakdown && (
          <section className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-700" />
              <span>Technical Stack Deep-Dive for Recruiters</span>
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="font-medium text-slate-900">What the technology does</dt>
                <dd className="text-slate-700 mt-1">{activeModule.technicalBreakdown.whatItDoes}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">Where it is used</dt>
                <dd className="text-slate-700 mt-1">{activeModule.technicalBreakdown.whereItIsUsed}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">Professionals who work with it</dt>
                <dd className="text-slate-700 mt-1">{activeModule.technicalBreakdown.professionalsWhoWorkWithIt}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">How a recruiter identifies it in a resume</dt>
                <dd className="text-slate-700 mt-1">{activeModule.technicalBreakdown.howToSpotOnResume}</dd>
              </div>
            </dl>
          </section>
        )}

        {activeModule.visaBreakdown && (
          <section className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <span>Visa & Compliance Verification Guide</span>
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="font-medium text-slate-900">Classification</dt>
                <dd className="text-slate-700 mt-1">{activeModule.visaBreakdown.classification}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">Employment Authorization</dt>
                <dd className="text-slate-700 mt-1">{activeModule.visaBreakdown.employmentAuthorization}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">Important Documents</dt>
                <dd className="text-slate-700 mt-1">
                  {activeModule.visaBreakdown.importantDocuments.join(' · ')}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-900">Employer Restrictions</dt>
                <dd className="text-slate-700 mt-1">{activeModule.visaBreakdown.employerRestrictions}</dd>
              </div>
              <div className="md:col-span-2">
                <dt className="font-medium text-slate-900">Recruiter Verification Responsibilities</dt>
                <dd className="text-slate-700 mt-1">
                  {activeModule.visaBreakdown.recruiterVerificationResponsibilities}
                </dd>
              </div>
            </dl>
          </section>
        )}

        {/* Section 8: Terminology */}
        <section className="space-y-3 border-t border-slate-200 pt-6">
          <h2 className="text-base font-semibold text-slate-900">8. Important terminology</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeModule.terminology.map((item) => (
              <div key={item.term} className="p-3.5 border border-slate-200 rounded-lg">
                <div className="text-sm font-semibold text-slate-900">{item.term}</div>
                <div className="text-xs text-slate-600 mt-1 leading-relaxed">{item.definition}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Sections 9 & 10 */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-200 pt-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">9. Questions a fresher should know</h2>
            <ul className="mt-2 space-y-2 list-disc pl-5 text-sm text-slate-700">
              {activeModule.fresherQuestions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">10. Common mistakes</h2>
            <ul className="mt-2 space-y-2 list-disc pl-5 text-sm text-slate-700">
              {activeModule.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 11 & 12 */}
        <section className="space-y-4 border-t border-slate-200 pt-6">
          <h2 className="text-base font-semibold text-slate-900">11. Interview questions & model answers</h2>
          <div className="space-y-3">
            {activeModule.interviewQuestions.map((qa, i) => (
              <div key={i} className="p-4 border border-slate-200 rounded-lg space-y-1.5">
                <div className="text-sm font-semibold text-slate-900">Q: {qa.question}</div>
                <div className="text-sm text-slate-700 leading-relaxed">Model Answer: {qa.answer}</div>
              </div>
            ))}
          </div>

          <div className="pt-3">
            <h2 className="text-base font-semibold text-slate-900">12. Short revision notes</h2>
            <ul className="mt-2 space-y-1.5 list-disc pl-5 text-sm text-slate-700">
              {activeModule.revisionNotes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Section 13: Practice Exercise */}
        <section className="border-t border-slate-200 pt-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">13. Practice exercise</h2>
            <span className="text-xs text-slate-500">
              {moduleState?.practiceCompleted ? 'Completed' : 'Required for Mastery'}
            </span>
          </div>
          <p className="text-sm text-slate-700">{activeModule.practiceExercise.prompt}</p>
          <div className="text-xs text-slate-500">Hint: {activeModule.practiceExercise.hint}</div>
          <textarea
            value={practiceInput}
            onChange={(e) => setPracticeInput(e.target.value)}
            rows={4}
            placeholder="Write your answer here..."
            className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCheckPractice}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              Submit Practice Exercise
            </button>
            <button
              onClick={() =>
                onAskTutor(
                  `Evaluate my practice exercise answer for "${activeModule.title}":\nPrompt: ${activeModule.practiceExercise.prompt}\nMy Answer: ${practiceInput || '(not written yet — guide me step by step)'}`
                )
              }
              className="px-4 py-2 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              Get AI Tutor Feedback
            </button>
          </div>
          {practiceFeedback && (
            <div
              className={`p-3.5 rounded-lg border text-sm space-y-2 ${
                practiceFeedback.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="font-medium">{practiceFeedback.message}</div>
              <div className="text-xs text-slate-700 pt-1 border-t border-slate-200/70">
                <span className="font-semibold">Model Solution:</span> {activeModule.practiceExercise.sampleSolution}
              </div>
            </div>
          )}
        </section>

        {/* Section 14: Knowledge Assessment */}
        <section className="border-t border-slate-200 pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">14. Knowledge assessment</h2>
              <p className="text-xs text-slate-500">
                Score ≥ 80% AND complete the practice exercise to mark this module Mastered.
              </p>
            </div>
            {moduleState?.bestQuizScore ? (
              <span className="text-xs font-mono text-slate-700 tabular-nums">
                Best Score: {moduleState.bestQuizScore}%
              </span>
            ) : null}
          </div>

          <div className="space-y-4">
            {activeModule.knowledgeAssessment.map((q, qIdx) => (
              <div key={q.id} className="p-4 border border-slate-200 rounded-lg space-y-2.5">
                <div className="text-sm font-medium text-slate-900">
                  {qIdx + 1}. {q.question}
                </div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => {
                    const checked = quizAnswers[q.id] === oIdx;
                    return (
                      <label
                        key={oIdx}
                        className={`flex items-start gap-2.5 p-2.5 rounded-md border text-sm cursor-pointer transition-colors ${
                          checked
                            ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={checked}
                          onChange={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className="mt-0.5 accent-blue-700"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
                {quizResult && (
                  <div
                    className={`text-xs p-2.5 rounded-md flex items-start gap-2 ${
                      quizResult.details[qIdx]
                        ? 'bg-emerald-50 text-emerald-900'
                        : 'bg-red-50 text-red-900'
                    }`}
                  >
                    {quizResult.details[qIdx] ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-medium">
                        {quizResult.details[qIdx] ? 'Correct: ' : 'Incorrect: '}
                      </span>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={handleGradeQuiz}
            disabled={Object.keys(quizAnswers).length < activeModule.knowledgeAssessment.length}
            className="px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            Grade Knowledge Assessment
          </button>

          {quizResult && (
            <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 text-sm">
              <span className="font-semibold text-slate-900 tabular-nums">
                Score: {quizResult.scorePercent}%
              </span>{' '}
              —{' '}
              {quizResult.scorePercent >= 80 && moduleState?.practiceCompleted
                ? 'Module Mastered!'
                : quizResult.scorePercent >= 80
                ? 'Great quiz score! Complete the Practice Exercise above to earn Mastered status.'
                : 'Score below 80%. Review the revision notes above or ask Recruiter Tutor AI, then try again.'}
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
