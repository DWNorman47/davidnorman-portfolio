/* =====================================================================
 * terminal.ts — the bonus terminal.
 * ---------------------------------------------------------------------
 * GIST: The portfolio as a command line. Visitors type commands
 *       (help, whoami, opsfloa, games...) and the answers print below,
 *       the way a developer explores a computer.
 *       It drops down over the page when someone clicks ❯_ in the nav
 *       or presses the ` key (see app.html and terminal-launcher.ts).
 *
 * ANALOGY: A text adventure game.
 *   You type "look", the game describes the room.
 *   Here you type "opsfloa", and the terminal describes OpsFloa.
 *
 * HOW THE PIECES FIT:
 *   terminal-lines.ts     the kinds of lines that can be printed
 *   terminal-commands.ts  the menu of commands and what each one prints
 *   terminal.ts (this)    the screen: typing, history, Tab, animations
 *   terminal.html         how each kind of line looks
 *   terminal-launcher.ts  the shared on/off switch that opens and closes it
 *
 * THE SCREEN IS JUST A LIST:
 *   lines is a signal holding an array of lines.
 *   Printing = adding to the array. Clearing = emptying it.
 *   The template draws whatever is in the array. Nothing else.
 *   ANALOGY: a receipt printer. Each command adds paper to the roll.
 *
 * ANIMATIONS USE "CUES":
 *   The boot sequence and the games intro are timelines of small steps
 *   ("at 0.3 s type a letter, at 0.6 s type another..."), like a
 *   director's cue sheet. Pressing a key "flushes" the cues: every step
 *   left runs instantly, so you skip to the end without losing anything.
 * ===================================================================== */
import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { PortfolioData } from '../data/portfolio-data';
import { TenurePipe } from '../shared/tenure-pipe';
import { ALIASES, closestCommand, Command, CommandContext, COMMANDS, Theme } from './terminal-commands';
import { TerminalLauncher } from './terminal-launcher';
import { Line, TerminalLine, Tone } from './terminal-lines';

/** One scheduled step of an animation. */
interface Cue {
  handle: ReturnType<typeof setTimeout>; // the browser's id for the timer
  run: () => void; // what to do when the time comes
  done: boolean; // already ran?
}

@Component({
  selector: 'app-terminal',
  // DatePipe and TenurePipe format the dates on "job" lines in the template.
  imports: [DatePipe, TenurePipe],
  templateUrl: './terminal.html',
  styleUrl: './terminal.css',
  host: {
    // [class.amber] adds the "amber" class to <app-terminal> in amber mode.
    // The CSS swaps the color variables when that class is there.
    '[class.amber]': "theme() === 'amber'",
    // Listen for key presses anywhere: any key skips the boot sequence.
    '(window:keydown)': 'onWindowKeydown()',
  },
})
export class Terminal {
  protected readonly data = inject(PortfolioData);

  /** The shared switch. The × button and the "exit" command use it to close the terminal. */
  protected readonly launcher = inject(TerminalLauncher);

  /**
   * The prompt text. It lives in code because "@" is a special
   * character in Angular templates. Typed straight into the HTML it
   * would need to be written &#64;. Interpolating {{ prompt }} avoids that.
   */
  protected readonly prompt = 'guest@norman:~$';

  // ── State (signals: the screen redraws when they change) ──────────
  /** Everything printed so far. */
  protected readonly lines = signal<TerminalLine[]>([]);
  /** What's in the text box right now. */
  protected readonly input = signal('');
  /** true while the boot sequence types itself out. */
  protected readonly booting = signal(true);
  /** true while another animation (the games intro) plays. */
  protected readonly busy = signal(false);
  protected readonly theme = signal<Theme>('green');
  /** Every command typed, oldest first. */
  private readonly history = signal<string[]>([]);

  /**
   * Where we are while walking history with ↑/↓.
   * null = "not walking, at the fresh empty prompt".
   * A plain property, not a signal: nothing on screen shows it directly.
   */
  private historyIndex: number | null = null;

  /** Buttons under the screen, for visitors on phones. */
  protected readonly chips = ['help', 'whoami', 'opsfloa', 'pricing 12 --qbo', 'games', 'experience', 'contact', 'exit'];

  // ── Handles on elements in the template (see #screen and #cmdInput) ─
  /** The scrolling output area. "required" = it always exists. */
  private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');
  /** The text box. NOT required: it's hidden by @if during the boot. */
  private readonly cmdInput = viewChild<ElementRef<HTMLInputElement>>('cmdInput');

