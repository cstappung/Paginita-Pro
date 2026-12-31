import { dibujarCostas, hitos, portales } from './costas.mjs';
import { regiones } from './regiones.mjs';
// Coordenadas compartidas por el motor y la vista, independientes de la pantalla.
export function ruido(x, y, s) {
  let n = s ^ Math.imul(x, 19597631) ^ Math.imul(y, 58372363);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
// La misma máscara decide qué dibujar, por dónde puede andar cada actor
// y dónde pueden quedar premios. Coordenadas en celdas de ocho píxeles.
export const extension = 2432;
const N = 617,
  C = (N - 1) / 2,
  total = N * N;
const indice = (x, y) => C + Math.round(x / 8) + (C + Math.round(y / 8)) * N;
const px = (i) => ((i % N) - C) * 8,
  py = (i) => (Math.floor(i / N) - C) * 8;
const vecinos = [-1, 1, -N, N];
export const ciclo = (n, d) => n - d * Math.round(n / d);
const atlas = [];
// Los índices 3–5 conservan las partidas v2–5 y 6–8, las primeras expediciones.
function construir(clave) {
  const m = clave % 3;
  const region = new Uint8Array(total);

  const suelo = new Uint8Array(total),
    profundidad = new Float32Array(total),
    camino = new Float32Array(total);
  const { sin, cos, abs, hypot, max, min } = Math;
  if (clave < 3) dibujarCostas(m, { suelo, profundidad, camino, region }, indice, extension);
  else
    for (let i = 0; i < total; i++) {
      const x = px(i),
        y = py(i);
      if (abs(x) > 1440 || abs(y) > 1440) {
        profundidad[i] = 200;
        camino[i] = 80;
        continue;
      }
      const borde = (a, b, w, h) => (hypot((x - a) / w, (y - b) / h) - 1) * min(w, h);
      const ondula =
        sin(x * 0.024 + y * 0.009) * 20 + cos(y * 0.031 - x * 0.014) * 14 + 7 * sin(y * 0.061 + x * 0.036);
      let costa, canal, puente, ruta;
      if (m === 0) {
        // Bahía del oeste, jardín elevado y río que desemboca al sudeste.
        costa = min(
          borde(-187, -94, 518, 418),
          borde(255, 92, 391, 521),
          borde(-275, 346, 278, 214),
          borde(64, -419, 224, 231),
        );
        canal = 34 + 12 * cos(x * 0.023) - abs(y - 146 - 49 * sin(x * 0.015) - 0.18 * x);
        puente = min(abs(x + 288), abs(x + 160), abs(x - 437)) < 27;
        ruta = min(
          abs(x + 160 + 45 * sin((y - 84) * 0.011)) - 28,
          abs(y + 0.36 * x + 43 * cos(x * 0.008)) - 20,
          abs(x + 288 + 25 * sin((y - 130) * 0.018)) - 15,
          abs(x - 437) - 14,
          max(abs(x + 106) - 73, abs(y + 39) - 62),
        );
      } else if (m === 1) {
        // El río se abre en brazos alrededor de la isla de los lotos.
        costa = min(
          borde(29, -140, 361, 517),
          borde(-423, -58, 247, 396),
          borde(407, -185, 245, 264),
          borde(190, 377, 372, 253),
          borde(-268, 390, 269, 211),
        );
        canal = max(
          36 + 18 * sin(y * 0.024) - abs(x + 200 - 48 * sin(y * 0.013)),
          y < 50 ? 35 - abs(x - 230 - 49 * sin(y * 0.018)) : -90,
          40 - abs(y - 251 - 47 * sin(x * 0.018)),
        );
        puente =
          (y < 185 && min(abs(y + 241), abs(y - 12)) < 27) ||
          (y > 300 && abs(y - 422) < 31) ||
          (y > 150 && y < 348 && min(abs(x + 368), abs(x - 114), abs(x - 347)) < 22);
        ruta = min(
          abs(y + 34 * sin(x * 0.016)) - 13,
          abs(x - 114 - 64 * sin((y - 280) * 0.012)) - 17,
          abs(y + 241) - 13,
        );
      } else {
        // Costra volcánica fracturada en diagonal con una caldera interior.
        costa = min(
          borde(-28, 6, 543, 436),
          borde(370, -278, 242, 278),
          borde(-376, 368, 342, 224),
          borde(-292, -298, 201, 295),
          borde(253, 398, 252, 211),
        );
        canal = max(
          30 + sin(x * 0.038) * 9 - abs(y - 201 + 0.48 * x + 33 * sin(x * 0.017)),
          29 - abs(y + 238 + 0.28 * x + 29 * cos(x * 0.023)),
          96 - hypot(x + 294, y + 102),
        );
        puente =
          min(abs(x + 404), abs(x + 91), abs(x - 191), abs(x - 387)) < 21 && hypot(x + 294, y + 102) > 98;
        ruta = min(
          abs(x + 91 + 43 * sin(y * 0.012)) - 17,
          abs(x - 191 + 26 * cos(y * 0.016)) - 15,
          abs(y - 0.39 * x) - 21,
        );
      }
      // Sectores exteriores conectados al centro sin agrandar los píxeles.
      if (m === 0) {
        const lago = hypot(x - 615, (y + 215) * 1.25);
        costa = min(
          costa,
          borde(-675, -40, 565, 642),
          borde(300, -682, 655, 452),
          borde(720, 4, 520, 812),
          borde(47, 683, 710, 421),
        );
        canal = max(canal, min(311 - lago, hypot(x - 480, y + 150) - 210));
        puente = puente || abs(x + 861) < 28 || abs(x - 943) < 28 || (abs(x - 718) < 28 && y < 0);
        ruta = min(ruta, abs(hypot(x, y) - 824) - 22, abs(x + 861) - 19, abs(x - 943) - 18);
      } else if (m === 1) {
        costa = min(
          costa,
          borde(-56, -765, 354, 558),
          borde(592, -332, 416, 490),
          borde(-604, 24, 347, 587),
          borde(375, 799, 434, 474),
          borde(-282, 754, 407, 349),
        );
        canal = max(canal, 37 - abs(y + 663 + sin(x * 0.018) * 54), 32 - abs(y - 773 + cos(x * 0.015) * 42));
        puente =
          puente ||
          (abs(x - 109) < 25 && y < -510) ||
          (abs(x + 236) < 29 && y < -530) ||
          (y > 638 && min(abs(x - 468), abs(x + 275), abs(x - 10)) < 26) ||
          abs(y - 862) < 26;
        ruta = min(ruta, abs(x + 236) - 18, abs(y - 860) - 18, abs(x - 468) - 18);
      } else {
        const r = hypot(x + 244, (y + 123) * 1.22);
        costa = min(costa, borde(108, 13, 1158, 877), borde(-750, 331, 518, 469), borde(562, -541, 445, 430));
        canal = max(canal, 45 - abs(r - 718 - 58 * sin(Math.atan2(y + 123, x + 244) * 4)));
        puente =
          puente ||
          min(abs(x + 861), abs(x - 701), abs(x + 589), abs(x - 327)) < 25 ||
          (abs(y + 3) < 26 && abs(x) > 380) ||
          (abs(y - 470) < 24 && abs(x) > 230);
        ruta = min(ruta, abs(r - 888) - 18, abs(y - 470) - 15, abs(x + 861) - 16);
      }
      const mar = costa + ondula;
      profundidad[i] = max(mar, canal);
      suelo[i] = mar > 0 ? 0 : canal <= 0 ? 1 : puente ? 2 : 0;
      camino[i] = ruta;
    }
  if (clave >= 6) {
    // Rasterizar solo la caja envolvente de cada accidente geográfico.
    function barrer(x, y, w, h, pintar) {
      for (let a = Math.floor((x - w) / 8); a <= Math.ceil((x + w) / 8); a++)
        for (let b = Math.floor((y - h) / 8); b <= Math.ceil((y + h) / 8); b++) {
          if (abs(a * 8) > extension || abs(b * 8) > extension) continue;
          pintar(indice(a * 8, b * 8), a * 8, b * 8);
        }
    }
    for (const [k, z] of regiones[m].entries()) {
      for (const cavar of [false, true])
        for (const [x, y, w, h] of cavar ? z.bahias : z.costa) {
          barrer(x, y, w + 64, h + 64, (i, a, b) => {
            const r = (hypot((a - x) / w, (b - y) / h) - 1) * min(w, h);
            const d =
              r + 16 * sin(a * 0.037 - b * 0.016) + 21 * cos(a * 0.013 + b * 0.032) + 6 * sin(b * 0.091);
            if (d > 0) {
              if (!cavar && !suelo[i]) profundidad[i] = min(profundidad[i], d);
              return;
            }
            suelo[i] = cavar ? 0 : 1;
            region[i] = k + 1;
            profundidad[i] = cavar ? -d : d;
            camino[i] = 80;
          });
        }
      for (const linea of z.caminos) {
        for (let n = 2; n < linea.length; n += 2) {
          const x = linea[n - 2],
            y = linea[n - 1],
            dx = linea[n] - x,
            dy = linea[n + 1] - y;
          barrer(x + dx / 2, y + dy / 2, abs(dx) / 2 + 48, abs(dy) / 2 + 48, (i, a, b) => {
            const t = min(1, max(0, ((a - x) * dx + (b - y) * dy) / (dx * dx + dy * dy)));
            const d = hypot(a - x - t * dx, b - y - t * dy);
            if (d > 42) return;
            if (!suelo[i]) suelo[i] = 2;
            camino[i] = min(camino[i], d - 19);
          });
        }
      }
      barrer(z.x, z.y, 161, 161, (i, x, y) => {
        const d = hypot(x - z.x, y - z.y);
        if (d > 160) return;
        region[i] = k + 1;
        suelo[i] = 1;
        profundidad[i] = -20;
        camino[i] = min(abs(d - 128) - 12, abs(d - 46) - 6);
      });
    }
  }
  // Descarta islotes sin acceso. El relleno se ejecuta una vez por mapa.
  const conectado = new Uint8Array(total),
    cola = new Int32Array(total);
  let fin = 1;
  cola[0] = indice(0, 0);
  conectado[cola[0]] = 1;
  for (let k = 0; k < fin; k++)
    for (const v of vecinos) {
      const a = cola[k] + v;
      if (suelo[a] && !conectado[a]) {
        conectado[a] = 1;
        cola[fin++] = a;
      }
    }
  for (let i = 0; i < total; i++) if (!conectado[i]) suelo[i] = 0;
  return { suelo, profundidad, camino, region };
}
export function isla(m) {
  return (atlas[m] ??= construir(m));
}
export function baldosa(x, y, m) {
  return Math.abs(x) > extension || Math.abs(y) > extension ? 0 : isla(m).suelo[indice(x, y)];
}
export const agua = (x, y, m) => !baldosa(x, y, m);
export function muestra(x, y, m) {
  const i = indice(x, y),
    mapa = isla(m);
  if (Math.abs(x) > extension || Math.abs(y) > extension) return { tipo: 0, profundidad: 200, camino: 80 };
  return {
    region: mapa.region[i],
    tipo: mapa.suelo[i],
    profundidad: mapa.profundidad[i],
    camino: mapa.camino[i],
  };
}
export function tierra(p, m) {
  if (!agua(p.x, p.y, m)) return { x: p.x, y: p.y };
  const antigua = m >= 3 && m < 6;
  const limite = antigua ? 1440 : extension;
  const s = indice(Math.max(-limite, Math.min(limite, p.x)), Math.max(-limite, Math.min(limite, p.y)));
  for (let r = 1; r <= (antigua ? 100 : 300); r++)
    for (let k = -r; k <= r; k++)
      for (const i of [s + k - r * N, s + k + r * N, s - r + k * N, s + r + k * N]) {
        if (!antigua && !isla(m).suelo[i]) continue;
        const x = px(i),
          y = py(i);
        if (Math.abs(x - p.x) > r * 8 + 120 || agua(x, y, m)) continue;
        return { x, y };
      }
  return { x: 0, y: 0 };
}
export const volador = (m, tipo) => (m === 0 ? tipo === 1 || tipo === 2 : m === 2 && tipo >= 2);
// Barrido también para volteretas, empujes, atracción y cargas.
export function mover(j, p, destino) {
  if (j.version === 1 || p.vuela) {
    Object.assign(p, destino);
    if (p !== j) j.rejilla?.mover(p);
    return;
  }
  const dx = destino.x - p.x,
    dy = destino.y - p.y;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3));
  for (let k = 0; k < n; k++) {
    const x = p.x + dx / n,
      y = p.y + dy / n;
    if (baldosa(x, p.y, j.terreno ?? j.m)) p.x = x;
    if (baldosa(p.x, y, j.terreno ?? j.m)) p.y = y;
  }
  if (p !== j) j.rejilla?.mover(p);
}
// Un único campo de distancias para toda la horda. Se recalcula cuando
// cambia la celda del héroe. El recorrido respeta los puentes de la isla.
export function navegar(j) {
  const centro = indice(j.x, j.y);
  if (j.rutas && j.t % 6 !== 1) return;
  if (j.centro === centro && !j.ampliarRuta) return;
  j.ampliarRuta = false;
  j.centro = centro;
  // Solo se necesitan las rutas largas cuando un guardián queda fuera
  // del campo local. Una guía del mapa (t=0) siempre cubre toda la isla.
  const lejano = j.enemigos?.some(
    (e) => e.tipo === 3 && (j.version < 6 || Math.abs(e.x - j.x) + Math.abs(e.y - j.y) > 640 || e.sinRuta),
  );
  const s = isla(j.terreno ?? j.m).suelo;
  const rutas = (j.rutas ??= new Uint16Array(total)),
    cola = (j.cola ??= new Int32Array(total));
  rutas.fill(0);
  rutas[centro] = 1;
  cola[0] = centro;
  let fin = 1;
  for (let k = 0; k < fin; k++) {
    const p = cola[k];
    if (j.t && rutas[p] > (j.version >= 8 ? 176 : 130) && !lejano) continue;
    for (let z = 0; z < 4; z++) {
      const a = p + vecinos[z];
      if (s[a] && !rutas[a]) {
        rutas[a] = rutas[p] + 1;
        cola[fin++] = a;
      }
    }
  }
  j.finCola = fin;
}
// Una orilla puede estar a pocos píxeles y exigir un rodeo muy largo.
// Los refuerzos terrestres se generan en el campo que pueden recorrer.
export function accesible(j, p) {
  return !!baldosa(p.x, p.y, j.terreno) && (j.version < 7 || !!j.rutas[indice(p.x, p.y)]);
}
export function rumboEnemigo(j, e, a) {
  if (e.vuela || !j.rutas) return a;
  const origen = indice(e.x, e.y),
    campo = j.rutas;
  let actual = origen;
  if (j.version >= 6 && e.tipo === 3) {
    e.sinRuta = !campo[actual];
    if (e.sinRuta) j.ampliarRuta = true;
  }
  if (campo[actual] < 4) return a;
  // Mira unos pasos por delante en zonas abiertas para evitar el zigzag.
  for (let n = 0; n < 5; n++) {
    let menor = actual,
      dist = Infinity;
    for (const v of vecinos) {
      const k = actual + v;
      if (!campo[k] || campo[k] >= campo[actual]) continue;
      const d = (px(k) - j.x) ** 2 + (py(k) - j.y) ** 2;
      if (d < dist) {
        dist = d;
        menor = k;
      }
    }
    if (menor === actual) break;
    if (n > 0 && agua((e.x + px(menor)) * 0.5, (e.y + py(menor)) * 0.5, j.terreno ?? j.m)) break;
    actual = menor;
  }
  return Math.atan2(py(actual) - e.y, px(actual) - e.x);
}
const puntos = [
  [
    [-128, -29],
    [252, -111],
    [-365, 200],
    [113, 368],
    [-219, -304],
    [403, 210],
    [-932, 399],
    [-947, -325],
    [230, -877],
    [877, -614],
    [1031, 284],
    [155, 904],
  ],
  [
    [110, -26],
    [-313, 56],
    [34, -256],
    [240, 380],
    [-312, 368],
    [377, -220],
    [-46, -1076],
    [747, -424],
    [559, 836],
    [-332, 907],
    [-774, 100],
    [59, 658],
  ],
  [
    [111, 51],
    [-206, 121],
    [312, -89],
    [-191, -324],
    [98, 354],
    [-446, 346],
    [-949, 240],
    [764, -710],
    [982, -121],
    [747, 387],
    [121, 751],
    [-543, -414],
  ],
];
export function relieve(j) {
  if (j.hitos) return;
  const posiciones = (j.version >= 7 ? hitos : puntos)[j.m].slice();
  for (const z of j.regiones || []) posiciones.push([z.x + 176, z.y]);
  j.hitos = posiciones.map(([x, y], i) => ({
    ...tierra({ x, y }, j.terreno ?? j.m),
    tipo: 4,
    tam: [59, 48, 61][j.m],
    listo: 0,
    fase: i * 48,
  }));
  const añadir = (x, y, tipo, tam) => {
    if (
      baldosa(x, y, j.terreno ?? j.m) !== 1 ||
      j.regiones?.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 180 ** 2) ||
      (j.regiones && isla(j.terreno ?? j.m).camino[indice(x, y)] < 4) ||
      (j.version >= 7 && !j.m && portales.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 90 ** 2)) ||
      x * x + y * y < 103 ** 2 ||
      j.hitos.some((p) => (x - p.x) ** 2 + (y - p.y) ** 2 < 58 ** 2)
    )
      return;
    if (j.objetos.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < (tam + p.tam) ** 2 * 0.095)) return;
    j.objetos.push({ x, y, tipo, tam, r: tipo === 1 ? 0 : tipo === 5 ? 21 : tipo === 0 ? 13 : 8 });
  };
  const edificios = [
    [
      [183, -26, 5, 134],
      [-246, -45, 6, 99],
      [-49, -72, 1, 85],
    ],
    [
      [-123, 7, 5, 124],
      [211, 105, 6, 121],
      [-22, -109, 2, 68],
    ],
    [
      [-157, 39, 5, 142],
      [184, -58, 6, 119],
      [28, -101, 2, 65],
    ],
  ];
  for (const a of edificios[j.m]) añadir(...a);
  for (let n = 0; n < (j.regiones ? 4100 : 1270); n++) {
    const radio = j.regiones ? 2360 : 1330;
    const x = Math.round(ruido(n, 41, j.inicio) * 2 * radio - radio),
      y = Math.round(ruido(74, n, j.inicio) * 2 * radio - radio);
    const roll = ruido(n, n, j.inicio);
    let tipo = roll < 0.32 ? 0 : roll < 0.49 ? 1 : roll < 0.71 ? 2 : roll < 0.87 ? 3 : roll < 0.93 ? 5 : 6;
    // El bosque intercala cerezos, el puerto linternas y el bastión torres.
    // En cada paisaje se agrupa una flora o arquitectura característica.
    if (j.regiones) {
      const z = j.regiones[isla(j.terreno ?? j.m).region[indice(x, y)] - 1];
      if (z && ruido(Math.floor(x / 155), Math.floor(y / 155), j.inicio) > 0.52)
        tipo = [2, 0, 3, 5, 5, 1, 0, 6, 3, 5, 2, 6][z.id];
    }
    const tam = Math.round([98, 76, 45, 56, 0, 130, 85][tipo] * (0.72 + ruido(n, 33, j.inicio) * 0.51));
    añadir(x, y, tipo, tam);
  }
  j.objetos.push(...j.hitos);
  j.objetos.sort((p, q) => p.y - q.y);
}
export function chocar(j) {
  for (const p of j.objetos) {
    if (!p.r || Math.abs(p.x - j.x) > p.r || Math.abs(p.y - j.y) > p.r) continue;
    const dx = j.x - p.x,
      dy = j.y - p.y,
      d = Math.sqrt(dx * dx + dy * dy);
    if (d < p.r) mover(j, j, { x: p.x + (d ? dx / d : 1) * p.r, y: p.y + (d ? dy / d : 0) * p.r });
  }
}
// Recorrido independiente del combate. Solo se calcula cuando se fija un destino.
export function trazar(m, p) {
  const fin = tierra(p, m);
  const campo = { ...fin, t: 0, m };
  navegar(campo);
  return {
    ...fin,
    tipo: 'desafio',
    ruta(j) {
      let i = indice(j.x, j.y);
      const camino = [];
      while (campo.rutas[i] > 1) {
        // Entre pasos igual de cortos, prioriza el que más se acerca al objetivo.
        let siguiente = i,
          mejor = Infinity;
        for (const v of vecinos) {
          const k = i + v;
          if (campo.rutas[k] !== campo.rutas[i] - 1) continue;
          const d = (px(k) - fin.x) ** 2 + (py(k) - fin.y) ** 2;
          if (d < mejor) {
            siguiente = k;
            mejor = d;
          }
        }
        if (siguiente === i) break;
        i = siguiente;
        camino.push({ x: px(i), y: py(i) });
      }
      return camino;
    },
  };
}

