export interface SourcingGameRound {
  id: string;
  mode: 'boolean_bug_hunt' | 'xray_finder';
  stack: '.NET' | 'Java' | 'DevOps' | 'Data';
  title: string;
  brief: string;
  starterDraft: string;
  timeLimitSec: number;
  requiredOperators: string[];
  requiredGroups: string[][];
  forbiddenPatterns: string[];
  sampleSolution: string;
  explanation: string;
}

export interface VmsCandidatePacket {
  id: string;
  candidateName: string;
  location: string;
  workAuth: string;
  taxTerm: 'W2' | 'C2C' | '1099';
  askedRate: number;
  i94ExpiryNote: string;
  summary: string;
  isCompliant: boolean;
  hiddenIssue: string;
}

export interface VmsScenario {
  id: string;
  portalName: 'SAP Fieldglass' | 'Beeline VMS' | 'Bullhorn ATS';
  reqCode: string;
  title: string;
  clientName: string;
  location: string;
  billRate: number;
  allowedTerms: Array<'W2' | 'C2C' | '1099'>;
  w2BurdenPct: number;
  minGrossMarginDollar: number;
  visaPolicyNote: string;
  candidates: VmsCandidatePacket[];
}

export const SOURCING_GAME_ROUNDS: SourcingGameRound[] = [
  {
    id: 'sg-dotnet-bug-1',
    mode: 'boolean_bug_hunt',
    stack: '.NET',
    title: 'Bug Hunt #1: Broken .NET 8 Cloud Search',
    brief:
      'A junior sourcer wrote a broken string with lowercase operators, missing quotes, unbalanced parentheses, and no QA/Recruiter exclusions. Fix it under the clock to target Senior .NET 8 + Azure developers in Dallas/Plano.',
    starterDraft:
      '(C# or ".NET 8" AND (ASP.NET Web API or Azure SQL) Plano OR Dallas not qa not recruiter',
    timeLimitSec: 75,
    requiredOperators: ['AND', 'OR', 'NOT'],
    requiredGroups: [
      ['c#', '.net'],
      ['web api', 'asp.net'],
      ['azure', 'sql'],
      ['plano', 'dallas'],
      ['qa', 'tester', 'recruiter'],
    ],
    forbiddenPatterns: [' or ', ' and ', ' not '],
    sampleSolution:
      '("C#" OR ".NET 8" OR ".NET Core") AND ("ASP.NET Core" OR "Web API") AND ("Azure" OR "SQL Server") AND ("Plano" OR "Dallas") NOT ("QA" OR "Recruiter" OR "Manual Tester")',
    explanation:
      'Boolean operators (AND, OR, NOT) must always be uppercase, phrases like "ASP.NET Core" or "Web API" need quotes, every "(" needs a matching ")", and NOT blocks irrelevant QA/recruiter resumes.',
  },
  {
    id: 'sg-java-bug-2',
    mode: 'boolean_bug_hunt',
    stack: 'Java',
    title: 'Bug Hunt #2: Java Spring Boot Microservices',
    brief:
      'Fix the syntax traps: add parentheses around OR skill synonyms so AND binds cleanly, remove JavaScript false positives with NOT, and require Kafka or AWS.',
    starterDraft:
      'Java 17 or Spring Boot AND Microservices AND AWS or Kafka',
    timeLimitSec: 75,
    requiredOperators: ['AND', 'OR', 'NOT'],
    requiredGroups: [
      ['java'],
      ['spring boot', 'spring'],
      ['microservices', 'rest'],
      ['aws', 'kafka'],
      ['javascript', 'frontend', 'intern'],
    ],
    forbiddenPatterns: [' or ', ' and ', ' not '],
    sampleSolution:
      '("Java 17" OR "Java 11" OR "Core Java") AND ("Spring Boot" OR "Spring Cloud") AND ("Microservices" OR "REST API") AND ("Kafka" OR "AWS") NOT ("JavaScript" OR "Angular Developer" OR "Intern")',
    explanation:
      'Without parentheses around OR groups, search engines misread operator precedence. Adding NOT ("JavaScript" OR "Intern") stops front-end JS profiles from flooding Java backend results.',
  },
  {
    id: 'sg-devops-bug-3',
    mode: 'boolean_bug_hunt',
    stack: 'DevOps',
    title: 'Bug Hunt #3: Kubernetes & Terraform SRE',
    brief:
      'Repair this Cloud DevOps string: wrap multi-word CI/CD tools in quotes, group Kubernetes/EKS/AKS synonyms properly, and exclude helpdesk/desktop support profiles.',
    starterDraft:
      '(Kubernetes or EKS) and Terraform and GitHub Actions NOT helpdesk',
    timeLimitSec: 75,
    requiredOperators: ['AND', 'OR', 'NOT'],
    requiredGroups: [
      ['kubernetes', 'eks', 'aks', 'k8s'],
      ['terraform', 'iac'],
      ['github actions', 'jenkins', 'ci/cd'],
      ['helpdesk', 'desktop support', 'intern'],
    ],
    forbiddenPatterns: [' or ', ' and ', ' not '],
    sampleSolution:
      '("Kubernetes" OR "EKS" OR "AKS" OR "K8s") AND ("Terraform" OR "IaC") AND ("GitHub Actions" OR "CI/CD" OR "Jenkins") NOT ("Helpdesk" OR "Desktop Support" OR "Intern")',
    explanation:
      'Multi-word tools ("GitHub Actions", "Desktop Support") require quotes so search engines match the exact phrase rather than random words across a resume.',
  },
  {
    id: 'sg-dotnet-xray-1',
    mode: 'xray_finder',
    stack: '.NET',
    title: 'X-Ray #1: Passive LinkedIn .NET Architects in Texas',
    brief:
      'Build a Google X-Ray query targeting public LinkedIn profiles (`site:linkedin.com/in`) for Senior .NET / Blazor / Azure developers in Plano or Austin, excluding staffing agencies and recruiters.',
    starterDraft: '',
    timeLimitSec: 90,
    requiredOperators: ['site:linkedin.com/in', 'OR'],
    requiredGroups: [
      ['site:linkedin.com/in'],
      ['.net', 'c#', 'blazor'],
      ['azure', 'sql server'],
      ['plano', 'austin', 'dallas'],
      ['recruiter', 'staffing', 'talent acquisition'],
    ],
    forbiddenPatterns: ['site:linkedin.com/jobs'],
    sampleSolution:
      'site:linkedin.com/in (".NET 8" OR "C#" OR "Blazor") ("Azure" OR "SQL Server") ("Plano" OR "Austin" OR "Dallas") -"Recruiter" -"Staffing" -"Talent Acquisition"',
    explanation:
      'Using `site:linkedin.com/in` searches individual member profiles instead of `/jobs` pages. Excluding `"Recruiter"` and `"Staffing"` (via `-` or `NOT`) removes fellow recruiters posting jobs.',
  },
  {
    id: 'sg-github-xray-2',
    mode: 'xray_finder',
    stack: 'Data',
    title: 'X-Ray #2: GitHub Snowflake & dbt Engineers',
    brief:
      'Write a Google X-Ray query targeting GitHub user repositories/profiles (`site:github.com`) for Data Engineers working with Snowflake, dbt, and PySpark/Airflow, excluding organization/topics clutter.',
    starterDraft: '',
    timeLimitSec: 90,
    requiredOperators: ['site:github.com', 'OR'],
    requiredGroups: [
      ['site:github.com'],
      ['snowflake'],
      ['dbt', 'airflow', 'pyspark'],
      ['data engineer', 'analytics engineer', 'etl'],
    ],
    forbiddenPatterns: ['site:linkedin.com'],
    sampleSolution:
      'site:github.com ("Snowflake") ("dbt" OR "Airflow" OR "PySpark") ("Data Engineer" OR "Analytics Engineer") -inurl:topics -inurl:orgs',
    explanation:
      'Google X-Ray against `site:github.com` uncovers active builders shipping real dbt and Snowflake SQL pipelines before they ever post resumes on job boards.',
  },
  {
    id: 'sg-devops-xray-3',
    mode: 'xray_finder',
    stack: 'DevOps',
    title: 'X-Ray #3: LinkedIn Platform Engineers (Chicago)',
    brief:
      'Write a Google X-Ray query for Chicago-area Cloud/Platform Engineers (`site:linkedin.com/in`) with AWS or Azure + Terraform + Docker/Kubernetes, excluding sales/BDR profiles.',
    starterDraft: '',
    timeLimitSec: 90,
    requiredOperators: ['site:linkedin.com/in', 'OR'],
    requiredGroups: [
      ['site:linkedin.com/in'],
      ['platform engineer', 'devops', 'sre'],
      ['terraform', 'kubernetes'],
      ['chicago', 'illinois', 'naperville'],
    ],
    forbiddenPatterns: ['site:linkedin.com/company'],
    sampleSolution:
      'site:linkedin.com/in ("Platform Engineer" OR "DevOps" OR "SRE") ("Terraform" AND "Kubernetes") ("Chicago" OR "Illinois" OR "Naperville") -"Account Executive" -"Recruiter"',
    explanation:
      'Pairing `site:linkedin.com/in` with geo anchors ("Chicago" OR "Naperville") surfaces local onsite/hybrid candidates while filtering out sales/recruiter noise.',
  },
];

