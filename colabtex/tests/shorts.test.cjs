/* Los videos verticales del panel (shorts-datos.js, shorts-escena.js): el
   tramo que entra, el orden de los récords y que cada juego se pinta en la
   caja de 1080 × 1920 sin salirse ni decir el nombre si no se pidió. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild'),fs=require('node:fs');
const carga=entry=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const D=carga('src/juegos/shorts-datos.js'),E=carga('src/juegos/shorts-escena.js');

test('El video muestra el final de la partida y dura lo pedido',()=>{
  const g=D.guion({dur:200000,segundos:30,vel:1});
  assert.equal(g.ini,170000);assert.equal(g.jugado,30000);assert.equal(g.total,30000+D.QUIETO+D.CIERRE);
  assert.equal(D.instante(g,0).juego,170000);assert.equal(D.instante(g,g.total).juego,200000);
  assert.equal(D.instante(g,g.jugado+D.QUIETO).cierre,0);assert.equal(D.instante(g,g.total).cierre,1);
});
test('A más velocidad entra más partida, y una corta entra entera',()=>{
  assert.equal(D.guion({dur:200000,segundos:30,vel:4}).ini,80000);
  const c=D.guion({dur:8000,segundos:30,vel:1});
  assert.equal(c.ini,0);assert.equal(c.jugado,8000);assert.equal(c.tope,0);
});
test('Se puede partir en otro momento, sin pasarse del final',()=>{
  const g=D.guion({dur:200000,segundos:30,vel:1,desde:5000});
  assert.equal(g.ini,5000);assert.equal(g.quieto,0,'si no llega al final no hay cuadro quieto');
  assert.equal(D.guion({dur:200000,segundos:30,vel:1,desde:1e9}).ini,170000);
});
test('Ningún video pasa de los tres minutos de los Shorts',()=>{
  for(const s of D.DURACIONES)for(const vel of D.VELOCIDADES)assert.ok(D.guion({dur:36e5,segundos:s,vel}).total<180000);
});
test('Los récords salen en orden, sin vetados ni filas sin partida',()=>{
  const f=(puntos,tiempo,partida='x')=>({puntos,tiempo,partida,nombre:'n'});
  const l=D.mejores({a:f(1,500),b:f(9,900),c:f(9,300),v:f(99,1),s:f(50,1,'')},{v:{at:1}});
  assert.deepEqual(l.map(x=>x.uid),['c','b','a']);assert.deepEqual(l.map(x=>x.puesto),[1,2,3]);
});
test('Cada tabla tiene su juego en repeticion.js y su frase',()=>{
  const src=fs.readFileSync('src/juegos/repeticion.js','utf8'),fab=/const FABRICAS = \{([^}]*)\}/.exec(src)[1];
  for(const t of D.TABLAS){assert.ok(fab.includes(t.juego+':'),t.juego);assert.ok(D.POR_JUEGO[t.juego].frase.length<=D.FRASE_MAX);assert.ok(D.VELOCIDADES.includes(D.POR_JUEGO[t.juego].vel));}
  assert.equal(new Set(D.TABLAS.map(t=>t.cat)).size,D.TABLAS.length);
});
test('El nombre del archivo no lleva tildes ni signos',()=>{
  assert.equal(D.nombreArchivo(D.tablaDe('club-bbtan-rondas'),{puntos:412,tiempo:1}),'paginita-pro-bbtan-ronda-412.mp4');
});

function lienzo(){
  const textos=[];
  const g={addColorStop(){}};
  const base={textos,font:'10px x',measureText(t){return {width:String(t).length*(parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)[1])*.5)};},
    fillText(t,x,y){textos.push({t:String(t),x,y});},createLinearGradient:()=>g,createRadialGradient:()=>g};
  return new Proxy(base,{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true;}});
}
test('La escena: la partida cabe en su caja y el nombre solo sale si se pide',()=>{
  for(const aspecto of [.45,1,1.6]){
    let caja=null;
    const repro={aspecto,en(){},pinta(c,w,h){caja={w,h};}};
    const guion=D.guion({dur:60000,segundos:15,vel:1});
    const d={repro,guion,juego:'bbtan',titulo:'BBTAN',modo:'Rondas',frase:'una frase bastante larga para que tenga que partirse en dos renglones',marca:'ronda 41',puesto:1,nombre:'',logo:null};
    const c=lienzo();E.pintaVideo(c,d,1000);
    assert.ok(caja.w<=E.ANCHO&&caja.h<=960.01);assert.ok(Math.abs(caja.h/caja.w-aspecto)<1e-9);
    assert.ok(c.textos.every(x=>x.y>=150&&x.y<=1600),'lo escrito queda fuera de la franja que tapan las redes');
    assert.ok(!c.textos.some(x=>/Jugado por/.test(x.t)));
    const n=lienzo();E.pintaVideo(n,{...d,nombre:'Ana'},1000);
    assert.ok(n.textos.some(x=>x.t==='Jugado por Ana'));
    const f=lienzo();E.pintaVideo(f,d,guion.total);
    assert.ok(f.textos.some(x=>x.t==='paginita-pro.cl'));
  }
});
