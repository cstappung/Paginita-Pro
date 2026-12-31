import { esqueleto, opacar } from './esqueleto.mjs';

// Sólo se separan los objetos rígidos. La cabeza, la ropa y las extremidades
// comparten el esqueleto, incluso en la secuencia de derrota.
export function despiece(base, escala) {
  const partes = {};
  const g = base.getContext('2d');
  const imagen = g.getImageData(0, 0, base.width, base.height);
  opacar(imagen.data);
  g.putImageData(imagen, 0, 0);
  g.scale(escala, escala);
  return {
    cubrir(dibujar) {
      g.save();
      dibujar(g, base);
      g.restore();
    },
    articular() {
      return esqueleto(base, 4);
    },
    cortar(nombre, x, y, puntos) {
      const path = new Path2D();
      path.moveTo(puntos[0], puntos[1]);
      for (let i = 2; i < puntos.length; i += 2) path.lineTo(puntos[i], puntos[i + 1]);
      path.closePath();
      const c = document.createElement('canvas');
      c.width = c.height = base.width;
      const ctx = c.getContext('2d');
      ctx.scale(escala, escala);
      ctx.clip(path);
      ctx.drawImage(base, 0, 0, base.width / escala, base.height / escala);
      partes[nombre] = { x, y, c };
      g.save();
      g.globalCompositeOperation = 'destination-out';
      // La manga se mueve sobre el hombro. Conservar el apoyo en el torso
      // evita que la estocada se lleve también el cuello o parte del rostro.
      if (nombre === 'arma') {
        g.clip(path);
        g.beginPath();
        g.rect(0, 0, 256, 256);
        g.arc(x, y, 19, 0, Math.PI * 2);
        g.fill('evenodd');
      } else g.fill(path);
      g.restore();
    },
    pintar(ctx, nombre, angulo = 0, dx = 0, dy = 0) {
      const { x, y, c } = partes[nombre];
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.rotate(angulo);
      ctx.drawImage(c, -x, -y, c.width / escala, c.height / escala);
      ctx.restore();
    },
  };
}
