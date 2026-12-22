/* Dibuja Pro — el taller donde se dibuja.
 *
 * Un editor por paso (o por turno, En vivo): lo crea la pantalla de la
 * sala (`garabato.js`) y lo tira al cerrarse. Mientras vive no se repinta
 * nada por firma: el DOM es suyo.
 *
 * Tres lienzos (800×600 lógicos; `garabato-trazos.js` los pinta al doble):
 * - `fondo`: el blanco más lo que va debajo y no se puede tocar (las
 *   capas de «Entre todos») y el papel cebolla de la animación.
 * - `capa`: lo mío ya terminado. La goma borra solo aquí.
 * - `vista`: el que se ve = fondo + capa + el trazo que se está haciendo.
 *   Se repinta como mucho una vez por cuadro (`pide`).
 * A ciegas no pinta ni la capa ni el trazo en la vista: solo el cursor.
 *
 * Lo que se dibuja es una lista de trazos, y deshacer es volver a pintar la
 * capa sin el último grupo (con el espejo puesto, cada gesto deja dos
 * trazos: `par`). La «tinta» es lo que ocupa el código frente a
 * `GB_DIB_MAX`: al acabarse no se aceptan más trazos, y la barra aparece
 * recién cuando queda poca.
 *
 * En el celular los grupos (pinceles y figuras) se pliegan en un botón que
 * abre su panel: así caben sin barras que se arrastran de lado. Dos dedos
 * acercan y mueven la hoja; el trazo que se hubiera empezado se descarta.
 */
import { GB_ANCHO, GB_ALTO, GB_PALETA, codificaTrazos, visibles, pintaTrazo, pintaCapa, lienzoNuevo, lienzoDeCapas, contextoDe, componeVista, copia, esLibre } from "./garabato-trazos.js";

