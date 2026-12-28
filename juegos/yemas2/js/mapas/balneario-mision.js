// «La Ofrenda», la misión grande del Balneario: los lugares y los
// números de cada paso. Solo datos y cuentas, sin pantalla: lo leen las reglas
// (balneario/mision.js), lo que se ve (balneario/marea.js) y las pruebas.
import { CAMPANAS, PILETA, RUEDA } from './balneario.js';

const mezcla = s => { let n = (Math.abs(Math.floor(s)) % 2147483646) + 1; for (let i = 0; i < 4; i++) n = n * 48271 % 2147483647; return () => (n = n * 48271 % 2147483647) / 2147483647; };

// ── Acto 1: las lentes ──
// La caja fuerte de la pieza 2 del hotel. Cada rueda lleva un dibujo, y el
// mismo dibujo está pintado con algas que alumbran, junto a su número, en
// alguna parte del balneario: cada sala usa un sitio de los dos de cada dibujo.
export const SIGNOS = ['ancla', 'pez', 'sol'];
export const CAJA_FUERTE = { x: -46.4, y: 4.2 + 0.78, z: 36.6, giro: 0 };
export const PINTAS = [ // x, y, z del centro; giro como los muebles (0 mira a +z)
  [{ x: 17.74, y: 1.9, z: 33.4, giro: 3 }, { x: -17.74, y: 2.1, z: 31.4, giro: 1 }],
  [{ x: 45.74, y: 2.0, z: 38.6, giro: 3 }, { x: 22.5, y: 1.8, z: 24.26, giro: 0 }],
  [{ x: -17.74, y: 1.55, z: 6.2, giro: 1 }, { x: 17.74, y: 2.0, z: 18.2, giro: 3 }],
];
export const ALMAS_PILETA = 16;
export const enPileta = (x, z) => x > PILETA.x0 - 3 && x < PILETA.x1 + 3 && z > PILETA.z0 - 3 && z < PILETA.z1 + 3;
export const ESPEJOS = [[38.4, -11, 1], [40.6, -13.4, 0], [42.6, -16.4, 1], [38.6, -17.4, 0], [44.6, -10.8, 0], [40.6, -20.4, 1]].map(([x, z, giro]) => ({ x, y: 1.25, z, giro }));
export const SALA_ESPEJOS = { x: 41.2, z: -15, r: 9 };
export const MIRADAS = 6; // veces que hay que darle al ojo

// ── Acto 2: la Centella ──
export const RONDAS_CANCION = [3, 4, 5];
/** Tres canciones, cada una más larga. Nunca la misma boya dos veces seguidas. */
export function canciones(semilla) { const az = mezcla(semilla + 77); return RONDAS_CANCION.map(n => { let s = ''; while (s.length < n) { const c = String(Math.floor(az() * CAMPANAS.length)); if (c !== s.at(-1)) s += c; } return s; }); }
export const PARTES = [ // dínamo de bicicleta y botella de Leyden: dos sitios posibles cada una
  [{ x: -9.4, y: 0, z: 17.6 }, { x: 43.4, y: 0, z: 36.8 }],
  [{ x: -36.6, y: 0, z: 47.6 }, { x: 28.8, y: 0, z: 2.4 }],
];
export const TOMAS = [[-9, -4.5], [8.2, -5.5], [1, 9.4]].map(([x, z]) => ({ x: -41 + x, y: -1.6 + 1.5, z: -15.5 + z })); // por donde se escapa la corriente
export const SOBRECARGA = { cada: 7.5, plazo: 6, castigo: 9, radio: 4.5, danio: 40 };

// ── Tentáculos: dónde nacen y hacia dónde caen ── yaw 0 cae hacia +z
export const TENTACULO = { largo: 17, escala: 1.7, hondo: 3.6, tira: 14, ancho: 1.65, danio: 70 };
export const T_ARPON = { x: 11.6, z: -42.4, yaw: -Math.PI / 2, guarda: 1 };
export const T_MUELLE = [{ x: 11.6, z: -13.2, yaw: -Math.PI / 2, s: 0 }, { x: -11.8, z: -30.4, yaw: Math.PI / 2, s: 0 }];
export const T_PLAZA = [-15.5, -6.6, 9.4, 18].map(x => ({ x, z: -72.4, yaw: 0 }));

