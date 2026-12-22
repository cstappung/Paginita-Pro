/* Los efectos de Chain Reaction: un lienzo encima del tablero.
 *
 * El tablero (celdas y orbes quietos) sigue siendo el SVG de `cadena.js`;
 * aquí solo se pinta lo que dura un momento: orbes en vuelo con su estela,
 * chispas, anillos de choque, rayos y la rejilla mientras se ondula. No
 * decide nada del juego: recibe celdas y colores, y promete avisar cuando
 * los orbes aterrizan.
 *
 * - **El bucle solo corre mientras hay algo vivo.** Entre jugadas no hay
 *   `requestAnimationFrame` ni lienzo que repintar.
 * - **La rejilla la pinta el lienzo solo durante la reacción** (el SVG
 *   esconde la suya con `.jg-cr-viva`): cada explosión es una onda que
 *   empuja los puntos de las líneas hacia fuera, y doblar un `path` del
 *   SVG en cada fotograma sería rehacerlo entero.
 * - **Se mide y se baja sola.** Si el equipo no llega a unos 35 cuadros por
 *   segundo, `calidad` baja: menos chispas y un lienzo más pequeño.
 * - **«Reducir movimiento»** deja los orbes en vuelo (cuentan la jugada) y
 *   quita sacudidas, ondulación, destellos y casi todas las chispas.
 */

const TAU = Math.PI * 2;
const VEL_ONDA = 950;       // lo rápido que se abre una onda por la rejilla, en unidades/s
const MAX_VIVAS = 900;
const MAX_ONDAS_REJ = 12;

const azar = (a, b) => a + Math.random() * (b - a);
const acota = (v, a, b) => Math.max(a, Math.min(b, v));

function canales(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex, a) => { const [r, g, b] = canales(hex); return `rgba(${r},${g},${b},${a})`; };
function mezcla(hex, k) {          // k > 0 aclara hacia el blanco, k < 0 oscurece
  const f = v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k));
  const [r, g, b] = canales(hex);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

/* Cuánto mueve una onda un punto que está a `d` de su centro, `t` segundos
   después de nacer. Positivo empuja hacia fuera. Es pura: la mira el test. */
export function empuje(d, t, fuerza) {
  if (t < 0 || t > 1.4) return 0;
  const f = (d - VEL_ONDA * t) / 75;
  return fuerza * Math.exp(-3.4 * t) * Math.exp(-f * f);
}

/* El nombre de la cadena según las ondas que lleva: sube por escalones. */
export const GRITOS = [[15, "¡SUPERNOVA!"], [11, "¡DEVASTADOR!"], [8, "¡IMPARABLE!"], [5, "¡BRUTAL!"], [3, "¡TREMENDO!"], [2, "Cadena"], [0, "¡Boom!"]];
export const gritoDe = n => GRITOS.find(([m]) => n >= m)[1];
/* De 0 a 1: lo caliente que va la reacción. Manda en temblor, luz y chispas. */
export const calorDe = n => acota(n / 14, 0, 1);

