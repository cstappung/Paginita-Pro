/* El nivel 7 en pantalla: el cerro, el cielo, los pájaros y la gente. Reemplaza a
   mundo.js (no hay muros, ni tubos, ni luz calculada) y entrega lo mismo que él.
   Nada decide: todo sale de `est.nie`. Lo único propio es a qué pájaro se le va
   la cabeza hacia ti, que no cambia la partida. */
import * as THREE from "three";
import { chica, forma } from "../hojas.js";
import { U } from "./comun.js";
import * as Ave from "./ave.js";
import * as Cerro from "./cerro.js";
import * as Cielo from "./cielo.js";
import { gente, puerta } from "./gente.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), su = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };

// La luz de un día nublado, con la forma que esperan los materiales de adentro (las manos y los compañeros).
export function luzPareja() {
  const h = THREE.DataUtils.toHalfFloat, tex = v => { const a = new Uint16Array(16).fill(h(v)), t = new THREE.DataTexture(a, 2, 2, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const L = { hoja: { W: 1, H: 1, lista: [] }, G: 1, planoD: tex(0.13), planoI: tex(0.07), muroD: tex(0.13), muroI: tex(0.07), sondas: tex(0.13), en: () => 1.4, suelta() { for (const t of [L.planoD, L.planoI, L.muroD, L.muroI, L.sondas]) t.dispose(); } }; return L;
}
let molde = null; export const baja = ctx => molde || (molde = Ave.molde(ctx).catch(e => { molde = null; throw e; }));

export function crea(ctx, mapa, luz, mat, mo) {
  const G = new THREE.Group(), cal = ctx.calidad, alto = mapa.alto, V = mat && mat.U; ctx.escena.add(G);
  if (V) { V.tPlanoD.value = luz.planoD; V.tPlanoI.value = luz.planoI; V.tMuroD.value = luz.muroD; V.tMuroI.value = luz.muroI; V.tSondas.value = luz.sondas; V.uN.value = mapa.N; V.uG.value = luz.G; }
  const cerro = Cerro.crea(mapa, cal), cielo = Cielo.crea(mapa, cal), gen = gente(mapa.gente, alto); G.add(cerro.G, cielo.G, gen.G);
  // la puerta de arriba, y la cámara de frío de donde se viene
  const S = mapa.salida, arriba = puerta(1), frio = puerta(0); arriba.G.position.set(S.x, alto(S.x, S.z) - 0.03, S.z); arriba.G.rotation.y = S.giro; frio.G.position.set(mapa.caja.x, alto(mapa.caja.x, mapa.caja.z) - 0.10, mapa.caja.z); frio.G.rotation.y = mapa.caja.g + Math.PI; frio.abre(0.80); G.add(arriba.G, frio.G);
  // los pájaros: los del camino, los que miran desde la ladera y los dos enormes
  const vivos = mapa.aves.map(a => ({ a, q: Ave.crea(mo, { sem: a.sem, talla: a.talla, mudo: a.t === "mudo" }), k: 1 })), quietos = [...mapa.lejos.map(a => ({ a, q: Ave.crea(mo, { sem: a.sem, talla: a.talla, mudo: 1 }) })), ...mapa.gigantes.map(a => ({ a, q: Ave.crea(mo, { sem: a.sem, talla: a.talla, mudo: 1 }), y: a.talla > 20 ? -58 : -34 }))]; for (const o of [...vivos, ...quietos]) G.add(o.q.G);
  const pend = (x, z, q) => { const e = 0.35; q.px = lim((alto(x + e, z) - alto(x - e, z)) / (2 * e), -0.22, 0.22); q.pz = lim((alto(x, z + e) - alto(x, z - e)) / (2 * e), -0.22, 0.22); };
  for (const o of quietos) { Object.assign(o.q.m, { x: o.a.x, z: o.a.z, y: o.y === undefined ? alto(o.a.x, o.a.z) : o.y, g: o.a.g }); if (o.y === undefined) pend(o.a.x, o.a.z, o.q.m); else { o.q.m.sigue = 1; } }
  // las hojas
  const telas = [], matHoja = (n, mano) => { const t = new THREE.CanvasTexture(chica(n, mapa, mano ? 768 : 512)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; telas.push(t); return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, t: { value: t } }, vertexShader: `varying vec2 vU; varying vec3 vP; void main() { vU = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; ${mano ? "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;" : ""} }`, fragmentShader: "uniform sampler2D t; uniform float uTarde, uAdentro; varying vec2 vU; varying vec3 vP; void main() { vec4 h = texture2D(t, vU); if (h.a < .5) discard; gl_FragColor = vec4(h.rgb * mix(vec3(.98, .98, 1.), vec3(.56, .58, .66), uTarde) * mix(1., .5, uAdentro), 1.); }" }); };
  const hojaMalla = (n, mano) => new THREE.Mesh(forma(THREE, n), matHoja(n, mano)), sueltos = mapa.sueltos.map(o => { const q = hojaMalla(o.n); q.position.set(o.x, alto(o.x, o.z) + 0.045, o.z); { const m = {}; pend(o.x, o.z, m); q.rotation.set(m.pz, o.g, -m.px, "YXZ"); q.rotation.set(0, o.g, 0); } G.add(q); return q; });

  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), yo = new THREE.Vector3(), w0 = new THREE.Vector3(1, 0, 0.35).normalize(), orden = vivos.map((_, i) => i); let bl = 0, fz = 0.5, ade = 0, atrapa = 0, ult = -1, sorpresa = 0;
  // Cuánto se ve: según el tiempo, y con ráfagas que abren y cierran
  function tiempo(est, T, dt, u) {
    const o = est.nie; let b = 0, f = 0.62 + 0.22 * Math.sin(T * 0.23); if (o.modo === "aviso") { const k = su(o.mt / 7.5); b = 0.16 * k; f = 0.8 + 1.4 * k; } else if (o.modo === "blanco") { b = o.mt < 11.5 ? 0.25 + 0.75 * su(o.mt / 2.6) : 1 - 0.8 * su((o.mt - 11.5) / 3.5); f = 2.5; b *= 0.93 + 0.07 * Math.sin(T * 0.9) * Math.sin(T * 0.37 + 2); } else if (o.modo === "calma") { b = o.n ? 0.2 * (1 - su(o.mt / 5)) : 0; f = o.n && o.mt < 6 ? 2.2 - 1.5 * su(o.mt / 6) : f; } else if (o.modo === "cima") { b = 0.05; f = 0.22; }
    const k = 1 - Math.exp(-dt / 0.6); bl += (b - bl) * (dt > 0.2 ? 1 : k); fz += (f - fz) * (dt > 0.2 ? 1 : k * 0.8); U.uBlanco.value = bl; U.uViento.value.copy(w0).multiplyScalar(fz); U.uT.value = T; const t = 0.50 + 0.48 * su((u - 0.08) / 0.8); U.uTarde.value += (t - U.uTarde.value) * (dt > 0.2 ? 1 : Math.min(1, dt * 0.5));
  }
  return {
    grupo: G, hojaMalla, aves: vivos, quietos, tiembla() {}, cerro, arriba, get blanco() { return bl; }, get viento() { return fz; }, get tarde() { return U.uTarde.value; }, get adentro() { return ade; }, get dia() { return 2.6 * (1 - 0.62 * U.uTarde.value) * (1 - 0.86 * ade); }, // cuánta luz de día les llega a las manos y a los compañeros
    cara(x) { const o = vivos[ult < 0 ? 0 : ult]; return o.q.cara(x); },
    cuadro(est, T, dt, p, cam) {
      const o = est.nie, vo = ctx.vo || 0, j = est.jug[vo], q = est.inq, cae = q.est === "atrapa" && est.jug.some(z => z.caido > 0) ? q.ave : -1; dt = Math.min(dt, 0.25); void cam;
      const d = mapa.cerro.donde(p.x, p.z).u; tiempo(est, T, dt, d); const bajo = j.bajo >= 0 ? j.bajo : -1; ade += ((bajo >= 0 ? su(j.bajoT / 0.7) : 0) - ade) * (dt > 0.2 ? 1 : 1 - Math.exp(-dt / 0.15)); U.uAdentro.value = ade; U.uDura.value = ctx.calidad === "baja" ? 1 : 0;
      if (cae >= 0) { if (cae !== ult) { ult = cae; atrapa = 0; } atrapa += dt; } else atrapa = 0; yo.copy(p);
      const cima = o.modo === "cima";
      vivos.forEach((z, i) => {
        const a = o.aves[i], m = z.q.m, ds = Math.hypot(a.x - p.x, a.z - p.z), y = alto(a.x, a.z); z.d = ds; m.x = a.x; m.z = a.z; m.y = y - 0.04; pend(a.x, a.z, m); m.av = a.v || 0; m.g = a.g; m.golpe = 0; m.cerca = 0; m.dentro = i === bajo; m.quieto = 0; m.ladea = 0; m.pup = z.a.t === "mudo" ? 0.3 : 0.27; m.garra = 0;
        // La cabeza: te sigue cuando estás cerca, y cuando lo pillas de lejos ya te estaba mirando
        const t = z.a.t; v.set(p.x, p.y, p.z); if (t === "canta" && ds > 9 && !cima && o.modo === "calma") { const s = T * 0.09 + z.a.sem; v.set(a.x - Math.sin(a.g + Math.sin(s) * 0.8) * 8, y + 2.2, a.z - Math.cos(a.g + Math.sin(s) * 0.8) * 8); if (Math.sin(T * 0.21 + z.a.sem) > 0.35) v.set(p.x, p.y, p.z); } m.mira.copy(v);
        m.erizo = lim(a.alerta * 1.2, 0, 1) * 0.7 + (o.modo === "blanco" ? 0.05 : 0); m.alza = a.alerta > 0.45 ? 0.6 * (a.alerta - 0.45) / 0.55 : cima && t === "ronda" ? 0.35 : 0; m.abre = (o.modo === "aviso" || o.modo === "blanco" && t !== "ronda") && !cima ? (t === "ronda" ? 0.12 : 0.62) : 0; if (t === "mudo" && o.modo === "aviso") m.abre = 0.85; // los callados te ofrecen más lugar
        m.boca = t === "mudo" ? 0 : o.modo === "aviso" || cima ? 0 : 0.10 + 0.13 * Math.max(0, Math.sin(T * 1.9 + z.a.sem)) * Math.max(0, Math.sin(T * 0.47 + z.a.sem)); if (a.alerta > 0.45) m.boca = 0.28 + 0.12 * Math.sin(T * 26) * a.alerta; m.ladea = a.alerta > 0.3 ? 0.3 * Math.sin(z.a.sem) : ds < 6 ? 0.26 * Math.sin(T * 0.19 + z.a.sem) : 0;
        if (i === bajo) { // baja a mirarte: primero nada, y a los dos segundos y medio la cara, enfrente
          const k = su((j.bajoT - 2.2) / 1.6), g = j.bajoG, r = 1.12 - 0.20 * su(j.vis * 1.2); m.abre = 0.30; m.boca = 0.05 + 0.10 * Math.max(0, Math.sin(T * 0.8)); m.cerca = k; m.cara = v2.set(p.x - Math.sin(g + 0.06 * Math.sin(T * 0.5)) * r, p.y + 0.10 + 0.03 * Math.sin(T * 0.63), p.z - Math.cos(g + 0.06 * Math.sin(T * 0.5)) * r).clone(); m.mira.copy(p); m.pup = 0.27 + 0.30 * j.vis; m.sigue = 1; m.alza = 0; }
        if (i === cae) { // se lo lleva: la cabeza entera encima, el pico abierto y las manos
          const k = su(atrapa / 0.28), dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1, ra = 1.0 - 0.34 * su((atrapa - 0.35) / 1.1); m.cerca = k; m.golpe = 1; m.cara = v2.set(p.x + dx / l * ra, p.y + 0.12, p.z + dz / l * ra).clone(); m.boca = 0.2 + 0.8 * su((atrapa - 0.22) / 0.35); m.garra = su(atrapa / 0.3); m.erizo = 0.7; m.pup = z.a.t === "mudo" ? 0.3 : 0.62; m.mira.copy(p); m.abre = 0.4; }
        z.q.u.uCobijo.value += ((i === bajo ? 1 : 0) * ade - z.q.u.uCobijo.value) * Math.min(1, dt * 8 + (dt > 0.2 ? 1 : 0));
        // Lo que tapa la nieve no se dibuja
        const fr = cam.matrixWorld.elements, atr = ds > 3.4 && ((a.x - p.x) * fr[8] + (a.z - p.z) * fr[10]) / ds > 0.25, ve = i === cae || ds < 6 + 90 * (1 - bl) ** 2 && !atr; z.q.G.visible = ve; if (ve || ds < 12) z.q.cuadro(dt, T, Math.max(1, Math.hypot(ds, y + 1.8 - p.y)), cal, ds < 3.2 ? yo : null);
      });
      quietos.forEach((z, i) => { const gi = z.y !== undefined, ds = Math.hypot(z.a.x - p.x, z.a.z - p.z); z.q.m.mira.copy(p); z.q.m.quieto = gi ? 0.4 : 0.9; z.q.m.alza = gi && z.a.talla > 20 && d > 0.55 ? 0.5 : 0; z.q.G.visible = bl < 0.55 || ds < 7; if (z.q.G.visible && (!gi || (est.paso + i) % 2 === 0 || dt > 0.2)) z.q.cuadro(gi ? dt * 0.5 : dt, gi ? T * 0.45 : T, gi ? ds : ds, cal, null); });
      // sombras: las de los diez más cercanos
      orden.sort((a, b) => vivos[a].d - vivos[b].d); cerro.u.uAves.value.forEach((s, k) => { if (k < 7) { const i = orden[k], a = o.aves[i]; s.set(a.x, a.z, 0.72 * mapa.aves[i].talla, i === bajo ? 0 : 1); } else { const g = [...mapa.gente].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[k - 7]; if (g) s.set(g.x, g.z, 0.34, 1); } });
      // la gente se da vuelta cuando no la miras
      mapa.gente.forEach((g, i) => { const dx = p.x - g.x, dz = p.z - g.z, l = Math.hypot(dx, dz); if (l > 26 || l < 1.4) return; const e = cam.matrixWorld.elements, ve = (dx * e[8] + dz * e[10]) / l > 0.30; if (ve && bl < 0.7) return; const m = Math.atan2(dx, dz) + Math.PI; g.q = m; gen.L[i * 4 + 3] = m; gen.aL.needsUpdate = true; });
      const ab = est.abre ? 1 : cima ? su(o.cierra) * 0.62 + 0.03 : 0; arriba.abre(ab); arriba.u.uLuz.value = 1; arriba.cuadro(); frio.cuadro(); cerro.u.uPuerta.value.w = ab > 0.01 ? 0.25 + ab * 1.1 : 0.0; const H = ctx.haz; if (H) { cerro.u.uLampara.value.set(H.p.x, H.p.y, H.p.z, H.i * 1.6 * (1 - ade)); cerro.u.uHaz.value.copy(H.d); }
      cielo.cuadro(dt, ade); sueltos.forEach((s, i) => { const t = mapa.sueltos[i]; s.visible = !(est.jug[est.yo].notas || []).includes(t.n) && !(t.tomada); }); void sorpresa;
    },
    suelta() { ctx.escena.remove(G); [...vivos, ...quietos].forEach(z => z.q.suelta()); cerro.suelta(); cielo.suelta(); gen.suelta(); arriba.suelta(); frio.suelta(); telas.forEach(t => t.dispose()); sueltos.forEach(s => { s.geometry.dispose(); s.material.dispose(); }); U.uBlanco.value = 0; U.uAdentro.value = 0; },
  };
}
