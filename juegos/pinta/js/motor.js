/* La Pinta — el motor puro: sólidos, manos, cuerpo, contacto y bots.
   Sin DOM ni three.js: corre igual en Node (tests/pinta.test.cjs).

   El mundo es una lista de sólidos (`caja`, `cil`, `esf`) y todo se pregunta
   con una distancia con signo: el cuerpo es una esfera que se empuja fuera, y
   una mano es un punto que avanza hasta la primera superficie.

   Hay dos maneras de mover las manos y un solo cuerpo:
   - `paso` (teclado, celular, mando): cada mano se estira hacia donde miras
     y, si alcanza algo, se agarra; el cuerpo sube hacia ella y al soltar
     sale lanzado hacia donde miras.
   - `pasoVR`: las manos son los controles de verdad. Una mano apoyada no se
     mueve de su sitio, así que es el cuerpo el que se mueve al revés. */
(function (raiz, fab) {
  if (typeof module === 'object' && module.exports) module.exports = fab();
  else raiz.PintaMotor = fab();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const C = {
    R: 0.36, OJO: 0.32, G: 15, CORRE: 5.4, AIRE: 9, SALTO: 6.4,
    ALCANCE: 1.9, MANO: 0.09, AGUANTE: 2.4, VMAX: 13, LANZA: 5.6,
    TOCA: 0.62, ROCE: 0.8, VENTAJA: 1.06,        // quien está pintado corre un 6 % más
    BRAZO_VR: 1.35, IMPULSO_VR: 1.15, VMAX_VR: 9,
  };

  function azar(semilla) {                       // mulberry32
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- sólidos ----------
  function prepara(s) {
    if (s.t === 'caja') {
      const g = s.g || 0, p = s.p || 0, cg = Math.cos(g), sg = Math.sin(g), cp = Math.cos(p), sp = Math.sin(p);
      s.ej = [[cg, 0, -sg], [sg * sp, cp, cg * sp], [sg * cp, -sp, cg * cp]];   // ejes locales en el mundo: girar en Y, inclinar en X
      s.rad = Math.hypot(s.hx, s.hy, s.hz);
    } else if (s.t === 'cil') s.rad = Math.hypot(s.r, s.hy);
    else s.rad = s.r;
    return s;
  }
  // Distancia con signo de (x,y,z) al sólido; la normal queda en `n`.
  function distancia(s, x, y, z, n) {
    const dx = x - s.x, dy = y - s.y, dz = z - s.z;
    if (s.t === 'esf') {
      const l = Math.hypot(dx, dy, dz) || 1e-6;
      n[0] = dx / l; n[1] = dy / l; n[2] = dz / l;
      return l - s.r;
    }
    if (s.t === 'cil') {
      const l = Math.hypot(dx, dz) || 1e-6, a = l - s.r, b = Math.abs(dy) - s.hy, sy = dy < 0 ? -1 : 1;
      if (a > 0 && b > 0) { const d = Math.hypot(a, b); n[0] = dx / l * a / d; n[1] = sy * b / d; n[2] = dz / l * a / d; return d; }
      if (a > b) { n[0] = dx / l; n[1] = 0; n[2] = dz / l; return a; }
      n[0] = 0; n[1] = sy; n[2] = 0; return b;
    }
    const e = s.ej, h = [s.hx, s.hy, s.hz], q = [0, 0, 0];
    let fuera = 0, k = 0, m = -1e9;
    const o = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      q[i] = dx * e[i][0] + dy * e[i][1] + dz * e[i][2];
      const d = Math.abs(q[i]) - h[i];
      if (d > m) { m = d; k = i; }
      if (d > 0) { o[i] = q[i] < 0 ? -d : d; fuera += d * d; }
    }
    if (fuera > 0) { m = Math.sqrt(fuera); for (let i = 0; i < 3; i++) o[i] /= m; }
    else o[k] = q[k] < 0 ? -1 : 1;
    for (let i = 0; i < 3; i++) n[i] = o[0] * e[0][i] + o[1] * e[1][i] + o[2] * e[2][i];
    return m;
  }

  function creaMundo(mapa) {
    const S = mapa.solidos.map(prepara), t = [0, 0, 0];
    const mundo = { S, lim: mapa.lim, techo: mapa.techo || 24, salidas: mapa.salidas, centro: mapa.centro, id: mapa.id, piso: mapa.piso ?? 0 };
    // Lo más cercano, hasta `max`: {d, n, s}
    mundo.cerca = (x, y, z, max = 3) => {
      let d = max, s = null; const n = [0, 1, 0];
      for (const c of S) {
        const q = c.rad + d, ax = x - c.x, ay = y - c.y, az = z - c.z;
        if (ax * ax + ay * ay + az * az > q * q && q > 0) continue;
        const v = distancia(c, x, y, z, t);
        if (v < d) { d = v; s = c; n[0] = t[0]; n[1] = t[1]; n[2] = t[2]; }
      }
      return { d, n, s };
    };
    // Un rayo hasta `largo`: null o {x,y,z,n,l}
    mundo.rayo = (x, y, z, dx, dy, dz, largo) => {
      let l = 0;
      for (let i = 0; i < 60 && l <= largo; i++) {
        const px = x + dx * l, py = y + dy * l, pz = z + dz * l, c = mundo.cerca(px, py, pz);
        if (c.d < 0.02) return { x: px, y: py, z: pz, n: c.n, l, s: c.s };
        l += Math.max(c.d, 0.015);
      }
      return null;
    };
    return mundo;
  }

  // ---------- el cuerpo ----------
  const nuevaMano = () => ({ x: 0, y: 0, z: 0, a: false, n: [0, 1, 0], t: 0, puno: 0, ap: false, cansa: false });
  function creaMono(x, y, z, yaw = 0) {
    return { x, y, z, vx: 0, vy: 0, vz: 0, yaw, pitch: 0, m: [nuevaMano(), nuevaMano()], suelo: false, pared: null, paso: 0, rebote: 0, hist: [], golpe: 0 };
  }
  const mirada = j => { const c = Math.cos(j.pitch); return [-Math.sin(j.yaw) * c, Math.sin(j.pitch), -Math.cos(j.yaw) * c]; };
  function topa(j, max) {
    const v = Math.hypot(j.vx, j.vy, j.vz);
    if (v > max) { const k = max / v; j.vx *= k; j.vy *= k; j.vz *= k; }
  }

  /* Mueve el cuerpo y lo saca de lo que choque. Va a trozos cortos: a 13 m/s
     un cuadro lento atravesaría un techo delgado. */
  function desplaza(w, j, dx, dy, dz) {
    const largo = Math.hypot(dx, dy, dz), n = Math.max(1, Math.ceil(largo / 0.14));
    j.suelo = false; j.pared = null;
    const vy0 = j.vy;
    for (let i = 0; i < n; i++) {
      j.x += dx / n; j.y += dy / n; j.z += dz / n;
      for (let k = 0; k < 4; k++) {
        const c = w.cerca(j.x, j.y, j.z, C.R + 0.02);
        if (!c.s) break;
        if (c.n[1] > 0.6) j.suelo = true; else if (Math.abs(c.n[1]) < 0.5) j.pared = [c.n[0], c.n[1], c.n[2]];
        const e = C.R - c.d;
        if (e <= 0) break;
        j.x += c.n[0] * e; j.y += c.n[1] * e; j.z += c.n[2] * e;
        const v = j.vx * c.n[0] + j.vy * c.n[1] + j.vz * c.n[2];
        if (v < 0) { j.vx -= c.n[0] * v; j.vy -= c.n[1] * v; j.vz -= c.n[2] * v; }
      }
    }
    const L = w.lim;
    if (j.x < L[0]) { j.x = L[0]; j.vx = 0; } if (j.x > L[1]) { j.x = L[1]; j.vx = 0; }
    if (j.z < L[2]) { j.z = L[2]; j.vz = 0; } if (j.z > L[3]) { j.z = L[3]; j.vz = 0; }
    if (j.y > w.techo) { j.y = w.techo; if (j.vy > 0) j.vy = 0; }
    j.golpe = j.suelo && vy0 < -4 ? -vy0 : 0;
  }

  // Dónde descansa una mano que no hace nada (`lado` −1 izquierda, 1 derecha).
  function reposo(j, i, braceo) {
    const l = i ? 1 : -1, s = Math.sin(j.yaw), c = Math.cos(j.yaw);
    const f = 0.42 + Math.sin(braceo + (i ? Math.PI : 0)) * 0.3, y = -0.2 + Math.max(0, Math.cos(braceo + (i ? Math.PI : 0))) * 0.2;
    return [j.x + c * l * 0.34 - s * f, j.y + y, j.z - s * l * 0.34 - c * f];
  }

  /* e = {fx, fz, yaw, pitch, salto, mano: [izq, der], pintado, quieto}; fz > 0 es adelante. */
  function paso(w, j, e, dt) {
    j.yaw = e.yaw; j.pitch = e.pitch;
    const d = mirada(j), sy = Math.sin(j.yaw), cy = Math.cos(j.yaw), suc = [];
    j.rebote = Math.max(0, j.rebote - dt);
    let agarradas = 0;
    for (let i = 0; i < 2; i++) {
      const m = j.m[i], ap = !!e.mano[i] && !e.quieto;
      const recien = ap && !m.ap;
      if (!ap) m.cansa = false;
      if (m.a) {
        m.t += dt;
        if (!ap || m.t > C.AGUANTE) {                                  // soltar: sale lanzado
          m.a = false;
          if (m.t > C.AGUANTE) { m.cansa = true; suc.push({ e: 'resbala', i }); }
          else if (!j.m[1 - i].a) {
            const k = C.LANZA * (e.pintado ? C.VENTAJA : 1);
            j.vx = j.vx * 0.55 + d[0] * k; j.vz = j.vz * 0.55 + d[2] * k;
            j.vy = Math.max(j.vy, 0) * 0.5 + Math.max(2.6, d[1] * k + 2.2);
            j.rebote = 0.12; suc.push({ e: 'lanza', i });
          }
        }
      } else if (ap && !m.cansa) {
        const l = (i ? 0.2 : -0.2), ox = j.x + cy * l, oy = j.y + C.OJO, oz = j.z - sy * l;
        let r = w.rayo(ox, oy, oz, d[0], d[1], d[2], C.ALCANCE);
        if (!r) {                                                       // cerca de la punta también vale
          const px = ox + d[0] * 1.2, py = oy + d[1] * 1.2, pz = oz + d[2] * 1.2, c = w.cerca(px, py, pz, 0.6);
          if (c.s) r = { x: px - c.n[0] * c.d, y: py - c.n[1] * c.d, z: pz - c.n[2] * c.d, n: c.n };
        }
        if (r && (recien || m.puno > 0)) {
          m.a = true; m.t = 0; m.n = [r.n[0], r.n[1], r.n[2]];
          m.x = r.x + r.n[0] * C.MANO; m.y = r.y + r.n[1] * C.MANO; m.z = r.z + r.n[2] * C.MANO;
          suc.push({ e: 'agarra', i, x: r.x, y: r.y, z: r.z, n: m.n });
        }
        if (recien) m.puno = 0.32;
      }
      m.ap = ap; m.puno = Math.max(0, m.puno - dt);
      if (m.a) agarradas++;
    }
    const corre = C.CORRE * (e.pintado ? C.VENTAJA : 1);
    let fx = e.quieto ? 0 : e.fx, fz = e.quieto ? 0 : e.fz;
    const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    const qx = (cy * fx - sy * fz) * corre, qz = (-sy * fx - cy * fz) * corre;
    if (agarradas) {
      // El cuerpo va hacia un punto un poco por encima de la(s) mano(s): así cada agarre sube.
      let tx = 0, ty = 0, tz = 0;
      for (const m of j.m) if (m.a) { tx += m.x + m.n[0] * 0.42; ty += m.y + (m.n[1] > 0.6 ? 0.42 : m.n[1] < -0.6 ? -0.5 : 0.3); tz += m.z + m.n[2] * 0.42; }
      tx = tx / agarradas - j.x; ty = ty / agarradas - j.y; tz = tz / agarradas - j.z;
      const q = Math.hypot(tx, ty, tz) || 1, v = Math.min(8.5, q * 9), k = Math.min(1, dt * 16);
      j.vx += (tx / q * v + qx * 0.12 - j.vx) * k; j.vy += (ty / q * v - j.vy) * k; j.vz += (tz / q * v + qz * 0.12 - j.vz) * k;
      if (e.salto) {
        for (const m of j.m) { m.a = false; m.cansa = true; }
        j.vx = d[0] * 6.2; j.vz = d[2] * 6.2; j.vy = Math.max(4.2, d[1] * 6.5 + 3);
        j.rebote = 0.25; suc.push({ e: 'salta' });
      }
    } else {
      const v = Math.hypot(j.vx, j.vz);
      if (j.suelo) {
        const k = Math.min(1, dt * (v > corre * 1.05 && l > 0.1 ? 1.6 : 11));   // el envión de un manotazo no muere al pisar
        j.vx += (qx - j.vx) * k; j.vz += (qz - j.vz) * k;
      } else if (l > 0.05) {
        const ax = j.vx + qx / corre * C.AIRE * dt, az = j.vz + qz / corre * C.AIRE * dt, n = Math.hypot(ax, az), t = Math.max(corre, v);
        const k = n > t ? t / n : 1; j.vx = ax * k; j.vz = az * k;
      }
      if (e.salto && !e.quieto && !j.rebote) {
        if (j.suelo) { j.vy = C.SALTO; j.rebote = 0.2; suc.push({ e: 'salta' }); }
        else if (j.pared) {                                                // rebote en la pared
          j.vx = j.pared[0] * 5 + d[0] * 2; j.vz = j.pared[2] * 5 + d[2] * 2; j.vy = C.SALTO;
          j.rebote = 0.35; suc.push({ e: 'salta', pared: 1 });
        }
      }
      j.vy -= C.G * dt;
    }
    topa(j, C.VMAX);
    const estaba = j.suelo;
    desplaza(w, j, j.vx * dt, j.vy * dt, j.vz * dt);
    if (!estaba && j.golpe) suc.push({ e: 'cae', f: j.golpe });
    if (j.suelo) { const a = j.paso; j.paso += Math.hypot(j.vx, j.vz) * dt * 2.6; if (Math.floor(a / Math.PI) !== Math.floor(j.paso / Math.PI)) suc.push({ e: 'pisa', i: Math.floor(j.paso / Math.PI) & 1 }); }
    for (let i = 0; i < 2; i++) {                                         // las manos libres
      const m = j.m[i]; if (m.a) continue;
      let t = reposo(j, i, j.paso);
      if (m.ap && (m.puno > 0 || !m.cansa)) {
        const l = i ? 0.2 : -0.2, L = w.rayo(j.x, j.y + C.OJO, j.z, d[0], d[1], d[2], 1.15);
        const f = L ? Math.max(0.2, L.l - 0.1) : 1.15;
        t = [j.x + cy * l + d[0] * f, j.y + C.OJO + d[1] * f, j.z - sy * l + d[2] * f];
      }
      const k = Math.min(1, dt * 22);
      m.x += (t[0] - m.x) * k + j.vx * dt * (1 - k); m.y += (t[1] - m.y) * k + j.vy * dt * (1 - k); m.z += (t[2] - m.z) * k + j.vz * dt * (1 - k);
    }
    return suc;
  }

  /* Realidad virtual. `of` = [[x,y,z],[x,y,z]]: cada control respecto del
     centro del cuerpo, ya girado al mundo. */
  function pasoVR(w, j, of, dt, op = {}) {
    const suc = []; let n = 0, px = 0, py = 0, pz = 0;
    const tocaba = j.m[0].a || j.m[1].a;
    for (let i = 0; i < 2; i++) {
      const m = j.m[i], o = of[i], L = Math.hypot(o[0], o[1], o[2]), k = L > C.BRAZO_VR ? C.BRAZO_VR / L : 1;
      const dx = j.x + o[0] * k, dy = j.y + o[1] * k, dz = j.z + o[2] * k;
      const c = w.cerca(dx, dy, dz, C.MANO + (m.a ? 0.02 : 0));
      let choque = null;
      if (c.s) choque = [dx + c.n[0] * (C.MANO - c.d), dy + c.n[1] * (C.MANO - c.d), dz + c.n[2] * (C.MANO - c.d), c.n];
      else if (m.v) {                                                      // un manotazo rápido no atraviesa un techo delgado
        const ax = dx - m.x, ay = dy - m.y, az = dz - m.z, al = Math.hypot(ax, ay, az);
        if (al > 0.12) { const r = w.rayo(m.x, m.y, m.z, ax / al, ay / al, az / al, al); if (r) choque = [r.x + r.n[0] * C.MANO, r.y + r.n[1] * C.MANO, r.z + r.n[2] * C.MANO, r.n]; }
      }
      if (choque && !op.quieto) {
        if (!m.a) { m.a = true; m.x = choque[0]; m.y = choque[1]; m.z = choque[2]; m.n = [...choque[3]]; suc.push({ e: 'agarra', i, x: m.x, y: m.y, z: m.z, n: m.n }); }
        px += m.x - dx; py += m.y - dy; pz += m.z - dz; n++;               // la mano se queda; el cuerpo cede
      } else { m.a = false; m.x = dx; m.y = dy; m.z = dz; }
      m.v = true;
    }
    if (n) {
      px /= n; py /= n; pz /= n;
      const q = Math.hypot(px, py, pz), t = 14 * dt; if (q > t) { px *= t / q; py *= t / q; pz *= t / q; }
      const x = j.x, y = j.y, z = j.z;
      desplaza(w, j, px, py, pz);
      j.hist.push([(j.x - x) / dt, (j.y - y) / dt, (j.z - z) / dt]); if (j.hist.length > 6) j.hist.shift();
      j.vx = j.vy = j.vz = 0;
    } else {
      if (tocaba && j.hist.length) {
        const s = [0, 0, 0]; for (const h of j.hist) for (let i = 0; i < 3; i++) s[i] += h[i] / j.hist.length;
        const q = Math.hypot(...s);
        if (q > 0.7) { const k = Math.min(C.IMPULSO_VR * (op.pintado ? C.VENTAJA : 1), C.VMAX_VR / q); j.vx = s[0] * k; j.vy = s[1] * k; j.vz = s[2] * k; suc.push({ e: 'lanza', i: 0 }); }
      }
      j.hist.length = 0;
      j.vy -= C.G * 0.72 * dt;                                             // un poco más liviano: con brazos de verdad cansa menos
      if (j.suelo) { const k = Math.max(0, 1 - dt * 9); j.vx *= k; j.vz *= k; }
      topa(j, C.VMAX);
      desplaza(w, j, j.vx * dt, j.vy * dt, j.vz * dt);
      if (j.golpe) suc.push({ e: 'cae', f: j.golpe });
    }
    return suc;
  }

  // ¿`a` alcanza a `b`? Con cualquiera de las dos manos, o cuerpo a cuerpo.
  function toca(a, b) {
    if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < C.ROCE) return true;
    for (const m of a.m) if (Math.hypot(m.x - b.x, m.y - b.y, m.z - b.z) < C.TOCA) return true;
    return false;
  }

  // ---------- los bots ----------
  /* El grafo sale del mapa: puntos donde cabe un mono sobre cada superficie
     y saltos que no chocan con nada. Nadie los dibuja a mano. */
  const arcoAlto = (dy, h) => Math.max(0.5, dy * 0.35 + 0.6) + h * 0.12;
  function enArco(a, b, t) {
    const h = Math.hypot(b.x - a.x, b.z - a.z), al = arcoAlto(b.y - a.y, h);
    return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + al * 4 * t * (1 - t), a.z + (b.z - a.z) * t];
  }
  function arcoLibre(w, a, b, m = 0.2) {
    for (let i = 1; i < 12; i++) { const p = enArco(a, b, i / 12); if (w.cerca(p[0], p[1], p[2], m).s) return false; }
    return true;
  }
  function grafo(w, PASO = 2.4) {
    const N = [], L = w.lim;
    for (let x = L[0] + 0.9; x < L[1]; x += PASO) for (let z = L[2] + 0.9; z < L[3]; z += PASO) {
      let y = w.techo + 2, antes = 1e9;
      while (y > w.piso - 1) {                                             // de arriba abajo, cada superficie de la columna
        const c = w.cerca(x, y, z, 2);
        if (c.s && c.d < 0.03 && c.n[1] > 0.85) {
          const ny = y + C.R + 0.04;
          if (antes - ny > 1.2 && w.cerca(x, ny + 0.08, z, 1).d > C.R - 0.02) { N.push({ x, y: ny, z, v: [] }); antes = ny; }
        }
        y -= c.s && c.d > 0.02 ? Math.max(0.02, c.d * 0.95) : c.s ? 0.12 : 1.9;
      }
    }
    for (let i = 0; i < N.length; i++) for (let k = 0; k < N.length; k++) {
      if (i === k) continue;
      const a = N[i], b = N[k], h = Math.hypot(a.x - b.x, a.z - b.z), dy = b.y - a.y;
      if (h > PASO * 1.95 || dy > 3.4 || dy < -8) continue;
      if (arcoLibre(w, a, b)) a.v.push(k);
    }
    // Fuera los puntos que no pertenecen a la parte grande (un hueco sin salida).
    const comp = alcance(N, [masCerca(N, w.centro)]), ida = N.map((_, i) => comp[i] < 1e9);
    const inv = N.map(() => []); N.forEach((n, i) => n.v.forEach(k => inv[k].push(i)));
    const vuelve = alcance(inv.map(v => ({ v })), [masCerca(N, w.centro)]);
    N.forEach((n, i) => { n.ok = ida[i] && vuelve[i] < 1e9; });
    N.forEach(n => { n.v = n.ok ? n.v.filter(k => N[k].ok) : []; });
    return N;
  }
  function masCerca(N, p) {
    let m = 0, d = 1e9;
    for (let i = 0; i < N.length; i++) { if (N[i].ok === false) continue; const q = Math.hypot(N[i].x - p.x, (N[i].y - p.y) * 1.6, N[i].z - p.z); if (q < d) { d = q; m = i; } }
    return m;
  }
  function alcance(N, desde) {                                            // saltos hasta el más cercano de `desde`
    const D = new Array(N.length).fill(1e9), q = [...desde]; for (const i of desde) D[i] = 0;
    for (let c = 0; c < q.length; c++) for (const k of N[q[c]].v) if (D[k] === 1e9) { D[k] = D[q[c]] + 1; q.push(k); }
    return D;
  }
  const NIVEL = [{ v: 3.7, error: 0.34, espera: 0.34 }, { v: 4.9, error: 0.15, espera: 0.16 }, { v: 6, error: 0.04, espera: 0.06 }];
  /* Un bot va de salto en salto. `otros` = [{x,y,z,pintado}] sin él. */
  function pasoBot(w, N, b, otros, dt, nivel, rnd) {
    const K = NIVEL[nivel] || NIVEL[1], suc = [];
    b.pausa = Math.max(0, (b.pausa || 0) - dt);
    if (b.arco) {
      const A = b.arco; A.t = Math.min(1, A.t + dt / A.dur);
      const p = enArco(A.a, A.b, A.t);
      b.vx = (p[0] - b.x) / dt; b.vy = (p[1] - b.y) / dt; b.vz = (p[2] - b.z) / dt;
      b.x = p[0]; b.y = p[1]; b.z = p[2];
      if (A.t >= 1) { b.nodo = A.k; b.arco = null; b.suelo = true; b.vx = b.vy = b.vz = 0; b.pausa = K.espera * (0.4 + rnd()); suc.push({ e: 'pisa', i: b.lado ^= 1 }); }
    } else if (!b.pausa && !b.quieto) {
      const rivales = otros.filter(o => !!o.pintado !== !!b.pintado);
      if (b.nodo == null) b.nodo = masCerca(N, b);
      const vec = N[b.nodo].v; let k = -1, dest = null;
      if (vec.length) {
        const D = rivales.length ? alcance(N, rivales.map(o => masCerca(N, o))) : null;
        const cerca = rivales.reduce((m, o) => Math.min(m, Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z)), 1e9);
        if (!D || rnd() < K.error || (!b.pintado && cerca > 13)) { k = vec[Math.floor(rnd() * vec.length)]; if (!b.pintado) b.pausa = 0.3; }
        else {
          let mejor = -1e9;
          for (const q of vec) {
            const n = N[q], lejos = Math.min(...rivales.map(o => Math.hypot(o.x - n.x, o.y - n.y, o.z - n.z)));
            const s = b.pintado ? -D[q] * 3 - lejos * 0.6 + rnd() * 0.4 : Math.min(D[q], 8) * 1.5 + lejos * 0.5 + Math.min(n.v.length, 8) * 0.12 - (q === b.antes ? 1.5 : 0) + rnd() * 0.6;
            if (s > mejor) { mejor = s; k = q; }
          }
          if (b.pintado && cerca < 4) {                                    // a tiro: se lanza encima
            const o = rivales.reduce((m, x) => Math.hypot(x.x - b.x, x.y - b.y, x.z - b.z) < Math.hypot(m.x - b.x, m.y - b.y, m.z - b.z) ? x : m);
            const p = { x: o.x, y: o.y + 0.05, z: o.z };
            if (p.y - b.y < 3 && arcoLibre(w, b, p, 0.12)) dest = p;
          }
        }
      }
      if (dest || k >= 0) {
        const a = { x: b.x, y: b.y, z: b.z }, d = dest || N[k];
        const l = Math.hypot(d.x - a.x, d.y - a.y, d.z - a.z);
        b.yaw = Math.atan2(-(d.x - a.x), -(d.z - a.z)); b.antes = b.nodo;
        b.arco = { a, b: d, k: dest ? null : k, t: 0, dur: Math.max(0.22, (l + 0.4) / (K.v * (b.pintado ? C.VENTAJA : 1))) };
        b.suelo = false; suc.push({ e: 'lanza', i: 0 });
      }
    }
    // Las manos: braceo, o estiradas hacia la presa.
    b.paso += dt * (b.arco ? 9 : 1.5);
    let presa = null;
    if (b.pintado && !b.quieto) for (const o of otros) if (!o.pintado && Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < 1.7) presa = o;
    for (let i = 0; i < 2; i++) {
      const m = b.m[i]; let t = reposo(b, i, b.paso); m.a = !b.arco;
      if (!b.arco) t[1] = b.y - C.R + 0.06;
      if (presa) { const l = Math.hypot(presa.x - b.x, presa.y - b.y, presa.z - b.z) || 1, f = Math.min(1.1, l); t = [b.x + (presa.x - b.x) / l * f, b.y + (presa.y - b.y) / l * f, b.z + (presa.z - b.z) / l * f]; }
      const q = Math.min(1, dt * 18); m.x += (t[0] - m.x) * q; m.y += (t[1] - m.y) * q; m.z += (t[2] - m.z) * q;
    }
    return suc;
  }

  return { C, azar, creaMundo, creaMono, mirada, desplaza, paso, pasoVR, toca, reposo, grafo, masCerca, alcance, pasoBot, enArco, distancia, prepara };
});
