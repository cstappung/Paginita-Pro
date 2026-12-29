// La partida decide la tirada. La animación solo lee los tres símbolos.
// Secuencia independiente del botín, los rivales y el reloj del navegador.
export const paradas = [16, 28, 41];
export const finGiro = paradas[2];
export const costeGiro = 7;
export const usos = 5;
export const girando = (j) => j.fortuna?.portatil && j.t - j.fortuna.inicio < 91;

export function girar(j, portatil) {
  let semilla = j.fortuna?.semilla ?? j.inicio ^ 0x71ce777;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  const signos = Array.from({ length: 3 }, () => Math.floor(5 * azar()));
  if (azar() < Math.min(0.08, 0.01 + 0.002 * j.mod[13])) signos.fill(4);
  j.fortuna = { inicio: j.t, semilla, signos, portatil };
}

export function pagar(j) {
  const f = j.fortuna;
  if (f.premio) return;
  const [a, b, c] = f.signos;
  f.trio = a === b && b === c;
  f.pleno = f.trio && a === 4;
  f.oro = f.pleno ? 77 : f.trio ? 35 : a === b || a === c || b === c ? 4 : 0;
  j.oro += f.oro;
  if (f.pleno) {
    // El tiempo de los tríos normales queda en reserva mientras dura el pleno.
    j.fiebreDoble = Math.max(j.fiebreDoble || 0, j.t) + 210;
    if (j.fiebreHasta > j.t) j.fiebreHasta += 210;
    j.ondasFortuna = (j.ondasFortuna || 0) + 1;
    f.premio = '+77 oro · Daño ×2';
  } else if (f.trio) {
    j.fiebreHasta = Math.max(j.fiebreHasta || 0, j.fiebreDoble || 0, j.t) + 210;
    f.premio = '+35 oro · +50% daño';
  } else f.premio = f.oro ? 'Pareja · +4 oro' : 'Sin premio';
}

export function elegirGiro(j, n) {
  const p = j.maquina;
  if (n === 0) {
    if (p.usos === usos) j.lugares.splice(j.lugares.indexOf(p), 1);
    else p.omitido = true;
    j.maquina = j.opciones = null;
    return;
  }
  if (n !== 1 || j.oro < costeGiro || p.usos >= usos) throw Error('Giro inválido');
  j.oro -= costeGiro;
  p.usos = (p.usos || 0) + 1;
  girar(j, false);
  pagar(j);
}

export function jugarFortuna(j, area) {
  if (
    j.efectosDe.era112 &&
    !girando(j) &&
    (j.giroGratis || (j.ultimoPoder === j.t && j.t >= j.siguienteGiro))
  ) {
    j.giroGratis = false;
    j.siguienteGiro = j.t + 210;
    girar(j, true);
  }
  if (j.fortuna?.portatil && j.t - j.fortuna.inicio === finGiro) pagar(j);
  if (j.ondasFortuna && !(j.proximaOnda > j.t)) {
    j.ondasFortuna--;
    j.proximaOnda = j.t + 15;
    area(j, 240, 777, 'cristal');
  }
}
