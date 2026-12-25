/* Lo que viste a los niveles 4 (el hotel) y 5 (la fiesta), y sus piezas que se
   mueven: relojes, ascensor, tortas. mundo.js arma el lugar y llama aquí. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import { bola } from "./vapor.js";
const { CEL, N, GIROS } = M, TAU = Math.PI * 2, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const lado = g => [GIROS[g][1], -GIROS[g][0]]; // hacia la derecha del mueble, visto desde el muro
const lienzo = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// Cuatro colores de tela por mueble
const CUERO = [[2.5, 1.25, 0.62], [1.2, 0.85, 0.72], [0.62, 1.0, 1.5], [1.9, 0.62, 0.45]], FIESTA = [[3.7, 0.75, 0.85], [4.3, 3.3, 1.0], [0.95, 2.6, 5.2], [3.4, 1.7, 5.0]], PASTEL = [[4.4, 2.9, 4.8], [4.6, 4.5, 3.6], [2.9, 4.2, 7.0], [3.2, 4.6, 4.2]];
export const TINTES = { 4: { cama: [[2.3, 0.42, 0.6], [0.6, 1.35, 1.5], [2.6, 1.6, 0.8], [1.5, 0.5, 1.1]], sillon: [[0.55, 1.35, 1.25], [2.3, 0.45, 0.5], [2.4, 1.45, 0.7], [0.55, 1.35, 1.25]], maleta: CUERO }, 5: { torta: PASTEL, mantel: PASTEL, mesa: PASTEL, regalo: FIESTA, caballito: FIESTA } };
const GUIA = [[3.7, 0.45, 0.42], [4.5, 3.5, 0.75], [0.75, 2.3, 5.4]], BLANCO = [4.3, 4.5, 6.6], LATEX = [[0.62, 0.045, 0.055], [0.82, 0.50, 0.045], [0.045, 0.21, 0.56], [0.09, 0.36, 0.13], [0.74, 0.22, 0.40]];

/* Cuadritos con un dibujo de una hoja de dibujos: todos en una sola malla. */
function laminas(mat, G, t, lista) {
  const p = [], n = [], u = [], x = []; for (const q of lista) { const c = Math.cos(q.ry), s = Math.sin(q.ry), b = p.length / 3; for (const [a, h] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(q.x + c * a * q.w / 2, q.y + h * q.h / 2, q.z - s * a * q.w / 2); n.push(s, 0, c); u.push(a < 0 ? q.u[0] : q.u[2], h < 0 ? q.u[1] : q.u[3]); } x.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x);
  const q = new THREE.Mesh(g, pintada(mat, t, ".55")); q.receiveShadow = true; G.add(q); return q;
}
const pintada = (mat, t, rug, base = {}) => mat.hecho(base, { vert: "varying vec2 vU;\n", vertPos: "vU = uv;", decl: "uniform sampler2D tHoja; varying vec2 vU;\n", extra: { tHoja: { value: t } }, cuerpo: `vec4 h = texture2D(tHoja, vU); if (h.a < .5) discard; float su = texture2D(tMugre, vMun.xy * .7 + vMun.z).b; diffuseColor = vec4(h.rgb * (.72 + .36 * su), 1.); rug = ${rug}; E = irrSonda(vMun + nMun * .15, nMun);` });

