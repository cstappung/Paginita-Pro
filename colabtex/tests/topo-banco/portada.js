/* La portada del salón (juegos/topo/portada.webp), pintada con el fondo y los
   champis del juego: tres amigos en la huerta y, detrás, el que no es amigo.
   Se regenera con `node tests/topo-banco/portada.mjs` (desde colabtex/). */
import { crearElenco, topoReal } from "../../src/juegos/topo-personajes.js";
const S = 3, W = 132, H = 86;
const c = document.createElement("canvas"); c.width = W * S; c.height = H * S; document.body.appendChild(c);
const g = c.getContext("2d"), E = crearElenco({ dpr: 1 });
E.escena(g, W * S, H * S, 490, { tipo: "tecnico", yo: 0, otros: [] });        // en el ms 490 todavía no llega nadie
const pon = (x, y, z, f) => { g.save(); g.scale(S, S); g.translate(x, y); g.fillStyle = "rgba(30,8,44,0.4)"; g.beginPath(); g.ellipse(0, 0.6, 15 * z, 4.4 * z, 0, 0, Math.PI * 2); g.fill(); g.scale(z, z); f(); g.restore(); };
const champi = (x, y, z, m, t) => pon(x, y, z, () => E.vivo(g, { x: 0, y: 0, dir: "s", desde: 0, ...m }, t, "p" + x));
pon(105, 77, 0.95, () => topoReal(g, 3, -0.5));
champi(25, 79, 0.86, { anim: "saluda", color: 1 }, 620);
champi(64, 83, 0.96, { anim: "gana", color: 0 }, 210);
window.png = c.toDataURL("image/webp", 0.92);
