import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { CAPSTONE_REQUISITIONS, DEMO_REQ_ID, createEmptyCapstoneStepData } from '../data/capstoneData';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AgencyMetrics,
  CapstoneReqProgress,
  CapstoneStepData,
  CurriculumModule,
  DailyTargetHistoryEntry,
  LearnerProgress,
  MasteryStatus,
  TopicArea,
} from '../types';

const STORAGE_KEY = 'staffcraft_academy_progress_v1';

function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyAgencyMetrics(): AgencyMetrics {
  return {
    vmsPassedIds: [],
    timedBestScore: 0,
    timedBestSec: 0,
    activeCohortId: '',
    certificateId: '',
    certifiedAt: '',
  };
}

function createInitialProgress(): LearnerProgress {
  return {
    modules: {},
    dailyTarget: {
      date: todayDateStr(),
      modulesStudiedToday: 0,
      quizzesCompletedToday: 0,
      practiceCompletedToday: 0,
      callsCompletedToday: 0,
      targetModules: 1,
      targetQuizzes: 1,
      targetPractice: 2,
      targetCalls: 1,
    },
    quizHistory: [],
    practiceScores: {
      jd: [],
      boolean: [],
      visa: [],
      resume: [],
      screening: [],
    },
    mistakesByArea: {
      staffing_models: 0,
      tax_rates: 0,
      visas: 0,
      tech_stacks: 0,
      boolean: 0,
      screening: 0,
    },
    capstoneStepsCompleted: [],
    capstoneData: createEmptyCapstoneStepData(),
    capstoneByReq: {
      [DEMO_REQ_ID]: {
        stepsCompleted: [],
        data: createEmptyCapstoneStepData(),
      },
    },
    agencyMetrics: createEmptyAgencyMetrics(),
  };
}

function clampString(val: unknown, maxLen = 4000): string {
  if (typeof val !== 'string') return '';
  return val.length > maxLen ? val.slice(0, maxLen) : val;
}

function clampStringArray(val: unknown, maxItems = 20, maxItemLen = 160): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .slice(0, maxItems)
    .map((s) => clampString(s, maxItemLen));
}

function sanitizeStepData(raw?: Partial<CapstoneStepData>): CapstoneStepData {
  return {
    identifiedPrimarySkills: clampStringArray(raw?.identifiedPrimarySkills),
    identifiedSecondarySkills: clampStringArray(raw?.identifiedSecondarySkills),
    booleanString: clampString(raw?.booleanString, 2000),
    shortlistedCandidateIds: clampStringArray(raw?.shortlistedCandidateIds, 10, 120),
    outreachDraft: clampString(raw?.outreachDraft, 4000),
    screeningNotes: clampString(raw?.screeningNotes, 4000),
    verifiedVisaCandidateId: clampString(raw?.verifiedVisaCandidateId, 120),
    agreedPayRate: clampString(raw?.agreedPayRate, 300),
    submissionSummary: clampString(raw?.submissionSummary, 4000),
    interviewSlot: clampString(raw?.interviewSlot, 500),
    feedbackNotes: clampString(raw?.feedbackNotes, 4000),
    followUpPlan: clampString(raw?.followUpPlan, 4000),
  };
}

function sanitizeAgencyMetrics(raw?: Partial<AgencyMetrics>): AgencyMetrics {
  return {
    vmsPassedIds: clampStringArray(raw?.vmsPassedIds, 30, 80),
    timedBestScore: Math.max(0, Math.min(100, Math.round(Number(raw?.timedBestScore || 0)))),
    timedBestSec: Math.max(0, Math.min(3600, Math.round(Number(raw?.timedBestSec || 0)))),
    activeCohortId: clampString(raw?.activeCohortId, 64),
    certificateId: clampString(raw?.certificateId, 64),
    certifiedAt: clampString(raw?.certifiedAt, 64),
  };
}

