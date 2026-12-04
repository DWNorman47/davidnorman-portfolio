/* =====================================================================
 * browser-frame.ts — draws a browser window around a screenshot.
 * ---------------------------------------------------------------------
 * GIST: Wrap any picture in it, and it gets a browser's top bar
 *       (three dots and an address), rounded corners, and a shadow:
 *
 *         <app-browser-frame address="opsfloa.com">
 *           <img src="shots/opsfloa/projects.webp" alt="..." />
 *         </app-browser-frame>
 *
 * ANALOGY: A picture frame from the store.
 *   The frame is always the same. You slide in whatever photo you want.
 *
 * NEW IDEA: <ng-content> ("content projection")
 *   Whatever you put BETWEEN the component's opening and closing tags
 *   (the <img> above) gets placed where <ng-content /> sits in this
 *   component's template. The frame doesn't need to know what the
 *   picture is. It just holds it.
 * ===================================================================== */
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-browser-frame',
  // A template this short can live right here instead of in its own file.
  // The backticks (`) let a string run over several lines.
  template: `
    <div class="bar" aria-hidden="true">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="address">{{ address() }}</span>
    </div>
    <div class="view">
      <ng-content />
    </div>
  `,
  styleUrl: './browser-frame.css',
})
export class BrowserFrame {
  /** The text in the fake address bar. input() with a default value: optional. */
  readonly address = input('opsfloa.com');
}
