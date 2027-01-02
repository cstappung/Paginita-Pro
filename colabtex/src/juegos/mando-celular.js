/* El celular como mando: el cartero entre un juego en su marco y el buzón `mandos/<código>`.

   El código son 132 bits al azar y es la única llave: quien no lo tiene no puede leer ni escribir ese buzón, y quien lo
   tiene lo leyó en la pantalla del computador. El celular no inicia sesión. Por aquí pasan solo las cuatro cartas con
   que los dos se encuentran (colabtex/src/tenis/enlace.js); los golpes van directo de un aparato al otro. El buzón se
   borra al cerrar el juego o al irse la pestaña. */
import { ref, set, update, remove, onValue, onDisconnect, serverTimestamp } from "firebase/database";
import { db } from "../firebase.js";

const codigo = () => { const b = crypto.getRandomValues(new Uint8Array(22)); return [...b].map(x => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"[x & 63]).join(""); };
export function crearMandoCelular({ uid, enviar }) {
  const abiertos = new Map(); let muerto = false;
  const suelta = j => { const m = abiertos.get(j); if (!m) return; abiertos.delete(j); m.off?.(); m.od?.cancel().catch(() => {}); remove(m.r).catch(() => {}); };
  return {
    atiende(d) {
      const j = d.j === 1 ? 1 : 0;
      if (d.op === "abre") {
        if (!uid) { enviar({ tipo: "mando", op: "error", j, porque: "Hay que iniciar sesión." }); return; }
        suelta(j); const c = codigo(), r = ref(db, "mandos/" + c), m = { c, r }; abiertos.set(j, m);
        set(r, { uid, at: serverTimestamp() }).then(() => {
          if (muerto || abiertos.get(j) !== m) { remove(r).catch(() => {}); return; }
          m.od = onDisconnect(r); m.od.remove().catch(() => {}); enviar({ tipo: "mando", op: "codigo", j, c });
          // si se cortó internet un momento, el buzón se borró solo: se abre otro
          m.off = onValue(r, s => { const v = s.val(); if (v) enviar({ tipo: "mando", op: "carta", j, c: { p: v.p || "", r: v.r || null, g: v.g || null } }); }, () => {});
        }, () => { if (abiertos.get(j) === m) abiertos.delete(j); enviar({ tipo: "mando", op: "error", j, porque: "No hay conexión con el servidor." }); });
      } else if (d.op === "pon") { const m = abiertos.get(j), o = d.d?.o; if (m && o && typeof o.s === "string") update(m.r, { o: { p: String(o.p).slice(0, 16), s: o.s.slice(0, 8000) } }).catch(() => {}); }
      else if (d.op === "borra") suelta(j);
    },
    destruir() { muerto = true; for (const j of [...abiertos.keys()]) suelta(j); },
  };
}
