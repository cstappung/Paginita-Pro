/* Lo que se le dice a quien juega el nivel 3: qué falta, qué acaba de pasar y
   qué está mirando. Sin nada de pantalla ni de three.js, para poder probarlo. */
import Piscinas from "../../../juegos/trastienda/motor/piscinas.js";

const cien = est => Math.min(100, Math.round(est.lleno * 100));
export const cuanto = est => `La piscina honda va al ${cien(est)} %.`;
const lista = l => { const n = [...new Set(l)]; return n.length > 1 ? `la ${n[0]} o la ${n[1]}` : `la ${n[0]}`; };
const sostienen = (est, zona) => lista(est.mapa.rejas.filter(j => j.zona === zona).map(j => j.n));

// Una sola frase: lo que falta hacer ahora.
export function pista(est) {
  const viene = est.rebalsa > 0 || est.agua > 0, pasa = Piscinas.abierta(est, 1), entra = Piscinas.abierta(est, 2);
  if (est.nada) return "La piscina honda está llena. Nada hasta la escalera y sube.";
  if (est.lleno >= 1 && entra) return "Se está llenando la piscina honda. Vuelve con cuidado hasta su escalera.";
  if (viene) return "El agua rebalsa. Cuando escurra, podrás sacar otro tapón.";
  if (!est.vacias) return "Saca los tapones del fondo. Toda el agua se junta en la piscina honda, donde está la escalera.";
  if (est.lleno >= 1) return `Ya sacaste agua de sobra. Falta bajar una reja: vacía la piscina ${sostienen(est, pasa ? 1 : 0).slice(3)}.`;
  if (!pasa) return `${cuanto(est)} Para bajar una reja, vacía ${sostienen(est, 0)}.`;
  if (!entra) return `${cuanto(est)} La reja que falta baja si vacías ${sostienen(est, 1)}.`;
  return `${cuanto(est)} Las piscinas grandes suben más.`;
}
// Lo que se lee al mirar algo. "" si no es cosa de este nivel.
export function mira(est, q, i) {
  if (q === "reja") return `Reja cerrada: flota en el agua de la piscina ${est.mapa.rejas[i].n}`;
  if (q !== "registra") return "";
  return Piscinas.cede(est) ? `Mantén para sacar el tapón de la piscina ${est.mapa.pozas[est.mapa.cajones[i].poza].n}` : "El tapón no cede: espera a que el agua escurra";
}
// Un suceso contado: [texto, segundos, clave, veces] (la clave y las veces, si es algo que se enseña y después sobra).
export function aviso(est, e, mio, quien) {
  const m = est.mapa;
  switch (e[0]) {
    case "registra": { const n = m.pozas[m.cajones[e[2]].poza].n, va = est.lleno >= 1 ? Piscinas.abierta(est, 2) ? "Ya alcanza para llenar la honda." : "Ya hay agua de sobra: falta bajar una reja." : cuanto(est); return [`${mio ? "Vaciaste" : quien + " vació"} la piscina ${n}. ${va}`, 5]; }
    case "nocede": return mio ? ["El tapón no cede mientras el agua rebalsa. Espera a que escurra.", 3] : null;
    case "rebalsa": return est.tab[2] ? ["El agua sube y esta vez no va a bajar. Él puede llegar a cualquier parte.", 6] : ["Los caños no dan abasto y el agua tapa los bordes. Mientras dure, él llega a cualquier parte: quédate quieto o súbete a una silla.", 7, "rebalsa", 3];
    case "escurre": return ["El agua escurrió. Los bordes y las piscinas vacías vuelven a ser seguros.", 5, "escurre", 3];
    case "reja": return [`Bajó la reja de la piscina ${m.rejas[e[1]].n}. Ya se puede pasar.`, 5];
    case "honda": return ["La piscina honda está llena. Nada hasta la escalera y sube.", 7];
  }
  return null;
}
// Al llegar al borde de la honda vacía: por qué todavía no se puede salir.
export function borde(est, j) {
  const p = est.mapa.pozas.find(q => q.honda), x = p.x * 0.6, z = p.z * 0.6, dx = Math.max(x - j.x, 0, j.x - x - p.w * 0.6), dz = Math.max(z - j.z, 0, j.z - z - p.h * 0.6);
  return !est.nada && Math.hypot(dx, dz) < 1.4 ? "La escalera está cortada y desde aquí no se alcanza. Con la piscina llena, el agua te sube hasta ella." : "";
}
export const cifra = est => ["Piscina honda", `${cien(est)} % del agua, con ${est.vacias} ${est.vacias === 1 ? "piscina vaciada" : "piscinas vaciadas"}`];
