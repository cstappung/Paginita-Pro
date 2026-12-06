/* ============================================================
   El Topo — los minijuegos de las tareas.

   Cuatro tareas cortas (diez a veinte segundos): cables, interruptores,
   calibrar y secuencia, más «mantener» para los paneles del generador. Son locales: no escriben
   nada ni deciden nada de la partida, solo dejan confirmar la jugada
   «hice la tarea» (el topo las juega igual para fingir). El azar es el
   del navegador, porque no hay nada que acordar con nadie.

   `abreMini(tipo, {titulo, alAcabar, alCerrar})` cuelga una capa fija
   del `<body>` y devuelve una función que la cierra. Escape o ✕ la
   cierran sin acabar.
   ============================================================ */
import { suena } from "./sonido.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mezcla = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const TP_MINIS = {
  cables: { n: "Reconectar cables", d: "Une cada cable con el borne de su mismo color." },
  interruptores: { n: "Ajustar interruptores", d: "Deja los interruptores como marcan las luces de arriba." },
  calibrar: { n: "Calibrar la aguja", d: "Pulsa cuando la aguja pase por la zona verde. Tres veces." },
  secuencia: { n: "Repetir la secuencia", d: "Mira qué luces se encienden y repítelas en el mismo orden." },
  mantener: { n: "Sostener el panel", d: "Mantén pulsado hasta llenar la barra. Si sueltas, vuelve a cero." }
};

export function abreMini(tipo, op = {}) {
  const def = TP_MINIS[tipo] || TP_MINIS.cables;
  const capa = document.createElement("div");
  capa.className = "jg-tp-mini-capa";
  capa.innerHTML = `<div class="jg-tp-mini" role="dialog" aria-modal="true" aria-label="${esc(def.n)}" tabindex="-1">
    <button class="jg-tp-mini-x" title="Cerrar sin terminar">✕</button>
    <div class="jg-tp-mini-t">${esc(op.titulo || def.n)}</div>
    <div class="jg-tp-mini-d">${esc(def.d)}</div>
    <div class="jg-tp-mini-zona"></div>
    <div class="jg-tp-mini-estado" aria-live="polite"></div>
  </div>`;
  document.body.appendChild(capa);
  const zona = capa.querySelector(".jg-tp-mini-zona"), estado = capa.querySelector(".jg-tp-mini-estado");
  const caja = capa.querySelector(".jg-tp-mini");
  let vivo = true, limpia = () => {};
  const cierra = acabada => {
    if (!vivo) return;
    vivo = false;
    limpia();
    document.removeEventListener("keydown", tecla);
    capa.remove();
    if (acabada) op.alAcabar && op.alAcabar(); else op.alCerrar && op.alCerrar();
  };
  const tecla = e => { if (e.key === "Escape") { e.preventDefault(); cierra(false); } };
  document.addEventListener("keydown", tecla);
  capa.querySelector(".jg-tp-mini-x").onclick = () => cierra(false);
  capa.addEventListener("click", e => { if (e.target === capa) cierra(false); });
  let acabada = false;
  const exito = () => {
    if (acabada) return;
    acabada = true;
    zona.style.pointerEvents = "none";
    estado.textContent = "¡Tarea completa!";
    caja.classList.add("ok");
    suena("hito", 3);
    setTimeout(() => cierra(true), 650);
  };
  const fallo = txt => {
    if (acabada) return;
    estado.textContent = txt;
    caja.classList.remove("mal"); void caja.offsetWidth; caja.classList.add("mal");
    suena("golpe");
  };
  const montar = { cables, interruptores, calibrar, secuencia, mantener }[tipo] || cables;
  limpia = montar(zona, { exito, fallo, estado, vivo: () => vivo }) || limpia;
  caja.focus();
  return () => cierra(false);
}

