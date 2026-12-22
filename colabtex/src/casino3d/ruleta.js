/* La ruleta en 3D: la rueda sobre su mesa, con el crupier al fondo. La
   cámara mira de lejos, se acerca mientras la bola frena y la sigue
   cuando cae; dónde está cada cosa lo dice casino-ruleta-giro.js. */
import { Scene, Color, Fog, SphereGeometry, MeshPhysicalMaterial, PlaneGeometry, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, AdditiveBlending, DoubleSide, Vector3, PointLight, BoxGeometry } from "three";
import { M, malla, luces, bokeh, camara, sigue, suave, fovPara, monedas, pilas, brillo, neon, limita, telon } from "./base.js";
import { ruleta as modelo, lugarBola, pinguino } from "./modelos.js";
import { SEG, casilla } from "../juegos/casino-ruleta-giro.js";

export function escenaRuleta({ giro, suena, reduce, llega }) {
  const esc = new Scene(), cam = camara(34, 0, 11, 11); esc.background = new Color(0x1a0a10); esc.fog = new Fog(0x1a0a10, 22, 46);
  const foco = luces(esc, { foco: [2.5, 14, 6], fuerza: 560, ancho: 0.5, relleno: 0.32 }); foco.target.position.set(0, 0, 0);
  const mesa = malla(new PlaneGeometry(60, 36), M.fieltro(0x0b4a38), 0, -1.05, 10.9, esc, false); mesa.rotation.x = -Math.PI / 2;
  malla(new BoxGeometry(60, 0.5, 1.1), M.madera({ color: 0xb98a70 }), 0, -0.95, -7.2, esc); malla(new BoxGeometry(60, 0.12, 0.12), M.laton(), 0, -0.68, -6.62, esc);
  const tl = telon(90, 34, 0x5e0f20, 2.4); tl.position.set(0, -2, -19); esc.add(tl);
  const luzB = bokeh(26, [-20, 20, -7, 5, -17, -13], ["#ffb65c", "#ff6a4d", "#ffe0a8", "#c9405c", "#6fd6c0"], 11, [0.7, 2.2]); esc.add(luzB);
  const rueda = modelo(); esc.add(rueda);
  const crupier = pinguino({ corbatin: 0xb3263a, copa: true }); crupier.scale.setScalar(2.35); crupier.position.set(-5.6, -1.9, -8.6); crupier.rotation.y = 0.42; esc.add(crupier);
  const p1 = pilas(865), p2 = pilas(240), p3 = pilas(130); p1.position.set(6.9, -1.03, -3.4); p2.position.set(8.1, -1.03, -1.8); p3.position.set(-7.2, -1.03, 2.3); for (const p of [p1, p2, p3]) { p.scale.setScalar(1.5); esc.add(p); }
  const bola = malla(new SphereGeometry(0.135, 28, 20), new MeshPhysicalMaterial({ color: 0xfffaf0, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.2 }), 0, 0, 0, esc);
  // la estela de la bola: un arco que se apaga detrás de ella
  const N = 26, est = new BufferGeometry(), pos = new Float32Array(N * 6), col = new Float32Array(N * 6), idx = [];
  for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  for (let i = 0; i < N; i++) { const k = Math.pow(1 - i / (N - 1), 2); col.set([k, k * 0.85, k * 0.55, k, k * 0.85, k * 0.55], i * 6); }
  est.setAttribute("position", new Float32BufferAttribute(pos, 3)); est.setAttribute("color", new Float32BufferAttribute(col, 3)); est.setIndex(idx);
  const estela = malla(est, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }), 0, 0, 0, esc, false); estela.frustumCulled = false; estela.receiveShadow = false;
  // la cuña de luz sobre la casilla que salió
  const cu = new BufferGeometry(), cp = [], ci = [];
  for (let i = 0; i <= 8; i++) { const a = -SEG / 2 + SEG * i / 8; cp.push(Math.cos(a) * 3.86, -0.28, Math.sin(a) * 3.86, Math.cos(a) * 2.68, -0.5, Math.sin(a) * 2.68); if (i < 8) ci.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
  cu.setAttribute("position", new Float32BufferAttribute(cp, 3)); cu.setIndex(ci);
  const cuna = malla(cu, new MeshBasicMaterial({ color: neon("#ffd98a", 1.5), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }), 0, 0, 0, rueda.gira, false);
  const halo = brillo(0xffd98a, 1.6, 0); esc.add(halo);
  const lampara = new PointLight(0xffc46b, 0, 9, 1.6); esc.add(lampara);
  const oro = monedas(110, 0.15, { g: -13, piso: -0.95 }); esc.add(oro);

  let brilla = 0, cerca = 0, animo = 0, animoT = 0, aspecto = 1.6;
  const mira = new Vector3(0, -0.2, 0), quiero = new Vector3(), miraQ = new Vector3(), bp = new Vector3();
  let dist = 15, salto = -1, fin = 0, cumple = null;
  const e = {
    escena: esc, camara: cam, flor: 0.24, expo: 1,
    mide(w, h) { aspecto = w / h; cam.fov = fovPara(15.2, 6.1, 5.35, aspecto); dist = 15.2; },
    anima(dt, t) {
      const ahora = performance.now(), g = giro.giroEn(ahora), p = giro.posicion(ahora);
      rueda.gira.rotation.y = -g;
      if (p) {
        const [r, y] = lugarBola(p); bp.set(Math.cos(p.ang) * r, y, Math.sin(p.ang) * r); bola.position.copy(bp); bola.rotation.y = -p.ang; bola.rotation.z = ahora / 90;
        // la bola terminó de caer: queda en su casilla y avisa
        if (p.fase === "cae") { if (p.rebote !== salto && p.b > 0 && p.b < 1) { salto = p.rebote; suena("bola", 1 - p.b); } }
        if (fin && ahora >= fin) { fin = 0; giro.queda(); brilla = ahora; suena("bola", 0.1); cuna.rotation.y = -casilla(giro.idx); const f = cumple; cumple = null; setTimeout(f, 450); }
        const v = p.fase === "pista" ? (p.s ? 1 - p.s * 0.8 : 1) : 0;
        estela.visible = v > 0.02;
        if (estela.visible) { const a = est.attributes.position.array; for (let i = 0; i < N; i++) { const q = p.ang + i * 0.052 * (0.35 + v), k = 0.1 * (1 - i / N); a.set([Math.cos(q) * r, y + k, Math.sin(q) * r, Math.cos(q) * r, y - k, Math.sin(q) * r], i * 6); } est.attributes.position.needsUpdate = true; estela.material.opacity = 0.55 * v; }
      }
      const b = brilla ? 0.62 + 0.38 * Math.sin((ahora - brilla) / 170) : 0;
      cuna.material.opacity = sigue(cuna.material.opacity, brilla ? 0.55 * b : 0, 8, dt); halo.position.copy(bp); halo.material.opacity = cuna.material.opacity * 0.6; lampara.position.set(bp.x, bp.y + 1, bp.z); lampara.intensity = cuna.material.opacity * 9;
      // la cámara: lejos en reposo, encima mientras cae
      const enCae = p && p.fase === "cae", rueda2 = p && p.fase === "pista" && giro.modo !== "reposo";
      cerca = sigue(cerca, enCae || (brilla && ahora - brilla < 2300) ? 1 : rueda2 ? 0.22 : 0, enCae ? 2.6 : 1.7, dt);
      const bal = Math.sin(t * 0.22) * 0.1 * (reduce ? 0 : 1) + (e.raton ? e.raton.sx * 0.12 : 0);
      const k = suave(cerca), a = Math.PI / 2 + bal, el = 0.7 + 0.12 * k - (e.raton ? e.raton.sy * 0.05 : 0), D = dist * (1 - 0.5 * k);
      miraQ.set(bp.x * 0.86 * k, 0.1 - 0.45 * k, bp.z * 0.86 * k - 0.35 * (1 - k)); mira.lerp(miraQ, 1 - Math.exp(-5 * dt));
      quiero.set(mira.x + Math.cos(a) * Math.cos(el) * D, mira.y + Math.sin(el) * D, mira.z + Math.sin(a) * Math.cos(el) * D);
      cam.position.copy(quiero); cam.lookAt(mira);
      // el crupier: respira, mira la bola y se alegra (o se encoge) contigo
      animoT = Math.max(0, animoT - dt); const m = animoT ? animo : 0;
      crupier.anima({ aletas: m > 0 ? 0.55 + 0.4 * Math.sin(t * 13) : rueda2 ? 0.1 + 0.04 * Math.sin(t * 3) : 0.03, mira: [limita(bp.x / 4, -1, 1), -0.8], ojos: (t % 3.7) < 0.13 ? 0.12 : 1, feliz: m > 0, triste: m < 0, ladea: Math.sin(t * (m > 0 ? 9 : 1.1)) * (m > 0 ? 0.07 : 0.02) });
      crupier.position.y = -1.9 + (m > 0 ? Math.abs(Math.sin(t * 7)) * 0.5 : 0);
      luzB.anima(t); oro.anima(dt);
    },
    arranca() { giro.arranca(performance.now()); brilla = 0; salto = -1; animoT = 0; },
    lanza(n) { return new Promise(r => { cumple = r; fin = giro.lanza(n, performance.now()); salto = -1; }); },
    aborta() { if (giro.modo === "sale") e.lanza(null); },
    fiesta(pago, neto) { if (neto > 0) { animo = 1; animoT = 3; oro.lanza(bp.x * 0.6, 0.4, bp.z * 0.6, reduce ? 14 : Math.min(100, 26 + Math.round(neto / 8)), { v: 3.4, sube: 9, vida: 2.2, tam: 1.1 }); } },
    pierde() { animo = -1; animoT = 1.8; }
  };
  return e;
}
