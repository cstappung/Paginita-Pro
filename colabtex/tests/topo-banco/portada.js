/* Los dibujos fijos de El Topo, pintados con el fondo y los champis del juego:
   la portada del salón (tres en la huerta y, detrás, el que no es amigo) y las
   piezas de la escena del banner de Novedades (el fondo y cada personaje aparte,
   para que floten). Se regeneran con `node tests/topo-banco/portada.mjs` (desde colabtex/). */
import { crearElenco, topoReal } from "../../src/juegos/topo-personajes.js";
const E = crearElenco({ dpr: 1 }), VACIA = { tipo: "tecnico", yo: 0, otros: [] };       // en el ms 490 todavía no llega nadie
const nuevo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const sombra = g => { g.fillStyle = "rgba(30,8,44,0.4)"; g.beginPath(); g.ellipse(0, 0.6, 15, 4.4, 0, 0, Math.PI * 2); g.fill(); };
const champi = (g, m, t) => E.vivo(g, { x: 0, y: 0, dir: "s", desde: 0, ...m }, t, "p" + m.color);
window.salida = {};
{ // La portada: 132×86 css, a 3×.
  const S = 3, [c, g] = nuevo(132 * S, 86 * S);
  E.escena(g, c.width, c.height, 490, VACIA);
  const pon = (x, y, z, f) => { g.save(); g.scale(S, S); g.translate(x, y); g.scale(z, z); sombra(g); f(); g.restore(); };
  pon(105, 77, 0.95, () => topoReal(g, 3, -0.5));
  pon(25, 79, 0.86, () => champi(g, { anim: "saluda", color: 1 }, 620));
  pon(64, 83, 0.96, () => champi(g, { anim: "gana", color: 0 }, 210));
  window.salida["portada.webp"] = c.toDataURL("image/webp", 0.92);
}
{ // El fondo del banner: 1200×420 a 1,5×, con el centro de la escena en x = 890 (ver novedades-arte.js).
  const S = 1.5, [a, ga] = nuevo(1780 * S, 420 * S), [c, g] = nuevo(1200 * S, 420 * S);
  E.escena(ga, a.width, a.height, 490, VACIA); g.drawImage(a, 0, 0);
  window.salida["novedad-fondo.webp"] = c.toDataURL("image/webp", 0.86);
}
for (const [n, m, t] of [["rojo", { anim: "gana", color: 0 }, 210], ["azul", { anim: "saluda", color: 1 }, 620], ["rosa", { anim: "baila", color: 7 }, 700], ["topo"]]) {
  const [c, g] = nuevo(330, 420); g.translate(165, 390); g.scale(4, 4);
  if (m) champi(g, m, t); else topoReal(g, 3, -0.5);
  window.salida[`novedad-${n}.webp`] = c.toDataURL("image/webp", 0.9);
}
