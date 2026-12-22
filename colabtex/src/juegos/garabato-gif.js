/* Dibuja Pro — un GIF animado, a mano.
 *
 * Los dibujos tienen pocos colores y fondos lisos, que es justo lo que el
 * GIF hace bien, y se puede mandar por cualquier chat. Son tres piezas: la
 * paleta (los 255 colores más usados de los cuadros, cuantizados a 5 bits
 * por canal), el LZW de cada cuadro y las cabeceras. Desde el segundo
 * cuadro solo se guarda el rectángulo que cambió, y dentro de él lo que
 * sigue igual va transparente: un dibujo haciéndose pesa muy poco.
 *
 * Sin DOM y sin imports: recibe píxeles RGBA y devuelve bytes, así que el
 * test lo comprueba en Node.
 */

function lzw(idx, bits) {
  const out = [], limpia = 1 << bits, fin = limpia + 1;
  let ancho = bits + 1, sig = fin + 1, tabla = new Map(), ac = 0, n = 0;
  const pon = c => { ac |= c << n; n += ancho; while (n >= 8) { out.push(ac & 255); ac >>>= 8; n -= 8; } };
  pon(limpia);
  let pre = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const c = idx[i], k = pre * 256 + c, v = tabla.get(k);
    if (v !== undefined) { pre = v; continue; }
    pon(pre);
    if (sig < 4096) {
      if (sig === 1 << ancho && ancho < 12) ancho++;
      tabla.set(k, sig++);
    } else { pon(limpia); tabla = new Map(); sig = fin + 1; ancho = bits + 1; }
    pre = c;
  }
  pon(pre);
  if (sig === 1 << ancho && ancho < 12) ancho++;
  pon(fin);
  if (n) out.push(ac & 255);
  return out;
}

/* `ancho` × `alto`; se le van dando cuadros con `cuadro(rgba, ms)` y al
   final `bytes()` devuelve el archivo. */
export function crearGif(ancho, alto) {
  const cuadros = [], usos = new Map();
  let previo = null;
  const clave = (d, q) => ((d[q] >> 3) << 10) | ((d[q + 1] >> 3) << 5) | (d[q + 2] >> 3);
  return {
    cuadro(rgba, ms) {
      const pix = new Uint16Array(ancho * alto);
      let x0 = ancho, y0 = alto, x1 = -1, y1 = -1;
      for (let i = 0; i < pix.length; i++) {
        const k = clave(rgba, i * 4);
        pix[i] = k;
        if (!previo || previo[i] !== k) {
          usos.set(k, (usos.get(k) || 0) + 1);
          const x = i % ancho, y = (i - x) / ancho;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
      if (x1 < 0) { cuadros[cuadros.length - 1].ms += ms; return; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, trozo = new Int32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y + y0) * ancho + x + x0;
        trozo[y * w + x] = previo && previo[i] === pix[i] ? -1 : pix[i];
      }
      cuadros.push({ x: x0, y: y0, w, h, trozo, ms });
      previo = pix;
    },
    bytes() {
      const orden = [...usos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 255).map(e => e[0]);
      const col = orden.map(k => [(k >> 10) & 31, (k >> 5) & 31, k & 31]), mapa = new Map(orden.map((k, i) => [k, i]));
      const indice = k => {
        let i = mapa.get(k);
        if (i !== undefined) return i;
        const r = (k >> 10) & 31, v = (k >> 5) & 31, a = k & 31;
        let mejor = 1e9; i = 0;
        for (let j = 0; j < col.length; j++) { const d = (col[j][0] - r) ** 2 * 2 + (col[j][1] - v) ** 2 * 3 + (col[j][2] - a) ** 2; if (d < mejor) { mejor = d; i = j; } }
        mapa.set(k, i);
        return i;
      };
      const partes = [], pon = b => partes.push(Uint8Array.from(b)), p16 = n => [n & 255, (n >> 8) & 255];
      pon([..."GIF89a"].map(c => c.charCodeAt(0)));
      pon([...p16(ancho), ...p16(alto), 0xf7, 0, 0]);
      const pal = new Uint8Array(768);
      col.forEach((c, i) => c.forEach((v, j) => { pal[i * 3 + j] = Math.round(v * 255 / 31); }));
      partes.push(pal);
      pon([0x21, 0xff, 11, ...[..."NETSCAPE2.0"].map(c => c.charCodeAt(0)), 3, 1, 0, 0, 0]);   // en bucle
      for (const c of cuadros) {
        pon([0x21, 0xf9, 4, 0x05, ...p16(Math.max(2, Math.round(c.ms / 10))), 255, 0]);
        pon([0x2c, ...p16(c.x), ...p16(c.y), ...p16(c.w), ...p16(c.h), 0, 8]);
        const idx = new Uint8Array(c.trozo.length);
        for (let i = 0; i < idx.length; i++) idx[i] = c.trozo[i] < 0 ? 255 : indice(c.trozo[i]);
        const datos = Uint8Array.from(lzw(idx, 8)), con = new Uint8Array(datos.length + Math.ceil(datos.length / 255) + 1);
        let o = 0;
        for (let i = 0; i < datos.length; i += 255) { const n = Math.min(255, datos.length - i); con[o++] = n; con.set(datos.subarray(i, i + n), o); o += n; }
        con[o++] = 0;
        partes.push(con.subarray(0, o));
      }
      pon([0x3b]);
      const total = partes.reduce((s, b) => s + b.length, 0), out = new Uint8Array(total);
      let o = 0;
      for (const b of partes) { out.set(b, o); o += b.length; }
      return out;
    }
  };
}
