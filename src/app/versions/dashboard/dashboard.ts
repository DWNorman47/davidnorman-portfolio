/* =====================================================================
 * dashboard.ts — VERSION 3: "Ops Dashboard".
 * ---------------------------------------------------------------------
 * GIST: My career shown as an operations dashboard, the kind of
 *       screen OpsFloa gives a company owner: a sidebar, live status,
 *       KPI cards, an inventory table (skills), a timesheet (jobs),
 *       and a revenue panel (OpsFloa).
 *
 * ANALOGY: The control room of a factory.
 *   Instead of a brochure about the factory, you walk into the room
 *   where the screens show what is running right now.
 *
 * BIG IDEA IN THIS FILE: switching panels with a signal.
 *   - section is a signal holding which panel is open ('overview', ...).
 *   - The sidebar buttons call select('skills'), which sets the signal.
 *   - The template uses @switch (section()) to show ONE panel.
 *   No page reload, no router: just one value that changes.
 *   ANALOGY: a TV with one screen and an input button
 *   (HDMI 1, HDMI 2...). Same screen, different source.
 *
 * FILES IN THIS FOLDER:
 *   dashboard.ts / .html / .css      this version
 *   mrr-simulator.ts / .html / .css  the "what could OpsFloa earn" simulator
 * ===================================================================== */
import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { PortfolioData } from '../../data/portfolio-data';
import { Job } from '../../data/portfolio.models';
import { CountUp } from '../../shared/count-up';
import { GameLobbyIntro } from '../../shared/game-lobby-intro/game-lobby-intro';
import { PricingCalculator } from '../../shared/pricing-calculator/pricing-calculator';
import { Reveal } from '../../shared/reveal';
import { TenurePipe } from '../../shared/tenure-pipe';
import { MrrSimulator } from './mrr-simulator';

/** The panels. A union type: section can only ever be one of these. */
type SectionId = 'overview' | 'skills' | 'work' | 'opsfloa' | 'arcade' | 'contact';

/** One button in the sidebar. */
interface NavItem {
  id: SectionId;
  label: string;
  icon: string;
}

/** One KPI card on the Overview panel. */
interface Kpi {
  label: string;
  value: number;
  suffix: string;
  note: string;
}

/** One row of the skills "inventory" table. */
interface SkillRow {
  name: string;
  group: string; // which résumé group it came from
  jobs: number; // how many jobs listed it in their stack
  lastUsed: string | null; // 'Now', a year like '2025', or null (not in any job stack)
  companies: string[]; // where it was used
}

/** One line in the "recent activity" feed. */
interface Activity {
  when: string; // 'Now' or a 'YYYY-MM' date
  text: string;
  tone: 'green' | 'teal' | 'amber';
}

/**
 * The résumé's skills list and the jobs' stacks don't always use the
 * same words. This tiny dictionary says "these mean the same thing".
 * TERM: Record<string, string[]> = an object whose keys are text and
 * whose values are lists of text. Like a phone book: name → numbers.
 */
const SKILL_ALIASES: Record<string, string[]> = {
  '.NET': ['.NET Core'],
  'Microsoft Power Platform': ['Power Platform'],
};

