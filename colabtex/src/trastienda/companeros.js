/* Tus compañeros: traje de protección con huesos, linterna y nombre. La pose
   sale del estado de la partida, como la del Inquilino. */
import { baja } from "./baja.js";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { lee } from "./mundo.js";
import M from "../../../juegos/trastienda/motor/mapa.js";
const mz = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
import { careta } from "./fila.js";
export const COLORES = [[.42, .28, .035], [.40, .125, .028], [.25, .255, .225], [.08, .165, .20]];

// Vueltas de la pierna, sacadas de cómo camina y corre una persona: [momento 0..1, ángulo]. m: muslo (+ adelante), r: rodilla doblada, p: punta del pie.
const ANDA = { m: [[0, 0.42], [0.15, 0.30], [0.5, -0.28], [0.6, -0.20], [0.75, 0.25], [0.88, 0.47]], r: [[0, 0.06], [0.12, 0.22], [0.4, 0.05], [0.5, 0.26], [0.62, 0.82], [0.72, 1.0], [0.87, 0.34]], p: [[0, 0.06], [0.1, -0.08], [0.4, 0.18], [0.55, -0.34], [0.7, -0.06], [0.88, 0.06]] };
const CORRE = { m: [[0, 0.52], [0.15, 0.20], [0.35, -0.42], [0.45, -0.40], [0.6, 0.12], [0.75, 0.82], [0.88, 0.92]], r: [[0, 0.30], [0.12, 0.56], [0.3, 0.26], [0.42, 0.55], [0.55, 1.58], [0.68, 1.90], [0.82, 1.18], [0.93, 0.44]], p: [[0, 0.05], [0.15, 0.22], [0.35, -0.55], [0.5, -0.45], [0.75, 0.0], [0.9, 0.05]] };
function ciclo(P, u) { // curva cerrada que pasa por los puntos
  const n = P.length; let i = n - 1; for (let k = 0; k < n; k++) if (u < P[k][0]) { i = k - 1; break; } if (i < 0) i = n - 1;
  const at = k => { const q = ((k % n) + n) % n; return [P[q][0] + Math.floor(k / n), P[q][1]]; }, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), h = c[0] - b[0], t = (u - b[0]) / h, m0 = (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = (d[1] - b[1]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m1;
}

export async function crea(ctx, mat, piezas) {
  const [buf, j] = await Promise.all([baja(ctx.url("mod/traje.bin"), "arrayBuffer"), baja(ctx.url("mod/traje.json"), "json")]), d = lee(buf, j, true), g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(d.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(d.n, 3, true)); g.setAttribute("aCol", new THREE.BufferAttribute(d.c, 3, true));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(d.i, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(d.w, 4, true)); g.setIndex(new THREE.BufferAttribute(d.t, 1));
  const tela = c => mat.hecho({}, {
    vert: "attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", vertPos: "vCol = aCol; vLoc = position; vNl = normal;",
    decl: "uniform vec3 uTela; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", extra: { uTela: { value: new THREE.Color(...c) } },
    cuerpo: /* glsl */`
      int k = int(vCol.g * 255. / 48.); vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z;
      vec3 f = texture2D(tMugre, vLoc.zy * 1.7).rgb * w.x + texture2D(tMugre, vLoc.xy * 1.7 + .4).rgb * w.z + texture2D(tMugre, vLoc.xz * 1.7).rgb * w.y, f2 = texture2D(tMugre, vLoc.xy * 6. + vLoc.z * 4.).rgb;
      float ba = smoothstep(.95, .05, vLoc.y + (f.b - .5) * .7), su = clamp(ba * .8 + smoothstep(.45, .8, f.r) * .55 + smoothstep(.6, .85, f2.g) * .3, 0., 1.); vec3 c = uTela * (.80 + .35 * f.b); rug = .40 + .22 * f2.b;
      if (k == 1) { c = vec3(.012, .013, .012); rug = .10 + .22 * smoothstep(.5, .85, f.b + f2.b * .3); su *= .25; } else if (k == 2) { c = vec3(.032, .034, .030); rug = .46; } else if (k == 3) { c = vec3(.055, .060, .050); rug = .52; } else if (k == 4) { c = vec3(.42, .42, .38); rug = .42; }
      c = mix(c, vec3(.105, .072, .036) * (.6 + .8 * f2.b), su * .86); rug = mix(rug, .82, su * .7); diffuseColor = vec4(c * mix(.25, 1., vCol.r), 1.); oc = vCol.r; E = irrSonda(vMun + nMun * .1, nMun);`,
  });
  const base = (() => {
    const L = [], abs = j.huesos.map(h => h[2]); j.huesos.forEach(([n, p, c], i) => { const b = new THREE.Bone(); b.name = n; const q = p >= 0 ? abs[p] : [0, 0, 0]; b.position.set(c[0] - q[0], c[1] - q[1], c[2] - q[2]); if (p >= 0) L[p].add(b); L.push(b); void i; });
    const m = new THREE.SkinnedMesh(g); m.add(L[0]); m.bind(new THREE.Skeleton(L)); return m;
  })();
  const gl = piezas.linterna.clone(), n = gl.attributes.position.count; gl.setAttribute("aTinte", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const dc = document.createElement("canvas"); dc.width = dc.height = 128; { const k = dc.getContext("2d"), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,244,214,1)"); q.addColorStop(.12, "rgba(255,232,180,.65)"); q.addColorStop(.4, "rgba(255,214,140,.12)"); q.addColorStop(1, "rgba(255,200,120,0)"); k.fillStyle = q; k.fillRect(0, 0, 128, 128); }
  const brillo = new THREE.CanvasTexture(dc), L1 = 0.40, L2 = 0.405, v = new THREE.Vector3(), v2 = new THREE.Vector3(); let gente = [];

  let conCareta = false;
  function uno(k, luz) {
    const o = new THREE.Group(), m = clone(base); m.material = tela(COLORES[k % 4]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m); const H = {}; m.traverse(b => { if (b.isBone) H[b.name] = b; });
    const li = new THREE.Mesh(gl, mat.objeto); li.position.set(0.0, -0.085, -0.035); li.rotation.x = -Math.PI / 2; H.manoD.add(li); ctx.escena.add(o);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0x000000 })); ctx.escena.add(spr);
    const foco = luz ? new THREE.SpotLight(0xffedca, 0, 24, 0.5, 0.55, 1.75) : null, meta = new THREE.Object3D(); if (foco) { foco.target = meta; ctx.escena.add(foco, meta); }
    const ca = conCareta ? careta(mat, k) : null; if (ca) { ca.position.set(0, 0.10, -0.02); ca.visible = false; H.cabeza.add(ca); } return { k, o, m, H, li, ca, spr, foco, meta, y: 0, giro: 0, on: 0, ag: 0, vel: 0, cae: 0, ley: 0, can: 0 };
  }
  return {
    // Una vez por partida: los focos cambian la cuenta de luces y eso recompila todo.
    arma(est) { for (const p of gente) { ctx.escena.remove(p.o, p.spr, p.meta); if (p.foco) { ctx.escena.remove(p.foco); p.foco.dispose(); } p.m.material.dispose(); p.m.skeleton.dispose(); } conCareta = est.nivel === 5; gente = est.jug.map((j2, k) => k === est.yo ? null : uno(k, true)).filter(Boolean); },
    cuadro(est, a, dt, T, cam, ojos, nombres, ui) { // `ojos`: por quién miras (no se dibuja)
      const s1 = t => 1 - Math.exp(-dt / t);
      for (const p of gente) {
        const j = est.jug[p.k], q = est.inq, H = p.H, ve = j.vivo && !j.fuera && p.k !== ojos; p.o.visible = ve; const conF = !!est.fue && est.fue.e === "mano" && est.fue.k === p.k && !!est.fue.l, luzOn = ve && !conF && j.linterna && !j.preso && (j.dentro < 0 || est.nivel === 3) && !(j.caido > 0) && !(j.tras > 0) ? 1 : 0; p.on += (luzOn - p.on) * s1(0.03); p.li.visible = !conF; if (ve && est.fue) { const M2 = ctx.manos || (ctx.manos = []); const q2 = p.H.manoD.getWorldPosition(M2[p.k] || (M2[p.k] = new THREE.Vector3())); q2.x -= Math.sin(p.giro) * 0.07; q2.z -= Math.cos(p.giro) * 0.07; q2.y -= 0.015; }
        if (!ve) { p.spr.visible = false; if (p.foco) p.foco.intensity = p.k === ojos ? 0 : 30 * p.on; ui.nombre(p.k, null); continue; }
        const x = mz(j.xa === undefined ? j.x : j.xa, j.x, a), z = mz(j.za === undefined ? j.z : j.za, j.z, a); p.vel += ((j.v || 0) - p.vel) * s1(0.1); const nv = est.nivel, arr = nv === 3 ? (j.dentro >= 0 ? 1 : j.tras > 0 ? (j.trasQ > 0 ? 1 - j.tras / j.trasD : j.tras / j.trasD) : 0) : 0; p.arr = (p.arr || 0) + (arr - (p.arr || 0)) * s1(0.08); p.ag += ((j.agachado || j.dentro >= 0 && nv === 3 ? 1 : 0) - p.ag) * s1(0.13); p.cae += ((j.caido > 0 ? 1 : 0) - p.cae) * s1(0.16);
        let dg = j.giro - p.giro; dg = Math.atan2(Math.sin(dg), Math.cos(dg)); const quieto = p.vel < 0.3; if (!quieto || Math.abs(dg) > 0.7) p.giro += dg * s1(quieto ? 0.25 : 0.1); let tor = j.giro - p.giro; tor = Math.atan2(Math.sin(tor), Math.cos(tor));
        // Cada pierna recorre la misma vuelta, a media vuelta una de otra; 0 es cuando ese pie toca el piso (lado > 0: el derecho).
        const cor = lim((p.vel - 2.3) / 2, 0, 1), an = lim(p.vel / 1.2, 0, 1), atr = p.cae, ad = Math.sign(-(j.vx * Math.sin(p.giro) + j.vz * Math.cos(p.giro))) || 1, g0 = (j.pie + (j.lado > 0 ? 0 : 1)) / 2, ga = ad > 0 ? g0 : 1 - g0, quie = 1 - an;
        const pata = (fa, l) => {
          let mu = mz(ciclo(ANDA.m, fa), ciclo(CORRE.m, fa), cor) * an * (1 - p.ag * 0.3), ro = -mz(ciclo(ANDA.r, fa), ciclo(CORRE.r, fa), cor) * an, to = mz(ciclo(ANDA.p, fa), ciclo(CORRE.p, fa), cor) * an;
          mu += 0.05 * quie + p.ag * 0.92; ro -= 0.10 * quie + p.ag * 1.80; mu = mu * (1 - atr * 0.8) + atr * 0.25 * Math.sin(T * 13 + (l === "I" ? 0 : 3)); ro -= atr * 0.3; if (p.can > 0.01) { mu += p.can * 0.22; ro -= p.can * 0.42; }
          H["muslo" + l].rotation.set(mu, 0, (l === "I" ? 1 : -1) * (0.03 + p.ag * 0.12 - cor * 0.02)); H["pierna" + l].rotation.x = ro; H["pie" + l].rotation.x = -(mu + ro) * mz(0.95, 0.72, cor * an) + to - atr * 0.6; return Math.cos(mu) * L1 + Math.cos(mu + ro) * L2;
        };
        const h = Math.max(pata((ga + 0.5) % 1, "I"), pata(ga, "D")), al2 = 0.775 + 0.040 * Math.cos((2 * ga - 0.86) * 6.2832), y0 = mz(h, al2, cor * an), giraC = Math.cos((ga - 0.92) * 6.2832); // giraC: +1 con la rodilla derecha arriba
        // Agotado: se dobla y el pecho sube y baja
        p.can += (lim((0.4 - j.aire) * 2.5, 0, 1) * quie * (1 - p.ag) - p.can) * s1(0.5); const jad = Math.sin(T * 7.5) * p.can;
        H.pelvis.position.y = y0 + 0.145; H.pelvis.rotation.set(-p.ag * 0.30 - cor * 0.13 * an - p.can * 0.16, giraC * mz(0.08, 0.15, cor) * an, Math.cos((ga - 0.15) * 6.2832) * 0.035 * an); H.lumbar.rotation.set(-p.ag * 0.28 - cor * 0.12 - p.can * 0.22, tor * 0.3 - giraC * 0.10 * an, 0); H.pecho.rotation.set(-p.ag * 0.10 + Math.sin(T * 1.4 + p.k) * 0.012 + atr * 0.25 - p.can * 0.12 + jad * 0.05, tor * 0.35 - giraC * mz(0.09, 0.20, cor) * an, 0);
        const tron = -p.ag * 0.68 - cor * 0.25 * an + atr * 0.25 - p.can * 0.5; H.cabeza.rotation.set(j.alza * 0.75 - tron * mz(0.85, 0.8, cor) + atr * 0.5 - p.can * 0.12, tor * 0.35 + giraC * 0.06 * cor, Math.sin(T * 0.5 + p.k * 2) * 0.03);
        // Los brazos van con la pierna contraria. La derecha lleva la linterna: al correr bracea menos, para no perder el haz
        const usa = Math.max(j.haz > 0 ? 1 : 0, j.tras > 0 ? Math.min(1, Math.sin(Math.min(1, (1 - j.tras / j.trasD) * (j.trasQ > 0 ? 2.6 : 3.4)) * Math.PI) * 1.5) : 0), bI = giraC * an, bD = -giraC * an, cc = cor * an;
        H.brazoD.rotation.set(mz(mz(0.42 + j.alza * 0.8 - tron, 0.10 + bD * 0.62 - tron * 0.5, cc * 0.8), 0.2, atr), 0, -0.02 - cc * 0.10); H.anteD.rotation.set(mz(mz(1.12, 1.50 + bD * 0.28, cc), 0.5, atr) + bD * 0.05 * (1 - cor), 0, 0.16 + cc * 0.14); H.manoD.rotation.set(mz(mz(0.02, -0.25, cc), 0.4, atr), 0, 0);
        H.brazoI.rotation.set(mz(mz(0.06 + bI * mz(0.34, 0.82, cor) - tron * mz(0.6, 0.35, cor) + p.can * 0.35, 1.45, usa), 1.2 + Math.sin(T * 17) * 0.5, atr), 0, 0.05 + usa * 0.1 + cc * 0.12); H.anteI.rotation.set(mz(0.22 + Math.max(0, bI) * 0.18 * (1 - cor) + cc * (1.32 + bI * 0.30) + usa * 0.35, 0.8, atr), 0, -0.04 - cc * 0.25); H.manoI.rotation.set(0.1 + cc * 0.2, 0, 0);
        p.o.position.set(x, (est.mapa.alto ? est.mapa.alto(x, z) : 0) + atr * 0.42 - (j.hund || 0) + p.arr * 1.36, z); p.o.rotation.set(0, p.giro, 0); if (atr > 0.01) { p.o.rotation.y = q.giro + Math.PI; p.o.position.x += Math.sin(T * 21) * 0.02 * atr; } p.li.visible = !j.preso; if (p.ca) p.ca.visible = est.llevan > 0; p.o.updateMatrixWorld(true);
        // Luz: el haz sale de su mano hacia donde mira
        const al = lim(j.alza, -1.2, 1.2), dx = -Math.sin(j.giro) * Math.cos(al), dy = Math.sin(al), dz = -Math.cos(j.giro) * Math.cos(al); p.li.localToWorld(v.set(0, 0, -0.14)); if (p.foco) { p.foco.position.copy(v); p.meta.position.set(v.x + dx * 6, v.y + dy * 6 - 0.3, v.z + dz * 6); p.foco.intensity = 15 * p.on; }
        v2.copy(cam.position).sub(v); const di = v2.length(), fr = Math.max(0, (v2.x * dx + v2.y * dy + v2.z * dz) / (di || 1)), br = p.on * (0.05 + Math.pow(fr, 5) * 2.4); p.spr.visible = br > 0.004; p.spr.position.copy(v).addScaledVector(v2, 0.06 / (di || 1)); p.spr.scale.setScalar(0.22 + Math.pow(fr, 5) * 0.75); p.spr.material.color.setRGB(br * 5, br * 4.4, br * 3.2);
        // El nombre, solo de cerca y si lo tienes a la vista
        // También el de quien está encerrado, frente a su casillero.
        const cas = j.preso ? est.mapa.casilleros[j.dentro] : null, cerca = di < 7 && (cas ? M.ve(est.mapa.s, cam.position.x, cam.position.z, cas.fx, cas.fz) : j.dentro < 0 && M.ve(est.mapa.s, cam.position.x, cam.position.z, x, z)); if (cerca) { v2.set(x, p.o.position.y + mz(1.98, 1.5, p.ag), z).project(cam); ui.nombre(p.k, v2.z < 1 && Math.abs(v2.x) < 1.1 ? { x: v2.x * 50 + 50, y: 50 - v2.y * 50, t: nombres[p.k], o: lim((7 - di) / 2, 0, 1) } : null); } else ui.nombre(p.k, null);
      }
    },
    get gente() { return gente; },
  };
}
