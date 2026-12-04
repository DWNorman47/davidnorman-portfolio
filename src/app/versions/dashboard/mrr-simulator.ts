/* =====================================================================
 * mrr-simulator.ts — "What could OpsFloa earn?" simulator.
 * ---------------------------------------------------------------------
 * GIST: Visitors move sliders (how many companies on each plan, how
 *       big the crews are, how many buy each add-on). The simulator
 *       multiplies those by OpsFloa's REAL prices and shows the
 *       monthly recurring revenue (MRR) those inputs would produce.
 *
 *   IMPORTANT: the inputs are made up by whoever moves the sliders.
 *   The PRICES are real. The page labels it clearly as a simulator,
 *   never as OpsFloa's actual revenue.
 *
 * ANALOGY: A lemonade-stand calculator.
 *   "If 40 people buy a $2 cup and 10 add a cookie for $1..."
 *   The price list is real. The crowd is your guess.
 *
 * TERMS:
 *   MRR = Monthly Recurring Revenue: subscription money that arrives
 *         every month, as long as customers stay.
 *   ARR = Annual Run-Rate: MRR × 12. "At this pace, a year brings..."
 *   ARPA = Average Revenue Per Account: MRR ÷ paying companies.
 *
 * TERM: a "child component"
 *   This component lives INSIDE the dashboard's HTML as
 *   <app-mrr-simulator />. Splitting it out keeps dashboard.ts readable.
 *   ANALOGY: a kitchen drawer organizer. Same drawer, tidier sections.
 * ===================================================================== */
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';
import { PortfolioData } from '../../data/portfolio-data';
import { AddOnId } from '../../data/portfolio.models';
import { buildQuote } from '../../data/pricing';

/** The slider values. One property per slider. */
interface SimModel {
  starter: number; // companies on the Starter plan
  business: number; // companies on the Business plan
  crew: number; // average crew size of a Business company
  qboPct: number; // % of paying companies that add QuickBooks
  planroomPct: number; // % that add Plan Room
  takeoffPct: number; // % that add Takeoff (Takeoff also needs Plan Room)
}

/** One slice of the revenue: e.g. "Business plans: $2,175". */
interface Source {
  id: string;
  label: string;
  detail: string; // e.g. "15 × $95"
  monthly: number;
  color: string;
}

@Component({
  selector: 'app-mrr-simulator',
  // DecimalPipe formats plain numbers with commas: 1234 → "1,234".
  imports: [CurrencyPipe, DecimalPipe, FormField],
  templateUrl: './mrr-simulator.html',
  styleUrl: './mrr-simulator.css',
})
export class MrrSimulator {
  private readonly data = inject(PortfolioData);

  /** Starting guesses. Anyone can drag them anywhere. */
  protected readonly model = signal<SimModel>({
    starter: 40,
    business: 15,
    crew: 25,
    qboPct: 30,
    planroomPct: 15,
    takeoffPct: 8,
  });

  /**
   * The Signal Form, with each slider's limits as RULES.
   * (Same technique as the shared pricing calculator: limits live
   * here in code, and [formField] writes min/max onto each slider.)
   */
  protected readonly sim = form(this.model, (path) => {
    min(path.starter, 0);
    max(path.starter, 500);
    min(path.business, 0);
    max(path.business, 300);
    min(path.crew, 15); // 15+ people always means the Business plan
    max(path.crew, 100);
    min(path.qboPct, 0);
    max(path.qboPct, 100);
    min(path.planroomPct, 0);
    max(path.planroomPct, 100);
    min(path.takeoffPct, 0);
    max(path.takeoffPct, 100);
  });

  /** The Starter plan's monthly price, read from the real price list. */
  private readonly starterPrice = this.data.plans.find((p) => p.id === 'starter')?.monthly ?? 0;

  /** An add-on's monthly price, read from the real price list. */
  private addOnPrice(id: AddOnId): number {
    return this.data.addOns.find((a) => a.id === id)?.monthly ?? 0;
  }

  /** Companies paying for a plan (Free companies pay nothing). */
  protected readonly paying = computed(() => this.model().starter + this.model().business);

  /**
   * What ONE Business company pays per month at the chosen crew size.
   * We reuse buildQuote() from pricing.ts, so the extra-seat math
   * ($5 per person over 15) is the exact same code the calculator uses.
   * ANALOGY: two cashiers sharing one price scanner, so they never disagree.
   */
  protected readonly businessEach = computed(
    () => buildQuote(this.model().crew, [], this.data.plans, this.data.addOns).monthlyTotal,
  );

  /** Revenue broken down by where it comes from. */
  protected readonly sources = computed<Source[]>(() => {
    const m = this.model();
    // How many companies is "pct percent" of the paying companies? Rounded.
    const count = (pct: number) => Math.round((this.paying() * pct) / 100);

    const qbo = count(m.qboPct);
    // Every Takeoff buyer also has Plan Room, so Plan Room is at least as many.
    const planroom = count(Math.max(m.planroomPct, m.takeoffPct));
    const takeoff = count(m.takeoffPct);

    return [
      {
        id: 'starter',
        label: 'Starter plans',
        detail: `${m.starter} × $${this.starterPrice}`,
        monthly: m.starter * this.starterPrice,
        color: '#2dd4bf',
      },
      {
        id: 'business',
        label: 'Business plans',
        detail: `${m.business} × $${this.businessEach()}`,
        monthly: m.business * this.businessEach(),
        color: '#4ade80',
      },
      {
        id: 'qbo',
        label: 'QuickBooks add-on',
        detail: `${qbo} × $${this.addOnPrice('qbo')}`,
        monthly: qbo * this.addOnPrice('qbo'),
        color: '#60a5fa',
      },
      {
        id: 'planroom',
        label: 'Plan Room add-on',
        detail: `${planroom} × $${this.addOnPrice('planroom')}`,
        monthly: planroom * this.addOnPrice('planroom'),
        color: '#a78bfa',
      },
      {
        id: 'takeoff',
        label: 'Takeoff add-on',
        detail: `${takeoff} × $${this.addOnPrice('takeoff')}`,
        monthly: takeoff * this.addOnPrice('takeoff'),
        color: '#fbbf24',
      },
    ];
  });

  /** Total monthly recurring revenue: add up every source. */
  protected readonly mrr = computed(() => this.sources().reduce((sum, s) => sum + s.monthly, 0));

  /** Annual run-rate. */
  protected readonly arr = computed(() => this.mrr() * 12);

  /** Average revenue per paying company (0 when nobody pays, to avoid ÷ 0). */
  protected readonly arpa = computed(() => (this.paying() ? this.mrr() / this.paying() : 0));

  /** Share of the bar for one source, in percent. */
  protected share(source: Source): number {
    return this.mrr() ? (source.monthly / this.mrr()) * 100 : 0;
  }
}
