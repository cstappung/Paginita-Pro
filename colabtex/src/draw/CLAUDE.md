# ColabDraw — notes for Claude

`colabdraw.html` + `colabdraw-app.js`; entry `colabtex/src/draw-main.js`, modules in this folder. Rebuild with `npm run build` in `colabtex/`.

An Inkscape-style vector editor for figures, sharing everything it can with
ColabTeX: same Firebase project, same Google session (Auth persists per origin,
so being logged into one logs you into the other), same `RtdbProvider`.

**A drawing project is a normal project.** It lives in the same
`projects/<pid>` tree and is told apart by `meta.kind` — `"draw"` vs `"tex"`
(`fb.KIND_DRAW` / `fb.KIND_TEX`; projects predating ColabDraw have no `kind`
and read as `"tex"`). Members, roles, tokens, invites, share, duplicate, delete
and presence are therefore **the exact same code**, and
`firebase/database.rules.json` needed **no changes at all**. Each app filters
`fb.listProjects()` by kind so the two lists stay separate.

**The document is an SVG tree in Yjs.** `Y.Map "drawings"` maps path →
`Y.XmlFragment`, and each fragment holds one `<svg>` element that *is* the
file: size, `<defs>` and layers (`<g data-layer="…">`). Moving a shape or
changing a `fill` are CRDT attribute ops, not text replacement. Two traps that
shape the code:

- **A prelim (not yet integrated) fragment cannot be read** — `toArray()`
  returns empty and Yjs logs a warning. `svgToFragment()` returns one, so it
  must go through `DrawStore.put()`, which integrates it and hands back the
  usable version.
- **An integrated Yjs type cannot be re-inserted elsewhere**, exactly as with
  `Y.Text` in ColabTeX. Z-order, grouping and renaming therefore *clone and
  delete*; every element carries a stable `id` attribute so the selection can be
  rebuilt afterwards (`Tools.reselectByIds`).

**Units are millimetres.** The `<svg>` is written `width="160mm"
viewBox="0 0 160 120"`, so one user unit is one millimetre and a figure is the
size the panel says on paper. Imported SVGs are normalised to that on the way in
(`svgio.svgGeometry` + a `scale()` on the imported layer).

**The paper can be cropped, and its origin is not always (0,0).** The `page`
tool (⛶ in the rail, `P`) drags the four edges and corners like a photo crop,
and dragging inside slides the sheet under the drawing. It writes only the
`<svg>`'s `width`/`height`/`viewBox` through `Drawing.setBox(x,y,w,h)` — **no
shape is ever touched**, which is what makes it safe and undoable in one step.
Everything that reads the page must therefore honour `viewBox`'s x and y:
`canvas.pageBox()`, `refreshPage`, `_drawGrid` and `fitPage` do, and
`export.svgForRaster` already did. During the drag the frame is previewed via
`canvas.previewPage(box)`, which paints without writing to Yjs — same rule as
the shape drag.

**The grid magnet steps 1 mm, not 5.** At 5 mm it wasn't a magnet, it was a
mould: a 12×7 mm rectangle came out 10×5, a line drawn to (90, 62) came out
horizontal, and nothing could be nudged below half a centimetre. Whoever wants
a coarse grid types it in the bar.

`draw-main.js` is only glue, but one thing there is easy to get wrong:
`openDrawing` registers an `observeDeep` on the drawing's fragment and **must
unregister it** (`stopFragObserver`). `Drawing.destroy()` only closes the undo
manager, so without that every visit left a live observer on the same fragment
and the object panel repainted once per drawing ever opened.

Modules in [colabtex/src/draw/](colabtex/src/draw/):

- `doc.js` — the model: `DrawStore` (the project's drawings), `Drawing` (one
  open drawing: layers, add/remove, z-order, group/ungroup, undo). Every write
  goes through `Drawing.edit()`, one transaction with the `LOCAL` origin —
  the only calls that pass another origin are repairs nobody asked for
  (`repararDefs`), which still sync but must not eat an undo step. The
  `UndoManager` uses `captureTimeout: 0` — one action, one undo step; the
  default merges consecutive actions, which is right for typing and wrong for
  drawing. Two things about **styling** live here because they are model, not
  UI: `setAttrs` strips the same property from the element's `style` attribute
  (a `style="fill:red"` beats the `fill` attribute — the CSS cascade — and
  almost everything from Inkscape or matplotlib carries its colour there, so
  recolouring an imported figure did nothing at all), and when the target is a
  `<g>` it also strips the `HEREDABLES` properties from every descendant so the
  group's value is what cascades down. That is the *normal* case, not the odd
  one: a plain click selects the whole group. It is destructive by design —
  Inkscape does the same — and one Ctrl+Z restores it because it is one
  transaction. Symmetrically, `ungroup` **copies the group's inheritable
  attributes down** to children that lack them, multiplies `opacity` instead of
  inheriting it, and passes on `clip-path`; without that, ungrouping silently
  changed how the drawing looked.
