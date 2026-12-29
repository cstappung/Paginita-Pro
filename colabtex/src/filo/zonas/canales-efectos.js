/* FILO, Los Canales: lo que no es modelo. Cuerdas, chorros, la marca del rayo,
   la onda de la raya y el agua que salta. Cantidades fijas: nada se crea corriendo. */
import * as THREE from 'three';
import { NIEBLA } from '../materiales.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), f = v => ({ value: v });
const SUMA = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

export function crea(ctx, G) {
  const U = ctx.mundo.U, cosas = [], malla = (g, m, orden = 3) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.visible = false; q.renderOrder = orden; G.add(q); cosas.push(m); return q; }, geo = g => (cosas.push(g), g);
  const base = (o, vertexShader, fragmentShader, mas = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uT: U.uT, tRuido: U.tRuido, uApaga: U.uApaga, ...o }, vertexShader, fragmentShader: 'out vec4 sale;uniform float uT;uniform sampler2D tRuido;' + NIEBLA + fragmentShader, ...mas });

  // ---------- cuerdas: una cinta que mira a la cámara, sombreada como cilindro trenzado ----------
  const gc = geo(new THREE.PlaneGeometry(1, 1, 40, 1));
  const soga = () => { const o = { a: f(V()), b: f(V()), cae: f(0), onda: f(0), r: f(.013) }, m = malla(gc, base(o, `uniform vec3 a,b;uniform float cae,onda,r,uT;out vec2 vP;out vec3 vW;out float vL;vec3 en(float t){vec3 d=b-a;vec3 l=normalize(cross(d,vec3(0.,1.,.01)));vec3 p=a+d*t;p.y-=cae*4.*t*(1.-t);p+=(l*sin(t*19.-uT*46.)+vec3(0.,1.,0.)*sin(t*13.+uT*39.))*onda*t*(1.-t);return p;}
    void main(){float t=uv.x;vec3 p=en(t),q=en(t+.01),v=normalize(cross(q-p,p-cameraPosition));vL=length(b-a);float w=max(r,length(p-cameraPosition)*.0014);p+=v*(uv.y-.5)*2.*w;vP=vec2(t*vL,uv.y*2.-1.);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `in vec2 vP;in vec3 vW;in float vL;void main(){float y=vP.y,n=sqrt(max(0.,1.-y*y));float h=fract(vP.x*14.+asin(clamp(y,-1.,1.))*.55);float s=smoothstep(0.,.18,h)*smoothstep(1.,.82,h);vec3 c=mix(vec3(.022,.016,.010),vec3(.17,.125,.07),s*n);c*=.35+.9*n;c+=vec3(.10,.42,.46)*pow(1.-n,2.)*.35;sale=vec4(niebla(c,vW),1.);}`, { side: THREE.DoubleSide }), 4);
    return { pon(ax, ay, az, bx, by, bz, cae = 0, onda = 0) { m.visible = true; o.a.value.set(ax, ay, az); o.b.value.set(bx, by, bz); o.cae.value = cae; o.onda.value = onda; }, fuera() { m.visible = false; } }; };

  // ---------- chorro: la columna de agua que levanta al buzo ----------
  const gh = geo(new THREE.CylinderGeometry(1, 1, 1, 28, 10, true).translate(0, .5, 0));
  const chorro = () => { const o = { p: f(V()), alto: f(1), k: f(0) }, m = malla(gh, base(o, `uniform vec3 p;uniform float alto,uT;uniform sampler2D tRuido;out vec2 vP;out vec3 vW,vN;void main(){vP=uv;float y=uv.y;float n=textureLod(tRuido,vec2(uv.x*.5,y*.3-uT*.9),0.).r;float r=mix(.72,.34,smoothstep(0.,.55,y))+.42*pow(y,5.)+(n-.5)*.30;vec3 q=vec3(position.x*r,y*alto,position.z*r)+p;vW=q;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    `uniform float k;in vec2 vP;in vec3 vW,vN;void main(){float a=texture(tRuido,vec2(vP.x*1.,vP.y*.35-uT*1.15)).r,b=texture(tRuido,vec2(vP.x*2.+.3,vP.y*.8-uT*1.9)).g;float e=smoothstep(.36,.78,a*.6+b*.5);vec3 d=normalize(vW-cameraPosition);float c=pow(1.-abs(dot(d,normalize(vN))),1.6);vec3 q=mix(vec3(.02,.13,.14),vec3(.62,.80,.80),e)*(.55+.8*c)+vec3(.02,.20,.20)*c;float al=(.40+.60*e)*smoothstep(1.,.86,vP.y+b*.14-.07)*k;sale=vec4(niebla(q,vW),al);}`, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 5);
    return { pon(x, y, z, alto, k) { m.visible = k > .01 && alto > .05; o.p.value.set(x, y, z); o.alto.value = alto; o.k.value = k; }, fuera() { m.visible = false; } }; };

  // ---------- la marca del rayo en el piso ----------
  const gm = geo(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
  const marca = () => { const o = { p: f(V()), R: f(1.5), k: f(0), fijo: f(0) }, m = malla(gm, base(o, 'uniform vec3 p;uniform float R;out vec2 u;void main(){u=position.xz;vec3 q=vec3(position.x*R*1.12,.035,position.z*R*1.12)+p;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
    `uniform float k,fijo;in vec2 u;void main(){float r=length(u)*1.12,a=atan(u.y,u.x);float borde=exp(-pow((r-.98)*22.,2.))*1.6+exp(-pow((r-.98)*6.,2.))*.3;float cie=1.-k;float aro=exp(-pow((r-mix(.06,.98,cie))*26.,2.))*1.3;float ray=smoothstep(.55,.9,sin(a*12.+uT*(fijo>.5?0.:5.)))*smoothstep(.80,.86,r)*smoothstep(.97,.92,r);float den=smoothstep(1.,.2,r)*(.10+.25*k)*step(r,1.);
    float par=fijo>.5?.65+.35*step(.5,fract(uT*11.)):1.;vec3 c=mix(vec3(.15,1.5,1.7),vec3(3.2,.55,.12),fijo);sale=vec4(c*(borde+aro+ray+den)*par,1.);}`, { ...SUMA, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 2);
    return { pon(r, R, k) { m.visible = true; o.p.value.set(r.x, r.y, r.z); o.R.value = R; o.k.value = k; o.fijo.value = r.fijo ? 1 : 0; }, fuera() { m.visible = false; } }; };

  // ---------- la onda de la raya: un anillo de agua cargada, tan alto como lo que hay que saltar ----------
  const go = geo(new THREE.CylinderGeometry(1, 1, 1, 120, 4, true).translate(0, .5, 0));
  const onda = () => { const o = { p: f(V()), r: f(1), k: f(1) }, m = malla(go, base(o, 'uniform vec3 p;uniform float r,uT;uniform sampler2D tRuido;out vec2 vP;out vec3 vW;void main(){vP=uv;float y=uv.y,n=textureLod(tRuido,vec2(uv.x*2.,uT*.4),0.).r;float R=r-.34*(1.-y)*(1.-y)+.10*y*y;vec3 q=vec3(position.x*R,y*(.50+.30*n),position.z*R)+p;vW=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
    `uniform float k,r;in vec2 vP;in vec3 vW;void main(){float x=vP.x*r*2.;float a=texture(tRuido,vec2(x*.24,vP.y*.18-uT*.8)).r,b=texture(tRuido,vec2(x*.7+.2,vP.y*.5-uT*1.6)).g;float cresta=smoothstep(.62,.98,vP.y+a*.22-.08);float arco=smoothstep(.055,.0,abs(vP.y-.45-(a-.5)*1.5))+smoothstep(.04,.0,abs(vP.y-.30-(b-.5)*1.2));vec3 c=mix(vec3(.01,.16,.18),vec3(.55,.80,.80),cresta*(.4+b))+vec3(.5,2.6,3.)*arco*1.3+vec3(.05,.6,.65)*pow(1.-vP.y,3.);float al=clamp(.42+cresta*.5+arco,0.,1.)*smoothstep(1.,.93,vP.y)*k;sale=vec4(niebla(c,vW),al);}`, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), 5);
    return { pon(x, y, z, r, k) { m.visible = true; o.p.value.set(x, y, z); o.r.value = r; o.k.value = k; }, fuera() { m.visible = false; } }; };

  // ---------- agua que salta: gotas grandes, puntos que miran a la cámara ----------
  const NG = 220, P = new Float32Array(NG * 4), VE = new Float32Array(NG * 3), T = new Float32Array(NG * 2); let sig = 0;
  const gg = geo(new THREE.InstancedBufferGeometry()); { const q = new THREE.PlaneGeometry(1, 1); gg.index = q.index; gg.setAttribute('position', q.attributes.position); gg.setAttribute('uv', q.attributes.uv); } const at = new THREE.InstancedBufferAttribute(P, 4); at.setUsage(THREE.DynamicDrawUsage); gg.setAttribute('g', at); gg.instanceCount = NG;
  const gotas = malla(gg, base({}, 'in vec4 g;out vec2 u;out vec3 vW;void main(){u=uv*2.-1.;vec4 p=viewMatrix*vec4(g.xyz,1.);vW=g.xyz;p.xy+=position.xy*2.*g.w;gl_Position=g.w>0.?projectionMatrix*p:vec4(2.,2.,2.,1.);}', 'in vec2 u;in vec3 vW;void main(){float r=length(u);if(r>1.)discard;float b=smoothstep(1.,.2,r);vec3 c=vec3(.34,.52,.54)*(.35+.8*smoothstep(.2,-.7,length(u-vec2(-.3,.35))-.4))+vec3(.02,.10,.10);sale=vec4(niebla(c,vW),b*.62);}', { transparent: true, depthWrite: false }), 5);
  return {
    soga, chorro, marca, onda,
    salta(x, y, z, n, v, sube, tam = .06) { for (let i = 0; i < n; i++) { const k = sig; sig = (sig + 1) % NG; const a = Math.random() * 6.283, q = v * (.3 + Math.random()); P[k * 4] = x + Math.cos(a) * .3; P[k * 4 + 1] = y; P[k * 4 + 2] = z + Math.sin(a) * .3; P[k * 4 + 3] = tam * (.4 + Math.random() * 1.2); VE[k * 3] = Math.cos(a) * q; VE[k * 3 + 1] = sube * (.35 + Math.random() * .8); VE[k * 3 + 2] = Math.sin(a) * q; T[k * 2] = 1.6; T[k * 2 + 1] = y - .3; } },
    cuadro(dt) { let hay = false; for (let k = 0; k < NG; k++) { if (T[k * 2] <= 0) continue; T[k * 2] -= dt; VE[k * 3 + 1] -= 13 * dt; for (let j = 0; j < 3; j++) P[k * 4 + j] += VE[k * 3 + j] * dt; if (T[k * 2] <= 0 || P[k * 4 + 1] < T[k * 2 + 1]) { T[k * 2] = 0; P[k * 4 + 3] = 0; } hay = true; } gotas.visible = hay; at.needsUpdate = hay; },
    limpia() { T.fill(0); P.fill(0); gotas.visible = false; }, muestra(si) { for (const q of G.children) if (q.material && cosas.includes(q.material)) q.visible = si; },
    suelta() { for (const c of cosas) c.dispose(); },
  };
}
