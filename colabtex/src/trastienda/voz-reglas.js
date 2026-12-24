/* Quién oye a quién por la radio, y cuánto. Sin pantalla ni sonido: lo
   comprueba tests/trastienda-voz.test.cjs.
   - Adentro se oye a los de adentro, y solo de cerca.
   - Quien salió o no despertó oye a los que mira y habla con los que tampoco
     están; los de adentro no lo oyen, para que no les sople dónde está él.
   - Terminada la partida hablan todos con todos, sin distancia. */
export const VOZ = { cerca: 2.5, lejos: 26 };
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), adentro = j => !!j && j.vivo && !j.fuera;

export function comoOye(est, yo, k) { // "" nada · "cerca" según la distancia · "directo"
  if (k === yo || !est.jug[k]) return "";
  if (est.fin) return "directo";
  if (adentro(est.jug[k])) return "cerca";
  return adentro(est.jug[yo]) ? "" : "directo";
}

// De dónde sale la voz de alguien: quien está encerrado o escondido habla desde el frente de su casillero (el centro cae a veces al otro lado del muro).
export function boca(est, k) {
  const j = est.jug[k], o = j.dentro >= 0 ? est.mapa.casilleros[j.dentro] : null;
  return o ? { x: o.fx, y: 1.4, z: o.fz, tapado: est.nivel === 3 ? 0 : 1 } : { x: j.x, y: j.agachado ? 1 : 1.55, z: j.z, tapado: 0 };
}

/* `d`: metros caminando hasta quien habla. `tapa`: 0 a la vista, 0,35 a la vuelta de una esquina, 0,8 tras una puerta.
   gana: volumen · corte: hasta qué agudo llega · ruido: cuánta estática la acompaña */
export function alcance(d, tapa = 0, tapado = 0) {
  if (!(d < VOZ.lejos)) return { gana: 0, corte: 700, ruido: 0 };
  const e = Math.max(0, d - VOZ.cerca), f = lim((VOZ.lejos - d) / 8, 0, 1), lejos = e / (VOZ.lejos - VOZ.cerca);
  return { gana: Math.pow(6 / (6 + e), 1.5) * f * f * (3 - 2 * f) * (1 - tapa * 0.45) * (tapado ? 0.75 : 1), corte: lim(6500 * Math.exp(-d / 20) * (1 - tapa * 0.5) * (tapado ? 0.45 : 1), 700, 6500), ruido: 0.006 + 0.03 * lejos };
}
