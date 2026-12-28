// Los objetos de «La Ofrenda»: la caja fuerte, las pinturas de
// algas, las luces de la piscina, los ojos de los espejos, las dos piezas, las
// tomas de tierra, los rieles, el carrito, los focos, la ola y la tinta.
// Aquí solo se construyen y se mueven; quién decide es mision.js.
import * as THREE from 'three';
import { sinAlfa } from './fotos.js';
import { PILETA } from '../mapas/balneario.js';
import * as B from '../mapas/balneario-mision.js';

export const P = Math.PI, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x); }, va = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const luz = (c, f = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f) });
const suma = (frag, u, mas = {}) => sinAlfa(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: `varying vec2 vU; varying vec3 vN, vV; ${frag}`, ...mas }));
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ── Los tres dibujos ── trazos en un cuadro de 100 × 100
const DIBUJO = {
  ancla: [[[50, 24], [50, 84]], [[34, 38], [66, 38]], [[18, 60], [22, 74], [36, 84], [50, 86], [64, 84], [78, 74], [82, 60]], [[12, 68], [18, 58], [28, 66]], [[72, 66], [82, 58], [88, 68]], [[50, 24], [43, 20], [43, 12], [50, 8], [57, 12], [57, 20], [50, 24]]],
  pez: [[[12, 50], [26, 32], [46, 26], [64, 36], [76, 50], [64, 64], [46, 74], [26, 68], [12, 50]], [[76, 50], [92, 30], [88, 50], [92, 70], [76, 50]], [[44, 32], [50, 50], [44, 68]], [[26, 45], [29, 45]], [[54, 44], [60, 50], [54, 56]]],
  sol: [[[50, 32], [63, 37], [68, 50], [63, 63], [50, 68], [37, 63], [32, 50], [37, 37], [50, 32]], ...Array.from({ length: 8 }, (_, k) => { const a = k * P / 4; return [[50 + Math.cos(a) * 26, 50 + Math.sin(a) * 26], [50 + Math.cos(a) * 41, 50 + Math.sin(a) * 41]]; })],
};
function traza(x, l, X, Y, e, ancho, color) { x.strokeStyle = color; x.lineWidth = ancho; x.lineCap = x.lineJoin = 'round'; for (const t of l) { x.beginPath(); t.forEach(([a, b], i) => (i ? x.lineTo(X + a * e, Y + b * e) : x.moveTo(X + a * e, Y + b * e))); x.stroke(); } }
// Pintado a mano con algas que alumbran: manchas, chorreo y brillo.
const pinta = (signo, n) => lienzo(512, 320, (x, w, h) => {
  const az = (() => { let s = n * 37 + signo.length * 91; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  x.shadowColor = '#28ffc0'; x.shadowBlur = 34; traza(x, DIBUJO[signo], 24, 34, 2.4, 17, '#12a884'); x.font = '700 250px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#12a884'; x.fillText(n, 392, 168); x.shadowBlur = 8; traza(x, DIBUJO[signo], 24, 34, 2.4, 9, '#5dffd0'); x.lineWidth = 7; x.strokeStyle = '#5dffd0'; x.strokeText(n, 392, 168); x.shadowBlur = 0; const px = x.getImageData(0, 0, w, h).data, hay = (a, b) => px[((b | 0) * w + (a | 0)) * 4 + 1];
  for (let k = 0; k < 900; k++) { const a = az() * w, b = az() * h, d = hay(a, b); if (d < 70) continue; x.fillStyle = az() < 0.5 ? 'rgba(210,255,240,.8)' : 'rgba(0,30,24,.75)'; x.beginPath(); x.arc(a + az() * 4 - 2, b + az() * 4 - 2, 1 + az() * 4, 0, 7); x.fill(); }
  for (let k = 0; k < 12; k++) { const a = 60 + az() * 400, b = 150 + az() * 90; if (hay(a, b) < 90) continue; const g = x.createLinearGradient(0, b, 0, b + 80); g.addColorStop(0, 'rgba(60,240,190,.8)'); g.addColorStop(1, 'rgba(60,240,190,0)'); x.fillStyle = g; x.fillRect(a, b, 3 + az() * 4, 40 + az() * 50); }
});
export class Pinturas {
  constructor(raiz) { this.raiz = raiz; this.l = null; this.t = 0; }
  paso(dt, q, ojo) {
    this.t += dt; if (!this.l || this.f !== q.cf.c.join() + q.pi.join()) { this.f = q.cf.c.join() + q.pi.join(); this.l?.forEach(m => { m.removeFromParent(); m.material.map.dispose(); m.material.dispose(); }); this.l = B.PINTAS.map((par, i) => { const s = par[q.pi[i]], m = new THREE.Mesh(this.geo ||= new THREE.PlaneGeometry(1.75, 1.1), sinAlfa(new THREE.MeshBasicMaterial({ map: pinta(B.SIGNOS[i], q.cf.c[i]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); m.position.set(s.x, s.y, s.z); m.rotation.y = s.giro * P / 2; m.rotation.z = (i - 1) * 0.05; m.renderOrder = 3; this.raiz.add(m); return m; }); }
    this.l.forEach((m, i) => { const l = m.position.distanceTo(ojo), k = q.cf.o ? 0.12 : (0.5 + 0.25 * Math.sin(this.t * 1.3 + i * 2) + 0.9 * suave(1 - l / 11)); m.material.color.setScalar(va(m.material.color.r, k, 4, dt)); });
  }
}

// ── La caja fuerte ── tres ruedas con su dibujo encima
export class CajaFuerte {
  constructor(b) {
    const Q = B.CAJA_FUERTE; this.t = 0; this.a = 0; this.g = b.suelto(o => {
      o.color('#2c3a3a'); for (const [x, y, w, h] of [[-0.35, 0, 0.06, 0.66], [0.35, 0, 0.06, 0.66], [0, 0, 0.76, 0.06], [0, 0.6, 0.76, 0.06]]) o.caja('laca', x, y, 0, w, h, 0.52, 0.015); o.caja('laca', 0, 0.02, -0.235, 0.7, 0.6, 0.05, 0.01); o.color('#8a2f22'); o.caja('f_felpa', 0, 0.06, 0, 0.6, 0.03, 0.42, 0.005);
      o.color('#b98a3a'); for (const x of [-0.3, 0.3]) for (const z of [-0.18, 0.18]) o.esfera('metal', x, -0.02, z, 0.045, { lados: 10 }); o.color('#c79a3a'); for (const y of [0.12, 0.5]) o.cil('metal', -0.36, y, 0.27, 0.028, 0.1, { lados: 10 }); o.color('#ffd9a0'); o.esfera('brilloS', 0, 0.56, 0, 0.02, { lados: 8 }); o.color(null);
    }, undefined, Q.x, Q.y, Q.z, Q.giro);
    this.puerta = b.suelto(o => {
      o.color('#36494a'); o.caja('laca', 0.33, 0.05, 0, 0.64, 0.56, 0.07, 0.02); o.color('#c79a3a'); o.caja('metal', 0.33, 0.08, 0.036, 0.56, 0.5, 0.006, 0.002); o.color('#2a3839'); o.caja('laca', 0.33, 0.095, 0.04, 0.53, 0.47, 0.006, 0.002); o.color('#c79a3a'); o.aro('metal', 0.33, 0.19, 0.075, 0.075, 0.012, { eje: 'z', lados: 22 }); for (let k = 0; k < 3; k++) { const a = k * P * 2 / 3 + 0.5; o.cano('metal', [[0.33, 0.19, 0.08], [0.33 + Math.cos(a) * 0.1, 0.19 + Math.sin(a) * 0.1, 0.08]], 0.009, { recto: true, lados: 6 }); }
      for (let i = 0; i < 3; i++) { o.color('#8d6a2a'); o.caja('metal', 0.15 + i * 0.18, 0.335, 0.045, 0.13, 0.13, 0.02, 0.006); } o.color(null);
    }, this.g, -0.33, 0, 0.27);
    // Cada rueda es un tambor con los diez números; encima, su dibujo.
    const tira = lienzo(640, 64, (x, w) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, 64); x.fillStyle = '#2a1a10'; x.font = '700 46px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let k = 0; k < 10; k++) { x.save(); x.translate(k * 64 + 32, 33); x.rotate(P / 2); x.fillText(k, 0, 0); x.restore(); x.fillRect(k * 64 - 1, 0, 2, 64); } });
    this.r = B.SIGNOS.map((s, i) => {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.085, 40, 1).rotateZ(P / 2), new THREE.MeshStandardMaterial({ map: tira, roughness: 0.5, emissive: 0xffffff, emissiveMap: tira, emissiveIntensity: 0.16 })); t.position.set(0.15 + i * 0.18, 0.4, 0.035); this.puerta.add(t);
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), sinAlfa(new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, map: lienzo(128, 128, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.shadowColor = '#ffb040'; x.shadowBlur = 12; traza(x, DIBUJO[s], 9, 9, 1.1, 8, '#ffc870'); }) }))); d.position.set(0.15 + i * 0.18, 0.515, 0.05); this.puerta.add(d); return { t, d, v: 0, g: 0, x: 0 };
    }); this.luz = suma('uniform float uK; void main(){ float l=length(vU-.5)*2.; gl_FragColor=vec4(vec3(1.,.72,.3)*pow(max(0.,1.-l),2.)*uK,1.); }', { uK: { value: 0 } }); const h = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.62), this.luz); h.position.set(0, 0.33, -0.19); this.g.add(h);
  }
  tic(i) { const r = this.r[i]; if (r) r.x = 1; }
  paso(dt, cf) {
    this.t += dt; this.r.forEach((r, i) => { let q = cf.d[i] - r.v; q = ((q % 10) + 15) % 10 - 5; r.v += q * (1 - Math.exp(-dt * 13)); r.x = Math.max(0, r.x - dt * 3); r.t.rotation.x = (r.v + 0.5) / 10 * P * 2 + Math.sin(r.x * 20) * 0.05 * r.x; const bien = cf.d[i] === cf.c[i]; r.d.material.color.setScalar(cf.o ? 2 : 0.75 + r.x); if (cf.o && bien) r.d.material.color.setRGB(0.6, 2, 1.1); });
    this.a = va(this.a, cf.o ? 1 : 0, 2.4, dt); this.puerta.rotation.y = -this.a * 1.95 - Math.sin(Math.min(1, this.a * 1.4) * P * 3) * 0.03 * (1 - this.a); this.luz.uniforms.uK.value = this.a * (1.5 + 0.3 * Math.sin(this.t * 3));
  }
}

