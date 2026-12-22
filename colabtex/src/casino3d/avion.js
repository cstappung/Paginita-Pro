/* El Avión en 3D: despega de una pista junto al mar, cruza las nubes y
   sigue hasta las estrellas. La altura ES el multiplicador (en escala
   logarítmica): a ×2 pasa las nubes, a ×10 el cielo se pone negro, a ×50
   se ve la luna de cerca. En ×2, ×5, ×10, ×25 y ×50 cuelga un aro de luz,
   siempre, haya o no quien llegue: no dice nada de lo que va a pasar.

   Al retirarse, el piloto salta en paracaídas y el avión sigue solo (lo
   que habría hecho no está decidido). Si se estrella, también se salva. */
import {
  Scene, Color, Mesh, InstancedMesh, SphereGeometry, PlaneGeometry, BoxGeometry, TorusGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, ShaderMaterial, MeshStandardMaterial, MeshBasicMaterial,
  BackSide, DoubleSide, AdditiveBlending, Matrix4, Group, DirectionalLight, HemisphereLight, Sprite, SpriteMaterial, Vector3, DodecahedronGeometry, PointLight, Fog
} from "three";
import { M, TAU, malla, camara, sigue, suave, limita, mezcla, fovPara, monedas, Humo, Lluvia, texNube, texBrillo, neon, lienzo, azar } from "./base.js";
import { avion as modelo, pinguino } from "./modelos.js";

export const alturaDe = m => Math.log(Math.max(1, m)) / Math.log(100);
const HITOS = [2, 5, 10, 25, 50];
/* El cielo según la altura: [h, arriba, medio, horizonte]. */
const CIELO = [[0, 0x243a7a, 0xd4577a, 0xffb36b], [0.16, 0x2b56a8, 0x8f8fd8, 0xffd9a0], [0.36, 0x0f2a6b, 0x2f6fc4, 0x9fdcff], [0.55, 0x040a26, 0x0e2a70, 0x4aa3f0], [0.8, 0x010208, 0x030820, 0x1a3c96], [1, 0x000004, 0x02030d, 0x2c1a66]].map(([h, a, b, c]) => [h, new Color(a), new Color(b), new Color(c)]);
function luna() {
  return lienzo(512, 256, (g, w, h) => {
    g.fillStyle = "#e9e2d2"; g.fillRect(0, 0, w, h); const r = azar(77);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,140,140,${0.1 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * w, h * (0.2 + r() * 0.6), 18 + r() * 50, 12 + r() * 26, r() * 3, 0, TAU); g.fill(); }
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, s = 2 + r() * 11; g.fillStyle = "#00000022"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.strokeStyle = "#ffffff66"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, s, 2.4, 5.2); g.stroke(); }
  });
}
export function paracaidas() {
  const g = new Group(), t = lienzo(512, 64, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? "#fff1d8" : "#d42a35"; x.fillRect(i * w / 12, 0, w / 12 + 1, h); } });
  const c = malla(new SphereGeometry(1.5, 36, 12, 0, TAU, 0, Math.PI * 0.42), new MeshStandardMaterial({ map: t, side: DoubleSide, roughness: 0.7 }), 0, 2.2, 0, g); c.scale.y = 0.85;
  const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push(Math.cos(a) * 1.44, 2.52, Math.sin(a) * 1.44, 0, 0.75, 0); }
  const h = new BufferGeometry(); h.setAttribute("position", new Float32BufferAttribute(p, 3)); h.setIndex([].concat(...Array.from({ length: 12 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 1])));
  g.add(new Mesh(h, new MeshBasicMaterial({ color: 0xfff1d8, wireframe: true, transparent: true, opacity: 0.7 })));
  return g;
}

