// DIBUJO: todo lo que se ve. La lógica no dibuja y este archivo no cambia la partida.
// ORDEN: suelo → charcos → gemas/premios → enemigos → tus ataques → héroe → marcador.
'use strict';
// "Azar" que depende solo de la casilla: cada lugar se ve siempre igual sin guardar nada.
const azarFijo = (x, y, k) => { const s = Math.sin(x * 12.9898 + y * 78.233 + k) * 43758.5453; return s - Math.floor(s); };
let patron = null, patronDe = -1;                              // el piso repetido, y de qué mundo es
const siluetas = new Map();                                    // copias de un solo color de cada hoja
function silueta(img, color) {                                 // se fabrica una vez y se reutiliza
  const clave = img.src.length + img.src.slice(-40) + color;
  if (siluetas.has(clave)) return siluetas.get(clave);
  const c = document.createElement('canvas'); c.width = img.width || 1; c.height = img.height || 1;
  if (!img.width) return c;                                    // aún no carga
  const p = c.getContext('2d');
  p.drawImage(img, 0, 0);
  p.globalCompositeOperation = 'source-in';                    // pinta solo donde ya había dibujo
  p.fillStyle = color; p.fillRect(0, 0, c.width, c.height);
  siluetas.set(clave, c);
  return c;
}
const contornos = new Map();
function conContorno(img) {                                    // hoja de enemigos con borde negro, para separarlos del suelo
  if (!img.width) return img;
  if (contornos.has(img)) return contornos.get(img);
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const p = c.getContext('2d'), negro = silueta(img, '#07060f');
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) p.drawImage(negro, dx, dy);
  p.drawImage(img, 0, 0);
  contornos.set(img, c);
  return c;
}
const circulo = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.fill(); };
const aro = (x, y, r, color, grosor) => { g.strokeStyle = color; g.lineWidth = grosor; g.beginPath(); g.arc(x, y, r, 0, 6.284); g.stroke(); };
function icono(id, x, y, lado) {                               // dibuja un icono de arma u objeto
  g.drawImage(IMG.iconos, Math.max(0, ICONOS.indexOf(id)) * 96, 0, 96, 96, x - lado / 2, y - lado / 2, lado, lado);
}
// Dibuja el héroe actual centrado en (0,0). Cada héroe ocupa 6 filas de 128 px.
function dibujarHeroe() {
  const sx = (Math.floor(j.t * (j.moviendo ? 12 : 7)) % 8) * 128, sy = j.h * 768 + (j.herida > 0.15 ? 640 : j.moviendo ? 128 : 0);
  const borde = silueta(IMG.heroe, '#fff');                    // contorno: la silueta blanca corrida a 4 lados
  for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]]) g.drawImage(borde, sx, sy, 128, 128, -32 + dx, -38 + dy, 64, 64);
  g.drawImage(IMG.heroe, sx, sy, 128, 128, -32, -38, 64, 64);
}
// Un canvas chiquito con el icono de un arma/objeto, o la cara de un héroe (para los menús).
function dibujoIcono(id) {
  const c = document.createElement('canvas');
  c.width = c.height = 96; c.className = 'icono';
  const cara = id.startsWith('heroe');
  const img = cara ? IMG.retratos : IMG.iconos, lado = cara ? 128 : 96;
  const n = cara ? +id.slice(5) : Math.max(0, ICONOS.indexOf(id));
  const pintar = () => c.getContext('2d').drawImage(img, n * lado, 0, lado, lado, 0, 0, 96, 96);
  if (img.complete && img.width) pintar(); else img.addEventListener('load', pintar, { once: true });
  return c;
}
function suelo(ancho, alto) {
  const x0 = j.x - ancho / 2, y0 = j.y - alto / 2;
  if (patronDe !== j.mundo && IMG.suelos.complete && IMG.suelos.width) { // preparar la baldosa una vez
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const p = c.getContext('2d');
    p.drawImage(IMG.suelos, j.mundo * 256, 0, 256, 256, 0, 0, 256, 256);
    p.fillStyle = ['#0b101985', '#0a1410b0', '#0d0a10b8'][j.mundo]; p.fillRect(0, 0, 256, 256);     // oscurecida: que resalten héroe y enemigos
    patron = g.createPattern(c, 'repeat'); patronDe = j.mundo;
  }
  if (patron) { g.fillStyle = patron; g.fillRect(x0 - 40, y0 - 40, ancho + 80, alto + 80); }
  const T = 240;                                               // como mucho un adorno por casilla de 240
  for (let cx = Math.floor(x0 / T) - 1; cx <= (x0 + ancho) / T; cx++)
    for (let cy = Math.floor(y0 / T) - 1; cy <= (y0 + alto) / T; cy++) {
      if (azarFijo(cx, cy, 1) > 0.55) continue;
      const cual = Math.floor(azarFijo(cx, cy, 2) * 4), lado = 70 + azarFijo(cx, cy, 3) * 40;
      const x = cx * T + azarFijo(cx, cy, 4) * 150, y = cy * T + azarFijo(cx, cy, 5) * 150;
      
      g.globalAlpha = 0.6;
      g.drawImage(IMG.adornos, (j.mundo * 4 + cual) * 160, 0, 160, 160, x, y, lado, lado);
      g.globalAlpha = 1;
    }
  // Partículas que flotan: pétalos, hojas o brasas según el mundo.
  g.fillStyle = ['#ffb8d890', '#b6ffb070', '#ffa04a90'][j.mundo];
  for (let i = 0; i < 26; i++) {
    const vy = j.mundo === 2 ? -22 : 18;
    const px = x0 + ((((i * 131 + Math.sin(j.t + i) * 14 - x0 + j.t * 9) % ancho) + ancho) % ancho);
    const py = y0 + ((((i * 97 + j.t * vy - y0) % alto) + alto) % alto);
    g.fillRect(px, py, 3, 2);
  }
}
function gema(q) {                                            // rombo: verde chica, azul media, morada grande
  const t = q.xp > 12 ? 7 : q.xp > 3 ? 5.5 : 4, y = q.y + Math.sin(j.t * 5 + q.x) * 1.5;
  g.fillStyle = q.xp > 12 ? '#d59cff' : q.xp > 3 ? '#63c8ff' : '#68e6a4';
  g.beginPath(); g.moveTo(q.x, y - t * 1.3); g.lineTo(q.x + t, y); g.lineTo(q.x, y + t * 1.3); g.lineTo(q.x - t, y); g.fill();
  g.fillStyle = '#ffffffcc'; g.fillRect(q.x - 1, y - t * 0.7, 2, 3);
}
function enemigo(e, cuadro) {
  const lado = e.titan ? e.r * 3.4 : e.jefe ? e.r * 3 : e.r * 2.7;
  circulo(e.x, e.y + e.r * 0.8, e.r * 0.7, '#0006');            // sombra
  if (e.farol) {                                               // farol rompible: brilla para invitar
    aro(e.x, e.y, 20 + Math.sin(j.t * 5) * 3, '#ffd56baa', 1.5);
    g.drawImage(IMG.adornos, (j.mundo * 4 + [2, 2, 3][j.mundo]) * 160, 0, 160, 160, e.x - 24, e.y - 28, 48, 48);
    return;
  }
  if (e.elite) { circulo(e.x, e.y, e.r * 1.5, '#ffcf4d30'); aro(e.x, e.y, e.r * 1.35, '#ffcf4d', 2); }
  if (e.color) {                                               // anillo de color: dice qué truco tiene
    circulo(e.x, e.y + e.r * 0.8, e.r * 0.95, e.color + '55'); aro(e.x, e.y + e.r * 0.8, e.r * 0.95, e.color, 2);
  }
  if (e.carga_ > 0) { g.strokeStyle = '#ff4455aa'; g.lineWidth = 5; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.sx * 185, e.y + e.sy * 185); g.stroke(); }
  if (e.mecha > 0 && Math.floor(e.mecha * 14) % 2) circulo(e.x, e.y, e.r * 1.3, '#fff');
  if (e.veneno > 0) circulo(e.x, e.y, e.r * 1.1, '#8dff5a40');
  g.save();
  g.translate(e.x, e.y + Math.sin(j.t * 9 + e.x * 0.05) * 1.2); // pasito
  if (e.x > j.x) g.scale(-1, 1);                                // miran hacia ti
  if (e.titan) {
    g.drawImage(IMG.titanes, j.mundo * 300, 0, 300, 300, -lado / 2, -lado / 2 - 10, lado, lado);
    if (e.flash > 0) { g.globalAlpha = 0.35; g.globalCompositeOperation = 'lighter'; g.drawImage(IMG.titanes, j.mundo * 300, 0, 300, 300, -lado / 2, -lado / 2 - 10, lado, lado); }
  } else {
    const hoja = IMG['rivales' + j.mundo];
    g.drawImage(conContorno(hoja), cuadro * 80, e.fila * 80, 80, 80, -lado / 2, -lado / 2, lado, lado);
    if (e.flash > 0) { g.globalAlpha = 0.4; g.drawImage(silueta(hoja, '#fff'), cuadro * 80, e.fila * 80, 80, 80, -lado / 2, -lado / 2, lado, lado); }
  }
  g.restore();
}
function ataques() {
  for (const a of Object.values(j.armas)) for (const p of a.puntos || []) {   // bobinas en órbita
    circulo(p.x, p.y, 13, '#6ee7ff30'); icono('bobinas', p.x, p.y, 22);
  }
  g.lineCap = 'round';
  for (const b of j.balas) {
    const ang = Math.atan2(b.vy, b.vx);
    if (b.tipo === 'disco') { g.save(); g.translate(b.x, b.y); g.rotate(j.t * 14); icono('disco', 0, 0, b.grande * 2.6); g.restore(); continue; }
    if (b.tipo === 'nota') { circulo(b.x, b.y, 9, '#ff88bf30'); icono('arpegio', b.x, b.y, 18); continue; }
    const color = { rayo: '#8ff0ff', lanza: '#ffe9a0', aspid: '#4af3b2', flecha: '#b9c8ff', chispa: '#ffd84a' }[b.tipo] || '#ffe86b';
    const largo = b.tipo === 'lanza' ? 0.1 : b.tipo === 'aspid' ? 0.1 : 0.05, grueso = b.tipo === 'lanza' ? 10 : 4;
    for (const [ancho, tinte] of [[grueso * 2.4, color + '38'], [grueso, color], [grueso * 0.4, '#fff']]) { // brillo, color y centro
      g.strokeStyle = tinte; g.lineWidth = ancho; g.beginPath(); g.moveTo(b.x, b.y);
      if (b.tipo === 'rayo') g.lineTo(b.x - b.vx * largo * 0.5 + Math.sin(j.t * 60) * 4 * Math.sin(ang), b.y - b.vy * largo * 0.5 - Math.sin(j.t * 60) * 4 * Math.cos(ang));
      if (b.tipo === 'aspid') g.lineTo(b.x - b.vx * largo * 0.5 + Math.sin(j.t * 18 + b.t * 9) * 6 * Math.sin(ang), b.y - b.vy * largo * 0.5 - Math.sin(j.t * 18 + b.t * 9) * 6 * Math.cos(ang));
      g.lineTo(b.x - b.vx * largo, b.y - b.vy * largo); g.stroke();
    }
  }
  for (const f of j.fx) {
    if (f.muerte !== undefined) continue;
    const a = Math.min(1, f.t * 4);
    g.globalAlpha = a;
    if (f.anillo) { circulo(j.x, j.y, f.anillo, '#6ee7ff14'); aro(j.x, j.y, f.anillo * (1.1 - f.t * 0.4), '#6ee7ff', 3); }
    else if (f.estallido) { circulo(f.x, f.y, f.estallido, f.color + '30'); aro(f.x, f.y, f.estallido * (1.15 - f.t), f.color, 5); }
    else if (f.arco) {
      for (const [r, ancho, tinte] of [[0.8, 22, f.color + '55'], [0.92, 7, f.color], [0.97, 2, '#fff']]) {
        g.strokeStyle = tinte; g.lineWidth = ancho; g.beginPath(); g.arc(j.x, j.y, f.arco * r, f.base - f.ang, f.base + f.ang); g.stroke();
      }
    } else if (f.cruz) { g.fillStyle = '#ffd9a0aa'; g.fillRect(j.x - 500, j.y - 22, 1000, 44); g.fillRect(j.x - 22, j.y - 500, 44, 1000); g.fillStyle = '#fff'; g.fillRect(j.x - 500, j.y - 6, 1000, 12); g.fillRect(j.x - 6, j.y - 500, 12, 1000); }
    else if (f.caida) {
      g.strokeStyle = '#dffaff'; g.lineWidth = 4; g.beginPath(); g.moveTo(f.x, f.y - 170);
      for (let k = 1; k <= 6; k++) g.lineTo(f.x + (k < 6 ? azarFijo(k, f.x, j.t) * 24 - 12 : 0), f.y - 170 + k * 28.3);
      g.stroke(); circulo(f.x, f.y, 24, '#6ee7ff66');
    } else if (!f.destello) { g.fillStyle = '#fff2b0'; g.fillRect(f.x - 2, f.y - 2, 4, 4); }
    g.globalAlpha = 1;
  }
}
function dibujar() {
  const W = lienzo.width, H = lienzo.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#131a24'; g.fillRect(0, 0, W, H);
  if (!j) return;
  // Zoom: píxeles por unidad de mundo. En pantallas bajas (celular) se acerca más para que se vea.
  const z = Math.max(H / (innerHeight < 520 ? 360 : ALTO_VISTA), W / 1000);
  const tiembla = j.modo === 'juego' ? j.sacude * 14 : 0;      // temblor de cámara
  const cx = j.x + Math.sin(j.t * 91) * tiembla, cy = j.y + Math.cos(j.t * 77) * tiembla;
  g.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); // la cámara te sigue
  g.imageSmoothingEnabled = false;
  const ancho = W / z, alto = H / z;
  suelo(ancho, alto);
  for (const zo of j.zonas) {                                  // charcos, pozos y minas
    if (zo.mina) { circulo(zo.x, zo.y, 11, zo.color + '40'); icono('minas', zo.x, zo.y, 20); continue; }
    circulo(zo.x, zo.y, zo.r, zo.color + '26'); aro(zo.x, zo.y, zo.r, zo.color + '99', 2);
    if (zo.tira) for (let k = 0; k < 3; k++) { g.strokeStyle = zo.color; g.lineWidth = 3; g.beginPath(); g.arc(zo.x, zo.y, zo.r * (0.25 + 0.22 * k), j.t * 5 + k * 2, j.t * 5 + k * 2 + 2.2); g.stroke(); }
    else for (let k = 0; k < 6; k++) { const a = k + zo.x, f = (j.t * 0.8 + k / 6) % 1; circulo(zo.x + Math.cos(a) * zo.r * 0.7, zo.y + Math.sin(a) * zo.r * 0.7 - f * 12, 2.5 * (1 - f), zo.color); }
  }
  for (const v of j.avisos) {                                 // lo único rojo del suelo: golpe del jefe
    circulo(v.x, v.y, v.r, '#ff30402e'); circulo(v.x, v.y, v.r * Math.max(0, 1 - v.t / (v.total || 1.3)), '#ff304070'); aro(v.x, v.y, v.r, '#ff4455', 3);
  }
  const fuera = (p, m) => Math.abs(p.x - cx) > ancho / 2 + m || Math.abs(p.y - cy) > alto / 2 + m; // no dibujar lo que no se ve
  for (const q of j.gemas) if (!fuera(q, 20)) gema(q);
  for (const p of j.premios) {                                 // premios con halo que late
    g.fillStyle = '#0008'; g.beginPath(); g.ellipse(p.x, p.y + 13, 11, 4, 0, 0, 6.284); g.fill(); // sombra: flota
    g.save(); g.translate(0, Math.sin(j.t * 5 + p.x) * 3);
    if (p.clase === 'onigiri') {                               // bola de arroz: blanca, redondeada, con alga
      g.fillStyle = '#fdfaf0'; g.strokeStyle = '#6b5b45'; g.lineWidth = 2; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(p.x, p.y - 12); g.quadraticCurveTo(p.x + 16, p.y + 10, p.x + 8, p.y + 10); g.lineTo(p.x - 8, p.y + 10); g.quadraticCurveTo(p.x - 16, p.y + 10, p.x, p.y - 12); g.fill(); g.stroke();
      g.fillStyle = '#1f3b2a'; g.fillRect(p.x - 6, p.y + 2, 12, 8);
      g.fillStyle = '#5fe58c'; g.fillRect(p.x + 9, p.y - 14, 3, 11); g.fillRect(p.x + 5, p.y - 10, 11, 3); // cruz verde: cura
    }
    else icono(p.clase === 'iman' ? 'iman' : 'minas', p.x, p.y, 28);
    g.restore();
  }
  for (const c of j.cajas) { g.fillStyle = '#0008'; g.beginPath(); g.ellipse(c.x, c.y + 14, 18, 5, 0, 0, 6.284); g.fill(); aro(c.x, c.y, 24 + Math.sin(j.t * 6) * 3, '#ffd56b', 2); g.drawImage(IMG.cofre, c.x - 20, c.y - 20, 40, 35); }
  const q = j.encargo;
  if (q?.id === 'santuario') {                                 // círculo que se va llenando
    circulo(q.x, q.y, q.r, '#ffe27a22'); aro(q.x, q.y, q.r, '#ffe27a', 2);
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(q.x, q.y, q.r, -1.571, -1.571 + 6.283 * q.avance / q.meta); g.stroke();
  }
  const cuadro = Math.floor(j.t * 10) % 16;                   // fotograma de la animación enemiga
  for (const f of j.fx) if (f.muerte !== undefined && !f.titan) { // "pop": el enemigo se infla y se borra
    const k = f.t / 0.22, lado = f.lado * (1.5 - k * 0.5);
    g.globalAlpha = k * 0.55; g.drawImage(silueta(IMG['rivales' + j.mundo], '#fff'), 0, f.muerte * 80, 80, 80, f.x - lado / 2, f.y - lado / 2, lado, lado); g.globalAlpha = 1;
  }
  for (const e of [...j.enemigos].sort((a, b) => a.y - b.y)) if (!fuera(e, 90)) enemigo(e, cuadro);
  g.globalAlpha = 0.72; ataques(); g.globalAlpha = 1;
  for (const b of j.tiros) { circulo(b.x, b.y, 8, '#ff3b6b'); circulo(b.x, b.y, 4, '#fff'); } // proyectiles enemigos
  if (j.reliquias.has('espiritu')) for (const l of [-1, 1]) { circulo(j.x + l * 34, j.y - 22, 7, '#8fd8ff55'); circulo(j.x + l * 34, j.y - 22, 3, '#fff'); }
  if (j.reliquias.has('escudo') && j.escudo <= 0) aro(j.x, j.y, 27, '#9fe8ffcc', 2);
  const meta = j.encargo?.presa || (j.encargo?.id === 'santuario' && j.encargo) || j.cajas[0]; // flecha hacia el objetivo
  if (meta && Math.hypot(meta.x - j.x, meta.y - j.y) > 110) {
    const a = Math.atan2(meta.y - j.y, meta.x - j.x);
    g.save(); g.translate(j.x + Math.cos(a) * 58, j.y + Math.sin(a) * 58); g.rotate(a);
    g.fillStyle = '#ffe27a'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(11, 0); g.lineTo(-6, -8); g.lineTo(-6, 8); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
  // El héroe va al final y con aro claro: nunca se pierde.
  circulo(j.x, j.y + 14, 16, '#0007');
  aro(j.x, j.y + 14, 17, HEROES[j.h].color, 2);
  if (j.subida > 0) { aro(j.x, j.y, 30 + (0.6 - j.subida) * 160, '#ffe27a', 5); }
  g.save(); g.translate(j.x, j.y); if (j.vx < 0) g.scale(-1, 1);
  if (j.inv > 0 && Math.floor(j.inv * 14) % 2) g.globalAlpha = 0.65; // parpadea al ser golpeado, sin desaparecer
  dibujarHeroe();
  g.restore();
  if (j.clones > 0) {                                         // clones de Wukong
    g.globalAlpha = 0.55;
    for (let i = 0; i < 3; i++) { const a = j.t * 3 + i * 2.094; g.save(); g.translate(j.x + Math.cos(a) * 80, j.y + Math.sin(a) * 80); dibujarHeroe(); g.restore(); }
    g.globalAlpha = 1;
  }
  circulo(j.x + j.vx * 33, j.y + j.vy * 33, 3, '#fff');       // puntito: hacia dónde disparas
  g.fillStyle = '#000c'; g.fillRect(j.x - 19, j.y + 27, 38, 6);
  g.fillStyle = j.vida < vidaMax() * 0.3 ? '#ff5a6e' : '#6dff9c'; g.fillRect(j.x - 18, j.y + 28, 36 * Math.max(0, j.vida / vidaMax()), 4);
  g.textAlign = 'center';
  for (const f of j.textos) {                                  // números de daño con borde
    g.font = `900 ${f.critico ? 13 : 8}px system-ui`; g.lineWidth = 3; g.strokeStyle = '#000b';
    g.globalAlpha = Math.min(1, f.t * 4); g.strokeText(f.txt, f.x, f.y); g.fillStyle = f.critico ? '#ffd24d' : '#fff'; g.fillText(f.txt, f.x, f.y); g.globalAlpha = 1;
  }
  marcador(W, H);
}
function marcador(W, H) {                                     // lo fijo en pantalla
  // El marcador se mide en píxeles de la página (no del dibujo) para que en celular no quede diminuto.
  const u = (W / innerWidth) * Math.max(innerWidth > innerHeight ? 1.02 : 0.9, Math.min(1.6, innerWidth / 900, innerHeight / 560)), w = W / u, h = H / u;
  g.setTransform(u, 0, 0, u, 0, 0);
  g.imageSmoothingEnabled = true;
  const texto = (t, x, y, tam, color = '#fff', al = 'left') => { g.font = `${tam}px Umbra, system-ui`; g.textAlign = al; g.lineWidth = 4; g.strokeStyle = '#000c'; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y); };
  // Bordes oscuros y destellos de pantalla.
  const borde = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
  borde.addColorStop(0, '#0000'); borde.addColorStop(1, j.herida > 0 ? '#c0102099' : j.vida < vidaMax() * 0.3 ? '#80101866' : '#0008');
  g.fillStyle = borde; g.fillRect(0, 0, w, h);
  if (j.fx.some((f) => f.destello)) { g.fillStyle = '#ffffff33'; g.fillRect(0, 0, w, h); }
  // Experiencia.
  g.fillStyle = '#000c'; g.fillRect(0, 0, w, 13);
  g.fillStyle = '#3fc8f0'; g.fillRect(0, 1, w * Math.min(1, j.xp / metaXp()), 11);
  texto('EXPERIENCIA', w / 2, 11, 10, '#fff', 'center');
  // Retrato, vida y nivel.
  g.fillStyle = '#0d1422d9'; g.fillRect(8, 16, 206, 58);
  g.drawImage(IMG.retratos, j.h * 128, 0, 128, 128, 10, 16, 56, 56);
  g.fillStyle = '#000'; g.fillRect(72, 24, 134, 12);
  g.fillStyle = j.vida < vidaMax() * 0.3 ? '#ff5a6e' : '#5fe58c'; g.fillRect(73, 25, 132 * Math.max(0, j.vida / vidaMax()), 10);
  texto(`${Math.max(0, Math.ceil(j.vida))}/${Math.round(vidaMax())}`, 139, 35, 12, '#fff', 'center');
  texto(`Nv ${j.nivel}`, 72, 58, 15, '#ffe27a');
  // Armas y objetos que llevas, con su nivel.
  const fichas = (lista, y) => lista.forEach(([id, n], i) => {
    const x = 22 + i * 30;
    g.fillStyle = '#0d1422d9'; g.fillRect(x - 14, y - 14, 28, 28);
    icono(id, x, y, 24); texto(String(n), x + 12, y + 13, 10, '#ffe27a', 'right');
  });
  fichas(Object.entries(j.armas).map(([id, a]) => [id, a.nivel]), 92);
  fichas(Object.entries(j.objetos), 124);
  // El puntaje (bajas) es lo más grande de la pantalla; el reloj va debajo.
  const alto = w < 520 ? 108 : 40;
  texto(`☠ ${j.bajas}`, w / 2, alto, 28, j.record && j.bajas > j.record ? '#ffe27a' : '#fff', 'center');
  texto(reloj() + (j.record && j.bajas <= j.record ? ` · récord ${j.record}` : ''), w / 2, alto + 18, 13, '#cfd8ff', 'center');
  if (j.racha >= 25) texto(`racha ×${j.racha}`, w / 2, alto + 36, 13 + Math.min(8, j.racha / 60), '#ffb347', 'center');
  const jefe = j.enemigos.find((e) => e.titan) || j.enemigos.find((e) => e.jefe);
  if (jefe) {                                                  // barra grande del jefe
    const ancho = Math.min(320, w - 260), x = (w - ancho) / 2, y = h - 14;
    g.fillStyle = '#000a'; g.fillRect(x, y, ancho, 8);
    g.fillStyle = '#ff4d63'; g.fillRect(x + 1, y + 1, (ancho - 2) * Math.max(0, jefe.vida / jefe.max), 6);
    texto(jefe.titan ? 'TITÁN' : 'JEFE', w / 2, y - 5, 12, '#ffb3bd', 'center');
  }
  if (j.encargo) {                                             // estado del encargo en curso
    const q = j.encargo, y = h - (jefe ? 52 : 30);
    const avance = q.id === 'santuario' ? ` ${Math.floor(q.avance)}/${q.meta} s` : q.id === 'frenesi' ? ` ${q.avance}/${q.meta}` : '';
    texto(`✦ ${ENCARGOS[q.id].n}${avance} · ${Math.ceil(q.t)} s`, w / 2, y, 14, '#ffe27a', 'center');
  }
  if (j.encargo?.id === 'luna') { g.fillStyle = '#c0103018'; g.fillRect(0, 0, w, h); }
  if (j.cartel) {                                              // letrero animado
    const c = j.cartel, a = Math.min(1, c.t * 3, (c.total - c.t) * 5 + 0.1);
    g.globalAlpha = a;
    texto(c.titulo, w / 2, h * 0.17, innerWidth < 500 ? 22 : 28, '#ffe27a', 'center');
    if (c.sub) texto(c.sub, w / 2, h * 0.17 + 21, 13, '#fff', 'center');
    g.globalAlpha = 1;
  }
  if (palanca) {                                               // joystick táctil visible
    const k = W / innerWidth / u, x = palanca.x * k, y = palanca.y * k;
    aro(x, y, 44, '#ffffff55', 3); circulo(x + palanca.dx * 30, y + palanca.dy * 30, 20, '#ffffff77');
  }
  const b = $('#especial');                                    // el botón se va llenando como un reloj
  b.textContent = j.carga >= 100 ? HEROES[j.h].especial : Math.floor(j.carga) + '%';
  b.style.background = `conic-gradient(${HEROES[j.h].color}${j.carga >= 100 ? 'cc' : '77'} ${j.carga * 3.6}deg, #1b2436 0)`;
  b.classList.toggle('listo', j.carga >= 100);
  b.style.fontSize = b.textContent.length > 8 ? '11px' : '14px';      // nombres largos, letra chica
}
