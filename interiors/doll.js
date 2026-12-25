const R = require('./rooms.js'), { K, M, build, furnish, SKIP } = R; const S = new K.Scene();
build(S, { ceil: false, skipBase: SKIP, drapes: R.DRAPES, doors: { D1: 60, D6: [80, 80], D5: [80, 80], D4: 70, D7: 80, D8: 80, D13: 80, D9: [0, 0] } }); furnish(S, { doll: true });
const g = (x0, y0, x1, y1, z, m) => S.add(K.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]), m); g(-6000, -6000, 6600, 6800, -4.4, 'ground'); S.box(384.6, -8, -4.3, 611, 100, -.8, 'limepave', { r: .2 }); S.box(361, 589, -4.3, 578, 684, -.6, 'limepave', { r: .2 });
const L = { sun: R.sun(300, 50, .03), sunc: [2.6, 2.35, 2.0, 1], zen: [.95, .97, 1.0], hor: [1.05, 1.03, 1.0] };
S.cam('doll', { eye: [756, 1138, 1026], at: [345, 480, 20], ev: .75, pitch: 1, mm: 35, N: 64, light: L, aspect: 1.5 }); S.cam('dollplan', { eye: [391, 800, 1150], at: [391, 446, 20], ev: .75, pitch: 1, mm: 35, N: 64, light: L, aspect: 1.25 });
S.cam('dollrear', { eye: [891, -352, 1194], at: [388, 366, 20], ev: .75, pitch: 1, mm: 35, N: 64, light: L, aspect: 1.5 });
console.log('doll', S.write('sc/doll'));
