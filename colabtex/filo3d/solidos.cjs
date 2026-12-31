/* FILO: saca de la ciudad ya fabricada los edificios que se ven alrededor del
   recorrido y que no son cajas del trazado, para que el motor los haga chocar:

     node filo3d/solidos.cjs            (desde colabtex/, después de hornea.py)

   Deja `niveles/solidos.js`. Solo van los que alguien puede alcanzar: los que
   están a menos de CERCA metros de una caja y asoman sobre la altura mortal. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const J = path.join(__dirname, '../../juegos/club/filo'), N = path.join(J, 'niveles');
const CERCA = 25, r2 = v => Math.round(v * 20) / 20;

const caja = ([x, up, z, w, h, d]) => [x - w / 2, up - h, z - d / 2, x + w / 2, up, z + d / 2].map(r2);
const lejos = (a, b) => Math.max(a[0] - b[3], b[0] - a[3], a[2] - b[5], b[2] - a[5]);
const dentro = (a, b) => [0, 1, 2].every(i => a[i] >= b[i] && a[i + 3] <= b[i + 3]);
function elige(torres, cajas, piso) {
  const S = torres.map(caja).filter(t => t[4] > piso && cajas.some(c => lejos(t, c) < CERCA));
  return S.filter((a, i) => !S.some((b, k) => k !== i && dentro(a, b) && !(k > i && dentro(b, a))));
}
function saca() {
  const sale = {};
  /* Las zonas de «Sin fin» (zonas/*.zona.js) son una ciudad cada una, con la suya; la primera es `sinfin`. */
  for (const T of [...require(path.join(N, 'indice.js')), ...require(path.join(J, 'zonas/indice.js')).slice(1).filter(Boolean)]) {
    const f = path.join(N, T.id + '.json'); if (!fs.existsSync(f) || T.tren) continue;     // sobre el tren mandan `lados`
    const C = JSON.parse(fs.readFileSync(f));
    if (T.tramos) sale[T.id] = T.tramos.map((t, k) => elige(C.torres.slice(...C.rangos[k].torres).map(q => [q[0] - k * C.aparte, ...q.slice(1)]), t.cajas, t.fondo));
    else sale[T.id] = elige(C.torres, T.cajas, Math.min(T.fondo, ...T.puntos.map(p => p.fondo ?? T.fondo)));
  }
  return sale;
}
module.exports = { saca };
if (require.main === module) {
  const S = saca(), lista = L => '[\n' + L.map(b => '    ' + JSON.stringify(b)).join(',\n') + ',\n  ]';
  fs.writeFileSync(path.join(N, 'solidos.js'), '/* Generado por colabtex/filo3d/solidos.cjs: no se edita. Edificios de la ciudad\n   que chocan sin ser cajas del trazado, [x0,y0,z0,x1,y1,z1]. */\n\'use strict\';\nmodule.exports = {\n' +
    Object.entries(S).map(([id, L]) => `  ${id}: ` + (Array.isArray(L[0]?.[0]) ? '[\n' + L.map(q => '  ' + lista(q)).join(',\n') + ',\n  ]' : lista(L))).join(',\n') + ',\n};\n');
  for (const id in S) console.log(id, S[id].flat(Array.isArray(S[id][0]?.[0]) ? 1 : 0).length);
}
