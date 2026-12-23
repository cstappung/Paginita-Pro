'use strict';
/* FILO, la página: la grabación vuelve a dar la misma carrera, el verificador
   acepta la de un robot y rechaza cada trampa, y el juego está en todas las
   listas del sitio pero escondido hasta que se publique. */
const { test } = require('node:test'), assert = require('node:assert/strict'), esbuild = require('esbuild'), path = require('node:path'), fs = require('node:fs');
const carga = entry => { const mod = { exports: {} }; new Function('module', 'exports', 'require', esbuild.buildSync({ entryPoints: [entry], bundle: true, format: 'cjs', platform: 'node', write: false }).outputFiles[0].text)(mod, mod.exports, require); return mod.exports; };
const lee = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'repeticion.js')), ROBOT = require(path.join(J, 'robot.js'));
const NIVELES = require(path.join(J, 'niveles/indice.js')).filter(n => !n.oculto && !n.infinito);
const V = carga('src/juegos/solo/verifica.js'), C = carga('src/juegos/solo/club-datos.js'), F = carga('src/juegos/solo/filo-niveles.js');
const E = carga('src/juegos/en-prueba.js'), S = carga('src/juegos/salon-datos.js');

const PUBLICOS = NIVELES.filter(n => !F.nivelFilo(n.id).enObra);

/* Una carrera de verdad: el robot corre y se graba como graba carrera.js. */
function corre(T, cuenta = 'ana', { espera = 0, hasta = 120 * 300 } = {}) {
  const est = M.crea(T, {}), r = ROBOT.crea(T), g = R.graba(); let muertes = 0;
  for (let i = 0; i < espera; i++) M.paso(est, {});
  for (let i = 0; i < hasta && !est.fin; i++) {
    if (est.muertes !== muertes && !est.muerto) { muertes = est.muertes; r.ubica(est); }
    M.paso(est, g.paso(r.lee(est)));
  }
  assert.ok(est.fin, T.id + ': el robot no llegó');
  const ms = M.tiempo(est), n = g.n, j = g.texto();
  return { est, dato: { categoria: F.categoriaFilo(T.id), puntos: 1, tiempo: ms, partida: 'abc-1' },
    prueba: { v: M.VERSION, l: T.id, o: {}, u: cuenta, n, j, k: R.sello(cuenta, T.id, n, j), r: ms + 900, a: ms + 40, w: ms + 41 } };
}
const T1 = NIVELES[0], UNA = corre(T1);
const verifica = (d, p, uid = 'ana') => V.verificaClub('filo', d, p, { uid });

test('la puntería cuenta cada tiro una vez y solo si le da a algo', () => {
  const c = carga('src/filo/carrera.js').crea({ nivel: 'techos1', opciones: {} }), e = (t, ...L) => { for (const v of L) c.evento(v, { t }); };
  e(1, ['tiro', 1, 5], ['choca', 0, 0, 0], ['corta', 0, -3]);   // un tiro, dos cosas: un acierto
  e(2, ['tiro', 2, 4], ['pega', 0, 0, 0, 0, 0, 1]);             // al muro
  e(3, ['tiro', 3, 3]); e(3.1, ['corta', 1, -4]);               // al aire, y después explota un bidón
  e(4, ['tiro', 4, 2], ['blanco', 0, 0, 0, 0]);
  const r = c.fin({ t: 5, op: { inmune: true }, malos: [], muertes: 0 });
  assert.deepEqual([r.tiros, r.aciertos], [4, 2]);
});

