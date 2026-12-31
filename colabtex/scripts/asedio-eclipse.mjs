// Desde la raíz, sirve el sitio y ejecuta node colabtex/scripts/asedio-eclipse.mjs http://localhost:8123
// CHROME permite elegir el ejecutable. LECTURA=1 fuerza la lectura síncrona de cada cuadro.
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  headless: true,
});
try {
  const page = await browser.newPage();
  const origen = process.argv[2] || 'http://127.0.0.1:8123';
  const url = new URL('/juegos/club/eclipse/arte.mjs', origen);
  const res = await page.goto(url.href);
  if (!res.ok()) throw Error('No se encontró el juego en el servidor local');
  const informe = await page.evaluate(async (lectura) => {
    const { crear, paso } = await import('./motor.mjs');
    const { pintar, listo, lienzo } = await import('./arte.mjs');
    const { cargarRivales } = await import('./fotogramas.mjs');
    await Promise.all([listo, cargarRivales(0)]);
    // Pantalla horizontal de 19,2:9. La cámara mide 300 unidades en el eje corto.
    const vista = { width: 640, height: 300 };
    const c = lienzo(1280, 600),
      g = c.getContext('2d');
    document.body.replaceChildren(c);
    const j = crear(0, 0, 43, 'prueba');
    // Mismo asedio que en partida. Se desactivan la muerte y los diálogos de nivel.
    Object.assign(j, { t: 16199, inv: 100000, meta: 1e9, proximaRuna: 1e9 });
    const avanzar = () => {
      if (j.opciones) paso(j, 0);
      paso(j, 0);
    };
    while (j.t < 16458) avanzar();
    pintar(c, j, true, vista);
    const maximo = j.enemigos.length;
    const fx = Array.from({ length: 2200 }, (_, i) => ({
      tipo: ['crit', 'golpe', 'polvo', 'golpe'][i % 4],
      x: j.azar() * 772 - 386,
      y: j.azar() * 400 - 200,
      r: 16,
      d: 14,
      fin: 0,
    }));
    j.gemas = Array.from({ length: 420 }, () => ({
      x: j.azar() * 600 - 300,
      y: j.azar() * 400 - 200,
      n: 1,
    }));
    const pasoMs = [],
      dibujoMs = [],
      trabajoMs = [],
      intervaloMs = [];
    let visibles = Infinity,
      anterior = performance.now();
    for (let i = 0; i < 102; i++) {
      await new Promise(requestAnimationFrame);
      const ahora = performance.now();
      for (let k = 0; k < fx.length; k++) fx[k].fin = j.t + 2 + ((i + k) % 13);
      j.efectos = fx.slice();
      const a = performance.now();
      avanzar();
      const b = performance.now();
      pintar(c, j, true, vista);
      if (lectura) g.getImageData(0, 0, 1, 1);
      const d = performance.now();
      if (i >= 12) {
        pasoMs.push(b - a);
        dibujoMs.push(d - b);
        trabajoMs.push(d - a);
        intervaloMs.push(ahora - anterior);
        const transformado = j.enemigos.filter(
          (e) => Math.abs(e.x - j.x) < (vista.width * 1.82) / 2 && Math.abs(e.y - j.y) < (vista.height * 1.82) / 2,
        );
        visibles = Math.min(visibles, transformado.length);
      }
      anterior = ahora;
    }
    function resumen(a) {
      a.sort((x, y) => x - y);
      return { mediana: +a[45].toFixed(2), p95: +a[85].toFixed(2), peor: +a[89].toFixed(2) };
    }
    return {
      lectura,
      cuadros: trabajoMs.length,
      enemigos: maximo,
      visibles,
      efectos: fx.length,
      motor: resumen(pasoMs),
      dibujo: resumen(dibujoMs),
      total: resumen(trabajoMs),
      intervalo: resumen(intervaloMs),
    };
  }, process.env.LECTURA === '1');
  console.log(JSON.stringify(informe, null, 2));
  if (informe.visibles < 2000) throw Error('No se alcanzó la densidad del asedio');
} finally {
  await browser.close();
}