// Tras un bloqueo, busca la otra orilla en la dirección indicada. La guía
// termina en tierra firme al cruzar y nunca toma el control del movimiento.
export function orientar(j, dir, xPrevio, yPrevio) {
  if (j.destino || j.proximaGuia > j.t || !dir || j.rodar || Math.hypot(j.x - xPrevio, j.y - yPrevio) > 1) {
    j.bloqueo = 0;
    return;
  }
  const angulo = ((dir - 1) * Math.PI) / 8;
  const suelo = (d) => baldosa(j.x + d * Math.cos(angulo), j.y + d * Math.sin(angulo), j.m);
  if (suelo(5)) {
    j.bloqueo = 0;
    return;
  }
  j.bloqueo = (j.bloqueo || 0) + 1;
  if (j.bloqueo !== 24) return;
  for (let d = 12; d <= 180; d += 8) {
    if (suelo(d) !== 1) continue;
    const orilla = trazar(j.m, { x: j.x + d * Math.cos(angulo), y: j.y + d * Math.sin(angulo) });
    const camino = orilla.ruta(j);
    const entrada = camino.findIndex((p) => baldosa(p.x, p.y, j.m) === 2);
    const salida = entrada < 0 ? null : camino.find((p, i) => i > entrada && baldosa(p.x, p.y, j.m) === 1);
    j.destino = salida ? trazar(j.m, salida) : orilla;
    j.destino.hasta = j.t + 360;
    j.proximaGuia = j.t + 450;
    return;
  }
}

