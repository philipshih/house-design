# House design

A measured model of a single-story, three-bedroom house, five renovation concepts, and a rendered interior design in warm colors with Japanese-style simplicity. Everything is drawn from one set of dimensions, read from the permit drawings.

**Keep this repository private.** `source/permit-drawings.pdf` shows the owners' names, the street address, the engineer's stamp and photos of the site. The rest of the repository leaves those out.

![Formal living room](interiors/images/04-formal-living-room.jpg)

## What is here

| Folder | Contents |
|---|---|
| `source/` | The two files the project started from: the floor plan sketch and the 15-page permit drawing set |
| `app/` | Interactive model: scaled plan, 3D dollhouse, walkthrough, overlay check, room and opening lists |
| `floor-plan-*.svg` | Scaled plans of the existing house and the permitted remodel |
| `concepts/` | Five renovation concepts compared with the existing house, and `drawing-set.pdf` (22 sheets) |
| `interiors/` | Interior design: scene code, renderer, web page |
| `interiors/images/` | The 20 finished room images, full size |
| `interiors/history/` | The first look, before the warm Japanese direction, and one-off scripts whose changes are already in the code |
| `tools/` | Checks on the model, and the scripts that read measurements from the drawings |
| `docs/` | [The briefs](docs/briefs.md) and [the review of walnut doors and bed wall](docs/walnut-review.md) |

## Open the pages

Each page is plain HTML and needs no build step. The first two load React and Three.js from the web.

```bash
python3 -m http.server 8431 --directory app
```

```bash
python3 -m http.server 8432 --directory concepts
```

```bash
python3 -m http.server 8433 --directory interiors/page
```

Then open `http://localhost:` with the same port number.

## Rebuild the images

This needs a Mac with a Metal GPU, Apple's command line tools, Node and Python 3. Keep the Mac plugged in: all 20 views took about 45 minutes on the one used here, and need about 4 GB of disk.

```bash
pip3 install -r requirements.txt
```

```bash
interiors/render.sh
```

Name views to render only those, or set `QUICK=1` for a small rough look in `interiors/out/`:

```bash
QUICK=1 interiors/render.sh kitchen
```

| To change | Edit |
|---|---|
| Room sizes, walls, windows, doors | `concepts/model.js` for the interiors and concepts, `app/model.js` for the interactive model |
| Furniture and built-ins in each room | `interiors/rooms.js` |
| Furniture designs | `interiors/wa.js` (current pieces), `interiors/furn.js` (the rest) |
| Colors and materials | `interiors/shell.js` |
| Camera positions, lenses, exposure | `interiors/main.js`, `interiors/doll.js` |
| Page text, finish and furniture lists | `interiors/page/data.js`, then `interiors/render.sh page` |

The renderer is a small path tracer written for this project (`interiors/pt.metal`, `interiors/pt.mm`). `interiors/post.py` turns its raw output into finished photographs.

## Rebuild the drawings and check the model

```bash
node tools/make-floor-plans.js
```

```bash
concepts/make-drawing-set.sh
```

```bash
node tools/check-model.js
```

`check-model.js` compares every wall line with the permit sheets and every room with its printed size. `stress-model.js` resizes each room many ways and confirms the walls still close. `check-concepts.js` audits the five concepts.

The scripts in `tools/read-drawings/` are the working scripts used to take measurements from the PDF. They are a record of the method, not a one-step import: their results are already in `app/source.js` and the model files.

## Good to know

- The two `model.js` files share an origin but are separate copies. A dimension changed in one has to be changed in the other.
- The interiors use the existing layout, not one of the five concepts.
- The concepts and interiors are design studies, not construction documents. Structural notes need an engineer, and the 4 to 5 in ceiling recesses need checking against the framing.
- The garden, paving and planting outside the windows are invented.
- The typeface is Hanken Grotesk, under the SIL Open Font License.