  // ── Behind-the-scenes bookkeeping ──────────────────────────────────
  private nextId = 0; // each printed line gets the next number
  private cues: Cue[] = []; // pending animation steps
  private readonly reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** "coarse pointer" = a finger, not a mouse. Used to avoid popping up phone keyboards. */
  private readonly touch = matchMedia('(pointer: coarse)').matches;

  /**
   * The toolbox handed to every command (see terminal-commands.ts).
   * Arrow functions "() => ..." keep "this" pointing at this component,
   * even when a command calls them from another file.
   */
  private readonly context: CommandContext = {
    data: this.data,
    print: (...lines) => lines.forEach((line) => this.push(line)),
    clear: () => this.lines.set([]),
    theme: () => this.theme(),
    setTheme: (theme) => this.theme.set(theme),
    openUrl: (url) => window.open(url, '_blank', 'noopener'),
    history: () => this.history(),
    playGamesIntro: () => this.playGamesIntro(),
    close: () => this.launcher.close(),
  };

  constructor() {
    // Stop every pending timer if the terminal closes mid-animation.
    inject(DestroyRef).onDestroy(() => this.cancelCues());

    // AUTO-SCROLL.
    // TERM: afterRenderEffect = "whenever the signals I read change,
    // run me AFTER the screen has redrawn". We read lines(), so every
    // print triggers it. Running after the redraw matters: the new lines
    // must exist (and have height) before we can scroll down to them.
    // ANALOGY: a typewriter's carriage return, moving the paper up
    // after each new line is typed.
    afterRenderEffect(() => {
      this.lines();
      const el = this.screen().nativeElement;
      el.scrollTop = el.scrollHeight; // scroll as far down as it goes
    });

    // AUTO-FOCUS the text box when it appears (after the boot),
    // except on phones, where focusing pops up the keyboard uninvited.
    afterRenderEffect(() => {
      const box = this.cmdInput();
      if (!this.booting() && box && !this.touch) {
        box.nativeElement.focus({ preventScroll: true });
      }
    });

    // Start the boot sequence once the terminal is on screen.
    afterNextRender(() => this.boot());
  }

  // ===================================================================
  // RUNNING COMMANDS
  // ===================================================================

  /** Run one command line, e.g. "pricing 25 --qbo". */
  protected run(raw: string): void {
    // Finish any animation first, so new output never mixes into old.
    this.flushCues();

    const text = raw.trim(); // remove spaces at both ends
    this.push({ kind: 'command', text }); // echo it, like a real terminal
    this.input.set('');
    this.historyIndex = null;
    if (!text) return; // just pressed Enter on an empty line

    this.history.update((past) => [...past, text]);

    // "pricing 25 --qbo" → name "pricing", args ["25", "--qbo"].
    // split(/\s+/) cuts at every run of spaces.
    const [name, ...args] = text.split(/\s+/);
    const command = this.lookup(name);
    if (command) {
      command.run(args, this.context);
      return;
    }

    // Not on the menu: say so, and suggest the closest command.
    const suggestion = closestCommand(name.toLowerCase());
    this.push({ kind: 'text', tone: 'error', text: `command not found: ${name}` });
    this.push({
      kind: 'text',
      tone: 'muted',
      text: suggestion ? `did you mean '${suggestion}'?` : "type 'help' to see every command",
    });
  }

  /** Find a command by name or alias ("about" → whoami). Case doesn't matter. */
  private lookup(name: string): Command | undefined {
    const key = name.toLowerCase();
    return COMMANDS[ALIASES[key] ?? key];
  }

  // ===================================================================
  // THE TEXT BOX
  // ===================================================================

  /** Keep the input signal in step with what's typed. */
  protected onInput(event: Event): void {
    // event.target is the <input>. "as HTMLInputElement" tells TypeScript
    // so, which unlocks .value.
    this.input.set((event.target as HTMLInputElement).value);
  }

