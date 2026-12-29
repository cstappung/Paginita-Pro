import { anguloMira, radioMira } from './punteria.mjs';
import { doblon, pintarGemas } from './recompensas.mjs';
import { cargarLaminas, panoramica } from './laminas.mjs';
import { despiece } from './despiece.mjs';
import { preparar } from './poses-heroes.mjs';
import { cargarPoses, pose, heroe, uhd } from './fotogramas.mjs';
import { emisores } from './progresion.mjs';
import { agrupable, chispas, dibujarTropa } from './particulas.mjs';
import { firma } from './espectaculo.mjs';
import { animar, bailes } from './coreografia.mjs';
import { niveles } from './rangos.mjs';
import { tonos } from './botin.mjs';
import { cargarReliquias, icono } from './iconos.mjs';
import { marcas } from './bestiario.mjs';
const fichas = Array.from({ length: 162 }, () => lienzo(128, 128));
export const retrato = (m, id) => fichas[m * 54 + id];
export const emblema = (m) => retrato(m, 53);
import { zoomCamara } from './resolucion.mjs';
import { muestra, salidaSello } from './mundo.mjs';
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
const hitos = Array.from({ length: 9 }, () => lienzo(416, 416));
const actores = Array.from({ length: 8 }, () => lienzo(312, 312));
const decorado = Array.from({ length: 12 }, () => lienzo(360, 360));
export const sprites = Array.from({ length: 8 }, () => lienzo(320, 320));
// Primer plano del héroe activo. Las articulaciones se dibujan directamente
// sobre la pantalla, sin pasar por la hoja de combate de 128 px.
let retratosListos = false,
  modelo;
