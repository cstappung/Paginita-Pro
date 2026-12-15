const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync('src/juegos/motor.js','utf8').replace(/\bexport\s+/g,'');
const context={crypto:require('node:crypto').webcrypto};vm.createContext(context);
vm.runInContext(code+';Object.assign(this,{GB_VARIANTES,GB_DIB_MAX,GB_FRASES,JUEGOS,albumGarabato,revelaAlbumGarabato,esDibujoGarabato});',context);
const {reducir,meToca,progreso,GB_VARIANTES,GB_DIB_MAX,GB_FRASES,JUEGOS,tipoPasoGarabato,albumGarabato,revelaAlbumGarabato,duracionGarabato,esDibujoGarabato,fraseGarabato}=context;
const trazos=fs.readFileSync('src/juegos/garabato-trazos.js','utf8').replace(/\bexport\s+/g,'');
const ctxT={};vm.createContext(ctxT);
vm.runInContext(trazos+';Object.assign(this,{codificaTrazos,decodificaTrazos,GB_PALETA});',ctxT);
const {codificaTrazos,decodificaTrazos}=ctxT;
const nombres='abcdefghijkl'.split('');

const sala=(n,extra={})=>{
 const p={juego:'garabato',semilla:4242,estado:'jugando',anfitrion:'a',cupo:12,jugadores:{},jugadas:{},...extra};
 for(let i=0;i<n;i++)p.jugadores[nombres[i]]={nombre:nombres[i].toUpperCase(),orden:i};
 return p;
};
let reloj=1e12;
const tic=(ms=1000)=>(reloj+=ms);
const pon=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]=j;return reducir(p);};
const dibujo=u=>codificaTrazos([{h:'p',c:'#112233',w:6,p:[10,10,20,25,40,30,u.charCodeAt(0),99]}]);
const entrega=(est,u)=>esDibujoGarabato(est.tipo)?{t:'paso',uid:u,k:est.k,d:dibujo(u),at:tic()}:{t:'paso',uid:u,k:est.k,x:'frase de '+u,at:tic()};

/* Una partida entera: todos entregan cada paso y en cada cuaderno votan a `voto(u, est)`. */
function partida(n,variante,voto=(u,est)=>{
 if(est.variante==='obra'){const w=est.albumes.findIndex(al=>al.entradas[0].uid!==u);return {w,i:0};}
 const al=est.albumes[est.a];const i=al.entradas.findIndex(e=>e.uid!==u&&!e.vacio);return {w:est.a,i};}){
 const p=sala(n,{variante});let est=reducir(p);
 assert.equal(est.etapa,'arranque');
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 let vueltas=0;
 while(est.fase==='jugando'&&vueltas++<500){
  if(est.etapa==='paso'){for(const u of [...est.debe])est=pon(p,entrega(est,u));continue;}
  if(est.etapa==='album'){
   const espera=revelaAlbumGarabato(est.variante,est.variante==='obra'?est.albumes.length:est.pasos);
   reloj=Math.max(reloj,est.desde+espera);
   for(const u of [...est.debe]){const o=voto(u,est,p);est=pon(p,{t:'corazon',uid:u,a:est.a,w:o.w,i:o.i,at:tic()});}
   continue;
  }
  assert.fail('etapa inesperada '+est.etapa);
 }
 return {p,est};
}

test('La fila del juego existe y empieza con tres',()=>{
 assert.equal(JUEGOS.garabato.minimo,3);
 assert.equal(JUEGOS.garabato.cupo,12);
 const p=sala(2);assert.equal(reducir(p).fase,'espera');
});

test('Cada cuaderno pasa una vez por cada mano',()=>{
 for(const n of [3,5,8,12]){
  for(let i=0;i<n;i++){const vistos=new Set();for(let k=0;k<n;k++)vistos.add(albumGarabato(i,k,n));assert.equal(vistos.size,n);}
  for(let k=0;k<n;k++){const a=new Set();for(let i=0;i<n;i++)a.add(albumGarabato(i,k,n));assert.equal(a.size,n,'en un paso nadie comparte cuaderno');}
 }
});

test('Los tipos de paso de cada variante',()=>{
 assert.deepEqual([0,1,2,3].map(k=>tipoPasoGarabato('clasico',k)),['escribe','dibuja','adivina','dibuja']);
 assert.deepEqual([0,1,2,3].map(k=>tipoPasoGarabato('frase',k)),['dibuja','adivina','dibuja','adivina']);
 assert.deepEqual([0,1,2].map(k=>tipoPasoGarabato('alreves',k)),['dibuja','adivina','dibuja']);
 assert.deepEqual([0,1,2].map(k=>tipoPasoGarabato('memoria',k)),['dibuja','copia','copia']);
 assert.deepEqual([0,1,2].map(k=>tipoPasoGarabato('capas',k)),['escribe','capa','capa']);
 assert.deepEqual([0,1].map(k=>tipoPasoGarabato('animacion',k)),['cuadro','cuadro']);
 assert.deepEqual([0,1].map(k=>tipoPasoGarabato('cuento',k)),['escribe','escribe']);
 assert.ok(duracionGarabato('relampago',90,'dibuja')<duracionGarabato('clasico',90,'dibuja'));
 assert.ok(duracionGarabato('obra',90,'dibuja')>duracionGarabato('clasico',90,'dibuja'));
});

