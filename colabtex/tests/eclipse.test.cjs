const { test } = require('node:test');
const assert = require('node:assert/strict');
const mod = { exports: {} };
new Function(
  'module',
  'exports',
  require('esbuild').buildSync({
    entryPoints: ['src/juegos/solo/verifica/eclipse.js'],
    bundle: true,
    format: 'cjs',
    write: false,
  }).outputFiles[0].text,
)(mod, mod.exports);
const motor = import('../../juegos/club/eclipse/motor.mjs');
async function juega(h, m, v = 13) {
  const { grabadora } = await import('../../juegos/club/eclipse/repeticion.mjs');
  const { maxApunte } = await import('../../juegos/club/eclipse/punteria.mjs');
  const registro = grabadora();
  const { crear, paso, categoria } = await motor;
  const p = { h, m, v, u: 'jugador', s: 908 + h, a: '' };
  const j = crear(h, m, p.s, p.u, v);
  let especial = false;
  while (!j.fin && j.t < 30000) {
    const n = j.opciones
      ? 0
      : j.t > 900
        ? 0
        : (v >= 2 && j.t % 120 === 0 ? 64 : 0) |
          (j.t % 480 === 0 ? 32 : 0) |
          (1 + (Math.floor(j.t / 15) % 16));
    const mira = v >= 13 ? 1 + ((j.t * 23) % maxApunte) : 0;
    const t = j.t;
    paso(j, n, mira);
    if (v >= 5) registro.agregar(n, t !== j.t && j.disparo === j.t ? mira : 0);
    else p.a += String.fromCharCode(65 + n);
    if (j.carga === 0) especial = true;
  }
  if (v >= 5) p.a = registro.terminar();
  assert.ok(especial && j.bajas > 0);
  return [p, { categoria: categoria(m), puntos: j.bajas, tiempo: Math.round((j.t * 1000) / 30) }];
}
test('HordaBonk: ocho héroes y tres mapas reproducen la partida con la misma marca', async () => {
  for (let i = 0; i < 8; i++) {
    const [p, d] = await juega(i, i % 3);
    assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
  }
});
test('HordaBonk: rechaza otro dueño, otra tabla, bajas inventadas y entradas truncadas', async () => {
  const [p, d] = await juega(4, 2);
  for (const [fila, prueba, uid] of [
    [d, p, 'otra'],
    [{ ...d, categoria: 'club-eclipse-luna' }, p, p.u],
    [{ ...d, puntos: d.puntos + 1 }, p, p.u],
    [d, { ...p, a: p.a.slice(0, -1) }, p.u],
  ])
    assert.ok(await mod.exports.verifica(fila, prueba, { uid }));
});
test('Curie: el radio acumula dosis y la fisión escalona los cristales', async () => {
  const { crear, paso } = await motor;
  const j = crear(4, 0, 8, 'curie');
  paso(j, 32);
  const minas = j.zonas.filter((z) => z.tipo === 'fision');
  assert.equal(new Set(minas.map((z) => z.fin)).size, 16);
  for (let i = 0; i < 16; i++) paso(j, 0);
  const z = j.zonas.find((z) => z.tipo === 'radio');
  assert.ok(z);
  const rival = { ...j.enemigos[0], tipo: 3, x: z.x, y: z.y, v: 0, hp: 9999, veneno: 0 };
  j.enemigos.push(rival);
  for (let i = 0; i < 40; i++) paso(j, 0);
  assert.ok(rival.dosis > 1);
});

test('Renacer requiere las dos mejoras y solo evita una derrota', async () => {
  const { crear, paso } = await motor;
  const j = crear(0, 1, 35, 'prueba');
  j.mod[4] = 2;
  j.mod[9] = 2;
  j.vida = 0;
  paso(j, 0);
  assert.equal(j.fin, false);
  assert.equal(j.vida, 45);
  j.vida = 0;
  paso(j, 0);
  assert.equal(j.fin, true);
});
const botin = import('../../juegos/club/eclipse/botin.mjs');
test('Admite repeticiones antiguas y rechaza direcciones inventadas', async () => {
  const [p, d] = await juega(3, 1, 1);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
  for (const [v, n] of [
    [1, 64],
    [2, 81],
    [2, 113],
  ]) {
    assert.equal(
      await mod.exports.verifica(d, { ...p, v, a: String.fromCharCode(65 + n) + p.a }),
      'Entrada inválida',
    );
  }
});
test('La medalla no termina la partida. Rodar esquiva un corte y se recarga', async () => {
  const { crear, paso, turnoFinal } = await motor;
  for (const n of [0, 65]) {
    const j = crear(0, 0, 123, 'x');
    j.t = turnoFinal - 1;
    j.zonas = [{ tipo: 'corte', x: 0, y: 0, a: 0, fin: turnoFinal, inicio: j.t - 33 }];
    paso(j, n);
    assert.ok(!j.fin);
    assert.equal(j.vida === j.max, n === 65);
    paso(j, n);
    if (n === 65) {
      assert.ok(j.x > 15);
      assert.equal(j.recarga, 51);
    }
    assert.ok(j.t > turnoFinal);
  }
});
test('El cofre cobra una sola vez y al regresar no regala otra tirada', async () => {
  const { crear, paso } = await motor;
  const { ofrece, precio, rareza } = await botin;
  const j = crear(1, 2, 925, 'yo');
  const p = { tipo: 'arca', clave: 'a' };
  j.oro = precio(j, p.tipo);
  ofrece(j, p);
  const copia = j.opciones;
  assert.ok(rareza(copia[0]) >= 1);
  paso(j, 3);
  assert.equal(j.dados, 1);
  assert.ok(!copia.some((id) => j.opciones.includes(id)));
  const cartas = j.opciones;
  paso(j, 4);
  assert.ok(j.oro > 0);
  ofrece(j, p);
  assert.deepEqual(j.opciones, cartas);
  paso(j, 0);
  assert.equal(j.oro, 0);
  assert.deepEqual(j.equipo, [cartas[0]]);
  assert.equal(j.compras, 1);
  const jefe = { tipo: 'jefe' };
  ofrece(j, jefe);
  assert.ok(rareza(j.opciones[0]) >= 3);
});
test('Los 55 conjuntos tienen claves propias y las Espuelas mejoran la voltereta', async () => {
  const { crear, paso } = await motor;
  const { equipar, reliquias, familias } = await botin;
  assert.equal(new Set(reliquias.map((r) => r[2])).size, 165);
  assert.equal(reliquias.length, familias.length * 3);
  const j = crear(0, 0, 81, 'yo');
  equipar(j, 18);
  equipar(j, 19);
  paso(j, 65);
  assert.equal(j.escudo, 4);
  assert.equal(j.piezas[6], 2);
  assert.ok(j.zonas.some((z) => z.tipo === 'llamas'));
});
test('Defender una forja entrega un arma y dos requisitos activan su evolución', async () => {
  const { crear, paso } = await motor;
  const { explorar } = await botin;
  const { armas, evolucion } = await import('../../juegos/club/eclipse/arsenal.mjs');
  const j = crear(4, 1, 28, 'yo');
  const p = j.lugares.find((p) => p.tipo === 'forja');
  j.x = p.x;
  j.y = p.y;
  for (let t = 0; t < 90; t++) explorar(j, () => {});
  assert.equal(j.forja, p);
  const id = j.opciones[0];
  paso(j, 0);
  assert.equal(j.armas[id], 1);
  j.armas[id] = 3;
  assert.equal(evolucion(j, id), false);
  j.mod[armas[id][5]] = 2;
  assert.ok(evolucion(j, id));
});
test('Las puertas permiten rechazar, invocar uno o combatir a dos guardianes', async () => {
  const { crear, paso } = await motor;
  for (const opcion of [0, 1, 2]) {
    const j = crear(0, 0, 13, 'yo');
    j.lugares.unshift({ tipo: 'desafio', x: 0, y: 0 });
    paso(j, 0);
    assert.ok(j.reto);
    paso(j, opcion);
    paso(j, 0);
    assert.equal(j.enemigos.filter((e) => e.tipo === 3).length, (opcion + 1) % 3);
  }
});
const geografia = import('../../juegos/club/eclipse/mundo.mjs');
test('Los tres archipiélagos tienen puentes y todas las celdas transitables llevan al centro', async () => {
  const { navegar, isla, baldosa, mover, volador } = await geografia;
  const { crear, paso } = await motor;
  for (let m = 0; m < 3; m++) {
    const j = crear(0, m, 4, 'rutas');
    navegar(j);
    const { suelo } = isla(m);
    assert.ok(suelo.includes(2));
    assert.ok(suelo.every((s, i) => !!s === !!j.rutas[i]));
    paso(j, 0);
    for (const p of [...j.lugares, ...j.hitos]) assert.ok(baldosa(p.x, p.y, m));
    for (let i = 0; i < 60; i++) {
      const p = { x: j.x, y: j.y };
      mover(j, p, { x: Math.sin(i * 2.4) * 1000, y: Math.cos(i * 2.4) * 1000 });
      assert.ok(baldosa(p.x, p.y, m));
    }
    assert.ok(!volador(m, 0));
  }
});
test('Zorros y héroes no cruzan el río, las linternas vuelan y el puente sí permite el paso', async () => {
  const { crear } = await motor;
  const { mover, baldosa, volador } = await geografia;
  const j = crear(0, 0, 4, 'río');
  for (const p of [j, { x: 0, y: 0, vuela: volador(0, 0) }]) {
    mover(j, p, { x: 0, y: 300 });
    assert.ok(p.y < 130 && baldosa(p.x, p.y, 0));
  }
  const farol = { x: 0, y: 0, vuela: volador(0, 1) };
  mover(j, farol, { x: 0, y: 300 });
  assert.ok(farol.y > 290);
  const puente = { x: -160, y: 10 };
  mover(j, puente, { x: -160, y: 190 });
  assert.ok(puente.y > 185);
});
test('Campana, loto y cráter activan mecánicas diferentes y tienen recarga', async () => {
  const { crear, paso } = await motor;
  for (let m = 0; m < 3; m++) {
    const j = crear(1, m, 7, 'isla');
    paso(j, 0);
    const p = j.hitos[0];
    j.x = p.x;
    j.y = p.y;
    j.vida = 20;
    paso(j, m === 1 ? 0 : 64);
    assert.ok(p.listo > j.t);
    if (m === 0) assert.ok(j.efectos.some((e) => e.tipo === 'musica'));
    if (m === 1) assert.ok(j.vida === 45 && j.zonas.some((z) => z.tipo === 'raices'));
    if (m === 2) assert.equal(j.escudo, 25);
  }
});
test('Los cofres graban sellos distintos y la suerte aumenta las legendarias', async () => {
  const { crear, paso } = await motor;
  const { ofrece, reliquias, rareza } = await botin;
  assert.equal(reliquias.slice(0, 159).filter((_, i) => rareza(i) === 4).length, 28);
  for (const suerte of [0, 5]) {
    const j = crear(0, 0, 56, 'sellos');
    j.mod[13] = suerte;
    j.suerte = () => 0.06;
    for (let i = 0; i < 8; i++) {
      const p = { tipo: 'regalo' };
      ofrece(j, p);
      assert.equal(rareza(j.opciones[0]), suerte ? 4 : 3);
      assert.equal(new Set(p.sellos).size, 3);
      paso(j, 0);
    }
    assert.equal(new Set(j.sellos).size, 8);
  }
});
test('Las 156 runas se distinguen, se reemplazan en orden y conceden oro al descartarlas', async () => {
  const { crear, paso } = await motor;
  const { totalRunas, runa, ofrecerRunas } = await import('../../juegos/club/eclipse/runas.mjs');
  assert.equal(new Set(Array.from({ length: totalRunas }, (_, i) => runa(i)[0])).size, 156);
  const j = crear(3, 2, 926, 'ciclo');
  for (let i = 0; i < 5; i++) {
    ofrecerRunas(j);
    assert.ok(!j.runas.some((p) => j.opciones.includes(p.id)));
    paso(j, 0);
  }
  assert.equal(j.runas.length, 4);
  const antes = j.runas.slice();
  ofrecerRunas(j);
  paso(j, 3);
  assert.deepEqual(j.runas, antes);
  assert.equal(j.oro, 12);
  j.t = 17999;
  j.vida = 5;
  j.proximaRuna = 18900;
  paso(j, 0);
  assert.ok(j.vida > 5 && j.t === 18000 && !j.fin);
  assert.ok(j.lugares.some((p) => p.tipo === 'jefe'));
});
test('El mapa guía a los 48 hitos sin atravesar ríos o lava', async () => {
  const { crear, paso } = await motor;
  const { trazar, baldosa } = await geografia;
  for (let m = 0; m < 3; m++) {
    const j = crear(0, m, 9, 'viaje');
    paso(j, 0);
    assert.equal(j.hitos.length, 16);
    for (const hito of j.hitos) {
      const ruta = trazar(m, hito).ruta(j);
      assert.ok(ruta.length > 0 && ruta.every((p) => baldosa(p.x, p.y, m)));
      const v = ruta.at(-1);
      assert.ok(Math.hypot(v.x - hito.x, v.y - hito.y) < 7);
    }
  }
});
test('Fuego cruzado y Multitiro crean fuentes de disparo independientes', async () => {
  const { crear, paso } = await motor;
  const j = crear(3, 0, 4, 'arsenal');
  // La primera tanda entra fuera de cámara. Sitúa un blanco en alcance.
  paso(j, 0);
  Object.assign(j.enemigos[0], { x: 80, y: 0, hp: 999 });
  j.ataque = 0;
  j.mod[14] = j.mod[15] = 2;
  paso(j, 0, 1);
  assert.equal(j.tiros.filter((p) => p.tipo === 'chispa').length, 2);
  j.t = 23;
  paso(j, 0);
  assert.equal(j.tiros.filter((p) => p.tipo === 'laser').length, 6);
});
test('Los enemigos de apoyo aceleran, curan o invocan según su isla', async () => {
  const { especialista } = await import('../../juegos/club/eclipse/bestiario.mjs');
  for (let m = 0; m < 3; m++) {
    const aliado = { hp: 50, max: 100, tipo: 0 },
      e = { id: 1, especie: 7 };
    let nacidos = 0;
    especialista({ t: 91, m, enemigos: [aliado, e] }, e, {
      angulo: () => 0,
      distancia: () => 10,
      aparece: () => nacidos++,
      fx: () => {},
    });
    assert.equal(aliado.prisa, m === 0 ? 141 : undefined);
    assert.equal(aliado.hp, m === 1 ? 58 : 50);
    assert.equal(nacidos, m === 2 ? 1 : 0);
  }
});
test('Las cinco rarezas son universales. Los ocho héroes pueden equiparse las 165 reliquias', async () => {
  const { crear, paso } = await motor;
  const { ofrece, equipar, rareza, reliquias } = await botin;
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((k) => reliquias.filter((_, id) => rareza(id) === k).length),
    [53, 30, 27, 26, 29],
  );
  assert.equal(new Set(reliquias.map((x) => x[0])).size, 165);
  for (let h = 0; h < 8; h++) {
    const j = crear(h, h % 3, 9, 'universal');
    const halladas = new Set();
    for (let i = 0; i < 5000; i++) {
      ofrece(j, { tipo: 'cofre' });
      for (const id of j.opciones) halladas.add(id);
    }
    assert.equal(halladas.size, 159);
  }
  for (let id = 0; id < 165; id++) {
    const j = crear(id % 8, id % 3, 19, 'pasiva');
    equipar(j, id);
    paso(j, 33);
    assert.ok(j.efectosDe[reliquias[id][2]] && Number.isFinite(j.x + j.vida + j.carga));
  }
});
test('Excalibur perfora y el casco de Leónidas aporta vida a cambio de velocidad', async () => {
  const { crear, paso } = await motor;
  const { equipar } = await botin;
  const j = crear(0, 0, 9, 'espada'),
    base = crear(0, 0, 9, 'espada');
  for (const partida of [j, base]) {
    paso(partida, 0);
    Object.assign(partida.enemigos[0], { x: 80, y: 0, hp: 999 });
    partida.ataque = 0;
  }
  equipar(j, 53);
  equipar(j, 58);
  j.turnos = 2;
  paso(j, 1, 1);
  paso(base, 1, 1);
  assert.ok(j.tiros.some((p) => p.tipo === 'excalibur' && p.lim >= 99));
  assert.equal(j.max, base.max + 65);
  assert.ok(j.x < base.x);
});
test('Cada isla tiene 50 rivales, dos minijefes y un guardián con ataques diferenciados', async () => {
  const { crear, paso } = await motor;
  const { especies, tacticas } = await import('../../juegos/club/eclipse/bestiario.mjs');
  const { guion, legiones } = await import('../../juegos/club/eclipse/legiones.mjs');
  assert.equal(new Set(especies.flat()).size, 159);
  for (let m = 0; m < 3; m++) {
    assert.equal(especies[m].length, 53);
    assert.equal(tacticas[m].length, 53);
    for (const [id, f] of legiones[m].entries()) {
      const j = crear(1, m, 1, 'prueba');
      j.t = 1 + f[2];
      const e = { id: 1, especie: id + 10, x: 10, y: 10, hp: 3, max: 10 };
      j.enemigos = [e];
      const nada = () => {};
      guion(j, e, {
        tiro: nada,
        zona: nada,
        fx: nada,
        aparece: nada,
        mover: nada,
        punto: (a) => a,
        angulo: () => 0,
        distancia: () => 100,
      });
    }
    for (const [inicio, id] of [
      [299, 32],
      [1199, 33],
      [659, 3],
    ]) {
      const j = crear(1, m, 1, 'guarda');
      j.t = inicio;
      paso(j, 0);
      assert.ok(j.enemigos.some((e) => e.especie === id && e.mini === (id !== 3)));
    }
  }
});
test('Las evasiones y los poderes dejan ventanas vulnerables aun con recarga máxima', async () => {
  const { crear, paso } = await motor;
  const { equipar } = await botin;
  for (const h of [0, 3]) {
    for (const clase of ['poder', 'evasión']) {
      const j = crear(h, 0, 447, 'latido');
      if (clase === 'evasión') {
        equipar(j, 30, 11);
        for (const i of [31, 63, 107]) equipar(j, i);
      } else {
        for (const i of [35, 48, 49, 50]) equipar(j, i);
        j.mod[7] = 5;
      }
      let expuesto = 0;
      for (let i = 0; i < 1200; i++) {
        j.vida = j.max;
        j.enemigos = [];
        j.tiros = [];
        j.zonas = [];
        j.lugares = [];
        paso(j, j.opciones ? 0 : clase === 'poder' ? 32 : 64);
        if (j.inv <= 0) expuesto++;
      }
      assert.ok(expuesto >= 60, clase + ' ' + h + ' ' + expuesto);
    }
  }
});
test('Las forjas priorizan un arma equipada y el as de corazones se suma a la rueda', async () => {
  const { conquista } = await import('../../juegos/club/eclipse/arsenal.mjs');
  const { crear, paso } = await motor;
  const { equipar, ofrece } = await botin;
  const j = crear(1, 0, 54, 'prueba');
  j.armas[4] = 2;
  conquista(j, {});
  assert.equal(j.opciones[0], 4);
  paso(j, 0);
  for (const id of [0, 1, 2, 3, 4, 5, 30, 154]) equipar(j, id);
  j.vida = 1;
  ofrece(j, { tipo: 'regalo' });
  paso(j, 3);
  assert.equal(j.vida, 63);
});

