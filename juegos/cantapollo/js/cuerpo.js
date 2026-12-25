/* ¡Canta, Pollo! — los cuerpos de goma.

   Cada personaje es UNA malla continua, sin junturas: se describe con unas
   pocas cápsulas y bolas (`FORMAS`), se funden con una unión suave y se saca
   la superficie una vez, al cargar (`malla`). Encima va un esqueleto donde
   cada articulación es un resorte: se le pide una pose y llega sola, pasada de
   largo y temblando. De ahí sale lo blandengue, sin motor de física.

   - `pose({...})` fija a dónde quieren ir las articulaciones; `empuja` les da
     un golpe; `flojo` (0..1) les quita fuerza, hasta quedar de trapo.
   - `bofetada(punto, dir, fuerza)` hunde la goma ahí y la deja vibrando: lo
     hace el sombreador, en la forma de reposo.
   - `cara("susto")` y compañía mueven ojos, párpados, cejas y pico.
   - La ropa se pinta en el sombreador según la posición de reposo, así que las
     rayas quedan nítidas a cualquier distancia. */
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mezcla = (a, b, k) => a + (b - a) * k;
const acota = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* ---------- formas ---------- */
/* Cada pieza: [hueso, ax,ay,az, bx,by,bz, ra, rb, fusión]. `par` se repite al otro lado. */
const ESQ = {
  persona: {
    cadera: [0, .74, 0], torso: [0, .98, 0], cabeza: [0, 1.5, 0],
    hombro: [.36, 1.3, 0], codo: [.74, 1.28, 0], mano: [1.06, 1.26, 0],
    pierna: [.2, .62, 0], rodilla: [.21, .36, 0], pie: [.21, .1, 0]
  },
  pollo: {
    cadera: [0, .78, 0], torso: [0, 1.0, 0], cabeza: [0, 1.62, 0],
    hombro: [.5, 1.36, 0], codo: [.82, 1.33, 0], mano: [1.08, 1.3, 0],
    pierna: [.25, .5, .02], rodilla: [.26, .28, .02], pie: [.26, .07, .02]
  }
};
const FORMAS = {
  persona: {
    solo: [
      ["cadera", 0, .78, 0, 0, .86, 0, .39, .39, .1],
      ["torso", 0, .98, .02, 0, 1.24, 0, .39, .33, .12],
      ["cabeza", 0, 1.78, 0, 0, 1.92, 0, .43, .4, .12]
    ],
    par: [
      ["hombro", .3, 1.29, 0, .7, 1.28, 0, .16, .135, .1],
      ["codo", .76, 1.28, 0, 1.0, 1.26, 0, .135, .13, .06],
      ["mano", 1.12, 1.25, 0, 1.2, 1.25, 0, .185, .175, .05],
      ["mano", 1.08, 1.3, .12, 1.14, 1.34, .22, .075, .07, .04],
      ["pierna", .2, .62, 0, .21, .4, 0, .2, .17, .09],
      ["rodilla", .21, .36, 0, .21, .16, 0, .17, .15, .06],
      ["pie", .21, .11, .0, .22, .1, .17, .14, .15, .06]
    ]
  },
  pollo: {
    solo: [
      ["cadera", 0, .86, 0, 0, .92, .02, .6, .6, .12],
      ["torso", 0, 1.1, .02, 0, 1.36, 0, .56, .45, .16],
      ["cabeza", 0, 1.86, .02, 0, 2.02, 0, .5, .46, .16],
      ["cadera", 0, .98, -.5, 0, 1.26, -.86, .2, .09, .14],
      ["cadera", 0, .92, -.52, 0, 1.06, -.94, .17, .08, .1]
    ],
    par: [
      ["hombro", .44, 1.36, 0, .78, 1.34, 0, .17, .15, .12],
      ["codo", .82, 1.33, 0, 1.0, 1.31, 0, .15, .14, .07],
      ["mano", 1.1, 1.3, .0, 1.16, 1.3, 0, .17, .16, .05],
      ["mano", 1.16, 1.36, .0, 1.34, 1.4, 0, .07, .055, .04],
      ["mano", 1.18, 1.28, .0, 1.38, 1.27, 0, .07, .055, .04],
      ["mano", 1.14, 1.2, .0, 1.32, 1.14, 0, .07, .05, .04],
      ["pierna", .25, .52, .02, .26, .3, .02, .115, .08, .1],
      ["rodilla", .26, .28, .02, .26, .1, .02, .08, .075, .03],
      ["pie", .26, .06, .02, .26, .055, .3, .075, .06, .04],
      ["pie", .26, .06, .02, .42, .055, .24, .07, .055, .04],
      ["pie", .26, .06, .02, .1, .055, .24, .07, .055, .04],
      ["pie", .26, .06, .02, .26, .055, -.12, .07, .05, .04]
    ]
  }
};
const HUESOS = ["cadera", "torso", "cabeza", "hombroL", "codoL", "manoL", "hombroR", "codoR", "manoR", "piernaL", "rodillaL", "pieL", "piernaR", "rodillaR", "pieR"];
const PADRE = { torso: "cadera", cabeza: "torso", hombroL: "torso", codoL: "hombroL", manoL: "codoL", hombroR: "torso", codoR: "hombroR", manoR: "codoR", piernaL: "cadera", rodillaL: "piernaL", pieL: "rodillaL", piernaR: "cadera", rodillaR: "piernaR", pieR: "rodillaR" };
const LADO = { hombro: 1, codo: 1, mano: 1, pierna: 1, rodilla: 1, pie: 1 };

