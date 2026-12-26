/* Los niveles 6 y 7 en la partida: qué se avisa con cada suceso, cómo se porta
   la luz y a quién mueve el compañero. main.js pregunta por aquí cuando nivel > 5. */
import M from "../../../../juegos/trastienda/motor/mapa.js";
import Hospital from "../../../../juegos/trastienda/motor/hospital.js";
import Super from "../../../../juegos/trastienda/motor/super.js";
export const compañero = (est, k, habil, lider) => (est.nivel === 6 ? Hospital : Super).robot(est, k, habil, lider);

// `h`: { yo, ojos (por quién miras), aviso, una, quien, sacude, golpe, varios, sustos, mundo, criatura, apaga }
export function suceso(e, est, A, h) {
  if (e[0] !== "hace" && e[0] !== "pasa") return false;
  const j = est.jug[h.ojos], mio = e[1] === est.yo, cerca = (x, z, d) => Math.hypot(x - j.x, z - j.z) < d, F = h.mundo.fondo;
  if (e[0] === "hace") {
    const [, k, que, i, x] = e;
    if (que === "tumba") { const t = est.mapa.tumbables[i]; if (cerca(t.x, t.z, 9)) h.sacude(0.35); }
    else if (que === "cierra") { h.sacude(0.3); h.aviso(mio ? A.cierra : `${h.quien(k)} ${A.cierran}.`, 3.5); }
    else if (que === "cortina") { const c = est.mapa.camaras[i]; if (cerca(c.x, c.z, 9)) h.sacude(0.45); if (!mio) h.aviso(`${h.quien(k)} ${A.bajan}.`, 3); }
    else if (que === "cerradas") { if (mio) h.aviso(A.cerradas, 3); }
    else if (que === "nevera") { if (mio) h.aviso(x ? (j.latas < 1 ? A.llena : `${A.carne} ${h.una("carne", 2) ? h.lanza : ""}`.trim()) : A.nada, x ? 4.5 : 1.6); else if (x && h.una("abren", 2)) h.aviso(`${h.quien(k)} ${A.abren}.`, 2.5); }
    return true;
  }
  const [, que, a, b, c] = e;
  switch (que) {
    // el hospital
    case "alarma": h.aviso(A.alarma, 4); h.sacude(h.sustos ? 0.7 : 0.3); break;
    case "topa": if (F) F.golpea(a, 1); h.criatura.fondo.golpe(1); break;
    case "golpe": if (F) F.golpea(a, 1); h.criatura.fondo.golpe(1); { const q = est.mapa.cortes[a]; if (cerca(q.x, q.z, 10)) h.sacude(0.3); } break;
    case "rompe": h.aviso(A.rompe, 3); { const q = est.mapa.cortes[a]; if (cerca(q.x, q.z, 14)) h.sacude(0.6); } break;
    case "choca": h.criatura.fondo.golpe(1); if (h.una("choca", 4)) h.aviso(A.choca, 2.6); break;
    case "aparta": h.criatura.fondo.golpe(0.6); break;
    // el supermercado
    case "encierra": { const q = est.mapa.camaras[a], n = Math.hypot(q.x - j.x, q.z - j.z); if (n < 12) h.sacude(0.6); h.aviso(n < 12 ? A.encierra : h.pista(), 5); h.criatura.fondo.embiste(); break; }
    case "abre": if (est.sup.cam[a] && !(est.inq.est === "atrapa") && h.una("vacia", 3)) h.aviso(A.vacia, 3.5); break;
    case "embiste": if (F) F.golpea(a, b); h.criatura.fondo.embiste(); { const q = est.mapa.camaras[a]; if (cerca(q.x, q.z, 9)) h.sacude(0.35); } break;
    case "hiela": h.aviso(b > 1 ? A.hielo2 : A.hiela, 6); break;
    case "revienta": h.aviso(A.revienta, 5); h.sacude(0.9); break;
    case "arregla": h.aviso(A.arregla, 3); break;
    case "madre": h.aviso(A.madre, 5); h.sacude(0.5); h.apaga(); break;
    case "husmea": if (h.una("husmea", 3)) h.aviso(A.husmea, 3); break;
    case "duda": { const q = est.mapa.camaras[c]; if (q && cerca(q.x, q.z, 12) && h.una("duda", 4)) h.aviso(A.duda, 3); break; }
    case "lava": if (a === est.yo && h.una("lava", 3)) h.aviso(A.lava, 4); break;
    case "pierde": if (cerca(a, b, 30) && h.una("pierde", 3)) h.aviso(A.pierde, 2.5); break;
    case "muerde": if (cerca(a, b, 24) && h.una("come", 3)) h.aviso(A.embobado, 4); break;
    case "vuelve": if (a === est.yo) h.vuelve(e[5]); break;
  }
  return true;
}

