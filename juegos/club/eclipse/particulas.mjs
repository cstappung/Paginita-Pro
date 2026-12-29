import { originalesListos, rivalOriginal } from './originales.mjs';
// Una única textura dinámica para los destellos que pueden coincidir por millares.
// Los avisos de peligro y los poderes se dibujan por encima a resolución completa.
const particulas = Array.from({ length: 8 }, (_, k) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = i * 2.4 + k * 0.065,
      d = 2 + k * (i % 3 === 0 ? 2.5 : 1.6);
    return [Math.round(Math.sin(a) * d), Math.round(Math.cos(a) * d)];
  }),
);
let capa, ctx, imagen;
export function chispas(g, j, zoom, x, y, color, ligero, vista) {
  const { width: w, height: h } = vista;
  if (!capa || capa.width !== w || capa.height !== h) {
    capa = document.createElement('canvas');
    capa.width = w;
    capa.height = h;
    ctx = capa.getContext('2d');
    imagen = ctx.createImageData(w, h);
  }
  const pix = imagen.data;
  pix.fill(0);
  const rojo = parseInt(color.slice(1, 3), 16),
    verde = parseInt(color.slice(3, 5), 16),
    azul = parseInt(color.slice(5, 7), 16);
  function poner(x, y, a, r = 255, g = 248, b = 194) {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const k = (y * w + x) * 4;
    pix[k] = r;
    pix[k + 1] = g;
    pix[k + 2] = b;
    pix[k + 3] = a;
  }
  for (const e of j.efectos) {
    const tipo = e.tipo;
    if (tipo !== 'golpe' && tipo !== 'crit' && tipo !== 'polvo') continue;
    const u = (e.fin - j.t) / e.d;
    const px = Math.round((e.x + x) / zoom),
      py = Math.round((e.y + y) / zoom),
      a = u * ((e.x - j.x) ** 2 + (e.y - j.y) ** 2 < 10000 ? 68 : 150);
    if (px < -22 || px > w + 22 || py < -22 || py > h + 22) continue;
    if (tipo === 'polvo') {
      const grupo = particulas[Math.max(0, Math.min(7, Math.floor(8 - u * 8)))];
      for (let i = 0; i < (ligero ? 4 : 10); i++) {
        const dx = px + Math.round(grupo[i][0] / zoom),
          dy = py + Math.round(grupo[i][1] / zoom);
        if (i % 2) poner(dx, dy, a);
        else poner(dx, dy, a, rojo, verde, azul);
        if (u > 0.33) poner(dx + 1, dy, a, rojo, verde, azul);
      }
    } else if (tipo === 'crit') {
      for (let d = -2; d <= 2; d++) poner(px + d, py, a, 255, 176, 62);
      for (let d = -2; d <= 2; d++) poner(px, py + d, a);
    } else {
      poner(px, py - 3, a);
      poner(px + 1, py - 3, a);
    }
  }
  ctx.putImageData(imagen, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(capa, 0, 0, g.canvas.width, g.canvas.height);
  g.restore();
}

// Recorta la parte transparente del fotograma y conserva únicamente los píxeles
// visibles. La posición del enemigo y su radio de contacto siguen en el motor.
const fotogramas = new WeakMap();
const alfa = new Int32Array(Uint8Array.of(0, 0, 0, 255).buffer)[0];
function recortar(atlas, lado) {
  let cache = fotogramas.get(atlas);
  if (!cache) fotogramas.set(atlas, (cache = new Map()));
  if (cache.has(lado)) return cache.get(lado);
  const tmp = document.createElement('canvas');
  tmp.width = 8 * lado;
  tmp.height = 2 * lado;
  const g = tmp.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(atlas, 0, 0, tmp.width, tmp.height);
  const rgba = g.getImageData(0, 0, tmp.width, tmp.height);
  const px = new Uint32Array(rgba.data.buffer);
  const cuadros = [];
  for (let i = 0; i < 16; i++) {
    const puntos = [];
    for (let y = 0; y < lado; y++)
      for (let x = 0; x < lado; x++) {
        const k = (y + (i >> 3) * lado) * tmp.width + (i % 8) * lado + x;
        const a = k * 4 + 3;
        if (rgba.data[a] < 115) continue;
        // La sombra (#09052090) conserva su alfa. El resto de la silueta
        // queda sólido al reducir el atlas, incluso al solapar dos soldados.
        if (rgba.data[a] > 144) rgba.data[a] = 255;
        puntos.push(x, y, px[k]);
      }
    cuadros.push(new Int32Array(puntos));
  }
  if (cache.size >= 2) cache.delete(cache.keys().next().value);
  cache.set(lado, cuadros);
  return cuadros;
}
let campo, escena, datos, destino;
export const agrupable = (e, masivo) =>
  e.horda ||
  (e.especie < 3 && !e.carrera && !e.elite) ||
  (masivo && e.tipo !== 3 && !e.mini && e.rango < 3 && e.tamano <= 48);
export function dibujarTropa(g, j, zoom, x, y, soldado, bailes, vista) {
  const { width: w, height: h } = vista;
  // En UHD la tropa usa el mismo banco de poses que los enemigos cercanos.
  // No pasar por el lienzo de 533×300 cuando hay cientos de rivales.
  const nativa = g.canvas.width >= 1280 && originalesListos(j.m);
  if (!nativa && (!campo || campo.width !== w || campo.height !== h)) {
    campo = document.createElement('canvas');
    campo.width = w;
    campo.height = h;
    escena = campo.getContext('2d');
    datos = escena.createImageData(w, h);
    destino = new Uint32Array(datos.data.buffer);
  }
  // El volcado directo al búfer no mezcla colores como Canvas. Impedir que
  // la sombra de un soldado perfore el cuerpo de otro que ya se dibujó.
  function poner(k, color) {
    if (!destino[k] || (color & alfa) === alfa) destino[k] = color;
  }
  const lado = Math.round(28 / zoom) * 2;
  const { m, t } = j,
    tipos = [];
  if (!nativa) destino.fill(0);
  for (const e of j.enemigos) {
    if (!agrupable(e, j.enemigos.length > 600)) continue;
    const dx = Math.round((x + e.x) / zoom) - lado / 2,
      dy = Math.round((y + e.y) / zoom) - lado / 2;
    if (dx <= -lado || dy <= -lado || dx >= w || dy >= h) continue;
    const id = e.especie;
    const accion = e.carrera > t || t - e.ultimoAtaque < 8;
    const fase =
      e.hielo > t
        ? 0
        : accion
          ? e.carrera > t
            ? 3 - Math.min(3, Math.floor((e.carrera - t) / 5))
            : 4 + Math.floor((t - e.ultimoAtaque) / 2)
          : Math.floor((t * 8) / bailes[m][id].ritmo + e.id * 8) % 8;
    if (nativa) {
      const escala = Math.round(e.tamano * 0.84) / 40;
      g.save();
      g.translate(Math.round(e.x), Math.round(e.y));
      g.scale(e.x > j.x ? -escala : escala, escala);
      rivalOriginal(g, m, id, (accion ? 8 : 0) + fase);
      g.restore();
      continue;
    }
    const clave = id * 200 + e.tamano * 2 + Number(accion);
    const cuadros = (tipos[clave] ??= recortar(soldado(m, id, Math.round(e.tamano * 0.84), accion), lado));
    const puntos = cuadros[fase + (e.x > j.x ? 8 : 0)];
    const inicio = dy * w + dx;
    if (dx >= 0 && dx + lado <= w && dy >= 0 && dy + lado <= h) {
      for (let i = 0; i < puntos.length; i += 3) poner(inicio + puntos[i] + puntos[i + 1] * w, puntos[i + 2]);
    } else
      for (let i = 0; i < puntos.length; i += 3) {
        const a = dx + puntos[i],
          b = dy + puntos[i + 1];
        if (a >= 0 && b >= 0 && a < w && b < h) poner(b * w + a, puntos[i + 2]);
      }
  }
  if (nativa) return;
  escena.putImageData(datos, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  // La tropa queda en un plano más frío que los proyectiles y contornos rojos.
  if (j.enemigos.length > 320) {
    escena.globalCompositeOperation = 'source-atop';
    escena.fillStyle = '#170d4466';
    escena.fillRect(0, 0, w, h);
    escena.globalCompositeOperation = 'source-over';
  }
  g.drawImage(campo, 0, 0, g.canvas.width, g.canvas.height);
  g.restore();
}
