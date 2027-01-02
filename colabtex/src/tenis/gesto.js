/* De los sensores del celular a un golpe de raqueta. Puro: entra cada lectura, sale el golpe cuando ocurre.

   Lectura: {t (ms), a:[x,y,z] aceleración sin gravedad (m/s²), g:[x,y,z] con gravedad, r:[x,y,z] giro (°/s)}.
   Ejes del teléfono: x a su derecha, y hacia arriba de la pantalla, z saliendo de ella. El teléfono se toma como
   mango: la parte de arriba es la raqueta.

   Un golpe se reconoce porque el giro crece de golpe y es grande. Son dos avisos:
   1. `alInicio`, en la misma lectura en que empieza: el PC ya puede mover la raqueta, sin saber aún la fuerza.
   2. `alGolpe`, cuando el giro deja de crecer o a los 45 ms, lo primero, con la fuerza. Si al cortar todavía venía
      subiendo, la fuerza se estima según lo empinado que venía (predicción). Lo que se demoró viaja en `a` y el motor lo descuenta. */
const DURO = 240, TOPE = 1050, PAUSA = 420, MAXE = 45;
export function creaGesto(alGolpe, op = {}) {
  let sens = op.sensible || 1, arr = [0, 9.8, 0], vel = [0, 0, 0], ini = 0, pico = 0, pa = 0, libre = 0, yaw = 0, ult = 0, sube = 0, w0 = 0;
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], largo = a => Math.sqrt(punto(a, a)), lim = (x, a, b) => Math.max(a, Math.min(b, x));
  return {
    sensible(s) { sens = s; },
    lee(m) {
      const dt = ult ? lim((m.t - ult) / 1000, .001, .05) : .016; ult = m.t; const w = largo(m.r) * sens, ac = largo(m.a) * sens;
      // hacia dónde es arriba: la gravedad, cuando la mano está quieta; girada con el teléfono cuando se mueve
      const G = [m.g[0] - m.a[0], m.g[1] - m.a[1], m.g[2] - m.a[2]], k = 1 - Math.exp(-dt * (w < 120 ? 12 : 3)); for (let i = 0; i < 3; i++) arr[i] += (G[i] - arr[i]) * k; const L = largo(arr) || 1, up = arr.map(x => x / L);
      // velocidad de la mano, olvidando de a poco: solo importa la de este movimiento
      const ol = Math.exp(-dt * 5); for (let i = 0; i < 3; i++) vel[i] = vel[i] * ol + m.a[i] * dt; yaw = yaw * ol + punto(m.r, up) * dt;
      if (!ini) { if (m.t > libre && (w > DURO && ac > 3.5 || ac > 21)) { ini = m.t; pico = w; pa = ac; sube = 0; w0 = w; op.alInicio?.(); } return null; }   // se avisa ya: aquí no se espera nada
      if (w > pico * 1.02) { pico = w; sube = 0; } else sube++; pa = Math.max(pa, ac);
      if (sube < 2 && m.t - ini < MAXE) return null;
      // si seguía subiendo: cuanto más empinado viene (°/s ganados por ms), más lejos iba a llegar. Un golpe suave no se infla
      const pend = (pico - w0) / Math.max(16, m.t - ini), alto = sube ? pico : pico + pend * 40 * lim((pend - 2.6) / 3, 0, 1);
      const fuerza = lim(Math.max((alto - DURO * .8) / (TOPE - DURO), (pa - 8) / 48), 0, 1), e = lim(punto(vel, up) * sens / 1.8, -1, 1);
      const g = { v: Math.round(100 * (.12 + .88 * Math.pow(fuerza, .8))) / 100, e: Math.round(100 * (Math.abs(e) < .18 ? 0 : e)) / 100, l: Math.round(100 * lim(-yaw / 33, -1, 1)) / 100, a: lim(Math.round((m.t - ini) * .06), 0, 6) };
      ini = 0; libre = m.t + PAUSA; alGolpe(g); return g;
    },
    /* cómo está tomado: inclinación adelante/atrás y giro sobre sí mismo, −1..1, para que la raqueta lo imite */
    postura() { const L = largo(arr) || 1; return { p: Math.round(100 * Math.atan2(arr[2], arr[1]) / 3.15) / 100, r: Math.round(100 * arr[0] / L) / 100 }; },
  };
}
