/* FILO, La Corona: la arquitectura. Cada tramo se construye aquí, al cargar, a
   partir de sus mismas cajas (las que chocan): losas de mármol con canto de oro,
   el techo de lapislázuli que se pisa por debajo, columnas estriadas, altares y
   velas de vidrio. No hay modelos que bajar. La sombra suave de los rincones se
   calcula una vez por vértice contra las cajas del tramo. */
import * as THREE from 'three';
import { GLSL } from './luz.js';

const MARMOL = 0, LAPIS = 1, ORO = 2, TIRA = 3, VIDRIO = 4, BRONCE = 5, FRIA = 6;
const azar = (() => { let s = 91; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
/* Direcciones parejas alrededor de +y, más juntas hacia arriba. */
const RAYOS = Array.from({ length: 22 }, (_, i) => { const u = (i + .5) / 22, r = Math.sqrt(u), a = i * 2.39996; return [r * Math.cos(a), Math.sqrt(1 - u), r * Math.sin(a)]; });
const LEJOS = 15;

function taller() {
  const P = [], N = [], K = [], E = []; const LIBRE = [50, 50, 50, 50];
  const cuad = (a, b, c, d, n, m, e) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], q = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    for (const k of q >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(...[a, b, c, d][k]); const w = n[k] && n[k].length ? n[k] : n; N.push(w[0], w[1], w[2]); K.push(m); E.push(...(e ? e[k] : LIBRE)); }
  };
  const L3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const T = {
    P, N, K, E, cuad,
    /* Cara horizontal en rejilla (y; s = 1 mira arriba, −1 abajo). */
    cara(x0, z0, x1, z1, y, s, m, paso = 1.35) {
      const nx = Math.max(1, Math.ceil((x1 - x0) / paso)), nz = Math.max(1, Math.ceil((z1 - z0) / paso)), e = (x, z) => [x - x0, x1 - x, z - z0, z1 - z];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = z0 + (z1 - z0) * j / nz, d = z0 + (z1 - z0) * (j + 1) / nz; cuad([a, y, c], [b, y, c], [b, y, d], [a, y, d], [0, s, 0], m, [e(a, c), e(b, c), e(b, d), e(a, d)]); }
    },
    /* Moldura: un perfil [salida, y, material del pedazo que llega aquí] que da la
       vuelta a un rectángulo. Se escribe desde el canto hacia afuera y abajo;
       con s = −1 va de cabeza. */
    moldura(x0, z0, x1, z1, y, perfil, s = 1, paso = 3.2) {
      const tope = Math.min(x1 - x0, z1 - z0) / 2 - .12;
      for (let i = 1; i < perfil.length; i++) {
        const [o0, h0] = perfil[i - 1], [o1, h1, m] = perfil[i], a = Math.max(-tope, o0), b = Math.max(-tope, o1), dn = L3(-(h1 - h0), b - a, 0);
        for (const [ax, az, bx, bz, nx, nz] of [[x0, z1, x1, z1, 0, 1], [x1, z1, x1, z0, 1, 0], [x1, z0, x0, z0, 0, -1], [x0, z0, x0, z1, -1, 0]]) {
          const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / paso)), tx = (bx - ax) / l, tz = (bz - az) / l;
          const p = (u, o, h) => { const w = u * l, k = Math.max(-o, Math.min(l + o, w <= 0 ? -o : w >= l ? l + o : w)); return [ax + tx * k + nx * o, y + h * s, az + tz * k + nz * o]; };
          for (let j = 0; j < n; j++) cuad(p(j / n, a, h0), p((j + 1) / n, a, h0), p((j + 1) / n, b, h1), p(j / n, b, h1), [nx * dn[0], dn[1] * s, nz * dn[0]], m);
        }
      }
    },
    /* Cuerpo de revolución con estrías: [[radio, y, material]]. */
    torno(x, z, perfil, seg = 40, estria = 0) {
      const r = (a, q) => q * (1 - estria * Math.pow(Math.abs(Math.cos(a * 10)), .7));
      for (let i = 1; i < perfil.length; i++) {
        const [r0, y0] = perfil[i - 1], [r1, y1, m] = perfil[i], e = perfil[i][3] || perfil[i - 1][3] ? 1 : 0, s = L3(y1 - y0, r0 - r1, 0);
        for (let j = 0; j < seg; j++) { const a = j / seg * 6.28319, b = (j + 1) / seg * 6.28319, R = (q, w) => e ? r(w, q) : q, p = (q, w, y) => [x + Math.cos(w) * R(q, w), y, z + Math.sin(w) * R(q, w)], n = w => { const g = e && estria ? .55 * Math.sin(w * 20) : 0; return L3(Math.cos(w) * s[0] - Math.sin(w) * g, s[1], Math.sin(w) * s[0] + Math.cos(w) * g); }; const na = n(a), nb = n(b);
          const A = p(r0, a, y0), B = p(r0, b, y0), C = p(r1, b, y1), D = p(r1, a, y1); cuad(A, B, C, D, Object.assign([na, nb, nb, na], { 0: na }), m); }
      }
    },
    caja(x0, y0, z0, x1, y1, z1, m) { const v = (a, b, c) => [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0]; for (const [n, q] of [[[1, 0, 0], [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)]], [[-1, 0, 0], [v(0, 0, 0), v(0, 1, 0), v(0, 1, 1), v(0, 0, 1)]], [[0, 1, 0], [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)]], [[0, -1, 0], [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)]], [[0, 0, 1], [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)]], [[0, 0, -1], [v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)]]]) cuad(...q, n, m); },
    /* Listón en el plano z = q, de (ax, ay) a (bx, by), que sale `f` hacia s. */
    liston(ax, ay, bx, by, z, s, w, f, m) { const l = Math.hypot(bx - ax, by - ay) || 1, x = -(by - ay) / l * w, y = (bx - ax) / l * w, Z = z + f * s; const a = [ax + x, ay + y], b = [bx + x, by + y], c = [bx - x, by - y], d = [ax - x, ay - y], u = q => [q[0], q[1], Z], v = q => [q[0], q[1], z]; cuad(u(a), u(b), u(c), u(d), [0, 0, s], m); const nx = x / w, ny = y / w; cuad(u(a), u(b), v(b), v(a), [nx, ny, 0], m); cuad(u(d), u(c), v(c), v(d), [-nx, -ny, 0], m); },
  };
  return T;
}

