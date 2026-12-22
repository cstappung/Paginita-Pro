/* PRO TILES (juegos/club/protiles/): el motor es repetible, la partida se
   rehace igual, y el verificador acepta la partida de un bot que toca con
   mano de persona y rechaza cada vía de trampa. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild'),path=require('node:path'),fs=require('node:fs');
const carga=(entry)=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const V=carga('src/juegos/solo/verifica.js');
const VP=carga('src/juegos/solo/verifica/protiles.js');
const D=path.join(__dirname,'../../juegos/club/protiles');
const M=require(path.join(D,'motor.js'));

/* Un bot que toca cada ficha cuando le faltan entre `lo` y `hi` filas para
   el borde (al azar), suelta las largas a veces antes de tiempo, y deja
   escaparse la ficha número `notas`. */
function juega(modo,semilla,u,{notas=300,lo=.4,hi=2.6,igual=false,v=M.PRUEBA_V}={}){
 const E=M.nueva(modo,semilla,u,v),acciones=[];let a=semilla*7+3;
 const azar=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296;};
 let falta=null,suelta=null;
 const golpe=()=>{let t=E.tiles[E.next];if(t.doble&&E.tiles[E.next+1].s===t.s&&azar()<.5)t=E.tiles[E.next+1];   // de una doble, cualquiera de las dos primero
  const dc=t.hold?Math.round(t.len*100*(.5+azar()*.5)):null;
  acciones.push(dc==null?{t:E.t,l:t.lane}:{t:E.t,l:t.lane,dc});M.golpe(E,dc,t.lane);if(t.hold)suelta=E.t+Math.round(azar()*600);falta=null;};
 golpe();
 while(!E.over&&E.t<5e6){
  if(E.hits<notas){
   const t=E.tiles[E.next];
   if(falta==null)falta=igual?1:lo+azar()*(hi-lo);
   if(E.pos>=t.s-falta){golpe();continue;}
  }
  if(E.hold&&suelta!=null&&E.t>=suelta){acciones.push({t:E.t,r:true});M.suelta(E);suelta=null;}
  M.paso(E);
 }
 const ms=E.t*M.TICK_MS;
 return {E,dato:{categoria:'club-protiles-'+modo,puntos:E.score,tiempo:Math.max(1,ms)},
  p:{v,m:modo,s:semilla,u,g:M.codifica(acciones),n:E.t,a:ms+500,w:ms+700}};
}

test('el motor es repetible y cada canción tiene sus fichas',()=>{
 for(const m of M.MODOS){
  const a=M.nueva(m,99,'ana'),b=M.nueva(m,99,'ana'),c=M.nueva(m,99,'beto');
  assert.deepEqual(a.tiles.map(t=>[t.s,t.len,t.lane]),b.tiles.map(t=>[t.s,t.len,t.lane]));
  assert.notDeepEqual(a.tiles.map(t=>t.lane),c.tiles.map(t=>t.lane),'la cuenta cambia los carriles');
  assert.deepEqual(a.tiles.map(t=>[t.s,t.len]),c.tiles.map(t=>[t.s,t.len]),'la melodía es la misma para todos');
  for(let i=1;i<a.tiles.length;i++)assert.notEqual(a.tiles[i].lane,a.tiles[i-1].lane);
 }
 for(const x of [0,.1,.25,1,3,10,50,200])assert.ok(Math.abs(M.expNeg(x)-Math.exp(-x))<=1e-12*Math.max(1,Math.exp(-x))+1e-300,x);
});

test('la partida se rehace igual y el verificador la acepta',async()=>{
 for(const m of ['cristal','despegue','mezcla',...M.NUEVAS.map(S=>S.id)]){
  const {E,dato,p}=juega(m,1234,'ana',{notas:m==='mezcla'?900:250});
  assert.ok(E.over&&E.por==='escape');
  assert.ok(E.score>E.hits,'las largas dan bono');
  const r=M.rehace(m,p.s,p.u,M.decodifica(p.g),p.n);
  assert.equal(r.error,undefined);assert.equal(r.puntos,E.score);
  assert.equal(await V.verificaClub('protiles',dato,p,{uid:'ana'}),null);
 }
 // En la mezcla se pasa a la segunda canción.
 const {E}=juega('mezcla',5,'ana',{notas:900});
 assert.ok(new Set(E.tiles.slice(0,E.next).map(t=>t.S.id)).size>=2);
});