/* ---------- cables ---------- */
const COLORES = [["#e84a3c", "rojo"], ["#3c8be8", "azul"], ["#f2c230", "amarillo"], ["#3fbf6a", "verde"]];
function cables(zona, { exito, fallo }) {
  const izq = mezcla(COLORES.map((c, i) => i)), der = mezcla(COLORES.map((c, i) => i));
  let sel = null;
  const hechos = new Set();
  const pinta = () => {
    zona.innerHTML = `<div class="jg-tp-cables">
      <div class="col">${izq.map(i => `<button class="cab ${hechos.has(i) ? "hecho" : ""} ${sel === i ? "sel" : ""}" data-i="${i}" style="--c:${COLORES[i][0]}" aria-label="Cable ${COLORES[i][1]}"><i></i></button>`).join("")}</div>
      <svg class="lineas" viewBox="0 0 100 100" preserveAspectRatio="none">${[...hechos].map(i => `<line x1="0" y1="${12.5 + 25 * izq.indexOf(i)}" x2="100" y2="${12.5 + 25 * der.indexOf(i)}" stroke="${COLORES[i][0]}" stroke-width="4" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
      <div class="col">${der.map(i => `<button class="bor ${hechos.has(i) ? "hecho" : ""}" data-d="${i}" style="--c:${COLORES[i][0]}" aria-label="Borne ${COLORES[i][1]}"><i></i></button>`).join("")}</div>
    </div>`;
  };
  zona.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.i != null) { const i = +b.dataset.i; if (!hechos.has(i)) { sel = i; suena("clic"); pinta(); } return; }
    if (b.dataset.d != null && sel != null) {
      const d = +b.dataset.d;
      if (d === sel) { hechos.add(d); sel = null; suena("ficha"); pinta(); if (hechos.size === COLORES.length) exito(); }
      else { sel = null; pinta(); fallo("Ese borne es de otro color."); }
    }
  };
  pinta();
}

/* ---------- interruptores ---------- */
function interruptores(zona, { exito }) {
  const N = 6;
  const meta = Array.from({ length: N }, () => Math.random() < 0.5);
  let pos = meta.map(x => Math.random() < 0.5 ? !x : x);
  if (pos.every((x, i) => x === meta[i])) pos[0] = !pos[0];
  const pinta = () => {
    zona.innerHTML = `<div class="jg-tp-inter">
      <div class="luces">${meta.map(x => `<i class="${x ? "on" : ""}"></i>`).join("")}</div>
      <div class="palancas">${pos.map((x, i) => `<button class="${x ? "on" : ""} ${x === meta[i] ? "bien" : ""}" data-i="${i}" aria-pressed="${x}" aria-label="Interruptor ${i + 1}"><b></b></button>`).join("")}</div>
    </div>`;
  };
  zona.onclick = e => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    const i = +b.dataset.i;
    pos[i] = !pos[i];
    suena("clic");
    pinta();
    if (pos.every((x, k) => x === meta[k])) exito();
  };
  pinta();
}

/* ---------- calibrar ---------- */
function calibrar(zona, { exito, fallo, vivo }) {
  let aciertos = 0, t0 = performance.now(), raf = 0, x = 0;
  let zonaIni = 0, zonaAncho = 0, vel = 0;
  const nueva = () => {
    zonaAncho = 22 - aciertos * 4;
    zonaIni = 8 + Math.random() * (84 - zonaAncho);
    vel = 0.075 + aciertos * 0.02 + Math.random() * 0.02;
  };
  nueva();
  zona.innerHTML = `<div class="jg-tp-cal">
    <div class="riel"><span class="verde"></span><span class="aguja"></span></div>
    <div class="marcas"><i></i><i></i><i></i></div>
    <button class="jg-un-boton grande" data-ya>¡Ahora!</button>
  </div>`;
  const verde = zona.querySelector(".verde"), aguja = zona.querySelector(".aguja"), marcas = zona.querySelectorAll(".marcas i");
  const pintaZona = () => { verde.style.left = zonaIni + "%"; verde.style.width = zonaAncho + "%"; };
  pintaZona();
  const paso = t => {
    if (!vivo()) return;
    const f = ((t - t0) * vel / 100) % 2;
    x = (f < 1 ? f : 2 - f) * 100;
    aguja.style.left = x + "%";
    raf = requestAnimationFrame(paso);
  };
  raf = requestAnimationFrame(paso);
  const ya = () => {
    if (aciertos >= 3) return;
    if (x >= zonaIni && x <= zonaIni + zonaAncho) {
      marcas[aciertos].classList.add("on");
      aciertos++;
      suena("ficha");
      if (aciertos >= 3) { cancelAnimationFrame(raf); exito(); return; }
      nueva(); pintaZona();
    } else fallo("Fuera de la zona: otra vez.");
  };
  zona.querySelector("[data-ya]").onclick = ya;
  const tecla = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); ya(); } };
  document.addEventListener("keydown", tecla);
  return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", tecla); };
}

/* ---------- secuencia ---------- */
function secuencia(zona, { exito, fallo, estado, vivo }) {
  const LARGO = 4;
  let sec = [], pos = 0, mostrando = false;
  const temporizadores = new Set();
  const luego = (f, ms) => { const t = setTimeout(() => { temporizadores.delete(t); if (vivo()) f(); }, ms); temporizadores.add(t); };
  zona.innerHTML = `<div class="jg-tp-sec">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}" aria-label="Luz ${i + 1}"></button>`).join("")}</div>`;
  const bots = zona.querySelectorAll("button");
  const enciende = (i, ms = 380) => { bots[i].classList.add("on"); luego(() => bots[i].classList.remove("on"), ms); };
  const muestra = () => {
    sec = Array.from({ length: LARGO }, () => Math.floor(Math.random() * 9));
    pos = 0; mostrando = true;
    estado.textContent = "Mira…";
    sec.forEach((i, k) => luego(() => { enciende(i); suena("clic"); }, 500 + k * 560));
    luego(() => { mostrando = false; estado.textContent = "Tu turno: repítela."; }, 500 + LARGO * 560);
  };
  zona.onclick = e => {
    const b = e.target.closest("button[data-i]");
    if (!b || mostrando || pos >= sec.length) return;
    const i = +b.dataset.i;
    enciende(i, 200);
    if (i === sec[pos]) {
      pos++;
      suena("ficha");
      if (pos >= sec.length) exito();
    } else { fallo("No era esa: mira de nuevo."); luego(muestra, 700); mostrando = true; }
  };
  muestra();
  return () => { for (const t of temporizadores) clearTimeout(t); temporizadores.clear(); };
}