test('La forja admite movimiento, conserva el avance y emite solo tres pulsos sin congelar jefes', async () => {
  const { crear } = await motor;
  const { explorar, radioForja } = await botin;
  const j = crear(2, 0, 177, 'forja');
  const p = j.lugares.find((p) => p.tipo === 'forja');
  j.lugares = [p];
  j.y = p.y;
  j.x = p.x + radioForja;
  const normal = { x: p.x, y: p.y, tipo: 0 };
  const mini = { ...normal, mini: true };
  const jefe = { ...normal, tipo: 3 };
  const lejos = { ...normal, y: p.y + 110 };
  j.enemigos = [normal, mini, jefe, lejos];
  j.tiros = [
    { ...normal, tipo: 'mal' },
    { ...normal, tipo: 'luna' },
    { ...lejos, tipo: 'mal' },
  ];
  const pulsos = [];
  function avanzar() {
    j.t++;
    explorar(j, (tipo) => {
      if (tipo === 'helada') pulsos.push(p.progreso);
    });
  }
  avanzar();
  assert.ok(normal.hielo > j.t);
  assert.ok(!mini.hielo && !jefe.hielo && !lejos.hielo);
  assert.deepEqual(
    j.tiros.map((q) => q.tipo),
    ['luna', 'mal'],
  );
  j.x++;
  avanzar();
  assert.equal(p.progreso, 1);
  j.x = p.x - radioForja;
  for (let k = 1; k < 90; k++) avanzar();
  assert.deepEqual(pulsos, [1, 31, 61]);
  assert.equal(j.forja, p);
});

test('Tras empujar una orilla aparece el camino al puente y se respetan los destinos manuales', async () => {
  const { navegar, orientar, baldosa } = await geografia;
  for (let m = 0; m < 3; m++) {
    // Orillas interiores con un puente en el camino a la ribera opuesta.
    const [x, y] = [
      [883, -136],
      [299, -1320],
      [147, 392],
    ][m];
    assert.equal(baldosa(x + 5, y, m), 0);
    const j = { x, y, m, t: 1 };
    navegar(j);
    const empujar = () => orientar(j, 1, j.x, j.y);
    for (let k = 0; k < 23; k++) empujar();
    assert.ok(!j.destino);
    empujar();
    assert.equal(baldosa(j.destino.x, j.destino.y, m), 1);
    const camino = j.destino.ruta(j);
    assert.ok(camino.some((p) => baldosa(p.x, p.y, m) === 2));
    assert.ok(camino.every((p) => baldosa(p.x, p.y, m)));
    j.destino = null;
    for (let k = 0; k < 40; k++) empujar();
    assert.equal(j.destino, null);
    j.t = j.proximaGuia;
    const manual = { x: 0, y: 0 };
    j.destino = manual;
    for (let k = 0; k < 40; k++) empujar();
    assert.equal(j.destino, manual);
  }
});

const calidades = import('../../juegos/club/eclipse/rangos.mjs');
test('Bestiario: 150 rivales sin jefes, cinco rarezas y 159 perfiles de animación', async () => {
  const { rangos, niveles, esJefe } = await calidades;
  const { bailes } = await import('../../juegos/club/eclipse/coreografia.mjs');
  const { tacticas } = await import('../../juegos/club/eclipse/bestiario.mjs');
  assert.equal(new Set(tacticas.flat()).size, 159);
  assert.equal(new Set(bailes.flat().map((p) => [p.paso, p.efecto, p.ritmo].join(' '))).size, 159);
  for (const mapa of rangos) {
    assert.deepEqual(
      niveles.map((_, i) => mapa.filter((r) => r === i).length),
      [18, 13, 10, 6, 3],
    );
    assert.equal(mapa.filter((r) => r >= 0).length, 50);
    mapa.forEach((r, k) => assert.equal(esJefe(k), r === -1));
  }
  for (let r = 1; r < 5; r++) {
    for (const clave of ['vida', 'contacto', 'bala', 'xp', 'escala'])
      assert.ok(niveles[r][clave] > niveles[r - 1][clave]);
  }
});
test('Las rotaciones desbloquean los cinco rangos, respetan los jefes y espacian los legendarios', async () => {
  const { crear } = await motor;
  const { siguienteEspecie, rangos, niveles } = await calidades;
  for (let m = 0; m < 3; m++) {
    const j = crear(0, m, 56, 'oleada');
    const vistos = new Set(),
      conteos = niveles.map(() => 0);
    let anterior = -Infinity;
    for (j.t = 235; j.t < 18000; j.t += 19) {
      const id = siguienteEspecie(j),
        r = rangos[m][id];
      assert.ok(r >= 0 && j.t >= niveles[r].inicio * 30);
      if (r === 4) {
        assert.ok(j.t - anterior >= 1500);
        anterior = j.t;
      }
      conteos[r]++;
      vistos.add(id);
    }
    assert.equal(vistos.size, 47); // Las tres especies de la oleada base se generan por separado.
    for (let i = 1; i < 5; i++) assert.ok(conteos[i - 1] > conteos[i]);
  }
});
test('Las 57 incorporaciones ejecutan combinaciones de acciones distintas, incluyendo fases alternas', async () => {
  const { guion, legiones } = await import('../../juegos/club/eclipse/legiones.mjs');
  const { rangos } = await calidades;
  const firmas = new Set();
  for (let m = 0; m < 3; m++)
    for (let especie = 34; especie <= 52; especie++) {
      const { crear } = await motor;
      const j = crear(3, m, 71, 'fases');
      const e = { especie, id: 0, x: -100, y: 0, max: 150, hp: 65, barrera: 0, rango: rangos[m][especie] };
      j.enemigos = [e, { hp: 5, max: 100, x: -81, y: 4, barrera: 0 }];
      const ataques = [];
      const disparos = [];
      const duracion = legiones[m][especie - 10][2];
      for (let n = 1; n <= 3; n++) {
        j.t = n * duracion;
        const punto = (p, a, d) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
        guion(j, e, {
          tiro: (tipo, p, a, v, d, n, r) => {
            const q = { tipo, a, v, d, n, r };
            disparos.push(q);
            return q;
          },
          zona: (tipo, p, r, d) => ataques.push([tipo, p.x, p.y, r, d]),
          fx: () => {},
          aparece: (...args) => ataques.push(['invoca', ...args]),
          mover: (j, e, p) => ataques.push(['paso', p.x, p.y]),
          punto,
          angulo: (e, p) => Math.atan2(p.y - e.y, p.x - e.x),
          distancia: (e, p) => (p.x - e.x) ** 2 + (p.y - e.y) ** 2,
        });
        ataques.push([e.barrera, !!e.carrera, !!e.plantado, e.hp, j.enemigos[1].hp]);
      }
      assert.ok(disparos.length || j.zonas.length || ataques.length > 3 || e.carrera);
      const firma = JSON.stringify([
        ataques,
        disparos,
        j.zonas.map(({ inicio, fin, ...z }) => ({ ...z, d: fin - inicio })),
      ]);
      assert.ok(!firma.includes('null'));
      firmas.add(firma);
    }
  assert.equal(firmas.size, 57);
});
test('Se conserva la reproducción de la segunda versión', async () => {
  const [p, d] = await juega(3, 1, 2);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
  const { crear, paso } = await motor;
  for (let m = 0; m < 3; m++) {
    const j = crear(1, m, 303, 'galeria');
    paso(j, 0);
    assert.equal(j.version, 13);
    const nuevos = j.enemigos.filter((e) => e.especie >= 34);
    assert.equal(nuevos.length, 2);
    assert.ok(nuevos.every((e) => e.rango === 0 && !e.mini));
  }
});

