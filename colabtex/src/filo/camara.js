/* FILO — la cámara: los ojos de Centella. Dueño: Movimiento.
   Solo lee `est`. Todo lo que marea se puede apagar en los ajustes: balanceo
   (el vaivén al pisar) e inclinación (ladearse en los muros). */
const G = Math.PI / 2048;

export function crea(ctx) {
  const cam = ctx.camara, aj = ctx.ajustes, T = ctx.trazado;
  const DE_PIE = 1.62, BAJO = 0.6;
  let alto, incl, fov, esc, yAnt, sueloAnt, pisa, lado, muere, corta;
  // resortes: caída (hundirse al aterrizar) y tirón (impulso, trepar)
  const golpe = { x: 0, v: 0 }, tiron = { x: 0, v: 0 }, tajo = { x: 0, v: 0 };
  let choque = 0, reloj = 0, corto = false;                    // espadas que se cruzan: una sacudida corta de la imagen, nunca de la mira
  const resorte = (r, dt, k, c) => { for (let q = Math.min(dt, 0.05); q > 0; q -= 1 / 240) { const h = Math.min(q, 1 / 240); r.v += (-k * r.x - c * r.v) * h; r.x += r.v * h; } };
  function limpia() { alto = DE_PIE; incl = 0; esc = 0; yAnt = null; sueloAnt = true; pisa = 0; lado = 0; muere = 0; golpe.x = golpe.v = tiron.x = tiron.v = 0; tajo.x = tajo.v = choque = 0; corta = true; }
  limpia(); fov = 74;

  /* En una pantalla angosta (celular vertical) se abre el ángulo hasta ver al
     menos 56 grados a lo ancho; si no, se corre mirando por una ranura. */
  function ajustaFov(f) {
    const min = 2 * Math.atan(Math.tan(28 * Math.PI / 180) / cam.aspect) * 180 / Math.PI;
    return Math.min(104, Math.max(f, Math.min(98, min) + (f - 74)));
  }

  return {
    reinicia: limpia,
    evento(ev) {
      const q = ev[0];
      if (q === 'cae') golpe.v -= Math.min(2.6, ev[1] * 0.17);
      else if (q === 'salto' || q === 'saltoMuro') golpe.v += 0.45;
      else if (q === 'ventila') golpe.v -= 1.6;
      else if (q === 'trepa') tiron.v += 2.2;
      else if (q === 'impulso') tiron.v -= 1.3;
      else if (q === 'tajo') corto = true;
      // la maza se siente en todo el cuerpo: al soltarla, al caer con ella y al partir el piso
      else if (q === 'mazo') tiron.v += 0.9;
      else if (q === 'picada') { tiron.v += 1.6; golpe.v += 0.5; }
      else if (q === 'martillazo' || q === 'terremoto') { golpe.v -= 3.4; tiron.v -= 2.2; choque = 1.25; }
      else if (q === 'rompe' && ev[2] !== 'bolos') { choque = Math.max(choque, 0.75); tiron.v += 1.2; }
      else if (q === 'vuela') tiron.v -= 1.8;
      else if (q === 'cruza') choque = 1; else if (q === 'para' || q === 'bloquea') choque = Math.max(choque, 0.5);
      else if (q === 'muere') muere = 0.001;
      else if (q === 'revive') limpia();
      else if (q === 'zona') yAnt = null;                       // otro lugar, otra altura: no es un escalón
    },
    cuadro(e, dt, a) {
      const viva = ctx.estado() === 'juega' && ctx.mira ? ctx.mira() : e;
      const desvia = T.arma === 'pistola' ? 0 : 1;               // con pistola la mira no se mueve sola nunca: el tiro sale por el centro
      const calma = aj.tranquilo ? 0.4 : 1, q = k => 1 - Math.exp(-dt * k);
      const x = e.xa + (e.x - e.xa) * a, y = e.ya + (e.y - e.ya) * a, z = e.za + (e.z - e.za) * a;
      const v = Math.sqrt(e.vx * e.vx + e.vz * e.vz);

      // Un escalón mueve los pies de golpe; los ojos lo suben con suavidad.
      if (yAnt !== null && e.suelo && sueloAnt) esc = Math.max(-0.7, Math.min(0.7, esc - (y - yAnt)));
      esc *= Math.exp(-dt * 13); yAnt = y; sueloAnt = e.suelo;
      alto += ((e.h < 1 ? BAJO : DE_PIE) - alto) * q(e.h < 1 ? 17 : 12);
      resorte(golpe, dt, 210, 21); resorte(tiron, dt, 150, 17); if (corto) { corto = false; tajo.v += ctx.tajoK === 1 || ctx.tajoK === 3 ? -0.55 : 0.55; }   // la vista acompaña el corte (cual, en cortes.js)
      resorte(tajo, dt, 230, 20);
      reloj += dt; choque *= Math.exp(-dt * 13); const quieta = aj.tranquilo || !aj.balanceo, sac = quieta ? 0 : choque * choque * 0.022, tiembla = quieta ? 0 : (ctx.golpe || 0) * 0.07;   // ctx.golpe: explosiones (tiros.js)

      // Balanceo a la par de las pisadas del motor (est.zanc, est.pie).
      const anda = aj.balanceo && (e.muro || (e.suelo && !e.desl)) ? Math.min(1, v / K_CORRE) : 0;
      pisa += (anda - pisa) * q(9);
      const f = e.zanc || 0, arco = Math.sin(f * Math.PI), vaiven = Math.cos(f * Math.PI) * (e.pie || 1);

      // Se ladea alejándose del muro, y apenas al correrse de lado.
      const s = Math.sin(viva.giro * G), c = Math.cos(viva.giro * G), vl = e.vx * c - e.vz * s;
      lado += (vl - lado) * q(8);
      const mi = aj.inclinacion ? (e.muro ? e.muro * 0.23 : -lado * 0.0035) + (e.desl ? 0.035 : 0) : 0;
      incl += (mi * calma - incl) * q(e.muro ? 11 : 8);

      if (muere) muere = Math.min(1, muere + dt * 4.5);
      const cae = muere * muere;
      cam.position.set(
        x + c * vaiven * 0.024 * pisa * calma + tiembla * Math.sin(reloj * 71),
        y + alto + esc + (arco - 0.5) * 0.05 * pisa * calma + golpe.x * calma - cae * 0.75 + tiembla * Math.sin(reloj * 89 + 2),
        z - s * vaiven * 0.024 * pisa * calma);
      cam.rotation.set(
        viva.alza * G + (golpe.x * 0.22 * calma + tiron.x * 0.35 * calma + sac * Math.sin(reloj * 83) + Math.abs(tajo.x) * -0.25 * calma) * desvia - cae * 0.12,
        viva.giro * G + sac * 0.7 * Math.sin(reloj * 67 + 1) * desvia,
        incl + tajo.x * 0.8 * calma + (sac + tiembla * 0.3) * Math.sin(reloj * 97) + vaiven * 0.0035 * pisa * calma + cae * 0.42);

      // Correr ya abre la vista (80°) y lo que pase de ahí se nota (88° a 15 m/s).
      const rap = Math.min(1, Math.max(0, v - 7) / 8);
      const meta = 74 + (rap * 14 + (e.dash > 0 ? 9 : 0) - (e.lento ? 7 : 0)) * calma;
      fov = corta ? meta : fov + (meta - fov) * q(e.dash > 0 ? 22 : 7); corta = false;
      const F = ajustaFov(fov);
      if (Math.abs(F - cam.fov) > 0.01) { cam.fov = F; cam.updateProjectionMatrix(); }
      cam.updateMatrixWorld(true);
    },
  };
}
const K_CORRE = 10.5;
