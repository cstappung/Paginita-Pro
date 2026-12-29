/* FILO, La Corona: lo que nunca se alcanza. La bóveda, el mar de nubes con la
   ciudad encendida abajo, las agujas que asoman y la gran corona al fondo.
   Todo cuelga de `raiz` (que gira con el mundo) y se arma en el mundo derecho. */
import * as THREE from 'three';
import { GLSL } from './luz.js';

const V = `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=der(w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
const mat = (U, vs, fs, o = {}) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: GLSL + vs, fragmentShader: GLSL + fs, ...o });
const FIN = 'z';

export function crea(U, raiz, calidad) {
  const cosas = [], g = new THREE.Group(); raiz.add(g); const pon = (geo, m, orden = 0) => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = orden; g.add(q); cosas.push(geo, m); return q; };

  // ---------- bóveda ----------
  const boveda = pon(new THREE.IcosahedronGeometry(1, 3), mat(U, `varying vec3 vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vD=der(w.xyz)-uOjoD;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w*.99999;}`, `varying vec3 vD;uniform sampler2D tVeta;
   float est(vec2 p,float k){vec2 i=floor(p),f=p-i-.5;float a=azar(i);if(a<k)return 0.;vec2 o=(vec2(azar(i+7.3),azar(i+3.1))-.5)*.6;float b=(a-k)/(1.-k);return smoothstep(.10,.0,length(f-o))*(.25+b*b*2.2)*(.75+.25*sin(uT*(1.+a*3.)+a*90.));}
   void main(){vec3 d=normalize(vD),c=cielo(d,0.);
    // cirros altos: dos capas estiradas
    if(d.y>.0){vec2 q=d.xz/(d.y+.16);float a=texture2D(tVeta,q*vec2(.10,.045)+uT*.0006).g,b=texture2D(tVeta,q*vec2(.27,.11)+.3+uT*.0011).a;float n=smoothstep(.46,.86,a*.7+b*.42)*smoothstep(.02,.30,d.y);float s=max(dot(d,uSolD),0.);c=mix(c,mix(uSom*1.6,uNub*1.15+uLuz*pow(s,8.)*.35,.35+.65*s),n*.62);
     if(uEst>.01){vec2 e=vec2(atan(d.x,-d.z),asin(d.y));float k=(est(e*95.,.955)+est(e*48.+9.,.975)*1.5)*uEst*(1.-n)*smoothstep(.02,.35,d.y);c+=vec3(.75,.85,1.1)*k;float vl=texture2D(tVeta,e*vec2(.35,.6)+.1).g;c+=vec3(.05,.06,.12)*uEst*smoothstep(.35,.9,vl)*exp(-pow((d.y-.45-d.x*.5)*2.4,2.));}
     if(uAur>.01){float x=atan(d.x,-d.z);float o=0.;for(int i=0;i<3;i++){float f=float(i);float w=texture2D(tVeta,vec2(x*.12+f*.31+uT*.0016,.2+f*.27)).g-.5;float h=d.y-(.20+f*.13+w*.42);o+=smoothstep(0.,.03,h)*exp(-h*(6.+f*2.))*(.45+.55*texture2D(tVeta,vec2(x*1.7+f,uT*.004)).g);}c+=mix(vec3(.05,.75,.42),vec3(.35,.18,.75),smoothstep(.2,.75,d.y))*o*uAur*.75;}}
    if(uApaga<0.)c*=mix(1.,.10,smoothstep(26.,4.,uOjoD.z*0.+abs(uApaga-uOjoD.z))*smoothstep(-.3,.6,d.z)*.9);
    gl_FragColor=vec4(c,1.);}`, { side: THREE.BackSide, depthWrite: false }), -10); boveda.scale.setScalar(800);

  // ---------- mar de nubes: una malla redonda que sigue a la cámara ----------
  const NA = calidad === 'baja' ? 64 : 120, NR = calidad === 'baja' ? 34 : 70, p = [], ix = []; for (let j = 0; j <= NR; j++) { const r = 4 + 846 * Math.pow(j / NR, 2.1); for (let i = 0; i < NA; i++) { const a = i / NA * Math.PI * 2; p.push(Math.sin(a) * r, 0, Math.cos(a) * r); if (j < NR) { const k = j * NA + i, l = j * NA + (i + 1) % NA; ix.push(k, k + NA, l, l, k + NA, l + NA); } } }
  const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gm.setIndex(ix);
  // copos: el valor absoluto del ruido deja lomos redondos y surcos finos, como un cúmulo visto desde arriba
  const ALTO = `uniform sampler2D tVeta;float co(vec2 p,float l){return min(1.,abs(textureLod(tVeta,p,l).g-.5)*3.4);}
   float alto(vec2 q,float l){vec2 w=(textureLod(tVeta,q*.0011+.2,4.).ga-.5)*26.;q+=w;float m=textureLod(tVeta,q*.0009+vec2(uT*.00012,0.),4.).g,a=co(q*.00125+vec2(uT*.00020,0.),4.2),b=co(q*.0042+vec2(-uT*.00035,.4),max(3.6,l)),c=co(q*.013+vec2(uT*.0007,.7),max(3.2,l));return smoothstep(.25,.75,m)*.42+a*.34+b*.17+c*.07;}`;
  pon(gm, mat(U, ALTO + `varying vec3 vP;varying float vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 q=der(w.xyz);vH=alto(q.xz,2.);q.y+=(vH-.62)*62.*smoothstep(900.,300.,length(position.xz));vP=q;w=vec4(der(q),1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
    ALTO + `varying vec3 vP;varying float vH;void main(){vec3 d=vP-uOjoD;float l=length(d);d/=l;float lo=clamp(log2(l*.02)+2.,0.,6.);float e=3.+l*.02,h=alto(vP.xz,lo),hx=alto(vP.xz+vec2(e,0.),lo),hz=alto(vP.xz+vec2(0.,e),lo);
     vec3 n=normalize(vec3((h-hx)*62./e,1.15,(h-hz)*62./e));float nl=dot(n,uSolD),dif=smoothstep(-.55,.95,nl),lomo=smoothstep(.12,.72,h);
     vec3 c=mix(uSom,uNub,(.18+.82*dif)*(.22+.78*lomo));float s=max(dot(d,uSolD),0.);c+=uLuz*pow(s,6.)*(.04+.20*smoothstep(.45,.85,h))*(.4+.6*dif);
     // la ciudad de Nimbo, encendida ahí abajo
     if(uCiu>.01){float t=smoothstep(.50,.06,h);vec2 q=vP.xz*.0042;float a=texture2D(tVeta,q).g,b=texture2D(tVeta,q*1.7+.37).g;vec3 k=mix(vec3(1.,.12,.42),vec3(.08,.55,1.),smoothstep(.40,.60,a));k=mix(k,vec3(1.,.52,.16),smoothstep(.52,.72,b));c+=k*uCiu*(t*t*(.02+.34*smoothstep(.42,.7,a))+.010);}
     float q=l*.0019;c=mix(cielo(vec3(d.x,.006,d.z),.12),c,exp(-q*q));gl_FragColor=vec4(bruma(c,vP+vec3(0.,60.,0.))*0.+c*(uApaga<0.?1.-.985*smoothstep(-1.,30.,vP.z-uApaga):1.),1.);}`), -8);

  // ---------- la gran corona: siempre al fondo, siempre igual de lejos ----------
  const aro = (R, r, d, n = 160) => { const q = new THREE.TorusGeometry(R, r, 8, n); q.scale(1, 1, d); return q; }, juntas = [];
  const une = L => { let n = 0; const P = [], N = [], A = []; for (const [q, k] of L) { const h = q.index ? q.toNonIndexed() : q; P.push(...h.attributes.position.array); N.push(...h.attributes.normal.array); n = h.attributes.position.count; for (let i = 0; i < n; i++) A.push(k); h.dispose(); q.dispose(); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('k', new THREE.Float32BufferAttribute(A, 1)); return o; };
  juntas.push([aro(200, 7, 2.2), 0], [aro(188, 1.6, 2), 1], [aro(212, 1.3, 2), 2], [aro(158, 3.2, 2), 2], [aro(153, .8, 2), 1]);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, L = i % 2 ? 44 : 84, q = new THREE.CylinderGeometry(.2, i % 2 ? 3.4 : 5.2, L, 6); q.translate(0, 212 + L / 2, 0); q.rotateZ(a); juntas.push([q, i % 2 ? 2 : 0]); const h = new THREE.BoxGeometry(2, 34, 5); h.translate(0, 173, 0); h.rotateZ(a + .13); juntas.push([h, 2]); }
  const LEJOS = `varying vec3 vP,vN;varying float vK;`, corona = pon(une(juntas), mat(U, LEJOS + `attribute float k;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=der(w.xyz);vN=derN(normalize(mat3(modelMatrix)*normal));vK=k;gl_Position=projectionMatrix*viewMatrix*w;}`,
    LEJOS + `void main(){vec3 n=normalize(vN),d=normalize(vP-uOjoD),r=reflect(d,n);vec3 a=vK>1.5?vec3(.85,.56,.20):vec3(.72,.70,.68);vec3 c=a*(mix(uSom,uHor,n.y*.5+.5)*.9+uLuz*max(dot(n,uSolD),0.)*.30);c+=a*cielo(r,.25)*(vK>1.5?.7:.12);if(vK>.5&&vK<1.5)c=vec3(1.25,1.0,.66)*(1.6+1.4*uTira);
     c=mix(cielo(d,.1),c,vK>.5&&vK<1.5?.85:.58)*smoothstep(-70.,40.,vP.y)+cielo(d,.1)*(1.-smoothstep(-70.,40.,vP.y));gl_FragColor=vec4(c,1.);}`), -7);

  // ---------- agujas: torres blancas que asoman de las nubes a los lados ----------
  const perfil = (L, seg) => new THREE.LatheGeometry(L.map(([r, y]) => new THREE.Vector2(r, y)), seg), CADA = 760, N = calidad === 'baja' ? 24 : 46;
  const aguja = une([[perfil([[9, -40], [8.4, 0], [9.4, 1], [9.4, 3], [7.6, 4], [6.8, 30], [7.8, 31], [7.8, 33], [6, 34], [5.2, 56], [6.4, 57], [6.4, 59]], 10), 0], [perfil([[6.2, 59], [5.8, 63], [3.8, 68], [1.4, 72], [.5, 78], [.1, 96]], 10), 2], [perfil([[7.05, 24.3], [7.05, 24.9]], 10), 1], [perfil([[5.6, 49.2], [5.6, 49.7]], 10), 1]]);
  const arcos = (() => { const L = [[new THREE.TorusGeometry(26, 2.4, 8, 48), 0], [new THREE.TorusGeometry(22.6, .5, 6, 48), 1]]; const b = perfil([[7, -60], [5, -26], [2, -24]], 8); L.push([b, 0]); return une(L); })();
  const VI = LEJOS + `attribute float k;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=der(w.xyz);vN=derN(normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal));vK=k;gl_Position=projectionMatrix*viewMatrix*w;}`,
    FI = LEJOS + `void main(){vec3 n=normalize(vN),e=vP-uOjoD;float l=length(e);vec3 d=e/l;vec3 a=vK>1.5?vec3(.80,.52,.18):vec3(.70,.68,.66);float v=.72+.28*smoothstep(-.4,.4,sin(atan(n.x,n.z)*10.));vec3 c=a*v*(mix(uSom,uHor*.8+uCen*.4,n.y*.5+.5)+uLuz*max(dot(n,uSolD),0.)*.42);if(vK>1.5)c+=a*cielo(reflect(d,n),.3)*.7;if(vK>.5&&vK<1.5)c=vec3(1.3,.98,.60)*(.5+1.1*uTira);
     // asoman de la nube: abajo se funden
     vec3 q=mix(mix(uSom,uNub,.55),cielo(vec3(d.x,.006,d.z),.12),smoothstep(100.,600.,l));c=mix(q,c,smoothstep(uMar-2.,uMar+26.,vP.y));float k=l*.0019;c=mix(cielo(vec3(d.x,max(d.y,.006),d.z),.12),c,exp(-k*k));if(uApaga<0.)c*=1.-.985*smoothstep(-1.,5.,vP.z-uApaga);gl_FragColor=vec4(c,1.);}`;
  const mI = mat(U, VI, FI), IA = new THREE.InstancedMesh(aguja, mI, N), IB = new THREE.InstancedMesh(arcos, mI, 8); for (const q of [IA, IB]) { q.frustumCulled = false; q.renderOrder = -6; g.add(q); } cosas.push(aguja, arcos, mI, IA, IB);
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
  const sit = Array.from({ length: N }, (_, i) => { const lado = i % 2 ? 1 : -1, r = 62 + 380 * Math.pow(rnd(), .85), s = .5 + Math.pow(rnd(), 2) * 1.5 + r * .0020; return { x: lado * r, y: -44 - rnd() * 40 * s, z: -(i + rnd()) * CADA / N, s, a: rnd() * 6 }; });
  const sitB = Array.from({ length: 8 }, (_, i) => { const lado = i % 2 ? 1 : -1; return { x: lado * (95 + 190 * rnd()), y: -14 + rnd() * 26, z: -(i + rnd() * .6) * CADA / 8, s: .8 + rnd() * 1.3, a: (rnd() - .5) * 1.4 }; });
  const coloca = (I, L, x, z) => { L.forEach((q, i) => { let w = q.z + Math.ceil((z - 700 - q.z) / CADA) * CADA; if (w > z + 60) w -= CADA; M4.compose(P3.set(x + q.x, q.y, w), Q.setFromEuler(E.set(0, q.a, 0)), S3.setScalar(q.s)); I.setMatrixAt(i, M4); }); I.instanceMatrix.needsUpdate = true; };
  let zA = null, xA = 0;
  return {
    /* o: la cámara en el mundo derecho; eje: la x media del camino. */
    cuadro(o, y0) {
      boveda.position.copy(o); g.children[1].position.set(o.x, U.uMar.value, o.z); corona.position.set(o.x * .85, y0 * .6 + 58, o.z - 640);
      if (zA === null || Math.abs(o.z - zA) > 12) { zA = o.z; xA += (o.x - xA) * .2; coloca(IA, sit, xA, zA); coloca(IB, sitB, xA, zA); }
    },
    reinicia() { zA = null; }, boveda,
    suelta() { for (const c of cosas) c.dispose(); raiz.remove(g); },
  };
}