test('Se reproduce una partida de la versión 3 sin oleadas nuevas', async () => {
  const [p, d] = await juega(1, 2, 3);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
});
test('Las 159 fichas tienen tamaño, radio de contacto y variantes de élite', async () => {
  const { cuerpo } = await import('../../juegos/club/eclipse/rangos.mjs');
  for (let m = 0; m < 3; m++) {
    const anchos = new Set();
    for (let i = 0; i < 53; i++) {
      const { tamano, radio } = cuerpo(m, i);
      assert.ok(tamano >= 20 && tamano <= 86);
      assert.equal(radio, Math.round(tamano * 0.225));
      assert.equal(cuerpo(m, i, true).tamano, tamano + 4);
      anchos.add(tamano);
    }
    assert.ok(anchos.size >= 20);
  }
});
test('La rejilla actualiza cruces de celdas y el alcance de proyectiles en los dos ejes', async () => {
  const { Rejilla } = await import('../../juegos/club/eclipse/horda.mjs');
  const indice = new Rejilla();
  const lista = Array.from({ length: 700 }, (_, i) => ({
    x: (i % 41) * 10 - 200,
    y: (i % 23) * 11 - 100,
    hp: i % 3,
    radio: 5 + (i % 15),
  }));
  indice.iniciar(lista);
  for (let i = 0; i < lista.length; i += 2) {
    lista[i].x -= 27;
    lista[i].y += 62;
    indice.mover(lista[i]);
  }
  for (const p of [
    { x: 32, y: 0 },
    { x: -96, y: 32 },
    { x: 31.9, y: -64.1 },
  ])
    for (const impacto of [true, false]) {
      const real = indice.buscar(p, 47, impacto);
      const esperada = lista.filter(
        (e) => e.hp > 0 && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < (47 + (impacto ? e.radio - 7 : 0)) ** 2,
      );
      assert.equal(real.length, esperada.length);
      assert.deepEqual(new Set(real), new Set(esperada));
    }
});
test('Solo da esquiva perfecta al evitar una amenaza inminente sin protección', async () => {
  const { crear, paso } = await motor;
  for (const [inv, distancia, esperada] of [
    [0, 10, true],
    [0, 60, false],
    [2, 10, false],
  ]) {
    const j = crear(2, 1, 42, 'vals');
    j.inv = inv;
    j.tiros.push({ tipo: 'mal', x: -distancia, y: 0, a: 0, v: 3, n: 12, r: 5, d: 10 });
    paso(j, 65);
    assert.equal(j.perfecta === 1, esperada);
    if (esperada) assert.equal(j.sobrecarga, 46);
  }
});
test('A las 25 bajas se puede cobrar el imán y la carga una sola vez', async () => {
  const { crear, paso } = await motor;
  const j = crear(3, 0, 42, 'racha');
  paso(j, 0);
  j.racha = 24;
  j.ultima = j.t;
  j.carga = 0;
  j.ataque = 0;
  j.enemigos = [{ ...j.enemigos[0], hp: 1, barrera: 0, x: 12, y: 1 }];
  paso(j, 0, 1);
  assert.equal(j.umbral, 25);
  assert.equal(j.premioRacha, j.t + 120);
  paso(j, 65);
  assert.equal(j.iman, j.t + 48);
  assert.ok(j.carga >= 15 && j.carga < 16);
  assert.equal(j.premioRacha, 0);
});
test('Asedio real con más de dos mil enemigos, retirada y conservación del terreno', async () => {
  const { crear, paso } = await motor;
  const { baldosa } = await import('../../juegos/club/eclipse/mundo.mjs');
  const j = crear(0, 0, 43, 'prueba');
  Object.assign(j, { t: 16199, inv: 100000, meta: 1e9, proximaRuna: 1e9 });
  for (let i = 0; i < 260; i++) paso(j, 0);
  assert.ok(j.enemigos.filter((e) => e.horda).length >= 2000);
  assert.ok(j.enemigos.filter((e) => e.horda && !e.vuela).every((e) => baldosa(e.x, e.y, j.m)));
  j.t = 16679;
  paso(j, 0);
  assert.ok(j.enemigos.every((e) => !e.horda));
});
test('Pinza reparte su primera docena entre ambos flancos incluso con lotes de uno', async () => {
  const { oleada } = await import('../../juegos/club/eclipse/horda.mjs');
  const j = { m: 0, t: 1800, azar: () => 0.5 };
  const angulos = [];
  for (let i = 0; i < 12; i++) {
    oleada(j, (_, angulo) => angulos.push(angulo), i);
    j.t += 3;
  }
  assert.equal(j.formacion, 'Pinza');
  assert.equal(angulos.filter((a) => Math.cos(a - j.frente) > 0).length, 6);
  assert.equal(angulos.filter((a) => Math.cos(a - j.frente) < 0).length, 6);
});
test('Los cinco cortes tardíos abren pasillos y mantienen 34 pasos de aviso por tanda', async () => {
  const { crear, paso } = await motor;
  for (const v of [3, 4]) {
    const j = crear(0, 1, 18, 'pasillos', v);
    Object.assign(j, { t: 13579, inv: 500, proximaRuna: 20000 });
    paso(j, 0);
    const cortes = j.zonas.filter((z) => z.tipo === 'corte');
    assert.equal(cortes.length, 5);
    assert.equal(cortes.filter((z) => z.inicio === j.t).length, v === 4 ? 3 : 5);
    assert.equal(cortes.filter((z) => z.inicio === j.t + 34).length, v === 4 ? 2 : 0);
    assert.ok(cortes.every((z) => z.fin - z.inicio === 34));
  }
});

test('La dificultad aumenta en cada ronda y no retrocede al cambiar de ciclo', async () => {
  const { ronda, dificultad, metaNivel } = await import('../../juegos/club/eclipse/progresion.mjs');
  for (let r = 1; r <= 10000; r++) {
    const t = r * 1800;
    const antes = dificultad(t - 1),
      ahora = dificultad(t);
    assert.equal(ronda(t), r + 1);
    assert.ok(ahora.golpe > antes.golpe);
    assert.ok(ahora.resistencia > antes.resistencia);
    assert.ok(ahora.ritmo >= antes.ritmo);
    assert.ok(metaNivel(r + 1) > metaNivel(r));
  }
  const { crear, paso } = await motor;
  let anterior = 0;
  for (const minuto of [9, 10, 11, 29, 30, 90, 1000]) {
    const j = crear(0, 0, 42, 'rondas', 8);
    j.t = minuto * 1800 + 1349;
    paso(j, 0);
    const jefe = j.enemigos.find((e) => e.tipo === 3);
    assert.ok(jefe.max > anterior);
    anterior = jefe.max;
  }
});
test('Las dieciséis mejoras vuelven al sorteo incluso después del nivel 1000', async () => {
  const { crear, paso } = await motor;
  const j = crear(0, 1, 14, 'repetir');
  j.mod.fill(30);
  j.nivel = 1000;
  const elegidas = new Set();
  for (let k = 0; k < 120; k++) {
    j.ultimaEleccion = j.t - 360;
    j.xp = j.meta;
    j.inv = 1000;
    paso(j, 0);
    assert.equal(new Set(j.opciones).size, 3);
    const i = j.opciones.findIndex((x) => !elegidas.has(x));
    const id = j.opciones[Math.max(0, i)],
      antes = j.mod[id];
    elegidas.add(id);
    paso(j, Math.max(0, i));
    assert.equal(j.mod[id], antes + 1);
    assert.ok(j.vida > 0 && Number.isFinite(j.vida));
  }
  assert.equal(elegidas.size, 16);
  assert.equal(j.nivel, 1120);
});
test('Los críticos acumulan grados y agrupar proyectiles conserva todos los niveles', async () => {
  const { multiplicadorCritico, emisores, fuerzaEmisor } =
    await import('../../juegos/club/eclipse/progresion.mjs');
  assert.equal(multiplicadorCritico(100, 0.99, false), 2);
  assert.equal(multiplicadorCritico(205, 0.01, false), 4);
  assert.equal(multiplicadorCritico(205, 0.06, true), 5);
  for (const k of [2, 10, 14, 15])
    for (const n of [1, 20, 1000]) {
      const j = { mod: Array(16).fill(n) };
      assert.ok(Math.abs(emisores(j, k) * fuerzaEmisor(j, k) - n) < 1e-6);
    }
});
test('Las forjas mantienen las evoluciones y mejoran el daño tras el nivel tres', async () => {
  const { crear, paso } = await motor;
  const { conquista, disparar, evolucion } = await import('../../juegos/club/eclipse/arsenal.mjs');
  for (let i = 0; i < 6; i++) {
    const j = crear(0, 0, 15, 'arma');
    j.mod.fill(2);
    j.armas[i] = 3;
    const medir = () => {
      let total = 0;
      disparar(j, {
        orden: () => [j],
        tiro: (_a, _b, _c, _d, _e, n) => (total += n),
        area: (_a, _b, n) => (total += n),
        cerca: () => [j],
        herir: (_, n) => (total += n),
        angulo: () => 0,
        punto: () => j,
        fx: () => {},
        mover: () => {},
      });
      return total;
    };
    const base = medir();
    for (let k = 0; k < 9; k++) {
      conquista(j, {});
      paso(j, j.opciones.indexOf(i));
    }
    assert.ok(evolucion(j, i));
    assert.equal(j.armas[i], 12);
    assert.ok(base > 0);
    assert.equal(medir(), base * 4);
  }
});
test('Una repetición de cuatro horas conserva todas las entradas y las marcas exigen prueba válida', async () => {
  const { grabadora, leerBloque, maxSimbolos } = await import('../../juegos/club/eclipse/repeticion.mjs');
  const registro = grabadora();
  const accion = (i) => (Math.floor(i / 15) % 17) | (i % 63 === 0 ? 32 : 0) | (i % 173 === 0 ? 64 : 0);
  const n = 4 * 3600 * 30;
  for (let i = 0; i < n; i++) registro.agregar(accion(i));
  const a = registro.terminar();
  assert.ok(a.length <= maxSimbolos);
  let i = 0;
  for (const c of a) {
    const [valor, repeticiones] = leerBloque(c.charCodeAt(0));
    for (let k = 0; k < repeticiones; k++) assert.equal(valor, accion(i++));
  }
  assert.equal(i, n);
  const [anterior, fila] = await juega(0, 2, 4);
  assert.equal(await mod.exports.verifica(fila, anterior, { uid: anterior.u }), null);
  assert.equal(mod.exports.sospecha(fila.categoria, { puntos: 4000000, tiempo: 14400000 }), null);
  assert.ok(await mod.exports.verifica({ ...fila, puntos: 4000000 }, { ...anterior, v: 5, a: 'A' }));
});

