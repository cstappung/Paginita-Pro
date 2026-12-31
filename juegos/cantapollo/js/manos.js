/* ¡Canta, Pollo! — jugar con las manos.

   Todo lo que se le hace al pollo se le hace a él, no a un botón: se le toca
   para el charchazo, y las cosas de la mesa se arrastran (o se lanzan) hasta
   donde está. El que no arrastra también puede: tocar una cosa la levanta y
   cuenta qué hace; tocarla otra vez, o tocar al pollo, la lanza. Con teclado,
   cada cosa es un botón de verdad.

   Aquí no hay reglas: `c.puede(id)` dice si se puede y `c.lanza(id)` lo juega.
   La mesa se vuelve a pintar cuando llega una jugada, aunque haya algo en la
   mano, así que se recuerda el id y nunca el elemento. */
import { ICONOS } from "./iconos.js";

const acota = (x, a, b) => Math.max(a, Math.min(b, x));
const quieto = matchMedia("(prefers-reduced-motion: reduce)");

export function crearManos(c) {
  const { escena, mesada, mira, manitos } = c;
  let elegida = null, lleva = null, trago = false;   // trago: el clic que viene después de un arrastre
  const cosa = id => mesada.querySelector(`[data-cosa="${id}"]`);

  /* La silueta del pollo en la pantalla, para apuntarle con el dedo. */
  function caja(actor) {
    if (!actor || !actor.raiz.parent || !actor.raiz.visible) return null;
    const E = c.E(), W = escena.clientWidth, H = escena.clientHeight, a = E.aPantalla(actor.punto("cabeza", 0, .5, 0)), b = E.aPantalla(actor.raiz.position.clone());
    if (a.z > 1) return null; const y0 = a.y * H, y1 = b.y * H, alto = Math.max(60, y1 - y0); return { x: (a.x + b.x) / 2 * W, y: (y0 + y1) / 2, y0, y1, alto, ancho: alto * .62 };
  }
  const dentro = (b, x, y, k = 1) => !!b && Math.abs(x - b.x) < b.ancho * .5 * k + 14 && Math.abs(y - b.y) < b.alto * .5 * k + 14;
  const local = e => { const r = escena.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const pollo = () => caja(c.T().P);

  function marca() {
    for (const b of mesada.querySelectorAll("[data-cosa]")) { b.classList.toggle("arriba", b.dataset.cosa === elegida); b.classList.toggle("fuera", !!lleva && lleva.va && b.dataset.cosa === lleva.id); }
    mira.hidden = !(elegida || (lleva && lleva.va));
  }
  function suelta() { if (elegida) { elegida = null; c.previa(null); } marca(); }
  function elige(id) { elegida = id; c.previa(id); marca(); }

  function dibujo(id, x, y, w) { const d = document.createElement("div"); d.className = "vuelo"; d.innerHTML = c.icono(id); d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w}px`; document.body.append(d); return d; }
  function lanza(id, el, x, y) {
    const b = pollo(), r = escena.getBoundingClientRect(); suelta();
    if (!b || !c.puede(id)) { if (el) el.remove(); marca(); return; }
    if (!el) { const o = cosa(id), q = o ? o.getBoundingClientRect() : r; x = q.left + q.width / 2; y = q.top + q.height / 2; el = dibujo(id, x, y, q.width || 80); }
    const X = r.left + b.x - x, Y = r.top + b.y - b.alto * .12 - y, d = quieto.matches ? 1 : acota(Math.hypot(X, Y) * .9, 150, 330);
    { const o = cosa(id); if (o) o.classList.add("fuera"); } c.suena("vuela");
    el.animate([{ transform: "translate(-50%,-50%)" }, { transform: `translate(-50%,-50%) translate(${X * .5}px,${Y * .5 - 46}px) rotate(${X < 0 ? -260 : 260}deg) scale(1.15)`, offset: .5 }, { transform: `translate(-50%,-50%) translate(${X}px,${Y}px) rotate(${X < 0 ? -540 : 540}deg) scale(.55)` }], { duration: d, easing: "ease-in", fill: "forwards" }).onfinish = () => { el.remove(); c.lanza(id); };
  }

  /* ---------- la mesa ---------- */
  mesada.addEventListener("pointerdown", e => {
    trago = false; const b = e.target.closest("[data-cosa]"); if (!b || e.button > 0 || lleva) return;
    const id = b.dataset.cosa; if (!c.puede(id)) return;
    lleva = { id, p: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), vy: 0, vx: 0, va: false, w: Math.max(84, b.offsetWidth * 1.15), el: null, g: 0 };
  });
  addEventListener("pointermove", e => {
    if (!lleva || e.pointerId !== lleva.p) return; const l = lleva, t = performance.now(), dt = Math.max(1, t - l.t);
    if (!l.va) { if (Math.hypot(e.clientX - l.x0, e.clientY - l.y0) < 8) return; l.va = true; elegida = null; l.el = dibujo(l.id, e.clientX, e.clientY, l.w); c.previa(l.id); c.suena("carta"); marca(); }
    l.vx += ((e.clientX - l.x) / dt - l.vx) * .4; l.vy += ((e.clientY - l.y) / dt - l.vy) * .4; l.x = e.clientX; l.y = e.clientY; l.t = t;
    l.g += (acota(l.vx * 26, -38, 38) - l.g) * .35; const alza = e.pointerType === "mouse" ? 0 : 34;   // con el dedo encima no se vería
    l.el.style.left = l.x + "px"; l.el.style.top = l.y - alza + "px"; l.el.style.transform = `translate(-50%,-50%) rotate(${l.g.toFixed(1)}deg)`;
    const [x, y] = local(e); mira.classList.toggle("encima", dentro(pollo(), x, y - alza, 1.35));
  });
  const fin = e => {
    if (!lleva || e.pointerId !== lleva.p) return; const l = lleva; lleva = null; if (!l.va) return; trago = true; setTimeout(() => { trago = false; }, 60);
    const [x, y] = local(e), alza = e.pointerType === "mouse" ? 0 : 34, tiro = l.vy < -.55 && l.y0 - l.y > 46 && performance.now() - l.t < 90; mira.classList.remove("encima"); c.previa(null);
    if (e.type === "pointerup" && (dentro(pollo(), x, y - alza, 1.35) || tiro)) { l.el.style.transform = ""; lanza(l.id, l.el, l.x, l.y - alza); marca(); c.aprendio(); return; }
    const o = cosa(l.id), q = o && o.getBoundingClientRect(), X = q ? q.left + q.width / 2 - l.x : 0, Y = q ? q.top + q.height / 2 - l.y + alza : 60;
    l.el.animate([{ transform: "translate(-50%,-50%)" }, { transform: `translate(-50%,-50%) translate(${X}px,${Y}px) scale(.8)` }], { duration: 190, easing: "ease-out" }).onfinish = () => { l.el.remove(); marca(); }; c.suena("clic");
  };
  addEventListener("pointerup", fin); addEventListener("pointercancel", fin);
  mesada.addEventListener("click", e => {
    if (trago) { trago = false; return; } const b = e.target.closest("[data-cosa]"); if (!b) return; const id = b.dataset.cosa;
    if (!c.puede(id)) { b.animate([{ rotate: "-5deg" }, { rotate: "5deg" }, { rotate: "0deg" }], 180); c.previa(id, true); return; }
    if (elegida === id) lanza(id); else { c.suena("carta"); elige(id); }
  });
  mesada.addEventListener("pointerover", e => { if (e.pointerType !== "mouse" || lleva || elegida) return; const b = e.target.closest("[data-cosa]"); c.previa(b && c.puede(b.dataset.cosa) ? b.dataset.cosa : null, true); });
  mesada.addEventListener("pointerleave", () => { if (!lleva && !elegida) c.previa(null); });
  mesada.addEventListener("focusin", e => { const b = e.target.closest("[data-cosa]"); if (b && b.matches(":focus-visible") && !elegida) c.previa(b.dataset.cosa, true); });

  /* ---------- tocar en la pieza ---------- */
  const lona = escena.querySelector("canvas");
  lona.addEventListener("pointerdown", e => {
    if (e.button > 0) return; const [x, y] = local(e), b = pollo();
    if (dentro(b, x, y)) { if (elegida) lanza(elegida); else c.tocaPollo(x, y); return; }
    if (elegida) { suelta(); return; }
    if (dentro(caja(c.yo()), x, y, .9)) c.tocaYo(); else c.tocaFondo();
  });
  lona.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || lleva) return; const [x, y] = local(e), si = (elegida || c.puedeMano()) && dentro(pollo(), x, y);
    lona.style.cursor = si ? (ICONOS.cursor && !elegida ? `url(${ICONOS.cursor}) 26 20, pointer` : "pointer") : "";
  });

  /* El dedo que enseña, hasta que se lance algo por primera vez. */
  let proxima = 0;
  function ensena(t) {
    if (t < proxima || lleva || elegida || !c.ensena() || quieto.matches) return; const o = mesada.querySelector("[data-cosa]:not([aria-disabled=true])"), b = pollo(); if (!o || !b) return;
    proxima = t + 4200; const q = o.getBoundingClientRect(), r = escena.getBoundingClientRect(), d = document.createElement("div"), X = r.left + b.x - q.left - q.width / 2, Y = r.top + b.y - q.top - q.height / 2;
    d.className = "dedo"; d.innerHTML = `<span>${c.icono(o.dataset.cosa)}</span>👆`; d.style.left = q.left + q.width / 2 + "px"; d.style.top = q.top + q.height / 2 + "px"; document.body.append(d);
    const z = "translate(-50%,-50%) "; d.animate([{ transform: z, opacity: 0 }, { transform: z + "scale(.9)", opacity: 1, offset: .18 }, { transform: z + `translate(${X}px,${Y}px)`, opacity: 1, offset: .75 }, { transform: z + `translate(${X}px,${Y}px) scale(1.2)`, opacity: 0 }], { duration: 1700, easing: "ease-in-out" }).onfinish = () => d.remove();
  }

  return {
    caja, pollo, suelta, marca, lanza: id => { if (c.puede(id)) lanza(id); }, get ocupadas() { return !!(lleva && lleva.va); },
    paso(t) {
      const b = !mira.hidden || !manitos.hidden ? pollo() : null;
      if (b) { if (!mira.hidden) { const s = Math.max(120, b.alto * 1.02); mira.style.cssText = `width:${s}px;height:${s}px;transform:translate(${(b.x - s / 2).toFixed(1)}px,${(b.y - s / 2).toFixed(1)}px)`; } if (!manitos.hidden) { const y = c.tope() - manitos.offsetHeight - 6, tapa = y < b.y1 - b.alto * .22; manitos.style.transform = `translate(-50%,0) translate(${(tapa ? Math.max(60, b.x - b.ancho * .95) : b.x).toFixed(1)}px,${acota(b.y1 - 12, 60, y).toFixed(1)}px)`; } }
      ensena(t);
    }
  };
}
