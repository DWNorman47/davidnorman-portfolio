/* =====================================================================
 * classic.ts — VERSION 1: "Classic", the base version of the site.
 * ---------------------------------------------------------------------
 * GIST: A clean, professional one-page portfolio:
 *         hero → about → OpsFloa (the big feature) → game gallery
 *         → experience → skills → contact.
 *       The other versions show the SAME data in wilder ways.
 *
 * ANALOGY: The plain, well-cut suit in the closet.
 *   The other versions are costumes. This is what you wear to the interview.
 *
 * WHAT THIS FILE DOES:
 *   - Gets the data from the shared pantry (PortfolioData).
 *   - Runs the rotating words in the hero ("I build ___").
 *   - Remembers which OpsFloa module tab is selected.
 *   Everything else is in classic.html (layout) and classic.css (looks).
 * ===================================================================== */
import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioData } from '../../data/portfolio-data';
import { CountUp } from '../../shared/count-up';
import { GameLobbyIntro } from '../../shared/game-lobby-intro/game-lobby-intro';
import { PricingCalculator } from '../../shared/pricing-calculator/pricing-calculator';
import { Reveal } from '../../shared/reveal';
import { TenurePipe } from '../../shared/tenure-pipe';

@Component({
  selector: 'app-classic',
  // Everything classic.html uses must be listed here:
  //   DatePipe          {{ job.start | date: 'MMM yyyy' }} → "Jul 2025"
  //   RouterLink        routerLink + fragment for "jump to section" links
  //   Reveal, CountUp   our directives (fade in, count up)
  //   TenurePipe        {{ job.start | tenure: job.end }} → "1 yr 5 mos"
  //   PricingCalculator <app-pricing-calculator>
  //   GameLobbyIntro    <app-game-lobby-intro>
  imports: [DatePipe, RouterLink, Reveal, CountUp, TenurePipe, PricingCalculator, GameLobbyIntro],
  templateUrl: './classic.html',
  styleUrl: './classic.css',
})
export class Classic {
  // inject() = "Angular, hand me the shared PortfolioData".
  // Every version gets the SAME copy (it's a @Service).
  protected readonly data = inject(PortfolioData);

  // ── Rotating words in the hero: "I build ___" ───────────────────────
  protected readonly builds = [
    'law-enforcement apps',
    'plant & warehouse systems',
    'a SaaS business',
    'party games for your phone',
  ];

  /** Which word is showing (its position in the list). The template reads it. */
  protected readonly buildIndex = signal(0);

  // ── OpsFloa module explorer (the tabs) ──────────────────────────────
  /** The id of the selected module. Starts on the first one. */
  protected readonly selectedModuleId = signal(this.data.opsfloa.modules[0].id);

  /** The full module object for the selected id. */
  protected readonly selectedModule = computed(
    () => this.data.opsfloa.modules.find((m) => m.id === this.selectedModuleId()) ?? this.data.opsfloa.modules[0],
  );

  /** The current year, for the footer. */
  protected readonly year = new Date().getFullYear();

  constructor() {
    // Every 2.6 seconds, move to the next word.
    // .update(fn) changes a signal using its old value: "take i, give back i + 1".
    // The "% length" wraps back to 0 after the last word.
    const timer = setInterval(() => {
      this.buildIndex.update((i) => (i + 1) % this.builds.length);
    }, 2600);

    // Stop the timer when you leave this version. Otherwise it would
    // keep ticking forever in the background, like a faucet left running.
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
