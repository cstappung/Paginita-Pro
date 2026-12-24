/* El agua del nivel 3: una superficie que refleja el lugar de verdad (se dibuja
   dos veces) y con ondas que salen de los pasos. **El Bañista está en la capa
   3, que solo ve la cámara del reflejo**: por eso no aparece fuera del agua. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import { COMUN } from "./materiales.js";

const { CEL, N } = M, ONDAS = 14;
export const CAPA = 3;

export function crea(ctx, mapa, mat, G) {
  const s = mapa.s, hondo = mapa.hondo, U = mat.U;
  const malla = si => { const p = [], ix = []; for (let z = 0; z < N; z++) for (let x = 0; x < N;) { const v = k => s[z * N + k] !== 1 && !!hondo[z * N + k] === si; if (!v(x)) { x++; continue; } let e = x + 1; while (e < N && v(e)) e++; const b = p.length / 3; p.push(x * CEL, 0, z * CEL + CEL, e * CEL, 0, z * CEL + CEL, e * CEL, 0, z * CEL, x * CEL, 0, z * CEL); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); x = e; } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), ondas = Array.from({ length: ONDAS }, () => new THREE.Vector4(0, 0, -99, 0)), mR = new THREE.Matrix4(); let turno = 0, ahora = 0;
  const u = { ...U, tRef: { value: rt.texture }, uRef: { value: mR }, uOnda: { value: ondas }, uHora: { value: 0 }, uMar: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    vertexShader: "uniform mat4 uRef; uniform float uAgua; varying vec3 vMun, vNor; varying vec4 vRef; void main() { vec4 p = vec4(position.x, uAgua, position.z, 1.); vMun = p.xyz; vNor = vec3(0., 1., 0.); vRef = uRef * p; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: COMUN + /* glsl */`uniform sampler2D tRef; uniform vec4 uOnda[${ONDAS}]; uniform float uHora, uMar; varying vec4 vRef;
      void main() {
        vec3 aV = cameraPosition - vMun; float dis = length(aV); vec3 V = aV / dis; vec2 p = vMun.xz, g = vec2(0.); float T = uHora, br = 0.;
        g += .010 * vec2(cos(p.x * 5.1 + p.y * 2.3 + T * 1.3), cos(p.y * 4.7 - p.x * 1.9 - T * 1.1)); g += .008 * vec2(cos(p.x * 11.3 - p.y * 7.1 - T * 1.9), cos(p.y * 12.7 + p.x * 6.3 + T * 2.2)); g += .005 * vec2(cos(p.x * 23. + p.y * 17. + T * 2.9), cos(p.y * 27. - p.x * 13. - T * 3.1));
        g *= 1. + uMar * 6.; g += uMar * .05 * vec2(sin(p.x * 2.1 + T * 3.), sin(p.y * 1.8 - T * 2.6));
        for (int i = 0; i < ${ONDAS}; i++) { vec4 o = uOnda[i]; float t = T - o.z; if (t > 4.5) continue; vec2 d = p - o.xy; float r = length(d) + 1e-3, f = r - t * 1.35, k = o.w * exp(-t * .85) * exp(-f * f * 9.) * smoothstep(0., .12, t); g += d / r * k * cos(f * 26.) * .34; br += k * smoothstep(.6, 1., sin(f * 26.)) * .5; }
        vec3 nA = normalize(vec3(-g.x, 1., -g.y)); float nv = abs(dot(nA, V)); vec2 q = vRef.xy / vRef.w + g * vec2(.55, .9) / (1. + dis * .16); vec4 re = texture2D(tRef, clamp(q, .002, .998)); vec3 ref = re.rgb; float el = clamp(re.a - 1., 0., 1.); // el: donde está el Bañista el espejo es casi entero
        vec4 D, I; plano(vec3(p.x, 0., p.y), 0., D, I); vec3 L = irrad(D, I, vMun);
        if (cameraPosition.y < uAgua) { gl_FragColor = vec4(L * vec3(.10, .30, .32) * (.5 + 3. * abs(g.x + g.y) * 6.), .62); return; }
        float F = mix(.34 + .66 * pow(1. - nv, 2.4), .88, el); // más espejo que el agua de verdad: ahí es donde se le ve
        gl_FragColor = vec4(ref * F * vec3(.93, 1., .99) + L * br * .12, F);
      }`,
  });
  const poza = new THREE.Mesh(malla(true), m), todo = new THREE.Mesh(malla(false), m); for (const q of [poza, todo]) { q.frustumCulled = false; q.renderOrder = 5; G.add(q); }
  const cam = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), v = new THREE.Vector3(), w = new THREE.Vector3(), c4 = new THREE.Vector4(), q4 = new THREE.Vector4(), tam = new THREE.Vector2(); cam.layers.enable(CAPA);
  return {
    onda(x, z, f) { ondas[turno = (turno + 1) % ONDAS].set(x, z, ahora, f); },
    get rt() { return rt; },
    cuadro(est, T, dt, p, c, sueltos) {
      ahora = T; u.uHora.value = T; U.uT.value = T % 1000; U.uAgua.value = est.agua; u.uMar.value += ((est.oleaje > 0 ? 1 : 0) - u.uMar.value) * Math.min(1, dt * 1.2); todo.visible = est.agua > 0.002;
      mapa.sueltos.forEach((o, i) => { const q = sueltos[i]; if (q.userData.boya) { const h = hondo[Math.floor(o.z / CEL) * N + Math.floor(o.x / CEL)]; q.position.y = h || est.agua > 0.08 ? est.agua + 0.03 + Math.sin(T * 1.7 + i) * 0.012 : 0.1; q.rotation.x = Math.sin(T * 1.2 + i) * 0.2; } else if (est.agua > 0.02) q.position.y = est.agua + 0.006 + Math.sin(T * 1.1 + i) * 0.004; }); void p; void c; // lo suelto flota
    },
    refleja(R, escena, c) { // el mismo lugar, visto desde debajo del espejo
      R.getDrawingBufferSize(tam); const f = ctx.calidad === "alta" ? 0.6 : ctx.calidad === "media" ? 0.5 : 0.42, a = Math.max(2, tam.x * f | 0), b = Math.max(2, tam.y * f | 0); if (rt.width !== a || rt.height !== b) rt.setSize(a, b);
      const y = U.uAgua.value; if (c.position.y < y + 0.02) return; c.updateMatrixWorld();
      cam.position.set(c.position.x, 2 * y - c.position.y, c.position.z); c.getWorldDirection(v); w.set(v.x, -v.y, v.z).add(cam.position); cam.up.set(0, 1, 0).applyQuaternion(c.quaternion); cam.up.y *= -1; cam.up.negate(); cam.lookAt(w); cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix);
      mR.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      // plano cercano torcido: corta todo lo que está bajo el agua (Lengyel)
      pl.setFromNormalAndCoplanarPoint(v.set(0, 1, 0), w.set(0, y + 0.004, 0)).applyMatrix4(cam.matrixWorldInverse); c4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = cam.projectionMatrix.elements; q4.set((Math.sign(c4.x) + e[8]) / e[0], (Math.sign(c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c4.multiplyScalar(2 / c4.dot(q4)); e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1; e[14] = c4.w;
      const au = R.shadowMap.autoUpdate, hi = c.children.map(h => h.visible); poza.visible = false; const tv = todo.visible; todo.visible = false; c.children.forEach(h => { h.visible = false; }); if (!ctx.foco || !ctx.foco.visible || ctx.foco.shadow.map) R.shadowMap.autoUpdate = false; // la sombra de la linterna es la del cuadro anterior, si ya hubo uno
      R.setRenderTarget(rt); R.clear(); R.render(escena, cam); R.setRenderTarget(null); R.shadowMap.autoUpdate = au; c.children.forEach((h, i) => { h.visible = hi[i]; }); poza.visible = true; todo.visible = tv;
    },
    suelta() { rt.dispose(); m.dispose(); },
  };
}
