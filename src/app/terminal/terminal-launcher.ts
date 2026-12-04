/* =====================================================================
 * terminal-launcher.ts — opens and closes the bonus terminal.
 * ---------------------------------------------------------------------
 * GIST: One shared on/off switch for the terminal pop-over.
 *       The nav button, the hero link, the ` key, Esc, and the
 *       terminal's own close button all flip this SAME switch.
 *
 * ANALOGY: A hallway light with a switch at each end.
 *   It doesn't matter which switch you use. There is one light,
 *   and every switch controls it.
 *
 * WHY A SERVICE?
 *   The nav lives in app.html. The hero lives inside home.html.
 *   They don't know about each other. A service is one shared object
 *   that both can ask for with inject(), so both reach the same switch.
 *
 * NEW IDEA: asReadonly()
 *   isOpen is a read-only view of the signal. Other files can READ it
 *   (to show or hide the terminal) but can't .set() it directly.
 *   They have to call open(), close(), or toggle().
 *   ANALOGY: a thermostat display. Anyone can see the temperature,
 *   but you change it with the buttons, not by painting a new number.
 * ===================================================================== */
import { Service, signal } from '@angular/core';

@Service()
export class TerminalLauncher {
  /** The real switch. "private" = only this class can flip it. */
  private readonly openState = signal(false);

  /** true while the terminal is showing. Read-only for everyone else. */
  readonly isOpen = this.openState.asReadonly();

  /**
   * The element that had keyboard focus when the terminal opened
   * (usually the button that opened it). We hand focus back to it on close,
   * so keyboard users land where they started instead of at the top of the page.
   */
  private opener: HTMLElement | null = null;

  open(): void {
    if (this.openState()) return; // already open: nothing to do
    // document.activeElement = whatever element has focus right now.
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.openState.set(true);
  }

  close(): void {
    if (!this.openState()) return;
    this.openState.set(false);
    this.opener?.focus({ preventScroll: true }); // "?." = only if there is one
    this.opener = null;
  }

  toggle(): void {
    if (this.openState()) {
      this.close();
    } else {
      this.open();
    }
  }
}
