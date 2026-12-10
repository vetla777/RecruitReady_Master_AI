export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Real-World Practice';

export type TopicArea =
  | 'staffing_models'
  | 'tax_rates'
  | 'visas'
  | 'tech_stacks'
  | 'boolean'
  | 'screening';

export type MasteryStatus =
  | 'not_started'
  | 'partially_understood'
  | 'requires_revision'
  | 'mastered';

export interface TermDefinition {
  term: string;
  definition: string;
}

export interface InterviewQA {
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicArea: TopicArea;
}

export interface PracticeExercise {
  prompt: string;
  expectedKeywords: string[];
  sampleSolution: string;
  hint: string;
}

export interface TechnicalBreakdown {
  whatItDoes: string;
  whereItIsUsed: string;
  professionalsWhoWorkWithIt: string;
  howToSpotOnResume: string;
}

export interface VisaBreakdown {
  classification: string;
  employmentAuthorization: string;
  importantDocuments: string[];
  employerRestrictions: string;
  recruiterVerificationResponsibilities: string;
}

export interface CurriculumModule {
  id: string;
  order: number;
  title: string; // 1. Concept name
  level: SkillLevel;
  topicArea: TopicArea;
  estimatedMinutes: number;
  prerequisites: string[];
  whatItMeans: string; // 2. What does it mean?
  whyLearnIt: string; // 3. Why should a US IT recruiter learn it?
  simpleExplanation: string; // 4. Simple explanation in beginner-friendly English
  realWorldExample: string; // 5. Real-world example
  practicalScenario: string; // 6. Practical recruitment scenario
  dailyUsage: string; // 7. How to use it in daily recruitment
  terminology: TermDefinition[]; // 8. Important terminology
  fresherQuestions: string[]; // 9. Questions a fresher should know
  commonMistakes: string[]; // 10. Common mistakes
  interviewQuestions: InterviewQA[]; // 11. Interview questions
  revisionNotes: string[]; // 12. Short revision notes
  practiceExercise: PracticeExercise; // 13. Practice exercise
  knowledgeAssessment: QuizQuestion[]; // 14. Knowledge assessment
  technicalBreakdown?: TechnicalBreakdown;
  visaBreakdown?: VisaBreakdown;
}

export interface ModuleProgress {
  status: MasteryStatus;
  openedAt?: string;
  practiceCompleted: boolean;
  practiceResponse?: string;
  bestQuizScore: number; // percentage 0-100
  attempts: number;
  lastUpdated?: string;
}

export interface CapstoneStepData {
  identifiedPrimarySkills: string[];
  identifiedSecondarySkills: string[];
  booleanString: string;
  shortlistedCandidateIds: string[];
  outreachDraft: string;
  screeningNotes: string;
  verifiedVisaCandidateId: string;
  agreedPayRate: string;
  submissionSummary: string;
  interviewSlot: string;
  feedbackNotes: string;
  followUpPlan: string;
}

export interface CapstoneReqProgress {
  stepsCompleted: number[];
  data: CapstoneStepData;
}

export interface AgencyMetrics {
  vmsPassedIds: string[];
  timedBestScore: number;
  timedBestSec: number;
  activeCohortId: string;
  certificateId: string;
  certifiedAt: string;
}

export interface CohortRecord {
  cohortId: string;
  name: string;
  joinCode: string;
  createdBy: string;
  createdAt?: string;
}

export interface CohortMemberSummary {
  userId: string;
  cohortId: string;
  displayName: string;
  modulesMastered: number;
  quizAccuracy: number;
  practicalAccuracy: number;
  callAvg: number;
  capstoneReqsCompleted: number;
  vmsPassedCount: number;
  certified: boolean;
  certificateId: string;
  updatedAt?: string;
}

export interface LearnerProgress {
  modules: Record<string, ModuleProgress>;
  dailyTarget: {
    date: string;
    modulesStudiedToday: number;
    quizzesCompletedToday: number;
    practiceCompletedToday: number;
    callsCompletedToday?: number;
    targetModules: number;
    targetQuizzes: number;
    targetPractice: number;
    targetCalls?: number;
  };
  quizHistory: Array<{
    id: string;
    date: string;
    title: string;
    scorePercent: number;
    totalQuestions: number;
    correctCount: number;
    weakTopics: TopicArea[];
  }>;
  practiceScores: {
    jd: number[];
    boolean: number[];
    visa: number[];
    resume: number[];
    screening: number[];
  };
  mistakesByArea: Record<TopicArea, number>;
  capstoneStepsCompleted: number[];
  capstoneData: CapstoneStepData;
  capstoneByReq?: Record<string, CapstoneReqProgress>;
  agencyMetrics?: AgencyMetrics;
}

export interface DailyTargetHistoryEntry {
  date: string;
  modulesStudiedToday: number;
  quizzesCompletedToday: number;
  practiceCompletedToday: number;
  callsCompletedToday: number;
  targetModules: number;
  targetQuizzes: number;
  targetPractice: number;
  targetCalls: number;
  goalAchieved: boolean;
}

export interface VirtualCallRecord {
  id: string;
  personaId: string;
  personaTitle: string;
  callMode: 'live_voice' | 'text_simulation';
  durationSeconds: number;
  transcriptCount: number;
  transcriptPreview: string;
  evaluationScore: number;
  evaluationFeedback: string;
  createdAt: string;
}

export interface AppContextState {
  screen: string;
  title: string;
  details: string;
}

export interface SourceCitation {
  docName: string;
  referenceLabel: string;
  requiresVerification: boolean;
  verificationReason: string;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  piiRedactedCount?: number;
  piiRedactedTypes?: string[];
  approvedForExternalUse?: boolean;
  isError?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  mode: 'tutor' | 'assistant';
  createdAt: string;
  messages: ChatMessage[];
}
