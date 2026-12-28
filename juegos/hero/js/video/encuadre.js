// El cuadro de un video vertical: 1080 × 1920, que se dibuja en unidades de 540 × 960 (como una pantalla de alta
// densidad: así las letras, chispas y líneas de la autopista salen del tamaño de siempre).
// TikTok, Reels y Shorts tapan lo de abajo (la descripción) y la derecha desde la mitad (sus botones): la invitación,
// la canción y el marcador van arriba y a la izquierda.
export const ANCHO = 1080, ALTO = 1920, ESCALA = 2;
export const W = ANCHO / ESCALA, H = ALTO / ESCALA;
export const DIRECCION = 'paginita-pro.cl';

// Dónde va la autopista (la usa render/highway.js como opts.video): la barra, el fondo y su medio ancho en la barra
export const AUTOPISTA = { barra: 752, fondo: 436, medio: 204, marcador: { x: 22, y: 452, escala: 1.05 } };
// La escena 3D (rock.video): cada plano mira más ancho y sube el rockero, que la autopista ocupa la mitad de abajo
export const ROCK = { abre: 1.58, sube: 0.175 };

const LETRA = 'Rajdhani, "Segoe UI", sans-serif';
const fuente = (peso, px) => `${peso} ${px}px ${LETRA}`;

// Achica la letra hasta que quepa; si ni así, corta con «…»
function cabe(ctx, texto, peso, px, min, ancho) {
  let s = px, t = String(texto || '');
  for (; s > min; s--) { ctx.font = fuente(peso, s); if (ctx.measureText(t).width <= ancho) return t; }
  ctx.font = fuente(peso, min);
  if (ctx.measureText(t).width <= ancho) return t;
  while (t.length > 1 && ctx.measureText(t + '…').width > ancho) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}

function sombra(ctx, y0, y1, a0, a1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(5,4,12,${a0})`);
  g.addColorStop(1, `rgba(5,4,12,${a1})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
}

function redondo(ctx, img, x, y, lado, r) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, lado, lado, r);
  ctx.clip();
  ctx.drawImage(img, x, y, lado, lado);
  ctx.restore();
}

// Sin la escena 3D (equipo sin WebGL): la portada, grande y desenfocada. Se hace una sola vez, chica
export function fondoPortada(portada) {
  const c = document.createElement('canvas');
  c.width = W / 4;
  c.height = H / 4;
  const x = c.getContext('2d');
  x.fillStyle = '#17102e';
  x.fillRect(0, 0, c.width, c.height);
  if (portada) {
    x.filter = 'blur(6px) brightness(.75)';
    x.drawImage(portada, (c.width - c.height) / 2 - 8, -8, c.height + 16, c.height + 16);
  }
  return c;
}

// Entre la escena y la autopista: se oscurece arriba (los textos) y abajo (las notas)
export function pintaVelos(ctx) {
  sombra(ctx, 0, 230, 0.82, 0);
  sombra(ctx, 400, 700, 0, 0.62);
  sombra(ctx, 700, H, 0.62, 0.85);
}

// La pastilla con la dirección, centrada en x
function pastilla(ctx, antes, y, alto, logo) {
  const s = alto * 0.56;
  ctx.font = fuente(700, s);
  const w1 = antes ? ctx.measureText(antes + ' ').width : 0, w2 = ctx.measureText(DIRECCION).width, lg = logo ? alto * 0.78 : 0;
  const w = w1 + w2 + (lg ? lg + 8 : 0) + alto * 0.9, x = (W - w) / 2;
  ctx.fillStyle = '#ffb21e';
  ctx.beginPath();
  ctx.roundRect(x, y, w, alto, alto / 2);
  ctx.fill();
  let tx = x + alto * 0.45;
  if (logo) { ctx.drawImage(logo, tx - 4, y + (alto - lg) / 2, lg, lg); tx += lg + 4; }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2a1a00';
  if (antes) { ctx.fillStyle = '#5a3b00'; ctx.fillText(antes, tx, y + alto * 0.54); tx += w1; }
  ctx.fillStyle = '#1a1000';
  ctx.fillText(DIRECCION, tx, y + alto * 0.54);
}

// Lo de arriba, todo el video: la invitación y la canción. `d` = {frase, cancion, artista, parte, portada, logo}
export function pintaTitulo(ctx, d) {
  ctx.save();
  pastilla(ctx, cabe(ctx, d.frase, 700, 21, 12, 250), 58, 37, d.logo);
  const lado = d.portada ? 58 : 0, max = W - 48 - (lado ? lado + 14 : 0);
  ctx.textBaseline = 'alphabetic';
  const nombre = cabe(ctx, d.cancion, 700, 30, 19, max), fn = ctx.font, wn = ctx.measureText(nombre).width;
  const sub = cabe(ctx, [d.artista, d.parte].filter(Boolean).join(' · '), 600, 19, 14, max), fs = ctx.font, ws = ctx.measureText(sub).width;
  const w = Math.max(wn, ws), x = (W - w - (lado ? lado + 14 : 0)) / 2, y = 110, tx = x + (lado ? lado + 14 : 0);
  if (d.portada) redondo(ctx, d.portada, x, y, lado, 8);
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,.9)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#fff';
  ctx.font = fn;
  ctx.fillText(nombre, tx, y + 27);
  ctx.fillStyle = '#ffc443';
  ctx.font = fs;
  ctx.fillText(sub, tx, y + 50);
  ctx.restore();
}

// La tarjeta del final, encima de la canción que sigue. `k` de 0 a 1
export function pintaCierre(ctx, d, k) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(8,6,20,.84)';
  ctx.fillRect(0, 0, W, H);
  ctx.translate(0, (1 - k) * 26);
  if (d.logo) ctx.drawImage(d.logo, W / 2 - 78, 186, 156, 156);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic ${fuente(700, 74)}`;
  const a = ctx.measureText('PRO ').width, b = ctx.measureText('HERO').width, x = W / 2 - (a + b) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.fillText('PRO', x, 396);
  ctx.fillStyle = '#ffb21e';
  ctx.fillText('HERO', x + a, 396);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = fuente(700, 38);
  ctx.fillText('¿Quieres probarlo?', W / 2, 466);
  ctx.font = fuente(600, 25);
  ctx.fillStyle = '#d9d4ee';
  ctx.fillText('Juega gratis en Paginita Pro', W / 2, 504);
  pastilla(ctx, '', 540, 66, null);
  ctx.textAlign = 'center';
  ctx.font = fuente(600, 21);
  ctx.fillStyle = '#d9d4ee';
  ctx.fillText('En tu navegador, sin instalar nada', W / 2, 636);
  ctx.restore();
}
