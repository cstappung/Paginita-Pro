"use strict";
/* ============================================================
   ColabTeX ⇄ GitHub — el motor de sincronización

   MODELO (el mismo de git, sin carpeta .git):
   - El proyecto recuerda la **base**: el commit de GitHub con el que se
     sincronizó por última vez. El árbol de ese commit es la referencia:
     un archivo «cambió en ColabTeX» si su SHA de git ya no es el de la
     base, y «cambió en GitHub» si el árbol de la rama ya no lo tiene igual.
   - **Traer (pull)** = mezcla a tres bandas archivo por archivo (base, lo
     de ColabTeX, lo de GitHub) y la base pasa a ser la cabeza de la rama.
     Lo que no se puede mezclar queda marcado como conflicto.
   - **Subir (push)** = un commit con lo que cambió respecto de la base,
     encima de la base. Si la rama avanzó mientras tanto, primero hay que
     traer — GitHub mismo lo garantiza: la ref solo se mueve si es un
     avance rápido (`force: false`).

   DÓNDE VIVE CADA COSA. Todo el estado compartido va en el **documento
   Yjs** del proyecto, como el vínculo con ColabDraw (draw-link.js): se
   sincroniza solo con el equipo y no hace falta publicar reglas nuevas
   de Firebase. Tres mapas de primer nivel (dos clientes que crean a la
   vez un mapa ANIDADO se pisan; uno de primer nivel nunca):
     github           repo, branch, dir, base, linkedBy, last, lock, eol, skip
     githubConflicts  ruta → {kind, n?, rsha?, at, by}
     githubDirty      ruta → true  (binarios re-subidos desde la base)
   La credencial NO va aquí: es de cada persona (api.js).

   El texto se escribe en el Y.Text con ediciones mínimas y de forma
   síncrona (lee lo que hay, mezcla y escribe en la misma transacción), así
   que lo que alguien teclea durante un pull nunca se pierde.
   ============================================================ */
import * as Y from "yjs";
import {
  mergeText, editsBetween, conflictBlocks, hasConflicts, resolveBlock, gitBlobSha, decodeText,
  hasCrlf, toLf, toCrlf, toRepoPath, fromRepoPath, lineDiff
} from "./merge.js";

export const GITHUB_ORIGIN = "colabtex-github";
const LOCK_MS = 120000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

