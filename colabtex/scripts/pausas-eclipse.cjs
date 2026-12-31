// Con el sitio servido en local, ejecutar node scripts/pausas-eclipse.cjs http://localhost:8123
const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const url = new URL('/juegos/club/eclipse/', process.argv[2] || 'http://127.0.0.1:8123');

// Sólo en la página de prueba, avanzar de a un paso sin depender del tiempo
// que tarda Chromium en enviar una pulsación o en abrir un diálogo.
async function partida(browser, width, height, movil, tactil = movil) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: tactil,
    isMobile: movil,
    userAgent: movil ? devices[width > height ? 'Pixel 5' : 'iPhone 13'].userAgent : undefined,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(90000);
  await page.route('**/juego.mjs', async (route) => {
    const res = await route.fetch();
    const body =
      (await res.text()).replaceAll('requestAnimationFrame(ciclo);', '') +
      `
      window.estado = () => ({ modo, x: j.x, y: j.y, t: j.t, rodar: j.rodar, apunte, rumbo });
      window.turno = () => { if (modo === 'juego') avanzar(); return estado(); };
      window.probarMira = () => {
        if (!j.t) turno();
        j.enemigos = [{ ...j.enemigos[0], x:j.x - 80, y:j.y, v:0, hp:999 }];
        j.ataque = 0;
        turno();
        return { apunte, turnos:j.turnos, angulo:j.anguloGolpe };
      };
      window.nivel = () => { j.xp = j.meta; j.ultimaEleccion = -9999; return turno(); };
      window.cofre = () => { j.oro = 550; j.lugares = [{ tipo: 'cofre', x: j.x, y: j.y }]; return turno(); };
    `;
    await route.fulfill({ response: res, body });
  });
  await page.goto(url.href);
  await page.waitForSelector('#jugar:enabled');
  assert.equal(await page.isVisible('#autoapuntado'), movil);
  assert.equal(await page.isChecked('#autoapuntado'), movil);
  await page.click('#jugar:enabled');
  await page.click('#saltar');
  return page;
}

async function teclado(page) {
  const { keyboard: k } = page;
  await k.down('a');
  await k.down('w');
  await page.mouse.move(880, 320);
  const inicio = await page.evaluate(() => turno());
  assert.ok(inicio.apunte && inicio.x < 0 && inicio.y < 0);
  await k.press('p');
  assert.deepEqual(await page.evaluate(() => turno()), { ...inicio, modo: 'pausa' });
  await k.press('p');
  const sigue = await page.evaluate(() => turno());
  assert.ok(sigue.x < inicio.x && sigue.y < inicio.y);
  assert.equal(sigue.apunte, inicio.apunte);
  await k.press('Tab');
  await k.up('w');
  await k.press('Escape');
  const mapa = await page.evaluate(() => turno());
  assert.ok(mapa.x < sigue.x && Math.abs(mapa.y - sigue.y) < 0.01);
  const premio = await page.evaluate(() => cofre());
  assert.equal(premio.modo, 'cine');
  await page.click('#saltar');
  await page.locator('.carta').first().click();
  const salida = await page.evaluate(() => turno());
  assert.ok(salida.x < premio.x && salida.t === premio.t + 1);
  await k.press('Shift');
  const esquiva = await page.evaluate(() => turno());
  assert.ok(esquiva.rodar > 0);
  await k.press('p');
  await k.press('p');
  assert.equal(await page.evaluate(() => turno().rodar), esquiva.rodar - 1);
}

async function palanca(page) {
  const cliente = await page.context().newCDPSession(page);
  const enviar = (type, ...touchPoints) => cliente.send('Input.dispatchTouchEvent', { type, touchPoints });
  async function punto(selector, id) {
    const { x, y, width, height } = await page.locator(selector).first().boundingBox();
    return { x: x + width / 2, y: y + height / 2, id };
  }
  const centro = await punto('#palanca', 1);
  const izquierda = { ...centro, x: centro.x - 30 };
  const derecha = { ...centro, x: centro.x + 30 };
  async function tocar(selector, palanca, modo) {
    const dedo = await punto(selector, 2);
    await enviar('touchStart', palanca, dedo);
    await enviar('touchEnd', dedo);
    await page.waitForFunction((m) => estado().modo === m, modo, { timeout: 3000 });
  }
  await enviar('touchStart', centro);
  await enviar('touchMove', izquierda);
  const mejora = await page.evaluate(() => nivel());
  assert.equal(mejora.modo, 'mejora');
  await tocar('.carta', izquierda, 'juego');
  const salida = await page.evaluate(() => turno());
  assert.ok(salida.x < mejora.x);
  await tocar('#pausa', izquierda, 'pausa');
  await enviar('touchMove', derecha);
  await tocar('#modal button', derecha, 'juego');
  assert.ok((await page.evaluate(() => turno().x)) > salida.x);
  await page.evaluate(() => nivel());
  await enviar('touchEnd');
  await page.locator('.carta').first().tap();
  assert.equal(await page.evaluate(() => turno().rumbo), 0);
}

async function probarMira(page, movil) {
  const inicial = await page.evaluate(() => probarMira());
  const opcion = page.locator('#modal').getByRole('checkbox', { name: /Autoapuntado/ });
  if (!movil) {
    assert.equal(inicial.turnos, 0);
    await page.click('#pausa');
    assert.equal(await opcion.count(), 0);
    await page.click('#modal .primario');
    return;
  }
  assert.equal(inicial.angulo, Math.PI);
  assert.equal(inicial.turnos, 1);
  const { width, height } = page.viewportSize();
  const tocar = () => page.touchscreen.tap(width * 0.72, height / 2);
  await tocar();
  assert.equal((await page.evaluate(() => probarMira())).angulo, 0);
  assert.equal((await page.evaluate(() => probarMira())).angulo, Math.PI);
  await page.tap('#pausa');
  assert.ok(await opcion.isChecked());
  await opcion.tap();
  assert.equal(await page.isChecked('#autoapuntado'), false);
  await page.tap('#modal .primario');
  await tocar();
  for (let i = 0; i < 2; i++)
    assert.equal((await page.evaluate(() => probarMira())).angulo, 0);
  await page.tap('#pausa');
  await page.getByRole('button', { name: 'Salir sin guardar' }).tap();
  assert.equal(await page.isChecked('#autoapuntado'), false);
  await page.tap('#autoapuntado');
  await page.tap('#jugar:enabled');
  await page.tap('#saltar');
}

async function probar() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    for (const [w, h, movil, tactil] of [
      [1280, 720, false],
      [1024, 768, false, true],
      [844, 390, true],
      [390, 844, true],
    ]) {
      const page = await partida(browser, w, h, movil, tactil);
      await probarMira(page, movil);
      await (movil ? palanca(page) : teclado(page));
      await page.close();
      console.log('Puntería y pausas OK', w, h);
    }
  } finally {
    await browser.close();
  }
}
probar().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
