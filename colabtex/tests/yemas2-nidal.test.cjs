// El Nidal (Yemas 2) sin pantalla: los muebles grandes no se meten en nada, cada
// lámpara cuelga dentro de su sala y toda foto de material existe y tiene origen.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),D='../../juegos/yemas2/js/',R=path.join(__dirname,'../../juegos/yemas2');
const GRANDES=['estatua','surtidor','torrejabas','nidales','tolva','criadora','relojpie','sillon','mesabaja','gramola','ovoscopio','carro','bomba','pollohielo','volante','quirofano','computador','capsulas','gallinero','espantapajaros'];
const carga=async()=>{const M=await import(D+'mapa.js');M.usaMapa('nidal');return{M,...M.construye()}};

test('los muebles grandes no chocan con nada ni tapan un paso, una ventana o una compra',async()=>{
 const {M,cajas}=await carga(),malo=[],punto=(n,x,z,w,d)=>({n:`${n} en ${x},${z}`,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2}),frente=(n,c)=>{const g=c.giro||0;return punto('frente de '+n,c.x+[0,1,0,-1][g]*.8,c.z+[1,0,-1,0][g]*.8,.7,.7)};
 const cosa=c=>({...M.cajaDe(c),n:`${c.tipo} en ${c.x},${c.z}`}),mios=M.COSAS.filter(c=>GRANDES.includes(c.tipo));
 assert.deepEqual([...new Set(mios.map(c=>c.tipo))].sort(),[...GRANDES].sort());
 const resto=[...M.COSAS.filter(c=>!c.oculto).map(cosa),...M.PUERTAS.filter(p=>p.tipo!=='silo').map(p=>{const g=p.giro%2;return punto('paso '+p.id,p.x,p.z,g?2.4:p.ancho,g?p.ancho:2.4)}),...M.VENTANAS.map(v=>punto('ventana',v.ix,v.iz,1.2,1.2)),...M.BROTES.map(b=>punto('brote',b.x,b.z,1,1)),
  ...M.PARED.filter(p=>!p.y).map(p=>frente(p.id,p)),...M.MAQUINAS.filter(p=>!p.y).map(p=>frente(p.id,p)),...M.CAJAS.filter(p=>!p.y).map(p=>frente('caja',p)),...M.CALENTADORES.map(p=>punto('calentador',p.x,p.z,.8,.8)),...M.NIDOS.map(p=>punto('nido',p.x,p.z,1.2,1.2)),frente('palanca',M.LUZ),frente('mesa',M.MESA)];
 const choca=(a,b,m)=>a.x0+m<b.x1&&a.x1-m>b.x0&&a.z0+m<b.z1&&a.z1-m>b.z0;
 for(const c of mios){const a=cosa(c);for(const b of resto)if(b.n!==a.n&&choca(a,b,.02))malo.push(a.n+' choca con '+b.n);for(const b of cajas)if(b.eje&&!b.invisible&&b.y0<1.5&&choca(a,b,.02))malo.push(a.n+' se mete en un muro')}
 assert.deepEqual(malo,[]);
});

test('cada lámpara está dentro de una sala y bajo su techo',async()=>{
 const {M}=await carga(),malo=[];
 for(const l of M.LAMPARAS){const z=M.zonaDe(l.x,l.z);if(!z){if(l.z<34)malo.push(l.tipo+' afuera')}else if(!M.ZONAS[z].cielo&&l.y>=M.ZONAS[z].alto)malo.push(`${l.tipo} sobre el techo de ${z}`)}
 assert.deepEqual(malo,[]);
});

test('toda foto de material está en mapas/tex y dice de dónde salió',()=>{
 const piel=fs.readFileSync(R+'/js/nidal/piel.js','utf8')+fs.readFileSync(R+'/js/balneario/fotos.js','utf8'),origen=fs.readFileSync(R+'/mapas/tex/ORIGEN.md','utf8'),fotos=new Set(piel.match(/\bf_(?=[a-z]+')[a-z]+/g)),hay=fs.readdirSync(R+'/mapas/tex');
 const ids=[...fotos].filter(f=>new RegExp(`f: '${f}'`).test(piel));assert.ok(ids.length>12);
 assert.deepEqual(ids.filter(f=>!hay.includes(f+'.webp')||!hay.includes(f+'_n.webp')),[]);
 assert.deepEqual(hay.filter(f=>/^f_.*(?<!_n)\.webp$/.test(f)).map(f=>f.slice(0,-5)).filter(f=>!origen.includes(`| ${f} |`)),[]);
});
