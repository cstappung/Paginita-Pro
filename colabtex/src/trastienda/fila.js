/* Nivel 5: los invitados del trencito (motor/fila.js dice dónde va cada uno).
   Manteles de fiesta con un globo por cabeza y una vela encima, tomados de los
   hombros. Todos van en mallas repetidas: son ocho y se dibujan de una vez. */
import * as THREE from "three";
import { bola } from "./vapor.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), TAU = Math.PI * 2, MANTEL = 0, GUANTE = 1, GORRO = 2;
const TELAS = [[.72, .20, .17], [.78, .56, .16], [.20, .42, .58], [.62, .34, .52], [.34, .52, .30]], LATEX = [[.74, .46, .13], [.62, .10, .09], [.12, .30, .60], [.68, .28, .44], [.20, .44, .20]];

// Varias piezas en una sola geometría; `aPar` dice de qué es cada una.
function junta(l) {
  const P = [], N = [], Q = [], I = []; for (const [g, par] of l) { const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { Q.push(par); } const x = g.index ? g.index.array : Array.from({ length: g.attributes.position.count }, (_, i) => i); for (const i of x) I.push(i + b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("aPar", new THREE.Float32BufferAttribute(Q, 1)); g.setIndex(I); return g;
}
function cuerpo() { // un mantel sobre unos hombros, con sus pliegues, y los brazos hacia adelante
  const perfil = [[.405, .015], [.398, .10], [.372, .32], [.335, .58], [.300, .84], [.272, 1.08], [.262, 1.24], [.240, 1.35], [.180, 1.425], [.090, 1.465], [.040, 1.50]].map(([x, y]) => new THREE.Vector2(x, y)), g = new THREE.LatheGeometry(perfil, 56), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = Math.pow(1 - lim(y / 1.4, 0, 1), 0.8), f = 1 + k * (0.085 * Math.sin(a * 9 + Math.sin(a * 2) * 1.4) + 0.05 * Math.sin(a * 5 + 1)), h = y > 1.1 ? 1 + 0.22 * Math.abs(Math.sin(a)) : 1; p.setXYZ(i, x * f * h, y + (y < .05 ? 0.018 * Math.sin(a * 9 + 1) : 0), z * f * (y > 1 ? .84 : 1)); } g.computeVertexNormals();
  const l = [[g, MANTEL]]; for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[s * .23, 1.34, .0], [s * .25, 1.27, -.18], [s * .215, 1.31, -.42], [s * .19, 1.36, -.60]].map(q => new THREE.Vector3(...q))), t = new THREE.TubeGeometry(c, 12, .052, 9); l.push([t, MANTEL], [new THREE.SphereGeometry(.052, 12, 9).scale(.95, .62, 1.25).translate(s * .187, 1.372, -.645), GUANTE]); for (let k = 0; k < 3; k++) l.push([new THREE.CapsuleGeometry(.015, .055, 3, 7).rotateX(Math.PI / 2 - .35).translate(s * .187 + (k - 1) * .029, 1.358, -.715), GUANTE]); } return junta(l);
}
function cabeza() { // globo, nudo, y el gorro de cartón con su elástico
  const perfil = Array.from({ length: 25 }, (_, i) => { const u = i / 24 * Math.PI, y = -Math.cos(u); return new THREE.Vector2(Math.max(.0001, Math.sin(u) * .158 * (y < 0 ? 1 - .26 * y * y : 1)), (y + 1) * .188); });
  return junta([[new THREE.LatheGeometry(perfil, 32), MANTEL], [new THREE.ConeGeometry(.02, .035, 10).translate(0, -.008, 0), MANTEL], [new THREE.ConeGeometry(.078, .19, 22, 1, true).rotateZ(-.16).translate(.022, .435, 0), GORRO], [new THREE.CylinderGeometry(.006, .006, .055, 8).translate(.040, .553, 0), GUANTE]]);
}