const CANTO = (cara, luz) => [[-.07, 0], [0, -.07, cara], [0, -.20, MARMOL], [.05, -.22, ORO], [.06, -.27, ORO], [.03, -.31, ORO], [0, -.32, ORO], [0, -.52, MARMOL], [-.05, -.53, BRONCE], [-.05, -.62, luz], [0, -.63, BRONCE], [0, -.94, MARMOL], [-.10, -1.05, MARMOL], [-.10, -1.10, MARMOL], [-.42, -1.34, MARMOL], [-.38, -1.38, ORO], [-.38, -1.45, ORO], [-.48, -1.50, ORO], [-.95, -1.95, MARMOL], [-.92, -2.05, ORO], [-1.0, -2.14, ORO], [-1.9, -2.7, MARMOL]];

/* La malla de un tramo, en sus propias coordenadas. `paso` reparte el trabajo
   entre cuadros (mundo.js, `ritmo`): se arma mientras se corre la zona anterior. */
export async function arma(t, paso) {
  const T = taller(), C = t.cajas;
  for (const c of C) {
    await paso(); const [x0, y0, z0, x1, y1, z1, { papel }] = c, X = (x0 + x1) / 2, Z = (z0 + z1) / 2;
    if (papel === 'losa' || papel === 'cielo') {
      const s = papel === 'losa' ? 1 : -1, y = s > 0 ? y1 : y0, cara = s > 0 ? MARMOL : LAPIS, B = .07, P = CANTO(cara, s > 0 ? TIRA : FRIA);
      T.cara(x0 + B, z0 + B, x1 - B, z1 - B, y, s, cara); T.moldura(x0, z0, x1, z1, y, P, s);
      const u = P[P.length - 1], o = Math.min(-u[0], Math.min(x1 - x0, z1 - z0) / 2 - .12); T.cara(x0 + o, z0 + o, x1 - o, z1 - o, y + u[1] * s, -s, MARMOL, 4);
      // remates que cuelgan del revés, cada tanto
      const L = z1 - z0, n = Math.floor(L / 9), w = x1 - x0; if (w > 6) for (let i = 0; i < n; i++) { const z = z0 + L * (i + .5) / n; T.torno(X, z, [[1.5, y - 2.66 * s, MARMOL], [1.35, y - 2.9 * s, ORO], [1.0, y - 3.2 * s, MARMOL], [.5, y - 3.9 * s, MARMOL], [.56, y - 4.0 * s, ORO], [.3, y - 4.15 * s, ORO], [.16, y - 5.2 * s, ORO], [.01, y - 6.1 * s, ORO]].map(q => [q[0], q[1], q[2]]), 18); }
    } else if (papel === 'columna') {
      const a = (x1 - x0) / 2, r = a * .82, h = y1 - y0, n = Math.max(2, Math.ceil((h - 2) / 1.6)), P = [[0, y0, MARMOL], [a * .8, y0, MARMOL]];
      const pie = [[a * .98, .0, MARMOL], [a * .98, .20, MARMOL], [a * .90, .24, ORO], [a * .96, .32, ORO], [a * .92, .40, ORO], [r * 1.02, .46, MARMOL]]; T.caja(x0, y0, z0, x1, y0 + .16, z1, MARMOL); T.caja(x0, y1 - .16, z0, x1, y1, z1, MARMOL);
      const L = [...pie.map(q => [q[0], y0 + .14 + q[1], q[2]])]; for (let i = 0; i <= n; i++) L.push([r * (1 - .05 * i / n), y0 + .72 + (h - 1.7) * i / n, MARMOL, 1]);
      L.push([r * .97, y1 - .93, ORO], [r * 1.05, y1 - .88, ORO], [r * .97, y1 - .82, ORO], [r * 1.0, y1 - .62, MARMOL], [a * .92, y1 - .34, MARMOL], [a * .98, y1 - .30, ORO], [a * .98, y1 - .22, ORO], [a * .90, y1 - .16, MARMOL]); T.torno(X, Z, L, 40, .075);
      const m = (y0 + y1) / 2; T.torno(X, Z, [[r * .985, m - .22, ORO], [r * 1.05, m - .18, ORO], [r * 1.05, m - .10, ORO], [r * 1.0, m - .06, BRONCE], [r * 1.0, m + .06, TIRA], [r * 1.05, m + .10, BRONCE], [r * 1.05, m + .18, ORO], [r * .98, m + .22, ORO]], 40);
    } else if (papel === 'altar') {
      const h = y1 - y0; T.cara(x0 + .06, z0 + .06, x1 - .06, z1 - .06, y1, 1, MARMOL); T.cara(x0 + .06, z0 + .06, x1 - .06, z1 - .06, y0, -1, MARMOL);
      T.moldura(x0, z0, x1, z1, y1, [[-.06, 0], [0, -.06, MARMOL], [0, -.16, MARMOL], [.04, -.18, ORO], [.04, -.26, ORO], [0, -.28, ORO], [-.06, -.31, BRONCE], [-.06, -.39, TIRA], [0, -.42, BRONCE], [-.03, -.50, MARMOL], [-.09, -.54, MARMOL], ...Array.from({ length: 4 }, (_, i) => [-.09, -.54 - (h - 1.2) * (i + 1) / 4, MARMOL]), [-.03, -h + .60, MARMOL], [0, -h + .52, ORO], [.02, -h + .46, ORO], [0, -h + .40, ORO], [0, -h + .06, MARMOL], [-.06, -h, MARMOL]], 1, 2);
      // un sol de oro en cada cara: medio disco con rayos, apoyado en el lado macizo
      const suelo = C.some(q => q !== c && q[6].papel === 'losa' && Math.abs(q[4] - y0) < .2) ? 1 : -1, b = suelo > 0 ? y0 + .62 : y1 - .56, R = Math.min(1.15, h * .30), W = Math.min((x1 - x0) / 2 - .5, h * 1.9);
      for (const s of [1, -1]) {
        const z = s > 0 ? z1 - .09 : z0 + .09, p = (a, r) => [X + Math.cos(a) * r, b + Math.sin(a) * r * suelo], N = 26; for (const [r, w] of [[R, .055], [R * .72, .03]]) for (let i = 0; i < N; i++) { const A = p(Math.PI * i / N, r), B = p(Math.PI * (i + 1) / N, r); T.liston(...A, ...B, z, s, w, .06, ORO); }
        for (let i = 0; i <= N; i++) T.liston(...p(Math.PI * i / N, R * .55), ...p(Math.PI * Math.min(N, i + 1) / N, R * .55), z, s, .035, .05, TIRA);
        for (let i = 1; i < 16; i++) { const a = Math.PI * i / 16, l = Math.min(i % 2 ? h - 1.5 : h * .52, W / Math.max(.12, Math.abs(Math.cos(a))), (h - 1.45) / Math.max(.12, Math.sin(a))); T.liston(...p(a, R * 1.12), ...p(a, Math.max(R * 1.3, l)), z, s, i % 2 ? .030 : .018, .045, ORO); }
      }
    } else if (papel === 'pantalla') {
      const e = (z, y) => [z - z0, z1 - z, y - y0, y1 - y], n = Math.ceil((z1 - z0) / 3), dy = (y1 - y0) / 6; for (const [x, s] of [[x0 + .10, -1], [x1 - .10, 1]]) for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, c = y0 + dy * j, d = c + dy; T.cuad([x, c, a], [x, c, b], [x, d, b], [x, d, a], [s, 0, 0], VIDRIO, [e(a, c), e(b, c), e(b, d), e(a, d)]); }
      const m = (x0 + x1) / 2; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; T.caja(x0, y0, z - .07, x1, y1, z + .07, ORO); } for (const y of [y0, y1 - .22]) T.caja(x0 - .06, y, z0 - .1, x1 + .06, y + .22, z1 + .1, ORO);
      T.torno(m, z0 - .1, [[.01, y1 + 2.4, ORO], [.16, y1 + 1.4, ORO], [.5, y1 + .3, ORO], [.62, y1 + .1, ORO], [.5, y1, ORO]].reverse(), 16); T.torno(m, z0 - .1, [[.5, y0, ORO], [.62, y0 - .1, ORO], [.4, y0 - .7, ORO], [.12, y0 - 2, ORO], [.01, y0 - 3.4, ORO]], 16);
    }
  }
  // sombra de los rincones, por vértice
  const n = T.P.length / 3, ao = new Float32Array(n), ya = new Map(), B = C.map(c => c.slice(0, 6));
  for (let i = 0; i < n; i++) {
    if (!(i & 127)) await paso(); const x = T.P[i * 3], y = T.P[i * 3 + 1], z = T.P[i * 3 + 2], a = T.N[i * 3], b = T.N[i * 3 + 1], c = T.N[i * 3 + 2], k = `${Math.round(x * 20)},${Math.round(y * 20)},${Math.round(z * 20)},${Math.round(a * 3)},${Math.round(b * 3)},${Math.round(c * 3)}`; let v = ya.get(k);
    if (v === undefined) {
      const o = [x + a * .06, y + b * .06, z + c * .06], ux = Math.abs(b) > .9 ? 1 : 0, uy = ux ? 0 : 1; let tx = uy * c, ty = -ux * c, tz = ux * b - uy * a; const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; const sx = b * tz - c * ty, sy = c * tx - a * tz, sz = a * ty - b * tx; let s = 0;
      for (const [p, q, r] of RAYOS) { const d = [tx * p + a * q + sx * r, ty * p + b * q + sy * r, tz * p + c * q + sz * r]; let t0 = LEJOS; for (const g of B) { let e = 0, f = t0; for (let w = 0; w < 3 && e < f; w++) { if (Math.abs(d[w]) < 1e-7) { if (o[w] < g[w] || o[w] > g[w + 3]) f = -1; continue; } const m = (g[w] - o[w]) / d[w], h = (g[w + 3] - o[w]) / d[w]; e = Math.max(e, Math.min(m, h)); f = Math.min(f, Math.max(m, h)); } if (e < f) t0 = Math.min(t0, e); } s += Math.pow(t0 / LEJOS, .7); }
      v = s / RAYOS.length; ya.set(k, v);
    }
    ao[i] = v;
  }
  await paso(true); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(T.N.map(q => Math.round(q * 127))), 3, true)); g.setAttribute('borde', new THREE.Float32BufferAttribute(T.E, 4));
  const k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { k[i * 2] = T.K[i]; k[i * 2 + 1] = ao[i]; } g.setAttribute('km', new THREE.BufferAttribute(k, 2)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}

