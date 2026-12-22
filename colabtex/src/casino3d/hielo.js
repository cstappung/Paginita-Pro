/* Pingüinito en 3D: témpanos sobre un mar que se mueve, de noche y con
   aurora. El pingüino salta de uno a otro; el que se rompe se parte en
   pedazos, y él vuelve a flote con su salvavidas (nadie se hunde).
   Qué témpano aguanta lo dice casino-motor.js: aquí llega como
   `aterriza(ok)` y mientras no llega el pingüino aletea en el aire. */
import {
  Scene, Color, Mesh, Group, SphereGeometry, PlaneGeometry, CylinderGeometry, BoxGeometry, ConeGeometry, IcosahedronGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, ShaderMaterial, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial,
  BackSide, DoubleSide, AdditiveBlending, DirectionalLight, HemisphereLight, Sprite, SpriteMaterial, TorusGeometry, PointLight, Fog
} from "three";
import { M, TAU, malla, camara, sigue, suave, limita, mezcla, fovPara, monedas, Lluvia, texBrillo, brillo, neon, lienzo, azar } from "./base.js";
import { pinguino } from "./modelos.js";

const PASO = 3.0, SALTO = 0.5, NIVEL = 0.34;
/* Un témpano: un disco irregular de hielo con nieve encima. Con `trozos`
   sale partido en cuñas, para romperlo. */
function geoTempano(radio, semilla, a0 = 0, a1 = TAU, alto = 0.62) {
  const r = azar(semilla), n = 13, bordes = Array.from({ length: n }, () => 0.86 + r() * 0.26), R = a => { const q = ((a / TAU) % 1 + 1) % 1 * n, i = Math.floor(q), f = q - i; return radio * mezcla(bordes[i % n], bordes[(i + 1) % n], f); };
  const seg = Math.max(4, Math.round((a1 - a0) / TAU * 40)), p = [], ix = [], entera = a1 - a0 > TAU - 0.01;
  const capas = [[0, NIVEL + 0.05], [0.86, NIVEL + 0.04], [0.98, NIVEL - 0.06], [1.04, 0.05], [0.9, -0.3], [0.55, -alto]];
  for (const [k, y] of capas) for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg, q = R(a) * k; p.push(Math.cos(a) * q, y + (k > 0.1 && k < 0.95 ? Math.sin(a * 5) * 0.015 : 0), Math.sin(a) * q); }
  for (let c = 0; c < capas.length - 1; c++) for (let i = 0; i < seg; i++) { const a = c * (seg + 1) + i, b = a + seg + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  if (!entera) for (const i of [0, seg]) for (let c = 1; c < capas.length - 1; c++) { const a = i, b = c * (seg + 1) + i, d = b + seg + 1; if (i) ix.push(a, d, b); else ix.push(a, b, d); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setIndex(ix); const h = g.toNonIndexed(); h.computeVertexNormals(); g.dispose();
  const co = [], q = h.attributes.position; const nieve = new Color(0xffffff), hielo = new Color(0x8fd4f5), hondo = new Color(0x2f86c4), c = new Color();
  for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > NIVEL - 0.03) c.copy(nieve); else if (y > 0) c.copy(hielo).lerp(nieve, y / NIVEL * 0.6); else c.copy(hielo).lerp(hondo, limita(-y * 2)); co.push(c.r, c.g, c.b); }
  h.setAttribute("color", new Float32BufferAttribute(co, 3));
  return h;
}
const mHielo = (o = {}) => new MeshPhysicalMaterial(Object.assign({ vertexColors: true, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.5, flatShading: true, emissive: 0x1b4f7a, emissiveIntensity: 0.25 }, o));
function cartel(txt, modo) {
  const col = { sig: ["#ffc94f", "#3a1f00"], pasado: ["#ffffff30", "#ffffffb0"], meta: ["#e23350", "#fff3dc"], "": ["#0b2f55e0", "#dff3ff"] }[modo];
  const t = lienzo(256, 96, (g, w, h) => { g.fillStyle = col[0]; g.beginPath(); g.roundRect(8, 10, w - 16, h - 20, 38); g.fill(); g.strokeStyle = modo === "sig" ? "#fff3cf" : "#ffffff40"; g.lineWidth = 4; g.stroke(); g.fillStyle = col[1]; g.font = "800 50px 'IBM Plex Sans',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 3); });
  const s = new Sprite(new SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false })); s.scale.set(1.36, 0.51, 1); s.renderOrder = 5; return s;
}

