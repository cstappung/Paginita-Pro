/*
 * El salón: las miniaturas de los juegos y su ficha.
 *
 * Una miniatura es la misma pieza para un juego de un jugador y para uno
 * multijugador; lo que la distingue a simple vista es la **insignia de
 * modo** de la portada (una persona y «1 jugador», o dos personas y
 * «2–10 jugadores», cada una en su color), no un diseño distinto. Debajo
 * de esa insignia van las etiquetas **«Celular»** y **«PC»**, según dónde
 * se pueda jugar (`plataformas`). Los datos (qué es nuevo, qué está
 * bloqueado, dónde se juega) los decide `salon-datos.js` —y lo último, el
 * código de cada juego leído en el build—; aquí solo se pinta y se toca.
 *
 * Cómo se toca, y por qué así:
 *
 * - **Tocar la tarjeta abre la ficha; nunca juega ni abre una sala.**
 *   Abrir una sala tiene consecuencias (aparece en la lista de todos y se
 *   anuncia en Discord), así que no puede ocurrir por un roce del pulgar
 *   al hacer scroll. La ficha trae todo lo que la tarjeta no cabe: las
 *   opciones, las salas que esperan de ese juego, el manual, el podio.
 * - **▶ juega ya**, y solo existe en los de un jugador: ahí no hay nada
 *   que decidir antes ni nada que se pueda romper. Es un enlace de
 *   verdad, así que el clic central o «abrir en otra pestaña» funcionan.
 * - **Mantener presionado abre la misma ficha** (con una vibración
 *   corta). No hay acciones escondidas detrás de un gesto: quien lo
 *   intenta por costumbre encuentra lo mismo que con un toque, y el
 *   navegador no saca su menú de «guardar imagen» sobre la portada.
 * - **En el móvil la ficha es una hoja que sube desde abajo** (modal, se
 *   cierra con ✕, tocando fuera o arrastrándola hacia abajo) y sus
 *   botones quedan al pie, donde llega el pulgar. **En el escritorio es
 *   un panel a la derecha que no tapa el catálogo**: se puede ir tocando
 *   tarjetas y la ficha cambia, y la tarjeta elegida queda marcada.
 *
 * `crearSalon(ctx)` devuelve `{tarjeta, enganchar, abre, cierra,
 * refresca, abiertaPara}`; `ctx` trae lo que vive en `juegos-main.js`
 * (el arte de las portadas, las salas abiertas, crear y entrar, el login).
 */
import { activaCapturas, capturasHtml } from "./capturas.js";
import { fotoPortada } from "./portadas-foto.js";
import { bloqueado, practicaDe, SALAS_EN_BETA } from "./salon-datos.js";
import { parecidos } from "./ficha-datos.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Los iconos de modo son SVG y no emoji: cada sistema pinta 👤 de un
   tamaño y color distinto, y la insignia tiene que leerse igual en todas. */
export const ICONO_SOLO = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="4.8" r="3" fill="currentColor"/><path d="M2.4 14.6c.6-3.3 2.8-5.2 5.6-5.2s5 1.9 5.6 5.2z" fill="currentColor"/></svg>';
export const ICONO_MULTI = '<svg viewBox="0 0 20 16" aria-hidden="true"><circle cx="13.6" cy="4.4" r="2.5" fill="currentColor" opacity=".7"/><path d="M11 9.6c3.4-1 7.1.6 7.6 4.9h-5.2z" fill="currentColor" opacity=".7"/><circle cx="7" cy="4.8" r="3" fill="currentColor"/><path d="M1.4 14.6c.6-3.3 2.8-5.2 5.6-5.2s5 1.9 5.6 5.2z" fill="currentColor"/></svg>';
const ICONO_BOTS = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="4.5" width="11" height="9" rx="2.5" fill="currentColor"/><circle cx="6" cy="9" r="1.3" fill="#fff"/><circle cx="10" cy="9" r="1.3" fill="#fff"/><path d="M8 4.5V2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="1.6" r="1.1" fill="currentColor"/></svg>';
/* Las etiquetas «Celular» y «PC»: un teléfono y una pantalla dibujados, por
   la misma razón que los iconos de modo (📱 cambia de forma y color en cada
   sistema). */
export const ICONO_MOVIL = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.2" y="1.4" width="7.6" height="13.2" rx="1.9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.8 3.4h2.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="8" cy="12.1" r=".95" fill="currentColor"/></svg>';
export const ICONO_PC = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.6" y="2.6" width="12.8" height="8.4" rx="1.3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 13.6h5M8 11v2.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
export const CANDADO = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.8" fill="currentColor"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';

/* Dónde se juega, en una sola píldora: «Celular · PC» si va en los dos, o
   solo «PC» cuando pide teclado. La lee también la tarjeta de Novedades. Lo
   decide `CONTROLES` (generado leyendo el código de cada juego), no esta
   vista. */
export function plataformas(e) {
  if (!e.movil && !e.pc) return "";
  return `<span class="jg-mn-plat" aria-hidden="true" title="${esc(dondeSeJuega(e))}">` +
    (e.movil ? `<i class="cel">${ICONO_MOVIL}Celular</i>` : "") +
    (e.pc ? `<i class="pc">${ICONO_PC}PC</i>` : "") + "</span>";
}
/* El sello de dónde se juega en la tarjeta del salón: solo cuando dice algo.
   Casi todos se juegan en el celular y en el PC, y la píldora «Celular · PC»
   repetida en cada tarjeta no distinguía nada; ahora la tarjeta solo avisa
   la excepción («Solo PC», o «Solo celular» si algún día hay uno). La ficha y
   las novedades siguen diciéndolo siempre (`plataformas`, `dondeSeJuega`). */
export function selloPlataforma(e) {
  if (e.pc && !e.movil) return `<span class="jg-mn-plat solo-pc">${ICONO_PC}Solo PC</span>`;
  if (e.movil && !e.pc) return `<span class="jg-mn-plat solo-cel">${ICONO_MOVIL}Solo celular</span>`;
  return "";
}
/* Lo mismo en una frase, para lectores de pantalla y la ficha. */
export const dondeSeJuega = e => e.movil && e.pc ? "Se juega en el celular y en el PC"
  : e.movil ? "Se juega en el celular" : e.pc ? "Solo en PC" : "";

/* Lo que dice la insignia, corto en la portada y largo para el lector de
   pantalla, que no ve los colores. */
/* `pal` es la palabra que sobra en una tarjeta estrecha: con el icono de dos
   personas, «2–10» ya se lee como jugadores, y entero no cabía junto a ★. */