// ── La piscina ── una luz por alma alrededor del borde
export class Piscina {
  constructor(b) {
    const Q = PILETA, n = B.ALMAS_PILETA, w = Q.x1 - Q.x0, d = Q.z1 - Q.z0, por = 2 * (w + d); this.l = []; this.t = 0; this.sube = 0; const g = new THREE.SphereGeometry(0.11, 14, 10);
    for (let k = 0; k < n; k++) { let s = (k + 0.5) / n * por, x, z; if (s < w) { x = Q.x0 + s; z = Q.z0; } else if ((s -= w) < d) { x = Q.x1; z = Q.z0 + s; } else if ((s -= d) < w) { x = Q.x1 - s; z = Q.z1; } else { x = Q.x0; z = Q.z1 - (s - w); } const m = new THREE.Mesh(g, luz(0x0a2024)); m.position.set(x, 0.16, z); b.raiz.add(m); this.l.push(m); }
    b.suelto(o => { o.color('#c79a3a'); for (const m of this.l) o.torno('metal', m.position.x, 0, m.position.z, [[0.13, 0], [0.13, 0.03], [0.07, 0.06], [0.1, 0.12], [0.08, 0.14]], 14); o.color(null); });
    this.col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.1, 1, 28, 8, true).translate(0, 0.5, 0), suma('uniform float uK,uT; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ float e=pow(1.-abs(dot(normalize(vN),vV)),1.4); float w=r(vec2(vU.x*14.+vU.y*5.,vU.y*5.-uT*3.5)); gl_FragColor=vec4(mix(vec3(.05,.5,.7),vec3(.7,1.,1.),w*w)*(.25+.75*e)*w*(1.-vU.y*.8)*uK*1.5,1.); }', { uK: { value: 0 }, uT: { value: 0 } }, { side: THREE.DoubleSide })); this.col.visible = false; b.raiz.add(this.col);
    this.brillo = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-P / 2), suma('uniform float uK,uT; void main(){ vec2 p=vU*vec2(19.,10.); float c=0.; for(int i=0;i<3;i++){ float f=float(i); vec2 q=p+vec2(sin(uT*.7+f*2.+p.y),cos(uT*.6+f+p.x)); c+=.012/abs(sin(q.x*.9+f)*cos(q.y*1.1-f)+.06); } gl_FragColor=vec4(vec3(.1,.8,1.)*min(c,1.2)*uK,1.); }', { uK: { value: 0 }, uT: { value: 0 } })); this.brillo.position.set((Q.x0 + Q.x1) / 2, Q.agua + 0.03, (Q.z0 + Q.z1) / 2); this.brillo.renderOrder = 4; b.raiz.add(this.brillo);
  }
  paso(dt, al, x, z, vista) { // devuelve a qué altura va la lente
    this.t += dt; const lleno = al >= B.ALMAS_PILETA; this.l.forEach((m, k) => { const on = k < al, p = 0.75 + 0.25 * Math.sin(this.t * 3 + k * 0.8); m.userData.k = va(m.userData.k || 0, on ? 1 : 0, 6, dt); const q = m.userData.k * p; m.material.color.setRGB(0.04 + q * 0.6, 0.12 + q * 3, 0.14 + q * 3.6); });
    this.sube = lleno ? Math.min(1, this.sube + dt / 2.6) : 0; const k = suave(this.sube), K = vista ? 0 : k; this.col.visible = K > 0; this.col.position.set(x, PILETA.y, z); this.col.scale.set(1, 0.05 + 1.75 * k, 1); this.col.material.uniforms.uK.value = K; this.col.material.uniforms.uT.value = this.brillo.material.uniforms.uT.value = this.t; this.brillo.material.uniforms.uK.value = va(this.brillo.material.uniforms.uK.value, (al / B.ALMAS_PILETA) * (vista ? 0.1 : 0.5), 2, dt); this.brillo.visible = this.brillo.material.uniforms.uK.value > 0.01;
    return -0.95 + 1.25 * k;
  }
}

