/* ¡Canta, Pollo! — las cosas de la mesa.

   Cada herramienta y cada maña se dibuja una vez con el mismo modelo 3D que
   después sale en la escena, como calcomanía con borde blanco. Se hacen de a
   una para no congelar la entrada; mientras no llegan, la pantalla usa el
   emoji. Si no hay para un segundo dibujante, se queda con los emojis. */
import * as THREE from "three";
import { V, goma } from "./cuerpo.js";
import { caja, cil, esf, en, grupo } from "./escena.js";
import * as O from "./objetos.js";

const toro = (r, t, m) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 14, 40), m);
const capsula = (a, b, r, m) => { const v = V(...b).sub(V(...a)), k = new THREE.Mesh(new THREE.CapsuleGeometry(r, v.length(), 8, 18), m); k.position.copy(V(...a)).addScaledVector(v, .5); k.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); return k; };

function mano() {
  const m = goma(0xffc9a3), g = grupo(en(esf(.42, m, 1, 1.02, .5), 0, 0, 0));
  for (const [x, y, w] of [[-.31, .72, -.2], [-.11, .88, -.06], [.11, .87, .06], [.31, .7, .2]]) g.add(capsula([x * .9, .2, 0], [x + w * .55, y, .04], .12, m));
  g.add(capsula([.3, -.12, .05], [.66, .26, .12], .125, m), en(cil(.3, .34, .32, goma(0xffffff)), 0, -.52, 0), en(toro(.33, .06, goma(0x3f8cff)), 0, -.38, 0, Math.PI / 2)); return g;
}
function casita() {
  const p = goma(0xffe0a8), g = grupo(en(caja(1.3, .95, .9, p, .06), 0, 0, 0)), t = goma(0xd8433a);
  for (const s of [1, -1]) g.add(en(caja(.98, .1, 1.1, t, .04), s * .38, .72, 0, 0, 0, s * -.62)); g.add(en(caja(.3, .55, .06, goma(0x6a3b22), .03), -.3, -.2, .46), en(caja(.34, .32, .06, goma(0x5cc7ff), .03), .32, .05, .46));
  const n = goma(0x2b1d18); [[0, .5, .1, .28], [.1, .28, -.06, .1], [-.06, .1, .12, -.1], [.12, -.1, .0, -.34]].forEach(q => g.add(capsula([q[0], q[1], .47], [q[2], q[3], .47], .028, n)));
  for (let i = 0; i < 3; i++) for (const s of [1, -1]) g.add(capsula([s * (.95 + i * .17), -.42 + i * .1, 0], [s * (.95 + i * .17), .16 + i * .1, 0], .035, goma(0xffffff))); return g;
}
function nube() { const g = grupo(), m = [goma(0x9ccf4a), goma(0xb7dd5f), goma(0x86bb3c)]; [[0, 0, 0, .5], [.45, -.08, .05, .36], [-.46, -.06, .05, .38], [.2, .32, -.05, .36], [-.22, .3, 0, .33], [.75, -.2, 0, .2], [-.78, -.2, 0, .22]].forEach(([x, y, z, r], i) => g.add(en(esf(r, m[i % 3]), x, y, z))); const o = goma(0x2a3a12); for (const s of [1, -1]) g.add(capsula([s * .12, .1, .5], [s * .27, .15, .46], .03, o)); g.add(en(esf(.08, o, 1.3, .8, .5), 0, -.1, .49)); return g; }
function gota() { const p = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; p.push(new THREE.Vector2(Math.max(.001, Math.sin(a) * .5 * Math.pow(Math.sin(a / 2), 1.1)), Math.cos(a) * .72)); } const g = grupo(), m = goma(0x55bdf5, { roughness: .15 }), l = s => { const q = new THREE.Mesh(new THREE.LatheGeometry(p, 32), m); q.scale.setScalar(s); return q; }; g.add(l(1), en(l(.5), .62, .28, 0, 0, 0, .25), en(l(.42), -.6, .1, 0, 0, 0, -.25), en(esf(.09, goma(0xffffff), .7, 1.4, .4), -.2, -.18, .4, 0, 0, -.3)); return g; }
function ataud() { const s = new THREE.Shape(), P = [[-.24, -1], [.24, -1], [.46, .42], [.26, .95], [-.26, .95], [-.46, .42]]; P.forEach((p, i) => s[i ? "lineTo" : "moveTo"](...p)); s.closePath(); const ex = (d, e, c) => new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: e, bevelThickness: .04, bevelSegments: 2 }), goma(c)); const g = grupo(ex(.34, .02, 0x7a4526), en(ex(.05, .06, 0x935731), 0, 0, .38)), d = goma(0xffd23f); g.add(en(caja(.1, .62, .06, d, .02), 0, .2, .5), en(caja(.36, .1, .06, d, .02), 0, .32, .5)); return g; }
function cinta() { const g = grupo(en(toro(.5, .2, goma(0xb9c2cf, { roughness: .3 })), 0, 0, 0)); g.children[0].scale.z = 1.5; g.add(en(toro(.3, .05, goma(0xd9a566)), 0, 0, .1), en(caja(.9, .06, .56, goma(0xcfd6e0, { roughness: .3 }), .02), .5, -.68, 0, 0, 0, -.12)); return g; }
function busto(c, cara) { c.cara(cara, true); c.ya && c.ya(); return c.raiz; }

