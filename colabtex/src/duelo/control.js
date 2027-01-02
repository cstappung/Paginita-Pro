/* Mundos Partidos: de teclas, mandos y dedos a la máscara de botones del motor.
   Teclado: un jugador usa las dos manos como quiera (WASD o flechas + JKL);
   de a dos, el primero toma WASD + FGH y el segundo flechas + JKL.
   Los mandos se leen directo (hace falta saber cuál es cuál); ../audio/mando.js
   solo mueve el cursor de los menús. */
import MOT from "../../../juegos/duelo/motor.js";
const { B } = MOT;
const IZQ = { KeyA: B.IZQ, KeyD: B.DER, KeyW: B.ARR, KeyS: B.ABA }, FLE = { ArrowLeft: B.IZQ, ArrowRight: B.DER, ArrowUp: B.ARR, ArrowDown: B.ABA };
const DERE = { KeyJ: B.GOLPE, KeyK: B.FUERTE, KeyL: B.KI, KeyU: B.GUARDIA, KeyI: B.PODER, KeyO: B.DEFIN, KeyP: B.DESP };
export const TECLAS = {
  uno: [{ ...IZQ, ...FLE, ...DERE, Space: B.DASH, ShiftLeft: B.GUARDIA, ShiftRight: B.DASH, Enter: B.DASH }, {}],
  dos: [{ ...IZQ, KeyF: B.GOLPE, KeyG: B.FUERTE, KeyH: B.KI, KeyR: B.GUARDIA, KeyT: B.PODER, KeyY: B.DEFIN, KeyQ: B.DESP, Space: B.DASH, ShiftLeft: B.GUARDIA }, { ...FLE, ...DERE, Enter: B.DASH, ShiftRight: B.DASH, NumpadEnter: B.DASH }]
};
/* Botones del mando «standard»: 0 abajo, 1 derecha, 2 izquierda, 3 arriba… */
const PAD = { 0: B.DASH, 1: B.KI, 2: B.GOLPE, 3: B.FUERTE, 4: B.GUARDIA, 5: B.PODER, 6: B.GUARDIA, 7: B.DEFIN, 10: B.DESP, 11: B.DESP, 12: B.ARR, 13: B.ABA, 14: B.IZQ, 15: B.DER };

