/* =====================================================================
 * cartridge-shelf.ts — the Arcade version's game gallery.
 * ---------------------------------------------------------------------
 * GIST: A short coin-op "boot-up" scene, then the real games appear
 *       as cartridges sliding onto a shelf:
 *         1. "INSERT COIN" blinks. A coin drops into the slot.
 *         2. "LOADING 9 CARTRIDGES…" with a progress bar.
 *         3. The cartridges slide onto the shelf, one after another.
 *
 * ANALOGY: Walking up to an arcade cabinet.
 *   You drop a coin, the machine whirs while it loads,
 *   then the game-select screen lights up.
 *
 * WHY A SEPARATE COMPONENT?
 *   arcade.ts is already big. Giving the gallery its own component
 *   keeps each file about one thing, like separate drawers for
 *   forks and spoons. It also lets arcade.html load it lazily
 *   with @defer (its code downloads only when you scroll near it).
 *
 * HOW THE SCENE WORKS:
 *   phase is a signal: 'waiting' → 'coin' → 'loading' → 'shelf'.
 *   The CSS reads data-phase="..." to run the coin drop and the slide-in.
 *   The progress bar is a number (0–100) bumped by a repeating timer.
 * ===================================================================== */
import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { PortfolioData } from '../../data/portfolio-data';

/** The steps of the boot-up scene, in order. */
type Phase = 'waiting' | 'coin' | 'loading' | 'shelf';

@Component({
  selector: 'app-cartridge-shelf',
  templateUrl: './cartridge-shelf.html',
  styleUrl: './cartridge-shelf.css',
})
export class CartridgeShelf {
  protected readonly data = inject(PortfolioData);
  protected readonly games = this.data.games;

  protected readonly phase = signal<Phase>('waiting');

  /** Loading progress, 0 to 100. */
  protected readonly progress = signal(0);

  /** How many cartridges the progress bar has "loaded" so far: 0 … 9. */
  protected readonly loaded = computed(() => Math.round((this.progress() / 100) * this.games.length));

  /**
   * The cabinet element, found by its #cabinet tag in the HTML.
   * viewChild = "find this element inside my own template".
   */
  private readonly cabinet = viewChild.required<ElementRef<HTMLElement>>('cabinet');
  private readonly destroyRef = inject(DestroyRef);

  /** Pending timers, so Replay / Skip / leaving can cancel them all. */
  private timeouts: ReturnType<typeof setTimeout>[] = [];
  private ticker: ReturnType<typeof setInterval> | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimers());

    // Start the scene once the cabinet is at least 60% on screen.
    // (Same motion-sensor idea as the Reveal directive.)
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) {
        this.play();
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer.disconnect();
            this.play();
          }
        },
        { threshold: 0.6 },
      );
      observer.observe(this.cabinet().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Play the scene from the start (also the Replay button). */
  protected play(): void {
    this.stopTimers();
    this.progress.set(0);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.finish();
      return;
    }

    // Step 1: the coin drops (the CSS animation takes about 0.9 s).
    this.phase.set('coin');

    // Step 2: after the coin lands, start loading.
    this.timeouts.push(
      setTimeout(() => {
        this.phase.set('loading');
        // setInterval = "run this again and again, every 45 ms".
        // Each run adds 2.5%, so 40 runs (about 1.8 s) reach 100%.
        this.ticker = setInterval(() => {
          this.progress.update((p) => Math.min(100, p + 2.5));
          if (this.progress() >= 100) {
            clearInterval(this.ticker);
            // Step 3: a short pause at 100%, then slide in the cartridges.
            this.timeouts.push(setTimeout(() => this.phase.set('shelf'), 300));
          }
        }, 45);
      }, 1000),
    );
  }

  /** Jump to the end (the Skip button). */
  protected finish(): void {
    this.stopTimers();
    this.progress.set(100);
    this.phase.set('shelf');
  }

  private stopTimers(): void {
    this.timeouts.forEach((id) => clearTimeout(id));
    this.timeouts = [];
    clearInterval(this.ticker);
  }
}
