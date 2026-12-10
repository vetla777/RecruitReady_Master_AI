import { useState } from 'react';
import { BookOpen, CheckCircle2, MessageSquare, PhoneCall, ShieldCheck } from 'lucide-react';
import { MOCK_CALL_PERSONAS } from '../data/practiceData';
import type { LearnerProgress, TopicArea } from '../types';
import { VirtualCallSimulator } from './VirtualCallSimulator';

interface VirtualCallHubViewProps {
  progress: LearnerProgress;
  onRecordPracticeScore: (
    category: 'jd' | 'boolean' | 'visa' | 'resume' | 'screening',
    scorePercent: number,
    mistakeArea?: TopicArea
  ) => void;
  onCallCompleted: () => void;
  onAskTutor: (prompt: string) => void;
}

const CALL_BLUEPRINT_STEPS = [
  {
    step: '01. Greet & Pitch Role',
    timing: '0:00 – 0:30',
    script: 'State your name, RecruitReady Staffing, job title, city/hybrid policy, and ask if they have 5 minutes.',
    avoid: 'Never ask "Are you looking for a job?" abruptly without naming the role and location.',
  },
  {
    step: '02. Probe Core Tech Depth',
    timing: '0:30 – 2:00',
    script: 'Ask one open-ended "Walk me through your last project using [mandatory skill]" question.',
    avoid: 'Avoid reading a checklist of yes/no questions ("Do you know Azure? Yes. SQL? Yes.").',
  },
  {
    step: '03. Verify Work Authorization',
    timing: '2:00 – 3:00',
    script: 'Politely ask current US work authorization, Form I-94/EAD validity, and W2 vs C2C employer status.',
    avoid: 'Never confuse expired passport visa stamps with Form I-94 stay validity or ask nationality.',
  },
  {
    step: '04. Align Rate & Tax Term',
    timing: '3:00 – 4:00',
    script: 'Confirm exact hourly rate and tax model (W2 vs 1099 vs C2C) within the client margin cap.',
    avoid: 'Never reveal the end client Bill Rate or promise H-1B/1099 options that the req forbids.',
  },
  {
    step: '05. Availability & RTR Close',
    timing: '4:00 – 5:00',
    script: 'Confirm interview availability, notice period, and request written email Right to Represent (RTR).',
    avoid: 'Never submit any candidate to a VMS portal before capturing written RTR confirmation.',
  },
];

