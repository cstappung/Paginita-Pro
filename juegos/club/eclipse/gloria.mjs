import { capacidadClasica, rareza, reliquias } from './botin.mjs';
import { icono } from './iconos.mjs';

// Los suministros tienen claves negativas. Hasta v8 una mochila llena recibía favores.
// Las escenas muestran la oferta resuelta y nunca vuelven a sortearla.
export function legendarias(j) {
  if ((j.version < 9 && j.equipo.length >= capacidadClasica) || !(j.tienda || j.oferta)) return [];
  return j.opciones.filter((id) => Number.isInteger(id) && id >= 0 && rareza(id) === 4);
}
export const finRuleta = 2.06;
export const duracionGloria = 2.26;
const fase = (t, inicio, largo) => Math.max(0, Math.min(1, (t - inicio) / largo));

function estrella(g, x, y, r, color) {
  g.fillStyle = color;
  g.fillRect(x - r, y, 2 * r + 1, 1);
  g.fillRect(x, y - r, 1, 2 * r + 1);
  g.fillStyle = '#ffffed';
  g.fillRect(x - 1, y - 1, 3, 3);
}
function aro(g, r, n, t, color) {
  g.save();
  g.rotate(t);
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < n; i++) {
    g.rotate((2 * Math.PI) / n);
    g.fillStyle = color;
    const mayor = i % 3 === 0;
    g.fillRect(-1, r - 1, 2, mayor ? 8 : 3);
    if (mayor) {
      g.beginPath();
      g.moveTo(0, r - 7);
      g.lineTo(-4, r);
      g.lineTo(0, r + 4);
      g.lineTo(4, r);
      g.fill();
    }
  }
  g.restore();
}
export function gloria(g, ids, reloj, breve, alto = g.canvas.height) {
  const t = breve ? 1.5 : reloj;
  const extra = (alto - 202) / 2;
  const y = Math.floor(86 + extra * 0.88);
  const pulso = fase(t, 0.24, 0.51);
  const salida = 1 - (1 - fase(t, 0.22, 0.55)) ** 4;
  const ancho = ids.length === 1 ? 92 : ids.length === 2 ? 79 : 66;
  g.save();
  g.fillStyle = '#120822';
  g.fillRect(0, 0, 360, alto);
  g.translate(180, y);
  const sol = g.createRadialGradient(0, 0, 4, 0, 0, 206);
  sol.addColorStop(0, '#ffeb93');
  sol.addColorStop(0.21, '#cd592b');
  sol.addColorStop(0.52, '#622044');
  sol.addColorStop(1, '#130925');
  g.globalAlpha = 0.25 + 0.75 * salida;
  g.fillStyle = sol;
  g.fillRect(-180, -y, 360, alto);
  g.globalAlpha = 1;
  g.save();
  g.rotate(t * 0.165);
  for (let k = 0; k < 44; k++) {
    g.rotate(Math.PI / 22);
    g.fillStyle = k % 2 ? '#f7a73c3a' : '#ffce6a1f';
    const largo = 480 * (0.6 + 0.4 * Math.cos(k * 21 + t));
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(largo, 0);
    g.lineTo(largo, largo * 0.065);
    g.fill();
  }
  g.restore();
  aro(g, 82 + 7 * salida, 48, t * 0.4, '#ffcc678a');
  aro(g, 108, 24, -t * 0.3, '#ffa25173');
  const golpe = Math.sin(Math.PI * pulso);
  g.fillStyle = '#ffe394';
  const haz = Math.round(2 + 18 * golpe);
  g.fillRect(-haz, -y, haz * 2, alto);
  g.fillStyle = '#fffbe5';
  g.fillRect(-1, -y, 2, alto);
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(((i * 97 + 6 * Math.sin(i + t * 4)) % 364) - 180);
    const h = Math.floor(((i * 71 + alto * 2 - t * (29 + (i % 19))) % alto) - y);
    if (i % 11 === 0) estrella(g, x, h, 3, '#ffc75f');
    else {
      g.fillStyle = i % 3 ? '#ffa84c' : '#ffe681';
      g.fillRect(x, h, 1 + (i % 2), 2 + (i % 4));
    }
  }
  for (const [i, id] of ids.entries()) {
    const x = (i - (ids.length - 1) / 2) * 112;
    g.save();
    g.translate(Math.round(x * salida), Math.round(11 * (1 - salida) - 2 * Math.sin(t * 4)));
    const escala = salida * (1 + 0.18 * golpe);
    if (escala) {
      g.scale(escala, escala);
      const r = Math.round(ancho * 0.55);
      g.fillStyle = '#2a112d';
      g.beginPath();
      g.arc(0, 0, r, 0, 2 * Math.PI);
      g.fill();
      aro(g, r, 24, -t * 0.56, '#ffd975');
      aro(g, r - 4, 12, t * 0.64, '#cd7438');
      g.drawImage(icono(reliquias[id][2]), -ancho / 2, -ancho / 2, ancho, ancho);
      estrella(g, r - 7, -r + 14, 5, '#fff8bd');
      estrella(g, 6 - r, r - 16, 4, '#fff8bd');
    }
    g.restore();
  }
  g.globalAlpha = 0.48 * (1 - pulso) * salida;
  g.fillStyle = '#fff1a7';
  g.fillRect(-180, -y, 360, alto);
  g.globalAlpha = fase(t, 0.33, 0.24);
  g.textAlign = 'center';
  const rotulo = Math.round((ids.length === 3 ? 57 : 65) + extra * 0.26);
  g.fillStyle = '#180d28ec';
  g.fillRect(-180, rotulo - 7, 360, alto);
  g.fillStyle = '#f7bd5c';
  g.fillRect(-136, rotulo - 7, 272, 1);
  g.font = '14px Negra';
  g.fillText(ids.length === 1 ? '¡Legendario!' : '¡' + ids.length + ' legendarios!', 0, rotulo + 10);
  for (const d of [-1, 1]) estrella(g, d * 86, rotulo + 4, 5, '#ffb835');
  const altoNombre = ids.length === 3 ? 11 : ids.length === 2 ? 13 : 18;
  g.font = altoNombre + 'px Negra';
  g.fillStyle = '#fff5d0';
  const nombres = ids.map((id) => reliquias[id][0]);
  if (ids.length === 1) g.fillText(nombres[0], 0, rotulo + 33, 342);
  else
    for (const [i, nombre] of nombres.entries())
      g.fillText(nombre, 0, rotulo + 23 + (altoNombre + 1) * i, 338);
  g.restore();
}
