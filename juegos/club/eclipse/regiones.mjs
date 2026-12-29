// Cada enclave tiene un núcleo despejado, una silueta de costa y dos accesos.
// Los caminos cruzan las ensenadas por pasarelas, nunca por suelo invisible.
export const regiones = [
  [
    [
      'Astrolabio polar',
      -408,
      -1776,
      10,
      'Une las 3 estrellas en orden',
      3,
      '#93eaff',
      '#243865',
      '#50659b',
      [
        [-370, -1700, 706, 455],
        [80, -1470, 512, 360],
        [-870, -1480, 341, 396],
      ],
      [
        [-755, -1660, 115, 239],
        [143, -1830, 211, 143],
      ],
      [
        [-110, -808, -196, -1320],
        [656, -852, 369, -1407, -220, -1480],
      ],
    ],
    [
      'Bosque carmesí',
      1744,
      -376,
      8,
      'Asesta 6 críticos',
      6,
      '#ff819f',
      '#512540',
      '#96475e',
      [
        [1740, -356, 474, 790],
        [1510, -893, 404, 420],
        [1670, 238, 336, 318],
      ],
      [
        [1310, -654, 250, 142],
        [2040, 110, 156, 296],
      ],
      [
        [912, -580, 1550, -930],
        [1000, 262, 1640, 187],
      ],
    ],
    [
      'Puerto de las almas',
      656,
      1688,
      2,
      'Reúne 12 gemas',
      12,
      '#5cf9d8',
      '#153e4d',
      '#247375',
      [
        [680, 1670, 875, 434],
        [1140, 1270, 317, 477],
        [100, 1470, 377, 362],
      ],
      [
        [1060, 1860, 177, 270],
        [260, 1290, 119, 284],
      ],
      [
        [80, 840, 74, 1650],
        [899, 471, 1192, 1148],
      ],
    ],
    [
      'Bastión del ocaso',
      -1736,
      488,
      15,
      'Defiende el círculo 8 s',
      240,
      '#ffce6b',
      '#51313e',
      '#986543',
      [
        [-1690, 430, 507, 631],
        [-1360, 919, 484, 344],
        [-1820, -154, 348, 427],
      ],
      [
        [-1468, 906, 110, 209],
        [-2080, 160, 160, 140],
      ],
      [
        [-962, -180, -1806, -140],
        [-736, 410, -1157, 878],
      ],
    ],
  ],
  [
    [
      'Cumbre de escarcha',
      208,
      -1848,
      11,
      'Resiste 6 s sin recibir golpes',
      180,
      '#a9eaff',
      '#23435a',
      '#538da4',
      [
        [180, -1810, 412, 488],
        [-238, -1610, 383, 312],
        [571, -1584, 319, 439],
      ],
      [
        [510, -1880, 113, 241],
        [-160, -1400, 110, 232],
      ],
      [
        [-161, -1030, -374, -1660],
        [555, -513, 648, -1420],
      ],
    ],
    [
      'Delta de los lotos',
      1560,
      -232,
      5,
      'Recoge los 4 pétalos',
      4,
      '#ffa0df',
      '#403056',
      '#865179',
      [
        [1550, -237, 580, 420],
        [1350, -760, 301, 432],
        [1780, 205, 421, 285],
        [1240, 444, 341, 335],
      ],
      [
        [1650, 140, 258, 99],
        [1290, -555, 211, 86],
        [1915, -388, 232, 115],
      ],
      [
        [720, -414, 1190, -805, 1552, -716],
        [640, -20, 1216, 480, 1450, 321],
      ],
    ],
    [
      'Terrazas del viento',
      -440,
      1776,
      3,
      'Da una vuelta al altar',
      1,
      '#daff74',
      '#374b32',
      '#889446',
      [
        [-420, 1732, 738, 408],
        [-100, 1950, 465, 336],
        [-808, 1350, 349, 375],
      ],
      [
        [-865, 1610, 285, 75],
        [129, 1783, 271, 62],
      ],
      [
        [-415, 811, -868, 1281, -664, 1638],
        [427, 951, 95, 1500],
      ],
    ],
    [
      'Gruta del dragón',
      -1624,
      -456,
      14,
      'Usa tu poder dentro del círculo',
      1,
      '#6bfff0',
      '#113848',
      '#326c88',
      [
        [-1580, -420, 491, 736],
        [-1240, -930, 386, 320],
        [-1420, 214, 313, 460],
      ],
      [
        [-1667, -858, 169, 136],
        [-1256, -278, 181, 224],
      ],
      [
        [-668, -289, -1140, -943, -1424, -734],
        [-749, 241, -1461, 379],
      ],
    ],
  ],
  [
    [
      'Corona de obsidiana',
      -640,
      -1552,
      0,
      'Derrota a 18 enemigos',
      18,
      '#d1a0ff',
      '#352747',
      '#77558b',
      [
        [-635, -1530, 721, 482],
        [-1114, -1080, 370, 480],
        [-174, -1212, 329, 336],
      ],
      [
        [-978, -1433, 120, 245],
        [-140, -1700, 185, 131],
      ],
      [
        [-246, -593, -185, -1230],
        [-740, -358, -1173, -940, -1041, -1188],
      ],
    ],
    [
      'Fragua solar',
      1752,
      -664,
      6,
      'Usa tu secundaria en las 3 brasas',
      3,
      '#ffdd64',
      '#552825',
      '#a05d2d',
      [
        [1760, -650, 465, 605],
        [1380, -1110, 477, 293],
        [1864, -107, 412, 322],
      ],
      [
        [1472, -923, 182, 105],
        [1920, -274, 312, 77],
      ],
      [
        [626, -614, 1211, -1099, 1776, -1033],
        [1107, 69, 1864, -55],
      ],
    ],
    [
      'Salinas del fénix',
      248,
      1584,
      9,
      'Logra 8 bajas en movimiento',
      8,
      '#ff94b5',
      '#50374a',
      '#94606b',
      [
        [210, 1540, 884, 452],
        [908, 1320, 383, 397],
        [-345, 1180, 352, 316],
      ],
      [
        [-228, 1640, 234, 135],
        [653, 1340, 196, 219],
      ],
      [
        [-477, 617, -380, 1308],
        [670, 573, 1088, 1312, 747, 1614],
      ],
    ],
    [
      'Mina del trueno',
      -1840,
      384,
      1,
      'Usa tu secundaria 3 veces en el círculo',
      3,
      '#69dbff',
      '#25354c',
      '#466086',
      [
        [-1850, 377, 456, 514],
        [-1540, 777, 386, 473],
        [-1690, -156, 318, 314],
      ],
      [
        [-1910, 779, 201, 101],
        [-1708, 0, 124, 163],
      ],
      [
        [-918, 112, -1655, -190],
        [-874, 537, -1502, 1008, -1523, 491],
      ],
    ],
  ],
].map((lista, m) =>
  lista.map(([nombre, x, y, mejora, objetivo, meta, luz, suelo, piedra, costa, bahias, accesos], i) => ({
    nombre,
    x,
    y,
    mejora,
    objetivo,
    meta,
    luz,
    suelo,
    piedra,
    costa,
    bahias,
    id: 4 * m + i,
    caminos: accesos.map((r) => [...r, x, y]),
  })),
);

