/* El salón del casino (#casino): la portada con las seis mesas, y debajo
   «Tus números», «Grandes premios», «Más ganan» y «Más pierden». Con 3D
   es una ronda de pedestales que se gira (casino3d/salon.js); sin él, las
   fichas ilustradas de casino-arte.js. La lista de mesas en texto está
   siempre: es la entrada con teclado y lector de pantalla.

   Se arma una vez y cada lectura solo toca sus cuatro cajas (casino.js):
   rehacerlo entero reiniciaba el arte y la entrada de cada fila. */
import { AVION, PINGUINO, RULETA, BLACKJACK, POKER, PLINKO, RETORNO, APUESTA_MIN } from "./casino-motor.js";
import { formatoMonedas } from "./monedas.js";
import { ARTE_AVION, ARTE_PINGUINO, ARTE_RULETA, ARTE_BLACKJACK, ARTE_POKER, ARTE_PLINKO } from "./casino-arte.js";

const rango = m => `Apuesta ${APUESTA_MIN}–${formatoMonedas(m)}`;
export const MESAS = [
  { id: "ruleta", nombre: "Ruleta", arte: ARTE_RULETA, lema: "Europea, con un solo cero. Pon tus fichas en números, colores, docenas o columnas.", datos: [rango(RULETA.max), "Pleno ×36"] },
  { id: "avion", nombre: "El Avión", arte: ARTE_AVION, lema: "El multiplicador sube mientras vuela. Retírate antes de que se estrelle.", datos: [rango(AVION.max), `Hasta ×${AVION.TOPE}`] },
  { id: "pinguino", nombre: "Pingüinito", arte: ARTE_PINGUINO, lema: "Salta de témpano en témpano. Cada salto multiplica, hasta que el hielo se rompe.", datos: [rango(PINGUINO[0].max), `Hasta ×${Math.floor(RETORNO / Math.pow(1 - PINGUINO[3].cae, PINGUINO[3].n))}`] },
  { id: "blackjack", nombre: "Blackjack", arte: ARTE_BLACKJACK, lema: "Acércate a 21 sin pasarte y gánale al crupier. Pide, plántate, dobla o separa.", datos: [rango(BLACKJACK.max), "Blackjack paga 3 a 2"] },
  { id: "poker", nombre: "Video Póker", arte: ARTE_POKER, lema: "Cinco cartas: guarda las que quieras y cambia el resto una vez.", datos: [rango(POKER.max), `Escalera real ×${POKER.tabla[0][2]}`] },
  { id: "plinko", nombre: "Plinko", arte: ARTE_PLINKO, lema: "Suelta la bola entre los clavos: el centro es seguro, los bordes pagan en grande.", datos: [rango(PLINKO.riesgos[0].max), `Hasta ×${Math.max(...PLINKO.tablas[16][2])}`] }
];
let ultima = 0;   // la mesa que estaba delante al salir

