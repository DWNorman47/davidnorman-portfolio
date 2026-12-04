/* =====================================================================
 * portfolio.models.ts
 * ---------------------------------------------------------------------
 * GIST: The "shapes" of the site's data. No real data lives here.
 *       This file only says what each kind of thing must contain.
 *
 * ANALOGY: Blank forms at the DMV.
 *   - A "Job" form has boxes for title, company, start date, and so on.
 *   - This file prints the blank forms.
 *   - portfolio-data.ts fills them in.
 *
 * TERM: "interface"
 *   A TypeScript description of an object's shape.
 *   It is deleted when the app is built, so it costs nothing.
 *   It only exists to catch mistakes while you type,
 *   like spellcheck for data. Forget a box? Red squiggle.
 *
 * TERM: "export"
 *   Lets other files use this. Without it, the interface is private
 *   to this file, like a note you never hand to anyone.
 * ===================================================================== */

/** Who I am: the info in the page's header, footer, and the terminal's whoami. */
export interface Profile {
  name: string;
  headline: string; // short job title, e.g. "Full-Stack Developer"
  focus: string; // main tools, e.g. ".NET, SQL Server, React & Angular"
  location: string;
  email: string;
  linkedin: string; // full web address
  github: string; // full web address
  resumeUrl: string; // path to the PDF inside the /public folder
  summary: string; // the paragraph from the top of the résumé
  careerStartYear: number; // used to work out "years of experience"
}

/** One job on the résumé. */
export interface Job {
  id: string; // short unique name. @for loops use it to tell items apart.
  role: string;
  company: string;
  client?: string; // the "?" means optional. Not every job has a client.
  start: string; // 'YYYY-MM'. Angular's date pipe can read this format.
  end: string | null; // null means "still working here".
  note?: string; // a small italic line, e.g. "Full-time contract role"
  highlights: string[]; // the bullet points
  stack: string[]; // the tools used there
}

/** A labeled group of skills, like one row of the résumé's skills table. */
export interface SkillGroup {
  name: string;
  icon: string; // a single character or emoji shown next to the name
  skills: string[];
}

/** A smaller project (freelance work). */
export interface SideProject {
  name: string;
  place: string;
  year: number;
  summary: string;
}

export interface Education {
  degree: string;
  school: string;
  year: number;
}

/**
 * A union type: the value must be EXACTLY one of these strings.
 * ANALOGY: a light switch with labeled positions. You can't set it to "banana".
 */
export type GameStatus = 'live' | 'wip';

/** One game in the arcade. */
export interface Game {
  id: string; // also the folder name in the davria-games repo
  name: string;
  emoji: string;
  tagline: string;
  players: string | null; // e.g. "3–16". null when unknown.
  tags: string[];
  url: string; // where "Play" goes
  status: GameStatus; // 'live' = finished, 'wip' = work in progress
  accent: string; // a CSS color for the card's glow
  shot?: string; // a screenshot in /public/shots/games/. Optional: WIP games show their emoji instead.
}

/**
 * One screenshot, with everything the page needs to show it well.
 * width + height are the image's real size in pixels. The browser uses
 * them to save the right amount of space BEFORE the image arrives,
 * so the page doesn't jump when it loads.
 * ANALOGY: reserving a table for 4 before your friends show up.
 */
export interface Screenshot {
  id: string;
  label: string; // short name for the thumbnail button, e.g. "Payroll"
  src: string; // path inside /public, e.g. 'shots/opsfloa/payroll.webp'
  width: number;
  height: number;
  alt: string; // describes the picture for screen readers (and if it fails to load)
  caption: string; // one line shown under the big picture
}

/** One big number in the OpsFloa stats, e.g. "3,200+ commits". */
export interface OpsStat {
  value: number; // the number to count up to
  suffix: string; // text right after the number, e.g. "+" or "K+"
  label: string; // what the number counts
  detail: string; // one short line of context
}

/** One area of OpsFloa, like "Time & Payroll". */
export interface OpsModule {
  id: string;
  name: string;
  icon: string;
  summary: string;
  features: string[];
}

/** Everything about OpsFloa, bundled into one object. */
export interface OpsfloaInfo {
  url: string;
  tagline: string;
  pitch: string;
  problem: string; // the problem OpsFloa solves, in a sentence or two
  painPoints: string[]; // what it replaces, as short labels
  heroShot: Screenshot; // the screenshot at the top of the page
  screenshots: Screenshot[]; // the tour in "What I built"
  started: string; // 'YYYY-MM'
  statsAsOf: string; // when the stats were counted
  stats: OpsStat[];
  modules: OpsModule[];
  stack: string[];
  engineering: string[]; // proof it is built to production standards
  aiStory: string; // how AI was used to build it
  replaces: string; // the "why customers pay" line
  valueCompare: string; // a price comparison that shows the value
}

/** The three base plans. Same trick as GameStatus: only these values allowed. */
export type PlanId = 'free' | 'starter' | 'business';

/** One OpsFloa subscription plan. */
export interface Plan {
  id: PlanId;
  name: string;
  monthly: number; // price per month in US dollars
  yearly: number | null; // price when paid yearly (null = no yearly option)
  seatsIncluded: number; // people included in the base price
  maxSeats: number | null; // biggest crew allowed (null = no limit)
  extraSeatMonthly: number | null; // price per person above seatsIncluded
  extraSeatYearly: number | null;
  pitch: string;
  highlights: string[];
}

export type AddOnId = 'qbo' | 'planroom' | 'takeoff';

/** An optional extra a customer can buy on top of a plan. */
export interface AddOn {
  id: AddOnId;
  name: string;
  monthly: number;
  summary: string;
  minPlan?: PlanId; // the cheapest plan this add-on works with
  needs?: AddOnId; // another add-on this one is built on top of
}
