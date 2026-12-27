export interface EmployerEntry {
  name: string;
  sector: string;
  whyRelevant?: string;
}

const SECTOR_EMPLOYERS: Record<string, string[]> = {
  "Healthcare & Medical": [
    "NHS",
    "NHS England",
    "Bupa",
    "Nuffield Health",
    "Spire Healthcare",
    "Circle Health Group",
    "HCA Healthcare UK",
    "Ramsay Health Care",
    "Priory Group",
    "Cygnet Health Care",
    "Guy's and St Thomas' NHS Trust",
    "Imperial College Healthcare NHS Trust",
    "Manchester University NHS Trust",
    "University Hospitals Birmingham NHS",
    "Great Ormond Street Hospital (GOSH)",
    "Mayo Clinic",
    "Cleveland Clinic",
    "Kaiser Permanente",
    "Johns Hopkins Medicine",
    "UnitedHealth Group",
    "CVS Health",
    "Boots Healthcare",
    "Specsavers",
    "AstraZeneca",
    "GSK",
    "Pfizer",
    "Johnson & Johnson",
    "Roche",
    "Novartis",
    "Marie Curie",
    "St John Ambulance",
    "Barchester Healthcare",
    "HC-One",
    "Four Seasons Health Care",
  ],
  "Finance & Accounting": [
    "Deloitte",
    "PwC",
    "EY",
    "KPMG",
    "BDO",
    "Grant Thornton",
    "RSM UK",
    "Forvis Mazars",
    "Barclays",
    "HSBC",
    "Lloyds Banking Group",
    "NatWest Group",
    "Santander UK",
    "Standard Chartered",
    "Goldman Sachs",
    "JPMorgan Chase",
    "Morgan Stanley",
    "Bank of America",
    "Citigroup",
    "UBS",
    "Aviva",
    "Legal & General",
    "Prudential",
    "Zurich Insurance",
    "Allianz",
    "AXA",
    "Visa",
    "Mastercard",
    "American Express",
    "BlackRock",
    "Vanguard",
    "Fidelity International",
    "Schroders",
    "Experian",
    "Monzo",
    "Revolut",
    "Starling Bank",
    "Wise",
  ],
  "Business & Operations": [
    "Accenture",
    "McKinsey & Company",
    "Boston Consulting Group (BCG)",
    "Bain & Company",
    "Capgemini",
    "PA Consulting",
    "Amazon",
    "Unilever",
    "Procter & Gamble",
    "Reckitt",
    "Diageo",
    "Nestlé",
    "Coca-Cola Europacific Partners",
    "PepsiCo",
    "Shell",
    "BP",
    "Centrica",
    "Compass Group",
    "Sodexo",
    "Serco",
    "Capita",
    "Mitie",
    "Rentokil Initial",
    "Relx",
    "BT Group",
    "Vodafone",
    "Virgin Media O2",
    "Sky",
    "Rolls-Royce",
    "Siemens",
    "General Electric",
    "3M",
    "Honeywell",
    "ISS Facility Services",
  ],
  "Supply Chain & Logistics": [
    "DHL Supply Chain",
    "Maersk",
    "Amazon Logistics",
    "UPS",
    "FedEx",
    "DPD UK",
    "Evri",
    "Royal Mail",
    "Yodel",
    "Kuehne+Nagel",
    "GXO Logistics",
    "Wincanton",
    "XPO Logistics",
    "DB Schenker",
    "DSV",
    "C.H. Robinson",
    "Expeditors",
    "Ocado",
    "Tesco Distribution",
    "Sainsbury's Logistics",
    "Morrisons Logistics",
    "Asda Logistics Services",
    "M&S Supply Chain",
    "John Lewis Distribution",
    "Eddie Stobart (Culina Group)",
    "CEVA Logistics",
    "Geodis",
    "Unipart Logistics",
    "Clipper Logistics",
    "Yusen Logistics",
    "Bolloré Logistics",
    "DP World",
  ],
  "Hospitality & Retail": [
    "Tesco",
    "Sainsbury's",
    "Asda",
    "Morrisons",
    "Aldi",
    "Lidl",
    "Waitrose & Partners",
    "John Lewis Partnership",
    "Marks & Spencer",
    "Co-op",
    "Boots",
    "Superdrug",
    "Next",
    "Primark",
    "Zara (Inditex)",
    "H&M",
    "IKEA",
    "B&Q (Kingfisher)",
    "Currys",
    "Argos",
    "Harrods",
    "Selfridges",
    "Target",
    "Walmart",
    "Costco",
    "Hilton",
    "Marriott International",
    "IHG Hotels & Resorts",
    "Accor",
    "Whitbread (Premier Inn)",
    "Travelodge",
    "Starbucks",
    "Costa Coffee",
    "Pret A Manger",
    "Greggs",
    "Nando's",
    "Mitchells & Butlers",
    "Greene King",
    "JD Wetherspoon",
    "McDonald's",
  ],
  "Sales & Customer Service": [
    "Salesforce",
    "HubSpot",
    "Microsoft",
    "Oracle",
    "SAP",
    "Adobe",
    "Cisco",
    "IBM",
    "Dell Technologies",
    "HP Inc.",
    "ServiceNow",
    "Workday",
    "Zoom",
    "Atlassian",
    "DocuSign",
    "Zendesk",
    "Stripe",
    "PayPal",
    "Bloomberg",
    "Thomson Reuters",
    "LinkedIn",
    "Indeed",
    "BT Business",
    "Vodafone Business",
    "EE",
    "Sky Business",
    "Sage",
    "Xero",
    "Auto Trader",
    "Rightmove",
    "Zoopla",
    "Enterprise Mobility",
    "British Airways",
    "Virgin Atlantic",
  ],
  "Education & Training": [
    "United Learning",
    "Ark Schools",
    "Harris Federation",
    "Oasis Community Learning",
    "Outwood Grange Academies Trust",
    "Star Academies",
    "Delta Academies Trust",
    "AET (Academies Enterprise Trust)",
    "Nord Anglia Education",
    "Cognita Schools",
    "GEMS Education",
    "Inspired Education Group",
    "British Council",
    "Pearson Education",
    "Oxford University Press",
    "Cambridge University Press & Assessment",
    "EF Education First",
    "Kaplan",
    "BPP Education Group",
    "QA Ltd",
    "Multiverse",
    "Teach First",
    "The Open University",
    "University of Oxford",
    "University of Cambridge",
    "University College London (UCL)",
    "Imperial College London",
    "University of Manchester",
    "University of Edinburgh",
    "King's College London",
    "Coursera",
    "Duolingo",
  ],
  "Marketing & Creative": [
    "WPP",
    "Ogilvy",
    "Publicis Groupe",
    "Omnicom Group",
    "BBDO",
    "Dentsu",
    "Havas",
    "Interpublic Group (IPG)",
    "Saatchi & Saatchi",
    "Edelman",
    "BBC",
    "ITV",
    "Channel 4",
    "Sky Creative",
    "Disney",
    "Netflix",
    "Spotify",
    "Warner Bros. Discovery",
    "Condé Nast",
    "The Guardian",
    "Financial Times",
    "Nike",
    "Adidas",
    "Red Bull",
    "L'Oréal",
    "Estée Lauder",
    "LVMH",
    "Burberry",
    "ASOS",
    "Gymshark",
    "Unilever",
    "Diageo",
    "Mondelez International",
  ],
  "HR & People": [
    "Unilever",
    "AstraZeneca",
    "GSK",
    "Lloyds Banking Group",
    "Barclays",
    "HSBC",
    "Sky",
    "Vodafone",
    "BT Group",
    "Aviva",
    "Accenture",
    "Deloitte",
    "PwC",
    "KPMG",
    "EY",
    "Hays",
    "Randstad",
    "Adecco",
    "Robert Walters",
    "Michael Page (PageGroup)",
    "Reed",
    "ManpowerGroup",
    "Korn Ferry",
    "Mercer",
    "WTW (Willis Towers Watson)",
    "Aon",
    "John Lewis Partnership",
    "Tesco",
    "BBC",
    "NHS Employers",
    "Civil Service HR",
    "Amazon",
  ],
  "Trades & Engineering": [
    "National Grid",
    "Balfour Beatty",
    "British Gas (Centrica)",
    "Siemens",
    "BAE Systems",
    "Rolls-Royce",
    "Kier Group",
    "Morgan Sindall",
    "Laing O'Rourke",
    "Mace Group",
    "Skanska UK",
    "Vinci Construction",
    "Galliford Try",
    "Costain",
    "Amey",
    "Arup",
    "AtkinsRéalis",
    "WSP",
    "AECOM",
    "Jacobs",
    "Mott MacDonald",
    "Network Rail",
    "Transport for London (TfL)",
    "Thames Water",
    "Severn Trent",
    "United Utilities",
    "Octopus Energy",
    "EDF Energy",
    "SSE",
    "ScottishPower",
    "Schneider Electric",
    "ABB",
    "Bosch",
    "Caterpillar",
    "JCB",
    "Jaguar Land Rover",
    "Airbus",
    "Openreach",
  ],
  "Technology & IT": [
    "Google",
    "Microsoft",
    "Amazon (AWS)",
    "Apple",
    "Meta",
    "Netflix",
    "NVIDIA",
    "Cloudflare",
    "Stripe",
    "Shopify",
    "Datadog",
    "Snowflake",
    "Atlassian",
    "GitHub",
    "Monzo",
    "Revolut",
    "Wise",
    "Deliveroo",
    "Ocado Technology",
    "ARM",
    "DeepMind",
    "BBC Digital",
    "Sky Tech",
    "IBM",
    "Oracle",
    "SAP",
    "Cisco",
    "Salesforce",
    "Palantir",
    "Uber",
    "Airbnb",
    "Spotify",
    "Canva",
    "Figma",
  ],
};

