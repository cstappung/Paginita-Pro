/* Teléfono Garabato — el lienzo donde se dibuja.
 *
 * Un editor por paso: lo crea la pantalla de la sala (`garabato.js`) al
 * abrirse un paso de dibujo y lo tira al cerrarse. Mientras vive no se
 * repinta nada por firma: el DOM es suyo.
 *
 * Tres lienzos de 800×600 (el tamaño lógico; el CSS lo escala):
 * - `fondo`: el blanco más lo que va debajo y no se puede tocar (las
 *   capas de «Entre todos») y el papel cebolla de la animación.
 * - `capa`: lo mío ya terminado. La goma borra solo aquí.
 * - `vista`: el que se ve = fondo + capa + el trazo que se está haciendo.
 * A ciegas no pinta ni la capa ni el trazo en la vista: solo el cursor.
 *
 * Lo que se dibuja es una lista de trazos (`garabato-trazos.js`), y
 * deshacer es volver a pintar la capa sin el último. La «tinta» es lo
 * que ocupa el código frente a `GB_DIB_MAX`: al acabarse no se aceptan
 * más trazos (y la barra lo avisa antes).
 */
import { GB_ANCHO, GB_ALTO, GB_PALETA, codificaTrazos, visibles, pintaTrazo, pintaCapa, lienzoNuevo, lienzoDeCapas } from "./garabato-trazos.js";

/* Iconos propios, todos del mismo trazo, en vez de emojis sueltos. */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  p: svg('<path d="M4 20l1.2-4.8L15.5 4.9a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8z"/><path d="M4 20l1.2-4.8 3.6 3.6z" class="punta"/>'),
  e: svg('<path d="M9 20h11"/><path d="M4.6 14.6l9.2-9.2a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L12 18.6a2 2 0 0 1-1.4.6H8.4a2 2 0 0 1-1.4-.6l-2.4-2.4a1.4 1.4 0 0 1 0-1.6z"/><path d="M8.5 10.7l5.8 5.8"/>'),
  f: svg('<path d="M4.5 10.5L11 4l7 7-6.5 6.5a2 2 0 0 1-2.8 0l-4.2-4.2a2 2 0 0 1 0-2.8z"/><path d="M4.5 11.5h13"/><path d="M20 14.5c.9 1.4 1.5 2.4 1.5 3.2a1.5 1.5 0 0 1-3 0c0-.8.6-1.8 1.5-3.2z" class="punta"/>'),
  g: svg('<path d="M14.5 4.5l5 5"/><path d="M17 3a2.1 2.1 0 0 1 3 3l-2 2-3-3z" class="punta"/><path d="M15.5 8.5L7 17l-3 1 1-3 8.5-8.5"/>'),
  l: svg('<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.6" class="punta"/><circle cx="19" cy="5" r="1.6" class="punta"/>'),
  r: svg('<rect x="4" y="6" width="16" height="12" rx="1.5"/>'),
  R: svg('<rect x="4" y="6" width="16" height="12" rx="1.5" class="punta"/>'),
  o: svg('<ellipse cx="12" cy="12" rx="8.5" ry="6.5"/>'),
  O: svg('<ellipse cx="12" cy="12" rx="8.5" ry="6.5" class="punta"/>'),
  deshacer: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  rehacer: svg('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  borrar: svg('<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l1 12.5h9l1-12.5"/><path d="M10 11v5M14 11v5"/>')
};
const HERR = [
  { h: "p", n: "Lápiz (B)" }, { h: "e", n: "Goma (E)" }, { h: "f", n: "Balde (F)" }, { h: "g", n: "Gotero: toma un color del dibujo (I)" },
  { h: "l", n: "Línea (L)" }, { h: "r", n: "Rectángulo (R)" }, { h: "R", n: "Rectángulo lleno" },
  { h: "o", n: "Elipse (O)" }, { h: "O", n: "Elipse llena" }
];
const GROSORES = [3, 6, 12, 22, 40];
const TECLAS = { b: "p", e: "e", f: "f", l: "l", i: "g", r: "r", o: "o" };

