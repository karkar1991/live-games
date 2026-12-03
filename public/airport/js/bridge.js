/* Standalone page (/airport/index.html). The overlay mounts the same AirportGame
   class itself and does not use this file. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const stage = document.getElementById('stage');

  function fit() {
    const s = Math.min(window.innerWidth / 1080, window.innerHeight / 1920);
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = Math.max(0, (window.innerWidth - 1080 * s) / 2) + 'px';
    stage.style.top = Math.max(0, (window.innerHeight - 1920 * s) / 2) + 'px';
  }
  window.addEventListener('resize', fit);
  fit();

  if (q.get('debug')) stage.classList.add('debug');
  const cfg = {};
  if (q.get('seats')) cfg.seats = Math.max(5, parseInt(q.get('seats'), 10) || 50);
  if (q.get('lang') === 'en' || q.get('lang') === 'mm') cfg.lang = q.get('lang');
  if (q.get('lite')) cfg.lite = true;
  if (q.get('admit')) cfg.admitEvery = Math.max(1, parseInt(q.get('admit'), 10) || 4);
  const game = new AirportGame(cfg);
  window.game = game;

  window.addEventListener('message', (m) => {
    if (m.origin !== location.origin || !m.data) return;
    const d = m.data;
    if (d.airportEvent) game.handleEvent(d.airportEvent);
    if (d.airportSettings) game.applySettings(d.airportSettings);
    if (d.airportControl === 'reset') game.reset();
    if (d.airportControl === 'launch') game.launch();
  });
})();
