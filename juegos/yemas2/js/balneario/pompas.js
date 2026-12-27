// Burbujas de jabón: la que dispara la Burbujera, la que encierra a un enemigo
// y la salpicada cuando revienta. Un solo material para todas.
import * as THREE from 'three';

let mat = null; export const relojPompa = { value: 0 };
/** Película de jabón: casi invisible de frente, colores que corren en el borde. */
export function pompa() {
  if (mat) return mat;
  mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: relojPompa },
    vertexShader: `uniform float uT; varying vec3 vN, vV, vP; varying float vF;
void main() { mat4 M = modelMatrix;
#ifdef USE_INSTANCING
  M = modelMatrix * instanceMatrix;
#endif
  float f = M[3].x * 3.1 + M[3].z * 1.7; vF = f; vec3 p = position; p *= 1. + .035 * sin(p.y * 3. + uT * 5. + f) + .025 * sin(p.x * 4. - uT * 6.3 + f * 2.);
  vec4 w = M * vec4(p, 1.); vP = position; vN = normalize(mat3(M) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; varying vec3 vN, vV, vP; varying float vF;
void main() { vec3 n = normalize(vN), v = normalize(vV); float d = abs(dot(n, v)), b = pow(1. - d, 2.4);
  float g = vP.y * 2.6 + sin(vP.x * 5. + uT * .9 + vF) * .5 + sin(vP.z * 4. - uT * .7) * .5 + d * 2.2 + uT * .25;
  vec3 iris = .5 + .5 * cos(6.2832 * (g * .45 + vec3(0., .33, .67)));
  vec3 r = reflect(-v, n); float luz = pow(max(0., dot(r, normalize(vec3(.35, .8, .48)))), 60.) * 1.6 + pow(max(0., dot(r, normalize(vec3(-.5, .35, -.6)))), 90.) * .7;
  vec3 c = iris * (b * .85 + .05) + vec3(.55, .75, 1.) * b * .35 + luz; gl_FragColor = vec4(c * 1.15, clamp(b * .42 + luz * .5, 0., .8));
  #include <colorspace_fragment>
}`,
  });
  return mat;
}
/** Las que tienen a alguien adentro: hasta `tope`, en un solo dibujo. */
export class Pompas {
  constructor(padre, tope = 24) { this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 32, 22), pompa(), tope); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.count = 0; this.m.name = 'pompas'; this.tope = tope; this.M = new THREE.Matrix4(); padre.add(this.m); }
  empieza() { this.m.count = 0; }
  pon(x, y, z, r) { const m = this.m; if (m.count >= this.tope) return; this.M.makeScale(r, r, r).setPosition(x, y, z); m.setMatrixAt(m.count++, this.M); }
  termina() { const m = this.m; m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; }
}