export function montarSalon(h, api) {
  const { suena, tres } = api, raiz = document.createElement("div");
  raiz.className = "jg-cs-menu";
  raiz.innerHTML = `
    ${tres ? `<div class="jg-cs-hero" data-hero tabindex="0" role="group" aria-label="Elige una mesa: flechas para girar, Entrar para sentarte">
      <button class="jg-cs-flecha izq" type="button" data-pasa="-1" aria-label="Mesa anterior">‹</button>
      <button class="jg-cs-flecha der" type="button" data-pasa="1" aria-label="Mesa siguiente">›</button>
      <div class="jg-cs-hero-txt"><h2 data-nombre></h2><p data-lema></p><div class="jg-cs-hero-dat" data-datos></div>
        <button class="jg-cs-boton" type="button" data-entra>Sentarse a jugar</button></div>
    </div>
    <nav class="jg-cs-mesas" aria-label="Las mesas">${MESAS.map((m, i) => `<button type="button" data-mesa="${i}"><b>${m.nombre}</b><small>${m.datos[1]}</small></button>`).join("")}</nav>`
    : `<div class="jg-cs-fichas">${MESAS.map(m => `<button class="jg-cs-ficha" type="button" data-cs-juego="${m.id}">${m.arte}
        <span class="jg-cs-ficha-t"><b>${m.nombre}</b><small>${m.lema}</small><em><span>${m.datos[0]}</span> · <span>${m.datos[1]}</span></em></span></button>`).join("")}</div>`}
    <p class="jg-cs-nota">Aquí se apuestan las monedas que ganaste jugando. El azar de cada ronda sale de la hora del servidor, que nadie elige. La casa gana a la larga: en promedio devuelve entre ${Math.round(RETORNO * 100)} y 99 de cada 100 monedas apostadas, según el juego.</p>
    <div class="jg-cs-bajo">
      <section class="jg-cs-caja"><h3>Tus números</h3><div data-cs-num></div></section>
      <section class="jg-cs-caja"><h3>Grandes premios</h3><div data-cs-feed></div></section>
      <section class="jg-cs-caja"><h3>Más ganan</h3><div data-cs-top="1"></div></section>
      <section class="jg-cs-caja"><h3>Más pierden</h3><div data-cs-top="-1"></div></section>
    </div>`;
  h.appendChild(raiz);
  let yendo = false;
  if (!tres) {
    raiz.querySelector(".jg-cs-fichas").onclick = e => { const b = e.target.closest("[data-cs-juego]"); if (b) { suena("ficha"); api.ir(b.dataset.csJuego); } };
    return { destruir() { raiz.remove(); } };
  }
  const hero = raiz.querySelector("[data-hero]"), txt = raiz.querySelector(".jg-cs-hero-txt");
  const escena = tres.mod.escenaSalon({ orden: MESAS.map(m => m.id), i: ultima, cambia: k => { pinta(k); suena("clavo", 4 + k); }, reduce: api.reduce });
  escena.raton = tres.mundo.raton; tres.mundo.pon(escena, hero);
  function pinta(k) {
    ultima = k; const m = MESAS[k];
    raiz.querySelector("[data-nombre]").textContent = m.nombre; raiz.querySelector("[data-lema]").textContent = m.lema;
    raiz.querySelector("[data-datos]").innerHTML = m.datos.map(x => `<span>${x}</span>`).join("");
    for (const b of raiz.querySelectorAll("[data-mesa]")) { const si = +b.dataset.mesa === k; b.classList.toggle("on", si); if (si) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }
    txt.style.animation = "none"; void txt.offsetWidth; txt.style.animation = "";
  }
  async function entra() {
    if (yendo) return;
    yendo = true; suena("ficha"); hero.classList.add("yendo");
    const id = MESAS[escena.idx].id;
    if (!api.reduce) await escena.entra();
    api.ir(id);
  }
  raiz.addEventListener("click", e => {
    const p = e.target.closest("[data-pasa]"), m = e.target.closest("[data-mesa]");
    if (yendo) return;
    if (p) escena.pasa(+p.dataset.pasa);
    else if (m) { if (escena.idx !== +m.dataset.mesa) escena.va(+m.dataset.mesa); entra(); }
    else if (e.target.closest("[data-entra]")) entra();
  });
  // arrastrar gira la ronda; un toque elige (o entra, si ya está delante)
  let toque = null;
  const punto = e => { const r = hero.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
  hero.addEventListener("pointerdown", e => { if (!yendo && e.button === 0 && !e.target.closest("button")) toque = { x: e.clientX, y: e.clientY, x0: e.clientX, id: e.pointerId, mueve: false }; });
  hero.addEventListener("pointermove", e => {
    if (!toque || e.pointerId !== toque.id) return;
    if (!toque.mueve && Math.abs(e.clientX - toque.x0) > 8) { toque.mueve = true; try { hero.setPointerCapture(e.pointerId); } catch (x) {} }
    if (toque.mueve) { escena.arrastra((e.clientX - toque.x) * (700 / Math.max(360, hero.clientWidth))); toque.x = e.clientX; }
  });
  const suelta = e => {
    if (!toque || e.pointerId !== toque.id) return;
    const q = toque; toque = null;
    if (q.mueve) { escena.suelta(); return; }
    if (e.type !== "pointerup") return;
    const k = escena.toca(...punto(e));
    if (k < 0) return;
    if (k === escena.idx) entra(); else escena.va(k);
  };
  hero.addEventListener("pointerup", suelta); hero.addEventListener("pointercancel", suelta);
  hero.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !toque) hero.style.cursor = !e.target.closest("button") && escena.toca(...punto(e)) >= 0 ? "pointer" : "grab"; });
  hero.addEventListener("keydown", e => {
    if (e.target !== hero) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); escena.pasa(e.key === "ArrowRight" ? 1 : -1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); entra(); }
  });
  pinta(ultima);
  return { destruir() { tres.mundo.quita(); raiz.remove(); } };
}
