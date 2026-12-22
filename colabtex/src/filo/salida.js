/* PROVISORIO de la Base (dueño: Ciudad): pinta la escena sin efectos. */
export function crea(ctx) { return { mide() {}, pinta() { ctx.render.setRenderTarget(null); ctx.render.render(ctx.escena, ctx.camara); } }; }