/* ---------- mantener (los paneles del generador) ---------- */
function mantener(zona, { exito, vivo }) {
  const DURA = 2600;
  let t0 = 0, raf = 0, hecho = 0;
  zona.innerHTML = `<div class="jg-tp-hold">
    <div class="barra"><span></span></div>
    <button class="jg-un-boton grande" data-h>Mantener</button>
  </div>`;
  const barra = zona.querySelector(".barra span"), b = zona.querySelector("[data-h]");
  const paso = t => {
    if (!vivo() || !t0) return;
    hecho = Math.min(1, (t - t0) / DURA);
    barra.style.width = (hecho * 100).toFixed(1) + "%";
    if (hecho >= 1) { t0 = 0; exito(); return; }
    raf = requestAnimationFrame(paso);
  };
  const baja = e => { e.preventDefault(); if (t0 || hecho >= 1) return; t0 = performance.now(); b.classList.add("on"); raf = requestAnimationFrame(paso); };
  const sube = () => { if (hecho >= 1) return; t0 = 0; cancelAnimationFrame(raf); hecho = 0; barra.style.width = "0%"; b.classList.remove("on"); };
  b.addEventListener("pointerdown", baja);
  b.addEventListener("pointerup", sube); b.addEventListener("pointerleave", sube); b.addEventListener("pointercancel", sube);
  const td = e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) baja(e); };
  const tu = e => { if (e.key === " " || e.key === "Enter") sube(); };
  document.addEventListener("keydown", td); document.addEventListener("keyup", tu);
  return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", td); document.removeEventListener("keyup", tu); };
}
