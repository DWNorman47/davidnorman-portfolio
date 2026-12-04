/* =====================================================================
 * reveal.ts — the "appReveal" directive.
 * ---------------------------------------------------------------------
 * GIST: Put appReveal on any element, and it fades in the first time
 *       you scroll it into view.
 *         <section appReveal> ... </section>
 *
 * ANALOGY: A motion-sensor porch light.
 *   It stays dark until someone walks up, then switches on, and stays on.
 *
 * TERM: "directive"
 *   A behavior you attach to an existing element, like a sticker that
 *   gives it a superpower. A component BRINGS its own HTML.
 *   A directive DECORATES someone else's HTML.
 *
 * TERM: "IntersectionObserver"
 *   A browser tool that tells you when an element enters the screen.
 *   It's the motion sensor in the analogy.
 *
 * The CSS for .reveal and .is-visible lives in src/styles.css.
 * ===================================================================== */
import { afterNextRender, DestroyRef, Directive, ElementRef, inject, input, signal } from '@angular/core';

@Directive({
  // The selector in [square brackets] means "match an ATTRIBUTE".
  // So any element with the appReveal attribute gets this behavior.
  selector: '[appReveal]',

  host: {
    // Always add the "reveal" class (starts invisible, see styles.css).
    class: 'reveal',
    // [class.is-visible]="visible()" = add "is-visible" when visible() is true.
    '[class.is-visible]': 'visible()',
    // Optional delay so items in a row can fade in one after another.
    '[style.transition-delay.ms]': 'revealDelay()',
  },
})
export class Reveal {
  /**
   * An INPUT: a value the parent can pass in, like a function argument.
   *   <div appReveal [revealDelay]="200">  → waits 200 ms before fading in.
   * input(0) means "default to 0 if the parent passes nothing".
   */
  readonly revealDelay = input(0);

  /** true once the element has been seen. Starts false (dark porch light). */
  protected readonly visible = signal(false);

  // ElementRef = a handle on the real HTML element this directive sits on.
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  // DestroyRef = lets us run clean-up code when the element is removed.
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // afterNextRender = "wait until the element is actually on the screen,
    // then run this once". Browser tools like IntersectionObserver
    // only work on elements that really exist on the page.
    afterNextRender(() => {
      // Very old browsers lack the sensor: just show the element.
      if (!('IntersectionObserver' in window)) {
        this.visible.set(true);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          // isIntersecting = "is it on screen right now?"
          if (entries.some((entry) => entry.isIntersecting)) {
            this.visible.set(true); // porch light on...
            observer.disconnect(); // ...and stop watching. It stays on.
          }
        },
        { threshold: 0.12 }, // trigger when 12% of the element is visible
      );
      observer.observe(this.host.nativeElement);

      // If the element is removed (you switch versions), stop the sensor.
      // Forgetting this is a "memory leak": a sensor left running for nothing.
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
