// La tarjeta usa una ilustración con el logotipo. Al grabar, conservar
// su WebP y renovar el vídeo y las dos piezas del banner.
module.exports = {
  eclipse: {
    url: 'juegos/club/eclipse/index.html',
    vista: [1280, 960],
    dur: 5,
    funde: 0,
    crf: 36,
    banner: { vista: [1580, 800], corte: [20, 110, 1540, 539] },
    foto: 3.4,
    corte: [160, 120, 960, 720],
    css: '#hud,.scorebar{display:none!important}',
    async prepara(s) {
      await s.p.waitForFunction(() => !document.querySelector('#jugar').disabled, null, { polling: 50 });
      await s.para();
      await s.ev(() => {
        document.querySelector('#elenco button:nth-child(4)').click();
        document.querySelector('#jugar').click();
        document.querySelector('#saltar')?.click();
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
      });
      await s.pasa(3800, 228);
      await s.ev(() => document.querySelector('#activar').click());
    },
    cuadro: (s, t, i) =>
      s.ev((i) => {
        document.querySelector('dialog[open] button')?.click();
        if (i === 56) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft' }));
        if (i === 35 || i === 90) {
          window.dispatchEvent(new KeyboardEvent('keyup', { code: i === 35 ? 'KeyD' : 'KeyW' }));
          window.dispatchEvent(new KeyboardEvent('keydown', { code: i === 35 ? 'KeyW' : 'KeyA' }));
        }
      }, i),
  },
};
