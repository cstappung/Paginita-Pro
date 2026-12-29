# Deployment, Firebase and security model

Read before touching `firebase/database.rules.json`, `storage.rules`, or adding any RTDB node.

- The site deploys to **GitHub Pages** from `main` at repo root. The repo is
  ~380 MB, mostly `vendor/busytex/` (largest file ~99.7 MiB, just under
  GitHub's 100 MiB limit); Pages on a free account needs the repo public.
- **A Pages deploy stuck in `syncing_files`** until «Timeout reached» (10 min)
  with a green `build` job is GitHub's side, not the site (November 2026: two
  merges in a row, same files and weight as the last good deploy, which took
  44 s). **Re-running it never works**: the deployment ID is the commit SHA,
  the timeout leaves it cancelled, and every re-run of that SHA dies in
  seconds with «Deployment cancelled». It needs a new commit on `main`.
- **Firebase rules are published by `.github/workflows/reglas-firebase.yml`**
  when `database.rules.json`, `storage.rules` or `firebase.json` change on
  `main` (`firebase deploy --only database,storage`), after the full
  `test-rules.mjs` run in the emulators and a server-side `--dry-run`. It needs
  the repo secret `FIREBASE_SERVICE_ACCOUNT` (CONFIGURAR-FIREBASE.md §6);
  without it the job only validates and warns «Reglas sin publicar», and they
  go by hand in the console as before. On a PR touching the rules only the
  validation runs. **Storage CORS is still manual** (§2b), and so is every
  other one-time setup in [firebase/CONFIGURAR-FIREBASE.md](firebase/CONFIGURAR-FIREBASE.md).
- **`test-rules.mjs` must pass before any publish**, so keep it green: a red
  test blocks every rules change. Its emulator project must be
  `mi-pagina-pro` (with another id the client's namespace gets open rules and
  dozens of «debía denegarse» fail falsely). The storage emulator does not
  stop on a syntax error, it only prints `… storage.rules:<line>`; the
  workflow greps that.
- **Server code is `functions-multicanal/`** (Multicanal, `multicanal.md`: node
  `multicanal/`, closed to the web) **and `functions/`** (Cloud Function `prokingdoms`,
  Blaze plan). `.github/workflows/funciones-firebase.yml` deploys it when
  `functions/`, `firebase.json` or a file copied by `prepara.js` changes on
  `main`, with the same secret as the rules plus the role «Usuario de cuentas
  de servicio» (§5–6). First the game's server tests, the emulator test and a
  `--dry-run`; a PR runs all but the deploy. **If `prepara.js` copies a new
  file, add it to the workflow's `paths`.** It stays on `firebase-tools@15`:
  13 cannot load firebase-functions 7. A changed `D.MUNDO_VER` wipes the
  world, so a merge alone refuses to deploy it (Run workflow with
  `reiniciar_mundo`). Never re-run an old run: it would put old code back; use
  Run workflow on `main`. It writes `prokingdoms/` with
  the Admin SDK, and the rules close that node to the web.
- **Login in the iPhone home-screen app is a redirect, on our own domain.**
  There (`navigator.standalone`) the Google popup never returns to the app,
  so `src/firebase.js` (`conRedireccion`) uses `signInWithRedirect` with
  `authDomain: "paginita-pro.cl"`; everywhere else it is the popup with
  `mi-pagina-pro.firebaseapp.com`, unchanged. The Firebase helper
  (`/__/auth/handler`, `iframe`, their `.js`) is copied into `__/` by the
  workflow `.github/workflows/auth-firebase.yml` (Run workflow to refresh),
  and `_config.yml` makes Jekyll publish that folder (it skips `_*`);
  GitHub Pages serves `handler.html` at `/__/auth/handler`. One console step:
  `https://paginita-pro.cl/__/auth/handler` in the OAuth client's redirect
  URIs (CONFIGURAR-FIREBASE.md §3). With firebaseapp.com the redirect result
  lives in third-party storage, which Safari partitions: it came back with
  no session. `tests/enganche.test.cjs` pins the pieces.

