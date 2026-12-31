/* FILO, «Sin fin»: la compuerta donde termina una zona. Un marco de acero con
   una cortina de luz que no deja ver detrás (al otro lado no hay nada: la zona
   que sigue parte en otro lugar) y un letrero con su nombre y sus metros. Al
   cruzarla queda a la espalda, en la entrada de la zona nueva. */
import * as THREE from 'three';

export function crea(ctx) {
  const { escena } = ctx, G = new THREE.Group(), cosas = [], U = { uT: { value: 0 }, uC: { value: new THREE.Vector3(1, .6, .2) }, uCe: { value: 0 } }; G.visible = false; escena.add(G);
  const guarda = (...x) => { cosas.push(...x); return x[0]; };
  const VS = 'varying vec3 vP;varying vec2 vU;varying float vD;void main(){vP=position;vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}';
  // la cortina: tapa todo y se abre en ondas donde se la va a cruzar
  const cor = guarda(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: `varying vec3 vP;varying float vD;uniform float uT,uCe;uniform vec3 uC;float az(float x){return fract(sin(x*91.7)*4375.85);}
    void main(){float x=vP.x*3.1,i=floor(x),f=fract(x)-.5;float v=.35+az(i)*.9,h=fract(vP.y*.045*(1.+az(i+7.))+uT*v+az(i+3.));float hilo=exp(-f*f*26.)*(.18+pow(h,5.)*1.5);
    float y=smoothstep(0.,1.2,vP.y),b=exp(-vP.y*.9)*.9,q=length(vec2(vP.x,(vP.y-1.6)*1.1)),on=exp(-pow((q-fract(uT*.45)*9.)*1.6,2.))*.35*smoothstep(9.,2.,q);
    vec3 c=uC*(hilo*(.35+.65*y)+b*.5+on+.03)*(1.+uCe*1.6)*exp(-vD*.004);gl_FragColor=vec4(c,1.);}` })), plano = guarda(new THREE.PlaneGeometry(34, 26).translate(0, 7, 0));
  const tela = new THREE.Mesh(plano, cor); G.add(tela);
  // el marco: dos pilares y un dintel de plancha con cantos de neón
  const ace = guarda(new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP,vN;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: `varying vec3 vP,vN;uniform vec3 uC;float ju(float x){return smoothstep(.47,.5,abs(fract(x)-.5));}
    void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float j=max(ju(vP.y*.5),max(ju(vP.x*.42)*step(.5,abs(n.z)),ju(vP.z*.7)*step(.5,abs(n.x))));vec3 b=vec3(.030,.033,.042)*(.6+.5*n.y)+uC*(.05+.16*pow(1.-abs(dot(n,v)),3.));gl_FragColor=vec4(b*(1.-.65*j),1.);}` }));
  const neo = guarda(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: 'uniform vec3 uC;uniform float uT,uCe;void main(){gl_FragColor=vec4(uC*(2.4+uCe*2.),1.);}' }));
  const caja = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(guarda(new THREE.BoxGeometry(w, h, d)), m); q.position.set(x, y, z); G.add(q); return q; };
  for (const s of [-1, 1]) { caja(2.2, 13, 1.6, s * 6.4, 5, .5, ace); caja(.9, 13, 2.2, s * 5.5, 5, .7, ace); caja(.07, 7.2, .07, s * 4.98, 3.6, 1.7, neo); }
  caja(15, 3.4, 1.8, 0, 9.1, .6, ace); caja(10, .07, .07, 0, 7.33, 1.55, neo); caja(9.9, .05, .5, 0, .03, 1.4, neo);
  // el letrero
  const LI = document.createElement('canvas'); LI.width = 1024; LI.height = 256; const X = LI.getContext('2d'), tl = guarda(new THREE.CanvasTexture(LI)), ml = guarda(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, t: { value: tl } }, vertexShader: VS, fragmentShader: 'varying vec2 vU;uniform sampler2D t;uniform vec3 uC;uniform float uT;void main(){float a=texture2D(t,vU).r;vec2 p=fract(vU*vec2(256.,64.))-.5;a*=smoothstep(.62,.2,length(p));gl_FragColor=vec4(mix(uC,vec3(1.),.35)*a*2.6,1.);}' }));
  const letra = new THREE.Mesh(guarda(new THREE.PlaneGeometry(11.6, 2.9)), ml); letra.position.set(0, 9.15, 1.53); G.add(letra);
  let cual = -1;
  function escribe(Z) {
    X.fillStyle = '#000'; X.fillRect(0, 0, 1024, 256); X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle';
    X.font = '900 118px system-ui, sans-serif'; let k = 118; const n = Z.nombre.toUpperCase(); while (X.measureText(n).width > 980 && k > 40) X.font = `900 ${k -= 6}px system-ui, sans-serif`;
    X.fillText(n, 512, 92); X.font = '700 66px system-ui, sans-serif'; X.fillText(Z.desde.toLocaleString('es-CL') + ' m', 512, 202); tl.needsUpdate = true; U.uC.value.set(...(Z.color || [1, .6, .2]));
  }
  let tibio = false;
  return {
    cuadro(est, dt) {
      if (tibio) return; const g = est.inf, T = est.trazado, p = g && g.puestos.find(q => q.ultimo), Z = p && T.zonas[g.zona + 1], de = !Z && g && g.zona ? g.puestos.find(q => !q.zn) : null; G.visible = !!Z || !!de; if (!G.visible) return; U.uT.value = (U.uT.value + dt) % 600;
      if (de) { if (cual !== g.zona) escribe(T.zonas[g.zona]), cual = g.zona; G.position.set(de.x, de.y, de.z + .4); G.rotation.y = Math.PI; U.uCe.value = Math.max(0, 1 - (G.position.z - est.z) / 14); return; }
      if (cual !== g.zona + 1) escribe(Z), cual = g.zona + 1; const t = T.tramos[p.k]; G.rotation.y = 0; G.position.set(p.x + t.sale[0], p.y + t.sale[1], p.z - t.L + 1.5); U.uCe.value = Math.max(0, 1 - (est.z - G.position.z) / 26);
    },
    calienta(si) { tibio = si; G.visible = si; if (si) { G.rotation.y = 0; const c = ctx.camara; G.position.set(c.position.x, c.position.y - 2, c.position.z - 20); } },
    suelta() { escena.remove(G); for (const c of cosas) c.dispose(); },
  };
}
