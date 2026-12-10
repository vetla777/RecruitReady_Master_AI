import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Play, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { SOURCING_GAME_ROUNDS, type SourcingGameRound } from '../data/agencySimData';

interface TimedSourcingGameProps {
  bestScore: number;
  bestSec: number;
  onRecordResult: (scorePercent: number, durationSec: number) => void;
}

function checkBalancedParens(query: string): boolean {
  let depth = 0;
  for (const ch of query) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

function gradeRound(
  round: SourcingGameRound,
  rawInput: string,
  timedOut: boolean
): { score: number; passed: boolean; notes: string[] } {
  const q = rawInput.trim();
  const notes: string[] = [];
  if (!q) {
    return {
      score: 0,
      passed: false,
      notes: ['No sourcing string entered before submission.'],
    };
  }

  let score = 0;
  const lower = q.toLowerCase();

  // 1. Balanced parentheses (15 pts)
  if (checkBalancedParens(q)) {
    score += 15;
    notes.push('Parentheses balanced cleanly.');
  } else {
    notes.push('Unbalanced parentheses detected—pair every "(" with ")".');
  }

  // 2. Required operators (25 pts)
  const missingOps = round.requiredOperators.filter((op) => {
    if (op.startsWith('site:')) return !lower.includes(op.toLowerCase());
    return !new RegExp(`\\b${op}\\b`).test(q);
  });
  const opPts = Math.round(
    ((round.requiredOperators.length - missingOps.length) / Math.max(1, round.requiredOperators.length)) * 25
  );
  score += opPts;
  if (missingOps.length === 0) {
    notes.push(`All required operators present (${round.requiredOperators.join(', ')}).`);
  } else {
    notes.push(`Missing required operator(s): ${missingOps.join(', ')}.`);
  }

  // 3. No broken patterns (15 pts)
  const badHits = round.forbiddenPatterns.filter((pat) => lower.includes(pat));
  if (badHits.length === 0) {
    score += 15;
    notes.push('Zero lowercase/invalid operator traps detected.');
  } else {
    notes.push(`Fix syntax traps: avoid ${badHits.map((b) => `"${b.trim()}"`).join(', ')}.`);
  }

  // 4. Skill / exclusion group coverage (45 pts)
  let covered = 0;
  const missedGroups: string[] = [];
  round.requiredGroups.forEach((grp) => {
    if (grp.some((kw) => lower.includes(kw))) {
      covered += 1;
    } else {
      missedGroups.push(grp[0]);
    }
  });
  const groupPts = Math.round((covered / Math.max(1, round.requiredGroups.length)) * 45);
  score += groupPts;
  notes.push(`Covered ${covered}/${round.requiredGroups.length} targeting/exclusion groups.`);
  if (missedGroups.length > 0) {
    notes.push(`Add coverage for: ${missedGroups.join(', ')}.`);
  }

  if (timedOut) {
    score = Math.max(0, score - 10);
    notes.push('Clock expired (-10 speed penalty).');
  }

  const finalScore = Math.max(0, Math.min(100, score));
  return {
    score: finalScore,
    passed: finalScore >= 75,
    notes,
  };
}

export function TimedSourcingGame({ bestScore, bestSec, onRecordResult }: TimedSourcingGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const round = SOURCING_GAME_ROUNDS[roundIdx] ?? SOURCING_GAME_ROUNDS[0];

  const [queryInput, setQueryInput] = useState(round.starterDraft);
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(round.timeLimitSec);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    notes: string[];
    elapsedSec: number;
  } | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          const graded = gradeRound(round, queryInput, true);
          const elapsed = round.timeLimitSec;
          setResult({ ...graded, elapsedSec: elapsed });
          onRecordResult(graded.score, elapsed);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, round, queryInput, onRecordResult]);

  const selectRound = (idx: number) => {
    const next = SOURCING_GAME_ROUNDS[idx] ?? SOURCING_GAME_ROUNDS[0];
    setRoundIdx(idx);
    setQueryInput(next.starterDraft);
    setIsRunning(false);
    setSecondsLeft(next.timeLimitSec);
    setResult(null);
  };

  const handleStartRound = () => {
    setResult(null);
    setSecondsLeft(round.timeLimitSec);
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setQueryInput(round.starterDraft);
    setSecondsLeft(round.timeLimitSec);
    setResult(null);
  };

  const handleSubmit = () => {
    setIsRunning(false);
    const elapsed = Math.max(1, round.timeLimitSec - secondsLeft);
    const graded = gradeRound(round, queryInput, false);
    setResult({ ...graded, elapsedSec: elapsed });
    onRecordResult(graded.score, elapsed);
  };

  const modeLabel = useMemo(
    () => (round.mode === 'boolean_bug_hunt' ? 'Boolean Bug Hunt' : 'X-Ray Profile Finder'),
    [round.mode]
  );

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-700">
            Timed Sourcing Sprint · Boolean Bug Hunts &amp; Google X-Ray Challenges
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
            Timed Boolean &amp; X-Ray Sourcing Games
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Inspired by agency sourcing competitions: repair broken recruiter queries or write clean LinkedIn/GitHub X-Ray strings before the timer hits zero.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs">
            <div className="text-slate-500">Personal Best</div>
            <div className="font-mono font-semibold text-slate-900 tabular-nums flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span>{bestScore > 0 ? `${bestScore}/100 (${bestSec}s)` : 'Not scored yet'}</span>
            </div>
          </div>

          <div
            className={`px-3.5 py-2 border rounded-lg text-xs ${
              secondsLeft <= 15 && isRunning
                ? 'bg-red-50 border-red-300 text-red-900'
                : 'bg-slate-900 border-slate-900 text-white'
            }`}
          >
            <div className={secondsLeft <= 15 && isRunning ? 'text-red-700' : 'text-slate-300'}>Timer</div>
            <div className="font-mono text-base font-semibold tabular-nums flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{secondsLeft}s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Round Picker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {SOURCING_GAME_ROUNDS.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            onClick={() => selectRound(idx)}
            className={`p-3 rounded-lg border text-left transition-colors ${
              roundIdx === idx
                ? 'bg-blue-50/70 border-blue-600'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-[11px] font-medium text-blue-700">
              {r.stack} · {r.mode === 'boolean_bug_hunt' ? 'Bug Hunt' : 'X-Ray Sprint'} ({r.timeLimitSec}s)
            </div>
            <div className="text-xs font-semibold text-slate-900 mt-0.5">{r.title}</div>
          </button>
        ))}
      </div>

      {/* Active Challenge Workspace */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-900">
            {round.title} · <span className="text-blue-700">{modeLabel}</span>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Required operators: {round.requiredOperators.join(' · ')}
          </span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{round.brief}</p>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-slate-700">
          Your Search String (press Start Sprint to begin the countdown, or submit anytime)
        </label>
        <textarea
          rows={3}
          value={queryInput}
          onChange={(e) => {
            if (!isRunning && !result) setIsRunning(true);
            setQueryInput(e.target.value);
          }}
          placeholder={
            round.mode === 'xray_finder'
              ? 'site:linkedin.com/in ("Skill A" OR "Skill B") ("Location") -"Recruiter"'
              : 'Fix the uppercase AND / OR / NOT operators, quotes, and parentheses...'
          }
          className="w-full font-mono text-sm border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!isRunning && !result && (
          <button
            type="button"
            onClick={handleStartRound}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white text-sm font-medium rounded-lg hover:bg-emerald-800 whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>Start {round.timeLimitSec}s Sprint</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 whitespace-nowrap"
        >
          Lock &amp; Score Query
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 bg-white text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Round</span>
        </button>
      </div>

      {result && (
        <div
          className={`p-4 border rounded-xl space-y-2.5 text-sm ${
            result.passed
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold flex items-center gap-2 tabular-nums">
              {result.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>
                Sprint Score: {result.score}/100 ({result.passed ? 'Passed' : 'Needs Cleanup'}) · Time:{' '}
                {result.elapsedSec}s
              </span>
            </div>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            {result.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-200/80 text-xs space-y-1">
            <div className="font-semibold text-slate-900">Why this matters: {round.explanation}</div>
            <div className="font-mono text-slate-800 bg-white/80 p-2 rounded border border-slate-200 break-words">
              Reference Solution: {round.sampleSolution}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
