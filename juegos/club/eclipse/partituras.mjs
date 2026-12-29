// Cada cifra de la melodía es un grado de la escala. Las mayúsculas extienden la
// octava. Un guion sostiene la nota, un punto da aire. 16 semicorcheas por compás.
const lineas = [
  [
    '5--.8-9-A---9-8-',
    '7---5-3-2---..3-',
    '4-5-8---5--32-1-',
    '2---.3-5-2----..',
    '5--.8-9-A---C-B-',
    'A---9-8-7--.5---',
    '4-.58--.9-8-5-3-',
    '2---1-------....',
    'A---C--.A-9-8---',
    '9--.B-9-7---5---',
    '8-9-A---8--.5-3-',
    '4---.5-8-9--....',
    'C---.BA-9-8-5---',
    'A---8-5-4--.3---',
    '2-.35--.4-3-2---',
    '1-------..3-4-5-',
  ],
  [
    '3---.5-6----5-3-',
    '2--.3-2-1---..2-',
    '4---6--.8-6-5---',
    '3----.2-3-5-....',
    '6--.8-9-A--.8-6-',
    '5---.3-2----.5--',
    '4-6---8-9---6-5-',
    '3-------....2-1-',
    '8----.6-5--.3---',
    '6-8-9---6--.5---',
    '4-----5-6-5-4-2-',
    '3---2---.3-5-6--',
    'A--.9-8-6---8---',
    '9---..8-6-5-3---',
    '5---4-3-2----.3-',
    '1-----------....',
  ],
  [
    '1-.15--.4-3-2---',
    '1--.1-3-5---.4-3',
    '4-4-6---5-4-3---',
    '2--.3-2-1---..5-',
    '8-.8B--.A-9-8---',
    '7--.5-7-8---.9--',
    '6-5-4---3---2-3-',
    '1-----..1-2-3-5-',
    '8-------9-8-5---',
    'A--.9-8-7---5-7-',
    '6--.8-9-A--.C---',
    'B---A-9-8----.5-',
    '8-5-8--.9-5-9---',
    'A-6-A--.C-A-B---',
    '9-8-7-5-4-3-2---',
    '1---.1-.5--.2---',
  ],
];
// Raíz relativa al centro tonal, tercera y quinta. Las voces agudas se invierten
// para que los cambios de acorde no arrastren toda la melodía en paralelo.
const armonias = [
  [0, -2, -4, -5, 0, -2, -4, -5, 3, -2, -4, 5, 3, -4, 5, 0],
  [0, -5, -2, 0, 5, -5, -2, 0, 3, 5, -2, 0, 5, -5, -2, 0],
  [0, 0, -4, 1, 0, -2, -4, 1, -4, -2, -4, 0, 0, -4, 1, 0],
];
const escalas = [
  [0, 2, 3, 5, 7, 8, 10],
  [0, 2, 3, 5, 7, 9, 10],
  [0, 1, 3, 5, 7, 8, 10],
];
const instrumentos = ['koto', 'flauta', 'pulso'];
const bajos = [
  [0, 6, 8, 11, 14],
  [0, 3, 7, 10, 14],
  [0, 3, 6, 8, 10, 13, 14],
];
const tambores = [
  [0, 6, 8, 11],
  [0, 7, 10],
  [0, 3, 6, 8, 14],
];
export const tempos = [122, 109, 136];
export const frecuencia = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const tonica = (m) => [45, 50, 40][m];
const llamadas = [
  ['..1-5-8-B---A-9-', '8--.5-.31---2---', '..8-A-C-B--.5-8-', '9-8-5-3-2---1---'],
  ['..3-6-8-A---9-8-', '6--.4-2-3----...', '..6-8-A-C--.A-8-', '6-5-4-3-2---3---'],
  ['..8-8-9-B--.9-8-', '7---5-4-2---1---', '..B-9-8-C--.B-9-', '8-7-5-4-2---1---'],
];
const frases = lineas
  .map((grupo, m) => grupo.concat(llamadas[m]))
  .map((isla, m) =>
    isla.map((bar) =>
      Array.from(bar, (letra, k) => {
        if (letra === '.' || letra === '-') return null;
        const grado = parseInt(letra, 16) - 1;
        let duracion = 1;
        while (bar[k + duracion] === '-') duracion++;
        return [escalas[m][grado % 7] + 12 * Math.floor(grado / 7), duracion];
      }),
    ),
  );
