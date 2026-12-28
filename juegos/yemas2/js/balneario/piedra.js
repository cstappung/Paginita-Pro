import * as THREE from 'three';

export function piedra(o, x, y, z, r, R) { // roca irregular: una esfera golpeada
  const g = new THREE.SphereGeometry(1, 18, 12), p = g.attributes.position, s = R() * 90, v = new THREE.Vector3(), e = [1 + R() * .5, .62 + R() * .35, 1 + R() * .4]; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = r * (1 + .22 * Math.sin(v.x * 3.1 + s) * Math.sin(v.y * 2.7 + s * 1.3) + .14 * Math.sin(v.z * 5.3 + s) * Math.sin(v.x * 4.1 - s)); p.setXYZ(i, v.x * k * e[0], v.y * k * e[1], v.z * k * e[2]); } g.computeVertexNormals(); g.translate(x, y, z); return o ? o.geo('f_roca', g) : g; // sin obra, la entrega suelta
}
