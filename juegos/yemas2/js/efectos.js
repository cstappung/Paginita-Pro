// Todo lo que dura un instante: fogonazos, trazos, yema, cáscaras, humo,
// explosiones, marcas en la pared, mejoras flotando y almas. Cantidades fijas
// desde el principio: nada se crea ni compila en mitad de una partida.
import { pompa, relojPompa } from './balneario/pompas.js';
import * as THREE from 'three';
import { conLuz } from './luz.js';
import { MEJORAS } from './direccion.js';

const MAXP = 900, MAXC = 200, MAXM = 110, MAXT = 90;
const V = () => new THREE.Vector3();
const a = V(), b = V(), c = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
const r = (x = 1) => (Math.random() - .5) * 2 * x;

const VERT = `attribute vec4 aCol; attribute vec3 aDat; varying vec4 vCol; varying vec2 vRot; varying float vTipo; uniform float uAlto;
void main(){ vCol=aCol; vTipo=aDat.z; vRot=vec2(cos(aDat.y),sin(aDat.y)); vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=min(900.,aDat.x*uAlto*projectionMatrix[1][1]/max(.05,-mv.z)); }`;
const FRAG = `varying vec4 vCol; varying vec2 vRot; varying float vTipo;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ vec2 p=gl_PointCoord*2.-1.; p=vec2(p.x*vRot.x-p.y*vRot.y,p.x*vRot.y+p.y*vRot.x); float l=length(p),A; vec3 C=vCol.rgb;
 if(vTipo<.5){ A=pow(max(0.,1.-l),2.2); }
 else if(vTipo<1.5){ float f=n(p*2.3+vRot*7.)*.65+n(p*5.+vRot*3.)*.35; A=smoothstep(1.,.15,l+(f-.5)*.9)*(.45+.55*f); C*=.65+.6*f*(1.-p.y*.3); }
 else if(vTipo<2.5){ if(l>1.) discard; float nz=sqrt(1.-l*l); A=smoothstep(1.,.8,l); C*=.45+.65*nz; C+=vec3(.9)*pow(max(0.,dot(normalize(vec3(p,nz)),normalize(vec3(.35,-.5,.8)))),24.)*vCol.a; }
 else { A=pow(max(0.,1.-abs(p.x)*6.),1.5)*max(0.,1.-abs(p.y))+pow(max(0.,1.-l*1.6),2.); }
 gl_FragColor=vec4(C,A*vCol.a); if(gl_FragColor.a<.004) discard;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

class Puntos {
  constructor(escena, suma) {
    const g = this.g = new THREE.BufferGeometry(); this.n = 0; this.i = 0;
    this.pos = new Float32Array(MAXP * 3); this.col = new Float32Array(MAXP * 4); this.dat = new Float32Array(MAXP * 3);
    this.v = new Float32Array(MAXP * 3); this.x = new Float32Array(MAXP * 7); // t, vida, tam0, tam1, alfa, gravedad, roce
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aCol', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aDat', new THREE.BufferAttribute(this.dat, 3).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uAlto: { value: 500 } }, transparent: true, depthWrite: false, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.o = new THREE.Points(g, this.mat); this.o.frustumCulled = false; this.o.renderOrder = suma ? 12 : 11; escena.add(this.o);
  }
  pon(p, vx, vy, vz, vida, t0, t1, color, alfa, tipo, grav = 0, roce = 0) {
    const i = this.i; this.i = (i + 1) % MAXP; const j = i * 3, k = i * 4, m = i * 7; col.set(color);
    this.pos[j] = p.x; this.pos[j + 1] = p.y; this.pos[j + 2] = p.z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz;
    const f = this.fuerza || 1; this.col[k] = col.r * f; this.col[k + 1] = col.g * f; this.col[k + 2] = col.b * f; this.col[k + 3] = 0;
    this.dat[j] = t0; this.dat[j + 1] = Math.random() * 6.28; this.dat[j + 2] = tipo;
    this.x.set([0, vida, t0, t1, alfa, grav, roce], m); this.fuerza = 1;
  }
  paso(dt, alto) {
    this.mat.uniforms.uAlto.value = alto; const x = this.x, v = this.v, p = this.pos;
    for (let i = 0; i < MAXP; i++) {
      const m = i * 7; if (!x[m + 1]) continue; const j = i * 3, q = (x[m] += dt) / x[m + 1];
      if (q >= 1) { x[m + 1] = 0; this.dat[j] = 0; this.col[i * 4 + 3] = 0; continue; }
      const f = Math.exp(-x[m + 6] * dt); v[j] *= f; v[j + 1] = v[j + 1] * f - x[m + 5] * dt; v[j + 2] *= f;
      p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt;
      this.dat[j] = x[m + 2] + (x[m + 3] - x[m + 2]) * (1 - (1 - q) * (1 - q)); this.col[i * 4 + 3] = x[m + 4] * Math.min(1, q * 12) * (1 - q * q);
    }
    for (const n of ['position', 'aCol', 'aDat']) this.g.attributes[n].needsUpdate = true;
  }
}

function lienzo(lado, f) { const k = document.createElement('canvas'); k.width = k.height = lado; f(k.getContext('2d'), lado); const t = new THREE.CanvasTexture(k); t.anisotropy = 4; return t; }
const mancha = (col) => lienzo(128, (x, l) => {
  x.fillStyle = col; x.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, q = l * (.2 + .07 * Math.sin(t * 3 + 1) + .05 * Math.sin(t * 7)); x.lineTo(l / 2 + Math.cos(t) * q, l / 2 + Math.sin(t) * q); } x.fill();
  for (let i = 0; i < 22; i++) { const t = i * 2.4, q = l * (.26 + (i * 37 % 20) / 100), s = l * (.012 + (i * 13 % 7) / 180); x.beginPath(); x.ellipse(l / 2 + Math.cos(t) * q, l / 2 + Math.sin(t) * q, s * 1.8, s, t, 0, 7); x.fill(); }
});

export class Efectos {
  constructor(mundo, solidos, calidad = 'alta') {
    this.mundo = mundo; this.solidos = solidos; const E = this.escena = mundo.escena; this.poco = calidad === 'baja' ? .5 : calidad === 'media' ? .8 : 1; this.t = 0;
    this.luzP = new Puntos(E, true); this.humo = new Puntos(E, false);
    this.luces = []; for (let i = 0; i < (calidad === 'baja' ? 2 : 4); i++) { const l = new THREE.PointLight(0xffffff, 0, 9, 1.8); l.userData = { t: 0, v: 1, f: 0 }; E.add(l); this.luces.push(l); }
    // cáscaras que saltan
    const g = new THREE.SphereGeometry(.055, 4, 2, 0, 1.5, .7, 1.1); g.translate(0, -.03, 0);
    this.casMat = conLuz(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .55, side: THREE.DoubleSide })); this.cas = new THREE.InstancedMesh(g, this.casMat, MAXC); this.cas.frustumCulled = false; this.cas.castShadow = false; E.add(this.cas);
    this.casD = Array.from({ length: MAXC }, () => ({ t: 9, v: 0, p: V(), w: V(), q: new THREE.Quaternion(), e: V(), s: 1, y: 0 })); this.casI = 0; M.makeScale(0, 0, 0); for (let i = 0; i < MAXC; i++) { this.cas.setMatrixAt(i, M); this.cas.setColorAt(i, col.set(0xffffff)); }
    // marcas
    const pl = new THREE.PlaneGeometry(1, 1); const marca = (mat) => { const m = new THREE.InstancedMesh(pl, mat, MAXM); m.frustumCulled = false; m.renderOrder = 2; M.makeScale(0, 0, 0); for (let i = 0; i < MAXM; i++) m.setMatrixAt(i, M); m.userData.i = 0; E.add(m); return m; };
    const op = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 };
    this.mYema = marca(conLuz(new THREE.MeshStandardMaterial({ map: mancha('#fff'), color: 0xc9780a, roughness: .24, metalness: 0, ...op }))); this.mClara = marca(conLuz(new THREE.MeshStandardMaterial({ map: mancha('#fff'), color: 0x5a5226, roughness: .26, opacity: .8, ...op })));
    this.mHoyo = marca(new THREE.MeshBasicMaterial({ map: lienzo(64, (x, l) => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 30); q.addColorStop(0, 'rgba(8,7,6,1)'); q.addColorStop(.22, 'rgba(14,12,10,.95)'); q.addColorStop(.32, 'rgba(60,54,48,.55)'); q.addColorStop(1, 'rgba(60,54,48,0)'); x.fillStyle = q; x.fillRect(0, 0, l, l); }), ...op }));
    this.mQuema = marca(new THREE.MeshBasicMaterial({ map: lienzo(128, (x, l) => { const q = x.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(6,5,4,.85)'); q.addColorStop(.55, 'rgba(10,8,7,.55)'); q.addColorStop(1, 'rgba(10,8,7,0)'); x.fillStyle = q; x.fillRect(0, 0, l, l); }), ...op }));
    // trazos y anillos
    const brillo = (color, op2 = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: true });
    const tg = new THREE.CylinderGeometry(.007, .012, 1, 5, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5);
    this.tr = Array.from({ length: MAXT }, () => { const m = new THREE.Mesh(tg, brillo(0xffffff)); m.visible = false; m.frustumCulled = false; m.renderOrder = 13; E.add(m); return m; }); this.trI = 0;
    const ag = new THREE.RingGeometry(.86, 1, 48); this.an = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(ag, brillo(0xffffff)); m.visible = false; m.renderOrder = 13; m.userData = { t: 0 }; E.add(m); return m; }); this.anI = 0;
    this.brillo = brillo; this.molde(); this.mej = new Map(); this.alm = []; this.gar = [];
    this.gota = 0;
  }
  luz(p, color, f, vida, alcance = 9) { const l = this.luces.reduce((x, y) => (y.intensity < x.intensity ? y : x)); l.position.copy(p); l.color.set(color); l.distance = alcance; l.userData = { t: 0, v: vida, f }; l.intensity = f; }
  marca(m, p, n, tam, giro = Math.random() * 6.3) { const i = m.userData.i; m.userData.i = (i + 1) % MAXM; Q.setFromUnitVectors(Z, n); const q = new THREE.Quaternion().setFromAxisAngle(Z, giro); Q.multiply(q); M.compose(a.copy(p).addScaledVector(n, .006 + (i % 9) * .0008), Q, S.set(tam, tam, tam)); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; }
  cascara(p, v, s, color) { const i = this.casI; this.casI = (i + 1) % MAXC; const k = this.casD[i]; k.t = 0; k.v = 2.2 + Math.random() * 1.6; k.p.copy(p); k.w.copy(v); k.q.random(); k.e.set(r(14), r(14), r(14)); k.s = s; k.y = this.solidos.suelo(p.x, p.z, .02, p.y + .1) || 0; this.cas.setColorAt(i, col.set(color)); this.cas.instanceColor.needsUpdate = true; }

  // `mio`: el del propio jugador ya lo dibuja la vista del arma; aquí solo alumbra el mundo.
  // `mio` trae cuánto aire hay adelante (1: despejado): a quemarropa la luz del tiro dejaba en blanco al zombi.
  fogonazo(p, dir, dat, pap, mio = 0) {
    const gordo = dat.clase === 'escopeta' || dat.perdigones ? 1.5 : dat.clase === 'pistola' ? .8 : 1, color = dat.proyectil === 'plasma' ? 0x30ffc8 : dat.proyectil === 'onda' ? 0xffd070 : dat.proyectil === 'burbuja' ? 0x9fd8ff : dat.proyectil === 'arpon' ? (pap ? 0xb070ff : 0x6ab8ff) : pap ? 0xb070ff : 0xffb050;
    if (mio) { this.luz(p, color, 26 * gordo * Math.max(.06, Math.min(1, mio)), .07, 11); return; }
    this.luzP.fuerza = 5; this.luzP.pon(p, dir.x, dir.y, dir.z, .05, .3 * gordo, .42 * gordo, color, .9, 0); this.luzP.fuerza = 7; this.luzP.pon(p, 0, 0, 0, .04, .2 * gordo, .3 * gordo, color, 1, 3);
    for (let i = 0; i < 3 * gordo; i++) { this.luzP.fuerza = 4; this.luzP.pon(p, dir.x * 9 + r(1.6), dir.y * 9 + r(1.6), dir.z * 9 + r(1.6), .1 + Math.random() * .08, .022, .006, color, 1, 0, 6); }
    this.humo.pon(p, dir.x * 1.4, dir.y * 1.4 + .35, dir.z * 1.4, .5, .06, .42 * gordo, 0x55585c, .13, 1, -.2, 2.5);
    this.luz(p, color, 26 * gordo, .07, 11);
  }
  trazo(p, q, color) { const l = p.distanceTo(q); if (l < 1.2) return; const m = this.tr[this.trI]; this.trI = (this.trI + 1) % MAXT; m.position.copy(p); m.lookAt(q); m.userData = { t: 0, l, v: .035 + l / 420 }; m.material.color.set(color).multiplyScalar(2.2); m.scale.set(1, 1, Math.min(l, 5)); m.userData.p = p.clone(); m.userData.d = a.copy(q).sub(p).normalize().clone(); m.visible = true; }
  impacto(p, n, mat, dir, suave = false) {
    const metal = /metal|chapa|acero|cobre|reja|pintad/.test(mat), madera = /madera|tabla|caja|paja/.test(mat);
    if (!suave) this.marca(this.mHoyo, p, n, madera ? .1 : .13); b.copy(dir).reflect(n);
    const k = Math.ceil((metal ? 9 : 4) * this.poco); for (let i = 0; i < k; i++) { this.luzP.fuerza = metal ? 6 : 3; this.luzP.pon(p, b.x * 3 + n.x * 2 + r(2.4), b.y * 3 + n.y * 2 + r(2.4) + 1, b.z * 3 + n.z * 2 + r(2.4), .16 + Math.random() * .25, .018, .004, metal ? 0xffc070 : 0xff9040, 1, 0, 12); }
    if (!metal) { this.humo.pon(p, n.x * .7 + r(.2), n.y * .7 + .3, n.z * .7 + r(.2), .75, .05, .42, madera ? 0x5a4632 : 0x77736b, .32, 1, .3, 2); for (let i = 0; i < 3; i++) this.humo.pon(p, n.x * 2 + r(1.4), n.y * 2 + 1 + r(), n.z * 2 + r(1.4), .5, .022, .02, madera ? 0x6a4c2c : 0x8a857c, 1, 2, 11); }
  }
  /** Le dieron a un huevo: yema para todos lados y trocitos de cáscara. */
  salpica(p, dir, fuerza = 1, color = 0xe9a010, casc = 0xcfc09a) {
    const k = Math.ceil(7 * fuerza * this.poco); for (let i = 0; i < k; i++) this.humo.pon(p, dir.x * 2.4 * Math.random() + r(1.7), dir.y * 2 + 1.1 + r(1.3), dir.z * 2.4 * Math.random() + r(1.7), .4 + Math.random() * .35, .03 + Math.random() * .035, .02, color, 1, 2, 11);
    this.humo.pon(p, dir.x * .8, .3, dir.z * .8, .32, .1, .5 * fuerza, color, .38, 1, 1, 3);
    for (let i = 0; i < 2 * fuerza; i++) this.cascara(p, c.set(dir.x * -1.2 + r(2), 1.6 + Math.random() * 1.6, dir.z * -1.2 + r(2)), .5 + Math.random() * .7, casc);
    if (Math.random() < .55) this.gotea(p, dir, .35 + .3 * fuerza);
  }
  gotea(p, dir, tam) { // mancha en la pared de atrás, o en el suelo
    const golpe = { caja: null, nx: 0, ny: 0, nz: 0 }, t = this.solidos.rayo(p, b.copy(dir).normalize(), 2.6, golpe);
    if (t < 2.59) { this.marca(this.mYema, a.copy(p).addScaledVector(b, t).clone(), c.set(golpe.nx, golpe.ny, golpe.nz).clone(), tam); return; }
    const x = p.x + dir.x * .5 + r(.3), z = p.z + dir.z * .5 + r(.3), y = this.solidos.suelo(x, z, .05, p.y + .1); if (y != null && y > -50) this.marca(this.mYema, a.set(x, y, z).clone(), Y, tam);
  }
  /** Un zombi se quiebra. */
  revienta(p, k = 1, cabeza = false, color = 0xe9a010, casc = 0xcfc09a) {
    const n = Math.ceil((cabeza ? 26 : 15) * k * this.poco); for (let i = 0; i < n; i++) this.humo.pon(p, r(2.8), 1.2 + Math.random() * 3.2, r(2.8), .5 + Math.random() * .5, .04 + Math.random() * .06 * k, .02, color, 1, 2, 11);
    this.humo.pon(p, 0, .5, 0, .5, .3 * k, 1.3 * k, color, .4, 1, .6, 2);
    for (let i = 0; i < 9 * k; i++) this.cascara(p, c.set(r(3), 1.5 + Math.random() * 3, r(3)), .8 + Math.random() * 1.6 * k, casc);
    const y = this.solidos.suelo(p.x, p.z, .05, p.y); if (y != null && y > -50) { a.set(p.x, y, p.z); this.marca(this.mClara, a.clone(), Y, 1.5 * k); this.marca(this.mYema, a.set(p.x + r(.2), y, p.z + r(.2)).clone(), Y, 1 * k); }
  }
  /** Revienta la tierra por donde sale uno. */
  tierra(x, y, z, k = 1) {
    if (Math.random() > .4 * this.poco) return; a.set(x + r(.35) * k, y + .05, z + r(.35) * k);
    for (let i = 0; i < 2; i++) this.humo.pon(a, r(1.6), 1.6 + Math.random() * 2.2, r(1.6), .6, .05 + Math.random() * .07 * k, .04, i ? 0x4a3826 : 0x2e241a, 1, 2, 10);
    this.humo.pon(a, r(.5), .5, r(.5), .9, .25 * k, 1.1 * k, 0x5c4c3a, .3, 1, .2, 2);
  }
  choque(p) {
    for (let i = 0; i < 14; i++) this.humo.pon(p, r(3.4), .4 + Math.random() * 2, r(3.4), .8 + Math.random() * .5, .3, 1.5, 0x7a7064, .4, 1, .5, 2.4);
    for (let i = 0; i < 16 * this.poco; i++) this.humo.pon(p, r(5), 1 + Math.random() * 4, r(5), .8, .05 + Math.random() * .06, .04, 0x6d5a49, 1, 2, 12);
    for (let i = 0; i < 6; i++) this.cascara(p, c.set(r(4), 2 + Math.random() * 3, r(4)), 1 + Math.random() * 1.4, 0xe2d8bd); this.anillo(p, Y, 0xffe0a0, .3, 2.6, .3);
  }
  estrellas(p) { if (Math.random() > .5) return; const t = this.t * 5 + Math.random() * .4; for (let i = 0; i < 3; i++) { const q = t + i * 2.094; this.luzP.fuerza = 4; this.luzP.pon(b.set(p.x + Math.cos(q) * .42, p.y + Math.sin(q * 2) * .05, p.z + Math.sin(q) * .42), 0, 0, 0, .16, .13, .05, 0xffd860, 1, 3); } }
  /** Le vuela el casco: cuatro pedazos grandes. */
  saltaCasco(p, dir) { for (let i = 0; i < 4; i++) this.cascara(p, c.set(dir.x * 2.5 + r(1.6), 2.6 + Math.random() * 1.6, dir.z * 2.5 + r(1.6)), 2.6, 0xd9a41c); for (let i = 0; i < 6; i++) { this.luzP.fuerza = 5; this.luzP.pon(p, r(3), 1 + r(2), r(3), .25, .02, .004, 0xffd090, 1, 0, 10); } }
  /** El escupitajo: vuela, deja hilo y salpica donde cae. El daño lo decide quien dirige. */
  gargajo(p, v) { this.gar.push({ p: p.clone(), v: v.clone(), t: 0 }); for (let i = 0; i < 6; i++) this.humo.pon(p, v.x * .3 + r(1.2), v.y * .3 + r(1.2), v.z * .3 + r(1.2), .35, .05, .02, 0x9ad324, 1, 2, 9); }
  pasoGargajos(dt) {
    for (let i = this.gar.length - 1; i >= 0; i--) {
      const g = this.gar[i]; g.t += dt; b.copy(g.p); g.v.y -= 9 * dt; g.p.addScaledVector(g.v, dt);
      const ojo = this.ojo && Math.hypot(this.ojo.x - g.p.x, this.ojo.z - g.p.z) < .55 && Math.abs(g.p.y - this.ojo.y + .8) < 1.1;
      if (!ojo && g.t < 3 && this.solidos.ve(b.x, b.y, b.z, g.p.x, g.p.y, g.p.z)) {
        this.humo.pon(g.p, 0, 0, 0, .07, .24, .24, 0xa6dc2a, 1, 2); this.luzP.pon(g.p, 0, 0, 0, .06, .42, .3, 0x9ad324, .22, 0); if (Math.random() < .7) this.humo.pon(g.p, r(.4), r(.4), r(.4), .4, .07, .03, 0x86c81e, 1, 2, 7); continue;
      }
      this.gar.splice(i, 1); for (let k = 0; k < 18 * this.poco; k++) this.humo.pon(b, r(3.2), .6 + Math.random() * 2.6, r(3.2), .5 + Math.random() * .3, .025 + Math.random() * .035, .012, k % 3 ? 0x86c81e : 0xd0e040, 1, 2, 11);
      this.humo.pon(b, 0, .3, 0, .5, .3, 1.2, 0x86c81e, .2, 1, .3, 2); const y = this.solidos.suelo(b.x, b.z, .05, b.y + .4) ?? -99; if (y > -50 && b.y - y < 1) this.marca(this.mClara, a.set(b.x, y, b.z).clone(), Y, 1.7); this.luz(b, 0x9ad324, 7, .2, 5);
    }
  }
  /** La caja sorpresa abierta: brillo que sube y luz que tiembla. */
  cajaViva(p, gira) { this.luz(p, 0xffc050, gira ? 26 : 15, .34, 8); for (let i = 0; i < (gira ? 5 : 2); i++) { this.luzP.fuerza = 4; this.luzP.pon(a.set(p.x + r(.7), p.y - .4 + r(.2), p.z + r(.35)), r(.2), .9 + Math.random() * 1.1, r(.2), .9, .06, .012, 0xffc860, 1, 0); } }
  empujon(p) { this.anillo(p, Y, 0x5fa8ff, .3, 5, .45); this.anillo(a.set(p.x, p.y + .5, p.z), Y, 0xbfe0ff, .2, 3.4, .35); this.luz(p, 0x5fa8ff, 60, .4, 9); for (let i = 0; i < 18 * this.poco; i++) { const g = Math.random() * 6.28; this.luzP.fuerza = 4; this.luzP.pon(p, Math.cos(g) * 7, 1 + Math.random() * 2, Math.sin(g) * 7, .5, .05, .01, 0x9fd0ff, 1, 0, 6, 1); } }
  /** `tapa`: cuánto tapa la vista (el que revienta en la cara no puede dejar ciego). */
  explosion(p, radio, color = 0xffa030, tapa = 1) {
    const k = radio / 4, P = this.luzP, piso = this.solidos.suelo(p.x, p.z, .05, p.y + .3) ?? -99, bajo = piso > -50 && p.y - piso < 1.3; this.luz(p, color, 210 * k * tapa, .5, radio * 5);
    // El fuego parte arriba del suelo y sube: un círculo grande contra el piso se veía cortado con regla.
    const h = bajo ? piso + .55 * k : p.y, q = V().set(p.x, h + .35 * k, p.z);
    P.fuerza = 3.2; P.pon(q, 0, 0, 0, .12, radio * .3 * tapa, radio * .5 * tapa, color, .8, 0); P.pon(q, 0, 0, 0, .07, radio * .3 * tapa, radio * .5 * tapa, 0xffffff, .7, 3);
    for (let i = 0; i < 26 * this.poco; i++) { const g = Math.random() * 6.28, s = Math.random(), t = .3 + Math.random() * .55 * k; P.fuerza = 1.7; P.pon(a.set(p.x + Math.cos(g) * s * .7 * k, h + t * .4, p.z + Math.sin(g) * s * .7 * k), Math.cos(g) * (1.4 + s * 3.4) * k, (1.4 + (1 - s) * 5) * k, Math.sin(g) * (1.4 + s * 3.4) * k, .34 + Math.random() * .34, t * .55, t * 1.6, i % 3 ? color : col.set(color).offsetHSL(-.04, .1, -.18).getHex(), .5 * tapa, 1, -1.5, 3.6); }
    if (bajo) for (let i = 0; i < 16 * this.poco; i++) { const g = i / 16 * 6.28 + r(.2); this.humo.pon(a.set(p.x + Math.cos(g) * .5, piso + .3, p.z + Math.sin(g) * .5), Math.cos(g) * 7 * k, .5, Math.sin(g) * 7 * k, .9 + Math.random() * .4, .45, 1.7 * k, 0x6b6153, .34, 1, -.1, 3.4); this.humo.pon(a, r(6) * k, 3 + Math.random() * 5, r(6) * k, .9, .05 + Math.random() * .08, .04, 0x3a2f24, 1, 2, 12); }
    for (let i = 0; i < 20 * this.poco; i++) { P.fuerza = 6; P.pon(p, r(10), 3 + r(8), r(10), .5 + Math.random() * .5, .035, .006, color, 1, 0, 12, .6); }
    for (let i = 0; i < 14 * this.poco; i++) this.humo.pon(a.set(p.x + r(.5), h + .4 + Math.random() * .6, p.z + r(.5)), r(1.8) * k, 1.1 + Math.random() * 2.2, r(1.8) * k, 1.6 + Math.random() * 1.3, .7 * k, 2.8 * k, 0x2b2927, .5, 1, -.35, 1.9);
    this.anillo(a.set(p.x, h - .4 * k, p.z), Y, color, .3, radio * .9, .2);
    const y = this.solidos.suelo(p.x, p.z, .05, p.y + .2); if (y != null && p.y - y < 1.4) this.marca(this.mQuema, a.set(p.x, y, p.z).clone(), Y, radio * .9);
  }
  anillo(p, n, color, r0, r1, vida, dir = null, vel = 0) { const m = this.an[this.anI]; this.anI = (this.anI + 1) % this.an.length; m.position.copy(p); m.quaternion.setFromUnitVectors(Z, n); m.material.color.set(color).multiplyScalar(2.4); m.userData = { t: 0, vida, r0, r1, dir: dir && dir.clone(), vel }; m.visible = true; }
  onda(p, dir, alcance) { for (let i = 0; i < 4; i++) { this.anillo(a.copy(p).addScaledVector(dir, .3 + i * .7), dir, i % 2 ? 0xff9a3c : 0xffe2a0, .15 + i * .1, 5.5 + i, .55 + i * .05, dir, alcance * 1.7); } for (let i = 0; i < 26 * this.poco; i++) { this.luzP.fuerza = 4; this.luzP.pon(p, dir.x * 20 + r(8), dir.y * 20 + r(6), dir.z * 20 + r(8), .45 + Math.random() * .3, .06, .02, 0xffd890, 1, 0, 0, 1.5); } this.luz(a.copy(p).addScaledVector(dir, 2), 0xffc060, 120, .35, 18); }
  chispa(p, k) { if (Math.random() < k) { this.luzP.fuerza = 4; this.luzP.pon(p, r(.6), .6, r(.6), .25, .025, .005, 0xffb050, 1, 0, 4); } }
  /** Un rayo de verdad: quebrado, con ramas y luz en la punta. */
  rayo(p, q, color = 0x7cc4ff, luz = true, n = 7) {
    const l = p.distanceTo(q), k = Math.min(.55, .10 + l * .06); let x = p.clone(); for (let i = 1; i <= n; i++) { const y = p.clone().lerp(q, i / n); if (i < n) y.add(a.set(r(k), r(k), r(k))); this.trazo2(x, y, color, .16); if (i > 1 && i < n && Math.random() < .35) this.trazo2(y, a.set(y.x + r(k * 2.4), y.y + r(k * 2.4), y.z + r(k * 2.4)), color, .09); x = y; }
    if (luz) this.luz(q, color, 60, .22, 9); for (let i = 0; i < 8 * this.poco; i++) { this.luzP.fuerza = 5; this.luzP.pon(q, r(5), 1 + r(4), r(5), .3 + Math.random() * .3, .035, .006, color, 1, 0, 9, .8); }
  }
  descarga(p, pap) { const c2 = pap ? 0xb070ff : 0x6ab8ff; this.luz(p, c2, 150, .4, 13); this.anillo(p, Y, c2, .2, 3.4, .35); this.luzP.fuerza = 3; this.luzP.pon(p, 0, 0, 0, .1, .7, 1.4, c2, .8, 0); for (let i = 0; i < 22 * this.poco; i++) { this.luzP.fuerza = 6; this.luzP.pon(p, r(9), 2 + r(7), r(9), .35 + Math.random() * .4, .035, .006, c2, 1, 0, 12, .6); } }
  /** El arpón clavado chisporrotea hasta gastarse. */
  clavado(o2, dt) { if (Math.random() < dt * 14) { const c2 = o2.pap ? 0xb070ff : 0x7cc4ff, q = V().set(o2.p.x + r(1.1), o2.p.y + r(.5), o2.p.z + r(1.1)); this.rayo(o2.p, q, c2, false, 4); if (Math.random() < .4) this.luz(o2.p, c2, 26, .16, 6); } }
  quiebra(p) { this.luz(p, 0x9affc8, 16, .2, 5); for (let i = 0; i < 26; i++) this.humo.pon(p, r(4), 1 + Math.random() * 3, r(4), .6 + Math.random() * .4, .03 + Math.random() * .03, .01, i % 3 ? 0x5fc88a : 0xf0e4c0, 1, 2, 11); }
  pompaRompe(p, radio, pap) { this.anillo(p, Y, pap ? 0xffa8e8 : 0xa8e4ff, .2, radio, .3); this.luz(p, 0x9fd0ff, 22, .25, 6); for (let i = 0; i < 30 * this.poco; i++) { const g = Math.random() * 6.28, s = r(1), k = Math.sqrt(1 - s * s) * 2.6; this.luzP.fuerza = 1.6; this.luzP.pon(a.set(p.x + Math.cos(g) * k * .2, p.y + s * .5, p.z + Math.sin(g) * k * .2), Math.cos(g) * k, s * 2.6 + .6, Math.sin(g) * k, .45 + Math.random() * .5, .05 + Math.random() * .05, .01, [0xffb8ee, 0xa8f0ff, 0xd8ffb0, 0xffffff][i % 4], .8, 0, 5, 2); } }
  estela(o2) { if (o2.que === 'burbuja') { if (Math.random() < .5) { this.luzP.fuerza = 1.2; this.luzP.pon(o2.p, r(.6), r(.6), r(.6), .5, .05, .02, Math.random() < .5 ? 0xffc0f0 : 0xb0ecff, .7, 0, -1, 1); } } else if (o2.que === 'arpon') { const c2 = o2.pap ? 0xb070ff : 0x7cc4ff; this.luzP.fuerza = 4; this.luzP.pon(o2.p, r(.3), r(.3), r(.3), .22, .16, .02, c2, .9, 0); if (o2.ult) this.trazo2(o2.ult, o2.p, c2, .12); (o2.ult ||= o2.p.clone()).copy(o2.p); } else if (o2.que === 'plasma') { this.luzP.fuerza = 4; this.luzP.pon(o2.p, r(.4), r(.4), r(.4), .3, .2, .02, o2.pap ? 0xb070ff : 0x30ffc8, .8, 0); } else { this.humo.pon(o2.p, r(.3), .2, r(.3), .7, .1, .5, 0x8a8782, .3, 1, -.1, 1); this.luzP.fuerza = 4; this.luzP.pon(o2.p, 0, 0, 0, .1, .3, .1, 0xff9030, .8, 0); } }

  molde() {
    const st = (color, o2 = {}) => conLuz(new THREE.MeshStandardMaterial({ color, roughness: .5, ...o2 })), huevo = (R) => { const g = new THREE.SphereGeometry(R, 20, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / R, k = 1 - .16 * Math.max(0, y); p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.3, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
    const me = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); return q; }, G = (...l) => { const g = new THREE.Group(); g.add(...l); return g; };
    const vivo = (color, f = 2) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(f) }); return m; };
    const met = st(0x8d9298, { metalness: .85, roughness: .35 }), rojo = st(0xb52a1e), crema = st(0xe9dcc0), madera = st(0x7a5230, { roughness: .8 }), oro = st(0xffb820, { metalness: .7, roughness: .3, emissive: 0x3a2200 });
    const cil = (R, h, m) => { const q = me(new THREE.CylinderGeometry(R, R, h, 14), m); q.rotation.x = Math.PI / 2; return q; };
    const punta = me(new THREE.ConeGeometry(.045, .1, 14).rotateX(Math.PI / 2), rojo, 0, 0, .16);
    this.mol = {
      cohete: G(cil(.045, .22, met), punta), plasma: G(me(new THREE.SphereGeometry(.09, 14, 10), vivo(0x40ffd0, 4))),
      duro: G(me(huevo(.065), crema), me(new THREE.TorusGeometry(.055, .012, 6, 18).rotateX(Math.PI / 2), rojo), me(new THREE.CylinderGeometry(.008, .008, .05, 6), madera, 0, .1)),
      gallina: G(me(huevo(.13).rotateX(.9), crema, 0, .13), me(new THREE.SphereGeometry(.07, 12, 9), crema, 0, .29, .1), me(new THREE.ConeGeometry(.02, .06, 6).rotateX(Math.PI / 2), oro, 0, .28, .19), me(new THREE.SphereGeometry(.03, 8, 6), rojo, 0, .37, .1), me(new THREE.TorusGeometry(.045, .012, 6, 14), met, 0, .17, -.17), me(new THREE.CylinderGeometry(.1, .12, .03, 14), met)),
    };
    const az = vivo(0x8ecbff, 4), asta = cil(.009, .5, met); asta.position.z = -.2;
    const pua = [0, 1, 2].map((i) => { const q = me(new THREE.ConeGeometry(.007, .09, 5).rotateX(-Math.PI / 2), met, 0, .022, .02); const g = new THREE.Group(); g.add(q); g.rotation.z = i * 2.094; return g; });
    this.mol.arpon = G(asta, me(new THREE.ConeGeometry(.016, .11, 10).rotateX(Math.PI / 2), met, 0, 0, .1), me(new THREE.CylinderGeometry(.016, .016, .07, 10).rotateX(Math.PI / 2), az, 0, 0, -.01), ...pua);
    this.mol.burbuja = G(me(new THREE.SphereGeometry(.34, 28, 20), pompa())); this.mol.burbuja.children[0].renderOrder = 6;
    const verde = vivo(0x5dff7a, 1.6), placa = (g) => new THREE.ExtrudeGeometry(g, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }).translate(0, 0, -.035);
    const dos = new THREE.Shape([[-.17, .17], [-.1, .24], [.06, .24], [.15, .15], [.15, .05], [-.04, -.13], [.16, -.13], [.16, -.23], [-.18, -.23], [-.18, -.13], [.04, .07], [.04, .12], [0, .15], [-.06, .15], [-.1, .11]].map(([x, y]) => new THREE.Vector2(x, y)));
    const eti = new THREE.Shape([[-.2, .12], [.08, .12], [.22, 0], [.08, -.12], [-.2, -.12]].map(([x, y]) => new THREE.Vector2(x, y))); eti.holes.push(new THREE.Path().absarc(.1, 0, .03, 0, 6.3, true));
    const grieta = new THREE.Shape([[-.17, .02], [-.09, .09], [-.03, .0], [.04, .1], [.1, .01], [.17, .06], [.17, 0], [.1, -.06], [.04, .03], [-.03, -.07], [-.09, .02], [-.17, -.05]].map(([x, y]) => new THREE.Vector2(x, y)));
    const caja = G(me(new THREE.BoxGeometry(.42, .13, .28), madera, 0, -.09)); for (let i = 0; i < 6; i++) caja.add(me(huevo(.055), oro, -.13 + (i % 3) * .13, .0, i < 3 ? -.06 : .07));
    const mart = G(me(new THREE.CylinderGeometry(.02, .025, .42, 8), madera), me(new THREE.BoxGeometry(.22, .09, .09), met, 0, .2)); mart.rotation.z = -.5;
    const bomba = G(me(huevo(.17), st(0x2a2c30, { metalness: .5, roughness: .35 })), me(new THREE.CylinderGeometry(.03, .04, .06, 10), met, 0, .23), me(new THREE.SphereGeometry(.03, 8, 6), vivo(0xff8030, 5), 0, .3)), craneo = G(me(huevo(.17), crema), me(placa(grieta), vivo(0xff3020, 2.2), 0, .02, .14));
    this.mejM = [caja, craneo, G(me(placa(dos), oro)), bomba, mart, G(me(placa(eti), rojo))]; this.verde = verde;
  }
  proyectil(que, pap) { const g = (this.mol[que] || this.mol.cohete).clone(); if (que === 'plasma' && pap) g.children[0].material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xb060ff).multiplyScalar(4) }); this.escena.add(g); return g; }
  quita(g) { this.escena.remove(g); }
  /** Las mejoras que hay en el suelo: lista [{id, m, x, y, z, t}] (t = edad). */
  mejoras(l) {
    const hay = new Set(); for (const p of l) { hay.add(p.id); let g = this.mej.get(p.id); if (!g) { g = this.mejM[MEJORAS.indexOf(p.m)].clone(); g.userData.y = p.y; this.mej.set(p.id, g); this.escena.add(g); }
      g.position.set(p.x, p.y + .95 + Math.sin(this.t * 2.2 + p.id) * .06, p.z); g.rotation.y = this.t * 1.7; g.visible = p.t < 18 || Math.sin(this.t * (p.t > 23 ? 26 : 13)) > -.2;
      if (g.visible && Math.random() < .45 * this.poco) { this.luzP.fuerza = 2.2; this.luzP.pon(a.set(p.x + r(.32), p.y + .7 + r(.3), p.z + r(.32)), r(.1), .5, r(.1), .8, .07, .01, 0x5dff7a, .9, 0); }
      this.luzP.fuerza = .5; if (Math.random() < .3) this.luzP.pon(g.position, 0, 0, 0, .3, .9, 1.05, 0x3dff6a, .22, 0); }
    for (const [id, g] of this.mej) if (!hay.has(id)) { this.escena.remove(g); this.mej.delete(id); for (let i = 0; i < 26; i++) { this.luzP.fuerza = 3; this.luzP.pon(g.position, r(2.5), r(2.5), r(2.5), .5, .07, .01, 0x5dff7a, 1, 0, 0, 3); } }
  }
  alma(p, q) { this.alm.push({ t: 0, p: p.clone(), q: q.clone(), k: r(1.4) }); }
  /** Yema hirviendo, vapor: para bebidas y para revivir. */
  aura(p, color, n = 1) { for (let i = 0; i < n; i++) { this.luzP.fuerza = 2; this.luzP.pon(a.set(p.x + r(.4), p.y + Math.random() * 1.2, p.z + r(.4)), 0, .8, 0, .7, .09, .01, color, .8, 0); } }
  electrico(p, q, color = 0x8fd0ff) { let x = b.copy(p).clone(); for (let i = 1; i <= 6; i++) { c.copy(p).lerp(q, i / 6); if (i < 6) c.add(a.set(r(.25), r(.25), r(.25))); this.trazo2(x, c, color); x = c.clone(); } }
  trazo2(p, q, color, v = .06) { const m = this.tr[this.trI]; this.trI = (this.trI + 1) % MAXT; m.position.copy(p); m.lookAt(q); m.scale.set(1, 1, p.distanceTo(q)); m.material.color.set(color).multiplyScalar(4); m.userData = { t: 0, v, fijo: true }; m.visible = true; }

  paso(dt, alto) {
    this.t += dt; relojPompa.value = this.t; this.pasoGargajos(dt); this.luzP.paso(dt, alto); this.humo.paso(dt, alto);
    for (const l of this.luces) if (l.intensity > 0) { const u = l.userData; u.t += dt; l.intensity = Math.max(0, u.f * (1 - u.t / u.v)); }
    for (const m of this.tr) if (m.visible) { const u = m.userData; u.t += dt; if (u.t > u.v) { m.visible = false; continue; } if (u.fijo) continue; const k = u.t / u.v, l = Math.min(u.l, 5); m.position.copy(u.p).addScaledVector(u.d, Math.min(u.l - l, u.l * k)); m.material.opacity = 1 - k * k; }
    for (const m of this.an) if (m.visible) { const u = m.userData; u.t += dt; const k = u.t / u.vida; if (k >= 1) { m.visible = false; continue; } const s = u.r0 + (u.r1 - u.r0) * (1 - (1 - k) * (1 - k)); m.scale.set(s, s, 1); m.material.opacity = (1 - k) * .55; if (u.dir) m.position.addScaledVector(u.dir, u.vel * dt); }
    let hubo = false; for (let i = 0; i < MAXC; i++) { const k = this.casD[i]; if (k.t > k.v) continue; k.t += dt; hubo = true; if (k.p.y > k.y + .02 || k.w.y > 0) { k.w.y -= 13 * dt; k.p.addScaledVector(k.w, dt); Q.setFromEuler(E3.set(k.e.x * dt, k.e.y * dt, k.e.z * dt)); k.q.multiply(Q); if (k.p.y < k.y + .015) { k.p.y = k.y + .015; if (k.w.y < -1.4) { k.w.y *= -.32; k.w.x *= .5; k.w.z *= .5; k.e.multiplyScalar(.5); } else { k.w.set(0, 0, 0); k.e.set(0, 0, 0); } } }
      const s = k.t > k.v ? 0 : k.s * Math.min(1, (k.v - k.t) * 3); M.compose(k.p, k.q, S.set(s, s, s)); this.cas.setMatrixAt(i, M); }
    if (hubo) this.cas.instanceMatrix.needsUpdate = true;
    for (let i = this.alm.length - 1; i >= 0; i--) { const m = this.alm[i]; m.t += dt / 1.1; const k = Math.min(1, m.t), s = k * k * (3 - 2 * k); a.copy(m.p).lerp(m.q, s); a.y += Math.sin(k * Math.PI) * 1.6; a.x += Math.sin(k * 6.3) * m.k * .4; for (let j = 0; j < 2; j++) { this.luzP.fuerza = 3; this.luzP.pon(a, r(.15), r(.15), r(.15), .5, .2, .02, j ? 0xffb030 : 0xffe9b0, .8, 0); } if (k >= 1) this.alm.splice(i, 1); }
  }
}
const E3 = new THREE.Euler();
