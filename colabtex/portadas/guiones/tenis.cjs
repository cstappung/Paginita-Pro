/* PRO TENIS: un dobles de verdad, los cuatro manejados por el computador, sin marcador ni botones. */
module.exports = {
  tenisclub: {
    url: "juegos/club/tenis/index.html?foto&cal=1",
    vista: [960, 720], dur: 4, pasos: 1, foto: 1.2, crf: 28,
    /* La cancha ocupa toda la ventana y no queda nada de interfaz encima. */
    css: "#hud,.arriba,.club-volver,aside,.i18n-flota,body>:not(.shell):not(script){display:none!important}#tenis{position:fixed!important;inset:0;width:100vw;height:100vh;max-height:none;aspect-ratio:auto;z-index:9}",
    async prepara(s) {
      await s.p.waitForFunction(() => document.title === "listo", null, { polling: 100, timeout: 180000 });
      await s.para();
      await s.ev(() => {
        window.dispatchEvent(new Event("resize"));                       // el juego vuelve a medir la cancha
        window.__tenis.juegaCopa(0);                                     // primer partido de la Copa
        const e = window.__tenis.e;
        e.j.forEach((q, i) => (q.ia = i & 1 ? 0.5 : 0.55));              // los cuatro juegan solos
        e.j[e.sacaK || 0].ag = { t: e.t + 40, saque: 1 };                // y alguien saca
      });
      await s.pasa(3600, 36);                                            // avanza hasta que haya peloteo
    }
  }
};
