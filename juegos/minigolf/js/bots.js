/* ============================================================
   PRO GOLFITO — los rivales automáticos

   Qué hace: elige el golpe de un bot. Cómo: prueba muchos golpes en la MISMA
   física del juego (no adivina, simula), mira dónde quedaría la bola y se
   queda con el que la deja «más cerca» del hoyo. «Cerca» no es en línea
   recta: es la distancia caminando por la pista (`mapa`), con barandas,
   tubos y saltos incluidos. Después, según su nivel, le tiembla la mano.

   `plan` es un generador: calcula de a poquito para no trabar la pantalla.
   ============================================================ */
(function (raiz, fabrica) {
  const M = fabrica(typeof module === "object" && module.exports ? require("./motor.js") : raiz.MinigolfMotor);
  if (typeof module === "object" && module.exports) module.exports = M;
  else raiz.MinigolfBots = M;
})(typeof self !== "undefined" ? self : this, function (M) {
  "use strict";
  /* `prueba`: golpes que ensaya; `angulo` y `fuerza`: cuánto le tiembla la mano; `error`: cada cuánto se equivoca feo. */
  const NIVELES = {
    facil: { nombre: "Principiante", prueba: 90, angulo: 0.055, fuerza: 0.1, error: 0.22 },
    medio: { nombre: "Aficionado", prueba: 170, angulo: 0.022, fuerza: 0.05, error: 0.08 },
    dificil: { nombre: "Profesional", prueba: 320, angulo: 0.006, fuerza: 0.018, error: 0.01 }
  };
  const PASO = 0.25; // tamaño del cuadro del mapa de distancias

  /* Mapa de distancias al hoyo (Dijkstra sobre una cuadrícula). Se guarda en el propio hoyo. */
  function mapa(H, pisados) {
    /* cada puerta cerrada es un muro, y la meta pasa a ser su botón (que cuesta lo que falta desde ahí con la puerta abierta) */
    const cerradas = H.cosas.filter(c => c.t === "puerta" && pisados && !pisados[c.id]),
      llave = cerradas.map(c => c.id).join() || "-";
    const D0 = H.dist || (H.dist = {});
    if (D0[llave]) return D0[llave];
    const metas = [];
    for (const c of cerradas) {
      const m = mapa(H, Object.assign({}, pisados, { [c.id]: 1 }));
      for (const b of H.cosas) if (b.t === "boton" && b.id === c.id) metas.push([m.D[m.idx(b.x, b.y)] + 1, b.x, b.y]);
    }
    const x0 = H.bb[0] - 0.5,
      y0 = H.bb[1] - 0.5,
      nx = Math.ceil((H.bb[2] - x0 + 0.5) / PASO),
      ny = Math.ceil((H.bb[3] - y0 + 0.5) / PASO);
    /* dos pisos por cuadro: el de arriba (0 .. N-1) y, donde pasa un puente, el que queda debajo (N .. 2N-1) */
    const N = nx * ny,
      D = new Float64Array(2 * N).fill(1e9),
      tipo = new Uint8Array(2 * N),
      alto = new Float64Array(2 * N),
      doble = new Uint8Array(N);
    const cx = i => x0 + (i + 0.5) * PASO,
      cy = j => y0 + (j + 0.5) * PASO;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        // 0 vacío, 1 suelo, 2 agua o lava
        const Z = H.zonas.find(Z => M.dentro(Z.P, cx(i), cy(j)));
        if (Z) {
          alto[j * nx + i] = M.suelo0(H, cx(i), cy(j));
          const arriba = H.zonas
            .filter(Z => M.dentro(Z.P, cx(i), cy(j)))
            .sort((a, b) => M.relieve(b, cx(i), cy(j)).h - M.relieve(a, cx(i), cy(j)).h)[0];
          const s = arriba.puente ? arriba.sup : M.superficie(H, arriba, cx(i), cy(j));
          tipo[j * nx + i] = s === "agua" || s === "lava" ? 2 : 1;
          const ba =
            arriba.puente &&
            H.zonas
              .filter(Z => Z !== arriba && M.dentro(Z.P, cx(i), cy(j)))
              .map(Z => [M.relieve(Z, cx(i), cy(j)).h, Z])
              .filter(b => alto[j * nx + i] - b[0] > 0.3)
              .sort((a, b) => b[0] - a[0])[0];
          if (ba) {
            const q = N + j * nx + i,
              s = M.superficie(H, ba[1], cx(i), cy(j));
            doble[q - N] = 1;
            alto[q] = ba[0];
            tipo[q] = s === "agua" || s === "lava" ? 2 : 1;
          }
        }
      }
    const R = H.rej,
      cerca = (x, y) => (R.c[Math.floor((y - R.y0) / R.G) * R.nx + Math.floor((x - R.x0) / R.G)] || { m: [] }).m,
      de = new Int32Array(2 * N).fill(-1);
    const cruza = (ax, ay, bx, by, h) => {
      // ¿hay una baranda entre estos dos cuadros? (desde la altura `h`, una más baja se pasa por encima)
      for (const c of cerradas) {
        const rx = bx - ax,
          ry = by - ay,
          sx = c.b[0] - c.a[0],
          sy = c.b[1] - c.a[1],
          den = rx * sy - ry * sx;
        if (Math.abs(den) < 1e-12) continue;
        const t = ((c.a[0] - ax) * sy - (c.a[1] - ay) * sx) / den,
          u = ((c.a[0] - ax) * ry - (c.a[1] - ay) * rx) / den;
        if (t >= 0 && t <= 1 && u >= -0.05 && u <= 1.05) return true;
      }
      const l1 = cerca(ax, ay),
        l2 = cerca(bx, by); // solo las barandas de esos dos cuadros de la rejilla
      for (const m of l1 === l2 ? l1 : l1.concat(l2)) {
        if (m.circ || m.libre) continue;
        const rx = bx - ax,
          ry = by - ay,
          sx = m.bx - m.ax,
          sy = m.by - m.ay,
          den = rx * sy - ry * sx;
        if (Math.abs(den) < 1e-12) continue;
        const t = ((m.ax - ax) * sy - (m.ay - ay) * sx) / den,
          u = ((m.ax - ax) * ry - (m.ay - ay) * rx) / den;
        if (
          t >= 0 &&
          t <= 1 &&
          u >= 0 &&
          u <= 1 &&
          (m.zona < 0 || M.relieve(H.zonas[m.zona], ax + rx * t, ay + ry * t).h + m.alto > h + 0.05) &&
          !(m.puente && M.relieve(H.zonas[m.zona], ax + rx * t, ay + ry * t).h - 0.3 > h)
        )
          return true;
      }
      return false;
    };
    const idx = (x, y) =>
      Math.max(0, Math.min(ny - 1, Math.floor((y - y0) / PASO))) * nx + Math.max(0, Math.min(nx - 1, Math.floor((x - x0) / PASO)));
    const atajos = {}; // un tubo une su salida con su entrada
    for (const c of H.cosas)
      if (c.t === "riel") (atajos[idx(c.sal.x, c.sal.y)] = atajos[idx(c.sal.x, c.sal.y)] || []).push([idx(c.x, c.y), 1.5]);
      else if (c.t === "salto" && c.ux != null) {
        const v = ((2 * c.vz) / H.G) * 0.75 * c.v,
          a = idx(c.x + c.ux * v, c.y + c.uy * v);
        (atajos[a] = atajos[a] || []).push([idx(c.x, c.y), 1]);
      }
    const cola = [[0, idx(H.hoyo[0], H.hoyo[1])]];
    D[cola[0][1]] = 0;
    for (const [d, x, y] of metas.sort((a, b) => a[0] - b[0])) {
      const q = idx(x, y);
      if (d < D[q]) {
        D[q] = d;
        cola.push([d, q]);
      }
    } // de menor a mayor: el montón queda bien armado
    while (cola.length) {
      // montón binario mínimo hecho a mano
      const top = cola[0],
        ult = cola.pop();
      if (cola.length) {
        cola[0] = ult;
        let i = 0;
        for (;;) {
          let k = 2 * i + 1;
          if (k >= cola.length) break;
          if (k + 1 < cola.length && cola[k + 1][0] < cola[k][0]) k++;
          if (cola[i][0] <= cola[k][0]) break;
          [cola[i], cola[k]] = [cola[k], cola[i]];
          i = k;
        }
      }
      const [d, q] = top;
      if (d > D[q]) continue;
      const q0 = q % N,
        i = q0 % nx,
        j = (q0 - i) / nx,
        mete = (p, w) => {
          if (d + w < D[p]) {
            D[p] = d + w;
            de[p] = q;
            let k = cola.push([d + w, p]) - 1;
            while (k) {
              const m = (k - 1) >> 1;
              if (cola[m][0] <= cola[k][0]) break;
              [cola[m], cola[k]] = [cola[k], cola[m]];
              k = m;
            }
          }
        };
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const I = i + a,
            J = j + b;
          if ((!a && !b) || I < 0 || J < 0 || I >= nx || J >= ny) continue;
          for (let p = J * nx + I; p < 2 * N; p += N) {
            // se puede bajar un escalón, pero no treparlo ni atravesar el puente
            if (p >= N && !doble[p - N]) break;
            if (tipo[p] && tipo[q] && alto[q] > alto[p] + 0.35) continue;
            if (q >= N && alto[p] > alto[q] + 0.35) continue;
            if (cruza(cx(I), cy(J), cx(i), cy(j), alto[p])) continue;
            mete(p, Math.sqrt(a * a + b * b) * PASO * (tipo[p] === 1 && tipo[q] === 1 ? 1 : 5)); // saltar sobre el vacío cuesta caro
          }
        }
      for (const t of atajos[q] || []) mete(t[0], t[1]);
    }
    /* el cuadro donde está una bola: bajo un puente cuenta el piso de abajo */
    const donde = (x, y, z) => {
      const q = idx(x, y);
      return doble[q] && z != null && z < alto[q] - 0.2 ? q + N : q;
    };
    return (D0[llave] = { D, idx: donde, de, cx: q => cx((q % N) % nx), cy: q => cy(Math.floor((q % N) / nx)) });
  }
  /* El punto que queda `l` pasos más adelante por el camino al hoyo: hacia allá mira la cámara. */
  function adelante(H, x, y, l, z, pisados) {
    const m = mapa(H, pisados);
    let q = m.idx(x, y, z);
    const d0 = m.D[q];
    if (d0 > 1e8) return H.hoyo;
    while (m.de[q] >= 0 && d0 - m.D[q] < l) {
      const n = m.de[q];
      if (Math.abs(m.cx(n) - m.cx(q)) + Math.abs(m.cy(n) - m.cy(q)) > 1) break; // un tubo o un portal: se mira la entrada, no el vacío de camino a la salida
      q = n;
    }
    return [m.cx(q), m.cy(q)];
  }
  /* Distancia por la pista desde (x, y), afinada en línea recta cuando ya está al lado. */
  function falta(H, x, y, z, pisados) {
    const m = mapa(H, pisados),
      d = m.D[m.idx(x, y, z)],
      r = Math.sqrt((x - H.hoyo[0]) ** 2 + (y - H.hoyo[1]) ** 2);
    return r < 1.2 && d < 2.5 ? r : d > 1e8 ? 200 + r : d;
  }

  /* Va cediendo el paso (`yield`) y al final devuelve { dx, dy, f, k }. */
  function* plan(H, bolas, mundo, yo, k0, nivel, azar, equipo, espera, bolsa, mal) {
    const N0 = NIVELES[nivel] || NIVELES.medio,
      peor = { ciego: 3.5, mareo: 3, niebla: 2 }[mal] || 1, // las trampas de pantalla: al bot le tiembla más la mano
      N = Object.assign({}, N0, { angulo: N0.angulo * peor, fuerza: N0.fuerza * (peor > 1 ? 1.6 : 1) }),
      b = bolas[yo],
      cands = [];
    const parte = falta(H, b.x, b.y, b.z, mundo.b || {});
    const hx = H.hoyo[0] - b.x,
      hy = H.hoyo[1] - b.y,
      hd = Math.sqrt(hx * hx + hy * hy) || 1;
    /* direcciones interesantes: el hoyo, las bocas de los tubos, los botones y las piezas que lanzan */
    const miras = [[hx / hd, hy / hd]];
    for (const c of H.cosas)
      if (c.t === "riel" || c.t === "salto" || (c.t === "boton" && !mundo.b[c.id])) {
        const x = c.x - b.x,
          y = c.y - b.y,
          l = Math.sqrt(x * x + y * y);
        if (l > 0.3) miras.push([x / l, y / l]);
      } else if (c.t === "turbo" && c.poli) {
        const x = c.poli.reduce((a, p) => a + p[0], 0) / c.poli.length - b.x,
          y = c.poli.reduce((a, p) => a + p[1], 0) / c.poli.length - b.y,
          l = Math.sqrt(x * x + y * y);
        if (l > 0.3) miras.push([x / l, y / l]);
      }
    if (!bolsa || bolsa.length < M.BOLSA)
      H.poderes.forEach((q, i) => {
        // también los poderes que estén a mano y que no haya recogido
        const x = q.x - b.x,
          y = q.y - b.y,
          l = Math.sqrt(x * x + y * y);
        if (l > 0.3 && l < 7 && !(mundo.p && mundo.p[i + "," + yo])) miras.push([x / l, y / l]);
      });
    /* con poderes guardados, un tercio de los ensayos usa alguno; gastarlo «cuesta» GASTO, para no botarlo en un golpe cualquiera */
    const GASTO = 1.1;
    const prueba = (dx, dy, f, k, p) => {
      if (p == null) p = bolsa && bolsa.length && azar() < 0.35 ? bolsa[Math.floor(azar() * bolsa.length)] : "";
      const l = Math.sqrt(dx * dx + dy * dy);
      dx = Math.round((dx / l) * 1e5) / 1e5;
      dy = Math.round((dy / l) * 1e5) / 1e5;
      f = Math.round(Math.max(0.02, Math.min(1, f)) * 1000) / 1000;
      const S = M.simula(H, bolas, mundo, yo, { dx, dy, f, k, p, d: mal }, M.HZ * 11),
        q = S.bolas[yo];
      let v = q.d ? -10 : falta(H, q.x, q.y, q.z, S.m.b); // cuánto faltaría después de este golpe
      if (q.out) v = parte + 4; // al agua: golpe perdido y castigo
      if (!q.d)
        for (const c of H.cosas)
          if (c.t === "puerta") {
            if (!mundo.b[c.id] && S.m.b[c.id]) v -= 6;
          }
      if (p) v += GASTO;
      if (!q.d && !q.out && (!bolsa || bolsa.length < M.BOLSA)) for (const e of S.ev) if (e.e === "poder" && e.i === yo) v -= 0.8; // recoger un poder también vale
      if (S.m.e === yo && mundo.e < 0) v -= 0.6; // la estrella vale un poquito
      bolas.forEach((o, i) => {
        if (i !== yo && o.en && !o.d && S.bolas[i].d && !(equipo && equipo(i))) v += 3;
      }); // no regalarle el hoyo a un rival
      cands.push({ dx, dy, f, k, v, p });
    };
    const kk = () => k0 + Math.floor(azar() * M.HZ * (espera || 1.4)) + 80; // cuándo pegar: dentro del próximo segundo y medio
    const pots = [0.12, 0.2, 0.3, 0.42, 0.55, 0.7, 0.86, 1];
    let n = 0;
    for (const m of miras)
      for (const f of pots) {
        if (n++ > N.prueba * 0.4) break;
        prueba(m[0], m[1], f, kk());
        if (n % 2 === 0) yield;
      }
    while (n++ < N.prueba * 0.8) {
      // abanico al azar por toda la vuelta
      const a = azar(),
        m = azar() < 0.6 ? miras[Math.floor(azar() * miras.length)] : null,
        g = (azar() - 0.5) * 0.22;
      const cx = M.cos(m ? g : a),
        sy = M.sen(m ? g : a);
      if (m) prueba(m[0] * cx - m[1] * sy, m[0] * sy + m[1] * cx, 0.08 + 0.92 * azar(), kk());
      else prueba(cx, sy, 0.1 + 0.9 * azar(), kk());
      if (n % 2 === 0) yield;
    }
    /* afinar alrededor de los mejores */
    cands.sort((a, b) => a.v - b.v);
    const buenos = cands.slice(0, 5);
    for (let i = 0; i < N.prueba * 0.35; i++) {
      const c = buenos[i % buenos.length],
        g = (azar() - 0.5) * 0.02,
        cx = M.cos(g),
        sy = M.sen(g);
      prueba(c.dx * cx - c.dy * sy, c.dx * sy + c.dy * cx, c.f + (azar() - 0.5) * 0.09, c.k, c.p);
      if (i % 2) yield;
    }
    cands.sort((a, b) => a.v - b.v);
    let t = cands[0];
    if (azar() < N.error) t = cands[Math.floor(azar() * Math.min(cands.length, 24))]; // de vez en cuando elige mal
    /* temblor de la mano: suma de tres azares ≈ campana */
    const z = () => ((azar() + azar() + azar()) * 2) / 3 - 1,
      g = ((z() * N.angulo) / 6.283) * 2,
      cx = M.cos(g),
      sy = M.sen(g);
    let dx = t.dx * cx - t.dy * sy,
      dy = t.dx * sy + t.dy * cx;
    const l = Math.sqrt(dx * dx + dy * dy);
    return {
      dx: Math.round((dx / l) * 1e5) / 1e5,
      dy: Math.round((dy / l) * 1e5) / 1e5,
      f: Math.round(Math.max(0.02, Math.min(1, t.f * (1 + z() * N.fuerza))) * 1000) / 1000,
      k: t.k,
      p: t.p,
      v: t.v
    };
  }
  /* Lo mismo, de una sola vez (tests y herramientas). */
  function plan1(...a) {
    const g = plan(...a);
    let r;
    do r = g.next();
    while (!r.done);
    return r.value;
  }
  return { NIVELES, plan, plan1, falta, mapa, adelante };
});
