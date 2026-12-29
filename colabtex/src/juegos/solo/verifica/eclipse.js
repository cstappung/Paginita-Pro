import {
  leerBloque,
  maxSimbolos,
  maxTiempoClub,
  maxBajasClub,
} from '../../../../../juegos/club/eclipse/repeticion.mjs';
import { crear, paso, categoria, turnoFinal } from '../../../../../juegos/club/eclipse/motor.mjs';
export const PRUEBA = 13;
export function sospecha(cat, fila) {
  return fila.puntos > maxBajasClub || fila.tiempo > maxTiempoClub
    ? 'Fuera de los límites de PRO HordaBonk'
    : null;
}
export async function verifica(dato, p, { uid } = {}) {
  if (
    ![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].includes(p?.v) ||
    typeof p.u !== 'string' ||
    !p.u ||
    p.u.length > 128 ||
    (uid && uid !== p.u) ||
    !Number.isInteger(p.h) ||
    p.h < 0 ||
    p.h > 7 ||
    !Number.isInteger(p.m) ||
    p.m < 0 ||
    p.m > 2 ||
    p.s >>> 0 !== p.s ||
    typeof p.a !== 'string' ||
    p.a.length > (p.v === 1 ? turnoFinal * 2 + 100 : maxSimbolos) ||
    !Number.isSafeInteger(dato.tiempo) ||
    dato.tiempo < 1 ||
    dato.tiempo > maxTiempoClub ||
    !Number.isSafeInteger(dato.puntos) ||
    dato.puntos < 0 ||
    dato.puntos > maxBajasClub ||
    dato.categoria !== categoria(p.m)
  )
    return 'Prueba inválida de PRO HordaBonk';
  const j = crear(p.h, p.m, p.s, p.u, p.v);
  const pasosObjetivo = Math.round((dato.tiempo * 30) / 1000);
  let entradas = 0;
  // Se revisa la duración compactada antes de simular la partida.
  if (p.v >= 5) {
    let pendiente = false;
    for (let i = 0; i < p.a.length; i++) {
      const bloque = leerBloque(p.a.charCodeAt(i), p.v);
      if (!bloque || (!bloque[1] && (pendiente || i === p.a.length - 1))) return 'Entrada inválida';
      pendiente = !bloque[1];
      entradas += bloque[1];
    }
    if (entradas < pasosObjetivo || entradas > pasosObjetivo * 6 + 100) return 'Duración inválida';
  }
  let lote = 0, apunte = 0;
  for (let i = 0; i < p.a.length; i++) {
    const [n, veces, mira] = p.v >= 5 ? leerBloque(p.a.charCodeAt(i), p.v) : [p.a.charCodeAt(i) - 65, 1];
    if (mira) {
      apunte = mira;
      continue;
    }
    for (let k = 0; k < veces; k++) {
      if (
        j.fin ||
        j.t >= pasosObjetivo ||
        n < 0 ||
        (j.oferta
          ? n > (j.version >= 9 ? 8 : 4)
          : j.version >= 9 && j.forja
            ? n >= Math.max(7, j.opciones.length)
            : j.grabando
              ? n > 3
              : j.opciones
                ? n >= j.opciones.length
                : n > (p.v === 1 ? 48 : 112) || (n & 31) > 16)
      )
        return 'Entrada inválida';
      try {
        paso(j, n, apunte);
      } catch {
        return 'Decisión inválida de PRO HordaBonk';
      }
      if (++lote % 120 === 0) await new Promise((res) => setTimeout(res, 0));
    }
  }
  return j.fin && j.bajas === dato.puntos && Math.round((j.t * 1000) / 30) === dato.tiempo
    ? null
    : 'Las bajas o el tiempo no coinciden con la partida';
}
