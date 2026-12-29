/* El trazado en cajas grises: lo que se ve mientras un nivel no tiene malla.
   Sirve para probar un trazado nuevo antes de vestirlo (ver mundo.js). */
import * as THREE from 'three';
const COLOR = { piso: 0x5d6472, pantalla: 0xff3d86, fachada: 0x39414f, ducto: 0xd9a437, '': 0x7d8798 };
export function crea(ctx) {
  const { escena, trazado: T } = ctx; escena.background = new THREE.Color(0x0b0f1a); escena.fog = new THREE.Fog(0x0b0f1a, 40, 150);
  escena.add(new THREE.HemisphereLight(0xaebfe6, 0x2a2230, 2.2)); const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.position.set(.4, 1, .6); escena.add(sol);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#0005'; x.strokeRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; const suelta = [t];
  const por = {}; for (const q of T.cajas) (por[q[6]?.papel || ''] ||= []).push(q);
  for (const k in por) {
    const p = [], n = [], u = []; // seis caras por caja, con la cuadrícula en metros
    for (const b of por[k]) for (let e = 0; e < 3; e++) for (const s of [0, 1]) {
      const i = (e + 1) % 3, j = (e + 2) % 3, v = (a, d) => { const o = []; o[e] = b[e + s * 3]; o[i] = b[i + a * 3]; o[j] = b[j + d * 3]; return o; };
      for (const [a, d] of s ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const o = v(a, d); p.push(...o); u.push(o[i], o[j]); const m = [0, 0, 0]; m[e] = s ? 1 : -1; n.push(...m); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    const m = new THREE.MeshLambertMaterial({ map: t, color: COLOR[k] ?? COLOR[''], emissive: k === 'pantalla' ? 0x55102c : 0 }); escena.add(new THREE.Mesh(g, m)); suelta.push(g, m);
  }
  const aro = (q, c, r) => { const g = new THREE.TorusGeometry(r, .06, 8, 40), m = new THREE.MeshBasicMaterial({ color: c }), a = new THREE.Mesh(g, m); a.position.set(q.x, q.y, q.z); escena.add(a); suelta.push(g, m); return a; };
  for (const p of T.puntos) aro({ x: p.x, y: p.y + .06, z: p.z }, 0x39d0ff, p.r).rotation.x = Math.PI / 2;
  const m = T.meta; aro({ x: (m.x0 + m.x1) / 2, y: m.y0 + 2.4, z: (m.z0 + m.z1) / 2 }, 0xffffff, 2.2);
  return { listo: Promise.resolve(), suelta() { for (const s of suelta) s.dispose(); } };
}

/* Lo mismo para una zona de «Sin fin» que todavía no tiene ciudad: las cajas se
   leen de nuevo en cada cuadro, así también se ven las que aparecen y se mueven. */
export function viva(ctx, escena) {
  const T = ctx.trazado, g = new THREE.BoxGeometry(1, 1, 1), m = new THREE.MeshLambertMaterial(), N = 700, q = new THREE.InstancedMesh(g, m, N), M = new THREE.Matrix4(), c = new THREE.Color(); q.frustumCulled = false; escena.add(q);
  escena.add(new THREE.HemisphereLight(0xaebfe6, 0x2a2230, 2.2)); const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.position.set(.4, 1, .6); escena.add(sol);
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1500, 16, 12), new THREE.MeshBasicMaterial({ color: 0x0b0f1a, side: THREE.BackSide, depthWrite: false })); cielo.renderOrder = -10; escena.add(cielo);
  return { cuadro(e) { cielo.position.copy(ctx.camara.position); const L = e.cajas || T.cajas, n = Math.min(N, L.length); for (let i = 0; i < n; i++) { const b = L[i], k = b[6]?.papel || ''; M.makeScale(b[3] - b[0], b[4] - b[1], b[5] - b[2]).setPosition((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2); q.setMatrixAt(i, M); q.setColorAt(i, c.setHex(COLOR[k] ?? COLOR[''])); } q.count = n; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; }, suelta() { g.dispose(); m.dispose(); } };
}