export function crea(ctx, mapa, mat, G, est0) {
  const n = 8, tex = bola(), inst = (g, m) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; G.add(q); return q; }, tin = (g, l) => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([...l[(i * 2 + (i >> 2)) % l.length], i], i * 4); g.setAttribute("aTin", new THREE.InstancedBufferAttribute(a, 4)); }; void est0; void mapa;
  const VERT = "attribute float aPar; attribute vec4 aTin; varying float vPar; varying vec4 vTin; varying vec3 vLoc;\n", POS = "vPar = aPar; vTin = aTin; vLoc = position;", DECL = "varying float vPar; varying vec4 vTin; varying vec3 vLoc;\n";
  const gC = cuerpo(), gH = cabeza(); tin(gC, TELAS); tin(gH, LATEX);
  const telas = inst(gC, mat.hecho({ side: THREE.DoubleSide }, { vert: VERT, vertPos: POS, decl: DECL, cuerpo: /* glsl */`
      float f = texture2D(tMugre, vLoc.xy * .9 + vTin.w * .37).b, f2 = texture2D(tMugre, vLoc.zy * 4.3 + vTin.w).b, su = texture2D(tMugre, vLoc.xy * .33 + vTin.w * .21 + vLoc.z * .3).r; vec3 c;
      if (vPar > .5) { c = vec3(.66, .63, .56) * (.72 + .4 * f2); rug = .7; }
      else { float a = atan(vLoc.x, vLoc.z); int k = int(mod(vTin.w, 3.)); float fw = fwidth(vLoc.y) * 9. + .02, d;
        if (k == 0) { d = smoothstep(.5 - fw, .5 + fw, abs(fract(a * 2.228) - .5) * 2.); } // rayas
        else if (k == 1) { vec2 q = vec2(a * 2.546, vLoc.y * 7.); q.x += .5 * floor(mod(q.y, 2.)); d = 1. - smoothstep(.24, .24 + fw, length(fract(q) - .5)); } // lunares
        else { vec2 q = abs(fract(vec2(a * 2.228, vLoc.y * 6.)) - .5) * 2.; d = (step(.5, q.x) + step(.5, q.y)) * .5; } // cuadrille
        c = mix(vec3(.70, .64, .52), vTin.rgb, d) * (.66 + .5 * f); c *= mix(vec3(1.), vec3(.50, .40, .30), smoothstep(.35, .75, su) * .8 + smoothstep(.35, .0, vLoc.y) * .5); c *= .86 + .28 * f2; rug = .86; }
      diffuseColor = vec4(c * mix(.45, 1., smoothstep(.0, .5, vLoc.y)), 1.); E = irrSonda(vMun + nMun * .12, nMun) * mix(.55, 1., smoothstep(0., .5, vLoc.y));` }));
  const globos = inst(gH, mat.hecho({ side: THREE.DoubleSide }, { vert: VERT, vertPos: POS, decl: DECL, cuerpo: /* glsl */`
      vec3 V = normalize(cameraPosition - vMun); float bor = 1. - abs(dot(nMun, V)), pol = texture2D(tMugre, vLoc.xy * 2.1 + vLoc.z + vTin.w).b, aj = texture2D(tMugre, vLoc.xy * 9. + vTin.w * .3).b; vec3 c;
      if (vPar > 1.5) { float e = fract(vLoc.y * 13. + atan(vLoc.x - .02, vLoc.z) * .318 + .5); c = mix(vec3(.80, .74, .60), vTin.brg * 1.25, smoothstep(.46, .5, abs(e - .5) * 2.)) * (.65 + .5 * pol); rug = .62; E = irrSonda(vMun + nMun * .1, nMun); }
      else if (vPar > .5) { c = vec3(.85, .78, .66); rug = .4; E = irrSonda(vMun, nMun) + vec3(1.6, .75, .22); }
      else { c = vTin.rgb * (.72 + .45 * pol); vec2 f = vec2(atan(vLoc.x, -vLoc.z) * .158, vLoc.y - .188); f.y += (aj - .5) * .006; vec2 a = vec2(abs(f.x), f.y); float cara = step(vLoc.z, 0.), an = fract(vTin.w * .37);
        // Ojos pintados como puntos o cerrados, y la misma sonrisa para todos
        float ojo = an > .5 ? 1. - smoothstep(.0045, .0065, abs(length(a - vec2(.055, .030)) - .024) + step(f.y, .030)) : 1. - smoothstep(.92, 1.06, length((a - vec2(.052, .044)) / vec2(.014, .024)));
        float boca = (1. - smoothstep(.0055, .0078, abs(length(f - vec2(0., .022)) - .088))) * step(f.y, -.018), fin = 1. - smoothstep(.009, .012, length(a - vec2(.079, -.017))), cach = (1. - smoothstep(.016, .028, length(a - vec2(.098, -.004)))) * .55;
        c = mix(c, vec3(.72, .16, .14), cach * cara); c = mix(c, vec3(.012, .008, .008), max(ojo, max(boca, fin)) * cara * .94);
        diffuseColor.rgb = c; c *= mix(1., .6, bor * bor); rug = .20 + .12 * pol; espej = .4; E = irrSonda(vMun + nMun * .1, nMun) * .85 + irrSonda(vMun, -nMun) * .4 * (.3 + bor) + vec3(.050, .034, .022); }
      diffuseColor = vec4(c, 1.);` }));
  const llamas = Array.from({ length: n }, () => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 })); G.add(q); return q; });
  const luces = [0, 1].map(() => { const l = new THREE.PointLight(0xffa552, 0, 7, 1.6); G.add(l); return l; });
  // Tu lugar: un círculo de luz en el piso. No es un letrero; es la luz de una vela que ya no está.
  const dc = document.createElement("canvas"); dc.width = dc.height = 128; { const k = dc.getContext("2d"), g = k.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, "rgba(255,205,120,.38)"); g.addColorStop(.72, "rgba(255,205,120,.42)"); g.addColorStop(.86, "rgba(255,214,140,.95)"); g.addColorStop(.93, "rgba(255,190,100,.25)"); g.addColorStop(1, "rgba(255,190,100,0)"); k.fillStyle = g; k.fillRect(0, 0, 128, 128); } const td = new THREE.CanvasTexture(dc);
  const sitios = [0, 1, 2, 3].map(() => { const q = new THREE.Mesh(new THREE.PlaneGeometry(.78, .78).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: td, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); q.visible = false; G.add(q); return q; });
  // Los pedazos de goma del que revienta
  const NP = 26, trozos = new THREE.InstancedMesh(new THREE.CircleGeometry(.030, 5), mat.globo(), NP), tT = new Float32Array(NP * 3), pz = []; trozos.geometry.setAttribute("aTinte", new THREE.InstancedBufferAttribute(tT, 3)); trozos.material.side = THREE.DoubleSide; trozos.frustumCulled = false; trozos.visible = false; G.add(trozos);

  const s = Array.from({ length: n }, (_, i) => ({ fase: 0, mira: 0, incl: 0, suelta: 0, x: 0, z: 0, i })), m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(0, 0, 0, "YXZ"), u = new THREE.Vector3(), NADA = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    revienta(i, x, z) {
      const c = LATEX[(i * 2 + (i >> 2)) % LATEX.length]; pz.length = 0; for (let k = 0; k < NP; k++) { const a = Math.random() * TAU, w = 1 + Math.random() * 2.6; pz.push({ x: x + Math.cos(a) * .1, y: 1.72 + Math.random() * .2, z: z + Math.sin(a) * .1, vx: Math.cos(a) * w, vy: Math.random() * 2.4 - .3, vz: Math.sin(a) * w, g: Math.random() * TAU, w: Math.random() * 18 - 9, t: .5 + Math.random() }); tT.set(c, k * 3); } trozos.geometry.attributes.aTinte.needsUpdate = true; trozos.visible = true;
    },
    cuadro(est, T, dt, cam, vo) {
      const f = est.fila; if (!f) return; const k9 = 1 - Math.exp(-dt * 7), yo = est.jug[vo], p = f.mirada >= 0 && est.jug[f.mirada], b = f.baja, luzN = [];
      f.inv.forEach((g, i) => {
        const q = s[i]; if (g.sale) { telas.setMatrixAt(i, NADA); globos.setMatrixAt(i, NADA); llamas[i].visible = false; return; }
        const h = g.vivo ? 1 - .34 * b : 1; q.fase += g.v * dt * 4.1; const an = lim(g.v / .8, 0, 1); q.an = (q.an || 0) + (an - (q.an || 0)) * k9; let x = g.x, z = g.z; // nadie se te mete en la cara
        if (yo && yo.dentro < 0) { const dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz) || 1; if (d < .8) { x += dx / d * (.8 - d); z += dz / d * (.8 - d); } }
        const lado = Math.sin(q.fase + i * .0) * .055 * q.an, bote = Math.abs(Math.cos(q.fase)) * .030 * q.an; telas.setMatrixAt(i, m4.compose(v.set(x, bote, z), q4.setFromEuler(e3.set(g.vivo ? 0 : -.05, g.giro, lado)), u.set(1, h, 1)));
        let m = 0; if (p && g.vivo) { const a = Math.atan2(x - p.x, z - p.z) - g.giro; m = Math.atan2(Math.sin(a), Math.cos(a)); } q.mira += (m - q.mira) * (1 - Math.exp(-dt * 11));
        if (!g.vivo) { globos.setMatrixAt(i, NADA); llamas[i].visible = false; return; }
        const y = 1.50 * h + bote, sx = Math.sin(lado) * -1.5, cx = Math.cos(g.giro), sz = Math.sin(g.giro), hx = x + cx * sx, hz = z - sz * sx; q.incl += (lado * 1.6 - q.incl) * k9; globos.setMatrixAt(i, m4.compose(v.set(hx, y, hz), q4.setFromEuler(e3.set(.02 * Math.sin(T * .9 + i * 2), g.giro + q.mira, q.incl + .03 * Math.sin(i * 5))), u.set(1, 1, 1)));
        v.set(.044, .592, 0).applyMatrix4(m4); const l = llamas[i], fu = .86 + .14 * Math.sin(T * 13 + i * 2.1) * Math.sin(T * 7.7 + i); l.visible = true; l.position.copy(v); l.scale.set(.040, .078 * fu, 1); l.material.color.setRGB(9 * fu, 3.6 * fu, .9); luzN.push([(v.x - cam.position.x) ** 2 + (v.z - cam.position.z) ** 2, v.x, v.y, v.z, fu]);
      });
      telas.instanceMatrix.needsUpdate = globos.instanceMatrix.needsUpdate = true;
      luzN.sort((a, c) => a[0] - c[0]); ctx.velas = luzN.length ? 1 / (1 + luzN[0][0] * .12) : 0; luces.forEach((l, i) => { const a = luzN[i ? Math.min(3, luzN.length - 1) : 0]; if (!a) { l.intensity = 0; return; } const t = i ? 1 - Math.exp(-dt * 6) : 1 - Math.exp(-dt * 9); if (Math.hypot(a[1] - l.position.x, a[3] - l.position.z) > 4) l.position.set(a[1], a[2] + .12, a[3]); l.position.lerp(v.set(a[1], a[2] + .12, a[3]), t); l.intensity = 1.15 * a[4]; });
      const con = est.llevan > 0 && (f.modo === "espera" || f.modo === "marcha") && yo && yo.vivo && !yo.fuera; sitios.forEach((q, i) => { const g = f.sit[i], o = con && g && i < f.ns && !(yo.fila >= 0) && !est.jug.some(j => j.fila === i) ? lim((9 - (yo.filaD || 9)) / 3, 0, 1) * (.75 + .25 * Math.sin(T * 3)) : 0; q.visible = o > .01; if (q.visible) { q.position.set(g.x, .012, g.z); q.material.opacity = o; q.material.color.setRGB(1.1, .62, .16); } });
      if (pz.length) { let vivos = 0; pz.forEach((o, i) => { if (o.y > .012) { o.vy -= 6 * dt; o.vx *= 1 - dt * 2; o.vz *= 1 - dt * 2; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.g += o.w * dt; vivos++; } else o.y = .012; trozos.setMatrixAt(i, m4.compose(v.set(o.x, o.y, o.z), q4.setFromEuler(e3.set(o.y > .013 ? o.g : -Math.PI / 2, o.g * .7, 0)), u.set(o.t, o.t * 1.4, 1))); }); trozos.instanceMatrix.needsUpdate = true; if (!vivos) pz.length = 0; }
    },
    suelta() { td.dispose(); telas.dispose(); globos.dispose(); trozos.dispose(); },
  };
}

