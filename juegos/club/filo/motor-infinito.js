/* Motor de FILO: «Sin fin». Encadena los tramos de niveles/tramos.js, pone a los
   rivales, cuenta vidas y brasas, cambia el arma y hace avanzar el Apagón. Lo
   llama motor.js cuando el trazado trae `tramos`. Puro y repetible: el azar es
   una cuenta entera que parte de `op.semilla`, así una carrera grabada da lo mismo.

   - Siempre hay cuatro tramos puestos: el que quedó atrás, el de ahora y dos por
     delante. Todos van hacia −z y ocupan su propia franja, así que en qué tramo
     se está lo dice z.
   - Vidas: se parte con 3 y se juntan hasta 5. Cada caída cuesta una y devuelve
     al comienzo del tramo. Se recuperan con brasas: un tramo LIMPIO (todos los
     rivales abajo y ninguna caída) da una; cuatro brasas son una vida, después
     cinco, seis… hasta ocho Caer apaga las brasas juntadas.
   - El arma cambia cada tres tramos al cruzar el aro: katana, martillo, pistola
     y de ahí al azar, sin repetir la que se tiene.
   - El Apagón: la ciudad se apaga detrás. Quedarse esperando cuesta una vida.
   - El puntaje son los metros. Solo suben, así que un pedazo de la grabación
     también prueba un puntaje (menor).

   - Con la pistola hay que abrirse paso: un portón cierra cada tramo (a veces
     dos) y para salir hay que soltar una pantalla o un contenedor. Son módulos
     de niveles/cierres.js: copias fijas que se mudan de tramo.

   Los rivales salen de un grupo fijo de cuerpos (RANURAS): la pantalla arma cada
   cuerpo una sola vez y aquí se mudan de lugar. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./motor-combate.js'));
  else raiz.FiloInfinito = f(raiz.FiloCombate);
})(typeof self !== 'undefined' ? self : this, function (comb) {
  'use strict';
  const I = {
    hueco: 5, vidas: 3, tope: 5, brasas: 4, brasasTope: 8, cada: 3,
    llega: 1.6,                                     // a cuántos metros del borde se revive
    apagon: 4.4, apagonMas: 0.26, apagonTope: 8.6,  // m/s: al comienzo, por tramo y máximo
    lejos: 78, lejosMenos: 1.4, lejosMin: 52, parte: 60, respiro: 30,
    sinRepetir: 5, alto: 11,
    calma: 6, calmaMas: 0.15,                       // los primeros tramos apuntan más lento y la bala viene más suave
  };
  const ARMAS = ['katana', 'martillo', 'pistola'];
  const TIPO = { v: 'vigia', e: 'escudo', m: 'mastin', r: 'ronin' };
  const DESDE = { v: 0, m: 2, e: 3, r: 5 };         // en qué tramo puede aparecer cada uno
  const RANURAS = [['vigia', 12], ['escudo', 5], ['mastin', 5], ['ronin', 4]];
  const min = Math.min, max = Math.max, floor = Math.floor, abs = Math.abs;

  /* Copia del trazado que se puede ir cambiando. La pantalla se queda con esta
     misma y la va leyendo; correr otra vez con ella la vuelve a llenar. */
  function trazado(T) {
    if (T.vivo) return T;
    const malos = []; for (const [tipo, n] of RANURAS) for (let i = 0; i < n; i++) malos.push({ tipo, x: 0, y: -400, z: 0, giro: 2048 });
    return { ...T, vivo: true, cajas: [], solidos: [], ruta: [], guia: [], malos, puntos: [{ x: 0, y: 0, z: 0, r: 8, giro: 0, fondo: -10 }] };
  }

  // Lehmer: enteros de 31 bits, exactos en cualquier equipo
  const azar = g => { g.azar = g.azar * 16807 % 2147483647; return g.azar; };
  const dado = (g, n) => azar(g) % n;

  function inicia(e) {
    const T = e.trazado; let s = floor(+(e.op.semilla || 1)); s = s > 0 && s < 2147483647 ? s : 1;
    const g = e.inf = { semilla: s, azar: s, n: 0, puestos: [], usados: [], vidas: I.vidas, brasas: 0, pide: I.brasas, limpios: 0, bajas: 0, metros: 0, sombra: I.parte, limpio: true, armas: [], cruce: '', modulos: T.modulos.map(() => null) };
    T.modulos.forEach(m => comb.muda(e, m, null));
    for (let i = 0; i < 5; i++) azar(g);
    for (const m of e.malos) { m.vivo = false; m.sellado = true; }
    for (let n = 0; n < 3; n++) pone(e);
    puebla(e, g.puestos[0]); puebla(e, g.puestos[1]);
    junta(e); ancla(e); e.arma = e.trazado.arma = arma(g, 0); e.punto = 0;
  }
  /* Qué arma toca en el tramo n. */
  function arma(g, n) {
    const q = floor(n / I.cada);
    while (g.armas.length <= q) { const i = g.armas.length; g.armas.push(i < 3 ? ARMAS[i] : ARMAS.filter(a => a !== g.armas[i - 1])[dado(g, 2)]); }
    return g.armas[q];
  }
  /* Suma un tramo al final de la fila. */
  function pone(e) {
    const g = e.inf, T = e.trazado, u = g.puestos[g.puestos.length - 1], n = u ? u.n + 1 : 0;
    const x = u ? u.x + T.tramos[u.k].sale[0] : 0, y = u ? u.y + T.tramos[u.k].sale[1] : 0, z = u ? u.z - T.tramos[u.k].L - (u.hueco || I.hueco) : 0;
    let op = []; T.tramos.forEach((t, k) => { if (t.desde <= n && !g.usados.includes(k) && !(y > I.alto && t.sale[1] > 0) && !(y < -I.alto && t.sale[1] < -2)) op.push(k); });
    if (!op.length) T.tramos.forEach((t, k) => { if (t.desde <= n && !g.puestos.some(p => p.k === k)) op.push(k); });
    const k = op[dado(g, op.length)]; g.usados.push(k); if (g.usados.length > I.sinRepetir) g.usados.shift();
    if (g.puestos.length > 3) for (const i of g.puestos.shift().mods) { g.modulos[i] = null; comb.muda(e, T.modulos[i], null); }
    const p = { n, k, x, y, z, hueco: 0, malos: [], mods: [] }; g.puestos.push(p); if (arma(g, n) === 'pistola') cierra(e, p);
  }
  /* Pone una copia libre de alguno de los modelos en (x, y, z). */
  function modulo(e, p, modelos, x, y, z) {
    const g = e.inf, op = []; e.trazado.modulos.forEach((m, i) => { if (!g.modulos[i] && modelos.includes(m.k) && !op.some(o => e.trazado.modulos[o].k === m.k)) op.push(i); });
    if (!op.length) return null;
    const i = op[dado(g, op.length)], m = e.trazado.modulos[i]; g.modulos[i] = { x, y, z }; p.mods.push(i); comb.muda(e, m, g.modulos[i]); return m;
  }
  /* Lo que hay que abrir a tiros en un tramo que se cruza con la pistola. */
  function cierra(e, p) {
    const g = e.inf, t = e.trazado.tramos[p.k], C = t.cierres, solo = dado(g, C.length), todos = p.n > 8 && dado(g, 2);
    C.forEach((c, i) => { if (todos || i === solo) modulo(e, p, c.k, p.x + c.x, p.y + c.y, p.z + c.z); });
    if (t.barril) modulo(e, p, 'O', p.x + t.barril.x, p.y + t.barril.y, p.z + t.barril.z);
    // nunca dos cruces iguales seguidos, y primero el más fácil: el contenedor
    const m = modulo(e, p, !g.cruce ? 'K' : g.cruce === 'K' ? 'IJ' : dado(g, 3) ? 'K' : g.cruce === 'I' ? 'J' : 'I', p.x + t.sale[0], p.y + t.sale[1], p.z - t.L); if (m) { g.cruce = m.k; p.hueco = m.hueco; }
  }
  /* Los rivales de un tramo: más y más bravos mientras más lejos. */
  function puebla(e, p) {
    const g = e.inf, t = e.trazado.tramos[p.k], n = p.n, quiere = min(t.sitios.length, 2 + floor(n * 0.42) + (n > 2 ? dado(g, 2) : 0) - (arma(g, n) === 'pistola' ? 1 : 0));   // con pistola, uno menos: también hay que abrirse paso
    const libre = tipo => { let mejor = -1; for (let i = 0; i < e.malos.length; i++) { const m = e.malos[i]; if (m.tipo === tipo && m.sellado && !m.vivo && (mejor < 0 || (m.cayo || 0) < (e.malos[mejor].cayo || 0))) mejor = i; } return mejor; };
    let hay = 0;
    for (const s of t.sitios) {
      if (hay >= quiere) break;
      const op = []; for (const c of s.t) if (DESDE[c] <= n) op.push(c); if (!op.length) continue;
      let i = libre(TIPO[op[dado(g, op.length)]]); if (i < 0) i = libre('vigia'); if (i < 0) continue;
      const m = e.malos[i]; m.x0 = p.x + s.x; m.y0 = p.y + s.y; m.z0 = p.z + s.z; m.g0 = 2048; m.sellado = false;
      m.alcance = min(38, 17 + n * 1.8); m.duelo = n > 15 && dado(g, 2) ? 2 : 1; m.novato = n === 0; m.calma = 1 + max(0, I.calma - n) * I.calmaMas;
      comb.nace(m, i); p.malos.push(i); hay++; e.ev.push(['llega', i]);
    }
  }
  const suma = (r, l) => r[3] ? [r[0] + l.x, r[1] + l.y, r[2] + l.z, r[3]] : [r[0] + l.x, r[1] + l.y, r[2] + l.z];
  /* Vuelve a llenar cajas y ruta con los tramos puestos. */
  function junta(e) {
    const g = e.inf, T = e.trazado; T.cajas.length = T.solidos.length = T.ruta.length = 0;
    for (const p of g.puestos) {
      const t = T.tramos[p.k];
      for (const c of t.cajas) T.cajas.push([c[0] + p.x, c[1] + p.y, c[2] + p.z, c[3] + p.x, c[4] + p.y, c[5] + p.z, c[6]]);
      for (const c of t.solidos) T.solidos.push([c[0] + p.x, c[1] + p.y, c[2] + p.z, c[3] + p.x, c[4] + p.y, c[5] + p.z]);
      const R = t.ruta.map(r => suma(r, p)); let sale = [suma([t.sale[0], t.sale[1], 0.9 - t.L, 'salta'], p)];
      for (const i of p.mods) {
        const m = T.modulos[i], l = g.modulos[i], r = m.ruta.map(q => suma(q, l)); for (const c of m.cajas) T.cajas.push([c[0] + l.x, c[1] + l.y, c[2] + l.z, c[3] + l.x, c[4] + l.y, c[5] + l.z, c[6]]);
        if (m.hueco) sale = r; else if (r.length) { for (let k = R.length - 1; k >= 0; k--) if (!R[k][3] && abs(R[k][2] - l.z) < 2.5) R.splice(k, 1); const k = R.findIndex(q => q[2] < l.z); R.splice(k < 0 ? R.length : k, 0, ...r); }
      }
      T.ruta.push(...R, ...sale);
    }
    e.cajas = T.cajas.concat(...g.puestos.map(p => p.mods.flatMap(i => T.modulos[i].partes.map(k => e.partes[k].caja))));
  }
  const ahora = g => g.puestos.find(p => p.n === g.n);
  /* El punto donde se revive y la altura mortal, según el tramo de ahora. */
  function ancla(e) {
    const g = e.inf, p = ahora(g), t = e.trazado.tramos[p.k], q = e.trazado.puntos[0], s = g.puestos.find(o => o.n === g.n + 1);
    q.x = p.x; q.y = p.y; q.z = p.z - I.llega; q.giro = 0; q.fondo = min(p.y + t.fondo, s ? s.y - 10 : 0);
  }

  function entra(e, n) {
    const T = e.trazado, g = e.inf, p = ahora(g), quedan = p.malos.some(i => e.malos[i].vivo && e.malos[i].y > p.y + T.tramos[p.k].fondo);
    const limpio = g.limpio && !quedan; g.n = n; g.limpio = true;
    comb.guarda(e); for (const i of p.malos) { const m = e.malos[i]; m.sellado = true; if (m.vivo) { m.vivo = false; m.ve = false; e.ev.push(['va', i]); } } p.malos = [];
    e.balas = [];
    pone(e); puebla(e, g.puestos.find(o => o.n === n + 1)); junta(e); ancla(e);
    e.ev.push(['tramo', n, limpio]);
    if (limpio) {
      g.limpios++; g.brasas++;
      if (g.brasas >= g.pide && g.vidas < I.tope) { g.vidas++; g.brasas = 0; g.pide = min(I.brasasTope, g.pide + 1); e.ev.push(['vida', g.vidas]); }
      else { g.brasas = min(g.brasas, g.pide - (g.vidas < I.tope ? 0 : 1)); e.ev.push(['brasa', g.brasas, g.pide]); }
    }
    arma(g, n + 2);                               // decidida desde antes: el arco que la anuncia ya se ve
    const a = arma(g, n); if (a !== e.arma) { e.arma = T.arma = a; comb.toma(e); e.ev.push(['arma', a]); }
  }

  /* Un paso, después del movimiento y la pelea. */
  function paso(e, dt) {
    const g = e.inf, T = e.trazado;
    for (const q of e.ev) if (q[0] === 'corta' || q[0] === 'despena') { g.bajas++; e.malos[q[1]].cayo = e.pasos; }
    if (-e.z > g.metros) g.metros = -e.z;
    if (e.suelo) { const s = g.puestos.find(o => o.n === g.n + 1); if (e.z < s.z - 0.2) entra(e, s.n); }
    // el Apagón parte al terminar el primer tramo; donde el camino va de costado, espera
    if (g.n < 1) { g.sombra = I.parte; return; }
    const p = ahora(g), t = T.tramos[p.k], v = min(I.apagonTope, I.apagon + I.apagonMas * g.n) * (e.op.tranquilo ? 0.7 : 1);
    g.sombra = min(g.sombra - v * (t.largo ? t.L / t.largo : 1) * dt, e.z + max(I.lejosMin, I.lejos - I.lejosMenos * g.n));
    if (g.sombra < e.z) e.herida = e.herida || 'apagon';
  }
  /* Se murió: cuesta una vida. Devuelve si era la última. */
  function muere(e) { const g = e.inf; g.vidas--; g.brasas = 0; g.limpio = false; return g.vidas <= 0; }
  function revive(e) { const g = e.inf, p = ahora(g); g.sombra = max(g.sombra, p.z + I.respiro); }

  return { I, ARMAS, RANURAS, trazado, inicia, paso, muere, revive };
});
