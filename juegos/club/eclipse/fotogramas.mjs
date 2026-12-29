// Las hojas están precalculadas. El combate y el atlas seleccionan celdas
// sin recortar piezas ni crear lienzos por individuo.
let reparto;
const rivales = [];
async function cargar(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
export async function cargarPoses() {
  reparto = await cargar('heroes.webp');
}
const cargas = [];
export function cargarRivales(m) {
  return (cargas[m] ??= cargar('rivales' + m + '.webp').then((img) => (rivales[m] = img)));
}
export function heroe(g, h, accion, k, x, y, lado) {
  if (!reparto) return;
  g.drawImage(
    reparto,
    128 * k,
    (h * 6 + accion) * 128,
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
    return [4, Math.min(7, Math.floor(((t - j.esquiva) * 8) / (j.h === 3 ? 21 : 9)))];
  if (!j.bloqueado && t - j.herida < 8) return [5, t - j.herida];
  if (t - j.ultimoPoder < 18) return [3, Math.floor(((t - j.ultimoPoder) * 8) / 18)];
  const golpe = t - j.ultimoGolpe;
  if (golpe < 8) return [2, Math.min(7, 2 + Math.floor(golpe * 0.75))];
  if (j.ataque > 0 && j.ataque <= 3 && j.turnos) return [2, j.ataque === 3 ? 0 : 1];
  if (mueve) return [1, Math.floor(((j.zancada ?? (t * 2.5) % 36) * 8) / 36)];
  return [0, Math.floor(t / 5) % 8];
}
export function rival(g, m, id, fase) {
  const img = rivales[m];
  if (!img) return false;
  g.drawImage(img, 80 * fase, 80 * id, 80, 80, -25, -25, 50, 50);
  return true;
}
