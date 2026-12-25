const { K, M, build, garden, warm } = require('./shell.js'); const S = new K.Scene(); build(S, {}); garden(S);
const L = { sun: [0, 0, 0, .008], sunc: [16, 13.2, 9.6, 1], zen: [.42, .62, 1.0], hor: [1.15, 1.12, 1.05] }; const dir = K.nrm([.5, .55, .55]); L.sun = [dir[0], -dir[1], dir[2], .008];
S.cam('living', { eye: [596, 462, 50], at: [720, 610, 50], mm: 24, light: L }); console.log(S.write('sc/t0'), S.lights.length);
