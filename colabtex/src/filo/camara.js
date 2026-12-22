/* PROVISORIO de la Base (dueño: Movimiento): la cámara en primera persona. */
export function crea(ctx) {
  const cam = ctx.camara, G = Math.PI / 2048; let alto = 1.62, incl = 0, fov = 74, golpe = 0, paso = 0;
  return {
    reinicia() { alto = 1.62; incl = golpe = 0; },
    evento(ev) { if (ev[0] === 'cae') golpe = Math.min(.7, ev[1] / 16); },
    cuadro(e, dt, a) {
      const m = ctx.estado() === 'juega' && ctx.mira ? ctx.mira() : e, v = Math.sqrt(e.vx * e.vx + e.vz * e.vz), q = k => Math.min(1, dt * k);
      alto += ((e.h < 1 ? .62 : 1.62) - alto) * q(16); incl += ((ctx.ajustes.inclinacion ? e.muro * .24 : 0) - incl) * q(10); golpe *= Math.exp(-dt * 9);
      const pisa = (e.suelo && !e.desl || e.muro) && ctx.ajustes.balanceo ? Math.min(1, v / 10) : 0; paso += v * dt * .86 * (pisa ? 1 : 0);
      cam.position.set(e.xa + (e.x - e.xa) * a + Math.cos(paso) * .022 * pisa, e.ya + (e.y - e.ya) * a + alto + Math.abs(Math.sin(paso)) * .05 * pisa - golpe * .13, e.za + (e.z - e.za) * a);
      cam.rotation.set(m.alza * G - golpe * .035, m.giro * G, incl);
      const f = 74 + Math.min(1, Math.max(0, v - 8) / 12) * 9 + (e.dash > 0 ? 9 : 0) - (e.lento ? 6 : 0); fov += (f - fov) * q(e.dash > 0 ? 24 : 7);
      cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    },
  };
}
