/* ============================================================
   El Topo — los minijuegos de las tareas (equipo Jugabilidad).

   Diez, cada uno de unos pocos segundos (≤ 8 s si se juega bien) y
   jugables con mouse, dedo y teclado (contrato §6):
   - los de siempre, rehechos: cables, interruptores, calibrar,
     secuencia y mantener (los paneles del generador);
   - los nuevos, ligados a su estación: vagoneta (empujar el carro de
     mineral), dinamita (cortar las mechas en orden), microscopio
     (enfocar la muestra), caldera (purgar la presión antes de que
     revienten los manómetros) y válvula (girar siguiendo la aguja).

   Son locales: no escriben nada ni deciden nada de la partida, solo
   dejan confirmar «hice la tarea» (el topo las juega igual para fingir).
   El azar es el del navegador: no hay nada que acordar con nadie.

   `abreMini(tipo, {titulo, alAcabar, alCerrar})` cuelga una capa fija
   del `<body>` y devuelve una función que la cierra. Escape o ✕ la
   cierran sin acabar. Una clave desconocida juega «cables».
   ============================================================ */
import { suena } from "./sonido.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mezcla = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const azar = (a, b) => a + Math.random() * (b - a);

export const TP_MINIS = {
  cables: { n: "Reconectar cables", d: "Une cada cable con el borne de su color.", k: "Teclas 1–4: cable y luego borne." },
  interruptores: { n: "Ajustar interruptores", d: "Deja cada palanca como marca su luz.", k: "Teclas 1–5." },
  calibrar: { n: "Calibrar la aguja", d: "Pulsa cuando la aguja pase por la franja verde. Dos veces.", k: "Espacio." },
  secuencia: { n: "Repetir la secuencia", d: "Mira qué luces se encienden y repítelas en orden.", k: "Teclas 1–9." },
  mantener: { n: "Sostener el panel", d: "Mantén pulsado hasta llenar la barra. Si sueltas, vuelve a cero.", k: "Mantén Espacio." },
  vagoneta: { n: "Empujar la vagoneta", d: "Empuja el carro de mineral hasta el tope. Si paras, rueda de vuelta.", k: "Espacio o →, muchas veces." },
  dinamita: { n: "Desactivar la dinamita", d: "Corta las mechas de 1 a 4 antes de que llegue la chispa.", k: "Teclas 1–4 (de izquierda a derecha)." },
  microscopio: { n: "Enfocar la muestra", d: "Gira el enfoque hasta que la muestra se vea nítida.", k: "← → para enfocar." },
  caldera: { n: "Purgar la caldera", d: "Toca el manómetro que se acerca al rojo para soltar el vapor. Aguanta 6 s.", k: "Teclas 1–3." },
  valvula: { n: "Girar la válvula", d: "Sigue la aguja con la rueda hasta llenar el indicador.", k: "← → para girar." }
};
export const TP_MINI_CLAVES = Object.keys(TP_MINIS);