export function createGitSync(io) {
  const ydoc = io.ydoc;
  const cfg = ydoc.getMap("github");
  const conflictsMap = ydoc.getMap("githubConflicts");
  const dirtyMap = ydoc.getMap("githubDirty");
  const treeCache = new Map();     // commit → Map(ruta → {sha, size, mode})
  const blobCache = new Map();     // sha → bytes (solo los pequeños)
  const shaMemo = new Map();       // ruta → {content, sha}
  const assetShaMemo = new Map();  // key:size → sha
  let importing = false;           // nuestras propias subidas no marcan «sucio»

  const me = () => io.user() || { uid: "?", name: "Alguien" };
  const tx = fn => ydoc.transact(fn, GITHUB_ORIGIN);

  function config() {
    const repo = cfg.get("repo");
    if (!repo) return null;
    return {
      repo, branch: cfg.get("branch") || "main", dir: cfg.get("dir") || "",
      base: cfg.get("base") || "", linkedBy: cfg.get("linkedBy") || null, last: cfg.get("last") || null
    };
  }

  /* ---------- cerrojo: que dos personas no traigan/suban a la vez ----------
     Yjs no da exclusión mutua de verdad (gana el último que escribe), así
     que se escribe, se espera a que llegue lo de los demás y se comprueba
     que sigue siendo nuestro. Con la presencia en vivo basta. */
  async function withLock(fn) {
    const cur = cfg.get("lock");
    const u = me();
    if (cur && cur.until > Date.now() && cur.uid !== u.uid)
      throw new Error(`${cur.name} está sincronizando con GitHub en este momento. Espera unos segundos.`);
    const mine = { uid: u.uid, name: u.name, until: Date.now() + LOCK_MS, nonce: Math.random().toString(36).slice(2) };
    tx(() => cfg.set("lock", mine));
    await sleep(io.lockWaitMs != null ? io.lockWaitMs : 700);
    const now = cfg.get("lock");
    if (!now || now.nonce !== mine.nonce)
      throw new Error(`${(now && now.name) || "Otra persona"} empezó a sincronizar a la vez. Espera unos segundos.`);
    /* Un pull con muchas descargas puede durar más que el cerrojo: se
       renueva mientras dure. Si la pestaña muere, caduca solo. */
    const renueva = setInterval(() => {
      const l = cfg.get("lock");
      if (l && l.nonce === mine.nonce) tx(() => cfg.set("lock", Object.assign({}, l, { until: Date.now() + LOCK_MS })));
    }, LOCK_MS / 3);
    try { return await fn(); }
    finally {
      clearInterval(renueva);
      const l = cfg.get("lock");
      if (l && l.nonce === mine.nonce) tx(() => cfg.delete("lock"));
    }
  }
  const lockInfo = () => { const l = cfg.get("lock"); return l && l.until > Date.now() ? l : null; };

  /* ---------- lo que hay en GitHub ---------- */
  async function treeOf(client, commit) {
    if (!commit) { const m = new Map(); m.treeSha = null; return m; }
    if (treeCache.has(commit)) return treeCache.get(commit);
    const c = config();
    let cm;
    try { cm = await client.commit(c.repo, commit); }
    catch (e) {
      /* La base ya no está en GitHub: alguien reescribió la historia
         (push --force) o borró y recreó el repo. Sin base no hay mezcla
         a tres bandas posible; volver a vincular mezcla desde cero. */
      if (e.status === 404 || e.status === 422) {
        const err = new Error(`El commit base ${commit.slice(0, 7)} ya no existe en GitHub (¿alguien reescribió la historia con «push --force»?). ` +
          "Desvincula y vuelve a vincular el mismo repositorio: lo que difiera quedará marcado como conflicto.");
        err.code = "BASE_GONE";
        throw err;
      }
      throw e;
    }
    const t = await client.tree(c.repo, cm.tree.sha);
    const map = new Map();
    map.treeSha = cm.tree.sha;
    map.truncated = !!t.truncated;
    for (const e of t.tree || []) {
      // solo archivos: ni enlaces simbólicos (120000) ni submódulos (type "commit")
      if (e.type !== "blob" || e.mode === "120000") continue;
      const rel = fromRepoPath(c.dir, e.path);
      if (rel) map.set(rel, { sha: e.sha, size: e.size || 0, mode: e.mode });
    }
    treeCache.set(commit, map);
    return map;
  }
  async function blob(client, sha) {
    if (blobCache.has(sha)) return blobCache.get(sha);
    const b = await client.blob(config().repo, sha);
    if (b.byteLength < 512 * 1024) blobCache.set(sha, b);
    return b;
  }
  async function textOfBlob(client, path, sha) {
    const t = decodeText(path, await blob(client, sha));
    return t == null ? null : toLf(t);
  }

  /* ---------- lo que hay en ColabTeX ---------- */
  async function textSha(path, content) {
    const memo = shaMemo.get(path);
    if (memo && memo.content === content) return memo.sha;
    const eol = cfg.get("eol") || {};
    const sha = await gitBlobSha(eol[path] ? toCrlf(content) : content);
    shaMemo.set(path, { content, sha });
    return sha;
  }
  async function assetSha(a) {
    const k = a.key + ":" + a.size;
    if (assetShaMemo.has(k)) return assetShaMemo.get(k);
    const sha = await gitBlobSha(await io.assetBytes(a));
    assetShaMemo.set(k, sha);
    return sha;
  }

  /* Instantánea: textos con su SHA; binarios con SHA si se sabe sin
     descargar (mismo tamaño que en la base y nadie lo re-subió), o
     calculado si alguien lo re-subió con el mismo tamaño. `null` = cambió. */
  async function localState(baseTree) {
    const texts = new Map(), assets = new Map();
    for (const [p, yt] of io.yFiles.entries()) {
      const content = String(yt);
      texts.set(p, { content, sha: await textSha(p, content) });
    }
    for (const a of io.assets()) {
      if (texts.has(a.name) || assets.has(a.name)) continue;
      const b = baseTree.get(a.name);
      let sha = null;
      if (b && b.size === a.size) {
        if (!dirtyMap.has(a.name)) sha = b.sha;
        else { try { sha = await assetSha(a); } catch (e) { sha = null; } }
      }
      assets.set(a.name, { asset: a, sha, linked: io.isLinked(a) });
    }
    return { texts, assets };
  }

  function changesOf(baseTree, local) {
    const out = [];
    const skip = cfg.get("skip") || {};
    for (const [p, t] of local.texts) {
      const b = baseTree.get(p);
      if (!b) out.push({ path: p, kind: "text", change: "added" });
      else if (b.sha !== t.sha) out.push({ path: p, kind: "text", change: "modified" });
    }
    for (const [p, s] of local.assets) {
      const b = baseTree.get(p);
      if (!b) out.push({ path: p, kind: "bin", change: "added", size: s.asset.size });
      else if (s.sha !== b.sha) out.push({ path: p, kind: "bin", change: "modified", size: s.asset.size });
    }
    for (const [p, b] of baseTree) {
      if (local.texts.has(p) || local.assets.has(p)) continue;
      if (skip[p] === b.sha) continue;     // está en el repo pero no se pudo traer: no es un borrado
      out.push({ path: p, kind: decodeKind(p), change: "deleted" });
    }
    return out.sort((x, y) => x.path.localeCompare(y.path));
  }
  // un archivo borrado ya no está para mirarlo: se decide por la extensión
  const decodeKind = p => decodeText(p, new Uint8Array(0)) == null ? "bin" : "text";

  /* Conflictos de texto que ya no tienen marcas (alguien los resolvió a
     mano, o borró el archivo) se dan por resueltos. */
  function cleanConflicts() {
    if (io.readOnly()) return;
    const gone = [];
    for (const [p, c] of conflictsMap.entries()) {
      if (c.kind !== "text") continue;
      const yt = io.yFiles.get(p);
      if (!yt || !hasConflicts(String(yt))) gone.push(p);
    }
    if (gone.length) tx(() => gone.forEach(p => conflictsMap.delete(p)));
  }
  const conflicts = () => Array.from(conflictsMap.entries()).map(([path, c]) => Object.assign({ path }, c))
    .sort((a, b) => a.path.localeCompare(b.path));

  /* ---------- estado ---------- */
  /* Cambios locales (sin preguntar a GitHub más que el árbol de la base,
     que queda en caché). Barato: es lo que pinta el contador del botón. */
  async function localChanges(client) {
    const c = config();
    if (!c) return null;
    const baseTree = await treeOf(client, c.base);
    cleanConflicts();
    return { changes: changesOf(baseTree, await localState(baseTree)), conflicts: conflicts(), truncated: baseTree.truncated };
  }

  /* Estado completo: además, la cabeza de la rama y los commits nuevos. */
  async function status(client, { etag } = {}) {
    const c = config();
    if (!c) return null;
    const h = await client.head(c.repo, c.branch, etag);
    const loc = await localChanges(client);
    const remote = { head: h.sha || "", empty: !!h.empty, missing: !!h.missing, etag: h.etag, notModified: !!h.notModified };
    let incoming = [];
    if (h.sha && h.sha !== c.base) {
      if (c.base) {
        try {
          const cmp = await client.compare(c.repo, c.base, h.sha);
          incoming = (cmp.commits || []).slice(-20).reverse();
          remote.aheadBy = cmp.ahead_by;
        } catch (e) { remote.aheadBy = null; }
      } else remote.aheadBy = null;
    }
    return Object.assign(loc, { config: c, remote, incoming, behind: !!h.sha && h.sha !== c.base });
  }

  /* Diferencia de un archivo respecto de la base, para mirarla. */
  async function diffOf(client, path) {
    const c = config();
    const baseTree = await treeOf(client, c.base);
    const b = baseTree.get(path);
    const yt = io.yFiles.get(path);
    if (yt) {
      const before = b ? await textOfBlob(client, path, b.sha) : "";
      if (before == null) return { binary: true, note: "En GitHub es un archivo binario; en ColabTeX, de texto." };
      return { rows: lineDiff(before, String(yt)) };
    }
    if (b && !io.assets().some(a => a.name === path)) {
      const before = await textOfBlob(client, path, b.sha);
      return before == null ? { binary: true, note: "Archivo binario borrado." } : { rows: lineDiff(before, "") };
    }
    const a = io.assets().find(x => x.name === path);
    return { binary: true, note: b ? `Binario: ${b.size} → ${a ? a.size : 0} bytes.` : `Binario nuevo: ${a ? a.size : 0} bytes.` };
  }

  /* ---------- aplicar texto sin pisar a nadie ---------- */
  function applyText(yt, cur, next) {
    for (const e of editsBetween(cur, next)) {
      if (e.to > e.from) yt.delete(e.from, e.to - e.from);
      if (e.insert) yt.insert(e.from, e.insert);
    }
  }

  async function putAsset(path, bytes) {
    importing = true;
    try { await io.uploadAsset(path, bytes); }
    finally { importing = false; }
    tx(() => dirtyMap.delete(path));
  }

  /* ---------- TRAER ---------- */
  async function pull(client, { onStep = () => {}, confirm = () => true } = {}) {
    return withLock(async () => {
      const c = config();
      onStep("Preguntando a GitHub…");
      const h = await client.head(c.repo, c.branch);
      if (h.missing) throw new Error(`La rama «${c.branch}» no existe en GitHub.`);
      /* Repo vacío: nada que traer. Si la base apuntaba a algo (alguien
         vació el repo), NO se borra todo lo de aquí: se olvida la base y
         el próximo push lo vuelve a subir entero. */
      if (h.empty) {
        if (c.base) tx(() => cfg.set("base", ""));
        return { upToDate: true, emptyRemote: true };
      }
      const R = h.sha;
      if (R === c.base) return { upToDate: true };

      onStep("Leyendo el árbol de GitHub…");
      const remoteTree = await treeOf(client, R);
      const baseTree = await treeOf(client, c.base);
      if (remoteTree.truncated) throw new Error("El repositorio es demasiado grande para la API de GitHub (árbol truncado). Usa una carpeta más pequeña.");
      const local = await localState(baseTree);
      const labels = { ours: "ColabTeX", theirs: `GitHub (${R.slice(0, 7)})` };

      const plan = [];
      for (const p of new Set([...baseTree.keys(), ...remoteTree.keys()])) {
        const b = baseTree.get(p), r = remoteTree.get(p);
        if ((b && b.sha) === (r && r.sha)) continue;           // GitHub no lo tocó
        plan.push({ p, b, r });
      }

      // Salvaguarda: un pull que borra medio proyecto merece una pregunta.
      const borrados = plan.filter(it => !it.r && (local.texts.has(it.p) || local.assets.has(it.p))).length;
      const total = local.texts.size + local.assets.size;
      if (borrados >= 5 && borrados * 2 >= total &&
          !(await confirm(`Lo que hay en GitHub borraría ${borrados} de los ${total} archivos del proyecto. ¿Seguir?`)))
        return { cancelled: true };

      // Descargas (async) — nada se escribe todavía
      let n = 0;
      for (const it of plan) {
        onStep(`Descargando de GitHub… ${++n}/${plan.length}`);
        const lt = local.texts.get(it.p);
        if (it.r) {
          it.rBytes = await blob(client, it.r.sha);
          const t = decodeText(it.p, it.rBytes);
          it.crlf = t != null && hasCrlf(t);
          it.rText = t == null ? null : toLf(t);
        }
        // La base del texto: si lo de aquí sigue igual a la base, ES la base.
        if (!it.b) it.bText = "";
        else if (lt && lt.sha === it.b.sha) it.bText = lt.content;
        else if (lt) it.bText = (await textOfBlob(client, it.p, it.b.sha)) || "";
        const la = local.assets.get(it.p);
        if (la && la.sha == null && it.r && it.r.size === la.asset.size) {
          try { la.sha = await assetSha(la.asset); } catch (e) {}
        }
      }

      onStep("Mezclando…");
      const res = { updated: [], added: [], deleted: [], merged: [], conflicts: [], notices: [], skipped: [] };
      const ops = [];                     // binarios: después, son asíncronos
      const eol = Object.assign({}, cfg.get("eol") || {});
      const skip = Object.assign({}, cfg.get("skip") || {});
      const now = Date.now(), by = me().name;
      const conflict = (p, kind, extra) => { conflictsMap.set(p, Object.assign({ kind, at: now, by }, extra || {})); res.conflicts.push(p); };

      // Todo el texto en UNA transacción síncrona: lee, mezcla y escribe.
      tx(() => {
        for (const it of plan) {
          const { p, b, r } = it;
          const yt = io.yFiles.get(p);
          const la = local.assets.get(p);
          const lt = local.texts.get(p);
          if (r && it.rText != null) {                       // --- en GitHub es texto
            if (it.crlf) eol[p] = 1; else delete eol[p];
            if (yt) {
              const cur = String(yt);
              const base = it.bText != null ? it.bText : "";
              const m = mergeText(base, cur, it.rText, labels);
              applyText(yt, cur, m.text);
              if (m.conflicts) conflict(p, "text", { n: m.conflicts });
              else if (cur !== base && cur !== it.rText) res.merged.push(p);
              else res.updated.push(p);
            } else if (la) {
              if (la.linked) res.notices.push(`${p}: es una figura vinculada de ColabDraw; se conserva la de ColabDraw.`);
              else conflict(p, "binary", { rsha: r.sha });
            } else {
              const nt = new Y.Text();
              nt.insert(0, it.rText);
              io.yFiles.set(p, nt);
              if (b && !skip[p]) conflict(p, "deleted-local");   // aquí se borró, allá se editó: vuelve
              else res.added.push(p);
              delete skip[p];
            }
          } else if (r) {                                    // --- en GitHub es binario
            delete eol[p];
            if (yt) {
              if (lt && b && lt.sha === b.sha) { io.yFiles.delete(p); ops.push({ put: p, bytes: it.rBytes }); res.updated.push(p); }
              else conflict(p, "binary", { rsha: r.sha });
            } else if (la) {
              const changed = la.sha !== (b && b.sha);
              if (la.sha === r.sha) { /* el mismo cambio en los dos lados */ }
              else if (!changed) { ops.push({ put: p, bytes: it.rBytes }); res.updated.push(p); }
              else if (la.linked) res.notices.push(`${p}: es una figura vinculada de ColabDraw; se conserva la de ColabDraw.`);
              else conflict(p, "binary", { rsha: r.sha });
            } else {
              ops.push({ put: p, bytes: it.rBytes, sha: r.sha });
              if (b && !skip[p]) conflict(p, "deleted-local");
              else res.added.push(p);
              delete skip[p];
            }
          } else {                                           // --- GitHub lo borró
            delete eol[p]; delete skip[p];
            if (yt) {
              if (lt && lt.sha === b.sha && String(yt) === lt.content) { io.yFiles.delete(p); res.deleted.push(p); }
              else conflict(p, "deleted-remote");
            } else if (la) {
              if (la.sha === b.sha) { ops.push({ del: la.asset }); res.deleted.push(p); }
              else if (la.linked) res.notices.push(`${p}: GitHub la borró, pero es una figura vinculada de ColabDraw.`);
              else conflict(p, "deleted-remote");
            }
          }
        }
      });

      // Binarios
      n = 0;
      for (const op of ops) {
        onStep(`Guardando archivos binarios… ${++n}/${ops.length}`);
        if (op.put) {
          try { await putAsset(op.put, op.bytes); }
          catch (e) {
            /* No se pudo traer (demasiado grande para el respaldo, sin
               Storage…): se recuerda para no tomarlo por un borrado. */
            const r = remoteTree.get(op.put);
            if (r) skip[op.put] = r.sha;
            res.skipped.push(op.put + " — " + (e.message || e));
            const i = res.added.indexOf(op.put); if (i >= 0) res.added.splice(i, 1);
          }
        } else if (op.del) {
          try { await io.deleteAsset(op.del); } catch (e) { res.notices.push(`${op.del.name}: no se pudo borrar (${e.message || e}).`); }
        }
      }
      if (ops.length) await io.refreshAssets();

      tx(() => {
        cfg.set("base", R);
        cfg.set("eol", eol);
        cfg.set("skip", skip);
        cfg.set("last", { sha: R, kind: "pull", by, uid: me().uid, at: Date.now() });
      });
      shaMemo.clear();                    // el fin de línea de algún archivo pudo cambiar
      io.afterPull && io.afterPull(res);
      return Object.assign(res, { head: R });
    });
  }

  /* ---------- SUBIR ---------- */
  async function push(client, message, { onStep = () => {} } = {}) {
    message = String(message || "").trim() || "Cambios desde ColabTeX";
    return withLock(async () => {
      let primero = null;                 // el commit inicial de un repo vacío
      const nada = () => primero ? { commit: primero, count: 1 } : { nothing: true };
      for (let vuelta = 0; vuelta < 2; vuelta++) {
        const c = config();
        cleanConflicts();
        if (conflictsMap.size) {
          const e = new Error("Primero resuelve los conflictos (" + conflicts().map(x => x.path).join(", ") + ").");
          e.code = "CONFLICTS";
          throw e;
        }
        onStep("Preguntando a GitHub…");
        let h = await client.head(c.repo, c.branch);
        if (h.missing) {
          if (!c.base) throw new Error(`La rama «${c.branch}» no existe en GitHub.`);
          await client.createRef(c.repo, c.branch, c.base);      // la borraron allá: se recrea donde estábamos
          h = { sha: c.base };
        }
        const R = h.sha || "";
        if (!h.empty && R !== c.base) {
          const e = new Error("GitHub tiene cambios que aún no trajiste. Trae primero (o usa «Sincronizar»).");
          e.code = "NEED_PULL";
          throw e;
        }
        const baseTree = h.empty ? await treeOf(client, "") : await treeOf(client, c.base);
        const local = await localState(baseTree);
        const changes = changesOf(baseTree, local);
        if (!changes.length) return nada();

        const marcas = changes.filter(ch => ch.kind === "text" && ch.change !== "deleted" &&
          hasConflicts(local.texts.get(ch.path).content)).map(ch => ch.path);
        if (marcas.length) {
          const e = new Error("Quedan marcas de conflicto (<<<<<<< … >>>>>>>) en: " + marcas.join(", ") + ".");
          e.code = "MARKERS";
          throw e;
        }
        const eol = cfg.get("eol") || {};
        const bytesOf = async ch => {
          if (ch.kind === "text" && local.texts.has(ch.path)) {
            const s = local.texts.get(ch.path).content;
            return new TextEncoder().encode(eol[ch.path] ? toCrlf(s) : s);
          }
          return io.assetBytes(local.assets.get(ch.path).asset);
        };

        /* Repo vacío: la API de Git Data responde 409 hasta que exista
           un commit. El primero se hace con la API de contenidos (un
           archivo), y la vuelta siguiente sube el resto encima. */
        if (h.empty) {
          const first = changes.find(ch => ch.kind === "text" && ch.change !== "deleted") || changes.find(ch => ch.change !== "deleted");
          if (!first) return { nothing: true };
          onStep("Creando el primer commit…");
          const r = await client.putFile(c.repo, toRepoPath(c.dir, first.path), await bytesOf(first), message, c.branch);
          primero = r.commit.sha;
          tx(() => {
            cfg.set("base", primero);
            cfg.set("last", { sha: primero, kind: "push", by: me().name, uid: me().uid, at: Date.now(), message });
          });
          if (first.kind === "bin") tx(() => dirtyMap.delete(first.path));
          continue;
        }

        const entries = [], pushedBins = [];
        let n = 0;
        for (const ch of changes) {
          onStep(`Preparando ${++n}/${changes.length}…`);
          const rp = toRepoPath(c.dir, ch.path);
          const b = baseTree.get(ch.path);
          const mode = b && b.mode === "100755" ? "100755" : "100644";
          if (ch.change === "deleted") { entries.push({ path: rp, mode: (b && b.mode) || "100644", type: "blob", sha: null }); continue; }
          if (ch.kind === "text") {
            const s = local.texts.get(ch.path).content;
            entries.push({ path: rp, mode, type: "blob", content: eol[ch.path] ? toCrlf(s) : s });
          } else {
            const bytes = await bytesOf(ch);
            const sha = await gitBlobSha(bytes);
            pushedBins.push(ch.path);
            if (b && sha === b.sha) continue;                   // re-subido igual: no cambió
            const bl = await client.createBlob(c.repo, bytes);
            entries.push({ path: rp, mode, type: "blob", sha: bl.sha });
          }
        }
        if (!entries.length) { tx(() => pushedBins.forEach(p => dirtyMap.delete(p))); return nada(); }

        onStep("Creando el commit…");
        const tree = await client.createTree(c.repo, baseTree.treeSha, entries);
        const commit = await client.createCommit(c.repo, message, tree.sha, [R]);
        onStep("Subiendo a GitHub…");
        try { await client.updateRef(c.repo, c.branch, commit.sha); }
        catch (e) {
          if (e.status === 422) {
            const err = new Error("Alguien subió a GitHub mientras preparabas el commit. Trae sus cambios y vuelve a subir.");
            err.code = "NEED_PULL";
            throw err;
          }
          throw e;
        }
        tx(() => {
          cfg.set("base", commit.sha);
          cfg.set("last", { sha: commit.sha, kind: "push", by: me().name, uid: me().uid, at: Date.now(), message });
          pushedBins.forEach(p => dirtyMap.delete(p));
        });
        return { commit: commit.sha, count: entries.length + (primero ? 1 : 0) };
      }
      return nada();
    });
  }

  /* Traer y, si no quedó ningún conflicto, subir. */
  async function sync(client, message, opts = {}) {
    const p = await pull(client, opts);
    if (p.cancelled) return { pull: p };
    if (conflictsMap.size) return { pull: p, stopped: true };
    const s = await push(client, message, opts);
    return { pull: p, push: s };
  }

  /* ---------- resolver ---------- */
  async function resolve(client, path, choice) {
    const c = conflictsMap.get(path);
    if (!c) return;
    const done = () => tx(() => conflictsMap.delete(path));
    if (c.kind === "text") {
      const yt = io.yFiles.get(path);
      if (!yt) return done();
      if (choice === "ours" || choice === "theirs") {
        const cur = String(yt);
        let next = cur;
        for (const bl of conflictBlocks(cur).reverse()) next = resolveBlock(next, bl, choice);
        tx(() => applyText(yt, cur, next));
      }
      return done();
    }
    if (choice === "delete") {
      if (io.yFiles.has(path)) tx(() => io.yFiles.delete(path));
      const a = io.assets().find(x => x.name === path && !io.isLinked(x));
      if (a) { await io.deleteAsset(a); await io.refreshAssets(); }
      return done();
    }
    if (c.kind === "binary" && choice === "theirs" && c.rsha) {
      const bytes = await blob(client, c.rsha);
      if (io.yFiles.has(path)) tx(() => io.yFiles.delete(path));
      await putAsset(path, bytes);
      await io.refreshAssets();
      return done();
    }
    return done();                         // «conservar» / «quedarse con lo de ColabTeX»
  }

  /* ---------- vincular ---------- */
  function link({ repo, branch, dir }) {
    const u = me();
    tx(() => {
      cfg.set("repo", repo);
      cfg.set("branch", branch);
      cfg.set("dir", dir || "");
      cfg.set("base", "");
      cfg.set("eol", {});
      cfg.set("skip", {});
      cfg.set("linkedBy", { uid: u.uid, name: u.name, at: Date.now() });
      cfg.delete("last");
      cfg.delete("lock");
      conflictsMap.clear();
      dirtyMap.clear();
    });
    treeCache.clear();
  }
  function unlink() {
    tx(() => {
      for (const k of Array.from(cfg.keys())) cfg.delete(k);
      conflictsMap.clear();
      dirtyMap.clear();
    });
  }
  /* Cambiar de rama conserva la base: el próximo pull mezcla lo que la
     rama nueva cambió respecto de ella con lo de aquí (como
     `git checkout -m`), sin perder lo que no se ha subido. */
  function switchBranch(branch) { tx(() => cfg.set("branch", branch)); }
  async function createBranch(client, name) {
    const c = config();
    let from = c.base;
    if (!from) {
      const h = await client.head(c.repo, c.branch);
      from = h.sha;
    }
    if (!from) throw new Error("La rama actual está vacía: sube algo primero.");
    await client.createRef(c.repo, name, from);
    switchBranch(name);
  }

  function markDirty(path) {
    if (importing || !config() || io.readOnly()) return;
    tx(() => dirtyMap.set(path, true));
  }

  return {
    config, lockInfo, status, localChanges, diffOf, pull, push, sync, resolve, conflicts,
    link, unlink, switchBranch, createBranch, markDirty,
    observe(cb) {
      const f = () => cb();
      cfg.observe(f); conflictsMap.observe(f);
      return () => { cfg.unobserve(f); conflictsMap.unobserve(f); };
    }
  };
}
