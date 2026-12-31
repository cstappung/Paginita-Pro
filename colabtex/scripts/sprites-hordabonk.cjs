// Desde colabtex: node scripts/sprites-hordabonk.cjs [heroes|ocaso|rivales|fichas|guardianes|comprobar].
// Requiere Playwright, Chromium y ffmpeg. El juego sólo carga las hojas finales.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const raiz = path.resolve(__dirname, '../../juegos/club/eclipse');
async function grabar() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage();
    await page.route('http://taller/**', (route) => {
      const nombre = path.basename(new URL(route.request().url()).pathname);
      if (!nombre) return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
      if (!/^[\w-]+\.(png|mjs)$/.test(nombre)) return route.abort();
      const base = nombre === 'poses-taller.mjs' ? __dirname : raiz;
      return route.fulfill({
        path: path.join(base, nombre),
        contentType: nombre.endsWith('.png') ? 'image/png' : 'text/javascript',
      });
    });
    await page.goto('http://taller/');
    if (process.argv[2] === 'comprobar') {
      await page.evaluate(async () => (await import('/poses-taller.mjs')).comprobar());
      return;
    }
    if (!process.argv[2] || process.argv[2] === 'fichas') {
      for (const nombre of ['elenco', 'portales', 'hitos', 'biomas', 'reliquias', 'reliquias2']) {
        execFileSync('ffmpeg', [
          '-loglevel',
          'error',
          '-y',
          '-i',
          path.join(raiz, nombre + '.png'),
          '-c:v',
          'libwebp',
          '-quality',
          '93',
          '-compression_level',
          '5',
          path.join(raiz, nombre + '.webp'),
        ]);
      }
      const datos = await page.evaluate(
        async () => (await (await import('/poses-taller.mjs')).fichas()).toDataURL().split(',')[1],
      );
      execFileSync(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-y',
          '-i',
          'pipe:0',
          '-c:v',
          'libwebp',
          '-quality',
          '94',
          '-compression_level',
          '5',
          path.join(raiz, 'fichas.webp'),
        ],
        { input: Buffer.from(datos, 'base64') },
      );
    }
    for (const i of [-3, -2, -1, 0, 1, 2]) {
      const nombreHoja = i === -3 ? 'ocaso' : i === -2 ? 'guardianes' : i === -1 ? 'heroes' : 'rivales';
      if (process.argv[2] && process.argv[2] !== nombreHoja) continue;
      const datos = await page.evaluate(async (m) => {
        const { dibujar, guardianes } = await import('/poses-taller.mjs');
        return (await (m === -2 ? guardianes() : dibujar(m))).toDataURL().split(',')[1];
      }, i);
      const nombre = path.join(raiz, i < 0 ? nombreHoja + '.webp' : 'rivales' + i + '.webp');
      execFileSync(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-y',
          '-i',
          'pipe:0',
          '-c:v',
          'libwebp',
          '-quality',
          '92',
          '-compression_level',
          '5',
          nombre,
        ],
        { input: Buffer.from(datos, 'base64') },
      );
      console.log(nombre, fs.statSync(nombre).size);
    }
  } finally {
    await browser.close();
  }
}
grabar().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
