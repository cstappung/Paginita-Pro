# ColabTeX — notes for Claude

Collaborative LaTeX editor: `colabtex.html` + `colabtex-app.js`, source in `colabtex/src/` (entry `main.js`). After editing `colabtex/src/`, run `npm run build` in `colabtex/`.

Two persistence modes share the same editor, LaTeX engine, and PDF viewer:

1. **Cloud mode** — projects, members, and the live document live in Firebase.
2. **Local mode** — a real disk folder opened via the File System Access API
   (Chrome/Edge/Opera desktop only), no cloud involved.

Key modules in [colabtex/src/](colabtex/src/):

- `main.js` (~2.5k lines) — the whole app: routing, login, dashboard, editor,
  file tree, sharing, and wiring of everything below. Start here.
- `firebase.js` — Firebase init (project `mi-pagina-pro`); Google auth, RTDB,
  Storage. Config/API key is public by design (client SDK).
- `fb-api.js` — data layer over Realtime Database: projects, members, tokens,
  invites, assets. A binary has **three possible homes**, and its
  `assetsIndex` entry says which in `loc`: `"storage"` (Firebase Storage, the
  normal one), `"rtdb"` (base64 inside the database, capped at
  `RTDB_ASSET_LIMIT` = 3 MB — the fallback for when Storage is unavailable or
  CORS was never configured), and `"link"` (it belongs to a linked ColabDraw
  project, see `draw-link.js`). Anything that reads bytes has to branch on it;
  `assetBytes` and `renameAsset` already do.
- `util.js` — the genuinely shared helpers, small but load-bearing:
  `minimalDiff` (used by `bridge.js` and `main.js` — never replace a whole
  `Y.Text`) and `closingBrace` (shared by `visual.js` and `format.js`, and it
  skips `\{`).
- `layout.js` — the draggable splitters between the editor panels (files │ code
  │ PDF │ assistant/comments). Sizes persist in `localStorage`; releasing a
  splitter fires a `resize` event so the PDF viewer and CodeMirror re-measure.
- `y-rtdb.js` — **custom Yjs provider over Realtime Database** (not
  y-websocket). Persists the doc snapshot + incremental updates and drives
  presence/remote cursors.
- `latex.js` — BusyTeX engine driver: runs pdfTeX (WASM) in a worker, returns
  the PDF and a parsed log summary. First compile downloads ~150 MB (cached);
  recompiles ≈ 4–5 s. **A worker that failed is thrown away**
  (`_descartarMotor`), and so is the `ready` promise. Once the WASM aborts —
  `memory access out of bounds` on a heavy document — its heap is in a state it
  can no longer describe, but `this.worker` was still there and `this.ready`
  still resolved, so every later ▶ Compilar re-entered the same broken
  instance: the bug tracker showed the *same* error 13 and 2 times running, not
  15 different documents, and the only way out was reloading the page. A
  *rejected* `ready` is a promise too, which is why it is cleared on the way
  out: otherwise one network blip during the first init killed the engine for
  the rest of the session. Restarting does not re-download the 150 MB — the
  HTTP cache serves the packages and the `.wasm`.
- **Incremental compilation** lives in `compile_pdftex_incremental`
  (`vendor/busytex/busytex_pipeline.js`, latexmk-style). The worker keeps the
  auxiliaries (`.aux .toc .lof .lot .out .bbl .nav .snm…`) of the last compile
  and restores them before the next one; BibTeX runs only when the
  `\citation/\bibdata/\bibstyle` lines or the `.bib/.bst` contents change;
  pdflatex repeats only while the auxiliaries change (max 4). Typical edit:
  **1 pass** (was always 4 with a bibliography — and without one, `\ref` and
  the ToC were *never* resolved, because each compile started on an empty
  MEMFS). A user-uploaded aux file wins over the cache. Error inside a restored
  auxiliary, or no PDF → it retries once from scratch by itself. ⟳ in the PDF
  bar = «Recompilar desde cero» (`compile({clean:true})`). Touching the
  pipeline or worker → bump `ENGINE_VERSION`.
