/* El «Más» del celular: la barra de abajo tiene cinco pestañas y el chat y
   el ⚑ no flotan sobre las tarjetas de las vistas de menú. Se lee el HTML y
   el código como texto, sin navegador. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('../juegos.html','utf8');
const main=fs.readFileSync('src/juegos-main.js','utf8');
const mas=fs.readFileSync('src/juegos/mas-movil.js','utf8');

test('la barra trae la pestaña «Más» y cada pestaña que esconde existe',()=>{
  assert.match(html,/<button class="tab jg-tab-mas" id="tabMas"/);
  const m=main.match(/secciones:\s*\[([^\]]+)\]/);
  assert.ok(m,'juegos-main pasa las secciones a crearMas');
  const ids=m[1].match(/tab\w+/g);
  assert.deepEqual(ids,['tabLogros','tabCasino','tabCartas','tabMercado']);
  for(const id of ids) assert.match(html,new RegExp(`id="${id}"`));
});

test('en el celular la barra esconde esas cuatro y deja cinco',()=>{
  const todas=[...html.matchAll(/<button class="tab[^"]*" id="(tab\w+)"/g)].map(m=>m[1]);
  assert.equal(todas.length,9);
  const esc=html.match(/\.bar :is\((#tab\w+(?:,#tab\w+)*)\)\{display:none\}/);
  assert.ok(esc,'la regla que las esconde en el celular');
  const fuera=esc[1].split(',').map(s=>s.slice(1));
  assert.equal(todas.filter(t=>!fuera.includes(t)).length,5);
});

test('nada flota sobre las vistas de menú en el celular',()=>{
  assert.match(html,/:is\(\.rp-fab,\.jg-cg-fab\)\{display:none!important\}/);
  assert.match(html,/html\.jg-cg-flota \.rp-fab\{display:none!important\}/);
  // Mismo corte que la barra de abajo.
  assert.match(main,/matchMedia\("\(max-width: 720px\)"\)/);
});

test('la hoja ofrece el chat y los dos tipos de informe',()=>{
  for(const k of ['chat','bug','idea']) assert.match(mas,new RegExp(`data-mas="${k}"`));
  assert.match(main,/abreInforme: tipo => informes\.abrir\(tipo\)/);
  assert.match(main,/alBurbuja:/);
});
