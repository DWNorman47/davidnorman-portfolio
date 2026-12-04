/* =====================================================================
 * app.spec.ts — smoke tests for the root component.
 * GIST: Checks the app starts, the nav shows its section links,
 *       and the terminal opens and closes.
 * ANALOGY: Turning the key to make sure the engine starts,
 *          before taking the car on a road trip.
 * Run with:  npm test
 * ===================================================================== */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { TerminalLauncher } from './terminal/terminal-launcher';

describe('App', () => {
  // beforeEach runs before every test: build a fresh test copy of the app.
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('starts up', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows one nav link per section', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('.links a').length).toBe(6);
  });

  it('opens and closes the terminal with the ` key and Esc', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const launcher = TestBed.inject(TerminalLauncher);

    // Pretend someone pressed ` on the page.
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '`' }));
    expect(launcher.isOpen()).toBe(true);

    // ...and then Esc.
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(launcher.isOpen()).toBe(false);
  });
});
