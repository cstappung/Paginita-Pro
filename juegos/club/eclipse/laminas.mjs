// Las láminas de presentación son independientes de las articulaciones de
// combate. Cada figura ocupa una celda y conserva su proporción de origen.
const vistas = [];
const viajeros = [];
let titanes;
export const materiales = new Image();
async function imagen(url) {
  const im = new Image();
  im.src = url;
  await im.decode();
  return im;
}
export function cargarVista(m) {
  return (vistas[m] ??= imagen('vista' + m + '.webp').then((im) => (fondos[m] = im)));
}
const fondos = [];
export function cargarLaminas(sprites) {
  materiales.src = 'materiales.webp';
  return Promise.all([
    materiales.decode(),
    imagen('titanes.webp').then((im) => (titanes = im)),
    ...[0, 1].map(async (n) => {
      const hoja = await imagen('viajeros' + n + '.webp');
      viajeros[n] = hoja;
      for (let i = 0; i < 4; i++) {
        const c = sprites[4 * n + i];
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        ilustrar(g, 4 * n + i, c.width / 2, c.height / 2, c.width);
      }
    }),
  ]);
}
export function ilustrar(g, h, x, y, lado) {
  const hoja = viajeros[h >> 2];
  if (!hoja) return;
  const celda = hoja.width / 2;
  g.drawImage(hoja, (h % 2) * celda, ((h >> 1) % 2) * celda, celda, celda,
    x - lado / 2, y - lado / 2, lado, lado);
}
export function contrincante(g, m) {
  const lado = titanes.height;
  g.drawImage(titanes, m * lado, 0, lado, lado, -62, -62, 124, 124);
}

// Ajuste de encuadre anclado en el pedestal. También se usa al girar el móvil.
export function panoramica(g, m, w, h, avance = 0) {
  const im = fondos[m];
  if (!im) return;
  const escala = Math.max(w / im.width, h / im.height) * (1 + avance * 0.065);
  const ancho = im.width * escala, alto = im.height * escala;
  const y = Math.min(0, Math.max(h - alto, h * 0.765 - alto * [0.75, 0.705, 0.725][m]));
  g.drawImage(im, (w - ancho) / 2, y, ancho, alto);
  const sombra = g.createLinearGradient(0, 0, 0, h);
  sombra.addColorStop(0, '#0c082967');
  sombra.addColorStop(0.46, '#130f2600');
  sombra.addColorStop(0.81, '#130f2600');
  sombra.addColorStop(1, '#0906249a');
  g.fillStyle = sombra;
  g.fillRect(0, 0, w, h);
}

// Grabado vectorial sobre la pantalla. Las líneas más finas conservan el
// mismo grosor relativo al pasar del pedestal al primer plano del prólogo.
export function astrolabio(g, radio, t, color) {
  g.save();
  g.scale(radio / 100, radio / 100);
  g.rotate(t * 0.11);
  for (const r of [76, 82, 95, 99]) {
    g.lineWidth = r === 95 ? 1.15 : 0.5;
    g.strokeStyle = r === 82 ? color : '#ffebb7ad';
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    g.rotate(Math.PI / 30);
    if (i % 5) {
      g.fillStyle = '#fff2c298';
      g.fillRect(-0.4, 90, 0.8, 5);
      continue;
    }
    g.beginPath();
    g.moveTo(0, 76);
    g.lineTo(3.3, 86);
    g.lineTo(0, 99);
    g.lineTo(-3.3, 86);
    g.closePath();
    g.fillStyle = '#241738';
    g.fill();
    g.strokeStyle = '#ffe8a9';
    g.lineWidth = 0.8;
    g.stroke();
    g.fillStyle = color;
    g.fillRect(-1.2, 84, 2.4, 5);
  }
  g.restore();
}
