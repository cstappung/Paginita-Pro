/* FILO: el sonido, con un parlante de mentira que anota lo que se toca. */
const { test } = require('node:test'), assert = require('node:assert'), path = require('path'), fs = require('fs');
const RAIZ = path.join(__dirname, '../..'), J = path.join(RAIZ, 'juegos/club/filo');
const TIRA = JSON.parse(fs.readFileSync(path.join(J, 'audio/efectos.json')));
const CANCIONES = JSON.parse(fs.readFileSync(path.join(J, 'audio/canciones.json')));
const PISTOLA = JSON.parse(fs.readFileSync(path.join(J, 'audio/pistola.json')));
const motor = require(path.join(J, 'motor.js')), Robot = require(path.join(J, 'robot.js')), NIVELES = require(path.join(J, 'niveles/indice.js'));

const paquete = require('esbuild').buildSync({ entryPoints: [path.join(__dirname, '../src/filo/sonido.js')], bundle: true, write: false, format: 'cjs' }).outputFiles[0].text
  // una canción de tres capas en fase (sin `turno`): hoy no hay ninguna en el juego, pero el sonido las sabe tocar
  .replace('"katana-aldea": {', '"de-prueba": { bpm: 120, bucle: 48 }, $&');
const mod = { exports: {} }; new Function('module', 'exports', paquete)(mod, mod.exports);

function parlante() {
  const tocado = [], par = v => ({ value: v, setTargetAtTime(x) { assert.ok(Number.isFinite(x), 'valor roto en un mando: ' + x); this.value = x; }, cancelScheduledValues() {} });
  const nodo = o => ({ connect() {}, disconnect() {}, ...o });
  const A = { currentTime: 0, sampleRate: 8000, state: 'running', destination: nodo(),
    createGain: () => nodo({ gain: par(1) }), createBiquadFilter: () => nodo({ frequency: par(1), Q: par(1) }), createWaveShaper: () => nodo(), createConvolver: () => nodo(),
    createStereoPanner: () => nodo({ pan: par(0) }),
    createBuffer: (c, n, sampleRate) => { const d = Array.from({ length: c }, () => new Float32Array(n)); return { length: n, sampleRate, getChannelData: i => d[i] }; },
    createBufferSource: () => nodo({ playbackRate: par(1), start() { tocado.push(this); }, stop() { this.parado = true; } }) };
  return { A, tocado };
}
async function arma(nivel = { id: 'techos1' }) {
  const { A, tocado } = parlante();
  globalThis.OfflineAudioContext = class { createBuffer(...a) { return A.createBuffer(...a); } decodeAudioData(b, si) { const x = A.createBuffer(1, 8000 * 70, 8000); x.getChannelData(0)[800] = .9; x.archivo = b; si(x); } };
  globalThis.fetch = async u => ({ ok: true, arrayBuffer: async () => u });
  const s = mod.exports.crea({ ajustes: {}, url: r => r, contexto: A, azar: () => .5 });
  await s.listo; s.despierta(); s.nivel(nivel); await new Promise(r => setTimeout(r, 5)); s.cambia('juega');
  return { s, A, tocado };
}
const quieto = () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, giro: 0, suelo: true, muro: 0, cajas: [], balas: [], malos: [{ x: 1, y: 0, z: -3, tipo: 'vigia' }] });
const DATOS = { zona: [1, 'x'], tapa: [0, 'tajo'], cae: [8], arma: ['martillo'], brasa: [1, 4], vida: [3], muro: [1], pie: [1], tajo: [1], corta: [0, 1], devuelve: [0, 1, -2], chispa: [0, 1, -2], dispara: [0], avisa: [0, 'vigia'], bloquea: [0, 0, 1, -2], salta: [0], gatillo: [0], despierta: [0], golpea: [0], despena: [0], abre: [0, 0, 1, -2], desvia: [0, 1, -2], arremete: [0], rompe: [0, 'embate', 0, 1, -2], vuela: [0], descoloca: [0], tiro: [1, 5], recarga: [.9], rebota: [0, 0, 1, -2], choca: [0, 1, -2], pega: [0, 1, -2, 0, 0, 1], blanco: [0, 0, 1, -2], mueve: [0, 2, 'cortina'], encaja: [0, 0, 1, -2, 'carga'], explota: [0, 1, -2], cruza: [0, 0, 1, -2, 0], para: [0, 0, 1, -2], muere: ['bala'], poder: ['estocada'], punto: [0], fin: [9], trepa: [1] };

