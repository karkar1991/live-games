/* ?demo=1 — one scripted show: audience, queue, votes, each gift tier, then Grand Final. */
const NAMES = ['Mia', 'Leo', 'Emma', 'Jay', 'Nina', 'Omar', 'Sue', 'Kai'];
const u = (i) => ({ id: 'talent_demo_' + i, nickname: NAMES[i] });

export class DemoDriver {
  constructor(game) {
    this.g = game;
    this.t = 0;
    this.i = 0;
    this.done = false;
    this.steps = [
      [0.4, () => { for (let k = 0; k < 6; k++) game.handleEvent({ type: 'join', user: u(k) }); }],
      [1.5, () => ['I want to audition!', 'pick me', 'hello from London', 'sing it!'].forEach((text, k) => game.handleEvent({ type: 'comment', user: u(k), comment: text }))],
      [2.6, () => game.handleEvent({ type: 'like', user: u(4), count: 40 })],
      [3.3, () => game.handleEvent({ type: 'comment', user: u(4), comment: '👍' })],
      [3.7, () => game.handleEvent({ type: 'comment', user: u(5), comment: '👎' })],
      [4.1, () => game.handleEvent({ type: 'comment', user: u(4), comment: '👍 wow' })],
      [5.0, () => game.handleEvent({ type: 'follow', user: u(0) })],
      [5.8, () => game.handleEvent({ type: 'share', user: u(1) })],
      [8.2, () => game.handleEvent({ type: 'gift', user: u(1), giftName: 'Rose', tier: 1, diamondCount: 1 })],
      [14.2, () => game.handleEvent({ type: 'gift', user: u(2), giftName: 'Doughnut', tier: 2, diamondCount: 30 })],
      [20.2, () => game.handleEvent({ type: 'gift', user: u(3), giftName: 'Fireworks', tier: 3, diamondCount: 199 })],
      [23.0, () => game.handleEvent({ type: 'gift', user: u(5), giftName: 'Fireworks', tier: 3, diamondCount: 199 })],
      [26.0, () => game.handleEvent({ type: 'gift', user: u(4), giftName: 'Lion', tier: 4, diamondCount: 1000 })],
      [30.0, () => game.launch()]
    ];
  }
  update(dt) {
    if (this.done) return;
    this.t += dt;
    while (this.i < this.steps.length && this.t >= this.steps[this.i][0]) {
      this.steps[this.i][1]();
      this.i++;
    }
    if (this.i >= this.steps.length) this.done = true;
  }
}
