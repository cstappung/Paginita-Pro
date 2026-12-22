/* El paisaje del salón: un valle del sur (araucarias, un pudú, un lago) que
   sigue la hora del que mira y se tiñe del color del juego que tiene delante.

   Tres piezas, todas de adorno (`aria-hidden`, sin recibir clics):

   - **El valle** (`.jg-ps`), fijo detrás de la página. La hora pone
     `data-momento` en <html> (alba, dia, ocaso, noche) y el CSS elige los
     colores; el dibujo es uno solo y está quieto: un SVG que se anima por
     dentro obliga a recomponer la página en cada cuadro (salon.md,
     «Lobby performance»). En Navidad y Halloween no se ve: manda el
     decorado de la temporada.
   - **La luz** (`.jg-ps-luz`): dos capas que se cruzan por opacidad con el
     color de la novedad en pantalla, o el de la tarjeta bajo el cursor.
     Esta sí sigue en las temporadas.
   - **La gota** (`gota`): al tocar ▶ el color del juego crece desde el dedo
     y se abre sobre la pantalla siguiente. El enlace navega cuando la gota
     ya cubre (`TAPA` ms): si navegaba al tocar, el juego aparecía antes y
     la gota lo volvía a tapar.

   `momentoDelDia` y `saludoDe` son puras (tests/paisaje-salon.test.cjs). */

export function momentoDelDia(hora) {
  if (hora >= 6 && hora < 9) return "alba";
  if (hora >= 9 && hora < 18) return "dia";
  if (hora >= 18 && hora < 21) return "ocaso";
  return "noche";
}
export function saludoDe(hora) {
  if (hora >= 5 && hora < 12) return "Buenos días";
  if (hora >= 12 && hora < 20) return "Buenas tardes";
  return "Buenas noches";
}

/* Una araucaria adulta: tronco largo y desnudo, y la copa en paraguas arriba,
   en pisos de ramas planas. Va en el color de su loma. */
const PISO = (y, w, h) => `M${-w} ${y}c${w * .3} ${-h * .55} ${w * .62} ${-h} ${w} ${-h}s${w * .7} ${h * .45} ${w} ${h}c${-w * .34} ${-h * .3} ${-w * .6} ${h * .22} ${-w} ${h * .22}s${-w * .66} ${-h * .52} ${-w} ${-h * .22}z`;
const ARAUCARIA = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-3.4 0-2-132h4L3.4 0z${PISO(-92, 34, 13)}${PISO(-107, 42, 16)}${PISO(-123, 33, 15)}${PISO(-137, 18, 13)}"/>`;
const PUDU = `<path transform="translate(1318 330) scale(.62)" d="M0 0l3-22c-6-6-8-14-4-22 6-9 20-11 34-10 8 0 14-3 17-9l3-9 3 5 6-7-1 9c6 1 11 4 14 8-4 5-10 6-15 6-2 9-6 15-12 18l-1 33h-5l-3-26c-8 2-16 2-23 0L12 0H7l-1-14L4 0z"/>`;
const VALLE = `<svg class="ps-valle" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">
<path class="ps-l1" d="M0 190C120 120 210 96 300 130c70 26 110 20 190-40 60-44 118-40 176 8 70 58 130 70 214 34 96-42 170-92 270-52 84 34 120 84 214 60 90-22 150-60 236-34v314H0z"/>
<path class="ps-l2" d="M0 262c150-64 280-52 420-14 160 44 280 40 430-8 170-54 300-46 430-6 120 36 220 26 320-14v200H0z"/>
<g class="ps-l2">${ARAUCARIA(96, 238, .62)}${ARAUCARIA(158, 226, .46)}${ARAUCARIA(1216, 226, .5)}${ARAUCARIA(1492, 244, .58)}</g>
<path class="ps-agua" d="M470 330c120-26 420-34 640-10 70 8 96 20 60 32-130 40-560 44-700 12-52-12-52-24 0-34z"/>
<path class="ps-l3" d="M0 318c130-40 260-34 400 10 90 28 190 46 330 44 180-2 300-40 460-58 160-18 290 4 410 22v84H0z"/>
<g class="ps-l3">${ARAUCARIA(214, 316, 1.08)}${ARAUCARIA(58, 318, .8)}${ARAUCARIA(1432, 330, 1.16)}${ARAUCARIA(1548, 338, .82)}${PUDU}</g>
</svg>`;

