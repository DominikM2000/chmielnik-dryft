// MISJE: treść. Miejsca, postacie, dialogi i ujęcia; silnik jest w story.js.
// Układ scenki: o = środek na mapie [x, z] w metrach, yaw = kierunek „w przód”; pozycje w scence to [w przód, w prawo], kąt 0 = w przód.
// Ujęcie (beats): t = czas w s, cam = skąd [skąd, dokąd], look = na co, who/say = napis, cap = tytuł, dark = zgaszone światła, do = co się dzieje
const LYSY = { h: 1.84, jacket: 0x23262c, pants: 0x2a3242 }, SZURKA = { h: 1.46, jacket: 0x4a5a3c, pants: 0x1a1c22, hair: 0x3a2a1c, hood: 1, knife: 1 }, JAWOR = { h: 1.8, jacket: 0x7a1f22, hair: 0x2a1d14 }, DANIEL = { h: 1.8, jacket: 0x0f6a6c, hair: 0x4a3420 }, BULEK = { h: 1.76, jacket: 0x3d4a66, cap: 0x14161b };
const MISJE = [{
  id: 'klub', name: 'Pod klubem', pay: 5000, steps: [{
    at: [-1704, -722], o: [-1704, -722], yaw: 1.2, me: [0, 0, 0],
    cast: { szurka: { ...SZURKA, p: [11, .6, Math.PI] }, lysy: LYSY, jawor: { ...JAWOR, seat: [0, 1] }, daniel: { ...DANIEL, seat: [-.85, 1] }, bulek: { ...BULEK, seat: [-.85, -1] }, pan: { h: 1.82, jacket: 0x16233f, pants: 0x101623, cap: 0x16233f } },
    cars: { pol: { police: 't4', cfg: { car: 'f34', eng: 'n54', gruz: 0, plate: 'HPD 997' } } },
    beats: [
      { t: 4.5, cap: 'Pod klubem', cam: [[-9, 3.4, -6], [-6, 2.2, -4]], look: [[6, 1, 0], [9, 1, .5]] },
      { t: 3, cam: [[5.5, 1.3, 1.8], [7.6, 1.2, 1.3]], look: [11, 1, .6], fov: 38 },
      { t: 2.6, cam: [[9.1, 1.25, 2.3], [9.4, 1.2, 1.9]], look: [10.9, 1.1, .6], fov: 46, do: s => { s.A.szurka.a.pose('knife').knife.visible = true; s.snd(q => q.burst(q.out, 5200, 6, .35, .25)); } },
      { t: 4.8, cam: [[-3.5, 1.7, 4.6], [3, 1.6, 4.4]], look: [[1, 1.2, .8], [10, 1.1, .6]], do: s => { s.A.lysy.at(-.6, 1.5, 0); s.A.lysy.go(10.1, .6, 0, 2.3); s.snd(q => q.thud(1)); } },
      { t: 1.8, dark: 1, do: s => { s.snd(q => q.thud(1.4)); s.A.szurka.at(11, .6, Math.PI); const z = s.A.szurka.a.pose('held', 1); z.up = .42; z.kick = true; z.hood.visible = z.knife.visible = false; s.A.lysy.at(10.42, .6, 0); s.A.lysy.a.pose('grab', 1); } },
      { t: 3.2, cap: 'SZURKA', cam: [[10.2, 1.6, 2.9], [10.3, 1.7, 2.3]], look: [10.8, 1.65, .6], fov: 40, do: s => s.snd(q => q.hit(4)) },
      { who: 'Łysy', say: 'Bla bla bla bla bla bla.', cam: [[12.6, 1.8, -1.2], [12.4, 1.8, -.9]], look: [10.5, 1.55, .6], fov: 40 },
      { who: 'Szurka', say: 'Bla bla bla bla bla bla.', cam: [[9.9, 1.75, -1.5], [10.1, 1.75, -1.3]], look: [10.85, 1.65, .6], fov: 42 },
      { t: 4.2, cam: [[3.5, 1.6, 6], [2.5, 1.5, 5]], look: [[9, 1, .7], [1, 1, 1.4]], do: s => { const z = s.A.szurka; z.a.up = 0; z.a.kick = false; z.a.pose('stand'); s.A.lysy.a.pose('stand'); z.go(.15, 1.55, Math.PI / 2, 2.8); } },
      { who: 'Szurka', say: 'Kto tu kurwa siedzi?', cam: [[2.3, 1.45, 3], [2, 1.4, 2.7]], look: [.1, 1.05, 1.2], fov: 42, do: s => { s.A.szurka.at(.15, 1.45, Math.PI / 2); s.A.szurka.a.pose('door'); s.snd(q => q.thud(1.2)); } },
      { who: 'Jawor', say: 'Wypierdalaj.', cam: [2.5, 1.25, .9], look: [0, .95, .35], fov: 30 },
      { who: 'Szurka', say: 'Co kurwa powiedziałeś?', cam: [1.5, 1.35, .75], look: [.15, 1.15, 1.45], fov: 46, do: s => s.A.szurka.a.pose('lean') },
      { who: 'Jawor', say: 'Nie wiesz, co znaczy spierdalaj?', cam: [2.4, 1.25, .8], look: [0, .95, .35], fov: 27 },
      { who: 'Szurka', say: 'Wiem.', t: 2.2, cam: [1.4, 1.3, .8], look: [.15, 1.15, 1.45], fov: 40, do: s => s.A.szurka.a.pose('door') },
      { who: 'Jawor', say: 'No, no, to spierdalaj.', cam: [2.3, 1.25, .75], look: [0, .95, .35], fov: 24 },
      { t: 4.5, cam: [[-5, 2.4, 6], [-4, 2, 6.5]], look: [[12, 1, 3], [5, 1, 3.5]], do: s => { s.C.pol.go([32, 6], [6.5, 5], 4); s.A.szurka.go(1.6, 3, -.3, 1.2); s.A.szurka.a.pose('stand'); } },
      { who: 'Szurka', say: 'To oni mi dokuczali!', t: 4, cam: [[2.2, 1.6, 7.4], [2.8, 1.5, 7]], look: [3.1, 1.05, 3.4], fov: 42, do: s => { s.A.szurka.at(3.2, 3.4, -1.2); s.A.szurka.a.pose('cuffs', 1).kick = false; s.A.pan.at(2.55, 3.15, -1); s.A.pan.a.pose('grab', 1); s.snd(q => q.burst(q.out, 3800, 8, .4, .12)); } },
      { t: 4, cam: [[-6, 2.4, 3], [-7, 3, 2]], look: [[8, 1, 3], [22, 1, 8]], do: s => { s.A.szurka.a.hide(); s.A.pan.a.hide(); s.C.pol.go([6.5, 5], [34, 9], 4); } }
    ]
  }, {
    goal: 'Dom Daniela (Cleanika)', at: [-1114, 1026.5], o: [-1116.7, 1010.3], yaw: 1.736, me: [-16.4, 10, -Math.PI / 2],
    cast: { szurka: { ...SZURKA, hood: 0, knife: 0, p: [-.75, .2, 0] }, daniel: { ...DANIEL, finger: 1, bust: 1, y: 2.75, p: [8.62, .2, Math.PI] } },
    cars: { gruz: { cfg: { car: 'e36', eng: 'm52', gruz: 2, plate: 'RZE SZUR' } } },
    // murek z domofonem i okno na piętrze, w którym stoi Daniel
    build(g, F) {
      const y0 = World.ground(...F(0, 0)), box = (w, h, l, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, l), m), p = F(x, z); q.position.set(p[0], y0 + y, p[1]); q.rotation.y = 1.736; q.castShadow = q.receiveShadow = true; g.add(q); }, wall = fmat(0x8b8780, .95), snow = fmat(0xe8eef4, .9), fr = fmat(0xe9e9e4, .6);
      box(.28, 2.3, 9, wall, 0, .15, 0); box(.36, .07, 9.1, snow, 0, 1.33, 0); box(.05, .22, .13, fmat(0x15171a, .4), -.17, 1.08, .5);
      box(.04, 1.7, 1.7, new T.MeshBasicMaterial({ color: 0xb98a4a }), 8.86, 4.3, .2); for (const z of [-.72, 1.12]) box(.5, 1.86, .1, fr, 8.66, 4.3, z); box(.5, .1, 1.94, fr, 8.66, 5.2, .2); box(.62, .62, 1.94, fr, 8.62, 3.36, .2);
    },
    beats: [
      { t: 4.5, cap: 'Dom Daniela', cam: [[-12, 4.5, 8], [-8, 3.2, 6]], look: [[4, 2, 0], [2, 1.6, 0]], do: s => s.C.gruz.at(-14.3, -5, Math.PI / 2) },
      { t: 3.5, cam: [[4.4, 1.55, .2], [3.2, 1.5, .2]], look: [-.8, 1.35, .2], fov: 36 },
      { t: 3, cam: [[-2.6, 1.7, 1.9], [-2.3, 1.6, 1.7]], look: [-.4, 1.1, .3], fov: 42, do: s => { s.A.szurka.a.pose('door'); s.snd(q => q.gong()); } },
      { t: 3, cam: [[1.5, 3.2, -1.6], [3.4, 3.7, -1.1]], look: [8.7, 4.2, .2], fov: 36, do: s => s.snd(q => q.gong()) },
      { t: 3.4, cam: [[5.2, 4.2, -.5], [5.7, 4.2, -.3]], look: [8.6, 4.25, .2], fov: 34, do: s => { s.A.daniel.a.pose('finger'); s.snd(q => q.hit(4)); } },
      { t: 2.6, cam: [3, 1.6, .2], look: [-.8, 1.35, .2], fov: 30, do: s => s.A.szurka.a.pose('stand') },
      { t: 5, cam: [[-6, 3, 7], [-7, 3.4, 6]], look: [[-13, 1, -5], [-16, 1, -30]], do: s => { s.A.szurka.a.hide(); s.C.gruz.go([-14.3, -5], [-16.4, -50], 5); s.snd(q => q.starter(true)); } }
    ]
  }]
}];
