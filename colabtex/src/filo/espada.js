/* PROVISORIO de la Base (dueño: Combate): una hoja que barre la pantalla. */
import * as THREE from 'three';
export function crea(ctx) {
  const g = new THREE.BoxGeometry(.012, .04, .9).translate(0, 0, -.5), m = new THREE.MeshBasicMaterial({ color: 0xdfe9ff }), h = new THREE.Mesh(g, m), eje = new THREE.Group(); eje.add(h); ctx.camara.add(eje); let t = 1, lado = 1;
  return {
    evento(ev) { if (ev[0] === 'tajo') { t = 0; lado = ev[1] % 2 ? 1 : -1; } },
    cuadro(e, dt) { t = Math.min(1, t + dt / .28); const b = t < .45 ? 1 - Math.pow(1 - t / .45, 2.4) : 1 - (t - .45) / .55, s = t < 1 ? b : 0; eje.position.set(.22 - .3 * s * lado * (lado > 0 ? 1 : .4), -.22 + .06 * s, -.35); eje.rotation.set(.5 - .5 * s, .25 + 1.2 * s * lado, -.2 - 1.1 * s); },
    suelta() { g.dispose(); m.dispose(); },
  };
}