// ── Acto 3: el recorrido del carrito ──
const NUDOS = [[31, 40], [26, 38.6], [22, 38.5], [18, 40.4], [15.2, 42.3], [10.6, 44], [6.6, 43.8], [4.7, 41.8], [4.6, 38.6], [4.4, 34.6], [2, 31], [0, 28], [2.6, 24], [3, 19.5], [3, 4], [2, 0], [2, -5], [3, -11.5], [2, -16], [1.5, -20], [1.4, -30], [-0.5, -35.8], [-2.9, -39.6], [-1, -43.6], [0, -46], [0, -51], [0.4, -58], [1, -63.4]];
export const PASO_RUTA = 0.25;
/** La ruta con las esquinas redondeadas: un punto cada PASO_RUTA metros. */
export const RUTA = (() => {
  const l = []; for (let i = 0; i < NUDOS.length - 1; i++) { const [a, b] = NUDOS[i], [c, d] = NUDOS[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 0.2)); for (let k = 0; k < n; k++) l.push([a + (c - a) * k / n, b + (d - b) * k / n]); } l.push(NUDOS.at(-1));
  const V = 5, s = l.map((_, i) => { const v = Math.min(V, i, l.length - 1 - i); let x = 0, z = 0; for (let k = -v; k <= v; k++) { x += l[i + k][0]; z += l[i + k][1]; } return [x / (2 * v + 1), z / (2 * v + 1)]; });
  const r = [s[0]]; let falta = PASO_RUTA; for (let i = 1; i < s.length; i++) { let [a, b] = s[i - 1]; const [c, d] = s[i]; let h = Math.hypot(c - a, d - b); while (h >= falta) { a += (c - a) * falta / h; b += (d - b) * falta / h; r.push([a, b]); h -= falta; falta = PASO_RUTA; } falta -= h; } return r;
})();
export const LARGO = (RUTA.length - 1) * PASO_RUTA;
/** Dónde va el carrito a `s` metros de la partida, y hacia dónde mira. */
export function enRuta(s) {
  const n = RUTA.length - 1, f = Math.max(0, Math.min(n - 1e-6, s / PASO_RUTA)), i = Math.floor(f), k = f - i, [a, b] = RUTA[i], [c, d] = RUTA[i + 1], p = RUTA[Math.max(0, i - 2)], q = RUTA[Math.min(n, i + 3)];
  return { x: a + (c - a) * k, z: b + (d - b) * k, yaw: Math.atan2(q[0] - p[0], q[1] - p[1]) };
}
/** Metros recorridos hasta el punto de la ruta más cercano. */
export const metrosDe = (x, z) => { let m = 0, d = 1e9; RUTA.forEach(([a, b], i) => { const e = Math.hypot(a - x, b - z); if (e < d) { d = e; m = i; } }); return m * PASO_RUTA; };
T_MUELLE.forEach(t => { t.s = metrosDe(1.6, t.z) - 2.6; }); // aquí se atasca el carrito
export const PARADAS = [0, metrosDe(0, 28), metrosDe(2, 0), metrosDe(0, -46)], PLAZA = metrosDe(0, -50.5), EMBOSCADA = metrosDe(3, 13);
export const CARRITO = { cerca: 3.4, traba: 2.3, vel: 0.85, extra: 0.2, tope: 1.45, solo: 0.8, espera: 14, atras: 0.4, vida: 100, cura: 5, calma: 4.5 };
export const TESTIGOS = Array.from({ length: 7 }, (_, k) => [[-3.4, -50.5 - k * 2.1], [3.8, -51.4 - k * 2.1]]).flat(); // los que miran pasar el último tramo
export const LLEGAN = [2.2, 1.6, 1.25, 1.05]; // segundos entre un enemigo y otro mientras se empuja, según cuántos juegan
export const PORTONES = ['mercado', 'arco', 'muelle', 'molinete']; // los que la Reina bota al despertar

// ── Acto 4: la Reina ──
export const LUGARES = [{ x: -15.5, z: -83, yaw: 0.16 }, { x: 18, z: -83, yaw: -0.18 }, { x: RUEDA.x, z: -84.5, yaw: 0 }];
export const ESCALA_REINA = 6, FONDO_REINA = -5; // el molde mide 3,8 m; la cintura queda bajo el agua
export const FOCOS = [{ x: -14.6, z: -57, sirve: [0, 2] }, { x: 14.4, z: -58.6, sirve: [1, 2] }];
export const FOCO = { dura: 9, espera: 12 }, OJO = { abre: 7, rayo: 3.2, cada: 11 };
export const OLA = { z0: -70, z1: -46.4, vel: 9.5, danio: 55, alto: 0.4, cada: 9 };
export const TINTA = { vuela: 1.7, r: 2.7, danio: 45 };
export const CINE = { despierta: 11, reina: 8.5, fase: 4.6, suelta: 6.5, final: 31 };
// Vidas, en huevos de la ronda (vidaZombi): crecen con ella y con cuántos juegan.
export const VIDAS = { arpon: 1.4, muelle: 1.7, plaza: 2, ojo: 38, astilla: 20 };

