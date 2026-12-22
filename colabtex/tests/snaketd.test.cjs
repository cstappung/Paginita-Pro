/* Snake Club 3D (juegos/club/snaketd/): las tres islas son justas, el salto
   hace lo que dice el manual, el motor es repetible y el verificador acepta
   la partida de un robot torpe y rechaza cada vía de trampa. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild'),path=require('node:path'),fs=require('node:fs');
const carga=(entry)=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const V=carga('src/juegos/solo/verifica.js');
const VS=carga('src/juegos/solo/verifica/snaketd.js');
const D=path.join(__dirname,'../../juegos/club/snaketd');
const M=require(path.join(D,'motor.js'));
const cat=(m,t)=>`club-snaketd-${m}-${t}`;

/* Una isla lisa para probar una sola cosa: sin agua, árboles ni bloques, y la fruta lejos. */
function liso(op={}){
 const E=M.nueva({modo:'isla',tam:'mediano',semilla:5,cuenta:'a',...op});
 E.mapa.t=E.mapa.t.map(()=>M.PISO);E.h=E.h.map(()=>0);E.mapa.h=E.h.slice();E.mapa.portales={};
 E.cuerpo=[0,1,2,3].map(i=>({x:8-i,y:10,z:0}));E.fruta={x:0,y:0,z:0,alto:0,vuela:false};
 return E;
}
const casilla=(E,x,y,t,h=0)=>{E.mapa.t[y*E.n+x]=t;E.h[y*E.n+x]=h;};
const pasos=(E,n)=>{const out=[];for(let i=0;i<n;i++){M.paso(E);out.push(E.cuerpo[0].z);}return out;};

/* Un robot que mira unos pasos adelante. `torpe`: cada cuánto se equivoca de camino. */
const copia=E=>({...E,h:E.h.slice(),cuerpo:E.cuerpo.slice(),cola:E.cola.slice(),vuelo:E.vuelo&&{...E.vuelo},ev:[],dorada:E.dorada&&{...E.dorada},poder:E.poder&&{...E.poder},extras:E.extras.map(x=>({...x})),rareza:E.rareza&&{...E.rareza},meteoros:E.meteoros.map(x=>({...x})),marcas:E.marcas.slice(),rival:E.rival&&{...E.rival,c:E.rival.c.slice()}});
function vive(E,d){
 if(E.estado!=='jugando')return E.causa==='lleno';if(!d)return true;
 for(const g of [0,1,3])for(const j of [0,1]){if(j&&E.vuelo)continue;const C=copia(E);if(g)M.entrada(C,(C.dir+g)%4);if(j)M.entrada(C,4);M.paso(C);if(vive(C,d-1))return true;}
 return false;
}
function juega(conf,max=1600,torpe=.12){
 const E=M.nueva(conf),jug=[];let ult=0,a=conf.semilla+1;
 const az=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296;};
 const pide=c=>{if(M.entrada(E,c)){jug.push([E.tick-ult,c,'k']);ult=E.tick;}};
 while(E.estado==='jugando'&&E.tick<max){
  const op=[];
  for(const g of [0,1,3])for(const j of [0,1]){
   if(j&&E.vuelo)continue;
   const C=copia(E),antes=C.frutas;if(g)M.entrada(C,(C.dir+g)%4);if(j)M.entrada(C,4);M.paso(C);if(!vive(C,4))continue;
   const c=C.cuerpo[0],f=E.fruta;
   op.push([(C.frutas>antes?-99:Math.abs(c.x-f.x)+Math.abs(c.y-f.y)+(f.z>c.z?1:0))+j*1.2+(g?.3:0)+az()*(az()<torpe?6:.5),g,j]);
  }
  if(op.length){op.sort((p,q)=>p[0]-q[0]);const [,g,j]=op[0];if(g)pide((E.dir+g)%4);if(j)pide(4);}
  M.paso(E);E.ev.length=0;
 }
 return {E,jug};
}
const prueba=(conf,max,torpe)=>{
 const {E,jug}=juega(conf,max,torpe),t=E.tick*M.PASO_MS;
 return {E,jug,dato:{categoria:cat(conf.modo,conf.tam),puntos:E.puntos,tiempo:t},p:{v:1,m:conf.modo,t:conf.tam,s:conf.semilla,u:conf.cuenta,j:M.codifica(jug),n:E.tick,r:t+60,a:t+20,w:t+90}};
};

