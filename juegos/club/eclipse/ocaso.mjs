import { retratoHeroe } from './arte.mjs';
import { epilogos } from './cronicas.mjs';

export const duracionOcaso = 5.9;
const instantes = [
  0, 0.08, 0.22, 0.35, 0.51, 0.71, 1.03, 1.17, 1.32, 1.49, 1.66, 1.89, 2.05, 2.17, 2.29, 2.39, 2.46, 2.53,
  2.6, 2.67, 2.73, 2.81, 2.91, 3.03,
];
const fase = (t, inicio, largo) => Math.max(0, Math.min(1, (t - inicio) / largo));
const paletas = [
  ['#141127', '#582345', '#ca4a52', '#ffc473', '#672741', '#3d1a35'],
  ['#071622', '#1f3751', '#9a5060', '#ffca8f', '#512e49', '#23213b'],
  ['#1e0c21', '#711c30', '#ed542d', '#ffd473', '#89232f', '#46142b'],
];
function disco(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

// Un único plano fijo por escena y orientación. Las ventanas, el eclipse,
// el agua y la ceniza se animan encima, sin consultar el azar del combate.
function horizonte(m, alto, anchoPx, altoPx) {
  const c = document.createElement('canvas');
  c.width = anchoPx;
  c.height = altoPx;
  const g = c.getContext('2d');
  g.scale(anchoPx / 360, altoPx / alto);
  const [noche, nubes, rojo, sol, lejos, cerca] = paletas[m];
  const extra = Math.floor((alto - 202) / 2);
  const agua = 104 + extra,
    suelo = 143 + extra;
  const ySol = agua - 49 - Math.round(extra * 0.3),
    radio = 34 + Math.round(extra * 0.13);
  const cielo = g.createLinearGradient(0, ySol - radio * 2.4, 0, agua + 4);
  [noche, nubes, rojo, sol].forEach((color, i) => cielo.addColorStop([0, 0.58, 0.91, 1][i], color));
  g.fillStyle = cielo;
  g.fillRect(0, 0, 360, agua);
  const luz = g.createRadialGradient(245, ySol, radio * 0.8, 245, ySol, radio * 2.7);
  luz.addColorStop(0, sol);
  luz.addColorStop(0.28, rojo + 'cb');
  luz.addColorStop(1, rojo + '00');
  g.fillStyle = luz;
  g.fillRect(0, 0, 360, agua);
  for (let i = 0; i < 400; i++) {
    const x = (i * 193) % 360,
      y = (i * 337 + Math.floor(i / 7) * 11) % agua;
    g.fillStyle = i % 3 ? nubes + '33' : sol + '32';
    g.fillRect(x, y, 1 + ((i * 7) % 19), 1);
  }
  disco(g, 245, ySol, radio, sol);
  // Las sierras recortadas dan paso a un santuario, un bosque o agujas de basalto.
  const ventanas = [];
  for (let f = 0; f < 3; f++) {
    g.fillStyle = [lejos, cerca, '#180f24'][f];
    for (let x = 0; x < 360; x++) {
      const d = Math.abs(x - 225) / 160;
      const ladera = 4 + Math.sin(x * 0.048 + f * 4) * 6 + Math.cos(x * 0.22) * 1.9 + Math.sin(x * 1.62);
      const h = Math.round(Math.max(2, (d + 0.17) * (38 - f * 13) + ladera - f * 4));
      g.fillRect(x, agua - h, 1, h);
      if (f === 2 && (x < 138 || x > 296) && (x * 31) % 17 < 3) {
        const a = 5 + ((x * 13) % 14);
        for (let i = 0; i < a; i++) {
          const r = m === 2 ? Math.floor(i * 0.15) : Math.floor(((i % 5) + i) * 0.22);
          g.fillRect(x - r, agua - h - a + i, 1 + 2 * r, 1);
        }
      }
    }
  }
  for (const [x, y, n] of [
    [67, agua - 20, 3],
    [105, agua - 14, 1],
    [318, agua - 10, 2],
  ]) {
    g.fillStyle = '#150e21';
    g.fillRect(x - 8, y, 16, agua - y);
    for (let p = 0; p < n; p++) {
      const ancho = 17 - p * 3,
        base = y - p * 10;
      g.fillRect(x - ancho + 7, base - 10, 2 * ancho - 14, 11);
      for (let k = -ancho; k <= ancho; k++) {
        const u = Math.abs(k) / ancho;
        g.fillRect(x + k, base - 14 + Math.round(8 * u - 4 * u ** 5), 1, 3);
      }
      for (let k = -1; k <= 1; k++) ventanas.push([x - 1 + 3 * k, base - 6]);
    }
    g.fillRect(x - 1, y - 10 * n - 15, 2, 15);
  }
  const lago = g.createLinearGradient(0, agua, 0, suelo);
  lago.addColorStop(0, cerca);
  lago.addColorStop(1, '#0e0a19');
  g.fillStyle = lago;
  g.fillRect(0, agua, 360, 40);
  for (let i = 0; i < 240; i++) {
    g.fillStyle = i % 3 ? lejos + '70' : '#0b0a195f';
    g.fillRect((i * 107) % 360, agua + ((i * 17) % 40), 2 + ((i * 7) % 13), 1);
  }
  g.fillStyle = '#090812';
  g.fillRect(0, suelo, 360, alto);
  for (let x = 0; x < 360; x++) {
    const y = suelo - Math.floor(Math.max(0, Math.abs(x - 180) - 76) * 0.17 + 2 + Math.sin(0.55 * x));
    g.fillStyle = '#100b19';
    g.fillRect(x, y, 1, suelo + 4 - y);
    g.fillStyle = cerca;
    g.fillRect(x, y, 1, 2);
    if (Math.abs(x - 180) > 102 && x % 3 === 0) {
      g.fillStyle = '#0a0813';
      for (let i = 0; i < 6 + ((x * 17) % 20); i++) g.fillRect(x + Math.floor((i * i) / 68), y - i, 2, 2);
    }
  }
  return { c, ventanas, agua, suelo, radio, ySol, sol, rojo, noche };
}

export function crearOcaso(j, mundo, breve) {
  let vista;
  return (g, tiempo, alto) => {
    if (vista?.c.width !== g.canvas.width || vista.c.height !== g.canvas.height)
      vista = horizonte(j.m, alto, g.canvas.width, g.canvas.height);
    const { c, ventanas, agua, suelo, radio, ySol, sol, rojo, noche } = vista;
    const t = breve ? 4.2 : tiempo;
    const oculta = fase(t, 1.68, 1.58);
    g.save();
    g.drawImage(c, 0, 0, 360, alto);
    disco(g, 245 - Math.round((1 - oculta) * 17), ySol - 1, radio - 2, noche);
    g.fillStyle = '#120c23ab';
    for (let i = 0; i < 9; i++) {
      const x = Math.floor((i * 53 + t * 5) % 420) - 60;
      g.fillRect(x, ySol + ((i * 19) % 53) - 27, 16 + ((i * 7) % 43), 1 + (i % 3));
    }
    g.fillStyle = sol;
    for (const [i, [x, y]] of ventanas.entries())
      if (t < 2.15 + ((i * 7) % 18) * 0.095) g.fillRect(x, y, 2, 3);
    g.globalAlpha = 1 - 0.9 * oculta;
    for (let i = 0; i < 32; i++) {
      g.fillStyle = i % 3 ? rojo : sol;
      const w = 3 + ((i * 19) % 22);
      g.fillRect(245 + Math.round(9 * Math.sin(i * 27 + (breve ? 0 : t) * 4) - w / 2), agua + i, w, 1);
    }
    g.globalAlpha = 0.55 * fase(t, 2.46, 1.52);
    g.fillStyle = '#06081a';
    g.fillRect(0, 0, 360, alto);
    g.globalAlpha = 1;
    if (!breve) {
      for (let i = 0; i < 100; i++) {
        const y = Math.floor((i * 71 + t * (9 + (i % 19))) % alto);
        const x = Math.floor((i * 137 + t * (13 + (i % 23)) + Math.sin(t * 2 + i) * 4) % 360);
        g.fillStyle = i % 5 ? '#f7b99955' : '#fba06c9c';
        g.fillRect(x, y, i % 3 === 0 ? 2 : 1, 1);
      }
    }
    // Última tentativa, impacto contra la tierra y reposo.
    let k = 0;
    while (instantes[k + 1] <= t) k++;
    const golpe = breve ? 0 : fase(t, 2.73, 0.47);
    const lado = [1, 5, 6].includes(j.h) ? -1 : 1;
    const x = 180 + lado * (Math.round(7 * fase(t, 2.41, 0.33)) - 6);
    g.fillStyle = '#060511';
    g.fillRect(x - 60, suelo - 1, 120, 4);
    g.save();
    g.beginPath();
    g.rect(0, 0, 360, suelo + 2);
    g.clip();
    retratoHeroe(g, j.h, 6, k, x, suelo - 45, 128);
    g.restore();
    if (golpe > 0 && golpe < 1) {
      g.globalAlpha = 1 - golpe;
      g.fillStyle = '#bf7967';
      for (let i = 0; i < 36; i++)
        g.fillRect(
          Math.round(x + (i % 2 ? 1 : -1) * (14 + i * 2 * golpe)),
          suelo - Math.round((5 + (i % 11)) * Math.sin(golpe * Math.PI)),
          2,
          1,
        );
    }
    g.globalAlpha = 1;
    // Los dos últimos destellos del amuleto se apagan con el pulso.
    const latido = breve ? 0 : Math.max(0, 1 - Math.abs(t - 1.49) * 3, 1 - Math.abs(t - 2.04) * 5);
    if (latido > 0) {
      const brillo = g.createRadialGradient(x, suelo - 48, 1, x, suelo - 48, 41);
      brillo.addColorStop(0, '#fff1bc');
      brillo.addColorStop(1, '#fb674200');
      g.globalAlpha = latido * 0.68;
      g.fillStyle = brillo;
      g.fillRect(x - 42, suelo - 90, 84, 84);
    }
    if (t < 0.62) {
      const s = Math.max(360 / mundo.width, alto / mundo.height) * (1 + fase(t, 0, 0.62) * 0.72);
      g.globalAlpha = 1 - fase(t, 0.08, 0.54);
      g.drawImage(
        mundo,
        (360 - mundo.width * s) / 2,
        (alto - mundo.height * s) / 2,
        mundo.width * s,
        mundo.height * s,
      );
      g.fillStyle = '#6e0a27aa';
      g.fillRect(0, 0, 360, alto);
    }
    g.globalAlpha = 1;
    const nocheFinal = g.createRadialGradient(180, suelo - 33, 28, 180, suelo - 33, 213);
    nocheFinal.addColorStop(0, '#04031300');
    nocheFinal.addColorStop(1, '#030410fa');
    g.fillStyle = nocheFinal;
    g.fillRect(0, 0, 360, alto);
    g.globalAlpha = 0.54 * fase(t, 3.18, 1.75);
    g.fillStyle = '#080717';
    g.fillRect(0, 0, 360, alto);
    g.textAlign = 'center';
    const y = suelo + 24 + Math.round((alto - 202) * 0.09);
    for (const [i, frase] of epilogos[j.h].entries()) {
      g.globalAlpha = breve ? 1 : fase(t, 2.85 + i * 0.71, 0.49);
      g.font = i ? '13px Negra' : '12px Negra';
      g.fillStyle = i ? '#ffb097' : '#d9cfdf';
      g.fillText(frase, 180, y + i * 18, 338);
    }
    g.globalAlpha = breve ? 0 : fase(t, 5.33, 0.57);
    g.fillStyle = '#050410';
    g.fillRect(0, 0, 360, alto);
    g.restore();
  };
}
