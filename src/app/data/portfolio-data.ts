/* =====================================================================
 * portfolio-data.ts
 * ---------------------------------------------------------------------
 * GIST: Every word, number, link, and screenshot path on the site
 *       lives in this ONE file. The home page and the bonus terminal
 *       both read from here. Change a fact once, and both update.
 *
 * ANALOGY: A restaurant's pantry.
 *   - Two chefs (the home page and the terminal) cook different dishes.
 *   - They both take ingredients from the same pantry.
 *   - Restock the pantry once, and every dish gets the new ingredient.
 *
 * TERM: "service"
 *   A class that holds data or logic that many components share.
 *   Components don't create it themselves. They ASK for it with inject().
 *
 * TERM: "@Service()" (new in Angular 22)
 *   A "decorator": a label stuck on top of a class.
 *   This label tells Angular: "make ONE of these for the whole app
 *   and hand that same one to anyone who asks."
 *   ANALOGY: one office coffee machine that everyone shares,
 *   instead of a coffee machine on every desk.
 *   (Older Angular wrote this as @Injectable({ providedIn: 'root' }).)
 *
 * WHY NO SIGNALS HERE?
 *   A signal is for a value that CHANGES while the page is open
 *   (like "which tab is selected"). This content never changes,
 *   like a printed menu, so plain properties are enough.
 *
 * WHO USES THIS: src/app/home/, src/app/terminal/, and src/app/shared/.
 * ===================================================================== */
import { Service } from '@angular/core';
import {
  AddOn,
  Education,
  Game,
  Job,
  OpsfloaInfo,
  Plan,
  Profile,
  SideProject,
  SkillGroup,
} from './portfolio.models';

/** Where the games are hosted. Each game's url is built from this. */
const ARCADE_URL = 'https://dwnorman47.github.io/davria-games';

@Service()
export class PortfolioData {
  // -------------------------------------------------------------------
  // WHO I AM
  // "readonly" = this property can be read but never replaced.
  // It's a safety lock, so no component can accidentally overwrite it.
  // -------------------------------------------------------------------
  readonly profile: Profile = {
    name: 'David Norman',
    headline: 'Full-Stack Developer',
    focus: '.NET, SQL Server, React & Angular',
    location: 'Surprise, Arizona',
    email: 'dwnorman47@gmail.com',
    linkedin: 'https://www.linkedin.com/in/david-norman-988b962b',
    github: 'https://github.com/DWNorman47',
    resumeUrl: 'David-Norman-Resume.pdf',
    summary:
      'Full-stack developer with 14 years of experience building software that runs real operations, ' +
      'from law-enforcement applications for Maricopa County to plant and warehouse systems for Koch Foods. ' +
      'I specialize in C#, ASP.NET Core, and SQL Server, and I independently built and run OpsFloa, ' +
      'a live operations SaaS on React, Node.js, and PostgreSQL. Effective on a development team ' +
      "or as a company's sole developer.",
    careerStartYear: 2012,
  };

  /**
   * Years of experience, worked out from today's date.
   * In 2026 this is 14. Next year it becomes 15 on its own.
   * You never have to remember to update it.
   */
  readonly yearsExperience = new Date().getFullYear() - this.profile.careerStartYear;

