/* FILO — lo que se abre a tiros en «Sin fin». Mientras se lleva la pistola,
   cada tramo trae un portón que cierra el paso y, al salir, un cruce demasiado
   ancho: hay que soltar una pantalla para correr por ella o un contenedor para
   pisarlo. Los pone motor-infinito.js y los dibuja tiros.js.
   - Cada modelo se escribe en su propio lugar: el jugador llega desde +z, el
     piso es y = 0 y el portón (o el borde de la azotea) está en z = 0.
   - Son piezas de metal sin luz horneada: se mudan a cualquier tramo.
   - Hay un grupo fijo de copias (RANURAS), como con los rivales: la pantalla
     arma cada una una sola vez.
   - `paso`: por dónde se cruza, para el robot. */
'use strict';
const crea = require('./piezas.js');
const ANCHO = 8.4, ALTO = 9.4, HOJA = 3.1;

/* Portón: un muro de lado a lado con una cortina. Los extremos se meten en las
   fachadas. `aviso` = [x, y]: dónde lleva un letrero encendido. */
const porton = (a0, a1, cerraduras, aviso) => {
  const p = crea(), con = cerraduras.map(([x, y]) => p.blanco('cerradura', x, y, 0.15, 0.4));
  const m = { papel: 'marco' };
  p.caja(-ANCHO, -0.4, 0, a0, ALTO, -0.9, m); p.caja(a1, -0.4, 0, ANCHO, ALTO, -0.9, m); p.caja(a0, HOJA, 0, a1, ALTO, -0.9, m);
  p.parte('cortina', con, a0, 0, -0.3, a1, HOJA, -0.6, [0, HOJA - 0.08, 0], 0.38, { marco: { ancho: ANCHO, alto: ALTO, aviso } });
  const x = (a0 + a1) / 2; p.va(x, 0, 2); p.va(x, 0, -1.5);
  return { ...p.arma({}), cierra: true };
};
/* Cruce: la azotea que sigue queda a `hueco` metros. */
const pantalla = s => {
  const p = crea(), g = p.blanco('gancho', s * 4.4, 7.6, -0.8, 0.5);
  p.parte('letrero', g, s * 6.6, 11, -1.5, s * 3.4, 24, -22, [0, -15, 0], 0.6, { muro: true, papel: 'pantalla', mira: -s });
  p.va(s * 1.8, 0, 0.8, 'salta'); p.va(s * 2.9, 1, -6); p.va(s * 2.9, 1, -18.5, 'salta');
  return { ...p.arma({}), hueco: 24 };
};
const contenedor = () => {
  const p = crea(), g = p.blanco('gancho', 0.8, 7.6, -3.2, 0.5);
  p.parte('carga', g, -1.1, 9.2, -4, 2.7, 11.8, -16, [0, -11.7, 0], 0.45, { pilar: 1.2 });
  p.caja(-0.5, -40, -4.4, 2.1, -13, -15.6, { papel: 'pilar' });   // solo de ahí para abajo: más arriba se podría pisar y saltarse el contenedor
  p.va(1, 0, 0.8, 'salta'); p.va(0.9, 0.1, -6); p.va(0.9, 0.1, -14.9, 'salta');
  return { ...p.arma({}), hueco: 22.5 };
};
const bidon = () => { const p = crea(); p.blanco('bidon', 0, 0.55, 0, 0.5); return { ...p.arma({}) }; };

const MODELOS = {
  A: porton(-1.9, 1.9, [[2.9, 2.1]], [-3.9, 4.75]),
  B: porton(-4.3, -1, [[1.5, 2.4]], [2.3, 4.75]),
  C: porton(1, 4.3, [[-1.5, 2.4]], [-2.3, 4.75]),
  D: porton(-1.9, 1.9, [[-3.3, 3.5], [3.3, 3.5], [0, 5.1]]),
  I: pantalla(-1), J: pantalla(1), K: contenedor(), O: bidon(),
};
const RANURAS = [['A', 3], ['B', 2], ['C', 2], ['D', 2], ['I', 2], ['J', 2], ['K', 2], ['O', 4]];

/* Todas las copias en fila: cada una sabe cuáles blancos y partes son suyos. */
const blancos = [], partes = [], modulos = [];
for (const [k, n] of RANURAS) for (let i = 0; i < n; i++) {
  const m = MODELOS[k], b = blancos.length;
  modulos.push({ k, blancos: m.blancos.map((q, j) => b + j), partes: m.partes.map((q, j) => partes.length + j), cajas: m.cajas, ruta: m.ruta, hueco: m.hueco || 0 });
  blancos.push(...m.blancos); partes.push(...m.partes.map(q => ({ ...q, ...q.caja[6], con: q.con.map(j => b + j) })));
}
module.exports = { MODELOS, blancos, partes, modulos };
