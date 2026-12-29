import * as agua from './canales-agua.js';
export function crea(ctx, zona) {
  const A = agua.crea(ctx, zona.agua); ctx.escena.add(A.G); A.G.visible = false;
  return { listo: Promise.resolve(), cuadro(est, dt) { A.cuadro(est, dt, ctx.camara); }, ve(si) { A.G.visible = si; }, calienta() {}, suelta() { ctx.escena.remove(A.G); A.suelta(); } };
}
