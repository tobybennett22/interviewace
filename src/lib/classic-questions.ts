export type ClassicQuestionCategory =
  | "Self-Awareness & Strengths"
  | "Work Style & Teamwork"
  | "Motivation & Career Path"
  | "Pressure & Criticism"
  | "Curveballs & Personality";

export type ClassicQuestionDifficulty = "Essential" | "Tricky" | "Curveball";

export interface ClassicSampleAnswer {
  angle: string;
  script: string;
}

export interface ClassicInterviewQuestion {
  number: number;
  id: string;
  question: string;
  category: ClassicQuestionCategory;
  difficulty: ClassicQuestionDifficulty;
  whatTheyTest: string;
  formulaSteps: string[];
  bestAnswers: ClassicSampleAnswer[];
  avoidTips: string[];
}

export const CLASSIC_QUESTION_CATEGORIES: ClassicQuestionCategory[] = [
  "Self-Awareness & Strengths",
  "Work Style & Teamwork",
  "Motivation & Career Path",
  "Pressure & Criticism",
  "Curveballs & Personality",
];

export const CLASSIC_INTERVIEW_QUESTIONS: ClassicInterviewQuestion[] = [
  {
    number: 1,
    id: "greatest-weakness",
    question: "What is your greatest weakness?",
    category: "Self-Awareness & Strengths",
    difficulty: "Essential",
    whatTheyTest:
      "Honesty, emotional maturity, and whether you actively build systems to improve rather than making excuses.",
    formulaSteps: [
      "Name a genuine, non-fatal weakness (not a core deal-breaker for the job).",
      "Spend 70% of your answer on the concrete system or habit you built to fix it.",
      "End with proof that your new approach is already working.",
    ],
    bestAnswers: [
      {
        angle: "Delegating / Taking on too much",
        script:
          "Earlier in my career, I tended to hold onto tasks myself because I wanted to guarantee the quality and avoid burdening teammates. I realized that actually created a bottleneck. Over the past year, I started using a quick weekly delegation checklist—defining clear outcomes upfront with a brief mid-point check-in instead of micromanaging. On our last two projects, that freed up roughly 25% of my time for higher-priority planning and helped two junior colleagues step up.",
      },
      {
        angle: "Over-polishing minor details",
        script:
          "I can sometimes spend too long refining minor details when a clean directional draft would move a project forward faster. To counter that, I now time-box research and drafting phases and ask stakeholders early whether they need an 80% quick pass or a final polished deliverable. It's cut my turnaround time noticeably while keeping accuracy high.",
      },
    ],
    avoidTips: [
      "Skip cliché humblebrags like 'I'm a perfectionist' or 'I work too hard'—interviewers read them as evasive.",
      "Never pick a core requirement of the role (e.g., 'I'm disorganized' for a Project Manager).",
    ],
  },
  {
    number: 2,
    id: "greatest-strength",
    question: "What is your greatest strength?",
    category: "Self-Awareness & Strengths",
    difficulty: "Essential",
    whatTheyTest:
      "Whether your strongest capability matches the role's top priority and can be backed up with real proof.",
    formulaSteps: [
      "Pick one standout strength tied directly to the job description.",
      "Prove it with a crisp 30-second example and a concrete result.",
      "Tie it back to the value you will deliver in this specific role.",
    ],
    bestAnswers: [
      {
        angle: "Calm problem-solving under pressure",
        script:
          "My greatest strength is staying calm and structured when plans go off-script. In my last role, a key supplier missed a delivery right before our busiest week, putting several deadlines at risk. I mapped out our highest-priority items within 30 minutes, lined up a backup vendor, and proactively updated affected clients. We still hit 96% on-time delivery that week.",
      },
      {
        angle: "Simplifying complex information",
        script:
          "I'm especially strong at turning complex detail into clear, actionable decisions. In my previous position, leadership struggled to act on dense monthly reports. I redesigned them into a one-page summary highlighting top drivers and recommended next steps, which cut review meetings nearly in half and got adopted department-wide.",
      },
    ],
    avoidTips: [
      "Don't rattle off five generic adjectives without proof—go deep on one memorable strength.",
      "Avoid vague labels like 'I'm a hard worker' without showing what that actually produced.",
    ],
  },
  {
    number: 3,
    id: "strength-help-perform",
    question: "How will your greatest strength help you perform?",
    category: "Self-Awareness & Strengths",
    difficulty: "Essential",
    whatTheyTest:
      "Whether you understand what this specific job actually requires day-to-day—not just generic self-praise.",
    formulaSteps: [
      "Re-anchor on your top strength in one sharp phrase.",
      "Connect it directly to 2 concrete daily challenges or KPIs of this role.",
      "Paint a clear picture of the measurable impact within your first 90 days.",
    ],
    bestAnswers: [
      {
        angle: "Process clarity & execution",
        script:
          "Because my biggest strength is spotting workflow bottlenecks and creating simple systems, it translates directly to your goal of scaling output without adding errors. In this role, I'd use that in my first 60 days to map recurring handoff delays, tighten documentation, and give stakeholders clearer visibility—so the team spends less time firefighting and more time on high-impact work.",
      },
      {
        angle: "Stakeholder alignment & communication",
        script:
          "Since this position sits between multiple teams with competing timelines, my strength in aligning stakeholders quickly will pay off immediately. Instead of letting misunderstandings turn into late rework, I'll clarify expectations upfront, flag risks early with options attached, and keep every group moving toward the same milestones.",
      },
    ],
    avoidTips: [
      "Don't just repeat your answer to 'What is your greatest strength?'—shift the spotlight onto *their* goals.",
      "Avoid speaking in generalities; mention specific responsibilities from the job description.",
    ],
  },
  {
    number: 4,
    id: "are-you-lucky",
    question: "Are you lucky?",
    category: "Curveballs & Personality",
    difficulty: "Curveball",
    whatTheyTest:
      "Your mindset, humility, and locus of control—do you credit preparation and teamwork while staying grateful?",
    formulaSteps: [
      "Smile and treat it as a thoughtful mindset question, not a trick.",
      "Balance gratitude (recognizing opportunities and mentors) with ownership (preparation creates luck).",
      "Share a brief example where preparation let you seize an unexpected break.",
    ],
    bestAnswers: [
      {
        angle: "Preparation meets opportunity",
        script:
          "I feel fortunate in the mentors and teammates I've worked with, yes—but I also believe most workplace 'luck' is really preparation meeting an unexpected moment. For instance, I once stepped in to present a quarterly update on 20 minutes' notice when a manager fell ill. It looked like a lucky break for visibility, but it only went well because I'd been tracking the numbers closely all month. So I try to stay prepared enough to make the most of good timing.",
      },
      {
        angle: "Grateful & proactive",
        script:
          "I'd say I'm grateful rather than relying on luck. I've definitely benefited from great teams and timing, yet I never wait around hoping things work out. I build backup plans, follow up early, and put myself in rooms where opportunities happen—which tends to make 'good luck' show up a lot more consistently.",
      },
    ],
    avoidTips: [
      "Don't say 'No, I have terrible luck'—it sounds pessimistic or like you blame external factors.",
      "Don't take 100% credit for everything in life either; a touch of humility makes you far more likable.",
    ],
  },
  {
    number: 5,
    id: "are-you-nice",
    question: "Are you nice?",
    category: "Curveballs & Personality",
    difficulty: "Curveball",
    whatTheyTest:
      "Culture fit and emotional intelligence—are you warm and respectful to work with without being a pushover?",
    formulaSteps: [
      "Respond warmly and confidently without getting flustered.",
      "Distinguish genuine kindness and respect from passive people-pleasing.",
      "Show that you bring positive energy *and* honest, constructive candor.",
    ],
    bestAnswers: [
      {
        angle: "Kind & honest, not a pushover",
        script:
          "I'd say I'm genuinely kind and easy to work with, rather than just surface-level 'nice.' To me, being a great teammate means treating everyone with respect, pitching in when someone is underwater, and celebrating others' wins—while still caring enough to give a straight, constructive answer when something needs fixing. Former colleagues usually describe me as warm, steady, and dependable.",
      },
      {
        angle: "Warmth in high-pressure settings",
        script:
          "Definitely—bringing calm, respectful energy to a team makes everyone's day better, especially when deadlines are tight. At the same time, being nice doesn't mean avoiding tough conversations; it means debating ideas openly without ever making things personal.",
      },
    ],
    avoidTips: [
      "Don't stop at a one-word 'Yes'—use the opening to show maturity and personality.",
      "Avoid sounding cold ('I'm not here to make friends') or overly passive ('I never say no').",
    ],
  },
  {
    number: 6,
    id: "describe-yourself",
    question: "How would you describe yourself?",
    category: "Self-Awareness & Strengths",
    difficulty: "Essential",
    whatTheyTest:
      "Self-awareness, communication polish, and how your natural working personality fits the team.",
    formulaSteps: [
      "Lead with 2–3 complementary traits aligned to the role (e.g., organized, curious, collaborative).",
      "Anchor those traits in how you actually behave at work with a quick proof point.",
      "Finish with the type of environment or mission that energizes you.",
    ],
    bestAnswers: [
      {
        angle: "Structured & collaborative",
        script:
          "I'd describe myself as organized, proactive, and calm under pressure. I enjoy turning messy situations into a clear plan—spotting bottlenecks early, aligning the right people, and keeping everyone informed so there are no surprises. In my last role, that approach helped me turn around a lagging workflow and lift on-time delivery above 95%.",
      },
      {
        angle: "Three-word crisp version",
        script:
          "If I had to sum myself up in three words: dependable, curious, and collaborative. Dependable because when I commit to a deadline it gets done; curious because I always ask if there's a smarter way to solve a recurring issue; and collaborative because the best outcomes come from bringing people with you.",
      },
    ],
    avoidTips: [
      "Don't recite your entire CV chronologically—save that for 'Tell me about yourself.'",
      "Avoid listing generic buzzwords with zero real-world behavioral evidence.",
    ],
  },
  {
    number: 7,
    id: "typical-work-week",
    question: "Describe a typical work week?",
    category: "Work Style & Teamwork",
    difficulty: "Essential",
    whatTheyTest:
      "Time management, prioritization habits, and whether you operate with structure or pure reactivity.",
    formulaSteps: [
      "Show a repeatable weekly rhythm (Monday planning → mid-week deep execution → Friday wrap-up).",
      "Highlight how you balance scheduled priorities with urgent ad-hoc interruptions.",
      "Include cross-team check-ins and proactive stakeholder updates.",
    ],
    bestAnswers: [
      {
        angle: "Structured cadence with flexibility",
        script:
          "I start Monday morning by reviewing my top three priorities for the week, checking upcoming deadlines, and blocking focus time for deep work before meetings fill my calendar. Tuesday through Thursday are centered on core execution, cross-team collaboration, and resolving blockers early—while keeping a daily buffer for urgent requests so surprises don't derail key deliverables. On Friday afternoon, I send concise status updates, clear open loops, and sketch Monday's priority list so I hit the ground running.",
      },
      {
        angle: "Fast-paced operations / service role",
        script:
          "Every day starts with a quick 15-minute triage of urgent tickets, team coverage, and critical KPIs so everyone knows the day's focus. Mid-day is spent delivering frontline tasks, coaching teammates, and coordinating with other departments. At the end of the week, I review metrics and recurring issues so we fix root causes rather than repeating the same fire drills next week.",
      },
    ],
    avoidTips: [
      "Don't say 'I just react to whatever lands in my inbox'—show intentional planning.",
      "Avoid describing a week that sounds rigid or unable to handle urgent shifts.",
    ],
  },
  {
    number: 8,
    id: "work-style",
    question: "Describe your work style?",
    category: "Work Style & Teamwork",
    difficulty: "Essential",
    whatTheyTest:
      "How you collaborate, communicate progress, handle autonomy, and fit with the hiring manager's management style.",
    formulaSteps: [
      "Name 2–3 core work-style anchors (e.g., structured, communicative, autonomous yet collaborative).",
      "Explain how you keep your manager and teammates in the loop without needing micromanagement.",
      "Show adaptability to the team's tools and cadence.",
    ],
    bestAnswers: [
      {
        angle: "Autonomous, structured & transparent",
        script:
          "My work style is structured, collaborative, and transparent. Once goals and priorities are clear, I like taking full ownership without needing constant check-ins—breaking larger deliverables into milestones and tracking progress visibly. At the same time, I'm big on 'no surprises': I share concise progress updates and flag potential blockers early alongside proposed solutions.",
      },
      {
        angle: "Collaborative & outcome-focused",
        script:
          "I work best with a mix of collaborative planning and focused solo execution. I like aligning upfront on what success looks like, getting input from the people impacted by the work, and then putting my head down to deliver cleanly. I'm also adaptable—whether a team prefers async written updates or quick daily huddles, I match the cadence that keeps everyone moving fast.",
      },
    ],
    avoidTips: [
      "Avoid extremes like 'I prefer working completely alone' or 'I need constant direction.'",
      "Don't describe rigid habits that make you sound hard to manage.",
    ],
  },
  {
    number: 9,
    id: "consider-yourself-successful",
    question: "Do you consider yourself successful? Why?",
    category: "Motivation & Career Path",
    difficulty: "Tricky",
    whatTheyTest:
      "Confidence vs. humility, how you define success, and whether you remain hungry to keep growing.",
    formulaSteps: [
      "Say yes with quiet confidence—grounded in concrete progress rather than bragging.",
      "Define success around meaningful impact, reliability, and continuous learning (not just titles).",
      "Show you're excited for the next chapter of growth in this role.",
    ],
    bestAnswers: [
      {
        angle: "Impact + continuous growth",
        script:
          "Yes, I do—because I measure success by consistently hitting the goals I set, growing my capabilities each year, and leaving teams or processes stronger than I found them. Looking back over the past few years, I've taken on progressively bigger challenges, earned the trust of managers and peers, and delivered measurable improvements. At the same time, I still feel hungry to stretch further, which is exactly why this role caught my eye.",
      },
      {
        angle: "Value delivered & resilience",
        script:
          "I consider myself successful so far because I've built a reputation as someone people can rely on to follow through—even when projects get tough. I've also learned from setbacks along the way and turned them into better habits. To me, real success is a moving target: being proud of what you've accomplished while staying curious about what you can master next.",
      },
    ],
    avoidTips: [
      "Don't say 'No, not yet'—it can sound overly self-deprecating or lacking confidence.",
      "Avoid equating success purely with salary, prestige, or beating coworkers.",
    ],
  },
  {
    number: 10,
    id: "work-well-with-others",
    question: "Do you work well with other people?",
    category: "Work Style & Teamwork",
    difficulty: "Essential",
    whatTheyTest:
      "Team player credentials, conflict resolution maturity, and ability to work across diverse personalities.",
    formulaSteps: [
      "Give an enthusiastic yes and describe *how* you make collaboration smoother for others.",
      "Back it up with a real example of partnering across teams or resolving different viewpoints.",
      "Note that you also handle independent responsibilities cleanly so you're not reliant on hand-holding.",
    ],
    bestAnswers: [
      {
        angle: "Cross-functional alignment example",
        script:
          "Very much so—some of my best results have come from cross-team collaboration. I focus on listening first, clarifying shared goals, and adapting my communication style to different personalities. On a recent rollout, operations and customer support had competing priorities; I met briefly with both leads to understand their real constraints, proposed a phased plan that protected capacity, and we launched on time with buy-in from everyone.",
      },
      {
        angle: "Balanced teamwork & ownership",
        script:
          "Yes—I genuinely enjoy working with a team, sharing credit, and stepping in when someone needs cover. I think good teamwork starts with reliability: doing what you said you'd do, communicating clearly when timelines shift, and keeping feedback respectful and constructive.",
      },
    ],
    avoidTips: [
      "Never say 'Yes, as long as everyone pulls their weight'—it sounds prickly or judgmental.",
      "Don't give a bare 'Yes, I'm a people person' without demonstrating real collaborative behavior.",
    ],
  },
  {
    number: 11,
    id: "take-work-home",
    question: "Do you take work home with you?",
    category: "Work Style & Teamwork",
    difficulty: "Tricky",
    whatTheyTest:
      "Time management, healthy boundaries, and flexibility during genuine peak crunches.",
    formulaSteps: [
      "Emphasize strong prioritization during core hours so taking work home isn't a chronic habit.",
      "Show pragmatic flexibility for rare, high-stakes deadlines or launches.",
      "Highlight how recharging outside work keeps your daily performance sharp and sustainable.",
    ],
    bestAnswers: [
      {
        angle: "Efficient during core hours, flexible in crunches",
        script:
          "Generally, I aim to plan my days well enough that I finish my priorities cleanly during core working hours—because consistent rest actually keeps my focus and accuracy sharper. That said, I'm very committed to outcomes: if there's an urgent launch, major deadline, or unexpected client issue, I have no problem putting in extra time from home to make sure the team crosses the finish line smoothly.",
      },
      {
        angle: "Smart boundaries + mental reflection",
        script:
          "I try not to make a habit of working late every night, since chronic overtime is usually a sign a process needs tightening. However, I'm flexible when peak periods genuinely require extra effort—and I occasionally jot down an idea if a good solution pops into my head after hours so I can act on it fresh the next morning.",
      },
    ],
    avoidTips: [
      "Don't say 'Absolutely never, I close my laptop at 5:00 sharp no matter what'—it can sound inflexible.",
      "Don't brag 'I work every evening and weekend'—that signals poor time management or burnout risk.",
    ],
  },
  {
    number: 12,
    id: "how-do-you-view-yourself",
    question: "How do you view yourself?",
    category: "Self-Awareness & Strengths",
    difficulty: "Tricky",
    whatTheyTest:
      "Core identity, self-awareness, professional values, and whether your self-image aligns with the role.",
    formulaSteps: [
      "Frame your professional identity around the core value you bring (e.g., builder, problem-solver, steady partner).",
      "Highlight one signature strength and one growth mindset trait.",
      "Connect how you see yourself to how teammates and managers experience you.",
    ],
    bestAnswers: [
      {
        angle: "Reliable problem-solver & continuous learner",
        script:
          "I view myself as a practical problem-solver and a steady partner to the people I work with. I take real pride in being someone a manager can hand an ambiguous challenge to and trust that I'll break it down, bring people together, and see it through. At the same time, I view myself as a lifelong learner—never assuming I already have all the answers.",
      },
      {
        angle: "Service-minded & ownership-driven",
        script:
          "I see myself as someone who bridges empathy with accountability. I care deeply about doing right by customers and teammates, and I hold myself to high standards without making things stressful for everyone around me. When I make a mistake, I own it quickly, fix it, and build a safeguard so it doesn't happen again.",
      },
    ],
    avoidTips: [
      "Avoid overly abstract or philosophical rambling—keep it grounded in how you show up at work.",
      "Skip inflated claims ('I view myself as a natural-born visionary') without substance.",
    ],
  },
  {
    number: 13,
    id: "who-do-you-compare-yourself-to",
    question: "Who do you compare yourself to?",
    category: "Self-Awareness & Strengths",
    difficulty: "Curveball",
    whatTheyTest:
      "Confidence, healthy ambition, and whether you're driven by internal standards rather than petty rivalry.",
    formulaSteps: [
      "Lead with comparing yourself primarily to your past self (growth over time).",
      "Add that you also study high performers and mentors to learn specific habits—not out of jealousy.",
      "Give one brief example of a habit you adopted from someone you admire.",
    ],
    bestAnswers: [
      {
        angle: "Past self + learning from great mentors",
        script:
          "First and foremost, I compare myself to where I was six or twelve months ago—asking whether I'm communicating more clearly, solving harder problems, and delivering better results than last year. Beyond that, I look up to colleagues and leaders who excel at a specific craft. For example, a former manager was brilliant at staying concise in tense meetings, and studying how she prepared genuinely leveled up my own communication.",
      },
      {
        angle: "Benchmarking craft, not ego",
        script:
          "I try not to compare myself competitively against coworkers—that usually hurts teamwork. Instead, I benchmark myself against my own standards and against the best practitioners in my field so I can spot what great looks like and keep raising my bar.",
      },
    ],
    avoidTips: [
      "Don't name a famous billionaire or celebrity in an arrogant way ('Honestly, Steve Jobs').",
      "Avoid saying 'I constantly compare myself to teammates to beat them'—signals unhealthy ego.",
    ],
  },
  {
    number: 14,
    id: "how-many-hours-normally-work",
    question: "How many hours do you normally work?",
    category: "Work Style & Teamwork",
    difficulty: "Tricky",
    whatTheyTest:
      "Work ethic, realistic expectations, productivity over presenteeism, and alignment with the role's schedule.",
    formulaSteps: [
      "State a realistic standard workweek (typically 40–45 hours depending on role/industry).",
      "Emphasize delivering strong results efficiently rather than just logging hours.",
      "Confirm you're flexible for critical deadlines—and ask what normal hours look like for *this* team.",
    ],
    bestAnswers: [
      {
        angle: "Results-focused + flexible during peaks",
        script:
          "Normally I work a full 40 to 45 hours a week, and I focus heavily on making those hours genuinely productive through tight prioritization. When there's a big launch, audit, or seasonal peak, I'm completely comfortable staying late or pitching in extra time to make sure everything lands cleanly. What does a typical schedule look like for this team?",
      },
      {
        angle: "Shift / operational role",
        script:
          "In my previous role, I worked a standard 40-hour schedule plus occasional overtime during busy periods or to help cover unexpected absences. I'm reliable with attendance, come prepared to hit the ground running, and value getting the job done right rather than watching the clock.",
      },
    ],
    avoidTips: [
      "Don't claim 'I routinely work 70 hours a week'—it raises burnout or inefficiency concerns.",
      "Don't dodge the number entirely; give a clear range and pivot to outcomes.",
    ],
  },
  {
    number: 15,
    id: "adjust-new-company",
    question: "How would you adjust to working for a new company?",
    category: "Work Style & Teamwork",
    difficulty: "Essential",
    whatTheyTest:
      "Onboarding maturity, humility, adaptability, and how quickly you can ramp up without stepping on toes.",
    formulaSteps: [
      "Outline a clear 30-60-90 mindset: listen & learn first, earn early wins, then optimize.",
      "Highlight building relationships across teams and asking thoughtful questions.",
      "Mention respecting existing context before suggesting big changes.",
    ],
    bestAnswers: [
      {
        angle: "Listen first, build relationships, earn quick wins",
        script:
          "In my first few weeks at a new company, I focus on listening, learning the unwritten norms, and understanding *why* current processes exist before suggesting changes. I take thorough notes, set up brief 15-minute coffees with key teammates I'll collaborate with, and check in frequently with my manager to make sure my priorities match their expectations. Once I have solid context, I aim for a few quick, reliable wins to build trust early.",
      },
      {
        angle: "Structured onboarding playbook",
        script:
          "I treat onboarding deliberately: week one is about mastering the tools, stakeholders, and definitions of success; weeks two to four are about shadowing, asking smart questions, and taking on clearly scoped tasks with early feedback. Having joined new teams before, I've found that curiosity, humility, and over-communicating in the first month make the transition seamless.",
      },
    ],
    avoidTips: [
      "Avoid saying 'I'd immediately overhaul how you do things'—sounds arrogant before learning context.",
      "Don't say 'I'd just sit back and wait to be trained'—show proactive initiative.",
    ],
  },
  {
    number: 16,
    id: "describe-your-pace",
    question: "How would you describe the pace at which you work?",
    category: "Work Style & Teamwork",
    difficulty: "Essential",
    whatTheyTest:
      "Whether you balance speed with accuracy and can thrive in the company's real operating tempo.",
    formulaSteps: [
      "Describe your pace as steady, purposeful, and adaptable—fast without sacrificing quality.",
      "Explain how you switch gears cleanly during urgent crunches vs. detailed analytical work.",
      "Mention a habit (like checklists or double-checks) that protects accuracy at speed.",
    ],
    bestAnswers: [
      {
        angle: "Steady, brisk & quality-conscious",
        script:
          "I work at a brisk, steady pace—moving quickly enough to keep momentum high while building in quick quality checks so speed never creates messy rework. On routine deliverables, I move fast and efficiently; on high-stakes or unfamiliar work, I intentionally slow down at key checkpoints to verify accuracy. And when urgent priorities pop up, I can shift gears smoothly without getting flustered.",
      },
      {
        angle: "Thriving in fast-moving environments",
        script:
          "I naturally enjoy an active, fast-paced environment where there's clear momentum, and I manage that tempo by batching similar tasks and keeping a live priority list. That way I stay responsive to urgent needs while still protecting uninterrupted blocks for detail-heavy work.",
      },
    ],
    avoidTips: [
      "Don't say 'I'm very slow and methodical' (worries fast teams) OR 'I fly through everything as fast as possible' (worries quality-conscious teams).",
      "Always pair speed with accuracy and prioritization.",
    ],
  },
  {
    number: 17,
    id: "handle-stress-pressure",
    question: "How do you handle stress and pressure?",
    category: "Pressure & Criticism",
    difficulty: "Essential",
    whatTheyTest:
      "Emotional regulation, practical triage habits under deadlines, and whether pressure makes you snap or shut down.",
    formulaSteps: [
      "Acknowledge stress realistically—show you channel it into focus rather than claiming you never feel it.",
      "Share your concrete 3-step method (pause → triage priorities → communicate clearly).",
      "Give a brief real example where you delivered calmly during a high-pressure crunch.",
    ],
    bestAnswers: [
      {
        angle: "Triage + calm communication example",
        script:
          "When pressure spikes, I focus on turning urgency into a clear list of next actions. I take a quick two-minute pause to separate what's truly critical right now from what can wait, break the biggest task into immediate steps, and communicate realistic timelines early so nobody is left guessing. For instance, during a tight quarter-end crunch where two teammates were unexpectedly out, that approach helped us prioritize the highest-risk items first and hit every key deadline without panic.",
      },
      {
        angle: "Preventive habits + composure",
        script:
          "I handle pressure best by preventing avoidable stress through early planning, and staying visibly calm when unavoidable surprises happen—because tension spreads fast in a team. Stepping back for a breath, focusing on what's within my control, and tackling one milestone at a time keeps both my work quality and team morale steady.",
      },
    ],
    avoidTips: [
      "Don't say 'I never get stressed'—it sounds rehearsed or unaware.",
      "Don't overshare personal panic stories or say you withdraw/get irritable under deadlines.",
    ],
  },
  {
    number: 18,
    id: "what-motivates-you",
    question: "What motivates you?",
    category: "Motivation & Career Path",
    difficulty: "Essential",
    whatTheyTest:
      "Whether the real day-to-day rewards of *this* role will actually keep you engaged and retained long-term.",
    formulaSteps: [
      "Pick 1–2 genuine intrinsic motivators that match the role (solving real problems, seeing measurable impact, helping people, mastering a craft).",
      "Prove it with a quick real example of a project that genuinely energized you.",
      "Tie it directly to why this specific job excites you.",
    ],
    bestAnswers: [
      {
        angle: "Visible impact & solving meaningful problems",
        script:
          "What motivates me most is seeing the tangible difference my work makes—whether that's solving a frustrating bottleneck for a team, helping a customer get a great outcome, or hitting a tough target together. In my last role, streamlining a broken onboarding process that saved teammates hours every week gave me a huge sense of energy. Knowing this role has direct ownership over measurable results is what excites me most about it.",
      },
      {
        angle: "Growth, mastery & collaborative wins",
        script:
          "I'm deeply motivated by learning new challenges and working with a team that cares about high standards. I love looking back at the end of a quarter and seeing skills I've sharpened and problems we solved together that felt tricky at the start.",
      },
    ],
    avoidTips: [
      "Avoid saying 'Honestly, just the paycheck and perks'—even though pay matters, show intrinsic drive.",
      "Don't name motivators the role can't offer (e.g., 'constant international travel' for an office-based role).",
    ],
  },
  {
    number: 19,
    id: "self-motivator",
    question: "Are you a self motivator?",
    category: "Motivation & Career Path",
    difficulty: "Essential",
    whatTheyTest:
      "Initiative, reliability without micromanagement, and whether you spot work that needs doing on your own.",
    formulaSteps: [
      "Answer with a clear yes.",
      "Prove it immediately with a specific time you took initiative *without* being asked.",
      "Highlight how you still align with team goals so initiative helps rather than distracts.",
    ],
    bestAnswers: [
      {
        angle: "Spotting and fixing a gap unprompted",
        script:
          "Yes—I don't wait to be told when something clearly needs fixing. For example, in my last role I noticed new hires kept running into the same five setup questions every month, pulling senior staff off their work. On my own initiative, I documented a clear two-page quick-start guide and shared it with my manager to review. It became part of official onboarding and cut repeat questions dramatically.",
      },
      {
        angle: "Setting personal milestones on long projects",
        script:
          "Definitely. Even on long, open-ended projects without daily oversight, I set my own weekly milestones, track my progress, and check in proactively when I hit key decisions. I genuinely enjoy taking ownership and driving momentum forward.",
      },
    ],
    avoidTips: [
      "Don't just say 'Yes, 100%' without a concrete story—proof is everything here.",
      "Avoid sounding like a lone wolf who goes rogue without aligning with your manager.",
    ],
  },
  {
    number: 20,
    id: "most-difficult-decisions",
    question: "What do you find are the most difficult decisions to make?",
    category: "Pressure & Criticism",
    difficulty: "Tricky",
    whatTheyTest:
      "Judgment, analytical maturity, empathy, and how you handle trade-offs with incomplete information.",
    formulaSteps: [
      "Name a realistic, thoughtful type of tough decision (e.g., competing high-value priorities, decisions affecting people, or acting with incomplete data).",
      "Walk through the structured framework you use to make those calls responsibly.",
      "Share a brief example with a positive or constructive outcome.",
    ],
    bestAnswers: [
      {
        angle: "Decisions with competing priorities & trade-offs",
        script:
          "The toughest decisions for me are trade-offs where two good initiatives compete for limited time or budget, and choosing one means delaying something a stakeholder really cares about. To handle those fairly, I gather the facts, align on the core business objective, weigh the real risks, and explain the 'why' transparently to everyone affected. People may not always love a delay, but they respect a clear, data-backed decision.",
      },
      {
        angle: "Making timely calls with incomplete information",
        script:
          "Decisions where you have to move fast with only 70% of the data are always challenging because I value accuracy. Over time, I've learned to distinguish reversible decisions from irreversible ones—moving decisively on reversible choices with a clear review checkpoint, while pulling in extra perspective for high-stakes calls.",
      },
    ],
    avoidTips: [
      "Don't say 'I hate making decisions' or 'I overthink small daily choices.'",
      "Avoid claiming 'No decision is difficult for me'—it sounds reckless or unreflective.",
    ],
  },
  {
    number: 21,
    id: "tell-me-about-yourself",
    question: "Tell me about yourself?",
    category: "Self-Awareness & Strengths",
    difficulty: "Essential",
    whatTheyTest:
      "Your executive pitch: can you connect your past experience, present strengths, and future interest into a clear 90-second story?",
    formulaSteps: [
      "Present: Start with your current (or most recent) role, core focus, and a standout achievement.",
      "Past: Connect 1–2 relevant earlier experiences that built the exact skills this job needs.",
      "Future: Close with why *this* role and company are the exact next step you're excited about.",
    ],
    bestAnswers: [
      {
        angle: "Present → Past → Future (Experienced Professional)",
        script:
          "Currently, I'm a [Current Role] where I focus on [2 Core Responsibilities]—most recently leading [Specific Project/Win] that resulted in [Measurable Outcome]. Before this, I built a strong foundation in [Relevant Prior Skill/Industry], which taught me how to balance fast execution with clear stakeholder communication. Now I'm looking to bring those strengths into a team with bigger scope and impact, which is why this [Target Role] opportunity stood out to me right away.",
      },
      {
        angle: "Career transition / Growth pivot",
        script:
          "Over the last [X] years in [Previous Field], I became the go-to person for [Transferable Strength #1] and [Transferable Strength #2]—consistently improving [Result]. Along the way, the part of my work I loved most was [Core Part of New Role], so I intentionally invested in [Course/Project/Experience] to transition fully into this space. I'm excited about this role because it lets me pair my real-world experience with a team where I can contribute from day one.",
      },
    ],
    avoidTips: [
      "Never start with 'Well, I was born in...' or read every single bullet of your CV for 5 minutes.",
      "Aim for 60–90 seconds max and always end pointed forward at *this* job.",
    ],
  },
  {
    number: 22,
    id: "greatest-disappointment",
    question: "What has been the greatest disappointment in your life?",
    category: "Pressure & Criticism",
    difficulty: "Tricky",
    whatTheyTest:
      "Resilience, perspective, emotional composure, and ability to extract growth from a genuine setback.",
    formulaSteps: [
      "Keep it professional or appropriately personal (avoid raw, unresolved trauma).",
      "Briefly describe a real setback—a missed promotion, a project that didn't land, or an early goal that fell short.",
      "Spend most of your answer on what it taught you and how it made you stronger today.",
    ],
    bestAnswers: [
      {
        angle: "Missed promotion turned into growth",
        script:
          "Professionally, one of my biggest disappointments was being passed over for a leadership role earlier in my career that I felt I'd worked really hard for. It stung at first, but instead of dwelling on it, I asked the hiring panel for candid feedback. They told me my execution was strong, yet I hadn't made my cross-team impact visible enough. I took that to heart, started mentoring newer colleagues and presenting project outcomes clearly, and earned an even stronger role less than a year later.",
      },
      {
        angle: "Project that fell short of its goal",
        script:
          "A major disappointment was pouring months into a new workflow initiative that ultimately saw low adoption because we hadn't involved frontline staff early enough in the design. It was humbling, but it permanently changed how I work—now I always co-design changes with the people who actually use them day to day, and every rollout since has landed much better.",
      },
    ],
    avoidTips: [
      "Avoid deeply personal, unresolved tragedies that make the interview awkward or emotional.",
      "Never blame other people bitterly—frame it around ownership and resilience.",
    ],
  },
  {
    number: 23,
    id: "passionate-about",
    question: "What are you passionate about?",
    category: "Motivation & Career Path",
    difficulty: "Essential",
    whatTheyTest:
      "Authenticity, energy, and whether your genuine interests connect well with the work and team culture.",
    formulaSteps: [
      "Pick something you genuinely care about—either a core craft of your work or a real outside passion with transferable qualities.",
      "Explain *why* it lights you up in vivid, human terms (not corporate buzzwords).",
      "Briefly show how that same energy carries into your work.",
    ],
    bestAnswers: [
      {
        angle: "Work-connected passion (helping people / building clarity)",
        script:
          "I'm genuinely passionate about turning confusing, stressful experiences into simple, supportive ones—whether that's helping a customer solve a tricky issue or simplifying a clunky process for my team. There's nothing more satisfying to me than seeing the relief on someone's face when something finally clicks. Outside of work, I love cooking for friends and mentoring younger professionals starting their careers.",
      },
      {
        angle: "Continuous learning + personal passion",
        script:
          "I'm passionate about continuous improvement—understanding how things work and making them a little better each time. At work, that shows up in digging into bottlenecks and sharpening my craft. Outside of work, I'm really into endurance running; training for half-marathons has taught me huge patience, discipline, and how small consistent habits add up to big goals.",
      },
    ],
    avoidTips: [
      "Don't fake passion for something boring just to sound corporate ('I'm passionate about filing spreadsheets').",
      "Avoid controversial political or divisive topics.",
    ],
  },
  {
    number: 24,
    id: "what-are-your-hobbies",
    question: "What are your hobbies?",
    category: "Curveballs & Personality",
    difficulty: "Essential",
    whatTheyTest:
      "Human connection, cultural rapport, and how you recharge outside work—keep it authentic and memorable.",
    formulaSteps: [
      "Share 2–3 real hobbies you genuinely enjoy and could happily chat about for a minute.",
      "Bonus: pick at least one active, creative, or community-oriented interest.",
      "Keep it warm, natural, and concise—no need to force a cheesy corporate tie-in.",
    ],
    bestAnswers: [
      {
        angle: "Balanced active + creative hobbies",
        script:
          "Outside of work, I really enjoy hiking new trails on weekends—it's my favorite way to clear my head and reset for the week. I also love cooking and testing new recipes for friends and family, and I'm an avid podcast listener on history and psychology. Having those outlets keeps me energized and creative when I'm back at my desk.",
      },
      {
        angle: "Community / skill-building hobbies",
        script:
          "I play in a local five-a-side league most weeks, which keeps me active and gives me a great sense of community. I also enjoy photography and reading non-fiction—lately I've been getting into books on behavioral science and design.",
      },
    ],
    avoidTips: [
      "Don't say 'I don't really have hobbies, I just work'—it sounds robotic or like burnout waiting to happen.",
      "Don't invent impressive-sounding hobbies you don't actually do—interviewers often ask follow-up questions!",
    ],
  },
  {
    number: 25,
    id: "pet-peeves",
    question: "What are your pet peeves?",
    category: "Curveballs & Personality",
    difficulty: "Curveball",
    whatTheyTest:
      "Emotional maturity and workplace friction triggers—do minor annoyances set you off, or do you handle them constructively?",
    formulaSteps: [
      "Pick a relatable, professional pet peeve (e.g., meetings without clear outcomes, preventable miscommunication, or missed handoffs).",
      "Keep your tone light, calm, and completely non-judgmental.",
      "Immediately pivot to the constructive habit you use to solve it rather than just complaining.",
    ],
    bestAnswers: [
      {
        angle: "Meetings with no clear next steps",
        script:
          "A small workplace pet peeve of mine is ending a 45-minute meeting where everyone had a great discussion, but nobody is quite sure who owns the next step or by when. Rather than getting frustrated by it, I've made a habit of stepping in during the last three minutes to say, 'Just to make sure we're aligned, I'll send a quick three-bullet recap with owners and dates.' It usually saves everyone hours of confusion later.",
      },
      {
        angle: "Last-minute surprises when risks were visible early",
        script:
          "Probably hearing about a preventable blocker at the very last minute when a quick heads-up earlier in the week would have made it easy to fix. Because of that, I try to lead by example—creating an environment where teammates feel safe flagging issues early so we can solve them together without panic.",
      },
    ],
    avoidTips: [
      "Never complain about 'lazy coworkers,' 'micromanagers,' or 'stupid questions'—it raises major red flags.",
      "Avoid anything petty, personal, or overly intense.",
    ],
  },
  {
    number: 26,
    id: "what-do-people-criticize",
    question: "What do people most often criticize about you?",
    category: "Pressure & Criticism",
    difficulty: "Tricky",
    whatTheyTest:
      "Coachability, blind-spot awareness, and whether you genuinely listen when others give you feedback.",
    formulaSteps: [
      "Share a real, constructive piece of feedback you've heard more than once (keep it non-fatal).",
      "Show you actually agreed with the kernel of truth rather than getting defensive.",
      "Explain the concrete adjustment you made and how people respond to it now.",
    ],
    bestAnswers: [
      {
        angle: "Jumping straight to solutions too quickly",
        script:
          "In the past, colleagues have occasionally pointed out that because I'm very action-oriented, I can jump into problem-solving mode before everyone has finished sharing their perspective. That feedback really stuck with me. Now I make a conscious effort in meetings to ask 'What else are we seeing?' and listen fully before proposing a solution—and teammates have noticed conversations feel much more collaborative.",
      },
      {
        angle: "Being too brief in written messages",
        script:
          "Earlier in my career, a couple of peers mentioned that my emails and chat messages could feel a bit abrupt when I was busy because I was purely focused on efficiency. I appreciated them telling me, and I started taking an extra ten seconds to add context and a warmer tone. It's made day-to-day collaboration noticeably smoother.",
      },
    ],
    avoidTips: [
      "Don't say 'Nothing, people never criticize me'—nobody believes that.",
      "Don't share feedback and then argue why the other people were wrong.",
    ],
  },
  {
    number: 27,
    id: "biggest-criticism-from-boss",
    question: "What is the biggest criticism you received from your boss?",
    category: "Pressure & Criticism",
    difficulty: "Tricky",
    whatTheyTest:
      "Ego management, respect for leadership, and whether you turn tough feedback into measurable growth.",
    formulaSteps: [
      "Share one specific, credible critique from a real past manager without badmouthing them.",
      "Own it cleanly—show you welcomed the coaching.",
      "Detail what you changed immediately and how your manager responded afterward.",
    ],
    bestAnswers: [
      {
        angle: "Not escalating blockers early enough",
        script:
          "A few years ago, my manager pulled me aside and told me I was waiting too long to flag blockers because I kept trying to solve every issue entirely on my own before bringing it up. She was right—by the time I escalated, the window to adjust had narrowed. After that conversation, I started giving a quick mid-week heads-up whenever a risk appeared, along with two proposed options. In my very next review, she highlighted my proactive communication as one of my biggest strengths.",
      },
      {
        angle: "Tailoring updates for senior audiences",
        script:
          "My previous manager gave me great constructive feedback that my project updates included too much operational detail for senior executives who only wanted the headline impact and risks. I reworked my reporting into an executive-summary-first format—bottom line up front, details below—and leadership began using my template across other teams.",
      },
    ],
    avoidTips: [
      "Never criticize or complain about your boss—even if you felt the feedback was harsh.",
      "Don't choose a serious integrity or reliability failure (like missing deadlines repeatedly).",
    ],
  },
  {
    number: 28,
    id: "worst-thing-gotten-away-with",
    question: "What is the worst thing that you have ever gotten away with?",
    category: "Curveballs & Personality",
    difficulty: "Curveball",
    whatTheyTest:
      "Integrity, judgment, and grace under an awkward curveball—can you stay lighthearted without confessing a red flag?",
    formulaSteps: [
      "Keep it completely harmless, lighthearted, and human—never confess theft, dishonesty, or workplace misconduct.",
      "Either pick a mild, relatable non-serious story (e.g., from school/childhood or a tiny harmless slip) OR pivot playfully to your integrity.",
      "Close on a warm, self-aware note that reinforces trustworthiness.",
    ],
    bestAnswers: [
      {
        angle: "Harmless, relatable & self-aware",
        script:
          "Honestly, I'm a terrible rule-breaker—guilt usually catches up with me in about five minutes! Probably the 'worst' thing I got away with was back in school when I accidentally submitted a draft version of a paper with a funny placeholder title still in the header, and the professor somehow thought it was intentional humor and gave me top marks. At work, though, I'm very much a 'flag mistakes early and fix them properly' person rather than trying to slip anything past anyone.",
      },
      {
        angle: "Light workplace humor + integrity pivot",
        script:
          "Probably sneaking the very last chocolate biscuit out of the office kitchen without admitting it! Jokes aside, when it comes to actual work, I really don't believe in 'getting away with' shortcuts—mistakes always surface eventually, so it's much better to own something transparently on day one and fix it cleanly.",
      },
    ],
    avoidTips: [
      "NEVER confess anything involving lying on a CV, cutting safety/compliance corners, taking company property, or covering up a work mistake.",
      "Don't freeze up or take it overly seriously—a light touch shows great social intelligence.",
    ],
  },
  {
    number: 29,
    id: "dream-job",
    question: "What is your dream job?",
    category: "Motivation & Career Path",
    difficulty: "Essential",
    whatTheyTest:
      "Career alignment and retention—will *this* role genuinely satisfy what you're aiming for, or will you leave in 6 months?",
    formulaSteps: [
      "Describe your dream job in terms of *impact, skills, environment, and growth*—not a rigid unrelated title.",
      "Make sure those core elements align strongly with the role you're interviewing for right now.",
      "Show realistic ambition for how you'd like to grow over the next 3–5 years.",
    ],
    bestAnswers: [
      {
        angle: "Craft, impact & great team aligned to this role",
        script:
          "My dream job is less about a fancy title and more about three things: doing work that genuinely helps people or solves meaningful problems, collaborating with a sharp, supportive team, and having room to keep stretching my skills into greater responsibility over time. That's actually why this role jumped out at me—it combines the day-to-day craft I enjoy most with a clear path to keep growing.",
      },
      {
        angle: "Growing into deeper leadership / mastery",
        script:
          "Long-term, my dream role is becoming a trusted go-to leader in this field—someone who not only delivers high-impact projects but also mentors newer team members and helps shape strategy. Right now, this position is the ideal foundation to deepen my hands-on mastery and earn that next level of scope.",
      },
    ],
    avoidTips: [
      "Don't say something totally unrelated ('Opening a beach bar' or 'Running my own competing startup next year').",
      "Avoid overly cheesy flattery like 'Literally this exact job right here!' without explaining *why*.",
    ],
  },
  {
    number: 30,
    id: "professional-development-plan",
    question: "What is your professional development plan?",
    category: "Motivation & Career Path",
    difficulty: "Essential",
    whatTheyTest:
      "Long-term ambition, self-investment, and whether you take ownership of keeping your skills sharp.",
    formulaSteps: [
      "Share 1–2 concrete skills, certifications, or capabilities you are actively developing right now.",
      "Explain *how* you learn (courses, mentoring, hands-on stretch projects, industry reading).",
      "Connect your 1–3 year growth roadmap directly to delivering higher value in this role.",
    ],
    bestAnswers: [
      {
        angle: "Structured near-term + medium-term plan",
        script:
          "I break my development plan into two horizons. Over the next 6 to 12 months, I'm focused on mastering the core tools and domain nuances of this role while sharpening my [Specific Relevant Skill, e.g., data analysis / stakeholder presentation] through hands-on projects and targeted coursework. Over the next 2 to 3 years, I want to grow into mentoring junior teammates and leading broader cross-functional initiatives. I treat learning as a regular weekly habit rather than something I wait for an annual review to start.",
      },
      {
        angle: "Certification + practical application",
        script:
          "I'm currently working toward [Relevant Skill/Certification] and applying what I learn directly to real workflows so it sticks. Alongside formal training, I actively seek feedback from senior peers and read industry case studies each week to stay ahead of changes in the field.",
      },
    ],
    avoidTips: [
      "Don't say 'I haven't really thought about it—I just go with the flow.'",
      "Don't outline a plan that immediately leads out of the company or into a totally different career.",
    ],
  },
  {
    number: 31,
    id: "what-makes-you-angry",
    question: "What makes you angry?",
    category: "Pressure & Criticism",
    difficulty: "Curveball",
    whatTheyTest:
      "Temperament, professionalism, and emotional control—are you volatile, or do you channel frustration productively?",
    formulaSteps: [
      "Reframe 'angry' calmly as 'what frustrates me'—showing you stay composed in the workplace.",
      "Point to a values-based trigger (like unfairness, dishonesty, or letting avoidable issues hurt a customer/team).",
      "Immediately explain how you respond constructively instead of losing your temper.",
    ],
    bestAnswers: [
      {
        angle: "Values-based + calm channel",
        script:
          "It honestly takes a lot to make me genuinely angry at work—I'm fairly even-keeled. What does frustrate me is seeing unfair treatment, dishonesty, or someone throwing a teammate under the bus instead of solving a problem together. Even then, I don't believe blowing up helps anything; I take a breath, stick to the facts, and have a calm, direct one-on-one conversation to address the issue constructively.",
      },
      {
        angle: "Preventable harm to customers / quality",
        script:
          "I rarely get visibly angry, though I do feel frustrated when preventable shortcuts negatively affect a customer or patient. When that happens, I channel that energy into fixing the immediate issue first and then tightening the process so it doesn't happen again.",
      },
    ],
    avoidTips: [
      "Never describe losing your temper, yelling, slamming doors, or holding grudges.",
      "Avoid naming common everyday workplace realities like 'last-minute changes' or 'strict bosses.'",
    ],
  },
  {
    number: 32,
    id: "last-time-angry",
    question: "When was the last time you were angry? What happened?",
    category: "Pressure & Criticism",
    difficulty: "Curveball",
    whatTheyTest:
      "Real-world emotional regulation under provocation—prove with a story that you stay respectful and solution-focused.",
    formulaSteps: [
      "Pick a genuine, relatable moment of workplace frustration (not a personal/road-rage blowup).",
      "Be honest that you felt frustrated in the moment, then highlight the pause you took to stay composed.",
      "End with how you resolved it professionally and protected the relationship.",
    ],
    bestAnswers: [
      {
        angle: "Miscommunication resolved calmly",
        script:
          "The last time I felt genuinely frustrated at work was when a critical change to a client deliverable was agreed on in a side conversation without looping in my team, leaving us scrambling hours before the deadline. In the moment, I definitely felt a spike of annoyance—so I took five minutes to cool off before reacting. First, we pulled together to deliver cleanly for the client. The next morning, I had a calm one-on-one with the other lead, explained the impact without blame, and we set up a shared change-log rule. We've worked together smoothly ever since.",
      },
      {
        angle: "Defending a teammate professionally",
        script:
          "A while back, a junior teammate was unfairly blamed in a group email for a delay caused by an upstream dependency. I felt frustrated on their behalf, so instead of firing back an emotional reply-all, I stepped back, pulled the timeline facts together, and clarified the root cause neutrally with the sender. It cleared my teammate's name immediately and kept the conversation professional.",
      },
    ],
    avoidTips: [
      "Don't say 'I literally never get angry'—it sounds unnatural and dodges the behavioral prompt.",
      "Avoid stories where you snapped, vented publicly, or never resolved the conflict.",
    ],
  },
  {
    number: 33,
    id: "why-choose-major",
    question: "Why did you choose your major?",
    category: "Motivation & Career Path",
    difficulty: "Essential",
    whatTheyTest:
      "Intentionality, intellectual curiosity, and how your educational foundation connects to what you do today.",
    formulaSteps: [
      "Share the genuine curiosity or spark that drew you to the subject.",
      "Highlight 2–3 core skills it trained you in (even if your career later pivoted).",
      "Connect those skills directly to the job you're applying for now.",
    ],
    bestAnswers: [
      {
        angle: "Directly related major",
        script:
          "I chose my major because I've always been drawn to understanding how systems and people work together to solve real-world problems. Beyond the technical foundation, it trained me to analyze evidence carefully, communicate clearly under deadlines, and collaborate on team projects—all skills I rely on daily and want to apply directly in this role.",
      },
      {
        angle: "Unrelated major → strong transferable bridge",
        script:
          "I originally chose [Major] because I loved research, storytelling, and understanding human behavior. While my career later moved into [Target Field], that degree ended up being a huge asset—it taught me how to synthesize complex information quickly, ask sharper questions, and communicate persuasively with different audiences, which has helped me stand out in every role since.",
      },
    ],
    avoidTips: [
      "Never say 'Honestly, it seemed easy' or 'My parents made me pick it.'",
      "If your major isn't directly related, own it confidently and emphasize transferable skills.",
    ],
  },
  {
    number: 34,
    id: "why-go-back-to-school",
    question: "Why did you go back to school?",
    category: "Motivation & Career Path",
    difficulty: "Tricky",
    whatTheyTest:
      "Strategic career intent, follow-through, and how your additional training directly increases your value (or how you handle continuous learning if not applicable).",
    formulaSteps: [
      "Frame returning to school as a deliberate, goal-driven investment—not running away from work.",
      "Highlight the exact skill gap or career leap you wanted to master.",
      "Show the concrete payoff: how your combined real-world experience + new qualification make you stronger today.",
    ],
    bestAnswers: [
      {
        angle: "Deliberate upskilling / career pivot",
        script:
          "After working hands-on in industry for a few years, I had a much clearer picture of the exact problems I wanted to solve—and I recognized that deepening my formal training in [Subject/Qualification] would accelerate my impact. Going back with real-world experience made every module immediately practical, and it gave me both the strategic toolkit and the confidence to step into a role like this one.",
      },
      {
        angle: "If you pursued certifications / part-time study instead",
        script:
          "I chose to return to structured study alongside work because my field evolves quickly and I didn't want to rely solely on informal learning. Balancing study with real responsibilities also sharpened my time management, and I was able to apply new frameworks straight onto live projects right away.",
      },
    ],
    avoidTips: [
      "Never say 'I hated my old job and didn't know what else to do' or 'The job market was bad.'",
      "Always emphasize purpose, grit, and the added value you now bring.",
    ],
  },
  {
    number: 35,
    id: "why-take-a-risk-on-you",
    question: "Why should I take a risk on you?",
    category: "Motivation & Career Path",
    difficulty: "Tricky",
    whatTheyTest:
      "Confidence without arrogance, self-awareness about any non-traditional gap, and how you de-risk the hire for the manager.",
    formulaSteps: [
      "Acknowledge the candid question calmly—don't get defensive!",
      "Reframe the 'risk' as high upside backed by proven transferable wins, coachability, and hunger.",
      "Give concrete evidence of how fast you ramp up and deliver results in unfamiliar territory.",
    ],
    bestAnswers: [
      {
        angle: "De-risking a career switch or stretch role",
        script:
          "That's a fair question—I know my background isn't the most traditional cookie-cutter path for this role. The reason it's actually a low-risk, high-upside bet is threefold: first, I already bring proven results in [Core Transferable Skill #1 and #2]; second, I have a track record of ramping up fast in unfamiliar environments—in my last role I mastered a brand-new system in two weeks and wrote the team guide; and third, because I've worked hard to earn this step, you'll get someone deeply motivated, coachable, and determined to make your decision look great within the first 90 days.",
      },
      {
        angle: "Ownership, reliability & fresh perspective",
        script:
          "Every hire carries some risk, even someone who checks every box on paper. What lowers the risk with me is my consistency and ownership—I listen closely, ask smart questions early, never hide problems, and bring fresh perspective from outside the usual mold. Give me clear goals and I'll prove my value quickly through measurable execution, not just promises.",
      },
    ],
    avoidTips: [
      "Don't get defensive ('Why do you think I'm a risk?!') or overly apologetic ('I know I'm underqualified, please give me a chance').",
      "Confidence + evidence of fast ramp-up + clear hunger wins this question every time.",
    ],
  },
];
