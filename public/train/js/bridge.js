/* Standalone page (/train/index.html). The overlay mounts TrainGame itself. */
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

  const cfg = { lang: 'en' };
  if (q.get('seats')) cfg.seats = Math.max(5, parseInt(q.get('seats'), 10) || 30);
  if (q.get('lite')) cfg.lite = true;
  if (q.get('admit')) cfg.admitEvery = Math.max(1, parseInt(q.get('admit'), 10) || 4);
  const game = new TrainGame(cfg);
  window.trainGame = game;

  window.addEventListener('message', (m) => {
    if (m.origin !== location.origin || !m.data) return;
    const d = m.data;
    if (d.trainEvent) game.handleEvent(d.trainEvent);
    if (d.trainSettings) game.applySettings(d.trainSettings);
    if (d.trainControl === 'reset') game.reset();
    if (d.trainControl === 'launch') game.launch();
  });
})();