function piezas(tipo) {
  const F = FORMAS[tipo], l = [];
  const mete = (h, p, s) => l.push({ h: HUESOS.indexOf(h), ax: s * p[1], ay: p[2], az: p[3], bx: s * p[4] - s * p[1], by: p[5] - p[2], bz: p[6] - p[3], ra: p[7], rb: p[8], k: p[9] });
  for (const p of F.solo) mete(p[0], p, 1);
  for (const p of F.par) { mete(p[0] + "L", p, 1); mete(p[0] + "R", p, -1); }
  for (const p of l) p.l2 = p.bx * p.bx + p.by * p.by + p.bz * p.bz || 1e-6;
  return l;
}
function dist(p, x, y, z) {
  const px = x - p.ax, py = y - p.ay, pz = z - p.az;
  let t = (px * p.bx + py * p.by + pz * p.bz) / p.l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - p.bx * t, dy = py - p.by * t, dz = pz - p.bz * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * t);
}
function campo(P, x, y, z) {
  let d = 1e9;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], e = dist(p, x, y, z), k = p.k;
    const h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - h * h * k * .25;
  }
  return d;
}

const MALLAS = {};
/* Redes de superficie: un vértice por celda que cruza la superficie. */
function malla(tipo, paso = .05) {
  if (MALLAS[tipo]) return MALLAS[tipo];
  const P = piezas(tipo);
  let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (const p of P) for (const [x, y, z, r] of [[p.ax, p.ay, p.az, p.ra], [p.ax + p.bx, p.ay + p.by, p.az + p.bz, p.rb]]) {
    x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); z0 = Math.min(z0, z - r);
    x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); z1 = Math.max(z1, z + r);
  }
  const m = paso * 2; x0 -= m; y0 -= m; z0 -= m;
  const nx = Math.ceil((x1 - x0 + m) / paso) + 1, ny = Math.ceil((y1 - y0 + m) / paso) + 1, nz = Math.ceil((z1 - z0 + m) / paso) + 1;
  const D = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[id(i, j, k)] = campo(P, x0 + i * paso, y0 + j * paso, z0 + k * paso);
  const celda = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0;
    for (let q = 0; q < 8; q++) { v[q] = D[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2 & 1))]; if (v[q] < 0) c++; }
    if (!c || c === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; n++;
    }
    celda[id(i, j, k)] = pos.length / 3;
    pos.push(x0 + (i + sx / n) * paso, y0 + (j + sy / n) * paso, z0 + (k + sz / n) * paso);
  }
  const cara = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = D[id(i, j, k)] < 0;
    if (s !== D[id(i + 1, j, k)] < 0) cara(celda[id(i, j - 1, k - 1)], celda[id(i, j, k - 1)], celda[id(i, j, k)], celda[id(i, j - 1, k)], !s);
    if (s !== D[id(i, j + 1, k)] < 0) cara(celda[id(i - 1, j, k - 1)], celda[id(i - 1, j, k)], celda[id(i, j, k)], celda[id(i, j, k - 1)], !s);
    if (s !== D[id(i, j, k + 1)] < 0) cara(celda[id(i - 1, j - 1, k)], celda[id(i, j - 1, k)], celda[id(i, j, k)], celda[id(i - 1, j, k)], !s);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), hi = new Uint16Array(N * 4), hp = new Float32Array(N * 4), h = .012;
  for (let n = 0; n < N; n++) {
    const x = pos[n * 3], y = pos[n * 3 + 1], z = pos[n * 3 + 2];
    const gx = campo(P, x + h, y, z) - campo(P, x - h, y, z), gy = campo(P, x, y + h, z) - campo(P, x, y - h, z), gz = campo(P, x, y, z + h) - campo(P, x, y, z - h), l = Math.hypot(gx, gy, gz) || 1;
    nor.set([gx / l, gy / l, gz / l], n * 3);
    const w = new Float32Array(HUESOS.length);
    for (const p of P) { const e = Math.exp(-Math.max(-.12, dist(p, x, y, z)) / .055); if (e > w[p.h]) w[p.h] = e; }
    const o = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), s = o.reduce((a, b) => a + w[b], 0) || 1;
    for (let q = 0; q < 4; q++) { hi[n * 4 + q] = o[q]; hp[n * 4 + q] = w[o[q]] / s; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(hi, 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(hp, 4));
  g.setIndex(idx);
  return MALLAS[tipo] = g;
}

/* ---------- la ropa ----------
   Funciones GLSL `vec3 ropa(vec3 p)`: `p` es la posición de reposo. A, B y C
   son los tres colores del personaje. */
