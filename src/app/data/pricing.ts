/* =====================================================================
 * pricing.ts
 * ---------------------------------------------------------------------
 * GIST: The OpsFloa price math. Give it a crew size and the add-ons
 *       a customer wants. It picks the right plan and adds up the bill.
 *
 * ANALOGY: A cashier.
 *   - You say "12 people, with QuickBooks."
 *   - The cashier knows the rules (Free stops at 5 people, and so on).
 *   - The cashier hands back an itemized receipt.
 *
 * TERM: "pure function"
 *   A function that ONLY uses what you pass in, and ONLY gives back
 *   an answer. It doesn't touch the page, the clock, or anything else.
 *   Same inputs → same answer, every time. Like a calculator button.
 *   That makes it easy to test (see pricing.spec.ts).
 *
 * WHO USES THIS: shared/pricing-calculator (on the home page) and the
 * terminal's "pricing" command. Both get the same answer from the same math.
 * ===================================================================== */
import { AddOn, AddOnId, Plan, PlanId } from './portfolio.models';

/** One row on the receipt. */
export interface QuoteLine {
  label: string;
  monthly: number;
}

/** The whole receipt. */
export interface PriceQuote {
  plan: Plan; // the plan that fits
  crew: number; // how many people
  extraSeats: number; // people above what the plan includes
  addOnIds: AddOnId[]; // final add-ons, after the rules ran
  lines: QuoteLine[]; // itemized monthly costs
  monthlyTotal: number; // total if paid every month
  yearlyTotal: number; // total if paid once a year
  yearlySavings: number; // how much paying yearly saves
  notes: string[]; // plain-English reasons, e.g. "QuickBooks needs Starter"
}

/**
 * The plans from smallest to biggest.
 * indexOf() on this list gives a "rank": free = 0, starter = 1, business = 2.
 * That lets us ask "is this plan at least Starter?" with a simple "<".
 */
const PLAN_RANK: PlanId[] = ['free', 'starter', 'business'];

/**
 * Build a price quote.
 *
 * @param crewSize  how many people will sign in
 * @param wanted    the add-ons the customer ticked
 * @param plans     the plan list from PortfolioData (ordered small → big)
 * @param addOns    the add-on list from PortfolioData
 */
export function buildQuote(
  crewSize: number,
  wanted: readonly AddOnId[],
  plans: readonly Plan[],
  addOns: readonly AddOn[],
): PriceQuote {
  const notes: string[] = [];

  // Number(...) turns "12" (text) into 12 (a number), just in case.
  // Math.max(1, ...) means a crew can't be smaller than 1 person.
  const crew = Math.max(1, Math.round(Number(crewSize) || 1));

  // STEP 1: the smallest plan that fits the crew.
  // .find() walks the list in order and stops at the first match.
  // maxSeats === null means "no limit", so Business always fits.
  let plan = plans.find((p) => p.maxSeats === null || crew <= p.maxSeats) ?? plans[plans.length - 1];
  if (plan.id !== 'free') {
    notes.push(`${crew} people is over the smaller plans’ limits, so ${plan.name} fits best.`);
  }

  // STEP 2: add-ons that need another add-on.
  // A Set is a list that ignores duplicates, like a guest list
  // where writing a name twice still means one guest.
  const chosen = new Set<AddOnId>(wanted);
  for (const addOn of addOns) {
    if (chosen.has(addOn.id) && addOn.needs && !chosen.has(addOn.needs)) {
      chosen.add(addOn.needs);
      const base = addOns.find((a) => a.id === addOn.needs);
      notes.push(`${addOn.name} is built on top of ${base?.name ?? addOn.needs}, so that was added too.`);
    }
  }

  // STEP 3: add-ons that need a bigger plan.
  for (const addOn of addOns) {
    if (!chosen.has(addOn.id) || !addOn.minPlan) continue; // "continue" = skip to the next one
    if (PLAN_RANK.indexOf(plan.id) < PLAN_RANK.indexOf(addOn.minPlan)) {
      plan = plans.find((p) => p.id === addOn.minPlan) ?? plan;
      notes.push(`${addOn.name} needs the ${plan.name} plan or higher, so the plan moved up.`);
    }
  }

  // STEP 4: extra seats (only Business sells extra seats).
  // The "??" operator means "if the left side is null, use the right side".
  const extraSeats = plan.extraSeatMonthly ? Math.max(0, crew - plan.seatsIncluded) : 0;
  const seatsMonthly = extraSeats * (plan.extraSeatMonthly ?? 0);
  const baseMonthly = plan.monthly + seatsMonthly;
  const baseYearly =
    plan.yearly === null ? baseMonthly * 12 : plan.yearly + extraSeats * (plan.extraSeatYearly ?? 0);

  // STEP 5: write the receipt lines.
  const lines: QuoteLine[] = [{ label: `${plan.name} plan`, monthly: plan.monthly }];
  if (extraSeats > 0) {
    lines.push({ label: `${extraSeats} extra ${extraSeats === 1 ? 'person' : 'people'}`, monthly: seatsMonthly });
  }
  // .filter() keeps only the add-ons that were chosen.
  const chosenAddOns = addOns.filter((a) => chosen.has(a.id));
  for (const addOn of chosenAddOns) {
    lines.push({ label: addOn.name, monthly: addOn.monthly });
  }

  // STEP 6: totals.
  // .reduce() boils a list down to one value. Here: start at 0,
  // then add each add-on's price. Like a running total on a calculator.
  const addOnMonthly = chosenAddOns.reduce((sum, a) => sum + a.monthly, 0);
  const monthlyTotal = baseMonthly + addOnMonthly;
  // Yearly billing saves 2 months on the base plan. Add-ons are 12 × monthly.
  const yearlyTotal = baseYearly + addOnMonthly * 12;

  return {
    plan,
    crew,
    extraSeats,
    addOnIds: chosenAddOns.map((a) => a.id),
    lines,
    monthlyTotal,
    yearlyTotal,
    yearlySavings: monthlyTotal * 12 - yearlyTotal,
    notes,
  };
}
