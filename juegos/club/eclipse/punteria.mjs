// Una vuelta en 256 pasos y 46 distancias. Se transmite la posición relativa
// al héroe en unidades del mundo, independientemente del tamaño de pantalla.
export const alcance = 230;
export const maxApunte = 256 * (alcance / 5);
export function apuntar(x, y, permitirContacto = false) {
  const r = Math.hypot(x, y);
  if (r < 2.5 && !permitirContacto) return 0;
  const rumbo = Math.round(Math.atan2(y, x) * 128 / Math.PI) & 255;
  return 1 + rumbo + 256 * (Math.min(alcance / 5, Math.max(1, Math.round(r / 5))) - 1);
}
export const anguloMira = (n) => ((n - 1) & 255) * Math.PI / 128;
export const radioMira = (n) => (1 + ((n - 1) >> 8)) * 5;

// Rayos y áspides impactan en orden de profundidad. Se tolera el ancho
// del sprite más el del ataque, nunca se salta a la espalda del héroe.
export function enLinea(j, a, enemigos, ancho, cuantos) {
  const ux = Math.cos(a), uy = Math.sin(a);
  const blancos = [];
  for (const e of enemigos) {
    const x = e.x - j.x, y = e.y - j.y;
    const avance = x * ux + y * uy;
    if (avance < 0 || Math.abs(x * uy - y * ux) > (e.radio ?? 7) + ancho) continue;
    const posicion = blancos.findIndex((b) => b.avance > avance);
    if (posicion < 0 && blancos.length === cuantos) continue;
    blancos.splice(posicion < 0 ? blancos.length : posicion, 0, { e, avance });
    if (blancos.length > cuantos) blancos.pop();
  }
  return blancos.map((b) => b.e);
}