export const VMS_SIMULATOR_SCENARIOS: VmsScenario[] = [
  {
    id: 'vms-dotnet-plano',
    portalName: 'SAP Fieldglass',
    reqCode: 'REQ-FG-8841',
    title: 'Senior .NET 8 Cloud Engineer',
    clientName: 'Apex Financial (Plano, TX)',
    location: 'Plano, TX (Hybrid 3 days/week)',
    billRate: 96,
    allowedTerms: ['W2'],
    w2BurdenPct: 18,
    minGrossMarginDollar: 12,
    visaPolicyNote: 'W2 Only · USC, Green Card, or H-4 EAD (No C2C / No Third-Party Employers).',
    candidates: [
      {
        id: 'cand-elena',
        candidateName: 'Elena V.',
        location: 'Frisco, TX (15 min drive)',
        workAuth: 'Green Card',
        taxTerm: 'W2',
        askedRate: 68,
        i94ExpiryNote: 'Permanent Resident (No expiration restriction)',
        summary: '7 yrs C#, .NET 8 Web API, Azure AKS, SQL Server in healthcare fintech.',
        isCompliant: true,
        hiddenIssue: '',
      },
      {
        id: 'cand-ravi',
        candidateName: 'Ravi M.',
        location: 'Plano, TX (Local)',
        workAuth: 'H-1B (Employer: PrimeSoft Inc)',
        taxTerm: 'C2C',
        askedRate: 76,
        i94ExpiryNote: 'I-797A / I-94 valid 20 months',
        summary: '8 yrs .NET Core, Azure DevOps, SQL Server.',
        isCompliant: false,
        hiddenIssue:
          'Client VMS req REQ-FG-8841 strictly requires W2 Only (no Corp-to-Corp). Submitting an H-1B C2C packet here triggers an instant VMS compliance rejection.',
      },
      {
        id: 'cand-daniel',
        candidateName: 'Daniel K.',
        location: 'Dallas, TX (25 min drive)',
        workAuth: 'US Citizen',
        taxTerm: 'W2',
        askedRate: 74,
        i94ExpiryNote: 'US Citizen',
        summary: '8 yrs .NET 8, Blazor, Azure Functions, Entity Framework Core.',
        isCompliant: false,
        hiddenIssue:
          'Watch the margin math! At $74/hr W2 with 18% employer burden, loaded cost is $87.32/hr vs $96/hr bill rate — leaving only $8.68/hr margin (below the $12/hr agency floor). Negotiate to ≤ $71/hr W2.',
      },
    ],
  },
  {
    id: 'vms-dotnet-aks',
    portalName: 'Beeline VMS',
    reqCode: 'REQ-BL-4410',
    title: '.NET Microservices & AKS Lead',
    clientName: 'Meridian Health (Irving, TX)',
    location: 'Irving, TX (Hybrid 2 days/week)',
    billRate: 105,
    allowedTerms: ['W2', 'C2C'],
    w2BurdenPct: 18,
    minGrossMarginDollar: 14,
    visaPolicyNote: 'W2 or C2C approved · USC, GC, H-4 EAD, or active H-1B (I-94 > 6 months).',
    candidates: [
      {
        id: 'cand-siddharth',
        candidateName: 'Siddharth N.',
        location: 'Irving, TX (Local)',
        workAuth: 'H-1B (Employer: CloudBridge Corp)',
        taxTerm: 'C2C',
        askedRate: 86,
        i94ExpiryNote: 'Form I-94 valid 19 months',
        summary: '8 yrs C#, .NET 8 microservices, Docker, AKS, SQL Server.',
        isCompliant: true,
        hiddenIssue: '',
      },
      {
        id: 'cand-harish',
        candidateName: 'Harish P.',
        location: 'Irving, TX (Local)',
        workAuth: 'H-1B (Employer: SkyBridge LLC)',
        taxTerm: 'C2C',
        askedRate: 84,
        i94ExpiryNote: 'Form I-94 expires in 19 days (extension NOT yet filed)',
        summary: '7 yrs .NET Core, Web API, Azure Kubernetes Service.',
        isCompliant: false,
        hiddenIssue:
          'Compliance Trap: Harish’s Form I-94 expires in 19 days with no filed extension receipt. Never submit without active lawful stay/extension coverage.',
      },
    ],
  },
  {
    id: 'vms-java-stem',
    portalName: 'Bullhorn ATS',
    reqCode: 'REQ-BH-9102',
    title: 'Java 17 & Spring Boot Developer',
    clientName: 'LoneStar Commerce (Dallas, TX)',
    location: 'Dallas, TX (Hybrid)',
    billRate: 84,
    allowedTerms: ['W2'],
    w2BurdenPct: 16,
    minGrossMarginDollar: 12,
    visaPolicyNote: 'W2 via E-Verify Employer · STEM OPT accepted with Form I-983 training plan.',
    candidates: [
      {
        id: 'cand-ananya',
        candidateName: 'Ananya S.',
        location: 'Richardson, TX (Local)',
        workAuth: 'F-1 STEM OPT (E-Verify RecruitReady W2)',
        taxTerm: 'W2',
        askedRate: 60,
        i94ExpiryNote: 'STEM OPT EAD valid 16 months',
        summary: '4 yrs Java 17, Spring Boot, PostgreSQL, AWS ECS.',
        isCompliant: true,
        hiddenIssue: '',
      },
      {
        id: 'cand-tanya',
        candidateName: 'Tanya L.',
        location: 'Dallas, TX (Local)',
        workAuth: 'Green Card',
        taxTerm: 'W2',
        askedRate: 65,
        i94ExpiryNote: 'Permanent Resident',
        summary: '5 yrs Java 17, Spring Cloud, Kafka.',
        isCompliant: false,
        hiddenIssue:
          'Margin Violation: At $65/hr W2 with 16% burden, loaded cost is $75.40/hr vs $84/hr bill rate ($8.60/hr margin < $12/hr minimum floor).',
      },
    ],
  },
  {
    id: 'vms-devops-margin',
    portalName: 'SAP Fieldglass',
    reqCode: 'REQ-FG-7739',
    title: 'Cloud DevOps & Terraform Architect',
    clientName: 'Summit FinTech (Austin, TX)',
    location: 'Austin, TX (Remote US)',
    billRate: 112,
    allowedTerms: ['W2', '1099'],
    w2BurdenPct: 18,
    minGrossMarginDollar: 15,
    visaPolicyNote: 'USC or Green Card (FedRAMP commercial enclave) · W2 or 1099 Corp.',
    candidates: [
      {
        id: 'cand-marcus',
        candidateName: 'Marcus T.',
        location: 'Austin, TX',
        workAuth: 'US Citizen',
        taxTerm: '1099',
        askedRate: 92,
        i94ExpiryNote: 'US Citizen (Solo LLC COI ready)',
        summary: '8 yrs AWS EKS, Terraform modules, GitHub Actions, SOC2 security.',
        isCompliant: true,
        hiddenIssue: '',
      },
      {
        id: 'cand-keiko',
        candidateName: 'Keiko W.',
        location: 'Austin, TX',
        workAuth: 'H-4 EAD',
        taxTerm: 'W2',
        askedRate: 78,
        i94ExpiryNote: 'H-4 EAD valid 22 months',
        summary: '6 yrs AWS, Terraform, Kubernetes.',
        isCompliant: false,
        hiddenIssue:
          'Authorization Policy Trap: Summit FinTech FedRAMP enclave explicitly restricts this req to US Citizen or Green Card holders only.',
      },
    ],
  },
];
