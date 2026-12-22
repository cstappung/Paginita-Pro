/* Basta — lo que se mueve. Solo adornos: nada de aquí decide ni escribe
   jugadas, y si el aparato pide menos movimiento (`quieto()`) cada función
   deja el resultado final puesto y no anima.

   - Todo lo que vuela (la hoja que se da vuelta, el ¡BASTA!, el confeti)
     vive en `#baCapa`, una capa sin clics encima de la mesa: la escena se
     repinta entera con cada voto y ahí adentro se cortaría a la mitad.
   - Las copias que van a la capa pierden sus `id`: la pantalla busca sus
     piezas por `id` y encontraría la copia. */
export const quieto = () => { try { return matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (e) { return false; } };
const puede = el => !!el && typeof el.animate === "function" && !quieto();
const azar = (a, b) => a + Math.random() * (b - a);

/* El círculo a mano con lápiz rojo. `pathLength=1` para que el trazo se
   mida en fracciones: así se dibuja solo o se gasta con el reloj. */
const TRAZO = "M52 5C26 3 6 22 6 49c0 28 20 46 47 46 26 0 42-20 41-47C93 21 75 7 46 9";
export const circulo = (clase = "") => `<svg class="jg-ba-circ${clase ? " " + clase : ""}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${TRAZO}" pathLength="1"/><path class="v" d="${TRAZO}" pathLength="1"/></svg>`;

/* Garabatos a lápiz en lo que queda libre de la hoja, distintos por ronda. */
const DIBUJOS = [
  "M20 4l4 11 12 1-9 7 3 12-10-7-10 7 3-12-9-7 12-1z",
  "M20 20c0-3 5-3 5 1 0 6-10 6-10-1 0-10 16-10 16 1 0 14-22 14-22-1 0-14 14-18 24-10",
  "M20 34C4 22 6 8 14 8c4 0 6 4 6 6 0-2 2-6 6-6 8 0 10 14-6 26z",
  "M22 3L10 22h9l-4 15 15-21h-9l5-13z",
  "M20 5a15 15 0 1 0 .1 0M14 16v2M26 16v2M12 24c4 7 12 7 16 0",
  "M6 14l14-7 14 7v14l-14 8-14-8zM6 14l14 8 14-8M20 22v14",
  "M4 20c4-8 8-8 10 0s6 8 10 0 6-8 12 0",
  "M20 36V20M20 20c-8 0-12-6-12-12 8 0 12 4 12 12zM20 24c0-8 6-12 13-12 0 8-5 12-13 12z"
];
export function garabatos(semilla, n = 5) {
  let s = (Number(semilla) || 1) * 7919 % 2147483647;
  const al = () => (s = s * 48271 % 2147483647) / 2147483647;
  const usados = DIBUJOS.map((d, i) => [al(), i]).sort((a, b) => a[0] - b[0]).slice(0, n);
  return `<div class="jg-ba-garab" aria-hidden="true">${usados.map(([, i], k) =>
    `<svg viewBox="0 0 40 40" style="--g:${Math.round(al() * 40 - 20)}deg;--t:${(0.8 + al() * 0.6).toFixed(2)};--k:${k}"><path pathLength="1" d="${DIBUJOS[i]}"/></svg>`).join("")}</div>`;
}

function enCapa(capa, el, r) {
  const m = capa.getBoundingClientRect();
  el.style.cssText += `;position:absolute;margin:0;left:${r.left - m.left}px;top:${r.top - m.top}px;width:${r.width}px;height:${r.height}px;min-height:0`;
  capa.appendChild(el);
}
function copia(el) {
  const c = el.cloneNode(true);
  c.removeAttribute("id");
  c.querySelectorAll("[id]").forEach(x => x.removeAttribute("id"));
  const a = el.querySelectorAll("input"), b = c.querySelectorAll("input");
  a.forEach((x, i) => { if (b[i]) { b[i].value = x.value; b[i].disabled = true; } });
  c.setAttribute("aria-hidden", "true");
  return c;
}
const alFin = (an, el) => { const q = () => el.remove(); an.onfinish = q; an.oncancel = q; };

/* Dar vuelta la hoja: se copia la vieja ANTES de repintar y se llama a la
   función devuelta después, cuando la nueva ya está debajo. */
export function hojaVieja(capa, papel) {
  if (!puede(papel) || !capa) return () => {};
  const r = papel.getBoundingClientRect(), c = copia(papel);
  return () => {
    c.classList.add("volando");
    enCapa(capa, c, r);
    alFin(c.animate([
      { transform: "perspective(1800px) rotateY(0deg)", filter: "brightness(1)" },
      { transform: "perspective(1800px) rotateY(-50deg) skewY(-2deg)", filter: "brightness(.94)", offset: 0.5 },
      { transform: "perspective(1800px) rotateY(-96deg)", filter: "brightness(.8)" }
    ], { duration: 620, easing: "cubic-bezier(.45,.05,.6,1)", fill: "forwards" }), c);
  };
}
/* Un elemento que llega volando desde donde estaba otro (`de`: su rect). */
export function vuelaDesde(el, de, ms = 520) {
  if (!puede(el) || !de || !de.width) return;
  const a = el.getBoundingClientRect();
  if (!a.width) return;
  const dx = de.left + de.width / 2 - a.left - a.width / 2, dy = de.top + de.height / 2 - a.top - a.height / 2, k = Math.min(4, de.width / a.width);
  const fin = getComputedStyle(el).transform, base = fin === "none" ? "" : " " + fin;
  el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})${base}`, zIndex: 5 }, { transform: base.trim() || "none", zIndex: 5 }],
    { duration: ms, easing: "cubic-bezier(.3,.9,.3,1.08)" });
}
/* La nota que se despega y cae de la hoja. */
export function despega(capa, el) {
  if (!puede(el) || !capa) return;
  const r = el.getBoundingClientRect(), c = copia(el);
  enCapa(capa, c, r);
  alFin(c.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${azar(-20, 20)}px,110px) rotate(${azar(-35, 35)}deg)`, opacity: 0 }], { duration: 520, easing: "ease-in", fill: "forwards" }), c);
}

