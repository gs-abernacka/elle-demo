// Shared content for the Academy detail-page templates (learning-path.html, course.html).
// Each card/button in academy.html links here with a ?item= slug; the page's own
// script picks the matching entry out of the relevant object below and renders it.

const LEARNING_PATHS = {
  "practice-teams": {
    title: "Elle AI for Practice Teams",
    subtitle: "Learn how to evaluate Elle AI and roll it out safely across your practice.",
    intro: "Legal AI is transforming from a nice-to-have into daily infrastructure. This path covers how to evaluate these tools, understand where they fit in daily legal work, and roll them out with confidence.",
    audience: "Anyone responsible for introducing Elle AI to a practice group or evaluating AI governance for legal work.",
    pathNote: "This series is designed as a learning path. You can complete the entire series to get fully up to speed, or start with a little at a time. If you complete the entire pathway you can qualify for a skill badge.",
    sequence: [
      { title: "Explore Elle AI Fundamentals", desc: "Start here to learn how Elle AI fits into your daily legal work.", duration: "0-30 min", tag: "Getting started", img: "photo-office-glass.jpg", progress: { completed: true } },
      { title: "Understand AI Governance for Legal Teams", desc: "A quick intro to evaluating and rolling out AI tools safely.", duration: "0-30 min", tag: "Governance", img: "photo-man-glasses.jpg", progress: { percent: 40 } },
      { title: "Skill Badge: Elle AI Foundations", desc: "Complete this lesson to obtain your skill badge and share it on LinkedIn.", duration: "0-30 min", tag: "Assessment", img: "photo-woman-blue.jpg" }
    ]
  },
  "deadline-workflows": {
    title: "Automate Deadline Workflows",
    subtitle: "Configure rules, ownership, and alerts so deadlines stop relying on memory.",
    intro: "Automated deadline tracking reduces missed filings. This path shows how to configure deadline rules, assign ownership, and connect your calendar tools so matters keep moving without manual work.",
    audience: "Anyone who manages matter deadlines or is tired of tracking them in a spreadsheet.",
    pathNote: "This series is designed as a learning path. Complete it end to end, or start with the basics before diving into live automation building.",
    sequence: [
      { title: "Set Up Deadline Rules", desc: "Configure rules that calculate and track deadlines automatically.", duration: "0-30 min", tag: "Automation", img: "photo-tablet.jpg", progress: { completed: true } },
      { title: "Assign Ownership and Alerts", desc: "Make sure the right person is notified before a deadline is missed.", duration: "0-30 min", tag: "Automation", img: "photo-papers.jpg" },
      { title: "Live Lab: Building Your First Automation", desc: "Join Elle experts to build a deadline automation live.", duration: "30-60 min", tag: "Live Learning Lab", img: "photo-hallway.jpg" }
    ]
  },
  "practice-group-permissions": {
    title: "Setting Up Practice Group Permissions",
    subtitle: "Configure standard and custom permission roles for least-privilege access.",
    intro: "This learning path shows how to configure standard and custom permission roles to enforce least-privilege access across practice groups.",
    audience: "Workspace admins setting up or auditing practice group access.",
    pathNote: "This series is designed as a learning path. Complete both lessons to fully configure practice group permissions.",
    sequence: [
      { title: "Understanding Roles &amp; Permissions", desc: "Learn the difference between standard and custom roles.", duration: "0-30 min", tag: "Administration", img: "photo-man-glasses.jpg" },
      { title: "Configuring Practice Group Access", desc: "Set up least-privilege access for each practice group.", duration: "0-30 min", tag: "Administration", img: "photo-papers.jpg" }
    ]
  },
  "matter-automation-rules": {
    title: "Define Matter Automation Rules",
    subtitle: "Configure deadline rules and automations so matters keep moving.",
    intro: "This learning path shows how to configure deadline rules and automations to keep matters moving without manual work.",
    audience: "Anyone setting up automation rules for their team or practice group.",
    pathNote: "This series is designed as a learning path. Complete both lessons to build your first automation rule end to end.",
    sequence: [
      { title: "Automation Basics", desc: "An overview of triggers, rules, and actions in Elle.", duration: "0-30 min", tag: "Automation", img: "photo-woman-blue.jpg" },
      { title: "Building Your First Rule", desc: "Step-by-step: create a deadline automation rule.", duration: "0-30 min", tag: "Automation", img: "photo-hallway.jpg" }
    ]
  }
};

