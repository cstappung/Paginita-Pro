// Los identificadores de los guardianes se mantienen estables en las repeticiones.
export const esMini = (id) => id === 32 || id === 33;
export const esJefe = (id) => id === 3 || esMini(id);
export const niveles = [
  { vida: 0, contacto: 16, bala: 11, xp: 1, oro: 0, escala: 0, inicio: 0 },
  { vida: 46, contacto: 18, bala: 13, xp: 3, oro: 0, escala: 2, inicio: 0 },
  { vida: 68, contacto: 21, bala: 15, xp: 4, oro: 1, escala: 5, inicio: 18 },
  { vida: 100, contacto: 24, bala: 18, xp: 5, oro: 3, escala: 8, inicio: 38 },
  { vida: 156, contacto: 28, bala: 22, xp: 8, oro: 8, escala: 13, inicio: 72 },
];
// Las especialidades de las islas tienen rangos propios. Las demás son comunes.
const grupos = [
  [[4, 6, 11, 14, 19, 21, 23, 26], [7, 9, 13, 15, 20, 31], [16, 18, 30], [25]],
  [[4, 6, 10, 12, 14, 16, 17, 21], [7, 9, 11, 18, 22, 30], [26, 27, 31], [24]],
  [[4, 6, 10, 11, 14, 17, 19, 23], [7, 9, 12, 13, 22, 27], [16, 21, 30], [24]],
];
export const rangos = grupos.map((isla) =>
  Array.from({ length: 53 }, (_, id) => {
    if (esJefe(id)) return -1;
    if (id >= 34) return id < 39 ? 0 : id < 44 ? 1 : id < 48 ? 2 : id < 51 ? 3 : 4;
    return isla.findIndex((g) => g.includes(id)) + 1;
  }),
);
const bolsas = rangos.map((isla) =>
  niveles.map((_, r) => isla.flatMap((grado, id) => (grado === r && id >= 4 ? [id] : []))),
);
// El primer encuentro de cada rango alto se reserva. Los siguientes se espacian
// para que un pico de bajas no genere dos legendarios a la vez.
export function siguienteEspecie(j) {
  const { t, m, azar } = j;
  const espera = (j.esperaRango ??= niveles.map((n) => n.inicio * 30));
  const n = azar();
  let r = 0;
  if (t >= espera[4] && !j.enemigos.some((e) => e.rango === 4)) {
    r = 4;
    espera[4] = t + 30 * (50 + Math.floor(azar() * 20));
  } else if (t >= espera[3] && n < 0.18 && !j.enemigos.some((e) => e.rango === 3)) {
    r = 3;
    espera[3] = t + 30 * (12 + Math.floor(azar() * 7));
  } else if (t >= espera[2] && n < 0.24) {
    r = 2;
    espera[2] = t + 75;
  } else if (n < (t < 540 ? 0.28 : 0.54)) r = 1;
  const rotaciones = (j.bolsas ??= []);
  if (!rotaciones[r]?.length) rotaciones[r] = bolsas[m][r].slice();
  const opciones = rotaciones[r];
  return opciones.splice(Math.floor(azar() * opciones.length), 1)[0];
}

// Ancho de la celda en el mundo, en el orden del bestiario de cada isla.
// El contorno jugable deja fuera las estelas, alas y ornamentos.
const tallas = [
  [
    28, 24, 33, 72, 40, 29, 36, 38, 31, 34, 34, 24, 32, 37, 31, 30, 32, 23, 36, 33, 31, 29, 24, 31, 30, 42,
    28, 27, 22, 31, 39, 36, 49, 62, 22, 29, 23, 34, 27, 32, 35, 29, 32, 37, 39, 44, 35, 40, 43, 45, 40, 49,
    51,
  ],
  [
    27, 23, 32, 80, 35, 22, 34, 45, 24, 32, 28, 37, 36, 31, 29, 24, 31, 35, 33, 29, 26, 27, 44, 20, 39, 22,
    44, 38, 24, 26, 41, 43, 55, 62, 23, 25, 26, 30, 35, 29, 36, 31, 30, 39, 39, 34, 37, 36, 39, 41, 42, 54,
    50,
  ],
  [
    36, 27, 32, 86, 41, 26, 37, 42, 25, 34, 31, 30, 37, 43, 35, 21, 37, 26, 32, 25, 33, 44, 37, 28, 41, 28,
    21, 32, 39, 34, 43, 35, 58, 65, 22, 24, 27, 29, 25, 35, 37, 30, 34, 36, 41, 44, 37, 34, 44, 42, 47, 55,
    52,
  ],
];
export function cuerpo(m, id, elite = false) {
  const tamano = tallas[m][id] + (niveles[rangos[m][id]]?.escala || 0) + (elite ? 4 : 0);
  const radio = Math.round(tamano * 0.225);
  return { tamano, radio };
}

// Patrullas de cada isla. Un grupo de refuerzo usa una bolsa independiente
// para que su llegada no consuma las cartas de la patrulla normal.
const patrullas = [
  [0, 1, 2, 10, 12, 28, 29, 8],
  [0, 1, 2, 13, 15, 23, 25, 28],
  [0, 1, 2, 15, 20, 26, 28, 31],
];
const tropas = [
  [0, 1, 10, 12, 28, 36],
  [0, 1, 15, 23, 25, 36],
  [0, 1, 26, 28, 31, 34],
];
export function rotarPatrulla(j, masiva = false) {
  const clave = masiva ? 'fila' : 'patrulla';
  const grupo = (masiva ? tropas : patrullas)[j.m];
  const bolsa = (j[clave] ??= []);
  if (!bolsa.length) bolsa.push(...grupo);
  const i = Math.floor(j.azar() * bolsa.length);
  const id = bolsa[i];
  bolsa[i] = bolsa[bolsa.length - 1];
  bolsa.pop();
  return id;
}