// ── El ojo de los espejos ──
const OJO = `uniform float uA,uT,uR,uF; uniform vec2 uM; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ vec2 p=(vU-.5)*vec2(2.2,2.6); float borde=pow(max(0.,1.-abs(p.x)),.62)*.62*uA; float dentro=smoothstep(.0,.05,borde-abs(p.y)); vec2 q=p-uM*.24; float l=length(q),a=atan(q.y,q.x);
 vec3 iris=mix(vec3(1.,.38,.02),vec3(1.,.85,.25),r(vec2(a*9.,l*5.-uT*.4)))*(.5+.8*r(vec2(a*22.,l*3.))); iris*=smoothstep(.47,.4,l); float pup=smoothstep(.03,.08,length(q*vec2(3.-uR*1.4,1.))-.2); vec3 c=mix(vec3(.10,.05,.02)+vec3(.35,.05,.0)*r(p*9.)*(1.-l),iris*.62,smoothstep(.47,.42,l))*pup; c+=vec3(1.)*smoothstep(.07,.03,length(q-vec2(-.13,.15)))*.9;
 float al=dentro; float hz=exp(-abs(borde-abs(p.y))*9.)*step(abs(p.x),1.)*uA; c=c*dentro+vec3(1.,.4,.05)*hz*.55+vec3(1.,.9,.7)*uF*(dentro+hz); gl_FragColor=vec4(c,max(al,hz*.6)*step(.01,uA)); }`;
export class Ojos {
  constructor(raiz) {
    this.t = 0; const geo = new THREE.PlaneGeometry(1.05, 0.8); this.l = B.ESPEJOS.map(e => { const g = new THREE.Group(); g.position.set(e.x, 1.55, e.z); g.rotation.y = e.giro * P / 2; const u = { uA: { value: 0 }, uT: { value: 0 }, uR: { value: 0 }, uF: { value: 0 }, uM: { value: new THREE.Vector2() } }, m = suma(OJO, u, { blending: THREE.NormalBlending }), caras = [1, -1].map(s => { const c = new THREE.Mesh(geo, m); c.position.z = s * 0.075; if (s < 0) c.rotation.y = P; c.renderOrder = 5; g.add(c); return c; }); g.visible = false; raiz.add(g); return { g, u, caras, a: 0, e }; });
  }
  acierto(i) { const o = this.l[i]; if (o) { o.u.uF.value = 1.6; o.cae = 0.25; } }
  /** Devuelve los blancos: por las dos caras del espejo que mira. */
  paso(dt, es, ojo) {
    this.t += dt; const bl = []; this.l.forEach((o, i) => { const on = es.f === 1 && es.i === i && !(o.cae > 0); o.cae = Math.max(0, (o.cae || 0) - dt); o.a = va(o.a, on ? 1 : 0, on ? 9 : 16, dt); o.g.visible = o.a > 0.02; if (!o.g.visible) return; const u = o.u; u.uA.value = o.a * (Math.sin(this.t * 1.7 + i) > 0.985 ? 0.2 : 1); u.uT.value = this.t; u.uF.value = Math.max(0, u.uF.value - dt * 5); u.uR.value = es.k / B.MIRADAS; const g = o.e.giro ? [ojo.z - o.e.z, ojo.x - o.e.x] : [ojo.x - o.e.x, ojo.z - o.e.z], s = Math.sign(g[1]) || 1; u.uM.value.set(lim((o.e.giro ? -g[0] : g[0]) * s / 4, -1, 1), lim((ojo.y - 1.55) / 2, -0.6, 0.6)); if (on && o.a > 0.35) bl.push({ id: 'e' + i, x: o.e.x, y: 1.55, z: o.e.z, r: 0.5, plano: o.e.giro }); }); return bl;
  }
}

// ── Las dos piezas de la Centella ──
export const partes = [
  o => { o.color('#2a2f36'); o.torno('laca', 0, 0.02, 0, [[0, 0], [0.09, 0], [0.105, 0.03], [0.105, 0.17], [0.08, 0.2], [0.05, 0.22], [0.045, 0.27], [0, 0.27]], 24); o.color('#c8ccd2'); o.aro('metal', 0, 0.06, 0, 0.106, 0.008, { lados: 26 }); o.aro('metal', 0, 0.16, 0, 0.106, 0.008, { lados: 26 }); o.color('#b8623a'); for (let k = 0; k < 5; k++) o.aro('metal', 0, 0.08 + k * 0.016, 0, 0.107, 0.006, { lados: 26 }); o.color('#1a1a1a'); o.cil('goma', 0, 0.27, 0, 0.032, 0.05, { lados: 14 }); o.color('#c8ccd2'); o.caja('metal', 0.12, 0.05, 0, 0.03, 0.2, 0.08, 0.006); o.color('#c8452e'); o.cano('goma', [[-0.08, 0.04, 0], [-0.2, 0.01, 0.06], [-0.24, 0.02, 0.16]], 0.008, { lados: 5 }); o.color(null); },
  o => { o.color('#c79a3a'); o.cil('metal', 0, 0, 0, 0.1, 0.17, { lados: 24 }); o.color('#cfeadf'); o.torno('vidrio2', 0, 0.02, 0, [[0.097, 0], [0.1, 0.25], [0.085, 0.3], [0.045, 0.33], [0.045, 0.37]], 24); o.color('#6a4a2a'); o.cil('madera', 0, 0.35, 0, 0.05, 0.04, { lados: 16 }); o.color('#e0b850'); o.cil('metal', 0, 0.37, 0, 0.01, 0.12, { lados: 8 }); o.esfera('metal', 0, 0.51, 0, 0.032, { lados: 14 }); o.color('#8ecbff'); o.cil('brillo', 0, 0.04, 0, 0.018, 0.27, { lados: 8 }); o.color(null); },
];
export const NOMBRE_PARTE = ['el dínamo de una bicicleta', 'una botella de Leyden'];
export class Partes {
  constructor(b, banco) { this.t = 0; this.b = b; this.l = partes.map(f => { const g = b.suelto(f); g.scale.setScalar(1.25); const h = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 6, 40).rotateX(P / 2), luz(0x5fb4ff, 1.1)); h.position.y = 0.02; g.add(h); return { g, h, y: 0 }; }); this.enBanco = partes.map((f, i) => { const g = b.suelto(f, banco, 0.42 - i * 0.02, 0.92, i ? 0.28 : -0.02, 0); g.position.x = i ? 0.5 : 0.3; g.visible = false; return g; }); }
  paso(dt, q, piso) { this.t += dt; this.l.forEach((p, i) => { const s = B.PARTES[i][q.ps[i]]; p.va = va(p.va ?? q.pz[i], q.pz[i], 7, dt); p.g.visible = p.va < 0.97; p.g.position.set(s.x, piso(s.x, s.z) + p.va * 1.2 + 0.02, s.z); p.g.rotation.y = p.va * 9 + i; p.g.scale.setScalar(1.25 * (1 - p.va)); p.h.scale.setScalar(1 + 0.18 * Math.sin(this.t * 4)); p.h.visible = !q.pz[i]; this.enBanco[i].visible = !!q.pz[i]; }); }
}

