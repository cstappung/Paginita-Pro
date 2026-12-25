/* Trastienda: hasta dónde llegó cada persona, en su cuenta. El juego lo guarda en
   el navegador (corre también sin cuenta); aquí se junta con lo que diga la nube y
   se deja lo mayor en los dos lados, para que un nivel abierto en el computador
   también lo esté en el celular. Va en `users/<uid>/club/trastienda`, que solo
   escribe su dueño. No es un récord: solo abre puertas. */
import * as fb from "../fb-juegos.js";
import { CLAVE, TOPE, abiertos, pasado } from "../trastienda/avance.js";

const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || "{}") || {}; } catch (_) { return {}; } };

/* `paso`: un nivel recién pasado, o 0 para solo ponerse al día. Devuelve hasta qué nivel puede abrir. */
export async function avanceTrastienda(uid, paso = 0) {
  let p = Math.max(paso, pasado(lee()));
  try {
    const n = await Promise.race([fb.leerPartidaClub(uid, "trastienda"), new Promise((_, no) => setTimeout(() => no(new Error("la nube no contestó")), 4000))]);
    const nube = Math.min(TOPE, Math.max(0, n?.d?.paso | 0));
    if (p > nube) fb.guardarPartidaClub(uid, "trastienda", { paso: p }).catch(() => {});
    p = Math.max(p, nube);
  } catch (e) { console.warn("[trastienda] sin el avance de la cuenta", e); }
  const m = lee();
  if (pasado(m) < p) { m.paso = p; try { localStorage.setItem(CLAVE, JSON.stringify(m)); } catch (_) { /* sin guardado */ } }
  return abiertos(p);
}