/* Lo que hay que enseñar en el momento justo: un cortafuego al lado, un letrero
   chueco, la luz roja de la palanca. Se mira unas pocas veces por segundo. */
let reloj = 0;
export function mira(est, dt, A, h) {
  if ((reloj -= dt) > 0) return; reloj = 0.25; const j = est.jug[est.yo], m = est.mapa; if (!j || !j.vivo || j.fuera || j.caido > 0) return;
  if (est.hos) {
    if (!est.hos.alarma) return; if (j.aire < 0.3 && h.una("cansado", 3)) { h.aviso(A.cansado, 2.5); return; }
    const q = j.mira && j.mira.q; if (q === "cortafuego" && h.una("primera", 1)) { h.aviso(A.primera, 4); return; } if (q === "tumba" && h.una("bota", 1)) { h.aviso(A.bota, 4); return; }
    for (const o of m.letreros) if (o.miente && !h.visto[o.i] && Math.hypot(o.x - j.x, o.z - j.z) < 6.5 && M.ve(m.s, j.x, j.z, o.x, o.z)) { h.visto[o.i] = 1; if (h.una("chueco", 2)) h.aviso(A.chueco, 3); return; }
  } else if (est.sup) for (let k = 0; k < m.camaras.length; k++) { const c = m.camaras[k]; if (est.sup.ocupa[k] && est.sup.cam[k].st === 0 && est.inq.est !== "encerrada" && c.mandos.some(o => Math.hypot(o.x - j.x, o.z - j.z) < 3.5) && h.una("roja", 3)) { h.aviso(A.roja, 2.5); return; } }
}

/* La luz. En el hospital se apaga cada tramo que dejas atrás; con la alarma los
   tubos bajan y quedan las balizas. En el supermercado todo es parejo y frío, y
   se va por unos segundos cuando llega la madre. */
let bajon = 0; export const apaga = () => { bajon = 3.4; };
export function luces(est, sec, dt, des, T, j, ruido) {
  const m = [1, 1, 1, 1], q = est.inq; bajon = Math.max(0, bajon - dt);
  if (est.hos) { const al = est.hos.alarma; for (let i = 0; i < 4; i++) m[i] = i < est.hos.hito && (j.falta || 0) < Hospital.faltaDe(est, est.mapa.cortes[i].x, est.mapa.cortes[i].z) ? 0.05 : al ? 0.54 : 0.92; }
  else for (let i = 0; i < 4; i++) m[i] = est.sup.gana ? 1 : est.sup.presas ? [0.10, 0.62, 0.42, 1][i] : 0.8; // con la madre, media sala queda a oscuras
  if (bajon > 0) { const v = bajon > 2.9 ? (des ? (ruido(Math.floor(T * 22)) > 0.5 ? 0.8 : 0.1) : (bajon - 2.9) * 2) : bajon < 0.6 ? 1 - bajon / 0.6 : 0.03; for (let i = 0; i < 4; i++) m[i] *= v; }
  for (let i = 0; i < 4; i++) sec[i] += (m[i] - sec[i]) * Math.min(1, dt * (bajon > 0 ? 26 : 2.2));
  // la mancha que apaga los tubos alrededor de él
  const en = !q.fuera && q.est !== "lejos"; return { r: est.hos ? 9.5 : 7, w: !en ? 0 : est.hos ? 0.74 : q.est === "encerrada" ? 0 : (q.madre ? 0.62 : 0.42) };
}
