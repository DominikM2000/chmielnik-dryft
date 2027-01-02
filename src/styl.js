// TRIKI W DRIFCIE: przerzutka, bączek, obrót 180, piruet, głęboki kąt, długi łuk i przejazd na styk.
// Pomoc jest jednakowa dla wszystkich (POMOC w physics.js): z kontrą auto trzyma bok, a gaz bez kontry kończy się obrotem. Bączek wychodzi przy ok. 45 stopniach. Każdy daje punkty od razu i podnosi mnożnik.
// Sam czas dociąga mnożnik do BASE, wyżej (do MAX) idzie tylko trikami. Ten sam trik w kółko daje coraz mniej, mieszanie daje więcej
const Styl = {
  BASE: 5, MAX: 10, FRESH: [1, .6, .3, .12, .05], MEM: 4, MIX: .25,
  T: { flick: ['Przerzutka', 250], donut: ['Bączek', 500], half: ['Obrót 180', 600], spin: ['Piruet', 1200], deep: ['Głęboki kąt', 400], arc: ['Długi łuk', 350], near: ['Na styk', 500] },
  L: [], n: 0, spin: false,
  // koniec driftu (zaliczony albo stracony): wszystko od nowa
  reset() { this.L = []; this.n = 0; this.last = null; this.U = this.U0 = 0; this.spin = false; this.side = 0; this.sT = this.dT = this.aT = this.cT = 0; this.turns = this.loops = this.Y = this.yT = 0; this.half = false; this.close = 0; },
  add(k, times = 1) {
    if (score.cur < 40) return 0; const rep = this.L.filter(q => q === k).length, f = this.FRESH[Math.min(rep, this.FRESH.length - 1)]; this.L = [...this.L, k].slice(-this.MEM); const mix = 1 + this.MIX * (new Set(this.L).size - 1), pts = Math.round(this.T[k][1] * times * f * mix * score.mult / 10) * 10; score.cur += pts; score.mult = Math.min(score.mult + .5 * times * f * mix, this.MAX); this.n++;
    const e = $('dt'); e.textContent = this.T[k][0] + (k === 'spin' || k === 'donut' ? ' ' + 360 * times : '') + ' +' + pts.toLocaleString('pl'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); Chal.hit(k, 1); return pts;
  },
  // co klatkę: an = kąt auta względem kierunku jazdy (−180..180), v = prędkość w m/s, yaw = o ile stopni auto obróciło się na mapie, gap = czy coś jest tuż obok, hurt = uderzenie
  step(dt, an, v, gap, hurt, yaw = 0) {
    if (hurt) { this.close = 0; this.cT = 1.5; } if (v < 3.6) { this.last = null; this.spin = false; return; } if (this.last === null) { this.last = an; this.U = this.U0 = an; }
    let d = an - this.last; d -= Math.round(d / 360) * 360; this.last = an; this.U += d; this.rate = lerp(this.rate || 0, d / dt, Math.min(1, dt * 8)); const a = Math.abs(an), sg = Math.sign(an), out = Math.abs(this.U - this.U0);
    // piruet: auto obraca się względem kierunku jazdy, więc kółka (stały kąt) to nie piruet, tylko bączek. Kolejny obrót bez przerwy to 720, 1080
    this.spin = out > 95 && Math.abs(this.rate) > 50; if (out >= 150 && !this.half) { this.half = true; this.add('half'); } else if (out < 60) this.half = false; if (out >= 330) { this.dir = Math.sign(this.U - this.U0); this.U0 += 360 * this.dir; this.turns = this.tT > 0 ? Math.min(this.turns + 1, 3) : 1; this.tT = 3; this.side = 0; this.add('spin', this.turns); } this.tT = Math.max((this.tT || 0) - dt, 0);
    if (this.tT <= 0 && !this.spin && a < 90) this.U0 = Math.round(this.U / 360) * 360; // po obrocie liczy się od nowa
    // bączek: pełne kółko w poślizgu w jedną stronę, najwyżej w 16 s (na śniegu trwa 12–14); kolejne bez przerwy to 720, 1080
    if (a > 11 && !this.spin && (!this.Y || yaw * this.Y >= 0 || Math.abs(yaw) < .05)) { this.Y += yaw; this.yT += dt; if (Math.abs(this.Y) >= 360) { if (this.yT < 16) { this.loops = Math.min(this.loops + 1, 3); this.aT = 0; this.add('donut', this.loops); } else this.loops = 0; this.Y = this.yT = 0; } } else if (a > 11 && !this.spin || a < 6) { this.Y = this.yT = this.loops = 0; }
    // przerzutka: z poślizgu w jedną stronę prosto w drugą
    const still = this.tT > 0 && this.rate * this.dir > 50; /* dokręcanie po piruecie to nie przerzutka */ this.sT += dt; if (!this.spin && !still && out < 95 && a > 20) { if (this.side && sg !== this.side && this.sT < 1.6) { this.aT = 0; this.add('flick'); } if (sg !== this.side) this.aT = 0; this.side = sg; this.sT = 0; } else if (this.sT > 1.6) this.side = 0;
    if (a > 45 && a < 100 && !this.spin) { this.dT += dt; if (this.dT >= 1 && this.dT - dt < 1) this.add('deep'); } else if (a < 38) this.dT = 0;
    if (a > 14 && a < 100 && !this.spin) { this.aT += dt; if (this.aT >= 5) { this.aT = 0; this.add('arc'); } } else if (a < 8) this.aT = 0;
    // na styk: liczy się dopiero, gdy minęło bez uderzenia
    this.cT = Math.max(this.cT - dt, 0); if (gap && !this.cT && a > 14 && v > 7) this.close = .35; else if (this.close > 0 && !gap && (this.close -= dt) <= 0) { this.close = 0; this.cT = 1.5; this.add('near'); }
  },
  // coś w odległości do ok. 0,7 m od boku auta: drzewo, słup, dom albo auto kolegi
  gap() { const c = Math.cos(me.yaw), s = Math.sin(me.yaw); for (const l of [1.5, 0, -1.5]) if (World.hit(me.x + l * c, me.z - l * s, 1.6)) return true; for (const o of others.values()) if (o.buf.length && Math.hypot(o.car.x - me.x, o.car.z - me.z) < 3.3) return true; return false; },
  tick(dt) { if (score.cur < 40) { if (this.n || this.side || this.spin) this.reset(); } this.step(dt, me.driftAngle(), me.speed, score.cur > 40 && this.gap(), me.hitForce > 1, this.yaw === undefined ? 0 : Cop.wrap(me.yaw - this.yaw) * 57.3); this.yaw = me.yaw; }
};
Styl.reset();