  // -------------------------------------------------------------------
  // WORK HISTORY (newest first)
  // "readonly Job[]" = a list of Job forms (see portfolio.models.ts).
  // TypeScript checks every entry has the right boxes filled in.
  // -------------------------------------------------------------------
  readonly jobs: readonly Job[] = [
    {
      id: 'intersect',
      role: 'Software Application Developer',
      company: 'The Intersect Group',
      client: "Maricopa County Sheriff's Office",
      start: '2025-07',
      end: null, // null = current job
      note: "Full-time contract role for the Maricopa County Sheriff's Office",
      highlights: [
        "Build and maintain full-stack web applications for the Sheriff's Office that meet interagency cooperation standards.",
        'Develop in .NET Core and SQL Server and deploy to IIS.',
      ],
      stack: ['.NET Core', 'C#', 'SQL Server', 'IIS', 'Visual Studio'],
    },
    {
      id: 'koch',
      role: '.NET Developer',
      company: 'Koch Foods',
      start: '2024-10',
      end: '2025-07',
      highlights: [
        'Maintained nine production applications at once for large food-processing plants and warehouses.',
        'Built, tested, and updated features as part of a full-stack team as business requirements changed.',
      ],
      stack: ['ASP.NET', '.NET Core', 'React', 'WinForms', 'SQL Server'],
    },
    {
      id: 'title2',
      role: 'Applications Developer',
      company: 'Title 2 Business Services',
      start: '2022-09',
      end: '2024-07',
      highlights: [
        "Sole full-stack developer for nearly two years: designed, built, and maintained custom web and Windows applications that streamlined clients' business processes.",
        'Delivered solutions on Azure and the Microsoft Power Platform for the company and its clients.',
      ],
      stack: ['ASP.NET', '.NET Core', 'SQL Server', 'Azure', 'Power Platform'],
    },
    {
      id: 'peoria',
      role: 'Programmer II',
      company: 'Peoria Unified School District',
      start: '2017-12',
      end: '2022-09',
      highlights: [
        'Led development of two key web applications: one public-facing and one for district administration.',
        'Diagnosed and resolved complex technical issues across district programs as part of the development team.',
      ],
      stack: ['ASP.NET', '.NET Core', 'SQL Server', 'SSRS', 'Power Apps'],
    },
    {
      id: 'apsyon',
      role: 'Programmer',
      company: 'Apsyon, Inc.',
      start: '2012-10',
      end: '2017-11',
      highlights: [
        'Programmed cross-platform games in Unity with C#, JavaScript, and Java, shipping to iOS and Android.',
        'Modeled 3D assets in Blender and managed source control with Git and Mercurial.',
      ],
      stack: ['Unity', 'C#', 'JavaScript', 'Java', 'Blender', 'Xcode', 'Android Studio'],
    },
  ];

  // -------------------------------------------------------------------
  // SKILLS
  // coreSkills = the headline skills, shown big on the home page.
  //   Spell each one EXACTLY as it appears in a group below: the home
  //   page uses that to leave them out of the smaller lists, so nothing
  //   shows twice.
  // skillGroups = everything, in 5 groups (the résumé's 7, merged so
  //   the page reads faster).
  // -------------------------------------------------------------------
  readonly coreSkills: readonly string[] = [
    'C#',
    'ASP.NET Core',
    'SQL Server',
    'TypeScript',
    'React',
    'Angular',
    'Node.js',
    'Azure',
  ];

  readonly skillGroups: readonly SkillGroup[] = [
    {
      name: 'Languages',
      icon: '{ }',
      skills: ['C#', 'SQL', 'JavaScript', 'TypeScript', 'HTML/CSS', 'Python', 'VB/VBA', 'Java', 'PHP'],
    },
    {
      name: 'Back end & data',
      icon: '⛁',
      skills: [
        'ASP.NET Core',
        'ASP.NET MVC',
        '.NET',
        'Node.js',
        'Express',
        'REST APIs',
        'SQL Server',
        'PostgreSQL',
        'SSRS',
        'Stripe',
        'QuickBooks Online',
        'Microsoft Power Platform',
      ],
    },
    {
      name: 'Front end',
      icon: '▭',
      skills: ['React', 'Angular', 'Blazor/Razor', 'WinForms', 'Progressive Web Apps (offline-first)'],
    },
    {
      name: 'Cloud, DevOps & practices',
      icon: '☁',
      skills: [
        'Azure',
        'Azure DevOps',
        'IIS',
        'GitHub Actions',
        'Git',
        'TFS',
        'Jenkins',
        'Sentry',
        'Agile/Scrum',
        'Unit testing (Jest, Vitest)',
        'CI',
        'AI-assisted development (Claude Code, Codex)',
      ],
    },
    {
      name: 'Games & 3D',
      icon: '◈',
      skills: ['Unity', 'Unreal Engine', 'Blender', 'WebRTC multiplayer'],
    },
  ];

