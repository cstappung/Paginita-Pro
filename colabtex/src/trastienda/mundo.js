/* El lugar: arma la geometría desde el plano y la viste. No decide nada. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import { chica, forma } from "./hojas.js";

const { CEL, N, GIROS, azar } = M, TROZO = 8, ZOC = 0.095, SAL = 0.014;

export function lee(buf, j, piel) { // .bin de esculpe.py / muebles.py
  const V = j.v, f = new Float32Array(buf, 0, V * 3), n = new Int8Array(buf, V * 12, V * 3), c = new Uint8Array(buf, V * 15, V * 3);
  let o = V * 18; const r = { p: f, n, c };
  if (piel) { r.i = new Uint8Array(buf, o, V * 4); r.w = new Uint8Array(buf, o + V * 4, V * 4); o += V * 8; }
  o += (4 - o % 4) % 4; r.t = new Uint32Array(buf, o, j.t * 3); return r;
}

export async function bajaPiezas(ctx) {
  const [b, j] = await Promise.all([fetch(ctx.url("mod/piezas.bin")).then(r => r.arrayBuffer()), fetch(ctx.url("mod/piezas.json")).then(r => r.json())]);
  const d = lee(b, j), o = {};
  for (const [k, [v0, vn, t0, tn]] of Object.entries(j.piezas)) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.p.slice(v0 * 3, (v0 + vn) * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(d.n.slice(v0 * 3, (v0 + vn) * 3), 3, true));
    g.setAttribute("aCol", new THREE.BufferAttribute(d.c.slice(v0 * 3, (v0 + vn) * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(d.t.slice(t0 * 3, (t0 + tn) * 3), 1)); o[k] = g;
  }
  return o;
}

export function crea(ctx, mapa, luz, mat, piezas) {
  const G = new THREE.Group(), U = mat.U, r = azar(mapa.semilla + 5), s = mapa.s; ctx.escena.add(G);
  U.tPlanoD.value = luz.planoD; U.tPlanoI.value = luz.planoI; U.tMuroD.value = luz.muroD; U.tMuroI.value = luz.muroI; U.tSondas.value = luz.sondas; U.uN.value = N; U.uG.value = luz.G;
  // El tablero de tubos que lee el reflejo
  { const a = new Uint8Array(32 * 64 * 4); for (const t of mapa.tubos) if (t.vive) a[(Math.round((t.z - 0.9) / 2.4) * 32 + Math.round((t.x - 1.2) / 3)) * 4 + t.sec] = 255; const t = new THREE.DataTexture(a, 32, 64); t.needsUpdate = true; U.tTubos.value = t; }

  /* --- muros, zócalos, piso y cielo, en trozos de 8 m para no dibujar lo que no se ve --- */
  const trozos = new Map(), en = (que, x, z) => { const k = que + "," + Math.floor(x / TROZO) + "," + Math.floor(z / TROZO); let t = trozos.get(k); if (!t) trozos.set(k, t = { que, p: [], n: [], l: [], a: [], i: [] }); return t; };
  const cuadro = (t, P, n, L, A) => { const b = t.p.length / 3; for (const p of P) t.p.push(...p); for (let i = 0; i < 4; i++) t.n.push(...n); if (L) for (const l of L) t.l.push(...l); if (A) for (const a of A) t.a.push(...a); t.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const W = luz.hoja.W, H = luz.hoja.H, vac = (x, z) => x >= 0 && z >= 0 && x < N && z < N && s[z * N + x] !== 1;
  const NOR = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  for (const t of luz.hoja.lista) {
    const g = t.g, n = NOR[g], p0 = (t.a + (g < 2 ? 1 : 0)) * CEL, y0 = t.tipo === 3 ? M.DINTEL : 0, y1 = t.tipo === 2 ? M.DINTEL : M.ALTO, inv = g === 0 || g === 3 ? 1 : -1;
    // Cortar en pedazos de hasta 8 m
    for (let b = 0; b < t.n;) {
      const c0 = t.b0 + b, corte = Math.min(t.n - b, 40 - (c0 % 40)), b0 = c0 * CEL, b1 = (c0 + corte) * CEL;
      const P = (b, y, d) => g % 2 ? [p0 + n[0] * d, y, b] : [b, y, p0 + n[2] * d];
      const L = (b, y) => [(t.u + (b / CEL - t.b0)) / W, (t.v + y / M.ALTO * 12) / H];
      const orden = (a, c) => inv > 0 ? [a, c] : [c, a];
      const [e, f] = orden(b0, b1), zx = g % 2 ? p0 + n[0] * 0.1 : (b0 + b1) / 2, zz = g % 2 ? (b0 + b1) / 2 : p0 + n[2] * 0.1;
      const ee = g === 3 ? f : e, ff = g === 3 ? e : f, [i, d] = g === 0 ? [b0, b1] : g === 1 ? [b1, b0] : g === 2 ? [b1, b0] : [b0, b1]; void ee; void ff;
      const A = (b, y) => [(g === 0 || g === 3 ? b : -b), y];
      cuadro(en("muro", zx, zz), [P(i, y0, 0), P(d, y0, 0), P(d, y1, 0), P(i, y1, 0)], n, [L(i, y0), L(d, y0), L(d, y1), L(i, y1)], [A(i, y0), A(d, y0), A(d, y1), A(i, y1)]);
      if (t.tipo !== 3) { // zócalo: frente y canto de arriba; en esquina hacia afuera sale lo que mide de grueso
        const af = q => { const x = g % 2 ? t.a : q, z = g % 2 ? q : t.a; return vac(x, z); };
        const m0 = b === 0 && af(t.b0 - 1) ? SAL : 0, m1 = b + corte === t.n && af(t.b0 + t.n) ? SAL : 0, i2 = i === b0 ? i - m0 : i + m1, d2 = d === b0 ? d - m0 : d + m1, z = en("zocalo", zx, zz);
        cuadro(z, [P(i2, 0, SAL), P(d2, 0, SAL), P(d2, ZOC - 0.012, SAL), P(i2, ZOC - 0.012, SAL)], n, [L(i, 0.1), L(d, 0.1), L(d, 0.15), L(i, 0.15)]);
        const m = 0.6; cuadro(z, [P(i2, ZOC - 0.012, SAL), P(d2, ZOC - 0.012, SAL), P(d2, ZOC, 0), P(i2, ZOC, 0)], [n[0] * m, 0.8, n[2] * m], [L(i, 0.12), L(d, 0.12), L(d, 0.15), L(i, 0.15)]);
      }
      if (t.tipo !== 2) { const z = en("zocalo", zx, zz); cuadro(z, [P(i, M.ALTO - 0.022, 0.018), P(d, M.ALTO - 0.022, 0.018), P(d, M.ALTO, 0.018), P(i, M.ALTO, 0.018)], n, [L(i, 2.6), L(d, 2.6), L(d, 2.65), L(i, 2.65)]); cuadro(z, [P(i, M.ALTO - 0.022, 0), P(d, M.ALTO - 0.022, 0), P(d, M.ALTO - 0.022, 0.018), P(i, M.ALTO - 0.022, 0.018)], [0, -1, 0], [L(i, 2.6), L(d, 2.6), L(d, 2.6), L(i, 2.6)]); }
      b += corte;
    }
  }
  // Piso y cielo: un cuadro por trozo (los muros tapan lo demás); el cielo baja en los vanos.
  for (let z = 0; z < N; z += 40) for (let x = 0; x < N; x += 40) {
    const x0 = x * CEL, z0 = z * CEL, x1 = Math.min(N, x + 40) * CEL, z1 = Math.min(N, z + 40) * CEL;
    cuadro(en("piso", x0 + 1, z0 + 1), [[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], [0, 1, 0]);
    cuadro(en("cielo", x0 + 1, z0 + 1), [[x0, M.ALTO, z0], [x1, M.ALTO, z0], [x1, M.ALTO, z1], [x0, M.ALTO, z1]], [0, -1, 0]);
  }
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (s[z * N + x] === 2) { const a = x * CEL, b = z * CEL; cuadro(en("cielo", a, b), [[a, M.DINTEL, b], [a + CEL, M.DINTEL, b], [a + CEL, M.DINTEL, b + CEL], [a, M.DINTEL, b + CEL]], [0, -1, 0]); }
  const arma = t => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(t.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(t.n, 3)); if (t.l.length) g.setAttribute("aLuz", new THREE.Float32BufferAttribute(t.l, 2)); if (t.a.length) g.setAttribute("aPlano", new THREE.Float32BufferAttribute(t.a, 2)); g.setIndex(t.i); return g; };
  for (const t of trozos.values()) { const q = new THREE.Mesh(arma(t), mat[t.que]); q.castShadow = t.que === "muro"; q.receiveShadow = true; q.matrixAutoUpdate = false; G.add(q); }

  /* --- piezas repetidas --- */
  const lotes = {}, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), u3 = new THREE.Vector3();
  const pon = (n, x, y, z, ry = 0, tinte = [1, 1, 1], esc = 1, rx = 0, rz = 0) => { (lotes[n] || (lotes[n] = [])).push([m4.compose(v3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz, "YXZ")), Array.isArray(esc) ? u3.set(...esc) : u3.set(esc, esc, esc)).clone(), tinte]); return lotes[n].length - 1; };
  const VERDE = [[1, 1, 1], [0.78, 0.9, 0.78], [1.15, 1.02, 0.8], [0.8, 0.84, 0.95]];
  for (const q of mapa.muebles) {
    const ry = q.g * Math.PI / 2, v = q.v || 0; let n = q.t; if (n === "archivador" && v > 0.6) n = "archivadorAbierto"; if (n === "mesa") continue;
    pon(n, q.x, 0, q.z, ry + (q.gira || (n === "silla" ? v * 0.5 - 0.25 : 0)), n === "silla" ? (v > 0.5 ? [1.5, 0.9, 0.5] : [0.8, 1, 0.75]) : VERDE[n === "casillero" ? 0 : Math.floor(v * 3.99)]); lotes[n][lotes[n].length - 1][2] = q;
  }
  mapa.puertas.forEach(p => pon("marco", p.x, 0, p.z, p.eje === 0 ? Math.PI / 2 : 0));
  for (const t of mapa.tubos) pon("tubo", t.x, M.ALTO, t.z);
  { const q = mapa.salida; pon("salida", q.x, 0, q.z, q.g * Math.PI / 2); }
  // Enchufes a 30 cm y rejillas en el cielo
  for (let k = 0; k < 130; k++) { const t = r.uno(luz.hoja.lista); if (t.tipo !== 1 || t.n < 6) continue; const b = (t.b0 + 2 + r() * (t.n - 4)) * CEL, p = (t.a + (t.g < 2 ? 1 : 0)) * CEL, x = t.g % 2 ? p : b, z = t.g % 2 ? b : p; if (mapa.muebles.some(q => Math.abs(q.x - x) < q.hx + 0.2 && Math.abs(q.z - z) < q.hz + 0.2)) continue; pon("enchufe", x, 0.3, z, t.g * Math.PI / 2, [1, 1, 1], 1, 0, r() < 0.06 ? 0.5 : 0); }
  for (let k = 0; k < 46; k++) { const x = r.ent(0, 15) * 3 + 2.7 + 0.0, z = r.ent(0, 19) * 2.4 + 2.1, i = Math.floor(x / CEL), j = Math.floor(z / CEL); let bien = true; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (!vac(i + a, j + b) || s[(j + b) * N + i + a]) bien = false; if (bien) pon("rejilla", x, M.ALTO, z, r.ent(0, 3) * Math.PI / 2); }
  // Ductos: rectos, codos, abrazaderas y la cinta de color que dice cuál es cuál
  const CINTA = [[1.35, 0.16, 0.10], [1.9, 1.9, 1.75], [0.16, 0.36, 0.95]];
  mapa.ductos.forEach((d, k) => {
    const y = M.ALTO - 0.075;
    for (let i = 1; i < d.length; i++) {
      const [ax, az] = d[i - 1], [bx, bz] = d[i], l = Math.abs(bx - ax) + Math.abs(bz - az); if (l < 0.01) continue;
      const g = Math.atan2(bx - ax, bz - az); pon("ducto", ax, y, az, g, [1, 1, 1], [1, 1, l]);
      if (i < d.length - 1) pon("codo", bx, y, bz);
      for (let a = 0.7; a < l - 0.3; a += 1.6) pon("abrazadera", ax + (bx - ax) * a / l, y, az + (bz - az) * a / l, g);
      for (let a = 0.35; a < l - 0.15; a += 2.4) pon("anillo", ax + (bx - ax) * a / l, y, az + (bz - az) * a / l, g, CINTA[k]);
    }
    const t = mapa.tableros[k]; pon("anillo", t.x - GIROS[t.g][0] * 0.02, 2.2, t.z - GIROS[t.g][1] * 0.02, 0, CINTA[k], [1.5, 1.5, 1.5], Math.PI / 2);
  });
  if (!piezas.anillo) { const g = new THREE.CylinderGeometry(0.0155, 0.0155, 0.075, 12, 1, true).rotateX(Math.PI / 2).toNonIndexed(), n = g.attributes.position.count; g.setAttribute("aCol", new THREE.BufferAttribute(new Uint8Array(n * 3).map((_, i) => [255, 5, 150][i % 3]), 3, true)); piezas.anillo = g; }
  // De cada pieza se dibujan solo las que están a una distancia en que se notan.
  const mallas = {}, LEJOS = { enchufe: 11, abrazadera: 13, codo: 16, anillo: 24, ducto: 40, rejilla: 22, tubo: 24, silla: 30 }; let ux = 1e9, uz = 1e9;
  const elige = p => { if ((p.x - ux) ** 2 + (p.z - uz) ** 2 < 1.5) return; ux = p.x; uz = p.z; for (const q of Object.values(mallas)) { const { l, at, R } = q.userData; let k = 0; for (const [m, c, , no] of l) { if (no) continue; const e = m.elements, lar = e[10] > 1.5 || e[8] > 1.5 || e[10] < -1.5 || e[8] < -1.5 ? 50 : R; if ((e[12] - ux) ** 2 + (e[14] - uz) ** 2 > lar * lar) continue; q.setMatrixAt(k, m); at.array.set(c, k * 3); k++; } q.count = k; q.instanceMatrix.needsUpdate = true; at.needsUpdate = true; } };
  const lote = (n, l, material, sombra) => {
    const g = piezas[n].clone(), q = new THREE.InstancedMesh(g, material, l.length), t = new Float32Array(l.length * 3);
    const at = new THREE.InstancedBufferAttribute(t, 3); g.setAttribute("aTinte", at); q.userData = { l, at, R: LEJOS[n] || 34 };
    q.castShadow = sombra; q.receiveShadow = true; q.frustumCulled = false; G.add(q); mallas[n] = q; return q;
  };
  const SIN = new Set(["enchufe", "tubo", "rejilla", "ducto", "codo", "abrazadera", "anillo"]);
  for (const [n, l] of Object.entries(lotes)) lote(n, l, mat.objeto, !SIN.has(n));

  /* --- lo que se mueve --- */
  const suelta = (n, tinte = [1, 1, 1]) => { const g = piezas[n].clone(), c = g.attributes.position.count, t = new Float32Array(c * 3); for (let i = 0; i < c; i++) t.set(tinte, i * 3); g.setAttribute("aTinte", new THREE.BufferAttribute(t, 3)); const q = new THREE.Mesh(g, mat.objeto); q.castShadow = q.receiveShadow = true; G.add(q); return q; };
  const hojas = mapa.puertas.map(p => { const q = suelta("hoja"); if (p.eje === 0) { q.position.set(p.x, 0, p.z + 0.4925 * p.bis); q.userData.g = p.bis > 0 ? Math.PI / 2 : -Math.PI / 2; } else { q.position.set(p.x - 0.4925 * p.bis, 0, p.z); q.userData.g = p.bis > 0 ? 0 : Math.PI; } return q; });
  const palancas = mapa.tableros.map(t => { const q = suelta("palanca"); q.castShadow = false; q.position.set(t.x + GIROS[t.g][0] * 0.075, 1.35, t.z + GIROS[t.g][1] * 0.075); q.rotation.order = "YXZ"; q.rotation.y = t.g * Math.PI / 2; return q; });
  const sal = mapa.salida, hojaS = suelta("hojaSalida", [0.62, 0.8, 0.66]); { const d = GIROS[sal.g], l = [d[1], -d[0]]; hojaS.position.set(sal.x - l[0] * 0.5 + d[0] * 0.02, 0, sal.z - l[1] * 0.5 + d[1] * 0.02); hojaS.rotation.y = sal.g * Math.PI / 2; }

  /* --- luces chicas: pilotos y el letrero --- */
  const emis = (geo, x, y, z, ry, color) => { const q = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color })); q.position.set(x, y, z); q.rotation.y = ry; G.add(q); return q; };
  const D = GIROS[sal.g], Lx = D[1], Lz = -D[0], luzP = new THREE.SphereGeometry(0.014, 10, 8), g0 = sal.g * Math.PI / 2;
  const pilotos = [0, 1, 2].map(i => emis(luzP, sal.x + Lx * 0.78 + D[0] * 0.056, 1.38 - i * 0.075, sal.z + Lz * 0.78 + D[1] * 0.056, g0, 0xff0000));
  const luzTab = mapa.tableros.map(t => emis(luzP, t.x + GIROS[t.g][0] * 0.07 + GIROS[t.g][1] * 0.17, 1.62, t.z + GIROS[t.g][1] * 0.07 - GIROS[t.g][0] * 0.17, 0, 0xff0000));
  const letra = document.createElement("canvas"); letra.width = 256; letra.height = 116; { const c = letra.getContext("2d"); c.fillStyle = "#021a0a"; c.fillRect(0, 0, 256, 116); c.fillStyle = "#c8ffd8"; c.font = "800 70px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SALIDA", 128, 62, 230); }
  const tl = new THREE.CanvasTexture(letra); tl.colorSpace = THREE.SRGBColorSpace;
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.19), new THREE.MeshBasicMaterial({ map: tl })); letrero.position.set(sal.x + D[0] * 0.067, 2.37, sal.z + D[1] * 0.067); letrero.rotation.y = g0; G.add(letrero);
  const verde = new THREE.PointLight(0x35ff7a, 0, 16, 1.7); verde.position.set(sal.x + D[0] * 0.55, 2.25, sal.z + D[1] * 0.55); G.add(verde);

  /* --- tubos --- */
  { const g = new THREE.PlaneGeometry(1.156, 0.556).rotateX(Math.PI / 2), q = new THREE.InstancedMesh(g, mat.tubo, mapa.tubos.length), a = new Float32Array(mapa.tubos.length * 2); mapa.tubos.forEach((t, i) => { q.setMatrixAt(i, m4.makeTranslation(t.x, M.ALTO - 0.004, t.z)); a[i * 2] = t.sec; a[i * 2 + 1] = t.vive ? 1 : 0; }); g.setAttribute("aSec", new THREE.InstancedBufferAttribute(a, 2)); q.frustumCulled = false; G.add(q); }

  /* --- papeles, pilas, cintas --- */
  const col0 = [1.9, 0.5, 0.34], VER = "varying vec2 vU;\n", tapa = "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;", telas = [];
  // El papel deja pasar un poco de luz: por eso la cara de atrás no es negra
  const matHoja = (n, mano) => { const t = new THREE.CanvasTexture(chica(n, mapa, mano ? 768 : 512)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; telas.push(t); return mat.hecho({ side: THREE.DoubleSide }, { vert: VER, vertPos: "vU = uv;" + (mano ? tapa : ""), decl: "uniform sampler2D tHoja; varying vec2 vU;\n", extra: { tHoja: { value: t } }, cuerpo: "vec4 h = texture2D(tHoja, vU); if (h.a < .5) discard; diffuseColor = vec4(h.rgb * .92, 1.); rug = .82; " + (mano ? "E = irrSonda(cameraPosition, nMun);" : "vec4 D, I; plano(vMun, 0., D, I); E = irrad(D, I, vMun);") }); };
  const hojaMalla = (n, mano) => { const q = new THREE.Mesh(forma(THREE, n), matHoja(n, mano)); q.receiveShadow = !mano; return q; };
  const sueltos = mapa.sueltos.map(o => { let q; if (o.t === "nota" || o.t === "plano") { q = hojaMalla(o.n); G.add(q); q.position.set(o.x, 0.004, o.z); q.rotation.y = o.g; } else if (o.t === "lata") { q = suelta("lata", col0); q.position.set(o.x, 0.034, o.z); q.rotation.set(Math.PI / 2, 0, o.g, "XYZ"); } else { q = suelta("pila"); q.position.set(o.x, 0.019, o.z); q.rotation.set(-Math.PI / 2, 0, o.g); } return q; });
  const fusibles = mapa.tableros.map(t => { const q = suelta("fusible"); q.castShadow = false; q.position.set(t.x + GIROS[t.g][1] * -0.185 + GIROS[t.g][0] * 0.089, 1.335, t.z - GIROS[t.g][0] * -0.185 + GIROS[t.g][1] * 0.089); q.rotation.y = t.g * Math.PI / 2; return q; });
  // El teléfono de disco: base, dial, horquilla y auricular. Suena: el auricular tiembla. Contestado: queda descolgado al lado.
  const fono = mapa.fono ? (() => {
    const g = new THREE.Group(), p = (geo, x, y, z, rx = 0, k = 5, c = 0.30) => { const h = geo.toNonIndexed(), n = h.attributes.position.count; h.rotateX(rx); h.setAttribute("aCol", new THREE.BufferAttribute(new Uint8Array(n * 3).map((_, i) => [235, k * 32 + 5, c * 255][i % 3]), 3, true)); h.setAttribute("aTinte", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const q = new THREE.Mesh(h, mat.objeto); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
    const B = new THREE.CylinderGeometry(0.075, 0.125, 0.075, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 1); g.add(p(B, 0, 0.038, 0), p(new THREE.CylinderGeometry(0.052, 0.056, 0.014, 24), 0, 0.066, 0.052, 0.62, 5, 0.5), p(new THREE.CylinderGeometry(0.020, 0.020, 0.018, 16), 0, 0.072, 0.056, 0.62, 5, 0.9), p(new THREE.BoxGeometry(0.022, 0.03, 0.05), -0.05, 0.088, -0.03), p(new THREE.BoxGeometry(0.022, 0.03, 0.05), 0.05, 0.088, -0.03));
    const a = new THREE.Group(), T1 = new THREE.CylinderGeometry(0.029, 0.034, 0.034, 16); a.add(p(new THREE.CapsuleGeometry(0.0145, 0.15, 4, 10).rotateZ(Math.PI / 2), 0, 0.022, 0), p(T1, -0.092, 0.002, 0), p(T1, 0.092, 0.002, 0)); a.position.set(0, 0.112, -0.03); g.add(a); g.userData.a = a;
    g.position.set(mapa.fono.x, mapa.fono.y, mapa.fono.z); g.rotation.y = mapa.fono.g * Math.PI / 2; G.add(g); return g;
  })() : null;
  // «sillas»: cuando nadie las mira, giran hacia quien está cerca. Solo se ven así aquí; no estorban distinto.
  const sillas = (lotes.silla || []).map(l => ({ l, q: l[2], g: null })); let turno = 0;
  const giraSillas = (est, p, cam) => {
    const s2 = sillas[turno++ % (sillas.length || 1)]; if (!s2) return; const { l, q } = s2, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d > 16 || d < 0.7) return;
    const e = cam.matrixWorld.elements; if (d < 14 && (-(q.x - p.x) * e[8] - (q.z - p.z) * e[10]) / d > 0.35 && M.ve(s, p.x, p.z, q.x, q.z)) return; // la estás viendo
    l[0].compose(v3.set(q.x, 0, q.z), q4.setFromEuler(e3.set(0, Math.atan2(dx, dz), 0, "YXZ")), u3.set(1, 1, 1)); ux = 1e9;
  };
  // Casilleros y archivadores se dibujan enteros y de a muchos; el que se abre se cambia por su versión con partes que se mueven
  const abiertos = [], cajas = [], latas = [];
  const temblor = []; const armaCas = i => { const o = mapa.casilleros[i], ry = o.g * Math.PI / 2, g = new THREE.Group(), c = suelta("casilleroHueco"), a = suelta("casilleroHojaI"), b = suelta("casilleroHojaD"); a.position.set(-0.392, 0, 0.278); b.position.set(0.392, 0, 0.278); g.add(c, a, b); g.position.set(o.x, 0, o.z); g.rotation.y = ry; G.add(g); g.visible = false; return { g, a, b }; };
  const armaCaj = i => { const o = mapa.cajones[i], g = new THREE.Group(), t = VERDE[Math.floor((o.m.v || 0) * 3.99)], c = suelta("archivadorHueco", t), a = suelta("cajon", t); g.add(c, a); g.position.set(o.x, 0, o.z); g.rotation.y = o.g * Math.PI / 2; G.add(g); return { g, a, v: 0 }; };
  const oculta = (n, q, si) => { const m = lotes[n].find(l => l[2] === q); if (m && !!m[3] !== si) { m[3] = si; ux = 1e9; } };
  const gCinta = new THREE.PlaneGeometry(0.30, 0.036), matCinta = mat.hecho({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { cuerpo: "float a = texture2D(tMugre, vMun.xy * 1.7 + vMun.z).b; diffuseColor = vec4(vec3(.66, .10, .05) * (.7 + .5 * a), 1.); rug = .38; E = irrSonda(vMun + nMun * .15, nMun);" });
  let marcas = 0;

  const col = new THREE.Color();
  return {
    hojaMalla, grupo: G, marcasHechas: () => marcas,
    // Ajusta lo que se mueve al estado de la partida
    tiembla(i, f) { temblor[i] = f; }, // alguien golpea ese casillero
    cuadro(est, T, dt, p, cam) {
      if (est.sillas && cam) for (let i = 0; i < 3; i++) giraSillas(est, p, cam);
      if (fono) { const a = fono.userData.a, s2 = est.fono > 0 && est.fono % 4 > 2.1 ? 1 : 0; const descolgado = est.descolgado; a.rotation.set(0, descolgado ? 0.5 : 0, s2 * Math.sin(T * 90) * 0.05); a.position.set(descolgado ? 0.17 : 0, descolgado ? 0.016 : 0.112 + s2 * Math.abs(Math.sin(T * 70)) * 0.004, descolgado ? 0.03 : -0.03); }
      elige(p);
      hojas.forEach((q, i) => { const v = est.puertas[i].v; q.rotation.y = q.userData.g + v * v * (3 - 2 * v) * 1.62; });
      palancas.forEach((q, i) => { const b = est.baja[i], v = b < 0.12 ? b : Math.min(1, 0.05 + b * b * 0.95); q.rotation.x = -1.0 + v * 2.0; });
      const n = est.tab[0] + est.tab[1] + est.tab[2], pul = 0.6 + 0.4 * Math.sin(T * 3);
      pilotos.forEach((q, i) => q.material.color.copy(i < n ? col.setRGB(0.1, 2.4, 0.5) : col.setRGB(2.6 * pul, 0.06, 0.03)));
      luzTab.forEach((q, i) => q.material.color.copy(est.tab[i] ? col.setRGB(0.02, 0.02, 0.02) : col.setRGB(2.4, 0.08, 0.03)));
      const v = n === 3 ? 1 : 0; verde.intensity += (v * 5.5 - verde.intensity) * Math.min(1, dt * 2); const e = 0.03 + verde.intensity * 0.5; letrero.material.color.setRGB(e * 0.5, e, e * 0.6);
      hojaS.rotation.y = g0 + (est.abre ? Math.min(1.25, (hojaS.userData.t = (hojaS.userData.t || 0) + dt) * 1.1) : 0);
      sueltos.forEach((q, i) => { q.visible = !!est.sueltos[i]; });
      fusibles.forEach((q, i) => { q.visible = !!est.fus[i]; });
      mapa.casilleros.forEach((o, i) => { const v = Motor.hojaCas(est, i), te = temblor[i] = temblor[i] > 0.01 ? temblor[i] * Math.exp(-dt * 4.5) : 0, hay = v > 0.001 || te > 0 || est.jug.some(p => p.tras > 0 && p.trasI === i); if (!hay && !abiertos[i]) return; const q = abiertos[i] || (abiertos[i] = armaCas(i)); if (q.g.visible !== hay) { q.g.visible = hay; oculta("casillero", mapa.muebles.find(m => m.t === "casillero" && m.k === i), hay); elige(p); } q.a.rotation.y = -Math.max(0, v * 1.12 - 0.12) * 1.75; q.b.rotation.y = v * 1.92; const z = Math.abs(Math.sin(T * 26)) * te; q.a.rotation.y -= z * 0.075; q.b.rotation.y += Math.abs(Math.sin(T * 26 + 0.7)) * te * 0.06; q.g.position.set(o.x + Math.sin(T * 61) * 0.006 * te, 0, o.z + Math.sin(T * 53) * 0.006 * te); });
      const reg = []; for (const p of est.jug) if (p.haz > 0 && p.hazQ === "registra" && p.mira) reg[p.mira.i] = p.haz;
      mapa.cajones.forEach((o, i) => { const h = reg[i]; if (est.caj[i] && h === undefined && !cajas[i]) return; let q = cajas[i]; if (!q) { q = cajas[i] = armaCaj(i); oculta("archivador", o.m, true); elige(p); } let m = est.caj[i] ? 0 : 0.33; if (h !== undefined) { const u = Math.max(0, Math.min(1, (h - 0.12) / 0.36)); m = 0.33 * u * u * (3 - 2 * u); } q.v += (m - q.v) * (1 - Math.exp(-dt * (h !== undefined ? 22 : 9))); q.a.position.z = q.v; });
      est.latas.forEach((l, i) => { let q = latas[i]; if (!q) { q = latas[i] = suelta("lata", col0); q.userData.g = i * 1.7; } q.visible = true; q.position.set(l.x, l.y, l.z); const w = Math.hypot(l.vx, l.vz); if (l.y > 0.05) { q.rotation.set(q.rotation.x + dt * 13, q.userData.g, q.rotation.z + dt * 7); } else { q.userData.r = (q.userData.r || 0) + w * dt / 0.033; q.rotation.set(Math.PI / 2, 0, w > 0.05 ? Math.atan2(l.vx, l.vz) + Math.PI / 2 : q.rotation.z); } }); for (let i = est.latas.length; i < latas.length; i++) latas[i].visible = false;
      while (marcas < est.marcas.length) { const o = est.marcas[marcas++], d = GIROS[o.g]; for (const a of [0.72, -0.78]) { const q = new THREE.Mesh(gCinta, matCinta); q.position.set(o.x + d[0] * 0.004, o.y, o.z + d[1] * 0.004); q.rotation.set(0, o.g * Math.PI / 2, a + (marcas % 5) * 0.03, "YXZ"); q.receiveShadow = true; G.add(q); } }
    },
    suelta() { telas.forEach(t => t.dispose()); ctx.escena.remove(G); G.traverse(o => { if (o.geometry && !Object.values(piezas).includes(o.geometry)) o.geometry.dispose(); }); luz.suelta(); },
  };
}
