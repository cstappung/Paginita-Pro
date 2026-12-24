/* FILO: lo que recibe los tiros en un trazado con pistola (Nivel con pistola).
   Lo crea y lo mueve pistola.js.
     blancos  caja eléctrica, mando colgado y bidón. Los que abren algo llevan
              tubos verdes, y un tubo verde los une a lo que mueven
     partes   cortina, pantalla y contenedor, con sus rieles y grúas; el portón
              que pide varias cajas lleva una luz por cada una
     tiros    balas que se ven pasar, marcas en los muros, humo y explosiones
     módulos  en «Sin fin» las puertas son copias que se mudan de tramo
              (niveles/cierres.js): se arman una vez y se llevan a su lugar
   Las piezas y la piel de metal son las de moviles.js. Todo se crea al cargar. */
import * as THREE from 'three';
import { taller, fragmento, ACERO, FRANJA, LUZ, NEGRO, PLANCHA, PINTURA, PANTALLA } from './moviles.js';
import { NIEBLA } from './materiales.js';

const VERDE = [.42, 1, .07], ROJO = [1, .05, .03], BLANCO = [.75, .92, 1], AMBAR = [1, .36, .03];
const LEJOS = 95, MARCAS = 40, HUMOS = { baja: 34, media: 64, alta: 96 }, MAXH = 96, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* Celdas de letrero.webp: LA CORONA y AGUA PURA (sin los bordes). */
const AVISO = [[.583, .688, .414, .153], [.02, .688, .54, .153]];

