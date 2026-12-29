/* FILO — con qué se escriben los tramos de una zona de «Sin fin». Las reglas de
   un tramo están en niveles/tramos.js; las de una zona, en ZONAS.md.

     const { tramo, costados, lista, zona } = require('./escribe.js')();
     tramo('id', 'Nombre', L, [x, y] de salida, desde, p => { … });
     module.exports = zona({ id, nombre, … , reglas });

   Dentro del tramo, además de piezas.js:
     p.sitio(x, y, z, letras, {solo, giro, …})   dónde puede haber un rival
     p.cierre(x, y, z, modelos) y p.barril(x, y, z)   solo para la pistola
     p.dato(clave, {x, y, z, …})   cosas propias de la zona: quedan en
        `tramo.datos[clave]`, sin correr; las corre la zona en su `pone(e, p, t)`. */
'use strict';
const crea = require('../niveles/piezas.js');
module.exports = function () {
  const lista = [];
  /* fondo: hasta dónde se cae antes de morir. desde: con cuántos tramos ya
     terminados (de esa zona) puede salir. */
  const tramo = (id, nombre, L, sale, desde, haz) => {
    const p = crea(), sitios = [], cierres = [], datos = {}; let barril, hondo;
    p.sitio = (x, y, z, t, mas) => sitios.push({ x, y, z, t, ...mas });
    p.cierre = (x, y, z, k) => cierres.push({ x, y, z, k });
    p.barril = (x, y, z) => { barril = { x, y, z }; };
    p.dato = (k, v) => { (datos[k] || (datos[k] = [])).push(v); };
    p.fondo = y => { hondo = y; };
    haz(p); const T = p.arma({});
    let y0 = 0; for (const c of T.cajas) if (c[6].papel === 'piso' && c[4] < y0) y0 = c[4];
    lista.push({ id, nombre, L, sale, desde, cajas: T.cajas, ruta: T.ruta, sitios, cierres, barril, fondo: hondo === undefined ? y0 - 10 : hondo, ...(Object.keys(datos).length && { datos }) });
  };
  /* costados de una azotea de media anchura `a`: qué lados llevan fachada */
  const costados = (p, a, z0, z1, izq, der, y = 0) => {
    if (izq) p.lado(-a - 3.3, z0, -a - 0.1, z1, y - 9, y + izq);
    if (der) p.lado(a + 0.1, z0, a + 3.3, z1, y - 9, y + der);
  };
  /* La ficha completa: a cada tramo le suma lo que mide su camino (puede ir de
     costado) y los edificios que se ven alrededor (niveles/solidos.js). */
  const largo = t => { let l = 0, a = [0, 0, 0]; for (const r of t.ruta) { const x = r[0] - a[0], z = r[2] - a[2]; l += Math.sqrt(x * x + z * z); a = r; } return Math.max(t.L, l); };
  const zona = (d, L = lista) => { const S = require('../niveles/solidos.js')[d.id] || []; return { ...d, tramos: L.map((t, k) => ({ ...t, largo: largo(t), solidos: S[k] || [] })) }; };
  return { tramo, costados, lista, zona };
};
