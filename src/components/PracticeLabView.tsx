import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  FlipHorizontal,
  MessageSquare,
  RefreshCw,
  Search,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import {
  BOOLEAN_CHALLENGES,
  FLASHCARDS,
  GLOSSARY_ITEMS,
  JD_CHALLENGES,
  RESUME_EVAL_JD,
  SAMPLE_RESUMES,
  VISA_SCENARIOS,
  buildAdaptiveDailyQuiz,
} from '../data/practiceData';
import type { AppContextState, LearnerProgress, TopicArea } from '../types';
import { FormattedText } from './FormattedText';
import { MockVmsSimulator } from './MockVmsSimulator';
import { TimedSourcingGame } from './TimedSourcingGame';
import { VirtualCallSimulator } from './VirtualCallSimulator';

export type PracticeTool =
  | 'explorer'
  | 'flashcards'
  | 'quiz'
  | 'jd'
  | 'boolean'
  | 'timed_sourcing'
  | 'visa'
  | 'resume'
  | 'vms_sim'
  | 'mock_call'
  | 'screening_calc';

interface PracticeLabViewProps {
  progress: LearnerProgress;
  initialTool?: PracticeTool | null;
  onConsumeInitialTool?: () => void;
  initialGlossarySearch?: string | null;
  onConsumeInitialGlossarySearch?: () => void;
  onRecordDailyQuiz: (
    title: string,
    scorePercent: number,
    totalQuestions: number,
    correctCount: number,
    mistakeAreas: TopicArea[]
  ) => void;
  onRecordPracticeScore: (
    category: 'jd' | 'boolean' | 'visa' | 'resume' | 'screening',
    scorePercent: number,
    mistakeArea?: TopicArea
  ) => void;
  onRecordVmsSubmission?: (scenarioId: string, scorePercent: number, passed: boolean) => void;
  onRecordTimedSourcingResult?: (scorePercent: number, durationSec: number) => void;
  onCallCompleted: () => void;
  onUpdateContext: (ctx: AppContextState) => void;
  onAskTutor: (prompt: string) => void;
  onOpenCapstone: () => void;
}