- `summarizeLog` reads **only the last pdflatex pass** (+ BibTeX): earlier
  passes warn about exactly what the later ones resolve, and summing them
  doubled every count. Errors are `!` lines **and** `file:line:` lines — with
  `--file-line-error` they never start with `!`, and the summary said «✓
  Compilación correcta» over a document full of errors.
- **Auto** (PDF bar select, `localStorage colabtex.autoSeg`, migrates the old
  `colabtex.autocompile`) compiles N s after the last keystroke, and at most
  every 2N s while typing non-stop. Only *local* user edits count
  (`tr.isUserEvent`), never collaborators' — otherwise every laptop compiles
  while someone else types.
- **⚡ Compilación rápida** (`colabtex.rapida`, on by default): the pipeline
  dumps the preamble to a `.fmt` with `mylatexformat` and later passes start
  from it (beamer: 7.5 s → 1.1 s per compile; apa7 7.4 → 1.0). The format is
  keyed by the preamble + user `.sty/.cls/.def/.cfg/.clo/.fd` + files the
  preamble `\input`s, and lives in the worker. Three safety nets: if the ini
  run fails, or the document aborts with the format, it compiles normally and
  marks that key unusable; and the **first** compile with a new format that
  shows errors is re-run normally — if the normal run has fewer errors the
  format is dropped for that preamble (glossaries: false «Extra \fi»). With
  biblatex the hook goes into the *ini* run and must **not** be repeated when
  using the format (it aborted). ⟳ «desde cero» never uses it and clears it.
- **Progress in the ▶ Compilar button.** The engine already reported bytes
  («Downloading data… (loaded/total)», summed by Emscripten as packages start,
  so the total grows and starts absurd — divide by `DATOS_MOTOR_BYTES` unless
  the reported one is bigger and sane) and every `$ busytex pdflatex/bibtex8`;
  `engineStatus` used to drop all of it. `summarizeLog` reads only the last
  pdflatex log **plus BibTeX's** — not every non-pdflatex log, or the
  `prefmt …` ini log would count as the document's.
- **No Cache Storage / Service Worker for the engine**, on purpose: the `.data`
  URLs carry no version, so a cache-first copy could pair a stale `.data` with
  a new `.js` manifest and corrupt the virtual FS. The HTTP cache already
  avoids re-downloading (GitHub Pages revalidates with 304).
- `pdfview.js` — pdf.js-based PDF viewer. **Ctrl/⌘ + wheel zooms** (that is
  also how a trackpad pinch arrives), and it must `preventDefault()` or the
  browser zooms the whole page instead. The percentage updates on every wheel
  event but the re-render waits ~110 ms for the burst to end — repainting every
  page is expensive and a wheel fires dozens of times a second. The base is
  `0.999^deltaY` ≈ 13 % per notch; the obvious `0.995` nearly *doubles* the
  size in one notch. `render()` **queues** a repaint that arrives while another
  is running instead of dropping it, which is how a zoom asked for just as a
  compile finished used to vanish — now a newer `render()` bumps `gen` and the
  older one withdraws without touching the DOM.
  Each page is a `.pdf-page` div with canvas + pdf.js **text layer** (select,
  copy, Ctrl+F) + a **link layer** (hyperref `\ref`/ToC jump inside, `\url`
  opens a tab). Pages paint **lazily** (IntersectionObserver, released far
  away); on recompile the pages in view are painted *before* the swap, so no
  flicker. Layer CSS is injected by `pdfview.js` itself because
  `asset-preview.js` reuses the viewer. pdf.js 6 has no
  `convertToViewportRectangle`: convert two corners with
  `convertToViewportPoint`. Do not add pdf.js viewer's «selecting /
  endOfContent» trick naïvely: it killed selection entirely.
- `asset-preview.js` — clicking an image/PDF in the file tree previews it in
  place of the code editor (which is only hidden, never destroyed). Images go
  to an `<img>` with a blob URL; PDFs reuse `PdfViewer`. Formats the browser
  can't draw (`.eps`, `.tiff`) fall back to a file card with a download button.
