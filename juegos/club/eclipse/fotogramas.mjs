// Las hojas están precalculadas. El combate y el atlas seleccionan celdas
// sin recortar piezas ni crear lienzos por individuo.
let reparto;
const rivales = [];
async function cargar(url, alto) {
  const img = new Image();
  img.src = url;
  await img.decode();
  // Dividir al cargar evita volver a decodificar WebP de más de 4096 px
  // y mantiene cada textura dentro del tamaño admitido en móviles.
  const hojas = [];
  for (let y = 0; y < img.height; y += alto) {
    const hoja = document.createElement('canvas');
    hoja.width = img.width;
    hoja.height = Math.min(alto, img.height - y);
    hoja.getContext('2d').drawImage(img, 0, -y);
    hojas.push(hoja);
  }
  return hojas;
}
export async function cargarPoses() {
  reparto = await cargar('heroes.webp', 768);
}
// Las hojas de 160 px solo se decodifican para la isla activa. El atlas
// pequeño sigue disponible durante la descarga y para el bestiario.
export const uhd = () =>
  Math.max(innerWidth, innerHeight) * (window.devicePixelRatio || 1) >= 2400 &&
  (Math.max(innerWidth, innerHeight) >= 1280 || matchMedia('(pointer:fine)').matches);
let detalle, solicitud;
export function detalleRivales(m) {
  if (solicitud?.m === m) return;
  const actual = { m };
  solicitud = actual;
  detalle = undefined;
  cargar('detalle' + m + '.webp', 2560).then((hojas) => {
    if (actual === solicitud) detalle = { m, hojas };
  }).catch(() => {
    if (actual === solicitud) solicitud = undefined;
  });
}
const cargas = [];
export function cargarRivales(m) {
  return (cargas[m] ??= cargar('rivales' + m + '.webp', 1280).then((img) => (rivales[m] = img)));
}
export function heroe(g, h, accion, k, x, y, lado) {
  if (!reparto) return;
  g.drawImage(
    reparto[h],
    128 * k,
    accion * 128,
    128,
    128,
    Math.round(x - lado / 2),
    Math.round(y - lado / 2),
    lado,
    lado,
  );
}
export function pose(j, mueve) {
  const t = j.t;
  if (j.rodar || j.nube > t)
    return [
      j.version >= 12 && [1, 2, 4, 6].includes(j.h) ? 3 : 4,
      Math.min(7, Math.floor(((t - j.esquiva) * 8) / (j.h === 3 ? (j.version >= 12 ? 15 : 21) : 9))),
    ];
  if (!j.bloqueado && t - j.herida < 8) return [5, t - j.herida];
  if (t - j.ultimoPoder < 18) return [3, Math.floor(((t - j.ultimoPoder) * 8) / 18)];
  const golpe = t - j.ultimoGolpe;
  if (golpe < 8) return [2, Math.min(7, 2 + Math.floor(golpe * 0.75))];
  if (j.ataque > 0 && j.ataque <= 3 && j.turnos) return [2, j.ataque === 3 ? 0 : 1];
  if (mueve) return [1, Math.floor(((j.zancada ?? (t * 2.5) % 36) * 8) / 36)];
  return [0, Math.floor(t / 5) % 8];
}
export function rival(g, m, id, fase) {
  const grande = detalle?.m === m && g.canvas.width >= 2400;
  const img = grande ? detalle.hojas : rivales[m];
  if (!img) return false;
  const lado = grande ? 160 : 80;
  g.drawImage(img[id >> 4], lado * fase, lado * (id % 16), lado, lado, -25, -25, 50, 50);
  return true;
}
