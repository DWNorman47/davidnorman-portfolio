/* =====================================================================
 * count-up.ts — the "appCountUp" directive.
 * ---------------------------------------------------------------------
 * GIST: Shows a number that rolls up from 0 to its target the first
 *       time it scrolls into view.
 *         <span [appCountUp]="3200"></span>   → 0 … 1,604 … 3,200
 *
 * ANALOGY: A gas-pump display spinning up as the fuel flows,
 *          fast at first, then slowing as it reaches the final number.
 *
 * HOW IT WORKS (one step per line):
 *   1. Wait until the element is on screen (IntersectionObserver).
 *   2. Ask the browser to call us before every screen repaint
 *      (requestAnimationFrame, about 60 times a second).
 *   3. Each time, work out how far along we are (0% → 100%).
 *   4. Set the shown number to that share of the target.
 *   5. Stop at 100%.
 * ===================================================================== */
import { afterNextRender, computed, DestroyRef, Directive, ElementRef, inject, input, signal } from '@angular/core';

@Directive({
  selector: '[appCountUp]',
  host: {
    // [textContent] replaces the element's text with our formatted number.
    '[textContent]': 'display()',
  },
})
export class CountUp {
  /**
   * input.required = the parent MUST pass this, or the build fails.
   * The input has the same name as the selector, so you can write
   * [appCountUp]="3200" and it does both jobs at once:
   * attaches the directive AND passes the number.
   */
  readonly appCountUp = input.required<number>();

  /** How long the roll-up takes, in milliseconds (1000 ms = 1 second). */
  readonly countDuration = input(1600);

  /** The number shown right now. Starts at 0. */
  private readonly current = signal(0);

  /**
   * The text shown on screen: the current number with commas (3,200).
   * toLocaleString('en-US') adds the commas.
   */
  protected readonly display = computed(() => Math.round(this.current()).toLocaleString('en-US'));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      // People who turned on "reduce motion" get the final number right away.
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion || !('IntersectionObserver' in window)) {
        this.current.set(this.appCountUp());
        return;
      }

      let frame = 0; // the id of the next scheduled animation frame
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer.disconnect(); // only count up once

          const target = this.appCountUp();
          const duration = this.countDuration();
          const startTime = performance.now(); // a precise stopwatch reading

          // This inner function runs once per frame until done.
          const tick = (now: number) => {
            // progress: 0 at the start, 1 at the end (never above 1).
            const progress = Math.min(1, (now - startTime) / duration);
            // "Ease out": fast start, gentle finish. (1 - (1-p)³) is a curve
            // that rises quickly, then flattens, like a car braking smoothly.
            const eased = 1 - Math.pow(1 - progress, 3);
            this.current.set(target * eased);
            if (progress < 1) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        },
        { threshold: 0.4 },
      );
      observer.observe(this.host.nativeElement);

      // Clean up if the element disappears mid-count.
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
}
