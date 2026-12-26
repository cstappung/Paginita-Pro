/* El Camillero (nivel 6) y la Rastrera (nivel 7) en pantalla. El primero usa el
   cuerpo y las poses de criatura.js, y aquí se le ponen las manos en la camilla.
   La segunda anda en cuatro patas y se mueve entera desde aquí. Todo sale del
   estado de la partida y del reloj de la pantalla: nada decide. */
import * as THREE from "three";
import M from "../../../../juegos/trastienda/motor/mapa.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;

export const NOMBRES = { 6: "camillero", 7: "rastrera" };
const DECL = "varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n";
export const pieles = ({ VERT, PARTES, CIERRE }) => ({
  // Túnica manchada, piel sin sol, goma del delantal y los guantes, metal, zuecos y la mascarilla húmeda
  camillero: mat => mat.hecho({}, { ...VERT, decl: DECL, cuerpo: PARTES + /* glsl */`
      vec3 c; float gx = f2.b;
      if (k == 0) { c = mix(vec3(.34, .39, .33), vec3(.22, .24, .18), smoothstep(.35, .75, f.r + f.g * .4)) * (.72 + .5 * f2.b); float sa = smoothstep(.62, .74, f.b * .55 + f2.r * .35 + .22 * smoothstep(1.7, .9, vLoc.y)); c = mix(c, vec3(.135, .052, .030), sa * .85); rug = .84; }
      else if (k == 1) { c = mix(vec3(.47, .42, .36), vec3(.30, .22, .20), smoothstep(.35, .75, f.b)) * (.75 + .4 * f2.b); c = mix(c, vec3(.24, .22, .28), smoothstep(.55, .8, f2.g) * .4); rug = .42; }
      else if (k == 2) { c = mix(vec3(.165, .060, .040), vec3(.070, .026, .020), smoothstep(.3, .7, f.b)) * (.75 + .5 * f2.b); rug = .20 + .22 * f2.b; }
      else if (k == 3) { c = vec3(.72, .74, .74) * (.75 + .3 * f2.b); met = .92; rug = .10 + .10 * f2.b; }
      else if (k == 4) { c = vec3(.026, .024, .022) * (.7 + .6 * f2.b); rug = .34; }
      else { c = mix(vec3(.60, .64, .62), vec3(.36, .33, .24), smoothstep(.40, .72, f.b + .30 * smoothstep(.10, .0, abs(vLoc.y - 2.285)))) * (.8 + .3 * f2.b); rug = .85; }` + CIERRE + " if (k == 3) E *= 2.2;" }),
  // Cera, trapo rojo del uniforme, pelo mojado, dientes y uñas
  rastrera: mat => mat.hecho({}, { ...VERT, decl: DECL, cuerpo: PARTES + /* glsl */`
      vec3 c; float gx = f2.b;
      if (k == 0) { float ve = smoothstep(.45, .50, f2.g + (f.b - .5) * .3) * smoothstep(.55, .50, f2.g + (f.b - .5) * .3); c = mix(vec3(.47, .41, .36), vec3(.32, .23, .21), smoothstep(.3, .75, f.b)) * (.75 + .4 * f2.b); c = mix(c, vec3(.27, .22, .33), ve * .5); c = mix(c, vec3(.105, .085, .065), smoothstep(.24, .03, vLoc.y + (f2.b - .5) * .12) * .85); rug = .28 + .22 * f2.b; }
      else if (k == 1) { c = mix(vec3(.36, .035, .030), vec3(.13, .045, .030), smoothstep(.3, .7, f.b + f.r * .3)) * (.7 + .5 * f2.b); rug = .85; }
      else if (k == 2) { c = vec3(.022, .018, .015) * (.6 + 1.2 * f2.b); rug = .24; }
      else if (k == 3) { c = vec3(.62, .53, .34) * (.55 + .6 * f2.b); rug = .24; }
      else { c = vec3(.20, .15, .10) * (.6 + .6 * f2.b); rug = .30; }` + CIERRE }),
});
const escarcha = mat => mat.hecho({}, { vert: "varying vec3 vLoc;\n", vertPos: "vLoc = position;", decl: "varying vec3 vLoc;\n", cuerpo: /* glsl */`
      float a = texture2D(tMugre, vMun.xz * .9 + vMun.y).b, b = texture2D(tMugre, vMun.xy * 3.7 + vMun.z).b, n = smoothstep(-.2, .7, nMun.y + (b - .5) * .7); vec3 c = mix(vec3(.20, .24, .27), vec3(.80, .88, .93), clamp(n + smoothstep(.45, .7, a * .6 + b * .4) * .5, 0., 1.)) * (.8 + .3 * b);
      diffuseColor = vec4(c, 1.); rug = mix(.22, .75, n); nMun = normalize(nMun + (vec3(a, b, texture2D(tMugre, vMun.zy * 5.).b) - .5) * .35); E = irrSonda(vMun + nMun * .1, nMun) + vec3(.03, .05, .07);` });

