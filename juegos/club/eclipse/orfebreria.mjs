// Las piezas del arca, los engastes y las alas se trazan directamente
// sobre la pantalla del cine. Solo la ilustración central es un sprite.
const oro = ['#fffbd1', '#ffc34d', '#b65c25', '#ffcf56', '#fff3a6', '#bc601e', '#64302b'];
const tinta = '#170d26';
const vuelta = Math.PI * 2;
function esmalte(g, y, h, colores = oro) {
  const grad = g.createLinearGradient(0, y, 0, y + h);
  colores.forEach((c, i) => grad.addColorStop(i / (colores.length - 1), c));
  return grad;
}
function trazo(g, d, color, linea, peso = 0.6) {
  const p = new Path2D(d);
  if (color) {
    g.fillStyle = color;
    g.fill(p);
  }
  if (linea) {
    g.strokeStyle = linea;
    g.lineWidth = peso;
    g.stroke(p);
  }
}
function circulo(g, x, y, r, relleno, borde, peso = 0.4) {
  g.beginPath();
  g.arc(x, y, r, 0, vuelta);
  if (relleno) {
    g.fillStyle = relleno;
    g.fill();
  }
  if (borde) {
    g.strokeStyle = borde;
    g.lineWidth = peso;
    g.stroke();
  }
}
export function luz(g, x, y, r, color) {
  const sol = g.createRadialGradient(x, y, 0, x, y, r);
  sol.addColorStop(0, color);
  sol.addColorStop(1, color.slice(0, 7) + '00');
  g.fillStyle = sol;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function brillo(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  luz(g, 0, 0, 1.4, '#ffb52eaa');
  trazo(g, 'M0 -1.4L.14 -.17 1 0 .14 .15 0 1.4 -.14 .15 -1 0 -.14 -.17Z', '#fffad4');
  g.restore();
}
function gema(g, x, y, r, violeta) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  const [claro, medio, oscuro, sombra] = violeta
    ? ['#ffb1ff', '#d357ff', '#7220cd', '#280957']
    : ['#baffff', '#36edff', '#0680c8', '#162a70'];
  trazo(g, 'M0 -1L.66 -.37V.36L0 1 -.66 .36V-.37Z', oscuro, '#301531', 0.16);
  trazo(g, 'M0 -1L.66 -.37 .38 -.19 -.38 -.19 -.66 -.37Z', claro);
  trazo(g, 'M0 -1L.38 -.19H-.38Z', medio);
  trazo(g, 'M-.66 -.37L-.38 -.19V.2L0 1 -.66 .36Z', sombra);
  trazo(g, 'M.66 -.37L.38 -.19V.2L0 1 .66 .36Z', medio);
  trazo(
    g,
    'M-.38 -.19L0 -.52 .38 -.19V.2L0 .53 -.38 .2Z',
    esmalte(g, -0.5, 1, [claro, medio, oscuro]),
    claro,
    0.03,
  );
  trazo(g, 'M-.38 .2L0 .53 .38 .2 0 1Z', claro);
  trazo(g, 'M0 -.98L-.59 -.37 -.34 -.26Z', '#fffcea');
  trazo(g, 'M-.61 -.27L-.46 -.2V.25L-.61 .31Z', medio);
  g.restore();
}
export function firmamento(g, alto, y, t, intensidad) {
  const cielo = g.createRadialGradient(180, y, 7, 180, y, 194);
  for (const [i, c] of [
    [0, '#652855'],
    [0.4, '#2e1544'],
    [0.77, '#110f30'],
    [1, '#08091d'],
  ])
    cielo.addColorStop(i, c);
  g.fillStyle = cielo;
  g.fillRect(0, 0, 360, alto);
  g.save();
  g.translate(180, y);
  g.globalAlpha = intensidad;
  luz(g, 0, 0, 163, '#ff8225da');
  g.rotate(t * 0.061);
  g.beginPath();
  for (let i = 0; i < 72; i++) {
    g.rotate(vuelta / 72);
    const largo = 94 + ((i * 83) % 204);
    g.moveTo(0, 0);
    g.lineTo(largo, 0);
    g.lineTo(largo, largo * (i % 3 ? 0.011 : 0.04));
  }
  g.fillStyle = '#ffcf6926';
  g.fill();
  g.restore();
  for (let i = 1; i <= 170; i++) {
    const x = (i * 139.47 + 3 * Math.sin(i + t)) % 360;
    const v = (i * i * 1.731 + alto * 3 - t * (7 + (i % 27))) % alto;
    const r = 0.14 + 0.36 * (1 + Math.sin(i * 3 + t * 4));
    if (i % 13 === 0) brillo(g, x, v, r * 3.7);
    else {
      g.fillStyle = i % 3 ? '#ffdf93b0' : '#f9caffad';
      g.fillRect(x, v, r, r * (1 + (i % 3)));
    }
  }
  // Cantoneras de la bóveda.
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      g.save();
      g.translate(a < 0 ? 360 : 0, b < 0 ? alto : 0);
      g.scale(a, b);
      trazo(g, 'M4 72V18L18 4H108M8 40V8H40M12 30V21L21 12H30', null, '#edb7658a', 0.35);
      trazo(g, 'M7 7L15 10 10 15Z M18 18L33 14 24 20 14 33Z', '#f5bf64');
      g.restore();
    }
}
function perno(g, x, y, r) {
  circulo(g, x, y, r, esmalte(g, y - r, r * 2), '#572023', 0.38);
  circulo(g, x - r * 0.27, y - r * 0.38, r * 0.32, '#ffffcd');
}
function placa(g, x, y, w, h, relleno, corte = 1.2, borde = tinta) {
  g.save();
  g.translate(x, y);
  const d = corte;
  const contorno = `M${d} 0H${w - d}l${d} ${d}V${h - d}l-${d} ${d}H${d}L0 ${h - d}V${d}Z`;
  trazo(g, contorno, relleno, borde, 0.68);
  g.restore();
}
function madera(g, y, h, morado) {
  const paleta = morado
    ? ['#d576fc', '#903ccb', '#561b97', '#2a1046']
    : ['#ff7550', '#df2728', '#a30824', '#4d1029'];
  for (let i = 0; i < 3; i++) {
    const v = y + (h * i) / 3;
    placa(g, -43, v, 86, h / 3, esmalte(g, 0, h / 3, paleta), 0.65, '#3c1020');
    for (let k = 0; k < 13; k++) {
      const x = -40 + ((k * 71 + i * 17) % 68);
      g.fillStyle = k % 2 ? '#fffab42c' : '#2d0c2552';
      g.fillRect(x, v + 1 + ((k * 0.773) % 1) * (h / 3 - 2), 3 + k * 0.72, 0.24);
    }
  }
}
function franja(g, y, ancho) {
  placa(g, -ancho / 2, y, ancho, 5, esmalte(g, 0, 5));
  for (const x of [-39, -20, 20, 39]) perno(g, x, y + 2.5, 1.12);
}
function broche(g, morado) {
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    trazo(
      g,
      'M4 -4Q12 -3 16 -10Q19 -14 23 -11C27 -7 19 -4 20 -9Q18 -9 17 -3Q22 -4 27 -6Q22 1 15 1L19 5Q14 6 10 4L13 10Q6 8 4 4Z',
      esmalte(g, -12, 22),
      tinta,
      0.9,
    );
    trazo(g, 'M7 1Q14 1 17 -6M10 -2Q15 -5 17 -9M12 2L15 4', null, '#fff48e', 0.7);
    g.restore();
  }
  trazo(g, 'M0 -17L11 -5V5L0 17 -11 5V-5Z', esmalte(g, -17, 34), tinta, 1);
  trazo(g, 'M0 -14L9 -4V4L0 14 -9 4V-4Z', '#562333', '#fff3a3', 0.6);
  gema(g, 0, 0, 11.4, morado);
  brillo(g, -4, -6.4, 3.1);
}
export function arca(g, t, salto, tapa, morado) {
  const abierto = tapa > 0.5;
  g.save();
  g.translate(180 + (t > 0.28 && t < 0.46 ? 1.4 * Math.sin(105 * t) : 0), 97 - 105 * (1 - salto) + 20 * tapa);
  g.scale(1.28 - 0.56 * tapa, 1.28 - 0.56 * tapa);
  // Tapa con eje en la bisagra trasera y cara interior de terciopelo.
  g.save();
  g.translate(0, -10 * tapa);
  g.scale(1, Math.max(0.025, Math.abs(Math.cos(tapa * Math.PI))));
  trazo(g, 'M-45 1V-16Q-45 -31 -33 -31H33Q45 -31 45 -16V1Z', esmalte(g, -31, 32), tinta, 1.6);
  g.save();
  trazo(g, 'M-42 0V-15Q-42 -28 -32 -28H32Q42 -28 42 -15V0Z', '#401535');
  g.clip(new Path2D('M-42 0V-15Q-42 -28 -32 -28H32Q42 -28 42 -15V0Z'));
  if (abierto) {
    trazo(
      g,
      'M-36 -2V-18L-30 -24H30L36 -18V-2Z',
      esmalte(g, -25, 25, ['#180d2c', '#7b153a', '#ffd554']),
      '#ffc765',
    );
    for (let k = -3; k <= 3; k++) brillo(g, k * 9, -13, 2.3);
  } else {
    madera(g, -28, 28, morado);
    g.fillStyle = esmalte(g, -28, 26, ['#2d0b3277', '#ffb75033', '#ffc17066', '#280f3022', '#22082455']);
    g.fillRect(-43, -28, 86, 28);
    for (const x of [-32, 0, 32]) {
      placa(g, x - 4, -30, 8, 33, esmalte(g, 0, 33));
      for (const dy of [-25, -13, -5]) perno(g, x, dy, 1.5);
    }
  }
  g.restore();
  franja(g, -4, 92);
  g.restore();
  if (tapa) {
    g.save();
    g.scale(1, tapa);
    trazo(g, 'M-44 -12H44L46 1H-46Z', '#fff197', '#cf772f');
    for (let i = 0; i < 34; i++) perno(g, ((i * 37) % 78) - 39, -3 - ((i * 19) % 11), 3.4);
    luz(g, 0, -9, 39, '#fff7b5');
    g.restore();
  }
  placa(g, -45, 0, 90, 31, esmalte(g, 0, 31), 2);
  madera(g, 1, 26, morado);
  for (const x of [-32, 0, 32]) {
    placa(g, x - 4, 0, 8, 30, esmalte(g, 0, 30));
    perno(g, x, 9, 1.5);
    perno(g, x, 20, 1.5);
  }
  for (const lado of [-1, 1]) {
    g.save();
    g.scale(lado, 1);
    trazo(g, 'M46 14V32H27V27L40 14Z', esmalte(g, 14, 18), tinta, 0.8);
    perno(g, 40, 26, 2);
    trazo(g, 'M15 22L18 17 21 22 18 26Z', '#ed9837', '#5e202f');
    g.restore();
  }
  franja(g, -2, 94);
  if (tapa < 0.94) {
    g.save();
    g.translate(0, 1 - 64 * tapa);
    g.rotate(tapa * 2.5);
    g.scale(1 - tapa, 1 - tapa);
    broche(g, morado);
    g.restore();
  }
  brillo(g, -30, 1, 2 + 1.4 * Math.cos(t * 12));
  brillo(g, 39, 23, 1.7);
  g.restore();
}
export function marcoCarrete(g, color) {
  placa(g, -28, -27, 56, 54, esmalte(g, 0, 54), 6);
  placa(g, -26.6, -25.6, 53.2, 51.2, '#3f1a33', 5.5);
  placa(g, -25.4, -24.4, 50.8, 48.8, color, 5);
  placa(g, -24.7, -23.7, 49.4, 47.4, esmalte(g, 0, 47, ['#0b0c22', '#33204e', '#0f0c25']), 4.5);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      perno(g, 23 * a, 22 * b, 1.45);
      trazo(g, 'M' + a * 17 + ' ' + b * 23 + 'l' + a * 7 + ' ' + -b * 7 + 'v' + b * 3 + 'Z', color);
    }
  trazo(g, 'M-6 -26L0 -30 6 -26 0 -22Z M-6 26L0 30 6 26 0 22Z', color, tinta);
}

