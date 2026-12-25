/* The house as numbers. Every view (plan, 3D, walkthrough, check, schedules) is drawn from build(params, scheme).
   Source: permit drawing set dated 11/19/2026, sheets A1.1 (existing) and A2.1 (remodel), read as vectors at 1/4 in = 1 ft.
   Units: inches, to 0.1. Origin: X = 0 at the garage west face of stud, Y = 0 at the tub alcove north face of stud.
   +X runs right on the sheet, +Y runs down the sheet, +Z is up. Sheet up is northwest (plot plan A0.2).
   Walls are drawn face of stud to face of stud, as the sheet dimensions them. Finished room sizes take off 1/2 in gypsum per wall. */
(function (root) {
'use strict';
const FRAME_ALL = { x0: 0, y0: -60, x1: 870, y1: 878.9 }, PEAK = 150;
const GYP = .5, FRAME = .75, OH = 29.3; /* gypsum per face, door frame per jamb, roof overhang from S2.1 */

/* Openings: a..b along the wall (framed opening). Kinds:
   win window · slide sliding glass door · door single swing · dbl pair of swings · pocket · cased no door · garage overhead door · fire firebox
   hinge: which end the hinge is on (a|b). into: side the leaf swings to (n|s|e|w). c: size code on the sheet. z: [sill, head]. zs: where the height came from. */
const W = (id, x0, y0, x1, y1, t, open, o) => Object.assign({ id, x0, y0, x1, y1, t, ext: /^x/.test(t), open: open || [] }, o || {});
const TYPES = { i4: 'Interior, 2x4 stud', i6: 'Interior, 2x6 stud', x4: 'Exterior, 2x4 stud', x6: 'Exterior, 2x6 stud', f6: 'Garage separation, 2x6 stud' };
const win = (id, a, b, c, h, n, o) => Object.assign({ id, k: 'win', a, b, c, z: [90 - h, 90], n }, o || {});
const dr = (id, k, a, b, c, into, hinge, n, o) => Object.assign({ id, k, a, b, c, into, hinge, z: [0, 92], n }, o || {});
const walls = r => [
  ...(r ? [W('N1', 75.3, 16.7, 384.6, 22.2, 'x6', [
      win('W01', 88.1, 148.1, '5040FX + 5020LS', 72, 'Primary bath windows W01 and W06', { tr: 66 }),
      { id: 'W02', k: 'slide', a: 258.4, b: 367.9, c: '9078SGD', z: [0, 92], n: 'Primary bedroom sliding door' }])]
    : [W('TN', 75.3, 0, 159.2, 4.4, 'x4', [win('E1', 84.6, 150.6, '5660FX atrium', 72, 'Primary bath atrium window', { note: 'Atrium unit. Its sloped glass top is not modeled.' })]),
      W('TW', 75.3, 0, 79.8, 17.2, 'x4'), W('TE', 154.6, 0, 159.2, 22.2, 'x4'),
      W('N1', 154.6, 16.7, 384.6, 22.2, 'x6', [{ id: 'W02', k: 'slide', a: 258.4, b: 367.9, c: '9078SGD', z: [0, 92], n: 'Primary bedroom sliding door' }])]),
  W('W', 75.3, r ? 16.7 : 17.2, 80.8, 626, 'x6', [win('W15A', 354.9, 450.9, '8056LS', 66, 'Bedroom 2 window'), win('W15B', 491.8, 587.8, '8056LS', 66, 'Bedroom 3 window')]),
  W('PE', 379, 16.7, 384.6, 105.5, 'x6', [win('W03', 25.9, 95.9, '51076FX', 90, 'Primary bedroom side window')]),
  W('N2', 379, 100, 611.4, 105.5, 'x6', [win('W04', 388.7, 436.7, '4076FX', 90, 'Primary bedroom north window'),
    { id: 'W05', k: 'slide', a: 450.7, b: 596.2, c: '12078SGD', z: [0, 92], n: 'Family room sliding door', np: 4 }]),
  r ? W('KW', 605.9, 69.5, 611.4, 105.5, 'x6', [win('W14', 77.9, 95.9, '1646FX', 54, 'Kitchen side window')]) : W('KW', 606, 70, 611.4, 105.5, 'x6', [win('W14', 78.7, 96.7, '1646SH', 54, 'Kitchen side window')]),
  r ? W('KN', 605.9, 69.5, 774, 74.9, 'x6', [win('W16', 617.3, 765.3, '2046SC + 8046FX + 2046SC', 54, 'Kitchen windows W17, W16, W17', { lights: [24, 100, 24] })])
    : W('KN', 606, 70, 774, 74.6, 'x4', [win('E2', 639.6, 765.3, '10646 atrium', 54, 'Kitchen atrium window', { note: 'Atrium unit. Its sloped glass top is not modeled.' })]),
  W('E', 768.5, r ? 69.5 : 70, 774, 688, 'x6', [win('W13', 244.1, 316.1, '60410FX', 58, 'Kitchen east window'), win('W10', 339.5, 435.5, '8060RS', 72, 'Dining window'),
    win('W09', 459.5, 519.5, '5076FX', 90, 'Living window, left of fireplace'), { id: 'FP1', k: 'fire', a: 539.1, b: 575.1, z: [6, 38], n: 'Living room firebox' },
    win('W08', 594.9, 678.9, '7060FX', 72, 'Living window, right of fireplace')]),
  W('LS', 683.4, 682.4, 774, 688, 'x6', [win('W07', 693.4, 765.4, '6060FX', 72, 'Living front window')]),
  W('LJ', 683.4, 682.4, 689, 700.3, 'x6'), W('LB', 582, 694.8, 689, 700.3, 'x6'), W('LW', 582, 583.5, 587.4, 700.3, 'x6'),
  W('FR', 357.4, 583.5, 587.4, 589, 'x6', [win('W12', 385, 481, '8060TS', 72, 'Office window', { lights: [24, 48, 24] }),
    dr('D1', 'door', 513.2, 556.7, '3678SC', 'n', 'a', 'Front door'), win('W11', 564.1, 576.1, '1070FX', 84, 'Entry sidelight')]),
  W('GE', 357.4, 589, r ? 363 : 361, 878.9, r ? 'x6' : 'x4'),
  W('GS', 0, r ? 873.5 : 875.5, r ? 363 : 361, 878.9, r ? 'x6' : 'x4', [
    { id: 'G1', k: 'garage', a: 23.6, b: 121.1, c: '8070GD', z: [0, 84], n: 'Overhead door, single' }, { id: 'G2', k: 'garage', a: 148.3, b: 341.8, c: '16070GD', z: [0, 84], n: 'Overhead door, double' }]),
  W('GW', 0, 592, r ? 5.4 : 3.4, 878.9, r ? 'x6' : 'x4', [dr('D2', 'door', 641.1, 674.6, '2878SC', 'e', 'a', 'Garage side door')]),
  W('GN', 0, 592, 80.8, r ? 597.5 : 595.5, r ? 'x6' : 'x4'),
  W('GH', 75.3, 620.4, 361, 626, 'f6', [dr('D3', 'door', 292.7, 326.2, '2878SC', 'n', 'b', 'Laundry to garage')]),
  /* primary suite */
  W('BE', 185, 16.7, 188.5, 124.9, 'i4', [dr('D4', 'door', 88.7, 118.2, '2478', 'e', 'b', 'Toilet room door')]),
  W('CH', 185, r ? 40.8 : 42.8, 226.5, r ? 44.3 : 46.3, 'i4'), W('TO', 223, 16.7, 226.5, 124.9, 'i4'),
  W('BS', 75.3, 121.5, 226.5, 124.9, 'i4', [{ id: 'C1', k: 'cased', a: 120.2, b: 181.7, c: '5078', z: [0, 92], n: 'Vanity area to wet room' }]),
  W('FN', 204, 191.9, 226.5, 195.4, 'i4'),
  W('FW', 204, 191.9, 207.4, 240.2, 'i4', r ? [dr('D20', 'dbl', 198.7, 233.4, '2968', 'w', 0, 'Dual-pass closet, bath side', { z: [0, 80] })] : []),
  W('CE', 223, 191.9, 226.5, 330.9, 'i4', r ? [dr('D21', 'dbl', 198.7, 233.4, '2968', 'e', 0, 'Dual-pass closet, bedroom side', { z: [0, 80] })]
    : [{ id: 'FP2', k: 'fire', a: 198, b: 231, z: [6, 36], n: 'Bedroom gas firebox', note: 'Sheet A1.1 shows the box, not its opening. The earlier sketch puts the hearth on this side.' }]),
  W('CN', 75.3, 236.7, 226.5, 240.2, 'i4', [dr('D5', 'dbl', 121.1, 182.6, '5078', 's', 0, 'Primary closet doors')]),
  W('MB', 75.3, 327.5, 444, 330.9, 'i4', [dr('D6', 'dbl', 273.2, 322.7, '4078', 'n', 0, 'Primary bedroom doors')]),
  W('PF', 444, 100, 447.4, 330.9, 'i4'), W('HF', 442, 327.5, 447.4, 392.3, 'i6'),
  /* baths */
  W('HN', 444, 324, 508.5, 327.5, 'i4'), W('HE', 505, 324, 508.5, 392.3, 'i4'), W('HW', 329.4, 327.5, 333, 392.3, 'i4'),
  W('HS', 329.4, 388.8, 508.5, 392.3, 'i4', [dr('D7', 'door', 336.2, 365.8, '2478', 'n', 'a', 'Hall bath door'), dr('D8', 'door', 450.7, 480.2, '2478', 'n', 'a', 'Half bath door')]),
  /* bedrooms, hall, laundry, office */
  W('B2W', 233, 327.5, 236.5, 432.9, 'i4', [dr('D9', 'dbl', 351.2, 412.7, '5078', 'w', 0, 'Bedroom 2 closet doors')]), W('B2S', 233, 429.5, 264.5, 432.9, 'i4'),
  W('BH', 261, 327.5, 264.5, 626, 'i4', [dr('D10', 'door', 440.2, 471.7, '2678', 'w', 'b', 'Bedroom 2 door'), dr('D11', 'door', 481.7, 513.2, '2678', 'w', 'a', 'Bedroom 3 door')]),
  W('BB', 75.3, 474.9, 264.5, 478.4, 'i4'),
  W('B3W', 233, 519.5, 236.5, 626, 'i4', [dr('D12', 'dbl', 542.3, 603.8, '5078', 'w', 0, 'Bedroom 3 closet doors')]),
  W('LN', 233, 519.5, 361, 522.9, 'i4', [dr('D13', 'door', 294.2, 325.8, '2678', 's', 'b', 'Laundry door')]),
  W('HC', 329, 440.4, 332.5, 522.9, 'i4', [dr('D14', 'dbl', 450.9, 512.4, '5078', 'w', 0, 'Hall closet doors')]),
  W('ON', 329, 440.4, 508.5, 444, 'i4'), W('OW', 357.4, 440.4, 361, 589, 'i4'),
  W('OE', 505, 440.4, 508.5, 589, 'i4', [dr('D15', 'dbl', 448.5, 510, '5078', 'w', 0, 'Office doors')]),
  /* entry, closets, dining */
  W('CW', 584, 323.5, 587.4, 589, 'i4', [dr('D16', 'dbl', 331.7, 381.2, '4078', 'w', 0, 'Entry closet doors, north'), dr('D17', 'dbl', 393.7, 443.2, '4078', 'w', 0, 'Entry closet doors, south'),
    { id: 'C2', k: 'cased', a: 456.6, b: 536.1, c: '6690', z: [0, 108], n: 'Entry to living' }]),
  W('DN', 584, 323.5, 774, 326.9, 'i4', [dr('P1', 'pocket', 700.1, 731.6, '2678P', 'e', 0, 'Kitchen to dining pocket door')]),
  W('CD', 584, 385.5, 615.4, 388.9, 'i4'), W('CB', 612, 323.5, 615.4, 452.9, 'i4'), W('DL', 584, 447.5, 615.4, 452.9, 'i6'),
  ...(r ? [W('DR', 741, 447.5, 774, 452.9, 'i6', [], { free: 1 })]
    : [W('DW', 612, 448.4, 743.4, 452.9, 'i4', [{ id: 'C3', k: 'cased', a: 643.2, b: 740.7, c: '8090', z: [0, 108], n: 'Dining to living' }]), W('DR', 743.4, 447.5, 774, 452.9, 'i6')])
];
/* Walls the drawings mark for change: hatched on A1.1, shaded as new siding wall on A2.1 */
const MARKS = {
  existing: [[75.3, 0, 84.6, 4.4], [150.6, 0, 159.2, 4.4], [75.3, 4.4, 79.8, 17.2], [154.6, 4.4, 159.2, 16.7], [611.4, 70, 639.6, 74.6], [765.3, 70, 768.5, 74.6], [615.4, 448.4, 643.2, 452.9], [740.7, 448.4, 743.4, 452.9]],
  remodel: [[80.8, 16.7, 88.1, 22.2], [148.1, 16.7, 157, 22.2], [611.4, 69.5, 617.3, 74.9], [765.3, 69.5, 768.5, 74.9]]
};

/* Rooms: non-overlapping rectangles, stud face to stud face. dx, dy: the lines the printed size spans. g: gypsum faces in [x, y].
   pr: size printed on the sheet. Carpet follows the roll-goods layout on the earlier sketch; the other finishes are assumed. */
const R = (id, n, fl, cat, dx, dy, g, pr, rects, note) => ({ id, n, fl, cat, dx, dy, g, pr, rects, note });
const rooms = r => [
  R('kitchen', 'Kitchen', 'tile', 'living', [611.4, 768.5], [r ? 74.9 : 74.6, 323.5], [2, 2], ['13\' 0"', '20\' 8"'], [[611.4, r ? 74.9 : 74.6, 768.5, 323.5]], 'Open to the family room beyond the peninsula. The ceiling drops with the roof over the window bay.'),
  R('family', 'Family', 'wood', 'living', [447.4, 611.4], [105.5, 323.5], [1, 2], ['13\' 8"', '18\' 1"'], [[447.4, 105.5, 611.4, 323.5], [447.4, 323.5, 508.5, 324]], 'Open to the kitchen and the entry.'),
  R('dining', 'Dining', 'carpet', 'living', [615.4, 768.5], [326.9, r ? 452.9 : 448.4], [2, r ? 0 : 1], r ? ['12\' 8"', '10\' 6"'] : ['12\' 8"', '10\' 1"'], r ? [[615.4, 326.9, 768.5, 447.5], [615.4, 447.5, 741, 452.9]] : [[615.4, 326.9, 768.5, 447.5], [615.4, 447.5, 743.4, 448.4]], r ? 'The wing wall to the living room is removed; a flush beam carries the ceiling.' : ''),
  R('living', 'Living', 'carpet', 'living', [587.4, 768.5], [452.9, 694.8], [2, 2], ['15\' 0"', '20\' 1"'], [[587.4, 452.9, 768.5, 682.4], [587.4, 682.4, 683.4, 694.8]], 'The front wall steps out 12" for 8\' 11" of its length.'),
  R('entry', 'Entry', 'wood', 'circ', [508.5, 584], [323.5, 583.5], [2, 1], ['6\' 3"', '21\' 8"'], [[508.5, 323.5, 584, 583.5]]),
  R('hall', 'Hall', 'wood', 'circ', [264.5, 329], [330.9, 519.5], [2, 2], ['5\' 4"', '15\' 8"'], [[264.5, 330.9, 329, 519.5], [329, 392.3, 508.5, 440.4]], 'L-shaped: a 4\' leg runs from the entry to the bedroom hall.'),
  R('office', 'Office', 'wood', 'living', [361, 505], [444, 583.5], [2, 2], ['11\' 11"', '11\' 7"'], [[361, 444, 505, 583.5]]),
  R('pbed', 'Primary bedroom', 'carpet', 'bed', [226.5, 444], [22.2, 327.5], [1, 2], ['18\' 1"', '25\' 4"'], [[226.5, 105.5, 444, 327.5], [226.5, 22.2, 379, 105.5]], 'L-shaped. Open to the vanity area on the west.'),
  R('pvan', 'Primary bath, vanity', 'carpet', 'bath', [80.8, 226.5], [124.9, 236.7], [0, 2], ['12\' 2"', '9\' 3"'], [[80.8, 124.9, 204, 236.7], [204, 124.9, 226.5, 191.9]]),
  R('pbath', 'Primary bath', 'tile', 'bath', [80.8, 185], [22.2, 121.5], [2, 2], r ? ['8\' 7"', '8\' 2"'] : ['8\' 7"', '8\' 6"'],
    r ? [[80.8, 22.2, 185, 121.5]] : [[80.8, 22.2, 185, 121.5], [80.8, 17.2, 154.6, 22.2], [79.8, 4.4, 154.6, 17.2]], r ? '6:12 vaulted ceiling, new low-threshold shower and freestanding tub.' : '6:12 vaulted ceiling. The sheet prints 8\' 6" deep; the wall faces give 8\' 2" to the main north wall and 9\' 8" into the tub alcove.'),
  R('toilet', 'Toilet', 'tile', 'bath', [188.5, 223], [r ? 44.3 : 46.3, 121.5], [2, 2], null, [[188.5, r ? 44.3 : 46.3, 223, 121.5]]),
  R('pcl', 'Primary closet', 'carpet', 'closet', [80.8, 223], [240.2, 327.5], [2, 2], ['11\' 9"', '7\' 2"'], [[80.8, 240.2, 223, 327.5]]),
  R('b2', 'Bedroom 2', 'carpet', 'bed', [80.8, 233], [330.9, 474.9], [2, 2], ['12\' 7"', '11\' 11"'], [[80.8, 330.9, 233, 474.9], [233, 432.9, 261, 474.9]]),
  R('b3', 'Bedroom 3', 'carpet', 'bed', [80.8, 233], [478.4, 620.4], [2, 2], ['12\' 7"', '11\' 9"'], [[80.8, 478.4, 233, 620.4], [233, 478.4, 261, 519.5]]),
  R('b2cl', 'Bedroom 2 closet', 'carpet', 'closet', [236.5, 261], [330.9, 429.5], [2, 2], null, [[236.5, 330.9, 261, 429.5]]),
  R('b3cl', 'Bedroom 3 closet', 'carpet', 'closet', [236.5, 261], [522.9, 620.4], [2, 2], null, [[236.5, 522.9, 261, 620.4]]),
  R('hbath', 'Hall bath', 'tile', 'bath', [333, 442], [330.9, 388.8], [2, 2], ['9\' 0"', '4\' 9"'], [[333, 330.9, 442, 388.8]]),
  R('half', 'Half bath', 'tile', 'bath', [447.4, 505], [327.5, 388.8], [2, 2], ['4\' 9"', '5\' 0"'], [[447.4, 327.5, 505, 388.8]]),
  R('laundry', 'Laundry', 'tile', 'util', [264.5, 357.4], [522.9, 620.4], [2, 2], ['7\' 8"', '8\' 1"'], [[264.5, 522.9, 357.4, 620.4]]),
  R('hcl', 'Hall closet', 'wood', 'closet', [332.5, 357.4], [444, 519.5], [2, 2], null, [[332.5, 444, 357.4, 519.5]]),
  R('ecl1', 'Entry closet, north', 'wood', 'closet', [587.4, 612], [326.9, 385.5], [2, 2], null, [[587.4, 326.9, 612, 385.5]]),
  R('ecl2', 'Entry closet, south', 'wood', 'closet', [587.4, 612], [388.9, 447.5], [2, 2], null, [[587.4, 388.9, 612, 447.5]]),
  r ? R('dcl', 'Dual-pass closet', 'carpet', 'closet', [207.4, 223], [195.4, 236.7], [2, 2], null, [[207.4, 195.4, 223, 236.7]], 'Takes the place of the bedroom gas fireplace.')
    : R('fpv', 'Fireplace box', 'conc', 'void', [207.4, 223], [195.4, 236.7], [0, 0], null, [[207.4, 195.4, 223, 236.7]]),
  R('chase', 'Chase', 'conc', 'void', [188.5, 223], [22.2, r ? 40.8 : 42.8], [0, 0], null, [[188.5, 22.2, 223, r ? 40.8 : 42.8]]),
  R('garage', 'Garage', 'conc', 'garage', [r ? 5.4 : 3.4, 357.4], [626, r ? 873.5 : 875.5], [2, 1], r ? ['29\' 3"', '20\' 7"'] : ['29\' 5"', '20\' 9"'], [[r ? 5.4 : 3.4, 626, 357.4, r ? 873.5 : 875.5], [r ? 5.4 : 3.4, r ? 597.5 : 595.5, 75.3, 626]], 'A 2\' 7" deep bay at the northwest corner holds the water heater.')
];

/* Built-ins. src: d = drawn on the permit set, k = only on the earlier sketch, i = inferred */
const F = (id, k, room, x0, y0, x1, y1, src, n, face, o) => Object.assign({ id, k, room, x0, y0, x1, y1, src, n, face }, o || {});
const fixtures = r => [
  F('k1', 'base', 'kitchen', 636.5, r ? 74.9 : 74.6, 742.6, 100, 'd', 'Counter, north run', 's'), F('k2', 'base', 'kitchen', 611.4, r ? 74.9 : 74.6, 636.5, 122, 'd', 'Counter, northwest corner', 'e'),
  F('k3', 'base', 'kitchen', 611.4, 122, 636.5, 158, 'd', 'Cooktop cabinet', 'e'), F('k4', 'base', 'kitchen', 611.4, 158, 636.5, 183.3, 'd', 'Counter, west run', 'e'),
  F('k5', 'base', 'kitchen', 611.4, 183.3, 685, 209, 'd', 'Peninsula', 'n'), F('k6', 'base', 'kitchen', 742.6, r ? 74.9 : 74.6, 768.5, 133, 'd', 'Counter, northeast corner', 'w'),
  F('k7', 'base', 'kitchen', 742.6, 239.7, 768.5, 323.5, 'd', 'Counter, southeast run', 'w'),
  F('kc', 'cooktop', 'kitchen', 613.5, 122, 634.5, 157.5, 'd', 'Gas cooktop, 36"', 'e'), F('ks', 'sink2', 'kitchen', 690.5, 76, 722.5, 97.5, 'd', 'Double sink', 's'),
  F('kd1', 'dish', 'kitchen', 638.9, 77, 662.9, 101, 'd', 'Dishwasher', 's'), F('kd2', 'dish', 'kitchen', 662.9, 77, 686.9, 101, 'd', 'Dishwasher', 's'), F('kg', 'dish', 'kitchen', 725.5, 77, 740.5, 101, 'd', 'Trash compactor', 's', { t: 'GC' }),
  F('kf', 'fridge', 'kitchen', 741.5, 133.3, 768.5, 175, 'd', 'Refrigerator, 42"', 'w'), F('ko', 'oven', 'kitchen', 743.5, 175, 768.5, 211, 'd', 'Double oven', 'w'), F('kp', 'tall', 'kitchen', 743.5, 211, 768.5, 239.7, 'd', 'Full-height pantry', 'w'),
  F('kh', 'hood', 'kitchen', 611.4, 122, 633.4, 157.5, 'i', 'Range hood', 'e', { note: 'The electrical sheet calls for a hardwired hood; its size and height are assumed.' }),
  F('u1', 'upper', 'kitchen', 756.5, 100, 768.5, 133, 'k', 'Upper cabinets, east', 'w'), F('u2', 'upper', 'kitchen', 611.4, 104, 625.4, 121, 'k', 'Upper cabinets, west', 'e'), F('u3', 'upper', 'kitchen', 611.4, 158.5, 625.4, 186, 'k', 'Upper cabinets, west', 'e'),
  F('u4', 'upper', 'laundry', 345.4, 523.5, 357.4, 585, 'k', 'Upper cabinets, laundry', 'w'),
  F('lc', 'base', 'laundry', 264.5, 522.9, 290, 620.4, 'd', 'Laundry counter', 'e'), F('lw', 'washer', 'laundry', 329, 544.5, 357.4, 571.5, 'd', 'Washer', 'w'), F('ld', 'washer', 'laundry', 329, 572, 357.4, 600.5, 'd', 'Dryer', 'w'),
  F('hv', 'vanity', 'hbath', 333, 330.9, 372, 353.5, 'd', 'Vanity', 's', { at: [.48] }), F('hw', 'wc', 'hbath', 379.5, 331.4, 399.5, 358, 'd', 'Toilet', 's'),
  r ? F('hs', 'shower', 'hbath', 410, 330.9, 442, 388.8, 'd', 'Shower', 'w') : F('ht', 'tub', 'hbath', 408.5, 330.9, 442, 388.8, 'd', 'Bathtub', 'w'),
  F('fw', 'wc', 'half', 478.5, 331.8, 505, 351.8, 'd', 'Toilet', 'w'), F('fv', 'vanity', 'half', 482.5, 354.9, 505, 388.8, 'd', 'Vanity', 'w', { at: [.5] }),
  F('pv', 'vanity', 'pvan', 80.8, 124.9, 103.3, 236.7, 'd', 'Double vanity', 'e', { at: [.2, .8] }), F('pt', 'wc', 'toilet', 196.5, r ? 44.8 : 46.8, 216.5, r ? 71.4 : 73.4, 'd', 'Toilet', 's'),
  ...(r ? [F('ps', 'shower', 'pbath', 123.5, 22.2, 185, 58.8, 'd', 'Accessible shower, low threshold', 's', { low: 1 }), F('pb', 'freetub', 'pbath', 81.5, 56.5, 113.5, 121, 'd', 'Freestanding tub', 'e'), F('dr', 'rod', 'dcl', 207.4, 195.4, 223, 236.7, 'i', 'Shelf and rod', 'e')]
    : [F('pb', 'bigtub', 'pbath', 80.8, 4.4, 153.5, 59.5, 'd', 'Oval tub in deck', 's'), F('ps', 'shower', 'pbath', 154.6, 22.2, 185, 58.7, 'd', 'Shower', 's'),
      F('bh', 'hearth', 'pbed', 226.5, 178, 245, 295, 'k', 'Bedroom hearth', 'e'), F('bh2', 'hearth', 'pvan', 193, 178, 226.5, 191.9, 'k', 'Bedroom hearth, return', 'n')]),
  F('lh', 'hearth', 'living', 753, 523, 768.5, 592, 'k', 'Living room hearth', 'w'),
  F('c1', 'rod', 'ecl1', 587.4, 326.9, 612, 385.5, 'i', 'Shelf and rod', 'w'), F('c2', 'rod', 'ecl2', 587.4, 388.9, 612, 447.5, 'i', 'Shelf and rod', 'w'),
  F('c3', 'rod', 'b2cl', 236.5, 330.9, 261, 429.5, 'i', 'Shelf and rod', 'w'), F('c4', 'rod', 'b3cl', 236.5, 522.9, 261, 620.4, 'i', 'Shelf and rod', 'w'),
  F('c5', 'rod', 'pcl', 80.8, 303, 223, 327.5, 'i', 'Shelf and rod', 'n'), F('c6', 'shelves', 'hcl', 341, 444, 357.4, 519.5, 'i', 'Linen shelves', 'w'),
  F('gw', 'heater', 'garage', 6, 598, 38.5, 630.8, 'd', 'Water heater on stand', 's'),
  F('al', 'over', 'garage', 240.6, 631.7, 268.1, 687.7, 'd', 'Pull-down attic ladder', 's', { t: 'Attic ladder' }),
  F('wf', 'over', 'hall', ...(r ? [447.4, 406.7, 475, 424.7] : [434.5, 409, 462.5, 427.5]), 'd', 'Whole-house fan', 's', { t: 'Fan' }),
  F('aa', 'over', r ? 'hall' : 'hcl', ...(r ? [284, 365, 306, 395] : [333.7, 445.7, 355.7, 475.7]), 'd', 'Attic access, 30x22', 's', { t: r ? 'Attic' : '' }),
  ...(r ? [F('s1', 'over', 'hbath', 387.2, 369.1, 401.7, 383.8, 'd', 'Solar tube', 's', { t: '', tube: 1 }), F('s2', 'over', 'half', 458.2, 368.1, 472.6, 382.8, 'd', 'Solar tube', 's', { t: '', tube: 1 })] : [])
];
/* Outside the walls */
const site = r => [{ k: 'porch', n: 'Porch', x0: r ? 363 : 361, y0: 589, x1: 578, y1: 688.4, pr: r ? ['17\' 10"', '8\' 3"'] : ['18\' 0"', '8\' 3"'] }, { k: 'beam', x0: r ? 363 : 361, y0: 683.9, x1: 582, y1: 688.4 },
  { k: 'brick', x0: 578, y0: 589, x1: 582, y1: 704.3 }, { k: 'brick', x0: 582, y0: 700.3, x1: 689.6, y1: 704.3 },
  { k: 'ac', x0: 44.6, y0: 261.5, x1: 74.6, y1: 291.5 }, { k: 'ac', x0: 44.6, y0: 300.8, x1: 74.6, y1: 330.8 }, { k: 'gas', x0: -14.9, y0: 795, x1: -.6, y1: 821.7 }, { k: 'chimney', x0: 774, y0: 527.1, x1: 796, y1: 587.1 }];

/* Furniture is staging only. x, y = center, w = along local x, d = depth, r = quarter turns (0 faces down the sheet, 1 west, 2 up, 3 east). */
const G = (k, room, x, y, w, d, r) => ({ k, room, x, y, w, d, r: r || 0 });
const FURN = [
  G('rug', 'family', 520, 215, 130, 104, 1), G('media', 'family', 457, 215, 72, 18, 3), G('sofa', 'family', 566, 215, 92, 38, 1), G('coffee', 'family', 516, 215, 50, 26, 1), G('chair', 'family', 516, 143, 34, 34, 0), G('chair', 'family', 516, 287, 34, 34, 2),
  G('stool', 'kitchen', 628, 220, 15, 15), G('stool', 'kitchen', 650, 220, 15, 15), G('stool', 'kitchen', 672, 220, 15, 15), G('round', 'kitchen', 680, 275, 42, 42),
  G('rug', 'dining', 696, 388, 124, 88), G('dining', 'dining', 696, 388, 40, 84, 1), G('buffet', 'dining', 624, 388, 54, 16, 3),
  G('rug', 'living', 690, 557, 134, 100, 1), G('sofa', 'living', 634, 557, 90, 38, 3), G('sofa', 'living', 698, 634, 72, 36, 2), G('coffee', 'living', 690, 557, 48, 28, 1), G('chair', 'living', 672, 486, 34, 34, 0), G('chair', 'living', 716, 486, 34, 34, 0), G('piano', 'living', 606, 650, 58, 24, 3),
  G('bench', 'entry', 576, 560, 40, 14, 1), G('runner', 'entry', 546, 420, 34, 140), G('runner', 'hall', 296, 420, 30, 140),
  G('desk', 'office', 424, 520, 66, 32), G('ochair', 'office', 424, 554, 24, 24, 2), G('shelf', 'office', 368.5, 505, 72, 14, 3), G('chair', 'office', 412, 468, 28, 28, 0),
  G('rug', 'pbed', 386, 220, 120, 104, 1), G('bed', 'pbed', 401, 220, 76, 84, 1), G('night', 'pbed', 433, 168, 20, 18, 1), G('night', 'pbed', 433, 272, 20, 18, 1), G('dresser', 'pbed', 237, 85, 64, 20, 3), G('chair', 'pbed', 352, 66, 34, 34, 1), G('rounds', 'pbed', 352, 98, 18, 18),
  G('bed', 'b2', 130, 372, 60, 80, 0), G('night', 'b2', 172, 341, 18, 18, 0), G('dresser', 'b2', 150, 465, 52, 18, 2),
  G('bed', 'b3', 130, 579, 60, 80, 2), G('night', 'b3', 172, 610, 18, 18, 2), G('dresser', 'b3', 150, 488, 52, 18, 0),
  G('car', 'garage', 200, 770, 70, 172), G('car', 'garage', 292, 768, 74, 182), G('bench2', 'garage', 160, 640, 120, 24)
];

/* Printed dimension strings. ax, a..b: the model lines each one spans (interior partitions are dimensioned to center). at: where it is drawn. */
const D = (ax, a, b, txt, at) => ({ ax, a, b, v: ftin(txt), txt, at });
const dims = r => [
  D('x', 75.3, 774, '58\' 3"', -58), ...(r ? [D('x', 75.3, 186.75, '9\' 3"', -34)] : [D('x', 75.3, 159.2, '7\' 0"', -34), D('x', 159.2, 186.75, '2\' 3"', -34)]),
  D('x', 186.75, 224.75, '3\' 2"', -34), D('x', 224.75, 384.6, '13\' 4"', -34), D('x', 384.6, 445.7, '5\' 1"', -34), D('x', 445.7, r ? 605.9 : 606, '13\' 5"', -34), D('x', r ? 605.9 : 606, 774, '14\' 0"', -34),
  D('y', r ? 16.7 : 0, 878.9, r ? '71\' 10"' : '73\' 3"', -62), D('y', r ? 16.7 : 0, 123.2, r ? '8\' 10"' : '10\' 3"', -38), D('y', 123.2, 238.45, '9\' 8"', -38), D('y', 238.45, 329.2, '7\' 6"', -38), D('y', 329.2, 476.65, '12\' 4"', -38), D('y', 476.65, 592, '9\' 7"', -38), D('y', 592, 878.9, '23\' 11"', -38),
  D('y', r ? 69.5 : 70, 325.2, '21\' 3"', 826), D('y', 325.2, 450.2, '10\' 5"', 826), D('y', 450.2, 688, '19\' 10"', 826), D('x', 0, 75.3, '6\' 3"', 556),
  D('x', 0, r ? 363 : 361, r ? '30\' 3"' : '30\' 1"', 917), D('x', r ? 363 : 361, 582, r ? '18\' 3"' : '18\' 5"', 917), D('x', 582, 689, '8\' 11"', 917), D('x', 689, 774, '7\' 1"', 917), D('x', 0, 774, '64\' 6"', 941)
];
function ftin(s) {
  s = String(s).trim().toLowerCase().replace(/[\u2019\u2032]/g, "'").replace(/[\u201d\u2033]/g, '"').replace(/feet|foot|ft\.?/g, "'").replace(/inches|inch|in\.?/g, '"');
  let m = s.match(/^(-?\d+(?:\.\d+)?)\s*'\s*(?:-?\s*(\d+(?:\.\d+)?)\s*"?)?$/); if (m) return +m[1] * 12 + (+(m[2] || 0));
  m = s.match(/^(\d+(?:\.\d+)?)\s*"$/); if (m) return +m[1];
  m = s.match(/^(\d+)[\s-]+(\d+(?:\.\d+)?)$/); if (m) return +m[1] * 12 + +m[2];
  m = s.match(/^(\d+(?:\.\d+)?)$/); if (m) return +m[1] * 12;
  return NaN;
}
const fmt = v => { const n = v < 0 ? '-' : '', a = Math.round(Math.abs(v) + 1e-6); const f = Math.floor(a / 12), i = a - f * 12; return n + (f ? f + "' " + i + '"' : i + '"'); };

const ROOF0 = [[46, -12.6, 413.9, 717.3], [46, 70.7, 803.3, 717.3], [-29.3, 562.7, 390.3, 908.2]];
const SCHEMES = {}; for (const [k, r] of [['existing', 0], ['remodel', 1]]) SCHEMES[k] = { WALLS: walls(r), ROOMS: rooms(r), FIX: fixtures(r), DIMS: dims(r), SITE: site(r), MARKS: [], FURN, ROOF: ROOF0 };

/* ---------- parametric engine ---------- */
const uniq = a => [...new Set(a)].sort((p, q) => p - q), ALLW = [...SCHEMES.existing.WALLS, ...SCHEMES.remodel.WALLS], ALLR = [...SCHEMES.existing.ROOMS, ...SCHEMES.remodel.ROOMS];
const thin = (w, ax) => ax === 'x' ? w.x1 - w.x0 <= 6 : w.y1 - w.y0 <= 6;
const inWall = (ax, lo, hi) => ALLW.some(w => thin(w, ax) && (ax === 'x' ? w.x0 <= lo && w.x1 >= hi : w.y0 <= lo && w.y1 >= hi));
/* One grid serves both conditions, so an edit made in one carries to the other */
const GRID = {};
for (const ax of ['x', 'y']) {
  const L = ax === 'x' ? [0, 774] : [0, 878.9]; ALLW.forEach(w => { if (thin(w, ax)) L.push(...(ax === 'x' ? [w.x0, w.x1] : [w.y0, w.y1])); }); ALLR.forEach(r => L.push(...(ax === 'x' ? r.dx : r.dy)));
  const g = uniq(L); GRID[ax] = { g, lock: g.slice(1).map((v, i) => inWall(ax, g[i], v)), w: g.slice(1).map((v, i) => v - g[i]) };
}
const defaults = () => ({ gx: GRID.x.w.slice(), gy: GRID.y.w.slice(), ceil: 108, rc: {}, op: {}, slope: 6 });
function mapper(ax, w) {
  const { g } = GRID[ax], out = [g[0]]; w.forEach((d, i) => out.push(out[i] + d));
  return v => { if (v <= g[0]) return v - g[0] + out[0]; const n = g.length - 1; if (v >= g[n]) return v - g[n] + out[n]; let i = 0; while (g[i + 1] < v) i++; const t = (v - g[i]) / (g[i + 1] - g[i]); return out[i] + t * (out[i + 1] - out[i]); };
}
const roomDef = (scheme, id) => SCHEMES[scheme].ROOMS.find(q => q.id === id);
/* Resize a room (finished size): the change is shared among the free bays the room spans. Wall thicknesses are locked, so every wall stays joined. */
function resizeRoom(P, scheme, room, ax, size) {
  const r = roomDef(scheme, room), [a, b] = ax === 'x' ? r.dx : r.dy, G0 = GRID[ax], key = ax === 'x' ? 'gx' : 'gy', w = P[key].slice(); size += r.g[ax === 'x' ? 0 : 1] * GYP;
  const ia = G0.g.indexOf(a), ib = G0.g.indexOf(b); if (ia < 0 || ib < 0) return P;
  let fixed = 0, free = 0, base = 0; for (let i = ia; i < ib; i++) { if (G0.lock[i]) fixed += w[i]; else { free += w[i]; base += G0.w[i]; } }
  const lo = fixed + base * .6, hi = fixed + base * 1.8, s = Math.min(hi, Math.max(lo, size)), k = (s - fixed) / free;
  for (let i = ia; i < ib; i++) if (!G0.lock[i]) w[i] *= k;
  return Object.assign({}, P, { [key]: w });
}

/* Window lights: cumulative right edges of each pane */
const lights = o => { const L = o.lights || Array(Math.max(1, Math.round((o.b - o.a) / 50))).fill(1), t = L.reduce((p, q) => p + q, 0); let u = 0; return L.map(v => o.a + (o.b - o.a) * (u += v) / t); };
const jamb = k => /door|dbl|pocket|cased|slide|garage/.test(k) ? FRAME * 2 : 0;
function build(P, scheme) {
  const S = SCHEMES[scheme || 'existing'], X = v => v, Y = v => v;
  const walls = S.WALLS.map(w => {
    const hz = w.x1 - w.x0 > w.y1 - w.y0, A = hz ? X : Y, lo = hz ? w.x0 : w.y0, hi = hz ? w.x1 : w.y1;
    const open = w.open.map(o => {
      const e = P.op[o.id] || {}, base = o.b - o.a, span = A(o.b) - A(o.a), j = jamb(o.k), wd = e.w ? e.w + j : /cased|fire/.test(o.k) || o.lights ? span : Math.min(base, span + .001);
      const c = (A(o.a) + A(o.b)) / 2; let a = c - wd / 2, b = c + wd / 2; const L = A(lo) + 1, H = A(hi) - 1; if (a < L) { b += L - a; a = L; } if (b > H) { a = Math.max(L, a - (b - H)); b = H; }
      const sill = e.sill ?? o.z[0], full = o.k === 'cased' && o.z[1] >= 108 && e.head === undefined;
      return Object.assign({}, o, { a, b, w: b - a - j, sill, head: full ? Math.max(P.ceil, 108) : Math.max(sill + 6, e.head ?? o.z[1]), wall: w.id, hz, ext: w.ext });
    });
    return Object.assign({}, w, { hz, x0: X(w.x0), y0: Y(w.y0), x1: X(w.x1), y1: Y(w.y1), th: hz ? w.y1 - w.y0 : w.x1 - w.x0, open });
  });
  const rooms = S.ROOMS.map(r => {
    const rects = r.rects.map(q => [X(q[0]), Y(q[1]), X(q[2]), Y(q[3])]);
    const area = rects.reduce((s, q) => s + (q[2] - q[0]) * (q[3] - q[1]), 0) / 144;
    return Object.assign({}, r, { rects, area, w: X(r.dx[1]) - X(r.dx[0]) - r.g[0] * GYP, d: Y(r.dy[1]) - Y(r.dy[0]) - r.g[1] * GYP, w0: r.dx[1] - r.dx[0] - r.g[0] * GYP, d0: r.dy[1] - r.dy[0] - r.g[1] * GYP, bx: [X(r.dx[0]), X(r.dx[1])], by: [Y(r.dy[0]), Y(r.dy[1])], ceil: P.rc[r.id] || P.ceil });
  });
  const near = (v, ax, room) => { const r = S.ROOMS.find(q => q.id === room); return r.rects.some(q => (ax === 'x' ? [q[0], q[2]] : [q[1], q[3]]).some(e => Math.abs(e - v) <= 8)); };
  const fixtures = S.FIX.map(f => {
    const ax = (M, k, p, q) => { const l = near(p, k, f.room), h = near(q, k, f.room), s = q - p; if (l && h) return [M(p), M(q)]; if (l) return [M(p), M(p) + s]; if (h) return [M(q) - s, M(q)]; const c = M((p + q) / 2); return [c - s / 2, c + s / 2]; };
    /* built-in runs follow the bay they were drawn in; loose fixtures keep their size */
    const run = /base|tall|upper|hearth|rod|shelves|shower|bigtub/.test(f.k);
    const [x0, x1] = run ? [X(f.x0), X(f.x1)] : ax(X, 'x', f.x0, f.x1), [y0, y1] = run ? [Y(f.y0), Y(f.y1)] : ax(Y, 'y', f.y0, f.y1);
    return Object.assign({}, f, { x0, y0, x1, y1 });
  });
  const mp = q => Object.assign({}, q, { x0: X(q.x0), y0: Y(q.y0), x1: X(q.x1), y1: Y(q.y1) });
  const M = { P, scheme: scheme || 'existing', X, Y, walls, rooms, fixtures, site: S.SITE.map(mp), marks: S.MARKS.map(q => [X(q[0]), Y(q[1]), X(q[2]), Y(q[3])]), furn: S.FURN.map(f => Object.assign({}, f, { x: X(f.x), y: Y(f.y) })), openings: walls.flatMap(w => w.open), ceil: P.ceil };
  M.dims = S.DIMS.map(d => { const A = d.ax === 'x' ? X : Y, B = d.ax === 'x' ? Y : X, ma = A(d.a), mb = A(d.b), ch = mb - ma - (d.b - d.a); return Object.assign({}, d, { ma, mb, m: mb - ma, base: d.b - d.a, moved: Math.abs(ch) > .5, show: Math.abs(ch) > .5 ? fmt(d.v + ch) : d.txt, atm: B(d.at) }); });
  M.bounds = Object.assign({}, FRAME_ALL);
  M.roof = S.ROOF; M.court = S.COURT; const E = roofEdges(S.ROOFH || S.ROOF), sl = P.slope / 12; M.plate = P.ceil; M.under = (x, y) => M.plate + .5 - OH * sl + roofDist(E, x, y) * sl;
  /* Vaulted rooms use scissor trusses inside the existing roof: the ceiling climbs 3:12 from the plate to a cap. */
  const vault = new Set(S.VAULT || []); M.rooms.forEach(r => { r.vault = vault.has(r.id); }); M.peak = PEAK;
  M.ceilAt = (r, x, y) => { const u = M.under(x, y); if (!r.vault) return Math.min(r.ceil, Math.max(u, 60)); return Math.min(u, PEAK, P.ceil + Math.max(0, roofDist(E, x, y) - OH) * .25); };
  M.roomAt = (x, y) => rooms.find(r => r.rects.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]));
  M.solids = walls.flatMap(w => pieces(w));
  /* true plan corners: points where the four quadrants around them are not split by a straight face */
  { const inS = (x, y) => M.solids.some(s => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1), seen = new Set(); M.corners = []; for (const s of M.solids) for (const x of [s.x0, s.x1]) for (const y of [s.y0, s.y1]) { const k = x.toFixed(2) + ',' + y.toFixed(2); if (seen.has(k)) continue; seen.add(k); const q = [inS(x - .15, y - .15), inS(x + .15, y - .15), inS(x + .15, y + .15), inS(x - .15, y + .15)], n = q.filter(Boolean).length; if (n === 1 || n === 3 || (n === 2 && q[0] === q[2])) M.corners.push([x, y]); } }
  return M;
}
/* Roof outline (eaves on S2.1) and height above the eave: distance to the nearest eave times the pitch, which gives the hips, ridges and valleys on A3.1 */
function roofEdges(R) {
  const xs = uniq(R.flatMap(r => [r[0], r[2]])), ys = uniq(R.flatMap(r => [r[1], r[3]])), on = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1 && inRoof(R, (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2), out = [];
  for (let i = 0; i < xs.length; i++) for (let j = 0; j < ys.length - 1; j++) if (on(i - 1, j) !== on(i, j)) out.push([xs[i], ys[j], xs[i], ys[j + 1]]);
  for (let j = 0; j < ys.length; j++) for (let i = 0; i < xs.length - 1; i++) if (on(i, j - 1) !== on(i, j)) out.push([xs[i], ys[j], xs[i + 1], ys[j]]);
  return out;
}
function roofDist(E, x, y) { let m = 1e9; for (const q of E) { const dx = Math.max(q[0] - x, 0, x - q[2]), dy = Math.max(q[1] - y, 0, y - q[3]), d = dx > dy ? dx : dy; if (d < m) m = d; } return m; }
const inRoof = (R, x, y) => R.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]);
/* Wall pieces between openings, on plan */
function pieces(w) {
  const lo = w.hz ? w.x0 : w.y0, hi = w.hz ? w.x1 : w.y1, o = w.open.slice().sort((p, q) => p.a - q.a), out = []; let c = lo;
  const add = (a, b) => { if (b - a > .01) out.push(w.hz ? { x0: a, x1: b, y0: w.y0, y1: w.y1, w } : { y0: a, y1: b, x0: w.x0, x1: w.x1, w }); };
  o.forEach(q => { add(c, q.a); c = q.b; }); add(c, hi); return out;
}

/* ---------- geometry checks ---------- */
/* Rasterise the exact coordinate grid (no sampling error: every cell is bounded by real edges). */
function cells(M, extra) {
  const xs = [], ys = []; M.walls.forEach(w => { xs.push(w.x0, w.x1); ys.push(w.y0, w.y1); w.open.forEach(o => (w.hz ? xs : ys).push(o.a, o.b)); });
  M.rooms.forEach(r => r.rects.forEach(q => { xs.push(q[0], q[2]); ys.push(q[1], q[3]); })); if (extra) { xs.push(...extra.x); ys.push(...extra.y); }
  const cl = a => { const u = a.slice().sort((p, q) => p - q), o = []; u.forEach(v => { if (!o.length || v - o[o.length - 1] > .02) o.push(v); }); return o; };
  const X = cl(xs), Y = cl(ys); return { X, Y, nx: X.length - 1, ny: Y.length - 1 };
}
function audit(M) {
  const out = [], C = cells(M), at = [];
  for (let j = 0; j < C.ny; j++) for (let i = 0; i < C.nx; i++) { const x = (C.X[i] + C.X[i + 1]) / 2, y = (C.Y[j] + C.Y[j + 1]) / 2; at.push(M.walls.some(w => x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1) ? 1 : M.roomAt(x, y) ? 2 : 0); }
  /* flood from outside: walls (openings treated as closed) must stop it */
  const seen = new Uint8Array(at.length), q = []; const push = (i, j) => { if (i < 0 || j < 0 || i >= C.nx || j >= C.ny) return; const k = j * C.nx + i; if (seen[k] || at[k] === 1) return; seen[k] = 1; q.push([i, j]); };
  for (let i = 0; i < C.nx; i++) { push(i, 0); push(i, C.ny - 1); } for (let j = 0; j < C.ny; j++) { push(0, j); push(C.nx - 1, j); }
  while (q.length) { const [i, j] = q.pop(); push(i + 1, j); push(i - 1, j); push(i, j + 1); push(i, j - 1); }
  const leak = at.filter((v, k) => v === 2 && seen[k]).length;
  out.push({ n: 'Exterior perimeter closes', ok: !leak, d: leak ? leak + ' interior cells reachable from outside' : 'Flood fill from outside reaches no room.' });
  const loose = M.walls.filter(w => !w.free && [0, 1].some(e => { const x = w.hz ? (e ? w.x1 : w.x0) : (w.x0 + w.x1) / 2, y = w.hz ? (w.y0 + w.y1) / 2 : (e ? w.y1 : w.y0); return !M.walls.some(v => v !== w && x >= v.x0 - .05 && x <= v.x1 + .05 && y >= v.y0 - .05 && y <= v.y1 + .05); }));
  out.push({ n: 'Every wall end is joined', ok: !loose.length, d: loose.length ? 'Loose: ' + loose.map(w => w.id).join(', ') : M.walls.length + ' walls, ' + M.walls.length * 2 + ' ends checked.' });
  let ov = 0; M.rooms.forEach((r, i) => M.rooms.slice(i + 1).forEach(s => r.rects.forEach(p => s.rects.forEach(t => { const w = Math.min(p[2], t[2]) - Math.max(p[0], t[0]), h = Math.min(p[3], t[3]) - Math.max(p[1], t[1]); if (w > .1 && h > .1) ov++; }))));
  out.push({ n: 'No two rooms overlap', ok: !ov, d: M.rooms.length + ' rooms compared pairwise.' });
  const bad = M.openings.filter(o => { const w = M.walls.find(v => v.id === o.wall); return M.openings.some(p => p !== o && p.wall === o.wall && p.a < o.b && p.b > o.a) || o.a < (w.hz ? w.x0 : w.y0) - .01 || o.b > (w.hz ? w.x1 : w.y1) + .01; });
  out.push({ n: 'Openings sit inside their walls', ok: !bad.length, d: bad.length ? bad.map(o => o.id).join(', ') : M.openings.length + ' openings, none overlapping.' });
  const blind = M.openings.filter(o => { if (o.k === 'fire') return 0; const w = M.walls.find(v => v.id === o.wall), c = (o.a + o.b) / 2, s = [[-3, 0], [3, 1]].map(([d, f]) => w.hz ? M.roomAt(c, f ? w.y1 + d : w.y0 + d) : M.roomAt(f ? w.x1 + d : w.x0 + d, c)); return o.ext && o.k !== 'cased' ? !(s[0] || s[1]) : !(s[0] && s[1]); });
  out.push({ n: 'Every doorway joins two spaces', ok: !blind.length, d: blind.length ? blind.map(o => o.id).join(', ') : 'Interior openings have a room on both sides.' });
  const reach = new Set(['entry']); let grew = 1; const adj = links(M); while (grew) { grew = 0; adj.forEach(([a, b]) => { if (reach.has(a) !== reach.has(b)) { reach.add(a); reach.add(b); grew = 1; } }); }
  const cut = M.rooms.filter(r => r.cat !== 'void' && !reach.has(r.id));
  out.push({ n: 'Every room is reachable from the front door', ok: !cut.length, d: cut.length ? cut.map(r => r.n).join(', ') : 'Circulation graph has ' + adj.length + ' links.' });
  return out;
}
/* Which rooms connect: through openings, or along an open edge */
function links(M) {
  const L = []; M.openings.forEach(o => { if (/win|fire|side|garage/.test(o.k)) return; const w = M.walls.find(v => v.id === o.wall), c = (o.a + o.b) / 2; const a = w.hz ? M.roomAt(c, w.y0 - 3) : M.roomAt(w.x0 - 3, c), b = w.hz ? M.roomAt(c, w.y1 + 3) : M.roomAt(w.x1 + 3, c); if (a && b) L.push([a.id, b.id, o.id]); });
  M.rooms.forEach((r, i) => M.rooms.slice(i + 1).forEach(s => { let hit = 0; r.rects.forEach(p => s.rects.forEach(t => { const w = Math.min(p[2], t[2]) - Math.max(p[0], t[0]), h = Math.min(p[3], t[3]) - Math.max(p[1], t[1]); if ((Math.abs(w) < .1 && h > 12) || (Math.abs(h) < .1 && w > 12)) hit = 1; })); if (hit) L.push([r.id, s.id, 'open']); }));
  return L;
}
/* Garage gross: its own outer faces, separation wall excluded, as the sheet counts it */
const garageGross = () => (361 * (878.9 - 626) + 75.3 * (626 - 592)) / 144;
const bays = M => { const a = c => M.rooms.filter(r => c(r)).reduce((s, r) => s + r.area, 0); let g = 0; const C = cells(M); for (let j = 0; j < C.ny; j++) for (let i = 0; i < C.nx; i++) { const x = (C.X[i] + C.X[i + 1]) / 2, y = (C.Y[j] + C.Y[j + 1]) / 2; if (M.walls.some(w => x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1) || M.roomAt(x, y)) g += (C.X[i + 1] - C.X[i]) * (C.Y[j + 1] - C.Y[j]); } return { floor: a(r => !/garage|void/.test(r.cat)), garage: a(r => r.cat === 'garage'), gross: g / 144, living: g / 144 - garageGross(M) }; };


/* ---------- comparison with the sheet ---------- */
/* Model wall outline as merged straight runs: [axis, position, from, to] */
function outline(M) {
  const C = cells(M), { X, Y, nx, ny } = C, at = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (X[i] + X[i + 1]) / 2, y = (Y[j] + Y[j + 1]) / 2; at[j * nx + i] = M.walls.some(w => x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1 && !w.open.some(o => o.k !== 'fire' && (w.hz ? x : y) > o.a && (w.hz ? x : y) < o.b)) ? 1 : 0; }
  const s = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny ? at[j * nx + i] : 0, out = [];
  for (let i = 0; i <= nx; i++) { let a = null; for (let j = 0; j <= ny; j++) { const e = j < ny && s(i - 1, j) !== s(i, j); if (e && a === null) a = Y[j]; if (!e && a !== null) { out.push(['V', X[i], a, Y[j]]); a = null; } } }
  for (let j = 0; j <= ny; j++) { let a = null; for (let i = 0; i <= nx; i++) { const e = i < nx && s(i, j - 1) !== s(i, j); if (e && a === null) a = X[i]; if (!e && a !== null) { out.push(['H', Y[j], a, X[i]]); a = null; } } }
  return out;
}
/* Parts of each run in A with no parallel run of B within tol. Lengths under min are drafting overlaps at corners. */
function unmatched(A, B, tol, min) {
  const out = []; A.forEach(([ax, p, a, b]) => { let free = [[a, b]]; B.forEach(q => { if (q[0] !== ax || Math.abs(q[1] - p) > tol) return; free = free.flatMap(([u, v]) => q[3] <= u || q[2] >= v ? [[u, v]] : [[u, Math.min(v, q[2])], [Math.max(u, q[3]), v]].filter(z => z[1] - z[0] > .01)); }); free.forEach(([u, v]) => { if (v - u > min) out.push([ax, p, u, v]); }); }); return out;
}
const isWall = (M, x, y) => M.walls.some(w => x > w.x0 - .15 && x < w.x1 + .15 && y > w.y0 - .15 && y < w.y1 + .15 && !w.open.some(o => o.k !== 'fire' && (w.hz ? x : y) > o.a && (w.hz ? x : y) < o.b));
const isSeam = (M, [ax, p, a, b]) => { const c = (a + b) / 2; return ax === 'V' ? isWall(M, p - .8, c) && isWall(M, p + .8, c) : isWall(M, c, p - .8) && isWall(M, c, p + .8); };
function compare(M, all, tol) { const src = all.filter(q => !q[4]), o = outline(M), t = tol || .3, len = L => L.reduce((s, q) => s + q[3] - q[2], 0); const un = unmatched(src, o, t, 1), missing = un.filter(q => !isSeam(M, q)), extra = unmatched(o, src, t, 1); return { missing, extra, total: len(src), lost: len(missing), added: len(extra), n: src.length, seams: un.length - missing.length, dashed: all.filter(q => q[4]).length }; }

const HOUSE = { W, win, dr, R, F, G, D, OH, PEAK, SCHEMES, TYPES, GRID, GYP, defaults, build, resizeRoom, pieces, cells, audit, links, areas: bays, ftin, fmt, outline, compare, roofEdges, roofDist, inRoof, jamb, lights };
root.HOUSE = HOUSE; if (typeof module !== 'undefined') module.exports = HOUSE;
})(typeof window !== 'undefined' ? window : globalThis);
