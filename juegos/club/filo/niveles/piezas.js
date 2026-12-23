// FILO — piezas para escribir un trazado con medidas que se lean. Cada nivel
// pide las suyas con `const p = require('./piezas.js')()` y entrega p.arma({…}).
// Se avanza hacia −z, y hacia arriba, metros. El resultado son solo números.
'use strict';
module.exports = function () {
  const cajas = [], malos = [], puntos = [], ruta = [], guia = [], blancos = [], partes = [];
  const p = { DER: 3072, IZQ: 1024, ATRAS: 2048 };   // giros: a +x, a −x, a +z
  const caja = p.caja = (x0, y0, z0, x1, y1, z1, m) => cajas.push([
    Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), m]);
  p.techo = (x0, z0, x1, z1, y, papel) => caja(x0, y - 1.1, z0, x1, y, z1, { papel: papel || 'piso' });
  p.lado = (x0, z0, x1, z1, y0, y1) => caja(x0, y0, z0, x1, y1, z1, { papel: 'fachada' });
  p.muro = (x0, z0, x1, z1, y0, y1, papel) => caja(x0, y0, z0, x1, y1, z1, { muro: true, papel: papel || 'pantalla' });
  p.cosa = (x, y, z, ancho, alto, fondo, papel) => caja(x - ancho / 2, y, z - fondo / 2, x + ancho / 2, y + alto, z + fondo / 2, { papel });
  // viga a la altura del pecho, de lado a lado: se pasa deslizándose
  p.viga = (x0, x1, y, z) => {
    caja(x0, y + 1.15, z - 0.5, x1, y + 2.6, z + 0.5, { papel: 'ducto' });
    p.cosa(x0 + 0.3, y, z, 0.6, 1.15, 0.6, 'columna'); p.cosa(x1 - 0.3, y, z, 0.6, 1.15, 0.6, 'columna');
  };
  p.ventilador = (x, y, z, sube) => caja(x - 1.6, y, z - 1.6, x + 1.6, y + 0.25, z + 1.6, { papel: 'ventilador', sube });
  // alcance: a cuántos metros empieza a apuntar (sin él, el del motor)
  // duelo: cuántas veces choca espadas un ronin antes de quedar abierto (1)
  p.malo = (tipo, x, y, z, giro, alcance, duelo) => { const m = { tipo, x, y, z, giro: giro === undefined ? 2048 : giro }; if (alcance) m.alcance = alcance; if (duelo) m.duelo = duelo; malos.push(m); };
  // Solo con pistola: no está hasta que llegas a `a` metros; ahí salta del techo
  // del lado `X` (a la altura Y) y cae en (x, y, z). `eje`: 'z' si el nivel va en x.
  p.embosca = (tipo, x, y, z, giro, a, X, Y, eje) => { p.malo(tipo, x, y, z, giro); malos[malos.length - 1].salta = { a, de: eje === 'z' ? [x + 1.5, Y, X] : [X, Y, z - 1.5] }; };
  // Un punto vale al PISAR cualquier parte de su zona (la azotea entera).
  p.punto = (x, y, z, giro, fondo, x0, z0, x1, z1) => puntos.push({
    x, y, z, r: 8, giro, fondo, zona: { x0, y0: y - 0.5, z0: Math.min(z0, z1), x1, y1: y + 4, z1: Math.max(z0, z1) } });
  /* El último punto puesto llega con el poder cargado: ahí hay una lección que lo usa. */
  p.carga = () => { puntos[puntos.length - 1].carga = true; };
  // Solo con pistola (motor-disparo.js). blanco() devuelve su número; parte()
  // corre una caja `va` metros en T segundos cuando cayeron los blancos `con`.
  p.blanco = (tipo, x, y, z, r) => blancos.push({ tipo, x, y, z, r: r || 0.4 }) - 1;
  p.parte = (tipo, con, x0, y0, z0, x1, y1, z1, va, T, m) => partes.push({ tipo, con: [].concat(con), va, T,
    caja: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), { papel: tipo, ...m }] });
  p.va = (x, y, z, haz) => ruta.push(haz ? [x, y, z, haz] : [x, y, z]);
  /* `leccion`: el título de la tarjeta de los niveles que enseñan (pantalla: `leccion.js`). */
  p.pista = (x, z, r, haz, leccion) => guia.push({ x, z, r, haz, ...(leccion && { leccion }) });
  p.arma = datos => ({ ...datos, cajas, malos, puntos, guia, ruta, ...(blancos.length && { blancos, partes }) });
  return p;
};
