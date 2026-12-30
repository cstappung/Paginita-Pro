/* Motor de FILO: coordina el paso, los puntos, la muerte y la meta.
   Puro: sin DOM, sin azar, sin reloj. Lo usan la pantalla y el verificador
   antitrampas, así que la misma entrada tiene que dar el mismo resultado en
   cualquier navegador: aquí y en motor-*.js están prohibidos Math.sin, cos,
   tan, atan2, hypot, pow, exp, log y random (lo revisa tests/filo.test.cjs).
   Correr y saltar están en motor-movimiento.js; la espada y los enemigos, en
   motor-combate.js; «Sin fin», en motor-infinito.js. El contrato entre los tres está en CLAUDE.md. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./motor-movimiento.js'), require('./motor-combate.js'), require('./motor-infinito.js'));
  else raiz.FiloMotor = f(raiz.FiloMovimiento, raiz.FiloCombate, raiz.FiloInfinito);
})(typeof self !== 'undefined' ? self : this, function (mov, comb, inf) {
  'use strict';
  /* Sube cuando cambia el resultado de una carrera ya grabada. */
  const VERSION = 4;
  const PASOS_S = 120, DT = 1 / PASOS_S;
  const MUERTE = 38;        // pasos entre morir y volver a correr (0,32 s)
  const PASO = 3.6;         // al otro lado de una compuerta hay piso hasta 5 m a cada lado
  const FRENO = 0.08;       // cuánto corre el mundo durante est.congela

  // ---------- entrada ----------
  const BOTONES = ['salta', 'desliza', 'impulso', 'tajo', 'poder', 'recarga'];
  const eje = v => { v = Math.round((+v || 0) * 8); return v > 8 ? 8 : v < -8 ? -8 : v; };
  /* Deja la entrada en los valores que se pueden grabar. La pantalla y la
     repetición pasan por aquí: el motor nunca ve otra cosa. */
  function limpia(e) {
    let al = Math.round(+e.alza || 0); al = al > 1010 ? 1010 : al < -1010 ? -1010 : al;
    return { ax: eje(e.ax) / 8, az: eje(e.az) / 8, giro: Math.round(+e.giro || 0) & 4095, alza: al,
      salta: !!e.salta, desliza: !!e.desliza, impulso: !!e.impulso, tajo: !!e.tajo, poder: !!e.poder, recarga: !!e.recarga };
  }
  const quieta = e => !e.ax && !e.az && !e.salta && !e.desliza && !e.impulso && !e.tajo && !e.poder && !e.recarga;

  // ---------- partida ----------
  function crea(trazado, opciones) {
    if (trazado.tramos) trazado = inf.trazado(trazado);
    const est = { trazado, cajas: trazado.cajas, op: opciones || {}, ev: [],
      pasos: 0, reloj: 0, t: 0, partio: false, fin: 0, punto: -1, muertes: 0, muerto: 0, herida: '', congela: 0 };
    nace(est); comb.inicia(est, trazado); if (trazado.tramos) { inf.inicia(est); if (est.op.desde) nace(est); }
    return est;
  }
  function nace(est) {
    const p = est.punto < 0 || !est.trazado.puntos.length ? est.trazado.inicio : est.trazado.puntos[est.punto];
    est.x = est.xa = p.x; est.y = est.ya = p.y; est.z = est.za = p.z;
    est.giro = (p.giro || 0) & 4095; est.alza = 0;
    est.muerto = 0; est.herida = ''; est.congela = 0;
    mov.inicia(est);
  }
  /* Cruzó la compuerta de una zona de «Sin fin»: el mundo vuelve a z = 0, pero
     quien corre sigue de largo, con la misma velocidad, postura y mirada. */
  function pasa(est) {
    const s = inf.salida(est), x = est.x - s.x, y = est.y - s.y; inf.cambia(est);
    const p = est.trazado.puntos[0]; est.x = est.xa = p.x + (x > PASO ? PASO : x < -PASO ? -PASO : x);
    if (y > 0) est.y = p.y + y; else { est.y = p.y; if (est.vy < 0) est.vy = 0; }
    est.ya = est.y; est.z = est.za = p.z; est.herida = ''; est.congela = 0;
    mov.pasa(est); comb.revive(est);
  }
  /* Vuelve al último punto de control. */
  function revive(est) {
    const Z = est.reglas; if (Z && Z.antesRevive) Z.antesRevive(est);
    nace(est); comb.revive(est); if (est.inf) inf.revive(est); if (Z && Z.revive) Z.revive(est); est.ev.push(['revive']);
  }

  function paso(est, entrada) {
    est.ev.length = 0;
    est.xa = est.x; est.ya = est.y; est.za = est.z;
    if (est.fin) return est;
    const e = limpia(entrada);
    // El reloj parte con la primera tecla: mirar antes de salir no cuesta tiempo.
    if (!est.partio) { if (quieta(e)) { est.giro = e.giro; est.alza = e.alza; return est; } est.partio = true; }
    est.pasos++; est.reloj++; est.t = est.reloj / PASOS_S;
    if (est.muerto) { if (--est.muerto === 0) { if (est.inf && est.inf.vidas <= 0) { est.fin = est.t; est.ev.push(['fin', est.t]); } else revive(est); } return est; }
    est.giro = e.giro; est.alza = e.alza;
    let dt = mov.escala(est, e);
    if (est.congela > 0) { est.congela--; dt *= FRENO; }
    const Z = est.reglas;                      // las reglas de la zona de «Sin fin» (zonas/<id>.motor.js)
    if (Z && Z.antes) Z.antes(est, e, dt);
    if (!Z || !Z.mueve || !Z.mueve(est, e, dt)) mov.mueve(est, e, dt);
    comb.combate(est, e, dt);
    if (Z && Z.despues) Z.despues(est, e, dt);
    if (est.inf) { inf.paso(est, dt); if (est.inf.cruza) { pasa(est); return est; } }
    if (est.y < fondo(est) || est.fuera || afuera(est)) est.herida = 'caida';
    if (est.herida) {
      const c = est.herida; est.herida = '';
      if (!est.op.inmune || c === 'caida') { est.muerto = MUERTE; est.muertes++; if (est.inf && !est.op.inmune) inf.muere(est); est.ev.push(['muere', c]); return est; }
    }
    if (!est.inf) puntos(est);
    return est;
  }

  /* Altura mortal: la del último punto, si trae la suya. */
  const fondo = est => { const p = est.trazado.puntos[est.punto]; return p && p.fondo !== undefined ? p.fondo : est.trazado.fondo; };
  /* `lados` (opcional): más allá de esas x se cae igual, por alto que se vaya. */
  const afuera = est => { const l = est.trazado.lados; return !!l && (est.x < l[0] || est.x > l[1]); };
  /* Un punto vale al pisar dentro de su `zona` o, si no trae, de su círculo. */
  function pisa(est, p) {
    const q = p.zona;
    if (q) return est.x > q.x0 && est.x < q.x1 && est.z > q.z0 && est.z < q.z1 && est.y > q.y0 - 0.1 && est.y < q.y1;
    const x = est.x - p.x, z = est.z - p.z, y = est.y - p.y;
    return x * x + z * z < p.r * p.r && y > -1 && y < 2;
  }
  function puntos(est) {
    const T = est.trazado;
    if (est.suelo) for (let i = T.puntos.length - 1; i > est.punto; i--) {
      if (pisa(est, T.puntos[i])) {
        est.punto = i;
        if (T.puntos[i].carga && est.poder < 1) { est.poder = 1; est.ev.push(['cargado']); }   // aquí se enseña el poder: se llega con él listo
        comb.guarda(est);
        est.ev.push(['punto', i]);
        break;
      }
    }
    const m = T.meta;
    if (est.x > m.x0 && est.x < m.x1 && est.z > m.z0 && est.z < m.z1 && est.y > m.y0 - 0.1 && est.y < m.y1) {
      if (m.limpia && est.malos.some(q => q.vivo)) return;
      est.fin = est.t; est.ev.push(['fin', est.t]);
    }
  }
  /* El tiempo oficial, en milisegundos enteros. */
  const tiempo = est => Math.round(est.reloj * 1000 / PASOS_S);

  // ---------- formato del nivel ----------
  /* Lista de errores de un trazado; vacía si está bien. */
  function revisa(T) {
    const mal = [], num = (o, ks, q) => { for (const k of ks) if (!o || !Number.isFinite(o[k])) mal.push(q + ': falta ' + k); };
    if (!/^[a-z]+[0-9]*$/.test(T.id || '')) mal.push('id');
    if (!T.nombre) mal.push('nombre');
    if (T.arma && !inf.ARMAS.includes(T.arma)) mal.push('arma');
    if (!Number.isFinite(T.fondo)) mal.push('fondo');
    if (T.lados && !(T.lados[0] < T.lados[1])) mal.push('lados');
    (T.cajas || []).forEach((c, i) => { for (let k = 0; k < 3; k++) if (!(c[k] < c[k + 3])) mal.push('caja ' + i + ': esquinas al revés'); });
    if (T.tramos) { if (!T.tramos.length) mal.push('sin tramos'); return mal; }   // «Sin fin»: lo demás lo cuida filo-sinfin.test
    if (!T.cajas || !T.cajas.length) mal.push('sin cajas');
    num(T.inicio, ['x', 'y', 'z', 'giro'], 'inicio');
    (T.puntos || (mal.push('puntos'), [])).forEach((p, i) => {
      num(p, p.zona ? ['x', 'y', 'z', 'giro'] : ['x', 'y', 'z', 'r', 'giro'], 'punto ' + i);
      if (p.zona) { num(p.zona, ['x0', 'y0', 'z0', 'x1', 'y1', 'z1'], 'punto ' + i + ' zona'); for (const k of 'xyz') if (!(p.zona[k + 0] < p.zona[k + 1])) mal.push('punto ' + i + ': zona al revés'); }
      if (p.fondo !== undefined && !(p.fondo < p.y)) mal.push('punto ' + i + ': fondo sobre el piso');
    });
    (T.malos || (mal.push('malos'), [])).forEach((m, i) => { num(m, ['x', 'y', 'z', 'giro'], 'malo ' + i); if (!m.tipo) mal.push('malo ' + i + ': tipo'); });
    num(T.meta, ['x0', 'y0', 'z0', 'x1', 'y1', 'z1'], 'meta');
    if (T.meta) for (const k of 'xyz') if (!(T.meta[k + 0] < T.meta[k + 1])) mal.push('meta al revés');
    const md = T.medallas; if (!Array.isArray(md) || md.length !== 3 || !(md[0] < md[1] && md[1] < md[2])) mal.push('medallas: [oro, plata, bronce] en segundos, de menor a mayor');
    return mal;
  }

  return Object.freeze({ VERSION, PASOS_S, DT, K: mov.K, seno: mov.seno, coseno: mov.coseno, BOTONES, limpia, crea, paso, revive, tiempo, revisa, infinito: inf });
});
