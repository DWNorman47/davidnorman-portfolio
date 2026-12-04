/* =====================================================================
 * app.routes.ts
 * ---------------------------------------------------------------------
 * GIST: Maps web addresses to pages. This site has ONE page (Home),
 *       so the list is short: the home address shows Home, and any
 *       other address gets sent back home.
 *
 * ANALOGY: The directory sign in a small shop's lobby.
 *   There's only one floor, so the sign says "Shop → this way",
 *   and points lost visitors back to the entrance.
 *
 * TERM: "route" = one rule: "this address shows that component".
 *
 * WHY KEEP A ROUTER FOR ONE PAGE?
 *   1. The nav links jump to sections with #fragments (#opsfloa),
 *      and the router does that scrolling for us.
 *   2. Old links from the five-version site (/classic, /arcade, ...)
 *      still work: the "**" rule sends them home instead of a 404.
 * ===================================================================== */
import { Routes } from '@angular/router';
import { Home } from './home/home';

export const routes: Routes = [
  // The home address ("") shows the Home page.
  // "title" sets the text on the browser tab.
  { path: '', component: Home, title: 'David Norman · Full-Stack Developer' },

  // "**" matches ANY address nothing else matched (a typo, an old link).
  // Like a shop guard pointing lost visitors back to the entrance.
  { path: '**', redirectTo: '' },
];
