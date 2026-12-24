/* La salida (Ciudad): reflejo del piso, escena en luz real, resplandor,
   estela de movimiento, color de cine y grano. Es la única que pinta.
   Todo se crea en mide(); pinta() no crea nada. */
import * as THREE from 'three';
const NIV = {
  baja: { msaa: 0, espejo: 0, pisos: 3, estela: 0 },
  media: { msaa: 2, espejo: .4, pisos: 4, estela: 7 },
  alta: { msaa: 4, espejo: .5, pisos: 5, estela: 11 },
};
const V = 'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const COLOR = /* glsl */`
vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp(log2(max(v,1e-6)),-12.47393,4.026069);v=(v+12.47393)/16.5;vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
 float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.22));l=pow(l,1.22);v=l+1.28*(v-l);v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,0.,1.);}`;

export function crea(ctx) {
  const { render: R, escena, camara: cam } = ctx, mun = ctx.mundo, U = mun?.U; let N = NIV[ctx.calidad], RT = null, REF = null, B = [], W = 1, H = 1;
  const FS = new THREE.Scene(), FC = new THREE.Camera(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mat = (fragmentShader, uniforms, o = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position;' + V, fragmentShader: 'precision highp float;in vec2 u;out vec4 o;' + fragmentShader, uniforms, ...o });
  const f = v => ({ value: v }), q = new THREE.Mesh(g, null); q.frustumCulled = false; FS.add(q);
  // resplandor: se achica varias veces y se vuelve a sumar agrandando. El primer paso recorta destellos sueltos para que no parpadeen
  const baja = mat(`uniform sampler2D t;uniform vec2 k;uniform float p;vec3 a(vec2 d){vec3 c=min(texture(t,u+d*k).rgb,vec3(24.));if(p>.5){float m=max(c.r,max(c.g,c.b));c*=smoothstep(.55,2.2,m)/(1.+m*.06);}return c;}
   void main(){vec3 c=a(vec2(0.))*4.+a(vec2(-1.))+a(vec2(1.))+a(vec2(1.,-1.))+a(vec2(-1.,1.));o=vec4(c/8.,1.);}`, { t: f(null), k: f(new THREE.Vector2()), p: f(0) });
  const sube = mat(`uniform sampler2D t;uniform vec2 k;uniform float p;void main(){vec3 c=texture(t,u+vec2(-2.,0.)*k).rgb+texture(t,u+vec2(2.,0.)*k).rgb+texture(t,u+vec2(0.,2.)*k).rgb+texture(t,u+vec2(0.,-2.)*k).rgb+2.*(texture(t,u+k).rgb+texture(t,u-k).rgb+texture(t,u+vec2(k.x,-k.y)).rgb+texture(t,u+vec2(-k.x,k.y)).rgb);o=vec4(c/12.*p,1.);}`, { t: f(null), k: f(new THREE.Vector2()), p: f(1) }, { transparent: true, blending: THREE.AdditiveBlending });
  const fin = mat(`uniform sampler2D t,z,b;uniform mat4 iv,pv;uniform float tope,mb,uT,vel,len,mu,gr;uniform vec2 px;uniform vec4 mal[4];uniform float malF[4],asp;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+uT*.37);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}${COLOR}
   void main(){vec2 c=u-.5;vec3 s=vec3(0.);float d=texture(z,u).r,ld=.045/(1.00005-d),foco=0.,tras=0.;
   // rivales cercanos: a su alrededor no hay estela y lo que tienen detrás se oscurece un poco. mal: x, y, distancia y medio alto en pantalla
   for(int i=0;i<4;i++)if(malF[i]>0.){vec2 e=(u-mal[i].xy)*vec2(asp,1.)/mal[i].w;e.x*=1.25;float r=length(e);foco=max(foco,smoothstep(1.7,.95,r)*step(mal[i].z-1.5,ld)*malF[i]);tras=max(tras,smoothstep(2.1,.5,r)*smoothstep(mal[i].z+.8,mal[i].z+3.,ld)*malF[i]);}
   #if ESTELA > 0
    // cuánto se movió en pantalla lo que hay en este punto desde el cuadro anterior; las manos no dejan estela
    vec4 w=iv*vec4(vec3(u,d)*2.-1.,1.);w/=w.w;vec4 q=pv*w;vec2 v=(u-(q.xy/q.w*.5+.5))*mb;if(ld<1.1)v=vec2(0.);float m=length(v);if(m>tope)v*=tope/m;v+=c*vel*.045*smoothstep(.22,.7,length(c))*step(1.1,ld);v*=1.-.88*foco;
    float j=h(gl_FragCoord.xy)-.5;float pe=0.;for(int i=0;i<ESTELA;i++){vec2 p=u+v*((float(i)+j)/float(ESTELA-1)-.5);vec3 k=vec3(texture(t,p+c*len*.012).r,texture(t,p).g,texture(t,p-c*len*.012).b);float w=1./(1.+max(k.r,max(k.g,k.b)));s+=k*w;pe+=w;} // lo muy brillante pesa menos: si no, un tubo deja puntitos
    s/=pe;
   #else
    // sin suavizado de bordes propio: se cruzan cuatro vecinos donde hay contraste
    s=texture(t,u).rgb;vec3 a=texture(t,u+px*vec2(.6,.6)).rgb,e=texture(t,u-px*vec2(.6,.6)).rgb,k=texture(t,u+px*vec2(.6,-.6)).rgb,l=texture(t,u-px*vec2(.6,-.6)).rgb;vec3 r=(a+e+k+l)*.25;vec3 df=abs(s-r)/(s+r+.05);s=mix(s,min(r,vec3(6.)),clamp(max(df.r,max(df.g,df.b))*2.2,0.,.8));
   #endif
    s*=1.-.58*tras;s+=texture(b,u).rgb*.105*(1.-.3*tras);
    s*=1.75;s=mix(s,vec3(dot(s,vec3(.3,.6,.1)))*vec3(.7,.95,1.35),len*.45);s=agx(s);
    s*=1.-dot(c,c)*(.62+len*.7);s=mix(s,vec3(.9,.05,.02)*s.r*1.6,mu*.7);s+=(h(gl_FragCoord.xy+91.)-.5)*gr;o=vec4(s,1.);}`,
  { t: f(null), z: f(null), b: f(null), iv: f(new THREE.Matrix4()), pv: f(new THREE.Matrix4()), tope: f(.026), mb: f(1), uT: f(0), vel: f(0), len: f(0), mu: f(0), gr: f(.026), px: f(new THREE.Vector2()), mal: f([0, 1, 2, 3].map(() => new THREE.Vector4())), malF: f([0, 0, 0, 0]), asp: f(1) }, { defines: { ESTELA: N.estela } });

  const tira = () => { RT?.depthTexture?.dispose(); RT?.dispose(); REF?.dispose(); for (const b of B) b.dispose(); RT = REF = null; B = []; };
  function mide() {
    tira(); N = NIV[ctx.calidad]; const d = R.getDrawingBufferSize(new THREE.Vector2()); W = Math.max(2, d.x); H = Math.max(2, d.y);
    RT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: N.msaa, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
    REF = N.espejo && U ? new THREE.WebGLRenderTarget(W * N.espejo | 0, H * N.espejo | 0, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }) : null;
    let w = W, h = H; for (let i = 0; i <= N.pisos; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); B.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false })); }
    if (fin.defines.ESTELA !== N.estela) { fin.defines.ESTELA = N.estela; fin.needsUpdate = true; }
    fin.uniforms.px.value.set(1 / W, 1 / H); if (U) { U.uRes.value.set(W, H); U.tRef.value = REF?.texture || null; } ant = false;
  }

  // ---------- espejo del piso ----------
  const rc = new THREE.PerspectiveCamera(), ESP = new THREE.Matrix4(), VOLTEA = new THREE.Matrix4().makeScale(1, -1, 1), pl = new THREE.Plane(), vq = new THREE.Vector4(), qq = new THREE.Vector4(), NEGRO = new THREE.Color(0);
  rc.matrixAutoUpdate = rc.matrixWorldAutoUpdate = false;
  function espejo() {
    const y = mun.piso(), k = mun.fuerza(); if (k <= .001 || cam.position.y < y + .05) { U.uRef.value = 0; return; }
    ESP.makeScale(1, -1, 1); ESP.elements[13] = 2 * y; // simetría respecto del piso
    rc.matrixWorld.multiplyMatrices(ESP, cam.matrixWorld).multiply(VOLTEA); rc.matrixWorldInverse.copy(rc.matrixWorld).invert();
    // el plano de recorte pasa por el piso: lo de abajo no aparece en el reflejo
    rc.projectionMatrix.copy(cam.projectionMatrix); pl.setComponents(0, 1, 0, -y + .01).applyMatrix4(rc.matrixWorldInverse); vq.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = rc.projectionMatrix.elements;
    qq.set((Math.sign(vq.x) + e[8]) / e[0], (Math.sign(vq.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); vq.multiplyScalar(2 / vq.dot(qq)); e[2] = vq.x; e[6] = vq.y; e[10] = vq.z + 1; e[14] = vq.w; rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();
    U.uRef.value = 0; const t = U.tRef.value; U.tRef.value = null; mun.espejo(true); mano(false);
    R.setRenderTarget(REF); R.setClearColor(NEGRO, 1); R.clear(); R.render(escena, rc); mano(true); mun.espejo(false); U.tRef.value = t; U.uRef.value = k;
  }
  /* La espada y las manos cuelgan de la cámara: no van en el reflejo. */
  const ocultos = []; function mano(si) { if (!si) { ocultos.length = 0; for (const h of cam.children) if (h.visible) { ocultos.push(h); h.visible = false; } } else for (const h of ocultos) h.visible = true; }

  const PV = new THREE.Matrix4(), PA = new THREE.Matrix4(); const mira = new THREE.Vector3(), miraA = new THREE.Vector3(); let ant = false, dt = .016, muere = 0;
  const pm = new THREE.Vector3(), cerca = [{}, {}, {}, {}];
  function rivales(e, u) { // los cuatro más cercanos que se ven de frente
    const F = u.malF.value, k = 1 / Math.tan(cam.fov * Math.PI / 360); let n = 0; u.asp.value = W / H;
    for (const m of e.malos || []) {
      if (!m.vivo) continue; const d = Math.hypot(m.x - cam.position.x, m.z - cam.position.z); if (d > 42) continue;
      let i = Math.min(n, 4); while (i > 0 && cerca[i - 1].d > d) i--; if (i > 3) continue;
      const c = cerca.splice(3, 1)[0]; c.m = m; c.d = d; cerca.splice(i, 0, c); n = Math.min(4, n + 1);
    }
    for (let i = 0; i < 4; i++) { F[i] = 0; if (i >= n) continue; const { m, d } = cerca[i], h = m.tipo === 'mastin' ? .6 : 1.05; pm.set(m.x, m.y + h, m.z).applyMatrix4(cam.matrixWorldInverse); const z = -pm.z; if (z < 1) continue; pm.applyMatrix4(cam.projectionMatrix); u.mal.value[i].set(pm.x * .5 + .5, pm.y * .5 + .5, z, Math.min(.6, (h + .35) * k * .5 / z)); F[i] = Math.min(1, (42 - d) / 12) * Math.min(1, z - 1); }
  }
  const pasa = (m, a) => { q.material = m; R.setRenderTarget(a); R.render(FS, FC); };
  return {
    mide, calidad() {}, cuadro(e, d) { dt = Math.min(.1, Math.max(.004, d)); }, reinicia() { ant = false; },
    evento(ev) { if (ev[0] === 'revive') ant = false; },
    pinta(e) {
      if (!RT) mide(); const ac = R.autoClear; R.autoClear = false;
      cam.updateMatrixWorld(); if (REF && mun.piso) espejo(); else if (U) U.uRef.value = 0;
      R.setRenderTarget(RT); R.setClearColor(NEGRO, 1); R.clear(); R.render(escena, cam);
      // resplandor
      let de = RT; for (let i = 0; i < B.length; i++) { baja.uniforms.t.value = de.texture; baja.uniforms.k.value.set(1 / de.width, 1 / de.height); baja.uniforms.p.value = i ? 0 : 1; pasa(baja, B[i]); de = B[i]; }
      for (let i = B.length - 1; i > 0; i--) { sube.uniforms.t.value = B[i].texture; sube.uniforms.k.value.set(.5 / B[i].width, .5 / B[i].height); pasa(sube, B[i - 1]); }
      const u = fin.uniforms, v = Math.hypot(e.vx, e.vz), k = 1 - Math.exp(-dt * 12), quieto = ctx.ajustes?.tranquilo ? .35 : 1;
      PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.iv.value.copy(PV).invert(); u.pv.value.copy(ant ? PA : PV); PA.copy(PV); ant = true;
      u.t.value = RT.texture; u.z.value = RT.depthTexture; u.b.value = B[0].texture; u.mb.value = Math.min(1, .0075 / dt) * quieto; u.uT.value = (u.uT.value + dt) % 97;
      u.vel.value = (Math.min(1, Math.max(0, v - 11) / 14) + (e.dash > 0 ? .5 : 0)) * quieto; u.len.value += ((e.lento ? 1 : 0) - u.len.value) * k; muere = e.muerto ? 1 : muere * Math.exp(-dt * 14); u.mu.value = muere;
      // al girar la vista la estela se acorta: con ella entera se pierde a los enemigos
      cam.getWorldDirection(mira); const giro = Math.acos(Math.min(1, mira.dot(miraA))) / dt; miraA.copy(mira); u.tope.value += ((giro > .8 ? .010 : .024) - u.tope.value) * Math.min(1, dt * 30);
      rivales(e, u); pasa(fin, null);
      if (mun.lluvia) { mun.lluvia.children[0].material.uniforms.tZ.value = RT.depthTexture; R.render(mun.lluvia, cam); }
      R.autoClear = ac;
    },
    suelta() { tira(); g.dispose(); for (const m of [baja, sube, fin]) m.dispose(); },
    partes: { fin, RT: () => RT, REF: () => REF },
  };
}
