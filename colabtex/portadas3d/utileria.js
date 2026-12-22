/* La utilería: figuras que se repiten entre portadas (ojos, cartas, árboles,
   coronas, monedas…). Todas reciben el taller `k` y devuelven un grupo. */
import { THREE } from "./taller.js";

export const ESTRELLA = "M0-50 14.7-20.2 47.6-15.5 23.8 7.7 29.4 40.5 0 25-29.4 40.5-23.8 7.7-47.6-15.5-14.7-20.2Z";
export const CORAZON = "M0 40C-60 0-50-40-24-40-10-40 0-30 0-20 0-30 10-40 24-40 50-40 60 0 0 40Z";
export const RAYO = "M12-50-30 8-4 8-14 50 30-12 4-12Z";

export function utileria(k) {
  const u = {};
  /* Ojos de muñeco sobre una superficie que mira a +z. */
  u.ojos = (sep, r, pos, o = {}) => k.p(k.g([-1, 1].map(s => k.g(
    o.solo ? null : k.esf(r, "#fff", [s * sep, 0, 0], [1, 1.15, .6], { r: .15, b: 1 }),
    k.esf(r * (o.solo ? 1 : .56), o.c || "#17131f", [s * sep + (o.mx || 0) * r, (o.my || 0) * r, o.solo ? 0 : r * .42], [1, 1.1, .6], { r: .1, b: 1 }),
    k.esf(r * (o.solo ? .34 : .18), "#fff", [s * sep + (o.mx || 0) * r - r * .2, (o.my || 0) * r + r * (o.solo ? .4 : .28), r * (o.solo ? .5 : .74)], 1, { e: .8 })))), pos, o.rot);
  u.estrella = (t, c, pos, rot, o = {}) => k.trazo(ESTRELLA, 16, c || "#ffc928", pos, rot, { bis: 5, r: .3, b: .8, ...o, s: t / 90 });
  u.corazon = (t, c, pos, rot, o = {}) => k.trazo(CORAZON, 20, c || "#ff4d6d", pos, rot, { bis: 7, r: .25, b: 1, ...o, s: t / 90 });
  u.rayo = (t, c, pos, rot, o = {}) => k.trazo(RAYO, 14, c || "#ffd21f", pos, rot, { bis: 5, r: .3, b: .8, ...o, s: t / 100 });
  u.moneda = (r, pos, rot, o = {}) => k.p(k.g(k.disco(r, r * .3, "#ffc02e", [0, 0, 0], [90, 0, 0], { r: .28, me: .25, b: .8 }), k.toro(r * .74, r * .07, "#ffdc6b", [0, 0, r * .15], [0, 0, 0], { r: .3 }), u.estrella(r * .8, "#ffe48a", [0, 0, r * .16], [0, 0, 0], {})), pos, rot, o.s);
  u.corona = (r, pos, rot, o = {}) => { const h = k.g(k.cil(r, r * .92, r * .42, "#ffc02e", [0, 0, 0], [0, 0, 0], { r: .25, me: .3, b: .8 })); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, x = Math.sin(a) * r * .92, z = Math.cos(a) * r * .92; h.add(k.cil(.01, r * .32, r * .7, "#ffc02e", [x, r * .5, z], [0, 0, 0], { r: .25, me: .3, b: .8 }), k.esf(r * .13, "#ffe58c", [x, r * .9, z]), k.esf(r * .11, ["#ff4d6d", "#35c9e8", "#59d987"][i % 3], [Math.sin(a) * r, 0, Math.cos(a) * r], 1, { r: .1, b: 1 })); } return k.p(h, pos, rot, o.s); };
  u.trofeo = (s, pos, rot) => { const O = { r: .25, me: .1, b: 1, e: .1 }; return k.p(k.g(k.torno([[0, .9], [.2, .92], [.62, 1.2], [.82, 1.8], [.86, 2.4], [.76, 2.4], [.7, 1.8], [.45, 1.25], [0, 1.1]], "#ffcb2e", [0, 0, 0], [0, 0, 0], O), k.torno([[0, .3], [.42, .3], [.18, .5], [.14, .75], [.26, .98], [0, 1]], "#ffb01e", [0, 0, 0], [0, 0, 0], O), k.caja(1.15, .4, 1.15, "#5b3524", [0, .2, 0]), [-1, 1].map(q => k.toro(.42, .09, "#ffc02e", [q * .95, 1.85, 0], [0, 0, 0], O)), u.estrella(.62, "#ffe48a", [0, 1.8, .8], [-12, 0, 0])), pos, rot, s); };
  u.arbol = (s, pos, c = "#3fa35b") => k.p(k.g(k.cil(.12, .17, .7, "#8a5836", [0, .35, 0]), k.esf(.6, c, [0, 1.1, 0], [1, 1.05, 1], { r: .85, b: 0 }), k.esf(.42, c, [.38, .85, .2], 1, { r: .85, b: 0 }), k.esf(.4, c, [-.36, .88, .16], 1, { r: .85, b: 0 })), pos, [0, 0, 0], s);
  u.pino = (s, pos, c = "#2f8f5b") => k.p(k.g(k.cil(.12, .15, .5, "#7a4a2c", [0, .25, 0]), [0, 1, 2].map(i => k.cil(.03, .62 - i * .14, .62, c, [0, .72 + i * .38, 0], [0, 0, 0], { r: .8, b: 0 }))), pos, [0, 0, 0], s);
  u.nube = (s, pos, c = "#fff") => k.p(k.g(k.esf(.6, c, [0, 0, 0], 1, { r: .9, b: 0 }), k.esf(.44, c, [.62, -.1, .05], 1, { r: .9, b: 0 }), k.esf(.46, c, [-.62, -.08, 0], 1, { r: .9, b: 0 }), k.esf(.3, c, [1.05, -.22, 0], 1, { r: .9, b: 0 }), k.esf(.3, c, [-1.05, -.22, 0], 1, { r: .9, b: 0 })), pos, [0, 0, 0], s);
  u.bandera = (h, c, pos, rot) => k.p(k.g(k.cil(.05, .05, h, "#f4efe6", [0, h / 2, 0]), k.esf(.09, "#ffc02e", [0, h, 0]), k.trazo("M0 0C20-10 30 8 52 0L52 34C30 42 20 24 0 34Z", 5, c, [.42, h - .32, 0], [0, 0, 0], { bis: 1.5, s: .0155 })), pos, rot);
  u.lupa = (r, pos, rot, o = {}) => k.p(k.g(k.toro(r, r * .13, o.c || "#ffc02e", [0, 0, 0], [0, 0, 0], { r: .25, me: .3, b: .9 }), k.cil(r * .97, r * .97, .05, "#cfeaff", [0, 0, 0], [90, 0, 0], { o: .3, r: .05, b: 1 }), k.caps(r * .17, r * 1.1, o.m || "#8a4b2a", [0, -r * 1.85, 0], [0, 0, 0], { r: .35, b: .8 }), k.cil(r * .15, r * .15, r * .3, "#ffc02e", [0, -r * 1.14, 0], [0, 0, 0], { me: .3, r: .25 })), pos, rot);
  u.lapiz = (l, c, pos, rot, o = {}) => k.p(k.g(k.cil(.24, .24, l, c, [0, 0, 0], [0, 0, 0], { n: 6, r: .35 }), k.cil(.24, .07, .5, "#f3cfa0", [0, -l / 2 - .25, 0], [0, 0, 0], { n: 24, r: .8 }), k.cil(.075, .005, .17, o.mina || "#2b2733", [0, -l / 2 - .57, 0]), k.cil(.25, .25, .2, "#cfd3dc", [0, l / 2 + .08, 0], [0, 0, 0], { me: .5, r: .3 }), k.cil(.23, .23, .3, "#ff8fa3", [0, l / 2 + .3, 0], [0, 0, 0], { r: .8 })), pos, rot, o.s);
  u.pokebola = (r, pos, rot, c = "#ef3b3b") => { const m = (t0, col) => k.malla(new THREE.SphereGeometry(r, 56, 28, 0, 6.2832, t0, Math.PI / 2), col, { r: .16, b: 1, lados: 1 }); return k.p(k.g(m(0, c), m(Math.PI / 2, "#fbfbfd"), k.cil(r * 1.012, r * 1.012, r * .13, "#26232e", [0, 0, 0]), k.disco(r * .3, .1 * r, "#26232e", [0, 0, r * .99], [90, 0, 0]), k.disco(r * .2, .14 * r, "#fff", [0, 0, r * 1.02], [90, 0, 0], { r: .15, b: 1, e: .15 })), pos, rot); };
  /* Una carta con la cara pintada: f(ctx, w, h) sobre 360×520. */
  u.carta = (f, dorso, pos, rot, o = {}) => k.placa(o.w || 1.7, o.h || 2.45, .07, .17, typeof f === "function" ? k.tex(360, 520, f) : f, dorso || "#fff", pos, rot, o);
  u.letra = (c, t, x, y, px, col, f = "Lilita One") => { c.font = `${px}px "${f}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(t, x, y); };
  u.dado = (t, caras, pos, rot, c = "#fffaf0") => {
    const g = k.g(k.caja(t, t, t, c, [0, 0, 0], [0, 0, 0], { rd: t * .17, r: .25, b: 1 })), P = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 0]], 6: [[-1, 1], [1, 1], [-1, -1], [1, -1], [-1, 0], [1, 0]] };
    [[0, 0, 0], [0, 90, 0], [-90, 0, 0]].forEach((r, i) => g.add(k.p(k.g(P[caras[i]].map(([x, y]) => k.esf(t * (caras[i] === 1 ? .14 : .1), caras[i] === 1 ? "#e23b3b" : "#2b2733", [x * t * .26, y * t * .26, t * .485], [1, 1, .3], { r: .3 }))), [0, 0, 0], r)));
    return k.p(g, pos, rot);
  };
  /* Un personaje chico: cuerpo de cápsula, cabeza y brazos. Mira a +z. */
  u.persona = (o = {}) => { const P = o.piel || "#f2b98f", c = o.c || "#ff7a3c", pant = o.p || "#3b55c4", [a1, a2] = o.brazos || [30, -30], [p1, p2] = o.piernas || [0, 0], pie = o.z || "#fff";
    const brazo = (s, a) => k.p(k.g(k.caps(.13, .5, o.manga || c, [0, -.3, 0]), k.esf(.17, P, [0, -.68, 0])), [s * .42, 1.62, 0], [o.bx || 0, 0, a]);
    const pierna = (s, a) => k.p(k.g(k.caps(.16, .45, pant, [0, -.3, 0]), k.esf(.2, pie, [0, -.66, .08], [1, .7, 1.45])), [s * .2, .82, 0], [a, 0, 0]);
    return k.g(k.caps(.4, .5, c, [0, 1.28, 0], [0, 0, 0], { s: [1, 1, .85] }), k.esf(.42, pant, [0, .86, 0], [.95, .6, .82]), k.esf(.5, P, [0, 2.34, 0], [1, 1, .95], { r: .55 }), u.ojos(.17, .075, [0, 2.38, .45], { solo: 1 }), k.toro(.13, .028, "#8a3b2f", [0, 2.2, .45], [-12, 0, 180], { arco: Math.PI }), brazo(1, a1), brazo(-1, a2), pierna(1, p1), pierna(-1, p2), o.extra); };
  u.confeti = (n, caja, s = 3) => { const a = k.azar(s), cs = ["#ff5f8f", "#ffd23f", "#35c9e8", "#59d987", "#9b7bff"]; return k.g(Array.from({ length: n }, (_, i) => k.caja(.16, .1, .03, cs[i % 5], [caja[0] + a() * caja[3], caja[1] + a() * caja[4], caja[2] + a() * caja[5]], [a() * 360, a() * 360, a() * 360], { rd: .015 }))); };
  /* Un personaje articulado. Los brazos y las piernas quedan en g.br y g.pi
     (0 derecha, 1 izquierda): se mueven con rotation; g.pi[i].rod es la rodilla. */
  u.muneco = (o = {}) => {
    const P = o.piel || "#f2b98f", c = o.c || "#ff6a2b", pa = o.p || "#2f55c9", lado = s => {
      const b = k.g(k.caps(.15, .36, o.manga || c, [0, -.26, 0]), k.g(k.caps(.13, .3, o.antebrazo || o.manga || c, [0, -.24, 0]), k.esf(.17, P, [0, -.52, 0]))); b.children[1].position.y = -.52; b.cod = b.children[1]; b.position.set(s * .5, 1.78, 0); return b; }, pie = s => {
      const g = k.g(k.caps(.18, .3, pa, [0, -.24, 0]), k.g(k.caps(.16, .3, o.pantorrilla || pa, [0, -.24, 0]), k.esf(.21, o.z || "#fff", [0, -.52, .1], [1, .7, 1.5]))); g.children[1].position.y = -.48; g.rod = g.children[1]; g.position.set(s * .22, 1.02, 0); return g; };
    const br = [lado(1), lado(-1)], pi = [pie(1), pie(-1)], cab = k.g(k.esf(.5, P, [0, 0, 0], [1, 1.02, .95], { r: .55 }), o.sinCara ? null : [u.ojos(.18, .075, [0, .03, .44], { solo: 1 }), k.toro(.13, .028, "#8a3b2f", [0, -.13, .44], [-12, 0, 180], { arco: Math.PI })], o.cabeza); cab.position.y = 2.5;
    const g = k.g(k.caps(.42, .5, c, [0, 1.45, 0], [0, 0, 0], { s: [1, 1, .82] }), k.esf(.43, pa, [0, 1.06, 0], [.95, .6, .82]), br, pi, cab, o.extra); g.br = br; g.pi = pi; g.cab = cab;
    /* Un paso de carrera: f es la fase (0 a 1 es una zancada entera). */
    g.corre = (f, a = 1) => { pi.forEach((q, i) => { const s = Math.sin((f + i / 2) * Math.PI * 2), c2 = Math.cos((f + i / 2) * Math.PI * 2); q.rotation.x = -s * .95 * a; q.rod.rotation.x = (.45 + .75 * Math.max(0, -c2)) * a; }); br.forEach((q, i) => { q.rotation.x = Math.sin((f + i / 2) * Math.PI * 2) * .95 * a; q.cod.rotation.x = -1.35 * a; }); };
    return g;
  };
  /* Un marco de neón: rectángulo redondeado hecho de tubo. De pie; acostado con `piso`. */
  u.marco = (w, h, r, g, c, pos, rot, o = {}) => {
    const pts = [], q = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]];
    q.forEach(([x, y, a]) => { for (let i = 0; i <= 4; i++) { const b = (a + i * 22.5) * Math.PI / 180; pts.push(o.piso ? [x + Math.cos(b) * r, 0, y + Math.sin(b) * r] : [x + Math.cos(b) * r, y + Math.sin(b) * r, 0]); } });
    return k.tubo(pts, g, c, pos, rot, { cierra: 1, tension: .4, seg: 160, e: 1, r: .3, ...o });
  };
  /* Cambia el brillo propio o la opacidad de todo un grupo. */
  u.brilla = (g, e) => g.traverse(x => { if (x.material && x.material.emissive) x.material.emissiveIntensity = e; });
  return u;
}
