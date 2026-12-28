// La cámara de cine de «La Ofrenda»: cada escena es una lista de
// planos [desde, hasta, de dónde a dónde va la cámara, qué mira, lente]. Los
// puntos pueden ser fijos o una función que sigue a alguien.
import * as THREE from 'three';
import { FARO, TORRE } from '../mapas/balneario.js';
import * as B from '../mapas/balneario-mision.js';
import { suave } from './prendas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), A = V(), C = V(), D = V(), E = V(), en = (p, s) => (typeof p === 'function' ? p() : s.set(...p));
export const LARGA = { despierta: B.CINE.despierta, reina: B.CINE.reina, fase2: 3.5, fase3: 3.6, fase4: B.CINE.suelta, final: 1e9 };

/** Los planos de cada escena; `m` es la MareaVista. */
export function planos(m) {
  const r = m.reina, ojo = (dx = 0, dy = 0, dz = 0) => () => E.copy(r.ojo).add(D.set(dx, dy, dz)), huevo = (dx = 0, dy = 0, dz = 0) => () => { const h = m.carro.H; return E.set(h.x + dx, h.y + dy, h.z + dz); }, carro = (dx, dy, dz) => () => E.set(m.carro.x + dx, dy, m.carro.z + dz), T = TORRE, f = B.enRuta(0);
  return {
    despierta: [
      [0, 3.1, [FARO.x - 7, 1.1, FARO.z + 4.5], [FARO.x - 6, 1.5, FARO.z + 2.5], [T.x, 9, T.z], [T.x, T.alto - 1, T.z], 62, 66],
      [3.1, 7, [9.5, 2.2, -71.5], [12.5, 4.2, -75], [23, 6, -150], [24, 12, -150], 46, 32],
      [7, 8.7, [2.7, 1.4, 22.3], [2.2, 1.5, 23], [0.2, 1.6, 28], [0, 1.7, 28], 60, 56],
      [8.7, 11, [f.x - 3.3, 2.3, f.z - 2.6], [f.x - 1.9, 1.75, f.z - 1.9], [f.x, 0.95, f.z], [f.x, 0.95, f.z], 52, 42],
    ],
    reina: [
      [0, 3.4, [-7.5, 1.0, -55], [-6.4, 1.5, -57.5], [1, 2, -80], [1, 9, -82], 68, 62],
      [3.4, 6.3, ojo(8.4, -0.6, 9.5), ojo(6, -0.3, 8.2), ojo(0, -0.6), ojo(0, -0.2), 52, 40],
      [6.3, 8.5, [16, 15, -94], [12.5, 13.5, -93], [1, 2, -52], [0.5, 1.4, -51], 56, 52],
    ],
    fase2: [[0, 3.5, ojo(-9, -4.5, 13), ojo(-6.5, -3, 11), ojo(0, -1), ojo(0, 0.6), 58, 46]],
    fase3: [[0, 3.6, ojo(8, 2.5, 10), ojo(5.5, 4, 8), () => E.copy(r.punta || r.ojo), () => E.copy(r.punta || r.ojo), 50, 34]],
    fase4: [
      [0, 1.15, ojo(7, 1.5, 9.5), ojo(6.6, 2, 9), ojo(1.5, 3), ojo(1.5, 3.6), 52, 50],
      [1.15, 2.7, [4.2, 1.2, -53.4], [5.4, 1.4, -53], () => m.astilla(), () => m.astilla(), 66, 56],
      [2.7, 6.5, ojo(-6, -1.2, 9.5), ojo(-3.6, -0.6, 8), ojo(0, -0.8), ojo(0, -0.4), 48, 38],
    ],
    final: [
      [0, 4.2, [-3.2, 1.3, -59.2], [-1.9, 1.9, -61.6], huevo(0, 0.5, -1), () => E.copy(m.carro.H).lerp(r.ojo, 0.35), 58, 50],
      [4.2, 9.2, () => E.copy(m.enCara).add(D.set(3.4, 0.1, 4.6)), () => E.copy(m.enCara).add(D.set(2.0, 0.2, 3.6)), () => E.copy(m.enCara).lerp(r.ojo, 0.4), () => E.copy(m.enCara).lerp(r.ojo, 0.22), 54, 42],
      [9.2, 11.5, huevo(1.5, 0.75, 2.3), huevo(0.9, 0.6, 1.75), huevo(0, 0.5), huevo(0, 0.52), 44, 38],
      // Ella se hunde detrás; el bebé no se da vuelta a mirarla.
      [11.5, 14.8, huevo(-3.4, -0.3, 3), huevo(-2.6, -0.1, 2.4), () => E.copy(m.enCara).lerp(m.ojoFinal || r.ojo, 0.42), () => E.copy(m.enCara).lerp(m.ojoFinal || r.ojo, 0.14), 58, 48],
      // La cara tierna, de cerca, sin apuro. Y después la otra.
      [14.8, 19, huevo(0.42, 0.72, 2.0), huevo(0.16, 0.7, 1.28), huevo(0, 0.6), huevo(0, 0.63), 42, 34],
      [19, 20.7, () => en2(m, 1.5, 1.7, 1.35), () => en2(m, 1.2, 1.6, 1.1), () => en2(m, 0, 1.1, -0.5), () => en2(m, 0.02, 1.12, -0.5), 58, 54],
      [20.7, 22.8, () => en2(m, -0.42, 1.22, -1.34), () => en2(m, -0.2, 1.06, -0.98), () => en2(m, 0, 1.0, 0), () => en2(m, 0, 0.96, 0), 52, 40],
      [22.8, 32, [0.4, 1.7, -51.5], [0.2, 2.6, -48.4], [-2.5, 7, -84], [-3.2, 9.5, -84], 64, 60],
    ],
  };
}
const en2 = (m, x, y, z) => { const o = m.cabina.o; return E.set(o.x + x, o.y + y, o.z + z); };
/** Pone la cámara en el segundo u de la escena. */
export function encuadra(c, lista, u) {
  const p = lista.find(q => u < q[1]) || lista.at(-1), k = suave((u - p[0]) / (p[1] - p[0])), raro = Math.sin(u * 1.3) * 0.02; A.copy(en(p[2], C)); A.lerp(en(p[3], C), k); c.position.copy(A).add(D.set(raro, Math.sin(u * 1.7) * 0.015, 0)); A.copy(en(p[4], C)); A.lerp(en(p[5], C), k); c.rotation.order = 'YXZ'; c.lookAt(A); c.rotation.z += Math.sin(u * 0.9) * 0.004; const f = p[6] + (p[7] - p[6]) * k; c.fov = c.aspect < 1 ? Math.min(92, f * 1.5) : f;
}

