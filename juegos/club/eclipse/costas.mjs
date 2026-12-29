// Coordenadas en unidades del mundo. La misma malla alimenta colisión, rutas,
// minimapa y paisaje. Un camino pinta suelo existente y un puente sí une orillas.
export const recintos = [
  [
    [-104, -1776],
    [-1712, -728],
    [1560, 48],
    [-1128, 1432],
  ],
  [
    [-608, -1904],
    [1856, 1392],
    [-1728, 1160],
    [624, -1120],
  ],
  [
    [-1440, -1240],
    [1840, -488],
    [736, 1112],
    [-1912, 536],
  ],
];
export const hitos = [
  [
    [-128, -29],
    [152, -248],
    [-384, 368],
    [-760, -24],
    [-1264, -176],
    [-1584, 624],
    [-592, -1248],
    [784, -1664],
    [528, 1784],
    [720, 32],
    [-352, 1032],
    [1032, 1480],
  ],
  [
    [104, -40],
    [-224, 432],
    [-168, -552],
    [264, -856],
    [-536, -1344],
    [-1088, 736],
    [1368, 872],
    [168, 1000],
    [856, 1552],
    [-480, 1504],
    [-1512, 1632],
    [320, 432],
  ],
  [
    [112, 56],
    [-304, 232],
    [288, -144],
    [872, -136],
    [288, -720],
    [-880, -488],
    [-944, 416],
    [-184, 1144],
    [1440, 824],
    [-264, -1688],
    [-1264, 1688],
    [856, 1872],
  ],
];
export const portales = [
  { x: 1264, y: -1408 },
  { x: 1264, y: 1440 },
];

// Cada punto de una franja indica el centro y el semiancho. Los cauces del
// delta se bifurcan, mientras el camino de basalto describe una sola espira.
const delta = [
  [
    [-720, -2072, 270],
    [-512, -1680, 446],
    [-40, -1176, 540],
    [512, -1160, 433],
    [728, -870, 288],
  ],
  [
    [-300, -1152, 542],
    [-464, -680, 625],
    [-20, -104, 692],
    [112, 472, 750],
  ],
  [
    [-768, -878, 305],
    [-1184, -472, 247],
    [-1368, 136, 320],
    [-1840, 1080, 480],
    [-1496, 1712, 335],
  ],
  [
    [-1136, -336, 384],
    [-800, 184, 544],
    [-1320, 848, 420],
    [-968, 1232, 300],
  ],
  [
    [-464, 24, 547],
    [-688, 800, 470],
    [-432, 1424, 435],
    [-912, 2040, 248],
  ],
  [
    [16, 248, 636],
    [360, 1216, 514],
    [144, 1976, 364],
  ],
  [
    [600, -928, 292],
    [784, -352, 364],
    [1304, 216, 375],
    [1272, 744, 444],
    [1864, 1376, 453],
    [2072, 1752, 200],
  ],
  [
    [440, 152, 550],
    [1104, 736, 504],
    [776, 1464, 414],
    [1192, 1984, 290],
  ],
];
const canales = [
  [
    [-1080, -1544, 54],
    [-464, -995, 49],
    [-328, -608, 78],
    [-640, -176, 86],
    [-1192, 264, 84],
    [-1336, 728, 114],
    [-1192, 1280, 76],
    [-1312, 2128, 172],
  ],
  [
    [-384, -624, 58],
    [120, -752, 76],
    [384, -536, 48],
    [600, 8, 110],
    [984, 424, 84],
    [1104, 1024, 90],
    [1536, 2080, 150],
  ],
  [
    [-632, -206, 58],
    [-256, 200, 53],
    [-504, 624, 91],
    [-152, 1112, 64],
    [-208, 1704, 138],
    [-584, 2320, 188],
  ],
  [
    [-256, 196, 61],
    [392, 216, 76],
    [640, 648, 54],
    [560, 1160, 94],
    [640, 2152, 179],
  ],
  [
    [-672, 425, 50],
    [-1072, 530, 49],
    [-1384, 510, 48],
    [-1976, 294, 88],
  ],
  [
    [480, -1488, 42],
    [190, -1032, 52],
    [120, -752, 53],
  ],
  [
    [-1320, 744, 46],
    [-920, 920, 50],
    [-328, 957, 58],
  ],
  [
    [408, 1712, 52],
    [120, 1560, 46],
    [-160, 1504, 56],
  ],
  [
    [976, 688, 56],
    [1440, 512, 58],
    [1792, 568, 77],
  ],
];
const espira = [
  [-152, 0, 376],
  [424, 0, 336],
  [880, -168, 263],
  [880, -488, 265],
  [424, -808, 352],
  [-544, -808, 302],
  [-984, -368, 293],
  [-984, 456, 320],
  [-432, 1104, 288],
  [752, 1104, 427],
  [1432, 736, 308],
  [1824, 152, 322],
  [1824, -696, 400],
  [1088, -1640, 302],
  [-624, -1640, 345],
  [-1408, -1320, 375],
  [-1904, -640, 308],
  [-1904, 624, 342],
  [-1376, 1600, 274],
  [-688, 1928, 302],
  [720, 1928, 268],
  [1792, 1552, 336],
  [2144, 1080, 200],
];

