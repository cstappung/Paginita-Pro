/* PROVISORIO de la Base (dueño: Combate): un muñeco por enemigo y las balas. */
import * as THREE from 'three';
export function crea(ctx) {
  const { escena, trazado: T } = ctx, G = Math.PI / 2048, cuerpo = new THREE.CapsuleGeometry(.32, 1.1, 4, 12).translate(0, .9, 0), ojo = new THREE.BoxGeometry(.3, .07, .1).translate(0, 1.5, -.3), bala = new THREE.CapsuleGeometry(.04, .6, 3, 6).rotateX(Math.PI / 2);
  const mc = new THREE.MeshLambertMaterial({ color: 0xe8ecf4 }), mo = new THREE.MeshBasicMaterial({ color: 0xff4a2a }), mb = new THREE.MeshBasicMaterial({ color: 0xffb060 });
  const L = T.malos.map(() => { const g = new THREE.Group(); g.add(new THREE.Mesh(cuerpo, mc), new THREE.Mesh(ojo, mo)); escena.add(g); return g; });
  const B = Array.from({ length: 16 }, () => { const b = new THREE.Mesh(bala, mb); b.visible = false; escena.add(b); return b; }), p = new THREE.Vector3();
  return {
    calienta(si) { for (const b of B) b.visible = si; },
    cuadro(e) {
      e.malos.forEach((m, i) => { const g = L[i]; g.visible = !!m.vivo; g.position.set(m.x, m.y, m.z); g.rotation.y = m.giro * G; const s = 1 + .12 * (m.ap || 0); g.scale.set(s, 1, s); });
      B.forEach((q, i) => { const b = e.balas[i]; q.visible = !!b; if (b) { q.position.set(b.x, b.y, b.z); q.lookAt(p.set(b.x + b.vx, b.y + b.vy, b.z + b.vz)); } });
    },
    suelta() { for (const q of [cuerpo, ojo, bala, mc, mo, mb]) q.dispose(); },
  };
}
