/* Lo que el lugar hace cuando él se acerca: el papel se mancha, los tubos
   parpadean con cada paso suyo y cae polvo del cielo. Solo lo ve quien lo tiene
   cerca. Avisa, no decide nada: el motor no sabe que existe. */
import * as THREE from "three";
import { COMUN } from "./materiales.js";

const lim = (v, a, b) => (v < a ? a : v > b ? b : v), GRANOS = 140;

export function crea(ctx, U) {
  const c = { mal: 0, baja: 0, luz: 1, pisada: 0 }; let turno = 0, T = 0;
  const g = new THREE.BufferGeometry(), a = new Float32Array(GRANOS * 4).fill(-99); // dónde y cuándo se soltó cada grano
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(GRANOS * 3), 3)); g.setAttribute("aCae", new THREE.BufferAttribute(a, 4)); g.attributes.aCae.usage = THREE.DynamicDrawUsage;
  const u = { ...U, uHora: { value: 0 }, uAlto: { value: 1 }, uLin: { value: 0 } };
  const caspa = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute vec4 aCae; uniform float uHora, uAlto, uTecho; varying vec3 vMun, vNor; varying float vA;
      void main() { float t = uHora - aCae.w, k = fract(aCae.x * 7.3 + aCae.z * 3.1), y = uTecho - .08 - t * (.55 + k * .5) - t * t * .5; vNor = vec3(0., 1., 0.);
        vMun = vec3(aCae.x + sin(t * 3. + k * 20.) * .05 * t, y, aCae.z + cos(t * 2.6 + k * 30.) * .05 * t); vec4 m = viewMatrix * vec4(vMun, 1.);
        vA = step(0., t) * step(.02, y) * smoothstep(.25, .7, -m.z); gl_Position = projectionMatrix * m; gl_PointSize = vA > 0. ? clamp(uAlto * (.010 + .016 * k * k) / -m.z, 1.5, 7.) : 0.; }`,
    fragmentShader: COMUN + `uniform float uLin; varying float vA; void main() { vec2 q = gl_PointCoord - .5; if (vA <= 0. || dot(q, q) > .25) discard; vec4 D, I; plano(vMun, 0., D, I);
      gl_FragColor = vec4(vec3(.40, .36, .27) * (irrad(D, I, vMun) * .5 + uLin * .2), vA * smoothstep(.5, .25, length(q))); }` }));
  caspa.frustumCulled = false; caspa.visible = false; ctx.escena.add(caspa);

  // Qué tan encima lo tienes: por el camino que haría él, o a través del muro si es más corto.
  const cuanto = (q, j) => lim((15 - Math.min(q.cerca === undefined ? 99 : q.cerca, Math.hypot(q.x - j.x, q.z - j.z) * 1.6 + 1)) / 12, 0, 1);
  return {
    c,
    reinicia() { c.mal = c.baja = c.pisada = 0; c.luz = 1; a.fill(-99); g.attributes.aCae.needsUpdate = true; },
    paso(q, j) { // una pisada suya
      const caza = q.est === "persigue", f = Math.pow(cuanto(q, j), 1.3) * (caza ? 1 : q.est === "acecha" ? 0.6 : 0.9); if (!(f > 0.03) || !j.vivo || j.fuera || j.caido > 0) return 0;
      c.baja = Math.max(c.baja, f * (caza ? 0.34 : 0.55)); // corriendo pisa seguido: baja menos, para que no destelle
      c.pisada = f;
      if (f > 0.22) for (let n = Math.round(f * 26), r = Math.random; n > 0; n--) { turno = (turno + 1) % GRANOS; const an = -j.giro - 1.571 + (r() - 0.5) * 2.6, d = 0.9 + r() * 3.2; a.set([j.x + Math.cos(an) * d, 0, j.z + Math.sin(an) * d, T + r() * 0.16], turno * 4); g.attributes.aCae.needsUpdate = true; }
      return f;
    },
    cuadro(est, j, dt, aj, lin) {
      const q = est.inq, si = j.vivo && !j.fuera && !(j.caido > 0) && !q.fuera && q.est !== "asoma" && (est.nivel < 3 || est.nivel === 4 && q.anda > 0); T += dt;
      const meta = si ? cuanto(q, j) * (q.est === "acecha" ? 0.6 : 1) : 0; c.mal += (meta - c.mal) * (1 - Math.exp(-dt / (meta > c.mal ? 1.3 : 4.5)));
      c.baja *= Math.exp(-dt * 6.5); c.luz = aj.destellos ? 1 - c.baja : 1 - c.mal * 0.28; // sin destellos, la luz solo decae despacio
      U.uMal.value = c.mal; u.uHora.value = T; u.uAlto.value = ctx.alto || 700; u.uLin.value = lin; caspa.visible = T - a[turno * 4 + 3] < 2.5;
    },
  };
}