test('dos modos, tres islas simétricas y una sola velocidad',()=>{
 assert.deepEqual(M.MODOS,['isla','locura']);assert.deepEqual(M.TAMANOS,['chico','mediano','grande']);
 assert.equal(M.PASO_MS,125);
 for(const tam of M.TAMANOS){
  const m=M.leeMapa(tam),n=m.n,E=M.nueva({tam,semilla:1,cuenta:'a'});
  assert.equal(m.t.length,n*n);
  for(let i=0;i<n*n;i++){assert.equal(m.t[i],m.t[n*n-1-i],tam+': media vuelta');assert.equal(m.h[i],m.h[n*n-1-i],tam+': alturas');}
  // Se sale con sitio: sin tocar nada, varios pasos rectos no matan.
  for(let i=0;i<6;i++)M.paso(E);assert.equal(E.estado,'jugando',tam+': la salida está despejada');
  // Todo el piso se alcanza andando o saltando un escalón (subir de a uno, bajar lo que sea, 3 de agua).
  const vis=new Set([m.inicio[1]*n+m.inicio[0]]),q=[m.inicio];
  while(q.length){const [x,y]=q.shift(),h=m.h[y*n+x];for(const [dx,dy] of M.DIRS)for(let k=1;k<=4;k++){const X=x+dx*k,Y=y+dy*k,i=Y*n+X;if(X<0||Y<0||X>=n||Y>=n||m.t[i]===M.ARBOL)break;if(m.t[i]===M.AGUA)continue;if(m.h[i]-h<=1&&!vis.has(i)){vis.add(i);q.push([X,Y]);}break;}}
  m.t.forEach((t,i)=>{if(t===M.PISO)assert.ok(vis.has(i),`${tam}: ${i%n},${Math.floor(i/n)} no se alcanza`);});
  for(const [a,b] of Object.entries(m.portales))assert.equal(m.portales[b],+a,tam+': portales de a dos');
 }
 assert.ok(Object.keys(M.leeMapa('grande').portales).length===4);
});

test('el salto: pasa dos casillas y pisa la tercera; cruza tres de agua, no cuatro',()=>{
 const E=liso();assert.equal(M.entrada(E,M.SALTO),true);
 assert.deepEqual(pasos(E,4),[1,1,0,0]);assert.equal(E.saltos,1);
 for(const [ancho,vive] of [[3,true],[4,false]]){
  const A=liso();for(let i=0;i<ancho;i++)casilla(A,9+i,10,M.AGUA);
  M.entrada(A,M.SALTO);pasos(A,4);assert.equal(A.estado==='jugando',vive,ancho+' de agua desde el suelo');
 }
 const agua=liso();casilla(agua,9,10,M.AGUA);M.paso(agua);assert.equal(agua.causa,'agua');
 const borde=liso();for(let i=0;i<40&&borde.estado==='jugando';i++)M.paso(borde);assert.equal(borde.causa,'vacio');
 // Un bloque: de frente mata, con un salto se sube y al bajar no pasa nada. El árbol no se salta.
 const muro=liso();casilla(muro,9,10,M.PISO,1);M.paso(muro);assert.equal(muro.causa,'muro');
 const sube=liso();casilla(sube,9,10,M.PISO,1);M.entrada(sube,M.SALTO);assert.deepEqual(pasos(sube,3).slice(0,1),[1]);assert.equal(sube.estado,'jugando');
 const arbol=liso();casilla(arbol,9,10,M.ARBOL);M.entrada(arbol,M.SALTO);M.paso(arbol);assert.equal(arbol.causa,'arbol');
 const tr=liso();casilla(tr,9,10,M.TRAMPOLIN);assert.deepEqual(pasos(tr,5),[0,1,2,3,3],'el trampolín lanza solo');
});

test('por encima y por debajo del cuerpo no muerde y sube el estilo, que se cobra al comer',()=>{
 const E=liso();E.cuerpo=[{x:8,y:10,z:0},{x:7,y:10,z:0},{x:7,y:11,z:0},{x:8,y:11,z:0},{x:9,y:11,z:0},{x:10,y:11,z:0},{x:10,y:10,z:0},{x:10,y:9,z:0},{x:10,y:8,z:0},{x:10,y:7,z:0},{x:10,y:6,z:0}];
 const F=structuredClone(E);
 M.paso(F);M.paso(F);assert.equal(F.causa,'mordida');
 M.entrada(E,M.SALTO);M.paso(E);M.paso(E);assert.equal(E.estado,'jugando');assert.equal(E.estilo,1);assert.equal(E.puntos,0,'la acrobacia sola no paga');
 E.fruta={x:11,y:10,z:0,alto:0,vuela:false};M.paso(E);assert.equal(E.puntos,M.PTS.fruta+M.ESTILO_PTS);assert.equal(E.estilo,0);assert.equal(E.crece,M.CRECE.mediano);
 // Por debajo de un arco.
 const B=liso();B.cuerpo=[{x:8,y:10,z:0},{x:7,y:10,z:0},{x:7,y:11,z:0},{x:8,y:11,z:0},{x:9,y:11,z:1},{x:9,y:10,z:1},{x:9,y:9,z:0},{x:9,y:8,z:0}];
 M.paso(B);assert.equal(B.estado,'jugando');assert.equal(B.estilo,1);
 // Una fruta que flota solo se come en el aire.
 const A=liso();A.fruta={x:9,y:10,z:1,alto:0,vuela:true};const C=structuredClone(A);
 M.paso(A);assert.equal(A.frutas,0);M.entrada(C,M.SALTO);M.paso(C);assert.equal(C.puntos,M.PTS.voladora);
});