// El medallón se abre como un abanico de plumas de esmalte.
function ala(g, despliegue) {
  g.save();
  g.translate(23, 2);
  g.rotate(-0.48 * (1 - despliegue));
  for (let i = 0; i < 9; i++) {
    g.save();
    g.rotate(0.75 - i * 0.164 * despliegue);
    g.scale(0.42 + i * 0.077, 0.92);
    trazo(
      g,
      'M0 0Q27 -14 60 -4Q87 2 113 -11Q93 14 63 13Q42 22 0 5Z',
      esmalte(g, -10, 29, ['#fff794', '#f69f3c', '#672739', '#351730']),
      tinta,
      1,
    );
    trazo(
      g,
      'M8 1Q32 -10 61 -2Q88 3 106 -7Q86 12 62 11Q43 18 8 3Z',
      esmalte(g, -9, 24, ['#fffedc', '#fff4cb', '#ffd084', '#df7639', '#7f2b48']),
    );
    trazo(g, 'M8 2C38 -6 68 15 105 -6Q77 11 52 6L26 3Z', '#fffde2');
    trazo(g, 'M53 6L66 3 58 6 80 6 65 8Z M32 4L53 8 47 10Z', '#b45034');
    trazo(
      g,
      'M5 0Q25 -10 53 2Q22 16 5 0Z',
      esmalte(g, -4, 11, ['#4c1b49', '#c55632', '#843335']),
      '#ffeb86',
      0.55,
    );
    trazo(g, 'M17 2L35 -.3 46 2 35 4Z', '#ffbf44');
    g.restore();
  }
  trazo(
    g,
    'M0 14Q14 -8 34 -18Q49 -23 60 -36Q61 -18 39 -10Q56 -13 62 -19Q55 -2 34 -3Q43 6 52 2Q37 16 26 8L19 17Z',
    esmalte(g, -32, 51),
    tinta,
    1,
  );
  trazo(g, 'M7 8Q26 -14 49 -21Q36 -11 24 -4Q42 2 45 -6Q42 7 22 1L13 10Z', '#803033', '#fff2a8', 0.6);
  gema(g, 21, -1, 5, false);
  g.restore();
}
export function aureola(g, t, salida) {
  g.save();
  for (const d of [-1, 1]) {
    g.save();
    g.scale(d, 1);
    ala(g, salida);
    g.restore();
  }
  g.save();
  g.rotate(0.14 * t);
  for (const r of [55, 57, 67, 70]) circulo(g, 0, 0, r, null, '#ffe78b91', r === 55 ? 0.72 : 0.22);
  for (let i = 0; i < 60; i++) {
    g.rotate(vuelta / 60);
    if (i % 5 === 0) {
      trazo(g, 'M0 -73L4 -67 0 -57 -4 -67Z', '#63223a', '#ffc66b', 0.5);
      trazo(g, 'M0 -71L2 -67 0 -62 -2 -67Z', '#fff5b7');
    } else {
      g.fillStyle = '#ffdf8e';
      g.fillRect(-0.21, -67, 0.42, i % 2 ? 2 : 4.6);
    }
  }
  g.restore();
  g.restore();
}
export function medallon(g, t, r) {
  g.save();
  g.scale(r / 40, r / 40);
  circulo(g, 0, 1, 42, '#32132b', tinta, 1);
  circulo(g, 0, 0, 41.7, esmalte(g, -42, 84), '#fff4b2', 0.5);
  circulo(g, 0, 0, 39, '#56233a', '#5d2030');
  circulo(g, 0, 0, 36, esmalte(g, -36, 72, ['#100a1f', '#22132f', '#381246']), '#ffc968', 0.8);
  luz(g, 0, 0, 35, '#99345387');
  // Rosa de los vientos grabada en el esmalte.
  g.save();
  g.rotate(t * 0.08);
  for (let k = 0; k < 16; k++) {
    g.rotate(vuelta / 16);
    trazo(g, 'M0 -34L2.4 -28 0 -14 -2.4 -28Z', k % 2 ? '#e4975a21' : '#f7aa5a45');
    trazo(g, 'M0 -34V-14L-2.4 -28Z', '#1209247a');
    circulo(g, 0, -31, 0.56, '#ffdb7cb3');
  }
  circulo(g, 0, 0, 28, null, '#ffcc7254', 0.25);
  circulo(g, 0, 0, 29.4, null, '#ffcc7254', 0.22);
  g.restore();
  g.save();
  g.rotate(-t * 0.23);
  for (let i = 0; i < 48; i++) {
    g.rotate(vuelta / 48);
    trazo(g, 'M0 39L1.9 37.5 0 36 -1.9 37.5Z', i % 2 ? '#fb9f44' : '#ffdc83');
  }
  g.restore();
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    trazo(g, 'M0 -52L4 -44 11 -41 4 -38 0 -32 -4 -38 -11 -41 -4 -44Z', esmalte(g, -51, 20), tinta, 0.55);
    gema(g, 0, -42, 5, false);
  }
  g.restore();
}
export function inscripcion(g, y, titulo, nombre, ancho = 320) {
  g.save();
  g.translate(180, y);
  const banda = g.createLinearGradient(-180, 0, 180, 0);
  for (const [f, c] of [
    [0, '#09082100'],
    [0.23, '#100c25ed'],
    [0.5, '#21102aff'],
    [0.77, '#100c25ed'],
    [1, '#09082100'],
  ])
    banda.addColorStop(f, c);
  g.fillStyle = banda;
  g.fillRect(-180, -12, 360, 55);
  g.textAlign = 'center';
  g.font = '10px Negra';
  const corte = Math.min(112, g.measureText(titulo).width / 2 + 10);
  for (const d of [-1, 1]) {
    g.save();
    g.scale(d, 1);
    trazo(g, 'M' + corte + ' 0L150 0 104 .6Z', '#db8043');
    trazo(g, 'M' + corte + ' 0l6 -2 6 2 -6 2Z', '#ffcf69');
    brillo(g, corte, 0, 3);
    g.restore();
  }
  g.fillStyle = '#ffcb70';
  g.fillText(titulo, 0, 4, 206);
  g.font = '18px Negra';
  g.fillStyle = '#77302e';
  g.fillText(nombre, 0, 28.4, ancho);
  g.fillStyle = esmalte(g, 11, 16, ['#fffbe2', '#fffde9', '#ffe29a', '#ffb550']);
  g.fillText(nombre, 0, 27, ancho);
  g.restore();
}
