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
   módulo pone el decorado que necesita DOM (el valle nevado del fondo, la
   nieve y el trineo de la cabecera), la cinta del salón con la cuenta atrás, y vuelve a
   mirar el calendario a medianoche.

   `?navidad=1` / `?navidad=0` lo fuerzan para verlo fuera de temporada (o
   quitarlo), sin guardar nada. El script del <head> repite `enTemporada`
   en una línea; `tests/navidad.test.cjs` comprueba que digan lo mismo.

   Lo que se mueve (nieve, trineo, luces) es HTML con transform/opacity, y
   poco: cuatro capas de nieve en total, no un elemento por copo. */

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

/* ---- Piezas ----
   Los dibujos son fotos en 3D (colabtex/portadas3d/navidad/, salen en
   juegos/navidad/) y las pone el CSS: aquí solo van los huecos. */
const ESTRELLAS = Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;top:${(i * 53 + 7) % 97}%;opacity:${(.25 + (i * 7 % 10) / 14).toFixed(2)}"></i>`).join("");
/* La nieve de atrás va entre el valle y el contenido; delante, dos franjas
   angostas a los lados: un copo encima de un texto parecía una mancha. */
const FONDO = `<div class="nv-aurora"></div><div class="nv-cielo">${ESTRELLAS}</div><div class="nv-luna"></div><div class="nv-valle"></div>`;
const NIEVE = `<div class="nv-cae lejos"></div><div class="nv-cae cerca"></div>`;
const FRENTE = `<div class="nv-lado"><div class="nv-cae cerca"></div></div><div class="nv-lado d"><div class="nv-cae cerca"></div></div>`;

/* La cinta del salón. Se escribe siempre que es temporada (también
   apagada) y el CSS elige qué cara enseñar. */
export function navidadHtml(fecha = new Date()) {
  if (typeof document === "undefined" || !document.documentElement.dataset.navidad) return "";
  return `<div class="jg-nv-cinta" role="note">
    <button type="button" class="jg-nv-regalo" data-nv-jojo title="¿Qué habrá dentro?" aria-label="Regalo: tócalo"></button>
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
  g.innerHTML = `<b>¡Jo, jo, jo!</b>` + Array.from({ length: 8 }, (_, i) => `<i style="--i:${i}"></i>`).join("");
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
  const nieve = document.createElement("div");
  nieve.className = "jg-nv-nieve";
  nieve.setAttribute("aria-hidden", "true");
  const frente = document.createElement("div");
  frente.className = "jg-nv";
  frente.setAttribute("aria-hidden", "true");
  const llena = () => {
    if (document.documentElement.dataset.navidad === "on" && !fondo.firstChild) {
      fondo.innerHTML = FONDO;
      nieve.innerHTML = NIEVE;
      frente.innerHTML = FRENTE;
      /* El trineo cruza la cabecera por detrás de los botones. */
      const cab = document.querySelector(".head");
      if (cab) cab.insertAdjacentHTML("afterbegin", `<span class="nv-ruta" aria-hidden="true"><i></i></span>`);
    }
  };
  llena();
  document.body.prepend(fondo);
  /* Encima de la luz del salón (paisaje-salon.js), que así se pinta en la
     misma capa que el valle: entre la nieve y la página era otra pantalla
     entera que mezclar en cada cuadro. */
  (document.querySelector("body > .jg-ps-luz") || fondo).after(nieve);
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