export const radio = 128;
import { recintos } from './costas.mjs';
export function expediciones(m, version = 7) {
  return regiones[m].map((z, i) => ({
    ...z,
    x: version >= 7 ? recintos[m][i][0] : z.x,
    y: version >= 7 ? recintos[m][i][1] : z.y,
    progreso: 0,
    marcas: 0,
    vuelta: 0,
  }));
}
export function nodos(z) {
  const n = z.meta,
    puntos = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    puntos.push({ x: z.x + 82 * Math.cos(a), y: z.y + 82 * Math.sin(a) });
  }
  return puntos;
}
const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function avanzar(j, antes, fx) {
  const t = j.t;
  if (t === j.renovacion) {
    j.regiones = expediciones(j.m, j.version);
    j.renovacion = 0;
    j.anuncio = 'Se han renovado los cuatro retos';
    j.hasta = t + 90;
  }
  const z = j.regiones.find((p) => !p.lista && distancia(p, j) <= radio);
  if (j.enclave !== z) {
    if (j.enclave) {
      const anterior = j.enclave;
      anterior.angulo = undefined;
      if (anterior.id === 4 || anterior.id === 6) anterior.progreso = 0;
    }
    j.enclave = z;
  }
  if (!z) return;
  const bajas = j.bajas - antes.bajas;
  switch (z.id) {
    case 0:
    case 5:
    case 9:
      nodos(z).forEach((p, i) => {
        if (
          z.marcas & (1 << i) ||
          distancia(p, j) > 21 ||
          (z.id === 0 && i !== z.progreso) ||
          (z.id === 9 && !j.rodar)
        )
          return;
        z.marcas |= 1 << i;
        z.progreso++;
        fx('pulso', p, 33, 12);
        j.activacion = t;
      });
      break;
    case 1:
      z.progreso += j.criticos - antes.criticos;
      break;
    case 2:
      z.progreso += j.gemasTotales - antes.gemas;
      break;
    case 3:
      z.progreso++;
      break;
    case 4:
      z.progreso = j.herida === t ? 0 : z.progreso + 1;
      break;
    case 6: {
      const a = Math.atan2(j.y - z.y, j.x - z.x);
      if (distancia(j, z) < 41) {
        z.angulo = undefined;
        z.progreso = 0;
        break;
      }
      if (z.angulo !== undefined) {
        const delta = a - z.angulo;
        z.vuelta += Math.atan2(Math.sin(delta), Math.cos(delta));
        z.progreso = Math.abs(z.vuelta) / (2 * Math.PI);
      } else z.vuelta = 0;
      z.angulo = a;
      break;
    }
    case 7:
      if (j.ultimoPoder === t) z.progreso++;
      break;
    case 8:
      z.progreso += bajas;
      break;
    case 10:
      if (j.x !== antes.x || j.y !== antes.y) z.progreso += bajas;
      break;
    case 11:
      if (j.esquiva === t) z.progreso++;
      break;
  }
  if (z.progreso < z.meta) return;
  z.lista = true;
  z.progreso = z.meta;
  j.mod[z.mejora]++;
  j.enclave = undefined;
  j.conquista = t;
  j.premio = z.mejora;
  fx('poder', z, radio, 21);
  if (j.regiones.every((p) => p.lista)) {
    j.lugares.unshift({ tipo: 'jefe', x: j.x, y: j.y, expedicion: true });
    j.renovacion = t + 2700;
  }
}