- `file-move.js` — **renaming and drag-and-drop** in the file tree. A path is
  the file's identity, so both are one operation: change the path. Holds the
  pure parts (path arithmetic, `moveProblem` validation, `rewriteReferences`
  for `\includegraphics`/`\input`/… and `createTreeDnD`, the drag wiring);
  `main.js`'s `moveEntry()` applies it to Yjs + Storage or to disk. Notable
  consequences, all handled there: a `Y.Text` cannot be re-inserted under
  another key, so the text is copied into a new one and comment threads are
  re-anchored by offset (`comments.captureAnchors`/`reanchor`); Storage has no
  rename, so `fb.renameAsset` copies the object and deletes the old one; and
  on Windows a case-only rename must delete before writing.
- `format.js` — **bold / italic / underline / colour** for the selection, the
  way Overleaf's toolbar does it: buttons in the editor bar plus Ctrl+B/I/U
  write `\textbf`, `\textit`, `\underline`, `\textcolor` straight into the
  `.tex` (no hidden state), and **toggle off** when the selection is already
  inside that command. Also exports `xcolorPatch(text)` — the pure preamble
  edit that makes `\textcolor` compile — which `main.js` applies to the main
  file (Yjs or disk) the first time a colour is used, and `cssOfTexColor`,
  shared with the visual view.
- `synctex.js` — source↔PDF sync (double-click in the PDF opens the file and
  line). Two traps, both with the real engine output in
  `tests/fixtures/synctex-include.synctex`:
  - `Input:` lines are **not only in the header**: SyncTeX writes one when TeX
    opens the file, so a chapter `\include`d/`\input` after page 1 is
    declared inside `Content:`. Reading only the header dropped those tags and
    the double-click landed on the `\input` line of `main.tex`.
  - An included chapter's line box is tagged with the *parent's* `\include`
    line, and so are its end kern/glue. When a box holds records of another
    file, the box file's records don't compete in `inverse`, or a click on
    the blank right of a line jumped to the main.
- `visual.js` — the visual/rendered view (KaTeX for formulas, real sizes for
  headings). It only *decorates*: the document is never modified, so Yjs,
  saving and compiling never see it. `buildDecorations` collects every range
  first and emits them at the end, and that emission has two rules that a
  `RangeSetBuilder` enforces on pain of throwing:
  - Ranges go **sorted by `from` and, at the same `from`, by `startSide`** — a
    `Decoration.replace` is 499999999 and a `Decoration.mark` 500000000, so a
    replacement always goes *before* a mark that starts at the same character.
    Sorting by `from` alone was enough until `\section{$f$-Factor}` appeared:
    the heading's mark and the formula start on the same character, the mark
    came first for being longer, and CodeMirror aborted with *"Ranges must be
    added sorted by `from` position and `startSide`"* — which killed the visual
    view for the whole document, not just that line.
  - Two **replacements** may not overlap, so a later one is dropped; **marks**
    may, and are never dropped — that is what lets a heading keep its size when
    a formula is nested inside it.
