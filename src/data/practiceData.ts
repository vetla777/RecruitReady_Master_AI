import type { QuizQuestion, TopicArea } from '../types';

export interface GlossaryItem {
  term: string;
  category: string;
  shortMeaning: string;
  beginnerAnalogy: string;
  recruiterTip: string;
}

export interface FlashcardItem {
  id: string;
  deck: string;
  question: string;
  answer: string;
}

export interface JDChallenge {
  id: string;
  title: string;
  clientContext: string;
  jdText: string;
  expectedPrimary: string[];
  expectedSecondary: string[];
  explanation: string;
}

export interface BooleanChallenge {
  id: string;
  title: string;
  requirementSummary: string;
  requiredGroups: string[][];
  excludedTerms: string[];
  sampleString: string;
}

export interface VisaScenario {
  id: string;
  candidateName: string;
  scenario: string;
  question: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
}

export interface SampleResume {
  id: string;
  candidateLabel: string;
  workAuth: string;
  location: string;
  rateExpectation: string;
  summary: string;
  experience: string[];
  fitVerdict: 'strong' | 'partial' | 'mismatch';
  evaluatorNote: string;
}

export type CallScenarioCategory =
  | 'candidate_screening'
  | 'hm_intake'
  | 'rate_negotiation'
  | 'counter_offer';