- **Sign-in is the `iniciarSesion()` box (`src/inicio-sesion.js`), never
  `loginGoogle()` from a page**: Google, GitHub and email + password
  (Microsoft was built and dropped at the owner's request, 2026-12-20). It resolves like `signInWithPopup` (+ `.metodo`) and closing it
  rejects with `auth/popup-closed-by-user` (`esCancelado`). The console must
  stay on «one account per email»: that is what makes the same email reach
  the same uid. A Google account that tries a password is sent to «¿Olvidaste
  tu contraseña?», whose link adds a password to that same account; GitHub
  on an existing email gets `account-exists-…`, and after
  signing in the old way the box offers `linkWithPopup`. A new email account's name is put on the
  user in `beforeAuthStateChanged`, so no page sees «Usuario». GitHub is
  hidden in the iPhone app (one callback URL only). Console steps:
  CONFIGURAR-FIREBASE.md §3. `tests/inicio-sesion.test.cjs` pins it.

## Security model (what the rules can and cannot hold)

The Firebase config is public by design; everything rests on the rules, so
each new node must be written assuming a stranger with a console. What the
October 2026 pass settled, and must not regress:

- **A share token can only carry `edit` or `view`** (`tokenIndex/$token`
  `.validate`). The member rule accepts any role a token names, so without
  that an editor could mint an `owner` token and join with it.
- **`users/<uid>` is owner-only; only `users/<uid>/perfil` is public**, and
  every field there is validated (`$otro: false`). Uids are visible in every
  game room, so a world-readable `users/` leaked everyone's email. The email
  is no longer written (`ensureUserRecord` sends `email: null`), and no name
  falls back to `user.email`.
- **Colour and photo are sanitised on read** (`juegos/sano.js`, applied in
  `fb-juegos.js` to rooms, lobby, ranks and profiles) because a hundred places
  interpolate them into HTML strings unescaped: `style="--c:${color}"`. The
  rules allow only `#rrggbb` and clean `https://` (plus a JPEG/PNG/WebP
  data URL in a profile), but rules lag behind publishing and old data stays.
  Read-side cleaning is what covers both. A new field that is painted into
  markup belongs in `sanea`.
- **Privileges live in `admins/<uid>`**, readable by its owner and writable
  by nobody from the web (set by hand in the console). Admins delete errors
  and change other people's feedback state (`esAdmin` in `fb-reports.js`;
  Informes hides ✕/✓ for everyone else).
- **`discord/` stays readable by anyone signed in, on purpose.** The owner
  wants every room announced without keeping a list of people, and accepted
  the risk: anyone with a session can copy the webhook and spam the channel.
  The remedy is swapping `discord/webhook` in the console. A `confianza/<uid>`
  allowlist was tried and dropped for that reason.
- **Storage cannot see the database**, so it cannot check membership. Each
  object carries `customMetadata.uid` (`sube` in `fb-api.js`) and only its
  uploader may replace or delete it; HTML/JS content types are refused.
  Overwriting someone else's file falls back to the base64 copy in RTDB
  (≤ 3 MB). Older objects without the mark stay open. Uploading over an
  existing object is evaluated as `create`, not `update` (`update` is a
  metadata-only change; verified in the emulator), so the owner check has to
  live in `create` too.
- **A read rule cannot bound `query.startAt` numerically**: `query.startAt >= now - X` (or any comparison) is denied in the emulator even for a valid value. To cap a collection that clients query live, require `query.orderByChild` plus `query.limitToLast <= N` (`mascotasPlaza`) and let the reader drop stale entries.
- **`archivo/` is admins only, read and write; `economiaCierre` is
  admin-written and read by everyone** (the economy cierre,
  `docs/claude/juegos/perfiles-y-economia.md`). Moving a write-once record
  to the archive frees its key, so every archivable write-once path also
  demands `!root.child('archivo')...` at the same path, or a client could
  re-buy an old pack key and rebuild its cards with a new `at`.
- **App Check is wired but off** (`APP_CHECK_SITE_KEY` in `firebase.js`).
- Inherent limits, stated in `CONFIGURAR-FIREBASE.md` section 0: a player can
  write `fin` for a game they are in, chat and feedback can be spammed, and
  `clueElenco` and `discord/` are readable by anyone signed in.

`tests/seguridad.test.cjs` checks the sanitiser and pins those rule shapes.

## Security-rules test (Firebase emulator)

`colabtex/test-rules.mjs` exercises **every** DB operation against the Realtime
Database security rules using the Firebase emulators (ports in `firebase.json`:
auth 9099, database 9000). `src/firebase.js` connects to the emulator only when
`FIREBASE_EMU` is set and running under Node. Run this after changing
`firebase/database.rules.json`.

It **cannot be run directly** any more: `package.json` says
`"type": "commonjs"`, so Node reads `src/*.js` as CommonJS and an `.mjs` file
importing named exports out of them fails before the first line runs. Bundle it
first — relative imports get inlined, packages stay external (a plain ESM bundle
trips over `faye-websocket`'s dynamic `require`):

```
firebase emulators:start --only auth,database --project mi-pagina-pro
cd colabtex && npm run build:rules-test
FIREBASE_EMU=1 node .rules-run.mjs          # PowerShell: $env:FIREBASE_EMU=1; node .rules-run.mjs
```
