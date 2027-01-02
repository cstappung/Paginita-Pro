// ANIMACIONES y efectos visuales.
// QUÉ HACE: da vida a lo que el juego ya calcula: brillos, estelas, explosiones con
// humo y chispas, rayos quebrados, tajos, la pose correcta del héroe y la entrada
// de los enemigos. No cambia la partida: solo la pinta.
// POR QUÉ ASÍ: los brillos se fabrican una vez como imagencita y se reutilizan;
// así se puede dibujar cientos por cuadro sin que el celular se ahogue.
'use strict';
const brillos = new Map();
function brillo(x, y, r, color, alfa = 1) {                    // una luz redonda que suma sobre lo de atrás
  let c = brillos.get(color);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 64;
    const p = c.getContext('2d'), d = p.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, color); d.addColorStop(0.35, color + 'bb'); d.addColorStop(1, color + '00');
    p.fillStyle = d; p.fillRect(0, 0, 64, 64);
    brillos.set(color, c);
  }
  const antes = g.globalAlpha, modo = g.globalCompositeOperation;
  g.globalAlpha = antes * alfa; g.globalCompositeOperation = 'lighter';
  g.drawImage(c, x - r, y - r, r * 2, r * 2);
  g.globalAlpha = antes; g.globalCompositeOperation = modo;
}
// Un trazo quebrado que parpadea: rayos y relámpagos.
function rayoQuebrado(x1, y1, x2, y2, color, ancho, desorden = 9) {
  const pts = [[x1, y1]], n = 6, fase = Math.floor(j.t * 30);
  for (let i = 1; i < n; i++) {
    const k = i / n, ruido = (azarFijo(i, fase, x1 + y2) - 0.5) * desorden * 2;
    const lx = y2 - y1, ly = x1 - x2, l = Math.hypot(lx, ly) || 1;  // perpendicular
    pts.push([x1 + (x2 - x1) * k + (lx / l) * ruido, y1 + (y2 - y1) * k + (ly / l) * ruido]);
  }
  pts.push([x2, y2]);
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const [a, c] of [[ancho * 3, color + '40'], [ancho, color], [ancho * 0.35, '#ffffff']]) {
    g.strokeStyle = c; g.lineWidth = a; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  }
}
// ---------- Proyectiles: cada arma con su propia forma ----------
function dibujarBala(b) {
  const a = Math.atan2(b.vy, b.vx);
  g.save(); g.translate(b.x, b.y);
  g.globalAlpha = 0.85;
  if (b.tipo === 'obra') {                                      // arma lanzada: se ve su propio dibujo
    g.globalAlpha = 1; brillo(0, 0, b.grande * 1.6, HEROES[j.h].color, 0.5);
    g.rotate(b.punta ? a + 0.785 : j.t * (b.gira || 5)); icono(b.img, 0, 0, b.grande * 2.6);
  } else if (b.tipo === 'disco') {                              // luna partida: medialuna que gira
    brillo(0, 0, b.grande * 1.8, '#92abff', 0.7); g.rotate(j.t * 16);
    g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(0, 0, b.grande, -1.9, 1.9); g.arc(-b.grande * 0.55, 0, b.grande * 0.85, 1.3, -1.3, true); g.fill();
  } else if (b.tipo === 'nota') {                               // nota musical que rebota
    g.translate(0, Math.sin(j.t * 14 + b.x * 0.1) * 4); brillo(0, 0, 14, '#ff5fae', 0.8);
    g.fillStyle = '#fff'; g.strokeStyle = '#a1165e'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(-3, 4, 5, 4, -0.4, 0, 6.284); g.stroke(); g.fill(); g.fillRect(0.5, -9, 2, 13); g.beginPath(); g.moveTo(2, -9); g.quadraticCurveTo(10, -6, 7, 1); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
  } else if (b.tipo === 'rayo') {                               // relámpago
    rayoQuebrado(0, 0, -b.vx * 0.075, -b.vy * 0.075, '#4fd8ff', 3, 7); brillo(0, 0, 16, '#4fd8ff');
  } else if (b.tipo === 'aspid') {                              // serpiente: cuerpo que ondula y cabeza con ojos
    g.rotate(a);
    for (let i = 8; i >= 0; i--) {
      const x = -i * 4.5, y = Math.sin(j.t * 22 - i * 0.8) * 4 * (i / 8 + 0.3);
      g.fillStyle = '#0c3d2a'; g.beginPath(); g.arc(x, y, 5.4 - i * 0.4, 0, 6.284); g.fill();
      g.fillStyle = i % 2 ? '#35d99b' : '#7dffc8'; g.beginPath(); g.arc(x, y, 4 - i * 0.35, 0, 6.284); g.fill();
    }
    g.fillStyle = '#fff'; g.fillRect(1, -3, 2, 2); g.fillRect(1, 1, 2, 2); g.strokeStyle = '#ff4d6d'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, 0); g.lineTo(11, 0); g.lineTo(14, -2); g.moveTo(11, 0); g.lineTo(14, 2); g.stroke();
  } else if (b.tipo === 'lanza') {                              // lanza con punta dorada y estela de luz
    g.rotate(a);
    const d = g.createLinearGradient(-90, 0, 20, 0); d.addColorStop(0, '#ffb34700'); d.addColorStop(1, '#ffe9a0cc');
    g.fillStyle = d; g.beginPath(); g.moveTo(-90, 0); g.lineTo(0, -9); g.lineTo(22, 0); g.lineTo(0, 9); g.fill();
    g.fillStyle = '#6b4226'; g.fillRect(-36, -2, 44, 4); g.fillStyle = '#fff6cf'; g.strokeStyle = '#8a5a10'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(26, 0); g.lineTo(8, -7); g.lineTo(11, 0); g.lineTo(8, 7); g.closePath(); g.stroke(); g.fill();
    g.fillStyle = '#d8324a'; g.beginPath(); g.moveTo(4, 2); g.lineTo(-10, 10 + Math.sin(j.t * 30) * 2); g.lineTo(-4, 2); g.fill();
  } else if (b.tipo === 'flecha') {                             // flecha con plumas
    g.rotate(a); g.strokeStyle = '#9fb4ff66'; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-10, 0); g.stroke();
    g.fillStyle = '#e8e2d0'; g.fillRect(-14, -1.2, 24, 2.4); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(16, 0); g.lineTo(7, -4); g.lineTo(7, 4); g.fill();
    g.fillStyle = '#8fa2ff'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-17, -5); g.lineTo(-13, 0); g.lineTo(-17, 5); g.fill();
    brillo(9, 0, 9, '#92abff', 0.7);
  } else {                                                      // chispa: cometa de fuego
    g.rotate(a); for (let i = 5; i > 0; i--) brillo(-i * 5, Math.sin(j.t * 40 + i) * 2, 10 - i, '#ff9a2e', 0.9 - i * 0.12); brillo(0, 0, 11, '#ffd84a');
  }
  g.restore();
}
// ---------- Zonas del suelo ----------
function dibujarZona(z) {
  if (z.mina) {                                                 // mina: caja con luz que parpadea
    circulo(z.x, z.y, 8, '#ff9b4a'); return;
  }
  const vida = Math.min(1, z.t * 2.5);                          // se apaga al terminar
  g.globalAlpha = vida;
  if (z.tira) {                                                 // agujero de gravedad: espiral que traga
    brillo(z.x, z.y, z.r * 1.25, '#7b3fe4', 0.55);
    g.fillStyle = '#12051f'; g.beginPath(); g.arc(z.x, z.y, z.r * 0.2, 0, 6.284); g.fill();
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = k % 2 ? '#e2c2ffcc' : '#a86dffcc'; g.lineWidth = 3; g.beginPath();
      for (let i = 0; i <= 16; i++) { const r = z.r * (1 - i / 20), an = j.t * 5 + k * 1.571 + i * 0.23; i ? g.lineTo(z.x + Math.cos(an) * r, z.y + Math.sin(an) * r) : g.moveTo(z.x + Math.cos(an) * r, z.y + Math.sin(an) * r); }
      g.stroke();
    }
  } else {
    brillo(z.x, z.y, z.r * 1.05, z.color, 0.22);
    aro(z.x, z.y, z.r * (0.96 + Math.sin(j.t * 7 + z.x) * 0.04), z.color + '88', 1.5);
    for (let k = 0; k < 7; k++) {                               // burbujas o llamitas que suben
      const f = (j.t * 0.9 + k / 7 + azarFijo(k, z.x, 1)) % 1, a = azarFijo(k, z.y, 2) * 6.283, d = azarFijo(k, z.x, 3) * z.r * 0.85;
      brillo(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d - f * 22, 7 * (1 - f) + 1, z.color, 0.9 * (1 - f));
    }
  }
  g.globalAlpha = 1;
}
// ---------- Efectos de un instante ----------
function dibujarEfecto(f) {
  if (f.muerte !== undefined) return;
  if (f.coco) {                                                 // el coco del mono vuela en arco hasta el aviso
    const k = 1 - f.t / 1.1, x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * 3.14) * 90;
    circulo(x, y, 9, '#6b4226'); aro(x, y, 9, '#fff', 1.2); circulo(x - 3, y - 2, 2, '#2d1a0e'); circulo(x + 2, y - 3, 2, '#2d1a0e');
    return;
  }
  const a = Math.min(1, f.t * 4);
  g.globalAlpha = a;
  if (f.anillo) {                                               // campo eléctrico: anillo con descargas
    const r = f.anillo * (1.08 - f.t * 0.35);
    aro(j.x, j.y, r, '#6ee7ff77', 2); brillo(j.x, j.y, r * 1.15, '#2aa8d8', 0.18);
    for (let k = 0; k < 5; k++) { const an = k * 1.257 + j.t * 2; rayoQuebrado(j.x + Math.cos(an) * r * 0.45, j.y + Math.sin(an) * r * 0.45, j.x + Math.cos(an + 0.35) * r, j.y + Math.sin(an + 0.35) * r, '#6ee7ff', 1.6, 7); }
  } else if (f.estallido) {                                     // explosión: fogonazo, onda y esquirlas
    const k = 1 - Math.min(1, f.t / 0.3), r = f.estallido * (0.35 + k * 0.8);
    brillo(f.x, f.y, r * 1.2, f.color, 1 - k * 0.7);
    aro(f.x, f.y, r, '#ffffffcc', 5 * (1 - k) + 1); aro(f.x, f.y, r * 0.8, f.color, 3);
    for (let i = 0; i < 10; i++) { const an = i * 0.628 + azarFijo(i, f.x, 4); brillo(f.x + Math.cos(an) * r * 1.05, f.y + Math.sin(an) * r * 1.05, 6 * (1 - k) + 2, f.color); }
  } else if (f.arco) {                                          // bastonazo: tajo que barre, con el bastón en la punta
    const k = 1 - f.t / 0.18, desde = f.base - f.ang, hasta = desde + f.ang * 2 * Math.min(1, k * 1.5);
    for (const [r0, r1, c] of [[0.45, 1, f.color + '55'], [0.75, 0.98, f.color + 'cc'], [0.9, 0.97, '#ffffff']]) {
      g.fillStyle = c; g.beginPath(); g.arc(j.x, j.y, f.arco * r1, Math.max(desde, hasta - 2.2), hasta); g.arc(j.x, j.y, f.arco * r0, hasta, Math.max(desde, hasta - 2.2), true); g.fill();
    }
    g.save(); g.translate(j.x, j.y); g.rotate(hasta);
    g.fillStyle = '#c0392b'; g.fillRect(14, -3, f.arco - 14, 6); g.fillStyle = '#ffd54a'; g.fillRect(f.arco - 12, -4.5, 14, 9); g.fillRect(14, -4.5, 10, 9);
    g.restore(); brillo(j.x + Math.cos(hasta) * f.arco, j.y + Math.sin(hasta) * f.arco, 18, '#ffd54a');
  } else if (f.cruz) {                                          // oriflama: cruz de luz
    for (const [an, ] of [[0], [1.5708]]) { g.save(); g.translate(j.x, j.y); g.rotate(an); g.fillStyle = '#ffb34766'; g.fillRect(-500, -30, 1000, 60); g.fillStyle = '#ffe9a0'; g.fillRect(-500, -14, 1000, 28); g.fillStyle = '#fff'; g.fillRect(-500, -5, 1000, 10); g.restore(); }
    brillo(j.x, j.y, 120, '#ffb347');
  } else if (f.caida) {                                         // rayo del cielo
    rayoQuebrado(f.x - 20, f.y - 190, f.x, f.y, '#6ee7ff', 5, 16); brillo(f.x, f.y, 38, '#8ff0ff'); aro(f.x, f.y, 30 * (1.4 - f.t * 4), '#dffaff', 2);
  } else if (f.golpe) {                                         // estrellita donde pegas
    const r = (f.critico ? 16 : 9) * (1.4 - f.t * 5);
    brillo(f.x, f.y, r * 1.2, f.critico ? '#ffb020' : '#cfefff', 0.9);
    g.strokeStyle = '#fff'; g.lineWidth = f.critico ? 2.5 : 1.5; g.beginPath();
    for (let i = 0; i < 4; i++) { const an = f.giro + i * 1.571; g.moveTo(f.x + Math.cos(an) * r * 0.35, f.y + Math.sin(an) * r * 0.35); g.lineTo(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r); }
    g.stroke();
  } else if (f.alma) {                                          // el alma del enemigo sube y se apaga
    brillo(f.x + Math.sin(f.t * 18) * 3, f.y - (0.5 - f.t) * 50, 7, f.color, f.t * 2);
  } else if (!f.destello) brillo(f.x, f.y, 5, f.color || '#ffd36b');
  g.globalAlpha = 1;
}
// Muerte de un enemigo: se aplasta, se estira hacia arriba y se deshace.
function dibujarMuerte(f) {
  const k = 1 - f.t / 0.16, lado = f.lado;
  g.save(); g.translate(f.x, f.y);
  if (f.anim === 'aletea' || f.anim === 'flota') { g.translate(0, k * 30); g.rotate(k * 3 * (f.x % 2 > 1 ? 1 : -1)); g.scale(1 - k * 0.6, 1 - k * 0.6); } // cae girando
  else if (f.anim === 'rueda' || f.anim === 'corre') { g.translate((f.x % 2 > 1 ? 1 : -1) * k * 40, -Math.sin(k * 3.14) * 24); g.rotate(k * 7); }  // sale volando
  else if (f.anim === 'parpadea' || f.anim === 'gira') { g.translate(0, -k * 34); g.scale(Math.max(0.1, 1 - k), 1 + k * 0.8); }                   // se esfuma hacia arriba
  else if (f.anim === 'inflar') g.scale(1 + k * 0.7, 1 + k * 0.7);                                                                              // revienta
  else g.scale(1 + k * 0.5, Math.max(0.1, 1 - k * 0.9));                                                                                        // se aplasta
  g.globalAlpha = (1 - k) * 0.8;
  g.drawImage(IMG['rivales' + j.mundo], 0, f.muerte * 80, 80, 80, -lado / 2, -lado / 2, lado, lado);
  g.restore(); g.globalAlpha = 1;
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + f.x; circulo(f.x + Math.cos(a) * k * lado * 0.6, f.y + Math.sin(a) * k * lado * 0.6, 3 * (1 - k), f.color || '#c9a6ff'); }
}
// ---------- El héroe: la pose que corresponde ----------
// Filas de la hoja: 0 quieto · 1 caminar · 2 atacar · 3 invocar · 4 esquivar · 5 herido.
function poseHeroe() {
  if (j.herida > 0.12) return [5, Math.min(7, Math.floor((0.35 - j.herida) * 34))];
  if (j.lanzando > 0) return [3, Math.min(7, Math.floor((0.7 - j.lanzando) * 11.4))];
  if (j.subida > 0) return [3, Math.min(7, Math.floor((0.6 - j.subida) * 13))];
  if (j.atacando > 0) return [2, Math.min(7, Math.floor((0.26 - j.atacando) * 30))];
  if (j.moviendo) return [1, Math.floor(j.t * 12) % 8];
  return [0, Math.floor(j.t * 7) % 8];
}
// Columna de luz y chispas al subir de nivel.
function luzDeNivel() {
  if (!(j.subida > 0)) return;
  const k = j.subida / 0.6;
  const d = g.createLinearGradient(0, j.y - 220, 0, j.y + 20);
  d.addColorStop(0, '#ffe27a00'); d.addColorStop(1, `rgba(255,226,122,${0.75 * k})`);
  g.fillStyle = d; g.fillRect(j.x - 26 * k - 8, j.y - 220, 52 * k + 16, 240);
  aro(j.x, j.y + 14, 20 + (1 - k) * 120, '#ffe27a', 4 * k + 1);
  for (let i = 0; i < 12; i++) { const a = i * 0.524 + j.t * 3; brillo(j.x + Math.cos(a) * 30 * (2 - k), j.y - (1 - k) * 90 + Math.sin(a) * 12, 6, '#ffd54a', k); }
}