test('grabar deja la entrada igual que el motor, y leerla da lo mismo', () => {
  let s = 5; const az = () => (s = s * 16807 % 2147483647) / 2147483647, g = R.graba(), cinta = [];
  for (let i = 0; i < 20000; i++) {
    const e = g.paso({ ax: az() * 2.4 - 1.2, az: az() * 2 - 1, giro: az() * 9000 - 4000, alza: az() * 3000 - 1500, salta: az() < .5, desliza: az() < .1, impulso: az() < .1, tajo: az() < .2, poder: az() < .05 });
    assert.deepEqual(M.limpia(e), { ...e }); cinta.push({ ...e });
  }
  const L = R.lee(g.texto()); cinta.forEach((e, i) => assert.deepEqual({ ...L.paso() }, e, 'paso ' + i));
  assert.equal(L.error, ''); assert.equal(L.queda, false);
});
test('la carrera grabada, rehecha, termina en el mismo paso y el mismo lugar', () => {
  for (const T of NIVELES) {
    const a = T === T1 ? UNA : corre(T), b = R.rehace(M, T, {}, a.prueba.j, a.prueba.n);
    assert.equal(b.error, ''); assert.equal(b.fin, a.prueba.n);
    assert.deepEqual([b.est.x, b.est.y, b.est.z, b.est.reloj, b.est.muertes], [a.est.x, a.est.y, a.est.z, a.est.reloj, a.est.muertes]);
    assert.ok(a.prueba.j.length < V.PRUEBA_MAX / 4, 'pesa ' + a.prueba.j.length);
  }
});
test('el verificador acepta la carrera del robot en cada nivel', async () => {
  for (const T of PUBLICOS) { const c = T === T1 ? UNA : corre(T); assert.equal(await verifica(c.dato, c.prueba), null, T.id); }
  for (const T of NIVELES) { const a = corre(T, 'ana', { espera: 700 }), b = R.rehace(M, T, {}, a.prueba.j, a.prueba.n); assert.deepEqual([b.error, b.fin], ['', a.prueba.n], T.id + ': mirar antes de salir no cambia nada'); }
});
test('y rechaza cada trampa', async () => {
  const { dato, prueba } = UNA, sella = p => ({ ...p, k: R.sello(p.u, p.l, p.n, p.j) });
  const mal = async (d, p, re, uid) => { const m = await verifica(d, p, uid); assert.ok(m, 'tenía que rechazar: ' + re); assert.match(m, re); };
  await mal(dato, undefined, /sin prueba/);
  await mal({ ...dato, tiempo: dato.tiempo - 1000 }, prueba, /tiempo declarado/);
  await mal({ ...dato, tiempo: R.msDe(prueba.n - 120) }, sella({ ...prueba, n: prueba.n - 120 }), /./);
  await mal(dato, prueba, /otra cuenta/, 'beto');
  await mal(dato, { ...prueba, u: 'beto' }, /sello/, 'beto');
  await mal({ ...dato, puntos: 2 }, prueba, /siempre 1/);
  await mal({ ...dato, categoria: 'club-filo-prueba' }, prueba, /no tiene esa tabla/);
  await mal(dato, { ...prueba, v: M.VERSION + 1 }, /otra versión/);
  await mal(dato, { ...prueba, o: { tranquilo: true } }, /opciones/); await mal(dato, { ...prueba, o: { inmune: true } }, /opciones/);
  await mal(dato, { ...prueba, r: dato.tiempo * .5 }, /reloj/); await mal(dato, { ...prueba, w: prueba.a * 2 }, /./);
  await mal(dato, { ...prueba, a: dato.tiempo * .5, w: dato.tiempo * .5 }, /más rápido/);
  await mal(dato, sella({ ...prueba, j: prueba.j.slice(0, prueba.j.length >> 1) }), /./); await mal(dato, sella({ ...prueba, j: prueba.j + 'AAAA' }), /./);
  await mal(dato, sella({ ...prueba, j: '' }), /no llega/); await mal(dato, sella({ ...prueba, j: '{{{{' }), /./);
});
test('sospecha: ni en línea recta, ni con un tiempo que no es de pasos', () => {
  const c = UNA.dato.categoria; assert.equal(V.sospechaFila(c, UNA.dato), null);
  assert.match(V.sospechaFila(c, { puntos: 1, tiempo: 4000 }), /línea recta/); assert.match(V.sospechaFila(c, { puntos: 1, tiempo: UNA.dato.tiempo + 1 }), /entero de pasos/);
});
test('las medallas y los nombres son los de cada trazado', () => {
  for (const T of NIVELES) {
    const n = F.nivelFilo(T.id); assert.ok(n, T.id + ': falta en filo-niveles.js'); assert.equal(n.nombre, T.nombre);
    assert.deepEqual([n.medallas.oro, n.medallas.plata, n.medallas.bronce], T.medallas.map(s => s * 1000), T.id);
    assert.equal(lee('src/juegos/ranks.js').includes(`["${T.id}", "${T.nombre}"]`), !n.enObra, T.id + ': su pestaña en ranks.js');
    assert.equal(!!F.nivelDeCategoriaFilo(F.categoriaFilo(T.id)), !n.enObra);
  }
  assert.equal(F.medallaFilo('techos1', 1), 'oro'); assert.equal(F.medallaFilo('techos1', 1e7), ''); assert.equal(F.medallaFilo('nada', 1), '');
});
test('las monedas: cada medalla una vez, y mejorar nunca paga menos', () => {
  const c = 'club-filo-techos1', m = F.nivelFilo('techos1').medallas, p = F.PAGO_FILO; let antes = 1e9;
  for (const [ms, paga] of [[m.oro, p.termina + p.bronce + p.plata + p.oro], [m.plata, p.termina + p.bronce + p.plata], [m.bronce, p.termina + p.bronce], [m.bronce + 1, p.termina]]) { assert.equal(F.monedasFilo(c, ms), paga); assert.ok(paga < antes); antes = paga; }
  assert.equal(F.monedasFilo(c, 0), 0); assert.equal(F.monedasFilo('club-snake-classic-chico', 9), 0);
  assert.equal(F.relojFilo(48350), '0:48,35'); assert.equal(F.relojFilo(61000), '1:01,00'); assert.equal(F.relojFilo(R.msDe(5802)), '0:48,35');
});
test('las tablas, las reglas y las listas del sitio lo conocen', () => {
  const reglas = lee('../firebase/database.rules.json'), re = new RegExp(/club-filo-\(\((?:\w+\|?)+\)\[1-4\]\|sinfin\)/.exec(reglas)[0]);
  assert.equal(reglas.split('|club-filo-').length - 1, 2, 'soloRanks y soloPruebas'); assert.match(reglas, /beginsWith\('club-filo-'\) \|\| newData\.val\(\) === 1/);
  for (const n of F.NIVELES_FILO.filter(x => !x.enObra)) {
    const c = F.categoriaFilo(n.id); assert.ok(C.categoriaClub('filo', c), c); assert.match(c, re); assert.equal(V.juegoDeCategoria(c), 'filo');
    assert.ok(C.resultadoClub('filo', { categoria: c, puntos: 1, tiempo: 61250, partida: 'abc' })); assert.equal(C.resultadoClub('filo', { categoria: c, puntos: 2, tiempo: 61250, partida: 'abc' }), null);
  }
  const c = 'club-filo-sinfin', m = puntos => C.resultadoClub('filo', { categoria: c, puntos, tiempo: 61250, partida: 'abc' }); assert.ok(C.categoriaClub('filo', c)); assert.match(c, re); assert.equal(V.juegoDeCategoria(c), 'filo'); assert.ok(m(812)); assert.equal(m(100000), null); assert.match(reglas, /'club-filo-sinfin' && newData\.val\(\) < 100000/);
  const L = carga('src/juegos/logros.js'), D = carga('src/juegos/discord.js'), P = carga('src/juegos/perfil-tarjeta.js'), Mo = carga('src/juegos/monedas.js');
  const o = F.nivelFilo('techos1').medallas.oro, logros = t => L.deMarca('filo', { categoria: 'club-filo-techos1', puntos: 1, tiempo: t }).join();
  assert.equal(logros(1e7), 'n1'); assert.equal(logros(o), 'n1,p,o1'); assert.equal(logros(o * .9), 'n1,p,o1,x1');
  assert.equal(L.LOGROS.filo.length, Mo.NIVEL.filo.length); assert.ok(!Mo.PAGO_CLUB.filo, 'repetir un nivel no paga');
  assert.equal(D.categoriaLegible('club-filo-techos1').modalidad, 'Nunca pares'); assert.match(D.marcaSolo('club-filo-techos1', { puntos: 1, tiempo: 48350 }), /0:48,35/);
  assert.equal(P.valorMarca('club-filo-techos1', { puntos: 1, tiempo: 48350 }), '0:48,35'); assert.equal(P.nombreCategoria('club-filo-techos1'), 'FILO · Nunca pares');
  assert.match(lee('../juegos/club/conexion.js'), /PLENO_PROPIO=[^;]*\|filo\)/); assert.match(lee('src/juegos/solo/club.js'), /PLENO=new Set\(\[[^\]]*'filo'/);
  assert.match(lee('src/juegos-main.js'), /solo\\\/\([^)]*\|filo\|/);
});
test('las ayudas: cada una nombra lo que tienes en las manos', () => {
  const { ayuda, consejo, porticoDe, viene } = carga('src/filo/marcador.js');
  /* Quien muere dos veces seguidas recibe un consejo muera donde muera y como muera. */
  for (const T of NIVELES) for (const con of ['tecla', 'mando', 'dedo']) for (const causa of ['caida', 'bala', 'culatazo', 'mastin', 'escudo', 'ronin', 'portico', 'viga', 'brazo', 'cable']) for (const p of [T.inicio, ...T.puntos]) for (const k of [0, 8, 20]) {
    const t = ayuda(consejo(T, causa, p.x, p.z - k), con, T.arma); assert.ok(t && t.length < 66, `${T.id} ${causa} ${con}: ${t}`); if (con === 'dedo') assert.doesNotMatch(t, /\bW\b|Espacio|Clic/);
  }
  /* En el tren, el consejo nombra el pórtico que golpeó: quieto en la vía llegan los tres. */
  const T3 = NIVELES.find(n => n.moviles), SALIDA = { viga: 'abajo', brazo: 'derecha', cable: 'salta' };
  const pasa = (tipo, como) => {
    const q = T3.moviles.tipos.find(t => t.tipo === tipo), e = M.crea({ ...T3, malos: [], moviles: { ...T3.moviles, cada: 900, tipos: [{ ...q, en: 0 }] } }, {});
    e.x = como === 'derecha' ? 2.4 : -1;
    for (let i = 0; i < 120 * 6; i++) {
      const c = e.moviles && e.moviles[0], l = c ? e.z - c[5] : 99; if (c && l < -3) return true;
      M.paso(e, { az: l < 24 ? -1 : 0, ax: i ? 0 : .125, desliza: como === 'abajo' && l < 9, salta: como === 'salta' && l < 6 });
      if (e.muertes) { assert.equal(porticoDe(e), tipo); return false; }
    }
    assert.fail(tipo + ' ' + como + ': no llegó');
  };
  // El duelo se enseña por el color del aro (la hoja baja demasiado rápido).
  for (const con of ['tecla', 'mando', 'dedo']) for (const h of ['duelo', 'ronin']) assert.match(ayuda(h, con), /dorado/);
  // La ayuda sigue al que viene: apenas pasa el brazo, manda el cable.
  const caja = (z, tipo) => [-4, .7, z - .5, 4, 3, z, tipo], est = { y: 0, z: 0, moviles: [caja(-20, 'brazo'), caja(-40, 'cable'), caja(-90, 'viga')] };
  assert.equal(viene(est), 'brazo'); est.z = -21; assert.equal(viene(est), 'cable'); est.z = -41; assert.equal(viene(est), '');
  for (const tipo in SALIDA) for (const como of ['abajo', 'derecha', 'salta']) assert.equal(pasa(tipo, como), SALIDA[tipo] === como, tipo + ' con ' + como);
  assert.equal(consejo(T1, 'caida', 0, -112), 'pantalla', 'el vacío de la pantalla gigante'); assert.ok(ayuda('calma', 'dedo'));
  for (const con of ['tecla', 'mando', 'dedo']) assert.ok(ayuda('poder', con));
  for (const T of NIVELES) for (const g of (T.guia || []).filter(g => !g.leccion)) for (const con of ['tecla', 'mando', 'dedo']) { const t = ayuda(g.haz, con, T.arma); assert.ok(t && t.length < 62, `${T.id} ${g.haz} ${con}: ${t}`); if (con === 'dedo') assert.doesNotMatch(t, /\bW\b|Espacio|Clic/); }
});
test('los tres primeros niveles son lecciones: espada, martillo y pistola', () => {
  const L = carga('src/filo/leccion.js'), CON = ['katana', 'martillo', 'pistola'];
  assert.deepEqual(NIVELES.slice(0, 3).map(T => T.arma || 'katana'), CON); assert.deepEqual(NIVELES.map(T => T.id), F.NIVELES_FILO.filter(n => !n.infinito).map(n => n.id));
  NIVELES.forEach((T, k) => {
    const l = (T.guia || []).filter(g => g.leccion); if (k > 2) return assert.equal(l.length, 0, T.id);
    assert.ok(l.length >= 8 && T.enseña, T.id); assert.equal(new Set(l.map(g => g.leccion)).size, l.length, 'títulos repetidos');
    assert.ok(T.puntos.some(p => p.carga), 'el poder llega cargado a su lección');
    for (const g of l) {
      assert.ok(L.seMarca(g.haz), `${T.id} ${g.haz}: nada marca la lección`);
      for (const con of ['tecla', 'mando', 'dedo']) { const t = L.texto(T, g.haz, con); assert.ok(t && t.length < 90, `${T.id} ${g.haz} ${con}: ${t}`); if (con === 'dedo') assert.doesNotMatch(t, /\b[WR](?![\wÀ-ÿ])|Espacio|Clic/, g.haz); }
    }
  });
});
test('la R recarga, Retroceso empieza de nuevo y la grabación guarda la recarga', () => {
  const src = lee('src/filo/control.js'); assert.match(src, /KeyR[^\n]*recarga/); assert.match(src, /Backspace[^\n]*reinicia/);
  const T = NIVELES.find(n => n.arma === 'pistola'), e = M.crea(T, {}), g = R.graba(), haz = i => ({ az: i ? 0 : -1, tajo: i === 2, recarga: i > 40 && i < 50 }); let con = 0;
  for (let i = 0; i < 200; i++) { const en = g.paso(haz(i)); M.paso(e, en); if (e.ev.some(v => v[0] === 'recarga')) con++; }
  assert.equal(con, 1, 'una recarga por apretón'); assert.equal(e.cargador, 6);
});
test('un aviso vuelve a salir aunque su animación ya haya terminado', () => {
  const { lanza, cuenta, ayuda } = carga('src/filo/marcador.js'); let veces = 0, vivas = [{ cancel() {}, play() { veces++; } }];
  const el = { getAnimations: () => vivas };
  lanza(el); vivas = []; lanza(el);   // el navegador deja de entregar las terminadas
  // Cadena: solo cuenta a quien se llegó volando desde el anterior, y se corta con el tiempo.
  const c = cuenta(), va = (t, volo) => { if (volo) c.vuela(); return c.corta(t); };
  assert.deepEqual([va(1), va(2, 1), va(3, 1), va(4), va(5, 1), va(9, 1)], ['', 'Cadena ×2', 'Cadena ×3', '×4', 'Cadena ×5', '']);
  c.borra(); assert.equal(va(9.5, 1), '');
  for (const con of ['tecla', 'mando', 'dedo']) for (const h of ['rompe', 'remata']) assert.ok(ayuda(h, con).length > 20 && ayuda(h, con).length < 62, h + con);
  assert.equal(veces, 2); assert.doesNotThrow(() => lanza({}));
});
/* El día que se publique, este test es el que hay que borrar. */
test('está escondido: solo lo ven los beta testers', () => {
  assert.ok(E.enPrueba('filo')); assert.ok(!E.enPrueba('snaketd'));
  const J2 = carga('src/juegos/motor.js').JUEGOS, ve = beta => S.entradasSalon(J2, Object.keys(J2), { beta }).solos.some(s => s.id === 'filo');
  assert.equal(ve(false), false); assert.equal(ve(true), true); assert.equal(S.rutaLibre('filo'), false, 'el invitado no lo abre');
  assert.match(lee('src/juegos/ranks.js'), /\bEN_PRUEBA\b/, 'fuera de la clasificación');
  const main = lee('src/juegos-main.js'); assert.match(main, /filter\(n => !enPrueba\(n\.id\) \|\| state\.beta === true\)/); assert.match(main, /anunciar && !enPrueba/); assert.match(main, /if \(enPrueba\(juego\)\) \{ const p = pruebaCerrada\(\)/);
});
