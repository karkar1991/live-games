/* Standalone page (/station/index.html). The overlay mounts StationGame itself. */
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
  if (q.get('seats')) cfg.seats = Math.max(5, parseInt(q.get('seats'), 10) || 30);
  if (q.get('lite')) cfg.lite = true;
  if (q.get('admit')) cfg.admitEvery = Math.max(1, parseInt(q.get('admit'), 10) || 4);
  const game = new StationGame(cfg);
  window.stationGame = game;
  window.addEventListener('message', (m) => {
    if (m.origin !== location.origin || !m.data) return;
    const d = m.data;
    if (d.stationEvent) game.handleEvent(d.stationEvent);
    if (d.stationSettings) game.applySettings(d.stationSettings);
    if (d.stationControl === 'reset') game.reset();
    if (d.stationControl === 'launch') game.launch();
  });
})();
