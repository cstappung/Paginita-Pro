/* Pinta un mapa de `mapas.js`: junta los sólidos por material (una docena de
   llamadas en vez de cien), más cielo, cerros de fondo, cables y ropa. */
import * as THREE from '../../hero/vendor/three-0.160.0/three.module.min.js';
const M = window.PintaMotor;
const lienzo = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// En grises claros: el color lo pone el material, así una textura sirve para todas las casas.
function texturas() {
  const r = M.azar(9), T = {};
  const surcos = (g, n, k, h) => { for (let i = 0; i < n; i++) { const v = 205 + Math.round(Math.sin(i / n * k * Math.PI * 2) * 40); g.fillStyle = `rgb(${v},${v},${v})`; h ? g.fillRect(0, i, n, 1) : g.fillRect(i, 0, 1, n); } };
  const motas = (g, n, k, a) => { for (let i = 0; i < k; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; g.fillRect(r() * n, r() * n, 1 + r() * 4, 1 + r() * 4); } };
  T.zinc = lienzo(128, (g, n) => { surcos(g, n, 8); motas(g, n, 90, 0.12); g.fillStyle = 'rgba(150,80,40,.18)'; for (let i = 0; i < 5; i++) g.fillRect(r() * n, 0, 5, r() * n); });
  T.container = lienzo(128, (g, n) => { surcos(g, n, 5); motas(g, n, 60, 0.1); });
  T.casa = lienzo(128, (g, n) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 16) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, y, n, 2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, y + 2, n, 2); } motas(g, n, 60, 0.06); });
  T.madera = lienzo(128, (g, n) => { for (let i = 0; i < 4; i++) { const v = 205 + r() * 45; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 32, 0, 31, n); g.fillStyle = 'rgba(0,0,0,.14)'; for (let k = 0; k < 5; k++) g.fillRect(i * 32 + r() * 28, 0, 1, n); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(i * 32 + 30, 0, 2, n); } });
  T.cemento = lienzo(128, (g, n) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, n, n); motas(g, n, 500, 0.07); g.strokeStyle = 'rgba(0,0,0,.13)'; g.strokeRect(0, 0, n, n); });
  T.barro = lienzo(128, (g, n) => { g.fillStyle = '#ececec'; g.fillRect(0, 0, n, n); motas(g, n, 700, 0.09); });
  return T;
}
function une(gs) {
  let n = 0; for (const g of gs) n += g.attributes.position.count;
  const o = new THREE.BufferGeometry();
  for (const [k, t] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * t); let i = 0; for (const g of gs) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new THREE.BufferAttribute(a, t)); }
  return o;
}
let TX = null;
export function pintaMapa(escena, mapa) {
  TX = TX || texturas();
  const g = new THREE.Group(), grupos = new Map(), r = M.azar(mapa.id.length * 77);
  const mete = (geo, c, k) => { geo = geo.index ? geo.toNonIndexed() : geo; const q = c + '|' + k; if (!grupos.has(q)) grupos.set(q, []); grupos.get(q).push(geo); };
  const base = new THREE.Matrix4(), V = a => new THREE.Vector3(...a);
  for (const s of mapa.solidos) {
    M.prepara(s); let geo;
    if (s.t === 'caja') {
      geo = new THREE.BoxGeometry(s.hx * 2, s.hy * 2, s.hz * 2); const u = geo.attributes.uv, D = [[s.hz, s.hy], [s.hz, s.hy], [s.hx, s.hz], [s.hx, s.hz], [s.hx, s.hy], [s.hx, s.hy]];
      for (let i = 0; i < 24; i++) { const d = D[i >> 2]; u.setXY(i, u.getX(i) * d[0], u.getY(i) * d[1]); }
      base.makeBasis(V(s.ej[0]), V(s.ej[1]), V(s.ej[2])).setPosition(s.x, s.y, s.z);
    } else {
      geo = s.t === 'cil' ? new THREE.CylinderGeometry(s.r, s.r, s.hy * 2, s.r > 0.6 ? 20 : 9) : s.k === 'hoja' ? new THREE.IcosahedronGeometry(s.r * 1.03, 2) : new THREE.SphereGeometry(s.r, 20, 14);
      if (s.t === 'cil') { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(1, Math.round(s.r * 4)), u.getY(i) * s.hy); }
      base.makeTranslation(s.x, s.y, s.z);
    }
    geo.applyMatrix4(base); mete(geo, s.c, s.k || 'cemento');
    if (s.k === 'casa') ventanas(s, r, (geo2, c) => { geo2.applyMatrix4(base); mete(geo2, c, 'liso'); });
  }
  for (const [q, gs] of grupos) {
    const [c, k] = q.split('|');
    const m = k === 'liso' ? new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: c === '#ffd98a' ? 0.7 : 0.05 }) : new THREE.MeshLambertMaterial({ color: c, map: TX[k] || null, flatShading: k === 'hoja' });
    const o = new THREE.Mesh(une(gs), m); o.castShadow = o.receiveShadow = true; g.add(o);
  }
  // Cables y ropa tendida: se ven, no se tocan
  const cu = (a, b, t, cae) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cae * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], ROPA = ['#fff3dc', '#ff8fa3', '#7cc6fe', '#ffd166', '#95d5b2', '#cdb4db'];
  for (const x of mapa.adornos) {
    const cae = x.t === 'ropa' ? 0.3 : 0.9, pts = []; for (let i = 0; i <= 14; i++) pts.push(V(cu(x.a, x.b, i / 14, cae)));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2b2536' })));
    if (x.t !== 'ropa') continue;
    const largo = V(x.a).distanceTo(V(x.b)), n = Math.floor(largo / 0.75), ang = Math.atan2(-(x.b[2] - x.a[2]), x.b[0] - x.a[0]);
    for (let i = 1; i < n; i++) { if (r() < 0.2) continue; const p = cu(x.a, x.b, i / n, cae), h = 0.5 + r() * 0.45, o = new THREE.Mesh(new THREE.PlaneGeometry(0.52, h), new THREE.MeshLambertMaterial({ color: ROPA[Math.floor(r() * 6)], side: THREE.DoubleSide })); o.position.set(p[0], p[1] - h / 2, p[2]); o.rotation.y = ang; o.castShadow = true; g.add(o); }
  }
  // El fondo: un anillo de cerros con casitas, o el mar con otros barcos
  const mar = mapa.id === 'astillero', n = mar ? 90 : 260, casas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), n), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), col = new THREE.Color(), CC = ['#e4572e', '#f3a712', '#2e86ab', '#57a773', '#d1495b', '#8367c7', '#efe6d2', '#e56b9f'];
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = 31 + r() * 34, y = mar ? -1 : (d - 30) * 0.42 - 2, h = 2 + r() * (mar ? 5 : 3); qt.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 3); m4.compose(new THREE.Vector3(Math.cos(a) * d, y + h / 2, Math.sin(a) * d), qt, new THREE.Vector3(2 + r() * 3, h, 2 + r() * 3)); casas.setMatrixAt(i, m4); casas.setColorAt(i, col.set(CC[Math.floor(r() * 8)])); }
  g.add(casas);
  if (mar) { const o = new THREE.Mesh(new THREE.CircleGeometry(150, 40), new THREE.MeshLambertMaterial({ color: '#3f6d8c' })); o.rotation.x = -Math.PI / 2; o.position.y = -0.9; g.add(o); }
  else { const o = new THREE.Mesh(new THREE.CylinderGeometry(76, 27, 19, 40, 1, true), new THREE.MeshLambertMaterial({ color: '#8f9b62', side: THREE.BackSide })); o.position.y = 7.4; g.add(o); }
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(170, 24, 14), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: lienzo(256, (c, k) => { const d = c.createLinearGradient(0, 0, 0, k); d.addColorStop(0, mapa.cielo[0]); d.addColorStop(0.5, mapa.cielo[1]); d.addColorStop(1, mapa.cielo[1]); c.fillStyle = d; c.fillRect(0, 0, k, k); }) }));
  g.add(cielo);
  const sol = new THREE.DirectionalLight(mapa.sol, 2.5); sol.position.set(...mapa.posSol).multiplyScalar(1.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05;
  Object.assign(sol.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 110 }); g.add(sol, new THREE.HemisphereLight(mapa.luz, mapa.suelo, 1.7));
  escena.fog = new THREE.Fog(mapa.niebla, 30, 105); escena.add(g);
  g.traverse(o => { if (o.isMesh || o.isLine) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  return { g, quita() { escena.remove(g); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); if (o.isDirectionalLight) o.shadow.map?.dispose(); }); } };
}
function ventanas(s, r, mete) {
  if (s.hy < 0.75) return;
  for (const [w, d, giro] of [[s.hx, s.hz, 0], [s.hx, s.hz, Math.PI], [s.hz, s.hx, Math.PI / 2], [s.hz, s.hx, -Math.PI / 2]]) {
    const n = Math.max(1, Math.floor(w * 2 / 1.9));
    for (let i = 0; i < n; i++) for (const [a, h, z, c] of [[0.86, 1, 0.012, '#fff6e4'], [0.68, 0.82, 0.02, r() < 0.35 ? '#ffd98a' : '#33506b'], [0.05, 0.82, 0.026, '#fff6e4']]) {
      const p = new THREE.PlaneGeometry(a, h); p.translate((i + 0.5) * (w * 2 / n) - w, Math.min(0.15, s.hy - 0.7), d + z); p.rotateY(giro); mete(p, c);
    }
  }
}
