/* FILO, «Sin fin»: el arco de neón donde cambia el arma. Muestra la que viene
   como un letrero transparente en medio del paso: se ve de lejos, se cruza
   corriendo y al caer al otro lado ya la llevas en la mano. */
import * as THREE from 'three';

/* Siluetas en metros, mirando a quien llega; cada una es una lista de trazos. */
const arco = (x, y, r, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
const DIBUJOS = {
  katana: (() => { const F = [], L = [], m = (t, w) => [-.62 + 1.95 * t, -.42 + .98 * t + .13 * Math.sin(t * Math.PI) + w]; for (let i = 0; i <= 12; i++) { F.push(m(i / 12, .055 - .02 * i / 12)); L.push(m(i / 12, -.055 + .02 * i / 12)); }
    return { t: [[...F, [1.40, .60], ...L.reverse(), F[0]], [[-.74, -.30], [-.56, -.60]], [[-.70, -.40], [-1.32, -.74], [-1.27, -.85], [-.64, -.52]], ...[0, 1, 2, 3].map(i => [[-.80 - i * .13, -.455 - i * .07], [-.80 - i * .13 + .02, -.60 - i * .07]])], f: [...F, [1.40, .60], ...L] }; })(),
  martillo: (() => { const c = Math.cos(.62), s = Math.sin(.62), g = p => p.map(([x, y]) => [x * c - y * s - .02, x * s + y * c]), M = [[-.62, .62], [-.62, 1.10], [-.40, 1.16], [-.34, 1.06], [.34, 1.06], [.40, 1.16], [.62, 1.10], [.62, .62], [.40, .56], [.34, .66], [-.34, .66], [-.40, .56], [-.62, .62]];
    return { t: [g(M), g([[-.40, .56], [-.40, 1.16]]), g([[.40, .56], [.40, 1.16]]), g([[-.055, .66], [-.055, -1.12], [.055, -1.12], [.055, .66]]), ...[0, 1, 2, 3, 4].map(i => g([[-.055, -.52 - i * .12], [.055, -.44 - i * .12]])), g(arco(0, -1.19, .09, 0, 6.283))], f: g(M) }; })(),
  pistola: { t: [[[-1.05, .62], [.98, .62], [1.02, .50], [1.02, .22], [.62, .20], [.90, -.72], [.36, -.80], [.18, -.02], [-1.0, -.02], [-1.05, .10], [-1.05, .62]], [[-1.05, .26], [1.02, .26]], arco(.02, -.14, .24, -.4, -3.6, 9), [[.55, .54], [.55, .34]], [[.67, .54], [.67, .34]], [[.79, .54], [.79, .34]], [[-.86, .62], [-.86, .72], [-.76, .62]]], f: [[-1.05, .62], [.98, .62], [1.02, .22], [.62, .20], [.90, -.72], [.36, -.80], [.18, -.02], [-1.05, -.02]] },
};
const VS = `varying vec3 vL; varying float vD; void main() { vec4 p = vec4(position, 1.);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  #endif
  vL = p.xyz; vec4 m = modelViewMatrix * p; vD = -m.z; gl_Position = projectionMatrix * m; }`;

export function crea(ctx) {
  const { escena } = ctx, G = new THREE.Group(), cosas = [], E3 = { uT: { value: 0 }, uPasa: { value: 0 } }; G.visible = false; escena.add(G);
  const mat = (fs, mas = {}) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...E3, ...mas }, vertexShader: VS, fragmentShader: `uniform float uT, uPasa; varying vec3 vL; varying float vD; float az(float x) { return fract(sin(x * 91.7) * 4375.85); }\n${fs}` }); cosas.push(m); return m; };
  const ve = 'exp(-vD * .012)', tubo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); cosas.push(tubo);
  const NEON = mat(`void main() { float tic = .92 + .08 * step(.12, az(floor(uT * 13.))); gl_FragColor = vec4(vec3(3.4, 1.7, .42) * tic * ${ve} * (1. + uPasa * 2.), 1.); }`);
  // el letrero se deshace en franjas cuando lo cruzas o te le acercas a la cara
  const roto = 'float fr = floor(vL.y * 26.), q = az(fr + floor(uT * 20.)); if (q < uPasa * 1.3 + smoothstep(3.2, .9, vD) * .9) discard;';
  const LETRA = mat(`void main() { ${roto} float ba = .8 + .2 * sin(vL.y * 90. - uT * 9.); gl_FragColor = vec4(vec3(3.6, 2.0, .62) * ba * ${ve}, 1.); }`);
  const RELLENO = mat(`void main() { ${roto} float ba = .55 + .45 * step(.5, fract(vL.y * 24. - uT * .8)); gl_FragColor = vec4(vec3(.62, .30, .07) * ba * ${ve}, 1.); }`);
  const CORTINA = mat(`void main() { float x = abs(vL.x) / 3.1, y = (vL.y + 2.3) / 4.9, ba = .5 + .5 * sin(vL.y * 34. + uT * 5.), on = exp(-abs(length(vL.xy) - uPasa * 5.) * 2.) * step(.01, uPasa) * (1. - uPasa); float o = (.030 + .16 * pow(x, 5.) + .10 * pow(max(0., 1. - y), 4.)) * (.6 + .4 * ba) * smoothstep(.6, 3., vD) + on * .5; gl_FragColor = vec4(vec3(1.5, .72, .2) * o * ${ve}, 1.); }`);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const trazos = (l, r, m) => { const s = []; for (const t of l) for (let i = 1; i < t.length; i++) s.push([t[i - 1], t[i]]); const I = new THREE.InstancedMesh(tubo, m, s.length); s.forEach(([a, b], i) => { A.set(a[0], a[1], a[2] || 0); B.set(b[0], b[1], b[2] || 0); const n = B.clone().sub(A), w = n.length(); Q.setFromUnitVectors(Y, n.divideScalar(w)); I.setMatrixAt(i, M4.compose(A.add(B).multiplyScalar(.5), Q, S.set(r, w + r, r))); }); I.frustumCulled = false; cosas.push(I); return I; };
  // el arco: una estructura oscura con el neón por dentro
  const fierro = new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: .42, metalness: .8 }); cosas.push(fierro);
  const caja = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); cosas.push(g); const m = new THREE.Mesh(g, fierro); m.position.set(x, y, z); G.add(m); };
  for (const s of [-1, 1]) { caja(.26, 5.2, .34, s * 3.32, 2.6, 0); caja(.62, .22, .7, s * 3.32, .11, 0); } caja(6.9, .30, .34, 0, 5.2, 0);
  G.add(trazos([[[-3.14, .1, .1], [-3.14, 4.92, .1], [-2.9, 5.02, .1], [2.9, 5.02, .1], [3.14, 4.92, .1], [3.14, .1, .1]]], .032, NEON));
  const gc = new THREE.PlaneGeometry(6.2, 4.9); cosas.push(gc); const cor = new THREE.Mesh(gc, CORTINA); cor.position.set(0, 2.52, 0); G.add(cor);
  const L = {}; for (const k in DIBUJOS) { const g = new THREE.Group(), s = new THREE.Shape(DIBUJOS[k].f.map(p => new THREE.Vector2(...p))), gs = new THREE.ShapeGeometry(s); cosas.push(gs); g.add(trazos(DIBUJOS[k].t, .020, LETRA), new THREE.Mesh(gs, RELLENO)); g.position.set(0, 2.75, 0); g.scale.setScalar(1.12); g.visible = false; G.add(g); L[k] = g; }
  let n = -1, pasa = 0, cual = '';
  function pon(est) {
    const g = est.inf, c = ctx.motor.infinito.I.cada; for (const p of g.puestos) if (p.n > g.n && p.n % c === 0) {
      if (p.n === n) return; n = p.n; pasa = 0; G.position.set(p.x, p.y, p.z - .45); G.visible = true; cual = g.armas[p.n / c]; for (const k in L) L[k].visible = k === cual; return;
    }
  }
  return {
    G, reinicia(est) { n = -1; pasa = 0; G.visible = false; if (est.inf) pon(est); },
    evento(ev, est) { if (ev[0] === 'arma') pasa = .001; else if (ev[0] === 'tramo') pon(est); },
    cuadro(est, dt) { if (!G.visible) return; E3.uT.value = (E3.uT.value + dt) % 600; if (pasa > 0) pasa = Math.min(1, pasa + dt * 1.6); E3.uPasa.value = pasa; },
    calienta(si) { if (si) { const d = ctx.camara.getWorldDirection(new THREE.Vector3()); G.position.copy(ctx.camara.position).addScaledVector(d, 9); G.position.y -= 2.4; } G.visible = si || n >= 0; for (const k in L) L[k].visible = si || k === cual; },
    suelta() { escena.remove(G); for (const c of cosas) c.dispose?.(); },
  };
}