export function escenaAvion({ reduce = false, mini = false }) {
  const esc = new Scene(), cam = camara(38, 0, 1, 13); esc.fog = new Fog(0xffb36b, 40, 150);
  const u = { a: { value: new Color() }, b: { value: new Color() }, c: { value: new Color() }, sol: { value: 1 } };
  const domo = new Mesh(new SphereGeometry(190, 32, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 a,b,c;uniform float sol;varying vec3 p;void main(){float y=p.y+.06;vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.16,.75,y));q=mix(q,c*.55,smoothstep(0.,-.35,y));float s=max(0.,dot(p,normalize(vec3(.62,.12,-.78))));q+=sol*(vec3(1.,.72,.38)*pow(s,180.)*2.2+vec3(1.,.5,.25)*pow(s,9.)*.42);gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}"
  })); esc.add(domo);
  const cielo = new HemisphereLight(0xffffff, 0x553344, 1.1), sol = new DirectionalLight(0xffe0b0, 3.4); sol.position.set(9, 9, 7); esc.add(cielo, sol);
  const contra = new DirectionalLight(0x8fb0ff, 1.2); contra.position.set(-8, 2, -6); esc.add(contra);
  const r = azar(12);
  // las estrellas
  const ep = []; for (let i = 0; i < 900; i++) { const a = r() * TAU, y = r() * 1.5 - 0.4, q = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))); ep.push(Math.cos(a) * q * 170, y * 150, Math.sin(a) * q * 170); }
  const eg = new BufferGeometry(); eg.setAttribute("position", new Float32BufferAttribute(ep, 3));
  const estrellas = new Points(eg, new PointsMaterial({ map: texBrillo(), color: neon("#fff3dc", 1.4), size: 3.0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false })); esc.add(estrellas);
  const lun = new Mesh(new SphereGeometry(13, 40, 28), new MeshStandardMaterial({ map: luna(), roughness: 1, fog: false, emissive: 0x332c28 })); esc.add(lun);
  const halo = new Sprite(new SpriteMaterial({ map: texBrillo(), color: 0xffe9c0, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false })); halo.scale.setScalar(58); esc.add(halo);
  // el suelo: mar, pista y una ciudad con las ventanas prendidas
  const suelo = new Group(); esc.add(suelo);
  const mar = malla(new PlaneGeometry(420, 260), new MeshStandardMaterial({ color: 0x2a3566, roughness: 0.22, metalness: 0.7, envMapIntensity: 1.2 }), 0, -0.25, -60, suelo, false); mar.rotation.x = -Math.PI / 2;
  const LP = 120, pista = malla(new BoxGeometry(LP * 2, 0.3, 7), M.mate(0x2a2430), 0, -0.14, 0, suelo, false); void pista;
  const ry = lienzo(256, 32, (g, w, h) => { g.fillStyle = "#fff1d8"; g.fillRect(20, 11, 130, 10); void h; }, { repite: [40, 1] }); ry.anisotropy = 8;
  const raya = malla(new PlaneGeometry(LP * 2, 0.7), new MeshBasicMaterial({ map: ry, transparent: true }), 0, 0.02, 0, suelo, false); raya.rotation.x = -Math.PI / 2;
  const nl = 60, foc = new InstancedMesh(new SphereGeometry(0.1, 8, 6), M.luz(neon("#ffc46b", 2.4)), nl), mm = new Matrix4(); suelo.add(foc);
  const ven = lienzo(128, 256, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) if (r() < 0.55) { g.fillStyle = ["#ffd48a", "#ffb35c", "#fff0d0", "#8fd0ff"][r() * 4 | 0]; g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(x, y, 7, 7); } g.globalAlpha = 1; });
  const nc = 150, ciu = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0x3a2c52, emissiveMap: ven, emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.6 }), nc); suelo.add(ciu);
  const LC = 190, edif = Array.from({ length: nc }, () => { const cerca = r() < 0.3; return { x: r() * LC, z: cerca ? -13 - r() * 9 : -26 - r() * 40, w: 2 + r() * 3.4, h: (cerca ? 2 : 4) + Math.pow(r(), 2.2) * (cerca ? 4 : 15), d: 2 + r() * 3 }; });
  // las nubes, por capas de altura
  const nubes = []; for (let i = 0; i < 64; i++) { const capa = i < 40 ? 0.05 + r() * 0.24 : 0.3 + r() * 0.12, s = new Sprite(new SpriteMaterial({ map: texNube(), transparent: true, opacity: 0, depthWrite: false, fog: false })); const z = i % 5 === 0 ? 4 : -6 - r() * 46; s.scale.set(9 + r() * 15 + -z * 0.24, 5 + r() * 6 + -z * 0.12, 1); s.userData = { x: r() * 120 - 60, h: capa, z, o: 0.5 + r() * 0.4 }; nubes.push(s); esc.add(s); }
  // las líneas de velocidad
  const nv = 34, vel = new InstancedMesh(new BoxGeometry(1, 0.014, 0.014), new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false, fog: false }), nv); vel.frustumCulled = false; esc.add(vel);
  const rayas = Array.from({ length: nv }, () => ({ x: r() * 44 - 22, y: r() * 16 - 7, z: -9 + r() * 14, l: 1 + r() * 3 }));
  // los aros de los hitos
  const aros = HITOS.map((m, i) => { const g = new Group(), c = ["#ffcf6b", "#ff9a4d", "#ff5f7a", "#c07aff", "#7ad0ff"][i]; g.add(new Mesh(new TorusGeometry(3.1, 0.13, 14, 72), M.luz(neon(c, 1.7), { fog: false }))); g.add(new Mesh(new TorusGeometry(3.5, 0.035, 8, 72), M.luz(neon(c, 1.2), { fog: false }))); g.rotation.y = Math.PI / 2 - 0.35; g.visible = false; const n = new Sprite(new SpriteMaterial({ map: lienzo(256, 128, (x, w, h) => { x.font = "900 100px Anton,'IBM Plex Sans',system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText("×" + m, w / 2, h / 2 + 4); }), color: neon(c, 1.5), transparent: true, depthWrite: false, fog: false })); n.scale.set(2.6, 1.3, 1); n.position.y = 4.4; g.add(n); esc.add(g); return { m, g, n }; });
  // el avión
  const nave = new Group(), av = modelo(); nave.add(av); esc.add(nave);
  const pil = pinguino({ gafas: true, bufanda: 0xffc247 }), para = new Group(), tela = paracaidas(); pil.scale.setScalar(0.72); para.add(pil, tela); para.visible = false; esc.add(para);
  const fuego = new PointLight(0xff8a3a, 0, 30, 1.6); esc.add(fuego);
  const humo = new Humo(46), oro = monedas(90, 0.15, { g: -9 }), trozos = new Lluvia(new DodecahedronGeometry(0.16), M.laca(0xc4242f), 40, { g: -10 }), chispa = new Lluvia(new SphereGeometry(0.055, 8, 6), M.luz(neon("#ffc25a", 2.6), { fog: false }), 120, { g: -5 }); esc.add(humo, oro, trozos, chispa);
  // la estela: una cinta que se curva como la curva del multiplicador
  const N = 48, cg = new BufferGeometry(), cp = new Float32BufferAttribute(new Float32Array(N * 6), 3), cc = new Float32Array(N * 6), ci = [];
  for (let i = 0; i < N; i++) { const k = Math.pow(1 - i / (N - 1), 1.5), q = [1.0 * k, (0.35 + 0.35 * k) * k, 0.32 * k]; cc.set([...q, ...q], i * 6); if (i < N - 1) ci.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  cg.setAttribute("position", cp); cg.setAttribute("color", new Float32BufferAttribute(cc, 3)); cg.setIndex(ci);
  const cinta = new Mesh(cg, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, side: DoubleSide, blending: AdditiveBlending, depthWrite: false, fog: false })); cinta.frustumCulled = false; esc.add(cinta);

  let est = { m: 1, t: 0, antes: true }, h = 0, avance = 0, rapidez = 0, modo = "espera", tm = 0, sacude = 0, ladeo = 0, aspecto = 1.6, largo = 0, gris = false, vistoAro = 0;
  const base = new Vector3(), tmp = new Color();
  const e = {
    escena: esc, camara: cam, flor: 0.5, expo: 1,
    mide(w, hh) { aspecto = w / hh; cam.fov = fovPara(13, 5.6, 4.7, aspecto); },
    /* Lo que se ve ahora: {m, t (ms de vuelo), antes, falta (0–1)}. */
    pon(x) { est = x; },
    reinicia() { modo = "espera"; tm = 0; av.visible = true; nave.position.set(0, 0, 0); para.visible = false; av.piloto.visible = true; largo = 0; vistoAro = 0; h = 0; gris = false; sacude = 0; },
    hito(n) { sacude = Math.max(sacude, 0.14); chispa.lanza(nave.position.x + 1, nave.position.y, 0, reduce ? 8 : 34, { v: 5, sube: 3, vida: 0.9, dir: [-6, 0, 0] }); void n; },
    choque() {
      modo = "choque"; tm = 0; sacude = reduce ? 0 : 1; av.visible = false; const p = nave.position;
      for (let i = 0; i < 9; i++) humo.suelta(p.x + (Math.random() - 0.5) * 1.6, p.y + (Math.random() - 0.5) * 1.4, p.z + 0.6, { color: ["#ffe08a", "#ff9a3a", "#ff5a2a"][i % 3], tam: 1.6, crece: 2.6, vida: 0.5 + Math.random() * 0.4, op: 0.6, suma: true });
      for (let i = 0; i < 12; i++) humo.suelta(p.x + (Math.random() - 0.5) * 2, p.y + (Math.random() - 0.5) * 1.6, p.z, { color: ["#4a3a40", "#6b5358", "#2a2226"][i % 3], tam: 1.7, crece: 2.8, vida: 1.6 + Math.random(), v: [-1.5 + Math.random() * 2, 0.6 + Math.random(), 0], op: 0.75 });
      trozos.lanza(p.x, p.y, p.z, 26, { v: 7, sube: 6, vida: 1.8 }); chispa.lanza(p.x, p.y, p.z, 60, { v: 10, sube: 6, vida: 1.1 });
      para.visible = true; para.position.copy(p); para.scale.setScalar(0.3); gris = true; pil.traverse(o => { void o; });
    },
    cobro() { modo = "cobro"; tm = 0; av.piloto.visible = false; para.visible = true; para.position.set(nave.position.x - 0.3, nave.position.y + 0.8, 0); para.scale.setScalar(0.3); gris = false; oro.lanza(nave.position.x, nave.position.y + 0.5, 0.5, reduce ? 12 : 60, { v: 4, sube: 7, vida: 1.8 }); },
    anima(dt, t) {
      const vuela = modo === "espera" && !est.antes; tm += dt;
      h = mini ? 0.1 : sigue(h, est.antes && modo === "espera" ? 0 : alturaDe(est.m), 6, dt);
      const obj = modo !== "espera" ? 3 : vuela ? 20 + 26 * h : est.falta !== undefined ? 15 * (1 - est.falta) * (1 - est.falta) : mini ? 8 : 0;
      rapidez = sigue(rapidez, obj, modo === "espera" ? 2.4 : 1.5, dt); avance += rapidez * dt;
      // el cielo
      let i = 0; while (i < CIELO.length - 2 && h > CIELO[i + 1][0]) i++; const A = CIELO[i], B = CIELO[i + 1], k = limita((h - A[0]) / (B[0] - A[0]));
      u.a.value.copy(A[1]).lerp(B[1], k); u.b.value.copy(A[2]).lerp(B[2], k); u.c.value.copy(A[3]).lerp(B[3], k); u.sol.value = 1 - 0.97 * suave(h * 1.5); esc.fog.color.copy(u.c.value);
      cielo.color.copy(tmp.copy(u.b.value).lerp(u.c.value, 0.5)); cielo.intensity = mezcla(1.5, 0.8, h); estrellas.material.opacity = suave((h - 0.3) * 3); estrellas.rotation.y = -avance * 0.0006;
      const kl = suave((h - 0.4) / 0.5); lun.position.set(mezcla(70, 34, kl), mezcla(-10, 24, kl), -110); lun.rotation.y = t * 0.02; halo.position.copy(lun.position).setZ(-124); halo.material.opacity = 0.4 * kl; lun.visible = halo.visible = kl > 0.01;
      // el suelo se aleja con la altura
      const alto = 1.1 + 120 * Math.pow(h, 0.9); suelo.position.y = -alto; suelo.visible = h < 0.62; mar.position.x = 0;
      const mov = avance; raya.material.map.offset.x = (mov / (LP * 2) * 40) % 1;
      if (suelo.visible) {
        const fin = limita((h - 0.02) * 30); pista.position.x = raya.position.x = -fin * 200;
        for (let j = 0; j < nl; j++) { const x = ((j >> 1) * 5 - mov) % 150; mm.makeTranslation((x < -75 ? x + 150 : x) - fin * 200, 0.12, j % 2 ? -3.2 : 3.2); foc.setMatrixAt(j, mm); } foc.instanceMatrix.needsUpdate = true;
        edif.forEach((b, j) => { let x = (b.x - mov * 0.5) % LC; if (x < 0) x += LC; mm.makeScale(b.w, b.h, b.d); mm.setPosition(x - LC / 2, b.h / 2 - 0.3, b.z); ciu.setMatrixAt(j, mm); }); ciu.instanceMatrix.needsUpdate = true;
      }
      for (const s of nubes) { const q = s.userData; let x = (q.x - avance * (q.z > 0 ? 1.1 : 22 / (22 - q.z))) % 130; if (x < -65) x += 130; const y = (q.h - h) * 130 + (q.h > 0.29 ? 0 : 0); s.position.set(x, y, q.z); s.visible = Math.abs(y) < 34; s.material.opacity = s.visible ? q.o * limita((34 - Math.abs(y)) / 12) * (q.z > 0 ? 0.3 : 1) : 0; s.material.color.copy(u.c.value).lerp(tmp.set(0xffffff), 0.62); }
      const kv = limita((rapidez - 12) / 30) * (reduce ? 0.3 : 1); vel.visible = kv > 0.02; vel.material.opacity = 0.35 * kv;
      if (vel.visible) { rayas.forEach((q, j) => { q.x -= rapidez * dt * 1.8; if (q.x < -24) { q.x += 48; q.y = Math.random() * 16 - 7; } mm.makeScale(q.l * (0.5 + kv * 1.6), 1, 1); mm.setPosition(q.x, q.y, q.z); vel.setMatrixAt(j, mm); }); vel.instanceMatrix.needsUpdate = true; }
      // los aros: a qué distancia están sale de cuánto falta para ese ×
      for (const a of aros) { const s = Math.log(a.m) / 0.11 - est.t / 1000, x = s * 24; a.g.visible = modo === "espera" && vuela && x > -26 && x < 74; if (a.g.visible) { a.g.position.set(x, x > 0 ? x * 0.1 : x * 0.2, 0); const c = limita((74 - x) / 20) * (x < 0 ? limita((26 + x) / 26) : 1), esq = 1 + (x < 0 ? -x * 0.02 : 0); a.g.scale.setScalar(esq); a.n.material.opacity = c; } }
      void vistoAro;
      // el avión: rueda, se alza y se mece
      const alza = vuela ? suave(est.t / 1500) : 0; ladeo = sigue(ladeo, vuela ? 0.3 + 0.1 * h : 0, 1.6, dt); const men = reduce ? 0 : 1;
      if (modo === "espera") nave.position.set(Math.sin(t * 0.7) * 0.18 * alza * men, mezcla(0.05, 0.25 + Math.sin(t * 1.3) * 0.2 * men, alza) + (vuela ? 0 : Math.abs(Math.sin(t * 23)) * 0.02 * limita(rapidez / 8)), 0);
      if (modo === "cobro") { nave.position.x += dt * (4 + tm * 26); nave.position.y += dt * (1 + tm * 7); if (tm > 1.6) av.visible = false; }
      nave.rotation.set(Math.sin(t * 0.9) * 0.11 * alza * men, -0.32, ladeo); av.giraHelice(dt, est.antes && modo === "espera" ? (est.falta === undefined ? (mini ? 1 : 0.12) : 0.2 + 0.8 * (1 - est.falta)) : 1);
      av.piloto.anima({ aletas: 0.05, mira: [0.2, 0], ojos: (t % 3.1) < 0.12 ? 0.1 : 1 }); if (av.piloto.punta) av.piloto.punta.rotation.set(1.2 + Math.sin(t * 17) * 0.25, 0, Math.sin(t * 13) * 0.2);
      // la estela
      largo = sigue(largo, vuela ? Math.min(1, est.t / 5000) : 0, modo === "espera" ? 3 : 1.6, dt); cinta.visible = largo > 0.01 && modo !== "choque";
      if (cinta.visible) { const p = cp.array, bx = nave.position.x - 1.9, by = nave.position.y - 0.5; for (let j = 0; j < N; j++) { const q = j / (N - 1), d = q * 17 * largo, y = by - 5.6 * largo * (1 - Math.exp(-q * 2.4 * (0.4 + largo * 0.6))), a = 0.17 * (1 - q * 0.4); p.set([bx - d, y + a, -0.1 - q * 2.2, bx - d, y - a, -0.1 - q * 2.2], j * 6); } cp.needsUpdate = true; }
      if (vuela && Math.random() < dt * 14) humo.suelta(nave.position.x - 2.2, nave.position.y - 0.55, 0, { color: 0xffe4d0, tam: 0.6, crece: 3, vida: 0.9, v: [-9, -2, 0], op: 0.24 });
      // el paracaídas
      if (para.visible) {
        const q = Math.min(1, tm * 2.4); para.scale.setScalar(mezcla(0.35, 1.05, suave(q))); tela.scale.set(suave(q), 0.4 + 0.6 * suave(q), suave(q));
        para.position.x = sigue(para.position.x, 0, 1.2, dt); para.position.y = sigue(para.position.y, modo === "cobro" ? -0.7 : -1.1, 1.1, dt) + (tm < 0.35 ? dt * 5 : 0); para.position.z = 1; para.rotation.z = Math.sin(t * 1.7) * 0.15; para.rotation.y = Math.sin(t * 0.6) * 0.25;
        pil.anima({ aletas: gris ? 0.25 + 0.1 * Math.sin(t * 20) : 0.65 + 0.35 * Math.sin(t * 11), feliz: !gris, triste: gris, ladea: Math.sin(t * 2) * 0.05 });
      }
      fuego.intensity = modo === "choque" ? 240 * Math.exp(-tm * 4) : 0; fuego.position.set(nave.position.x, nave.position.y, 2);
      humo.anima(dt, -rapidez * 0.2); oro.anima(dt); trozos.anima(dt); chispa.anima(dt);
      // la cámara
      sacude = Math.max(0, sacude - dt * 1.7); const q = e.raton || { sx: 0, sy: 0 }, s = sacude * sacude * 0.6;
      const lejos = vuela ? suave(est.t / 4000) : 0; base.set(mezcla(1.6, -0.6, lejos) + q.sx * 0.9, mezcla(1.5, 0.35, lejos) - q.sy * 0.6, 13);
      cam.position.set(base.x + (Math.random() - 0.5) * s, base.y + (Math.random() - 0.5) * s, base.z); cam.lookAt(mezcla(0.5, -0.5, lejos) + (Math.random() - 0.5) * s, mezcla(0.95, -0.35, lejos), 0);
    }
  };
  return e;
}
