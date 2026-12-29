import { portales, respiraderos } from './costas.mjs';
import { muestra, extension, baldosa } from './mundo.mjs';
import { icono } from './iconos.mjs';
const colores = {
  mercader: '#ff98f3',
  maquina: '#72ffb2',
  idolo: '#61ffe1',
  regalo: '#fff2a0',
  cofre: '#edb443',
  arca: '#c58bff',
  altar: '#ff709c',
  forja: '#7cf8ff',
  desafio: '#ff5f52',
  jefe: '#fff2a0',
  mini: '#ffabff',
  caja: '#dc9055',
};
// Escala fija alrededor del jugador. El mapa grande pausa el reloj del motor.
export function radar(canvas, j, grande = false) {
  const g = canvas.getContext('2d'),
    ancho = grande ? 480 : 78,
    centro = ancho / 2;
  const escala = centro / (grande ? extension : 320),
    cx = grande ? 0 : j.x,
    cy = grande ? 0 : j.y;
  const x = (n) => Math.round(centro + (n - cx) * escala),
    y = (n) => Math.round(centro + (n - cy) * escala);
  g.setTransform(canvas.width / ancho, 0, 0, canvas.height / ancho, 0, 0);
  g.imageSmoothingEnabled = false;
  const fondo = ['#102f54', '#0b3846', '#762927'][j.m];
  const costa = ['#77adc3', '#71ccb7', '#ffb551'][j.m];
  const espuma = ['#20496d', '#105361', '#d74721'][j.m];
  const radio = 1 / escala;
  g.fillStyle = fondo;
  g.fillRect(0, 0, ancho, ancho);
  const paso = 1;
  for (let a = 0; a < ancho; a += paso)
    for (let b = 0; b < ancho; b += paso) {
      const u = cx + (a - centro) / escala,
        v = cy + (b - centro) / escala;
      const mapa = muestra(u, v, j.m);
      if (!mapa.tipo) {
        if (grande && mapa.profundidad < 42) {
          g.fillStyle = espuma;
          g.fillRect(a, b, paso, paso);
        }
        continue;
      }
      const litoral =
        grande &&
        (!baldosa(u + radio, v, j.m) ||
          !baldosa(u - radio, v, j.m) ||
          !baldosa(u, v - radio, j.m) ||
          !baldosa(u, v + radio, j.m));
      g.fillStyle =
        mapa.tipo === 2
          ? ['#ffda8a', '#ffcf75', '#fe7938'][j.m]
          : litoral
            ? costa
            : mapa.camino < 0
              ? ['#9683a6', '#73a897', '#a88482'][j.m]
              : j.regiones?.[mapa.region - 1]?.piedra || ['#45375e', '#175644', '#4f303b'][j.m];
      g.fillRect(a, b, paso, paso);
    }
  const punto = (p, d, k) => {
    g.fillStyle = '#100c21';
    g.fillRect(x(p.x) - d - 1, y(p.y) - d - 1, d * 2 + 3, d * 2 + 3);
    g.fillStyle = k;
    g.fillRect(x(p.x) - d, y(p.y) - d, d * 2 + 1, d * 2 + 1);
  };
  const ocupados = [{ x: x(j.x), y: y(j.y) }];
  if (grande) canvas.marcadores = [];
  const principal = !j.filtroMapa || j.filtroMapa === 'destacados';
  if (grande && principal)
    for (const z of j.regiones || []) {
      ocupados.push({ x: x(z.x), y: y(z.y) });
      canvas.marcadores.push({ u: z.x, v: z.y, origen: z });
    }
  function marca(p) {
    // Separa iconos colindantes con una línea desde la posición real.
    const a = x(p.x),
      b = y(p.y);
    let u = a,
      v = b;
    for (let k = 0; k < 28 && ocupados.some((q) => Math.hypot(u - q.x, v - q.y) < 24); k++) {
      const radio = 25 + Math.floor(k / 10) * 13;
      u = Math.round(a + radio * Math.cos(k * 2.4));
      v = Math.round(b + radio * Math.sin(k * 2.4));
    }
    if (u !== a || v !== b) {
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(u, v);
      g.strokeStyle = '#ffeebc';
      g.lineWidth = 1.3;
      g.stroke();
    }
    ocupados.push({ x: u, y: v });
    canvas.marcadores.push({ u: (u - centro) / escala, v: (v - centro) / escala, origen: p });
    return [u, v];
  }
  if (!grande || principal)
    for (const p of j.m === 0 ? portales : j.m === 2 ? respiraderos : []) {
      if (!grande) {
        punto(p, 2, j.m ? '#ff8843' : '#8effff');
        continue;
      }
      const a = x(p.x),
        b = y(p.y);
      ocupados.push({ x: a, y: b });
      canvas.marcadores.push({ u: p.x, v: p.y, origen: p, pasoEspecial: true });
      g.save();
      g.translate(a, b);
      if (!j.m) {
        g.fillStyle = '#110e30';
        g.beginPath();
        g.arc(0, 0, 13, 0, 6.284);
        g.fill();
        g.strokeStyle = '#70fffb';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(0, 0, 10, 0, 6.284);
        g.stroke();
        g.fillStyle = '#97ffff';
        g.fillRect(-2, -5, 4, 10);
        g.fillRect(-5, -2, 10, 4);
      } else {
        g.rotate(Math.PI / 4);
        g.fillStyle = '#220e26';
        g.fillRect(-8, -8, 16, 16);
        g.fillStyle = '#ff732c';
        g.fillRect(-6, -6, 12, 12);
        g.fillStyle = '#ffe694';
        g.fillRect(-3, -3, 6, 6);
      }
      g.restore();
    }
  if (!grande || j.filtroMapa === 'destacados') {
    for (const p of j.hitos || []) {
      if (grande && j.regiones?.some((z) => Math.hypot(p.x - z.x, p.y - z.y) < 200)) {
        punto(p, 4, p.listo > j.t ? '#666686' : '#79ffae');
        continue;
      }
      if (!grande) {
        punto(p, 2, p.listo > j.t ? '#666686' : '#79ffae');
        continue;
      }
      const [u, v] = marca(p);
      g.fillStyle = '#0d0a22';
      g.fillRect(u - 7, v - 7, 15, 15);
      g.fillStyle = p.listo > j.t ? '#666686' : '#79ffae';
      g.fillRect(u - 5, v - 5, 11, 11);
    }
  }
  for (const p of j.lugares) {
    if (grande) {
      if (p.tipo === 'caja') continue;
      if (j.filtroMapa === 'destacados' && !['jefe', 'regalo', 'mini'].includes(p.tipo)) continue;
      if (j.filtroMapa && j.filtroMapa !== 'destacados' && p.tipo !== j.filtroMapa) continue;
      const [u, v] = marca(p);
      const r = p.tipo === 'maquina' || p.tipo === 'mercader' ? 14 : principal ? 11 : 9;
      g.drawImage(icono(p.tipo === 'mercader' ? 'mercader' + j.m : p.tipo), u - r, v - r, 2 * r, 2 * r);
    } else if (p.tipo === 'maquina') {
      punto(p, 2, colores.maquina);
      g.fillStyle = '#32204a';
      g.fillRect(x(p.x) - 1, y(p.y) - 1, 3, 3);
    } else if (p.tipo !== 'caja') punto(p, p.tipo === 'regalo' || p.tipo === 'jefe' ? 2 : 1, colores[p.tipo]);
  }
  for (const e of j.enemigos) {
    if (e.tipo === 3 || e.mini) punto(e, grande ? 5 : 2, e.mini ? '#ff9afa' : '#ff404f');
    else if (e.rango === 4) punto(e, grande ? 4 : 2, '#ffcf55');
    else if (e.rango === 3) punto(e, grande ? 3 : 1, '#ff7d93');
    else if (grande && j.filtroMapa === 'destacados' && Math.hypot(e.x - j.x, e.y - j.y) > 130) {
      g.fillStyle = '#ed7777';
      g.fillRect(x(e.x), y(e.y), 2, 2);
    }
  }
  if (j.destino) {
    const ruta = j.destino.ruta(j);
    g.fillStyle = '#fff4a5';
    for (let k = 0; k < ruta.length; k += grande ? 3 : 4)
      g.fillRect(x(ruta[k].x) - 1, y(ruta[k].y) - 1, 2, 2);
    if (grande) {
      g.beginPath();
      g.arc(x(j.destino.x), y(j.destino.y), 14, 0, Math.PI * 2);
      g.strokeStyle = '#1a1232';
      g.lineWidth = 7;
      g.stroke();
      g.strokeStyle = '#ffde5e';
      g.lineWidth = 4;
      g.stroke();
    }
    punto(j.destino, grande ? 5 : 3, '#ffe54f');
  }
  if (!grande || principal)
    for (const z of j.regiones || []) {
      const a = x(z.x),
        b = y(z.y);
      if (!grande) {
        punto(z, 4, z.lista ? '#868691' : z.luz);
        continue;
      }
      const elegida = j.destino?.region === z.id;
      const color = elegida ? '#ffed88' : z.lista ? '#a1b4c1' : z.luz;
      g.fillStyle = '#100b24';
      g.fillRect(a - 21, b - 21, 42, 42);
      g.strokeStyle = color;
      g.lineWidth = elegida ? 4 : 2;
      g.strokeRect(a - 19, b - 19, 38, 38);
      g.drawImage(icono(z.mejora), a - 16, b - 16, 32, 32);
      g.font = '17px Umbra, monospace';
      const nombre = z.lista ? 'Listo' : z.nombre;
      const w = Math.ceil(g.measureText(nombre).width) + 14;
      const izq = Math.max(3, Math.min(ancho - w - 3, a - w / 2));
      g.fillStyle = '#0c0824ee';
      g.fillRect(izq, b + 21, w, 24);
      g.fillStyle = color;
      g.fillText(nombre, izq + 7, b + 39);
      canvas.marcadores.push({
        u: (izq + w / 2 - centro) / escala,
        v: (b + 33 - centro) / escala,
        origen: z,
        ancho: w / 2 / escala,
      });
    }
  const a = ((j.rumbo - 1) * Math.PI) / 8;
  g.save();
  g.translate(x(j.x), y(j.y));
  g.rotate(a);
  g.scale(grande ? 2 : 1, grande ? 2 : 1);
  g.beginPath();
  g.moveTo(6, 0);
  g.lineTo(-4, -4);
  g.lineTo(-2, 0);
  g.lineTo(-4, 4);
  g.closePath();
  g.strokeStyle = '#0d1127';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = 'white';
  g.fill();
  g.restore();
}