export function escenaHielo({ d, n: casillas, etiquetas, suena, reduce = false }) {
  const esc = new Scene(), cam = camara(36, 0, 4, 10); esc.fog = new Fog(0x2f628c, 24, 95); esc.environmentIntensity = 0.45;
  const tiempo = { value: 0 }, corrida = { value: 0 };
  // el cielo, con la aurora pintada en el mismo sombreador
  esc.add(new Mesh(new SphereGeometry(150, 32, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, uniforms: { t: tiempo }, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float t;varying vec3 p;
      float ola(float x,float s){return sin(x*2.1+s)*.5+sin(x*4.7-s*1.3)*.25+sin(x*9.1+s*.7)*.12;}
      void main(){float y=p.y;vec3 q=mix(vec3(.03,.14,.24),vec3(.008,.03,.11),smoothstep(-.02,.26,y));q=mix(q,vec3(.002,.005,.03),smoothstep(.25,.9,y));
      float a=atan(p.x,-p.z);
      for(int i=0;i<3;i++){float f=float(i);float c=.085+.075*f+ola(a*1.4+f*1.7,t*.16+f*2.)*.055;float d=y-c;float v=smoothstep(-.012,.012,d)*exp(-max(d,0.)*(9.-f*1.6));float r=.62+.38*sin(a*46.+ola(a*3.,t*.5)*7.+f*3.);
      vec3 k=mix(vec3(.1,1.,.62),mix(vec3(.2,.55,1.),vec3(.85,.3,1.),f*.5),clamp(d*4.5,0.,1.));q+=k*v*r*(.42-.09*f);}
      gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}` })));
  const r = azar(4), ep = []; for (let i = 0; i < 420; i++) { const a = r() * TAU, y = 0.12 + r() * 0.88, q = Math.sqrt(1 - y * y); ep.push(Math.cos(a) * q * 140, y * 140, Math.sin(a) * q * 140); }
  const eg = new BufferGeometry(); eg.setAttribute("position", new Float32BufferAttribute(ep, 3)); esc.add(new Points(eg, new PointsMaterial({ map: texBrillo(), color: 0xeaf6ff, size: 2.0, transparent: true, opacity: 0.9, depthWrite: false, blending: AdditiveBlending, fog: false })));
  esc.add(new HemisphereLight(0x8cc8ff, 0x0c3558, 0.75));
  const lunaL = new DirectionalLight(0xfff0d8, 1.7); lunaL.position.set(-5, 11, 8); lunaL.castShadow = true; lunaL.shadow.mapSize.set(1024, 1024); const sc = lunaL.shadow.camera; sc.left = -9; sc.right = 13; sc.top = 9; sc.bottom = -9; lunaL.shadow.bias = -0.0008; lunaL.shadow.normalBias = 0.03; lunaL.shadow.radius = 4; esc.add(lunaL, lunaL.target);
  const verde = new DirectionalLight(0x4dffb8, 1.1); verde.position.set(4, 6, -12); esc.add(verde);
  // el mar
  const mar = new Mesh(new PlaneGeometry(260, 190, 1, 1), new ShaderMaterial({
    transparent: false, fog: false, uniforms: { t: tiempo, dx: corrida },
    vertexShader: "varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
    fragmentShader: `uniform float t;varying vec3 w;
      vec2 g(vec2 p){vec2 s=vec2(0.);float a=.5;for(int i=0;i<5;i++){float f=float(i);vec2 d=vec2(cos(f*2.4+.6),sin(f*2.4+.6));float q=dot(p,d)*(1.1+f*.85)+t*(.9+f*.33);s+=d*cos(q)*a;a*=.72;p+=s*.12;}return s;}
      void main(){vec3 v=normalize(cameraPosition-w);float di=length(cameraPosition-w);float k=1./(1.+di*.035);vec2 e=g(w.xz*1.05)*.16*k;vec3 n=normalize(vec3(-e.x,1.,-e.y));
      float f=pow(1.-max(dot(n,v),0.),4.);vec3 R=reflect(-v,n);
      vec3 hondo=mix(vec3(.002,.018,.055),vec3(.006,.075,.13),clamp(.5+e.x*3.,0.,1.));
      vec3 ci=mix(vec3(.025,.12,.2),vec3(.006,.022,.09),smoothstep(0.,.45,R.y));float au=exp(-pow((R.y-.3+sin(R.x*5.+t*.2)*.06)*7.,2.));ci+=vec3(.05,.62,.38)*au*.55;
      vec3 q=mix(hondo,ci,clamp(f*1.1+.08,0.,1.));vec3 L=normalize(vec3(-5.,11.,-18.));q+=vec3(1.,.93,.8)*pow(max(dot(R,L),0.),220.)*1.3;
      q=mix(q,vec3(.026,.12,.2),smoothstep(26.,95.,di));gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}` }));
  mar.rotation.x = -Math.PI / 2; mar.position.z = -50; esc.add(mar);
  // los montes de hielo del fondo
  const lejos = new Group(); esc.add(lejos);
  for (let i = 0; i < 22; i++) { const h = 3 + r() * 9, g = new ConeGeometry(2.5 + r() * 5, h, 5 + (r() * 3 | 0), 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setXYZ(j, p.getX(j) * (0.8 + r() * 0.4), p.getY(j), p.getZ(j) * (0.8 + r() * 0.4)); const q = g.toNonIndexed(); q.computeVertexNormals(); g.dispose(); const m = malla(q, new MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.7, flatShading: true, envMapIntensity: 0.3 }), i * 9.5 - 60, h * 0.36, -34 - r() * 20, lejos, false); m.rotation.y = r() * 3; }
  // la nieve
  const NC = 260, np = new Float32Array(NC * 3), nq = Array.from({ length: NC }, () => ({ x: r() * 34 - 14, y: r() * 14 - 1, z: r() * 22 - 13, v: 0.5 + r() * 0.8, f: r() * 6 }));
  const ng = new BufferGeometry(); ng.setAttribute("position", new Float32BufferAttribute(np, 3)); const nieve = new Points(ng, new PointsMaterial({ map: texBrillo(), color: 0xffffff, size: 0.17, transparent: true, opacity: 0.85, depthWrite: false })); nieve.frustumCulled = false; esc.add(nieve);

  const pista = new Group(); esc.add(pista);
  let tem = [], signos = [], n = 0, jugando = false, mov = null, rompe = null, fiesta = 0, aplasta = 0, aspecto = 1.6, final = null, tieneMeta = null, camX = 0, camY = 0;
  const tam = i => (i === 0 ? 1.55 : i === casillas ? 1.65 : (1.12 - 0.34 * d) * (1 - 0.01 * i));
  const zDe = i => (i === 0 || i === casillas ? 0 : Math.sin(i * 2.4) * 0.35);
  const bob = (i, t) => Math.sin(t * 1.5 + i * 1.3) * 0.07;
  const pin = pinguino({ bufanda: 0xe0342f, salvavidas: true }); esc.add(pin);
  const salpica = new Lluvia(new SphereGeometry(0.06, 8, 6), new MeshPhysicalMaterial({ color: 0xcdefff, roughness: 0.05, clearcoat: 1, emissive: 0x3a86b8, emissiveIntensity: 0.5 }), 120, { g: -13 }), polvo = new Lluvia(new SphereGeometry(0.045, 6, 5), M.mate(0xffffff, { emissive: 0x88aacc, emissiveIntensity: 0.4 }), 80, { g: -7 }), oro = monedas(90, 0.13, { g: -12 }); esc.add(salpica, polvo, oro);
  const ondas = []; for (let i = 0; i < 5; i++) { const o = new Mesh(new TorusGeometry(1, 0.03, 6, 48), new MeshBasicMaterial({ color: 0xdff5ff, transparent: true, opacity: 0, depthWrite: false, fog: false })); o.rotation.x = -Math.PI / 2; o.userData.t = 9; esc.add(o); ondas.push(o); }
  const onda = (x, z) => { const o = ondas.reduce((a, b) => (b.userData.t > a.userData.t ? b : a)); o.userData.t = 0; o.position.set(x, 0.03, z); };
  const guia = new PointLight(0xffc75a, 0, 5, 1.6); esc.add(guia); const aura = brillo(0xffc75a, 3.4, 0); esc.add(aura);

  function limpia(g) { g.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map && !m.map.compartida) m.map.dispose(); m.dispose(); } }); pista.remove(g); }
  function arma() {
    for (const g of [...pista.children]) limpia(g);
    tem = []; signos = [];
    for (let i = 0; i <= casillas; i++) {
      const g = new Group(), k = tam(i); g.position.set(i * PASO, 0, zDe(i)); malla(geoTempano(k, 30 + i * 17 + Math.round(d * 100)), mHielo(), 0, 0, 0, g); pista.add(g); tem.push(g);
      if (i === 0) { // la orilla: un iglú
        const ig = new Group(); ig.position.set(-1.7, NIVEL - 0.1, -1.5); const nb = M.mate(0xeaf7ff, { flatShading: true, emissive: 0x2b6aa0, emissiveIntensity: 0.18 }); malla(new IcosahedronGeometry(1.35, 2), nb, 0, 0.1, 0, ig); const b = malla(new CylinderGeometry(0.55, 0.55, 0.9, 16, 1, false), nb, 0.72, 0.12, 0.82, ig); b.rotation.set(Math.PI / 2, 0, -0.72); const p = malla(new SphereGeometry(0.42, 18, 12), M.luz(neon("#ffb050", 1.5)), 0.98, 0.12, 1.12, ig, false); p.scale.z = 0.4; p.rotation.y = 0.72; g.add(ig); malla(geoTempano(2.7, 8), mHielo(), -2.1, -0.04, -1.1, g);
      }
      if (i === casillas) { // la meta: un cofre y su bandera
        const c = new Group(); c.position.set(0.55, NIVEL, -0.55); malla(new BoxGeometry(0.95, 0.5, 0.62), M.madera(), 0, 0.25, 0, c); for (const x of [-0.3, 0.3]) malla(new BoxGeometry(0.09, 0.53, 0.66), M.laton(), x, 0.26, 0, c); const t = malla(new CylinderGeometry(0.31, 0.31, 0.95, 24, 1, false, 0, Math.PI), M.madera(), 0, 0.52, -0.3, c); t.geometry.rotateZ(Math.PI / 2); t.geometry.translate(0, 0, 0.3); t.rotation.x = -0.9; for (let q = 0; q < 16; q++) { const m = malla(new CylinderGeometry(0.11, 0.11, 0.03, 16), M.oro({ emissive: 0x7a4a00 }), (r() - 0.5) * 0.75, 0.5 + r() * 0.12, (r() - 0.5) * 0.42, c); m.rotation.set(r() * 1.2, 0, r() * 1.2); } g.add(c); c.add(Object.assign(brillo(0xffc95a, 2.4, 0.5), {})); c.children[c.children.length - 1].position.y = 0.7;
        malla(new CylinderGeometry(0.03, 0.03, 2.1, 8), M.laton(), -0.85, NIVEL + 1, -0.6, g); tieneMeta = malla(new PlaneGeometry(0.95, 0.55, 8, 1), new MeshStandardMaterial({ color: 0xe23350, side: DoubleSide, roughness: 0.7 }), -0.38, NIVEL + 1.75, -0.6, g);
      }
    }
    pintaSignos(true);
  }
  let firma = "";
  function pintaSignos(fuerza) {
    const f = n + ":" + jugando + ":" + casillas + ":" + d; if (f === firma && !fuerza) return; firma = f;
    for (const s of signos) limpia(s);
    signos = etiquetas.map((t, k) => { const i = k + 1, modo = i <= n ? "pasado" : i === n + 1 && jugando ? "sig" : i === casillas ? "meta" : "", s = cartel(t, modo); s.userData = { i, sig: modo === "sig", pasado: i <= n }; pista.add(s); return s; });
    tem.forEach((g, i) => { const m = g.children[0].material; m.emissive.set(i > 0 && i <= n ? 0xc98a1a : 0x1b4f7a); m.emissiveIntensity = i > 0 && i <= n ? 0.42 : 0.25; });
  }
  function restaura() { if (final) { limpia(final.g); tem[final.i].visible = true; final = null; } pin.flota.visible = false; }
  const e = {
    escena: esc, camara: cam, flor: 0.36, expo: 1.12,
    mide(w, h) { aspecto = w / h; cam.fov = fovPara(11.5, aspecto < 1 ? 2.7 : 4.6, 3.3, aspecto); },
    coloca(nn, dd, cas, etq, activo) { restaura(); d = dd; n = nn; jugando = activo; mov = rompe = null; fiesta = 0; const cambia = cas !== casillas || etq !== etiquetas; casillas = cas; etiquetas = etq; if (cambia || dd !== e.dd) arma(); e.dd = dd; pintaSignos(true); },
    juega(si) { jugando = si; pintaSignos(); },
    salta(desde) { mov = { desde, t: 0, ok: null }; aplasta = 0; },
    aterriza(ok) { if (mov) mov.ok = ok; },
    vuelve() { mov = null; },
    celebra(pago) { fiesta = 0.001; jugando = false; pintaSignos(); suena("cobra", pago >= 2000 ? 5 : pago >= 500 ? 4 : 2); oro.lanza(n * PASO, 1.6, 0.4, reduce ? 14 : 70, { v: 3, sube: 7.5, vida: 1.9 }); },
    anima(dt, t) {
      tiempo.value = t;
      let x = n * PASO, y = NIVEL + bob(n, t), z = zDe(n), an = { aletas: 0.05, ojos: (t % 3.4) < 0.12 ? 0.1 : 1, ladea: Math.sin(t * 1.3) * 0.025, sq: aplasta }, gira = 0.95, hunde = 0;
      aplasta = Math.max(0, aplasta - dt * 4.5);
      if (mov) {
        mov.t += dt; const q = Math.min(1, mov.t / SALTO), i = mov.desde; x = mezcla(i, i + 1, q) * PASO; z = mezcla(zDe(i), zDe(i + 1), q); y = NIVEL + 4 * 1.75 * q * (1 - q); gira = 1.4;
        an = { aletas: 0.3 + 0.7 * Math.sin(q * Math.PI), sq: q < 0.12 ? 0.7 * (1 - q / 0.12) : -0.3 * Math.sin(q * Math.PI), mira: [0.4, -0.4] };
        if (q >= 1) {
          // en el aire mientras llega la respuesta: aletea sobre el hielo
          if (mov.ok === null) { y = NIVEL + 0.32 + Math.sin(t * 20) * 0.05; an = { aletas: 0.7 + 0.3 * Math.sin(t * 34), ladea: Math.sin(t * 18) * 0.12, mira: [0, -1] }; }
          else if (mov.ok) { n = i + 1; mov = null; aplasta = 0.9; suena("aterriza", n); polvo.lanza(n * PASO, NIVEL + 0.05, zDe(n), 16, { v: 2.2, sube: 2, vida: 0.7 }); pintaSignos(); y = NIVEL + bob(n, t); an.aletas = 0.4; an.sq = 0.9; }
          else { rompe = { i: i + 1, t: 0 }; mov = null; jugando = false; suena("cruje"); const g = new Group(), k = tam(i + 1); g.position.copy(tem[i + 1].position); [[0, 2.2], [2.2, 4.3], [4.3, TAU]].forEach(([a, b], q2) => { const m = malla(geoTempano(k, 30 + (i + 1) * 17 + Math.round(d * 100), a, b), mHielo(), 0, 0, 0, g); m.userData = { a: (a + b) / 2, w: q2 }; }); pista.add(g); tem[i + 1].visible = false; final = { g, i: i + 1 }; pintaSignos(); polvo.lanza(x, NIVEL, z, 24, { v: 2.6, sube: 2.4, vida: 0.8 }); }
        }
      }
      if (rompe) {
        rompe.t += dt; const c = Math.max(0, rompe.t - 0.32); x = rompe.i * PASO; z = zDe(rompe.i); gira = 0.8;
        for (const m of final.g.children) { const a = m.userData.a, s = suave(c * 1.3); m.position.set(Math.cos(a) * s * 0.75, -s * 0.12 + Math.sin(t * 1.7 + a) * 0.04, Math.sin(a) * s * 0.75); m.rotation.set(Math.sin(a) * -0.55 * s, 0, Math.cos(a) * 0.55 * s); }
        if (!c) { y = NIVEL + Math.sin(t * 50) * 0.02; an = { aletas: 1, mira: [0, -1], ladea: Math.sin(t * 44) * 0.08 }; }
        else if (c < 0.9) { y = NIVEL + 0.5 * c - 7.5 * c * c; an = { aletas: 1, mira: [0, 1] }; hunde = 1; if (y < -0.2 && !rompe.agua) { rompe.agua = true; suena("chapuzon"); onda(x, z); salpica.lanza(x, 0.1, z, reduce ? 20 : 90, { v: 3.2, sube: 6.5, vida: 1.1 }); } }
        else { if (!rompe.flota) { rompe.flota = true; pin.flota.visible = true; onda(x, z); salpica.lanza(x, 0.1, z, 26, { v: 2, sube: 3, vida: 0.7 }); } const q = suave((c - 0.9) * 2.2); y = mezcla(-2, -0.62, q) + Math.sin(t * 2.2) * 0.06; an = { aletas: 0.75 + 0.1 * Math.sin(t * 24), triste: true, ladea: Math.sin(t * 1.9) * 0.1 }; if (Math.random() < dt * 1.3) onda(x, z); }
      }
      if (fiesta) { fiesta += dt; const k = Math.max(0, 1 - fiesta / 2.6); y += Math.abs(Math.sin(fiesta * 7)) * 0.7 * k; gira = 0.5 + Math.sin(fiesta * 3.5) * 0.7 * k; an = { aletas: 0.6 + 0.4 * Math.sin(fiesta * 15), feliz: true, ladea: Math.sin(fiesta * 7) * 0.1 * k }; }
      void hunde;
      pin.position.set(x, y, z); pin.rotation.y = sigue(pin.rotation.y, gira, 8, dt); pin.anima(an); if (pin.punta) pin.punta.rotation.set(-0.1 + Math.sin(t * 3) * 0.06 - (mov ? 0.7 : 0), 0, 0.1);
      tem.forEach((g, i) => { g.position.y = bob(i, t) - (i === n && aplasta ? aplasta * 0.12 : 0); g.rotation.z = Math.sin(t * 1.1 + i) * 0.02; g.visible = !(final && final.i === i) && Math.abs(g.position.x - camX) < 26; });
      for (const s of signos) { const i = s.userData.i, k = s.userData.sig ? 1.18 + 0.07 * Math.sin(t * 6) : 1; s.position.set(i * PASO, NIVEL + (i <= n ? 1.0 : 1.25) + bob(i, t) + (i === casillas ? 0.5 : 0), zDe(i)); s.scale.set(1.36 * k, 0.51 * k, 1); s.visible = i !== n && Math.abs(s.position.x - camX) < 16 && !(rompe && rompe.i === i); }
      const sig = jugando && n < casillas; guia.position.set((n + 1) * PASO, NIVEL + 0.9, zDe(n + 1) + 0.5); guia.intensity = sigue(guia.intensity, sig ? 7 : 0, 6, dt); aura.position.set((n + 1) * PASO, NIVEL + 0.1, zDe(n + 1)); aura.material.opacity = sigue(aura.material.opacity, sig ? 0.3 + 0.1 * Math.sin(t * 4) : 0, 6, dt);
      if (tieneMeta) { const p = tieneMeta.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 5 + p.getX(i) * 6) * 0.07 * (p.getX(i) + 0.5)); p.needsUpdate = true; }
      for (const o of ondas) { o.userData.t += dt; const q = o.userData.t / 1.7; o.visible = q < 1; if (q < 1) { o.scale.setScalar(0.6 + q * 3.2); o.material.opacity = 0.55 * (1 - q); } }
      // la cámara va al costado, un poco adelante
      camX = sigue(camX, x, 3.2, dt); camY = sigue(camY, mov ? 0.25 : 0, 3, dt); const q = e.raton || { sx: 0, sy: 0 }, alto = aspecto < 1;
      const A = alto ? -0.62 : -0.2 + q.sx * 0.12, ade = alto ? 1.7 : 2.6, D = 11.5;
      cam.position.set(camX + ade + Math.sin(A) * D * 0.94, 2.5 + camY - q.sy * 0.4, Math.cos(A) * D * 0.94); cam.lookAt(camX + ade, 1.55 + camY, 0);
      lunaL.position.set(camX - 5, 11, 8); lunaL.target.position.set(camX + 1.5, 0, 0); mar.position.x = camX; lejos.position.x = camX * 0.82;
      nq.forEach((c, i) => { c.y -= c.v * dt; if (c.y < -0.2) c.y += 13; let xx = (c.x - camX * 0.8) % 34; if (xx < -14) xx += 34; ng.attributes.position.setXYZ(i, camX + xx + Math.sin(t + c.f) * 0.3, c.y, c.z); }); ng.attributes.position.needsUpdate = true;
      salpica.anima(dt); polvo.anima(dt); oro.anima(dt);
    }
  };
  e.dd = d; arma(); pin.rotation.y = 0.95;
  return e;
}