test('Los cuatro recintos de cada isla admiten rutas desde el centro y el terreno anterior sigue disponible', async () => {
  const { crear, paso } = await motor;
  const { trazar, isla, baldosa } = await geografia;
  for (let m = 0; m < 3; m++) {
    const j = crear(2, m, 43, 'islas');
    paso(j, 0);
    const anterior = crear(2, m, 43, 'islas', 5);
    paso(anterior, 0);
    assert.equal(anterior.hitos.length, 12);
    const area = (id) => isla(id).suelo.filter(Boolean).length * 64;
    assert.equal(area(anterior.terreno), [3788736, 2781760, 3130368][m]);
    assert.ok(area(m) > 2.4 * area(anterior.terreno));
    assert.equal(j.regiones.length, 4);
    for (const z of j.regiones) {
      const ruta = trazar(m, z).ruta(j);
      assert.ok(ruta.length > 200 && ruta.every((p) => baldosa(p.x, p.y, m)));
      assert.deepEqual(ruta.at(-1), { x: z.x, y: z.y });
      assert.ok(!j.objetos.some((o) => o.r && Math.hypot(o.x - z.x, o.y - z.y) < 150));
    }
  }
  const [p, d] = await juega(2, 1, 5);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
});
test('Los doce retos otorgan una mejora por lugar, un tesoro por circuito y se renuevan', async () => {
  const { crear } = await motor;
  const { avanzar, nodos } = await import('../../juegos/club/eclipse/regiones.mjs');
  const { explorar, rareza } = await import('../../juegos/club/eclipse/botin.mjs');
  for (let m = 0; m < 3; m++) {
    const j = crear(0, m, 3, 'ruta');
    const tick = (cambio = () => {}) => {
      const antes = { x: j.x, y: j.y, bajas: j.bajas, criticos: j.criticos, gemas: j.gemasTotales };
      j.t++;
      cambio();
      avanzar(j, antes, () => {});
    };
    for (const z of j.regiones) {
      j.x = z.x;
      j.y = z.y;
      if ([0, 5, 9].includes(z.id)) {
        if (z.id === 0) {
          tick(() => Object.assign(j, nodos(z)[1]));
          assert.equal(z.progreso, 0);
        }
        if (z.id === 9) {
          tick(() => Object.assign(j, nodos(z)[0]));
          assert.equal(z.progreso, 0);
        }
        for (const p of nodos(z))
          tick(() => {
            Object.assign(j, p);
            j.rodar = z.id === 9 ? 1 : 0;
          });
      } else if (z.id === 6) {
        for (let i = 0; i <= 128; i++)
          tick(() => {
            j.x = z.x + 84 * Math.cos(i / 20);
            j.y = z.y + 84 * Math.sin(i / 20);
          });
      } else {
        if (z.id === 4) {
          tick();
          tick(() => (j.herida = j.t));
          assert.equal(z.progreso, 0);
        }
        for (let i = 0; i < z.meta; i++)
          tick(() => {
            if (z.id === 1) j.criticos++;
            if (z.id === 2) j.gemasTotales++;
            if (z.id === 7) j.ultimoPoder = j.t;
            if (z.id === 8 || z.id === 10) j.bajas++;
            if (z.id === 10) j.x++;
            if (z.id === 11) j.esquiva = j.t;
          });
      }
      assert.ok(z.lista, z.nombre);
      tick();
      assert.equal(j.mod[z.mejora], 1);
    }
    assert.equal(j.lugares.filter((p) => p.expedicion).length, 1);
    explorar(j, () => {});
    assert.ok(j.oferta.expedicion && j.opciones.some((id) => rareza(id) === 4));
    j.t = j.renovacion - 1;
    tick();
    assert.ok(j.regiones.every((z) => !z.lista));
  }
});
test('El ritmo de aparición no depende del número de enemigos vivos y Riesgo aumenta las oleadas', async () => {
  const { oleada } = await import('../../juegos/club/eclipse/horda.mjs');
  const contar = (cantidad, riesgo) => {
    const j = { version: 6, m: 0, t: 16200, mod: Array(16).fill(0), azar: () => 0.5, racha: 0 };
    j.mod[12] = riesgo;
    let n = 0;
    for (; j.t < 16560; j.t++) oleada(j, () => n++, cantidad + n);
    return n;
  };
  assert.ok(contar(0, 0) > 2250);
  assert.equal(contar(0, 0), contar(1000000, 0));
  assert.ok(contar(0, 1) > contar(0, 0));
});
test('Riesgo aumenta la vida y velocidad del jefe y el daño de los proyectiles', async () => {
  const { crear, paso } = await motor;
  const medir = (n) => {
    const j = crear(0, 1, 63, 'riesgo');
    j.t = 659;
    j.mod[12] = n;
    const vida = j.vida;
    j.tiros.push({ tipo: 'mal', x: 0, y: 0, a: 0, v: 0, n: 100, r: 5, d: 10 });
    paso(j, 0);
    const e = j.enemigos.find((e) => e.tipo === 3);
    return [e.max, e.v, vida - j.vida];
  };
  const normal = medir(0),
    alto = medir(2);
  assert.ok(alto.every((v, i) => v > normal[i]));
});

test('Las expediciones v6 conservan el terreno original y su clasificación', async () => {
  const { isla } = await geografia;
  const { crear } = await motor;
  for (let m = 0; m < 3; m++) {
    const anterior = crear(1, m, 43, 'prueba', 6);
    assert.equal(isla(anterior.terreno).suelo.filter(Boolean).length * 64, [9319040, 8014016, 8628992][m]);
  }
  const [prueba, resultado] = await juega(2, 1, 6);
  assert.equal(await mod.exports.verifica(resultado, prueba, { uid: prueba.u }), null);
});
test('La bahía permite viajar en ambos sentidos solo con una evasión y no encadena saltos', async () => {
  const { portales } = await import('../../juegos/club/eclipse/costas.mjs');
  const { crear, paso } = await motor;
  for (const i of [0, 1]) {
    const j = crear(0, 0, 12, 'portal');
    Object.assign(j, portales[i]);
    paso(j, 0);
    assert.equal(j.y, portales[i].y);
    paso(j, 65);
    assert.equal(j.y, portales[1 - i].y);
    assert.equal(j.activacion, j.t);
    assert.ok(j.inv > 0);
    for (let k = 0; k < 9; k++) paso(j, 0);
    assert.equal(j.y, portales[1 - i].y);
  }
});
test('Cruzar una pasarela de jade concede velocidad y una sola trampa de raíces', async () => {
  const { crear, paso, heroes } = await motor;
  const { baldosa } = await geografia;
  const j = crear(0, 1, 43, 'corriente');
  j.x = -440;
  j.y = -448;
  assert.equal(baldosa(j.x, j.y, j.m), 2);
  paso(j, 0);
  const x = j.x;
  for (let i = 0; i < 4; i++) paso(j, 1);
  assert.ok(j.x - x > heroes[0][7] * 4 * 1.5);
  assert.equal(j.zonas.filter((z) => z.tipo === 'raices').length, 1);
  assert.ok(j.corriente > j.t);
});
test('Los cinco atajos de basalto avisan antes del impacto, dañan a la horda y permiten esquivar', async () => {
  const { crear, paso } = await motor;
  const { respiraderos } = await import('../../juegos/club/eclipse/costas.mjs');
  const { baldosa } = await geografia;
  for (const p of respiraderos) assert.equal(baldosa(p.x, p.y, 2), 2);
  for (const escapar of [false, true]) {
    const j = crear(0, 2, 4, 'lava');
    Object.assign(j, respiraderos[0]);
    paso(j, 0);
    const zona = j.zonas.find((z) => z.volcan);
    assert.equal(zona.fin - j.t, 42);
    j.t = zona.fin - 1;
    j.ataque = 500;
    const rival = {
      ...j.enemigos[0],
      ...respiraderos[0],
      hielo: j.t + 30,
      hp: 1000,
      max: 1000,
      vuela: false,
      barrera: 0,
    };
    j.enemigos = [rival];
    const vida = j.vida;
    paso(j, escapar ? 65 : 0);
    assert.equal(j.vida === vida, escapar);
    assert.ok(rival.hp < 1000);
    assert.ok(!j.zonas.some((z) => z.volcan));
  }
});

test('El verificador conserva las partidas y la bolsa de reliquias de la versión 7', async () => {
  const [p, d] = await juega(1, 0, 7);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
  const { crear } = await motor;
  const { ofrece } = await botin;
  const j = crear(0, 0, 91, 'viajero', 7);
  for (let i = 0; i < 300; i++) {
    ofrece(j, { tipo: 'jefe' });
    assert.ok(j.opciones.every((id) => id < 156));
  }
});

test('La Lira, el Anj, Umbría y Renacer comparten una sola resurrección y los cofres pendientes la respetan', async () => {
  const { crear, paso } = await motor;
  const { equipar, ofrece, rareza, reliquias } = await botin;
  const lira = reliquias.findIndex(([n]) => n === 'Lira de Eurídice');
  assert.equal(rareza(lira), 4);
  for (const objeto of [lira, 77, null]) {
    const j = crear(3, 0, 13, 'viajero');
    const cofre = { tipo: 'jefe', cartas: [lira, 23, 32] };
    if (objeto !== null) {
      equipar(j, objeto);
      assert.throws(() => equipar(j, lira));
      assert.throws(() => equipar(j, 77));
    }
    j.mod[4] = j.mod[9] = 2;
    j.piezas[5] = 3;
    j.vida = 0;
    j.tiros.push({ tipo: 'mal', d: 50, x: -88, y: 0, a: 0, v: 1, r: 4, n: 10 });
    paso(j, 0);
    assert.equal(j.resurreccion, 1);
    assert.ok(j.vida > 0);
    if (objeto === lira) {
      assert.equal(j.vida, j.max);
      assert.equal(j.inv, 90);
      assert.ok(j.tiros.every((p) => p.tipo !== 'mal'));
      assert.ok(j.enemigos.every((e) => e.hielo >= 91));
    }
    ofrece(j, cofre);
    assert.ok(!j.opciones.includes(77) && !j.opciones.includes(lira));
    assert.deepEqual(j.opciones.slice(1), [23, 32]);
    assert.equal(rareza(j.opciones[0]), 4);
    paso(j, 4);
    j.vida = 0;
    paso(j, 0);
    assert.ok(j.fin);
  }
});

test('La esquiva perfecta anticipa el borde de una bala y las esquirlas que alcanzan en cuatro pasos', async () => {
  const { crear, paso } = await motor;
  const { alLimite } = await import('../../juegos/club/eclipse/horda.mjs');
  for (const forma of ['recta', 'divide']) {
    const j = crear(0, 0, 9, 'viajero');
    const bala = {
      tipo: 'mal',
      forma,
      x: -14,
      y: 0,
      a: 0,
      d: 61,
      cambio: 35,
      v: 2.5,
      r: 8,
      n: 11,
      apertura: 0.43,
      fragmentos: 3,
    };
    j.tiros.push(bala);
    assert.ok(alLimite(j));
    bala.y = 32;
    assert.ok(!alLimite(j));
    bala.y = 0;
    paso(j, 64);
    assert.equal(j.perfecta, 1);
    assert.equal(j.vida, j.max);
  }
});

test('La reserva de experiencia adelanta la próxima elección sin perder gemas', async () => {
  const { crear, paso } = await motor;
  const { intervaloNivel } = await import('../../juegos/club/eclipse/progresion.mjs');
  const j = crear(1, 1, 9, 'viajero');
  j.xp = 600;
  const coste = j.meta;
  j.t = 208;
  paso(j, 0);
  assert.equal(j.nivel, 1);
  paso(j, 0);
  assert.equal(j.nivel, 2);
  assert.equal(j.xp, 600 - coste);
  paso(j, 0);
  assert.equal(intervaloNivel(j), 120);
  j.xp = j.meta;
  assert.equal(intervaloNivel(j), 165);
  j.nivel++;
  assert.equal(intervaloNivel(j), 276);
});

