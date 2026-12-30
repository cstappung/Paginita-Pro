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

   Zonas (zonas/*.zona.js, contrato en ZONAS.md): cada 2.500 m cambian el mapa,
   los rivales y las reglas. Nunca hay dos a la vista: el último tramo de una
   termina en una compuerta y al cruzarla (`cambia`) se empieza la otra desde
   z = 0, con `g.base` = los metros de antes (la compuerta queda apenas pasada la marca); quien corre no se detiene (`pasa`, motor.js). Partir de cero cada vez también
   evita que a 15.000 m los decimales de la tarjeta gráfica hagan temblar todo.
   La dureza (`g.dura`, 0 a 1) sube con los metros hasta los 15.000 y ahí queda.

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
    calza: 330,                                     // a estos metros de la compuerta se empieza a calzar
    puerta: 2.4,                                    // a cuántos metros del final de la zona está la compuerta
    topeDura: 15000,                                // desde aquí la dificultad ya no sube
    duroApagon: 0.9, duroLejos: 8, duroApunta: 0.26, duroTres: 0.5,   // lo que suma la dureza: Apagón más rápido y más cerca, puntería más corta y, desde la mitad, tres atacan a la vez
    zonaApagon: 0.8, zonaMas: 0.05,                 // una zona nueva da aire mientras se aprende
  };
  const ARMAS = ['katana', 'martillo', 'pistola'];
  const TIPO = { v: 'vigia', e: 'escudo', m: 'mastin', r: 'ronin' };
  const DESDE = { v: 0, m: 2, e: 3, r: 5 };         // en qué tramo puede aparecer cada uno
  const DESDE_ZONA = { v: 0, m: 1, e: 2, r: 4 };    // lo mismo dentro de una zona nueva, contando sus propios tramos
  const RANURAS = [['vigia', 12], ['escudo', 5], ['mastin', 5], ['ronin', 4]];
  const min = Math.min, max = Math.max, floor = Math.floor, abs = Math.abs;

  /* Copia del trazado que se puede ir cambiando. La pantalla se queda con esta
     misma y la va leyendo; correr otra vez con ella la vuelve a llenar. */
  function trazado(T) {
    if (T.vivo) return T;
    const malos = [], pon = (tipo, n, propio, zona) => { for (let i = 0; i < n; i++) malos.push({ tipo, x: 0, y: -400, z: 0, giro: 2048, ...(propio && { propio, zona }) }); };
    for (const [tipo, n] of RANURAS) pon(tipo, n);
    const zonas = (T.zonas || []).filter(Boolean); if (!zonas.length) zonas.push({ id: 'ciudad', desde: 0, tramos: T.tramos });
    for (const z of zonas) for (const [tipo, n] of z.cuerpos || []) pon(tipo, n, z.reglas.rivales[tipo], z.id);
    return { ...T, vivo: true, zonas, cajas: [], solidos: [], ruta: [], guia: [], malos, puntos: [{ x: 0, y: 0, z: 0, r: 8, giro: 0, fondo: -10 }] };
  }

  // Lehmer: enteros de 31 bits, exactos en cualquier equipo
  const azar = g => { g.azar = g.azar * 16807 % 2147483647; return g.azar; };
  const dado = (g, n) => azar(g) % n;

  function inicia(e) {
    const T = e.trazado; let de = max(0, floor(+e.op.desde || 0)); for (const q of T.zonas) if (de < q.desde && de > q.desde - 300) de = q.desde - 300; let s = floor(+(e.op.semilla || 1)); s = s > 0 && s < 2147483647 ? s : 1;
    const g = e.inf = { semilla: s, azar: s, n: 0, puestos: [], usados: [], vidas: I.vidas, brasas: 0, pide: I.brasas, limpios: 0, bajas: 0, metros: 0, sombra: I.parte, limpio: true, armas: [], cruce: '', zona: 0, zn: 0, base: 0, dura: 0, cruza: false, modulos: T.modulos.map(() => null), fija: ARMAS.includes(e.op.arma) ? e.op.arma : '' };
    T.modulos.forEach(m => comb.muda(e, m, null));
    for (let i = 0; i < 5; i++) azar(g);
    for (const m of e.malos) { m.vivo = false; m.sellado = true; }
    /* `op.desde`: partida de prueba que empieza a esa distancia. No vale para la tabla. */
    let z = 0; while (T.zonas[z + 1] && T.zonas[z + 1].desde <= de) z++;
    zona(e, z); g.n = floor(de / 88); g.metros = de;
    parte(e, g.n, floor((de - g.base) / 88), g.base - de);
    e.arma = T.arma = arma(g, g.n); e.punto = 0; if (de || g.fija) comb.toma(e);   // una práctica puede empezar con cualquier arma
  }
  /* Entra en vigor la zona `z`: sus tramos y sus reglas. */
  function zona(e, z, base) {
    const g = e.inf, T = e.trazado, Z = T.zonas[z]; g.zona = z; g.base = base === undefined ? Z.desde : base; T.tramos = Z.tramos; e.reglas = Z.reglas || null;
    g.fin = T.zonas[z + 1] ? T.zonas[z + 1].desde - g.base : 1e9;
    if (e.reglas && e.reglas.inicia) e.reglas.inicia(e);
  }
  /* Los primeros tramos desde z, con el número n (y zn dentro de la zona). */
  function parte(e, n, zn, z) {
    const g = e.inf; g.n = n; g.zn = zn; g.usados = []; g.siguiente = { n, zn, z }; g.sombra = g.z0 = z + I.parte; endurece(e);
    for (let i = 0; i < 3; i++) pone(e);
    puebla(e, g.puestos[0]); if (g.puestos[1]) puebla(e, g.puestos[1]);
    junta(e); ancla(e); if (e.reglas && e.reglas.entra) e.reglas.entra(e, g.puestos[0]);
  }
  function endurece(e) { const g = e.inf; g.dura = min(1, g.metros / I.topeDura); e.aLaVez = g.dura > I.duroTres ? 3 : 0; }
  /* Qué arma toca en el tramo n. */
  function arma(g, n) {
    const q = floor(n / I.cada);
    if (g.fija) return g.fija;
    while (g.armas.length <= q) { const i = g.armas.length; g.armas.push(i < 3 ? ARMAS[i] : ARMAS.filter(a => a !== g.armas[i - 1])[dado(g, 2)]); }
    return g.armas[q];
  }
  /* Suma un tramo al final de la fila. Donde termina la zona, ninguno más. */
  function pone(e) {
    const g = e.inf, T = e.trazado, Z = T.zonas[g.zona], u = g.puestos[g.puestos.length - 1], a = g.siguiente; if (u && u.ultimo) return;
    const n = u ? u.n + 1 : a.n, zn = u ? u.zn + 1 : a.zn, alto = Z.alto || I.alto;
    const x = u ? u.x + T.tramos[u.k].sale[0] : 0, y = u ? u.y + T.tramos[u.k].sale[1] : 0, z = u ? u.z - T.tramos[u.k].L - (u.hueco || I.hueco) : a.z;
    let op = []; T.tramos.forEach((t, k) => { if (t.desde <= zn && !g.usados.includes(k) && !(y > alto && t.sale[1] > 0) && !(y < -alto && t.sale[1] < -2)) op.push(k); });
    if (!op.length) T.tramos.forEach((t, k) => { if (t.desde <= zn && !g.puestos.some(p => p.k === k)) op.push(k); });
    if (zn && g.fin + z < I.calza) op = calza(T.tramos, op, g.fin + z, zn);
    let k = op[dado(g, op.length)]; if (!zn && Z.entrada >= 0) k = Z.entrada; g.usados.push(k); if (g.usados.length > min(I.sinRepetir, T.tramos.length - 3)) g.usados.shift();
    const R = e.reglas;
    if (g.puestos.length > 3) { const p = g.puestos.shift(); suelta(e, p); }
    const p = { n, zn, k, x, y, z, hueco: 0, malos: [], mods: [], ultimo: T.tramos[k].L - z >= g.fin }; g.puestos.push(p); if (arma(g, n) === 'pistola') cierra(e, p);
    if (R && R.pone) R.pone(e, p, T.tramos[k]);
  }
  /* Cerca de la compuerta se eligen los tramos que terminan más justo pasada la
     marca: `r` son los metros que faltan y lo que devuelve, los que sobran. */
  function calza(L, op, r, zn) {
    const sobra = (k, r, h) => { const q = r - L[k].L - I.hueco; if (q + I.hueco <= 0) return -q - I.hueco; if (!h) return 200; let m = 200; L.forEach((t, j) => { if (j !== k && t.desde <= zn) m = min(m, sobra(j, q, h - 1)); }); return m; };
    const q = op.map(k => sobra(k, r, 2)), m = q.reduce((a, b) => min(a, b)); return op.filter((k, i) => q[i] <= m + 6);
  }
  function suelta(e, p) {
    const g = e.inf, T = e.trazado; for (const i of p.mods) { g.modulos[i] = null; comb.muda(e, T.modulos[i], null); }
    if (e.reglas && e.reglas.quita) e.reglas.quita(e, p, T.tramos[p.k]);
  }
  /* Pone una copia libre de alguno de los modelos en (x, y, z). */
  function modulo(e, p, modelos, x, y, z) {
    const g = e.inf, op = []; e.trazado.modulos.forEach((m, i) => { if (!g.modulos[i] && modelos.includes(m.k) && !op.some(o => e.trazado.modulos[o].k === m.k)) op.push(i); });
    if (!op.length) return null;
    const i = op[dado(g, op.length)], m = e.trazado.modulos[i]; g.modulos[i] = { x, y, z }; p.mods.push(i); comb.muda(e, m, g.modulos[i]); return m;
  }
  /* Lo que hay que abrir a tiros en un tramo que se cruza con la pistola. */
  function cierra(e, p) {
    const g = e.inf, t = e.trazado.tramos[p.k], C = t.cierres || [], solo = C.length ? dado(g, C.length) : 0, todos = p.n > 8 && dado(g, 2);
    C.forEach((c, i) => { if (todos || i === solo) modulo(e, p, c.k, p.x + c.x, p.y + c.y, p.z + c.z); });
    if (t.barril) modulo(e, p, 'O', p.x + t.barril.x, p.y + t.barril.y, p.z + t.barril.z);
    if (p.ultimo || e.trazado.zonas[g.zona].cruces === false) return;   // al final de una zona hay una compuerta, no un cruce
    // nunca dos cruces iguales seguidos, y primero el más fácil: el contenedor
    const m = modulo(e, p, !g.cruce ? 'K' : g.cruce === 'K' ? 'IJ' : dado(g, 3) ? 'K' : g.cruce === 'I' ? 'J' : 'I', p.x + t.sale[0], p.y + t.sale[1], p.z - t.L); if (m) { g.cruce = m.k; p.hueco = m.hueco; }
  }
  /* Los rivales de un tramo: más y más bravos mientras más lejos. En una zona
     nueva se vuelve a partir con pocos: primero se aprende. */
  function puebla(e, p) {
    const g = e.inf, T = e.trazado, Z = T.zonas[g.zona], t = T.tramos[p.k], n = p.n, zn = p.zn, R = e.reglas, letras = Z.letras ? { ...TIPO, ...Z.letras } : TIPO, desde = g.zona ? { ...DESDE_ZONA, ...Z.salen } : DESDE;
    const pist = arma(g, n) === 'pistola' ? 1 : 0;   // con pistola, uno menos: también hay que abrirse paso
    let quiere = g.zona ? 2 + floor(zn * 0.25 + g.dura * 2) + (zn > 1 ? dado(g, 2) : 0) - pist : 2 + floor(n * 0.42) + (n > 2 ? dado(g, 2) : 0) - pist;
    if (R && R.quiere) quiere = R.quiere(e, p, quiere); quiere = min(t.sitios.length, max(0, quiere));
    const libre = tipo => { let mejor = -1; for (let i = 0; i < e.malos.length; i++) { const m = e.malos[i]; if (m.tipo === tipo && m.sellado && !m.vivo && (mejor < 0 || (m.cayo || 0) < (e.malos[mejor].cayo || 0))) mejor = i; } return mejor; };
    let hay = 0;
    for (const s of t.sitios) {
      if (hay >= quiere) break;
      const op = []; for (const c of s.t) if ((desde[c] || 0) <= zn) op.push(c); if (!op.length) continue;
      let i = libre(letras[op[dado(g, op.length)]]); if (i < 0 && !s.solo) i = libre('vigia'); if (i < 0) continue;   // `solo`: ahí nadie puede reemplazarlo
      const m = e.malos[i]; m.x0 = p.x + s.x; m.y0 = p.y + s.y; m.z0 = p.z + s.z; m.g0 = s.giro === undefined ? 2048 : s.giro; m.sitio = s; m.sellado = false;
      m.alcance = min(38, 17 + n * 1.8); m.duelo = n > 15 && dado(g, 2) ? 2 : 1; m.novato = n === 0;
      m.calma = n < I.calma ? 1 + (I.calma - n) * I.calmaMas : g.zona && zn < 3 ? 1.15 : 1 - I.duroApunta * g.dura;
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
      if (p.ultimo) sale = [suma([t.sale[0], t.sale[1], -1 - t.L], p)];   // corriendo hacia la compuerta
      T.ruta.push(...R, ...sale);
    }
    e.cajas = T.cajas.concat(...g.puestos.map(p => p.mods.flatMap(i => T.modulos[i].partes.map(k => e.partes[k].caja))));
    if (e.reglas && e.reglas.junta) e.reglas.junta(e);
  }
  const ahora = g => g.puestos.find(p => p.n === g.n);
  /* El punto donde se revive y la altura mortal, según el tramo de ahora. */
  function ancla(e) {
    const g = e.inf, p = ahora(g), t = e.trazado.tramos[p.k], q = e.trazado.puntos[0], s = g.puestos.find(o => o.n === g.n + 1);
    q.x = p.x; q.y = p.y; q.z = p.z - I.llega; q.giro = 0; q.fondo = min(p.y + t.fondo, s ? s.y - 10 : 0);
  }

  /* Se terminó el tramo de ahora: ¿quedó limpio? Guarda a los caídos y los manda lejos. */
  function cierraTramo(e) {
    const T = e.trazado, g = e.inf, p = ahora(g), quedan = p.malos.some(i => e.malos[i].vivo && e.malos[i].y > p.y + T.tramos[p.k].fondo), limpio = g.limpio && !quedan;
    g.limpio = true; comb.guarda(e); e.balas = [];
    for (const i of p.malos) { const m = e.malos[i]; m.sellado = true; if (m.vivo) { m.vivo = false; m.ve = false; e.ev.push(['va', i]); } } p.malos = [];
    return limpio;
  }
  function premia(e, limpio) {
    const g = e.inf; if (!limpio) return; g.limpios++; g.brasas++;
    if (g.brasas >= g.pide && g.vidas < I.tope) { g.vidas++; g.brasas = 0; g.pide = min(I.brasasTope, g.pide + 1); e.ev.push(['vida', g.vidas]); }
    else { g.brasas = min(g.brasas, g.pide - (g.vidas < I.tope ? 0 : 1)); e.ev.push(['brasa', g.brasas, g.pide]); }
  }
  function empuña(e, n) {
    const g = e.inf; arma(g, n + 2);              // decidida desde antes: el arco que la anuncia ya se ve
    const a = arma(g, n); if (a !== e.arma) { e.arma = e.trazado.arma = a; comb.toma(e); e.ev.push(['arma', a]); }
  }
  function entra(e, n) {
    const g = e.inf, limpio = cierraTramo(e); g.n = n; g.zn = ahora(g).zn; endurece(e);
    pone(e); const s = g.puestos.find(o => o.n === n + 1); if (s) puebla(e, s); junta(e); ancla(e);
    e.ev.push(['tramo', n, limpio]); premia(e, limpio); empuña(e, n);
    if (e.reglas && e.reglas.entra) e.reglas.entra(e, ahora(g));
  }
  /* El medio del piso donde termina el tramo de ahora: de ahí se cruza. */
  function salida(e) { const p = ahora(e.inf), s = e.trazado.tramos[p.k].sale; return { x: p.x + s[0], y: p.y + s[1] }; }
  /* Cruzó la compuerta: empieza la zona siguiente. Llegar da una vida y el poder
     listo. Lo llama motor.js, que después pone a quien juega en el comienzo. */
  function cambia(e) {
    const g = e.inf, T = e.trazado, limpio = cierraTramo(e), base = g.base - e.z - I.llega; g.cruza = false;   // los metros siguen de corrido
    for (const p of g.puestos) { for (const i of p.malos) { const m = e.malos[i]; m.vivo = false; m.sellado = true; } suelta(e, p); } g.puestos = [];
    if (e.reglas && e.reglas.sale) e.reglas.sale(e);        // al final: `quita` de cada tramo todavía usa lo que `sale` borra
    zona(e, g.zona + 1, base); parte(e, g.n + 1, 0, 0);
    e.poder = 1; comb.guarda(e);
    e.ev.push(['zona', g.zona, T.zonas[g.zona].id]); premia(e, limpio);
    if (g.vidas < I.tope) { g.vidas++; e.ev.push(['vida', g.vidas]); }
    empuña(e, g.n);
  }

  /* Un paso, después del movimiento y la pelea. */
  function paso(e, dt) {
    const g = e.inf, T = e.trazado;
    for (const q of e.ev) if (q[0] === 'corta' || q[0] === 'despena') { g.bajas++; e.malos[q[1]].cayo = e.pasos; }
    if (g.base - e.z > g.metros) g.metros = g.base - e.z;
    if (e.suelo) { const s = g.puestos.find(o => o.n === g.n + 1); if (s && e.z < s.z - 0.2) entra(e, s.n); }
    const p = ahora(g), t = T.tramos[p.k], Z = T.zonas[g.zona];
    if (p.ultimo && e.z < p.z - t.L + I.puerta && !e.herida) { g.cruza = true; return; }
    // el Apagón parte al terminar el primer tramo; donde el camino va de costado, espera
    if (g.zn < 1) { g.sombra = g.z0; return; }
    const v = (min(I.apagonTope, I.apagon + I.apagonMas * g.n) + I.duroApagon * g.dura) * (g.zona ? min(1, I.zonaApagon + I.zonaMas * g.zn) * (Z.apagon || 1) : 1) * (e.op.tranquilo ? 0.7 : 1);
    g.sombra = min(g.sombra - v * (t.largo ? t.L / t.largo : 1) * dt, e.z + max(I.lejosMin, I.lejos - I.lejosMenos * g.n) - I.duroLejos * g.dura);
    if (g.sombra < e.z) e.herida = e.herida || 'apagon';
  }
  /* Se murió: cuesta una vida. Devuelve si era la última. */
  function muere(e) { const g = e.inf; g.vidas--; g.brasas = 0; g.limpio = false; return g.vidas <= 0; }
  function revive(e) { const g = e.inf, p = ahora(g); g.sombra = max(g.sombra, p.z + I.respiro); }

  return { I, ARMAS, RANURAS, trazado, inicia, paso, salida, cambia, muere, revive };
});
