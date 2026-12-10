import type { CapstoneStepData } from '../types';
import { RESUME_EVAL_JD, SAMPLE_RESUMES } from './practiceData';

export type CapstoneStack = '.NET' | 'Java' | 'DevOps' | 'Data';

export interface CapstoneTechCard {
  title: string;
  description: string;
}

export interface CapstoneCandidate {
  id: string;
  candidateLabel: string;
  workAuth: string;
  rateExpectation: string;
  location: string;
  highlight: string;
  verdict: 'strong' | 'trap';
  recruiterNote: string;
}

export interface CapstoneVisaOption {
  id: string;
  label: string;
  isCompliant: boolean;
}

export interface CapstoneRequisition {
  id: string;
  reqCode: string;
  isDemo: boolean;
  stack: CapstoneStack;
  level: 'Beginner Friendly' | 'Mid-Senior' | 'Principal';
  clientName: string;
  title: string;
  location: string;
  workMode: string;
  duration: string;
  billRate: string;
  targetPayRange: string;
  allowedWorkAuth: string;
  jdFull: string;
  step1Prompt: string;
  step2Notes: string;
  primarySkillOptions: string[];
  secondarySkillOptions: string[];
  techCards: CapstoneTechCard[];
  booleanPrompt: string;
  booleanPlaceholder: string;
  candidates: CapstoneCandidate[];
  outreachPrompt: string;
  outreachPlaceholder: string;
  screeningPrompt: string;
  screeningPlaceholder: string;
  visaOptions: CapstoneVisaOption[];
  ratePrompt: string;
  ratePlaceholder: string;
  submissionPlaceholder: string;
  interviewPlaceholder: string;
  feedbackPlaceholder: string;
  followUpPlaceholder: string;
}

export const DEMO_REQ_ID = 'req-001-dotnet-demo';