// ── Las tomas de tierra ── por ahí se escapa la corriente
export class Tomas {
  constructor(b) { this.t = 0; this.l = B.TOMAS.map(p => { const g = b.suelto(o => { o.color('#6a5238'); o.caja('f_tablon', 0, -0.4, 0, 0.18, 1.5, 0.18, 0.01); o.color('#4a5a66'); o.caja('pintura', 0, 0.35, 0.11, 0.42, 0.52, 0.14, 0.02); o.color('#e8c23a'); o.caja('laca', 0, 0.42, 0.185, 0.24, 0.24, 0.01, 0.004); o.color('#1a1a1a'); o.cano('goma', [[0.03, 0.63, 0.195], [-0.04, 0.54, 0.195], [0.03, 0.54, 0.195], [-0.03, 0.45, 0.195]], 0.01, { recto: true, lados: 5 }); o.color('#efe6d2'); for (let k = 0; k < 3; k++) o.cil('laca', 0, 1.1 + k * 0.06, 0, 0.1 - k * 0.012, 0.035, { lados: 16 }); o.color('#b8623a'); o.esfera('metal', 0, 1.36, 0, 0.075, { lados: 14 }); o.cano('metal', [[0.1, 0.4, 0.05], [0.4, 0.05, 0.1], [0.9, -0.03, 0.05]], 0.016, { lados: 5 }); o.color(null); }, undefined, p.x, p.y, p.z); g.rotation.y = Math.atan2(-41 - p.x, -15.5 - p.z);
      const bola = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), suma('uniform float uK,uT; void main(){ float e=1.-abs(dot(normalize(vN),vV)); float w=.6+.4*sin(vU.x*40.+uT*30.)*sin(vU.y*30.-uT*22.); gl_FragColor=vec4((vec3(.25,.55,1.)*pow(e,1.5)*w*3.+vec3(.8,.95,1.)*pow(1.-e,5.)*2.)*uK,1.); }', { uK: { value: 0 }, uT: { value: 0 } })); bola.position.y = 1.36; g.add(bola);
      const aro = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 56).rotateX(-P / 2), suma('uniform float uK; void main(){ gl_FragColor=vec4(vec3(1.,.25,.1)*uK,1.); }', { uK: { value: 0 } })); aro.position.y = 0.12; aro.scale.setScalar(B.SOBRECARGA.radio); g.add(aro); return { g, bola, aro, p }; }); }
  paso(dt, dc, fx, suena) {
    this.t += dt; const bl = []; this.l.forEach((o, i) => { const on = dc.i === i, k = on ? 1 - dc.t / B.SOBRECARGA.plazo : 0, u = o.bola.material.uniforms; o.k = va(o.k || 0, on ? 1 : 0, 9, dt); o.bola.visible = o.aro.visible = o.k > 0.02; if (!o.bola.visible) return; u.uK.value = o.k; u.uT.value = this.t; o.bola.scale.setScalar(o.k * (0.7 + k * 0.9 + 0.1 * Math.sin(this.t * 25))); o.aro.material.uniforms.uK.value = o.k * (k > 0.55 ? 0.5 + 0.5 * Math.sin(this.t * 22) : 0.35) * 1.4;
      if (!on) return; const y = o.p.y + 1.36; bl.push({ id: 'd' + i, x: o.p.x, y, z: o.p.z, r: 0.55 }); if (Math.random() < dt * 14) { const a = Math.random() * 6.28, r = 0.6 + Math.random() * 1.6; fx.rayo(new THREE.Vector3(o.p.x, y, o.p.z), new THREE.Vector3(o.p.x + Math.cos(a) * r, y + (Math.random() - 0.7) * 1.6, o.p.z + Math.sin(a) * r), 0x7cc4ff, false, 5); if (Math.random() < 0.25) suena('rayo', { x: o.p.x, y, z: o.p.z }, 0.35); } }); return bl;
  }
}

// ── Los rieles ── del mercado a la orilla
export function rieles(b) {
  return b.suelto(o => {
    const R = B.RUTA, lado = (s, i) => { const p = B.enRuta(i * B.PASO_RUTA); return [p.x + Math.cos(p.yaw) * s, 0.045, p.z - Math.sin(p.yaw) * s]; }; o.color('#5a4634'); for (let s = 0.3; s < B.LARGO; s += 0.62) { const p = B.enRuta(s); o.en(p.x, 0, p.z, p.yaw + Math.sin(s * 37) * 0.03); o.caja('f_tablon', 0, 0.002, 0, 1.24, 0.026, 0.17, 0.006); o.fuera(); }
    o.color('#8a6a58'); for (const s of [-0.42, 0.42]) { const l = []; for (let i = 0; i < R.length; i += 2) l.push(lado(s, i)); l.push(lado(s, R.length - 1)); for (let k = 0; k < l.length - 1; k += 40) o.cano('metal', l.slice(k, k + 41), 0.028, { recto: true, lados: 5, tramos: Math.min(40, l.length - 1 - k) }); }
    const f = B.enRuta(B.LARGO); o.en(f.x, 0, f.z, f.yaw); o.color('#8a2f22'); for (const s of [-0.45, 0.45]) o.caja('f_tablon', s, 0, 0.8, 0.2, 0.55, 0.2, 0.02); o.color('#e8dcc0'); o.caja('f_tablon', 0, 0.38, 0.8, 1.3, 0.16, 0.14, 0.02); o.fuera(); o.color(null);
  });
}

