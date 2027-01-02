/* Mundos Partidos: El Crupier y El Payaso. Malla propia, dibujo de animé
   (dos tonos, contorno) y huesos planos: cada hueso recibe su matriz final
   directa, sin jerarquía, así un brazo se puede estirar sin deformar la mano. */
import * as THREE from "three";
import { poseDe, IX, N } from "./poses.js";
import { texturaCartas, texturaRuido, carta } from "./dibujos.js";
import { H, h, MED, CADENAS, reposo, mallaCrupier, mallaPayaso } from "./cuerpos.js";
import { caras, mallaCara, NCARAS } from "./caras.js";
const rad = Math.PI / 180;

/* ---------- sombreadores ---------- */
const COMUN = {
  uLuz: { value: new THREE.Vector3(-.35, .7, .62).normalize() }, uSombra: { value: new THREE.Color("#6a3fa8") }, uLuzC: { value: new THREE.Color("#fff3e0") },
  /* un fogonazo cercano que pinta a los dos: lugar y fuerza, color */
  uPunto: { value: new THREE.Vector4(0, 1, 1, 0) }, uPuntoC: { value: new THREE.Color("#ffd23a") }
};
export const LUCES = COMUN;
const PARES = `#include <common>
#include <skinning_pars_vertex>
`;
const PIEL = `vec3 transformed=position; vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
`;
function materiales(id, tex) {
  const u = Object.assign({}, COMUN, {
    uForma: { value: 0 }, uEner: { value: 0 }, uDest: { value: 0 }, uAura: { value: new THREE.Color("#ffd23a") }, uAura2: { value: new THREE.Color("#0c9a55") }, uFilo: { value: 0 }, uCara: { value: 1 }, uMapa: { value: tex }, uRuido: { value: texturaRuido() }, uGrosor: { value: .0042 }, uAspecto: { value: 1.6 },
    uModo: { value: id === "payaso" ? 1 : 0 }, uVer: { value: 1 }, uMasc: { value: new THREE.Vector3(id === "crupier" ? 1 : 0, 0, 0) }, uTinta: { value: new THREE.Color("#2a0a1e") }, uGolpe: { value: 0 }
  });
  /* de qué está hecho: 0 detalle, 1 tela, 2 pelo */
  const forma = `
    vec3 forma(vec3 c, float de){ if(de<.5) return c; float l=dot(c,vec3(.3,.6,.1));
      if(de>1.5) return uModo<.5 ? mix(c,vec3(1.,.72,.08),uForma) : mix(c,vec3(.1,.05,.14),uForma);
      if(uModo<.5) return mix(c, mix(vec3(.93,.84,.62),vec3(1.,.985,.9),smoothstep(.0,.12,l)), uForma);
      vec3 d = l>.55 ? vec3(.055,.03,.11) : c*1.15+vec3(.05,0.,.02); return mix(c,d,uForma); }`;
  const cuerpo = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: true,
    vertexShader: `${PARES}
      attribute vec3 aA; attribute vec3 aB; attribute vec3 aR; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW; varying float vJ;
      void main(){ vA=aA; vB=aB; vR=aR; vP=position; vJ=4.*skinWeight.x*skinWeight.y; ${PIEL}
        vec4 w=vec4(transformed,1.); vW=w.xyz; vN=objectNormal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D uRuido; uniform vec3 uLuz,uSombra,uLuzC,uAura,uPuntoC; uniform vec4 uPunto; uniform float uForma,uEner,uDest,uModo,uVer,uFilo; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW; varying float vJ; ${forma}
      void main(){ if(uVer<.5) discard; vec3 n=normalize(vN), v=normalize(vV); if(!gl_FrontFacing) n=-n; float de=vR.y, tela=step(.5,de)*step(de,1.5), pelo=step(1.5,de);
        float f=abs(fract(vR.x)-.5), w=fwidth(vR.x)*.75+1e-4; float s=smoothstep(.25-w,.25+w,f); vec3 b=mix(forma(vA,de),forma(vB,de),de>.5?s:0.);
        /* arrugas: el ruido corre la luz, así la sombra cae en picos como en un dibujo; más donde la tela se dobla */
        vec2 q=vec2(vP.x+vP.z*.8,vP.y*.55+vP.x*.35); float h=texture2D(uRuido,q*1.15).r-.5, h2=texture2D(uRuido,q*2.7+.3).r-.5, arr=(h*.95+h2*.45)*tela*(.45+1.1*vJ)+pelo*(texture2D(uRuido,vec2(vP.x*2.6+vP.z*.3,vP.y*.5)).r-.5)*.9;
        float l0=dot(n,uLuz), d=l0+arr, w2=fwidth(d)*.8+.006; float t=smoothstep(.1-w2,.1+w2,d), t0=smoothstep(-.42-w2,-.42+w2,d), t2=smoothstep(.66-w2,.66+w2,d);
        vec3 som=b*b*.55+b*uSombra*.95, osc=som*vec3(.62,.5,.72); vec3 c=mix(mix(osc,som,t0),b*uLuzC,t); c+=b*t2*.16;
        /* trazo de tinta en los pliegues */
        float tr=1.-smoothstep(.0,.03,abs(h+h2*.4-.17)); c=mix(c,som*.42,tr*tela*smoothstep(.25,.8,vJ)*.75);
        vec3 hv=normalize(uLuz+v); float e=pow(max(dot(n,hv),0.),48.); c+=vR.z*smoothstep(.42,.5,e)*vec3(.85); c+=pelo*smoothstep(.35,.42,pow(max(dot(n,hv),0.),9.)+arr*.5)*(b*.9+.12)*(1.-uForma*.75);
        float fr=1.-max(dot(n,v),0.), r=pow(fr,2.6); vec3 lado=vec3(.45,.2,.75)*smoothstep(.3,.42,r+arr*.12)*step(0.,-n.x*.4+n.y*.3+.35); c+=mix(lado*.75, uAura*smoothstep(.2,.34,r+arr*.1)*1.35, uFilo);
        /* el fogonazo cercano, en una banda plana */
        vec3 pd=uPunto.xyz-vW; float pl=length(pd), pk=smoothstep(.12,.2,dot(n,pd/max(pl,.01))+arr*.5)*uPunto.w/(1.+pl*pl*.16); c+=(b*.75+.12)*uPuntoC*pk;
        float l=dot(c,vec3(.33)); c=mix(c, uAura*.55+vec3(1.15,1.1,1.)*(.45+l*.9), uEner); c=mix(c,vec3(2.2),uDest);
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
 }`
  });
  const tinta = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: true, side: THREE.BackSide,
    vertexShader: `${PARES}
      uniform float uGrosor,uAspecto,uFilo; 
      void main(){ ${PIEL} vec4 p=projectionMatrix*viewMatrix*vec4(transformed,1.); vec2 n=(projectionMatrix*viewMatrix*vec4(objectNormal,0.)).xy; n/=max(length(n),1e-4); float g=uGrosor*(.72+.62*fract(sin(dot(floor(position*9.),vec3(12.9,78.2,37.7)))*437.5)*.6+.2)*(1.+uFilo*.45)*clamp(p.w,.0,9.); g=max(g,.0016*p.w); p.xy+=n*vec2(g/uAspecto,g); gl_Position=p; }`,
    fragmentShader: `uniform vec3 uTinta,uAura; uniform float uFilo,uVer,uEner; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(mix(uTinta,uAura*1.7+.25,clamp(uFilo*.92+uEner,0.,1.)),1.);
#include <colorspace_fragment>
 }`
  });
  const cara = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `${PARES}
      uniform float uCara; varying vec2 vU; varying vec3 vN; void main(){ vU=vec2((uv.x*.98+.01+uCara)/${NCARAS}.,1.-uv.y); ${PIEL} vN=objectNormal; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,
    fragmentShader: `uniform sampler2D uMapa; uniform vec3 uLuz,uSombra,uAura; uniform float uEner,uDest,uVer; varying vec2 vU; varying vec3 vN; void main(){ if(uVer<.5) discard; vec4 t=texture2D(uMapa,vU); if(t.a<.02) discard; t.rgb/=max(t.a,.01); float d=smoothstep(.02,.075,dot(normalize(vN),uLuz)); vec3 c=t.rgb*mix(uSombra*.9+.25,vec3(1.),d); c=mix(c,uAura*.4+c*.5,uEner*.6); c=mix(c,vec3(2.2),uDest); gl_FragColor=vec4(c,t.a*(1.-uDest));
#include <colorspace_fragment>
 }`
  });
  const masc = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false,
    vertexShader: `${PARES}
      void main(){ ${PIEL} gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,
    fragmentShader: `uniform vec3 uMasc; uniform float uVer; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(uMasc,1.); }`
  });
  return { u, cuerpo, tinta, cara, masc };
}