function computeReadinessSnapshot(progress: LearnerProgress) {
  const totalModules = CURRICULUM_MODULES.length;
  const masteredCount = CURRICULUM_MODULES.filter((m) => progress.modules[m.id]?.status === 'mastered').length;
  const quizAccuracy =
    progress.quizHistory.length > 0
      ? Math.round(progress.quizHistory.reduce((acc, q) => acc + q.scorePercent, 0) / progress.quizHistory.length)
      : 0;

  const allPractice = [
    ...progress.practiceScores.jd,
    ...progress.practiceScores.boolean,
    ...progress.practiceScores.visa,
    ...progress.practiceScores.resume,
    ...progress.practiceScores.screening,
  ];
  const practicalAccuracy =
    allPractice.length > 0 ? Math.round(allPractice.reduce((acc, s) => acc + s, 0) / allPractice.length) : 0;

  const screeningScores = progress.practiceScores.screening;
  const callCount = screeningScores.length;
  const callAvg =
    callCount > 0 ? Math.round(screeningScores.reduce((acc, s) => acc + s, 0) / callCount) : 0;

  const capstoneReqsCompleted = CAPSTONE_REQUISITIONS.filter((req) => {
    const steps =
      progress.capstoneByReq?.[req.id]?.stepsCompleted.length ??
      (req.id === DEMO_REQ_ID ? progress.capstoneStepsCompleted.length : 0);
    return steps >= 15;
  }).length;

  const demoCompleted =
    (progress.capstoneByReq?.[DEMO_REQ_ID]?.stepsCompleted.length ?? progress.capstoneStepsCompleted.length) >= 15;

  const vmsPassedCount = progress.agencyMetrics?.vmsPassedIds.length ?? 0;

  const gates = [
    {
      id: 'modules',
      label: 'Curriculum Mastery',
      currentText: `${masteredCount} / ${totalModules} modules`,
      targetText: '8 / 12 mastered',
      passed: masteredCount >= 8,
    },
    {
      id: 'quiz',
      label: 'Quiz Accuracy',
      currentText: `${quizAccuracy}% avg`,
      targetText: '≥ 75% avg',
      passed: quizAccuracy >= 75 && progress.quizHistory.length >= 1,
    },
    {
      id: 'practice',
      label: 'Practice Lab & VMS Avg',
      currentText: `${practicalAccuracy}% (${vmsPassedCount} VMS passed)`,
      targetText: '≥ 75% + 1 VMS submittal',
      passed: practicalAccuracy >= 75 && vmsPassedCount >= 1,
    },
    {
      id: 'calls',
      label: 'Virtual Call Readiness',
      currentText: callCount > 0 ? `${callAvg}/100 (${callCount} calls)` : '0 calls scored',
      targetText: '≥ 75/100 across ≥ 2 calls',
      passed: callAvg >= 75 && callCount >= 2,
    },
    {
      id: 'capstone',
      label: 'Capstone Multi-Req Execution',
      currentText: `${capstoneReqsCompleted} / 10 reqs (${demoCompleted ? 'Demo #1 done' : 'Demo #1 pending'})`,
      targetText: 'Demo #1 + ≥ 1 extra req (≥ 2/10)',
      passed: demoCompleted && capstoneReqsCompleted >= 2,
    },
  ];

  const eligible = gates.every((g) => g.passed);

  return {
    masteredCount,
    quizAccuracy,
    practicalAccuracy,
    callAvg,
    callCount,
    capstoneReqsCompleted,
    vmsPassedCount,
    gates,
    eligible,
  };
}

function sanitizeStepsList(val: unknown): number[] {
  if (!Array.isArray(val)) return [];
  const valid = val.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 15);
  return Array.from(new Set(valid)).sort((a, b) => a - b).slice(0, 20);
}

function normalizeProgress(raw: Partial<LearnerProgress>): LearnerProgress {
  const initial = createInitialProgress();
  const today = todayDateStr();
  const parsedDaily = raw.dailyTarget;
  const targetModules = Math.max(1, Math.min(12, Math.round(parsedDaily?.targetModules ?? 1)));
  const targetQuizzes = Math.max(1, Math.min(20, Math.round(parsedDaily?.targetQuizzes ?? 1)));
  const targetPractice = Math.max(1, Math.min(20, Math.round(parsedDaily?.targetPractice ?? 2)));
  const targetCalls = Math.max(1, Math.min(10, Math.round(parsedDaily?.targetCalls ?? 1)));

  const dailyTarget =
    parsedDaily && parsedDaily.date === today
      ? {
          date: today,
          modulesStudiedToday: parsedDaily.modulesStudiedToday ?? 0,
          quizzesCompletedToday: parsedDaily.quizzesCompletedToday ?? 0,
          practiceCompletedToday: parsedDaily.practiceCompletedToday ?? 0,
          callsCompletedToday: parsedDaily.callsCompletedToday ?? 0,
          targetModules,
          targetQuizzes,
          targetPractice,
          targetCalls,
        }
      : {
          ...initial.dailyTarget,
          targetModules,
          targetQuizzes,
          targetPractice,
          targetCalls,
        };

  const demoSteps = sanitizeStepsList(raw.capstoneStepsCompleted);
  const demoData = sanitizeStepData(raw.capstoneData);

  const normalizedByReq: Record<string, CapstoneReqProgress> = {};
  if (raw.capstoneByReq && typeof raw.capstoneByReq === 'object') {
    const entries = Object.entries(raw.capstoneByReq).slice(0, 15);
    for (const [reqKey, reqVal] of entries) {
      if (!reqKey || !reqVal || typeof reqVal !== 'object') continue;
      normalizedByReq[reqKey] = {
        stepsCompleted: sanitizeStepsList(reqVal.stepsCompleted),
        data: sanitizeStepData(reqVal.data),
      };
    }
  }

  const rawDemoEntry = normalizedByReq[DEMO_REQ_ID];
  const hasTopLevelDemo =
    demoSteps.length > 0 ||
    Object.values(demoData).some((v) => (Array.isArray(v) ? v.length > 0 : v.trim().length > 0));
  const finalDemoSteps = hasTopLevelDemo ? demoSteps : rawDemoEntry?.stepsCompleted ?? [];
  const finalDemoData = hasTopLevelDemo ? demoData : rawDemoEntry?.data ?? createEmptyCapstoneStepData();

  normalizedByReq[DEMO_REQ_ID] = {
    stepsCompleted: finalDemoSteps,
    data: finalDemoData,
  };

  return {
    ...initial,
    ...raw,
    dailyTarget,
    modules: raw.modules ?? {},
    quizHistory: Array.isArray(raw.quizHistory) ? raw.quizHistory.slice(0, 30) : [],
    practiceScores: { ...initial.practiceScores, ...(raw.practiceScores ?? {}) },
    mistakesByArea: { ...initial.mistakesByArea, ...(raw.mistakesByArea ?? {}) },
    capstoneStepsCompleted: finalDemoSteps,
    capstoneData: finalDemoData,
    capstoneByReq: normalizedByReq,
    agencyMetrics: sanitizeAgencyMetrics(raw.agencyMetrics),
  };
}

