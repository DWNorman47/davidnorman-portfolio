/* =====================================================================
 * game-lobby-intro.ts — the animated intro to the game gallery.
 * ---------------------------------------------------------------------
 * GIST: A short "movie" that SHOWS how the party games work,
 *       then deals the game cards onto the table:
 *         1. A TV shows a room code, typed one letter at a time.
 *         2. Phones join one by one, and a wire lights up to each.
 *         3. The TV says "9 games · 0 installs · 0 accounts".
 *         4. The game cards fly in, one after another.
 *
 * ANALOGY: A movie trailer. Instead of TELLING you "phones become
 *          controllers", it plays a 6-second scene that shows it.
 *
 * HOW THE ANIMATION WORKS:
 *   - stage is a signal: 'idle' → 'room' → 'join' → 'ready' → 'done'.
 *   - The template shows different things for each stage (@switch).
 *   - play() schedules every step on a timeline with setTimeout,
 *     like a director's cue sheet: "at 0.3 s, type D. At 0.6 s, type A..."
 *   - CSS transitions do the smooth movement between stages.
 *
 * IT WAITS UNTIL YOU CAN SEE IT:
 *   The movie starts only when the stage is half on screen,
 *   so nobody misses it by being further up the page.
 * ===================================================================== */
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { PortfolioData } from '../../data/portfolio-data';
import { GameCard } from '../game-card/game-card';

/** The steps of the movie, in order. */
type Stage = 'idle' | 'room' | 'join' | 'ready' | 'done';

/** A pretend player. x and y are positions on the stage, in percent. */
interface Player {
  name: string;
  color: string;
  x: number;
  y: number;
}

@Component({
  selector: 'app-game-lobby-intro',
  imports: [GameCard],
  templateUrl: './game-lobby-intro.html',
  styleUrl: './game-lobby-intro.css',
})
export class GameLobbyIntro {
  protected readonly data = inject(PortfolioData);
  protected readonly games = this.data.games;

  /** Six pretend players, three on each side of the TV. */
  protected readonly players: readonly Player[] = [
    { name: 'Ana', color: '#f472b6', x: 11, y: 20 },
    { name: 'Ben', color: '#60a5fa', x: 89, y: 20 },
    { name: 'Cy', color: '#fbbf24', x: 11, y: 52 },
    { name: 'Dee', color: '#34d399', x: 89, y: 52 },
    { name: 'Eli', color: '#a78bfa', x: 11, y: 84 },
    { name: 'Fay', color: '#fb7185', x: 89, y: 84 },
  ];

  // ── The movie's state. Each one is a signal, so the screen redraws
  //    by itself whenever a value changes. ─────────────────────────────
  protected readonly stage = signal<Stage>('idle');
  protected readonly roomCode = signal(''); // grows one letter at a time
  protected readonly joined = signal(0); // how many phones have joined
  protected readonly toast = signal<string | null>(null); // the little pop-up message

  /** Every scheduled timer, so we can cancel them all (replay, skip, leave). */
  private timers: ReturnType<typeof setTimeout>[] = [];

  /**
   * A handle on the stage <div>, found by its #stageEl tag in the HTML.
   * TERM: viewChild = "find this element inside MY OWN template".
   * ANALOGY: a sticky label (#stageEl) on one box in the room,
   * so the code can say "that box" instead of searching for it.
   * We watch the STAGE, not the whole component: the component is
   * very tall (it includes all the cards), so "35% of it on screen"
   * might never happen on a small screen.
   */
  private readonly stageEl = viewChild.required<ElementRef<HTMLElement>>('stageEl');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Cancel all timers if this component is removed (you switch versions).
    this.destroyRef.onDestroy(() => this.clearTimers());

    // Start the movie when the stage is at least half on screen.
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
        { threshold: 0.5 },
      );
      observer.observe(this.stageEl().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Play the movie from the start. */
  protected play(): void {
    this.clearTimers();
    this.roomCode.set('');
    this.joined.set(0);
    this.toast.set(null);

    // Skip the movie for people who turned on "reduce motion".
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.finish();
      return;
    }

    // t = the clock on the director's cue sheet, in milliseconds.
    // Each "t += 300" means "300 ms after the previous cue".
    let t = 0;
    this.stage.set('room');

    // Cue 1: type a random 4-letter room code, one letter at a time.
    for (const letter of this.makeRoomCode()) {
      this.at((t += 320), () => this.roomCode.update((code) => code + letter));
    }

    // Cue 2: switch to "waiting for players".
    this.at((t += 700), () => this.stage.set('join'));

    // Cue 3: each phone joins, with a toast message.
    this.players.forEach((player, index) => {
      this.at((t += 480), () => {
        this.joined.set(index + 1);
        this.toast.set(`${player.name} joined from a phone`);
      });
    });

    // Cue 4: everyone's in.
    this.at((t += 700), () => {
      this.stage.set('ready');
      this.toast.set('Connected peer-to-peer. No server in the middle.');
    });

    // Cue 5: deal the cards.
    this.at((t += 1600), () => this.finish());
  }

  /** Jump straight to the end (the "Skip" button). */
  protected finish(): void {
    this.clearTimers();
    this.roomCode.set(this.roomCode() || 'PLAY');
    this.joined.set(this.players.length);
    this.toast.set(null);
    this.stage.set('done');
  }

  /** Schedule one cue: "at this time, do this". */
  private at(ms: number, action: () => void): void {
    this.timers.push(setTimeout(action, ms));
  }

  private clearTimers(): void {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
  }

  /**
   * Four random letters, like a real party-game room code.
   * Letters that are easy to mix up (I, O, 0, 1) are left out.
   */
  private makeRoomCode(): string {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 4; i++) {
      // Math.random() gives 0 to 0.999…; times 24 and rounded down = 0 to 23.
      code += letters[Math.floor(Math.random() * letters.length)];
    }
    return code;
  }
}