export const misionVacia = (semilla = 1) => {
  const az = mezcla(semilla), d = n => Math.floor(az() * n);
  return {
    // Acto 1. cf: caja fuerte (c combinación, d cómo están las ruedas, o abierta); pi: cuál pinta de cada par; al: almas; es: espejos (i cuál, k aciertos, t lo que falta, f 0 dormido 1 mirando 2 trizado).
    cf: { c: [1 + d(9), 1 + d(9), 1 + d(9)], d: [0, 0, 0], o: 0 }, pi: [d(2), d(2), d(2)], al: 0, es: { i: -1, k: 0, t: 0, f: 0 },
    // Acto 2. cn: en qué canción van; pz: partes (0 en su sitio, 1 recogida) y ps dónde están; dc: descarga (i cuál toma, t lo que falta).
    cn: 0, pz: [0, 0], ps: [d(2), d(2)], dc: { i: -1, t: SOBRECARGA.cada },
    // f: 0 nada, 1 el mar contesta, 2 el carrito, 3 la Reina, 4 el final, 5 se acabó. t: reloj de esa parte.
    f: 0, t: 0,
    // Acto 3. cz: s metros, h vida, k última parada, n cuántos empujan (-1 trabado, -2 vuelve atrás); em: ya fue la emboscada.
    cz: { s: 0, h: CARRITO.vida, k: 0, n: 0 }, em: 0,
    // te: tentáculos vivos [{i: cuál (0-3 plaza, 10 arpón, 20-21 muelle), e estado, t reloj, a hacia dónde cae, v vida de sus tres puntos 0..1}]
    te: [],
    // Acto 4. fa fase, l lugar, h vida de la fase 0..1, o segundos de ojo abierto, fo focos (>0 prendido, <0 enfriando), ti tinta en el aire [x,z,t], ol ola (z, o null), en: ya entregado
    re: { fa: 0, l: 0, h: 1, o: 0, fo: [0, 0], ti: [], ol: null, m: 0 },
  };
};
const corta = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(corta) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, corta(x)])) : v);
export const cierraMision = corta;
export function abreMision(o, v = misionVacia()) {
  if (!o || typeof o !== 'object') return v; const m = { ...v, ...o };
  for (const k of ['cf', 'es', 'dc', 'cz', 're']) m[k] = { ...v[k], ...o[k] }; if (!Array.isArray(m.te)) m.te = []; if (!Array.isArray(m.re.ti)) m.re.ti = []; return m;
}

// ── Lo que se le dice al jugador ── [título, detalle, avance 0..1 o nada]
export function objetivo(E) {
  const m = E.mq, c = E.mi; if (!m) return null; const re = m.re;
  if (m.f === 1) return ['El mar contesta', 'Algo enorme viene subiendo'];
  if (m.f === 2) return ['Lleva el huevo al muelle', m.te.length ? 'Un tentáculo corta el paso: rómpele las ampollas' : m.cz.n === -1 ? 'Hay enemigos encima del carrito' : m.cz.n === -2 ? 'El carrito se está devolviendo' : m.cz.n ? 'El carrito avanza' : 'Quédate junto al carrito para empujarlo', m.cz.s / PLAZA];
  if (m.f === 3) return re.fa === 1 ? ['La Reina de la Marea', 'Esquiva los brazos y rompe las ampollas cuando queden varados'] : re.fa === 2 ? ['La Reina de la Marea', re.o > 0 ? '¡Al ojo, ahora!' : 'Le molesta la luz: hay un foco en cada cabina'] : re.fa === 3 ? ['Lo que la sujeta', 'Sácale el arpón de la frente'] : m.cz.s >= LARGO - 0.1 ? ['La última noche de verano', 'Entrega el huevo en la orilla'] : ['Nadie lo está empujando', 'El carrito va solo. Acompáñalo'];
  if (m.f >= 4) return ['La marea baja', 'Ya está hecho'];
  if (!E.luz) return ['Devuélvele la luz al balneario', 'El generador está en el astillero'];
  const lentes = E.le.filter(Boolean).length, dos = c.m ? 'La Centella está lista' : ['Aparte: algo brilla dentro de tres botellas', 'Aparte: las boyas del muelle cantan', 'Aparte: hay un arpón al final del muelle', 'Aparte: el arpón busca una tormenta', 'Aparte: cuida el arpón hasta que caiga el rayo', 'Aparte: el rayo quedó en el arpón', 'Aparte: arma la Centella en el astillero'][c.a === 5 ? 6 : c.a ? c.a + 1 : c.b.every(Boolean) ? 1 : 0];
  if (lentes < 3) return [`El faro está ciego: ${lentes} de 3 lentes`, dos, lentes / 3];
  if (!E.fa.f) return ['Prende el faro', dos]; if (E.fa.f === 1) return ['Cuida la lámpara del faro', `Quédate cerca · ${Math.ceil(E.fa.t)} s`, 1 - E.fa.t / 60];
  if (E.paso < 8) return ['El Almirante Cangrejo', 'Pégale cuando abra la coraza'];
  return c.m ? ['Toca la sirena del faro', 'Cuando estén listos: después no hay vuelta atrás'] : ['La sirena no tiene fuerza', dos.replace('Aparte: ', 'Le falta un rayo: ')];
}