const secciones = [0, 1, 2, 0, 3, 1, 4, 2];
// La intensidad se decide una vez al comienzo de cada compás.
export function compas(m, numero, estado, desde = 0) {
  const s = estado === 2 ? 5 : secciones[Math.floor(numero / 8) % secciones.length];
  const local = numero - desde;
  const llamada = estado === 2 && local % 8 < 2;
  const frase = llamada ? local % 8 : (numero % 8) + (s === 1 || s === 3 || s === 5 ? 8 : 0);
  const raiz = armonias[m][frase];
  const escala = escalas[m];
  const base = tonica(m);
  const mayor = escala.includes((raiz + 16) % 12);
  const tercera = mayor ? 4 : 3;
  const quinta = escala.includes((raiz + 19) % 12) ? 7 : 6;
  const acorde = [raiz, raiz + tercera, raiz + quinta, raiz + 12].map((n) => base + n + 12);
  return {
    s,
    base,
    llamada,
    nota: frases[m][llamada ? 16 + (local % 2) + (Math.floor(local / 8) % 2) * 2 : frase],
    acorde,
    bajo: base + raiz,
    numero,
    estado,
  };
}
export function interpretar(m, c, k, p, instrumento, percusion) {
  const { s, base, nota, acorde, bajo, numero, estado } = c;
  const jefe = estado === 2,
    fuerza = estado > 0,
    puente = s === 2 && !fuerza;
  const leve = puente && numero % 8 < 4;
  const paso = k / 16;
  const mel = nota[k];
  if (c.llamada && k < 2 && !nota[0]) {
    if (k === 0) percusion('aire', 0.05, -0.24);
    return;
  }
  const acento = c.llamada && !nota[0] && k === 2;
  const golpe = acento || tambores[m].includes(k);
  const fin = numero % 4 === 3;
  if (k === (c.llamada && !nota[0] ? 2 : 0)) {
    for (let i = 0; i < 3; i++) {
      const n = acorde[i] + (i === 0 ? 12 : 0);
      instrumento('cuerdas', n, 15 * p, 0.03, i === 1 ? -0.44 : 0.36);
    }
    if (numero % 8 === 0 || (jefe && numero % 4 === 0)) percusion('aire', 0.073, -0.13);
  }
  if (mel && !(leve && numero % 2 === 1)) {
    const [grado, d] = mel;
    const n = base + 24 + grado;
    const vol = [0.121, 0.122, 0.093][m] * (acento || k % 4 === 0 ? 1 : 0.87);
    instrumento(
      leve ? 'cristal' : s === 3 ? 'cuerda' : instrumentos[m],
      n,
      (d + 0.23) * p,
      vol,
      0.07,
      true,
    );
    if ((jefe || s === 4) && d >= 3) instrumento('cuerda', n - 12, d * p, 0.061, -0.24);
    if (jefe && m === 2 && (d >= 3 || (c.llamada && k >= 12)))
      instrumento('koto', n + 12, d * p, 0.06, 0.25, true);
  }
  if ((k % 4 === 2 && !leve) || (leve && k % 2 === 0) || (fuerza && k % 4 === 3)) {
    const patron =
      m === 0 ? [0, 2, 3, 1, 2, 1, 3, 2] : m === 1 ? [2, 3, 1, 2, 3, 2, 0, 1] : [0, 2, 1, 3, 0, 2, 3, 2];
    const i = patron[(Math.floor(k / 2) + numero) % 8];
    instrumento(
      m === 1 ? 'madera' : m === 2 ? 'cuerda' : 'cristal',
      acorde[i] + (leve || i === 3 ? 12 : 0),
      p * 1.56,
      leve ? 0.077 : 0.052,
      k % 8 < 4 ? -0.43 : 0.39,
      true,
    );
  }
  if ((leve && k === 0) || (!leve && (bajos[m].includes(k) || (jefe && k % 2 === 0)))) {
    const n = bajo + (k === 14 && numero % 2 ? 7 : k === 6 || k === 3 ? 12 : 0);
    instrumento('bajo', n, leve ? p * 7 : (k % 4 === 0 ? 2.6 : 1.35) * p, m === 2 ? 0.102 : 0.128, 0);
  }
  if ((golpe && !leve) || (k === 0 && leve) || (jefe && k % 4 === 0))
    percusion('bombo', m === 2 ? 0.174 : 0.196, 0);
  if (!leve && (k === 12 || k === 4)) percusion(m === 1 ? 'aro' : 'caja', m === 2 ? 0.148 : 0.124, 0.06);
  if (!leve && (k % 2 === 0 || (fuerza && k % 4 === 3)))
    percusion(
      k === 14 && numero % 2 ? 'abierto' : 'metal',
      k % 4 === 2 ? 0.049 : 0.029,
      k % 4 === 2 ? 0.29 : -0.24,
    );
  if (
    (m === 1 && (k === 3 || k === 9 || k === 15)) ||
    (m === 0 && (k === 10 || k === 15) && numero % 2 === 0) ||
    (fin && k >= 13)
  ) {
    percusion(k === 15 ? 'grave' : 'tambor', fin ? 0.114 : 0.074, paso - 0.6);
  }
  if ((s === 4 || jefe) && k % 4 === 0) instrumento('pulso', acorde[(k / 4) % 3], p * 1.5, 0.049, -0.31);
}
