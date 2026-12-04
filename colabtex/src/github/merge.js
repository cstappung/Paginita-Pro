"use strict";
/* ============================================================
   ColabTeX ⇄ GitHub — la parte pura (corre en Node, sin navegador)

   - `diffPairs`  : las líneas (o palabras) en común de dos listas (Myers).
   - `merge3`     : mezcla a tres bandas, como `git merge-file`: base,
                    lo nuestro (ColabTeX) y lo de ellos (GitHub).
   - `mergeText`  : la mezcla de un archivo de texto entero, con dos
                    refinamientos sobre git que en LaTeX importan mucho:
                    1. Un párrafo de LaTeX suele ser UNA línea larga, así
                       que dos personas que tocan frases distintas del mismo
                       párrafo chocarían siempre. Antes de declarar un
                       conflicto se reintenta la mezcla palabra a palabra.
                    2. Lo que sigue en conflicto se recorta «a lo zealous»
                       (como git): las líneas que los dos lados tienen
                       iguales salen fuera de las marcas. Es lo que hace que
                       un archivo añadido por los dos lados (sin base) no
                       quede entero entre <<<<<<< y >>>>>>>.
   - `conflictBlocks` / `resolveBlock`: leer y resolver las marcas.
   - `editsBetween`: los cambios mínimos (por líneas) para pasar de un
                    texto a otro. Se aplican al Y.Text de a trozos: nunca
                    se reemplaza el archivo entero, que movería el cursor
                    de todos y se comería lo que otra persona escribe.
   - `gitBlobSha` : el SHA-1 que git le da a un archivo, para saber qué
                    cambió sin descargar nada.
   ============================================================ */

export const MARK_OURS = "<<<<<<<";
export const MARK_SEP = "=======";
export const MARK_THEIRS = ">>>>>>>";

/* ---------------------------------------------------------- Myers */

/* Límite de «distancia» (inserciones + borrados) que se calcula con
   detalle. Más allá, todo el tramo cuenta como cambiado: con archivos de
   texto de un artículo no se llega, y evita colgar la pestaña con un
   .csv de cien mil filas reescrito entero. */
const MAX_D = 4000;

function myers(a, b) {
  const n = a.length, m = b.length;
  if (!n || !m) return [];
  const max = n + m, off = max + 1;
  const v = new Int32Array(2 * max + 3);
  v[off + 1] = 0;
  const trace = [];
  let fin = -1;
  for (let d = 0; d <= max && d <= MAX_D; d++) {
    for (let k = -d; k <= d; k += 2) {
      let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { fin = d; break; }
    }
    trace.push(v.slice(off - d, off + d + 1));   // ventana k = -d..d
    if (fin >= 0) break;
  }
  if (fin < 0) return [];                          // demasiado distinto: sin coincidencias
  const pairs = [];
  let x = n, y = m;
  for (let d = fin; d > 0; d--) {
    const prev = trace[d - 1];                     // índices k + (d-1)
    const k = x - y;
    const pk = (k === -d || (k !== d && prev[k - 1 + d - 1] < prev[k + 1 + d - 1])) ? k + 1 : k - 1;
    const px = prev[pk + d - 1], py = px - pk;
    while (x > px && y > py) { pairs.push([x - 1, y - 1]); x--; y--; }
    x = px; y = py;
  }
  while (x > 0 && y > 0) { pairs.push([x - 1, y - 1]); x--; y--; }
  return pairs.reverse();
}

/* Pares [i, j] con a[i] === b[j], crecientes en los dos índices. */
export function diffPairs(a, b) {
  const n = a.length, m = b.length;
  let pre = 0;
  while (pre < n && pre < m && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < n - pre && suf < m - pre && a[n - 1 - suf] === b[m - 1 - suf]) suf++;
  const mid = myers(a.slice(pre, n - suf), b.slice(pre, m - suf));
  const out = [];
  for (let i = 0; i < pre; i++) out.push([i, i]);
  for (const [i, j] of mid) out.push([i + pre, j + pre]);
  for (let k = 0; k < suf; k++) out.push([n - suf + k, m - suf + k]);
  return out;
}

