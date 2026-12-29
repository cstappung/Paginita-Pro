// Se recortan piezas con sus pivotes. El borde interior se prolonga bajo la
// articulación, para que al separar un pie o abrir un ala no se vea el fondo.
export function despiece(base, escala, solape = 0) {
  const partes = {};
  const g = base.getContext('2d');
  g.scale(escala, escala);
  return {
    cortar(nombre, x, y, puntos) {
      const path = new Path2D();
      path.moveTo(puntos[0], puntos[1]);
      for (let i = 2; i < puntos.length; i += 2) path.lineTo(puntos[i], puntos[i + 1]);
      path.closePath();
      const c = document.createElement('canvas');
      c.width = c.height = base.width;
      const ctx = c.getContext('2d');
      ctx.scale(escala, escala);
      if (solape && ['izq', 'der', 'capa', 'cola', 'cinta'].includes(nombre)) {
        ctx.fill(path);
        ctx.lineWidth = 2 * solape;
        ctx.lineJoin = 'round';
        ctx.stroke(path);
        ctx.globalCompositeOperation = 'source-in';
      } else ctx.clip(path);
      ctx.drawImage(base, 0, 0, base.width / escala, base.height / escala);
      partes[nombre] = { x, y, c };
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.fill(path);
      g.restore();
    },
    pintar(ctx, nombre, angulo = 0, dx = 0, dy = 0, ancho = 1, alto = 1) {
      const parte = partes[nombre];
      if (!parte && nombre !== 'cuerpo') return;
      const { x, y, c } = parte || { x: 0, y: 0, c: base };
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(angulo);
      ctx.scale(ancho, alto);
      ctx.drawImage(c, -x, -y, c.width / escala, c.height / escala);
      ctx.restore();
    },
  };
}
