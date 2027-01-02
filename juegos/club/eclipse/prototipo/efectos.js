// EFECTOS DE SONIDO grabados (no pitidos sintéticos).
// QUÉ HACE: carga grabaciones que ya existen en el sitio (Pro BoxHead, Yemas 2 y
// Pro Kingdoms), las iguala de volumen y las reproduce con pequeñas variaciones.
// POR QUÉ ASÍ: una grabación suena mucho mejor que un oscilador; variar el tono y
// limitar cuántas veces suena evita que se vuelva una pared de ruido.
'use strict';
// nombre del archivo → dónde está (al empaquetar en un solo HTML se reemplaza por los datos).
const SFX_RUTAS = globalThis.SFX_DATOS || (() => {
  const bh = (n) => `../../../boxhead/sfx/${n}-1.mp3`, pk = (n) => `../../../prokingdoms/sfx/${n}.mp3`, ye = (n) => `../../../yemas2/sonidos/${n}-1.mp3`;
  return {
    golpeRecibido: 'sonidos/golpe-recibido.mp3',
    impacto: bh('impacto'), hit: pk('hit'), zas: ye('zas'), muere: bh('muere'), baja: bh('baja'), revienta: ye('revienta'), bajaDiablo: bh('bajaDiablo'),
    explosion: ye('explosion'), boom: bh('boom'), jefe: bh('jefe'), pompa: ye('pompa'), magia: pk('magia'), recoge: bh('recoge'), mejora: bh('mejora'),
    nivel: pk('level'), premio: bh('premio'), quest: pk('quest'), latido: ye('latido'), dolor: bh('dolor'), campana: pk('campana'), rayo: ye('rayo'),
    trueno: ye('trueno'), fuego: pk('fuego'), rebote: bh('rebote'), pon: bh('pon'), lanza: bh('lanza'), acido: bh('acido'), arrow: pk('arrow'),
    racha: bh('racha'), derrota: pk('derrota'), cuerno: pk('cuerno'), event: pk('event'), aviso: bh('avisoCombo'), espada: pk('espada'),
  };
})();
// Qué suena para cada cosa del juego:  [archivos posibles, volumen, tono, cada cuántos segundos como mucho, duración máx]
const SFX_USO = {
  // golpe normal: sin sonido (pasaba cientos de veces por minuto y era puro ruido)
  critico:    [['hit'], 0.18, 1.3, 0.3, 0.15],
  muerte:     [['pompa'], 0.08, 0.62, 0.5, 0.1],
  muerteG:    [['hit'], 0.45, 0.8, 0.3, 0.3],
  jefeMuerto: [['explosion'], 0.9, 0.9, 0.3, 2.6],
  jefe:       [['jefe'], 0.8, 0.9, 1, 1.9],
  titan:      [['cuerno'], 0.75, 0.75, 2, 3.5],
  gema:       [['pon'], 0.09, 1, 0.17, 0.12],
  nivel:      [['nivel'], 0.65, 1, 0.3, 1],
  elegir:     [['mejora'], 0.5, 1.1, 0.1, 0.7],
  cofre:      [['quest'], 0.7, 1, 0.5, 1.5],
  premio:     [['premio'], 0.6, 1, 0.3, 0.7],
  comer:      [['recoge'], 0.55, 1, 0.2, 0.7],
  iman:       [['magia'], 0.55, 1.2, 0.3, 1.3],
  bomba:      [['boom'], 0.9, 0.85, 0.2, 0.9],
  estallido:  [['boom'], 0.35, 1.25, 0.18, 0.6],
  latido:     [['latido'], 0.7, 1, 0.9, 0.7],
  herida:     [['golpeRecibido'], 0.5, 1, 0.7, 0.2],
  alarma:     [['aviso'], 0.4, 1, 1.5, 1.2],
  aviso:      [['campana'], 0.35, 1.3, 1, 0.8],
  listo:      [['premio'], 0.35, 1.5, 1, 0.5],
  poder:      [['trueno'], 0.8, 1.1, 0.3, 1.8],
  racha:      [['racha'], 0.5, 1, 0.5, 0.5],
  derrota:    [['derrota'], 0.8, 1, 1, 2.5],
  record:     [['quest'], 0.75, 1.2, 1, 1.5],
  // armas: la propia del héroe y las compartidas
  rayo:       [['rayo'], 0.16, 1.35, 0.3, 0.25],
  gravedad:   [['magia'], 0.18, 0.6, 0.6, 0.7],
  arpegio:    [['campana'], 0.09, 2, 0.35, 0.25],
  baston:     [['lanza'], 0.28, 0.85, 0.3, 0.4],
  radio:      [['acido'], 0.14, 1.1, 0.6, 0.5],
  lanza:      [['lanza'], 0.3, 1.25, 0.3, 0.4],
  aspides:    [['acido'], 0.16, 1.6, 0.4, 0.3],
  arco:       [['arrow'], 0.22, 1.1, 0.3, 0.4],
  // Tesla
  bobina:     [['rayo'], 0.12, 0.8, 0.9, 0.3],
  motor:      [['magia'], 0.2, 0.7, 0.8, 0.7],
  paloma:     [['rebote'], 0.07, 1.9, 0.9, 0.15],
  torre:      [['rayo', 'trueno'], 0.25, 0.9, 0.8, 0.5],
  // Einstein
  foton:      [['magia'], 0.18, 1.9, 0.6, 0.35],
  reloj:      [['pon'], 0.22, 0.7, 1, 0.5],
  masa:       [['lanza'], 0.25, 0.55, 0.8, 0.5],
  supernova:  [['trueno'], 0.3, 0.8, 1.5, 1.2],
  // Mozart
  diapason:   [['campana'], 0.18, 0.8, 0.8, 0.7],
  arpa:       [['campana'], 0.12, 1.5, 0.6, 0.35],
  campanas:   [['campana'], 0.15, 2.3, 0.8, 0.3],
  lacrimosa:  [['campana'], 0.25, 0.6, 0.9, 1.2],
  // Sun Wukong
  nube:       [['zas'], 0.22, 0.8, 0.8, 0.5],
  pelos:      [['pon'], 0.18, 1.8, 0.7, 0.2],
  pilar:      [['lanza'], 0.35, 0.5, 0.8, 0.6],
  transformaciones: [['zas', 'pon'], 0.3, 0.8, 1, 0.6],
  // Marie Curie
  probeta:    [['rebote'], 0.16, 1.4, 0.6, 0.3],
  rayosx:     [['magia'], 0.15, 1.4, 1, 0.8],
  petite:     [['cuerno'], 0.18, 1.8, 1.5, 0.5],
  meltdown:   [['acido'], 0.25, 0.6, 1, 0.8],
  // Juana de Arco
  estandarte: [['campana'], 0.2, 0.65, 1, 0.9],
  espadas:    [['espada'], 0.22, 1.1, 0.6, 0.4],
  voces:      [['magia'], 0.18, 1.6, 0.8, 0.5],
  orleans:    [['quest'], 0.22, 0.8, 1.5, 1.2],
  // Cleopatra
  escarabajo: [['rebote'], 0.1, 2.2, 0.8, 0.12],
  espejo:     [['fuego'], 0.16, 1.4, 0.8, 0.6],
  arena:      [['fuego'], 0.14, 0.7, 1, 0.9],
  plaga:      [['acido'], 0.22, 0.75, 1, 0.8],
  // Tomoe Gozen
  naginata:   [['espada'], 0.28, 0.75, 0.5, 0.4],
  tessen:     [['zas'], 0.2, 1.5, 0.6, 0.3],
  lluvia:     [['arrow'], 0.2, 0.75, 0.8, 0.8],
  danza:      [['espada', 'arrow'], 0.25, 0.9, 0.8, 0.6],
};
const FX = (() => {
  const ADORNO = (n) => n === 'muerte' || n === 'gema' || n === 'critico' || (typeof ARMAS !== 'undefined' && n in ARMAS); // sonidos que pueden faltar sin que se note
  let recientes = [];
  let ctx = null, salida = null, vol = 0.8, cadena = 0, ultimaGema = 0;
  const limite = {}, buffers = {}, ganancias = {}, inicios = {};
  const IMPORTANTE = ['herida', 'alarma', 'jefe', 'titan', 'cofre', 'nivel', 'jefeMuerto'];
  const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16];                  // las gemas seguidas suben y vuelven a empezar
  async function cargar(nombre, ruta) {                        // descarga y decodifica una grabación
    let datos;
    if (ruta.startsWith('data:')) {                             // empaquetado: viene escrito en el HTML
      const bin = atob(ruta.slice(ruta.indexOf(',') + 1));
      datos = Uint8Array.from(bin, (c) => c.charCodeAt(0)).buffer;
    } else datos = await (await fetch(ruta)).arrayBuffer();
    const b = await ctx.decodeAudioData(datos);
    let pico = 0.01;                                            // se mide el volumen para igualarlas todas
    for (const v of b.getChannelData(0)) if (Math.abs(v) > pico) pico = Math.abs(v);
    buffers[nombre] = b; ganancias[nombre] = 0.9 / pico;
    const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < pico * 0.04) i++;
    inicios[nombre] = i / b.sampleRate;                         // se salta el silencio del comienzo
  }
  function listo() {                                           // crea el audio la primera vez
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      ctx = new A(); salida = ctx.createGain(); salida.gain.value = vol * 0.5;
      const freno = ctx.createDynamicsCompressor();            // evita que se sature cuando suena mucho
      salida.connect(freno).connect(ctx.destination);
      for (const [n, r] of Object.entries(SFX_RUTAS)) cargar(n, r).catch(() => {}); // si una falla, solo queda muda
    }
    if (ctx.state === 'suspended') ctx.resume();
    return vol > 0;
  }
  return {
    preparar: listo,                                           // se llama con el primer toque: así ya están cargados
    toca(nombre) {
      const uso = SFX_USO[nombre];
      if (!uso || !listo()) return;
      const [archivos, volumen, tono, espera, max] = uso, ahora = ctx.currentTime;
      if (ahora < (limite[nombre] || 0)) return;
      const archivo = archivos[Math.floor(Math.random() * archivos.length)];
      if (!buffers[archivo]) return;
      recientes = recientes.filter((t) => ahora - t < 1);       // cuántos sonaron en el último segundo
      if (ADORNO(nombre) && recientes.length >= 6) return;  // tope: así se oye lo que importa
      recientes.push(ahora);
      limite[nombre] = ahora + espera;
      let f = tono * (0.93 + Math.random() * 0.14);             // nunca dos veces igual
      if (nombre === 'gema') {                                   // la gema va más aguda que la muerte: no se confunden
        cadena = ahora - ultimaGema < 0.5 ? (cadena + 1) % ESCALA.length : 0; ultimaGema = ahora;
        f = 1.1 * 2 ** (ESCALA[cadena] / 12);
      }
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buffers[archivo]; s.playbackRate.value = f;
      const v = volumen * ganancias[archivo];
      g.gain.setValueAtTime(v, ahora); g.gain.setValueAtTime(v, ahora + max * 0.7); g.gain.linearRampToValueAtTime(0, ahora + max);
      s.connect(g).connect(salida); s.start(ahora, inicios[archivo]); s.stop(ahora + max + 0.05);
      if (IMPORTANTE.includes(nombre) && !mudo) {               // la música baja un momento y vuelve
        MUSICA.agacha(); window.SON?.mezclar(0, musicaVol * 0.35);
        clearTimeout(this.vuelve); this.vuelve = setTimeout(() => mezcla(), 700);
      }
    },
    volumen(v) { vol = v; if (salida) salida.gain.value = v * 0.5; }, // a la mitad: que se oiga la música
  };
})();
