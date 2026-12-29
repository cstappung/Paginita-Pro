import { recortes, bordes } from '/recortes.mjs';
const lienzo = (w, h = w) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const imagenes = new Map();
async function original(m, id) {
  const hoja =
    m < 0
      ? 'elenco'
      : id < 4
        ? 'criaturas'
        : id < 10
          ? 'refuerzos'
          : id < 34
            ? 'legiones'
            : ['santuario', 'jardin', 'ceniza'][m];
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
    const k = id < 4 ? m * 4 + id : id < 10 ? m * 6 + id - 4 : id < 34 ? m * 24 + id - 10 : id - 34;
    const [x, y, w, h] = recortes[hoja][k],
      s = 122 / Math.max(w, h);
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
// Se recortan piezas con sus pivotes. El borde interior se prolonga bajo la
// articulación, para que al separar un pie o abrir un ala no se vea el fondo.
function despiece(base, escala) {
  const partes = {};
  const g = base.getContext('2d');
  g.scale(escala, escala);
  return {
    cortar(nombre, x, y, puntos) {
      const path = new Path2D();
      path.moveTo(puntos[0], puntos[1]);
      for (let i = 2; i < puntos.length; i += 2) path.lineTo(puntos[i], puntos[i + 1]);
      path.closePath();
      const c = lienzo(base.width),
        ctx = c.getContext('2d');
      ctx.scale(escala, escala);
      ctx.clip(path);
      ctx.drawImage(base, 0, 0, base.width / escala, base.height / escala);
      partes[nombre] = { x, y, c };
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.fill(path);
      g.restore();
    },
    pintar(ctx, nombre, angulo = 0, dx = 0, dy = 0, ancho = 1, alto = 1) {
      const parte = partes[nombre];
      if (!parte && nombre !== 'cuerpo') return;
      const { x, y, c } = parte || { x: 0, y: 0, c: base };
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(angulo);
      ctx.scale(ancho, alto);
      ctx.drawImage(c, -x, -y, c.width / escala, c.height / escala);
      ctx.restore();
    },
  };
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
    const render = preparar(despiece(base, heroe ? 1 : 2), i, m);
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
    const render = preparar(despiece(await original(m, 3), 2), 3, m);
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
