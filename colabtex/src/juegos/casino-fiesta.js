/* El festejo del casino: el saldo que rueda, las monedas que vuelan hasta
   él y el cartel de los premios grandes. Solo se festeja lo que se gana de
   verdad (`neto` > 0): recuperar parte de la apuesta no es un premio. */
import { MONEDA } from "./monedas-vista.js";
import { formatoMonedas } from "./monedas.js";
import { formatoPago, numeroEs } from "./casino-motor.js";
import { suena } from "./sonido.js";

/* 0 nada · 1 el «+X» · 2 GRAN PREMIO · 3 PREMIO MAYOR. */
export function nivelFiesta(neto, mult) {
  if (!(neto > 0)) return 0;
  if (mult >= 25 || neto >= 3000) return 3;
  return mult >= 8 || neto >= 800 ? 2 : 1;
}
export function crearFiesta(raiz, { reduce = false } = {}) {
  const saldo = raiz.querySelector("[data-cs-saldo]"), caja = raiz.querySelector(".jg-cs-saldo");
  let visto = null, raf = 0, capa = null, fin = 0;
  /* El número rueda hasta su valor; al subir, la caja brilla. */
  function pinta(n) {
    const pon = v => { const t = formatoMonedas(v); if (saldo.textContent !== t) saldo.textContent = t; };
    if (visto === null || reduce || Math.abs(n - visto) < 1) { cancelAnimationFrame(raf); visto = n; pon(n); return; }
    if (n === visto) return;
    const de = visto, t0 = performance.now(), dur = n > de ? 900 : 280; visto = n;
    if (n > de) { caja.classList.remove("sube"); void caja.offsetWidth; caja.classList.add("sube"); }
    cancelAnimationFrame(raf);
    const paso = t => { const k = Math.min(1, (t - t0) / dur), q = 1 - Math.pow(1 - k, 3); pon(k < 1 ? Math.floor(de + (n - de) * q) : n); if (k < 1) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
  }
  function vuelan(desde, n) {
    if (reduce || !desde) return;
    const r = raiz.getBoundingClientRect(), b = caja.getBoundingClientRect(), x0 = desde.left + desde.width / 2 - r.left, y0 = desde.top + desde.height * 0.45 - r.top;
    const dx = b.left + 16 - r.left - x0, dy = b.top + b.height / 2 - r.top - y0;
    if (b.bottom < 0) return;
    for (let i = 0; i < n; i++) {
      const m = document.createElement("i"); m.className = "jg-cs-vuela"; m.innerHTML = MONEDA; m.style.left = x0 + "px"; m.style.top = y0 + "px"; raiz.appendChild(m);
      const ax = (Math.random() - 0.5) * 220, ay = -40 - Math.random() * 90;
      m.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 0 }, { transform: `translate(${ax}px,${ay}px) scale(1.15)`, opacity: 1, offset: 0.35, easing: "cubic-bezier(.5,0,.8,.5)" }, { transform: `translate(${dx}px,${dy}px) scale(.55)`, opacity: 0.9 }],
        { duration: 820 + Math.random() * 260, delay: i * 38, easing: "cubic-bezier(.2,.8,.4,1)", fill: "backwards" }).onfinish = () => m.remove();
    }
  }
  /* `escena`: el elemento sobre el que se festeja. `cartel`: el juego ya
     dice lo ganado, así que un premio chico solo lanza monedas. */
  function celebra({ neto, mult = 0, titulo = "", escena, cartel = false }) {
    const nv = nivelFiesta(neto, mult);
    if (!nv || !escena) return nv;
    vuelan(escena.getBoundingClientRect(), nv === 1 ? 6 : nv === 2 ? 14 : 24);
    if (nv === 1 && cartel) return nv;
    if (capa) capa.remove(); clearTimeout(fin);
    capa = document.createElement("div"); capa.className = "jg-cs-fiesta n" + nv;
    capa.innerHTML = nv === 1 ? `<div class="mas"><span translate="no">+${formatoPago(neto)}</span> ${MONEDA}</div>`
      : `<div class="rayos"></div><div class="cartel"><small>${nv === 3 ? "Premio mayor" : "Gran premio"}</small>${titulo ? `<em></em>` : ""}<strong><span translate="no" data-n>+0</span> ${MONEDA}</strong></div>`;
    if (nv > 1 && titulo) capa.querySelector("em").textContent = titulo;
    escena.appendChild(capa);
    const dura = nv === 1 ? 1500 : nv === 2 ? 2600 : 3800, el = capa.querySelector("[data-n]");
    if (el) {
      const t0 = performance.now(), mia = capa, sube = nv === 2 ? 900 : 1700;
      const paso = t => { if (capa !== mia) return; const k = reduce ? 1 : Math.min(1, (t - t0) / sube), v = neto * (1 - Math.pow(1 - k, 2.4)); el.textContent = "+" + (k < 1 ? numeroEs(Math.floor(v), 0, 0) : formatoPago(neto)); if (k < 1) requestAnimationFrame(paso); };
      paso(t0); if (nv === 3) setTimeout(() => capa === mia && suena("cobra", 5), 700);
    }
    const mia = capa; fin = setTimeout(() => { mia.classList.add("fuera"); setTimeout(() => { mia.remove(); if (capa === mia) capa = null; }, 320); }, dura);
    return nv;
  }
  return { pinta, celebra, fin() { cancelAnimationFrame(raf); clearTimeout(fin); capa = null; } };
}
