import { icono } from './iconos.mjs';
import { radio, nodos } from './regiones.mjs';

// Siluetas de los doce santuarios, incluidas las incrustaciones del suelo.
const glifos = [
  '.....#...../...#.#.#.../....#+#..../.#.##+##.#./..##+++##../##+++++++##/..##+++##../.#.##+##.#./....#+#..../...#.#.#.../.....#.....',
  '...##+##.../.##+##+###./#+####+####/##+#|###++#/.###|#|###./...|.||..../....||...../....||...../...||||..../..||..||...',
  '.....|...../....+|#..../...++|##.../..+++|###../.++++|####./.....|...../|#########|/.||+++++||./..|||||||../##..###..##',
  '#.#..#..#.#/###.###.###/.|...|...|./.|###|###|./.|.++|++.|./.|###|###|./.|##...##|./.|#|...|#|./|||.....|||',
  '.....+...../....++#..../.+..++#.+../.+#.++#.+#./.+#.++#.+#./.#+#++#+#../..+#+###.../...+####.../....###....',
  '.....+...../....+##..../.+..+##..+./.++.+##.##./.++#+#####./..++#####../++#######++/.++#####++./...#####...',
  '...##+++.../..###++..../...##+...##/....#...###/###..+..###/###...#..../##...+##.../....++###../...+++##...',
  '.#......##./.##....##../..######.../.########../.#++##++#../..#|##|#.../..######.../..#+##+#.../...####..../...|..|....',
  '.....+...../....+##..../#...+##...#/+#.++###.##/++#########/###+###+###/.###+####../.|||||||||./.+++++++++.',
  '....###..../...++###.../...##+##.../..|..##..../.|........./..+++++++++/##########./.||||||||../....###..../...++###.../..|||||||..',
  '+....#....+/+#..+++..#+/++#..##.##+/##+#.####+#/.##+###+##./..#######../....#+#..../...##+##.../..##.+.##../.##..#..##.',
  '.....++++#./....++++#../...+++##.../..+++##..../.++++#####./.####++##../....++##.../...++##..../..++#....../..+#.......',
].map((s) => s.split('/'));

function sello(g, z, x, y, tam) {
  const dibujo = glifos[z.id];
  for (let k = 0; k < 2; k++)
    dibujo.forEach((fila, b) => {
      for (let a = 0; a < fila.length; a++) {
        const c = fila[a];
        if (c === '.') continue;
        g.fillStyle = !k ? '#100e25' : c === '+' ? '#fff6cf' : c === '|' ? '#9d684f' : z.luz;
        const r = k ? 0 : 1;
        g.fillRect(x + (a - 5) * tam - r, y + (b - 5) * tam - r, tam + 2 * r, tam + 2 * r);
      }
    });
}
export function altar(g, z, t) {
  g.save();
  g.translate(z.x, z.y);
  const viva = !z.lista;
  const color = viva ? z.luz : '#9ba0b0';
  const aro = (r, tono, ancho = 1, a = 0, b = 6.284) => {
    g.beginPath();
    g.arc(0, 0, r, a, b);
    g.strokeStyle = tono;
    g.lineWidth = ancho;
    g.stroke();
  };
  aro(radio, color + '23', 10);
  aro(radio, color, 1.5);
  aro(radio - 5, '#1b152a');
  if (z.progreso) aro(radio - 5, color, 4, -1.571, (6.283 * z.progreso) / z.meta - 1.571);
  if (z.id === 6) aro(41, '#fcdf88', 2);
  const puntas = [8, 5, 4, 6, 6, 8, 4, 3, 7, 3, 8, 5][z.id];
  g.save();
  g.globalAlpha = 0.46;
  for (let i = 0; i < puntas; i++) {
    g.rotate((Math.PI * 2) / puntas);
    g.fillStyle = color;
    for (let k = -4; k <= 4; k++) g.fillRect(k * 2, radio - 12, 2, 8 - Math.abs(k) * 2);
    g.fillRect(-1, radio - 24, 2, 8);
    aro(37, color, 2, 0, 4.6 / puntas);
    g.beginPath();
    g.moveTo(-8, 26);
    g.lineTo(0, 39);
    g.lineTo(8, 26);
    g.stroke();
  }
  g.restore();
  g.globalAlpha = viva ? 0.87 : 0.38;
  g.fillStyle = '#140f29a1';
  g.fillRect(-16, -14, 34, 31);
  sello(g, z, 0, 0, 3);
  // Dos columnas de piedra flanquean la entrada del recinto.
  for (const lado of [-1, 1]) {
    const x = lado * 108;
    for (let k = 0; k < 3; k++) {
      g.fillStyle = '#1c1530';
      g.fillRect(x - 12 + k * 2, -6 - 5 * k, 24 - 4 * k, 6);
      g.fillStyle = z.piedra;
      g.fillRect(x - 10 + 2 * k, -6 - 5 * k, 20 - 4 * k, 2);
    }
    g.fillStyle = '#170f2d';
    g.fillRect(x - 6, -38, 12, 23);
    g.fillStyle = z.piedra;
    g.fillRect(x - 4, -37, 8, 20);
    g.fillStyle = color;
    g.fillRect(x - 3, -37, 2, 17);
    g.fillRect(x - 8, -40, 16, 3);
    const y = -52 + Math.round(Math.sin(t * 0.09) * 3);
    if (lado < 0) sello(g, z, x, y, 2);
    else g.drawImage(icono(z.mejora), x - 12, y - 12, 24, 24);
  }
  if (viva) {
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4 + t * 0.005;
      const f = (t + 29 * i) % 50;
      g.fillStyle = i % 4 ? color : '#fffbd1';
      g.fillRect(Math.round(122 * Math.cos(a)), Math.round(122 * Math.sin(a) - f * 0.36), 2, 2);
    }
    if ([0, 5, 9].includes(z.id))
      nodos(z).forEach((p, i) => {
        if (z.marcas & (1 << i)) return;
        g.save();
        g.translate(Math.round(p.x - z.x), Math.round(p.y - z.y));
        if (z.id === 0 && z.progreso !== i) g.globalAlpha = 0.23;
        aro(20, color + '44', 3);
        aro(18 + 2 * Math.sin(t * 0.1), color);
        sello(g, z, 0, 0, 2);
        g.restore();
      });
  }
  g.restore();
}
