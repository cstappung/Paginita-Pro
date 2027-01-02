// DIBUJO: todo lo que se ve. La lógica no dibuja y este archivo no cambia la partida.
// ORDEN: suelo → charcos → gemas/premios → enemigos → tus ataques → héroe → marcador.
'use strict';
// "Azar" que depende solo de la casilla: cada lugar se ve siempre igual sin guardar nada.
const azarFijo = (x, y, k) => { const s = Math.sin(x * 12.9898 + y * 78.233 + k) * 43758.5453; return s - Math.floor(s); };
let patron = null, patronDe = -1;                              // el piso repetido, y de qué mundo es
// Bomba redonda negra con mecha encendida: no se parece a ningún arma.
function dibujarBomba(x, y) {
  circulo(x, y + 2, 11, '#1d1b26'); aro(x, y + 2, 11, '#fff', 1.5); circulo(x - 4, y - 2, 3, '#8f8aa8');
  g.fillStyle = '#6a6478'; g.fillRect(x + 3, y - 12, 7, 6);
  g.strokeStyle = '#d9b06a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 7, y - 11); g.quadraticCurveTo(x + 10, y - 20, x + 16, y - 16); g.stroke();
  const r = 3 + Math.sin(j.t * 22) * 1.6; circulo(x + 16, y - 16, r + 2, '#ff7a33'); circulo(x + 16, y - 16, r, '#fff2a8');
}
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
  g.drawImage(IMG.iconos, Math.max(0, ICONOS.indexOf(id)) * 128, 0, 128, 128, x - lado / 2, y - lado / 2, lado, lado);
}
// Dibuja el héroe actual centrado en (0,0). Cada héroe ocupa 6 filas de 128 px.
function dibujarHeroe() {
  const [fila, cuadro_] = poseHeroe(), sx = Math.max(0, cuadro_) * 128, sy = j.h * 768 + fila * 128;
  const borde = silueta(IMG.heroe, '#fff');                    // contorno: la silueta blanca corrida a 4 lados
  for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]]) g.drawImage(borde, sx, sy, 128, 128, -32 + dx, -38 + dy, 64, 64);
  g.drawImage(IMG.heroe, sx, sy, 128, 128, -32, -38, 64, 64);
}
// Un canvas chiquito con el icono de un arma/objeto, o la cara de un héroe (para los menús).
function dibujoIcono(id) {
  const c = document.createElement('canvas');
  c.width = c.height = 128; c.className = 'icono';
  const cara = id.startsWith('heroe');
  const img = cara ? IMG.retratos : IMG.iconos, lado = 128;
  const n = cara ? +id.slice(5) : Math.max(0, ICONOS.indexOf(id));
  const pintar = () => c.getContext('2d').drawImage(img, n * lado, 0, lado, lado, 0, 0, 128, 128);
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
      if (j.mundo === 1 && Math.floor(azarFijo(cx, cy, 2) * 4) === 2) continue; // la cabeza de jade es obstáculo, no adorno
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
  if (q.atraida) { g.strokeStyle = g.fillStyle = '#9fe8ff88'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, y); g.lineTo(q.x - (j.x - q.x) * 0.18, y - (j.y - y) * 0.18); g.stroke(); }

}
// Filas de cada hoja (por mapa) cuyo dibujo mira a la derecha. Revisado mirando cada imagen.
const MIRAN_DERECHA = [[43], [49, 52], [35, 3, 48, 50]];
function enemigo(e, cuadro) {
  g.globalAlpha = e.humo ? 0.3 : 1;                             // espectro lejano: casi invisible
  const lado = e.titan ? e.r * 3.4 : e.jefe ? e.r * 3 : e.r * 2.7;
  circulo(e.x, e.y + e.r * 0.8, e.r * 0.7, '#0006');            // sombra
  const joven = j.t - e.nacido;
  if (joven < 0.35) brillo(e.x, e.y + e.r * 0.6, e.r * 2, '#8a4dff', 1 - joven / 0.35); // portal por donde sale
  if (e.jefe && joven > 0.8 && joven < 1.3) aro(e.x, e.y + e.r, (joven - 0.8) * 320, '#ffb3bd', 5); // cae y levanta una onda
  if (e.farol) {                                               // farol rompible: brilla para invitar
    aro(e.x, e.y, 20 + Math.sin(j.t * 5) * 3, '#ffd56baa', 1.5);
    g.drawImage(IMG.adornos, (j.mundo * 4 + [2, 2, 3][j.mundo]) * 160, 0, 160, 160, e.x - 24, e.y - 28, 48, 48);
    return;
  }
  if (e.jefe && e.ataque < 0.7) brillo(e.x, e.y, e.r * 2.4, '#ff1e5e', 1 - Math.max(0, e.ataque) / 0.7);
  if (e.elite) { circulo(e.x, e.y, e.r * 1.5, '#ffcf4d30'); aro(e.x, e.y, e.r * 1.35, '#ffcf4d', 2); }
  if (e.color) {                                               // anillo de color: dice qué truco tiene
    circulo(e.x, e.y + e.r * 0.8, e.r * 0.95, e.color + '55'); aro(e.x, e.y + e.r * 0.8, e.r * 0.95, e.color, 2);
  }
  if (e.carga_ > 0) { g.strokeStyle = '#ff4455aa'; g.lineWidth = 5; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.sx * 185, e.y + e.sy * 185); g.stroke(); }
  if (e.mecha > 0 && Math.floor(e.mecha * 14) % 2) circulo(e.x, e.y, e.r * 1.3, '#fff');
  if (e.veneno > 0) circulo(e.x, e.y, e.r * 1.1, '#8dff5a40');
  g.save();
  const edad = j.t - e.nacido, entra = e.jefe ? 0.8 : 0.3;
  g.translate(e.x, e.y + Math.sin(j.t * 9 + e.x * 0.05) * 1.2); // pasito
  if (edad < entra) {                                          // aparece creciendo (los jefes caen del cielo)
    const k = Math.max(0.05, edad / entra);
    if (e.jefe) g.translate(0, -(1 - k * k) * 260);
    else { g.scale(k, k * (2 - k)); g.globalAlpha = k; }
  }
  if (e.flash > 0) g.scale(1.18, 0.86);                        // aplastón al recibir el golpe
  const paso_ = j.t * (e.vel > 45 ? 14 : 9) + e.nacido * 7, salto = Math.abs(Math.sin(paso_));
  g.translate(0, -salto * e.r * 0.35);                          // avanzan a saltitos
  g.rotate(Math.sin(paso_) * 0.13);                             // y se bambolean
  g.scale(1 + (1 - salto) * 0.1, 1 - (1 - salto) * 0.1);
  if (e.jefe && e.ataque < 0.7) {                               // anticipación: se encoge y tiembla antes de atacar
    const k = 1 - Math.max(0, e.ataque) / 0.7;
    g.translate(Math.sin(j.t * 70) * 3 * k, 0); g.scale(1 + k * 0.22, 1 - k * 0.18);
  }
  // Casi todos vienen dibujados mirando a la IZQUIERDA; estos pocos miran a la derecha.
  const miraDerecha = !e.titan && MIRAN_DERECHA[j.mundo].includes(e.fila);
  if (miraDerecha ? e.x > j.x : e.x < j.x) g.scale(-1, 1);     // se voltean para mirarte siempre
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
  dibujarCosas(false);
  for (const b of j.balas) dibujarBala(b);
  for (const f of j.fx) dibujarEfecto(f);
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
  mapaSuelo(cx, cy, ancho, alto);                             // luces, rocas, agua o grietas
  eventoSuelo();
  brasasSuelo();
  g.save(); g.globalAlpha = 0.55; for (const zo of j.zonas) dibujarZona(zo); g.restore(); // tus charcos y pozos, tenues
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
    else if (p.clase === 'iman') icono('iman', p.x, p.y, 28);
    else dibujarBomba(p.x, p.y);
    g.restore();
  }
  for (const c of j.cajas) { g.fillStyle = '#0008'; g.beginPath(); g.ellipse(c.x, c.y + 14, 18, 5, 0, 0, 6.284); g.fill(); aro(c.x, c.y, 24 + Math.sin(j.t * 6) * 3, '#ffd56b', 2); g.drawImage(IMG.cofre, c.x - 20, c.y - 20, 40, 35); }
  const q = j.encargo;
  if (q?.id === 'santuario') {                                 // círculo que se va llenando
    circulo(q.x, q.y, q.r, '#ffe27a22'); aro(q.x, q.y, q.r, '#ffe27a', 2);
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(q.x, q.y, q.r, -1.571, -1.571 + 6.283 * q.avance / q.meta); g.stroke();
  }
  if (q?.id === 'campanas') { aro(q.x, q.y, q.r + Math.sin(j.t * 8) * 3, '#ffe27a', 3); circulo(q.x, q.y - 4, 13, '#e0a83a'); g.fillStyle = '#e0a83a'; g.fillRect(q.x - 17, q.y + 6, 34, 6); circulo(q.x, q.y + 16, 4, '#fff0b0'); }
  if (q?.id === 'maldito' && !q.guardias) { aro(q.x, q.y, q.r, '#c05cff', 3); circulo(q.x, q.y, q.r, '#c05cff22'); g.drawImage(IMG.cofre, q.x - 22, q.y - 20, 44, 38); }
  const cuadro = Math.floor(j.t * 10) % 16;                   // fotograma de la animación enemiga
  for (const f of j.fx) if (f.muerte !== undefined && !f.titan) dibujarMuerte(f);
  ataques();                                                  // tus armas van DEBAJO de los enemigos
  const orden = [...j.enemigos].sort((a, b) => (a.jefe ? 1 : 0) - (b.jefe ? 1 : 0) || a.y - b.y); // el jefe, encima de la horda
  for (const e of orden) if (!fuera(e, 90)) enemigo(e, cuadro);
  g.globalAlpha = 1;
  for (const v of j.avisos) {                                 // avisos de daño: siempre arriba, magenta-rojo
    const lleno = Math.max(0, 1 - v.t / (v.total || 1.3));
    circulo(v.x, v.y, v.r, '#ff004c1f'); circulo(v.x, v.y, v.r * lleno, '#ff004c66'); // crece: al completarse, pega
    aro(v.x, v.y, v.r, '#30000c', 6); aro(v.x, v.y, v.r, lleno > 0.75 && Math.floor(j.t * 14) % 2 ? '#fff' : '#ff1e5e', 3.5);
  }
  luzDeNivel();
  for (const b of j.tiros) { for (let i = 3; i > 0; i--) brillo(b.x - b.vx * i * 0.045, b.y - b.vy * i * 0.045, 9 - i * 2, '#ff2d6a', 0.6); brillo(b.x, b.y, 15, '#ff2d6a'); circulo(b.x, b.y, 5, '#fff'); aro(b.x, b.y, 7, '#a0003c', 2); } // proyectiles enemigos
  if (j.reliquias.has('espiritu')) for (const l of [-1, 1]) { circulo(j.x + l * 34, j.y - 22, 7, '#8fd8ff55'); circulo(j.x + l * 34, j.y - 22, 3, '#fff'); }
  if (j.reliquias.has('escudo') && j.escudo <= 0) aro(j.x, j.y, 27, '#9fe8ffcc', 2);
  const meta = j.encargo?.presa || (j.encargo?.guardias ? j.encargo.guardias.find((e) => e.vida > 0) : j.encargo?.x !== undefined && j.encargo) || j.cajas[0]; // flecha hacia el objetivo
  if (meta && Math.hypot(meta.x - j.x, meta.y - j.y) > 110) {
    const a = Math.atan2(meta.y - j.y, meta.x - j.x);
    g.save(); g.translate(j.x + Math.cos(a) * 58, j.y + Math.sin(a) * 58); g.rotate(a);
    g.fillStyle = '#ffe27a'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(11, 0); g.lineTo(-6, -8); g.lineTo(-6, 8); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
  // El héroe va al final y con aro claro: nunca se pierde.
  circulo(j.x, j.y + 14, 16, '#0007');
  aro(j.x, j.y + 14, 17, HEROES[j.h].color, 2);
  brillo(j.x, j.y, 46, HEROES[j.h].color, 0.28);               // luz propia: siempre se encuentra
  const trote = j.moviendo ? Math.abs(Math.sin(j.t * 13)) : 0, respira = j.moviendo ? 0 : Math.sin(j.t * 3) * 0.035;
  if (j.moviendo) for (let i = 0; i < 3; i++) {                // polvito bajo los pies
    const f = (j.t * 2.6 + i / 3) % 1;
    circulo(j.x - j.mx * f * 26 + (i - 1) * 4, j.y + 17 - f * 6, 4 * (1 - f) + 1, `rgba(200,190,230,${0.35 * (1 - f)})`);
  }
  g.save(); g.translate(j.x, j.y - trote * 6 + 18); if (j.lado < 0) g.scale(-1, 1);
  if (j.moviendo) g.rotate(0.1 + Math.sin(j.t * 13) * 0.07);   // se inclina hacia donde corre
  if (j.atacando > 0) g.translate(Math.sin((j.atacando / 0.26) * 3.14) * 6, 0); // embestida al atacar
  g.scale(1 + (1 - trote) * (j.moviendo ? 0.08 : 0) - respira, 1 - (1 - trote) * (j.moviendo ? 0.08 : 0) + respira);
  g.translate(0, -18);
  if (j.inv > 0 && Math.floor(j.inv * 14) % 2) g.globalAlpha = 0.65; // parpadea al ser golpeado, sin desaparecer
  if (j.modo === 'cayendo' || j.modo === 'fin') {               // se desploma de lado
    const k = Math.min(1, (j.caida || 0) / 0.7);
    g.translate(0, 18); g.rotate(-k * k * 1.5); g.translate(0, -18); g.globalAlpha = 1 - k * 0.35;
  }
  dibujarHeroe();
  g.restore();
  if (j.clones > 0) {                                         // clones de Wukong
    g.globalAlpha = 0.55;
    for (let i = 0; i < 3; i++) { const a = j.t * 3 + i * 2.094; g.save(); g.translate(j.x + Math.cos(a) * 80, j.y + Math.sin(a) * 80); dibujarHeroe(); g.restore(); }
    g.globalAlpha = 1;
  }
  g.fillStyle = '#000c'; g.fillRect(j.x - 19, j.y + 27, 38, 6);
  g.fillStyle = j.vida < vidaMax() * 0.3 ? '#ff5a6e' : '#6dff9c'; g.fillRect(j.x - 18, j.y + 28, 36 * Math.max(0, j.vida / vidaMax()), 4);
  g.textAlign = 'center';
  for (const f of j.textos) {                                  // números de daño con borde
    g.font = `900 ${f.critico ? 11 : 8}px system-ui`; g.lineWidth = 3; g.strokeStyle = '#000b';
    g.globalAlpha = Math.min(1, f.t * 4); g.strokeText(f.txt, f.x, f.y); g.fillStyle = f.critico ? '#ffd24d' : '#fff'; g.fillText(f.txt, f.x, f.y); g.globalAlpha = 1;
  }
  mapaCielo(cx, cy, ancho, alto);                             // lo que flota en el aire
  eventoCielo(cx, cy, ancho, alto);
  marcador(W, H);
  if (j.modo === 'cayendo') {                                  // la pantalla se apaga
    g.fillStyle = `rgba(20,0,12,${Math.min(0.6, j.caida * 0.45)})`; g.fillRect(0, 0, W, H);
  }
}
function marcador(W, H) {                                     // lo fijo en pantalla
  // El marcador se mide en píxeles de la página (no del dibujo) para que en celular no quede diminuto.
  const u = (W / innerWidth) * Math.max(innerWidth > innerHeight ? 1.02 : 0.9, Math.min(3.6, innerWidth / 900, innerHeight / 560)), w = W / u, h = H / u;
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
  g.font = '800 11px system-ui'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#000c';
  const vt = `${Math.max(0, Math.ceil(j.vida))} / ${Math.round(vidaMax())}`; g.fillStyle = '#fff'; g.fillText(vt, 139, 34); // fuente normal: la "/" se lee
  texto(`Nv ${j.nivel}`, 72, 58, 15, '#ffe27a');
  // Armas y objetos que llevas, con su nivel.
  const fichas = (lista, y) => lista.forEach(([id, n], i) => {
    const x = 24 + i * 35;
    g.fillStyle = '#0d1422d9'; g.fillRect(x - 16, y - 16, 33, 33);
    icono(id, x, y, 30); texto(String(n), x + 15, y + 16, 12, '#ffe27a', 'right');
  });
  fichas(Object.entries(j.armas).map(([id, a]) => [id, a.nivel]), 94);
  fichas(Object.entries(j.objetos), 130);
  [...j.reliquias].forEach((id, i) => {                        // reliquias: rombos dorados
    const x = 22 + i * 27, y = 156;
    g.fillStyle = '#3a2c10e6'; g.beginPath(); g.moveTo(x, y - 15); g.lineTo(x + 15, y); g.lineTo(x, y + 15); g.lineTo(x - 15, y); g.fill();
    icono(RELIQUIAS[id].i, x, y, 18); if (j.nivelReliquia[id] > 1) texto(String(j.nivelReliquia[id]), x + 11, y + 14, 10, '#ffe27a', 'right');
  });
  // El puntaje (bajas) es lo más grande de la pantalla; el reloj va debajo.
  const alto = w < 520 ? 108 : 40;
  texto(`☠ ${j.bajas.toLocaleString('es-CL')}`, w / 2, alto, 28, j.record && j.bajas > j.record ? '#ffe27a' : '#fff', 'center');
  texto(reloj() + (enLuz() ? ' · ☾ +60%' : '') + (j.record && j.bajas <= j.record ? ` · récord ${j.record}` : ''), w / 2, alto + 18, 13, '#cfd8ff', 'center');
  const paso15 = Math.floor(j.t / 15) - 1, antes = j.fantasma[paso15];
  if (antes !== undefined) {                                   // "fantasma": tu mejor partida a esta altura
    const dif = j.curva[paso15] - antes;
    texto(`${dif >= 0 ? '▲ +' : '▼ '}${dif} vs tu récord`, w / 2, alto + 52, 12, dif >= 0 ? '#7dffa8' : '#ff9aa8', 'center');
  }
  if (j.racha >= 25 && j.racha < j.bajas * 0.9) texto(`racha ×${j.racha}`, w / 2, alto + 36, 13 + Math.min(8, j.racha / 60), '#ffb347', 'center');
  if (j.tabla.length) {                                        // mini tabla en vivo, como en Megabonk
    const x = w - 176, y0 = innerHeight > innerWidth ? 150 : 74;
    vecinosEnVivo().forEach((f, i) => {
      const y = y0 + i * 24;
      g.fillStyle = f.yo ? '#6a4a10e6' : '#0d1422b3'; g.fillRect(x, y, 168, 22);
      texto(`${f.puesto}`, x + 13, y + 16, 12, f.yo ? '#ffe27a' : '#9fb0d8', 'center');
      g.drawImage(IMG.retratos, f.h * 128, 0, 128, 128, x + 25, y + 1, 20, 20);
      texto(f.nombre.slice(0, 7), x + 49, y + 16, 11, f.yo ? '#fff' : '#cfd8ff');
      texto(f.n.toLocaleString('es-CL'), x + 163, y + 16, 12, f.yo ? '#ffe27a' : '#fff', 'right');
    });
  }
  const jefe = j.enemigos.find((e) => e.titan) || j.enemigos.find((e) => e.jefe);
  if (jefe) {                                                  // barra grande del jefe
    const ancho = Math.min(320, w - 260), x = (w - ancho) / 2, y = h - (h > w ? 96 : 14);
    g.fillStyle = '#000a'; g.fillRect(x, y, ancho, 8);
    g.fillStyle = '#ff4d63'; g.fillRect(x + 1, y + 1, (ancho - 2) * Math.max(0, jefe.vida / jefe.max), 6);
    texto(jefe.titan ? 'TITÁN' : 'JEFE', w / 2, y - 5, 12, '#ffb3bd', 'center');
  }
  if (j.encargo) {                                             // estado del encargo en curso
    const q = j.encargo, y = h - (jefe ? 52 : 30) - (h > w ? 82 : 0);
    const avance = q.id === 'santuario' ? ` ${Math.floor(q.avance)}/${q.meta} s` : q.id === 'frenesi' || q.id === 'campanas' ? ` ${q.avance}/${q.meta}` : '';
    texto(`✦ ${ENCARGOS[q.id].n}${avance} · ${Math.ceil(q.t)} s`, w / 2, y, 14, '#ffe27a', 'center');
  }
  if (j.encargo?.id === 'luna') { g.fillStyle = '#c0103018'; g.fillRect(0, 0, w, h); }
  if (j.cartel) {                                              // letrero animado
    const c = j.cartel, a = Math.min(1, c.t * 3, (c.total - c.t) * 5 + 0.1);
    g.globalAlpha = a;
    texto(c.titulo, w / 2, h * 0.25, innerWidth < 500 ? 18 : 21, '#ffe27a', 'center');
    if (c.sub) texto(c.sub, w / 2, h * 0.25 + 18, 12, '#fff', 'center');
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
