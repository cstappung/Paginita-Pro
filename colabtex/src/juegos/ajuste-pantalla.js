/* ---------- el ajuste a la pantalla en la pantalla completa de la sala ----------
   En `html.jg-inm` la sala ocupa la ventana entera, pero cada juego se
   pinta a lo ancho y no mira el alto: en un portátil o con el celular
   apaisado la mano, los botones o media mesa quedaban bajo el borde y había
   que hacer scroll para jugar; en un monitor grande, un tablero chico
   flotaba en medio de una pantalla vacía.

   Esto escala #jgHost hasta que el juego quepa justo en el alto. El motor
   (zoom, o max-width si el juego crece con el ancho) es el mismo de la
   pantalla completa del Solo Club: `juegos/club/ajuste.js`.

   Los juegos que ya se miden solos en pantalla completa (`SIN_AJUSTE`) no
   se tocan. Los que viven en un <iframe> (`MARCOS`) no se escalan (se vería
   borroso): su marco, que fuera de la pantalla completa mide `100vh - 120px`
   con un mínimo de 520-560 px, se estira o encoge hasta el borde de abajo
   de la ventana; con el celular apaisado ese mínimo dejaba medio juego fuera. */
import AjustePantalla from "../../../juegos/club/ajuste.js";
import { LLENO } from "./celular.js";

export const MARCOS = new Set(["yemas", "yemas2", "boxhead", "trastienda", "tulones", "hero", "haxball", "pinta", "worms", "clue", "cantapollo", "minigolf"]);
export const SIN_AJUSTE = new Set(["tetris", "basta", "topo", "garabato", "typerace", "uno", "mkw", "bt3", "tapitas", ...MARCOS]);
/* Cartas y dados: en el celular reparten ellos mismos el alto (juegos/celular.css, «Mesas de cartas y dados»). */
export const MESA_LLENA = new Set(["flip7", "cacho", "presidente", "spicy", "memazo"]);
/* El alto del marco: lo que queda desde su borde de arriba hasta el de abajo de la ventana. */
export const altoMarco = (altoVentana, arribaDelMarco) => Math.max(240, Math.round(altoVentana - arribaDelMarco - 8));

/* En el celular (html.jg-cel, celular.js) encoger todo hasta que cupiera hasta
   el historial dejaba Catan, Ajedrez o Flip 7 al 50 %, ilegibles. Ahí solo
   tiene que caber lo que se usa para jugar: lo secundario (historial, ayudas,
   lo marcado con data-cel-abajo) queda debajo, a un deslizamiento, y nunca se
   achica a menos de ZOOM_CEL. */
export const ZOOM_CEL = 0.82;
export const SECUNDARIO = "[data-cel-abajo]";
const enCel = () => document.documentElement.classList.contains("jg-cel");
/* Lo que ocupa lo secundario: solo cuenta lo que está al final, uno debajo de otro. */
function altoSecundario(host) {
  let alto = 0;
  for (const e of host.querySelectorAll(SECUNDARIO)) if (e.offsetParent && !e.parentElement.closest(SECUNDARIO)) alto += e.getBoundingClientRect().height;
  return alto;
}

