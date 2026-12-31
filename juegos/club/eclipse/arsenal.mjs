// Las armas secundarias se obtienen defendiendo monolitos, sin gastar oro.
export const armas = [
  ['Abanico', 'Lanza agujas en abanico.', 'Mil agujas', 'Dispara también hacia atrás.', 'abanico', 0],
  [
    'Rosario',
    'Dos brasas giran a tu alrededor.',
    'Corona solar',
    'Duplica el número de brasas.',
    'rosario',
    2,
  ],
  ['Carillón', 'Una onda empuja a la horda.', 'Resonancia', 'Además destruye balas.', 'campana', 6],
  ['Serpiente', 'Escupe dardos tóxicos.', 'Hidra', 'Los dardos atraviesan varios cuerpos.', 'serpiente', 8],
  [
    'Tridente',
    'Arpones en tres direcciones.',
    'Poseidón',
    'Crea una segunda cruz de arpones.',
    'tridente',
    1,
  ],
  ['Granada', 'Explota sobre un blanco lejano.', 'Racimo', 'Detona en tres blancos.', 'granada', 10],
];
export const evolucion = (j, i) => j.armas[i] >= 3 && j.mod[armas[i][5]] >= 2;
// Hasta elegir las tres armas el jugador conserva la decisión de la forja.
export function refuerzoAutomatico(j) {
  if (j.armas.filter(Boolean).length < 3) return null;
  const lista = j.opciones;
  const listaParaEvolucionar = lista.find((i) => j.armas[i] === 2 && j.mod[armas[i][5]] >= 2);
  return listaParaEvolucionar ?? lista.reduce((a, b) => (j.armas[a] <= j.armas[b] ? a : b));
}
export function conquista(j, p) {
  const disponibles = armas
    .map((_, i) => i)
    .filter((i) => (j.version >= 5 || j.armas[i] < 3) && (j.armas[i] || j.armas.filter(Boolean).length < 3));
  if (!disponibles.length) {
    j.oro += 50;
    j.carga = 100;
    return;
  }
  j.forja = p;
  j.opciones = [];
  // La forja siempre permite mejorar un arma equipada.
  const actuales = disponibles.filter((i) => j.armas[i]).sort((a, b) => j.armas[b] - j.armas[a]);
  if (actuales.length) j.opciones.push(disponibles.splice(disponibles.indexOf(actuales[0]), 1)[0]);
  while (disponibles.length && j.opciones.length < 3) {
    const n = Math.floor(j.suerte() * disponibles.length);
    j.opciones.push(disponibles.splice(n, 1)[0]);
  }
}
export function disparar(j, { orden, tiro, area, cerca, herir, angulo, punto, fx, mover }) {
  const a = j.version >= 5 ? j.armas.map((n) => Math.min(3, n)) : j.armas,
    t = j.t;
  // Tras el tercer nivel se conserva la cadencia evolucionada. Cada nivel
  // adicional aporta otro tercio del daño del arma de nivel tres.
  const potencia = (i) => Math.max(1, j.armas[i] / 3);
  if (a[0] && t % (33 - a[0] * 4) === 0) {
    const e = orden(j)[0];
    if (e)
      for (let d = 0; d <= (evolucion(j, 0) ? 1 : 0); d++)
        for (let i = -a[0]; i <= a[0]; i++)
          tiro('aguja', j, angulo(j, e) + i * 0.18 + Math.PI * d, 9, 27, 15 * potencia(0), 8, 2);
  }
  if (a[1] && t % 3 === 0) {
    const n = evolucion(j, 1) ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const p = punto(j, -t * 0.11 + (i * 6.283) / n, 66);
      fx('brasa', p, 6, 4);
      for (const e of cerca(p, 14)) herir(e, (10 + 6 * a[1]) * potencia(1));
    }
  }
  if (a[2] && t % (118 - 16 * a[2]) === 0) {
    area(j, 93, 13 * j.armas[2], 'helada');
    for (const e of cerca(j, 93)) if (e.tipo !== 3) mover(j, e, punto(e, angulo(j, e), 34));
    if (evolucion(j, 2))
      j.tiros = j.tiros.filter((p) => p.tipo !== 'mal' || (p.x - j.x) ** 2 + (p.y - j.y) ** 2 > 125 ** 2);
  }
  if (a[3] && t % 22 === 0)
    for (const e of orden(j).slice(0, a[3]))
      tiro('toxico', j, angulo(j, e), 7, 32, 15 * potencia(3), 10, evolucion(j, 3) ? 8 : 1);
  if (a[4] && t % (40 - a[4] * 5) === 0) {
    const n = evolucion(j, 4) ? 6 : 3;
    for (let i = 0; i < n; i++)
      tiro('hielo', j, t * 0.063 + (6.283 * i) / n, 7, 38, (14 + 6 * a[4]) * potencia(4), 10);
  }
  if (a[5] && t % 49 === 0)
    for (const e of orden(j).slice(evolucion(j, 5) ? -3 : -1)) area(e, 48, 28 * j.armas[5], 'fuego');
}