// ── El carrito ── de pescador, con su nido de redes y una lámpara
export class Carrito {
  constructor(b, cuerpos, Tropa, calidad, grupo) {
    this.t = 0; this.s = 0; this.v = 0; const S = (...a) => b.suelto(...a); this.g = new THREE.Group(); grupo.add(this.g); this.caja = new THREE.Group(); this.g.add(this.caja);
    S(o => {
      o.color('#7a5636'); for (let k = 0; k < 6; k++) { o.color(['#7a5636', '#6d4b2e', '#84603e'][k % 3]); o.caja('f_tablon', -0.55 + k * 0.22, 0.5, 0, 0.205, 0.06, 1.75, 0.012); } o.color('#3a4246'); for (const z of [-0.6, 0.6]) o.caja('metal', 0, 0.4, z, 1.0, 0.1, 0.12, 0.02); for (const x of [-0.42, 0.42]) o.caja('metal', x, 0.4, 0, 0.09, 0.1, 1.7, 0.02);
      for (const x of [-0.64, 0.64]) { o.color('#2f6f74'); o.caja('laca', x, 0.56, 0, 0.055, 0.2, 1.75, 0.02); o.color('#e8c23a'); o.caja('laca', x * 1.045, 0.63, 0, 0.012, 0.05, 1.7, 0.004); } for (const z of [-0.86, 0.86]) { o.color('#2f6f74'); o.caja('laca', 0, 0.56, z, 1.3, 0.2, 0.055, 0.02); o.color('#e8c23a'); o.caja('laca', 0, 0.63, z * 1.035, 1.24, 0.05, 0.012, 0.004); }
      o.color('#c79a3a'); for (const x of [-0.64, 0.64]) for (const z of [-0.86, 0.86]) { o.cil('metal', x, 0.52, z, 0.045, 0.34, { lados: 12 }); o.esfera('metal', x, 0.9, z, 0.065, { lados: 12 }); }
      // atrás, la barra para empujar; adelante, el arco con su lámpara
      o.color('#8d9298'); o.cano('metal', [[-0.5, 0.55, -0.88], [-0.52, 1.0, -1.2], [-0.5, 1.12, -1.3], [0.5, 1.12, -1.3], [0.52, 1.0, -1.2], [0.5, 0.55, -0.88]], 0.028, { recto: true, lados: 8 }); o.color('#c8452e'); o.cil('goma', 0, 1.12, -1.3, 0.042, 0.7, { eje: 'x', lados: 12 }); o.color('#8d9298'); o.cano('metal', [[0.6, 0.6, 0.84], [0.6, 1.7, 0.8], [0.45, 2.02, 0.72], [0.2, 2.1, 0.66], [0, 2.06, 0.62]], 0.026, { lados: 8 });
      // el nido: redes enrolladas, conchas y flotadores
      const A = i => { const s = Math.sin(i * 91.7) * 9137.1; return s - Math.floor(s); }; for (let k = 0; k < 34; k++) { const a = k * 2.399, r = 0.43 + A(k) * 0.12, y = 0.58 + A(k + 40) * 0.2; o.color(['#8a8460', '#6f7a58', '#a3966a', '#5a6a5c'][k % 4]); o.cano('soga', [[Math.cos(a) * r, y, Math.sin(a) * r * 1.15], [Math.cos(a + 0.5) * (r + 0.05), y + 0.07, Math.sin(a + 0.5) * r * 1.2], [Math.cos(a + 1.05) * r, y - 0.02, Math.sin(a + 1.05) * r * 1.15]], 0.026 + A(k + 9) * 0.018, { lados: 6 }); }
      ['#e07a2a', '#e8dcc0', '#c8452e', '#2f7f9a'].forEach((c, k) => { const a = [0.7, 2.5, 3.9, 5.4][k]; o.color(c); o.esfera('laca', Math.cos(a) * 0.54, 0.76, Math.sin(a) * 0.68, 0.1, { lados: 16 }); }); for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.2; o.en(Math.cos(a) * 0.5, 0.74, Math.sin(a) * 0.6, -a, 0.5); o.color(['#f3c9b0', '#f0e2c8', '#d99a8a'][k % 3]); o.esfera('laca', 0, 0, 0, 0.075, { ry: 0.03, lados: 12 }); o.fuera(); } o.color(null);
    }, this.caja);
    this.ru = [[-0.42, -0.6], [0.42, -0.6], [-0.42, 0.6], [0.42, 0.6]].map(([x, z]) => S(o => { o.color('#6a6f72'); o.aro('metal', 0, 0, 0, 0.215, 0.045, { eje: 'x', lados: 26 }); o.aro('metal', x > 0 ? -0.05 : 0.05, 0, 0, 0.245, 0.018, { eje: 'x', lados: 26 }); o.color('#c8452e'); for (let k = 0; k < 5; k++) { const a = k * P * 2 / 5; o.cano('laca', [[0, Math.cos(a) * 0.05, Math.sin(a) * 0.05], [0, Math.cos(a) * 0.2, Math.sin(a) * 0.2]], 0.022, { recto: true, lados: 6 }); } o.color('#c79a3a'); o.cil('metal', 0, 0, 0, 0.06, 0.13, { eje: 'x', lados: 14 }); o.color(null); }, this.g, x, 0.29, z));
    this.lamp = S(o => { o.color('#c79a3a'); o.cano('metal', [[0, 0, 0], [0, -0.12, 0]], 0.008, { recto: true, lados: 5 }); o.torno('metal', 0, -0.46, 0, [[0.09, 0], [0.09, 0.03], [0.05, 0.05]], 16); o.torno('metal', 0, -0.2, 0, [[0.095, 0], [0.05, 0.07], [0, 0.09]], 16); for (let k = 0; k < 4; k++) { const a = k * P / 2; o.cano('metal', [[Math.cos(a) * 0.08, -0.44, Math.sin(a) * 0.08], [Math.cos(a) * 0.08, -0.2, Math.sin(a) * 0.08]], 0.007, { recto: true, lados: 4 }); } o.color(null); }, this.caja, 0, 2.05, 0.62); this.vela = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), luz(0xffc870, 4)); this.vela.position.y = -0.33; this.lamp.add(this.vela);
    // La lona que lo tapa hasta que la Reina llama.
    const lg = new THREE.SphereGeometry(1, 40, 22, 0, P * 2, 0, P * 0.5), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), b2 = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), k = (1 - y) ** 2, pl = 1 + (Math.sin(a * 9 + 1) * 0.06 + Math.sin(a * 17) * 0.035 + Math.sin(a * 5) * 0.03) * k + Math.sin(y * 9 + a * 3) * 0.012; p.setXYZ(i, x * 0.92 / (1 + (b2 - 1) * 0.55 * k) * pl, 0.3 + y * 1.18 + Math.sin(a * 9 + 1) * 0.035 * k, z * 1.18 / (1 + (b2 - 1) * 0.5 * k) * pl); } lg.computeVertexNormals(); this.lona = new THREE.Mesh(lg, b.m.mat.pide('f_tela').clone()); this.lona.material.side = THREE.DoubleSide; this.lona.material.color.set(0x5a6a5e); const col = new Float32Array(p.count * 3).fill(1); lg.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.lona.castShadow = true; this.g.add(this.lona); S(o => { o.color('#6e5a3a'); for (const [y, rx, rz] of [[0.72, 0.9, 1.13], [0.67, 0.91, 1.15]]) { const l = []; for (let k = 0; k <= 40; k++) { const a = k / 40 * P * 2, q = 1 + Math.sin(a * 9 + 1) * 0.02; l.push([Math.cos(a) * rx * q, y + Math.sin(a * 2) * 0.03, Math.sin(a) * rz * q]); } o.cano('soga', l, 0.022, { lados: 6, tramos: 80 }); } o.color(null); }, this.lona); this.dest = 0;
    // El círculo donde hay que pararse.
    this.aro = new THREE.Mesh(new THREE.RingGeometry(B.CARRITO.cerca - 0.14, B.CARRITO.cerca, 72, 1).rotateX(-P / 2), suma('uniform vec3 uC; uniform float uT; void main(){ gl_FragColor=vec4(uC,1.); }', { uC: { value: new THREE.Color() }, uT: { value: 0 } })); this.aro.position.y = 0.07; grupo.add(this.aro);
    this.huevo = new Tropa(cuerpos.huevito, 1, 0xffb030, calidad, grupo); this.n = this.huevo.m.num; this.H = { x: 0, y: 0, z: 0, yaw: 0 }; this.miedo = 0; this.gol = 0; this.abre = 0; this.esc = 1; this.lib = null;
  }
  golpea() { this.gol = 1; }
  destapa() { this.dest = Math.max(this.dest, 1e-3); }
  /** c: E.mq.cz; f: parte de la misión. `lib`: si el final se llevó el huevo a otra parte {x,y,z,yaw,esc,abre,...}. */
  paso(dt, c, f, fx) {
    this.t += dt; const T = this.t, antes = this.s; this.s = Math.abs(c.s - this.s) > 6 ? c.s : va(this.s, c.s, 9, dt); const ds = this.s - antes, p = B.enRuta(this.s), vel = dt ? ds / dt : 0; this.v = va(this.v, vel, 6, dt); this.x = p.x; this.z = p.z; this.yaw = p.yaw; this.g.position.set(p.x, 0.02, p.z); this.g.rotation.y = p.yaw; this.ru.forEach(r => { r.rotation.x += ds / 0.24; });
    const mu = Math.min(1, Math.abs(this.v)); this.gol = Math.max(0, this.gol - dt * 3); this.toc = Math.max(0, (this.toc || 0) - dt / 1.05); const golpe = this.toc > 0 ? Math.max(0, Math.sin((1 - this.toc) * 1.05 / 0.34 * P * 2)) * (this.toc > 0.03 ? 1 : 0) : 0; this.caja.rotation.z = Math.sin(this.s * 5) * 0.014 * mu + Math.sin(T * 31) * 0.05 * this.gol; this.caja.rotation.x = -this.v * 0.012 + Math.sin(this.s * 9.1) * 0.008 * mu; this.lamp.rotation.x = Math.sin(T * 2.1) * 0.07 + this.v * 0.18 + Math.sin(this.s * 4) * 0.1 * mu; this.lamp.rotation.z = Math.sin(T * 1.7) * 0.06; this.vela.material.color.setRGB(4.4, 2.7, 1).multiplyScalar(0.85 + 0.15 * Math.sin(T * 13) * Math.sin(T * 7.3));
    if (f >= 2 && !this.dest) this.dest = 1; if (this.dest && this.dest < 1) this.dest = Math.min(1, this.dest + dt / 1.5); const d = this.dest; this.lona.visible = d < 1; if (d < 1) { const r = !d ? 1 + 0.012 * Math.sin(T * 1.9) : 1; this.lona.scale.set(1 + d * 0.5, (1 - d * 0.55) * r, 1 + d * 0.5); this.lona.position.set(-d * 2.6, Math.sin(d * 2.2) * 2.6, d * 1.1); this.lona.rotation.z = d * 1.9; }
    const u = this.aro.material.uniforms.uC.value, viva = f === 2; this.aro.visible = viva; if (viva) { this.aro.position.set(p.x, 0.07, p.z); const q = 0.45 + 0.2 * Math.sin(T * 4); c.n === -1 ? u.setRGB(1.1 * (0.6 + 0.4 * Math.sin(T * 14)), 0.12, 0.05) : c.n === -2 ? u.setRGB(0.8, 0.35, 0.05).multiplyScalar(q * 1.6) : c.n > 0 ? u.setRGB(0.15, 0.9, 0.55).multiplyScalar(0.8) : u.setRGB(0.5, 0.5, 0.55).multiplyScalar(q); }
    // el huevo
    const h = this.huevo, S = h.S, n = this.n, L = this.lib; h.empieza(); if (!L && (d <= 0.05 && f < 2)) { h.termina(); return; } const dan = 1 - c.h / 100; this.miedo = va(this.miedo, Math.max(this.gol, c.n === -1 ? 0.8 : dan > 0.6 ? 0.5 : 0), 5, dt); const m = this.miedo, ab = L?.abre ?? 0, i0 = h.fila() * h.ancho * 4, D = h.D;
    S.raiz(0, 0, 0, Math.sin(T * 1.4) * 0.05 + Math.sin(T * 27) * 0.05 * m, 0, Math.cos(T * 1.1) * 0.06 + Math.sin(T * 33) * 0.07 * m + this.caja.rotation.z + golpe * 0.07, L?.esc ?? 1); if (L?.pose) L.pose(S, n, T); else for (let i = 1; i < h.nh; i++) S.gira(i, i === n.tapa ? -ab * 1.5 : 0, 0, 0, i === n.cria ? 0.001 : 1);
    const H = this.H; if (L) Object.assign(H, { x: L.x, y: L.y, z: L.z, yaw: L.yaw }); else { H.x = p.x; H.y = 0.62 + Math.abs(Math.sin(this.s * 9.1)) * 0.02 * mu; H.z = p.z; H.yaw = p.yaw + Math.sin(T * 0.5) * 0.25; } S.escribe(D, i0, H.x, H.y, H.z, H.yaw); const o = i0 + h.nh * 12; D.fill(0, o, o + 28); D[o] = L ? 0 : dan * 0.95; D[o + 1] = 1.1 + 0.5 * Math.sin(T * (2 + m * 9)) + m + (L?.brillo || 0); D[o + 4] = D[o + 5] = D[o + 6] = 0.5; D[o + 24] = 0.35; D[o + 25] = this.gol * 6 + (L?.flash || 0);
    // grietas de verdad: por cada tercio perdido, un hoyo por donde se ve la yema
    if (!L) [[0.21, 0.55, 0.2], [-0.24, 0.42, 0.13], [0.03, 0.72, 0.2]].forEach((q, k) => { if (dan > 0.25 + k * 0.25) D.set([...q, 0.05 + 0.05 * (dan - 0.25 - k * 0.25)], o + 8 + k * 4); });
    h.muestra(0, false); h.termina(); if (fx && m > 0.4 && Math.random() < dt * 9) fx.chispa({ x: H.x + (Math.random() - 0.5) * 0.5, y: H.y + 0.5, z: H.z + (Math.random() - 0.5) * 0.5 }, 0.6);
  }
}

