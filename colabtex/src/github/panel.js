"use strict";
/* ============================================================
   ColabTeX ⇄ GitHub — el panel (botón «GitHub» de la barra del editor)

   Pantallas, según lo que falte:
   1. Sin cuenta de GitHub en este navegador → conectar (OAuth o token).
   2. Proyecto sin vincular → elegir/crear repo, rama y carpeta.
   3. Vinculado por OTRA persona y aún no confirmado aquí → confirmar.
      Esto es seguridad, no cortesía: el vínculo vive en el documento, que
      cualquier editor puede cambiar. Sin este paso, alguien podría
      apuntarlo a un repo privado TUYO y esperar a que pulses «Traer»
      para leer su contenido en el proyecto compartido. La confirmación
      queda en este navegador, por proyecto y repo.
   4. El panel de verdad: qué hay nuevo en GitHub, qué cambió aquí,
      conflictos, mensaje del commit, traer/subir/sincronizar, historial.

   Todo texto que viene de fuera (rutas, mensajes de commit, nombres de
   repo, de rama o de persona) pasa por `esc` y lleva translate="no".
   ============================================================ */
import { createClient, loadAccount, saveAccount, forgetAccount, accountFromToken, tokenFromFirebase } from "./api.js";
import { normDir, validRepo, validBranch } from "./merge.js";

const CSS = `
.gh-modal{width:640px}
.gh-acct{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#42505c;padding:8px 10px;background:#f4f6f8;border-radius:8px}
.gh-acct img{width:22px;height:22px;border-radius:50%}
.gh-muted{color:#8a97a3;font-size:11.5px}
.gh-link{border:none;background:none;color:#0d9488;font-weight:600;font-size:12px;cursor:pointer;padding:0}
.gh-link:hover{text-decoration:underline}
.gh-link-danger{color:#c0392b}
.gh-btn{height:32px;padding:0 14px;border:1px solid #c9d3da;border-radius:6px;background:#fff;color:#1f2933;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap}
.gh-btn:hover:not(:disabled){background:#f2f5f7}
.gh-btn:disabled{opacity:.5;cursor:default}
.gh-btn-primary{background:#0d9488;border-color:#0d9488;color:#fff}
.gh-btn-primary:hover:not(:disabled){background:#0f766e}
.gh-btn-dark{background:#24292f;border-color:#24292f;color:#fff;margin-top:10px}
.gh-btn-dark:hover:not(:disabled){background:#32383f}
.gh-btn-sm{height:24px;padding:0 9px;font-size:11.5px}
.gh-row{display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap}
.gh-tabs{display:flex;gap:4px;margin:6px 0 2px}
.gh-tabs button{flex:1;height:30px;border:1px solid #d4dce2;background:#fff;border-radius:6px;font-size:12px;font-weight:600;color:#5a6772;cursor:pointer}
.gh-tabs button.on{border-color:#0d9488;color:#0d9488;background:#eef8f6}
.gh-repo{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13.5px;font-weight:600;margin-top:12px}
.gh-repo a{color:#1f2933;text-decoration:none}
.gh-repo a:hover{text-decoration:underline}
.gh-pill{font-size:11px;font-weight:600;color:#42505c;background:#eef1f4;border-radius:10px;padding:2px 8px}
.gh-box{border:1px solid #e3e8ec;border-radius:8px;padding:2px 0;margin-top:4px;max-height:210px;overflow:auto}
.gh-item{display:flex;align-items:center;gap:8px;padding:5px 10px;font-size:12.5px;border-bottom:1px solid #f0f3f5;min-height:30px}
.gh-item:last-child{border-bottom:none}
.gh-item .gh-path{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:'IBM Plex Mono',monospace;font-size:12px;text-align:left;border:none;background:none;cursor:pointer;color:#1f2933;padding:0}
.gh-item .gh-path:hover{color:#0d9488;text-decoration:underline}
.gh-ch{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:4px;font-size:10.5px;font-weight:700;color:#fff;flex-shrink:0}
.gh-ch-added{background:#2ea043}.gh-ch-modified{background:#d29922}.gh-ch-deleted{background:#cf222e}
.gh-commit{display:flex;gap:8px;align-items:baseline;padding:4px 10px;font-size:12px;border-bottom:1px solid #f0f3f5}
.gh-commit:last-child{border-bottom:none}
.gh-commit a{font-family:'IBM Plex Mono',monospace;font-size:11px;color:#0d9488;text-decoration:none;flex-shrink:0}
.gh-commit .gh-cmsg{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gh-empty{font-size:12px;color:#8a97a3;padding:8px 10px}
.gh-ok{font-size:12.5px;color:#1a7f37;padding:6px 0}
.gh-incoming{font-size:12.5px;color:#9a6700;padding:6px 0;font-weight:600}
.gh-msg{width:100%;min-height:54px;margin-top:12px;padding:8px 10px;border:1px solid #d4dce2;border-radius:6px;font-family:'IBM Plex Sans',sans-serif;font-size:12.5px;resize:vertical;outline:none;box-sizing:border-box}
.gh-msg:focus{border-color:#0d9488}
.gh-actions{display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap}
.gh-actions .gh-grow{flex:1}
.gh-note{font-size:12px;line-height:1.5;padding:8px 10px;border-radius:8px;margin-top:10px}
.gh-note-err{background:#fdecea;color:#8e1c12}
.gh-note-info{background:#e9f6f1;color:#145c43}
.gh-note-warn{background:#fff6dd;color:#6b4e00}
.gh-note-busy{background:#eef1f4;color:#42505c}
.gh-conf{background:#fff5f5;border-color:#f3c5c0}
.gh-conf .gh-item{flex-wrap:wrap}
.gh-cdesc{flex-basis:100%;font-size:11.5px;color:#7a4b45;margin-left:26px}
.gh-diff{margin:8px 0 0;padding:8px 0;max-height:52vh;overflow:auto;background:#fbfcfd;border:1px solid #e3e8ec;border-radius:8px;font-family:'IBM Plex Mono',monospace;font-size:11.5px;line-height:1.5}
.gh-diff div{white-space:pre-wrap;word-break:break-word;padding:0 10px}
.gh-diff .gh-d-add{background:#e6ffec;color:#116329}
.gh-diff .gh-d-del{background:#ffebe9;color:#82071e}
.gh-diff .gh-d-gap{color:#8a97a3;background:#f0f3f6;font-style:italic}
.gh-foot{display:flex;gap:14px;justify-content:flex-end;margin-top:14px;padding-top:10px;border-top:1px solid #eef1f4}
.gh-details summary{cursor:pointer;font-size:10.5px;font-weight:700;letter-spacing:.08em;color:#8a97a3;margin:14px 0 4px}
#btnGitHub .gh-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-left:6px;vertical-align:middle}
`;