  readonly sideProjects: readonly SideProject[] = [
    {
      name: 'Ntegra Mas',
      place: 'Honduras',
      year: 2022,
      summary: 'Designed an Excel/VBA inventory management tool that automated administrative tasks and stopped theft.',
    },
    {
      name: "Bozelli's Italian Deli",
      place: 'Arizona',
      year: 2022,
      summary: "Repaired a broken employee-management app in Xcode, reducing HR's administrative workload.",
    },
  ];

  readonly education: Education = {
    degree: 'B.S., Game and Interactive Media Design',
    school: 'Full Sail University',
    year: 2012,
  };

  // -------------------------------------------------------------------
  // OPSFLOA: the big one.
  // Stats were counted from the OpsFloa git repository (Nov 20, 2026).
  // Prices come from the OpsFloa feature list (Nov 2026).
  // -------------------------------------------------------------------
  readonly opsfloa: OpsfloaInfo = {
    url: 'https://opsfloa.com',
    tagline: 'The operations platform for construction and trades businesses.',
    pitch:
      'OpsFloa runs a contractor’s whole operation from one login: crews clocking in on a job site, ' +
      'admins approving hours and running payroll, estimating and bidding, managing projects and ' +
      'subcontractors, taking off quantities from plans, and billing clients. On a phone or a desktop, ' +
      'online or offline. I designed it, built it, and run it as a subscription business.',
    problem:
      'Small contractors run their day on paper timesheets, spreadsheets, and a pile of apps that ' +
      'don’t talk to each other. Hours go missing, payroll eats a day, and the same numbers get typed ' +
      'into three places.',
    painPoints: ['Paper timesheets', 'Spreadsheets', 'Disconnected apps', 'Retyped numbers'],

    // Screenshots: real OpsFloa screens running on demo data (no real
    // customers). The image files live in /public/shots/opsfloa/.
    heroShot: {
      id: 'projects',
      label: 'Projects',
      src: 'shots/opsfloa/projects.webp',
      width: 1140,
      height: 641,
      alt: 'OpsFloa’s Projects page: a card for each job with its hours, overtime, and budget.',
      caption: 'Every job’s hours, overtime, and budget at a glance.',
    },
    screenshots: [
      {
        id: 'clock-in',
        label: 'Crew clock-in',
        src: 'shots/opsfloa/clock-in.webp',
        width: 800,
        height: 450,
        alt: 'The crew view: a worker clocked in to a job, with Break and Mileage buttons.',
        caption: 'The crew’s view: clocked in to a job, with breaks and mileage one tap away.',
      },
      {
        id: 'live-crew',
        label: 'Live crew',
        src: 'shots/opsfloa/live-crew.webp',
        width: 980,
        height: 551,
        alt: 'The office view: pending approvals, who is clocked in now, hours this week, and overtime.',
        caption: 'The office’s view: who is on the clock, what needs approval, and who is in overtime.',
      },
      {
        id: 'payroll',
        label: 'Payroll',
        src: 'shots/opsfloa/payroll.webp',
        width: 932,
        height: 524,
        alt: 'The payroll screen: gross pay, deductions, and net pay for each worker in a pay period.',
        caption: 'Approved hours become paychecks: gross, deductions, and net pay for every worker.',
      },
      {
        id: 'plan-room',
        label: 'Plan Room',
        src: 'shots/opsfloa/plan-room.webp',
        width: 1280,
        height: 720,
        alt: 'The Plan Room: a civil site plan open in the browser with markups and measuring tools.',
        caption: 'Plan sets open in the browser, where teams mark them up, measure, and take off quantities.',
      },
      {
        id: 'reports',
        label: 'Reports',
        src: 'shots/opsfloa/reports.webp',
        width: 1240,
        height: 698,
        alt: 'The performance report: hours this week and month, pending approvals, mileage, and a daily hours chart.',
        caption: 'Reports on hours by day, week, project, and person.',
      },
    ],

    started: '2026-03',
    statsAsOf: 'November 2026',
    stats: [
      { value: 3200, suffix: '+', label: 'commits', detail: 'in about 8 months' },
      { value: 540, suffix: 'K+', label: 'lines of code', detail: 'across 2,700+ files' },
      { value: 1000, suffix: '+', label: 'automated test files', detail: 'run on every push by CI' },
      { value: 430, suffix: '+', label: 'database migrations', detail: 'PostgreSQL, versioned' },
      { value: 90, suffix: '+', label: 'API route files', detail: 'Node.js + Express' },
      { value: 11, suffix: '', label: 'trades in Takeoff', detail: 'earthwork to flooring' },
    ],
    modules: [
      {
        id: 'time',
        name: 'Time & Payroll',
        icon: '⏱',
        summary: 'Crews clock in from their phones. Payroll is ready when the week ends.',
        features: [
          'One-tap clock in/out',
          'GPS geofencing stops off-site clock-ins',
          'Daily and weekly overtime rules',
          'Approval queue with bulk approve',
          'Pay periods and pay stubs',
          'Certified payroll (WH-347)',
          'QuickBooks Online sync',
        ],
      },
      {
        id: 'schedule',
        name: 'Scheduling & Dispatch',
        icon: '▦',
        summary: 'Shifts, work orders, and customer bookings in one calendar.',
        features: [
          'Drag-and-drop shift calendar',
          'Customers book themselves online',
          'Public service-request form',
          'Work orders from requests',
          'Reminders in English or Spanish',
        ],
      },
      {
        id: 'field',
        name: 'Field Records',
        icon: '⛑',
        summary: 'The whole day on site, captured where it happens.',
        features: [
          'Daily reports with photos and video',
          'Punch lists and RFIs',
          'Safety talks with sign-off',
          'Inspection and safety checklists',
          'Incident reports',
          'Haul / production log',
        ],
      },
      {
        id: 'projects',
        name: 'Projects & Office',
        icon: '▤',
        summary: 'Budgets, paperwork, and subcontractors for every job.',
        features: [
          'Budget tracking per project',
          'Change orders and submittals',
          'Lien waivers',
          'Subcontractors and purchase orders',
          'Document storage and closeout',
        ],
      },
      {
        id: 'estimating',
        name: 'Estimating & Billing',
        icon: '$',
        summary: 'From bid to invoice without retyping a number.',
        features: [
          'Estimates and bids from a price catalog',
          'Customers accept online',
          'Turn a won bid into a job',
          'Invoices and payments',
          'Job profit & loss and WIP reports',
        ],
      },
      {
        id: 'inventory',
        name: 'Inventory & Equipment',
        icon: '▣',
        summary: 'Know what you own, where it is, and who has it.',
        features: [
          'Stock by location, rack, and bin',
          'Transfers and cycle counts',
          'Reorder alerts',
          'Equipment check-out and return',
          'Rentals and maintenance history',
        ],
      },
      {
        id: 'plans',
        name: 'Plan Room & Takeoff',
        icon: '⌖',
        summary: 'Open the plans in a browser, measure them, and turn them into a priced bid.',
        features: [
          'Mark up plans and measure to scale',
          'Live co-editing with teammates',
          'Takeoff across 11 trades',
          'Earthwork cut/fill from contours',
          'Priced takeoff lines become a branded bid',
        ],
      },
      {
        id: 'platform',
        name: 'Platform & AI',
        icon: '✦',
        summary: 'Works offline, installs like an app, and has an AI assistant built in.',
        features: [
          'Offline-first PWA: submissions sync when signal returns',
          'Push notifications',
          'Two-factor authentication',
          'Role permissions and module toggles',
          'AI assistant that prepares changes and waits for a yes',
          'Stripe billing with a customer portal',
        ],
      },
    ],
    stack: [
      'React',
      'Vite',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Stripe',
      'QuickBooks Online API',
      'Cloudflare R2',
      'Sentry',
      'GitHub Actions',
    ],
    engineering: [
      'Multi-tenant: every company sees only its own data',
      'Offline queue that syncs when signal returns',
      'Stripe webhooks keep subscriptions in sync',
      'CI on GitHub Actions with Jest and Vitest',
      'Production database backups and staging refreshes',
      'Error monitoring with Sentry',
    ],
    aiStory:
      'OpsFloa is AI-generated. I direct Claude Code and Codex like a development team: ' +
      'I design the features, review the changes, and hold the code to production standards with ' +
      'automated tests and CI. That is how one person shipped a platform this size in months.',
    replaces:
      'One login replaces paper timesheets, spreadsheets, and a pile of disconnected tools.',
    valueCompare:
      'Dedicated takeoff software runs $1,500–$4,000 per seat per year, and most of it covers one trade. ' +
      'OpsFloa’s Takeoff add-on covers eleven for $60 a month.',
  };