test('Partidas enteras de todas las variantes',()=>{
 for(const v of Object.keys(GB_VARIANTES)){
  for(const n of [3,4,7]){
   const {est}=partida(n,v);
   assert.equal(est.fase,'fin',v+' '+n);
   const total=Object.values(est.corazones).reduce((s,x)=>s+x,0);
   assert.equal(total,n*(v==='obra'?1:n),'un ❤ por jugador y cuaderno en '+v);
   for(const al of est.albumes){
    assert.equal(al.entradas.length,v==='obra'?1:n);
    if(['frase','memoria','obra'].includes(v))assert.ok(GB_FRASES.includes(al.frase));else assert.equal(al.frase,'');
   }
   assert.ok(est.ganador!==null);
  }
 }
});

test('Gana quien junta más corazones; a igualdad, empate',()=>{
 const todosA=(u,est)=>{const al=est.albumes[est.a];const i=al.entradas.findIndex(e=>e.uid==='a');return u==='a'?{w:est.a,i:al.entradas.findIndex(e=>e.uid==='b')}:{w:est.a,i};};
 const {est}=partida(4,'clasico',todosA);
 assert.equal(est.ganador,'a');assert.equal(est.motivo,'votos');
 assert.equal(est.corazones.a,12);
 const nadie=()=>({w:0,i:-1});
 const r=partida(3,'clasico',(u,est)=>({w:est.a,i:-1}));
 assert.equal(r.est.ganador,'');assert.equal(r.est.motivo,'empate');
});

test('Votos que no valen: lo propio, una entrada vacía, antes de ver todo, dos veces',()=>{
 const p=sala(3);let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 // c no entrega nada en el último paso: su entrada del cuaderno 0 queda vacía
 while(est.k<2){for(const u of [...est.debe])est=pon(p,entrega(est,u));}
 est=pon(p,entrega(est,'a'));est=pon(p,entrega(est,'b'));
 reloj=est.plazo+10;est=pon(p,{t:'cierra',uid:'b',e:'paso',k:2,at:tic()});
 assert.equal(est.etapa,'album');
 const al=est.albumes[0];
 const vacia=al.entradas.findIndex(e=>e.vacio);assert.ok(vacia>=0);
 const propia=al.entradas.findIndex(e=>e.uid==='a');
 const otra=al.entradas.findIndex(e=>e.uid==='b'&&!e.vacio);
 est=pon(p,{t:'corazon',uid:'a',a:0,w:0,i:otra,at:est.desde+10});
 assert.ok(!('a' in est.votos),'antes de que se vea todo no vale');
 reloj=est.desde+revelaAlbumGarabato('clasico',3)+1;
 est=pon(p,{t:'corazon',uid:'a',a:0,w:0,i:propia,at:tic()});assert.ok(!('a' in est.votos));
 est=pon(p,{t:'corazon',uid:'b',a:0,w:0,i:vacia,at:tic()});assert.ok(!('b' in est.votos));
 est=pon(p,{t:'corazon',uid:'a',a:0,w:0,i:otra,at:tic()});assert.equal(est.votos.a.i,otra);
 est=pon(p,{t:'corazon',uid:'a',a:0,w:0,i:-1,at:tic()});assert.equal(est.votos.a.i,otra,'vale el primero');
});