const borde = "float bo(float d){float w=fwidth(d)+1e-4;return clamp(d/w+.5,0.,1.);}\n";
const ROPAS = {
  pollo: `vec3 ropa(vec3 p){
    vec3 c=A; float ax=abs(p.x);
    float pat=bo(.47-p.y)*bo(.62-ax)*step(length(p.xz-vec2(0.,.0)),2.);
    float r1=bo(abs(fract(p.y*5.2)-.5)-.25),r2=bo(abs(fract(ax*5.2+.4)-.5)-.25);
    float ray=mix(r1,r2,bo(ax-.545)*bo(p.y-1.05));
    float cam=bo(p.y-.6)*bo(1.5-p.y+.05*sin(atan(p.x,p.z)*3.))*bo(1.0-ax);
    vec3 tela=mix(vec3(.11,.11,.15),vec3(.93,.92,.88),ray);
    c=mix(c,A*vec3(1.05,1.06,1.25),bo(p.y-1.62)*smoothstep(-.1,.45,p.z)*.35);
    c=mix(c,tela,cam);
    c=mix(c,B,pat*(1.-cam));
    return c;}`,
  paloma: `vec3 ropa(vec3 p){
    vec3 c=A; float ax=abs(p.x);
    float cam=bo(p.y-.5)*bo(1.52-p.y)*bo(1.02-ax);
    float cu=bo((1.52-p.y)*.42-ax)*step(.1,p.z)*bo(p.y-.8);
    vec3 tr=vec3(.13,.15,.24);
    tr=mix(tr,vec3(.17,.2,.31),bo(abs(fract(p.x*11.)-.5)-.44));
    c=mix(c,tr,cam); c=mix(c,vec3(.96),cu*cam);
    c=mix(c,vec3(.8,.12,.16),bo(.055+.05*(1.5-p.y)-ax)*cu*cam);
    c=mix(c,mix(vec3(.25,.62,.55),vec3(.55,.3,.62),smoothstep(1.55,1.75,p.y)),bo(p.y-1.52)*bo(1.74-p.y)*.75);
    c=mix(c,B,bo(.45-p.y));
    return c;}`,
  abrigo: `vec3 ropa(vec3 p){
    vec3 c=A; float ax=abs(p.x);
    float cam=bo(p.y-.5)*bo(1.5-p.y)*bo(.98-ax);
    float cu=bo((1.5-p.y)*.5-ax)*step(.05,p.z)*bo(p.y-.98);
    vec3 t=B; t=mix(t,B*.82,bo(.016-abs(ax-(1.5-p.y)*.5-.05))*step(.05,p.z)*bo(p.y-.98));
    t=mix(t,B*.7,bo(.05-abs(p.y-.95)));
    t=mix(t,vec3(.86,.68,.25),bo(.052-abs(p.y-.95))*bo(.07-ax)*step(.05,p.z));
    t=mix(t,B*.72,bo(.012-ax)*step(.05,p.z)*bo(.95-p.y));
    t=mix(t,B*.8,bo(.03-abs(ax-.93)));
    c=mix(c,t,cam); c=mix(c,vec3(.97,.96,.94),cu*cam);
    c=mix(c,C,bo(.045+.05*(1.5-p.y)-ax)*cu*cam);
    c=mix(c,vec3(.2,.17,.2),bo(.2-p.y));
    return c;}`,
  bata: `vec3 ropa(vec3 p){
    vec3 c=A; float ax=abs(p.x);
    float cam=bo(p.y-.42)*bo(1.5-p.y)*bo(.9-ax);
    vec2 g=fract(vec2(atan(p.x,p.z)*2.2,p.y*4.)+vec2(step(.5,fract(p.y*2.))*.5,0.))-.5;
    vec3 t=mix(B,vec3(1.),bo(.2-length(g))); t=mix(t,vec3(1.,.8,.2),bo(.08-length(g)));
    float del=bo(.27-ax)*step(.1,p.z)*bo(1.28-p.y);
    t=mix(t,vec3(.98),del); t=mix(t,C,bo(.02-abs(ax-.25))*step(.1,p.z)*bo(1.28-p.y));
    c=mix(c,t,cam); c=mix(c,C,bo(.2-p.y));
    return c;}`,
  leopardo: `vec3 ropa(vec3 p){
    vec3 c=A; float ax=abs(p.x);
    float cam=bo(p.y-.42)*bo(1.42-p.y)*bo(.9-ax);
    vec2 q=vec2(atan(p.x,p.z)*3.4+ax*2.,p.y*7.); vec2 i=floor(q);
    vec2 g=fract(q)-.5+.28*vec2(sin(i.x*3.7+i.y*9.1),cos(i.x*7.3+i.y*2.9))*.6;
    float l=length(g); vec3 t=mix(vec3(.93,.7,.36),vec3(.62,.36,.14),bo(.22-l)); t=mix(t,vec3(.16,.09,.06),bo(.09-abs(l-.27))*bo(sin(atan(g.y,g.x)*3.+i.x)+.55));
    c=mix(c,t,cam); c=mix(c,C,bo(.2-p.y));
    return c;}`,
  frac: `vec3 ropa(vec3 p){
    vec3 c=A; float ax=abs(p.x);
    float cam=bo(p.y-.2)*bo(1.5-p.y)*bo(.98-ax);
    float cu=bo((1.55-p.y)*.36-ax)*step(.05,p.z)*bo(p.y-.86);
    c=mix(c,B,cam); c=mix(c,vec3(.97),cu*cam);
    c=mix(c,vec3(.12),bo(.03-length(vec2(p.x,fract(p.y*6.)-.5)*vec2(1.,.16)))*cu*cam);
    c=mix(c,vec3(.1),bo(.2-p.y));
    return c;}`
};

function materialGoma(ropa, col) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .62, metalness: 0 });
  const U = m.userData.u = {
    A: { value: new THREE.Color(col[0]) }, B: { value: new THREE.Color(col[1]) }, C: { value: new THREE.Color(col[2] || col[1]) },
    gP: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, gD: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, gR: { value: V(.3, .3, .3) },
    jP: { value: [V(0, 0, 0), V(0, 0, 0)] }, jD: { value: [V(0, 0, 0), V(0, 0, 0)] },
    tizne: { value: 0 }, borde: { value: new THREE.Color(0xffe9c8) }, verde: { value: 0 }
  };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