- `geom.js` — pure geometry: matrices, `parseTransform`/`matToString`, bounding
  boxes, snapping, align/distribute, and `polygonPoints` (the vertices of a
  polygon or star). All of it verifiable without a browser. The polygon is
  inscribed in the drag **box**, not in a circle, so it is drawn corner to
  corner like the ellipse and a triangle can come out tall and narrow without
  scaling it afterwards; it starts at −90° because that is where a triangle's
  apex is expected — starting at 0° produced one lying on its side, which
  reads as a bug.

  It also owns the **curve** (`curvaPath`, `curvaSpec`, `curvaExtremos`,
  `esCurva`), which is a `<path>` carrying `data-curva` and `data-ondas`.
  Four decisions:
  - **The stored thing is the recipe, not just the trace.** Curvature is the
    arc's sagitta as a percentage of the half chord, so **100 % is exactly a
    semicircle** — the case people ask for by name — and the sign picks the
    side; `data-ondas` says into how many alternating arcs the chord is cut,
    so 2 is an S. Keeping the recipe is what lets an arrow drawn last week be
    re-curved, and "add a second or third curvature" is just that field.
  - **The endpoints are not stored**: they are already the first and last
    numbers of the `d`, and a second place saying where the curve starts is a
    second place that can lie. That reading is only safe because the `d` never
    contains an `A` (whose flags are not coordinates).
  - **It is drawn with cubic Béziers, not with `A`.** `reshape.js` rewrites the
    `d` when baking a scale and refuses an arc under an uneven one — a cubic
    just needs its four points moved — and a stretched semicircle has to come
    out elliptical, which is what transforming those points does by itself.
    Each arc is split into pieces of 90° or less, where the 4/3·tan(δ/4)
    approximation is off by under a ten-thousandth of the radius (measured:
    2.7e-4; the 100 % arc traces a real circle exactly).
  - **Curvature 0 emits a straight `L`**, because a curve with no curvature is
    a line and nothing downstream should have to special-case a degenerate arc.
- `svgio.js` — SVG in and out, **including the sanitiser**. `textToNodes`
  always returns the **shape** `{nodes, info, defs}`, never a bare `[]` on its
  failure paths: its four callers (`tools.js: paste`, both in `latex.js`,
  `ponerEnDefs` in `paint.js`) destructure it, and destructuring an array
  leaves `nodes` `undefined` **without throwing** — the error then surfaces one
  line later as `Cannot read properties of undefined (reading 'length')`, from
  a `try/catch` that was standing right there ready to say "eso no se puede
  pegar aquí". It was the most repeated fault in the tracker (35 times across
  three versions, always on paste): `image/svg+xml` is strict XML, so anything
  that passes the "looks like SVG" filter but is not well-formed — one unclosed
  tag, one undeclared namespace prefix — is a `parsererror`, and that crashed
  the app instead of being refused. An SVG is an
  executable document: `<script>`, `<foreignObject>`, `on*` handlers,
  `javascript:` and off-site `url(...)`/`href` are dropped on import, always.
  Import **keeps the file's own layers** (`layerInfo`): Inkscape has no layer
  type — a layer there is a `<g inkscape:groupmode="layer">` named by
  `inkscape:label`, hidden with `style="display:none"` and locked with
  `sodipodi:insensitive` — so those are translated to ours, and the mm
  normalisation is *prepended to each layer's transform* instead of wrapping
  everything in one extra `<g>`. Foreign-namespace attributes are dropped: they
  mean nothing here and would export with a prefix the file no longer declares.
  Everything a layer needs is read from the **source DOM** in one go, because a
  just-converted Yjs element is not integrated yet and returns nothing when
  read — the same trap as `cloneEl` in `doc.js`, and why `<defs>` children are
  copied one by one rather than through the converted `<defs>`.

  An SVG can be imported **two ways**, and both come out of the same
  `svgToPieces` (defs + layers + their names, already in mm): as a **new
  drawing** (`svgToFragment` wraps the pieces in an `<svg>`) or **inside the
  open one** (`Drawing.importPieces`, wired in `draw-main.js` to the 📥 button
  and to dropping a file on the canvas). The second one needs two things the
  first does not, because there it lands among content that already exists:
  `freshIds` renumbers every id and rewrites the internal references in the
  same pass — two shapes sharing an id break selection and a `url(#…)` would
  resolve to the wrong gradient — and `dx`/`dy` place it at the corner of the
  **paper**, since the page can be cropped (`viewBox` x/y ≠ 0) and importing
  at the document origin drops it out of sight. `importPieces` writes the defs
  and the layers in **one** transaction: as two, a single Ctrl+Z would leave
  the gradients in and take the shapes out.