// ── Los focos de las cabinas ──
export class Focos {
  constructor(b) {
    this.t = 0; this.l = B.FOCOS.map((F, i) => {
      const g = b.suelto(o => { o.color('#4a5a66'); o.torno('metal', 0, 0, 0, [[0.42, 0], [0.42, 0.05], [0.12, 0.12], [0.07, 0.2], [0.07, 1.0], [0.1, 1.04], [0, 1.04]], 22); o.color('#c8452e'); o.aro('laca', 0, 0.8, 0, 0.085, 0.02, { lados: 16 }); o.color('#1a1a1a'); o.cano('goma', [[0.1, 0.1, 0], [0.5, 0.03, 0.3], [0.9, 0.02, 0.1]], 0.025, { lados: 6 }); o.color(null); }, undefined, F.x, 0, F.z);
      const y = b.suelto(o => { o.color('#4a5a66'); for (const s of [-0.36, 0.36]) o.caja('metal', s, 0, 0, 0.05, 0.5, 0.12, 0.012); o.caja('metal', 0, -0.02, 0, 0.76, 0.06, 0.14, 0.012); o.color(null); }, g, 0, 1.06, 0);
      const c = b.suelto(o => { o.color('#2f3a42'); o.cil('laca', 0, 0, -0.02, 0.31, 0.5, { eje: 'z', lados: 28 }); o.color('#c79a3a'); o.aro('metal', 0, 0, 0.24, 0.31, 0.03, { eje: 'z', lados: 30 }); o.color('#2f3a42'); o.esfera('laca', 0, 0, -0.26, 0.3, { rz: 0.16, lados: 20 }); o.color('#8d9298'); for (let k = 0; k < 5; k++) o.caja('metal', -0.2 + k * 0.1, -0.31, 0.26, 0.014, 0.62, 0.02, 0.003); o.color('#c8452e'); o.cano('laca', [[-0.14, 0.05, -0.4], [-0.14, 0.05, -0.56], [0.14, 0.05, -0.56], [0.14, 0.05, -0.4]], 0.02, { recto: true, lados: 6 }); o.color(null); }, y, 0, 0.34, 0);
      const lam = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), luz(0x1a1a14)); lam.position.z = 0.235; c.add(lam);
      const haz = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.06, 1, 40, 1, true).translate(0, 0.5, 0).rotateX(P / 2), suma('uniform float uK,uT; void main(){ float e=pow(abs(dot(normalize(vN),vV)),1.6); float w=.8+.2*sin(vU.y*26.-uT*2.)*sin(vU.x*19.+uT); gl_FragColor=vec4(vec3(1.,.92,.66)*e*w*(1.-vU.y*.72)*uK,1.); }', { uK: { value: 0 }, uT: { value: 0 } }, { side: THREE.DoubleSide })); haz.frustumCulled = false; haz.renderOrder = 7; haz.position.z = 0.24; c.add(haz); return { g, y, c, lam, haz, k: 0, i, F, a: 0, b: -0.2 };
    });
  }
  paso(dt, fo, ojo, fx) {
    this.t += dt; for (const f of this.l) {
      const v = fo[f.i], on = v > 0, sirve = on && ojo; f.k = va(f.k, on ? 1 : 0, on ? 7 : 4, dt); let a = Math.PI + Math.sin(this.t * 0.4 + f.i * 2) * 0.35, b = -0.12, l = 26; if (sirve) { const dx = ojo.x - f.F.x, dz = ojo.z - f.F.z; a = Math.atan2(dx, dz); b = -Math.atan2(ojo.y - 1.4, Math.hypot(dx, dz)); l = Math.hypot(dx, dz, ojo.y - 1.4); } const g = Math.atan2(Math.sin(a - f.a), Math.cos(a - f.a)); f.a += g * (1 - Math.exp(-dt * 4)); f.b = va(f.b, b, 4, dt); f.y.rotation.y = f.a; f.c.rotation.x = f.b;
      const ti = on && v < 2 && Math.sin(this.t * 31) > 0.2 ? 0.4 : 1; f.lam.material.color.setRGB(0.1 + f.k * 9 * ti, 0.1 + f.k * 8 * ti, 0.08 + f.k * 5.4 * ti); f.haz.visible = f.k > 0.02; f.haz.scale.set(l * 0.13, l * 0.13, l * 1.02); f.haz.material.uniforms.uK.value = f.k * 0.55 * ti; f.haz.material.uniforms.uT.value = this.t;
      if (v < 0 && fx && Math.random() < dt * 5) fx.humo.pon({ x: f.F.x + (Math.random() - 0.5) * 0.4, y: 1.7, z: f.F.z + (Math.random() - 0.5) * 0.4 }, 0, 0.9, 0, 1.4, 0.15, 0.6, 0x9aa6aa, 0.35, 1);
    }
  }
}

