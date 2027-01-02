/* Lo que se ve: la escena, los jugadores, la pelota, las cámaras y las repeticiones.

   Recibe fotos del estado del motor (`tic`) y dibuja entre una y otra. Nunca
   decide nada: si se borra este archivo, el partido es el mismo. Las
   repeticiones son las mismas fotos pasadas de nuevo, más lento y desde otro
   lado, así que siempre muestran lo que de verdad ocurrió. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { creaEstadio, ambiente, SOL, sombraContacto } from "./estadio.js";
import { Tenista } from "./tenista.js";
import { creaPelota } from "./raqueta.js";
import M from "../../../juegos/club/tenis/motor.js";

const DT = M.DT, V = (x, y, z) => new THREE.Vector3(x, y, z), mez = (a, b, k) => a + (b - a) * k, lim = (x, a, b) => Math.max(a, Math.min(b, x));
const HIST = 60 * 9;

/* el revelado: la misma curva de cine de Blender (AgX), con un poco más de color y las orillas algo más oscuras */
const REVELADO = { uniforms: { tDiffuse: { value: null }, expo: { value: 1 }, vin: { value: .22 }, t: { value: 0 } }, vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float expo,vin,t;
  vec3 agx(vec3 v){ const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104); v=A*v; v=clamp((log2(max(v,vec3(1e-10)))+12.47393)/16.5,0.,1.); vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232; float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.42)); v=l+(v-l)*1.3; const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return clamp(B*v,0.,1.); }
  void main(){ vec3 c=agx(texture2D(tDiffuse,u).rgb*expo); vec2 d=u-.5; c*=1.-vin*smoothstep(.15,.75,dot(d,d)*1.6); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+t)*43758.5453)-.5)/190.; gl_FragColor=vec4(c,1.); }` };

export async function creaMundo(lienzo, op = {}) {
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: !!op.foto });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = true;
  const E = new THREE.Scene(), cam = [new THREE.PerspectiveCamera(40, 1, .1, 260), new THREE.PerspectiveCamera(40, 1, .1, 260)];
  let cal = op.calidad ?? 2, comp = null, ancho = 2, alto = 2, dos = false;
  const est = await creaEstadio(op.base || "", { piso: op.piso }); E.add(est.grupo); E.environment = ambiente(R, est);
  const sol = new THREE.DirectionalLight(new THREE.Color(1, .9, .76), 5.0); sol.position.copy(SOL).multiplyScalar(40); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -16.5, right: 16.5, top: 11.5, bottom: -11.5, near: 15, far: 65 }); sol.shadow.bias = -.0003; sol.shadow.normalBias = .04; sol.shadow.radius = 2.2; E.add(sol, sol.target);

  const pel = creaPelota(), jug = [null, null, null, null]; E.add(pel); pel.visible = false;
  const sombraPel = sombraContacto(.24, .24, .7); sombraPel.visible = false; E.add(sombraPel);   // dice dónde va a picar
  /* y una mancha chica y oscura bajo cada zapatilla: es lo que de verdad «pega» el pie al suelo.
     Se apaga y se achica cuando el pie se levanta. */
  const suelas = jug.map(() => [0, 1].map(() => { const s = sombraContacto(.56, .62, .9); s.material = s.material.clone(); s.visible = false; E.add(s); return s; }));
  const _pie = new THREE.Vector3();
  const pies = jug.map(() => { const s = sombraContacto(1.15, .95, .55); s.visible = false; E.add(s); return s; });   // sombra bajo cada jugador
  // la estela: una cinta que mira a la cámara
  const NE = 9, gE = new THREE.BufferGeometry(), pE = new Float32Array(NE * 6), aE = new Float32Array(NE * 2), iE = []; for (let i = 0; i < NE - 1; i++) iE.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); for (let i = 0; i < NE; i++) aE[i * 2] = aE[i * 2 + 1] = 1 - i / (NE - 1);
  gE.setAttribute("position", new THREE.BufferAttribute(pE, 3)); gE.setAttribute("a", new THREE.BufferAttribute(aE, 1)); gE.setIndex(iE); const uE = { c: { value: new THREE.Color(.9, 1, .35) }, k: { value: 0 } };
  const estela = new THREE.Mesh(gE, new THREE.ShaderMaterial({ uniforms: uE, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "attribute float a; varying float v; void main(){ v=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying float v; uniform vec3 c; uniform float k; void main(){ gl_FragColor=vec4(c,v*v*.6*k); }" })); estela.frustumCulled = false; E.add(estela); const rastro = [];
  // polvo del bote
  const NP = 60, gP = new THREE.BufferGeometry(), pP = new Float32Array(NP * 3).fill(-9), sP = new Float32Array(NP), polvo = []; gP.setAttribute("position", new THREE.BufferAttribute(pP, 3)); gP.setAttribute("s", new THREE.BufferAttribute(sP, 1)); const uP = { c: { value: new THREE.Color(.7, .7, .7) } };
  const nube = new THREE.Points(gP, new THREE.ShaderMaterial({ uniforms: uP, transparent: true, depthWrite: false, vertexShader: "attribute float s; varying float v; void main(){ v=s; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=(26.+70.*(1.-s))/max(1.,-p.z)*6.*.16; gl_Position=projectionMatrix*p; }", fragmentShader: "varying float v; uniform vec3 c; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c,smoothstep(.5,.05,d)*v*.34); }" })); nube.frustumCulled = false; E.add(nube); let pi = 0;
  const levanta = (x, y, z, n, f) => { for (let i = 0; i < n; i++) { polvo[pi] = { x, y, z, vx: (Math.random() - .5) * f, vy: Math.random() * f * .7, vz: (Math.random() - .5) * f, t: 0 }; pi = (pi + 1) % NP; } };

  function arma() {
    const d = Math.min(devicePixelRatio || 1, cal > 1 ? 2 : cal ? 1.5 : 1) * (op.escala || 1); R.setPixelRatio(d); R.setSize(ancho, alto, false); const w = dos ? ancho / 2 : ancho, s = cal > 1 ? 4096 : cal ? 2048 : 1024; if (sol.shadow.mapSize.x !== s) { sol.shadow.mapSize.set(s, s); sol.shadow.map?.dispose(); sol.shadow.map = null; } sol.shadow.radius = s / 900;
    comp?.dispose(); const rt = new THREE.WebGLRenderTarget(w * d, alto * d, { type: THREE.HalfFloatType, samples: cal ? 4 : 2 }); comp = new EffectComposer(R, rt); comp.setPixelRatio(d); comp.setSize(w, alto); comp.addPass(comp.rp = new RenderPass(E, cam[0])); if (cal) comp.addPass(new UnrealBloomPass(new THREE.Vector2(w, alto), .16, .5, 1.25)); comp.addPass(comp.fin = new ShaderPass(REVELADO)); comp.fin.uniforms.expo.value = op.expo || 1.8;
    for (const c of cam) { c.aspect = w / alto; c.updateProjectionMatrix(); }
  }

  /* ---------- aplicar una foto del motor ---------- */
  const citaV = (c, v = V(0, 0, 0)) => v.set(c.x, c.y, c.z);
  function sucesos(e, rep) {   // los sucesos del tick mueven a los jugadores y al público; los sonidos los pone main.js
    const t = e.t * DT;
    for (const x of e.ev) {
      const T = jug[x.k ?? x.j];
      if (x.t === "va") { const c = e.j[x.k].cita; if (c && T) T.prepara(c.tipo === "remate" ? "remate" : c.mano < 0 ? "reves" : "drive", c.t * DT, citaV(c)); if (T) T.brinco = Math.max(T.brinco, .6); }
      else if (x.t === "gesto" && T) { const p = e.j[x.k], g = p.gesto;
        if (x.saque && g) { const b = { ...e.b }; for (let n = g.t - e.t; n > 0; n--) M.vuela(b, DT); T.pegale(g.t * DT, V(b.x, b.y, b.z), 0, "saque", 1); }
        else if (g && p.cita) T.pegale(g.t * DT, citaV(p.cita), g.e, p.cita.tipo, p.cita.mano); else T.latigazo(t, p.cita?.mano || 1); }
      else if (x.t === "lanza" && T) { T.tLanza = t; T.prepara("saque", t + M.CIMA, V(e.b.x, M.ALTO_SAQUE, e.b.z)); }
      else if (x.t === "ataja" && T) { T.tLanza = null; T.golpe = null; }
      else if (x.t === "golpe") { if (T) { T.tLanza = null; if (T.golpe && !T.golpe.dado) T.pegale(t, V(x.x, x.y, x.z), 0, x.tipo, x.mano); T.raq.userData.golpe(); } for (let k = 0; k < jug.length; k++) if ((k & 1) !== x.j && jug[k]) { jug[k].suelta(); jug[k].brinco = 1; } rastro.length = 0; uE.k.value = lim((x.kmh - 60) / 90, .25, 1); uE.c.value.set(x.perfecto ? 0xffb020 : 0xe6ff59); est.anima(x.perfecto ? .3 : .14); }
      else if (x.t === "bote") { const b = e.b; levanta(x.x, .03, x.z, e.piso === "arcilla" ? 12 : 4, e.piso === "arcilla" ? 1.6 : .8); if (x.n < 9 && !rep) est.marca(x.x, x.z, b.vx, b.vz); }
      else if (x.t === "red") est.golpeRed(x.x, x.y, lim(e.b.vz * -.9, -.14, .14) || .1);
      else if (x.t === "punto") { est.anima(x.ace || x.golpes > 8 ? 1 : .62); jug.forEach((q, k) => q?.siente((k & 1) === x.j ? (x.golpes > 5 || x.ace || x.juego ? 1 : .6) : -.5, 2.3)); }
      else if (x.t === "fin") { est.anima(1.4); est.ola(); jug.forEach((q, k) => q?.siente((k & 1) === x.j ? 1 : -.7, 9)); }
    }
  }
  const hist = []; let cur = null, ant = null, rep = null, tiempo = 0, zoom = 0;
  const reparte = e => { jug.forEach((q, k) => { if (!q) return; q.grupo.visible = k < e.j.length; if (k >= e.j.length) return; q.golpe = null; q.tLanza = null; q.ponte(e.j[k].x, e.j[k].z, k & 1 ? 0 : Math.PI); }); rastro.length = 0; };
  const foto = e => ({ ...M.copia(e), ev: e.ev });

  /* ---------- cámaras ---------- */
  const mira = [V(0, 1, 0), V(0, 1, 0)], obj = V(0, 0, 0), ojo = V(0, 0, 0), sac = { k: 0 };
  function camaraJuego(i, a, dt, seco) {   // detrás del jugador i, como en la tele pero más abajo
    const f = i ? -1 : 1, p = a.j[a.atiende ? a.atiende[i] : i], c = cam[i], saca = (a.fase === "saque" || a.fase === "lanzada") && a.sacador === i, an = c.aspect < 1.6 ? 1.6 / c.aspect : 1, fov = mez(32.8, 50, lim(an - 1, 0, 1));
    // en 1 contra 1 sigue algo al jugador; en dobles queda al centro (hay dos que mirar) y solo acompaña la pelota
    const lado = (a.dobles ? 0 : p.x * .3) + (a.b && a.fase === "juego" ? a.b.x * .1 : 0) + (saca ? p.x * (a.dobles ? .25 : .2) + f * .5 : 0) + Math.sign(p.x) * Math.max(0, Math.abs(p.x) - 2) * (a.dobles ? .95 : .5);   // tu jugador no se sale del cuadro
    ojo.set(lado, saca ? 4.1 : 4.7, f * (21.2 + (a.dobles ? 0 : Math.max(0, p.z * f - 12.3) * .35))); obj.set(lado * .75, saca ? .2 : -.35, f * -2.2);
    const k = seco ? 1 : 1 - Math.exp(-3.6 * dt); c.position.lerp(ojo, k); mira[i].lerp(obj, k); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.lookAt(mira[i]);
    if (sac.k > .001) { c.position.x += Math.sin(tiempo * 71) * .02 * sac.k; c.position.y += Math.sin(tiempo * 83) * .02 * sac.k; }
  }
  const TOMAS = {   // de la repetición: cada una cuenta otra cosa
    lado: (a, q, c) => { c.position.set(-7.6, 1.15, a.j[q].z * .82); obj.set(a.j[q].x, 1.05, a.j[q].z); return 30; },
    bajo: (a, q, c) => { const f = q ? -1 : 1; c.position.set(a.j[q].x + f * 1.7, .5, a.j[q].z - f * 3.9); obj.set(a.j[q].x, 1.12, a.j[q].z); return 34; },
    red: (a, q, c) => { c.position.set(6.4, 1.5, 1.2); obj.set(a.b.x * .6, Math.max(.6, a.b.y * .6), a.b.z * .8); return 42; },
    linea: (a, q, c, r) => { const m = r.marca || a.b; c.position.set(m.x + (m.x > 0 ? 1.5 : -1.5), .42, m.z + (m.z > 0 ? 2.2 : -2.2)); obj.set(m.x, .15, m.z); return 32; },
    alta: (a, q, c) => { c.position.set(a.b.x * .2, 12, 19); obj.set(0, 0, -1); return 46; },
  };
  const apuntaCam = (c, fov) => { if (Math.abs(c.fov - fov) > .01) { c.fov = fov * (c.aspect < 1.2 ? 1.35 : 1); c.updateProjectionMatrix(); } c.lookAt(obj); };

  /* ---------- dibujar ---------- */
  const _p = V(0, 0, 0), _q = V(0, 0, 0), _n = V(0, 0, 0), _eje = V(0, 0, 0), piv = { x: 0, z: 0 };
  function escena(a, b, k, t, dt) {
    const B = b.b && (a.b || b.b);
    if (B) { const A = a.b && Math.hypot(a.b.x - b.b.x, a.b.y - b.b.y, a.b.z - b.b.z) < 2 ? a.b : b.b; _p.set(mez(A.x, b.b.x, k), mez(A.y, b.b.y, k), mez(A.z, b.b.z, k)); pel.visible = true; pel.position.copy(_p); const d = _p.distanceTo(cam[0].position); pel.scale.setScalar(lim(1 + d * .06, 1.35, 2.5)); sombraPel.position.set(_p.x, .009, _p.z); sombraPel.visible = true; _eje.set(b.b.vz, 0, -b.b.vx).normalize(); pel.rotateOnWorldAxis(_eje, dt * (14 + 46 * b.b.ef)); rastro.unshift(_p.clone()); if (rastro.length > NE) rastro.length = NE; } else { pel.visible = sombraPel.visible = false; rastro.length = 0; }
    estela.visible = rastro.length > 3 && b.fase !== "lanzada"; if (estela.visible) { const q = rastro; for (let i = 0; i < NE; i++) { const P = q[Math.min(i, q.length - 1)], S = q[Math.min(i + 1, q.length - 1)]; _n.subVectors(P, S); if (_n.lengthSq() < 1e-8) _n.set(0, 0, 1); _q.subVectors(cam[0].position, P); _n.cross(_q).normalize().multiplyScalar(.034 * pel.scale.x * (1 - i / NE)); P.toArray(pE, i * 6); pE[i * 6] += _n.x; pE[i * 6 + 1] += _n.y; pE[i * 6 + 2] += _n.z; pE[i * 6 + 3] = P.x - _n.x; pE[i * 6 + 4] = P.y - _n.y; pE[i * 6 + 5] = P.z - _n.z; } gE.attributes.position.needsUpdate = true; }
    for (let j = 0; j < b.j.length; j++) { const T = jug[j]; if (!T || !a.j[j]) continue; const x = mez(a.j[j].x, b.j[j].x, k), z = mez(a.j[j].z, b.j[j].z, k), lan = T.tLanza != null ? lim((t - T.tLanza) / .22, 0, 1) * (t - T.tLanza < .75 ? 1 : 0) : 0; _q.copy(pel.visible ? pel.position : jug[1 - (j & 1)] ? _n.set(b.j[1 - (j & 1)].x, 1.5, b.j[1 - (j & 1)].z) : _n.set(0, 1, 0)); T.paso({ x, z, t, dt, mira: (T.ojos ||= V(0, 1, 0)).lerp(_q, 1 - Math.exp(-12 * dt)), lanza: lan, mando: T.mando }); pies[j].position.set(x, .008, z);
      T.R.legs.forEach((l, i) => { l.foot.getWorldPosition(_pie); const alto = lim((_pie.y - .15) / .3, 0, 1), s = suelas[j][i]; s.position.set(_pie.x, .009, _pie.z); s.scale.set(.56 * (1 + alto * .6), 1, .62 * (1 + alto * .6)); s.material.opacity = .9 * (1 - alto); }); }
    for (let j = 0; j < 4; j++) { pies[j].visible = !!jug[j] && jug[j].grupo.visible && j < b.j.length; suelas[j].forEach(s => { s.visible = pies[j].visible; }); }
    for (let i = 0; i < NP; i++) { const q = polvo[i]; if (!q) continue; q.t += dt; const v = Math.max(0, 1 - q.t / .7); pP[i * 3] = q.x += q.vx * dt; pP[i * 3 + 1] = q.y += q.vy * dt; pP[i * 3 + 2] = q.z += q.vz * dt; q.vx *= .95; q.vz *= .95; q.vy *= .94; sP[i] = v; if (!v) polvo[i] = null; } gP.attributes.position.needsUpdate = gP.attributes.s.needsUpdate = true;
  }
  let reloj = 0;
  function pinta(n, dt) {
    est.U.borroso.value = cam[0].fov < 35 && (rep || W.cerca) ? 2.2 : 0;
    reloj += dt; est.paso(reloj, dt); comp.fin.uniforms.t.value = reloj % 10; sac.k = Math.max(0, sac.k - dt * 5);
    for (let i = 0; i < n; i++) { comp.rp.camera = cam[i]; cam[i].updateMatrixWorld(); for (const T of jug) T?.raq.userData.alcance(cam[i]); if (n > 1) { R.setViewport(i * ancho / 2, 0, ancho / 2, alto); R.setScissor(i * ancho / 2, 0, ancho / 2, alto); R.setScissorTest(true); } R.shadowMap.autoUpdate = !i; comp.render(dt); } if (n > 1) { R.setScissorTest(false); R.setViewport(0, 0, ancho, alto); }
  }

  const W = {
    R, E, est, cam, jug, sol, pel,
    /* pone (o cambia) al jugador j */
    viste(j, look, colores) { if (jug[j]) { E.remove(jug[j].grupo); } jug[j] = new Tenista(look, colores); jug[j].grupo.traverse(o => { o.frustumCulled = false; for (const m of [].concat(o.material || [])) if (m.isMeshPhysicalMaterial) m.envMapIntensity = (m.userData.env0 ??= m.envMapIntensity) * 2.35; }); E.add(jug[j].grupo); if (cur) { jug[j].grupo.visible = j < cur.j.length; if (cur.j[j]) jug[j].ponte(cur.j[j].x, cur.j[j].z, j & 1 ? 0 : Math.PI); } return jug[j]; },
    piso(p) { est.piso(p); uP.c.value.setRGB(...(p === "arcilla" ? [.72, .32, .17] : p === "pasto" ? [.5, .6, .3] : [.7, .76, .8])); },
    mide(w, h, d = false) { ancho = Math.max(2, w); alto = Math.max(2, h); dos = d; arma(); }, calidad(c) { if (c !== cal) { cal = c; arma(); } return cal; },
    empieza(e) { hist.length = 0; rep = null; cur = ant = foto(e); reparte(cur); for (let i = 0; i < 2; i++) camaraJuego(i, cur, 0, true); },
    tic(e) { const f = foto(e), nuevo = cur && e.fase === "saque" && cur.fase !== "saque" && cur.fase !== "lanzada"; ant = cur || f; cur = f; hist.push(f); if (hist.length > HIST) hist.shift(); if (nuevo) { ant = f; reparte(f); } sucesos(f, false); for (const x of e.ev) if (x.t === "golpe" && x.v > .8) sac.k = x.j ? .25 : .7; },
    /* avanza a los jugadores sin dibujar (pruebas y portadas) */
    pasoSolo() { escena(ant, cur, 1, cur.t * DT, DT); for (let i = 0; i < 2; i++) camaraJuego(i, cur, DT); },
    /* `corrige`: cuando el rollback cambia el pasado (online) se salta la animación ya dada */
    corrige(e, nuevos) { cur = foto(e); if (!ant || Math.abs(ant.t - cur.t) > 2) ant = cur; for (const q of nuevos || []) for (const s of q.ev) if (s.t === "gesto" || s.t === "golpe" || s.t === "lanza") sucesos({ ...q.e, ev: [s] }, true); },
    dibuja(k, dt) { if (!cur) return; tiempo = (ant.t + (cur.t - ant.t) * k) * DT; escena(ant, cur, k, tiempo, dt); for (let i = 0; i < (dos ? 2 : 1); i++) camaraJuego(W.lado && !dos ? 1 : i, cur, dt); if (W.lado && !dos) { cam[0].position.copy(cam[1].position); cam[0].quaternion.copy(cam[1].quaternion); cam[0].fov = cam[1].fov; cam[0].updateProjectionMatrix(); } pinta(dos ? 2 : 1, dt); },
    /* repetición del último punto: tomas = [{nombre, desde, hasta, vel, q}] en ticks */
    /* respuesta inmediata al celular, solo si hay una pelota a la que pegarle (no al lanzarla para sacar) */
    amaga(j) { if (!cur || rep) return false; const saca = cur.fase === "lanzada" && j === cur.sacador; if (!saca && !(cur.fase === "juego" && cur.ult !== j)) return false; const T = jug[saca ? cur.sacaK : cur.atiende[j]]; if (!T || T.golpe?.dado) return false; T.amaga(tiempo); return true; },
    repite(tomas, fin) { rep = { tomas, i: -1, t: 0, fin }; W.sigue(); }, get enRepeticion() { return !!rep; }, corta() { if (rep) { const f = rep.fin; rep = null; if (cur) { reparte(cur); const d = dos; camaraJuego(W.lado || 0, cur, 0, true); } f?.(); } },
    sigue() { const T = rep.tomas[++rep.i]; if (!T) return W.corta(); rep.t = T.desde; rep.v = Math.floor(T.desde) - 24; const h = hist.find(x => x.t >= rep.v) || hist[0]; if (!h) return W.corta(); rep.v = h.t; reparte(h); rep.pre = true; },
    dibujaRep(dt) { const T = rep.tomas[rep.i], t0 = hist[0]?.t ?? 0, en = n => hist[lim(n - t0, 0, hist.length - 1)];
      if (rep.pre) { for (let n = rep.v; n < T.desde; n++) { const f = en(n); sucesos(f, true); escena(en(n - 1), f, 1, f.t * DT, DT); } rep.v = Math.floor(T.desde); rep.pre = false; }
      rep.t += dt * 60 * T.vel; while (rep.v <= Math.floor(rep.t)) sucesos(en(rep.v++), true); const n = Math.floor(rep.t), a = en(n), b = en(n + 1), k = rep.t - n; tiempo = rep.t * DT; escena(a, b, k, tiempo, dt * T.vel); apuntaCam(cam[0], TOMAS[T.nombre](b.b ? b : { ...b, b: pel.position }, T.q, cam[0], T)); pinta(1, dt); if (rep.t >= T.hasta) W.sigue(); },
    /* la portada del menú: la cámara pasea alrededor de los jugadores */
    paseo(t, dt) { if (!cur) return; escena(cur, cur, 1, t, dt); const g = Math.sin(t * .11) * .55 + .5; cam[0].position.set(-.9 + Math.sin(g - .55) * 3.5, 1.25, 8.6 + Math.cos(g - .55) * 3.5); obj.set(-1.05, 1.06, 8.6); apuntaCam(cam[0], 33); pinta(1, dt); },
    /* dónde se ve en la pantalla (px) el punto en que el jugador j le va a pegar, y cuánto falta (s) */
    encuentro(j, e, k) { const p = e.j[e.atiende[j]], c = p.cita; let P, t; if (e.fase === "lanzada" && e.sacador === j) { P = _n.set(e.b.x, M.ALTO_SAQUE, e.b.z); t = e.tf * DT + M.CIMA; } else if (c && e.fase === "juego" && e.ult !== j && !(p.libre > e.t)) { P = _n.set(c.x, c.y, c.z); t = c.t * DT; } else return null; const i = dos ? j : 0; P.project(cam[i]); if (P.z > 1) return null; const w = dos ? ancho / 2 : ancho; return { x: (P.x * .5 + .5) * w + (dos ? j * w : 0), y: (.5 - P.y * .5) * alto, falta: t - (e.t - 1 + k) * DT }; },
    libera() { comp?.dispose(); R.dispose(); }, historia: hist, foto(fn) { escena(cur, cur, 1, cur.t * DT, DT); fn(cam[0], obj); cam[0].updateProjectionMatrix(); cam[0].lookAt(obj); pinta(1, DT); },
  };
  W.piso(op.piso || "dura"); return W;
}
