// Quitar la transparencia residual del color sólido sin dentar la silueta.
export function opacar(pix) {
  for (let a = 3; a < pix.length; a += 4) {
    const alfa = pix[a];
    if (alfa > 128) pix[a] = Math.min(255, 128 + 2 * (alfa - 128));
  }
}

// Cada articulación influye en los vértices cercanos de una misma piel.
// Una celda mide cuatro unidades del bestiario. El margen admite alas y pies
// fuera del cuadro de reposo. Sólo se calcula al crear una pose del atlas.
const paso = 4,
  margen = 8,
  ancho = 64 + 2 * margen,
  n = ancho / paso + 1;
const limite = (x, max) => Math.max(0, Math.min(x, max));

function influencia(puntos) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.beginPath();
  for (let k = 0; k < puntos.length; k += 2) g.lineTo(puntos[k], puntos[k + 1]);
  g.fill();
  const pix = g.getImageData(0, 0, 64, 64).data;
  const pesos = new Float32Array(n * n);
  // Promedio en torno al vértice. Extender los bordes de la máscara evita
  // que una garra se quede anclada en el límite de la lámina original.
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let suma = 0;
      for (let y = -8; y < 8; y += 2) {
        const fila = limite(j * paso - margen + y, 63) * 64;
        for (let x = -8; x < 8; x += 2) suma += pix[4 * (fila + limite(i * paso - margen + x, 63)) + 3];
      }
      pesos[j * n + i] = suma / (64 * 255);
    }
  return pesos;
}

export function esqueleto(base, unidad = 1) {
  const lado = base.width,
    escala = lado / 64;
  const pix = base.getContext('2d').getImageData(0, 0, lado, lado);
  if (unidad === 1) opacar(pix.data);
  const fuente = new Uint32Array(pix.data.buffer);
  const partes = {},
    u = new Float32Array(n * n),
    v = new Float32Array(n * n);
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(ancho * escala);
  const g = c.getContext('2d');
  const imagen = g.createImageData(c.width, c.height);
  const salida = new Uint32Array(imagen.data.buffer);
  let ultima;
  return {
    cortar(nombre, x, y, puntos) {
      partes[nombre] = { x: x / unidad, y: y / unidad, pesos: influencia(puntos.map((v) => v / unidad)) };
    },
    pintar(nombre, angulo, dx = 0, dy = 0, sx = 1, sy = 1) {
      if (!partes[nombre]) return;
      dx /= unidad;
      dy /= unidad;
      const { x, y, pesos } = partes[nombre];
      for (let k = 0; k < pesos.length; k++) {
        const peso = pesos[k];
        if (!peso) continue;
        const a = angulo * peso,
          cos = Math.cos(a),
          sin = Math.sin(a);
        const px = (k % n) * paso - margen - x,
          py = Math.floor(k / n) * paso - margen - y;
        const tx = px - dx * peso,
          ty = py - dy * peso;
        u[k] += (tx * cos + ty * sin) / (1 + (sx - 1) * peso) - px;
        v[k] += (ty * cos - tx * sin) / (1 + (sy - 1) * peso) - py;
      }
    },
    dibujar(ctx, pose) {
      // El héroe repite la misma pose durante varios refrescos de pantalla.
      if (pose !== undefined && pose === ultima) {
        u.fill(0);
        v.fill(0);
        ctx.drawImage(c, -margen * unidad, -margen * unidad, ancho * unidad, ancho * unidad);
        return;
      }
      ultima = pose;
      // Muestreo inverso. Cada píxel de destino tiene una sola coordenada
      // de origen incluso cuando dos extremidades giran en sentidos opuestos.
      const tam = c.width,
        celda = tam / (n - 1);
      for (let y = 0; y < tam; y++) {
        const fila = (y + 0.5) / celda,
          j = Math.floor(fila),
          f = fila - j;
        for (let i = 0; i < n - 1; i++) {
          const k = j * n + i;
          const x0 = u[k] * (1 - f) + u[k + n] * f,
            y0 = v[k] * (1 - f) + v[k + n] * f;
          const du = ((u[k + 1] * (1 - f) + u[k + n + 1] * f - x0 + paso) * escala) / celda;
          const dv = ((v[k + 1] * (1 - f) + v[k + n + 1] * f - y0) * escala) / celda;
          const inicio = Math.round(i * celda),
            fin = Math.round((i + 1) * celda);
          const d = inicio + 0.5 - i * celda;
          let s = (i * paso - margen + x0) * escala + du * d;
          let t = (fila * paso - margen + y0) * escala + dv * d;
          for (let x = inicio; x < fin; x++, s += du, t += dv)
            salida[y * tam + x] =
              s < 0 || t < 0 || s >= lado || t >= lado ? 0 : fuente[Math.floor(t) * lado + Math.floor(s)];
        }
      }
      g.putImageData(imagen, 0, 0);
      ctx.drawImage(c, -margen * unidad, -margen * unidad, ancho * unidad, ancho * unidad);
      u.fill(0);
      v.fill(0);
    },
  };
}
