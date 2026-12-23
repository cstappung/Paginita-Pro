/* PROVISORIO de Unión: lo reemplaza entero el hilo del nivel con pistola.
   Motor de FILO: el arma de los trazados con `arma: 'pistola'`. Puro, con las
   mismas prohibiciones que motor.js. `motor-combate.js` llama a `arma` en vez
   de a su espada; los rivales, las balas y el poder siguen siendo los de allá.

   inicia(est)            carrera nueva
   limpio(est)            al nacer y al revivir
   guarda(est)            punto de control
   arma(est, en, dt, u)   un paso; `en.tajo` es el gatillo. `u` trae lo común:
                          { C, corta, tapado, cuerpo, deFrente, enGuardia, suave } */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else raiz.FiloDisparo = f();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return { inicia() {}, limpio() {}, guarda() {}, arma() {} };
});
