/* Tus compañeros: traje de protección con huesos, linterna y nombre. La pose
   sale del estado de la partida, como la del Inquilino. */
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { lee } from "./mundo.js";
import M from "../../../juegos/trastienda/motor/mapa.js";
const mz = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const COLORES = [[.42, .28, .035], [.40, .125, .028], [.25, .255, .225], [.08, .165, .20]];

export async function crea(ctx, mat, piezas) {
  const [buf, j] = await Promise.all([fetch(ctx.url("mod/traje.bin")).then(r => r.arrayBuffer()), fetch(ctx.url("mod/traje.json")).then(r => r.json())]), d = lee(buf, j, true), g = new THREE.BufferGeometry();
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

  function uno(k, luz) {
    const o = new THREE.Group(), m = clone(base); m.material = tela(COLORES[k % 4]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m); const H = {}; m.traverse(b => { if (b.isBone) H[b.name] = b; });
    const li = new THREE.Mesh(gl, mat.objeto); li.position.set(0.0, -0.085, -0.035); li.rotation.x = -Math.PI / 2; H.manoD.add(li); ctx.escena.add(o);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0x000000 })); ctx.escena.add(spr);
    const foco = luz ? new THREE.SpotLight(0xffedca, 0, 24, 0.5, 0.55, 1.75) : null, meta = new THREE.Object3D(); if (foco) { foco.target = meta; ctx.escena.add(foco, meta); }
    return { k, o, m, H, li, spr, foco, meta, y: 0, giro: 0, on: 0, ag: 0, vel: 0, cae: 0, ley: 0 };
  }
  return {
    // Una vez por partida: los focos cambian la cuenta de luces y eso recompila todo.
    arma(est) { for (const p of gente) { ctx.escena.remove(p.o, p.spr, p.meta); if (p.foco) { ctx.escena.remove(p.foco); p.foco.dispose(); } p.m.material.dispose(); p.m.skeleton.dispose(); } gente = est.jug.map((j2, k) => k === est.yo ? null : uno(k, true)).filter(Boolean); },
    cuadro(est, a, dt, T, cam, ojos, nombres, ui) { // `ojos`: por quién miras (no se dibuja)
      const s1 = t => 1 - Math.exp(-dt / t);
      for (const p of gente) {
        const j = est.jug[p.k], q = est.inq, H = p.H, ve = j.vivo && !j.fuera && p.k !== ojos; p.o.visible = ve; const luzOn = ve && j.linterna && !j.preso && j.dentro < 0 && !(j.caido > 0) ? 1 : 0; p.on += (luzOn - p.on) * s1(0.03);
        if (!ve) { p.spr.visible = false; if (p.foco) p.foco.intensity = p.k === ojos ? 0 : 30 * p.on; ui.nombre(p.k, null); continue; }
        const x = mz(j.xa === undefined ? j.x : j.xa, j.x, a), z = mz(j.za === undefined ? j.z : j.za, j.z, a); p.vel += ((j.v || 0) - p.vel) * s1(0.1); p.ag += ((j.agachado ? 1 : 0) - p.ag) * s1(0.13); p.cae += ((j.caido > 0 ? 1 : 0) - p.cae) * s1(0.16);
        let dg = j.giro - p.giro; dg = Math.atan2(Math.sin(dg), Math.cos(dg)); const quieto = p.vel < 0.3; if (!quieto || Math.abs(dg) > 0.7) p.giro += dg * s1(quieto ? 0.25 : 0.1); let tor = j.giro - p.giro; tor = Math.atan2(Math.sin(tor), Math.cos(tor));
        const f = (j.pie + (j.lado > 0 ? 0 : 1)) * Math.PI, cor = lim((p.vel - 2.3) / 2, 0, 1), an = lim(p.vel / 1.2, 0, 1), A = mz(0.40, 0.78, cor) * an * (1 - p.ag * 0.35), atr = p.cae;
        const ad = Math.sign(-(j.vx * Math.sin(p.giro) + j.vz * Math.cos(p.giro))) || 1, ab = 0.05 + p.ag * 0.92 + cor * 0.16;
        const pata = (o, l) => { const c = Math.sin(f + o) * ad, w = Math.cos(f + o); const mu = c * A + ab * (1 - atr * .8) + atr * 0.25 * Math.sin(T * 13 + o), ro = -(ab * 1.95 + Math.max(0, w) * mz(0.55, 1.35, cor) * an) - atr * 0.3; H["muslo" + l].rotation.set(mu, 0, (l === "I" ? 1 : -1) * (0.03 + p.ag * 0.12)); H["pierna" + l].rotation.x = ro; H["pie" + l].rotation.x = -(mu + ro) * 0.95 - atr * 0.6; return Math.cos(mu) * L1 + Math.cos(mu + ro) * L2; };
        const h = Math.max(pata(0, "I"), pata(Math.PI, "D")); H.pelvis.position.y = h + 0.145; H.pelvis.rotation.set(-p.ag * 0.30 - cor * 0.10, Math.sin(f) * 0.09 * an, 0); H.lumbar.rotation.set(-p.ag * 0.28 - cor * 0.08, tor * 0.3 - Math.sin(f) * 0.07 * an, 0); H.pecho.rotation.set(-p.ag * 0.10 + Math.sin(T * 1.4 + p.k) * 0.012 + atr * 0.25, tor * 0.35 - Math.sin(f) * 0.08 * an, 0);
        const tron = -p.ag * 0.68 - cor * 0.18 + atr * 0.25; H.cabeza.rotation.set(j.alza * 0.75 - tron * 0.85 + atr * 0.5, tor * 0.35, Math.sin(T * 0.5 + p.k * 2) * 0.03);
        // La derecha lleva la linterna adelante; la izquierda acompaña el paso o sujeta la palanca
        const usa = j.haz > 0 ? 1 : 0; H.brazoD.rotation.set(mz(0.42 + j.alza * 0.8 - tron, 0.2, atr), 0, -0.02); H.anteD.rotation.set(mz(1.12, 0.5, atr) - Math.sin(f) * 0.05 * an, 0, 0.16); H.manoD.rotation.set(mz(0.02, 0.4, atr), 0, 0);
        H.brazoI.rotation.set(mz(mz(0.06 - Math.sin(f) * ad * mz(0.38, 0.75, cor) * an - tron * 0.6, 1.45, usa), 1.2 + Math.sin(T * 17) * 0.5, atr), 0, 0.05 + usa * 0.1); H.anteI.rotation.set(mz(0.22 + cor * 1.05 + usa * 0.35, 0.8, atr), 0, -0.04); H.manoI.rotation.set(0.1, 0, 0);
        p.o.position.set(x, atr * 0.42, z); p.o.rotation.set(0, p.giro, 0); if (atr > 0.01) { p.o.rotation.y = q.giro + Math.PI; p.o.position.x += Math.sin(T * 21) * 0.02 * atr; } p.li.visible = !j.preso; p.o.updateMatrixWorld(true);
        // Luz: el haz sale de su mano hacia donde mira
        const al = lim(j.alza, -1.2, 1.2), dx = -Math.sin(j.giro) * Math.cos(al), dy = Math.sin(al), dz = -Math.cos(j.giro) * Math.cos(al); p.li.localToWorld(v.set(0, 0, -0.14)); if (p.foco) { p.foco.position.copy(v); p.meta.position.set(v.x + dx * 6, v.y + dy * 6 - 0.3, v.z + dz * 6); p.foco.intensity = 15 * p.on; }
        v2.copy(cam.position).sub(v); const di = v2.length(), fr = Math.max(0, (v2.x * dx + v2.y * dy + v2.z * dz) / (di || 1)), br = p.on * (0.05 + Math.pow(fr, 5) * 2.4); p.spr.visible = br > 0.004; p.spr.position.copy(v).addScaledVector(v2, 0.06 / (di || 1)); p.spr.scale.setScalar(0.22 + Math.pow(fr, 5) * 0.75); p.spr.material.color.setRGB(br * 5, br * 4.4, br * 3.2);
        // El nombre, solo de cerca y si lo tienes a la vista
        const cerca = di < 7 && !j.preso && j.dentro < 0 && M.ve(est.mapa.s, cam.position.x, cam.position.z, x, z); if (cerca) { v2.set(x, p.o.position.y + mz(1.98, 1.5, p.ag), z).project(cam); ui.nombre(p.k, v2.z < 1 && Math.abs(v2.x) < 1.1 ? { x: v2.x * 50 + 50, y: 50 - v2.y * 50, t: nombres[p.k], o: lim((7 - di) / 2, 0, 1) } : null); } else ui.nombre(p.k, null);
      }
    },
    get gente() { return gente; },
  };
}
