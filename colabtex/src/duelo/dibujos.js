/* Mundos Partidos: lo que se dibuja en canvas (naipes) y el ruido. */
import * as THREE from "three";
let T = null, R = null;
/* Cuatro caras en fila: 6, 7, 12 y el reverso. */
export function texturaCartas() {
  if (T) return T; const w = 256, a = 356, c = document.createElement("canvas"); c.width = w * 4; c.height = a; const g = c.getContext("2d");
  [["6", "#1f66d6"], ["7", "#d8142f"], ["12", "#0f9a52"], ["", "#d8142f"]].forEach(([n, k], i) => {
    const x = i * w, caja = (m, r) => { g.beginPath(); g.roundRect(x + m, m, w - 2 * m, a - 2 * m, r); };
    g.fillStyle = "#1c0d2b"; g.fillRect(x, 0, w, a); g.fillStyle = "#fffdf3"; caja(7, 26); g.fill();
    if (n) { g.strokeStyle = k; g.lineWidth = 12; caja(25, 16); g.stroke(); g.fillStyle = k; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${n.length > 1 ? 150 : 205}px Georgia,'Times New Roman',serif`; g.fillText(n, x + w / 2, a / 2 + 8); g.font = "900 40px Georgia,serif"; }
    else { g.fillStyle = k; caja(22, 14); g.fill(); g.save(); g.clip(); g.fillStyle = "#ffcf3a"; for (let q = -6; q < 16; q++) for (let s = -3; s < 14; s++) { g.beginPath(); const X = x + q * 36 + (s % 2) * 18, Y = s * 31; g.moveTo(X, Y - 9); g.lineTo(X + 9, Y); g.lineTo(X, Y + 9); g.lineTo(X - 9, Y); g.fill(); } g.restore(); }
  });
  T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; return T;
}
const CM = {};
export function carta(tex, n, alto, luz = 1) {
  const k = n + "_" + luz, g = new THREE.PlaneGeometry(alto * .72, alto), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) + n) / 4);
  if (!CM[k]) CM[k] = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, color: new THREE.Color(luz, luz, luz), toneMapped: false });
  return new THREE.Mesh(g, CM[k]);
}
/* Ruido que se repite sin costura: r = nubes, g = vetas finas, b = celdas, a = grano. */
export function texturaRuido() {
  if (R) return R; const n = 256, d = new Uint8Array(n * n * 4); let s = 1234567; const az = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9E3779B9 | 0, (s >>> 0) / 4294967296);
  const capa = per => { const t = new Float32Array(per * per).map(() => az()); return (x, y) => { const X = x * per, Y = y * per, i = Math.floor(X), j = Math.floor(Y); let a = X - i, b = Y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, r) => t[((r % per + per) % per) * per + ((p % per + per) % per)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const fb = (ini, oct) => { const c = []; for (let i = 0; i < oct; i++) c.push(capa(ini << i)); return (x, y) => { let v = 0, a = .5, t = 0; for (const f of c) { v += f(x, y) * a; t += a; a *= .5; } return v / t; }; };
  const A = fb(4, 5), B = fb(12, 4), P = []; for (let i = 0; i < 60; i++) P.push([az(), az()]);
  const nor = new Float32Array(n * n), nb = new Float32Array(n * n); let m0 = 9, m1 = -9, k0 = 9, k1 = -9;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = A(i / n, j / n), b = B(i / n, j / n), q = j * n + i; nor[q] = a; nb[q] = b; m0 = Math.min(m0, a); m1 = Math.max(m1, a); k0 = Math.min(k0, b); k1 = Math.max(k1, b); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i; let c = 9; for (const p of P) { let x = Math.abs(p[0] - i / n), y = Math.abs(p[1] - j / n); x = Math.min(x, 1 - x); y = Math.min(y, 1 - y); c = Math.min(c, x * x + y * y); } d[q * 4] = (nor[q] - m0) / (m1 - m0) * 255; d[q * 4 + 1] = (nb[q] - k0) / (k1 - k0) * 255; d[q * 4 + 2] = Math.min(255, Math.sqrt(c) * 1700); d[q * 4 + 3] = az() * 255; }
  R = new THREE.DataTexture(d, n, n); R.wrapS = R.wrapT = THREE.RepeatWrapping; R.magFilter = THREE.LinearFilter; R.minFilter = THREE.LinearMipmapLinearFilter; R.generateMipmaps = true; R.needsUpdate = true; return R;
}
export const GLSL_RUIDO = `uniform sampler2D uRuido; float ruido(vec2 p){ return texture2D(uRuido,p).r; } float fino(vec2 p){ return texture2D(uRuido,p).g; } float celda(vec2 p){ return texture2D(uRuido,p).b; }`;
