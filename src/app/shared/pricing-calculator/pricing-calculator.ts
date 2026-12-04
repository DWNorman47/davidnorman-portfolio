/* =====================================================================
 * pricing-calculator.ts — "Price a crew yourself" for OpsFloa.
 * ---------------------------------------------------------------------
 * GIST: Visitors drag a slider (crew size) and tick add-ons.
 *       The price updates instantly, with an itemized receipt.
 *       It shows OpsFloa is a real business with a real pricing model.
 *
 * ANALOGY: A car configurator on a dealer's website.
 *   Pick the trim, tick the extras, watch the sticker price change.
 *
 * HOW THE DATA FLOWS (one step per line):
 *   1. model    = a signal holding the form's answers (crew, add-ons...).
 *   2. calc     = a Signal Form built from that model. Each input on the
 *                 page is tied to one field, so typing updates the model.
 *   3. quote    = computed from the model with buildQuote() (pricing.ts).
 *   4. The template shows quote(). When the model changes, quote()
 *      re-calculates, and the screen updates. No "update" code needed.
 *
 * TERM: "Signal Forms" (Angular 22)
 *   form(signal) creates a "field tree": one field per property.
 *   [formField]="calc.crew" ties an <input> to the crew field, both ways:
 *   the input shows the value, and changing the input changes the value.
 *   ANALOGY: a walkie-talkie pair. Talk on either end, both hear it.
 *
 * THEMING: each version can recolor this component by setting CSS
 * variables like --calc-accent on it (see pricing-calculator.css).
 * ===================================================================== */
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';
import { PortfolioData } from '../../data/portfolio-data';
import { AddOnId } from '../../data/portfolio.models';
import { buildQuote } from '../../data/pricing';

/** The shape of the form's answers. One property per input. */
interface CalcModel {
  crew: number;
  qbo: boolean;
  planroom: boolean;
  takeoff: boolean;
  yearly: boolean;
}

@Component({
  selector: 'app-pricing-calculator',
  // CurrencyPipe formats numbers as money ($1,234). FormField powers [formField].
  imports: [CurrencyPipe, FormField],
  templateUrl: './pricing-calculator.html',
  styleUrl: './pricing-calculator.css',
})
export class PricingCalculator {
  protected readonly data = inject(PortfolioData);

  /** The form's answers. Starts at a 12-person crew with QuickBooks. */
  protected readonly model = signal<CalcModel>({
    crew: 12,
    qbo: true,
    planroom: false,
    takeoff: false,
    yearly: false,
  });

  /**
   * The Signal Form: calc.crew, calc.qbo, ... one field per answer.
   *
   * The second part, (path) => { ... }, is the form's RULES ("schema").
   *   min(path.crew, 1)  = crew can't go below 1
   *   max(path.crew, 60) = crew can't go above 60
   * Signal Forms puts these rules in code, not in the HTML. The [formField]
   * directive then writes min="1" max="60" onto the slider for us.
   * (Typing min="1" in the HTML yourself is an error: the rules have
   *  ONE home, so they can never disagree.)
   * ANALOGY: the house rules are posted once by the front door,
   * not scribbled separately on every room.
   */
  protected readonly calc = form(this.model, (path) => {
    min(path.crew, 1);
    max(path.crew, 60);
  });

  /** Which add-on boxes are ticked, as a list of ids: ['qbo', ...]. */
  private readonly wanted = computed<AddOnId[]>(() => {
    const m = this.model();
    return this.data.addOns.filter((a) => m[a.id]).map((a) => a.id);
  });

  /** The receipt. Re-calculated automatically whenever the model changes. */
  protected readonly quote = computed(() =>
    buildQuote(this.model().crew, this.wanted(), this.data.plans, this.data.addOns),
  );

  /** The big number: yearly or monthly, depending on the toggle. */
  protected readonly total = computed(() =>
    this.model().yearly ? this.quote().yearlyTotal : this.quote().monthlyTotal,
  );

  /** Cost per person per month. Good for showing how cheap it is per worker. */
  protected readonly perPerson = computed(() => this.quote().monthlyTotal / this.quote().crew);

  /** True when an add-on was switched on by a rule, not by the visitor. */
  protected autoAdded(id: AddOnId): boolean {
    return this.quote().addOnIds.includes(id) && !this.model()[id];
  }
}