/* Los huéspedes del hotel, retratados: a todos les cosieron los ojos. */
const retratos = () => lienzo(1024, 640, c => {
  for (let k = 0; k < 8; k++) {
    const r = M.azar(k * 77 + 5), x = (k % 4) * 256, y = (k >> 2) * 320; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, 256, 320); c.clip();
    let g = c.createRadialGradient(128, 130, 20, 128, 160, 230); g.addColorStop(0, ["#4a3a24", "#2f3a30", "#44302a", "#33343c"][k % 4]); g.addColorStop(1, "#0e0a07"); c.fillStyle = g; c.fillRect(0, 0, 256, 320);
    const hombro = 74 + r() * 22, cx = 124 + r() * 8; c.fillStyle = ["#15110f", "#241214", "#121a17", "#1c1710"][k * 3 % 4]; c.beginPath(); c.moveTo(cx - hombro, 330); c.bezierCurveTo(cx - hombro, 230, cx - 36, 232, cx - 22, 208); c.lineTo(cx + 22, 208); c.bezierCurveTo(cx + 36, 232, cx + hombro, 230, cx + hombro, 330); c.fill();
    c.fillStyle = "#b9ab8c"; c.beginPath(); c.moveTo(cx - 20, 216); c.lineTo(cx, 268); c.lineTo(cx + 20, 216); c.fill(); g = c.createLinearGradient(cx - 40, 0, cx + 46, 0); g.addColorStop(0, "#c6a883"); g.addColorStop(1, "#5d452f"); c.fillStyle = g; c.fillRect(cx - 15, 180, 30, 42);
    const w = 37 + r() * 8, h = 52 + r() * 9; c.beginPath(); c.ellipse(cx, 142, w, h, 0, 0, 7); c.fill(); c.fillStyle = ["#1d130c", "#5b5146", "#2b1a10", "#120d0a"][r.ent(0, 3)]; c.beginPath(); c.ellipse(cx, 112, w + 5, 34 + r() * 8, 0, Math.PI, 0); c.fill(); if (k % 2) { c.fillRect(cx - w - 5, 110, 12, 78); c.fillRect(cx + w - 7, 110, 12, 78); }
    for (const s of [-1, 1]) { const ex = cx + s * 15, ey = 138; c.fillStyle = "#0b0a0a"; c.beginPath(); c.arc(ex, ey, 9.5, 0, 7); c.fill(); c.strokeStyle = "#4b463d"; c.lineWidth = 1.5; c.beginPath(); c.arc(ex - 1, ey - 1, 7, 2.6, 5); c.stroke(); c.fillStyle = "#8d8063"; for (const [a, b] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) c.fillRect(ex + a - 1, ey + b - 1, 2, 2); }
    c.strokeStyle = "#3c2416"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 11, 172); c.quadraticCurveTo(cx, 170 + r() * 8, cx + 11, 172); c.stroke(); c.beginPath(); c.moveTo(cx - 1, 142); c.lineTo(cx - 5, 158); c.lineTo(cx + 2, 159); c.stroke();
    c.globalAlpha = 0.16; for (let i = 0; i < 46; i++) { c.strokeStyle = r() < 0.5 ? "#000" : "#a88f60"; c.lineWidth = 0.7; const a = r() * 256, b = r() * 320; c.beginPath(); c.moveTo(a, b); c.lineTo(a + r() * 24 - 12, b + r() * 30 - 15); c.stroke(); } c.restore();
  }
});

/* Globos: `l` es una lista de [x, y, z, giro, tamaño, color]. */
function globos(mat, G, l) {
  const perfil = Array.from({ length: 23 }, (_, i) => { const u = i / 22 * Math.PI, y = -Math.cos(u); return new THREE.Vector2(Math.max(0.0001, Math.sin(u) * 0.135 * (y < 0 ? 1 - 0.24 * y * y : 1)), y * 0.165); });
  const g = new THREE.LatheGeometry(perfil, 22), nudo = new THREE.ConeGeometry(0.016, 0.03, 10).translate(0, -0.172, 0), junta = (a, b) => { const o = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) { const x = new Float32Array(a.attributes[n].array.length + b.attributes[n].array.length); x.set(a.attributes[n].array); x.set(b.attributes[n].array, a.attributes[n].array.length); o.setAttribute(n, new THREE.BufferAttribute(x, 3)); } o.setIndex([...a.index.array, ...Array.from(b.index.array, i => i + a.attributes.position.count)]); return o; };
  const geo = junta(g, nudo), q = new THREE.InstancedMesh(geo, mat.globo(), l.length), tin = new Float32Array(l.length * 3), m = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(); l.forEach(([x, y, z, ry, t, c], i) => { q.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(e.set(0, ry, 0)), new THREE.Vector3(t, t, t))); tin.set(c, i * 3); }); geo.setAttribute("aTinte", new THREE.InstancedBufferAttribute(tin, 3)); q.frustumCulled = false; q.castShadow = true; G.add(q);
}
/* Lo que se cuela de la fiesta en su nicho de la antesala: tres globos con su cordel. Sin las piezas de arriba, que pesan. */
export function racimo(mat, G, { x1, z0 }, alto) {
  const l = [[0.42, 0.5, 0, 0], [0.66, 0.78, 0.05, 1], [0.36, 0.98, 0.02, 2]].map(([a, b, y, c]) => [x1 - a, alto - 0.17 - y, z0 + b, a * 9, 1, LATEX[c]]); globos(mat, G, l);
  const hilo = new THREE.CylinderGeometry(0.0018, 0.0018, 1.1, 4), m = new THREE.MeshBasicMaterial({ color: 0x4a4436 }); for (const [x, y, z] of l) { const q = new THREE.Mesh(hilo, m); q.position.set(x, y - 0.73, z); G.add(q); }
}