// La careta puesta en otro: media cáscara de cartón con la cara pintada, delante del visor.
export function careta(mat, k = 0) {
  const g = new THREE.SphereGeometry(.150, 28, 20, Math.PI * .5 + .45 + Math.PI * .5, Math.PI - .9, .62, 1.75).scale(1, 1.12, 1.02), c = LATEX[(k * 2 + 1) % LATEX.length];
  return new THREE.Mesh(g, mat.hecho({ side: THREE.DoubleSide }, { vert: "varying vec3 vLoc;\n", vertPos: "vLoc = position;", decl: "varying vec3 vLoc; uniform vec3 uCol;\n", extra: { uCol: { value: new THREE.Vector3(...c) } }, cuerpo: /* glsl */`
      vec2 f = vec2(atan(vLoc.x, -vLoc.z) * .15, vLoc.y); vec2 a = vec2(abs(f.x), f.y); float p = texture2D(tMugre, vLoc.xy * 3.).b; vec3 c = uCol * (.7 + .5 * p);
      if (length((a - vec2(.056, .022)) / vec2(.024, .019)) < 1.) discard; float tinta = max((1. - smoothstep(.0055, .0075, abs(length(f - vec2(0., .010)) - .088))) * step(f.y, -.028), 1. - smoothstep(.95, 1.05, length((a - vec2(.056, .022)) / vec2(.029, .024)))); c = mix(c, vec3(.65, .12, .10), (1. - smoothstep(.014, .024, length(a - vec2(.094, -.022)))) * .7); c = mix(c, vec3(.012), tinta);
      diffuseColor = vec4(c, 1.); rug = .5; E = irrSonda(vMun + nMun * .1, nMun);` }));
}
