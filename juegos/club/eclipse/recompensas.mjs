// El oro se abona en el acto. Solo los cristales de experiencia se quedan en el suelo.
// Un único sello para el marcador, los puestos y la animación al romper una caja.
let moneda;
export function doblon() {
  if (moneda) return moneda;
  moneda = document.createElement('canvas');
  moneda.width = moneda.height = 256;
  const g = moneda.getContext('2d');
  g.scale(8, 8);
  function disco(r, y, colores) {
    const metal = g.createLinearGradient(4, 3, 26, 29);
    colores.forEach((c, i) => metal.addColorStop(i / (colores.length - 1), c));
    g.fillStyle = metal;
    for (let i = -r; i < r; i++) {
      const d = Math.round(Math.sqrt(r * r - (i + 0.5) ** 2));
      g.fillRect(16 - d, y + i, 2 * d, 1);
    }
  }
  disco(15, 17, ['#351433','#1a102c']);
  disco(15, 15, ['#381331','#1a102c']);
  disco(14, 17, ['#fff9a2','#cc6721','#77321d']);
  disco(14, 15, ['#fffde5','#ffe76c','#ff9f17','#fff48b','#fb8a0e']);
  disco(11, 15, ['#8c3018','#b44412','#fff6a5']);
  disco(10, 15, ['#ff9b17','#ffcf36','#e5750a','#9e3412']);
  for (let i = 0; i < 8; i++) {
    const d = [7,5,3,2,2,1,1,1][i];
    for (const y of [15-i,15+i]) {
      g.fillStyle = '#9c3511';
      g.fillRect(16-d, y+1, 2*d, 1);
    }
  }
  for (let i = -7; i <= 7; i++) {
    const d = [7,5,3,2,2,1,1,1][Math.abs(i)];
    g.fillStyle = '#fffed3';
    g.fillRect(16-d, 15+i, d, 1);
    g.fillStyle = i < 0 ? '#fff594' : '#ffdb43';
    g.fillRect(16, 15+i, d, 1);
  }
  g.fillStyle = '#fff';
  g.fillRect(5, 6, 7, 1);
  g.fillRect(8, 3, 1, 7);
  return moneda;
}

function cristal([sombra,base,medio,luz], grupo) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.scale(4,4);
  function faceta(color, ...p) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i],p[i+1]);
    g.fill();
  }
  function prisma(x,y,a,escala) {
    g.save();
    g.translate(x,y);
    g.rotate(a);
    g.scale(escala,escala);
    faceta('#100d2b', 0,-15,10,-7,10,6,0,15,-10,6,-10,-7);
    faceta(sombra, 0,-13,8,-6,8,5,0,13,-8,5,-8,-6);
    faceta(base, -8,-6,-3,-3,-3,6,0,13,-8,5);
    faceta(medio,-3,-3,5,-5,5,4,0,11,-3,6);
    faceta(luz, -8,-6,0,-13,8,-6,-3,-3);
    faceta('#fff', -8,-6,0,-13,-3,-3,-3,3);
    faceta(luz, 8,-6,8,5,0,13,5,4);
    faceta('#fff9', -3,3,5,-4,5,-1,-3,6);
    g.restore();
  }
  if (grupo) {
    prisma(8,20,-0.56,0.62);
    prisma(24,20,0.56,0.62);
  }
  prisma(16,16,0,1);
  return c;
}

// Agrupar en coordenadas del mapa evita que los montones salten al mover
// la cámara. El motor mantiene cada unidad, su posición, valor y bonificaciones.
export function agruparGemas(gemas, x, y, w, h, grupos) {
  grupos.clear();
  for (const e of gemas) {
    if (Math.abs(e.x - x) > w / 2 + 10 || Math.abs(e.y - y) > h / 2 + 10) continue;
    const celda = Math.floor(e.x / 26) + Math.floor(e.y / 26) * 65536;
    const grupo = grupos.get(celda);
    if (grupo) {
      grupo.x += e.x;
      grupo.y += e.y;
      grupo.n += e.n;
      grupo.cantidad++;
    } else grupos.set(celda, { x:e.x, y:e.y, n:e.n, cantidad:1, origen:e });
  }
  return grupos;
}
const grupos = new Map();
let joyas;
export function pintarGemas(g, j, w, h) {
  if (!j.gemas.length) return;
  joyas ??= [
    ['#185fc8','#189def','#3ddafa','#94fffe'],
    ['#5127af','#8052fa','#b896ff','#ecddff'],
    ['#8d155f','#e42f83','#ff75af','#ffd6e8'],
  ].flatMap((paleta) => [cristal(paleta,false), cristal(paleta,true)]);
  agruparGemas(j.gemas,j.x,j.y,w,h,grupos);
  g.save();
  g.globalAlpha = Math.max(0.62, 0.97 - grupos.size * 0.003);
  for (const p of grupos.values()) {
    // Conservar el primer cristal como ancla evita dibujar una cuadrícula
    // cuando toda la pantalla está cubierta. El resto desplaza su centro.
    const x = Math.round(p.origen.x * 0.58 + (p.x / p.cantidad) * 0.42);
    const y = Math.round(p.origen.y * 0.58 + (p.y / p.cantidad) * 0.42);
    const grado = p.n >= 15 ? 2 : p.n >= 3 ? 1 : 0;
    const varios = p.cantidad >= 3;
    const lado = (varios ? 10 : 8) + grado;
    g.drawImage(joyas[2*grado + Number(varios)], x - lado/2, y - lado/2, lado, lado);
  }
  g.restore();
}
