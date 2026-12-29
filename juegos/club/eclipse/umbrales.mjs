import { portales, respiraderos } from './costas.mjs';
export function umbrales(g, j, w, h) {
  const { m, t } = j;
  if (m === 1) return;
  for (const p of m ? respiraderos : portales) {
    if (Math.abs(j.x - p.x) > w / 2 + 64 || Math.abs(j.y - p.y) > h / 2 + 78) continue;
    g.save();
    g.translate(p.x, p.y);
    const r = (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const aro = (rx, ry, color, b = 1, a = 0, d = 2 * Math.PI) => {
      g.strokeStyle = color;
      g.lineWidth = b;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, a, a + d);
      g.stroke();
    };
    if (!m) {
      const abierto = !(j.portalHasta > t);
      const c = abierto ? '#6dfff8' : '#8382a8';
      aro(37, 24, '#0a102f', 6);
      aro(37, 24, c, 1.5);
      for (let k = 0; k < 8; k++) aro(33, 20, c, 2, (k * Math.PI) / 4 + t * 0.026, 0.48);
      for (const s of [-1, 1]) {
        const x = s * 35;
        r(x - 7, -40, 14, 44, '#0e0d29');
        r(x - 4, -40, 8, 40, '#675487');
        r(x - 3, -37, 2, 32, c);
        for (const y of [-45, -38, -8]) {
          r(x - 10, y, 20, 6, '#190f31');
          r(x - 9, y + 1, 18, 2, '#ffbf68');
        }
        for (let b = 0; b < 8; b++) r(x - b, -52 + b, 2 * b + 1, 1, b % 2 ? '#e39750' : '#ffd284');
      }
      r(-51, -49, 102, 6, '#231735');
      r(-49, -49, 98, 2, '#ffcd85');
      for (let k = 0; k < 7; k++) {
        r(-46 - 2 * k, -50 - k, 92 + 4 * k, 2, k % 2 ? '#342453' : '#473b69');
        r(-48 - 2 * k, -51 - k, 2, 2, '#ffc675');
        r(46 + 2 * k, -51 - k, 2, 2, '#ffc675');
      }
      r(-60, -57, 120, 2, '#ffdb8e');
      const altura = Math.round(Math.sin(t * 0.09) * 2);
      for (let y = -10; y <= 10; y++) {
        const a = Math.round(Math.sqrt(100 - y * y));
        const b = Math.abs(y + 3) > 8 ? a : Math.max(-a, 4 - Math.round(Math.sqrt(64 - (y + 3) ** 2)));
        r(-a, y - 52 + altura, Math.max(1, a + b), 1, '#fff2a4');
      }
      if (abierto)
        for (let i = 0; i < 24; i++) {
          const f = (i * 17 + t) % 47;
          r(27 * Math.sin(i * 2.4 + t * 0.034), -f, 2, (f % 3) + 1, i % 3 ? c : '#ffffff');
        }
    } else {
      const inerte = j.losaHasta > t && t > j.losaHasta - 84;
      const luz = inerte ? '#a07179' : '#ffdb62';
      for (let k = 0; k < 8; k++) {
        g.rotate(Math.PI / 4);
        r(-10, -27, 20, 15, '#1d1524');
        r(-9, -26, 18, 10, '#68414d');
        r(-7, -25, 14, 2, luz);
      }
      g.fillStyle = '#24152b';
      g.beginPath();
      g.arc(0, 0, 17, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 5; i++) {
        const largo = inerte ? 2 : Math.round(7 + 6 * Math.sin(i * 6.9 + t * 0.12));
        r(-12 + i * 5, -largo, 4, largo + 9, inerte ? '#784050' : '#ff5a2b');
        r(-12 + i * 5, 4 - largo, 2, largo + 4, luz);
      }
      if (!inerte)
        for (let k = 0; k < 10; k++)
          r(14 * Math.sin(k * 3.4 + t * 0.05), -((k * 21 + t) % 39), 2, 3, k % 2 ? luz : '#ff7450');
    }
    g.restore();
  }
}
