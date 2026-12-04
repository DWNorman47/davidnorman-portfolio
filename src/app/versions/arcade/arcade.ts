/* =====================================================================
 * arcade.ts — VERSION 4: "Arcade". My career as a game.
 * ---------------------------------------------------------------------
 * GIST: The same portfolio data, dressed up as a retro arcade game:
 *         title screen → player card → world map (my jobs as levels)
 *         → final boss (OpsFloa) → trophies → the real game gallery
 *         → "CONTINUE?" (contact).
 *
 * ANALOGY: A theme-park ride built on top of a museum.
 *   The facts on the walls (PortfolioData) are exactly the same as in
 *   the Classic version. Only the ride car and the lighting changed.
 *
 * WHAT THIS FILE DOES:
 *   - Runs the title screen (credits, PRESS START, skip).
 *   - Works out the honest stat bars from the real data.
 *   - Remembers which level (job) and which boss module is selected.
 *   - Runs the "CONTINUE?" countdown.
 *   The cartridge gallery has its own component: cartridge-shelf.ts.
 *
 * NEW IDEAS IN THIS FILE:
 *   - One signal with named states ('title' | 'ready' | 'playing')
 *     instead of several true/false flags.
 *   - Plain readonly properties for values worked out ONCE from data
 *     that never changes (no computed() needed for those).
 * ===================================================================== */
import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { PortfolioData } from '../../data/portfolio-data';
import { AddOn, Job, Plan } from '../../data/portfolio.models';
import { CountUp } from '../../shared/count-up';
import { PricingCalculator } from '../../shared/pricing-calculator/pricing-calculator';
import { Reveal } from '../../shared/reveal';
import { TenurePipe } from '../../shared/tenure-pipe';
import { CartridgeShelf } from './cartridge-shelf';

/**
 * The three screens of the intro, as one "union type".
 * ANALOGY: a traffic light. It's red OR yellow OR green, never two at once.
 * Two separate true/false flags could end up both true by mistake.
 * One value with named states can't.
 */
type Screen = 'title' | 'ready' | 'playing';

/** One bar in a stat panel. */
interface StatBar {
  label: string;
  value: number; // the real number the bar stands for
  percent: number; // bar length, 0–100 (value compared to the biggest bar)
  items: string[]; // what was counted (shown when you open the row)
}

/** One trophy in the "achievements unlocked" grid. */
interface Achievement {
  icon: string;
  title: string;
  detail: string;
}

/**
 * The "DN" monogram drawn as pixels. 1 = lit pixel, 0 = dark.
 * Seven rows of ten: the letter D (4 wide), a gap, then N (5 wide).
 * ANALOGY: a cross-stitch pattern. Each character is one stitch.
 */
const MONOGRAM = [
  '1110010001',
  '1001011001',
  '1001011001',
  '1001010101',
  '1001010011',
  '1001010011',
  '1110010001',
];

/** Job ids that were game-development work (for the "XP by era" bars). */
const GAME_DEV_JOBS = ['apsyon'];

/**
 * Months between two 'YYYY-MM' dates (end = null means "today").
 * Same idea as the tenure pipe, but it returns a number we can draw as a bar.
 * Written as a plain function OUTSIDE the class because it needs nothing
 * from the class. ANALOGY: a ruler on the shared workbench.
 */
function monthsBetween(start: string, end: string | null): number {
  const [startYear, startMonth] = start.split('-').map(Number);
  const today = new Date();
  const [endYear, endMonth] = end ? end.split('-').map(Number) : [today.getFullYear(), today.getMonth() + 1];
  return Math.max(1, (endYear - startYear) * 12 + (endMonth - startMonth));
}

/** Turn a list of {label, value, items} into bars, scaled to the biggest value. */
function toBars(rows: Omit<StatBar, 'percent'>[]): StatBar[] {
  // Math.max(...list) = the biggest number in the list.
  // The "..." spreads the list out, like dumping a bag of numbers on the table.
  const biggest = Math.max(...rows.map((r) => r.value));
  return rows.map((r) => ({ ...r, percent: Math.round((r.value / biggest) * 100) }));
}

