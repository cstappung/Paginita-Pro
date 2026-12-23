/* FILO, combate: todo lo que brilla un instante (Combate). Dos dibujos para el
   juego entero: `hilo` (balas, miras láser, chispas: cintas que miran a la
   cámara) y `brillo` (fogonazos), más `sombra` bajo los pies. Se llenan de
   nuevo en cada cuadro; las cantidades son fijas y nada se crea en carrera. */
import * as THREE from 'three';

const HILOS = 380, BRILLOS = 28, SOMBRAS = 40, CHISPAS = 300;

export function crea(ctx) {
  const { escena } = ctx, cosas = [];
  const cuadro = new THREE.PlaneGeometry(1, 1);
  const varios = (n, attrs, mat, orden) => {
    const g = new THREE.InstancedBufferGeometry(); g.index = cuadro.index; g.setAttribute('position', cuadro.attributes.position); g.setAttribute('uv', cuadro.attributes.uv);
    const A = attrs.map(([k, z]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * z), z); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; });
    g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = orden; escena.add(m); cosas.push(g, mat); return { g, A, m, n: 0, max: n };
  };
  const suma = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

  // ---- hilos: de `a` hasta `b`, ancho en metros con un mínimo en pantalla
  const H = varios(HILOS, [['a', 3], ['b', 3], ['c', 4]], new THREE.ShaderMaterial({ ...suma, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 a, b; attribute vec4 c; varying vec2 u; varying vec3 k;
      void main() { u = uv; vec4 A = viewMatrix * vec4(a, 1.), B = viewMatrix * vec4(b, 1.); float cer = -.12;
        if (A.z > cer) A = mix(B, A, clamp((cer - B.z) / (A.z - B.z + 1e-6), 0., 1.)); if (B.z > cer) B = mix(A, B, clamp((cer - A.z) / (B.z - A.z + 1e-6), 0., 1.));
        vec3 p = mix(A.xyz, B.xyz, uv.x), d = B.xyz - A.xyz; vec3 l = normalize(cross(d + vec3(0., 0., 1e-5), p));
        float w = max(c.w, -p.z * .0019); k = c.rgb * min(1., c.w / w + .25); p += l * (uv.y - .5) * 2. * w; gl_Position = projectionMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 u; varying vec3 k; void main() { float y = abs(u.y - .5) * 2.; float f = exp(-y * y * 9.) * .55 + smoothstep(.34, .0, y); f *= smoothstep(0., .22, u.x) * smoothstep(1., .93, u.x); gl_FragColor = vec4(k * f, 1.); }` }), 6);
  // ---- brillos: disco con destello en cruz; con cruz < 0 es un aro
  const B = varios(BRILLOS, [['a', 4], ['c', 4]], new THREE.ShaderMaterial({ ...suma,
    vertexShader: `attribute vec4 a, c; varying vec2 u; varying vec4 k; void main() { u = uv * 2. - 1.; k = c; vec4 p = viewMatrix * vec4(a.xyz, 1.); float f = c.a < 0. ? .45 : max(.4, 1. - .25 / length(p.xyz)); p.xyz *= f; p.xy += position.xy * 2. * a.w * (c.a < 0. ? f : 1.); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec2 u; varying vec4 k; void main() { float r = length(u); if (k.a < 0.) { float o = exp(-pow((r - .86) * 16., 2.)) + .35 * exp(-pow((r - .86) * 5., 2.)); gl_FragColor = vec4(k.rgb * o * smoothstep(1., .95, r), 1.); return; } float f = pow(max(0., 1. - r), 3.); float g = max(0., 1. - abs(u.x)) * exp(-abs(u.y) * 34.) + max(0., 1. - abs(u.y)) * exp(-abs(u.x) * 48.) * .5; gl_FragColor = vec4(k.rgb * (f + g * k.a * (1. - r)), 1.); }` }), 7);
  // ---- sombras de contacto
  const S = varios(SOMBRAS, [['a', 4]], new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 a; varying vec2 u; void main() { u = uv * 2. - 1.; float r = abs(a.w); gl_Position = projectionMatrix * viewMatrix * vec4(a.x + position.x * 2. * r, a.y + .012, a.z - position.y * 2. * r, 1.); }`,
    fragmentShader: `varying vec2 u; void main() { float d = 1. - length(u); if (d <= 0.) discard; gl_FragColor = vec4(0., 0., 0., .72 * d * d * (3. - 2. * d)); }` }), 1);

  // ---- chispas: caen, rebotan y se apagan
  const C = Array.from({ length: CHISPAS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, T: 1, piso: 0, k: 0 })); let sig = 0;
  const TONO = [[9, 3.4, .8], [5, 7, 11], [9, .8, .35], [.55, .75, 1.0]];           // caliente, filo, rojo, agua

  const D = {
    hilo(ax, ay, az, bx, by, bz, w, r, g, b) { const i = H.n; if (i >= H.max) return; H.n++; H.A[0].setXYZ(i, ax, ay, az); H.A[1].setXYZ(i, bx, by, bz); H.A[2].setXYZW(i, r, g, b, w); },
    brillo(x, y, z, radio, r, g, b, cruz = 0) { const i = B.n; if (i >= B.max) return; B.n++; B.A[0].setXYZW(i, x, y, z, radio); B.A[1].setXYZW(i, r, g, b, cruz); },
    sombra(x, y, z, r) { const i = S.n; if (i >= S.max) return; S.n++; S.A[0].setXYZW(i, x, y, z, r); },
    /* `dir`: hacia dónde salen (opcional); `piso`: altura donde rebotan; `lleva`: de quién heredan la velocidad. */
    chispas(x, y, z, n, { dir = null, abre = 1, v = 6, tono = 0, piso = y - 1.5, reparte = .12, lleva = null } = {}) {
      for (let i = 0; i < n; i++) {
        const c = C[sig]; sig = (sig + 1) % CHISPAS; const a = Math.random() * 6.283, q = Math.random() * 2 - 1, s = Math.sqrt(1 - q * q), f = v * (.25 + Math.random() * Math.random() * 1.5);
        let X = s * Math.cos(a), Y = q, Z = s * Math.sin(a); if (dir) { X = dir.x + X * abre * .6; Y = dir.y + Y * abre * .6; Z = dir.z + Z * abre * .6; }
        c.x = x + (Math.random() - .5) * reparte; c.y = y + (Math.random() - .5) * reparte; c.z = z + (Math.random() - .5) * reparte; c.vx = X * f; c.vy = Y * f + 1; c.vz = Z * f; if (lleva) { c.vx += lleva.vx * .8; c.vz += lleva.vz * .8; } c.T = c.t = .16 + Math.random() * Math.random() * .75; c.piso = piso; c.k = tono;
      }
    },
    /* Lo llama el último del cuadro: mueve las chispas y sube todo a la tarjeta. */
    pinta(dt) {
      for (const c of C) {
        if (c.t <= 0) continue; c.t -= dt; if (c.t <= 0) continue;
        c.vy -= 13 * dt; const r = 1 - 1.4 * dt; c.vx *= r; c.vz *= r; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
        if (c.y < c.piso + .01 && c.vy < 0 && c.y > c.piso - .4) { c.y = c.piso + .01; c.vy *= -.38; c.vx *= .7; c.vz *= .7; }
        const e = c.t / c.T, q = e * e * 1.1, k = TONO[c.k], l = c.k === 3 ? .0035 : .024; D.hilo(c.x - c.vx * l, c.y - c.vy * l, c.z - c.vz * l, c.x, c.y, c.z, c.k === 3 ? .0022 : .0035, k[0] * q, k[1] * q * (.4 + .6 * e), k[2] * q * e);
      }
      for (const q of [H, B, S]) { q.g.instanceCount = q.n; q.m.visible = q.n > 0; for (const a of q.A) { a.clearUpdateRanges(); a.addUpdateRange(0, q.n * a.itemSize); a.needsUpdate = q.n > 0; } q.n = 0; }
    },
    limpia() { for (const c of C) c.t = 0; },
    suelta() { for (const c of cosas) c.dispose(); cuadro.dispose(); },
  };
  return D;
}

/* A qué ritmo corre el mundo en este cuadro: tiempo lento y frenazo del corte. */
export const ritmo = est => (est.lento ? .22 : 1) * (est.congela > 0 ? .08 : 1);
/* Altura del piso bajo un punto (para sombras y trozos), o null. */
export function piso(est, x, y, z) {
  let p = null; for (const q of est.cajas) if (x > q[0] && x < q[3] && z > q[2] && z < q[5] && q[4] <= y + .3 && (p === null || q[4] > p)) p = q[4]; return p;
}