test('las jugadas: nunca media vuelta, dos giros en cola, el salto pedido espera',()=>{
 const E=liso();
 assert.equal(M.entrada(E,1),false,'media vuelta');assert.equal(M.entrada(E,3),false,'la misma');
 assert.equal(M.entrada(E,0),true);assert.equal(M.entrada(E,2),false);assert.equal(M.entrada(E,1),true);assert.equal(M.entrada(E,2),false,'la cola es de dos');
 pasos(E,2);assert.deepEqual([E.cuerpo[0].x,E.cuerpo[0].y],[7,9]);
 const S=liso();M.entrada(S,4);assert.equal(M.entrada(S,4),false,'pedido dos veces en el mismo tic');
 pasos(S,1);assert.equal(M.entrada(S,4),true);pasos(S,2);assert.equal(S.saltos,1);pasos(S,1);assert.equal(S.saltos,2,'el del aire sale al pisar');
});

test('Locura: cada rareza empieza, hace lo suyo y termina',()=>{
 for(const id of M.LISTA_RAREZAS){
  const E=M.nueva({modo:'locura',tam:'grande',semilla:9,cuenta:'a'});M.empiezaRareza(E,id);
  assert.ok(M.activa(E,id),id);E.rareza.t=1;M.paso(E);assert.equal(E.rareza,null,id+': termina');assert.equal(E.rival,null);
 }
 const f=liso({modo:'locura'});f.rareza={id:'fantasma',t:50,total:50};f.cuerpo.push({x:9,y:10,z:0},{x:9,y:9,z:0});M.paso(f);assert.equal(f.estado,'jugando','el fantasma se atraviesa');
 const l=liso({modo:'locura'});l.rareza={id:'luna',t:50,total:50};M.entrada(l,4);assert.deepEqual(pasos(l,4),[1,2,2,2]);
 const m=liso({modo:'locura'});m.meteoros=[{x:9,y:10,t:1}];M.paso(m);assert.equal(m.causa,'meteoro');
 const e=liso({modo:'locura'});e.escudo=true;e.meteoros=[{x:9,y:10,t:1}];M.paso(e);assert.equal(e.estado,'jugando');assert.equal(e.escudo,false);
 // La rival encerrada revienta y paga.
 const r=liso({modo:'locura'});r.rareza={id:'rival',t:90,total:90};r.tick=0;
 r.rival={c:[{x:0,y:0,z:0},{x:0,y:1,z:0}],dir:0,crece:0};casilla(r,1,0,M.AGUA);r.fruta={x:15,y:15,z:0,alto:0,vuela:false};
 M.paso(r);assert.equal(r.rival,null);assert.equal(r.puntos,M.PTS.rival);assert.equal(r.rivales,1);
 // Y en Isla no pasa nada raro.
 const {E}=juega({modo:'isla',tam:'chico',semilla:3,cuenta:'a'},900);assert.equal(E.rarezas,0);assert.equal(E.poder,null);
});

test('el motor es repetible y la cuenta cambia la partida',()=>{
 for(const modo of M.MODOS)for(const tam of M.TAMANOS){
  const conf={modo,tam,semilla:77,cuenta:'ana'},{E,jug}=juega(conf,1000);
  const r=M.rehace(conf,M.decodifica(M.codifica(jug)),E.tick);
  assert.equal(r.error,undefined);assert.equal(r.E.puntos,E.puntos);assert.deepEqual(r.E.cuerpo,E.cuerpo);assert.ok(E.puntos>50,modo+tam+': '+E.puntos);
  if(modo==='locura')assert.ok(E.rarezas>0,tam+': rarezas');
 }
 const a=M.nueva({semilla:1,cuenta:'ana'}),b=M.nueva({semilla:1,cuenta:'beto'});assert.notDeepEqual([a.az,a.fruta],[b.az,b.fruta]);
 assert.equal(M.decodifica('kz5'),null);assert.equal(M.decodifica('k95'),null);assert.deepEqual(M.decodifica(''),[]);
});

