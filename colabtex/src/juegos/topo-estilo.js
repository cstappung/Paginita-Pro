/* ============================================================
   El Topo — el estilo compartido: paleta, colores de jugador y letra
   (equipo Personajes; lo usan los tres equipos).

   Nadie pinta con un color suelto: se toma de aquí. Los valores y su
   uso están en `docs/claude/juegos/topo-rediseno.md` §3; si cambia uno,
   se cambia primero allí.
   ============================================================ */
export const TP_PALETA = {
  roca: "#1b1612",      // fuera del mapa, fondo
  roca2: "#2a221b",     // cara frontal de las paredes
  borde: "#0d0a08",     // contornos
  tierra: "#5a4532",    // túneles y galería
  tabla: "#7a5a3c",     // madera
  metal: "#5f6b73",     // máquinas, rejas
  maquina: "#2f8f8a",   // paneles y pantallas
  lampara: "#ffc861",   // luz cálida, casco, tareas pendientes
  peligro: "#e5484d",   // sabotaje, botón, ataque
  ok: "#4cc38a",        // tarea hecha, reparado
  topo: "#b04a8f",      // solo lo que ve el topo
  texto: "#f3ece2"      // HUD sobre oscuro
};
/* Los 10 colores de jugador, por asiento, y cómo se llaman. */
export const TP_COLORES = ["#e5484d", "#3e8ef7", "#30c46c", "#f5d90a", "#ff8b3e", "#a46cf0", "#22c1c3", "#ff6fae", "#e8edf2", "#9a6b4b"];
export const TP_NOMBRE_COLOR = ["rojo", "azul", "verde", "amarillo", "naranja", "morado", "turquesa", "rosa", "blanco", "café"];
/* El distintivo del pecho de cada color (para leerse sin distinguir colores). Personajes los dibuja. */
export const TP_DISTINTIVOS = ["estrella", "rayo", "gota", "sol", "llama", "luna", "ola", "corazon", "copo", "hoja"];
/* Tonos de piel, por asiento. */
export const TP_PIEL = ["#f1c9a5", "#d9a679", "#b07a4f", "#8a5a3b", "#f5d6b8", "#c58c5c"];
/* La letra del HUD y de las etiquetas del lienzo. */
export const TP_LETRA = "'Grandstander', 'Baloo 2', system-ui, sans-serif";
