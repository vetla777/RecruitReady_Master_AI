import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageSquare, Settings, X } from 'lucide-react';
import { AboutView } from './components/AboutView';
import { AdminAISettingsView, type AIStatusPayload } from './components/AdminAISettingsView';
import { BrandLogo } from './components/BrandLogo';
import { CapstoneView } from './components/CapstoneView';
import { CertificationView } from './components/CertificationView';
import { CurriculumView } from './components/CurriculumView';
import { DashboardView } from './components/DashboardView';
import { HeaderNavAndSearch } from './components/HeaderNavAndSearch';
import { KnowledgeBaseView } from './components/KnowledgeBaseView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PracticeLabView, type PracticeTool } from './components/PracticeLabView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TrainerCohortView } from './components/TrainerCohortView';
import { TutorChatDrawer } from './components/TutorChatDrawer';
import { VirtualCallHubView } from './components/VirtualCallHubView';
import { useAuth } from './contexts/AuthContext';
import { CURRICULUM_MODULES } from './data/curriculum';
import { TOPIC_LABELS, useLearnerProgress } from './hooks/useLearnerProgress';
import type { AppContextState } from './types';

type ActiveTab =
  | 'dashboard'
  | 'curriculum'
  | 'practice'
  | 'virtual_call'
  | 'kb'
  | 'capstone'
  | 'certification'
  | 'cohort'
  | 'about'
  | 'admin';

