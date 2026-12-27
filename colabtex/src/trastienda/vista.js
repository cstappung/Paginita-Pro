/* Los ojos y la mano: cámara con peso, linterna con sombra y rebote. */
import { baja } from "./baja.js";
import * as THREE from "three";
import { lee } from "./mundo.js";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import * as Fuego from "./fuego.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;

export async function crea(ctx, mat, piezas) {
  const [buf, j] = await Promise.all([baja(ctx.url("mod/mano.bin"), "arrayBuffer"), baja(ctx.url("mod/mano.json"), "json")]);
  const cam = ctx.camara, d = lee(buf, j), g = new THREE.BufferGeometry(), mano = new THREE.Group(); ctx.escena.add(cam); cam.add(mano);
  g.setAttribute("position", new THREE.BufferAttribute(d.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(d.n, 3, true)); g.setAttribute("aCol", new THREE.BufferAttribute(d.c, 3, true)); g.setIndex(new THREE.BufferAttribute(d.t, 1));
  const enc = "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;";
  // Las mangas son del mismo traje que llevan los demás (companeros.js): un color por persona.
  const uTela = { value: new THREE.Color(.40, .125, .028) };
  const cuero = mat.hecho({}, {
    vert: "attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", vertPos: "vCol = aCol; vLoc = position; vNl = normal;" + enc, decl: "uniform sampler2D tCar, tPin; uniform vec3 uTela; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", extra: { tCar: { value: mat.X.carton }, tPin: { value: mat.X.pintura }, uTela },
    cuerpo: /* glsl */`vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vLoc * 5.; vec3 f = texture2D(tPin, q.xy).rgb * w.z + texture2D(tPin, q.zy).rgb * w.x + texture2D(tPin, q.xz).rgb * w.y;
      float man = step(.5, vCol.g); vec2 t = vec2(vLoc.z * 900., (vLoc.x + vLoc.y) * 700.); float sarga = .5 + .5 * sin(t.x + t.y);
      vec3 c = mix(vec3(.105, .088, .066) * (.6 + .9 * f.r), mix(uTela, vec3(.105, .072, .036), clamp(smoothstep(.5, .85, f.b) * .5 + smoothstep(.55, .8, f.r) * .4, 0., .75)) * (.80 + .35 * f.b) * (.94 + .08 * sarga), man); diffuseColor = vec4(c * (.8 + .4 * vCol.b), 1.); rug = mix(.58, .50 + .2 * f.b, man); oc = vCol.r; espej = mix(1., .6, man);
      vec3 c1 = dFdx(vMun), c2 = dFdy(vMun); float h = mix(f.b * 1.4 + f.r, sarga * .10 + f.b * .2, man); vec3 r1 = cross(c2, nMun), r2 = cross(nMun, c1); float de = dot(c1, r1); nMun = normalize(abs(de) * nMun - sign(de) * .0007 * (dFdx(h) * r1 + dFdy(h) * r2));
      E = irrSonda(cameraPosition, nMun);` });
  const m1 = new THREE.Mesh(g, cuero), gl = piezas.linterna.clone(), n = gl.attributes.position.count; gl.setAttribute("aTinte", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const m2 = new THREE.Mesh(gl, mat.enMano);
  m1.frustumCulled = m2.frustumCulled = false; mano.add(m1, m2); m1.renderOrder = m2.renderOrder = -1;
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.0205, 24).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x111111 })); lente.position.z = -0.1125; mano.add(lente);

  // La izquierda es la misma mano en espejo; lleva lo que tomas
  const izq = new THREE.Group(), izqM = new THREE.Mesh(g, cuero); izqM.scale.x = -1; izqM.frustumCulled = false; izqM.renderOrder = -1; izq.add(izqM); izq.visible = false; cam.add(izq);
  const enMano = {}, lleva1 = (n, tinte) => { const h = piezas[n].clone(), k = h.attributes.position.count, t = new Float32Array(k * 3); for (let i = 0; i < k; i++) t.set(tinte, i * 3); h.setAttribute("aTinte", new THREE.BufferAttribute(t, 3)); const q = enMano[n] = new THREE.Mesh(h, mat.enMano); q.frustumCulled = false; q.renderOrder = -1; q.visible = false; izq.add(q); return q; };
  for (const [n, tinte] of [["lata", [1.9, 0.5, 0.34]], ["fusible", [1, 1, 1]], ["pila", [1, 1, 1]], ["bengala", [2.0, 0.30, 0.16]], ["volante", [2.0, 0.30, 0.16]], ["boya", [9, 2.4, 0.9]], ["llave", [9, 2.4, 0.9]]]) lleva1(n, tinte);
  enMano.lata.rotation.x = -Math.PI / 2; enMano.lata.position.set(0.004, 0.002, -0.012); enMano.fusible.rotation.y = Math.PI / 2; enMano.fusible.position.z = -0.07; enMano.pila.rotation.x = -Math.PI / 2; enMano.pila.position.z = -0.03;
  enMano.bengala.rotation.y = Math.PI / 2; enMano.bengala.position.set(0.004, 0.002, -0.05); enMano.volante.position.set(0, 0.02, -0.13); enMano.volante.rotation.x = -0.5; enMano.boya.position.set(0.03, 0.02, -0.11); enMano.boya.scale.setScalar(0.72); enMano.llave.rotation.y = Math.PI / 2; enMano.llave.position.z = -0.06;
  const COSAS = [null, { lata: "lata", fusible: "fusible", pila: "pila" }, { lata: "bengala", fusible: "volante", pila: "pila" }, { lata: "boya", fusible: "llave", pila: "pila" }, { lata: "espejo", fusible: "cuerda", pila: "pila" }, { lata: "aplausos", fusible: "vela", pila: "pila" }, {}, { lata: "carne" }, {}]; // qué se lleva en la mano en cada nivel
  const suben = () => { // las del hotel y la fiesta llegan después, con sus muebles (main.js: altas); la carne del supermercado, con los suyos
    if (!enMano.carne && piezas.carne) { const q = lleva1("carne", [3.4, 0.55, 0.75]); q.position.set(0.02, 0.0, -0.07); q.scale.setScalar(0.62); }
    if (enMano.espejo || !piezas.espejo) return; let q = lleva1("espejo", [1, 1, 1]); q.rotation.set(1.1, -Math.PI / 2, 0); q.position.set(0.004, 0.05, -0.05); q = lleva1("cuerda", [1, 1, 1]); q.rotation.y = Math.PI / 2; q.position.z = -0.06;
    q = lleva1("aplausos", [3.4, 0.7, 0.8]); q.position.set(0.02, 0.0, -0.10); q.scale.setScalar(0.8); q = lleva1("vela", [3.6, 0.8, 0.8]); q.rotation.z = Math.PI / 2; q.position.set(0.004, 0.02, -0.03);
  };
  const papel = new THREE.Group(); papel.visible = false; cam.add(papel);

  // El haz: un dibujo con aro y centro, como una linterna de verdad
  const c = document.createElement("canvas"); c.width = c.height = 256; { const k = c.getContext("2d"), im = k.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const r = Math.hypot(x - 127.5, y - 127.5) / 127.5, a = Math.atan2(y - 127.5, x - 127.5); let v = 0.95 * Math.exp(-((r / 0.24) ** 2)) + 0.34 * (1 - Math.min(1, Math.max(0, (r - 0.55) / 0.35))) + 0.09 * Math.exp(-(((r - 0.62) / 0.05) ** 2)); v *= 1 + 0.05 * Math.sin(a * 3 + r * 9) + 0.03 * Math.sin(a * 11); v *= r > 0.98 ? 0 : 1; const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255 * Math.min(1, v); im.data[i + 3] = 255; } k.putImageData(im, 0, 0); }
  const cook = new THREE.CanvasTexture(c); cook.colorSpace = THREE.SRGBColorSpace;
  const foco = new THREE.SpotLight(0xfff0d2, 0, 28, 0.58, 0.4, 1.75), meta = new THREE.Object3D(); foco.map = cook; foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 0.25; foco.shadow.bias = -0.0006; foco.shadow.normalBias = 0.02; foco.shadow.radius = 2.2; foco.target = meta; ctx.escena.add(foco, meta); ctx.foco = foco;
  const reb = new THREE.PointLight(0xffe6b4, 0, 12, 1.35); ctx.escena.add(reb);
  // Polvo: puntos que solo se ven dentro del haz
  const NP = 420, gp = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3); for (let i = 0; i < NP * 3; i++) pp[i] = Math.random(); gp.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const polvo = new THREE.Points(gp, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, o: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3() }, I: { value: 0 }, e: { value: 1 } },
    vertexShader: "uniform float T, e; uniform vec3 o, d; varying float v; void main() { vec3 L = vec3(6., 2.7, 6.); vec3 p = position * L + vec3(sin(T * .11 + position.y * 20.) * .3, -T * .012, cos(T * .09 + position.x * 20.) * .3); p = mod(p - cameraPosition + L * .5, L) + cameraPosition - L * .5; vec3 q = p - o; float t = dot(q, d); float r = length(q - d * t) / max(t * .46, .02); v = step(0., t) * smoothstep(1., .1, r) / (1. + t * t * .35); vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(e * (.7 + position.z) * 2.6 / -m.z, 1., 5. * e); v *= smoothstep(.15, .6, -m.z); }",
    fragmentShader: "uniform float I; varying float v; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .93, .78) * I * v * smoothstep(.5, .1, r), 1.); }" })); polvo.frustumCulled = false; ctx.escena.add(polvo);

  const farol = Fuego.enMano(ctx, mat, cam); // el de los túneles
  const s = { giro: 0, alza: 0, y: 1.62, bal: 0, vel: 0, px: 0, py: 0, sube: 0, sac: 0, hg: 0, ha: 0, on: 0, ojo: 0, buzo: 0, bajo: 0, roll: 0, golpe: 0, agarre: 0, imp: 0, vf: 0, vfV: 0, vfA: 0, vl: 0, izq: 0, lz: 0, tiembla: 0, ren: 0, vac: 0, pis: 0, pisT: 9, asoX: 0, asoZ: 0 }, v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ");
  const cab = new THREE.Vector3(0, 0, 0.26), cas = new THREE.Matrix3(), giraC = new THREE.Matrix4(), LADO = 0.6, ABAJO = -0.35, ARRIBA = 0.3; // adentro del casillero: los ojos, hacia dónde miran y hasta dónde
  ctx.haz = { p: new THREE.Vector3(), d: new THREE.Vector3(0, 0, -1), i: 0 }; let ini = true, gesto = null; const A = new THREE.Vector3(), B = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), ev = new THREE.Euler(0, 0, 0, "YXZ"), inv = new THREE.Matrix4();
  const su = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, tramo = (u, a, b, c2, d2) => su((u - a) / (b - a)) * (1 - su((u - c2) / (d2 - c2)));
  const enMueble = (o, x, y, z, sal) => { const G = M.GIROS[o.g]; return (sal || new THREE.Vector3()).set(o.x + G[1] * x + G[0] * z, y, o.z - G[0] * x + G[1] * z); }; // de las medidas del mueble al mundo
  const manilla = (o, v, dentro) => { const a = v * 1.92, x = -0.357, z = dentro ? -0.035 : 0.045; return enMueble(o, 0.392 + x * Math.cos(a) + z * Math.sin(a), 1.02, 0.278 - x * Math.sin(a) + z * Math.cos(a)); };
  function izquierda(est, j, dt, T, o) {
    const { u, mete, saca, co, br, cae, mi, tx, ty, k, by, lg, la } = o, m = est.mapa; let W = 0, lleva = "", P = null; suben(); let rx = 0.9, ry = -0.25, rz = 0.15;
    // En reposo no se ve; corriendo bracea, y con él encima la llevas adelante, temblando
    const alerta = mi > 0.5 && !j.linterna ? (mi - 0.5) * 2 : mi > 0.6 ? (mi - 0.6) * 1.6 : 0; s.izq += (Math.max(co, alerta * 0.8 * (1 - co)) - s.izq) * k(0.13);
    const b = br * co, fuera = 1 - su(s.izq * 1.6); A.set(-0.170 + b * 0.030 - lg * 0.1 - tx * 2 + (1 - co) * 0.02, -0.180 + b * 0.052 - fuera * 0.30 + by * 0.35 - la * 0.1 + ty * 2 - (1 - co) * 0.03, -0.335 - b * 0.065 + cae * 0.012); QA.setFromEuler(ev.set(mz(0.55, 0.62, co) + b * 0.26 + ty * 8, -0.12 - b * 0.12, 0.10 - b * 0.08 + tx * 8));
    const q = j.haz > 0 ? j.hazQ : "", i = j.mira ? j.mira.i : -1, nv = est.nivel;
    if (j.lanz > 0) s.lz = 0.001; if (s.lz > 0) { s.lz += dt; if (s.lz > 0.55) s.lz = 0; }
    if (nv === 3 && (mete || saca)) { const c = m.casilleros[j.trasI], h = mete ? u : 1 - u; W = tramo(u, 0.05, 0.2, 0.75, 0.95); P = enMueble(c, -0.24, 0.9 + 1.0 * h + 0.12 * Math.sin(u * 19), 0.36 - 0.1 * h); rx = 0.7; } // sube agarrándose de la escalerilla de la silla
    else if (nv === 5 && (mete || saca)) { W = mete ? tramo(u, 0.0, 0.12, 0.5, 0.65) : tramo(u, 0.0, 0.08, 0.3, 0.45); P = enMueble(m.casilleros[j.trasI], -0.12, 0.30 + 0.25 * su(u * 3), 0.42 + 0.2 * su(u * 3)); rx = 0.3; } // levanta el mantel
    else if (mete || saca) { const c = m.casilleros[j.trasI], v1 = Motor.hojaCas(est, j.trasI), a1 = mete ? tramo(u, 0.0, 0.10, 0.24, 0.36) : tramo(u, 0.0, 0.05, 0.16, 0.30), a2 = mete ? tramo(u, 0.64, 0.74, 0.95, 1) : tramo(u, 0.72, 0.80, 0.92, 1) * 0; W = Math.max(a1, a2); P = manilla(c, v1, mete ? u > 0.5 : true); rx = 0.95; }
    else if (nv === 2 && q === "farol") { if (ctx.farolEn) { P = v.copy(ctx.farolEn).clone(); W = su(j.haz * 4); rx = P.y < 0.6 ? -0.2 : 0.8; ry = -0.2; } }
    else if (nv === 4 && (q === "tablero" || q === "fusible") && i >= 0) { P = enMueble(m.tableros[i], 0, 1.545, 0.27 - (q === "fusible" ? 0.04 * su((j.haz - 0.3) * 2) : 0)); W = su(j.haz * 9); rx = 0.75; ry = -0.15; rz = q === "tablero" ? 0.15 + Math.sin(est.baja[i] * 7.5 * 2) * 0.55 : 0.15; if (q === "fusible") lleva = "fusible"; } // la mariposa del reloj
    else if (nv === 5 && q === "fusible" && i >= 0) { P = enMueble(m.tableros[i], 0.02, 1.17 - 0.09 * su((j.haz - 0.4) * 2), 0.03); W = su(j.haz * 6); lleva = "fusible"; rx = 0.1; ry = 0; }
    else if (nv === 5 && q === "tablero") { /* sopla: las manos no hacen nada */ }
    else if (nv > 3 && q === "registra" && i >= 0) { const c = m.cajones[i], e2 = su((j.haz - 0.3) * 5), y = nv === 4 ? 0.26 : 0.46; P = new THREE.Vector3(c.x + Math.sin(T * 8) * 0.05 * e2, y - 0.12 * e2 + Math.sin(T * 13) * 0.015 * e2, c.z + Math.sin(T * 6) * 0.05 * e2); W = su(j.haz * 8); rx = -0.1; ry = -0.25; }
    else if (nv > 1 && q === "registra" && i >= 0) { const c = m.cajones[i], e2 = su((j.haz - 0.3) * 5); P = new THREE.Vector3(c.x + Math.sin(T * 8) * 0.05 * e2, nv === 2 ? 0.30 - 0.12 * e2 + Math.sin(T * 13) * 0.015 * e2 : -M.HONDO + 0.13 - 0.07 * e2, c.z + Math.sin(T * 6) * 0.05 * e2); W = su(j.haz * 8); rx = nv === 2 ? -0.1 : -0.3; ry = -0.25; }
    else if (q === "tablero" && i >= 0) { const c = m.tableros[i], h = est.baja[i], v1 = h < 0.12 ? h : Math.min(1, 0.05 + h * h * 0.95), a = -1 + v1 * 2; P = enMueble(c, 0, 1.35 - Math.sin(a) * 0.125 - 0.004, 0.075 + Math.cos(a) * 0.125); W = su(j.haz * 12); rx = 0.75 - v1 * 0.55; ry = -0.35; }
    else if (q === "fusible" && i >= 0) { P = enMueble(m.tableros[i], -0.185, 1.335, 0.13 - 0.045 * su((j.haz - 0.35) * 2)); W = su(j.haz * 5); lleva = "fusible"; rx = 0.55; ry = -0.1; }
    else if (q === "registra" && i >= 0) { const v1 = su((j.haz - 0.12) / 0.36), e2 = su((j.haz - 0.5) * 8); P = enMueble(m.cajones[i], Math.sin(T * 9) * 0.05 * e2 - 0.02, 0.90 + 0.04 * e2 + Math.sin(T * 13) * 0.016 * e2, 0.31 + 0.33 * v1 + 0.03 - 0.12 * e2 + Math.sin(T * 6) * 0.05 * e2); W = su(j.haz * 9); rx = mz(0.25, 0.42, e2); ry = -0.3 - 0.15 * e2; }
    else if (q === "muestra") { P = B.set(-0.10, -0.165, -0.40).applyMatrix4(cam.matrixWorld); W = su(j.haz * 8); rx = 0.9; ry = -0.2; } // sostiene el retrato
    else if (nv === 3 && q === "salida") { const h = (j.haz * 5) % 1; P = enMueble(m.salida, -0.15, cam.position.y + 0.42 - 0.75 * h, 0.04); W = su(j.haz * 9); rx = 0.9; } // sube por la escalera, mano sobre mano
    else if (q === "salida") { P = enMueble(m.salida, -0.12, 1.06, 0.13); W = su(j.haz * 6); rx = 0.5; }
    else if (q === "rescate" && i >= 0) { P = manilla(m.casilleros[i], Math.sin(T * 26) * 0.02 + 0.02, false); W = su(j.haz * 6); rx = 0.95; }
    if (P) B.copy(P).applyMatrix4(inv.copy(cam.matrixWorld).invert());
    if (gesto) {
      gesto.t += dt; const h = gesto.t / gesto.d; if (h >= 1) { gesto = null; papel.visible = false; }
      else if (gesto.que === "hoja") { // del piso a la cara
        const e2 = su(h / 0.42), e3 = su((h - 0.34) / 0.5); B.copy(gesto.p).applyMatrix4(inv.copy(cam.matrixWorld).invert()); B.y = Math.max(B.y, -0.62); v.set(-0.03, -0.045, -0.40); papel.position.copy(B).lerp(v, e3); QB.copy(cam.quaternion).invert(); papel.quaternion.copy(QB).slerp(QA2, e3); papel.scale.setScalar(1); papel.children.forEach(c => { c.rotation.y = (gesto.g || 0) * (1 - e3); });
        papel.position.x += Math.sin(e3 * Math.PI) * 0.05; B.copy(papel.position); B.x -= 0.075 * e3; B.y -= mz(0.0, 0.135, e3); B.z += 0.02; W = e2; rx = mz(-0.35, 0.85, e3); ry = -0.2; }
      else if (gesto.que === "guarda") { const e3 = su(h); papel.position.set(-0.03 - e3 * 0.12, -0.045 - e3 * 0.42, -0.40 + e3 * 0.08); papel.quaternion.copy(QA2); papel.rotateX(-e3 * 0.9); papel.scale.setScalar(1); B.copy(papel.position); B.x -= 0.075; B.y -= 0.135; W = 1; }
      else { B.copy(gesto.p).applyMatrix4(inv.copy(cam.matrixWorld).invert()); const e2 = h < 0.45 ? su(h / 0.45) : 1; if (h > 0.45) { const e3 = su((h - 0.45) / 0.55); B.lerp(v.set(-0.2, -0.55, -0.28), e3); if (gesto.que !== "puerta") lleva = gesto.que; } B.y = Math.max(B.y, -0.75); W = e2; rx = gesto.que === "puerta" ? 0.55 : -0.35; }
    } else if (s.lz > 0) { // lanzar: atrás de la oreja y adelante
      const t = s.lz, a = su(t / 0.12), h = su((t - 0.12) / 0.12), fin2 = su((t - 0.30) / 0.24); B.set(mz(mz(-0.2, -0.23, a), -0.05, h), mz(mz(-0.42, 0.055, a), 0.015, h) - fin2 * 0.55, mz(mz(-0.3, -0.36, a), -0.54, h)); W = 1; rx = mz(1.55, -0.25, h); ry = -0.1; if (j.lanz > 0) lleva = "lata"; }
    if (W > 0) { QB.setFromEuler(ev.set(rx, ry, rz)); A.lerp(B, W); QA.slerp(QB, W); }
    izq.position.copy(A); izq.quaternion.copy(QA); izq.visible = (W > 0.01 || s.izq > 0.03) && !(j.caido > 0) && !(j.dentro >= 0) && s.bajo < 0.5; const cosa = COSAS[nv][lleva]; for (const n in enMano) enMano[n].visible = cosa === n;
  }
  const QA2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.32, 0.06, 0.03, "YXZ")); // la hoja está modelada acostada: de pie, mirándote
  return {
    foco, mano, s, farol, pisa(f) { s.pis = Math.max(s.pis * Math.exp(-s.pisT * 9), f); s.pisT = 0; }, sacude(x) { s.sac = Math.min(1.4, s.sac + x); }, reinicia() { ini = true; s.golpe = 0; gesto = null; s.izq = 0; papel.visible = false; },
    cab, cas, izq, papel, traje(c) { uTela.value.setRGB(...c); },
    // Adentro, la mirada se topa con el costado: si siguiera girando a escondidas, al volver habría que deshacer lo que no se vio.
    topa(o, m) { const G = M.GIROS[o.g], b = Math.atan2(-G[0], -G[1]); m.giro = b + lim(Math.atan2(Math.sin(m.giro - b), Math.cos(m.giro - b)), -LADO, LADO); m.alza = lim(m.alza, ABAJO, ARRIBA); },
    // Un gesto corto de la mano izquierda: tomar algo del piso, empujar una puerta, levantar una hoja.
    gesto(que, x, y, z, dur, m, g) { gesto = { que, g, p: new THREE.Vector3(x, y, z), t: 0, d: dur || 0.5 }; if (m) { papel.clear(); papel.add(m); papel.visible = true; } },
    cuadro(est, j, a, dt, T, mira, aj, criatura, cu) {
      const mv = aj.movimiento ? 1 : 0.25, k = t => 1 - Math.exp(-dt / t);
      const x = mz(j.xa === undefined ? j.x : j.xa, j.x, a), z = mz(j.za === undefined ? j.z : j.za, j.z, a);
      const mete = j.tras > 0 && j.trasQ > 0, saca = j.tras > 0 && j.trasQ < 0, u = j.tras > 0 ? 1 - j.tras / j.trasD : 0;
      const giro = j.dentro >= 0 || j.caido || mete ? j.giro : mira.giro, alza = j.caido ? 0 : mete ? mz(mz(mira.alza, -0.48, su(u * 7)), -0.06, su((u - 0.2) / 0.2)) - 0.34 * tramo(u, 0.62, 0.76, 0.84, 0.98) : mira.alza;
      if (ini) { s.hg = giro; s.ha = alza; s.y = j.alto - (j.hund || 0); s.buzo = 0; ini = false; }
      const NV = est.nivel, hund = NV === 3 ? j.hund || 0 : 0; s.y += (j.alto - hund - s.y) * k(0.06); s.vel += ((j.v || 0) - s.vel) * k(0.12);
      // El pie manda (j.pie avanza con cada paso; lado > 0 es el derecho). Caminando, un arco suave; corriendo, caes sobre
      // cada pie, el cuerpo cede y vuelve a saltar: lo más bajo va justo después de la pisada.
      const lad = j.lado > 0 ? 1 : -1, f = (j.pie + (lad > 0 ? 0 : 1)) * Math.PI, an = lim(s.vel / 1.2, 0, 1); s.imp += ((j.modo === 3 ? lim((s.vel - 2.4) / 2, 0, 1) : 0) - s.imp) * k(0.16); const co = s.imp, amp = lim(s.vel / 4.5, 0, 1), can = cu.fatiga, mi = cu.miedo;
      const cae = Math.exp(-j.pie * 7) * co, by = (mz(-Math.abs(Math.sin(f)) * 0.024 * an, -0.012 - 0.034 * Math.cos((j.pie - 0.2) * 2 * Math.PI) * (1 + can * 0.35), co)) * mv, bx = Math.sin(f) * mz(0.013 * an, 0.042 + can * 0.016, co) * mv;
      s.sac *= Math.exp(-dt * 3.2); s.pisT += dt; const pis = s.pis * Math.exp(-s.pisT * 9) * Math.sin(s.pisT * 46) * mv; const tem = mi * mi * 0.55 * mv, sx = (Math.sin(T * 31) + Math.sin(T * 47.3)) * 0.004 * s.sac * mv + (Math.sin(T * 23.1) + Math.sin(T * 34.7 + 1)) * 0.0011 * tem, sy = (Math.sin(T * 37.7) + Math.sin(T * 53.1)) * 0.004 * s.sac * mv + pis * 0.011 + (Math.sin(T * 27.3) + Math.sin(T * 39.1 + 2)) * 0.0011 * tem;
      const res = cu.resp * mz(0.007, 0.034, Math.max(can, mi * 0.6) * (1 - co * 0.7)) * mv, hon = Math.max(can * (1 - co), mi * 0.5) * mv; // agotado, el pecho mueve los ojos y la vista se va
      const cs = Math.cos(giro), sn = Math.sin(giro);
      // Al partir el cuerpo se va hacia adelante; al frenar, la cabeza sigue de largo y vuelve
      const vf = -(j.vx * sn + j.vz * cs), ac = lim((vf - s.vf) / Math.max(dt, 0.004), -22, 22); s.vf = vf; for (let n = 0; n < 3; n++) { const h = Math.min(dt, 0.05) / 3; s.vfV += (-95 * s.vfA - 13 * s.vfV + ac * 0.16) * h; s.vfA += s.vfV * h; }
      const incl = lim(s.vfA, -0.09, 0.09) * mv;
      cam.position.set(x + cs * bx - sn * co * 0.05, s.y + by + res + (est.mapa.alto ? est.mapa.alto(x, z) : 0), z - sn * bx - cs * co * 0.05);
      s.roll += (lim(-(j.vx * cs - j.vz * sn) * mz(0.006, 0.013, co), -0.045, 0.045) * mv - s.roll) * k(0.1);
      const baja3 = j.haz > 0 ? (NV === 5 ? { registra: -0.86, fusible: -0.62, tablero: -0.60 } : NV === 4 ? { registra: -1.0, examina: 0.1, muestra: 0.06 } : { caldera: -0.38, deja: -0.75, registra: NV === 2 ? -1.02 : -0.88, fusible: -0.26, tablero: -0.2 })[j.hazQ] : undefined; s.aten = (s.aten || 0) + ((baja3 !== undefined ? baja3 > 0 ? (baja3 - alza) * 0.8 : Math.min(0, baja3 - alza) : 0) - (s.aten || 0)) * k(0.16); // baja la vista hacia lo que haces con las manos
      let g = giro + sx - Math.sin(f) * 0.009 * co * mv + Math.sin(T * 0.83) * 0.012 * hon, al = alza + s.aten + sy + incl - co * 0.012 - cae * 0.019 * mv + Math.sin(f * 2) * 0.002 * (1 - co) * an * mv + (cu.resp * 0.022 + Math.sin(T * 1.27) * 0.010) * hon, ro = s.roll + Math.sin(f) * mz(0.003 * an, 0.0145, co) * mv + Math.sin(T * 0.61) * 0.014 * hon;
      s.ren = 0; if (mete) { ro += 0.05 * tramo(u, 0.3, 0.5, 0.55, 0.8) * mv; cam.position.y -= 0.07 * tramo(u, 0.28, 0.48, 0.52, 0.75) * mv; }
      const est1 = est.inq.est === "atrapa" && j.caido > 0;
      if (est1 && criatura) { // te toma: la vista se va a su cara
        // Primero retrocede (hasta el muro) y después apunta: al revés, la cara queda bajo el cuadro. La sacudida es corta para que se vea entera.
        s.golpe = Math.min(1, s.golpe + dt * 6); criatura.cara(v); const gb = su(s.golpe), g0 = Math.atan2(cam.position.x - v.x, cam.position.z - v.z), lj = Math.max(0, M.rayo(est.mapa.s, x, z, Math.sin(g0), Math.cos(g0), 0.45) - 0.15); cam.position.x += Math.sin(g0) * lj * gb; cam.position.z += Math.cos(g0) * lj * gb;
        const dx = v.x - cam.position.x, dy = v.y - cam.position.y, dz = v.z - cam.position.z, gg = Math.atan2(-dx, -dz), aa = Math.atan2(dy, Math.hypot(dx, dz)), tie = Math.min(1, cam.aspect), dg = Math.atan2(Math.sin(gg - giro), Math.cos(gg - giro));
        g = giro + dg * gb + sx * 2 * tie; al = mz(alza, aa, gb) + sy * 2; ro = ro * (1 - gb) + 0.07 * gb * Math.sin(T * 9);
      } else s.golpe = 0;
      // Bucear: la cabeza baja hasta el desagüe mientras registras, y vuelve sola al soltar.
      s.buzo += ((NV === 3 && j.haz > 0 && j.hazQ === "registra" ? 1 : 0) - s.buzo) * k(0.2); if (s.buzo > 0.01 && j.mira && j.mira.q === "registra") { const o = est.mapa.cajones[j.mira.i]; s.bx = o.x; s.bz = o.z; }
      if (s.buzo > 0.01 && s.bx !== undefined) { const b = su(s.buzo * 1.15), d2 = Math.hypot(s.bx - x, s.bz - z) || 1, av = Math.max(0, d2 - 0.66) * b; cam.position.x += (s.bx - x) / d2 * av; cam.position.z += (s.bz - z) / d2 * av; cam.position.y = mz(cam.position.y, -M.HONDO + 0.29 + Math.sin(T * 1.9) * 0.012, b); al = mz(al, -0.62 + Math.sin(T * 1.3) * 0.03, b); ro += Math.sin(T * 1.1) * 0.05 * b; }
      // La escalera de la piscina honda: sube al encuentro de la luz, y vuelve al agua si se suelta.
      s.trepa = (s.trepa || 0) + ((NV === 3 && j.haz > 0 && j.hazQ === "salida" ? su(j.haz * 1.02) : j.fuera && NV === 3 ? 1 : 0) - (s.trepa || 0)) * k(0.12); if (s.trepa > 0.002) { const o = est.mapa.salida, d2 = Math.hypot(o.x - x, o.z - z) || 1, av = (d2 - 0.42) * su(s.trepa * 4), gb = Math.atan2(-(o.x - x), -(o.z - z)), dg = Math.atan2(Math.sin(gb - giro), Math.cos(gb - giro)); cam.position.x += (o.x - x) / d2 * av; cam.position.z += (o.z - z) / d2 * av; cam.position.y += s.trepa * (3.35 - cam.position.y) - 0.05 * Math.abs(Math.sin(j.haz * 15.7)); g += dg * su(s.trepa * 3) * 0.7; al = mz(al, 0.95, su(s.trepa * 2.5)); }
      if (NV === 3 && (j.dentro >= 0 || saca || (mete && u > 0.3))) { // arriba de la silla del salvavidas: se ve todo, y él te ve a ti
        const o = est.mapa.casilleros[j.dentro >= 0 ? j.dentro : j.trasI], G = M.GIROS[o.g], base = Math.atan2(-G[0], -G[1]), p = j.dentro >= 0 ? 1 : saca ? 1 - su((u - 0.12) / 0.6) : su((u - 0.3) / 0.6), dg = Math.atan2(Math.sin(mira.giro - base), Math.cos(mira.giro - base));
        if (!mete) { g = base + lim(dg, -2.3, 2.3) + sx; al = lim(mira.alza, -1.25, 0.6) + sy; } cam.position.set(mz(x, o.x + G[0] * 0.16, p), mz(s.y + res, 2.34 + res * 0.7, p) - 0.12 * Math.abs(Math.sin(u * 13)) * (mete || saca ? 1 : 0) * p * (1 - p), mz(z, o.z + G[1] * 0.16, p)); s.giroSale = g; }
      else if (NV === 5 && (j.dentro >= 0 || saca || (mete && u > 0.3))) { // echado bajo la mesa: por el borde del mantel se ven sus zapatos
        const o = est.mapa.casilleros[j.dentro >= 0 ? j.dentro : j.trasI], G = M.GIROS[o.g], base = Math.atan2(-G[0], -G[1]), p = j.dentro >= 0 ? 1 : saca ? 1 - su(u / 0.6) : su((u - 0.3) / 0.62), dg = Math.atan2(Math.sin(mira.giro - base), Math.cos(mira.giro - base)); if (!mete) { g = base + lim(dg, -0.95, 0.95) + sx; al = lim(mira.alza, -0.12, 0.34) + sy; }
        cam.position.set(mz(x, o.x, p), mz(s.y + res, 0.165 + res * 0.4, su(p * 1.5)), mz(z, o.z, p)); ro += 0.10 * p; s.giroSale = g; }
      else if (j.dentro >= 0 || saca || (mete && u > 0.8)) { const ic = j.dentro >= 0 ? j.dentro : j.trasI, pega = j.dentro >= 0 ? 1 : saca ? 1 - su(u / 0.12) : su((u - 0.86) / 0.14); s.ren = pega; const o = est.mapa.casilleros[ic], G = M.GIROS[o.g], base = Math.atan2(-G[0], -G[1]); const d2 = Math.atan2(Math.sin(mira.giro - base), Math.cos(mira.giro - base)); if (!mete) { g = base + lim(d2, -LADO, LADO) + sx; al = lim(mira.alza, ABAJO, ARRIBA) + sy; }
        const yy = mz(s.y + res, 1.52 + res, saca ? 1 - su((u - 0.2) / 0.5) : pega); cam.position.set(mz(x, o.x + G[0] * 0.34, pega), yy + (saca ? by - 0.06 * tramo(u, 0.3, 0.5, 0.55, 0.8) * mv : 0), mz(z, o.z + G[1] * 0.34, pega)); s.giroSale = g;
        // La puerta no se mueve: `cas` es la cabeza girada dentro del casillero y `cab`, dónde están los ojos (de lado, de alto, y a cuánto de la chapa).
        // Al mirar de lado uno se asoma: se arrima a la puerta y se corre un poco al otro lado; para mirar hacia arriba se agacha. Así se alcanza a ver más.
        const vg = Math.atan2(Math.sin(g - base), Math.cos(g - base)), la = vg / LADO; s.asoX += (0.045 * la - s.asoX) * k(0.16); s.asoZ += (0.05 * la * la - s.asoZ) * k(0.16);
        cab.set(s.asoX, res - 0.012 - al * 0.14, 0.26 - s.asoZ + cu.resp * 0.004 * mv); cas.setFromMatrix4(giraC.makeRotationFromEuler(e.set(al, vg, ro)));
        cam.position.x += Math.cos(base) * s.asoX * pega; cam.position.z -= Math.sin(base) * s.asoX * pega; }
      { const cie = (NV === 2 && j.dentro >= 0 || NV === 5) && j.aguanta && !(j.caido > 0); s.ojo += ((cie ? 1 : 0) - s.ojo) * k(cie ? 0.07 : 0.11); } ctx.bajo = s.bajo = NV === 3 && cam.position.y < Motor.alturaAgua(est, cam.position.x, cam.position.z) ? 1 : 0;
      cam.quaternion.setFromEuler(e.set(al, g, ro));
      const fov = 68 + (co * 8.5 - can * co * 2.5 - mi * 5 + cu.pulso * mi * 1.6) * mv; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * k(0.25); cam.updateProjectionMatrix(); }

      // La mano sigue a la vista con retraso
      s.hg += Math.atan2(Math.sin(g - s.hg), Math.cos(g - s.hg)) * k(0.07); s.ha += (al - s.ha) * k(0.07);
      const lg = lim(Math.atan2(Math.sin(s.hg - g), Math.cos(s.hg - g)), -0.25, 0.25), la = lim(s.ha - al, -0.2, 0.2);
      const usa = j.haz > 0 ? 1 : 0; s.agarre += (usa - s.agarre) * k(0.15); const baja2 = s.agarre * 0.25 + (j.dentro >= 0 && NV !== 3 || (mete && u > 0.42 && !(NV === 3 && u > 0.9)) || (saca && u < 0.6) ? 1.6 : 0) + (j.caido ? 0.5 : 0); s.sube += (baja2 - s.sube) * k(0.13);
      // Braceo: el brazo va con el pie contrario, sube hacia el centro y se recoge atrás
      const br = Math.sin(f + 0.35), brD = -br * co, tx = (Math.sin(T * 29) + Math.sin(T * 41.3)) * 0.0011 * mi * mi, ty = (Math.sin(T * 33.7) + Math.sin(T * 47.9)) * 0.0012 * mi * mi;
      mano.position.set(0.165 + lg * 0.12 + bx * 0.5 - brD * 0.022 + co * 0.012 + tx, -0.165 - la * 0.12 - s.sube * 0.16 + by * 0.35 + brD * 0.046 - co * 0.020 + cu.resp * 0.006 * can + Math.sin(f * 2 + 0.6) * 0.004 * an * (1 - co) + ty, -0.335 + s.sube * 0.05 - brD * 0.060 + cae * 0.012);
      mano.rotation.set(0.05 + la * 1.1 - s.sube * 0.35 + brD * 0.20 + co * 0.07 + Math.sin(f * 2) * 0.012 * an - can * (1 - co) * 0.05 + ty * 6, 0.055 + lg * 1.1 + co * 0.10 + brD * 0.09 + tx * 6, -0.06 + lg * 0.5 + brD * 0.08); mano.visible = (!(j.dentro >= 0) || NV === 3) && s.sube < 1.45;
      izquierda(est, j, dt, T, { u, mete, saca, co, br, cae, mi, tx, ty, k, by, lg, la });
      const conF = NV === 2 ? farol.cuadro(est, j, ctx.vo === undefined ? est.yo : ctx.vo, dt, T, { giro: g, alza: al, by, br, co, mano, izq }) : (farol.fuera(), false); m2.visible = lente.visible = !conF;
      cam.updateMatrixWorld();

      // Luz de la linterna
      let on = (j.linterna || j.caido > 1.1) && (j.dentro < 0 || NV === 3) && !(mete && u > 0.5) && !(saca && u < 0.55) && !(j.caido > 0 && j.caido < 1.1) ? 1 : 0; const b = j.bateria; if (est.negro > 0 || conF) on = 0; if (on && b < 0.12) on *= 0.55 + 0.45 * Math.sin(T * 23) * Math.sin(T * 7.3) > 0.2 ? 0.75 : 0.35;
      const d2 = Math.hypot(est.inq.x - x, est.inq.z - z); if (on && !est.inq.fuera && d2 < 5.5 && NV !== 3 && NV !== 5) on *= 0.72 + 0.28 * (Math.sin(T * 41) * Math.sin(T * 13.7) > -0.3 ? 1 : 0); // se pone nerviosa con él cerca
      s.on += (on - s.on) * k(0.025); const fu = mz(0.62, 1, Math.min(1, b * 2.2)), I = 30 * s.on * fu * ctx.parpa;
      mano.localToWorld(v.set(0, 0, -0.13)); mano.getWorldQuaternion(q); w.set(0, 0, -1).applyQuaternion(q);
      // El haz apunta donde miras, aunque la mano esté al costado
      cam.getWorldDirection(foco.userData.d || (foco.userData.d = new THREE.Vector3())); const fr = foco.userData.d; const px = cam.position.x + fr.x * 7, py = cam.position.y + fr.y * 7, pz = cam.position.z + fr.z * 7;
      const guia = 0.78 - co * 0.40; meta.position.set(mz(v.x + w.x * 7, px, guia), mz(v.y + w.y * 7, py, guia), mz(v.z + w.z * 7, pz, guia)); // corriendo, el haz barre con el brazo
      foco.position.copy(v); foco.intensity = I; if (est1 && criatura) { criatura.cara(meta.position); foco.position.copy(cam.position).addScaledVector(fr, -0.3); foco.position.y -= 0.22; foco.intensity = I * 0.055; } // de abajo y a un palmo: la cara completa
      foco.visible = I > 0.01; foco.color.setRGB(1, mz(0.74, 0.9, fu), mz(0.46, 0.72, fu)); lente.material.color.setRGB(0.05 + 16 * s.on, 0.05 + 14 * s.on, 0.05 + 10 * s.on);
      // Un rebote de mentira donde pega el haz: es lo que hace creíble una linterna
      const dx = meta.position.x - v.x, dy = meta.position.y - v.y, dz = meta.position.z - v.z, l = Math.hypot(dx, dy, dz) || 1, hz = Math.hypot(dx, dz) / l; let D = M.rayo(est.mapa.s, x, z, dx / l / (hz || 1), dz / l / (hz || 1), 12) / Math.max(hz, 0.05); if (dy < 0) D = Math.min(D, Math.max(0.1, v.y + hund) / (-dy / l)); else if (dy > 0) D = Math.min(D, (est.mapa.ALTO - v.y) / (dy / l)); D = lim(D, 0.3, 12);
      reb.position.set(v.x + dx / l * (D - 0.22), v.y + dy / l * (D - 0.22), v.z + dz / l * (D - 0.22)); const ri = I * 0.17 * lim(1.3 - D / 11, 0, 1); reb.intensity += (ri - reb.intensity) * k(0.05); reb.visible = reb.intensity > 0.005;
      if (conF || farol.k > 0) farol.alumbra(foco, meta, reb, cam); else if (foco.map !== cook) { reb.color.setHex(0xffe6b4); foco.map = cook; foco.angle = 0.58; foco.penumbra = 0.4; foco.decay = 1.75; }
      if (ctx.haz) { ctx.haz.p.copy(v); ctx.haz.d.set(dx / l, dy / l, dz / l); ctx.haz.i = s.on * fu; ctx.haz.a = 0; if (farol.k > 0) { ctx.haz.p.copy(farol.p); ctx.haz.i = farol.k; ctx.haz.a = 1; } }
      const up = polvo.material.uniforms; up.T.value = T; up.o.value.copy(v); up.d.value.set(dx / l, dy / l, dz / l); up.I.value = 0.16 * s.on; up.e.value = ctx.alto / 700; polvo.visible = s.on > 0.02;
    },
  };
}