export function VirtualCallHubView({
  progress,
  onRecordPracticeScore,
  onCallCompleted,
  onAskTutor,
}: VirtualCallHubViewProps) {
  const [selectedPersonaIdx, setSelectedPersonaIdx] = useState(0);
  const [showBlueprint, setShowBlueprint] = useState(true);
  const [trackFilter, setTrackFilter] = useState<'candidate' | 'negotiation'>('candidate');

  const filteredPersonas = MOCK_CALL_PERSONAS.map((p, idx) => ({ p, idx })).filter(({ p }) => {
    const cat = p.scenarioCategory ?? 'candidate_screening';
    return trackFilter === 'candidate'
      ? cat === 'candidate_screening'
      : cat !== 'candidate_screening';
  });

  const handleTrackSwitch = (nextTrack: 'candidate' | 'negotiation') => {
    setTrackFilter(nextTrack);
    const firstMatch = MOCK_CALL_PERSONAS.findIndex((p) => {
      const cat = p.scenarioCategory ?? 'candidate_screening';
      return nextTrack === 'candidate' ? cat === 'candidate_screening' : cat !== 'candidate_screening';
    });
    if (firstMatch >= 0) setSelectedPersonaIdx(firstMatch);
  };

  const activePersona = MOCK_CALL_PERSONAS[selectedPersonaIdx] ?? MOCK_CALL_PERSONAS[0];
  const callsToday = progress.dailyTarget.callsCompletedToday ?? 0;
  const targetCalls = progress.dailyTarget.targetCalls ?? 1;
  const screeningScores = progress.practiceScores.screening;
  const avgCallScore =
    screeningScores.length > 0
      ? Math.round(screeningScores.reduce((a, b) => a + b, 0) / screeningScores.length)
      : null;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-medium text-blue-700">
            Fresher Confidence Academy · 8 Scenarios · Candidate Screening, HM Intake &amp; Margin Negotiation
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2.5">
            <PhoneCall className="w-6 h-6 text-emerald-700 shrink-0" />
            <span>Virtual Screening &amp; Negotiation Call Lab</span>
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Build calm phone confidence before dialing real consultants, Hiring Managers, or subvendors. Test your mic, track your live Talk-to-Listen ratio, follow the 5-gate call playbook, and earn AI coaching scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-0.5">
            <div className="text-slate-500">Daily Call Goal</div>
            <div className="text-base font-semibold text-slate-900 font-mono tabular-nums">
              {callsToday} / {targetCalls} calls
            </div>
          </div>
          <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-0.5">
            <div className="text-slate-500">Avg Call Score</div>
            <div className="text-base font-semibold text-blue-700 font-mono tabular-nums">
              {avgCallScore !== null ? `${avgCallScore}/100` : 'No scores yet'}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Give me a calm, word-for-word 5-minute call script for "${activePersona.title}" (${activePersona.roleContext}), including how to address ${activePersona.workAuthType} and ${activePersona.targetRate}.`
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Get Script for This Call</span>
          </button>
        </div>
      </section>

      {/* Scenario Track & Persona Selector Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-900">01. Pick Call Track &amp; Scenario</h2>
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => handleTrackSwitch('candidate')}
                className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                  trackFilter === 'candidate' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Candidate Screening (5)
              </button>
              <button
                type="button"
                onClick={() => handleTrackSwitch('negotiation')}
                className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                  trackFilter === 'negotiation' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                HM Intake &amp; Negotiation (3)
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBlueprint((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{showBlueprint ? 'Hide 5-Minute Call Playbook' : 'Show 5-Minute Call Playbook'}</span>
          </button>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-3 ${
            filteredPersonas.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-3'
          }`}
        >
          {filteredPersonas.map(({ p, idx }) => {
            const active = selectedPersonaIdx === idx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPersonaIdx(idx)}
                className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-blue-50/70 border-blue-600'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-blue-700">
                    {p.level} · {p.workAuthType}
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{p.shortLabel}</div>
                </div>
                <div className="text-xs text-slate-600 tabular-nums">Target: {p.targetRate}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Optional 5-Minute Confidence Playbook */}
      {showBlueprint && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>02. The 5-Minute Recruiter Call Flow (Cheat Sheet)</span>
            </h2>
            <span className="text-xs text-slate-500">Keep these 5 stages visible while dialing</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {CALL_BLUEPRINT_STEPS.map((item) => (
              <div key={item.step} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{item.step}</span>
                </div>
                <div className="font-mono text-[11px] text-blue-700 tabular-nums">{item.timing}</div>
                <p className="text-slate-700 leading-relaxed">{item.script}</p>
                <p className="text-slate-500 pt-1 border-t border-slate-200">
                  <span className="font-medium text-amber-800">Avoid:</span> {item.avoid}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Active Studio */}
      <VirtualCallSimulator
        selectedPersonaIdx={selectedPersonaIdx}
        onSelectPersonaIdx={setSelectedPersonaIdx}
        onRecordPracticeScore={onRecordPracticeScore}
        onCallCompleted={onCallCompleted}
      />

      {/* Confidence Guarantee / Self-Review Tip */}
      <section className="p-4 bg-slate-100/80 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700">
        <div className="flex items-start sm:items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Tip: Run each persona twice — first in <strong>Warm-Up</strong> mode with Live Voice or Text, then switch to <strong>Objection</strong> mode to practice rate and visa pushback.
          </span>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'What are the top 5 phone etiquette mistakes US IT recruitment freshers make during their first candidate screening calls, and how do I sound confident?'
            )
          }
          className="font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
        >
          Ask Coach for Call Tips →
        </button>
      </section>
    </div>
  );
}
