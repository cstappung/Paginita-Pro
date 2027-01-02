/* PRO TAMAGO GAME (juegos/club/tamago/): el motor es repetible, la prueba se
   codifica y el verificador acepta lo jugado y rechaza lo inventado. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../../juegos/club/tamago/motor.js');
const esbuild=require('esbuild');
// Empaqueta el verificador (es un módulo ES) para poder cargarlo desde la prueba.
const carga=entry=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const V=carga('src/juegos/solo/verifica/tamago.js');
const CAT='club-tamago-puntos';

// Un robot que suelta al azar hasta `max` huevos y anota sus jugadas.
function juega(semilla,u,max=60){
 const E=M.nueva(semilla,u),J=[],r=M.rng(semilla+1);
 while(!E.fin&&(E.k<max||E.paso<E.listoEn+60)){
  if(E.k<max&&E.paso>=E.listoEn+10){const[a,b]=M.rango(E.actual),x=Math.round(a+r()*(b-a)),p=E.paso;assert.ok(M.suelta(E,x));J.push([p,x]);
   if(E.k===20&&E.cargas){const q=E.paso;if(M.sacude(E))J.push([q,-1]);}}
  M.paso(E);
 }
 const ms=Math.round(E.paso*1000/60);
 return {E,J,p:{v:1,s:semilla,u,j:M.codifica(J),n:E.paso,a:ms+500,w:ms+500,fin:E.fin},d:{categoria:CAT,uid:u,puntos:E.puntos,tiempo:ms}};
}

test('la misma semilla y jugadas dan la misma partida',()=>{
 const a=juega(7,'ana');
 const r=M.rehace(7,'ana',M.decodifica(a.p.j),a.p.n);
 assert.equal(r.error,undefined);
 assert.deepEqual(r.E.cuerpos.map(o=>[o.t,o.x,o.y]),a.E.cuerpos.map(o=>[o.t,o.x,o.y]));
 assert.equal(r.E.puntos,a.E.puntos);
 assert.ok(a.E.puntos>0&&a.E.fusiones>10);
});
test('ningún huevo se sale del nido ni se pone raro',()=>{
 const {E}=juega(99,'x',150);
 for(const o of E.cuerpos){
  assert.ok(Number.isFinite(o.x)&&Number.isFinite(o.y)&&Number.isFinite(o.c));
  assert.ok(o.x>0&&o.x<M.ANCHO&&o.y<M.ALTO+2,`fuera: ${o.x},${o.y}`);
 }
});
test('el verificador acepta lo jugado y rechaza lo inventado',async()=>{
 const {p,d}=juega(5,'ana');
 assert.equal(await V.verifica(d,p,{uid:'ana'}),null);
 const mal=async(dato,prueba,ctx={uid:'ana'})=>assert.notEqual(await V.verifica(dato,prueba,ctx),null);
 await mal({...d,puntos:d.puntos+1},p);
 await mal({...d,tiempo:d.tiempo-100},p);
 await mal(d,p,{uid:'otra'});
 await mal(d,{...p,s:p.s+1});
 await mal(d,{...p,a:100,w:100});               // el motor corrió más que el reloj
 await mal(d,{...p,j:'0.x0,0.x0'});             // dos huevos en el mismo instante
});
test('las jugadas se codifican ida y vuelta',()=>{
 const J=[[0,40],[27,-1],[900,399]];
 assert.deepEqual(M.decodifica(M.codifica(J)),J);
 assert.equal(M.decodifica('zzz'),null);
});
