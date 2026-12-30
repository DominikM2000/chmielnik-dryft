// MISJA „Kto podpierdolił Szurkę”: to samo miejsce co „Pod klubem”, walka na szybkie klikanie i Rudy na rowerze. Silnik scenek jest w story.js, opis pól w misje.js.
// Dodatkowe pola: after = misja, którą trzeba skończyć wcześniej, tap = ujęcie z klikaniem (Story.bar), share = jeden ludzik w kilku misjach, of = auto z innej misji
Object.assign(Actor.P, { bron: [1.25, .3, .75, 1.35, .3, .7, .08, -.06], guard: [1.05, -.05, 1.75, .85, -.05, 1.95, .14, .06], rower: [1.12, .06, .22, 1.12, .06, .22, .42, -.32], luz: [.05, .1, .2, .05, .1, .2, -.05, 0], call: Actor.P.call });
// ekipa z twarzami z kreatora (kolejność jak w Look.O)
const EKIPA = {
  szurka: { look: [0, 0, 1, 1, 1, 1, 1, 0, 0, 3, 0, 4, 0, 0, 0, 1, 0], share: 'szurka' }, lysy: { look: [2, 2, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 4], share: 'lysy' }, daniel: { look: [1, 1, 1, 0, 1, 2, 1, 1, 0, 0, 0, 7, 1, 0, 0, 0, 0], share: 'daniel' },
  jawor: { look: [1, 1, 1, 0, 1, 0, 1, 0, 0, 0, 2, 3, 0, 1, 0, 0, 0], share: 'jawor' }, bulek: { look: [1, 2, 1, 1, 1, 1, 3, 0, 0, 1, 0, 2, 3, 3, 0, 0, 0], share: 'bulek' }, rudy: { look: [1, 0, 0, 0, 3, 4, 1, 2, 0, 0, 2, 5, 1, 1, 0, 0, 0], share: 'rudy' }
};
// usta, mruganie i mina dla ludzików z kreatora; talk = kto mówi w tym ujęciu
const twarze = (A, c, dt) => { const b = c.b, q = 1 - Math.exp(-dt * 12); for (const k in A) { const f = A[k].face; if (!f) continue; const o = b.talk === k && c.t < c.td ? .3 + .2 * Math.sin(T0 * 17) + .12 * Math.sin(T0 * 29) : 0; f.op += (Math.max(o, 0) - f.op) * q; f.set(f.sm, f.op); } };
// postać gracza jako aktor scenki: ten sam ludzik, którym chodzi pieszo
const gracz = p => { const c = Story.cut, a = Foot.a; if (!c) return null; p.A.ja = a; a.kick = a.sit = false; a.up = a.v = a.lie = 0; a.y0 = undefined; a.g.rotation.z = 0; a.pose('stand', true); a.hide(); c.S.A.ja = { a, go: (x, z, yaw, v) => a.walk(...c.F(x, z), c.p.yaw + yaw, v), at: (x, z, yaw) => a.at(...c.F(x, z), c.p.yaw + yaw) }; return a; };
MISJE.push({
  id: 'szurka', name: 'Kto podpierdolił Szurkę', after: 'klub', pay: 5000, steps: [{
    at: [-1704, -722], o: [-1704, -722], yaw: 1.2, me: [-1.5, -3.4, .12], lum: 0, cast: EKIPA, cars: { pol: { of: 'klub', police: 't4' } },
    build() {
      const A = this.A, dk = fmat(0x17181b, .45, .5), st = fmat(0xc8d0d8, .2, .9), s = A.szurka; s.g.scale.multiplyScalar(.9);
      // nóż w prawej ręce, klamka w lewej
      { const k = this.noz = new T.Group(); part(k, new T.BoxGeometry(.028, .12, .034), dk, .02, -.05, 0); part(k, new T.BoxGeometry(.007, .21, .034), st, .02, -.21, 0); bake(k); s.J.r.h.add(k); const g = this.klama = new T.Group(); part(g, new T.BoxGeometry(.045, .19, .032), dk, .055, -.12, 0); part(g, new T.BoxGeometry(.105, .05, .03), dk, .0, -.055, 0); part(g, new T.CylinderGeometry(.007, .007, .02, 8), fmat(0x050505, 1), .055, -.22, 0); bake(g); s.J.l.h.add(g); }
      // rower pod Rudym: rama i koła osobno, bo koła się kręcą
      const R = A.rudy, b = this.rower = new T.Group(), fr = fmat(0xb3261e, .4, .3), rb = fmat(0x111214, .9), al = fmat(0xa8adb3, .35, .8), rura = (x1, y1, x2, y2, r = .017, m = fr, z = 0) => { const l = Math.hypot(x2 - x1, y2 - y1); part(b, new T.CylinderGeometry(r, r, l, 8), m, (x1 + x2) / 2, (y1 + y2) / 2, z, 0, 0, Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2); };
      this.kola = [-.52, .55].map(x => { const k = new T.Group(); part(k, new T.TorusGeometry(.32, .022, 8, 30), rb); part(k, new T.TorusGeometry(.3, .008, 6, 30), al); for (let i = 0; i < 8; i++) part(k, new T.CylinderGeometry(.003, .003, .6, 4), al, 0, 0, 0, 0, 0, i * Math.PI / 8); bake(k); k.position.set(x, .34, 0); b.add(k); return k; });
      rura(-.52, .34, -.02, .3); rura(-.52, .34, -.17, .76); rura(-.02, .3, -.2, .86); rura(-.17, .76, .4, .8); rura(-.02, .3, .42, .72); rura(.55, .34, .38, .92); rura(.38, .92, .44, 1.0, .014, al); part(b, new T.CylinderGeometry(.014, .014, .56, 8).rotateX(Math.PI / 2), al, .46, 1.0, 0); for (const z of [-.24, .24]) part(b, new T.CylinderGeometry(.018, .018, .1, 8).rotateX(Math.PI / 2), rb, .46, 1.0, z); part(b, new T.CapsuleGeometry(.055, .14, 4, 10).rotateZ(Math.PI / 2).scale(1, .5, 1), rb, -.2, .88, 0); bake(b); b.position.y = -.0; b.scale.setScalar(1 / R.g.scale.x); R.g.add(b);
      R.post = dt => { const f = this.ped = (this.ped || 0) + dt * (R.to ? 6.5 : 0); R.body.position.x = -.2; R.body.position.y = .98; for (const [i, j] of [R.J.l, R.J.r].entries()) { const q = Math.sin(f + i * Math.PI); j.t.position.x = -.16; j.t.position.y = .95; j.t.rotation.z = 1.02 + q * .36; j.k.rotation.z = -1.12 + Math.cos(f + i * Math.PI) * .42; } for (const k of this.kola) k.rotation.z = -f * 1.9; };
      // walka: cios to szybkie wyprostowanie ręki, obrywający odchyla się do tyłu; nokaut kładzie Szurkę na plecach
      const bij = a => { const k = a.pun > 0 ? Math.sin((1 - a.pun / .26) * Math.PI) : 0, j = a.lewa ? a.J.l : a.J.r; if (k > 0) { j.a.rotation.z = lerp(j.a.rotation.z, 1.62, k); j.e.rotation.z = lerp(j.e.rotation.z, .06, k); a.body.rotation.y = (a.lewa ? -.35 : .35) * k; } else a.body.rotation.y = 0; const o = a.obr > 0 ? Math.sin((1 - a.obr / .3) * Math.PI) : 0; a.body.rotation.z += o * .3; a.head.rotation.z += o * .35; }; this.bij = bij;
      s.post = dt => { s.pun -= dt; s.obr -= dt; bij(s); s.lie = (s.lie || 0) + ((s.ko ? 1 : 0) - (s.lie || 0)) * (1 - Math.exp(-dt * (s.ko ? 8 : 4))); s.g.rotation.z = s.lie * 1.5; s.g.position.y += s.lie * .16; }; this.reset();
    },
    reset() { const s = this.A.szurka; this.noz.visible = this.klama.visible = false; s.pun = s.obr = s.lie = 0; s.ko = false; this.cios = 0; this.bic = 0; this.ped = 0; this.ja = gracz(this); if (this.ja) { const j = this.ja, B = this.bij; j.pun = j.obr = 0; j.post = dt => { j.pun -= dt; j.obr -= dt; B(j); }; } },
    // kliknięcie = mój cios
    hit() { const j = this.ja, s = this.A.szurka; j.pun = .26; j.lewa = !j.lewa; s.obr = .3; if (Snd.ac?.state === 'running') Snd.thud(.9); },
    tick(dt, c) {
      const A = this.A, b = c.b; twarze(A, c, dt); if (b.tap) { this.bic += dt; if (this.bic > 1.5) { this.bic = 0; const s = A.szurka; s.pun = .26; s.lewa = !s.lewa; this.ja.obr = .3; if (Snd.ac?.state === 'running') Snd.thud(.5); } }
      // kamera jedzie obok roweru
      if (b.jedzie) { const R = A.rudy, c1 = Math.cos(this.yaw), s1 = Math.sin(this.yaw), dx = R.x - this.o[0], dz = R.z - this.o[1], u = dx * c1 - dz * s1, v = dx * s1 + dz * c1, [a, h, w] = b.jedzie, k = clamp(c.t / c.d, 0, 1); b.cam = [u + a, h, v + w * (1 - .25 * k)]; b.look = [u, 1.35, v]; }
    },
    rowerem(s, a, b, v) { const R = s.A.rudy, y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); R.a.pose('rower', true); R.at(...a, y); R.go(...b, y, v); },
    ekipa(s) { for (const [k, x, z, y] of [['lysy', 9.4, 3.6, 2.5], ['jawor', 10.6, 4.4, 2.6], ['daniel', 9.2, -3.4, -2.5], ['bulek', 10.5, -4.2, -2.6]]) s.A[k].at(x, z, y).pose('stand', true); },
    get beats() {
      if (this.bb) return this.bb; const p = this, P = Math.PI, SZ = 'Szurka', bic = { cam: [[6.6, 1.55, 3.5], [7.2, 1.5, 3.1]], look: [7.35, 1.12, 0], fov: 44 }, walka = s => { p.noz.visible = p.klama.visible = false; const z = s.A.szurka; z.at(7.85, 0, P).pose('guard', true); s.A.ja.at(6.95, 0, 0).pose('guard', true); };
      return this.bb = [
        { t: 4.5, cap: 'Znowu pod klubem', cam: [[-7.5, 3.2, -6.5], [-4, 2.1, -3]], look: [[5, 1, 0], [9, 1.1, 0]], do: s => { p.ekipa(s); s.A.szurka.at(9, 0, P); s.A.ja.at(1.2, -.6, 0); s.A.ja.go(6.6, 0, 0, 1.6); } },
        { who: SZ, say: 'KTO MNIE KURWA PODPIERDOLIŁ?', t: 3.6, talk: 'szurka', cam: [[7.1, 1.5, 1.05], [7.4, 1.48, .85]], look: [9, 1.35, 0], fov: 40, do: s => { s.A.szurka.at(9, 0, P).pose('yell'); s.snd(q => q.hit(5)); } },
        { who: SZ, say: 'ZARA GO ROZPIERDOLĘ, JESTEM SZTYWNYM GITEM, ZARAZ Z NIM IDĘ DO SĄDU, JAK TYLKO GO ZNAJDĘ!', t: 7.4, talk: 'szurka', cam: [[6.7, 1.35, -1.5], [7.1, 1.4, -1.0]], look: [9, 1.15, 0], fov: 48, do: s => { s.A.szurka.a.pose('luz'); }, ev: [[.8, s => { p.klama.visible = true; s.A.szurka.a.pose('bron'); s.snd(q => q.burst(q.out, 2400, 5, .45, .09)); }], [2.6, s => { p.noz.visible = true; s.snd(q => q.burst(q.out, 5200, 6, .35, .25)); }]] },
        { t: 4.6, cap: 'RUDY', on: 'rudy', jedzie: [-3.4, 1.5, 3.4], cam: [0, 1, 0], look: [1, 1, 0], fov: 36, do: s => { p.rowerem(s, [21, -15], [21, 9], 4.6); s.snd(q => q.hit(3)); } },
        { who: SZ, say: 'LEPIEJ ZE MNĄ NIE ZACZYNAĆ!', t: 3.2, talk: 'szurka', cam: [[7.4, 1.5, -.8], [7.6, 1.48, -.6]], look: [9, 1.35, 0], fov: 38, do: s => { s.A.rudy.a.hide(); s.A.szurka.a.pose('bron'); } },
        { who: SZ, say: 'CHODŹ NA SOLO!', t: 2.8, talk: 'szurka', cam: [[5.4, 1.75, 1.3], [5.7, 1.7, 1.1]], look: [8.6, 1.2, 0], fov: 44, do: s => { p.noz.visible = p.klama.visible = false; const z = s.A.szurka; z.at(9, 0, P).pose('guard'); z.go(7.85, 0, P, 1.4); s.A.ja.at(6.6, 0, 0).pose('guard'); s.snd(q => q.thud(1)); } },
        { t: 9, tap: () => p.hit(), lose: s => { s.snd(q => q.thud(1.3)); p.ja.obr = .3; }, ...bic, do: walka },
        { t: 2.8, cam: [[5.2, 1.7, 4.0], [5.6, 1.6, 3.7]], look: [[7.5, 1.0, 0], [7.9, .85, 0]], fov: 46, do: s => { walka(s); p.hit(); s.A.szurka.a.ko = true; s.snd(q => q.hit(5)); }, ev: [[.9, s => s.A.ja.a.pose('hello')]] },
        { t: 4.6, cap: 'RUDY WRACA', on: 'rudy', jedzie: [-3.6, 1.45, -3.2], cam: [0, 1, 0], look: [1, 1, 0], fov: 36, do: s => { s.A.szurka.a.ko = false; p.rowerem(s, [21, 9], [21, -15], 4.6); s.A.rudy.a.face.sm = 1; } },
        { who: SZ, say: 'KURWA, NIGDY NIE ZNAJDĘ TEGO, CO MNIE PODPIERDOLIŁ.', t: 4.6, talk: 'szurka', cam: [[6.5, 1.5, 1.2], [6.8, 1.48, 1.0]], look: [8.4, 1.3, 0], fov: 40, do: s => { s.A.rudy.a.face.sm = 0; s.A.rudy.a.hide(); const z = s.A.szurka; z.a.ko = false; z.a.lie = 0; z.at(8.4, 0, P).pose('stand', true); s.A.ja.at(6.5, -.5, -.2).pose('stand', true); } },
        { who: SZ, say: 'ALE POLICJA MI PODPOWIE.', t: 3.4, talk: 'szurka', cam: [[7.0, 1.5, .8], [7.2, 1.48, .65]], look: [8.4, 1.36, 0], fov: 36, do: s => { s.A.szurka.a.pose('finger'); s.A.szurka.a.face.sm = .6; } },
        { t: 4.4, cam: [[3, 2.2, -4.6], [4.2, 2, -4.2]], look: [[15, 1, 7], [11.5, 1, 4]], fov: 52, do: s => { s.C.pol.go([36, 12], [14.8, 8], 3.2); s.A.szurka.a.pose('stand'); }, ev: [[1.6, s => s.A.szurka.go(13, 6, -.9, 2.4)]] },
        { who: SZ, say: 'CZEŚĆ PRZYJACIELE!', t: 3.2, talk: 'szurka', cam: [[11.0, 1.6, 3.7], [11.3, 1.55, 3.9]], look: [13, 1.3, 6], fov: 44, do: s => { s.C.pol.go([14.9, 8.02], [14.8, 8], .1); s.A.szurka.at(13, 6, 2.3).pose('hello'); s.A.szurka.a.face.sm = 1; s.snd(q => q.gong()); } },
        { t: 4.6, cam: [[13.5, 2.4, -3.2], [13, 2.8, -4]], look: [[12.5, 1, 7], [2, 1, 9.5]], fov: 54, do: s => { s.A.szurka.a.face.sm = 0; s.A.szurka.a.hide(); s.C.pol.go([14.8, 8], [-24, 13.5], 5); s.snd(q => q.thud(1)); } }
      ];
    },
    off() { if (this.ja) { this.ja.post = null; this.ja.body.rotation.y = 0; } delete this.A.ja; this.noz.visible = this.klama.visible = false; const s = this.A.szurka; s.ko = false; s.lie = 0; s.g.rotation.z = 0; s.face.sm = 0; }
  }]
});
