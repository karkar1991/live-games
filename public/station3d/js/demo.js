// ?demo=1 simulator: scripted fake viewers for one full mission + start of the next,
// then endless random traffic.
import { rng, pick, rand } from './util.js';

const NAMES = ['luna_star', 'MaxPower', 'sakura.chan', 'DiegoGamer', 'emma_w', 'Kenji88', 'ZaraSky', 'noah.rocks', 'priya_k', 'OliverTwist',
  'MiaMoon', 'lucas_br', 'AvaNova', 'ethan.exe', 'Chloe_xo', 'yuki_snow', 'Liam_O', 'sofia.art', 'Arjun_live', 'NinaCosmo',
  'Tom_H', 'ellie.b', 'mateo10', 'hana_k', 'JackFrost', 'Isabella.r', 'Omar_99', 'LeoMarsh', 'Amara_sun', 'felix.fx'];
const COMMENTS = ['hi!!', 'let me in 🚀', 'to the moon!', 'first time here', 'hello from Brazil', 'so cool', 'I want to fly', 'go go go', 'wow 3D!', 'me me me'];
const u = (i) => ({ id: 'u' + i, nickname: NAMES[i % NAMES.length] });

export class DemoDriver {
  constructor(game) {
    this.g = game; this.events = []; this.t = 0; this.random = false; this.mi = 0;
    game.on('mission', (n) => this.schedule(n));
    this.schedule(game.mission);
  }
  at(t, ev) { this.events.push({ at: this.t + t, ev }); }
  schedule(n) {
    if (n === 1) {
      const joinT = (k) => 0.8 + k * 1.15;
      for (let k = 0; k < 20; k++) {
        if (k === 13) continue; // ZaraSky joins via her gift
        this.at(joinT(k), { type: 'comment', user: u(k), comment: pick(COMMENTS) });
      }
      const likes = [[2.4, 4, 12], [4.2, 9, 25], [7.6, 14, 30], [11.2, 1, 40], [14.4, 7, 45], [18.6, 18, 60], [22.4, 3, 50], [25.5, 10, 35]];
      likes.forEach(([t, i, c]) => this.at(t, { type: 'like', user: u(i), count: c }));
      this.at(3.4, { type: 'follow', user: u(4) });
      this.at(6.0, { type: 'gift', user: u(2), giftName: 'Rose', count: 5 });
      this.at(10.0, { type: 'gift', user: u(3), giftName: 'Hand Hearts', count: 1 });
      this.at(13.0, { type: 'follow', user: u(21) });
      this.at(15.4, { type: 'gift', user: u(6), giftName: 'Galaxy', count: 1 });
      this.at(20.6, { type: 'gift', user: u(20), giftName: 'Universe', count: 1 });
      this.at(23.4, { type: 'follow', user: u(9) });
    } else if (n === 2) {
      const ids = [22, 23, 0, 24, 25, 26, 5, 27];
      ids.forEach((id, k) => this.at(0.9 + k * 1.1, { type: 'comment', user: u(id), comment: pick(COMMENTS) }));
      this.at(2.2, { type: 'follow', user: u(28) });
      this.at(3.6, { type: 'like', user: u(22), count: 30 });
      this.at(5.6, { type: 'gift', user: u(23), giftName: 'Rose', count: 3 });
      this.at(9.5, () => { this.random = true; });
    } else this.random = true;
  }
  update(dt) {
    this.t += dt;
    const due = this.events.filter((e) => e.at <= this.t); this.events = this.events.filter((e) => e.at > this.t);
    for (const e of due) typeof e.ev === 'function' ? e.ev() : this.g.handleEvent(e.ev);
    if (this.random && this.g.phase === 'boarding') {
      const r = rng();
      if (r < dt * 0.9) this.g.handleEvent({ type: 'comment', user: u(30 + Math.floor(rng() * 400)), comment: pick(COMMENTS) });
      else if (r < dt * 1.6) this.g.handleEvent({ type: 'like', user: u(Math.floor(rng() * 30)), count: 5 + Math.floor(rng() * 30) });
      else if (r < dt * 1.7) this.g.handleEvent({ type: 'gift', user: u(Math.floor(rng() * 30)), giftName: pick(['Rose', 'Hand Hearts', 'Galaxy', 'Universe']), count: 1 });
      else if (r < dt * 1.8) this.g.handleEvent({ type: 'follow', user: u(Math.floor(rng() * 200)) });
    }
  }
}
