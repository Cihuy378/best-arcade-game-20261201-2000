// Boot: wire the canvas to the game and honour screenshot scene requests.
import { createGame } from './game.js';

const canvas = document.getElementById('game');
const game = createGame(canvas);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || '7');
  game.setupShot(shot, Number.isFinite(seed) ? seed : 7);
}
window.__emberGame = game;
game.start();