/* Qué se dibuja y desde dónde: [hacer, giro x, y, z, recorte opcional]. */
const COSAS = {
  charchazo: [mano, 0, -.25, .12], merluza: [O.pez, .25, -1.15, 0], chancla: [() => O.chancla(), .95, -.5, 0], plumero: [O.plumero, .1, 0, -.6],
  silla: [E => grupo(E.hazSilla()), .3, -.6, .28], torta: [O.torta, .35, 0, 0], piano: [O.piano, .35, -.5, 0], micro: [O.micro, .22, -.75, 0], temblor: [casita, .15, -.3, .12],
  guater: [() => { const g = O.guater(); g.remove(g.cadena); return g; }, .4, -.5, 0], tia: [() => { const c = O.tia(); return busto(c, "amor"); }, .05, -.2, 0, [0, 2.02, .92]], porotos: [() => { const g = O.olla(); g.add(en(O.cuchara(), .2, .45, 0, .2, 0, -.4)); return g; }, .55, -.3, 0],
  completo: [() => O.completo(), .55, -1.0, 0], cinta: [cinta, .1, -.45, 0], volador: [O.volador, 0, 0, -.55], llanto: [gota, 0, 0, 0], peo: [nube, 0, 0, 0], muerto: [ataud, -.1, -.45, -.25], megafono: [O.megafono, .1, -.9, 0]
};
export const ICONOS = {};
const caja3 = new THREE.Box3();

export async function hazIconos(E, listo) {
  let ren; const N = 224;
  try { ren = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); } catch (_) { return; }
  ren.setSize(N, N, false); ren.setClearColor(0, 0);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60), sol = new THREE.DirectionalLight(0xfff1d6, 2.6), azul = new THREE.DirectionalLight(0x9fb8ff, .9);
  sol.position.set(-3, 5, 6); azul.position.set(5, 1, -2); sc.add(sol, azul, new THREE.HemisphereLight(0xffffff, 0x8a6a80, 1.7));
  const plano = document.createElement("canvas"), g = plano.getContext("2d"); plano.width = plano.height = N;
  const tinte = document.createElement("canvas"), h = tinte.getContext("2d"); tinte.width = tinte.height = N;
  const foto = document.createElement("canvas"), f = foto.getContext("2d"); foto.width = foto.height = N;
  for (const k in COSAS) {
    await new Promise(r => setTimeout(r, 12));
    try {
      const [haz, x, y, z, corte] = COSAS[k], o = haz(k === "silla" ? E : undefined), eje = grupo(o); eje.rotation.set(x, y, z); sc.add(eje); eje.updateMatrixWorld(true);
      const c = V(), t = V(); let r;
      if (corte) { c.set(corte[0], corte[1], 0); r = corte[2]; } else { caja3.setFromObject(eje); caja3.getCenter(c); caja3.getSize(t); r = Math.max(t.x, t.y) / 2; }
      cam.position.set(c.x, c.y, c.z + r * 1.24 / Math.tan(12 * Math.PI / 180) + (corte ? .3 : t.z / 2)); cam.lookAt(c); ren.render(sc, cam);
      f.clearRect(0, 0, N, N); f.save(); if (corte) { f.beginPath(); f.arc(N / 2, N / 2, N * .44, 0, 7); f.clip(); } f.drawImage(ren.domElement, 0, 0); f.restore();
      /* El borde de calcomanía: la silueta corrida en redondo. */
      const borde = (color, ancho) => { h.globalCompositeOperation = "source-over"; h.clearRect(0, 0, N, N); h.drawImage(foto, 0, 0); h.globalCompositeOperation = "source-in"; h.fillStyle = color; h.fillRect(0, 0, N, N); for (let i = 0; i < 24; i++) g.drawImage(tinte, Math.cos(i * .2618) * ancho, Math.sin(i * .2618) * ancho); };
      g.clearRect(0, 0, N, N); borde("#1d1428", 11); borde("#fffaf0", 7); g.drawImage(foto, 0, 0);
      ICONOS[k] = plano.toDataURL("image/png"); sc.remove(eje);
    } catch (e) { console.warn("icono", k, e); }
  }
  const m = document.createElement("canvas"); m.width = m.height = 52; if (ICONOS.charchazo) { const i = new Image(); i.src = ICONOS.charchazo; await i.decode().catch(() => {}); m.getContext("2d").drawImage(i, 0, 0, 52, 52); ICONOS.cursor = m.toDataURL("image/png"); }
  ren.dispose(); ren.forceContextLoss(); listo();
}
