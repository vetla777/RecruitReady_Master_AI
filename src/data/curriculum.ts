import type { CurriculumModule } from '../types';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: 'us-it-recruitment-basics',
    order: 1,
    title: 'US IT Recruitment & Staffing Ecosystem',
    level: 'Beginner',
    topicArea: 'staffing_models',
    estimatedMinutes: 18,
    prerequisites: [],
    whatItMeans:
      'US IT Recruitment is the business of sourcing, screening, and placing software and technology professionals into contract, contract-to-hire, or permanent roles for US employers.',
    whyLearnIt:
      'Understanding how end clients, implementation partners, prime vendors, and staffing agencies connect prevents you from chasing closed layers or misunderstanding who holds the contract.',
    simpleExplanation:
      'Think of US IT staffing like building a skyscraper. The Client owns the building, a Prime/Preferred Vendor (Tier-1) has direct permission from the Client to hire workers, and a Recruiter finds skilled engineers (Consultants) and submits them through that approved channel.',
    realWorldExample:
      'A US bank needs 3 Java Developers for a 12-month mobile banking upgrade. Because its HR team cannot screen 500 resumes fast enough, it releases the requirement inside a VMS portal to 8 Preferred Tier-1 Vendors.',
    practicalScenario:
      'Your Account Manager sends a new .NET Developer requirement from a Tier-1 implementation partner. Before calling candidates, you confirm client location, contract duration, and submission rules so you do not submit someone a secondary vendor already sent.',
    dailyUsage:
      'Every morning you check new VMS/MSP or Account Manager requirements, verify the vendor chain, confirm whether the role allows direct W2 or C2C layers, and prioritize direct-client openings first.',
    terminology: [
      {
        term: 'End Client',
        definition: 'The actual US company where the technology project is built and the consultant works daily (e.g., bank, healthcare, retail).',
      },
      {
        term: 'Preferred / Tier-1 Vendor',
        definition: 'A staffing firm holding a direct Master Services Agreement (MSA) with the End Client to submit candidates.',
      },
      {
        term: 'Implementation Partner (IP)',
        definition: 'A large consulting firm (e.g., Accenture, Infosys, Deloitte) hired by the client to deliver a major project and subcontract talent.',
      },
      {
        term: 'Consultant',
        definition: 'An IT professional hired on a temporary contract (typically 6–24 months) rather than permanent full-time payroll.',
      },
      {
        term: 'Right to Represent (RTR)',
        definition: 'Written email confirmation from a candidate authorizing only your agency to submit their resume for a specific job ID.',
      },
      {
        term: 'VMS / MSP',
        definition: 'Vendor Management System software (Fieldglass, Beeline) and Managed Service Provider overseeing supplier submissions.',
      },
    ],
    fresherQuestions: [
      'Who pays the consultant in a Tier-1 staffing contract—the end client or the staffing employer?',
      'Why must you always obtain a written Right to Represent (RTR) before submitting a candidate?',
      'What happens if two vendors submit the exact same candidate to a VMS portal?',
    ],
    commonMistakes: [
      'Submitting a candidate without getting written RTR confirmation first, causing double-submission rejection.',
      'Confusing an Implementation Partner layer with a direct client requirement.',
      'Sharing the end client name or bill rate recklessly before qualifying the candidate.',
    ],
    interviewQuestions: [
      {
        question: 'Explain the difference between a Direct Client, Implementation Partner, and Preferred Vendor.',
        answer:
          'The Direct Client owns the project and budget. An Implementation Partner is contracted to deliver the project and may hire sub-vendors, while a Preferred (Tier-1) Vendor has a direct staffing agreement to submit candidates straight to the client.',
      },
      {
        question: 'Why is an RTR mandatory in US IT staffing?',
        answer:
          'VMS portals track candidate duplicates by email and last 4 digits of SSN or month/day of birth. An RTR proves the candidate gave exclusive permission to your firm for that requisition.',
      },
    ],
    revisionNotes: [
      'Direct Client > Tier-1 Preferred Vendor > Tier-2 / Sub-Vendor.',
      'Always capture written RTR before clicking submit.',
      'Consultants work on hourly contracts; FTEs join client payroll directly.',
    ],
    practiceExercise: {
      prompt:
        'A consultant asks why you need an email saying "I give RecruitReady exclusive Right to Represent for Req #4821 at FinHealth Systems." Write a clear 2–3 sentence beginner-friendly explanation for the consultant.',
      expectedKeywords: ['duplicate', 'exclusive', 'VMS', 'rejection'],
      sampleSolution:
        'Great question—FinHealth Systems uses a VMS portal that automatically rejects a profile as a duplicate if two agencies submit the same candidate for Req #4821. Your written RTR email protects your candidacy by confirming only RecruitReady is authorized to represent you for this specific job ID.',
      hint: 'Mention duplicate rejection in client portals and protecting the candidate.',
    },
    knowledgeAssessment: [
      {
        id: 'm1-q1',
        question: 'Which organization actually owns the IT project and hosts the consultant?',
        options: ['Tier-2 Vendor', 'End Client', 'Job Board', 'Payroll Processor'],
        correctIndex: 1,
        explanation: 'The End Client is the US business where the work is performed and the project originates.',
        topicArea: 'staffing_models',
      },
      {
        id: 'm1-q2',
        question: 'What is the main purpose of obtaining a Right to Represent (RTR) email?',
        options: [
          'To replace the US Form I-9',
          'To authorize your firm exclusively for a specific req and prevent duplicate rejection',
          'To lock in a permanent salary',
          'To file an H-1B petition',
        ],
        correctIndex: 1,
        explanation: 'RTR gives documented permission to submit a candidate for one specific requisition and avoids duplicate flags.',
        topicArea: 'staffing_models',
      },
      {
        id: 'm1-q3',
        question: 'What is a Preferred (Tier-1) Vendor?',
        options: [
          'A candidate seeking W2 work',
          'A staffing company with a direct Master Services Agreement with the client',
          'A free resume database',
          'A federal immigration office',
        ],
        correctIndex: 1,
        explanation: 'Preferred/Tier-1 vendors hold direct contracts with clients to supply technical talent.',
        topicArea: 'staffing_models',
      },
    ],
  },
  {
    id: 'engagement-types-w2-1099-c2c',
    order: 2,
    title: 'Employment & Tax Terms: W2, 1099, and C2C',
    level: 'Beginner',
    topicArea: 'tax_rates',
    estimatedMinutes: 20,
    prerequisites: ['us-it-recruitment-basics'],
    whatItMeans:
      'W2, 1099, and Corp-to-Corp (C2C) define the legal and tax relationship used to pay an IT consultant working on a US contract.',
    whyLearnIt:
      'Every job requisition restricts which tax terms are allowed, and a $70/hr W2 cost is very different for your agency than $70/hr C2C because of employer payroll taxes.',
    simpleExplanation:
      'On W2, the staffing firm is the consultant’s direct employer and withholds taxes (like a normal paycheck). On 1099, an independent individual bills directly and pays their own self-employment taxes. On C2C, the staffing firm pays another US company (the consultant’s employer or LLC) invoice-to-invoice.',
    realWorldExample:
      'A client pays $100/hr Bill Rate. On W2 at $68/hr, your agency adds ~16–20% employer burden (FICA, SUTA/FUTA, workers comp, insurance) making true cost ~$80.24/hr. On C2C at $78/hr, the vendor handles their own taxes with zero payroll burden added on top.',
    practicalScenario:
      'A req states "W2 ONLY — NO C2C." You immediately verify each candidate’s work authorization and confirm they are willing to join your agency W2 payroll rather than billing through another employer.',
    dailyUsage:
      'Check tax-term eligibility before dialing candidates, calculate W2 employer burden accurately, and never promise C2C on a W2-only VMS requisition.',
    terminology: [
      {
        term: 'W2 Employment',
        definition: 'Individual is on the staffing company payroll; employer withholds income taxes and pays employer FICA/insurance burden.',
      },
      {
        term: '1099 Independent Contractor',
        definition: 'Self-employed worker who receives gross pay with no taxes withheld and reports income on IRS Form 1099-NEC.',
      },
      {
        term: 'Corp-to-Corp (C2C)',
        definition: 'Business-to-business contract between your staffing firm and another registered US corporation (employer of an H-1B consultant or incorporated freelancer).',
      },
      {
        term: 'Bill Rate vs. Pay Rate',
        definition: 'Bill Rate is what the client pays your agency hourly; Pay Rate is what your agency pays the consultant or C2C vendor.',
      },
      {
        term: 'Employer Burden',
        definition: 'Extra statutory cost (~15–22%) on top of W2 hourly pay covering Social Security, Medicare, unemployment tax, and benefits.',
      },
    ],
    fresherQuestions: [
      'Why is a $75/hr C2C rate often cheaper for a staffing agency than a $70/hr W2 rate?',
      'Can an H-1B visa holder work on 1099?',
      'What documents are needed to onboard a C2C vendor?',
    ],
    commonMistakes: [
      'Forgetting to add 15–22% employer burden when computing W2 gross margin.',
      'Offering 1099 to visa holders whose status requires an employer-employee relationship (like H-1B).',
      'Submitting a C2C-only candidate to a strict W2-only VMS requirement.',
    ],
    interviewQuestions: [
      {
        question: 'Explain C2C in simple language.',
        answer:
          'C2C (Corp-to-Corp) is a company-to-company contract. Instead of paying a person directly on W2 payroll, your staffing agency signs an MSA and PO with another company—such as the consultant’s H-1B employer—and pays that company’s invoices.',
      },
      {
        question: 'What is the difference between W2 and 1099?',
        answer:
          'W2 workers are employees whose taxes are withheld by the employer and who receive employer-paid FICA contributions. 1099 contractors are independent non-employees responsible for their own self-employment taxes and insurance.',
      },
    ],
    revisionNotes: [
      'W2 = Employee + payroll taxes + employer burden (~15–22%).',
      '1099 = Independent contractor, no tax withholding, strict IRS control rules.',
      'C2C = Company-to-company invoice (requires MSA, COIs, W-9).',
    ],
    practiceExercise: {
      prompt:
        'Your client Bill Rate is $100/hr. Candidate A wants $72/hr on W2 (assume 18% employer burden). Candidate B wants $80/hr on C2C. Calculate the loaded cost and net hourly margin for both.',
      expectedKeywords: ['84.96', '15.04', '20', 'burden'],
      sampleSolution:
        'Candidate A (W2): $72 × 1.18 burden = $84.96/hr loaded cost -> Margin = $100 - $84.96 = $15.04/hr. Candidate B (C2C): $80.00/hr flat vendor cost -> Margin = $100 - $80 = $20.00/hr.',
      hint: 'Multiply W2 rate by 1.18 for 18% burden; C2C adds zero payroll burden.',
    },
    knowledgeAssessment: [
      {
        id: 'm2-q1',
        question: 'Which tax term involves paying another US corporation via MSA and invoices?',
        options: ['W2 Salaried', '1099-NEC', 'Corp-to-Corp (C2C)', 'Direct Hire'],
        correctIndex: 2,
        explanation: 'Corp-to-Corp (C2C) is a business-to-business contract between two corporations.',
        topicArea: 'tax_rates',
      },
      {
        id: 'm2-q2',
        question: 'If Bill Rate is $90/hr and W2 Pay Rate is $60/hr with 20% burden, what is the loaded hourly cost?',
        options: ['$60/hr', '$72/hr', '$78/hr', '$90/hr'],
        correctIndex: 1,
        explanation: '$60 × 1.20 = $72/hr loaded cost, leaving an $18/hr gross margin.',
        topicArea: 'tax_rates',
      },
      {
        id: 'm2-q3',
        question: 'Which statement about 1099 contractors is true?',
        options: [
          'The staffing firm pays employer Social Security and Medicare',
          'They are independent contractors responsible for their own taxes and insurance',
          'H-1B visa holders commonly work on 1099',
          'They require Form I-9 employment verification just like W2',
        ],
        correctIndex: 1,
        explanation: '1099 contractors are independent businesses responsible for self-employment taxes; H-1B holders cannot work on 1099.',
        topicArea: 'tax_rates',
      },
    ],
  },
  {
    id: 'work-visas-foundations-usc-gc-ead',
    order: 3,
    title: 'US Work Authorization Basics: Citizens, Green Card & EADs',
    level: 'Beginner',
    topicArea: 'visas',
    estimatedMinutes: 18,
    prerequisites: ['engagement-types-w2-1099-c2c'],
    whatItMeans:
      'Every candidate working in the United States must hold valid legal work authorization—ranging from unrestricted US Citizens and Green Card holders to temporary Employment Authorization Documents (EADs).',
    whyLearnIt:
      'Many client requisitions specify exact work authorization rules ("USC/GC only" or "No visa sponsorship"). Asking cleanly without discriminating prevents wasted interviews and compliance violations.',
    simpleExplanation:
      'Think of work authorization as a driver’s license for employment. US Citizens and Green Card holders can work for any employer indefinitely. EAD holders (such as H-4 EAD or L-2S spouses) also have open-market permission to work for any employer, but their card has an expiration date.',
    realWorldExample:
      'An H-4 EAD consultant can join your agency’s W2 payroll immediately without H-1B sponsorship, provided her Form I-766 EAD card is unexpired.',
    practicalScenario:
      'A client req says "No H-1B sponsorship available." You can still submit US Citizens, Green Card holders, and open-market EAD holders (verify current USCIS rules for automatic extensions if renewal is pending).',
    dailyUsage:
      'Ask every candidate: "Are you authorized to work in the US, and do you require sponsorship now or in the future?" Never reject open-market EADs if no sponsorship is needed unless a lawful security clearance requires US citizenship.',
    terminology: [
      {
        term: 'US Citizen (USC)',
        definition: 'Permanent unrestricted authorization to work in any US role, including federal/security-cleared projects.',
      },
      {
        term: 'Green Card (Lawful Permanent Resident)',
        definition: 'Permanent resident holding Form I-551 who does not need employer sponsorship and can work W2 or C2C.',
      },
      {
        term: 'EAD (Form I-766)',
        definition: 'Employment Authorization Document allowing the holder to work in the US until the printed Card Expires date.',
      },
      {
        term: 'H-4 EAD',
        definition: 'Open-market work permit granted to qualifying spouses of H-1B workers with approved I-140 petitions.',
      },
    ],
    fresherQuestions: [
      'Does a Green Card holder ever require H-1B visa sponsorship?',
      'What is the key date to verify on an EAD card before placing a 12-month contract?',
      'Why should recruiters never demand specific citizenship unless legally required by the contract?',
    ],
    commonMistakes: [
      'Assuming H-4 EAD requires your company to sponsor an H-1B transfer.',
      'Forgetting to check the expiration date on an EAD card against contract length.',
      'Confusing a Green Card (I-551) with a temporary work visa.',
    ],
    interviewQuestions: [
      {
        question: 'Can an H-4 EAD consultant work on W2 without sponsorship?',
        answer:
          'Yes. An H-4 EAD provides open-market employment authorization—meaning the consultant can work on W2 for any US employer without H-1B sponsorship while the EAD remains valid.',
      },
    ],
    revisionNotes: [
      'USC & Green Card = Permanent, unrestricted, no sponsorship.',
      'H-4 EAD / GC-EAD / L-2S = Open-market work permit, check expiry date.',
      'Verify latest USCIS automatic EAD extension policies whenever a renewal receipt is shown.',
    ],
    practiceExercise: {
      prompt:
        'A candidate tells you "I am on H-4 EAD expiring in 4 months and have applied for renewal." List the 3 things you must clarify and document neutrally before submitting for a 12-month role.',
      expectedKeywords: ['expiration', 'renewal', 'USCIS', 'I-766'],
      sampleSolution:
        '1. Confirm the exact expiration date on the Form I-766 EAD card. 2. Check whether they hold a timely filed I-797C renewal receipt and verify current USCIS automatic extension eligibility. 3. Disclose timeline transparently to the Account Manager without giving legal advice.',
      hint: 'Focus on card expiry, renewal receipt, and verifying official USCIS rules.',
    },
    knowledgeAssessment: [
      {
        id: 'm3-q1',
        question: 'Which work authorization requires NO employer sponsorship and has no work-permit expiration?',
        options: ['OPT', 'H-1B', 'Green Card (Lawful Permanent Resident)', 'CPT'],
        correctIndex: 2,
        explanation: 'Green Card holders (and US Citizens) have permanent unrestricted US work authorization.',
        topicArea: 'visas',
      },
      {
        id: 'm3-q2',
        question: 'What form number is the physical Employment Authorization Document (EAD)?',
        options: ['Form I-94', 'Form I-766', 'Form I-20', 'Form LCA'],
        correctIndex: 1,
        explanation: 'Form I-766 is the official EAD card issued by USCIS.',
        topicArea: 'visas',
      },
    ],
    visaBreakdown: {
      classification: 'Permanent & Open-Market Authorizations (USC, LPR/GC, H-4 EAD, L-2S)',
      employmentAuthorization: 'Unrestricted employer choice; EADs remain valid until card expiration (subject to USCIS rules).',
      importantDocuments: ['US Passport / Birth Certificate', 'Form I-551 Green Card', 'Form I-766 EAD Card'],
      employerRestrictions: 'No employer-specific petition required; Form I-9 verification applies to all W2 hires.',
      recruiterVerificationResponsibilities: 'Verify current validity window against project duration and never discriminate unlawfully.',
    },
  },
  {
    id: 'student-visas-cpt-opt-stem',
    order: 4,
    title: 'Student Work Visas: F-1, CPT, OPT, and STEM OPT',
    level: 'Intermediate',
    topicArea: 'visas',
    estimatedMinutes: 22,
    prerequisites: ['work-visas-foundations-usc-gc-ead'],
    whatItMeans:
      'F-1 international students in the US can gain practical work experience via CPT (during degree coursework) or OPT / STEM OPT (usually after graduation) when authorized on Form I-20 and/or an EAD card.',
    whyLearnIt:
      'Junior and mid-level Java, Data, and .NET talent pools frequently include recent MS graduates on OPT/STEM OPT. Knowing E-Verify and Form I-983 rules prevents illegal placements.',
    simpleExplanation:
      'CPT is like an official internship approved by the university’s DSO while the student is still taking classes—it must tie directly to their curriculum. OPT is 12 months of work permission after graduation with an EAD card. STEM graduates can apply for a 24-month STEM OPT extension, which requires an E-Verify employer and a signed Form I-983 training plan.',
    realWorldExample:
      'A Computer Science graduate holds a valid OPT EAD card expiring in 9 months. They can work on your agency’s W2 payroll immediately and later extend for 24 months if your agency is E-Verify enrolled and completes Form I-983.',
    practicalScenario:
      'You screen a strong Python Developer on STEM OPT. Before submitting, you confirm your staffing agency is enrolled in E-Verify and can support Form I-983 supervision.',
    dailyUsage:
      'Check whether the student is on CPT (requires current employer-specific Form I-20 endorsement) vs. OPT/STEM OPT (requires valid EAD + degree major alignment + E-Verify for STEM).',
    terminology: [
      {
        term: 'Form I-20',
        definition: 'University document issued by the Designated School Official (DSO) tracking F-1 student status and CPT/OPT recommendations.',
      },
      {
        term: 'CPT (Curricular Practical Training)',
        definition: 'Pre-graduation work authorization tied to coursework; strictly employer-specific and date-specific on page 2 of Form I-20.',
      },
      {
        term: 'OPT (Optional Practical Training)',
        definition: '12 months of practical training work authorization (Form I-766 EAD) related to the student’s major field of study.',
      },
      {
        term: 'STEM OPT (24-Month Extension) & Form I-983',
        definition: 'Extension for qualifying STEM degrees requiring an E-Verify employer and formal Form I-983 training plan.',
      },
    ],
    fresherQuestions: [
      'Can a CPT student start working before their Form I-20 lists your specific employer name and start date?',
      'Why does STEM OPT require an E-Verify employer and Form I-983?',
      'Must an OPT consultant’s IT job relate to their degree major?',
    ],
    commonMistakes: [
      'Submitting a CPT candidate who only has a general offer letter without employer-specific I-20 authorization.',
      'Placing a STEM OPT candidate with a non-E-Verify employer.',
      'Assuming CPT allows working on 1099 or self-employed C2C without employer supervision.',
    ],
    interviewQuestions: [
      {
        question: 'What is the difference between CPT and OPT?',
        answer:
          'CPT is authorized during a degree program as part of the curriculum—it is employer-specific on Form I-20 and needs no EAD card. OPT provides up to 12 months of general major-related work authorization (typically post-graduation) backed by a USCIS Form I-766 EAD card, extendable by 24 months for STEM degrees with an E-Verify employer.',
      },
    ],
    revisionNotes: [
      'CPT = During school, employer-specific on Form I-20, no EAD card.',
      'OPT = 12 months, Form I-766 EAD card, must match major.',
      'STEM OPT = +24 months, requires E-Verify employer + Form I-983 training plan.',
    ],
    practiceExercise: {
      prompt:
        'A candidate says they have an MS in Data Science and are on STEM OPT. Write the 3 verification questions you ask on your screening call.',
      expectedKeywords: ['EAD', 'E-Verify', 'I-983', 'expiration'],
      sampleSolution:
        '1. When does your current STEM OPT EAD card expire? 2. Are you aware our staffing firm must be E-Verify enrolled and complete Form I-983 with you before onboarding? 3. Have you maintained your OPT reporting updates with your school DSO?',
      hint: 'Check EAD dates, E-Verify status, and Form I-983.',
    },
    knowledgeAssessment: [
      {
        id: 'm4-q1',
        question: 'Which document proves CPT authorization for a specific employer?',
        options: ['Form I-766 EAD Card', 'Endorsed Form I-20 naming that employer and dates', 'Form I-797A', 'Passport Stamp'],
        correctIndex: 1,
        explanation: 'CPT is authorized directly by the DSO on Form I-20 for a specific employer and date range.',
        topicArea: 'visas',
      },
      {
        id: 'm4-q2',
        question: 'Which two requirements are mandatory for hiring a 24-month STEM OPT candidate?',
        options: [
          '1099 payment and a client letter',
          'E-Verify employer enrollment and Form I-983 training plan',
          'Green Card sponsorship and LCA posting',
          'No documentation needed',
        ],
        correctIndex: 1,
        explanation: 'USCIS/ICE rules require STEM OPT employers to participate in E-Verify and execute Form I-983.',
        topicArea: 'visas',
      },
    ],
    visaBreakdown: {
      classification: 'F-1 Student Practical Training (CPT, Post-Completion OPT, 24-Month STEM OPT)',
      employmentAuthorization: 'Authorized exclusively for work directly related to the student’s degree major.',
      importantDocuments: ['Valid Passport', 'Form I-94 (D/S)', 'Form I-20', 'Form I-766 EAD (for OPT/STEM)', 'Form I-983 (for STEM)'],
      employerRestrictions: 'CPT is tied to one named employer; STEM OPT requires E-Verify and formal training supervision.',
      recruiterVerificationResponsibilities: 'Verify EAD/I-20 dates, confirm E-Verify eligibility before submitting STEM OPT, and double-check latest USCIS/DHS rules.',
    },
  },
  {
    id: 'work-visas-h1b-i94-transfers',
    order: 5,
    title: 'Specialty Visas: H-1B, I-797A, and Form I-94 Rules',
    level: 'Intermediate',
    topicArea: 'visas',
    estimatedMinutes: 25,
    prerequisites: ['student-visas-cpt-opt-stem'],
    whatItMeans:
      'H-1B is an employer-sponsored specialty occupation visa, Form I-797A shows petition approval, and Form I-94 is the official federal Arrival/Departure record controlling how long someone may legally stay and in what status.',
    whyLearnIt:
      'H-1B consultants make up a huge share of senior C2C and W2 transfer talent—and misunderstanding I-94 expiration or employer-tie rules causes catastrophic compliance errors.',
    simpleExplanation:
      'Think of an H-1B visa like an employee badge tied to ONE sponsoring company. Form I-797A is the approval notice from USCIS, and the bottom tear-off portion (or CBP online printout) is Form I-94—which tells you the exact "Admit Until Date" and current legal class of admission inside the US.',
    realWorldExample:
      'An H-1B Senior Cloud Engineer works for Consulting Firm X (which holds their I-797A). You can either place them on C2C by signing an MSA with Consulting Firm X, OR—if the client wants W2—your agency’s immigration team must file an H-1B Transfer petition first.',
    practicalScenario:
      'You check a candidate’s visa stamp and see it expired last year, BUT their newest I-797A has an updated Form I-94 valid for 2 more years. Because Form I-94 (not the passport visa stamp) governs lawful US stay, they remain in valid status inside the US.',
    dailyUsage:
      'Check whether the role permits C2C with the current H-1B employer or requires an H-1B transfer onto W2, and verify I-797A / I-94 expiration dates carefully.',
    terminology: [
      {
        term: 'Form I-94',
        definition: 'CBP/USCIS Arrival-Departure Record specifying exact visa class of admission and "Admit Until Date" in the US.',
      },
      {
        term: 'Form I-797A vs. I-797B',
        definition: 'I-797A includes a replacement I-94 at the bottom (in-US extension/transfer); I-797B has no I-94 (requires consular stamping/entry).',
      },
      {
        term: 'H-1B Portability / Transfer',
        definition: 'Filing a new H-1B petition by a new employer; under AC21 rules, the worker can often begin upon USCIS receipt notice.',
      },
      {
        term: 'LCA (Labor Condition Application)',
        definition: 'DOL filing by the sponsoring employer guaranteeing prevailing wage and worksite location compliance.',
      },
    ],
    fresherQuestions: [
      'What exact two pieces of information does Form I-94 specify?',
      'Can an H-1B holder work for a second agency on W2 without filing a transfer or concurrent H-1B?',
      'Why does a passport visa stamp expiring NOT automatically mean the consultant is out of status inside the US?',
    ],
    commonMistakes: [
      'Thinking an H-1B consultant can join your W2 payroll immediately without an H-1B transfer petition.',
      'Confusing the passport visa stamp (travel entry document) with Form I-94 (legal stay duration).',
      'Ignoring worksite location changes that may require an H-1B Amendment / new LCA.',
    ],
    interviewQuestions: [
      {
        question: 'What does Form I-94 specify, and why do recruiters check it?',
        answer:
          'Form I-94 specifies a nonimmigrant’s official Class of Admission (e.g., H-1B, F-1, L-1) and Admit Until Date (how long they are lawfully permitted to remain in the US). It confirms active in-country status regardless of whether a passport travel stamp has expired.',
      },
      {
        question: 'Explain H-1B in simple language for a beginner.',
        answer:
          'H-1B is a work visa sponsored by one specific US employer for a specialty bachelor’s-level job (like Software Engineer). The consultant can only be paid on W2 by that sponsoring employer unless another employer files an H-1B transfer—or your firm works C2C through their current H-1B employer.',
      },
    ],
    revisionNotes: [
      'I-94 = Class of Admission + Admit Until Date.',
      'H-1B is employer-specific (C2C via sponsor OR H-1B Transfer for new W2).',
      'Always verify current USCIS/DOL portability & amendment compliance.',
    ],
    practiceExercise: {
      prompt:
        'A Senior .NET Developer is on H-1B with Employer ABC. Your client allows C2C and W2, and the role is Hybrid in Plano, TX. Explain both compliant ways you could place this developer.',
      expectedKeywords: ['C2C', 'transfer', 'I-797A', 'LCA'],
      sampleSolution:
        'Option 1 (C2C): Keep the developer on Employer ABC’s H-1B payroll and sign a Corp-to-Corp MSA/PO with Employer ABC (who verifies LCA/amendment for Plano, TX). Option 2 (W2): Have our staffing firm file an H-1B Transfer + Plano TX LCA before onboarding them directly onto our W2.',
      hint: 'Compare C2C through the existing employer vs. filing an H-1B transfer to W2.',
    },
    knowledgeAssessment: [
      {
        id: 'm5-q1',
        question: 'What does Form I-94 specify for a nonimmigrant worker inside the US?',
        options: [
          'Minimum hourly bill rate',
          'Official Class of Admission and Admit Until Date (authorized stay)',
          'University GPA',
          'State corporate tax ID',
        ],
        correctIndex: 1,
        explanation: 'Form I-94 records admission category (like H-1B) and the authorized stay expiration date.',
        topicArea: 'visas',
      },
      {
        id: 'm5-q2',
        question: 'Which document is an H-1B approval notice that includes an updated Form I-94 at the bottom?',
        options: ['Form I-20', 'Form I-797A', 'Form W-9', 'Form I-983'],
        correctIndex: 1,
        explanation: 'I-797A contains the attached replacement I-94; I-797B does not.',
        topicArea: 'visas',
      },
    ],
    visaBreakdown: {
      classification: 'H-1B Specialty Occupation (6-year standard limit, extendable via I-140)',
      employmentAuthorization: 'Employer-specific ONLY; cannot work 1099 or unauthorized side jobs.',
      importantDocuments: ['Form I-797A Notice of Action', 'Current Form I-94', 'Certified LCA', 'Valid Passport'],
      employerRestrictions: 'Worksite/role changes may require LCA & H-1B amendment; transfers require USCIS filing.',
      recruiterVerificationResponsibilities: 'Verify sponsor/tax-term fit (C2C vs transfer) and refer legal questions to immigration counsel/USCIS.',
    },
  },
  {
    id: 'decoding-it-jds-tech-stacks',
    order: 6,
    title: 'Decoding IT Job Descriptions: Frontend, Backend, Java & .NET',
    level: 'Beginner',
    topicArea: 'tech_stacks',
    estimatedMinutes: 22,
    prerequisites: ['us-it-recruitment-basics'],
    whatItMeans:
      'Understanding core software engineering layers—Frontend UI, Backend APIs, and Databases—and how Java and Microsoft .NET stacks fit together in enterprise JDs.',
    whyLearnIt:
      'Freshers often treat every keyword equally. Knowing what a Java Developer or .NET Developer actually builds lets you spot fake buzzword resumes immediately.',
    simpleExplanation:
      'Imagine a restaurant. The Frontend (React, Angular) is the dining room and menu the customer interacts with. The Backend (Java Spring Boot or C# .NET Core) is the kitchen cooking the order and enforcing business rules. The Database (SQL Server, PostgreSQL, Oracle) is the pantry storing every order and ingredient.',
    realWorldExample:
      'A JD asks for a "Java Microservices Developer." You look for Spring Boot, REST APIs, and cloud deployment—not someone who only built static HTML/CSS websites.',
    practicalScenario:
      'Your Account Manager hands you a JD with 25 tools listed. You separate the core 4 Mandatory skills (e.g., Java 17, Spring Boot, Microservices, PostgreSQL) from Nice-to-Have Desirable skills (e.g., GraphQL) before sourcing.',
    dailyUsage:
      'Read any JD top-to-bottom in 3 minutes, label Mandatory vs. Desirable skills, and check that a candidate’s recent projects show hands-on implementation—not just a Skills header list.',
    terminology: [
      {
        term: 'Java Developer (J2EE / Spring Boot)',
        definition: 'Backend engineer writing enterprise services in Java using Spring Boot, Hibernate/JPA, Maven/Gradle, and REST APIs.',
      },
      {
        term: '.NET Developer (C# / .NET Core / .NET 8)',
        definition: 'Microsoft-stack engineer building Web APIs and web apps using C#, ASP.NET Core, Entity Framework, and SQL Server/Azure.',
      },
      {
        term: 'Full-Stack Developer',
        definition: 'Engineer comfortable building both UI screens (React/Angular) and backend APIs + database queries.',
      },
      {
        term: 'Microservices & REST API',
        definition: 'Modern architecture breaking huge apps into small, independently deployable services talking over HTTP JSON APIs.',
      },
    ],
    fresherQuestions: [
      'What does a Java Developer actually do on a project?',
      'Why is C# / .NET Core typically paired with SQL Server and Microsoft Azure?',
      'How do you tell if a candidate genuinely used Spring Boot vs. just copying it into a skills box?',
    ],
    commonMistakes: [
      'Confusing Java with JavaScript (completely different languages!).',
      'Searching for obsolete frameworks (Struts/VB6) when the JD specifies modern .NET 8 or Spring Boot.',
      'Rejecting a strong Java candidate only because they lack 1 minor desirable UI library.',
    ],
    interviewQuestions: [
      {
        question: 'What does a Java Developer do, and how do you spot a real one on a resume?',
        answer:
          'A Java Developer builds secure, scalable server-side applications and APIs (commonly banking, insurance, or retail platforms). On a real resume, you see Java versions (Java 11/17/21), Spring Boot/MVC, Hibernate/JPA, Kafka or RabbitMQ, Maven/Gradle, and JUnit testing inside recent project bullet points—not just listed at the top.',
      },
    ],
    revisionNotes: [
      'Java != JavaScript.',
      'Java Backend: Spring Boot, Microservices, Hibernate, Kafka.',
      '.NET Backend: C#, ASP.NET Core, Entity Framework, SQL Server, Azure.',
    ],
    practiceExercise: {
      prompt:
        'You receive a Senior Java JD listing Java 17, Spring Boot, REST APIs, PostgreSQL as required, and Docker/GraphQL as preferred. Which 3 terms must appear in the candidate’s last 2 projects?',
      expectedKeywords: ['Java', 'Spring Boot', 'REST', 'PostgreSQL'],
      sampleSolution:
        'Look for Java (11/17+), Spring Boot (building microservices/REST APIs), and PostgreSQL/relational database integration in the last 2 project descriptions. Treat Docker and GraphQL as bonus differentiators.',
      hint: 'Focus on the mandatory backend language, framework, and database.',
    },
    knowledgeAssessment: [
      {
        id: 'm6-q1',
        question: 'Which framework is most standard for modern enterprise Java backend microservices?',
        options: ['Entity Framework', 'Spring Boot', 'Angular', 'ABAP'],
        correctIndex: 1,
        explanation: 'Spring Boot is the dominant framework for Java microservices.',
        topicArea: 'tech_stacks',
      },
      {
        id: 'm6-q2',
        question: 'Is Java the same programming language as JavaScript?',
        options: [
          'Yes, they are different versions of the same language',
          'No, Java is primarily a compiled backend/enterprise language while JavaScript runs browsers and Node.js',
        ],
        correctIndex: 1,
        explanation: 'Java and JavaScript are completely separate languages despite similar names.',
        topicArea: 'tech_stacks',
      },
    ],
    technicalBreakdown: {
      whatItDoes: 'Builds interactive web user interfaces and high-volume backend business logic APIs backed by relational databases.',
      whereItIsUsed: 'Enterprise banking, healthcare billing, e-commerce checkouts, and SaaS portals.',
      professionalsWhoWorkWithIt: 'Java Developers, .NET Developers, Frontend React/Angular Engineers, and Full-Stack Engineers.',
      howToSpotOnResume: 'Look inside the Experience bullets of the last 2 jobs for concrete actions ("Designed RESTful microservices in Spring Boot..." or "Migrated legacy WCF to .NET 8 Web API...").',
    },
  },
  {
    id: 'enterprise-erp-sap-and-databases',
    order: 7,
    title: 'Enterprise ERP & Databases: SAP ABAP, Functional, DBA vs Apps DBA',
    level: 'Intermediate',
    topicArea: 'tech_stacks',
    estimatedMinutes: 24,
    prerequisites: ['decoding-it-jds-tech-stacks'],
    whatItMeans:
      'Large corporations run finance, supply chain, and HR on ERP platforms like SAP, supported by specialized SAP Functional, SAP ABAP, Core DBA, and Oracle Apps DBA professionals.',
    whyLearnIt:
      'ERP and database roles pay high bill rates, and confusing an SAP Functional consultant with an ABAP programmer—or a Core DBA with an Apps DBA—gets your submissions instantly rejected.',
    simpleExplanation:
      'Think of SAP like an airline cockpit. The SAP Functional Consultant (FICO, MM, SD) understands business rules and flips configuration switches without writing code. The SAP ABAP Developer writes custom code inside SAP when standard settings aren’t enough. Meanwhile, a Core DBA tunes and backs up the database engine itself, while an Oracle Apps DBA manages the entire Oracle E-Business Suite application tier plus database patching and cloning.',
    realWorldExample:
      'A manufacturing client needs an SAP FICO Functional Consultant for S/4HANA tax configuration. Sending an SAP ABAP programmer fails because the client wants accounting process design, not custom ALV reports.',
    practicalScenario:
      'A JD asks for an "Oracle Apps DBA (EBS R12.2)." You verify hands-on adpatch/adop patching, RMAN cloning, Concurrent Managers, and WebLogic—not merely writing SELECT SQL queries.',
    dailyUsage:
      'Always ask SAP candidates: "Are you Functional, Technical (ABAP), or Basis?" and ask DBAs: "Core Database Administration or Oracle E-Business Suite Apps DBA?"',
    terminology: [
      {
        term: 'SAP ABAP',
        definition: 'SAP’s proprietary programming language used by technical developers to build RICEFW objects (Reports, Interfaces, Conversions, Enhancements, Forms, Workflows).',
      },
      {
        term: 'SAP Functional Consultant',
        definition: 'Business-process specialist configuring SAP modules like FICO (Finance), SD (Sales), MM (Materials), or SuccessFactors without deep ABAP coding.',
      },
      {
        term: 'Core DBA',
        definition: 'Database Administrator managing database installation, SQL performance tuning, backup/recovery (RMAN), RAC/AlwaysOn clustering, and security.',
      },
      {
        term: 'Apps DBA (Oracle Apps DBA)',
        definition: 'Specialized administrator supporting Oracle E-Business Suite (EBS R12) application tiers, WebLogic, Concurrent Managers, patching (adop), and instance cloning.',
      },
    ],
    fresherQuestions: [
      'What does RICEFW mean on an SAP ABAP developer resume?',
      'What is the core difference between an SAP Functional Consultant and an SAP ABAP Consultant?',
      'What separates an Oracle Core DBA from an Oracle Apps DBA?',
    ],
    commonMistakes: [
      'Submitting a SQL Data Analyst or Developer when the client asked for a production DBA.',
      'Confusing Core Oracle DBA with Oracle Apps DBA (EBS R12 patching/cloning).',
      'Mixing up SAP Functional (FICO/SD/MM) with SAP ABAP (technical coding) or Basis (admin).',
    ],
    interviewQuestions: [
      {
        question: 'What is the difference between a DBA and an Apps DBA?',
        answer:
          'A Core DBA focuses on the database engine itself—tablespaces, backup/recovery, performance tuning, and high availability (RAC/Data Guard). An Apps DBA (commonly Oracle EBS Apps DBA) manages both the database AND the entire ERP application stack: WebLogic, Concurrent Managers, cloning (Rapid Clone), and EBS patching (adop/adpatch).',
      },
      {
        question: 'What does an SAP Functional Consultant do vs. SAP ABAP?',
        answer:
          'An SAP Functional Consultant gathers business requirements (like Finance/FICO or Supply Chain/MM), configures standard SAP settings, and leads UAT testing. An SAP ABAP Developer writes custom code (RICEFW—Reports, Interfaces, Conversions, Enhancements, Forms, Workflows) when standard SAP configuration needs custom logic.',
      },
    ],
    revisionNotes: [
      'SAP Functional = Business process + Configuration (FICO, MM, SD).',
      'SAP ABAP = Custom SAP coding (RICEFW, S/4HANA CDS Views, OData).',
      'Core DBA = Database internals; Apps DBA = ERP app tier + DB patching/cloning.',
    ],
    practiceExercise: {
      prompt:
        'You see a resume listing "Oracle 19c, RMAN, RAC, Data Guard, WebLogic, EBS R12.2, adop patching, Rapid Clone, Concurrent Managers." Identify which exact role this candidate fits and explain why.',
      expectedKeywords: ['Apps DBA', 'EBS', 'patching', 'Concurrent Managers'],
      sampleSolution:
        'This candidate is an Oracle Apps DBA (not just a Core DBA) because in addition to Oracle 19c/RMAN/RAC database tasks, they manage Oracle E-Business Suite (EBS R12.2), WebLogic, Concurrent Managers, Rapid Clone, and adop patching.',
      hint: 'Look at the application-tier tools like EBS R12.2, adop, and Concurrent Managers.',
    },
    knowledgeAssessment: [
      {
        id: 'm7-q1',
        question: 'Which acronym summarizes typical SAP ABAP custom development deliverables?',
        options: ['CRUD', 'RICEFW', 'FICA', 'ACID'],
        correctIndex: 1,
        explanation: 'RICEFW stands for Reports, Interfaces, Conversions, Enhancements, Forms, and Workflows.',
        topicArea: 'tech_stacks',
      },
      {
        id: 'm7-q2',
        question: 'Which task is unique to an Oracle Apps DBA compared to a standard Core DBA?',
        options: [
          'Running SQL queries',
          'Managing Oracle EBS R12 Concurrent Managers, WebLogic, and adop application patching',
          'Taking backups',
          'Creating database indexes',
        ],
        correctIndex: 1,
        explanation: 'Apps DBAs administer the EBS application middleware and patching tools on top of the database.',
        topicArea: 'tech_stacks',
      },
    ],
    technicalBreakdown: {
      whatItDoes: 'Runs core company finance, inventory, HR, and mission-critical database infrastructure.',
      whereItIsUsed: 'Fortune 500 manufacturing, retail, energy, healthcare, and public-sector enterprises.',
      professionalsWhoWorkWithIt: 'SAP Functional (FICO/MM/SD), SAP ABAP Developers, SAP Basis, Core DBAs, and Oracle Apps DBAs.',
      howToSpotOnResume: 'Verify specific module codes (FICO/MM/SD), RICEFW/OData for ABAP, or EBS R12.2 / adop / Concurrent Managers for Apps DBA.',
    },
  },
  {
    id: 'cloud-devops-and-data-stacks',
    order: 8,
    title: 'Cloud, DevOps, QA Automation & Data Engineering Stacks',
    level: 'Intermediate',
    topicArea: 'tech_stacks',
    estimatedMinutes: 20,
    prerequisites: ['decoding-it-jds-tech-stacks'],
    whatItMeans:
      'Modern IT teams rely on Cloud infrastructure (AWS, Azure, GCP), DevOps CI/CD pipelines (Docker, Kubernetes, Terraform), QA Automation, and Data Engineering pipelines.',
    whyLearnIt:
      'Almost every contemporary JD includes Cloud or CI/CD requirements. Knowing which role builds pipelines vs. writes tests vs. moves big data helps you screen candidates accurately.',
    simpleExplanation:
      'Software Developers write the app code. DevOps Engineers build automated conveyor belts (CI/CD with Jenkins/GitHub Actions, Docker containers, Kubernetes, Terraform) so code reaches Cloud servers safely. QA Automation Engineers write scripts (Selenium, Playwright, Cypress) to automatically catch bugs before users see them. Data Engineers build pipelines (Python, SQL, Spark, Snowflake) to clean and organize company data.',
    realWorldExample:
      'A Cloud DevOps JD requires Terraform + Kubernetes (EKS) + AWS. A developer who only deployed code via click-buttons in AWS Console without Infrastructure-as-Code (Terraform) will fail technical screening.',
    practicalScenario:
      'A candidate calls themselves "QA Automation" but their resume only describes writing manual Excel test cases without Selenium, Java/Python, or API automation (RestAssured/Postman). You probe hands-on scripting before submitting.',
    dailyUsage:
      'Distinguish Manual QA from SDET/Automation QA, DevOps (Terraform/K8s/CI-CD) from basic Helpdesk SysAdmins, and Data Engineers from BI Report viewers.',
    terminology: [
      {
        term: 'CI/CD (Continuous Integration / Delivery)',
        definition: 'Automated pipelines (Jenkins, Azure DevOps, GitHub Actions) that build, test, and deploy code changes.',
      },
      {
        term: 'Docker & Kubernetes (K8s / AKS / EKS)',
        definition: 'Containerization packaging apps consistently and orchestrating them across cloud clusters.',
      },
      {
        term: 'Terraform (IaC)',
        definition: 'Infrastructure-as-Code tool creating cloud servers, networks, and databases via repeatable code files.',
      },
      {
        term: 'SDET / QA Automation',
        definition: 'Quality engineer writing automated UI and API test scripts using Java/Python/TypeScript with Selenium, Playwright, or Cypress.',
      },
    ],
    fresherQuestions: [
      'What is the difference between Manual QA and QA Automation (SDET)?',
      'Why do DevOps JDs emphasize Terraform and Kubernetes?',
      'What separates a Data Engineer from a Data Analyst?',
    ],
    commonMistakes: [
      'Submitting Manual QA testers to an SDET automation coding role.',
      'Confusing basic AWS EC2 user experience with Terraform Infrastructure-as-Code.',
      'Sending a helpdesk technician for a Kubernetes/CI-CD DevOps Engineer role.',
    ],
    interviewQuestions: [
      {
        question: 'How do you quickly differentiate a DevOps Engineer from a Software Developer?',
        answer:
          'Developers focus on writing application features and business logic (Java, C#, React), whereas DevOps Engineers automate cloud provisioning (Terraform), container orchestration (Docker/Kubernetes), observability, and CI/CD deployment pipelines.',
      },
    ],
    revisionNotes: [
      'DevOps = CI/CD + Containers (Docker/K8s) + IaC (Terraform) + Cloud.',
      'QA Automation = Coding test suites (Selenium, Playwright, RestAssured).',
      'Data Engineer = ETL/ELT pipelines (Python, SQL, Spark, Snowflake/Databricks).',
    ],
    practiceExercise: {
      prompt:
        'A JD requires "QA Automation Engineer with Java, Selenium, RestAssured, and CI/CD." List 2 questions to separate real automation engineers from manual testers.',
      expectedKeywords: ['framework', 'RestAssured', 'Jenkins', 'coded'],
      sampleSolution:
        '1. Did you build or maintain the Java + Selenium Page Object Model automation framework from scratch? 2. Show me an example of how you automated REST API validation with RestAssured inside Jenkins/CI-CD.',
      hint: 'Ask about coding frameworks, API automation, and CI integration.',
    },
    knowledgeAssessment: [
      {
        id: 'm8-q1',
        question: 'Which tool is an Infrastructure-as-Code (IaC) standard used by Cloud DevOps engineers?',
        options: ['Terraform', 'SAP FICO', 'Postman', 'Excel'],
        correctIndex: 0,
        explanation: 'Terraform provisions cloud infrastructure declaratively using code.',
        topicArea: 'tech_stacks',
      },
    ],
    technicalBreakdown: {
      whatItDoes: 'Automates cloud hosting, deployment pipelines, automated quality testing, and scalable data workflows.',
      whereItIsUsed: 'Cloud migrations, SaaS platforms, fintech reliability teams, and analytics organizations.',
      professionalsWhoWorkWithIt: 'Cloud/DevOps Engineers, SREs, SDETs, QA Automation Engineers, and Data Engineers.',
      howToSpotOnResume: 'Check for specific IaC/pipeline tools (Terraform, Helm, EKS/AKS, Jenkinsfiles) or coding frameworks (Selenium/Playwright/PySpark).',
    },
  },
  {
    id: 'boolean-search-mastery',
    order: 9,
    title: 'Boolean Search Mastery: Logic, Synonyms & X-Ray',
    level: 'Advanced',
    topicArea: 'boolean',
    estimatedMinutes: 25,
    prerequisites: ['decoding-it-jds-tech-stacks'],
    whatItMeans:
      'Boolean search is a structured query technique using logical operators (AND, OR, NOT), quotation marks, and parentheses to pull exact matching resumes from Dice, Monster, LinkedIn, and ATS databases.',
    whyLearnIt:
      'Typing plain English keywords into a job board returns thousands of irrelevant resumes. Clean Boolean queries cut sourcing time by 70% and surface hidden passive talent.',
    simpleExplanation:
      'Think of Boolean like ordering a customized meal. Parentheses with OR group acceptable substitutes—("C#" OR "C Sharp") means either spelling works. AND connects mandatory ingredients—must have Backend AND Database AND Cloud. Quotation marks ("SQL Server") force an exact phrase match. NOT removes things you hate—NOT ("Intern" OR "Helpdesk").',
    realWorldExample:
      'Bad query: C# .NET Azure SQL Developer Intern. Good query: ("C#" OR ".NET Core" OR ".NET 8") AND ("Web API" OR "ASP.NET") AND ("SQL Server" OR "T-SQL") AND Azure NOT ("Intern" OR "Helpdesk").',
    practicalScenario:
      'Your first Boolean string returns only 4 candidates in Dallas. You broaden synonyms using OR—("Microservices" OR "REST API" OR "Web Services") and ("AWS" OR "Azure" OR "Cloud")—instantly expanding your qualified pipeline.',
    dailyUsage:
      'Always keep AND, OR, NOT in ALL CAPS, wrap every OR group in matching parentheses (), quote multi-word phrases, and run quick X-Ray site:linkedin.com/in searches when job boards dry up.',
    terminology: [
      {
        term: 'AND Operator',
        definition: 'Narrows results—every term connected by AND must appear in the resume.',
      },
      {
        term: 'OR Operator',
        definition: 'Broadens results with synonyms or alternate spellings inside parentheses: ("K8s" OR "Kubernetes").',
      },
      {
        term: 'NOT Operator (or - in Google)',
        definition: 'Excludes irrelevant titles or technologies (e.g., NOT ("Intern" OR "Java")).',
      },
      {
        term: 'Quotation Marks "" & Parentheses ()',
        definition: 'Quotes lock exact phrases ("Spring Boot"); parentheses force OR groups to evaluate cleanly before AND.',
      },
    ],
    fresherQuestions: [
      'Why must AND, OR, and NOT always be capitalized in Boolean strings?',
      'What happens if you forget parentheses around an OR group combined with AND?',
      'Give 3 synonyms you would OR-group for a ".NET Core" developer.',
    ],
    commonMistakes: [
      'Using lowercase "and"/"or" which many ATS/job boards treat as plain ignored words.',
      'Forgetting parentheses around OR blocks, corrupting search logic.',
      'Stuffing 15 nice-to-have skills with AND so zero resumes match.',
    ],
    interviewQuestions: [
      {
        question: 'Write a clean Boolean search string for a Senior Java Microservices Developer with AWS and Kafka, excluding Interns and .NET.',
        answer:
          '("Java 11" OR "Java 17" OR Java) AND ("Spring Boot" OR Microservices) AND ("REST API" OR RESTful) AND Kafka AND AWS NOT (Intern OR Junior OR ".NET")',
      },
    ],
    revisionNotes: [
      'AND, OR, NOT MUST be UPPERCASE.',
      'Always wrap OR synonyms in parentheses: ("A" OR "B").',
      'Use quotes for multi-word phrases: "SQL Server".',
      'Build from 3–4 mandatory groups first, then refine.',
    ],
    practiceExercise: {
      prompt:
        'Write a valid Boolean search string for a Senior .NET Cloud Developer requiring C#/.NET Core, Web API, SQL Server, and Azure while excluding Intern and Java-only roles.',
      expectedKeywords: ['AND', 'OR', 'NOT', 'Azure'],
      sampleSolution:
        '("C#" OR ".NET Core" OR ".NET 8") AND ("Web API" OR "ASP.NET Core") AND ("SQL Server" OR "T-SQL") AND Azure NOT (Intern OR Junior OR Java)',
      hint: 'Group synonyms with OR inside parentheses, link required pillars with AND, exclude with NOT.',
    },
    knowledgeAssessment: [
      {
        id: 'm9-q1',
        question: 'Which Boolean syntax properly groups synonyms for an exact phrase match?',
        options: [
          'Spring Boot or Microservices',
          '("Spring Boot" OR "Microservices")',
          '[Spring Boot AND Microservices]',
          'Spring + Boot',
        ],
        correctIndex: 1,
        explanation: 'Exact phrases belong in quotes, synonyms use uppercase OR, and groups belong in parentheses.',
        topicArea: 'boolean',
      },
      {
        id: 'm9-q2',
        question: 'What happens if you add 12 mandatory skills with AND instead of focusing on 3–4 core skills?',
        options: [
          'You get more resumes',
          'Your search becomes overly restrictive and misses great candidates who worded skills differently',
        ],
        correctIndex: 1,
        explanation: 'Over-constraining with too many AND clauses shrinks results toward zero.',
        topicArea: 'boolean',
      },
    ],
  },
  {
    id: 'resume-evaluation-and-screening',
    order: 10,
    title: 'Resume Evaluation, Fake Resume Red Flags & Screening Calls',
    level: 'Advanced',
    topicArea: 'screening',
    estimatedMinutes: 25,
    prerequisites: ['boolean-search-mastery', 'work-visas-h1b-i94-transfers'],
    whatItMeans:
      'Evaluating resumes beyond keyword density—checking recent project depth, timeline consistency, location, rate, and conducting structured candidate screening calls.',
    whyLearnIt:
      'Keyword-matched resumes can still fail client interviews if the candidate only touched a skill 5 years ago, padded buzzwords, lacks genuine project ownership, or mismatches rate/location.',
    simpleExplanation:
      'A resume is an advertisement; your screening call is the inspection. First scan the top summary and last 2 jobs (last 2–3 years of hands-on tools). Then call the candidate and ask open-ended project questions ("Walk me through the most recent API you built in .NET 8") rather than yes/no questions.',
    realWorldExample:
      'A resume lists "Azure AKS" in the top Skills box, but none of the 4 project sections mention Kubernetes or Azure. On the screening call, the candidate admits they only read about AKS in a tutorial.',
    practicalScenario:
      'Before submitting any candidate to FinHealth Systems, you verify 6 items: core tech depth in recent projects, exact work auth & tax term, city/hybrid commute fit, pay rate alignment, start notice, and written RTR.',
    dailyUsage:
      'Follow a 5-part screening script: Greeting & Role Pitch -> Deep Project Tech Probing -> Work Auth & Location Check -> Pay Rate & Availability Lock -> Next Steps & RTR.',
    terminology: [
      {
        term: 'Open-Ended Probing',
        definition: 'Asking "How did you implement..." or "Walk me through..." so candidates cannot simply answer "Yes."',
      },
      {
        term: 'Skill Recency',
        definition: 'Confirming mandatory skills were used within the last 1–3 years rather than 8 years ago.',
      },
      {
        term: 'Submission Package',
        definition: 'The recruiter’s structured summary + tailored resume + rate + work auth + RTR sent to the Account Manager or VMS.',
      },
      {
        term: 'Proxy / Resume Padding Red Flags',
        definition: 'Unexplained overlapping locations, copy-pasted identical bullet points across unrelated clients, or inability to describe recent work.',
      },
    ],
    fresherQuestions: [
      'Why are yes/no technical questions ("Do you know Azure?") ineffective during screening?',
      'Which 6 checks must pass before submitting any candidate?',
      'How do you detect resume keyword stuffing during a 10-minute call?',
    ],
    commonMistakes: [
      'Only checking the Skills Summary box instead of actual recent Project bullets.',
      'Skipping location/onsite hybrid confirmation until after the client schedules an interview.',
      'Asking "Do you know SQL?" and accepting "Yes" without asking what version/tasks they ran.',
    ],
    interviewQuestions: [
      {
        question: 'Walk me through your end-to-end candidate screening call structure.',
        answer:
          '1. Build rapport and pitch role title, location/hybrid model, and duration. 2. Probe the most recent 1–2 projects with open-ended technical questions matching mandatory JD skills. 3. Confirm work authorization and tax term neutrally. 4. Align hourly pay rate, notice period, and interview availability. 5. Send job summary for written RTR.',
      },
    ],
    revisionNotes: [
      'Check recent 2 projects, NOT just the top skills box.',
      'Ask "How" and "Tell me about" instead of "Do you know?".',
      'Lock 5 P’s/pillars: Tech, Work Auth, Location, Rate, Availability + RTR.',
    ],
    practiceExercise: {
      prompt:
        'Draft 3 open-ended screening questions to verify a .NET Developer actually built production ASP.NET Core Web APIs and Azure services recently.',
      expectedKeywords: ['Walk me through', 'API', 'SQL', 'Azure'],
      sampleSolution:
        '1. Walk me through the architecture of the most recent ASP.NET Core Web API you built—how did you handle authentication and error logging? 2. How did you optimize slow Entity Framework or SQL Server queries in production? 3. Tell me about how you deployed and monitored that service in Microsoft Azure.',
      hint: 'Start questions with "Walk me through", "How did you", or "Tell me about".',
    },
    knowledgeAssessment: [
      {
        id: 'm10-q1',
        question: 'Where should a recruiter look FIRST to verify true hands-on skill depth on a resume?',
        options: [
          'The font style',
          'Recent project experience descriptions from the last 1–3 years',
          'Hobbies section',
          'Top keyword summary block alone',
        ],
        correctIndex: 1,
        explanation: 'Top skills boxes are frequently padded; recent project bullet points reveal genuine hands-on usage.',
        topicArea: 'screening',
      },
      {
        id: 'm10-q2',
        question: 'Which question style best uncovers whether a candidate actually performed the work?',
        options: [
          '"Do you have 5 years of SQL?"',
          '"Walk me through a slow SQL query you tuned in your last project and what changed."',
          '"Is SQL easy for you?"',
        ],
        correctIndex: 1,
        explanation: 'Open-ended behavioral and technical probing reveals real execution depth.',
        topicArea: 'screening',
      },
    ],
  },
  {
    id: 'rate-negotiation-and-submissions',
    order: 11,
    title: 'Rate Negotiation, Margins & Winning Client Submissions',
    level: 'Advanced',
    topicArea: 'tax_rates',
    estimatedMinutes: 20,
    prerequisites: ['resume-evaluation-and-screening'],
    whatItMeans:
      'Structuring competitive hourly pay rates that keep your agency margin healthy while writing crisp, persuasive submission summaries that help Account Managers and clients say Yes to interviews.',
    whyLearnIt:
      'Great candidates get rejected or ghosted if rates are unaligned, margins go negative after W2 burden, or your submission email buries why the candidate matches the JD.',
    simpleExplanation:
      'Never quote the maximum budget on your first offer—anchor safely below target max so there is room to negotiate if a top candidate counters. And when submitting, give the Hiring Manager a 5-line executive snapshot proving exact skill match, location, work auth, availability, and rate right at the top of the email.',
    realWorldExample:
      'Client Bill Rate is $96/hr. Your target W2 max is $68/hr (~$80.24 loaded at 18% burden). You open at $64–$66/hr W2, preserving $16–$18/hr gross margin and flexibility if a strong local candidate requests $68/hr.',
    practicalScenario:
      'A consultant demands $78/hr W2 on a $96/hr bill rate ($92.04 loaded cost -> only $3.96 margin). You politely discuss switching to C2C if eligible, explaining total compensation value, or sourcing within target range.',
    dailyUsage:
      'Verify margin math before promising any rate, capture complete candidate availability windows for L1/L2 interviews, and format every submission cleanly without confidential client markups.',
    terminology: [
      {
        term: 'Gross Margin ($ & %)',
        definition: 'Client Bill Rate minus Loaded Pay Cost. Healthy staffing desks typically target 18–25%+ gross margin.',
      },
      {
        term: 'Rate Confirmation / Lock',
        definition: 'Written agreement from the candidate/vendor confirming the exact hourly rate prior to client submission.',
      },
      {
        term: 'Executive Submission Summary',
        definition: 'Top-of-email summary highlighting Candidate Name, City/State, Visa, Rate, Notice Period, and bulleted JD-to-Experience proof.',
      },
    ],
    fresherQuestions: [
      'Why should you never reveal the client’s Bill Rate to a candidate?',
      'What details belong in a crisp 6-line Submission Summary?',
      'How do you respond professionally if a candidate’s rate is $10/hr over budget?',
    ],
    commonMistakes: [
      'Submitting a candidate without locking their exact W2/C2C hourly rate in writing.',
      'Neglecting to check gross margin percentage after W2 payroll burden.',
      'Sending a blank email with only a resume attachment and no summary.',
    ],
    interviewQuestions: [
      {
        question: 'How do you write a high-converting candidate submission summary?',
        answer:
          'Lead with a structured profile header (Name, Location, Work Auth, Tax Term, Rate, Start Availability, RTR Confirmed), followed by a concise 4-line bullet matrix mapping each mandatory JD skill directly to the candidate’s years and recent project proof.',
      },
    ],
    revisionNotes: [
      'Margin = Bill Rate - Loaded Cost (Pay Rate × Burden if W2).',
      'Always lock rate + RTR in writing before submission.',
      'Never disclose confidential client Bill Rate.',
    ],
    practiceExercise: {
      prompt:
        'Client Bill Rate is $96/hr. Target margin is at least $15/hr on W2 (18% burden). Calculate the highest W2 pay rate you can offer without dropping below $15/hr margin.',
      expectedKeywords: ['68', '81', '1.18', 'margin'],
      sampleSolution:
        'Max Loaded Cost = $96 - $15 = $81/hr. Divide by 1.18 burden: $81 / 1.18 = $68.64/hr -> Keep W2 offer capped at $68/hr (ideally opening at $64–$66/hr).',
      hint: 'Subtract $15 target margin from $96, then divide by 1.18.',
    },
    knowledgeAssessment: [
      {
        id: 'm11-q1',
        question: 'Which item should NEVER be shared with a candidate during rate negotiation?',
        options: [
          'Contract duration',
          'The confidential client Bill Rate',
          'Hybrid onsite days per week',
          'Start timeline',
        ],
        correctIndex: 1,
        explanation: 'Client Bill Rates are confidential commercial terms between the staffing firm and client.',
        topicArea: 'tax_rates',
      },
    ],
  },
  {
    id: 'full-cycle-placement-and-onboarding',
    order: 12,
    title: 'Full-Cycle Execution: Interview Prep, Offers & Onboarding',
    level: 'Real-World Practice',
    topicArea: 'screening',
    estimatedMinutes: 25,
    prerequisites: ['rate-negotiation-and-submissions'],
    whatItMeans:
      'Managing the critical "last mile" of US IT recruitment—interview scheduling, technical prep calls, post-interview debriefs, offer acceptance, background/I-9 onboarding, and Day-1 start verification.',
    whyLearnIt:
      'Even after winning an interview or verbal offer, ~30% of fresher placements fall apart because of missed prep calls, slow feedback tracking, counter-offers, or failed onboarding checks.',
    simpleExplanation:
      'Submitting a resume is only halftime. Great recruiters win placements by preparing the candidate the day before the interview, debriefing within 15 minutes after the call, guiding them cleanly through offer acceptance and two-week resignation, and verifying they actually log in on Day 1.',
    realWorldExample:
      'Your candidate gets selected after an L2 panel interview. Within 24 hours, you confirm the written offer, coordinate Form I-9 and drug/background check links, confirm client laptop shipping, and check in Monday morning at 9 AM.',
    practicalScenario:
      'A candidate receives a competing counter-offer from their current project 4 days before start. Because you built trust during prep calls and addressed their long-term career goals upfront, you retain them through Day 1.',
    dailyUsage:
      'Run a structured pre-interview briefing, capture detailed post-interview debrief notes for your Account Manager, and track every compliance milestone until the candidate completes Week 1.',
    terminology: [
      {
        term: 'Pre-Interview Briefing',
        definition: '15-minute prep call reviewing interviewer names, JD focus areas, camera/audio check, and likely coding/architecture questions.',
      },
      {
        term: 'Post-Interview Debrief',
        definition: 'Immediate call after an interview to gather candidate impressions, tricky questions asked, and genuine interest level.',
      },
      {
        term: 'Onboarding & Form I-9',
        definition: 'Post-offer compliance workflow completing background screening, drug test (if required), Form I-9 work verification, and Day-1 start confirmation.',
      },
    ],
    fresherQuestions: [
      'What should you cover in a 15-minute candidate prep call the day before an interview?',
      'Why do recruiters call the candidate immediately after an interview ends?',
      'When is a placement truly finished in US IT staffing?',
    ],
    commonMistakes: [
      'Assuming "Offer Accepted" means the deal is safe and failing to follow up until Day 1.',
      'Skipping pre-interview prep calls on technical expectations or webcam etiquette.',
      'Forgetting to coordinate Form I-9 and background check deadlines ahead of start date.',
    ],
    interviewQuestions: [
      {
        question: 'Walk through what happens after a client says "Let’s interview your candidate."',
        answer:
          'Confirm candidate time slots quickly, send calendar invites with link/interviewer bios, host a prep call covering mandatory skills, debrief the candidate right after the interview, pass insights to the Account Manager, and after offer acceptance track background check, Form I-9, hardware arrival, and Day-1 start confirmation.',
      },
    ],
    revisionNotes: [
      'Prep call before every interview -> Debrief immediately after.',
      'Offer accepted is NOT start day—stay close through notice period & onboarding.',
      'Day-1 check-in + Week-1 follow-up protects retention.',
    ],
    practiceExercise: {
      prompt:
        'Outline a 4-step post-offer checklist from verbal offer acceptance through Week 1 on the job.',
      expectedKeywords: ['offer', 'background', 'I-9', 'Day 1'],
      sampleSolution:
        '1. Confirm written offer signature and exact start date. 2. Track background check, drug screen, and Form I-9 completion on time. 3. Confirm laptop/credentials delivery 48 hours before start. 4. Verify Day-1 login/check-in and complete a Friday Week-1 check-in call.',
      hint: 'Include written offer, background/I-9 compliance, equipment/start prep, and Day-1 check-in.',
    },
    knowledgeAssessment: [
      {
        id: 'm12-q1',
        question: 'When is a US IT staffing placement truly secured?',
        options: [
          'Right after sending the resume',
          'When the verbal offer is mentioned',
          'Only after onboarding/I-9 completes and the candidate successfully starts Day 1 and Week 1',
        ],
        correctIndex: 2,
        explanation: 'Deals remain at risk during background checks and notice periods until the consultant starts and settles in.',
        topicArea: 'screening',
      },
    ],
  },
];