test('versión 2 y 3: la ficha se escapa al salir más de la mitad; la 1 se sigue verificando',async()=>{
 assert.equal(M.PRUEBA_V,4);
 for(const len of [1,2,3,6]){
  const E=M.nueva('cristal',1,'ana');const t={s:10,len};
  E.pos=10+len/2;assert.ok(M.tocable(E,t),'justo en la mitad todavía se toca');
  E.pos=10+len/2+.01;assert.ok(!M.tocable(E,t));
  const E1=M.nueva('cristal',1,'ana',1);E1.pos=10.16;assert.ok(!M.tocable(E1,t),'la versión 1 corta a las 0,15 filas');
 }
 // Las de la versión 2 siguen con sus estribillos de 8 corcheas.
 for(const S of M.SONGS_V2){
  assert.notEqual(S.hook,M.SONGS_V1.find(x=>x.id===S.id).hook,S.id);
  for(const b of S.hookBars)assert.equal(b.reduce((a,n)=>a+n.len,0),8,S.id);
  for(const c of S.cells)assert.equal(c.reduce((a,b)=>a+b,0),8,S.id);
 }
 // Una partida jugada con las versiones 1 y 2 (canciones y regla de entonces) sigue valiendo.
 for(const v of [1,2,3])for(const m of ['calle','mezcla']){
  const {dato,p}=juega(m,99,'ana',{v,notas:m==='mezcla'?900:200});
  assert.equal(p.v,v);
  assert.equal(await V.verificaClub('protiles',dato,p,{uid:'ana'}),null);
  if(v<3)assert.notEqual(await V.verificaClub('protiles',dato,{...p,v:3},{uid:'ana'}),null,'la misma prueba no rehace en la versión 3');
  else assert.equal(await V.verificaClub('protiles',dato,{...p,v:4},{uid:'ana'}),null,'las clásicas y la mezcla no cambiaron en la versión 4');
 }
 const {dato,p}=juega('calle',99,'ana');
 assert.match(await V.verificaClub('protiles',dato,{...p,v:5},{uid:'ana'}),/versión/);
});

test('versión 4: los cinco niveles nuevos, con pista y fichas dobles',async()=>{
 assert.deepEqual(M.NUEVAS.map(S=>S.id),['marea','altiplano','derrape','pixel','vertigo']);
 const ctx={window:{}};new Function('window','document',fs.readFileSync(path.join(D,'escenas.js'),'utf8'))(ctx.window,{});
 const juego=fs.readFileSync(path.join(D,'juego.js'),'utf8');
 for(const S of M.NUEVAS){
  for(const k of [...S.form,...S.loop,...S.mix])assert.ok(S.secs[k.replace(/\+$/,'')],S.id+' '+k);
  let dobles=0,max=0;
  for(const [k,sec] of Object.entries(S.secs))for(const b of sec.bars){
   assert.equal(b.notes.reduce((a,n)=>a+n.len,0),8,S.id+' '+k);
   assert.ok(Number.isInteger(b.pista),S.id+' '+k+' sin compás de la pista');max=Math.max(max,b.pista);
   for(const n of b.notes){assert.ok(n.len>=1);assert.ok(n.midi>=48&&n.midi<=96);
    if(n.doble!=null){dobles++;assert.ok(n.len<(S.hold||M.HOLD),S.id+': una doble no puede ser larga');}}
  }
  assert.ok(dobles>=4,S.id+' casi sin dobles');
  // La pista existe y alcanza para el último compás que se pide (112 kbps → 14 000 bytes por segundo).
  const seg=fs.statSync(path.join(D,'pistas',S.id+'.mp3')).size/14000;
  assert.ok(seg>.24+(max+1)*240/S.bpm-.1,`${S.id}: la pista dura ${seg.toFixed(1)} s`);
  if(S.voz!=='chip'){assert.ok(fs.existsSync(path.join(D,'pistas',S.voz+'.wav')),S.voz);assert.match(juego,new RegExp(S.voz+': \\{ midi'));}
  const e=ctx.window.ProTilesEscenas[S.id];
  assert.ok(e&&e.pinta&&e.ficha&&e.chispa.length===4,S.id+' sin escenario');
  for(const k of ['bg','paper','card','ink','ink2','mut','line','bar','lane','ghost','coral','coral2','red','ficha','sobre','velo','tecla','acTxt'])assert.ok(e.tema[k],S.id+' sin '+k);
  // Las dos fichas de una doble van juntas, en carriles distintos y lejos de la anterior.
  const E=M.nueva(S.id,77,'ana');while(E.tiles.length<900){E.next=E.tiles.length;M.asegura(E);}
  E.tiles.forEach((t,i)=>{const u=E.tiles[i+1];if(t.doble&&u&&u.s===t.s){assert.notEqual(t.lane,u.lane);const a=E.tiles[i-1];if(a)assert.ok(a.lane!==t.lane&&a.lane!==u.lane);}});
  assert.ok(E.evq.some(x=>x.grano!=null)&&E.evq.filter(x=>x.perc||x.notes).every(x=>x.resp),'el acompañamiento de siempre es solo respaldo');
  // Antes de la versión 4 no existían.
  const {dato,p}=juega(S.id,31,'ana',{notas:60});
  assert.equal(await V.verificaClub('protiles',dato,p,{uid:'ana'}),null);
  assert.match(await V.verificaClub('protiles',dato,{...p,v:3},{uid:'ana'}),/no tiene ese modo/);
 }
 // Tocar solo una de las dos termina la partida; al revés vale igual.
 const E=M.nueva('marea',5,'ana');M.golpe(E,300,E.tiles[0].lane);
 while(!E.tiles[E.next].doble){E.pos=E.tiles[E.next].s;M.golpe(E,100,E.tiles[E.next].lane);}
 const [a,b]=[E.tiles[E.next],E.tiles[E.next+1]];E.pos=a.s-1;
 assert.equal(M.apunta(E,b.lane),b);assert.equal(M.golpe(E,null,b.lane).tile,b);assert.equal(E.tiles[E.next],a);
 while(!E.over)M.paso(E);
 assert.equal(E.por,'escape');
 // La mezcla sigue siendo la de las ocho clásicas.
 const X=M.nueva('mezcla',5,'ana');while(X.tiles.length<2500){X.next=X.tiles.length;M.asegura(X);}
 assert.deepEqual([...new Set(X.tiles.map(t=>t.S.id))],M.SONGS.map(S=>S.id));
});