/* Iconos propios, todos del mismo trazo, en vez de emojis sueltos. */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  p: svg('<path d="M4 20l1.2-4.8L15.5 4.9a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8z"/><path d="M4 20l1.2-4.8 3.6 3.6z" class="punta"/>'),
  b: svg('<path d="M12 21l-4.6-8.2L12 3l4.6 9.8z"/><path d="M12 21v-7.4"/><circle cx="12" cy="12.4" r="1.4" class="punta"/>'),
  m: svg('<path d="M8.5 14.5l7-10.6 4.6 3-7 10.6z"/><path d="M8.5 14.5l-1.7 4.2 3-.3 3.3-.9z" class="punta"/><path d="M4 21h9"/>'),
  c: svg('<path d="M9 9.5h6V20a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z"/><path d="M9 9.5L11 3.6a1 1 0 0 1 2 0l2 5.9z" class="punta"/><path d="M9 13h6M9 17.6h6"/>'),
  a: svg('<rect x="8" y="9.5" width="8" height="11.5" rx="1.6"/><path d="M9.8 9.5V7h4.4v2.5M11 7V4.6h2.4"/><circle cx="6" cy="4.4" r=".9" class="punta"/><circle cx="3.6" cy="6.4" r=".9" class="punta"/><circle cx="3.8" cy="2.8" r=".9" class="punta"/><circle cx="7.8" cy="2.6" r=".7" class="punta"/>'),
  n: svg('<path d="M5 17c2-9 5-11 7-6s4 4 7-6"/><path d="M5 21v0M12 20v0M19 14v0M4 10v0M20 20v0" stroke-width="2.6"/>'),
  e: svg('<path d="M9 20h11"/><path d="M4.6 14.6l9.2-9.2a2 2 0 0 1 2.8 0l2.9 2.9a2 2 0 0 1 0 2.8L12 18.6a2 2 0 0 1-1.4.6H8.4a2 2 0 0 1-1.4-.6l-2.4-2.4a1.4 1.4 0 0 1 0-1.6z"/><path d="M8.5 10.7l5.8 5.8"/>'),
  f: svg('<path d="M4.5 10.5L11 4l7 7-6.5 6.5a2 2 0 0 1-2.8 0l-4.2-4.2a2 2 0 0 1 0-2.8z"/><path d="M4.5 11.5h13"/><path d="M20 14.5c.9 1.4 1.5 2.4 1.5 3.2a1.5 1.5 0 0 1-3 0c0-.8.6-1.8 1.5-3.2z" class="punta"/>'),
  g: svg('<path d="M14.5 4.5l5 5"/><path d="M17 3a2.1 2.1 0 0 1 3 3l-2 2-3-3z" class="punta"/><path d="M15.5 8.5L7 17l-3 1 1-3 8.5-8.5"/>'),
  l: svg('<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.6" class="punta"/><circle cx="19" cy="5" r="1.6" class="punta"/>'),
  y: svg('<path d="M5 19L18.5 5.5"/><path d="M10.5 5h8.5v8.5"/>'),
  r: svg('<rect x="4" y="6" width="16" height="12" rx="1" class="fig"/>'),
  o: svg('<ellipse cx="12" cy="12" rx="8.5" ry="6.8" class="fig"/>'),
  t: svg('<path d="M12 4.5L20.5 19h-17z" class="fig"/>'),
  s: svg('<path d="M12 3.4l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.7l6-.7z" class="fig"/>'),
  h: svg('<path d="M12 20C5.5 15.4 3.5 12.3 3.5 9.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8.5 1.6c0 3.1-2 6.2-8.5 10.8z" class="fig"/>'),
  llena: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" class="punta"/>'),
  espejo: svg('<path d="M12 3v18" stroke-dasharray="2.5 2.5"/><path d="M9 7v10H3.5z"/><path d="M15 7v10h5.5z" class="punta"/>'),
  deshacer: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  rehacer: svg('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  borrar: svg('<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l1 12.5h9l1-12.5"/><path d="M10 11v5M14 11v5"/>')
};
const PINCELES = [
  { h: "p", n: "Lápiz", t: "1" }, { h: "b", n: "Pluma", t: "2" }, { h: "m", n: "Marcador", t: "3" },
  { h: "c", n: "Crayón", t: "4" }, { h: "a", n: "Aerosol", t: "5" }, { h: "n", n: "Neón", t: "6" }
];
const FIGURAS = [
  { h: "l", n: "Línea", t: "L" }, { h: "y", n: "Flecha", t: "Y" }, { h: "r", n: "Rectángulo", t: "R" }, { h: "o", n: "Elipse", t: "O" },
  { h: "t", n: "Triángulo", t: "T" }, { h: "s", n: "Estrella", t: "S" }, { h: "h", n: "Corazón", t: "H" }
];
const OTRAS = [{ h: "e", n: "Goma", t: "E" }, { h: "f", n: "Balde", t: "F" }, { h: "g", n: "Gotero: toma un color del dibujo", t: "I" }];
const TECLAS = {};
for (const t of [...PINCELES, ...FIGURAS, ...OTRAS]) TECLAS[t.t.toLowerCase()] = t.h;
const esFigura = h => FIGURAS.some(f => f.h === h);
const esPincel = h => PINCELES.some(f => f.h === h);
const GROSOR = [2, 60];

/* Los tonos de un color: del más claro al más oscuro, con él en medio (el
   negro solo tiene más claros y el blanco solo más oscuros). */
export function tonosDe(hex) {
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const hacia = (a, k) => "#" + v.map(c => Math.round(c + (a - c) * k).toString(16).padStart(2, "0")).join("");
  if (Math.max(...v) < 34) return [hacia(255, .8), hacia(255, .6), hacia(255, .4), hacia(255, .2), hex];
  if (Math.min(...v) > 222) return [hex, hacia(0, .12), hacia(0, .25), hacia(0, .4), hacia(0, .58)];
  return [hacia(255, .7), hacia(255, .4), hex, hacia(0, .28), hacia(0, .52)];
}
/* Lo último que se usó pasa de un paso al siguiente. */
const recuerdo = { herr: "p", color: "#000000", grosor: 6, llena: false };