export function abreMini(tipo, op = {}) {
  const def = TP_MINIS[tipo] || TP_MINIS.cables;
  const tactil = typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches;
  const capa = document.createElement("div");
  capa.className = "jg-tp-mini-capa";
  capa.innerHTML = `<div class="jg-tp-mini" role="dialog" aria-modal="true" aria-label="${esc(def.n)}" tabindex="-1">
    <button class="jg-tp-mini-x" title="Cerrar sin terminar (Esc)" aria-label="Cerrar sin terminar">✕</button>
    <div class="jg-tp-mini-t">${esc(op.titulo || def.n)}</div>
    <div class="jg-tp-mini-d">${esc(def.d)}${tactil ? "" : ` <span class="k">${esc(def.k)}</span>`}</div>
    <div class="jg-tp-mini-zona"></div>
    <div class="jg-tp-mini-estado" aria-live="polite"></div>
  </div>`;
  document.body.appendChild(capa);
  const zona = capa.querySelector(".jg-tp-mini-zona"), estado = capa.querySelector(".jg-tp-mini-estado");
  const caja = capa.querySelector(".jg-tp-mini");
  let vivo = true, limpia = () => {};
  const teclas = new Set();
  const cierra = acabada => {
    if (!vivo) return;
    vivo = false;
    limpia();
    document.removeEventListener("keydown", tecla, true);
    document.removeEventListener("keyup", suelta, true);
    capa.remove();
    if (acabada) op.alAcabar && op.alAcabar(); else op.alCerrar && op.alCerrar();
  };
  /* El minijuego se queda con las teclas mientras está abierto (para que no caminen al minero). */
  let alTecla = null, alSuelta = null;
  const tecla = e => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cierra(false); return; }
    if (alTecla && !e.ctrlKey && !e.metaKey && !e.altKey) { if (alTecla(e) !== false) { e.preventDefault(); e.stopPropagation(); } }
  };
  const suelta = e => { if (alSuelta) { alSuelta(e); e.stopPropagation(); } };
  document.addEventListener("keydown", tecla, true);
  document.addEventListener("keyup", suelta, true);
  capa.querySelector(".jg-tp-mini-x").onclick = () => cierra(false);
  capa.addEventListener("click", e => { if (e.target === capa) cierra(false); });
  let acabada = false;
  const exito = () => {
    if (acabada) return;
    acabada = true;
    zona.style.pointerEvents = "none";
    estado.textContent = "¡Tarea completa!";
    estado.className = "jg-tp-mini-estado bien";
    caja.classList.add("ok");
    suena("hito", 3);
    setTimeout(() => cierra(true), 600);
  };
  const fallo = txt => {
    if (acabada) return;
    estado.textContent = txt;
    estado.className = "jg-tp-mini-estado mal";
    caja.classList.remove("mal"); void caja.offsetWidth; caja.classList.add("mal");
    suena("golpe");
  };
  const dice = txt => { if (!acabada) { estado.textContent = txt; estado.className = "jg-tp-mini-estado"; } };
  const montar = MONTA[tipo] || cables;
  const r = montar(zona, { exito, fallo, dice, vivo: () => vivo, teclas, alTecla: f => { alTecla = f; }, alSuelta: f => { alSuelta = f; } });
  if (typeof r === "function") limpia = r;
  caja.focus({ preventScroll: true });
  return () => cierra(false);
}

