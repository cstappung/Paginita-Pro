# Juegos — admin panel

`colabtex/src/juegos/admin.js`, `admin-datos.js`. Anti-cheat context in `juegos/club/CLAUDE.md`.

**A panel for whoever is in `admins/<uid>`** (`juegos/admin.js`, the DOM;
`juegos/admin-datos.js`, pure and shared with
`scripts/auditar-club.cjs`; `tests/admin.test.cjs`). The 🛡️ in the header
appears after one `esAdminJuegos` read per session. The panel is the face,
not the key: every write is re-checked by the rules. The tabs:

- **Récords**: `guardaConPodio` writes `revisiones/<cat>/<uid>` = `{p, pts,
  t, l, n, at}` whenever a club record climbs to places 1–3
  (`merecesRevision`, the same condition that pays a podium; the rule
  demands `p` is the row's `partida`). Opening one downloads **only that
  proof**, runs `verificaClub`, and replays it with `crearRepro` (Tetris,
  Snake, sortEm and Mina Club; other games show the verdict and the raw
  proof). *Conservar* removes the entry and writes `auditados` with
  `h: true`; *Eliminar* is one multi-path `update` (`borraRecord`: row,
  proof, revision, audit and the rail's `repeticiones`). The podium claim
  is not touched: `podioValido` stops paying by itself once the row is gone.
- **Auditoría**: the script's signals (`senalesFila`: odd `partida`,
  implausible, anomalous) run over `datos.solo`, which `datosPerfil` already
  holds, so they cost **zero** downloads. Proofs are fetched on demand, three
  at a time, only for rows whose `partida` is not yet in
  `auditados/<cat>/<uid>` (`pruebasPendientes`); each verdict is written
  there, so no admin downloads the same proof twice. Rows marked by hand
  (`h: true`) stop showing their signals.
- **Videos** (`shorts.js`, December 2026): the real replays of the club
  records as 1080 × 1920 videos for TikTok, Reels and Shorts. `shorts-datos.js`
  (pure: tables, order, the stretch shown), `shorts-escena.js` (the frame,
  canvas only), `shorts-sonido.js` + `shorts-cinta.js` (the audio),
  `shorts-video.js` (WebCodecs + `mp4-muxer`, frame by frame, never a screen
  recording); `tests/shorts.test.cjs`. Rules:
  - Seven games are drawn by `crearRepro` (`repeticion.js`); the other nine
    **draw themselves** in a hidden frame (`shorts-juegos.js`, contract in
    `juegos/club/CLAUDE.md`, «Repeticiones»). Another game needs its row in
    `TABLAS` (or `DENTRO`, whose tables come from `tablasDe` in `ranks.js`),
    its phrase in `POR_JUEGO` and its `PIEL`.
  - Replays cannot seek: reaching minute N replays N minutes, so `prepara`
    does it in pieces with «Preparando la partida… N %» on screen.
  - Rows made in a room (`con`) have no proof: they are not listed, but they
    keep their place in the ranking.
  - The proof goes through `verificaClub` before it is shown, and nothing is
    written to `auditados`.
  - **The player's name starts off**: publishing it needs their permission.
  - Text stays between y 150 and 1600: the apps cover the rest. The game's
    video always ends under 3 minutes (Shorts' limit).
  - The tab lives in its own node (`videos.el`): `pinta()` moves it whole, and
    with it open `datos` updates only its list, or an open `<select>` closes.
  - **The game fills the frame**: vertical games cover it, boards go in a box
    with the same game blurred behind. On top: the brand, the number that
    matters, the phrase for 3 s, the record stamp and the closing card.
  - **Sound**: the game is played a second time, without drawing, inside an
    `OfflineAudioContext` that stops 60 times per second of audio
    (`suspend`/`resume`), so the game's own synths, timers and music run
    untouched, faster than real time. The nine games in a frame sound by
    themselves (`suena`/`oye`); for the seven of `repeticion.js`, `op.oye`
    reports the events and `TOCADORES` plays them. Snake, minas, 2048 and
    sortEm have no sound module: theirs is a copy, change both.
  - Music: the game's own (`PROPIA`), a theme of `juegos/audio/temas.js`, or
    none; all of it belongs to the site, so nothing needs a licence. PRO TILES
    has no choice (the song is the game; its piano is Salamander, CC BY).
    `mezcla` levels effects and music, tames bursts and aims at −14 LUFS.
  - Changing only the music does not replay the game (`crearSonidista` keeps
    the last pass). In the preview the audio clock drives the image.
  - Formats: H.264 + AAC. VP9 or Opus are the fallback and the tab says that
    TikTok and Instagram may refuse them. Firefox cannot stop an offline
    context: silent video, and the tab says so.
- **Monedas**: `ajustesMonedas/<uid>/<id>` = `{n, m, por, at}`, write-once,
  never deleted, read by everyone (it is part of every balance:
  `watchLogros` listens to it and `ganadoDe` adds it as `partes.ajustes`).
  Before a negative one is written, the panel recomputes `monedasDe` with
  it applied and refuses it if the balance would go below zero or the
  account would become *parada*.
- **Suspensiones**: `suspensiones/<uid>` = `{hasta, m, por, at}` (≤ one
  year; owner and admins read it). Every signed-in tab listens to its own
  node (`watchSuspension`) and hands it to `revisaCastigo({suspension})`:
  the same WASTED layer as the anti-cheat retention, with the admin's
  reason and a countdown that shows days, the «wasted» sound once per
  suspension, and lifted live when the node is deleted. It is **not**
  stored in `localStorage` (lifting it must work). The rules add the same
  condition as `vetados` (until `hasta`) to every write `vetados` blocks.
  The permanent veto (`vetados`) is managed from the same tab.
- **Serie 01**: who sees PRODROP's Profes collection, `prodropSerie1/<uid>`
  = `{at, por}` (admins write, anyone signed in reads). View-only: removing
  someone keeps every card of theirs (`juegos/prodrop/CLAUDE.md`). The tab
  shows how many Serie 01 copies each account owns, and the admin must add
  themselves to see it too.
- **Beta testers**: who plays what is still being tested (the `SOLOS`
  entries with `beta: true`; none today, since Pro Kingdoms left its closed
  beta on 2026-11-11, but the role and the tab stay for the next one). The node is
  `betaTesters/<uid>` = `{at, por}`, written by admins. Each account reads only
  its own entry (`fb.watchBeta`, live, so adding someone shows the game in
  their open tab) and admins read the whole list (`watchBetaTesters`). It is
  the same picker and buttons as Serie 01. Admins must add themselves too.
  Details: `juegos/prokingdoms/CLAUDE.md`.
- **Juegos privados**: who sees and plays BT3 and Mario Kart Wii. The only
  tab that is **not Firebase**: the list lives in the disc Worker (`/amigos`),
  which checks `admins/<uid>` itself; `ctx.amigos` = `{lista, cambia}` comes
  from `bt3-amigos.js`. Loaded when the tab opens (each load is a Worker
  call), two lists over `cuentas()` — in (Quitar) and not in (Agregar, capped
  at `PRIV_TOPE` rows) — with a name filter. Details and limits:
  `juegos/bt3/CLAUDE.md`, «Friends only».
- **Economía**: the economy cierre (`docs/claude/juegos/perfiles-y-economia.md`,
  «closed by periods»). *Preparar cierre* computes it up to a day ago,
  checks it (`verificaCierre`) and only then offers *Cerrar y archivar*;
  stopped accounts that hold it back are listed with a link to Monedas.
  *Recalcular desde el archivo* downloads `archivo/` (only then), replays
  everything from scratch, lists accounts whose balance differs and can
  rebuild the cierre from scratch. The tab also shows and raises the
  minimum Juegos version (`juegosVersion/min`, `colabtex/src/juegos/CLAUDE.md`);
  *Cerrar y archivar* raises it to this tab's stamp before archiving.

`test-rules.mjs` covers the new nodes. In a cloud session the CLI works
(`firebase-tools@13` installed in a scratch folder, `emulators:start --only
auth,database --project mi-pagina-pro`); an older note said it failed
behind the proxy, and then the emulator had to be started with
`java -jar` and the rules PUT with curl to `mi-pagina-pro-default-rtdb`.
**The test is not idempotent**: it writes today's club counters, so a
second run on the same emulator dies early. Restart it for each run.