export function retratoHeroe(g, h, accion, k, x, y, lado) {
  if (!retratosListos) return;
  const fin = accion === 6;
  if (modelo?.h !== h || modelo.fin !== fin) {
    const copia = lienzo(312, 312);
    copia.getContext('2d').drawImage(actores[h], 0, 0);
    modelo = { h, fin, dibujar: preparar(despiece(copia, 312 / 256, 6), h, fin ? -3 : -1) };
  }
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.rect(-lado / 2, -lado / 2, lado, lado);
  g.clip();
  const escala = (lado * 0.375) / 128;
  g.scale(escala, escala);
  g.translate(-128, -128);
  modelo.dibujar(g, k, accion);
  g.restore();
}
async function cargar(url, destinos, x, y) {
  const imagen = new Image();
  imagen.src = url;
  await imagen.decode();
  destinos.forEach((c, i) => {
    const u = i % (x.length - 1),
      v = Math.floor(i / (x.length - 1)),
      g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(imagen, x[u], y[v], x[u + 1] - x[u], y[v + 1] - y[v], 0, 0, c.width, c.height);
  });
}
const rejilla = (n) => Array.from({ length: n + 1 }, (_, k) => k * 128);
let leidos = 0;
async function cargarEntorno() {
  await Promise.all([
    cargar(uhd() ? 'hitos.png' : 'hitos.webp', hitos, [0, 419, 835, 1254], [0, 414, 834, 1254]),
    cargar(uhd() ? 'biomas.png' : 'biomas.webp', decorado, [0, 372, 720, 1090, 1448], [0, 354, 720, 1086]),
  ]);
  const grandes = Array.from({ length: 4 }, () => lienzo(627, 627));
  await cargar('monumentos.png', grandes, [0, 624, 1254], [0, 625, 1254]);
  for (let m = 0; m < 3; m++) hitos[3 * m + 1] = grandes[m];
  decorado[0] = grandes[3];
}
const recursos = [
  cargarLaminas(sprites),
  cargarPoses(),
  cargarReliquias(),
  cargar('fichas.webp', fichas, rejilla(18), rejilla(9)),
  cargarEntorno(),
  cargar('elenco.webp', actores, [0, 312, 627, 933, 1254], [0, 312, 627, 936, 1254]).then(() => {
    retratosListos = true;
  }),
];
export const progreso = () => Math.floor((100 * leidos) / recursos.length);
export const listo = Promise.all(recursos.map((p) => p.then(() => leidos++)));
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
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  panoramica(g, m, w, h);
  return c;
}
// Dos orientaciones y ocho fases de cada tropa, con la misma coreografía del bestiario.
const atlas = new Map();
function soldado(m, id, z, accion = false) {
  const llave = m * 16384 + id * 200 + z * 2 + Number(accion);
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
    e.fotograma = (accion ? 8 : 0) + (i % 8);
    animar(g, m === 2 ? perfilar(sprite) : sprite, m, e, ritmo * (1 + (i % 8) / 8), z);
    g.restore();
  }
  atlas.set(llave, c);
  return c;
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
// Los dibujos puramente decorativos ceden tiempo al control y a las señales
// de ataque si la vista se acerca al presupuesto de 33 ms por paso.
const cargas = new WeakMap();
const salidas = new WeakMap();
const balas = ['#ff4175', '#b14aff', '#ff5026'].map((color) => {
  const c = lienzo(192, 192),
    g = c.getContext('2d');
  g.scale(3, 3);
  const orbe = (r, k, x = 32, y = 32) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = k;
    g.fill();
  };
  orbe(31, tinta);
  orbe(24, color);
  const fulgor = g.createRadialGradient(29, 28, 4, 32, 32, 25);
  fulgor.addColorStop(0, '#ffffff');
  fulgor.addColorStop(0.58, '#fff5cb9a');
  fulgor.addColorStop(1, '#26064733');
  orbe(24, fulgor);
  g.strokeStyle = '#fffaf096';
  g.lineWidth = 0.85;
  g.beginPath();
  g.arc(32, 32, 26, 0.1, 1.45);
  g.stroke();
  orbe(14, luz);
  orbe(8, '#fff');
  orbe(4, '#fff', 19, 18);
  return c;
});
// La flecha se ve junto al héroe aunque el dedo cubra la retícula.
// Los corchetes marcan el punto real de caída de los ataques de zona.
function dibujarMira(g, j, apunte, zoom) {
  const a = anguloMira(apunte), distancia = radioMira(apunte) / zoom;
  const acento = heroes[j.h][1], impacto = j.t - j.disparo < 4;
  g.save();
  g.scale(zoom, zoom);
  g.rotate(a);
  g.lineJoin = 'round';
  g.beginPath();
  const x = impacto ? 30 : 27;
  g.moveTo(x - 4, -4);
  g.lineTo(x + 2, 0);
  g.lineTo(x - 4, 4);
  g.lineTo(x - 2, 0);
  g.closePath();
  g.lineWidth = 2.6;
  g.strokeStyle = '#110a27';
  g.stroke();
  g.fillStyle = impacto ? '#fff' : acento;
  g.fill();
  if (distancia > 36) {
    g.translate(distancia, 0);
    g.rotate(-a);
    const r = impacto ? 6 : 8;
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      g.moveTo(-r, -r + 4);
      g.lineTo(-r, -r);
      g.lineTo(-r + 4, -r);
      g.rotate(Math.PI / 2);
    }
    g.lineWidth = 3;
    g.stroke();
    g.lineWidth = 1.45;
    g.strokeStyle = impacto ? acento : '#fffde3';
    g.stroke();
  }
  g.restore();
}
export function pintar(c, j, mueve, vista = c, apunte = 0) {
  const inicioDibujo = performance.now();
  const carga = cargas.get(c) ?? { media: 0, ligero: false };
  const ligero = carga.ligero && (j.enemigos.length > 320 || j.efectos.length > 180);

  const denso = j.enemigos.length > 120 || j.efectos.length > 180;
  const zoom = zoomCamara(j.t, sinZoom?.matches);
  const w = Math.ceil(vista.width * zoom),
    h = Math.ceil(vista.height * zoom),
    g = c.getContext('2d'),
    [r, l, o] = utiles(g, denso || c.width > vista.width);
  g.imageSmoothingEnabled = c.width > vista.width * 1.5;
  const { t, m, h: id } = j,
    a = heroes[id][1],
    x = Math.round(w / 2 - j.x),
    y = Math.round(h / 2 - j.y);
  g.save();
  const sx = c.width / vista.width,
    sy = c.height / vista.height;
  g.scale(sx / zoom, sy / zoom);
  g.translate(x, y);
  const [accion, celda] = pose(j, mueve);
  const dolor = t - j.herida;
  const sacudida =
    dolor < 7 && !j.bloqueado
      ? 4 * (1 - dolor / 7)
      : t - j.ultimoPoder < 6
        ? 2.5 * (1 - (t - j.ultimoPoder) / 6)
        : t - j.criticoFuerte < 3
          ? 1
          : 0;
  if (sacudida && !sinZoom?.matches)
    g.translate(Math.round(Math.sin(4 * t) * sacudida), Math.round(Math.cos(2 * t) * sacudida));
  const anillo = (p, d, k, b = 1) => {
    g.beginPath();
    g.arc(p.x, p.y, Math.max(0, d), 0, 6.284);
    g.strokeStyle = k;
    g.lineWidth = b;
    g.stroke();
  };
  escenario(g, j, w, h, decorado, hitos);
  // Reservar el contraste alto para siluetas, proyectiles y avisos de impacto.
  g.fillStyle = denso ? '#100d2d59' : '#100d2d38';
  g.fillRect(-x-8, -y-8, w+16, h+16);
  // Motas de luz, pétalos o ceniza a distinta velocidad del suelo.
  const local = j.regiones?.[muestra(j.x, j.y, m).region - 1];
  const viento = local?.id === 6 ? 2.6 : local?.id === 2 ? -0.85 : 0.3;
  const caida =
    [-0.08, 0.62, -0.42, 0.23, 0.85, -0.23, 0.13, -0.08, -0.64, -1.2, 0.4, -0.75][local?.id] ??
    (m === 2 ? -1 : 1) * 0.3;
  for (let i = 0; i < (ligero ? 8 : 22); i++) {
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
  // No enviar a Canvas los miles de cristales y proyectiles que quedaron
  // fuera de cámara. El motor sigue resolviendo todos los impactos.
  const fuera = (p, margen) => Math.abs(p.x - j.x) > w / 2 + margen || Math.abs(p.y - j.y) > h / 2 + margen;
  pintarGemas(g, j, w, h);
  const rotulo = tesoros(g, j, w, h);
  // Las filas de tropa van al fondo para que un cerco no tape cargas ni jefes.
  // Mientras haya presupuesto, los grupos usan también la hoja detallada.
  const agrupar = j.enemigos.length > 320 && (ligero || sx <= 2 || j.enemigos.length > 1200);
  if (agrupar) dibujarTropa(g, j, zoom, x, y, soldado, bailes, vista);
  for (const e of j.enemigos) {
    if (fuera(e, 55)) continue;
    if (agrupar && agrupable(e, j.enemigos.length > 600)) {
      if (e.elite || e.rango > 0 || e.marca >= 0) {
        const alto = e.y - e.tamano * 0.58;
        r(e.x - 4, alto - 2, 9, 4, tinta);
        r(e.x - 3, alto - 1, 7, 2, e.marca >= 0 ? marcas[e.marca][1] : e.elite ? oro : tonos[e.rango]);
      }
      if (e.flash > t || e.hielo > t || e.veneno > t || e.dosis)
        r(e.x - 2, e.y - 4, 5, 5, e.flash > t ? luz : e.hielo > t ? '#81daff' : '#baff57');
      continue;
    }
    if (e.hielo > t || e.lento > t) anillo(e, 10, e.hielo > t ? '#bdfaff' : '#75bdff88', e.hielo > t ? 3 : 1);

    const talla =
      e.tamano ??
      (e.mini ? 53 : e.especie >= 10 ? 33 : [29, 27, 34, 66, 39, 31, 38, 41, 30, 35][e.especie ?? e.tipo]) +
        (e.elite ? 4 : 0) +
        (niveles[e.rango]?.escala || 0);
    const z = e.tipo === 3 || e.mini ? talla : Math.round(talla * 0.84);
    if (e.veneno > t || e.dosis) anillo(e, 9, '#99fa59');

    if (denso && sx <= 1 && e.especie < 3 && !e.carrera) {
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
    g.drawImage(icono(15), x - 11, y - 11, 22, 22);
    if (j.t % 24 < 4) anillo({ x, y }, 11, tono, 0.7);
  }
  for (const p of j.tiros) {
    const { x, y, tipo } = p;
    if (tipo === 'mal' || fuera(p, 44)) continue;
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
  if (enjambre) chispas(g, j, zoom, x, y, a, ligero, vista);
  const maxCifras = ligero ? 2 : enjambre ? 4 : 9;
  let cifras = 0;
  for (const e of j.efectos) {
    const { x, y, r: d, q, tipo } = e,
      u = 1 - (e.fin - t) / e.d;
    if (enjambre && (tipo === 'golpe' || tipo === 'polvo' || (tipo === 'crit' && cifras >= maxCifras)))
      continue;
    if (tipo === 'dolor') continue;
    if (fuera(e, d + 45) && (!q || fuera(q, d + 45)) && tipo !== 'rayo' && tipo !== 'cobra') continue;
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
      heroe(g, id, 4, Math.min(7, Math.floor(u * 8)), x, y - 6, 42);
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
      const tramos = ligero ? 6 : 14;
      for (let k = 1; k <= tramos; k++) {
        const v = k / tramos,
          z = tipo === 'rayo' ? Math.sin(k * 78 + t) * 5 : Math.sin(v * 10 + t * 0.4) * 9;
        const bx = x + v * (q.x - x) + z,
          by = y + v * (q.y - y) - z;
        l(ax, ay, bx, by, a, 3);
        l(ax + 1, ay + 1, bx + 1, by + 1, luz);
        ax = bx;
        ay = by;
      }
    } else if (tipo === 'crit' || tipo === 'golpe') {
      if (u < 0.36 && !denso) {
        const alcance = (tipo === 'crit' ? 16 : 8) * (1 - u * 1.6);
        for (let k = 0; k < 4; k++) {
          const b = k * 1.571 + 0.38;
          l(
            x + 3 * Math.cos(b),
            y + 3 * Math.sin(b),
            x + alcance * Math.cos(b),
            y + alcance * Math.sin(b),
            k % 2 ? luz : a,
            2,
          );
        }
      }
      if ((tipo === 'crit' || j.enemigos.length < 20) && (Math.abs(x - j.x) > 21 || Math.abs(y - j.y - 7) > 22)) {
        g.fillStyle = tipo === 'crit' ? oro : luz;
        g.font = (tipo === 'crit' ? 11 : 8) + 'px Umbra';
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
    } else if (tipo === 'astillas') {
      const ancho = 4 + 9 * Math.abs(Math.cos(u * Math.PI * 2));
      g.drawImage(doblon(), x - ancho / 2, y - 9 - 16 * Math.sin(u * Math.PI), ancho, 13);
    } else if (tipo === 'cristal') {
      for (let i = 0; i < 10; i++) {
        const s = u * d;
        r(
          x + Math.sin(i * 2.4) * s,
          y + Math.cos(i * 2.4) * s,
          3,
          3,
          i % 2 ? luz : a,
        );
      }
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
    if (e.carrera > t && !fuera(e, 160)) {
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
      if (z.inicio > t || fuera(z, 222)) continue;
      g.save();
      g.translate(z.x, z.y);
      g.rotate(z.a);
      const d = Math.min(1, (z.fin - t) / Math.max(1, z.fin - z.inicio));
      for (let i = 0; i < (z.refuerzos || 0); i++) {
        for (const lado of [-1, 1]) r(lado * (138 + 12 * i), -5, 5, 10, '#ffe989');
      }
      if (denso) r(-205, -16, 410, 32, '#140927ae');
      r(-205, -14, 410, 28, d < 0.24 ? '#ff404ab0' : '#ff3c6055');
      for (const lado of [-1, 1]) {
        r(-205, 14 * lado, 410, denso ? 2 : 1, '#ff6678');
        r(-205, 14 * lado * d, 410, 1, '#fff4be');
      }
      g.restore();
    } else if (z.tipo === 'riesgo') {
      if (fuera(z, z.r + 28)) continue;
      if (z.cerco) {
        anillo(z, z.r, '#270721', 6);
        for (let k = 0; k < 8; k++) {
          const b = k * 0.7854 + t * 0.04;
          const d = z.r + 4 + (z.fin - t) * 0.28;
          l(
            z.x + Math.cos(b) * d,
            z.y + Math.sin(b) * d,
            z.x + Math.cos(b) * z.r,
            z.y + Math.sin(b) * z.r,
            '#fff198',
            3,
          );
        }
      }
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
      const urgente = z.fin - t <= 12 || z.cerco;
      if (denso || urgente || m === 2) {
        anillo(z, z.r, urgente ? '#120623' : '#170a2a99', urgente ? 6 : 4);
        if (z.fin - t < 10) {
          g.fillStyle = '#ff323841';
          g.beginPath();
          g.arc(z.x, z.y, z.r, 0, 6.284);
          g.fill();
        }
        o(z.x, z.y, 6, 9, '#170a2a');
      }
      anillo(z, z.r, urgente ? '#ff4269' : '#ff977ccc', urgente ? 3 : 1.5);
      if (urgente || m !== 2) anillo(z, z.r * Math.min(1, (z.fin - t) / 42), '#fff2ab', urgente ? 2 : 1);
      r(z.x - 1, z.y - 6, 3, 7, '#ff725b');
      r(z.x - 1, z.y + 3, 3, 2, luz);
    }
  if (j.flanco) {
    const { x, y, a, inicio, hueco } = j.flanco;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const px = -148 + ((t - inicio) % 8);
    for (let i = -12; i <= 12; i++) {
      if (Math.abs(i - hueco) <= 1) continue;
      for (const lado of [-1, 1]) {
        l(px, 15 * i + lado * 4, px + 6, 15 * i, tinta, 5);
        l(px, 15 * i + lado * 4, px + 6, 15 * i, '#ff6576', 2);
      }
    }
    for (let k = 0; k <= 10; k++) {
      const x = -140 + k * 16;
      for (const lado of [-1, 1]) {
        r(x, hueco * 15 + lado * 21 - 2, 9, 4, tinta);
        r(x + 1, hueco * 15 + lado * 21 - 1, 7, 2, '#6dffb7');
      }
    }
    g.restore();
  }
  for (const p of j.tiros)
    if (p.tipo === 'mal' && !fuera(p, 22)) {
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
      const radio = denso ? 9 : 7;
      g.drawImage(balas[m], Math.round(p.x) - radio, Math.round(p.y) - radio, 2 * radio, 2 * radio);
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
      heroe(g, id, accion, celda, j.x + 65 * Math.cos(b), j.y + 65 * Math.sin(b) - 8, 52);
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
  if (j.selloTiempo) {
    const z = j.selloTiempo;
    const u = (z.fin - t) / 90;
    anillo(z, z.r, '#1c073c', 6);
    anillo(z, z.r, '#d298ff', 3);
    anillo(z, z.r * u, '#efa6ff', 1);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      const x = z.x + Math.cos(a) * z.r,
        y = z.y + Math.sin(a) * z.r;
      o(x, y, 4, 4, tinta);
      o(x, y, 3, 3, i < 12 * u ? '#fff2ce' : '#7533a8');
    }
    for (const [i, p] of z.ruta.entries()) {
      const d = i === z.ruta.length - 1 ? 6 : (i - Math.floor(t / 3)) % 5 === 0 ? 4 : 2;
      o(p.x, p.y, d + 1, d + 1, tinta);
      o(p.x, p.y, d, d, '#6dffb7');
    }
  }
  if (j.mira?.fin > t && !j.selloTiempo) {
    let guia = salidas.get(j.mira);
    if (!guia || t - guia.t >= 6) {
      guia = { t, ruta: salidaSello(j, j.mira) };
      salidas.set(j.mira, guia);
    }
    if (guia.ruta) {
      const meta = guia.ruta.at(-1);
      for (const p of guia.ruta) {
        o(p.x, p.y, 4, 4, tinta);
        o(p.x, p.y, 2, 2, '#57ffc8');
      }
      g.save();
      g.translate(meta.x, meta.y);
      g.rotate(Math.atan2(meta.y - j.y, meta.x - j.x));
      for (const d of [-1, 1]) {
        l(-7, 8 * d, 2, 0, tinta, 8);
        l(-7, 8 * d, 2, 0, '#83ffac', 4);
      }
      g.restore();
    }
  }
  if (j.ventana) {
    // Marcas abiertas, sin tapar al personaje ni el contorno del impacto.
    const cerca = j.ventana === 2;
    for (const lado of [-1, 1]) {
      const x = j.x + lado * (cerca ? 20 : 25);
      for (const dy of [-1, 1]) {
        l(x + lado * 5, j.y + dy * 5, x, j.y, '#160920', 5);
        l(x + lado * 5, j.y + dy * 5, x, j.y, cerca ? '#fff7ab' : '#ffae52', 2);
      }
    }
  }
  if (j.inv > 0 || j.escudo) anillo(j, 19, j.escudo ? oro : '#fff5c4bb', 2);
  g.save();
  g.translate(Math.round(j.x), Math.round(j.y));
  if (zoom > 1.15) {
    const escala = 1 + (zoom - 1) * 0.48;
    if (denso) {
      // Los anillos no cambian el radio de colisión. El contraste se conserva
      // sobre lava, avisos de impacto y grupos de cientos de sprites.
      anillo({ x: 0, y: -6 }, 28, '#0b0628', 6);
      anillo({ x: 0, y: -6 }, 28, '#8afcff', 2.5);
    }
    g.scale(escala, escala);
    g.strokeStyle = '#14092d';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-8, -43);
    g.lineTo(0, -35);
    g.lineTo(8, -43);
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = '#fff6c6';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#120832cf';
    g.beginPath();
    g.arc(0, -7, 17, 0, 6.284);
    g.fill();
  }
  const frente = apunte ? anguloMira(apunte) : accion === 2 ? j.anguloGolpe : undefined;
  if (Math.abs(Math.cos(frente)) > 0.05 ? Math.cos(frente) < 0 : j.izquierda)
    g.scale(-1, 1);
  if (j.nube > t) {
    const altura = Math.sin(((j.nube - t) * Math.PI) / (j.version >= 12 ? 15 : 21)) * 19;
    g.translate(0, -altura);
    for (let k = -2; k <= 2; k++)
      o(k * 7, 9 + Math.sin(t * 0.7 + k) * 2, 9, 5, k % 2 ? '#fff2a3' : '#ffcb52');
  } else if (j.rodar) {
    for (let k = 0; k < 3; k++) {
      const ang = k * 2.094 + t * 0.5;
      l(20 * Math.cos(ang), 20 * Math.sin(ang), 22 * Math.cos(ang - 0.8), 22 * Math.sin(ang - 0.8), a, 2);
    }
  }
  const protagonista = sx > 2.2 ? retratoHeroe : heroe;
  protagonista(g, id, accion, celda, 0, -6, 44);
  g.restore();
  if (apunte) {
    g.save();
    g.translate(Math.round(j.x), Math.round(j.y));
    dibujarMira(g, j, apunte, zoom);
    g.restore();
  }
  if (id === 2)
    for (let i = 0; i < 4; i++)
      r(j.x - 9 + i * 5, j.y + (j.escudo ? 21 : 17), 4, 2, i < j.turnos % 4 ? a : tinta);
  if (j.escudo) r(j.x - 12, j.y + 17, (24 * j.escudo) / 60, 2, oro);

  rotulo?.();
  if (j.leccion) {
    const x = Math.round(j.x);
    const y = Math.round(j.y) - 47;
    g.save();
    g.textAlign = 'center';
    g.font = '10px Negra';
    const d = Math.ceil(g.measureText(j.leccion).width / 2) + 6;
    r(x - d - 2, y - 2, d * 2 + 4, 19, tinta);
    r(x - d, y, d * 2, 15, '#ffdd6b');
    r(x - 3, y + 15, 6, 2, '#ffdd6b');
    r(x - 1, y + 17, 2, 2, '#ffdd6b');
    g.fillStyle = tinta;
    g.fillText(j.leccion, x, y + 11);
    g.restore();
  }
  if (j.sobrecarga > t) {
    const tiempo = (j.sobrecarga - t) / 45;
    for (const lado of [-1, 1]) {
      const x = j.x + 16 * lado;
      l(x, j.y + 14, x + lado * 8 * tiempo, j.y + 14 - 5 * tiempo, tinta, 5);
      l(x, j.y + 14, x + lado * 8 * tiempo, j.y + 14 - 5 * tiempo, '#ffe47d', 2);
    }
  }
  r(j.x - 13, j.y + 12, 26, 4, tinta);
  if (dolor < 15) {
    const col = j.bloqueado ? '#89efff' : '#ff596f';
    if (!j.bloqueado) r(j.x - 12, j.y + 13, (24 * j.vidaAntes) / j.max, 2, col);
    g.font = 'bold 12px Umbra';
    g.textAlign = 'center';
    const txt = j.bloqueado ? 'Bloqueo' : '−' + j.recibido;
    g.strokeStyle = '#130a20';
    g.lineWidth = 3;
    g.strokeText(txt, j.x, j.y - 31 - dolor);
    g.fillStyle = col;
    g.fillText(txt, j.x, j.y - 31 - dolor);
  }
  r(j.x - 12, j.y + 13, (24 * Math.max(0, j.vida)) / j.max, 2, j.vida <= j.max * 0.3 ? '#ff506c' : '#72fbb1');
  g.restore();
  // Marco en píxeles de pantalla, independiente del zoom y de la posición
  // donde se sufrió la herida. Un bloqueo tiene su propio color.
  if (dolor < 12) {
    g.save();
    g.globalAlpha = (1 - dolor / 12) * (sinZoom?.matches ? 0.45 : 1);
    g.strokeStyle = j.bloqueado ? '#4af5ff9c' : '#ff345db8';
    g.lineWidth = (j.bloqueado ? 8 : 14) * sx;
    g.strokeRect(0, 0, c.width, c.height);
    g.restore();
  }
  carga.media = 0.84 * carga.media + 0.16 * Math.min(70, performance.now() - inicioDibujo);
  if (carga.media > 12) carga.ligero = true;
  if (carga.media < 6) carga.ligero = false;
  cargas.set(c, carga);
}
