/* Sin WebRTC: `window.MALLA` son las opciones que pasó el juego (para meterle
   mensajes con `alDatos`) y `window.ALENVIAR(d, a)` recibe lo que él manda. */
export function crearMalla(op) {
  window.MALLA = op;
  return { entrar: () => Promise.resolve(true), envia(d, a) { window.ALENVIAR && window.ALENVIAR(d, a); }, salir() {}, sano: () => true, conectados: () => [], presentes: () => [] };
}
