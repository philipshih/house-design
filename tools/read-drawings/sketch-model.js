/* The house as numbers. Every view (plan, 3D, walkthrough, check, schedules) is drawn from build(params).
   Units: inches. Origin: X = 0 at the outermost west face (tub alcove), Y = 0 at the main north exterior face.
   +X runs right on the sheet, +Y runs down the sheet, +Z is up. "North" means the top of the sheet: the source has no north arrow.
   All wall faces below come from the printed dimensions plus a 4 in wall (6 in where the chain requires it). */
(function (root) {
'use strict';

/* Source image calibration: least squares over 46 vertical and 34 horizontal wall faces. px = o + s * inches/12 */
const CAL = { w: 739, h: 605, ox: 79.849, sx: 8.4806, oy: 27.303, sy: 8.4897, rmsX: 0.277, rmsY: 0.292, nX: 46, nY: 34 };
const px2x = p => (p - CAL.ox) / CAL.sx * 12, px2y = p => (p - CAL.oy) / CAL.sy * 12;
const x2px = x => CAL.ox + CAL.sx * x / 12, y2px = y => CAL.oy + CAL.sy * y / 12;

/* Openings: a..b along the wall. Kinds:
   win window · slide sliding glass door · door single swing · dbl pair of swings · pocket · cased no door · garage overhead door
   hinge: which end the hinge is on (a|b). into: which side the leaf swings to (n|s|e|w). */
const W = (id, x0, y0, x1, y1, ext, open) => ({ id, x0, y0, x1, y1, ext: !!ext, open: open || [] });
const WALLS = [
  W('N1', 64, 0, 529, 4, 1, [
    { id: 'W1', k: 'win', a: 241, b: 319, n: 'Kitchen window, north' },
    { id: 'W2', k: 'win', a: 340, b: 435, n: 'Dining window' },
    { id: 'W3', k: 'win', a: 460, b: 520, n: 'Living window, left of fireplace' }]),
  W('N2', 587, 0, 688, 4, 1, [{ id: 'W4', k: 'win', a: 596, b: 679, n: 'Living window, right of fireplace' }]),
  W('F1W', 525, -14, 529, 8, 1), W('F1N', 525, -14, 591, -10, 1), W('F1E', 587, -14, 591, 8, 1),
  W('F1S', 525, 4, 591, 8, 0, [{ id: 'FP1', k: 'fire', a: 544, b: 572, n: 'Living room firebox' }]),
  W('KW', 64, 0, 68, 158, 1, [
    { id: 'W5', k: 'win', a: 4, b: 31, n: 'Kitchen bay, upper light' },
    { id: 'W6', k: 'win', a: 34, b: 127, n: 'Kitchen bay, center light' },
    { id: 'W7', k: 'win', a: 130, b: 154, n: 'Kitchen bay, lower light' }]),
  W('KS', 64, 154, 104, 158, 1, [{ id: 'W8', k: 'win', a: 70, b: 99, n: 'Kitchen bay, return light' }]),
  W('FW', 100, 154, 104, 387, 1, [
    { id: 'SD1', k: 'slide', a: 178, b: 322, n: 'Family room sliding door' },
    { id: 'W9', k: 'win', a: 338, b: 380, n: 'Primary bedroom side window' }]),
  W('PN', 18, 383, 104, 387, 1, [{ id: 'W10', k: 'win', a: 28, b: 96, n: 'Primary bedroom north window' }]),
  W('PW', 18, 383, 22, 627, 1, [{ id: 'SD2', k: 'slide', a: 401, b: 521, n: 'Primary bedroom sliding door' }]),
  W('TN', 0, 623, 22, 627, 1),
  W('TW', 0, 623, 4, 699, 1, [{ id: 'W11', k: 'win', a: 633, b: 689, n: 'Tub alcove window' }]),
  W('S', 0, 695, 626, 699, 1, [
    { id: 'W12', k: 'win', a: 355, b: 451, n: 'Bedroom 2 window' },
    { id: 'W13', k: 'win', a: 489, b: 583, n: 'Bedroom 3 window' }]),
  W('GW', 592, 695, 596, 774, 1),
  W('GS', 592, 770, 879, 774, 1, [{ id: 'D14', k: 'door', a: 642, b: 676, hinge: 'a', into: 'n', n: 'Garage side door' }]),
  W('GE', 875, 411, 879, 774, 1, [
    { id: 'G1', k: 'garage', a: 431, b: 628, n: 'Overhead door, double' },
    { id: 'G2', k: 'garage', a: 653, b: 751, n: 'Overhead door, single' }]),
  W('GN', 585, 411, 879, 415, 1),
  W('LE', 684, 0, 688, 89, 1, [{ id: 'W14', k: 'win', a: 8, b: 79, n: 'Living east window' }]),
  W('LJ', 684, 85, 702, 89, 1), W('LB', 698, 85, 702, 192, 1),
  W('LS', 447, 188, 702, 192, 1, [{ id: 'C2', k: 'cased', a: 453, b: 537, n: 'Living room to entry' }]),
  W('EE', 585, 188, 589, 415, 1, [
    { id: 'W15', k: 'side', a: 202, b: 214, n: 'Entry sidelight' },
    { id: 'D1', k: 'door', a: 219, b: 261, hinge: 'b', into: 'w', n: 'Front door' },
    { id: 'W16', k: 'win', a: 292, b: 340, n: 'Office window' }]),
  W('DW', 323, 0, 327, 192, 0, [{ id: 'P1', k: 'pocket', a: 43, b: 73, n: 'Kitchen to dining pocket door' }]),
  W('DL', 447, 0, 453, 192, 0, [{ id: 'C1', k: 'cased', a: 34, b: 130, n: 'Dining to living' }]),
  W('DS', 323, 158, 453, 162, 0),
  W('CD', 385, 158, 389, 192, 0),
  W('CF', 323, 188, 453, 192, 0, [
    { id: 'D2', k: 'dbl', a: 329, b: 383, into: 's', n: 'Entry closet 2 doors' },
    { id: 'D3', k: 'dbl', a: 391, b: 445, into: 's', n: 'Entry closet 1 doors' }]),
  W('HW', 323, 265, 327, 332, 0), W('HN', 323, 265, 392, 269, 0),
  W('HE', 388, 265, 392, 445, 0, [
    { id: 'D4', k: 'door', a: 295, b: 325, hinge: 'b', into: 'w', n: 'Half bath door' },
    { id: 'D5', k: 'door', a: 410, b: 438, hinge: 'b', into: 'w', n: 'Hall bath door' }]),
  W('FP', 100, 326, 392, 332, 0),
  W('PE', 327, 326, 331, 699, 0, [{ id: 'D6', k: 'dbl', a: 452, b: 502, into: 'w', n: 'Primary bedroom doors' }]),
  W('HS', 327, 441, 392, 445, 0),
  W('BN', 327, 509, 626, 513, 0, [
    { id: 'D7', k: 'door', a: 439, b: 469, hinge: 'b', into: 's', n: 'Bedroom 2 door' },
    { id: 'D8', k: 'door', a: 482, b: 512, hinge: 'a', into: 's', n: 'Bedroom 3 door' }]),
  W('OW', 440, 265, 444, 445, 0),
  W('ON', 440, 265, 589, 269, 0, [{ id: 'D9', k: 'dbl', a: 449, b: 509, into: 's', n: 'Office doors' }]),
  W('OS', 440, 411, 589, 415, 0),
  W('CS', 440, 441, 523, 445, 0, [{ id: 'D10', k: 'dbl', a: 452, b: 512, into: 's', n: 'Hall closet doors' }]),
  W('LW', 519, 411, 523, 541, 0, [{ id: 'D11', k: 'door', a: 450, b: 480, hinge: 'a', into: 'e', n: 'Laundry door' }]),
  W('LG', 622, 411, 626, 699, 0, [{ id: 'D12', k: 'door', a: 449, b: 481, hinge: 'a', into: 'w', n: 'Laundry to garage' }]),
  W('B2E', 429, 509, 433, 541, 0),
  W('B2S', 327, 537, 433, 541, 0, [{ id: 'D13', k: 'dbl', a: 351, b: 411, into: 's', n: 'Bedroom 2 closet doors' }]),
  W('B3S', 519, 537, 626, 541, 0, [{ id: 'D15', k: 'dbl', a: 543, b: 603, into: 's', n: 'Bedroom 3 closet doors' }]),
  W('BB', 475, 509, 479, 699, 0),
  W('TT', 18, 547, 125, 551, 0), W('CT', 191, 547, 331, 551, 0, [{ id: 'FP2', k: 'fire', a: 196, b: 233, n: 'Bedroom firebox' }]),
  W('BV', 121, 547, 125, 699, 0, [{ id: 'C3', k: 'cased', a: 596, b: 653, n: 'Vanity area to primary bath' }]),
  W('TS', 18, 585, 125, 589, 0, [{ id: 'D16', k: 'door', a: 91, b: 119, hinge: 'b', into: 'n', n: 'Toilet room door' }]),
  W('F2W', 191, 547, 195, 570, 0), W('F2S', 191, 566, 240, 570, 0),
  W('VC', 236, 547, 240, 699, 0, [{ id: 'D17', k: 'dbl', a: 603, b: 661, into: 'e', n: 'Primary closet doors' }])
];

/* Opening heights are not on the source. These are conventional values and each can be edited. */
const Z = { win: [36, 80], slide: [0, 80], door: [0, 80], dbl: [0, 80], pocket: [0, 80], cased: [0, 84], garage: [0, 84], side: [0, 80], fire: [6, 38] };
const ZO = { W1: [42, 80], W5: [42, 80], W6: [42, 80], W7: [42, 80], W8: [42, 80], W3: [24, 80], W4: [24, 80], W14: [24, 80], W2: [24, 80], W11: [40, 80], W10: [40, 80] };

/* Rooms: non-overlapping rectangles, first one is the main dimensioned rectangle. fl: floor finish.
   Carpet follows the roll-goods seam layout drawn on the source; the other finishes are assumed. */
const R = (id, n, fl, cat, dx, dy, rects, note) => ({ id, n, fl, cat, dx, dy, rects, note });
const ROOMS = [
  R('kitchen', 'Kitchen', 'tile', 'living', [104, 323], [4, 154], [[104, 4, 323, 162], [68, 4, 104, 154]], 'The west bay is 2\' 8" deep and glazed on two sides.'),
  R('family', 'Family room', 'wood', 'living', [104, 323], [162, 326], [[104, 162, 323, 326]], 'Open to the kitchen and the entry.'),
  R('dining', 'Formal dining', 'carpet', 'living', [327, 447], [4, 158], [[327, 4, 447, 158]]),
  R('living', 'Living room', 'carpet', 'living', [453, 684], [4, 188], [[453, 4, 684, 188], [684, 89, 698, 188]], 'The east side steps out 1\' 2" for the lower 8\' 11".'),
  R('entry', 'Entryway', 'wood', 'circ', [323, 585], [192, 265], [[323, 192, 585, 265]]),
  R('hall', 'Hallway', 'wood', 'circ', [331, 519], [445, 509], [[331, 445, 519, 509], [392, 265, 440, 445]], 'L-shaped: a 4\' leg from the entry meets a 5\' 4" cross hall.'),
  R('office', 'Office', 'wood', 'living', [444, 585], [269, 411], [[444, 269, 585, 411]]),
  R('pbed', 'Primary bedroom', 'carpet', 'bed', [22, 327], [387, 547], [[22, 387, 327, 547], [104, 332, 327, 387]], 'L-shaped. The upper part is 18\' 7" wide and 4\' 7" deep.'),
  R('pvan', 'Primary vanity', 'carpet', 'bath', [125, 236], [570, 695], [[191, 570, 236, 695], [125, 547, 191, 695]]),
  R('pcl', 'Primary closet', 'carpet', 'closet', [240, 327], [551, 695], [[240, 551, 327, 695]]),
  R('pbath', 'Primary bath', 'tile', 'bath', [80, 121], [589, 695], [[80, 589, 121, 695]]),
  R('shower', 'Shower', 'tile', 'bath', [22, 80], [589, 625], [[22, 589, 80, 625]], 'Bounded by dashed "missing wall" lines on the source.'),
  R('tub', 'Bathtub alcove', 'tile', 'bath', [22, 80], [625, 695], [[22, 625, 80, 695], [4, 627, 22, 695]], 'Steps out 1\' 2" past the bedroom wall.'),
  R('toilet', 'Toilet', 'tile', 'bath', [22, 121], [551, 585], [[22, 551, 121, 585]]),
  R('b2', 'Bedroom 2', 'carpet', 'bed', [331, 475], [541, 695], [[331, 541, 475, 695], [433, 513, 475, 541]]),
  R('b3', 'Bedroom 3', 'carpet', 'bed', [479, 622], [541, 695], [[479, 541, 622, 695], [479, 513, 519, 541]]),
  R('b2cl', 'B2 closet', 'carpet', 'closet', [331, 429], [513, 537], [[331, 513, 429, 537]]),
  R('b3cl', 'B3 closet', 'carpet', 'closet', [523, 622], [513, 537], [[523, 513, 622, 537]]),
  R('hbath', 'Hall bath', 'tile', 'bath', [331, 388], [332, 441], [[331, 332, 388, 441]]),
  R('half', '1/2 bath', 'tile', 'bath', [327, 388], [269, 326], [[327, 269, 388, 326]]),
  R('laundry', 'Laundry room', 'tile', 'util', [523, 622], [415, 509], [[523, 415, 622, 509]]),
  R('hcl', 'Hall closet', 'wood', 'closet', [444, 519], [415, 441], [[444, 415, 519, 441]]),
  R('ecl2', 'Entry closet 2', 'wood', 'closet', [327, 385], [162, 188], [[327, 162, 385, 188]]),
  R('ecl1', 'Entry closet 1', 'wood', 'closet', [389, 447], [162, 188], [[389, 162, 447, 188]]),
  R('garage', 'Garage', 'conc', 'garage', [626, 875], [415, 770], [[626, 415, 875, 770], [596, 699, 626, 770]], 'Steps in 2\' 6" on the west side for the lower 5\' 11".')
];

/* Built-ins. src: s = drawn on the source, i = inferred (the source labels a space or cabinet but shows no symbol). */
const F = (id, k, room, x0, y0, x1, y1, src, o) => Object.assign({ id, k, room, x0, y0, x1, y1, src }, o || {});
const FIX = [
  F('k-w', 'base', 'kitchen', 68, 4, 100, 154, 's', { n: 'Lower cabinets 2, bay', face: 'e' }),
  F('k-n1', 'fridge', 'kitchen', 106, 4, 141, 34, 'i', { n: 'Refrigerator', face: 's' }),
  F('k-n2', 'base', 'kitchen', 143, 4, 219, 26, 's', { n: 'Lower cabinets, north run', face: 's' }),
  F('k-n3', 'tall', 'kitchen', 219, 4, 239, 26, 's', { n: 'Tall cabinet', face: 's' }),
  F('k-n4', 'base', 'kitchen', 239, 4, 323, 26, 's', { n: 'Lower cabinets, north run', face: 's' }),
  F('k-u1', 'upper', 'kitchen', 104, 4, 219, 16, 's', { n: 'Upper cabinets', face: 's' }),
  F('k-p', 'base', 'kitchen', 104, 140, 213, 162, 's', { n: 'Lower cabinets 3, peninsula', face: 'n' }),
  F('k-pu', 'upper', 'kitchen', 104, 144, 186, 158, 's', { n: 'Upper cabinets 3', face: 'n' }),
  F('k-i', 'base', 'kitchen', 191, 56, 213, 140, 's', { n: 'Lower cabinets 4, leg', face: 'w' }),
  F('k-range', 'range', 'kitchen', 166, 4, 196, 28, 'i', { n: 'Range', face: 's' }),
  F('k-sink', 'sink2', 'kitchen', 72, 64, 94, 97, 'i', { n: 'Kitchen sink', face: 'e' }),
  F('k-dw', 'dish', 'kitchen', 76, 104, 101, 128, 'i', { n: 'Dishwasher', face: 'e' }),
  F('l-u', 'upper', 'laundry', 523, 415, 585, 427, 's', { n: 'Upper cabinet (B3)', face: 's' }),
  F('l-f', 'tall', 'laundry', 585, 415, 622, 437, 's', { n: 'Full-height cabinet (B2)', face: 's' }),
  F('l-b', 'base', 'laundry', 523, 489, 622, 509, 's', { n: 'Lower cabinets (B1)', face: 'n' }),
  F('l-w', 'washer', 'laundry', 526, 416, 553, 444, 'i', { n: 'Washer', face: 's' }),
  F('l-d', 'washer', 'laundry', 555, 416, 582, 444, 'i', { n: 'Dryer', face: 's' }),
  F('hb-tub', 'tub', 'hbath', 331, 332, 388, 366, 's', { n: 'Bathtub (B1)', drain: 'w' }),
  F('hb-v', 'vanity', 'hbath', 331, 402, 348, 441, 's', { n: 'Vanity 1 (B2)', face: 'e', bowls: 1 }),
  F('hb-t', 'wc', 'hbath', 331, 374, 359, 394, 'i', { n: 'Toilet', face: 'e' }),
  F('hf-v', 'vanity', 'half', 353, 269, 388, 286, 's', { n: 'Vanity (B1)', face: 's', bowls: 1 }),
  F('hf-t', 'wc', 'half', 327, 294, 355, 314, 'i', { n: 'Toilet', face: 'e' }),
  F('p-v', 'vanity', 'pvan', 125, 676, 236, 695, 's', { n: 'Vanity 2 (B2)', face: 'n', bowls: 2 }),
  F('p-t', 'wc', 'toilet', 22, 558, 50, 578, 'i', { n: 'Toilet', face: 'e' }),
  F('p-sh', 'shower', 'shower', 22, 589, 78, 623, 's', { n: 'Shower (B3)' }),
  F('p-tub', 'bigtub', 'tub', 8, 631, 76, 691, 'i', { n: 'Soaking tub', deck: 1 }),
  F('p-curb', 'curb', 'pbath', 80, 589, 88, 695, 's', { n: 'Step or curb, 8" wide' }),
  F('h1', 'hearth', 'living', 523, 8, 592, 21, 's', { n: 'Fireplace hearth (B1)' }),
  F('h2a', 'hearth', 'pbed', 178, 529, 295, 547, 's', { n: 'Bedroom hearth' }),
  F('h2b', 'hearth', 'pvan', 178, 547, 191, 581, 's', { n: 'Bedroom hearth, return' }),
  F('h2c', 'hearth', 'pvan', 191, 570, 199, 581, 's', { n: 'Bedroom hearth, return' }),
  F('c-ecl2', 'rod', 'ecl2', 327, 162, 385, 178, 'i', { n: 'Shelf and rod' }), F('c-ecl1', 'rod', 'ecl1', 389, 162, 447, 178, 'i', { n: 'Shelf and rod' }),
  F('c-b2', 'rod', 'b2cl', 331, 513, 429, 529, 'i', { n: 'Shelf and rod' }), F('c-b3', 'rod', 'b3cl', 523, 513, 622, 529, 'i', { n: 'Shelf and rod' }),
  F('c-p1', 'rod', 'pcl', 307, 551, 327, 695, 'i', { n: 'Shelf and rod', v: 1 }), F('c-h', 'shelves', 'hcl', 444, 415, 519, 431, 'i', { n: 'Linen shelves' })
];

/* Furniture is staging only. x, y = center, w = along local x, d = depth, r = quarter turns (0 faces down the sheet). */
const G = (k, room, x, y, w, d, r, o) => Object.assign({ k, room, x, y, w, d, r: r || 0 }, o || {});
const FURN = [
  G('rug', 'family', 204, 250, 130, 96), G('sofa', 'family', 204, 302, 92, 38, 2), G('chair', 'family', 132, 236, 34, 34, 3), G('chair', 'family', 278, 258, 34, 34, 1),
  G('coffee', 'family', 204, 252, 50, 26), G('media', 'family', 236, 190, 72, 18, 0),
  G('stool', 'kitchen', 226, 76, 15, 15), G('stool', 'kitchen', 226, 100, 15, 15), G('stool', 'kitchen', 226, 124, 15, 15), G('round', 'kitchen', 280, 96, 44, 44, 0),
  G('rug', 'dining', 386, 88, 84, 118), G('dining', 'dining', 386, 88, 40, 84, 0, { seats: 6 }), G('buffet', 'dining', 335, 122, 54, 16, 3),
  G('rug', 'living', 566, 106, 134, 98), G('sofa', 'living', 566, 160, 90, 38, 2), G('sofa', 'living', 478, 100, 72, 36, 3), G('chair', 'living', 650, 82, 34, 34, 1), G('chair', 'living', 650, 128, 34, 34, 1),
  G('coffee', 'living', 566, 104, 48, 28), G('piano', 'living', 500, 34, 58, 24, 0),
  G('bench', 'entry', 552, 256, 52, 15, 2), G('runner', 'entry', 480, 229, 130, 34), G('runner', 'hall', 416, 366, 30, 128),
  G('desk', 'office', 520, 338, 66, 32, 0), G('ochair', 'office', 520, 372, 24, 24, 2), G('shelf', 'office', 452, 366, 72, 14, 3), G('chair', 'office', 562, 292, 28, 28, 0),
  G('rug', 'pbed', 268, 420, 100, 120), G('bed', 'pbed', 285, 412, 76, 84, 1, { big: 1 }), G('night', 'pbed', 316, 362, 22, 18, 1), G('night', 'pbed', 316, 440, 18, 18, 1),
  G('dresser', 'pbed', 78, 536, 64, 20, 2), G('chair', 'pbed', 60, 420, 34, 34, 3), G('rounds', 'pbed', 96, 420, 20, 20),
  G('bed', 'b2', 374, 620, 60, 80, 3), G('night', 'b2', 342, 580, 18, 18, 3), G('dresser', 'b2', 463, 648, 52, 18, 1),
  G('bed', 'b3', 579, 620, 60, 80, 1), G('night', 'b3', 611, 580, 18, 18, 1), G('dresser', 'b3', 490, 648, 52, 18, 3),
  G('car', 'garage', 770, 528, 74, 186, 3), G('car', 'garage', 770, 702, 70, 172, 3), G('bench2', 'garage', 720, 427, 120, 24, 0)
];

/* Dimension strings. ax, from, to: the model lines each printed value spans; at: where to draw it (null = not drawn).
   px: line ends measured on the image. q: p = legible, o = partly overprinted, read with help from the chain, d = derived (not printed). */
const D = (ax, a, b, txt, px, q, at, note) => ({ ax, a, b, v: ftin(txt), txt, px, q: q || 'p', at: at === undefined ? null : at, note });
function ftin(s) {
  s = String(s).trim().toLowerCase().replace(/[\u2019\u2032]/g, "'").replace(/[\u201d\u2033]/g, '"').replace(/feet|foot|ft\.?/g, "'").replace(/inches|inch|in\.?/g, '"');
  let m = s.match(/^(-?\d+(?:\.\d+)?)\s*'\s*(?:-?\s*(\d+(?:\.\d+)?)\s*"?)?$/); if (m) return +m[1] * 12 + (+(m[2] || 0));
  m = s.match(/^(\d+(?:\.\d+)?)\s*"$/); if (m) return +m[1];
  m = s.match(/^(\d+)[\s-]+(\d+(?:\.\d+)?)$/); if (m) return +m[1] * 12 + +m[2];
  m = s.match(/^(\d+(?:\.\d+)?)$/); if (m) return +m[1] * 12;
  return NaN;
}
const fmt = v => { const n = v < 0 ? '-' : '', a = Math.round(Math.abs(v)); const f = Math.floor(a / 12), i = a - f * 12; return n + (f ? f + "'" + (i ? ' ' + i + '"' : '') : i + '"'); };
const DIMS = [
  D('x', 64, 525, '38\' 5"', [125, 451], 'p', -46), D('x', 525, 591, '5\' 6"', [451, 498], 'p', -46), D('x', 591, 688, '8\' 1"', [498, 566], 'p', -46),
  D('y', 0, 85, '7\' 1"', [27, 88], 'p', 730), D('y', 85, 192, '8\' 11"', [88, 163], 'p', 730), D('x', 688, 702, '1\' 2"', [566, 576], 'o', 72),
  D('x', 589, 702, '9\' 5"', [496, 576], 'p', 210), D('y', 192, 411, '18\' 3"', [163, 318], 'p', 610),
  D('x', 589, 879, '24\' 2"', [496, 701], 'p', 390), D('y', 411, 774, '30\' 3"', [318, 575], 'p', 906), D('x', 592, 879, '23\' 11"', [498, 701], 'p', 800),
  D('y', 699, 774, '6\' 3"', [522, 575], 'p', 572), D('x', 0, 592, '49\' 4"', [80, 498], 'p', 800),
  D('y', 623, 699, '6\' 4"', [468, 522], 'p', -28), D('y', 383, 623, '19\' 11"', [299, 468], 'p', -28, 'The west chain sums to 58\' 2", the east chain to 58\' 3". The interior chain also gives 58\' 3", so the 1" stays here.'),
  D('x', 18, 100, '6\' 10"', [92, 150], 'p', 362), D('y', 158, 383, '18\' 9"', [140, 299], 'p', 40), D('x', 64, 100, '3\'', [125, 150], 'p', 178), D('y', 0, 158, '13\' 2"', [27, 139], 'p', 40),
  D('x', 104, 323, '18\' 3"', [153.5, 308], 'p'), D('y', 4, 154, '12\' 6"', [30, 137], 'p'), D('x', 68, 100, '2\' 8"', [128, 150], 'p'), D('x', 104, 219, '9\' 7"', [153, 235], 'p'), D('x', 219, 323, '8\' 8"', [234, 308], 'o'),
  D('x', 104, 216, '9\' 4"', [153, 232], 'p'), D('x', 216, 323, '8\' 11"', [232, 308], 'p'), D('y', 30, 192, '13\' 6"', [49, 163], 'p'), D('y', 30, 140, '9\' 2"', [49, 127], 'o'), D('y', 140, 162, '1\' 10"', [126, 142], 'o'), D('y', 26, 140, '9\' 6"', [47, 128], 'p'),
  D('y', 162, 326, '13\' 8"', [142, 258], 'p'), D('y', 265, 326, '5\' 1"', [215, 258], 'p'),
  D('x', 327, 447, '10\'', [311, 396], 'o'), D('y', 4, 158, '12\' 10"', [30, 139], 'o'), D('x', 453, 684, '19\' 3"', [400, 563], 'p'), D('y', 4, 188, '15\' 4"', [30, 160], 'p'),
  D('y', 4, 87, '6\' 11"', [30, 89], 'p'), D('y', 87, 188, '8\' 5"', [89, 161], 'p', null, 'Splits at the middle of the 4" jog wall, not at its face.'), D('x', 688, 698, '10"', [566, 573], 'o'),
  D('x', 327, 385, '4\' 10"', [311, 352], 'o'), D('x', 389, 447, '4\' 10"', [355, 396], 'o'), D('x', 323, 585, '21\' 10"', [308, 493.5], 'p'), D('y', 192, 265, '6\' 1"', [163, 215], 'o'),
  D('x', 323, 392, '5\' 9"', [308, 357], 'p'), D('x', 392, 440, '4\'', [357, 391], 'p'), D('x', 440, 585, '12\' 1"', [391, 493.5], 'p'), D('x', 444, 585, '11\' 9"', [394, 493.5], 'p'), D('y', 269, 411, '11\' 10"', [218, 319], 'p'),
  D('y', 265, 445, '15\'', [215, 342], 'p'), D('x', 327, 388, '5\' 1"', [311, 354.5], 'o'), D('x', 331, 388, '4\' 9"', [314, 354.5], 'p'), D('y', 332, 441, '9\' 1"', [262, 339.5], 'p'),
  D('x', 331, 392, '5\' 1"', [314, 357], 'p'), D('x', 440, 519, '6\' 7"', [391, 447], 'p'), D('x', 444, 519, '6\' 3"', [394, 447], 'o'), D('y', 415, 441, '2\' 2"', [321, 339], 'o'),
  D('x', 331, 519, '15\' 8"', [314, 447], 'p'), D('y', 445, 509, '5\' 4"', [342, 387], 'p', null, 'First digit is ambiguous in the image. 6\' 4" would put the hall wall a foot lower than drawn.'),
  D('x', 523, 622, '8\' 3"', [449.5, 519.5], 'o'), D('y', 415, 509, '7\' 10"', [321, 387], 'o'),
  D('x', 104, 327, '18\' 7"', [153.5, 311], 'p'), D('y', 332, 387, '4\' 7"', [262, 301.5], 'p'), D('x', 22, 104, '6\' 10"', [95.5, 153], 'p'), D('y', 387, 547, '13\' 4"', [302, 414.5], 'p'), D('y', 332, 547, '17\' 11"', [262, 414.5], 'p'),
  D('x', 22, 125, '8\' 7"', [95.5, 168], 'p'), D('x', 125, 191, '5\' 6"', [168, 215], 'p'), D('x', 191, 327, '11\' 4"', [215, 311], 'p'),
  D('x', 178, 293, '9\' 7"', [206, 288], 'p'), D('y', 547, 570, '1\' 11"', [414.5, 430.5], 'p'), D('y', 570, 695, '10\' 5"', [430.5, 519], 'p'), D('y', 547, 695, '12\' 4"', [414.5, 519], 'p'),
  D('x', 191, 236, '3\' 9"', [215, 247], 'p'), D('x', 240, 327, '7\' 3"', [250, 311], 'p'), D('y', 551, 695, '12\'', [417, 519], 'o'),
  D('x', 22, 121, '8\' 3"', [95.5, 165], 'p'), D('y', 551, 585, '2\' 10"', [417, 441], 'o'), D('x', 4, 18, '1\' 2"', [83, 92.5], 'p'), D('y', 589, 695, '8\' 10"', [444, 519], 'o'),
  D('x', 331, 475, '12\'', [314, 415.5], 'p'), D('x', 479, 622, '11\' 11"', [418.5, 519.5], 'p'), D('y', 513, 695, '15\' 2"', [391, 519], 'p'), D('y', 541, 695, '12\' 10"', [410, 519], 'p'),
  D('x', 331, 433, '8\' 6"', [314, 386], 'p'), D('x', 433, 475, '3\' 6"', [386, 415.5], 'p'), D('x', 479, 519, '3\' 4"', [418.5, 447], 'p'), D('x', 519, 622, '8\' 7"', [447, 519.5], 'o'), D('y', 513, 537, '2\'', [390.5, 407.5], 'o'),
  D('x', 626, 875, '20\' 9"', [522, 698], 'p'), D('y', 415, 699, '23\' 8"', [321.5, 522], 'p'), D('x', 596, 626, '2\' 6"', [501, 522], 'o', null, 'Overprinted. Set by 23\' 3" less 20\' 9".'), D('y', 699, 770, '5\' 11"', [522, 572], 'p'),
  D('x', 596, 875, '23\' 3"', [501, 698], 'p'), D('y', 415, 770, '29\' 7"', [321.5, 572], 'p', null, 'Second digit is ambiguous in the image. 30\' 3" less two 4" walls gives 29\' 7".')
];

/* ---------- parametric engine ---------- */
const uniq = a => [...new Set(a)].sort((p, q) => p - q);
const inWall = (ax, lo, hi) => WALLS.some(w => ax === 'x' ? (w.x1 - w.x0 <= 6 && w.x0 <= lo && w.x1 >= hi) : (w.y1 - w.y0 <= 6 && w.y0 <= lo && w.y1 >= hi));
const GRID = {};
for (const ax of ['x', 'y']) {
  const L = [];
  WALLS.forEach(w => { const t = ax === 'x' ? w.x1 - w.x0 : w.y1 - w.y0; if (t <= 6) L.push(...(ax === 'x' ? [w.x0, w.x1] : [w.y0, w.y1])); });
  L.push(...(ax === 'x' ? [0, 879] : [-14, 774]), ...(ax === 'x' ? [80] : [162, 625]));
  const g = uniq(L); GRID[ax] = { g, lock: g.slice(1).map((v, i) => inWall(ax, g[i], v)), w: g.slice(1).map((v, i) => v - g[i]) };
}
const defaults = () => ({ gx: GRID.x.w.slice(), gy: GRID.y.w.slice(), ceil: 96, rc: {}, op: {}, slope: 4 });
function mapper(ax, w) {
  const { g } = GRID[ax]; const o0 = ax === 'x' ? 0 : -14; const out = [o0]; w.forEach((d, i) => out.push(out[i] + d));
  /* keep the origin on its own face: Y = 0 stays the main north wall */
  if (ax === 'y') { const z = out[g.indexOf(0)]; for (let i = 0; i < out.length; i++) out[i] -= z; }
  return v => { if (v <= g[0]) return v - g[0] + out[0]; const n = g.length - 1; if (v >= g[n]) return v - g[n] + out[n]; let i = 0; while (g[i + 1] < v) i++; const t = (v - g[i]) / (g[i + 1] - g[i]); return out[i] + t * (out[i + 1] - out[i]); };
}
/* Resize a room: the change is shared among the free bays the room spans. Wall thicknesses are locked, so every wall stays joined. */
function resizeRoom(P, room, ax, size) {
  const r = ROOMS.find(q => q.id === room), [a, b] = ax === 'x' ? r.dx : r.dy, G0 = GRID[ax], key = ax === 'x' ? 'gx' : 'gy', w = P[key].slice();
  const ia = G0.g.indexOf(a), ib = G0.g.indexOf(b); if (ia < 0 || ib < 0) return P;
  let fixed = 0, free = 0, base = 0; for (let i = ia; i < ib; i++) { if (G0.lock[i]) fixed += w[i]; else { free += w[i]; base += G0.w[i]; } }
  const lo = fixed + base * .6, hi = fixed + base * 1.8, s = Math.min(hi, Math.max(lo, size)), k = (s - fixed) / free;
  for (let i = ia; i < ib; i++) if (!G0.lock[i]) w[i] *= k;
  return Object.assign({}, P, { [key]: w });
}
const editable = (room, ax) => { const r = ROOMS.find(q => q.id === room), d = ax === 'x' ? r.dx : r.dy, g = GRID[ax].g; return g.includes(d[0]) && g.includes(d[1]); };

function build(P) {
  const X = mapper('x', P.gx), Y = mapper('y', P.gy);
  const walls = WALLS.map(w => {
    const hz = w.x1 - w.x0 > w.y1 - w.y0, A = hz ? X : Y, lo = hz ? w.x0 : w.y0, hi = hz ? w.x1 : w.y1;
    const open = w.open.map(o => {
      const z = ZO[o.id] || Z[o.k], e = P.op[o.id] || {}, base = o.b - o.a, span = A(o.b) - A(o.a), wd = e.w || (w.id === 'KW' || /cased|fire/.test(o.k) ? span : Math.min(base, span + .001));
      const c = (A(o.a) + A(o.b)) / 2; let a = c - wd / 2, b = c + wd / 2; const L = A(lo) + 1, H = A(hi) - 1; if (a < L) { b += L - a; a = L; } if (b > H) { a = Math.max(L, a - (b - H)); b = H; }
      return Object.assign({}, o, { a, b, w: b - a, sill: e.sill ?? z[0], head: Math.max((e.sill ?? z[0]) + 6, e.head ?? z[1]), wall: w.id, hz, ext: w.ext });
    });
    return { id: w.id, ext: w.ext, hz, x0: X(w.x0), y0: Y(w.y0), x1: X(w.x1), y1: Y(w.y1), t: hz ? w.y1 - w.y0 : w.x1 - w.x0, open };
  });
  const rooms = ROOMS.map(r => {
    const rects = r.rects.map(q => [X(q[0]), Y(q[1]), X(q[2]), Y(q[3])]);
    const area = rects.reduce((s, q) => s + (q[2] - q[0]) * (q[3] - q[1]), 0) / 144;
    return Object.assign({}, r, { rects, area, w: X(r.dx[1]) - X(r.dx[0]), d: Y(r.dy[1]) - Y(r.dy[0]), bx: [X(r.dx[0]), X(r.dx[1])], by: [Y(r.dy[0]), Y(r.dy[1])], ceil: P.rc[r.id] || P.ceil, base: ROOMS.find(q => q.id === r.id) });
  });
  const near = (v, ax, room) => { const r = ROOMS.find(q => q.id === room); return r.rects.some(q => (ax === 'x' ? [q[0], q[2]] : [q[1], q[3]]).some(e => Math.abs(e - v) <= 5)); };
  const fixtures = FIX.map(f => {
    const ax = (M, k, p, q) => { const l = near(p, k, f.room), h = near(q, k, f.room), s = q - p; if (l && h) return [M(p), M(q)]; if (l) return [M(p), M(p) + s]; if (h) return [M(q) - s, M(q)]; const c = M((p + q) / 2); return [c - s / 2, c + s / 2]; };
    /* built-in runs follow the bay they were drawn in; loose fixtures keep their size */
    const run = /base|upper|tall|hearth|curb|rod|shelves|shower|bigtub/.test(f.k);
    const [x0, x1] = run ? [X(f.x0), X(f.x1)] : ax(X, 'x', f.x0, f.x1), [y0, y1] = run ? [Y(f.y0), Y(f.y1)] : ax(Y, 'y', f.y0, f.y1);
    return Object.assign({}, f, { x0, y0, x1, y1 });
  });
  const furn = FURN.map(f => Object.assign({}, f, { x: X(f.x), y: Y(f.y) }));
  const dims = DIMS.map(d => { const M = d.ax === 'x' ? X : Y, N = d.ax === 'x' ? Y : X; return Object.assign({}, d, { ma: M(d.a), mb: M(d.b), m: M(d.b) - M(d.a), base: d.b - d.a, atm: d.at === null ? null : N(d.at), meas: (d.px[1] - d.px[0]) / (d.ax === 'x' ? CAL.sx : CAL.sy) * 12 }); });
  const M = { P, X, Y, walls, rooms, fixtures, furn, dims, openings: walls.flatMap(w => w.open), ceil: P.ceil };
  M.bounds = { x0: 0, y0: Y(-14), x1: X(879), y1: Y(774) };
  M.roomAt = (x, y) => rooms.find(r => r.rects.some(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]));
  M.solids = walls.flatMap(w => pieces(w));
  return M;
}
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
  const loose = M.walls.filter(w => [0, 1].some(e => { const x = w.hz ? (e ? w.x1 : w.x0) : (w.x0 + w.x1) / 2, y = w.hz ? (w.y0 + w.y1) / 2 : (e ? w.y1 : w.y0); return !M.walls.some(v => v !== w && x >= v.x0 - .05 && x <= v.x1 + .05 && y >= v.y0 - .05 && y <= v.y1 + .05); }));
  out.push({ n: 'Every wall end is joined', ok: !loose.length, d: loose.length ? 'Loose: ' + loose.map(w => w.id).join(', ') : M.walls.length + ' walls, ' + M.walls.length * 2 + ' ends checked.' });
  let ov = 0; M.rooms.forEach((r, i) => M.rooms.slice(i + 1).forEach(s => r.rects.forEach(p => s.rects.forEach(t => { const w = Math.min(p[2], t[2]) - Math.max(p[0], t[0]), h = Math.min(p[3], t[3]) - Math.max(p[1], t[1]); if (w > .1 && h > .1) ov++; }))));
  out.push({ n: 'No two rooms overlap', ok: !ov, d: M.rooms.length + ' rooms compared pairwise.' });
  const bad = M.openings.filter(o => { const w = M.walls.find(v => v.id === o.wall); return M.openings.some(p => p !== o && p.wall === o.wall && p.a < o.b && p.b > o.a) || o.a < (w.hz ? w.x0 : w.y0) - .01 || o.b > (w.hz ? w.x1 : w.y1) + .01; });
  out.push({ n: 'Openings sit inside their walls', ok: !bad.length, d: bad.length ? bad.map(o => o.id).join(', ') : M.openings.length + ' openings, none overlapping.' });
  const blind = M.openings.filter(o => { if (o.k === 'fire') return 0; const w = M.walls.find(v => v.id === o.wall), c = (o.a + o.b) / 2, s = [[-3, 0], [3, 1]].map(([d, f]) => w.hz ? M.roomAt(c, f ? w.y1 + d : w.y0 + d) : M.roomAt(f ? w.x1 + d : w.x0 + d, c)); return o.ext && o.k !== 'cased' ? !(s[0] || s[1]) : !(s[0] && s[1]); });
  out.push({ n: 'Every doorway joins two spaces', ok: !blind.length, d: blind.length ? blind.map(o => o.id).join(', ') : 'Interior openings have a room on both sides.' });
  const reach = new Set(['entry']); let grew = 1; const adj = links(M); while (grew) { grew = 0; adj.forEach(([a, b]) => { if (reach.has(a) !== reach.has(b)) { reach.add(a); reach.add(b); grew = 1; } }); }
  const cut = M.rooms.filter(r => !reach.has(r.id));
  out.push({ n: 'Every room is reachable from the front door', ok: !cut.length, d: cut.length ? cut.map(r => r.n).join(', ') : 'Circulation graph has ' + adj.length + ' links.' });
  return out;
}
/* Which rooms connect: through openings, or along an open edge */
function links(M) {
  const L = []; M.openings.forEach(o => { if (/win|fire|side|garage/.test(o.k)) return; const w = M.walls.find(v => v.id === o.wall), c = (o.a + o.b) / 2; const a = w.hz ? M.roomAt(c, w.y0 - 3) : M.roomAt(w.x0 - 3, c), b = w.hz ? M.roomAt(c, w.y1 + 3) : M.roomAt(w.x1 + 3, c); if (a && b) L.push([a.id, b.id, o.id]); });
  M.rooms.forEach((r, i) => M.rooms.slice(i + 1).forEach(s => { let hit = 0; r.rects.forEach(p => s.rects.forEach(t => { const w = Math.min(p[2], t[2]) - Math.max(p[0], t[0]), h = Math.min(p[3], t[3]) - Math.max(p[1], t[1]); if ((Math.abs(w) < .1 && h > 12) || (Math.abs(h) < .1 && w > 12)) hit = 1; })); if (hit) L.push([r.id, s.id, 'open']); }));
  return L;
}
const bays = M => { const a = c => M.rooms.filter(r => c(r)).reduce((s, r) => s + r.area, 0); let g = 0; const C = cells(M); for (let j = 0; j < C.ny; j++) for (let i = 0; i < C.nx; i++) { const x = (C.X[i] + C.X[i + 1]) / 2, y = (C.Y[j] + C.Y[j + 1]) / 2; if (M.walls.some(w => x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1) || M.roomAt(x, y)) g += (C.X[i + 1] - C.X[i]) * (C.Y[j + 1] - C.Y[j]); } return { floor: a(r => r.cat !== 'garage'), garage: a(r => r.cat === 'garage'), gross: g / 144 }; };

const HOUSE = { CAL, px2x, px2y, x2px, y2px, WALLS, ROOMS, FIX, FURN, DIMS, GRID, defaults, build, resizeRoom, editable, pieces, cells, audit, links, areas: bays, ftin, fmt };
root.HOUSE = HOUSE; if (typeof module !== 'undefined') module.exports = HOUSE;
})(typeof window !== 'undefined' ? window : globalThis);
