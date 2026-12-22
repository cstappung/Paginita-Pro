/* Juegos ya registrados en todas las listas del sitio pero que todavía no se
   muestran: los que llevan `beta: true` en `SOLOS` (salon-datos.js). No salen
   en el salón, el buscador, Novedades, la clasificación, los logros ni los
   marcos, y su podio no se anuncia. Los ven y juegan los beta testers
   (`betaTesters/<uid>`, panel de admin) y los administradores.

   **Publicar uno es borrar ese `beta: true`** y poner la fecha del día en su
   `alta` y en la de su novedad. Nada más. */
import { SOLOS } from "./salon-datos.js";

const claves = s => [s.id, String(s.ruta || "").replace(/^#solo\//, "")];
export const EN_PRUEBA = new Set(SOLOS.filter(s => s.beta).flatMap(claves));
export const enPrueba = id => EN_PRUEBA.has(id);