  // -------------------------------------------------------------------
  // OPSFLOA PRICING
  // IMPORTANT: keep these in order Free → Starter → Business.
  // pricing.ts picks "the first plan that fits", so order matters,
  // like trying on shoes from smallest to biggest.
  // -------------------------------------------------------------------
  readonly plans: readonly Plan[] = [
    {
      id: 'free',
      name: 'Free',
      monthly: 0,
      yearly: 0,
      seatsIncluded: 5,
      maxSeats: 5,
      extraSeatMonthly: null,
      extraSeatYearly: null,
      pitch: 'Get a small crew off paper today. No credit card.',
      highlights: ['Up to 5 people', 'Time clock and approvals', 'Scheduling and time off', '5 estimates/invoices a month'],
    },
    {
      id: 'starter',
      name: 'Starter',
      monthly: 20,
      yearly: 200,
      seatsIncluded: 10,
      maxSeats: 10,
      extraSeatMonthly: null,
      extraSeatYearly: null,
      pitch: 'For growing crews that need the office side too.',
      highlights: ['Up to 10 people', 'GPS geofencing', 'Unlimited estimates and invoices', 'Online booking and work orders'],
    },
    {
      id: 'business',
      name: 'Business',
      monthly: 45,
      yearly: 450,
      seatsIncluded: 15,
      maxSeats: null,
      extraSeatMonthly: 5,
      extraSeatYearly: 50,
      pitch: 'Scales with your crew: 15 people included, $5 per extra person.',
      highlights: ['All of Field and Projects', 'Full inventory and equipment', 'Financial reports (job P&L, WIP)', 'AI assistant'],
    },
  ];

