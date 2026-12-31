/* Los personajes de La Pinta: titíes de penacho blanco, cola anillada y un
   pañuelo de su color. Cuerpo entero, con patas; los brazos se estiran del
   hombro a donde esté la mano, así que sirven igual para el teclado y la VR. */
import * as THREE from '../../hero/vendor/three-0.160.0/three.module.min.js';
export const PANUELOS = ['#f2a900', '#1c9cb0', '#7a4fc9', '#e4572e', '#4c9f50', '#3866d6', '#c23b7a', '#8c6a3f', '#12a07f', '#d8d23a'];
const esfera = new THREE.SphereGeometry(1, 14, 10), tubo = new THREE.CylinderGeometry(1, 0.8, 1, 8), cono = new THREE.ConeGeometry(1, 1, 7);
const Y = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const mat = c => new THREE.MeshLambertMaterial({ color: c });
const PELO = '#7a5638', CLARO = '#e9d3b0', PIEL = '#d99a78';

export function creaTiti(escena, orden, { propio = false } = {}) {
  const g = new THREE.Group(), pelo = mat(PELO), claro = mat(CLARO), piel = mat(PIEL), blanco = mat('#fbf6ea'), negro = new THREE.MeshBasicMaterial({ color: '#1d1626' }), pan = mat(PANUELOS[orden % PANUELOS.length]);
  const pieza = (geo, m, x, y, z, sx, sy, sz, padre = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); padre.add(o); return o; };
  const cabeza = new THREE.Group(), cola = [], gotas = [];
  if (!propio) {
    pieza(esfera, pelo, 0, -0.05, 0.03, 0.21, 0.25, 0.2); pieza(esfera, claro, 0, -0.07, -0.08, 0.15, 0.19, 0.12);
    pieza(tubo, pan, 0, 0.14, 0, 0.17, 0.07, 0.17); pieza(cono, pan, 0.02, 0.05, -0.18, 0.09, 0.17, 0.04).rotation.x = Math.PI;
    for (const l of [-1, 1]) { pieza(esfera, pelo, l * 0.15, -0.2, 0.03, 0.1, 0.13, 0.12); pieza(esfera, piel, l * 0.17, -0.31, -0.07, 0.07, 0.04, 0.12); }
    cabeza.position.y = 0.3; g.add(cabeza);
    pieza(esfera, pelo, 0, 0, 0.01, 0.19, 0.18, 0.18, cabeza); pieza(esfera, claro, 0, -0.02, -0.08, 0.15, 0.13, 0.12, cabeza); pieza(esfera, piel, 0, -0.07, -0.16, 0.075, 0.055, 0.06, cabeza);
    pieza(esfera, negro, 0, -0.045, -0.218, 0.02, 0.014, 0.012, cabeza);
    for (const l of [-1, 1]) {
      pieza(esfera, blanco, l * 0.07, 0.03, -0.165, 0.042, 0.05, 0.03, cabeza); pieza(esfera, negro, l * 0.066, 0.03, -0.188, 0.024, 0.031, 0.018, cabeza);
      for (let i = 0; i < 4; i++) { const p = pieza(cono, blanco, l * (0.2 + i * 0.008), 0.09 - i * 0.055, 0.03, 0.05, 0.2, 0.05, cabeza); p.rotation.z = -l * (0.75 + i * 0.33); }
    }
    for (let i = 0; i < 9; i++) cola.push(pieza(esfera, i % 2 ? blanco : pelo, 0, 0, 0, 0.062 - i * 0.002, 0.062, 0.075));
    for (const [x, y, z] of [[0.1, 0.12, -0.12], [-0.14, -0.02, -0.13], [0.05, -0.18, -0.17], [-0.05, 0.42, -0.1], [0.12, 0.3, -0.14], [0.17, -0.1, 0.05]]) gotas.push(pieza(esfera, pan, x, y, z, 0.05, 0.075, 0.05));
    escena.add(g);
  }
  const brazos = [0, 1].map(i => {
    const b = new THREE.Mesh(tubo, pelo), m = new THREE.Group(), l = i ? 1 : -1;
    pieza(esfera, piel, 0, 0, 0, 0.075, 0.045, 0.085, m); for (let d = 0; d < 4; d++) pieza(esfera, piel, (d - 1.5) * 0.036, 0, -0.095, 0.017, 0.018, 0.05, m);
    pieza(esfera, piel, -l * 0.075, 0, -0.03, 0.04, 0.018, 0.02, m); pieza(esfera, pelo, 0, 0.005, 0.07, 0.062, 0.055, 0.05, m);
    escena.add(b, m); return { b, m };
  });
  let color;
  return {
    g, brazos,
    pinta(c) {                                              // null = limpio
      if (c === color) return; color = c;
      pelo.color.set(c || PELO); claro.color.set(c || CLARO).lerp(new THREE.Color('#fff'), c ? 0.35 : 0); piel.color.set(c || PIEL); if (c) piel.color.multiplyScalar(0.8);
      pelo.emissive.set(c || '#000').multiplyScalar(c ? 0.25 : 0);
      for (const o of gotas) { o.visible = !!c; o.material = piel; }
    },
    pon(j, t, ver = true) {
      g.visible = ver; for (const x of brazos) x.b.visible = x.m.visible = ver;
      if (!ver) return;
      const v = Math.hypot(j.vx, j.vz), s = Math.sin(j.yaw), c = Math.cos(j.yaw);
      if (!propio) {
        g.position.set(j.x, j.y, j.z); g.rotation.set(0, j.yaw, 0); g.children[0].rotation.x = -Math.min(0.5, v * 0.05);
        cabeza.rotation.x = Math.max(-0.8, Math.min(0.8, j.pitch * 0.8));
        cola.forEach((o, i) => o.position.set(Math.sin(t * 3.2 + i * 0.5) * 0.016 * i, -0.15 + i * i * 0.0085, 0.17 + Math.sin(i * 0.33) * 0.27));
      }
      brazos.forEach((x, i) => {
        const l = i ? 1 : -1, m = j.m[i], baja = propio ? 0.02 : 0.08;
        _a.set(j.x + c * l * 0.17, j.y + baja, j.z - s * l * 0.17); _b.set(m.x, m.y, m.z).sub(_a);
        const L = Math.max(0.05, _b.length()); _b.divideScalar(L);
        x.b.position.copy(_a).addScaledVector(_b, L / 2); x.b.scale.set(0.052, L, 0.052); x.b.quaternion.setFromUnitVectors(Y, _b);
        x.m.position.set(m.x, m.y, m.z);
        if (m.q) x.m.quaternion.copy(m.q); else { x.m.rotation.set(0, j.yaw, 0); if (Math.abs(_b.y) > 0.5 && !m.a) x.m.rotateX(_b.y * 0.9); else if (m.a && m.n && m.n[1] < 0.5) x.m.rotateX(Math.PI / 2); }
      });
    },
    quita() { escena.remove(g); for (const x of brazos) escena.remove(x.b, x.m); for (const m of [pelo, claro, piel, blanco, negro, pan]) m.dispose(); }
  };
}
