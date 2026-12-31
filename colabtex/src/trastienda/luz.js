/* Reparte el cálculo de la luz entre workers y lo deja en texturas. */
import * as THREE from "three";
import { tiras, prepara, directa, rebote, sondas, suaviza, marcaTubos, SONDA } from "./luz-calculo.js";
import OBRERO from "obrero:luz";

export async function calcula(m, avisa) {
  const hoja = tiras(m), P = prepara(m, hoja), G = Math.ceil(m.LADO / SONDA), T = P.T; marcaTubos(P);
  const liviano = { nivel: m.nivel, N: m.N, CEL: m.CEL, s: m.s, ALTO: m.ALTO, DINTEL: m.DINTEL, LADO: m.LADO, muebles: m.muebles.map(q => ({ t: q.t, x: q.x, z: q.z, hx: q.hx, hz: q.hz, h: q.h })), tubos: m.tubos };
  let ob = [];
  try {
    const u = URL.createObjectURL(new Blob([OBRERO], { type: "text/javascript" })), n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
    for (let i = 0; i < n; i++) ob.push(new Worker(u));
    await Promise.all(ob.map(w => new Promise((si, no) => { w.onmessage = si; w.onerror = no; w.postMessage({ que: "mapa", m: liviano, hoja }); setTimeout(no, 6000); })));
  } catch (_) { ob.forEach(w => w.terminate()); ob = []; }
  const reparte = (que, total, por, extra, solo) => {
    const o = new Float32Array(total * por);
    if (!ob.length) { solo(o); return Promise.resolve(o); }
    const solito = () => { ob.forEach(w => w.terminate()); ob = []; const p = new Float32Array(total * por); solo(p); return p; }; // un ayudante murió (falta de memoria) o no contesta: se sigue sin ellos
    let reloj = 0; const tarde = new Promise((_, no) => { reloj = setTimeout(() => no(new Error("los ayudantes no contestan")), 45000); });
    return Promise.race([tarde, Promise.all(ob.map((w, de) => new Promise((si, no) => {
      w.onerror = no;
      w.onmessage = ({ data }) => { const s = data.sal; for (let i = de, k = 0; i < total; i += ob.length, k += por) for (let e = 0; e < por; e++) o[i * por + e] = s[k + e]; si(); };
      w.postMessage({ que, de, paso: ob.length, total, ...extra });
    })))]).then(() => o, solito).finally(() => clearTimeout(reloj));
  };
  const suma = (a, b) => { const o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = a[i] + b[i]; return o; };
  avisa(0.05);
  const D = await reparte("directa", T, 4, {}, o => directa(P, 0, 1, o)); avisa(0.4);
  let I = new Float32Array(T * 4), L = D;
  for (const [rayos, a] of [[24, 0.52], [24, 0.65], [48, 0.88]]) { I = await reparte("rebote", T, 4, { luz: L, rayos }, o => rebote(P, L, 0, 1, o, rayos)); if (rayos > 30) I = suaviza(P, I); L = suma(D, I); avisa(a); await 0; }
  const S = await reparte("sondas", G * G * 2, 24, { luz: L }, o => sondas(P, L, 0, 1, o));
  ob.forEach(w => w.terminate());
  avisa(1);

  /* --- texturas --- */
  const { N } = m, NN = N * N, mit = THREE.DataUtils.toHalfFloat;
  const tex = (w, h, f, lin) => { const a = new Uint16Array(w * h * 4); f(a); const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = lin ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true; return t; };
  const plano = A => tex(N, N * 2, a => { for (let i = 0; i < NN * 2; i++) { const v = m.s[i % NN] === 1; for (let e = 0; e < 4; e++) a[i * 4 + e] = mit(v ? -1 : A[i * 4 + e]); } }, false);
  const muro = A => tex(hoja.W, hoja.H, a => {
    const B = NN * 2; for (let i = 0; i < hoja.W * hoja.H * 4; i++) a[i] = mit(A[B * 4 + i]);
    // El borde de cada tira repite el punto de al lado, para que el filtro no lea la tira vecina.
    const cp = (d, s) => { for (let e = 0; e < 4; e++) a[d * 4 + e] = a[s * 4 + e]; };
    for (const t of hoja.lista) {
      const f0 = t.v + (t.tipo === 3 ? 10 : 0), f1 = t.v + (t.tipo === 2 ? 9 : 12);
      if (t.tipo === 3) for (let i = 0; i < t.n; i++) cp((f0 - 1) * hoja.W + t.u + i, f0 * hoja.W + t.u + i);
      if (t.tipo === 2) for (let i = 0; i < t.n; i++) cp((f1) * hoja.W + t.u + i, (f1 - 1) * hoja.W + t.u + i);
      for (let i = 0; i < t.n; i++) { cp((t.v - 1) * hoja.W + t.u + i, t.v * hoja.W + t.u + i); cp((t.v + 12) * hoja.W + t.u + i, (t.v + 11) * hoja.W + t.u + i); }
      for (let f = t.v - 1; f <= t.v + 12; f++) { cp(f * hoja.W + t.u - 1, f * hoja.W + t.u); cp(f * hoja.W + t.u + t.n, f * hoja.W + t.u + t.n - 1); }
    }
  }, true);
  // Sondas dentro de un muro: toman lo de sus vecinas.
  const vac = i => { for (let e = 0; e < 24; e++) if (S[i * 24 + e]) return false; return true; };
  const llenas = new Uint8Array(G * G * 2); for (let i = 0; i < llenas.length; i++) llenas[i] = vac(i) ? 0 : 1;
  for (let k = 0; k < 2; k++) for (let c = 0; c < 2; c++) for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) {
    const i = c * G * G + z * G + x; if (llenas[i]) continue; let n = 0; const s = new Float32Array(24);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = z + b; if (p < 0 || q < 0 || p >= G || q >= G) continue; const j = c * G * G + q * G + p; if (llenas[j] !== 1) continue; n++; for (let e = 0; e < 24; e++) s[e] += S[j * 24 + e]; }
    if (n) { for (let e = 0; e < 24; e++) S[i * 24 + e] = s[e] / n; llenas[i] = 2; }
  }
  const tS = tex(G * 6, G * 2, a => { for (let c = 0; c < 2; c++) for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) for (let n = 0; n < 6; n++) for (let e = 0; e < 4; e++) a[((c * G + z) * G * 6 + n * G + x) * 4 + e] = mit(S[(c * G * G + z * G + x) * 24 + n * 4 + e]); }, true);
  return {
    hoja, G, planoD: plano(D), planoI: plano(I), muroD: muro(D), muroI: muro(I), sondas: tS,
    // Cuánta luz hay en un punto, con los circuitos como estén: para los ojos de quien juega.
    en(x, z, sec) { const i = Math.min(N - 1, Math.max(0, Math.floor(z / m.CEL))) * N + Math.min(N - 1, Math.max(0, Math.floor(x / m.CEL))); let v = 0; for (let e = 0; e < 4; e++) v += (L[i * 4 + e] + L[(NN + i) * 4 + e]) * 0.5 * sec[e]; return v; },
    suelta() { for (const t of [this.planoD, this.planoI, this.muroD, this.muroI, this.sondas]) t.dispose(); },
  };
}
