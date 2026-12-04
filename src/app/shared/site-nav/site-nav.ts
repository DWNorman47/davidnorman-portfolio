/* =====================================================================
 * site-nav.ts — the bar along the top of the page.
 * ---------------------------------------------------------------------
 * GIST: Your name on the left, links that jump to each section in the
 *       middle, and two buttons on the right: the bonus terminal (❯_)
 *       and the résumé.
 *
 * ANALOGY: The table of contents at the front of a book, printed on a
 *   bookmark that stays at the top of whatever page you're on.
 *
 * NEW IDEAS IN THIS FILE:
 *   routerLink + fragment   a link to a spot on the page (#opsfloa)
 *   inject() a service      reach the shared terminal switch
 *   [attr.aria-expanded]    tells screen readers if the terminal is open
 * ===================================================================== */
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioData } from '../../data/portfolio-data';
import { TerminalLauncher } from '../../terminal/terminal-launcher';

/** One link in the bar: the text, and the id of the section it jumps to. */
interface NavLink {
  label: string;
  id: string; // must match an id="..." in home.html
}

@Component({
  selector: 'app-site-nav',
  imports: [RouterLink],
  templateUrl: './site-nav.html',
  styleUrl: './site-nav.css',
})
export class SiteNav {
  protected readonly data = inject(PortfolioData);

  // The same switch the hero and the ` key use (see terminal-launcher.ts).
  protected readonly terminal = inject(TerminalLauncher);

  protected readonly links: readonly NavLink[] = [
    { label: 'About', id: 'about' },
    { label: 'OpsFloa', id: 'opsfloa' },
    { label: 'Games', id: 'games' },
    { label: 'Experience', id: 'experience' },
    { label: 'Skills', id: 'skills' },
    { label: 'Contact', id: 'contact' },
  ];
}
