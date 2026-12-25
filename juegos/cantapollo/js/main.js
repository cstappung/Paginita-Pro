/* ¡Canta, Pollo! — la pantalla.

   Recibe el estado del motor por una conexión (`mesa.js` contra bots, `red.js`
   en una sala) y hace dos cosas con él:

   - **El teatro**: cada `hecho` nuevo se le pasa a `T.toca` y se anima. Los que
     ya se vencieron (llegué tarde, volví de otra pestaña) no se repiten; solo
     dejan su marca en el pollo.
   - **Los papeles**: la carpeta, el cinturón y los avisos se pintan desde
     `vis`, que es el estado que ya se contó. Mientras una escena corre, `vis`
     se queda en el anterior: así la carpeta no cuenta el final antes que el
     teatro.

   Todo lo que escribió una persona (los nombres) va con translate="no". */
import { crearEscena } from "./escena.js";
import { crearTeatro } from "./teatro.js";
import { MARCAS } from "./gags.js";

const M = globalThis.CantaPolloMotor, Son = globalThis.CantaPolloSonido, Cara = globalThis.CantaPolloCara;
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const app = $("#app"), escena = $("#escena"), carpeta = $("#carpeta"), centro = $("#centro"), cinturon = $("#cinturon"), tapa = $("#tapa"), hoja = $("#hoja"), estado = $("#estado"), letreros = $("#letreros"), salpicas = $("#salpicas"), nivel = $("#nivel");
const COLORES = ["#3f8cff", "#ff5d73", "#37b77a", "#ffb02e"];
const CATS = [["¿Qué robó?", "Qué"], ["¿Dónde está?", "Dónde"], ["¿Quién ayudó?", "Quién"]];
const NERVIO = [["😎", "Ni pestañeó"], ["😅", "Tragó saliva"], ["🥵", "Le sudaba la cresta"], ["💀", "Se le notó todo"]];
const GESTOS = ["🤣", "😡", "😏", "😍", "🤢", "😭", "😱", "🗿"];
const pantallaChica = () => Math.min(innerWidth, innerHeight) < 560;

/* ---------- tema: el de la página que me contiene, o el guardado ---------- */
(function tema() {
  const pon = v => { if (v) document.documentElement.dataset.tema = "oscuro"; else delete document.documentElement.dataset.tema; };
  try {
    const r = parent !== window && parent.document.documentElement;
    if (r) { const lee = () => pon(r.dataset.tema === "oscuro"); lee(); new MutationObserver(lee).observe(r, { attributes: true, attributeFilter: ["data-tema"] }); return; }
  } catch (_) { /* la página de afuera es de otro origen */ }
  let t = ""; try { t = localStorage.getItem("jg.tema") || ""; } catch (_) { /* sin almacenamiento */ }
  pon(t === "oscuro" || (t !== "claro" && matchMedia("(prefers-color-scheme: dark)").matches));
})();

/* ---------- el escenario ---------- */
let E, T, cx = null, est = null, vis = null, visto = 0, montada = -1, dpr = 1, lentos = 0;
const globos = [];
function monta3D() {
  E = crearEscena($("#lienzo"), { liviano: pantallaChica() || navigator.hardwareConcurrency <= 4 });
  T = crearTeatro(E, { suena: (n, o) => Son.suena(n, o), letrero: ponLetrero, burbuja: ponGlobo, salpica: ponMancha });
  T.alEmpezar = h => {
    if (h.tipo === "intro") preparaRonda();
    if (h.tipo === "pregunta" && est.R) ponGlobo(T.det(h.u), M.CASOS[casoDe(h)].cat[h.c].preguntas[h.q], 3.4);
    if (h.tipo === "responde" && h.v !== "l") setTimeout(() => ponGlobo(T.P, h.v === "s" ? "¡SÍ!" : "¡NO!", 2.6, "fuerte"), 60);
    if (h.tipo === "responde" && h.v === "l") setTimeout(() => ponGlobo(T.P, LOCURAS[(h.n * 7) % LOCURAS.length], 2.8), 300);
    Son.tension(["acusa", "chamullo"].includes(h.tipo) ? 1 : est && est.R ? est.R.turno / est.R.max * .6 : 0);
    pinta();
  };
  T.alTerminar = () => { if (est && T.libre()) alcanza(); };
  dpr = Math.min(devicePixelRatio || 1, pantallaChica() ? 1.6 : 1.75);
  mide(); new ResizeObserver(mide).observe(escena);
}
const LOCURAS = ["¿Y usted se peina con el pan, jefe?", "Yo soy una tetera. Pshhh.", "¿Pregunta? Marraqueta.", "El lunes es redondo.", "Agú.", "Me llamo Wena Naty.", "¿Esto es la fila del banco?"];
const casoDe = h => { const R = est.R && est.R.r === h.r ? est.R : est.rondas.find(x => x.r === h.r); return R ? R.caso : 0; };
function mide() { const r = escena.getBoundingClientRect(); if (r.width > 4 && r.height > 4) { E.mide(r.width, r.height, dpr); E.pinta(); } }

let antes = 0, prisa = 1;   // prisa: solo la mueven las pruebas de pantalla
function cuadro(t) {
  requestAnimationFrame(cuadro);
  const dt = Math.min(.25, (t - antes) / 1000 || .016) * prisa; antes = t;
  for (let r = dt; r > .001; r -= .05) T.paso(Math.min(r, .05));
  E.pinta(); sigueGlobos(); if (juegoCara) pasoCara(dt);
  /* Si la máquina no da, se baja la resolución antes que los cuadros. */
  lentos = dt > .034 * prisa ? lentos + 1 : Math.max(0, lentos - .5);
  if (lentos > 45 && dpr > .8) { dpr = Math.max(.75, dpr - .3); lentos = 0; mide(); }
}