test('Un paso se cierra por reloj y lo que llega tarde ya no entra',()=>{
 const p=sala(3);let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 est=pon(p,{t:'cierra',uid:'a',e:'paso',k:0,at:tic()});
 assert.equal(est.k,0,'antes del plazo no cierra');
 est=pon(p,{t:'paso',uid:'a',k:0,x:'  hola   mundo ',at:tic()});
 assert.deepEqual([...est.listosYa],['a']);
 est=pon(p,{t:'paso',uid:'b',k:0,d:dibujo('b'),at:tic()});
 assert.deepEqual([...est.listosYa],['a'],'un dibujo no vale donde se escribe');
 reloj=est.plazo+1;
 est=pon(p,{t:'cierra',uid:'c',e:'paso',k:0,at:tic()});
 assert.equal(est.k,1);assert.equal(est.tipo,'dibuja');
 const al=est.albumes[0];assert.equal(al.entradas[0].x,'hola mundo');
 assert.ok(est.albumes[1].entradas[0].vacio);
 est=pon(p,{t:'paso',uid:'a',k:0,x:'tarde',at:tic()});
 assert.equal(est.albumes[0].entradas[0].x,'hola mundo');
 est=pon(p,{t:'paso',uid:'a',k:1,x:'texto',at:tic()});
 assert.deepEqual([...est.listosYa],[],'un texto no vale donde se dibuja');
 est=pon(p,{t:'paso',uid:'a',k:1,d:'<script>',at:tic()});
 assert.deepEqual([...est.listosYa],[]);
 est=pon(p,{t:'paso',uid:'a',k:1,d:'A'.repeat(GB_DIB_MAX+1),at:tic()});
 assert.deepEqual([...est.listosYa],[]);
 est=pon(p,{t:'paso',uid:'a',k:1,d:dibujo('a'),at:tic()});
 assert.deepEqual([...est.listosYa],['a']);
 assert.ok(meToca(est,'b'));assert.ok(!meToca(est,'a'));
 assert.ok(progreso(est,'garabato')>0);
});

test('Si se van, la partida sigue; con uno solo, gana por abandono',()=>{
 const p=sala(4);let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 est=pon(p,{t:'abandona',uid:'d'});
 for(const u of ['a','b'])est=pon(p,entrega(est,u));
 assert.equal(est.k,0);
 est=pon(p,entrega(est,'c'));
 assert.equal(est.k,1,'el que se fue no se espera');
 assert.ok(est.albumes.some(al=>al.entradas[0].vacio&&al.entradas[0].uid==='d'));
 est=pon(p,{t:'abandona',uid:'b'});
 est=pon(p,{t:'abandona',uid:'c'});
 assert.equal(est.fase,'fin');assert.equal(est.ganador,'a');assert.equal(est.motivo,'abandono');
});

test('Echar por votación cuenta como irse',()=>{
 const p=sala(4);let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 for(const u of ['a','b','c'])est=pon(p,{t:'voto',uid:u,contra:'d'});
 assert.ok(est.fuera.d);
});

test('Las frases del juego salen de la semilla y no se repiten en la mesa',()=>{
 const vistas=new Set();
 for(let a=0;a<12;a++)vistas.add(fraseGarabato(99,a));
 assert.equal(vistas.size,12);
 assert.equal(fraseGarabato(99,3),fraseGarabato(99,3));
});

test('Los dibujos van y vuelven por el código sin perder nada',()=>{
 const t=[
  {h:'p',c:'#ff5d8f',w:6,p:[0,0,1,1,800,600,400,300,399,301]},
  {h:'e',c:'#000000',w:24,p:[100,100,120,140]},
  {h:'l',c:'#000000',w:3,p:[10,590,790,10]},
  {h:'R',c:'#1e88e5',w:4,p:[50,50,200,150]},
  {h:'O',c:'#43a047',w:4,p:[300,300,500,450]},
  {h:'f',c:'#fdd835',w:1,p:[600,100]},
  {h:'x',c:'#000000',w:1,p:[]},
  {h:'o',c:'#abcdef',w:40,p:[1,2,3,4]}
 ];
 const s=codificaTrazos(t);
 assert.match(s,/^[A-Za-z0-9_-]+$/);
 assert.equal(JSON.stringify(decodificaTrazos(s)),JSON.stringify(t));
 assert.equal(decodificaTrazos('zz'),null);
 assert.equal(decodificaTrazos(''),null);
 // Un dibujo cargado cabe en la tinta
 const largo=[];for(let i=0;i<60;i++){const p=[];let x=400,y=300;for(let j=0;j<100;j++){x+=((i*7+j*13)%9)-4;y+=((i*5+j*11)%9)-4;p.push(x,y);}largo.push({h:'p',c:'#000000',w:4,p});}
 assert.ok(codificaTrazos(largo).length<GB_DIB_MAX/2);
});

test('Las opciones de la sala no se llaman modo y las reglas conocen el juego',()=>{
 const main=fs.readFileSync('src/juegos-main.js','utf8');
 const ops=main.slice(main.indexOf('  garabato: ['),main.indexOf(']',main.indexOf('  garabato: [')+400));
 assert.ok(!/clave: "modo"/.test(ops));
 const reglas=fs.readFileSync('../firebase/database.rules.json','utf8');
 assert.ok(reglas.includes("newData.val() === 'garabato'"));
 assert.ok(reglas.includes("!== 'garabato'"),'garabato en la lista de jugadas con hora');
 assert.ok(/\$juego\.matches\(\/\^\([^)]*garabato/.test(reglas),'garabato en logros');
});
