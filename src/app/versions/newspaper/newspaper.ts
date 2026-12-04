/* =====================================================================
 * newspaper.ts — VERSION 5: "The Daily Build", a newspaper front page.
 * ---------------------------------------------------------------------
 * GIST: The same portfolio data, printed as a broadsheet newspaper:
 *         masthead → lead story (OpsFloa) → profile → archives (jobs)
 *         → classifieds (skills) → arts & leisure (games) → contact.
 *
 * ANALOGY: A newspaper office.
 *   - PortfolioData is the newsroom's filing cabinet of facts.
 *   - This class is the editor: it picks facts, writes headlines,
 *     and decides what goes on which page.
 *   - newspaper.html is the printing press layout.
 *   - newspaper.css is the ink and the paper.
 *
 * WHAT THIS FILE DOES:
 *   - Works out today's date line (date, volume, issue number).
 *   - Turns raw stats into headline-ready text ("540,000", "3,200+").
 *   - Writes a headline for each job in the archives.
 *   - Runs the "EXTRA! EXTRA!" spinning-newspaper animation that opens
 *     the game section, starting when you scroll to it.
 * ===================================================================== */
import { CurrencyPipe, DatePipe, LowerCasePipe } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioData } from '../../data/portfolio-data';
import { AddOnId, Job, OpsStat, PlanId } from '../../data/portfolio.models';
import { CountUp } from '../../shared/count-up';
import { PricingCalculator } from '../../shared/pricing-calculator/pricing-calculator';
import { Reveal } from '../../shared/reveal';
import { TenurePipe } from '../../shared/tenure-pipe';

/**
 * The three steps of the "EXTRA!" animation.
 * A union type: the value must be exactly one of these words.
 *   waiting  = the page is hidden, tiny, in the middle
 *   spinning = the CSS spin animation is playing
 *   landed   = the page sits on the table; game listings appear
 */
type ExtraState = 'waiting' | 'spinning' | 'landed';

/** One archive story: a job plus the headline the editor wrote for it. */
interface Brief {
  job: Job;
  headline: string;
}

@Component({
  selector: 'app-newspaper',
  // Everything newspaper.html uses must be listed here:
  //   DatePipe          {{ today | date: 'EEEE, MMMM d, y' }} → "Thursday, December 3, 2026"
  //   CurrencyPipe      {{ 45 | currency: 'USD' : 'symbol' : '1.0-0' }} → "$45"
  //   LowerCasePipe     {{ 'The Platform' | lowercase }} → "the platform"
  //   RouterLink        routerLink="." fragment="..." for the "Inside" index links
  //   Reveal, CountUp   shared directives (fade in, roll numbers up)
  //   TenurePipe        {{ job.start | tenure: job.end }} → "1 yr 5 mos"
  //   PricingCalculator <app-pricing-calculator>, dressed up as a coupon
  imports: [DatePipe, CurrencyPipe, LowerCasePipe, RouterLink, Reveal, CountUp, TenurePipe, PricingCalculator],
  templateUrl: './newspaper.html',
  styleUrl: './newspaper.css',
})
export class Newspaper {
  // The shared filing cabinet of facts (one copy for the whole app).
  protected readonly data = inject(PortfolioData);
  private readonly destroyRef = inject(DestroyRef);

  // ── The date line ───────────────────────────────────────────────────
  // These are plain properties, not signals: they're worked out once
  // when the page opens and never change while you read it.
  // ANALOGY: the date printed on a paper doesn't tick while you hold it.

  /** Right now. The date pipe turns it into "Thursday, December 3, 2026". */
  protected readonly today = new Date();

  /** "Vol. 14": one volume per year of experience. */
  protected readonly volume = this.data.yearsExperience;

  /**
   * "No. 337": the day of the year (Jan 1 = 1, Dec 31 = 365).
   * Subtracting two dates gives milliseconds. 86,400,000 ms = one day.
   * new Date(year, 0, 0) is "day 0 of January", i.e. December 31 last year.
   */
  protected readonly issueNumber = Math.floor(
    (this.today.getTime() - new Date(this.today.getFullYear(), 0, 0).getTime()) / 86_400_000,
  );

  // ── Headline-ready numbers ──────────────────────────────────────────
  // The stats in PortfolioData are { value: 540, suffix: 'K+' }.
  // A headline wants "540,000", and a sentence wants "540K+".
  // These helpers do that formatting once, up front.

  protected readonly commits = this.findStat('commits');
  protected readonly lines = this.findStat('lines of code');
  protected readonly tests = this.findStat('automated test files');