const okKey = (uid, pid) => `colabtex.github.ok.${uid}.${pid}`;
const short = sha => (sha || "").slice(0, 7);
const firstLine = s => String(s || "").split("\n")[0];
const CHANGE_LETTER = { added: "A", modified: "M", deleted: "D" };
const CHANGE_WORD = { added: "nuevo", modified: "modificado", deleted: "borrado" };
const slug = t => String(t || "proyecto").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "proyecto";

export function createGitHubPanel(deps) {
  const { esc, timeAgo } = deps;
  let overlay, body;
  let unobserve = null, pollTimer = null, docTimer = null, offDoc = null;
  const st = {
    status: null, commits: null, busy: "", error: "", info: "", warn: "",
    diff: null, branchMode: false, branches: null,
    linkMode: "existing", repos: null, repoBranches: null,
    msg: "", remoteHead: null, etag: null, localCount: null, loading: false
  };

  /* ---------- lo de siempre ---------- */
  const user = () => deps.user();
  const git = () => deps.git();
  const account = () => user() ? loadAccount(user().uid) : null;
  const client = () => { const a = account(); return a ? createClient(a.token) : null; };
  const cfg = () => git() ? git().config() : null;
  const canEdit = () => deps.role() !== "view";
  function confirmed() {
    const c = cfg(), u = user(), p = deps.project();
    if (!c || !u || !p) return false;
    try { return localStorage.getItem(okKey(u.uid, p.id)) === c.repo + "|" + c.dir; } catch (e) { return false; }
  }
  function setConfirmed() {
    const c = cfg(), u = user(), p = deps.project();
    try { localStorage.setItem(okKey(u.uid, p.id), c.repo + "|" + c.dir); } catch (e) {}
  }
  const ready = () => !!(account() && cfg() && confirmed());
  const isOpen = () => overlay && overlay.style.display === "grid";

  function ensureDom() {
    if (overlay) return;
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.id = "ghModal";
    overlay.innerHTML = `<div class="modal gh-modal"><div class="modal-head"><span>GitHub</span>` +
      `<button class="modal-close" id="ghClose" title="Cerrar">✕</button></div><div id="ghBody"></div></div>`;
    document.body.appendChild(overlay);
    body = overlay.querySelector("#ghBody");
    overlay.querySelector("#ghClose").onclick = close;
    overlay.addEventListener("mousedown", e => { if (e.target === overlay) close(); });
    body.addEventListener("click", onClick);
    body.addEventListener("input", e => { if (e.target.id === "ghMsg") st.msg = e.target.value; });
    body.addEventListener("change", onChange);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) close(); });
  }

  /* ---------- pintar ---------- */
  const note = (kind, html) => `<div class="gh-note gh-note-${kind}">${html}</div>`;

  function vAccount(a) {
    const av = /^https:\/\/avatars\.githubusercontent\.com\//.test(a.avatar || "") ? `<img src="${esc(a.avatar)}" alt="">` : "";
    return `<div class="gh-acct">${av}<span>Tu cuenta: <b translate="no">@${esc(a.login)}</b></span>` +
      `<span class="gh-muted">${a.via === "pat" ? "token personal" : "inicio de sesión con GitHub"}</span>` +
      `<span style="flex:1"></span><button class="gh-link" data-act="logout">Desconectar</button></div>`;
  }

  function vConnect() {
    const c = cfg();
    return (c ? note("info", `Este proyecto está vinculado a <b translate="no">${esc(c.repo)}</b>. Conecta tu cuenta para traer y subir cambios.`) : "") +
      `<p class="modal-note">Conecta <b>tu</b> cuenta de GitHub. La credencial se guarda solo en este navegador ` +
      `(nunca en el proyecto) y los commits salen a tu nombre. Cada persona del equipo conecta la suya; ` +
      `quien no tenga GitHub sigue editando igual.</p>` +
      `<button class="gh-btn gh-btn-dark" data-act="oauth">Iniciar sesión con GitHub</button>` +
      `<details class="gh-details" id="ghPatBox"${st.error && /token/i.test(st.error) ? " open" : ""}><summary>USAR UN TOKEN PERSONAL</summary>` +
      `<p class="modal-note">Crea un token <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">fine-grained</a> ` +
      `con acceso a tus repositorios y el permiso <b>Contents: Read and write</b> (más <b>Administration</b> si quieres crear repos desde aquí), ` +
      `o uno <a href="https://github.com/settings/tokens/new?scopes=repo&amp;description=ColabTeX" target="_blank" rel="noopener">clásico con «repo»</a>.</p>` +
      `<div class="gh-row"><input id="ghPat" class="set-input" style="flex:1" type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false">` +
      `<button class="gh-btn gh-btn-primary" data-act="pat">Guardar</button></div></details>`;
  }

  function vLink() {
    if (!canEdit()) return note("info", "Este proyecto no está vinculado a GitHub. Solo quien puede editar puede vincularlo.");
    const repoOpts = (st.repos || []).map(r => `<option value="${esc(r.full_name)}">${r.private ? "🔒" : ""}</option>`).join("");
    const brOpts = (st.repoBranches || []).map(b => `<option value="${esc(b)}"></option>`).join("");
    const ex = st.linkMode === "existing";
    return `<div class="section-label">VINCULAR UN REPOSITORIO</div>` +
      `<div class="gh-tabs"><button data-act="mode" data-mode="existing" class="${ex ? "on" : ""}">Repositorio existente</button>` +
      `<button data-act="mode" data-mode="new" class="${ex ? "" : "on"}">Crear uno nuevo</button></div>` +
      (ex
        ? `<label class="set-label" for="ghRepo">Repositorio</label>` +
          `<input id="ghRepo" class="set-input" list="ghRepoList" placeholder="${st.repos ? "usuario/repositorio" : "Cargando tus repositorios…"}" spellcheck="false" translate="no" value="${esc(st.formRepo || "")}">` +
          `<datalist id="ghRepoList">${repoOpts}</datalist>` +
          `<label class="set-label" for="ghBranch">Rama</label>` +
          `<input id="ghBranch" class="set-input" list="ghBranchList" placeholder="main" spellcheck="false" translate="no" value="${esc(st.formBranch || "")}">` +
          `<datalist id="ghBranchList">${brOpts}</datalist>` +
          `<label class="set-label" for="ghDir">Carpeta dentro del repo (opcional)</label>` +
          `<input id="ghDir" class="set-input" placeholder="(la raíz del repositorio)" spellcheck="false" translate="no" value="${esc(st.formDir || "")}">` +
          `<p class="modal-note">Si la rama no existe se crea desde la rama principal. Al vincular se traen los archivos del repo; ` +
          `si el proyecto y el repo tienen el mismo archivo con contenidos distintos, queda marcado como conflicto para que elijas.</p>`
        : `<label class="set-label" for="ghNewName">Nombre del repositorio nuevo</label>` +
          `<input id="ghNewName" class="set-input" spellcheck="false" translate="no" value="${esc(st.formNew || slug(deps.project() && deps.project().title))}">` +
          `<label class="set-label"><input type="checkbox" id="ghNewPrivate" ${st.formPublic ? "" : "checked"}> Privado</label>` +
          `<p class="modal-note">Se crea en tu cuenta y se sube el proyecto entero como primer commit.</p>`) +
      `<div class="gh-actions"><span class="gh-grow"></span><button class="gh-btn gh-btn-primary" data-act="link">Vincular</button></div>`;
  }

  function vConfirm() {
    const c = cfg();
    const by = c.linkedBy && c.linkedBy.name ? `<b translate="no">${esc(c.linkedBy.name)}</b>` : "alguien del equipo";
    return note("warn",
      `Este proyecto está vinculado a <b translate="no">${esc(c.repo)}</b> (rama <span translate="no">${esc(c.branch)}</span>` +
      `${c.dir ? `, carpeta <span translate="no">${esc(c.dir)}</span>` : ""}) por ${by}. ` +
      `Al traer o subir se usará <b>tu</b> cuenta de GitHub con ese repositorio: confírmalo solo si esperas trabajar con él.`) +
      `<div class="gh-actions"><span class="gh-grow"></span>` +
      `<button class="gh-btn gh-btn-primary" data-act="confirm">Sí, trabajar con este repositorio</button></div>`;
  }

  function repoHeader(c) {
    const url = `https://github.com/${c.repo}` + (c.branch ? `/tree/${encodeURIComponent(c.branch).replace(/%2F/g, "/")}${c.dir ? "/" + c.dir : ""}` : "");
    const last = c.last
      ? `${c.last.kind === "push" ? "↑ Subido" : "↓ Traído"} por <span translate="no">${esc(c.last.by || "")}</span> ${esc(timeAgo(c.last.at))}`
      : "Aún no se ha sincronizado";
    return `<div class="gh-repo"><span>⎇</span><a href="${esc(url)}" target="_blank" rel="noopener" translate="no">${esc(c.repo)}</a>` +
      `<span class="gh-pill" translate="no" title="Rama">${esc(c.branch)}</span>` +
      (c.dir ? `<span class="gh-pill" translate="no" title="Carpeta dentro del repo">📁 ${esc(c.dir)}</span>` : "") + `</div>` +
      `<div class="gh-muted" style="margin-top:3px">${last}${c.base ? ` · base <span translate="no">${short(c.base)}</span>` : ""}</div>`;
  }

  function vConflicts(list) {
    if (!list.length) return "";
    const DESC = {
      "text": c => `${c.n || 1} bloque(s) marcados con <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> en el archivo. Elige en el editor bloque a bloque, o todo de un lado aquí.`,
      "deleted-local": () => "Aquí se borró, pero en GitHub se modificó. Se recuperó la versión de GitHub.",
      "deleted-remote": () => "En GitHub se borró, pero aquí se modificó. Se conservó la de ColabTeX.",
      "binary": () => "Archivo binario cambiado en los dos lados. Se conservó la de ColabTeX."
    };
    const BTN = {
      "text": [["open", "Abrir"], ["ours", "Todo ColabTeX"], ["theirs", "Todo GitHub"]],
      "deleted-local": [["keep", "Conservar"], ["delete", "Borrar"]],
      "deleted-remote": [["keep", "Conservar"], ["delete", "Borrar"]],
      "binary": [["ours", "La de ColabTeX"], ["theirs", "La de GitHub"]]
    };
    const ro = !canEdit();
    return `<div class="section-label" style="color:#c0392b">CONFLICTOS (${list.length})</div><div class="gh-box gh-conf">` +
      list.map(c => `<div class="gh-item"><span class="gh-ch gh-ch-deleted">!</span>` +
        `<button class="gh-path" data-act="${c.kind === "text" ? "openfile" : "diff"}" data-path="${esc(c.path)}" translate="no">${esc(c.path)}</button>` +
        (ro ? "" : (BTN[c.kind] || []).map(([ch, l]) =>
          `<button class="gh-btn gh-btn-sm" data-act="${ch === "open" ? "openfile" : "resolve"}" data-choice="${ch}" data-path="${esc(c.path)}">${l}</button>`).join("")) +
        `<div class="gh-cdesc">${(DESC[c.kind] || (() => ""))(c)}</div></div>`).join("") + `</div>`;
  }

  function vChanges(list) {
    return `<div class="section-label">CAMBIOS EN COLABTEX SIN SUBIR (${list.length})</div>` +
      (list.length ? `<div class="gh-box">` + list.map(ch =>
        `<div class="gh-item"><span class="gh-ch gh-ch-${ch.change}" title="${CHANGE_WORD[ch.change]}">${CHANGE_LETTER[ch.change]}</span>` +
        `<button class="gh-path" data-act="diff" data-path="${esc(ch.path)}" title="Ver los cambios" translate="no">${esc(ch.path)}</button>` +
        `<span class="gh-muted">${ch.kind === "bin" ? "binario" : ""}</span></div>`).join("") + `</div>`
        : `<div class="gh-box"><div class="gh-empty">Nada que subir: el proyecto es igual a la base.</div></div>`);
  }

  function vRemote(s) {
    if (!s) return "";
    let h = `<div class="section-label">EN GITHUB</div>`;
    if (s.remote.empty) return h + `<div class="gh-incoming">El repositorio está vacío: «Subir» crea el primer commit con todo el proyecto.</div>`;
    if (!s.behind) return h + `<div class="gh-ok">✓ Al día: no hay nada nuevo en GitHub.</div>`;
    const n = s.remote.aheadBy;
    h += `<div class="gh-incoming">↓ ${!s.config.base ? "Archivos por traer (primera vez)" : n ? `${n} commit${n === 1 ? "" : "s"} nuevo${n === 1 ? "" : "s"} por traer` : "Hay cambios por traer"}</div>`;
    if (s.incoming && s.incoming.length) {
      h += `<div class="gh-box">` + s.incoming.map(cm =>
        `<div class="gh-commit"><a href="${esc(cm.html_url || "#")}" target="_blank" rel="noopener" translate="no">${short(cm.sha)}</a>` +
        `<span class="gh-cmsg" translate="no">${esc(firstLine(cm.commit && cm.commit.message))}</span>` +
        `<span class="gh-muted" translate="no">${esc((cm.author && cm.author.login) || (cm.commit && cm.commit.author && cm.commit.author.name) || "")}</span></div>`).join("") + `</div>`;
    }
    return h;
  }

  function vHistory() {
    if (!st.commits || !st.commits.length) return "";
    return `<details class="gh-details"><summary>HISTORIAL DE LA RAMA</summary><div class="gh-box">` +
      st.commits.map(cm => `<div class="gh-commit"><a href="${esc(cm.html_url || "#")}" target="_blank" rel="noopener" translate="no">${short(cm.sha)}</a>` +
        `<span class="gh-cmsg" translate="no">${esc(firstLine(cm.commit && cm.commit.message))}</span>` +
        `<span class="gh-muted" translate="no">${esc((cm.author && cm.author.login) || (cm.commit && cm.commit.author && cm.commit.author.name) || "")} · ` +
        `${esc(timeAgo(Date.parse(cm.commit && cm.commit.author && cm.commit.author.date) || 0))}</span></div>`).join("") + `</div></details>`;
  }

  function vDiff() {
    const d = st.diff;
    let inner;
    if (!d.data) inner = `<div class="gh-empty">Cargando…</div>`;
    else if (d.data.binary) inner = `<div class="gh-empty">${esc(d.data.note)}</div>`;
    else if (!d.data.rows.length) inner = `<div class="gh-empty">Sin diferencias.</div>`;
    else inner = d.data.rows.map(r => r.t === "…"
      ? `<div class="gh-d-gap">⋯ ${r.n} línea${r.n === 1 ? "" : "s"} sin cambios</div>`
      : `<div class="${r.t === "+" ? "gh-d-add" : r.t === "-" ? "gh-d-del" : ""}">${r.t === " " ? " " : r.t} ${esc(r.s.replace(/\n$/, ""))}</div>`).join("");
    return `<div class="gh-row"><button class="gh-link" data-act="back">← Volver</button>` +
      `<b translate="no" style="font-family:'IBM Plex Mono',monospace;font-size:12.5px">${esc(d.path)}</b>` +
      `<span class="gh-muted">base → ColabTeX</span></div><div class="gh-diff" translate="no">${inner}</div>`;
  }

  function vBranch() {
    const c = cfg();
    const opts = (st.branches || [c.branch]).map(b => `<option value="${esc(b)}"${b === c.branch ? " selected" : ""}>${esc(b)}</option>`).join("");
    return `<div class="section-label">CAMBIAR DE RAMA</div>` +
      `<p class="modal-note">Lo que no hayas subido se conserva: al traer, se mezcla con lo que tenga la otra rama (como <code>git checkout -m</code>).</p>` +
      `<div class="gh-row"><select id="ghBranchPick" class="set-input" style="flex:1" translate="no">${opts}</select>` +
      `<button class="gh-btn gh-btn-primary" data-act="switch">Cambiar y traer</button></div>` +
      `<div class="gh-row"><input id="ghNewBranch" class="set-input" style="flex:1" placeholder="nombre de una rama nueva" spellcheck="false" translate="no">` +
      `<button class="gh-btn" data-act="newbranch">Crear desde la base</button></div>` +
      `<div class="gh-actions"><button class="gh-link" data-act="back">← Volver</button></div>`;
  }

  function vMain() {
    const c = cfg(), s = st.status;
    const busy = !!st.busy, ro = !canEdit();
    const lock = git().lockInfo();
    let h = repoHeader(c);
    if (lock && lock.uid !== user().uid) h += note("warn", `<span translate="no">${esc(lock.name)}</span> está sincronizando con GitHub en este momento…`);
    if (st.diff) return h + vDiff();
    if (st.branchMode) return h + vBranch();
    if (!s) return h + (st.loading ? `<div class="gh-empty">Consultando GitHub…</div>` : "");
    if (s.truncated) h += note("warn", "El repositorio es muy grande: GitHub no entrega el árbol completo, así que la lista puede estar incompleta.");
    h += vRemote(s) + vConflicts(s.conflicts || []) + vChanges(s.changes || []);
    if (ro) h += note("info", "Tienes acceso de solo lectura: puedes ver el estado, pero no traer ni subir.");
    else {
      const nConf = (s.conflicts || []).length;
      h += `<textarea id="ghMsg" class="gh-msg" placeholder="Mensaje del commit: qué cambiaste" translate="no">${esc(st.msg)}</textarea>` +
        `<div class="gh-actions">` +
        `<button class="gh-btn" data-act="pull" ${busy ? "disabled" : ""} title="Traer lo nuevo de GitHub y mezclarlo con el proyecto">↓ Traer</button>` +
        `<button class="gh-btn" data-act="push" ${busy || nConf ? "disabled" : ""} title="Crear un commit con los cambios de ColabTeX y subirlo">↑ Subir</button>` +
        `<button class="gh-btn" data-act="refresh" ${busy ? "disabled" : ""} title="Volver a consultar GitHub">⟳</button>` +
        `<span class="gh-grow"></span>` +
        `<button class="gh-btn gh-btn-primary" data-act="sync" ${busy ? "disabled" : ""} title="Traer, y si no hay conflictos, subir">⇅ Sincronizar</button></div>`;
    }
    h += vHistory();
    if (!ro) h += `<div class="gh-foot"><button class="gh-link" data-act="branch">Cambiar de rama</button>` +
      `<button class="gh-link gh-link-danger" data-act="unlink">Desvincular</button></div>`;
    return h;
  }

  function render() {
    if (!isOpen()) return;
    // conservar el foco y la selección de lo que se esté escribiendo
    const act = document.activeElement;
    const keep = act && body.contains(act) && act.id ? { id: act.id, s: act.selectionStart, e: act.selectionEnd } : null;
    const a = account();
    let h = "";
    if (a) h += vAccount(a);
    if (st.busy) h += note("busy", "⏳ " + esc(st.busy));
    if (st.error) h += note("err", esc(st.error));
    if (st.info) h += note("info", st.info);
    if (st.warn) h += note("warn", st.warn);
    if (!a) h += vConnect();
    else if (!cfg()) h += vLink();
    else if (!confirmed()) h += vConfirm();
    else h += vMain();
    body.innerHTML = h;
    if (keep) {
      const el = body.querySelector("#" + keep.id);
      if (el) { el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch (e) {} }
    }
  }

  /* ---------- contador del botón ---------- */
  function paintBadge() {
    let changes = st.localCount, conflicts = 0, behind = false;
    if (st.status) { conflicts = (st.status.conflicts || []).length; behind = st.status.behind; }
    if (git() && cfg()) conflicts = git().conflicts().length;
    const c = cfg();
    if (c && st.remoteHead) behind = st.remoteHead !== c.base;
    deps.setBadge(ready() ? { changes: changes || 0, conflicts, behind } : (cfg() ? { linked: true } : null));
  }

  /* ---------- consultar ---------- */
  async function refresh() {
    if (!ready()) { render(); paintBadge(); return; }
    const cl = client(), g = git(), c = cfg();
    st.loading = true;
    render();
    try {
      const s = await g.status(cl);
      st.status = s;
      st.remoteHead = s.remote.head || null;
      st.etag = null;
      st.localCount = s.changes.length;
      st.commits = s.remote.empty || s.remote.missing ? [] : await cl.commits(c.repo, c.branch, 10).catch(() => null);
      if (s.remote.missing) st.error = `La rama «${c.branch}» ya no existe en GitHub. «Subir» la vuelve a crear donde estabas.`;
    } catch (e) {
      st.error = e.message || String(e);
      if (e.status === 401) { forgetAccount(user().uid); st.status = null; }
    } finally {
      st.loading = false;
      render();
      paintBadge();
    }
  }

  /* Solo los cambios locales (al editar): no pregunta a GitHub. */
  async function refreshLocal() {
    if (!ready() || st.busy) return;
    try {
      const lc = await git().localChanges(client());
      st.localCount = lc.changes.length;
      if (st.status) { st.status.changes = lc.changes; st.status.conflicts = lc.conflicts; }
      if (isOpen() && !st.diff && !st.branchMode) render();
      paintBadge();
    } catch (e) { /* sin red: ya avisará el panel al abrirlo */ }
  }

  /* La cabeza de la rama cada minuto, con ETag: un 304 no gasta del
     límite de peticiones de GitHub. */
  async function poll() {
    if (!ready() || st.busy || document.hidden) return;
    const c = cfg();
    try {
      const h = await client().head(c.repo, c.branch, st.etag);
      if (h.notModified) return;
      const changed = (h.sha || null) !== st.remoteHead;
      st.remoteHead = h.sha || null;
      st.etag = h.etag || null;
      paintBadge();
      if (changed && isOpen() && !st.diff && !st.branchMode) refresh();
    } catch (e) {}
  }

  /* ---------- acciones ---------- */
  async function run(label, fn) {
    if (st.busy) return;
    st.busy = label; st.error = ""; st.info = ""; st.warn = "";
    render();
    try { await fn(client(), m => { st.busy = m; render(); }); }
    catch (e) {
      st.error = e.message || String(e);
      if (e.code === "NEED_PULL") st.error += " Pulsa «⇅ Sincronizar».";
      if (e.status === 401) forgetAccount(user().uid);
    } finally {
      st.busy = "";
      await refresh();
    }
  }

  function pullSummary(r) {
    if (r.cancelled) return "No se trajo nada.";
    if (r.upToDate) return r.emptyRemote ? "El repositorio está vacío." : "Ya estabas al día con GitHub.";
    const parts = [];
    if (r.added.length) parts.push(`${r.added.length} nuevo(s)`);
    if (r.updated.length) parts.push(`${r.updated.length} actualizado(s)`);
    if (r.merged.length) parts.push(`${r.merged.length} mezclado(s) con tus cambios`);
    if (r.deleted.length) parts.push(`${r.deleted.length} borrado(s)`);
    let s = `↓ Traído <span translate="no">${short(r.head)}</span>` + (parts.length ? ": " + parts.join(", ") + "." : ".");
    if (r.conflicts.length) s += ` <b>⚠ ${r.conflicts.length} conflicto(s)</b>: elige qué versión queda.`;
    return s;
  }
  const extras = r => [...(r.notices || []), ...(r.skipped || []).map(x => "No se pudo traer " + x)].map(esc).join("<br>");

  async function doPull() {
    await run("Trayendo de GitHub…", async (cl, step) => {
      const r = await git().pull(cl, { onStep: step, confirm: m => window.confirm(m) });
      st.info = pullSummary(r);
      st.warn = extras(r);
    });
  }
  async function doPush() {
    await run("Subiendo a GitHub…", async (cl, step) => {
      const r = await git().push(cl, st.msg, { onStep: step });
      if (r.nothing) st.info = "Nada que subir.";
      else { st.info = `↑ Subido el commit <span translate="no">${short(r.commit)}</span> (${r.count} archivo(s)).`; st.msg = ""; }
    });
  }
  async function doSync() {
    await run("Sincronizando…", async (cl, step) => {
      const r = await git().sync(cl, st.msg, { onStep: step, confirm: m => window.confirm(m) });
      let s = pullSummary(r.pull);
      if (r.stopped) s += " No se subió nada: primero resuelve los conflictos.";
      else if (r.push && r.push.commit) { s += ` ↑ Subido <span translate="no">${short(r.push.commit)}</span>.`; st.msg = ""; }
      else if (r.push && r.push.nothing) s += " Nada que subir.";
      st.info = s;
      st.warn = extras(r.pull);
    });
  }

  async function doLink() {
    const cl = client();
    await run("Vinculando…", async (_c, step) => {
      let repo, branch, dir = "", nuevo = false;
      if (st.linkMode === "new") {
        const name = (body.querySelector("#ghNewName").value || "").trim();
        const priv = body.querySelector("#ghNewPrivate").checked;
        if (!/^[A-Za-z0-9._-]{1,100}$/.test(name)) throw new Error("El nombre del repositorio solo admite letras, números, «-», «_» y «.».");
        step("Creando el repositorio…");
        const r = await cl.createRepo(name, priv);
        repo = r.full_name; branch = r.default_branch || "main"; nuevo = true;
      } else {
        repo = (body.querySelector("#ghRepo").value || "").trim().replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/$/, "");
        branch = (body.querySelector("#ghBranch").value || "").trim();
        dir = normDir(body.querySelector("#ghDir").value);
        if (!validRepo(repo)) throw new Error("Escribe el repositorio como usuario/repositorio.");
        if (dir && dir.split("/").some(p => p === ".." || p === "." || p === ".git")) throw new Error("Esa carpeta no es válida.");
        step("Comprobando el repositorio…");
        const info = await cl.repo(repo);
        repo = info.full_name;
        if (!branch) branch = info.default_branch || "main";
        if (!validBranch(branch)) throw new Error("Ese nombre de rama no es válido.");
        if (info.permissions && !info.permissions.push)
          st.warn = "Tu cuenta solo puede LEER este repositorio: podrás traer, pero no subir.";
        const h = await cl.head(repo, branch);
        if (h.missing) {
          const def = await cl.head(repo, info.default_branch);
          if (!def.sha) throw new Error(`La rama «${branch}» no existe y la principal está vacía.`);
          if (!window.confirm(`La rama «${branch}» no existe en ${repo}. ¿Crearla desde «${info.default_branch}»?`)) return;
          await cl.createRef(repo, branch, def.sha);
        }
        nuevo = !!h.empty;
      }
      git().link({ repo, branch, dir });
      setConfirmed();
      st.formRepo = st.formBranch = st.formDir = st.formNew = "";
      if (nuevo) {
        step("Subiendo el proyecto…");
        const r = await git().push(cl, "Proyecto LaTeX desde ColabTeX", { onStep: step });
        st.info = r.commit ? `Vinculado a <b translate="no">${esc(repo)}</b> y subido el primer commit.` : `Vinculado a <b translate="no">${esc(repo)}</b>.`;
      } else {
        const r = await git().pull(cl, { onStep: step, confirm: m => window.confirm(m) });
        st.info = `Vinculado a <b translate="no">${esc(repo)}</b>. ` + pullSummary(r);
        st.warn = extras(r);
      }
    });
  }

  async function loadRepos() {
    if (st.repos || !account()) return;
    try {
      st.repos = await client().myRepos();
      if (isOpen() && !cfg()) render();
    } catch (e) { st.repos = []; }
  }
  async function loadRepoBranches(repo) {
    if (!validRepo(repo)) return;
    try {
      const [info, brs] = await Promise.all([client().repo(repo), client().branches(repo)]);
      st.repoBranches = brs.map(b => b.name);
      const inp = body.querySelector("#ghBranch");
      if (inp && !inp.value) { inp.value = info.default_branch || ""; st.formBranch = inp.value; }
      const dl = body.querySelector("#ghBranchList");
      if (dl) dl.innerHTML = st.repoBranches.map(b => `<option value="${esc(b)}"></option>`).join("");
    } catch (e) { st.repoBranches = []; }
  }

  async function onClick(e) {
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const act = t.dataset.act, path = t.dataset.path;
    if (act === "oauth") {
      st.error = "";
      try {
        const token = await tokenFromFirebase(deps.auth);
        saveAccount(user().uid, await accountFromToken(token, "oauth"));
        st.info = "Cuenta de GitHub conectada.";
        loadRepos();
      } catch (err) { st.error = err.message || String(err); }
      return refresh();
    }
    if (act === "pat") {
      st.error = "";
      try {
        saveAccount(user().uid, await accountFromToken(body.querySelector("#ghPat").value, "pat"));
        st.info = "Cuenta de GitHub conectada con tu token.";
        loadRepos();
      } catch (err) { st.error = err.message || String(err); if (err.status === 401) st.error = "GitHub no reconoce ese token."; }
      return refresh();
    }
    if (act === "logout") {
      forgetAccount(user().uid);
      st.status = null; st.repos = null; st.info = "";
      st.warn = "Se olvidó tu credencial en este navegador. Si fue con «Iniciar sesión con GitHub», puedes revocar el acceso en GitHub → Settings → Applications.";
      render(); paintBadge();
      return;
    }
    if (act === "mode") { st.linkMode = t.dataset.mode; return render(); }
    if (act === "link") return doLink();
    if (act === "confirm") { setConfirmed(); return refresh(); }
    if (act === "pull") return doPull();
    if (act === "push") return doPush();
    if (act === "sync") return doSync();
    if (act === "refresh") { st.info = st.error = st.warn = ""; return refresh(); }
    if (act === "openfile") { close(); deps.openFile(path); return; }
    if (act === "diff") {
      st.diff = { path, data: null };
      render();
      try { st.diff.data = await git().diffOf(client(), path); }
      catch (err) { st.diff.data = { binary: true, note: err.message || String(err) }; }
      return render();
    }
    if (act === "back") { st.diff = null; st.branchMode = false; return render(); }
    if (act === "resolve") {
      return run("Resolviendo…", async cl => { await git().resolve(cl, path, t.dataset.choice); });
    }
    if (act === "branch") {
      st.branchMode = true;
      render();
      try { st.branches = (await client().branches(cfg().repo)).map(b => b.name); } catch (err) { st.branches = null; }
      return render();
    }
    if (act === "switch") {
      const b = body.querySelector("#ghBranchPick").value;
      st.branchMode = false;
      if (b === cfg().branch) return render();
      git().switchBranch(b);
      return doPull();
    }
    if (act === "newbranch") {
      const name = (body.querySelector("#ghNewBranch").value || "").trim();
      if (!validBranch(name)) { st.error = "Ese nombre de rama no es válido."; return render(); }
      st.branchMode = false;
      return run("Creando la rama…", async cl => {
        await git().createBranch(cl, name);
        st.info = `Rama <span translate="no">${esc(name)}</span> creada desde la base. Lo que subas irá ahí.`;
      });
    }
    if (act === "unlink") {
      if (!window.confirm(`¿Desvincular el proyecto de ${cfg().repo}? Los archivos se quedan tal como están, aquí y en GitHub.`)) return;
      git().unlink();
      st.status = null; st.commits = null; st.info = "Proyecto desvinculado de GitHub.";
      render(); paintBadge();
    }
  }

  function onChange(e) {
    const id = e.target.id;
    if (id === "ghRepo") { st.formRepo = e.target.value.trim(); st.repoBranches = null; loadRepoBranches(st.formRepo); }
    if (id === "ghBranch") st.formBranch = e.target.value.trim();
    if (id === "ghDir") st.formDir = e.target.value;
    if (id === "ghNewName") st.formNew = e.target.value;
    if (id === "ghNewPrivate") st.formPublic = !e.target.checked;
  }

  /* ---------- ciclo de vida ---------- */
  function open() {
    ensureDom();
    overlay.style.display = "grid";
    // lo que dijo la última acción ya no es noticia al volver a abrir
    st.diff = null; st.branchMode = false; st.info = st.error = st.warn = "";
    st.status = null;                   // nada de mostrar un estado viejo como si fuera el actual
    if (account() && !cfg()) loadRepos();
    refresh();
  }
  function close() { if (overlay) overlay.style.display = "none"; }

  /* Al abrir un proyecto (ya sincronizado el documento). */
  function attach(ydoc) {
    detach();
    Object.assign(st, { status: null, commits: null, info: "", error: "", warn: "", diff: null, branchMode: false,
      remoteHead: null, etag: null, localCount: null, msg: "" });
    const g = git();
    if (!g) return;
    unobserve = g.observe(() => { paintBadge(); if (isOpen() && !st.busy && !st.diff && !st.branchMode) render(); });
    const onUpd = () => { clearTimeout(docTimer); docTimer = setTimeout(refreshLocal, 2500); };
    ydoc.on("update", onUpd);
    offDoc = () => ydoc.off("update", onUpd);
    pollTimer = setInterval(poll, 60000);
    paintBadge();
    if (ready()) refreshLocal().then(poll);
  }
  function detach() {
    if (unobserve) { unobserve(); unobserve = null; }
    if (offDoc) { offDoc(); offDoc = null; }
    clearInterval(pollTimer); pollTimer = null;
    clearTimeout(docTimer);
    close();
    deps.setBadge(null);
  }

  return { open, close, attach, detach, isOpen };
}