export const CAPSTONE_REQUISITIONS: CapstoneRequisition[] = [
  {
    id: DEMO_REQ_ID,
    reqCode: 'REQ-001',
    isDemo: true,
    stack: '.NET',
    level: 'Mid-Senior',
    clientName: 'FinHealth Systems (Direct Client — Tier-1 VMS)',
    title: 'Senior .NET Cloud Developer',
    location: 'Plano, TX',
    workMode: 'Hybrid — 3 days onsite, 2 days remote',
    duration: '12+ Months Contract',
    billRate: '$96/hr',
    targetPayRange: '$68/hr W2 or $80/hr C2C',
    allowedWorkAuth: 'USC, Green Card, H-4 EAD, or H-1B (C2C or Transfer)',
    jdFull: `Client: FinHealth Systems (Direct Client — Tier-1 VMS)
Role: Senior .NET Cloud Developer
Location: Plano, TX (Hybrid — 3 days onsite, 2 days remote)
Duration: 12+ Months Contract
Bill Rate: $96/hr (Target Max Pay: $68/hr W2 or $80/hr C2C)
Work Auth: USC, Green Card, H-4 EAD, or H-1B (C2C or Transfer)

Role Summary:
Seeking a Senior .NET Developer to modernize patient billing APIs and cloud microservices.
Mandatory Skills:
- 6+ years C# and .NET Core / .NET 6 or .NET 8
- ASP.NET Core Web API & RESTful microservices
- Entity Framework Core & Microsoft SQL Server (T-SQL optimization)
- Microsoft Azure (App Services or AKS)
Desirable Skills:
- React or Angular frontend experience
- Azure DevOps CI/CD pipelines
- Docker containerization`,
    step1Prompt:
      'Confirm you have reviewed the client details, Hybrid Plano TX requirement, $96/hr bill rate, and allowed tax terms.',
    step2Notes:
      'Notice this is a backend-heavy modern .NET Core / .NET 8 role on Azure—not legacy VB.NET WebForms.',
    primarySkillOptions: ['C#', '.NET Core / .NET 8', 'ASP.NET Core Web API', 'SQL Server', 'Microsoft Azure'],
    secondarySkillOptions: ['React / Angular', 'Azure DevOps CI/CD', 'Docker'],
    techCards: [
      {
        title: 'C# & .NET 8 / ASP.NET Core',
        description:
          'Modern cross-platform Microsoft backend framework used to build high-speed REST Web APIs.',
      },
      {
        title: 'Entity Framework Core & SQL Server',
        description:
          'ORM data layer mapping C# objects to relational SQL Server tables and T-SQL queries.',
      },
      {
        title: 'Microsoft Azure (App Services / AKS)',
        description: 'Cloud hosting platform running containerized or PaaS .NET microservices.',
      },
      {
        title: 'React / Angular + Azure DevOps',
        description: 'Frontend UI frameworks and automated CI/CD build/release pipelines.',
      },
    ],
    booleanPrompt:
      'Write a clean Boolean string targeting C# / .NET Core / Web API, SQL Server, and Azure while excluding Intern/Junior roles.',
    booleanPlaceholder:
      '("C#" OR ".NET Core" OR ".NET 8") AND ("Web API" OR "ASP.NET") AND "SQL Server" AND Azure NOT ("Intern" OR "Junior")',
    candidates: SAMPLE_RESUMES.map((r) => ({
      id: r.id,
      candidateLabel: r.candidateLabel,
      workAuth: r.workAuth,
      rateExpectation: r.rateExpectation,
      location: r.location,
      highlight: r.experience[0] || RESUME_EVAL_JD.title,
      verdict: r.fitVerdict === 'strong' ? 'strong' : 'trap',
      recruiterNote: r.evaluatorNote,
    })),
    outreachPrompt:
      'Draft a concise, high-response outreach email/InMail for your shortlisted candidate (Elena V. or Siddharth N.) mentioning client location, hybrid schedule, duration, and core stack without disclosing confidential client margin.',
    outreachPlaceholder:
      'Hi Elena, I am reaching out regarding a 12-month Senior .NET Cloud Developer contract in Plano, TX (Hybrid 3 days/week)...',
    screeningPrompt:
      'Document your open-ended technical screening questions and notes confirming .NET 8 Web API, Entity Framework, SQL Server tuning, and Azure deployment depth.',
    screeningPlaceholder:
      'Probed recent FinServe Bank microservices project: built .NET 8 Web APIs with EF Core and Azure AKS...',
    visaOptions: [
      {
        id: 'elena_gc_w2',
        label: 'Elena V. — Green Card, unrestricted W2, no sponsorship required',
        isCompliant: true,
      },
      {
        id: 'siddharth_h1b_c2c',
        label: 'Siddharth N. — Valid H-1B I-797A / I-94, C2C via employer MSA',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Client Bill Rate is $96/hr. Confirm the agreed candidate pay rate, tax term, and start availability (e.g., "$66/hr W2, 2 weeks notice").',
    ratePlaceholder: '$66/hr W2 · Available in 2 weeks · Local to Plano TX',
    submissionPlaceholder:
      'Candidate: Elena V. | Location: Frisco, TX | Auth: Green Card | Rate: $66/hr W2 | Availability: 2 weeks | RTR: Confirmed...',
    interviewPlaceholder:
      'Thursday 2:00 PM CST via Teams · Prep call completed covering .NET 8 Web API & Azure AKS',
    feedbackPlaceholder:
      'Candidate felt strong on C#/.NET 8 APIs and SQL optimization; Hiring Manager approved offer!',
    followUpPlaceholder:
      'Verify offer signature, coordinate I-9 & background check, confirm day-1 start Monday 9 AM, and check in Friday of Week 1.',
  },
  {
    id: 'req-002-dotnet-angular',
    reqCode: 'REQ-002',
    isDemo: false,
    stack: '.NET',
    level: 'Mid-Senior',
    clientName: 'NorthStar Logistics (Tier-1 Implementation Partner)',
    title: 'Full-Stack .NET 8 & Angular Developer',
    location: 'Columbus, OH',
    workMode: 'Hybrid — 2 days onsite',
    duration: '9 Months Contract-to-Hire',
    billRate: '$84/hr',
    targetPayRange: '$60/hr W2 ONLY (No C2C)',
    allowedWorkAuth: 'USC, Green Card, or H-4 EAD ONLY (W2 Direct)',
    jdFull: `Client: NorthStar Logistics (Direct Supply Chain Client — W2 Only)
Role: Full-Stack .NET 8 & Angular 17 Developer
Location: Columbus, OH (Hybrid — 2 days onsite)
Duration: 9 Months Contract-to-Hire
Bill Rate: $84/hr (Target Max Pay: $60/hr W2 ONLY — C2C strictly disallowed)
Work Auth: USC, Green Card, or H-4 EAD (Must be eligible for W2 without H-1B transfer)

Mandatory Skills:
- 5+ years C# and ASP.NET Core Web API (.NET 6/.NET 8)
- 3+ years Angular (v15+) with TypeScript & RxJS
- SQL Server stored procedures & REST API integration
Desirable Skills:
- SignalR real-time freight tracking
- Azure Service Bus & Unit Testing (xUnit / Jasmine)`,
    step1Prompt:
      'Verify the strict W2-ONLY contract-to-hire rule, Columbus OH 2-day hybrid schedule, and $60/hr max W2 pay ceiling.',
    step2Notes:
      'Because this client converts contractors to FTE after 9 months without visa sponsorship, C2C and H-1B transfer candidates must be screened out politely upfront.',
    primarySkillOptions: ['C#', '.NET 8 / ASP.NET Core', 'Angular 15+ / TypeScript', 'RxJS', 'SQL Server'],
    secondarySkillOptions: ['SignalR', 'Azure Service Bus', 'xUnit / Jasmine'],
    techCards: [
      {
        title: 'ASP.NET Core Web API (.NET 8)',
        description: 'Serves JSON endpoints, JWT auth, and business validation rules for the Angular SPA.',
      },
      {
        title: 'Angular 17 + TypeScript + RxJS',
        description: 'Enterprise frontend framework using components, reactive forms, and RxJS observables.',
      },
      {
        title: 'SQL Server + Stored Procedures',
        description: 'Handles shipment manifests, warehouse inventory lookups, and indexed joins.',
      },
      {
        title: 'Contract-to-Hire (W2 Only)',
        description: 'Requires unrestricted work authorization (USC, GC, H-4 EAD) with no C2C vendor layers.',
      },
    ],
    booleanPrompt:
      'Build a Boolean string matching C# / .NET Core, Angular, and TypeScript in Ohio while excluding C2C/corp-only profiles.',
    booleanPlaceholder:
      '("C#" OR ".NET Core" OR ".NET 8") AND Angular AND TypeScript AND "SQL Server" NOT (Intern OR "Help Desk")',
    candidates: [
      {
        id: 'req2_priya',
        candidateLabel: 'Priya S. — Full-Stack .NET 8 & Angular 17 Dev (6 yrs)',
        workAuth: 'H-4 EAD (Valid 2027, W2)',
        rateExpectation: '$58/hr W2',
        location: 'Dublin, OH (15 mins from Columbus)',
        highlight:
          'Built freight dispatch portal in .NET 8 Web API, Angular 17, RxJS, and SQL Server stored procedures.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local to Columbus, unrestricted H-4 EAD on W2, within $60/hr max pay.',
      },
      {
        id: 'req2_david',
        candidateLabel: 'David K. — Senior C# & Angular Engineer (7 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$60/hr W2',
        location: 'Columbus, OH',
        highlight:
          'Modernized logistics invoicing with .NET 6 APIs, Angular 16, SignalR live tracking, and Azure Service Bus.',
        verdict: 'strong',
        recruiterNote: 'Strong match: US Citizen open to 9-month contract-to-hire at $60/hr W2.',
      },
      {
        id: 'req2_karthik',
        candidateLabel: 'Karthik M. — Lead .NET & Angular Consultant (9 yrs)',
        workAuth: 'H-1B (Requires C2C via Employer)',
        rateExpectation: '$72/hr C2C',
        location: 'Columbus, OH',
        highlight:
          'Strong .NET 8 and Angular 17 experience, but employer insists on C2C only and client does not sponsor.',
        verdict: 'trap',
        recruiterNote: 'Tax/visa trap: client strictly prohibits C2C and H-1B sponsorship for this W2-to-hire req.',
      },
      {
        id: 'req2_nina',
        candidateLabel: 'Nina L. — Senior Angular Frontend Developer (6 yrs)',
        workAuth: 'Green Card',
        rateExpectation: '$57/hr W2',
        location: 'Westerville, OH',
        highlight:
          'Deep Angular 17 & NgRx expertise consuming Node.js APIs, but has zero C# or .NET Core backend coding.',
        verdict: 'trap',
        recruiterNote: 'Skill mismatch: pure frontend Angular profile lacks mandatory C#/.NET backend ownership.',
      },
    ],
    outreachPrompt:
      'Draft an outreach note to Priya S. or David K. highlighting the Columbus hybrid schedule, .NET 8 + Angular stack, and 9-month conversion path.',
    outreachPlaceholder:
      'Hi Priya, I noticed your .NET 8 and Angular 17 logistics portal work in Ohio and am hiring for a 9-month W2 contract-to-hire role in Columbus...',
    screeningPrompt:
      'Log questions verifying hands-on Angular RxJS state handling alongside .NET 8 Web API ownership and SQL tuning.',
    screeningPlaceholder:
      'Candidate explained how they structured .NET 8 controllers with EF Core and Angular 17 lazy-loaded routes...',
    visaOptions: [
      {
        id: 'priya_h4ead_w2',
        label: 'Priya S. — Valid H-4 EAD (EAD card checked), direct W2 without sponsorship',
        isCompliant: true,
      },
      {
        id: 'david_usc_w2',
        label: 'David K. — US Citizen, Form I-9 eligible on direct W2 & FTE conversion',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Client Bill Rate is $84/hr (W2 Only). Confirm agreed W2 hourly rate (max $60/hr), FTE conversion salary comfort, and notice period.',
    ratePlaceholder: '$58/hr W2 · Comfortable with $120K FTE conversion · 2 weeks notice',
    submissionPlaceholder:
      'Candidate: Priya S. | Location: Dublin, OH | Auth: H-4 EAD (Valid 2027) | Rate: $58/hr W2 | Notice: 2 weeks | RTR: Confirmed',
    interviewPlaceholder:
      'Tuesday 11:00 AM EST Technical Screen (Live C# + Angular coding) · Prepped candidate on SignalR & SQL',
    feedbackPlaceholder:
      'Tech lead praised Angular RxJS & .NET 8 API structure; client requested final manager chat Friday.',
    followUpPlaceholder:
      'Confirm W2 offer acceptance, complete E-Verify/I-9 onboarding, verify Columbus badge pickup, and Week-1 check-in.',
  },
  {
    id: 'req-003-dotnet-maui-blazor',
    reqCode: 'REQ-003',
    isDemo: false,
    stack: '.NET',
    level: 'Mid-Senior',
    clientName: 'CareBridge Health (Direct Healthcare SaaS — E-Verify)',
    title: '.NET MAUI / Blazor Cross-Platform Engineer',
    location: 'Remote (US)',
    workMode: '100% Remote (CST/EST core hours)',
    duration: '12 Months Contract',
    billRate: '$90/hr',
    targetPayRange: '$64/hr W2 or $75/hr C2C',
    allowedWorkAuth: 'USC, GC, OPT STEM EAD (W2 E-Verify), H-4 EAD, H-1B C2C',
    jdFull: `Client: CareBridge Health (Direct Digital Health Platform — E-Verify Employer)
Role: .NET MAUI / Blazor Cross-Platform Engineer
Location: 100% Remote (US — CST/EST overlap)
Duration: 12 Months Contract
Bill Rate: $90/hr (Target Max Pay: $64/hr W2 or $75/hr C2C)
Work Auth: USC, GC, OPT STEM EAD (E-Verify W2 with Form I-983), H-4 EAD, or H-1B C2C

Mandatory Skills:
- 5+ years C# and .NET 6 / .NET 8
- Blazor Server or Blazor WebAssembly UI components
- .NET MAUI or Xamarin.Forms mobile app delivery (iOS/Android)
- REST API consumption & offline SQLite sync
Desirable Skills:
- HIPAA-compliant healthcare mobile apps
- Azure App Center / GitHub Actions mobile builds`,
    step1Prompt:
      'Confirm the 100% Remote US setup, E-Verify status (enabling OPT STEM EAD W2 via Form I-983), and $90/hr bill rate.',
    step2Notes:
      'CareBridge specifically builds cross-platform C# UIs with Blazor + .NET MAUI. Do not confuse React Native or Flutter devs with .NET MAUI.',
    primarySkillOptions: ['C#', '.NET 8', 'Blazor', '.NET MAUI / Xamarin', 'REST APIs / SQLite'],
    secondarySkillOptions: ['HIPAA Compliance', 'GitHub Actions', 'Azure Mobile Services'],
    techCards: [
      {
        title: 'Blazor (Server & WebAssembly)',
        description: 'Lets C# developers build interactive browser UIs without writing heavy JavaScript.',
      },
      {
        title: '.NET MAUI (Multi-platform App UI)',
        description: 'Evolution of Xamarin.Forms for building native iOS, Android, and desktop apps in C#.',
      },
      {
        title: 'Offline SQLite + REST Sync',
        description: 'Stores home-health clinician visit notes offline on tablets before syncing to .NET APIs.',
      },
      {
        title: 'OPT STEM EAD & Form I-983',
        description: 'Requires an E-Verify W2 employer (never C2C/1099) with signed Form I-983 supervision.',
      },
    ],
    booleanPrompt:
      'Write a Boolean search targeting C#, Blazor, and .NET MAUI or Xamarin while avoiding non-.NET mobile frameworks.',
    booleanPlaceholder:
      '("C#" OR ".NET 8" OR ".NET 6") AND Blazor AND ("MAUI" OR "Xamarin") NOT ("Flutter" OR "React Native")',
    candidates: [
      {
        id: 'req3_ananya',
        candidateLabel: 'Ananya R. — .NET & Blazor / MAUI Engineer (4.5 yrs)',
        workAuth: 'OPT STEM EAD (Valid 2027, E-Verify W2)',
        rateExpectation: '$60/hr W2',
        location: 'Remote — Raleigh, NC (EST)',
        highlight:
          'Built patient intake tablet app using .NET MAUI, Blazor Hybrid components, and local SQLite sync.',
        verdict: 'strong',
        recruiterNote: 'Strong match: E-Verify employer supports OPT STEM Form I-983 on direct W2 at $60/hr.',
      },
      {
        id: 'req3_jason',
        candidateLabel: 'Jason B. — Senior C# Mobile & Blazor Developer (8 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$74/hr C2C (Own S-Corp)',
        location: 'Remote — Austin, TX (CST)',
        highlight:
          'Migrated legacy Xamarin.Forms apps to .NET 8 MAUI and built HIPAA-ready Blazor clinician portals.',
        verdict: 'strong',
        recruiterNote: 'Strong match: directly migrated Xamarin to .NET MAUI and fits $75/hr C2C cap.',
      },
      {
        id: 'req3_omar',
        candidateLabel: 'Omar H. — Mobile Developer (6 yrs React Native / Expo)',
        workAuth: 'Green Card',
        rateExpectation: '$62/hr W2',
        location: 'Remote — Chicago, IL',
        highlight:
          'Strong React Native and TypeScript mobile background, only used .NET briefly in university coursework.',
        verdict: 'trap',
        recruiterNote: 'Stack trap: React Native does not transfer to production C# Blazor / .NET MAUI requirements.',
      },
      {
        id: 'req3_tina',
        candidateLabel: 'Tina W. — .NET Blazor Developer (5 yrs)',
        workAuth: 'Expired OPT EAD (No STEM receipt yet)',
        rateExpectation: '$58/hr W2',
        location: 'Remote — Atlanta, GA',
        highlight:
          'Good Blazor skills, but initial 1-year OPT expired last month and STEM extension was never filed.',
        verdict: 'trap',
        recruiterNote: 'Work-auth trap: lapsed OPT EAD without timely pending extension cannot legally work on W2.',
      },
    ],
    outreachPrompt:
      'Write a remote-focused outreach message to Ananya R. or Jason B. noting CareBridge Health, .NET MAUI/Blazor stack, and EST/CST overlap.',
    outreachPlaceholder:
      'Hi Jason, I saw your Xamarin-to-.NET MAUI migration background and have a 12-month 100% remote healthcare build...',
    screeningPrompt:
      'Document screening probes on Blazor component lifecycle, .NET MAUI iOS/Android deployment, and offline SQLite conflict handling.',
    screeningPlaceholder:
      'Verified .NET 8 MAUI + Blazor Hybrid Razor component sharing and HIPAA-safe encrypted SQLite caching...',
    visaOptions: [
      {
        id: 'ananya_opt_stem_w2',
        label: 'Ananya R. — OPT STEM EAD on direct E-Verify W2 with signed Form I-983',
        isCompliant: true,
      },
      {
        id: 'jason_usc_c2c',
        label: 'Jason B. — US Citizen via verified single-entity S-Corp C2C MSA/COI',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Client Bill Rate is $90/hr. Confirm agreed W2 (<= $64/hr) or C2C (<= $75/hr) rate, home-office readiness, and notice period.',
    ratePlaceholder: '$60/hr W2 (OPT STEM E-Verify) · Immediate availability · EST hours',
    submissionPlaceholder:
      'Candidate: Ananya R. | Location: Raleigh, NC (Remote) | Auth: OPT STEM EAD (W2 E-Verify) | Rate: $60/hr W2 | RTR: Confirmed',
    interviewPlaceholder:
      'Wednesday 1:00 PM EST Video Screen with CareBridge Mobile Architect · Reviewed Blazor Hybrid demo',
    feedbackPlaceholder:
      'Architecture team loved her offline SQLite + .NET MAUI troubleshooting answers; offer approved!',
    followUpPlaceholder:
      'Execute Form I-983 employer section, E-Verify I-9, ship Mac/iOS test device, and confirm Day-1 remote kickoff.',
  },
  {
    id: 'req-004-dotnet-architect',
    reqCode: 'REQ-004',
    isDemo: false,
    stack: '.NET',
    level: 'Principal',
    clientName: 'Meridian Capital Markets (Direct Banking Client)',
    title: 'Principal Azure .NET Microservices Architect',
    location: 'Charlotte, NC',
    workMode: 'Onsite — 4 days onsite, no relocation',
    duration: '18 Months Multi-Year Program',
    billRate: '$122/hr',
    targetPayRange: '$86/hr W2 or $98/hr C2C',
    allowedWorkAuth: 'USC, Green Card, or H-1B (C2C / Transfer)',
    jdFull: `Client: Meridian Capital Markets (Direct Investment Banking Client)
Role: Principal Azure .NET Microservices Architect
Location: Charlotte, NC (4 days onsite mandatory — local candidates only)
Duration: 18 Months Contract
Bill Rate: $122/hr (Target Max Pay: $86/hr W2 or $98/hr C2C)
Work Auth: USC, Green Card, or H-1B

Mandatory Skills:
- 10+ years C# / .NET with deep .NET 8 distributed systems architecture
- High-throughput microservices with Azure Kubernetes Service (AKS) & Kafka / Azure Service Bus
- SQL Server high-availability & Redis distributed caching
- System design leadership & FinTech security (OAuth2/OIDC, TLS)
Desirable Skills:
- gRPC service-to-service communication & OpenTelemetry
- Capital markets / trading settlement domain`,
    step1Prompt:
      'Confirm the senior leadership bar (10+ yrs), strict 4-day Charlotte NC onsite policy, and $122/hr bill rate.',
    step2Notes:
      'At Principal level, client hiring managers reject pure CRUD developers—screen for distributed caching, messaging (Kafka/Service Bus), and AKS scaling.',
    primarySkillOptions: [
      'C# / .NET 8 Architecture',
      'Azure AKS',
      'Kafka / Azure Service Bus',
      'SQL Server & Redis',
      'OAuth2 / OIDC Security',
    ],
    secondarySkillOptions: ['gRPC', 'OpenTelemetry', 'Capital Markets Domain'],
    techCards: [
      {
        title: 'Distributed .NET 8 Microservices',
        description: 'Event-driven services decoupled for low-latency financial trade clearing and fault isolation.',
      },
      {
        title: 'Azure AKS + Service Bus / Kafka',
        description: 'Orchestrates auto-scaling containers while guaranteeing ordered event delivery.',
      },
      {
        title: 'SQL Server Always-On + Redis',
        description: 'Pairs ACID ledger persistence with sub-millisecond in-memory distributed caching.',
      },
      {
        title: 'Onsite Margin & Local Radius Check',
        description: 'Strict 4-day Charlotte onsite rule—always confirm commute radius before submittal.',
      },
    ],
    booleanPrompt:
      'Write a Boolean search for Principal .NET Architects with Azure AKS, Kafka or Service Bus, and Redis near Charlotte.',
    booleanPlaceholder:
      '("Principal" OR "Architect") AND ("C#" OR ".NET") AND ("AKS" OR "Kubernetes") AND ("Kafka" OR "Service Bus") AND Redis',
    candidates: [
      {
        id: 'req4_vikram',
        candidateLabel: 'Vikram D. — Principal .NET & Azure Architect (12 yrs)',
        workAuth: 'H-1B (C2C via Employer)',
        rateExpectation: '$95/hr C2C',
        location: 'Ballantyne, Charlotte, NC',
        highlight:
          'Architected .NET 8 trade settlement microservices on Azure AKS, Kafka, Redis, and SQL Server for FinTech bank.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local Charlotte banking architect at $95/hr C2C under $98/hr target cap.',
      },
      {
        id: 'req4_rachel',
        candidateLabel: 'Rachel M. — Lead .NET Distributed Systems Architect (11 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$85/hr W2',
        location: 'Charlotte, NC',
        highlight:
          'Led cloud migration to .NET 8 microservices, gRPC, Azure Service Bus, and OIDC zero-trust security.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local USC principal architect at $85/hr W2.',
      },
      {
        id: 'req4_suresh',
        candidateLabel: 'Suresh P. — Enterprise .NET Cloud Architect (13 yrs)',
        workAuth: 'Green Card',
        rateExpectation: '$112/hr C2C',
        location: 'Dallas, TX (Remote only)',
        highlight:
          'Impressive Azure AKS background, but insists on 100% remote and $112/hr C2C (negative margin vs $122 bill).',
        verdict: 'trap',
        recruiterNote: 'Location + margin trap: refuses 4-day Charlotte onsite and rate leaves almost zero margin.',
      },
      {
        id: 'req4_kevin',
        candidateLabel: 'Kevin O. — Mid-Level .NET Web Developer (4 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$62/hr W2',
        location: 'Charlotte, NC',
        highlight:
          'Clean MVC/SQL CRUD experience, but zero Kubernetes, Kafka, Redis, or enterprise architecture design experience.',
        verdict: 'trap',
        recruiterNote: 'Seniority trap: lacks the 10+ year distributed systems depth required by Meridian Capital.',
      },
    ],
    outreachPrompt:
      'Draft an executive-tone InMail to Vikram D. or Rachel M. emphasizing Uptown Charlotte 4-day hybrid/onsite, 18-month program stability, and principal architecture ownership.',
    outreachPlaceholder:
      'Hi Vikram, our Uptown Charlotte banking partner is launching an 18-month .NET 8 + Azure AKS architecture modernization...',
    screeningPrompt:
      'Document architectural probing questions on Kafka/Service Bus idempotency, Redis cache invalidation, and AKS scaling.',
    screeningPlaceholder:
      'Candidate walked through outbox pattern in .NET 8 + SQL Server with Kafka idempotent consumers and Redis cluster...',
    visaOptions: [
      {
        id: 'vikram_h1b_c2c',
        label: 'Vikram D. — Valid H-1B I-797A/I-94, direct C2C through verified vendor MSA',
        isCompliant: true,
      },
      {
        id: 'rachel_usc_w2',
        label: 'Rachel M. — US Citizen, direct W2 with banking background clearance ready',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $122/hr. Confirm pay rate (max $86 W2 / $98 C2C), 4-day Uptown Charlotte commute, and notice period.',
    ratePlaceholder: '$95/hr C2C · Ballantyne commute confirmed (4 days onsite) · 2 weeks notice',
    submissionPlaceholder:
      'Candidate: Vikram D. | Location: Charlotte, NC | Auth: H-1B C2C | Rate: $95/hr C2C | Onsite 4d Confirmed | RTR: Signed',
    interviewPlaceholder:
      'Friday 10:00 AM EST Panel System Design (Whiteboard .NET 8 + AKS) · Prepped on FinTech security',
    feedbackPlaceholder:
      'VP of Engineering approved architecture depth and banking experience; proceeding to background check.',
    followUpPlaceholder:
      'Complete financial-services FINRA/criminal background check, badge onboarding in Charlotte, and Week-1 check-in.',
  },
  {
    id: 'req-005-dotnet-migration',
    reqCode: 'REQ-005',
    isDemo: false,
    stack: '.NET',
    level: 'Mid-Senior',
    clientName: 'TriState Property Insurance (Regional Enterprise)',
    title: '.NET Framework 4.8 to .NET 8 Migration Engineer',
    location: 'Hartford, CT',
    workMode: 'Hybrid — 3 days onsite',
    duration: '12 Months Contract',
    billRate: '$88/hr',
    targetPayRange: '$62/hr W2 or $72/hr 1099 (Independent Contractor)',
    allowedWorkAuth: 'USC, Green Card, or TN Visa (W2 / Qualified 1099 Business)',
    jdFull: `Client: TriState Property Insurance
Role: .NET Framework 4.8 to .NET 8 Migration Engineer
Location: Hartford, CT (Hybrid — 3 days onsite)
Duration: 12 Months Contract
Bill Rate: $88/hr (Target Max Pay: $62/hr W2 or $72/hr verified 1099)
Work Auth: USC, Green Card, or TN Visa (No C2C agencies on this direct contract)

Mandatory Skills:
- 6+ years C# across both legacy .NET Framework 4.7/4.8 and modern .NET 6/8
- Migrating WCF / ASMX SOAP services to ASP.NET Core REST or gRPC
- Deep SQL Server (SSIS / T-SQL refactoring)
Desirable Skills:
- Insurance claims / policy administration domain
- YARP reverse proxy (Strangler Fig incremental migration)`,
    step1Prompt:
      'Confirm the legacy-to-modern migration scope (.NET Framework 4.8 + WCF -> .NET 8) and W2 / TN / 1099 engagement rules.',
    step2Notes:
      'Many newer developers only know .NET 8 and hate legacy WCF/4.8; conversely, legacy-only devs never migrated to .NET Core. You need BOTH.',
    primarySkillOptions: [
      'C# (.NET 4.8 & .NET 8)',
      'WCF to REST / gRPC Migration',
      'ASP.NET Core',
      'SQL Server / T-SQL',
    ],
    secondarySkillOptions: ['YARP Strangler Pattern', 'SSIS', 'Insurance Claims Domain'],
    techCards: [
      {
        title: '.NET Framework 4.8 (Windows Legacy)',
        description: 'Older Windows-bound .NET stack running IIS, Web.config, and WCF SOAP services.',
      },
      {
        title: 'WCF -> ASP.NET Core / gRPC',
        description: 'Replaces heavyweight SOAP XML bindings with cross-platform .NET 8 REST or gRPC.',
      },
      {
        title: 'YARP Strangler Fig Migration',
        description: 'Routes traffic incrementally from legacy 4.8 endpoints to new .NET 8 microservices.',
      },
      {
        title: 'TN Visa & 1099 IRS Compliance',
        description: 'TN allows Canadian/Mexican professionals on W2; true 1099 requires independent business proof.',
      },
    ],
    booleanPrompt:
      'Write a Boolean search finding candidates with BOTH .NET Framework / WCF AND .NET Core / .NET 6 or .NET 8.',
    booleanPlaceholder:
      '("C#" AND ("WCF" OR ".NET 4.8" OR ".NET Framework") AND (".NET Core" OR ".NET 6" OR ".NET 8") AND "SQL Server")',
    candidates: [
      {
        id: 'req5_carlos',
        candidateLabel: 'Carlos G. — .NET Migration Specialist (7 yrs)',
        workAuth: 'TN Visa (Mexican Citizen — Computer Systems Analyst)',
        rateExpectation: '$61/hr W2',
        location: 'Relocating to Hartford, CT (Confirmed onsite)',
        highlight:
          'Migrated 14 WCF insurance claims services from .NET Framework 4.8 to .NET 8 REST + YARP proxy.',
        verdict: 'strong',
        recruiterNote: 'Strong match: exact 4.8-to-.NET 8 + WCF migration skill, TN eligible for W2 at $61/hr.',
      },
      {
        id: 'req5_hannah',
        candidateLabel: 'Hannah W. — Senior .NET & SQL Engineer (8 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$70/hr 1099 (Registered Independent LLC)',
        location: 'Glastonbury, CT',
        highlight:
          'Refactored legacy ASP.NET 4.8 / SSIS insurance billing into containerized .NET 8 Web APIs.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local CT USC with registered LLC meeting independent 1099 rules under $72/hr.',
      },
      {
        id: 'req5_leo',
        candidateLabel: 'Leo F. — .NET 8 Microservices Developer (3 yrs)',
        workAuth: 'Green Card',
        rateExpectation: '$60/hr W2',
        location: 'Hartford, CT',
        highlight:
          'Only built greenfield .NET 7/8 apps; has never touched .NET Framework 4.8, WebForms, or WCF.',
        verdict: 'trap',
        recruiterNote: 'Migration trap: candidate cannot read or refactor legacy .NET 4.8 / WCF codebases.',
      },
      {
        id: 'req5_sam',
        candidateLabel: 'Sam V. — Legacy ASP.NET 4.5 Maintainer (10 yrs)',
        workAuth: 'OPT EAD',
        rateExpectation: '$68/hr 1099 (No LLC / Casual Freelancer)',
        location: 'Hartford, CT',
        highlight:
          'Remained on .NET 4.5 for 10 years (no .NET Core/.NET 8) and requests casual 1099 on OPT without E-Verify.',
        verdict: 'trap',
        recruiterNote: 'Double trap: lacks modern .NET 8 skill and OPT cannot be misclassified as casual 1099.',
      },
    ],
    outreachPrompt:
      'Draft an outreach note to Carlos G. or Hannah W. highlighting the Hartford .NET 4.8-to-.NET 8 modernization mission.',
    outreachPlaceholder:
      'Hi Hannah, TriState Insurance in Hartford is migrating core .NET 4.8 WCF claims services to .NET 8 and needs an experienced migration engineer...',
    screeningPrompt:
      'Note questions checking how they migrated WCF contracts, Web.config settings, and Entity Framework 6 queries to .NET 8.',
    screeningPlaceholder:
      'Discussed Strangler Fig rollout using YARP and migrating EF6 EDMX models to EF Core 8...',
    visaOptions: [
      {
        id: 'carlos_tn_w2',
        label: 'Carlos G. — TN Visa (USMCA Computer Systems Analyst) on direct W2 petition',
        isCompliant: true,
      },
      {
        id: 'hannah_usc_1099',
        label: 'Hannah W. — US Citizen with verified independent LLC/EIN & GL insurance on 1099',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $88/hr. Confirm W2 ($62 max) or verified independent 1099 ($72 max) and Hartford 3-day onsite availability.',
    ratePlaceholder: '$61/hr W2 (TN support letter) · 2 weeks start · Hartford 3d onsite ok',
    submissionPlaceholder:
      'Candidate: Carlos G. | Location: Hartford, CT | Auth: TN Visa (W2) | Rate: $61/hr W2 | 4.8->8 Migration | RTR: Signed',
    interviewPlaceholder:
      'Monday 3:00 PM EST Technical Screen on WCF-to-.NET 8 migration & SQL refactoring',
    feedbackPlaceholder:
      'Hiring manager impressed with YARP incremental rollout strategy; offer extended.',
    followUpPlaceholder:
      'Coordinate TN border/petition support letter, I-9 upon entry, Hartford badge, and Week-1 onboarding check-in.',
  },
  {
    id: 'req-006-dotnet-junior',
    reqCode: 'REQ-006',
    isDemo: false,
    stack: '.NET',
    level: 'Beginner Friendly',
    clientName: 'RetailPulse Commerce (Direct E-Commerce Client)',
    title: 'Junior / Mid C# .NET Backend & SQL Developer',
    location: 'Austin, TX',
    workMode: 'Onsite — 3 days onsite',
    duration: '6 Months Contract-to-Hire',
    billRate: '$68/hr',
    targetPayRange: '$48/hr W2 Only',
    allowedWorkAuth: 'USC, Green Card, H-4 EAD, or Initial OPT EAD (W2)',
    jdFull: `Client: RetailPulse Commerce (Direct Retail SaaS — E-Verify Registered)
Role: Junior / Mid C# .NET Backend & SQL Developer (2–4 years)
Location: Austin, TX (3 days onsite)
Duration: 6 Months Contract-to-Hire
Bill Rate: $68/hr (Target Max Pay: $48/hr W2 Only — No C2C)
Work Auth: USC, Green Card, H-4 EAD, or Initial OPT EAD (W2 Only)

Mandatory Skills:
- 2–4 years C# and .NET 6 / .NET 8 Web API
- REST APIs, JSON, and Unit Testing (xUnit or NUnit)
- SQL Server queries & Entity Framework Core
Desirable Skills:
- Git / GitHub pull request workflows
- E-commerce cart or order inventory APIs`,
    step1Prompt:
      'Ideal beginner recruiter warm-up req: 2–4 years .NET experience, Austin TX, $68/hr Bill Rate, and $48/hr max W2 pay.',
    step2Notes:
      'Junior/Mid roles have tight margins and attract unqualified or visa-ineligible applicants—verify authentic 2+ years .NET coding and valid W2 work authorization.',
    primarySkillOptions: ['C#', '.NET 6 / .NET 8 Web API', 'SQL Server', 'Entity Framework Core', 'Unit Testing'],
    secondarySkillOptions: ['Git / GitHub', 'E-commerce Order APIs', 'Docker Basics'],
    techCards: [
      {
        title: 'REST APIs in ASP.NET Core',
        description: 'Handles product catalog, shopping cart, and order checkout endpoints cleanly.',
      },
      {
        title: 'Entity Framework Core + SQL',
        description: 'Connects C# service classes to SQL Server inventory tables without raw SQL injection.',
      },
      {
        title: 'xUnit / NUnit Automated Tests',
        description: 'Ensures checkout pricing and discount rules do not break during releases.',
      },
      {
        title: 'Junior Margin Math ($68 Bill / $48 W2)',
        description: 'With ~18% W2 burden ($8.64), $48 W2 costs $56.64 leaving ~$11.36/hr healthy net margin.',
      },
    ],
    booleanPrompt:
      'Write a Boolean search for a 2–4 year C# / .NET Web API & SQL Server developer in Austin while filtering out Senior/Principal architects.',
    booleanPlaceholder:
      '("C#" AND (".NET 6" OR ".NET 8" OR ".NET Core") AND "Web API" AND "SQL Server") NOT ("Architect" OR "Principal" OR "Director")',
    candidates: [
      {
        id: 'req6_maya',
        candidateLabel: 'Maya K. — Junior/Mid .NET Backend Developer (3 yrs)',
        workAuth: 'H-4 EAD (Valid 2028, W2)',
        rateExpectation: '$46/hr W2',
        location: 'Round Rock / Austin, TX',
        highlight:
          'Built inventory REST APIs in C# .NET 8, EF Core, SQL Server, and xUnit tests for retail SaaS.',
        verdict: 'strong',
        recruiterNote: 'Strong match: right experience band (3 yrs), local Austin, H-4 EAD on W2 at $46/hr.',
      },
      {
        id: 'req6_trevor',
        candidateLabel: 'Trevor S. — C# .NET & SQL Developer (2.5 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$48/hr W2',
        location: 'Austin, TX',
        highlight:
          'Worked on order-tracking APIs in ASP.NET Core, SQL Server views, and GitHub Actions CI.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local Austin US Citizen open to 6-month contract-to-hire at $48/hr W2.',
      },
      {
        id: 'req6_aravind',
        candidateLabel: 'Aravind J. — Principal Enterprise Architect (14 yrs)',
        workAuth: 'H-1B',
        rateExpectation: '$85/hr C2C',
        location: 'Austin, TX',
        highlight:
          '14-year architect asking $85/hr C2C for a $48/hr W2 junior/mid opening.',
        verdict: 'trap',
        recruiterNote: 'Rate & level trap: way over $68/hr bill rate and C2C is disallowed.',
      },
      {
        id: 'req6_rohit',
        candidateLabel: 'Rohit N. — Recent Bootcamp Grad (0.5 yrs)',
        workAuth: 'B1/B2 Visitor Visa ("Can work on cash")',
        rateExpectation: '$40/hr Cash',
        location: 'Austin, TX',
        highlight:
          'Claims he can work on a B1/B2 visitor visa until finding sponsorship.',
        verdict: 'trap',
        recruiterNote: 'Strict compliance red flag: B1/B2 NEVER permits US employment; reject politely immediately.',
      },
    ],
    outreachPrompt:
      'Write a friendly beginner-recruiter outreach note to Maya K. or Trevor S. pitching the Austin hybrid retail C#/.NET role.',
    outreachPlaceholder:
      'Hi Maya, I am hiring for a 6-month contract-to-hire C# .NET 8 & SQL Backend Developer in Austin (3 days hybrid)...',
    screeningPrompt:
      'Record open-ended screening questions asking how they tested their .NET Web APIs and optimized SQL queries.',
    screeningPlaceholder:
      'Maya walked through her EF Core cart API, Swagger testing, and xUnit integration suite...',
    visaOptions: [
      {
        id: 'maya_h4ead_w2',
        label: 'Maya K. — Valid H-4 EAD on direct W2 (No employer sponsorship required)',
        isCompliant: true,
      },
      {
        id: 'trevor_usc_w2',
        label: 'Trevor S. — US Citizen eligible for Form I-9 / E-Verify direct W2 & FTE conversion',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $68/hr. Confirm W2 pay rate (<= $48/hr), Austin 3-day onsite commute, and start notice.',
    ratePlaceholder: '$46/hr W2 · Immediate start · Round Rock to North Austin commute 20 mins',
    submissionPlaceholder:
      'Candidate: Maya K. | Location: Austin, TX | Auth: H-4 EAD | Rate: $46/hr W2 | Notice: Immediate | RTR: Signed',
    interviewPlaceholder:
      'Thursday 10:30 AM CST Live Coding Screen (.NET 8 API + SQL JOINs) · Prepped Maya on REST status codes',
    feedbackPlaceholder:
      'Hiring manager liked clean C# coding test and SQL fundamentals; extended 6-mo CTH offer!',
    followUpPlaceholder:
      'Confirm offer acceptance, run E-Verify & I-9, confirm Monday 9 AM Austin office onboarding, Week-1 check-in.',
  },
  {
    id: 'req-007-java-spring-kafka',
    reqCode: 'REQ-007',
    isDemo: false,
    stack: 'Java',
    level: 'Mid-Senior',
    clientName: 'Apex Payments Corp (Tier-1 FinTech VMS)',
    title: 'Senior Java 17 Spring Boot & Kafka Engineer',
    location: 'Jersey City, NJ',
    workMode: 'Hybrid — 3 days onsite',
    duration: '12 Months Contract',
    billRate: '$102/hr',
    targetPayRange: '$72/hr W2 or $84/hr C2C',
    allowedWorkAuth: 'USC, Green Card, H-4 EAD, or H-1B (C2C / Transfer)',
    jdFull: `Client: Apex Payments Corp (Tier-1 FinTech Payments Platform)
Role: Senior Java 17 Spring Boot & Kafka Microservices Engineer
Location: Jersey City, NJ (Hybrid — 3 days onsite)
Duration: 12 Months Contract
Bill Rate: $102/hr (Target Max Pay: $72/hr W2 or $84/hr C2C)
Work Auth: USC, Green Card, H-4 EAD, or H-1B

Mandatory Skills:
- 7+ years Core Java (Java 11 / Java 17)
- Spring Boot, Spring Cloud & RESTful microservices
- Apache Kafka event-driven producers/consumers
- PostgreSQL or Oracle SQL + Docker / Kubernetes
Desirable Skills:
- PCI-DSS / FinTech payment ledger processing
- Redis & CI/CD (Jenkins / GitLab CI)`,
    step1Prompt:
      'Switch stacks to Enterprise Java: verify Apex Payments FinTech domain, Jersey City 3-day hybrid, and $102/hr bill rate.',
    step2Notes:
      'Do not match old Struts/JSP/Swing Java developers to modern Spring Boot + Kafka FinTech microservices roles.',
    primarySkillOptions: ['Java 11 / 17', 'Spring Boot', 'Apache Kafka', 'PostgreSQL / Oracle', 'Docker / Kubernetes'],
    secondarySkillOptions: ['PCI-DSS Payments', 'Redis', 'Jenkins / GitLab CI'],
    techCards: [
      {
        title: 'Java 17 & Spring Boot 3',
        description: 'Industry-standard enterprise JVM stack for high-reliability financial microservices.',
      },
      {
        title: 'Apache Kafka Streaming',
        description: 'Distributed event log processing thousands of payment authorizations per second.',
      },
      {
        title: 'PostgreSQL / Oracle + Docker',
        description: 'Transactional ACID database paired with containerized cloud deployments.',
      },
      {
        title: 'C2C & Day-1 CPT Risk Awareness',
        description: 'Verify authentic employer MSA/W-2 vs questionable overlapping CPT/dual-employment flags.',
      },
    ],
    booleanPrompt:
      'Write a Java Boolean string requiring Java 11/17, Spring Boot, and Kafka while excluding QA/SDET testers.',
    booleanPlaceholder:
      '(Java OR "Java 17" OR "Java 11") AND "Spring Boot" AND Kafka AND (PostgreSQL OR Oracle) NOT ("QA" OR "SDET" OR "Selenium")',
    candidates: [
      {
        id: 'req7_rohan',
        candidateLabel: 'Rohan B. — Senior Java Spring Boot & Kafka Dev (8 yrs)',
        workAuth: 'H-1B (Valid I-797A 2028, C2C)',
        rateExpectation: '$82/hr C2C',
        location: 'Hoboken, NJ (10 mins to Jersey City)',
        highlight:
          'Built real-time ACH payment microservices in Java 17, Spring Boot, Apache Kafka, and PostgreSQL.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local NJ FinTech Java/Kafka engineer under $84/hr C2C cap.',
      },
      {
        id: 'req7_claire',
        candidateLabel: 'Claire T. — Staff Java Backend Engineer (9 yrs)',
        workAuth: 'Green Card',
        rateExpectation: '$72/hr W2',
        location: 'Brooklyn, NY (PATH train commute)',
        highlight:
          'Led Spring Boot 3 and Kafka ledger reconciliation services deployed on Kubernetes.',
        verdict: 'strong',
        recruiterNote: 'Strong match: Green Card on W2 at $72/hr with PATH train access to Jersey City.',
      },
      {
        id: 'req7_devon',
        candidateLabel: 'Devon C. — Legacy Java Swing / JSP Maintainer (8 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$70/hr W2',
        location: 'Newark, NJ',
        highlight:
          'Maintained Java 8 desktop Swing apps and monolith Struts JSP pages; zero Spring Boot or Kafka experience.',
        verdict: 'trap',
        recruiterNote: 'Stack trap: legacy Java Swing/JSP does not qualify for Spring Boot + Kafka microservices.',
      },
      {
        id: 'req7_kiran',
        candidateLabel: 'Kiran A. — Java Developer (Claims overlapping FT + Day-1 CPT)',
        workAuth: 'F-1 Day-1 CPT (Requests undisclosed concurrent billing)',
        rateExpectation: '$78/hr C2C',
        location: 'Edison, NJ',
        highlight:
          'Resumé shows concurrent full-time client contracts and Day-1 CPT authorization inconsistencies.',
        verdict: 'trap',
        recruiterNote: 'Compliance trap: overlapping contracts / unauthorized CPT patterns fail Tier-1 banking audits.',
      },
    ],
    outreachPrompt:
      'Write a FinTech-focused outreach email to Rohan B. or Claire T. highlighting Apex Payments, Java 17 + Kafka, and Jersey City hybrid.',
    outreachPlaceholder:
      'Hi Rohan, Apex Payments in Jersey City is expanding its real-time Java 17 + Spring Boot + Kafka ledger platform...',
    screeningPrompt:
      'Log screening probes on Kafka partition/consumer-group scaling, Spring Boot transactions, and FinTech idempotency.',
    screeningPlaceholder:
      'Probed Kafka dead-letter queues, consumer offset commits, and @Transactional isolation in Spring Boot...',
    visaOptions: [
      {
        id: 'rohan_h1b_c2c',
        label: 'Rohan B. — Valid H-1B I-797A/I-94, clean employer C2C MSA + COI',
        isCompliant: true,
      },
      {
        id: 'claire_gc_w2',
        label: 'Claire T. — Permanent Resident (Green Card), direct W2',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $102/hr. Confirm W2 ($72 max) or C2C ($84 max), Jersey City 3-day onsite, and notice period.',
    ratePlaceholder: '$82/hr C2C · Hoboken to Jersey City 10-min commute · 2 weeks notice',
    submissionPlaceholder:
      'Candidate: Rohan B. | Location: Hoboken, NJ | Auth: H-1B C2C | Rate: $82/hr C2C | Java 17/Kafka FinTech | RTR: Signed',
    interviewPlaceholder:
      'Tuesday 2:00 PM EST Coding + Kafka System Design with Apex Payments Lead',
    feedbackPlaceholder:
      'Panel praised Kafka throughput tuning & payment idempotency design; moving to offer.',
    followUpPlaceholder:
      'Verify vendor MSA/COI & financial background check, confirm Jersey City start date, Week-1 check-in.',
  },
  {
    id: 'req-008-devops-aws-k8s',
    reqCode: 'REQ-008',
    isDemo: false,
    stack: 'DevOps',
    level: 'Mid-Senior',
    clientName: 'NovaGrid Energy Systems (Critical Infrastructure)',
    title: 'Cloud DevOps & Kubernetes (AWS / Terraform) Engineer',
    location: 'Houston, TX',
    workMode: 'Hybrid — 3 days onsite',
    duration: '12 Months Contract',
    billRate: '$108/hr',
    targetPayRange: '$76/hr W2 or $88/hr C2C',
    allowedWorkAuth: 'US Citizen or Green Card ONLY (NERC Energy Compliance)',
    jdFull: `Client: NovaGrid Energy Systems (US Energy Grid Partner — Compliance Restricted)
Role: Senior Cloud DevOps & Kubernetes (AWS / Terraform) Engineer
Location: Houston, TX (Hybrid — 3 days onsite)
Duration: 12 Months Contract
Bill Rate: $108/hr (Target Max Pay: $76/hr W2 or $88/hr C2C)
Work Auth: US Citizen or Green Card ONLY (NERC CIP compliance requires USC/GC — no visas)

Mandatory Skills:
- 6+ years AWS cloud infrastructure (EC2, VPC, IAM, EKS)
- Terraform Infrastructure-as-Code (modules, remote state)
- Kubernetes (EKS) & Helm charts in production
- CI/CD pipelines (GitHub Actions / Jenkins / ArgoCD)
Desirable Skills:
- Prometheus / Grafana observability
- Python or Bash automation`,
    step1Prompt:
      'Verify the strict US Citizen / Green Card ONLY NERC compliance gate, Houston TX 3-day hybrid, and $108/hr bill rate.',
    step2Notes:
      'Infrastructure/DevOps roles test Infrastructure-as-Code (Terraform) and Kubernetes orchestration—not manual click-ops UI server admin.',
    primarySkillOptions: ['AWS (EKS / VPC / IAM)', 'Terraform IaC', 'Kubernetes / Helm', 'CI/CD (GitHub Actions / ArgoCD)'],
    secondarySkillOptions: ['Prometheus / Grafana', 'Python / Bash', 'NERC Security Hardening'],
    techCards: [
      {
        title: 'Terraform Infrastructure-as-Code',
        description: 'Defines repeatable AWS VPCs, IAM roles, and EKS clusters in version-controlled HCL.',
      },
      {
        title: 'AWS EKS & Kubernetes + Helm',
        description: 'Automates container scheduling, zero-downtime rolling updates, and auto-scaling.',
      },
      {
        title: 'GitOps CI/CD (ArgoCD / Actions)',
        description: 'Continuously tests, scans, and deploys container images safely into production.',
      },
      {
        title: 'USC / GC Compliance Gate',
        description: 'Energy/Fed/Defense rules legally restrict access to US Citizens or Green Card holders.',
      },
    ],
    booleanPrompt:
      'Create a DevOps Boolean string pairing AWS, Kubernetes/EKS, and Terraform in Houston.',
    booleanPlaceholder:
      '(DevOps OR SRE OR "Cloud Engineer") AND AWS AND ("Kubernetes" OR EKS) AND Terraform AND ("CI/CD" OR ArgoCD OR Jenkins)',
    candidates: [
      {
        id: 'req8_brandon',
        candidateLabel: 'Brandon P. — Senior AWS DevOps & EKS Engineer (7 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$75/hr W2',
        location: 'Katy / Houston, TX',
        highlight:
          'Automated multi-account AWS EKS clusters using Terraform modules, Helm, ArgoCD, and Prometheus.',
        verdict: 'strong',
        recruiterNote: 'Strong match: US Citizen satisfying NERC compliance, deep Terraform + EKS, $75/hr W2.',
      },
      {
        id: 'req8_meera',
        candidateLabel: 'Meera N. — Cloud Platform & Terraform Architect (8 yrs)',
        workAuth: 'Green Card',
        rateExpectation: '$86/hr C2C',
        location: 'Sugar Land / Houston, TX',
        highlight:
          'Led Kubernetes + Terraform IaC migrations across regulated utilities on AWS with GitHub Actions.',
        verdict: 'strong',
        recruiterNote: 'Strong match: Green Card meets NERC compliance and $86/hr C2C fits below $88/hr cap.',
      },
      {
        id: 'req8_deepak',
        candidateLabel: 'Deepak S. — Senior AWS Kubernetes Engineer (8 yrs)',
        workAuth: 'H-1B (C2C)',
        rateExpectation: '$85/hr C2C',
        location: 'Houston, TX',
        highlight:
          'Strong EKS and Terraform skills, but holds H-1B visa which fails NovaGrid NERC USC/GC mandate.',
        verdict: 'trap',
        recruiterNote: 'Compliance trap: never submit H-1B/OPT to a USC/GC-only critical infrastructure req.',
      },
      {
        id: 'req8_gary',
        candidateLabel: 'Gary T. — On-Prem Windows / VMware SysAdmin (9 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$65/hr W2',
        location: 'Houston, TX',
        highlight:
          'Managed Active Directory and VMware ESXi manually; no Terraform, AWS EKS, or CI/CD automation.',
        verdict: 'trap',
        recruiterNote: 'Skill mismatch: traditional manual SysAdmin lacks IaC (Terraform) & Kubernetes.',
      },
    ],
    outreachPrompt:
      'Write a concise outreach note to Brandon P. or Meera N. covering AWS EKS, Terraform, Houston Energy Corridor hybrid, and compliance clearance.',
    outreachPlaceholder:
      'Hi Brandon, NovaGrid Energy in Houston is hiring a Senior AWS DevOps Engineer focused on Terraform + EKS...',
    screeningPrompt:
      'Log questions verifying Terraform state locking, EKS IAM IRSA security, and GitOps rollback procedures.',
    screeningPlaceholder:
      'Verified remote S3/DynamoDB Terraform state locking, Helm chart upgrades, and ArgoCD canary rollbacks...',
    visaOptions: [
      {
        id: 'brandon_usc_w2',
        label: 'Brandon P. — US Citizen (NERC CIP verified), direct W2',
        isCompliant: true,
      },
      {
        id: 'meera_gc_c2c',
        label: 'Meera N. — Permanent Resident (Green Card, NERC eligible), verified C2C',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $108/hr. Confirm W2 ($76 max) or C2C ($88 max), Houston 3-day commute, and notice period.',
    ratePlaceholder: '$75/hr W2 · US Citizen · 2 weeks notice · Houston Energy Corridor',
    submissionPlaceholder:
      'Candidate: Brandon P. | Location: Houston, TX | Auth: US Citizen (NERC ok) | Rate: $75/hr W2 | Terraform/EKS | RTR: Signed',
    interviewPlaceholder:
      'Wednesday 11:30 AM CST Live Troubleshooting (Terraform + EKS networking) with NovaGrid Cloud Lead',
    feedbackPlaceholder:
      'Cloud Director loved Terraform modular structure and IAM least-privilege answers; offer approved!',
    followUpPlaceholder:
      'Complete NERC CIP background clearance, I-9, Houston badge activation, and Week-1 check-in.',
  },
  {
    id: 'req-009-data-snowflake-azure',
    reqCode: 'REQ-009',
    isDemo: false,
    stack: 'Data',
    level: 'Mid-Senior',
    clientName: 'VeloHealth Analytics (Remote Healthcare Analytics)',
    title: 'Senior Snowflake & Azure Data Engineer',
    location: 'Remote (US)',
    workMode: '100% Remote (CST core hours)',
    duration: '12 Months Contract',
    billRate: '$98/hr',
    targetPayRange: '$68/hr W2 or $80/hr C2C',
    allowedWorkAuth: 'USC, Green Card, H-4 EAD, or H-1B C2C',
    jdFull: `Client: VeloHealth Analytics (Healthcare Population Health SaaS)
Role: Senior Snowflake & Azure Data Engineer (PySpark / dbt)
Location: 100% Remote (US)
Duration: 12 Months Contract
Bill Rate: $98/hr (Target Max Pay: $68/hr W2 or $80/hr C2C)
Work Auth: USC, Green Card, H-4 EAD, or H-1B C2C

Mandatory Skills:
- 6+ years Data Engineering with Snowflake cloud data warehouse
- Python & PySpark ETL pipelines
- dbt (Data Build Tool) transformations & SQL performance tuning
- Azure Data Factory (ADF) or Databricks ingestion
Desirable Skills:
- HIPAA / HL7 / FHIR healthcare claims data
- Airflow orchestration`,
    step1Prompt:
      'Confirm the Remote Data Engineering scope (Snowflake + PySpark + dbt + Azure Data Factory) and $98/hr bill rate.',
    step2Notes:
      'Separate true code-first Data Engineers (Python/PySpark/Snowflake/dbt) from BI Dashboard Analysts (Power BI/Tableau drag-and-drop only).',
    primarySkillOptions: ['Snowflake', 'Python / PySpark', 'dbt', 'Azure Data Factory', 'Advanced SQL'],
    secondarySkillOptions: ['HIPAA / Claims Data', 'Apache Airflow', 'CI/CD for dbt'],
    techCards: [
      {
        title: 'Snowflake Cloud Data Warehouse',
        description: 'Separates compute warehouses from storage for fast analytical SQL at petabyte scale.',
      },
      {
        title: 'PySpark & Azure Data Factory',
        description: 'Ingests and cleans massive raw healthcare claims files before warehouse loading.',
      },
      {
        title: 'dbt (Data Build Tool)',
        description: 'Software-engineered SQL transformation layer with version control and data quality tests.',
      },
      {
        title: 'Data Engineer vs. BI Analyst',
        description: 'BI Analysts visualize clean tables; Data Engineers build the automated Python/Spark pipelines.',
      },
    ],
    booleanPrompt:
      'Write a Boolean search targeting Snowflake, PySpark, and dbt Data Engineers while excluding pure Tableau/Power BI report writers.',
    booleanPlaceholder:
      '("Data Engineer" AND Snowflake AND (PySpark OR Spark) AND Python AND (dbt OR "Azure Data Factory")) NOT ("Power BI Developer")',
    candidates: [
      {
        id: 'req9_neha',
        candidateLabel: 'Neha G. — Senior Snowflake & dbt Data Engineer (7 yrs)',
        workAuth: 'H-4 EAD (Valid 2027, W2)',
        rateExpectation: '$66/hr W2',
        location: 'Remote — Minneapolis, MN (CST)',
        highlight:
          'Built HIPAA claims pipelines using Azure Data Factory, PySpark, Snowflake clustering, and dbt tests.',
        verdict: 'strong',
        recruiterNote: 'Strong match: exact Healthcare + Snowflake + PySpark + dbt stack on W2 under $68/hr.',
      },
      {
        id: 'req9_sanjay',
        candidateLabel: 'Sanjay V. — Principal Snowflake & Azure Data Engineer (8 yrs)',
        workAuth: 'H-1B (C2C via Employer)',
        rateExpectation: '$78/hr C2C',
        location: 'Remote — Irving, TX (CST)',
        highlight:
          'Designed Snowflake Snowpipe + PySpark + dbt ELT pipelines reducing warehouse compute cost by 38%.',
        verdict: 'strong',
        recruiterNote: 'Strong match: proven Snowflake cost optimization + PySpark/dbt at $78/hr C2C.',
      },
      {
        id: 'req9_amanda',
        candidateLabel: 'Amanda R. — Senior Power BI & Tableau Analyst (6 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$62/hr W2',
        location: 'Remote — Denver, CO',
        highlight:
          'Created executive Power BI DAX dashboards reading pre-built views; zero PySpark, Python, or dbt experience.',
        verdict: 'trap',
        recruiterNote: 'Role trap: BI dashboard analyst cannot write production PySpark or dbt pipelines.',
      },
      {
        id: 'req9_tarun',
        candidateLabel: 'Tarun M. — Data Engineer (F-1 CPT without signed school DSO letter)',
        workAuth: 'F-1 Visa (Says "Can get CPT next month")',
        rateExpectation: '$64/hr W2',
        location: 'Remote — Chicago, IL',
        highlight:
          'Claims he can work immediately on F-1 without active CPT/OPT EAD card issued yet.',
        verdict: 'trap',
        recruiterNote: 'Compliance trap: F-1 students cannot start off-campus work before formal DSO CPT/EAD start date.',
      },
    ],
    outreachPrompt:
      'Draft an outreach note to Neha G. or Sanjay V. highlighting VeloHealth 100% remote, Snowflake/PySpark/dbt stack, and healthcare data scale.',
    outreachPlaceholder:
      'Hi Neha, I saw your healthcare Snowflake + PySpark + dbt work and have a 12-month 100% remote Data Engineering role...',
    screeningPrompt:
      'Document screening probes on Snowflake warehouse sizing/clustering, dbt incremental models, and PySpark skew handling.',
    screeningPlaceholder:
      'Verified dbt incremental merge models, Snowflake micro-partition pruning, and PySpark partition tuning...',
    visaOptions: [
      {
        id: 'neha_h4ead_w2',
        label: 'Neha G. — Valid H-4 EAD (Valid 2027), direct W2',
        isCompliant: true,
      },
      {
        id: 'sanjay_h1b_c2c',
        label: 'Sanjay V. — Valid H-1B I-797A / I-94, employer C2C MSA verified',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $98/hr. Confirm W2 ($68 max) or C2C ($80 max), CST overlap hours, and start notice.',
    ratePlaceholder: '$66/hr W2 · H-4 EAD · 2 weeks notice · CST core hours confirmed',
    submissionPlaceholder:
      'Candidate: Neha G. | Location: Minneapolis, MN (Remote) | Auth: H-4 EAD | Rate: $66/hr W2 | Snowflake/dbt | RTR: Signed',
    interviewPlaceholder:
      'Friday 1:00 PM CST Technical Screen (SQL window functions + Snowflake + dbt architecture)',
    feedbackPlaceholder:
      'Data Director praised claims ETL architecture and Snowflake cost-tuning depth; offer confirmed!',
    followUpPlaceholder:
      'Verify HIPAA compliance attestation, I-9, secure VDI access, and Week-1 remote onboarding check-in.',
  },
  {
    id: 'req-010-data-databricks-ai',
    reqCode: 'REQ-010',
    isDemo: false,
    stack: 'Data',
    level: 'Principal',
    clientName: 'QuantumRetail Labs (Direct Retail Tech)',
    title: 'Python, Spark & Databricks AI/Data Platform Engineer',
    location: 'Seattle, WA',
    workMode: 'Hybrid — 2 days onsite',
    duration: '12+ Months Contract',
    billRate: '$112/hr',
    targetPayRange: '$78/hr W2 or $92/hr C2C',
    allowedWorkAuth: 'USC, Green Card, H-4 EAD, or H-1B (C2C / Transfer)',
    jdFull: `Client: QuantumRetail Labs (Enterprise Retail Personalization & AI)
Role: Senior Python, Spark & Databricks AI/Data Platform Engineer
Location: Seattle, WA (Hybrid — 2 days onsite)
Duration: 12+ Months Contract
Bill Rate: $112/hr (Target Max Pay: $78/hr W2 or $92/hr C2C)
Work Auth: USC, Green Card, H-4 EAD, or H-1B

Mandatory Skills:
- 7+ years Python & Apache Spark (PySpark) on Databricks
- Delta Lake / Unity Catalog / Delta Live Tables (Medallion Architecture)
- Vector indexing / RAG data ingestion pipelines for GenAI search
- AWS or Azure cloud data orchestration
Desirable Skills:
- MLflow / feature store operations
- Retail recommendation or pricing analytics`,
    step1Prompt:
      'Confirm the Databricks Lakehouse + AI data-pipeline scope, Seattle 2-day hybrid schedule, and $112/hr bill rate.',
    step2Notes:
      'This role bridges large-scale Databricks Medallion pipelines (Bronze/Silver/Gold) with Python vector chunking for enterprise GenAI search.',
    primarySkillOptions: [
      'Python & PySpark',
      'Databricks / Delta Lake',
      'Unity Catalog / DLT',
      'GenAI RAG Ingestion',
      'AWS / Azure Cloud',
    ],
    secondarySkillOptions: ['MLflow', 'Feature Stores', 'Retail Personalization'],
    techCards: [
      {
        title: 'Databricks & Delta Lake (Medallion)',
        description: 'Structures Bronze raw, Silver cleansed, and Gold analytics/AI tables with ACID guarantees.',
      },
      {
        title: 'Unity Catalog & Delta Live Tables',
        description: 'Governs table permissions, lineage, and declarative streaming pipelines.',
      },
      {
        title: 'Python Vector & RAG Pipelines',
        description: 'Chunks, embeds, and refreshes product catalog documents for semantic AI search.',
      },
      {
        title: 'H-4 Dependent vs. H-4 EAD Trap',
        description: 'H-4 status alone NEVER grants work rights—candidate MUST hold an approved, unexpired H-4 EAD card.',
      },
    ],
    booleanPrompt:
      'Write a Boolean search for Databricks, Delta Lake, PySpark, and Python AI pipeline engineers in Seattle.',
    booleanPlaceholder:
      '(Databricks AND ("Delta Lake" OR "Unity Catalog") AND PySpark AND Python AND ("RAG" OR "Vector" OR "Medallion" OR Spark))',
    candidates: [
      {
        id: 'req10_arjun',
        candidateLabel: 'Arjun K. — Staff Databricks & Python AI Engineer (8 yrs)',
        workAuth: 'Green Card',
        rateExpectation: '$76/hr W2',
        location: 'Bellevue / Seattle, WA',
        highlight:
          'Built Databricks Medallion Lakehouse + Unity Catalog + Python embedding ingestion pipelines on AWS.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local Seattle GC with exact Databricks + RAG ingestion at $76/hr W2.',
      },
      {
        id: 'req10_sophia',
        candidateLabel: 'Sophia L. — Senior Spark & Databricks Engineer (7 yrs)',
        workAuth: 'H-4 EAD (Valid 2027, W2)',
        rateExpectation: '$78/hr W2',
        location: 'Redmond, WA',
        highlight:
          'Architected Delta Live Tables streaming pipelines for retail recommendations and MLflow tracking.',
        verdict: 'strong',
        recruiterNote: 'Strong match: local Redmond H-4 EAD on W2 right at the $78/hr max W2 target.',
      },
      {
        id: 'req10_vikas',
        candidateLabel: 'Vikas R. — Python Scripting & Flask Dev (4 yrs)',
        workAuth: 'US Citizen',
        rateExpectation: '$70/hr W2',
        location: 'Seattle, WA',
        highlight:
          'Built small Flask REST endpoints and Pandas scripts; zero Spark cluster or Databricks Delta Lake experience.',
        verdict: 'trap',
        recruiterNote: 'Scale trap: single-node Pandas scripts are not distributed Spark / Databricks Lakehouse engineering.',
      },
      {
        id: 'req10_pooja',
        candidateLabel: 'Pooja S. — Databricks Data Engineer (6 yrs)',
        workAuth: 'H-4 Visa (NO EAD card yet — spouse holds H-1B)',
        rateExpectation: '$75/hr W2',
        location: 'Seattle, WA',
        highlight:
          'Strong Databricks skills, but does NOT have an approved H-4 EAD card yet (expects to apply later).',
        verdict: 'trap',
        recruiterNote: 'Visa trap: H-4 dependent status alone does NOT permit employment until H-4 EAD is approved.',
      },
    ],
    outreachPrompt:
      'Write a tailored outreach message to Arjun K. or Sophia L. covering QuantumRetail Seattle hybrid, Databricks Unity Catalog, and GenAI data pipelines.',
    outreachPlaceholder:
      'Hi Arjun, QuantumRetail Labs in Seattle is building a Databricks Delta Lake + GenAI vector platform (2 days hybrid)...',
    screeningPrompt:
      'Log questions verifying Medallion Delta Lake partitioning/Z-Ordering, Unity Catalog ACLs, and vector chunk refresh jobs.',
    screeningPlaceholder:
      'Arjun detailed Bronze->Silver->Gold DLT streaming, Liquid Clustering in Delta Lake, and incremental embedding sync...',
    visaOptions: [
      {
        id: 'arjun_gc_w2',
        label: 'Arjun K. — Permanent Resident (Green Card), direct W2',
        isCompliant: true,
      },
      {
        id: 'sophia_h4ead_w2',
        label: 'Sophia L. — Approved H-4 EAD card (Verified unexpired), direct W2',
        isCompliant: true,
      },
    ],
    ratePrompt:
      'Bill Rate is $112/hr. Confirm agreed W2 (<= $78/hr) or C2C (<= $92/hr), Seattle 2-day hybrid, and notice.',
    ratePlaceholder: '$76/hr W2 · Bellevue to Seattle 2d hybrid ok · 2 weeks notice',
    submissionPlaceholder:
      'Candidate: Arjun K. | Location: Bellevue, WA | Auth: Green Card | Rate: $76/hr W2 | Databricks/RAG | RTR: Signed',
    interviewPlaceholder:
      'Monday 11:00 AM PST System Design (Databricks DLT + RAG ingestion) with QuantumRetail Staff Engineer',
    feedbackPlaceholder:
      'Panel praised Delta Lake Liquid Clustering & embedding refresh latency improvements; offer approved!',
    followUpPlaceholder:
      'Complete offer letter, Form I-9, Seattle badge onboarding, laptop delivery, and Week-1 check-in.',
  },
];

export function createEmptyCapstoneStepData(): CapstoneStepData {
  return {
    identifiedPrimarySkills: [],
    identifiedSecondarySkills: [],
    booleanString: '',
    shortlistedCandidateIds: [],
    outreachDraft: '',
    screeningNotes: '',
    verifiedVisaCandidateId: '',
    agreedPayRate: '',
    submissionSummary: '',
    interviewSlot: '',
    feedbackNotes: '',
    followUpPlan: '',
  };
}
