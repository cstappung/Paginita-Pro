/* FILO, La Corona: lo que avisa y lo que mata. Cortinas de luz, ondas a ras del
   piso, el campo del Plomo, el lazo de los gemelos, dónde se va a caer al darse
   vuelta y el polvo de oro. Las cantidades son fijas: en carrera no se crea nada.
   Rojo coral = hiere. Oro = ahora. Celeste = se puede. */
import * as THREE from 'three';
import reglas from '../../../../../juegos/club/filo/zonas/corona.motor.js';
import { GLSL } from './luz.js';

const C = reglas.C, NC = 7, NO = 7, NL = 3, NP = 3;

export function crea(ctx, U, raiz, zona) {
  const { escena } = ctx, cosas = [], todo = new THREE.Group(), mio = new THREE.Group(); raiz.add(todo); escena.add(mio); mio.visible = false;   // `todo` gira con el mundo; `mio` va en las coordenadas del motor
  const suma = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending };
  const VS = `varying vec3 vL;varying vec2 vU;varying float vD;void main(){vL=position;vU=uv;vec4 w=modelMatrix*vec4(position,1.);vD=length(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const mat = (fs, un = {}, o = {}) => { const m = new THREE.ShaderMaterial({ ...suma, uniforms: { ...U, ...un }, vertexShader: VS, fragmentShader: GLSL + 'varying vec3 vL;varying vec2 vU;varying float vD;' + fs, ...o }); cosas.push(m); return m; };
  const f = v => ({ value: v }), pon = (g, m, donde) => { const q = new THREE.Mesh(g, m); q.visible = false; q.frustumCulled = false; q.renderOrder = 4; donde.add(q); return q; }, guarda = g => { cosas.push(g); return g; };

  // ---------- cortinas de luz ----------
  const gC = guarda(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0)), cortinas = Array.from({ length: NC }, () => { const u = { k: f(1), an: f(14) }; const q = pon(gC, mat(`uniform float k,an;void main(){float x=(vU.x-.5)*an,y=vU.y;float i=floor(x*3.),h=azar(vec2(i,3.));float s=fract(y*.8+uT*(.5+h)+h*7.),v=.35+.65*smoothstep(.0,.35,s)*smoothstep(1.,.6,s);float hi=exp(-pow(fract(x*3.)-.5,2.)*18.);
      float b=exp(-abs(y-.985)*90.)*3.5+exp(-(1.-y)*7.)*.5,pie=exp(-y*16.)*1.6,la=exp(-abs(abs(x)-an*.5+.06)*20.)*2.;float cerca=smoothstep(1.,7.,vD);float a=(hi*v*.8+.16)*(.45+.55*cerca)+b+pie+la;vec3 c=mix(vec3(1.7,.20,.12),vec3(2.4,.95,.35),clamp(b*.4+hi*v*.3,0.,1.));gl_FragColor=vec4(c*a*k,1.);}`, u), todo); q.u = u; return q; });
  // el velo que tapa un poco detrás: sin él, de día, la cortina no se vería
  const veloC = cortinas.map(() => pon(gC, mat(`void main(){gl_FragColor=vec4(.10,.012,.02,.42*smoothstep(.0,.05,vU.y));}`, {}, { blending: THREE.NormalBlending }), todo)); for (const q of veloC) q.renderOrder = 3;

  // ---------- ondas ----------
  const gA = (() => { const N = 96, p = [], u = [], ix = []; const fila = [[.90, .0, 0], [1, .0, .5], [1, 1, 1]]; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; for (const [r, y, v] of fila) { p.push(Math.sin(a) * r, y, -Math.cos(a) * r); u.push(i / N, v); } } for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return guarda(g); })();
  const ondas = Array.from({ length: NO }, () => { const u = { k: f(1), arco: f(new THREE.Vector2()), rr: f(1) }; const q = pon(gA, mat(`uniform float k,rr;uniform vec2 arco;void main(){vec2 d=normalize(vL.xz);float c=1.;if(dot(arco,arco)>.1)c=smoothstep(.70,.76,dot(d,arco));float h=clamp(vU.y*2.-1.,0.,1.),p=clamp(vU.y*2.,0.,1.);float n=.7+.3*sin(vU.x*rr*160.+uT*30.);float a=vU.y>.5?(pow(1.-h,1.6)*1.8+exp(-h*22.)*3.+exp(-abs(h-.96)*30.)*1.4)*n:pow(p,3.)*1.6;gl_FragColor=vec4(vec3(2.6,.62,.20)*a*c*k,1.);}`, u), todo); q.u = u; return q; });

  // ---------- campo del Plomo y aviso del golpe ----------
  const gD = guarda(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2)), campos = Array.from({ length: NP }, () => { const u = { ap: f(0), k: f(1) }; const q = pon(gD, mat(`uniform float ap,k;void main(){float r=length(vL.xz),a=atan(vL.x,vL.z);if(r>1.)discard;float R=r*${C.ploOnda.toFixed(1)},c=${C.ploR.toFixed(1)};
      float cae=fract(R*.42+uT*.75),in6=smoothstep(c+.05,c-.05,R);float l=pow(cae,6.)*in6*(.25+.75*R/c)+exp(-abs(R-c)*16.)*1.4+in6*.05*(1.+sin(a*24.+R*2.));vec3 col=vec3(.42,.22,1.25)*l;
      float av=smoothstep(ap*10.+.05,ap*10.-.05,R)*ap;col+=vec3(2.2,.34,.12)*(av*(.10+.12*ap)+exp(-abs(R-ap*10.)*7.)*ap*1.3+exp(-abs(R-9.95)*18.)*step(.01,ap)*.9);gl_FragColor=vec4(col*k,1.);}`, u), mio); q.u = u; q.renderOrder = 2; return q; });

  // ---------- lazo de los gemelos ----------
  const gL = guarda(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, .5, 0)), lazos = Array.from({ length: NL }, () => { const u = { sube: f(0), k: f(1) }; const q = pon(gL, mat(`uniform float sube,k;void main(){float y=vL.y,a=vU.x*6.283;float h=pow(.5+.5*sin(a*2.+y*22.-uT*7.),6.)+pow(.5+.5*sin(-a*2.+y*17.-uT*5.),8.);vec3 c=vec3(.20,.75,1.1)*(.12+h*.8);if(sube>0.){float s=smoothstep(sube+.01,sube-.01,y);c=vec3(2.2,1.2,.35)*(s*(.35+h)+exp(-abs(y-sube)*40.)*3.)+c*.25;}gl_FragColor=vec4(c*k*smoothstep(0.,.04,y)*smoothstep(1.,.96,y),1.);}`, u), mio); q.u = u; return q; });

  // ---------- dónde se va a caer ----------
  const uM = { k: f(0) }, marca = pon(guarda(new THREE.PlaneGeometry(2.6, 2.6).rotateX(Math.PI / 2)), mat(`uniform float k;void main(){vec2 p=(vU-.5)*2.6;float r=length(p),a=atan(p.y,p.x)+uT*.8;float o=exp(-abs(r-.82)*26.)*step(.25,abs(sin(a*2.)))+exp(-abs(r-1.10)*40.)*.5+exp(-r*9.)*.8+exp(-abs(r-(1.2-fract(uT*1.4)*1.1))*16.)*.35;gl_FragColor=vec4(vec3(.35,1.1,1.5)*o*k*1.5,1.);}`, uM), mio); marca.renderOrder = 5;

  // ---------- polvo de oro ----------
  const NM = 220, gP = guarda(new THREE.BufferGeometry()); gP.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: NM * 3 }, () => Math.random()), 3)); const mP = new THREE.ShaderMaterial({ ...suma, uniforms: U, vertexShader: GLSL + `varying float vA;void main(){vec3 t=vec3(26.,13.,34.),o=uOjoD,p=position*t+vec3(uT*.35,-uT*.22+sin(uT*.7+position.x*40.)*.4,uT*.15);p=o+mod(p-o,t)-t*.5;vec4 v=viewMatrix*vec4(der(p),1.);float l=-v.z;vA=smoothstep(.6,2.5,l)*smoothstep(17.,8.,l)*(.55+.45*sin(uT*2.+position.z*90.));gl_Position=projectionMatrix*v;gl_PointSize=clamp(26./l,1.,5.);}`, fragmentShader: GLSL + `varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4((vec3(1.,.72,.34)*.5+uLuz*.22)*smoothstep(.5,.1,r)*vA,1.);}` }); cosas.push(mP); const polvo = new THREE.Points(gP, mP); polvo.frustumCulled = false; todo.add(polvo);

  // ---------- el velo blanco de quien prefiere no rodar ----------
  const velo = document.createElement('div'); velo.style.cssText = 'position:absolute;inset:0;background:#f4efe6;opacity:0;pointer-events:none;z-index:1'; velo.setAttribute('aria-hidden', 'true'); let vA = 0;

  const yo = {}; let tibio = false, visto = 0;
  return {
    ve(si) { mio.visible = todo.visible = si; if (si) ctx.lienzo.after(velo); else velo.remove(); },
    vela(k) { if (Math.abs(k - vA) > .004 || (!k && vA)) { vA = k; velo.style.opacity = k.toFixed(3); } },
    espejo(si) { polvo.visible = !si; marca.oculta = si; if (si) { marca.ya = marca.visible; marca.visible = false; } else marca.visible = !!marca.ya; },
    evento() {}, reinicia() { for (const q of [...cortinas, ...veloC, ...ondas, ...campos, ...lazos, marca]) q.visible = false; visto = 0; },
    cuadro(est, dt, a) {
      if (tibio) return; const v = est.cor, g = est.inf, p = g.puestos.find(q => q.n === g.n), T = est.trazado.tramos;
      // cortinas: solo las del tramo de ahora y el que sigue
      let n = 0; for (const o of g.puestos) { if (o.n < g.n || o.n > g.n + 1) continue; const t = T[o.k]; if (!t.cortinas) continue; const an = t.cajas.reduce((w, c) => c[6].papel === 'losa' || c[6].papel === 'cielo' ? Math.max(w, c[3] - c[0]) : w, 8);
        reglas.cortinas(est, o, t, (c, z, vivo) => { if (n >= NC) return false; if (z > est.z + 6 || z < est.z - 75) return true; const q = cortinas[n], w = veloC[n]; n++; const s = c.cara ? -1 : 1; for (const m of [q, w]) { m.visible = true; m.position.set(o.x, c.cara ? o.y + C.alto : o.y, z); m.scale.set(an, C.corAlto * s, 1); } w.position.z += .03; q.u.an.value = an; q.u.k.value = Math.max(0, vivo) * .9; w.visible = vivo > .6; return true; }); }
      for (; n < NC; n++) cortinas[n].visible = veloC[n].visible = false;
      v.ondas.forEach((o, i) => { const q = ondas[i]; if (!q) return; q.visible = true; const e = 1 - o.r / o.R; q.position.set(o.x, o.y + (o.cara ? -.02 : .02), o.z); q.scale.set(o.r, C.ondaAlto * 1.5 * (o.cara ? -1 : 1), o.r); q.u.k.value = Math.min(1, e * 4) * 1.1; q.u.arco.value.set(o.fx, o.fz); q.u.rr.value = Math.max(1, Math.round(o.r)); }); for (let i = v.ondas.length; i < NO; i++) ondas[i].visible = false;
      let np = 0, nl = 0; est.malos.forEach((m, i) => {
        if (!m.vivo || m.sellado) return; const d = Math.hypot(m.x - est.x, m.z - est.z);
        if (m.tipo === 'plomo' && np < NP && d < 55) { const q = campos[np++]; q.visible = true; q.position.set(m.x, m.inv ? m.y + 2.4 - .03 : m.y + .03, m.z); q.scale.set(C.ploOnda, 1, C.ploOnda); q.u.ap.value = m.estado === 'golpe' ? m.ap : 0; q.u.k.value = (m.inv ? .35 : 1) * Math.min(1, (55 - d) / 15); }
        if (m.tipo === 'gemelo' && m.par >= 0 && nl < NL && d < 55) { const o = est.malos[m.par], ay = m.levanta > 0; if (!o || (!ay && (!o.vivo || i > m.par))) return; const q = lazos[nl++], A = m.y + 1.1, B = ay ? (m.inv ? m.y - 6.3 : m.y + 8.5) : o.y + 1.1; q.visible = true; q.position.set(m.x, A, m.z); q.scale.set(ay ? .22 : .10, B - A, ay ? .22 : .10); q.rotation.z = Math.atan2(-((ay ? o.x : o.x) - m.x), B - A) * 0; q.u.sube.value = ay ? Math.min(1, m.levanta / (C.gemLevanta * 1.0)) : 0; q.u.k.value = Math.min(1, (55 - d) / 20); }
      });
      for (; np < NP; np++) campos[np].visible = false; for (; nl < NL; nl++) lazos[nl].visible = false;
      // la marca: solo si apretar ahora serviría
      let D = null; if (!est.suelo && !est.muerto && reglas.puede(est) && (v.vueltas < 60 || visto > 0)) D = reglas.destino(est); visto += ((D ? 1 : 0) - visto) * Math.min(1, dt * 18); marca.visible = marca.ya = visto > .03; if (D) marca.position.set(D.x, D.y - .04, D.z); uM.k.value = visto;
      for (const b of est.balas) if (b.sigue && !b.fuera && ctx.destellos) { const D2 = ctx.destellos, l = Math.hypot(b.vx, b.vy, b.vz) || 1, k = b.mia ? [.8, 2.2, 3.4] : [3.4, 1.5, .5], w = .85 + .15 * Math.sin(U.uT.value * 31); D2.brillo(b.x, b.y, b.z, .95 * w, ...k, 2.6); D2.brillo(b.x, b.y, b.z, .42, 3.4, 3.0, 2.4, 0); for (let i = 0; i < 4; i++) { const q = i * .55, r = q + .75; D2.hilo(b.x - b.vx / l * r, b.y - b.vy / l * r, b.z - b.vz / l * r, b.x - b.vx / l * q, b.y - b.vy / l * q, b.z - b.vz / l * q, .11 * (1 - i * .22), k[0] * (1 - i * .24), k[1] * (1 - i * .24), k[2] * (1 - i * .24)); } }
    },
    calienta(si) { tibio = si; const o = U.uOjoD.value, d = ctx.camara.getWorldDirection(new THREE.Vector3()), L = [cortinas[0], veloC[0], ondas[0], campos[0], lazos[0], marca]; for (const q of L) { q.visible = si; if (si) { q.position.copy(ctx.camara.position).addScaledVector(d, 7); if (q.parent === todo) q.position.copy(o).add(d.clone().multiplyScalar(7)); } } },
    suelta() { for (const c of cosas) c.dispose(); velo.remove(); escena.remove(mio); },
  };
}
