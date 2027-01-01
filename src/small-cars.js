// MAŁE AUTA GRACZY: Nissan Micra K11, VW Polo 6N, Opel Astra G kombi i Audi A3 8L. Kształt i detale powstają tutaj, bez cudzych modeli, tą samą metodą co radiowozy
// (cop-model.js), ale z prawdziwymi szybami, wnętrzem i lakierem wybieranym w menu. x do przodu, y w górę, z w prawo
const SmallCar = {
  GL: '#05080a', PL: '#1b1c1e', LOGO: '#00ff00', // szyba, czarny plastik, naklejka (jej kolor dobiera shader: jasna na ciemnym, ciemna na jasnym)
  SP: {
    micra: {
      geo: { wb: 2.36, tr: 1.35, w: .79 }, base: .20, arch: [.322, .30],
      top: [[1.885, .24], [1.90, .40], [1.89, .53], [1.845, .65], [1.75, .745], [1.50, .83], [1.18, .90], [.90, .955], [.80, .985], [.52, 1.19], [.28, 1.345], [.04, 1.405], [-.40, 1.428], [-.92, 1.405], [-1.26, 1.345], [-1.42, 1.25], [-1.58, 1.04], [-1.68, .90], [-1.75, .80], [-1.80, .64], [-1.815, .46], [-1.80, .32], [-1.77, .24]],
      wid: [[.20, .725], [.34, .765], [.52, .784], [.68, .79], [.82, .778], [.94, .748], [1.10, .680], [1.26, .600], [1.38, .535], [1.44, .50]],
      tuck: [.21, 1.10, .15, 1.15], rise: .05, bow: [.30, 1.05, .20, -1.15], crown: x => x > .85 ? .05 : x > .2 ? .02 : .035, rad: x => x > .9 ? .12 : x > .1 ? .06 : x > -1.3 ? .10 : .08,
      hz: [.555, .665, .055], tz: [.60, .70, .70, .88], front: [1.912, .40], rear: [-1.832, .52, 0]
    },
    polo: {
      geo: { wb: 2.407, tr: 1.40, w: .828 }, base: .20, arch: [.325, .30],
      top: [[1.945, .24], [1.96, .40], [1.945, .55], [1.915, .67], [1.83, .755], [1.50, .845], [1.18, .905], [.95, .95], [.86, .975], [.60, 1.165], [.32, 1.350], [.10, 1.398], [-.40, 1.418], [-1.0, 1.405], [-1.36, 1.365], [-1.47, 1.295], [-1.60, 1.05], [-1.655, .92], [-1.70, .80], [-1.735, .64], [-1.75, .46], [-1.74, .32], [-1.71, .24]],
      wid: [[.20, .765], [.34, .803], [.55, .823], [.72, .828], [.86, .812], [.95, .788], [1.10, .728], [1.28, .650], [1.38, .600], [1.44, .575]],
      tuck: [.14, 1.25, .10, 1.25], rise: .05, bow: [.20, 1.25, .12, -1.25], crown: x => x > .9 ? .035 : x > .2 ? .015 : .025, rad: x => x > 1 ? .08 : x > .2 ? .05 : x > -1.4 ? .07 : .05,
      hz: [.585, .665, .058], tz: [.65, .775, .72, .905], front: [1.972, .42], rear: [-1.768, .53, 0]
    },
    astra: {
      geo: { wb: 2.606, tr: 1.47, w: .855 }, base: .20, arch: [.328, .30],
      top: [[2.145, .24], [2.163, .40], [2.15, .55], [2.11, .665], [2.0, .755], [1.66, .85], [1.34, .915], [1.12, .96], [1.02, .985], [.72, 1.19], [.42, 1.365], [.18, 1.43], [-.40, 1.458], [-1.15, 1.448], [-1.72, 1.405], [-1.87, 1.345], [-1.99, 1.12], [-2.045, .95], [-2.085, .80], [-2.11, .64], [-2.123, .46], [-2.11, .32], [-2.08, .24]],
      wid: [[.20, .79], [.34, .83], [.55, .85], [.72, .855], [.88, .838], [.97, .812], [1.12, .75], [1.30, .67], [1.42, .615], [1.48, .59]],
      tuck: [.20, 1.35, .10, 1.55], rise: .05, bow: [.30, 1.35, .12, -1.6], crown: x => x > 1 ? .045 : x > .2 ? .018 : .03, rad: x => x > 1.1 ? .10 : x > .2 ? .06 : x > -1.75 ? .075 : .05,
      hz: [.60, .665, .058], tz: [.66, .775, .80, 1.05], front: [2.175, .40], rear: [-2.135, .50, 0]
    },
    a3: {
      geo: { wb: 2.513, tr: 1.50, w: .868 }, base: .20, arch: [.330, .30],
      top: [[2.11, .24], [2.127, .40], [2.115, .55], [2.075, .67], [1.97, .755], [1.62, .835], [1.28, .895], [1.05, .935], [.95, .96], [.64, 1.155], [.33, 1.325], [.08, 1.385], [-.40, 1.405], [-.95, 1.385], [-1.34, 1.325], [-1.55, 1.225], [-1.75, 1.03], [-1.85, .93], [-1.945, .82], [-2.0, .66], [-2.027, .48], [-2.015, .32], [-1.98, .24]],
      wid: [[.20, .80], [.34, .84], [.55, .862], [.72, .868], [.86, .850], [.95, .822], [1.10, .752], [1.28, .668], [1.36, .625], [1.42, .60]],
      tuck: [.19, 1.35, .15, 1.35], rise: .05, bow: [.27, 1.35, .17, -1.35], crown: x => x > 1 ? .04 : x > .2 ? .016 : .03, rad: x => x > 1.1 ? .09 : x > .2 ? .06 : x > -1.5 ? .085 : .07,
      hz: [.60, .665, .054], tz: [.64, .79, .70, .88], front: [2.14, .38], rear: [-2.04, .50, 0]
    }
  },
  // wspólny układ kabiny (wszystkie są prawie tej samej wielkości)
  rig(D) { return { like: 'e36', mid: 0, H: [[D.top[3][0] - .05, D.hz[1], D.hz[0]], [D.top[3][0] - .05, D.hz[1], D.hz[0] - .12]], TL: [D.rear[0] + .06, (D.tz[2] + D.tz[3]) / 2, D.tz[0] + .04], EX: D.ex || [[D.rear[0], .24, -.42]], sw: [.27, .755, -.31, .36], clu: [.455, .925, -.31, .30, -.25], eye: [-.27, 1.135, -.31], shift: [.14, .52, 0], mir: [.30, 1.225, 0], con: [.50, .72, 0], hood: 1, roofY: 1.31 }; },
  art: {
    micra: {
      side(a) {
        const G = SmallCar.GL, PL = SmallCar.PL, ln = '#26282b';
        a.poly([[.83, .955], [.50, 1.185], [.27, 1.325], [.04, 1.352], [-.02, 1.352], [-.02, .945]], PL); a.poly([[.66, .985], [.47, 1.165], [.255, 1.302], [.03, 1.325], [.03, .97]], G); a.poly([[-.0, .945], [-.0, 1.352], [-.44, 1.360], [-.44, .945]], PL); a.poly([[.05, .97], [.05, 1.325], [-.38, 1.332], [-.38, .965]], G);
        a.poly([[-.50, .950], [-.50, 1.352], [-.90, 1.338], [-1.14, 1.27], [-1.32, 1.06], [-1.30, .985], [-1.20, .955]], PL); a.poly([[-.535, .975], [-.535, 1.325], [-.89, 1.310], [-1.11, 1.25], [-1.275, 1.06], [-1.25, 1.0], [-1.17, .98]], G);
        a.line([[.80, .95], [.81, .60], [.74, .34], [.62, .28], [-.44, .28], [-.47, .60], [-.46, 1.35]], ln, .008); a.box(-.42, .855, -.27, .892, PL, .015); a.box(-1.78, .46, 1.78, .50, PL, .01); a.box(-.84, .20, .84, .255, PL);
        a.line([[1.52, .56], [1.9, .59]], ln, .006); a.line([[-1.50, .57], [-1.85, .59]], ln, .006); a.box(1.08, .665, 1.14, .69, '#e8942a', .01); a.box(-1.36, .82, -1.24, .91, ln, .03); a.box(-1.353, .827, -1.247, .903, '#00000000', .03);
        a.poly([[1.56, .725], [1.76, .715], [1.9, .66], [1.9, .60], [1.62, .63]], '#dfa257'); a.poly([[-1.58, .87], [-1.9, .89], [-1.9, .69], [-1.64, .69]], '#8c1013');
      },
      front(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.70, .965], [-.505, 1.385], [.505, 1.385], [.70, .965]], PL); a.poly([[-.645, 1.0], [-.475, 1.35], [.475, 1.35], [.645, 1.0]], G); a.line([[.56, .992], [.04, 1.03]], '#101112', .014); a.line([[-.02, .992], [-.52, 1.03]], '#101112', .014);
        for (const s of [-1, 1]) { const m = P => P.map(p => [p[0] * s, p[1]]); a.poly(m([[.36, .635], [.40, .705], [.52, .738], [.68, .735], [.80, .70], [.80, .60], [.62, .592], [.42, .60]]), '#2a2d30'); a.poly(m([[.375, .637], [.41, .695], [.52, .726], [.66, .724], [.66, .606], [.43, .61]]), '#c9d0d5'); a.poly(m([[.67, .724], [.80, .692], [.80, .61], [.67, .606]]), '#dfa257'); a.disc(s * .555, .665, .052, '#8d959b'); a.disc(s * .555, .665, .041, '#f4f7f9'); a.disc(s * .57, .36, .045, '#dfe5e9'); }
        a.box(-.25, .645, .25, .70, '#c6cbd0', .025); a.box(-.235, .655, .235, .69, PL, .018); a.disc(0, .672, .042, '#d5dade'); a.disc(0, .672, .032, '#33373b'); a.box(-.055, .663, .055, .681, '#d5dade', .004); a.text('NISSAN', 0, .672, .013, '#1a1c1e', 1.0);
        a.box(-.80, .46, .80, .505, PL); a.box(-.40, .27, .40, .335, PL, .02); for (const y of [.29, .31]) a.box(-.38, y - .003, .38, y + .003, '#3b3e42');
      },
      hood(a) { for (const s of [-1, 1]) a.line([[s * .66, .9], [s * .62, 1.3], [s * .50, 1.62]], '#26282b', .007); a.box(-.62, .86, .62, .93, SmallCar.PL); },
      rear(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.60, .985], [-.50, 1.31], [.50, 1.31], [.60, .985]], PL); a.poly([[-.565, 1.01], [-.47, 1.285], [.47, 1.285], [.565, 1.01]], G); a.line([[.02, 1.015], [.34, 1.06]], '#101112', .014);
        for (const s of [-1, 1]) { a.box(s * .575, .685, s * .85, .895, '#8c1013', .04); a.box(s * .595, .765, s * .85, .815, '#e39a3c'); a.line([[s * .56, .60], [s * .565, .98]], '#26282b', .007); } a.box(-.17, .80, .17, .835, PL, .01); a.text('MICRA', -.40, .73, .045, '#d9dde0', 1.1); a.text('NISSAN', .38, .73, .04, '#d9dde0', 1.1); a.line([[-.80, .60], [.80, .60]], '#26282b', .007); a.box(-.80, .435, -.30, .475, PL); a.box(.30, .435, .80, .475, PL); a.box(-.80, .20, .80, .28, PL);
      }
    },
    polo: {
      side(a) {
        const G = SmallCar.GL, PL = SmallCar.PL, ln = '#26282b';
        a.poly([[.90, .945], [.58, 1.165], [.31, 1.330], [.08, 1.352], [-.40, 1.362], [-.44, .935]], PL); a.poly([[.70, .975], [.545, 1.145], [.295, 1.305], [.08, 1.326], [-.385, 1.335], [-.395, .960]], G); a.line([[.56, .97], [.56, 1.13]], PL, .022);
        a.poly([[-.50, .940], [-.49, 1.360], [-1.05, 1.348], [-1.29, 1.30], [-1.40, 1.02], [-1.33, .950]], PL); a.poly([[-.535, .965], [-.525, 1.333], [-1.04, 1.322], [-1.255, 1.278], [-1.355, 1.03], [-1.30, .975]], G);
        a.line([[.87, .94], [.87, .58], [.80, .34], [.68, .28], [-.46, .28], [-.49, .60], [-.47, 1.36]], ln, .008); a.box(-.44, .845, -.28, .880, PL, .008); a.box(-1.72, .475, 1.86, .515, PL, .006); a.box(-.86, .20, .86, .265, PL); a.line([[1.86, .775], [-1.66, .80]], ln, .005);
        a.poly([[1.53, .47], [2.0, .47], [2.0, .20], [1.53, .20]], PL); a.poly([[-1.53, .50], [-2.0, .50], [-2.0, .20], [-1.53, .20]], PL); a.box(1.12, .665, 1.18, .69, '#e8942a', .006); a.box(-1.42, .80, -1.29, .90, ln, .012); a.box(-1.413, .807, -1.297, .893, '#00000000', .012);
        a.poly([[1.72, .73], [2.0, .73], [2.0, .60], [1.74, .60]], '#dfa257'); a.poly([[-1.58, .915], [-2.0, .915], [-2.0, .71], [-1.61, .71]], '#8c1013');
      },
      front(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.745, .955], [-.565, 1.385], [.565, 1.385], [.745, .955]], PL); a.poly([[-.69, .99], [-.535, 1.352], [.535, 1.352], [.69, .99]], G); a.line([[.60, .982], [.04, 1.02]], '#101112', .015); a.line([[-.02, .982], [-.58, 1.02]], '#101112', .015);
        a.box(-.81, .595, .81, .742, PL); for (const s of [-1, 1]) { a.box(s * .425, .607, s * .70, .728, '#cfd6da', .014); a.disc(s * .585, .667, .054, '#8d959b'); a.disc(s * .585, .667, .043, '#f5f8fa'); a.box(s * .71, .607, s * .85, .728, '#dfa257', .01); a.disc(s * .60, .345, .042, '#dfe5e9'); }
        for (const y of [.625, .650, .675, .700]) a.box(-.405, y - .004, .405, y + .004, '#3c4045'); a.disc(0, .667, .062, '#cfd4d8'); a.disc(0, .667, .053, '#17191b'); a.line([[-.030, .704], [0, .671], [.030, .704]], '#cfd4d8', .008); a.line([[-.045, .682], [-.021, .627], [0, .663], [.021, .627], [.045, .682]], '#cfd4d8', .008);
        a.box(-.85, .20, .85, .505, PL); for (const y of [.27, .295, .32]) a.box(-.42, y - .004, .42, y + .004, '#3b3e42');
      },
      hood(a) {
        for (const s of [-1, 1]) a.line([[s * .70, .9], [s * .69, 1.4], [s * .62, 1.78]], '#26282b', .007); a.box(-.66, .86, .66, .97, SmallCar.PL);
        // trzy paski i napis, do czytania, gdy stoi się przed autem
        const g = a.g; g.save(); g.translate(0, 1.36); g.scale(a.dir * .0066, .0066); g.fillStyle = SmallCar.LOGO; for (const [x, l] of [[-31, 21], [-6, 41], [19, 61]]) { const b = 20, k = l - b / 2; g.beginPath(); g.moveTo(x, 16); g.lineTo(x + b, 16); g.lineTo(x + b - l / 2, 16 - l * .866); g.lineTo(x - k / 2, 16 - k * .866); g.closePath(); g.fill(); } g.font = '700 32px Bahnschrift,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('adidas', 0, 38); g.restore();
      },
      rear(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.66, .965], [-.575, 1.335], [.575, 1.335], [.66, .965]], PL); a.poly([[-.625, .99], [-.545, 1.31], [.545, 1.31], [.625, .99]], G); a.line([[.02, .995], [.38, 1.045]], '#101112', .015);
        for (const s of [-1, 1]) { a.box(s * .625, .71, s * .9, .915, '#8c1013', .012); a.box(s * .64, .775, s * .9, .82, '#e7e2dc'); a.box(s * .64, .85, s * .9, .90, '#c9661e'); a.line([[s * .61, .56], [s * .615, .96]], '#26282b', .007); } a.disc(0, .845, .045, '#cfd4d8'); a.disc(0, .845, .037, '#17191b'); a.line([[-.021, .870], [0, .848], [.021, .870]], '#cfd4d8', .006); a.line([[-.031, .855], [-.015, .817], [0, .842], [.015, .817], [.031, .855]], '#cfd4d8', .006); a.text('Polo', -.42, .77, .05, '#d9dde0', 1.1); a.box(-.9, .20, .9, .455, PL); a.line([[-.85, .60], [.85, .60]], '#26282b', .007);
      }
    },
    astra: {
      side(a) {
        const G = SmallCar.GL, PL = SmallCar.PL, ln = '#26282b';
        a.poly([[1.02, .965], [.70, 1.180], [.41, 1.345], [.20, 1.385], [-.36, 1.400], [-.36, .955]], PL); a.poly([[.80, .990], [.665, 1.150], [.395, 1.315], [.19, 1.355], [-.325, 1.370], [-.325, .98]], G);
        a.poly([[-.40, .955], [-.40, 1.400], [-1.08, 1.392], [-1.12, 1.10], [-1.06, .960]], PL); a.poly([[-.435, .98], [-.435, 1.368], [-1.045, 1.360], [-1.080, 1.10], [-1.035, .985]], G); a.poly([[-1.15, .962], [-1.13, 1.390], [-1.66, 1.360], [-1.80, 1.300], [-1.90, 1.06], [-1.86, .975]], PL); a.poly([[-1.185, .988], [-1.165, 1.358], [-1.645, 1.330], [-1.765, 1.275], [-1.855, 1.07], [-1.83, 1.0]], G);
        a.line([[.99, .955], [1.00, .60], [.93, .34], [.82, .28], [-.35, .28], [-.38, .60], [-.38, 1.40]], ln, .008); a.line([[-.38, .28], [-.86, .28], [-.98, .52], [-1.10, .72], [-1.13, 1.0]], ln, .008); a.box(-.30, .85, -.13, .885, PL, .012); a.box(-1.05, .855, -.88, .89, PL, .012); a.box(-1.0, .20, 1.0, .26, PL); a.box(-1.98, .50, 2.02, .54, PL, .01);
        a.line([[1.68, .57], [2.15, .60]], ln, .006); a.line([[-1.70, .60], [-2.12, .62]], ln, .006); a.box(1.22, .665, 1.28, .69, '#e8942a', .01); a.box(-1.60, .80, -1.48, .90, ln, .02); a.box(-1.593, .807, -1.487, .893, '#00000000', .02); a.text('1.6', -1.72, .68, .035, '#d9dde0', 1);
        a.poly([[1.80, .775], [2.02, .735], [2.16, .68], [2.16, .60], [1.90, .61]], '#cfd6da'); a.poly([[-1.99, 1.03], [-2.2, 1.05], [-2.2, .79], [-1.99, .79]], '#8c1013');
      },
      front(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.765, .975], [-.58, 1.415], [.58, 1.415], [.765, .975]], PL); a.poly([[-.715, 1.01], [-.55, 1.385], [.55, 1.385], [.715, 1.01]], G); a.line([[.62, 1.0], [.04, 1.04]], '#101112', .015); a.line([[-.02, 1.0], [-.60, 1.04]], '#101112', .015);
        for (const s of [-1, 1]) { const m = P => P.map(p => [p[0] * s, p[1]]); a.poly(m([[.37, .60], [.40, .70], [.56, .745], [.86, .765], [.86, .615], [.60, .588]]), '#2a2d30'); a.poly(m([[.39, .612], [.415, .692], [.57, .732], [.75, .745], [.75, .612], [.60, .600]]), '#cdd4d8'); a.poly(m([[.76, .745], [.86, .752], [.86, .625], [.76, .613]]), '#dfa257'); a.disc(s * .60, .665, .055, '#8d959b'); a.disc(s * .60, .665, .044, '#f4f7f9'); a.disc(s * .62, .345, .042, '#dfe5e9'); }
        a.box(-.35, .610, .35, .705, PL, .03); a.box(-.34, .645, .34, .672, '#cfd4d8', .01); a.disc(0, .660, .055, '#cfd4d8'); a.disc(0, .660, .042, PL); a.line([[-.05, .648], [.012, .652], [-.012, .668], [.05, .672]], '#cfd4d8', .010);
        a.box(-.84, .49, .84, .53, PL); a.box(-.46, .26, .46, .335, PL, .02); for (const y of [.285, .31]) a.box(-.44, y - .003, .44, y + .003, '#3b3e42');
      },
      hood(a) { for (const s of [-1, 1]) a.line([[s * .74, 1.02], [s * .68, 1.5], [s * .44, 1.92]], '#26282b', .007); a.box(-.68, .93, .68, 1.03, SmallCar.PL); },
      rear(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.655, 1.01], [-.585, 1.365], [.585, 1.365], [.655, 1.01]], PL); a.poly([[-.62, 1.035], [-.555, 1.34], [.555, 1.34], [.62, 1.035]], G); a.line([[.02, 1.04], [.40, 1.09]], '#101112', .015);
        for (const s of [-1, 1]) { a.poly([[s * .655, .79], [s * .68, 1.12], [s * .88, 1.10], [s * .88, .79]], '#8c1013'); a.box(s * .665, .89, s * .88, .945, '#e7e2dc'); a.box(s * .67, .955, s * .88, 1.0, '#c9661e'); a.line([[s * .64, .57], [s * .645, 1.0]], '#26282b', .007); }
        a.box(-.30, .80, .30, .845, PL, .01); a.disc(0, .925, .048, '#cfd4d8'); a.disc(0, .925, .037, PL); a.line([[-.045, .913], [.011, .917], [-.011, .933], [.045, .937]], '#cfd4d8', .009); a.text('ASTRA', -.42, .72, .042, '#d9dde0', 1.1); a.line([[-.85, .60], [.85, .60]], '#26282b', .007); a.box(-.88, .42, -.30, .46, PL); a.box(.30, .42, .88, .46, PL); a.box(-.88, .20, .88, .28, PL);
      }
    },
    a3: {
      side(a) {
        const G = SmallCar.GL, PL = SmallCar.PL, ln = '#26282b';
        a.poly([[.95, .935], [.62, 1.145], [.32, 1.300], [.09, 1.338], [-.44, 1.350], [-.50, .925]], PL); a.poly([[.74, .962], [.59, 1.120], [.305, 1.272], [.085, 1.309], [-.41, 1.320], [-.46, .950]], G); a.line([[.60, .955], [.60, 1.11]], PL, .022);
        a.poly([[-.54, .925], [-.48, 1.350], [-.96, 1.332], [-1.28, 1.268], [-1.52, 1.10], [-1.55, 1.0], [-1.45, .945]], PL); a.poly([[-.575, .950], [-.52, 1.320], [-.95, 1.303], [-1.26, 1.243], [-1.475, 1.09], [-1.495, 1.01], [-1.42, .970]], G);
        a.line([[.93, .93], [.94, .58], [.87, .34], [.75, .28], [-.44, .28], [-.50, .60], [-.50, .93]], ln, .008); a.box(-.44, .835, -.26, .868, PL, .012); a.box(-.90, .20, .90, .25, PL); a.box(-1.86, .455, 1.92, .485, PL, .006); a.line([[1.92, .775], [-1.82, .80]], ln, .004);
        a.box(1.20, .665, 1.26, .69, '#e8942a', .008); a.disc(-1.50, .82, .062, ln); a.g.save(); a.g.globalCompositeOperation = 'destination-out'; a.disc(-1.50, .82, .055, '#000'); a.g.restore();
        a.poly([[1.84, .745], [2.14, .69], [2.14, .60], [1.90, .605]], '#cfd6da'); a.poly([[-1.76, .895], [-2.1, .895], [-2.1, .69], [-1.84, .69]], '#8c1013');
      },
      front(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.775, .955], [-.60, 1.375], [.60, 1.375], [.775, .955]], PL); a.poly([[-.725, .99], [-.57, 1.345], [.57, 1.345], [.725, .99]], G); a.line([[.62, .98], [.04, 1.02]], '#101112', .015); a.line([[-.02, .98], [-.60, 1.02]], '#101112', .015);
        for (const s of [-1, 1]) { const m = P => P.map(p => [p[0] * s, p[1]]); a.poly(m([[.36, .605], [.37, .715], [.62, .738], [.87, .728], [.87, .615], [.62, .595]]), '#2a2d30'); a.poly(m([[.375, .617], [.385, .704], [.62, .725], [.74, .722], [.74, .611], [.62, .607]]), '#cdd4d8'); a.poly(m([[.75, .720], [.87, .714], [.87, .626], [.75, .613]]), '#e9ecee'); a.disc(s * .60, .665, .052, '#8d959b'); a.disc(s * .60, .665, .042, '#f5f8fa'); a.disc(s * .60, .330, .040, '#dfe5e9'); }
        a.poly([[-.31, .725], [.31, .725], [.27, .585], [-.27, .585]], '#c6cbd0'); a.poly([[-.295, .715], [.295, .715], [.258, .595], [-.258, .595]], PL); for (const y of [.615, .635, .675, .695]) a.box(-.27, y - .003, .27, y + .003, '#3c4045'); for (const x of [-.066, -.022, .022, .066]) { a.g.beginPath(); a.g.arc(x, .655, .029, 0, 7); a.g.strokeStyle = '#d5dade'; a.g.lineWidth = .009; a.g.stroke(); }
        a.box(-.86, .455, .86, .485, PL); a.box(-.42, .255, .42, .345, PL, .02); for (const y of [.28, .30, .32]) a.box(-.40, y - .003, .40, y + .003, '#3b3e42');
      },
      hood(a) { for (const s of [-1, 1]) a.line([[s * .74, .95], [s * .68, 1.45], [s * .40, 1.92]], '#26282b', .007); a.box(-.69, .87, .69, .97, SmallCar.PL); },
      rear(a) {
        const G = SmallCar.GL, PL = SmallCar.PL; a.poly([[-.645, .995], [-.55, 1.29], [.55, 1.29], [.645, .995]], PL); a.poly([[-.61, 1.02], [-.525, 1.265], [.525, 1.265], [.61, 1.02]], G); a.line([[.02, 1.025], [.38, 1.07]], '#101112', .015);
        for (const s of [-1, 1]) { a.box(s * .60, .69, s * .9, .895, '#8c1013', .02); a.box(s * .62, .765, s * .74, .815, '#e7e2dc'); a.box(s * .75, .765, s * .9, .815, '#c9661e'); a.line([[s * .585, .56], [s * .59, .95]], '#26282b', .007); }
        for (const x of [-.075, -.025, .025, .075]) { a.g.beginPath(); a.g.arc(x, .855, .033, 0, 7); a.g.strokeStyle = '#d5dade'; a.g.lineWidth = .009; a.g.stroke(); } a.text('A3', -.44, .745, .048, '#d9dde0', 1.1); a.box(-.18, .765, .18, .795, PL, .01); a.line([[-.86, .60], [.86, .60]], '#26282b', .007); a.box(-.88, .425, -.30, .455, PL); a.box(.30, .425, .88, .455, PL); a.box(-.88, .20, .88, .27, PL);
      }
    }
  },
  // obrazek z detalami: przezroczysty tam, gdzie ma być lakier. Jeden na model, wspólny dla wszystkich aut
  skins: {},
  skin(id) {
    if (this.skins[id]) return this.skins[id]; const { S, F } = CopCar, N = TOUCH ? 1024 : 2048, A = this.art[id]; const t = canvasTex(N, N, g => {
      const k = N / 2048; g.lineJoin = 'round'; g.clearRect(0, 0, N, N);
      const region = (x, y, w, h, ox, oy, sx, sy, f) => { g.save(); g.beginPath(); g.rect(x * k, y * k, w * k, h * k); g.clip(); g.setTransform(sx * k, 0, 0, -sy * k, ox * k, oy * k); const path = P => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }; f({
        g, dir: Math.sign(sx), poly: (P, c) => { path(P); g.closePath(); g.fillStyle = c; g.fill(); }, line: (P, c, w) => { path(P); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, disc: (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
        box: (x0, y0, x1, y1, c, r = 0) => { g.save(); if (c === '#00000000') { g.globalCompositeOperation = 'destination-out'; c = '#000'; } g.fillStyle = c; g.beginPath(); g.roundRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), r); g.fill(); g.restore(); },
        text: (t, x, y, h, c, sq = 1) => { g.save(); g.translate(x, y); g.scale(Math.sign(sx) * h / 100 * sq, -h / 100); g.fillStyle = c; g.font = '700 132px Bahnschrift,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 6); g.restore(); }
      }); g.restore(); };
      region(0, 0, 2048, 760, 1024, 2 * S, S, S, A.side); region(0, 760, 2048, 760, 1024, 760 + 2 * S, -S, S, A.side); region(0, 1520, 570, 528, 285, 1520 + 1.96 * F, -F, F, A.front); region(570, 1520, 570, 528, 855, 1520 + 1.96 * F, F, F, A.rear); region(1140, 1520, 570, 528, 1425, 1530 - .85 * F, -F, -F, A.hood);
    }); return this.skins[id] = t;
  },
  HEAD: 'varying vec2 vSk;uniform sampler2D tSk;\nfloat glassy(vec4 k){return k.a>.5&&max(k.r,max(k.g,k.b))<.0050?1.:0.;}\n',
  // lakier jak w innych autach (brud, rdza, śnieg), na nim detale z obrazka, a w miejscu szyb dziury
  paint(id, cfg, tex) {
    const D = this.SP[id], col = PAINTS[cfg.paint][1], lvl = cfg.gruz ?? 1, m = CarModel.paint(col, lvl, D.geo.wb, tex.rustD), old = m.onBeforeCompile, c = new T.Color(col), dark = lvl === 2 || c.r * .3 + c.g * .6 + c.b * .1 < .22; m.userData.u.tSk = { value: this.skin(id) }; m.userData.u.uLogo = { value: new T.Color(dark ? 0xf2f4f5 : 0x08090a) };
    m.onBeforeCompile = s => {
      old.call(m, s); s.vertexShader = 'varying vec2 vSk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSk=uv;');
      s.fragmentShader = this.HEAD + 'uniform vec3 uLogo;\n' + s.fragmentShader.replace('vec3 op=vO+20.;', 'vec4 sk=texture2D(tSk,vSk);if(glassy(sk)>.5)discard;float lg=sk.a*step(.5,sk.g)*step(sk.r,.3)*step(sk.b,.3);vec3 op=vO+20.;').replace('float dt=clamp(', 'diffuseColor.rgb=mix(diffuseColor.rgb,mix(sk.rgb,uLogo,step(.001,lg)),sk.a);float pz=sk.a*(1.-smoothstep(.022,.040,max(sk.r,max(sk.g,sk.b))));\nfloat dt=clamp(')
        .replace('gMt=max(dt,max(rs,sw));', 'diffuseColor.rgb=mix(diffuseColor.rgb,uLogo,lg*.8);gMt=max(max(dt,pz*.75),max(rs,sw*(1.-lg*.8)));');
    }; m.customProgramCacheKey = () => 'small'; return m;
  },
  glass(id) {
    const m = new T.MeshStandardMaterial({ color: 0x05080a, roughness: .05, metalness: 0, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide }), t = { value: this.skin(id) };
    m.onBeforeCompile = s => { s.uniforms.tSk = t; s.vertexShader = 'varying vec2 vSk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSk=uv;'); s.fragmentShader = this.HEAD + s.fragmentShader.replace('#include <map_fragment>', 'if(glassy(texture2D(tSk,vSk))<.5)discard;'); }; m.customProgramCacheKey = () => 'smallglass'; return m;
  },
  // spód podnosi się przy zderzakach razem z blachą, żeby spod nich nie wystawał
  lift(g, D) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = clamp((Math.abs(P.getX(i)) - 1.45) / .3, 0, 1); if (P.getY(i) < D.base + .1) P.setY(i, P.getY(i) + .07 * k); } return g; },
  shells: {}, // blachy liczone raz na model; wgniecenia i tak robią własną kopię
  build(cfg, opt = {}) {
    const id = cfg.car, D = this.SP[id], R = this.rig(D), M = CarModel.shared(), root = new T.Group(), body = new T.Group(), S = p => V3(p[0], p[1], p[2]); root.add(body);
    const H = this.shells[id] ||= (() => { const { g, edge } = CopCar.shell(D), ds = (z, y, r) => (u, v) => { const a = u * 6.2832, q = .02 + v * .98; return [z + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; }, tz = D.tz; return { g, under: this.lift(CopCar.under(D, edge), D), hl: T.mergeGeometries([-1, 1].map(s => CopCar.hug(g, ds(D.hz[0] * s, D.hz[1], D.hz[2] * .8), 14, 2, true))), tl: T.mergeGeometries([-1, 1].map(s => CopCar.hug(g, (u, v) => [s * lerp(tz[0], tz[1], u), lerp(tz[2] + .11, tz[3] - .01, v)], 4, 5, false))) }; })();
    const paint = this.paint(id, cfg, opt.tex), gm = this.glass(id), hm = new T.MeshStandardMaterial({ color: 0xdfe5ea, emissive: 0xfff1d8, emissiveIntensity: 0, roughness: .15 }), tm = new T.MeshStandardMaterial({ color: 0x7a0406, emissive: 0xff0a04, emissiveIntensity: 0, roughness: .25 }), pl = new T.MeshStandardMaterial({ color: 0x141517, roughness: .72, side: T.DoubleSide }), hole = new T.MeshStandardMaterial({ color: 0x060607, roughness: 1, side: T.DoubleSide });
    const m = { root, body, wheels: [], glass: [gm], tail: [tm], head: [hm], paint, cfg, panels: [] }, add = (ge, mt, sh = true) => { const q = new T.Mesh(ge, mt); q.castShadow = sh; q.receiveShadow = true; body.add(q); return q; };
    m.panels.push(add(H.g, paint)); { const q = add(H.g, gm, false); q.renderOrder = 2; q.receiveShadow = false; m.panels.push(q); } add(H.under, hole); add(H.hl, hm, false); add(H.tl, tm, false);
    // lusterka, wydech, deska, fotele
    const w = D.geo.w, bits = [], put = (ge, x, y, z, rz = 0) => { ge = ge.index ? ge.toNonIndexed() : ge; if (rz) ge.rotateZ(rz); ge.translate(x, y, z); bits.push(ge); };
    for (const s of [-1, 1]) { put(new T.SphereGeometry(1, 14, 10).scale(.06, .055, .085), .66, 1.0, s * (w + .055)); put(new T.BoxGeometry(.04, .03, .09), .66, .97, s * (w - .02)); } for (const [x, y, z] of D.ex || [[D.rear[0] - .04, .235, -.42]]) { const r = D.ex ? .05 : .028; put(new T.CylinderGeometry(r, r, .16, 12, 1, !!D.ex).rotateZ(Math.PI / 2), x + .08, y, z); } if (D.lip) put(new T.BoxGeometry(.10, .016, 1.36), D.lip[0], D.lip[1], 0, -.12); put(new T.CylinderGeometry(.003, .005, .34, 5), { polo: -1.22, astra: -1.55, a3: -1.05 }[id] ?? .20, id === 'astra' ? 1.56 : 1.52, 0, .55);
    put(new T.BoxGeometry(.42, .16, 1.30), .60, .80, 0, -.10); put(new T.BoxGeometry(.30, .30, 1.26), .66, .62, 0); put(new T.BoxGeometry(1.0, .16, .22), .10, .40, 0); for (const z of [-.31, .31]) { put(new T.BoxGeometry(.48, .14, .44), -.22, .46, z, .08); put(new T.BoxGeometry(.13, .58, .43), -.50, .78, z, .20); put(new T.BoxGeometry(.09, .15, .24), -.60, 1.12, z, .15); } put(new T.BoxGeometry(.44, .16, 1.16), -.98, .50, 0, .08); put(new T.BoxGeometry(.13, .44, 1.14), -1.24, .74, 0, .22);
    add(T.mergeGeometries(bits.map(q => { const o = new T.BufferGeometry(); o.setAttribute('position', q.attributes.position); o.setAttribute('normal', q.attributes.normal); return o; })), pl);
    // tablice
    const pt = new T.MeshStandardMaterial({ map: CarModel.plateTex(cfg.plate || 'RZE 0GRUZ'), roughness: .5 }), ph = new T.PlaneGeometry(.52, .114), f = new T.Mesh(ph.clone().rotateY(Math.PI / 2), pt); f.position.set(D.front[0], D.front[1], 0); body.add(f); const rp = m.pl = new T.Mesh(ph.clone().rotateY(-Math.PI / 2), pt); rp.position.set(D.rear[0], D.rear[1], 0); rp.rotation.z = D.rear[2]; body.add(rp);
    // koła: w Micrze i Astrze stalówki, w Polo i A3 alufelgi, nieco mniejsze niż w dużych autach
    const W = CopCar.wheel(id === 'micra' || id === 'astra' ? 't4' : 'kia'), k = D.wk || .93, y = .322 * k, tyre = new T.MeshStandardMaterial({ color: 0x131314, roughness: .92 }), rc = { blk: 0x18181b, gold: 0xd09a30, white: 0xffffff }[cfg.rims]; if (D.rim) { W.rm.map.dispose(); W.rm.map = this.rim(); } if (rc !== undefined) { W.rm.color.setHex(rc); if (cfg.rims === 'white') { W.rm.metalness = 0; W.rm.emissive.setHex(0x1c1c1c); } }
    for (const [x, z] of [[1, -1], [1, 1], [-1, -1], [-1, 1]]) { const st = new T.Group(), sp = new T.Group(), fl = new T.Group(); st.position.set(x * D.geo.wb / 2, y, z * D.geo.tr / 2); fl.scale.setScalar(k); if (z < 0) fl.rotation.y = Math.PI; for (const [ge, mt] of [[W.ty, tyre], [W.rim, W.rm]]) { const q = new T.Mesh(ge, mt); q.castShadow = true; fl.add(q); } sp.add(fl); st.add(sp); root.add(st); st.userData = { sp, y }; m.wheels.push(st); }
    const sh = m.sh = new T.Mesh(new T.PlaneGeometry(4.45, 2.45, 15, 8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: CarModel.blob(), transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); sh.frustumCulled = false; root.add(sh);
    const gl = World.glowTex(), spr = (p, c, s) => [-1, 1].map(z => { const q = new T.Sprite(Gfx.flare(gl, c)); q.position.set(p[0] + (p[0] > 0 ? .07 : -.07), p[1], p[2] * z); q.scale.setScalar(s); q.userData.s = s; body.add(q); return q; }); m.gHead = R.H.flatMap((h, i) => [...spr(h, 0xffffff, i ? .20 : .26), ...spr(h, 0xffeccc, i ? .7 : 1.1)]); m.gTail = spr(R.TL, 0xff1a08, .6);
    m.beams = Gfx.beams(R, S); body.add(m.beams); m.exhaust = R.EX.map(S); m.eye = S(R.eye); m.headPos = S([R.H[0][0], R.H[0][1], 0]); if (!opt.simple) m.inter = CarModel.interior(cfg, R, S, body, M); return m;
  }
};
