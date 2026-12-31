import { despiece } from '/despiece.mjs';
import { recorte, bordes } from '/recortes.mjs';
const lienzo = (w, h = w) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const imagenes = new Map();
async function original(m, id) {
  const ficha = m < 0 ? null : recorte(m, id);
  const hoja = ficha?.nombre ?? 'elenco';
  if (!imagenes.has(hoja)) {
    const im = new Image();
    im.src = '/' + hoja + '.png';
    await im.decode();
    imagenes.set(hoja, im);
  }
  const im = imagenes.get(hoja),
    lado = m < 0 ? 256 : 128,
    c = lienzo(lado),
    g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  if (m < 0) {
    const xs = [0, 312, 627, 933, 1254],
      ys = [0, 312, 627],
      u = id % 4,
      v = id >> 2;
    g.drawImage(im, xs[u], ys[v], xs[u + 1] - xs[u], ys[v + 1] - ys[v], 0, 0, 256, 256);
  } else {
    const {
      k,
      rect: [x, y, w, h],
    } = ficha;
    const s = 122 / Math.max(w, h);
    for (const lado of [-1, 1]) {
      const puntos = bordes[hoja + (lado === 1 ? k : k - 1)];
      if (!puntos) continue;
      const borde = lado === 1 ? 0 : 128;
      g.beginPath();
      g.moveTo(borde, 0);
      for (const [u, v] of puntos) g.lineTo(64 + (u - x - w / 2) * s, 64 + (v - y - h / 2) * s);
      g.lineTo(borde, 128);
      g.closePath();
      g.clip();
    }
    g.drawImage(im, x, y, w, h, (128 - w * s) / 2, (128 - h * s) / 2, w * s, h * s);
  }
  return c;
}
export async function dibujar(m) {
  const ocaso = m === -3,
    heroe = m < 0,
    lado = heroe ? 128 : 80,
    cols = ocaso ? 12 : heroe ? 8 : 16,
    filas = ocaso ? 16 : heroe ? 48 : 53;
  const hoja = lienzo(cols * lado, filas * lado),
    g = hoja.getContext('2d');
  const { preparar } = await import(heroe ? '/poses-heroes.mjs' : '/poses-rivales.mjs');
  for (let i = 0; i < (heroe ? 8 : 53); i++) {
    const base = await original(m, i);
    const render = preparar(heroe ? despiece(base, 1) : base, i, m);
    for (let k = 0; k < (ocaso ? 24 : heroe ? 48 : 16); k++) {
      const x = (k % cols) * lado,
        y = (heroe ? i * (ocaso ? 2 : 6) + Math.floor(k / cols) : i) * lado;
      g.save();
      g.beginPath();
      g.rect(x, y, lado, lado);
      g.clip();
      g.translate(x + lado / 2, y + lado / 2);
      const s = heroe ? 0.375 : 1;
      g.scale(s, s);
      g.translate(heroe ? -128 : -32, heroe ? -128 : -32);
      if (ocaso) render(g, k, 6);
      else render(g, k % 8, Math.floor(k / 8));
      g.restore();
    }
  }
  // Limpiar píxeles translúcidos de los contornos para tamaños fraccionarios.
  const pix = g.getImageData(0, 0, hoja.width, hoja.height);
  for (let i = 3; i < pix.data.length; i += 4) pix.data[i] = pix.data[i] < 94 ? 0 : 255;
  g.putImageData(pix, 0, 0);
  return hoja;
}

// Las 159 fichas del atlas y los tres escudos caben en una sola textura.
export async function fichas() {
  const hoja = lienzo(18 * 128, 9 * 128),
    g = hoja.getContext('2d');
  for (let i = 0; i < 162; i++)
    g.drawImage(await original(Math.floor(i / 54), i % 54), (i % 18) * 128, Math.floor(i / 18) * 128);
  return hoja;
}

// Para el primer plano del duelo se conserva la resolución original del retrato.
export async function guardianes() {
  const hoja = lienzo(8 * 160, 3 * 160);
  const g = hoja.getContext('2d');
  const { preparar } = await import('/poses-rivales.mjs');
  for (let m = 0; m < 3; m++) {
    const render = preparar(await original(m, 3), 3, m);
    for (let k = 0; k < 8; k++) {
      g.save();
      g.translate(k * 160 + 16, m * 160 + 16);
      g.scale(2, 2);
      render(g, k, 0);
      g.restore();
    }
  }
  return hoja;
}

// Prueba sin depender de la silueta ni de los huecos intencionales de cada
// ilustración. Forzar la separación de alas, patas y mandíbulas sobre color liso.
export async function comprobar() {
  const { preparar } = await import('/poses-rivales.mjs');
  const { dibujarTropa } = await import('/particulas.mjs');
  const base = lienzo(128),
    fondo = base.getContext('2d');
  const g = lienzo(80).getContext('2d', { willReadFrequently: true });
  fondo.fillStyle = '#592871ed';
  fondo.fillRect(0, 0, 128, 128);
  for (let m = 0; m < 3; m++)
    for (let id = 0; id < 53; id++) {
      const pose = preparar(base, id, m);
      for (let fase = 0; fase < 16; fase++) {
        g.clearRect(0, 0, 80, 80);
        pose(g, fase % 8, fase >= 8);
        const pix = g.getImageData(16, 16, 32, 32).data;
        for (let i = 3; i < pix.length; i += 4)
          if (pix[i] !== 255) throw Error(`Transparencia en isla ${m}, rival ${id}, fase ${fase}`);
      }
    }

  // La sombra del segundo soldado cae sobre el centro del primero.
  const hoja = lienzo(448, 112),
    soldado = hoja.getContext('2d');
  soldado.fillStyle = '#ff0000';
  soldado.fillRect(24, 24, 8, 8);
  soldado.fillStyle = '#09052090';
  soldado.fillRect(24, 34, 8, 8);
  const enemigos = [40, 30].map((y) => ({ x: 40, y, especie: 0, id: 0, tamano: 28 }));
  g.clearRect(0, 0, 80, 80);
  dibujarTropa(g, { m: 0, t: 0, x: 40, enemigos }, 1, 0, 0, () => hoja, [[{ ritmo: 16 }]], g.canvas);
  if (g.getImageData(40, 40, 1, 1).data[3] !== 255) throw Error('La sombra atravesó el soldado');
  if (g.getImageData(40, 50, 1, 1).data[3] !== 144) throw Error('La sombra perdió su transparencia');
}