test('versión 3: las ocho canciones transcritas',()=>{
 assert.deepEqual(M.SONGS.map(S=>S.id),M.SONGS_V2.map(S=>S.id),'mismos ids: de ellos cuelgan las tablas y los logros');
 for(const S of M.SONGS){
  assert.ok(S.form.length&&S.loop.length&&S.mix.length,S.id);
  for(const k of [...S.form,...S.loop,...S.mix])assert.ok(S.secs[k.replace(/\+$/,'')],S.id+' '+k);
  for(const [k,sec] of Object.entries(S.secs))for(const b of sec.bars){
   // Cada compás suma 8 filas y ninguna ficha mide menos de una fila.
   assert.equal(b.notes.reduce((a,n)=>a+n.len,0),8,S.id+' '+k);
   for(const n of b.notes){assert.ok(n.len>=1,S.id+' '+k);assert.ok(n.midi>=48&&n.midi<=96,S.id+' '+k);}
   for(const c of b.chords)assert.ok(c.tonos&&c.pc>=0&&c.pc<12);
  }
 }
 // La canción no se compone: después de la primera pasada se repite el loop tal cual.
 const E=M.nueva('latido',1,'ana');while(E.tiles.length<1200){E.next=E.tiles.length;M.asegura(E);}
 const S=E.tiles[0].S,primera=[...S.form].reduce((a,k)=>a+S.secs[k].bars.length*8,0),vuelta=S.loop.reduce((a,k)=>a+S.secs[k.replace('+','')].bars.length*8,0);
 const notas=a=>E.tiles.filter(t=>t.s>=a+1&&t.s<a+1+vuelta).map(t=>[t.s-a,t.len]);
 assert.deepEqual(notas(primera),notas(primera+vuelta),'cada vuelta tiene las mismas fichas');
 const alto=a=>E.tiles.filter(t=>t.s>=a+1&&t.s<a+1+vuelta).map(t=>t.midis[0]);
 assert.notDeepEqual(alto(primera),alto(primera+vuelta),'y cada dos vueltas el estribillo sube un tono');
});

test('rechaza cada trampa',async()=>{
 const {dato,p}=juega('verano',777,'ana');
 const mal=async(d,q,re)=>{const m=await V.verificaClub("protiles",d,q,{uid:"ana"});assert.notEqual(m,null);if(re)assert.match(m,re);};
 await mal({...dato,puntos:dato.puntos+1},p,/suma/);
 await mal({...dato,categoria:'club-protiles-calle'},p);
 await mal({...dato,categoria:'club-protiles-nada'},p);
 await mal(dato,{...p,u:'beto'});
 await mal(dato,{...p,s:p.s+1},/carril/);
 await mal(dato,{...p,u:'ana',s:p.s^7},/carril/);
 await mal({...dato,tiempo:dato.tiempo+4},p);
 await mal(dato,{...p,x:1},/sintéticos/);
 await mal(dato,{...p,w:p.a*2},/velocidad del juego/);
 await mal(dato,{...p,a:1000,w:1000},/reloj/);
 await mal(dato,{...p,g:'zz!'});
 // Una nota tocada antes de que su ficha asome.
 // (las 20 primeras en el tick 0: la vigésima está muy por encima de la pantalla).
 const ac=M.decodifica(p.g).map((x,i)=>i<20?{...x,t:0}:x);
 await mal(dato,{...p,g:M.codifica(ac)},/no estaba en pantalla/);
 // Declarar que la partida siguió viva más allá de cuando se escapó la ficha.
 await mal({...dato,tiempo:(p.n+50)*M.TICK_MS},{...p,n:p.n+50},/termina/);
 await mal(dato,undefined);
 // Una prueba copiada de otra cuenta no vale.
 const b=juega('verano',777,'beto');
 await mal({...b.dato},b.p);
});

