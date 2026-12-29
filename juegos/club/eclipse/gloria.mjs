import { capacidadClasica, rareza, reliquias } from './botin.mjs';
import { presentarIcono } from './iconos.mjs';
import { aureola, brillo, firmamento, inscripcion, luz, medallon } from './orfebreria.mjs';

// Los suministros tienen claves negativas. Hasta v8 una mochila llena recibía favores.
// Las escenas muestran la oferta resuelta y nunca vuelven a sortearla.
export function legendarias(j) {
  if ((j.version < 9 && j.equipo.length >= capacidadClasica) || !(j.tienda || j.oferta)) return [];
  return j.opciones.filter((id) => Number.isInteger(id) && id >= 0 && rareza(id) === 4);
}
export const finRuleta = 2.06;
export const duracionGloria = 2.26;
const fase = (t, inicio, largo) => Math.max(0, Math.min(1, (t - inicio) / largo));

export function gloria(g, ids, reloj, breve, alto = g.canvas.height) {
  const t = breve ? 1.5 : reloj;
  const vertical = fase(alto, 280, 180);
  const y = 81 + (alto - 202) * 0.44;
  const salida = 1 - (1 - fase(t, 0.08, 0.57)) ** 4;
  const golpe = Math.sin(Math.PI * fase(t, 0.12, 0.57));
  const n = ids.length;
  // El aro acompaña al tamaño físico del grabado. Las alas conservan su envergadura.
  const densidad = g.getTransform().a;
  const radio = Math.min(
    n === 1 ? 43 + vertical * 14 : n === 2 ? 38 : 33,
    Math.max(33, 384 / (densidad * 1.19)),
  );
  const paso = n === 2 ? 132 : 109;
  const nombres = ids.map((id) => reliquias[id][0]);
  g.save();
  firmamento(g, alto, y, t, salida);
  g.translate(180, y);
  if (golpe) {
    g.save();
    g.globalAlpha = golpe;
    luz(g, 0, 0, 125, '#fff0ae');
    const halo = g.createLinearGradient(-29, 0, 29, 0);
    for (const [p, c] of [
      [0, '#fb892e00'],
      [0.46, '#ffea76'],
      [0.5, '#fff'],
      [0.54, '#ffea76'],
      [1, '#fb892e00'],
    ])
      halo.addColorStop(p, c);
    g.fillStyle = halo;
    g.fillRect(-29, -y, 58, alto);
    g.restore();
  }
  if (salida) {
    g.save();
    const alas = salida * (1 + 0.25 * vertical);
    g.scale(alas, alas);
    aureola(g, t, salida);
    g.restore();
    for (const [i, id] of ids.entries()) {
      g.save();
      g.translate((i - (n - 1) / 2) * paso * salida, 8 * (1 - salida) - 1.5 * Math.sin(t * 3 + i));
      const escala = salida * (1 + 0.1 * golpe);
      g.scale(escala, escala);
      medallon(g, t, radio);
      presentarIcono(g, reliquias[id][2], 0, 0, radio * 1.39);
      for (const d of [-1, 1])
        brillo(g, d * radio * 0.74, -d * radio * 0.66, 3.6 + 1.6 * Math.sin(t * 6 + d));
      g.restore();
    }
  }
  g.globalAlpha = fase(t, 0.23, 0.25);
  g.translate(-180, 0);
  const linea = (alto - 202) * 0.1 + 73 + vertical * 20;
  inscripcion(g, linea, n === 1 ? '¡Legendario!' : '¡' + n + ' legendarios!', n === 1 ? nombres[0] : '');
  if (n > 1) {
    g.textAlign = 'center';
    g.font = (n === 2 ? 12 : 10) + 'px Negra';
    g.fillStyle = '#fff0c6';
    // Se conserva el orden de las cartas del cofre, incluso con nombres largos.
    for (const [i, nombre] of nombres.entries()) {
      const x = 180 + (i - (n - 1) / 2) * paso;
      const palabras = nombre.split(' ');
      const limite = n === 2 ? 127 : 102;
      const separar = g.measureText(nombre).width > limite && palabras.length > 1;
      g.fillText(separar ? palabras[0] : nombre, x, linea + 19, limite);
      if (separar) g.fillText(palabras.slice(1).join(' '), x, linea + 32, limite);
    }
  }
  g.restore();
}