export function crea({ ctx, mapa, luz, mat, G, pon, r, NV }) {
  const telas = [], { s, salas, deSala, NT, ALTO } = mapa, en = (x, z) => { const i = Math.floor(x / CEL), j = Math.floor(z / CEL); return i < 0 || j < 0 || i >= N || j >= N ? 1 : s[j * N + i]; }, sala = (x, z) => salas[deSala[Math.floor(z / 0.6) * NT + Math.floor(x / 0.6)]];
  const caras = luz.hoja.lista.filter(t => t.tipo === 1), pared = (t, b, d) => { const n = GIROS[t.g], p = (t.a + (t.g < 2 ? 1 : 0)) * CEL; return t.g % 2 ? [p + n[0] * d, b] : [b, p + n[1] * d]; };

  if (NV === 4) {
    /* Número al lado de cada puerta, por el pasillo */
    const placas = [], num = new Map();
    for (const v of mapa.vanos) for (const sg of [-1, 1]) {
      const nx = v.eje === 0 ? sg : 0, nz = v.eje === 0 ? 0 : sg, af = sala(v.x + nx * 0.5, v.z + nz * 0.5), ad = sala(v.x - nx * 0.5, v.z - nz * 0.5); if (!af || !ad || !af.pasillo || ad.pasillo || num.size >= 64 && !num.has(ad.i)) continue;
      for (const l of [0.8, -0.8]) { const x = v.x + nz * l, z = v.z + nx * l; if (en(x, z) !== 1 || en(x + nx * 0.2, z + nz * 0.2) || en(x + nx * 0.2 + nz * 0.1 * Math.sign(l), z + nz * 0.2 + nx * 0.1 * Math.sign(l))) continue; if (!num.has(ad.i)) num.set(ad.i, num.size); const k = num.get(ad.i), ry = Math.atan2(nx, nz), u = (k % 8) / 8, w = 1 - ((k >> 3) + 1) / 8; pon("chapaNumero", x + nx * 0.1, 1.62, z + nz * 0.1, ry); placas.push({ x: x + nx * 0.1095, y: 1.62, z: z + nz * 0.1095, ry, w: 0.13, h: 0.08, u: [u, w, u + 1 / 8, w + 1 / 8] }); break; }
    }
    const tn = lienzo(1024, 640, c => { c.fillStyle = "#120b04"; c.font = "700 58px Georgia, 'Times New Roman', serif"; c.textAlign = "center"; c.textBaseline = "middle"; for (let k = 0; k < 64; k++) { const n = 401 + k * 3 % 97 + (k >> 5) * 100; c.save(); c.translate((k % 8) * 128 + 64, (k >> 3) * 80 + 42); if (k === 7) c.rotate(Math.PI); c.fillText(String(n), 0, 0, 112); c.restore(); } });
    telas.push(tn); if (placas.length) laminas(mat, G, tn, placas);
    /* Retratos en los muros */
    const fotos = []; for (let k = 0; k < 90 && fotos.length < 30; k++) { const t = r.uno(caras); if (t.n < 8) continue; const b = (t.b0 + 3 + r() * (t.n - 6)) * CEL, [x, z] = pared(t, b, 0); if (fotos.some(f => (f.x - x) ** 2 + (f.z - z) ** 2 < 4) || placas.some(f => (f.x - x) ** 2 + (f.z - z) ** 2 < 0.4) || mapa.muebles.some(q => q.h > 1.2 && Math.abs(q.x - x) < q.hx + 0.35 && Math.abs(q.z - z) < q.hz + 0.35)) continue; const n = GIROS[t.g], ry = t.g * Math.PI / 2, i = r.ent(0, 7); pon("cuadro", x, 1.66, z, ry, [1, 1, 1], 1, 0, r() < 0.2 ? 0.09 : 0); fotos.push({ x: x + n[0] * 0.012, y: 1.66, z: z + n[1] * 0.012, ry, w: 0.43, h: 0.54, u: [(i % 4) / 4 + 0.002, 1 - ((i >> 2) + 1) / 2 + 0.002, (i % 4 + 1) / 4 - 0.002, 1 - (i >> 2) / 2 - 0.002] }); }
    const tr = retratos(); telas.push(tr); if (fotos.length) laminas(mat, G, tr, fotos);
  }

  if (NV === 5) {
    /* Globos pegados al cielo, con su cordel, y un ramo del color de la guirnalda sobre cada torta */
    const l = [], suelto = (x, z, c, y = 0, h = 0.9 + r() * 0.5) => { const t = 0.9 + r() * 0.22; l.push([x, ALTO - 0.165 * t - y, z, r() * TAU, t, c]); pon("cordel", x, ALTO - 0.345 * t - y, z, 0, [1, 1, 1], [1, 1, h], Math.PI / 2); };
    for (const q of salas) { if (q.pasillo || q.c < 0 || r() < 0.45) continue; const n = r.ent(2, 5); for (let k = 0; k < n; k++) { const x = (q.x + 1 + r() * (q.w - 2)) * 0.6, z = (q.z + 1 + r() * (q.h - 2)) * 0.6; let bien = true; for (const [a, b] of [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]]) if (en(x + a, z + b)) bien = false; if (bien && !l.some(g => (g[0] - x) ** 2 + (g[2] - z) ** 2 < 0.12)) suelto(x, z, r.uno(LATEX)); } }
    mapa.tableros.forEach((t, k) => { const d = GIROS[t.g], e = lado(t.g); for (const [a, b, y] of [[-0.17, 0.05, 0], [0.16, 0.0, 0.04], [0, 0.26, 0.02]]) suelto(t.x + e[0] * a + d[0] * b, t.z + e[1] * a + d[1] * b, LATEX[k], y, 1.25); });
    globos(mat, G, l);

    /* El letrero, con el nombre de quien juega, en el muro que más tiene de frente al despertar */
    const I = mapa.inicio, dx = -Math.sin(I.giro), dz = -Math.cos(I.giro); let mejor = null, mv = -9;
    for (const t of caras) { if (t.n < 9) continue; const b = (t.b0 + t.n / 2) * CEL, c = lim(I.x * (t.g % 2 ? 0 : 1) + I.z * (t.g % 2 ? 1 : 0), t.b0 * CEL + Math.min(1.3, t.n * 0.1), (t.b0 + t.n) * CEL - Math.min(1.3, t.n * 0.1)); for (const k of [b, c]) { const [x, z] = pared(t, k, 0.03), d = Math.hypot(x - I.x, z - I.z); if (d < 1.2 || d > 12 || !M.ve(s, I.x, I.z, x + GIROS[t.g][0] * 0.2, z + GIROS[t.g][1] * 0.2)) continue; const v = ((x - I.x) * dx + (z - I.z) * dz) / d * 2 - Math.abs(d - 3.5) * 0.16 + Math.min(t.n, 14) * 0.05 + -((x - I.x) * GIROS[t.g][0] + (z - I.z) * GIROS[t.g][1]) / d; if (v > mv) { mv = v; mejor = { t, x, z, w: Math.min(2.7, t.n * CEL - 0.2) }; } } }
    if (mejor) {
      const nom = String(ctx.minombre ? ctx.minombre() : "").trim().slice(0, 18).toLocaleUpperCase("es"), tl = lienzo(1280, 320, c => {
        c.fillStyle = "#e9dcc0"; c.beginPath(); c.moveTo(0, 14); for (let x = 0; x <= 1280; x += 40) c.lineTo(x, 8 + 6 * Math.sin(x)); c.lineTo(1280, 300); for (let x = 1280; x >= 0; x -= 64) { c.lineTo(x, 300); c.lineTo(x - 32, 318); } c.fill(); const COL = ["#b3202a", "#c58a10", "#20619a", "#3c7a35", "#9a3f86"]; c.textBaseline = "middle"; c.lineJoin = "round";
        const raya = (t, y, f, k0) => { c.font = `900 ${f}px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif`; const M2 = 1180, w = Math.min(1, M2 / c.measureText(t).width); c.save(); c.translate(640, y); c.scale(w, 1); let x = -c.measureText(t).width / 2; [...t].forEach((l, i) => { const a = c.measureText(l).width, g = Math.sin(i * 2.3 + k0) * 0.06; c.save(); c.translate(x + a / 2, Math.sin(i * 1.7 + k0) * 5); c.rotate(g); c.textAlign = "center"; c.fillStyle = COL[(i + k0) % 5]; c.fillText(l, 0, 0); c.restore(); x += a; }); c.restore(); };
        raya(nom ? "¡FELIZ CUMPLEAÑOS," : "¡FELIZ CUMPLEAÑOS", 92, 108, 0); raya(nom ? nom + "!" : "A TI!", 212, 122, 2); c.fillStyle = "rgba(70,48,24,.16)"; for (let i = 0; i < 26; i++) c.fillRect(r() * 1280, r() * 300, 3 + r() * 5, 20 + r() * 80);
      }); telas.push(tl);
      const w = mejor.w, h = w / 4, g2 = new THREE.PlaneGeometry(w, h, 30, 2), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2; p.setY(i, p.getY(i) - 0.10 * (1 - u * u)); p.setZ(i, 0.035 + 0.018 * Math.sin(u * 9) + 0.02 * Math.sin(u * 4 + 1)); } g2.computeVertexNormals();
      const q2 = new THREE.Mesh(g2, pintada(mat, tl, ".7", { side: THREE.DoubleSide })); q2.position.set(mejor.x, 2.36, mejor.z); q2.rotation.y = mejor.t.g * Math.PI / 2; q2.castShadow = q2.receiveShadow = true; G.add(q2);
    }
  }

  return {
    // Las guías del cielo son tres guirnaldas de banderines, de la salida a cada torta: cada una de su color.
    guirnaldas() {
      const Y = ALTO - 0.05, PANZA = 0.17; mapa.ductos.forEach((d, k) => { let c = 0;
        for (let i = 1; i < d.length; i++) {
          const [ax, az] = d[i - 1], [bx, bz] = d[i], l = Math.abs(bx - ax) + Math.abs(bz - az); if (l < 0.05) continue; const g = Math.atan2(bx - ax, bz - az), n = Math.max(1, Math.round(l / 2.1)), L = l / n, X = b => [ax + (bx - ax) * b / l, az + (bz - az) * b / l], y = u => Y - PANZA * Math.min(1, L / 1.6) * 4 * u * (1 - u);
          for (let e = 0; e < n; e++) {
            for (let j = 0; j < 4; j++) { const u = j / 4, y0 = y(u), dy = y(u + 0.25) - y0, z = L / 4, t = Math.hypot(z, dy), [x, w] = X((e + u) * L); pon("cordel", x, y0, w, g, [1, 1, 1], [1, 1, t], Math.asin(-dy / t)); }
            const m = Math.max(1, Math.floor(L / 0.27)); for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, [x, w] = X((e + u) * L); pon("banderin", x, y(u), w, g + Math.PI / 2, c++ % 3 === 2 ? BLANCO : GUIA[k], 1, 0.12 * Math.sin(c * 2.1)); }
          }
        } });
    },
    suelta() { telas.forEach(t => t.dispose()); },
  };
}

