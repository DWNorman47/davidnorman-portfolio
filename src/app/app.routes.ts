/* =====================================================================
 * app.routes.ts
 * ---------------------------------------------------------------------
 * GIST: Maps web addresses to versions.
 *       /classic shows the Classic version, /arcade shows the Arcade, ...
 *
 * ANALOGY: The directory sign in a mall lobby.
 *   "Food court → Level 2." "Arcade → Level 3."
 *   The router reads the address bar and walks you to the right floor.
 *
 * TERM: "route" = one rule: "this address shows that component".
 * ===================================================================== */
import { Routes } from '@angular/router';
import { VERSIONS } from './data/versions';

export const routes: Routes = [
  // The bare address "/" has no version, so send it to /classic.
  // pathMatch 'full' = only when the WHOLE address is empty,
  // not every address that merely starts with nothing (which is all of them).
  { path: '', pathMatch: 'full', redirectTo: 'classic' },

  // One route per version, made from the list in versions.ts.
  // .map() turns each list entry into a route object.
  // The "..." (spread) pours those routes into this list.
  ...VERSIONS.map((v) => ({
    path: v.path,
    // "title" sets the text on the browser tab automatically.
    title: `${v.label} · David Norman`,
    loadComponent: v.load,
  })),

  // "**" matches ANY address nothing else matched (a typo, an old link).
  // Like a mall guard pointing lost visitors back to the entrance.
  { path: '**', redirectTo: 'classic' },
];
