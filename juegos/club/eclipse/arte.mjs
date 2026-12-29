import { emisores } from './progresion.mjs';
import { agrupable, chispas, dibujarTropa } from './particulas.mjs';
import { firma } from './espectaculo.mjs';
import { recortes, bordes } from './recortes.mjs';
import { animar, bailes } from './coreografia.mjs';
import { niveles } from './rangos.mjs';
import { tonos } from './botin.mjs';
const nuevas = Array.from({ length: 60 }, () => lienzo(128, 128));
import { cargarReliquias } from './iconos.mjs';
const legiones = Array.from({ length: 72 }, () => lienzo(112, 112));
import { marcas } from './bestiario.mjs';
const refuerzos = Array.from({ length: 18 }, () => lienzo(128, 128));
export const retrato = (m, id) =>
  id >= 34
    ? nuevas[m * 20 + id - 34]
    : id >= 10
      ? legiones[m * 24 + id - 10]
      : id >= 4
        ? refuerzos[6 * m + id - 4]
        : fauna[4 * m + id];
import { muestra } from './mundo.mjs';
import { escenario } from './paisaje.mjs';
import { tesoros } from './tesoros.mjs';
import { heroes, orbita, centinela } from './motor.mjs';
export function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
const tinta = '#130e2b',
  oro = '#ffbd46',
  luz = '#fff2be';
