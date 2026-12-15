/* El modo Navidad del salón: del 1 de diciembre al 1 de enero (los dos
   incluidos, hora del que mira) y se apaga solo el 2 de enero. Es el modo
   Halloween (halloween.js) con otra ropa, y funciona igual:

   Todo cuelga de un atributo en <html>, `data-navidad`:
     - "on"  → temporada y decoración encendida;
     - "off" → temporada, pero la persona la apagó (`jg.navidad` = "no");
     - sin atributo → fuera de temporada: la página es la de siempre.
   El atributo lo pone primero un script en línea del <head> de
   juegos.html, antes de pintar, y la piel entera está en el bloque «Modo
   Navidad» al final de su hoja, con todas las reglas bajo
   `html[data-navidad…]` o en piezas propias (`.jg-nv*`, `.nv-*`). Este
   módulo pone el decorado que necesita DOM (la nieve, el trineo, el pueblo
   nevado del fondo), la cinta del salón con la cuenta atrás, y vuelve a
   mirar el calendario a medianoche.

   `?navidad=1` / `?navidad=0` lo fuerzan para verlo fuera de temporada (o
   quitarlo), sin guardar nada. El script del <head> repite `enTemporada`
   en una línea; `tests/navidad.test.cjs` comprueba que digan lo mismo.

   Lo que se mueve (copos, trineo, luces) es HTML con transform/opacity: un
   SVG animado por dentro obliga a repintar el dibujo en cada cuadro. */

const CLAVE = "jg.navidad";

/* Diciembre entero y el 1 de enero (Año Nuevo). */
export function enTemporada(fecha) {
  const m = fecha.getMonth(), d = fecha.getDate();
  return m === 11 || (m === 0 && d === 1);
}

/* La cuenta atrás de la cinta: hasta Nochebuena, y después hasta Año Nuevo. */
export function cuentaNavidad(fecha) {
  const m = fecha.getMonth(), d = fecha.getDate();
  if (m === 0) return "¡Feliz Año Nuevo! Último día del modo Navidad";
  if (d === 24) return "¡Esta noche es Nochebuena!";
  if (d === 25) return "¡Feliz Navidad!";
  if (d === 31) return "¡Esta noche es Año Nuevo!";
  if (d > 25) { const n = 31 - d; return n === 1 ? "Mañana es la última noche del año" : `Faltan ${n} días para Año Nuevo`; }
  const n = 24 - d;
  return n === 1 ? "Mañana es Nochebuena: queda 1 noche" : `Faltan ${n} noches para Nochebuena`;
}

/* "on", "off" o "" a partir de la fecha, la elección guardada y la URL. */
export function estadoNavidad(fecha, guardado, busqueda) {
  const f = /[?&]navidad=([01])/.exec(busqueda || "");
  if (f) return f[1] === "1" ? (guardado === "no" ? "off" : "on") : "";
  if (!enTemporada(fecha)) return "";
  return guardado === "no" ? "off" : "on";
}

const leeGuardado = () => { try { return localStorage.getItem(CLAVE) || ""; } catch (e) { return ""; } };
const estadoAhora = () => estadoNavidad(new Date(), leeGuardado(), location.search);

function aplica(estado) {
  const r = document.documentElement;
  if (estado) r.dataset.navidad = estado;
  else delete r.dataset.navidad;
  /* El ícono de la pestaña también se viste (juegos.html). Halloween
     manda si los dos estuvieran encendidos a la vez (solo forzándolos). */
  if (r.dataset.halloween === "on") return;
  for (const l of document.querySelectorAll("link[data-favicon-nv]"))
    l.href = l.getAttribute(estado === "on" ? "data-favicon-nv" : "data-favicon");
}

/* ---- Piezas ---- */
/* El trineo con sus dos renos: un dibujo quieto, que cruza el cielo
   moviendo el elemento HTML que lo contiene. */
const RENO = x => `<g transform="translate(${x} 0)"><path d="M6 22c2-6 8-9 16-9h10l6-6 3 2-4 6c3 1 4 4 3 7l-3 1-1 7h-3l-1-6H14l-3 6H8l1-7c-2 0-3-1-3-1z"/><path d="M38 7l-2-5M38 7l4-4M40 6l3-5" fill="none" stroke-width="1.6" stroke-linecap="round" class="nv-cuerno"/></g>`;
const TRINEO = `<svg viewBox="0 0 230 44" aria-hidden="true"><g class="nv-sil">${RENO(118)}${RENO(160)}<circle cx="203.5" cy="12" r="2.6" class="nv-nariz"/>
  <path d="M118 25H96" fill="none" stroke-width="1.4" class="nv-rienda"/>
  <path d="M30 14h12l4-8c2-4 6-4 8 0l3 6h26c6 0 10 4 10 10v6c0 4-3 7-7 7H40c-8 0-12-6-12-12z"/>
  <path d="M24 40h70c5 0 8-2 10-6" fill="none" stroke-width="3" stroke-linecap="round" class="nv-patin"/>
  <path d="M50 12c0-6 4-10 9-10 4 0 7 3 7 7l6 3-6 2c-3 6-14 6-16-2z"/><path d="M60 0l10-2 2 5z" class="nv-gorro"/></g></svg>`;

