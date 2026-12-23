/* Los niveles del juego, en orden. Un nivel nuevo: su <id>.trazado.js y una
   línea aquí. Lo leen la pantalla, los tests y el verificador. */
'use strict';
module.exports = [
  require('./techos1.trazado.js'),
  require('./techos2.trazado.js'),
  require('./techos4.trazado.js'),      // «A quemarropa»: el tercero. Los tres primeros enseñan un arma cada uno
  require('./techos3.trazado.js'),
  require('./sinfin.trazado.js'),
  require('./prueba.trazado.js'),
];
