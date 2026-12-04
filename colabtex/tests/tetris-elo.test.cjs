/* La Batalla ELO de Tetris Club (juegos/club/tetris/vs.js, versión 5; la 4
   queda congelada y se sigue verificando):
   el emparejamiento no cambia al recargar, el ELO se mueve como se dice,
   la destreza de los bots sube con su ELO, y el verificador acepta una
   partida de verdad (y un abandono) y rechaza las tocadas. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild');
const carga=entry=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const VT=carga('src/juegos/solo/verifica/tetris.js');
const CD=carga('src/juegos/solo/club-datos.js');
const TM=require('../../juegos/club/tetris/motor.js');
const TV=require('../../juegos/club/tetris/vs.js');

test('elo: el emparejamiento es siempre el mismo para la misma cuenta, partida y ELO', () => {
  const a = TV.emparejamiento('cuenta-1', 7, 1234), b = TV.emparejamiento('cuenta-1', 7, 1234);
  assert.deepEqual(a, b);
  assert.equal(a.sal, TV.salElo('cuenta-1', 7));
  assert.notEqual(TV.salElo('cuenta-1', 8), a.sal);
  assert.notEqual(TV.salElo('cuenta-2', 7), a.sal);
  for (let j = 0; j < 40; j++) {
    const e = TV.emparejamiento('x', j, 1500);
    assert.equal(e.bots.length, 3);
    assert.equal(new Set(e.bots.map(x => x.persona)).size, 3, 'tres personalidades distintas');
    assert.equal(new Set(e.bots.map(x => x.nombre)).size, 3, 'tres nombres distintos');
    const d = e.bots.map(x => x.elo - 1500).sort((p, q) => p - q);
    assert.ok(d[0] >= -200 && d[0] <= -40 && d[2] >= 40 && d[2] <= 200, 'uno más débil y uno más fuerte');
    assert.ok(e.delta[0] > e.delta[1] && e.delta[1] > e.delta[2] && e.delta[2] > e.delta[3], 'mejor puesto, más ELO');
    assert.ok(e.delta[0] > 0 && e.delta[3] < 0);
  }
});

test('elo: K baja con las partidas y nadie sale de 100–4000', () => {
  assert.equal(TV.kElo(0), 80); assert.equal(TV.kElo(5), 56); assert.equal(TV.kElo(15), 40);
  for (let d = -800; d <= 800; d += 37) {
    const s = TV.esperado(d) + TV.esperado(-d);
    assert.ok(s >= 999 && s <= 1001, 'lo esperado de los dos suma 1');
  }
  assert.equal(TV.esperado(0), 500);
  assert.ok(TV.esperado(400) < 100 && TV.esperado(-400) > 900);
  assert.equal(TV.nuevoElo(120, 0, 0, 3000), 100);
  assert.equal(TV.nuevoElo(3990, 0, 6, 0), 4000);
  /* Entre bots iguales: ±K/2 para el 1.º y el 4.º, ±K/6 para el 2.º y el 3.º. */
  assert.equal(TV.nuevoElo(1000, 20, 6, 1500), 1020);
  assert.equal(TV.nuevoElo(1000, 20, 0, 1500), 980);
});

test('elo: la destreza de los bots sube con su ELO', () => {
  let antes = null;
  for (let e = 300; e <= 2800; e += 50) {
    const p = TV.perfilElo(e);
    if (antes) {
      assert.ok(p.piensa[0] <= antes.piensa[0] && p.cada[1] <= antes.cada[1], `piensa menos en ${e}`);
      assert.ok(p.duda <= antes.duda && p.desvio <= antes.desvio && p.mira >= antes.mira, `se equivoca menos en ${e}`);
    }
    antes = p;
  }
  /* v5: la escalera es más larga. El Fácil de antes está en 1000, el Medio
     en 2100 y el Difícil en 2600; en la v4 el Medio estaba en 1200. */
  assert.deepEqual(TV.perfilElo(2100).piensa, [42, 72], '2100 es el Medio de antes');
  assert.deepEqual(TV.perfilEloV4(1200).piensa, [42, 72], 'la v4 no cambia');
  assert.equal(TV.perfilElo(1200).guarda, false);
  assert.equal(TV.perfilElo(1300).guarda, true);
  assert.equal(TV.perfilEloV4(900).guarda, false);
  assert.equal(TV.perfilEloV4(1000).guarda, true);
  /* Abajo apilan peor (pila < 0) y atacan menos coordinados (foco > 1000). */
  assert.ok(TV.perfilElo(1000).pila < 0 && TV.perfilElo(1000).foco > 1000);
  assert.equal(TV.perfilElo(3400).pila, 0); assert.equal(TV.perfilElo(3400).foco, 1000);
  assert.equal(TV.perfilEloV4(1000).pila, undefined);
  /* Nadie reacciona en menos de 200 ms (20 pasos de 10 ms). */
  for (let e = 100; e <= 4000; e += 100) assert.ok(TV.perfilElo(e).piensa[0] >= 20, `piensa ≥ 200 ms en ${e}`);
});

