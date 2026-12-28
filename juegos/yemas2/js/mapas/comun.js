// Lo que comparten los mapas de Yemas 2: tamaños de las cosas, bebidas, costos
// y cómo se levanta un muro con vanos. Puro: ni Three ni DOM.

export const BEBIDAS = {
  segundo: { nombre: 'Segundo Hervor', costo: 1500, solo: 500, color: 0x3f8cff, corto: 'Levanta más rápido; a solas, te levanta', sinLuz: true },
  dura: { nombre: 'Cáscara Dura', costo: 2500, color: 0xff3b30, corto: 'Aguantas mucho más', sinLuz: true },
  batida: { nombre: 'Mano Batida', costo: 3000, color: 0x35d46a, corto: 'Recargas en la mitad del tiempo' },
  doble: { nombre: 'Doble Yema', costo: 2000, color: 0xffb020, corto: 'Disparas más rápido y más fuerte' },
  patas: { nombre: 'Patas Ligeras', costo: 2000, color: 0xf2d36b, corto: 'Corres más y sin cansarte' },
  canasta: { nombre: 'Tres Canastas', costo: 4000, color: 0xb96bff, corto: 'Llevas una tercera arma' },
  // Las dos del balneario.
  gaviota: { nombre: 'Ojo de Gaviota', costo: 2500, color: 0x5fe0e6, corto: 'A la cabeza duele mucho más' },
  erizo: { nombre: 'Piel de Erizo', costo: 2500, color: 0xff5fa2, corto: 'Al que te muerde, le duele' },
};
export const COSTO_CAJA = 950, COSTO_PRENSA = 5000, COSTO_TRAMPA = 1000;

// ---- cosas: tamaño [ancho x, alto, fondo z] con giro 0 ----
export const TAM = {
  camion: [2.6, 3, 7.2], sacos: [2.2, 1.0, 1.1], tarima: [1.2, 1.0, 1.2], barril: [0.7, 1.0, 0.7],
  jaulas: [4, 2.2, 1.1], comedero: [5, 0.7, 0.8], escritorio: [1.8, 0.78, 0.9], mostrador: [5, 1.1, 0.9],
  banca: [2.2, 0.5, 0.6], archivador: [1.6, 1.4, 0.6], incubadora: [3.2, 2.3, 1.2], estante: [3, 2.2, 0.6],
  ganchos: [4.4, 0, 0.4], hielo: [1.6, 1.1, 1.2], generador: [4.4, 2.4, 2.2], caldera: [2.6, 3.6, 2.6],
  bombona: [0.9, 1.7, 0.9], mesalab: [3.4, 0.92, 1.2], tanque: [1.5, 2.8, 1.5], camilla: [0.9, 0.85, 2.1],
  tractor: [2, 2.3, 3.8], bloque: [2, 0.9, 0.7], cajon: [1.1, 1.1, 1.1], tablero: [2.4, 2.1, 0.5], tubo: [0.5, 0, 0.5],
  auto: [1.9, 1.45, 4.3], neumaticos: [0.9, 0.96, 0.9], carretilla: [0.8, 0.72, 1.8], bidones: [1.1, 0.6, 0.45], maceta: [0.55, 1.1, 0.55], bandejas: [1.2, 1.0, 0.6],
  sofa: [2.1, 0.85, 0.95], expendedora: [1.05, 1.95, 0.8], cinta: [5, 0.95, 0.9], congelador: [1.9, 0.94, 0.86], pileta: [1.6, 0.95, 0.66], casilleros: [2.12, 1.95, 0.46], pozo: [1.9, 2.6, 1.9],
  pilar: [0.8, 0, 0.8], vitrina: [2.2, 2.05, 0.8],
  // Los grandes de El Nidal (nidal/cosas.js)
  estatua: [2.3, 3.4, 2.3], surtidor: [0.8, 1.95, 0.6], torrejabas: [1.3, 1.85, 1.3], nidales: [3, 1.9, 0.55], tolva: [1.6, 3.6, 1.6], criadora: [2.25, 0.42, 2.25], relojpie: [0.62, 2.2, 0.44], sillon: [0.95, 0.9, 0.86], mesabaja: [1.1, 0.44, 0.6], gramola: [1, 1.5, 0.7], ovoscopio: [2.4, 1.1, 1],
  carro: [0.9, 1.8, 0.7], bomba: [1.5, 1.3, 1], pollohielo: [2.2, 2.4, 1.9], volante: [3, 2.6, 1.5], quirofano: [2.15, 1.2, 2.15], computador: [3, 2.1, 0.8], capsulas: [3.4, 2.3, 1.1], gallinero: [2.2, 2.1, 1.5], espantapajaros: [0.6, 2.2, 0.6],
  // Balneario
  bus: [2.6, 3.1, 10.4], kiosco: [3.2, 2.7, 2.4], fuente: [4.4, 0.62, 4.4], palmera: [0.56, 0, 0.56], puesto: [3.2, 1.02, 1.5], pescados: [1.2, 0.72, 0.8], piano: [1.6, 1.1, 1.7], mesita: [1.1, 0.76, 1.1], barra: [5.4, 1.12, 0.8], cama: [1.7, 0.62, 2.15],
  maquinita: [0.8, 1.9, 0.95], hockey: [1.5, 0.86, 2.6], carrito: [1.7, 2.2, 1], reposera: [0.76, 0.5, 1.9], bote: [1.9, 0.9, 4.6], torre: [2, 3.6, 2], roca: [2.2, 1.7, 2], rocon: [3.6, 3.2, 3.2], puestito: [3.4, 2.9, 2.2], autito: [1.4, 0.95, 2], espejo: [1.3, 2.4, 0.16], vagon: [1.4, 1.15, 2.3], barco: [4.8, 6, 13.4], ataud: [0.8, 0.62, 2.1], maletas: [1.3, 0.8, 0.7], cabina: [1.7, 1.5, 1.7], rollo: [1.1, 0.8, 1.1], tacho: [0.6, 0.95, 0.6], sombrilla: [0.3, 0, 0.3], camarin: [1.3, 2.2, 1.3],
};