test('Patrullas mixtas llegan fuera de ambas orientaciones en las tres islas con cualquier zoom', async () => {
  const { crear, paso } = await motor;
  const { apertura, ladoLargo, ladoCorto } = await geografia;
  for (let m = 0; m < 3; m++) {
    for (const t of [0, 7199, 16199, 35999]) {
      const j = crear(2, m, 17, 'viajero');
      Object.assign(j, { t, inv: 9999, proximaRuna: 1e9, meta: 1e9 });
      const vistos = new Set(),
        tipos = new Set();
      for (let i = 0; i < 30; i++) {
        paso(j, 0);
        for (const e of j.enemigos) {
          if (vistos.has(e)) continue;
          vistos.add(e);
          tipos.add(e.especie);
          const x = Math.abs(e.x - j.x),
            y = Math.abs(e.y - j.y);
          assert.ok(
            Math.max(x, y) > (ladoLargo * apertura(j.t)) / 2 ||
              Math.min(x, y) > (ladoCorto * apertura(j.t)) / 2,
          );
        }
      }
      if (!t) assert.ok(tipos.size >= 6);
      assert.ok(vistos.size > 0);
    }
  }
});

test('El cerco se cancela al salir y evita sobrevivir inmóvil incluso con una configuración avanzada', async () => {
  const { crear, paso } = await motor;
  const j = crear(1, 0, 435, 'quieto');
  Object.assign(j, {
    t: 12600,
    nivel: 61,
    meta: 1e9,
    proximaRuna: 1e9,
    bajas: 22974,
    racha: 22350,
    vida: 200,
    max: 200,
    escudo: 60,
  });
  j.mod = [8, 6, 6, 0, 4, 4, 6, 0, 6, 5, 3, 4, 0, 0, 4, 4];
  Object.assign(j.efectosDe, { s6: true, caliz: true, era28: true, potencia: 1, era63: true });
  while (!j.fin && j.t < 13500) paso(j, 0);
  assert.ok(j.fin);
  const k = crear(0, 0, 91, 'viajero', 9);
  k.inv = 999;
  while (k.t < 121) paso(k, 0);
  assert.ok(k.mira);
  paso(k, 65);
  for (let i = 0; i < 7; i++) paso(k, 1);
  assert.equal(k.mira, null);
});

test('La forja automática espera las tres armas y prioriza evolución y después el nivel más bajo', async () => {
  const { refuerzoAutomatico, armas } = await import('../../juegos/club/eclipse/arsenal.mjs');
  const j = (await motor).crear(3, 2, 19, 'forja');
  j.opciones = [0, 1, 2];
  j.armas[0] = 10;
  j.armas[1] = 2;
  assert.equal(refuerzoAutomatico(j), null);
  j.armas[2] = 1;
  assert.equal(refuerzoAutomatico(j), 2);
  j.mod[armas[1][5]] = 2;
  assert.equal(refuerzoAutomatico(j), 1);
});

test('Laurel y Cubiertos conservan el crecimiento y suben su coste cada cinco activaciones', async () => {
  const { crecimiento } = await import('../../juegos/club/eclipse/reliquias.mjs');
  const j = {};
  for (const [clave, coste] of [
    ['cubiertos', 25],
    ['laurel', 20],
  ]) {
    for (let i = 0; i < 100; i++) {
      const meta = coste * (1 + Math.floor(i / 5));
      for (let n = 1; n < meta; n++) assert.equal(crecimiento(j, clave, coste), false);
      assert.equal(crecimiento(j, clave, coste), true);
      assert.equal(j[clave].veces, i + 1);
    }
  }
});

test('El escudo adicional de Juana sobrevive a la recarga pasiva, Oriflama y el escudo de la reliquia', async () => {
  const { crear, paso } = await motor;
  const { equipar } = await botin;
  for (const entrada of [0, 32]) {
    const j = crear(5, 1, 167, 'test');
    for (let i = 0; i < 29; i++) paso(j, 0);
    j.escudo = 60;
    j.carga = 100;
    equipar(j, 48 + 73);
    assert.equal(j.escudo, 60);
    Object.assign(j.enemigos[0], { x: j.x + 50, y: j.y });
    paso(j, entrada);
    assert.equal(j.escudo, 60);
  }
});

