// Teclado y mouse, mando y pantalla táctil, todo convertido en lo mismo:
// `mov` (x a la derecha, y adelante), `giro` acumulado y botones.
//
// `on` dice qué está apretado; `pulso(b)` contesta una sola vez por apretón.
const TECLA = {
  KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd',
  ShiftLeft: 'corre', ShiftRight: 'corre', ControlLeft: 'agacha', KeyC: 'agacha', Space: 'salta', KeyE: 'usa', KeyR: 'recarga',
  KeyQ: 'cambia', Digit1: 'arma0', Digit2: 'arma1', Digit3: 'arma2', KeyF: 'golpe', KeyG: 'duro', KeyT: 'gallina', KeyV: 'habla', Tab: 'tabla',
};
export class Control {
  constructor(lienzo, { alPausar, alHablar }) {
    this.l = lienzo; this.on = {}; this.p = {}; this.mov = { x: 0, y: 0 }; this.gx = this.gy = 0;
    this.sens = +localStorage.getItem('y2.sens') || 1; this.invierte = localStorage.getItem('y2.inv') === '1';
    this.tactil = matchMedia('(pointer: coarse)').matches; this.activo = false; this.alPausar = alPausar; this.alHablar = alHablar;
    this.mando = false; this.dedo = { x: 0, y: 0 };
    const abajo = (b, v) => { if (v && !this.on[b]) this.p[b] = 1; if (b === 'habla' && !!this.on[b] !== v) this.alHablar(v); this.on[b] = v; };
    this.aprieta = abajo;
    addEventListener('keydown', e => {
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.code === 'Escape' || e.code === 'KeyP') { if (this.activo) this.alPausar(); return; }
      const b = TECLA[e.code]; if (!b || !this.activo) return;
      e.preventDefault(); if (e.repeat) return;
      if (b === 'w' && !this.on.w) { const t = performance.now(); if (t - (this.tW || -1e4) < 260) this.dobleW = this.p.corre = 1; this.tW = t; } // dos toques: correr
      abajo(b, true);
    });
    addEventListener('keyup', e => { const b = TECLA[e.code]; if (b) abajo(b, false); if (b === 'w') this.dobleW = 0; });
    addEventListener('blur', () => this.suelta());
    lienzo.addEventListener('mousedown', e => {
      if (!this.activo) return; e.preventDefault();
      if (!this.preso && !this.tactil) { this.toma(); return; }
      abajo(['fuego', 'golpe', 'apunta'][e.button] || 'usa', true);
    });
    addEventListener('mouseup', e => abajo(['fuego', 'golpe', 'apunta'][e.button] || 'usa', false));
    lienzo.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('wheel', e => { if (this.activo && this.preso) this.p.cambia = 1; }, { passive: true });
    addEventListener('mousemove', e => {
      if (!this.preso || !this.activo) return;
      // Algunos navegadores sueltan de vez en cuando un salto enorme.
      if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
      this.gx += e.movementX * .0021 * this.sens; this.gy += e.movementY * .0021 * this.sens * (this.invierte ? -1 : 1);
    });
    document.addEventListener('pointerlockchange', () => {
      this.preso = document.pointerLockElement === lienzo;
      if (!this.preso && this.activo && !this.mando) { this.suelta(); this.alPausar(); }
    });
    if (this.tactil) this.tactiles();
  }
  toma() { if (!this.tactil) try { const q = this.l.requestPointerLock(); q && q.catch && q.catch(() => {}); } catch { /* sin gesto */ } }
  libera() { this.suelta(); if (document.pointerLockElement) document.exitPointerLock(); }
  suelta() { for (const b in this.on) { if (b === 'habla' && this.on[b]) this.alHablar(false); this.on[b] = false; } this.p = {}; this.dobleW = 0; this.dedo.x = this.dedo.y = 0; }
  get corre() { return !!(this.on.corre || this.dobleW); }
  pulso(b) { const v = this.p[b]; this.p[b] = 0; return !!v; }

  paso(dt, apunta) {
    const o = this.on, m = this.mov;
    m.x = (o.d ? 1 : 0) - (o.a ? 1 : 0) + this.dedo.x; m.y = (o.w ? 1 : 0) - (o.s ? 1 : 0) + this.dedo.y;
    // Los botones del mando llegan como teclas (Mando.configura en main.js);
    // aquí solo se leen los gatillos y el stick de mirar.
    const M = window.Mando, st = M && M.conectado() && this.activo ? M.estado() : null;
    if (st && st.modo !== 'cursor') {
      this.mando = true;
      const { rx = 0, ry = 0 } = st.ejes, v = (apunta ? 1.5 : 3.3) * this.sens * dt;
      this.gx += rx * Math.abs(rx) * v; this.gy += ry * Math.abs(ry) * v * .75 * (this.invierte ? -1 : 1);
      for (const [n, q] of [['fuego', 'rt'], ['apunta', 'lt']]) { const w = st.b[q] > .4; if (w !== !!this['g_' + n]) { this['g_' + n] = w; this.aprieta(n, w); } }
    } else if (this.mando) { this.mando = false; this.aprieta('fuego', false); this.aprieta('apunta', false); this.g_fuego = this.g_apunta = false; }
    const l = Math.hypot(m.x, m.y); if (l > 1) { m.x /= l; m.y /= l; }
  }

  tactiles() {
    const zona = document.getElementById('tactil'); if (!zona) return;
    zona.hidden = false;
    const palo = zona.querySelector('.palo'), bola = zona.querySelector('.bola');
    let id = null, x0 = 0, y0 = 0, mira = null, mx = 0, my = 0;
    const base = zona.querySelector('.fondo');
    base.addEventListener('pointerdown', e => {
      base.setPointerCapture(e.pointerId);
      if (e.clientX < innerWidth * .45 && id === null) { id = e.pointerId; x0 = e.clientX; y0 = e.clientY; palo.style.cssText = `left:${x0}px;top:${y0}px;bottom:auto;margin:${-palo.offsetWidth / 2}px;opacity:1`; /* centrada en el dedo */ }
      else if (mira === null) { mira = e.pointerId; mx = e.clientX; my = e.clientY; }
    });
    base.addEventListener('pointermove', e => {
      if (e.pointerId === id) {
        let x = (e.clientX - x0) / 55, y = (e.clientY - y0) / 55; const l = Math.hypot(x, y); this.on.corre = l > 1.35 && y < -.7;
        if (l > 1) { x /= l; y /= l; } this.dedo.x = x; this.dedo.y = -y; bola.style.transform = `translate(${x * 32}px,${y * 32}px)`;
      } else if (e.pointerId === mira) { this.gx += (e.clientX - mx) * .0056 * this.sens; this.gy += (e.clientY - my) * .0046 * this.sens; mx = e.clientX; my = e.clientY; }
    });
    const fin = e => { if (e.pointerId === id) { id = null; this.dedo.x = this.dedo.y = 0; this.on.corre = false; palo.style.cssText = ''; bola.style.transform = ''; } if (e.pointerId === mira) mira = null; };
    base.addEventListener('pointerup', fin); base.addEventListener('pointercancel', fin);
    for (const b of zona.querySelectorAll('[data-b]')) {
      const n = b.dataset.b; let q = null;
      // Los botones de disparo también dejan mirar mientras se mantienen.
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); q = [e.clientX, e.clientY]; if (n === 'pausa') return this.alPausar(); if (n === 'apunta') { this.aprieta(n, !this.on[n]); b.classList.toggle('on', this.on[n]); } else this.aprieta(n, true); });
      b.addEventListener('pointermove', e => { if (q && n === 'fuego') { this.gx += (e.clientX - q[0]) * .0056 * this.sens; this.gy += (e.clientY - q[1]) * .0046 * this.sens; q = [e.clientX, e.clientY]; } });
      const s = () => { q = null; if (n !== 'apunta') this.aprieta(n, false); };
      b.addEventListener('pointerup', s); b.addEventListener('pointercancel', s);
    }
  }
}
