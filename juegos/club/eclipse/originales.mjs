import { preparar } from './poses-rivales.mjs';
import { recorte, bordes, islas } from './recortes.mjs';

let solicitud, detalle;

export function detalleRivales(m) {
  if (solicitud?.m === m) return solicitud.listo;
  const actual = { m, hojas: {}, modelos: [], cuadros: new Map(), area: 0 };
  solicitud = actual;
  detalle = undefined;
  actual.listo = Promise.all(['criaturas', 'refuerzos', 'legion' + m, islas[m]].map(async (nombre) => {
    const im = new Image();
    im.src = nombre + '.png';
    await im.decode();
    actual.hojas[nombre] = im;
  })).then(() => {
    if (actual === solicitud) detalle = actual;
  }).catch(() => {
    // Si falla una lámina, las hojas móviles siguen cubriendo las 53 especies.
    if (actual === solicitud) solicitud = undefined;
  });
  return actual.listo;
}

// Separamos las articulaciones sobre la ilustración original, sin pasar
// por una ficha reducida. Los pivotes usan la misma cuadrícula de 64 unidades.
function modelo(m, id, hojas = detalle.hojas) {
  const { nombre, k, rect: [x, y, w, h] } = recorte(m, id);
  const lado = Math.ceil(Math.max(w, h) * 128 / 122);
  const base = document.createElement('canvas');
  base.width = base.height = lado;
  const ctx = base.getContext('2d');
  const dx = Math.floor((lado - w) / 2), dy = Math.floor((lado - h) / 2);
  ctx.save();
  for (const signo of [-1, 1]) {
    const puntos = bordes[nombre + (signo === 1 ? k : k - 1)];
    if (!puntos) continue;
    const borde = signo === 1 ? 0 : lado;
    ctx.beginPath();
    ctx.moveTo(borde, 0);
    for (const [u, v] of puntos) ctx.lineTo(dx + u - x, dy + v - y);
    ctx.lineTo(borde, lado);
    ctx.closePath();
    ctx.clip();
  }
  ctx.drawImage(hojas[nombre], x, y, w, h, dx, dy, w, h);
  ctx.restore();
  return { lado, render: preparar(base, id, m) };
}

// La ficha necesita una sola criatura. No reemplazar la caché de la isla
// de la partida cuando se hojean otras islas en el Atlas.
export async function ilustracionRival(m, id) {
  const { nombre } = recorte(m, id);
  const hoja = detalle?.hojas[nombre] || new Image();
  if (!hoja.src) hoja.src = nombre + '.png';
  await hoja.decode();
  const { render } = modelo(m, id, { [nombre]: hoja });
  return (g, fase) => {
    g.save();
    g.translate(-20, -20);
    g.scale(40 / 64, 40 / 64);
    render(g, fase % 8, fase >= 8);
    g.restore();
  };
}

// Compartir cada pose entre todos los enemigos de una especie. El presupuesto
// incluye el margen de las extremidades y evita crear un atlas de 16K por isla.
export const originalesListos = (m) => detalle?.m === m;

export function rivalOriginal(g, m, id, fase) {
  if (detalle?.m !== m || g.canvas.width < 1280) return false;
  const clave = id * 16 + fase;
  let c = detalle.cuadros.get(clave);
  if (!c) {
    const { lado, render } = (detalle.modelos[id] ??= modelo(m, id));
    const margen = Math.ceil(lado / 8);
    c = document.createElement('canvas');
    c.width = c.height = lado + 2 * margen;
    const ctx = c.getContext('2d');
    ctx.translate(margen, margen);
    ctx.scale(lado / 64, lado / 64);
    render(ctx, fase % 8, fase >= 8);
    detalle.area += c.width ** 2;
    while (detalle.area > 18000000 && detalle.cuadros.size) {
      const primera = detalle.cuadros.keys().next().value;
      detalle.area -= detalle.cuadros.get(primera).width ** 2;
      detalle.cuadros.delete(primera);
    }
    detalle.cuadros.set(clave, c);
  }
  const suave = g.imageSmoothingEnabled;
  if (id === 3 || id === 32 || id === 33) g.imageSmoothingEnabled = false;
  g.drawImage(c, -25, -25, 50, 50);
  g.imageSmoothingEnabled = suave;
  return true;
}