/* Un miembro de dos huesos que tiene que llegar a un punto (en el espacio del
   modelo). `polo`: hacia dónde apunta el codo o la rodilla. */
const Q = () => new THREE.Quaternion(), V = () => new THREE.Vector3();
const a1 = V(), a2 = V(), a3 = V(), a4 = V(), a5 = V(), q1 = Q(), q2 = Q(), q3 = Q(), q4 = Q(), mm = new THREE.Matrix4(), mi = new THREE.Matrix4();
export function alcanza(raiz, U, L, W, meta, polo, palma) {
  mi.copy(raiz.matrixWorld).invert(); mm.multiplyMatrices(mi, U.parent.matrixWorld); mm.decompose(a5, q4, a4); a1.copy(U.position).applyMatrix4(mm);              // el hombro
  const la = L.position.length(), lb = W.position.length(); a2.subVectors(meta, a1); const d = lim(a2.length(), Math.abs(la - lb) + 0.02, (la + lb) * 0.998); a2.normalize();
  const x = (la * la - lb * lb + d * d) / (2 * d), y = Math.sqrt(Math.max(0, la * la - x * x)); a3.copy(polo).addScaledVector(a2, -polo.dot(a2)).normalize();
  const cod = a4.copy(a2).multiplyScalar(x).addScaledVector(a3, y), ant = a5.copy(a2).multiplyScalar(d).sub(cod).normalize(); cod.normalize();
  q1.setFromUnitVectors(a2.copy(L.position).normalize(), cod); q2.setFromUnitVectors(a2.copy(W.position).normalize(), ant); q4.invert();
  U.quaternion.copy(q4).multiply(q1); L.quaternion.copy(q3.copy(q1).invert()).multiply(q2); if (palma) W.quaternion.copy(q3.copy(q2).invert()).multiply(palma);
}

