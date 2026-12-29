import { ladoCorto, ladoLargo } from './mundo.mjs';

// La cámara se mide en unidades del motor. Cambiar la densidad de la
// pantalla no debe descubrir enemigos ni alterar la distancia de aparición.
export function camara(w, h) {
  const escala = Math.max(0.8, Math.min(w, h) / ladoCorto, Math.max(w, h) / ladoLargo);
  return { width: Math.max(1, Math.round(w / escala)), height: Math.max(1, Math.round(h / escala)) };
}

// Píxeles físicos, con presupuesto para pantallas 4K y móviles de alta densidad.
// Un tablero 1080p cabe completo en el presupuesto normal.
export function pixeles(w, h, densidad, presupuesto = 3840 * 2160) {
  const escala = Math.min(densidad, 4096 / Math.max(w, h), Math.sqrt(presupuesto / (w * h)));
  return { width: Math.max(1, Math.round(w * escala)), height: Math.max(1, Math.round(h * escala)) };
}

export function ajustarLienzo(c, w, h, presupuesto) {
  const tam = pixeles(w, h, window.devicePixelRatio || 1, presupuesto);
  if (c.width !== tam.width) c.width = tam.width;
  if (c.height !== tam.height) c.height = tam.height;
}

export function plano(c, w, h) {
  const g = c.getContext('2d');
  g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
  g.imageSmoothingEnabled = false;
  return g;
}