const quieto = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

let capas = null, cara = 0, puesta = "", base = "", montado = false;

/* Cruza la luz hacia `color`. Solo se llama al cambiar de novedad o de
   tarjeta, así que no hay reloj ni cuadro propio. */
function cruza(color) {
  if (!capas || !color || color === puesta) return;
  puesta = color;
  cara = 1 - cara;
  capas[cara].style.setProperty("--luz", color);
  capas[cara].classList.add("on");
  capas[1 - cara].classList.remove("on");
}
/* La novedad en pantalla pone la luz de fondo. */
export function luzDeBase(color) { base = color || base; cruza(base); }

const TAPA = 230;
function gota(x, y, color) {
  const d = document.createElement("div");
  d.className = "jg-ps-gota";
  d.setAttribute("aria-hidden", "true");
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
  d.style.cssText = `left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;background:${color}`;
  document.body.appendChild(d);
  const a = d.animate([
    { transform: "scale(.02)", opacity: 1, easing: "cubic-bezier(.5,0,.2,1)" },
    { transform: "scale(1)", opacity: 1, offset: .36 },
    { transform: "scale(1)", opacity: 1, offset: .5 },
    { transform: "scale(1)", opacity: 0 }
  ], { duration: 640, fill: "forwards" });
  const fuera = () => d.remove();
  a.onfinish = fuera; a.oncancel = fuera;
  setTimeout(fuera, 1500);   // una pestaña que se esconde a medio camino no la deja puesta
}

export function montaPaisaje() {
  if (montado || typeof document === "undefined") return;
  montado = true;
  const raiz = document.documentElement;
  const hora = () => { raiz.dataset.momento = momentoDelDia(new Date().getHours()); };
  hora();
  setInterval(hora, 5 * 60000);

  const fondo = document.createElement("div");
  fondo.className = "jg-ps";
  fondo.setAttribute("aria-hidden", "true");
  fondo.innerHTML = `<i class="ps-astro"></i>${VALLE}`;
  const luz = document.createElement("div");
  luz.className = "jg-ps-luz";
  luz.setAttribute("aria-hidden", "true");
  luz.innerHTML = "<i></i><i></i>";
  capas = [...luz.children];
  /* Va el primero de <body>: las capas de las temporadas (z-index:-1
     también) se ponen antes y la luz queda encima de ellas. */
  document.body.prepend(fondo, luz);
  if (base) { const c = base; puesta = ""; cruza(c); }

  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.addEventListener("pointerover", ev => {
      const t = ev.target.closest && ev.target.closest(".jg-mn");
      cruza(t ? t.style.getPropertyValue("--c") : base);
    }, { passive: true });
  }
  document.addEventListener("click", ev => {
    if (ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || quieto()) return;
    const a = ev.target.closest && ev.target.closest(".jg-mn-ya,a.jg-tj-abre,a.jg-ban-jugar");
    if (!a || !/^#/.test(a.getAttribute("href") || "")) return;
    ev.preventDefault();
    const destino = a.getAttribute("href");
    setTimeout(() => { location.hash = destino; }, TAPA);
    const c = a.closest("[style*='--c']");
    const r = a.getBoundingClientRect();
    gota(ev.clientX || r.left + r.width / 2, ev.clientY || r.top + r.height / 2, (c && c.style.getPropertyValue("--c")) || "#7042df");
  });
}