export function dibujarCostas(m, mapa, indice, extension) {
  const { suelo, camino, profundidad, region } = mapa;
  const { min, max, abs, sin, cos, hypot } = Math;
  const oleaje = new Float32Array(suelo.length);
  profundidad.fill(400);
  camino.fill(100);
  function barrer(x, y, w, h, fn) {
    const finX = min(extension, x + w),
      finY = min(extension, y + h);
    for (let b = max(-extension, 8 * Math.ceil((y - h) / 8)); b <= finY; b += 8)
      for (let a = max(-extension, 8 * Math.ceil((x - w) / 8)); a <= finX; a += 8) fn(indice(a, b), a, b);
  }
  barrer(0, 0, extension, extension, (i, x, y) => {
    oleaje[i] =
      27 * sin(x * 0.013 + y * 0.007) +
      18 * cos(y * 0.033 - x * 0.02) +
      9 * sin(x * 0.051 + y * 0.063) +
      5 * cos(y * 0.104 + x * 0.093);
  });
  function ovalo(x, y, a, b, cavar = false) {
    barrer(x, y, a + 90, b + 90, (i, u, v) => {
      const d = (hypot((u - x) / a, (v - y) / b) - 1) * min(a, b) + oleaje[i] * 0.86;
      profundidad[i] = cavar ? max(profundidad[i], -d) : min(profundidad[i], d);
    });
  }
  function franja(puntos, tipo = 'tierra', ancho = 0) {
    for (let k = 1; k < puntos.length; k++) {
      const [x, y, r = ancho] = puntos[k - 1],
        [a, b, s = ancho] = puntos[k];
      const dx = a - x,
        dy = b - y,
        extra = max(r, s) + 80;
      barrer(x + dx / 2, y + dy / 2, abs(dx) / 2 + extra, abs(dy) / 2 + extra, (i, u, v) => {
        const f = max(0, min(1, ((u - x) * dx + (v - y) * dy) / (dx * dx + dy * dy)));
        const d = hypot(u - x - dx * f, v - y - dy * f) - (r + (s - r) * f);
        if (tipo === 'agua') profundidad[i] = max(profundidad[i], -d + oleaje[i] * 0.39);
        if (tipo === 'tierra') profundidad[i] = min(profundidad[i], d + oleaje[i]);
        if (tipo === 'senda') camino[i] = min(camino[i], d);
        if (tipo === 'puente' && d <= 0) {
          if (profundidad[i] > 0) suelo[i] = 2;
          else camino[i] = min(camino[i], d + ancho * 0.45);
        }
      });
    }
  }
  const paso = (p, w = 44) => franja(p, 'puente', w);
  const senda = (p, w = 20) => franja(p, 'senda', w);
  if (!m) {
    // Un arco continuo, una bahía abierta al este y el puerto insular.
    ovalo(-48, 4, 2176, 2232);
    ovalo(1352, 12, 1416, 1512, true);
    ovalo(1824, -64, 1192, 1264, true);
    ovalo(-248, -32, 636, 664);
    ovalo(1544, 48, 596, 536);
    ovalo(720, 24, 184, 184);
    ovalo(1816, 968, 200, 216);
    ovalo(1816, -416, 150, 216);
    ovalo(1400, 440, 259, 240);
    ovalo(-1992, 752, 272, 224, true);
    ovalo(-752, -1976, 192, 293, true);
    ovalo(-1632, -104, 264, 308, true);
    ovalo(-1104, 736, 186, 275, true);
    ovalo(-592, -776, 256, 200, true);
    ovalo(1568, -392, 144, 184, true);
    // Río interior y senderos concéntricos, con un desvío al embarcadero.
    const rio = [];
    for (let x = -2320; x <= 504; x += 16)
      rio.push([x, 146 + 49 * sin(x * 0.015) + 0.18 * x, 33 + 10 * cos(x * 0.023)]);
    franja(rio, 'agua');
    for (const x of [-1920, -1240, -720, -160, 232])
      paso(
        [
          [x, 0.18 * x - 28],
          [x, 0.18 * x + 308],
        ],
        34,
      );
    for (const r of [1392, 1880]) {
      const arco = [];
      for (let i = -20; i <= 20; i++) {
        const t = i * 0.105;
        arco.push([64 - r * cos(t), r * sin(t)]);
      }
      senda(arco, 24);
    }
    senda(
      [
        [-1920, -632],
        [-1704, -728],
        [-1152, -512],
        [-728, -224],
        [-160, -40],
        [304, 16],
      ],
      21,
    );
    senda(
      [
        [-168, -864],
        [-320, -432],
        [-160, -32],
        [-160, 352],
        [-552, 688],
        [-1128, 1432],
      ],
      17,
    );
    paso([
      [256, 0],
      [720, 32],
      [1184, -64],
    ]);
    paso(
      [
        [1520, 408],
        [1816, 968],
        [1264, 1440],
      ],
      36,
    );
    senda(
      [
        [1040, -48],
        [1560, 48],
        [1944, 200],
      ],
      28,
    );
    for (const p of portales) {
      ovalo(p.x, p.y, 272, 226);
      senda(
        [
          [p.x, p.y],
          [832, p.y * 1.13],
          [392, p.y * 1.3],
        ],
        26,
      );
    }
  } else if (m === 1) {
    // Desde las cabeceras se puede bajar por islas distintas, y cambiar
    // de brazo por pasarelas escalonadas antes de llegar al estuario.
    for (const f of delta) franja(f);
    for (const f of canales) franja(f, 'agua');
    paso(
      [
        [-624, 1712],
        [-1000, 1864],
        [-1456, 1600],
      ],
      38,
    );
    for (const [x, y] of [
      [-440, -448],
      [-776, 40],
      [584, -48],
      [80, -752],
      [-312, 352],
      [-400, 736],
      [-1168, 304],
      [-1304, 984],
      [-224, 1360],
      [592, 992],
      [616, 1560],
      [1144, 1024],
      [1360, 1432],
      [-656, -1176],
      [232, -1096],
    ]) {
      paso(
        [
          [x - 192, y],
          [x + 192, y],
        ],
        40,
      );
    }
    for (const [x, y] of [
      [-864, 488],
      [-688, 944],
      [-1488, 448],
      [1216, 584],
      [248, 1680],
      [88, 208],
      [-512, 16],
      [-80, -704],
    ]) {
      paso(
        [
          [x, y - 192],
          [x, y + 192],
        ],
        42,
      );
    }
    senda([
      [-576, -2128],
      [-544, -1424],
      [-80, -1200],
      [40, -424],
      [0, 0],
      [112, 416],
      [344, 960],
      [88, 1840],
    ]);
    senda(
      [
        [-1728, 1520],
        [-1712, 1080],
        [-1088, 728],
        [-840, 240],
        [-992, -416],
        [-720, -784],
      ],
      26,
    );
    senda(
      [
        [664, -1040],
        [856, -256],
        [1432, 456],
        [1392, 1008],
        [1904, 1440],
      ],
      22,
    );
    senda(
      [
        [-728, 1928],
        [-512, 1352],
        [-736, 864],
        [-808, 472],
      ],
      24,
    );
    senda(
      [
        [344, 424],
        [856, 784],
        [880, 1456],
        [1120, 1800],
      ],
      26,
    );
  } else {
    // Una ruta continua de dentro hacia fuera. Los cortes transversales
    // son pasos de riesgo y dejan visible la lava entre vueltas.
    franja(espira);
    ovalo(-168, 48, 416, 388);
    ovalo(-236, 16, 92, 92, true);
    ovalo(1032, -1760, 144, 212, true);
    ovalo(-1768, 872, 112, 156, true);
    ovalo(488, 1120, 100, 140, true);
    senda(
      espira.map(([x, y]) => [x, y]),
      28,
    );
    senda(
      [
        [-480, 8],
        [-352, -216],
        [-104, -232],
        [0, 0],
        [-168, 216],
        [-408, 144],
        [-480, 8],
      ],
      17,
    );
    for (const linea of [
      [
        [224, 0],
        [224, 1120],
      ],
      [
        [-880, 176],
        [-1904, 176],
      ],
      [
        [832, -408],
        [1824, -408],
      ],
      [
        [-376, -800],
        [-376, -1640],
      ],
      [
        [1488, 640],
        [1832, 1440],
      ],
    ])
      paso(linea, 48);
  }
  const zonas = recintos[m];
  barrer(0, 0, extension, extension, (i, x, y) => {
    if (profundidad[i] <= 0) suelo[i] = 1;
    if (!suelo[i]) return;
    // Los límites del paisaje siguen el relieve y dejan un barrio inicial.
    let mejor = (x * x + y * y) * 1.12;
    for (let k = 0; k < 4; k++) {
      const [u, v] = zonas[k];
      const d = (u - x) ** 2 + (v - y) ** 2 + oleaje[i] * 1440;
      if (d < mejor) {
        mejor = d;
        region[i] = k + 1;
      }
    }
  });
  for (const [x, y] of zonas) {
    barrer(x, y, 160, 160, (i, a, b) => {
      const r = hypot(a - x, b - y);
      if (r > 160) return;
      suelo[i] = 1;
      profundidad[i] = -20;
      camino[i] = min(abs(r - 128) - 12, abs(r - 46) - 6);
    });
  }
}

// Las cinco losas se encuentran en los pasos interiores, nunca en la senda larga.
export const respiraderos = [
  { x: 224, y: 576 },
  { x: -1424, y: 176 },
  { x: 1296, y: -408 },
  { x: -376, y: -1200 },
  { x: 1664, y: 1056 },
];
export const consejos = [
  'Esquiva en los portales azules para saltar entre las puntas de la luna.',
  'Los puentes dan velocidad y dejan raíces que atrapan a tus perseguidores.',
  'Los atajos naranjas estallan al pisarlos. Atrae a la horda y esquiva.',
];