test('elo: los bots de la v5 llegan hasta 3800 y los de la v4 hasta 2800', () => {
  const v5 = TV.emparejamiento('alto', 3, 3900), v4 = TV.emparejamiento('alto', 3, 3900, 4);
  assert.equal(v5.ver, 5); assert.equal(v4.ver, 4);
  assert.ok(Math.max(...v5.bots.map(b => b.elo)) <= 3800 && Math.max(...v5.bots.map(b => b.elo)) > 2800);
  assert.ok(Math.max(...v4.bots.map(b => b.elo)) <= 2800);
});

test('elo: las partidas de la v4 se siguen rehaciendo igual y el verificador las acepta', async () => {
  const fx = require('./fixtures/tetris-elo-v4.json');
  for (const { prueba, espera } of fx) {
    assert.equal(prueba.v, 4);
    const r = TV.rehace(prueba);
    assert.ok(!r.error, r.error);
    assert.equal(r.lugar, espera.lugar); assert.equal(r.nuevo, espera.nuevo); assert.equal(r.pasos, espera.pasos);
    const dato = { categoria: 'club-tetris-elo', puntos: espera.nuevo, tiempo: prueba.j + 1, partida: 'fx' };
    assert.equal(await VT.verifica(dato, prueba, { uid: prueba.u }), null);
    /* La misma prueba leída como v5 no da lo mismo: otros bots. */
    const r5 = TV.rehace({ ...prueba, v: 5 });
    assert.ok(r5.error || r5.pasos !== espera.pasos || r5.nuevo !== espera.nuevo);
  }
});

test('elo: la furia empieza al minuto y sube hasta el triple', () => {
  assert.equal(TV.furia(0), 100); assert.equal(TV.furia(59999), 100);
  assert.equal(TV.furia(60000), 120); assert.equal(TV.furia(80000), 140);
  assert.equal(TV.furia(3600000), 300);
});

/* Una persona torpe: suelta la pieza cada tanto, moviéndola un poco, con
   pulsaciones de duración e intervalo variables (como el registro de
   game.js). */
function juega(cuenta, j, elo) {
  const g = TV.grabadora({ cuenta, elo: { j, elo } });
  const reg = TM.registroTeclas(0), r = TM.rng(j * 31 + 7);
  let prox = 40, fin = null, t = 0, n = 0;
  while (!fin && g.m.k < 120000) {
    if (g.m.k >= prox) {
      const a = ['izq', 'der', 'gira', 'caer'][n++ % 4];
      t = g.m.k * 10;
      reg.baja('k' + a, t, ''); reg.sube('k' + a, t + 40 + Math.floor(r() * 80));
      g.pide(a);
      prox = g.m.k + 12 + Math.floor(r() * 60);
    }
    fin = g.paso(false);
  }
  return { g, fin, k: reg.texto() };
}