// El juego y el verificador comparten la envolvente de las cámaras. Girar
// el teléfono o cambiar el tamaño de ventana no puede cambiar la partida.
export const ladoLargo = 760,
  ladoCorto = 300;
export function apertura(t) {
  return t < 7200 ? 1 : 1 + Math.min(0.82, 0.13 + (t - 7200) / 12500);
}
export function margenEntrada(t, tamano) {
  const zoom = apertura(t + 12);
  const margen = Math.ceil(tamano * 0.91) + 12;
  return [(ladoLargo * zoom) / 2 + margen, (ladoCorto * zoom) / 2 + margen];
}
export function entradaExterior(j, angulo, tamano, vuela, fondo, preferirCercana = false) {
  let mejor = null,
    coste = Infinity;
  const [largo, corto] = margenEntrada(j.t, tamano);
  // La unión de los marcos vertical y horizontal forma una cruz.
  for (let i = 0; i < 24; i++) {
    const a = angulo + ((i % 2 ? i + 1 : -i) * Math.PI) / 24;
    const x = Math.cos(a),
      y = Math.sin(a);
    const radio = Math.min(
      largo / Math.max(Math.abs(x), Math.abs(y)),
      corto / Math.min(Math.abs(x), Math.abs(y)),
    );
    for (const extra of [fondo, 0, 48, 96]) {
      const p = { x: j.x + (radio + extra) * x, y: j.y + (radio + extra) * y };
      if (!vuela && !accesible(j, p)) continue;
      if (!preferirCercana) return p;
      // Para los jefes, evita rodeos de media isla. El sesgo angular
      // conserva el flanco sorteado si hay varias rutas de duración similar.
      const distancia = vuela ? radio + extra : j.rutas[indice(p.x, p.y)] * 8;
      const valor = distancia + i * 4;
      if (valor < coste) {
        mejor = p;
        coste = valor;
      }
      break;
    }
  }
  if (mejor) return mejor;
  // En un puente angosto, busca la primera celda transitable fuera de
  // ambas vistas recorriendo la cola de navegación por distancia.
  if (!j.frontera || j.frontera.t !== j.t) {
    const puntos = [];
    for (let k = 0; k < j.finCola; k++) {
      const q = j.cola[k],
        x = px(q),
        y = py(q);
      const dx = Math.abs(x - j.x),
        dy = Math.abs(y - j.y);
      if (Math.max(dx, dy) > largo + 90 || Math.min(dx, dy) > corto + 90) {
        puntos.push({ x, y });
        if (puntos.length === 48) break;
      }
    }
    j.frontera = { t: j.t, puntos };
  }
  const { puntos } = j.frontera;
  return puntos.length ? puntos[Math.floor(Math.abs(angulo) * 113) % puntos.length] : null;
}