/* ---------- el personaje en escena ---------- */
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1), esc = new THREE.Vector3();
const v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v4b = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q_ = (p, i) => p.rotH[i], dtC = d => Math.min(.05, d || .016);
const giro = (q, rx, ry, rz) => { q.setFromAxisAngle(X, rx * rad); if (ry) q.multiply(q2.setFromAxisAngle(Y, ry * rad)); if (rz) q.multiply(q2.setFromAxisAngle(Z, rz * rad)); return q; };
const angular = new Set(["rot", "yaw", "rol"].map(k => IX[k]));
export const AURAS = {
  crupier: [["#ffd21f", "#0fa35a", "#fff6b0"], ["#ffe23a", "#f08a12", "#fffbd6"]],
  payaso: [["#5fe6ff", "#1763e6", "#e6fbff"], ["#ff7a1c", "#e0124e", "#ffe9a8"]]
};
export const MASCARA = 2, CAPA_LUCHA = 1;

export class Personaje {
  constructor(id, lado, op = {}) {
    this.id = id; this.lado = lado; this.m = MED[id]; this.grupo = new THREE.Group();
    const d = id === "payaso" ? mallaPayaso(this.m) : mallaCrupier(this.m), tex = caras(id); this.mat = materiales(id, tex); this.u = this.mat.u;
    this.u.uMasc.value.set(lado ? 0 : 1, lado ? 1 : 0, 0);
    const R = reposo(this.m); this.rep = H.map(k => new THREE.Vector3(...R[k]));
    this.huesos = H.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
    const inv = this.rep.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
    this.esq = new THREE.Skeleton(this.huesos, inv);
    const I = new THREE.Matrix4(), malla = (g, m, orden, capa) => { const s = new THREE.SkinnedMesh(g, m); s.bindMode = "detached"; s.bind(this.esq, I); s.frustumCulled = false; s.renderOrder = orden; if (capa) s.layers.set(capa); this.grupo.add(s); return s; };
    this.cuerpo = malla(d.g, this.mat.cuerpo, 20); this.tinta = malla(d.g, this.mat.tinta, 20.5); const gc = mallaCara(d.cara); this.cara = malla(gc, this.mat.cara, 21); this.masc = malla(d.g, this.mat.masc, 1, MASCARA);
    this.pos = H.map(() => new THREE.Vector3()); this.rotH = H.map(() => new THREE.Quaternion());
    this.cad = CADENAS(this.m).map(c => Object.assign(c, { pt: null })); this.act = null; this.aire = 0; this.viento = 0; this.extra = id === "crupier" ? this.abanico() : this.ramo(); this.forma = 0; this.ener = 0; this.filo = 0; this.dest = 0; this.carta = null;
    this.fantasmas = []; this.sig = 0; this.nF = op.fantasmas == null ? 4 : op.fantasmas; this.creaFantasmas(d.g);
  }
  /* Estelas: copias quietas del cuerpo que se apagan. */
  creaFantasmas(g) {
    for (let i = 0; i < this.nF; i++) {
      const hs = H.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }), e = new THREE.Skeleton(hs, this.esq.boneInverses), u = { uC: { value: new THREE.Color() }, uA: { value: 0 } };
      const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `${PARES}
        varying vec3 vN; varying vec3 vV; void main(){ ${PIEL} vN=objectNormal; vV=cameraPosition-transformed; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`, fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float r=1.-abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(uC*(.18+r*1.1)*uA,1.); }` });
      const s = new THREE.SkinnedMesh(g, m); s.bindMode = "detached"; s.bind(e, new THREE.Matrix4()); s.frustumCulled = false; s.visible = false; s.renderOrder = 12; this.grupo.add(s); this.fantasmas.push({ s, hs, u, t: 9 });
    }
  }
  estela(color, fza = 1) {
    if (!this.nF) return; const f = this.fantasmas[this.sig = (this.sig + 1) % this.nF]; f.hs.forEach((b, i) => b.matrixWorld.copy(this.huesos[i].matrixWorld)); f.s.visible = true; f.t = 0; f.fza = fza; f.u.uC.value.set(color || AURAS[this.id][this.forma > .5 ? 1 : 0][0]);
  }
  abanico() {                       // alas de naipes de la Mano Dorada
    const g = new THREE.Group(), tex = texturaCartas(); this.alas = [];
    for (let i = 0; i < 14; i++) { const c = carta(tex, [1, 2, 0][i % 3], .36, 1.5); c.renderOrder = 15 + (i < 7 ? i : 13 - i) * .1; g.add(c); this.alas.push(c); }
    g.visible = false; this.grupo.add(g); return g;
  }
  ramo() {                          // globos amarrados a la espalda de la Función Final
    const g = new THREE.Group(), es = new THREE.SphereGeometry(.17, 14, 10), cs = ["#ff2a3c", "#1a1530", "#ffb01f", "#14b8c8", "#1a1530", "#ff2a3c", "#ffb01f", "#1a1530", "#ff5a1c", "#14b8c8"]; this.globos = [];
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(es, globoMat(cs[i])); m.renderOrder = 15 + i * .1; const a = i * 2.4, r = .28 + (i % 4) * .14; m.userData = { o: new THREE.Vector3(Math.cos(a) * r, .55 + (i % 3) * .24 + Math.sin(a) * .2, -.25 - (i % 2) * .2), p: new THREE.Vector3(), v: new THREE.Vector3() }; g.add(m); this.globos.push(m); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(60), 3)); this.hilos = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: .7 })); this.hilos.frustumCulled = false; this.hilos.renderOrder = 14.9; g.add(this.hilos); g.visible = false; this.grupo.add(g); return g;
  }
  muestra(v) { this.u.uVer.value = v ? 1 : 0; this.visto = v; }
  /* f: luchador (con x, y ya suavizados); dt en segundos */
  pinta(f, o, est, cfg, PODERES, reloj, dt, x, y, quieta) {
    const { p, v } = poseDe(f, o, est, cfg, PODERES, reloj), mira = f.mira, m = this.m; let c = this.act;
    if (!c) { c = this.act = new Float32Array(N); for (let i = 0; i < N; i++) c[i] = p[i]; this.mira = mira; }
    const k = quieta ? 0 : 1 - Math.exp(-v * dt);
    for (let i = 0; i < N; i++) { let d = p[i] - c[i]; if (angular.has(i)) { d = ((d + 180) % 360 + 360) % 360 - 180; } c[i] += d * k; }
    this.aire += ((y > .05 ? 1 : 0) - this.aire) * (1 - Math.exp(-22 * dt)); this.u.uCara.value = f.e === "mareado" ? 5 : f.vida < 1 ? 3 : p.car === 1 && f.desp ? 6 : p.car; this.dt = dt;
    this.arma(c, mira, x, y); this.pose = p;
    for (const g of this.fantasmas) if (g.s.visible) { g.t += dt; const a = 1 - g.t / .26; if (a <= 0) g.s.visible = false; g.u.uA.value = Math.max(0, a * a * .9 * g.fza); }
    // despertado
    const des = f.desp ? 1 : 0; this.forma += (des - this.forma) * (1 - Math.exp(-7 * dt)); this.u.uForma.value = this.forma;
    this.dest *= Math.exp(-16 * dt); this.u.uDest.value = this.dest; this.u.uEner.value = this.ener; this.u.uFilo.value = this.filo;
    const A = AURAS[this.id][des]; this.u.uAura.value.set(A[2]); 
    this.extra.visible = this.forma > .05 && this.visto !== false; if (this.extra.visible) this.adorna(reloj, dt);
  }
  arma(c, mira, x, y) {
    const g = k => c[IX[k]], m = this.m, P = this.pos, Q = this.rotH, s = mira;            // s = +1: el brazo izquierdo va adelante
    const A = s > 0 ? "I" : "D", T = s > 0 ? "D" : "I", la = s > 0 ? 1 : -1;
    // raíz: gira hacia el rival y se inclina entera
    const raiz = this.raiz || (this.raiz = new THREE.Quaternion()); raiz.setFromAxisAngle(Y, s * (90 + g("yaw")) * rad); raiz.multiply(q3.setFromAxisAngle(X, g("rot") * rad)); if (g("rol")) raiz.multiply(q3.setFromAxisAngle(Z, g("rol") * rad));
    const pla = g("pla") * (1 - this.aire), larga = (p1, s1, p2, s2) => m.mu * Math.cos(s1 * rad) * Math.cos(p1 * rad) + m.ca * Math.cos(s2 * rad) * Math.cos(p2 * rad);
    const baja = Math.max(larga(g("pa0"), g("pa1"), g("pa2"), g("pa3")), larga(g("pt0"), g("pt1"), g("pt2"), g("pt3"))) + m.suela + m.cadera - m.my;
    const alto = (baja) * pla + (g("hip") || .9) * m.cadera / .9 * (1 - pla) + g("py");
    P[0].set(x + g("px") * s, y + alto, 0); Q[0].copy(raiz).multiply(giro(q1, g("inc") * .25, g("gir") * -s * -.25 * 1, 0));
    const tw = g("gir") * s, lad = g("lad") * s;
    const abs = (i, rx, ry, rz) => Q[i].copy(raiz).multiply(giro(q1, rx, ry, rz)), inf = this.infla, cuelga = (i, pa, off) => { v1.copy(off); if (inf && inf[pa]) { const e = inf[pa], ey = 1 + (e - 1) * .42; v1.x *= e; v1.y *= ey; v1.z *= e; } v1.applyQuaternion(Q[pa]); P[i].copy(P[pa]).add(v1); }, D = (i, pa) => v2.copy(this.rep[i]).sub(this.rep[pa]);
    abs(1, g("inc") * .55, tw * .5, lad * .5); cuelga(1, 0, D(1, 0)); abs(2, g("inc"), tw, lad); cuelga(2, 1, D(2, 1));
    abs(3, g("inc") * .7 + g("cab") * .4, tw * .4, lad * .5); cuelga(3, 2, D(3, 2)); abs(4, g("inc") * .4 + g("cab"), tw * .2 + g("cay") * s, lad * .3 + (this.id === "payaso" ? Math.sin(performance.now() * .003) * 4 : 0)); cuelga(4, 3, D(4, 3));
    const brazo = (l, a, e, d, sg) => {
      const i = h["brazo" + l]; cuelga(i, 2, D(i, 2)); Q[i].copy(raiz).multiply(giro(q1, -g(a + "0"), 0, g(a + "1") * sg)); cuelgaL(i + 1, i, m.bz * e); Q[i + 1].copy(raiz).multiply(giro(q1, -g(a + "2"), 0, g(a + "3") * sg)); cuelgaL(i + 2, i + 1, m.an * e); Q[i + 2].copy(Q[i + 1]);
      cuelga(i + 3, i + 2, D(i + 3, i + 2)); const cu = (1 - g(d)) * (this.id === "payaso" ? 88 : 104); Q[i + 3].copy(Q[i + 2]).multiply(q3.setFromAxisAngle(Z, -cu * sg * rad)); this.est = this.est || {}; this.est[i] = this.est[i + 1] = e; };
    const cuelgaL = (i, pa, L) => { v1.set(0, -L, 0).applyQuaternion(Q[pa]); P[i].copy(P[pa]).add(v1); };
    brazo(A, "ba", g("ea"), "da", la); brazo(T, "bt", g("et"), "dt", -la);
    const pierna = (l, a, fo, sg) => { const i = h["muslo" + l]; cuelga(i, 0, D(i, 0)); Q[i].copy(raiz).multiply(giro(q1, -g(a + "0"), 0, g(a + "1") * sg)); cuelgaL(i + 1, i, m.mu); Q[i + 1].copy(raiz).multiply(giro(q1, -g(a + "2"), 0, g(a + "3") * sg)); cuelgaL(i + 2, i + 1, m.ca); Q[i + 2].copy(raiz).multiply(giro(q1, -g(a + "2") * g(fo) + (1 - g(fo)) * Math.max(0, -g(a + "2") - 30) * .9, sg * 14, 0)); };
    pierna(A, "pa", "fa", la); pierna(T, "pt", "ft", -la);
    /* puntas de los dedos, pelo y lo que cuelga */
    for (const [l, a] of [[A, "da"], [T, "dt"]]) { const i = h["punta" + l], j = h["dedos" + l]; cuelga(i, j, D(i, j)); Q[i].copy(Q[j]).multiply(q3.setFromAxisAngle(Z, -(1 - g(a)) * (this.id === "payaso" ? 70 : 92) * (l === "I" ? 1 : -1) * rad)); }
    cuelga(h.pelo, 4, D(h.pelo, 4)); Q[h.pelo].copy(Q[4]); this.cuelgan(dtC(this.dt));
    for (let i = 0; i < H.length; i++) { const e = this.est[i]; esc.copy(UNO); if (e && e !== 1) { esc.set(1 / Math.sqrt(e) * .5 + .5, e, 1 / Math.sqrt(e) * .5 + .5); } if (i === h.pelo) esc.set(1 + this.forma * .25, 1 + this.forma * (1.1 + Math.sin(performance.now() * .02) * .06), 1 + this.forma * .1); if (inf && inf[i]) { const e = inf[i]; esc.x *= e; esc.z *= e; esc.y *= 1 + (e - 1) * (i < 3 ? .42 : 1); } this.huesos[i].matrixWorld.compose(P[i], Q[i], esc); }
  }
  /* Faldones y cintas: cuerdas de puntos que persiguen al cuerpo. El aura les sopla desde abajo. */
  cuelgan(dt) {
    const t = performance.now() * .001; for (const c of this.cad) {
      const q = Q_(this, c.de), p0 = v3.set(c.x, c.y, c.z).sub(this.rep[c.de]).applyQuaternion(q).add(this.pos[c.de]), n = c.n;
      if (!c.pt || c.pt[0].distanceTo(p0) > 1.1) { c.pt = []; c.ve = []; for (let i = 0; i <= n; i++) { c.pt.push(new THREE.Vector3(p0.x, p0.y - i * c.L, p0.z)); c.ve.push(new THREE.Vector3()); } }
      const pasos = dt > .024 ? 2 : 1, d = dt / pasos; const atras = v4.set(0, 0, -1).applyQuaternion(q);
      for (let k = 0; k < pasos; k++) {
        c.pt[0].copy(p0);
        for (let i = 1; i <= n; i++) {
          const a = c.pt[i], b = c.ve[i], so = this.viento, fl = Math.sin(t * (9 + i) + i * 1.7 + c.s * 1.3 + this.lado * 2); v1.copy(a); b.multiplyScalar(Math.exp(-(c.cinta ? 2.6 : 4.2) * d)); b.y += (-13 + so * (c.cinta ? 23 : 17) * (1 + fl * .35)) * d; b.addScaledVector(atras, (c.cinta ? 7 : 4) * (1 + so + fl * .5) * d); b.x += fl * (1.2 + so * 7) * d * (c.cinta ? 1.4 : .8); b.z += Math.cos(t * 7 + i * 2 + c.s) * (1 + so * 4) * d;
          a.addScaledVector(b, d); v2.copy(a).sub(c.pt[i - 1]); const l = v2.length() || 1e-4; a.copy(c.pt[i - 1]).addScaledVector(v2, c.L / l);
          if (!c.cinta) { v2.copy(a).sub(p0); const f = v2.dot(atras), m = .02 + i * .012; if (f < m) a.addScaledVector(atras, m - f); } if (a.y < .03) a.y = .03; b.copy(a).sub(v1).divideScalar(Math.max(d, 1e-3)); if (b.lengthSq() > 900) b.setLength(30);
        }
      }
      for (let i = 0; i < n; i++) { const b = h[c.k + i]; this.pos[b].copy(c.pt[i]); v1.copy(c.pt[i]).sub(c.pt[i + 1]).normalize(); v2.copy(X).applyQuaternion(q); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); v4b.crossVectors(v2, v1); M4.makeBasis(v2, v1, v4b); this.rotH[b].setFromRotationMatrix(M4); }
    }
  }
  hueso(n) { return this.pos[h[n]]; }
  manos(mira) { const a = this.pos[h[mira > 0 ? "dedosI" : "dedosD"]], t = this.pos[h[mira > 0 ? "dedosD" : "dedosI"]]; return { a, t }; }
  adorna(reloj, dt) {
    const k = this.forma, P = this.pos[2], Q = this.rotH[2];
    if (this.alas) { this.alas.forEach((c, i) => { const l = i < 7 ? -1 : 1, j = i < 7 ? 6 - i : i - 7, a = (26 + j * 19 + Math.sin(reloj * 4 + j * .5) * 3) * k * rad; v1.set(l * (Math.sin(a) * .62 + .1), Math.cos(a) * .5 + .12, -.2 - j * .012).applyQuaternion(Q); c.position.copy(P).add(v1); c.quaternion.copy(Q).multiply(q1.setFromAxisAngle(Z, -l * a)); c.scale.setScalar(Math.max(.01, k * (1 + (3 - Math.abs(j - 3)) * .05))); }); }
    else {
      const a = this.hilos.geometry.attributes.position; this.globos.forEach((g, i) => {
        const d = g.userData; v1.copy(d.o).applyQuaternion(Q).add(P); v1.y += Math.sin(reloj * 2 + i) * .05; if (!d.ya) { d.p.copy(v1); d.ya = 1; }
        v2.copy(v1).sub(d.p).multiplyScalar(90); d.v.addScaledVector(v2, dt).multiplyScalar(Math.exp(-7 * dt)); d.p.addScaledVector(d.v, dt); if (d.p.distanceTo(v1) > 2.5) d.p.copy(v1); g.position.copy(d.p); g.scale.setScalar(Math.max(.01, k)); a.setXYZ(i * 2, d.p.x, d.p.y - .18, d.p.z); a.setXYZ(i * 2 + 1, P.x, P.y, P.z - .1);
      }); a.needsUpdate = true;
    }
  }
}
export function globoMat(c) {
  return new THREE.ShaderMaterial({ transparent: true, uniforms: { c: { value: new THREE.Color(c) }, uLuz: COMUN.uLuz, e: { value: 0 } }, vertexShader: `varying vec3 n; varying vec3 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=mat3(modelMatrix)*normal; v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 c,uLuz; uniform float e; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float d=dot(N,uLuz), r=1.-max(dot(N,V),0.); vec3 k=c*mix(vec3(.5,.34,.72),vec3(1.1),smoothstep(0.,.06,d)); k=mix(k,c*.18,smoothstep(.72,.78,r)); k+=smoothstep(.86,.9,dot(reflect(-uLuz,N),V))*.95; gl_FragColor=vec4(k*(1.+e)+c*e,1.); }` });
}