function utiles(c, denso = false) {
  const r = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const l = (x, y, a, b, k, w = 1) => {
    if (denso) {
      c.beginPath();
      c.strokeStyle = k;
      c.lineWidth = w;
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
      return;
    }
    const n = Math.ceil(Math.max(Math.abs(a - x), Math.abs(b - y))) || 1;
    for (let i = 0; i <= n; i++) r(x + ((a - x) * i) / n, y + ((b - y) * i) / n, w, w, k);
  };
  const o = (x, y, a, b, k) => {
    if (denso) {
      c.fillStyle = k;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, 6.284);
      c.fill();
      return;
    }
    for (let i = -b; i <= b; i++) {
      const d = Math.round(a * Math.sqrt(1 - (i / b) ** 2));
      r(x - d, y + i, 2 * d + 1, 1, k);
    }
  };
  return [r, l, o];
}
const fauna = Array.from({ length: 12 }, () => lienzo(128, 128));
const hitos = Array.from({ length: 9 }, () => lienzo(164, 164));
const actores = Array.from({ length: 8 }, () => lienzo(256, 256));
const decorado = Array.from({ length: 12 }, () => lienzo(156, 156));
export const sprites = actores.slice(0, 8);
async function cargar(url, destinos, x, y) {
  const imagen = new Image();
  imagen.src = url;
  await imagen.decode();
  destinos.forEach((c, i) => {
    const u = i % (x.length - 1),
      v = Math.floor(i / (x.length - 1)),
      g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(imagen, x[u], y[v], x[u + 1] - x[u], y[v + 1] - y[v], 0, 0, c.width, c.height);
  });
}
// El tamaño y la alineación de las criaturas varían incluso dentro de una fila.
async function cargarCriaturas(url, nombre, destinos) {
  const img = new Image();
  img.src = url;
  await img.decode();
  for (const [k, c] of destinos.entries()) {
    const [x, y, w, h] = recortes[nombre][k];
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const escala = (c.width - 6) / Math.max(w, h);
    // Los sprites contiguos comparten la misma frontera del atlas.
    ctx.save();
    for (const lado of [-1, 1]) {
      const puntos = bordes[nombre + (lado === 1 ? k : k - 1)];
      if (!puntos) continue;
      const extremo = lado === 1 ? 0 : c.width;
      ctx.beginPath();
      ctx.moveTo(extremo, 0);
      for (const [u, v] of puntos)
        ctx.lineTo(c.width / 2 + (u - x - w / 2) * escala, c.height / 2 + (v - y - h / 2) * escala);
      ctx.lineTo(extremo, c.height);
      ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(
      img,
      x,
      y,
      w,
      h,
      (c.width - w * escala) / 2,
      (c.height - h * escala) / 2,
      w * escala,
      h * escala,
    );
    ctx.restore();
  }
}
export const emblema = (m) => nuevas[m * 20 + 19];
const portales = new Image();
portales.src = 'portales.png';
export const listo = Promise.all([
  portales.decode(),
  cargarReliquias(),
  cargarCriaturas('santuario.png', 'santuario', nuevas.slice(0, 20)),
  cargarCriaturas('jardin.png', 'jardin', nuevas.slice(20, 40)),
  cargarCriaturas('ceniza.png', 'ceniza', nuevas.slice(40)),
  cargarCriaturas('legiones.png', 'legiones', legiones),
  cargarCriaturas('refuerzos.png', 'refuerzos', refuerzos),
  cargarCriaturas('criaturas.png', 'criaturas', fauna),
  cargar('hitos.png', hitos, [0, 419, 835, 1254], [0, 414, 834, 1254]),
  cargar('elenco.png', actores, [0, 312, 627, 933, 1254], [0, 312, 627, 936, 1254]),
  cargar('biomas.png', decorado, [0, 372, 720, 1090, 1448], [0, 354, 720, 1086]),
]);
// Genera un contorno frío una sola vez para separar siluetas de la lava.
const perfiles = new Map();
function perfilar(sprite) {
  if (perfiles.has(sprite)) return perfiles.get(sprite);
  const c = lienzo(144, 144),
    g = c.getContext('2d');
  for (const [x, y] of [
    [-5, 0],
    [5, 0],
    [0, 5],
    [0, -5],
  ])
    g.drawImage(sprite, x + 8, y + 8, 128, 128);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#acdaed';
  g.fillRect(0, 0, 144, 144);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(sprite, 8, 8, 128, 128);
  perfiles.set(sprite, c);
  return c;
}
export function paisaje(m, w, h) {
  const c = lienzo(w, h);
  if (!portales.naturalWidth) return c;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(portales, 724 * m + 1, 1, 722, 722, 0, 0, w, h);
  return c;
}
// Dos orientaciones y ocho fases de cada tropa, con la misma coreografía del bestiario.
const atlas = new Map();
function soldado(m, id, z) {
  const llave = m * 4096 + id * 100 + z;
  if (atlas.has(llave)) return atlas.get(llave);
  const c = lienzo(8 * 56, 112),
    g = c.getContext('2d');
  const sprite = retrato(m, id),
    ritmo = bailes[m][id].ritmo;
  const e = { especie: id, id: 0, rango: 0 };
  for (let i = 0; i < 16; i++) {
    g.save();
    g.translate(28 + 56 * (i % 8), i < 8 ? 28 : 84);
    if (i >= 8) g.scale(-1, 1);
    g.fillStyle = '#09052090';
    g.beginPath();
    g.ellipse(0, z * 0.29, z * 0.33, 3, 0, 0, 6.284);
    g.fill();
    animar(g, m === 2 ? perfilar(sprite) : sprite, m, e, ritmo * (1 + (i % 8) / 8), z);
    g.restore();
  }
  atlas.set(llave, c);
  return c;
}
const joyas = lienzo(22, 12);
for (let i = 0; i < 2; i++) {
  const [r] = utiles(joyas.getContext('2d')),
    x = i * 11 + 5;
  for (let y = -5; y <= 5; y++) {
    const n = 4 - Math.floor(Math.abs(y) * 0.8);
    r(x - n, y + 5, n * 2 + 1, 1, tinta);
    if (n) r(x - n + 1, y + 5, n * 2 - 1, 1, i ? oro : '#58ddff');
  }
  r(x - 2, 4, 2, 3, 'white');
  r(x + 1, 5, 1, 3, '#2977bc');
}
const sinZoom = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const destellos = new Map();
function impacto(color) {
  if (destellos.has(color)) return destellos.get(color);
  const c = lienzo(8 * 44, 44),
    [r] = utiles(c.getContext('2d'));
  for (let k = 0; k < 8; k++)
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4 + k * 0.065,
        d = 2 + k * (i % 3 === 0 ? 2.5 : 1.6),
        s = k < 5 ? 3 : 2;
      r(k * 44 + 21 + Math.sin(a) * d, 21 + Math.cos(a) * d, s, s, i % 2 ? luz : color);
    }
  destellos.set(color, c);
  return c;
}
export function pintar(c, j, mueve) {
  const denso = j.enemigos.length > 120 || j.efectos.length > 180;
  // La cámara abre el encuadre al avanzar la oleada, sin saltos al lanzar un poder.
  const fase = j.t % 600;
  const zoom =
    j.version >= 4 && j.t >= 7200
      ? 1 +
        Math.min(0.82, 0.13 + (j.t - 7200) / 12500) *
          (sinZoom?.matches ? Math.min(1, (j.t - 7200) / 120) : Math.min(1, fase / 100, (600 - fase) / 120))
      : 1;
  const w = Math.ceil(c.width * zoom),
    h = Math.ceil(c.height * zoom),
    g = c.getContext('2d'),
    [r, l, o] = utiles(g, denso);
  g.imageSmoothingEnabled = false;
  const { t, m, h: id } = j,
    a = heroes[id][1],
    x = Math.round(w / 2 - j.x),
    y = Math.round(h / 2 - j.y);
  g.save();
  g.scale(1 / zoom, 1 / zoom);
  g.translate(x, y);
  const anillo = (p, d, k, b = 1) => {
    g.beginPath();
    g.arc(p.x, p.y, Math.max(0, d), 0, 6.284);
    g.strokeStyle = k;
    g.lineWidth = b;
    g.stroke();
  };
  escenario(g, j, w, h, decorado, hitos);
  // Motas de luz, pétalos o ceniza a distinta velocidad del suelo.
  const local = j.regiones?.[muestra(j.x, j.y, m).region - 1];
  const viento = local?.id === 6 ? 2.6 : local?.id === 2 ? -0.85 : 0.3;
  const caida =
    [-0.08, 0.62, -0.42, 0.23, 0.85, -0.23, 0.13, -0.08, -0.64, -1.2, 0.4, -0.75][local?.id] ??
    (m === 2 ? -1 : 1) * 0.3;
  for (let i = 0; i < 54; i++) {
    const px = ((((i * 131 + t * viento + Math.sin(i + t * 0.04) * 9) % w) + w) % w) - x;
    const py = ((((i * 107 + caida * t * (1 + (i % 3) * 0.36)) % h) + h) % h) - y;
    r(
      px,
      py,
      local?.id === 6 ? 8 : m === 1 ? 3 : 1,
      2,
      local ? local.luz + '93' : ['#ffd68385', '#fd9cb690', '#ff8746ac'][m],
    );
    if (local?.id === 0 && (i * 13 + t) % 70 < 8) {
      r(px - 2, py, 5, 1, '#dffaff');
      r(px, py - 2, 1, 5, '#ffffff');
    }
  }
  for (const z of j.zonas) {
    const { x, y, r: d, tipo } = z;
    if (tipo === 'raices') {
      o(x, y, d, d, '#49f9b428');
      anillo(z, d, '#6efb8a');
      for (let k = 0; k < 12; k++) {
        const a = k * 0.5236 + t * 0.014;
        const px = x + Math.cos(a) * d * 0.72,
          py = y + Math.sin(a) * d * 0.72;
        l(px, py, px + Math.sin(a * 4) * 5, py - 9, '#66ef7f', 2);
        r(px - 2, py - 10, 5, 3, '#ff83ba');
      }
    }
    if (tipo === 'llamas') {
      o(x, y, 21, 21, '#ff5a2f4a');
      for (let i = 0; i < 7; i++)
        r(x + Math.sin(i * 3.8) * 14, y + 9 - ((t + i * 5) % 22), 3, 6, i % 2 ? oro : '#ff5248');
    }
    if (tipo === 'nube') {
      o(x, y, 38, 38, '#85dc3633');
      anillo(z, 38, '#acf4827e');
    }
    if (tipo === 'radio') {
      o(x, y, Math.round(d), Math.round(d), '#8edf4019');
      anillo(z, d, '#c0ff5344');
      for (let i = 0; i < 15; i++)
        r(x + Math.cos(i * 5) * d * 0.71, y + Math.sin(i * 3) * d * 0.65 - ((t + i * 7) % 15), 2, 2, a);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(x, y, 8, t * 0.03 + i * 2.094, t * 0.03 + i * 2.094 + 1);
        g.lineWidth = 6;
        g.strokeStyle = a;
        g.stroke();
      }
      o(x, y, 2, 2, luz);
    }
    if (tipo === 'mina' || tipo === 'fision') {
      o(x, y, 6, 10, '#81fe8980');
      o(x, y, 4, 7, a);
      r(x - 2, y - 5, 2, 7, luz);
    }
    if (tipo === 'pozo' || tipo === 'negro') {
      const s = tipo === 'pozo' ? 12 : 30;
      o(x, y, s, s, '#09041d');
      anillo(z, s, a, 2);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.ellipse(x, y, s * 2, s * 0.48, t * 0.05 + i, 0, 6.284);
        g.strokeStyle = i ? a : luz;
        g.stroke();
      }
    }
    if (tipo === 'bobina') {
      anillo(z, 12, a);
      r(x - 3, y - 13, 6, 15, tinta);
      for (let k = 0; k < 4; k++) r(x - 4, y - k * 4, 8, 2, a);
      o(x, y - 17, 4, 4, luz);
    }
    if (tipo === 'cruz')
      for (let b of [50, 24, 4])
        for (let i = 0; i < 2; i++) {
          const q = i ? d * 2 : b,
            k = i ? b : d * 2;
          r(x - q / 2, y - k / 2, q, k, b === 4 ? luz : '#ff89263d');
        }
  }
  for (const e of j.gemas) {
    g.drawImage(joyas, e.n === 1 ? 0 : 11, 0, 11, 12, Math.round(e.x) - 5, Math.round(e.y) - 5, 11, 12);
    if ((t + Math.floor(e.x)) % 48 < 6) {
      r(e.x - 5, e.y, 11, 1, luz);
      r(e.x, e.y - 5, 1, 11, luz);
    }
  }
  const rotulo = tesoros(g, j, w, h);
  // Las filas de tropa van al fondo para que un cerco no tape cargas ni jefes.
  const agrupar = j.enemigos.length > 320 || j.enemigos.some((e) => e.horda);
  if (agrupar) dibujarTropa(g, j, zoom, x, y, soldado, bailes);
  for (const e of j.enemigos) {
    if (agrupar && agrupable(e)) {
      if (e.flash > t || e.hielo > t || e.veneno > t || e.dosis)
        r(e.x - 2, e.y - 4, 5, 5, e.flash > t ? luz : e.hielo > t ? '#81daff' : '#baff57');
      continue;
    }
    if (Math.abs(e.x - j.x) > w * 0.5 + 55 || Math.abs(e.y - j.y) > h * 0.5 + 55) continue;
    if (e.hielo > t || e.lento > t)
      anillo(e, 10, e.hielo > t ? '#bdfaff' : '#75bdff88', e.hielo > t ? 3 : 1);

    const z =
      e.tamano ??
      (e.mini ? 53 : e.especie >= 10 ? 33 : [29, 27, 34, 66, 39, 31, 38, 41, 30, 35][e.especie ?? e.tipo]) +
        (e.elite ? 4 : 0) +
        (niveles[e.rango]?.escala || 0);
    if (e.veneno > t || e.dosis) anillo(e, 9, '#99fa59');

    if (denso && e.especie < 3 && !e.carrera) {
      const cuadro = e.hielo > t ? 0 : Math.floor((t * 8) / bailes[m][e.especie].ritmo + e.id * 8) % 8;
      g.drawImage(
        soldado(m, e.especie, z),
        cuadro * 56,
        e.x > j.x ? 56 : 0,
        56,
        56,
        Math.round(e.x) - 28,
        Math.round(e.y) - 28,
        56,
        56,
      );
    } else {
      o(e.x, e.y + z * 0.29, Math.round(z * 0.33), 3, '#09052090');
      g.save();
      g.translate(Math.round(e.x), Math.round(e.y));
      if (e.x > j.x) g.scale(-1, 1);
      if (e.carrera > t) g.rotate(-0.2);
      if (e.especie === 7 && (t - Math.floor(e.id)) % 90 > 65) g.translate(0, -4);
      const sprite = retrato(m, e.especie ?? e.tipo);
      animar(g, m === 2 ? perfilar(sprite) : sprite, m, e, t, z);
      g.restore();
    }
    if (e.rango > 0) {
      const alto = Math.round(e.y - z * 0.67 - 4);
      const tono = tonos[e.rango];
      for (let k = 0; k < e.rango; k++) {
        const izq = e.x + (k - (e.rango - 1) / 2) * 5;
        r(izq - 2, alto - 1, 5, 3, tinta);
        r(izq - 1, alto - 2, 3, 5, tinta);
        r(izq - 1, alto, 3, 1, tono);
        r(izq, alto - 1, 1, 3, tono);
      }
      if (e.rango >= 3) {
        r(e.x - 12, alto + 3, 24, 3, tinta);
        r(e.x - 11, alto + 4, (22 * e.hp) / e.max, 1, tono);
      }
    }
    if (e.marca >= 0) anillo(e, z * 0.49, marcas[e.marca][1], 1.5);
    if (e.expuesto > t) anillo(e, 27, '#8dffce', 2);
    if (e.elite) {
      r(e.x - 4, e.y - 14, 9, 2, oro);
      for (let dx of [-4, 0, 4]) r(e.x + dx, e.y - 16, 1, 3, oro);
    }
    if (e.flash > t) o(e.x, e.y, 4, 4, '#fffbd7b0');
    if (e.barrera > 0) anillo(e, z * 0.48, e.tipo === 3 ? '#ffc764' : '#fa7e9980', 2);
    if (e.tipo === 3 || e.mini) {
      r(e.x - 20, e.y - z * 0.69, 40, 3, tinta);
      r(e.x - 20, e.y - z * 0.69, (40 * e.hp) / e.max, 3, '#ff5252');
    }
  }
  for (let i = 0; i < emisores(j, 15); i++) {
    const { x, y } = centinela(j, i);
    const tono = j.t % 24 < 4 ? '#fffacc' : '#57fff8';
    o(x, y, 11, 10, '#32fff42a');
    r(x - 8, y - 3, 17, 6, tinta);
    r(x - 5, y - 6, 11, 13, tinta);
    r(x - 7, y - 2, 15, 4, '#8274df');
    r(x - 4, y - 5, 9, 11, '#3758ac');
    r(x - 3, y - 2, 7, 6, tono);
    r(x - 1, y - 3, 3, 5, luz);
    r(x - 8, y + 4, 3, 2, tono);
    r(x + 6, y + 4, 3, 2, tono);
  }
  for (const p of j.tiros) {
    const { x, y, tipo } = p;
    if (tipo === 'mal') continue;
    if (tipo === 'laser') {
      const dx = Math.cos(p.a) * 16,
        dy = Math.sin(p.a) * 16;
      l(x, y, x - dx, y - dy, '#28b0cc', 4);
      l(x, y, x - dx, y - dy, '#c2ffff', 2);
      o(x, y, 2, 2, luz);
    } else if (tipo === 'excalibur') {
      g.save();
      g.translate(x, y);
      g.rotate(p.a);
      for (let k = -28; k <= 28; k += 2) {
        const u = 8 - (k * k) / 38;
        r(u - 12, k, 16, 2, '#ffca5566');
        r(u - 3, k, 7, 2, '#ffdd68');
        r(u, k, 3, 2, '#fff');
      }
      g.restore();
    } else if (tipo === 'anima') {
      o(x, y, 6, 6, '#4fbcff77');
      o(x, y, 4, 4, '#9ffaff');
      l(x, y, x - 11 * Math.cos(p.a), y - 11 * Math.sin(p.a), '#66d6ff', 3);
      o(x, y, 2, 2, luz);
    } else if (tipo === 'aguja' || tipo === 'toxico') {
      const color = tipo === 'aguja' ? '#ff8ad6' : '#98f05c';
      l(x, y, x - Math.cos(p.a) * 14, y - Math.sin(p.a) * 14, color, 2);
      o(x, y, 2, 2, luz);
    } else if (['llama', 'hielo', 'chispa'].includes(tipo)) {
      const k = tipo === 'llama' ? '#ff7633' : tipo === 'hielo' ? '#71e8ff' : '#b786ff';
      l(x, y, x - 12 * Math.cos(p.a), y - 12 * Math.sin(p.a), k, 3);
      o(x, y, 3, 3, luz);
    } else if (tipo === 'nota') {
      o(x, y, 3, 2, a);
      r(x + 2, y - 8, 2, 9, luz);
      r(x + 3, y - 8, 4, 2, a);
    } else if (tipo === 'luna') {
      o(x, y, 9, 9, a);
      o(x + 3, y - 2, 8, 8, ['#1e163d', '#112a43', '#351630'][m]);
    } else {
      l(x, y, x - Math.cos(p.a) * 27, y - Math.sin(p.a) * 27, a, 3);
      o(x, y, 3, 3, luz);
    }
  }
  const enjambre = j.efectos.length > 180;
  if (enjambre) chispas(g, j, zoom, x, y, a);
  const maxCifras = enjambre ? 6 : 18;
  let cifras = 0;
  for (const e of j.efectos) {
    const { x, y, r: d, q, tipo } = e,
      u = 1 - (e.fin - t) / e.d;
    if (enjambre && (tipo === 'golpe' || tipo === 'polvo' || (tipo === 'crit' && cifras >= maxCifras)))
      continue;
    if (tipo === 'golpe' && j.enemigos.length >= 32) {
      if (denso) {
        g.globalAlpha = 0.7 * (1 - u);
        r(x, y - 5, 3, 2, luz);
      }
      continue;
    }
    if (tipo === 'crit' && cifras++ >= maxCifras) {
      g.globalAlpha = 1 - u;
      r(x - 3, y - 1, 7, 2, oro);
      r(x - 1, y - 4, 2, 8, luz);
      continue;
    }
    g.globalAlpha = 1 - u;
    if (tipo === 'perfecta') {
      for (let k = 0; k < 8; k++) {
        const b = k * 0.785 + u * 0.25,
          cos = Math.cos(b),
          sin = Math.sin(b);
        l(
          x + cos * (17 + u * 25),
          y + sin * (17 + u * 25),
          x + cos * (29 + u * 25),
          y + sin * (29 + u * 25),
          luz,
          2,
        );
      }
      anillo(e, 19 + u * 25, '#64ffff', 2);
      continue;
    }
    if (tipo === 'estela') {
      g.globalAlpha = (1 - u) * 0.42;
      g.drawImage(sprites[id], x - 18, y - 22, 36, 36);
      o(x, y + 6, 3, 2, a);
      continue;
    }
    if (tipo === 'brasa') {
      o(x, y, 8, 8, '#ff711681');
      o(x, y, 5, 5, oro);
      o(x, y, 3, 3, luz);
      continue;
    }
    if (tipo === 'huella') {
      r(x - 2, y + 8, 4 - 2 * u, 2, a);
      continue;
    }
    if (tipo === 'poder' && d === 95) {
      firma(g, id, x, y, u, a);
      continue;
    }
    if (tipo === 'rayo' || tipo === 'cobra') {
      let ax = x,
        ay = y;
      for (let k = 1; k <= 14; k++) {
        const v = k / 14,
          z = tipo === 'rayo' ? Math.sin(k * 78 + t) * 5 : Math.sin(v * 10 + t * 0.4) * 9;
        const bx = x + v * (q.x - x) + z,
          by = y + v * (q.y - y) - z;
        l(ax, ay, bx, by, a, 3);
        l(ax + 1, ay + 1, bx + 1, by + 1, luz);
        ax = bx;
        ay = by;
      }
    } else if (tipo === 'crit' || tipo === 'golpe') {
      if (tipo === 'crit' || j.enemigos.length < 32) {
        g.fillStyle = tipo === 'crit' ? oro : luz;
        g.font = (tipo === 'crit' ? 14 : 9) + 'px Umbra';
        g.fillText(d, x - 5, y - 10 - u * 15);
      }
    } else if (tipo === 'polvo') {
      g.drawImage(
        impacto(a),
        Math.min(7, Math.floor(u * 8)) * 44,
        0,
        44,
        44,
        Math.round(x) - 22,
        Math.round(y) - 22,
        44,
        44,
      );
    } else if (tipo === 'cristal' || tipo === 'astillas') {
      for (let i = 0; i < 10; i++) {
        const s = u * d;
        r(
          x + Math.sin(i * 2.4) * s,
          y + Math.cos(i * 2.4) * s,
          3,
          3,
          i % 2 ? luz : tipo === 'astillas' ? oro : a,
        );
      }
    } else if (tipo === 'dolor') {
      g.strokeStyle = '#ff345daa';
      g.lineWidth = 12;
      g.strokeRect(-x, -y, w, h);
    } else {
      const k =
        tipo === 'pulso'
          ? '#ff5896'
          : tipo === 'helada'
            ? '#89daff'
            : tipo === 'peligro'
              ? '#ff4938'
              : tipo === 'fuego'
                ? oro
                : a;
      anillo(e, d * (0.55 + 0.45 * u), k, 4);
      if (tipo === 'musica') for (let i = 1; i <= 4; i++) anillo(e, d * (0.55 + 0.45 * u) - 4 * i, k);
      if (tipo === 'giro') {
        g.beginPath();
        g.arc(x, y, d, t * 0.6, t * 0.6 + 2.4);
        g.lineWidth = 8;
        g.strokeStyle = luz;
        g.stroke();
      }
    }
  }
  g.globalAlpha = 1;
  for (const e of j.enemigos)
    if (e.carrera > t) {
      g.save();
      g.translate(e.x, e.y);
      g.rotate(e.angulo);
      if (denso) r(0, -7, 144, 14, '#140927be');
      r(0, -5, 144, 10, '#ff394852');
      r(0, -1, 144, 2, '#ff606f');
      for (let i = 0; i < 3; i++) {
        const u = i * 44 + ((t * 3) % 40);
        l(u, -4, u + 5, 0, '#ffe9bc');
        l(u, 4, u + 5, 0, '#ffe9bc');
      }
      g.restore();
    }
  for (const z of j.zonas)
    if (z.tipo === 'corte') {
      if (z.inicio > t) continue;
      g.save();
      g.translate(z.x, z.y);
      g.rotate(z.a);
      const d = (z.fin - t) / 34;
      if (denso) r(-205, -16, 410, 32, '#140927ae');
      r(-205, -14, 410, 28, d < 0.24 ? '#ff404ab0' : '#ff3c6055');
      for (const lado of [-1, 1]) {
        r(-205, 14 * lado, 410, denso ? 2 : 1, '#ff6678');
        r(-205, 14 * lado * d, 410, 1, '#fff4be');
      }
      g.restore();
    } else if (z.tipo === 'riesgo') {
      if (z.fuerza) {
        const q = ((t - z.inicio) % 16) / 16;
        for (let k = 0; k < 8; k++) {
          const b = k * 0.785 + t * 0.04 * z.fuerza;
          const d = 6 + (z.r - 6) * (z.fuerza > 0 ? 1 - q : q);
          l(
            z.x + d * Math.cos(b),
            z.y + d * Math.sin(b),
            z.x + (d + 4 * z.fuerza) * Math.cos(b - 0.18),
            z.y + (d + 4 * z.fuerza) * Math.sin(b - 0.18),
            '#ff9977',
            2,
          );
        }
      }
      if (denso) {
        anillo(z, z.r, '#170a2ae6', 6);
        if (z.fin - t < 10) {
          g.fillStyle = '#ff323841';
          g.beginPath();
          g.arc(z.x, z.y, z.r, 0, 6.284);
          g.fill();
        }
        o(z.x, z.y, 6, 9, '#170a2a');
      }
      anillo(z, z.r, '#ff634d', denso ? 3 : 2);
      anillo(z, z.r * Math.min(1, (z.fin - t) / 42), '#ffde83', denso ? 2 : 1);
      r(z.x - 1, z.y - 6, 3, 7, '#ff725b');
      r(z.x - 1, z.y + 3, 3, 2, luz);
    }
  for (const p of j.tiros)
    if (p.tipo === 'mal') {
      if (p.forma) {
        const dx = Math.cos(p.a),
          dy = Math.sin(p.a);
        l(p.x - 12 * dx, p.y - 12 * dy, p.x, p.y, '#ff456b95', 3);
        if (p.forma === 'divide') anillo(p, 8, '#ffe383', 1);
        if (p.forma === 'busca')
          for (const k of [-1, 1])
            l(p.x - 8 * dx + dy * k * 5, p.y - 8 * dy - dx * k * 5, p.x, p.y, '#fff399', 1);
        if (p.forma === 'retorno') {
          g.beginPath();
          g.arc(p.x, p.y, 7, t * 0.27, t * 0.27 + 4);
          g.strokeStyle = luz;
          g.lineWidth = 2;
          g.stroke();
        }
      }
      o(p.x, p.y, denso ? 8 : 6, denso ? 8 : 6, '#150628');
      o(p.x, p.y, 5, 5, ['#ff4175', '#b14aff', '#ff5026'][m]);
      o(p.x, p.y, 3, 3, luz);
    }
  for (let i = 0; i < emisores(j, 2); i++) {
    let p = orbita(j, i);
    o(p.x, p.y, 6, 6, a);
    o(p.x, p.y, 3, 3, luz);
  }
  if (j.clones > t)
    for (let i = 0; i < 3; i++) {
      const b = i * 2.094 + t * 0.04;
      g.globalAlpha = 0.65;
      g.drawImage(sprites[id], j.x + 65 * Math.cos(b) - 19, j.y + 65 * Math.sin(b) - 27, 38, 38);
    }
  g.globalAlpha = 1;
  o(j.x, j.y + 8, 12, 3, '#0c042982');
  if (j.premioRacha > t) {
    g.beginPath();
    g.arc(j.x, j.y, 23, -Math.PI / 2, -Math.PI / 2 + (6.283 * (j.premioRacha - t)) / 120);
    g.strokeStyle = oro;
    g.lineWidth = 3;
    g.stroke();
  }
  if (j.inv > 0 || j.escudo) anillo(j, 19, j.escudo ? oro : '#fff5c4bb', 2);
  g.save();
  g.translate(Math.round(j.x), Math.round(j.y));
  if (zoom > 1.15) {
    const escala = 1 + (zoom - 1) * 0.32;
    g.scale(escala, escala);
    g.strokeStyle = '#14092d';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-5, -37);
    g.lineTo(0, -32);
    g.lineTo(5, -37);
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = '#fff6c6';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#120832ab';
    g.beginPath();
    g.arc(0, -7, 17, 0, 6.284);
    g.fill();
  }
  if (j.izquierda) g.scale(-1, 1);
  const golpe = t - j.ultimoGolpe < 3;
  if (j.nube > t) {
    const altura = Math.sin(((j.nube - t) * Math.PI) / 21) * 19;
    g.translate(0, -altura);
    for (let k = -2; k <= 2; k++)
      o(k * 7, 9 + Math.sin(t * 0.7 + k) * 2, 9, 5, k % 2 ? '#fff2a3' : '#ffcb52');
  } else if (j.rodar) {
    for (let k = 0; k < 3; k++) {
      const ang = k * 2.094 + t * 0.5;
      l(20 * Math.cos(ang), 20 * Math.sin(ang), 22 * Math.cos(ang - 0.8), 22 * Math.sin(ang - 0.8), a, 2);
    }
  }
  const paso = mueve ? Math.sin(t * 0.58) : 0;
  g.drawImage(
    sprites[id],
    golpe ? -17 : -20,
    -28 - Math.round(mueve ? 3 * Math.abs(paso) : Math.sin(t * 0.13)),
    40,
    40,
  );
  g.restore();
  if (id === 2)
    for (let i = 0; i < 4; i++) r(j.x - 9 + i * 5, j.y + 17, 4, 2, i < j.turnos % 4 ? a : tinta);
  if (j.escudo) r(j.x - 12, j.y + 17, (24 * j.escudo) / 50, 2, oro);

  rotulo?.();
  r(j.x - 13, j.y + 12, 26, 4, tinta);
  r(j.x - 12, j.y + 13, (24 * Math.max(0, j.vida)) / j.max, 2, '#72fbb1');
  g.restore();
}