/* El grito: un timbre de goma que cae sobre la mesa con quien lo dio.
   `corto`: si después del grito todavía se escribe (+3 s, +10 s), no tapa. */
export function grito(capa, { avatar = "", quien = "", color = "#d6332a", corto = false }) {
  if (!capa) return;
  capa.querySelectorAll(".jg-ba-gritazo").forEach(x => x.remove());
  const d = document.createElement("div");
  d.className = "jg-ba-gritazo" + (corto ? " corto" : "");
  d.style.setProperty("--c", color);
  d.innerHTML = `<div class="rayos"></div><div class="timbre"><span>¡BASTA!</span></div><div class="quien"><span class="jg-ba-ava jg-con-marco">${avatar}</span>${quien}</div>`;
  capa.appendChild(d);
  setTimeout(() => d.remove(), corto ? 1100 : 1900);
  const mesa = capa.parentElement;
  if (puede(mesa)) mesa.animate([0, -7, 6, -4, 3, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? 3 : -2}px)` })).concat({ transform: "none" }), { duration: 380, delay: 130 });
}

/* Papelitos de cuaderno que caen desde arriba, con los colores de la sala. */
export function confeti(capa, colores, n = 70) {
  if (!puede(capa)) return;
  const w = capa.clientWidth, h = Math.min(capa.clientHeight, 900);
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i");
    p.className = "jg-ba-papelito";
    p.style.cssText = `left:${azar(0, w)}px;width:${azar(7, 13)}px;height:${azar(10, 18)}px;background-color:${colores[i % colores.length]}`;
    capa.appendChild(p);
    const x = azar(-90, 90), g = azar(-540, 540);
    alFin(p.animate([
      { transform: "translate(0,-30px) rotate(0) rotateX(0)", opacity: 1 },
      { transform: `translate(${x}px,${h * 0.55}px) rotate(${g * 0.6}deg) rotateX(${azar(300, 700)}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${x * 0.4}px,${h}px) rotate(${g}deg) rotateX(${azar(700, 1300)}deg)`, opacity: 0 }
    ], { duration: azar(2200, 3900), delay: azar(0, 700), easing: "cubic-bezier(.3,.3,.7,1)", fill: "both" }), p);
  }
}
/* Unas estrellas que saltan desde el botón al dar la ⭐. */
export function estrellas(capa, el, n = 9) {
  if (!puede(el) || !capa) return;
  const r = el.getBoundingClientRect(), m = capa.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "jg-ba-chispa"; s.textContent = i % 3 ? "★" : "✦";
    s.style.cssText = `left:${r.left - m.left + r.width / 2}px;top:${r.top - m.top + r.height / 2}px`;
    capa.appendChild(s);
    const a = (i / n) * 6.283 + azar(-0.3, 0.3), d = azar(30, 70);
    alFin(s.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1.1) rotate(${azar(-120, 120)}deg)`, opacity: 0 }],
      { duration: azar(480, 760), easing: "cubic-bezier(.1,.7,.4,1)", fill: "forwards" }), s);
  }
}

