/* Lo que queda entre una partida y otra, en este navegador: tu mejor salida, las
   hojas de Nora que ya leíste y los sucesos de la última partida (para que la
   siguiente traiga otros). No es un récord oficial: eso lo hará la tarjeta. */
import { ORDEN } from "./textos.js";
const K = "jg.trastienda.marcas";
export const dura = s => { s = Math.floor(s); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + (s % 60) + " s"; };
export function crea() {
  const m = { orden: 0, suc: "", hojas: [], mejor: {}, tab: {}, n: 0 };
  try { const g = JSON.parse(localStorage.getItem(K) || "{}"); for (const k in m) if (typeof g[k] === typeof m[k]) m[k] = g[k]; if (!Array.isArray(m.hojas)) m.hojas = []; } catch (_) { /* sin guardado */ }
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(m)); } catch (_) { /* sin guardado */ } };
  return {
    sabe: () => !!m.orden, sucesos: () => m.suc, notas: () => m.hojas.slice().sort((a, b) => a - b),
    entro(suc) { m.orden = 1; m.suc = suc; guarda(); },
    leyo(n) { if (n < ORDEN && !m.hojas.includes(n)) { m.hojas.push(n); guarda(); } },
    linea() { const t = Math.min(...Object.values(m.mejor)); return isFinite(t) ? "Tu mejor salida: " + dura(t) : ""; },
    // Devuelve la frase que dice si mejoraste. Solo, con Tomás y en sala van por separado.
    termina(modo, gana, t, tab) {
      const a = m.mejor[modo], b = m.tab[modo], primera = b === undefined; let f;
      if (gana) { f = a === undefined ? "Es la primera vez que sales" : t < a ? `¡Tu mejor tiempo! ${dura(a - t)} menos que antes` : `${dura(t - a)} más que tu mejor (${dura(a)})`; if (a === undefined || t < a) m.mejor[modo] = Math.floor(t); }
      else f = a !== undefined ? "Tu mejor salida sigue siendo " + dura(a) : primera ? (tab ? `Llegaste a ${tab} de 3 tableros` : "Tu primer intento") : tab > b ? `Llegaste más lejos que nunca: ${tab} de 3 tableros` : `Tu mejor intento: ${b} de 3 tableros`;
      m.tab[modo] = Math.max(b || 0, tab); m.n++; guarda(); return f;
    },
  };
}
