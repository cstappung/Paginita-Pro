// Seis pistas de ocho celdas por héroe. Coordenadas en el retrato de 256.
// Cada mano conserva su objeto al cambiar el ángulo de la muñeca.
const reparto = [
  // hombro, contorno de arma y brazo, cadera, separación de las botas, puño libre
  [
    174,
    145,
    [167, 132, 184, 129, 206, 76, 256, 74, 256, 195, 170, 171, 162, 152],
    194,
    132,
    [93, 137, 60, 151, 72, 130, 96, 122, 115, 145, 130, 158, 119, 187, 80, 187, 58, 169],
  ],
  [
    166,
    147,
    [
      155, 137, 165, 130, 177, 124, 165, 113, 169, 99, 178, 81, 193, 62, 256, 62, 256, 183, 167, 183, 153,
      156,
    ],
    218,
    111,
    [75, 152, 22, 143, 66, 129, 90, 144, 103, 169, 97, 196, 53, 195, 22, 165],
  ],
  [
    170,
    132,
    [153, 117, 170, 113, 212, 44, 256, 44, 256, 160, 172, 156, 160, 144],
    207,
    116,
    [84, 133, 0, 132, 50, 127, 81, 114, 103, 129, 84, 156, 0, 193],
  ],
  [
    146,
    175,
    [
      0, 232, 60, 205, 75, 191, 93, 190, 178, 139, 191, 123, 202, 113, 256, 85, 256, 127, 212, 155, 197, 156,
      108, 213, 95, 224, 47, 256, 0, 256,
    ],
    218,
    150,
    [86, 165, 54, 155, 93, 148, 110, 171, 93, 193, 56, 190],
  ],
  [
    158,
    113,
    [146, 106, 160, 96, 171, 46, 256, 46, 256, 159, 155, 139, 140, 131],
    172,
    114,
    [88, 125, 44, 114, 86, 106, 104, 124, 114, 151, 107, 174, 69, 173, 50, 149],
  ],
  [
    137,
    112,
    [128, 101, 156, 80, 186, 0, 256, 0, 256, 151, 168, 130, 150, 126, 131, 120],
    198,
    104,
    [73, 121, 45, 119, 75, 106, 90, 123, 58, 165, 47, 180, 22, 177, 24, 151],
  ],
  [
    147,
    125,
    [
      132, 117, 157, 118, 170, 126, 187, 124, 166, 42, 256, 22, 256, 210, 182, 230, 159, 222, 181, 148, 141,
      144, 133, 137,
    ],
    184,
    109,
    [80, 137, 0, 145, 69, 128, 84, 124, 92, 143, 41, 180, 0, 179],
  ],
  [
    169,
    140,
    [
      166, 0, 256, 0, 256, 256, 187, 256, 195, 207, 205, 175, 187, 157, 158, 157, 156, 124, 204, 119, 210,
      114, 201, 75, 171, 31,
    ],
    211,
    113,
    [88, 139, 43, 136, 83, 117, 110, 124, 127, 134, 110, 150, 65, 166, 39, 159],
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
export function preparar(piezas, h, m) {
  const { cortar, pintar } = piezas;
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
  // El bastón tapa el pie y cruza la túnica en la ilustración de reposo.
  // Completar el traje bajo el arma antes de articular las dos piernas.
  if (h === 3)
    piezas.cubrir((g, base) => {
      const franja = (x, y, X, Y, ancho, color) => {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.lineWidth = ancho;
        g.strokeStyle = color;
        g.stroke();
      };
      g.lineCap = 'round';
      franja(86, 213, 168, 157, 32, '#351525');
      franja(86, 213, 162, 160, 24, '#812122');
      franja(94, 198, 155, 165, 6, '#ba3b1a');
      franja(91, 213, 149, 180, 4, '#ef9b17');
      g.globalCompositeOperation = 'destination-over';
      g.translate(248, 9);
      g.scale(-1, 1);
      const u = base.width / 256;
      g.drawImage(base, 163 * u, 168 * u, 60 * u, 80 * u, 163, 168, 60, 80);
    });
  const piel = piezas.articular();
  const unir = piel.cortar;
  unir('mano', bx, by, brazo);
  // La falda se abre en dos pliegues. Las botas se levantan por separado.
  const falda = h === 4 || h === 6;
  const borde = [222, 185, 189, 256, 256, 169, 256, 186][h];
  const inicio = [0, 37, 45, 0, 0, 0, 0, 42][h];
  unir('izq', centro - 32, cadera, [inicio, cadera + 6, centro, cadera - 5, centro, 256, inicio - 18, 256]);
  unir('der', centro + 34, cadera, [centro, cadera - 5, borde, cadera + 2, borde, 256, centro, 256]);
  if (h === 5) unir('capa', 157, 144, [139, 125, 256, 125, 256, 256, 169, 256, 170, 187]);
  if (h === 3) unir('cinta', 94, 100, [0, 0, 94, 0, 84, 55, 109, 112, 88, 117, 0, 137]);
  if (h === 7) unir('cola', 109, 55, [0, 0, 125, 0, 119, 36, 94, 51, 85, 74, 59, 82, 25, 118, 0, 150]);
  return (g, k, pista) => {
    if (pista === 6) {
      // El peso pasa de los talones a la rodilla. El segundo esfuerzo se
      // queda a medio camino y el hombro cede antes de que caiga el arma.
      const pose = 48 + k;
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
        piel.pintar(
          lado < 0 ? 'izq' : 'der',
          (lado < 0 ? rodilla - pierna * suelo : -0.33 * rodilla) - inclina * 0.6,
          lado * 4 * flexion,
          -4 * flexion,
          1,
          1 - 0.44 * flexion,
        );
      }
      g.translate(centro, cadera);
      g.rotate(inclina);
      g.translate(-centro, -cadera);
      piel.pintar('capa', -0.25 * flexion + 0.55 * suelo);
      piel.pintar('cinta', -0.28 * flexion);
      piel.pintar('cola', -0.21 * flexion);
      const reposo = [-0.87, -0.96, -1.47, -0.66, -0.85, -0.72, -1.38, -0.16][h];
      piel.pintar('mano', -0.48 * flexion + 0.32 * cede + reposo * suelo, 20 * suelo, 6 * flexion);
      piel.dibujar(g, pose);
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
      const ang =
        (brazo * alcance - inclina * (h === 7 ? 1 : 0.45)) * (1 - suelo) +
        [-1, -0.5, -0.51, -0.98, -0.9, -0.45, -0.1, -0.19][h] * suelo;
      g.fillStyle = tela;
      if (h !== 3) {
        g.beginPath();
        g.arc(x, y, 11, 0, 2 * PI);
        g.fill();
      }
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
    piel.pintar('capa', 0.16 * paso + 0.38 * d + 0.12 * s);
    piel.pintar('cola', 0.16 * s + 0.38 * d + 0.2 * a);
    piel.pintar('cinta', 0.13 * s + 0.24 * a + 0.27 * d);
    const aire = h === 3 ? d : 0;
    const libre = h === 7 ? [-5, -14, -21, 8, 14, 8, 4, 0][k] * Number(ataque) : 0;
    piel.pintar('mano', -0.3 * paso - 0.62 * p + 0.24 * a + 0.42 * d + 0.045 * c, libre, -5 * p);
    for (const lado of [1, -1]) {
      const movimiento = lado * paso;
      const angulo =
        0.63 * pasoLargo * movimiento +
        (falda ? 0.08 * lado * s : 0) +
        d * (falda ? 0.16 : lado === 1 ? -0.18 : 0.56) +
        lado * 0.24 * aire;
      const alza = (andar ? Math.max(0, c * lado) * 18 : 0) + d * 11 + aire * 9;
      const dx = -(falda ? 3 : 6) * movimiento;
      piel.pintar(lado === 1 ? 'der' : 'izq', angulo, dx, -alza, 1, falda ? 1 + 0.06 * lado * s : 1);
    }
    const respiro = andar ? 0 : s * 3;
    g.translate(0, respiro);
    piel.dibujar(g, pista * 8 + k);
    const golpe = ataque ? arcos[h][k] : 0;
    const postura = [-0.95, -0.54, -0.66, 0.65, -0.72, -0.33, -0.2, -0.62][h];
    const defensa = [0.27, 0.5, -0.51, 0.27, -0.11, 0.9, 0.56, 0.31][h];
    const ang = golpe + postura * p + defensa * d - 0.14 * r + (andar ? 0.16 * paso : 0.056 * s);
    const dx =
      (h === 0 ? 23 : h === 7 ? 7 : 10) * a + (h === 0 || h === 1 || h === 4 ? 25 : 6) * p + 3 * paso;
    const dy = (h === 5 ? -11 : -7) * p + 4 * d - 2 * c;
    // Antebrazo y manga conectan la mano a la hombrera durante la estocada.
    if (h !== 3) linea(x - 7, y, x + dx + 7, y + dy, 22, tela);
    if (h === 7 && !ataque) {
      // Los tramos libres de la cuerda siguen las puntas del arco.
      const coseno = cos(ang),
        seno = sin(ang);
      for (const [u, v, ax, ay] of [
        [186, 24, 140, 88],
        [198, 227, 147, 180],
      ]) {
        const px = x + dx + coseno * (u - x) - seno * (v - y);
        const py = y + dy + seno * (u - x) + coseno * (v - y);
        linea(ax, ay, px, py, 3, '#472035');
        linea(ax, ay, px, py, 1.5, '#ffd771');
      }
    }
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