/* Un número de tecla 1..n, o -1. */
const num = (e, n) => { const k = +e.key; return Number.isInteger(k) && k >= 1 && k <= n ? k - 1 : -1; };
/* Un bucle de animación que se corta solo al cerrar. */
function bucle(vivo, paso) {
  let raf = 0, ant = 0;
  const f = t => {
    if (!vivo()) return;
    const dt = ant ? Math.min(0.05, (t - ant) / 1000) : 0;
    ant = t;
    if (paso(dt, t) === false) return;
    raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
  return () => cancelAnimationFrame(raf);
}

/* ---------- cables ---------- */
const COLORES = [["#e5484d", "rojo"], ["#3e8ef7", "azul"], ["#ffc861", "amarillo"], ["#4cc38a", "verde"]];
function cables(zona, { exito, fallo, alTecla }) {
  const izq = mezcla(COLORES.map((c, i) => i)), der = mezcla(COLORES.map((c, i) => i));
  let sel = null;
  const hechos = new Set();
  const pinta = () => {
    zona.innerHTML = `<div class="jg-tp-cables">
      <div class="col">${izq.map((i, k) => `<button class="cab ${hechos.has(i) ? "hecho" : ""} ${sel === i ? "sel" : ""}" data-i="${i}" style="--c:${COLORES[i][0]}" aria-label="Cable ${COLORES[i][1]}"><i></i><kbd>${k + 1}</kbd></button>`).join("")}</div>
      <svg class="lineas" viewBox="0 0 100 100" preserveAspectRatio="none">${[...hechos].map(i => `<path d="M0 ${12.5 + 25 * izq.indexOf(i)} C50 ${12.5 + 25 * izq.indexOf(i)} 50 ${12.5 + 25 * der.indexOf(i)} 100 ${12.5 + 25 * der.indexOf(i)}" stroke="${COLORES[i][0]}" stroke-width="6" fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
      <div class="col">${der.map((i, k) => `<button class="bor ${hechos.has(i) ? "hecho" : ""}" data-d="${i}" style="--c:${COLORES[i][0]}" aria-label="Borne ${COLORES[i][1]}"><i></i><kbd>${k + 1}</kbd></button>`).join("")}</div>
    </div>`;
  };
  const eligeIzq = i => { if (!hechos.has(i)) { sel = i; suena("clic"); pinta(); } };
  const eligeDer = d => {
    if (sel == null) return;
    if (d === sel) { hechos.add(d); sel = null; suena("ficha"); pinta(); if (hechos.size === COLORES.length) exito(); }
    else { sel = null; pinta(); fallo("Ese borne es de otro color."); }
  };
  zona.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.i != null) eligeIzq(+b.dataset.i);
    else if (b.dataset.d != null) eligeDer(+b.dataset.d);
  };
  alTecla(e => { const k = num(e, 4); if (k < 0) return false; if (sel == null) eligeIzq(izq[k]); else eligeDer(der[k]); });
  pinta();
}

/* ---------- interruptores ---------- */
function interruptores(zona, { exito, alTecla }) {
  const N = 5;
  const meta = Array.from({ length: N }, () => Math.random() < 0.5);
  let pos = meta.map(x => Math.random() < 0.5 ? !x : x);
  if (pos.every((x, i) => x === meta[i])) pos[0] = !pos[0];
  const pinta = () => {
    zona.innerHTML = `<div class="jg-tp-inter">
      <div class="luces">${meta.map(x => `<i class="${x ? "on" : ""}"></i>`).join("")}</div>
      <div class="palancas">${pos.map((x, i) => `<button class="${x ? "on" : ""} ${x === meta[i] ? "bien" : ""}" data-i="${i}" aria-pressed="${x}" aria-label="Interruptor ${i + 1}"><b></b><kbd>${i + 1}</kbd></button>`).join("")}</div>
    </div>`;
  };
  const cambia = i => {
    pos[i] = !pos[i];
    suena("clic");
    pinta();
    if (pos.every((x, k) => x === meta[k])) exito();
  };
  zona.onclick = e => { const b = e.target.closest("button[data-i]"); if (b) cambia(+b.dataset.i); };
  alTecla(e => { const k = num(e, N); if (k < 0) return false; cambia(k); });
  pinta();
}

/* ---------- calibrar ---------- */
function calibrar(zona, { exito, fallo, vivo, alTecla }) {
  const META = 2;
  let aciertos = 0, x = 0, f = 0, zonaIni = 0, zonaAncho = 0, vel = 0;
  const nueva = () => { zonaAncho = 20 - aciertos * 5; zonaIni = 8 + Math.random() * (84 - zonaAncho); vel = azar(0.75, 0.95) + aciertos * 0.25; };
  nueva();
  zona.innerHTML = `<div class="jg-tp-cal">
    <div class="riel"><span class="verde"></span><span class="aguja"></span></div>
    <div class="marcas">${"<i></i>".repeat(META)}</div>
    <button class="jg-tp-mini-boton" data-ya>¡Ahora!</button>
  </div>`;
  const verde = zona.querySelector(".verde"), aguja = zona.querySelector(".aguja"), marcas = zona.querySelectorAll(".marcas i");
  const pintaZona = () => { verde.style.left = zonaIni + "%"; verde.style.width = zonaAncho + "%"; };
  pintaZona();
  const para = bucle(vivo, dt => { f = (f + dt * vel) % 2; x = (f < 1 ? f : 2 - f) * 100; aguja.style.left = x + "%"; });
  const ya = () => {
    if (aciertos >= META) return;
    if (x >= zonaIni && x <= zonaIni + zonaAncho) {
      marcas[aciertos].classList.add("on");
      aciertos++;
      suena("ficha");
      if (aciertos >= META) { para(); exito(); return; }
      nueva(); pintaZona();
    } else fallo("Fuera de la franja: otra vez.");
  };
  zona.querySelector("[data-ya]").onclick = ya;
  alTecla(e => { if (e.key !== " " && e.key !== "Enter") return false; if (!e.repeat) ya(); });
  return para;
}

/* ---------- secuencia ---------- */
function secuencia(zona, { exito, fallo, dice, vivo, alTecla }) {
  const LARGO = 4;
  let sec = [], pos = 0, mostrando = false;
  const temporizadores = new Set();
  const luego = (f, ms) => { const t = setTimeout(() => { temporizadores.delete(t); if (vivo()) f(); }, ms); temporizadores.add(t); };
  zona.innerHTML = `<div class="jg-tp-sec">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}" aria-label="Luz ${i + 1}"><kbd>${i + 1}</kbd></button>`).join("")}</div>`;
  const bots = zona.querySelectorAll("button");
  const enciende = (i, ms = 320) => { bots[i].classList.add("on"); luego(() => bots[i].classList.remove("on"), ms); };
  const muestra = () => {
    sec = Array.from({ length: LARGO }, () => Math.floor(Math.random() * 9));
    pos = 0; mostrando = true;
    dice("Mira…");
    sec.forEach((i, k) => luego(() => { enciende(i); suena("clic"); }, 400 + k * 460));
    luego(() => { mostrando = false; dice("Tu turno: repítela."); }, 400 + LARGO * 460);
  };
  const toca = i => {
    if (mostrando || pos >= sec.length) return;
    enciende(i, 180);
    if (i === sec[pos]) { pos++; suena("ficha"); if (pos >= sec.length) exito(); }
    else { fallo("No era esa: mira de nuevo."); mostrando = true; luego(muestra, 700); }
  };
  zona.onclick = e => { const b = e.target.closest("button[data-i]"); if (b) toca(+b.dataset.i); };
  alTecla(e => { const k = num(e, 9); if (k < 0) return false; toca(k); });
  muestra();
  return () => { for (const t of temporizadores) clearTimeout(t); temporizadores.clear(); };
}

/* ---------- mantener (los paneles del generador) ---------- */
function mantener(zona, { exito, vivo, alTecla, alSuelta }) {
  const DURA = 2600;
  let t0 = 0, raf = 0, hecho = 0;
  zona.innerHTML = `<div class="jg-tp-hold">
    <div class="barra"><span></span></div>
    <button class="jg-tp-mini-boton grande" data-h>Mantener</button>
  </div>`;
  const barra = zona.querySelector(".barra span"), b = zona.querySelector("[data-h]");
  const paso = t => {
    if (!vivo() || !t0) return;
    hecho = Math.min(1, (t - t0) / DURA);
    barra.style.width = (hecho * 100).toFixed(1) + "%";
    if (hecho >= 1) { t0 = 0; exito(); return; }
    raf = requestAnimationFrame(paso);
  };
  const baja = e => { e && e.preventDefault && e.preventDefault(); if (t0 || hecho >= 1) return; t0 = performance.now(); b.classList.add("on"); suena("clic"); raf = requestAnimationFrame(paso); };
  const sube = () => { if (hecho >= 1 || !t0) return; t0 = 0; cancelAnimationFrame(raf); hecho = 0; barra.style.width = "0%"; b.classList.remove("on"); };
  b.addEventListener("pointerdown", baja);
  b.addEventListener("pointerup", sube); b.addEventListener("pointerleave", sube); b.addEventListener("pointercancel", sube);
  alTecla(e => { if (e.key !== " " && e.key !== "Enter") return false; if (!e.repeat) baja(); });
  alSuelta(e => { if (e.key === " " || e.key === "Enter") sube(); });
  return () => cancelAnimationFrame(raf);
}

/* ---------- vagoneta ---------- */
function vagoneta(zona, { exito, dice, vivo, alTecla }) {
  let x = 0, v = 0, listo = false;
  zona.innerHTML = `<div class="jg-tp-vag">
    <div class="via"><div class="tope"></div><div class="carro"><b></b><i></i><i></i></div></div>
    <button class="jg-tp-mini-boton grande" data-empuja>Empujar</button>
  </div>`;
  const carro = zona.querySelector(".carro");
  const empuja = () => { if (listo) return; v = Math.min(1.4, v + 0.28); suena("clic"); };
  zona.querySelector("[data-empuja]").addEventListener("pointerdown", e => { e.preventDefault(); empuja(); });
  zona.querySelector(".via").addEventListener("pointerdown", e => { e.preventDefault(); empuja(); });
  alTecla(e => { if (e.key !== " " && e.key !== "ArrowRight" && e.key !== "Enter" && e.key !== "d") return false; if (!e.repeat) empuja(); });
  dice("Empuja seguido: la vía sube un poco.");
  return bucle(vivo, dt => {
    v -= dt * 0.75;                         // la cuesta
    if (x <= 0 && v < 0) v = 0;
    x = Math.max(0, Math.min(1, x + v * dt * 0.55));
    carro.style.left = (x * 82) + "%";
    carro.style.transform = `rotate(${Math.max(-4, Math.min(4, v * 4))}deg)`;
    if (x >= 1 && !listo) { listo = true; suena("golpe"); exito(); return false; }
  });
}

/* ---------- dinamita ---------- */
function dinamita(zona, { exito, fallo, vivo, alTecla }) {
  const N = 4, DURA = 9;
  let orden, sig, cortadas, t;
  const nueva = () => { orden = mezcla([1, 2, 3, 4]); sig = 1; cortadas = new Set(); t = 0; pinta(); };
  const pinta = () => {
    zona.innerHTML = `<div class="jg-tp-din">
      <div class="mecha"><span></span></div>
      <div class="cartuchos">${orden.map((n, k) => `<button data-k="${k}" class="${cortadas.has(k) ? "corta" : ""}" aria-label="Mecha ${n}"><i>${n}</i><b></b><kbd>${k + 1}</kbd></button>`).join("")}</div>
    </div>`;
  };
  const corta = k => {
    if (cortadas.has(k)) return;
    if (orden[k] === sig) {
      cortadas.add(k); sig++; suena("ficha");
      zona.querySelector(`[data-k="${k}"]`)?.classList.add("corta");
      if (sig > N) exito();
    } else { fallo("¡Esa no! Se encendió otra vez."); nueva(); }
  };
  nueva();
  zona.onclick = e => { const b = e.target.closest("button[data-k]"); if (b) corta(+b.dataset.k); };
  alTecla(e => { const k = num(e, N); if (k < 0) return false; corta(k); });
  return bucle(vivo, dt => {
    if (sig > N) return false;
    t += dt;
    const ch = zona.querySelector(".mecha span");
    if (ch) ch.style.width = Math.max(0, 100 - t / DURA * 100) + "%";
    if (t >= DURA) { fallo("La chispa llegó: otra vez, más rápido."); nueva(); }
  });
}

/* ---------- microscopio ---------- */
function microscopio(zona, { exito, dice, vivo, alTecla }) {
  const meta = azar(0.2, 0.8), forma = Math.floor(Math.random() * 3);
  let f = meta > 0.5 ? azar(0, 0.15) : azar(0.85, 1), nitido = 0, ant = 0;
  const bichos = [
    '<circle cx="50" cy="50" r="22"/><circle cx="44" cy="46" r="6" class="n"/><path d="M28 50 14 40M72 50l14-10M50 72v14"/>',
    '<ellipse cx="50" cy="50" rx="30" ry="14"/><circle cx="38" cy="50" r="4" class="n"/><circle cx="56" cy="48" r="5" class="n"/><path d="M20 50h-8M80 50h8"/>',
    '<path d="M30 30h40v40H30z"/><path d="M30 50h40M50 30v40"/><circle cx="40" cy="40" r="4" class="n"/>'
  ];
  zona.innerHTML = `<div class="jg-tp-mic">
    <div class="lente"><svg viewBox="0 0 100 100" aria-hidden="true">${bichos[forma]}</svg></div>
    <label class="enfoque">Enfoque <input type="range" min="0" max="1000" value="${Math.round(f * 1000)}" aria-label="Enfoque"></label>
    <div class="nitidez"><span></span></div>
  </div>`;
  const svg = zona.querySelector("svg"), rango = zona.querySelector("input"), barra = zona.querySelector(".nitidez span");
  rango.addEventListener("input", () => { f = +rango.value / 1000; });
  alTecla(e => {
    if (e.key === "ArrowLeft" || e.key === "a") f = Math.max(0, f - 0.025);
    else if (e.key === "ArrowRight" || e.key === "d") f = Math.min(1, f + 0.025);
    else return false;
    rango.value = Math.round(f * 1000);
  });
  dice("Mueve el enfoque hasta que se vea nítida.");
  return bucle(vivo, (dt, t) => {
    const d = Math.abs(f - meta);
    svg.style.filter = `blur(${(d * 22).toFixed(1)}px)`;
    if (d < 0.045) { nitido += dt; if (t - ant > 300) { ant = t; suena("clic"); } } else nitido = Math.max(0, nitido - dt * 2);
    barra.style.width = Math.min(100, nitido / 0.7 * 100) + "%";
    if (nitido >= 0.7) { exito(); return false; }
  });
}

/* ---------- caldera ---------- */
function caldera(zona, { exito, fallo, vivo, alTecla }) {
  const N = 3, DURA = 6;
  let p, vel, t;
  const nueva = () => { p = [azar(0.1, 0.35), azar(0.1, 0.35), azar(0.1, 0.35)]; vel = [azar(0.16, 0.26), azar(0.2, 0.3), azar(0.24, 0.34)]; t = 0; };
  nueva();
  zona.innerHTML = `<div class="jg-tp-cal2">
    <div class="tiempo"><span></span></div>
    <div class="manos">${Array.from({ length: N }, (_, k) => `<button data-k="${k}" aria-label="Manómetro ${k + 1}"><svg viewBox="0 0 100 60" aria-hidden="true"><path d="M10 55a40 40 0 0 1 80 0" class="arco"/><path d="M75 19a40 40 0 0 1 15 36" class="rojo"/><line x1="50" y1="55" x2="50" y2="20" class="aguja"/></svg><kbd>${k + 1}</kbd></button>`).join("")}</div>
  </div>`;
  const bots = zona.querySelectorAll("button"), agujas = zona.querySelectorAll(".aguja"), barra = zona.querySelector(".tiempo span");
  const purga = k => { p[k] = Math.max(0, p[k] - 0.7); suena("clic"); bots[k].classList.remove("vapor"); void bots[k].offsetWidth; bots[k].classList.add("vapor"); };
  zona.onclick = e => { const b = e.target.closest("button[data-k]"); if (b) purga(+b.dataset.k); };
  alTecla(e => { const k = num(e, N); if (k < 0) return false; purga(k); });
  return bucle(vivo, dt => {
    t += dt;
    for (let k = 0; k < N; k++) {
      p[k] += vel[k] * dt;
      agujas[k].setAttribute("transform", `rotate(${-90 + Math.min(1, p[k]) * 180} 50 55)`);
      bots[k].classList.toggle("peligro", p[k] > 0.72);
    }
    barra.style.width = Math.min(100, t / DURA * 100) + "%";
    if (p.some(x => x >= 1)) { fallo("¡Reventó un manómetro! Otra vez."); nueva(); return; }
    if (t >= DURA) { exito(); return false; }
  });
}

/* ---------- válvula ---------- */
function valvula(zona, { exito, vivo, alTecla, teclas, alSuelta }) {
  let a = 0, meta = azar(40, 140) * (Math.random() < 0.5 ? -1 : 1), velMeta = azar(28, 40), dirMeta = Math.sign(meta) || 1, lleno = 0, arrastre = null;
  zona.innerHTML = `<div class="jg-tp-val">
    <div class="dial"><div class="aguja"></div><div class="rueda"><i></i><i></i><i></i><b></b></div></div>
    <div class="nitidez"><span></span></div>
  </div>`;
  const rueda = zona.querySelector(".rueda"), aguja = zona.querySelector(".aguja"), barra = zona.querySelector(".nitidez span"), dial = zona.querySelector(".dial");
  const angulo = e => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  dial.addEventListener("pointerdown", e => { e.preventDefault(); arrastre = { a0: angulo(e), b0: a }; dial.setPointerCapture?.(e.pointerId); });
  dial.addEventListener("pointermove", e => { if (!arrastre) return; let d = angulo(e) - arrastre.a0; d = ((d + 540) % 360) - 180; a = arrastre.b0 + d; });
  const fin = () => { arrastre = null; };
  dial.addEventListener("pointerup", fin); dial.addEventListener("pointercancel", fin);
  alTecla(e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "a" && e.key !== "d") return false; teclas.add(e.key); });
  alSuelta(e => teclas.delete(e.key));
  return bucle(vivo, dt => {
    if (teclas.has("ArrowLeft") || teclas.has("a")) a -= 150 * dt;
    if (teclas.has("ArrowRight") || teclas.has("d")) a += 150 * dt;
    meta += dirMeta * velMeta * dt;
    if (Math.abs(meta) > 150) dirMeta = -Math.sign(meta);
    rueda.style.transform = `rotate(${a}deg)`;
    aguja.style.transform = `rotate(${meta}deg)`;
    const cerca = Math.abs(a - meta) < 20;
    dial.classList.toggle("bien", cerca);
    lleno = cerca ? lleno + dt : Math.max(0, lleno - dt * 0.6);
    barra.style.width = Math.min(100, lleno / 1.8 * 100) + "%";
    if (lleno >= 1.8) { suena("ficha"); exito(); return false; }
  });
}

const MONTA = { cables, interruptores, calibrar, secuencia, mantener, vagoneta, dinamita, microscopio, caldera, valvula };
