// MAPAS: cada tierra se JUEGA distinto, no es solo otro dibujo.
// QUÉ HACE:
//   · Santuario lunar: círculos de luz. Dentro pegas mucho más fuerte; se apagan y salen en otro lado.
//   · Jardín de jade: rocas de jade que bloquean el paso (úsalas de escudo) y estanques que frenan a todos.
//   · Mar de ceniza: el viento te arrastra y cambia de lado; géiseres que queman a enemigos Y a ti.
// POR QUÉ ASÍ: cada regla te pide moverte de otra manera (buscar, rodear, calcular).
'use strict';
const MAPAS = [
  { regla: 'Quédate en la luz de luna: +60% de daño', clases: ['tirador', 'chaman'], encargos: ['santuario', 'campanas', 'ladron'], jefe: [3, 0, 3, 2] },
  { regla: 'Las rocas bloquean y el agua frena a todos', clases: ['partidor', 'embestidor'], encargos: ['maldito', 'ladron', 'frenesi'], jefe: [2, 0, 2, 1] },
  { regla: 'El viento te arrastra; los géiseres queman a todos', clases: ['bomba', 'embestidor'], encargos: ['luna', 'frenesi', 'maldito'], jefe: [1, 0, 1, 3] },
];
// El terreno del jardín sale de una cuadrícula: cada casilla siempre tiene lo mismo, sin guardar nada.
const CASILLA = 260;
function terreno(cx, cy) {
  const s = azarFijo(cx, cy, 11);
  if ((cx === 0 || cx === -1) && (cy === 0 || cy === -1)) return null; // el punto de partida queda libre
  const x = (cx + 0.25 + azarFijo(cx, cy, 12) * 0.5) * CASILLA, y = (cy + 0.25 + azarFijo(cx, cy, 13) * 0.5) * CASILLA;
  return s < 0.28 ? { tipo: 'roca', x, y, r: 26 + azarFijo(cx, cy, 14) * 18 } : s < 0.5 ? { tipo: 'agua', x, y, r: 60 + azarFijo(cx, cy, 14) * 45 } : null;
}
function* cercaDe(x, y) {                                      // piezas de terreno de las casillas vecinas
  const cx = Math.floor(x / CASILLA), cy = Math.floor(y / CASILLA);
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const t = terreno(cx + i, cy + k); if (t) yield t; }
}
// ¿Cuánto se camina en este punto? (el agua frena)
function velTerreno(x, y) {
  if (j.mundo !== 1) return 1;
  for (const t of cercaDe(x, y)) if (t.tipo === 'agua' && Math.hypot(x - t.x, y - t.y) < t.r) return 0.55;
  return 1;
}
// Si algo se metió en una roca, se lo saca por el borde.
function chocar(o, r) {
  if (j.mundo !== 1) return;
  for (const t of cercaDe(o.x, o.y)) {
    if (t.tipo !== 'roca') continue;
    const dx = o.x - t.x, dy = o.y - t.y, d = Math.hypot(dx, dy) || 1, min = t.r + r;
    if (d < min) { o.x = t.x + (dx / d) * min; o.y = t.y + (dy / d) * min; }
  }
}
const enLuz = () => j.mundo === 0 && j.luces.some((l) => Math.hypot(j.x - l.x, j.y - l.y) < l.r);
const poderMapa = () => (enLuz() ? 1.6 : 1);
function mapaPaso(dt) {
  if (j.mundoVisto !== j.mundo) {                              // al llegar: se explica la regla
    j.mundoVisto = j.mundo; j.luces = []; j.geiseres = []; j.relojLuz = 4; j.relojGeiser = 3; j.viento = null; j.relojViento = 6;
    j.reglaPendiente = 3;
  }
  if (j.reglaPendiente > 0 && (j.reglaPendiente -= dt) <= 0) anunciar(MUNDOS[j.mundo].n, MAPAS[j.mundo].regla, 3, true);
  if (j.mundo === 0) {                                         // luces de luna
    if ((j.relojLuz -= dt) <= 0) {
      j.relojLuz = 9;
      const a = Math.random() * 6.283;
      j.luces.push({ x: j.x + Math.cos(a) * 150, y: j.y + Math.sin(a) * 150, r: 70, t: 12 });
    }
    for (const l of j.luces) l.t -= dt;
    j.luces = j.luces.filter((l) => l.t > 0);
  }
  if (j.mundo === 2) {                                         // viento y géiseres
    if ((j.relojViento -= dt) <= 0) {
      if (j.viento) { j.viento = null; j.relojViento = 6; }
      else {
        const a = Math.floor(Math.random() * 4) * 1.5708;
        j.viento = { x: Math.cos(a), y: Math.sin(a) }; j.relojViento = 8;
        anunciar('¡Viento!', ['Sopla al este', 'Sopla al sur', 'Sopla al oeste', 'Sopla al norte'][Math.round(a / 1.5708)], 1.6);
      }
    }
    if (j.viento) {                                            // arrastra a todos (a ti menos)
      j.x += j.viento.x * 34 * dt; j.y += j.viento.y * 34 * dt;
      for (const e of j.enemigos) if (!e.jefe && !e.farol) { e.x += j.viento.x * 26 * dt; e.y += j.viento.y * 26 * dt; }
    }
    if ((j.relojGeiser -= dt) <= 0) {
      j.relojGeiser = 2.6;
      j.geiseres.push({ x: j.x + (Math.random() - 0.5) * 380, y: j.y + (Math.random() - 0.5) * 280, r: 52, t: 1.5 });
    }
    for (const q of j.geiseres) {
      q.t -= dt;
      if (q.t <= 0) {                                          // estalla: arma de doble filo
        fuente = 'geiser';
        for (const e of cercanos(q.x, q.y, q.r)) herir(e, e.jefe ? 60 : 60 * aguante(), 120, 'geiser');
        if (j.inv <= 0 && Math.hypot(j.x - q.x, j.y - q.y) < q.r) { j.asesino = 'un géiser'; dañar(golpeEnemigo(12)); }
        j.fx.push({ estallido: q.r, x: q.x, y: q.y, t: 0.3, color: '#ff7a2e' }); FX.toca('estallido');
      }
    }
    j.geiseres = j.geiseres.filter((q) => q.t > 0);
  }
}
// Lo que va pegado al suelo (debajo de enemigos y héroe).
function mapaSuelo(cx, cy, ancho, alto) {
  if (j.mundo === 0) for (const l of j.luces) {                // charco de luz con rayo desde arriba
    const a = Math.min(1, l.t / 2);
    brillo(l.x, l.y, l.r * 1.5, '#9fc4ff', 0.4 * a);
    circulo(l.x, l.y, l.r, `rgba(190,215,255,${0.16 * a})`); aro(l.x, l.y, l.r, `rgba(225,238,255,${0.9 * a})`, 2.5);
    const d = g.createLinearGradient(0, l.y - 260, 0, l.y); d.addColorStop(0, '#cfe0ff00'); d.addColorStop(1, `rgba(207,224,255,${0.28 * a})`);
    g.fillStyle = d; g.beginPath(); g.moveTo(l.x - 20, l.y - 260); g.lineTo(l.x + 20, l.y - 260); g.lineTo(l.x + l.r * 0.8, l.y); g.lineTo(l.x - l.r * 0.8, l.y); g.fill();
  }
  if (j.mundo === 1) {
    const x0 = Math.floor((cx - ancho / 2) / CASILLA) - 1, y0 = Math.floor((cy - alto / 2) / CASILLA) - 1;
    for (let i = x0; i * CASILLA < cx + ancho / 2 + CASILLA; i++) for (let k = y0; k * CASILLA < cy + alto / 2 + CASILLA; k++) {
      const t = terreno(i, k);
      if (!t) continue;
      if (t.tipo === 'agua') {                                 // estanque con ondas y nenúfares
        g.fillStyle = '#0f4a63d0'; g.beginPath(); g.ellipse(t.x, t.y, t.r, t.r * 0.92, 0, 0, 6.284); g.fill();
        aro(t.x, t.y, t.r, '#6fd3d0aa', 3);
        for (let n = 0; n < 2; n++) { const f = (j.t * 0.35 + n / 2 + azarFijo(i, k, n)) % 1; aro(t.x, t.y, t.r * f * 0.9, `rgba(160,235,240,${0.4 * (1 - f)})`, 1.5); }
        circulo(t.x - t.r * 0.35, t.y + t.r * 0.2, 7, '#3f9e5a'); circulo(t.x + t.r * 0.3, t.y - t.r * 0.35, 5, '#3f9e5a'); circulo(t.x - t.r * 0.35, t.y + t.r * 0.2 - 2, 2.5, '#ffb3d9');
      } else {                                                 // roca de jade con sombra y vetas
        g.fillStyle = '#0009'; g.beginPath(); g.ellipse(t.x + 6, t.y + t.r * 0.55, t.r * 1.1, t.r * 0.5, 0, 0, 6.284); g.fill();
        const pico = (dx, dy, c) => { g.fillStyle = c; g.strokeStyle = '#08251c'; g.lineWidth = 3; g.beginPath(); g.moveTo(t.x + dx - t.r * 0.55, t.y + dy + t.r * 0.5); g.lineTo(t.x + dx - t.r * 0.25, t.y + dy - t.r * 0.9); g.lineTo(t.x + dx + t.r * 0.2, t.y + dy - t.r * 0.55); g.lineTo(t.x + dx + t.r * 0.6, t.y + dy + t.r * 0.5); g.closePath(); g.stroke(); g.fill(); };
        circulo(t.x, t.y, t.r * 0.95, '#1c4a3a'); pico(-t.r * 0.35, 0, '#2f8f6a'); pico(t.r * 0.35, t.r * 0.1, '#3fae7f'); pico(0, -t.r * 0.1, '#5fd39c');
      }
    }
  }
  if (j.mundo === 2) for (const q of j.geiseres) {             // grieta que se calienta antes de estallar
    const k = 1 - q.t / 1.5;
    brillo(q.x, q.y, q.r * (0.5 + k), '#ff7a2e', 0.3 + k * 0.5); circulo(q.x, q.y, q.r * k, '#ff7a2e55'); aro(q.x, q.y, q.r, '#ffb347', 3);
    g.strokeStyle = '#ffd27a'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = i * 1.257 + q.x; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + Math.cos(a) * q.r * 0.8, q.y + Math.sin(a) * q.r * 0.8); g.stroke(); }
  }
}
// Lo que flota en el aire (encima de todo, sin tapar): luciérnagas, pétalos, ceniza con viento.
function mapaCielo(cx, cy, ancho, alto) {
  const color = ['#cfe0ff', '#ffb3d9', '#ffb37a'][j.mundo];
  const vx = j.mundo === 2 ? (j.viento ? j.viento.x * 220 : 10) : j.mundo === 1 ? 18 : 4;
  const vy = j.mundo === 2 ? (j.viento ? j.viento.y * 220 : -22) : j.mundo === 1 ? 26 : -8;
  for (let i = 0; i < 34; i++) {
    const x = cx - ancho / 2 + (((azarFijo(i, 1, 2) * ancho + j.t * vx - cx) % ancho) + ancho) % ancho;
    const y = cy - alto / 2 + (((azarFijo(i, 3, 4) * alto + j.t * vy - cy) % alto) + alto) % alto;
    if (j.mundo === 2 && j.viento) { g.strokeStyle = '#ffd2a877'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - j.viento.x * 22, y - j.viento.y * 22); g.stroke(); }
    else circulo(x, y, 1.4 + azarFijo(i, 5, 6), color + '99');
  }
  if (enLuz()) aro(j.x, j.y, 24 + Math.sin(j.t * 9) * 2, '#e4efff', 2);
}
const mapaNuevo = () => ({ mundoVisto: -1, luces: [], geiseres: [], viento: null, relojLuz: 4, relojGeiser: 3, relojViento: 6, reglaPendiente: 0 });
