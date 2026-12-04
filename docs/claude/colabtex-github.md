# ColabTeX ⇄ GitHub — notes for Claude

The **⎇ GitHub** button in the editor bar links a *cloud* project to a GitHub
repository (+ branch + optional sub-folder) and lets each member pull, commit
and push with **their own** GitHub account. Source: `colabtex/src/github/`.
Read `docs/claude/colabtex.md` too (the document model it writes into).

| File | What |
|---|---|
| `merge.js` | Pure, runs in Node: Myers diff, diff3 (`merge3`, `mergeText`), conflict markers, `editsBetween`, `gitBlobSha`, text/binary, CRLF, path and name checks. |
| `sync.js` | The engine: `status`, `pull`, `push`, `sync`, `resolve`, `link`… over an `io` adapter (`gitIO()` in `main.js`). |
| `api.js` | REST client (`fetch` to api.github.com) and the per-person credential. |
| `panel.js` | The modal; `conflict-view.js` the CodeMirror decorations + ✓ buttons. |

## Model (git without a `.git` folder)

- The project stores a **base**: the commit it last synced with. Local change
  = git blob SHA differs from the base tree's; remote change = the branch tree
  differs from the base tree. No history is stored here; GitHub has it.
- **Pull** = per-file three-way merge, then base := branch head. **Push** = one
  commit on top of the base; refused (`NEED_PULL`) if the head moved. The ref
  update is `force: false`, so GitHub itself rejects a race (422).
- Uses the **Git Data API** (blobs/trees/commits/refs), never a clone: a
  browser `git clone` needs a CORS proxy. An **empty repo** answers 409 to all
  of it, so the first commit goes through the Contents API (`putFile`), then a
  second pass pushes the rest.

## Where state lives — do not move it

- Shared state is in the **Y.Doc**, like `draw-link.js`: no new RTDB node, so
  **no rules to publish**. Three *top-level* maps: `github` (repo, branch, dir,
  base, linkedBy, last, lock, eol, skip), `githubConflicts`, `githubDirty`.
  Never nest a Y.Map created lazily: two clients creating it at once lose one.
- The **credential is per person, per browser** (`localStorage
  colabtex.github.<uid>`), never in the doc or RTDB. Commits carry the author.
- **Binding confirmation** (`colabtex.github.ok.<uid>.<pid>` = `repo|dir`): any
  editor can rewrite the `github` map, so without it a malicious collaborator
  could point the project at *your* private repo and read it into the shared
  doc the moment you pull. Every GitHub action waits until this browser
  confirmed that repo. Keep it.

## Traps

- **Text is written synchronously, minimally**: all blobs are downloaded first,
  then one `transact` reads the *current* `Y.Text`, merges and applies
  `editsBetween` (never a whole replace). Someone typing during a pull keeps
  their text (test «lo que se escribe DURANTE un pull»). If local equals base
  at plan time, the snapshot *is* the base text (no extra download).
- **LaTeX paragraphs are one line**, so a line conflict is retried word by word
  (`splitWords`) before giving up; what remains is trimmed «zealous»-style so
  a file added on both sides (link with files on both ends, base = "") only
  marks the lines that differ. Adjacent line edits from both sides conflict,
  as in git.
- **CRLF**: Y.Text/CodeMirror are `\n`. A CRLF file is stored LF and flagged in
  `github.eol`; its SHA and its push use CRLF again, otherwise every push
  rewrote it whole. `shaMemo` is cleared after a pull for that reason.
- **Binaries**: the asset index has name+size only. Same size ⇒ unchanged
  unless `githubDirty` marks it (set by `fb.onAssetWrite`, which `uploadAsset`
  and `renameAsset` fire); then it is hashed. The asset cache in `main.js` is
  keyed by key+size, so `gitIO().uploadAsset` drops that key's entries.
- A remote file that cannot be imported (too big for the RTDB fallback, no
  Storage) goes into `github.skip` with its SHA, or the next push would take its
  absence for a deletion. Linked ColabDraw figures are pushed but never
  overwritten by a pull.
- **Empty remote** after having a base (someone wiped the repo): the pull
  forgets the base instead of deleting the whole project. A pull that would
  delete ≥ half the files (≥ 5) asks first.
- **Base gone** (history rewritten with `push --force`, repo recreated): `treeOf`
  throws `BASE_GONE` with the fix (unlink + link again = merge from an empty
  base). Never fall back silently: a wrong base turns every file into a merge.
- **Lock** (`github.lock`, 2 min, renewed every 40 s while working): Yjs has
  no mutual exclusion, so write, wait `lockWaitMs` (700 ms), re-read. Same uid
  may override (two tabs).
- Conflict kinds: `text` (markers; cleared automatically once the file has no
  markers), `deleted-local` (remote edit restored), `deleted-remote` (local
  kept), `binary` (local kept; `rsha` lets «La de GitHub» fetch theirs). Push
  is blocked while any conflict or marker remains.
- `head()` uses `cache: "no-store"`: GitHub sends `max-age=60` and the browser
  served a minute-old branch. Blobs/trees/commits are immutable and cached.
  The panel polls the head every 60 s with `If-None-Match` (304 is free).
- No `X-GitHub-Api-Version` header: not needed, and one less CORS risk.
- «Iniciar sesión con GitHub» = Firebase `GithubAuthProvider` (`linkWithPopup`,
  scope `repo`); needs the one-time console setup in
  `firebase/CONFIGURAR-FIREBASE.md` («Iniciar sesión con GitHub»). Without it
  Firebase says `auth/operation-not-allowed` and the panel offers a token.
  The link itself is not needed, only the token: when Firebase refuses to link
  (`credential-already-in-use`, `account-exists-with-different-credential`,
  `email-already-in-use` = that GitHub email belongs to *another* site account)
  the error still carries the GitHub token; `tokenDeError` takes it from there.

## Tests

- `npm run test:colab` includes `tests/colab-github.test.cjs`: diff/merge
  properties, and the engine against an in-memory GitHub with real git objects
  and fast-forward-only refs (conflicts, deletes, binaries, CRLF, sub-folder,
  typing mid-pull, empty repo, lock). Add a case for every sync bug.
- `npm run test:colab-navegador -- --solo=github`: the real page with a fake
  GitHub served over HTTP by `page.route` (connect with a token, link, conflict
  buttons in the editor, sync, merge, push). `CAPTURAS=<dir>` saves screenshots.
