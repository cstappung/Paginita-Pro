/* TRASTIENDA · nivel 5, la fiesta: el trencito. Aquí no se activa nada: la puerta
   verde solo se abre para los invitados, así que hay que irse **escondido entre ellos**.

   1. En los regalos hay caretas (`est.llevan`: con una, el grupo entero está disfrazado).
   2. La fila de invitados da vueltas por la fiesta y trae un hueco: tu lugar (`f.sit`).
   3. Metido en el hueco, la fila parte (`marcha`): de torta en torta, y de ahí a la puerta.
      Cada torta que soplan apaga su lado. Hay que hacer **lo mismo que ellos**: andar cuando
      andan, quedarse quieto cuando se corta la música, agacharse cuando se agachan.
   4. El Animador va detrás y en cada parada los revisa de a uno; a alguno lo revienta.
      Lo que haces distinto le infla el globo (`q.ve`); si se llena, te corre a ti.
   5. En la puerta los cuenta por última vez, y salen de a uno. Tú también.

   La fila sigue la huella del que va adelante (`f.pts`): cada invitado va a `d` metros
   del primero. Quien dirige la lleva entera; los demás la reciben (`cuenta` / `recibe`). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.TrastiendaFila = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const MODOS = ["espera", "marcha", "sale", "mira"], FASES = ["anda", "aviso", "quieto", "agacha", "canta"];
  const SEP = 1.1, HUELLA = 0.1, TOTAL = 8, DELANTE = 5; // invitados, y cuántos van delante de tu hueco
  const V = { paseo: 1.0, marcha: 1.3, puerta: 1.05 };
  const cerca = 1.35; // a cuánto de tu lugar todavía cuentas como parte de la fila

  function empieza(est, H) {
    const f = est.fila = {
      modo: "espera", t: 0, fase: "anda", ft: 0, mus: 1, v: 0, tramo: 0, pausa: 0, pausaE: 0, junta: 0, solos: 0, senala: 0, mirada: -1, final: 0, cierra: 0, baja: 0, paradas: 0,
      inv: Array.from({ length: TOTAL }, (_, i) => ({ x: 0, z: 0, giro: 0, d: 0, v: 0, vivo: 1, sale: 0, i })), sit: est.jug.map(() => ({ x: 0, z: 0, giro: 0, d: 0 })), ns: est.jug.length, pts: null, cab: null, meta: -1,
    };
    planta(est, H, H.lejano(est, 22)); return f;
  }
  // La fila nace ya formada: el primero camina un trecho y los demás quedan sobre su huella.
  function planta(est, H, c) {
    const f = est.fila, { M } = H, x = (c % M.N + 0.5) * M.CEL, z = ((c / M.N | 0) + 0.5) * M.CEL; f.pts = [[x, z]]; f.cab = cabeza(x, z); f.meta = -1;
    const largo = (TOTAL + f.sit.length) * SEP + 1; for (let n = 0; n < 2400 && (f.pts.length - 1) * HUELLA < largo; n++) { if (f.meta < 0 || anda(est, H, f.meta, 2.4, 1)) f.meta = H.vecina(est, f.cab.x, f.cab.z, 5, 12); }
    Object.assign(f.cab, { v: 0, campoC: -2, campoT: 0, rumboT: 0 }); ordena(est); for (const g of [...f.inv, ...f.sit]) { g.d = g.dd; coloca(est, H, g, 1); } f.inv.forEach(g => { g.sale = 0; }); f.meta = -1;
  }
  const cabeza = (x, z) => ({ x, z, giro: 0, v: 0, est: "fila", campo: null, campoC: -2, campoT: 0, t: 0 });
  // Quien toma el relevo no trae la huella: la rehace con los puestos que ya veía.
  function rehace(est, H) {
    const f = est.fila; ordena(est); const l = [...f.inv.filter(g => g.vivo && !g.sale), ...f.sit.slice(0, f.ns)].sort((a, b) => b.dd - a.dd); if (!l.length) { planta(est, H, H.lejano(est, 20)); return; }
    f.pts = []; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[i + 1]; if (!b) { f.pts.push([a.x, a.z]); break; } const n = Math.round(SEP / HUELLA); for (let k = 0; k < n; k++) f.pts.push([a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n]); }
    const u = l[l.length - 1]; f.cab = cabeza(u.x, u.z); f.cab.giro = u.giro; for (const g of l) g.d = g.dd; f.meta = -1; if (f.modo === "sale") { f.modo = "espera"; f.fase = "anda"; f.mus = 1; f.t = 0; }
  }

  // Se camina con lo mismo que camina él, pero con otro cuerpo.
  function anda(est, H, c, v, callada) {
    const f = est.fila, o = Object.create(est); if (!f.cab.campo) f.cab.campo = new Float32Array(H.M.N * H.M.N); o.inq = f.cab; if (callada) { o.paso = f.cab.p = (f.cab.p || 1e6) + 1; o.ev = []; o.puertas = est.puertas.map(() => ({ ab: 1, v: 1 })); }
    const l = H.camina(o, c, v), u = f.pts[f.pts.length - 1]; if (H.h2(f.cab.x - u[0], f.cab.z - u[1]) >= HUELLA) { f.pts.push([f.cab.x, f.cab.z]); if (f.pts.length > 900) f.pts.splice(0, 500); } return l;
  }
  function punto(f, d) { // a `d` metros del primero, sobre su huella
    const u = f.pts[f.pts.length - 1], r = Math.sqrt((f.cab.x - u[0]) ** 2 + (f.cab.z - u[1]) ** 2); if (d <= r) { const k = r ? d / r : 0; return [f.cab.x + (u[0] - f.cab.x) * k, f.cab.z + (u[1] - f.cab.z) * k]; }
    const s = f.pts.length - 1 - (d - r) / HUELLA; if (s <= 0) return f.pts[0]; const i = Math.floor(s), a = f.pts[i], b = f.pts[i + 1] || u, k = s - i; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  // A cada cual su distancia: los de adelante, los huecos y los de atrás. Si revientan a uno, se cierran filas.
  function ordena(est) {
    const f = est.fila; let n = 0; f.ns = Math.max(1, est.jug.filter(j => j.vivo && !j.fuera).length);
    f.inv.forEach((g, i) => { if (i === DELANTE) for (let k = 0; k < f.ns; k++) f.sit[k].dd = SEP * n++; g.dd = SEP * n; if (g.vivo) n++; }); f.cola = SEP * (n - 1);
  }
  function coloca(est, H, g, ya) {
    const f = est.fila, { lim, DT, M } = H, p = punto(f, g.d), a = punto(f, Math.max(0, g.d - 0.35)), b = punto(f, g.d + 0.35), dx = a[0] - b[0], dz = a[1] - b[1], l = Math.sqrt(dx * dx + dz * dz);
    let x = p[0], z = p[1]; if (l > 0.1) { g.rumbo = Math.atan2(-dx, -dz); const ox = x - dz / l * 0.28, oz = z + dx / l * 0.28; if (est.libreInq[H.celda(ox, oz)] && est.libreInq[H.celda(x - dz / l * 0.44, z + dx / l * 0.44)]) { x = ox; z = oz; } } // por su derecha: al volver, la fila se cruza consigo misma
    if (ya) { g.x = x; g.z = z; g.giro = g.rumbo || 0; g.v = 0; return; }
    const ex = x - g.x, ez = z - g.z, e = Math.sqrt(ex * ex + ez * ez), m = Math.min(e, DT * 2.6); if (e > 4) { g.x = x; g.z = z; } else if (e > 1e-6) { g.x += ex / e * m; g.z += ez / e * m; } g.v += (m / DT - g.v) * 0.2;
    if (g.rumbo !== undefined) { const r = g.rumbo - g.giro; g.giro += lim(Math.atan2(Math.sin(r), Math.cos(r)), -DT * 5, DT * 5); } void M;
  }

  const disfrazado = est => est.llevan > 0;
  /* Quién está en qué hueco. Lo saca cada pantalla por su cuenta: `j.fila` es el puesto
     (−1: afuera), `j.filaD` lo que falta para llegar al más cercano y `j.sin` cuánto lleva fuera. */
  function puestos(est, H) {
    const f = est.fila, l = []; est.jug.forEach((j, k) => { const antes = j.fila; j.antes = antes === undefined ? -1 : antes; j.fila = -1; j.filaD = 99; if (!j.vivo || j.fuera || j.caido || j.preso || j.dentro >= 0) return; for (let s = 0; s < f.ns; s++) l.push([H.h2(f.sit[s].x - j.x, f.sit[s].z - j.z) - (j.antes === s ? 0.4 : 0), k, s]); });
    l.sort((a, b) => a[0] - b[0]); const van = {}; for (const [d, k, s] of l) { const j = est.jug[k]; if (j.filaD < 99 || van[s]) continue; van[s] = 1; j.filaD = H.h2(f.sit[s].x - j.x, f.sit[s].z - j.z); j.filaS = s; if (d < cerca && disfrazado(est)) j.fila = s; }
    est.jug.forEach(j => { j.sin = j.fila >= 0 ? 0 : (j.sin || 0) + H.DT; });
  }
  // En la fila, adelante es «al paso de ellos». Detenerse sigue siendo cosa tuya.
  function paso1(est, j, vel) { const f = est.fila; if (!f || !(j.fila >= 0) || f.modo === "mira" || f.v < 0.3) return vel; const s = f.sit[j.fila], e = (s.x - j.x) * -Math.sin(j.giro) + (s.z - j.z) * -Math.cos(j.giro); return Math.max(0.5, Math.min(2.5, f.v + 1.3 * e)); }
  const lista = est => est.fila.modo === "sale"; // la puerta está abierta
  function cruza(est, j) { const s = est.mapa.salida; return lista(est) && est.fila.v > 0 && disfrazado(est) && (s.x - j.x) ** 2 + (s.z - j.z) ** 2 < 0.72; }

  function metaDe(est, H) { // la torta más cercana que falte; si no falta ninguna, la puerta
    const f = est.fila, { M } = H, ce = (x, z) => M.cerca(est.libreInq, Math.floor(x / M.CEL), Math.floor(z / M.CEL), 7), d = M.distancias(est.libreInq, ce(f.cab.x, f.cab.z)); let m = -1, mv = 1e9;
    est.mapa.tableros.forEach((t, i) => { const c = ce(t.fx, t.fz); if (!est.tab[i] && c >= 0 && d[c] >= 0 && d[c] < mv) { mv = d[c]; m = c; f.torta = i; } }); if (m >= 0) return m;
    f.torta = -1; const G = M.GIROS[est.mapa.salida.g]; return ce(est.mapa.salida.x + G[0] * 0.8, est.mapa.salida.z + G[1] * 0.8);
  }
  function fase(est, n, dura, mus) { const f = est.fila; f.fase = n; f.ft = f.fd = dura; f.fe = 0; if (mus !== undefined && mus !== f.mus) { f.mus = mus; est.ev.push(["musica", mus]); } if (n === "quieto" || n === "agacha") { f.paradas++; est.ev.push(["para", n === "agacha" ? 1 : 0]); est.inq.rev = null; } }
  function parte(est) { // cuánto falta para la próxima parada, y si la música va a mentir
    const f = est.fila, T = est.tab[0] + est.tab[1] + est.tab[2]; f.tramo = T; fase(est, "anda", (est.op.tranquilo ? 11 : 9) - T + est.r() * 5, 1); f.finta = T > 1 && est.r() < 0.4 ? 3 + est.r() * 2 : 0;
  }
  function deshace(est, quien) { const f = est.fila; f.modo = quien >= 0 ? "mira" : "espera"; f.mirada = quien; f.t = 0; f.junta = 0; f.solos = 0; f.meta = -1; f.pausa = 0; f.pausaE = 6; f.v = 0; if (f.mus !== 1 && !(quien >= 0)) f.mus = 1; if (quien >= 0) f.mus = 0; f.fase = "anda"; est.ev.push(["deshace", quien]); }

  function paso(est, H) {
    const f = est.fila, { DT, M, h2 } = H; f.t += DT; if (est.rol === "sigue") { sigue(est, H); return; } if (!f.pts) rehace(est, H);
    ordena(est); puestos(est, H); const vivos = H.activos(est), en = vivos.filter(j => j.fila >= 0); let v = 0; f.pausaE = Math.max(0, f.pausaE - DT); f.senala = Math.max(0, f.senala - DT); f.fe = (f.fe || 0) + DT;
    if (f.modo === "mira") { if (f.t > 4) { f.modo = "espera"; f.t = 0; f.mirada = -1; f.mus = 1; f.meta = H.lejano(est, 18); est.ev.push(["musica", 1]); } }
    else if (f.modo === "espera") {
      // Con careta y a la vista, te esperan con el hueco abierto.
      if (disfrazado(est) && vivos.some(j => j.filaD < 7 && H.seVen(est, j.x, j.z, f.sit[j.filaS].x, f.sit[j.filaS].z)) && !(f.pausa > 0) && !f.pausaE) { f.pausa = 13; f.pausaE = 22; est.ev.push(["espera"]); }
      if (f.pausa > 0) { f.pausa -= DT; if (en.length) f.pausa = Math.max(f.pausa, 1); }
      else { v = V.paseo; if (f.meta < 0 || anda(est, H, f.meta, v)) { const j = vivos.length && disfrazado(est) && f.t > 12 ? vivos[(est.r() * vivos.length) | 0] : null; f.meta = j && j.dist ? H.cercaDe(est, j, 2, 9) : otraSala(est); } }
      f.junta = en.length ? f.junta + DT : Math.max(0, f.junta - DT * 2);
      if (f.junta > 1.3 && (en.length === vivos.length || f.junta > 16)) { f.modo = "marcha"; f.t = 0; f.junta = 0; f.solos = 0; f.meta = metaDe(est, H); est.ev.push(["marcha", est.tab[0] + est.tab[1] + est.tab[2]]); parte(est); }
    } else if (f.modo === "marcha") {
      f.solos = en.length ? 0 : f.solos + DT; if (f.solos > 14) { deshace(est, -1); }
      else if (f.fase === "anda" || f.fase === "aviso") {
        v = V.marcha; f.ft -= DT; if (f.finta > 0) { f.finta -= DT; if (f.finta <= 0) { f.fe = 0; f.callo = 2.4; f.mus = 0; est.ev.push(["musica", 0]); } } else if (f.callo > 0) { f.callo -= DT; if (f.callo <= 0) { f.mus = 1; est.ev.push(["musica", 1]); } }
        if (anda(est, H, f.meta, v)) { v = 0; f.finta = f.callo = 0; if (f.torta >= 0) { fase(est, "canta", 6, 1); est.ev.push(["cantan", f.torta]); } else { f.final = 1; fase(est, "quieto", 8.5, 0); est.abre = 1; est.ev.push(["puertaF", 1]); } }
        else if (f.ft <= 0 && !(f.callo > 0)) {
          if (f.fase === "anda" && est.inq.fuera) f.ft = 1; // sin él no hay revista: la fila sigue de largo
          else if (f.fase === "anda") { f.tipo = f.tramo > 0 && f.paradas > 1 && est.r() < 0.38 ? "agacha" : "quieto"; f.miente = f.tramo > 1 && est.r() < 0.3; f.finta = 0; if (f.miente) fase(est, f.tipo, 4.5 + est.r() * 2.5); else fase(est, "aviso", est.op.tranquilo ? 1.3 : 0.95, 2); }
          else fase(est, f.tipo, 5 + est.r() * 3, 0);
        }
      } else {
        f.ft -= DT; if (f.ft <= 0) {
          if (f.fase === "canta") { const i = f.torta, t = est.mapa.tableros[i]; est.tab[i] = est.baja[i] = 1; est.ev.push(["sopla", i, t.x, t.z]); fase(est, "quieto", 6.5, 0); f.meta = metaDe(est, H); }
          else if (f.final) { f.modo = "sale"; f.t = 0; f.cierra = 0; est.ev.push(["salen"]); fase(est, "anda", 99, 1); }
          else parte(est);
        }
      }
    } else { // salen de a uno; el camino sigue derecho, más allá de la puerta
      const s = est.mapa.salida, G = M.GIROS[s.g], u = f.cab, tx = s.x - G[0] * 40, tz = s.z - G[1] * 40, cen = (u.x - s.x) * G[0] + (u.z - s.z) * G[1] > 0.1, dx = (cen ? s.x : tx) - u.x, dz = (cen ? s.z : tz) - u.z, l = h2(dx, dz) || 1; v = V.puerta; u.x += dx / l * v * DT; u.z += dz / l * v * DT; const q = f.pts[f.pts.length - 1]; if (h2(u.x - q[0], u.z - q[1]) >= HUELLA) f.pts.push([u.x, u.z]);
      f.inv.forEach(g => { if ((g.x - s.x) * G[0] + (g.z - s.z) * G[1] < 0.05) g.sale = 1; }); if (f.inv.every(g => g.sale || !g.vivo) && (f.cierra += DT) > 14) { est.abre = 0; f.final = 0; f.modo = "espera"; f.t = 0; fase(est, "anda", 0, 1); f.pausaE = 0; est.ev.push(["puertaF", 0]); planta(est, H, H.lejano(est, 20)); }
    }
    f.v = f.modo === "sale" ? v : v ? f.cab.v : 0; if (!v) f.cab.v = 0;
    for (const g of [...f.inv, ...f.sit]) { g.d += H.lim(g.dd - g.d, -DT * 0.8, DT * 0.8); if (!g.sale && g.vivo !== 0) coloca(est, H, g); }
    // Las puertas se abren solas a su paso, sin ruido.
    if (v && est.paso % 6 === 0) est.mapa.puertas.forEach((p, i) => { if (!est.puertas[i].ab && f.inv.some(g => g.vivo && !g.sale && h2(g.x - p.x, g.z - p.z) < 1.5)) H.mueve(est, i, true, 0, -1); });
    // Sin careta y a un paso de ellos: se dan vuelta todos, y lo llaman.
    if (!disfrazado(est) && !f.senala && est.inq.est !== "persigue" && est.inq.est !== "atrapa") for (const p of vivos) if (p.dentro < 0 && f.inv.some(g => g.vivo && h2(g.x - p.x, g.z - p.z) < 2.5 && H.seVen(est, g.x, g.z, p.x, p.z))) {
      const q = est.inq; f.senala = 26; f.mirada = est.jug.indexOf(p); f.miraT = 4; est.ev.push(["senala", f.mirada]); if (H.camino(est, p) > 24 || q.fuera) { const c = H.aDistancia(est, p, 14, 24); if (c >= 0) H.manda(est, c); } q.fuera = false; est.dir.calma = 0; H.pon(q, "investiga"); q.duda = 0.8; q.sosp = { x: p.x, z: p.z, que: "seña", t: est.t }; break;
    }
    if (f.miraT > 0 && (f.miraT -= DT) <= 0 && f.modo !== "mira") f.mirada = -1;
    baja(f, DT);
  }
  function otraSala(est) { const l = est.mapa.salas.filter(s => s.c >= 0 && s.d >= 0); return l.length ? est.r.uno(l).c : -1; }
  const baja = (f, DT) => { const m = f.fase === "agacha" && f.modo === "marcha" ? 1 : 0; f.baja += Math.max(-DT * 2.2, Math.min(DT * 2.2, m - f.baja)); };

  /* ---------- el Animador, mientras la fila marcha ----------
     Va detrás; en las paradas la recorre. Devuelve falso si no está en eso: ahí manda animador.js. */
  function vigila(est, H, mira) {
    const f = est.fila, q = est.inq, D = est.dir, { DT, M, h2, lim } = H; if (f.modo !== "marcha" && f.modo !== "sale" || q.est === "persigue" || q.est === "atrapa") { if (q.est === "desfila" || q.est === "revista") H.retira(est, 20); return false; }
    const ce = (x, z, r) => M.cerca(est.libreInq, Math.floor(x / M.CEL), Math.floor(z / M.CEL), r || 5), gira = (x, z, v) => { const g = Math.atan2(q.x - x, q.z - z) - q.giro; q.giro += lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * v, DT * v); }, va = e => { if (q.est !== e) { const v = q.ve; H.pon(q, e); q.ve = v; q.meta = -1; q.oido = 0; q.sosp = null; q.espera = 0; } };
    if (q.fuera) { // aparece al final de la fila, cuando nadie mira para allá
      D.calma = Math.min(D.calma, 7) - DT; if (D.calma > 0) return true; const p = punto(f, f.cola + 4.5), c = ce(p[0], p[1], 7); if (c < 0) return true; const x = (c % M.N + 0.5) * M.CEL, z = ((c / M.N | 0) + 0.5) * M.CEL;
      if (D.calma > -8 && H.activos(est).some(j => H.loMira(est, j, x, z, 0.5))) return true; H.manda(est, c); q.fuera = false; q.ve = 0; va("desfila"); est.ev.push(["desfila", q.x, q.z]); return true;
    }
    const para = f.fase === "quieto" || f.fase === "agacha", al = (g, a) => { const s = Math.sin(g.giro), c = Math.cos(g.giro); for (const l of [q.lado || 1, -(q.lado || 1)]) { const x = g.x + c * a * l, z = g.z - s * a * l, k = ce(x, z, 1); if (k >= 0 && H.seVen(est, g.x, g.z, x, z)) { q.lado = l; return k; } } return ce(g.x, g.z, 4); };
    if (f.modo === "sale" || f.final) { // junto a la puerta, contando
      va("revista"); const s = est.mapa.salida, G = M.GIROS[s.g]; if (q.pt === undefined || est.paso % 60 === 0) { q.pt = -1; for (const l of [1.25, -1.25, 1, -1]) { const k = ce(s.x + G[0] * 0.75 + G[1] * l, s.z + G[1] * 0.75 - G[0] * l, 1); if (k >= 0 && q.pt < 0) q.pt = k; } if (q.pt < 0) q.pt = ce(s.x + G[0] * 1.4, s.z + G[1] * 1.4); }
      if (H.camina(est, q.pt, 2.2)) { q.v *= 0.7; const j = f.sit[0]; gira(j.x, j.z, 4); } return true;
    }
    q.pt = undefined;
    if (para) { // los mira de a uno, y a alguno lo revienta
      va("revista"); if (!q.rev) { q.rev = elige(est); q.rt = 0; }
      const g = f.inv[q.rev.i], c = al(g, 0.85); q.rt += DT; if (q.rt < 0.5) q.v *= 0.8; else if (q.rev.hecho) { q.v *= 0.7; gira(f.sit[0].x, f.sit[0].z, 2.2); }
      else if (H.camina(est, c, 1.75) || h2(g.x - q.x, g.z - q.z) < 0.95) { q.v *= 0.6; gira(g.x, g.z, 6); q.rev.cara = (q.rev.cara || 0) + DT; if (q.rev.cara > 1.1) { q.rev.hecho = 1; if (q.rev.mata) { g.vivo = 0; est.ev.push(["revienta", g.i, g.x, g.z]); } } }
      return true;
    }
    va("desfila"); q.rev = null; const p = punto(f, f.cola + 1.9), d = h2(p[0] - q.x, p[1] - q.z), detras = f.inv.concat(f.sit.slice(0, f.ns)).some(g => g.vivo !== 0 && h2(g.x - q.x, g.z - q.z) < 1.0);
    if (d > 0.5) { if (H.camina(est, ce(p[0], p[1], 5), Math.min(3.2, f.v + 0.2 + d * (detras ? 0.2 : 0.55)))) q.v *= 0.8; } else { q.v = f.v; q.v *= 0.9; const u = punto(f, f.cola); gira(u[0], u[1], 4); } void mira;
    return true;
  }
  // A quién va a revisar: casi siempre alguien cerca de ti. El primero no, y siempre queda uno a cada lado.
  function elige(est) {
    const f = est.fila, vivo = f.inv.filter(g => g.vivo), del = vivo.filter(g => g.i > 0 && g.i < DELANTE), det = vivo.filter(g => g.i >= DELANTE), l = del.length > 1 ? del : [];
    const c = (est.r() < 0.72 || det.length < 2) && l.length ? est.r() < 0.6 ? l[l.length - 1] : est.r.uno(l) : det.length > 1 ? det[det.length - 1] : vivo.length > 1 ? vivo[1] : vivo[0];
    return { i: c.i, mata: f.paradas % 2 === 0 && (l.includes(c) || det.length > 1 && det.includes(c)) ? 1 : 0 };
  }

  /* Lo que lo hace sospechar. Devuelve [cuánto por segundo, por qué]: lo peor de lo que estés haciendo. */
  function sospecha(est, H, j, mira) {
    const f = est.fila, q = est.inq, { h2 } = H, d = h2(j.x - q.x, j.z - q.z), ve = !q.fuera && d < 15 && H.seVen(est, q.x, q.z, j.x, j.z), para = f.modo === "marcha" && (f.fase === "quieto" || f.fase === "agacha"), junto = j.filaD < 4, tole = 0.6 + (j.ajeno ? 0.25 : 0) + (est.op.tranquilo ? 0.25 : 0); if (j.dentro >= 0) return [0, ""];
    if (para && junto && j.modo > 0 && f.fe > tole) return [(ve ? 1 : 0.4) * (0.45 + Math.min(1, (j.v || 0) / 1.6) * 0.75), "mueve"];
    if (para && junto && f.fase === "agacha" && !j.agachado && f.fe > tole + 0.6) return [ve ? 0.6 : 0.3, "parado"];
    if (!ve) return [0, ""];
    if (j === mira) return [0.24 + 0.4 * Math.max(0, 1 - d / 7), "mira"];
    if (j.modo === 3) return [0.5, "corre"];
    if (j.linterna && d < 11) return [0.32, "luz"];
    if (!(j.fila >= 0) && d < 11 && j.sin > (f.modo === "marcha" ? 3 : 1.4)) return [0.34, "fuera"];
    return [0, ""];
  }
  function duda(est, H, mira) { // después de moverse: el globo
    const f = est.fila, q = est.inq, { DT } = H; if (q.fuera || q.est !== "desfila" && q.est !== "revista") return null; let m = 0, por = "", quien = null; for (const j of H.activos(est)) { const [v, p] = sospecha(est, H, j, mira); if (v > m) { m = v; por = p; quien = j; } }
    const antes = q.ve || 0; if (!quien) { q.ve = Math.max(0, antes - DT * 0.075); q.por = ""; return null; }
    q.ve = Math.min(1, antes + DT * m * (1 + 0.05 * (TOTAL - f.inv.filter(g => g.vivo).length)) * (est.op.tranquilo ? 0.7 : 1)); const k = est.jug.indexOf(quien); if (q.por !== por || q.porK !== k) { q.por = por; q.porK = k; est.ev.push(["sospecha", k, por]); }
    if (Math.floor(antes * 5) !== Math.floor(q.ve * 5)) est.ev.push(["infla", q.x, q.z, Math.floor(q.ve * 5)]);
    if (q.ve < 1) return null; est.dir.persecuciones++; H.pon(q, "persigue"); q.ve = 1; q.quien = k; q.pierde = 0; q.oido = 0; q.porque = por; H.animo(quien); est.ev.push(["ve", k, q.x, q.z]); deshace(est, k); f.final = 0; est.abre = 0; return quien;
  }

  /* ---------- la red ---------- */
  const d2 = v => Math.round(v * 100) / 100;
  function cuenta(est) { const f = est.fila; return [MODOS.indexOf(f.modo), FASES.indexOf(f.fase), f.mus, d2(f.v), f.mirada, f.ns, d2(f.fe || 0), f.inv.map(g => g.vivo ? g.sale ? 2 : 1 : 0).join(""), [...f.inv, ...f.sit.slice(0, f.ns)].flatMap(g => [d2(g.x), d2(g.z), d2(g.giro)])]; }
  function recibe(est, o) {
    const f = est.fila; if (!f || !Array.isArray(o) || !Array.isArray(o[8]) || !o[8].every(v => typeof v === "number" && isFinite(v))) return; const modo = MODOS[o[0]]; if (!modo) return; if (f.modo !== modo) { f.modo = modo; f.t = 0; } if (FASES[o[1]] && f.fase !== FASES[o[1]]) { f.fase = FASES[o[1]]; }
    f.fe = +o[6] || 0; f.mus = o[2] | 0; f.v = +o[3] || 0; f.mirada = o[4] | 0; f.ns = Math.max(1, Math.min(f.sit.length, o[5] | 0)); f.pts = null; [...f.inv, ...f.sit.slice(0, f.ns)].forEach((g, i) => { const a = o[8]; if (a.length > i * 3 + 2) g.red = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]; }); f.inv.forEach((g, i) => { const c = (o[7] || "")[i]; g.vivo = c === "0" ? 0 : 1; g.sale = c === "2" ? 1 : 0; }); if (!est.fin) est.abre = f.modo === "sale" || est.jug.some(j => j.fuera) ? 1 : 0;
  }
  function sigue(est, H) { const f = est.fila, k = 1 - Math.exp(-H.DT * 9); f.fe = (f.fe || 0) + H.DT; for (const g of [...f.inv, ...f.sit]) if (g.red) { const [x, z, a] = g.red, d = H.h2(x - g.x, z - g.z), ox = g.x, oz = g.z; if (d > 3) { g.x = x; g.z = z; } else { g.x += (x - g.x) * k; g.z += (z - g.z) * k; } g.giro += Math.atan2(Math.sin(a - g.giro), Math.cos(a - g.giro)) * k; g.v += (Math.min(3, H.h2(g.x - ox, g.z - oz) / H.DT) - g.v) * 0.2; } puestos(est, H); baja(f, H.DT); }

  return { empieza, paso, vigila, duda, sospecha, paso1, lista, cruza, disfrazado, cuenta, recibe, planta, SEP, DELANTE, TOTAL };
});
