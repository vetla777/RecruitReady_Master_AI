import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { CohortMemberSummary, CohortRecord } from '../types';

interface TrainerCohortViewProps {
  activeCohortId: string;
  onJoinCohort: (cohortId: string) => void;
  onOpenCertification: () => void;
}

const DEMO_COHORT_MEMBERS: CohortMemberSummary[] = [
  {
    userId: 'demo-1',
    cohortId: 'apex-batch-q4',
    displayName: 'Kavya Nair',
    modulesMastered: 11,
    quizAccuracy: 91,
    practicalAccuracy: 88,
    callAvg: 89,
    capstoneReqsCompleted: 4,
    vmsPassedCount: 4,
    certified: true,
    certificateId: 'SC-2026-KAV71A-9F20C',
  },
  {
    userId: 'demo-2',
    cohortId: 'apex-batch-q4',
    displayName: 'Rohan Deshmukh',
    modulesMastered: 10,
    quizAccuracy: 84,
    practicalAccuracy: 82,
    callAvg: 81,
    capstoneReqsCompleted: 3,
    vmsPassedCount: 3,
    certified: true,
    certificateId: 'SC-2026-ROH44B-3C11D',
  },
  {
    userId: 'demo-3',
    cohortId: 'apex-batch-q4',
    displayName: 'Samantha Brooks',
    modulesMastered: 9,
    quizAccuracy: 79,
    practicalAccuracy: 78,
    callAvg: 77,
    capstoneReqsCompleted: 2,
    vmsPassedCount: 2,
    certified: true,
    certificateId: 'SC-2026-SAM18E-5A82M',
  },
  {
    userId: 'demo-4',
    cohortId: 'apex-batch-q4',
    displayName: 'Arjun Patel',
    modulesMastered: 7,
    quizAccuracy: 72,
    practicalAccuracy: 74,
    callAvg: 68,
    capstoneReqsCompleted: 1,
    vmsPassedCount: 1,
    certified: false,
    certificateId: '',
  },
  {
    userId: 'demo-5',
    cohortId: 'apex-batch-q4',
    displayName: 'Meera Iyer',
    modulesMastered: 5,
    quizAccuracy: 64,
    practicalAccuracy: 69,
    callAvg: 62,
    capstoneReqsCompleted: 0,
    vmsPassedCount: 0,
    certified: false,
    certificateId: '',
  },
  {
    userId: 'demo-6',
    cohortId: 'apex-batch-q4',
    displayName: 'Tyler Jenkins',
    modulesMastered: 8,
    quizAccuracy: 81,
    practicalAccuracy: 76,
    callAvg: 73,
    capstoneReqsCompleted: 1,
    vmsPassedCount: 1,
    certified: false,
    certificateId: '',
  },
];

