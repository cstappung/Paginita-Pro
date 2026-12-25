// Varios momentos de varias armas en una sola imagen, para revisar movimientos.
//   node hoja.cjs salida.jpg columnas "omelet|entera|2.1|.1,.3,.5" "omelet|vacia|2.7|.7,.8" "poche|v.dispara()|0|.03,.3,.6" "poche|v.dispara()|1|.02"
// Recarga: arma | fase (entera, vacia, inicio, cartucho, fin) | segundos | momentos de 0 a 1.
// Acción:  arma | código con la vista `v` | cuánto apunta | momentos en segundos.
const { abre } = require('./mira.cjs'), { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const python = process.env.PYTHON || path.join(__dirname, '../../../taller-armas/Scripts/python.exe'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'hoja-'));
(async () => {
  const [,, sal, col, ...L] = process.argv, F = [];
  await Promise.all(L.map(async (l, n) => {
    await new Promise((r) => setTimeout(r, (n % 3) * 150)); const [id, que, x, ms] = l.split('|'), accion = que.includes('('), { p, cierra } = await abre(undefined, 640, 440), corre = (c) => p.evaluate(c).catch((e) => console.log(id, e.message));
    await corre(`(async()=>{await V.vista('${id}',{});V.escena.environment=V.ambiente('dia')})()`); const v = que === 'vacia', b = v ? 0 : 4; await corre(`V.anda(1.5,{balas:${b},apunta:${accion ? x : 0}})`); let a = 0;
    for (const [i, m] of ms.split(',').map(Number).entries()) {
      if (accion) { await corre(`V.anda(${Math.max(m - a, .017)},{balas:4,apunta:${x}},${i ? '[]' : `[[0,(v)=>${que}]]`})`); if (!i) await new Promise((r) => setTimeout(r, 400)); }
      else await corre(`V.anda(${(m - a) * x},t=>({balas:${b},recarga:{fase:'${v ? 'entera' : que}',vacia:${v},faltan:1,p:Math.min(1,${a}+t/${x})}}))`);
      a = m; const f = path.join(T, `${n}-${i}.png`); await p.screenshot({ path: f }); (F[n] ??= []).push(f);
    }
    console.log(id, que, await p.evaluate('V.ruidos.join()')); await cierra();
  }));
  execFileSync(python, [path.join(__dirname, 'junta.py'), sal, '1680x' + col, ...F.flat()], { stdio: 'inherit' }); fs.rmSync(T, { recursive: true });
})();