varying vec3 vRep; uniform vec3 gP[3]; uniform vec3 gD[3]; uniform vec3 gR; uniform vec3 jP[2]; uniform vec3 jD[2];`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
vRep=position;
for(int i=0;i<3;i++){float d=distance(position,gP[i])/gR[i];transformed+=gD[i]*exp(-d*d);}
for(int i=0;i<2;i++){float d=distance(position,jP[i])/.17;transformed+=jD[i]*exp(-d*d*d);}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vRep; uniform vec3 A; uniform vec3 B; uniform vec3 C; uniform float tizne; uniform float verde; uniform vec3 borde;
float ruido(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=vec4(0.,1.,57.,113.);
#define H(n) fract(sin(n)*43758.5453)
float n=dot(i,vec3(1.,57.,113.));return mix(mix(mix(H(n),H(n+1.),f.x),mix(H(n+57.),H(n+58.),f.x),f.y),mix(mix(H(n+113.),H(n+114.),f.x),mix(H(n+170.),H(n+171.),f.x),f.y),f.z);}
${borde}${ropa}`)
      .replace("#include <color_fragment>", `vec3 co=ropa(vRep);
co*=.95+.1*ruido(vRep*9.);
co=mix(co,vec3(.045,.04,.045)+.05*ruido(vRep*6.),tizne*smoothstep(.25,.6,ruido(vRep*3.1)+tizne*.6-.2));
co=mix(co,vec3(.45,.68,.25)*(.4+dot(co,vec3(.33))),verde);
diffuseColor.rgb=co;`)
      .replace("#include <opaque_fragment>", `float fr=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6);
outgoingLight+=borde*fr*(.16+.5*diffuseColor.rgb);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "goma" + ropa.length;
  return m;
}
/* La misma goma sin ropa, para crestas, sombreros y cosas sueltas. */
export function goma(color, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .6, metalness: 0 }, o)); }

/* ---------- resortes ---------- */
export class Resorte {
  constructor(n, k = 120, c = 11) { this.x = new Float32Array(n); this.v = new Float32Array(n); this.o = new Float32Array(n); this.k = k; this.c = c; }
  pon(...a) { for (let i = 0; i < a.length; i++) this.o[i] = this.x[i] = a[i]; this.v.fill(0); return this; }
  a(...b) { for (let i = 0; i < b.length; i++) if (b[i] != null) this.o[i] = b[i]; return this; }
  paso(dt, fk = 1, fc = 1) {
    const k = this.k * fk, c = this.c * fc;
    for (let i = 0; i < this.x.length; i++) { this.v[i] += ((this.o[i] - this.x[i]) * k - this.v[i] * c) * dt; this.x[i] += this.v[i] * dt; }
  }
}

/* ---------- caras ---------- */
/* ojo: tamaño · par: párpado (0 abierto, 1 cerrado) · inc: párpado inclinado (+ triste, − enojado)
   ceja: altura · gc: giro de ceja (+ triste) · boca: abierta 0..1 · anc: ancho · pup: tamaño de pupila · sim: dibujo */
const CARAS = {
  normal: { ojo: 1, par: .12, inc: 0, ceja: 0, gc: 0, boca: 0, anc: 1, pup: 1 },
  nervio: { ojo: 1.12, par: 0, inc: .25, ceja: .5, gc: .45, boca: .18, anc: 1.1, pup: .6 },
  susto: { ojo: 1.38, par: 0, inc: 0, ceja: 1, gc: .3, boca: .85, anc: .9, pup: .42 },
  dolor: { ojo: 1.05, par: .72, inc: .35, ceja: -.3, gc: .6, boca: .7, anc: 1.25, pup: .7 },
  apreta: { ojo: .95, par: 1, inc: .1, ceja: -.6, gc: -.4, boca: .1, anc: 1.3, pup: 1 },
  risa: { ojo: 1.05, par: .85, inc: .2, ceja: .8, gc: .2, boca: 1, anc: 1.3, pup: 1 },
  mareo: { ojo: 1.2, par: .1, inc: 0, ceja: .4, gc: .3, boca: .35, anc: 1, pup: 1, sim: "espiral" },
  muerto: { ojo: 1.05, par: 0, inc: 0, ceja: .2, gc: .5, boca: .3, anc: 1, pup: 1, sim: "equis" },
  triste: { ojo: 1.1, par: .3, inc: .55, ceja: .3, gc: .8, boca: .25, anc: .9, pup: 1.15 },
  picaro: { ojo: 1, par: .45, inc: -.12, ceja: .6, gc: -.3, boca: .12, anc: 1.25, pup: .95 },
  enojo: { ojo: 1.05, par: .3, inc: -.55, ceja: -.55, gc: -.75, boca: .35, anc: 1.2, pup: .8 },
  serio: { ojo: .95, par: .38, inc: -.15, ceja: -.2, gc: -.25, boca: 0, anc: 1, pup: .85 },
  asco: { ojo: .95, par: .55, inc: .3, ceja: -.2, gc: .6, boca: .45, anc: .7, pup: .7 },
  amor: { ojo: 1.25, par: 0, inc: .2, ceja: .7, gc: .3, boca: .5, anc: 1.1, pup: 1, sim: "corazon" },
  dormido: { ojo: 1, par: 1, inc: .1, ceja: 0, gc: .2, boca: .2, anc: .8, pup: 1 }
};
const SIMBOLOS = {};
function simbolo(n) {
  if (SIMBOLOS[n]) return SIMBOLOS[n];
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"); g.translate(64, 64); g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#17141c"; g.lineWidth = 15;
  if (n === "equis") { g.beginPath(); g.moveTo(-34, -34); g.lineTo(34, 34); g.moveTo(34, -34); g.lineTo(-34, 34); g.stroke(); }
  if (n === "espiral") { g.lineWidth = 9; g.beginPath(); for (let a = 0; a < 17; a += .2) g.lineTo(Math.cos(a) * a * 3, Math.sin(a) * a * 3); g.stroke(); }
  if (n === "corazon") { g.fillStyle = "#ff2f63"; g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-70, -8, -34, -56, 0, -22); g.bezierCurveTo(34, -56, 70, -8, 0, 40); g.fill(); }
  if (n === "peso") { g.fillStyle = "#1f9d55"; g.font = "900 104px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 0, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return SIMBOLOS[n] = t;
}
const bola = new THREE.SphereGeometry(1, 28, 20), media = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const parte = (geo, mat, x, y, z, sx, sy = sx, sz = sx) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };

const E1 = new THREE.Euler(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V1 = V(0, 0, 0), V2 = V(0, 0, 0), V3 = V(0, 0, 0), M1 = new THREE.Matrix4();

export class Cuerpo {
  /* o: {tipo:"pollo"|"persona", ropa, col:[piel, tela, detalle], esc} */
  constructor(o) {
    this.o = o; this.tipo = o.tipo;
    const E = ESQ[o.tipo], geo = malla(o.tipo);
    this.raiz = new THREE.Group();
    this.H = {}; const L = [];
    const rep = h => { const m = /^(.*?)([LR])$/.exec(h), b = m && LADO[m[1]] ? E[m[1]] : E[h]; return m && LADO[m[1]] ? V(m[2] === "L" ? b[0] : -b[0], b[1], b[2]) : V(...b); };
    this.rep = {};
    for (const h of HUESOS) {
      const b = new THREE.Bone(); b.name = h; this.H[h] = b; L.push(b); this.rep[h] = rep(h);
      if (PADRE[h]) { this.H[PADRE[h]].add(b); b.position.copy(this.rep[h]).sub(this.rep[PADRE[h]]); } else b.position.copy(this.rep[h]);
      b.rotation.order = /hombro|codo/.test(h) ? "YZX" : "YXZ";
    }
    this.mat = materialGoma(ROPAS[o.ropa], o.col);
    this.malla = new THREE.SkinnedMesh(geo, this.mat);
    this.malla.castShadow = true; this.malla.receiveShadow = true; this.malla.frustumCulled = false;
    this.plano = new THREE.Group();   // aquí va el aplaste
    this.raiz.add(this.plano); this.plano.add(this.H.cadera, this.malla);
    this.raiz.updateMatrixWorld(true);
    this.malla.bind(new THREE.Skeleton(L));
    this.art = {}; for (const h of HUESOS) this.art[h] = new Resorte(3, /cabeza/.test(h) ? 90 : /torso|cadera/.test(h) ? 110 : 130, /cabeza/.test(h) ? 7 : 10);
    this.des = new Resorte(3, 140, 13);         // corrimiento de la cadera
    this.apl = new Resorte(2, 260, 9).pon(1, 1);   // alto y, de lado, ancho extra
    this.bra = {}; for (const l of ["L", "R"]) this.bra[l] = [this.H["codo" + l].position.clone(), this.H["mano" + l].position.clone()];
    this.flojo = 0; this.t = Math.random() * 9; this.vida = 1; this.ondas = [0, 1, 2].map(() => ({ t: 9, d: V(0, 0, 0) })); this.ion = 0;
    this.agarra = { L: null, R: null, wL: 0, wR: 0 }; this.pegado = []; this.habla = 0; this.temblor = 0;
    this.caraDe = new Resorte(8, 210, 15); this.mira = new Resorte(2, 160, 12); this.sim = "";
    this.colgantes = [];
    this.raiz.scale.setScalar(o.esc || 1);
    this.hazCara();
    this.cara("normal"); this.caraDe.x.set(this.caraDe.o);
    this.pose({});
    for (const h of HUESOS) this.art[h].x.set(this.art[h].o);
  }

  /* ----- la cara ----- */
  hazCara() {
    const cab = this.H.cabeza, pollo = this.tipo === "pollo", g = new THREE.Group(); cab.add(g); this.rostro = g;
    const y0 = this.rep.cabeza.y, piel = this.o.col[0];
    const blanco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .25, emissive: 0xffffff, emissiveIntensity: .12 }), negro = new THREE.MeshStandardMaterial({ color: 0x15121a, roughness: .15 });
    const tapa = this.tapa = new THREE.MeshStandardMaterial({ color: new THREE.Color(piel).multiplyScalar(.9), roughness: .6, side: THREE.DoubleSide });
    const ex = pollo ? .185 : .165, ey = (pollo ? 2.06 : 1.93) - y0, ez = pollo ? .4 : .345, r = pollo ? .165 : .13;
    this.frente = pollo ? [2.02 - y0, .46, ex, ey, ez] : [1.92 - y0, .4, ex, ey, ez];
    this.ojos = [1, -1].map(s => {
      const o = new THREE.Group(); o.position.set(s * ex, ey, ez); o.rotation.y = s * .2; g.add(o);
      const b = parte(bola, blanco, 0, 0, 0, r, r * 1.12, r * .8); o.add(b);
      const p = parte(bola, negro, 0, 0, r * .66, r * .48, r * .52, r * .2); o.add(p);
      const br = parte(bola, blanco, r * .16, r * .2, r * .86, r * .13); br.castShadow = false; o.add(br);
      const si = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.75, r * 1.75), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); si.position.z = r * .86; si.visible = false; o.add(si);
      const pa = new THREE.Group(); o.add(pa);
      const ps = parte(media, tapa, 0, 0, 0, r * 1.1, r * 1.22, r * .94); pa.add(ps);
      const ce = parte(bola, new THREE.MeshStandardMaterial({ color: this.o.ceja || 0x2b1d18, roughness: .8 }), 0, r * 1.45, r * .45, r * .85, r * .2, r * .24); o.add(ce);
      return { s, o, b, p, br, si, pa, ce, r };
    });
    const boca = this.boca = new THREE.Group(); g.add(boca);
    if (pollo) {
      const nar = goma(this.o.pico || 0xff8a1f, { roughness: .45 });
      boca.position.set(0, 1.88 - y0, .47);
      const pico = (r1, alto, abajo) => {   // una bola estirada en punta
        const e = new THREE.SphereGeometry(1, 28, 18), p = e.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = z > 0 ? 1 - .62 * z * z : 1;
          p.setXYZ(i, x * r1 * f, (abajo ? Math.min(y, .25) : Math.max(y, -.25)) * alto * (z > 0 ? 1 - .45 * z : 1) - (abajo ? 0 : z > 0 ? z * z * .05 : 0), z * (z > 0 ? .36 : .1));
        }
        e.computeVertexNormals(); return e;
      };
      this.picoA = new THREE.Mesh(pico(.19, .12), nar); this.picoB = new THREE.Mesh(pico(.155, .09, 1), nar);
      this.picoA.castShadow = this.picoB.castShadow = true; this.picoA.position.y = .045; this.picoB.position.y = -.0;
      const den = parte(bola, new THREE.MeshStandardMaterial({ color: 0x5a1020, roughness: .8 }), 0, 0, .03, .13, .1, .1); den.castShadow = false;
      const len = this.lengua = parte(bola, goma(0xff6f86), 0, -.01, .13, .07, .03, .15); boca.add(this.picoA, this.picoB, den, len);
      this.den = den;
      this.papada = [1, -1].map(s => { const p = parte(bola, goma(this.o.cresta || 0xe3263a), s * .06, 1.72 - y0, .5, .065, .12, .06); g.add(p); return p; });
      this.cuelga(g, [[0, 2.42, .16, .13], [0, 2.5, -.02, .16], [0, 2.44, -.2, .13], [0, 2.32, -.34, .09]].map(p => [p[0], p[1] - y0, p[2], p[3]]), goma(this.o.cresta || 0xe3263a));
    } else {
      boca.position.set(0, 1.68 - y0, .4);
      this.hoyo = parte(bola, new THREE.MeshStandardMaterial({ color: 0x4a0f1c, roughness: .9 }), 0, 0, 0, .13, .03, .05); this.hoyo.castShadow = false; boca.add(this.hoyo);
      this.lengua = parte(bola, goma(0xff6f86), 0, -.03, .02, .06, .02, .04); this.lengua.castShadow = false; boca.add(this.lengua);
    }
  }
  cuelga(padre, l, mat) {
    for (const [x, y, z, r] of l) {
      const p = new THREE.Group(); p.position.set(x, y - r, z); const m = parte(bola, mat, 0, r * .9, 0, r * .62, r * 1.15, r); p.add(m); padre.add(p);
      this.colgantes.push({ p, r: new Resorte(2, 170, 5) });
    }
  }
  /* Cuelga algo (un objeto) de un hueso, en coordenadas de la forma de reposo. */
  pega(obj, hueso, x, y, z, queda) {
    const r = this.rep[hueso]; obj.position.set(x - r.x, y - r.y, z - r.z); this.H[hueso].add(obj);
    if (queda) this.pegado.push(obj);
    return obj;
  }
  limpia() { for (const o of this.pegado) o.parent && o.parent.remove(o); this.pegado = []; this.mat.userData.u.tizne.value = 0; this.mat.userData.u.verde.value = 0; }

  cara(n, ya) {
    const c = CARAS[n] || CARAS.normal; this.nCara = n;
    this.caraDe.a(c.ojo, c.par, c.inc, c.ceja, c.gc, c.boca, c.anc, c.pup);
    if (ya) this.caraDe.x.set(this.caraDe.o);
    this.ponSim(c.sim || "");
    return this;
  }
  ponSim(s) { if (this.sim === s) return; this.sim = s; for (const o of this.ojos) { o.p.visible = o.br.visible = !s; o.si.visible = !!s; if (s) { o.si.material.map = simbolo(s); o.si.material.needsUpdate = true; } } }
  ve(x, y) { this.mira.a(x, y); return this; }

  /* ----- poses -----
     L/R: [sube, frente, codoFrente, codoSube] del brazo. pL/pR: [adelante, abre, rodilla].
     torso/cabeza: [inclina, gira, ladea]. des: corrimiento de la cadera. */
  pose(p, suma) {
    const A = this.art;
    if (!suma) p = Object.assign({ torso: [0, 0, 0], cabeza: [0, 0, 0], cadera: [0, 0, 0], L: [-1.15, .15, .25, 0], R: [-1.15, .15, .25, 0], pL: [0, 0, 0], pR: [0, 0, 0], des: [0, 0, 0] }, p);
    for (const h of ["torso", "cabeza", "cadera"]) if (p[h]) A[h].a(p[h][0], p[h][1], p[h][2]);
    for (const l of ["L", "R"]) {
      const s = l === "L" ? 1 : -1, b = p[l], q = p["p" + l];
      if (b) { A["hombro" + l].a(b[4] || 0, -s * b[1], s * b[0]); A["codo" + l].a(0, -s * (b[2] || 0), s * (b[3] || 0)); }
      if (q) { A["pierna" + l].a(-q[0], 0, s * (q[1] || 0)); A["rodilla" + l].a(q[2] || 0, 0, 0); A["pie" + l].a(q[3] || 0, 0, 0); }
    }
    if (p.des) this.des.a(...p.des);
    return this;
  }
  ya() { for (const h of HUESOS) { this.art[h].x.set(this.art[h].o); this.art[h].v.fill(0); } this.des.x.set(this.des.o); this.des.v.fill(0); return this; }
  empuja(h, x, y, z) { const v = this.art[h].v; v[0] += x; v[1] += y; v[2] += z; return this; }
  aplasta(y, ancho = 0) { this.apl.v[0] += y; this.apl.v[1] += ancho; return this; }
  alto(y, a) { this.apl.a(y, a == null ? 1 : a); return this; }
  /* punto y dirección en la forma de reposo */
  bofetada(x, y, z, dx, dy, dz, r = .32) {
    const i = this.ion = (this.ion + 1) % 3, U = this.mat.userData.u;
    U.gP.value[i].set(x, y, z); U.gR.value.setComponent(i, r); this.ondas[i].t = 0; this.ondas[i].d.set(dx, dy, dz);
    return this;
  }
  jala(i, x, y, z, dx, dy, dz) { const U = this.mat.userData.u; U.jP.value[i].set(x, y, z); U.jD.value[i].set(dx, dy, dz); }
  /* La mano `l` va a un punto del mundo (null la suelta). */
  mano(l, punto, w = 1) { this.agarra[l] = punto; this.agarra["o" + l] = punto ? w : 0; return this; }
  punto(h, x = 0, y = 0, z = 0) { return this.H[h].localToWorld(V(x, y, z)); }

  sentado() { const b = this.tipo === "pollo" ? 0 : .02; return this.pose({ des: [0, b, 0], pL: [1.45, .12, 1.35], pR: [1.45, .12, 1.35], L: [-.95, .1, .5, 0], R: [-.95, .1, .5, 0] }); }

  paso(dt) {
    this.t += dt;
    const fk = mezcla(1, .06, this.flojo), fc = mezcla(1, .32, this.flojo), n = Math.max(1, Math.ceil(dt / .009)), h = dt / n;
    for (let i = 0; i < n; i++) {
      for (const q of HUESOS) this.art[q].paso(h, fk, fc);
      this.des.paso(h); this.apl.paso(h); this.caraDe.paso(h); this.mira.paso(h);
    }
    const t = this.t, v = this.vida * (1 - this.flojo), A = this.art, H = this.H, tb = this.temblor;
    for (const q of HUESOS) { const x = A[q].x; H[q].rotation.set(x[0], x[1], x[2]); }
    /* respirar y no quedarse nunca quieto */
    H.torso.rotation.x += Math.sin(t * 2.1) * .025 * v; H.torso.rotation.z += Math.sin(t * 1.3) * .03 * v;
    H.cabeza.rotation.z += Math.sin(t * 1.1 + 1) * .05 * v; H.cabeza.rotation.x += Math.sin(t * 1.7) * .03 * v;
    H.hombroL.rotation.z += Math.sin(t * 2.1 + .4) * .04 * v; H.hombroR.rotation.z -= Math.sin(t * 2.1) * .04 * v;
    if (tb) for (const q of HUESOS) { H[q].rotation.x += Math.sin(t * 61 + q.length * 7) * .05 * tb; H[q].rotation.z += Math.sin(t * 53 + q.length * 3) * .05 * tb; }
    H.cadera.position.set(this.des.x[0] + (tb ? Math.sin(t * 71) * .02 * tb : 0), this.rep.cadera.y + this.des.x[1] + Math.sin(t * 2.1) * .008 * v, this.des.x[2]);
    const sy = Math.max(.06, this.apl.x[0]), sx = this.apl.x[1] / Math.sqrt(Math.max(.12, sy));
    this.plano.scale.set(sx, sy, sx);
    /* manos que agarran */
    for (const l of ["L", "R"]) {
      this.agarra["w" + l] += ((this.agarra["o" + l] || 0) - this.agarra["w" + l]) * Math.min(1, dt * 14);
      const p = this.agarra[l] || this.agarra["u" + l], w = this.agarra["w" + l];
      H["codo" + l].position.copy(this.bra[l][0]); H["mano" + l].position.copy(this.bra[l][1]);
      if (this.agarra[l]) this.agarra["u" + l] = this.agarra[l];
      if (p && w > .01) this.alcanza(l, p, w);
    }
    /* ondas de la goma */
    const U = this.mat.userData.u;
    this.ondas.forEach((o, i) => { o.t += dt; const a = o.t > 1.4 ? 0 : Math.exp(-o.t * 5) * Math.cos(o.t * 34); U.gD.value[i].copy(o.d).multiplyScalar(a); });
    /* la cresta y lo que cuelga sigue a la cabeza con retraso */
    H.cabeza.updateWorldMatrix(true, false);
    V1.setFromMatrixPosition(H.cabeza.matrixWorld);
    if (!this.vAnt) this.vAnt = V1.clone();
    const ax = acota((V1.x - this.vAnt.x) / Math.max(dt, .004), -14, 14), az = acota((V1.z - this.vAnt.z) / Math.max(dt, .004), -14, 14), wz = A.cabeza.v[2], wx = A.cabeza.v[0]; this.vAnt.copy(V1);
    for (const c of this.colgantes) { c.r.a(acota(-az * .09 + wx * .03, -1.2, 1.2), acota(ax * .09 + wz * .03, -1.2, 1.2)); c.r.paso(Math.min(dt, .03)); c.p.rotation.x = acota(c.r.x[0], -1.3, 1.3); c.p.rotation.z = acota(c.r.x[1], -1.3, 1.3); }
    this.pintaCara(dt);
  }

  alcanza(l, mundo, w) {
    const H = this.H, s = l === "L" ? 1 : -1, ho = H["hombro" + l], co = H["codo" + l], ma = H["mano" + l];
    H.torso.updateWorldMatrix(true, false);
    const T = V1.copy(mundo).applyMatrix4(M1.copy(H.torso.matrixWorld).invert()).sub(ho.position);
    /* Si no alcanza, el brazo se estira como goma hasta llegar. */
    const pide = mezcla(1, acota(T.length() / (co.position.length() + ma.position.length() + .06), 1, 3), w); co.position.multiplyScalar(pide); ma.position.multiplyScalar(pide);
    const a = co.position.length(), b = ma.position.length() + .08, d = acota(T.length(), .12, a + b - .01), u = V2.copy(T).normalize();
    const ca = acota((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const polo = V3.set(s * .5, -1, -.35); polo.addScaledVector(u, -polo.dot(u)).normalize();
    const e = u.clone().multiplyScalar(a * ca).addScaledVector(polo, a * sa), f = u.clone().multiplyScalar(d).sub(e).normalize();
    const eje = V(s, 0, 0);
    Q1.setFromUnitVectors(eje, e.normalize()); ho.quaternion.slerp(Q1, w); 
    Q2.setFromUnitVectors(eje, f); Q2.premultiply(Q1.clone().invert()); co.quaternion.slerp(Q2, w);
  }

  pintaCara(dt) {
    const c = this.caraDe.x, t = this.t, m = this.mira.x;
    this.pest = (this.pest || 2) - dt; if (this.pest < -.13) this.pest = 1.4 + Math.random() * 3;
    const cierra = this.pest < 0 && !this.sim ? 1 : 0;
    for (const o of this.ojos) {
      const esc = Math.max(.3, c[0]) * (o.tam || 1); o.o.scale.setScalar(esc);
      /* La pupila va apoyada en la superficie del ojo y girada con ella: metida
         adentro, al achicarse (susto) quedaba asomando apenas una rayita. */
      const r = o.r, pu = Math.max(.2, c[7]), X = acota(m[0], -1, 1) * .42, Y = acota(m[1], -1, 1) * .38, Z = Math.sqrt(1 - X * X - Y * Y);
      o.p.position.set(X * r, Y * r * 1.12, Z * r * .8); o.p.rotation.set(-Math.asin(Y) * .8, Math.asin(X) * .8, 0); o.p.scale.set(r * .5 * pu, r * .54 * pu, r * (.05 + .08 * pu));
      o.br.position.set(X * r + r * .16 * pu, Y * r * 1.12 + r * .2 * pu, Z * r * .8 + r * .07); o.br.scale.setScalar(r * .15 * Math.max(.45, pu));
      if (this.sim === "espiral") o.si.rotation.z = -t * 9 * o.s;
      const p = acota(Math.max(c[1], cierra) + (o.guino || 0), 0, 1);
      o.pa.rotation.x = mezcla(-1.45, .62, p); o.pa.rotation.z = -o.s * c[2] * .8;
      /* La ceja se posa en la frente: sigue al ojo cuando crece, pero no se despega de la cabeza. */
      const [cy, cr, ex, ey, ez] = this.frente, h = r * (Math.max(1.32, 1.12 * esc + .14) + c[3] * .2), hz = Math.sqrt(Math.max(.012, cr * cr - (ey + h - cy) ** 2 - ex * ex)) + .055 - ez;
      o.ce.position.set(0, h / esc, Math.max(hz, -.16) / esc); o.ce.rotation.z = -o.s * c[4] * .6; o.ce.scale.set(r * .85 / Math.sqrt(esc), r * .2 / Math.sqrt(esc), r * .24 / Math.sqrt(esc));
    }
    const hab = this.habla > 0 ? .35 + .5 * Math.abs(Math.sin(t * 19) * Math.sin(t * 7.3 + 1)) : 0;
    if (this.habla > 0) this.habla -= dt;
    const b = Math.max(0, Math.max(c[5], hab)), an = c[6];
    if (this.picoA) {
      this.picoA.rotation.x = -b * .5; this.picoB.rotation.x = b * .75; this.picoB.position.y = -b * .03; this.picoA.scale.x = this.picoB.scale.x = an;
      this.den.scale.set(.13 * an, .03 + b * .1, .1); this.lengua.rotation.x = b * .5; this.lengua.position.y = -.01 - b * .05; this.lengua.visible = b > .08;
      this.papada.forEach((p, i) => { p.rotation.z = (i ? -1 : 1) * .15 + this.colgantes[0].r.x[1] * .8; p.rotation.x = this.colgantes[0].r.x[0] * .8; });
    } else { this.hoyo.scale.set(.13 * an, .022 + b * .13, .05); this.lengua.position.y = -.02 - b * .07; this.lengua.scale.y = .01 + b * .035; this.lengua.visible = b > .15; }
  }
}
export { V, mezcla, acota, bola, media, parte, ESQ };