// Flatten deduplicated global directory
export const ALL_REAL_EMPLOYERS: EmployerEntry[] = (() => {
  const seen = new Map<string, EmployerEntry>();
  for (const [sector, names] of Object.entries(SECTOR_EMPLOYERS)) {
    for (const name of names) {
      const key = name.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, { name, sector });
      }
    }
  }
  return Array.from(seen.values());
})();

// Infer closest industry sector from any free-text job title
export function inferSectorForRole(jobTitle: string): string | null {
  const t = jobTitle.toLowerCase();
  if (/(nurse|doctor|gp|medic|clinical|health|pharma|dental|therap|care|hospital|paramedic|midwife|vet)/.test(t)) {
    return "Healthcare & Medical";
  }
  if (/(accountant|finance|financial|audit|tax|bank|invest|actuar|treasury|credit|bookkeep|wealth|analyst)/.test(t)) {
    return "Finance & Accounting";
  }
  if (/(supply chain|logistics|warehouse|freight|procurement|fleet|inventory|transport|driver|courier|dispatch)/.test(t)) {
    return "Supply Chain & Logistics";
  }
  if (/(retail|store|shop|hospitality|hotel|chef|kitchen|restaurant|barista|bartend|catering|front desk|housekeep|waiter|venue)/.test(t)) {
    return "Hospitality & Retail";
  }
  if (/(sales|account executive|business development|bdr|sdr|customer success|customer service|call centre|call center|estate agent)/.test(t)) {
    return "Sales & Customer Service";
  }
  if (/(teacher|educator|lecturer|professor|tutor|headteacher|teaching assistant|school|training|curriculum)/.test(t)) {
    return "Education & Training";
  }
  if (/(market|brand|social media|pr |public relations|copywrit|content|creative|journalis|editor|media|design|ux|ui|graphic)/.test(t)) {
    return "Marketing & Creative";
  }
  if (/(hr |human resources|recruit|talent|people partner|payroll|l&d|employee relations)/.test(t)) {
    return "HR & People";
  }
  if (/(electrician|plumber|carpenter|mechanic|hvac|welder|builder|site manager|civil|mechanical|structural|surveyor|technician|maintenance|trades|architect|construction)/.test(t)) {
    return "Trades & Engineering";
  }
  if (/(software|developer|frontend|backend|fullstack|devops|sre|cloud|cyber|data scientist|ai |ml |it |systems|programmer|qa |tester|product manager)/.test(t)) {
    return "Technology & IT";
  }
  if (/(project|operations|program|chief of staff|strategy|consultant|manager|admin|coordinator|executive assistant)/.test(t)) {
    return "Business & Operations";
  }
  return null;
}