  readonly addOns: readonly AddOn[] = [
    {
      id: 'qbo',
      name: 'QuickBooks Online',
      monthly: 25,
      summary: 'Push time and payroll straight into QuickBooks.',
      minPlan: 'starter',
    },
    {
      id: 'planroom',
      name: 'Plan Room',
      monthly: 40,
      summary: 'View, mark up, and measure plan sets in the browser.',
    },
    {
      id: 'takeoff',
      name: 'Takeoff',
      monthly: 60,
      summary: 'Quantity takeoff for 11 trades, priced into a bid.',
      needs: 'planroom',
    },
  ];

  // -------------------------------------------------------------------
  // GAME ARCADE
  // Live games first, then works in progress (same as the live site).
  // Live games have a screenshot ("shot") in /public/shots/games/.
  // -------------------------------------------------------------------
  readonly arcadeUrl = ARCADE_URL;

  readonly games: readonly Game[] = [
    {
      id: 'gamenight',
      name: 'Game Night',
      emoji: '🎉',
      tagline: 'A party pack with Quip Clash, Bluff, and Story Chain. Phones play, the TV hosts.',
      players: '3–16',
      tags: ['Party', 'Cast to TV'],
      url: `${ARCADE_URL}/games/gamenight/index.html`,
      status: 'live',
      shot: 'shots/games/gamenight.webp',
      accent: '#f472b6',
    },
    {
      id: 'settlers',
      name: 'Settlers',
      emoji: '🏠',
      tagline: 'Build settlements, roads, and cities on a hex grid. Race to 10 victory points.',
      players: null,
      tags: ['Strategy', 'Hex grid'],
      url: `${ARCADE_URL}/games/settlers/index.html`,
      status: 'live',
      shot: 'shots/games/settlers.webp',
      accent: '#f59e0b',
    },
    {
      id: 'phrasepass',
      name: 'Phrase Pass',
      emoji: '📱',
      tagline: 'A word-guessing party game. Connect phones, pass the phrase, beat the timer.',
      players: null,
      tags: ['Party', 'Phones as controllers'],
      url: `${ARCADE_URL}/games/phrasepass/index.html`,
      status: 'live',
      shot: 'shots/games/phrasepass.webp',
      accent: '#60a5fa',
    },
    {
      id: 'railroutes',
      name: 'Rail Routes',
      emoji: '🚂',
      tagline: 'A train game for 2–8 phones. Collect cards, claim routes across North America, connect your tickets.',
      players: '2–8',
      tags: ['Strategy', 'Phones as controllers'],
      url: `${ARCADE_URL}/games/railroutes/index.html`,
      status: 'live',
      shot: 'shots/games/railroutes.webp',
      accent: '#34d399',
    },
    {
      id: 'mystery',
      name: 'Mystery Party',
      emoji: '🔍',
      tagline: 'A cast-to-TV murder mystery. Explore rooms, question suspects, catch the culprit.',
      players: null,
      tags: ['Party', 'Cast to TV'],
      url: `${ARCADE_URL}/games/mystery/index.html`,
      status: 'wip',
      accent: '#a78bfa',
    },
    {
      id: 'pit',
      name: 'Pit',
      emoji: '🃏',
      tagline: 'Real-time commodity trading. Trade cards with friends to corner the market.',
      players: null,
      tags: ['Party', 'Real-time trading'],
      url: `${ARCADE_URL}/games/pit/index.html`,
      status: 'wip',
      accent: '#fb7185',
    },
    {
      id: 'easel',
      name: 'Easel',
      emoji: '🎨',
      tagline: 'A painting party: repaint a picture from memory, share a canvas, or play telephone with drawings.',
      players: null,
      tags: ['Party', 'Cast to TV'],
      url: `${ARCADE_URL}/games/easel/index.html`,
      status: 'wip',
      accent: '#fbbf24',
    },
    {
      id: 'subhunt',
      name: 'Sub Hunt',
      emoji: '🌊',
      tagline: 'A silent submarine duel on your own phones. Move unseen, ping the depths, fire torpedoes.',
      players: '2',
      tags: ['Head-to-head', 'Stealth'],
      url: `${ARCADE_URL}/games/subhunt/index.html`,
      status: 'wip',
      accent: '#22d3ee',
    },
    {
      id: 'garden',
      name: 'Garden & Trade',
      emoji: '🌱',
      tagline: 'Grow vegetables, trade with friends, and fill baskets for trust points.',
      players: null,
      tags: ['Party', 'Trading'],
      url: `${ARCADE_URL}/games/garden/index.html`,
      status: 'wip',
      accent: '#86efac',
    },
  ];

  /** How the arcade games are built. Shown next to the game intros. */
  readonly arcadeFacts = {
    stack: ['JavaScript', 'HTML5', 'CSS', 'WebRTC (PeerJS)'],
    howItWorks: [
      'One screen hosts the game: a TV or a laptop.',
      'Everyone joins from their own phone’s browser with a room code.',
      'Phones connect peer-to-peer over WebRTC. No installs, no accounts.',
    ],
    aiStory: 'Built with AI assistance (Claude and Codex): I design the games, direct the AI, and playtest.',
  };
}
