import { portales, respiraderos } from './costas.mjs';
import { baldosa } from './mundo.mjs';

export function cruzar(j, fx, mensaje) {
  const { m, t, x, y } = j;
  if (m === 0) {
    if (j.portalHasta > t) return;
    const indice = portales.findIndex((p) => (p.x - x) ** 2 + (p.y - y) ** 2 <= 38 ** 2);
    if (indice < 0) return;
    if (!j.rodar) {
      if (!(j.avisoPortal > t)) {
        mensaje(j, 'Usa tu secundaria para cruzar la bahía', 55);
        j.avisoPortal = t + 68;
      }
      return;
    }
    const destino = portales[1 - indice];
    j.x = destino.x;
    j.y = destino.y;
    j.portalHasta = t + 120;
    j.activacion = t;
    j.inv = Math.max(j.inv, 30);
    // El campo de rutas anterior pertenece a la otra orilla.
    j.rutas = undefined;
    j.centro = undefined;
    fx('helada', j, 95, 20);
    mensaje(j, indice ? 'Portal · Cabo norte' : 'Portal · Cabo sur');
  } else if (m === 1) {
    const puente = baldosa(x, y, m) === 2;
    if (puente) {
      if (!j.enPasarela && !(j.raizHasta > t)) {
        j.zonas.push({ tipo: 'raices', x, y, r: 53, inicio: t, fin: t + 75 });
        j.raizHasta = t + 105;
        j.activacion = t;
        fx('pulso', j, 55, 16);
        mensaje(j, 'Corriente · Impulso y raíces', 40);
      }
      j.corriente = t + 36;
    }
    j.enPasarela = puente;
  } else {
    if (j.losaHasta > t) return;
    const punto = respiraderos.find((p) => (p.x - x) ** 2 + (p.y - y) ** 2 <= 56 ** 2);
    if (!punto) return;
    j.losaHasta = t + 126;
    j.zonas.push({ tipo: 'riesgo', ...punto, r: 82, inicio: t, fin: t + 42, volcan: true });
    mensaje(j, '¡Erupción! Sal del círculo', 42);
  }
}
