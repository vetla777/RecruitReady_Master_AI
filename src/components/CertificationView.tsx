import { Award, CheckCircle2, Lock, Printer, ShieldCheck, ArrowRight } from 'lucide-react';
import type { LearnerProgress } from '../types';
import { BrandLogo } from './BrandLogo';

export interface CertificationGate {
  id: string;
  label: string;
  currentText: string;
  targetText: string;
  passed: boolean;
}

interface CertificationViewProps {
  progress: LearnerProgress;
  learnerName: string;
  summary: {
    completedCount: number;
    totalModules: number;
    quizAccuracy: number;
    practicalAccuracy: number;
    callAvg: number;
    callCount: number;
    capstoneReqsCompleted: number;
    vmsPassedCount: number;
    certificationEligible: boolean;
    certificationGates: CertificationGate[];
  };
  onClaimCertificate: () => void;
  onJumpToGate: (gateId: string) => void;
}

export function CertificationView({
  progress,
  learnerName,
  summary,
  onClaimCertificate,
  onJumpToGate,
}: CertificationViewProps) {
  const passedCount = summary.certificationGates.filter((g) => g.passed).length;
  const certId = progress.agencyMetrics?.certificateId || '';
  const certifiedAt = progress.agencyMetrics?.certifiedAt || '';
  const isCertified = Boolean(certId);

  const handlePrintCertificate = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-medium text-blue-700">
            Score-Verified Credential · Curriculum + Quizzes + VMS + Live Voice Calls + Capstone
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2.5">
            <Award className="w-6 h-6 text-blue-700 shrink-0" />
            <span>Job-Ready US IT Recruiter Certification &amp; Scorecard</span>
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Staffing agencies trust verified competence over passive video completion. Pass all 5 real-world verification gates below to unlock your official RecruitReady Credential ID and printable verification scorecard.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
            <div className="text-slate-500">Verification Gates</div>
            <div className="text-base font-semibold font-mono text-slate-900 tabular-nums">
              {passedCount} / {summary.certificationGates.length} Passed
            </div>
          </div>
          {isCertified && (
            <button
              type="button"
              onClick={handlePrintCertificate}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          )}
        </div>
      </section>

      {/* 5 Score Gates */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Mandatory Certification Score Thresholds
          </h2>
          <span className="text-xs text-slate-500">
            Updated live as you master modules, pass VMS portals, and complete virtual calls
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {summary.certificationGates.map((gate) => (
            <div
              key={gate.id}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                gate.passed ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{gate.label}</span>
                  {gate.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </div>
                <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums">
                  {gate.currentText}
                </div>
                <div className="text-[11px] text-slate-600">Target: {gate.targetText}</div>
              </div>

              {!gate.passed && (
                <button
                  type="button"
                  onClick={() => onJumpToGate(gate.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline self-start"
                >
                  <span>Complete Gate</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {!isCertified && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
            <div className="text-xs text-slate-600">
              {summary.certificationEligible
                ? 'All 5 thresholds passed! Claim your verified Credential ID now.'
                : `Complete ${summary.certificationGates.length - passedCount} remaining verification gate(s) to unlock certificate issuance.`}
            </div>
            <button
              type="button"
              disabled={!summary.certificationEligible}
              onClick={onClaimCertificate}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-45 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Claim Official Job-Ready Certificate</span>
            </button>
          </div>
        )}
      </section>

      {/* Official Certificate & Scorecard (Printable) */}
      <section className="print-certificate bg-white border-2 border-slate-900 rounded-xl p-8 md:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <div className="text-sm font-semibold tracking-tight text-slate-900">RecruitReady</div>
              <div className="text-xs text-slate-500">US IT Recruitment &amp; Staffing Readiness Verification</div>
            </div>
          </div>
          <div className="text-left sm:text-right text-xs font-mono text-slate-600 tabular-nums space-y-0.5">
            <div>Credential ID: {isCertified ? certId : 'PENDING VERIFICATION'}</div>
            <div>
              Status:{' '}
              <span className={isCertified ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                {isCertified ? 'VERIFIED JOB-READY' : 'IN PROGRESS'}
              </span>
            </div>
            {certifiedAt && <div>Issued: {certifiedAt.slice(0, 10)}</div>}
          </div>
        </div>

        <div className="space-y-3 text-center py-2">
          <div className="text-xs uppercase tracking-widest text-blue-700 font-semibold">
            Certificate of Job-Ready Recruiting Competence
          </div>
          <h2 className="text-3xl font-semibold text-slate-900">{learnerName}</h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Has been evaluated across US staffing models (W2/1099/C2C), visa &amp; Form I-94/I-983 compliance, Boolean &amp; X-Ray sourcing, Fieldglass/Beeline VMS margin verification, live voice candidate screening &amp; rate negotiation, and end-to-end requisition delivery.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-[11px] text-slate-500">Modules Mastered</div>
            <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary.completedCount} / {summary.totalModules}
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-[11px] text-slate-500">Quiz Accuracy</div>
            <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary.quizAccuracy}%
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-[11px] text-slate-500">VMS Portals Passed</div>
            <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary.vmsPassedCount} / 4
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-[11px] text-slate-500">AI Call Avg</div>
            <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary.callCount > 0 ? `${summary.callAvg}/100` : '—'}
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-[11px] text-slate-500">Capstone Reqs</div>
            <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {summary.capstoneReqsCompleted} / 10
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-200 text-xs text-slate-500">
          <div>Program Director: Rohith Vetla · RecruitReady</div>
          <div>
            Timed Sourcing Best: {progress.agencyMetrics?.timedBestScore || 0}/100
            {progress.agencyMetrics?.timedBestSec ? ` (${progress.agencyMetrics.timedBestSec}s)` : ''}
          </div>
        </div>
      </section>
    </div>
  );
}
