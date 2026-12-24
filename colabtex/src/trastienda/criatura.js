/* El Inquilino en pantalla: una piel con huesos y poses calculadas desde el
   estado de la partida (nunca con reloj propio: todos ven lo mismo). */
import * as THREE from "three";
import { lee } from "./mundo.js";
import M from "../../../juegos/trastienda/motor/mapa.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;

export async function crea(ctx, mat) {
  const [buf, j] = await Promise.all([fetch(ctx.url("mod/inquilino.bin")).then(r => r.arrayBuffer()), fetch(ctx.url("mod/inquilino.json")).then(r => r.json())]);
  const d = lee(buf, j, true), g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(d.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(d.n, 3, true)); g.setAttribute("aCol", new THREE.BufferAttribute(d.c, 3, true));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(d.i, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(d.w, 4, true)); g.setIndex(new THREE.BufferAttribute(d.t, 1));
  const m = mat.hecho({}, {
    vert: "attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", vertPos: "vCol = aCol; vLoc = position; vNl = normal;",
    decl: "uniform sampler2D tPapC, tPapN; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", extra: { tPapC: { value: mat.X.papelC }, tPapN: { value: mat.X.papelN } },
    cuerpo: /* glsl */`
      vec3 w = pow(abs(vNl), vec3(5.)); w /= w.x + w.y + w.z; vec2 a = vLoc.zy / 1.2, b = vLoc.xy / 1.2, e = vLoc.xz / 1.2;
      vec3 c = texture2D(tPapC, a).rgb * w.x + texture2D(tPapC, b).rgb * w.z + texture2D(tPapC, e).rgb * w.y;
      vec3 f = texture2D(tMugre, a * 5.).rgb * w.x + texture2D(tMugre, b * 5. + .3).rgb * w.z + texture2D(tMugre, e * 5. + .6).rgb * w.y, f2 = texture2D(tMugre, a * 14.).rgb * w.x + texture2D(tMugre, b * 14. + .3).rgb * w.z + texture2D(tMugre, e * 14. + .6).rgb * w.y; float pa = smoothstep(.36, .62, vCol.g + (f.b - .5) * .55 + (f2.b - .5) * .35);
      float bor = pa * (1. - pa) * 4.; vec3 pulpa = mix(vec3(.052, .030, .021), vec3(.13, .075, .045), f.b) * (.7 + .6 * f2.b);
      c = c * mix(vec3(.62, .54, .42), vec3(.95), vCol.b) * (.72 + .5 * f.b); c = mix(c, c * vec3(.5, .4, .3), smoothstep(.2, .8, f.r + f.g * .5));
      c = mix(pulpa, c, pa) * (1. - bor * .45); diffuseColor = vec4(c * mix(.12, 1., smoothstep(.12, .75, vCol.r)), 1.); rug = mix(.44 + .2 * f2.b, .78, pa); float di = smoothstep(.9, .98, vCol.b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.44, .36, .22) * (.55 + .6 * f.b), di); rug = mix(rug, .36, di); oc = vCol.r * mix(.8, 1., pa);
      float gx = (f.b + f2.b * .6) * (1. - di); vec3 bump = vec3(dFdx(gx), dFdy(gx), 0.); vec3 dx = dFdx(vMun), dy = dFdy(vMun); vec3 r1 = cross(dy, nMun), r2 = cross(nMun, dx); float de = dot(dx, r1);
      nMun = normalize(abs(de) * nMun - sign(de) * .0042 * (bump.x * r1 + bump.y * r2)); E = irrSonda(vMun + nMun * .1, nMun);`,
  });
  // La normal y el lugar de verdad salen después de mover los huesos.
  const antes = m.onBeforeCompile; m.onBeforeCompile = s => { antes(s); };
  const H = {}, L = [], abs = j.huesos.map(h => h[2]);
  j.huesos.forEach(([n, p, c], i) => { const b = new THREE.Bone(); b.name = n; const q = p >= 0 ? abs[p] : [0, 0, 0]; b.position.set(c[0] - q[0], c[1] - q[1], c[2] - q[2]); b.userData.p = b.position.clone(); if (p >= 0) L[p].add(b); L.push(b); H[n] = b; void i; });
  const malla = new THREE.SkinnedMesh(g, m); malla.add(L[0]); malla.bind(new THREE.Skeleton(L)); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false; ctx.escena.add(malla);
  const s = { fase: 0, lean: 0, corre: 0, anda: 0, agacha: 0, alza: 0, ladea: 0, cab: 0, giro: 0, tic: 0, ticT: 2, asoma: 0, tx: 0, toma: 0 }, sua = (k, v, dt, t) => { s[k] += (v - s[k]) * (1 - Math.exp(-dt / t)); };
  const v1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), mt = new THREE.Matrix4(), ARR = new THREE.Vector3(0, 1, 0), EJE = new THREE.Vector3(0, 0, 1), GIR = new THREE.Quaternion().setFromAxisAngle(ARR, Math.PI);
  const L1 = 0.571, L2 = 0.62;

  return {
    malla, H,
    cuadro(est, a, dt, T, ojos) {
      const q = est.inq, ve = ctx.muestraInq !== undefined ? ctx.muestraInq : !q.fuera || q.est === "atrapa"; malla.visible = ve; if (!ve) { s.primera = 1; return; }
      const x = mz(q.xa === undefined ? q.x : q.xa, q.x, a), z = mz(q.za === undefined ? q.z : q.za, q.z, a);
      const mov = q.anda || 0, caza = q.est === "persigue", atr = q.est === "atrapa";
      s.fase += mov * dt / (caza ? 1.35 : 0.92) * Math.PI;
      sua("anda", lim(mov / 1.0, 0, 1), dt, 0.15); sua("corre", caza && q.t > 0.5 ? 1 : 0, dt, 0.25); sua("alza", atr ? 1 : caza ? (q.t < 0.7 ? 0.2 : 0.88) : 0, dt, atr ? 0.09 : 0.3);
      // Bajo un dintel se dobla
      let bajo = 0; const S = est.mapa.s, N = M.N; for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k += 2) { const c = (Math.floor(z / 0.2) + i) * N + Math.floor(x / 0.2) + k; if (S[c] === 2) bajo = 1; }
      sua("toma", atr ? 1 : 0, dt, 0.12); sua("agacha", bajo, dt, 0.2); sua("asoma", q.est === "asoma" ? 1 : 0, dt, 0.4);
      let gd = q.giro - s.giro; gd = Math.atan2(Math.sin(gd), Math.cos(gd)); s.giro += gd * (1 - Math.exp(-dt / 0.09));
      if ((s.ticT -= dt) < 0) { s.ticT = 0.8 + (est.paso * 7919 % 100) / 28; s.tic = ((est.paso * 104729 % 200) / 100 - 1) * 0.35; }
      s.tx += (s.tic - s.tx) * (1 - Math.exp(-dt / 0.05));
      const f = s.fase, sn = Math.sin(f), A = mz(0.36, 0.72, s.corre) * s.anda, res = Math.sin(T * 1.7) * 0.5 + 0.5;
      // piernas: cadera adelante y rodilla que se dobla al pasar
      const doble = 0.20 + s.agacha * 0.62 + s.corre * 0.42 + s.alza * 0.22 + s.toma * 0.42, px = -doble * 0.45;   // cuánto se encorva
      const ab = 0.17 + s.agacha * 0.34 + s.corre * 0.2 + s.alza * 0.12;
      const pata = (o, l) => { const c = Math.sin(f + o), v = Math.cos(f + o); const mu = c * A + ab, ro = -(ab * 1.9 + Math.max(0, v) * mz(0.62, 1.25, s.corre) * s.anda); H["muslo" + l].rotation.set(mu - px, 0, (l === "I" ? 1 : -1) * 0.02); H["pierna" + l].rotation.x = ro; H["pie" + l].rotation.x = -(mu + ro) - Math.max(0, v) * 0.45 * s.anda * Math.max(0, -c + 0.3); return Math.cos(mu) * L1 + Math.cos(mu + ro) * L2 + 0.085; };
      const h = Math.max(pata(0, "I"), pata(Math.PI, "D"));
      const p = H.pelvis; p.position.set(Math.sin(f) * 0.022 * s.anda, h + 0.0, 0.03 + doble * 0.10); p.rotation.set(px, Math.sin(f) * 0.09 * s.anda, Math.sin(f) * 0.05 * s.anda);
      H.lumbar.rotation.set(-doble * 0.55 - res * 0.015, Math.sin(f + 0.4) * -0.08 * s.anda, 0.05 + s.asoma * 0.18); H.pecho.rotation.set(-doble * 0.45 + res * 0.02, Math.sin(f + 0.7) * -0.1 * s.anda, -0.03 + s.asoma * 0.16);
      H.cuello.rotation.set(doble * 0.5 - 0.12, 0, 0.12 + s.tx * 0.3);
      // la cabeza busca a quien tiene cerca
      let hx = 0, hy = 0; if (ojos) { const ang = Math.atan2(x - ojos.x, z - ojos.z) - s.giro; hy = lim(Math.atan2(Math.sin(ang), Math.cos(ang)), -1, 1) * (q.est === "busca" || q.est === "ronda" ? 0.15 : 0.75); hx = lim(Math.atan2(ojos.y - 2.0, Math.hypot(ojos.x - x, ojos.z - z)), -0.7, 0.4); }
      H.cabeza.rotation.set(doble * 0.62 + hx * 0.7, hy, 0.2 * Math.sin(T * 0.6) + s.tx + s.asoma * 0.35);
      for (const [l, sg, o] of [["I", 1, Math.PI], ["D", -1, 0]]) {
        const b = Math.sin(f + o) * mz(0.22, 0.35, s.corre) * s.anda, al = s.alza;
        H["brazo" + l].rotation.set(mz(0.12 + doble * 0.95 + b, 1.75 + doble * 0.85 + b * 0.5, al), 0, sg * mz(0.06, atr ? -0.22 : -0.06, al) + sg * 0.03 * res);
        H["ante" + l].rotation.set(mz(0.16 + Math.max(0, b) * 0.6, atr ? 0.35 : 0.55, al), 0, sg * mz(0, -0.05, al)); H["mano" + l].rotation.set(mz(0.12, atr ? -0.1 : -0.45, al), 0, sg * mz(0, 0.1, al));
        for (let k = 0; k < 5; k++) { const c = mz(0.22 + 0.10 * Math.sin(T * 1.3 + k * 1.7 + sg), atr ? 0.75 : 0.12 + 0.12 * Math.sin(T * 9 + k * 2), al), ap = (k - 1.5) * 0.09 * (1 + al); H["dedo" + k + l].rotation.set(k < 4 ? ap : 0, 0, -sg * c * (k < 4 ? 1 : 0.4)); H["punta" + k + l].rotation.set(0, 0, -sg * c * 1.2); }
      }
      s.sep = atr ? s.sep || 0 : 0;
      if (s.asoma > 0.05) { H.brazoI.rotation.x += s.asoma * 0.5; H.anteI.rotation.x += s.asoma * 0.9; }
      malla.position.set(x, 0, z); if (atr && ojos) { const l = Math.hypot(x - ojos.x, z - ojos.z) || 1; malla.position.x += (x - ojos.x) / l * s.sep; malla.position.z += (z - ojos.z) / l * s.sep; } malla.rotation.y = s.giro; malla.receiveShadow = !atr;
      // De cerca la cara te sigue, sin importar cómo esté doblado el cuerpo
      // Encandilado: se encoge, da vuelta la cara y se la tapa con los brazos
      const lz = q.ciego > 0 ? 1 : 0; s.luz = (s.luz || 0) + (lz - (s.luz || 0)) * (1 - Math.exp(-dt / (lz ? 0.07 : 0.3))); if (s.luz > 0.01) { const w = s.luz, tb = Math.sin(T * 31) * 0.05 * w; H.brazoI.rotation.x = mz(H.brazoI.rotation.x, 1.85 + tb, w); H.brazoD.rotation.x = mz(H.brazoD.rotation.x, 1.65 - tb, w); H.anteI.rotation.x = mz(H.anteI.rotation.x, 1.55, w); H.anteD.rotation.x = mz(H.anteD.rotation.x, 1.75, w); H.brazoI.rotation.z += 0.28 * w; H.brazoD.rotation.z -= 0.28 * w; }
      const mi = Math.max(s.toma, caza ? s.corre * 0.85 : 0) * (1 - s.luz * 0.9); if (mi > 0.02 && ojos) { malla.updateMatrixWorld(true); H.cabeza.getWorldPosition(v1); mt.lookAt(ojos, v1, ARR); q1.setFromRotationMatrix(mt).multiply(GIR); H.cuello.getWorldQuaternion(q2).invert(); q1.premultiply(q2).multiply(q3.setFromAxisAngle(EJE, s.tx * 0.5 + 0.12 * Math.sin(T * 23) * s.toma)); H.cabeza.quaternion.slerp(q1, mi); }
      // Al atraparte se queda a la distancia en que la cara cabe entera; en un celular de pie, un poco más atrás.
      if (atr && ojos) { this.cara(v1); s.sep = lim(s.sep + (mz(0.80, 0.60, lim((ctx.camara.aspect - 0.5) / 0.7, 0, 1)) - 0.14 * lim(q.t / 1.6, 0, 1) - Math.hypot(v1.x - ojos.x, v1.z - ojos.z)) * (1 - Math.exp(-dt / 0.06)), 0, 0.75); }
    },
    // Dónde queda la cara, para el abrazo final
    cara(v) { return H.cabeza.localToWorld(v.set(0, 0.075, -0.13)); },
    suelta() { ctx.escena.remove(malla); g.dispose(); },
  };
}
