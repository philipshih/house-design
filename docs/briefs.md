# The briefs

The requests this project was built from, word for word.

## 1. Measured model

Sent with the floor plan sketch, then the permit drawings ("More clear details here").

```text
Act as an expert residential architect, architectural draftsman,
computational designer and 3D visualization specialist.

I have attached an existing residential floor plan. Your objective
is to reconstruct this house as an accurate, editable, dimensionally
consistent architectural model.

Use your maximum reasoning and visual analysis capabilities.

PHASE 1 — Architectural extraction

Carefully examine the entire uploaded image, including small text,
dimension lines, wall thicknesses, openings and architectural symbols.

Extract and catalog:

• Every exterior and interior wall
• Every room and its dimensions
• Every doorway and door swing
• Every window and exterior opening
• Closets and built in cabinetry
• Kitchen appliances and counters
• Bathroom fixtures
• Fireplaces and hearths
• Garage dimensions and entrances
• Hallways and circulation paths

The house includes a primary bedroom suite, two additional bedrooms,
an office, formal dining room, living room, family room, kitchen,
laundry room, bathrooms and garage.

Preserve the orientation and irregular footprint of the original plan.

Use imperial measurements throughout.

Establish a Cartesian coordinate system with a single consistent
origin. Convert the floor plan into numerical geometry.

Use multiple visible dimension lines independently to calibrate
the image scale horizontally and vertically.

Distinguish printed measurements from measurements derived through
geometric inference. Resolve conflicting dimensions mathematically.

PHASE 2 — Verification

Create a clean, scaled SVG architectural floor plan.

Superimpose your reconstructed floor plan over the original image
using adjustable transparency.

Highlight discrepancies in red.

Check that all walls connect, room dimensions reconcile, doorways
align, and the exterior perimeter closes correctly.

Visually inspect your own output against the original image.
Iteratively correct discrepancies before proceeding.

PHASE 3 — Interactive architectural model

Build an interactive architectural application as a Claude Artifact
using React, SVG and Three.js.

Include:

• Scaled 2D architectural floor plan
• Interactive 3D dollhouse view
• First person walkthrough
• Orbit, zoom and pan controls
• Removable roof and ceilings
• Adjustable wall transparency
• Toggleable dimensions and room labels
• Toggleable furniture
• Measurement tool
• Adjustable ceiling heights
• Individual room selection
• Original floor plan overlay

Use a centralized parametric data model so that all views update
consistently when architectural dimensions change.

Make the design visually polished, with the quality of professional
residential architecture software.

Build the working artifact. Do not simply describe how to build it.

Preserve the existing architecture before proposing any renovations.
```

## 2. Five renovation concepts

```text
Now act as a principal residential architect specializing in luxury
residential renovations, spatial planning and contemporary homes.

Using the verified architectural model of my house, develop five
distinct renovation concepts.

The objective is to maximize architectural quality, functionality,
natural light, perceived spaciousness, privacy, storage, circulation
and long term property value.

Specifically investigate:

• Combining the kitchen, dining room and family room
• Expanding and relocating the kitchen
• Creating a large functional kitchen island
• Improving the relationship between the two living spaces
• Repurposing the formal dining room
• Improving the entryway and arrival experience
• Redesigning the primary bathroom and walk in closet
• Improving the secondary bedroom hallway
• Improving the laundry and garage connection
• Adding a mudroom and walk in pantry
• Reducing wasted hallway space
• Improving indoor outdoor connectivity
• Creating longer architectural sightlines
• Increasing natural light throughout the interior

Develop these five alternatives:

A. Minimal renovation preserving existing walls.

B. Moderate renovation with selective wall removal.

C. Luxury open concept renovation.

D. Complete interior architectural reconfiguration preserving
the exterior footprint.

E. Unrestricted architectural redesign allowing additions and
expansion where beneficial.

For every proposal produce:

1. A fully drawn, scaled floor plan.
2. An interactive furnished 3D model.
3. A demolition plan highlighting removed walls in red.
4. A construction plan highlighting new walls in blue.
5. Updated room dimensions and square footage.
6. Furniture and appliance layouts.
7. Circulation and sightline analysis.
8. Structural and plumbing considerations.
9. Relative construction complexity.
10. Specific advantages and disadvantages.

Maintain realistic furniture dimensions, walking clearances,
door swings and appliance clearances.

Identify walls requiring structural investigation.

Create an interactive comparison interface allowing me to switch
between the existing house and all five proposed designs while
maintaining the same camera position and scale.

Rank the proposals and explain which you would personally select
as the architect responsible for this project.

Be ambitious and creative. Challenge the existing room assignments
where a better architectural solution exists.
```

## 3. Interior design

```text
Act as an internationally recognized luxury residential interior
designer and architectural visualization artist.

Using the existing architectural model, develop a cohesive interior
design for the entire house.

Design direction:

Warm contemporary California luxury with organic modern influences,
natural materials, sophisticated architectural detailing and
understated elegance.

Use:

• Wide plank European white oak flooring
• Natural walnut cabinetry
• Honed natural stone
• Travertine and limestone
• Warm neutral plaster walls
• Integrated architectural lighting
• Recessed curtain tracks
• Sculptural contemporary furniture
• Floor to ceiling cabinetry
• Concealed storage
• Layered ambient, task and accent lighting
• Carefully proportioned architectural millwork

Create a consistent material and furniture specification shared
across every room.

Generate photorealistic architectural visualizations from multiple
camera positions within each room.

Maintain exact consistency with the architectural model, including
window locations, door openings, room proportions and ceiling heights.

Use physically realistic lighting, material textures, reflections,
shadows and furniture dimensions.

Show me:

1. Entryway looking into the house.
2. Kitchen from the family room.
3. Family room looking toward the kitchen.
4. Formal living room.
5. Dining area.
6. Primary bedroom.
7. Primary bathroom.
8. Walk in closet.
9. Home office.
10. An overhead furnished dollhouse view.

Use professional architectural photography composition with
realistic 24 to 35 mm equivalent lenses.

Avoid exaggerated wide angle distortion.

Produce the actual visualizations using available image generation
or rendering tools.
```

## 4. Changes along the way

- "why brown over other colors for the doors, and area behind the bed?"
- "Just pull latest designs and latest literature on this and see if it's justified or not" (answer: [walnut-review.md](walnut-review.md))
- "sure. owner says they like warm colors and japanese style simplicity."