test('El sello ofrece una ruta transitable, premia escapar y permite purgar la maldición', async () => {
  const { crear, paso } = await motor;
  const { baldosa } = await geografia;
  for (let m = 0; m < 3; m++) {
    const j = crear(0, m, 11, 'sello');
    Object.assign(j, { t: 7444, proximaRuna: 1e9, meta: 1e9 });
    paso(j, 0);
    const z = j.selloTiempo;
    assert.equal(z.fin - j.t, 90);
    assert.ok(z.ruta.every((p) => baldosa(p.x, p.y, m)));
    if (m === 1) {
      j.efectosDe.era109 = true;
      j.t = z.fin - 1;
      paso(j, 0);
      assert.equal(j.causa, 'sello');
      assert.equal(j.maldicion, j.t + 120);
      j.inv = 0;
      j.tiros.push({ tipo: 'mal', x: j.x + 11, y: j.y, v: 2, a: Math.PI, r: 6, d: 40, n: 9 });
      paso(j, 65);
      assert.equal(j.perfecta, j.t);
      assert.equal(j.maldicion, j.t);
    } else {
      Object.assign(j, z.ruta.at(-1));
      paso(j, 0);
      assert.equal(j.selloTiempo, null);
      assert.equal(j.escudo, 12);
    }
  }
});
test('La búsqueda por anillos conserva el blanco más cercano incluso en las esquinas de una celda', async () => {
  const { Rejilla } = await import('../../juegos/club/eclipse/horda.mjs');
  const rejilla = new Rejilla();
  const lista = Array.from({ length: 2000 }, (_, i) => ({
    x: Math.sin(i) * 327,
    y: Math.cos(i * 0.37) * 312,
    hp: i % 5,
  }));
  rejilla.iniciar(lista);
  const omite = new Set(lista.slice(0, 88));
  for (let i = -80; i <= 80; i++) {
    const p = { x: i * 6.399, y: i * 3.2 };
    const r = i % 2 === 0 ? 110 : 230;
    const distancia = (e) => (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
    const esperado = lista
      .filter((e) => e.hp > 0 && !omite.has(e) && distancia(e) < r * r)
      .sort((a, b) => distancia(a) - distancia(b))[0];
    assert.equal(rejilla.primero(p, r, omite), esperado);
  }
});

test('La señal dorada coincide con la entrada incluso al expirar protección y recarga', async () => {
  const { crear, paso } = await motor;
  const { ventanaEvasion } = await import('../../juegos/club/eclipse/horda.mjs');
  for (const [inv, recarga, fin, aviso] of [
    [1, 1, 3, 0],
    [0, 2, 3, 0],
    [0, 1, 3, 2],
    [0, 1, 6, 1],
  ]) {
    const j = crear(0, 0, 123, 'test');
    Object.assign(j, { inv, recarga });
    j.zonas.push({ tipo: 'riesgo', x: 0, y: 0, r: 40, inicio: 0, fin });
    assert.equal(ventanaEvasion(j), aviso);
    paso(j, 64);
    assert.equal(j.perfecta === j.t, aviso === 2);
  }
});
test('El sello de Jade evita los obstáculos que atraviesa la horda', async () => {
  const { crear } = await motor;
  const { salidaSello } = await geografia;
  const j = crear(0, 1, 713, 'ruta');
  Object.assign(j, { x: -352, y: 208 });
  j.objetos.push({ x: -448, y: 208, r: 13 });
  const ruta = salidaSello(j);
  assert.ok(ruta?.length);
  for (const p of ruta) assert.ok(!j.objetos.some((o) => o.r && Math.hypot(o.x - p.x, o.y - p.y) < o.r + 2));
});

test('Las salvas anticipan el flanco, dejan tres carriles libres y cambian al segundo ciclo', async () => {
  const { flanco } = await import('../../juegos/club/eclipse/horda.mjs');
  for (const m of [0, 1, 2]) {
    const j = { m, t: 10248, x: -73, y: 81 };
    const tiros = [];
    function disparar(tipo, p, a, v, d, n, r) {
      const bala = { tipo, ...p, a, v, d, n, r };
      tiros.push(bala);
      return bala;
    }
    flanco(j, disparar);
    assert.ok(!j.flanco);
    j.t = 10848;
    flanco(j, disparar);
    assert.equal(j.flanco.fin - j.t, 24);
    const { a, hueco } = j.flanco;
    j.t += 23;
    flanco(j, disparar);
    assert.equal(tiros.length, 0);
    j.t++;
    flanco(j, disparar);
    assert.equal(tiros.length, 22);
    assert.equal(j.flanco, null);
    const rumbo = tiros.map((p) => Math.round(((p.y - j.y) * Math.cos(a) - (p.x - j.x) * Math.sin(a)) / 15));
    assert.ok(rumbo.includes(0));
    assert.ok(rumbo.every((k) => Math.abs(k - hueco) > 1));
    j.t = 10934;
    flanco(j, disparar);
    assert.ok(!j.flanco);
    j.t = 18134;
    flanco(j, disparar);
    assert.ok(j.flanco);
  }
});

test('Se puede atacar durante la recarga de protección sin volverse invulnerable', async () => {
  const { crear, paso } = await motor;
  for (const [version, ronda, demora] of [
    [7, 12, 15],
    [8, 1, 15],
    [8, 7, 33],
    [8, 12, 45],
    [8, 100, 45],
  ]) {
    const j = crear(1, 1, 55, 'proteccion', version);
    Object.assign(j, { t: (ronda - 1) * 1800 + 484, proximaRuna: 1e9, meta: 1e9 });
    paso(j, 32);
    assert.equal(j.proximaProteccion - j.finProteccion, demora);
    const listo = j.proximaProteccion;
    Object.assign(j, { t: listo - 2, inv: 0, carga: 100 });
    paso(j, 32);
    assert.equal(j.ultimoPoder, j.t);
    assert.ok(j.inv <= 0);
    j.carga = 100;
    paso(j, 32);
    assert.equal(j.ultimoPoder, listo);
    assert.ok(j.inv > 0);
  }
});

test('La Pinza alterna sin producir falsas alarmas ni cancelar la salva en curso', async () => {
  const { crear } = await motor;
  const { oleada, flanco } = await import('../../juegos/club/eclipse/horda.mjs');
  const j = crear(0, 0, 1, 'flancos');
  const angulos = [];
  const aparece = (_, a) => angulos.push(a);
  Object.assign(j, { t: 1800, refuerzos: 0.99 });
  oleada(j, aparece, 0);
  assert.equal(j.ladoPinza, 1);
  assert.equal(j.flanco, undefined);
  j.t = 10848;
  j.refuerzos = 0;
  flanco(j);
  const aviso = j.flanco;
  oleada(j, aparece, 0);
  assert.equal(angulos.length, 2);
  assert.ok(angulos.every(Number.isFinite));
  assert.equal(j.ladoPinza, 0);
  assert.equal(j.flanco, aviso);
  const balas = [];
  j.t += 24;
  flanco(j, (_, p) => {
    balas.push(p);
    return p;
  });
  assert.equal(balas.length, 22);
});

test('Las grullas refuerzan dos cortes sin cerrar las salidas ni adelantar el golpe', async () => {
  const { guion } = await import('../../juegos/club/eclipse/legiones.mjs');
  for (const version of [7, 8]) {
    const j = { m: 0, t: 119, version, x: 0, y: 0, zonas: [] };
    const ctx = { angulo: (e) => e.a, distancia: () => 100, punto: () => ({ x: 0, y: 0 }) };
    for (let i = 0; i < 48; i++) guion(j, { especie: 12, id: 1.2, a: i * 0.2, rango: 0 }, ctx);
    assert.equal(j.zonas.length, version === 8 ? 2 : 48);
    assert.ok(j.zonas.every((z) => z.fin === 153 && z.inicio === 119));
    if (version === 8) assert.equal(j.zonas[1].refuerzos, 3);
  }
});

test('La salida del cerco junto a la orilla de Jade evita agua y el corte anunciado', async () => {
  const { crear } = await motor;
  const { salidaSello, baldosa } = await geografia;
  const j = crear(7, 1, 713, 'escape');
  Object.assign(j, { x: 804.4001004673876, y: -1427.1191267918657 });
  const cerco = { x: j.x, y: j.y, r: 44, tipo: 'riesgo', inicio: 0, fin: 42 };
  j.zonas = [cerco, { x: j.x, y: j.y, a: 0, tipo: 'corte', inicio: 0, fin: 34 }];
  const ruta = salidaSello(j, cerco);
  assert.ok(ruta.length > 0);
  assert.ok(ruta.every((p) => baldosa(p.x, p.y, j.m)));
  const meta = ruta.at(-1);
  assert.ok(Math.abs(meta.y - j.y) >= 18);
  assert.ok(Math.hypot(meta.x - j.x, meta.y - j.y) > 44);
});

test('Las máquinas cobran solo al girar, respetan saldo, tiradas y retirada, y conservan el resultado', async () => {
  const { crear, paso } = await motor;
  const { explorar } = await botin;
  const { costeGiro, usos, pagar } = await import('../../juegos/club/eclipse/fortuna.mjs');
  const jugar = () => {
    const j = crear(0, 0, 11, 'local');
    const p = { tipo: 'maquina', x: 0, y: 0 };
    j.lugares.unshift(p);
    const entrar = () => explorar(j, () => {});
    entrar();
    assert.equal(j.maquina, p);
    assert.throws(() => paso(j, 1));
    assert.throws(() => paso(j, 2));
    assert.equal(j.oro, 0);
    j.oro = 7 * usos;
    paso(j, 1);
    assert.ok(j.fortuna.pleno);
    assert.equal(j.oro, 7 * usos + 77 - costeGiro);
    assert.equal(j.fiebreDoble, 210);
    paso(j, 0);
    assert.ok(p.omitido && !j.maquina && !j.opciones);
    p.omitido = false;
    entrar();
    const giros = [];
    for (let i = 1; i < usos; i++) {
      const oro = j.oro;
      paso(j, 1);
      pagar(j);
      assert.equal(j.oro, oro - costeGiro + j.fortuna.oro);
      giros.push(j.fortuna.signos);
    }
    assert.throws(() => paso(j, 1));
    paso(j, 0);
    assert.ok(!j.lugares.includes(p));
    assert.equal(j.t, 0);
    assert.equal(j.xp, 0);
    paso(j, 0);
    assert.equal(j.ondasFortuna, 0);
    return giros;
  };
  assert.deepEqual(jugar(), jugar());
});

test('La máquina portátil espera al tercer rodillo y los premios distinguen parejas, tríos y fallos', async () => {
  const { crear, paso } = await motor;
  const { equipar } = await botin;
  const { pagar, finGiro } = await import('../../juegos/club/eclipse/fortuna.mjs');
  const j = crear(3, 0, 11, 'local');
  equipar(j, 160);
  for (let i = 0; i <= finGiro; i++) {
    paso(j, 0);
    assert.equal(!!j.fortuna.premio, i === finGiro);
  }
  assert.equal(j.oro, 77);
  const f = j.fortuna;
  paso(j, 32);
  assert.equal(j.fortuna, f);
  for (const [signos, oro] of [
    [[1, 2, 0], 0],
    [[4, 3, 4], 4],
    [[2, 2, 2], 35],
    [[4, 4, 4], 77],
  ]) {
    j.fortuna = { signos };
    pagar(j);
    assert.equal(j.fortuna.oro, oro);
  }
});

test('El comerciante rota por ronda y semilla, conserva existencias y limita las compras sin regalar niveles', async () => {
  const { crear, paso } = await motor;
  const { explorar, precioPuesto, equipar } = await botin;
  const { escaparate } = await import('../../juegos/club/eclipse/mercado.mjs');
  const j = crear(4, 1, 111, 'local', 8);
  const p = { tipo: 'mercader', x: 0, y: 0 };
  j.lugares.unshift(p);
  const entrar = () => explorar(j, () => {});
  entrar();
  const a = j.opciones.slice(1);
  assert.ok(a.every((id) => id >= 159 && id < 165));
  const variantes = new Set(
    Array.from({ length: 32 }, (_, i) => escaparate(crear(4, 1, 111 + i, 'local'), p, 165).join(',')),
  );
  assert.ok(variantes.size >= 16);
  assert.throws(() => paso(j, 1));
  paso(j, 0);
  p.omitido = false;
  entrar();
  assert.deepEqual(j.opciones.slice(1), a);
  j.oro = 100;
  paso(j, 1);
  assert.deepEqual(j.equipo, [a[0]]);
  assert.equal(j.oro, 100 - precioPuesto(a[0], 8));
  assert.equal(j.xp, 0);
  entrar();
  assert.equal(j.tienda, null);
  j.t = 1800;
  entrar();
  assert.ok(!j.opciones.includes(a[0]) && j.opciones.slice(1).some((id) => !a.includes(id)));
  paso(j, 0);
  for (let i = 0; i < 7; i++) equipar(j, i);
  p.omitido = false;
  entrar();
  assert.deepEqual(j.opciones, [null, -1, -2, -3]);
  paso(j, 2);
  assert.equal(j.escudo, 35);
  assert.equal(j.equipo.length, 8);
});

test('Cada semilla sitúa cofres, tiendas y 777 en tierra y cambia el horario de los eventos', async () => {
  const { crear, paso } = await motor;
  const { baldosa } = await geografia;
  for (let m = 0; m < 3; m++) {
    const partida = (s) => {
      const j = crear(1, m, s, 'mapa');
      paso(j, 0);
      assert.ok(j.proximoEvento >= 435 && j.proximoEvento < 975);
      return [
        j.proximoEvento,
        ...['maquina', 'mercader', 'cofre'].map((tipo) => {
          const sitios = j.lugares.filter((p) => p.tipo === tipo);
          assert.ok(sitios.length && sitios.every((p) => baldosa(p.x, p.y, m) === 1));
          return sitios.map((p) => [p.x, p.y]);
        }),
      ];
    };
    const a = partida(711),
      b = partida(712);
    assert.deepEqual(a, partida(711));
    a.forEach((x, k) => assert.notDeepEqual(x, b[k]));
  }
});

test('Dos plenos y un trío antes de salir conservan las ondas y los tres bonos completos', async () => {
  const { pagar, jugarFortuna } = await import('../../juegos/club/eclipse/fortuna.mjs');
  const j = (await motor).crear(3, 0, 1, 'oro');
  for (const signo of [4, 1, 4]) {
    j.fortuna = { signos: [signo, signo, signo] };
    pagar(j);
  }
  assert.equal(j.fiebreDoble, 420);
  assert.equal(j.fiebreHasta, 630);
  const ondas = [];
  for (j.t = 1; j.t <= 60; j.t++) jugarFortuna(j, () => ondas.push(j.t));
  assert.deepEqual(ondas, [1, 16]);
});

test('La bolsa de eventos evita vecinos repetidos al empezar otro ciclo', async () => {
  const { evento } = await botin;
  const j = (await motor).crear(0, 2, 45, 'azar');
  const vistos = [];
  for (let i = 0; i < 24; i++) {
    j.t = i * 1800;
    evento(j, () => {});
    j.t = j.proximoEvento;
    evento(j, () => j.enemigos.push({ hp: 1 }));
    assert.notEqual(j.ultimoEvento, vistos.at(-1));
    vistos.push(j.ultimoEvento);
    if (i % 4 === 3) assert.equal(new Set(vistos.slice(-4)).size, 4);
  }
});

test('La revelación muestra todas las legendarias de la oferta sin modificar el sorteo', async () => {
  const { legendarias } = await import('../../juegos/club/eclipse/gloria.mjs');
  const { crear } = await motor;
  const j = crear(4, 1, 713, 'cine');
  j.opciones = [156, 157, 158];
  assert.deepEqual(legendarias(j), []);
  j.oferta = { tipo: 'regalo' };
  assert.deepEqual(legendarias(j), [158]);
  j.opciones = Object.freeze([77, 53, 158]);
  const antes = JSON.stringify(j);
  assert.deepEqual(legendarias(j), [77, 53, 158]);
  assert.equal(JSON.stringify(j), antes);
  j.oferta = null;
  j.tienda = { tipo: 'mercader' };
  j.opciones = [null, -2, 161, 164];
  assert.deepEqual(legendarias(j), [161]);
  j.equipo = [0, 1, 2, 3, 4, 5, 6, 7];
  assert.deepEqual(legendarias(j), [161]);
  j.version = 8;
  assert.deepEqual(legendarias(j), []);
});

test('Las rondas de 30 s alternan minijefes y conservan los encuentros grabados a 60 s', async () => {
  const { crear, paso } = await motor;
  const { ronda, cambioRonda } = await import('../../juegos/club/eclipse/progresion.mjs');
  for (const [version, duracion, mini, jefe] of [
    [8, 1800, 720, 1350],
    [9, 900, 300, 660],
    [10, 900, 300, 660],
    [11, 900, 300, 660],
    [12, 900, 300, 660],
  ]) {
    for (const i of [0, 1, 10, 101]) {
      const t = i * duracion;
      assert.equal(ronda(t, version), i + 1);
      assert.equal(cambioRonda({ t, version }), duracion / 30);
      for (const [offset, id] of [
        [mini, 32 + (i % 2)],
        [jefe, 3],
      ]) {
        const j = crear(1, 0, 44, 'reloj', version);
        j.t = t + offset - 1;
        paso(j, 0);
        assert.ok(j.enemigos.some((e) => e.especie === id));
      }
    }
  }
});

test('Una partida con 500 cofres no agota las cartas ni repite sellos o resurrecciones', async () => {
  const { crear, paso } = await motor;
  const { ofrece, rareza, precio } = await botin;
  const j = crear(0, 1, 222, 'eterna');
  j.oro = 100000;
  for (let i = 0; i < 500; i++) {
    const tipo = ['cofre', 'arca', 'mini', 'jefe'][i % 4];
    const p = { tipo };
    ofrece(j, p);
    assert.equal(new Set(j.opciones).size, 3);
    assert.ok(j.opciones.every((id) => Number.isInteger(id) && id >= 0 && id < 159));
    assert.ok(rareza(j.opciones[0]) >= [1, 2, 2, 3][i % 4]);
    if (tipo === 'arca') assert.ok(rareza(j.opciones[1]) >= 1);
    paso(j, 0);
    assert.equal(j.equipo.length, i + 1);
    assert.equal(j.descanso, undefined);
  }
  assert.equal(j.sellos.length, 500);
  assert.equal(new Set(j.sellos.slice(0, 12)).size, 12);
  assert.ok(j.sellos.slice(12).every((s) => s === null));
  assert.ok(j.piezas.every((n) => n <= 3));
  assert.ok(j.bonos.every((b) => Number.isInteger(b.id)));
  assert.ok(j.equipo.filter((i) => i === 77 || i === 158).length <= 1);
  assert.ok(j.mod.every(Number.isFinite));
  j.efectosDe.era43 = j.efectosDe.era44 = false;
  assert.equal(precio(j, 'cofre'), 24);
  assert.equal(precio(j, 'arca'), 38);
});

test('El puesto ofrece tres reliquias aun con toda la colección y rota en el segundo 30', async () => {
  const { crear, paso } = await motor;
  const { explorar, equipar, precioPuesto, rareza, ecoDe } = await botin;
  const j = crear(1, 0, 44, 'tienda');
  for (let id = 0; id < 165; id++) if (id !== 77) equipar(j, id);
  j.oro = 100;
  const p = { tipo: 'mercader', x: 0, y: 0 };
  j.lugares = [p];
  j.cicloBotin = 0;
  const ver = () => explorar(j, () => {});
  ver();
  const cartas = j.opciones.slice(1);
  assert.equal(new Set(cartas).size, 3);
  assert.ok(cartas.every((id) => id >= 0));
  assert.ok(rareza(cartas[2]) >= 1);
  paso(j, 0);
  p.omitido = false;
  ver();
  assert.deepEqual(j.opciones.slice(1), cartas);
  const mejora = ecoDe(cartas[0]),
    nivel = j.mod[mejora];
  paso(j, 1);
  assert.equal(j.mod[mejora], nivel + 1);
  assert.equal(j.oro, 100 - precioPuesto(cartas[0]));
  assert.equal(j.equipo.length, 165);
  j.t = 899;
  ver();
  assert.equal(j.tienda, null);
  j.t = 900;
  ver();
  assert.notDeepEqual(j.opciones.slice(1), cartas);
});

test('La llave y el extra se cobran una sola vez y los vetos persisten al cambiar las cartas', async () => {
  const { crear, paso } = await motor;
  const { ofrece, precio, rareza } = await botin;
  const j = crear(3, 1, 62, 'llave');
  j.llaves = 1;
  const p = { tipo: 'arca', extra: { arma: 2 } };
  ofrece(j, p);
  assert.equal(precio(j, p.tipo), 0);
  const primera = j.opciones[0];
  paso(j, 5);
  assert.ok(rareza(j.opciones[0]) >= 2);
  paso(j, 6);
  assert.throws(() => paso(j, 7));
  paso(j, 3);
  paso(j, 4);
  assert.equal(j.llaves, 1);
  assert.equal(j.armas[2], 0);
  ofrece(j, p);
  assert.ok(!j.opciones.includes(primera));
  paso(j, 0);
  assert.equal(j.llaves, 0);
  assert.equal(j.compras, 0);
  assert.equal(j.armas[2], 1);
  assert.equal(j.equipo.length, 1);
  for (let i = 0; i < 100; i++) {
    ofrece(j, { tipo: 'cofre' });
    assert.ok(j.opciones.every((id) => !j.vetos.includes(id)));
  }
});

test('La forja permite elegir atributo, arma con yunque o copia con sacrificio de igual rareza', async () => {
  const { crear, paso } = await motor;
  const { equipar, explorar, ecoDe, costesForja } = await botin;
  const j = crear(2, 1, 77, 'forja');
  const preparar = () => {
    j.cicloBotin = 0;
    j.lugares = [{ tipo: 'forja', x: 0, y: 0, progreso: 89 }];
    explorar(j, () => {});
  };
  equipar(j, 20, 0);
  preparar();
  const arma = j.opciones[0],
    extra = j.forja.atributos[0];
  paso(j, 0);
  assert.equal(j.armas[arma], 1);
  assert.equal(j.mod[extra], 1);
  preparar();
  const atributo = j.forja.mejoras[2],
    antes = j.mod[atributo];
  paso(j, 6);
  assert.equal(j.mod[atributo], antes + 1);
  const max = j.max;
  equipar(j, 0, 1);
  equipar(j, 39, 2);
  preparar();
  const opciones = j.opciones;
  paso(j, 3);
  paso(j, 0);
  assert.deepEqual(j.opciones, opciones);
  paso(j, 3);
  assert.throws(() => paso(j, 1));
  j.oro = costesForja[0];
  const mod = j.mod[ecoDe(0)];
  paso(j, 1);
  assert.deepEqual(j.equipo, [20, 0, 0]);
  assert.equal(j.oro, 0);
  assert.equal(j.max, max);
  assert.equal(j.efectosDe.vital, undefined);
  assert.equal(j.mod[ecoDe(0)], mod + 1);
  assert.equal(j.piezas[0], 1);
  assert.ok(j.efectosDe.s2);
  assert.equal(j.forja, null);
});

test('La cámara no cambia con la densidad y cada legendaria tiene ilustración grande', async () => {
  const { camara, pixeles } = await import('../../juegos/club/eclipse/resolucion.mjs');
  const { laminas } = await import('../../juegos/club/eclipse/iconos.mjs');
  const { rareza, reliquias } = await botin;
  assert.deepEqual(pixeles(1280, 587, 1), { width: 1280, height: 587 });
  assert.deepEqual(pixeles(1920, 1080, 2), { width: 3840, height: 2160 });
  assert.deepEqual(pixeles(3840, 2160, 2), { width: 3840, height: 2160 });
  assert.deepEqual(camara(1920, 1080), camara(3840, 2160));
  const arte = laminas.flat();
  for (const [i, r] of reliquias.entries())
    if (rareza(i) === 4) assert.equal(arte.filter((id) => id === r[2]).length, 1);
});

test('El arranque gradual deja explorar, mantiene los jefes y recupera la presión normal en la ronda 4', async () => {
  const { crear, paso } = await motor;
  const { dificultad } = await import('../../juegos/club/eclipse/progresion.mjs');
  for (const riesgo of [0, 3]) {
    let previa = dificultad(0, riesgo, true, 10);
    for (const t of [300, 600, 900, 1800, 2700, 5400, 18000, 180000]) {
      const d = dificultad(t, riesgo, true, 10);
      for (const campo of ['velocidad', 'densidad', 'resistencia', 'golpe'])
        assert.ok(d[campo] > previa[campo], campo);
      if (t >= 2700) assert.deepEqual(d, dificultad(t, riesgo, true, 9));
      previa = d;
    }
  }
  for (let m = 0; m < 3; m++) {
    const j = crear(0, m, 982, 'primera');
    paso(j, 0);
    assert.equal(j.enemigos.length, 8);
    const { apuntar } = await import('../../juegos/club/eclipse/punteria.mjs');
    while (j.t < 599) {
      // Para medir el inicio sin movernos, apuntamos a la amenaza más próxima.
      const d = (e) => Math.hypot(e.x - j.x, e.y - j.y);
      const blanco = j.enemigos.reduce((a, e) => !a || d(e) < d(a) ? e : a, null);
      paso(j, 0, blanco ? apuntar(blanco.x - j.x, blanco.y - j.y) : 0);
      assert.ok(!j.fin && !j.mira);
      if (j.t < 300) assert.ok(!j.tiros.some((p) => p.tipo === 'mal'));
      if (j.t === 300) assert.ok(j.enemigos.some((e) => e.mini));
    }
    assert.ok([0, 3].includes(j.ultimoEvento));
    paso(j, 0);
    assert.equal(j.mira.inicio, 600);
    paso(j, 65);
    for (let i = 0; i < 7; i++) paso(j, 1);
    assert.equal(j.mira, null);
  }
});

test('El verificador reproduce la versión 9 con el ritmo anterior', async () => {
  const [p, d] = await juega(0, 2, 9);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
});

test('La v11 conserva la primera ronda y aumenta gradualmente la presión desde la segunda', async () => {
  const { dificultad } = await import('../../juegos/club/eclipse/progresion.mjs');
  const { crear, paso } = await motor;
  for (const riesgo of [0, 3]) {
    for (const t of [0, 300, 660, 899, 900, 1350, 1800, 2700, 18000, 180000]) {
      const base = dificultad(t, riesgo, true, 10);
      const nueva = dificultad(t, riesgo, true, 11);
      if (t <= 900) assert.deepEqual(nueva, base);
      else
        for (const campo of ['resistencia', 'golpe', 'velocidad', 'densidad']) {
          assert.ok(nueva[campo] > base[campo]);
          assert.ok(nueva[campo] > dificultad(t - 1, riesgo, true, 11)[campo]);
        }
    }
  }
  for (const m of [0, 1, 2]) {
    const partidas = [10, 11].map((v) => crear(2, m, 1007, 'ritmo', v));
    for (const j of partidas) {
      Object.assign(j, { inv: 2000, meta: 1e9 });
      while (j.t < 899) paso(j, 0);
    }
    const resumen = (j) => [j.bajas, j.oro, j.vida, j.enemigos.map((e) => [e.id, e.hp, e.x, e.y])];
    assert.deepEqual(...partidas.map(resumen));
  }
  const [p, d] = await juega(3, 0, 10);
  assert.equal(await mod.exports.verifica(d, p, { uid: p.u }), null);
});

test('Las salvas tempranas avisan con tiempo y dejan un paso alcanzable en cada isla', async () => {
  const { crear } = await motor;
  const { flanco } = await import('../../juegos/club/eclipse/horda.mjs');
  const { salidaSello, baldosa } = await geografia;
  for (const m of [0, 1, 2]) {
    const j = crear(3, m, 19, 'salvas');
    j.t = 120;
    flanco(j);
    assert.ok(!j.flanco);
    let avisoAnterior = Infinity;
    for (const turno of [1, 2, 3, 5, 11]) {
      j.t = 900 * turno + 120;
      flanco(j);
      const { a, hueco, fin } = j.flanco;
      assert.ok(fin - j.t >= 24 && fin - j.t <= avisoAnterior);
      avisoAnterior = fin - j.t;
      const salida = salidaSello(j, { x: j.x, y: j.y, r: 35 }, a + (Math.sign(hueco) * Math.PI) / 2);
      assert.ok(salida && salida.length <= 10);
      assert.ok(salida.every((p) => baldosa(p.x, p.y, m)));
      const tiros = [];
      const disparar = (_, p) => {
        tiros.push(p);
        return p;
      };
      j.t = fin - 1;
      flanco(j, disparar);
      assert.equal(tiros.length, 0);
      j.t++;
      flanco(j, disparar);
      assert.equal(tiros.length, 22);
      assert.equal(j.flanco, null);
      const paso = salida.at(-1);
      assert.ok(
        tiros.every((p) => Math.abs((p.y - paso.y) * Math.cos(a) - (p.x - paso.x) * Math.sin(a)) > 8),
      );
    }
  }
});

test('Juana gana escudo una sola vez por embestida acertada o esquiva perfecta tras la primera ronda', async () => {
  const { crear, paso } = await motor;
  function cargar(version, t, rivales, bala) {
    const j = crear(5, 0, 321, 'carga', version);
    paso(j, 0);
    j.t = t;
    j.proximaRuna = 9999;
    j.enemigos = j.enemigos.slice(0, rivales);
    for (const e of j.enemigos) Object.assign(e, { x: 18, y: 0, hp: 500 });
    if (bala) j.tiros.push({ tipo: 'mal', x: -10, y: 0, v: 3, a: 0, d: 60, n: 10, r: 5 });
    paso(j, 65);
    return j.escudo;
  }
  assert.equal(cargar(10, 930, 0, false), 8);
  assert.equal(cargar(11, 450, 0, false), 8);
  assert.equal(cargar(11, 930, 0, false), 0);
  assert.equal(cargar(11, 930, 2, false), 8);
  assert.equal(cargar(11, 930, 0, true), 8);
  assert.equal(cargar(11, 930, 2, true), 8);
});

test('Las hojas UHD cubren todas las islas, animaciones e ilustraciones de combate', async () => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const { grabados, laminas } = await import('../../juegos/club/eclipse/iconos.mjs');
  const { armas } = await import('../../juegos/club/eclipse/arsenal.mjs');
  const { reliquias } = await botin;
  const { heroes, mejoras } = await motor;
  function dimensiones(nombre) {
    const archivo = readFileSync(join(__dirname, '../../juegos/club/eclipse', nombre + '.webp'));
    assert.equal(archivo.toString('ascii', 8, 12), 'WEBP');
    assert.equal(archivo.readUInt32LE(4) + 8, archivo.length);
    if (archivo.toString('ascii', 12, 16) === 'VP8X')
      return [archivo.readUIntLE(24, 3) + 1, archivo.readUIntLE(27, 3) + 1];
    assert.equal(archivo.toString('ascii', 12, 16), 'VP8 ');
    return [archivo.readUInt16LE(26), archivo.readUInt16LE(28)];
  }
  const { recorte } = await import('../../juegos/club/eclipse/recortes.mjs');
  const originales = new Map();
  for (let m = 0; m < 3; m++) {
    for (let id = 0; id < 53; id++) {
      const { nombre, rect: [x, y, w, h] } = recorte(m, id);
      if (!originales.has(nombre)) {
        const png = readFileSync(join(__dirname, '../../juegos/club/eclipse', nombre + '.png'));
        originales.set(nombre, [png.readUInt32BE(16), png.readUInt32BE(20)]);
      }
      const [ancho, alto] = originales.get(nombre);
      if (id >= 10 && id < 34) assert.deepEqual([w, h], [256, 256]);
      assert.ok(Math.max(w, h) >= 190 && x >= 0 && y >= 0 && x + w <= ancho && y + h <= alto);
    }
    assert.deepEqual(dimensiones('vista' + m), [1536, 1024]);
  }
  assert.deepEqual(dimensiones('titanes'), [3 * 724, 724]);
  assert.deepEqual(dimensiones('materiales'), [3 * 418, 3 * 418]);
  for (const i of [0, 1]) assert.deepEqual(dimensiones('viajeros' + i), [1254, 1254]);
  for (const i of grabados.keys()) assert.ok(Math.min(...dimensiones('grabados' + i)) >= 1200);
  const ilustrados = new Set([...laminas.flat(), ...grabados.flat(2)]);
  for (let i = 0; i < 108; i++) ilustrados.add('era' + i);
  for (const r of reliquias) assert.ok(ilustrados.has(r[2]), r[0]);
  for (const arma of armas) assert.ok(ilustrados.has(arma[4]), arma[0]);
  for (const i of heroes.keys()) assert.ok(ilustrados.has('poder' + i));
  for (const i of mejoras.keys()) assert.ok(ilustrados.has(i === 4 ? 'vital' : i));
});