/* Tramos cambiados: base[oS, oE) pasó a ser x[xS, xE). */
function hunksOf(o, x) {
  const out = [];
  let i = 0, j = 0;
  for (const [pi, pj] of diffPairs(o, x).concat([[o.length, x.length]])) {
    if (pi > i || pj > j) out.push({ oS: i, oE: pi, xS: j, xE: pj });
    i = pi + 1; j = pj + 1;
  }
  return out;
}

const sameArr = (a, b) => a.length === b.length && a.every((t, i) => t === b[i]);

/* ---------------------------------------------------------- diff3 */

/* Devuelve regiones: {ok: tokens} o {conflict: true, o, a, b}.
   Dos cambios chocan si se tocan o se solapan sobre la base (igual que
   git: dos líneas vecinas editadas por lados distintos son conflicto).
   Si los dos lados hicieron exactamente lo mismo, no hay conflicto. */
export function merge3(o, a, b) {
  const all = hunksOf(o, a).map(h => Object.assign(h, { side: "a" }))
    .concat(hunksOf(o, b).map(h => Object.assign(h, { side: "b" })))
    .sort((p, q) => p.oS - q.oS || p.oE - q.oE);
  const regions = [];
  const push = toks => {
    if (!toks.length) return;
    const last = regions[regions.length - 1];
    if (last && last.ok) last.ok = last.ok.concat(toks); else regions.push({ ok: toks.slice() });
  };
  let pos = 0, i = 0;
  while (i < all.length) {
    const g = [all[i]];
    let gS = all[i].oS, gE = all[i].oE;
    i++;
    while (i < all.length && all[i].oS <= gE) { g.push(all[i]); gE = Math.max(gE, all[i].oE); i++; }
    push(o.slice(pos, gS));
    const sideSlice = (side, x) => {
      const hs = g.filter(h => h.side === side);
      if (!hs.length) return o.slice(gS, gE);
      const first = hs[0], last = hs[hs.length - 1];
      return x.slice(first.xS - (first.oS - gS), last.xE + (gE - last.oE));
    };
    const sa = sideSlice("a", a), sb = sideSlice("b", b);
    const sides = new Set(g.map(h => h.side));
    if (sides.size === 1) push(sides.has("a") ? sa : sb);
    else if (sameArr(sa, sb)) push(sa);
    else regions.push({ conflict: true, o: o.slice(gS, gE), a: sa, b: sb });
    pos = gE;
  }
  push(o.slice(pos));
  return regions;
}

/* ---------------------------------------------------------- texto */

export const splitLines = s => (s ? s.match(/[^\n]*\n|[^\n]+$/g) : []) || [];
/* Palabras, espacios y signos sueltos: «\textbf{hola}» → \ textbf { hola } */
export const splitWords = s => (s ? s.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) : []) || [];

const conAlgo = l => /[\p{L}\p{N}]/u.test(l);

/* Recorte «zealous»: dentro de un conflicto, las líneas iguales a los
   dos lados salen fuera. Solo cortan las tiradas con letras o números:
   una línea en blanco común no debe partir un conflicto en tres. */
function zealous(a, b) {
  const pairs = diffPairs(a, b);
  const runs = [];               // tiradas comunes [ai, bi, len]
  for (const [i, j] of pairs) {
    const r = runs[runs.length - 1];
    if (r && r[0] + r[2] === i && r[1] + r[2] === j) r[2]++;
    else runs.push([i, j, 1]);
  }
  const fuertes = runs.filter(([i, , len]) => a.slice(i, i + len).some(conAlgo));
  const out = [];
  let ai = 0, bi = 0;
  for (const [i, j, len] of fuertes) {
    if (i > ai || j > bi) out.push({ conflict: true, a: a.slice(ai, i), b: b.slice(bi, j) });
    out.push({ ok: a.slice(i, i + len) });
    ai = i + len; bi = j + len;
  }
  if (ai < a.length || bi < b.length) out.push({ conflict: true, a: a.slice(ai), b: b.slice(bi) });
  return out;
}

const conSalto = s => (!s || s.endsWith("\n")) ? s : s + "\n";

export function conflictText(ours, theirs, labels) {
  return `${MARK_OURS} ${labels.ours}\n${conSalto(ours)}${MARK_SEP}\n${conSalto(theirs)}${MARK_THEIRS} ${labels.theirs}\n`;
}

/* Mezcla de un archivo de texto. `labels` = {ours, theirs} para las marcas.
   Devuelve {text, conflicts}. */