function loadLocalProgress(): LearnerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    return normalizeProgress(parsed);
  } catch {
    return createInitialProgress();
  }
}

function toDailyLogPayload(userId: string, progress: LearnerProgress) {
  const d = progress.dailyTarget;
  const targetModules = Math.max(1, Math.min(12, Math.round(d.targetModules || 1)));
  const targetQuizzes = Math.max(1, Math.min(20, Math.round(d.targetQuizzes || 1)));
  const targetPractice = Math.max(1, Math.min(20, Math.round(d.targetPractice || 2)));
  const targetCalls = Math.max(1, Math.min(10, Math.round(d.targetCalls ?? 1)));
  const modulesStudiedToday = Math.max(0, Math.min(100, Math.round(d.modulesStudiedToday || 0)));
  const quizzesCompletedToday = Math.max(0, Math.min(200, Math.round(d.quizzesCompletedToday || 0)));
  const practiceCompletedToday = Math.max(0, Math.min(200, Math.round(d.practiceCompletedToday || 0)));
  const callsCompletedToday = Math.max(0, Math.min(100, Math.round(d.callsCompletedToday ?? 0)));

  const goalAchieved =
    modulesStudiedToday >= targetModules &&
    quizzesCompletedToday >= targetQuizzes &&
    practiceCompletedToday >= targetPractice &&
    callsCompletedToday >= targetCalls;

  return {
    userId,
    date: d.date,
    modulesStudiedToday,
    quizzesCompletedToday,
    practiceCompletedToday,
    callsCompletedToday,
    targetModules,
    targetQuizzes,
    targetPractice,
    targetCalls,
    goalAchieved,
    updatedAt: serverTimestamp(),
  };
}

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export const TOPIC_LABELS: Record<TopicArea, string> = {
  staffing_models: 'Staffing Chain & Vendors',
  tax_rates: 'W2 / 1099 / C2C & Rates',
  visas: 'Visas & Work Authorization',
  tech_stacks: 'IT Tech Stacks & ERP',
  boolean: 'Boolean Search',
  screening: 'Resume Eval & Screening',
};