/* `debajo`: códigos de capas fijas (Entre todos). `cebolla`: el cuadro
   anterior de la animación, tenue. `ciego`: no se ven los trazos.
   `unTrazo`: se acaba al levantar el lápiz. `colores`: los únicos que hay
   (Tres colores). `espejo`: simetría puesta y sin poder sacarla. `tinta`:
   el máximo de caracteres del código. `previos`: trazos que ya estaban (al
   volver a entrar a un turno En vivo). `alCambiar()` avisa de cada trazo
   nuevo, deshecho o borrado; `raspa()` mientras el lápiz se mueve. */
export function crearLienzo({ debajo = [], cebolla = null, ciego = false, unTrazo = false, colores = null, espejo = false, previos = null, tinta = 48000, alCambiar = () => {}, raspa = () => {} } = {}) {
  const el = document.createElement("div");
  el.className = "jg-gb-editor" + (ciego ? " ciego" : "") + (unTrazo ? " un-trazo" : "") + (colores ? " pocos" : "");
  const boton = t => `<button type="button" class="jg-gb-h" data-h="${t.h}" title="${t.n} (${t.t})" aria-label="${t.n}">${ICO[t.h]}</button>`;
  const grupo = (id, nombre, dentro) => `<div class="jg-gb-grupo" data-grupo="${id}"><button type="button" class="jg-gb-h jg-gb-abre" data-abre="${id}" title="${nombre}" aria-label="${nombre}" aria-expanded="false"></button><div class="jg-gb-panel">${dentro}</div></div>`;
  const acc = (id, n, ico = id) => `<button type="button" class="jg-gb-h" data-acc="${id}" title="${n}" aria-label="${n}">${ICO[ico]}</button>`;
  const paleta = colores || GB_PALETA;
  el.innerHTML = `
    <div class="jg-gb-herr" role="toolbar" aria-label="Herramientas">
      ${grupo("pinceles", "Pinceles", PINCELES.map(boton).join(""))}
      ${unTrazo ? "" : `<div class="jg-gb-suelto">${OTRAS.map(boton).join("")}${espejo ? "" : acc("espejo", "Espejo: dibuja en los dos lados (X)")}</div>`}
      ${unTrazo ? "" : grupo("figuras", "Figuras", FIGURAS.map(boton).join("") + acc("llena", "Figuras llenas o solo el borde"))}
      <div class="jg-gb-suelto acciones">${acc("deshacer", "Deshacer (Ctrl+Z)")}${acc("rehacer", "Rehacer (Ctrl+Y)")}${unTrazo ? "" : acc("borrar", "Borrar todo")}</div>
    </div>
    <div class="jg-gb-hoja"><div class="jg-gb-lupa"><canvas></canvas>${espejo ? '<i class="jg-gb-eje"></i>' : '<i class="jg-gb-eje" hidden></i>'}</div>
      ${ciego ? `<div class="jg-gb-sello">🙈 A ciegas: tus trazos no se ven</div>` : unTrazo ? `<div class="jg-gb-sello">〰️ Una sola línea: no levantes el lápiz</div>` : ""}
      <button type="button" class="jg-gb-zoom" data-acc="zoom" hidden>Ver entero</button></div>
    <div class="jg-gb-colores">
      <div class="jg-gb-paleta">${paleta.map(c => `<button type="button" class="jg-gb-c" data-c="${c}" style="--c:${c}" title="${c}" aria-label="Color ${c}"></button>`).join("")}</div>
      ${colores ? `<small class="jg-gb-pocos">Tus tres colores</small>` : `<div class="jg-gb-tonos" aria-label="Tonos"></div>`}
      <label class="jg-gb-grosor"><span class="jg-gb-muestra"><i></i></span><input type="range" min="0" max="100" step="1" aria-label="Grosor" title="Grosor ([ y ])"></label>
      <div class="jg-gb-tinta-caja" hidden><small>Tinta</small><div class="jg-gb-tinta"><i></i></div></div>
    </div>`;
  const q1 = s => el.querySelector(s), vista = q1("canvas"), gv = contextoDe(vista), lupa = q1(".jg-gb-lupa"), hoja = q1(".jg-gb-hoja"), desliza = q1("input[type=range]");
  const fondo = lienzoNuevo(), gf = fondo.getContext("2d");
  const capa = lienzoNuevo(), gc = capa.getContext("2d");
  const tmp = lienzoNuevo();
  let base = null;   // lo de abajo sin blanco: el balde lo mira
  let trazos = [], deshechos = [], actual = null, cursor = null, bloqueado = false, raf = 0, codigoCache = null;
  let herr = unTrazo && !esPincel(recuerdo.herr) ? "p" : recuerdo.herr === "g" ? "p" : recuerdo.herr;
  let color = colores ? colores[0] : recuerdo.color, grosor = recuerdo.grosor, llena = recuerdo.llena, simetria = espejo, tonosBase = color;
  let ultPincel = esPincel(herr) ? herr : "p", ultFigura = esFigura(herr) ? herr : "l";
  /* La lupa: `z` aumentos y el corrimiento, en fracciones de la hoja. */
  let lz = { z: 1, x: 0, y: 0 };
  const dedos = new Map();
  let pellizco = null;

  /* El fondo: blanco, las capas fijas y el papel cebolla. */
  gf.fillStyle = "#fff"; gf.fillRect(0, 0, GB_ANCHO, GB_ALTO);
  if (debajo.length) { base = lienzoDeCapas(debajo); copia(gf, base); }
  if (cebolla) {
    gf.save(); gf.globalAlpha = .28; copia(gf, lienzoDeCapas([cebolla])); gf.restore();
  }

  if (previos && previos.length) { trazos = previos.slice(); pintaCapa(capa, trazos, base); }

  const aGrosor = v => Math.round(GROSOR[0] + (GROSOR[1] - GROSOR[0]) * Math.pow(v / 100, 1.7));
  const deGrosor = w => Math.round(100 * Math.pow((w - GROSOR[0]) / (GROSOR[1] - GROSOR[0]), 1 / 1.7));
  function marcaBotones() {
    el.querySelectorAll(".jg-gb-h[data-h]").forEach(b => { b.classList.toggle("sel", b.dataset.h === herr); b.setAttribute("aria-pressed", b.dataset.h === herr); });
    el.querySelectorAll(".jg-gb-c").forEach(b => b.classList.toggle("sel", b.dataset.c === color));
    q1("[data-acc=deshacer]").disabled = !trazos.length;
    q1("[data-acc=rehacer]").disabled = !deshechos.length;
    const ll = q1("[data-acc=llena]"), sm = q1("[data-acc=espejo]");
    if (ll) { ll.classList.toggle("sel", llena); ll.setAttribute("aria-pressed", llena); }
    if (sm) { sm.classList.toggle("sel", simetria); sm.setAttribute("aria-pressed", simetria); }
    q1(".jg-gb-eje").hidden = !simetria;
    el.classList.toggle("llenas", llena);
    el.style.setProperty("--gb-color", color);
    const pone = (id, h, on) => { const b = q1(`[data-abre=${id}]`); if (b && b.dataset.va !== h) { b.dataset.va = h; b.innerHTML = ICO[h]; } if (b) b.classList.toggle("sel", on); };
    pone("pinceles", ultPincel, esPincel(herr)); pone("figuras", ultFigura, esFigura(herr));
    const t = q1(".jg-gb-tonos");
    if (t) {
      const lista = tonosDe(tonosBase);
      if (t.dataset.b !== tonosBase) {
        t.dataset.b = tonosBase;
        t.innerHTML = lista.map((c, i) => `<button type="button" class="jg-gb-c" data-c="${c}" data-tono="1" style="--c:${c}" title="Tono ${i + 1}" aria-label="Tono ${i + 1}"></button>`).join("") +
          `<label class="jg-gb-otro" title="Otro color"><input type="color" value="${color}" aria-label="Otro color"></label>`;
      }
      t.querySelectorAll(".jg-gb-c").forEach(b => b.classList.toggle("sel", b.dataset.c === color));
    }
    const m = q1(".jg-gb-muestra");
    m.style.setProperty("--w", Math.max(3, grosor * vista.clientWidth * lz.z / GB_ANCHO || grosor) + "px");
    if (desliza.value !== String(deGrosor(grosor))) desliza.value = deGrosor(grosor);
    desliza.setAttribute("aria-valuetext", String(grosor));
    if (!colores) { recuerdo.color = color; }
    recuerdo.herr = herr; recuerdo.grosor = grosor; recuerdo.llena = llena;
  }
  function codigo() {
    if (codigoCache === null) codigoCache = codificaTrazos(visibles(trazos));
    return codigoCache;
  }
  function marcaTinta() {
    const queda = 1 - Math.min(1, codigo().length / tinta), caja = q1(".jg-gb-tinta-caja"), b = q1(".jg-gb-tinta");
    caja.hidden = queda > .4;
    b.style.setProperty("--t", queda * 100 + "%");
    b.classList.toggle("poca", queda < .15);
    caja.title = queda <= 0 ? "Se acabó la tinta: deshaz algo para seguir" : `Tinta que queda: ${Math.round(queda * 100)} %`;
  }
  const refleja = t => ({ ...t, p: t.p.map((v, i) => (i % 2 ? v : GB_ANCHO - v)) });
  const enCurso = () => !actual ? null : simetria && actual.h !== "f" ? [actual, refleja(actual)] : [actual];
  function compone() {
    raf = 0;
    if (ciego) { gv.fillStyle = "#fff"; gv.fillRect(0, 0, GB_ANCHO, GB_ALTO); copia(gv, fondo); }
    else componeVista(gv, fondo, capa, enCurso(), tmp);
    if (!cursor) return;
    /* El cursor muestra el grosor y el color con que se va a pintar. */
    const r = herr === "f" || herr === "g" || esFigura(herr) ? 5 : Math.max(2.5, grosor * (herr === "a" ? 1.5 : herr === "m" ? .75 : .5)), k = 1 / lz.z;
    gv.save();
    gv.beginPath(); gv.arc(cursor[0], cursor[1], r, 0, Math.PI * 2);
    if (herr !== "g" && herr !== "e" && !actual) { gv.globalAlpha = .3; gv.fillStyle = color; gv.fill(); gv.globalAlpha = 1; }
    gv.strokeStyle = "rgba(255,255,255,.9)"; gv.lineWidth = 2.6 * k; gv.stroke();
    gv.strokeStyle = "rgba(0,0,0,.65)"; gv.lineWidth = 1.1 * k; gv.stroke();
    gv.restore();
  }
  const pide = () => { if (!raf) raf = requestAnimationFrame(compone); };
  function cambio() {
    codigoCache = null;
    marcaBotones(); marcaTinta();
    alCambiar();
  }
  function agrega(ts) {
    if (codificaTrazos(visibles(trazos.concat(ts))).length > tinta) { q1(".jg-gb-tinta-caja").hidden = false; el.classList.add("sin-tinta"); setTimeout(() => el.classList.remove("sin-tinta"), 700); return false; }
    trazos.push(...ts); deshechos = [];
    for (const t of ts) if (t.h === "x") gc.clearRect(0, 0, GB_ANCHO, GB_ALTO); else pintaTrazo(gc, t, base);
    cambio();
    return true;
  }
  function deshacer() {
    if (!trazos.length || actual) return;
    const t = trazos.pop(), g = [t];
    if (t.par && trazos.length) g.unshift(trazos.pop());
    deshechos.push(g); pintaCapa(capa, trazos, base); pide(); cambio();
  }
  function rehacer() {
    if (!deshechos.length || actual) return;
    const g = deshechos.pop();
    trazos.push(...g); for (const t of g) pintaTrazo(gc, t, base);
    pide(); cambio();
  }

  /* ---------- la lupa ---------- */
  function ponLupa(z, x, y) {
    z = Math.max(1, Math.min(6, z));
    const m = z - 1;
    lz = { z, x: Math.min(0, Math.max(-m, x)), y: Math.min(0, Math.max(-m, y)) };
    lupa.style.transform = z === 1 ? "" : `translate(${lz.x * 100}%,${lz.y * 100}%) scale(${z})`;
    q1(".jg-gb-zoom").hidden = z === 1;
    marcaBotones(); pide();
  }
  /* Acerca hacia el punto (fx, fy) de la hoja, en fracciones de su tamaño. */
  const acerca = (z, fx, fy, de = lz) => { const k = Math.max(1, Math.min(6, z)) / de.z; ponLupa(z, fx - (fx - de.x) * k, fy - (fy - de.y) * k); };
  const enHoja = (x, y) => { const r = hoja.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  function rueda(ev) {
    if (!ev.ctrlKey && !ev.metaKey) return;
    ev.preventDefault();
    const [fx, fy] = enHoja(ev.clientX, ev.clientY);
    acerca(lz.z * Math.exp(-ev.deltaY * .004), fx, fy);
  }

  /* ---------- el puntero ---------- */
  const punto = ev => {
    const r = vista.getBoundingClientRect();
    return [Math.max(0, Math.min(GB_ANCHO, (ev.clientX - r.left) / r.width * GB_ANCHO)), Math.max(0, Math.min(GB_ALTO, (ev.clientY - r.top) / r.height * GB_ALTO))];
  };
  const red = n => Math.round(n);
  /* El gotero lee el color de lo que se ve (a ciegas, solo lo de abajo). */
  function tomaColor(x, y) {
    const c = cursor; cursor = null; compone();
    const e = vista.width / GB_ANCHO, d = gv.getImageData(Math.min(vista.width - 1, red(x * e)), Math.min(vista.height - 1, red(y * e)), 1, 1).data;
    let cual = "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join("");
    if (colores && !colores.includes(cual)) cual = color;
    color = tonosBase = cual;
    herr = ultPincel; cursor = c; pide(); marcaBotones();
  }
  function abajo(ev) {
    if (bloqueado || (ev.button !== undefined && ev.button > 0)) return;
    ev.preventDefault();
    cierraPaneles();
    if (ev.pointerType === "touch") {
      dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (dedos.size === 2) {
        /* El segundo dedo: era para acercar, no para dibujar. */
        actual = null; cursor = null;
        const [a, b] = [...dedos.values()], m = enHoja((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pellizco = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m, de: lz };
        pide(); return;
      }
      if (dedos.size > 2 || pellizco) return;
    }
    if (actual) return;
    if (unTrazo && trazos.length) { el.classList.add("ya-esta"); setTimeout(() => el.classList.remove("ya-esta"), 600); return; }
    const [x, y] = punto(ev).map(red);
    if (herr === "f") { agrega(simetria && x !== GB_ANCHO - x ? [{ h: "f", c: color, w: 1, p: [x, y] }, { h: "f", c: color, w: 1, p: [GB_ANCHO - x, y], par: true }] : [{ h: "f", c: color, w: 1, p: [x, y] }]); pide(); return; }
    if (herr === "g") { tomaColor(x, y); return; }
    try { vista.setPointerCapture(ev.pointerId); } catch (e) {}
    const fig = esFigura(herr);
    actual = { h: fig && llena && herr !== "l" && herr !== "y" ? herr.toUpperCase() : herr, c: herr === "e" ? "#000000" : color, w: fig && llena && herr !== "l" && herr !== "y" ? 1 : grosor, p: fig ? [x, y, x, y] : [x, y] };
    actual.id = ev.pointerId; actual.suave = [x, y];
    cursor = [x, y];
    pide();
  }
  function mueve(ev) {
    if (dedos.has(ev.pointerId)) {
      dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pellizco) {
        if (dedos.size < 2) return;
        const [a, b] = [...dedos.values()], m = enHoja((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), de = pellizco.de;
        const z = Math.max(1, Math.min(6, de.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pellizco.d)), k = z / de.z;
        ponLupa(z, m[0] - (pellizco.m[0] - de.x) * k, m[1] - (pellizco.m[1] - de.y) * k);
        return;
      }
    }
    if (actual && ev.pointerId !== actual.id) return;
    const aqui = punto(ev);
    cursor = ev.pointerType === "touch" && !actual ? null : aqui;
    if (actual) {
      const p = actual.p;
      if (esLibre(actual.h)) {
        /* Todos los puntos que el navegador juntó en este cuadro, y una
           pizca de pulso firme: cada uno se acerca al anterior. */
        const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [], paso = actual.h === "a" || actual.h === "c" ? 4 : 2;
        for (const e of evs.length ? evs : [ev]) {
          const [ex, ey] = punto(e), s = actual.suave;
          s[0] += (ex - s[0]) * .62; s[1] += (ey - s[1]) * .62;
          const x = red(s[0]), y = red(s[1]);
          if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= paso) p.push(x, y);
        }
        raspa(actual.h);
      } else {
        let [x, y] = aqui;
        if (ev.shiftKey) {
          /* Con Mayúsculas: figuras parejas y líneas cada 45°. */
          const dx = x - p[0], dy = y - p[1];
          if (actual.h === "l" || actual.h === "y") { const an = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, l = Math.hypot(dx, dy); x = p[0] + Math.cos(an) * l; y = p[1] + Math.sin(an) * l; }
          else { const l = Math.max(Math.abs(dx), Math.abs(dy)); x = p[0] + Math.sign(dx || 1) * l; y = p[1] + Math.sign(dy || 1) * l; }
        }
        p[2] = red(x); p[3] = red(y);
      }
    }
    pide();
  }
  function arriba(ev) {
    if (ev && dedos.delete(ev.pointerId) && pellizco) { if (!dedos.size) pellizco = null; return; }
    if (!actual || (ev && ev.pointerId !== actual.id)) return;
    const viejo = actual, { h, c, w, p } = actual;
    /* La punta llega hasta donde se levantó el lápiz. */
    if (ev && esLibre(h) && p.length > 2 && ev.type === "pointerup") { const [x, y] = punto(ev).map(red); if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= 2) p.push(x, y); }
    actual = null;
    const vacia = !esLibre(h) && Math.hypot(p[2] - p[0], p[3] - p[1]) < 3;
    if (!vacia) { const t = { h, c, w, p }; if (agrega(simetria ? [t, { ...refleja(t), par: true }] : [t])) { const r = remoto.find(x => x.t === viejo); if (r) r.t = t; } }
    if (ev && ev.pointerType === "touch") cursor = null;
    pide();
  }
  function sale() { if (!actual) { cursor = null; pide(); } }
  vista.addEventListener("pointerdown", abajo);
  vista.addEventListener("pointermove", mueve);
  vista.addEventListener("pointerup", arriba);
  vista.addEventListener("pointercancel", arriba);
  vista.addEventListener("pointerleave", sale);
  hoja.addEventListener("wheel", rueda, { passive: false });

  /* ---------- los botones ---------- */
  function cierraPaneles(menos) {
    el.querySelectorAll(".jg-gb-grupo.abierto").forEach(g => { if (g !== menos) { g.classList.remove("abierto"); g.querySelector(".jg-gb-abre").setAttribute("aria-expanded", "false"); } });
  }
  function eligeHerr(h) {
    if (unTrazo && !esPincel(h)) return;
    herr = h;
    if (esPincel(h)) ultPincel = h; else if (esFigura(h)) ultFigura = h;
  }
  function accion(a) {
    if (a === "deshacer") deshacer();
    else if (a === "rehacer") rehacer();
    else if (a === "borrar") { if (visibles(trazos).length && !actual) { agrega([{ h: "x", c: "#000000", w: 1, p: [] }]); pide(); } }
    else if (a === "llena") { llena = !llena; if (!esFigura(herr) || herr === "l" || herr === "y") eligeHerr("r"); }
    else if (a === "espejo") simetria = !simetria;
    else if (a === "zoom") ponLupa(1, 0, 0);
  }
  function alClic(ev) {
    const b = ev.target.closest("button");
    if (!b || bloqueado) return;
    if (b.dataset.abre) {
      const g = b.parentElement, abre = !g.classList.contains("abierto");
      cierraPaneles(g); g.classList.toggle("abierto", abre); b.setAttribute("aria-expanded", abre);
      if (abre) eligeHerr(b.dataset.abre === "pinceles" ? ultPincel : ultFigura);
    } else if (b.dataset.h) { eligeHerr(b.dataset.h); cierraPaneles(); }
    else if (b.dataset.c) { color = b.dataset.c; if (!b.dataset.tono) tonosBase = color; if (herr === "e" || herr === "g") herr = ultPincel; }
    else if (b.dataset.acc) accion(b.dataset.acc);
    marcaBotones(); pide();
  }
  function alEntrar(ev) {
    if (ev.target === desliza) { grosor = aGrosor(Number(desliza.value)); if (herr === "f" || herr === "g") herr = ultPincel; }
    else if (ev.target.type === "color") { color = ev.target.value.toLowerCase(); if (herr === "e" || herr === "g") herr = ultPincel; }
    else return;
    ev.stopPropagation();
    marcaBotones();
  }
  /* El color a mano recién se vuelve la base de los tonos al cerrarse el
     selector: repintar la fila con él abierto lo cerraría. */
  function alCerrarColor(ev) { if (ev.target.type === "color") { tonosBase = color; marcaBotones(); } }
  function alTecla(ev) {
    if (!el.isConnected || bloqueado) return;
    const t = ev.target;
    if (t && (t.tagName === "TEXTAREA" || t.isContentEditable || (t.tagName === "INPUT" && t.type !== "range"))) return;
    const k = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && k === "z") { ev.preventDefault(); ev.shiftKey ? rehacer() : deshacer(); return; }
    if ((ev.ctrlKey || ev.metaKey) && k === "y") { ev.preventDefault(); rehacer(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (k === "[" || k === "]") grosor = aGrosor(Math.max(0, Math.min(100, deGrosor(grosor) + (k === "]" ? 8 : -8))));
    else if (k === "x" && !espejo && !unTrazo) simetria = !simetria;
    else if (TECLAS[k]) eligeHerr(TECLAS[k]);
    else return;
    marcaBotones(); pide();
  }
  el.addEventListener("click", alClic);
  el.addEventListener("input", alEntrar);
  el.addEventListener("change", alCerrarColor);
  document.addEventListener("keydown", alTecla);

  /* ---------- En vivo: lo que falta mandar ----------
     `remoto` es lo que los demás ya tienen, trazo por trazo y con cuántos
     puntos. `lote()` compara con lo que hay ahora y devuelve la diferencia
     (`{q, d, s}`, ver `redVivoGarabato`) o null. El trazo a medias también
     viaja: al terminarlo cambia de objeto, y `arriba` lo cambia aquí. */
  let remoto = trazos.map(t => ({ t, n: t.p.length }));
  function lote() {
    const local = trazos.slice();
    if (actual && esLibre(actual.h) && actual.p.length >= 4) local.push(actual);
    let i = 0;
    while (i < remoto.length && i < local.length && remoto[i].t === local[i]) i++;
    const q = remoto.length - i, van = [];
    let s = 0;
    const ult = i ? remoto[i - 1] : null;
    if (ult && ult.n < ult.t.p.length) { van.push({ ...ult.t, p: ult.t.p.slice(ult.n) }); s = 1; }
    for (const t of local.slice(i)) van.push(t);
    if (!q && !van.length) return null;
    remoto = local.map(t => ({ t, n: t.p.length }));
    const o = {};
    if (q) o.q = q;
    if (van.length) o.d = codificaTrazos(van);
    if (s) o.s = 1;
    return o;
  }

  const mira = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => marcaBotones()) : null;
  if (mira) mira.observe(hoja);
  compone(); marcaBotones(); marcaTinta();

  return {
    el,
    codigo,
    lote,
    vacio: () => !visibles(trazos).length,
    bloquear(si) { bloqueado = !!si; el.classList.toggle("bloqueado", bloqueado); actual = null; pide(); },
    destruir() {
      cancelAnimationFrame(raf);
      if (mira) mira.disconnect();
      document.removeEventListener("keydown", alTecla);
      el.remove();
    }
  };
}