export function crearFx({ lienzo, svg, camara, S, M, R }) {
  const g = lienzo.getContext("2d");
  const quieto = () => { try { return matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (e) { return false; } };
  let filas = 0, cols = 0, k = 1, ox = 0, oy = 0;
  let calidad = 1, lentos = 0;
  let raf = 0, antes = 0, reloj = 0, ritmo = 1, muerto = false, sobrio = false;
  let vivas = [], anillos = [], luces = [], rayos = [], vuelos = [], ondas = [], tirones = [];
  let tinte = "#8a97a3", trauma = 0, golpe = 0;

  /* ---------- medidas ---------- */
  /* Se mide antes de cada animación, con la cámara quieta: en pantalla
     completa la sala lleva un `zoom` y el tablero cambia de tamaño. */
  let medida = "";
  function mide(f, c, soloSiCambio) {
    /* A mitad de cadena se vuelve a medir solo si la sala cambió de tamaño
       (pantalla completa, giro del teléfono): medir endereza la cámara. */
    const m = lienzo.clientWidth + "x" + lienzo.clientHeight + ":" + f + "x" + c + ":" + calidad.toFixed(1);
    if (soloSiCambio && m === medida) return true;
    medida = m;
    filas = f; cols = c;
    camara.style.transform = "";
    const rl = lienzo.getBoundingClientRect(), rs = svg().getBoundingClientRect();
    if (!rl.width || !rs.width) return false;
    let e = Math.min(2, window.devicePixelRatio || 1) * (calidad < 0.5 ? 0.45 : calidad < 1 ? 0.65 : 1);
    e *= Math.min(1, Math.sqrt(2.4e6 / (rl.width * rl.height * e * e)));
    const w = Math.round(rl.width * e), h = Math.round(rl.height * e);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    const W = M * 2 + cols * S, H = M * 2 + filas * S;
    const esc = Math.min(rs.width / W, rs.height / H);
    k = esc * e;
    ox = (rs.left - rl.left + (rs.width - W * esc) / 2) * e;
    oy = (rs.top - rl.top + (rs.height - H * esc) / 2) * e;
    sobrio = quieto();
    return true;
  }
  const cx = i => M + (i % cols) * S + S / 2;
  const cy = i => M + Math.floor(i / cols) * S + S / 2;

  /* ---------- sellos: el brillo y el orbe se pintan una vez por color ---------- */
  const sellos = {};
  function sello(tipo, color) {
    const id = tipo + color;
    if (sellos[id]) return sellos[id];
    const c = document.createElement("canvas"), T = 128, m = T / 2;
    c.width = c.height = T;
    const x = c.getContext("2d");
    let gr;
    if (tipo === "luz") {
      gr = x.createRadialGradient(m, m, 0, m, m, m);
      gr.addColorStop(0, rgba(color, 1)); gr.addColorStop(0.18, rgba(color, 0.62));
      gr.addColorStop(0.45, rgba(color, 0.18)); gr.addColorStop(1, rgba(color, 0));
      x.fillStyle = gr; x.fillRect(0, 0, T, T);
    } else {
      const r = m - 3;
      gr = x.createRadialGradient(m - r * 0.3, m - r * 0.38, r * 0.05, m, m, r);
      gr.addColorStop(0, "#fff"); gr.addColorStop(0.24, mezcla(color, 0.45));
      gr.addColorStop(0.66, color); gr.addColorStop(1, mezcla(color, -0.55));
      x.fillStyle = gr; x.beginPath(); x.arc(m, m, r, 0, TAU); x.fill();
    }
    return (sellos[id] = c);
  }
  function luz(x, y, r, color, a) {
    if (a <= 0.004 || r <= 0) return;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(sello("luz", color), x - r, y - r, r * 2, r * 2);
  }

  /* ---------- lo que se puede echar al aire ---------- */
  const cupo = n => Math.round(n * calidad * (sobrio ? 0.2 : 1));
  function chispa(x, y, ang, vel, vida, color, tam = 2.6, roce = 3.2) {
    if (vivas.length >= MAX_VIVAS * calidad) return;
    vivas.push({ t: 0, vida, x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, color, tam, roce, tipo: 0 });
  }
  function brasa(x, y, vel, vida, color, tam) {
    if (vivas.length >= MAX_VIVAS * calidad) return;
    const a = azar(0, TAU);
    vivas.push({ t: 0, vida, x, y, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel - 30, color, tam, roce: 1.6, tipo: 1 });
  }
  function trozo(x, y, ang, vel, vida, color, tam) {
    if (vivas.length >= MAX_VIVAS * calidad) return;
    vivas.push({ t: 0, vida, x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, color, tam, roce: 2.4, tipo: 2, giro: azar(0, TAU), vg: azar(-14, 14), forma: azar(0.5, 1) });
  }
  const anillo = (x, y, r0, r1, vida, color, ancho, dem = 0) => anillos.push({ t: -dem, vida, x, y, r0, r1, color, ancho });
  const foco = (x, y, r, vida, color, a, dem = 0) => luces.push({ t: -dem, vida, x, y, r, color, a });
  function onda(x, y, fuerza, dem = 0) {
    if (sobrio) return;
    ondas.push({ t: -dem, x, y, f: fuerza });
    if (ondas.length > MAX_ONDAS_REJ) ondas.shift();
  }
  function rayo(x0, y0, x1, y1, color, vida = 0.22) {
    if (sobrio) return;
    rayos.push({ t: 0, vida, x0, y0, x1, y1, color, sem: Math.random() * 1000 });
  }
  function sacude(v) { if (!sobrio) trauma = Math.min(1, trauma + v); }
  function empuja(v) { if (!sobrio) golpe = Math.max(golpe, v); }

  /* ---------- las escenas ---------- */
  /* El orbe cae del cielo sobre la celda. */
  function cae(i, color, dur) {
    const x = cx(i), y = cy(i);
    return vuela([{ x0: x + 70, y0: y - 330, x1: x, y1: y, cae: true }], color, dur).then(() => {
      anillo(x, y, 10, 74, 0.45, color, 7);
      foco(x, y, 105, 0.4, color, 0.8);
      onda(x, y, 11);
      for (let n = cupo(16); n--;) chispa(x, y, azar(0, TAU), azar(120, 430), azar(0.25, 0.5), color, 2.2, 4);
      arranca();
    });
  }

  /* Antes del primer estallido la celda aspira: chispas hacia dentro y la
     rejilla que se hunde. */
  function carga(celdas, color, dur) {
    for (const i of celdas) {
      const x = cx(i), y = cy(i), s = dur / 1000;
      for (let n = cupo(26); n--;) {
        const a = azar(0, TAU), r = azar(70, 150), v = azar(0.6, 1) * s;
        vivas.push({ t: -(s - v), vida: v, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, x1: x, y1: y, color, tam: azar(1.8, 3.2), tipo: 3 });
      }
      anillo(x, y, 120, 14, s, color, 4);
      foco(x, y, 80, s * 1.3, color, 0.9);
      if (!sobrio) tirones.push({ t: 0, vida: s, x, y, f: 26 });
    }
    arranca();
  }

  /* Una onda de la reacción: estallan todas estas celdas a la vez. `n` es
     el número de onda; con él crece todo. */
  function estalla(celdas, color, n) {
    const calor = calorDe(n), muchas = celdas.length;
    const por = Math.max(7, Math.round((26 + calor * 26) / Math.sqrt(muchas)));
    let k0 = 0;
    for (const i of celdas) {
      const x = cx(i), y = cy(i);
      foco(x, y, 120 + calor * 60, 0.42, color, 0.95);
      if (!sobrio) foco(x, y, 52 + calor * 16, 0.2, "#ffffff", 0.9);
      anillo(x, y, 16, 100 + calor * 70, 0.5, color, 10 + calor * 6);
      if (muchas < 7) anillo(x, y, 8, 62 + calor * 40, 0.34, "#ffffff", 4, 0.03);
      if (k0++ < 5) onda(x, y, (15 + calor * 16) / Math.pow(Math.min(muchas, 5), 0.35));
      for (let c = cupo(por); c--;) chispa(x, y, azar(0, TAU), azar(180, 620 + calor * 380), azar(0.3, 0.75), Math.random() < 0.25 ? "#ffffff" : color, azar(1.8, 3.6));
      for (let c = cupo(por / 4); c--;) brasa(x, y, azar(20, 130), azar(0.6, 1.3), color, azar(5, 11));
    }
    /* Desde la tercera onda, las celdas que estallan se lanzan rayos. */
    if (n >= 3) {
      for (let c = Math.min(8, celdas.length - 1, cupo(8)); c > 0; c--) {
        const a = celdas[(Math.random() * muchas) | 0], b = celdas[(Math.random() * muchas) | 0];
        if (a !== b) rayo(cx(a), cy(a), cx(b), cy(b), color);
      }
    }
    sacude(0.16 + calor * 0.26 + Math.min(0.16, muchas * 0.02));
    empuja(0.008 + calor * 0.02);
    arranca();
  }

  /* La celda cambia de dueño: el color de antes salta en pedazos. */
  function conquista(i, viejo, nuevo) {
    const x = cx(i), y = cy(i);
    for (let c = cupo(11); c--;) trozo(x, y, azar(0, TAU), azar(90, 380), azar(0.4, 0.85), viejo, azar(5, 11));
    foco(x, y, 78, 0.34, nuevo, 0.75);
    cuadros.push({ t: 0, vida: 0.5, x, y, color: nuevo });
    arranca();
  }
  let cuadros = [];

  /* Los orbes salen hacia sus vecinas dando un salto hacia la cámara.
     Resuelve cuando aterrizan; el temporizador es por si el navegador deja
     de dar fotogramas (pestaña al fondo). */
  function vuela(lista, color, dur) {
    return new Promise(res => {
      let hecho = false;
      const tanda = { t: 0, vida: dur / 1000, lista, color, fin() { if (!hecho) { hecho = true; clearTimeout(seguro); res(); } } };
      const seguro = setTimeout(() => { vuelos = vuelos.filter(v => v !== tanda); tanda.fin(); }, dur / Math.max(0.2, ritmo) + 300);
      vuelos.push(tanda);
      arranca();
    });
  }
  const saltos = (celdas, vecinas) => {
    const l = [];
    for (const i of celdas) for (const v of vecinas(i)) l.push({ x0: cx(i), y0: cy(i), x1: cx(v), y1: cy(v) });
    return l;
  };

  /* La reacción que gana la partida: todo se recoge en el centro y revienta. */
  function implosion(x, y, color, dur) {
    const s = dur / 1000, lejos = Math.hypot(cols, filas) * S * 0.6;
    for (let n = cupo(150); n--;) {
      const a = azar(0, TAU), r = azar(lejos * 0.3, lejos), v = azar(0.5, 1) * s;
      vivas.push({ t: -(s - v), vida: v, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, x1: x, y1: y, color: Math.random() < 0.3 ? "#ffffff" : color, tam: azar(2, 4.4), tipo: 3 });
    }
    anillo(x, y, lejos, 20, s, color, 8);
    anillo(x, y, lejos * 0.7, 10, s * 0.8, "#ffffff", 3, s * 0.2);
    foco(x, y, 210, s * 1.4, color, 1);
    if (!sobrio) tirones.push({ t: 0, vida: s, x, y, f: 90, ancho: 330 });
    arranca();
  }
  function supernova(x, y, color) {
    const lejos = Math.hypot(cols, filas) * S;
    foco(x, y, lejos * 0.75, 0.9, color, sobrio ? 0.3 : 0.85);
    if (!sobrio) foco(x, y, 300, 0.4, "#ffffff", 0.95);
    for (let c = 0; c < 4; c++) {
      anillo(x, y, 20, lejos * (0.95 - c * 0.12), 1.1 - c * 0.1, c % 2 ? "#ffffff" : color, 26 - c * 5, c * 0.11);
      onda(x, y, 58 - c * 10, c * 0.13);
    }
    if (!sobrio) haces = { t: 0, vida: 1.9, x, y, color, r: lejos };
    for (let c = cupo(260); c--;) chispa(x, y, azar(0, TAU), azar(240, 1700), azar(0.5, 1.5), Math.random() < 0.3 ? "#ffffff" : color, azar(2, 5), 2.1);
    for (let c = cupo(60); c--;) brasa(x, y, azar(60, 420), azar(1, 2.1), color, azar(7, 17));
    sacude(1); empuja(0.055);
    arranca();
  }
  let haces = null;
  /* Fuegos artificiales sobre el tablero ya conquistado. */
  function fuego(i, color) {
    const x = cx(i), y = cy(i), n = cupo(44), m = cupo(22);
    foco(x, y, 190, 0.6, color, 0.95);
    if (!sobrio) foco(x, y, 60, 0.2, "#ffffff", 0.9);
    anillo(x, y, 8, 130, 0.55, color, 6);
    for (let c = 0; c < n; c++) chispa(x, y, (c + azar(-0.3, 0.3)) / n * TAU, azar(560, 760), azar(0.7, 1.15), color, 3.6, 2.7);
    for (let c = 0; c < m; c++) chispa(x, y, c / m * TAU, azar(260, 340), azar(0.6, 0.9), c % 2 ? "#ffe9a8" : "#ffffff", 3, 2.7);
    for (let c = cupo(8); c--;) brasa(x, y, azar(40, 190), azar(0.8, 1.4), color, azar(6, 12));
    onda(x, y, 12);
    arranca();
  }

  /* ---------- el bucle ---------- */
  const hayAlgo = () => vivas.length || anillos.length || luces.length || rayos.length || vuelos.length || ondas.length || tirones.length || cuadros.length || haces || trauma > 0.01 || golpe > 0.001 || dentro;
  let dentro = false;      // la reacción sigue: la rejilla la pinta el lienzo aunque esté quieta
  function arranca() {
    if (raf || muerto) return;
    antes = performance.now();
    raf = requestAnimationFrame(paso);
  }
  const vive = (l, dt) => { let j = 0; for (const o of l) { o.t += dt; if (o.t < o.vida) l[j++] = o; } l.length = j; };

  function paso(ahora) {
    raf = 0;
    if (muerto) return;
    /* Tiempo de verdad, no cuadros: en un equipo lento la cadena se ve a
       saltos, pero dura lo mismo. */
    const real = Math.min(0.25, Math.max(0, (ahora - antes) / 1000));
    if (ahora - antes > 29 && ahora - antes < 400) { lentos += ahora - antes > 55 ? 3 : 1; if (lentos > 14 && calidad > 0.45) { calidad -= 0.3; lentos = 0; } } else if (lentos > 0) lentos -= 0.5;
    antes = ahora;
    const dt = real * ritmo;
    reloj += dt;

    const llegan = [];
    for (const v of vuelos) { v.t += dt; if (v.t >= v.vida) llegan.push(v); }
    vive(anillos, dt); vive(luces, dt); vive(rayos, dt); vive(cuadros, dt); vive(tirones, dt); vive(vivas, dt);
    { let j = 0; for (const o of ondas) { o.t += dt; if (o.t < 0.95) ondas[j++] = o; } ondas.length = j; }
    if (haces) { haces.t += dt; if (haces.t >= haces.vida) haces = null; }
    for (const p of vivas) {
      if (p.tipo === 3) continue;
      const r = Math.exp(-p.roce * dt);
      p.vx *= r; p.vy *= r; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.tipo === 2) { p.vy += 520 * dt; p.giro += p.vg * dt; }
    }
    pinta();
    mueveCamara(real);

    if (llegan.length) {
      vuelos = vuelos.filter(v => !llegan.includes(v));
      for (const v of llegan) v.fin();
    }
    if (hayAlgo()) { if (!raf) raf = requestAnimationFrame(paso); }
    else limpia();
  }

  function mueveCamara(dt) {
    trauma = Math.max(0, trauma - dt * 1.7);
    golpe *= Math.exp(-7 * dt);
    if (trauma < 0.01 && golpe < 0.001) { camara.style.transform = ""; return; }
    const f = trauma * trauma, t = antes / 1000;
    const x = f * 15 * Math.sin(t * 61) + f * 6 * Math.sin(t * 97 + 1), y = f * 13 * Math.sin(t * 71 + 2) + f * 6 * Math.sin(t * 113);
    camara.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(f * 1.3 * Math.sin(t * 53 + 4)).toFixed(3)}deg) scale(${(1 + golpe).toFixed(4)})`;
  }

  /* La rejilla, punto a punto cada cuarto de celda. */
  function pintaRejilla() {
    const mueve = ondas.length || tirones.length;
    const frio = new Path2D(), caliente = [new Path2D(), new Path2D(), new Path2D()];
    const px = [0, 0, 0];
    const dobla = (x, y) => {
      let dx = 0, dy = 0;
      for (const o of ondas) {
        const ax = x - o.x, ay = y - o.y, d = Math.hypot(ax, ay) || 1, e = empuje(d, o.t, o.f);
        dx += ax / d * e; dy += ay / d * e;
      }
      for (const o of tirones) {
        const ax = x - o.x, ay = y - o.y, d = Math.hypot(ax, ay) || 1, an = o.ancho || 120, u = o.t / o.vida;
        const e = Math.min(d * 0.8, o.f * u * u * Math.exp(-(d * d) / (an * an)) * Math.min(1, d / 40));
        dx -= ax / d * e; dy -= ay / d * e;
      }
      px[0] = x + dx; px[1] = y + dy; px[2] = Math.hypot(dx, dy);
      return px;
    };
    const linea = (x0, y0, x1, y1, n) => {
      if (!mueve) { frio.moveTo(x0, y0); frio.lineTo(x1, y1); return; }
      let a = dobla(x0, y0), ux = a[0], uy = a[1];
      frio.moveTo(ux, uy);
      for (let s = 1; s <= n; s++) {
        a = dobla(x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n);
        frio.lineTo(a[0], a[1]);
        const c = a[2] > 9 ? 2 : a[2] > 5 ? 1 : a[2] > 2 ? 0 : -1;      // cuanto más se dobla, más brilla
        if (c >= 0) { caliente[c].moveTo(ux, uy); caliente[c].lineTo(a[0], a[1]); }
        ux = a[0]; uy = a[1];
      }
    };
    const X = M + cols * S, Y = M + filas * S;
    for (let c = 0; c <= cols; c++) linea(M + c * S, M, M + c * S, Y, filas * 4);
    for (let f = 0; f <= filas; f++) linea(M, M + f * S, X, M + f * S, cols * 4);
    g.globalAlpha = 0.16; g.strokeStyle = tinte; g.lineWidth = 8; g.stroke(frio);
    g.globalAlpha = 0.6; g.lineWidth = 2; g.stroke(frio);
    if (mueve) caliente.forEach((c, q) => {
      g.strokeStyle = mezcla(tinte, 0.2 + q * 0.2);
      g.globalAlpha = 0.1 + q * 0.09; g.lineWidth = 9; g.stroke(c);
      g.globalAlpha = 0.3 + q * 0.28; g.lineWidth = 2 + q * 0.4; g.stroke(c);
    });
  }

  function pintaRayo(r) {
    const a = 1 - r.t / r.vida, d = Math.hypot(r.x1 - r.x0, r.y1 - r.y0), n = Math.max(3, Math.round(d / 26));
    const nx = -(r.y1 - r.y0) / d, ny = (r.x1 - r.x0) / d, cuadro = Math.floor(r.t * 28);
    g.beginPath(); g.moveTo(r.x0, r.y0);
    for (let s = 1; s < n; s++) {
      const q = Math.sin((s * 12.9898 + cuadro * 78.233 + r.sem) * 437.5) * Math.min(26, d * 0.16), u = s / n;
      g.lineTo(r.x0 + (r.x1 - r.x0) * u + nx * q, r.y0 + (r.y1 - r.y0) * u + ny * q);
    }
    g.lineTo(r.x1, r.y1);
    g.globalAlpha = a * 0.4; g.strokeStyle = r.color; g.lineWidth = 11; g.stroke();
    g.globalAlpha = a; g.strokeStyle = mezcla(r.color, 0.75); g.lineWidth = 2.6; g.stroke();
  }

  function pintaVuelo(v) {
    const u = acota(v.t / v.vida, 0, 1), sigue = calidad > 0.7 ? 9 : 5;
    const donde = (b, w) => {
      const e = b.cae ? w * w : 1 - Math.pow(1 - w, 2.4);
      return [b.x0 + (b.x1 - b.x0) * e, b.y0 + (b.y1 - b.y0) * e];
    };
    for (const b of v.lista) {
      for (let s = sigue; s >= 1; s--) {
        const w = u - s * (b.cae ? 0.05 : 0.055);
        if (w < 0) continue;
        const [x, y] = donde(b, w), c = 1 - s / (sigue + 1);
        luz(x, y, R * (0.7 + 1.15 * c), v.color, 0.5 * c);
      }
    }
    const salto = sobrio ? 0 : Math.sin(u * Math.PI);
    for (const b of v.lista) {
      const [x, y] = donde(b, u), r = R * (b.cae ? 1.9 - 0.9 * u : 0.85 + 0.6 * salto);
      luz(x, y, r * 2.3, v.color, 0.6);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.drawImage(sello("orbe", v.color), x - r, y - r, r * 2, r * 2);
      g.globalCompositeOperation = "lighter";
    }
  }

  function pinta() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.clearRect(0, 0, lienzo.width, lienzo.height);
    g.setTransform(k, 0, 0, k, ox, oy);
    g.lineCap = "round"; g.lineJoin = "round";
    g.globalCompositeOperation = "lighter";

    if (haces) {
      const u = haces.t / haces.vida, a = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.3;
      g.save(); g.translate(haces.x, haces.y); g.rotate(haces.t * 0.5);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, haces.r);
      gr.addColorStop(0, rgba(haces.color, 1)); gr.addColorStop(1, rgba(haces.color, 0));
      g.fillStyle = gr; g.globalAlpha = Math.max(0, a);
      g.beginPath();
      for (let s = 0; s < 14; s++) {
        const q = s / 14 * TAU, an = s % 2 ? 0.075 : 0.13;
        g.moveTo(0, 0); g.lineTo(Math.cos(q - an) * haces.r, Math.sin(q - an) * haces.r); g.lineTo(Math.cos(q + an) * haces.r, Math.sin(q + an) * haces.r); g.closePath();
      }
      g.fill(); g.restore();
    }
    for (const c of cuadros) {
      const u = c.t / c.vida, l = S * (0.35 + 0.65 * Math.min(1, u * 3.2)) - 4;
      g.globalAlpha = 0.5 * (1 - u) * (1 - u); g.fillStyle = c.color;
      g.fillRect(c.x - l / 2, c.y - l / 2, l, l);
    }
    const rej = dentro || ondas.length > 0;
    verRejilla(rej);
    if (rej) pintaRejilla();
    for (const l of luces) if (l.t >= 0) { const u = l.t / l.vida; luz(l.x, l.y, l.r * (0.7 + 0.5 * u), l.color, l.a * (1 - u) * (1 - u)); }
    for (const a of anillos) {
      if (a.t < 0) continue;
      const u = a.t / a.vida, e = 1 - Math.pow(1 - u, 2.6), r = a.r0 + (a.r1 - a.r0) * e, crece = a.r1 > a.r0;
      const al = crece ? 1 - u : u;
      g.beginPath(); g.arc(a.x, a.y, Math.max(1, r), 0, TAU);
      g.strokeStyle = a.color;
      g.globalAlpha = al * 0.28; g.lineWidth = a.ancho * 2.6 * (crece ? 1 - u * 0.6 : 1); g.stroke();
      g.globalAlpha = al * 0.95; g.lineWidth = Math.max(0.6, a.ancho * (crece ? 1 - u * 0.85 : 0.6)); g.stroke();
    }
    for (const r of rayos) pintaRayo(r);
    for (const p of vivas) {
      if (p.t < 0) continue;
      const u = p.t / p.vida;
      if (p.tipo === 0) {
        g.globalAlpha = 1 - u * u; g.strokeStyle = p.color; g.lineWidth = p.tam * (1 - u * 0.6);
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); g.stroke();
      } else if (p.tipo === 1) luz(p.x, p.y, p.tam * (1.4 - u), p.color, (1 - u) * 0.9);
      else if (p.tipo === 3) {
        const e = u * u, x = p.x + (p.x1 - p.x) * e, y = p.y + (p.y1 - p.y) * e, e2 = Math.max(0, u - 0.09) ** 2;
        g.globalAlpha = Math.min(1, u * 2.4); g.strokeStyle = p.color; g.lineWidth = p.tam;
        g.beginPath(); g.moveTo(x, y); g.lineTo(p.x + (p.x1 - p.x) * e2, p.y + (p.y1 - p.y) * e2); g.stroke();
      }
    }
    for (const v of vuelos) pintaVuelo(v);
    /* Los pedazos del color vencido van opacos y encima: son materia, no luz. */
    g.globalCompositeOperation = "source-over";
    for (const p of vivas) {
      if (p.tipo !== 2) continue;
      const u = p.t / p.vida, r = p.tam * (1 - u * 0.5), co = Math.cos(p.giro) * r, si = Math.sin(p.giro) * r;
      g.globalAlpha = Math.min(1, (1 - u) * 2); g.fillStyle = p.color;
      g.beginPath(); g.moveTo(p.x + co, p.y + si); g.lineTo(p.x - si * p.forma, p.y + co * p.forma); g.lineTo(p.x - co * 0.8, p.y - si * 0.5); g.closePath(); g.fill();
    }
    g.globalAlpha = 1;
  }

  /* Una sola rejilla a la vez: mientras la pinta el lienzo, el SVG calla la suya. */
  function verRejilla(mia) { const s = svg(); if (s) s.classList.toggle("jg-cr-viva", mia); }
  function limpia() {
    verRejilla(false);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, lienzo.width, lienzo.height);
    camara.style.transform = "";
  }
  /* Corta lo que haya: llegó otra jugada o se cierra la sala. Con `suave`
     se deja morir lo que ya está en el aire (chispas, anillos). */
  function corta(suave) {
    for (const v of vuelos) v.fin();
    vuelos = []; dentro = false; ritmo = 1;
    if (suave) return;
    if (raf) cancelAnimationFrame(raf);
    raf = 0; trauma = 0; golpe = 0; haces = null;
    vivas = []; anillos = []; luces = []; rayos = []; ondas = []; tirones = []; cuadros = [];
    limpia();
  }

  return {
    mide, cae, carga, estalla, conquista, vuela, saltos, implosion, supernova, fuego, corta,
    centro: celdas => [celdas.reduce((s, i) => s + cx(i), 0) / celdas.length, celdas.reduce((s, i) => s + cy(i), 0) / celdas.length],
    distancia: (i, x, y) => Math.hypot(cx(i) - x, cy(i) - y),
    empieza(color) { tinte = color; dentro = true; arranca(); },
    tinte(color) { tinte = color; },
    ritmo(v) { ritmo = v; },
    destruir() { corta(); muerto = true; }
  };
}