export function mergeText(base, ours, theirs, labels = { ours: "ColabTeX", theirs: "GitHub" }) {
  if (ours === theirs) return { text: ours, conflicts: 0 };
  if (base === ours) return { text: theirs, conflicts: 0 };
  if (base === theirs) return { text: ours, conflicts: 0 };
  let text = "", conflicts = 0;
  for (const r of merge3(splitLines(base), splitLines(ours), splitLines(theirs))) {
    if (r.ok) { text += r.ok.join(""); continue; }
    // 1) ¿Se arregla palabra a palabra?
    const fino = merge3(splitWords(r.o.join("")), splitWords(r.a.join("")), splitWords(r.b.join("")));
    if (fino.every(x => x.ok)) { text += fino.map(x => x.ok.join("")).join(""); continue; }
    // 2) No: conflicto, pero solo en lo que de verdad difiere
    for (const z of zealous(r.a, r.b)) {
      if (z.ok) { text += z.ok.join(""); continue; }
      conflicts++;
      text += conflictText(z.a.join(""), z.b.join(""), labels);
    }
  }
  return { text, conflicts };
}

/* ---------------------------------------------------------- marcas */

/* Bloques de conflicto de un texto: offsets de cada marca y el contenido
   de cada lado. Un bloque a medio borrar (sin «=======» o sin «>>>>>>>»)
   no cuenta: es que alguien lo está resolviendo a mano. */
export function conflictBlocks(text) {
  const out = [];
  if (!text || text.indexOf(MARK_OURS) < 0) return out;
  const re = /^(<{7}|={7}|>{7})(?=[ \r\n]|$)[^\n]*(\n|$)/gm;
  let cur = null, m;
  while ((m = re.exec(text))) {
    const kind = m[1][0];
    if (kind === "<") cur = { from: m.index, oursFrom: m.index + m[0].length };
    else if (kind === "=" && cur && cur.sep == null) { cur.sep = m.index; cur.theirsFrom = m.index + m[0].length; }
    else if (kind === ">" && cur && cur.sep != null) {
      cur.theirsTo = m.index;
      cur.to = m.index + m[0].length;
      cur.ours = text.slice(cur.oursFrom, cur.sep);
      cur.theirs = text.slice(cur.theirsFrom, cur.theirsTo);
      out.push(cur);
      cur = null;
    }
    if (m[0].length === 0) re.lastIndex++;
  }
  return out;
}

export const hasConflicts = text => conflictBlocks(text).length > 0;

/* choice: "ours" | "theirs" | "both" */
export function resolveBlock(text, block, choice) {
  const keep = choice === "ours" ? block.ours : choice === "theirs" ? block.theirs : block.ours + block.theirs;
  return text.slice(0, block.from) + keep + text.slice(block.to);
}

/* ---------------------------------------------------------- ediciones */

/* Ediciones {from, to, insert} (offsets de `cur`) que convierten `cur` en
   `next`, de la última a la primera: aplicadas en ese orden, los offsets
   de las que faltan no se mueven. Por líneas, y dentro de cada tramo se
   recortan los caracteres iguales de los extremos. */
export function editsBetween(cur, next) {
  if (cur === next) return [];
  const A = splitLines(cur), B = splitLines(next);
  const offA = [0];
  for (const l of A) offA.push(offA[offA.length - 1] + l.length);
  const edits = [];
  for (const h of hunksOf(A, B)) {
    let from = offA[h.oS], to = offA[h.oE];
    let ins = B.slice(h.xS, h.xE).join("");
    const del = cur.slice(from, to);
    let p = 0;
    while (p < del.length && p < ins.length && del[p] === ins[p]) p++;
    let s = 0;
    while (s < del.length - p && s < ins.length - p && del[del.length - 1 - s] === ins[ins.length - 1 - s]) s++;
    from += p; to -= s; ins = ins.slice(p, ins.length - s);
    if (to > from || ins) edits.push({ from, to, insert: ins });
  }
  return edits.reverse();
}

/* Diferencia para mostrar: [{t: " "|"+"|"-", s}] con `ctx` líneas de
   contexto; los tramos iguales largos se resumen en {t: "…", n}. */