export function PracticeLabView({
  progress,
  initialTool,
  onConsumeInitialTool,
  initialGlossarySearch,
  onConsumeInitialGlossarySearch,
  onRecordDailyQuiz,
  onRecordPracticeScore,
  onRecordVmsSubmission,
  onRecordTimedSourcingResult,
  onCallCompleted,
  onUpdateContext,
  onAskTutor,
  onOpenCapstone,
}: PracticeLabViewProps) {
  const [activeTool, setActiveTool] = useState<PracticeTool>(initialTool ?? 'explorer');

  useEffect(() => {
    if (initialTool) {
      setActiveTool(initialTool);
      onConsumeInitialTool?.();
    }
  }, [initialTool, onConsumeInitialTool]);

  // 1. Concept Explorer state
  const [searchTerm, setSearchTerm] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('All');

  useEffect(() => {
    if (initialGlossarySearch) {
      setSearchTerm(initialGlossarySearch);
      setGlossaryCategory('All');
      setActiveTool('explorer');
      onConsumeInitialGlossarySearch?.();
    }
  }, [initialGlossarySearch, onConsumeInitialGlossarySearch]);

  // 2. Flashcards state
  const [deckFilter, setDeckFilter] = useState<string>('All');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // 3. Daily Quiz state
  const allQuestions = useMemo(
    () => CURRICULUM_MODULES.flatMap((m) => m.knowledgeAssessment),
    []
  );
  const completedIds = useMemo(
    () =>
      Object.entries(progress.modules)
        .filter(([, m]) => m.status === 'mastered')
        .map(([id]) => id),
    [progress.modules]
  );
  const [quizSeed, setQuizSeed] = useState(0);
  const dailyQuizQuestions = useMemo(
    () => buildAdaptiveDailyQuiz(completedIds, allQuestions, progress.mistakesByArea, 6),
    [completedIds, allQuestions, progress.mistakesByArea, quizSeed]
  );
  const [dailyAnswers, setDailyAnswers] = useState<Record<string, number>>({});
  const [dailyScore, setDailyScore] = useState<number | null>(null);

  // 4. JD Practice state
  const [jdIdx, setJdIdx] = useState(0);
  const [jdPrimaryInput, setJdPrimaryInput] = useState('');
  const [jdSecondaryInput, setJdSecondaryInput] = useState('');
  const [jdResult, setJdResult] = useState<{ score: number; feedback: string } | null>(null);

  // 5. Boolean Practice state
  const [boolIdx, setBoolIdx] = useState(0);
  const [boolInput, setBoolInput] = useState('');
  const [boolLocalFeedback, setBoolLocalFeedback] = useState<{ score: number; notes: string[] } | null>(null);
  const [boolAiFeedback, setBoolAiFeedback] = useState<string | null>(null);
  const [boolAiError, setBoolAiError] = useState<string | null>(null);
  const [boolEvaluating, setBoolEvaluating] = useState(false);

  // 6. Visa Practice state
  const [visaSelections, setVisaSelections] = useState<Record<string, number[]>>({});
  const [visaGraded, setVisaGraded] = useState<Record<string, boolean>>({});

  // 7. Resume Eval state
  const [resumeVerdicts, setResumeVerdicts] = useState<Record<string, 'strong' | 'partial' | 'mismatch'>>({});
  const [resumeSubmitted, setResumeSubmitted] = useState(false);

  // 9. Screening & Rate Calculator state
  const [calcBillRate, setCalcBillRate] = useState(95);
  const [calcPayRate, setCalcPayRate] = useState(68);
  const [calcTerm, setCalcTerm] = useState<'W2' | 'C2C'>('W2');
  const [calcBurdenPct, setCalcBurdenPct] = useState(18);
  const [screeningChecks, setScreeningChecks] = useState<Record<string, boolean>>({});

  const selectTool = (tool: PracticeTool) => {
    setActiveTool(tool);
    if (tool === 'jd') {
      const jd = JD_CHALLENGES[jdIdx];
      onUpdateContext({
        screen: 'Practice Lab · JD Analysis',
        title: jd.title,
        details: `${jd.clientContext}\n${jd.jdText}`,
      });
    } else if (tool === 'resume') {
      onUpdateContext({
        screen: 'Practice Lab · Resume Evaluation',
        title: RESUME_EVAL_JD.title,
        details: `JD: ${RESUME_EVAL_JD.title} (${RESUME_EVAL_JD.location}) | Mandatory: ${RESUME_EVAL_JD.mandatory.join(', ')} | Max W2: ${RESUME_EVAL_JD.targetW2Max}, Max C2C: ${RESUME_EVAL_JD.targetC2CMax}`,
      });
    } else if (tool === 'boolean') {
      const ch = BOOLEAN_CHALLENGES[boolIdx];
      onUpdateContext({
        screen: 'Practice Lab · Boolean Practice',
        title: ch.title,
        details: ch.requirementSummary,
      });
    } else {
      onUpdateContext({
        screen: `Practice Lab · ${tool}`,
        title: 'Interactive US IT Recruitment Practice',
        details: 'Fresher practicing hands-on recruitment drills.',
      });
    }
  };

  // Filtered glossary
  const filteredGlossary = GLOSSARY_ITEMS.filter((item) => {
    const matchesCat = glossaryCategory === 'All' || item.category === glossaryCategory;
    const q = searchTerm.toLowerCase().trim();
    const matchesQuery =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.shortMeaning.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  // Filtered flashcards
  const filteredCards = FLASHCARDS.filter((c) => deckFilter === 'All' || c.deck === deckFilter);
  const currentCard = filteredCards[cardIndex % Math.max(1, filteredCards.length)] ?? FLASHCARDS[0];

  // Grade Boolean string locally + optionally with Gemini
  const handleEvaluateBoolean = async (useAi: boolean) => {
    const ch = BOOLEAN_CHALLENGES[boolIdx];
    const query = boolInput.trim();
    const notes: string[] = [];
    let score = 0;

    if (!query) {
      setBoolLocalFeedback({ score: 0, notes: ['Enter a Boolean search string first.'] });
      return;
    }

    // Check parentheses balance
    let balance = 0;
    let balanced = true;
    for (const c of query) {
      if (c === '(') balance += 1;
      if (c === ')') balance -= 1;
      if (balance < 0) balanced = false;
    }
    if (balance !== 0) balanced = false;

    if (balanced) {
      score += 20;
      notes.push('Parentheses are properly balanced.');
    } else {
      notes.push('Unbalanced parentheses detected—check every "(" has a matching ")".');
    }

    // Check uppercase operators
    if (/\bAND\b/.test(query) && /\bOR\b/.test(query)) {
      score += 20;
      notes.push('Uses uppercase AND / OR operators correctly.');
    } else {
      notes.push('Use uppercase AND and OR operators to group synonyms.');
    }

    // Check skill group coverage
    const lower = query.toLowerCase();
    let coveredGroups = 0;
    ch.requiredGroups.forEach((grp) => {
      if (grp.some((kw) => lower.includes(kw))) coveredGroups += 1;
    });
    const groupPts = Math.round((coveredGroups / ch.requiredGroups.length) * 40);
    score += groupPts;
    notes.push(`Covered ${coveredGroups}/${ch.requiredGroups.length} required skill groups.`);

    // Check NOT exclusions
    const hasNot = /\bNOT\b/.test(query) && ch.excludedTerms.some((ex) => lower.includes(ex));
    if (hasNot) {
      score += 20;
      notes.push('Includes NOT exclusions for unwanted profiles.');
    } else {
      notes.push(`Missing NOT exclusion for: ${ch.excludedTerms.join(', ')}.`);
    }

    setBoolLocalFeedback({ score, notes });
    onRecordPracticeScore('boolean', score, 'boolean');

    if (useAi) {
      setBoolEvaluating(true);
      setBoolAiError(null);
      try {
        const res = await fetch('/api/ai/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskType: 'boolean',
            promptContext: `Requirement: ${ch.title}\n${ch.requirementSummary}`,
            userSubmission: query,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setBoolAiError(data.error || 'AI evaluation failed.');
        } else {
          setBoolAiFeedback(data.feedback);
        }
      } catch {
        setBoolAiError('Network error reaching AI evaluator.');
      } finally {
        setBoolEvaluating(false);
      }
    }
  };

  const tools: Array<{ id: PracticeTool; label: string }> = [
    { id: 'explorer', label: 'Concept Explorer' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'quiz', label: 'Daily Quiz' },
    { id: 'jd', label: 'JD Practice' },
    { id: 'boolean', label: 'Boolean Practice' },
    { id: 'timed_sourcing', label: 'Timed Sourcing Games' },
    { id: 'visa', label: 'Visa Practice' },
    { id: 'resume', label: 'Resume Evaluation' },
    { id: 'vms_sim', label: 'Mock ATS / VMS Desk' },
    { id: 'mock_call', label: 'Virtual Calling (Live Voice)' },
    { id: 'screening_calc', label: 'Screening & Rate Math' },
  ];

  const loadedCost = calcTerm === 'W2' ? calcPayRate * (1 + calcBurdenPct / 100) : calcPayRate;
  const grossMarginDollar = calcBillRate - loadedCost;
  const grossMarginPct = calcBillRate > 0 ? (grossMarginDollar / calcBillRate) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Interactive Practice Lab</h1>
          <p className="text-sm text-slate-600 mt-1">
            Apply every concept hands-on—search terms, timed sourcing sprints, ATS/VMS submittal checks, visa audits, resume evaluation, and live AI voice calls.
          </p>
        </div>
        <button
          onClick={onOpenCapstone}
          className="px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          Launch 10-Req Capstone Desk
        </button>
      </div>

      {/* Tool Selector Bar */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => selectTool(t.id)}
            className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTool === t.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. CONCEPT EXPLORER */}
      {activeTool === 'explorer' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search any term (e.g., C2C, I-94, SAP ABAP, Apps DBA, RTR)..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
              {['All', 'Staffing', 'Tax & Rates', 'Visas & Compliance', 'Tech Stacks', 'Sourcing & Screening'].map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setGlossaryCategory(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                      glossaryCategory === cat ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGlossary.map((item) => (
              <div key={item.term} className="p-4 border border-slate-200 rounded-lg space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{item.term}</h3>
                  <span className="text-xs text-slate-500">{item.category}</span>
                </div>
                <p className="text-sm text-slate-700">{item.shortMeaning}</p>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Beginner Analogy:</span> {item.beginnerAnalogy}
                </p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">Tip: {item.recruiterTip}</span>
                  <button
                    onClick={() =>
                      onAskTutor(`Explain "${item.term}" in simple English with a real US IT recruitment example.`)
                    }
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Ask AI →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. FLASHCARDS */}
      {activeTool === 'flashcards' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
              {['All', 'Foundations', 'Tax & Rates', 'Visas', 'Tech Stacks', 'Sourcing'].map((deck) => (
                <button
                  key={deck}
                  onClick={() => {
                    setDeckFilter(deck);
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                    deckFilter === deck ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {deck}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Card {(cardIndex % filteredCards.length) + 1} of {filteredCards.length}
            </span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f);
            }}
            className="min-h-[240px] border border-slate-300 bg-slate-50 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-600 transition-colors select-none"
          >
            <div className="text-xs font-medium text-blue-700 mb-3">
              {currentCard.deck} · {flipped ? 'Answer' : 'Question (Click to Reveal)'}
            </div>
            <div className="text-xl font-semibold text-slate-900 max-w-2xl leading-relaxed">
              {flipped ? currentCard.answer : currentCard.question}
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-xs text-slate-500">
              <FlipHorizontal className="w-4 h-4" />
              <span>Click card to flip</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Previous Card
            </button>
            <button
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filteredCards.length);
              }}
              className="px-4 py-2 bg-blue-700 text-white rounded-lg text-sm font-medium hover:bg-blue-800"
            >
              Next Card
            </button>
          </div>
        </section>
      )}

      {/* 3. DAILY QUIZ */}
      {activeTool === 'quiz' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Adaptive Daily Quiz</h2>
              <p className="text-xs text-slate-500">
                Weighted toward your completed lessons and weak topics requiring revision.
              </p>
            </div>
            <button
              onClick={() => {
                setQuizSeed((s) => s + 1);
                setDailyAnswers({});
                setDailyScore(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Quiz Set</span>
            </button>
          </div>

          <div className="space-y-4">
            {dailyQuizQuestions.map((q, idx) => (
              <div key={q.id} className="p-4 border border-slate-200 rounded-lg space-y-2">
                <div className="text-sm font-medium text-slate-900">
                  {idx + 1}. {q.question}
                </div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      className={`flex items-start gap-2.5 p-2 rounded-md border text-sm cursor-pointer ${
                        dailyAnswers[q.id] === oIdx
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`daily-${q.id}`}
                        checked={dailyAnswers[q.id] === oIdx}
                        onChange={() => setDailyAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                        className="mt-0.5 accent-blue-700"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {dailyScore !== null && (
                  <div
                    className={`text-xs p-2.5 rounded-md ${
                      dailyAnswers[q.id] === q.correctIndex
                        ? 'bg-emerald-50 text-emerald-900'
                        : 'bg-red-50 text-red-900'
                    }`}
                  >
                    {dailyAnswers[q.id] === q.correctIndex ? 'Correct: ' : 'Incorrect: '}
                    {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                let correct = 0;
                const mistakes: TopicArea[] = [];
                dailyQuizQuestions.forEach((q) => {
                  if (dailyAnswers[q.id] === q.correctIndex) correct += 1;
                  else mistakes.push(q.topicArea);
                });
                const pct = Math.round((correct / dailyQuizQuestions.length) * 100);
                setDailyScore(pct);
                onRecordDailyQuiz('Adaptive Daily Quiz', pct, dailyQuizQuestions.length, correct, mistakes);
              }}
              disabled={Object.keys(dailyAnswers).length < dailyQuizQuestions.length}
              className="px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
            >
              Submit Daily Quiz
            </button>
            {dailyScore !== null && (
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                Result: {dailyScore}%
              </span>
            )}
          </div>
        </section>
      )}

      {/* 4. JD PRACTICE */}
      {activeTool === 'jd' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">Job Description Analysis Practice</h2>
            <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
              {JD_CHALLENGES.map((jd, idx) => (
                <button
                  key={jd.id}
                  onClick={() => {
                    setJdIdx(idx);
                    setJdResult(null);
                    setJdPrimaryInput('');
                    setJdSecondaryInput('');
                    onUpdateContext({
                      screen: 'Practice Lab · JD Analysis',
                      title: jd.title,
                      details: `${jd.clientContext}\n${jd.jdText}`,
                    });
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-md ${
                    jdIdx === idx ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  JD {idx + 1}: {jd.title.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="text-base font-semibold text-slate-900">{JD_CHALLENGES[jdIdx].title}</div>
            <div className="text-xs text-slate-500">{JD_CHALLENGES[jdIdx].clientContext}</div>
            <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed pt-2">
              {JD_CHALLENGES[jdIdx].jdText}
            </pre>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Primary / Mandatory Skills (comma-separated)
              </label>
              <textarea
                rows={3}
                value={jdPrimaryInput}
                onChange={(e) => setJdPrimaryInput(e.target.value)}
                placeholder="e.g., Java 17, Spring Boot, Microservices, PostgreSQL, AWS..."
                className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Secondary / Desirable Skills (comma-separated)
              </label>
              <textarea
                rows={3}
                value={jdSecondaryInput}
                onChange={(e) => setJdSecondaryInput(e.target.value)}
                placeholder="e.g., Kafka, Terraform, GraphQL..."
                className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                const ch = JD_CHALLENGES[jdIdx];
                const pLower = jdPrimaryInput.toLowerCase();
                const sLower = jdSecondaryInput.toLowerCase();
                const pHits = ch.expectedPrimary.filter((k) =>
                  k.toLowerCase().split('/').some((part) => pLower.includes(part.trim()))
                ).length;
                const sHits = ch.expectedSecondary.filter((k) =>
                  k.toLowerCase().split('/').some((part) => sLower.includes(part.trim()))
                ).length;
                const score = Math.round(
                  ((pHits / ch.expectedPrimary.length) * 70) + ((sHits / ch.expectedSecondary.length) * 30)
                );
                onRecordPracticeScore('jd', score, 'tech_stacks');
                setJdResult({
                  score,
                  feedback: `${ch.explanation} Primary match: ${pHits}/${ch.expectedPrimary.length} (${ch.expectedPrimary.join(', ')}). Secondary match: ${sHits}/${ch.expectedSecondary.length} (${ch.expectedSecondary.join(', ')}).`,
                });
              }}
              className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800"
            >
              Check JD Breakdown
            </button>
            <button
              onClick={() =>
                onAskTutor(
                  `Explain this JD (${JD_CHALLENGES[jdIdx].title}) to a beginner recruiter, identify mandatory vs desirable skills, and tell me what screening questions to ask.`
                )
              }
              className="px-4 py-2 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50"
            >
              Ask Recruiter Tutor AI About This JD
            </button>
          </div>

          {jdResult && (
            <div className="p-4 border border-slate-200 bg-slate-50 rounded-lg text-sm space-y-1">
              <div className="font-semibold text-slate-900 tabular-nums">Score: {jdResult.score}%</div>
              <p className="text-slate-700">{jdResult.feedback}</p>
            </div>
          )}
        </section>
      )}

      {/* 5. BOOLEAN PRACTICE */}
      {activeTool === 'boolean' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">Boolean Search String Builder & Evaluator</h2>
            <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
              {BOOLEAN_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  onClick={() => {
                    setBoolIdx(idx);
                    setBoolInput('');
                    setBoolLocalFeedback(null);
                    setBoolAiFeedback(null);
                    setBoolAiError(null);
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-md ${
                    boolIdx === idx ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Challenge {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <div className="font-semibold text-slate-900">{BOOLEAN_CHALLENGES[boolIdx].title}</div>
            <p className="text-sm text-slate-700">{BOOLEAN_CHALLENGES[boolIdx].requirementSummary}</p>
          </div>

          <textarea
            rows={3}
            value={boolInput}
            onChange={(e) => setBoolInput(e.target.value)}
            placeholder='Write your Boolean string using uppercase AND, OR, NOT, quotes "", and parentheses ()...'
            className="w-full font-mono text-sm border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleEvaluateBoolean(false)}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
            >
              Validate Syntax & Coverage
            </button>
            <button
              onClick={() => handleEvaluateBoolean(true)}
              disabled={boolEvaluating}
              className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
            >
              {boolEvaluating ? 'Evaluating with Gemini...' : 'Evaluate with Recruiter Tutor AI'}
            </button>
          </div>

          {boolLocalFeedback && (
            <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-2 text-sm">
              <div className="font-semibold text-slate-900 tabular-nums">
                Syntax & Coverage Score: {boolLocalFeedback.score}/100
              </div>
              <ul className="list-disc pl-5 text-slate-700 space-y-1">
                {boolLocalFeedback.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
              <div className="text-xs font-mono text-slate-700 pt-2 border-t border-slate-200">
                Sample Reference: {BOOLEAN_CHALLENGES[boolIdx].sampleString}
              </div>
            </div>
          )}

          {boolAiError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900">{boolAiError}</div>
          )}
          {boolAiFeedback && (
            <div className="p-4 border border-blue-200 bg-blue-50/50 rounded-lg">
              <div className="text-xs font-semibold text-blue-800 mb-2">Recruiter Tutor AI Evaluation</div>
              <FormattedText content={boolAiFeedback} />
            </div>
          )}
        </section>
      )}

      {/* 6. VISA IDENTIFICATION PRACTICE */}
      {activeTool === 'visa' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Visa Identification & Compliance Practice</h2>
            <p className="text-xs text-slate-500">
              Review each candidate scenario and select ALL compliance verifications required before submission. Always check USCIS/DOL for updates.
            </p>
          </div>

          <div className="space-y-5">
            {VISA_SCENARIOS.map((vs) => {
              const selected = visaSelections[vs.id] ?? [];
              const isGraded = Boolean(visaGraded[vs.id]);
              const isExact =
                selected.length === vs.correctIndices.length &&
                vs.correctIndices.every((idx) => selected.includes(idx));

              return (
                <div key={vs.id} className="p-5 border border-slate-200 rounded-xl space-y-3">
                  <div className="text-base font-semibold text-slate-900">{vs.candidateName}</div>
                  <p className="text-sm text-slate-700 leading-relaxed">{vs.scenario}</p>
                  <div className="text-sm font-medium text-slate-900">{vs.question}</div>
                  <div className="space-y-1.5">
                    {vs.options.map((opt, idx) => {
                      const checked = selected.includes(idx);
                      return (
                        <label
                          key={idx}
                          className={`flex items-start gap-2.5 p-2.5 border rounded-lg text-sm cursor-pointer ${
                            checked ? 'border-blue-600 bg-blue-50/70' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked ? selected.filter((i) => i !== idx) : [...selected, idx];
                              setVisaSelections((p) => ({ ...p, [vs.id]: next }));
                            }}
                            className="mt-0.5 accent-blue-700"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setVisaGraded((p) => ({ ...p, [vs.id]: true }));
                        onRecordPracticeScore('visa', isExact ? 100 : 40, 'visas');
                      }}
                      className="px-3.5 py-1.5 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800"
                    >
                      Verify Compliance Checks
                    </button>
                    <button
                      onClick={() =>
                        onAskTutor(`Walk me through the visa verification rules for this scenario: ${vs.scenario}`)
                      }
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      Ask Tutor AI
                    </button>
                  </div>
                  {isGraded && (
                    <div
                      className={`p-3 rounded-lg text-xs border ${
                        isExact
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      <span className="font-semibold">{isExact ? 'Verified Correct: ' : 'Needs Revision: '}</span>
                      {vs.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. RESUME EVALUATION PRACTICE */}
      {activeTool === 'resume' && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="text-base font-semibold text-slate-900">Target Requirement: {RESUME_EVAL_JD.title}</div>
            <div className="text-xs text-slate-600">
              Location: {RESUME_EVAL_JD.location} · Bill Rate: {RESUME_EVAL_JD.billRate} · Max Budget: {RESUME_EVAL_JD.targetW2Max} / {RESUME_EVAL_JD.targetC2CMax}
            </div>
            <div className="text-xs text-slate-700">
              Mandatory: {RESUME_EVAL_JD.mandatory.join(', ')} · Desirable: {RESUME_EVAL_JD.desirable.join(', ')} · Visas: {RESUME_EVAL_JD.visaAllowed}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SAMPLE_RESUMES.map((resItem) => {
              const chosen = resumeVerdicts[resItem.id];
              const isMatch = chosen === resItem.fitVerdict;
              return (
                <div key={resItem.id} className="p-4 border border-slate-200 rounded-xl space-y-3">
                  <div>
                    <div className="text-base font-semibold text-slate-900">{resItem.candidateLabel}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {resItem.workAuth} · {resItem.location} · {resItem.rateExpectation}
                    </div>
                  </div>
                  <p className="text-xs text-slate-700">{resItem.summary}</p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                    {resItem.experience.map((exp, idx) => (
                      <li key={idx}>{exp}</li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                    {(['strong', 'partial', 'mismatch'] as const).map((v) => (
                      <button
                        key={v}
                        onClick={() => setResumeVerdicts((p) => ({ ...p, [resItem.id]: v }))}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                          chosen === v
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {v === 'strong' ? 'Strong Fit' : v === 'partial' ? 'Partial Fit' : 'Mismatch'}
                      </button>
                    ))}
                  </div>
                  {resumeSubmitted && (
                    <div
                      className={`p-2.5 rounded-lg text-xs ${
                        isMatch ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      <span className="font-semibold">
                        Verdict: {resItem.fitVerdict.toUpperCase()} —{' '}
                      </span>
                      {resItem.evaluatorNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              setResumeSubmitted(true);
              const right = SAMPLE_RESUMES.filter((r) => resumeVerdicts[r.id] === r.fitVerdict).length;
              const pct = Math.round((right / SAMPLE_RESUMES.length) * 100);
              onRecordPracticeScore('resume', pct, 'screening');
            }}
            disabled={Object.keys(resumeVerdicts).length < SAMPLE_RESUMES.length}
            className="px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50"
          >
            Grade Resume Evaluations
          </button>
        </section>
      )}

      {/* 5B. TIMED SOURCING GAMES */}
      {activeTool === 'timed_sourcing' && (
        <TimedSourcingGame
          bestScore={progress.agencyMetrics?.timedBestScore ?? 0}
          bestSec={progress.agencyMetrics?.timedBestSec ?? 0}
          onRecordResult={(score, elapsedSec) => {
            if (onRecordTimedSourcingResult) {
              onRecordTimedSourcingResult(score, elapsedSec);
            } else {
              onRecordPracticeScore('boolean', score, 'boolean');
            }
          }}
        />
      )}

      {/* 8. MOCK ATS / VMS DESK */}
      {activeTool === 'vms_sim' && (
        <MockVmsSimulator
          passedScenarioIds={progress.agencyMetrics?.vmsPassedIds ?? []}
          onRecordVmsSubmission={(scenarioId, score, passed) => {
            if (onRecordVmsSubmission) {
              onRecordVmsSubmission(scenarioId, score, passed);
            } else {
              onRecordPracticeScore('resume', score, 'visas');
            }
          }}
        />
      )}

      {/* 9. VIRTUAL CALLING STUDIO (LIVE VOICE + TEXT) */}
      {activeTool === 'mock_call' && (
        <VirtualCallSimulator
          onRecordPracticeScore={onRecordPracticeScore}
          onCallCompleted={onCallCompleted}
        />
      )}

      {/* 9. CANDIDATE SCREENING CHECKLIST & RATE CALCULATOR */}
      {activeTool === 'screening_calc' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-700" />
              <span>Bill Rate, W2 Burden & Margin Calculator</span>
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Bill Rate ($/hr)</label>
                <input
                  type="number"
                  value={calcBillRate}
                  onChange={(e) => setCalcBillRate(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Candidate Pay Rate ($/hr)</label>
                <input
                  type="number"
                  value={calcPayRate}
                  onChange={(e) => setCalcPayRate(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tax Term</label>
                <select
                  value={calcTerm}
                  onChange={(e) => setCalcTerm(e.target.value as 'W2' | 'C2C')}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="W2">W2 (with Employer Burden)</option>
                  <option value="C2C">Corp-to-Corp (C2C)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">W2 Burden (%)</label>
                <input
                  type="number"
                  disabled={calcTerm === 'C2C'}
                  value={calcTerm === 'C2C' ? 0 : calcBurdenPct}
                  onChange={(e) => setCalcBurdenPct(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono tabular-nums disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="text-xs text-slate-500">Loaded Cost</div>
                <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
                  ${loadedCost.toFixed(2)}/hr
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="text-xs text-slate-500">Gross Margin</div>
                <div
                  className={`text-lg font-mono font-semibold tabular-nums ${
                    grossMarginDollar >= 12 ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  ${grossMarginDollar.toFixed(2)}/hr
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="text-xs text-slate-500">Margin %</div>
                <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
                  {grossMarginPct.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Pre-Submission Screening Checklist</h2>
              <button
                onClick={() =>
                  onAskTutor('Generate a beginner-friendly 10-minute candidate screening call script for a .NET Developer role.')
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Generate Call Script</span>
              </button>
            </div>
            <div className="space-y-2">
              {[
                'Verified mandatory technical skills inside recent chronological project history',
                'Asked at least 2 open-ended ("Walk me through...") technical probing questions',
                'Confirmed location, hybrid/onsite commute, or relocation timeline',
                'Verified legal work authorization & validity dates without discriminatory phrasing',
                'Confirmed W2 or C2C pay rate within client margin budget',
                'Confirmed interview availability & notice period',
                'Collected written Right to Represent (RTR) confirmation via email',
              ].map((item, idx) => (
                <label key={idx} className="flex items-start gap-2.5 p-2.5 border border-slate-200 rounded-lg text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(screeningChecks[String(idx)])}
                    onChange={() =>
                      setScreeningChecks((p) => ({ ...p, [String(idx)]: !p[String(idx)] }))
                    }
                    className="mt-0.5 accent-blue-700"
                  />
                  <span className="text-slate-700">{item}</span>
                </label>
              ))}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                {Object.values(screeningChecks).filter(Boolean).length} of 7 verification gates checked
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
