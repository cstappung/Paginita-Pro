// Seis pistas de ocho celdas por héroe. Coordenadas en el retrato de 256.
// Cada mano conserva su objeto al cambiar el ángulo de la muñeca.
const reparto = [
  // hombro, contorno de arma y brazo, cadera, separación de las botas, puño libre
  [
    174,
    145,
    [163, 125, 181, 122, 202, 86, 223, 74, 256, 74, 256, 195, 173, 173, 162, 161],
    193,
    135,
    [94, 139, 66, 123, 98, 120, 116, 145, 127, 159, 121, 187, 89, 187, 61, 165],
  ],
  [
    166,
    147,
    [158, 131, 171, 128, 179, 115, 163, 85, 178, 62, 256, 62, 256, 177, 172, 178, 161, 157],
    209,
    111,
    [79, 149, 28, 150, 71, 126, 88, 142, 100, 162, 98, 193, 54, 194, 26, 169],
  ],
  [
    170,
    132,
    [153, 112, 170, 104, 211, 44, 256, 44, 256, 162, 177, 154, 158, 144],
    202,
    116,
    [83, 133, 0, 111, 48, 110, 80, 114, 98, 135, 83, 157, 0, 197],
  ],
  [
    146,
    175,
    [15, 231, 70, 188, 136, 153, 184, 129, 256, 83, 256, 124, 192, 165, 126, 199, 45, 256, 10, 256],
    214,
    148,
    [88, 161, 61, 159, 101, 146, 109, 173, 90, 201, 49, 187],
  ],
  [
    158,
    113,
    [145, 101, 162, 96, 170, 46, 256, 46, 256, 159, 154, 139, 140, 131],
    172,
    114,
    [88, 125, 44, 113, 85, 106, 103, 123, 114, 154, 108, 174, 67, 172, 50, 149],
  ],
  [
    137,
    112,
    [129, 97, 153, 90, 188, 0, 256, 0, 256, 150, 180, 133, 153, 131, 130, 123],
    198,
    104,
    [73, 121, 48, 116, 72, 107, 97, 119, 63, 168, 44, 182, 22, 170, 26, 151],
  ],
  [
    147,
    125,
    [
      132, 116, 159, 115, 169, 127, 183, 126, 166, 43, 256, 23, 256, 210, 182, 230, 159, 222, 181, 148, 141,
      144, 133, 137,
    ],
    184,
    109,
    [80, 137, 0, 142, 65, 128, 85, 124, 91, 143, 41, 180, 0, 179],
  ],
  [
    165,
    143,
    [180, 0, 256, 0, 256, 256, 184, 256, 190, 207, 178, 172, 143, 159, 147, 133, 188, 126, 180, 107, 151, 60],
    211,
    113,
    [87, 143, 45, 134, 87, 118, 125, 124, 134, 147, 99, 157, 57, 163],
  ],
];
const acentos = ['#4beaff', '#bd88ff', '#ff92d2', '#ffd242', '#baff40', '#ff8254', '#6efddd', '#a6c6ff'];
const ropa = ['#1c3052', '#51255a', '#95224a', '#962a1c', '#22294e', '#756482', '#008f9b', '#392456'];
// Ocho poses de ataque con anticipación, contacto y recuperación.
const arcos = [
  [-0.14, -0.4, -0.16, 0.08, 0.08, 0.04, 0.01, 0],
  [0.22, 0.18, -0.31, -0.65, -0.5, -0.26, -0.13, 0],
  [-0.33, -0.62, 0.18, 0.89, 0.72, 0.3, 0.06, 0],
  [-0.38, -0.61, 0.15, 0.74, 1.12, 0.7, 0.22, 0],
  [-0.18, -0.38, 0.05, 0.57, 0.32, 0.05, -0.08, 0],
  [-0.32, -0.56, 0.07, 0.95, 1.34, 0.86, 0.4, 0],
  [0.15, 0.21, 0.01, -0.33, -0.42, -0.16, 0.03, 0],
  [-0.07, -0.1, -0.04, 0.04, 0.05, 0, -0.02, 0],
];
const { sin, cos, PI } = Math;
const fuerza = [0, 0.35, 0.8, 1, 0.92, 0.65, 0.24, 0];
export function preparar({ cortar, pintar }, h, m) {
  const [x, y, arma, cadera, centro, [bx, by, ...brazo]] = reparto[h];
  if (m === -3 && h === 4)
    cortar(
      'frasco',
      192,
      117,
      [
        181, 63, 201, 63, 199, 76, 191, 81, 191, 94, 205, 95, 224, 108, 224, 147, 166, 147, 166, 104, 184, 94,
        186, 79, 177, 76,
      ],
    );
  cortar('arma', x, y, arma);
  if (h === 3) cortar('resto', 0, 0, [0, 215, 70, 210, 78, 256, 0, 256]);
  cortar('mano', bx, by, brazo);
  // La falda se abre en dos pliegues. Las botas se levantan por separado.
  const falda = h === 4 || h === 6;
  const borde = h === 5 ? 172 : 256;
  cortar('izq', centro - 32, cadera, [0, cadera + 6, centro, cadera - 5, centro, 256, 0, 256]);
  cortar('der', centro + 34, cadera, [centro, cadera - 5, borde, cadera + 2, borde, 256, centro, 256]);
  if (h === 5) cortar('capa', 157, 144, [139, 125, 256, 125, 256, 256, 169, 256, 170, 187]);
  if (h === 3) cortar('cinta', 94, 100, [0, 0, 97, 0, 100, 23, 81, 65, 106, 120, 0, 138]);
  if (h === 7) cortar('cola', 109, 55, [0, 0, 128, 0, 118, 52, 89, 63, 70, 110, 0, 145]);
  return (g, k, pista) => {
    if (pista === 6) {
      // El peso pasa de los talones a la rodilla. El segundo esfuerzo se
      // queda a medio camino y el hombro cede antes de que caiga el arma.
      const golpe = Math.max(0, k - 15);
      const suelo = [0, 0.09, 0.27, 0.55, 0.88, 1, 0.96, 0.99, 1][golpe];
      k = Math.min(k, 15);
      const flexion =
        [0, 0.06, 0.3, 0.78, 1, 0.97, 0.9, 0.72, 0.48, 0.34, 0.37, 0.43, 0.63, 0.9, 1, 1][k] *
        (1 - 0.84 * suelo);
      const inclina =
        [0, -0.2, -0.12, 0.08, 0.29, 0.33, 0.27, 0.14, 0.02, -0.06, -0.04, 0.01, 0.15, 0.3, 0.47, 0.6][k] *
        (1 - 0.86 * suelo);
      const brazo = [
        0, 0.25, 0.46, 0.7, 0.86, 0.88, 0.6, 0.32, -0.1, -0.48, -0.42, -0.26, 0.12, 0.52, 0.85, 1,
      ][k];
      const alcance = [0.9, 0.94, 1.13, 0.41, 0.91, 1.21, 0.26, 0.16][h];
      const fondo = (242 - cadera) * 0.83 * flexion;
      const cede = Math.max(0, (k - 11) / 4);
      const rodilla = flexion * (falda ? 0.12 : 0.56);
      const tela = ropa[h];
      g.save();
      // El lado de caída y la postura de las piernas cambian con el
      // peso del equipo. La espada y el arco descansan a ras del suelo.
      if (h === 1 || h === 5 || h === 6) {
        g.translate(256, 0);
        g.scale(-1, 1);
      }
      const pivote = centro - 16 * flexion - 9 * cede;
      const altura = [167, 175, 173, 171, 181, 158, 164, 157][h];
      g.translate(pivote * (1 - suelo) + 60 * suelo, (cadera + fondo) * (1 - suelo) + altura * suelo);
      g.rotate([1.57, 1.36, 1.41, 1.49, 1.49, 1.49, 1.43, 1.58][h] * suelo);
      const pierna = [0.82, 0.16, 0.3, 0.62, 0.5, 0.94, 0.5, 0.23][h];
      g.translate(-centro, -cadera);
      for (const lado of [-1, 1]) {
        g.fillStyle = tela;
        g.fillRect(centro + lado * 28 - 21, cadera - 19, 42, 32);
        pintar(
          g,
          lado < 0 ? 'izq' : 'der',
          lado < 0 ? rodilla - pierna * suelo : -0.33 * rodilla,
          lado * 4 * flexion,
          -4 * flexion,
          1,
          1 - 0.61 * flexion,
        );
      }
      g.translate(centro, cadera);
      g.rotate(inclina);
      g.translate(-centro, -cadera);
      pintar(g, 'capa', -0.25 * flexion + 0.55 * suelo);
      pintar(g, 'cinta', -0.28 * flexion);
      pintar(g, 'cola', -0.21 * flexion);
      if (h === 3) {
        g.fillStyle = '#722519';
        g.fillRect(92, 168, 77, 36);
      }
      pintar(g, 'cuerpo');
      if (golpe >= 2) {
        const ojos = [
          [145, 100, 30],
          [116, 96, 27],
          [122, 91, 24],
          [151, 110, 31],
          [120, 88, 26],
          [100, 71, 34],
          [106, 90, 24],
          [132, 108, 18],
        ][h];
        for (const u of [ojos[0], ojos[0] + ojos[2]]) {
          g.fillStyle = '#ffbc8a';
          g.fillRect(u - 6, ojos[1] - 7, 12, 14);
          g.fillStyle = '#481d35';
          g.fillRect(u - 7, ojos[1], 14, 3);
        }
      }
      const reposo = [-0.87, -0.96, -1.47, -0.66, -0.85, -0.72, -1.38, -0.16][h];
      pintar(g, 'mano', -0.48 * flexion + 0.32 * cede + reposo * suelo, 20 * suelo, 6 * flexion);
      const ang =
        (brazo * alcance - inclina * (h === 7 ? 1 : 0.45)) * (1 - suelo) +
        [-1, -0.5, -0.51, -0.98, -0.9, -0.45, -0.1, -0.19][h] * suelo;
      g.fillStyle = tela;
      g.fillRect(x - 14, y - 9, 25, 21);
      // El bastón resbala de la mano, la botella y el arco se inclinan hacia la tierra.
      const cae = [0, -12, 0, 67, -18, -4, -16, -30][h] * suelo;
      const suelta = h === 4 ? [0, 0, 0, 0.13, 0.44, 0.81, 0.96, 1, 1][golpe] : 0;
      pintar(g, 'arma', ang - 3.08 * suelta, cae - 6 * flexion + 14 * suelta, 5 * flexion - 7 * cede);
      if (h === 4) {
        // Al ceder los dedos el frasco cae y rueda más allá de la cabeza.
        const rueda = [0, 0, 0.12, 0.34, 0.56, 0.74, 0.86, 0.95, 1][golpe];
        g.translate(x + cae - 6 * flexion, y + 5 * flexion - 7 * cede);
        g.rotate(ang);
        g.translate(-x, -y);
        pintar(g, 'frasco', 3.87 * rueda, 83 * rueda, -77 * rueda);
      }
      g.restore();
      return;
    }
    const fase = (k * PI) / 4,
      s = sin(fase),
      c = cos(fase);
    const andar = pista === 1,
      ataque = pista === 2,
      poder = pista === 3,
      evade = pista === 4,
      dolor = pista === 5;
    const empuje = fuerza[k],
      a = ataque ? empuje : 0,
      p = poder ? empuje : 0,
      d = evade ? empuje : 0,
      r = dolor ? empuje : 0;
    const paso = andar ? s : 0,
      salto = andar ? Math.abs(c) * 7 : 0;
    const pasoLargo = [0.52, 0.43, 0.58, 0.54, 0.22, 0.49, 0.19, 0.62][h];
    const azul = acentos[h],
      tela = ropa[h];
    const linea = (x, y, X, Y, w, col) => {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(X, Y);
      g.strokeStyle = col;
      g.lineWidth = w;
      g.stroke();
    };
    const brillo = (x, y, w) => {
      g.fillStyle = azul;
      g.fillRect(x - w, y - 2, w * 2, 5);
      g.fillRect(x - 2, y - w, 5, w * 2);
      g.fillStyle = '#ffffdc';
      g.fillRect(x - 3, y - 3, 7, 7);
    };
    g.save();
    g.translate(128 + 7 * a - 12 * r, 128 - salto + 9 * r - 7 * p);
    if (evade && h === 7) g.rotate((k * PI) / 4);
    if (evade && h === 2) g.scale([1, 0.7, -0.51, -1, -1, -0.52, 0.7, 1][k], 1);
    g.rotate(
      (andar ? 0.11 : 0) + 0.08 * a - 0.18 * r + [0.45, -0.2, 0.17, 0.29, 0.26, 0.39, -0.24, 0][h] * d,
    );
    g.translate(-128, -128);
    pintar(g, 'capa', 0.16 * paso + 0.38 * d + 0.12 * s);
    pintar(g, 'cola', 0.16 * s + 0.38 * d + 0.2 * a);
    pintar(g, 'cinta', 0.13 * s + 0.24 * a + 0.27 * d);
    const aire = h === 3 ? d : 0;
    if (falda) {
      g.fillStyle = h === 4 ? '#172040' : '#f5d6aa';
      g.beginPath();
      g.moveTo(centro - 25, cadera - 15);
      g.lineTo(centro + 29, cadera - 16);
      g.lineTo(centro + 32, 235 - d * 15);
      g.lineTo(centro - 37, 235 - d * 15);
      g.fill();
      linea(centro, cadera, centro - 13 + paso * 8, 234 - d * 15, 7, h === 4 ? '#29376b' : '#fff8d0');
    }
    if (h === 3) {
      g.fillStyle = '#713215';
      g.fillRect(92, 169, 73, 33);
      linea(123, 194, 79 + paso * 16, 222 - 12 * d, 22, '#571e1c');
      linea(121, 188, 79 + paso * 16, 218 - 12 * d, 10, '#fbad31');
    }
    for (const lado of [1, -1]) {
      const movimiento = lado * paso;
      const angulo =
        pasoLargo * movimiento +
        (falda ? 0.08 * lado * s : 0) +
        d * (falda ? 0.16 : lado === 1 ? -0.18 : 0.56) +
        lado * 0.24 * aire;
      const alza = (andar ? Math.max(0, c * lado) * 18 : 0) + d * 11 + aire * 9;
      const dx = -(falda ? 3 : 10) * movimiento;
      const cx = centro + lado * 31;
      g.fillStyle = tela;
      g.fillRect(cx - 17, cadera - 12, 34, 24);
      pintar(g, lado === 1 ? 'der' : 'izq', angulo, dx, -alza, 1, falda ? 1 + 0.06 * lado * s : 1);
    }
    const respiro = andar ? 0 : s * 3;
    g.translate(0, respiro);
    pintar(g, 'cuerpo');
    const golpe = ataque ? arcos[h][k] : 0;
    const postura = [-0.95, -0.54, -0.66, 0.65, -0.72, -0.33, -0.2, -0.62][h];
    const defensa = [0.27, 0.5, -0.51, 0.27, -0.11, 0.9, 0.56, 0.31][h];
    const ang = golpe + postura * p + defensa * d - 0.14 * r + (andar ? 0.16 * paso : 0.056 * s);
    const dx =
      (h === 0 ? 23 : h === 7 ? 7 : 10) * a + (h === 0 || h === 1 || h === 4 ? 25 : 6) * p + 3 * paso;
    const dy = (h === 5 ? -11 : -7) * p + 4 * d - 2 * c;
    // Antebrazo y manga conectan la mano a la hombrera durante la estocada.
    linea(x - 7, y, x + dx + 7, y + dy, 22, tela);
    const libre = h === 7 ? [-5, -14, -21, 8, 14, 8, 4, 0][k] * Number(ataque) : 0;
    pintar(g, 'mano', -0.3 * paso - 0.62 * p + 0.24 * a + 0.42 * d + 0.045 * c, libre, -5 * p);
    pintar(g, 'arma', ang, dx, dy);
    const [u, v] = [
      [208, 131],
      [203, 101],
      [239, 66],
      [227, 113],
      [193, 114],
      [222, 23],
      [208, 64],
      [236, 124],
    ][h];
    g.save();
    g.translate(x + dx, y + dy);
    g.rotate(ang);
    g.translate(-x, -y);
    if (h === 7 && ataque) {
      linea(194, 23, 120 + libre, 136, 2, '#fff0be');
      linea(120 + libre, 136, 196, 221, 2, '#fff0be');
      if (k < 4) linea(120 + libre, 136, 242 + libre, 124, 4, azul);
    }
    if (h === 0 || h === 1 || h === 4 || h === 6) {
      for (let i = 0; i < 3; i++) {
        const b = fase + i * 2.094;
        brillo(u + cos(b) * (22 + p * 14), v + sin(b) * (h === 1 ? 11 : 21), 5 + 3 * a + 6 * p);
      }
    }
    if (a || p) brillo(u, v, 9 + 14 * (a + p));
    g.restore();
    if (poder || evade)
      for (let i = 0; i < 5; i++) {
        const b = k * 0.75 + i * 1.257;
        brillo(128 + cos(b) * (90 + 34 * empuje), 140 + sin(b) * (27 + 60 * p), 4 + 4 * empuje);
      }
    g.restore();
  };
}
