import { Train3DGame } from './main.js';
window.Train3DGame = Train3DGame;
const path = location.pathname;
if (/\/train3d\/index\.html$/.test(path) || /\/train3d\/?$/.test(path)) {
  const q = new URLSearchParams(location.search);
  window.game = new Train3DGame({ root: document, seats: +(q.get('seats') || 8), lite: q.get('quality') === 'low' });
}