test('Solo Rayo, Carga y Giro fuerzan movimiento. Las demás secundarias permiten dirigir al héroe', async () => {
  const { crear, paso } = await motor;
  const { pose } = await import('../../juegos/club/eclipse/fotogramas.mjs');
  for (let h = 0; h < 8; h++) {
    const j = crear(h, 0, 77, 'x');
    const vieja = crear(h, 0, 77, 'x', 11);
    const impulso = [0, 5, 7].includes(h);
    for (let i = 0; i < 9; i++) {
      paso(j, i ? 0 : 64);
      paso(vieja, i ? 0 : 64);
      assert.equal(pose(j, false)[0], impulso || h === 3 ? 4 : 3);
    }
    assert.ok(vieja.x > 65 && vieja.inv > 0);
    assert.ok(impulso ? j.x > 40 && j.x < 55 : j.x === 0);
    assert.ok(j.inv <= 0);
    if (h === 1) assert.ok(j.zonas.some((z) => z.tipo === 'pozo' && z.x > 40));
    if (h === 3) assert.ok(j.nube > j.t);
    if (h === 4) assert.equal(j.zonas.filter((z) => z.tipo === 'radio').length, 3);
    if (h === 6) assert.ok(j.zonas.some((z) => z.aspid));
    const giro = crear(h, 0, 77, 'x');
    paso(giro, 65);
    paso(giro, 5);
    assert.equal(giro.y > 0, !impulso);
  }
});