test('elo: una batalla se rehace igual y el verificador la acepta', async () => {
  const { g, fin, k } = juega('cuenta-ver', 3, 1100);
  const res = g.resultado(fin.gano);
  const prueba = JSON.parse(JSON.stringify(g.prueba({ w: g.m.k * 10, k })));
  assert.equal(prueba.v, 5); assert.equal(prueba.m, 'elo'); assert.equal(prueba.j, 3); assert.equal(prueba.r, 1100);
  const r = TV.rehace(prueba);
  assert.ok(!r.error, r.error);
  assert.equal(r.lugar, res.lugar); assert.equal(r.nuevo, res.nuevo);
  const dato = { categoria: 'club-tetris-elo', puntos: res.nuevo, tiempo: 4, partida: 'p1' };
  assert.equal(await VT.verifica(dato, prueba, { uid: 'cuenta-ver' }), null);
  assert.match(await VT.verifica({ ...dato, puntos: res.nuevo + 5 }, prueba, { uid: 'cuenta-ver' }), /ELO de la partida/);
  assert.match(await VT.verifica({ ...dato, tiempo: 9 }, prueba, { uid: 'cuenta-ver' }), /número de partidas/);
  assert.match(await VT.verifica(dato, prueba, { uid: 'otra' }), /otra cuenta/);
  assert.match(await VT.verifica(dato, { ...prueba, a: prueba.a ^ 1 }, { uid: 'cuenta-ver' }), /semilla/);
  assert.match(await VT.verifica(dato, { ...prueba, r: 1500 }, { uid: 'cuenta-ver' }), /semilla|ELO|no se puede|termina|sigue/);
  /* La fila de la nube va justo detrás: el ELO de antes tiene que ser el suyo. */
  assert.equal(await VT.verifica(dato, prueba, { uid: 'cuenta-ver', filaEn: async () => ({ puntos: 1100, tiempo: 3 }) }), null);
  assert.match(await VT.verifica(dato, prueba, { uid: 'cuenta-ver', filaEn: async () => ({ puntos: 1300, tiempo: 3 }) }), /ELO que tienes guardado/);
  assert.match(await VT.verifica(dato, { ...prueba, u: 'invitado' }, { uid: 'invitado' }), /necesita una cuenta/);
});

test('elo: un abandono es el 4.º puesto y no se puede inflar', async () => {
  const ab = TV.pruebaAbandono('cuenta-ab', 12, 1400);
  assert.equal(ab.nuevo, TV.emparejamiento('cuenta-ab', 12, 1400).nuevos[3]);
  assert.ok(ab.delta < 0);
  const dato = { categoria: 'club-tetris-elo', puntos: ab.nuevo, tiempo: 13, partida: 'p2' };
  assert.equal(await VT.verifica(dato, ab.prueba, { uid: 'cuenta-ab' }), null);
  assert.match(await VT.verifica({ ...dato, puntos: 1450 }, ab.prueba, { uid: 'cuenta-ab' }), /ELO de la partida/);
});

test('elo: la fila es la última, no la mejor; y la tabla la acepta', () => {
  const a = { categoria: 'club-tetris-elo', puntos: 980, tiempo: 6 }, b = { categoria: 'club-tetris-elo', puntos: 1040, tiempo: 5 };
  assert.equal(CD.mejorClub(a, b), true, 'más partidas manda aunque el ELO baje');
  assert.equal(CD.mejorClub(b, a), false);
  assert.equal(CD.categoriaClub('tetris', 'club-tetris-elo'), true);
  assert.ok(CD.resultadoClub('tetris', { categoria: 'club-tetris-elo', puntos: 1000, tiempo: 1, partida: 'abc' }));
  assert.equal(CD.resultadoClub('tetris', { categoria: 'club-tetris-elo', puntos: 5000, tiempo: 1, partida: 'abc' }), null);
  assert.equal(VT.sospecha('club-tetris-elo', { puntos: 1080, tiempo: 1 }), null);
  assert.match(VT.sospecha('club-tetris-elo', { puntos: 2000, tiempo: 3 }) || '', /tan rápido/);
});

test('elo: las reglas dejan bajar el ELO, pero de a poco y partida tras partida', () => {
  const reglas = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../../firebase/database.rules.json'), 'utf8'));
  const v = reglas.rules.soloRanks.$categoria.$uid['.validate'];
  assert.match(v, /club-tetris-\(maraton\|sprint\|ultra\|elo\|/);
  assert.match(v, /\$categoria === 'club-tetris-elo' \?/);
  assert.match(reglas.rules.soloRanks.$categoria.$uid.puntos['.validate'], /club-tetris-elo' \|\| \(newData.val\(\) >= 100 && newData.val\(\) <= 4000\)/);
  assert.match(JSON.stringify(reglas.rules.podios), /club-tetris-elo/);
});
