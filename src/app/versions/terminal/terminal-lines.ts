/* =====================================================================
 * terminal-lines.ts
 * ---------------------------------------------------------------------
 * GIST: The kinds of lines the terminal can print.
 *       Every line on the screen is one of these shapes.
 *
 * ANALOGY: Stamps in a stamp set.
 *   There's a "heading" stamp, a "table" stamp, a "progress bar" stamp...
 *   A command doesn't draw anything itself. It just says
 *   "stamp a heading here, then a table". The template (terminal.html)
 *   knows how to ink each stamp.
 *
 * TERM: "discriminated union"
 *   A type that is ONE of several shapes, each with a "kind" label.
 *   Check the label, and TypeScript knows which boxes exist:
 *     if (line.kind === 'game') → line.game is available.
 *   ANALOGY: a parcel's shipping label. Read "FRAGILE: GLASS", and you
 *   know what's inside before you open it.
 * ===================================================================== */
import { Game, Job } from '../../data/portfolio.models';

/** The color "mood" of a text line. The CSS gives each one a color. */
export type Tone = 'normal' | 'muted' | 'ok' | 'warn' | 'error' | 'accent';

/** One row of a two-column table: a label and its value. */
export interface KeyValue {
  key: string;
  value: string;
  url?: string; // if set, the value becomes a link
  download?: boolean; // if set, the link downloads a file
}

/** Every kind of line. The "|" means "OR". */
export type Line =
  | { kind: 'command'; text: string } // an echo of what you typed, after the prompt
  | { kind: 'text'; text: string; tone?: Tone; status?: string } // plain text, with an optional "[ ok ]"
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[]; tone?: Tone }
  | { kind: 'table'; rows: KeyValue[] }
  | { kind: 'link'; label: string; url: string; download?: boolean; note?: string }
  | { kind: 'progress'; label: string; percent: number } // a text loading bar
  | { kind: 'game'; game: Game } // one game from the arcade
  | { kind: 'job'; job: Job } // one job from the résumé
  | { kind: 'blank' }; // an empty line, for breathing room

/**
 * A line that has been printed gets a unique id number.
 * "&" joins two types: "a Line AND an id".
 * The @for loop uses the id to keep track of each line (track line.id).
 */
export type TerminalLine = Line & { id: number };