export function crea(ctx, mat, piezas) {
  let camilla = null; const s = { x: 0, z: 0, giro: 0, D: 1.55, va: 0, ys: 0, golpe: 0, fase: 0, anda: 0, corre: 0, alza: 0, cab: 0, cabY: 0, baja: 0, emb: 0, mu: 0, lado: 0, dob: 0.26 }, sua = (k, v, dt, t) => { s[k] += (v - s[k]) * (1 - Math.exp(-dt / t)); }, m1 = V(), po = V(), pal = Q(), e = new THREE.Euler(), ZX = new THREE.Vector3(0, 0, 1), GIR = Q().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), look = new THREE.Matrix4(), ARR = new THREE.Vector3(0, 1, 0), hielo = {};
  const armaCamilla = () => { const g = piezas.camillaCorreas.clone(), n = g.attributes.position.count, t = new Float32Array(n * 3); for (let i = 0; i < n; i++) t.set([0.55, 0.72, 1.35], i * 3); g.setAttribute("aTinte", new THREE.BufferAttribute(t, 3)); const q = new THREE.Mesh(g, mat.objeto); q.castShadow = q.receiveShadow = true; ctx.escena.add(q); return q; };
  return {
    esconde() { if (camilla) camilla.visible = false; }, golpe(v) { s.golpe = v; }, embiste() { s.emb = 1; },
    // Las manos en la barra, y la camilla por delante
    empuja(est, malla, H, x, z, giro, dt, T, atr) {
      if (!camilla) camilla = armaCamilla(); const q = est.inq, fx = -Math.sin(giro), fz = -Math.cos(giro), hay = M.rayo(est.mapa.s, x, z, fx, fz, 3), D = lim(hay - 1.06, 0.95, 1.55), mov = lim((q.anda || 0) / 4, 0, 1);
      if (Math.hypot(x - s.x, z - s.z) > 2) { s.giro = giro; s.D = D; } s.x = x; s.z = z; let g = giro - s.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); s.giro += g * (1 - Math.exp(-dt / 0.05)); sua("D", D, dt, 0.08); s.golpe *= Math.exp(-dt * 5);
      const te = Math.sin(T * 43) * 0.006 * mov + Math.sin(T * 61) * 0.02 * s.golpe, ry = s.giro + Math.PI / 2; camilla.visible = !atr; camilla.position.set(x + fx * (s.D - s.golpe * 0.12), Math.abs(Math.sin(T * 37)) * 0.006 * mov + s.golpe * 0.03, z + fz * (s.D - s.golpe * 0.12)); camilla.rotation.set(te, ry + Math.sin(T * 2.3) * 0.02 * mov, te * 0.6, "YXZ");
      if (atr) return; { // va inclinado sobre la barra, y se agacha más donde hay dintel
        let li = 0; for (const k of [0, 0.5, 1]) if (est.mapa.s[Math.floor((z + fz * k) / M.CEL) * M.N + Math.floor((x + fx * k) / M.CEL)] === 2) li = 1; sua("dob", 0.26 + li * 0.30, dt, 0.12); H.lumbar.rotation.x -= s.dob; H.pecho.rotation.x -= s.dob * 0.6; H.cuello.rotation.x += s.dob * 0.7; H.cabeza.rotation.x += s.dob * 0.6; }
      malla.updateMatrixWorld(true); for (const [l, sg] of [["I", 1], ["D", -1]]) { m1.set(sg * 0.22, 0.93 + te, -(s.D - 1.06)); alcanza(malla, H["brazo" + l], H["ante" + l], H["mano" + l], m1, po.set(sg * 0.7, -0.2, 0.8), pal.setFromEuler(e.set(1.15, 0, sg * 0.15))); for (let k = 0; k < 5; k++) { H["dedo" + k + l].rotation.set(0, 0, -sg * 1.0); H["punta" + k + l].rotation.set(0, 0, -sg * 1.1); } }
    },
    // La Rastrera. Pie y mano contrarios van juntos; la mano que apoya no resbala.
    rastrea(est, malla, H, x, z, dt, T, ojos, primera) {
      const q = est.inq, atr = q.est === "atrapa", caza = q.est === "persigue", E = q.madre ? 1.36 : 1, mov = (q.anda || 0) / E, enc = q.est === "encerrada", come = q.est === "come" && q.mastica > 0; malla.scale.setScalar(E);
      if (primera) { s.giro = q.giro; s.fase = 0; } let g = q.giro - s.giro; g = Math.atan2(Math.sin(g), Math.cos(g)); s.giro += g * (1 - Math.exp(-dt / 0.10)); s.emb *= Math.exp(-dt * 5.5);
      const L = mz(0.62, 1.15, s.corre); s.fase = (s.fase + mov * dt / L * 0.62) % 1; sua("anda", lim(mov / 0.8, 0, 1), dt, 0.12); sua("corre", caza && q.t > 0.75 ? 1 : 0, dt, 0.2); sua("alza", atr ? 1 : caza && q.t < 0.8 ? 0.55 : enc ? 0.16 : 0, dt, atr ? 0.07 : 0.14); sua("baja", come ? 1 : q.duda > 0 ? -0.6 : 0, dt, 0.2);
      const an = s.anda, al = s.alza, ro = Math.sin(s.fase * 6.283), em = s.emb, A = L * 0.5 * an;
      // el tronco: ondula al andar; se levanta para chillar, para embestir y para el final
      const y = mz(0.60 + 0.02 * Math.sin(s.fase * 12.57) * an + 0.012 * Math.sin(T * 2.1), 0.80, al) - em * 0.05, cab = 0.10 * s.corre; H.pelvis.position.set(ro * 0.02 * an, y, 0.46 - al * 0.20 - em * 0.42); H.pelvis.rotation.set(al * 0.62 - em * 0.12, ro * 0.13 * an, ro * 0.07 * an);
      H.lumbar.rotation.set(al * 0.34 + cab, -ro * 0.16 * an, 0); H.pecho.rotation.set(al * 0.20 - cab, -ro * 0.12 * an, -ro * 0.06 * an + 0.02 * Math.sin(T * 1.7));
      const busca = q.est === "husmea" || q.est === "ronda" ? 1 : q.est === "rastrea" ? (q.duda > 0 ? 0.9 : 0.35) : 0; sua("mu", busca, dt, 0.3); s.cabY = Math.sin(T * 2.6) * 0.55 * s.mu + Math.sin(T * 7.1) * 0.05 * s.mu; const ol = Math.max(0, Math.sin(T * 13)) * 0.05 * s.mu;
      H.cuello.rotation.set(mz(-0.10 + s.corre * 0.42 - s.baja * 0.22, 0.1, al) + (come ? Math.sin(T * 9) * 0.10 : 0), s.cabY * 0.5, 0); H.cabeza.rotation.set(mz(0.04 + s.corre * 0.35 - s.baja * 0.12 + ol, 0.2, al) + (come ? Math.sin(T * 9 + 1) * 0.12 : 0), s.cabY * 0.6, Math.sin(T * 1.3) * 0.12 + (come ? Math.sin(T * 17) * 0.16 : 0) + (caza ? Math.sin(T * 21) * 0.07 : 0));
      malla.position.set(x, 0, z); malla.rotation.y = s.giro; malla.updateMatrixWorld(true);
      if (atr && ojos) { // de un salto a la cara: el cuerpo se queda a la distancia en que cabe
        H.cabeza.getWorldPosition(m1); const d = Math.hypot(m1.x - ojos.x, m1.z - ojos.z) || 1, l = Math.hypot(x - ojos.x, z - ojos.z) || 1, f = d - mz(0.62, 0.50, lim(q.t / 1.6, 0, 1)); sua("va", lim(f, -1.2, 1.5), dt, 0.06); sua("ys", lim(ojos.y - 0.04 - m1.y, -0.6, 1.0), dt, 0.06); malla.position.set(x + (ojos.x - x) / l * s.va, s.ys, z + (ojos.z - z) / l * s.va); malla.updateMatrixWorld(true);
      } else { s.va = 0; s.ys = 0; }
      if ((caza || atr) && ojos) { H.cabeza.getWorldPosition(m1); look.lookAt(ojos, m1, ARR); q1.setFromRotationMatrix(look).multiply(GIR); H.cuello.getWorldQuaternion(q2).invert(); q1.premultiply(q2).multiply(q3.setFromAxisAngle(ZX, Math.sin(T * 26) * 0.09 * (atr ? 1 : 0.5))).multiply(q4.setFromEuler(e.set(0.06, 0, 0))); H.cabeza.quaternion.slerp(q1, atr ? 0.95 : 0.75); }
      const mi2 = atr ? 1 : 0; for (const [l, sg] of [["I", 1], ["D", -1]]) for (const mano of [1, 0]) {
        const o = ((mano ? 0 : 0.5) + (sg > 0 ? 0 : 0.5)) % 1, u = (s.fase + o) % 1, ap = 0.62; let dz, dy = 0; if (u < ap) dz = mz(-A, A, u / ap); else { const w = (u - ap) / (1 - ap); dz = mz(A, -A, w * w * (3 - 2 * w)); dy = Math.sin(w * Math.PI) * mz(0.09, 0.17, s.corre) * an; }
        const bx = mano ? 0.40 : 0.40, bz = mano ? -0.50 : 0.60, by = mano ? 0.112 : 0.095; m1.set(sg * (bx - 0.05 * s.corre), by + dy - (malla.position.y / E), bz + dz + (mano ? em * -0.35 : 0));
        if (mano && al > 0.01 && !enc) { const at = (caza ? 1 : 1) * al, ab = mi2; m1.lerp(a5.set(sg * mz(0.36, 0.20, ab), mz(0.9, 1.28, ab) + Math.sin(T * 19 + sg) * 0.03, mz(-0.95, -0.98, ab)), ab ? at : at * 0.35); if (ab) m1.y -= malla.position.y * 0.2; }
        if (mano && enc) { const w = lim(em * 1.6, 0, 1); m1.y += w * 0.55; m1.z -= w * 0.3; }
        pal.setFromEuler(e.set(mano ? al * (mi2 ? 1.25 : 0.5) + dy * 2.4 : dy * -2, sg * 0.06, 0)); alcanza(malla, H[(mano ? "brazo" : "muslo") + l], H[(mano ? "ante" : "pierna") + l], H[(mano ? "mano" : "pie") + l], m1, po.set(sg * 0.62, mi2 && mano ? -0.5 : 1, mano ? 0.12 : -0.2), pal);
        if (mano) for (let k = 0; k < 5; k++) { const c = 0.10 + dy * 2.2 + al * (0.25 + 0.2 * Math.sin(T * 11 + k * 1.7)); H["dedo" + k + l].rotation.set(-c * 0.7, 0, 0); H["punta" + k + l].rotation.set(-c * 1.3, 0, 0); }
      }
    },
    // Lo que queda en la cámara: la misma malla, dura y blanca. Se saca una sola vez, con la pose del último instante.
    congela(malla, G, C, boca) {
      const g = malla.geometry, n = g.attributes.position.count, p = new Float32Array(n * 3), h = new THREE.BufferGeometry(), v = m1; malla.updateMatrixWorld(true); malla.skeleton.update(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i); malla.applyBoneTransform(i, v); v.applyMatrix4(malla.matrixWorld); p[i * 3] = v.x; p[i * 3 + 1] = Math.max(0.004, v.y); p[i * 3 + 2] = v.z; }
      h.setAttribute("position", new THREE.BufferAttribute(p, 3)); h.setIndex(g.index); h.computeVertexNormals(); const q = new THREE.Mesh(h, hielo.m || (hielo.m = escarcha(mat))); q.castShadow = q.receiveShadow = true; h.computeBoundingSphere(); const c = h.boundingSphere.center; if (Math.hypot(c.x - C.x, c.z - C.z) > 2.6) q.position.set(C.x - c.x, 0, C.z + boca * 0.9 - c.z); G.add(q); return q;
    },
  };
}
