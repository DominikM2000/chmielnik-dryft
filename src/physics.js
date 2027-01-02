// DANE AUT + SILNIKÓW + FIZYKA (4 koła, poślizg wzdłużny i boczny, sprzęgło, dyfer)
// PRÓBNE, wyłączone w grze: zajechanie silnika na odcinie. Włącza je dopisek ?piec w adresie
const PIEC = true; // przegrzewanie silnika od dlugiej jazdy na odcinie
const ENGINES = {
  n54: { name: '3.0 turbo R6 (335i, wirus)', short: '335i', cyl: 6, idle: 750, red: 7000, tq: [[800, 230], [1400, 400], [2500, 480], [4500, 480], [5800, 420], [7000, 330]], turbo: 1, spool: 3.2, I: .17, hp: 380, pops: 1, snd: { bank: 0, f: [[95, 1.1, 5], [215, .9, 5], [460, .55, 4], [980, .3, 3]], pipe: .0125, g: .5, noise: .22, drive: 1.5, width: 1, uneven: .1 } },
  s54: { name: '3.2 R6 (M3 S54)', short: 'S54', cyl: 6, idle: 900, red: 8000, tq: [[900, 200], [2500, 300], [4000, 345], [4900, 365], [6500, 345], [8000, 290]], turbo: 0, I: .13, hp: 343, pops: .5, snd: { bank: 0, f: [[130, .7, 5], [330, .9, 6], [780, 1, 6], [1650, .75, 5], [2900, .35, 5]], pipe: .0085, g: .55, noise: .3, drive: 2.3, width: .72, uneven: .16 } },
  m52: { name: '2.8 R6 przelot (M52B28)', short: 'M52', cyl: 6, idle: 750, red: 6600, tq: [[800, 180], [2000, 245], [3500, 285], [4500, 280], [5500, 250], [6600, 195]], turbo: 0, I: .16, hp: 193, pops: .6, snd: { bank: 0, f: [[105, 1, 5], [260, 1, 6], [560, .7, 5], [1250, .4, 4]], pipe: .0105, g: .55, noise: .34, drive: 2.1, width: .9, uneven: .2 } },
  jz: { name: '3.0 single turbo (2JZ swap)', short: '2JZ', cyl: 6, idle: 850, red: 7800, tq: [[900, 200], [2500, 300], [3600, 560], [4800, 700], [6300, 680], [7800, 520]], turbo: 1.5, spool: 1.7, I: .17, hp: 600, pops: 1.2, snd: { bank: 0, f: [[80, 1.2, 5], [180, 1, 5], [410, .8, 6], [870, .5, 4], [1700, .25, 4]], pipe: .014, g: .55, noise: .26, drive: 2, width: .95, uneven: .08 } },
  ls: { name: '6.2 V8 (LS3 swap)', short: 'V8', cyl: 8, idle: 780, red: 6900, tq: [[800, 380], [2000, 470], [3500, 550], [4600, 575], [5900, 530], [6900, 430]], turbo: 0, I: .2, hp: 436, pops: .7, snd: { bank: 1, f: [[72, 1.3, 5], [150, 1.1, 5], [330, .7, 5], [720, .4, 4]], pipe: .0135, g: .5, noise: .25, drive: 1.9, width: 1.15, uneven: .1 } },
  s85: { name: '5.0 V10 (M5 S85 swap)', short: 'V10', cyl: 10, idle: 900, red: 8250, tq: [[900, 280], [2500, 400], [4500, 490], [6100, 520], [7500, 480], [8250, 420]], turbo: 0, I: .15, hp: 507, pops: .5, snd: { bank: 2, f: [[140, .7, 5], [390, 1, 6], [900, .9, 6], [1900, .55, 5]], pipe: .008, g: .5, noise: .22, drive: 1.9, width: .75, uneven: .12 } },
  // own: tylko w jednym aucie, nie do przełożenia
  s58: { name: '3.0 biturbo R6 (S58)', short: 'S58', own: 1, cyl: 6, idle: 800, red: 7200, tq: [[800, 260], [1700, 470], [2750, 650], [5500, 650], [6250, 573], [7200, 455]], turbo: 1.1, spool: 4.2, I: .15, hp: 510, pops: 1.3, snd: { bank: 0, f: [[105, 1.1, 5], [245, 1, 5], [560, .8, 5], [1250, .5, 4], [2400, .25, 4]], pipe: .0108, g: .55, noise: .26, drive: 2.1, width: .9, uneven: .14 } },
  m57: { name: '3.0 diesel, wirus (330d M57)', short: '30d', cyl: 6, idle: 700, red: 4900, tq: [[700, 220], [1400, 480], [2000, 620], [3000, 600], [4000, 470], [4900, 280]], turbo: 1.2, spool: 2.6, I: .24, hp: 270, pops: 0, diesel: 1, snd: { bank: 0, f: [[70, 1.1, 5], [160, .8, 5], [900, .5, 4], [2300, .55, 5]], pipe: .012, g: .35, noise: .55, drive: 1.7, width: .55, uneven: .14 } },
  // małe silniki aut na start: seryjne, bez wirusa, napęd na przód. like: dźwięk liczony raz i wspólny
  g10: { name: '1.0 16V (CG10)', short: '1.0', small: 1, cyl: 4, idle: 850, red: 6400, tq: [[850, 52], [2000, 68], [4000, 79], [5200, 74], [6400, 56]], turbo: 0, I: .09, hp: 55, pops: 0, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  g13: { name: '1.3 16V (CG13)', short: '1.3', small: 1, like: 'g10', cyl: 4, idle: 850, red: 6600, tq: [[850, 72], [2000, 92], [4000, 103], [5600, 94], [6600, 74]], turbo: 0, I: .1, hp: 75, pops: 0, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  sr20: { name: '2.0 16V (SR20)', short: '2.0', small: 1, like: 'g10', cyl: 4, idle: 850, red: 7200, tq: [[850, 120], [2500, 160], [4800, 178], [6200, 162], [7200, 130]], turbo: 0, I: .12, hp: 143, pops: .3, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  x16: { name: '1.6 8V (X16SZR)', short: '1.6', small: 1, like: 'g10', cyl: 4, idle: 850, red: 6000, tq: [[850, 95], [1800, 120], [2800, 128], [4500, 116], [6000, 80]], turbo: 0, I: .12, hp: 75, pops: 0, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  x20: { name: '2.0 16V (X20XEV)', short: '2.0', small: 1, like: 'g10', cyl: 4, idle: 850, red: 6500, tq: [[850, 130], [2200, 170], [3600, 188], [5400, 172], [6500, 130]], turbo: 0, I: .13, hp: 136, pops: .2, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  let: { name: '2.0 turbo (Z20LET)', short: 'OPC', small: 1, like: 'g10', cyl: 4, idle: 850, red: 6500, tq: [[850, 120], [1900, 250], [5300, 252], [6500, 190]], turbo: .8, spool: 3.4, I: .13, hp: 192, pops: .6, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  a16: { name: '1.6 8V (AKL)', short: '1.6', small: 1, like: 'g10', cyl: 4, idle: 850, red: 6100, tq: [[850, 105], [2000, 132], [3800, 145], [5600, 126], [6100, 100]], turbo: 0, I: .12, hp: 101, pops: 0, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } },
  tdi: { name: '1.9 TDI (AHF)', short: 'TDI', small: 1, cyl: 4, idle: 830, red: 4700, tq: [[830, 120], [1900, 235], [2800, 220], [4100, 182], [4700, 110]], turbo: .8, spool: 3, I: .2, hp: 110, pops: 0, diesel: 1, snd: { bank: 0, f: [[85, 1, 5], [190, .8, 5], [1000, .6, 4], [2500, .6, 5]], pipe: .011, g: .32, noise: .62, drive: 1.6, width: .5, uneven: .2 } },
  agu: { name: '1.8 turbo 20V (AGU)', short: '1.8T', small: 1, like: 'g10', cyl: 4, idle: 850, red: 6700, tq: [[850, 120], [1750, 210], [4600, 212], [5700, 188], [6700, 140]], turbo: .8, spool: 3.4, I: .13, hp: 150, pops: .5, snd: { bank: 0, f: [[120, .9, 5], [290, 1, 6], [640, .8, 5], [1500, .5, 4]], pipe: .0098, g: .5, noise: .4, drive: 1.7, width: .7, uneven: .24 } }
};
// duże po wirusie: +22% momentu i mocy, żwawsze wkręcanie i szybsza turbina
for (const k in ENGINES) { const e = ENGINES[k]; if (e.small) continue; e.hp = Math.round(e.hp * 1.22 / 5) * 5; e.tq = e.tq.map(([a, b]) => [a, Math.round(b * 1.22)]); e.I *= .82; if (e.spool) e.spool *= 1.7; }
const CARS = {
  e36: { name: 'E36 coupe', gen: 'Seria 3, 1992–1999', mass: 1330, wb: 2.69, tr: 1.53, front: .78, rear: .97, w: .87, wf: .50, eng: 'm52' },
  e46: { name: 'E46 M3', gen: 'Seria 3, 2000–2006', mass: 1495, wb: 2.731, tr: 1.46, front: .78, rear: .98, w: .89, wf: .505, eng: 's54' },
  f34: { name: '335i GT (F34)', gen: 'Seria 3, 2013–2020', mass: 1690, wb: 2.92, tr: 1.54, front: .80, rear: 1.10, w: .92, wf: .50, eng: 'n54' },
  micra: { name: 'Nissan Micra', gen: 'K11, 1992–2002', mass: 1010, wb: 2.36, tr: 1.35, front: .72, rear: .64, w: .79, wf: .51, fwd: 1, bad: { g: .86, st: .62, br: .7, k: .62 }, paint: 'titan', eng: 'g10' },
  polo: { name: 'VW Polo', gen: '6N, 1994–1999', mass: 1060, wb: 2.407, tr: 1.40, front: .76, rear: .55, w: .828, wf: .51, eng: 'm57' },
  astra: { name: 'Opel Astra G kombi', gen: 'Astra G, 1998–2004', mass: 1190, wb: 2.606, tr: 1.47, front: .86, rear: .82, w: .855, wf: .51, fwd: 1, bad: { g: .84, st: .52, br: .74, k: .5 }, paint: 'red', eng: 'x16' },
  a3: { name: 'Audi A3 8L', gen: '8L, 1996–2003', mass: 1160, wb: 2.513, tr: 1.50, front: .87, rear: .77, w: .868, wf: .51, fwd: 1, bad: { g: .9, st: .66, br: .8, k: .72 }, paint: 'green', eng: 'a16' },
  // pro: własne prowadzenie. g = przyczepność, k = twardość zawieszenia, h = wysokość środka masy, i = opór przed obrotem (cięższe wolniej się przerzuca), br = hamulce
  g80: { name: 'M3 G80', gen: 'Seria 3, od 2020', mass: 1750, wb: 2.857, tr: 1.62, front: .84, rear: 1.09, w: .95, wf: .50, pro: { g: 1.2, k: 1.1, h: .54, i: 1.2, br: 1.2 }, eng: 's58' }
};
// bad: auto na start z małym silnikiem: napęd na przód, przyczepność, tempo kierownicy, hamulce i twardość zawieszenia jako część normalnych.
// Duży silnik to swap razem z napędem na tył i zawieszeniem, więc wtedy bad nie działa
const DIFFS = { weld: 'Zaspawany', lsd: 'Szpera 40%', open: 'Seryjny otwarty' };
const TYRES = { bald: { n: 'Łyse zimówki', g: .84 }, win: { n: 'Zimówki', g: 1 }, stud: { n: 'Kolce', g: 1.35 } };
const SURF = { snow: { n: 'Ubity śnieg', mu: .64, c: 0 }, ice: { n: 'Lód', mu: .32, c: 1 }, wet: { n: 'Mokry asfalt', mu: .95, c: 2 } };
const GEARS = { '-1': -3.7, 0: 0, 1: 4.21, 2: 2.49, 3: 1.66, 4: 1.24, 5: 1.0, 6: .83 };

// ślizg przednionapędówek: g = ile przyczepności traci tył, t = ile sekund po puszczeniu ręcznego, y = jak mocno gaz podtrzymuje kąt, a = od jakiego kąta (rad) działa bez ręcznego
const FWD = { g: .5, t: 2.2, y: 16, a: .45 };
// POMOC jednakowa dla wszystkich (bez wyboru w menu): help = pilnowanie gazu i hamowanie obrotu, assist = samoprostowanie kierownicy w poślizgu, ob = siła hamowania obrotu powyżej 26 stopni.
// Gaz w podłodze bez kontry ma obrócić auto, a z kontrą bok ma się utrzymać
const POMOC = { help: .5, assist: .6, ob: 4 };
const TR = .315, DT = 1 / 240, G0 = c => c.gear !== 0;
class Car {
  constructor(cfg) { this.cfg = cfg; this.x = 0; this.z = 0; this.yaw = 0; this.vx = this.vz = this.r = 0; this.w = [0, 0, 0, 0]; this.we = 80; this.gear = 1; this.clutch = 1; this.boost = 0; this.ax = this.ay = 0; this.steer = 0; this.thr = 0; this.cut = 0; this.shiftT = 0; this.revHold = 0; this.y = 0; this.vy = 0; this.pitch = this.roll = 0; this.vp = this.vr = 0; this.slip = [0, 0, 0, 0]; this.sinfo = [{}, {}, {}, {}]; this.wy = [0, 0, 0, 0]; this.N = [0, 0, 0, 0]; this.acc = 0; this.hitForce = 0; this.angF = 0; this.hbk = 0; this.brk = 0; this.upT = 0; this.temp = 82; this.dead = false; this.limp = false; this.limHits = 0; this.comp = [0, 0, 0, 0]; this.wyS = null; this.absF = [1, 1, 1, 1]; this.FX = this.FZ = 0; this.ext = null; this.hp = 100; this.pull = 0; this.rad = 0; this.wreck = false; this.setup(); }
  setup() {
    const c = this.spec = CARS[this.cfg.car], e = this.eng = ENGINES[this.cfg.eng]; this.m = c.mass; const bad = this.bad = c.fwd && e.small ? c.bad : null, wf = bad ? .62 : c.wf; this.fwd = !!bad; this.a = c.wb * (1 - wf); this.b = c.wb * wf; this.Iz = this.m * 1.6; this.hcg = .52; this.Ip = this.m * 1.35; this.Ir = this.m * .36; this.N0 = [this.m * 9.81 * this.b / c.wb / 2, this.m * 9.81 * this.a / c.wb / 2]; this.kS = [31000, 29000]; this.cS = [2700, 2600]; this.arb = [9000, 4500]; if (bad) { this.hcg = .58; for (const q of [this.kS, this.arb]) for (const i of [0, 1]) q[i] *= bad.k; for (const i of [0, 1]) this.cS[i] *= bad.k * .8; } const pro = this.pro = c.pro; if (pro) { this.hcg = pro.h; this.Iz *= pro.i; for (const q of [this.kS, this.cS, this.arb]) for (const i of [0, 1]) q[i] *= pro.k; }
    this.final = e.small ? e.diesel ? 3.0 : 3.9 : e.diesel ? 2.35 : e.red > 7500 ? 3.62 : 3.23; const x0 = c.wb / 2, t = c.tr / 2;
    // środek masy przesunięty względem środka rozstawu osi pomijamy w kolizjach, liczymy w siłach
    this.wp = [[this.a, -t], [this.a, t], [-this.b, -t], [-this.b, t]]; this.cgx = x0 - this.a;
  }
  torqueAt(rpm) { const q = this.eng.tq; if (rpm <= q[0][0]) return q[0][1] * clamp(rpm / q[0][0], .5, 1); for (let i = 1; i < q.length; i++) if (rpm < q[i][0]) return lerp(q[i - 1][1], q[i][1], (rpm - q[i - 1][0]) / (q[i][0] - q[i - 1][0])); return q[q.length - 1][1] * .8; }
  get rpm() { return this.we * 9.5493; }
  get speed() { return Math.hypot(this.vx, this.vz); }
  local() { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return { u: this.vx * c - this.vz * s, w: this.vx * s + this.vz * c }; }
  shift(d) { const g = clamp(this.gear + d, -1, 6); if (g < 0 && this.vx * Math.cos(this.yaw) - this.vz * Math.sin(this.yaw) > 3) return; if (g !== this.gear && this.shiftT <= 0) { this.gear = g; this.shiftT = .16; this.shifted = 1; } }
  place(x, z, yaw) { this.x = x; this.z = z; this.cx = this.cz = undefined; this.yaw = yaw; this.vx = this.vz = this.r = 0; this.w.fill(0); this.gear = 1; this.y = World.ground(x, z); this.vy = this.vp = this.vr = this.pitch = this.roll = 0; this.wyS = null; this.we = 90; this.dead = this.wreck; this.tum = null; this.flipped = false; this.airT = 0; }

  update(dt, inp, env) {
    if (this.tum) { this.tumble(dt, inp); this.heat(dt); this.collide(); return; } this.canRoll = inp.roll !== false;
    // wejście: thr, brk, hb, clutch, steer(-1..1), assist
    const L = this.local(), sp = this.speed; const bad = this.bad, maxA = (bad ? 36 : this.cfg.angle || 52) * Math.PI / 180;
    // samoprostowanie kół (kąt wyprzedzenia sworznia) — kierownica sama ucieka w kontrę
    let caster = 0; if (L.u > 2.2) caster = Math.atan2(-(L.w - this.r * this.a), L.u) * sstep(2.2, 7, L.u) * inp.assist;
    const lim = lerp(1, inp.analog ? .8 : .42, sstep(4, 26, sp)); const tgt = clamp(caster + this.pull * this.wear * .16 + inp.steer * maxA * lim * (inp.analog ? 1 : .85), -maxA, maxA);
    const rate = (inp.analog ? 9 : 5.2) * (bad ? bad.st : 1) * dt; this.steer += clamp(tgt - this.steer, -rate, rate);
    this.auto = inp.auto; let thr = inp.thr, brk = inp.brk;
    if (inp.auto) {
      if (this.gear === -1) { const t = thr; thr = brk; brk = t; if (inp.thr > .1 && L.u > -1) { this.gear = 1; this.shiftT = .15; } }
      else if (inp.brk > .1 && L.u < .6 && sp < 1.5 && inp.thr < .1) { this.revHold += dt; if (this.revHold > .18) { this.gear = -1; this.shiftT = .15; this.revHold = 0; } } else this.revHold = 0;
      if (this.gear > 0 && this.shiftT <= 0) {
        const red = this.eng.red; const sl = sp > 3.5 && Math.abs(L.w) > Math.abs(L.u) * .2, hold = inp.clutch > .1 || inp.hb > .1 || (this.kick || 0) > .9; if (hold) this.upT = 0; else if (this.rpm > red * (this.pro ? .925 : .965) /* przy tym momencie odcięcie od razu zbija obroty i bieg by nie wszedł */ && thr > .5 && this.gear < (sl ? 4 : 6)) { this.upT += dt; if (this.upT > (sl ? .75 : sp > 9 ? .16 : .32)) { this.shift(1); this.upT = 0; } } else this.upT = Math.max(0, this.upT - dt * .6);
        if (this.gear > 1) { const lower = Math.max(Math.abs(L.u), sp * .8) / TR * GEARS[this.gear - 1] * this.final * 9.55; if (!hold && (this.rpm < red * (sl && thr > .6 ? .52 : .42)) && lower < red * .72) this.shift(-1); }
      }
    }
    if (this.gear === 0) this.shiftT = Math.max(this.shiftT, 0);
    this.shiftT -= dt; this.thr += clamp(thr - this.thr, -dt * 12, dt * 9); this.brk = brk; this.hbk = inp.hb;
    const mu0 = env.mu * (bad ? bad.g : this.pro ? this.pro.g : 1) * (this.mod ? this.mod.mu : 1) * TYRES[this.cfg.tyre].g * (env.mu > .7 && this.cfg.tyre === 'stud' ? .62 : 1);
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    this.mus = this.wp.map(([px, pz], i) => {
      const lx = px + this.cgx, wx = this.x + lx * c + pz * s, wz = this.z - lx * s + pz * c, o = World.info(wx, wz, this.sinfo[i]); o.x = wx; o.z = wz; this.wy[i] = World.ground(wx, wz, {});
      let m = mu0; if (o.d > .1) m = Math.min(m, .52); else if (env.mu < .7) m *= .93 + .2 * vnoise(wx * .35, wz * .35) + (o.dRoad < 0 && o.hw > 3.33 && Math.abs(Math.abs(Math.abs(o.lat) - o.hw * .5) - .74) < .28 ? .10 : 0);
      return m;
    });
    const e = 1.2, gx = (World.ground(this.x + e, this.z) - World.ground(this.x - e, this.z)) / (2 * e), gz = (World.ground(this.x, this.z + e) - World.ground(this.x, this.z - e)) / (2 * e); this.gx = clamp(gx, -.6, .6); this.gz = clamp(gz, -.6, .6);
    this.acc = Math.min(this.acc + dt, .1); this.hitForce = 0; while (this.acc >= DT) { this.acc -= DT; this.step(DT, inp, env); if (this.tum) { this.acc = 0; break; } }
    this.heat(dt); this.collide();
  }
  step(dt, inp, env) {
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), u = this.vx * c - this.vz * s, w = this.vx * s + this.vz * c, L = this.a + this.b, g = 9.81, e = this.eng, fwd = this.fwd, D0 = fwd ? 0 : 2, D1 = D0 + 1, wd = (this.w[D0] + this.w[D1]) / 2;
    // silnik
    const rpm = this.rpm; if (rpm > e.red) { if (this.cut <= 0) this.limHits++; this.cut = .055; } this.cut -= dt; let thr = this.cut > 0 || this.shiftT > 0 || this.dead ? 0 : this.thr; const H = inp.help || 0, HF = Math.min(1, H / POMOC.help) /* ślizg przednionapędówek zostaje w pełnej sile */, bt = Math.atan2(w, Math.max(Math.abs(u), 2)); if (inp.hb > .3 || inp.clutch > .3) this.kick = fwd ? FWD.t : 1.6; else this.kick = Math.max(0, (this.kick || 0) - dt); if (H && G0(this)) { const want = Math.max(sstep(.12, .35, Math.abs(bt)), this.kick > 0 ? 1 : 0, u < 7 ? sstep(.6, 1, Math.abs(inp.steer)) : 0), al = lerp(2.2 + Math.abs(u) * .1, 8.6, want), sl = Math.abs(wd * TR) - Math.abs(u); thr *= lerp(1, clamp(1 - (sl - al) / 4, .15, 1), H); } if (this.limp) thr = rpm > 3200 ? 0 : thr * .5; if (this.hp < 85) { const q = this.wear; thr *= 1 - .85 * q; if (this.hp < 50) { if (this.mis > 0) { this.mis -= dt; thr = 0; } else if (Math.random() < dt * (50 - this.hp) * .16) this.mis = .05 + Math.random() * .12; } }
    if (e.turbo) { const tg = thr * sstep(1300, 3200, rpm); this.boost += (tg - this.boost) * dt * (tg > this.boost ? e.spool : 7); }
    const bf = e.turbo ? .5 + .5 * this.boost : 1; let Te = this.torqueAt(rpm) * (this.mod ? this.mod.tq : 1) * bf * thr - (14 + rpm * .0075) * (1 - thr * .7); if (this.dead) Te = -40 - rpm * .02; else if (rpm < e.idle) Te += Math.min((e.idle - rpm) * .6, inp.autoCl || this.auto ? 400 : 75); 
    // sprzęgło + skrzynia
    const G = GEARS[this.gear] * this.final; let cl = this.shiftT > 0 || this.gear === 0 ? 0 : 1 - Math.max(inp.clutch, inp.autoCl ? clamp(this.hbk * 2.5, 0, 1) : 0); if (cl && (this.auto || inp.autoCl)) { const gr = Math.abs(wd * G) * 9.55; if (gr < 1300) cl *= clamp((rpm - e.idle * .97) / (e.small ? 3500 : 1100), 0, 1) * .8; } this.clutch = cl;
    let Tc = 0; const weld = !fwd && this.cfg.diff === 'weld', Iw = 1.15;
    if (G) { const wr = wd * G, k = 1 / (dt * (1 / e.I + G * G / (2 * Iw + 1))), mx = (e.tq.reduce((a, b) => Math.max(a, b[1]), 0) * 1.7 + 150) * cl; Tc = clamp((this.we - wr) * k, -mx, mx); }
    this.we = Math.max(this.we + (Te - Tc) / e.I * dt, 0); if (!this.dead && !this.auto && !inp.autoCl && this.we < 22) { this.dead = true; this.stalled = true; } if (rpm > e.red + 500) this.we = Math.min(this.we, (e.red + 500) / 9.55);
    const Tw = Tc * G * .92;
    // zawieszenie: 4 sprężyny + amortyzatory + stabilizatory. Masa "siada" na oś z opóźnieniem jak w prawdziwym aucie
    const wy = this.wy; if (!this.wyS) { this.wyS = wy.slice(); const q = this.wp, bx = q[0][0] - q[2][0], bz = q[1][1] - q[0][1]; this.pitch = clamp((wy[0] + wy[1] - wy[2] - wy[3]) / 2 / bx, -.5, .5); this.roll = clamp(-(wy[1] + wy[3] - wy[0] - wy[2]) / 2 / bz, -.5, .5); this.y = (wy[0] + wy[1] + wy[2] + wy[3]) / 4 - (q[0][0] + q[2][0]) / 2 * this.pitch; } const F = this._F || (this._F = [0, 0, 0, 0]);
    for (let i = 0; i < 4; i++) { const [px, pz] = this.wp[i], ax = i >> 1, old = this.wyS[i]; this.wyS[i] += (wy[i] - old) * Math.min(1, dt * 45); const cp = this.wyS[i] - (this.y + px * this.pitch - pz * this.roll), cv = (this.wyS[i] - old) / dt - (this.vy + px * this.vp - pz * this.vr); this.comp[i] = cp; const bump = cp > .075 ? (cp - .075) * 160000 : 0; F[i] = this.N0[ax] + this.kS[ax] * cp + this.cS[ax] * clamp(cv, -1.5, 1.5) + bump; }
    for (const ax of [0, 1]) { const q = this.arb[ax] * (this.comp[ax * 2] - this.comp[ax * 2 + 1]); F[ax * 2] += q; F[ax * 2 + 1] -= q; }
    let SF = 0, SP = 0, SR = 0; for (let i = 0; i < 4; i++) { F[i] = clamp(F[i], 0, 26000); SF += F[i]; SP += F[i] * this.wp[i][0]; SR -= F[i] * this.wp[i][1]; }
    this.vy += (SF / this.m - g) * dt; this.y += this.vy * dt; this.vp += (SP + this.FX * this.hcg) / this.Ip * dt; this.pitch += this.vp * dt; this.vr += (SR - this.FZ * this.hcg) / this.Ir * dt; this.roll += this.vr * dt; this.pitch = clamp(this.pitch, -.6, .6); this.roll = clamp(this.roll, -.6, .6);
    { const S = this.wyS, q = this.wp, gr = -(S[1] + S[3] - S[0] - S[2]) / 2 / (q[1][1] - q[0][1]); this.airT = SF < 60 ? (this.airT || 0) + dt : 0; this.cf = Math.min(1, SF / (this.m * g)); if (this.canRoll && (Math.abs(this.roll - gr) > .46 || this.airT > .3)) { this.startTumble(); return; } }
    let FX = 0, FZ = 0, MZ = 0; const bk = (this.mod ? this.mod.brk : 1) * (this.bad ? this.bad.br : this.pro ? this.pro.br : 1), brkF = this.brk * 3000 * bk, brkR0 = this.brk * 1300 * bk;
    // przedni napęd: po ręcznym albo strzale ze sprzęgła tylne koła trzymają słabiej, dopóki auto jedzie bokiem na gazie. Hamulec, puszczony gaz i kontra kończą ślizg
    if (fwd) { if (this.kick > 0 && this.brk < .3 && this.thr > .3 && u > 4 && Math.abs(bt) > .15) this.kick = Math.max(this.kick, .8); const q = this.brk > .3 || u < 2 ? 0 : Math.max(sstep(FWD.a, FWD.a + .14, Math.abs(bt)), this.kick > 0 ? 1 : 0); this.sl = (this.sl || 0) + (q - (this.sl || 0)) * Math.min(1, dt * (q > (this.sl || 0) ? 10 : 3)); }
    const vden = [], fx = [], fk = [];
    for (let i = 0; i < 4; i++) {
      const [px, pz] = this.wp[i], front = i < 2; const N = Math.max(F[i], 20); this.N[i] = N;
      const d = front ? this.steer : 0, cd = Math.cos(d), sd = Math.sin(d), vl = u + this.r * pz, vr = w - this.r * px, vx = vl * cd - vr * sd, vy = vl * sd + vr * cd;
      const den = Math.max(Math.abs(vx), 2.6), R = this.w[i] * TR, sx = (R - vx) / den, sy = -vy / Math.max(Math.abs(vx), Math.abs(R) * .6, 2.6); const sxp = .13, syp = .17, S = Math.hypot(sx / sxp, sy / syp), mu = this.mus[i] * clamp(1.07 - .07 * N / this.N0[i >> 1], .8, 1.07) * (fwd && !front ? 1 - FWD.g * (.4 + .6 * HF) * this.sl : 1);
      // krzywa opony: szczyt przy S=1, potem łagodny spadek (na śniegu prawie brak)
      const drop = mu > .6 ? .74 : .86, f = S < 1 ? S * (2 - S) : drop + (1 - drop) / (1 + (S - 1) * .55), Ft = mu * N * f, q = S > 1e-5 ? Ft / S : 0;
      let Fx = q * sx / sxp, Fy = q * sy / syp; this.slip[i] = Math.hypot(R - vx, vy) * (S > .7 ? 1 : S / .7 * .5);
      if (inp.abs && this.brk > .05) { const lock = sx < -.16 && Math.abs(vx) > 1.5; this.absF[i] = clamp(this.absF[i] + (lock ? -dt * 22 : dt * 7), .08, 1); if (lock && front) this.absOn = .2; } else this.absF[i] = 1;
      const kx = fwd ? 1 : !front && this.brk < .05 && this.hbk < .1 && Fx * Tw > 0 ? 1 + (env.mu > .7 ? .15 : .38 + .5 * clamp((e.hp - 230) / 450, 0, 1)) * (1 - sstep(.12, .4, Math.abs(bt))) : 1; Fx *= kx; // napęd wgryza się w śnieg: moc idzie w przód, trzymanie boczne bez zmian
      fx[i] = Fx; fk[i] = kx * (q / sxp) * TR * TR / den;
      const o = this.sinfo[i]; let rr = .013 * N; const on = F[i] > 50; if (o.d > .1 && on) rr += 170 + 13 * Math.min(o.d, 2) * Math.abs(vl); const dig = this.canRoll && on && o.d > .5 ? sstep(7.5, 11, Math.abs(vr)) * 1.3 * N : 0; const rf = -clamp(vl * 400, -rr, rr); 
      const lx = Fx * cd + Fy * sd + rf, lz = -Fx * sd + Fy * cd - (o.d > .1 && on ? clamp(vr * 160, -1800, 1800) + Math.sign(vr) * dig : 0);
      FX += lx; FZ += lz; MZ += pz * lx - px * lz;
    }
    // koła
    const spin = (i, T, Tb, I) => { const w0 = this.w[i]; let w1 = w0 + dt * (T - fx[i] * TR) / (I + dt * fk[i]); const db = Tb * dt / (I + dt * fk[i]); w1 = Math.abs(w1) <= db ? 0 : w1 - Math.sign(w1) * db; this.w[i] = w1; };
    const brkR = brkR0 * Math.min(this.absF[2], this.absF[3]) + this.hbk * 3600; if (fwd) { const tb = clamp((this.w[0] - this.w[1]) * 10, -25, 25); spin(0, Tw / 2 - tb, brkF / 2 * this.absF[0], Iw + .5); spin(1, Tw / 2 + tb, brkF / 2 * this.absF[1], Iw + .5); spin(2, 0, brkR / 2, Iw); spin(3, 0, brkR / 2, Iw); } else { spin(0, 0, brkF / 2 * this.absF[0], Iw); spin(1, 0, brkF / 2 * this.absF[1], Iw); }
    if (fwd); else if (weld) { const w0 = this.w[2], I = 2 * Iw + 1, K = fk[2] + fk[3]; let w1 = w0 + dt * (Tw - (fx[2] + fx[3]) * TR) / (I + dt * K); const db = brkR * dt / (I + dt * K); w1 = Math.abs(w1) <= db ? 0 : w1 - Math.sign(w1) * db; this.w[2] = this.w[3] = w1; }
    else { let tb = 0; const dw = this.w[2] - this.w[3]; if (this.cfg.diff === 'lsd') { const mx = 90 + .4 * Math.abs(Tw); tb = clamp(dw * 90, -mx, mx); } else tb = clamp(dw * 10, -25, 25); spin(2, Tw / 2 - tb, brkR / 2, Iw + .5); spin(3, Tw / 2 + tb, brkR / 2, Iw + .5); }
    // nadwozie
    FX -= .42 * u * Math.abs(u); FZ -= 1.2 * w * Math.abs(w); this.FX = FX; this.FZ = FZ; if (this.ext) { FX += this.ext.fx * c - this.ext.fz * s; FZ += this.ext.fx * s + this.ext.fz * c; MZ += this.ext.m; } const aX = FX / this.m, aZ = FZ / this.m; const k = Math.min(1, dt * 14); this.ax += (aX - this.ax) * k; this.ay += (aZ - this.ay) * k;
    this.vx += (aX * c + aZ * s - g * this.gx * this.cf) * dt; this.vz += (-aX * s + aZ * c - g * this.gz * this.cf) * dt; this.r += MZ / this.Iz * dt; this.r *= 1 - .12 * dt; if (H && this.speed > 3 && u > -1) { const ab = Math.abs(bt), out = this.r * bt > 0; if (out && ab > .45) this.r -= Math.sign(bt) * Math.min(Math.abs(this.r), (ab - .45) * POMOC.ob * H * dt); if (fwd && this.kick > 0) this.r += Math.sign(bt) * sstep(.06, .2, ab) * FWD.y * HF * this.sl * this.thr * Math.max(0, .5 - ab) * clamp(.5 + inp.steer * Math.sign(bt), 0, 1) * dt; /* na gazie ślizg sam się nie prostuje; kontra go kończy */ if (ab < .3 && this.kick <= 0 && inp.steer * this.r <= 0) this.r *= 1 - 1.6 * H * dt; }
    // postój: nie ślizgaj się w nieskończoność
    if (this.speed < .25 && this.thr < .05 && Math.abs(this.w[D0]) < 1) { const q = Math.exp(-dt * 12); this.vx *= q; this.vz *= q; this.r *= q; }
    this.x += this.vx * dt; this.z += this.vz * dt; this.yaw += this.r * dt;
  }
  // auto oderwane od ziemi albo przewracające się: pełna bryła 3D (środek masy, obrót, punkty styku)
  startTumble(kick = 0) {
    const e = new THREE.Euler(this.roll, this.yaw, this.pitch, 'YZX'), q = new THREE.Quaternion().setFromEuler(e), W = new THREE.Vector3(this.vr + kick, 0, this.vp).applyQuaternion(q); W.y += this.r; this.tum = { q, W, v: new THREE.Vector3(this.vx, this.vy, this.vz), t: 0, still: 0, rot: 0 }; this.flipped = false;
  }
  tumble(dt, inp) {
    const T3 = this.tum, S = this.spec, V = THREE.Vector3, q = T3.q, W = T3.W, v = T3.v, h = .52, m = this.m, t = S.tr / 2, f = S.wb / 2 + S.front, b = -(S.wb / 2 + S.rear), w = S.w - .04, up = new V(0, 1, 0).applyQuaternion(q), p = new V(this.x, this.y, this.z).addScaledVector(up, h), qi = new THREE.Quaternion(), r = new V(), vp = new V(), Fv = new V(), n = new V(), tq = new V(), A = new V(), dq = new THREE.Quaternion();
    const pts = this._pts || (this._pts = [...this.wp.map(a => [a[0], 0, a[1], 1]), ...[f, b].flatMap(x => [[x, .28, w * .8, 0], [x, .28, -w * .8, 0], [x - Math.sign(x) * .15, .78, w * .8, 0], [x - Math.sign(x) * .15, .78, -w * .8, 0]]), ...[-1, 1].flatMap(s => [[.35, 1.33, s * .54, 0], [-.95, 1.33, s * .54, 0], [.7, .62, s * w, 0], [-.9, .62, s * w, 0], [.9, .95, s * .7, 0]])]);
    v.x = this.vx; v.z = this.vz; this.hitForce = 0; const N = Math.max(1, Math.min(24, Math.ceil(dt / DT))), d = dt / N; let wh = 0, body = 0;
    for (let k = 0; k < N; k++) {
      const e = .8; n.set(World.ground(p.x - e, p.z) - World.ground(p.x + e, p.z), 2 * e, World.ground(p.x, p.z - e) - World.ground(p.x, p.z + e)).normalize(); Fv.set(0, -9.81 * m, 0); tq.set(0, 0, 0); if (this.ext) { Fv.x += this.ext.fx; Fv.z += this.ext.fz; } wh = 0; body = 0; const fw = A.set(1, 0, 0).applyQuaternion(q).clone();
      for (const a of pts) {
        r.set(a[0], a[1] - h, a[2]).applyQuaternion(q); const pen = (World.ground(p.x + r.x, p.z + r.z) - p.y - r.y) * n.y; if (pen <= 0) continue; vp.crossVectors(W, r).add(v); const vn = vp.dot(n), wheel = a[3]; if (wheel) wh++; else { body++; if (-vn > 2.2 && -vn * .75 > this.hitForce) { this.hitForce = -vn * .75; this.hitX = p.x + r.x; this.hitZ = p.z + r.z; } }
        const Fn = clamp(pen * (wheel ? 70000 : 110000) - vn * (wheel ? 5200 : 6500), 0, m * 90); vp.addScaledVector(n, -vn); const mu = wheel ? .8 : .42; if (wheel) { const l = vp.dot(fw) * (1 - Math.max(inp.brk, inp.hb, .06)); vp.addScaledVector(fw, -l); } const s = vp.length(), Ff = Math.min(mu * Fn, s * m * .25 / d * .1); A.copy(n).multiplyScalar(Fn); if (s > 1e-4) A.addScaledVector(vp, -Ff / s); Fv.add(A); tq.add(r.clone().cross(A));
      }
      v.addScaledVector(Fv, d / m); v.multiplyScalar(1 - .02 * d); p.addScaledVector(v, d);
      qi.copy(q).invert(); tq.applyQuaternion(qi); tq.set(tq.x / (m * .42), tq.y / (m * 1.6), tq.z / (m * 1.45)).applyQuaternion(q); W.addScaledVector(tq, d); W.multiplyScalar(1 - (body ? 1.1 : .12) * d); const wl = W.length(); if (wl > 9) W.multiplyScalar(9 / wl); if (wl > 1e-5) q.premultiply(dq.setFromAxisAngle(A.copy(W).normalize(), Math.min(wl, 9) * d)).normalize(); T3.rot += Math.abs(W.dot(A.set(1, 0, 0).applyQuaternion(q))) * d;
    }
    up.set(0, 1, 0).applyQuaternion(q); T3.t += dt; const E = new THREE.Euler().setFromQuaternion(q, 'YZX'); this.x = p.x - up.x * h; this.y = p.y - up.y * h; this.z = p.z - up.z * h; this.vx = v.x; this.vz = v.z; this.vy = v.y; while (E.y - this.yaw > Math.PI) E.y -= 2 * Math.PI; while (E.y - this.yaw < -Math.PI) E.y += 2 * Math.PI; this.yaw = E.y; this.pitch = E.z; this.roll = E.x; this.r = W.y; this.vr = this.vp = 0; this.ax = this.ay = 0; this.brk = inp.brk; this.hbk = inp.hb; this.thr = this.dead ? 0 : inp.thr;
    const red = this.eng.red / 9.55, idle = this.eng.idle / 9.55; this.shiftT -= dt; this.we += ((this.dead ? 0 : lerp(idle, red, inp.thr)) - this.we) * Math.min(1, dt * 5); for (let i = 0; i < 4; i++) { this.w[i] *= 1 - Math.min(1, dt * (i > 1 ? .4 : .8)); this.comp[i] = wh ? 0 : -.11; this.slip[i] = 0; const [a, z] = this.wp[i], c = Math.cos(this.yaw), s = Math.sin(this.yaw), o = this.sinfo[i], X = this.x + a * c + z * s, Z = this.z - a * s + z * c; World.info(X, Z, o); o.x = X; o.z = Z; this.wy[i] = o.y; }
    const al = up.dot(n), sp = v.length(); if (wh >= 3 && al > .93 && Math.hypot(W.x, W.z) < 1.6 && T3.t > .12) { this.rolled = T3.rot; this.tum = null; this.wyS = null; this.airT = 0; const fwd = this.vx * Math.cos(this.yaw) - this.vz * Math.sin(this.yaw); this.w.fill(fwd / TR); return; }
    T3.still = sp < .5 && W.length() < .4 ? T3.still + dt : 0; if (T3.still > .6 && !this.flipped) { this.flipped = true; this.rolled = T3.rot; } if (T3.still > .3) { v.multiplyScalar(.8); W.multiplyScalar(.8); this.vx = v.x; this.vz = v.z; }
  }
  impulse(px, pz, nx, nz, dp, rest, ovx = 0, ovz = 0, share = 1) {
    this.x += nx * dp * share; this.z += nz * dp * share; const rx = px - this.x, rz = pz - this.z, vx = this.vx + this.r * rz - ovx, vz = this.vz - this.r * rx - ovz, vn = vx * nx + vz * nz; if (vn >= 0) return 0;
    const rn = rz * nx - rx * nz, im = 1 / this.m, k = im + rn * rn / this.Iz, j = -(1 + rest) * vn / k * share; const tx = -nz, tz = nx, vt = vx * tx + vz * tz, rt = rz * tx - rx * tz, jt = clamp(-vt / (im + rt * rt / this.Iz) * share, -.3 * j, .3 * j);
    this.vx += (nx * j + tx * jt) * im; this.vz += (nz * j + tz * jt) * im; this.r += (rn * j + rt * jt) / this.Iz; const f = -vn; if (f > this.hitForce) { this.hitForce = f; this.hitX = px; this.hitZ = pz; } if (this.canRoll && !this.tum && f > 8.5) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), side = nx * s + nz * c; if (Math.abs(side) > .6) { this.vy = Math.min(f * .16, 2.4); this.startTumble(-Math.sign(side) * Math.min(f * .28, 4.2)); } } else if (this.tum) this.tum.v.set(this.vx, this.tum.v.y, this.vz); return f;
  }
  // przebicie zaspy: zabiera trochę prędkości, ale nie zatrzymuje
  plow() { const v = World.plow(this); if (v) { const k = 1 - Math.min(.07 * v / Math.max(this.speed, 4) * 2.2, .22); this.vx *= k; this.vz *= k; } return this.plowed = v; }
  circlesW() { const S = this.spec, c = Math.cos(this.yaw), s = Math.sin(this.yaw), l = S.wb / 2 + S.front - S.w, l2 = -(S.wb / 2 + S.rear - S.w); return [l, (l + l2) / 2 + .7, (l + l2) / 2 - .7, l2].map(p => [this.x + p * c, this.z - p * s]); }
  collide() { const r = this.spec.w; for (const [x, z] of this.circlesW()) { const h = World.hit(x, z, r); if (!h) continue; if (!h.soft) { this.impulse(x - h.nx * r, z - h.nz * r, h.nx, h.nz, h.depth, .22); continue; }
    // miękka ściana (wiata): zatrzymuje i odsuwa, ale nie niszczy, nie przewraca i nie odbija
    const f = this.hitForce, X = this.hitX, Z = this.hitZ, k = this.canRoll; this.canRoll = false; this.impulse(x - h.nx * r, z - h.nz * r, h.nx, h.nz, h.depth, .02); this.hitForce = f; this.hitX = X; this.hitZ = Z; this.canRoll = k; } }
  // zderzenie z autem kolegi: sprawdzane też po drodze między klatkami, żeby nic nie przeleciało na wylot
  touchCar(o) { const A = this.circlesW(), B = o.circlesW(), R = this.spec.w + o.spec.w; let h = null; for (const a of A) for (const b of B) { const dx = a[0] - b[0], dz = a[1] - b[1], d = Math.hypot(dx, dz); if (d < R && d > .01 && (!h || d < h.d)) h = { d, R, a, nx: dx / d, nz: dz / d }; } return h; }
  // soft = kolega już przysłał siłę tego uderzenia, więc tylko rozsuwamy blachy. Zwraca impuls dla drugiego auta.
  collideCar(o, soft) {
    const px = o.cx ?? o.x, pz = o.cz ?? o.z, mx = this.cx ?? this.x, mz = this.cz ?? this.z, X = this.x, Z = this.z, ox = o.x, oz = o.z, near = (X - ox) ** 2 + (Z - oz) ** 2 < 900; o.cx = ox; o.cz = oz; if (!near) return null;
    const rel = Math.hypot(X - mx - ox + px, Z - mz - oz + pz), n = rel < 12 ? Math.max(1, Math.ceil(rel / .4)) : 1; let h = null; for (let k = 1; k <= n && !h; k++) { const t = k / n; this.x = mx + (X - mx) * t; this.z = mz + (Z - mz) * t; o.x = px + (ox - px) * t; o.z = pz + (oz - pz) * t; h = this.touchCar(o); } const gx = this.x + ox - o.x, gz = this.z + oz - o.z; o.x = ox; o.z = oz; if (!h) { this.x = X; this.z = Z; return null; } this.x = gx; this.z = gz;
    if (soft) { this.x += h.nx * (h.R - h.d) * .5; this.z += h.nz * (h.R - h.d) * .5; return null; }
    const w = this.spec.w, cx = h.a[0] - h.nx * w, cz = h.a[1] - h.nz * w, vx = this.vx, vz = this.vz, f = this.impulse(cx, cz, h.nx, h.nz, (h.R - h.d) * .5, .25, o.vx, o.vz, .55); if (!f) return null;
    return { x: (vx - this.vx) * this.m, z: (vz - this.vz) * this.m, px: cx - ox, pz: cz - oz, f };
  }
  // uderzenie policzone przez kolegę
  takeHit(jx, jz, rx, rz, f) { this.vx += jx / this.m; this.vz += jz / this.m; this.r += (rz * jx - rx * jz) / this.Iz; if (f > this.hitForce) { this.hitForce = f; this.hitX = this.x + rx; this.hitZ = this.z + rz; } if (this.tum) this.tum.v.set(this.vx, this.tum.v.y, this.vz); }
  // chłodzenie: pałowanie na odcince grzeje, jazda i wolne obroty chłodzą
  heat(dt) {
    const load = this.dead ? 0 : this.thr * this.rpm / this.eng.red, lim = this.limHits / Math.max(dt, .001); this.limHits = 0; this.limAvg = (this.limAvg || 0) + (Math.min(lim / 14, 1.3) - (this.limAvg || 0)) * Math.min(1, dt * 2.5);
    const q = load * load * 1.15 + (PIEC ? 0 : this.limAvg * 4.2) + (this.dead ? 0 : .28), cool = (this.temp > 88 ? (this.temp - 88) * .05 + .3 : .04) * (1 + this.speed * .075) * (1 - .55 * this.rad) * (this.mod ? this.mod.cool : 1) * (this.dead ? .8 : 1); this.temp = clamp(this.temp + (q - cool) * dt, -5, 140);
    if (this.temp > 122 && !this.dead) { this.hp = Math.max(0, this.hp - dt * .7); this.ruin(); }
    if (this.temp > 122) this.limp = true; if (this.temp < 104) this.limp = false; if (this.temp > 131 && !this.dead) { this.dead = true; this.cooked = true; } if (this.absOn) this.absOn = Math.max(0, this.absOn - dt);
    this.warn = this.temp > 131 || this.cooked ? 3 : this.temp > 122 ? 2 : this.temp > 113 ? 1 : 0; if (PIEC) this.oven(dt);
  }
  // uszkodzenia: siła uderzenia w m/s; przód psuje chłodnicę, bok krzywi zawieszenie
  damage(f, lx = 2, lz = 0) { if (this.wreck || f < 1.8) return 0; const d = Math.min(Math.pow(f - 1.6, 1.4) * .85, 70) * (this.mod ? this.mod.dmg : 1); this.hp = Math.max(0, this.hp - d); if (lx > 1) this.rad = Math.min(1, this.rad + d / 60); if (Math.abs(lz) > .3) this.pull = clamp(this.pull - Math.sign(lz) * d / 60, -1, 1); this.pull = clamp(this.pull + (Math.random() - .5) * d / 50, -1, 1); this.ruin(); return d; }
  ruin() { if (this.hp <= 0 && !this.wreck) { this.wreck = this.dead = true; this.hp = 0; } }
  // fry 0–1: rośnie tylko od ciągłej jazdy na odcinie. Pierwsze 6 s jest za darmo, w poślizgu grzeje się 3 razy wolniej,
  // po odpuszczeniu stygnie. Przy 1 silnik pada na dobre. Lepsze chłodzenie (c) wydłuża i jedno, i drugie
  oven(dt) {
    if (this.blown) { this.warn = 3; this.blowT += dt; return; } const c = this.mod ? this.mod.cool : 1; this.hi = (this.hi || 0) + ((!this.dead && this.thr > .5 && this.rpm > this.eng.red * .9 ? 1 : 0) - (this.hi || 0)) * Math.min(1, dt * 3); const on = this.hi > .6, sl = this.speed > 4.5 && Math.abs(this.driftAngle()) > 11;
    this.lt = on ? Math.min((this.lt || 0) + dt, 6 * c + 1) : Math.max((this.lt || 0) - dt * 2, 0); this.fry = clamp((this.fry || 0) + (on ? this.lt > 6 * c ? dt / 20 / c * (sl ? .33 : 1) : 0 : -dt * c / 9), 0, 1);
    this.warn = Math.max(this.warn, this.fry > .7 ? 2 : this.fry > .35 ? 1 : 0); if (this.fry >= 1) { this.blown = this.wreck = this.dead = true; this.blowT = 0; this.warn = 3; }
  }
  get tShow() { return Math.max(this.temp, 88 + (this.fry || 0) * 45); }
  repair() { this.fry = this.lt = 0; this.blown = false; this.hp = 100; this.pull = this.rad = 0; this.wreck = this.dead = this.cooked = this.limp = this.stalled = false; this.temp = 82; }
  get wear() { return clamp((85 - this.hp) / 85, 0, 1); }
  start() { if (this.wreck) return false; if (!this.dead) return true; if (this.temp > 112) return false; this.dead = this.cooked = this.stalled = false; this.we = this.eng.idle / 9.55; return true; }
  // lina holownicza: sprężysta, działa tylko gdy napięta. end: -1 tył, 1 przód
  hook(end) { const S = this.spec, l = end > 0 ? S.wb / 2 + S.front : -(S.wb / 2 + S.rear); return [this.x + l * Math.cos(this.yaw), this.z - l * Math.sin(this.yaw), l]; }
  rope(end, o, oend, len) { const [ax, az] = this.hook(end), [bx, bz] = o.hook(oend), dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz) || 1e-3, st = d - len; if (st <= 0) { this.ext = null; return 0; } const nx = dx / d, nz = dz / d, rx = ax - this.x, rz = az - this.z, vx = this.vx + this.r * rz - o.vx, vz = this.vz - this.r * rx - o.vz, vn = vx * nx + vz * nz, f = clamp(st * 14000 - vn * 1800, 0, 19000); this.ext = { fx: f * nx, fz: f * nz, m: rz * f * nx - rx * f * nz }; return f; }
  // kąt driftu w stopniach
  driftAngle() { const l = this.local(); return this.speed < 3.5 ? 0 : Math.atan2(l.w, l.u) * 57.3; }
}