/* `debajo`: códigos de capas fijas (Entre todos). `cebolla`: el cuadro
   anterior de la animación, tenue. `ciego`: no se ven los trazos.
   `tinta`: el máximo de caracteres del código. `alCambiar()` avisa de
   cada trazo nuevo, deshecho o borrado. */
export function crearLienzo({ debajo = [], cebolla = null, ciego = false, tinta = 48000, alCambiar = () => {} } = {}) {
  const el = document.createElement("div");
  el.className = "jg-gb-editor" + (ciego ? " ciego" : "");
  el.innerHTML = `
    <div class="jg-gb-herr" role="toolbar" aria-label="Herramientas">
      ${HERR.map(t => `<button type="button" class="jg-gb-h" data-h="${t.h}" title="${t.n}" aria-label="${t.n}">${ICO[t.h]}</button>`).join("")}
      <span class="jg-gb-sep"></span>
      ${GROSORES.map(w => `<button type="button" class="jg-gb-w" data-w="${w}" title="Grosor ${w}" aria-label="Grosor ${w}"><i style="--w:${Math.min(22, 2 + w * .55)}px"></i></button>`).join("")}
      <span class="jg-gb-sep"></span>
      <button type="button" class="jg-gb-h" data-acc="deshacer" title="Deshacer (Ctrl+Z)" aria-label="Deshacer">${ICO.deshacer}</button>
      <button type="button" class="jg-gb-h" data-acc="rehacer" title="Rehacer (Ctrl+Y)" aria-label="Rehacer">${ICO.rehacer}</button>
      <button type="button" class="jg-gb-h" data-acc="borrar" title="Borrar todo" aria-label="Borrar todo">${ICO.borrar}</button>
    </div>
    <div class="jg-gb-hoja"><canvas width="${GB_ANCHO}" height="${GB_ALTO}"></canvas>${ciego ? `<div class="jg-gb-ciego-aviso">🙈 A ciegas: tus trazos no se ven</div>` : ""}</div>
    <div class="jg-gb-colores">
      ${GB_PALETA.map(c => `<button type="button" class="jg-gb-c" data-c="${c}" style="--c:${c}" title="${c}" aria-label="Color ${c}"></button>`).join("")}
      <label class="jg-gb-otro" title="Otro color"><input type="color" value="#ff5d8f" aria-label="Otro color"><span>🎨</span></label>
      <div class="jg-gb-tinta-caja"><small>Tinta</small><div class="jg-gb-tinta" title="Tinta que queda"><i></i></div></div>
    </div>`;
  const vista = el.querySelector("canvas"), gv = vista.getContext("2d");
  const fondo = lienzoNuevo(), gf = fondo.getContext("2d");
  const capa = lienzoNuevo(), gc = capa.getContext("2d");
  const tmp = lienzoNuevo(), gt = tmp.getContext("2d");
  let base = null;   // lo de abajo sin blanco: el balde lo mira
  let trazos = [], deshechos = [], actual = null, herr = "p", color = "#000000", grosor = 6, cursor = null, bloqueado = false;
  let codigoCache = null;

  /* El fondo: blanco, las capas fijas y el papel cebolla. */
  gf.fillStyle = "#fff"; gf.fillRect(0, 0, GB_ANCHO, GB_ALTO);
  if (debajo.length) { base = lienzoDeCapas(debajo); gf.drawImage(base, 0, 0); }
  if (cebolla) {
    const c = lienzoDeCapas([cebolla]);
    gf.save(); gf.globalAlpha = .28; gf.drawImage(c, 0, 0); gf.restore();
  }

  function marcaBotones() {
    el.querySelectorAll(".jg-gb-h[data-h]").forEach(b => b.classList.toggle("sel", b.dataset.h === herr));
    el.querySelectorAll(".jg-gb-w").forEach(b => b.classList.toggle("sel", Number(b.dataset.w) === grosor));
    el.querySelectorAll(".jg-gb-c").forEach(b => b.classList.toggle("sel", b.dataset.c === color));
    el.querySelector("[data-acc=deshacer]").disabled = !trazos.length;
    el.querySelector("[data-acc=rehacer]").disabled = !deshechos.length;
    el.style.setProperty("--gb-color", color);
    el.querySelector(".jg-gb-otro").classList.toggle("sel", !GB_PALETA.includes(color));
  }
  function codigo() {
    if (codigoCache === null) codigoCache = codificaTrazos(visibles(trazos));
    return codigoCache;
  }
  function marcaTinta() {
    const usada = Math.min(1, codigo().length / tinta);
    const b = el.querySelector(".jg-gb-tinta");
    b.style.setProperty("--t", (1 - usada) * 100 + "%");
    b.classList.toggle("poca", usada > .85);
    b.title = usada >= 1 ? "Se acabó la tinta: deshaz algo para seguir" : `Tinta que queda: ${Math.round((1 - usada) * 100)} %`;
  }
  function repintaCapa() { pintaCapa(capa, trazos, base); }
  function compone() {
    gv.clearRect(0, 0, GB_ANCHO, GB_ALTO);
    gv.drawImage(fondo, 0, 0);
    if (!ciego) {
      gv.drawImage(capa, 0, 0);
      if (actual) {
        if (actual.h === "e") {
          /* La goma se ve borrando sobre una copia de la capa. */
          gt.clearRect(0, 0, GB_ANCHO, GB_ALTO);
          gt.drawImage(capa, 0, 0); pintaTrazo(gt, actual, base);
          gv.clearRect(0, 0, GB_ANCHO, GB_ALTO); gv.drawImage(fondo, 0, 0); gv.drawImage(tmp, 0, 0);
        } else pintaTrazo(gv, actual, null);
      }
    }
    if (cursor) {
      /* El cursor muestra el grosor y el color con que se va a pintar. */
      const r = herr === "f" || herr === "g" ? 6 : Math.max(3, grosor / 2);
      gv.save();
      gv.beginPath(); gv.arc(cursor[0], cursor[1], r, 0, Math.PI * 2);
      if (herr !== "g" && herr !== "e") { gv.globalAlpha = .35; gv.fillStyle = color; gv.fill(); gv.globalAlpha = 1; }
      gv.strokeStyle = "rgba(0,0,0,.55)"; gv.lineWidth = 1.5; gv.stroke();
      gv.strokeStyle = "rgba(255,255,255,.8)"; gv.lineWidth = .8; gv.stroke();
      gv.restore();
    }
  }
  function cambio() {
    codigoCache = null;
    marcaBotones(); marcaTinta();
    alCambiar();
  }
  function agrega(t) {
    const prueba = codificaTrazos(visibles(trazos.concat([t])));
    if (prueba.length > tinta) { el.classList.add("sin-tinta"); setTimeout(() => el.classList.remove("sin-tinta"), 700); return; }
    trazos.push(t); deshechos = [];
    if (t.h === "x") gc.clearRect(0, 0, GB_ANCHO, GB_ALTO); else pintaTrazo(gc, t, base);
    cambio();
  }
  function deshacer() {
    if (!trazos.length) return;
    deshechos.push(trazos.pop()); repintaCapa(); compone(); cambio();
  }
  function rehacer() {
    if (!deshechos.length) return;
    trazos.push(deshechos.pop()); repintaCapa(); compone(); cambio();
  }

  /* ---------- el puntero ---------- */
  const punto = ev => {
    const r = vista.getBoundingClientRect();
    return [Math.max(0, Math.min(GB_ANCHO, Math.round((ev.clientX - r.left) / r.width * GB_ANCHO))),
      Math.max(0, Math.min(GB_ALTO, Math.round((ev.clientY - r.top) / r.height * GB_ALTO)))];
  };
  /* El gotero lee el color de lo que se ve (a ciegas, solo lo de abajo). */
  function tomaColor(x, y) {
    const c = cursor; cursor = null; compone();
    const d = gv.getImageData(Math.min(GB_ANCHO - 1, x), Math.min(GB_ALTO - 1, y), 1, 1).data;
    color = "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join("");
    herr = "p"; cursor = c; compone(); marcaBotones();
    const inp = el.querySelector("input[type=color]"); if (inp) inp.value = color;
  }
  function abajo(ev) {
    if (bloqueado || (ev.button !== undefined && ev.button > 0)) return;
    ev.preventDefault();
    const [x, y] = punto(ev);
    if (herr === "f") { agrega({ h: "f", c: color, w: 1, p: [x, y] }); compone(); return; }
    if (herr === "g") { tomaColor(x, y); return; }
    try { vista.setPointerCapture(ev.pointerId); } catch (e) {}
    actual = { h: herr, c: herr === "e" ? "#000000" : color, w: herr === "R" || herr === "O" ? 1 : grosor, p: [x, y] };
    if (herr !== "p" && herr !== "e") actual.p.push(x, y);
    cursor = [x, y];
    compone();
  }
  function mueve(ev) {
    const [x, y] = punto(ev);
    cursor = ev.pointerType === "touch" && !actual ? null : [x, y];
    if (actual) {
      const p = actual.p;
      if (actual.h === "p" || actual.h === "e") {
        const lx = p[p.length - 2], ly = p[p.length - 1];
        if (Math.hypot(x - lx, y - ly) >= 2) p.push(x, y);
      } else { p[2] = x; p[3] = y; }
    }
    compone();
  }
  function arriba() {
    if (!actual) return;
    const t = actual;
    actual = null;
    agrega(t);
    compone();
  }
  function sale() { cursor = null; if (!actual) compone(); }
  vista.addEventListener("pointerdown", abajo);
  vista.addEventListener("pointermove", mueve);
  vista.addEventListener("pointerup", arriba);
  vista.addEventListener("pointercancel", arriba);
  vista.addEventListener("pointerleave", sale);

  function alClic(ev) {
    const b = ev.target.closest("button");
    if (!b || bloqueado) return;
    if (b.dataset.h) herr = b.dataset.h;
    else if (b.dataset.w) { grosor = Number(b.dataset.w); if (herr === "f") herr = "p"; }
    else if (b.dataset.c) { color = b.dataset.c; if (herr === "e") herr = "p"; }
    else if (b.dataset.acc === "deshacer") deshacer();
    else if (b.dataset.acc === "rehacer") rehacer();
    else if (b.dataset.acc === "borrar") { if (visibles(trazos).length) { agrega({ h: "x", c: "#000000", w: 1, p: [] }); compone(); } }
    marcaBotones();
  }
  function alColor(ev) { color = ev.target.value.toLowerCase(); if (herr === "e") herr = "p"; marcaBotones(); }
  function alTecla(ev) {
    if (!el.isConnected || bloqueado) return;
    const t = ev.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    const k = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && k === "z") { ev.preventDefault(); ev.shiftKey ? rehacer() : deshacer(); return; }
    if ((ev.ctrlKey || ev.metaKey) && k === "y") { ev.preventDefault(); rehacer(); return; }
    if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && TECLAS[k]) { herr = TECLAS[k]; marcaBotones(); }
  }
  el.addEventListener("click", alClic);
  el.querySelector("input[type=color]").addEventListener("input", alColor);
  document.addEventListener("keydown", alTecla);

  compone(); marcaBotones(); marcaTinta();

  return {
    el,
    codigo,
    vacio: () => !visibles(trazos).length,
    bloquear(si) { bloqueado = !!si; el.classList.toggle("bloqueado", bloqueado); actual = null; compone(); },
    destruir() {
      document.removeEventListener("keydown", alTecla);
      el.removeEventListener("click", alClic);
      el.remove();
    }
  };
}
