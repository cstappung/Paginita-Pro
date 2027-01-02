// GESTOS DE CADA HÉROE: cómo respira, camina y ataca cada uno.
//
// RESUMEN: las láminas de los héroes tienen poses parecidas, así que aquí cada uno recibe su propio
// "cuerpo en movimiento" (flotar, girar, lanzarse, marcar el compás) y un efecto que solo él tiene al atacar.
// POR QUÉ ASÍ: se dibuja por código encima del arte que ya existe, así ningún héroe se mueve como otro.
'use strict';
const DURA_GESTO = 0.36;                                        // cuánto dura el gesto de ataque (segundos)
const avance_ = () => (j.gesto > 0 ? 1 - j.gesto / DURA_GESTO : 0);     // 0 al empezar, 1 al terminar
const golpe_ = () => (j.gesto > 0 ? Math.sin(avance_() * Math.PI) : 0); // sube y baja suave
const T = 6.283;
const raya = (puntos, color, ancho) => { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = g.lineJoin = 'round'; g.beginPath(); puntos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const elipse = (x, y, rx, ry, giro, color, ancho) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); g.ellipse(x, y, rx, ry, giro, 0, T); g.stroke(); };

// Cada héroe: cuerpo(t, camina, k, golpe, lado) mueve el dibujo · efecto(k, golpe, lado) pinta lo suyo (en 0,0 = héroe).
const GESTOS = [
  { // Tesla: pasos secos; al atacar vibra y salta electricidad entre sus manos.
    cuerpo(t, camina, k, a) { if (camina) g.translate(0, Math.floor(t * 11) % 2 ? -3 : 0); if (a) g.translate(Math.sin(t * 90) * 2.5 * a, 0); },
    efecto(k) { for (let i = 0; i < 3; i++) { const an = i * 2.1 + j.t * 17; rayoQuebrado(Math.cos(an) * 10, -8 + Math.sin(an) * 8, Math.cos(an) * (24 + 18 * k), -8 + Math.sin(an) * (20 + 14 * k), '#6ee7ff', 1.6, 8); } } },
  { // Einstein: no camina, flota; al atacar se curva el espacio en órbitas.
    cuerpo(t, camina, k, a, lado) { g.translate(0, -9 + Math.sin(t * 2.4) * 4); g.rotate(camina ? 0.14 * lado : Math.sin(t * 1.2) * 0.05); g.rotate(-a * 0.3 * lado); },
    efecto(k, a) { for (let i = 0; i < 3; i++) { const giro = i * 1.05 + j.t * 2; elipse(0, -8, 20 + 26 * a, 6 + 7 * a, giro, '#d9b3ffcc', 2); const an = j.t * 9 + i * 2; circulo(Math.cos(an) * (20 + 26 * a) * Math.cos(giro) - Math.sin(an) * (6 + 7 * a) * Math.sin(giro), -8 + Math.cos(an) * (20 + 26 * a) * Math.sin(giro) + Math.sin(an) * (6 + 7 * a) * Math.cos(giro), 3, '#fff'); } } },
  { // Mozart: se mece a compás de tres; al atacar da el golpe de batuta y salen pentagramas.
    cuerpo(t, camina, k, a, lado) { g.translate(0, 26); g.rotate(Math.sin(t * (camina ? 9 : 3)) * (camina ? 0.12 : 0.05) + a * 0.28 * lado); g.translate(0, -26); if (camina) g.translate(0, -Math.abs(Math.sin(t * 9)) * 4); },
    efecto(k, a, lado) { for (let l = 0; l < 3; l++) raya(Array.from({ length: 12 }, (_, i) => [lado * (10 + i * 4 * (0.4 + k)), -18 + l * 7 + Math.sin(i * 0.8 + j.t * 14) * 5 * a]), '#ffd0e6aa', 1.2); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const x = lado * (18 + (k * 40 + i * 14) % 44), y = -22 + i * 9; circulo(x, y, 3.5, '#ff7ab8'); g.fillRect(x + 2, y - 11, 1.8, 11); } } },
  { // Wukong: brinca como mono; al atacar da una vuelta entera con el bastón.
    cuerpo(t, camina, k, a, lado) { if (camina) { const s = Math.abs(Math.sin(t * 8)); g.translate(0, -s * 9); g.rotate(Math.sin(t * 8) * 0.1); g.scale(1 + (1 - s) * 0.1, 1 - (1 - s) * 0.1); } else g.translate(0, Math.sin(t * 5) * 1.5); if (k) { const giro = Math.cos(k * T); g.translate(0, -Math.sin(k * Math.PI) * 10); g.scale(Math.abs(giro) < 0.2 ? 0.2 * Math.sign(giro || 1) : giro, 1); } }, // gira de pie, como un trompo
    efecto(k, a, lado) { const an = k * T * lado * 1.6; raya([[Math.cos(an) * -40, -6 + Math.sin(an) * -40], [Math.cos(an) * 40, -6 + Math.sin(an) * 40]], '#b8361f', 5); for (const s of [-40, 40]) circulo(Math.cos(an) * s, -6 + Math.sin(an) * s, 4.5, '#ffd54a'); g.strokeStyle = '#ffd54a66'; g.lineWidth = 7; g.beginPath(); g.arc(0, -6, 38, an - 1.6, an); g.stroke(); } },
  { // Curie: paso sereno; al atacar toma impulso, lanza el frasco y pulsa radiación.
    cuerpo(t, camina, k, a, lado) { if (camina) g.translate(0, -Math.abs(Math.sin(t * 7)) * 2); const impulso = k ? (k < 0.4 ? -k : (k - 0.4) * 0.9 - 0.4) : 0; g.translate(0, 24); g.rotate(impulso * 0.75 * lado); g.translate(0, -24); },
    efecto(k, a, lado) { for (const d of [0, 0.35]) { const f = (k + d) % 1; elipse(0, -6, 12 + 38 * f, 12 + 38 * f, 0, `rgba(150,255,140,${0.8 * (1 - f)})`, 2.5); } for (let i = 0; i < 3; i++) { g.fillStyle = '#b6ff8acc'; g.beginPath(); g.moveTo(0, -46); g.arc(0, -46, 9 * a + 2, i * 2.094 + j.t * 6, i * 2.094 + j.t * 6 + 1.05); g.fill(); } if (k < 0.6) circulo(lado * (10 + k * 70), -14 - Math.sin(k * 5.2) * 14, 5, '#8dff5a'); } },
  { // Juana: marcha pesada de armadura; al atacar se lanza con la lanza por delante.
    cuerpo(t, camina, k, a, lado) { if (camina) { const s = Math.abs(Math.sin(t * 6)); g.translate(0, -s * 3); g.scale(1 + (s < 0.25 ? 0.07 : 0), 1 - (s < 0.25 ? 0.07 : 0)); } g.translate(a * 16 * lado, 0); g.rotate(a * 0.22 * lado); },
    efecto(k, a, lado) { for (const [dy, l] of [[-22, 30], [-8, 52], [6, 34]]) raya([[lado * 14, dy], [lado * (14 + l * a), dy]], '#ffe9a0', 3 * a + 0.5); raya([[lado * 10, -8], [lado * (46 + 28 * a), -8]], '#fff6cf', 2.5); g.fillStyle = '#ffd54a'; g.beginPath(); const p = lado * (46 + 28 * a); g.moveTo(p + lado * 12, -8); g.lineTo(p, -15); g.lineTo(p, -1); g.fill(); } },
  { // Cleopatra: se desliza meciendo las caderas; al atacar levanta un remolino de arena.
    cuerpo(t, camina, k, a) { const v = Math.sin(t * (camina ? 7 : 2.6)); g.translate(v * (camina ? 3.5 : 1), 0); g.transform(1, 0, v * (camina ? 0.13 : 0.04), 1, -v * (camina ? 3 : 1), 0); g.scale(1 - a * 0.08, 1 + a * 0.1); },
    efecto(k, a) { for (let i = 0; i < 22; i++) { const f = (i / 22 + k) % 1, an = f * T * 2.5 + j.t * 8; circulo(Math.cos(an) * (34 - 16 * f), 18 - f * 56 + Math.sin(an) * 6, 2.8 * a * (1 - f) + 0.8, i % 3 ? '#ffd27a' : '#5fe0b0'); } } },
  { // Tomoe: corre agachada hacia delante; al atacar tensa el arco y suelta un tajo de viento.
    cuerpo(t, camina, k, a, lado) { if (camina) { g.translate(0, 2 - Math.abs(Math.sin(t * 13)) * 3); g.rotate(0.2 * lado); } const tira = k ? (k < 0.55 ? -k * 16 : (1 - k) * 18) : 0; g.translate(tira * lado, 0); g.scale(1 - Math.max(0, -tira) * 0.012, 1); },
    efecto(k, a, lado) { if (k > 0.5) { g.strokeStyle = '#dfe6ff'; g.lineWidth = 5 * (1 - k) * 2; g.beginPath(); const x = lado * (20 + (k - 0.5) * 90); g.arc(x, -8, 24, lado > 0 ? -1.2 : Math.PI - 1.2, lado > 0 ? 1.2 : Math.PI + 1.2); g.stroke(); for (let i = 0; i < 6; i++) circulo(x - lado * (8 + i * 7), -8 + Math.sin(i * 2 + j.t * 20) * 14, 2, '#ffb3d9'); } } },
];
// Mueve el dibujo (con el origen ya puesto en el héroe) y, después, pinta su efecto propio.
const cuerpoHeroe = () => GESTOS[j.h].cuerpo(j.t, j.moviendo, avance_(), golpe_(), j.lado || 1);
function efectoHeroe() {
  if (!(j.gesto > 0)) return;
  g.save(); g.translate(j.x, j.y); GESTOS[j.h].efecto(avance_(), golpe_(), j.lado || 1); g.restore();
}
