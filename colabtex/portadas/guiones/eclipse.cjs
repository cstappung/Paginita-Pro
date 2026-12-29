module.exports = {
  eclipse: {
    url: 'juegos/club/eclipse/index.html',
    vista: [1280, 960],
    dur: 5,
    foto: 0.5,
    corte: [160, 120, 960, 720],
    css: '#hud,.scorebar{display:none!important}',
    async prepara(s) {
      await s.p.waitForFunction(() => !document.querySelector('#jugar').disabled, null, { polling: 50 });
      await s.para();
      await s.ev(() => {
        document.querySelector('#elenco button:nth-child(4)').click();
        document.querySelector('#jugar').click();
        document.querySelector('#activar').click();
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
      });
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
