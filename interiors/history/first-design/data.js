/* Page content: views, finishes, furniture. Sizes are the ones modeled. */
const v = (id, n, room, title, text, a, b) => ({ id, n, room, title, text, shots: [a, b] });
exports.views = [
  v('entry', 1, 'Entry', 'Entryway, looking into the house', 'From the front door you see the full depth of the house, ending at the family room’s garden doors. The two coat closets sit behind tall flat walnut doors, and a 78 in cased opening on the right leads to the living room.', ['entry', 'From the front door'], ['entry2', 'Back toward the front door']),
  v('kitchen', 2, 'Kitchen', 'Kitchen from the family room', 'The peninsula keeps its drawn position, with a honed quartzite waterfall end and seating for two. Refrigerator, ovens and pantry sit inside one walnut wall, which leaves the plaster hood as the only freestanding shape.', ['kitchen', 'From the hall side of the family room'], ['kitchen2', 'Toward the garden window']),
  v('family', 3, 'Family room', 'Family room, looking toward the kitchen', 'The sofa backs onto the peninsula and faces the media wall: 17 ft of floor-to-ceiling walnut with closed storage at both ends and a travertine panel behind the television, which shows artwork when it is off.', ['family', 'Toward the kitchen'], ['family2', 'Toward the media wall and garden doors']),
  v('living', 4, 'Living room', 'Formal living room', 'Vein-cut travertine runs from the hearth to the ceiling around the existing firebox. A sofa, two leather chairs and two swivel chairs form one conversation group, and the swivel chairs can also turn to the dining table.', ['living', 'Toward the fireplace and street window'], ['living2', 'Toward the entry']),
  v('dining', 5, 'Dining area', 'Dining area', 'An 88 in oval walnut table seats eight under a 58 in alabaster light. The room stays open to the living room, and the pocket door to the kitchen stays where it is drawn.', ['dining', 'From the living room'], ['dining2', 'From the window side']),
  v('bedroom', 6, 'Primary bedroom', 'Primary bedroom', 'The bed wall is walnut from floor to ceiling behind a 140 in upholstered headboard. Two swivel chairs take the alcove beside the garden doors, and the fireplace repeats the travertine of the living room.', ['bedroom', 'Toward the bed wall'], ['bedroom2', 'Toward the garden alcove']),
  v('bath', 7, 'Primary bathroom', 'Primary bathroom', 'A 9 ft floating walnut vanity faces the walnut-lined opening to the tub and shower. Vanity top and tub deck are the same travertine, and limestone replaces the carpet drawn in the vanity area.', ['bath', 'From the vanity to the wet room'], ['bath2', 'The tub under the garden window']),
  v('closet', 8, 'Walk-in closet', 'Walk-in closet', 'Floor-to-ceiling walnut on three walls: hanging, reeded drawers, lit open shelves and a full-length mirror. A bouclé bench sits in the middle on an ivory rug.', ['closet', 'From the closet doors'], ['closet2', 'Toward the mirror']),
  v('office', 9, 'Office', 'Home office', 'A walnut library wall 11 ft 7 in long holds books above and closed cabinets below. The desk sits free of the walls with the front window behind it and the glazed double doors to the side.', ['office', 'Toward the library wall'], ['office2', 'From the window toward the doors']),
  v('dollhouse', 10, 'Whole house', 'Overhead dollhouse view', 'Roof and ceilings are lifted off and the walls stop at 9 ft, the ceiling height. Every room is furnished with the same pieces and finishes, including the two smaller bedrooms, the hall baths and the laundry. The garage is left empty.', ['doll', 'From the street side'], ['dollrear', 'From the garden side']),
];
exports.finishes = [
  ['oak', 'European white oak', 'Wide planks, 9½ in, matte finish', 'All floors except the baths and laundry'],
  ['walnut', 'American walnut', 'Flat fronts, vertical grain, satin finish', 'Cabinets, doors, cased openings, bed wall, library'],
  ['walnutreed', 'Reeded walnut', 'Half-round reeds, about 1 in', 'Peninsula, vanity, consoles, closet drawers'],
  ['travertine', 'Travertine', 'Vein cut, honed', 'Fireplaces, vanity, tub deck, media panel, tables'],
  ['limefloor', 'Limestone', 'Honed, 36 × 24 in tiles', 'Bath and laundry floors, shower walls, hearths'],
  ['quartzite', 'Warm white quartzite', 'Honed, gold veining', 'Kitchen counters, splash and waterfall ends, laundry'],
  ['plaster', 'Lime plaster', 'Warm neutral, hand troweled', 'All walls, kitchen hood, dome pendants'],
  ['bronze', 'Aged bronze', 'Brushed, dark', 'Pulls, taps, mirror frames, lamp stems'],
  ['boucle', 'Ivory bouclé', 'Wool blend', 'Sofas, swivel chairs, benches'],
  ['leather', 'Cognac leather', 'Aniline, matte', 'Lounge chairs, counter stools, desk chair'],
  ['drapecloth', 'Ivory linen', 'Sheer weight, hung from ceiling pockets', 'Drapery in every main room'],
  ['rugivory', 'Ivory wool rug', 'Low loop pile', 'Living, family, bedrooms, closet'],
];
const A = 'Alabaster';
exports.rooms = [
  ['Room', 'Floor', 'Walls', 'Millwork', 'Stone', 'Light'],
  ['Entry and hall', 'Oak, wool runners', 'Plaster', 'Walnut closet doors, reeded console 44 in', 'Travertine console top', `${A} pendant, wall lights, table lamp`],
  ['Kitchen', 'Oak', 'Plaster, quartzite splash', 'Walnut tall wall 107 in, reeded peninsula, window seat', 'Quartzite', 'Three plaster domes, downlights, ceiling cove'],
  ['Family room', 'Oak, ivory rug', 'Plaster', 'Walnut media wall 204 in', 'Travertine panel and ledge', `${A} pendant, arc lamp, lit shelves, cove`],
  ['Living room', 'Oak, ivory rug', 'Plaster', 'Reeded console 74 in', 'Travertine fireplace, limestone hearth', `${A} pendant, table lamps, coves`],
  ['Dining area', 'Oak, patterned rug', 'Plaster', 'Reeded console 62 in', 'Travertine console top', `${A} linear light 58 in, table lamp, cove`],
  ['Primary bedroom', 'Oak, ivory rug', 'Plaster, walnut bed wall', 'Walnut night stands, reeded console 52 in', 'Travertine fireplace', `${A} pendant, bedside lamps, arc lamp, cove`],
  ['Primary bathroom', 'Limestone', 'Plaster, limestone shower', 'Reeded floating vanity 112 in', 'Travertine vanity and tub deck', `${A} wall lights, downlights, cove`],
  ['Walk-in closet', 'Oak, ivory rug', 'Walnut', 'Full-height walnut on three walls', 'None', `${A} pendant, lit shelves`],
  ['Office', 'Oak, taupe rug', 'Plaster', 'Walnut library 139 in', 'Travertine library ledge', `${A} linear light 46 in, desk lamp, lit shelves, cove`],
];
exports.furniture = [
  ['Piece', 'Size', 'Material', 'Rooms'],
  ['Sofa, rounded arms', '92 × 38 × 27½ in', 'Ivory bouclé, walnut plinth', 'Living, family'],
  ['Swivel chair', '31 in across, 29 in high', 'Ivory or taupe bouclé', 'Living, family, office, primary bedroom'],
  ['Lounge chair', '29 × 29 in', 'Walnut frame, cognac leather', 'Living, family'],
  ['Coffee table, living', '58 × 34 × 13½ in', 'Travertine', 'Living'],
  ['Coffee table, family', '50 × 30 × 13½ in', 'Travertine', 'Family'],
  ['Side table', '12 to 17 in across, 17 to 21 in high', 'Reeded walnut or travertine', 'Living, family, bedroom, bath'],
  ['Dining table, seats eight', '88 × 41 × 29½ in', 'Walnut, two reeded pedestals', 'Dining'],
  ['Dining chair', '18 in seat height', 'Walnut, linen seat', 'Dining, breakfast table'],
  ['Counter stool', '26 in seat height', 'Walnut, cognac leather', 'Kitchen'],
  ['Breakfast table', '42 in across, 29 in high', 'Travertine, reeded walnut base', 'Kitchen'],
  ['Primary bed', '76 × 84 in, headboard 140 in', 'Taupe linen upholstery', 'Primary bedroom'],
  ['Night stand', '26 × 18 in', 'Walnut, travertine top', 'Primary bedroom'],
  ['Bench', '30 to 54 in wide, 17½ in high', 'Bouclé, walnut ends', 'Entry, bedroom, bath, closet'],
  ['Desk', '68 × 31 × 29½ in', 'Walnut, reeded base', 'Office'],
  ['Console', '44 to 74 in wide, 30 to 33 in high', 'Reeded walnut, travertine top', 'Entry, dining, living, bedroom'],
];
exports.changes = [
  ['Kitchen upper cabinets', 'The hanging cabinets beside the hood are left off. Storage moves to the tall walnut wall.'],
  ['Kitchen window seat', 'The counter at the east window becomes a built-in seat with a 42 in breakfast table.'],
  ['Kitchen peninsula', 'The top overhangs 12 in for two stools; the model showed three.'],
  ['Walk-in closet', 'Shelving is added on two walls. The drawings show one hanging rod.'],
  ['Vanity area', 'Limestone replaces the carpet.'],
  ['Fireplaces', 'New stone faces and hearths; firebox sizes are unchanged.'],
  ['Ceiling recesses', 'Light coves are 4 in deep and curtain pockets 5 in. A contractor needs to check them against the ceiling framing.'],
  ['Outside', 'Garden, terrace paving and planting are invented to give the windows a view.'],
];
