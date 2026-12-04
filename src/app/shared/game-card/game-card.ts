/* =====================================================================
 * game-card.ts — one card in the game gallery.
 * ---------------------------------------------------------------------
 * GIST: Give it a game, it draws a clickable card for that game.
 *         <app-game-card [game]="someGame" />
 *
 * ANALOGY: A trading card printer.
 *   The printer is the same for every card. You feed it a different
 *   player's stats, and out comes that player's card.
 *
 * TERM: input.required<Game>()
 *   A slot the parent MUST fill, and it must hold a Game.
 *   Reading it: game() with brackets, because inputs are signals.
 * ===================================================================== */
import { Component, input } from '@angular/core';
import { Game } from '../../data/portfolio.models';

@Component({
  selector: 'app-game-card',
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
})
export class GameCard {
  readonly game = input.required<Game>();
}