/* ---------- lo que se escribe encima ---------- */
function ponLetrero(s, p, o = {}) {
  if (!p) return; const q = E.aPantalla(p), el = document.createElement("div"), d = o.dura || (o.chico ? .95 : 1.15);
  el.className = "letrero" + (o.grande ? " grande" : "") + (o.chico ? " chico" : "") + (o.verde ? " verde" : ""); el.textContent = s;
  el.style.cssText = `left:${acota(q.x, .16, .84) * 100}%;top:${acota(q.y, o.grande ? .2 : .13, .78) * 100}%;--d:${d}s;--g:${(Math.random() * 12 - 7).toFixed(1)}deg`;
  letreros.append(el);
  const W = escena.clientWidth; if (el.offsetWidth > W - 16) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * (W - 16) / el.offsetWidth + "px";
  const w = el.offsetWidth / 2, x = acota(q.x, .16, .84) * W; if (w * 2 < W) el.style.left = acota(x, w + 8, W - w - 8) + "px"; else el.style.left = "50%";
  /* Uno grande encima de otro no se lee ninguno: el que llega saca al que estaba. */
  if (!o.chico) { const r = el.getBoundingClientRect(); for (const v of letreros.querySelectorAll(".letrero:not(.chico)")) { const q = v.getBoundingClientRect(); if (v !== el && Math.abs(q.top + q.height / 2 - r.top - r.height / 2) < (q.height + r.height) / 2 && Math.abs(q.left + q.width / 2 - r.left - r.width / 2) < (q.width + r.width) / 2) v.remove(); } }
  setTimeout(() => el.remove(), d * 1000 + 50); while (letreros.querySelectorAll(".letrero").length > 7) letreros.querySelector(".letrero").remove();
}
const acota = (x, a, b) => Math.max(a, Math.min(b, x));
function ponGlobo(c, texto, d = 1.8, clase = "") {
  if (!c) return; for (const g of globos.filter(g => g.c === c)) quitaGlobo(g);
  const el = document.createElement("div"); el.className = "globo " + clase; el.textContent = texto; letreros.append(el);
  const g = { c, el, hasta: performance.now() + d * 1000, w: el.offsetWidth, h: el.offsetHeight }; globos.push(g); sigueGlobos();
}
function quitaGlobo(g) { g.el.remove(); globos.splice(globos.indexOf(g), 1); }
function sigueGlobos() {
  const W = escena.clientWidth, H = escena.clientHeight, t = performance.now(), arriba = pantallaChica() ? 44 : 58;
  for (const g of globos.slice()) {
    const o = g.c.raiz || g.c;   // un actor, o un objeto suelto que habla (el pollito, el pianista)
    if (t > g.hasta || !o.parent) { quitaGlobo(g); continue; }
    const q = E.aPantalla(g.c.punto ? g.c.punto("cabeza", 0, .95, .1) : o.localToWorld(o.position.clone().set(0, .4, 0))), x = q.x * W, px = acota(x, g.w / 2 + 8, W - g.w / 2 - 8), py = acota(q.y * H - g.h - 14, arriba, H - g.h - 130);
    g.el.style.transform = `translate(${(px - g.w / 2).toFixed(1)}px,${py.toFixed(1)}px)`; g.el.style.setProperty("--cx", acota(x - px, -g.w / 2 + 24, g.w / 2 - 24).toFixed(0) + "px");
  }
}
const TINTES = { crema: ["#fffaf0", "#f7ead2"], mayo: ["#fffbe0", "#fff3c0"], palta: ["#9ccf4a", "#83b83a", "#e33b2e", "#fffbe8"], agua: ["#8fdcff", "#bdeaff"] };
function ponMancha(q, n) {
  if (q === "gas") { const g = document.createElement("div"); g.className = "gas"; salpicas.append(g); setTimeout(() => g.remove(), 2900); return; }
  for (let i = 0; i < n; i++) { const el = document.createElement("div"), s = 5 + Math.random() * 12, c = TINTES[q] || TINTES.crema; el.className = "mancha " + q; el.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 80}%;width:${s}vmin;height:${s * (.8 + Math.random() * .4)}vmin;background:${c[i % c.length]};--d:${(1.7 + Math.random() * 1.3).toFixed(2)}s;animation-delay:${(Math.random() * .12).toFixed(2)}s`; salpicas.append(el); setTimeout(() => el.remove(), 3300); }
}

/* ---------- el estado que llega ---------- */
const jug = u => cx.jugadores.find(j => j.uid === u) || { nombre: "alguien" };
const nombre = u => u === cx.yo && !cx.mirando ? "Tú" : jug(u).nombre;
const color = u => COLORES[Math.max(0, cx.jugadores.findIndex(j => j.uid === u)) % COLORES.length];
function preparaRonda() {
  const R = est.R; if (!R) return; montada = R.r;
  T.limpia(); T.pollo = R.pollo; T.elenco(R.dets.map(u => ({ uid: u, color: color(u), i: Math.max(0, cx.jugadores.findIndex(j => j.uid === u)) })));
  sel = { c: 0, q: -1, acusa: false, trio: [-1, -1, -1] }; tapa.hidden = true; quitaCrema();
}
function llega(e) {
  const primera = !est; est = e; enviando = 0;
  if (primera || (est.R && montada < 0)) { if (est.R) preparaRonda(); }
  const ya = cx.ahora();
  for (const h of est.hechos.slice(visto)) {
    const tarde = ya > h.ini + h.ms * .45 + 700;
    if (tarde || (est.R && h.r !== est.R.r && h.tipo !== "intro")) { if (est.R && h.r === est.R.r && T.P) (MARCAS[h.g || h.tipo] || []).forEach(q => T.danio(q)); if (h.tipo === "intro" && est.R && montada !== est.R.r) preparaRonda(); continue; }
    T.toca(h, cx.yo);
    if (h.tipo === "charchazo" && juegoCara && est.R && est.R.pollo === cx.yo) { juegoCara.golpe(); nivel.animate([{ transform: "translateX(-14px)" }, { transform: "translateX(12px)" }, { transform: "none" }], 180); }
  }
  visto = est.hechos.length;
  if (T.libre()) alcanza(); else pinta();
}
function alcanza() {
  const firma = e => e ? e.etapa + (e.R ? e.R.r + ":" + e.R.turno : "") : "", antes = firma(vis); vis = est; const R = vis.R;
  if (R && montada !== R.r) preparaRonda();
  T.etapa = vis.etapa; T.turno = vis.turno; T.ablande = R ? R.ablande : 0; T.m = R && R.ult && vis.etapa === "duda" ? R.ult.m : 0;
  if (firma(vis) !== antes) cambioEtapa();
  if (vis.fase === "fin") termina(); else pinta();
}
function cambioEtapa() {
  const R = vis.R; if (!R) return;
  if (vis.turno === cx.yo && !cx.mirando && ["pregunta", "respuesta", "duda"].includes(vis.etapa)) Son.suena("turno");
  sel.q = -1;
  if (vis.etapa === "pregunta" && R.turno >= R.max && vis.turno === cx.yo) sel.acusa = true;
  if (vis.etapa === "respuesta") { if (R.pollo === cx.yo && !cx.mirando && R.ef.crema) ponCrema(); } else { quitaCrema(); cierraCara(); }
  if (vis.etapa === "respuesta" && R.preg) sel.c = R.preg.c;
}

/* ---------- jugadas ---------- */
let enviando = 0, sel = { c: 0, q: -1, acusa: false, trio: [-1, -1, -1] };
function manda(j) { if (cx.mirando || !est.R) return; enviando = performance.now(); cx.jugar(Object.assign({ r: est.R.r }, j)); setTimeout(pinta, 30); setTimeout(pinta, 2600); }
const espera = () => enviando && performance.now() - enviando < 2500;
const mia = () => !cx.mirando && vis && vis.turno === cx.yo;
const soyPollo = () => !cx.mirando && vis && vis.R && vis.R.pollo === cx.yo;
const soyDet = () => !cx.mirando && vis && vis.R && vis.R.dets.includes(cx.yo) && !vis.fuera[cx.yo];
const libre = () => T.libre() && vis === est && !espera();

/* ---------- pintar ---------- */
const firmas = new Map();
function pon(el, html) { if (firmas.get(el) === html) return false; firmas.set(el, html); el.innerHTML = html; return true; }
const foto = (f, clase = "", at = "") => `<${at ? "button type=button " + at : "div"} class="foto ${clase}"><i>${f.i}</i><b>${esc(f.n)}</b></${at ? "button" : "div"}>`;

function pinta() {
  if (!cx || !vis) return;
  const R = vis.R, jugando = vis.fase !== "fin" && R && !["arranque", "intro"].includes(vis.etapa);
  const hayCarpeta = !!(R && (jugando || vis.etapa === "intro"));
  if (app.classList.toggle("con-carpeta", hayCarpeta) !== !carpeta.hidden) { carpeta.hidden = !hayCarpeta; }
  pon($("#fichas"), cx.jugadores.map(j => `<div class="jug ${j.uid === cx.yo && !cx.mirando ? "yo" : ""} ${vis.turno === j.uid ? "turno" : ""} ${vis.fuera[j.uid] ? "fuera" : ""}" style="--c:${color(j.uid)}"><i>${R && R.pollo === j.uid ? "🐔" : "🕵️"}</i><b translate="no">${esc(nombre(j.uid))}</b><span>${vis.puntos[j.uid] || 0}</span></div>`).join(""));
  $("#medidores").hidden = !jugando;
  if (R) for (const [n, v] of [["ablande", R.ablande], ["abogado", R.abogado]]) { const m = $(".medidor." + n); m.querySelector("u").style.width = Math.min(100, v) + "%"; m.classList.toggle("lleno", v >= 80); }
  pintaEstado(jugando); pintaCarpeta(); pintaCentro(jugando); pintaCinturon(jugando); pintaCierre();
}

function pintaEstado(jugando) {
  let s = "", mio = false; const R = vis.R, corre = !T.libre();
  if (jugando && !corre && !juegoCara) {
    const q = `<b translate="no">${esc(nombre(vis.turno))}</b>`;
    if (vis.etapa === "pregunta") { mio = mia(); s = mio ? (R.turno >= R.max ? "¡Se acabaron las preguntas! Acusa ahora o el pollo se va." : sel.acusa ? "Elige una foto de cada hoja y acusa." : "Te toca: pégale si quieres y hazle una pregunta.") : R.turno >= R.max ? q + " va a hacer la última acusación" : soyDet() ? q + " está por preguntar. Tú ablándalo." : q + " está pensando qué preguntarte…"; if (!mio && !soyDet() && !soyPollo()) s = q + " está por preguntar"; if (R.veto === R.turno) s += " 🚫 Este turno no se puede pegar."; }
    else if (vis.etapa === "respuesta") { mio = mia(); s = mio ? "¡Contesta! ¿Verdad o chamullo?" : "El pollo está inventando algo… ¡desconcéntralo a charchazos!"; if (!mio && !soyDet()) s = "El pollo está pensando qué decir…"; }
    else if (vis.etapa === "duda") { mio = mia(); const n = NERVIO[R.ult.m || 0]; s = `Dijo que <b>${R.ult.v ? "SÍ" : "NO"}</b>. ${n[0]} ${n[1]}. ` + (mio ? "¿Le crees?" : "¿Le creerá " + q + "?"); }
    else if (["verifica", "suelta", "veredicto"].includes(vis.etapa)) s = "Revisando la cinta…";
  }
  estado.hidden = !s; estado.classList.toggle("mio", mio); pon(estado, s);
}

function categoria(c, R) {
  const caso = M.CASOS[R.caso], cat = caso.cat[c], pos = M.posibles(R.caso, c, R.resp), seg = M.seguras(R.caso, c, R.resp);
  return { caso, cat, pos, seg };
}
function pintaCarpeta() {
  const R = vis.R; if (!R || carpeta.hidden) return;
  const caso = M.CASOS[R.caso], yoPollo = soyPollo(), sec = yoPollo && cx.sec ? M.secretoDe(cx.sec, R.r) : null, puedo = mia() && vis.etapa === "pregunta" && libre();
  const c = sel.c, { cat, pos, seg } = categoria(c, R), q = sel.q >= 0 ? sel.q : -1, preguntable = puedo && !sel.acusa && R.turno < R.max;
  let h = `<div class="car-cab"><h2>${caso.i} ${esc(caso.n)}</h2><p>${esc(caso.cuento)}</p></div>`;
  h += `<div class="lengüetas" role="tablist">` + CATS.map(([l], i) => { const k = M.posibles(R.caso, i, R.resp).length; return `<button type="button" class="lengua ${i === c ? "on" : ""}" role="tab" aria-selected="${i === c}" data-cat="${i}">${l}<small>${sel.acusa && sel.trio[i] >= 0 ? "✔ elegida" : k === 1 ? "queda 1" : "quedan " + (k || "?")}</small></button>`; }).join("") + `</div><div class="car-hoja">`;
  if (yoPollo) {
    if (vis.etapa === "respuesta" && !juegoCara && T.libre()) {
      const P = R.preg, real = M.vale(R.caso, P.c, sec[P.c], P.q), f = caso.cat[P.c].fichas[sec[P.c]], dis = espera() ? "disabled" : "";
      h += `<div class="careo"><p>${esc(caso.cat[P.c].preguntas[P.q])}</p><div class="ops">` +
        `<button type="button" class="grande verde" data-resp="${real ? "s" : "n"}" ${dis}>«${real ? "SÍ" : "NO"}»<small>La verdad: ${f.i} ${esc(f.n)}</small></button>` +
        (R.ef.verdad ? `<button type="button" class="grande rojo" disabled>🩴 Con la chancla no se miente<small>Tu mamá te está mirando</small></button>` : `<button type="button" class="grande rojo" data-resp="${real ? "n" : "s"}" ${dis}>«${real ? "NO" : "SÍ"}»<small>Chamullar: cuesta más aguantar la cara</small></button>`) +
        `<button type="button" class="grande lila" data-resp="l" ${R.locos > 0 && !R.ef.cuerdo && !espera() ? "" : "disabled"}>🤪 Hacerse el loco<small>${R.ef.cuerdo ? "Con cosquillas no te sale" : "Te quedan " + R.locos}</small></button></div></div>`;
    }
    h += `<div class="secreto"><h3>🤫 Esto no lo sabe nadie más</h3><div class="trio">${sec.map((v, i) => foto(caso.cat[i].fichas[v])).join("")}</div></div>`;
  }
  h += `<div class="fotos">` + cat.fichas.map((f, i) => { const cl = !seg.includes(i) ? "no" : !pos.includes(i) && pos.length ? "duda" : ""; const si = q >= 0 && !sel.acusa && M.vale(R.caso, c, i, q) ? "si" : ""; return foto(f, `${cl} ${si} ${sel.acusa && sel.trio[c] === i ? "elegida" : ""}`, soyDet() ? `data-foto="${i}"` : ""); }).join("") + `</div>`;
  h += `<div class="preguntas">` + cat.preguntas.map((p, i) => {
    const x = R.resp[c][i];
    if (x) return `<button type="button" class="preg ${q === i ? "sel" : ""}" data-ver="${i}"><span>${esc(p)}</span><b class="sello ${x.v ? "s" : "n"}">${x.v ? "SÍ" : "NO"}<em title="${x.firme ? "Seguro" : NERVIO[x.m || 0][1]}">${x.firme ? "🔒" : NERVIO[x.m || 0][0]}</em></b></button>`;
    return `<button type="button" class="preg ${q === i ? "sel" : ""}" data-preg="${i}"><span>${esc(p)}</span>${q === i && preguntable ? `<b class="va">¡Dale!</b>` : ""}</button>`;
  }).join("") + `</div><p class="leyenda">${q >= 0 ? "En verde, las fotos con las que la respuesta sería SÍ." : "🔒 es seguro. La carita es cuánto se le notó: puede ser chamullo."}</p></div>`;
  if (soyDet() && !["cierre", "intro"].includes(vis.etapa)) {
    const listo = sel.trio.every(x => x >= 0), rep = listo && R.fallos.some(f => f.x.every((v, i) => v === sel.trio[i]));
    h += `<div class="car-pie">`;
    if (sel.acusa) h += `<div class="trio">${sel.trio.map((v, i) => v >= 0 ? foto(caso.cat[i].fichas[v], "", `data-cat="${i}"`) : `<button type="button" class="hueco" data-cat="${i}">${CATS[i][0]}</button>`).join("")}</div>`;
    h += sel.acusa ? `<button type="button" class="grande rojo" data-acusa ${puedo && listo && !rep ? "" : "disabled"}>${rep ? "Eso ya lo dijiste y no era" : mia() || vis.etapa !== "pregunta" ? "☝️ ¡YO TE ACUSO!" : "Espera tu turno"}</button>${R.turno < R.max || !mia() ? `<button type="button" class="op" data-modo>Volver a preguntar</button>` : ""}`
      : `<button type="button" class="grande" data-modo>☝️ Ya sé quién fue<small>Te ${R.intentos === 1 ? "queda 1 acusación" : "quedan " + R.intentos + " acusaciones"} · pregunta ${Math.min(R.turno + 1, R.max)} de ${R.max}</small></button>`;
    h += `</div>`;
  }
  const s = carpeta.querySelector(".car-hoja"), y = s ? s.scrollTop : 0, k = carpeta.dataset.c;
  if (pon(carpeta, h)) { const n = carpeta.querySelector(".car-hoja"); if (n && k === String(c) && !(yoPollo && vis.etapa === "respuesta")) n.scrollTop = y; carpeta.dataset.c = c; if (crema) carpeta.append(crema); }
  carpeta.classList.toggle("mareo", yoPollo && !!R.ef.mareo);
}
carpeta.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset, R = vis.R; if (!R) return;
  const c = sel.c, puedo = mia() && vis.etapa === "pregunta" && libre();
  if (d.cat !== undefined) { sel.c = +d.cat; sel.q = -1; Son.suena("carta"); }
  else if (d.modo !== undefined) { sel.acusa = !sel.acusa; sel.q = -1; Son.suena("clic"); if (sel.acusa) sel.trio = sel.trio.map((v, i) => { const p = M.posibles(R.caso, i, R.resp); return p.length === 1 ? p[0] : v; }); }
  else if (d.foto !== undefined) { if (sel.acusa) { sel.trio[c] = +d.foto; Son.suena("clic"); const f = sel.trio.findIndex(x => x < 0); if (f >= 0) sel.c = f; } }
  else if (d.ver !== undefined) sel.q = sel.q === +d.ver ? -1 : +d.ver;
  else if (d.preg !== undefined) { if (sel.q === +d.preg && puedo && !sel.acusa && R.turno < R.max) { Son.suena("clic"); manda({ t: "pregunta", c, q: sel.q }); sel.q = -1; } else { sel.q = +d.preg; Son.suena("carta"); } }
  else if (d.acusa !== undefined && puedo) { manda({ t: "acusa", a: sel.trio[0], b: sel.trio[1], c: sel.trio[2] }); sel.acusa = false; }
  else if (d.resp) responde(d.resp);
  pinta();
});

function pintaCentro(jugando) {
  let h = ""; const R = vis.R;
  if (jugando && vis.etapa === "duda" && mia() && T.libre()) {
    const dis = espera() ? "disabled" : "";
    h = `<button type="button" class="grande verde" data-t="cree" ${dis}>🤝 Le creo<small>y pasa el turno</small></button><button type="button" class="grande rojo" data-t="chamullo" ${dis}>📢 ¡CHAMULLO!<small>${R.chamullos === 1 ? "queda 1 grito" : "quedan " + R.chamullos + " gritos"}</small></button>`;
  }
  pon(centro, h);
}
centro.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b && !b.disabled) { Son.suena("clic"); manda({ t: b.dataset.t }); } });

/* ---------- el cinturón: lo que se le puede hacer (o lo que puede hacer él) ---------- */
function pintaCinturon(jugando) {
  const R = vis.R; let h = ""; const on = jugando && ["pregunta", "respuesta"].includes(vis.etapa) && T.libre() && !juegoCara;
  if (jugando && vis.etapa !== "cierre" && !cx.mirando && !vis.fuera[cx.yo]) {
    if (soyDet()) {
      const q = M.CHARCHAZOS - (est.R && est.R.ch[cx.yo] || 0), veto = R.veto === R.turno, cabe = on && !veto;
      h += `<button type="button" class="golpe char ${cabe && q ? "reclama" : ""}" data-char ${cabe && q > 0 ? "" : "disabled"}><kbd>0</kbd><i>🖐️</i><b>Charchazo</b>${q > 0 ? `<span class="n">${q}</span>` : ""}</button>`;
      (R.manos[cx.yo] || []).forEach((g, i) => { const G = M.GOLPES[g], u = R.usados[g]; h += `<button type="button" class="golpe ${u ? "usado" : ""}" data-golpe="${g}" ${!u && cabe && vis.etapa === "pregunta" && !espera() ? "" : "disabled"}><kbd>${i + 1}</kbd><i>${G.i}</i><b>${G.n}</b></button>`; });
    } else if (soyPollo()) for (const g in M.MANAS) { const G = M.MANAS[g]; h += `<button type="button" class="golpe mana ${R.manas[g] ? "" : "usado"}" data-mana="${g}" ${R.manas[g] && on && !espera() ? "" : "disabled"}><i>${G.i}</i><b>${G.n}</b></button>`; }
    h += `<button type="button" class="golpe cara" data-gestos><i>😜</i><b>Morisquetas</b></button>`;
  }
  cinturon.hidden = !h; pon(cinturon, h); if (!h) cierraGestos();
}
cinturon.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset; quitaPista();
  if (d.char !== undefined) { cx.jugar({ t: "charchazo", r: est.R.r }); }
  else if (d.golpe) { manda({ t: "golpe", g: d.golpe }); }
  else if (d.mana) manda({ t: "mana", g: d.mana });
  else if (d.gestos !== undefined) { if ($(".gestos")) return cierraGestos(); const p = document.createElement("div"); p.className = "gestos"; p.innerHTML = GESTOS.map((g, i) => `<button type="button" data-g="${i}">${g}</button>`).join(""); escena.append(p); p.addEventListener("click", ev => { const x = ev.target.closest("[data-g]"); if (x) { cx.jugar({ t: "gesto", r: est.R.r, g: +x.dataset.g }); cierraGestos(); } }); }
});
function cierraGestos() { const g = $(".gestos"); if (g) g.remove(); }
function quitaPista() { const p = $("#pista-golpe"); if (p) p.remove(); }
const cuentaGolpe = e => { const b = e.target.closest && e.target.closest("[data-golpe],[data-mana],[data-char]"); quitaPista(); if (!b) return; const G = b.dataset.golpe ? M.GOLPES[b.dataset.golpe] : b.dataset.mana ? M.MANAS[b.dataset.mana] : { n: "Charchazo", d: "Rápido y gratis: tres por turno, también mientras contesta." }; const p = document.createElement("div"); p.id = "pista-golpe"; p.innerHTML = `<b>${G.n}.</b> ${G.d}${G.a ? ` <span>🥵 +${G.a}${G.l ? ` · 🕊️ ${G.l > 0 ? "+" : ""}${G.l}` : ""}</span>` : ""}`; escena.append(p); };
cinturon.addEventListener("pointerover", e => { if (e.pointerType === "mouse") cuentaGolpe(e); }); cinturon.addEventListener("pointerleave", quitaPista); cinturon.addEventListener("focusin", cuentaGolpe); cinturon.addEventListener("focusout", quitaPista);
let apreta = 0; cinturon.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { clearTimeout(apreta); apreta = setTimeout(() => cuentaGolpe(e), 350); } }); addEventListener("pointerup", () => { clearTimeout(apreta); setTimeout(() => { if (!matchMedia("(hover:hover)").matches) quitaPista(); }, 1600); });

addEventListener("keydown", e => {
  if (e.target.matches && e.target.matches("input") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") { hoja.hidden = true; cierraGestos(); return; }
  if (juegoCara || !vis) return;
  if (/^[0-9]$/.test(e.key)) { const b = e.key === "0" ? $("[data-char]") : [...cinturon.querySelectorAll("[data-golpe],[data-mana]")][+e.key - 1]; if (b && !b.disabled) b.click(); }
});

/* ---------- crema en la pantalla ---------- */
let crema = null;
function ponCrema() {
  quitaCrema(); crema = document.createElement("div"); crema.id = "crema"; const n = 13; let h = "";
  for (let i = 0; i < n; i++) h += `<i style="left:${8 + (i % 4) * 28 + Math.random() * 8}%;top:${10 + Math.floor(i / 4) * 25 + Math.random() * 9}%;width:${40 + Math.random() * 16}%;height:${23 + Math.random() * 9}%"></i>`;
  crema.innerHTML = h + "<p>¡Límpiate la crema!<br>Frota aquí</p>"; carpeta.append(crema);
  const c = crema, saca = e => { if (e.type === "pointermove" && e.pointerType !== "mouse" && !e.buttons) return; const x = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.parentNode === c && q.tagName === "I" && !q.classList.contains("fuera")); if (x) { x.classList.add("fuera"); Son.suena("lame"); } if (!c.querySelector("i:not(.fuera)")) { if (crema === c) crema = null; c.remove(); } };
  c.addEventListener("pointerdown", saca); c.addEventListener("pointermove", saca); setTimeout(() => { if (crema === c) quitaCrema(); }, 11000);
}
function quitaCrema() { if (crema) { crema.remove(); crema = null; } }

/* ---------- cara de palo ---------- */
let juegoCara = null, inclina = 0, teclas = { i: 0, d: 0 }, queDije = "", punta = null, ultimoTic = 0;
function responde(v) {
  const R = vis.R; if (vis.etapa !== "respuesta" || !soyPollo() || juegoCara || espera()) return;
  Son.suena("clic"); if (v === "l") { manda({ t: "resp", v: "l", m: 1 }); return; }
  const real = M.vale(R.caso, R.preg.c, M.secretoDe(cx.sec, R.r)[R.preg.c], R.preg.q); queDije = v; inclina = 0; punta = null; teclas = { i: 0, d: 0 };
  juegoCara = Cara.crear({ miente: (v === "s") !== real, pulso: R.ef.pulso, mareo: R.ef.mareo, ablande: R.ablande, charchazos: Object.values(est.R.ch).reduce((a, b) => a + b, 0) });
  nivel.innerHTML = `<h3>¡CARA DE PALO!</h3><p>Mueve el dedo o el mouse (o usa ← →) y deja la burbuja al medio.</p><div class="tubo"><div class="zona" style="width:${juegoCara.zona * 100}%"></div><div class="burbuja"></div></div><div class="cuenta"><u></u></div>`; nivel.hidden = false; E.plano("cara", 3); pinta();
}
function pasoCara(dt) {
  const c = juegoCara, k = teclas.d - teclas.i; if (k) inclina += (k - inclina) * Math.min(1, dt * 12); else if (punta !== null) inclina = punta; else inclina *= Math.exp(-dt * 8);
  c.paso(dt, inclina); const t = nivel.querySelector(".tubo"), b = t.querySelector(".burbuja"), mal = Math.abs(c.b) > c.zona;
  b.style.left = 50 + c.b * 44 + "%"; t.classList.toggle("mal", mal); t.style.transform = `rotate(${(inclina * 3).toFixed(2)}deg)`; nivel.querySelector(".cuenta u").style.width = acota(c.t / Cara.DURA, 0, 1) * 100 + "%";
  T.P.temblor = mal ? .8 : .12; if (mal && performance.now() - ultimoTic > 160) { ultimoTic = performance.now(); Son.suena("aguja"); }
  const urge = cx.ahora() > est.plazo - 700;
  if (c.fin || urge || est.etapa !== "respuesta") { const m = c.m; cierraCara(); if (est.etapa === "respuesta") manda({ t: "resp", v: queDije, m }); }
}
function cierraCara() { if (!juegoCara) return; juegoCara = null; nivel.hidden = true; nivel.innerHTML = ""; T.P.temblor = 0; if (T.libre()) E.plano("base", 3); }
const apunta = e => { const r = nivel.getBoundingClientRect(); punta = acota((e.clientX - (r.left + r.width / 2)) / Math.min(300, r.width * .42), -1, 1); };
nivel.addEventListener("pointerdown", e => { try { nivel.setPointerCapture(e.pointerId); } catch (_) { /* da lo mismo */ } apunta(e); }); nivel.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) apunta(e); }); nivel.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") punta = null; });
for (const [ev, v] of [["keydown", 1], ["keyup", 0]]) addEventListener(ev, e => { if (!juegoCara) return; const k = e.key.toLowerCase(); if (k === "arrowleft" || k === "a") teclas.i = v; else if (k === "arrowright" || k === "d") teclas.d = v; else return; punta = null; e.preventDefault(); });

/* ---------- entre rondas y al final ---------- */
let dijoSigue = -1;
const filas = (pts, extra) => `<div class="tabla">` + cx.jugadores.slice().sort((a, b) => (vis.puntos[b.uid] || 0) - (vis.puntos[a.uid] || 0)).map(j => `<div class="r ${extra === j.uid ? "gana" : ""}" style="--c:${color(j.uid)}"><i>${extra === j.uid ? "🏆" : pts && vis.R && vis.R.pollo === j.uid ? "🐔" : "🕵️"}</i><b translate="no">${esc(nombre(j.uid))}</b>${pts && pts[j.uid] ? `<em>+${pts[j.uid]}</em>` : ""}<u>${vis.puntos[j.uid] || 0}</u></div>`).join("") + `</div>`;
const trioHtml = (caso, x) => `<div class="trio">${x.map((v, i) => `<div><small>${CATS[i][0]}</small>${foto(M.CASOS[caso].cat[i].fichas[v], "era")}</div>`).join("")}</div>`;
function pintaCierre() {
  const R = vis.R; if (vis.fase === "fin") return;
  if (vis.etapa !== "cierre" || !T.libre() || !R || !R.res) { if (tapa.dataset.que === "cierre") { tapa.hidden = true; tapa.dataset.que = ""; } return; }
  const s = R.res, pollo = `<span translate="no">${esc(nombre(R.pollo))}</span>`, ya = R.sigue[cx.yo] || dijoSigue === R.r, ultima = R.r >= vis.rondasTotal - 1, n = cx.jugadores.filter(j => !vis.fuera[j.uid]);
  const h = `<div class="papelon"><h2>${s.corta ? "Se arrancó el pollo" : s.gano ? "¡Cantó el pollo!" : "¡Zafó el pollo!"}</h2><p>${s.corta ? "Se fue en plena declaración. Esta ronda no suma." : s.gano ? `<span translate="no">${esc(nombre(s.por))}</span> resolvió el caso en ${s.usadas} ${s.usadas === 1 ? "pregunta" : "preguntas"}.` : `Nadie pudo con ${pollo === "Tú" ? "ti" : pollo}. Se fue bailando.`}</p>${R.confiesa ? trioHtml(R.caso, R.confiesa) : ""}${filas(s.pts)}<div class="acciones">${cx.mirando ? "" : `<button type="button" class="grande" data-sigue ${ya ? "disabled" : ""}>${ultima ? "Ver quién ganó" : "Siguiente interrogatorio"}<small>${Object.keys(R.sigue).length} de ${n.length} listos</small></button>`}</div></div>`;
  tapa.className = ""; tapa.dataset.que = "cierre"; tapa.hidden = false; pon(tapa, h);
}
let terminada = false;
function termina() {
  pinta(); carpeta.hidden = true; app.classList.remove("con-carpeta"); cierraCara(); quitaCrema(); Son.musica(false);
  const g = vis.ganador, S = vis.stats, us = cx.jugadores.map(j => j.uid), mejor = (k, min = 1) => { const u = us.slice().sort((a, b) => S[b][k] - S[a][k])[0]; return S[u][k] >= min ? u : null; };
  const pr = [["🖐️", "Mano larga", mejor("charchazos", 2), u => S[u].charchazos + " charchazos"], ["👂", "Oreja de radiopatrulla", mejor("chamullos"), u => S[u].chamullos === 1 ? "cachó 1 chamullo" : "cachó " + S[u].chamullos + " chamullos"], ["🤥", "Rey del chamullo", mejor("mentiras"), u => "lo pillaron " + S[u].mentiras + (S[u].mentiras === 1 ? " vez" : " veces")], ["🎹", "Decorador de interiores", mejor("golpes", 2), u => S[u].golpes + " herramientas"], ["🕺", "Escapista", mejor("zafo"), () => "zafó y se fue bailando"], ["📼", "Disco rayado", mejor("casetes"), () => "se contradijo solito"]].filter(p => p[2]).slice(0, 4);
  const mal = cx.revisa ? cx.revisa() : [];
  const h = `<div class="papelon"><h2>${vis.motivo === "abandono" ? "Se fueron todos" : !g ? "¡Empate!" : g === cx.yo && !cx.mirando ? "¡Ganaste!" : `Ganó <span translate="no">${esc(nombre(g))}</span>`}</h2><p>${vis.motivo === "abandono" ? "Quedó la silla vacía y el té servido." : !g ? "Los dos igual de malos para esto." : "La justicia es ciega, pero pega fuerte."}</p>${mal.length ? `<p class="alerta">Ojo: lo que contestó <b translate="no">${esc(nombre(mal[0].uid))}</b> no calza con su secreto. Alguien metió mano.</p>` : ""}${filas(null, g)}${pr.length ? `<div class="premios">${pr.map(p => `<div class="premio"><i>${p[0]}</i><b>${p[1]}</b><span translate="no">${esc(nombre(p[2]))}</span>: ${p[3](p[2])}</div>`).join("")}</div>` : ""}${cx.modo === "practica" ? `<div class="acciones"><button type="button" class="grande" data-otra>Otra vez</button><button type="button" class="grande lila" data-menu>Cambiar opciones</button></div>` : ""}</div>`;
  tapa.className = ""; tapa.dataset.que = "fin"; tapa.hidden = false; pon(tapa, h);
  if (!terminada) { terminada = true; Son.suena(g ? "victoria" : "trombon"); E.papeles(90); setTimeout(() => cx && cx.ocupado(false), 7000); }
}
tapa.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset; Son.despierta(); Son.suena("clic");
  if (d.sigue !== undefined) { dijoSigue = vis.R.r; manda({ t: "sigue" }); }
  else if (d.op) { op[d.op] = isNaN(d.v) ? d.v : +d.v; try { localStorage.setItem("cantapollo.op", JSON.stringify(op)); } catch (_) { /* da lo mismo */ } menu(); }
  else if (d.jugar !== undefined || d.otra !== undefined) practica();
  else if (d.menu !== undefined) { cierraConexion(); menu(); }
});

/* ---------- reloj ---------- */
let ultimoS = -1;
setInterval(() => {
  const r = $("#reloj"); if (!vis || !est || est.fase === "fin" || !est.R || !T.libre() || !["pregunta", "respuesta", "duda", "cierre"].includes(vis.etapa)) { r.hidden = true; return; }
  const s = Math.max(0, Math.ceil((vis.plazo - cx.ahora()) / 1000)); r.hidden = false; r.textContent = s; const poco = s <= 6; r.classList.toggle("poco", poco && vis.etapa !== "cierre");
  if (poco && s !== ultimoS && s > 0 && vis.turno === cx.yo && !document.hidden) Son.suena("tictac"); ultimoS = s;
}, 200);

/* ---------- botones de arriba ---------- */
function pintaMusica() { const b = $("#b-musica"); b.classList.toggle("no", !Son.conMusica); b.setAttribute("aria-pressed", String(Son.conMusica)); }
$("#b-musica").addEventListener("click", () => { Son.despierta(); Son.ponMusica(!Son.conMusica); pintaMusica(); }); pintaMusica();
$("#b-ayuda").addEventListener("click", () => {
  hoja.innerHTML = `<div class="papelon"><h2>Cómo se juega</h2><p>Uno es el pollo. Los demás le pegan hasta que cante.</p>
  <h3>🕵️ Si eres detective</h3><ul><li>Averigua tres cosas: <b>qué robó, dónde lo escondió y quién lo ayudó</b>. Por turnos, preguntas de sí o no.</li><li>Las herramientas llenan el <b>Ablande</b> 🥵. Si llega al tope, el pollo pone un huevo con una pista segura.</li><li>Pero también llaman al <b>Abogado</b> 🕊️. Si llega, un turno entero sin pegar.</li><li>Si no le crees, grita <b>¡CHAMULLO!</b> Si mentía, le cae un combo del cielo. Si era verdad, el balde te cae a ti.</li><li>Cuando sepas las tres, acusa. Tienen dos intentos entre todos.</li></ul>
  <h3>🐔 Si eres el pollo</h3><ul><li>Di la verdad, chamulla o hazte el loco. Después, <b>cara de palo</b>: deja la burbuja al medio o se te va a notar.</li><li>Si tus respuestas se contradicen, se te sale el casete y se corrige una.</li><li>Aguanta todas las preguntas y te vas bailando con 12 puntos.</li></ul>
  <h3>Todos pasan por la silla</h3><p style="text-align:left;margin:0 0 8px">Gana quien junte más puntos al final.</p><h3>Las herramientas</h3><div class="lista-golpes">${M.IDS.map(g => `<div><i>${M.GOLPES[g].i}</i><span><b>${M.GOLPES[g].n}.</b> ${M.GOLPES[g].d}</span></div>`).join("")}</div><div class="acciones" style="margin-top:14px"><button type="button" class="grande" data-cierra>¡A interrogar!</button></div></div>`; hoja.hidden = false;
});
hoja.addEventListener("click", e => { if (e.target === hoja || e.target.closest("[data-cierra]")) hoja.hidden = true; });
$("#b-entera").addEventListener("click", () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {}); });
if (!document.documentElement.requestFullscreen || parent !== window) $("#b-entera").hidden = true;

/* ---------- la práctica ---------- */
let op = { rol: "detective", bots: 1, ritmo: "tranquilo", rondas: 99 }; try { op = Object.assign(op, JSON.parse(localStorage.getItem("cantapollo.op") || "{}")); } catch (_) { /* las de fábrica */ }
const opcion = (k, t, l) => `<div class="fila"><b>${t}</b><div class="ops3">${l.map(([v, n, s]) => `<button type="button" class="op" data-op="${k}" data-v="${v}" aria-pressed="${op[k] === v}">${n}${s ? `<small>${s}</small>` : ""}</button>`).join("")}</div></div>`;
function menu() {
  for (const el of [carpeta, estado, cinturon, $("#medidores"), $("#reloj")]) el.hidden = true; app.classList.remove("con-carpeta"); pon($("#fichas"), ""); pon(centro, ""); app.dataset.vista = "menu"; vis = est = null;
  T.vacia(); T.limpia(); T.etapa = ""; T.ablande = 0; T.elenco(Array.from({ length: op.bots }, (_, i) => ({ uid: "m" + i, color: COLORES[i + (op.rol === "pollo" ? 1 : 0)], i })));
  E.plano(pantallaChica() && innerHeight > innerWidth ? { p: [0, .6, 9.6], m: [0, -.55, 0], f: 34, a: 5 } : { p: [-1.6, 2.2, 7.6], m: [-1.7, 1.45, 0], f: 34, a: 7 }, 3);
  tapa.className = "clara"; tapa.dataset.que = "menu"; tapa.hidden = false;
  pon(tapa, `<div><h1 class="titulo"><span>¡Canta,</span>Pollo!</h1><p class="lema">Un interrogatorio de película: tres secretos, catorce maneras de ablandarlo y ni una sola pluma bien peinada.</p><div class="menu">${opcion("rol", "Primero te toca ser", [["detective", "🕵️ Detective", "preguntas y pegas"], ["pollo", "🐔 El pollo", "chamullas y aguantas"]])}${opcion("bots", "Contra", [[1, "1 bot"], [2, "2 bots"], [3, "3 bots"]])}${opcion("rondas", "Dura", [[1, "Un interrogatorio"], [99, "Todos a la silla"]])}${opcion("ritmo", "Reloj", [["tranquilo", "Tranquilo"], ["normal", "Normal"], ["rapido", "Apurado"]])}<button type="button" class="grande rojo" data-jugar>¡A interrogar!</button></div></div>`);
}
function cierraConexion() { if (cx) cx.destruir(); cx = null; est = vis = null; visto = 0; montada = -1; terminada = false; dijoSigue = -1; cierraCara(); quitaCrema(); cierraGestos(); for (const g of globos.slice()) quitaGlobo(g); }
function practica() { cierraConexion(); T.vacia(); empieza(globalThis.CantaPolloMesa.crear(op)); }
function empieza(c) { cx = c; app.dataset.vista = "juego"; tapa.hidden = true; tapa.dataset.que = ""; Son.musica(true); c.ocupado(true); c.suscribir(llega); }

/* ---------- arranque ---------- */
try { monta3D(); } catch (e) {
  console.error(e); tapa.hidden = false; tapa.innerHTML = `<div class="papelon"><h2>No se pudo abrir la sala</h2><p>Este juego necesita gráficos 3D (WebGL) y este navegador no los tiene prendidos.</p></div>`;
}
if (E) {
  requestAnimationFrame(cuadro);
  if (new URLSearchParams(location.search).get("modo") === "online") {
    E.plano("base", 99); globalThis.CantaPolloRed.conectar().then(empieza).catch(e => { tapa.hidden = false; tapa.innerHTML = `<div class="papelon"><h2>Sin sala</h2><p>${esc(e.message)}</p></div>`; });
  } else menu();
}
/* Para las portadas y las pruebas de pantalla. */
globalThis.CantaPollo = { set prisa(x) { prisa = x; }, get T() { return T; }, get E() { return E; }, get est() { return est; }, get vis() { return vis; }, get cx() { return cx; }, op, practica, menu, empieza, libre: () => T.libre() };
