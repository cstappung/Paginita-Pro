/* FILO, «Sin fin»: La Corona, desde los 10.000 m y sin final. Notas: CORONA.md.
   Tramos en corona.tramos.js, reglas en corona.motor.js, pantalla en
   colabtex/src/filo/zonas/corona.js. */
'use strict';
const { zona } = require('./escribe.js')(), { TRAMOS } = require('./corona.tramos.js');
const otra = b => `${b.salta} dos veces: caes hacia el techo`;
module.exports = zona({
  id: 'corona', nombre: 'La Corona', lema: 'Sobre las nubes, el techo también es piso', color: [1, .78, .36],
  entrada: 0, alto: 40, ciudad: false, cruces: false,
  pistas: b => [`<b>${b.salta}</b> y, en el aire, otra vez: caes hacia el techo`, 'A quien cuelga de cabeza no le entra nada: ve a pelear a su lado', 'A la campana de plomo solo la rompes cayéndole encima'],
  cuerpos: [['reflejo', 6], ['plomo', 3], ['satelite', 4], ['gemelo', 6]],
  letras: { R: 'reflejo', P: 'plomo', S: 'satelite', G: 'gemelo' }, salen: { R: 0, v: 0, S: 1, G: 2, P: 2, m: 3, e: 3, r: 5 },
  causas: {
    onda: ['Te barrió la onda', 'Corre pegada al piso: sáltala, crúzala con impulso o date vuelta'],
    cortina: ['Te cruzó una cortina de luz', 'Solo tapa una mitad: pásate a la otra cara'],
    estrella: ['Te alcanzó la estrella', 'Dobla mal: córtala, o date vuelta a último momento'],
  },
  audio: { archivo: '../zonas/corona', efectos: require('./corona.json'), lluvia: 0, calle: .15,
    suena: { 'avisa.plomo': 'avisaPlomo', 'avisa.satelite': 'avisaSatelite', 'avisa.gemelo': 'avisaGemelo', 'golpea.plomo': ['campana', 2, 1.5], 'golpea.gemelo': ['baston', 2, 1.5], 'dispara.satelite': ['estrella', 2, 1.6] } },
  consejos: { bala: b => 'Te disparan desde el techo. ' + otra(b), onda: b => `${b.salta} justo antes de que llegue la onda`, cortina: otra, estrella: 'Cuando la estrella esté cerca, córtala o date vuelta' },
  reglas: { ...require('./corona.motor.js'), robot: require('./corona.robot.js') },
}, TRAMOS);
