/* Lo que queda entre una partida y otra, en este navegador: tu mejor salida, las
   hojas de Nora que ya leíste y los sucesos de la última partida (para que la
   siguiente traiga otros). No es un récord oficial: eso lo hará la tarjeta. */
import { esNota } from "./textos.js";
import { CLAVE as K, abiertos, corre, pasado } from "./avance.js";
export const dura = s => { s = Math.floor(s); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + (s % 60) + " s"; };
export function crea() {
  const m = { orden: 0, suc: "", hojas: [], mejor: {}, tab: {}, n: 0, paso: 0, orden8: 0, sin7: 0 }, de = (modo, nv) => modo + (nv > 1 ? nv : ""); // el primer nivel se guarda sin número: así quedaron las marcas de antes
  const lee = () => { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (_) { return {}; } };
  try { const g = corre(lee()); for (const k in m) if (typeof g[k] === typeof m[k]) m[k] = g[k]; if (!Array.isArray(m.hojas)) m.hojas = []; if (!m.orden8) corre(m); } catch (_) { /* sin guardado */ }
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(m)); } catch (_) { /* sin guardado */ } };
  return {
    sabe: () => !!m.orden, sucesos: () => m.suc, notas: () => m.hojas.slice().sort((a, b) => a - b),
    entro(suc) { m.orden = 1; m.suc = suc; guarda(); },
    leyo(n) { if (esNota(n) && !m.hojas.includes(n)) { m.hojas.push(n); guarda(); } },
    // Hasta qué nivel puedes abrir. La sala pudo traer de tu cuenta algo mejor que lo de este navegador: se mira cada vez.
    hasta() { m.paso = Math.max(pasado(m), pasado(lee())); return abiertos(m.paso); },
    paso(nv) { if (nv === 7 && m.sin7) { m.sin7 = 0; guarda(); } if (nv > pasado(m)) { m.paso = nv; guarda(); } },
    salio: nv => pasado(m) >= nv && !(nv === 7 && m.sin7),
    linea(nv) { const t = Math.min(...["solo", "robot", "linea"].map(k => m.mejor[de(k, nv)]).filter(v => v !== undefined)); return isFinite(t) ? "Tu mejor salida: " + dura(t) : ""; },
    // Devuelve la frase que dice si mejoraste. Solo, con Tomás y en sala van por separado.
    termina(quienes, gana, t, tab, nv, N) {
      const modo = de(quienes, nv), a = m.mejor[modo], b = m.tab[modo], primera = b === undefined, T = N.de || N.total || 3; let f;
      if (gana) { f = a === undefined ? "Es la primera vez que sales" : t < a ? `¡Tu mejor tiempo! ${dura(a - t)} menos que antes` : `${dura(t - a)} más que tu mejor (${dura(a)})`; if (a === undefined || t < a) m.mejor[modo] = Math.floor(t); }
      else { const D = v => (N.tramo ? `${v} % ${N.tramo}` : `${v} de ${T} ${N.cosa[1]}`); f = a !== undefined ? "Tu mejor salida sigue siendo " + dura(a) : primera ? (tab ? `Llegaste ${N.tramo ? "al" : "a"} ${D(tab)}` : "Tu primer intento") : tab > b ? `Llegaste más lejos que nunca: ${D(tab)}` : `Tu mejor intento: ${D(b)}`; }
      m.tab[modo] = Math.max(b || 0, tab); m.n++; guarda(); return f;
    },
  };
}
