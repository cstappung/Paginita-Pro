/* Lo propio del nivel 3: las rejas que flotan, los números de cada piscina, el
   flotador de cada tapón, los caños que llenan la honda y la escotilla con su
   escalera cortada, por donde entra la única luz de afuera. No decide nada:
   lee el estado que lleva motor/piscinas.js. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Piscinas from "../../../juegos/trastienda/motor/piscinas.js";

const { CEL, N, GIROS } = M, [, HONDO, HONDA] = M.HONDURA, su = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export const CORTE = 0.62; // hasta dónde baja la escalera

export function crea({ ctx, mapa, mat, G, pon }) {
  const { s, hondo, pozas, rejas, salida: sal, ALTO } = mapa, en = (x, z) => { const i = Math.floor(x / CEL), j = Math.floor(z / CEL); return i < 0 || j < 0 || i >= N || j >= N || s[j * N + i] === 1 ? -1 : hondo[j * N + i]; };
  // Junta varias formas en una sola malla de `mat.objeto`. k: material de la paleta (6 acero, 3 loza, 0 pintado: ahí manda el tinte).
  const junta = partes => {
    const p = [], n = [], c = [], t = []; for (const { g, x = 0, y = 0, z = 0, k = 6, b = 0.5, tinte = [1, 1, 1] } of partes) { const h = g.index ? g.toNonIndexed() : g; h.translate(x, y, z); p.push(...h.attributes.position.array); n.push(...h.attributes.normal.array); for (let i = 0; i < h.attributes.position.count; i++) { c.push(240, k * 32 + 5, b * 255); t.push(...tinte); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("aCol", new THREE.BufferAttribute(new Uint8Array(c), 3, true)); g.setAttribute("aTinte", new THREE.Float32BufferAttribute(t, 3));
    const q = new THREE.Mesh(g, mat.objeto); q.castShadow = q.receiveShadow = true; G.add(q); return q;
  };
  const barra = (r, l) => new THREE.CylinderGeometry(r, r, l, 10), echada = (r, l) => barra(r, l).rotateZ(Math.PI / 2);

  /* --- letreros: todos los números en un solo lienzo --- */
  // Fila 0 a 3: el número de cada piscina (32 casillas). Abajo: las placas de las rejas, la regla de la honda y el SALIDA.
  const L = document.createElement("canvas"); L.width = 1024; L.height = 1024; const c = L.getContext("2d"); c.textAlign = "center"; c.textBaseline = "middle";
  const fuente = (t, p = 800) => { c.font = `${p} ${t}px Arial, sans-serif`; }, gasta = (x, y, w, h, n, r) => { c.globalCompositeOperation = "destination-out"; for (let i = 0; i < n; i++) { c.globalAlpha = 0.25 + r() * 0.6; c.beginPath(); c.ellipse(x + r() * w, y + r() * h, 1 + r() * r() * 9, 1 + r() * 4, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; };
  const casilla = n => [((n - 1) % 8) * 128, ((n - 1) >> 3) * 128], uv = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024], az = M.azar(mapa.semilla + 71);
  for (const p of pozas) if (!p.honda) { const [x, y] = casilla(p.n); c.fillStyle = "#0b2b3c"; c.beginPath(); c.arc(x + 64, y + 64, 60, 0, 7); c.fill(); c.strokeStyle = "#dfe9e4"; c.lineWidth = 5; c.beginPath(); c.arc(x + 64, y + 64, 50, 0, 7); c.stroke(); c.fillStyle = "#eef4ef"; fuente(p.n > 9 ? 62 : 76); c.fillText(p.n, x + 64, y + 68); gasta(x, y, 128, 128, 46, az); }
  const placa = (i, n) => { const x = i * 256, y = 512; c.fillStyle = "#0c3a58"; c.fillRect(x + 4, y + 4, 248, 120); c.strokeStyle = "#e6eeea"; c.lineWidth = 4; c.strokeRect(x + 12, y + 12, 232, 104); c.beginPath(); for (let k = 0; k < 2; k++) for (let a = 0; a <= 40; a++) { const X = x + 28 + a * 1.9, Y = y + 54 + k * 22 + Math.sin(a * 0.62) * 6; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.lineWidth = 6; c.stroke(); c.fillStyle = "#f2f6f1"; fuente(82); c.fillText(n, x + 176, y + 68); gasta(x, y, 256, 128, 26, az); };
  rejas.slice(0, 4).forEach((j, i) => placa(i, j.n));
  { const x = 0, y = 656; c.fillStyle = "#e3e9e2"; c.fillRect(x, y, 96, 368); const m = v => y + 8 + v / HONDA * 352; c.fillStyle = "#12242c"; for (let v = 0; v <= 22; v++) { const l = v % 5 ? 20 : 40; c.fillRect(x, m(v / 10) - 2, l, 4); if (v && v % 5 === 0) { fuente(26); c.fillText((v / 10).toFixed(1).replace(".", ","), x + 68, m(v / 10)); } } c.fillStyle = "#c22a1c"; c.fillRect(x, y, 96, 26); c.fillStyle = "#fff"; fuente(17); c.fillText("ESCALERA", x + 48, y + 14, 88); gasta(x, y, 96, 368, 60, az); }
  { c.fillStyle = "#f1f5f0"; fuente(56); c.fillText("HONDA", 260, 700, 250); fuente(44, 700); c.fillText("2,2 m", 260, 756); gasta(120, 660, 280, 130, 60, az); }
  { c.fillStyle = "#021a0a"; c.fillRect(448, 672, 256, 116); c.fillStyle = "#c8ffd8"; fuente(70); c.fillText("SALIDA", 576, 734, 230); }
  const tela = new THREE.CanvasTexture(L); tela.colorSpace = THREE.SRGBColorSpace; tela.anisotropy = 8;
  const P = [], NO = [], UV = [], IX = []; // calcomanías: centro, ejes derecho y arriba, tamaño y casilla
  const calco = (o, a, b, w, h, u) => { const i = P.length / 3, n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...[0, 1, 2].map(k => o[k] + a[k] * e * w / 2 + b[k] * f * h / 2)); NO.push(...n); UV.push(e < 0 ? u[0] : u[2], f < 0 ? u[1] : u[3]); } IX.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const alto = [0, 1, 0];
  for (const p of pozas) {
    const u = p.honda ? uv(130, 664, 260, 124) : uv(...casilla(p.n), 128, 128), [w, h] = p.honda ? [1.25, 0.6] : [0.44, 0.44];
    // En el borde, por cada lado que tenga donde pararse: se lee desde el borde, mirando el agua.
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const f of [0.5, 0.35, 0.65, 0.22, 0.78]) {
      const bx = dx ? (dx > 0 ? p.x + p.w : p.x) * 0.6 + dx * 0.44 : (p.x + p.w * f) * 0.6 + 0.1, bz = dz ? (dz > 0 ? p.z + p.h : p.z) * 0.6 + dz * 0.44 : (p.z + p.h * f) * 0.6 + 0.1, m = Math.max(w, h) / 2 + 0.05;
      if ([[0, 0], [dz * m, dx * m], [-dz * m, -dx * m], [dx * 0.24, dz * 0.24], [-dx * 0.2, -dz * 0.2]].some(([a, b]) => en(bx + a, bz + b) !== 0) || mapa.muebles.some(q => Math.abs(q.x - bx) < 0.6 && Math.abs(q.z - bz) < 0.6)) continue;
      calco([bx, 0.004, bz], [dz, 0, -dx], [-dx, 0, -dz], w, h, u); break;
    }
    const o = !p.honda && mapa.cajones[p.tapon]; if (o) { // y en el fondo, al lado del tapón: se lee a través del agua
      const l = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [o.x + a * 0.95, o.z + b * 0.95, a, b]).find(([x, z]) => [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].every(([a, b]) => en(x + a, z + b) === 1)); if (l) calco([l[0], -HONDO + 0.004, l[1]], [1, 0, 0], [0, 0, -1], 0.9, 0.9, u); }
  }
  const honda = pozas.find(p => p.honda), hx0 = honda.x * 0.6, hz0 = honda.z * 0.6, hx1 = hx0 + honda.w * 0.6, hz1 = hz0 + honda.h * 0.6;
  // La regla, en dos paredes de la honda.
  { const u = uv(0, 656, 96, 368), h = HONDA * 368 / 352, y = 0.02 - h / 2; calco([hx0 + 0.9, y, hz0 + 0.004], [1, 0, 0], alto, h * 96 / 368, h, u); calco([hx1 - 0.9, y, hz1 - 0.004], [-1, 0, 0], alto, h * 96 / 368, h, u); }
  // La placa de cada reja, por los dos lados del dintel.
  rejas.slice(0, 4).forEach((j, i) => { for (const sg of [1, -1]) { const nx = j.eje === 0 ? sg : 0, nz = j.eje === 0 ? 0 : sg; calco([j.x + nx * 0.113, 2.36, j.z + nz * 0.113], [nz, 0, -nx], alto, 0.44, 0.22, uv(i * 256, 512, 256, 128)); } });
  { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(NO, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(IX);
    const m = mat.hecho({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, transparent: true, depthWrite: false }, { vert: "varying vec2 vU;\n", vertPos: "vU = uv;", decl: "uniform sampler2D tHoja; varying vec2 vU;\n", extra: { tHoja: { value: tela } }, cuerpo: "vec4 h = texture2D(tHoja, vU); if (h.a < .05) discard; float su = texture2D(tMugre, vMun.xz * .7 + vMun.y).b; diffuseColor = vec4(h.rgb * (.66 + .4 * su), h.a); rug = .3; vec4 D, I; plano(vMun + vNor * .25, 0., D, I); E = irrad(D, I, vMun) * mix(1., .6, step(vMun.y, -.02));" }); const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.renderOrder = 1; G.add(q); }

  /* --- las rejas: barrotes que se hunden en el piso cuando su agua se va --- */
  const tR = [0.55, 0.95, 1.05], puertas = rejas.map(j => {
    pon("marcoMetal", j.x, 0, j.z, j.eje === 0 ? Math.PI / 2 : 0, [1.2, 1.5, 1.55]);
    const partes = []; for (let k = 0; k < 8; k++) partes.push({ g: barra(0.013, 2.02), x: -0.42 + k * 0.12, y: 1.03, k: 0, tinte: tR }); for (const y of [0.1, 0.95, 1.98]) partes.push({ g: new THREE.BoxGeometry(0.96, 0.05, 0.036), y, k: 0, tinte: tR }); // abajo, el flotador que la sostiene
    partes.push({ g: echada(0.055, 0.8), y: 0.2, k: 0, tinte: [3.2, 1.0, 0.42] });
    const q = junta(partes); q.position.set(j.x, 0, j.z); q.rotation.y = j.eje === 0 ? Math.PI / 2 : 0;
    const r = junta([{ g: new THREE.BoxGeometry(0.98, 0.006, 0.13), y: 0.003, b: 0.18 }]); r.position.copy(q.position); r.rotation.y = q.rotation.y; r.castShadow = false; return q;
  });

  /* --- el flotador de cada tapón: mientras se mece arriba, la piscina todavía se puede vaciar --- */
  const cadena = new THREE.CylinderGeometry(0.004, 0.004, 1, 5).translate(0, 0.5, 0), mCad = new THREE.MeshBasicMaterial({ color: 0x1b2224 });
  const flot = mapa.cajones.map(o => { const q = junta([{ g: new THREE.SphereGeometry(0.075, 18, 12), k: 3, b: 0.55 }, { g: new THREE.CylinderGeometry(0.0765, 0.0765, 0.042, 18), k: 0, tinte: [2.6, 0.24, 0.16] }, { g: new THREE.TorusGeometry(0.02, 0.005, 6, 12), y: 0.088 }]), h = new THREE.Mesh(cadena, mCad); G.add(h); q.position.set(o.x, 0, o.z); h.position.set(o.x, -HONDO, o.z); return { q, h, o, y: 0, cae: 0 }; });

  /* --- los caños que llenan la honda --- */
  const chorroM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...mat.U, uF: { value: 0 }, uCorta: { value: -HONDA } }, vertexShader: "varying vec2 vU; varying vec3 vP; void main() { vU = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: "uniform sampler2D tMugre; uniform float uT, uF, uCorta, uK; varying vec2 vU; varying vec3 vP; void main() { if (vP.y < uCorta) discard; float a = texture2D(tMugre, vec2(vU.x * .8, vU.y * .7 - uT * 1.9)).b * .6 + texture2D(tMugre, vec2(vU.x * 2.1, vU.y * 1.1 - uT * 2.6) + .3).b * .6; float k = smoothstep(.22, .75, a) * uF; gl_FragColor = vec4(vec3(.46, .60, .60) * (.35 + .5 * a) * uK * .55, k * .8); }" });
  const boca = (x, z, dx, dz) => { pon("canio", x, -0.42, z, Math.atan2(dx, dz), [0.62, 0.72, 0.62], [1.3, 1.3, 0.16]); pon("brida", x + dx * 0.1, -0.42, z + dz * 0.1, Math.atan2(dx, dz), [0.7, 0.8, 0.72], 1.2); const p = []; for (let i = 0; i <= 9; i++) { const t = i / 9 * 0.62; p.push(new THREE.Vector3(x + dx * (0.12 + t * 1.15), -0.42 - 4.9 * t * t, z + dz * (0.12 + t * 1.15))); } const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 18, 0.085, 10), chorroM); q.renderOrder = 6; G.add(q); return q; };
  const cx = (hx0 + hx1) / 2, cz = (hz0 + hz1) / 2, chorros = [boca(hx0, cz, 1, 0), boca(hx1, cz, -1, 0), boca(cx, hz0, 0, 1)];

  /* --- la escotilla, la escalera cortada y la luz que entra --- */
  const D = GIROS[sal.g], g0 = sal.g * Math.PI / 2, lar = ALTO + 0.15 - CORTE, pint = [1.9, 1.7, 0.5], partes = [{ g: barra(0.021, lar), x: -0.21, y: CORTE + lar / 2, k: 6, b: 0.55 }, { g: barra(0.021, lar - 0.22), x: 0.21, y: CORTE + 0.22 + (lar - 0.22) / 2, k: 6, b: 0.55 }];
  for (let y = CORTE + 0.12, k = 0; y < ALTO; y += 0.29, k++) partes.push(k ? { g: echada(0.015, 0.42), y, k: 6, b: 0.6 } : { g: echada(0.015, 0.24), x: -0.09, y: y, k: 6, b: 0.6 }); // el último peldaño, partido
  const B = 0.5; for (const [x, z, w, l] of [[0, B, 2 * B + 0.12, 0.09], [0, -B, 2 * B + 0.12, 0.09], [B, 0, 0.09, 2 * B - 0.06], [-B, 0, 0.09, 2 * B - 0.06]]) partes.push({ g: new THREE.BoxGeometry(w, 0.11, l), x, y: ALTO - 0.04, z, k: 0, tinte: pint });
  partes.push({ g: new THREE.BoxGeometry(2 * B, 0.03, 2 * B).rotateX(1.25), y: ALTO - 0.44, z: -B - 0.12, k: 0, tinte: [0.75, 0.9, 0.85] }); // la tapa, que cuelga abierta
  const esc = junta(partes); esc.position.set(sal.x, 0, sal.z); esc.rotation.y = g0;
  const cieloM = new THREE.MeshBasicMaterial({ color: 0xffffff }), cielo = new THREE.Mesh(new THREE.PlaneGeometry(2 * B - 0.05, 2 * B - 0.05).rotateX(Math.PI / 2), cieloM); cielo.position.set(sal.x, ALTO - 0.012, sal.z); G.add(cielo);
  const haz = (() => { const g = new THREE.CylinderGeometry(B * 0.86, B * 1.75, ALTO + HONDA, 4, 1, true).rotateY(Math.PI / 4), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...mat.U, uF: { value: 0 } }, vertexShader: "varying vec2 vU; varying vec3 vP, vN; void main() { vU = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: "uniform float uF, uT; uniform sampler2D tMugre; varying vec2 vU; varying vec3 vP, vN; void main() { float e = abs(dot(normalize(cameraPosition - vP), vN)), po = texture2D(tMugre, vP.xy * .22 + vP.z * .17 + uT * .012).b; vec2 q = abs(fract(vU.x * 4.) - .5) * vec2(2.); gl_FragColor = vec4(vec3(1., .86, .62) * uF * pow(vU.y, 1.6) * smoothstep(0., .6, e) * smoothstep(1., .45, q.x) * (.5 + .9 * po), 1.); }" });
    const q = new THREE.Mesh(g, m); q.position.set(sal.x, (ALTO - HONDA) / 2, sal.z); q.renderOrder = 7; q.frustumCulled = false; G.add(q); return m; })();
  const alba = new THREE.PointLight(0xffd6a0, 0, 15, 1.5); alba.position.set(sal.x, ALTO - 0.55, sal.z); G.add(alba);
  // SALIDA, en cruz, para leerlo desde cualquier lado; colgado junto a la escotilla.
  const verM = new THREE.MeshBasicMaterial({ map: tela, side: THREE.FrontSide }), letrero = (a, d) => { const g = new THREE.PlaneGeometry(0.62, 0.28), u = uv(448, 672, 256, 116), at = g.attributes.uv; for (let i = 0; i < 4; i++) at.setXY(i, at.getX(i) ? u[2] : u[0], at.getY(i) ? u[3] : u[1]); const q = new THREE.Mesh(g, verM); q.position.set(sal.x + Math.sin(a) * d, ALTO - 0.30, sal.z + Math.cos(a) * d); q.rotation.y = a; G.add(q); }; for (let k = 0; k < 4; k++) letrero(k * Math.PI / 2, 0.68);

  let luz = 0, sube = 0, aca = 0;
  return {
    cuadro(est, T, dt, cam) {
      puertas.forEach((q, i) => { const w = est.rejas[i].v; q.position.y = -2.06 * su(w) + (w > 0 && w < 1 ? Math.sin(T * 31) * 0.004 : 0) + (w ? 0 : Math.sin(T * 1.3 + i) * 0.012 + 0.012); q.visible = w < 0.995; });
      flot.forEach((f, i) => { const hay = est.caj[i], a = Piscinas.altura(est, f.o.x, f.o.z), y = Math.max(-HONDO + 0.07, a + 0.02 + Math.sin(T * 1.6 + i * 2.1) * 0.014); f.cae += ((hay ? 0 : 1) - f.cae) * (1 - Math.exp(-dt * 1.2)); const x = f.o.x + f.cae * 0.42 * Math.cos(i * 1.7), z = f.o.z + f.cae * 0.42 * Math.sin(i * 1.7); f.q.position.set(x, y, z); f.q.rotation.set(Math.sin(T * 1.2 + i) * 0.16 + f.cae * 1.2, i, Math.cos(T * 1.05 + i) * 0.16); f.h.visible = !!hay; f.h.scale.y = Math.max(0.05, y + HONDO - 0.06); });
      const i = honda.i, y = est.poz[i], cae = est.tab[2] ? (est.nada ? 0.25 : 1) : est.poz[i] < -HONDA + 0.2 + 1.35 * est.lleno - 0.02 || est.rebalsa > 0 && est.vacias ? 1 : 0; sube += (cae - sube) * (1 - Math.exp(-dt * 1.5)); chorroM.uniforms.uF.value = sube; chorroM.uniforms.uCorta.value = y; chorros.forEach(q => { q.visible = sube > 0.02 && y < -0.5; });
      luz += ((est.nada ? 1 : 0.42) - luz) * Math.min(1, dt * 1.2); const l = luz * (0.96 + 0.04 * Math.sin(T * 0.7)); alba.intensity = 11 * l; haz.uniforms.uF.value = 0.075 * l; cieloM.color.setRGB(3.4 * l, 2.8 * l, 2.1 * l);
      { const { x, z } = cam.position, ad = mapa.deSala[Math.floor(z / 0.6) * mapa.NT + Math.floor(x / 0.6)] === sal.sala ? 1 : 0, y = Math.max(0, (cam.position.y - 1.4) / 2.2); aca += (ad - aca) * Math.min(1, dt * 3); ctx.bengala = aca * (0.35 + 1.1 * l * (0.4 + y)); } // cuánto encandila, para los ojos (main.js)
      const e = est.nada ? 1.5 : 0.22; verM.color.setRGB(e * 0.6, e, e * 0.7);
    },
    suelta() { ctx.bengala = 0; tela.dispose(); chorroM.dispose(); haz.dispose(); },
  };
}