const VERT = /* glsl */`
in vec3 tangente;in vec4 cara;in float clase;uniform vec3 uMov;
out vec3 vW,vL,vN,vT;out vec4 vC;flat out int vK;flat out float vS,vH;
void main(){vH=1.;vL=position;vW=(modelMatrix*vec4(position,1.)).xyz+uMov;vN=normal;vT=tangente;vC=cara;vK=int(clase+.5);vS=fract(dot(floor(position-tangente*cara.x-cross(normal,tangente)*cara.y),vec3(.317,.713,.519)));gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
/* Los cuatro letreros que más alumbran la pieza, elegidos al cargar. */
const LUZ_CIUDAD = /* glsl */`
 for(int i=0;i<4;i++){vec3 l=uLp[i].xyz-vW;float d2=dot(l,l);l/=sqrt(d2);vec3 k=uLq[i]*uLp[i].w/(5.+d2);dif+=k*max(dot(N,l)*.8+.2,0.);esp+=k*ggx(N,V,l,max(ru,.14))*(F0+.04)*3.;}`;
const FRAG = 'uniform vec4 uLp[4];uniform vec3 uLq[4];\n' + fragmento(LUZ_CIUDAD).replace(/precision highp sampler2DArray;/, '');

export function crea(ctx) {
  const { escena, trazado: T, mundo } = ctx, U = mundo.U, cosas = [], B = [], P = [], blancos = T.blancos || [], partes = T.partes || [];
  let D = null, tibio = false, reloj = 0, usa = HUMOS[ctx.calidad] || 64;

  // ---------- armar ----------
  /* Junta piezas ya giradas en una sola malla con su material. */
  function pieza(lista, x, y, z, neon, { pinta = [[.8, .4, .03], [.02, .02, .022]], pan = null, tubos = [] } = {}) {
    const pos = [], nor = [], tan = [], cara = [], clase = [];
    for (const [t, g = 0, o = [0, 0, 0]] of lista) {
      const d = t.datos(), c = Math.cos(g), s = Math.sin(g), gira = (A, q, m) => { for (let i = 0; i < A.length; i += 3) { const X = A[i], Z = A[i + 2]; q.push(c * X + s * Z + (m ? o[0] : 0), A[i + 1] + (m ? o[1] : 0), -s * X + c * Z + (m ? o[2] : 0)); } };
      gira(d.pos, pos, true); gira(d.nor, nor); gira(d.tan, tan); for (const q of d.cara) cara.push(q); for (const q of d.clase) clase.push(q);
    }
    const h = new THREE.BufferGeometry(), at = (n, a, k) => h.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', pos, 3); at('normal', nor, 3); at('tangente', tan, 3); at('cara', cara, 4); at('clase', clase, 1); h.computeBoundingSphere();
    const v = a => V(...a), usaU = {}; for (const k of ['tPiel', 'tRel', 'tRuido', 'uT', 'uDesP', 'uDesC', 'uFarol', 'tLetrero']) usaU[k] = U[k];
    const L = cercanas(x + h.boundingSphere.center.x, y + h.boundingSphere.center.y, z + h.boundingSphere.center.z);
    const u = { ...usaU, uMov: { value: V() }, uNeon: { value: v(neon) }, uVivo: { value: 1 }, uPa: { value: v(pinta[0]) }, uPb: { value: v(pinta[1]) }, uPan: { value: new THREE.Vector4(...(pan || [0, 0, 1, 1])) }, uA: { value: [0, 1, 2].map(i => tubos[i] ? v(tubos[i][0]) : V()) }, uB: { value: [0, 1, 2].map(i => tubos[i] ? v(tubos[i][1]) : V()) }, uLp: { value: L.map(l => l[0]) }, uLq: { value: L.map(l => l[1]) } };
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: u }), q = new THREE.Mesh(h, m); q.position.set(x, y, z); q.updateMatrix(); q.updateMatrixWorld(); q.matrixAutoUpdate = false; q.frustumCulled = false; escena.add(q); cosas.push(h, m);
    return { q, u, c: h.boundingSphere.center.clone().add(q.position), r: h.boundingSphere.radius };
  }
  function cercanas(x, y, z) {
    const L = (mundo.luces || []).map(l => { const a = l.p[0] - x, b = l.p[1] - y, c = l.p[2] - z; return [(l.pot || 10) / (a * a + b * b + c * c + 6), l]; }).sort((a, b) => b[0] - a[0]).slice(0, 4), o = L.map(([, l]) => [new THREE.Vector4(l.p[0], l.p[1], l.p[2], (l.pot || 10) * .9), V(...l.c)]);
    const F = [[[6, 8, 9], [.9, .35, .55]], [[-7, 6, 8], [.25, .6, 1]], [[0, 12, 2], [.6, .62, .75]]]; while (o.length < 4) { const [p, c] = F[o.length % 3]; o.push([new THREE.Vector4(x + p[0], y + p[1], z + p[2], 60), V(...c)]); } return o;
  }
  const dentro = (x, y, z) => T.cajas.some(q => x > q[0] && x < q[3] && y > q[1] && y < q[4] && z > q[2] && z < q[5]);
  /* Hacia dónde mira lo que está en un muro: al revés del muro que tiene pegado. */
  const frente = b => { for (const [x, z, g] of [[0, -1, 0], [0, 1, Math.PI], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2]]) if (dentro(b.x + x * .4, b.y, b.z + z * .4)) return g; return 0; };
  /* El muro que rodea la cortina en «Sin fin»: abajo planchas y contrafuertes,
     arriba una persiana de vigas que deja ver el cielo pero no pasar. */
  function muralla(m, p, W, H) {
    const { ancho: A, alto: T, aviso } = p.marco, c = p.caja, x = (c[0] + c[3]) / 2, zf = .45, zb = -.45, M = 6.1, L = [[-A - x, -W - .3], [W + .3, A - x]];
    for (const [a, b] of L) {
      m.caja(a, -.4, zb, b, M, zf - .12, PLANCHA); m.caja(a, 0, zf - .12, b, .42, zf + .02, FRANJA); m.caja(a, M - .16, zf - .12, b, M + .1, zf + .1);
      const n = Math.max(1, Math.round((b - a) / 1.25)), w = (b - a) / n; for (let i = 0; i <= n; i++) m.caja(a + i * w - .07, .42, zf - .12, a + i * w + .07, M - .16, zf + .06);
      for (let i = 0; i < n; i++) { const X = a + i * w, k = [X + .16, X + w - .16]; m.caja(k[0], .62, zf - .12, k[1], 2.3, zf - .06, PINTURA); m.caja(k[0], 2.48, zf - .12, k[1], 4.2, zf - .06, PINTURA); m.caja(k[0], 4.38, zf - .12, k[1], M - .34, zf - .06, PINTURA); }
      m.tubo([a, 2.39, zf + .02], [b, 2.39, zf + .02], .03, ACERO); m.tubo([a, 4.29, zf + .02], [b, 4.29, zf + .02], .03, ACERO);
    }
    m.caja(-W - .3, H + .6, zb, W + .3, M, zf - .12, PLANCHA); m.caja(-W - .3, M - .16, zf - .12, W + .3, M + .1, zf + .1);
    for (let i = 0; i < 4; i++) m.caja(-W + .1 + i * W / 2, H + .85, zf - .12, -W - .1 + (i + 1) * W / 2, M - .34, zf - .05, PINTURA);
    const a = -A - x, b = A - x, n = 8, w = (b - a) / n; for (let i = 0; i <= n; i++) m.barra([a + i * w, M, -.1], [a + i * w, T, -.1], .16, .3); for (let y = M + .34; y < T - .1; y += .42) m.caja(a, y, -.2, b, y + .17, .06); m.caja(a, T - .16, -.3, b, T + .06, .2, FRANJA);
    for (const s of [0, 1]) for (let i = 0; i < n; i += 2) m.barra([a + (i + s) * w, M, -.34], [a + (i + 1 - s) * w, T, -.34], .09);
    if (aviso) { const X = aviso[0] - x, Y = aviso[1], a = aviso[0] > 0 ? 1.7 : 1.3; m.caja(X - a - .12, Y - .72, zf - .06, X + a + .12, Y + .72, zf + .12, NEGRO); m.plano([X, Y, zf + .14], [0, 0, 1], [1, 0, 0], a, .6, PANTALLA); for (const s of [-1, 1]) m.barra([X + s * 1.2, Y + .72, zf], [X + s * 1.2, M, zf], .06); }
  }
  const quePasa = k => partes.findIndex(p => [].concat(p.con).includes(k));

  function cerradura(b, k) {
    const t = taller(), w = .30, h = .38, f = .16, g = frente(b);
    t.caja(-w, -h, -f, w, h, .02, PLANCHA); t.caja(-w - .03, h, -f, w + .03, h + .05, .07); t.caja(-w + .06, -h + .07, .02, w - .06, h - .07, .05, NEGRO); t.caja(-w + .03, -h - .05, -f, w - .03, -h, -.02);
    for (const s of [-1, 1]) for (const y of [-.24, .24]) t.caja(s * w - .03, y - .05, -.02, s * w + .03, y + .05, .05);
    const R = .21, z = .075, N = 12; for (let i = 0; i < N; i++) { const a = i / N * 6.28319, e = (i + 1) / N * 6.28319; t.tubo([Math.cos(a) * R, Math.sin(a) * R, z], [Math.cos(e) * R, Math.sin(e) * R, z], .024); }
    t.tubo([-.05, 0, z], [.05, 0, z], .05); for (const s of [-1, 1]) t.tubo([s * (w + .05), -h, .03], [s * (w + .05), h, .03], .018);
    const c = cable(b, partes[quePasa(k)], g); return pieza([[t, g], ...(c ? [[c]] : [])], b.x, b.y, b.z, VERDE, { tubos: [[[-R, 0, z], [R, 0, z]]] });
  }
  /* El tubo que va de la caja a su puerta: sube, corre por el muro y llega al dintel. */
  function cable(b, p, g) {
    if (!p) return null; const c = p.caja, t = taller(), ex = c[3] - c[0] < c[5] - c[2], Y = c[4] + .34 - b.y, fx = Math.sin(g) * -.09, fz = Math.cos(g) * -.09, zd = ex ? (b.z < c[2] ? c[2] : b.z > c[5] ? c[5] : b.z) - b.z : c[5] + .42 - b.z, xd = ex ? c[0] - .42 - b.x : (b.x < c[0] ? c[0] : b.x > c[3] ? c[3] : b.x) - b.x, sube = Y > 0 ? .4 : -.4;
    const pt = ex ? [[fx, sube, fz], [fx, Y, fz], [fx, Y, zd]] : Math.abs(fx) > .05 ? [[fx, sube, fz], [fx, Y, fz], [fx, Y, zd], [xd, Y, zd]] : [[fx, sube, fz], [fx, Y, fz], [xd, Y, fz]];
    for (let i = 0; i + 1 < pt.length; i++) if (Math.hypot(...pt[i].map((q, j) => q - pt[i + 1][j])) > .06) t.tubo(pt[i], pt[i + 1], .026); return t;
  }
  /* El mando de una grúa: cuelga de un cable y tiene una luz por lado. */
  function gancho(b, k) {
    const t = taller(), w = .27, h = .40, alto = altoDe(partes[quePasa(k)]) - b.y; t.caja(-w, -h, -w, w, h, w, FRANJA); t.caja(-w - .03, h, -w - .03, w + .03, h + .07, w + .03); t.caja(-w - .03, -h - .06, -w - .03, w + .03, -h, w + .03);
    for (const s of [-1, 1]) { for (const y of [-.2, 0, .2]) t.tubo([-.15, y, s * (w + .035)], [.15, y, s * (w + .035)], .042); for (const y of [-.2, 0, .2]) t.tubo([s * (w + .035), y, -.15], [s * (w + .035), y, .15], .042); }
    t.barra([0, h, 0], [0, h + .5, 0], .10); t.tubo([.045, h + .3, 0], [.045, alto, 0], .022); t.tubo([-.03, h, 0], [-.03, alto, 0], .022, NEGRO);
    return pieza([[t]], b.x, b.y, b.z, VERDE, { tubos: [[[-.15, 0, w], [.15, 0, w]]] });
  }
  function bidon(b) {
    const t = taller(), y0 = -.55, H = .92, r = .29, G = 18; t.tubo([0, y0, 0], [0, y0 + H, 0], r, PINTURA, 0, G); t.tubo([0, y0 + .28, 0], [0, y0 + .62, 0], r + .004, FRANJA, 0, G); for (const y of [0, .31, .61, .9]) t.tubo([0, y0 + y - .018, 0], [0, y0 + y + .018, 0], r + .016, ACERO, 0, G);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, c = Math.cos(a), s = Math.sin(a); t.plano([0, y0 + H - .012 - i * .0004, 0], [0, 1, 0], [c, 0, s], r * .96, r * .27, PLANCHA); }
    t.tubo([.14, y0 + H - .02, .05], [.14, y0 + H + .03, .05], .035, NEGRO); for (const [a, e] of [[0, .24], [.5, .74]]) for (let i = 0; i < 5; i++) { const q = (a + (e - a) * i / 5) * 6.283, w = (a + (e - a) * (i + 1) / 5) * 6.283, R = r + .03; t.tubo([Math.cos(q) * R, y0 + .76, Math.sin(q) * R], [Math.cos(w) * R, y0 + .76, Math.sin(w) * R], .014); }
    return pieza([[t, b.x * 1.7]], b.x, b.y, b.z, AMBAR, { pinta: [[.62, .035, .012], [.75, .62, .05]] });
  }

  /* Cada parte: lo que se corre y, aparte, lo fijo que la sostiene. Se escriben
     mirando a +z y centradas; `g` las gira hacia donde llega el jugador. */
  const altoDe = p => p.tipo === 'letrero' ? p.caja[4] + 1.5 : p.caja[4] + 7.2;
  function cortina(p) {
    const c = p.caja, ex = c[3] - c[0] < c[5] - c[2], g = ex ? -Math.PI / 2 : 0, W = (ex ? c[5] - c[2] : c[3] - c[0]) / 2, H = c[4] - c[1], x = (c[0] + c[3]) / 2, z = (c[2] + c[5]) / 2, t = taller(), m = taller(), paso = .115, n = Math.floor((H - .22) / paso);
    for (let i = 0; i < n; i++) { const y = .20 + i * paso; t.caja(-W, y, -.03, W, y + paso * .80, .055, PINTURA); t.caja(-W, y + paso * .80, -.03, W, y + paso, .02, NEGRO); }
    t.caja(-W, 0, -.06, W, .20, .09, FRANJA); t.caja(-W, .20 + n * paso, -.03, W, H, .03, PLANCHA); for (const s of [-1, 1]) t.caja(s * W * .55 - .16, .07, .09, s * W * .55 + .16, .12, .14);
    // fijo: rieles, dintel con el tambor, y la barra que está roja o blanca
    const F = .45, d = F + .16; for (const s of [-1, 1]) { m.caja(s * (W + .16) - .16, 0, -.1, s * (W + .16) + .16, H + .1, F + .08, PLANCHA); m.caja(s * (W + .06) - .07, 0, F + .08, s * (W + .06) + .07, H, F + .14); m.caja(s * (W + .24) - .06, 0, F + .08, s * (W + .24) + .06, 1.1, F + .1, FRANJA); }
    m.caja(-W - .34, H, -.1, W + .34, H + .58, d, PLANCHA); m.caja(-W - .38, H + .56, -.1, W + .38, H + .64, d + .06); m.caja(-W - .3, H + .02, d, W + .3, H + .1, d + .04, FRANJA); m.tubo([-W, H + .24, d + .05], [W, H + .24, d + .05], .045); for (const s of [-1, 0, 1]) m.caja(s * W - .05, H + .16, d, s * W + .05, H + .32, d + .08);
    if (p.marco) muralla(m, p, W, H);
    m.tubo([-W - .02, .1, F + .16], [-W - .02, H - .05, F + .16], .018); m.tubo([W + .02, .1, F + .16], [W + .02, H - .05, F + .16], .018);
    const L = [[-W, H + .24, d + .1], [W, H + .24, d + .1]], cs = Math.cos(g), sn = Math.sin(g), gi = q => [cs * q[0] + sn * q[2], q[1], -sn * q[0] + cs * q[2]];
    return { mueve: pieza([[t, g]], x, c[1], z, ROJO, { pinta: [[.09, .13, .15], [.02, .02, .022]], tubos: [L.map(gi)] }), fijo: pieza([[m, g]], x, c[1], z, ROJO, { tubos: [L.map(gi)], ...(p.marco && { pinta: [[.10, .15, .17], [.02, .02, .022]], pan: AVISO[p.marco.aviso?.[0] > 0 ? 1 : 0] }) }) };
  }
  /* Un portón que pide varias cajas lleva una luz por cada una en el dintel, en
     el orden en que se ven: roja si falta, blanca cuando ya le diste. */
  function luces(p) {
    const c = p.caja, ex = c[3] - c[0] < c[5] - c[2], g = ex ? -Math.PI / 2 : 0, H = c[4] - c[1], x = (c[0] + c[3]) / 2, z = (c[2] + c[5]) / 2, lado = k => ex ? blancos[k].z : blancos[k].x, con = [...p.con].sort((a, b) => lado(a) - lado(b));
    return con.map((k, i) => {
      const t = taller(), X = (i - (con.length - 1) / 2) * 1.15, Y = H + .31, Z = .72; t.caja(X - .36, Y - .36, Z - .14, X + .36, Y + .36, Z, NEGRO); t.caja(X - .40, Y + .36, Z - .14, X + .40, Y + .41, Z + .16);
      for (const R of [.07, .15, .23]) for (let q = 0; q < 14; q++) { const a = q / 14 * 6.28319, e = (q + 1) / 14 * 6.28319; t.tubo([X + Math.cos(a) * R, Y + Math.sin(a) * R, Z + .02], [X + Math.cos(e) * R, Y + Math.sin(e) * R, Z + .02], .036); }
      const s = Math.sin(g), cs = Math.cos(g), o = [cs * X + s * (Z + .05), Y, -s * X + cs * (Z + .05)]; return { ...pieza([[t, g]], x, c[1], z, ROJO), k, o: [x + o[0], c[1] + o[1], z + o[2]] };
    });
  }
  function letrero(p, i) {
    const c = p.caja, largo = c[5] - c[2] > c[3] - c[0], x = (c[0] + c[3]) / 2, z = (c[2] + c[5]) / 2, L = Math.max(c[5] - c[2], c[3] - c[0]) / 2, E = Math.min(c[5] - c[2], c[3] - c[0]) / 2, H = c[4] - c[1], cae = -p.va[1];
    // la cara que se corre mira a donde el jugador tiene la ruta
    const r = p.mira ? [x + p.mira * 9, 0, z] : T.ruta.reduce((a, q) => { const d = Math.hypot(q[0] - x, q[2] - z); return d < a[0] ? [d, q] : a; }, [1e9])[1], g = largo ? (r[0] > x ? Math.PI / 2 : -Math.PI / 2) : (r[2] > z ? 0 : Math.PI), t = taller(), m = taller(), z0 = E;
    t.caja(-L, 0, -E, L, H, E - .16, PLANCHA); const y0 = 2.4, y1 = H - .7; t.plano([0, (y0 + y1) / 2, z0 - .02], [0, 0, 1], [1, 0, 0], L - .5, (y1 - y0) / 2, PANTALLA); t.plano([0, (y0 + y1) / 2, -E - .02], [0, 0, -1], [-1, 0, 0], L - .5, (y1 - y0) / 2, PANTALLA);
    t.caja(-L, y1, E - .16, L, H, E, PLANCHA); t.caja(-L, y0 - .5, E - .16, L, y0, E); t.caja(-L, .5, E - .16, L, y0 - .5, E - .06, FRANJA); t.caja(-L, 0, E - .16, L, .5, E, PLANCHA); for (const s of [-1, 1]) t.caja(s * (L - .25) - .25, 0, E - .16, s * (L - .25) + .25, H, E, PLANCHA);
    const n = 9; for (let q = 0; q <= n; q++) { const X = -L + 2 * L * q / n; t.caja(X - .05, .5, E - .06, X + .05, y0 - .5, E); } t.tubo([-L + .5, y0 - .06, E + .02], [L - .5, y0 - .06, E + .02], .05); t.tubo([-L + .5, y1 + .06, E + .02], [L - .5, y1 + .06, E + .02], .035);
    for (const s of [-1, 1]) for (const Y of [1.2, H - 1.2]) t.caja(s * L * .6 - .4, Y - .35, -E - .3, s * L * .6 + .4, Y + .35, -E);   // patines sobre los rieles
    // rieles por detrás, de abajo de la calle hasta la cercha de arriba
    const pie = -34 - c[1], alto = H + 1.5; for (const s of [-1, 1]) { const X = s * L * .6, zz = -E - .45; for (const a of [-.32, .32]) for (const e of [0, -.7]) m.barra([X + a, pie, zz + e], [X + a, alto + 1, zz + e], .12); for (let Y = -cae - 6, d = 0; Y < alto + .8; Y += .9, d = 1 - d) { m.barra([X - .32, Y, zz], [X + .32, Y, zz], .05); m.barra([X + (d ? .32 : -.32), Y, zz - .7], [X + (d ? -.32 : .32), Y + .9, zz - .7], .05); m.barra([X - .32, Y + (d ? .9 : 0), zz], [X - .32, Y + (d ? 0 : .9), zz - .7], .05); } m.caja(X - .7, alto, -E - 1.3, X + .7, alto + .8, E + .2, PLANCHA); }
    for (const Y of [alto, alto + 1]) for (const e of [-E - .45, -E - 1.15]) m.barra([-L - 1.5, Y, e], [L + 1.5, Y, e], .12); for (let q = 0; q < 14; q++) { const w = (2 * L + 3) / 14, X = -L - 1.5 + w * q; m.barra([X, alto + (q % 2), -E - .45], [X + w, alto + 1 - q % 2, -E - .45], .06); }
    for (const s of [-1, 1]) for (const e of [-.5, .5]) m.tubo([s * L * .6 + e, H - .2, 0], [s * L * .6 + e, alto, 0], .035, NEGRO);
    brazo(m, p, x, c[1], z, g, alto + .4, -E - .5);
    return { mueve: pieza([[t, g]], x, c[1], z, AMBAR, { pan: AVISO[i % 2] }), fijo: pieza([[m, g]], x, c[1], z, AMBAR) };
  }
  /* Un brazo desde la estructura hasta donde cuelga el mando. */
  function brazo(m, p, x, y, z, g, Y, hz) { const b = blancos[[].concat(p.con)[0]], cs = Math.cos(-g), sn = Math.sin(-g), dx = b.x - x, dz = b.z - z, X = cs * dx + sn * dz, Z = -sn * dx + cs * dz; m.barra([X, Y, hz], [X, Y, Z + .25], .14); m.barra([X * .82, Y, hz], [X, Y, hz], .14); m.barra([X * .82, Y, hz], [X, Y, Z * .5], .07); m.caja(X - .16, Y - .3, Z - .16, X + .16, Y + .1, Z + .16, PLANCHA); }
  function carga(p) {
    const c = p.caja, x = (c[0] + c[3]) / 2, z = (c[2] + c[5]) / 2, L = (c[5] - c[2]) / 2, E = (c[3] - c[0]) / 2, H = c[4] - c[1], g = Math.PI / 2, t = taller(), m = taller();
    // contenedor: costados de chapa plegada, marco y cantoneras
    t.caja(-L + .05, .12, -E + .08, L - .05, H - .08, E - .08, PINTURA); const n = Math.round(L * 2 / .30); for (let i = 0; i < n; i++) { const X = -L + .14 + i * (2 * L - .28) / n; for (const s of [-1, 1]) t.caja(X, .16, s > 0 ? E - .08 : -E + .03, X + .15, H - .12, s > 0 ? E - .03 : -E + .08, PINTURA); }
    for (let i = 0; i < 16; i++) { const X = -L + .3 + i * (2 * L - .6) / 16; t.caja(X, H - .08, -E + .1, X + .3, H - .035, E - .1, PINTURA); }
    for (const s of [-1, 1]) { for (const Y of [.07, H - .07]) t.caja(-L, Y - .07, s * (E - .07) - .07, L, Y + .07, s * (E - .07) + .07, PINTURA); for (const e of [-1, 1]) { t.caja(e * (L - .08) - .08, 0, s * (E - .08) - .08, e * (L - .08) + .08, H, s * (E - .08) + .08, PINTURA); for (const Y of [.09, H - .09]) t.caja(e * (L - .1) - .105, Y - .095, s * (E - .1) - .105, e * (L - .1) + .105, Y + .095, s * (E - .1) + .105); } }
    for (const e of [-1, 1]) { for (const s of [-1, 1]) for (const q of [.35, .75]) t.tubo([e * (L + .01), .2, s * E * q], [e * (L + .01), H - .2, s * E * q], .025, ACERO); t.caja(e * L - .02, .3, -.02, e * L + .02, H - .3, .02, NEGRO); }
    for (const s of [-1, 1]) t.tubo([-L + .2, H + .01, s * (E - .03)], [L - .2, H + .01, s * (E - .03)], .03);   // el borde de arriba se lee: ahí se pisa
    // grúa: marco que lo sostenía, eslingas, gancho, pluma y torre
    const y0 = H + .35, yg = H + 4.6, yp = H + 7.2; for (const s of [-1, 1]) { m.barra([-L * .92, y0, s * E * .8], [L * .92, y0, s * E * .8], .18); m.barra([s * L * .92, y0, -E * .9], [s * L * .92, y0, E * .9], .22, .22, FRANJA); for (const e of [-1, 1]) { m.barra([s * L * .92, y0 - .3, e * E * .8], [s * L * .92, y0, e * E * .8], .12); m.tubo([s * L * .9, y0, e * E * .8], [0, yg, 0], .03, NEGRO); } }
    m.caja(-.3, yg - .1, -.22, .3, yg + .8, .22, FRANJA); for (const s of [-1, 1]) m.tubo([s * .12, yg + .7, 0], [s * .12, yp, 0], .03, NEGRO); m.caja(-.7, yp - .1, -.8, .7, yp + .25, .8, PLANCHA);
    // en su marco, −x del mundo es… la pluma corre por z local, desde la torre
    const lado = -1, zt = lado * 9.2, yb = (p.pilar ? -34 : 12) - c[1], fin = 5; for (const a of [-.6, .6]) { for (const Y of [yp + .25, yp + 1.5]) m.barra([Y > yp + 1 ? 0 : a, Y, zt - 4], [Y > yp + 1 ? 0 : a, Y, fin], .13); for (let i = 0; i < 15; i++) { const w = (fin - zt + 4) / 15, Z = zt - 4 + i * w; m.barra([a, yp + .25, Z], [0, yp + 1.5, Z + w / 2], .06); m.barra([0, yp + 1.5, Z + w / 2], [a, yp + .25, Z + w], .06); } }
    for (const a of [-.6, .6]) for (const e of [-.6, .6]) m.barra([a, yb, zt + e], [a, yp + .3, zt + e], .15); for (let Y = yb, d = 0; Y < yp - .6; Y += 1.2, d = 1 - d) for (const a of [-.6, .6]) { m.barra([a, Y, zt + (d ? .6 : -.6)], [a, Y + 1.2, zt + (d ? -.6 : .6)], .06); m.barra([d ? .6 : -.6, Y, zt + a], [d ? -.6 : .6, Y + 1.2, zt + a], .06); } m.caja(-1, yb, zt - 1, 1, yb + .4, zt + 1, PLANCHA); m.caja(-1.1, yp + .1, zt - 6, 1.1, yp + 1.3, zt - 4, PLANCHA); m.tubo([-.6, yp + .2, zt + .7], [-.6, yp + .2, fin], .03);
    if (p.pilar) {                         // «Sin fin»: no cae sobre un edificio sino sobre un caballete de fierro
      const y1 = p.va[1], y2 = y1 - 42, q = [[-L * .8, -E * .6], [-L * .8, E * .6], [L * .8, E * .6], [L * .8, -E * .6]]; for (const [X, Z] of q) m.barra([X, y2, Z], [X, y1, Z], .26);
      for (let Y = y1 - .2, d = 0; Y > y1 - 26; Y -= 4.2, d = 1 - d) for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; m.barra([a[0], Y, a[1]], [b[0], Y, b[1]], .16); m.barra([a[0], d ? Y : Y - 4.2, a[1]], [b[0], d ? Y - 4.2 : Y, b[1]], .09); }
      for (const s of [-1, 1]) { m.caja(-L * .86, y1 - .24, s * E * .6 - .16, L * .86, y1, s * E * .6 + .16, FRANJA); }
    }
    brazo(m, p, x, c[1], z, g, yp, 0);
    return { mueve: pieza([[t, g]], x, c[1], z, AMBAR, { pinta: [[.36, .07, .025], [.5, .5, .5]] }), fijo: pieza([[m, g]], x, c[1], z, AMBAR) };
  }

  // ---------- marcas de bala: un hoyo con el borde saltado, caliente un momento ----------
  const mg = new THREE.InstancedBufferGeometry(), plano = new THREE.PlaneGeometry(1, 1); mg.index = plano.index; mg.setAttribute('position', plano.attributes.position); mg.setAttribute('uv', plano.attributes.uv); const mA = new THREE.InstancedBufferAttribute(new Float32Array(MARCAS * 4).fill(-999), 4), mN = new THREE.InstancedBufferAttribute(new Float32Array(MARCAS * 3), 3); mg.setAttribute('a', mA); mg.setAttribute('n', mN); mg.instanceCount = MARCAS; let marN = 0;
  const MAR = new THREE.Mesh(mg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uR: { value: 0 } },
    vertexShader: 'attribute vec4 a; attribute vec3 n; varying vec2 u; varying float e, s; uniform float uR; void main() { u = uv * 2. - 1.; e = uR - a.w; s = fract(a.x * 7.3 + a.z * 3.1 + a.y * 5.7); vec3 t = abs(n.y) > .5 ? vec3(1., 0., 0.) : vec3(-n.z, 0., n.x), b = cross(n, t); gl_Position = projectionMatrix * viewMatrix * vec4(a.xyz + n * .012 + (t * position.x + b * position.y) * .30, 1.); }',
    fragmentShader: `varying vec2 u; varying float e, s; void main() { float r = length(u), g = atan(u.y, u.x), q = .5 + .16 * sin(g * 5. + s * 40.) + .10 * sin(g * 11. - s * 90.); float hoyo = smoothstep(.17, .12, r), salta = smoothstep(q, q - .12, r), tizne = smoothstep(1., .25, r);
      vec3 c = mix(vec3(.018), vec3(.20, .19, .20), salta * (1. - smoothstep(.12, .3, r) * .5)); c = mix(c, vec3(.004), hoyo); float cal = exp(-e * 2.6); c += vec3(3.4, .75, .10) * cal * smoothstep(.30, .10, r); gl_FragColor = vec4(c, max(max(hoyo, salta * .85), tizne * .35) * smoothstep(1., .9, r)); }` })); MAR.frustumCulled = false; MAR.renderOrder = 3; escena.add(MAR); cosas.push(mg, plano, MAR.material);
  const marca = (x, y, z, a, b, c) => { const i = marN++ % MARCAS; mA.setXYZW(i, x, y, z, reloj); mN.setXYZ(i, a, b, c); mA.needsUpdate = mN.needsUpdate = true; };
  const limpiaMarcas = (c = null) => { for (let i = 0; i < MARCAS; i++) if (!c || (mA.getX(i) > c[0] - .1 && mA.getX(i) < c[3] + .1 && mA.getY(i) > c[1] - .1 && mA.getY(i) < c[4] + .1 && mA.getZ(i) > c[2] - .1 && mA.getZ(i) < c[5] + .1)) mA.setY(i, -9999); mA.needsUpdate = true; };

  // ---------- humo y fuego: bolas que suben, se abren y pasan de llama a humo ----------
  const H = Array.from({ length: MAXH }, () => ({ t: 9, T: 1, p: V(), v: V(), r: .1, R: 1, f: 0, g: 0, a: 1 })); let humN = 0;
  const hg = new THREE.InstancedBufferGeometry(); hg.index = plano.index; hg.setAttribute('position', plano.attributes.position); hg.setAttribute('uv', plano.attributes.uv); const hA = new THREE.InstancedBufferAttribute(new Float32Array(MAXH * 4), 4), hB = new THREE.InstancedBufferAttribute(new Float32Array(MAXH * 4), 4); for (const q of [hA, hB]) q.setUsage(THREE.DynamicDrawUsage); hg.setAttribute('a', hA); hg.setAttribute('b', hB); hg.instanceCount = 0;
  const HUM = new THREE.Mesh(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { r: U.tRuido, uT: U.uT },
    vertexShader: 'attribute vec4 a, b; varying vec2 u; varying vec4 k; varying float d; varying vec3 vW; void main() { u = uv * 2. - 1.; k = b; vW = a.xyz; vec4 p = viewMatrix * vec4(a.xyz, 1.); float c = cos(b.w), s = sin(b.w); p.xy += mat2(c, s, -s, c) * position.xy * 2. * a.w; d = smoothstep(.25, 1.3, -p.z); gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec2 u; varying vec4 k; varying float d; varying vec3 vW; uniform sampler2D r; ${NIEBLA}
      void main() { float l = length(u); if (l > 1.) discard; vec4 n = texture2D(r, u * .22 + k.w * .37), n2 = texture2D(r, u * .5 - k.w * .21); float q = n.r * .65 + n2.b * .45, m = smoothstep(1., .15, l + (q - .5) * .9); float den = m * smoothstep(k.y, k.y + .35, q + (1. - l) * .45);
        float calor = clamp(k.x * (1.25 - l * .7) + (q - .5) * .8 * k.x, 0., 1.); vec3 f = mix(vec3(.55, .10, .012), mix(vec3(5., 1.15, .12), vec3(9., 5., 1.9), smoothstep(.55, 1., calor)), smoothstep(.12, .6, calor)) * smoothstep(.04, .3, calor);
        float luz = .5 + .5 * (u.y * .7 - u.x * .3); vec3 h = vec3(.050, .046, .058) * (.5 + 1.1 * luz) * (.6 + .8 * q) + vec3(.10, .035, .05) * pow(1. - luz, 3.); float al = den * k.z * d; gl_FragColor = vec4(niebla(h, vW) * al * (1. - .8 * smoothstep(.05, .4, calor)) + f * den * d * min(1., k.z * 1.6), al * mix(1., .35, smoothstep(.1, .6, calor))); }` })); HUM.frustumCulled = false; HUM.renderOrder = 5; escena.add(HUM); cosas.push(hg, HUM.material);
  function humo(x, y, z, { T = 1, r = .1, R = 1, f = 0, a = .5, v = [0, .6, 0], s = .3 }) { const o = H[humN = (humN + 1) % usa]; o.t = 0; o.T = T * (.8 + Math.random() * .4); o.p.set(x, y, z); o.v.set(v[0] + (Math.random() - .5) * s, v[1] + (Math.random() - .5) * s, v[2] + (Math.random() - .5) * s); o.r = r; o.R = R; o.f = f; o.a = a; o.g = Math.random() * 6.28; o.w = (Math.random() - .5) * 1.6; }

  // ---------- balas que se ven pasar ----------
  const TR = Array.from({ length: 8 }, () => ({ t: 9, a: V(), b: V(), L: 1 })); let trN = 0; const c0 = V(), c1 = V(), soltados = []; let hil = 0;
  function estalla(x, y, z) {
    mundo.destello?.(x, y + .6, z, [1, .55, .2], 34); golpe = 1;
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + Math.random(), s = 3.6 + Math.random() * 3.4; humo(x + Math.cos(a) * .3, y + .3, z + Math.sin(a) * .3, { T: .62, r: .55, R: 1.9 + Math.random() * .7, f: 1, a: .75, v: [Math.cos(a) * s, 1.3 + Math.random() * 3, Math.sin(a) * s], s: 1 }); }
    for (let i = 0; i < 3; i++) humo(x, y + .6 + i * .5, z, { T: .5, r: .9, R: 2.6, f: 1.2, a: .6, v: [0, 3 + i, 0], s: 1.5 }); for (let i = 0; i < 9; i++) humo(x, y + .8, z, { T: 2.6, r: .8, R: 2.9, f: .16, a: .92, v: [0, 2.1, 0], s: 4 });
    D?.chispas(x, y + .2, z, 90, { v: 15, piso: y - .53, reparte: .5 }); D?.chispas(x, y + .2, z, 30, { v: 9, tono: 2, piso: y - .53, reparte: .6 }); D?.brillo(x, y + .4, z, 3.4, 9, 5, 2, 1.6); marca(x, y - .54, z, 0, 1, 0);
  }
  let golpe = 0;

  B.push(...blancos.map((b, k) => b.tipo === 'bidon' ? bidon(b) : b.tipo === 'gancho' ? gancho(b, k) : cerradura(b, k))); let nl = 0;
  P.push(...partes.map(p => p.tipo === 'cortina' ? cortina(p) : p.tipo === 'carga' ? carga(p) : letrero(p, nl++))); const LUCES = partes.flatMap(p => p.tipo === 'cortina' && [].concat(p.con).length > 1 ? luces(p) : []), TODO = [...B, ...P.flatMap(p => [p.mueve, p.fijo]), ...LUCES], cayo = T.malos.map(() => 0);
  const sacude = partes.map(() => 0);
  /* Módulos: lleva las piezas de cada copia a donde la puso el motor y les
     vuelve a buscar los letreros que las alumbran. */
  const MOD = (T.modulos || []).map(m => ({ va: null, x: 1e9, z: 0, q: [...m.blancos.map(k => B[k]), ...m.partes.flatMap(k => [P[k].mueve, P[k].fijo]), ...LUCES.filter(l => m.blancos.includes(l.k))] }));
  for (const m of MOD) for (const q of m.q) { q.p0 = q.q.position.clone(); q.c0 = q.c.clone(); if (q.o) q.o0 = q.o.slice(); q.guardada = true; }
  function mudate(est) {
    if (est.inf) MOD.forEach((m, i) => {
      const l = est.inf.modulos[i]; if (!l) { if (m.x !== 1e9) { m.x = 1e9; for (const q of m.q) q.guardada = true; } return; } if (m.x === l.x && m.z === l.z && m.y === l.y) return; m.x = l.x; m.y = l.y; m.z = l.z;
      for (const q of m.q) {
        q.guardada = false; q.q.position.set(q.p0.x + l.x, q.p0.y + l.y, q.p0.z + l.z); q.q.updateMatrix(); q.q.updateMatrixWorld(); q.c.set(q.c0.x + l.x, q.c0.y + l.y, q.c0.z + l.z); if (q.o) q.o = [q.o0[0] + l.x, q.o0[1] + l.y, q.o0[2] + l.z]; q.u.uMov.value.set(0, 0, 0);
        const L = cercanas(q.c.x, q.c.y, q.c.z); q.u.uLp.value = L.map(e => e[0]); q.u.uLq.value = L.map(e => e[1]);
      }
    });
  }

  return {
    listo: Promise.resolve(),
    /* Una bala: de la boca del cañón a donde dio. */
    traza(boca, t) { if (!t) return; const o = TR[trN++ % TR.length]; o.t = 0; o.a.copy(boca); o.b.set(t[3], t[4], t[5]); o.L = o.a.distanceTo(o.b); },
    hilillo(p, k, dt) { hil += dt * 26 * k; while (hil > 1) { hil--; humo(p.x, p.y, p.z, { T: .7, r: .012, R: .09, a: .20 * k, v: [0, .45, 0], s: .12 }); } },
    reinicia() { limpiaMarcas(); for (const o of H) o.t = 9; for (const o of TR) o.t = 9; golpe = 0; sacude.fill(0); cayo.fill(0); },
    evento(ev, est) {
      const [k, a, b, c, d, e, f] = ev; D = ctx.destellos;
      if (k === 'tiro') { const t = est.traza; if (t) humo(t[0], t[1], t[2], { T: .01 }); }
      else if (k === 'pega') { marca(a, b, c, d, e, f); D?.chispas(a + d * .03, b + e * .03, c + f * .03, 16, { dir: { x: d, y: e + .25, z: f }, abre: 1.5, v: 5.5, piso: Math.min(b, est.y) - .02, reparte: .04 }); D?.brillo(a + d * .05, b + e * .05, c + f * .05, .20, 6, 3.4, 1.4, .8); humo(a + d * .08, b + e * .08, c + f * .08, { T: .7, r: .05, R: .34, a: .34, v: [d * 1.1, e * 1.1 + .35, f * 1.1], s: .3 }); mundo.destello?.(a + d * .2, b + e * .2, c + f * .2, [1, .6, .3], 3); }
      else if (k === 'choca') { D?.chispas(a, b, c, 40, { v: 9, piso: est.y, reparte: .05 }); D?.chispas(a, b, c, 14, { v: 6, tono: 1, piso: est.y }); D?.brillo(a, b, c, .7, 9, 7, 4, 1.4); }
      else if (k === 'blanco' && est.blancos[a].tipo !== 'bidon') { D?.chispas(b, c, d, 60, { v: 8, piso: est.y, reparte: .3 }); D?.chispas(b, c, d, 24, { v: 6, tono: 1, piso: est.y, reparte: .3 }); D?.brillo(b, c, d, .9, 5, 9, 3, 1.4); mundo.destello?.(b, c, d, [.5, 1, .4], 12); for (let i = 0; i < 5; i++) humo(b, c + .2, d, { T: 1.3, r: .10, R: .55, f: i < 2 ? .7 : 0, a: .45, v: [0, 1, 0], s: .7 }); }
      else if (k === 'explota') estalla(a, b, c);
      else if (k === 'mueve') limpiaMarcas(est.partes[a].c0);
      else if (k === 'encaja') { sacude[a] = 1; const q = est.partes[a].caja, tipo = e === 'cortina' ? 0 : 1; if (tipo) { golpe = Math.max(golpe, .5); for (let i = 0; i < 12; i++) humo(q[0] + Math.random() * (q[3] - q[0]), q[1] + .2, q[2] + Math.random() * (q[5] - q[2]), { T: 1.2, r: .3, R: 1.3, a: .32, v: [0, .7, 0], s: 1.6 }); } D?.chispas((q[0] + q[3]) / 2, tipo ? q[4] : q[4], (q[2] + q[5]) / 2, 30, { v: 6, piso: q[1], reparte: Math.max(q[3] - q[0], q[5] - q[2]) }); }
    },
    cuadro(est, dt) {
      if (tibio) return; D = ctx.destellos; const o = ctx.camara.position, w = dt * (est.lento ? .35 : 1); reloj += w; MAR.material.uniforms.uR.value = reloj; golpe *= Math.exp(-dt * 6); if (est.arma === 'pistola') ctx.golpe = golpe;
      mudate(est); for (const q of TODO) q.q.visible = !q.guardada && q.c.distanceTo(o) - q.r < LEJOS;
      const late = .72 + .28 * Math.sin(reloj * 7);
      for (let k = 0; k < B.length; k++) {
        const b = est.blancos[k], q = B[k]; if (!b) continue;
        if (b.tipo === 'bidon') { if (!b.vivo && b.mecha <= 0) q.q.visible = false; q.u.uVivo.value = .6 + .4 * late; continue; }
        q.u.uVivo.value = b.vivo ? late * 1.25 : Math.max(0, q.u.uVivo.value * Math.exp(-w * 5) - .002); if (b.tipo === 'gancho' && !b.vivo) q.u.uMov.value.y = Math.max(-60, q.u.uMov.value.y - w * 9 * (1 - q.u.uMov.value.y * .6)); else q.u.uMov.value.y = 0; if (q.u.uMov.value.y < -50) q.q.visible = false;
        if (b.vivo && q.q.visible && D) { const d = o.distanceTo(q.q.position); if (d > 5 && d < 60) D.brillo(b.x, b.y, b.z, (.50 + .012 * d) * (1.02 + .10 * Math.sin(reloj * 7)), .55, 1.5, .12, -1); }
      }
      for (let k = 0; k < P.length; k++) {
        const q = est.partes[k], m = P[k].mueve.u.uMov.value; if (!q) continue; sacude[k] *= Math.exp(-w * 7); m.set(q.caja[0] - q.c0[0], q.caja[1] - q.c0[1] + Math.sin(reloj * 60) * .05 * sacude[k], q.caja[2] - q.c0[2]);
        if (q.tipo === 'cortina') { const f = P[k].fijo.u, ya = q.t >= 0; f.uNeon.value.set(...(ya ? BLANCO : ROJO)); f.uVivo.value = ya ? .8 : .55 + .45 * late; P[k].mueve.u.uNeon.value.copy(f.uNeon.value); if (q.t >= 0 && q.t < q.T && D) D.chispas(Math.random() < .5 ? q.caja[0] : q.caja[3], q.c0[4], (q.c0[2] + q.c0[5]) / 2 + .1, 3, { v: 3, piso: q.c0[1] }); }
      }
      for (const l of LUCES) {
        if (l.guardada) continue; const falta = est.blancos[l.k]?.vivo, n = falta ? ROJO : BLANCO; l.u.uNeon.value.set(n[0], n[1], n[2]); l.u.uVivo.value = falta ? .5 + .6 * late : 1.1;
        if (l.q.visible && D) { const d = o.distanceTo(l.q.position); if (d < 60) D.brillo(l.o[0], l.o[1], l.o[2], .42 + .010 * d, falta ? 1.5 : .8, falta ? .08 : 1, falta ? .05 : 1.1, -1); }
      }
      // Quien salta desde un techo levanta polvo y agua al caer.
      for (const s of est.saltos || []) {
        if (s.t > .3 && !cayo[s.i] && est.malos[s.i].y === s.y && (cayo[s.i] = 1)) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; humo(s.x + Math.cos(a) * .25, s.y + .12, s.z + Math.sin(a) * .25, { T: .55, r: .14, R: .7, a: .34, v: [Math.cos(a) * 2.6, .5, Math.sin(a) * 2.6], s: .5 }); }
        if (s.t < 0) cayo[s.i] = 0;
      }
      for (const t of TR) { if (t.t > .09) continue; t.t += dt; const h = Math.min(1, t.t / .035 * 60 / Math.max(20, t.L)), g = Math.max(0, h - Math.min(.85, 9 / t.L)), e = 1 - t.t / .09; if (!D) continue; c0.lerpVectors(t.a, t.b, g); c1.lerpVectors(t.a, t.b, h); D.hilo(c0.x, c0.y, c0.z, c1.x, c1.y, c1.z, .012, 9 * e, 6 * e, 2.6 * e); D.hilo(t.a.x, t.a.y, t.a.z, c1.x, c1.y, c1.z, .004, 1.0 * e, .85 * e, .6 * e); }
      let n = 0; for (const h of H) { if (h.t >= h.T) continue; h.t += w; const e = h.t / h.T; if (e >= 1) continue; h.v.multiplyScalar(Math.exp(-w * 2.6)); h.v.y += w * (h.f > .5 ? 2.2 : .5); h.p.addScaledVector(h.v, w); h.g += h.w * w; const r = h.r + (h.R - h.r) * (1 - Math.pow(1 - e, 2.2)); hA.setXYZW(n, h.p.x, h.p.y, h.p.z, r); hB.setXYZW(n, h.f * Math.pow(1 - e, 1.6), .1 + e * .55, h.a * Math.min(1, e * 9 + .25) * (1 - e * e), h.g); n++; }
      hg.instanceCount = n; HUM.visible = n > 0; if (n) hA.needsUpdate = hB.needsUpdate = true;
    },
    calidad(q) { usa = HUMOS[q] || 64; for (let i = usa; i < MAXH; i++) H[i].t = 9; },
    calienta(si) { tibio = si; for (const q of TODO) q.q.visible = true; MAR.visible = true; HUM.visible = true; if (si) { const o = ctx.camara.position, d = ctx.camara.getWorldDirection(V()); hA.setXYZW(0, o.x + d.x * 4, o.y, o.z + d.z * 4, .01); hB.setXYZW(0, 0, .9, .01, 0); hA.needsUpdate = hB.needsUpdate = true; hg.instanceCount = 1; } else hg.instanceCount = 0; },
    suelta() { for (const q of TODO) escena.remove(q.q); escena.remove(MAR, HUM); for (const c of cosas) c.dispose(); },
  };
}