test('ningún suceso del motor queda mudo', async () => {
  const { s, A, tocado } = await arma({ id: 'sinfin', arma: 'pistola', tramos: [1] }), nombres = new Set(s.sucesos());
  for (const f of ['motor.js', 'motor-movimiento.js', 'motor-combate.js', 'motor-disparo.js', 'motor-martillo.js', 'motor-infinito.js'])
    for (const m of fs.readFileSync(path.join(J, f), 'utf8').matchAll(/ev\.push\(\[\s*'(\w+)'/g)) assert.ok(nombres.has(m[1]), `«${m[1]}» (${f}) no tiene sonido`);
  for (const n of ['giro', 'mazo', 'grieta', 'llega', 'va', 'tramo']) nombres.delete(n);   // con pistola no hay hoja que girar; los demás van dentro de otro sonido o pasan lejos
  for (const n of nombres) { const antes = tocado.length; A.currentTime += 1; s.evento([n, ...(DATOS[n] || [])], quieto()); assert.ok(tocado.length > antes, `«${n}» no tocó nada`); s.evento(['revive'], quieto()); for (const t of tocado) t.onended?.(); }
});

test('la música son tres capas en fase y siguen a la carrera', async () => {
  const { s, tocado } = await arma({ id: 'x', cancion: 'de-prueba' });
  const capas = tocado.filter(t => /de-prueba/.test(t.buffer.archivo)); assert.equal(capas.length, 3);
  assert.equal(new Set(capas.map(c => c.loopEnd)).size, 1);
  const est = quieto(); s.cuadro(est, .016); assert.deepEqual(s.mira().capas, [1, 0, 0]);
  est.vz = -10.5; for (let i = 0; i < 30; i++) s.cuadro(est, .016); assert.ok(s.mira().capas[1] > .9 && !s.mira().capas[2]);
  for (let i = 0; i < 3; i++) s.evento(['corta', 0, i], est); s.cuadro(est, .016); assert.ok(s.mira().capas[2] > .9);
  for (const e of [['lento'], ['impulso'], ['muere', 'bala'], ['revive']]) { s.evento(e, est); s.cuadro(est, .016); assert.ok(capas.every(c => c.playbackRate.value === 1), 'la música cambió de tono en ' + e[0]); }
  s.cambia('pausa'); s.cuadro(est, .016); assert.deepEqual(s.mira().capas, [.5, 0, 0]);
});

/* El nivel 1 lleva una grabación completa: su parte tranquila y la de correr se turnan, nunca suenan juntas. */
test('la canción del nivel 1 se turna entre su parte tranquila y la completa', async () => {
  const { s, tocado } = await arma(), capas = tocado.filter(t => /katana-boom-bap/.test(t.buffer.archivo)); assert.equal(capas.length, 3);
  for (const C of Object.values(CANCIONES).filter(c => c.capas)) for (const l of C.capas) { const v = l / Math.min(...C.capas); assert.ok(Math.abs(v - Math.round(v)) < 1e-4, 'una capa se descalza al dar la vuelta'); }
  const est = quieto(); s.cuadro(est, .016); assert.deepEqual(s.mira().capas, [1, 0, 0]);
  est.vz = -10.5; for (let i = 0; i < 30; i++) s.cuadro(est, .016); assert.ok(s.mira().capas[1] > .6 && s.mira().capas[0] < .05);
  for (let i = 0; i < 3; i++) s.evento(['corta', 0, i], est); s.cuadro(est, .016); assert.ok(s.mira().capas[1] > .95 && s.mira().capas[2] > .9);
  s.cambia('pausa'); s.cuadro(est, .016); assert.deepEqual(s.mira().capas, [.5, 0, 0]);
  s.cambia('portada'); const antes = tocado.length; s.cambia('juega'); assert.equal(tocado.length, antes + 3); assert.ok(capas.every(c => c.parado), 'la carrera no partió la canción desde el comienzo');
  s.cambia('pausa'); s.cambia('juega'); s.evento(['muere', 'bala'], est); s.reinicia(); assert.equal(tocado.filter(t => /katana/.test(t.buffer.archivo)).length, 6, 'la pausa o la muerte no reinician la canción');
});

test('el aviso se oye de lejos, sigue a quien ataca y baja la música; cada corte remata al ritmo', async () => {
  const { s, A, tocado } = await arma(), est = quieto(), m = est.malos[0]; m.z = -30; m.x = 0;
  s.cuadro(est, .016); s.evento(['avisa', 0, 'vigia'], est); const a = tocado.at(-1), lejos = a.G.gain.value; assert.ok(lejos > 1, 'a 30 m casi no se oye: ' + lejos);
  m.x = 6; m.z = 0; s.cuadro(est, .016); assert.ok(a.P.pan.value > .6 && a.G.gain.value > lejos, 'no siguió al enemigo');
  const brillo = a.F.frequency.value; m.x = 0; m.z = 8; s.cuadro(est, .016); assert.ok(a.F.frequency.value < brillo / 2, 'de atrás suena igual que de lado');
  const tira = fs.readFileSync(path.join(__dirname, '../src/filo/sonido.js'), 'utf8'); assert.ok(/avisos\.set\(i, s\); agacha\(/.test(tira));
  s.evento(['devuelve', 0, 1, -2], est); const cola = tocado.at(-1), fuerte = cola.G.gain.value; s.evento(['avisa', 0, 'vigia'], est); assert.ok(cola.G.gain.value < fuerte / 2, 'la bala devuelta tapa el aviso');
  const paso = 30 / CANCIONES['katana-boom-bap'].bpm; A.currentTime = 7.77; const cuando = []; const crea = A.createBufferSource; A.createBufferSource = () => { const f = crea(), p = f.start; f.start = function (t) { if (t) cuando.push(t); p.call(this, t); }; return f; };
  s.evento(['corta', 0, 0], est); assert.equal(cuando.length, 1); const v = (cuando[0] - .06) / paso; assert.ok(cuando[0] > 7.8 && cuando[0] < 7.77 + paso + .06 && Math.abs(v - Math.round(v)) < 1e-6, 'el remate no cae en la corchea');
});

test('el rival con espada tiene voz propia y el choque que lo abre suena más que el que sigue', async () => {
  const { s, A, tocado } = await arma(), est = quieto(), largo = n => TIRA[n][1]; est.malos[0].tipo = 'ronin';
  const oye = (...ev) => { const k = tocado.length; A.currentTime += 1; s.evento(ev, est); return tocado.slice(k).map(t => [+(t.buffer.length / 8000).toFixed(2), t]); }, es = (r, n) => r.some(([d]) => Math.abs(d - largo(n)) < .01);
  assert.ok(es(oye('despierta', 0), 'desenvaina')); assert.ok(es(oye('golpea', 0), 'tajo3'));
  const [[, av]] = oye('avisa', 0, 'ronin'); assert.ok(es(oye('arremete', 0), 'arremete') && av.parado, 'el aviso sigue sonando sobre el tajo');
  const sigue = oye('cruza', 0, 0, 1, -2, 1), abre = oye('cruza', 0, 0, 1, -2, 0); assert.equal(sigue.length, 1); assert.equal(abre.length, 2, 'falta el remate al ritmo'); assert.ok(abre[0][1].G.gain.value > sigue[0][1].G.gain.value);
});

test('la pistola suena a pistola: sin hoja, con su tira aparte y el carro atrás en la última bala', async () => {
  const mal = await arma(), nada = mal.tocado.length; mal.s.evento(['tiro', 0, 5], quieto()); assert.equal(mal.tocado.length, nada, 'un nivel con espada bajó la pistola');
  const { s, A, tocado } = await arma({ id: 'techos4', arma: 'pistola' }), est = quieto(), n8 = n => Math.max(1, Math.round((PISTOLA[n] || TIRA[n])[1] * 8000));
  const oye = (...ev) => { const k = tocado.length; A.currentTime += 1; s.evento(ev, est); return tocado.slice(k).map(t => t.buffer.length); };
  assert.equal(s.mira().cancion, 'katana-polvora'); assert.equal(oye('tiro', 0, 5).length, 1); assert.deepEqual(oye('tiro', 0, 0), [n8('tiro1'), n8('carro')]);
  assert.equal(oye('giro').length, 0); assert.ok(oye('revive').every(n => n !== n8('desenvaina')));
  const mata = oye('corta', 0, -3); assert.ok(mata.includes(n8('abate1')) && !mata.includes(n8('corta1')), 'la bala mata con ruido de espada');
  oye('mueve', 2, 2, 'carga'); const baja = tocado.at(-1); oye('encaja', 2, 0, 1, -2, 'carga'); assert.equal(baja.G.gain.value, 0);
  // disparar corta la recarga a medias, y el bidón que tumba a tres no apila tres caídas
  let k = tocado.length; oye('recarga', .9); const cambio = tocado.slice(k); assert.equal(cambio.length, 3); oye('tiro', 0, 4); assert.ok(cambio.every(v => v.G.gain.value === 0), 'la recarga sigue después del disparo');
  A.currentTime += 1; k = tocado.length; for (const i of [0, 0, 0]) s.evento(['corta', i, -4], est); assert.equal(tocado.slice(k).filter(t => /^abate/.test(t.n)).length, 1);
});

test('el cuerpo golpea, y contra el Vigía choca el fusil y no otra espada', async () => {
  const { s, A, tocado } = await arma(), est = quieto(), n8 = n => Math.round(TIRA[n][1] * 8000), oye = (...ev) => { const k = tocado.length; A.currentTime += 1; s.evento(ev, est); return tocado.slice(k); };
  assert.ok(oye('cruza', 0, 0, 1, -2, 1).every(t => t.buffer.length === n8('fusil1'))); est.malos[0].tipo = 'ronin'; assert.ok(oye('cruza', 0, 0, 1, -2, 1).every(t => t.buffer.length === n8('cruza1')));
  assert.ok(oye('rompe', 0, 'bolos', 0, 1, -2)[0].G.gain.value < oye('rompe', 0, 'embate', 0, 1, -2)[0].G.gain.value);
  const [v] = oye('vuela', 0); oye('tajo', 0); assert.ok(v.parado, 'el vuelo sigue sobre el corte');
  const k = tocado.length; for (const i of [0, 0, 0]) s.evento(['descoloca', i], est); assert.equal(tocado.length, k + 1);
});

test('la mano suena una vez por apoyo, también con pistola, donde no hay hoja que raspe', async () => {
  const oye = async nivel => {
    const { s, A, tocado } = await arma(nivel), est = { ...quieto(), vz: -11, muro: -1 }, mano = { tipo: 'muro', fuerza: 0 }, de = n => tocado.filter(t => t.n === n || t.buffer.length === Math.round(TIRA[n][1] * 8000) && !t.n);
    s.mano(() => mano); const cuadros = (n, f) => { mano.fuerza = f; for (let i = 0; i < n; i++) { A.currentTime += 1 / 60; s.cuadro(est, 1 / 60); } };
    const lazo = n => s.mira().lazos[n]; cuadros(20, 1); const sube = lazo('frota'); cuadros(8, 0); cuadros(20, 1); const palmas = de('palma1').length + de('palma2').length; cuadros(8, 0);
    est.muro = 1; cuadros(3, 0); const hoja = lazo('rasca'); s.evento(['tajo', 0], est); cuadros(3, 0); return { sube, palmas, hoja, corta: lazo('rasca'), baja: lazo('frota') };
  };
  const e = await oye(); assert.equal(e.palmas, 2); assert.ok(e.sube > .1 && e.baja === 0 && e.hoja > .05 && e.corta === 0, JSON.stringify(e));
  const p = await oye({ id: 'techos4', arma: 'pistola' }); assert.deepEqual(p, { ...e, hoja: 0 });
});

test('encadenando muertes la furia descansa, y vuelve', async () => {
  const { s, A } = await arma(), est = quieto(); est.vz = -11; let con = 0, veces = 0, antes = false;
  for (let i = 0; i < 60 * 24; i++) { A.currentTime += 1 / 60; if (i % 50 === 0) s.evento(['corta', 0, 0], est); s.cuadro(est, 1 / 60); const f = s.mira().capas[2] > .9; con += f; veces += f && !antes; antes = f; }
  assert.ok(con > 60 * 6 && con < 60 * 19 && veces >= 2, `${(con / 60).toFixed(1)} s de furia en 24, ${veces} veces`);
});

test('una carrera completa del robot suena sin valores rotos', async () => {
  const { s, A } = await arma(), T = NIVELES.find(n => n.ruta), est = motor.crea(T, {}), r = Robot.crea(T);
  for (let i = 0; i < 120 * 90 && !est.fin; i++) { motor.paso(est, r.lee(est)); A.currentTime += 1 / 120; for (const ev of est.ev) s.evento(ev, est); if (i % 2) s.cuadro(est, 1 / 60, 1); }
  assert.ok(est.fin, 'el robot no llegó');
});

test('el sonido de un nivel pesa menos de 3 MB y no falta ningún archivo', () => {
  const peso = n => fs.statSync(path.join(J, 'audio', n + '.mp3')).size, comun = ['efectos', 'lluvia', 'techo', 'ciudad'].reduce((a, n) => a + peso(n), 0);
  for (const c of Object.keys(CANCIONES)) assert.ok(comun + ['base', 'bateria', 'furia'].reduce((a, k) => a + peso(c + '-' + k), c === 'katana-polvora' ? peso('pistola') : 0) < 3 * 1024 * 1024, c);
  assert.ok(Object.keys(TIRA).length > 50);
});
