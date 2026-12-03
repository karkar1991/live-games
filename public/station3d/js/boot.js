import { Station3DGame } from './main.js';

window.Station3DGame = Station3DGame;
window.dispatchEvent(new Event('station3d-ready'));

const path = location.pathname;
if (/\/station3d\/index\.html$/.test(path) || /\/station3d\/?$/.test(path)) {
  const q = new URLSearchParams(location.search);
  window.game = new Station3DGame({
    root: document,
    seats: +(q.get('crew') || 20),
    lite: q.get('quality') === 'low',
    demo: q.get('demo') === '1'
  });
}