// La horda puede atravesar árboles y monumentos. Para guiar al héroe
// buscamos en un radio local con las colisiones terrestres del jugador.
export function salidaSello(j, cerco = null, direccion = null) {
  const centro = cerco || j;
  const objetivo = cerco ? cerco.r + 10 : 120;
  const nx = Math.cos(direccion),
    ny = Math.sin(direccion);
  // Para una salva importa llegar al carril, no solo alejarse del origen.
  const alcanza = (dx, dy) =>
    direccion === null
      ? dx * dx + dy * dy >= objetivo * objetivo
      : Math.abs(dx * nx + dy * ny - objetivo) <= 5;
  // Al salir del cerco tampoco recomendar un punto dentro de otra mina
  // o de una cuchilla visible. Las balas en movimiento siguen siendo un riesgo.
  const amenazas = cerco
    ? j.zonas.filter(
        (z) => z !== cerco && z.fin >= j.t && z.inicio <= j.t && (z.tipo === 'corte' || z.tipo === 'riesgo'),
      )
    : [];
  function peligro(x, y) {
    return amenazas.some((z) => {
      const dx = x - z.x,
        dy = y - z.y;
      if (z.tipo === 'riesgo') return dx * dx + dy * dy < (z.r + 4) ** 2;
      return (
        Math.abs(dx * Math.sin(z.a) - dy * Math.cos(z.a)) < 18 &&
        Math.abs(dx * Math.cos(z.a) + dy * Math.sin(z.a)) < 209
      );
    });
  }
  const suelo = isla(j.terreno ?? j.m).suelo;
  const origen = indice(j.x, j.y);
  if (!suelo[origen]) return null;
  const cerca = j.objetos.filter((o) => o.r && (o.x - j.x) ** 2 + (o.y - j.y) ** 2 < (142 + o.r) ** 2);
  const cola = [origen],
    anterior = new Map([[origen, origen]]);
  let k = 0;
  for (let pasos = 0; pasos < 20; pasos++) {
    const fin = cola.length;
    while (k < fin) {
      const p = cola[k++];
      for (const v of vecinos) {
        let a = p + v;
        if (!suelo[a] || anterior.has(a)) continue;
        const x = px(a),
          y = py(a);
        if (cerca.some((o) => (o.x - x) ** 2 + (o.y - y) ** 2 < (o.r + 2) ** 2)) continue;
        anterior.set(a, p);
        if (alcanza(x - centro.x, y - centro.y) && !peligro(x, y)) {
          const ruta = [];
          for (; a !== origen; a = anterior.get(a)) ruta.push({ x: px(a), y: py(a) });
          return ruta.reverse();
        }
        cola.push(a);
      }
    }
  }
  return null;
}