test('el verificador acepta una partida honesta y rechaza cada trampa',async()=>{
 const {dato,p}=prueba({modo:'locura',tam:'mediano',semilla:4242,cuenta:'ana'});
 assert.ok(dato.puntos>200,'puntos '+dato.puntos);
 assert.equal(await V.verificaClub('snaketd',dato,p,{uid:'ana'}),null);
 const mal=async(d,q,re)=>{const m=await V.verificaClub('snaketd',d,q,{uid:'ana'});assert.ok(m,'tenía que rechazar: '+re);assert.match(m,re);};
 await mal({...dato,puntos:dato.puntos+5},p,/rehecha hace/);
 await mal({...dato,tiempo:dato.tiempo+1},p,/tiempo declarado/);
 await mal({...dato,categoria:cat('isla','mediano')},p,/otro modo/);
 await mal({...dato,categoria:cat('locura','chico')},p,/otro modo o tamaño/);
 await mal({...dato,categoria:'club-snaketd-zen-chico'},p,/no tiene esa tabla/);
 assert.match(await V.verificaClub('snaketd',dato,p,{uid:'beto'}),/otra cuenta/);
 await mal(dato,{...p,u:'ana',v:9},/otra versión/);
 await mal(dato,{...p,s:-1},/semilla/);
 await mal(dato,{...p,r:10},/reloj/);
 await mal(dato,{...p,w:2*p.a},/velocidad del juego/);
 await mal(dato,{...p,j:p.j.replace(/^k/,'x')},/sintéticos/);
 await mal(dato,{...p,j:p.j+',kz5'},/no se pueden leer/);
 await mal(dato,{...p,j:p.j+',k0zzz'},/no se puede hacer|después del final/);
 await mal({...dato,tiempo:(p.n-40)*125},{...p,n:p.n-40},/después del final|rehecha hace/);
 // La de un invitado vale para quien inicia sesión después.
 const g=prueba({modo:'isla',tam:'chico',semilla:88,cuenta:'invitado'},500);
 assert.equal(await V.verificaClub('snaketd',g.dato,g.p,{uid:'ana'}),null);
});

test('sospecha de las filas guardadas',()=>{
 const c=cat('isla','grande');
 assert.equal(V.juegoDeCategoria(c),'snaketd');
 assert.equal(V.sospechaFila(c,{puntos:3000,tiempo:300000}),null);
 assert.match(V.sospechaFila(c,{puntos:50000,tiempo:60000}),/por segundo/);
 assert.match(V.sospechaFila(c,{puntos:3000,tiempo:300001}),/entero/);
 assert.match(V.sospechaFila(c,{puntos:VS.MAX_PUNTOS+1,tiempo:1e8}),/admite/);
});

test('el Club, las reglas y la página saben de Snake Club 3D',()=>{
 const C=carga('src/juegos/solo/club-datos.js'),reglas=fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8');
 for(const m of M.MODOS)for(const t of M.TAMANOS){
  const c=cat(m,t);assert.ok(C.categoriaClub('snaketd',c),c);
  assert.ok(C.resultadoClub('snaketd',{categoria:c,puntos:120,tiempo:61250,partida:'abc'}));
 }
 assert.equal(C.categoriaClub('snaketd','club-snake-classic-chico'),false);
 assert.equal(C.resultadoClub('snaketd',{categoria:cat('isla','chico'),puntos:VS.MAX_PUNTOS+1,tiempo:5,partida:'abc'}),null);
 assert.equal(reglas.split('|club-snaketd-(isla|locura)-(chico|mediano|grande)|').length-1,2,'soloRanks y soloPruebas');
 assert.match(reglas,/\$juego\.matches\(\/\^\(minas\|snake\|snaketd\|/,'clubJugadas');
 assert.match(reglas,/beginsWith\('club-snaketd-'\)[^?]*\? 1000000 /,'el tope de puntos');
 const html=fs.readFileSync(path.join(D,'index.html'),'utf8');
 const orden=['i18n.js','mando.js','conexion.css','volumen.js','conexion.js','estilo.css','chip.js','temas.js','motor.js','juego.js'].map(f=>html.indexOf(f));
 assert.deepEqual([...orden].sort((a,b)=>a-b),orden,'el orden de carga');assert.ok(orden.every(i=>i>0));
 assert.match(html,/class="scorebar"/,'sitio para el volumen');
 const T=require('../../juegos/audio/temas.js').temas;for(const k of ['snaketd-isla','snaketd-locura','snaketd-fin'])assert.ok(T[k],k);
 for(const k of ['snaketd-isla','snaketd-locura'])assert.equal(60000/T[k].bpm/4,M.PASO_MS,k+': una semicorchea es un paso');
});
