/* ---------- Juegos en el celular ----------
   Pone en <html> las clases que usa juegos/celular.css:
   - `jg-cel`: es un teléfono (táctil y lado corto ≤ 600 px), de pie o acostado;
   - `jg-cel-solo` / `jg-cel-sala`: además hay un juego del club / una sala abierta;
   - `jg-cel-frontera`: está abierta la Frontera Batalla (del club, sin marco);
   - `jg-cel-mundo`: está abierto el Lienzo o el Casino;
   - `jg-cel-gira`: el juego pide horizontal y el teléfono está de pie.
   Tetris, BT3 y Mario Kart Wii ya traen su propio modo celular: no se tocan. */
import { silenciado, silenciar, volumenEfectos, configurarEfectos, musicaActiva, volumenMusica, configurarMusica, activarAudio } from "./sonido.js";

export const esTelefono = () => {
  try { return matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) <= 600; } catch (e) { return false; }
};
export const CEL_PROPIO = new Set(["tetris", "bt3", "mkw"]);
/* Salas pintadas por la página que solo se juegan bien en horizontal. Las que
   viven en un marco lo dicen ellas mismas con juegos/gira.js. */
export const GIRA = new Set([]);
/* Salas que en partida se reparten solas el alto que queda (html.jg-cel-lleno,
   sección «Tableros» de juegos/celular.css): ajuste-pantalla.js no las escala. */
export const LLENO = new Set(["reversi", "cuadritos", "gato", "cadena", "orbita", "escondite", "cartas", "ajedrez", "pool", "tapitas", "catan", "pokemon"]);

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

/* El sonido en el celular. La cabecera del sitio (♪ y 🔊) no se ve con un juego
   abierto, y todo juego debe dejar a mano el silencio y el volumen: este panel
   junta los dos, y lo abre un 🔊 de la barra del juego. */
export const iconoSonido = () => silenciado() && !musicaActiva() ? "🔇" : "🔊";
let panelSon = null;
export function abreSonido(boton, alCambiar = () => {}) {
  if (panelSon) { panelSon.cierra(); return; }
  activarAudio();
  const p = document.createElement("div");
  p.className = "jg-son-cel";
  p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Sonido");
  const fila = (k, nombre) => `<div><button type="button" data-k="${k}"></button><label><span>${nombre}</span><input type="range" min="0" max="100" data-v="${k}" aria-label="Volumen: ${nombre}"></label></div>`;
  p.innerHTML = fila("fx", "Efectos") + fila("mus", "Música");
  const pinta = () => {
    const on = { fx: !silenciado(), mus: musicaActiva() };
    for (const b of p.querySelectorAll("[data-k]")) { const k = b.dataset.k; b.textContent = on[k] ? (k === "fx" ? "🔊" : "🎵") : "🔇"; b.setAttribute("aria-pressed", String(on[k])); b.setAttribute("aria-label", (on[k] ? "Silenciar " : "Activar ") + (k === "fx" ? "los efectos" : "la música")); }
    p.querySelector("[data-v=fx]").value = Math.round(volumenEfectos() * 100);
    p.querySelector("[data-v=mus]").value = Math.round(volumenMusica() * 100);
    if (boton.isConnected) { boton.textContent = iconoSonido(); boton.classList.toggle("mudo", boton.textContent === "🔇"); }
    alCambiar();
  };
  p.onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (k === "fx") silenciar(!silenciado()); else if (k === "mus") configurarMusica(!musicaActiva()); else return; pinta(); };
  p.oninput = e => {
    const v = Number(e.target.value) / 100;
    if (e.target.dataset.v === "fx") { configurarEfectos(v); if (v > 0 && silenciado()) silenciar(false); } else configurarMusica(v > 0, v);
    pinta();
  };
  const fuera = e => { if (!p.contains(e.target) && !boton.contains(e.target)) panelSon.cierra(); };
  panelSon = { cierra() { p.remove(); document.removeEventListener("pointerdown", fuera, true); removeEventListener("hashchange", panelSon.cierra); panelSon = null; } };
  document.addEventListener("pointerdown", fuera, true);
  addEventListener("hashchange", panelSon.cierra);
  document.body.appendChild(p); pinta();
  // acostado la barra puede ser una franja al costado: que no se salga por abajo
  p.style.top = Math.round(Math.max(8, Math.min(boton.getBoundingClientRect().bottom + 6, innerHeight - p.offsetHeight - 8))) + "px";
}

/* `donde()` → { vista, juego, jugando, nombre }: lo que hay abierto ahora. */
export function crearCelular(donde) {
  const raiz = document.documentElement;
  let capa = null, sinGirar = "";
  function pinta() {
    const cel = esTelefono(), d = donde(), propio = CEL_PROPIO.has(d.juego);
    raiz.classList.toggle("jg-cel", cel);
    // Tetris Club trae su pantalla para jugar, pero su menú usa la barra fina como los demás
    raiz.classList.toggle("jg-cel-solo", cel && d.vista === "solo" && (!propio || d.juego === "tetris") && !!document.querySelector("#pantalla>.jg-solo-frame"));
    raiz.classList.toggle("jg-cel-sala", cel && d.vista === "partida" && !propio);
    // El Lienzo y el Casino, que pinta la página: toda la pantalla, con su propia barra
    raiz.classList.toggle("jg-cel-mundo", cel && (d.vista === "lienzo" || d.vista === "casino") && !!document.querySelector("#pantalla>:is(.jg-lz,.jg-cs)"));
    // La Frontera Batalla: juego del club, pero sin marco (la pinta la página)
    raiz.classList.toggle("jg-cel-frontera", cel && d.vista === "solo" && d.juego === "frontera");
    raiz.classList.toggle("jg-cel-lleno", cel && d.vista === "partida" && LLENO.has(d.juego));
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
  /* Con el teclado del teléfono abierto el sitio se queda en ~330 px y ni iOS
     ni Android achican la página: lo que se escribe quedaba lejos de lo que se
     ve. `html.jg-cel-teclado` y `--vv` (el alto que de verdad se ve) dejan que
     la sala se acomode ahí (Memazo, Basta, Dibuja Pro, en celular.css). */
  const vv = window.visualViewport;
  function teclado() {
    const a = document.activeElement, alto = vv ? vv.height : innerHeight;
    const escribe = !!(a && a.matches && a.closest("#jgHost") && a.matches("textarea,input:not([type=range],[type=checkbox],[type=radio],[type=color])"));
    const si = escribe && raiz.classList.contains("jg-cel-sala") && alto < 480 && (alto < innerHeight * .82 || innerWidth < 560);
    raiz.classList.toggle("jg-cel-teclado", si);
    raiz.style.setProperty("--vv", si ? Math.round(alto) + "px" : "");
    raiz.style.setProperty("--vv-y", si && vv ? Math.round(vv.offsetTop) + "px" : "");
  }
  for (const ev of ["resize", "scroll"]) if (vv) vv.addEventListener(ev, teclado);
  addEventListener("resize", teclado);
  document.addEventListener("focusin", teclado);
  document.addEventListener("focusout", () => setTimeout(teclado, 60));
  raiz.classList.toggle("jg-sin-pantalla", !hayPantallaApi());
  for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => {
    for (const b of document.querySelectorAll("[data-pantalla-cel]")) pintaPantalla(b);
    if (raiz.classList.contains("jg-cel-sala")) pintaPantalla(document.getElementById("jgInm"));
    if (raiz.classList.contains("jg-cel-mundo")) pintaPantalla(document.querySelector(".jg-lz-pleno,.jg-cs-plena-b"));
  });
  return { pinta };
}
