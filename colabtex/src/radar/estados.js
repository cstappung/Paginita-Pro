/* En qué va la persona con cada propiedad guardada (favs/<clave>/estado; las reglas aceptan solo estos) */
export const ESTADOS = [
  ["interesa", "Me interesa"],
  ["visitar", "Por visitar"],
  ["visitada", "Visitada"],
  ["descartada", "Descartada"],
];
export const NOMBRE_ESTADO = Object.fromEntries(ESTADOS);