export function TrainerCohortView({
  activeCohortId,
  onJoinCohort,
  onOpenCertification,
}: TrainerCohortViewProps) {
  const { user, signInWithGoogle } = useAuth();
  const isTrainerAdmin = Boolean(user?.email && user.email.toLowerCase() === 'rohithsritech@gmail.com');

  const [viewMode, setViewMode] = useState<'demo' | 'live'>(isTrainerAdmin ? 'live' : 'demo');
  const [joinIdInput, setJoinIdInput] = useState(activeCohortId || '');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinStatus, setJoinStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [joining, setJoining] = useState(false);

  // Admin live cohorts state
  const [cohorts, setCohorts] = useState<CohortRecord[]>([]);
  const [selectedLiveCohortId, setSelectedLiveCohortId] = useState('');
  const [liveMembers, setLiveMembers] = useState<CohortMemberSummary[]>([]);
  const [newCohortId, setNewCohortId] = useState('');
  const [newCohortName, setNewCohortName] = useState('');
  const [newJoinCode, setNewJoinCode] = useState('');
  const [createStatus, setCreateStatus] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Filter controls
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'certified' | 'attention'>('all');

  useEffect(() => {
    if (!isTrainerAdmin || viewMode !== 'live') return;
    const q = query(collection(db, 'cohorts'), limit(20));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CohortRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            cohortId: String(data.cohortId || d.id),
            name: String(data.name || d.id),
            joinCode: String(data.joinCode || ''),
            createdBy: String(data.createdBy || ''),
          };
        });
        setCohorts(list);
        if (list.length > 0 && !selectedLiveCohortId) {
          setSelectedLiveCohortId(list[0].cohortId);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'cohorts');
      }
    );
    return () => unsub();
  }, [isTrainerAdmin, viewMode, selectedLiveCohortId]);

  useEffect(() => {
    if (!isTrainerAdmin || viewMode !== 'live' || !selectedLiveCohortId) {
      setLiveMembers([]);
      return;
    }
    const path = `cohorts/${selectedLiveCohortId}/members`;
    const q = query(collection(db, 'cohorts', selectedLiveCohortId, 'members'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CohortMemberSummary[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            userId: String(data.userId || d.id),
            cohortId: String(data.cohortId || selectedLiveCohortId),
            displayName: String(data.displayName || 'Trainee'),
            modulesMastered: Number(data.modulesMastered || 0),
            quizAccuracy: Number(data.quizAccuracy || 0),
            practicalAccuracy: Number(data.practicalAccuracy || 0),
            callAvg: Number(data.callAvg || 0),
            capstoneReqsCompleted: Number(data.capstoneReqsCompleted || 0),
            vmsPassedCount: Number(data.vmsPassedCount || 0),
            certified: Boolean(data.certified),
            certificateId: String(data.certificateId || ''),
          };
        });
        list.sort((a, b) => Number(b.certified) - Number(a.certified) || b.modulesMastered - a.modulesMastered);
        setLiveMembers(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return () => unsub();
  }, [isTrainerAdmin, viewMode, selectedLiveCohortId]);

  const handleJoinCohortSubmit = async () => {
    const cleanId = joinIdInput.trim();
    const cleanCode = joinCodeInput.trim();
    if (!cleanId || !/^[a-zA-Z0-9_-]{2,64}$/.test(cleanId)) {
      setJoinStatus({ ok: false, msg: 'Enter a valid Cohort ID (letters, numbers, hyphens, or underscores).' });
      return;
    }
    if (!user) {
      setJoinStatus({ ok: false, msg: 'Please sign in with Google first to link your progress to a training cohort.' });
      return;
    }
    setJoining(true);
    setJoinStatus(null);
    try {
      const snap = await getDoc(doc(db, 'cohorts', cleanId));
      if (!snap.exists()) {
        setJoinStatus({ ok: false, msg: `Cohort "${cleanId}" was not found.` });
        return;
      }
      const expectedCode = String(snap.data().joinCode || '');
      if (expectedCode && cleanCode !== expectedCode) {
        setJoinStatus({ ok: false, msg: 'Join Code does not match this cohort.' });
        return;
      }
      onJoinCohort(cleanId);
      setJoinStatus({
        ok: true,
        msg: `Enrolled in "${String(snap.data().name || cleanId)}". Your readiness scores now sync automatically.`,
      });
    } catch (err) {
      setJoinStatus({
        ok: false,
        msg: err instanceof Error ? err.message : 'Unable to verify cohort.',
      });
    } finally {
      setJoining(false);
    }
  };

  const handleCreateCohort = async () => {
    if (!isTrainerAdmin || !user || creating) return;
    const cleanId = newCohortId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    const cleanName = newCohortName.trim();
    const cleanCode = newJoinCode.trim().replace(/[^a-zA-Z0-9_-]/g, '');

    if (cleanId.length < 2 || cleanName.length < 2 || cleanCode.length < 2) {
      setCreateStatus('Provide Cohort ID, Cohort Name, and Join Code (at least 2 characters each).');
      return;
    }

    setCreating(true);
    setCreateStatus(null);
    try {
      await setDoc(doc(db, 'cohorts', cleanId), {
        cohortId: cleanId,
        name: cleanName.slice(0, 100),
        joinCode: cleanCode.slice(0, 32),
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSelectedLiveCohortId(cleanId);
      setNewCohortId('');
      setNewCohortName('');
      setNewJoinCode('');
      setCreateStatus(`Created cohort "${cleanName}" (ID: ${cleanId}, Code: ${cleanCode}).`);
    } catch (err) {
      setCreateStatus(err instanceof Error ? err.message : 'Failed to create cohort.');
    } finally {
      setCreating(false);
    }
  };

  const activeMembers = viewMode === 'live' && isTrainerAdmin ? liveMembers : DEMO_COHORT_MEMBERS;
  const isDemoMode = !(viewMode === 'live' && isTrainerAdmin);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return activeMembers.filter((m) => {
      const matchesName = !q || m.displayName.toLowerCase().includes(q) || m.certificateId.toLowerCase().includes(q);
      if (!matchesName) return false;
      if (statusFilter === 'certified') return m.certified;
      if (statusFilter === 'attention') {
        return !m.certified && (m.quizAccuracy < 75 || m.callAvg < 75 || m.modulesMastered < 8);
      }
      return true;
    });
  }, [activeMembers, searchQuery, statusFilter]);

  const certifiedTotal = activeMembers.filter((m) => m.certified).length;
  const avgQuizBatch =
    activeMembers.length > 0
      ? Math.round(activeMembers.reduce((s, m) => s + m.quizAccuracy, 0) / activeMembers.length)
      : 0;
  const avgCallBatch =
    activeMembers.length > 0
      ? Math.round(activeMembers.reduce((s, m) => s + m.callAvg, 0) / activeMembers.length)
      : 0;

  const handleExportCsv = () => {
    const headers = [
      'Trainee',
      'Cohort',
      'ModulesMastered',
      'QuizAccuracy%',
      'PracticeLab%',
      'VirtualCallAvg',
      'VMSPassed',
      'CapstoneReqs',
      'Certified',
      'CertificateID',
    ];
    const rows = filteredMembers.map((m) => [
      `"${m.displayName.replace(/"/g, '""')}"`,
      m.cohortId,
      m.modulesMastered,
      m.quizAccuracy,
      m.practicalAccuracy,
      m.callAvg,
      m.vmsPassedCount,
      m.capstoneReqsCompleted,
      m.certified ? 'YES' : 'NO',
      m.certificateId || '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `recruitready-cohort-${isDemoMode ? 'client-demo' : selectedLiveCohortId || 'batch'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-medium text-blue-700">
            Agency Delivery Manager &amp; Client Presentation Console
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-blue-700 shrink-0" />
            <span>Trainer Cohort &amp; Client Demo Readiness Console</span>
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Track trainee batch readiness before assigning recruiters onto live client VMS desks, let freshers join an agency batch, or switch to the Client Demo Batch view during live stakeholder walkthroughs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('demo')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                isDemoMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Client Demo Preview
            </button>
            {isTrainerAdmin && (
              <button
                type="button"
                onClick={() => setViewMode('live')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  !isDemoMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Live Trainer Cohorts
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenCertification}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5 text-blue-700" />
            <span>My Certificate</span>
          </button>
        </div>
      </section>

      {/* Trainee Cohort Join Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-blue-700" />
            <span>Trainee Batch Enrollment</span>
          </div>
          <p className="text-xs text-slate-600">
            {activeCohortId
              ? `Synced to cohort "${activeCohortId}". Your module, VMS, call, and certificate status updates live for your trainer.`
              : 'Have a Cohort ID and Join Code from your staffing agency trainer? Link your profile below (no email address is shared).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={joinIdInput}
            onChange={(e) => setJoinIdInput(e.target.value)}
            placeholder="Cohort ID (e.g., batch-2026-q4)"
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs w-44"
          />
          <input
            type="text"
            value={joinCodeInput}
            onChange={(e) => setJoinCodeInput(e.target.value)}
            placeholder="Join Code"
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs w-32"
          />
          {user ? (
            <button
              type="button"
              disabled={joining}
              onClick={() => void handleJoinCohortSubmit()}
              className="px-3.5 py-1.5 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
            >
              {joining ? 'Verifying...' : activeCohortId ? 'Update Cohort' : 'Join Cohort'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-3.5 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              Sign In to Join
            </button>
          )}
        </div>
      </section>

      {joinStatus && (
        <div
          className={`p-3 rounded-lg border text-xs ${
            joinStatus.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {joinStatus.msg}
        </div>
      )}

      {/* Admin Create Cohort Panel */}
      {isTrainerAdmin && viewMode === 'live' && (
        <section className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Trainer Admin: Manage Live Cohorts</span>
            </div>
            {cohorts.length > 0 && (
              <select
                value={selectedLiveCohortId}
                onChange={(e) => setSelectedLiveCohortId(e.target.value)}
                className="border border-slate-300 bg-white rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                {cohorts.map((c) => (
                  <option key={c.cohortId} value={c.cohortId}>
                    {c.name} ({c.cohortId} · Code: {c.joinCode})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={newCohortId}
              onChange={(e) => setNewCohortId(e.target.value)}
              placeholder="Cohort ID (e.g., apex-q4)"
              className="border border-slate-300 bg-white rounded-lg px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newCohortName}
              onChange={(e) => setNewCohortName(e.target.value)}
              placeholder="Display Name (Apex Batch Q4)"
              className="border border-slate-300 bg-white rounded-lg px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newJoinCode}
              onChange={(e) => setNewJoinCode(e.target.value)}
              placeholder="Join Code (e.g., APEX26)"
              className="border border-slate-300 bg-white rounded-lg px-3 py-2 text-xs"
            />
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleCreateCohort()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{creating ? 'Creating...' : 'Create Cohort'}</span>
            </button>
          </div>
          {createStatus && <div className="text-xs text-slate-700">{createStatus}</div>}
        </section>
      )}

      {/* Batch KPI Strip & Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-blue-700">
              {isDemoMode
                ? 'Sample Client Demo Dataset · Apex US Staffing (Batch 2026-Q4)'
                : `Live Firestore Cohort · ${selectedLiveCohortId || 'Select or Create a Cohort'}`}
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Batch Job-Readiness Matrix</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter trainee or ID..."
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs w-44"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'certified', label: 'Certified' },
                  { id: 'attention', label: 'Needs Coaching' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                    statusFilter === f.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Trainees in Batch</div>
            <div className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {activeMembers.length}
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Job-Ready Certified</div>
            <div className="text-xl font-semibold text-emerald-700 font-mono tabular-nums mt-0.5">
              {certifiedTotal} / {activeMembers.length}
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Batch Quiz Avg</div>
            <div className="text-xl font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {avgQuizBatch}%
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="text-xs text-slate-500">Batch AI Call Avg</div>
            <div className="text-xl font-semibold text-blue-700 font-mono tabular-nums mt-0.5">
              {avgCallBatch}/100
            </div>
          </div>
        </div>

        {/* Roster Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-semibold">Trainee</th>
                <th className="py-3 px-3 font-semibold">Modules</th>
                <th className="py-3 px-3 font-semibold">Quiz Avg</th>
                <th className="py-3 px-3 font-semibold">Practice + VMS</th>
                <th className="py-3 px-3 font-semibold">AI Call Avg</th>
                <th className="py-3 px-3 font-semibold">Capstone Reqs</th>
                <th className="py-3 px-4 font-semibold">Readiness Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No cohort trainees match the current filter.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((m) => (
                  <tr key={m.userId} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{m.displayName}</div>
                      {m.certificateId && (
                        <div className="font-mono text-[11px] text-slate-500">{m.certificateId}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums">{m.modulesMastered}/12</td>
                    <td className="py-3 px-3 font-mono tabular-nums">{m.quizAccuracy}%</td>
                    <td className="py-3 px-3 font-mono tabular-nums">
                      {m.practicalAccuracy}% ({m.vmsPassedCount} VMS)
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums">{m.callAvg}/100</td>
                    <td className="py-3 px-3 font-mono tabular-nums">{m.capstoneReqsCompleted}/10</td>
                    <td className="py-3 px-4">
                      {m.certified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Job-Ready Certified</span>
                        </span>
                      ) : (
                        <span className="text-amber-700 font-medium">In Training</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