@Component({
  selector: 'app-dashboard',
  // Every tag, pipe, or directive used in dashboard.html must be listed here.
  imports: [DatePipe, CountUp, Reveal, TenurePipe, PricingCalculator, GameLobbyIntro, MrrSimulator],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly data = inject(PortfolioData);
  private readonly destroyRef = inject(DestroyRef);

  // ===================================================================
  // 1. THE SIDEBAR AND THE PANEL SWITCH
  // ===================================================================
  protected readonly nav: readonly NavItem[] = [
    { id: 'overview', label: 'Overview', icon: '◱' },
    { id: 'skills', label: 'Skills inventory', icon: '▣' },
    { id: 'work', label: 'Work history', icon: '▤' },
    { id: 'opsfloa', label: 'OpsFloa revenue', icon: '$' },
    { id: 'arcade', label: 'Arcade', icon: '✦' },
    { id: 'contact', label: 'Contact', icon: '✉' },
  ];

  /** Which panel is open. Starts on the Overview. */
  protected readonly section = signal<SectionId>('overview');

  /** The open panel's nav item (used for the panel's title). */
  protected readonly current = computed(() => this.nav.find((n) => n.id === this.section()) ?? this.nav[0]);

  /** Open a panel, and scroll back up so its top is visible. */
  protected select(id: SectionId): void {
    this.section.set(id);
    // Only scroll if we're further down the page than the dashboard's top.
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
  }

  // ===================================================================
  // 2. THE LIVE "ON THE CLOCK" COUNTER
  // ===================================================================
  /** The current job: the one with no end date (end === null). */
  protected readonly currentJob: Job = this.data.jobs.find((j) => j.end === null) ?? this.data.jobs[0];

  /** When the current job started, as a timestamp (milliseconds since 1970). */
  private readonly clockStart = this.monthStart(this.currentJob.start);

  /** "Now", refreshed every second by the timer in the constructor. */
  private readonly now = signal(Date.now());

  /**
   * Time on the clock, split into days / hours / minutes / seconds.
   * computed() re-runs every time now() changes, so once per second.
   * ANALOGY: a parking-garage ticket machine that keeps re-reading
   * the clock and showing how long you've been parked.
   */
  protected readonly onTheClock = computed(() => {
    let seconds = Math.max(0, Math.floor((this.now() - this.clockStart) / 1000));
    const days = Math.floor(seconds / 86_400); // 86,400 seconds in a day
    seconds %= 86_400; // keep only what's left over after whole days
    const hours = Math.floor(seconds / 3_600);
    seconds %= 3_600;
    const minutes = Math.floor(seconds / 60);
    return { days, hours, minutes, seconds: seconds % 60 };
  });

  // ===================================================================
  // 3. OVERVIEW: KPI CARDS AND ACTIVITY FEED
  // ===================================================================
  // Pull the first three OpsFloa stats out of the list and give each a
  // name ([0] = first item, [1] = second...). Like unpacking a lunchbox
  // into labeled spots, so the code below reads "commits", not "stats[0]".
  private readonly ops = this.data.opsfloa;
  private readonly commits = this.ops.stats[0];
  private readonly lines = this.ops.stats[1];
  private readonly tests = this.ops.stats[2];

  protected readonly liveGames = this.data.games.filter((g) => g.status === 'live').length;
  protected readonly wipGames = this.data.games.length - this.liveGames;

  protected readonly kpis: readonly Kpi[] = [
    {
      label: 'Years of experience',
      value: this.data.yearsExperience,
      suffix: '+',
      note: `since ${this.data.profile.careerStartYear}`,
    },
    { label: 'OpsFloa commits', value: this.commits.value, suffix: this.commits.suffix, note: this.commits.detail },
    { label: 'OpsFloa lines of code', value: this.lines.value, suffix: this.lines.suffix, note: this.lines.detail },
    { label: 'Automated test files', value: this.tests.value, suffix: this.tests.suffix, note: this.tests.detail },
    { label: 'Production apps at once', value: 9, suffix: '', note: 'Koch Foods plants and warehouses' },
    {
      label: 'Browser games',
      value: this.data.games.length,
      suffix: '',
      note: `${this.liveGames} live · ${this.wipGames} in progress`,
    },
  ];

  /** A short activity feed, built only from real data. */
  protected readonly activity: readonly Activity[] = [
    {
      when: 'Now',
      text: `On the clock: ${this.currentJob.role}, ${this.currentJob.client ?? this.currentJob.company}`,
      tone: 'green',
    },
    {
      when: 'Now',
      text: `Game Arcade: ${this.liveGames} games live, ${this.wipGames} in progress`,
      tone: 'teal',
    },
    {
      when: this.ops.started,
      text: `First commit on OpsFloa. ${this.commits.value.toLocaleString('en-US')}+ commits since.`,
      tone: 'amber',
    },
    // .slice(0, 3) = the three newest jobs. .map() turns each into a feed line.
    ...this.data.jobs.slice(0, 3).map(
      (job): Activity => ({ when: job.start, text: `Started as ${job.role} at ${job.company}`, tone: 'teal' }),
    ),
  ];

  // ===================================================================
  // 4. SKILLS INVENTORY
  // ===================================================================
  /**
   * Every skill, with "how many jobs used it" worked out from the job stacks.
   * This list never changes, so it's a plain property (worked out once).
   */
  private readonly allSkills: readonly SkillRow[] = this.buildSkillRows();

  /** What's typed in the search box. */
  protected readonly skillQuery = signal('');

  /** How to sort: most-used first, or A → Z. */
  protected readonly skillSort = signal<'jobs' | 'name'>('jobs');

  /**
   * The rows to show: filtered by the search box, then sorted.
   * It depends on skillQuery() and skillSort(), so it's computed:
   * type a letter or click a sort button, and it re-runs by itself.
   */
  protected readonly skillRows = computed(() => {
    const q = this.skillQuery().trim().toLowerCase();
    const rows = this.allSkills.filter(
      (row) => !q || row.name.toLowerCase().includes(q) || row.group.toLowerCase().includes(q),
    );
    // [...rows] makes a copy first: .sort() would otherwise rearrange the original.
    return [...rows].sort((a, b) =>
      this.skillSort() === 'name' ? a.name.localeCompare(b.name) : b.jobs - a.jobs || a.name.localeCompare(b.name),
    );
  });

  /** How many skills appear in at least one job's stack. */
  protected readonly skillsInStock = this.allSkills.filter((s) => s.jobs > 0).length;
  protected readonly skillsTotal = this.allSkills.length;

  /**
   * Runs every time the search box changes.
   * $event (in the HTML) is the browser's "input" event. Its target is
   * the <input> element, and .value is the text inside it.
   */
  protected onSkillSearch(event: Event): void {
    this.skillQuery.set((event.target as HTMLInputElement).value);
  }

  // ===================================================================
  // 5. WORK HISTORY (the "timesheet")
  // ===================================================================
  /** The id of the expanded row, or null when every row is closed. */
  protected readonly openJobId = signal<string | null>(null);

  /** Click a row: open it, or close it if it was already open. */
  protected toggleJob(id: string): void {
    this.openJobId.update((current) => (current === id ? null : id));
  }

  // ===================================================================
  // 6. OPSFLOA PANEL
  // ===================================================================
  /** Which "service" tile is expanded to show its features. */
  protected readonly openModuleId = signal<string | null>(this.ops.modules[0].id);
  protected readonly openModule = computed(() => this.ops.modules.find((m) => m.id === this.openModuleId()) ?? null);

  protected toggleModule(id: string): void {
    this.openModuleId.update((current) => (current === id ? null : id));
  }

  // ===================================================================
  // 7. CONTACT
  // ===================================================================
  /**
   * A mailto: link with a subject line already filled in.
   * encodeURIComponent turns spaces into %20 so the link stays valid.
   */
  protected readonly mailto =
    `mailto:${this.data.profile.email}?subject=` + encodeURIComponent('Hello from your portfolio');

  protected readonly year = new Date().getFullYear();

  constructor() {
    // Tick the clock once a second. Setting the signal makes onTheClock
    // re-calculate, and Angular redraws just the numbers that changed.
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    // Leaving this version? Stop the timer, or it would tick forever.
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  // ===================================================================
  // HELPERS (small tools used above)
  // ===================================================================

  /** Add a leading zero: 7 → "07". Used by the clock. */
  protected pad(n: number): string {
    return String(n).padStart(2, '0');
  }

  /** '2025-07' → the timestamp of July 1, 2025, local time. */
  private monthStart(yyyyMm: string): number {
    const [year, month] = yyyyMm.split('-').map(Number);
    return new Date(year, month - 1, 1).getTime(); // months count from 0 in JavaScript
  }

  /** Does a job's stack include this skill (or one of its aliases)? */
  private jobUses(job: Job, skill: string): boolean {
    // The ?? [] means "no aliases? use an empty list".
    const names = [skill, ...(SKILL_ALIASES[skill] ?? [])].map((n) => n.toLowerCase());
    return job.stack.some((tool) => names.includes(tool.toLowerCase()));
  }

  /** Turn the résumé skill groups into table rows with real usage counts. */
  private buildSkillRows(): SkillRow[] {
    const rows: SkillRow[] = [];
    for (const group of this.data.skillGroups) {
      for (const skill of group.skills) {
        // Jobs are stored newest first, so the first match is the latest use.
        const usedAt = this.data.jobs.filter((job) => this.jobUses(job, skill));
        const latest = usedAt[0];
        rows.push({
          name: skill,
          group: group.name,
          jobs: usedAt.length,
          lastUsed: latest ? (latest.end === null ? 'Now' : latest.end.slice(0, 4)) : null,
          companies: usedAt.map((job) => job.company),
        });
      }
    }
    return rows;
  }
}
