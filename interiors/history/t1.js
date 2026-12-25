const { K, M, build, garden, warm } = require('./shell.js'), F = require('./furn.js'); const S = new K.Scene(); build(S, {}); F.lights(S); garden(S); const Q = Math.PI / 2;
const at = (L, x, y, r, z) => S.add(L, null, { x, y, z: z || 0, r: (r || 0) * Q });
at(F.sofa(90, 38, { pil: [[-28, 'rust'], [27, 'linentaupe']] }), 640, 560, 3); at(F.barrel(), 672, 492, 0); at(F.lounge(), 716, 492, 0); at(F.pebbleTable(24, 14, 13), 694, 557, 1); at(F.dchair(), 735, 600, 1); at(F.dchair('leather', 26), 735, 640, 1); F.tableLamp(S, 700, 640, 0, {}); F.tree(S, 745, 660, 84, {}); at(F.dtable(60, 34, 30), 640, 640, 0); F.disc(S, 690, 557, 108); at(F.ochair(), 640, 500, 0);
const d = K.nrm([.5, .55, .55]), L = { sun: [d[0], -d[1], d[2], .008], sunc: [17, 15, 12.2, 1], zen: [.42, .62, 1.0], hor: [1.15, 1.12, 1.05] };
S.cam('living', { eye: [598, 468, 54], at: [720, 610, 50], mm: 24, light: L }); console.log(S.write('sc/t0'), S.lights.length);
