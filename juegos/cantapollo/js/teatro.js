/* ¡Canta, Pollo! — el teatro: quién está en escena, la línea de tiempo y las
   muletas que usan los gags (gags.js). No sabe de turnos: `toca(hecho)` monta
   la escena que corresponde y `libre()` dice si ya terminó.

   Una escena es una función `(G, hecho) => void` que anota en la línea de
   tiempo con `G.a(segundo, fn)` y `G.en(segundo, dura, fn(k))`. El tiempo lo
   lleva el teatro, así que una cámara lenta (`G.frena`) estira todo junto y
   una captura puede avanzar de a cuadros. Lo que se pone con `G.pon` se saca
   solo al terminar; lo que se pega con `queda` dura toda la ronda. */
import * as THREE from "three";
import { V, acota, mezcla } from "./cuerpo.js";
import * as O from "./objetos.js";
import { GAGS, DURA } from "./gags.js";

export const SUAVE = {
  lineal: k => k, suave: k => k * k * (3 - 2 * k), entra: k => k * k, sale: k => 1 - (1 - k) * (1 - k), fuerte: k => k * k * k * k,
  rebote: k => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + .75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + .9375; return n * (k -= 2.625 / d) * k + .984375; },
  goma: k => k === 0 || k === 1 ? k : Math.pow(2, -9 * k) * Math.sin((k * 9 - .75) * 2.0944) + 1, atras: k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2)
};
const CASAS = { 1: [[2.25, 1.0]], 2: [[2.25, 1.0], [-2.25, 1.0]], 3: [[2.25, 1.0], [-2.25, 1.0], [3.25, -1.0]] };

