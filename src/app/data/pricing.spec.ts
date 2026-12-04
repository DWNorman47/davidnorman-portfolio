/* =====================================================================
 * pricing.spec.ts — automated tests for pricing.ts
 * ---------------------------------------------------------------------
 * GIST: Small programs that check the price math is right.
 *       Run them with:  npm test
 *
 * ANALOGY: A teacher's answer key.
 *   Each test asks a question ("what does a 25-person crew pay?")
 *   and compares the function's answer with the known right answer.
 *   If someone breaks the math later, a test goes red.
 *
 * TERMS:
 *   describe(...)  a folder of related tests.
 *   it(...)        one test. Read it as a sentence: "it charges $95 for 25 people".
 *   expect(a).toBe(b)  "a must equal b, or this test fails".
 *
 * The right answers below come straight from OpsFloa's price sheet:
 *   "Example: 25 people = $95/mo. 50 people = $220/mo."
 * ===================================================================== */
import { PortfolioData } from './portfolio-data';
import { buildQuote } from './pricing';

describe('buildQuote (OpsFloa pricing)', () => {
  // PortfolioData needs nothing injected, so "new" works fine here.
  const data = new PortfolioData();

  // A tiny helper so each test reads short.
  const quote = (crew: number, addOns: ('qbo' | 'planroom' | 'takeoff')[] = []) =>
    buildQuote(crew, addOns, data.plans, data.addOns);

  it('puts a 3-person crew on the Free plan for $0', () => {
    const q = quote(3);
    expect(q.plan.id).toBe('free');
    expect(q.monthlyTotal).toBe(0);
  });

  it('moves an 8-person crew to Starter for $20', () => {
    const q = quote(8);
    expect(q.plan.id).toBe('starter');
    expect(q.monthlyTotal).toBe(20);
  });

  it('charges $95 a month for 25 people (price sheet example)', () => {
    const q = quote(25);
    expect(q.plan.id).toBe('business');
    expect(q.extraSeats).toBe(10);
    expect(q.monthlyTotal).toBe(95);
  });

  it('charges $220 a month for 50 people (price sheet example)', () => {
    expect(quote(50).monthlyTotal).toBe(220);
  });

  it('bumps a tiny crew to Starter when QuickBooks is added', () => {
    const q = quote(3, ['qbo']);
    expect(q.plan.id).toBe('starter');
    expect(q.monthlyTotal).toBe(20 + 25);
  });

  it('adds Plan Room automatically when Takeoff is chosen', () => {
    const q = quote(3, ['takeoff']);
    expect(q.addOnIds).toEqual(['planroom', 'takeoff']);
    expect(q.monthlyTotal).toBe(40 + 60);
  });

  it('saves two months of the base plan when paid yearly', () => {
    const q = quote(8); // Starter: $20/mo or $200/yr
    expect(q.yearlyTotal).toBe(200);
    expect(q.yearlySavings).toBe(40);
  });
});