- `texlog.js` / `themes.js` — LaTeX log parsing, editor themes.
- `tex-complete.js` — writing aids. **Autocomplete**: commands after `\`
  (snippets with fields), environments after `\begin{` (writes its `\end{…}`
  and an `\item` for lists; swallows the `}` closeBrackets already put),
  labels after `\ref{`/`\eqref{`/`\cref{`…, and `.bib` keys after `\cite{`
  and friends, also after a comma. Labels and keys come from **every** text
  file of the project (`textosDelProyecto` in `main.js`): a chapter cites what
  another defines. Also `esquemaDe` (the ESQUEMA panel under the file tree,
  active file only, click jumps) and `contarPalabras` (footer, approximate:
  no preamble, commands, maths or floats). The top half is pure and runs in
  Node. In `main.js`: `closeBrackets` only for `( [ {` — never quotes, LaTeX
  types `''` and apostrophes loose; `indentWithTab` (Tab indents, Esc+Tab
  leaves); the **«abc» spellchecker is the browser's**, so it is off by
  default (`colabtex.ortografia`): it underlines `\section` like a typo.
  **Local mode had no undo at all** — CodeMirror keeps no history without
  `history()` (cloud uses Yjs's UndoManager). It is imported as `cmHistory`:
  a bare `history` shadows `window.history` and broke `history.pushState`.
- `local-fs.js` — File System Access API layer for local mode.
- `bridge.js` — **"Abrir en VS Code" / "Abrir con Claude"** (both inside the
  **✦ IA** menu of the editor bar, together with the assistant — three
  permanent buttons were more than the bar could hold): links a *cloud*
  project to a disk folder and keeps both in sync bidirectionally while the tab
  is open. Writes Yjs→disk on change; polls disk mtimes each second and applies
  a **minimal diff** to the `Y.Text` (never a full replace — that would destroy
  collaborators' concurrent edits and jump their cursors). Echo is suppressed by
  comparing content, not timestamps. Three things follow from the browser
  **never revealing a folder's absolute path** (by design — it would leak the
  shape of the user's disk), which `vscode://file/…` and
  `claude://code/new?folder=…` both need:
  - The launchers it drops in the folder (`abrir-en-vscode.bat`,
    `abrir-en-claude.bat`) **write their own path** (`%~dp0`) into `PATHFILE`
    before opening the editor, and the poll picks it up (`learnPath`). One
    double-click, once per folder ever; afterwards `absPath` lives in IndexedDB
    next to the handle and the web button opens the editor directly. Asking the
    user to paste the path is now only an escape hatch (right-click the button).
  - The redirection goes **before** the `echo` in the `.bat`: `%~dp0` ends in
    `\` and `cmd` mis-parses it glued to `>`. `cleanPath` trims anyway (quotes,
    BOM, newline, trailing slash).
  - `claudeUrl` encodes with `encodeURIComponent`, **not** `URLSearchParams`:
    the latter writes spaces as `+`, which a reader using `decodeURIComponent`
    would leave literal.
  It also writes a **`CLAUDE.md`** into the folder (only if absent) telling
  Claude Code that the folder syncs live with a collaborative web editor, so it
  makes small edits rather than whole-file rewrites. All four generated files
  are in `IGNORE` so they never upload — note `md` **is** in `TEXT_EXT`, so
  without that `CLAUDE.md` would appear in everyone's file tree and in the
  `.zip`. Windows only; on macOS the path still has to be pasted.
- `ai-assistant.js` — BYOK AI assistant (Gemini/Claude/OpenAI). The API key
  stays in the user's `localStorage`; calls go directly from the browser. The
  model edits files through tool-calling that operates on the Yjs doc, so its
  edits are collaborative and live. **Model IDs are asked to the provider**
  (`listModels` per adapter, cached a day in `localStorage`); the hardcoded
  `models` map is only a fallback so the dropdown is never empty. This is not
  gold-plating: `gemini-2.0-flash` was shut down on 2026-06-01 and the API
  answers a retired model with *"no free quota"*, which reads like a billing
  problem and had the assistant dead for every Gemini user. `chooseModel`
  drops a stored ID that no longer exists. Only Flash models are free — Gemini
  Pro lost its free tier on 2026-04-01. Saving a key fires **one real
  generation** (`probeKey`) instead of trusting `listModels`: a Google project
  that is out of the free tier, or one Google has blocked, answers **200** to
  the model list and fails only when generating, so the user found out at their
  first message and blamed themselves. `reportError` names the three failures
  Google dresses up as quota — retired model (404), billing attached with no
  balance (429 *prepay*), and project denied access (403) — because each one
  has a different remedy and the API's own wording points at none of them.
- `comments.js` — **text comments** (Overleaf-style). Select text → attach a
  thread everyone sees; anyone (editor/owner) can reply or mark resolved.
  Threads live in a Yjs `comments` map (see below) anchored with Yjs **relative
  positions** so highlights track edits. Provides a CodeMirror extension
  (highlight + click + a floating "Comentar" bubble) and a right-side panel.
  **Cloud only** — disabled in local mode; view-only users see them read-only
  (both the provider and the Firebase rules block their writes).
  Thread ids and the author's colour live in the Y.Doc, which any editor can
  write by hand: both went raw into the panel's HTML and ran code in other
  people's browsers (verified). Ids go through `escapeHtml`/`CSS.escape` and a
  colour only passes `colorSeguro` if it *is* a colour.
- `github/` — **⎇ GitHub**: link a cloud project to a repo and pull/commit/push
  with each person's own account, three-way merge and conflict buttons in the
  editor. Its own doc: `docs/claude/colabtex-github.md`.
- `zip-import.js` — imports Overleaf `.zip` exports.
- `zip-export.js` — the reverse, shared by both apps: the whole project in a
  `.zip`. Uses fflate, already a dependency for reading them. Entry paths are
  stripped of `..` — that is how a file escapes the folder on extraction.
- `draw-link.js` — **linking a ColabDraw project to a `.tex` one**. The link
  record lives in the **Yjs doc** (`Y.Map "links"`), not in a node of its own:
  that way it syncs to the whole team for free and needs no new security rules
  published by hand in the console. It stores the drawing project's *invite
  token*, so every collaborator joins that project by themselves the first time
  they open the article — the same path as a share link (`joinWithToken`), so
  `database.rules.json` still needs no changes. The drawing's exported figures
  then appear in the file tree as ordinary assets with `loc: "link"` under
  `figuras/<slug>/`, and everything downstream (preview, `\includegraphics`,
  compile, the `.zip`) works untouched because it all runs off `state.assets`.
  `assetBytes` fetches those from *their* project, and `fb.watchAssets` keeps
  them live, so a figure exported in ColabDraw shows up here without a reload.
  The bytes are **not** copied: copying was only needed back when a
  collaborator might not have access to the drawing: with the link they do.
  `ensureAccess` **swallows the error from the first `getProject`**, and that
  `.catch(() => null)` is the whole feature: a collaborator who is not yet a
  member does *not* read `null`, they get **`PERMISSION_DENIED`** — the rules
  gate `projects/<pid>/meta` on membership — so the throw jumped straight to
  the `catch` and `joinWithToken` never ran. Nobody but the person who created
  the link ever saw the figures: no `figuras/` folder in the `.tex`, no project
  in ColabDraw, compilation broken, and the only trace a `console.warn`. A
  genuinely dead link (deleted project, revoked token) still fails, and now
  says so in the log.

## Phones (≤760 px)

`src/editor-movil.js` shows one editor panel at a time with a bottom bar
(`.em-barra`, `html[data-panel]`), here and in ColabDraw; the project list is
stacked. Each app passes its panels. Above 760 px it does nothing.

## Collaborative document model

The document is a single `Y.Doc` holding three maps: `files` (path→text),
`folders` (path→true for empty folders), and `comments` (id→comment thread, a
`Y.Map` per thread whose `messages` is a `Y.Array`; anchors are Yjs relative
positions). Paths may include subfolders (`cap1/intro.tex`). In cloud mode this
syncs through `y-rtdb.js`; the full RTDB schema (users, projects, members,
roles, tokens, invites, doc snapshot/updates, assets, presence) is documented in
[colabtex/README.md](colabtex/README.md).

## What compiles and what cannot (tested against the real engine)

- **EC/TS1 fonts → Latin Modern.** `\usepackage[T1]{fontenc}` without `lmodern`
  and `textcomp` (pulled in by a bare `°` or `€`) asked for cm-super Type1s
  BusyTeX doesn't ship, and the whole compile died (`Font ecrm1000 at 600 not
  found`) — the header of almost every Spanish template, and `elsarticle`.
  `build-fontmap.js` step 5 maps every `ecXXNNNN`/`tcXXNNNN` without an entry
  to the LM Type1 of the same shape and nearest design size, copying the PS
  name and encoding from the map's own `ec-lm…`/`ts1-lm…` line (555 entries).
- **biblatex.** Its `.bst` was missing (no citation ever resolved), and its
  default backend is Biber, which doesn't exist here. `texlive-revistas` brings
  the `.bst`; the pipeline appends `backend=bibtex8` to biblatex's options from
  the `package/biblatex/before` hook (last option wins, so an explicit
  `backend=biber` works too) — *unless* the document already asks for a BibTeX
  backend: two of those abort with «Toggle 'blx@bibtex8' already defined».
  `biblatex.cfg` cannot do it: it is read after options are processed.
  Biber-only styles (`biblatex-apa`) still fail, with a hint.
- `texlive-revistas` (0.7 MB): biblatex.bst, `binhex.tex` (newtx), simplekv
  (chemfig), apa7, biblatex-apa. **Libertine was left out on purpose**: ~20 MB
  more in everyone's first download for a rarely used font.
- `texlog.pistasDeError` turns what cannot work in a browser into a Spanish
  hint in the log (fontspec/XeLaTeX, minted, Biber styles, a bare `α`, a
  missing package/class/font, bbm). One hint per compile, and the log panel
  opens even if a PDF came out.

## Tests

Run from `colabtex/`:

- `npm run test:colab` — Node only, under a second: log hints, `summarizeLog`,
  completion/outline helpers, SVG export sanitizing, the EC/TS1 font map,
  and the GitHub merge/sync engine (`tests/colab-github.test.cjs`).
- `npm run test:colab-navegador` — Playwright + the real BusyTeX engine
  (~8 min; `-- --rapido` ~3 min; `-- --solo=seguridad,dibujo,…`). Groups:
  `seguridad` (XSS in ColabDraw and comments), `dibujo`, `nube`, `local`,
  `bateria`, `rapida` (⚡ vs normal, same result), `github` (fake GitHub over HTTP). Firebase, `y-rtdb` and
  `fb-reports` are swapped for in-memory fakes (`tests/colab-navegador/
  imitaciones/`) by an esbuild plugin; local mode runs on OPFS with a stubbed
  `showDirectoryPicker`. The battery is `documentos.json` (59 real-world
  documents, `espera: "ok"` or `"pista"` for what cannot compile here). **After
  touching the engine, the pipeline or `pdftex.map`, run the full battery**:
  it is how the T1/biblatex/newtx breakages were found. Add a document there
  for every compile bug you fix.

## Vendor rebuild scripts (rarely needed)

`colabtex/scripts/build-fontmap.js` and `build-texmf-package.js` regenerate
assets under `vendor/busytex/` (the WASM TeX engine). Only touch these when
adding LaTeX packages/fonts that BusyTeX doesn't ship — see their header
comments.

**`build-fontmap.js` reads the packages' `.map` files out of the `.data`, not
off the disk.** pdfTeX only embeds a Type1 font if it appears in the *assembled*
`pdftex.map`; it does not read each package's own `.map`. That assembly is
`updmap`'s job, driven by `updmap.cfg` — and the one BusyTeX ships lists
seventeen maps, those of TeX Live basic. Everything that arrived later in the
Ubuntu packages was therefore in the virtual file system but absent from the
map, which is exactly the shape of the bug: `\usepackage{marvosym}` compiled
into `pdfTeX error: Font umvs at 600 not found` while `umvs.tfm`, `umvs.fd`,
`marvosym.pfb` **and** `marvosym.map` all sat inside
`ubuntu-texlive-fonts-recommended.data`. (The 600 is a *resolution*: with no map
entry pdfTeX falls back to hunting a 600 dpi PK bitmap that does not exist.) The
script originally harvested maps only from a directory handed to it as
`argv[2]`, so it caught the fonts added by hand (bbold, dsfont, fourier…) and
nothing that shipped inside a package — eurosym, wasy, stmaryrd, esint, manfnt
and mflogo were down the same hole. It now walks every `.data` manifest;
`argv[2]` is still accepted and is now optional.

A line only goes in if the files it cites (`.pfb`, `.enc`…) really travel in
some package. Without that check an orphan entry turns `Font X at 600 not found`
into `cannot open file for reading` — equally broken and harder to read — and
193 of them were riding along (fourier's Utopia expert set, Libertinus).
Regenerating the map is the **whole** deployment path for this class of bug:
`latex.js` injects `extra/pdftex.map` on every compile (`always: true`), so
`ENGINE_VERSION` need not move — it guards only `busytex_worker.js` and
`busytex_pipeline.js`.