export function crearTeatro(E, { suena = () => {}, letrero = () => {}, burbuja = () => {}, salpica = () => {}, tapa = () => {} } = {}) {
  const T = { E, P: null, dets: [], etapa: "", lento: 1, danios: [], m: 0, ablande: 0 };
  const P = T.P = O.pollo(); E.sc.add(P.raiz); P.sentado(); P.ya();
  let extras = [], escena = null, cola = [], mini = [], reloj = 0, frenado = 0, vel = 1;
  const giros = new Map();

  /* ---------- actores ---------- */
  T.elenco = (dets, fantasma) => {
    for (const d of T.dets) E.sc.remove(d.raiz);
    T.dets = dets.map((d, i) => {
      const c = O.detective(d.color, d.i ?? i), q = (CASAS[Math.min(3, dets.length)] || CASAS[3])[i] || [3, -1];
      c.uid = d.uid; c.i = i; c.casa = q; c.raiz.position.set(q[0], 0, q[1]); c.ry = c.raiz.rotation.y = haciaPollo(q[0], q[1]); E.sc.add(c.raiz); parado(c); c.ya(); return c;
    });
  };
  const haciaPollo = (x, z) => Math.atan2(-x, .55 - z);
  T.det = uid => T.dets.find(d => d.uid === uid) || T.dets[0];
  const extra = c => { c.ry = c.raiz.rotation.y; extras.push(c); E.sc.add(c.raiz); return c; };

  function parado(c, estilo = c.i || 0) {
    const e = estilo % 3;
    c.pose(e === 0 ? { torso: [.06, 0, 0], L: [-.95, .75, 1.5, .1], R: [-.95, .75, 1.5, -.1] } : e === 1 ? { torso: [-.05, 0, .05], L: [-1.0, -.15, .9, -.1], R: [-1.15, .2, .3, 0] } : { torso: [.04, .1, 0], L: [-1.2, .15, .2, 0], R: [-.7, .9, 1.7, .5] });
  }
  T.parado = parado;

  /* ---------- lo que le va quedando en el cuerpo ---------- */
  T.danio = tipo => {
    const n = T.danios.filter(x => x === tipo).length, l = n % 2 ? -1 : 1; T.danios.push(tipo);
    const pg = (o, h, x, y, z, rx = 0, ry = 0, rz = 0) => { o.rotation.set(rx, ry, rz); P.pega(o, h, x, y, z, true); return o; };
    if (tipo === "chichon" && n < 4) { const a = [.28, -.3, .12, -.12][n], o = pg(O.chichon(.13 + n * .012), "cabeza", a, 2.4 - Math.abs(a) * .35, .12 - n * .06, 0, 0, -a * 1.6); o.scale.setScalar(.01); o.crece = 1; T.crecen.push(o); }
    else if (tipo === "crema" && n < 3) pg(O.manchon(0xfffaf0, .24), "cabeza", [.32, -.34, 0][n], [1.72, 2.28, 2.36][n], [.36, .28, .32][n], n === 2 ? -.6 : 0, [.6, -.7, 0][n]);
    else if (tipo === "palta" && n < 2) { pg(O.manchon(0x9ccf4a, .2), "torso", l * .28, 1.18, .5, 0, l * .45); pg(O.manchon(0xfffbe8, .13), "torso", -l * .3, .98, .52, 0, -l * .5); pg(O.manchon(0xe33b2e, .1), "cabeza", l * .38, 2.28, .2, 0, l * .9); }
    else if (tipo === "beso" && n < 2) for (const [x, y, z, r] of n ? [[-.1, 2.33, .4, -.4]] : [[.36, 1.8, .38, .2], [-.38, 1.84, .36, -.3], [.12, 2.32, .4, .1]]) pg(O.beso(.22), "cabeza", x, y, z + .02, y > 2.2 ? -.6 : 0, x * 1.8, r);
    else if (tipo === "tizne") P.mat.userData.u.tizne.value = Math.min(1, P.mat.userData.u.tizne.value + .75);
    else if (tipo === "pelado" && !n) pg(O.estampilla("pelado"), "torso", 0, 1.02, .635, -.06).scale.setScalar(.9);
    else if (tipo === "rueda" && !n) pg(O.estampilla("rueda"), "torso", .1, 1.02, .645, -.06, 0, .35).scale.setScalar(1.15);
    else if (tipo === "pato" && !n) pg(O.patito(.13), "cabeza", -.16, 2.5, .04, 0, .4, .25);
    else if (tipo === "curita" && n < 3) pg(O.curita(.24), "cabeza", [.4, -.36, 0][n], [2.22, 1.76, 2.38][n], [.22, .36, .32][n], n === 2 ? -.7 : 0, [1.0, -.7, 0][n], [.6, -.5, .2][n]);
  };
  T.crecen = [];
  T.limpia = () => { P.limpia(); T.danios = []; T.crecen = []; for (const o of T.quedan) o.parent && o.parent.remove(o); T.quedan = []; };
  T.quedan = [];
  T.queda = o => { E.sc.add(o); T.quedan.push(o); if (T.quedan.length > 7) { const v = T.quedan.shift(); v.parent && v.parent.remove(v); } return o; };

  /* ---------- la línea de tiempo ---------- */
  function nueva(hecho, dura, chica) {
    const L = { t: 0, dura, actos: [], tiras: [], puestos: [], chica, hecho };
    const G = {
      T, E, O, V, THREE, P, dets: T.dets, h: hecho, SUAVE, acota, mezcla, dura,
      D: T.det(hecho.u), S: 1, otros: [],
      a: (t, f) => { L.actos.push({ t, f }); return G; },
      en: (t, d, f, s = "suave") => { L.tiras.push({ t, d: Math.max(.001, d), f, s: typeof s === "function" ? s : SUAVE[s], fin: false }); return G; },
      pon: (o, padre = E.sc) => { padre.add(o); L.puestos.push(o); return o; },
      saca: o => { o.parent && o.parent.remove(o); },
      actor: c => { extra(c); L.puestos.push(c.raiz); (L.actores = L.actores || []).push(c); return c; },
      son: (t, n, o) => G.a(t, () => suena(n, o)),
      txt: (t, s, p, o) => G.a(t, () => letrero(s, typeof p === "function" ? p() : p, o)),
      dice: (t, c, s, d = 1.8) => G.a(t, () => { burbuja(c, s, d); c.habla = Math.min(d, .25 + s.length * .045); }),
      cam: (t, p, v) => G.a(t, () => E.plano(p, v)),
      tiembla: (t, f) => G.a(t, () => E.golpe(f)),
      frena: (t, d = .09) => G.a(t, () => { frenado = Math.max(frenado, d); }),
      lento: (t, d, x = .3) => { G.a(t, () => { vel = x; }); G.a(t + d, () => { vel = 1; }); return G; },
      cara: (t, c, n, ya) => G.a(t, () => c.cara(n, ya)),
      pose: (t, c, p) => G.a(t, () => c.pose(p)),
      suma: (t, c, p) => G.a(t, () => c.pose(p, true)),
      cabeza: (y = 0) => V(P.raiz.position.x, 0, P.raiz.position.z).add(V(0, P.punto("cabeza").y + .45 + y, .5)),
      sigue: (o, c, hueso, x = 0, y = 0, z = 0, desde = 0, hasta = 99) => G.en(desde, hasta - desde, () => { o.position.copy(c.punto(hueso, x, y, z)); }, "lineal"),
      /* caminar de donde esté a (x, z); al llegar mira hacia `mira` ([x, z]) */
      anda: (t, d, c, x, z, mira, o = {}) => {
        let de; G.en(t, d, k => {
          const p = c.raiz.position; if (!de) { de = p.clone(); c.ry = Math.atan2(x - de.x, z - de.z); }
          p.x = mezcla(de.x, x, k); p.z = mezcla(de.z, z, k); const f = d * (o.paso || 2.1) * Math.PI * k * 2, s = Math.sin(f), am = (o.am || .8) * Math.min(1, 6 * Math.min(k, 1 - k) + .25);
          p.y = Math.abs(Math.cos(f)) * .09 * am + (o.y || 0);
          c.pose({ pL: [s * am, 0, Math.max(0, -s) * am * .9], pR: [-s * am, 0, Math.max(0, s) * am * .9] }, true); if (!o.manos) c.pose({ L: [-1.05, -s * am * .9, .5, 0], R: [-1.05, s * am * .9, .5, 0] }, true);
          c.art.torso.o[2] = s * .1 * am;
        }, o.suave || "suave");
        return G.a(t + d + .01, () => { c.raiz.position.y = o.y || 0; c.pose({ pL: [0, 0, 0], pR: [0, 0, 0], torso: [0, 0, 0] }, true); if (mira) c.ry = Math.atan2(mira[0] - x, mira[1] - z); });
      },
      /* Se desmaya: tieso, de lado y hacia el centro, con la cara a la cámara (de espaldas, en escorzo, no se entendía). */
      desmaya: (t, c) => {
        const s = c.casa ? Math.sign(c.casa[0]) || 1 : 1;
        G.a(t, () => { c.cara("muerto"); c.ry = s * -.25; c.pose({ L: [.55, .1, .1, 0], R: [.55, .1, .1, 0], pL: [.1, .25, .1], pR: [.1, .25, .1], cabeza: [-.1, 0, 0] }); c.vida = 0; });
        G.en(t + .06, .55, k => { c.raiz.rotation.z = s * 1.5 * k; c.raiz.position.y = .42 * k; }, "rebote"); G.a(t + .28, () => { c.aplasta(-3); E.humo(V(c.raiz.position.x - s * 1.1, .15, c.raiz.position.z + .2), 6, .7); }); G.a(t + 1.0, () => { c.pose({ [s > 0 ? "L" : "R"]: [-1.2, .1, .2, 0] }, true); }); G.termina(() => { c.vida = 1; });
        return G.son(t + .26, "caida");
      },
      gira: (t, c, ry) => G.a(t, () => { c.ry = ry; }),
      /* El golpe tipo: goma, cabeza, plumas, sacudida y la palabra. dx: hacia dónde sale la cabeza. */
      pega: (t, o = {}) => G.a(t, () => {
        const dx = o.dx ?? -1, f = o.f || 1;
        P.bofetada(-dx * .4, o.y || 1.9, .22, dx * .42 * f, .05, -.1, .34); P.empuja("cabeza", -2 * f, dx * -6 * f, dx * -15 * f); P.empuja("torso", 0, 0, dx * -5 * f);
        if (!o.quieto) P.aplasta(-2.2 * f); const c = G.cabeza(); if (!o.sinPlumas) E.plumas(c, Math.round(8 * f)); E.estrellas(c, Math.round(6 * f), .8 + .3 * f); E.golpe(.35 * f);
        frenado = Math.max(frenado, o.frena ?? .05 * f); P.cara(o.cara || "dolor"); if (o.son !== null) suena(o.son || "cachetada", { f }); if (o.txt) letrero(o.txt, c, o);
      }),
      cae: (t, d, o, y0, y1, x = 0, z = 0) => G.en(t, d, k => o.position.set(x, mezcla(y0, y1, k), z), "entra"),
      salpica: (t, q, n) => G.a(t, () => salpica(q, n)), tapa: (t, q) => G.a(t, () => tapa(q)),
      danio: (t, q) => G.a(t, () => T.danio(q)), queda: T.queda,
      termina: f => (L.fines = L.fines || []).push(f)
    };
    if (G.D) G.S = G.D.casa[0] < 0 ? -1 : 1;
    G.otros = T.dets.filter(d => d !== G.D);
    L.G = G; return L;
  }
  function avanza(L, dt) {
    const t0 = L.t; L.t += dt; L.G.dt = dt;
    /* El último cuadro de lo que ya venía corriendo va antes que los actos: si no,
       pisaría lo que el acto de ese mismo instante acaba de dejar puesto. */
    for (const q of L.tiras) if (!q.fin && q.t < t0 && L.t >= q.t + q.d) { q.fin = true; seguro(() => q.f(q.s(1), 1)); }
    for (const a of L.actos) if (!a.ya && a.t <= L.t) { a.ya = 1; seguro(a.f); }
    for (const q of L.tiras) { if (L.t < q.t || q.fin) continue; const k = acota((L.t - q.t) / q.d); seguro(() => q.f(q.s(k), k)); if (k >= 1) q.fin = true; }
    return L.t < L.dura;
  }
  const seguro = f => { try { f(); } catch (e) { console.warn("[cantapollo] escena", e); } };
  /* Al cerrar una escena nadie salta a su sitio: lo que quedó corrido, volcado o
     en el aire se acomoda en un tercio de segundo. Si empieza otra, se salta. */
  let asienta = null;
  const vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));
  function acomoda(l) { asienta = { t: 0, l }; pasoAsienta(0); }
  function pasoAsienta(dt) {
    if (!asienta) return; const k = SUAVE.suave(acota((asienta.t += dt) / .34));
    for (const q of asienta.l) { q.o.position.lerpVectors(q.p0, q.p1, k); q.o.position.y += Math.sin(k * Math.PI) * q.salto; q.o.rotation.x = q.r0[0] * (1 - k); q.o.rotation.z = q.r0[2] * (1 - k); if (q.y) q.o.rotation.y = q.r0[1] * (1 - k); }
    if (k >= 1) asienta = null;
  }
  const saltaAsienta = () => { if (asienta) { asienta.t = 9; pasoAsienta(0); } };
  function cierra(L) {
    for (const f of L.fines || []) seguro(f);
    for (const o of L.puestos) o.parent && o.parent.remove(o);
    extras = extras.filter(c => !(L.actores || []).includes(c));
    if (L.chica) return;
    vel = 1; frenado = 0;
    const l = [], junta = (o, x, z, y, visto = true) => { const p1 = V(x, 0, z), r = o.rotation, lejos = !visto || o.position.distanceTo(p1) > 3.2; l.push({ o, y, p0: lejos ? p1.clone() : o.position.clone(), p1, r0: lejos ? [0, 0, 0] : [vuelta(r.x), vuelta(r.y), vuelta(r.z)], salto: lejos ? 0 : Math.min(.18, o.position.distanceTo(p1) * .3) }); };
    junta(P.raiz, 0, 0, true, P.raiz.visible); junta(E.silla, 0, 0, true, E.silla.visible);
    P.ry = 0; P.vida = 1; P.raiz.scale.setScalar(1); P.raiz.visible = true; P.alto(1); P.flojo = 0; P.temblor = 0; P.mano("L", null).mano("R", null); P.jala(0, 0, 0, 0, 0, 0, 0); P.jala(1, 0, 0, 0, 0, 0, 0); P.sentado(); P.cara(T.caraBase());
    for (const o of P.ojos) o.tam = 1;
    E.silla.visible = true; E.silla.scale.setScalar(1); E.lampara.position.y = E.lampY; E.hoja.rotation.y = 0; E.fiesta = false; E.ladea(0); E.haz.visible = true; E.hemi.intensity = 1.15; E.llave.intensity = 72; E.frente.intensity = 1.25;
    for (const d of T.dets) { const [x, z] = d.casa, p = d.raiz.position; d.raiz.visible = true; d.flojo = 0; d.vida = 1; d.temblor = 0; d.alto(1); d.mano("L", null).mano("R", null); d.mat.userData.u.verde.value = 0; if (Math.hypot(p.x - x, p.z - z) > .3 && Math.abs(d.raiz.rotation.z) < .4) { d.raiz.rotation.x = d.raiz.rotation.z = 0; vuelve(d); } else junta(d.raiz, x, z, false); d.ry = haciaPollo(x, z); parado(d); d.cara("serio"); }
    acomoda(l);
    if (!cola.length) E.plano(T.plano(), 2.6);
    T.alTerminar && T.alTerminar(L.hecho);
  }
  /* El detective que quedó lejos vuelve a su puesto trotando, sin tener a nadie esperando. */
  function vuelve(d) { const L = nueva({ tipo: "vuelve", u: d.uid }, .75, true); L.G.anda(0, .7, d, d.casa[0], d.casa[1], [0, .3], { suave: "sale" }); L.G.a(.72, () => parado(d)); mini.push(L); }

  T.caraBase = () => T.ablande > 70 ? "nervio" : T.m >= 2 ? "nervio" : T.ablande > 35 ? "normal" : "serio";
  T.plano = () => "base";

  T.toca = (hecho, yo) => {
    const g = GAGS[hecho.tipo === "golpe" || hecho.tipo === "mana" ? hecho.g : hecho.tipo]; if (!g) return 0;
    const chica = hecho.tipo === "charchazo" || hecho.tipo === "gesto", d = DURA[hecho.tipo === "golpe" || hecho.tipo === "mana" ? hecho.g : hecho.tipo] || hecho.ms / 1000 || 3;
    const L = nueva(Object.assign({ yo }, hecho), d, chica); L.arma = g;
    if (chica) { if (escena || cola.length) return 0; seguro(() => g(L.G, L.hecho)); mini.push(L); } else cola.push(L);
    return d;
  };
  /* El tercer detective trabaja del mismo lado que el primero: ese se corre. */
  function hazlugar(L) { const a = T.dets[0], h = L.hecho; if (!T.dets[2] || L.G.D !== T.dets[2] || !["golpe", "pregunta", "acusa", "chamullo"].includes(h.tipo) || ["micro", "temblor", "torta"].includes(h.g)) return; L.G.anda(0, .4, a, 3.35, 1.75, [0, .4]); }
  T.libre = () => !escena && !cola.length;
  T.vacia = () => { if (escena) { escena.actos.forEach(a => { a.ya = 1; }); cierra(escena); escena = null; } cola = []; for (const L of mini) cierra(L); mini = []; };
  T.ahora = () => escena ? escena.hecho : null;

  T.paso = dtReal => {
    let dt = Math.min(dtReal, .05);
    if (frenado > 0) { frenado -= dt; dt *= .04; } else dt *= vel;
    reloj += dt;
    if (!escena) pasoAsienta(dt);
    if (!escena && cola.length) { saltaAsienta(); escena = cola.shift(); mini.forEach(cierra); mini = []; if (T.alEmpezar) T.alEmpezar(escena.hecho); seguro(() => escena.arma(escena.G, escena.hecho)); hazlugar(escena); }
    if (escena && !avanza(escena, dt)) { const L = escena; escena = null; cierra(L); }
    mini = mini.filter(L => { if (avanza(L, dt)) return true; cierra(L); return false; });
    /* reposo */
    if (!escena) {
      const n = T.m / 3 * .7 + T.ablande / 160;
      P.temblor = mezcla(P.temblor, T.etapa === "respuesta" ? n * .55 : n * .25, .05);
      P.ve(Math.sin(reloj * .9) * .7 + Math.sin(reloj * 2.3) * .3 * n, Math.sin(reloj * .7) * .25);
      if (T.etapa === "respuesta") { P.art.cabeza.o[1] = Math.sin(reloj * 1.6) * .3; P.art.cabeza.o[2] = Math.sin(reloj * 2.1) * .08; }
      T.dets.forEach(d => { if (d.uid === T.turno && T.etapa === "pregunta") { d.art.torso.o[0] = .16; d.art.cabeza.o[0] = .1; } });
    } else if (!escena.G.miraLibre) P.ve(0, 0);
    for (const c of [...T.dets, ...extras, P]) { if (c.ry != null) { let d = c.ry - c.raiz.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.raiz.rotation.y += d * Math.min(1, dt * 11); } c.paso(dt); }
    T.crecen = T.crecen.filter(o => { const s = o.scale.x + (1 - o.scale.x) * Math.min(1, dt * 7); o.scale.setScalar(s); return s < .99; });
    E.paso(dt);
  };
  P.ry = 0;
  return T;
}
