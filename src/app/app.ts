/* =====================================================================
 * app.ts — the ROOT component. Every other piece lives inside it.
 * ---------------------------------------------------------------------
 * GIST: Draws three things:
 *         1. the nav bar along the top,
 *         2. the page itself (the router puts the Home page here),
 *         3. the bonus terminal, which drops down over the page
 *            when someone opens it.
 *
 * ANALOGY: A house.
 *   - The nav bar is the hallway: always there, leads everywhere.
 *   - <router-outlet> is the main room where the page is shown.
 *   - The terminal is a pull-down attic ladder. Folded away until
 *     someone pulls the cord (the ❯_ button or the ` key).
 *
 * TERM: "component"
 *   A reusable piece of the page with three parts:
 *     1. a TypeScript class (logic: this file)
 *     2. an HTML template (what it looks like: app.html)
 *     3. CSS styles (how it's decorated: app.css)
 *   ANALOGY: a LEGO brick that comes with its own instructions and paint.
 *
 * TERM: "@Component({...})"
 *   A decorator: a label on the class that tells Angular
 *   "this class is a component, and here are its settings".
 * ===================================================================== */
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteNav } from './shared/site-nav/site-nav';
import { Terminal } from './terminal/terminal';
import { TerminalLauncher } from './terminal/terminal-launcher';

@Component({
  // selector = the HTML tag name for this component.
  // index.html contains <app-root>, so Angular puts this component there.
  selector: 'app-root',

  // imports = other building blocks this component's HTML uses.
  // ANALOGY: a recipe's ingredient list. Use it in the recipe? List it.
  //
  // Terminal is listed, but app.html only uses it inside @defer.
  // Angular notices that and puts the terminal's code in a SEPARATE file
  // that downloads only when someone opens the terminal.
  imports: [RouterOutlet, SiteNav, Terminal],

  templateUrl: './app.html',
  styleUrl: './app.css',

  // "host" = settings for this component's own tag (<app-root>).
  // '(window:keydown)' listens for key presses ANYWHERE on the page.
  host: { '(window:keydown)': 'onKeydown($event)' },
})
export class App {
  /** The shared on/off switch for the terminal (see terminal-launcher.ts). */
  protected readonly terminal = inject(TerminalLauncher);

  /**
   * Keyboard shortcuts for the terminal:
   *   `    opens or closes it (like the console in many PC games)
   *   Esc  closes it
   */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.terminal.isOpen()) {
      this.terminal.close();
      return;
    }

    if (event.key !== '`' || event.ctrlKey || event.metaKey || event.altKey) return;

    // Don't steal the ` key while someone types in a normal text box.
    // The terminal's own text box is the exception: there, ` closes it.
    // "instanceof Element" first: a key event can be aimed at the whole
    // document, which isn't an element and has no .closest() to call.
    const target = event.target;
    const typing = target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]');
    const inTerminal = target instanceof Element && target.closest('app-terminal');
    if (typing && !inTerminal) return;

    event.preventDefault(); // don't type a ` character anywhere
    this.terminal.toggle();
  }
}