export interface EmployerAutocompleteResult {
  matches: EmployerEntry[];
  related: EmployerEntry[];
  combined: EmployerEntry[];
  detectedSector: string | null;
}

export function getEmployersForRoleAndQuery(options: {
  jobTitle: string;
  query: string;
  aiCompanies?: EmployerEntry[];
  presetCategory?: string;
  presetEmployers?: string[];
  limit?: number;
}): EmployerAutocompleteResult {
  const {
    jobTitle,
    query,
    aiCompanies = [],
    presetCategory,
    presetEmployers = [],
    limit = 30,
  } = options;

  // Prefer specific inferred sector (e.g. "Supply Chain & Logistics" over broad "Business & Operations")
  const inferred = inferSectorForRole(jobTitle);
  const targetSector =
    (inferred && SECTOR_EMPLOYERS[inferred] ? inferred : null) ||
    (presetCategory && SECTOR_EMPLOYERS[presetCategory] ? presetCategory : null);
  const q = query.trim().toLowerCase();

  // Build deduplicated industry pool: AI companies -> preset examples -> sector directory
  const seenIndustry = new Set<string>();
  const addUnique = (
    list: EmployerEntry[],
    target: EmployerEntry[],
    seenSet: Set<string>
  ) => {
    for (const item of list) {
      const k = item.name.trim().toLowerCase();
      if (k && !seenSet.has(k)) {
        seenSet.add(k);
        target.push(item);
      }
    }
  };

  const primaryIndustryPool: EmployerEntry[] = [];
  addUnique(aiCompanies, primaryIndustryPool, seenIndustry);

  if (presetEmployers.length > 0) {
    addUnique(
      presetEmployers.map((name) => ({
        name,
        sector: targetSector || presetCategory || "Target Industry",
      })),
      primaryIndustryPool,
      seenIndustry
    );
  }

  if (targetSector && SECTOR_EMPLOYERS[targetSector]) {
    addUnique(
      SECTOR_EMPLOYERS[targetSector].map((name) => ({
        name,
        sector: targetSector,
      })),
      primaryIndustryPool,
      seenIndustry
    );
  }

  // If query is empty, return ~30 industry-relevant employers (pad from major employers if needed)
  if (!q) {
    const related = [...primaryIndustryPool];
    if (related.length < limit) {
      addUnique(ALL_REAL_EMPLOYERS, related, seenIndustry);
    }
    const sliced = related.slice(0, limit);
    return {
      matches: [],
      related: sliced,
      combined: sliced,
      detectedSector: targetSector,
    };
  }

  // When user is typing: search BOTH primary industry pool AND full 300+ global directory
  // Rank: 1) Industry prefix, 2) Global prefix, 3) Industry substring, 4) Global substring, 5) Sector match
  const seenAll = new Set<string>();
  const allPool: EmployerEntry[] = [];
  addUnique(primaryIndustryPool, allPool, seenAll);
  addUnique(ALL_REAL_EMPLOYERS, allPool, seenAll);

  const primarySet = new Set(primaryIndustryPool.map((e) => e.name.toLowerCase()));

  const scored: Array<{ entry: EmployerEntry; rank: number }> = [];
  for (const entry of allPool) {
    const nameLower = entry.name.toLowerCase();
    const sectorLower = entry.sector.toLowerCase();
    const isIndustry = primarySet.has(nameLower);

    if (nameLower.startsWith(q)) {
      scored.push({ entry, rank: isIndustry ? 1 : 2 });
    } else if (nameLower.includes(q)) {
      scored.push({ entry, rank: isIndustry ? 3 : 4 });
    } else if (sectorLower.includes(q)) {
      scored.push({ entry, rank: isIndustry ? 5 : 6 });
    }
  }

  scored.sort((a, b) => a.rank - b.rank || a.entry.name.localeCompare(b.entry.name));
  const matches = scored.slice(0, limit).map((s) => s.entry);

  // Fill remaining slots up to ~30 with industry-related employers not already in matches
  const matchNames = new Set(matches.map((m) => m.name.toLowerCase()));
  const remainingSlots = Math.max(0, limit - matches.length);
  const related: EmployerEntry[] = [];

  if (remainingSlots > 0) {
    for (const emp of primaryIndustryPool) {
      if (!matchNames.has(emp.name.toLowerCase())) {
        related.push(emp);
        matchNames.add(emp.name.toLowerCase());
        if (related.length >= remainingSlots) break;
      }
    }
    if (related.length < remainingSlots) {
      for (const emp of ALL_REAL_EMPLOYERS) {
        if (!matchNames.has(emp.name.toLowerCase())) {
          related.push(emp);
          matchNames.add(emp.name.toLowerCase());
          if (related.length >= remainingSlots) break;
        }
      }
    }
  }

  return {
    matches,
    related,
    combined: [...matches, ...related],
    detectedSector: targetSector,
  };
}
