import { materiales } from './laminas.mjs';
import { umbrales } from './umbrales.mjs';
import { expediciones } from './regiones.mjs';
const regiones = [0, 1, 2].map((m) => expediciones(m));
import { altar } from './altares.mjs';
import { ruido, ciclo, muestra, baldosa } from './mundo.mjs';
// El suelo se construye por sectores. Solo los reflejos, las corrientes
// y la vegetación que se mueve se vuelven a dibujar en cada fotograma.
const paletas = [
  ['#231e42', '#322951', '#403258', '#564063', '#674359', '#153263', '#255386', '#8ce6ff', '#ff9aa9'],
  ['#0b2933', '#123e40', '#194846', '#265551', '#365e51', '#073449', '#126177', '#8effee', '#fbdc70'],
  ['#21182c', '#372331', '#482a33', '#5c3742', '#76413c', '#b93226', '#fa591c', '#ffda4a', '#ff7649'],
];
const vetas = [
  (x, y) => x + y,
  (x, y) => x - y,
  (x, y) => y + 12 * Math.sin(x / 32),
  (x, y, z) => Math.max(Math.abs(x - z.x), Math.abs(y - z.y)),
  (x, y) => x + y * 2,
  (x, y, z) => Math.hypot(x - z.x, y - z.y),
  (x, y) => y + 28 * Math.sin(x / 84),
  (x, y) => x + 40 * Math.cos(y / 37),
  (x, y) => x - y * 2,
  (x, y) => x + 2 * y,
  (x, y) => y + 9 * Math.sin(x / 12),
  (x, y) => x + 25 * Math.sin(y / 24),
];
const memoria = new Map();
const lado = 190;
// Recorrer una columna de terreno de una vez nos permite dibujar la textura
// en un solo recorte por material. Los sectores son contiguos y están anclados
// a las coordenadas del mundo, incluso al abrir la cámara en rondas tardías.
function revestir(c, materialesPorCelda, m, escala) {
  const capa = document.createElement('canvas');
  capa.width = capa.height = lado * escala;
  const g = capa.getContext('2d');
  g.scale(escala, escala);
  g.imageSmoothingEnabled = false;
  g.drawImage(c, 0, 0);
  g.imageSmoothingEnabled = true;
  const cortes = Array.from({ length: 4 }, () => new Path2D());
  const n = lado / 2;
  for (let x = 0; x < n; x++) {
    let inicio = 0;
    for (let y = 1; y <= n; y++) {
      const id = materialesPorCelda[x * n + inicio];
      if (y < n && id === materialesPorCelda[x * n + y]) continue;
      if (id < cortes.length) cortes[id].rect(2 * x, 2 * inicio, 2, 2 * (y - inicio));
      inicio = y;
    }
  }
  for (let id = 0; id < cortes.length; id++) {
    g.save();
    g.clip(cortes[id]);
    g.globalAlpha = [0.48, 0.76, m === 2 ? 0.53 : 0.4, 0.52][id];
    // Una textura de 408 px cada 47,5 unidades cubre hasta 8,6 px por unidad.
    // Se alternan los reflejos para que las juntas no corten las hojas ni las losas.
    const tam = lado / 4;
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
      g.save();
      g.translate((i + i % 2) * tam, (k + k % 2) * tam);
      g.scale(i % 2 ? -1 : 1, k % 2 ? -1 : 1);
      const columna = id === 3 ? 1 : id;
      g.drawImage(materiales, columna * 418 + 5, m * 418 + 5, 408, 408, 0, 0, tam, tam);
      g.restore();
    }
    g.restore();
  }
  return capa;
}
function sector(ax, ay, m, semilla, escala) {
  const tipos = new Uint8Array(lado * lado / 4);
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const g = c.getContext('2d');
  const [oscuro, original, hoja, losa, borde, fondo, agua, luz, flor] = paletas[m];
  const r = (x, y, w, h, k) => {
    g.fillStyle = k;
    g.fillRect(x, y, w, h);
  };
  const viento = [],
    brillos = [];
  r(0, 0, lado, lado, original);
  for (let i = 0; i < lado; i += 2) {
    const x = ax + i;
    for (let k = 0; k < lado; k += 2) {
      const y = ay + k;
      const a = ruido(x, y, semilla),
        b = ruido(Math.floor(x / 14), Math.floor(y / 12), semilla);
      const { tipo, camino, profundidad, region } = muestra(x, y, m);
      const z = regiones[m][region - 1];
      const base = z?.suelo || original,
        piedra = z?.piedra || losa;
      const celda = (i * lado) / 4 + k / 2;
      const caminoVisible = camino < 5 * b + 5 * a;
      tipos[celda] = caminoVisible ? 1 : 0;
      if (tipo === 2) {
        const bordePuente =
          !baldosa(x + 6, y, m) || !baldosa(x - 6, y, m) || !baldosa(x, y + 6, m) || !baldosa(x, y - 6, m);
        tipos[celda] = bordePuente || m === 0 ? 4 : 1;
        const veta = (y + 38000) % 8;
        if (m === 1) {
          const fila = Math.floor(y / 12);
          const u = x + fila * 12;
          const borde = Math.abs(ciclo(u, 28)) < 1 || y % 12 === 0;
          const veta = ruido(Math.floor(u / 28), fila, semilla);
          r(
            i,
            k,
            2,
            2,
            bordePuente
              ? '#192433'
              : borde
                ? '#14413d'
                : veta < 0.28
                  ? '#397c6b'
                  : veta < 0.55
                    ? '#2a675b'
                    : '#316256',
          );
          if ((y + 36002) % 12 === 4 && !borde && a > 0.22) r(i, k, 2, 1, '#94e6a477');
          if (bordePuente && a > 0.18) r(i, k, 2, 1, '#ffdb83');
          if (a < 0.018) brillos.push([x, y, a * 2000]);
          continue;
        }
        if (m === 2) {
          const muro = ciclo(x + Math.floor(y / 14) * 8, 24) === 0 || y % 14 === 0;
          r(i, k, 2, 2, bordePuente ? '#ffcf56' : muro ? '#23122e' : b > 0.57 ? '#674655' : '#493145');
          if (y % 14 === 2 && a > 0.18) r(i, k, 2, 1, '#ef7a5199');
          if (a < 0.015) brillos.push([x, y, a * 2000]);
          continue;
        }
        const tabla = '#8a4735';
        r(
          i,
          k,
          2,
          2,
          bordePuente
            ? '#3b1a2b'
            : !veta
              ? '#321928'
              : veta === 2
                ? '#b57851'
                : a < 0.18
                  ? '#643337'
                  : tabla,
        );
        if (bordePuente && veta === 4) r(i, k, 2, 2, '#ffc877');
        continue;
      }
      if (!tipo) {
        const orilla =
          baldosa(x, y - 6, m) || baldosa(x, y + 6, m) || baldosa(x - 6, y, m) || baldosa(x + 6, y, m);
        const pared = baldosa(x, y - 14, m) === 1;
        tipos[celda] = pared ? 3 : 2;
        // Deforma las vetas en varias escalas para evitar que se repita una baldosa de agua.
        const u = x + 23 * Math.sin(y * 0.042 + x * 0.011) + 10 * Math.sin(y * 0.083 - x * 0.044);
        const v = y + 16 * Math.cos(x * 0.047 + y * 0.014) + 11 * Math.sin(x * 0.021 - y * 0.078);
        const onda = Math.sin(u * 0.044 + v * 0.084) + Math.cos(u * 0.075 - v * 0.024) + a * 0.34;
        if (m === 2 && !pared) {
          const costra = onda + 0.44 * Math.sin(0.18 * y + 0.035 * x) + b * 0.47;
          const kLava =
            costra < -0.92
              ? '#621e30'
              : costra < -0.25
                ? '#93242a'
                : costra < 0.6
                  ? '#c8331c'
                  : costra < 1.26
                    ? '#f44b16'
                    : costra < 1.95
                      ? '#ff7d1d'
                      : '#ffbd34';
          r(i, k, 2, 2, orilla ? (a > 0.4 ? '#ffcd4d' : '#b54424') : kLava);
          if (a < 0.013 && costra > 0.5) brillos.push([x, y, a * 2000]);
          if (costra > 1.95 && a > 0.92) r(i, k, 3, 1, '#fff487');
          continue;
        }
        const veta = '#ffffff22';
        r(
          i,
          k,
          2,
          2,
          pared
            ? b > 0.46
              ? oscuro
              : borde
            : orilla
              ? agua
              : profundidad > 20 && onda < 0.9
                ? fondo
                : agua,
        );
        if (pared && a < 0.15) r(i, k, 2, 1, oscuro);
        if (onda > 1.59 && !pared) r(i, k, 2, 2, veta);
        if (!pared && a < 0.01) brillos.push([x, y, a * 1000]);
        if (orilla && !pared && a < 0.28) r(i, k, 2, 1, luz + 'ab');
        continue;
      }
      if (z) {
        // Variación local de sustrato, veta y motas minerales.
        r(i, k, 2, 2, base);
        const veta = vetas[z.id](x, y, z);
        if (Math.abs(ciclo(veta, 44)) < 2 && a > 0.26) r(i, k, 2, 2, piedra + '61');
        if (a > 0.994) r(i, k, 3, 2, z.luz);
      }
      if (caminoVisible) {
        const fila = Math.floor(y / 10),
          u = x + fila * 8;
        const f = ruido(Math.floor(u / 18), fila, semilla);
        const linea = ciclo(u, 18) === 0 || y % 10 === 0;
        r(i, k, 2, 2, linea ? base : f < 0.16 || a < 0.08 ? hoja : f > 0.92 ? borde : piedra);
        if ((y + 38000) % 10 === 2 && a > 0.25) r(i, k, 2, 1, '#ffcfbe22');
      } else {
        if (a + b > 1.4) r(i, k, 2, 2, z ? piedra + '54' : hoja);
        if (a < 0.035) r(i, k, 2, 2, oscuro);
        if (a > 0.994) {
          r(i - 1, k, 4, 2, oscuro);
          r(i, k - 2, 2, 2, piedra);
          r(i + 2, k - 3, 1, 2, borde);
          if (b > 0.78) r(i, k - 2, 2, 1, flor);
          if (b < 0.28) viento.push([x, y]);
        }
      }
      if (a < 0.003) {
        r(i, k, 5, 3, oscuro);
        r(i, k - 1, 4, 2, borde);
        r(i, k - 1, 2, 1, '#fff1b642');
      }
    }
  }
  return { c: revestir(c, tipos, m, escala), viento, brillos };
}
const halos = [];
function resplandor(m, tinte) {
  if (halos[m]) return halos[m];
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d'),
    halo = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  halo.addColorStop(0, tinte + '51');
  halo.addColorStop(1, tinte + '00');
  g.fillStyle = halo;
  g.fillRect(0, 0, 96, 96);
  return (halos[m] = c);
}
export function escenario(g, j, w, h, decorado, hitos) {
  const { t, m, inicio } = j;
  const escala = Math.min(8, Math.max(1, Math.ceil(g.canvas.width / w)));
  // El límite en píxeles evita conservar texturas 4K de islas anteriores.
  const capacidad = Math.max(16, Math.floor(24000000 / (lado * escala) ** 2));
  const [, , , , borde, , , luz] = paletas[m];
  for (let i = Math.floor((j.x - w / 2 - 1) / lado); i * lado < j.x + w / 2 + 1; i++)
    for (let k = Math.floor((j.y - h / 2 - 1) / lado); k * lado < j.y + h / 2 + 1; k++) {
      const id = [i, k, m, inicio, escala].join('/');
      if (!memoria.has(id)) {
        while (memoria.size >= Math.min(88, capacidad)) memoria.delete(memoria.keys().next().value);
        memoria.set(id, sector(i * lado, k * lado, m, inicio, escala));
      }
      const s = memoria.get(id);
      g.drawImage(s.c, i * lado, k * lado, lado, lado);
      g.fillStyle = borde;
      for (const [x, y] of s.viento) {
        const dx = Math.round(Math.sin(t * 0.12 + x * 0.03));
        g.fillRect(x + dx, y - 4, 1, 3);
      }
      g.fillStyle = luz;
      for (const [x, y, f] of s.brillos) {
        const u = ((t + f) % 25) / 25;
        g.globalAlpha = 0.7 * Math.sin(u * Math.PI);
        g.fillRect(x + Math.round(8 * u) - 4, y, 4, 1);
      }
      g.globalAlpha = 1;
    }
  umbrales(g, j, w, h);
  for (const z of j.regiones || []) {
    if (Math.abs(j.x - z.x) > w / 2 + 164 || Math.abs(j.y - z.y) > h / 2 + 164) continue;
    altar(g, z, t);
  }
  for (const o of j.objetos) {
    const { x, y, tipo } = o;
    const tam = Math.round(o.tam * (tipo === 4 ? 1 : tipo > 4 ? 0.84 : 0.77));
    if (Math.abs(j.x - x) > w / 2 + tam || Math.abs(j.y - y) > h / 2 + tam) continue;
    if (tipo === 4) {
      const viva = o.listo <= t;
      const latido = Math.sin(t * 0.14 + o.fase);
      const color = ['#ffd05c', '#70ffb8', '#ff7a32'][m];
      const alto = m === 0 ? tam * 0.79 : tam * 0.54;
      g.globalAlpha = viva ? 1 : 0.35;
      g.save();
      g.translate(x, y);
      g.fillStyle = color + '26';
      g.beginPath();
      g.arc(0, 0, 29, 0, 6.284);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 1.5;
      for (let n = 0; n < 3; n++) {
        g.beginPath();
        const a = n * 2.094 + t * 0.025;
        g.arc(0, 0, 29 + latido * 2, a, a + 1.36);
        g.stroke();
      }
      g.drawImage(hitos[3 * m], -tam / 2, -alto + (m === 1 ? latido * 2 : 0), tam, tam);
      if (viva) {
        for (let n = 0; n < 10; n++) {
          const v = (n * 11 + t) % 37;
          g.fillStyle = n % 2 ? color : '#fff9d5';
          g.fillRect(17 * Math.sin(n * 8 + t * 0.08), -v - alto * 0.4, 2, 2);
        }
      } else {
        g.globalAlpha = 1;
        g.fillStyle = '#170b2a';
        g.fillRect(-13, 15, 26, 3);
        g.fillStyle = color;
        g.fillRect(-13, 15, 26 * (1 - (o.listo - t) / [300, 450, 270][m]), 3);
      }
      g.restore();
      g.globalAlpha = 1;
      continue;
    }
    const cerca = Math.abs(j.x - x) < tam * 0.43 && j.y < y + 12 && j.y > y - tam;
    g.globalAlpha = cerca ? 0.26 : 1;
    g.fillStyle = '#06062772';
    g.beginPath();
    g.ellipse(x, y, tam * 0.41, tam * 0.11, 0, 0, 6.284);
    g.fill();
    const imagen = tipo < 4 ? decorado[4 * m + tipo] : hitos[3 * m + tipo - 4];
    const suavizar = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = tam * g.canvas.width / w <= imagen.width;
    g.drawImage(imagen, x - Math.floor(tam / 2), y - Math.round(tam * 0.91), tam, tam);
    g.imageSmoothingEnabled = suavizar;
    if (tipo === 5 && m === 1) {
      for (let i = 0; i < 32; i++) {
        g.fillStyle = i % 3 ? '#81ffff85' : '#ffffffbb';
        const k = i % 3;
        g.fillRect(
          x + Math.sin(i * 74) * tam * 0.065,
          y - tam * (0.24 + 0.265 * k) + ((t * 2 + i * 5) % 18) * tam * 0.009,
          1,
          tam * 0.047,
        );
      }
    }
    if (tipo >= 2) {
      const centro = y - tam * 0.54;

      const tinte = ['#ffb858', '#58fadd', '#ff702e'][m];

      g.globalAlpha *= 0.36 + 0.15 * Math.sin(t * 0.17 + x);
      g.drawImage(resplandor(m, tinte), x - tam * 0.72, centro - tam * 0.72, tam * 1.44, tam * 1.44);
      for (let i = 0; i < 4; i++) {
        const fase = (t + i * 13) % 45;
        g.fillStyle = tinte;
        g.fillRect(x + Math.round(12 * Math.sin(i * 12 + fase * 0.13)), Math.round(centro - fase), 1, 2);
      }
    }
    g.globalAlpha = 1;
  }
}