export const SUBIBLE = 1.75; // lo más alto a lo que se puede subir
const tamanio = c => { const [w, h, d] = TAM[c.tipo]; return c.giro % 2 ? [d, c.alto || h, w] : [w, c.alto || h, d]; };
export const cajaDe = c => { const [w, h, d] = tamanio(c); return { x0: c.x - w / 2, x1: c.x + w / 2, y0: c.y || 0, y1: (c.y || 0) + h, z0: c.z - d / 2, z1: c.z + d / 2 }; };


// Por dónde entran: (x, z) es el vano; giro mira hacia ADENTRO.
//   b: a qué altura está el piso de adentro. hondo: cuánto más abajo parten los
//   que trepan desde el mar (0 = afuera hay suelo).
export const V = (zona, x, z, giro, lejos = 7, { b = 0, hondo = 0 } = {}) => {
  const nx = [0, 1, 0, -1][giro], nz = [1, 0, -1, 0][giro];
  return { zona, x, z, y: b + 0.9, b, hondo, nx, nz, giro, ix: x + nx * 1.15, iz: z + nz * 1.15, ox: x - nx * lejos, oz: z - nz * lejos };
};

// Levanta muros rectos con sus vanos. eje 'x': corre en x con z fijo. `m` es el
// material hacia el lado negativo y `n` hacia el positivo; `y0` el piso.
export function albanil(caja, { PUERTAS, VENTANAS, REJAS = [], HUECOS = [] }, E = 0.2) {
  return (eje, f, a, b, alto, m, n = m, { y0 = 0 } = {}) => {
    const vanos = [], X = eje === 'x', largo = o => (X ? o.x : o.z);
    const aqui = (o, base) => Math.abs((X ? o.z : o.x) - f) < 0.01 && o.giro % 2 === (X ? 0 : 1) && largo(o) > a && largo(o) < b && base >= y0 - 2 && base < alto;
    const vano = (o, w, mas) => vanos.push({ a: largo(o) - w / 2, b: largo(o) + w / 2, ...mas });
    for (const p of PUERTAS) if (aqui(p, p.y || 0)) vano(p, p.ancho, { y0: p.y || 0, y1: (p.y || 0) + p.alto, puerta: p.id });
    for (const v of VENTANAS) if (aqui(v, v.b)) vano(v, 1.9, { y0: v.b + 0.9, y1: v.b + 2.6, ventana: true });
    for (const v of REJAS) if (aqui(v, v.y || 0)) vano(v, v.ancho, { y0: v.y || 0, y1: v.alto || alto, reja: true });
    for (const v of HUECOS) if (aqui(v, v.y || 0)) vano(v, v.ancho, { y0: v.y || 0, y1: (v.y || 0) + v.alto });
    vanos.sort((p, q) => p.a - q.a);
    const pon = (u, v, p, q, mas) => {
      if (v - u < 0.01 || q - p < 0.01) return;
      const mat = { mat: m, matP: n, eje, ...mas };
      if (X) caja(u, p, f - E, v, q, f + E, mat); else caja(f - E, p, u, f + E, q, v, mat);
    };
    let u = a - E;
    for (const v of vanos) {
      pon(u, v.a, y0, alto); u = v.b;
      pon(v.a, v.b, v.y1, alto);
      pon(v.a, v.b, y0, v.y0);
      if (v.puerta) pon(v.a, v.b, v.y0, v.y1, { puerta: v.puerta, invisible: true });
      if (v.reja) pon(v.a, v.b, v.y0, v.y1, { soloJugador: true, muro: true, invisible: true });
      if (v.ventana) pon(v.a, v.b, v.y0, v.y1, { soloJugador: true, invisible: true });
    }
    pon(u, b + E, y0, alto);
  };
}