/* Los relojes de pie: parados cada uno en su hora; el que anda la da junto con los demás (motor: daLaHora). */
export function relojes(mapa, suelta) {
  const l = mapa.tableros.map((t, k) => {
    const d = GIROS[t.g], ry = t.g * Math.PI / 2, pone = (n, f, y) => { const q = suelta(n); q.castShadow = false; q.rotation.order = "YXZ"; q.rotation.y = ry; q.position.set(t.x + d[0] * f, y, t.z + d[1] * f); return q; };
    const cuerda = pone("cuerda", 0.200, 1.555), hora = pone("relojAguja", 0.176, 1.64), min = pone("relojAguja", 0.180, 1.64), pend = pone("relojPendulo", 0, 1.27); cuerda.rotation.y = ry - Math.PI / 2; hora.scale.set(0.26, 0.100, 1); min.scale.set(0.19, 0.150, 1); return { cuerda, hora, min, pend, m: [0.83, 0.25, 0.66][k], h: [2.83, 7.25, 10.66][k] / 12 };
  });
  return { cuerdas: l.map(q => q.cuerda), cuadro(est, T) { const u = est.horaU || 0, v = est.negro ? 0 : (u - 32) / 38; l.forEach((q, i) => { q.cuerda.rotation.x = -est.baja[i] * 7.5; if (est.tab[i]) { q.min.rotation.z = -v * TAU; q.hora.rotation.z = -v * TAU / 12; q.pend.rotation.z = Math.sin(T * Math.PI) * 0.065; } else { q.min.rotation.z = -(q.m + est.baja[i] * 0.6) * TAU; q.hora.rotation.z = -q.h * TAU; } }); } };
}

