/* Las configuraciones rápidas (`RAPIDAS`) y las opciones de sala
   (`OPCIONES`) de juegos-main.js, evaluadas sin navegador: cada rápida
   nombra opciones y valores que existen, nunca el cupo, y con lo que fija
   sale marcada (si no, el panel diría «Personalizada» recién elegida). */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sin=f=>fs.readFileSync(f,'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const main=fs.readFileSync('src/juegos-main.js','utf8');
const desde=main.indexOf('const cupoMin'),ini=main.indexOf('const RAPIDAS'),fin=main.indexOf('\n};',ini)+3;
assert.ok(desde>0&&ini>desde,'no encuentro OPCIONES/RAPIDAS en juegos-main.js');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/motor.js')+'\n'+sin('src/juegos/pokemon/formatos.js')+
 '\n;const PK_FORMATOS=FORMATOS,PK_FORMATO_POR=FORMATO_POR;\n'+main.slice(desde,fin)+'\n;globalThis.__R={OPCIONES,RAPIDAS};',ctx);
const {OPCIONES,RAPIDAS}=ctx.__R;
const mismo=(a,b)=>String(a)===String(b);
const vale=(x,ops)=>!x.si||x.si(ops);
const porDe=o=>o.por!=null?o.por:o.valores[0].v;
/* La misma limpieza que `sana` en salon.js. */
function sana(id,ops){
 const lista=OPCIONES[id].filter(o=>!o.oculta),out={};
 for(const o of lista){const hit=o.valores.find(x=>mismo(x.v,ops[o.clave]))||o.valores.find(x=>mismo(x.v,porDe(o)))||o.valores[0];out[o.clave]=hit.v;}
 for(const o of lista){const hit=o.valores.find(x=>mismo(x.v,out[o.clave]));if(!vale(hit,out))out[o.clave]=(o.valores.find(x=>vale(x,out))||o.valores[0]).v;}
 return out;
}
const corto=x=>x.c||x.t;
const lista=(o,ops)=>{const vals=o.valores.filter(x=>vale(x,ops));
 return !(o.clave==='cupo'&&vals.length>4&&vals.every(x=>typeof x.v==='number'))&&
  !(vals.length<=4&&vals.every(x=>corto(x).length<=18))&&!(vals.length<=6&&vals.every(x=>corto(x).length<=11));};

test('cada rápida es de un juego con opciones y usa claves y valores que existen',()=>{
 for(const [id,rs] of Object.entries(RAPIDAS)){
  assert.ok(OPCIONES[id],id+': rápidas sin OPCIONES');
  const ids=new Set();
  for(const r of rs){
   assert.ok(r.id&&r.ico&&r.nombre&&r.desc,id+': rápida sin textos');
   assert.ok(!ids.has(r.id),id+': rápida repetida '+r.id);ids.add(r.id);
   assert.ok(r.desc.length<=40,id+'/'+r.id+': descripción larga');
   assert.ok(!('cupo' in r.ops),id+'/'+r.id+': una rápida no fija el cupo');
   for(const [k,v] of Object.entries(r.ops)){
    const o=OPCIONES[id].find(x=>x.clave===k);
    assert.ok(o,id+'/'+r.id+': no existe la opción '+k);
    assert.ok(o.valores.some(x=>mismo(x.v,v)),id+'/'+r.id+': '+k+'='+v+' no es un valor');
   }
  }
 }
});

test('elegir una rápida la deja marcada, sea cual sea lo de antes',()=>{
 for(const [id,rs] of Object.entries(RAPIDAS)){
  const base=sana(id,{});
  for(const r of rs){
   const ops=sana(id,Object.assign({},base,r.ops));
   const marcada=rs.find(x=>Object.keys(x.ops).every(k=>mismo(x.ops[k],ops[k])));
   assert.equal(marcada&&marcada.id,r.id,id+'/'+r.id+' no sale marcada');
  }
 }
});

test('ONO, El Topo, Flip 7, Yemas, Boxhead y Pokémon tienen rápidas',()=>{
 for(const id of ['uno','topo','flip7','yemas','boxhead','pokemon'])assert.ok((RAPIDAS[id]||[]).length>=3,id);
});

test('una lista desplegable solo queda donde hay demasiados valores para botones',()=>{
 const permitidas=new Set(['ajedrez/ritmo','boxhead/mapa','pokemon/formato','garabato/variante','minigolf/campo']);   // seis mundos y la gira no caben en botones
 for(const [id,os] of Object.entries(OPCIONES))for(const o of os){
  if(o.oculta)continue;
  if(lista(o,sana(id,{})))assert.ok(permitidas.has(id+'/'+o.clave),id+'/'+o.clave+' sale como lista: dale texto corto `c`');
 }
});