@Component({
  selector: 'app-arcade',
  // Everything arcade.html uses:
  //   DatePipe           {{ level.start | date: 'MMM yyyy' }}
  //   TenurePipe         {{ level.start | tenure: level.end }}
  //   Reveal, CountUp    fade-in and number roll-up directives
  //   PricingCalculator  the shared "price a crew" calculator
  //   CartridgeShelf     the game gallery with its coin-slot intro
  imports: [DatePipe, TenurePipe, Reveal, CountUp, PricingCalculator, CartridgeShelf],
  templateUrl: './arcade.html',
  styleUrl: './arcade.css',
  // Listen for key presses on the whole page (Enter / Space / C on the title).
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class Arcade {
  protected readonly data = inject(PortfolioData);
  private readonly destroyRef = inject(DestroyRef);

  // =====================================================================
  // TITLE SCREEN
  // =====================================================================

  /** Which intro screen is showing. Starts on the title. */
  protected readonly screen = signal<Screen>('title');

  /** true once the game is on. computed() keeps it in step with screen(). */
  protected readonly started = computed(() => this.screen() === 'playing');

  /** Coins inserted. Purely for fun: nothing is locked behind them. */
  protected readonly credits = signal(0);

  /** Credits as two digits, like a real cabinet: 3 → "03". */
  protected readonly creditsText = computed(() => this.credits().toString().padStart(2, '0'));

  /** The OpsFloa commit count doubles as the "HI-SCORE". */
  protected readonly hiScore = this.data.opsfloa.stats[0];
  protected readonly hiScoreText = this.hiScore.value.toLocaleString('en-US');

  /** The pending "READY!" timer, so it can be cancelled. */
  private readyTimer: ReturnType<typeof setTimeout> | undefined;

  /** Add one coin (max 99, like a two-digit display). */
  protected insertCoin(): void {
    this.credits.update((c) => Math.min(99, c + 1));
  }

  /** PRESS START: show "PLAYER 1 READY!" for a moment, then play. */
  protected pressStart(): void {
    if (this.screen() !== 'title') return;
    if (this.credits() === 0) this.insertCoin(); // free play: we add the first coin for you

    // People who turned on "reduce motion" skip the little animation.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.skipIntro();
      return;
    }
    this.screen.set('ready');
    this.readyTimer = setTimeout(() => this.skipIntro(), 1300);
  }

  /** Jump straight into the game (the "Skip intro" button). */
  protected skipIntro(): void {
    clearTimeout(this.readyTimer);
    this.screen.set('playing');
    window.scrollTo({ top: 0 });
  }

  /**
   * Keyboard shortcuts for the title screen.
   * Called by the "host" listener above for EVERY key press on the page,
   * so it returns early unless the title screen is showing.
   */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.screen() !== 'title') return;
    // A focused button or link already reacts to Enter/Space by itself.
    // Handling it here too would "press" twice.
    // "instanceof Element" checks the target really is an element
    // (it can be the document itself, which has no .closest()).
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, button, a, [contenteditable="true"]')) {
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); // stop Space from scrolling the page
      this.pressStart();
    } else if (event.key.toLowerCase() === 'c') {
      this.insertCoin();
    }
  }

  // =====================================================================
  // HUD (the sticky bar once the game is on)
  // =====================================================================

  protected readonly hudLinks = [
    { id: 'player', label: 'PLAYER' },
    { id: 'map', label: 'MAP' },
    { id: 'boss', label: 'BOSS' },
    { id: 'trophies', label: 'TROPHIES' },
    { id: 'games', label: 'GAMES' },
    { id: 'continue', label: 'CONTINUE' },
  ];

  /**
   * Scroll to a section by its id.
   * scrollIntoView() respects the CSS "scroll-margin-top" on each section,
   * so the section lands just below the version bar and the HUD.
   * (document is the browser's handle on the whole page.)
   */
  protected jump(id: string): void {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }

  // =====================================================================
  // PLAYER CARD
  // These are plain properties, worked out once. The data never changes
  // while the page is open, so there's nothing for computed() to watch.
  // =====================================================================

  /**
   * The monogram as a flat list of pixels for an @for loop.
   * flatMap = map each row to a list of pixels, then glue the lists together.
   * [...row] splits '1110' into ['1','1','1','0'].
   */
  protected readonly pixels = MONOGRAM.flatMap((row, r) =>
    [...row].map((char, c) => ({
      key: r * 10 + c, // a unique number per pixel, for "track"
      on: char === '1',
      delay: (r + c) * 45, // pixels light up in a diagonal sweep
    })),
  );

  /** Bar per skill group: how many tools I list in it. */
  protected readonly skillBars: StatBar[] = toBars(
    this.data.skillGroups.map((g) => ({ label: g.name, value: g.skills.length, items: g.skills })),
  );

  /** Bar per career era: months spent there, worked out from the job dates. */
  protected readonly eraBars: StatBar[] = (() => {
    // (() => { ... })() is a function that runs right away, once.
    // It keeps the helper variables below tidy inside it.
    const gameJobs = this.data.jobs.filter((j) => GAME_DEV_JOBS.includes(j.id));
    const otherJobs = this.data.jobs.filter((j) => !GAME_DEV_JOBS.includes(j.id));
    const total = (jobs: readonly Job[]) => jobs.reduce((sum, j) => sum + monthsBetween(j.start, j.end), 0);
    return toBars([
      { label: 'Game dev', value: total(gameJobs), items: gameJobs.map((j) => j.company) },
      { label: '.NET & SQL', value: total(otherJobs), items: otherJobs.map((j) => j.company) },
      { label: 'OpsFloa', value: monthsBetween(this.data.opsfloa.started, null), items: ['Side project, still running'] },
    ]);
  })();

  // =====================================================================
  // WORLD MAP (jobs as levels)
  // =====================================================================

  /**
   * The jobs, oldest first, so Level 1 is where the story starts.
   * [...list] makes a COPY first: .reverse() flips a list in place,
   * and we must not scramble the shared data other versions use.
   */
  protected readonly levels = [...this.data.jobs].reverse();

  /** Which level card is open. Starts on the current job (the last one). */
  protected readonly selectedLevel = signal(this.levels.length - 1);

  /** The selected job itself. */
  protected readonly level = computed(() => this.levels[this.selectedLevel()]);

  // =====================================================================
  // FINAL BOSS: OPSFLOA
  // =====================================================================

  /** Which module segment of the boss's power bar is selected. */
  protected readonly selectedModule = signal(0);
  protected readonly module = computed(() => this.data.opsfloa.modules[this.selectedModule()]);

  /** High-score table rank labels. */
  protected readonly ranks = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];

  /** "UP TO 10 PLAYERS" or "15 PLAYERS INCLUDED · +$5 EACH". People = players. */
  protected seatText(plan: Plan): string {
    if (plan.extraSeatMonthly) {
      return `${plan.seatsIncluded} players included · +$${plan.extraSeatMonthly} each extra`;
    }
    return `Up to ${plan.maxSeats} players`;
  }

  /**
   * A plan's perks, minus the "Up to 5 people" line,
   * because seatText() above already says that in arcade words.
   * .filter() keeps only the items where the test returns true.
   */
  protected perks(plan: Plan): string[] {
    return plan.highlights.filter((h) => !h.toLowerCase().includes('people'));
  }

  /** What an add-on needs, in plain words. */
  protected requirement(addOn: AddOn): string {
    if (addOn.needs) {
      const base = this.data.addOns.find((a) => a.id === addOn.needs);
      return `Needs the ${base?.name ?? addOn.needs} power-up`;
    }
    if (addOn.minPlan) {
      const plan = this.data.plans.find((p) => p.id === addOn.minPlan);
      return `${plan?.name ?? addOn.minPlan} plan or higher`;
    }
    return 'Works on any plan';
  }

  // =====================================================================
  // TROPHIES (real facts only; numbers come from the data when they can)
  // =====================================================================

  protected readonly achievements: Achievement[] = [
    { icon: '📱', title: 'Cross-platform', detail: 'Shipped Unity games to iOS and Android at Apsyon.' },
    // "9" comes from the Koch Foods bullet on the résumé.
    { icon: '🏭', title: 'Plate spinner', detail: 'Kept 9 production apps running at once for Koch Foods plants and warehouses.' },
    { icon: '🛡', title: 'Solo run', detail: 'Sole full-stack developer at Title 2 for nearly two years.' },
    { icon: '⭐', title: 'Public service', detail: "Building full-stack apps for the Maricopa County Sheriff's Office." },
    { icon: '🏫', title: 'Class act', detail: 'Led two key web apps for Peoria Unified School District.' },
    { icon: '🏗', title: 'Founder', detail: 'Designed, built, and run OpsFloa, a live SaaS business.' },
    {
      icon: '🧪',
      title: 'Test pilot',
      detail: `${this.data.opsfloa.stats[2].value.toLocaleString('en-US')}+ automated test files keep OpsFloa honest.`,
    },
    { icon: '🕹', title: 'Arcade owner', detail: `${this.data.games.length} browser games built with AI.` },
    {
      icon: '🎓',
      title: 'Graduate',
      detail: `${this.data.education.degree}, ${this.data.education.school} (${this.data.education.year}).`,
    },
  ];

  // =====================================================================
  // CONTINUE? (contact)
  // =====================================================================

  /** Counts 9 → 0, then starts over. A gentle loop, never a "game over". */
  protected readonly countdown = signal(9);

  protected readonly year = new Date().getFullYear();

  constructor() {
    // Tick the countdown once a second.
    const tick = setInterval(() => this.countdown.update((n) => (n === 0 ? 9 : n - 1)), 1000);

    // Clean up when you leave this version: stop the countdown and any
    // pending "READY!" timer. Like turning off the cabinet at closing time.
    this.destroyRef.onDestroy(() => {
      clearInterval(tick);
      clearTimeout(this.readyTimer);
    });
  }
}