/* Ascensor: las hojas se recogen hacia los lados y adentro hay una cabina con luz. */
export function ascensor(sal, suelta, G) {
  const d = GIROS[sal.g], e = lado(sal.g), ry = sal.g * Math.PI / 2, hojas = [-1, 1].map(s => { const q = suelta("ascensorHoja"); q.rotation.y = ry; return { q, s }; }), aguja = suelta("ascensorAguja"); aguja.castShadow = false; aguja.rotation.order = "YXZ"; aguja.rotation.y = ry; aguja.position.set(sal.x + d[0] * 0.094, 2.275, sal.z + d[1] * 0.094);
  const t = lienzo(256, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#fff0c8"); g.addColorStop(0.16, "#c98f4a"); g.addColorStop(1, "#3a2110"); c.fillStyle = g; c.fillRect(0, 0, 256, 512); c.fillStyle = "#5a2f16"; for (const [a, b] of [[0, 46], [256, 210]]) { c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 58); c.lineTo(b, 440); c.lineTo(a, 512); c.fill(); } c.fillStyle = "#d9b98a"; c.fillRect(66, 96, 124, 190); c.fillStyle = "rgba(255,250,230,.5)"; c.beginPath(); c.moveTo(76, 286); c.lineTo(130, 96); c.lineTo(160, 96); c.lineTo(106, 286); c.fill(); c.strokeStyle = "#8a5a1e"; c.lineWidth = 6; c.strokeRect(66, 96, 124, 190); c.fillStyle = "#e0b25a"; c.fillRect(52, 330, 152, 9); c.fillStyle = "#4b1216"; c.beginPath(); c.moveTo(0, 512); c.lineTo(46, 440); c.lineTo(210, 440); c.lineTo(256, 512); c.fill(); });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ map: t })); fondo.position.set(sal.x + d[0] * 0.004, 1.06, sal.z + d[1] * 0.004); fondo.rotation.y = ry; G.add(fondo); let v = 0;
  return (est, dt) => { const n = est.tab[0] + est.tab[1] + est.tab[2]; v = est.abre ? Math.min(1, v + dt * 0.75) : 0; const w = v * v * (3 - 2 * v), an = 1 - 0.88 * w, luz = 0.05 + 1.5 * Math.min(1, v * 3); fondo.visible = v > 0; fondo.material.color.setRGB(luz, luz, luz); for (const { q, s } of hojas) { q.scale.x = an; const x = s * (0.5 - 0.25 * an); q.position.set(sal.x + e[0] * x + d[0] * 0.022, 0, sal.z + e[1] * x + d[1] * 0.022); } const m = (0.5 - (n + 0.5) / 4) * 2.7; aguja.rotation.z += (m - aguja.rotation.z) * Math.min(1, dt * 1.6); };
}

/* Las tortas: cinco velas y la grande. Se apagan una a una con el soplido, y su luz es la que se ve desde lejos. */
export function tortas(mapa, G, suelta, tinteDe) {
  const tex = bola(), l = mapa.tableros.map((t, i) => {
    const d = GIROS[t.g], e = lado(t.g), m = mapa.muebles.find(q => q.t === "torta" && q.k === i), vela = suelta("vela", tinteDe(m)); vela.castShadow = false; vela.rotation.z = Math.PI / 2; vela.position.set(t.x, 1.035, t.z);
    const llamas = Array.from({ length: 6 }, (_, k) => { const a = k * TAU / 5 + 0.3, r = k < 5 ? 0.108 : 0, x = r * Math.cos(a), z = r * Math.sin(a), q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 })); q.position.set(t.x + e[0] * x + d[0] * z, k < 5 ? 1.062 : 1.108, t.z + e[1] * x + d[1] * z); q.userData.v = 1; G.add(q); return q; });
    const luz = new THREE.PointLight(0xffa552, 0, 6, 1.7); luz.position.set(t.x + d[0] * 0.05, 1.28, t.z + d[1] * 0.05); G.add(luz); return { vela, llamas, luz };
  });
  return { velas: l.map(q => q.vela), cuadro(est, T, dt) { l.forEach(({ llamas, luz }, i) => { let n = 0; llamas.forEach((q, k) => { const si = !est.tab[i] && (k < 5 || est.fus[i]) && est.baja[i] < (k + 1) / 7; q.userData.v += ((si ? 1 : 0) - q.userData.v) * Math.min(1, dt * (si ? 5 : 16)); const v = q.userData.v, f = 0.86 + 0.14 * Math.sin(T * 13 + k * 2.1 + i) * Math.sin(T * 7.7 + k), so = est.baja[i] > 0 && !est.tab[i] ? 0.55 : 1; q.visible = v > 0.02; q.scale.set(0.045 * v, 0.085 * f * v * so, 1); q.material.color.setRGB(9 * v * f, 3.6 * v * f, 0.9 * v); n += v * f; }); luz.intensity = n * 0.42; }); } };
}