test('Los mandos ganan vida, barrera y velocidad en las tres islas desde la v12', async () => {
  const { crear, paso } = await motor;
  for (let m = 0; m < 3; m++) {
    for (const t of [299, 659, 1199, 1559]) {
      const [viejo, actual] = [11, 12].map((v) => {
        const j = crear(0, m, 77, 'x', v);
        j.t = t;
        paso(j, 0);
        return j.enemigos.find((e) => e.mini || e.tipo === 3);
      });
      assert.ok(actual.max >= viejo.max * 1.6);
      assert.ok(actual.barrera >= viejo.barrera + 2);
      assert.ok(actual.v > viejo.v);
    }
  }
});

test('La intercepción anuncia un punto fijo. Mantener la diagonal recibe daño y girar lo evita', async () => {
  const { crear, paso } = await motor;
  for (let m = 0; m < 3; m++) {
    for (const girar of [true, false]) {
      const j = crear(0, m, 742, 'x');
      Object.assign(j, { t: 900, x: -69, y: -69, lugares: [] });
      const avanzar = (d) => {
        if (j.opciones) paso(j, 0);
        paso(j, d);
      };
      for (let i = 0; i < 21; i++) avanzar(3);
      const aviso = j.zonas.find((z) => z.intercepcion);
      assert.equal(aviso.fin - j.t, 30);
      const { x, y } = aviso;
      for (let i = 0; i < 30; i++) avanzar(girar ? 11 : 3);
      assert.equal(aviso.x, x);
      assert.equal(aviso.y, y);
      assert.equal(j.vida < j.max, !girar);
    }
  }
});

test('La afinidad y el vendedor respetan la rareza por carta. Los guardianes garantizan mítica o mejor', async () => {
  const { crear } = await motor;
  const { ofrece, rareza, explorar } = await botin;
  const j = crear(0, 0, 56, 'x');
  j.piezas[0] = 1;
  let cofres = 0, tiendas = 0;
  for (let k = 0; k < 1500; k++) {
    ofrece(j, { tipo: 'cofre' });
    if (j.opciones.some((id) => rareza(id) === 4)) cofres++;
    ofrece(j, { tipo: 'jefe' });
    assert.ok(rareza(j.opciones[0]) >= 3);
    j.oferta = j.opciones = j.tienda = null;
    j.inicio = Math.imul(k + 1, 2654435761) >>> 0;
    j.lugares = [{ tipo: 'mercader', x: 0, y: 0 }];
    explorar(j, () => {});
    if (j.opciones.slice(1).some((id) => rareza(id) === 4)) tiendas++;
  }
  assert.ok(cofres > 80 && cofres < 180, String(cofres));
  assert.ok(tiendas > 80 && tiendas < 180, String(tiendas));
});

test('La representación de XP agrupa miles de cristales sin alterar recogida, valor ni posición', async () => {
  const { agruparGemas } = await import('../../juegos/club/eclipse/recompensas.mjs');
  const gemas = Array.from({ length: 3000 }, (_, i) => Object.freeze({ x: i % 10, y: 2, n: 1 + i % 3 }));
  gemas.push({ x: -1, y: 2, n: 3 }, { x: 900, y: 0, n: 15 });
  const grupos = agruparGemas(Object.freeze(gemas), 0, 0, 533, 300, new Map());
  assert.equal(grupos.size, 2);
  assert.equal(grupos.get(0).n, 6000);
  assert.equal(grupos.get(0).cantidad, 3000);
  assert.equal(grupos.get(-1).n, 3);
  agruparGemas(gemas, 900, 0, 533, 300, grupos);
  assert.equal(grupos.size, 1);
  assert.equal([...grupos.values()][0].n, 15);
});

test('Tabla por carta, bonos, garantías y compatibilidad de botín anterior', async () => {
  const { crear } = await motor;
  const { ofrece, rareza } = await botin;
  for (const [v, suerte, esfera, esperado] of [
    [11, 0, false, [45, 29, 16, 7, 3]],
    [12, 0, false, [60, 22, 10, 5, 3]],
    [12, 2, true, [46, 22, 10, 7, 15]],
  ]) {
    const j = crear(0, 1, 345, 'tabla', v);
    j.mod[13] = suerte;
    j.efectosDe.era107 = esfera;
    const cuenta = [0, 0, 0, 0, 0];
    for (let i = 0; i < 100; i++) {
      j.suerte = () => (i + 0.5) / 100;
      ofrece(j, { tipo: 'regalo' });
      cuenta[rareza(j.opciones[0])]++;
    }
    assert.deepEqual(cuenta, esperado);
    ofrece(j, { tipo: 'jefe' });
    assert.equal(rareza(j.opciones[0]), v === 11 ? 4 : 3);
    ofrece(j, { tipo: 'jefe', expedicion: true });
    assert.equal(rareza(j.opciones[0]), 4);
  }
});

test('La puntería dirige las ocho armas mientras el héroe retrocede', async () => {
  const { crear, paso } = await motor;
  const { apuntar, anguloMira, radioMira } = await import('../../juegos/club/eclipse/punteria.mjs');
  assert.equal(apuntar(0, 0), 0);
  assert.equal(radioMira(apuntar(0, -900)), 230);
  assert.equal(anguloMira(apuntar(0, -100)), 1.5 * Math.PI);
  for (let h = 0; h < 8; h++) {
    const j = crear(h, 0, 249, 'mira');
    paso(j, 0);
    const base = j.enemigos[0];
    const atras = { ...base, x: -42, y: 0, hp: 999, v: 0 };
    j.enemigos = [atras];
    paso(j, 9);
    assert.equal(j.turnos, 0);
    paso(j, 9, apuntar(95, 0));
    assert.ok(j.x < 0);
    assert.equal(j.rumbo, 9);
    assert.equal(j.turnos, 1);
    assert.equal(j.anguloGolpe, 0);
    assert.equal(atras.hp, 999);
    if ([0, 6].includes(h)) {
      const tipo = h === 0 ? 'rayo' : 'cobra';
      assert.ok(j.efectos.some((e) => e.tipo === tipo && e.q.x > j.x + 200));
      const delante = { ...base, x: 120, y: 0, hp: 999, v: 0 };
      j.enemigos.push(delante);
      j.ataque = 0;
      paso(j, 0, apuntar(95, 0));
      assert.ok(delante.hp < 999 && atras.hp === 999);
    }
    if ([1, 4].includes(h))
      assert.ok(j.zonas.some((z) => z.tipo === (h === 1 ? 'pozo' : 'mina') && z.x === j.x + 95));
    if (h === 3) assert.ok(j.efectos.some((e) => e.tipo === 'giro' && e.x > j.x));
    if ([2, 5, 7].includes(h)) {
      const disparos = j.tiros.filter((p) => p.tipo === ({ 2:'nota', 5:'lanza', 7:'flecha' })[h]);
      assert.ok(disparos.length && disparos.every((p) => Math.cos(p.a) > 0.7));
    }
  }
});

test('El registro de mira rechaza datos truncados y conserva las partidas de la v12', async () => {
  const { grabadora, leerBloque } = await import('../../juegos/club/eclipse/repeticion.mjs');
  const { maxApunte } = await import('../../juegos/club/eclipse/punteria.mjs');
  const r = grabadora();
  r.agregar(9, 1);
  r.agregar(9, 1);
  r.agregar(9, maxApunte);
  const a = r.terminar();
  assert.deepEqual([...a].map((c) => leerBloque(c.charCodeAt(0), 13)),
    [[0, 0, 1], [9, 2], [0, 0, maxApunte], [9, 1]]);
  assert.equal(leerBloque(a.charCodeAt(0), 12), null);
  assert.equal(leerBloque(a.charCodeAt(2) + 1, 13), null);
  const [p, d] = await juega(2, 1, 12);
  assert.equal(await mod.exports.verifica(d, p), null);
  for (const datos of [p.a + a[0], a[0] + a[0] + p.a])
    assert.equal(await mod.exports.verifica(d, { ...p, v: 13, a: datos }), 'Entrada inválida');
});

test('La mira acompaña a la cámara al alejarse en vertical, horizontal y 4K', async () => {
  const { camara, zoomCamara } = await import('../../juegos/club/eclipse/resolucion.mjs');
  const { apuntar, anguloMira, radioMira } = await import('../../juegos/club/eclipse/punteria.mjs');
  assert.equal(zoomCamara(0), 1);
  assert.ok(zoomCamara(18100) > 1.7);
  for (const [w, h] of [[390, 844], [844, 390], [3840, 2160]]) {
    const vista = camara(w, h);
    for (const t of [1, 7200, 7243, 18100, 18599]) for (const reducir of [true, false]) {
      const z = zoomCamara(t, reducir);
      const x = vista.width * 0.13, y = -vista.height * 0.13;
      const n = apuntar(x * z, y * z);
      const r = radioMira(n) / z, a = anguloMira(n);
      assert.ok(Math.hypot(r * Math.cos(a) - x, r * Math.sin(a) - y) < 3);
    }
  }
});

test('La mira automática usa el rival vivo más próximo incluso con contacto y hordas densas', async () => {
  const { autoapuntar, crear } = await motor;
  const { apuntar } = await import('../../juegos/club/eclipse/punteria.mjs');
  const { Rejilla } = await import('../../juegos/club/eclipse/horda.mjs');
  const j = crear(1, 0, 42, 'movil');
  j.enemigos = [{ x: 1, y: 0, hp: 0 }, { x: 240, y: 0, hp: 1 }];
  assert.equal(autoapuntar(j), 0);
  j.enemigos.push({ x: 90, y: 0, hp: 1 }, { x: 0, y: -40, hp: 1 });
  assert.equal(autoapuntar(j), apuntar(0, -40));
  j.enemigos.at(-1).hp = 0;
  assert.equal(autoapuntar(j), apuntar(90, 0));
  j.enemigos.push({ x: -1, y: 0, hp: 1 });
  assert.equal(autoapuntar(j), apuntar(-5, 0));
  for (let i = 0; i < 600; i++) j.enemigos.push({ x: 25, y: i, hp: 1 });
  j.rejilla = new Rejilla();
  j.rejilla.iniciar(j.enemigos);
  assert.equal(autoapuntar(j), apuntar(-5, 0));
});

test('El ranking reproduce una partida alternando la mira automática y el dedo', async () => {
  const { autoapuntar, crear, paso, categoria } = await motor;
  const { grabadora } = await import('../../juegos/club/eclipse/repeticion.mjs');
  const { apuntar } = await import('../../juegos/club/eclipse/punteria.mjs');
  const p = { h: 0, m: 0, u: 'movil', s: 32, v: 13 };
  const j = crear(p.h, p.m, p.s, p.u, p.v);
  const registro = grabadora();
  let mira = 0, automaticos = 0;
  while (!j.fin && j.t < 9000) {
    const t = j.t;
    const manual = t % 150 < 30;
    mira = manual ? apuntar(0, 100) : autoapuntar(j) || mira;
    paso(j, 0, mira);
    const disparo = j.t !== t && j.disparo === j.t;
    if (!manual && disparo) automaticos++;
    registro.agregar(0, disparo ? mira : 0);
  }
  assert.ok(j.fin && automaticos && j.bajas);
  p.a = registro.terminar();
  const marca = { categoria: categoria(p.m), puntos: j.bajas, tiempo: Math.round((j.t * 1000) / 30) };
  assert.equal(await mod.exports.verifica(marca, p), null);
});