export interface MockCallPersona {
  id: string;
  scenarioCategory?: CallScenarioCategory;
  shortLabel: string;
  title: string;
  level: 'Beginner Friendly' | 'Intermediate' | 'Advanced';
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  roleContext: string;
  targetRate: string;
  workAuthType: string;
  focusSkills: string[];
  suggestedOpener: string;
  checklistHints: {
    techProbe: string;
    visaQuestion: string;
    rateQuestion: string;
    closeQuestion: string;
  };
  personaPrompt: string;
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'US IT Recruitment',
    category: 'Staffing',
    shortMeaning: 'Sourcing, screening, and placing IT professionals into US contract or full-time roles.',
    beginnerAnalogy: 'Acting as a specialized matchmaker connecting software builders with US companies that have urgent tech projects.',
    recruiterTip: 'Always verify tax term, location, and visa eligibility before pitching rates.',
  },
  {
    term: 'Preferred Vendor (Tier-1)',
    category: 'Staffing',
    shortMeaning: 'A staffing agency with a direct contract (MSA) to submit candidates straight to an end client.',
    beginnerAnalogy: 'Having a VIP direct pass at the front door instead of waiting outside through middlemen.',
    recruiterTip: 'Tier-1 reqs move fast—get RTR and submit within hours.',
  },
  {
    term: 'Implementation Partner',
    category: 'Staffing',
    shortMeaning: 'A consulting firm hired to deliver a whole IT project and subcontract extra engineers.',
    beginnerAnalogy: 'A general contractor building a house who hires specialist plumbers and electricians.',
    recruiterTip: 'Confirm whether submissions go to the partner or directly to the end client.',
  },
  {
    term: 'Consultant',
    category: 'Staffing',
    shortMeaning: 'An hourly IT contractor placed on a fixed-term client project (6–24 months).',
    beginnerAnalogy: 'An expert specialist brought in for a specific renovation project rather than permanent staff.',
    recruiterTip: 'Check contract extensions and notice period upfront.',
  },
  {
    term: 'Right to Represent (RTR)',
    category: 'Staffing',
    shortMeaning: 'Written candidate authorization allowing only your firm to submit them for a specific Job ID.',
    beginnerAnalogy: 'Reserving a single seat with your name on it so nobody else double-books the candidate.',
    recruiterTip: 'Never submit to a VMS portal without written email/text RTR.',
  },
  {
    term: 'VMS / MSP',
    category: 'Staffing',
    shortMeaning: 'Vendor Management System software and Managed Service Provider controlling client submissions.',
    beginnerAnalogy: 'An airport air-traffic controller regulating all staffing agencies landing resumes at one company.',
    recruiterTip: 'Watch submission caps and duplicate-ID rules in Fieldglass or Beeline.',
  },
  {
    term: 'W2 Employment',
    category: 'Tax & Rates',
    shortMeaning: 'Payroll employment where your staffing agency withholds income taxes and pays employer burden.',
    beginnerAnalogy: 'Traditional company paycheck with taxes automatically handled.',
    recruiterTip: 'Add 15–22% employer burden on top of W2 hourly rate before checking margin.',
  },
  {
    term: '1099 Contractor',
    category: 'Tax & Rates',
    shortMeaning: 'Self-employed independent contractor billed gross with no tax withholding.',
    beginnerAnalogy: 'Paying an independent plumber directly—they handle their own taxes and insurance.',
    recruiterTip: 'H-1B and F-1 OPT workers generally cannot be placed on 1099.',
  },
  {
    term: 'Corp-to-Corp (C2C)',
    category: 'Tax & Rates',
    shortMeaning: 'Business-to-business billing between your firm and another registered US corporation.',
    beginnerAnalogy: 'One company paying another company’s monthly invoice rather than hiring an individual.',
    recruiterTip: 'Ensure client req allows C2C and collect MSA, W-9, and COI from the vendor.',
  },
  {
    term: 'Bill Rate & Margin',
    category: 'Tax & Rates',
    shortMeaning: 'Bill Rate is client billing; Margin is Bill Rate minus Loaded Pay Cost.',
    beginnerAnalogy: 'Store retail price minus wholesale cost and shipping.',
    recruiterTip: 'Never reveal client Bill Rate to candidates or sub-vendors.',
  },
  {
    term: 'H-1B Visa',
    category: 'Visas & Compliance',
    shortMeaning: 'Employer-sponsored specialty occupation work visa tied to one sponsoring US employer.',
    beginnerAnalogy: 'A work badge stamped with one specific company’s name on it.',
    recruiterTip: 'Must work C2C through their current H-1B employer or complete an H-1B transfer to W2.',
  },
  {
    term: 'Form I-94',
    category: 'Visas & Compliance',
    shortMeaning: 'Arrival/Departure record specifying lawful status class and authorized Admit Until Date.',
    beginnerAnalogy: 'The official boarding stamp dictating exactly how long you may legally stay inside the US.',
    recruiterTip: 'Form I-94 (not passport visa stamp) determines active in-country stay.',
  },
  {
    term: 'Form I-797A',
    category: 'Visas & Compliance',
    shortMeaning: 'USCIS H-1B approval notice containing a bottom replacement Form I-94.',
    beginnerAnalogy: 'Official USCIS confirmation letter plus updated stay permit.',
    recruiterTip: 'Distinguish I-797A (includes I-94) from I-797B (requires consular travel).',
  },
  {
    term: 'CPT (Curricular Practical Training)',
    category: 'Visas & Compliance',
    shortMeaning: 'Pre-graduation F-1 student work permission tied to school curriculum on Form I-20.',
    beginnerAnalogy: 'University-approved internship badge stamped for one specific employer and dates.',
    recruiterTip: 'Employer name and exact work dates must appear on page 2 of Form I-20 first.',
  },
  {
    term: 'OPT & STEM OPT',
    category: 'Visas & Compliance',
    shortMeaning: '12-month F-1 practical training EAD (+24-month STEM extension with E-Verify & I-983).',
    beginnerAnalogy: 'Post-graduation open work permit card tied to your degree field.',
    recruiterTip: 'STEM OPT requires an E-Verify employer and signed Form I-983 training plan.',
  },
  {
    term: 'H-4 EAD',
    category: 'Visas & Compliance',
    shortMeaning: 'Open-market Employment Authorization Document (Form I-766) for qualifying H-1B spouses.',
    beginnerAnalogy: 'Unrestricted work card allowing any employer without H-1B sponsorship.',
    recruiterTip: 'Eligible for W2-only roles without sponsorship—verify EAD expiration date.',
  },
  {
    term: 'Java Developer',
    category: 'Tech Stacks',
    shortMeaning: 'Backend/enterprise engineer using Java (11/17/21), Spring Boot, Microservices, and REST APIs.',
    beginnerAnalogy: 'Building the secure heavy-duty engine powering banks and airlines.',
    recruiterTip: 'Java is completely unrelated to JavaScript.',
  },
  {
    term: 'SAP ABAP',
    category: 'Tech Stacks',
    shortMeaning: 'SAP’s programming language for building custom RICEFW reports, forms, and interfaces.',
    beginnerAnalogy: 'Tailoring custom machinery inside an existing SAP factory.',
    recruiterTip: 'Look for RICEFW, OData, CDS Views, and S/4HANA on technical SAP resumes.',
  },
  {
    term: 'SAP Functional Consultant',
    category: 'Tech Stacks',
    shortMeaning: 'Business specialist configuring SAP modules (FICO, MM, SD) without deep ABAP coding.',
    beginnerAnalogy: 'Setting financial and warehouse business rules inside SAP rather than writing code.',
    recruiterTip: 'Never send a pure ABAP programmer for a FICO Functional role.',
  },
  {
    term: 'Core DBA vs Apps DBA',
    category: 'Tech Stacks',
    shortMeaning: 'Core DBA tunes the database engine; Apps DBA administers Oracle EBS app tiers + DB patching.',
    beginnerAnalogy: 'Core DBA maintains the engine; Apps DBA maintains both the engine and entire ERP vehicle.',
    recruiterTip: 'For Oracle Apps DBA, look for EBS R12, adop/adpatch, WebLogic, and Concurrent Managers.',
  },
  {
    term: 'Boolean Search',
    category: 'Sourcing & Screening',
    shortMeaning: 'Logical search queries using uppercase AND, OR, NOT, "", and () to find exact talent.',
    beginnerAnalogy: 'Using exact filter switches so job boards only return matching resumes.',
    recruiterTip: 'Wrap every OR group in parentheses and capitalize AND/OR/NOT.',
  },
  {
    term: 'Open-Ended Screening',
    category: 'Sourcing & Screening',
    shortMeaning: 'Asking "How" and "Walk me through" questions rather than yes/no skill checks.',
    beginnerAnalogy: 'Asking someone to cook a dish rather than asking "Do you know how to cook?"',
    recruiterTip: 'Probe the last 2 jobs thoroughly to spot resume padding.',
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    deck: 'Foundations',
    question: 'What is a Preferred (Tier-1) Vendor?',
    answer: 'A staffing firm holding a direct Master Services Agreement (MSA) with an end client to submit candidates without middlemen.',
  },
  {
    id: 'fc-2',
    deck: 'Foundations',
    question: 'Why must you capture a Right to Represent (RTR) before submitting?',
    answer: 'To confirm exclusive candidate permission for that exact Job ID and prevent duplicate rejection inside client VMS portals.',
  },
  {
    id: 'fc-3',
    deck: 'Tax & Rates',
    question: 'What is the main cost difference between W2 and C2C at the same hourly pay rate?',
    answer: 'W2 requires adding ~15–22% employer burden (FICA, SUTA/FUTA, insurance), whereas C2C is a flat invoice rate with zero payroll burden.',
  },
  {
    id: 'fc-4',
    deck: 'Tax & Rates',
    question: 'Can an H-1B visa consultant legally work on Form 1099?',
    answer: 'No. H-1B requires a valid employer-employee relationship and cannot work as an independent 1099 contractor.',
  },
  {
    id: 'fc-5',
    deck: 'Visas',
    question: 'What two critical items does Form I-94 specify?',
    answer: 'Official Class of Admission (e.g., H-1B, F-1) and Admit Until Date (how long they may stay lawfully in the US).',
  },
  {
    id: 'fc-6',
    deck: 'Visas',
    question: 'How do CPT and OPT differ?',
    answer: 'CPT is pre-graduation curriculum training tied to a specific employer on Form I-20. OPT is 12 months of general major-related work permission via a Form I-766 EAD card.',
  },
  {
    id: 'fc-7',
    deck: 'Visas',
    question: 'What two employer conditions are mandatory for 24-month STEM OPT?',
    answer: 'Active E-Verify enrollment and a formally executed Form I-983 training plan.',
  },
  {
    id: 'fc-8',
    deck: 'Visas',
    question: 'Does an H-4 EAD holder need H-1B sponsorship to work W2?',
    answer: 'No—H-4 EAD provides open-market authorization for any employer while the Form I-766 card remains valid.',
  },
  {
    id: 'fc-9',
    deck: 'Tech Stacks',
    question: 'What distinguishes a Core DBA from an Oracle Apps DBA?',
    answer: 'Core DBAs focus on the database engine (RMAN, RAC, SQL tuning). Oracle Apps DBAs also manage Oracle EBS R12 application tiers, WebLogic, Concurrent Managers, and adop patching.',
  },
  {
    id: 'fc-10',
    deck: 'Tech Stacks',
    question: 'What does an SAP ABAP developer do vs. an SAP Functional Consultant?',
    answer: 'SAP Functional configures business modules (FICO/SD/MM); SAP ABAP writes custom RICEFW code and interfaces inside SAP.',
  },
  {
    id: 'fc-11',
    deck: 'Sourcing',
    question: 'Why must AND, OR, and NOT be UPPERCASE in Boolean strings?',
    answer: 'Many job boards and ATS engines treat lowercase "and"/"or" as plain text or ignore them instead of executing Boolean logic.',
  },
  {
    id: 'fc-12',
    deck: 'Sourcing',
    question: 'Where should you inspect a resume first to confirm genuine hands-on skill depth?',
    answer: 'The recent project bullet points from the past 1–3 years—never rely solely on the top Skills Summary list.',
  },
];

