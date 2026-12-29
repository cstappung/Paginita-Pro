// Las firmas se dibujan debajo de los avisos de daño y los proyectiles enemigos.
const tau = Math.PI * 2,
  { sin, cos } = Math,
  blanco = '#fffbdc';
const reducir = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export function firma(g, h, x, y, u, color) {
  g.save();
  g.translate(x, y);
  const leve = reducir?.matches;
  const radio = 24 + 115 * (1 - (1 - u) ** 2);
  const pulso = u * tau;
  g.globalAlpha = (leve ? 0.38 : 0.92) * Math.min(1, (1 - u) * 3);
  const linea = (ancho = 2, tinta = color) => {
    g.lineWidth = ancho;
    g.strokeStyle = tinta;
    g.stroke();
  };
  const brillo = (ancho = 3) => {
    linea(ancho + 5, color + '35');
    linea(ancho, color);
    linea(1, blanco);
  };
  function chispa(a, r, d = 3) {
    const x = Math.round(cos(a) * r),
      y = Math.round(sin(a) * r);
    g.fillStyle = color;
    g.fillRect(x - d, y - 1, 2 * d + 1, 2);
    g.fillRect(x - 1, y - d, 2, d * 2 + 1);
    g.fillStyle = blanco;
    g.fillRect(x - 1, y - 1, 2, 2);
  }
  if (!leve)
    for (let i = 0; i < 36; i++)
      chispa(i * 2.4 + u * 0.21, radio * (0.6 + 0.42 * sin(i * 6.75) ** 2), i % 4 ? 1 : 4);
  if (h === 0) {
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate((i * tau) / 3 - Math.PI / 2);
      g.beginPath();
      g.moveTo(10, 0);
      for (let k = 1; k <= 18; k++) {
        const r = 10 + ((radio - 10) * k) / 18;
        const v = sin(k * 51 + Math.floor(u * 9) * 2) * 8;
        g.lineTo(r, v);
        if (k % 5 === 0) {
          g.lineTo(r + 8, v * 2);
          g.lineTo(r + 17, v * 3);
          g.moveTo(r, v);
        }
      }
      brillo();
      chispa(0, 62, 7);
      g.restore();
    }
  } else if (h === 1 || h === 4) {
    for (let k = 0; k < 3; k++) {
      const ang = h === 4 ? k * 1.047 + u : sin(u * 4) * 0.3;
      const a = radio * (h === 4 ? 0.84 : 0.52 + k * 0.22),
        b = a * (h === 4 ? 0.37 : 0.25 + 0.095 * k);
      g.beginPath();
      g.ellipse(0, 0, a, b, ang, 0, tau);
      brillo(2);
      g.save();
      g.rotate(ang);
      const f = pulso * (1 + k * 0.2) + k * 2.094;
      g.translate(a * cos(f), b * sin(f));
      chispa(0, 0, 6);
      g.restore();
    }
    if (h === 4)
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.arc(0, 0, radio * 0.33, (k * tau) / 3 + u, (k * tau) / 3 + u + 1.04);
        linea(10);
        linea(2, blanco);
      }
    else {
      g.beginPath();
      g.arc(0, 0, radio * 0.37, 0, tau);
      brillo(5);
    }
  } else if (h === 2) {
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      for (let i = -140; i <= 140; i += 4) g.lineTo(i, 19 * sin(i * 0.034 + pulso) + k * 5 - 36 * u);
      linea(1, k ? color : blanco);
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 32 + 12 * u,
        y = 19 * sin(x * 0.034 + pulso) + (i % 3) * 5 - 36 * u;
      g.fillStyle = blanco;
      g.fillRect(x - 3, y, 7, 5);
      g.fillRect(x + 2, y - 12, 2, 14);
      g.fillRect(x + 2, y - 12, 6, 4);
    }
  } else if (h === 5) {
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2);
      g.beginPath();
      g.moveTo(0, 12);
      g.lineTo(6, radio * 0.72);
      g.lineTo(0, radio * 1.3);
      g.lineTo(-6, radio * 0.72);
      g.closePath();
      brillo(3);
      chispa(Math.PI / 2, radio * 0.72, 9);
    }
  } else {
    const n = h === 3 ? 3 : 8;
    for (let k = 0; k < n; k++) {
      g.save();
      g.rotate((k * tau) / n + (h === 3 ? pulso : u * 0.5));
      g.beginPath();
      if (h === 6) {
        for (let i = 0; i < 24; i++) g.lineTo(((i + 3) * radio) / 25, sin(i * 0.35 - pulso) * i * 0.62);
        brillo(4);
        chispa(0, radio, 4);
      } else {
        const r = h === 3 ? 65 : radio;
        const a = h === 3 ? 1.48 : 0.66;
        g.arc(0, 0, r, 0, a);
        g.quadraticCurveTo(r * cos(a * 0.5) * 0.75, r * sin(a * 0.5) * 0.75, r, 0);
        g.fillStyle = color + 'b0';
        g.fill();
        brillo(2);
        if (h === 3) {
          g.beginPath();
          g.moveTo(19, 0);
          g.lineTo(104, 0);
          brillo(5);
        }
      }
      g.restore();
    }
  }
  g.restore();
}