- **The sanitiser also guards the canvas and the export, not only import.**
  The shared document is Yjs, and Yjs stores whatever an editor writes from the
  console: a hand-written `<script>`, `onerror` or `onmouseover` ran in the
  browser of everyone who opened the drawing (verified, all three). So
  `canvas._build`/`_setAttr` and `svgio.serializeNode`/`serialize` run the same
  `isSafeTag`/`isSafeAttr`/`isSafeAttrName` and `<style>` text goes through
  `sanitizeCss`. A blocked node is **replaced by an inert comment, never
  skipped**: Yjs deltas count positions, and a gap in the DOM shifted every
  later insert/delete onto the neighbouring element. The comment is only in
  `domToY`, so to the rest of the editor the node has no DOM (`yToDom` →
  undefined), like one not painted yet.
- `canvas.js` — mirrors the Yjs tree into real SVG DOM and **patches it
  incrementally** (`observeDeep` → attribute sets and child deltas); a full
  repaint per change would destroy the selection and the frame rate. Measures
  come from the DOM itself (`getBBox` + `getScreenCTM`), so rotated groups and
  stroked shapes report the box you actually see. `localBox` gives the box
  *without* the element's own transform, which is what scaling a rotated shape
  in its own axes needs. `hitNear` is the fallback for a click that hit
  nothing: `elementFromPoint` demands landing **inside** the stroke, and 0.4 mm
  is under two screen pixels, so a freshly drawn line was practically
  unselectable. It filters by bounding box first (cheap) and then asks each
  candidate leaf with `isPointInStroke` against a temporarily widened stroke —
  the box alone would grab a long diagonal from half a screen away. The walk is
  capped at `MAX_HOJAS` nodes so a click on empty canvas can't traverse an
  entire matplotlib figure.

  It also owns the **framing**: `k` is screen px per millimetre, and 100 % zoom
  is `PX_MM` (96 ppp), which `zoomPercent`/`setZoomPercent` are the only place
  to convert — the canvas bar's zoom box is a *field*, not a label, so a
  drawing can be taken to 250 % without rolling the wheel there. `visibleBox`,
  `contentBox` and `scrollTo` exist for the scrollbars below and are all in
  millimetres, never pixels.
- `scrollbars.js` — the canvas's own scrollbars. The framing lives in the
  scene's `transform`, not in a scrolling box, so the browser never drew any
  and the only way to move was the wheel or space-drag. Two things they get
  right: the **reachable range is the page plus everything drawn** (an imported
  figure can land off the sheet, and without counting it there is no way to
  reach it) padded by a quarter of its own size — measured in *screens* the
  range grew as fast as the view, so the bars never went away when everything
  already fitted; and a hidden bar is measured **after** being shown, since a
  `display:none` box measures 0. Showing one sets `display:block` explicitly:
  clearing the inline style hands control back to the sheet, where `.dw-sb` is
  born `display:none`, so the bar would never appear at all.

## Phones

One panel at a time with a bottom bar (`../editor-movil.js`, shared with
ColabTeX; see `docs/claude/colabtex.md`, «Phones»). `#canvasHost` needs
`touch-action:none`, or the browser scrolls instead of drawing.

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit`. New delivery notes and long explanations go there; this file keeps only what every edit needs.

- - `tools.js` — selection and the tools. **During a drag nothing is written to
- - `reshape.js` — **baking a scale into the geometry**, pure arithmetic. A
- - `palette.js` — the project's **saved colours and gradients**, offered at the
- - `stroke.js` — the cap/join/dash tables and the SVG defaults, shared by the
- - `tool-options.js` — the bar that floats over the canvas while a drawing tool
- - `latex.js` + `math-engine.js` + `formula-modal.js` — **LaTeX formulas**. A
- - `text.js` — the text tool and its editor. A text is a `<text>` with one
- - `layers.js` — the object tree, i.e. Inkscape's *Objetos* panel, plus the
- - `preview.js` — looking at an exported PNG/PDF in the canvas's place, with a
- - `paint.js` + `color-popover.js` — **colour, gradients and shadows**. A `fill`
- - `style.js` — the fill/stroke/text/formula/rect/curve/shadow/opacity/order/page
- - `export.js` — SVG and PNG (rasterised through a data: URL so the canvas is
