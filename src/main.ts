/* =====================================================================
 * main.ts — the very first TypeScript file the browser runs.
 * ---------------------------------------------------------------------
 * GIST: Starts Angular and tells it which component goes on the page.
 *
 * ANALOGY: The key in a car's ignition.
 *   - index.html is the parked car.
 *   - This file turns the key.
 *   - App (src/app/app.ts) is the engine that starts running.
 *   - appConfig (src/app/app.config.ts) is the checklist of what
 *     to switch on first (headlights, radio... here: the router).
 *
 * TERM: "bootstrap" = start up. (From "pulling yourself up by your bootstraps".)
 * ===================================================================== */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Start the app. Angular finds <app-root> in index.html and puts App inside it.
// .catch(...) = if startup fails, print the error in the browser console.
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
