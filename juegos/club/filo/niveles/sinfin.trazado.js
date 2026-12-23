/* FILO — «Sin fin»: no trae cajas propias, las arma motor-infinito.js con los
   tramos. `largo` es lo que mide el camino de cada tramo (puede ir de costado). */
'use strict';
const { TRAMOS } = require('./tramos.js'), { blancos, partes, modulos } = require('./cierres.js');
const largo = t => { let l = 0, a = [0, 0, 0]; for (const r of t.ruta) { const x = r[0] - a[0], z = r[2] - a[2]; l += Math.sqrt(x * x + z * z); a = r; } return Math.max(t.L, l); };
module.exports = {
  id: 'sinfin', nombre: 'Sin fin', infinito: true,
  inicio: { x: 0, y: 0, z: -1.6, giro: 0 }, fondo: -10,
  tramos: TRAMOS.map(t => ({ ...t, largo: largo(t) })),
  blancos, partes, modulos,
  cajas: [], malos: [], puntos: [], guia: [], ruta: [],
};