export function crearAjuste({ host, pantalla, activo, juego }) {
  let propio = false, observador = null, espera = 0, anchoLleno = 0;
  const fuera = () => !activo() || SIN_AJUSTE.has(juego()) || (enCel() && (LLENO.has(juego()) || MESA_LLENA.has(juego())));
  /* Lo que sobra (o falta, negativo) bajo el juego. No vale `scrollHeight`
     solo, que nunca baja del alto de la ventana: no diría cuánto hueco queda
     para crecer. Se mide el borde de abajo del contenedor del juego más el
     relleno de abajo de la sala. */
  const medir = () => {
    const juegoEl = host.parentElement || host, caja = pantalla.getBoundingClientRect();
    const capa = juegoEl.parentElement, relleno = capa ? parseFloat(getComputedStyle(capa).paddingBottom) || 0 : 0;
    const abajo = juegoEl.getBoundingClientRect().bottom - caja.top + pantalla.scrollTop + relleno;
    let s = pantalla.clientHeight - abajo;
    if (pantalla.scrollHeight > pantalla.clientHeight) s = Math.min(s, pantalla.clientHeight - pantalla.scrollHeight);
    const bajo = enCel() ? altoSecundario(host) : 0;
    return { s: s + bajo, h: host.getBoundingClientRect().height - bajo };
  };
  const motor = AjustePantalla.crear({
    medir,
    aplicar(modo, x) {
      const zoom = modo === "zoom" && Math.abs(x - 1) >= 0.005;
      host.style.zoom = zoom ? String(x) : "";
      host.style.maxWidth = modo === "ancho" ? x + "px" : "";
      host.classList.toggle("jg-ajustado", zoom || modo === "ancho");
    },
    limites: () => {
      const lleno = anchoLleno || pantalla.clientWidth;
      return { zMin: enCel() ? ZOOM_CEL : undefined, zMax: AjustePantalla.zoomMaximo(pantalla.clientWidth), anchoLleno: lleno, anchoMin: Math.min(lleno, AjustePantalla.anchoMinimo(pantalla.clientWidth)) };
    },
    avisa() { propio = true; window.dispatchEvent(new Event("resize")); propio = false; }
  });

  /* El marco del juego (MARCOS) al alto que queda en la ventana. */
  let marco = null;
  function sueltaMarco() {
    if (!marco) return;
    marco.style.removeProperty("height"); marco.style.removeProperty("min-height");
    if (marco.dataset.altoPrevio) marco.style.height = marco.dataset.altoPrevio;
    if (marco.dataset.minPrevio) marco.style.minHeight = marco.dataset.minPrevio;
    delete marco.dataset.altoPrevio; delete marco.dataset.minPrevio;
    delete host.dataset.marco;
    marco = null;
  }
  function estiraMarco() {
    if (!activo() || !MARCOS.has(juego())) { sueltaMarco(); return; }
    const f = host.querySelector("iframe");
    if (f !== marco) { sueltaMarco(); marco = f; if (f) { f.dataset.altoPrevio = f.style.height || ""; f.dataset.minPrevio = f.style.minHeight || ""; } }
    if (!f || !f.offsetParent) return;
    host.dataset.marco = "1";
    const arriba = f.getBoundingClientRect().top - pantalla.getBoundingClientRect().top + pantalla.scrollTop;
    // En el celular, hasta el borde: solo se guarda el sitio de la barra del sistema.
    const alto = enCel() ? pantalla.clientHeight + 8 - (parseFloat(getComputedStyle(pantalla).paddingBottom) || 0) : pantalla.clientHeight;
    f.style.setProperty("height", altoMarco(alto, arriba) + "px", "important");
    f.style.setProperty("min-height", "0px", "important");
  }

  /* Desde cero: sin escala y vuelta a medir (al entrar, al rotar, al cambiar la ventana). */
  function reinicia() {
    motor.para();
    estiraMarco();
    if (fuera()) return;
    anchoLleno = Math.round(host.getBoundingClientRect().width);
    motor.empieza();
  }
  /* El juego repintó: el marco se vuelve a medir; un juego escalado se corrige solo si algo se salió. */
  function corrige() {
    clearTimeout(espera);
    if (activo() && MARCOS.has(juego())) { espera = setTimeout(estiraMarco, 150); return; }
    if (fuera() || motor.ocupado()) return;
    espera = setTimeout(() => { if (!fuera()) motor.corrige(); }, 250);
  }
  function quita() { clearTimeout(espera); motor.para(); sueltaMarco(); }

  const alCambiar = () => { if (!propio) reinicia(); };
  window.addEventListener("resize", alCambiar);
  if (typeof MutationObserver !== "undefined") {
    observador = new MutationObserver(corrige);
    observador.observe(host, { childList: true, subtree: true });
  }
  return {
    reinicia, quita,
    destruir() { quita(); window.removeEventListener("resize", alCambiar); if (observador) observador.disconnect(); }
  };
}
