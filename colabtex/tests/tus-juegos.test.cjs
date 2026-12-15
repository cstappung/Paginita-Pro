/* «Tus juegos», la fila de arriba del salón: favoritos ⭐ y lo último
   jugado (src/juegos/tus-juegos.js, puro). Se carga sin navegador como el
   resto de pruebas de Juegos, junto con la tabla `SOLOS` del salón. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sin=f=>fs.readFileSync(f,'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/motor.js')+'\n;globalThis.__J=JUEGOS;',ctx);
vm.runInContext(sin('src/juegos/controles-datos.js'),ctx);
vm.runInContext(sin('src/juegos/salon-datos.js')+'\n;globalThis.__S={SOLOS,entradasSalon};',ctx);
vm.runInContext(sin('src/juegos/tus-juegos.js')+'\n;globalThis.__T={MAX_RECIENTES,MAX_FAVORITOS,limpia,esFavorito,anotaJugado,alternaFavorito,junta,filaTusJuegos,idDeRuta};',ctx);
const S=ctx.__S,T=ctx.__T,J=ctx.__J;
const plano=x=>JSON.parse(JSON.stringify(x));
const todas=()=>{const e=S.entradasSalon(J);return [...e.solos,...e.multi];};

test('lo jugado entra primero y la lista no pasa del tope',()=>{
 let v={};
 for(let i=0;i<T.MAX_RECIENTES+5;i++) v=T.anotaJugado(v,'j'+i,1000+i);
 const ids=Object.keys(v.rec);
 assert.equal(ids.length,T.MAX_RECIENTES);
 assert.ok(!ids.includes('j0'),'se cae el más viejo');
 v=T.anotaJugado(v,'j0',5000);
 assert.equal(v.rec.j0,5000,'volver a jugar lo sube');
});

test('⭐ marca y desmarca; con «si» deja lo pedido aunque se repita',()=>{
 let v=T.alternaFavorito({},'bbtan',10);
 assert.ok(T.esFavorito(v,'bbtan'));
 v=T.alternaFavorito(v,'bbtan',20);
 assert.ok(!T.esFavorito(v,'bbtan'));
 /* Una transacción puede correr la función dos veces: con `si` no se da vuelta. */
 let w=T.alternaFavorito({},'uno',30,true);w=T.alternaFavorito(w,'uno',31,true);
 assert.ok(T.esFavorito(w,'uno'));assert.equal(w.fav.uno,30,'no cambia la hora de lo ya marcado');
 w=T.alternaFavorito(w,'uno',32,false);w=T.alternaFavorito(w,'uno',33,false);
 assert.ok(!T.esFavorito(w,'uno'));
 let f={};for(let i=0;i<T.MAX_FAVORITOS+3;i++) f=T.alternaFavorito(f,'f'+i,100+i);
 assert.equal(Object.keys(f.fav).length,T.MAX_FAVORITOS);
});

test('lo que llega de la base o del aparato se limpia',()=>{
 const v=T.limpia({fav:{'<img>':5,ok:'x',bien:7,'':3},rec:{uno:-1,dos:NaN,tres:9},otro:{a:1}});
 assert.deepEqual(plano(v),{fav:{bien:7},rec:{tres:9}});
 assert.deepEqual(plano(T.limpia(null)),{fav:{},rec:{}});
 assert.deepEqual(plano(T.limpia('basura')),{fav:{},rec:{}});
});

test('lo del aparato se suma a la cuenta con la hora más nueva',()=>{
 const cuenta={fav:{uno:10},rec:{uno:50,bbtan:20}};
 const aparato={fav:{trigon:30},rec:{bbtan:40,sopa:5}};
 const j=T.junta(cuenta,aparato);
 assert.deepEqual(plano(j.fav),{trigon:30,uno:10});
 assert.equal(j.rec.bbtan,40);assert.equal(j.rec.uno,50);assert.equal(j.rec.sopa,5);
});

test('la fila: favoritos primero, después lo reciente, solo lo que existe',()=>{
 const e=todas();
 const v={fav:{uno:10,trigon:30,'no-existe':99},rec:{bbtan:100,uno:200,sopa:50,'tampoco':300}};
 const fila=T.filaTusJuegos(v,e);
 assert.deepEqual(plano(fila.map(x=>x.e.id)),['trigon','uno','bbtan','sopa']);
 assert.deepEqual(plano(fila.map(x=>x.fav)),[true,true,false,false]);
 assert.equal(fila[1].at,200,'un favorito jugado lleva su hora');
 assert.equal(T.filaTusJuegos({},e).length,0,'sin nada, la fila no sale');
 const mucho={rec:{}};e.slice(0,30).forEach((x,i)=>{mucho.rec[x.id]=i+1;});
 assert.ok(T.filaTusJuegos(mucho,e).length<=T.MAX_RECIENTES);
});

test('cada juego de un jugador se reconoce por su ruta o su página',()=>{
 const ids=new Set();
 for(const s of S.SOLOS){
  const r=s.ruta||s.url;
  assert.ok(r,s.id+' sin ruta');
  assert.equal(T.idDeRuta(r,S.SOLOS),s.id,s.id+': otra entrada tiene la misma ruta '+r);
  assert.match(s.id,/^[a-z0-9][a-z0-9_-]{0,39}$/,s.id+': id que limpia() no acepta');
  ids.add(s.id);
 }
 for(const k of Object.keys(J)){assert.match(k,/^[a-z0-9][a-z0-9_-]{0,39}$/);assert.ok(!ids.has(k),k+': un multijugador y un solo con el mismo id se pisarían')}
 assert.equal(T.idDeRuta('',S.SOLOS),'');assert.equal(T.idDeRuta('#',S.SOLOS),'');
 assert.equal(T.idDeRuta('#ranks',S.SOLOS),'');
});

test('el salón pinta la fila y la ficha trae ⭐',()=>{
 const main=fs.readFileSync('src/juegos-main.js','utf8'),salon=fs.readFileSync('src/juegos/salon.js','utf8'),html=fs.readFileSync('../juegos.html','utf8');
 assert.match(main,/id="vesTuyosSec"/);assert.match(main,/anotaJugadoTJ\(p\.juego\)/);
 assert.match(salon,/data-f="fav"/);assert.match(salon,/function mini\(/);
 /* La fila tiene su lugar en las cuatro rejillas del salón. */
 assert.equal((html.match(/"avisos avisos" "tuyos lado"/g)||[]).length,3);
 assert.match(html,/"avisos" "tuyos" "solo"/);
});