export default function App() {
  const { user, authReady, isSigningIn, authError, clearAuthError, signInWithGoogle, signOutUser } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(CURRICULUM_MODULES[0].id);
  const [practiceInitialTool, setPracticeInitialTool] = useState<PracticeTool | null>(null);
  const [practiceInitialGlossary, setPracticeInitialGlossary] = useState<string | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatusPayload | null>(null);

  const [appContext, setAppContext] = useState<AppContextState>({
    screen: 'Learning Dashboard',
    title: 'US IT Recruitment Beginner Track',
    details: 'Viewing overall module completion, daily targets, and adaptive revision insights.',
  });

  const {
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
  } = useLearnerProgress();

  const refreshAIStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/ai/status');
      if (res.ok) {
        const data = (await res.json()) as AIStatusPayload;
        setAiStatus(data);
      }
    } catch {
      // Handled gracefully in AI Settings & Drawer
    }
  }, []);

  useEffect(() => {
    void refreshAIStatus();
  }, [refreshAIStatus]);

  const handleOpenModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveTab('curriculum');
    const mod = CURRICULUM_MODULES.find((m) => m.id === moduleId);
    if (mod) {
      setAppContext({
        screen: `Curriculum · Module ${mod.order}`,
        title: mod.title,
        details: `${mod.whatItMeans}\n${mod.simpleExplanation}`,
      });
    }
  };

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'dashboard') {
      setAppContext({
        screen: 'Learning Dashboard',
        title: 'US IT Recruitment Beginner Track',
        details: `Completed ${summary.completedCount}/${summary.totalModules} modules. Next recommended: ${summary.nextRecommendedModule.title}.`,
      });
    } else if (tab === 'curriculum') {
      const mod = CURRICULUM_MODULES.find((m) => m.id === selectedModuleId) ?? CURRICULUM_MODULES[0];
      setAppContext({
        screen: `Curriculum · Module ${mod.order}`,
        title: mod.title,
        details: `${mod.whatItMeans}\n${mod.simpleExplanation}`,
      });
    } else if (tab === 'virtual_call') {
      setAppContext({
        screen: 'Virtual Screening Call Lab',
        title: 'Live Voice & Text Screening Studio',
        details: 'Practicing real-time US IT candidate screening calls with 5-gate checklist, pre-flight mic test, and AI scoring.',
      });
    } else if (tab === 'kb') {
      setAppContext({
        screen: 'Training Knowledge Base',
        title: 'Uploaded Training Manuals (RAG)',
        details: 'Managing DOC, DOCX, PPT, PPTX, and PDF reference documents and verifying page/slide sections.',
      });
    } else if (tab === 'capstone') {
      setAppContext({
        screen: '10-Requisition Capstone Desk',
        title: 'Demo #1 (Senior .NET Cloud) + 9 Multi-Stack Requisitions',
        details: 'Executing full-cycle US IT recruitment across 6 .NET requisitions plus Java, DevOps, and Data roles from JD intake to placement follow-up.',
      });
    } else if (tab === 'certification') {
      setAppContext({
        screen: 'Job-Ready Recruiter Certification',
        title: 'Scorecard & Official Credential',
        details: `Reviewing 5 score thresholds across Curriculum, Quizzes, VMS Submittals, Virtual Calls, and Capstone.`,
      });
    } else if (tab === 'cohort') {
      setAppContext({
        screen: 'Trainer Cohort & Client Demo Console',
        title: 'Batch Readiness Analytics',
        details: 'Enrolling in training cohorts, auditing batch certification readiness, and reviewing Client Demo datasets.',
      });
    } else if (tab === 'about') {
      setAppContext({
        screen: 'About Rohith Vetla & RecruitReady',
        title: 'Creator Profile & LinkedIn',
        details: 'Viewing creator profile (Rohith Vetla, LinkedIn: https://www.linkedin.com/in/rohith-vetla-1041432a5/) and platform training mission.',
      });
    } else if (tab === 'admin') {
      setAppContext({
        screen: 'AI Settings & Governance',
        title: 'Gemini Model & Usage Controls',
        details: 'Configuring active model, RAG, PII redaction, and API limits.',
      });
    }
  };

  const handleOpenPracticeTool = (tool: PracticeTool, glossaryQuery?: string) => {
    setPracticeInitialTool(tool);
    if (glossaryQuery) {
      setPracticeInitialGlossary(glossaryQuery);
    }
    handleNavigate('practice');
  };

  const handleJumpToGate = (gateId: string) => {
    if (gateId === 'modules') {
      handleOpenModule(summary.nextRecommendedModule.id);
    } else if (gateId === 'quiz') {
      handleOpenPracticeTool('quiz');
    } else if (gateId === 'practice') {
      handleOpenPracticeTool('vms_sim');
    } else if (gateId === 'calls') {
      handleOpenVirtualCall();
    } else if (gateId === 'capstone') {
      handleNavigate('capstone');
    }
  };

  const handleOpenVirtualCall = () => {
    setActiveTab('virtual_call');
    setAppContext({
      screen: 'Virtual Screening Call Lab',
      title: 'Live Voice & Text Screening Studio',
      details: 'Practicing real-time US IT candidate screening calls with 5-gate checklist, pre-flight mic test, and AI scoring.',
    });
  };

  const handleAskTutor = (prompt: string) => {
    setPendingPrompt(prompt);
    setTutorOpen(true);
  };

  const learnerStats = useMemo(
    () => ({
      completedCount: summary.completedCount,
      totalCount: summary.totalModules,
      quizAccuracy: summary.quizAccuracy,
      weakAreas: summary.weakAreas.map((w) => w.label),
      masteredTopics: summary.masteredIds.map((id) => {
        const mod = CURRICULUM_MODULES.find((m) => m.id === id);
        return mod ? `${mod.title} (${TOPIC_LABELS[mod.topicArea]})` : id;
      }),
    }),
    [summary]
  );

  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';
  const fullLearnerName = user?.displayName || user?.email?.split('@')[0] || 'RecruitReady Learner';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header with Organized Slide-Out Menu Drawer + Centered Global Search Bar */}
      <HeaderNavAndSearch
        activeTab={activeTab}
        user={user}
        firstName={firstName}
        authReady={authReady}
        isSigningIn={isSigningIn}
        onSignIn={() => void signInWithGoogle()}
        onSignOut={() => void signOutUser()}
        onNavigate={handleNavigate}
        onOpenModule={handleOpenModule}
        onOpenPracticeTool={handleOpenPracticeTool}
        onAskTutor={handleAskTutor}
      />

      {authError && (
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center justify-between gap-3">
            <span>{authError}</span>
            <button onClick={clearAuthError} aria-label="Dismiss auth notice" className="text-amber-800 hover:text-amber-950">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            progress={progress}
            dailyHistory={dailyHistory}
            cloudSynced={cloudSynced}
            summary={summary}
            onOpenModule={handleOpenModule}
            onNavigate={handleNavigate}
            onOpenPracticeTool={(t) => handleOpenPracticeTool(t)}
            onOpenVirtualCall={handleOpenVirtualCall}
            onAskTutor={handleAskTutor}
            onUpdateDailyTargets={updateDailyTargetGoals}
            onResetProgress={resetProgress}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumView
            selectedModuleId={selectedModuleId}
            onSelectModule={handleOpenModule}
            progress={progress}
            onModuleOpened={markModuleOpened}
            onSubmitPractice={recordModulePractice}
            onSubmitAssessment={recordModuleAssessment}
            onAskTutor={handleAskTutor}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeLabView
            progress={progress}
            initialTool={practiceInitialTool}
            onConsumeInitialTool={() => setPracticeInitialTool(null)}
            initialGlossarySearch={practiceInitialGlossary}
            onConsumeInitialGlossarySearch={() => setPracticeInitialGlossary(null)}
            onRecordDailyQuiz={recordDailyQuizResult}
            onRecordPracticeScore={recordPracticeScore}
            onRecordVmsSubmission={recordVmsSubmission}
            onRecordTimedSourcingResult={recordTimedSourcingResult}
            onCallCompleted={recordVirtualCallCompleted}
            onUpdateContext={setAppContext}
            onAskTutor={handleAskTutor}
            onOpenCapstone={() => handleNavigate('capstone')}
          />
        )}

        {activeTab === 'virtual_call' && (
          <VirtualCallHubView
            progress={progress}
            onRecordPracticeScore={recordPracticeScore}
            onCallCompleted={recordVirtualCallCompleted}
            onAskTutor={handleAskTutor}
          />
        )}

        {activeTab === 'kb' && (
          <KnowledgeBaseView
            onAskAboutDoc={(docName) =>
              handleAskTutor(`Summarize the key takeaways from the uploaded document "${docName}" with page or slide citations.`)
            }
          />
        )}

        {activeTab === 'capstone' && (
          <CapstoneView
            progress={progress}
            onUpdateCapstone={updateCapstone}
            onAskTutor={handleAskTutor}
            onSelectRequisition={(req) =>
              setAppContext({
                screen: `Capstone · ${req.reqCode} (${req.stack})`,
                title: `${req.title} — ${req.clientName}`,
                details: `${req.location} (${req.workMode}) · Bill Rate: ${req.billRate} · Target: ${req.targetPayRange} · Auth: ${req.allowedWorkAuth}`,
              })
            }
          />
        )}

        {activeTab === 'certification' && (
          <CertificationView
            progress={progress}
            learnerName={fullLearnerName}
            summary={summary}
            onClaimCertificate={claimCertificate}
            onJumpToGate={handleJumpToGate}
          />
        )}

        {activeTab === 'cohort' && (
          <TrainerCohortView
            activeCohortId={progress.agencyMetrics?.activeCohortId ?? ''}
            onJoinCohort={setActiveCohortId}
            onOpenCertification={() => handleNavigate('certification')}
          />
        )}

        {activeTab === 'about' && (
          <AboutView onNavigate={handleNavigate} onAskTutor={handleAskTutor} />
        )}

        {activeTab === 'admin' && <AdminAISettingsView onStatusChanged={setAiStatus} />}
      </main>

      {/* Clean Quiet Footer with Certification, Cohort, About & Admin AI Settings access */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="inline-flex items-center gap-2.5">
            <BrandLogo size="sm" className="w-6 h-6 rounded-md" />
            <span>
              RecruitReady · Created by{' '}
              <button
                onClick={() => handleNavigate('about')}
                className="text-slate-700 hover:text-blue-700 font-medium underline-offset-2 hover:underline"
              >
                Rohith Vetla
              </button>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <PWAInstallButton />
            <button
              onClick={() => handleNavigate('certification')}
              className="text-slate-700 hover:text-slate-900 font-medium"
            >
              Certification
            </button>
            <button
              onClick={() => handleNavigate('cohort')}
              className="text-slate-700 hover:text-slate-900 font-medium"
            >
              Cohort Console
            </button>
            <button
              onClick={() => handleNavigate('about')}
              className="text-slate-700 hover:text-slate-900 font-medium"
            >
              About &amp; LinkedIn
            </button>
            <button
              onClick={() => handleNavigate('admin')}
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-900 font-medium"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>AI Settings &amp; Model Config</span>
            </button>
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      {/* Floating Context-Aware AI Assistant Trigger */}
      {!tutorOpen && (
        <button
          onClick={() => setTutorOpen(true)}
          aria-label="Open Recruiter Tutor AI"
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 bg-slate-900 text-white text-sm font-medium rounded-xl shadow-lg hover:bg-blue-800 transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Recruiter Tutor AI</span>
        </button>
      )}

      {/* Recruiter Tutor AI Drawer */}
      <TutorChatDrawer
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        appContext={appContext}
        learnerStats={learnerStats}
        pendingPrompt={pendingPrompt}
        onConsumePendingPrompt={() => setPendingPrompt(null)}
        onOpenSettings={() => {
          setTutorOpen(false);
          handleNavigate('admin');
        }}
        aiStatus={aiStatus}
        onRefreshAIStatus={refreshAIStatus}
      />
    </div>
  );
}
