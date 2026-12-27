/* ---------- Juegos en el celular ----------
   Pone en <html> las clases que usa juegos/celular.css:
   - `jg-cel`: es un teléfono (táctil y lado corto ≤ 600 px), de pie o acostado;
   - `jg-cel-solo` / `jg-cel-sala`: además hay un juego del club / una sala abierta;
   - `jg-cel-gira`: el juego pide horizontal y el teléfono está de pie.
   Tetris, BT3 y Mario Kart Wii ya traen su propio modo celular: no se tocan. */
export const esTelefono = () => {
  try { return matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) <= 600; } catch (e) { return false; }
};
export const CEL_PROPIO = new Set(["tetris", "bt3", "mkw"]);
/* Salas pintadas por la página que solo se juegan bien en horizontal. Las que
   viven en un marco lo dicen ellas mismas con juegos/gira.js. */
export const GIRA = new Set([]);

/* La pantalla completa del navegador y nada más: en el celular el juego ya
   ocupa todo, así que ⛶ no cambia el diseño (no hay nada que se descuadre).
   El iPhone no la tiene para una página: ahí el botón ni se muestra. */
export const hayPantallaApi = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
const enPantalla = () => document.fullscreenElement || document.webkitFullscreenElement || null;
export function alternaPantalla() {
  try {
    if (enPantalla()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const r = document.documentElement, p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r, { navigationUI: "hide" }); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { /* sin la API: se queda como está */ }
}
export function pintaPantalla(b) {
  if (!b) return;
  const si = !!enPantalla();
  b.textContent = si ? "✕" : "⛶";
  b.title = si ? "Salir de la pantalla completa" : "Pantalla completa";
  b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", String(si));
}

/* `donde()` → { vista, juego, jugando, nombre }: lo que hay abierto ahora. */
export function crearCelular(donde) {
  const raiz = document.documentElement;
  let capa = null, sinGirar = "";
  function pinta() {
    const cel = esTelefono(), d = donde(), propio = CEL_PROPIO.has(d.juego);
    raiz.classList.toggle("jg-cel", cel);
    raiz.classList.toggle("jg-cel-solo", cel && d.vista === "solo" && !propio && !!document.querySelector("#pantalla>.jg-solo-frame"));
    raiz.classList.toggle("jg-cel-sala", cel && d.vista === "partida" && !propio);
    const gira = cel && d.vista === "partida" && d.jugando && GIRA.has(d.juego) && innerHeight > innerWidth && sinGirar !== d.juego;
    raiz.classList.toggle("jg-cel-gira", gira);
    if (gira && !capa) {
      capa = document.createElement("div");
      capa.className = "jg-gira";
      capa.innerHTML = '<i></i><b>Gira el celular</b><span></span><button type="button">Seguir así</button>';
      capa.querySelector("button").onclick = () => { sinGirar = donde().juego; pinta(); };
      document.body.appendChild(capa);
    }
    if (gira) capa.querySelector("span").textContent = `${d.nombre} se juega en horizontal`;
  }
  addEventListener("resize", pinta);
  raiz.classList.toggle("jg-sin-pantalla", !hayPantallaApi());
  for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => {
    for (const b of document.querySelectorAll("[data-pantalla-cel]")) pintaPantalla(b);
    if (raiz.classList.contains("jg-cel-sala")) pintaPantalla(document.getElementById("jgInm"));
  });
  return { pinta };
}
