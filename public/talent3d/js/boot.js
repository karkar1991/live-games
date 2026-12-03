import { Talent3DGame } from './main.js';

const path = location.pathname;
if (/\/talent3d\/index\.html$/.test(path) || /\/talent3d\/?$/.test(path)) {
  const q = new URLSearchParams(location.search);
  window.game = new Talent3DGame({
    root: document,
    seats: +(q.get('seats') || 8),
    lite: q.get('quality') === 'low',
    demo: q.get('demo') === '1'
  });
}