export const JD_CHALLENGES: JDChallenge[] = [
  {
    id: 'jd-java',
    title: 'Senior Java Microservices Developer',
    clientContext: 'Direct Financial Client · Dallas, TX (Hybrid 3 days/week) · $95/hr Bill Rate',
    jdText: `We are seeking a Senior Java Developer to build high-throughput payment microservices.
Required Qualifications:
- 6+ years core Java (Java 11 or Java 17)
- Strong experience building RESTful microservices with Spring Boot
- Production SQL optimization with PostgreSQL
- Deploying services to AWS (ECS or EKS)
Nice to Have:
- Apache Kafka event streaming
- Terraform infrastructure automation
- GraphQL exposure`,
    expectedPrimary: ['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'AWS'],
    expectedSecondary: ['Kafka', 'Terraform', 'GraphQL'],
    explanation:
      'Mandatory skills are required for interview survival (Java 11/17, Spring Boot, Microservices/REST, PostgreSQL, AWS). Kafka, Terraform, and GraphQL are nice-to-have differentiators.',
  },
  {
    id: 'jd-sap-apps',
    title: 'Oracle Apps DBA (EBS R12.2)',
    clientContext: 'Manufacturing Implementation Partner · Chicago, IL (Onsite) · $105/hr Bill Rate',
    jdText: `Looking for a Senior Oracle Apps DBA to lead our R12.2 upgrade and production operations.
Must Have:
- 7+ years Oracle E-Business Suite (EBS) Apps DBA experience (R12.1 / R12.2)
- Hands-on adop online patching, Rapid Clone, and Concurrent Manager administration
- Oracle 19c RAC, RMAN backup/recovery, and WebLogic Server tuning
Bonus Skills:
- Oracle Cloud Infrastructure (OCI) migration experience
- GoldenGate replication`,
    expectedPrimary: ['Oracle EBS', 'R12', 'adop', 'Concurrent Manager', 'WebLogic', '19c'],
    expectedSecondary: ['OCI', 'GoldenGate'],
    explanation:
      'Do not send a generic SQL Developer or Core DBA without EBS R12.2, adop, Concurrent Managers, and WebLogic experience.',
  },
];

export const BOOLEAN_CHALLENGES: BooleanChallenge[] = [
  {
    id: 'bool-dotnet',
    title: 'Senior .NET Cloud Developer (Exclude Interns/Java)',
    requirementSummary:
      'Find candidates with C# / .NET Core / .NET 8, ASP.NET Web API, SQL Server, and Microsoft Azure while excluding Intern, Junior, and Java-focused profiles.',
    requiredGroups: [
      ['c#', '.net core', '.net 8', 'dotnet'],
      ['web api', 'asp.net', 'rest'],
      ['sql server', 't-sql'],
      ['azure'],
    ],
    excludedTerms: ['intern', 'junior', 'java'],
    sampleString:
      '("C#" OR ".NET Core" OR ".NET 8") AND ("ASP.NET" OR "Web API") AND ("SQL Server" OR "T-SQL") AND Azure NOT (Intern OR Junior OR Java)',
  },
  {
    id: 'bool-sap-abap',
    title: 'SAP ABAP S/4HANA Technical Developer (Exclude Functional)',
    requirementSummary:
      'Target SAP ABAP developers experienced with S/4HANA, RICEFW, and OData / CDS Views while excluding pure Functional or Basis administrators.',
    requiredGroups: [
      ['abap'],
      ['s/4hana', 's4hana', 'hana'],
      ['ricefw', 'odata', 'cds'],
    ],
    excludedTerms: ['functional', 'basis'],
    sampleString:
      '"SAP ABAP" AND ("S/4HANA" OR S4HANA) AND (RICEFW OR OData OR "CDS Views") NOT (Functional OR Basis)',
  },
];

export const VISA_SCENARIOS: VisaScenario[] = [
  {
    id: 'visa-s1',
    candidateName: 'Arjun M. (Recent MS Graduate)',
    scenario:
      'Arjun graduated with a Master’s in Computer Science and holds a 24-month STEM OPT EAD card valid for 16 more months. Your req allows W2 only.',
    question: 'Select ALL valid compliance requirements before onboarding Arjun on W2:',
    options: [
      'Your staffing employer must be enrolled in E-Verify',
      'Employer and candidate must complete Form I-983 training plan',
      'Pay him on Form 1099 to skip E-Verify',
      'Verify Form I-766 EAD card expiration and degree-related role alignment',
    ],
    correctIndices: [0, 1, 3],
    explanation:
      'STEM OPT requires E-Verify employer participation, Form I-983 training plan, and verified unexpired EAD card in a major-related role. 1099 is not permitted.',
  },
  {
    id: 'visa-s2',
    candidateName: 'Priya K. (H-4 EAD)',
    scenario:
      'Priya holds an unexpired H-4 EAD (Form I-766) valid for 18 months. Your client req states: "W2 Only — No H-1B Sponsorship Provided."',
    question: 'Select ALL accurate compliance statements for Priya:',
    options: [
      'She can be submitted and hired on W2 without H-1B sponsorship',
      'Your agency must file an H-1B transfer petition before she starts',
      'Confirm her physical Form I-766 EAD expiration covers the initial contract period',
    ],
    correctIndices: [0, 2],
    explanation:
      'H-4 EAD grants open-market work authorization without H-1B sponsorship; simply verify EAD validity.',
  },
  {
    id: 'visa-s3',
    candidateName: 'Siddharth N. (H-1B with Consulting Firm X)',
    scenario:
      'Siddharth works on H-1B for Consulting Firm X. His passport visa stamp expired 6 months ago, but his latest Form I-797A includes an attached Form I-94 valid for 22 more months.',
    question: 'Select ALL accurate compliance statements:',
    options: [
      'He is out of status because his passport visa stamp expired',
      'His Form I-94 inside Form I-797A confirms active lawful H-1B stay inside the US',
      'You can place him via C2C with Consulting Firm X OR file an H-1B Transfer for W2',
    ],
    correctIndices: [1, 2],
    explanation:
      'Form I-94 governs legal in-US status duration (passport visa stamp is only for international travel re-entry). H-1B placement requires C2C with the sponsoring employer or an H-1B transfer.',
  },
];

export const RESUME_EVAL_JD = {
  title: 'Senior .NET Cloud Developer',
  location: 'Plano, TX (Hybrid 3 days/week)',
  billRate: '$96/hr',
  targetW2Max: '$68/hr W2',
  targetC2CMax: '$80/hr C2C',
  mandatory: ['C#', '.NET 6/8 or .NET Core', 'ASP.NET Core Web API', 'SQL Server', 'Microsoft Azure'],
  desirable: ['React or Angular', 'Docker / AKS', 'CI/CD Azure DevOps'],
  visaAllowed: 'USC, Green Card, H-4 EAD, or H-1B Transfer (W2 or C2C)',
};

export const SAMPLE_RESUMES: SampleResume[] = [
  {
    id: 'res-1',
    candidateLabel: 'Candidate A — Elena V.',
    workAuth: 'Green Card',
    location: 'Frisco, TX (15 min from Plano)',
    rateExpectation: '$66/hr W2',
    summary: 'Senior .NET Engineer with 7 years building healthcare & fintech APIs in C#, .NET 8, and Azure.',
    experience: [
      'FinServe Bank (2022–Present): Architected .NET 8 ASP.NET Core Web API microservices on Azure AKS with Entity Framework Core & SQL Server tuning.',
      'MedCare Solutions (2019–2022): Built C# .NET Core patient billing portals, React UI components, and Azure DevOps CI/CD pipelines.',
    ],
    fitVerdict: 'strong',
    evaluatorNote:
      'Checks every box: local to Plano, unrestricted Green Card, within $68/hr W2 cap, and recent .NET 8 Web API + SQL Server + Azure depth.',
  },
  {
    id: 'res-2',
    candidateLabel: 'Candidate B — Siddharth N.',
    workAuth: 'H-1B (C2C or Transfer)',
    location: 'Irving, TX (Open to Plano Hybrid)',
    rateExpectation: '$78/hr C2C',
    summary: '8 years Microsoft .NET full-stack consultant focused on cloud API modernization.',
    experience: [
      'RetailCore (2021–Present): Designed C# .NET 6 microservices, SQL Server stored procedures, Docker containers, and Azure App Services.',
      'InsurTech Group (2018–2021): Maintained ASP.NET Core Web APIs and Angular dashboards.',
    ],
    fitVerdict: 'strong',
    evaluatorNote:
      'Strong fit: matches all mandatory + desirable skills, local commute to Plano, valid H-1B C2C under $80/hr target.',
  },
  {
    id: 'res-3',
    candidateLabel: 'Candidate C — Marcus T.',
    workAuth: 'US Citizen',
    location: 'Seattle, WA (Remote Only)',
    rateExpectation: '$72/hr W2',
    summary: '7 years C# .NET Desktop & WinForms developer seeking remote-only roles.',
    experience: [
      'LogiWare (2020–Present): Maintained legacy .NET Framework 4.5 WinForms warehouse client and local SQL queries; no Azure or Web API.',
    ],
    fitVerdict: 'mismatch',
    evaluatorNote:
      'Mismatch on 3 critical constraints: refuses Plano hybrid onsite, lacks .NET Core/Web API/Azure, and exceeds $68/hr W2 cap.',
  },
  {
    id: 'res-4',
    candidateLabel: 'Candidate D — Neha R.',
    workAuth: 'H-4 EAD',
    location: 'Austin, TX (Willing to relocate)',
    rateExpectation: '$64/hr W2',
    summary: '4 years C# .NET Core & SQL Server developer with exposure to Azure App Services.',
    experience: [
      'EduPortal (2023–Present): Built .NET 6 Web API endpoints, SQL Server schemas, and basic Azure App Service deployments (no AKS/React yet).',
    ],
    fitVerdict: 'partial',
    evaluatorNote:
      'Partial fit: strong budget/auth and valid .NET Core/SQL, but slightly light on 6+ years seniority and requires relocation from Austin to Plano.',
  },
];

export const MOCK_CALL_PERSONAS: MockCallPersona[] = [
  {
    id: 'persona-h4-ead',
    shortLabel: 'Maya R. (React · H-4 EAD)',
    title: 'Maya R. — Full-Stack React / Node.js Developer (H-4 EAD)',
    level: 'Beginner Friendly',
    voiceName: 'Zephyr',
    roleContext:
      'Role: Full-Stack React & Node.js Developer in Atlanta, GA (Hybrid 2 days/week). Max W2: $65/hr (No H-1B sponsorship needed).',
    targetRate: '$60–$65/hr W2',
    workAuthType: 'H-4 EAD (Unrestricted)',
    focusSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS'],
    suggestedOpener:
      'Hi Maya, this is Alex calling from RecruitReady Staffing. Do you have 5 quick minutes to discuss a hybrid Full-Stack React Developer contract in Atlanta?',
    checklistHints: {
      techProbe: 'Can you walk me through a recent project where you built React components with Node.js APIs?',
      visaQuestion: 'Just to confirm for client compliance, what is your current US work authorization and EAD validity?',
      rateQuestion: 'This role pays up to $65/hr on W2 with our agency. Does that range work for you?',
      closeQuestion: 'When are you available for an interview, and may I send an email for Right to Represent confirmation?',
    },
    personaPrompt:
      'You are Maya R., a friendly Full-Stack Engineer in Roswell, GA with 5 years of React, TypeScript, Node.js, and PostgreSQL experience. You hold an H-4 EAD card valid for 24 months (no H-1B sponsorship needed) and want $62/hr W2, negotiable to $60/hr W2. Stay warm and conversational in 2-3 short sentences at a time, revealing your EAD expiration and rate only when asked.',
  },
  {
    id: 'persona-dotnet-h1b',
    shortLabel: 'Siddharth N. (.NET · H-1B)',
    title: 'Siddharth N. — Senior .NET / Azure Developer (H-1B)',
    level: 'Intermediate',
    voiceName: 'Charon',
    roleContext:
      'Role: Senior .NET Cloud Developer in Plano, TX (Hybrid 3 days/week). Max W2: $68/hr | Max C2C: $80/hr.',
    targetRate: '$78–$80/hr C2C',
    workAuthType: 'H-1B (C2C / Transfer)',
    focusSkills: ['C#', '.NET 8', 'ASP.NET Web API', 'SQL Server', 'Azure'],
    suggestedOpener:
      'Hi Siddharth, this is Alex from RecruitReady Staffing. Do you have 5 minutes to discuss a Senior .NET Cloud Developer contract in Plano, Texas?',
    checklistHints: {
      techProbe: 'Walk me through your most recent .NET 6 or .NET 8 Web API and Azure production project.',
      visaQuestion: 'Are you currently on H-1B through an employer for C2C, and is your Form I-797A / I-94 active?',
      rateQuestion: 'Our maximum budget is $80/hr Corp-to-Corp. Are you and your employer comfortable around $78/hr C2C?',
      closeQuestion: 'Are you available to interview this week and confirm our Right to Represent via email?',
    },
    personaPrompt:
      'You are Siddharth N., a Senior .NET Developer with 8 years experience in C#, .NET 6/8, ASP.NET Core Web API, SQL Server, and Azure App Services living in Irving, TX. You are on H-1B with Consulting Firm X (I-797A valid 22 months) and prefer $82/hr C2C initially, though you can accept $78/hr C2C if the client interview moves fast. Speak naturally and concisely like a real phone call (2-3 short sentences at a time) and reveal details only when the recruiter asks.',
  },
  {
    id: 'persona-stem-opt',
    shortLabel: 'Ananya S. (Java · STEM OPT)',
    title: 'Ananya S. — Java / Spring Boot Developer (STEM OPT)',
    level: 'Intermediate',
    voiceName: 'Kore',
    roleContext:
      'Role: Java Microservices Developer in Dallas, TX (Hybrid). Target Pay: $58–$62/hr W2.',
    targetRate: '$58–$62/hr W2',
    workAuthType: 'F-1 STEM OPT',
    focusSkills: ['Java 17', 'Spring Boot', 'Microservices', 'PostgreSQL', 'AWS'],
    suggestedOpener:
      'Hi Ananya, I am calling from RecruitReady regarding a Java Spring Boot Developer opening in Dallas. Is now a quick moment to talk?',
    checklistHints: {
      techProbe: 'How did you design REST microservices using Java 17 and Spring Boot in your last project?',
      visaQuestion: 'Since you are on STEM OPT, does your current EAD require an E-Verify employer and Form I-983?',
      rateQuestion: 'This position pays W2 at $58 to $62/hr with our E-Verify staffing team. Does that fit?',
      closeQuestion: 'What is your notice period, and can you share your availability for a technical interview?',
    },
    personaPrompt:
      'You are Ananya S., a Java Developer with 3.5 years experience in Java 17, Spring Boot, PostgreSQL, and AWS. You hold an MS in Computer Science and are on a 24-month STEM OPT EAD (16 months remaining). You can work on W2 for an E-Verify employer and are looking for $58-$62/hr W2. Answer naturally in 2-3 spoken sentences at a time. Only mention Form I-983 or E-Verify if the recruiter asks smart visa compliance questions!',
  },
  {
    id: 'persona-devops-usc',
    shortLabel: 'Marcus T. (DevOps · USC)',
    title: 'Marcus T. — Senior DevOps & Kubernetes Engineer (US Citizen)',
    level: 'Intermediate',
    voiceName: 'Fenrir',
    roleContext:
      'Role: Cloud DevOps Engineer in Austin, TX (Remote). Client Bill Rate: $115/hr. Tax options: W2 or 1099.',
    targetRate: '$78/hr W2 · $90/hr 1099',
    workAuthType: 'US Citizen',
    focusSkills: ['AWS', 'EKS Kubernetes', 'Terraform', 'GitHub Actions'],
    suggestedOpener:
      'Hey Marcus, this is Jordan with RecruitReady. I saw your Kubernetes and Terraform background and wanted to check your availability for a remote DevOps contract.',
    checklistHints: {
      techProbe: 'Tell me how you automated EKS Kubernetes clusters with Terraform in your current role.',
      visaQuestion: 'For federal/remote compliance, are you authorized to work in the US without sponsorship?',
      rateQuestion: 'Would you prefer Form 1099 through your LLC around $88-$90/hr, or W2 at $78/hr?',
      closeQuestion: 'Could you start within 2 weeks if selected, and can I send over the Right to Represent?',
    },
    personaPrompt:
      'You are Marcus T., a US Citizen Site Reliability and DevOps Engineer based in Austin, TX with 7 years in AWS, Terraform, EKS Kubernetes, and GitHub Actions. You strongly prefer 1099 at $90/hr because you run a solo LLC, though you might consider W2 at $78/hr with benefits. Only explain your LLC/1099 setup if the recruiter asks about tax terms and rate.',
  },
  {
    id: 'persona-sap-c2c',
    shortLabel: 'Priya K. (SAP ABAP · C2C)',
    title: 'Priya K. — SAP S/4HANA ABAP Consultant (H-1B C2C)',
    level: 'Advanced',
    voiceName: 'Kore',
    roleContext:
      'Role: SAP ABAP S/4HANA Developer in Chicago, IL (Onsite 4 days/week). Max C2C: $88/hr.',
    targetRate: '$88/hr C2C',
    workAuthType: 'H-1B (Vendor C2C Only)',
    focusSkills: ['SAP ABAP', 'S/4HANA', 'CDS Views', 'OData', 'RICEFW'],
    suggestedOpener:
      'Hello Priya, I am calling about an SAP ABAP S/4HANA contract in downtown Chicago. Are you currently exploring new projects?',
    checklistHints: {
      techProbe: 'Which RICEFW objects, CDS Views, and OData services did you build on S/4HANA recently?',
      visaQuestion: 'Since this is onsite in Chicago, are you local and working Corp-to-Corp through your H-1B employer?',
      rateQuestion: 'Our top C2C rate is $88/hr for 4 days onsite in downtown Chicago. Is your employer aligned?',
      closeQuestion: 'Should we coordinate the Right to Represent and vendor docs (MSA/W-9) with your employer?',
    },
    personaPrompt:
      'You are Priya K., a Senior SAP S/4HANA ABAP Consultant living in Naperville, IL with 9 years experience in ABAP on HANA, CDS Views, OData, and Fiori extensions. You work strictly on Corp-to-Corp through your employer Apex Tech Solutions at $92/hr C2C, negotiable to $88/hr C2C for a direct-client role. Mention that your employer handles the Right to Represent (RTR) and billing.',
  },
  {
    id: 'persona-hm-intake',
    scenarioCategory: 'hm_intake',
    shortLabel: 'VP Eng. (HM Intake)',
    title: 'David R. — VP of Engineering (Hiring Manager Intake Call)',
    level: 'Intermediate',
    voiceName: 'Fenrir',
    roleContext:
      'Intake Call: Client demands 10 yrs .NET 8 + AKS + React + Spark in Plano onsite 5 days/week for only $75/hr Bill Rate.',
    targetRate: '$75/hr Bill Rate (Push to $92–$98/hr or trim scope)',
    workAuthType: 'HM Intake · Role Calibration',
    focusSkills: ['Must-Have vs Nice-to-Have', 'Market Rate Data', 'Hybrid Flexibility', 'Interview SLA'],
    suggestedOpener:
      'Hi David, thanks for hopping on this quick intake call from RecruitReady Staffing. I reviewed your Senior .NET Cloud requisition—could we align on the top 3 true must-have skills and current Plano market rates so we deliver strong profiles within 48 hours?',
    checklistHints: {
      techProbe: 'If a candidate has strong C# .NET 8, Web API, and Azure, can AKS and Spark be treated as nice-to-have skills?',
      visaQuestion: 'Are you open to W2 Green Card, H-4 EAD, or H-1B C2C transfers, and is 3 days hybrid workable?',
      rateQuestion: 'In Dallas/Plano right now, Senior .NET Cloud talent averages $65–$72/hr W2, requiring a $92–$96/hr bill rate—can we adjust budget or seniority?',
      closeQuestion: 'Once we send 3 calibrated profiles tomorrow, what day works for 45-minute technical panel interviews?',
    },
    personaPrompt:
      'You are David R., a busy VP of Engineering at a Plano financial software company. Initially you insist you want 10 years of .NET 8, Azure AKS, React, AND PySpark onsite 5 days/week for a $75/hr client bill rate. If the recruiter politely shares market data and separates must-haves (.NET 8, SQL Server, Azure) from nice-to-haves (Spark/AKS) or raises the bill rate / allows 3-day hybrid, become cooperative and agree to fast 48-hour interview feedback.',
  },
  {
    id: 'persona-vendor-margin',
    scenarioCategory: 'rate_negotiation',
    shortLabel: 'Vendor Lead (Margin)',
    title: 'Vikram P. — Subvendor Account Manager (H-1B C2C Margin Negotiation)',
    level: 'Advanced',
    voiceName: 'Charon',
    roleContext:
      'Negotiation: Senior .NET Cloud role at $96/hr Bill Rate. Max C2C ceiling is $78/hr to protect $18/hr margin; vendor asks $85/hr C2C.',
    targetRate: 'Cap at $78/hr C2C (Vendor asks $85/hr)',
    workAuthType: 'H-1B C2C · Margin Defense',
    focusSkills: ['Gross Margin Floor', 'Net-30/45 Terms', 'Direct Client Speed', 'I-94 & MSA Compliance'],
    suggestedOpener:
      'Hi Vikram, thanks for sharing Siddharth’s profile for our direct-client .NET Cloud opening in Plano. Before we lock the RTR, let’s align on C2C billing and submission compliance.',
    checklistHints: {
      techProbe: 'Can you confirm Siddharth has production .NET 8 Web API and Azure experience on his two most recent projects?',
      visaQuestion: 'Does your firm hold his direct W2 H-1B petition with valid Form I-94/I-797A, and can you sign our MSA & W-9?',
      rateQuestion: 'Our approved C2C ceiling on this direct-client req is $78/hr all-inclusive on Net-30 terms—we cannot stretch to $85/hr, though interviews happen within 48 hours.',
      closeQuestion: 'If $78/hr C2C works for your firm, can you reply to our RTR email within 15 minutes so we submit exclusively?',
    },
    personaPrompt:
      'You are Vikram P., a seasoned subvendor Account Manager representing an H-1B .NET consultant. You open firmly at $85/hr C2C and say other agencies offered $83/hr. Push back once to test the recruiter. If the recruiter explains the req is direct-client, highlights fast Net-30 payment + quick interview turnaround, and holds steady around $78/hr C2C calmly without revealing your client bill rate, agree to $78/hr C2C and commit to signing the RTR and sending I-797A.',
  },
  {
    id: 'persona-counter-offer',
    scenarioCategory: 'counter_offer',
    shortLabel: 'Counter-Offer Close',
    title: 'Ananya S. — Selected Java Engineer (Pre-Start Counter-Offer)',
    level: 'Advanced',
    voiceName: 'Kore',
    roleContext:
      'Closing Call: Client selected Ananya at $62/hr W2, but she just received a competing $67/hr offer from another vendor before Monday onboarding.',
    targetRate: '$62/hr W2 (Possible $64/hr stretch or career value close)',
    workAuthType: 'STEM OPT · Offer Retention',
    focusSkills: ['Motivation Anchor', 'E-Verify & I-983 Stability', 'Project Longevity', 'Final Commitment'],
    suggestedOpener:
      'Hi Ananya, huge congratulations again on the LoneStar Commerce selection! I heard you wanted to discuss another offer before finalizing onboarding—do you have 5 minutes to talk through it candidly?',
    checklistHints: {
      techProbe: 'What originally excited you most about LoneStar’s Java 17 Spring Boot microservices team?',
      visaQuestion: 'Remember our E-Verify compliance team already approved your STEM OPT Form I-983 with a 12+ month stable runway—does the other vendor have direct-client stability?',
      rateQuestion: 'Let me check if leadership can nudge up to $64/hr W2, though beyond a $2/hr gap, direct-client visibility and long-term renewal carry real value—where would you feel confident committing today?',
      closeQuestion: 'If we lock $64/hr W2 and send the updated offer letter this afternoon, will you decline the other offer and confirm Monday onboarding?',
    },
    personaPrompt:
      'You are Ananya S., a Java 17 Spring Boot Developer on STEM OPT. You just got selected for LoneStar at $62/hr W2, but another third-party vendor called offering $67/hr W2 for a short 3-month project. Voice genuine anxiety about leaving $5/hr on the table. Listen to how the recruiter handles it: if they stay empathetic, remind you of your original career goals + 12-month direct-client stability + clean STEM OPT I-983 support, and offer to request $64/hr W2 for immediate sign-off, happily accept and commit to Monday start.',
  },
];

export function buildAdaptiveDailyQuiz(
  _completedModuleIds: string[],
  allQuestions: QuizQuestion[],
  mistakesByArea: Record<TopicArea, number>,
  count = 6
): QuizQuestion[] {
  const sorted = [...allQuestions].sort((a, b) => {
    const mA = mistakesByArea[a.topicArea] || 0;
    const mB = mistakesByArea[b.topicArea] || 0;
    return mB - mA;
  });
  return sorted.slice(0, count);
}
