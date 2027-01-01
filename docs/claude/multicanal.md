# Multicanal — notes for Claude

Run several video channels (YouTube, TikTok, Instagram, Facebook) as a group:
upload once to many, schedule, see the numbers together. Page in **Spanish**.
It came from a desktop app of the owner; it is the site's **only app with a
real server**, because platform tokens can never reach a browser.

| Piece | Where |
|---|---|
| Page and sign-in | `multicanal.html`, `multicanal/estilo.css`, `colabtex/src/multicanal-main.js` |
| Screens | `colabtex/src/multicanal/`: `app.js` (router, posts, channels, brands), `panel.js`, `videos.js` (rows, cards, one video's page), `destacados.js` («Los que destacan»), `audiencia.js` (retention, public), `retencion.js` and `cada.js` (pure), `comentarios.js`, `edicion.js` (edit a published video), `ajustes.js`, `claves.js` (site apps, a group's own keys), `grupos.js` (entry, invite, people), `compose.js` (publish), `etiquetas.js` (tag field), `sugerencias.js` (tags, pure), `subida.js`, `api.js`, `ui.js` (`h()`), `chart.js` |
| Server | `functions-multicanal/` (ESM): `src/app.js` routes, `grupos.js` membership, `store.js` data + encryption, `publisher.js`, `sync.js`, `clock.js`, `medidas.js` (readings), `vivo.js` (readings between full ones), `detalle.js` (retention and subscribers per video), `tendencias.js` (what is taking off), `audiencia.js` (retention curve, public), `dashboard.js`, `comentarios.js`, `etiquetas.js`, `ajustes.js`, `platforms/*`, `buffer.js`, `salud.js` |
| Public pages reviewed by TikTok/Google | `multicanal/index.html`, `condiciones.html`, `privacidad.html` |
| Deploy | `firebase-multicanal.json`, `.github/workflows/multicanal-firebase.yml`; manual setup in `firebase/CONFIGURAR-FIREBASE.md` §7 |

Words: a **grupo de canales** is the shared space; a **marca** is a filter of
channels inside it (the desktop app called those «grupos»; never mix them).

## Rules that must not regress

- **The browser never touches the base.** `multicanal/` is closed in both rules
  files; everything goes through the HTTP function with the Firebase ID token.
  Guest (anonymous) sessions are refused. CORS lists the site's origins only.
- **A group is an `AsyncLocalStorage` scope** (`inGroup(gid, fn)` in
  `cloud.js`). `cloud.*` is that group's data and throws without one;
  `shared.*` is global. Every route under `/g/<gid>` passes `groupFor`, which
  answers 404 to outsiders. New data goes through `cloud.*`.
