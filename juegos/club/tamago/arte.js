/* El dibujo de PRO TAMAGO GAME: los once huevos, sus caras, el corral y el
   nido. Todo es canvas 2D hecho a mano (sin imágenes que descargar).

   Qué hace: dibuja cada huevo UNA vez en un lienzo aparte (el «sprite») y en
   cada cuadro solo lo copia girado; la cara se dibuja encima en vivo porque
   cambia (parpadea, se asusta, se ríe).
   Por qué así: pintar degradados y manchas de 60 huevos 60 veces por segundo
   hundiría un teléfono barato; copiar un dibujo ya hecho casi no cuesta. */
(function (root) {
  'use strict';
  const M = root.TamagoMotor;

  /* El aspecto de cada huevo: color claro, color base, color de sombra y dibujo. */
  const PIEL = [
    { c: ['#fff6df', '#f1dcae', '#b9945a'], dibujo: 'pecas', tinta: '#5d3d1e' },   // codorniz
    { c: ['#c99a8b', '#8d4f4a', '#4d2429'], dibujo: 'brillo', tinta: '#2c1012' },  // perdiz (chocolate)
    { c: ['#ffffff', '#eef0fa', '#aeb4d2'], dibujo: 'liso', tinta: '#7a7f9e' },    // paloma
    { c: ['#ffd9ad', '#e89a5b', '#a35a2b'], dibujo: 'poros', tinta: '#7c3f1a' },   // gallina
    { c: ['#d9fbf6', '#6fd6cb', '#25867f'], dibujo: 'nubes', tinta: '#146a64' },   // araucana
    { c: ['#f1ffc2', '#a9dc3c', '#537d0c'], dibujo: 'rayas', tinta: '#3f6606' },   // pato (verde lima)
    { c: ['#7fc9a6', '#1f7a5c', '#0a3b30'], dibujo: 'grano', tinta: '#b8f0d2' },   // emú
    { c: ['#fff4f8', '#f6b8cf', '#b96588'], dibujo: 'lunares', tinta: '#fff' },    // avestruz
    { c: ['#d7c1ff', '#8d62d9', '#46297e'], dibujo: 'manchas', tinta: '#5cf2b0' }, // dinosaurio
    { c: ['#ff9d7a', '#e5352f', '#6d0d18'], dibujo: 'escamas', tinta: '#ffd15a' }, // dragón
    { c: ['#fffbe0', '#ffc928', '#9a5b00'], dibujo: 'oro', tinta: '#fff6c2' }      // oro
  ];

  /* El contorno del huevo, centrado en (0,0), con medio alto r: la envolvente
     de un círculo grande abajo y uno chico arriba (la misma forma que choca). */
  function contorno(g, r) {
    g.beginPath();
    g.moveTo(0, -r);                                                        // la punta
    g.bezierCurveTo(0.47 * r, -r, 0.8 * r, -0.32 * r, 0.8 * r, 0.22 * r);   // costado derecho, hasta lo más ancho
    g.bezierCurveTo(0.8 * r, 0.7 * r, 0.47 * r, r, 0, r);                   // la base redonda
    g.bezierCurveTo(-0.47 * r, r, -0.8 * r, 0.7 * r, -0.8 * r, 0.22 * r);   // costado izquierdo
    g.bezierCurveTo(-0.8 * r, -0.32 * r, -0.47 * r, -r, 0, -r);
    g.closePath();
  }

  // Azar fijo para que las manchas salgan igual siempre.
  const azarDe = n => M.rng(1234 + n * 77);

  /* Dibuja el cuerpo de un huevo (sin cara) en el contexto g, centrado. */
  function cuerpo(g, t, r) {
    const P = PIEL[t], [claro, base, sombra] = P.c, az = azarDe(t);
    // Cuernos y púas se pintan ANTES del huevo: asoman por detrás y quedan pegados de verdad.
    g.lineJoin = 'round'; g.lineWidth = Math.max(1.4, r * 0.045); g.strokeStyle = sombra;
    if (t === 8) { g.fillStyle = '#5cf2b0'; for (const x of [-0.24, 0, 0.24]) { const y = x ? -0.86 : -0.95; g.beginPath(); g.moveTo((x - 0.13) * r, (y + 0.2) * r); g.lineTo(x * r, (y - 0.17) * r); g.lineTo((x + 0.13) * r, (y + 0.2) * r); g.fill(); g.stroke(); } }
    if (t === 9) { g.fillStyle = '#ffd15a'; for (const l of [-1, 1]) { g.beginPath(); g.moveTo(l * 0.16 * r, -0.82 * r); g.quadraticCurveTo(l * 0.55 * r, -1.14 * r, l * 0.66 * r, -0.98 * r); g.quadraticCurveTo(l * 0.62 * r, -0.76 * r, l * 0.48 * r, -0.62 * r); g.fill(); g.stroke(); } }
    contorno(g, r);
    const gr = g.createRadialGradient(-0.3 * r, -0.4 * r, r * 0.05, 0, 0, r * 1.25); // luz arriba a la izquierda
    gr.addColorStop(0, claro); gr.addColorStop(0.45, base); gr.addColorStop(1, sombra);
    g.fillStyle = gr; g.fill();
    g.save(); contorno(g, r); g.clip();                     // lo que sigue no se sale del huevo
    g.fillStyle = P.tinta; g.strokeStyle = P.tinta;
    const punto = (x, y, rx, ry, a) => { g.globalAlpha = a; g.beginPath(); g.ellipse(x * r, y * r, rx * r, ry * r, az() * 3, 0, 7); g.fill(); g.globalAlpha = 1; };
    if (P.dibujo === 'pecas') for (let i = 0; i < 34; i++) punto(az() * 1.6 - 0.8, az() * 2 - 1, 0.03 + az() * 0.08, 0.025 + az() * 0.06, 0.55 + az() * 0.4);
    if (P.dibujo === 'poros') for (let i = 0; i < 60; i++) punto(az() * 1.6 - 0.8, az() * 2 - 1, 0.016, 0.016, 0.45);
    if (P.dibujo === 'nubes') for (let i = 0; i < 9; i++) punto(az() * 1.6 - 0.8, az() * 2 - 1, 0.12 + az() * 0.16, 0.08 + az() * 0.1, 0.14);
    if (P.dibujo === 'grano') for (let i = 0; i < 130; i++) punto(az() * 1.7 - 0.85, az() * 2 - 1, 0.018 + az() * 0.02, 0.014, 0.35);
    if (P.dibujo === 'lunares') [[-0.5, -0.5], [0.42, -0.62], [0.62, 0.1], [-0.68, 0.16], [-0.34, 0.76], [0.36, 0.72], [0.02, -0.92]].forEach(([x, y]) => punto(x, y, 0.11, 0.11, 0.85));
    if (P.dibujo === 'manchas') for (let i = 0; i < 11; i++) punto(az() * 1.6 - 0.8, az() * 2 - 1, 0.07 + az() * 0.15, 0.05 + az() * 0.11, 0.8);
    if (P.dibujo === 'rayas') {                              // dos zigzags
      g.lineWidth = r * 0.07; g.lineJoin = 'round'; g.globalAlpha = 0.75;
      for (const y of [-0.52, 0.62]) {
        g.beginPath();
        for (let i = 0; i <= 12; i++) g[i ? 'lineTo' : 'moveTo']((-0.9 + i * 0.15) * r, (y + (i % 2 ? 0.1 : -0.02)) * r);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (P.dibujo === 'escamas') {                            // arcos en filas
      g.lineWidth = r * 0.03; g.globalAlpha = 0.65;
      for (let f = -5; f <= 5; f++) for (let c = -5; c <= 5; c++) {
        g.beginPath(); g.arc((c * 0.24 + (f & 1) * 0.12) * r, f * 0.2 * r, r * 0.125, 0.15, Math.PI - 0.15); g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (P.dibujo === 'oro') {                                // banda con joyas, como un huevo de Pascua de lujo
      g.globalAlpha = 0.9; g.lineWidth = r * 0.05;
      for (const y of [0.5, 0.76]) { g.beginPath(); g.ellipse(0, y * r - 0.12 * r, r * 0.86, r * 0.12, 0, 0, Math.PI); g.stroke(); }
      ['#ff4d6d', '#4dd0ff', '#7dff9b', '#c77dff', '#ff9f1c'].forEach((col, i) => {
        g.fillStyle = col; g.beginPath(); g.arc((i - 2) * 0.3 * r, (0.63 - Math.abs(i - 2) * 0.03) * r, r * 0.065, 0, 7); g.fill();
      });
      g.globalAlpha = 1;
    }
    // Reflejo de luz arriba y rebote de luz abajo: lo que lo hace parecer redondo.
    g.globalAlpha = P.dibujo === 'brillo' ? 0.7 : 0.45; g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(-0.32 * r, -0.56 * r, 0.13 * r, 0.24 * r, 0.6, 0, 7); g.fill();
    g.globalAlpha = 0.18; g.strokeStyle = '#fff'; g.lineWidth = r * 0.1;
    g.beginPath(); g.arc(0, 0.12 * r, 0.74 * r, 0.25, 1.35); g.stroke();
    g.restore(); g.globalAlpha = 1;
    contorno(g, r);                                          // borde oscuro para que se lean separados
    g.lineWidth = Math.max(1.4, r * 0.045); g.strokeStyle = sombra; g.stroke();
    if (t === 10) {                                           // corona
      g.fillStyle = '#ffe270'; g.strokeStyle = '#9a5b00'; g.lineWidth = r * 0.025; g.beginPath();
      [[-0.3, -0.8], [-0.38, -1.1], [-0.16, -0.96], [0, -1.18], [0.16, -0.96], [0.38, -1.1], [0.3, -0.8]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * r, y * r));
      g.closePath(); g.fill(); g.stroke();
    }
  }

  const sprites = new Map();
  /* El sprite de un huevo para una escala de pantalla `px` (píxeles por unidad). */
  function sprite(t, px) {
    const clave = t + '@' + px.toFixed(2);
    let s = sprites.get(clave);
    if (s) return s;
    const r = M.TIERS[t].r, lado = Math.ceil(r * 2.5 * px);   // un poco de aire alrededor
    const c = document.createElement('canvas');
    c.width = c.height = lado;
    const g = c.getContext('2d');
    g.translate(lado / 2, lado / 2); g.scale(px, px);
    cuerpo(g, t, r);
    s = { c, lado: lado / px };                               // `lado` en unidades del juego
    sprites.set(clave, s);
    return s;
  }
  const olvida = () => sprites.clear();

  /* La cara. `humor`: 'normal', 'parpadeo', 'susto', 'preocupado', 'feliz', 'dormido'.
     (mx, my) es hacia dónde miran los ojos, entre −1 y 1. */
  function cara(g, t, r, humor, mx, my) {
    const oscuro = t === 6 || t === 8 || t === 1 || t === 9;  // sobre cáscara oscura se pone un claro detrás
    const tinta = oscuro ? '#ffeeda' : '#2a1a14';      // boca y ojos cerrados: claros sobre huevo oscuro
    const ex = 0.27 * r, ey = 0.12 * r, er = Math.max(1.6, 0.085 * r);
    g.lineCap = 'round'; g.strokeStyle = tinta; g.fillStyle = tinta;
    g.lineWidth = Math.max(1.1, r * 0.045);
    // Cachetes rosados.
    g.globalAlpha = 0.35; g.fillStyle = '#ff5c7a';
    for (const l of [-1, 1]) { g.beginPath(); g.ellipse(l * 0.47 * r, 0.29 * r, 0.12 * r, 0.075 * r, 0, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = tinta;
    for (const l of [-1, 1]) {                                // los dos ojos
      const x = l * ex;
      g.beginPath();
      if (humor === 'feliz') { g.arc(x, ey + er * 0.5, er * 1.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else if (humor === 'parpadeo' || humor === 'dormido') { g.moveTo(x - er, ey); g.quadraticCurveTo(x, ey + er * 0.7, x + er, ey); g.stroke(); }
      else {
        const grande = humor === 'susto' || humor === 'preocupado' ? 1.25 : 1;
        if (oscuro) { g.fillStyle = '#ffeeda'; g.ellipse(x + mx * er * 0.5, ey + my * er * 0.5, er * grande * 1.4, er * 1.6 * grande, 0, 0, 7); g.fill(); g.beginPath(); }   // aro claro para que el ojo se vea
        g.fillStyle = '#2a1a14';
        g.ellipse(x + mx * er * 0.5, ey + my * er * 0.5, er * grande, er * 1.2 * grande, 0, 0, 7); g.fill();
        g.fillStyle = '#fff';                                // el brillo del ojo
        g.beginPath(); g.arc(x + mx * er * 0.5 - er * 0.3, ey + my * er * 0.5 - er * 0.45, er * 0.38, 0, 7); g.fill();
        g.fillStyle = tinta;
      }
    }
    const by = 0.32 * r, bw = 0.12 * r;                       // la boca
    g.beginPath();
    if (humor === 'susto') { g.ellipse(0, by + bw * 0.2, bw * 0.55, bw * 0.75, 0, 0, 7); g.fill(); }
    else if (humor === 'preocupado') {
      g.moveTo(-bw, by + bw * 0.5); g.quadraticCurveTo(0, by - bw * 0.5, bw, by + bw * 0.5); g.stroke();
      g.fillStyle = '#7fd3ff'; g.beginPath(); g.arc(0.52 * r, -0.14 * r, 0.085 * r, 0, Math.PI); g.lineTo(0.52 * r, -0.33 * r); g.fill(); // gota de sudor
    } else if (humor === 'feliz') { g.arc(0, by - bw * 0.2, bw, 0, Math.PI); g.fill(); }
    else if (humor === 'dormido') { g.arc(0, by, bw * 0.3, 0, 7); g.stroke(); }
    else { g.moveTo(-bw * 0.8, by); g.quadraticCurveTo(0, by + bw * 0.9, bw * 0.8, by); g.stroke(); }
  }

  /* Un huevo entero en (x, y) con su giro (c, s) y escala k. */
  function huevo(g, t, x, y, c, s, k, px, humor, mx, my) {
    const sp = sprite(t, px), r = M.TIERS[t].r;
    g.save();
    g.translate(x, y); g.transform(c, s, -s, c, 0, 0); g.scale(k, k);
    g.translate(0, -M.BAJA * r);                          // (x, y) es el centro de peso; el dibujo va un poco más arriba
    g.drawImage(sp.c, -sp.lado / 2, -sp.lado / 2, sp.lado, sp.lado);
    g.rotate(-Math.atan2(s, c) * 0.65);                 // la cara se ladea, pero nunca queda de cabeza
    cara(g, t, r, humor, mx, my);
    g.restore();
  }

  /* El fondo: cielo de granja, cerros, gallinero, y el nido de madera con paja.
     Se pinta una vez en su propio lienzo. `V` es el rectángulo visible. */
  function fondo(g, V, noche) {
    const { ANCHO, ALTO, LINEA } = M;
    const cielo = g.createLinearGradient(0, V.y, 0, ALTO);
    (noche ? [[0, '#0f1740'], [0.5, '#3a2a66'], [1, '#8a4a74']] : [[0, '#3aabff'], [0.55, '#8fd6ff'], [0.76, '#d2f0ff'], [1, '#ffd9a0']]).forEach(([p, c]) => cielo.addColorStop(p, c));
    g.fillStyle = cielo; g.fillRect(V.x, V.y, V.w, V.h);
    const az = azarDe(99);
    g.fillStyle = '#fff';
    if (noche) for (let i = 0; i < 60; i++) { g.globalAlpha = 0.3 + az() * 0.7; g.beginPath(); g.arc(V.x + az() * V.w, V.y + az() * V.h * 0.6, 0.6 + az(), 0, 7); g.fill(); }
    else for (const [x, y, t] of [[60, 70, 1], [300, 140, 0.8], [180, 240, 0.6], [390, 40, 0.7]]) {
      g.globalAlpha = 0.85;
      g.beginPath();                                          // todos los círculos en un solo trazo: sin costuras
      for (const [dx, dy, r] of [[0, 0, 20], [22, -8, 24], [46, 2, 18], [22, 6, 22]]) { g.moveTo(x + (dx + r) * t, y + dy * t); g.arc(x + dx * t, y + dy * t, r * t, 0, 7); }
      g.fill();
    }
    g.globalAlpha = 1;
    // Sol o luna.
    const halo = g.createRadialGradient(390, 146, 16, 390, 146, 66);     // resplandor alrededor
    halo.addColorStop(0, noche ? 'rgba(255,240,190,.4)' : 'rgba(255,245,170,.75)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(390, 146, 66, 0, 7); g.fill();
    g.fillStyle = noche ? '#fff3c4' : '#ffe14a';
    g.beginPath(); g.arc(390, 146, 21, 0, 7); g.fill();
    if (noche) { g.fillStyle = 'rgba(190,165,110,.45)'; for (const [x, y, r] of [[383, 140, 5], [397, 153, 6.5], [398, 137, 3], [384, 157, 2.5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }   // cráteres
    // Dos filas de cerros.
    const cerro = (color, y, amp) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(V.x, V.y + V.h);
      g.lineTo(V.x, y);
      g.bezierCurveTo(V.x + V.w * 0.2, y - amp, V.x + V.w * 0.35, y + amp * 0.5, V.x + V.w * 0.55, y - amp * 0.2);
      g.bezierCurveTo(V.x + V.w * 0.75, y - amp * 0.9, V.x + V.w * 0.9, y + amp * 0.3, V.x + V.w, y - amp * 0.4);
      g.lineTo(V.x + V.w, V.y + V.h); g.fill();
      g.strokeStyle = noche ? 'rgba(190,170,255,.4)' : 'rgba(255,255,220,.65)'; g.lineWidth = 3; g.stroke();   // filo de luz en la cresta
    };
    cerro(noche ? '#2b2850' : '#a9dc84', 400, 70);
    // El gallinero sobre el cerro: paredes, techo, puerta y ventana con luz de noche.
    const caja = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const tri = (col, ...p) => { g.fillStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.fill(); };
    caja(noche ? '#4a2a44' : '#d9604a', 272, 372, 84, 58);
    tri(noche ? '#2f1a30' : '#8f3325', 262, 376, 314, 336, 366, 376);
    caja(noche ? '#241324' : '#6d2a1c', 302, 396, 24, 34);
    caja(noche ? '#ffd76a' : '#fff1cf', 281, 386, 14, 14);
    caja(noche ? '#ffd76a' : '#fff1cf', 333, 386, 14, 14);
    // Un árbol al otro lado.
    caja(noche ? '#2a1a2c' : '#8a5a30', 66, 378, 10, 46);
    g.fillStyle = noche ? '#28504a' : '#5fae48';
    for (const [x, y, rr] of [[70, 362, 27], [52, 376, 19], [90, 374, 20]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    cerro(noche ? '#231f42' : '#7cc464', 480, 55);
    // Sombra del lado derecho, para que casa y árbol tengan volumen.
    g.fillStyle = 'rgba(20,10,40,.22)'; g.fillRect(330, 377, 26, 53); g.beginPath(); g.moveTo(314, 336); g.lineTo(366, 376); g.lineTo(330, 376); g.fill();
    g.save(); g.beginPath();                                   // la silueta de la copa: tres círculos, cada uno por separado
    for (const [x, y, rr] of [[70, 362, 27], [52, 376, 19], [90, 374, 20]]) { g.moveTo(x + rr, y); g.arc(x, y, rr, 0, 7); }
    g.clip();                                                   // la sombra no se sale de las hojas
    g.beginPath(); g.ellipse(100, 388, 44, 34, -0.5, 0, 7); g.fill();
    g.fillStyle = noche ? 'rgba(150,200,190,.18)' : 'rgba(230,255,190,.45)'; g.beginPath(); g.arc(56, 352, 20, 0, 7); g.fill();   // luz arriba
    g.restore();
    // Filo de luz en el techo del gallinero y en la copa del árbol.
    g.strokeStyle = noche ? 'rgba(200,180,255,.55)' : 'rgba(255,240,200,.7)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(262, 376); g.lineTo(314, 336); g.lineTo(366, 376); g.stroke();
    g.beginPath(); g.arc(70, 362, 27, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
    // Flores desperdigadas por el pasto.
    for (let i = 0; i < 26; i++) {
      const x = V.x + az() * V.w, y = 486 + az() * 100;
      g.fillStyle = noche ? ['#6f6aa8', '#8d6a9c', '#5f8aa0'][i % 3] : ['#fff', '#ff8fab', '#ffd23f'][i % 3];
      for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.256) * 3, y + Math.sin(p * 1.256) * 3, 2.3, 0, 7); g.fill(); }
      g.fillStyle = noche ? '#b9a66a' : '#f08c00'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill();
    }
    // Una cerca a media distancia.
    g.fillStyle = noche ? '#4b3f68' : '#f3e2c0';
    for (let x = -8; x < ANCHO + 10; x += 30) { g.beginPath(); g.roundRect(x, 500, 9, 44, 4); g.fill(); }
    caja(g.fillStyle, V.x, 511, V.w, 6); caja(g.fillStyle, V.x, 528, V.w, 6);
    // Interior del nido: un poco más oscuro, para que los huevos resalten.
    // De noche la sombra empieza arriba; de día solo abajo, porque café sobre celeste se veía gris.
    const desde = noche ? LINEA - 20 : LINEA + 260;
    const sombraN = g.createLinearGradient(0, desde, 0, noche ? LINEA + 190 : ALTO);
    sombraN.addColorStop(0, noche ? 'rgba(20,12,34,0)' : 'rgba(110,66,28,0)');
    sombraN.addColorStop(1, noche ? 'rgba(20,12,34,.46)' : 'rgba(110,66,28,.16)');
    g.fillStyle = sombraN; g.fillRect(0, desde, ANCHO, ALTO - desde);
    // Paredes y piso de tablas.
    const tabla = (x, y, w, h) => {
      const m = g.createLinearGradient(x, y, x + (w < h ? w : 0), y + (w < h ? 0 : h));
      m.addColorStop(0, '#c98a4b'); m.addColorStop(0.5, '#a8672f'); m.addColorStop(1, '#7b4520');
      g.fillStyle = m; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill();
      g.strokeStyle = '#5a2f14'; g.lineWidth = 1.5; g.stroke();
    };
    tabla(-12, LINEA - 26, 12, ALTO - LINEA + 38);
    tabla(ANCHO, LINEA - 26, 12, ALTO - LINEA + 38);
    tabla(-12, ALTO, ANCHO + 24, 16);
    // La tierra bajo el nido, por si la pantalla es alta.
    g.fillStyle = noche ? '#1c1830' : '#6ba84f'; g.fillRect(V.x, ALTO + 16, V.w, Math.max(0, V.y + V.h - ALTO - 16));
    // Bajo el piso, un nido redondo: tres capas de paja, cada una más angosta y oscura, y sombra en el suelo.
    const hondo = Math.min(74, Math.max(0, V.y + V.h - ALTO - 16));
    if (hondo > 14) {
      g.fillStyle = 'rgba(10,8,25,.28)'; g.beginPath(); g.ellipse(ANCHO / 2, ALTO + 14 + hondo * 0.86, ANCHO * 0.46, hondo * 0.16, 0, 0, 7); g.fill();
      const tonos = noche ? ['#6d5835', '#57452a', '#43351f'] : ['#d9a441', '#bd882f', '#9c6c22'];
      const hebra = noche ? '#8a744a' : '#f3cf6e';
      g.lineCap = 'round';
      tonos.forEach((tono, k) => {
        const medio = ANCHO / 2 + 8 - k * 34, baja = hondo * (0.4 + k * 0.22);
        g.fillStyle = tono; g.beginPath(); g.moveTo(ANCHO / 2 - medio, ALTO + 14);
        g.bezierCurveTo(ANCHO / 2 - medio * 0.9, ALTO + 14 + baja * 1.3, ANCHO / 2 + medio * 0.9, ALTO + 14 + baja * 1.3, ANCHO / 2 + medio, ALTO + 14); g.fill();
        g.strokeStyle = hebra; g.lineWidth = 1.6; g.globalAlpha = 0.55;
        for (let i = 0; i < 22; i++) {                           // hebras que siguen la curva
          const u = (i + az()) / 22, x = ANCHO / 2 - medio + u * medio * 2, y = ALTO + 14 + baja * Math.sin(u * Math.PI) * (0.55 + az() * 0.35);
          g.beginPath(); g.moveTo(x - 11, y - (u - 0.5) * 9); g.quadraticCurveTo(x, y + 3, x + 11, y + (u - 0.5) * 9); g.stroke();
        }
        g.globalAlpha = 1;
      });
      // Ramas cruzadas que se asoman por el borde: es lo que hace que se lea como un nido y no como un cuenco.
      const ramas = noche ? ['#8f7647', '#5f4a2a', '#3a2d18'] : ['#f0c766', '#b07c2a', '#7a5316'];
      for (let i = 0; i < 90; i++) {
        const u = az(), x = ANCHO / 2 + (u - 0.5) * (ANCHO + 30), y = ALTO + 17 + az() * hondo * 0.78 * Math.sin(Math.max(0.08, u) * Math.PI * 0.96);
        const a = (az() - 0.5) * 1.5, l = 14 + az() * 24;
        g.strokeStyle = ramas[i % 3]; g.lineWidth = 1.5 + az() * 2;
        g.beginPath(); g.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); g.quadraticCurveTo(x, y + 5, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2); g.stroke();
      }
      const dentro = g.createLinearGradient(0, ALTO + 14, 0, ALTO + 34);       // sombra bajo las tablas
      dentro.addColorStop(0, 'rgba(30,15,5,.5)'); dentro.addColorStop(1, 'rgba(30,15,5,0)');
      g.fillStyle = dentro; g.fillRect(8, ALTO + 14, ANCHO - 16, 20);
    }
    // Clavos.
    g.fillStyle = '#e9c79a';
    for (const [x, y] of [[-6, LINEA - 16], [ANCHO + 6, LINEA - 16], [-6, ALTO + 8], [ANCHO + 6, ALTO + 8], [ANCHO / 2, ALTO + 8]]) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    // Paja en el piso.
    g.lineCap = 'round';
    for (let i = 0; i < 230; i++) {
      const x = az() * ANCHO, y = ALTO - az() * 13, l = 7 + az() * 17, a = (az() - 0.5) * 1.1;
      g.strokeStyle = ['#f6d878', '#e0b54a', '#fbe9a6'][i % 3]; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2); g.lineTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2); g.stroke();
    }
  }

  root.TamagoArte = { PIEL, contorno, cuerpo, cara, huevo, sprite, fondo, olvida };
})(typeof self !== 'undefined' ? self : this);
