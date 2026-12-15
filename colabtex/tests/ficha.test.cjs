/* La ficha de un juego: de qué tabla sale el podio de un juego del club,
   dónde está tu mejor marca y qué juegos se ofrecen como «parecidos».
   Carga `ficha-datos.js` con las mismas entradas que pinta el salón. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sin=f=>fs.readFileSync(f,'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/motor.js')+'\n;globalThis.__J=JUEGOS;',ctx);
vm.runInContext(sin('src/juegos/controles-datos.js'),ctx);
vm.runInContext(sin('src/juegos/salon-datos.js')+'\n;globalThis.__S={entradasSalon,bloqueado};',ctx);
vm.runInContext(sin('src/juegos/ficha-datos.js')+'\n;globalThis.__F={ordenaTabla,tablasDe,podioSolo,miMarcaSolo,miFilaMulti,parecidos};',ctx);
const F=ctx.__F,S=ctx.__S;
const {solos,multi}=S.entradasSalon(ctx.__J);
const todas=[...solos,...multi];
const plano=x=>JSON.parse(JSON.stringify(x));

const solo={
 'club-tetris-maraton':{a:{nombre:'Ana',puntos:900,tiempo:5},b:{nombre:'Beto',puntos:1200,tiempo:9},c:{nombre:'Caro',puntos:300,tiempo:1},d:{nombre:'Dani',puntos:50,tiempo:1}},
 'club-tetris-sprint':{a:{nombre:'Ana',puntos:40,tiempo:61000},yo:{nombre:'Yo',puntos:40,tiempo:59000}},
 'club-snake-classic-chico':{x:{nombre:'X',puntos:3,tiempo:1}}
};

test('el podio sale de la tabla con más gente del juego, en orden',()=>{
 const p=F.podioSolo(solo,'club-tetris-',null);
 assert.equal(p.cat,'club-tetris-maraton');
 assert.deepEqual(plano(p.top.map(f=>f.uid)),['b','a','c']);
 assert.equal(p.total,4);
 assert.equal(F.podioSolo(solo,'club-minas-','a'),null);
});

test('a igualdad de puntos gana el menor tiempo, y los vetados no salen',()=>{
 assert.deepEqual(plano(F.ordenaTabla(solo['club-tetris-sprint']).map(f=>f.uid)),['yo','a']);
 const p=F.podioSolo(solo,'club-tetris-','d',u=>u==='b');
 assert.deepEqual(plano(p.top.map(f=>f.uid)),['a','c','d']);
 assert.equal(p.pos,3);
});

test('tu mejor marca es la tabla donde vas mejor, aunque no sea la del podio',()=>{
 const m=F.miMarcaSolo(solo,'club-tetris-','yo');
 assert.equal(m.cat,'club-tetris-sprint');
 assert.equal(m.pos,1);assert.equal(m.total,2);
 assert.equal(F.miMarcaSolo(solo,'club-tetris-','nadie'),null);
 assert.equal(F.miMarcaSolo(solo,'club-tetris-',''),null);
});

test('tu fila de un multijugador dice tu puesto',()=>{
 const orden=[{uid:'a'},{uid:'b'},{uid:'c'}];
 assert.deepEqual(plano(F.miFilaMulti(orden,'b')),{pos:2,total:3,fila:{uid:'b'}});
 assert.equal(F.miFilaMulti(orden,'z'),null);
});

test('los parecidos: tres, sin el mismo juego ni su práctica, mismo género primero',()=>{
 const e=todas.find(x=>x.id==='tetris');
 const l=F.parecidos(e,todas);
 assert.equal(l.length,3);
 for(const x of l){assert.notEqual(x.id,'tetris');assert.notEqual(x.juego,'tetris');assert.notEqual(x.tipo,'sitio');}
 const conGenero=todas.filter(x=>x.genero===e.genero&&x.id!==e.id&&x.juego!=='tetris'&&x.tipo!=='sitio');
 if(conGenero.length) assert.equal(l[0].genero,e.genero);
 const bb=todas.find(x=>x.id==='bbtan');
 assert.ok(!F.parecidos(bb,todas).some(x=>x.id==='bbtan'));
});

test('al invitado no se le ofrece lo que le pide cuenta',()=>{
 for(const e of todas){
  const l=F.parecidos(e,todas,{puede:x=>!S.bloqueado(x,true)});
  assert.ok(l.every(x=>!S.bloqueado(x,true)),e.id);
  assert.ok(l.length>0,e.id);
 }
});