const insignia = e => e.modo === "multi"
  ? { ico: ICONO_MULTI, corto: e.cupo, pal: "jugadores", largo: `Multijugador, ${e.cupo.replace("–", " a ")} jugadores` }
  : e.modo === "bots"
    ? { ico: ICONO_BOTS, corto: "Contra bots", largo: "Un jugador, contra bots" }
    : { ico: ICONO_SOLO, corto: "1 jugador", largo: "Un jugador" };

export function crearSalon(ctx) {
  let capa = null, ficha = null, actual = null, origen = null, cerrando = 0;
  const elegidas = new Map();   // juego → opciones elegidas (y guardadas en localStorage: ver `opsActuales`)
  const movil = () => matchMedia("(max-width: 720px)").matches;

  /* ---------- la miniatura ---------- */

  /* El arte de la portada: la foto de su juego (portadas-foto.js); una
     práctica con bots usa la de su sala. Sin foto —un juego recién llegado
     o uno oculto— queda `ctx.arteSala` o, si no, el nombre sobre su color. */
  function arte(e, pista = "", lema = "", miniatura = true) {
    const p = pista || lema ? `<span class="jg-mn-pista">${lema ? `<span class="jg-mn-frase">${lema}</span>` : ""}${pista ? `<b>${esc(pista)}</b>` : ""}</span>` : "";
    const id = e.modo === "bots" ? e.juego : e.id, foto = fotoPortada(id, { miniatura }), propia = foto ? "" : ctx.arteSala(id);
    if (foto || propia) return `<span class="jg-mn-arte${foto ? " con-foto" : ` jg-portada jg-portada-${id}`}" aria-hidden="true">${foto || propia}${p}</span>`;
    return `<span class="jg-mn-arte jg-mn-sp" style="background:color-mix(in srgb,${esc(e.color)} 60%,#1a1030)" aria-hidden="true"><strong>${esc(e.nombre)} <span>${esc(e.icono)}</span></strong>${p}</span>`;
  }

  /* Un multijugador «trabajando para usted» (SALAS_EN_OBRA de salon-datos.js,
     a través de ctx: `?salasObra=0` lo apaga para probar): {solo} o null. */
  const enObra = e => (e && e.modo === "multi" && ctx.enObra && ctx.enObra(e.id)) || null;
  /* Un multijugador con sus salas en beta (SALAS_EN_BETA): abiertas para todos, con el cartel «🧪 Beta» */
  const salasBeta = e => !!(e && e.modo === "multi" && SALAS_EN_BETA[e.id]);

  /* `f` son las marcas de este momento: nuevo, más jugado, salas que
     esperan, invitado, ancha (el destacado de su grupo). La tarjeta no
     guarda estado: se repinta entera.
     Los sellos de la portada solo dicen lo que distingue a ESTE juego: el
     cupo de un multijugador, «Contra bots», «Reto diario», «Solo PC». Los que
     llevaban todas («1 jugador» en el carrusel de un jugador, «Celular · PC»,
     «🏆 Ranking») ya los dice la sección y no se leían (dic 2026). El lector
     de pantalla sigue oyendo todo en la etiqueta. */
  function tarjeta(e, f = {}) {
    const bloq = bloqueado(e, f.invitado), ins = insignia(e), obra = enObra(e);
    const meta = e.modo === "multi"
      ? `<span>${esc(e.genero)}</span>${f.salas ? `<span class="jg-mn-vivo"><i aria-hidden="true"></i>${f.salas} ${f.salas === 1 ? "sala" : "salas"}</span>` : `<span>${e.grupo ? "En grupo" : "Duelo"}</span>`}`
      : `<span>${esc(e.genero)}</span>${e.modo !== "bots" && e.ranking === false ? "<span>Sin ranking</span>" : ""}`;
    const clases = ["jg-mn", obra ? "obra" : "", f.nuevo ? "nuevo" : "", bloq ? "bloq" : "", f.top ? "top" : "", f.ancha ? "ancha" : "", actual && actual.id === e.id ? "sel" : ""].filter(Boolean).join(" ");
    const etiqueta = `${e.nombre}. ${ins.largo}.${e.movil || e.pc ? " " + dondeSeJuega(e) + "." : ""}${e.modo === "solo" && e.diario ? " Reto diario." : ""}${obra ? " Trabajando para usted." : ""}${e.beta ? " Beta cerrada." : salasBeta(e) ? " Beta." : ""}${bloq ? " Requiere cuenta." : ""}${f.nuevo ? " Nuevo." : ""} Ver detalles`;
    /* Arriba a la izquierda, apilados: el modo si dice algo y luego la excepción de plataforma. */
    const modo = e.modo === "solo"
      ? (e.diario ? '<span class="jg-mn-modo m-diario">📅 Reto diario</span>' : "")
      : `<span class="jg-mn-modo m-${e.modo}">${ins.ico}${esc(ins.corto)}${ins.pal ? `<span class="jg-mn-pal">${ins.pal}</span>` : ""}</span>`;
    const sellos = modo + selloPlataforma(e);
    /* Al pasar el ratón: la frase del juego sobre la portada, y en los
       multijugador lo que pasa al tocar. La ancha la lleva siempre a la vista. */
    const lema = esc(typeof e.lema === "function" ? e.lema() : e.lema || "");
    const pista = obra ? "🚧 Trabajando para usted" : !bloq && e.modo === "multi" ? "Ver opciones y abrir sala →" : "";
    return `
      <article class="${clases}" data-id="${esc(e.id)}" data-modo="${e.modo}" data-movil="${e.movil ? 1 : 0}" data-grupo="${e.modo === "multi" ? (e.grupo ? "grupo" : "duelo") : ""}" style="--c:${esc(e.color)}">
        <button class="jg-mn-abre" type="button" aria-haspopup="dialog" aria-expanded="${!!(actual && actual.id === e.id)}" aria-label="${esc(etiqueta)}">
          ${arte(e, pista, f.ancha || bloq ? "" : lema)}
          <span class="jg-mn-txt"><b class="jg-mn-nombre">${esc(e.nombre)}</b><span class="jg-mn-meta">${meta}</span>${f.ancha && lema ? `<span class="jg-mn-lema">${lema}</span>` : ""}</span>
        </button>
        ${sellos ? `<span class="jg-mn-sellos" aria-hidden="true">${sellos}</span>` : ""}
        ${obra ? '<span class="jg-mn-etq obra" aria-hidden="true">🚧 Trabajando para usted</span>' : e.beta || salasBeta(e) ? '<span class="jg-mn-etq beta" aria-hidden="true">🧪 Beta</span>' : f.nuevo ? '<span class="jg-mn-etq" aria-hidden="true">Nuevo</span>' : f.top ? '<span class="jg-mn-etq top" aria-hidden="true">★<span> Más jugado</span></span>' : ""}
        ${bloq ? `<span class="jg-mn-candado" aria-hidden="true">${CANDADO}<b>Requiere cuenta</b></span>` : ""}
        ${e.modo !== "multi" && !bloq ? `<a class="jg-mn-ya" href="${esc(e.ruta || e.url)}" aria-label="Jugar ya a ${esc(e.nombre)}" title="Jugar ya"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6c0 .5.6.8 1 .5l7.2-4.8a.6.6 0 0 0 0-1L6 2.7c-.4-.3-1 0-1 .5z" fill="currentColor"/></svg></a>` : ""}
      </article>`;
  }

  /* ---------- «Tus juegos»: la miniatura chica ----------
     La fila de arriba del salón (juegos/tus-juegos.js) es un atajo, así
     que su miniatura hace lo más corto: un juego de un jugador **se juega
     al tocarla** (es el enlace del ▶, el mismo que la tarjeta grande) y un
     multijugador, o lo que pide cuenta, **abre su ficha**, porque abrir
     una sala nunca ocurre de un toque. `f.fav`: lleva ⭐; `f.cuando`: «hace
     2 h». La portada va quieta (`.jg-tj` apaga sus animaciones). */
  function mini(e, f = {}) {
    const bloq = bloqueado(e, f.invitado) || !!enObra(e);
    const juega = e.modo !== "multi" && !bloq;
    const sub = f.fav ? "★ Favorito" : f.cuando || (e.modo === "multi" ? "Multijugador" : "1 jugador");
    const etiqueta = `${e.nombre}.${f.fav ? " Favorito." : ""}${f.cuando ? " Jugado " + f.cuando + "." : ""} ${juega ? "Jugar ya" : "Ver detalles"}`;
    const dentro = `${arte(e).replace("jg-mn-arte", "jg-mn-arte jg-tj-arte")}${juega ? `<span class="jg-tj-ya" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M5 3.2v9.6c0 .5.6.8 1 .5l7.2-4.8a.6.6 0 0 0 0-1L6 2.7c-.4-.3-1 0-1 .5z" fill="currentColor"/></svg></span>` : ""}${f.fav ? '<span class="jg-tj-estrella" aria-hidden="true">★</span>' : ""}
          <span class="jg-tj-txt"><b>${esc(e.nombre)}</b><small>${esc(sub)}</small></span>`;
    return `<li class="jg-tj${f.fav ? " fav" : ""}${bloq ? " bloq" : ""}" data-id="${esc(e.id)}" data-modo="${e.modo}" style="--c:${esc(e.color)}">${juega
      ? `<a class="jg-tj-abre" href="${esc(e.ruta || e.url)}" aria-label="${esc(etiqueta)}">${dentro}</a>`
      : `<button class="jg-tj-abre" type="button" data-tj-ficha aria-haspopup="dialog" aria-label="${esc(etiqueta)}">${dentro}</button>`}</li>`;
  }

  /* ---------- tocar ---------- */

  /* Un solo escuchador por raíz: las tarjetas se repintan enteras y no
     hay que volver a enganchar nada. */
  function enganchar(raiz) {
    let pulsado = null, reloj = 0, x0 = 0, y0 = 0, largo = false;
    const suelta = () => { clearTimeout(reloj); pulsado = null; };
    raiz.addEventListener("pointerdown", ev => {
      const b = ev.target.closest(".jg-mn-abre");
      if (!b || ev.pointerType === "mouse") return;
      pulsado = b; largo = false; x0 = ev.clientX; y0 = ev.clientY;
      clearTimeout(reloj);
      reloj = setTimeout(() => {
        if (!pulsado) return;
        largo = true;
        try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* sin vibración */ }
        abre(pulsado.closest(".jg-mn").dataset.id, pulsado);
        suelta();
      }, 450);
    });
    /* Moverse más de unos píxeles es hacer scroll, no mantener presionado. */
    raiz.addEventListener("pointermove", ev => { if (pulsado && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) suelta(); });
    raiz.addEventListener("pointerup", suelta);
    raiz.addEventListener("pointercancel", suelta);
    raiz.addEventListener("contextmenu", ev => { if (ev.target.closest(".jg-mn") && matchMedia("(pointer: coarse)").matches) ev.preventDefault(); });
    vigilaPortadas(raiz);
    raiz.addEventListener("click", ev => {
      const b = ev.target.closest(".jg-mn-abre");
      if (!b) return;
      /* El clic que llega al soltar después de mantener presionado ya
         abrió la ficha: no la vuelve a cerrar y abrir. */
      if (largo) { largo = false; return; }
      const id = b.closest(".jg-mn").dataset.id;
      if (actual && actual.id === id && !movil()) { cierra(); return; }
      abre(id, b);
    });
  }

  /* Las portadas que se animan solas (el mar de Catan, el temblor de Chain
     Reaction, el brillo de «Nuevo») se pausan mientras su tarjeta no está
     en pantalla (`.dormida`): cada cuadro de un SVG animado obliga al
     navegador a recomponer la página entera, se vea o no. Las tarjetas se
     repintan enteras, así que un MutationObserver vigila las nuevas. */
  function vigilaPortadas(raiz) {
    if (typeof IntersectionObserver !== "function" || typeof MutationObserver !== "function") return;
    const vista = new IntersectionObserver(es => {
      for (const e of es) e.target.classList.toggle("dormida", !e.isIntersecting);
    }, { rootMargin: "120px" });
    const mira = () => raiz.querySelectorAll(".jg-mn:not([data-vigilada])").forEach(m => { m.dataset.vigilada = ""; vista.observe(m); });
    new MutationObserver(ms => {
      for (const m of ms) for (const n of m.removedNodes)
        if (n.nodeType === 1) for (const t of n.matches(".jg-mn") ? [n] : n.querySelectorAll(".jg-mn")) vista.unobserve(t);
      mira();
    }).observe(raiz, { childList: true, subtree: true });
    mira();
  }

  /* ---------- la ficha ---------- */

  function construye() {
    capa = document.createElement("div");
    capa.className = "jg-hoja-capa";
    capa.hidden = true;
    capa.innerHTML = '<section class="jg-hoja" role="dialog" aria-labelledby="jgFichaT" tabindex="-1"></section>';
    document.body.appendChild(capa);
    ficha = capa.firstElementChild;
    /* Tocar el fondo cierra (solo existe en el móvil). */
    capa.addEventListener("click", ev => { if (ev.target === capa) cierra(); });
    ficha.addEventListener("click", alClic);
    ficha.addEventListener("change", ev => { if (actual && ev.target.matches("select[data-sel]")) cambiaOp(ev.target.dataset.sel, ev.target.value); });
    ficha.addEventListener("toggle", ev => { if (ev.target.matches && ev.target.matches(".jg-op-mas")) masAbierto = ev.target.open; }, true);
    arrastre();
  }

  /* Los escuchadores del documento se ponen una vez por salón, no por
     ficha construida, y no hacen nada mientras no haya ficha abierta. */
  const abierta = () => !!(capa && !capa.hidden && actual);
  document.addEventListener("keydown", ev => {
    if (!abierta()) return;
    /* Escape lo atiende primero el manual si está abierto encima. */
    if (ev.key === "Escape" && !document.querySelector(".jg-reglas-capa")) { ev.preventDefault(); cierra(); return; }
    if (ev.key === "Tab" && movil()) atrapa(ev);
  });
  /* En el escritorio el panel no es modal: un clic fuera de él y fuera
     de una tarjeta (que lo cambiaría) lo cierra. */
  document.addEventListener("pointerdown", ev => {
    if (!abierta() || movil() || ficha.contains(ev.target) || ev.target.closest(".jg-mn, .jg-reglas-capa, .jg-modal-capa, .jg-fin-capa, .rp-fab, .rp-modal")) return;
    cierra(false);
  });

  /* El foco no sale de la hoja mientras es modal. */
  function atrapa(ev) {
    const f = [...ficha.querySelectorAll("button:not([disabled]), a[href], select, summary, [tabindex]:not([tabindex='-1'])")].filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && (document.activeElement === a || document.activeElement === ficha)) { ev.preventDefault(); z.focus(); }
    else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
  }

  /* Arrastrar la hoja hacia abajo desde su cabecera la cierra, como
     cualquier hoja del sistema; soltarla antes de 90 px la devuelve. */
  function arrastre() {
    let y0 = null, dy = 0;
    ficha.addEventListener("pointerdown", ev => {
      if (!movil() || !ev.target.closest(".jg-hoja-asa, .jg-hoja-arte")) return;
      y0 = ev.clientY; dy = 0;
      ficha.setPointerCapture(ev.pointerId);
      ficha.classList.add("arrastra");
    });
    ficha.addEventListener("pointermove", ev => {
      if (y0 == null) return;
      dy = Math.max(0, ev.clientY - y0);
      ficha.style.transform = `translateY(${dy}px)`;
    });
    const fin = () => {
      if (y0 == null) return;
      y0 = null;
      ficha.classList.remove("arrastra");
      ficha.style.transform = "";
      if (dy > 90) cierra();
    };
    ficha.addEventListener("pointerup", fin);
    ficha.addEventListener("pointercancel", fin);
  }

  /* ---------- las opciones de la sala ----------
     Cada juego describe las suyas en `OPCIONES` (juegos-main.js) y aquí
     se pintan con el control que les queda mejor: botones segmentados si
     son pocas y cortas, un − n + para la gente, un desplegable si son
     muchas. Lo que se elige vive en `ops` (todas las claves, también las
     que no se ven) y se guarda por juego en `localStorage`, así que la
     próxima sala sale como la última. Encima van las configuraciones
     rápidas (`ctx.rapidas`) y debajo, plegado, lo menos usado.
     - `o.si(ops)`: la opción solo se muestra si aplica a lo ya elegido
       (el mapa de zombis solo en zombis). Escondida sigue mandando su
       valor, que el motor ignora.
     - `valor.si(ops)`: igual, para un valor suelto; si el elegido deja de
       valer, pasa al primero que sí.
     - `o.avanzada`: va dentro de «Más ajustes». `o.ayuda(ops)`: una línea
       bajo el control. `valor.c`: el texto corto del botón (`t` queda de
       título y es el que lee Discord). */
  const GUARDA = id => "jg.ops." + id;
  const opsDe = id => ctx.opciones(id).filter(o => !o.oculta);
  const porDe = o => o.por != null ? o.por : o.valores[0].v;
  const mismo = (a, b) => String(a) === String(b);
  const vale = (x, ops) => !x.si || x.si(ops);
  const visible = (o, ops) => !o.si || o.si(ops);
  /* Deja `ops` en valores que existen y aplican, en el orden de la tabla
     (una opción puede depender de la anterior). */
  function sana(id, ops) {
    const out = {};
    for (const o of opsDe(id)) {
      let v = ops[o.clave];
      let hit = o.valores.find(x => mismo(x.v, v));
      if (!hit) hit = o.valores.find(x => mismo(x.v, porDe(o))) || o.valores[0];
      out[o.clave] = hit.v;
    }
    for (const o of opsDe(id)) {
      const hit = o.valores.find(x => mismo(x.v, out[o.clave]));
      if (!vale(hit, out)) out[o.clave] = (o.valores.find(x => vale(x, out)) || o.valores[0]).v;
    }
    return out;
  }
  function opsActuales(id) {
    if (!elegidas.has(id)) {
      let guardadas = {};
      try { guardadas = JSON.parse(localStorage.getItem(GUARDA(id)) || "{}") || {}; } catch (err) { guardadas = {}; }
      elegidas.set(id, sana(id, guardadas));
    }
    return elegidas.get(id);
  }
  function ponOps(id, ops) {
    const limpias = sana(id, ops);
    elegidas.set(id, limpias);
    try { localStorage.setItem(GUARDA(id), JSON.stringify(limpias)); } catch (err) { /* sin almacenamiento: dura la visita */ }
    return limpias;
  }
  function leeOps() {
    return actual && actual.modo === "multi" ? Object.assign({}, opsActuales(actual.id)) : {};
  }
  const rapidasDe = id => (ctx.rapidas && ctx.rapidas(id)) || [];
  const rapidaEn = (id, ops) => rapidasDe(id).find(r => Object.keys(r.ops).every(k => mismo(r.ops[k], ops[k])));
  const corto = x => x.c || x.t;

  function control(o, ops) {
    const v = ops[o.clave], vals = o.valores.filter(x => vale(x, ops));
    const tipo = o.control || (o.clave === "cupo" && vals.length > 4 && vals.every(x => typeof x.v === "number") ? "pasos"
      : vals.length <= 4 && vals.every(x => corto(x).length <= 18) ? "seg"
      : vals.length <= 6 && vals.every(x => corto(x).length <= 11) ? "seg" : "lista");
    const nom = esc(o.etiqueta);
    if (tipo === "pasos") {
      const i = vals.findIndex(x => mismo(x.v, v)), x = vals[i];
      const [n, ...resto] = String(x.t).split(" ");
      return `<div class="jg-op-pasos" role="group" aria-label="${nom}">
        <button type="button" data-k="${esc(o.clave)}" data-paso="-1" aria-label="Menos"${i <= 0 ? " disabled" : ""}>−</button>
        <output aria-live="polite"><b>${esc(n)}</b> ${esc(resto.join(" "))}</output>
        <button type="button" data-k="${esc(o.clave)}" data-paso="1" aria-label="Más"${i >= vals.length - 1 ? " disabled" : ""}>+</button></div>`;
    }
    if (tipo === "seg") {
      return `<div class="jg-op-seg${vals.length > 4 ? " muchos" : ""}" role="radiogroup" aria-label="${nom}">${vals.map(x => {
        const on = mismo(x.v, v);
        return `<button type="button" role="radio" aria-checked="${on}" class="${on ? "on" : ""}" data-k="${esc(o.clave)}" data-v="${esc(x.v)}"${x.c ? ` title="${esc(x.t)}"` : ""}>${esc(corto(x))}</button>`;
      }).join("")}</div>`;
    }
    return `<select data-sel="${esc(o.clave)}" aria-label="${nom}">${vals.map(x =>
      `<option value="${esc(x.v)}"${mismo(x.v, v) ? " selected" : ""}>${esc(x.t)}</option>`).join("")}</select>`;
  }
  function fila(o, ops) {
    const ayuda = o.ayuda ? o.ayuda(ops) : "";
    return `<div class="jg-op" data-fila="${esc(o.clave)}"><span class="jg-op-et">${esc(o.etiqueta)}</span>${control(o, ops)}${ayuda ? `<small class="jg-op-ayuda">${esc(ayuda)}</small>` : ""}</div>`;
  }

  /* Las opciones de la sala, ya desplegadas: en la ficha hay sitio, y
     plegarlas otra vez detrás de un «Opciones» sería un paso de más. */
  let masAbierto = false;
  function opcionesHtml(e) {
    const todas = opsDe(e.id);
    if (!todas.length) return "";
    const ops = opsActuales(e.id);
    const vis = todas.filter(o => !o.enRapidas && visible(o, ops));
    const base = vis.filter(o => !o.avanzada), mas = vis.filter(o => o.avanzada);
    const rap = rapidasDe(e.id), elegida = rapidaEn(e.id, ops);
    const resumen = mas.map(o => { const x = o.valores.find(y => mismo(y.v, ops[o.clave])); return x ? corto(x) : ""; }).filter(Boolean).join(" · ");
    return `<div class="jg-hoja-ops" data-ops>
      <h3>Configura la sala${rap.length && !elegida ? '<span class="jg-op-propia">✎ Personalizada</span>' : ""}</h3>
      ${rap.length ? `<div class="jg-op-rapidas" role="radiogroup" aria-label="Configuraciones rápidas">${rap.map(r => {
        const on = elegida === r;
        return `<button type="button" role="radio" aria-checked="${on}" class="jg-op-rap${on ? " on" : ""}" data-rap="${esc(r.id)}"><i aria-hidden="true">${esc(r.ico)}</i><b>${esc(r.nombre)}</b><small>${esc(r.desc)}</small></button>`;
      }).join("")}</div>` : ""}
      ${base.map(o => fila(o, ops)).join("")}
      ${mas.length ? `<details class="jg-op-mas"${masAbierto ? " open" : ""}><summary><span>Más ajustes</span><small>${esc(resumen)}</small></summary>${mas.map(o => fila(o, ops)).join("")}</details>` : ""}
    </div>`;
  }
  /* Repinta solo el bloque de opciones y devuelve el foco al mismo control. */
  function repintaOps() {
    const el = ficha && ficha.querySelector("[data-ops]");
    if (!el || !actual) return;
    const a = document.activeElement, sel = a && el.contains(a)
      ? (a.dataset.rap ? `[data-rap="${a.dataset.rap}"]` : a.dataset.paso ? `[data-k="${a.dataset.k}"][data-paso="${a.dataset.paso}"]`
        : a.dataset.v != null ? `[data-k="${a.dataset.k}"][data-v="${a.dataset.v}"]` : a.dataset.sel ? `[data-sel="${a.dataset.sel}"]` : a.tagName === "SUMMARY" ? ".jg-op-mas>summary" : "") : "";
    const det = el.querySelector(".jg-op-mas");
    if (det) masAbierto = det.open;
    el.outerHTML = opcionesHtml(actual);
    const nuevo = sel && ficha.querySelector("[data-ops] " + sel);
    if (nuevo) { try { nuevo.focus({ preventScroll: true }); } catch (err) { nuevo.focus(); } }
  }
  function cambiaOp(k, v) {
    const id = actual.id, o = opsDe(id).find(x => x.clave === k);
    if (!o) return;
    const hit = o.valores.find(x => mismo(x.v, v));
    if (!hit) return;
    ponOps(id, Object.assign({}, opsActuales(id), { [k]: hit.v }));
    repintaOps();
  }
  function alClicOps(b) {
    const id = actual.id;
    if (b.dataset.rap) {
      const r = rapidasDe(id).find(x => x.id === b.dataset.rap);
      if (r) { ponOps(id, Object.assign({}, opsActuales(id), r.ops)); repintaOps(); }
      return true;
    }
    if (b.dataset.paso) {
      const k = b.dataset.k, o = opsDe(id).find(x => x.clave === k), ops = opsActuales(id);
      const vals = o.valores.filter(x => vale(x, ops)), i = vals.findIndex(x => mismo(x.v, ops[k]));
      const x = vals[Math.max(0, Math.min(vals.length - 1, i + Number(b.dataset.paso)))];
      if (x) cambiaOp(k, x.v);
      return true;
    }
    if (b.dataset.k && b.dataset.v != null) { cambiaOp(b.dataset.k, b.dataset.v); return true; }
    return false;
  }

  /* Las salas que esperan de este juego: unirse a una es la forma más
     rápida de jugar, así que va antes que abrir otra. */
  function salasHtml(e) {
    if (e.modo !== "multi" || ctx.invitado()) return "";
    const l = ctx.salasDe(e.id);
    if (!l.length) return `<p class="jg-hoja-salas vacia">Nadie espera ahora en ${esc(e.nombre)}. Abre la sala y pasa el enlace.</p>`;
    const s = l[0];
    return `<div class="jg-hoja-salas"><span><i aria-hidden="true"></i><b>${l.length} ${l.length === 1 ? "sala espera" : "salas esperan"}</b> · la de <span translate="no">${esc(s.nombre || "alguien")}</span> lleva más rato</span>
      <button class="btn2" type="button" data-f="unirse" data-pid="${esc(s.id)}">Unirme</button></div>`;
  }

  function cuerpo(e) {
    const ins = insignia(e), bloq = bloqueado(e, ctx.invitado()), inv = ctx.invitado();
    const chips = `<span class="jg-mn-modo m-${e.modo}">${ins.ico}${esc(ins.largo)}</span>` +
      (e.genero ? `<span class="jg-hoja-chip">${esc(e.genero)}</span>` : "") +
      (ctx.esNuevo(e.id) ? '<span class="jg-hoja-chip nuevo">Nuevo</span>' : "") +
      /* Lo que está a prueba (`beta: true`): solo lo ve quien está en la lista de beta testers. */
      (e.beta ? '<span class="jg-hoja-chip beta">🧪 Beta cerrada</span>' : "") +
      /* Salas en beta (SALAS_EN_BETA): abiertas para todos, pero todavía pueden fallar */
      (salasBeta(e) ? '<span class="jg-hoja-chip beta" title="Las salas están abiertas, pero todavía pueden fallar">🧪 Beta</span>' : "") +
      (e.diario ? '<span class="jg-hoja-chip">📅 Reto diario</span>' : "") +
      /* En la ficha se dice también lo contrario: quien la abre desde un
         teléfono tiene que saber antes de entrar que ahí no se puede jugar. */
      (e.movil ? `<span class="jg-hoja-chip movil">${ICONO_MOVIL}${e.pc ? ICONO_PC : ""}${dondeSeJuega(e)}</span>`
        : e.pc ? `<span class="jg-hoja-chip pc">${ICONO_PC}Solo en PC${e.pide ? ": se juega con " + esc(e.pide) : ""}</span>` : "");
    const p = e.modo === "multi" ? practicaDe(e.id) : null;
    let medio = "", pie = "";
    // una pantalla de Juegos (`tipo: "sitio"`, los desafíos) no tiene manual: su ayuda está dentro
    const reglas = e.reglas ? `<button class="btn2" type="button" data-f="reglas" title="Cómo se juega">📖 Reglas</button>` : "";
    const capturas = capturasHtml(e.modo === "bots" ? e.juego : e.id);
    const obra = enObra(e);
    if (obra) {
      /* «Trabajando para usted» (SALAS_EN_OBRA): sin salas ni opciones; si
         el juego se puede jugar solo, ese es el botón grande. */
      medio = `<div class="jg-hoja-cuenta jg-hoja-obra">
        <span class="jg-hoja-candado" aria-hidden="true">🚧</span>
        <h3>Trabajando para usted</h3>
        <p>Las salas de ${esc(e.nombre)} están en arreglo: por ahora no se pueden abrir ni unirse a una.${obra.solo ? " Mientras tanto, se juega solo." : ""}</p>
      </div>`;
      pie = `${reglas}${obra.solo ? `<a class="btn jg-hoja-ya" href="${esc(obra.solo)}" data-f="juega">▶ Jugar solo</a>`
        : '<button class="btn jg-hoja-ya" type="button" disabled>🚧 Trabajando para usted</button>'}`;
    } else if (bloq) {
      /* El choque del invitado con un multijugador: qué necesita, por qué,
         y dos salidas que no lo dejan con las manos vacías. */
      medio = `<div class="jg-hoja-cuenta">
        <span class="jg-hoja-candado" aria-hidden="true">${CANDADO}</span>
        <h3>${e.modo === "multi" ? "Este juego es multijugador y necesita una cuenta" : "Este juego necesita una cuenta"}</h3>
        <p>${e.modo === "multi"
          ? "Con tu cuenta de Google abres salas, invitas a tus amigos con un enlace y sumas puntos en la clasificación, logros y monedas. Es gratis y tarda un clic."
          : "Sin iniciar sesión puedes jugar a todos los demás juegos de un jugador. Este guarda tu avance en tu cuenta: con tu cuenta de Google se abre, y tus récords, logros y monedas quedan guardados. Es gratis y tarda un clic."}</p>
        <button class="jg-hoja-alt" type="button" data-f="cierra">Seguir como invitado</button>
      </div>` +
        /* La práctica contra bots sí se juega sin cuenta: es la manera de
           probar el juego antes de pedirle nada. */
        (p && !bloqueado(Object.assign({ modo: "bots" }, p), true) ? `<p class="jg-hoja-nota">¿Quieres probar antes? <a href="${esc(p.ruta || p.url)}">${p.tipo === "club" ? "Juega solo contra bots o resuelve puzles, sin cuenta" : "Practica solo contra bots, sin cuenta"} →</a></p>` : "");
      pie = `${reglas}<button class="btn jg-hoja-ya" type="button" data-f="login">Iniciar sesión y jugar</button>`;
    } else if (e.modo === "multi") {
      /* El podio va antes que las opciones: es la razón para abrir una sala de este juego y no de otro. */
      const podio = capturas + `<div class="jg-hoja-podio" data-podio hidden></div>`;
      /* Si una opción cambia cuánta gente entra (`antes`), va primero: debajo del podio no se veía. */
      medio = salasHtml(e) + (opsDe(e.id).some(o => o.antes) ? opcionesHtml(e) + podio : podio + opcionesHtml(e)) +
        (p ? `<p class="jg-hoja-nota">¿Quieres probar antes? <a href="${esc(p.ruta || p.url)}">${p.tipo === "club" ? "Juega solo contra bots o resuelve puzles" : "Practica solo contra bots"} →</a></p>` : "");
      pie = `${reglas}${e.id === "pokemon" ? '<button class="btn2" type="button" data-f="equipos" title="Mis equipos">📋 Equipos</button>' : ""}
        <button class="btn jg-hoja-ya" type="button" data-f="sala">Abrir sala e invitar <span aria-hidden="true">→</span></button>`;
    } else {
      medio = `<ul class="jg-hoja-modos" aria-label="Qué trae">${(e.modos || []).map(m => `<li>${esc(m)}</li>`).join("")}</ul>` +
        capturas + (inv ? "" : `<div class="jg-hoja-podio" data-podio hidden></div>`) +
        `<p class="jg-hoja-nota">${inv
          ? (e.modo === "bots" ? "Práctica contra la máquina: no se guarda ni puntúa, con o sin cuenta." : "Modo invitado: juegas igual, pero tu récord no se guarda ni entra en la clasificación. <button type=\"button\" class=\"jg-enlace-btn\" data-f=\"login\">Iniciar sesión</button>")
          : (e.nota ? esc(e.nota) : e.modo === "bots" ? "Práctica contra la máquina: no puntúa en la clasificación." : e.diario ? "Un reto nuevo cada día, igual para todos. Tu racha y tus récords quedan en tu cuenta." : "Cada modalidad tiene su clasificación. Tus récords quedan en tu cuenta.")}</p>`;
      pie = `${reglas}<a class="btn jg-hoja-ya" href="${esc(e.ruta || e.url)}" data-f="juega">▶ ${e.modo === "bots" && e.juego !== "duelo" ? "Practicar" : "Jugar"}</a>`;
    }
    return `
      <div class="jg-hoja-asa" aria-hidden="true"><i></i></div>
      <button class="jg-hoja-x" type="button" data-f="cierra" aria-label="Cerrar">✕</button>
      ${arte(e, "", "", false).replace("jg-mn-arte", "jg-mn-arte jg-hoja-arte")}
      <div class="jg-hoja-cuerpo">
        <div class="jg-hoja-chips">${chips}</div>
        <div class="jg-hoja-titulo"><h2 id="jgFichaT">${esc(e.nombre)}</h2>${favHtml(e)}</div>
        <p class="jg-hoja-lema">${esc(e.lema)}</p>
        ${obra || bloq ? capturas : ""}
        ${medio}
        ${parecidosHtml(e)}
      </div>
      <footer class="jg-hoja-pie">${pie}</footer>`;
  }

  /* ⭐ en la ficha: lo marcado sube a «Tus juegos». Es un interruptor
     (`aria-pressed`), y el texto dice lo que es, no lo que hará. */
  function favHtml(e) {
    if (!ctx.esFavorito) return "";
    const si = ctx.esFavorito(e.id);
    return `<button class="jg-hoja-fav${si ? " on" : ""}" type="button" data-f="fav" aria-pressed="${si}" title="${si ? "Quitar de tus favoritos" : "Agregar a tus favoritos: sale arriba, en «Tus juegos»"}"><span aria-hidden="true">${si ? "★" : "☆"}</span> Favorito</button>`;
  }
  function pintaFav() {
    const b = ficha && ficha.querySelector(".jg-hoja-fav");
    if (b && actual) b.outerHTML = favHtml(actual);
  }
  /* «Si te gusta X, prueba…»: tres juegos parecidos (ficha-datos.js), como
     miniaturas pequeñas. Tocar una cambia la ficha a ese juego, con la
     misma animación que desde el catálogo. Al invitado no se le ofrece lo
     que le pediría cuenta. */
  function parecidosHtml(e) {
    const inv = ctx.invitado();
    const l = ctx.todas ? parecidos(e, ctx.todas(), { n: 3, puede: x => !bloqueado(x, inv) && !enObra(x) }) : [];
    if (!l.length) return "";
    return `<section class="jg-hoja-par" aria-label="Juegos parecidos"><h3>Si te gusta <span translate="no">${esc(e.nombre)}</span>, prueba</h3><div>${l.map(x => {
      const ins = insignia(x);
      return `<button class="jg-hoja-par-j" type="button" data-f="otro" data-id="${esc(x.id)}" style="--c:${esc(x.color)}" aria-label="${esc(x.nombre)}. ${esc(ins.largo)}. Ver detalles">
        ${arte(x)}<b translate="no">${esc(x.nombre)}</b><small><span class="m-${x.modo}">${ins.ico}</span>${esc(x.genero || ins.corto)}</small></button>`;
    }).join("")}</div></section>`;
  }

  function alClic(ev) {
    const o = actual && ev.target.closest("[data-ops] button");
    if (o && !o.disabled && alClicOps(o)) return;
    const b = ev.target.closest("[data-f]");
    if (!b || !actual) return;
    const e = actual, f = b.dataset.f;
    if (f === "cierra") { cierra(); return; }
    if (f === "fav") { ctx.alternaFavorito(e.id); pintaFav(); const n = ficha.querySelector(".jg-hoja-fav"); if (n) n.focus({ preventScroll: true }); return; }
    if (f === "otro") { abre(b.dataset.id, b); return; }
    if (f === "reglas") { ctx.reglas(e, e.modo === "multi" ? leeOps() : {}); return; }
    if (f === "equipos") { ctx.equipos(leeOps()); return; }
    if (f === "login") { ctx.login(e.id); return; }
    if (f === "unirse") { cierra(false); ctx.entrarSala(b.dataset.pid); return; }
    if ((f === "sala" || f === "unirse") && enObra(e)) return;   // («trabajando para usted»: la ficha ya no los muestra)
    if (f === "sala") { const o = leeOps(); cierra(false); ctx.crearSala(e.id, o); return; }
    /* «Jugar» es un enlace: navega solo. La ficha se cierra para que al
       volver al salón no siga abierta encima. */
    if (f === "juega") cierra(false);
  }

  function marca(id) {
    for (const c of document.querySelectorAll(".jg-mn")) {
      const si = c.dataset.id === id;
      c.classList.toggle("sel", si);
      const b = c.querySelector(".jg-mn-abre");
      if (b) b.setAttribute("aria-expanded", String(si));
    }
  }

  /* ---------- la tarjeta que crece hasta ser la ficha ----------
     Al tocar una tarjeta, su portada sale de donde está y se estira hasta
     ocupar el sitio de la ficha (el panel de la derecha en el escritorio,
     la hoja de abajo en el celular); al cerrar, vuelve a encogerse en su
     tarjeta. Es un «fantasma» (`.jg-hoja-fantasma`): una copia de la
     portada en un marco fijo que se anima de un rectángulo al otro
     mientras la ficha de verdad espera invisible (`.crece`). Se anima el
     tamaño y no una escala, porque las portadas se redibujan según su
     ancho (container queries) y escaladas se veían estiradas. Sin
     movimiento reducido, sin `animate` o con la tarjeta fuera de la
     pantalla, la ficha entra como siempre. */
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches || typeof document.body.animate !== "function";
  function midePieza(desde) {
    const pieza = desde && desde.closest && desde.closest(".jg-mn, .jg-hoja-par-j");
    if (!pieza || quieto()) return null;
    const arteP = pieza.querySelector(".jg-mn-arte");
    const r = pieza.getBoundingClientRect();
    if (!arteP || !r.width || r.bottom < 0 || r.top > innerHeight) return null;
    return { pieza, r, alto: arteP.getBoundingClientRect().height, arte: arteP.cloneNode(true), radio: getComputedStyle(pieza).borderRadius };
  }
  let fantasma = null;
  function fantasmaDe(m, c) {
    if (fantasma) { fantasma.getAnimations().forEach(a => a.cancel()); fantasma.remove(); }
    const g = document.createElement("div");
    g.className = "jg-hoja-fantasma";
    g.setAttribute("aria-hidden", "true");
    g.style.setProperty("--c", c);
    m.arte.classList.remove("dormida");
    m.arte.classList.add("jg-hoja-fantasma-arte");
    g.appendChild(m.arte);
    document.body.appendChild(g);
    return (fantasma = g);
  }
  const caja = r => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  function crece(m, id) {
    capa.classList.add("crece");   // primero: con ella la ficha está en su sitio final (sin el desliz de entrada) y se puede medir
    const b = ficha.getBoundingClientRect(), artF = ficha.querySelector(".jg-hoja-arte");
    const altoF = artF ? artF.getBoundingClientRect().height : b.height * .4;
    const g = fantasmaDe(m, ficha.style.getPropertyValue("--c"));
    const radioF = getComputedStyle(ficha).borderRadius;
    const t = { duration: 340, easing: "cubic-bezier(.2,.8,.25,1)", fill: "both" };
    const a = g.animate([Object.assign(caja(m.r), { borderRadius: m.radio }), Object.assign(caja(b), { borderRadius: radioF })], t);
    g.firstChild.animate([{ height: m.alto + "px" }, { height: altoF + "px" }], t);
    const fin = () => {
      if (fantasma === g) { g.remove(); fantasma = null; }
      if (actual && actual.id === id && capa.classList.contains("crece")) {
        capa.classList.remove("crece");
        /* El cuerpo de la ficha aparece cuando la portada ya llegó. */
        capa.classList.add("revela");
        setTimeout(() => capa && capa.classList.remove("revela"), 320);
      }
    };
    a.finished.then(fin, fin);
  }
  function encoge(e) {
    if (!e || !ficha || quieto()) return;
    /* La misma tarjeta puede estar dos veces (el carrusel y «Tus juegos»): la que se ve. */
    const pieza = [...document.querySelectorAll(`.jg-mn[data-id="${CSS.escape(e.id)}"]`)].find(x => x.offsetParent !== null);
    if (!pieza) return;
    const r = pieza.getBoundingClientRect(), artF = ficha.querySelector(".jg-hoja-arte"), arteP = pieza.querySelector(".jg-mn-arte");
    if (!artF || !arteP || !r.width || r.bottom < 0 || r.top > innerHeight) return;
    const b = ficha.getBoundingClientRect();
    const g = fantasmaDe({ arte: arteP.cloneNode(true) }, ficha.style.getPropertyValue("--c"));
    capa.classList.add("crece");
    const t = { duration: 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" };
    const a = g.animate([Object.assign(caja(b), { borderRadius: getComputedStyle(ficha).borderRadius }), Object.assign(caja(r), { borderRadius: getComputedStyle(pieza).borderRadius })], t);
    g.firstChild.animate([{ height: artF.getBoundingClientRect().height + "px" }, { height: arteP.getBoundingClientRect().height + "px" }], t);
    const fin = () => { if (fantasma === g) { g.remove(); fantasma = null; } if (!actual) capa.classList.remove("crece"); };
    a.finished.then(fin, fin);
  }

  /* Abre (o cambia) la ficha del juego `id`. `desde` es el botón que la
     abrió: al cerrar, el foco vuelve ahí. */
  function abre(id, desde) {
    const e = ctx.entrada(id);
    if (!e) return;
    if (!capa) construye();
    /* La tarjeta (o la miniatura de «parecidos») de la que sale: se mide
       antes de repintar, porque la de «parecidos» vive dentro de la ficha. */
    const morf = midePieza(desde);
    clearTimeout(cerrando);
    actual = e;
    origen = desde || origen;
    ficha.style.setProperty("--c", e.color);
    ficha.dataset.modo = e.modo;
    ficha.classList.toggle("bloq", bloqueado(e, ctx.invitado()));
    ficha.setAttribute("aria-modal", String(movil()));
    ficha.innerHTML = cuerpo(e);
    activaCapturas(ficha);
    ficha.dataset.salas = salasHtml(e).trim();
    ficha.scrollTop = 0;
    refresca();
    const nueva = capa.hidden;
    capa.hidden = false;
    capa.classList.remove("cerrando");
    document.documentElement.classList.toggle("jg-hoja-modal", movil());
    document.documentElement.classList.add("jg-hoja-abierta");
    /* Recién mostrada, la clase espera un cuadro para que la entrada se
       anime; si se estaba cerrando (230 ms), vuelve en el acto: sin eso
       quedaba visible la capa y la hoja fuera de la pantalla. */
    capa.classList.remove("crece");
    if (morf) { capa.classList.add("abierta"); crece(morf, e.id); }
    else if (nueva) requestAnimationFrame(() => { if (actual) capa.classList.add("abierta"); });
    else capa.classList.add("abierta");
    marca(id);
    /* El foco entra en la ficha para que el teclado y el lector de
       pantalla la encuentren; en el escritorio, al botón principal. */
    const foco = ficha.querySelector(".jg-hoja-ya") || ficha;
    try { foco.focus({ preventScroll: true }); } catch (err) { foco.focus(); }
    ctx.alAbrir && ctx.alAbrir(e);
  }

  function cierra(devolverFoco = true) {
    if (!capa || capa.hidden) return;
    /* Mientras sale (230 ms) no recibe toques: si no, el fondo invisible
       se tragaba el de la tarjeta siguiente. */
    capa.classList.remove("abierta");
    capa.classList.add("cerrando");
    document.documentElement.classList.remove("jg-hoja-modal", "jg-hoja-abierta");
    const volver = origen;
    encoge(actual);
    actual = null; origen = null;
    marca("");
    clearTimeout(cerrando);
    cerrando = setTimeout(() => { if (!actual) capa.hidden = true; }, 230);
    if (devolverFoco && volver && document.contains(volver)) { try { volver.focus({ preventScroll: true }); } catch (err) { /* ya no está */ } }
  }

  /* Lo que cambia solo mientras la ficha está abierta (alguien abre una
     sala de ese juego, llega el podio). Las opciones no se tocan: son lo
     que la persona está eligiendo. */
  function refresca() {
    if (!actual || !ficha) return;
    /* Se compara con lo último que se pintó, no con `outerHTML`, que el
       navegador normaliza a su manera: así un «Unirme» enfocado no se
       repinta (ni pierde el foco) mientras no cambie nada. */
    const s = ficha.querySelector(".jg-hoja-salas");
    if (s) { const html = salasHtml(actual).trim(); if (ficha.dataset.salas !== html) { ficha.dataset.salas = html; s.outerHTML = html; } }
    const p = ficha.querySelector("[data-podio]");
    if (p) { const html = ctx.podioDe ? ctx.podioDe(actual) : ""; if (p.innerHTML !== html) p.innerHTML = html; p.hidden = !html; }
  }

  /* Se llama al salir del vestíbulo: la ficha cuelga de <body> y, si no,
     seguiría flotando sobre una partida. */
  function destruir() {
    cierra(false);
    if (capa) { clearTimeout(cerrando); capa.remove(); capa = null; ficha = null; }
  }

  return { tarjeta, mini, pintaFav, enganchar, abre, cierra, refresca, destruir, abiertaPara: () => actual ? actual.id : "" };
}
