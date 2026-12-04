/* =====================================================================
 * app.config.ts
 * ---------------------------------------------------------------------
 * GIST: Features Angular switches on before the app starts.
 *
 * ANALOGY: Opening a restaurant in the morning.
 *   Before customers arrive, the manager turns on the ovens,
 *   the lights, and the register. "providers" are those switches.
 *
 * TERM: "provider"
 *   A recipe that tells Angular how to make a tool (like the router),
 *   so any component can ask for that tool later with inject().
 *
 * NOTE: No "zone.js" here. Angular 22 is "zoneless" by default:
 *   it redraws the screen when a signal changes, instead of
 *   watching every click and timer in the browser.
 *   ANALOGY: a doorbell (signal rings when something changes)
 *   instead of a guard checking the door every second.
 * ===================================================================== */
import { ViewportScroller } from '@angular/common';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // Catches errors from anywhere on the page so they show in the console.
    provideBrowserGlobalErrorListeners(),

    // Turn on the router with our list of routes (see app.routes.ts).
    // The "with..." parts are optional extras for the router:
    provideRouter(
      routes,

      // Smooth cross-fade when you switch versions.
      // Uses the browser's built-in "View Transitions" feature.
      // skipInitialTransition = don't fade on the very first page load.
      withViewTransitions({ skipInitialTransition: true }),

      // Scrolling rules:
      //  - scrollPositionRestoration 'top': a new version starts at the top.
      //  - anchorScrolling 'enabled': links with a #fragment
      //    (like "jump to #opsfloa") scroll to that section.
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),

    // provideAppInitializer = "run this once while the app starts up".
    // ViewportScroller is the tool the router uses for #fragment jumps.
    // setOffset([0, 72]) = "stop 72px short of the target", so a section
    // lands just below the fixed version bar (56px) instead of under it.
    // ANALOGY: parking a little behind the line so the car in front
    // (the bar) doesn't hide your license plate.
    provideAppInitializer(() => inject(ViewportScroller).setOffset([0, 72])),
  ],
};
