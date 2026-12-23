/* Los ojos y la mano: cámara con peso, linterna con sombra y rebote. */
import * as THREE from "three";
import { lee } from "./mundo.js";
import M from "../../../juegos/trastienda/motor/mapa.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;

export async function crea(ctx, mat, piezas) {
  const [buf, j] = await Promise.all([fetch(ctx.url("mod/mano.bin")).then(r => r.arrayBuffer()), fetch(ctx.url("mod/mano.json")).then(r => r.json())]);
  const cam = ctx.camara, d = lee(buf, j), g = new THREE.BufferGeometry(), mano = new THREE.Group(); ctx.escena.add(cam); cam.add(mano);
  g.setAttribute("position", new THREE.BufferAttribute(d.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(d.n, 3, true)); g.setAttribute("aCol", new THREE.BufferAttribute(d.c, 3, true)); g.setIndex(new THREE.BufferAttribute(d.t, 1));
  const enc = "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;";
  const cuero = mat.hecho({}, {
    vert: "attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", vertPos: "vCol = aCol; vLoc = position; vNl = normal;" + enc, decl: "uniform sampler2D tCar, tPin; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", extra: { tCar: { value: mat.X.carton }, tPin: { value: mat.X.pintura } },
    cuerpo: /* glsl */`vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vLoc * 5.; vec3 f = texture2D(tPin, q.xy).rgb * w.z + texture2D(tPin, q.zy).rgb * w.x + texture2D(tPin, q.xz).rgb * w.y;
      float man = step(.5, vCol.g); vec2 t = vec2(vLoc.z * 900., (vLoc.x + vLoc.y) * 700.); float sarga = .5 + .5 * sin(t.x + t.y);
      vec3 c = mix(vec3(.105, .088, .066) * (.6 + .9 * f.r), vec3(.055, .066, .082) * (.75 + .35 * sarga) * (.7 + .6 * f.r), man); diffuseColor = vec4(c * (.8 + .4 * vCol.b), 1.); rug = mix(.58, .93, man); oc = vCol.r; espej = mix(1., .3, man);
      vec3 c1 = dFdx(vMun), c2 = dFdy(vMun); float h = mix(f.b * 1.4 + f.r, sarga * .10 + f.b * .2, man); vec3 r1 = cross(c2, nMun), r2 = cross(nMun, c1); float de = dot(c1, r1); nMun = normalize(abs(de) * nMun - sign(de) * .0007 * (dFdx(h) * r1 + dFdy(h) * r2));
      E = irrSonda(cameraPosition, nMun);` });
  const m1 = new THREE.Mesh(g, cuero), gl = piezas.linterna.clone(), n = gl.attributes.position.count; gl.setAttribute("aTinte", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const m2 = new THREE.Mesh(gl, mat.enMano);
  m1.frustumCulled = m2.frustumCulled = false; mano.add(m1, m2); m1.renderOrder = m2.renderOrder = -1;
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.0205, 24).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x111111 })); lente.position.z = -0.1125; mano.add(lente);

  // El haz: un dibujo con aro y centro, como una linterna de verdad
  const c = document.createElement("canvas"); c.width = c.height = 256; { const k = c.getContext("2d"), im = k.createImageData(256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const r = Math.hypot(x - 127.5, y - 127.5) / 127.5, a = Math.atan2(y - 127.5, x - 127.5); let v = 0.95 * Math.exp(-((r / 0.24) ** 2)) + 0.34 * (1 - Math.min(1, Math.max(0, (r - 0.55) / 0.35))) + 0.09 * Math.exp(-(((r - 0.62) / 0.05) ** 2)); v *= 1 + 0.05 * Math.sin(a * 3 + r * 9) + 0.03 * Math.sin(a * 11); v *= r > 0.98 ? 0 : 1; const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255 * Math.min(1, v); im.data[i + 3] = 255; } k.putImageData(im, 0, 0); }
  const cook = new THREE.CanvasTexture(c); cook.colorSpace = THREE.SRGBColorSpace;
  const foco = new THREE.SpotLight(0xfff0d2, 0, 28, 0.58, 0.4, 1.75), meta = new THREE.Object3D(); foco.map = cook; foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = 0.25; foco.shadow.bias = -0.0006; foco.shadow.normalBias = 0.02; foco.shadow.radius = 2.2; foco.target = meta; ctx.escena.add(foco, meta);
  const reb = new THREE.PointLight(0xffe6b4, 0, 12, 1.35); ctx.escena.add(reb);
  // Polvo: puntos que solo se ven dentro del haz
  const NP = 420, gp = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3); for (let i = 0; i < NP * 3; i++) pp[i] = Math.random(); gp.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const polvo = new THREE.Points(gp, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, o: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3() }, I: { value: 0 }, e: { value: 1 } },
    vertexShader: "uniform float T, e; uniform vec3 o, d; varying float v; void main() { vec3 L = vec3(6., 2.7, 6.); vec3 p = position * L + vec3(sin(T * .11 + position.y * 20.) * .3, -T * .012, cos(T * .09 + position.x * 20.) * .3); p = mod(p - cameraPosition + L * .5, L) + cameraPosition - L * .5; vec3 q = p - o; float t = dot(q, d); float r = length(q - d * t) / max(t * .46, .02); v = step(0., t) * smoothstep(1., .1, r) / (1. + t * t * .35); vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(e * (.7 + position.z) * 2.6 / -m.z, 1., 5. * e); v *= smoothstep(.15, .6, -m.z); }",
    fragmentShader: "uniform float I; varying float v; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .93, .78) * I * v * smoothstep(.5, .1, r), 1.); }" })); polvo.frustumCulled = false; ctx.escena.add(polvo);

  const s = { giro: 0, alza: 0, y: 1.62, bal: 0, vel: 0, px: 0, py: 0, sube: 0, sac: 0, hg: 0, ha: 0, on: 0, roll: 0, golpe: 0, agarre: 0 }, v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ");
  let ini = true;
  return {
    foco, mano, s, sacude(x) { s.sac = Math.min(1.4, s.sac + x); }, reinicia() { ini = true; s.golpe = 0; },
    cuadro(est, j, a, dt, T, mira, aj, criatura) {
      const mv = aj.movimiento ? 1 : 0.25, k = t => 1 - Math.exp(-dt / t);
      const x = mz(j.xa === undefined ? j.x : j.xa, j.x, a), z = mz(j.za === undefined ? j.z : j.za, j.z, a);
      const giro = j.dentro >= 0 || j.caido ? j.giro : mira.giro, alza = j.caido ? 0 : mira.alza;
      if (ini) { s.hg = giro; s.ha = alza; s.y = j.alto; ini = false; }
      s.y += (j.alto - s.y) * k(0.06); s.vel += ((j.v || 0) - s.vel) * k(0.12);
      // Vaivén: el pie manda (j.pie avanza con cada paso y j.lado dice cuál)
      const f = (j.pie + (j.lado > 0 ? 0 : 1)) * Math.PI, amp = lim(s.vel / 4.5, 0, 1), corre = j.modo === 3 ? 1 : 0;
      const by = -Math.abs(Math.sin(f)) * mz(0.022, 0.062, amp) * lim(s.vel / 1.2, 0, 1) * mv, bx = Math.sin(f) * mz(0.012, 0.035, amp) * lim(s.vel / 1.2, 0, 1) * mv;
      s.sac *= Math.exp(-dt * 3.2); const sx = (Math.sin(T * 31) + Math.sin(T * 47.3)) * 0.004 * s.sac * mv, sy = (Math.sin(T * 37.7) + Math.sin(T * 53.1)) * 0.004 * s.sac * mv;
      const res = Math.sin(T * mz(1.25, 3.4, 1 - j.aire)) * mz(0.0035, 0.014, 1 - j.aire) * mv;
      const cs = Math.cos(giro), sn = Math.sin(giro);
      cam.position.set(x + cs * bx, s.y + by + res, z - sn * bx);
      s.roll += (lim(-(j.vx * cs - j.vz * sn) * 0.006, -0.03, 0.03) * mv + Math.sin(f) * 0.004 * amp * mv - s.roll) * k(0.1);
      let g = giro + sx, al = alza + sy + Math.sin(f * 2) * 0.0035 * amp * mv, ro = s.roll;
      const est1 = est.inq.est === "atrapa" && j.caido > 0;
      if (est1 && criatura) { // te toma: la vista se va a su cara
        s.golpe = Math.min(1, s.golpe + dt * 5); criatura.cara(v); const dx = v.x - cam.position.x, dy = v.y - cam.position.y, dz = v.z - cam.position.z, gg = Math.atan2(-dx, -dz), aa = Math.atan2(dy, Math.hypot(dx, dz));
        const dg = Math.atan2(Math.sin(gg - giro), Math.cos(gg - giro)); g = giro + dg * s.golpe + sx * 4; al = mz(alza, aa, s.golpe) + sy * 4; ro += 0.12 * s.golpe * Math.sin(T * 9); const lj = M.rayo(est.mapa.s, x, z, Math.sin(g), Math.cos(g), 0.4) - 0.15; cam.position.x += Math.sin(g) * Math.max(0, lj) * s.golpe; cam.position.z += Math.cos(g) * Math.max(0, lj) * s.golpe;
      } else s.golpe = 0;
      if (j.dentro >= 0) { const o = est.mapa.casilleros[j.dentro], G = M.GIROS[o.g], base = Math.atan2(-G[0], -G[1]); const d2 = Math.atan2(Math.sin(mira.giro - base), Math.cos(mira.giro - base)); g = base + lim(d2, -0.6, 0.6); al = lim(mira.alza, -0.35, 0.3); cam.position.set(o.x + G[0] * 0.34, 1.52 + res, o.z + G[1] * 0.34); s.dentroX = lim(d2, -0.6, 0.6); s.dentroY = al; }
      cam.quaternion.setFromEuler(e.set(al, g, ro));
      const fov = mz(68, 73, corre * amp * mv) - est.dir.tension * 1.5; if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * k(0.25); cam.updateProjectionMatrix(); }

      // La mano sigue a la vista con retraso
      s.hg += Math.atan2(Math.sin(g - s.hg), Math.cos(g - s.hg)) * k(0.07); s.ha += (al - s.ha) * k(0.07);
      const lg = lim(Math.atan2(Math.sin(s.hg - g), Math.cos(s.hg - g)), -0.25, 0.25), la = lim(s.ha - al, -0.2, 0.2);
      const usa = j.haz > 0 ? 1 : 0; s.agarre += (usa - s.agarre) * k(0.15); const baja2 = (corre * amp * 0.5 + s.agarre * 0.4 + (j.dentro >= 0 ? 1 : 0) + (j.caido ? 0.5 : 0)); s.sube += (baja2 - s.sube) * k(0.14);
      mano.position.set(0.165 + lg * 0.12 + bx * 0.5, -0.165 - la * 0.12 - s.sube * 0.16 + by * 0.5 + Math.sin(f * 2 + 0.6) * 0.004 * amp, -0.335 + s.sube * 0.05);
      mano.rotation.set(0.05 + la * 1.1 - s.sube * 0.35 + Math.sin(f * 2) * 0.012 * amp, 0.055 + lg * 1.1 + corre * amp * 0.12 * Math.sin(f), -0.06 + lg * 0.5); mano.visible = j.dentro < 0;
      cam.updateMatrixWorld();

      // Luz de la linterna
      let on = (j.linterna || j.caido > 1.1) && j.dentro < 0 && !(j.caido > 0 && j.caido < 1.1) ? 1 : 0; const b = j.bateria; if (on && b < 0.12) on *= 0.55 + 0.45 * Math.sin(T * 23) * Math.sin(T * 7.3) > 0.2 ? 0.75 : 0.35;
      const d2 = Math.hypot(est.inq.x - x, est.inq.z - z); if (on && !est.inq.fuera && d2 < 5.5) on *= 0.72 + 0.28 * (Math.sin(T * 41) * Math.sin(T * 13.7) > -0.3 ? 1 : 0); // se pone nerviosa con él cerca
      s.on += (on - s.on) * k(0.025); const fu = mz(0.62, 1, Math.min(1, b * 2.2)), I = 30 * s.on * fu;
      mano.localToWorld(v.set(0, 0, -0.13)); mano.getWorldQuaternion(q); w.set(0, 0, -1).applyQuaternion(q);
      // El haz apunta donde miras, aunque la mano esté al costado
      cam.getWorldDirection(foco.userData.d || (foco.userData.d = new THREE.Vector3())); const mi = foco.userData.d; const px = cam.position.x + mi.x * 7, py = cam.position.y + mi.y * 7, pz = cam.position.z + mi.z * 7;
      meta.position.set(mz(v.x + w.x * 7, px, 0.75), mz(v.y + w.y * 7, py, 0.75), mz(v.z + w.z * 7, pz, 0.75));
      foco.position.copy(v); foco.intensity = I; if (est1 && criatura) { criatura.cara(meta.position); foco.position.copy(cam.position).addScaledVector(mi, -0.3); foco.position.y -= 0.22; foco.intensity = I * 0.055; } // de abajo y a un palmo: la cara completa
      foco.visible = I > 0.01; foco.color.setRGB(1, mz(0.74, 0.9, fu), mz(0.46, 0.72, fu)); lente.material.color.setRGB(0.05 + 16 * s.on, 0.05 + 14 * s.on, 0.05 + 10 * s.on);
      // Un rebote de mentira donde pega el haz: es lo que hace creíble una linterna
      const dx = meta.position.x - v.x, dy = meta.position.y - v.y, dz = meta.position.z - v.z, l = Math.hypot(dx, dy, dz) || 1, hz = Math.hypot(dx, dz) / l; let D = M.rayo(est.mapa.s, x, z, dx / l / (hz || 1), dz / l / (hz || 1), 12) / Math.max(hz, 0.05); if (dy < 0) D = Math.min(D, -v.y / (dy / l)); else if (dy > 0) D = Math.min(D, (2.7 - v.y) / (dy / l)); D = lim(D, 0.3, 12);
      reb.position.set(v.x + dx / l * (D - 0.22), v.y + dy / l * (D - 0.22), v.z + dz / l * (D - 0.22)); const ri = I * 0.17 * lim(1.3 - D / 11, 0, 1); reb.intensity += (ri - reb.intensity) * k(0.05); reb.visible = reb.intensity > 0.005;
      const up = polvo.material.uniforms; up.T.value = T; up.o.value.copy(v); up.d.value.set(dx / l, dy / l, dz / l); up.I.value = 0.16 * s.on; up.e.value = ctx.alto / 700; polvo.visible = s.on > 0.02;
    },
  };
}
