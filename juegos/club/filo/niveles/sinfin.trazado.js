/* FILO — «Sin fin»: no trae cajas propias, las arma motor-infinito.js con los
   tramos de cada zona (zonas/indice.js). `tramos` son los de la primera. */
'use strict';
const { blancos, partes, modulos } = require('./cierres.js'), ZONAS = require('../zonas/indice.js');
module.exports = {
  id: 'sinfin', nombre: 'Sin fin', infinito: true,
  inicio: { x: 0, y: 0, z: -1.6, giro: 0 }, fondo: -10,
  zonas: ZONAS, tramos: ZONAS[0].tramos,
  blancos, partes, modulos,
  cajas: [], solidos: [], malos: [], puntos: [], guia: [], ruta: [],
};