const COURSES = {
  "essentials": {
    img: "gradient-1.svg",
    title: "Elle Essentials",
    subtitle: "Explore key Elle concepts and how Elle addresses them for legal teams.",
    about: "If you have no prior experience with legal AI tools, this course is for you. You&rsquo;ll learn the basics of search, drafting, and deadline tracking, and how Elle fits into your daily workflow. By the end, you&rsquo;ll understand how to make the most of Elle to support your team&rsquo;s goals.",
    duration: "45 min",
    curriculum: [
      { section: "Getting Started", items: [
        { type: "video", title: "What is Elle AI?", duration: "0-30 min" },
        { type: "video", title: "Search, Draft, and Track", duration: "0-30 min" }
      ] },
      { section: "Assessment", items: [
        { type: "quiz", title: "Skill Badge: Elle Essentials", duration: "0-30 min" }
      ] }
    ]
  },
  "professional-series": {
    img: "gradient-2.svg",
    title: "Elle Professional Series",
    subtitle: "Focused learning for the core skills legal professionals need to meet client goals.",
    about: "This course walks legal professionals through the core skills needed to work efficiently with Elle day to day, from clause libraries to AI-assisted redlining, then reviews what to expect on the Elle Certified Practitioner exam.",
    duration: "1.5 hours",
    curriculum: [
      { section: "Foundations", items: [
        { type: "video", title: "Practitioner Fundamentals", duration: "0-30 min" }
      ] },
      { section: "Drafting", items: [
        { type: "video", title: "Clause Library &amp; Redlining Essentials", duration: "30-60 min" }
      ] },
      { section: "Certification Prep", items: [
        { type: "document", title: "Certification Prep: Elle Certified Practitioner", duration: "30-60 min" }
      ] }
    ]
  },
  "administrator-series": {
    img: "gradient-3.svg",
    title: "Elle Administrator Series",
    subtitle: "Build on your foundational skills and prepare for the Administrator exam.",
    about: "Learn how to configure workspace settings, roles, and permissions, then apply that knowledge to real practice group access before sitting the Elle Certified Administrator exam.",
    duration: "1.5 hours",
    curriculum: [
      { section: "Foundations", items: [
        { type: "video", title: "Workspace Settings &amp; Permissions", duration: "0-30 min" }
      ] },
      { section: "Permissions", items: [
        { type: "video", title: "Setting Up Practice Group Permissions", duration: "0-30 min" }
      ] },
      { section: "Certification Prep", items: [
        { type: "document", title: "Certification Prep: Elle Certified Administrator", duration: "30-60 min" }
      ] }
    ]
  },
  "developer-series": {
    img: "gradient-4.svg",
    title: "Elle Developer Series",
    subtitle: "For teams building custom integrations on Elle&rsquo;s automation and API platform.",
    about: "Learn how to authenticate against the Elle API, automate matter workflows, and connect Elle to the other tools your firm already relies on.",
    duration: "1.5 hours",
    curriculum: [
      { section: "Foundations", items: [
        { type: "video", title: "Elle API Fundamentals", duration: "0-30 min" }
      ] },
      { section: "Automation", items: [
        { type: "video", title: "Define Matter Automation Rules", duration: "0-30 min" }
      ] },
      { section: "Integrations", items: [
        { type: "document", title: "Building Custom Integrations", duration: "30-60 min" }
      ] }
    ]
  },
  "practitioner": {
    img: "gradient-2-plain.png",
    title: "Elle Certified Practitioner",
    subtitle: "Legal professionals looking to develop core Elle AI skills for daily matter work.",
    about: "This certification proves core fluency with Elle: search, drafting, deadline tracking, and matter automation. Complete all modules and pass the final assessment to earn your Elle Certified Practitioner badge.",
    duration: "3 hours",
    partOf: { title: "Elle Professional Series", href: "course.html?item=professional-series" },
    curriculum: [
      { section: "Core Skills", items: [
        { type: "video", title: "Search &amp; Research Fundamentals", duration: "25 min" },
        { type: "video", title: "Drafting with Elle", duration: "30 min" }
      ] },
      { section: "Matter Management", items: [
        { type: "video", title: "Deadline &amp; Matter Tracking", duration: "25 min" }
      ] },
      { section: "Assessment", items: [
        { type: "quiz", title: "Final Assessment", duration: "45 min" }
      ] }
    ]
  },
  "administrator-cert": {
    img: "gradient-1-plain.png",
    title: "Elle Certified Administrator",
    subtitle: "Administrators looking to deepen their skills to confidently manage workspace settings and permissions.",
    about: "This certification proves you can confidently configure and manage an Elle workspace. Complete all modules and pass the final assessment to earn your Elle Certified Administrator badge.",
    duration: "3.5 hours",
    partOf: { title: "Elle Administrator Series", href: "course.html?item=administrator-series" },
    curriculum: [
      { section: "Core Skills", items: [
        { type: "video", title: "Workspace Configuration", duration: "30 min" },
        { type: "video", title: "Roles &amp; Permissions", duration: "30 min" }
      ] },
      { section: "Security", items: [
        { type: "video", title: "Integrations &amp; Security", duration: "30 min" }
      ] },
      { section: "Assessment", items: [
        { type: "quiz", title: "Final Assessment", duration: "45 min" }
      ] }
    ]
  },
  "automation-specialist": {
    img: "gradient-3-plain.png",
    title: "Elle Certified Automation Specialist",
    subtitle: "Teams who want to design multi-step automations and integrations across their tools.",
    about: "This certification proves you can design multi-step automations and integrations across your firm&rsquo;s tools. Complete all modules and pass the final assessment to earn your Elle Certified Automation Specialist badge.",
    duration: "4 hours",
    partOf: { title: "Elle Developer Series", href: "course.html?item=developer-series" },
    curriculum: [
      { section: "Core Skills", items: [
        { type: "video", title: "Automation Rules Deep Dive", duration: "35 min" },
        { type: "video", title: "API &amp; Integration Patterns", duration: "40 min" }
      ] },
      { section: "Design", items: [
        { type: "video", title: "Designing Multi-Step Workflows", duration: "35 min" }
      ] },
      { section: "Assessment", items: [
        { type: "quiz", title: "Final Assessment", duration: "45 min" }
      ] }
    ]
  },
  "redlining-live-lab": {
    img: "gradient-4.svg",
    title: "Live Lab: Drafting Faster with Elle&rsquo;s Redlining Assistant",
    subtitle: "Move from manual redlining to AI-assisted review, live with our drafting experts.",
    about: "Join this live learning lab to see Elle&rsquo;s redlining assistant in action. Our drafting experts walk through a real redline from start to finish, take questions, and leave time for hands-on practice.",
    duration: "1 hour",
    partOf: { title: "Automate Deadline Workflows", href: "learning-path.html?item=deadline-workflows" },
    curriculum: [
      { section: "Live Session", items: [
        { type: "live", title: "Live walkthrough of the redlining assistant", duration: "30 min" },
        { type: "live", title: "Q&amp;A with drafting experts", duration: "20 min" }
      ] },
      { section: "Practice", items: [
        { type: "document", title: "Hands-on practice session", duration: "10 min" }
      ] }
    ]
  }
};