  /** Special keys inside the text box. */
  protected onInputKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Enter':
        event.preventDefault(); // preventDefault = "browser, don't do your usual thing"
        this.run(this.input());
        break;
      case 'ArrowUp':
        event.preventDefault(); // otherwise the caret jumps to the start
        this.walkHistory(-1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.walkHistory(1);
        break;
      case 'Tab':
        // Only grab Tab when there's something to complete. On an empty
        // prompt, Tab moves focus as usual, so keyboard users never get stuck.
        if (this.input().trim()) {
          event.preventDefault();
          this.autocomplete();
        }
        break;
      default:
        if (event.ctrlKey && event.key.toLowerCase() === 'l') {
          event.preventDefault(); // Ctrl+L normally jumps to the address bar
          this.lines.set([]);
        }
    }
  }

  /**
   * ↑ / ↓ through past commands.
   * step -1 = older, +1 = newer. Past the newest = back to an empty prompt.
   */
  private walkHistory(step: number): void {
    const past = this.history();
    if (!past.length) return;
    // Start "just after the newest" when we aren't walking yet.
    const current = this.historyIndex ?? past.length;
    // Math.min/Math.max keep the position inside 0 … past.length.
    const next = Math.min(past.length, Math.max(0, current + step));
    this.historyIndex = next === past.length ? null : next;
    this.input.set(next === past.length ? '' : past[next]);
  }

  /**
   * Tab completion.
   * First word: complete the command name ("opsf" → "opsfloa ").
   * Later words: ask the command for suggestions (game ids, flags...).
   * Several matches: fill in what they share and print the options.
   */
  private autocomplete(): void {
    const value = this.input().trimStart();
    const words = value.split(/\s+/);
    const last = (words[words.length - 1] ?? '').toLowerCase();

    let options: string[];
    if (words.length <= 1) {
      options = [...Object.keys(COMMANDS).filter((n) => !COMMANDS[n].hidden), ...Object.keys(ALIASES)];
    } else {
      // "?." = only call complete() if this command has one.
      // "?? []" = otherwise, no suggestions.
      options = this.lookup(words[0])?.complete?.(this.context) ?? [];
    }

    const matches = options.filter((o) => o.toLowerCase().startsWith(last));
    if (!matches.length) return;

    // Everything except the last word stays as typed.
    const before = words.slice(0, -1).join(' ');
    const join = (word: string) => (before ? `${before} ${word}` : word);

    if (matches.length === 1) {
      this.input.set(`${join(matches[0])} `);
    } else {
      this.input.set(join(sharedStart(matches)));
      this.push({ kind: 'text', tone: 'muted', text: matches.join('   ') });
    }
  }

  // ===================================================================
  // CLICKS AND KEYS ANYWHERE
  // ===================================================================

  /** Any key skips the boot sequence. */
  protected onWindowKeydown(): void {
    if (this.booting()) this.flushCues();
  }

  /**
   * Clicking the terminal skips the boot, then focuses the text box,
   * like clicking into a real terminal window.
   */
  protected onWindowClick(event: MouseEvent): void {
    if (this.booting()) {
      this.flushCues();
      return;
    }
    const target = event.target as HTMLElement;
    // Leave links and buttons alone: they have their own jobs.
    if (target.closest('a, button')) return;
    // Don't steal focus while someone is selecting text to copy.
    if (window.getSelection()?.toString()) return;
    this.cmdInput()?.nativeElement.focus({ preventScroll: true });
  }

  protected toggleTheme(): void {
    this.theme.update((t) => (t === 'green' ? 'amber' : 'green'));
  }

  /**
   * Builds a text loading bar: 40 → "[████████░░░░░░░░░░░░]".
   * Called from the template. Small and fast, so calling it often is fine.
   */
  protected bar(percent: number): string {
    const cells = 20;
    const filled = Math.round((percent / 100) * cells);
    return `[${'█'.repeat(filled)}${'░'.repeat(cells - filled)}]`;
  }

  // ===================================================================
  // ANIMATIONS
  // ===================================================================

  /** The boot sequence: lines typed out one letter at a time. */
  private boot(): void {
    const stat = this.data.opsfloa.stats[1]; // the "540K+ lines of code" stat
    const steps: { text: string; tone?: Tone; status?: string }[] = [
      { text: 'david-os 14.0 · Angular 22 kernel', tone: 'accent' },
      { text: 'booting from /dev/portfolio', status: 'ok' },
      { text: `loading ${this.data.yearsExperience} years of experience`, status: 'ok' },
      { text: `mounting opsfloa (${stat.value}${stat.suffix} ${stat.label})`, status: 'ok' },
      { text: `pairing ${this.data.games.length} arcade games over WebRTC`, status: 'ok' },
      { text: 'checking coffee level', status: 'enough' },
      { text: '' },
      { text: `Welcome, guest. I'm ${this.data.profile.name}, ${this.data.profile.headline.toLowerCase()}.` },
      { text: "Type 'help' to see what you can do, or tap a command below.", tone: 'muted' },
    ];

    let t = 150; // the cue-sheet clock, in milliseconds
    for (const step of steps) {
      // Reserve this line's id now, so later cues can find the line.
      const id = this.nextId++;
      const full = step.text;

      // Cue: put down an empty line.
      this.at((t += 120), () => this.push({ kind: 'text', text: '', tone: step.tone }, id));

      // Cues: type it one letter at a time (8 ms per letter).
      for (let i = 1; i <= full.length; i++) {
        this.at((t += 8), () => this.patchText(id, { text: full.slice(0, i) }));
      }

      // Cue: a short pause, then the "[ ok ]" status.
      if (step.status) {
        const status = step.status;
        this.at((t += 160), () => this.patchText(id, { status }));
      }
    }
    // Last cue: the boot is over, show the prompt.
    this.at((t += 200), () => this.booting.set(false));

    // "Reduce motion" turned on? Run the whole sheet instantly.
    if (this.reduceMotion) this.flushCues();
  }

  /**
   * The games intro: a cartridge "loads" with a progress bar,
   * then the games print one at a time.
   */
  private playGamesIntro(): void {
    const games = this.data.games;
    const barId = this.nextId++;
    // Labels that change as the bar fills. [percent, label].
    const phases: [number, string][] = [
      [0, 'reading cartridge'],
      [35, 'pairing phones over WebRTC'],
      [70, 'skipping the app store'],
      [100, 'ready'],
    ];
    // The label for a percent = the last phase we've reached.
    const labelFor = (p: number) => phases.filter(([at]) => p >= at).pop()?.[1] ?? '';

    this.busy.set(true);
    this.push({ kind: 'heading', text: 'INSERT CARTRIDGE · arcade.rom' });
    this.push({ kind: 'progress', label: labelFor(0), percent: 0 }, barId);

    let t = 0;
    // Fill the bar 5% at a time.
    for (let p = 5; p <= 100; p += 5) {
      this.at((t += 55), () =>
        this.patchLine(barId, (line) => (line.kind === 'progress' ? { ...line, percent: p, label: labelFor(p) } : line)),
      );
    }
    this.at((t += 250), () =>
      this.push({ kind: 'text', tone: 'ok', text: `✓ ${games.length} games loaded · 0 installs · 0 accounts · just a browser` }),
    );
    this.at((t += 200), () => this.push({ kind: 'list', tone: 'muted', items: this.data.arcadeFacts.howItWorks }));
    // Deal the games one by one, like cards.
    for (const game of games) {
      this.at((t += 120), () => this.push({ kind: 'game', game }));
    }
    this.at((t += 200), () => {
      this.push({ kind: 'text', tone: 'muted', text: this.data.arcadeFacts.aiStory });
      this.push({ kind: 'text', tone: 'muted', text: "Click a title, or type 'play <name>'." });
      this.busy.set(false);
    });

    if (this.reduceMotion) this.flushCues();
  }

  // ===================================================================
  // LOW-LEVEL HELPERS
  // ===================================================================

  /** Add one line to the screen. Optionally with a pre-reserved id. */
  private push(line: Line, id = this.nextId++): void {
    // .update(fn) = "take the old array, give back a new one".
    // [...old, x] makes a NEW array with x on the end. Signals notice
    // new arrays, so the screen redraws. (Changing the old array in place
    // with .push() would NOT be noticed.)
    this.lines.update((old) => [...old, { ...line, id }]);
  }

  /** Replace one line, found by id, using a function. */
  private patchLine(id: number, change: (line: TerminalLine) => TerminalLine): void {
    this.lines.update((old) => old.map((line) => (line.id === id ? change(line) : line)));
  }

  /** Shortcut for changing a text line's text or status. */
  private patchText(id: number, changes: { text?: string; status?: string }): void {
    this.patchLine(id, (line) => (line.kind === 'text' ? { ...line, ...changes } : line));
  }

  /** Schedule one cue: "at this time, do this". */
  private at(ms: number, run: () => void): void {
    const cue: Cue = {
      done: false,
      run,
      handle: setTimeout(() => {
        cue.done = true;
        run();
      }, ms),
    };
    this.cues.push(cue);
  }

  /** Skip to the end: run every cue that hasn't run yet, right now, in order. */
  private flushCues(): void {
    const pending = this.cues;
    this.cues = [];
    for (const cue of pending) {
      if (cue.done) continue;
      clearTimeout(cue.handle);
      cue.done = true;
      cue.run();
    }
  }

  /** Throw every pending cue away without running it (leaving the page). */
  private cancelCues(): void {
    this.cues.forEach((cue) => clearTimeout(cue.handle));
    this.cues = [];
  }
}

/** The longest start that every word shares: ["open", "opsfloa"] → "op". */
function sharedStart(words: string[]): string {
  let prefix = words[0];
  for (const word of words) {
    while (!word.toLowerCase().startsWith(prefix.toLowerCase())) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}
