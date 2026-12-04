/* =====================================================================
 * home.ts — the home page. The whole site is this one page.
 * ---------------------------------------------------------------------
 * GIST: A clean, professional one-page portfolio, top to bottom:
 *         hero → quick facts → about → OpsFloa (the big feature)
 *         → game gallery → experience → skills → contact.
 *       The bonus terminal is separate (src/app/terminal/) and drops
 *       down over this page when someone opens it.
 *
 * ANALOGY: The plain, well-cut suit in the closet.
 *   It's what you wear to the interview. (The terminal is the fun
 *   pocket square.)
 *
 * WHAT THIS FILE DOES:
 *   - Gets the data from the shared pantry (PortfolioData).
 *   - Runs the rotating words in the hero ("I build ___").
 *   - Remembers which OpsFloa screenshot and module tab are selected.
 *   - Works out the skill lists (core skills big, the rest small).
 *   Everything else is in home.html (layout) and home.css (looks).
 * ===================================================================== */
import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioData } from '../data/portfolio-data';
import { BrowserFrame } from '../shared/browser-frame/browser-frame';
import { CountUp } from '../shared/count-up';
import { GameLobbyIntro } from '../shared/game-lobby-intro/game-lobby-intro';
import { PricingCalculator } from '../shared/pricing-calculator/pricing-calculator';
import { Reveal } from '../shared/reveal';
import { TenurePipe } from '../shared/tenure-pipe';
import { TerminalLauncher } from '../terminal/terminal-launcher';

@Component({
  selector: 'app-home',
  // Everything home.html uses must be listed here:
  //   DatePipe          {{ job.start | date: 'MMM yyyy' }} → "Jul 2025"
  //   RouterLink        routerLink + fragment for "jump to section" links
  //   Reveal, CountUp   our directives (fade in, count up)
  //   TenurePipe        {{ job.start | tenure: job.end }} → "1 yr 5 mos"
  //   BrowserFrame      <app-browser-frame> around screenshots
  //   PricingCalculator <app-pricing-calculator> (inside @defer)
  //   GameLobbyIntro    <app-game-lobby-intro> (inside @defer)
  imports: [DatePipe, RouterLink, Reveal, CountUp, TenurePipe, BrowserFrame, PricingCalculator, GameLobbyIntro],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  // inject() = "Angular, hand me the shared PortfolioData".
  protected readonly data = inject(PortfolioData);

  // The terminal's shared switch, for the "open my terminal" link in the hero.
  protected readonly terminal = inject(TerminalLauncher);

  // ── Rotating words in the hero: "I build ___" ───────────────────────
  protected readonly builds = [
    'law-enforcement apps',
    'plant & warehouse systems',
    'a SaaS business',
    'party games for your phone',
  ];

  /** Which word is showing (its position in the list). The template reads it. */
  protected readonly buildIndex = signal(0);

  // ── Quick facts strip ───────────────────────────────────────────────
  /**
   * How long I was a company's only developer (the Title 2 job).
   * .find() looks through the jobs and returns the first one whose id
   * matches. The "!" tells TypeScript "trust me, it's there".
   * The template runs it through the tenure pipe: "1 yr 10 mos".
   */
  protected readonly soloJob = this.data.jobs.find((job) => job.id === 'title2')!;

  // ── OpsFloa screenshot tour ─────────────────────────────────────────
  /** The id of the screenshot showing in the big frame. Starts on the first. */
  protected readonly selectedShotId = signal(this.data.opsfloa.screenshots[0].id);

  /** The full screenshot object for that id. Re-works itself out when the id changes. */
  protected readonly selectedShot = computed(
    () => this.data.opsfloa.screenshots.find((s) => s.id === this.selectedShotId()) ?? this.data.opsfloa.screenshots[0],
  );

  // ── OpsFloa module explorer (the tabs) ──────────────────────────────
  /** The id of the selected module. Starts on the first one. */
  protected readonly selectedModuleId = signal(this.data.opsfloa.modules[0].id);

  /** The full module object for the selected id. */
  protected readonly selectedModule = computed(
    () => this.data.opsfloa.modules.find((m) => m.id === this.selectedModuleId()) ?? this.data.opsfloa.modules[0],
  );

  // ── Skills ──────────────────────────────────────────────────────────
  /**
   * The skill groups WITHOUT the core skills (those are shown big above),
   * so nothing appears twice.
   *   .map()    builds a new list: each group, with its skills filtered.
   *   .filter() keeps only the skills that are NOT in the core list.
   *   The last .filter() drops any group left empty.
   * ANALOGY: taking the best tools out of the toolbox to hang on the
   * wall, then listing what's still in each drawer.
   * Plain property, not computed(): the data never changes, so it only
   * needs working out once.
   */
  protected readonly otherSkills = this.data.skillGroups
    .map((group) => ({
      ...group, // "..." copies every box from the group (name, icon...)
      skills: group.skills.filter((skill) => !this.data.coreSkills.includes(skill)),
    }))
    .filter((group) => group.skills.length > 0);

  /** The current year, for the footer. */
  protected readonly year = new Date().getFullYear();

  constructor() {
    // Every 2.6 seconds, move to the next word.
    // .update(fn) changes a signal using its old value: "take i, give back i + 1".
    // The "% length" wraps back to 0 after the last word.
    const timer = setInterval(() => {
      this.buildIndex.update((i) => (i + 1) % this.builds.length);
    }, 2600);

    // Stop the timer if this page is ever removed. Otherwise it would
    // keep ticking in the background, like a faucet left running.
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