export function lineDiff(a, b, ctx = 3) {
  const A = splitLines(a), B = splitLines(b);
  const rows = [];
  let i = 0, j = 0;
  for (const [pi, pj] of diffPairs(A, B).concat([[A.length, B.length]])) {
    while (i < pi) rows.push({ t: "-", s: A[i++] });
    while (j < pj) rows.push({ t: "+", s: B[j++] });
    if (pi < A.length) rows.push({ t: " ", s: A[pi] });
    i = pi + 1; j = pj + 1;
  }
  const out = [];
  const cambio = rows.map(r => r.t !== " ");
  let k = 0;
  while (k < rows.length) {
    if (rows[k].t !== " ") { out.push(rows[k++]); continue; }
    let e = k;
    while (e < rows.length && rows[e].t === " ") e++;
    const antes = k > 0 && cambio[k - 1], despues = e < rows.length;
    const keepHead = antes ? ctx : 0, keepTail = despues ? ctx : 0;
    if (e - k > keepHead + keepTail + 1) {
      for (let q = k; q < k + keepHead; q++) out.push(rows[q]);
      out.push({ t: "…", n: e - k - keepHead - keepTail });
      for (let q = e - keepTail; q < e; q++) out.push(rows[q]);
    } else for (let q = k; q < e; q++) out.push(rows[q]);
    k = e;
  }
  return out;
}

/* ---------------------------------------------------------- git */

const enc = new TextEncoder();
export const utf8 = s => enc.encode(s);

/* SHA-1 de git para un blob: sha1("blob <bytes>\0" + contenido). */
export async function gitBlobSha(bytes) {
  if (typeof bytes === "string") bytes = utf8(bytes);
  const head = utf8(`blob ${bytes.byteLength}\0`);
  const all = new Uint8Array(head.length + bytes.byteLength);
  all.set(head, 0);
  all.set(bytes, head.length);
  const h = await crypto.subtle.digest("SHA-1", all);
  return Array.from(new Uint8Array(h), x => x.toString(16).padStart(2, "0")).join("");
}

/* ¿Texto o binario? Por extensión primero; si no, el contenido manda:
   UTF-8 válido y sin bytes nulos es texto. Los archivos de texto van al
   documento Yjs (se editan juntos); los binarios a Storage. */
const BINARIOS = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "tif", "tiff", "pdf", "eps", "ps",
  "ttf", "otf", "woff", "woff2", "pfb", "zip", "gz", "tgz", "xz", "7z", "rar", "mp3", "wav", "ogg",
  "mp4", "mov", "webm", "ico", "psd", "docx", "xlsx", "pptx", "odt", "jar", "exe", "dll", "so", "class", "pyc", "mat", "npy", "h5"]);
const TEXTO_MAX = 2 * 1024 * 1024;   // más que esto en Yjs pesa en cada apertura del proyecto

export const extOf = p => { const b = p.split("/").pop(); const i = b.lastIndexOf("."); return i > 0 ? b.slice(i + 1).toLowerCase() : ""; };

export function decodeText(path, bytes) {
  if (BINARIOS.has(extOf(path)) || bytes.byteLength > TEXTO_MAX) return null;
  if (bytes.indexOf(0) >= 0) return null;
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch (e) { return null; }
}

/* CRLF: CodeMirror (y por tanto el Y.Text) trabaja con «\n». Un archivo
   del repo con «\r\n» se trae normalizado y se recuerda, para devolverlo
   igual al subir: si no, cada push lo reescribiría entero. */
export const hasCrlf = s => /\r\n/.test(s);
export const toLf = s => s.replace(/\r\n/g, "\n");
export const toCrlf = s => s.replace(/\r?\n/g, "\r\n");

/* Una ruta dentro del repo ↔ dentro del proyecto, con carpeta opcional. */
export const normDir = d => String(d || "").trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "").replace(/\/{2,}/g, "/");
export const toRepoPath = (dir, p) => dir ? dir + "/" + p : p;
export const fromRepoPath = (dir, p) => !dir ? p : (p.startsWith(dir + "/") ? p.slice(dir.length + 1) : null);

/* Nombre de repo y de rama válidos (lo que se escribe a mano). */
export const validRepo = s => /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(String(s || "")) && !/\.\.|\/\.git$/i.test(s);
export const validBranch = s => {
  s = String(s || "");
  return !!s && s.length <= 200 && !/(^[/.-])|([/.]$)|\.\.|\/\/|@\{|[\x00-\x20~^:?*[\\\x7f]|\.lock(\/|$)/.test(s);
};
