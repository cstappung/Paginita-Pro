// Las miniaturas de 24 px sirven de reserva durante la descarga del arte.
const oro = '#ffbb42',
  crema = '#fff3bf',
  luz = '#fffdf3',
  sombra = '#211335',
  cobre = '#ab4b30';
export const colores = [
  '#ff6e58',
  '#67cbff',
  '#b6a2ff',
  '#6dffa8',
  '#ff7591',
  '#ff7b55',
  '#ffc65a',
  '#c792ff',
  '#68ee88',
  '#ed649f',
  '#5fe5ff',
  '#ffae5f',
  '#ff6a6c',
  '#92e87a',
  '#db95ff',
  '#5df8ec',
];
const cache = new Map();
// Las claves también se usan en la rueda, las cartas y la mochila.
// Guardamos los recortes a tamaño original, sin ampliar la miniatura del HUD.
export const laminas = [
  [
    'fenix',
    'ojo',
    'sol',
    'perla',
    'trofeo',
    'eclipse',
    'tambor',
    'catalizador',
    'era5',
    'era14',
    'era20',
    'era23',
  ],
  [
    'era29',
    'era32',
    'era38',
    'era44',
    'era50',
    'era53',
    'era59',
    'era68',
    'era71',
    'era77',
    'era86',
    'era89',
  ],
  [
    'era98',
    'era104',
    'era107',
    'era110',
    'era113',
    'cofre',
    'arca',
    'regalo',
    'caja',
    'maquina',
    'dado',
    'doblon',
  ],
];
async function ilustraciones(ids, k) {
  const im = new Image();
  im.src = 'legendarias' + k + '.webp';
  await im.decode();
  const filas = [0, 335, 665, 1024];
  for (const [i, id] of ids.entries()) {
    const c = document.createElement('canvas');
    c.width = c.height = 384;
    const x = (i % 4) * 384,
      y = filas[i >> 2],
      alto = filas[(i >> 2) + 1] - y;
    c.getContext('2d').drawImage(im, x, y, 384, alto, 0, Math.floor((384 - alto) / 2), 384, alto);
    cache.set(id, c);
  }
  if (k === 2) cache.set('jefe', cache.get('arca'));
}
// Cada fila enumera los dibujos de izquierda a derecha. La fila de las
// tres últimas mejoras es más ancha y se recorta con su propia división.
export const grabados = [
  [
    ['ascua', 'polvora', 'copo', 'espejo'],
    ['corona', 'espina', 'elixir', 'raiz'],
    ['pluma', 'eco', 'astro', 'colmillo'],
    ['mascara', 'hoz', 'cota', 'espuelas'],
  ],
  [
    ['yunque', 'botas', 'concha', 'flecha'],
    ['garra', 'cuarzo', 'lupa', 'prisma'],
    ['rueda', 'pendulo', 'reloj', 'onix'],
    ['portal', 'sandalias', 'contrato', 'vital'],
  ],
  [
    ['balanza', 'caliz', 'carcaj', 'papel'],
    ['linterna', 'aguijon', 'vial', 'era108'],
    ['era109', 'era111', 'era112', 'era114'],
    ['era115', 'era116', 'forja', 'altar'],
  ],
  [[0, 1, 2, 3], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15]],
  [
    ['mercader0', 'mercader1', 'mercader2', 'desafio'],
    [null, null, null, null],
    [null, 'bastion', null, 'llave'],
    ['bolsa', 'siete', 'arcaDorada'],
  ],
  [
    ['abanico', 'rosario', 'campana', 'serpiente'],
    ['tridente', 'granada', 'martillo', 'brujula'],
    ['poder0', 'poder1', 'poder2', 'poder3'],
    ['poder4', 'poder5', 'poder6', 'poder7'],
  ],
];
async function cargarGrabados(filas, k) {
  const im = new Image();
  im.src = 'grabados' + k + '.webp';
  await im.decode();
  // Algunos dibujantes apuran el margen. Los separadores caen en el
  // espacio transparente para que no aparezcan trozos del icono contiguo.
  const cortesY = [
    [0, 312, 617, 930, 1254], [0, 311, 610, 923, 1254],
    [0, 319, 625, 906, 1247], [0, 315, 620, 925, 1254],
    [0, 318, 631, 930, 1254], [0, 316, 624, 925, 1254],
  ][k];
  for (const [y, fila] of filas.entries()) {
    const alto = cortesY[y + 1] - cortesY[y];
    const limites = y === 3 && k === 3 ? [0, 363, 817, 1254]
      : y === 3 && k === 4 ? [0, 436, 790, 1254]
      : y === 0 && k === 4 ? [0, 314, 627, 942, 1128]
      : Array.from({ length: fila.length + 1 }, (_, x) => Math.round((x * im.width) / fila.length));
    for (const [x, id] of fila.entries()) {
      if (id == null) continue;
      const ancho = limites[x + 1] - limites[x];
      const lado = Math.max(ancho, alto);
      const c = document.createElement('canvas');
      c.width = c.height = lado;
      c.getContext('2d').drawImage(im, limites[x], cortesY[y], ancho, alto,
        (lado - ancho) / 2, (lado - alto) / 2, ancho, alto);
      cache.set(id, c);
    }
  }
}
export async function cargarReliquias() {
  const hojas = ['reliquias.webp', 'reliquias2.webp'];
  await Promise.all([
    ...grabados.map((filas, i) => cargarGrabados(filas, i).catch(() => {})),
    ...laminas.map((ids, i) => ilustraciones(ids, i).catch(() => {})),
    ...hojas.map(async (url, k) => {
      const im = new Image();
      im.src = url;
      await im.decode();
      const xs = k
        ? [0, 175, 341, 512, 683, 853, 1024, 1195, 1366, 1536]
        : [0, 183, 356, 524, 690, 855, 1027, 1188, 1350, 1536];
      const ys = k ? [0, 170, 341, 510, 683, 855, 1024] : [0, 177, 352, 520, 678, 838, 1024];
      for (let i = 0; i < 54; i++) {
        const c = document.createElement('canvas');
        c.width = c.height = 176;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        const x = i % 9,
          y = Math.floor(i / 9);
        g.drawImage(im, xs[x] + 1, ys[y] + 2, xs[x + 1] - xs[x] - 2, ys[y + 1] - ys[y] - 4, 0, 0, c.width, c.height);
        const id = 'era' + (54 * k + i);
        if (!cache.has(id)) cache.set(id, c);
      }
    }),
  ]);
  if (cache.has('vital')) cache.set(4, cache.get('vital'));
}
export function icono(id) {
  if (id === 'idolo') id = 'trofeo';
  if (id === 'mini') id = 'arca';
  if (cache.has(id)) return cache.get(id);
  const c = document.createElement('canvas');
  // La lira también llena el primer plano de la resurrección.
  const lado = id === 'era110' ? 64 : 24;
  c.width = c.height = lado;
  const g = c.getContext('2d');
  const r = (x, y, w, h, k) => {
    g.fillStyle = k;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const p = (x, y, k) => r(x, y, 1, 1, k);
  function linea(x, y, u, v, k, b = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))));
    for (let i = 0; i <= n; i++) r(x + ((u - x) * i) / n, y + ((v - y) * i) / n, b, b, k);
  }
  function disco(x, y, d, k) {
    for (let i = -d; i <= d; i++) {
      let a = Math.round(Math.sqrt(d * d - i * i));
      r(x - a, y + i, a * 2 + 1, 1, k);
    }
  }
  function pol(k, ...v) {
    for (let y = 0; y < lado; y++) {
      const xs = [];
      for (let i = 0; i < v.length; i += 2) {
        const x1 = v[i],
          y1 = v[i + 1],
          x2 = v[(i + 2) % v.length],
          y2 = v[(i + 3) % v.length];
        if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2)
        r(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]) + 1, 1, k);
    }
  }
  function estrella(x, y, d, k) {
    linea(x - d, y, x + d, y, k);
    linea(x, y - d, x, y + d, k);
    if (d > 2) r(x - 1, y - 1, 3, 3, k);
    p(x, y, luz);
  }
  function moneda(x, y, d) {
    disco(x, y, d, cobre);
    disco(x, y - 1, d, oro);
    disco(x, y - 1, d - 2, '#e77629');
    linea(x - d + 2, y - 3, x - 2, y - d + 1, crema, 2);
    estrella(x, y - 1, d - 3, crema);
  }
  const azul = '#64daff',
    mar = '#3968bb',
    rosa = '#ff5480',
    rojo = '#bc294f',
    mora = '#8549ce',
    lila = '#d09dff',
    verde = '#88ef68',
    bosque = '#198666',
    metal = '#a1b6db';
  function hoja(x, y, u, v, k, b) {
    linea(x, y, u, v, b, 3);
    linea(x, y, u, v, k, 2);
    linea(x, y, u, v, luz);
  }
  switch (id) {
    case 'era111': // Ficha de Tique
      disco(12, 12, 10, rojo);
      disco(12, 11, 10, rosa);
      disco(12, 11, 8, crema);
      disco(12, 11, 7, '#782d71');
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        r(11 + Math.cos(a) * 9, 10 + Math.sin(a) * 9, 2, 2, luz);
      }
      estrella(12, 11, 5, oro);
      break;
    case 'maquina':
    case 'era112': // Tragaperras de Fortuna
      r(18, 12, 4, 3, cobre);
      r(21, 6, 1, 8, crema);
      disco(21, 6, 2, rosa);
      p(20, 5, luz);
      r(3, 5, 15, 17, rojo);
      r(2, 6, 17, 13, oro);
      r(3, 7, 15, 10, sombra);
      for (const x of [4, 9, 14]) {
        r(x, 8, 4, 8, crema);
        r(x, 9, 3, 1, rojo);
        linea(x + 2, 10, x, 14, rojo);
        disco(x + 1, 4, 2, rosa);
        p(x + 1, 3, luz);
      }
      r(5, 19, 11, 2, sombra);
      r(6, 19, 7, 1, oro);
      break;
    case 'era113':
      pol(cobre, 1, 5, 7, 11, 12, 1, 17, 11, 22, 5, 19, 20, 5, 20);
      pol(oro, 1, 5, 7, 11, 12, 1, 17, 11, 22, 5, 18, 16, 5, 16);
      r(4, 17, 16, 2, crema);
      for (const x of [3, 12, 20]) estrella(x, x === 12 ? 3 : 6, 2, luz);
      disco(12, 12, 4, rojo);
      r(10, 10, 5, 1, luz);
      linea(14, 11, 11, 15, luz);
      break;
    case 'era114':
      for (const x of [4, 13]) {
        r(x, 6, 6, 13, rojo);
        r(x + 1, 4, 4, 16, rosa);
        disco(x + 3, 16, 3, cobre);
        linea(x, 6, x + 5, 12, crema, 2);
        linea(x, 12, x + 5, 6, oro, 2);
        linea(x + 5, 14, x + 8, 10, azul);
      }
      break;
    case 'era115':
      pol(bosque, 2, 10, 21, 10, 18, 19, 6, 19);
      r(3, 10, 18, 2, oro);
      r(6, 19, 12, 2, oro);
      for (let i = 0; i < 9; i++) r(11 + Math.sin(i) * 2, i, 2, 2, i % 2 ? azul : luz);
      estrella(12, 15, 3, verde);
      break;
    case 'era116':
      linea(12, 10, 4, 21, cobre, 3);
      disco(14, 9, 9, oro);
      disco(14, 9, 7, mora);
      disco(14, 9, 6, azul);
      linea(9, 10, 15, 4, luz, 2);
      estrella(17, 11, 4, luz);
      break;
    case 'mercader0':
    case 'mercader1':
    case 'mercader2': {
      const isla = Number(id.at(-1)),
        tela = [mora, bosque, rojo][isla],
        borde = [lila, verde, oro][isla];
      r(5, 8, 14, 11, tela);
      r(6, 8, 12, 7, sombra);
      r(8, 10, 2, 2, luz);
      r(14, 10, 2, 2, luz);
      if (isla === 0) {
        disco(10, 5, 5, tela);
        r(7, 3, 10, 4, borde);
        estrella(15, 5, 3, azul);
      } else if (isla === 1) {
        pol(oro, 1, 8, 12, 1, 23, 8);
        r(1, 8, 22, 1, cobre);
        linea(12, 3, 8, 7, crema);
      } else {
        pol(tela, 4, 0, 12, 5, 19, 0, 19, 8, 4, 8);
        r(5, 6, 14, 2, oro);
        estrella(12, 5, 2, rosa);
      }
      r(3, 16, 18, 6, cobre);
      r(2, 15, 20, 2, oro);
      r(5, 17, 14, 5, tela);
      for (const x of [6, 16]) r(x, 14, 2, 3, crema);
      estrella(12, 19, 3, borde);
      break;
    }
    case 'siete':
      pol(rojo, 3, 3, 21, 3, 21, 8, 14, 22, 6, 22, 14, 10, 3, 10);
      pol(rosa, 2, 2, 20, 2, 20, 7, 13, 20, 6, 20, 14, 8, 2, 8);
      r(3, 3, 14, 2, luz);
      linea(16, 7, 10, 17, crema);
      break;
    case 'era108': // Óbolo de Caronte
      disco(12, 12, 10, '#734340');
      disco(12, 11, 9, oro);
      disco(12, 11, 7, '#8f512b');
      pol(crema, 5, 12, 19, 12, 15, 16, 8, 16);
      linea(11, 5, 11, 12, oro);
      pol(azul, 13, 6, 13, 11, 18, 11);
      estrella(6, 6, 3, luz);
      break;
    case 'era109': // Granada de Perséfone
      pol(oro, 8, 1, 12, 4, 16, 1, 15, 7, 9, 7);
      disco(12, 14, 9, rojo);
      disco(13, 14, 7, crema);
      disco(13, 14, 6, '#79224a');
      for (let i = 0; i < 7; i++) {
        const x = 13 + Math.round(4 * Math.cos((i * 6.28) / 7)),
          y = 14 + Math.round(4 * Math.sin((i * 6.28) / 7));
        disco(x, y, 1, rosa);
        p(x, y - 1, luz);
      }
      linea(4, 11, 7, 7, rosa, 2);
      break;
    case 'era110': // Lira de Eurídice
      for (let i = -2; i <= 2; i++) {
        linea(32 + i * 5, 17, 32 + i * 3, 46, mar, 2);
        linea(32 + i * 5, 17, 32 + i * 3, 46, i ? azul : luz);
      }
      r(12, 15, 40, 6, '#82314a');
      r(11, 15, 42, 4, oro);
      r(13, 15, 38, 1, crema);
      for (let x = 22; x <= 42; x += 5) {
        r(x - 1, 13, 3, 8, cobre);
        r(x - 1, 13, 2, 6, crema);
        p(x, 13, luz);
      }
      for (const d of [1, -1]) {
        g.save();
        if (d < 0) {
          g.translate(64, 0);
          g.scale(-1, 1);
        }
        pol('#78234b', 6, 10, 18, 12, 15, 29, 22, 39, 32, 44, 32, 55, 20, 51, 11, 43, 6, 33, 8, 19);
        pol(cobre, 6, 10, 16, 12, 13, 28, 20, 39, 32, 44, 32, 53, 20, 48, 12, 42, 7, 32, 9, 19);
        pol(oro, 9, 16, 16, 15, 13, 31, 18, 39, 32, 45, 32, 50, 21, 46, 11, 38, 9, 32, 11, 23);
        pol(crema, 12, 18, 15, 17, 12, 31, 17, 39, 12, 36, 10, 31);
        for (let i = 0; i < 3; i++) {
          const x = 2 + 3 * i,
            y = 24 + 6 * i;
          pol(cobre, x, y, x + 12, y + 10, x + 18, y + 19, x + 6, y + 14, x, y + 5);
          pol(oro, x, y, x + 12, y + 9, x + 14, y + 14, x + 4, y + 10);
          linea(x, y, x + 7, y + 8, crema, 2);
        }
        disco(12, 12, 9, cobre);
        disco(12, 11, 8, oro);
        disco(13, 12, 6, crema);
        disco(13, 13, 5, '#a94236');
        disco(13, 12, 3, mora);
        r(11, 10, 4, 2, lila);
        estrella(8, 6, 4, luz);
        estrella(17, 39, 3, luz);
        g.restore();
      }
      pol(cobre, 16, 55, 24, 49, 40, 49, 48, 55, 48, 59, 16, 59);
      r(16, 55, 33, 2, oro);
      r(18, 54, 29, 1, crema);
      pol(oro, 32, 35, 44, 48, 32, 62, 20, 48);
      pol('#662058', 32, 37, 42, 48, 32, 60, 22, 48);
      pol(mar, 32, 39, 40, 48, 32, 58, 24, 48);
      pol(azul, 32, 39, 39, 48, 32, 53, 24, 48);
      pol(luz, 32, 39, 32, 47, 24, 48);
      linea(32, 55, 37, 50, azul);
      estrella(30, 44, 4, luz);
      break;
    case 'sandalias':
      for (let x of [3, 13]) {
        r(x, 6, 7, 14, cobre);
        r(x + 1, 4, 5, 17, oro);
        r(x, 8, 7, 2, rosa);
        linea(x, 10, x + 5, 15, rojo, 2);
        linea(x + 5, 10, x, 15, rosa, 2);
      }
      break;
    case 'contrato':
      r(5, 3, 14, 16, oro);
      r(6, 4, 12, 14, crema);
      r(4, 3, 14, 2, cobre);
      for (let y of [7, 10, 13]) r(7, y, 8, 1, cobre);
      disco(16, 17, 4, rojo);
      estrella(16, 16, 2, rosa);
      break;
    case 'tambor':
      disco(12, 12, 10, cobre);
      disco(12, 12, 9, rosa);
      disco(12, 12, 7, crema);
      disco(12, 12, 5, oro);
      for (let x of [2, 20]) {
        linea(x, 4, 10, 12, cobre, 2);
        disco(x, 4, 2, rojo);
      }
      break;
    case 'vital':
      pol(rojo, 2, 8, 6, 4, 12, 7, 18, 4, 22, 8, 12, 21);
      pol(rosa, 3, 8, 6, 5, 12, 8, 19, 5, 20, 8, 12, 18);
      r(6, 10, 12, 3, luz);
      r(11, 7, 3, 10, luz);
      break;
    case 'balanza':
      r(11, 4, 3, 17, oro);
      r(5, 20, 15, 2, cobre);
      r(3, 6, 18, 2, oro);
      for (let x of [6, 18]) {
        linea(x, 7, x - 4, 14, crema);
        linea(x, 7, x + 4, 14, crema);
        pol(oro, x - 4, 14, x + 4, 14, x, 18);
      }
      estrella(12, 5, 3, luz);
      break;
    case 'caliz':
      pol(oro, 5, 4, 19, 4, 17, 12, 13, 15, 13, 18, 18, 20, 18, 21, 6, 21, 6, 20, 11, 18, 11, 15, 7, 12);
      r(7, 5, 11, 3, rojo);
      r(8, 6, 6, 1, rosa);
      estrella(12, 11, 3, luz);
      break;
    case 'carcaj':
      for (let x of [9, 13, 17]) {
        linea(x, 2, x - 4, 12, crema, 2);
        r(x, 3, 3, 4, verde);
      }
      pol(cobre, 5, 9, 17, 10, 12, 22, 3, 20);
      r(5, 10, 12, 2, oro);
      linea(7, 13, 5, 18, oro);
      break;
    case 'papel':
      pol(rosa, 11, 2, 20, 8, 12, 18, 3, 9);
      pol(azul, 11, 2, 20, 8, 11, 9);
      pol(oro, 3, 9, 11, 9, 12, 18);
      linea(12, 18, 16, 21, crema);
      linea(11, 2, 12, 17, luz);
      break;
    case 'linterna':
      r(8, 2, 8, 20, cobre);
      disco(12, 12, 8, rojo);
      disco(12, 12, 6, rosa);
      r(10, 6, 4, 12, oro);
      r(11, 7, 2, 9, crema);
      for (let y of [4, 18]) r(6, y, 12, 2, oro);
      break;
    case 'aguijon':
      pol(bosque, 2, 8, 7, 4, 14, 7, 20, 21, 11, 13, 6, 14);
      linea(6, 4, 14, 7, verde, 2);
      linea(14, 7, 19, 19, metal);
      disco(5, 18, 2, verde);
      break;
    case 'vial':
      r(7, 2, 10, 4, cobre);
      r(8, 6, 8, 13, azul);
      disco(12, 17, 5, azul);
      disco(12, 17, 4, bosque);
      r(9, 11, 6, 7, verde);
      r(9, 7, 1, 9, luz);
      estrella(13, 14, 2, luz);
      break;
    case 'catalizador':
      for (let i of [0, 1, 2]) {
        const x = 11 + 7 * Math.sin(i * 2.094),
          y = 12 - 7 * Math.cos(i * 2.094);
        linea(11, 12, x, y, metal, 3);
        disco(x, y, 4, bosque);
        disco(x, y - 1, 3, verde);
      }
      disco(11, 12, 5, mora);
      estrella(11, 12, 4, lila);
      break;
    case 'cota':
      pol(mar, 3, 7, 8, 3, 12, 6, 16, 3, 21, 7, 19, 13, 17, 12, 18, 21, 6, 21, 7, 12, 4, 13);
      for (let x of [5, 15]) {
        r(x, 5, 4, 7, metal);
        r(x, 6, 4, 2, luz);
      }
      for (let y of [10, 14, 18]) {
        linea(8, y, 12, y + 2, azul);
        linea(12, y + 2, 16, y, metal);
      }
      estrella(12, 10, 3, oro);
      break;
    case 'espuelas':
      pol(cobre, 4, 3, 12, 3, 12, 13, 18, 16, 17, 20, 4, 20);
      r(4, 4, 8, 3, oro);
      r(4, 13, 9, 2, oro);
      for (let i of [-1, 1]) linea(13, 9 + i * 4, 21, 9 - i * 4, oro);
      estrella(17, 9, 5, crema);
      break;
    case 'yunque':
      pol(mar, 2, 6, 22, 6, 20, 12, 16, 12, 15, 16, 19, 18, 19, 20, 6, 20, 6, 18, 10, 16, 9, 12, 6, 12);
      r(2, 6, 20, 4, metal);
      r(3, 6, 18, 1, luz);
      r(6, 18, 13, 2, metal);
      estrella(16, 6, 3, oro);
      break;
    case 'botas':
      for (let x of [2, 12]) {
        r(x, 6, 7, 14, mar);
        r(x, 15, 10, 5, azul);
        r(x, 5, 8, 3, verde);
        r(x + 2, 9, 1, 6, luz);
        r(x, 19, 10, 2, bosque);
      }
      break;
    case 'concha':
      for (let i = -3; i <= 3; i++) {
        let x = 11 + i * 3,
          y = 3 + i * i;
        disco(x, y, 2, rosa);
        linea(x, y, 11, 19, rosa, 3);
        linea(x, y, 11, 18, crema);
      }
      r(8, 19, 9, 2, oro);
      break;
    case 'perla':
      disco(12, 13, 9, bosque);
      disco(12, 12, 8, azul);
      disco(11, 11, 7, '#e5d6ff');
      disco(10, 10, 5, luz);
      estrella(18, 5, 4, crema);
      break;
    case 'flecha':
      hoja(3, 20, 11, 12, crema, cobre);
      hoja(10, 10, 16, 4, oro, cobre);
      pol(rosa, 11, 4, 21, 2, 19, 12);
      linea(14, 5, 19, 3, crema);
      r(3, 15, 3, 6, rosa);
      r(3, 19, 6, 3, rojo);
      break;
    case 'garra':
      for (let i of [0, 5, 10]) {
        pol(rojo, 3 + i, 3, 10 + i, 12, 8 + i, 21, 6 + i, 12);
        linea(3 + i, 3, 8 + i, 12, crema);
        linea(8 + i, 12, 8 + i, 18, rosa);
      }
      break;
    case 'trofeo':
      for (let x of [6, 17]) {
        disco(x, 9, 4, oro);
        disco(x, 9, 2, sombra);
      }
      pol(cobre, 5, 4, 19, 4, 17, 13, 13, 16, 13, 18, 18, 19, 18, 21, 6, 21, 6, 19, 11, 18, 11, 16, 7, 13);
      pol(oro, 5, 4, 19, 4, 16, 12, 12, 15, 8, 12);
      r(5, 4, 15, 2, crema);
      estrella(10, 9, 3, luz);
      break;
    case 'cuarzo':
    case 'onix':
    case 'forja': {
      const clara = id === 'cuarzo' ? azul : id === 'forja' ? '#56ffea' : lila;
      const oscura = id === 'cuarzo' ? mar : id === 'forja' ? '#117586' : '#362355';
      pol(oscura, 12, 2, 20, 10, 12, 22, 4, 10);
      pol(clara, 12, 2, 12, 19, 5, 10);
      pol(luz, 12, 2, 10, 10, 5, 10);
      linea(13, 4, 18, 10, clara);
      if (id === 'forja') {
        r(3, 20, 18, 2, oro);
        r(5, 17, 14, 3, bosque);
        estrella(12, 11, 3, luz);
      }
      if (id === 'onix') estrella(16, 10, 3, rosa);
      break;
    }
    case 'lupa':
      hoja(4, 19, 11, 12, oro, cobre);
      disco(14, 9, 7, mora);
      disco(14, 9, 6, oro);
      disco(14, 9, 5, mar);
      disco(13, 8, 4, azul);
      estrella(12, 8, 3, luz);
      break;
    case 'prisma':
      for (let i = 0; i < 6; i++) {
        const x = 12 + Math.cos(i * 1.047) * 6,
          y = 12 + Math.sin(i * 1.047) * 6;
        disco(x, y, 4, [rosa, oro, verde, azul, mar, lila][i]);
      }
      estrella(12, 12, 5, luz);
      break;
    case 'rueda':
      for (let i = 0; i < 8; i++) r(10 + 8 * Math.cos(i * 0.785), 10 + 8 * Math.sin(i * 0.785), 4, 4, oro);
      disco(12, 12, 8, cobre);
      disco(12, 12, 7, oro);
      disco(12, 12, 5, cobre);
      disco(12, 12, 3, sombra);
      estrella(8, 7, 3, luz);
      break;
    case 'pendulo':
      r(3, 3, 18, 2, cobre);
      r(3, 3, 18, 1, crema);
      linea(12, 4, 7, 16, oro, 2);
      disco(12, 5, 2, oro);
      moneda(7, 17, 4);
      linea(14, 20, 20, 14, azul);
      break;
    case 'reloj':
      disco(12, 12, 10, cobre);
      disco(12, 12, 9, oro);
      disco(12, 12, 7, crema);
      linea(12, 6, 12, 12, sombra, 2);
      linea(12, 12, 8, 14, sombra);
      linea(20, 6, 14, 13, rojo, 2);
      linea(14, 13, 17, 15, rojo);
      linea(17, 15, 13, 20, rojo);
      break;
    case 'portal':
      for (let i = 0; i < 83; i++) {
        let t = i * 0.19,
          d = i * 0.113;
        r(11 + Math.cos(t) * d, 11 + Math.sin(t) * d, 2, 2, i % 8 ? mora : azul);
      }
      estrella(17, 6, 4, lila);
      break;
    case 'eclipse':
      disco(12, 12, 10, oro);
      disco(12, 12, 9, crema);
      disco(13, 11, 8, '#362054');
      disco(14, 10, 6, sombra);
      estrella(5, 16, 4, luz);
      break;
    case 'abanico':
      pol(rojo, 2, 12, 4, 6, 10, 3, 17, 4, 22, 10, 12, 20);
      for (let x = 3; x < 22; x += 3)
        linea(x, 5 + Math.round((x - 12) ** 2 * 0.07), 12, 19, x % 2 ? rosa : crema);
      disco(12, 19, 2, oro);
      break;
    case 'rosario':
      for (let i = 0; i < 12; i++) {
        const a = 0.5236 * i;
        disco(12 + Math.cos(a) * 8, 10 + Math.sin(a) * 6, 2, i % 3 ? rojo : oro);
      }
      estrella(12, 17, 4, crema);
      break;
    case 'campana':
      disco(12, 5, 3, cobre);
      disco(12, 19, 2, oro);
      pol(oro, 4, 17, 6, 14, 7, 7, 12, 4, 17, 7, 18, 14, 20, 17);
      r(4, 16, 17, 2, cobre);
      r(8, 9, 2, 6, crema);
      estrella(15, 7, 3, luz);
      break;
    case 'serpiente':
      for (let i = 0; i < 18; i++) {
        const x = 11 + 5 * Math.sin(i * 0.42);
        disco(x, 20 - i, 2, bosque);
        r(x, 19 - i, 2, 2, verde);
      }
      r(10, 3, 10, 5, verde);
      p(17, 5, sombra);
      linea(19, 7, 22, 9, rosa);
      break;
    case 'tridente':
      hoja(11, 4, 11, 20, azul, mar);
      for (const x of [5, 17]) {
        hoja(x, 4, x, 10, azul, mar);
        hoja(x, 10, 11, 13, azul, mar);
      }
      estrella(12, 13, 3, oro);
      break;
    case 'granada':
      disco(11, 14, 8, mar);
      disco(11, 14, 6, sombra);
      r(8, 5, 6, 3, metal);
      linea(12, 5, 17, 4, oro, 2);
      estrella(18, 5, 4, rosa);
      estrella(8, 11, 2, luz);
      break;
    case 0: // Furia
      linea(4, 18, 9, 13, cobre, 3);
      r(3, 18, 4, 3, oro);
      pol(rosa, 7, 13, 16, 4, 21, 3, 20, 8, 11, 17);
      pol(rojo, 9, 15, 21, 3, 20, 8, 11, 17);
      linea(8, 13, 16, 5, crema, 2);
      linea(5, 11, 12, 18, oro, 2);
      estrella(9, 15, 2, luz);
      estrella(18, 4, 3, luz);
      break;
    case 1: // Compás
      pol(mar, 5, 5, 18, 5, 16, 10, 13, 12, 17, 16, 18, 20, 5, 20, 7, 16, 10, 12, 6, 9);
      pol(azul, 7, 5, 16, 5, 15, 9, 11, 13, 8, 9);
      linea(7, 6, 11, 10, luz);
      pol(oro, 6, 19, 11, 14, 17, 19);
      r(11, 10, 1, 5, crema);
      for (let y of [3, 19]) {
        r(4, y, 16, 3, cobre);
        r(4, y, 15, 2, oro);
        r(6, y, 6, 1, crema);
      }
      break;
    case 2: // Órbita
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const v = (x, y) => [11 + x * Math.cos(a) - y * Math.sin(a), 11 + x * Math.sin(a) + y * Math.cos(a)];
        pol(lila, ...v(-2, 0), ...v(-2, -7), ...v(4, -10), ...v(1, -6), ...v(2, 1));
        linea(...v(-2, -7), ...v(4, -10), luz);
      }
      disco(11, 11, 4, mora);
      estrella(11, 11, 3, crema);
      break;
    case 3:
      pol(bosque, 4, 6, 12, 6, 14, 13, 20, 15, 21, 19, 6, 19, 7, 13);
      pol(verde, 5, 5, 12, 5, 12, 13, 17, 15, 8, 15);
      r(4, 5, 10, 3, oro);
      r(6, 18, 15, 2, oro);
      for (let i = 0; i < 3; i++) linea(2, 8 + i * 2, 8, 10 + i * 2, i === 0 ? luz : azul, 2);
      break;
    case 4:
      disco(7, 8, 5, rojo);
      disco(16, 8, 5, rojo);
      pol(rojo, 2, 9, 21, 9, 12, 21);
      disco(7, 7, 4, rosa);
      disco(16, 7, 4, rosa);
      pol(rosa, 3, 8, 20, 8, 11, 18);
      r(5, 5, 3, 2, luz);
      estrella(16, 10, 3, crema);
      break;
    case 5:
      disco(12, 13, 8, rojo);
      r(4, 4, 17, 10, rosa);
      disco(12, 13, 4, sombra);
      r(8, 3, 9, 10, sombra);
      for (const x of [4, 17]) {
        r(x, 3, 4, 5, metal);
        r(x, 3, 2, 4, luz);
      }
      linea(5, 10, 5, 14, crema);
      linea(6, 15, 8, 17, crema);
      estrella(12, 7, 3, oro);
      break;
    case 6:
    case 'sol':
      for (let i = 0; i < 8; i++) {
        const a = i * 0.7854;
        linea(11, 11, 11 + Math.cos(a) * 9, 11 + Math.sin(a) * 9, oro, 2);
      }
      disco(12, 12, 6, id === 6 ? rosa : cobre);
      disco(11, 11, 5, oro);
      if (id === 6) estrella(11, 11, 5, luz);
      else {
        disco(11, 11, 3, crema);
        r(10, 10, 2, 2, luz);
      }
      break;
    case 7:
      pol(mora, 4, 16, 11, 3, 18, 16);
      r(3, 16, 17, 4, mora);
      r(6, 14, 11, 4, lila);
      pol(lila, 8, 12, 11, 3, 14, 12);
      r(10, 5, 3, 6, luz);
      estrella(5, 7, 2, oro);
      estrella(17, 10, 3, crema);
      r(5, 18, 13, 1, oro);
      break;
    case 8:
      for (const [x, y] of [
        [8, 7],
        [15, 7],
        [8, 14],
        [15, 14],
      ]) {
        disco(x, y, 4, bosque);
        disco(x - 1, y - 1, 3, verde);
        r(x - 2, y - 2, 2, 1, crema);
      }
      linea(12, 12, 16, 20, verde, 2);
      estrella(11, 10, 3, oro);
      break;
    case 9:
      for (const d of [-1, 1]) {
        const x = 11;
        pol(mora, x, 12, x + 5 * d, 6, x + 10 * d, 5, x + 8 * d, 14, x + 6 * d, 12, x + 4 * d, 16);
        linea(x + 3 * d, 9, x + 9 * d, 5, rosa);
      }
      pol(rosa, 11, 7, 16, 14, 14, 19, 9, 19, 7, 14);
      r(9, 14, 2, 3, luz);
      break;
    case 10:
      for (let i = 0; i < 3; i++)
        linea(3 + i * 3, 11 + i * 3, 13 + i * 3, 2 + i * 3, i === 1 ? luz : azul, 2);
      disco(8, 15, 6, mar);
      disco(7, 14, 5, azul);
      estrella(7, 14, 4, luz);
      break;
    case 12:
      pol(rojo, 2, 2, 10, 9, 15, 9, 22, 2, 19, 15, 16, 16, 16, 21, 8, 21, 8, 16, 5, 15);
      disco(12, 11, 7, rosa);
      r(7, 10, 10, 7, crema);
      r(7, 10, 4, 4, sombra);
      r(14, 10, 4, 4, sombra);
      r(10, 15, 1, 4, sombra);
      r(13, 15, 1, 4, sombra);
      estrella(11, 6, 2, oro);
      break;
    case 13:
      linea(12, 12, 8, 21, bosque, 2);
      for (const [x, y] of [
        [8, 7],
        [16, 7],
        [8, 15],
        [16, 15],
      ]) {
        disco(x, y, 4, bosque);
        disco(x, y - 1, 3, verde);
        r(x - 2, y - 3, 2, 2, crema);
      }
      estrella(12, 11, 3, oro);
      break;
    case 14:
      for (const x of [3, 11, 19]) {
        const y = x === 11 ? 2 : 6;
        linea(11, 20, x, y + 4, mora, 2);
        linea(11, 18, x, y + 3, lila);
        pol(rosa, x, y, x + 4, y + 6, x - 3, y + 6);
        linea(x, y + 1, x, y + 4, crema);
      }
      estrella(11, 19, 2, luz);
      break;
    case 15:
      r(2, 8, 20, 8, mar);
      r(5, 5, 14, 14, metal);
      r(7, 6, 10, 12, mora);
      disco(12, 11, 5, mar);
      disco(12, 11, 3, azul);
      estrella(12, 10, 2, luz);
      r(2, 17, 3, 3, azul);
      r(19, 17, 3, 3, azul);
      r(10, 19, 4, 3, azul);
      break;
    case 11:
      for (let i = 0; i < 4; i++) {
        r(3 + i * 4, 6 - Math.min(i, 2), 4, 10, cobre);
        r(3 + i * 4, 5 - Math.min(i, 2), 3, 7, oro);
        r(3 + i * 4, 6 - Math.min(i, 2), 2, 2, crema);
      }
      r(6, 12, 13, 7, cobre);
      r(6, 18, 13, 3, oro);
      r(13, 10, 8, 5, oro);
      r(14, 11, 5, 1, luz);
      break;
    case 'ascua':
      pol(rojo, 4, 16, 5, 8, 9, 12, 13, 2, 18, 9, 19, 17, 15, 21, 8, 21);
      pol(oro, 7, 17, 9, 13, 11, 15, 14, 8, 17, 17, 13, 21, 9, 20);
      estrella(12, 17, 3, crema);
      break;
    case 'polvora':
      linea(11, 8, 15, 3, oro, 2);
      disco(10, 14, 7, '#494467');
      r(7, 6, 7, 3, metal);
      linea(5, 14, 8, 11, metal, 2);
      estrella(17, 5, 4, oro);
      r(10, 14, 4, 3, rosa);
      break;
    case 'fenix':
      for (let d of [-1, 1])
        for (let i = 0; i < 3; i++)
          linea(11, 11 + i, 11 + (9 - i * 2) * d, 3 + i * 5, [oro, rosa, rojo][i], 2);
      pol(oro, 8, 8, 15, 7, 12, 12, 14, 18, 9, 22, 11, 15);
      r(10, 8, 3, 2, luz);
      break;
    case 'copo':
      for (let i = 0; i < 6; i++) {
        let a = (i * Math.PI) / 3;
        const v = (d, b) => [11 + d * Math.cos(a + b), 11 + d * Math.sin(a + b)];
        linea(11, 11, ...v(9, 0), azul, 2);
        for (const b of [-0.33, 0.33]) linea(...v(5, 0), ...v(8, b), azul);
      }
      estrella(12, 12, 3, luz);
      break;
    case 'espejo':
      linea(5, 19, 11, 13, oro, 3);
      disco(13, 9, 7, oro);
      disco(13, 9, 5, mar);
      disco(12, 8, 4, azul);
      linea(9, 10, 14, 5, luz, 2);
      estrella(17, 12, 3, luz);
      break;
    case 'corona':
      pol(mar, 3, 7, 8, 12, 12, 3, 16, 12, 21, 7, 18, 19, 6, 19);
      pol(azul, 3, 7, 8, 12, 12, 3, 16, 12, 21, 7, 17, 15, 7, 15);
      r(6, 17, 13, 2, oro);
      estrella(12, 12, 3, luz);
      break;
    case 'espina':
      pol(bosque, 3, 21, 8, 8, 20, 3, 18, 10, 14, 10, 15, 13, 6, 19);
      pol(verde, 4, 19, 8, 8, 20, 3);
      linea(4, 19, 15, 8, luz);
      break;
    case 'elixir':
      disco(12, 15, 6, bosque);
      disco(12, 14, 5, verde);
      r(9, 4, 7, 7, azul);
      r(8, 4, 9, 2, luz);
      r(10, 2, 5, 3, cobre);
      r(8, 12, 2, 4, luz);
      estrella(14, 15, 2, crema);
      break;
    case 'raiz':
      for (const d of [-1, 1]) {
        linea(11, 10, 11 + 7 * d, 4, verde, 3);
        linea(11, 14, 11 + 4 * d, 19, oro, 2);
      }
      disco(11, 13, 5, cobre);
      disco(11, 12, 4, oro);
      r(8, 11, 2, 2, sombra);
      r(12, 11, 2, 2, sombra);
      linea(11, 8, 11, 2, bosque, 2);
      break;
    case 'pluma':
      pol(mora, 4, 18, 8, 7, 18, 2, 20, 8, 15, 13, 13, 12, 13, 15);
      pol(lila, 4, 18, 8, 7, 18, 2);
      linea(3, 20, 16, 6, luz);
      linea(7, 10, 10, 9, luz);
      break;
    case 'eco':
      for (const x of [7, 15]) hoja(x, 4, x, 11, lila, mora);
      linea(8, 12, 15, 12, lila, 3);
      hoja(11, 13, 11, 19, oro, cobre);
      for (const x of [3, 20]) r(x, 6, 1, 4, azul);
      break;
    case 'ojo':
      pol(lila, 1, 12, 9, 6, 15, 6, 22, 12, 15, 17, 9, 17);
      disco(12, 11, 5, mora);
      disco(12, 11, 3, sombra);
      estrella(12, 11, 2, azul);
      r(11, 2, 2, 3, oro);
      r(11, 18, 2, 3, oro);
      break;
    case 'doblon':
      moneda(12, 13, 9);
      break;
    case 'astro':
      disco(12, 12, 8, oro);
      disco(12, 12, 6, mar);
      linea(7, 17, 16, 6, crema, 2);
      linea(7, 7, 17, 17, azul);
      estrella(12, 12, 3, luz);
      r(10, 2, 5, 2, oro);
      break;
    case 'colmillo':
      pol(metal, 4, 4, 18, 4, 17, 13, 7, 21, 10, 11);
      pol(luz, 4, 4, 14, 4, 14, 11, 7, 21, 10, 11);
      r(4, 4, 14, 3, rosa);
      disco(17, 18, 2, rojo);
      break;
    case 'mascara':
      pol(mora, 3, 4, 8, 9, 16, 9, 20, 4, 19, 16, 12, 21, 4, 16);
      pol(rosa, 3, 4, 8, 9, 16, 9, 20, 4, 18, 14, 12, 18, 5, 14);
      linea(6, 10, 9, 12, sombra, 2);
      linea(14, 12, 17, 10, sombra, 2);
      r(11, 15, 2, 2, luz);
      break;
    case 'hoz':
      linea(4, 19, 16, 5, cobre, 3);
      linea(4, 19, 16, 5, oro);
      pol(rosa, 3, 4, 13, 3, 20, 8, 21, 18, 16, 11, 10, 7);
      linea(4, 4, 13, 4, crema);
      linea(19, 11, 20, 16, luz);
      break;
    case 'bastion':
      pol(mar, 3, 5, 12, 2, 20, 5, 19, 15, 12, 22, 5, 16);
      pol(azul, 4, 6, 11, 3, 11, 20, 6, 14);
      r(10, 6, 3, 11, crema);
      r(7, 9, 9, 3, crema);
      break;
    case 'desafio':
      disco(12, 10, 8, rojo);
      disco(12, 9, 7, crema);
      r(8, 15, 9, 5, crema);
      for (const x of [7, 14]) r(x, 9, 4, 4, sombra);
      for (const x of [10, 13]) r(x, 17, 1, 4, sombra);
      linea(7, 7, 10, 9, rosa, 2);
      linea(16, 7, 13, 9, rosa, 2);
      break;
    case 'sobrecarga':
      pol(oro, 12, 2, 20, 2, 14, 9, 19, 9, 6, 22, 10, 14, 4, 14);
      linea(12, 4, 7, 12, crema, 2);
      estrella(15, 6, 3, luz);
      break;
    case 'caja':
      r(4, 5, 16, 16, cobre);
      r(6, 7, 12, 12, '#773c41');
      for (let x = 5; x < 20; x += 4) r(x, 6, 2, 12, cobre);
      for (const y of [5, 18]) r(4, y, 16, 2, oro);
      linea(5, 6, 17, 17, oro, 2);
      linea(5, 17, 17, 6, oro, 2);
      for (let x of [4, 18]) r(x, 5, 2, 16, '#e79650');
      break;
    case 'altar':
      r(3, 18, 18, 3, mora);
      r(6, 15, 12, 3, lila);
      r(8, 11, 8, 4, mora);
      pol(rosa, 12, 1, 17, 7, 12, 13, 7, 7);
      pol(crema, 12, 1, 12, 9, 8, 7);
      estrella(16, 5, 2, luz);
      break;
    case 'dado':
      r(5, 5, 16, 16, mora);
      r(3, 3, 16, 16, lila);
      r(4, 4, 14, 13, crema);
      for (const [x, y] of [
        [7, 7],
        [15, 7],
        [7, 14],
        [15, 14],
        [11, 10],
      ])
        disco(x, y, 1, mora);
      break;
    default: {
      const k = id === 'arca' ? lila : id === 'jefe' ? rosa : oro;
      r(2, 7, 20, 13, '#512143');
      r(4, 5, 16, 13, '#9c3943');
      r(5, 6, 14, 3, '#ce5740');
      r(5, 6, 14, 1, '#ffbd64');
      r(4, 14, 16, 2, '#d55a34');
      r(4, 17, 15, 1, '#733649');
      for (const x of [4, 17]) {
        r(x, 5, 3, 14, k);
        r(x, 6, 1, 4, crema);
      }
      r(2, 11, 20, 2, sombra);
      r(2, 10, 20, 2, k);
      r(3, 18, 18, 2, k);
      r(9, 9, 6, 7, sombra);
      r(10, 10, 4, 5, crema);
      r(11, 11, 2, 3, sombra);
      for (let x of [5, 18]) {
        p(x, 9, cobre);
        p(x, 14, cobre);
        p(x, 17, luz);
        r(x - 1, 19, 3, 2, cobre);
      }
      r(10, 10, 4, 1, luz);
      r(11, 11, 2, 2, id === 'arca' ? lila : azul);
      if (id !== 'cofre') estrella(16, 5, 4, luz);
    }
  }
  const fin = document.createElement('canvas');
  fin.width = fin.height = lado + 2;
  const f = fin.getContext('2d');
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) f.drawImage(c, x, y);
  f.globalCompositeOperation = 'source-in';
  f.fillStyle = '#100d23';
  f.fillRect(0, 0, fin.width, fin.height);
  f.globalCompositeOperation = 'source-over';
  f.drawImage(c, 1, 1);
  cache.set(id, fin);
  return fin;
}
export function copiaIcono(id) {
  const origen = icono(id),
    c = origen.cloneNode();
  c.width = c.height = Math.min(256, origen.width);
  c.getContext('2d').drawImage(origen, 0, 0, c.width, c.height);
  c.setAttribute('aria-hidden', 'true');
  return c;
}