test('la mano: un programa toca siempre a la misma altura',async()=>{
 const {dato,p}=juega('neon',4242,'ana',{igual:true});
 assert.match(await V.verificaClub('protiles',dato,p,{uid:'ana'}),/programa/);
});

test('sospecha de lo imposible',()=>{
 assert.equal(VP.sospecha('club-protiles-cristal',{puntos:5000,tiempo:600000}),null);
 assert.notEqual(VP.sospecha('club-protiles-mezcla',{puntos:2000000,tiempo:1e9}),null);
 assert.equal(VP.sospecha('club-otro-puntos',{puntos:5}),null);
});

test('resultadoClub: las catorce tablas, el tope y ms enteros',()=>{
 const {resultadoClub,categoriaClub}=carga('src/juegos/solo/club-datos.js');
 for(const m of M.MODOS)assert.ok(categoriaClub('protiles','club-protiles-'+m),m);
 assert.equal(M.MODOS.length,14);
 assert.ok(!categoriaClub('protiles','club-protiles-puntos'));
 assert.ok(resultadoClub('protiles',{categoria:'club-protiles-calle',puntos:1200,tiempo:61236,partida:'abc'}));
 assert.equal(resultadoClub('protiles',{categoria:'club-protiles-calle',puntos:1200,tiempo:61234.7,partida:'abc'}),null);
 assert.equal(resultadoClub('protiles',{categoria:'club-protiles-calle',puntos:1000001,tiempo:5000,partida:'abc'}),null);
});

test('las versiones, el juego y las reglas',()=>{
 const html=fs.readFileSync(path.join(D,'index.html'),'utf8');
 assert.match(html,/motor\.js\?v=protiles-\d+/);assert.match(html,/juego\.js\?v=protiles-\d+/);assert.match(html,/estilo\.css\?v=protiles-\d+/);
 assert.match(html,/elevenlabs\.io/,'la música de los niveles nuevos lleva su crédito');
 assert.match(html,/Salamander Grand Piano/,'el crédito del piano (CC BY 3.0) es obligatorio');
 assert.doesNotMatch(html,/<footer/,'conexion.css oculta los footer dentro de Juegos: el crédito no se vería');
 const js=fs.readFileSync(path.join(D,'juego.js'),'utf8');
 assert.match(js,/Club\.result\(/);
 assert.doesNotMatch(fs.readFileSync(path.join(D,'motor.js'),'utf8'),/Math\.(random|exp|pow|sin|cos)\(/);
 const reglas=fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8');
 assert.equal((reglas.match(/club-protiles-\(cristal\|medianoche\|calle\|verano\|neon\|latido\|estrellas\|despegue\|marea\|altiplano\|derrape\|pixel\|vertigo\|mezcla\)/g)||[]).length,3,'soloRanks, su tope y soloPruebas');
 assert.match(reglas,/\|trigon\|protiles\|/,'clubJugadas');
});

test('ajustes, paletas, pantalla completa y ancho en el celular',()=>{
 const html=fs.readFileSync(path.join(D,'index.html'),'utf8'),js=fs.readFileSync(path.join(D,'juego.js'),'utf8'),css=fs.readFileSync(path.join(D,'estilo.css'),'utf8');
 for(const id of ['bAjustes','pAjustes','ajustes','ajTeclas','ajTemas','ajReset','ajListo','bFull','pFull'])assert.match(html,new RegExp(`id="${id}"`),id);
 const temas=/const TEMAS = \{([\s\S]*?)\n\};/.exec(js)[1];
 assert.deepEqual([...temas.matchAll(/^\s+(\w+):\s+\{ nombre/mg)].map(m=>m[1]),['clasico','medianoche','menta','atardecer','neon'],'cinco paletas');
 for(const k of ['bg','paper','card','ink','ficha','sobre','coral','lane','acTxt'])assert.equal((temas.match(new RegExp(`\\b${k}: '`,'g'))||[]).length,5,k+' en cada paleta');
 assert.match(js,/requestFullscreen/);assert.match(js,/carrilDe\(e\.code\)/);
 assert.match(css,/:is\(html\.club-inm,html\.pt-pc\) \.layout\{[^}]*align-items:stretch/,'la caja se estira a lo ancho del celular');
});