export class Control {
  constructor() { this.t = new Set(); this.dos = false; this.tac = 0; this.toques = 0; this.activo = false; this.usoTactil = false; this.sueltas = new Set();
    addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (!this.activo) return; const k = e.code; if (this.mapa().some(m => k in m)) { e.preventDefault(); this.t.add(k); this.sueltas.delete(k); this.usoTactil = false; } });
    /* un toque más corto que un paso igual cuenta: se suelta después de leerlo */
    addEventListener("keyup", e => { if (this.leida && this.leida.has(e.code)) this.t.delete(e.code); else if (this.t.has(e.code)) this.sueltas.add(e.code); }); addEventListener("blur", () => this.suelta()); }
  mapa() { return TECLAS[this.dos ? "dos" : "uno"]; }
  suelta() { this.t.clear(); this.sueltas.clear(); this.tac = 0; if (this.limpiaTactil) this.limpiaTactil(); }
  pads() { let l = []; try { l = [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length >= 8); } catch (_) {} return l; }
  pad(p) { let m = 0; for (const i in PAD) { const b = p.buttons[i]; if (b && (b.pressed || b.value > .5)) m |= PAD[i]; } const x = p.axes[0] || 0, y = p.axes[1] || 0; if (x < -.45) m |= B.IZQ; if (x > .45) m |= B.DER; if (y < -.5) m |= B.ARR; if (y > .5) m |= B.ABA; return m; }
  /* Las máscaras de este paso. */
  lee() {
    const s = [0, 0]; this.mapa().forEach((m, i) => { for (const k of this.t) if (m[k]) s[i] |= m[k]; }); this.leida = new Set(this.t); for (const k of this.sueltas) this.t.delete(k); this.sueltas.clear();
    const P = this.pads(); if (this.dos) { if (P.length > 1) { s[0] |= this.pad(P[0]); s[1] |= this.pad(P[1]); } else if (P.length) s[1] |= this.pad(P[0]); } else for (const p of P) s[0] |= this.pad(p); s[0] |= this.tac; return s;
  }
  vibra(i, fuerza, ms) { const P = this.pads(), p = this.dos && P.length > 1 ? P[i] : this.dos ? (i === 1 ? P[0] : null) : i === 0 ? P[0] : null; try { if (p && p.vibrationActuator) p.vibrationActuator.playEffect("dual-rumble", { duration: ms, strongMagnitude: fuerza, weakMagnitude: fuerza * .6 }); else if (this.usoTactil && i === 0 && navigator.vibrate && fuerza > .5) navigator.vibrate(Math.min(40, ms / 3)); } catch (_) {} }

  /* ---------- pantalla táctil: palanca que nace donde se apoya el dedo ---------- */
  tactil(raiz) {
    const zona = raiz.querySelector(".md-palanca"), base = raiz.querySelector(".md-base"), pomo = raiz.querySelector(".md-pomo"), bot = [...raiz.querySelectorAll("[data-b]")]; let id = null, ox = 0, oy = 0, mov = 0; const dedos = new Map();
    const junta = () => { let m = mov; dedos.forEach(b => { m |= B[b]; }); this.tac = m; };
    const pinta = (x, y) => { pomo.style.transform = `translate(${x}px,${y}px)`; };
    this.limpiaTactil = () => { id = null; mov = 0; dedos.clear(); bot.forEach(b => b.classList.remove("on")); pinta(0, 0); base.style.left = base.style.top = ""; };
    zona.addEventListener("pointerdown", e => { if (id !== null) return; e.preventDefault(); this.usoTactil = true; id = e.pointerId; try { zona.setPointerCapture(id); } catch (_) {} const r = zona.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; base.style.left = (ox - r.left) + "px"; base.style.top = (oy - r.top) + "px"; });
    zona.addEventListener("pointermove", e => { if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y), R = 46; if (l > R * 1.5) { ox += x * (1 - R * 1.5 / l); oy += y * (1 - R * 1.5 / l); const r = zona.getBoundingClientRect(); base.style.left = (ox - r.left) + "px"; base.style.top = (oy - r.top) + "px"; } if (l > R) { x *= R / l; y *= R / l; } pinta(x, y); mov = 0; if (l > 13) { const a = Math.atan2(-y, x) / Math.PI * 4; if (Math.abs(a) < 1.55) mov |= B.DER; if (Math.abs(a) > 2.45) mov |= B.IZQ; if (a > .95 && a < 3.05) mov |= B.ARR; if (a < -.95 && a > -3.05) mov |= B.ABA; } junta(); });
    const fin = e => { if (e.pointerId !== id) return; id = null; mov = 0; pinta(0, 0); base.style.left = base.style.top = ""; junta(); }; zona.addEventListener("pointerup", fin); zona.addEventListener("pointercancel", fin);
    const caja = raiz.querySelector(".md-botones"), cual = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest ? el.closest("[data-b]") : null; };
    const apreta = (p, b) => { const v = dedos.get(p); if (v === (b ? b.dataset.b : undefined)) return; if (v) { dedos.delete(p); if (![...dedos.values()].includes(v)) bot.forEach(x => x.dataset.b === v && x.classList.remove("on")); } if (b) { dedos.set(p, b.dataset.b); b.classList.add("on"); } junta(); };
    /* deslizar de un botón a otro también los aprieta */
    caja.addEventListener("pointerdown", e => { const b = cual(e); if (!b) return; e.preventDefault(); this.usoTactil = true; try { b.releasePointerCapture(e.pointerId); } catch (_) {} apreta(e.pointerId, b); }); addEventListener("pointermove", e => { if (dedos.has(e.pointerId)) { const b = cual(e); if (b) apreta(e.pointerId, b); } }); for (const k of ["pointerup", "pointercancel"]) addEventListener(k, e => apreta(e.pointerId, null)); raiz.addEventListener("contextmenu", e => e.preventDefault());
  }
}
