/* =====================================================================
 * version-bar.ts — the button bar at the top of every page.
 * ---------------------------------------------------------------------
 * GIST: Shows one button per site version. Click one (or press 1–5)
 *       and the router swaps the version below.
 *
 * ANALOGY: A TV remote.
 *   - Each button is a channel.
 *   - The ‹ and › buttons are "channel down / channel up".
 *   - The remote always knows which channel is on, so it can light
 *     up that button.
 *
 * NEW IDEAS IN THIS FILE:
 *   inject()    ask Angular for a shared tool (here: the Router).
 *   signal      a value that tells the screen when it changes.
 *   computed    a value worked out from other signals (auto-updates).
 *   toSignal    turns a stream of events into a signal.
 *   host        listen to events on the whole window (key presses).
 * ===================================================================== */
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { VERSIONS } from '../../data/versions';

@Component({
  selector: 'app-version-bar',

  // RouterLink       lets <a routerLink="..."> change versions without reloading.
  // RouterLinkActive adds a CSS class to the link for the version that's on.
  imports: [RouterLink, RouterLinkActive],

  templateUrl: './version-bar.html',
  styleUrl: './version-bar.css',

  // "host" = settings for this component's own tag (<app-version-bar>).
  // '(window:keydown)' listens for key presses ANYWHERE on the page,
  // and calls onKeydown() with the key event.
  // ANALOGY: the remote's infrared sensor, always listening.
  host: { '(window:keydown)': 'onKeydown($event)' },
})
export class VersionBar {
  // Ask Angular for the Router: the tool that changes the address and the view.
  // "private" = only this class can use it.
  // "readonly" = it can't be swapped for something else by accident.
  private readonly router = inject(Router);

  // "protected" = this class AND its HTML template can use it.
  // (The template is like the class's face: it can see protected things.)
  protected readonly versions = VERSIONS;

  /**
   * The current web address, as a signal.
   *
   * router.events is a STREAM: a never-ending conveyor belt of events
   * (navigation started, navigation ended, ...).
   *   .pipe(...)    puts machines along the belt.
   *   filter(...)   a gate that only lets "navigation ended" events through.
   *   map(...)      a machine that turns each event into just its address text.
   *   toSignal(...) puts the latest item from the belt on a display shelf
   *                 (a signal) that the template can read.
   */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url }, // what to show before the first event arrives
  );

  /**
   * Which version is on, as a position in the list (0, 1, 2...).
   * computed() re-runs this automatically whenever url() changes.
   * ANALOGY: a spreadsheet cell with a formula. Change the input cell,
   * and the formula cell updates on its own.
   */
  protected readonly currentIndex = computed(() => {
    // "/arcade#games" → split on / ? or # → ['', 'arcade', 'games'] → take 'arcade'
    const path = this.url().split(/[/?#]/)[1] ?? '';
    return this.versions.findIndex((v) => v.path === path);
  });

  /** The current version's info (or null before the first navigation). */
  protected readonly current = computed(() => this.versions[this.currentIndex()] ?? null);

  /**
   * Go to the previous (-1) or next (+1) version, wrapping around.
   * The "% n" (remainder) makes it wrap: after the last channel comes the first.
   * ANALOGY: a clock. One hour after 12 is 1, not 13.
   */
  protected go(step: number): void {
    const n = this.versions.length;
    const next = (this.currentIndex() + step + n) % n;
    this.router.navigate(['/', this.versions[next].path]);
  }

  /** Number keys 1–5 jump straight to a version. */
  protected onKeydown(event: KeyboardEvent): void {
    // Don't steal keys while someone is typing (the Terminal has a text box!).
    // "instanceof Element" first: a key event can be aimed at the whole
    // document, which isn't an element and has no .closest() to call.
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const n = Number(event.key); // "3" → 3. A letter like "a" → NaN (Not a Number).
    if (n >= 1 && n <= this.versions.length) {
      this.router.navigate(['/', this.versions[n - 1].path]);
    }
  }
}
