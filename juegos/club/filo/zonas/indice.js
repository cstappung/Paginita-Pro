/* Las zonas de «Sin fin», en orden: una cada 5.000 m. Contrato en ZONAS.md.
   Una línea `null` es una zona que todavía no está: la anterior sigue de largo
   hasta la próxima que sí. La última no termina nunca. */
'use strict';
const { zona } = require('./escribe.js')();
const ciudad = zona({ id: 'sinfin', nombre: 'Los Techos', desde: 0 }, require('../niveles/tramos.js').TRAMOS);
module.exports = [
  ciudad,
  null,                                 //  5.000 m  require('./canales.zona.js')
  null,                                 // 10.000 m  require('./fundicion.zona.js')
  null,                                 // 15.000 m  require('./apagon.zona.js')
  null,                                 // 20.000 m  require('./corona.zona.js')
].map((z, i) => z && { ...z, desde: i * 5000 });