/**
 * El final. u: segundos desde la entrega. El huevo va solo hasta la cara de la
 * Reina, se abre y sale un bebé tierno; ella se hunde, él mira a la cámara y de
 * a poco deja ver lo que es. Después, la cabina y la mañana siguiente.
 */
const VUELTA = 16.3; // cuándo se le dan vuelta los ojos
export function actuaFinal(m, u, dt) {
  const r = m.reina, k = m.carro, fx = m.pa.fx, p0 = m.de || (m.de = V(k.H.x, k.H.y, k.H.z)), T = k.t; r.alza = 0; r.reverencia = u < 5 ? 0.12 : u < 11 ? 0.2 : 0.34;
  if (u < 11.4 || !m.ojoFinal) { m.enCara.copy(r.ojo).add(A.set(0.3, -1.3, 4.6).applyAxisAngle(C.set(0, 1, 0), r.yaw)); m.enCara.y = Math.max(m.enCara.y, 2.4); (m.ojoFinal ||= V()).copy(r.ojo); }
  const L = k.lib ||= { x: 0, y: 0, z: 0, yaw: 0, esc: 1, brillo: 0, flash: 0, abre: 0 }, va1 = suave((u - 0.7) / 4); A.copy(p0).lerp(m.enCara, va1); A.y += Math.sin(va1 * Math.PI) * 1.6 + (u > 4.5 ? Math.sin(Math.min(u, 14.8) * 1.8) * 0.07 : 0);
  if (u > 22.8) A.set(p0.x, 0.55, p0.z - 1.5); // la mañana siguiente está sentado en la orilla
  const nace = suave((u - 6.3) / 0.9), gira = suave((u - 9) / 0.7), otro = u >= VUELTA ? 1 : 0, rie = suave((u - VUELTA - 0.5) / 1.5), quieto = suave((u - 14.6) / 0.6); L.x = A.x; L.y = A.y; L.z = A.z; L.yaw = u > 22.8 ? 0.2 : va1 * Math.PI * (1 - gira) + gira * 0.2; L.esc = 1; L.brillo = 1.5 * va1 * (1 - nace) + otro * 0.6; L.flash = u > 6.2 && u < 6.8 ? (6.8 - u) * 12 : 0;
  L.pose = (S, n) => {
    const tiembla = u > 5 && u < 6.3 ? Math.sin(T * 46) * 0.07 * (u - 5) : 0, vivo = 1 - quieto, feliz = Math.sin(T * 6) * vivo, w = u > 9.4 && u < 11.4 ? 1 : 0; S.raiz(0, 0, 0, tiembla, 0, tiembla * 1.3 + (nace ? feliz * 0.05 : 0), L.esc);
    for (let i = 1; i < S.m.n; i++) S.gira(i, 0, 0, 0, i === n.cria ? 0.001 : 1); if (!nace) { S.gira(n.tapa, -0.05 * Math.abs(tiembla) * 10); return; }
    S.gira(n.tapa, 0.12 + Math.sin(T * 3) * 0.06 * vivo, 0, 0.16); S.p[n.tapa * 3 + 1] += (0.36 * nace + Math.sin(Math.min(1, (u - 6.3) / 1.1) * Math.PI) * 0.75 + Math.abs(feliz) * 0.03) * L.esc; S.p[n.tapa * 3 + 2] += 0.02;
    const e = nace * (1 + 0.18 * Math.sin(nace * Math.PI)); S.gira(n.cria, 0, 0, feliz * 0.06, Math.max(0.001, e)); S.p[n.cria * 3 + 1] += 0.19 * suave((u - 8.6) / 0.7) * L.esc;
    // La cabeza se ladea demasiado, y muy despacio.
    S.gira(n.cabeza, u < 9 ? -0.32 : -0.06 + rie * 0.12, Math.sin(T * 1.6) * 0.16 * vivo, Math.sin(T * 2.2) * 0.1 * vivo + 0.42 * suave((u - 15.2) / 3.4)); const bl = Math.abs(u - VUELTA) < 0.13 ? 0.15 : quieto ? 1 : T % 2.6 < 0.13 ? 0.35 : 1;
    for (const [o, s] of [[n.ojoD, 1], [n.ojoI, -1]]) S.gira(o, 0, otro * (Math.PI - s * 0.5), 0, bl); S.gira(n.risa, 0, 0, 0, Math.max(0.001, rie)); S.gira(n.coleta, 0, 0, Math.sin(T * 5) * 0.3 * vivo);
    const sube = w ? 1.15 + Math.sin(T * 15) * 0.4 : 0.35 * vivo + feliz * 0.3; S.gira(n.aletaD, 0, 0, sube); S.gira(n.aletbD, 0, 0, w ? 0.35 + Math.sin(T * 15 + 1) * 0.4 : (0.2 + feliz * 0.2) * vivo); S.gira(n.aletaI, 0, 0, -0.35 * vivo - feliz * 0.3); S.gira(n.aletbI, 0, 0, (-0.2 - feliz * 0.2) * vivo);
  };
  // Lo que pasa una vez, a su hora.
  const una = (t, fn) => { if (u >= t && (m.hechas ||= new Set()) && !m.hechas.has(t)) { m.hechas.add(t); if (u < t + 1.2) fn(); } };
  una(0.4, () => { m.suena('mq-gime', r.ojo, 1.2); m.radio('final1'); }); una(4.4, () => m.suena('mq-toc', L, 1.4)); una(5.5, () => m.suena('mq-huevo', L)); una(6.25, () => { m.suena('mq-ampolla', L, 0.6); fx.quiebra(A.set(L.x, L.y + 0.4, L.z)); fx.anillo(A.clone(), V(0, 1, 0), 0xffd070, 0.2, 2.6, 0.6); fx.luz(A.clone(), 0xffc060, 40, 0.8, 9); });
  una(7.1, () => { m.suena('mq-pio', L, 1.2); m.radio('final2'); }); una(8.4, () => m.suena('mq-arrulla', r.ojo, 1)); una(9.6, () => m.suena('mq-pio', L, 1.2)); una(11.7, () => { m.suena('mq-gime', r.ojo, 1.5); m.radio('final3'); }); una(12.2, () => { r.pide = 0; m.suena('mq-ola', r.ojo, 0.9); }); una(14.7, () => m.pa.suena('mq-calla', 1.2));
  una(VUELTA - 0.1, () => { m.pa.suena('mq-fondo', 1.2); m.suena('mq-oip', L, 1.2); }); una(17.1, () => m.radio('final4')); una(19.3, () => m.radio('final5')); una(23.2, () => { m.titulo('La marea bajó', 'Algo se quedó en tierra'); m.pa.suena('amanece'); }); una(25.6, () => m.radio('final6'));
  if (va1 > 0 && u < 12 && Math.random() < dt * 26) { fx.luzP.fuerza = 2.4; fx.luzP.pon({ x: L.x + (Math.random() - 0.5) * 0.9, y: L.y + Math.random() * 0.9, z: L.z + (Math.random() - 0.5) * 0.9 }, (Math.random() - 0.5) * 0.3, 0.5, (Math.random() - 0.5) * 0.3, 1.3, 0.09, 0.01, 0xffd27a, 0.9, 0); }
}
