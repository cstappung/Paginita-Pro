/* PROVISORIO de la Base (dueño: Movimiento): teclado y ratón o dedo → entrada. */
export function crea(ctx) {
  const { lienzo, accion, ajustes, estado } = ctx, ab = new AbortController(), op = { signal: ab.signal };
  const tecla = {}, cola = {}; let giro = 0, alza = 0;
  const POR = { Space: 'salta', KeyC: 'desliza', ShiftLeft: 'impulso', KeyE: 'impulso', KeyQ: 'poder', M0: 'tajo', M2: 'impulso' };
  // `cola`: una tecla apretada y soltada entre dos pasos igual cuenta uno.
  const baja = c => { tecla[c] = 1; if (POR[c]) cola[POR[c]] = 1; }, sube = c => { tecla[c] = 0; };
  addEventListener('keydown', e => { if (estado() !== 'juega') return; if (e.code === 'Space') e.preventDefault(); if (e.repeat) return; if (e.code === 'KeyR') accion('reinicia'); else if (e.code === 'Escape' || e.code === 'KeyP') accion('pausa'); else baja(e.code); }, op);
  addEventListener('keyup', e => sube(e.code), op);
  addEventListener('blur', () => { for (const k in tecla) tecla[k] = 0; }, op);
  const gira = (x, y, k) => { giro -= x * k * ajustes.sens; alza = Math.max(-1000, Math.min(1000, alza - y * k * ajustes.sens * (ajustes.invertir ? -1 : 1))); };
  addEventListener('mousemove', e => { if (document.pointerLockElement === lienzo) gira(e.movementX, e.movementY, 1.37); }, op);
  addEventListener('mousedown', e => { if (document.pointerLockElement === lienzo) baja('M' + e.button); }, op);
  addEventListener('mouseup', e => sube('M' + e.button), op);
  addEventListener('contextmenu', e => { if (estado() === 'juega') e.preventDefault(); }, op);
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && estado() === 'juega' && !ctx.tactil) accion('pausa'); }, op);
  // dedo: mitad izquierda mueve, mitad derecha mira
  let jx = 0, jz = 0, jid = null, lid = null, j0, l0, caja = null;
  if (ctx.tactil) {
    caja = document.createElement('div'); caja.className = 'tactil'; caja.hidden = true;
    caja.innerHTML = [['salta', 'Saltar', 20, 120], ['tajo', 'Cortar', 104, 60], ['impulso', 'Impulso', 20, 28], ['desliza', 'Deslizar', 188, 24]].map(([b, t, r, f]) => `<b data-b="${b}" style="right:${r}px;bottom:${f}px">${t}</b>`).join('') + '<b data-b="pausa" class="tp">❚❚</b>';
    ctx.caja.appendChild(caja); const P = {};
    caja.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) { const b = t.target.dataset.b; if (b === 'pausa') accion('pausa'); else if (b) { P[t.identifier] = b; tecla['T' + b] = 1; cola[b] = 1; if (b === 'tajo') { lid = t.identifier; l0 = [t.clientX, t.clientY]; } } else if (t.clientX < innerWidth * .42) { jid = t.identifier; j0 = [t.clientX, t.clientY]; } else { lid = t.identifier; l0 = [t.clientX, t.clientY]; } } }, { passive: false });
    caja.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { if (t.identifier === jid) { const f = v => Math.max(-1, Math.min(1, v / 44)); jx = f(t.clientX - j0[0]); jz = f(t.clientY - j0[1]); } if (t.identifier === lid) { gira(t.clientX - l0[0], t.clientY - l0[1], 3); l0 = [t.clientX, t.clientY]; } } }, { passive: false });
    const f = e => { for (const t of e.changedTouches) { if (t.identifier === jid) { jid = null; jx = jz = 0; } if (t.identifier === lid) lid = null; const b = P[t.identifier]; if (b) { tecla['T' + b] = 0; delete P[t.identifier]; } } };
    caja.addEventListener('touchend', f); caja.addEventListener('touchcancel', f);
  }
  return {
    lee() {
      const s = (a, b) => tecla[a] || tecla[b] ? 1 : 0;
      const e = { ax: jx || s('KeyD', 'ArrowRight') - s('KeyA', 'ArrowLeft'), az: jz || s('KeyS', 'ArrowDown') - s('KeyW', 'ArrowUp'), giro, alza };
      for (const b of ['salta', 'desliza', 'impulso', 'tajo', 'poder']) e[b] = !!cola[b] || !!tecla['T' + b];
      for (const c in POR) if (tecla[c]) e[POR[c]] = true;
      for (const b in cola) cola[b] = 0;
      return e;
    },
    /* Hacia dónde se mira ahora mismo, sin esperar al próximo paso. */
    mira: () => ({ giro, alza }),
    reinicia(est) { giro = est.giro; alza = 0; }, evento(ev, est) { if (ev[0] === 'revive') { giro = est.giro; alza = 0; } },
    toma() { if (caja) { caja.hidden = false; return; } const p = o => lienzo.requestPointerLock(o); try { p({ unadjustedMovement: true })?.catch?.(() => p()?.catch?.(() => {})); } catch (_) { try { p(); } catch (e) {} } },
    deja() { if (caja) caja.hidden = true; if (document.pointerLockElement) document.exitPointerLock(); for (const k in tecla) tecla[k] = 0; },
    suelta() { ab.abort(); caja?.remove(); },
  };
}
