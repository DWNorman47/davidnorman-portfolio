/* =====================================================================
 * app.spec.ts — a smoke test for the root component.
 * GIST: Checks the app starts and the version bar shows all 5 buttons.
 * ANALOGY: Turning the key to make sure the engine starts,
 *          before taking the car on a road trip.
 * Run with:  npm test
 * ===================================================================== */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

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

  it('shows one button per site version', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('.pill').length).toBe(5);
  });
});
