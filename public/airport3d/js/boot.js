import { Airport3DGame } from './main.js';
window.Airport3DGame = Airport3DGame;
const path = location.pathname;
if (/\/airport3d\/index\.html$/.test(path) || /\/airport3d\/?$/.test(path)) {
  const q = new URLSearchParams(location.search);
  window.game = new Airport3DGame({ root: document, seats: +(q.get('seats') || 8), lite: q.get('quality') === 'low' });
}
