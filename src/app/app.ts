/* =====================================================================
 * app.ts — the ROOT component. Every other piece lives inside it.
 * ---------------------------------------------------------------------
 * GIST: Draws the version button bar at the top, and below it,
 *       a slot where the chosen version appears.
 *
 * ANALOGY: A TV.
 *   - The version bar is the row of buttons on the front of the TV.
 *   - <router-outlet> is the screen. It shows whichever channel
 *     (version) the router says is on.
 *   - The TV itself never changes. Only what's on the screen does.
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
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VersionBar } from './shared/version-bar/version-bar';

@Component({
  // selector = the HTML tag name for this component.
  // index.html contains <app-root>, so Angular puts this component there.
  selector: 'app-root',

  // imports = other building blocks this component's HTML uses.
  // If app.html uses <app-version-bar>, VersionBar must be listed here.
  // ANALOGY: a recipe's ingredient list. Use it in the recipe? List it.
  imports: [RouterOutlet, VersionBar],

  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Empty on purpose! The root only arranges the layout.
  // The real work happens in the version bar and the versions.
}