/* El pueblo nevado del fondo: colinas, pinos, casas con las ventanas
   encendidas, la iglesia y un muñeco de nieve. Contra el borde de abajo,
   con la proporción del dibujo (como el cementerio de Halloween). */
const PINO = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-70l-16 26h8l-18 26h9L-38 4h34v14h8V4h34L18-18h9L9-44h8z"/>`;
const NIEVE_PINO = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-70l-7 11 4-1 3 3 3-3 4 1zM-15-26l-4 6 6-1 4 3 5-3 4 2 4-2 5 3 4-3 6 1-4-6zM-30-1l-6 5h72l-6-5-6 3-6-2-6 3-6-2-6 3-6-2-6 3-6-2z"/>`;
const CASA = (x, y, w, h) => `<path d="M${x} ${y}v-${h}l${w / 2}-${w * .45} ${w / 2} ${w * .45}v${h}z"/>`;
const PUEBLO = `<svg class="nv-pueblo" viewBox="0 30 1600 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="nvColina" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="0" y2="190"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs>
<path class="nv-colina2" fill="url(#nvColina)" d="M0 168C200 118 340 150 500 126s300-56 460-16 270 42 390 8 190-22 250-8v160H0z"/>
<g class="nv-sil">
${PINO(120, 200, 1.2)}${PINO(190, 206, .8)}${PINO(1330, 202, 1.1)}${PINO(1410, 208, .75)}${PINO(560, 204, .7)}${PINO(1500, 204, 1)}
${CASA(660, 206, 70, 46)}<path d="M700 140v-26h12v36z"/>
${CASA(860, 208, 56, 38)}${CASA(1060, 206, 64, 42)}
<path d="M760 206v-70l30-30 30 30v70zM784 106V64h12v42zM778 76h24v8h-24z"/>
</g>
<g class="nv-nevado">
${NIEVE_PINO(120, 200, 1.2)}${NIEVE_PINO(190, 206, .8)}${NIEVE_PINO(1330, 202, 1.1)}${NIEVE_PINO(1410, 208, .75)}${NIEVE_PINO(560, 204, .7)}${NIEVE_PINO(1500, 204, 1)}
<path d="M657 160l38-32 38 32-6 2-32-26-32 26zM857 170l31-26 31 26-5 2-26-21-26 21zM1057 167l35-29 35 29-5 2-30-24-30 24zM757 136l33-33 33 33-5 2-28-27-28 27z"/>
<path d="M0 206c160-28 300-18 470-6s330 22 520 2 330-24 610-4v62H0z"/>
<circle cx="980" cy="200" r="15"/><circle cx="980" cy="178" r="10"/><circle cx="980" cy="162" r="7"/>
</g>
<g class="nv-ventanas"><rect x="676" y="174" width="12" height="14" rx="2"/><rect x="704" y="174" width="12" height="14" rx="2"/><rect x="878" y="182" width="10" height="12" rx="2"/><rect x="1080" y="178" width="11" height="13" rx="2"/><rect x="1100" y="178" width="11" height="13" rx="2"/><path d="M782 206v-26a8 8 0 0 1 16 0v26z"/><circle cx="790" cy="140" r="6"/></g>
<g class="nv-adornos"><circle cx="972" cy="162" r="1.6"/><circle cx="986" cy="160" r="1.6"/><path d="M984 165l12 2-12 2z"/><circle cx="980" cy="178" r="1.6"/><circle cx="980" cy="186" r="1.6"/></g>
</svg>`;

/* Los copos: posiciones fijas (no aleatorias) para que el cielo no salte
   de una visita a otra. Unos chicos y rápidos, otros grandes y lentos. */
const COPOS = Array.from({ length: 34 }, (_, i) => {
  const x = (i * 29 + 7) % 100, t = 9 + (i % 7) * 2.4, r = -((i * 3.7) % t), s = .45 + ((i * 17) % 10) / 13, v = ((i % 5) - 2) * 3;
  return `<i class="nv-copo${i % 6 === 0 ? " grande" : ""}" style="--x:${x}vw;--t:${t.toFixed(1)}s;--r:${r.toFixed(1)}s;--s:${s.toFixed(2)};--v:${v}vw"></i>`;
}).join("");
const ESTRELLAS = Array.from({ length: 26 }, (_, i) => {
  const x = (i * 37 + 11) % 100, y = (i * 53 + 7) % 46, t = 1.2 + (i % 4) * .6;
  return `<i style="left:${x}%;top:${y}%;--t:${t}s;--r:-${(i * .7) % 3}s"></i>`;
}).join("");