// Siluetas propias a 16 unidades. Se trazan una vez por cambio de héroe.
const defensas = [
  'M8 0H15L10 6H14L3 16L6 9H2Z',
  'M7 0H10V2H7ZM1 5L5 3L12 4L16 8L13 12L8 14L3 12L0 9L4 6L11 6L13 8L10 11L6 10L5 8L9 9V8H4L3 9L7 12L12 10L13 8L11 6L5 5L1 7Z',
  'M5 3L14 1V12L12 14H9V11L12 10V5L7 6V14L5 16H1V13L3 12H5Z',
  'M0 10V7H3V5H5V3H10V5H12V7H15V11H13V13H6L4 15H1L4 11H10V8H7V9H9V10H5V7H11V10H13V8H11V6H5V8H2V10Z',
  'M6 7L3 2H6L8 5L10 2H13L10 7H15V10H10L13 14H10L8 11L6 14H3L6 10H1V7ZM7 7V10H9V7Z',
  'M8 0L15 3V9L13 12L8 16L3 12L1 9V3ZM8 3L4 5V9L8 13Z',
  'M6 1H13L15 4L13 7H10L8 5H12V4H6L4 6L6 8H12L14 10V13L12 15H3L1 13H10L11 11H5L1 8V5Z',
  'M2 9V5L6 1H11L14 4V1L16 3V9H10L8 7H12L10 4H7L5 6V10L7 12H12L9 15H6L3 12Z',
];
export function emblemaSecundaria(canvas, h, color) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.save();
  g.scale(canvas.width / 18, canvas.height / 18);
  g.translate(1,1);
  const forma = new Path2D(defensas[h]);
  const luz = g.createLinearGradient(0,2,0,16);
  luz.addColorStop(0,'#ffffff');
  luz.addColorStop(0.42,color);
  luz.addColorStop(1,'#80bfff');
  g.strokeStyle = '#0d0828';
  g.lineWidth = 1.5;
  g.lineJoin = 'round';
  g.stroke(forma);
  g.fillStyle = luz;
  g.fill(forma,'evenodd');
  g.restore();
}

// Para un primer plano se usa siempre el recorte maestro. El tamaño se limita
// en píxeles físicos, incluyendo el zoom animado y la densidad de pantalla.
export function presentarIcono(g, id, x, y, lado) {
  if (!(lado > 0)) return;
  const arte = icono(id);
  const {a,b,c,d} = g.getTransform();
  const escala = Math.max(Math.hypot(a,b), Math.hypot(c,d));
  const tam = Math.min(lado, arte.width / escala);
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  // A tamaño nativo se alinea con la rejilla para evitar un segundo filtrado.
  if (!b && !c && a > 0 && d > 0 && escala * tam >= arte.width - 0.001) {
    const {e,f} = g.getTransform();
    g.resetTransform();
    g.drawImage(arte, Math.round(e + a*x - arte.width/2), Math.round(f + d*y - arte.height/2));
  } else g.drawImage(arte, x - tam / 2, y - tam / 2, tam, tam);
  g.restore();
}
