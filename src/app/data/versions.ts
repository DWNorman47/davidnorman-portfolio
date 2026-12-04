/* =====================================================================
 * versions.ts
 * ---------------------------------------------------------------------
 * GIST: The list of site versions. The button bar shows one button
 *       per entry, and the router makes one web address per entry.
 *
 * ANALOGY: A TV channel guide.
 *   - Each version is a channel: a number, a name, a short description.
 *   - The button bar is the remote control.
 *   - The router (app.routes.ts) is the TV that tunes in.
 *
 * TO ADD A VERSION:
 *   1. Make a component in src/app/versions/<name>/.
 *   2. Add one entry to the list below.
 *   That's it. The bar and the routes both read this list.
 * ===================================================================== */
import { Type } from '@angular/core';

export interface SiteVersion {
  path: string; // the web address part: /classic, /terminal, ...
  label: string; // button text
  icon: string; // a little symbol on the button
  blurb: string; // one line describing the version
  /**
   * A function that loads the version's code ONLY when someone opens it.
   *
   * TERM: "lazy loading"
   *   The browser doesn't download all five versions up front.
   *   It downloads a version the first time you click its button.
   *   ANALOGY: a restaurant cooks your dish when you order it,
   *   not every dish on the menu the moment you walk in.
   *
   * import('...') with brackets = "fetch this file later, when asked".
   * .then((m) => m.Classic) = "from that file, take the Classic class".
   */
  load: () => Promise<Type<unknown>>;
}

export const VERSIONS: readonly SiteVersion[] = [
  {
    path: 'classic',
    label: 'Classic',
    icon: '◆',
    blurb: 'The clean, professional one-pager.',
    load: () => import('../versions/classic/classic').then((m) => m.Classic),
  },
  {
    path: 'terminal',
    label: 'Terminal',
    icon: '❯_',
    blurb: 'Explore by typing commands, like a developer would.',
    load: () => import('../versions/terminal/terminal').then((m) => m.Terminal),
  },
  {
    path: 'dashboard',
    label: 'Ops Dashboard',
    icon: '▦',
    blurb: 'My career as a live operations dashboard, OpsFloa style.',
    load: () => import('../versions/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'arcade',
    label: 'Arcade',
    icon: '✦',
    blurb: 'Press start: my career as a game, plus the real game gallery.',
    load: () => import('../versions/arcade/arcade').then((m) => m.Arcade),
  },
  {
    path: 'newspaper',
    label: 'The Daily Build',
    icon: '¶',
    blurb: 'Front-page news, printed fresh today.',
    load: () => import('../versions/newspaper/newspaper').then((m) => m.Newspaper),
  },
];