function fondoHtml() {
  /* El trineo vuela en la capa de atrás: delante pasaba por encima de las
     pestañas y los títulos. */
  return `<div class="nv-aurora"><i></i><i></i></div><div class="nv-cielo">${ESTRELLAS}</div><div class="nv-luna"></div><div class="nv-trineo"><div class="nv-trineo-v">${TRINEO}<i class="nv-estela"></i></div></div>${PUEBLO}`;
}
function frenteHtml() {
  return `<div class="nv-nieve">${COPOS}</div>`;
}

/* El regalo de la cinta: se toca y pasa Santa en su trineo, «¡Jo, jo, jo!». */
const REGALO = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="20" width="34" height="24" rx="3" class="nv-caja"/><rect x="4" y="13" width="40" height="9" rx="2.5" class="nv-tapa"/><path d="M21 13h6v31h-6z" class="nv-cinta-r"/><path d="M24 13c-4-8-14-10-14-4 0 4 8 4 14 4zM24 13c4-8 14-10 14-4 0 4-8 4-14 4z" class="nv-lazo"/></svg>`;

/* La cinta del salón. Se escribe siempre que es temporada (también
   apagada) y el CSS elige qué cara enseñar. */
export function navidadHtml(fecha = new Date()) {
  if (typeof document === "undefined" || !document.documentElement.dataset.navidad) return "";
  return `<div class="jg-nv-cinta" role="note">
    <span class="nv-cinta-luces" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--i:${i % 5}"></i>`).join("")}</span>
    <button type="button" class="jg-nv-regalo" data-nv-jojo title="¿Qué habrá dentro?" aria-label="Regalo: tócalo">${REGALO}</button>
    <span class="jg-nv-txt"><b>Temporada navideña</b><span>${cuentaNavidad(fecha)}</span></span>
    <button type="button" class="jg-nv-cambia" data-nv-cambia><span class="nv-si">Apagar decoración</span><span class="nv-no">🎄 Encender Navidad</span></button>
  </div>`;
}

/* Santa cruza la pantalla al tocar el regalo, dejando estrellitas. */
function jojo() {
  if (matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const g = document.createElement("div");
  g.className = "nv-jojo";
  g.setAttribute("aria-hidden", "true");
  g.innerHTML = TRINEO + `<b>¡Jo, jo, jo!</b>` + Array.from({ length: 8 }, (_, i) => `<i style="--i:${i}"></i>`).join("");
  document.body.appendChild(g);
  g.addEventListener("animationend", e => { if (e.target === g) g.remove(); });
  setTimeout(() => g.remove(), 4500);
}

let montado = false;
export function montaNavidad() {
  if (montado || typeof document === "undefined") return;
  montado = true;
  aplica(estadoAhora());
  const fondo = document.createElement("div");
  fondo.className = "jg-nv-fondo";
  fondo.setAttribute("aria-hidden", "true");
  const frente = document.createElement("div");
  frente.className = "jg-nv";
  frente.setAttribute("aria-hidden", "true");
  const llena = () => {
    if (document.documentElement.dataset.navidad === "on" && !fondo.firstChild) {
      fondo.innerHTML = fondoHtml();
      frente.innerHTML = frenteHtml();
    }
  };
  llena();
  document.body.prepend(fondo);
  document.body.appendChild(frente);

  document.addEventListener("click", ev => {
    const t = ev.target.closest && ev.target.closest("[data-nv-jojo],[data-nv-cambia]");
    if (!t) return;
    if (t.hasAttribute("data-nv-jojo")) { jojo(); return; }
    const apagar = document.documentElement.dataset.navidad === "on";
    try { localStorage.setItem(CLAVE, apagar ? "no" : "si"); } catch (e) { /* vale para esta visita */ }
    aplica(apagar ? "off" : "on");
    llena();
  });

  /* A medianoche se vuelve a mirar el calendario: el 2 de enero se apaga
     sola aunque la pestaña siga abierta (y el 1 de diciembre se enciende). */
  const programa = () => {
    const ahora = new Date();
    const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 0, 0, 5);
    setTimeout(() => {
      aplica(estadoAhora());
      llena();
      if (!document.documentElement.dataset.navidad) document.querySelectorAll(".jg-nv-cinta").forEach(c => c.remove());
      programa();
    }, Math.min(manana - ahora, 2147483000));
  };
  programa();
}