export function useLearnerProgress() {
  const { user, authReady, ensureUserProfile } = useAuth();
  const [progress, setProgress] = useState<LearnerProgress>(loadLocalProgress);
  const [dailyHistory, setDailyHistory] = useState<DailyTargetHistoryEntry[]>([]);
  const [cloudSynced, setCloudSynced] = useState(false);

  const prevUidRef = useRef<string | null>(null);
  const skipNextWriteRef = useRef(false);
  const cloudDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync to localStorage only when signed out (guest mode)
  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress, user]);

  // Clear pending debounced cloud writes on unmount or auth switch
  useEffect(() => {
    return () => {
      if (cloudDebounceRef.current) {
        clearTimeout(cloudDebounceRef.current);
        cloudDebounceRef.current = null;
      }
    };
  }, [user?.uid]);

  // Persist progress & daily target log to Firestore when signed in
  const writeCloudSnapshot = useCallback(
    async (uid: string, nextProgress: LearnerProgress) => {
      await ensureUserProfile();
      const statePath = `users/${uid}/progress/state`;
      const dailyPath = `users/${uid}/dailyTargets/${nextProgress.dailyTarget.date}`;

      const boundedByReq: Record<string, CapstoneReqProgress> = {};
      const entries = Object.entries(nextProgress.capstoneByReq ?? {}).slice(0, 15);
      for (const [reqKey, reqVal] of entries) {
        boundedByReq[reqKey] = {
          stepsCompleted: sanitizeStepsList(reqVal.stepsCompleted),
          data: sanitizeStepData(reqVal.data),
        };
      }
      if (!boundedByReq[DEMO_REQ_ID]) {
        boundedByReq[DEMO_REQ_ID] = {
          stepsCompleted: sanitizeStepsList(nextProgress.capstoneStepsCompleted),
          data: sanitizeStepData(nextProgress.capstoneData),
        };
      }

      const cleanProgress = stripUndefined({
        modules: nextProgress.modules,
        dailyTarget: nextProgress.dailyTarget,
        quizHistory: nextProgress.quizHistory.slice(0, 30),
        practiceScores: nextProgress.practiceScores,
        mistakesByArea: nextProgress.mistakesByArea,
        capstoneStepsCompleted: sanitizeStepsList(nextProgress.capstoneStepsCompleted),
        capstoneData: sanitizeStepData(nextProgress.capstoneData),
        capstoneByReq: boundedByReq,
        agencyMetrics: sanitizeAgencyMetrics(nextProgress.agencyMetrics),
      });

      try {
        await setDoc(doc(db, 'users', uid, 'progress', 'state'), {
          userId: uid,
          ...cleanProgress,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, statePath);
      }

      try {
        await setDoc(
          doc(db, 'users', uid, 'dailyTargets', nextProgress.dailyTarget.date),
          toDailyLogPayload(uid, nextProgress)
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, dailyPath);
      }

      const activeCohortId = nextProgress.agencyMetrics?.activeCohortId?.trim();
      if (activeCohortId && /^[a-zA-Z0-9_-]{2,64}$/.test(activeCohortId)) {
        const snap = computeReadinessSnapshot(nextProgress);
        const safeName = (
          user?.displayName ||
          user?.email?.split('@')[0] ||
          'Fresher Trainee'
        ).slice(0, 80);
        try {
          await setDoc(doc(db, 'cohorts', activeCohortId, 'members', uid), {
            userId: uid,
            cohortId: activeCohortId,
            displayName: safeName,
            modulesMastered: Math.max(0, Math.min(30, snap.masteredCount)),
            quizAccuracy: Math.max(0, Math.min(100, snap.quizAccuracy)),
            practicalAccuracy: Math.max(0, Math.min(100, snap.practicalAccuracy)),
            callAvg: Math.max(0, Math.min(100, snap.callAvg)),
            capstoneReqsCompleted: Math.max(0, Math.min(20, snap.capstoneReqsCompleted)),
            vmsPassedCount: Math.max(0, Math.min(50, snap.vmsPassedCount)),
            certified: Boolean(nextProgress.agencyMetrics?.certificateId),
            certificateId: (nextProgress.agencyMetrics?.certificateId || '').slice(0, 64),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Cohort may have been removed or unenrolled; never block main progress save
        }
      }
    },
    [ensureUserProfile, user?.displayName, user?.email]
  );

  // Firestore listeners (attached strictly after authReady && user)
  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      setCloudSynced(false);
      setDailyHistory([]);
      if (prevUidRef.current !== null) {
        prevUidRef.current = null;
        setProgress(loadLocalProgress());
      }
      return;
    }

    prevUidRef.current = user.uid;
    const statePath = `users/${user.uid}/progress/state`;
    const dailyCollectionPath = `users/${user.uid}/dailyTargets`;

    const unsubProgress = onSnapshot(
      doc(db, 'users', user.uid, 'progress', 'state'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<LearnerProgress>;
          skipNextWriteRef.current = true;
          setProgress(normalizeProgress(data));
          setCloudSynced(true);
        } else {
          // Seed cloud state from guest progress on first sign-in
          const localGuest = loadLocalProgress();
          void writeCloudSnapshot(user.uid, localGuest).then(() => {
            setCloudSynced(true);
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, statePath);
      }
    );

    const dailyQuery = query(
      collection(db, 'users', user.uid, 'dailyTargets'),
      where('userId', '==', user.uid),
      limit(30)
    );

    const unsubDaily = onSnapshot(
      dailyQuery,
      (snapshot) => {
        const items: DailyTargetHistoryEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            date: String(data.date || d.id),
            modulesStudiedToday: Number(data.modulesStudiedToday || 0),
            quizzesCompletedToday: Number(data.quizzesCompletedToday || 0),
            practiceCompletedToday: Number(data.practiceCompletedToday || 0),
            callsCompletedToday: Number(data.callsCompletedToday || 0),
            targetModules: Number(data.targetModules || 1),
            targetQuizzes: Number(data.targetQuizzes || 1),
            targetPractice: Number(data.targetPractice || 2),
            targetCalls: Number(data.targetCalls || 1),
            goalAchieved: Boolean(data.goalAchieved),
          };
        });
        items.sort((a, b) => b.date.localeCompare(a.date));
        setDailyHistory(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, dailyCollectionPath);
      }
    );

    return () => {
      unsubProgress();
      unsubDaily();
    };
  }, [authReady, user, writeCloudSnapshot]);

  const applyProgressUpdate = useCallback(
    (updater: (prev: LearnerProgress) => LearnerProgress, options?: { debounceCloud?: boolean }) => {
      setProgress((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        if (user) {
          if (cloudDebounceRef.current) {
            clearTimeout(cloudDebounceRef.current);
            cloudDebounceRef.current = null;
          }
          if (options?.debounceCloud) {
            const uid = user.uid;
            cloudDebounceRef.current = setTimeout(() => {
              cloudDebounceRef.current = null;
              void writeCloudSnapshot(uid, next).catch((err) => {
                console.error('Failed to sync draft progress:', err);
              });
            }, 1000);
          } else {
            void writeCloudSnapshot(user.uid, next).catch((err) => {
              console.error('Failed to sync progress:', err);
            });
          }
        }
        return next;
      });
    },
    [user, writeCloudSnapshot]
  );

  // Opening a lesson NEVER marks it mastered—only marks partially_understood if not started
  const markModuleOpened = useCallback(
    (moduleId: string) => {
      applyProgressUpdate((prev) => {
        const existing = prev.modules[moduleId];
        if (existing) return prev;
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              status: 'partially_understood',
              openedAt: new Date().toISOString(),
              practiceCompleted: false,
              bestQuizScore: 0,
              attempts: 0,
              lastUpdated: new Date().toISOString(),
            },
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordModulePractice = useCallback(
    (moduleId: string, responseText: string, passed: boolean) => {
      applyProgressUpdate((prev) => {
        const existing = prev.modules[moduleId] ?? {
          status: 'partially_understood' as MasteryStatus,
          practiceCompleted: false,
          bestQuizScore: 0,
          attempts: 0,
        };
        const practiceDone = existing.practiceCompleted || passed;
        let nextStatus: MasteryStatus = existing.status;
        if (practiceDone && existing.bestQuizScore >= 80) {
          nextStatus = 'mastered';
        } else if (!passed && existing.bestQuizScore < 60) {
          nextStatus = 'requires_revision';
        } else {
          nextStatus = 'partially_understood';
        }

        const today = todayDateStr();
        const daily =
          prev.dailyTarget.date === today
            ? prev.dailyTarget
            : {
                ...createInitialProgress().dailyTarget,
                targetModules: prev.dailyTarget.targetModules,
                targetQuizzes: prev.dailyTarget.targetQuizzes,
                targetPractice: prev.dailyTarget.targetPractice,
                targetCalls: prev.dailyTarget.targetCalls ?? 1,
              };

        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...existing,
              status: nextStatus,
              practiceCompleted: practiceDone,
              practiceResponse: responseText,
              lastUpdated: new Date().toISOString(),
            },
          },
          dailyTarget: {
            ...daily,
            practiceCompletedToday: daily.practiceCompletedToday + (passed ? 1 : 0),
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordModuleAssessment = useCallback(
    (module: CurriculumModule, scorePercent: number, mistakeAreas: TopicArea[]) => {
      applyProgressUpdate((prev) => {
        const existing = prev.modules[module.id] ?? {
          status: 'partially_understood' as MasteryStatus,
          practiceCompleted: false,
          bestQuizScore: 0,
          attempts: 0,
        };
        const bestQuizScore = Math.max(existing.bestQuizScore, scorePercent);
        let status: MasteryStatus = 'partially_understood';
        if (scorePercent < 60) {
          status = 'requires_revision';
        } else if (bestQuizScore >= 80 && existing.practiceCompleted) {
          status = 'mastered';
        } else if (bestQuizScore >= 80) {
          status = 'partially_understood';
        }

        const nextMistakes = { ...prev.mistakesByArea };
        for (const area of mistakeAreas) {
          nextMistakes[area] = (nextMistakes[area] || 0) + 1;
        }

        const today = todayDateStr();
        const daily =
          prev.dailyTarget.date === today
            ? prev.dailyTarget
            : {
                ...createInitialProgress().dailyTarget,
                targetModules: prev.dailyTarget.targetModules,
                targetQuizzes: prev.dailyTarget.targetQuizzes,
                targetPractice: prev.dailyTarget.targetPractice,
                targetCalls: prev.dailyTarget.targetCalls ?? 1,
              };

        return {
          ...prev,
          modules: {
            ...prev.modules,
            [module.id]: {
              ...existing,
              status,
              bestQuizScore,
              attempts: existing.attempts + 1,
              lastUpdated: new Date().toISOString(),
            },
          },
          mistakesByArea: nextMistakes,
          dailyTarget: {
            ...daily,
            modulesStudiedToday:
              daily.modulesStudiedToday + (status === 'mastered' && existing.status !== 'mastered' ? 1 : 0),
            quizzesCompletedToday: daily.quizzesCompletedToday + 1,
          },
          quizHistory: [
            {
              id: `q_${Date.now()}`,
              date: new Date().toISOString(),
              title: module.title,
              scorePercent,
              totalQuestions: module.knowledgeAssessment.length,
              correctCount: Math.round((scorePercent / 100) * module.knowledgeAssessment.length),
              weakTopics: mistakeAreas,
            },
            ...prev.quizHistory,
          ].slice(0, 30),
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordDailyQuizResult = useCallback(
    (title: string, scorePercent: number, totalQuestions: number, correctCount: number, mistakeAreas: TopicArea[]) => {
      applyProgressUpdate((prev) => {
        const nextMistakes = { ...prev.mistakesByArea };
        for (const area of mistakeAreas) {
          nextMistakes[area] = (nextMistakes[area] || 0) + 1;
        }
        const today = todayDateStr();
        const daily =
          prev.dailyTarget.date === today
            ? prev.dailyTarget
            : {
                ...createInitialProgress().dailyTarget,
                targetModules: prev.dailyTarget.targetModules,
                targetQuizzes: prev.dailyTarget.targetQuizzes,
                targetPractice: prev.dailyTarget.targetPractice,
                targetCalls: prev.dailyTarget.targetCalls ?? 1,
              };

        return {
          ...prev,
          mistakesByArea: nextMistakes,
          dailyTarget: {
            ...daily,
            quizzesCompletedToday: daily.quizzesCompletedToday + 1,
          },
          quizHistory: [
            {
              id: `dq_${Date.now()}`,
              date: new Date().toISOString(),
              title,
              scorePercent,
              totalQuestions,
              correctCount,
              weakTopics: mistakeAreas,
            },
            ...prev.quizHistory,
          ].slice(0, 30),
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordPracticeScore = useCallback(
    (category: 'jd' | 'boolean' | 'visa' | 'resume' | 'screening', scorePercent: number, mistakeArea?: TopicArea) => {
      applyProgressUpdate((prev) => {
        const nextMistakes = { ...prev.mistakesByArea };
        if (scorePercent < 70 && mistakeArea) {
          nextMistakes[mistakeArea] = (nextMistakes[mistakeArea] || 0) + 1;
        }
        const today = todayDateStr();
        const daily =
          prev.dailyTarget.date === today
            ? prev.dailyTarget
            : {
                ...createInitialProgress().dailyTarget,
                targetModules: prev.dailyTarget.targetModules,
                targetQuizzes: prev.dailyTarget.targetQuizzes,
                targetPractice: prev.dailyTarget.targetPractice,
                targetCalls: prev.dailyTarget.targetCalls ?? 1,
              };

        return {
          ...prev,
          practiceScores: {
            ...prev.practiceScores,
            [category]: [...prev.practiceScores[category], scorePercent].slice(-20),
          },
          mistakesByArea: nextMistakes,
          dailyTarget: {
            ...daily,
            practiceCompletedToday: daily.practiceCompletedToday + 1,
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordVirtualCallCompleted = useCallback(() => {
    applyProgressUpdate((prev) => {
      const today = todayDateStr();
      const daily =
        prev.dailyTarget.date === today
          ? prev.dailyTarget
          : {
              ...createInitialProgress().dailyTarget,
              targetModules: prev.dailyTarget.targetModules,
              targetQuizzes: prev.dailyTarget.targetQuizzes,
              targetPractice: prev.dailyTarget.targetPractice,
              targetCalls: prev.dailyTarget.targetCalls ?? 1,
            };

      return {
        ...prev,
        dailyTarget: {
          ...daily,
          callsCompletedToday: (daily.callsCompletedToday ?? 0) + 1,
        },
      };
    });
  }, [applyProgressUpdate]);

  const updateDailyTargetGoals = useCallback(
    (goals: {
      targetModules: number;
      targetQuizzes: number;
      targetPractice: number;
      targetCalls: number;
    }) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        dailyTarget: {
          ...prev.dailyTarget,
          date: todayDateStr(),
          targetModules: Math.max(1, Math.min(12, Math.round(goals.targetModules))),
          targetQuizzes: Math.max(1, Math.min(20, Math.round(goals.targetQuizzes))),
          targetPractice: Math.max(1, Math.min(20, Math.round(goals.targetPractice))),
          targetCalls: Math.max(1, Math.min(10, Math.round(goals.targetCalls))),
        },
      }));
    },
    [applyProgressUpdate]
  );

  const updateCapstone = useCallback(
    (
      stepNumber: number,
      partialData: Partial<CapstoneStepData>,
      markComplete = true,
      reqId = DEMO_REQ_ID
    ) => {
      applyProgressUpdate(
        (prev) => {
          const currentByReq = prev.capstoneByReq ?? {
            [DEMO_REQ_ID]: {
              stepsCompleted: prev.capstoneStepsCompleted,
              data: prev.capstoneData,
            },
          };
          const existingEntry: CapstoneReqProgress =
            currentByReq[reqId] ??
            (reqId === DEMO_REQ_ID
              ? { stepsCompleted: prev.capstoneStepsCompleted, data: prev.capstoneData }
              : { stepsCompleted: [], data: createEmptyCapstoneStepData() });

          const steps = new Set(existingEntry.stepsCompleted);
          if (markComplete) steps.add(stepNumber);
          const nextSteps = Array.from(steps).sort((a, b) => a - b);
          const nextData = sanitizeStepData({ ...existingEntry.data, ...partialData });
          const nextByReq: Record<string, CapstoneReqProgress> = {
            ...currentByReq,
            [reqId]: {
              stepsCompleted: nextSteps,
              data: nextData,
            },
          };

          if (reqId === DEMO_REQ_ID) {
            return {
              ...prev,
              capstoneStepsCompleted: nextSteps,
              capstoneData: nextData,
              capstoneByReq: nextByReq,
            };
          }

          return {
            ...prev,
            capstoneByReq: nextByReq,
          };
        },
        { debounceCloud: !markComplete }
      );
    },
    [applyProgressUpdate]
  );

  const recordVmsSubmission = useCallback(
    (scenarioId: string, scorePercent: number, passed: boolean) => {
      applyProgressUpdate((prev) => {
        const metrics = sanitizeAgencyMetrics(prev.agencyMetrics);
        const passedSet = new Set(metrics.vmsPassedIds);
        if (passed) passedSet.add(scenarioId);

        const today = todayDateStr();
        const daily =
          prev.dailyTarget.date === today
            ? prev.dailyTarget
            : {
                ...createInitialProgress().dailyTarget,
                targetModules: prev.dailyTarget.targetModules,
                targetQuizzes: prev.dailyTarget.targetQuizzes,
                targetPractice: prev.dailyTarget.targetPractice,
                targetCalls: prev.dailyTarget.targetCalls ?? 1,
              };

        return {
          ...prev,
          practiceScores: {
            ...prev.practiceScores,
            resume: [...prev.practiceScores.resume, Math.round(scorePercent)].slice(-20),
          },
          dailyTarget: {
            ...daily,
            practiceCompletedToday: daily.practiceCompletedToday + 1,
          },
          agencyMetrics: {
            ...metrics,
            vmsPassedIds: Array.from(passedSet).slice(0, 30),
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const recordTimedSourcingResult = useCallback(
    (scorePercent: number, durationSec: number) => {
      applyProgressUpdate((prev) => {
        const metrics = sanitizeAgencyMetrics(prev.agencyMetrics);
        const isBetter =
          scorePercent > metrics.timedBestScore ||
          (scorePercent === metrics.timedBestScore &&
            (metrics.timedBestSec === 0 || durationSec < metrics.timedBestSec));
        const today = todayDateStr();
        const daily =
          prev.dailyTarget.date === today
            ? prev.dailyTarget
            : {
                ...createInitialProgress().dailyTarget,
                targetModules: prev.dailyTarget.targetModules,
                targetQuizzes: prev.dailyTarget.targetQuizzes,
                targetPractice: prev.dailyTarget.targetPractice,
                targetCalls: prev.dailyTarget.targetCalls ?? 1,
              };

        return {
          ...prev,
          practiceScores: {
            ...prev.practiceScores,
            boolean: [...prev.practiceScores.boolean, Math.round(scorePercent)].slice(-20),
          },
          dailyTarget: {
            ...daily,
            practiceCompletedToday: daily.practiceCompletedToday + 1,
          },
          agencyMetrics: {
            ...metrics,
            timedBestScore: isBetter ? Math.round(scorePercent) : metrics.timedBestScore,
            timedBestSec: isBetter ? Math.max(1, Math.round(durationSec)) : metrics.timedBestSec,
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const setActiveCohortId = useCallback(
    (cohortId: string) => {
      applyProgressUpdate((prev) => {
        const metrics = sanitizeAgencyMetrics(prev.agencyMetrics);
        return {
          ...prev,
          agencyMetrics: {
            ...metrics,
            activeCohortId: cohortId.trim().slice(0, 64),
          },
        };
      });
    },
    [applyProgressUpdate]
  );

  const claimCertificate = useCallback(() => {
    applyProgressUpdate((prev) => {
      const snap = computeReadinessSnapshot(prev);
      if (!snap.eligible) return prev;
      const metrics = sanitizeAgencyMetrics(prev.agencyMetrics);
      if (metrics.certificateId) return prev;
      const uidFragment = (user?.uid || 'GUEST').slice(0, 6).toUpperCase();
      const timestampTag = Date.now().toString(36).toUpperCase().slice(-5);
      return {
        ...prev,
        agencyMetrics: {
          ...metrics,
          certificateId: `SC-${new Date().getFullYear()}-${uidFragment}-${timestampTag}`,
          certifiedAt: new Date().toISOString(),
        },
      };
    });
  }, [applyProgressUpdate, user?.uid]);

  const resetProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    if (user) {
      const statePath = `users/${user.uid}/progress/state`;
      void deleteDoc(doc(db, 'users', user.uid, 'progress', 'state'))
        .then(() => writeCloudSnapshot(user.uid, fresh))
        .catch((err) => {
          handleFirestoreError(err, OperationType.DELETE, statePath);
        });
    } else {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  }, [user, writeCloudSnapshot]);

  const summary = useMemo(() => {
    const totalModules = CURRICULUM_MODULES.length;
    const masteredIds = CURRICULUM_MODULES.filter((m) => progress.modules[m.id]?.status === 'mastered').map(
      (m) => m.id
    );
    const partialIds = CURRICULUM_MODULES.filter(
      (m) => progress.modules[m.id]?.status === 'partially_understood'
    ).map((m) => m.id);
    const revisionIds = CURRICULUM_MODULES.filter(
      (m) => progress.modules[m.id]?.status === 'requires_revision'
    ).map((m) => m.id);

    const completedCount = masteredIds.length;
    const remainingCount = totalModules - completedCount;
    const progressPercent = Math.round((completedCount / totalModules) * 100);

    const quizAccuracy =
      progress.quizHistory.length > 0
        ? Math.round(progress.quizHistory.reduce((acc, q) => acc + q.scorePercent, 0) / progress.quizHistory.length)
        : 0;

    const allPractice = [
      ...progress.practiceScores.jd,
      ...progress.practiceScores.boolean,
      ...progress.practiceScores.visa,
      ...progress.practiceScores.resume,
      ...progress.practiceScores.screening,
    ];
    const practicalAccuracy =
      allPractice.length > 0 ? Math.round(allPractice.reduce((acc, s) => acc + s, 0) / allPractice.length) : 0;

    const weakAreas: Array<{ area: TopicArea; label: string; reason: string; recommendedModuleId: string }> = [];
    const areaToModule: Record<TopicArea, string> = {
      staffing_models: 'us-it-recruitment-basics',
      tax_rates: 'engagement-types-w2-1099-c2c',
      visas: 'work-visas-h1b-i94-transfers',
      tech_stacks: 'decoding-it-jds-tech-stacks',
      boolean: 'boolean-search-mastery',
      screening: 'resume-evaluation-and-screening',
    };

    (Object.keys(progress.mistakesByArea) as TopicArea[]).forEach((area) => {
      const mistakes = progress.mistakesByArea[area] || 0;
      if (mistakes >= 2) {
        weakAreas.push({
          area,
          label: TOPIC_LABELS[area],
          reason: `${mistakes} incorrect answers or low practice drills in ${TOPIC_LABELS[area]}`,
          recommendedModuleId: areaToModule[area],
        });
      }
    });

    revisionIds.forEach((modId) => {
      const mod = CURRICULUM_MODULES.find((m) => m.id === modId);
      if (mod && !weakAreas.some((w) => w.recommendedModuleId === mod.id)) {
        weakAreas.push({
          area: mod.topicArea,
          label: mod.title,
          reason: 'Assessment score below 60% — review revision notes and retake',
          recommendedModuleId: mod.id,
        });
      }
    });

    const revisionMod = revisionIds.length > 0 ? CURRICULUM_MODULES.find((m) => m.id === revisionIds[0]) : undefined;
    const nextUnlocked = CURRICULUM_MODULES.find(
      (m) =>
        progress.modules[m.id]?.status !== 'mastered' &&
        m.prerequisites.every((pre) => progress.modules[pre]?.status === 'mastered')
    );
    const nextUnmastered = CURRICULUM_MODULES.find((m) => progress.modules[m.id]?.status !== 'mastered');
    const nextRecommendedModule = revisionMod ?? nextUnlocked ?? nextUnmastered ?? CURRICULUM_MODULES[0];

    const readiness = computeReadinessSnapshot(progress);

    return {
      totalModules,
      completedCount,
      remainingCount,
      progressPercent,
      masteredIds,
      partialIds,
      revisionIds,
      quizAccuracy,
      practicalAccuracy,
      callAvg: readiness.callAvg,
      callCount: readiness.callCount,
      capstoneReqsCompleted: readiness.capstoneReqsCompleted,
      vmsPassedCount: readiness.vmsPassedCount,
      certificationEligible: readiness.eligible,
      certificationGates: readiness.gates,
      weakAreas,
      nextRecommendedModule,
    };
  }, [progress]);

  return {
    progress,
    summary,
    dailyHistory,
    cloudSynced,
    markModuleOpened,
    recordModulePractice,
    recordModuleAssessment,
    recordDailyQuizResult,
    recordPracticeScore,
    recordVirtualCallCompleted,
    recordVmsSubmission,
    recordTimedSourcingResult,
    setActiveCohortId,
    claimCertificate,
    updateDailyTargetGoals,
    updateCapstone,
    resetProgress,
  };
}
