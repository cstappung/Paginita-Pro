/* FILO «Sin fin», 15.000 a 20.000 m: La Penumbra (contrato: ZONAS.md; notas:
   PENUMBRA.md). Los tramos están en apagon.tramos.js y las reglas en
   apagon.motor.js. El id es `apagon`; en pantalla nunca se llama así, porque
   «el Apagón» ya es lo que persigue por detrás. */
'use strict';
const { zona, lista } = require('./apagon.tramos.js');
module.exports = zona({
  id: 'apagon', nombre: 'La Penumbra', lema: 'Un barrio sin luz. Alumbrar también es un arma.', color: [.98, .68, .30],
  entrada: 0, alto: 11,
  cuerpos: [['sombra', 13], ['buho', 5], ['farsante', 5]],
  letras: { s: 'sombra', b: 'buho', f: 'farsante' }, salen: { s: 0, b: 1, f: 3 },
  pistas: b => [
    `<b>Sombras</b>: a oscuras son humo y el filo las atraviesa. Tu <b>impulso</b> (${b.impulso}) alumbra: las encandila y ahí se cortan.`,
    '<b>Búhos</b>: solo ven lo que está alumbrado. Por lo oscuro se les pasa por el lado.',
    '<b>Farsantes</b>: con luz son tres. El de verdad es el único que hace sombra en el piso.',
    'La caja amarilla enciende toda la cuadra. Golpéala.',
  ],
  causas: { sombra: 'Te alcanzó una sombra', buho: 'Te golpeó el búho', farsante: 'Te cortó el farsante', bala: 'Te vieron en la luz' },
  consejos: {
    sombra: b => `A oscuras el filo la atraviesa: acércate con ${b.impulso} y corta cuando esté dorada`,
    buho: 'De frente se cubre: entra por lo oscuro o deslízate',
    farsante: 'Con luz son tres: corta al que hace sombra en el piso',
    bala: 'El búho dispara a lo que ve: sal de la luz o devuélvele la bala',
  },
  audio: {
    lluvia: 0, archivo: 'penumbra', efectos: require('../audio/penumbra.json'),
    // el búho dispara con el aviso de siempre (el del Vigía): ya se sabe qué significa
    suena: { 'avisa.sombra': 'avisaSombra', 'avisa.vigia': 'avisaVigia', 'avisa.buho': 'avisaBuho', 'avisa.farsante': 'avisaFarsante', 'salta.sombra': ['saltaSombra', 1, 1.5] },
  },
  reglas: require('./apagon.motor.js'),
}, lista);