  /** "540,000" for the big headline. "K" in the suffix means "times 1,000". */
  protected readonly linesHeadline = (
    this.lines.value * (this.lines.suffix.startsWith('K') ? 1000 : 1)
  ).toLocaleString('en-US');

  /** Short ticker symbols for the Market Report table. */
  protected readonly planTickers: Record<PlanId, string> = { free: 'FREE', starter: 'STRT', business: 'BIZ' };
  protected readonly addOnTickers: Record<AddOnId, string> = { qbo: 'QBO', planroom: 'PLAN', takeoff: 'TKOF' };

  // ── Section B: the archives ─────────────────────────────────────────
  /**
   * A headline for each job, keyed by the job's id.
   * Each one restates a fact from that job's résumé bullets.
   * Record<string, string> = an object whose keys and values are text,
   * like a two-column lookup table: id → headline.
   */
  private readonly headlines: Record<string, string> = {
    intersect: 'Sheriff’s Office Software Gets a Full-Stack Hand',
    koch: 'Nine Plant Apps Kept Running at Once',
    title2: 'One Developer Carries the Whole Shop for Nearly Two Years',
    peoria: 'School District Launches Two Key Web Apps',
    apsyon: 'Local Studio Ships Games to iOS and Android',
  };

  /**
   * The jobs paired with their headlines.
   * .map() turns each job into a { job, headline } pair.
   * "??" = if no headline was written for this id, use the fallback.
   */
  protected readonly briefs: Brief[] = this.data.jobs.map((job) => ({
    job,
    headline: this.headlines[job.id] ?? `${job.company} Hires Norman as ${job.role}`,
  }));

  // ── Section C: Arts & Leisure (the games) ───────────────────────────
  /** Finished games ("Now Playing") and works in progress ("In Rehearsal"). */
  protected readonly liveGames = this.data.games.filter((g) => g.status === 'live');
  protected readonly wipGames = this.data.games.filter((g) => g.status === 'wip');

  /** Where the "EXTRA!" animation is. Starts hidden, waiting for you. */
  protected readonly extraState = signal<ExtraState>('waiting');

  /**
   * A handle on the box the EXTRA page spins inside (#extraStage in the HTML).
   * TERM: viewChild = "find this element inside MY OWN template".
   * ANALOGY: a sticky label on one box, so the code can point at it.
   */
  private readonly extraStage = viewChild.required<ElementRef<HTMLElement>>('extraStage');

  /** Scheduled timers, kept so we can cancel them (replay, or leaving the page). */
  private timers: ReturnType<typeof setTimeout>[] = [];

  /** The current year, for the footer. */
  protected readonly year = this.today.getFullYear();

  constructor() {
    // If you switch versions mid-animation, cancel the leftover timers.
    // ANALOGY: turning off the oven when you leave the kitchen.
    this.destroyRef.onDestroy(() => this.clearTimers());

    // afterNextRender = wait until the page is really drawn, then run once.
    // Only then does the #extraStage element exist to be watched.
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) {
        this.printExtra();
        return;
      }
      // Start the spin when 40% of the stage is on screen.
      // IntersectionObserver = the browser's "is it on screen yet?" sensor.
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer.disconnect(); // only start it once by itself
            this.printExtra();
          }
        },
        { threshold: 0.4 },
      );
      observer.observe(this.extraStage().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /**
   * Play the "EXTRA! EXTRA!" spin from the start (also the Replay button).
   *
   * WHY THE 40 ms PAUSE?
   *   A CSS animation only replays if its class is REMOVED and then ADDED.
   *   Doing both in the same instant, the browser sees no change.
   *   So: go to 'waiting' (class removed), wait a blink, then 'spinning'.
   *   ANALOGY: to ring a doorbell twice, you must let go of the button
   *   between presses.
   */
  protected printExtra(): void {
    this.clearTimers();

    // People who turned on "reduce motion" skip the spin.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.extraState.set('landed');
      return;
    }

    this.extraState.set('waiting');
    this.at(40, () => this.extraState.set('spinning'));
    // The spin lasts 1.5 s in the CSS. A little after that, it has "landed".
    this.at(40 + 1600, () => this.extraState.set('landed'));
  }

  /** Schedule one step: "after this many milliseconds, do this". */
  private at(ms: number, action: () => void): void {
    this.timers.push(setTimeout(action, ms));
  }

  private clearTimers(): void {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
  }

  /**
   * Find a stat by its label, e.g. 'commits'.
   * If it's missing (someone renamed it), fall back to the first stat
   * so the page still prints instead of crashing.
   */
  private findStat(label: string): OpsStat {
    const stats = this.data.opsfloa.stats;
    return stats.find((s) => s.label === label) ?? stats[0];
  }
}
