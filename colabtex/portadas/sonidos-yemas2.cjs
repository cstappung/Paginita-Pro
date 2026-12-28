/* Corta los efectos grabados de Yemas 2: node portadas/sonidos-yemas2.cjs <carpeta con los mp3 originales> [solo los que empiezan así, p. ej. t-,m-]
   Cada original trae varias tomas separadas por silencio. Aquí se separan, se
   igualan de volumen, se pasan a mono y quedan en juegos/yemas2/sonidos/<nombre>-<n>.mp3;
   al final imprime la tabla que va en juegos/yemas2/js/muestras.js.
   Los originales se hicieron con ElevenLabs Sound Effects y no se guardan en el repo. */
const { spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const DE = process.argv[2], SOLO = process.argv[3]?.split(","), A = path.join(__dirname, "../../juegos/yemas2/sonidos"), HZ = 44100;
// nombre: [máximo de tomas, segundos máximos por toma, volumen en el juego, umbral en dB bajo el pico]
const QUE = {
  podrido: [5, 2, .5], corre: [5, 1.4, .55], ataca: [4, 1.4, .7], avestruz: [3, 2.4, .8], clueca: [2, 3.4, 1.3], polluelo: [4, .9, .2], cacareo: [4, 1.3, .35],
  revienta: [4, 1.2, .75], cabeza: [3, 1.1, .85], grieta: [5, .4, .22], paso: [8, .4, .15], mordida: [3, .8, .9],
  explosion: [1, 3, 1.1], puerta: [1, 2.5, .8], energia: [1, 5, .8], comprar: [1, 1.2, .5], martillo: [4, .5, .6], tabla: [3, 1.2, .7], trampa: [1, 2.5, .7], prensa: [1, 4.5, .8], sartenazo: [3, 1.1, .7],
  ambiente: [1, 30, .5],
  "t-pistola": [1, .9, .85], "t-magnum": [1, 1.4, 1.12], "t-batidora": [1, .24, .61], "t-merengue": [1, .14, .5], "t-omelet": [1, .45, .95], "t-benedictina": [1, .4, .93], "t-docena": [1, .7, 1.05],
  "t-escopeta": [1, 1.3, 1.3], "t-precision": [1, 2.2, 1.22], "t-lanzador": [1, 2, 1.15], "t-plasma": [1, .9, .88], "t-burbujera": [1, .8, 1.05], "t-centella": [1, 1.4, 1.2],
  "m-peine-fuera": [1, .5, .4], "m-peine-dentro": [1, .35, .44], "m-cerrojo-atras": [1, .3, .53], "m-cerrojo": [1, .3, .62], "m-corredera-atras": [1, .3, .45], "m-corredera": [1, .3, .53], "m-cartucho": [1, .4, .42],
  "m-bomba-atras": [1, .4, .65], "m-bomba": [1, .4, .65], "m-abre": [1, .4, .88], "m-cierra": [1, .4, .74], "m-vainas": [1, 1, .6], "m-tambor": [1, .4, .45], "m-palanca": [1, .25, .32], "m-tapa-abre": [1, .4, .52], "m-tapa": [1, .5, .7],
  "m-caja": [1, .5, .6], "m-cinta": [1, .6, .55], "m-sacar": [1, .5, .28], "m-seco": [1, .3, .3], "m-capsula-fuera": [1, .8, .75], "m-capsula-dentro": [1, .8, .6], "m-glu": [1, .8, .9], "m-chispazo": [1, .6, .9], "m-cuerda": [1, .5, .36],
};
// los golpes empiezan justo en el golpe: un disparo con 40 ms de aire delante se siente tarde
const SECO = n => /^[tm]-/.test(n) || ["cabeza", "mordida", "grieta", "martillo", "sartenazo", "paso"].includes(n);
// cortes a mano [desde, hasta, entrada] en segundos, para las tomas que salieron
// pegadas; `entrada` suaviza el comienzo de una toma sacada de la mitad de un sonido
const CORTES = {
  ataca: [[.84, 2.6], [2.86, 5.1]], avestruz: [[.62, 3], [2.9, 5.3, .18]], cacareo: [[2.26, 3], [1.68, 2.5], [2.58, 3.9]],
  polluelo: [[1.17, 1.62], [1.66, 2.12], [2.16, 2.7], [2.78, 3.58]],
  grieta: [[1.46, 1.64], [1.655, 1.86], [1.9, 2.3]], mordida: [[1.17, 1.8]], sartenazo: [[.43, 1.55]],
  paso: [[.12, .46], [1.47, 1.83], [2.39, 2.8], [3.3, 3.66], [4.29, 4.64], [5.29, 5.6], [6.22, 6.6]],
  martillo: [[1.53, 1.83], [1.84, 2.14], [2.14, 2.45], [2.45, 2.85]], tabla: [[1.34, 1.8], [3.48, 4.05]],
  energia: [[.5, 5]], trampa: [[.1, 2.45]], puerta: [[.95, 2.48, .06]],
  "t-burbujera": [[.18, .8]], "t-centella": [[.03, 1.35]],
  "m-peine-fuera": [[.2, .62]], "m-cerrojo-atras": [[.35, .56]], "m-cerrojo": [[.58, .82]], "m-corredera-atras": [[0, .17]], "m-corredera": [[.25, .5]], "m-cartucho": [[.17, .45]],
  "m-bomba-atras": [[.02, .36]], "m-bomba": [[.73, 1.12]], "m-abre": [[.33, .6]], "m-cierra": [[.4, .68]], "m-vainas": [[.19, 1.15]], "m-tambor": [[.6, .8]], "m-tapa-abre": [[.3, .65]],
  "m-caja": [[.38, .74]], "m-cinta": [[.33, .8]], "m-sacar": [[.22, .58]], "m-seco": [[0, .16]], "m-cuerda": [[0, .42]],
};
// dos gestos que salieron en una sola grabación: atrás y adelante
const ORIGINAL = { "m-cerrojo-atras": "m-cerrojo", "m-bomba-atras": "m-bomba", "m-corredera-atras": "m-corredera" };
// un disparo grabado es un pico de 5 ms y casi nada detrás: con el mismo pico se
// oía la mitad que el sintetizado. Se satura hasta que sus 100 ms más fuertes
// queden a estos dB del pico (los gestos de las manos, bastante menos)
const DENSO = n => n.startsWith("t-") ? -9 : n.startsWith("m-") ? -14 : 0;
function aprieta(y, meta) {
  const W = HZ * .1 | 0, mide = k => { let s = 0, m = 0, p = 0; const t = v => Math.tanh(v * k); for (let i = 0; i < y.length; i++) { const v = t(y[i]); p = Math.max(p, Math.abs(v)); s += v * v; if (i >= W) s -= t(y[i - W]) ** 2; m = Math.max(m, s); } return 20 * Math.log10(Math.sqrt(m / W) / p); };
  let k = .1; while (k < 9 && mide(k) < meta) k *= 1.12; const p = Math.tanh(k); for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * k) / p; return k;
}
// la puerta chirría casi en silencio antes del golpe: se comprime para que se oiga
const FILTRO = {
  puerta: ["-af", "acompressor=threshold=-32dB:ratio=5:attack=4:release=120"], "m-peine-dentro": ["-af", "highpass=f=300,highpass=f=300"], // venía con un zumbido grave debajo
  // sin cuerpo abajo sonaban a petardo
  "t-omelet": ["-af", "bass=g=7:f=130"], "t-benedictina": ["-af", "bass=g=5:f=150"], "t-batidora": ["-af", "bass=g=5:f=150"],
};
const ff = (a, input) => { const r = spawnSync("ffmpeg", ["-nostdin", "-y", "-loglevel", "error", ...a], { input, maxBuffer: 1 << 28, stdio: [input ? "pipe" : "ignore", "pipe", "pipe"] }); if (r.status) throw new Error(String(r.stderr)); return r.stdout; };
fs.mkdirSync(A, { recursive: true }); const tabla = []; let bytes = 0;
for (const [n, [max, seg, vol]] of Object.entries(QUE)) {
  if (SOLO && !SOLO.some(p => n.startsWith(p))) continue;
  const f = path.join(DE, (ORIGINAL[n] || n) + ".mp3"); if (!fs.existsSync(f)) continue;
  const b = ff(["-i", f, ...(FILTRO[n] || []), "-ac", "1", "-ar", HZ, "-f", "f32le", "-"]), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
  // volumen por tramos de 5 ms; una toma es lo que queda entre dos silencios
  const p = 220, nT = Math.floor(x.length / p), e = new Float32Array(nT); let pico = 0;
  for (let i = 0; i < nT; i++) { let m = 0; for (let k = i * p; k < (i + 1) * p; k++) m = Math.max(m, Math.abs(x[k])); e[i] = m; pico = Math.max(pico, m); }
  let tomas = [];
  if (CORTES[n]) tomas = CORTES[n].map(([a, z, e = 0]) => [a * HZ | 0, Math.min(x.length, z * HZ | 0), e * HZ | 0]);
  else if (max === 1 && !SECO(n)) tomas = [[0, x.length]];
  else {
    const alto = pico * .09, bajo = pico * .02, hueco = 24; let ini = -1, cal = 0;
    for (let i = 0; i <= nT; i++) {
      if (ini < 0) { if (i < nT && e[i] > alto) { ini = i; while (ini > 0 && i - ini < 8 && e[ini - 1] > bajo) ini--; cal = 0; } continue; }
      // un golpe nuevo y fuerte después de haber caído también corta, aunque quede cola
      const cae = i < nT && e[i] <= bajo; cal = cae ? cal + 1 : 0;
      const salto = i < nT && i - ini > 40 && e[i] > pico * .35 && Math.max(...e.subarray(i - 8, i - 1)) < e[i] * .22;
      if (i === nT || cal >= hueco || salto) { tomas.push([ini * p, (i - cal) * p]); ini = salto ? i - 1 : -1; cal = 0; }
    }
    tomas = tomas.filter(t => t[1] - t[0] > HZ * .04).map(t => [t, Math.max(...e.subarray(t[0] / p, t[1] / p))]).filter(t => t[1] > pico * .3).slice(0, max).map(t => t[0]);
  }
  tomas.forEach(([a, z, entra], i) => {
    if (SECO(n)) { let m = 0; for (let k = a; k < z; k++) m = Math.max(m, Math.abs(x[k])); let k = a; while (Math.abs(x[k]) < m * .22) k++; a = Math.max(a, k - 88); }
    const l = Math.min(z - a, seg * HZ | 0), y = x.slice(a, a + l); let m = 0; for (const v of y) m = Math.max(m, Math.abs(v));
    if (DENSO(n)) { for (let k = 0; k < l; k++) y[k] /= m; aprieta(y, DENSO(n)); m = 1; }
    const fin = n === "ambiente" ? 0 : Math.min(l * .35, HZ * .25) | 0; for (let k = 0; k < l; k++) { let g = .92 / m; if (k < 40) g *= n === "ambiente" ? 1 : k / 40; if (k < entra) g *= k / entra; if (l - k < fin) g *= (l - k) / fin; y[k] *= g; }
    const s = path.join(A, `${n}-${i + 1}.mp3`); ff(["-f", "f32le", "-ar", HZ, "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", n === "ambiente" ? "56k" : "80k", s], Buffer.from(y.buffer)); bytes += fs.statSync(s).size;
  });
  console.error(n, tomas.map(t => ((t[1] - t[0]) / HZ).toFixed(2)).join(" ")); tabla.push(`  ${/-/.test(n) ? `'${n}'` : n}: [${tomas.length}, ${vol}],`);
}
console.log(tabla.join("\n")); console.error(Math.round(bytes / 1024) + " KB");
