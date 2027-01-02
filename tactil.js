/* ¿Es un teléfono? Lo que el navegador dice mal, corregido para todo el sitio.

     <script src="tactil.js?v=…"></script>   ← primero en el <head>, antes de i18n.js

   Hay teléfonos Android (se vio en Xiaomi) que se presentan como un aparato
   con mouse: a `(pointer:coarse)` responden que no, y a `(pointer:fine)` o
   `(hover:hover)`, que sí, porque el fabricante declara un mouse que no existe
   (https://issues.chromium.org/issues/41445959). Todo el sitio pregunta eso
   para mostrar los controles táctiles, así que ahí salía la versión de PC, sin
   botones. En vez de cambiar la pregunta en 50 juegos, aquí se corrige la
   respuesta: `matchMedia` y los @media de las hojas.

   Donde el navegador ya responde bien (todos los PC, los iPhone, los demás
   Android) este archivo no toca nada.

   Además, el «Sitio de escritorio» (o «Versión para computador») del menú del
   navegador: con eso puesto el teléfono arma la página de 980 px y no hay cómo
   pedirle otra cosa, así que se avisa cómo sacarlo.

   Prueba: colabtex/tests/tactil.test.cjs. `?dedos=1` lo fuerza en un PC. */
(() => {
  "use strict";
  /* ---------- Lo puro (se prueba en Node) ---------- */
  // Cada pregunta por puntero, cambiada por una que siempre da sí o siempre no
  const SI = "(min-width:0px)", NO = "(max-width:0px)";
  const corrige = q => String(q)
    .replace(/\(\s*(?:any-)?pointer\s*:\s*coarse\s*\)/gi, SI)
    .replace(/\(\s*(?:any-)?pointer\s*:\s*(?:fine|none)\s*\)/gi, NO)
    .replace(/\(\s*(?:any-)?hover\s*:\s*hover\s*\)/gi, NO)
    .replace(/\(\s*(?:any-)?hover\s*:\s*none\s*\)/gi, SI);
  /* d: { ua, movil (userAgentData.mobile), dedos (maxTouchPoints), corto y largo
     (los lados de la PANTALLA, no de la ventana), grueso y fino (lo que responde
     `pointer`), algunGrueso (`any-pointer:coarse`), encima (`hover:hover`) }. */
  function juzga(d) {
    const android = /Android/i.test(d.ua), movil = !!d.movil || /Mobi|iPhone|iPod/i.test(d.ua);
    const chica = d.corto > 0 && d.corto <= 600 && d.largo < 1100; // un PC con pantalla táctil mide más
    const telefono = chica && (d.dedos > 0 || android || movil);
    // Una tableta: solo si ni siquiera reconoce que se toca (con mouse de verdad sí lo reconoce)
    const tableta = !telefono && android && d.dedos > 0 && !d.algunGrueso;
    return { telefono, miente: (telefono || tableta) && (!d.grueso || d.fino || d.encima) };
  }
  // «Sitio de escritorio»: la ventana mide mucho más que la pantalla
  const esEscritorio = d => d.dedos > 0 && d.corto > 0 && d.corto <= 600 && d.largo < 1100 && !/Android|Mobi|iPhone|iPod/i.test(d.ua) && d.ventana > d.pantalla * 1.5;
  if (typeof window === "undefined") { module.exports = { corrige, juzga, esEscritorio }; return; }

  const nativo = window.matchMedia && window.matchMedia.bind(window);
  if (!nativo) return;
  const dice = q => nativo(q).matches, nav = navigator;
  const lee = () => ({
    ua: nav.userAgent || "", movil: nav.userAgentData && nav.userAgentData.mobile, dedos: nav.maxTouchPoints || ("ontouchstart" in window ? 1 : 0),
    corto: Math.min(screen.width, screen.height), largo: Math.max(screen.width, screen.height), pantalla: screen.width, ventana: window.innerWidth,
    grueso: dice("(pointer:coarse)"), fino: dice("(pointer:fine)"), algunGrueso: dice("(any-pointer:coarse)"), encima: dice("(hover:hover)"),
  });
  const CLAVE = "pp.dedos";
  const guardado = v => { try { if (v) sessionStorage.setItem(CLAVE, v); return sessionStorage.getItem(CLAVE) === "1"; } catch (e) { return false; } };

  let puesto = false;
  function corrigeReglas(reglas) {
    for (const r of reglas) {
      if (r.media && /pointer|hover/i.test(r.media.mediaText)) {
        const t = corrige(r.media.mediaText);
        if (t !== r.media.mediaText) r.media.mediaText = t;
      }
      if (r.cssRules && r.cssRules.length && !r.selectorText) corrigeReglas(r.cssRules);
    }
  }
  const vistas = new WeakMap(); // hoja → cuántas reglas tenía al revisarla
  function corrigeHojas() {
    for (const h of document.styleSheets) {
      try {
        if (h.media && /pointer|hover/i.test(h.media.mediaText)) h.media.mediaText = corrige(h.media.mediaText);
        const n = h.cssRules.length;
        if (vistas.get(h) === n) continue;
        corrigeReglas(h.cssRules); vistas.set(h, n);
      } catch (e) { /* hoja de otro sitio (las letras de Google): no se puede leer ni hace falta */ }
    }
  }
  function corrigeTodo() {
    if (puesto) return;
    puesto = true;
    document.documentElement.classList.add("dedos");
    window.matchMedia = q => nativo(corrige(q));
    corrigeHojas();
    // Las hojas que lleguen después: las de la página y las que cada juego agrega al abrirse
    new MutationObserver(ms => {
      let hay = false;
      for (const m of ms) for (const n of m.addedNodes) {
        if (n.nodeName === "STYLE" || (n.nodeName === "#text" && n.parentNode && n.parentNode.nodeName === "STYLE")) hay = true;
        else if (n.nodeName === "LINK") { hay = true; n.addEventListener("load", corrigeHojas); }
        else if (n.firstElementChild && n.querySelector("style,link")) { hay = true; for (const l of n.querySelectorAll("link")) l.addEventListener("load", corrigeHojas); }
      }
      if (hay) corrigeHojas();
    }).observe(document, { childList: true, subtree: true });
    addEventListener("DOMContentLoaded", corrigeHojas);
    addEventListener("load", corrigeHojas);
  }

  const d = lee();
  if (juzga(d).miente || guardado() || /[?&]dedos=1/.test(location.search)) corrigeTodo();
  /* El último seguro: si alguien toca con el dedo y el navegador jura que aquí
     no hay pantalla táctil, miente. Se corrige y se recuerda para la visita:
     el próximo juego que abra ya parte bien. */
  else if (!d.algunGrueso) addEventListener("pointerdown", function toca(e) {
    if (e.pointerType !== "touch") return;
    removeEventListener("pointerdown", toca, true);
    guardado("1"); corrigeTodo();
    dispatchEvent(new Event("resize"));
  }, true);

  /* ---------- El aviso de «Sitio de escritorio» ---------- */
  function avisa() {
    try { if (window.top !== window || sessionStorage.getItem("pp.escritorio")) return; } catch (e) { return; }
    const d = lee();
    if (!esEscritorio(d)) return;
    const k = d.ventana / d.pantalla, c = document.createElement("div"); // k: cuánto achicó la página el teléfono
    c.setAttribute("role", "alert");
    c.style.cssText = `position:fixed;left:0;right:0;bottom:0;z-index:2147483000;box-sizing:border-box;display:flex;align-items:center;gap:${12 * k}px;padding:${14 * k}px ${16 * k}px;background:#171522;color:#fff;font:${15 * k}px/1.4 system-ui,sans-serif;box-shadow:0 -6px 30px #0008`;
    const t = document.createElement("span"), b = document.createElement("button");
    t.style.flex = "1";
    t.textContent = "Tu navegador está mostrando la versión de computador, por eso se ve chico y pueden faltar botones. Abre su menú (⋮ o ☰) y desactiva «Sitio de escritorio».";
    b.type = "button"; b.textContent = "Entendido";
    b.style.cssText = `flex:none;min-height:${44 * k}px;padding:0 ${16 * k}px;border:0;border-radius:${12 * k}px;background:#fff;color:#171522;font:600 ${15 * k}px system-ui,sans-serif`;
    b.onclick = () => { try { sessionStorage.setItem("pp.escritorio", "1"); } catch (e) { /* sin memoria: vuelve a salir */ } c.remove(); };
    c.append(t, b); document.body.appendChild(c);
  }
  if (document.readyState === "complete") avisa(); else addEventListener("load", avisa);
})();
