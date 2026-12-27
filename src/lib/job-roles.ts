export interface JobRolePreset {
  id: string;
  title: string;
  category: string;
  level: string;
  summary: string;
  jobDescription: string;
  keySkills: string[];
  starterQuestions: string[];
  exampleEmployers: string[];
}

export const JOB_ROLE_PRESETS: JobRolePreset[] = [
  // Business, Management & Operations
  {
    id: "project-operations-manager",
    title: "Project & Operations Manager",
    category: "Business & Operations",
    level: "Mid-Senior",
    summary: "Project Delivery, Budgeting, Team Leadership & Process Improvement",
    jobDescription:
      "Seeking a Project & Operations Manager to oversee end-to-end project delivery, cross-departmental coordination, budget tracking, and operational efficiency. You will manage timelines and resources, mitigate operational risks, streamline workflows, and align stakeholders to hit quarterly business KPIs.",
    keySkills: [
      "Project Management",
      "Process Optimization",
      "Budget & Resource Planning",
      "Stakeholder Communication",
      "Risk Mitigation",
      "Cross-Functional Leadership",
      "KPI & Performance Tracking",
    ],
    starterQuestions: [
      "Tell me about a complex project or operational rollout you led that was at risk of missing its deadline or budget, and how you got it back on track.",
      "How do you prioritize competing requests from different departments when team capacity is limited?",
      "Describe an operational bottleneck or inefficient process you identified and the measurable impact of the change you implemented.",
    ],
    exampleEmployers: [
      "Amazon",
      "Accenture",
      "Unilever",
      "DHL",
      "BP",
      "Capgemini",
      "Rolls-Royce",
      "Siemens",
    ],
  },
  {
    id: "supply-chain-logistics",
    title: "Supply Chain & Logistics Coordinator",
    category: "Business & Operations",
    level: "Mid-Level",
    summary: "Inventory Management, Procurement, Vendor Relations & Fulfillment",
    jobDescription:
      "Hiring a Supply Chain & Logistics Coordinator to manage inventory forecasting, supplier negotiations, freight scheduling, and warehouse fulfillment operations. You will monitor delivery SLAs, reduce shipping costs and stockouts, and ensure compliance with safety and quality standards.",
    keySkills: [
      "Inventory & Demand Planning",
      "Vendor & Carrier Negotiation",
      "ERP / WMS Systems",
      "Freight & Distribution Logistics",
      "Cost Reduction",
      "Quality & Safety Compliance",
      "Problem Solving Under Pressure",
    ],
    starterQuestions: [
      "Walk me through how you handle an unexpected supplier delay or shipment disruption that threatens customer delivery dates.",
      "How do you balance minimizing warehouse holding costs with preventing stockouts during peak seasonal demand?",
      "Tell me about a time you negotiated better terms, pricing, or lead times with a vendor or carrier.",
    ],
    exampleEmployers: [
      "DHL Supply Chain",
      "Maersk",
      "Amazon Logistics",
      "UPS",
      "FedEx",
      "Kuehne+Nagel",
      "Ocado",
      "GXO Logistics",
    ],
  },

  // Healthcare & Medical
  {
    id: "registered-nurse",
    title: "Registered Nurse (RN)",
    category: "Healthcare & Medical",
    level: "Clinical",
    summary: "Patient Care, Clinical Triage, Care Plans & Multidisciplinary Collaboration",
    jobDescription:
      "Seeking a compassionate, detail-oriented Registered Nurse to deliver high-quality patient care, perform clinical assessments, administer medications, and coordinate treatment plans with physicians and specialists. You will educate patients and families, maintain accurate EHR documentation, and uphold strict clinical safety protocols.",
    keySkills: [
      "Patient Assessment & Triage",
      "Clinical Care & Medication Safety",
      "EHR Documentation",
      "Patient & Family Advocacy",
      "Emergency Response & Calm Under Pressure",
      "Multidisciplinary Teamwork",
      "Infection Control & Compliance",
    ],
    starterQuestions: [
      "Describe a high-pressure shift where multiple patients needed urgent attention at the same time. How did you triage and prioritize care?",
      "Tell me about a time you noticed a subtle change in a patient's condition or caught a potential care error and how you advocated for the patient.",
      "How do you handle a distressed, frustrated, or non-compliant patient or family member while maintaining empathy and clinical boundaries?",
    ],
    exampleEmployers: [
      "NHS",
      "Bupa",
      "Nuffield Health",
      "Spire Healthcare",
      "Mayo Clinic",
      "Cleveland Clinic",
      "HCA Healthcare",
      "Kaiser Permanente",
    ],
  },
  {
    id: "healthcare-administrator",
    title: "Healthcare / Practice Manager",
    category: "Healthcare & Medical",
    level: "Mid-Senior",
    summary: "Clinic Operations, Patient Experience, Compliance & Staff Scheduling",
    jobDescription:
      "Looking for a Healthcare Practice Manager to lead daily clinic operations, staff scheduling, billing/revenue cycle coordination, regulatory compliance (HIPAA/clinical standards), and patient satisfaction initiatives.",
    keySkills: [
      "Healthcare Operations",
      "Regulatory & Privacy Compliance",
      "Medical Billing & Budgeting",
      "Staff Leadership & Scheduling",
      "Patient Experience Management",
      "EHR Systems Administration",
    ],
    starterQuestions: [
      "How have you improved patient wait times or clinic throughput without burning out clinical and front-desk staff?",
      "Tell me about how you ensure strict patient privacy and regulatory compliance across daily clinic workflows.",
      "Describe a conflict between clinical and administrative staff that you resolved.",
    ],
    exampleEmployers: [
      "NHS Foundation Trusts",
      "Bupa Healthcare",
      "Nuffield Health",
      "Circle Health Group",
      "HCA Healthcare UK",
      "UnitedHealth Group",
      "CVS Health",
      "Spire Healthcare",
    ],
  },

  // Finance, Accounting & Banking
  {
    id: "financial-analyst-accountant",
    title: "Financial Analyst / Accountant",
    category: "Finance & Accounting",
    level: "Mid-Senior",
    summary: "Financial Reporting, Budgeting, Forecasting, Audit & Variance Analysis",
    jobDescription:
      "Seeking a Financial Analyst / Accountant to lead monthly close processes, financial forecasting, budget variance analysis, and regulatory reporting. You will build financial models, ensure GAAP/IFRS accuracy, support internal and external audits, and advise leadership on cost optimization and investment decisions.",
    keySkills: [
      "Financial Modeling & Forecasting",
      "GAAP / IFRS Accounting",
      "Budgeting & Variance Analysis",
      "Advanced Excel & ERP Systems",
      "Audit & Internal Controls",
      "Cash Flow & P&L Management",
      "Executive Financial Presentation",
    ],
    starterQuestions: [
      "Tell me about a time your financial analysis or reconciliation uncovered a major discrepancy, cost leak, or revenue opportunity.",
      "How do you explain complex financial variances or budget constraints to non-financial department heads?",
      "Walk me through your process for ensuring accuracy under a tight month-end or year-end reporting deadline.",
    ],
    exampleEmployers: [
      "Deloitte",
      "PwC",
      "EY",
      "KPMG",
      "Barclays",
      "HSBC",
      "JPMorgan Chase",
      "Lloyds Banking Group",
    ],
  },

  // Sales, Customer Success & Retail
  {
    id: "sales-account-executive",
    title: "Sales & Account Executive",
    category: "Sales & Customer Service",
    level: "Mid-Senior",
    summary: "Consultative Selling, Pipeline Growth, Negotiation & Client Retention",
    jobDescription:
      "Hiring a results-driven Sales & Account Executive to build and close a strong sales pipeline, conduct consultative client discovery, negotiate contracts, and expand long-term customer relationships. You will consistently exceed revenue quotas while partnering with delivery teams to ensure client success.",
    keySkills: [
      "Consultative Selling & Discovery",
      "Pipeline & CRM Management",
      "Contract Negotiation & Closing",
      "Objection Handling",
      "Executive Relationship Building",
      "Account Expansion & Retention",
      "Forecasting Accuracy",
    ],
    starterQuestions: [
      "Walk me through the most challenging deal you closed—how did you uncover the buyer's core pain and overcome their biggest objection?",
      "Tell me about a quarter where your pipeline was behind target. What specific actions did you take to turn it around?",
      "How do you handle a key client who is threatening to switch to a lower-priced competitor at renewal?",
    ],
    exampleEmployers: [
      "Salesforce",
      "HubSpot",
      "Microsoft",
      "Oracle",
      "BT Business",
      "SAP",
      "Adobe",
      "Bloomberg",
    ],
  },
  {
    id: "retail-hospitality-manager",
    title: "Retail / Hospitality General Manager",
    category: "Hospitality & Retail",
    level: "Manager",
    summary: "Store/Venue Operations, Guest Experience, Staff Coaching & P&L",
    jobDescription:
      "Seeking a Retail / Hospitality General Manager to lead daily store or venue operations, drive sales and guest satisfaction scores, hire and coach frontline staff, manage inventory and labor budgets, and uphold visual merchandising and service standards.",
    keySkills: [
      "Team Coaching & Rostering",
      "Customer / Guest Experience",
      "Store P&L & Labor Cost Control",
      "Merchandising & Inventory Control",
      "De-escalation & Service Recovery",
      "Health & Safety Standards",
    ],
    starterQuestions: [
      "Tell me about a time you turned around a struggling store/venue metric—such as customer satisfaction, staff turnover, or shrinkage.",
      "How do you coach and motivate a frontline team during peak holiday rushes or short-staffed shifts?",
      "Describe a difficult customer escalation you handled and how you turned a negative experience into loyalty.",
    ],
    exampleEmployers: [
      "Tesco",
      "John Lewis Partnership",
      "Marks & Spencer",
      "Hilton",
      "Marriott International",
      "Sainsbury's",
      "Whitbread (Premier Inn)",
      "Starbucks",
    ],
  },

  // Education & Teaching
  {
    id: "teacher-educator",
    title: "Teacher / Educator",
    category: "Education & Training",
    level: "Professional",
    summary: "Lesson Planning, Classroom Management, Differentiated Instruction & Assessment",
    jobDescription:
      "Seeking a dedicated Teacher / Educator to design engaging, curriculum-aligned lessons, foster an inclusive and well-managed classroom environment, differentiate instruction for diverse learners, assess student progress, and communicate proactively with parents and school leadership.",
    keySkills: [
      "Curriculum & Lesson Planning",
      "Classroom Management",
      "Differentiated Instruction",
      "Student Assessment & Feedback",
      "Parent & Community Engagement",
      "Inclusive & Special Needs Support",
      "Educational Technology",
    ],
    starterQuestions: [
      "How do you differentiate a lesson so that both struggling learners and advanced students stay challenged and engaged?",
      "Tell me about a challenging classroom behavior situation you faced and the strategies you used to build a positive learning environment.",
      "How do you partner with parents or guardians when a student is falling behind academically or socially?",
    ],
    exampleEmployers: [
      "United Learning",
      "Ark Schools",
      "Harris Federation",
      "Nord Anglia Education",
      "Pearson Education",
      "EF Education First",
      "Cognita Schools",
      "British Council",
    ],
  },

  // Marketing, Communications & Creative
  {
    id: "marketing-brand-manager",
    title: "Marketing & Communications Manager",
    category: "Marketing & Creative",
    level: "Mid-Senior",
    summary: "Campaign Strategy, Digital & Content Marketing, Brand Positioning & ROI",
    jobDescription:
      "Looking for a Marketing & Communications Manager to plan and execute multi-channel marketing campaigns across digital, social, content, and PR. You will shape brand messaging, analyze campaign conversion and ROI metrics, manage creative budgets, and drive customer acquisition and engagement.",
    keySkills: [
      "Integrated Campaign Strategy",
      "Copywriting & Brand Storytelling",
      "Digital & Social Media Marketing",
      "Marketing Analytics & ROI Tracking",
      "Audience Segmentation",
      "Content & PR Management",
      "Cross-Functional Creative Direction",
    ],
    starterQuestions: [
      "Walk me through a marketing campaign you launched from concept to post-mortem—what worked, what didn't, and what was the measurable ROI?",
      "How do you decide where to allocate budget across organic content, paid channels, and partnerships when resources are tight?",
      "Tell me about a campaign or piece of messaging that underperformed initially and how you pivoted based on audience data.",
    ],
    exampleEmployers: [
      "Unilever",
      "Procter & Gamble",
      "WPP (Ogilvy)",
      "BBC",
      "Nike",
      "Diageo",
      "Spotify",
      "Publicis Groupe",
    ],
  },

  // Human Resources & Legal
  {
    id: "hr-people-partner",
    title: "HR Business Partner / Talent Specialist",
    category: "HR & People",
    level: "Mid-Senior",
    summary: "Talent Acquisition, Employee Relations, Performance Management & Culture",
    jobDescription:
      "Seeking an HR Business Partner / Talent Specialist to lead full-cycle recruitment, employee relations, onboarding, performance coaching, and employment law compliance. You will advise managers on organizational design, retention strategies, and workplace culture.",
    keySkills: [
      "Full-Cycle Talent Acquisition",
      "Employee Relations & Conflict Resolution",
      "Employment Law & HR Compliance",
      "Performance & Talent Management",
      "Onboarding & Retention Programs",
      "HRIS & People Analytics",
    ],
    starterQuestions: [
      "Tell me about a sensitive employee relations issue or manager-employee conflict you mediated while protecting both fairness and compliance.",
      "How have you partnered with hiring managers to fill hard-to-hire roles or improve employee retention?",
      "Describe an HR program or policy change you introduced and how you got buy-in from skeptical leaders.",
    ],
    exampleEmployers: [
      "AstraZeneca",
      "GSK",
      "Sky",
      "Lloyds Banking Group",
      "Vodafone",
      "Aviva",
      "Unilever",
      "Accenture",
    ],
  },

  // Skilled Trades, Engineering & Construction
  {
    id: "skilled-trades-technician",
    title: "Skilled Trades / Engineering Technician",
    category: "Trades & Engineering",
    level: "Experienced",
    summary: "Diagnostics, Preventive Maintenance, Safety Compliance & Field Service",
    jobDescription:
      "Hiring an experienced Skilled Trades / Engineering Technician to perform installation, preventive maintenance, fault diagnostics, and repair across commercial/industrial systems. You will read technical blueprints and schematics, adhere strictly to OSHA/safety codes, document work orders, and communicate clearly with clients and site supervisors.",
    keySkills: [
      "Fault Diagnostics & Troubleshooting",
      "Preventive & Corrective Maintenance",
      "Blueprints & Technical Schematics",
      "Health & Safety (OSHA) Compliance",
      "Quality Inspection & Testing",
      "Client & On-Site Communication",
    ],
    starterQuestions: [
      "Walk me through a complex equipment fault or on-site diagnostic problem where the root cause wasn't obvious at first.",
      "Tell me about a time on a job site when you had to stop work or push back because of a safety hazard or code violation.",
      "How do you manage your schedule and communicate with clients when an urgent emergency repair interrupts planned maintenance?",
    ],
    exampleEmployers: [
      "National Grid",
      "Balfour Beatty",
      "British Gas (Centrica)",
      "Siemens",
      "BAE Systems",
      "Rolls-Royce",
      "Kier Group",
      "Schneider Electric",
    ],
  },

  // Software & Technology
  {
    id: "software-it-engineer",
    title: "Software / IT Systems Engineer",
    category: "Technology & IT",
    level: "Mid-Senior",
    summary: "Software Development, Systems Architecture, Cloud & Technical Problem Solving",
    jobDescription:
      "Seeking a Software / IT Engineer to design, build, and maintain reliable software applications and systems infrastructure. You will collaborate with business and product stakeholders, write clean and tested code, troubleshoot production issues, and improve system security and performance.",
    keySkills: [
      "Software & Systems Architecture",
      "Application Development",
      "Databases & APIs",
      "Cloud & Security Best Practices",
      "Troubleshooting & Root-Cause Analysis",
      "Agile Team Collaboration",
    ],
    starterQuestions: [
      "Walk me through a major technical project you designed or delivered and the key trade-offs you made.",
      "Tell me about a critical system outage or production bug you diagnosed and how you prevented it from happening again.",
      "How do you translate ambiguous business requirements from non-technical stakeholders into a reliable technical solution?",
    ],
    exampleEmployers: [
      "Google",
      "Microsoft",
      "Amazon (AWS)",
      "Monzo",
      "Revolut",
      "BBC Digital",
      "ARM",
      "Cloudflare",
    ],
  },
];