- **Everybody in a group can do everything** (owner's request): upload, stats,
  channels, keys, invites. Only `owner` removes people or deletes the group.
  Owner leaves → the longest-standing member inherits. Kicking also voids the
  invite link, otherwise the person walks back in. Links last 7 days.
- **Secrets are write-only.** `state` says whether a secret is saved, never its
  value. Tokens and keys are sealed with `MULTICANAL_LLAVE` (AES-GCM) and the
  AAD carries group + place, so a copied row does not open elsewhere. The
  workflow creates that key once, only on a 404: a new key loses everything.
- **One app per network for the whole site** («como Buffer»): people press
  «Conectar», log in and allow; they never see keys. A site admin
  (`admins/<uid>`) saves them in `#/sitio` → `multicanal/sitio/<platform>`,
  sealed. While `open` is false only admins can connect (for tests and the
  review videos) and everyone else sees «Próximamente»: turning a network on
  is a checkbox, not a deploy. Instagram and Facebook share the Meta app.
- A group **may** paste its own keys («Claves», optional): `pickApp` prefers
  them for new connections. **Each channel remembers its `app`** (`sitio` or
  `grupo`) and renews with those keys only; a token never renews with another
  app's. Changing the app id demands the secret again (`mergeKeys`).
- YouTube allows **100 uploads a day per app**, now shared by every group:
  `LIMITS.youtube` caps each one (`spendYoutube`).
- **Connecting an account:** the platform returns to the static page
  `multicanal/conectar.html` (registered at each platform: **do not move it**),
  which hands the code to the app, and the app sends it with the session. Only
  the person who started may finish, once, within 15 minutes; otherwise someone
  could send their link and get a stranger's channel into their group.
- **Documents are stored as JSON text** (`{ j, sort?, file_id?, at? }`): RTDB
  drops nulls and empty arrays. Fields used in queries are copied outside and
  need `.indexOn` in the rules.
- `db.change(place, fn)` is a transaction: `fn` runs more than once, first
  **blind with null**. No side effects in it, and treat null as «unknown».
- **Instagram's upload server answers 400 to good videos.** Meta processes the
  reel inside the upload request and cuts it at ~33 s (long × resolution ×
  fps), sometimes with the reel ready anyway. `publish` then polls that
  container and, if it never finishes, makes another with `video_url` (a
  temporary copy in `previas/`). `media_publish` is called once, at the end.
- **Never publish twice.** Tasks have `maxAttempts: 1`; a target that was cut
  off ends in error with a warning, it is not retried alone.
  `multicanal/agenda/<gid>~<post>` only wakes the clock; the post decides.
- **Spending brakes** live in `LIMITS` (`grupos.js`): groups per person,
  people, channels, brands, GB per group and per day. Uploads declare their
  size first and the storage session accepts only that size. A group nobody
  opened in 30 days stops syncing.
- Function names are lowercase; `multicanaltrabajo` is invoked only by the
  project's compute account. The TZ is Santiago: days would cut at 21:00.
- **Two codebases, two configs.** Deploy with `--config
  firebase-multicanal.json`; never add this one to `firebase.json`, or each
  workflow would need the other's dependencies.
- **The charts use our own readings** (`medidas.js`). Each sync stores every
  video's counters; gains are the difference between two readings. `pulso/<c>`
  = channel totals per reading (35 days) and per day; `medidas/<c>/<day>` =
  per video (all readings 60 days, then one a day, 400 days). A counter that
  goes down is not a negative gain; a gap longer than its slot is `est`.
  `daily()` in `dashboard.js` prefers our days over the network's, except
  where the channel was read only in part (`full: false`).
- **Say whose number it is.** YouTube's policy (III.E.4) wants its raw counters
  visible and ours labelled as not from YouTube: keep both notes.
- **How often it reads** is typed by the group: `ajustes/lectura.minutes`, 10 to
  1440, default 60, 0 = by hand (owner's minimum; older rows hold `every` in
  hours, `minutesOf` converts them). The server rounds to 5 minutes, or 15 from
  one hour up: that is how often the clock ticks for each kind. `SLACK` and
  `EARLY` exist because a reading ends after its tick: without them «every
  hour» became every 75 minutes.
- **Under one hour** the extra readings are light: `syncLive` asks only for the
  counters of recent videos (`platforms/*.quick`) and keeps them in `vivo/<c>`
  (3.25 h). The full reading stays hourly. Brakes, all needed because YouTube
  gives **10,000 units a day to the whole site**: `LIMITS.liveReads` per app
  and day, nothing for groups nobody opened in 48 h, 15 min of rest after a
  failure, no Buffer channels (it updates once a day). Keep it out of
  `medidas/`: 144 readings a day would bloat it. The chart's finest slot is
  the hour: `by: 'hora'` works up to 28 days.
- **What each network gives per video.** YouTube: % watched, subscribers won
  and lost, retention curve, public (all 2–3 days late). Instagram: average
  time, reach, saves, skips; no followers per reel. Facebook: average time,
  curve, followers. **TikTok: none of it**, only in TikTok Studio. Say so on
  screen, never show 0. If the detail call fails, the old detail stays.
- `audiencia/<c>~<video>` is asked for when someone opens it (6 h cache, deleted
  after 7 days): up to eight Analytics queries each. Thumbnail clicks (CTR) exist only in
  YouTube's bulk Reporting API; not used.
- `trending()` compares each video with **its own channel**, so a small channel
  can show up; its reasons are in `marksOf`.
- **Comments** are read only when someone opens the screen (10 min cache,
  1 min by hand, deleted after 7 days): Buffer's free plan counts requests.
  YouTube and Meta go direct with their own permission (`channel.comments`);
  TikTok has no comments API, so only through Buffer. `way()` decides and the
  screen explains what is missing. Meta's scopes are asked for only when the
  app's `comments` switch is on: asking for one it lacks blocks every login.
- **Editing a published video** (`edicion.js` on both sides). YouTube: title,
  description, tags, visibility. Facebook: title and description, read back
  afterwards because Meta can say yes without changing anything; hiding is not
  offered (undocumented). TikTok has no API for it and Instagram only toggles
  comments: the dialog says so. The page sends **only what changed**, and
  YouTube's `videos.update` replaces a whole part, so `editVideo` reads first
  and resends what was there: otherwise it wipes description, tags, licence.
  It uses the comments permission (`youtube.force-ssl`) and costs ~50 of the
  10,000 daily units: `LIMITS.edits` per app.
- **Tags:** 5 per post on TikTok and Instagram, and hashtags in the text count.
  `MAX_TAGS` lives in both `etiquetas.js` (server) and `sugerencias.js`; a test
  compares them. A TikTok draft cannot carry text: it is written beforehand and
  copied from «Publicaciones» (`copy`); that is why the cap never stops a draft.
- **TikTok's card starts open** in «Publicar»: «Cómo publicar» decides where the
  video ends up, and folded away people thought TikTok was gone. A new post
  goes through Buffer only if Buffer has that account (`tiktokMode`).
- **TikTok takes 5 unposted drafts per 24 h**, then refuses `inbox/video/init`
  with `spam_risk_too_many_pending_share`. `REFUSED` turns its codes into what
  to do; the video is kept, so «Reintentar» works.
- **`SEND_TO_USER_INBOX` is not «published»**: the target ends in `phone`, never
  `done`. TikTok can answer it and the notification still not show up in the
  app (seen with sandbox apps); nothing in its API tells the two apart.
- **Usual options** (`ajustes/publicar`) prefill a new post. TikTok's «who can
  see it» is never saved or preselected: TikTok demands choosing it each time.
- In `compose.js`, tag changes call `redrawTags()`, not `drawOptions()`:
  rebuilding the cards on blur ate the click on the next button.
- **Daily views before the first reading** are not equally known per network, and the panel says so
  instead of showing 0 or a dash. YouTube Analytics runs 2–3 days late, so
  `saveRecent` fills the missing days from the video counters and recomputes
  them whole on every read. TikTok and Buffer only give running totals:
  `recordSnapshot` subtracts readings, and before the first one (`stats.since`)
  it spreads each recent video's views from its publish day. Both mark the day
  `est` (dotted line, «≈»). When nothing is known the day stays null, never 0.
- The panel's window is N complete days **plus today**; the comparison with
  the period before uses complete days only.
- «Publicaciones» lists what was sent from here **and** every video already on
  the channels (`GET /api/videos`), whoever uploaded it.
- If what is stored, who sees it or for how long changes, **update
  `privacidad.html` in the same PR**: TikTok and Google review it.
- **Colour means network.** Only the four networks carry colour (`--c`, class
  `.c-<platform>`); everything else is ink on paper. `ribbon()` (`.franja`)
  shows each network's share and always sits next to a written figure.
- **Dark mode**: `<html data-tema>` is set by an inline script before the CSS,
  with the same saved choice as Juegos (`jg.tema`; none = follow the device).
  Every colour token needs its pair in `:root[data-tema=oscuro]`.
- On a phone the menu is the bottom bar (`#barra`): `THUMB` screens plus «Más».
  A new screen goes in `NAV` and shows up in «Más» by itself.
- Text people wrote (channel, brand, group, file names, server errors that
  quote them) needs `translate: 'no'`; `toast(msg, true)` for toasts.
  In `h()`, `translate` is set as an attribute: as a property, `'no'` is true.

## Testing

```
cd functions-multicanal && npm ci
npm test              # memory cloud + fake platforms (medidas.test.js alone: 1 s)
npm run prueba        # real emulators end to end (needs Java)
```

`colabtex/tests/multicanal.test.cjs` (in `test:juegos`) checks the page's
wiring and the closed rules; `multicanal-pantalla.test.cjs`, the tag rules and the retention arithmetic. To see the page with data: `npm run llave`, start
the emulators with that config, `npm start` in `colabtex/`, and open the page
with `window.__FIREBASE_EMU = { auth: "http://127.0.0.1:9099", db:
["127.0.0.1", 9000], storage: ["127.0.0.1", 9199] }` set before it loads.
`POST /g/<gid>/api/import` takes a desktop export: the easy way to seed
channels with history. The console's «unsafe header "Range"» is only the
Storage emulator.

`GET /api/salud` (no session, cached 10 min) says which piece fails: `llave`,
`archivos`, `sonido`, `trabajos`.