// ── La ola ── baja y larga: se salta
export class Ola {
  constructor(grupo) {
    const w = 42, n = 84, m = 22, g = new THREE.PlaneGeometry(w, 1, n, m), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = i / (n + 1) | 0; p.setZ(i, v / m); p.setY(i, 0); } this.u = { uT: { value: 0 }, uK: { value: 0 } };
    this.m = new THREE.Mesh(g, sinAlfa(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `uniform float uT,uK; varying float vV,vX,vH; varying vec3 vN; void main(){ float v=position.z,x=position.x; float r=sin(x*.7+uT*2.)*.12+sin(x*1.9-uT*3.1)*.06; float h=sin(pow(v,.62)*3.1416); float al=(.62+r)*uK*h; float z=mix(-2.6,.9,v)+sin(v*3.1416)*.55*h+r*.8; vV=v; vX=x; vH=h; vec3 q=vec3(x,.03+al,z); vN=normalize(vec3(-cos(x*.7+uT*2.)*.2,.8,(v-.45)*2.)); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
      fragmentShader: 'uniform float uT,uK; varying float vV,vX,vH; varying vec3 vN; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ float n=r(vec2(vX*2.4,vV*7.-uT*5.))*.6+r(vec2(vX*6.,vV*17.-uT*9.))*.4; float e=smoothstep(.5,.95,vH*.55+n*.62)+smoothstep(.86,1.,vV); vec3 c=mix(vec3(.02,.12,.15),vec3(.05,.34,.36),vH)+pow(max(0.,dot(normalize(vN),normalize(vec3(.3,.7,.6)))),18.)*.5; c=mix(c,vec3(.72,.86,.86),clamp(e,0.,1.)); float a=smoothstep(0.,.28,vV)*(.72+.28*e)*uK; gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })));
    this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 5; grupo.add(this.m); this.z = null; this.k = 0;
  }
  paso(dt, z, fx) {
    this.u.uT.value += dt; if (z != null) { this.z = this.z == null || Math.abs(z - this.z) > 4 ? z : this.z + B.OLA.vel * dt + (z - this.z) * (1 - Math.exp(-6 * dt)) * 0.5; this.k = Math.min(1, this.k + dt * 5); } else this.k = Math.max(0, this.k - dt * 2.2); if (this.k <= 0) this.z = null; this.m.visible = this.k > 0 && this.z != null; if (!this.m.visible) return; this.u.uK.value = this.k; this.m.position.set(1, 0, this.z);
    if (fx) for (let i = 0; i < 3; i++) if (Math.random() < dt * 40) fx.humo.pon({ x: -19 + Math.random() * 40, y: 0.5, z: this.z + 0.6 }, (Math.random() - 0.5) * 1.5, 1.5 + Math.random() * 2, 2.5, 0.6, 0.12, 0.35, 0xe6f4f4, 0.6 * this.k, 1, 8);
  }
}

// ── La tinta que escupe ──
export class Tinta {
  constructor(grupo) { this.t = 0; const g = new THREE.IcosahedronGeometry(0.4, 3), mat = new THREE.MeshStandardMaterial({ color: 0x0c0714, roughness: 0.12, envMapIntensity: 2.5 }); this.l = Array.from({ length: 9 }, () => { const b = new THREE.Mesh(g, mat), a = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-P / 2), suma('uniform float uK; void main(){ float l=length(vU-.5)*2.; float a=smoothstep(.9,.97,l)*smoothstep(1.,.985,l)*1.6+smoothstep(uK-.06,uK,l)*step(l,uK)*.9+.16; gl_FragColor=vec4(vec3(.62,.22,1.)*a,1.); }', { uK: { value: 0 } })); a.scale.setScalar(B.TINTA.r); a.position.y = 0.08; b.visible = a.visible = false; grupo.add(b, a); return { b, a }; }); this.de = new THREE.Vector3(); }
  paso(dt, ti, boca, fx) { this.t += dt; this.l.forEach((o, i) => { const q = ti[i]; o.b.visible = o.a.visible = !!q; if (!q) return; const v = B.TINTA.vuela, k = lim(1 - q[2] / v); o.a.position.x = q[0]; o.a.position.z = q[1]; o.a.material.uniforms.uK.value = 1 - k; if (q[2] > v || !boca) { o.b.visible = false; return; } o.b.position.set(boca.x + (q[0] - boca.x) * k, boca.y + (0.3 - boca.y) * k + Math.sin(k * P) * 5, boca.z + (q[1] - boca.z) * k); o.b.rotation.set(this.t * 7 + i, this.t * 5, 0); o.b.scale.set(1, 1 + 0.25 * Math.sin(this.t * 20 + i), 1); if (fx && Math.random() < dt * 25) fx.humo.pon(o.b.position, 0, 0, 0, 0.5, 0.3, 0.1, 0x1a0c2a, 0.8, 2, 4); }); }
}

// ── La cabina de los altavoces ── Solo se ve en el final: es donde estuvo todo
// el tiempo el que decía hablarles. Vive bajo el mapa, a oscuras.
export class Cabina {
  constructor(b, grupo) {
    const g = this.g = new THREE.Group(), T = this.o = { x: 60, y: -40, z: 120 }; g.position.set(T.x, T.y, T.z); g.visible = false; grupo.add(g); this.t = 0;
    b.suelto(o => {
      o.color('#2c3a38'); o.caja('f_tablon', 0, 0, -1.5, 4.4, 3, 0.1, 0.01); o.caja('f_tablon', -2.1, 0, 0, 0.1, 3, 3.2, 0.01); o.caja('f_tablon', 2.1, 0, 0, 0.1, 3, 3.2, 0.01); o.caja('f_tablon', 0, 0, 1.6, 4.4, 3, 0.1, 0.01); o.color('#1a2422'); o.caja('f_tablon', 0, -0.06, 0, 4.4, 0.06, 3.4, 0.01); o.caja('f_tablon', 0, 2.7, 0, 4.4, 0.06, 3.4, 0.01);
      // la mesa con los aparatos
      o.color('#5a4028'); o.caja('f_tablon', 0, 0.72, -0.95, 2.6, 0.07, 0.9, 0.012); for (const x of [-1.2, 1.2]) o.caja('f_tablon', x, 0, -0.95, 0.09, 0.72, 0.7, 0.01); o.color('#3c4a44'); o.caja('pintura', -0.85, 0.79, -1.15, 0.72, 0.5, 0.4, 0.03); o.caja('pintura', 0.9, 0.79, -1.15, 0.6, 0.38, 0.4, 0.03);
      o.color('#c79a3a'); for (let k = 0; k < 4; k++) o.cil('metal', -1.08 + k * 0.16, 0.9, -0.94, 0.035, 0.03, { eje: 'z', lados: 12 }); for (let k = 0; k < 3; k++) o.cil('metal', 0.72 + k * 0.17, 0.92, -0.94, 0.03, 0.03, { eje: 'z', lados: 12 });
      // el micrófono
      o.color('#1c1c20'); o.torno('metal', 0.14, 0.79, -0.72, [[0.12, 0], [0.11, 0.03], [0.02, 0.05], [0.016, 0.3]], 16); o.color('#9aa0a4'); o.esfera('metal', 0.14, 1.16, -0.7, 0.075, { ry: 0.1, lados: 16 }); o.color('#1c1c20'); o.aro('metal', 0.14, 1.15, -0.7, 0.078, 0.012, { lados: 20 });
      // la silla
      o.color('#4a3522'); o.caja('f_tablon', 0, 0.42, 0.05, 0.62, 0.06, 0.58, 0.012); for (const x of [-0.27, 0.27]) for (const z of [-0.2, 0.3]) o.caja('f_tablon', x, 0, z, 0.05, 0.42, 0.05, 0.006); for (const x of [-0.27, 0.27]) o.caja('f_tablon', x, 0.45, 0.33, 0.05, 0.7, 0.05, 0.006);
      // él: media cáscara vieja con su impermeable, vacía por dentro
      o.color('#a89c86'); o.torno('laca', 0, 0.48, 0.02, [[0.02, 0], [0.16, 0.03], [0.27, 0.12], [0.33, 0.26], [0.335, 0.36], [0.32, 0.36], [0.30, 0.26]], 30);
      o.color('#b8932e'); o.torno('goma', 0, 0.46, 0.02, [[0.30, 0], [0.37, 0.05], [0.365, 0.16], [0.345, 0.2]], 26); o.cano('goma', [[-0.32, 0.72, 0], [-0.42, 0.78, -0.3], [-0.12, 0.83, -0.66]], 0.055, { lados: 10 }); o.cano('goma', [[0.32, 0.72, 0], [0.44, 0.80, -0.3], [0.2, 0.84, -0.6]], 0.055, { lados: 10 });
      // percebes y algas que le crecieron en treinta años
      for (let k = 0; k < 26; k++) { const a = k * 2.4, y = 0.52 + (k * 0.37 % 1) * 0.34, r = 0.335; o.color(['#8f8a78', '#c4bca4', '#6f6a5c'][k % 3]); o.torno('f_yeso', Math.cos(a) * r, y, 0.02 + Math.sin(a) * r, [[0.035, 0], [0.022, 0.035], [0.012, 0.03]], 7); } o.color('#2c4a26'); for (let k = 0; k < 14; k++) { const x = -1.9 + k * 0.29; o.cano('soga', [[x, 2.68, -0.4 - (k % 3) * 0.3], [x + 0.04, 2.3, -0.42 - (k % 3) * 0.3], [x - 0.03, 1.95 + (k % 4) * 0.12, -0.4 - (k % 3) * 0.3]], 0.018, { lados: 5 }); } o.color(null);
    }, g);
    const nada = new THREE.Mesh(new THREE.SphereGeometry(0.305, 24, 16), new THREE.MeshBasicMaterial({ color: 0x010101, fog: false })); nada.position.set(0, 0.88, 0.02); nada.scale.y = 0.85; g.add(nada); // adentro no hay nadie
    // la otra mitad, con la gorra puesta, cae hacia el micrófono
    this.cabeza = b.suelto(o => { o.color('#b0a48e'); o.torno('laca', 0, 0, 0, [[0.30, 0], [0.31, 0.02], [0.29, 0.14], [0.21, 0.27], [0.1, 0.34], [0, 0.355]], 30); o.color('#1c2834'); o.torno('goma', 0, 0.17, 0, [[0.285, 0], [0.30, 0.03], [0.29, 0.12], [0.18, 0.22], [0, 0.24]], 26); o.caja('goma', 0, 0.165, -0.32, 0.34, 0.025, 0.16, 0.01); o.color('#c79a3a'); o.esfera('metal', 0, 0.25, -0.285, 0.035, { lados: 12 }); o.color(null); }, g, 0, 1.0, 0.05); this.cabeza.rotation.set(0.24, 0.1, 0.13);
    this.aire = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshBasicMaterial({ map: lienzo(248, 80, (c, w, h) => { c.fillStyle = '#2a0606'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff5a3a'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#ffb090'; c.font = 'bold 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AL AIRE', w / 2, h / 2 + 3); }) })); this.aire.position.set(0.14, 1.86, -1.43); g.add(this.aire);
    this.dial = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.13), luz(0xffb050, 1.6)); this.dial.position.set(-0.85, 1.17, -0.945); g.add(this.dial);
  }
  paso(dt, ve, fx) {
    this.g.visible = ve; if (!ve) return; this.t += dt; const T = this.t, o = this.o, k = Math.sin(T * 31) * Math.sin(T * 7.3) > -0.55 ? 1 : 0.25; this.aire.material.color.setScalar(2.6 * k); this.dial.material.color.setRGB(1.7, 1.0, 0.4).multiplyScalar(0.8 + 0.2 * Math.sin(T * 9)); this.cabeza.rotation.x = 0.24 + Math.sin(T * 0.9) * 0.012;
    if (fx && (this.l = (this.l || 0) - dt) <= 0) { this.l = 0.06; fx.luz(new THREE.Vector3(o.x + 0.14, o.y + 1.75, o.z - 1.0), 0xff4a28, 9 * k, 0.12, 5); fx.luz(new THREE.Vector3(o.x - 0.7, o.y + 1.45, o.z - 0.75), 0xffb060, 3, 0.12, 4); }
    if (fx && Math.random() < dt * 9) fx.humo.pon({ x: o.x - 1.8 + Math.random() * 3.6, y: o.y + 2.6, z: o.z - 1.2 + Math.random() * 1.6 }, 0, -2.2, 0, 0.9, 0.03, 0.03, 0xbfe0e8, 0.7, 1, 6);
  }
}