/* El material de toda la arquitectura. */
export const material = (U, calidad) => new THREE.ShaderMaterial({
  uniforms: U, defines: { CAL: { baja: 0, media: 1, alta: 2 }[calidad] }, vertexShader: GLSL + `attribute vec4 borde;attribute vec2 km;varying vec3 vP,vN,vL;varying vec4 vB;varying float vK,vA;uniform mat4 uSomM;varying vec3 vS;
  void main(){vec4 w=modelMatrix*vec4(position,1.);vP=der(w.xyz);vL=position+vec3(modelMatrix[3].z*.137,0.,0.);vN=derN(normalize(mat3(modelMatrix)*normal));vB=borde;vK=km.x;vA=km.y;vec4 s=uSomM*vec4(vP+vN*.05,1.);vS=s.xyz*.5+.5;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: GLSL + `varying vec3 vP,vN,vL;varying vec4 vB;varying float vK,vA;varying vec3 vS;uniform sampler2D tVeta,tRef,tSom;uniform float uRef,uPlano,uSomK;uniform vec2 uRes;uniform vec4 uDesP[2];uniform vec3 uDesC[2];
  vec4 lee(vec2 p){return texture2D(tVeta,p);}
  float sombra(vec3 n){if(uSomK<.01||vS.x<.0||vS.x>1.||vS.y<0.||vS.y>1.)return 1.;float s=0.,b=.0009;vec2 k=1./vec2(textureSize(tSom,0));
   #if CAL > 0
   float r=azar(gl_FragCoord.xy)*6.283;vec2 q=vec2(cos(r),sin(r));for(int i=0;i<8;i++){float f=sqrt((float(i)+.5)/8.)*2.1;q=mat2(-.7374,.6755,-.6755,-.7374)*q;s+=step(vS.z-b,texture2D(tSom,vS.xy+q*f*k).r);}return mix(1.,s/8.,uSomK);
   #else
   for(int i=0;i<4;i++)s+=step(vS.z-b,texture2D(tSom,vS.xy+(vec2(float(i&1),float(i>>1))-.5)*1.4*k).r);return mix(1.,s/4.,uSomK);
   #endif
  }
  float raya(float d,float c,float w){float a=fwidth(d);return smoothstep(w+a,w,abs(d-c))*min(1.,w/a*1.4);}
  void main(){
   vec3 n=normalize(vN),v=normalize(uOjoD-vP);float ru=.18,me=0.,oc=1.;vec3 col,luz=vec3(0.);vec3 an=abs(n);vec2 p=an.y>.6?vL.xz:an.x>an.z?vL.zy:vL.xy;float l=length(uOjoD-vP);
   bool piso=an.y>.6&&vB.x<49.;float jun=0.;
   if(vK<1.5){ // mármol blanco o lapislázuli
    vec2 q=p*.115;float ta=0.;if(piso){ // baldosas: cada una con su veta girada
      vec2 c=(vec2(vB.x-vB.y,vB.z)*vec2(.5,1.))/2.4+vec2(vK*.5,0.);vec2 i=floor(c+vec2(.5,0.)),f=abs(fract(c+vec2(.5,0.))-.5);ta=azar(i+3.7);q=mat2(cos(ta*6.),sin(ta*6.),-sin(ta*6.),cos(ta*6.))*q+ta*7.;float a=fwidth(c.x)+fwidth(c.y);jun=smoothstep(.4965-a*.5,.4995,max(f.x,f.y))*smoothstep(60.,16.,l);}
    vec4 a=lee(q),b=lee(q*2.7+.31);
    if(vK<.5){col=vec3(.80,.785,.755)*(.86+.20*a.g+.07*(b.a-.5));col=mix(col,vec3(.40,.40,.43),a.r*.62);col=mix(col,vec3(.60,.50,.36),b.b*.34);ru=.13+.10*b.a+.12*a.r;}
    else{col=mix(vec3(.018,.036,.135),vec3(.040,.095,.30),smoothstep(.25,.75,a.g+.3*(b.a-.5)));col=mix(col,vec3(.42,.42,.48),b.r*.20);float o=smoothstep(.80,.97,b.b+.35*a.b);col=mix(col,vec3(.90,.62,.22),o*.8);me=o;ru=.10+.10*b.a;}
    col*=1.-.55*jun;ru+=.3*jun;
    if(piso){ // taracea de oro: dos filetes al borde y una guía por el centro
     float d=min(min(vB.x,vB.y),min(vB.z,vB.w)),x=vB.x-vB.y,o=raya(d,.42,.035)+raya(d,.60,.014);float zz=vB.z;
     if(vK>.5){ // el cielo de abajo: constelaciones
      vec2 c=vec2(x*.5,zz)/3.2,i=floor(c),f=c-i;for(int k=0;k<2;k++){vec2 w=i+vec2(0.,float(k)),h=vec2(azar(w+1.),azar(w+5.))*.7+.15,g=w+vec2(1.,0.),h2=vec2(azar(g+1.),azar(g+5.))*.7+.15+vec2(1.,0.);vec2 A=h+vec2(0.,float(k)),B2=h2+vec2(0.,float(k));vec2 pa=f-A,ba=B2-A;float t=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float e=length(pa-ba*t);float w1=fwidth(c.x)+.0001;if(d>.75)o+=smoothstep(.006+w1,.004,e)*.5*min(1.,.006/w1);vec2 r=abs(pa);float es=smoothstep(.085,.0,r.x+r.y*.0)*smoothstep(.012,.0,r.y)+smoothstep(.085,.0,r.y)*smoothstep(.012,.0,r.x)+smoothstep(.03,.018,length(pa));if(d>.75){o+=es;luz+=vec3(1.,.82,.5)*es*(.35+.9*uTira)*smoothstep(50.,12.,l);}}
     }else{float m=abs(x)*.5;vec2 c=vec2(m,mod(zz,7.2)-3.6);float r=length(c);if(min(vB.x,vB.y)+abs(x)*.5>3.4)o+=(raya(r,1.25,.028)+raya(r,1.05,.012)+raya(abs(c.x)+abs(c.y),.78,.016)+smoothstep(.10,.08,r)+raya(m,.0,.012)*step(1.25,r))*smoothstep(1.2,1.6,min(vB.z,vB.w));}
     o=min(1.,o);col=mix(col,vec3(.86,.58,.22),o);me=max(me,o);ru=mix(ru,.24,o);
     float tib=exp(-d*1.9);luz+=(vK>.5?vec3(.22,.50,1.):vec3(1.,.66,.30))*tib*.12*uTira*col;
    }
   }else if(vK<2.5){col=vec3(.88,.58,.21);me=1.;ru=.22+.16*lee(p*.9).a;}
   else if(vK<3.5||vK>5.5){col=vec3(.1);luz=(vK>5.5?vec3(.36,.72,1.35):vec3(1.35,.92,.46))*(1.1+2.7*uTira);}
   else if(vK<4.5){ // vela: vidrio marfil con luz que corre a lo largo
    float d=min(vB.z,vB.w),y=vB.z,z=vB.x;col=vec3(.62,.66,.72);ru=.08;float h=fract(y*.5),a=smoothstep(.035,.0,abs(h-.5))*1.;float w=fract(z*.055+uT*.55+floor(y*.5)*.37);luz=vec3(.30,.80,1.15)*(a*(.25+2.6*pow(w,9.))+.10+.10*sin(y*1.3+uT))*(.55+.75*uTira);float g=lee(vec2(z,y)*.11).g;luz*=.7+.6*g;luz+=uHor*.12;}
   else{col=vec3(.20,.12,.05);me=1.;ru=.34;}
   float ao=mix(vA,1.,.06),nl=max(dot(n,uSolD),0.),so=nl>0.?sombra(n):0.;
   // luz del cielo: arriba el cenit, abajo las nubes; lo tapado recibe el rebote del mármol
   vec3 ar=uHor*.42+uCen*.95+uNub*.10,ab=mix(uSom,uNub,.42),am=mix(ab,ar,n.y*.5+.5);vec3 reb=(uLuz*.10*max(uSolD.y,.15)+ar*.20)*vec3(1.,.93,.84);am=am*ao+reb*(1.-ao)+vec3(.05,.038,.028)*uTira*(1.-ao*.5);
   vec3 c=col*(1.-me)*(am+uLuz*nl*so*.36);
   vec3 r=reflect(-v,n);float fr=mix(.045,1.,pow(1.-max(dot(n,v),0.),5.)*(1.-ru*.6));vec3 es=cielo(r,ru)*mix(1.,smoothstep(.1,.75,vA),.86)*(r.y>.0?1.:.8);es+=reb*(1.-ao)*.7;if(so<1.)es=min(es,mix(uHor*2.+uCen+uSom,es,so));
   #if CAL > 0
   vec3 nw=uVolt.z>.5?vec3(-n.xy,n.z):n;float yw=uVolt.z>.5?uVolt.y-vP.y:vP.y;if(uRef>.001&&nw.y>.9&&abs(yw-uPlano)<.05){vec2 su=gl_FragCoord.xy/uRes;su.y=1.-su.y;float on=(lee(p*.33).a-.5)*.012;vec3 q=textureLod(tRef,su+on,min(5.,ru*9.+jun*2.)).rgb;es=mix(es,min(q,vec3(3.)),uRef);fr=max(fr,.075);}
   #endif
   vec3 f0=mix(vec3(fr),col*mix(1.,1.25,pow(1.-max(dot(n,v),0.),4.)),me);c+=es*f0*(me>.5?mix(.55,1.,ao):1.);
   for(int i=0;i<2;i++){vec3 d=der(uDesP[i].xyz)-vP;float e=length(d);c+=(col*.5+.06)*uDesC[i]*max(dot(n,d/e)*.8+.2,0.)*pow(max(0.,1.-e/uDesP[i].w),2.)*.6;}
   c+=luz;gl_FragColor=vec4(bruma(c,vP),1.);}`,
});

/* Lo mismo sin color: para la sombra del sol. */
export const soloFondo = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
