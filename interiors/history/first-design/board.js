/* material samples, lit like the rooms: wall finishes stand, floor and counter finishes lie flat */
const { K, build, materials } = require('./shell.js'), R = require('./rooms.js'); const S = new K.Scene(); materials(S, {});
const L = { sun: R.sun(200, 38, .05), sunc: [2.7, 2.4, 2.0, 1], zen: [.8, .8, .8], hor: [1.0, .97, .92] }; const list = { oak: 0, limefloor: 0, quartzite: 0, rugivory: 0, walnut: 1, walnutreed: 1, travertine: 1, plaster: 1, boucle: 1, leather: 1, bronze: 1, drapecloth: 2, linentaupe: 1 };
Object.keys(list).forEach((m, k) => { const x = 200 * k, w = 34; if (list[m] === 0) { S.box(x - w, -w, 0, x + w, w, 1, m, { g: 'x' }); S.cam(m, { eye: [x, 1, 91], at: [x, 0, 1], pitch: 1, mm: 74, N: 64, light: L, aspect: 1, title: m }); }
  else { if (list[m] === 2) S.add(K.drape(x - w, 0, x + w, 0, 0, 60, { sd: 3 }), m); else S.box(x - w, -2, 0, x + w, 0, 60, m, { g: 'z', r: .05 }); if (m === 'travertine') { } S.box(x - w - 60, -6, -1, x + w + 60, 90, -.1, 'plaster'); S.cam(m, { eye: [x, 90, 30], at: [x, 0, 30], mm: m === 'boucle' || m === 'linentaupe' || m === 'leather' ? 150 : 74, N: 64, light: L, aspect: 1, title: m }); } });
console.log('board', S.write('sc/board'));