/* Un número que sube contando. El final ya está escrito en la página. */
export function cuenta(el, de, a, ms = 900, espera = 0) {
  if (!el || de === a || !puede(el)) return;
  const nodo = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
  if (!nodo) return;
  nodo.data = String(de);
  const t0 = performance.now() + espera;
  const paso = t => {
    if (!el.isConnected) return;
    const k = Math.max(0, Math.min(1, (t - t0) / ms));
    nodo.data = String(Math.round(de + (a - de) * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* La planilla entre rondas: parte con el orden y los totales de antes, se
   anotan los puntos de la ronda, suman los totales y cada fila se desliza a
   su puesto nuevo. Las filas traen `data-de`/`data-a` (totales). */
export function animaPlanilla(tabla) {
  if (!puede(tabla)) return;
  const filas = [...tabla.querySelectorAll("tbody tr")];
  if (!filas.length) return;
  const tops = filas.map(f => f.offsetTop);
  const antes = filas.map((f, i) => i).sort((a, b) => Number(filas[b].dataset.de) - Number(filas[a].dataset.de) || a - b);
  const SUBE = 1500;
  filas.forEach((f, i) => {
    const dy = tops[antes.indexOf(i)] - tops[i];
    if (dy) f.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 750, delay: SUBE + 250, easing: "cubic-bezier(.5,0,.2,1)", fill: "backwards" });
    const nota = f.querySelector("td.ultima");
    if (nota) nota.animate([{ transform: "scale(2.4) rotate(-14deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, delay: 350 + antes.indexOf(i) * 90, easing: "cubic-bezier(.2,1.5,.4,1)", fill: "backwards" });
    const fl = f.querySelector("td.nom i");
    if (fl) fl.animate([{ transform: "scale(0)" }, { transform: "scale(1.7)" }, { transform: "none" }], { duration: 420, delay: SUBE + 900, fill: "backwards" });
    cuenta(f.querySelector("td.tot"), Number(f.dataset.de), Number(f.dataset.a), 800, 700);
  });
}

/* El rodillo de letras. `avance()` va de 0 a 1 con la hora del servidor, así
   que quien entra tarde lo ve por la mitad y todos caen a la vez. */
export function creaRodillo(el, { tira, avance, alPasar, alCaer }) {
  const cinta = el.querySelector(".tira");
  let ultimo = -1, caido = false, vivo = true, sono = 0;
  function paso() {
    if (!vivo || caido) return;
    const k = avance();
    if (k >= 1) {
      caido = true;
      cinta.style.transform = `translateY(${-(tira.length - 1)}em)`;
      el.classList.remove("gira"); el.classList.add("cae");
      alCaer(k);
      return;
    }
    const pos = (1 - Math.pow(1 - Math.max(0, k), 3)) * (tira.length - 1);
    if (!quieto()) cinta.style.transform = `translateY(${-pos}em)`;
    const n = Math.round(pos);
    if (n !== ultimo) { ultimo = n; const t = performance.now(); if (t - sono > 55) { sono = t; alPasar(k); } }
  }
  const lazo = () => { if (!vivo || caido || !el.isConnected) return; paso(); requestAnimationFrame(lazo); };
  requestAnimationFrame(lazo);
  return { paso, para() { vivo = false; } };
}
