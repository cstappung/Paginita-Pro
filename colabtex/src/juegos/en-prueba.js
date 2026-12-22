/* Juegos ya registrados en todas las listas del sitio pero que todavía no se
   muestran: ni en el salón, ni en el buscador, ni en Novedades, ni en la
   clasificación, ni en los logros. Los ven y juegan solo los beta testers
   (`betaTesters/<uid>`, panel de admin → Beta testers) y los administradores.

   **Publicar un juego es quitar su id de aquí** (y poner la fecha del día en
   su `alta` de salon-datos.js y en su novedad). Nada más.

   FILO: Pía pidió que siga oculto hasta que ella diga (22 dic 2026). */
export const EN_PRUEBA = new Set(["filo"]);
export const enPrueba = id => EN_PRUEBA.has(id);
/* Una tabla `{id: …}` sin lo que está a prueba. */
export const sinPrueba = tabla => Object.fromEntries(Object.entries(tabla).filter(([k]) => !EN_PRUEBA.has(k)));
