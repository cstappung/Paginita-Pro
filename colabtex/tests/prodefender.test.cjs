/* PRO DEFENDER (juegos/club/prodefender/): el motor es repetible, la
   Grabadora y rehace() dan la misma partida (también con recargas y
   reintentos, y con la caché de rondas), el verificador del club la acepta
   y rechaza las trampas, y las monedas son las que pidió el dueño: 20 × el
   número del reino por cada ronda nueva del récord. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild'),path=require('node:path'),fs=require('node:fs');
const carga=(entry)=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const D=path.join(__dirname,'../../juegos/club/prodefender/js/');
for(const f of ['data/enemies.js','data/towers.js','data/levels.js','data/quinta.js','engine.js','quinta.js'])require(D+f);
const P=require(D+'prueba.js'),PD=globalThis.PD;
const V=carga('src/juegos/solo/verifica.js');
const C=carga('src/juegos/solo/club-datos.js');
const M=carga('src/juegos/monedas.js');

/* Un bot sencillo que coloca y mejora torres al azar (con su propio azar,
   fijo), espera un poco entre rondas y a veces sale y reanuda la partida. */
function juega(li,u,rondas,{semilla=7,recargas=true}={}){
 let a=semilla;const azar=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296;};
 const ids=PD.towersFor(li);
 const turno=G=>{const g=G.game;
  for(let k=0;k<30;k++){
   let mejor=null,costo=Infinity;
   for(const t of g.towers)for(const p of [0,1]){if(!g.canUpgrade(t,p))continue;const c=g.upgradeCost(t,p);if(c<costo){costo=c;mejor=[t,p];}}
   const ty=ids[(k*7+g.towers.length)%ids.length];
   if(g.towers.length<30&&g.money>=PD.TOWERS[ty].cost&&(g.towers.length<6||azar()<0.4)){for(let q=0;q<200;q++)if(G.colocar(ty,30+azar()*940,30+azar()*580))break;}
   else if(mejor&&g.money>=costo)G.mejorar(mejor[0],mejor[1]);else break;
  }
  if(g.towers.length&&azar()<0.3)G.modo(g.towers[0],P.MODOS[Math.floor(azar()*4)]);
 };
 const reanuda=G=>new P.Grabadora(li,u,JSON.parse(JSON.stringify(G.guardado())));
 let G=new P.Grabadora(li,u,null),reintentos=0;const pruebas=[];
 while(G.game.round<rondas){
  if(G.game.pactoPendiente())G.pacto(3);   // los que lo tienen: sin pacto
  if(G.game.over){if(G.game.continues<1)break;G=reanuda(G);reintentos++;continue;}
  for(let i=Math.floor(azar()*240);i>0;i--)G.tick();
  turno(G);
  if(recargas&&azar()<0.15)G=reanuda(G);
  G.ronda();
  while(G.game.active&&!G.game.over){G.tick();if(recargas&&azar()<0.0004){G=reanuda(G);break;}}
  if(!G.game.active&&!G.game.over)pruebas.push({ronda:G.game.round,tiempo:G.tiempo(),p:JSON.parse(JSON.stringify(G.prueba()))});
 }
 return {G,pruebas,reintentos};
}

test('el motor es repetible: misma semilla y mismas acciones, misma partida',()=>{
 const corre=s=>{const g=new PD.Game(0,null,s);g.place('espinas',300,170);g.place('espinas',180,240);g.startRound();for(let i=0;i<4000&&g.active;i++)g.update(P.STEP);return JSON.stringify(g.snapshot())+g.rs;};
 assert.equal(corre(42),corre(42));
 const g=new PD.Game(0,null,1);assert.ok(Math.abs(g.rnd()-new PD.Game(0,null,1).rnd())<1e-15);
 const fuente=fs.readFileSync(D+'engine.js','utf8');
 assert.equal((fuente.match(/Math\.random\(\)/g)||[]).length,1,'el motor solo usa Math.random para una semilla por defecto (la demo del menú)');
});

test('repite() avanza la misma partida de a un paso, con recargas y todo',()=>{
 const {pruebas}=juega(0,'uidA',8),x=pruebas[pruebas.length-1],R=P.repite(x.p);
 let n=0;while(R.paso())n++;
 assert.equal(n,R.total);assert.equal(R.game.round,x.ronda);assert.equal(Math.round(n*1000/60),x.tiempo);
 assert.throws(()=>P.repite({...x.p,ve:-1}),/otra versión/);
});

test('la Grabadora y rehace() dan la misma ronda y el mismo tiempo, con y sin caché',()=>{
 const {G,pruebas}=juega(0,'uidA',12);
 assert.ok(G.game.round>=12,'el bot llega a la ronda 12');
 assert.ok(G.j.some(j=>j[1]===5),'hubo al menos una recarga');
 const ultima=pruebas[pruebas.length-1];
 const r=P.rehace(ultima.p,'uidA');
 assert.equal(r.ronda,ultima.ronda);assert.equal(r.tiempo,ultima.tiempo);
 const cache=new Map();
 for(const x of pruebas){const r=P.rehace(x.p,'uidA',cache);assert.equal(r.ronda,x.ronda);assert.equal(r.tiempo,x.tiempo);}
 assert.ok(JSON.stringify(ultima.p).length<200000,'la prueba cabe en soloPruebas');
 const run=G.guardado();assert.equal(run.pr.ve,P.VERSION,'la partida guardada lleva la versión (main.js descarta las que no)');assert.equal(run.snap.round,G.game.round);
});

test('reintentar una ronda perdida gasta un reintento y se rehace igual',()=>{
 // Sin torres el Vacío se pierde enseguida: tres reintentos y fin.
 let G=new P.Grabadora(4,'uidB',null);const vistas=[];
 while(true){
  G.ronda();while(G.game.active&&!G.game.over)G.tick();
  if(!G.game.over){vistas.push({r:G.game.round,p:JSON.parse(JSON.stringify(G.prueba())),t:G.tiempo()});continue;}
  if(G.game.continues<1)break;
  const run=JSON.parse(JSON.stringify(G.guardado()));assert.equal(run.pr.c,1);
  G=new P.Grabadora(4,'uidB',run);
  assert.equal(G.game.continues,run.snap.continues-1);
  vistas.push({r:G.game.round,p:JSON.parse(JSON.stringify(G.prueba())),t:G.tiempo()});
 }
 assert.equal(G.j.filter(j=>j[1]===5&&j[2]===1).length,3,'tres reintentos');
 const cache=new Map();
 for(const v of vistas){const r=P.rehace(v.p,'uidB',cache);assert.equal(r.ronda,v.r);assert.equal(r.tiempo,v.t);assert.deepEqual(P.rehace(v.p,'uidB'),r);}
 // Un cuarto reintento no existe.
 const p=JSON.parse(JSON.stringify(vistas[vistas.length-1].p));p.j.push([p.k,5,1]);
 assert.throws(()=>P.rehace(p,'uidB'),/reintento sin reintentos|recarga/);
});

test('el verificador del club acepta la partida y rechaza cada trampa',async()=>{
 const {pruebas}=juega(1,'uidC',8,{semilla:11});
 const x=pruebas[pruebas.length-1];
 const dato={categoria:'club-prodefender-dunas',puntos:x.ronda,tiempo:x.tiempo,partida:'p1'};
 assert.equal(await V.verificaClub('prodefender',dato,x.p,{uid:'uidC'}),null);
 assert.match(await V.verificaClub('prodefender',{...dato,puntos:x.ronda+1},x.p,{uid:'uidC'}),/llega a la ronda/);
 assert.match(await V.verificaClub('prodefender',{...dato,tiempo:x.tiempo+1},x.p,{uid:'uidC'}),/tiempo/);
 assert.match(await V.verificaClub('prodefender',dato,x.p,{uid:'otra'}),/otra cuenta/);
 assert.match(await V.verificaClub('prodefender',{...dato,categoria:'club-prodefender-prado'},x.p,{uid:'uidC'}),/otro reino/);
 assert.match(await V.verificaClub('prodefender',dato,{...x.p,ve:999},{uid:'uidC'}),/otra versión/);
 // Más oro del que había: una torre cara en la primera jugada no se puede colocar.
 const rica=JSON.parse(JSON.stringify(x.p));rica.j.unshift([0,0,PD.TOWER_ORDER.indexOf('prisma'),500,40]);
 assert.match(await V.verificaClub('prodefender',dato,rica,{uid:'uidC'}),/no se puede rehacer|llega a la ronda/);
 // Esperar entre rondas más de lo que el juego deja.
 const lenta={...x.p,k:x.p.k+P.QUIETO_MAX+5};
 assert.match(await V.verificaClub('prodefender',dato,lenta,{uid:'uidC'}),/espera más/);
 assert.equal(V.sospechaFila('club-prodefender-prado',{puntos:50,tiempo:60000}),'Rondas más cortas de lo que el juego permite.');
 assert.equal(V.sospechaFila('club-prodefender-prado',{puntos:50,tiempo:3000000}),null);
});

test('la prueba se guarda compacta (v: 2): pesa menos, vuelve exacta y el verificador la acepta',async()=>{
 const VP=carga('src/juegos/solo/verifica/prodefender.js');
 const {pruebas}=juega(1,'uidC',8,{semilla:11});
 const x=pruebas[pruebas.length-1];
 assert.ok(x.p.j.some(j=>j[1]===5),'con recargas: el paso vuelve a 0 en cada tramo');
 const c=V.pruebaGuardable('prodefender',x.p);
 assert.equal(c.v,2);assert.equal(typeof c.j,'string');
 assert.deepEqual(VP.expande(c),x.p,'vuelve exacta a la v: 1');
 assert.ok(JSON.stringify(c).length<JSON.stringify(x.p).length*0.6,'pesa menos del 60 %');
 assert.equal(VP.compacta({v:1,ve:4,u:'u',r:0,s:1,j:[[95,0,3,300,170],[140,1,1,0],[300,4]],k:300}).j,'A2n,3,8c,4qB19,1,0E4g','el ejemplo del comentario');
 const dato={categoria:'club-prodefender-dunas',puntos:x.ronda,tiempo:x.tiempo,partida:'p1'};
 assert.equal(await V.verificaClub('prodefender',dato,c,{uid:'uidC'}),null,'la guardada (v: 2) se verifica igual');
 assert.match(await V.verificaClub('prodefender',{...dato,puntos:x.ronda+1},c,{uid:'uidC'}),/llega a la ronda/);
 for(const j of [c.j+'?','E',c.j.replace(/^A/,'Z')])assert.match(await V.verificaClub('prodefender',dato,{...c,j},{uid:'uidC'}),/forma esperada/,j.slice(0,12));
 // lo que no tiene la forma de siempre se guarda como vino, y los demás juegos guardan su prueba tal cual
 const rara={v:1,j:[[1.5,4]]};assert.equal(V.pruebaGuardable('prodefender',rara),rara);
 assert.equal(V.pruebaGuardable('tetris',x.p),x.p);
 assert.equal(V.pruebaGuardable('prodefender',c),c,'compactar dos veces no cambia nada');
 // una sola prueba por cuenta y reino: la regla deja al dueño borrar las suyas, salvo la de su fila
 assert.equal(VP.UNA_PRUEBA,true);
 const w=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8')).rules.soloPruebas.$categoria.$uid.$partida['.write'];
 assert.ok(w.includes("(auth.uid === $uid && !newData.exists() && root.child('soloRanks').child($categoria).child($uid).child('partida').val() !== $partida)"),w);
});

test('el juego manda su récord en cada ronda y reenvía al abrir lo que no confirmó la tabla',()=>{
 const main=fs.readFileSync(D+'main.js','utf8');
 assert.equal((main.match(/CLUB\.result\(/g)||[]).length,1,'un solo envío: manda()');
 assert.match(main,/if \(!prueba\) anota\(li, ev\.round\);[^\n]*\n[^\n]*\n[^\n]*\n\s*if \(!prueba\) manda\(li\);/,'al terminar cada ronda');
 assert.match(main,/for \(const k of Object\.keys\(save\.pend\)\)[^\n]*manda\(\+k\)/,'lo pendiente se manda al abrir');
 assert.match(main,/nube\[li\] >= save\.pend\[li\]\.r\) \{ delete save\.pend\[li\]/,'y se borra cuando la tabla lo tiene');
});

test('las monedas: 20 × reino por ronda del récord, hasta 2000…10000, y solo la diferencia',()=>{
 assert.deepEqual(['prado','dunas','glaciar','caldera','vacio','pantano','cumbres','fosa','engranajes','eclipse','necropolis','esporas','espejos','archipielago','noche','jade','circo','biblioteca','estelar','tiempo','navidad','neon','dulce','estaciones','cartucho'].map(r=>M.monedasProdefender('club-prodefender-'+r,100)),[2000,4000,6000,8000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000,10000]);
 assert.equal(M.monedasProdefender('club-prodefender-noche',42),4200,'la tercera era también paga 100 por ronda');
 assert.equal(M.monedasProdefender('club-prodefender-fosa',37),3700,'la segunda era paga 100 por ronda, como el Vacío');
 assert.equal(M.monedasProdefender('club-prodefender-prado',60),1200);
 assert.equal(M.monedasProdefender('club-prodefender-prado',70)-M.monedasProdefender('club-prodefender-prado',60),200);
 assert.equal(M.monedasProdefender('club-prodefender-prado',150),2000,'pasada la 100 no paga más');
 // En la economía: una fila por reino paga sus rondas (más los logros que da), y no hay pago por partida.
 const uid='u1',fila=n=>({[uid]:{puntos:n,tiempo:1,nombre:'x',partida:'p'}});
 const g=M.ganadoDe(uid,{solo:{'club-prodefender-prado':fila(60),'club-prodefender-vacio':fila(10)}});
 assert.equal(g.partes.records,60*20+10*100);
 assert.ok(!M.JUEGOS_CLUB.includes('prodefender')&&!('prodefender' in M.PAGO_CLUB),'no paga por partida');
 assert.equal(M.NIVEL.prodefender.length,10);
});

test('categorías, topes y reglas de Firebase',()=>{
 for(const r of ['prado','dunas','glaciar','caldera','vacio','pantano','cumbres','fosa','engranajes','eclipse','necropolis','esporas','espejos','archipielago','noche','jade','circo','biblioteca','estelar','tiempo','navidad','neon','dulce','estaciones','cartucho'])assert.ok(C.categoriaClub('prodefender','club-prodefender-'+r),r);
 assert.equal(C.categoriaClub('prodefender','club-prodefender-otro'),false);
 const ok={categoria:'club-prodefender-prado',puntos:100,tiempo:5,partida:'a-b'};
 assert.ok(C.resultadoClub('prodefender',ok));
 assert.equal(C.resultadoClub('prodefender',{...ok,puntos:101}),null);
 assert.equal(V.juegoDeCategoria('club-prodefender-vacio'),'prodefender');
 const reglas=fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8');
 assert.equal((reglas.match(/club-prodefender-\(prado\|dunas\|glaciar\|caldera\|vacio\|pantano\|cumbres\|fosa\|engranajes\|eclipse\|necropolis\|esporas\|espejos\|archipielago\|noche\|jade\|circo\|biblioteca\|estelar\|tiempo\|navidad\|neon\|dulce\|estaciones\|cartucho\)/g)||[]).length,2,'soloRanks y soloPruebas');
 assert.deepEqual(P.REINOS,['prado','dunas','glaciar','caldera','vacio','pantano','cumbres','fosa','engranajes','eclipse','necropolis','esporas','espejos','archipielago','noche','jade','circo','biblioteca','estelar','tiempo','navidad','neon','dulce','estaciones','cartucho'],'prueba.js conoce los veinticinco reinos');
 assert.match(reglas,/beginsWith\('club-prodefender-'\) \|\| newData\.val\(\) <= 100/);
 // El juego carga el mismo motor que el verificador, con el mismo ?v=.
 const html=fs.readFileSync(path.join(D,'../index.html'),'utf8'),trab=fs.readFileSync(D+'verificador.js','utf8'),verif=fs.readFileSync('src/juegos/solo/verifica/prodefender.js','utf8');
 const v=html.match(/js\/engine\.js\?v=(pd-\d+)/)[1];
 for(const f of ['data/enemies.js','data/towers.js','data/levels.js','data/quinta.js','engine.js','quinta.js','prueba.js']){assert.ok(html.includes('js/'+f+'?v='+v),f);assert.ok(trab.includes("'"+f+'?v='+v+"'"),'trabajador '+f);}
 assert.ok(verif.includes('verificador.js?v='+v),'la página abre el trabajador de la misma versión');
});

test('héroes: uno por reino y por partida, sube sus dos caminos y la partida se rehace igual',()=>{
 for(let li=0;li<5;li++){
  const h=PD.heroOf(li);assert.ok(h&&PD.TOWERS[h].hero,'el reino '+li+' tiene héroe');
  const otros=PD.towersFor(li).filter(id=>PD.TOWERS[id].hero);assert.deepEqual(otros,[h],'solo el héroe de su reino');
  assert.ok(PD.ABILITIES[PD.TOWERS[h].base.ability],'su habilidad existe');
 }
 // Una partida con el héroe: se coloca uno, el segundo no, sube 4-4 y lanza su habilidad.
 const G=new P.Grabadora(0,'uidH',null),g=G.game;g.money=1e7;
 // (el oro de más no es una trampa aquí: rehace() no lo sabe, así que la prueba solo compara el motor consigo mismo)
 const h=G.colocar('heroeprado',300,170);assert.ok(h,'se coloca');
 assert.equal(G.colocar('heroeprado',600,330),null,'un segundo héroe no');
 for(let q=0;q<4;q++){assert.ok(G.mejorar(h,0));assert.ok(G.mejorar(h,1));}
 assert.deepEqual(h.tiers,[4,4]);
 const t=G.colocar('espinas',180,240);
 for(const p of [0,0,0,1,1])assert.ok(G.mejorar(t,p));
 assert.equal(g.canUpgrade(t,1),false,'las torres siguen con la regla 4/2');
 let hab=0;
 for(let r=0;r<12;r++){G.ronda();while(g.active&&!g.over){G.tick();for(const e of g.events)if(e.type==='ability'&&e.id==='selva')hab++;g.events.length=0;}}
 assert.ok(hab>0,'Selva Ancestral se lanzó');
 const snap=JSON.stringify(g.snapshot());
 const corre=()=>{const G2=new P.Grabadora(0,'uidH',null);G2.st.s=G.st.s;G2.st.game=new PD.Game(0,null,P.semillaTramo(G.st.s,'uidH',0));G2.game.money=1e7;
  for(const j of G.j){while(G2.paso<j[0])G2.tick();const c=j[1];if(c===0)G2.colocar(PD.TOWER_ORDER[j[2]],j[3],j[4]);else if(c===1)G2.mejorar(G2.game.towers.find(x=>x.id===j[2]),j[3]);else if(c===4)G2.ronda();}
  while(G2.paso<G.paso)G2.tick();return JSON.stringify(G2.game.snapshot());};
 assert.equal(corre(),snap,'misma semilla y mismas jugadas, misma partida (con héroe)');
});

test('huertos rebajados y enemigos con más vida a partir de las primeras rondas',()=>{
 const g=new PD.Game(0,null,3);g.money=1e7;
 const f=g.place('huerto',60,60);assert.ok(f);
 assert.equal(f.s.income,48);
 for(let q=0;q<4;q++)g.upgrade(f,0);
 assert.equal(f.s.income,48+30+72+180+600,'40 % menos que antes (1550 → 930)');
 assert.equal(PD.hpBoost(1),1);assert.equal(PD.hpBoost(25),2);assert.equal(PD.hpBoost(80),2);assert.equal(PD.hpBoost(80,true),1.5);
 g.round=30;g.startRound();for(let i=0;i<120&&!g.enemies.length;i++)g.update(P.STEP);
 const e=g.enemies[0];assert.ok(e);assert.ok(Math.abs(e.maxHp-e.d.hp*PD.hpMult(g.L,31)*2)<1e-6,'vida x2 en la ronda 31');
});

test('rondas altas: grupos de enemigos duros en decenas, no cientos de débiles',()=>{
 for(let li=0;li<5;li++){
  const R=PD.buildRounds(li);let llenos=0,grupos=0;
  for(let r=60;r<=100;r++){const x=R[r-1];if(x.special||x.boss)continue;for(const g of x.groups){grupos++;if(g.n>=160)llenos++;}}
  assert.ok(llenos/grupos<0.1,PD.LEVELS[li].short+': '+llenos+' de '+grupos+' grupos son de 160 o más');
 }
});

test('héroes: mejoras más caras y un nivel 5 de 60000 en un solo camino',()=>{
 for(let li=0;li<5;li++){
  const d=PD.TOWERS[PD.heroOf(li)];
  for(const P5 of d.paths){assert.equal(P5.ups.length,5);assert.equal(P5.ups[4].cost,60000);}
  assert.ok(d.paths.every(P5=>P5.ups[3].cost>=33000),'el nivel 4 cuesta al menos 33000');
 }
 const g=new PD.Game(1,null,5);g.money=1e7;
 const h=g.place('heroedunas',120,330);assert.ok(h);
 for(let q=0;q<4;q++){g.upgrade(h,0);g.upgrade(h,1);}
 assert.deepEqual(h.tiers,[4,4]);
 assert.ok(g.canUpgrade(h,0)&&g.canUpgrade(h,1),'con 4-4 cualquiera de los dos puede ir al 5');
 assert.ok(g.upgrade(h,1));assert.deepEqual(h.tiers,[4,5]);
 assert.equal(g.canUpgrade(h,0),false,'pero solo uno');
 assert.equal(h.s.ampAura,0.45,'el nivel 5 se aplica');
 const t=g.place('espinas',300,170);for(const p of [0,0,0,0])g.upgrade(t,p);
 assert.equal(g.canUpgrade(t,0),false,'las torres siguen llegando solo al 4');
});

test('versión 4: retroceso con tope por torre: nadie vuelve para siempre, pero nadie se vuelve inmune',()=>{
 const g=new PD.Game(1,null,9,4);g.money=1e7;g.active=true;g.queue=[{t:1e9}];
 const h=g.place('heroedunas',120,330);for(let q=0;q<4;q++)g.upgrade(h,1);   // Tormenta Eterna: todo el mapa, 360
 const e=g.spawn('robusto',0,900,1);e.hp=e.maxHp=1e9;
 let atras=0;for(let k=0;k<5;k++){const d0=e.dist;h.abilityCd=0;e.stunImm=0;g.useAbility(h);atras+=d0-e.dist;}
 const tope=PD.KB.torre(e)*1.5;
 assert.ok(atras<=tope+1e-9,'cinco Tormentas devuelven como mucho el tope de esa torre ('+atras+')');
 // la torre que ya gastó su tope no empuja más, pero otra torre sí (antes quedaba inmune)
 const a={id:-10},b={id:-11};
 const f=g.spawn('robusto',0,1500,1);
 let d0=f.dist;for(let k=0;k<20;k++)g.retrocede(f,50,a);
 assert.ok(d0-f.dist<=PD.KB.torre(f)+1e-9,'una torre tiene tope');
 d0=f.dist;g.retrocede(f,50,a);assert.equal(f.dist,d0,'gastado su tope ya no empuja');
 assert.ok(g.retrocede(f,50,b)>0,'otra torre más adelante sigue empujando');
 // y cada empuje rinde menos cuanto más lleva retrocedido
 const x1=g.spawn('robusto',0,1500,1),x2=g.spawn('robusto',0,1500,1);x2.pulled=300;x2.kb={[b.id]:300};
 assert.ok(g.retrocede(x2,40,a)<g.retrocede(x1,40,a),'rinde menos si otras torres ya lo empujaron');
 // los hijos heredan el retroceso ya gastado
 const p=g.spawn('portador',0,800,1);g.retrocede(p,500,a);
 const n0=g.enemies.length;g.kill(p,null);
 const hijos=g.enemies.slice(n0);assert.ok(hijos.length>0);
 assert.ok(hijos.every(c=>c.pulled===p.pulled&&c.kb[a.id]===p.kb[a.id]),'los hijos no empiezan de cero');
 // la Grieta devuelve a cada enemigo una sola vez
 const v=new PD.Game(4,null,9);v.money=1e7;v.active=true;v.queue=[{t:1e9}];
 const n=v.place('heroevacio',250,380);const x=v.spawn('robusto',0,1500,1);x.hp=x.maxHp=1e9;
 n.abilityCd=0;v.useAbility(n);const d1=x.dist;assert.ok(d1<1500);
 n.abilityCd=0;v.useAbility(n);assert.equal(x.dist,d1,'la segunda Grieta ya no lo devuelve');
});

test('pinchos: se tiran en el camino, golpean a los de tierra, se gastan y quedan en la foto',()=>{
 const g=new PD.Game(0,null,3);g.money=1e5;
 assert.equal(g.placeSpikes(5,5),null,'fuera del camino no');
 const p0=g.paths[0].pts[1];
 const sp=g.placeSpikes(p0[0]+3,p0[1]+3);assert.ok(sp,'sobre el camino sí');
 assert.equal(g.placeSpikes(sp.x,sp.y),null,'no dos montones en el mismo lugar');
 assert.ok(g.money===1e5-PD.PINCHOS.costo(1));
 const snap=JSON.parse(JSON.stringify(g.snapshot()));assert.equal(snap.spikes.length,1);
 const g2=new PD.Game(0,snap,3);assert.equal(g2.spikes.length,1);
 g.startRound();let k=0;while(g.active&&k<60*120){g.update(P.STEP);k++;}
 assert.ok(g.spikes.length===0||g.spikes[0].n<PD.PINCHOS.puas,'los enemigos que pasan gastan púas');
});

test('congelar deja al enemigo un segundo sin poder volver a congelarse',()=>{
 const g=new PD.Game(0,null,2);const e=g.spawn('robusto',0,300,1);
 g.applyFreeze(e,1.5);assert.equal(e.frozenT,1.5);
 g.applyFreeze(e,3);assert.equal(e.frozenT,1.5,'no se alarga mientras está congelado');
 for(let i=0;i<120;i++)g.update(P.STEP);   // 2 s: 1.5 congelado + 0.5 de inmunidad
 assert.ok(e.frozenT<=0);g.applyFreeze(e,1);assert.ok(!(e.frozenT>0),'aún inmune: solo se frena');
 for(let i=0;i<40;i++)g.update(P.STEP);
 g.applyFreeze(e,1);assert.ok(e.frozenT>0,'pasado el segundo, se congela otra vez');
});

test('rondas altas: llegan los grandes (supertanques y superglobos) que se abren en otros',()=>{
 for(const id of ['fortaleza','ciudadela','leviatan','zepelin','dirigible','celeste','arca'])assert.ok(PD.ENEMIES[id].big&&PD.ENEMIES[id].children,id);
 assert.ok(['zepelin','dirigible','celeste','arca'].every(id=>PD.ENEMIES[id].flying),'los globos vuelan');
 for(let li=0;li<5;li++){
  const R=PD.buildRounds(li);let grandes=0,total=0,maxN=0;
  for(let r=90;r<=99;r++)for(const g of R[r-1].groups){const t=PD.enemyThreat(g.type)*g.n;total+=t;if(PD.ENEMIES[g.type].big)grandes+=t;maxN=Math.max(maxN,R[r-1].groups.reduce((a,x)=>a+x.n,0));}
  assert.ok(grandes/total>0.6,PD.LEVELS[li].short+': de la 90 a la 99 los grandes son el '+Math.round(100*grandes/total)+' % de la amenaza');
  assert.ok(maxN<450,PD.LEVELS[li].short+': ninguna ronda de la 90 a la 99 manda '+maxN+' enemigos');
  const pool=PD.LEVELS[li].pool.map(p=>p[0]);
  for(const id of ['fortaleza','ciudadela','leviatan','zepelin','dirigible','celeste','arca'])assert.ok(pool.includes(id),PD.LEVELS[li].short+' tiene '+id);
 }
});

/* Segunda era: cinco reinos que se abren a todos uno por día (levels.js `abre`), con
   su tabla y 100 monedas por ronda. Sus mecánicas solo se activan con sus campos: los
   cinco primeros reinos se simulan igual que antes (por eso la prueba sigue en la
   misma VERSION). */
test('segunda era: un reino por día desde el 22 de octubre de 2026, con su tabla, su defensa, su héroe y menos defensas',async()=>{
 assert.equal(PD.PUBLIC_LEVELS,5);
 assert.equal(PD.LEVELS.length,25);
 assert.deepEqual(PD.LEVELS.slice(5,10).map(L=>L.abre),['2026-10-22','2026-10-23','2026-10-24','2026-10-25','2026-10-26']);
 assert.match(PD.diaChile(),/^\d{4}-\d{2}-\d{2}$/);
 for(let li=0;li<5;li++)assert.ok(PD.abierto(li,'2000-01-01'),'los cinco de siempre están siempre abiertos');
 assert.deepEqual([5,6,7,8,9].map(li=>PD.abierto(li,'2026-10-21')),[false,false,false,false,false]);
 assert.deepEqual([5,6,7,8,9].map(li=>PD.abierto(li,'2026-10-22')),[true,false,false,false,false]);
 assert.deepEqual([5,6,7,8,9].map(li=>PD.abierto(li,'2026-10-24')),[true,true,true,false,false]);
 assert.deepEqual([5,6,7,8,9].map(li=>PD.abierto(li,'2026-10-26')),[true,true,true,true,true]);
 let antes=99;
 for(let li=5;li<10;li++){
  const L=PD.LEVELS[li],ids=PD.towersFor(li);
  assert.ok(L.abre&&L.torres,L.short+' tiene su día y vende su lista');
  assert.ok(ids.length<antes,L.short+' vende menos que el anterior ('+ids.length+')');antes=ids.length;
  assert.deepEqual(ids.filter(id=>PD.TOWERS[id].hero),[PD.heroOf(li)],'su héroe');
  assert.ok(ids.some(id=>PD.TOWERS[id].realm===li&&!PD.TOWERS[id].hero),'su defensa nueva');
  assert.ok(PD.ABILITIES[PD.TOWERS[PD.heroOf(li)].base.ability],'la habilidad del héroe existe');
  assert.ok(PD.ENEMIES[L.boss].boss,'su jefe');
  assert.equal(PD.buildRounds(li).length,100);
  // tiene tabla: el verificador la conoce (y rechaza una prueba vacía por su forma, no por la tabla)
  const cat='club-prodefender-'+L.short.toLowerCase();
  assert.equal(P.categoria(li),cat);assert.equal(P.reinoDe(cat),li);
  assert.ok(C.categoriaClub('prodefender',cat),cat);
  assert.equal(V.juegoDeCategoria(cat),'prodefender');
 }
 // los reinos de siempre venden lo mismo que antes (12 clásicas + las de reino + su héroe)
 for(let li=0;li<5;li++)assert.equal(PD.towersFor(li).length,12+2*(li+1)+1);
 // las torres nuevas van al final de TOWER_ORDER (las pruebas guardan el índice)
 assert.equal(PD.TOWER_ORDER.indexOf('heroevacio'),26);
});

test('segunda era: el verificador del club acepta una partida del Pantano y la guarda en su tabla',async()=>{
 const {pruebas}=juega(5,'uidP',6,{semilla:5});
 const x=pruebas[pruebas.length-1];
 const dato={categoria:'club-prodefender-pantano',puntos:x.ronda,tiempo:x.tiempo,partida:'p1'};
 assert.equal(await V.verificaClub('prodefender',dato,x.p,{uid:'uidP'}),null);
 assert.match(await V.verificaClub('prodefender',{...dato,categoria:'club-prodefender-cumbres'},x.p,{uid:'uidP'}),/otro reino/);
});

// coloca `type` en el sitio libre más cercano a (x0, y0)
const ponCerca=(g,type,x0,y0)=>{for(let r=0;r<400;r+=6)for(let a=0;a<6.283;a+=0.35){const t=g.place(type,Math.round(x0+Math.cos(a)*r),Math.round(y0+Math.sin(a)*r));if(t)return t;}return null;};

test('segunda era: la partida de un reino nuevo se repite igual (sus mecánicas usan el azar de la partida)',()=>{
 for(const li of [5,6,7,8,9]){
  const G=new P.Grabadora(li,'uidN',null),g=G.game;g.money=1e7;g.lives=1e9;   // lo que se mide es que se repita, no que se sobreviva (los jefes x20)
  const ids=PD.towersFor(li);
  ids.forEach((id,i)=>{for(let q=0;q<300;q++){const t=G.colocar(id,40+((q*137+i*71)%920),40+((q*251+i*13)%560));if(t){for(const p of [0,0,1,1,0])G.mejorar(t,p);break;}}});
  for(let r=0;r<26&&!g.over;r++){G.ronda();while(g.active&&!g.over)G.tick();}
  assert.ok(g.round>=25,PD.LEVELS[li].short+' llega al jefe de la ronda 25');
  const snap=JSON.stringify(g.snapshot());
  const G2=new P.Grabadora(li,'uidN',null);G2.st.s=G.st.s;G2.st.game=new PD.Game(li,null,P.semillaTramo(G.st.s,'uidN',0));G2.game.money=1e7;G2.game.lives=1e9;
  for(const j of G.j){while(G2.paso<j[0])G2.tick();const c=j[1];if(c===0)G2.colocar(PD.TOWER_ORDER[j[2]],j[3],j[4]);else if(c===1)G2.mejorar(G2.game.towers.find(x=>x.id===j[2]),j[3]);else if(c===4)G2.ronda();}
  while(G2.paso<G.paso)G2.tick();
  assert.equal(JSON.stringify(G2.game.snapshot()),snap,PD.LEVELS[li].short+': misma semilla y mismas jugadas, misma partida');
 }
});

test('segunda era: las mecánicas nuevas de los enemigos',()=>{
 const nuevo=(li)=>{const g=new PD.Game(li,null,3);g.money=1e7;g.active=true;g.queue=[{t:1e9}];return g;};
 // Elemental de Tormenta: la electricidad lo cura
 let g=nuevo(6);let e=g.spawn('tormentoso',0,300,1);e.hp=10;
 assert.equal(g.damage(e,8,'elec',null,{}),0);assert.ok(e.hp>10,'se cura');
 assert.ok(g.damage(e,5,'phys',null,{})>0);
 // Cangrejo: blindaje 14 hasta el sexto golpe
 g=nuevo(7);e=g.spawn('cangrejo',0,300,1);e.hp=e.maxHp=1e6;
 const d1=g.damage(e,20,'phys',null,{});for(let k=0;k<6;k++)g.damage(e,20,'phys',null,{});
 assert.ok(g.damage(e,20,'phys',null,{})>d1*2,'con el caparazón roto entra mucho más');
 // Sapo: salta y en el aire nadie lo toca
 g=nuevo(5);e=g.spawn('sapo',0,100,1);e.hp=e.maxHp=1e6;
 let salto=false;for(let k=0;k<60*8&&!salto;k++){g.update(1/60);if(e.hopping){salto=true;assert.equal(g.damage(e,50,'phys',null,{}),0);}}
 assert.ok(salto,'saltó');
 // Bruma: los que la rodean quedan camuflados para quien no detecta
 g=nuevo(5);const b=g.spawn('bruma',0,400,1);const o=g.spawn('brote',0,410,1);b.hp=b.maxHp=o.hp=o.maxHp=1e6;
 g.update(1/60);
 assert.ok(o.niebla&&!g.canSee({s:{camo:false}},o)&&g.canSee({s:{camo:true}},o),'la niebla camufla');
 // Gárgola: se petrifica (inmune) bajo el 40% una vez
 g=nuevo(6);e=g.spawn('gargola',0,300,1);g.damage(e,e.maxHp*0.7,'arcane',null,{});g.update(1/60);
 assert.ok(e.piedraT>0&&g.damage(e,10,'arcane',null,{})===0,'piedra');
 // Autómata: se adapta al daño que más recibe
 g=nuevo(8);e=g.spawn('automata',0,300,1);e.hp=e.maxHp=1000;
 const a1=g.damage(e,100,'arcane',null,{});g.damage(e,300,'arcane',null,{});
 assert.ok(e.res.arcane&&g.damage(e,100,'arcane',null,{})<a1,'adaptado al arcano');
 // Pararrayos: nada apaga a las torres que cubre
 g=nuevo(6);const rod=ponCerca(g,'pararrayos',520,180),t1=ponCerca(g,'espinas',rod.x+40,rod.y);
 assert.ok(t1&&rod);g.disableTower(t1,3);assert.equal(t1.disabledT,0,'protegida');
 // Rey del Trueno: apaga las torres más caras sin proteger
 g=nuevo(6);const cara=ponCerca(g,'espinas',230,330),media=ponCerca(g,'espinas',780,470),barata=ponCerca(g,'vigia',560,180);cara.spent=9999;media.spent=5000;
 const rey=g.spawn('reyTrueno',0,200,1,2);rey.thT=0;g.update(1/60);
 assert.ok(cara.disabledT>0&&!(barata.disabledT>0),'fulmina la más cara');
 // Kraken: atrapa torres hasta perder un 6% de vida
 g=nuevo(7);const k1=ponCerca(g,'espinas',230,200);const kr=g.spawn('kraken',0,250,1,2);kr.grabT=0;g.update(1/60);
 assert.ok(k1.disabledT>0,'la atrapó');g.damage(kr,kr.maxHp*0.1,'arcane',null,{});g.update(1/60);
 assert.equal(k1.disabledT,0,'la suelta al perder vida');
 // Hidra: le crecen cabezas al perder vida
 g=nuevo(5);const h=g.spawn('hidra',0,300,1,2);const n0=g.enemies.length;
 g.damage(h,h.maxHp*0.3,'arcane',null,{});g.update(1/60);
 assert.equal(g.enemies.filter(x=>x.type==='cabezaHidra').length,3,'tres cabezas');assert.ok(g.enemies.length>n0);
 // Eclipse: a la mitad se parte en el Sol y la Luna
 g=nuevo(9);const ec=g.spawn('eclipse',0,300,1,2);
 g.damage(ec,ec.maxHp*0.6,'arcane',null,{});g.update(1/60);
 assert.ok(ec.dead&&g.enemies.some(x=>x.type==='solGemelo')&&g.enemies.some(x=>x.type==='lunaGemela'),'se partió');
 // Mártir: al morir deja invulnerables a los cercanos
 g=nuevo(9);const m=g.spawn('martir',0,300,1),v=g.spawn('brote',0,310,1);g.kill(m,null);
 assert.ok(v.invulnT>0&&g.damage(v,5,'phys',null,{})===0);
 // Duende: al escaparse se lleva oro
 g=nuevo(5);g.money=1000;g.leak(g.spawn('duende',0,10,1));assert.equal(g.money,940);
});

test('segunda era: las defensas nuevas',()=>{
 const nuevo=(li)=>{const g=new PD.Game(li,null,3);g.money=1e7;g.active=true;g.queue=[{t:1e9}];return g;};
 // Bruja: convierte en sapo (sin blindaje) a los que no son grandes
 let g=nuevo(5);const e=g.spawn('blindado',0,300,1);e.hp=e.maxHp=1e6;
 g.sapifica(e,2,0.25);assert.ok(e.sapoT>0);
 const big=g.spawn('portador',0,300,1);g.sapifica(big,0,0);assert.ok(!(big.sapoT>0),'a los grandes solo con la mejora');
 // Desintegrador: un porcentaje de la vida máxima
 g=nuevo(8);const d=ponCerca(g,'desintegrador',140,260);assert.ok(d);
 const x=g.spawn('robusto',0,1,1);x.hp=x.maxHp=1e5;let n=0;
 while(!d.beams.length&&n++<2000)g.update(1/60);
 const hp0=x.hp;for(let k=0;k<60;k++)g.update(1/60);
 if(d.beams.length)assert.ok(hp0-x.hp>1e5*0.02,'quita más del 2% por segundo');
 // Campanario: repite el daño reciente
 g=nuevo(9);const c=ponCerca(g,'campanario',400,200);const y=g.spawn('robusto',0,1,1);y.hp=y.maxHp=1e6;
 assert.ok(c);y.eco=1000;y.x=c.x+20;y.y=c.y;g.grid.clear();g.grid.add(y);c.cdT=0;g.tBell(c,c.s,1/60);
 assert.ok(1e6-y.hp>=1000*c.s.eco,'eco');
 // Ada: descuenta las mejoras de las torres de su alrededor
 g=nuevo(8);const t=ponCerca(g,'espinas',600,250);const c0=g.upgradeCost(t,0);
 const ada=ponCerca(g,'heroeengranaje',t.x+45,t.y);assert.ok(ada&&Math.hypot(ada.x-t.x,ada.y-t.y)<=ada.s.aura);
 assert.ok(g.upgradeCost(t,0)<c0,'más barata cerca de Ada');
});

/* Tercera era (reinos 11–15): un reino por día desde el 27 de octubre, más difícil, con
   pactos, eventos, el Poder del Reino, héroe a elección y mecánicas nuevas. Todo depende
   de era: 3 o de campos nuevos, así que los diez reinos anteriores se juegan igual. */
const nuevo3=(li,seed)=>{const g=new PD.Game(li,null,seed||3);g.money=1e7;g.active=true;g.queue=[{t:1e9}];g.qi=0;g.hurryT=1e9;g.rt=0;return g;};

test('tercera era: cinco reinos, uno por día del 27 al 31 de octubre, con su tabla y el héroe que se elija',()=>{
 const T=[10,11,12,13,14];
 assert.deepEqual(T.map(li=>PD.LEVELS[li].abre),['2026-10-27','2026-10-28','2026-10-29','2026-10-30','2026-10-31']);
 assert.deepEqual(T.map(li=>PD.abierto(li,'2026-10-26')),[false,false,false,false,false]);
 assert.deepEqual(T.map(li=>PD.abierto(li,'2026-10-29')),[true,true,true,false,false]);
 assert.deepEqual(T.map(li=>P.categoria(li)),['club-prodefender-necropolis','club-prodefender-esporas','club-prodefender-espejos','club-prodefender-archipielago','club-prodefender-noche']);
 for(const li of T){
  const L=PD.LEVELS[li];
  assert.equal(L.era,3);assert.ok(L.diff>PD.LEVELS[9].diff,L.short+' es más difícil que el Eclipse');
  assert.equal(PD.heroesOf(li).length,10,'los diez héroes para elegir');
  assert.ok(PD.ENEMIES[L.boss].boss&&PD.PODERES[L.poder],'jefe y poder');
  const R=PD.buildRounds(li);assert.equal(R.length,100);
  const ev=R.map((x,i)=>x.evento?i+1:0).filter(Boolean);
  assert.deepEqual(ev,[8,13,18,23,28,33,38,43,48,53,58,63,68,73,78,83,88,93,98],'un evento cada cinco rondas');
  for(let i=1;i<R.length;i++)if(R[i].evento&&R[i-5]&&R[i-5].evento)assert.notEqual(R[i].evento,R[i-5].evento,'no dos iguales seguidos');
  for(const [id] of L.pool)assert.ok(PD.ENEMIES[id],id);
  for(const id of L.torres)assert.ok(PD.TOWERS[id],id);
  assert.equal(P.reinoDe(P.categoria(li)),li);
  assert.ok(C.categoriaClub('prodefender',P.categoria(li)));
 }
 // un solo héroe por partida, cualquiera de los diez
 const g=nuevo3(12);let h=null;for(let x=60;x<960&&!h;x+=12)h=g.place('heroeprado',x,320);
 assert.ok(h);for(let x=60;x<960;x+=12)assert.equal(g.place('heroeeclipse',x,560),null);
});

test('tercera era: los pactos se eligen antes de la ronda, se aplican y quedan en la foto',()=>{
 const g=new PD.Game(10,null,5);
 assert.ok(g.pactoPendiente());assert.equal(g.startRound(),false,'sin pacto no arranca');
 const ofs=g.ofertasPacto();assert.equal(ofs.length,3);assert.equal(new Set(ofs.map(p=>p.id)).size,3);
 // cristal: +30% de daño y vender devuelve el 40%
 const i=ofs.findIndex(p=>p.id==='cristal');
 const cual=i>=0?i:0,id=ofs[cual].id;
 const t=g.place('espinas',120,180)||g.place('espinas',200,40);const d0=t.s.dmg;
 assert.ok(g.elegirPacto(cual));assert.ok(!g.pactoPendiente());assert.equal(g.pactos[0].id,id);
 if(id==='cristal'){assert.ok(Math.abs(t.s.dmg-d0*1.3)<1e-9);assert.equal(g.sellValue(t),Math.floor(t.spent*0.4));}
 assert.ok(g.startRound(),'ya arranca');
 // vuelve igual de la foto (y con sus modificadores)
 const g2=new PD.Game(10,JSON.parse(JSON.stringify({...g.snapshot()})),9);
 assert.deepEqual(g2.pactos,g.pactos);assert.deepEqual(g2.mods,g.mods);
 // los pactos ya tomados no se ofrecen otra vez, y rechazarlos también cuenta como decidido
 const h=new PD.Game(10,null,5);h.elegirPacto(3);assert.ok(!h.pactoPendiente());assert.equal(h.pactos[0].id,null);
 h.round=10;assert.ok(h.pactoPendiente());
 const ofs2=h.ofertasPacto();h.pactos.push({r:20,id:ofs2[0].id});h.round=20;assert.ok(!h.ofertasPacto().some(p=>p.id===ofs2[0].id));
 // Ofrenda y Corazón de Sangre: las vidas cambian en el momento
 const k=new PD.Game(14,null,5);k.pactos=[];const vid=k.lives;
 const P1=PD.PACTOS.find(p=>p.id==='ofrenda');k.ofertasPacto=()=>[P1,P1,P1];k.elegirPacto(0);assert.equal(k.lives,Math.round(vid*0.75));
 // Contrato Mercenario: oro ahora y menos bono de ronda
 const m=new PD.Game(11,null,5),P2=PD.PACTOS.find(p=>p.id==='mercenario');m.ofertasPacto=()=>[P2,P2,P2];const o0=m.money;m.elegirPacto(1);
 assert.equal(m.money,o0+P2.oro(0));assert.equal(m.mods.bono,0.7);
 // los reinos de antes no tienen pactos
 assert.ok(!new PD.Game(9,null,1).pactoPendiente());
});

test('tercera era: el Poder del Reino se carga matando y se lanza solo en ronda',()=>{
 for(const li of [10,11,12,13,14]){
  const g=nuevo3(li);g.pactos=[{r:0,id:null}];
  assert.equal(g.lanzarPoder(500,300),false,'vacío no se lanza');
  for(let i=0;i<120&&g.energia<PD.ENERGIA_MAX;i++){const e=g.spawn('brote',0,200,1);g.damage(e,1e9,'arcane',null,{});}
  assert.equal(g.energia,PD.ENERGIA_MAX);
  const e=g.spawn('robusto',0,300,1);e.hp=e.maxHp=1e9;g.update(1/60);
  const hp0=e.hp;assert.ok(g.lanzarPoder(Math.round(e.x),Math.round(e.y)),PD.LEVELS[li].short);
  assert.equal(g.energia,0);
  for(let k=0;k<60;k++)g.update(1/60);
  assert.ok(e.hp<hp0||e.holdT>0||e.slowT>0,PD.LEVELS[li].short+': el poder hace algo');
 }
 const q=new PD.Game(10,null,1);q.energia=100;assert.equal(q.lanzarPoder(500,300),false,'entre rondas no');
});

test('tercera era: la partida se rehace igual con pactos, poderes, eventos y recargas',()=>{
 for(const li of [10,12,14]){
  let a=11+li;const azar=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296;};
  let G=new P.Grabadora(li,'uidT',null);const ids=PD.towersFor(li).filter(id=>!PD.TOWERS[id].hero);
  const vistas=[];
  for(let r=0;r<16&&!G.game.over;r++){
   const g=G.game;
   if(g.pactoPendiente())assert.ok(G.pacto(Math.floor(azar()*4)));
   for(let k=0;k<8;k++){const ty=ids[Math.floor(azar()*ids.length)];if(g.money>=g.towerCost(ty))for(let q=0;q<80;q++)if(G.colocar(ty,30+azar()*940,30+azar()*580))break;const t=g.towers[Math.floor(azar()*g.towers.length)];if(t&&azar()<0.5)G.mejorar(t,azar()<0.5?0:1);}
   if(r===6)G=new P.Grabadora(li,'uidT',JSON.parse(JSON.stringify(G.guardado())));
   G.ronda();
   while(G.game.active&&!G.game.over){G.tick();if(G.game.poderListo()&&G.game.enemies.length){const e=G.game.enemies[0];G.poder(e.x,e.y);}}
   if(!G.game.over)vistas.push({r:G.game.round,t:G.tiempo(),p:JSON.parse(JSON.stringify(G.prueba()))});
  }
  assert.ok(G.j.some(j=>j[1]===7),'hubo pactos');
  const cache=new Map();
  for(const v of vistas){const x=P.rehace(v.p,'uidT',cache);assert.equal(x.ronda,v.r);assert.equal(x.tiempo,v.t);}
  const u=vistas[vistas.length-1];assert.deepEqual(P.rehace(u.p,'uidT'),P.rehace(u.p,'uidT',new Map()));
  // un poder que no estaba listo no se puede inventar
  const malo=JSON.parse(JSON.stringify(u.p));malo.j.splice(1,0,[malo.j[0][0],8,500,300]);
  assert.throws(()=>P.rehace(malo,'uidT'),/no se puede rehacer/);
 }
});

test('tercera era: las mecánicas de los atacantes nuevos',()=>{
 let g=nuevo3(10);
 // Esqueleto: se levanta salvo que lo rematen fuego, explosivo o arcano
 let e=g.spawn('esqueleto',0,300,1);g.damage(e,1e6,'phys',null,{});
 assert.ok(!e.dead&&e.huesosT>0,'huesos');assert.equal(g.damage(e,10,'phys',null,{}),0,'lo físico no le hace nada');
 for(let k=0;k<200;k++)g.update(1/60);assert.ok(!e.dead&&!(e.huesosT>0),'se levantó');
 const f=g.spawn('esqueleto',0,300,1);g.damage(f,1e6,'fire',null,{});assert.ok(f.dead,'el fuego lo remata');
 // Nigromante: levanta a los caídos de su alrededor
 g=nuevo3(10);const n=g.spawn('nigromante',0,400,1);n.hp=n.maxHp=1e9;n.raiseT=0.05;
 const b=g.spawn('robusto',0,410,1);g.damage(b,1e9,'arcane',null,{});
 const antes=g.enemies.length;for(let k=0;k<10;k++)g.update(1/60);
 assert.ok(g.enemies.some(x=>x.zombi&&x.type==='robusto'),'zombi');
 // Alma: los proyectiles la atraviesan
 g=nuevo3(10);const al=g.spawn('alma',0,300,1);al.hp=al.maxHp=1e6;g.update(1/60);
 g.projs.push({x:al.x,y:al.y,vx:0,vy:0,life:1,r:6,dmg:100,dtype:'phys',pierce:5,hit:[],src:null,kind:'thorn',opt:{}});g.updateProjectiles(1/60);
 assert.equal(al.hp,1e6);
 // Rey Liche: invulnerable mientras vivan sus filacterias
 g=nuevo3(10);const li=g.spawn('liche',0,500,1,2);li.hp=li.maxHp*0.6;g.update(1/60);
 assert.equal(li.filas.length,3);assert.equal(g.damage(li,1000,'arcane',null,{}),0,'protegido');
 for(const x of li.filas)g.damage(x,1e9,'arcane',null,{});g.update(1/60);
 assert.ok(g.damage(li,1000,'arcane',null,{})>0,'sin filacterias, vulnerable');
 // Seta: sus esporas frenan a las torres de alrededor
 g=nuevo3(11);const t=ponCerca(g,'espinas',300,300);const s=g.spawn('seta',0,10,1);s.x=t.x+20;s.y=t.y;g.kill(s,null);assert.ok(t.esporaT>0);
 // Enredadera: con raíces no anda y tiene más blindaje
 g=nuevo3(11);const en=g.spawn('enredadera',0,300,1);en.hp=en.maxHp=1e6;en.raizCd=0.01;g.update(1/60);g.update(1/60);
 assert.ok(en.raizT>0);const d0=en.dist;g.update(1/60);assert.equal(en.dist,d0);
 // Polinizador: cura a los de alrededor
 g=nuevo3(11);const po=g.spawn('polinizador',0,300,1),he=g.spawn('robusto',0,305,1);he.hp=he.maxHp*0.5;for(let k=0;k<60;k++)g.update(1/60);assert.ok(he.hp>he.maxHp*0.5);
 // Reflejo: se desdobla al bajar de la mitad
 g=nuevo3(12);const rf=g.spawn('reflejo',0,300,1);for(let k=0;k<40&&rf.hp>rf.maxHp*0.4;k++)g.damage(rf,rf.maxHp*0.6,'arcane',null,{});   // la Ley del Cristal topa cada golpe
 assert.ok(g.enemies.filter(x=>x.type==='reflejo').length===2);
 // Prisma Viviente: ningún golpe le quita más del 7%
 const pr=g.spawn('prismaVivo',0,300,1);const hp=pr.hp;g.damage(pr,1e9,'arcane',null,{});assert.ok(Math.abs(hp-pr.hp-pr.maxHp*0.07)<1e-6);
 // Templario: de frente recibe el 25%
 g=nuevo3(13);const te=g.spawn('templario',0,200,1);te.hp=te.maxHp=1e6;g.update(1/60);
 const delante={x:te.x+Math.cos(te.a)*100,y:te.y+Math.sin(te.a)*100,dealt:0},detras={x:te.x-Math.cos(te.a)*100,y:te.y-Math.sin(te.a)*100,dealt:0};
 const a1=g.damage(te,1000,'arcane',delante,{}),a2=g.damage(te,1000,'arcane',detras,{});assert.ok(Math.abs(a1*4-a2)<1e-6,'25% de frente');
 // Murciélago: chupa oro mientras vive
 g=nuevo3(14);g.money=1e5;g.spawn('murcielago',0,300,1);for(let k=0;k<60;k++)g.update(1/60);assert.ok(g.money<1e5);
 // Espantapájaros: las torres cercanas le tienen que disparar
 g=nuevo3(14);const tt=ponCerca(g,'espinas',250,190);const ep=g.spawn('espantapajaros',0,1,1);ep.hp=ep.maxHp=1e9;
 const otro=g.spawn('brote',0,1,1);otro.hp=otro.maxHp=1e9;
 for(let k=0;k<400;k++){g.update(1/60);if(Math.hypot(ep.x-tt.x,ep.y-tt.y)<Math.min(tt.s.range,ep.d.taunt)&&Math.hypot(otro.x-tt.x,otro.y-tt.y)<tt.s.range)break;}
 if(Math.hypot(ep.x-tt.x,ep.y-tt.y)<Math.min(tt.s.range,ep.d.taunt))assert.equal(g.pick(tt,tt.x,tt.y,tt.s.range,'first'),ep);
 // Jinete sin Cabeza: sus calabazas apagan torres
 g=nuevo3(14);ponCerca(g,'espinas',300,200);const j=g.spawn('jineteSinCabeza',0,300,1,2);j.calT=0.01;
 for(let k=0;k<90;k++)g.update(1/60);assert.ok(g.towers.some(x=>x.disabledT>0),'calabaza');
});

test('tercera era: los eventos de ronda',()=>{
 const con=(li,id)=>{const g=nuevo3(li);g.evento={id,a:0.01,b:0.01,n:0};return g;};
 // Fiebre del Oro: uno de cada seis llega dorado (triple de vida, ocho veces su oro)
 let g=con(12,'oro');const lista=[];for(let i=0;i<6;i++){const e=g.spawn('brote',0,10,1);g.alAparecer(e);lista.push(e);}
 assert.ok(lista[5].dorado&&!lista[4].dorado);assert.equal(g.oroDe(lista[5]),8);
 // Espejismo: copias falsas que no dan oro y quitan una vida
 g=con(12,'espejismo');for(let i=0;i<3;i++)g.alAparecer(g.spawn('robusto',0,10,1));
 const fa=g.enemies.find(e=>e.falso);assert.ok(fa);assert.equal(g.oroDe(fa),0);const v=g.lives;g.leak(fa);assert.equal(v-g.lives,1);
 // Luna de Sangre: más oro
 g=con(10,'lunaSangre');assert.ok(Math.abs(g.oroDe(g.spawn('brote',0,10,1))-1.6)<1e-9);
 // Apagón: todo camuflado un rato
 g=con(10,'apagon');const t=ponCerca(g,'espinas',300,300);const e=g.spawn('brote',0,10,1);g.update(1/60);
 assert.ok(g.apagonT>0);assert.ok(!g.canSee(t,e)||t.s.camo);
 // Tormenta: rayos sobre enemigos y torres
 g=con(13,'tormenta');ponCerca(g,'espinas',300,300);g.spawn('robusto',0,300,1).hp=1e9;for(let k=0;k<5;k++)g.update(1/60);
 assert.ok(g.towers.some(x=>x.disabledT>0));
 // Niebla: menos alcance (y el Pararrayos protege)
 g=con(11,'niebla');const tn=ponCerca(g,'espinas',300,300);const r0=tn.s.range;let visto=0;
 const orig=g.tProjectile.bind(g);g.tProjectile=(t2,s,dt)=>{visto=s.range;};g.update(1/60);assert.ok(Math.abs(visto-r0*0.8)<1e-9);g.tProjectile=orig;
 // Noche de los Muertos: algunos caídos se levantan
 g=con(10,'muertos');for(let i=0;i<40;i++){const x=g.spawn('brote',0,200+i,1);g.damage(x,1e9,'arcane',null,{});}
 for(let k=0;k<120;k++)g.update(1/60);assert.ok(g.enemies.some(x=>x.zombi));
});

test('tercera era: cada reino tiene su ley y cambia la forma de ganar',()=>{
 const leyes=[10,11,12,13,14].map(li=>PD.LEVELS[li].ley);
 assert.deepEqual(leyes,['purga','contagio','cristal','altura','noche']);
 for(const id of leyes)assert.ok(PD.LEYES[id]&&PD.LEYES[id].desc&&PD.LEYES[id].meta,id);
 for(let li=0;li<10;li++)assert.equal(new PD.Game(li,null,1).ley,null,'los reinos 1-10 no tienen ley');
 // Purga: lo que no remata fuego, explosivo o arcano se levanta en huesos
 let g=nuevo3(10);let e=g.spawn('robusto',0,300,1);g.damage(e,1e9,'phys',null,{});
 assert.ok(!e.dead&&e.huesosT>0,'huesos');for(let k=0;k<200;k++)g.update(1/60);assert.ok(!e.dead&&!(e.huesosT>0)&&e.risen,'se levantó');
 e=g.spawn('robusto',0,300,1);g.damage(e,1e9,'fire',null,{});assert.ok(e.dead,'el fuego lo remata');
 const j=g.spawn('liche',0,300,1,2);j.filas=[];g.damage(j,1e12,'phys',null,{});assert.ok(j.dead,'los jefes no se levantan');
 // Contagio: una torre con esporas contagia a las de al lado, no a las lejanas
 g=nuevo3(11);const a=ponCerca(g,'espinas',300,300),b=ponCerca(g,'espinas',360,300),c=ponCerca(g,'espinas',700,300);
 g.active=true;a.esporaT=3;g.tickTercera(0.1);assert.ok(b.esporaT>0,'contagia a la vecina');assert.ok(!(c.esporaT>0),'no a la lejana');
 // Cristal: ningún golpe quita más del 4% (con un mínimo de 15)
 g=nuevo3(12);e=g.spawn('robusto',0,300,1);e.hp=e.maxHp=10000;assert.equal(Math.round(g.damage(e,5000,'arcane',null,{})),400);
 e.hp=e.maxHp=100;assert.equal(Math.round(g.damage(e,60,'arcane',null,{})),15,'el mínimo');
 const r0=g.spawn('robusto',0,300,1);r0.hp=r0.maxHp=10000;assert.equal(Math.round(g.damage(r0,5000,'arcane',null,{dot:true})),5000,'el daño continuo no tiene tope');
 // Altura: las de alcance largo pegan más y ven más; las cortas, menos
 g=nuevo3(13);const v=ponCerca(g,'vigia',300,300),s=ponCerca(g,'sierra',600,300);
 const vb=g.baseStats(v),sb=g.baseStats(s);assert.ok(v.s.range>vb.range&&v.s.dmg>vb.dmg,'vigía');assert.ok(s.s.dmg<sb.dmg&&s.s.range===sb.range,'sierra');
 // Noche: a oscuras ven menos; junto a un Faro, lo normal (el fuego no alumbra)
 g=nuevo3(14);const o=ponCerca(g,'espinas',300,300);const r=o.s.range;assert.ok(r<g.baseStats(o).range,'a oscuras');
 ponCerca(g,'dragon',350,300);assert.ok(o.s.range<g.baseStats(o).range,'un Lanzallamas no alumbra');
 ponCerca(g,'faro',360,300);assert.equal(o.s.range,g.baseStats(o).range,'alumbrada');
});

test('tercera era: la prueba con pactos y Poder del Reino también se guarda compacta',()=>{
 const VP=carga('src/juegos/solo/verifica/prodefender.js');
 const p={v:1,ve:4,u:'u',r:10,s:5,j:[[0,7,1],[95,0,3,300,170],[300,4],[900,8,410,220],[1200,7,3]],k:1300};
 const c=VP.compacta(p);
 assert.equal(c.v,2,'se compacta');assert.match(c.j,/H/);assert.match(c.j,/I/);
 assert.deepEqual(VP.expande(c),p,'vuelve exacta');
});

test('cada reino pide la ronda 50 del anterior también en el verificador (y ese rechazo no castiga)',async()=>{
 const {pruebas}=juega(1,'uidD',8,{semilla:12});
 const x=pruebas[pruebas.length-1];
 const dato={categoria:'club-prodefender-dunas',puntos:x.ronda,tiempo:x.tiempo,partida:'p1'};
 const pedidas=[];
 const con=fila=>({uid:'uidD',filaEn:async cat=>{pedidas.push(cat);return fila;}});
 assert.equal(await V.verificaClub('prodefender',dato,x.p,con({uid:'uidD',puntos:50})),null,'con la 50 de Prado');
 assert.deepEqual(pedidas,['club-prodefender-prado']);
 assert.match(await V.verificaClub('prodefender',dato,x.p,con({uid:'uidD',puntos:49})),/sin desbloquear/);
 assert.match(await V.verificaClub('prodefender',dato,x.p,con(null)),/sin desbloquear/);
 assert.match(await V.verificaClub('prodefender',dato,x.p,{uid:'uidD',filaEn:async()=>{throw new Error('red');}}),/^No se pudo comprobar/);
 const K=carga('src/juegos/castigo.js');
 assert.equal(K.esTrampa({vivo:true,m:'Reino sin desbloquear: primero llega a la ronda 50 del reino anterior.'}),false,'no castiga');
});

test('reinos 12-15: cada pacto aceptado da más vida a los enemigos; la Necrópolis no cambia (v4 y v5)',()=>{
 assert.equal(PD.LEVELS[10].pactoPrecio,undefined,'la Necrópolis se dejó como se jugó');
 for(let li=11;li<15;li++)assert.equal(PD.LEVELS[li].pactoPrecio,0.12,PD.LEVELS[li].short+' (v4)');
 assert.deepEqual([11,12,13,14].map(li=>PD.nivel(li,5).pactoPrecio),[0.06,0.08,0.1,0.12],'v5: sube de a poco');
 for(let li=11;li<15;li++)assert.ok(PD.nivel(li,5).diff>=PD.LEVELS[10].diff*0.9,PD.LEVELS[li].short+' no más fácil que la Necrópolis');
 for(const ve of [4,5]){
  const g=new PD.Game(11,null,3,ve);g.money=1e7;const v0=g.mods.vidaEnem,precio=PD.nivel(11,ve).pactoPrecio;
  assert.ok(g.pactoPendiente());g.elegirPacto(0);const P=PD.PACTOS.find(q=>q.id===g.pactos[0].id);
  assert.ok(Math.abs(g.mods.vidaEnem-v0*((P.m&&P.m.vidaEnem)||1)*(1+precio))<1e-9,'v'+ve+': +'+precio*100+'% por el pacto');
 }
 const h=nuevo3(10);h.active=false;h.round=0;h.elegirPacto(0);const Q=PD.PACTOS.find(q=>q.id===h.pactos[0].id);
 assert.ok(Math.abs(h.mods.vidaEnem-((Q.m&&Q.m.vidaEnem)||1))<1e-9,'la Necrópolis sin precio');
});

test('reinos 12-15: los enemigos se endurecen desde la ronda 30 (la Necrópolis no); la v4 conserva sus números',()=>{
 assert.equal(PD.LEVELS[10].vidaTarde,undefined);
 assert.deepEqual([11,12,13,14].map(li=>PD.LEVELS[li].vidaTarde.x),[9,10,10,11],'v4');
 assert.deepEqual([11,12,13,14].map(li=>PD.nivel(li,5).vidaTarde.x),[2,4,6,9],'v5: escalera');
 const g=new PD.Game(12,null,1,4);g.round=29;assert.equal(g.vidaTarde(),1,'igual hasta la 30');
 g.round=55;assert.ok(Math.abs(g.vidaTarde()-(1+9*0.5))<1e-9,'a mitad de camino');
 g.round=90;assert.equal(g.vidaTarde(),10,'x10 desde la 80 en la v4');
 const g5=new PD.Game(12,null,1,5);g5.round=90;assert.equal(g5.vidaTarde(),4,'x4 en la v5');
 assert.equal(new PD.Game(12,null,1,4).L.diff,5.2);assert.equal(new PD.Game(12,null,1,5).L.diff,5.0);
 assert.notEqual(new PD.Game(12,null,1,4).rounds,new PD.Game(12,null,1,5).rounds,'cada versión arma sus rondas');
 const n=new PD.Game(10,null,1);n.round=90;assert.equal(n.vidaTarde(),1);
 g.round=90;const e=g.spawn('robusto',0,0,1);const h=new PD.Game(12,null,1,4);h.round=29;const f=h.spawn('robusto',0,0,1);
 assert.ok(e.maxHp>f.maxHp*9,'la vida del enemigo sube');
});

test('versión 5: los bufos de estructuras distintas se suman, los del mismo tipo no; la 4 sigue con el mejor',()=>{
 assert.equal(P.VERSION,9);assert.deepEqual(P.VERSIONES,[4,5,6,7,8,9]);
 const rod=PD.TOWERS.pararrayos;let pRod=-1,nRod=0;rod.paths.forEach((pa,i)=>pa.ups.forEach((u,n)=>{if(pRod<0&&/Carga Est/.test(u.name)){pRod=i;nRod=n+1;}}));
 assert.ok(pRod>=0,'el Pararrayos tiene un bufo de velocidad');
 const arma=ve=>{const g=new PD.Game(0,null,1,ve);g.money=1e9;
  const t=ponCerca(g,'espinas',400,300),k=ponCerca(g,'totem',440,300),r=ponCerca(g,'pararrayos',360,300);
  for(let i=0;i<nRod;i++)g.upgrade(r,pRod);
  return {g,t,base:g.baseStats(t).cd};};
 let {g,t,base}=arma(5);
 const totem=PD.TOWERS.totem.base.buffRate,ra=g.towers.find(x=>x.type==='pararrayos').s.buffRate;
 assert.ok(Math.abs(t.s.cd-base/(1+totem+ra))<1e-9,'v5: tótem + pararrayos se suman');
 ponCerca(g,'totem',400,340);assert.ok(Math.abs(t.s.cd-base/(1+totem+ra))<1e-9,'v5: un segundo tótem no suma');
 ({g,t,base}=arma(4));assert.ok(Math.abs(t.s.cd-base/(1+Math.max(totem,ra)))<1e-9,'v4: solo el mejor');
});

test('versión 5: los jefes tienen x20 de vida y van a un quinto de la velocidad (la 4 no cambia)',()=>{
 const jefe=Object.keys(PD.ENEMIES).find(id=>PD.ENEMIES[id].boss&&!PD.ENEMIES[id].twins);
 const mide=ve=>{const g=new PD.Game(0,null,1,ve);g.active=true;g.queue=[{t:1e9}];g.qi=0;g.hurryT=1e9;g.round=24;
  const e=g.spawn(jefe,0,100,1,2);const d0=e.dist;for(let k=0;k<60;k++)g.update(1/60);return {hp:e.maxHp,avance:e.dist-d0};};
 const v4=mide(4),v5=mide(5);
 assert.ok(Math.abs(v5.hp/v4.hp-20)<1e-6,'x20 de vida');
 assert.ok(v5.avance>0&&Math.abs(v5.avance/v4.avance-1/5)<0.02,'un quinto de la velocidad: '+(v5.avance/v4.avance));
 const v6=mide(6);
 assert.ok(Math.abs(v6.hp/v5.hp-1)<1e-9,'v6: la misma vida que en la 5');
 assert.ok(v6.avance>0&&Math.abs(v6.avance/v5.avance-1/2)<0.02,'v6: la mitad de rápido que en la 5: '+(v6.avance/v5.avance));
});

test('versión 9: la cuarta era empieza más blanda y castiga menos una fuga; las partidas de antes siguen igual',()=>{
 for(const li of [15,16,17,18,19]){
  const L=PD.LEVELS[li],A=PD.nivel(li,8),N=PD.nivel(li,9);assert.ok(L.v9,L.short+' tiene números de la 9');
  assert.equal(A.fugaMax,undefined);assert.equal(A.vidaTarde.inicio,undefined);assert.equal(A.lives,L.lives,'la 8 no cambia');
  const g8=new PD.Game(li,null,1,8),g9=new PD.Game(li,null,1,9);
  for(const r of [5,20,40,60,80,99]){g8.round=g9.round=r-1;assert.ok(g9.vidaTarde()<=g8.vidaTarde()+1e-9,L.short+' r'+r+': nunca más vida que antes');}
  g9.round=4;assert.equal(g9.vidaTarde(),N.vidaTarde.inicio);g8.round=4;assert.equal(g8.vidaTarde(),1);
  // un Titán que se escapa: 60 % de las vidas hasta la 8, `fugaMax` desde la 9
  const pierde=g=>{const v=g.lives;g.leak(g.spawn('titan',0,0,1));return v-g.lives;};
  assert.equal(pierde(g8),Math.ceil(A.lives*0.6));assert.equal(pierde(g9),Math.ceil(N.lives*N.fugaMax));
  // `atacantes` solo mueve cuándo debutan y cuánto pesan: los mismos enemigos
  assert.deepEqual(N.pool.map(p=>p[0]),L.pool.map(p=>p[0]));
  for(const id in N.atacantes)assert.deepEqual(N.pool.find(p=>p[0]===id),[id,...N.atacantes[id]],id+' existe en el reino');
  // la tienda solo suma: Campanario en Biblioteca y Estelar, y el Faro en Tiempo
  const suma={17:['campanario'],18:['campanario'],19:['faro']}[li]||[],de8=PD.towersFor(li,8),de9=PD.towersFor(li,9);
  assert.deepEqual(de9.filter(id=>!de8.includes(id)),suma,L.short+': torres nuevas');
  assert.ok(de8.every(id=>de9.includes(id)),L.short+': no quita ninguna');
 }
 // los mundos vivos no llevan números de la 9: iguales en la 8 y en la 9
 for(let li=20;li<PD.LEVELS.length;li++)assert.equal(PD.nivel(li,9),PD.nivel(li,8),PD.LEVELS[li].short);
});

test('versión 6: Biblioteca, Estelar y Tiempo cambian sus torres; las partidas de la 5 siguen con las suyas',()=>{
 for(const li of [17,18,19]){
  const L=PD.LEVELS[li];assert.ok(L.v6&&Array.isArray(L.v6.torres),L.short+' tiene torres de la 6');
  assert.deepEqual(PD.towersFor(li,5).filter(id=>!PD.TOWERS[id].hero),PD.TOWER_ORDER.filter(id=>L.torres.includes(id)),L.short+': la 5 vende las de antes');
  assert.deepEqual(PD.towersFor(li,6).filter(id=>!PD.TOWERS[id].hero),PD.TOWER_ORDER.filter(id=>L.v6.torres.includes(id)),L.short+': la 6 las nuevas');
  assert.deepEqual(PD.towersFor(li),PD.towersFor(li,P.VERSION),'sin versión, la de ahora');
  assert.deepEqual(PD.heroesOf(li,5),PD.heroesOf(li,6),'los mismos héroes');
  for(const id of L.v6.torres)assert.ok(PD.TOWERS[id]&&!PD.TOWERS[id].hero,id+' existe');
  assert.ok(!L.v6.torres.includes('desintegrador'),'sin Desintegrador (anula la vida tardía)');
  assert.equal(new PD.Game(li,null,1,5).rounds.length,new PD.Game(li,null,1,6).rounds.length);
 }
 // la prueba de la 5 sigue aceptando una torre que la 6 ya no vende, y la 6 la rechaza
 const quitada=PD.LEVELS[19].torres.find(id=>!PD.LEVELS[19].v6.torres.includes(id));
 assert.ok(quitada,'Tiempo quita alguna');
 const prueba=ve=>{const G=new P.Grabadora(19,'uidT',null);G.st.ve=ve;G.st.game=new PD.Game(19,null,P.semillaTramo(G.st.s,'uidT',0),ve);
  let t=null;for(let r=0;r<400&&!t;r+=6)for(let a=0;a<6.283&&!t;a+=0.35)t=G.colocar(quitada,Math.round(300+Math.cos(a)*r),Math.round(250+Math.sin(a)*r));
  return {t,p:G.prueba()};};
 const r5=prueba(5);assert.ok(r5.t,'en la 5 se puede poner');
 assert.equal(P.rehace(r5.p,'uidT').ronda,0,'y la prueba de la 5 se rehace');
 assert.throws(()=>P.rehace({...r5.p,ve:6},'uidT'),/no existe en este reino|no se podía/,'en la 6 no se vende');
});

test('versión 7: Telar de Ámbar, Yunque Estelar y Pilón de la Aurora en Biblioteca, Estelar y Tiempo',()=>{
 const NUEVAS=['telar','yunque','pilon'];
 for(const li of [17,18,19]){
  for(const id of NUEVAS){assert.ok(PD.towersFor(li,7).includes(id),PD.LEVELS[li].short+' vende '+id);assert.ok(!PD.towersFor(li,6).includes(id),'la 6 no');}
  assert.deepEqual(PD.towersFor(li,6).filter(id=>!PD.TOWERS[id].hero),PD.towersFor(li,7).filter(id=>!PD.TOWERS[id].hero&&!NUEVAS.includes(id)),'la 7 = la 6 + las tres');
 }
 for(const li of [0,5,10,15,16])for(const id of NUEVAS)assert.ok(!PD.towersFor(li,7).includes(id),'solo en los tres reinos');
 // al final de TOWER_ORDER: las pruebas guardan las torres por su índice
 assert.deepEqual(PD.TOWER_ORDER.slice(-8,-5),NUEVAS);
 const juego=()=>{const g=new PD.Game(19,null,3,7);g.money=1e7;g.active=true;g.queue=[{t:1e9}];g.qi=0;g.hurryT=1e9;g.round=30;return g;};
 const enCamino=(g,f)=>{const q={x:0,y:0,a:0};PD.posAt(g.paths[0],g.paths[0].len*f,q);return {...q};};
 const ponCerca=(g,type,x0,y0)=>{for(let r=0;r<300;r+=4)for(let a=0;a<6.283;a+=0.25){const t=g.place(type,Math.round(x0+Math.cos(a)*r),Math.round(y0+Math.sin(a)*r));if(t)return t;}return null;};
 // Telar: la telaraña frena a uno común (no a un jefe) y, con Hilo Pegajoso, le hace recibir más daño
 {const g=juego(),p=enCamino(g,0.3),t=ponCerca(g,'telar',p.x,p.y);g.upgrade(t,1);g.upgrade(t,1);
  const e=g.spawn('robusto',0,g.paths[0].len*0.3,1);for(let k=0;k<6;k++)g.update(1/60);
  assert.equal(g.telas.length,1,'teje una tela');assert.ok(e.slowF>=0.44,'frena: '+e.slowF);
  assert.ok(e.telaHasta>g.rt&&e.telaAmp===0.15,'recibe +15%');
  const jefe=Object.keys(PD.ENEMIES).find(id=>PD.ENEMIES[id].boss&&!PD.ENEMIES[id].twins),b=g.spawn(jefe,0,g.paths[0].len*0.3,1,2);
  g.telas.push({...g.telas[0],x:b.x,y:b.y,t:5});g.update(1/60);assert.equal(b.slowF,0,'los jefes no se frenan');}
 // Yunque: cuanto más blindado, más le duele
 {const g=juego(),p=enCamino(g,0.4),t=ponCerca(g,'yunque',p.x,p.y);
  const golpe=tipo=>{const e=g.spawn(tipo,0,g.paths[0].len*0.4,1);e.hp=e.maxHp=1e9;g.shells.push({x0:e.x,y0:e.y-200,x1:e.x,y1:e.y,t:0,T:0.01,src:t,yunque:true,blanco:e});g.updateShells?g.updateShells(0.02):g.update(0.02);const d=1e9-e.hp;e.dead=true;return d;};
  const blando=golpe('robusto'),duro=golpe('magnetita');
  assert.ok(blando>0&&duro>blando+20,'blindaje '+PD.ENEMIES.magnetita.armor+': '+blando+' → '+duro);}
 // Pilón: solo no hace valla; con pareja, quema lo que la cruza (también camuflados)
 {const g=juego(),a=enCamino(g,0.2),b=enCamino(g,0.27);
  const p1=ponCerca(g,'pilon',a.x,a.y);g.update(1/60);assert.equal((p1.vallas||[]).length,0,'sin pareja no hay valla');
  const p2=ponCerca(g,'pilon',b.x,b.y);g.update(1/60);assert.equal(p1.vallas.length+p2.vallas.length,1,'una sola valla por pareja');
  const e=g.spawn('sombra',0,0,1);e.hp=e.maxHp=1e9;e.x=(p1.x+p2.x)/2;e.y=(p1.y+p2.y)/2;e.dist=1e-3;
  g.grid.clear();g.grid.add(e);const h0=e.hp;g.updateTowers(1/60);assert.ok(e.hp<h0,'la valla quema');}
});

const ponCercaG=(G,type,x0,y0)=>{for(let r=0;r<400;r+=6)for(let a=0;a<6.283;a+=0.35){const t=G.colocar(type,Math.round(x0+Math.cos(a)*r),Math.round(y0+Math.sin(a)*r));if(t)return t;}return null;};
test('una partida empezada con la versión 4 se reanuda y se rehace con sus reglas',()=>{
 const G=new P.Grabadora(0,'uidV',null);G.st.ve=4;G.st.game=new PD.Game(0,null,P.semillaTramo(G.st.s,'uidV',0),4);
 const g=G.game;ponCercaG(G,'espinas',300,200);ponCercaG(G,'espinas',340,200);   // con el oro del comienzo: rehace empieza igual
 for(let r=0;r<3;r++){G.ronda();while(g.active&&!g.over)G.tick();}
 const run=JSON.parse(JSON.stringify(G.guardado()));assert.equal(run.pr.ve,4,'la guardada lleva la 4');
 const H=new P.Grabadora(0,'uidV',run);assert.equal(H.game.ve,4,'al reanudar sigue con la 4');
 H.ronda();while(H.game.active&&!H.game.over)H.tick();
 const p=H.prueba();assert.equal(p.ve,4);
 assert.equal(P.rehace(p,'uidV').ronda,H.game.round,'se rehace igual');
 assert.throws(()=>P.rehace({...p,ve:3},'uidV'),/otra versión/);
});

test('versión 5: el control se afloja de a poco y nunca se corta; los jefes no se frenan',()=>{
 const g=new PD.Game(1,null,9,5);g.active=true;g.queue=[{t:1e9}];g.hurryT=100;
 const a={id:-10},f=g.spawn('robusto',0,1500,1);
 const pasos=[];for(let k=0;k<30;k++)pasos.push(g.retrocede(f,20,a));
 assert.ok(pasos.every((p,i)=>p>0&&(i===0||p<=pasos[i-1]+1e-9)),'rinde cada vez menos, pero nunca cero');
 assert.ok(pasos[29]>=20*PD.CC.kbPiso-1e-9,'no baja del piso');
 assert.ok(pasos.reduce((x,y)=>x+y,0)>PD.KB.torre(f),'puede pasar del tope de antes, despacio');
 // la ronda eterna: el control baja en rampa hasta el piso, sin saltos
 g.rt=100;assert.equal(g.ccF(),1);g.rt=130;assert.ok(Math.abs(g.ccF()-0.5)<1e-9);g.rt=1000;assert.equal(g.ccF(),PD.CC.piso);
 const v4=new PD.Game(1,null,9,4);v4.hurryT=100;v4.rt=101;assert.equal(v4.ccF(),0,'en la 4, de golpe');
 // un enemigo congelado en plena rampa avanza en parte
 g.rt=130;const c=g.spawn('robusto',0,300,1);g.applyFreeze(c,10);const d0=c.dist;g.updateEnemies(0.5);assert.ok(c.dist>d0,'congelado, igual avanza un poco');
 // jefes: ni frenos, ni congelación, ni aturdimiento
 const jefe=Object.keys(PD.ENEMIES).find(id=>PD.ENEMIES[id].boss&&!PD.ENEMIES[id].twins);
 const J=g.spawn(jefe,0,200,1,2);g.applySlow(J,0.6,5);g.applyFreeze(J,5);g.applyStun(J,5);
 assert.equal(J.slowF,0);assert.equal(J.frozenT,0);assert.equal(J.stunT,0);
 const J4=v4.spawn(jefe,0,200,1,2);v4.applySlow(J4,0.6,5);assert.ok(J4.slowF>0,'en la 4 sí');
});

/* Cuarta era (reinos 16–20): un reino por día del 1 al 5 de noviembre, con cinco héroes
   nuevos para elegir, una defensa nueva por reino, jefes nuevos y eventos de titanes desde
   la ronda 60. Todo depende de era: 4 o de campos nuevos, así que los quince reinos
   anteriores se juegan igual (comprobado con la misma partida guionizada en el motor viejo
   y el nuevo). */
const nuevo4=(li,seed)=>{const g=new PD.Game(li,null,seed||4);g.money=1e7;g.active=true;g.queue=[{t:1e9}];g.qi=0;g.hurryT=1e9;g.rt=0;return g;};
const CUARTA=[15,16,17,18,19],HEROES4=['heroejade','heroecirco','heroebiblio','heroeestelar','heroetiempo'];

test('cuarta era: cinco reinos, uno por día del 1 al 5 de noviembre, con su tabla, su defensa y cinco héroes nuevos',()=>{
 assert.deepEqual(CUARTA.map(li=>PD.LEVELS[li].abre),['2026-11-01','2026-11-02','2026-11-03','2026-11-04','2026-11-05']);
 assert.deepEqual(CUARTA.map(li=>PD.abierto(li,'2026-10-31')),[false,false,false,false,false]);
 assert.deepEqual(CUARTA.map(li=>PD.abierto(li,'2026-11-03')),[true,true,true,false,false]);
 assert.deepEqual(CUARTA.map(li=>P.categoria(li)),['club-prodefender-jade','club-prodefender-circo','club-prodefender-biblioteca','club-prodefender-estelar','club-prodefender-tiempo']);
 for(const li of CUARTA){
  const L=PD.LEVELS[li],ids=PD.towersFor(li);
  assert.equal(L.era,4);assert.ok(L.diff>=PD.nivel(14,5).diff,L.short+' no es más fácil que la Noche');
  assert.deepEqual(PD.heroesOf(li),HEROES4,'los cinco héroes nuevos, y solo ellos');
  assert.equal(PD.heroOf(li),null,'no hay héroe fijo: se elige');
  assert.equal(ids.filter(id=>!PD.TOWERS[id].hero&&!PD.TOWERS[id].nueva7&&PD.TOWERS[id].realm===li).length,1,L.short+': su defensa nueva');
  assert.ok(PD.ENEMIES[L.boss].boss&&PD.PODERES[L.poder],'jefe y poder');
  for(const [id] of L.pool)assert.ok(PD.ENEMIES[id],id);
  for(const id of L.torres)assert.ok(PD.TOWERS[id],id);
  for(const id of [...L.eventos,...L.eventosTarde])assert.ok(PD.EVENTOS[id],id);
  assert.ok(L.eventosTarde.every(id=>PD.EVENTOS[id].tarde),'los tardíos son de los nuevos');
  assert.equal(P.reinoDe(P.categoria(li)),li);assert.ok(C.categoriaClub('prodefender',P.categoria(li)));
  // eventos: hasta la 58 cada cinco rondas, desde la 60 en las que acaban en 2, 5 y 8
  const R=PD.buildRounds(li),ev=R.map((x,i)=>x.evento?i+1:0).filter(Boolean);
  assert.deepEqual(ev.filter(r=>r<60),[8,13,18,23,28,33,38,43,48,53,58]);
  assert.deepEqual(ev.filter(r=>r>=60),[62,65,68,72,78,82,85,88,92,95,98]);
  for(const r of ev.filter(r=>r>=60))assert.ok(PD.EVENTOS[R[r-1].evento].tarde,'R'+r+' trae un evento de titanes');
  for(const R1 of R)for(const g of R1.groups)if(g.titan)assert.ok(PD.ENEMIES[g.type].big&&R1.evento==='titanes','el grupo extra es de grandes');
 }
 assert.ok(CUARTA.some(li=>PD.buildRounds(li).some(R=>R.groups.some(g=>g.titan))),'la Marcha de los Titanes trae su grupo');
 // las flotas: desde `flota.desde` (la 50), cada ronda sin jefe trae muchos de los grandes más altos de la escalera
 for(const li of CUARTA){
  const R=PD.buildRounds(li),f=r=>R[r-1].groups.find(g=>g.flota);
  for(let r=1;r<=100;r++){const F=f(r);if(r<PD.LEVELS[li].flota.desde||R[r-1].boss)assert.ok(!F,'R'+r+' sin flota');else{assert.ok(F&&PD.ENEMIES[F.type].big&&F.n>=2,PD.LEVELS[li].short+' R'+r+' con flota');}}
  assert.ok(PD.ENEMIES[f(99).type].rank>=3&&f(99).n>=8,PD.LEVELS[li].short+': al final, muchos de lo más alto ('+f(99).type+' x'+f(99).n+')');
 }
 for(let li=0;li<15;li++)assert.ok(!PD.buildRounds(li).some(R=>R.groups.some(g=>g.flota)),'los reinos de antes no tienen flotas');
 // la flota paga ¼ del oro (y sus hijos también): si pagara entero, más flota sería más economía
 const gf=nuevo4(19),norm=gf.spawn('arca',0,300,1),fl=gf.spawn('arca',0,300,1);fl.flota=true;
 assert.equal(gf.oroDe(fl),gf.oroDe(norm)/4);
 const n0=gf.enemies.length;gf.damage(fl,1e12,'arcane',null,{});const hijos=gf.enemies.slice(n0);
 assert.ok(hijos.length&&hijos.every(h=>h.flota),'los hijos de la flota también');
 // y entra a la ronda desde la cola
 const gq=new PD.Game(19,null,3);gq.round=61;gq.pactos=[0,10,20,30,40,50,60].map(r=>({r,id:null}));gq.lives=1e9;gq.startRound();assert.ok(gq.queue.some(q=>q.flota));
 for(let k=0;k<60*90&&!gq.enemies.some(e=>e.flota);k++)gq.update(1/60);assert.ok(gq.enemies.some(e=>e.flota&&e.d.big));
 // los cinco nuevos no entran en la tercera era, que sigue con sus diez
 for(let li=10;li<15;li++){assert.equal(PD.heroesOf(li).length,10);assert.ok(!PD.heroesOf(li).some(id=>PD.TOWERS[id].era4));}
 // un solo héroe por partida, de los cinco
 const g=nuevo4(15);assert.ok(ponCerca(g,'heroejade',300,400));assert.equal(ponCerca(g,'heroetiempo',700,400),null);
 assert.equal(ponCerca(nuevo4(15),'heroeprado',300,400)&&PD.towersFor(15).includes('heroeprado'),false,'los de antes no se venden aquí');
 for(const id of HEROES4){const d=PD.TOWERS[id];assert.ok(PD.ABILITIES[d.base.ability],id);assert.equal(d.paths[0].ups.length,5);assert.equal(d.paths[1].ups.length,5);}
});

test('cuarta era: las mecánicas de los atacantes nuevos',()=>{
 let g=nuevo4(15);
 // Terracota: en formación recibe la mitad
 const solo=g.spawn('terracota',0,200,1);solo.hp=solo.maxHp=1e6;g.updateEnemies(1/60);
 const d1=g.damage(solo,100,'arcane',null,{});
 for(const k of [0,1,2])g.spawn('terracota',0,600+k*20,1).hp=1e6;
 const tf=g.enemies.filter(e=>e.type==='terracota'&&e.dist>=600);for(const e of tf)e.maxHp=1e6;g.updateEnemies(1/60);
 assert.ok(tf[1].falangeOn,'en falange');assert.ok(Math.abs(g.damage(tf[1],100,'arcane',null,{})-d1/2)<1e-6,'la mitad');
 // Monje: esquiva parte de los proyectiles (con el azar de la partida)
 g=nuevo4(15);const t=ponCerca(g,'espinas',400,200);let esq=0;
 for(let k=0;k<200;k++){const m=g.spawn('monje',0,300,1);m.hp=m.maxHp=1e6;g.grid.clear();g.grid.add(m);g.projs=[];g.fireProjectile(t,m.x,m.y,0,{dmg:1,speed:1,life:1});g.updateProjectiles(1/60);if(m.hp===m.maxHp)esq++;m.dead=true;}
 assert.ok(esq>30&&esq<90,'esquiva cerca del 30% ('+esq+'/200)');
 // Malabarista: con malabares atrapa el proyectil
 g=nuevo4(16);const t2=ponCerca(g,'espinas',400,200),mb=g.spawn('malabarista',0,300,1);mb.malabT=1;g.grid.clear();g.grid.add(mb);
 g.fireProjectile(t2,mb.x,mb.y,0,{dmg:50,speed:1,life:1});g.updateProjectiles(1/60);assert.equal(mb.hp,mb.maxHp);assert.equal(g.projs.length,0,'atrapado');
 // Payaso: al caer salen dos enemigos de su caja
 const n0=g.enemies.length,py=g.spawn('payaso',0,300,1);g.damage(py,1e9,'arcane',null,{});assert.equal(g.enemies.length,n0+3);
 // Erudito: el contrahechizo anula un golpe y apaga la torre
 g=nuevo4(17);const t3=ponCerca(g,'espinas',400,200),er=g.spawn('erudito',0,300,1);er.contraOn=true;
 assert.equal(g.damage(er,50,'phys',t3,{}),0);assert.ok(t3.disabledT>0,'apagada');assert.ok(g.damage(er,50,'phys',t3,{})>0,'el siguiente sí entra');
 // Meteorito: lo explosivo lo parte en dos, una vez
 g=nuevo4(18);const me=g.spawn('meteorito',0,300,1);me.hp=me.maxHp=1000;const n1=g.enemies.length;
 g.damage(me,100,'explosive',null,{ap:1});assert.equal(g.enemies.length,n1+1);const otro=g.enemies[g.enemies.length-1];
 assert.ok(Math.abs(me.hp-otro.hp)<1e-6&&me.partido&&otro.partido);g.damage(me,10,'explosive',null,{ap:1});assert.equal(g.enemies.length,n1+1,'una sola vez');
 // Marciano: se clona (los clones no) y dan poco oro
 const ma=g.spawn('marciano',0,300,1);ma.clonaT=0.01;g.update(1/60);g.update(1/60);
 const cl=g.enemies.find(e=>e.clon);assert.ok(cl,'clon');assert.ok(g.oroDe(cl)<g.oroDe(ma));
 // Platillo: lleva hacia adelante al de atrás
 const ov=g.spawn('ovni',0,500,1),atras=g.spawn('brote',0,430,1);ov.abduceT=0.01;const da=atras.dist;g.update(1/60);g.update(1/60);assert.ok(atras.dist>da+90,'abducido');
 // Autómata de cuerda: cada vez más rápido
 g=nuevo4(19);const cu=g.spawn('cuerda',0,100,1);cu.cuerdaT=0;const v0=g.velCuarta(cu);cu.cuerdaT=30;assert.ok(g.velCuarta(cu)>v0*2);
 // Eco del Pasado: le suma recarga a la torre
 const t4=ponCerca(g,'espinas',400,200),ec=g.spawn('ecoTiempo',0,300,1);t4.cdT=0;g.damage(ec,1,'phys',t4,{});assert.ok(Math.abs(t4.cdT-0.3)<1e-9);
 // Guardián del Reloj: fuera del tiempo
 const gu=g.spawn('guardianReloj',0,300,1);g.applyStun(gu,3);g.applySlow(gu,0.5,3);g.applyFreeze(gu,3);g.detiene(gu,3,1,null,true);
 assert.equal(gu.stunT,0);assert.equal(gu.slowF,0);assert.equal(gu.frozenT,0);assert.ok(!(gu.paradoT>0));
});

test('cuarta era: los cinco jefes nuevos',()=>{
 // Emperador Dragón: cambia de forma (blindaje y velocidad) y se traga su perla una vez
 let g=nuevo4(15);const em=g.spawn('emperadorDragon',0,300,1,2);
 assert.equal(em.forma,'tierra');const vt=g.velCuarta(em),dt=g.damage(em,100,'phys',null,{});em.formaT=0.01;g.update(1/60);
 assert.equal(em.forma,'cielo');assert.ok(g.velCuarta(em)>vt*2);assert.ok(g.damage(em,100,'phys',null,{})>dt,'sin blindaje entra más');
 em.hp=em.maxHp*0.4;g.update(1/60);assert.ok(em.perlaUsada&&em.hp>em.maxHp*0.55);em.hp=em.maxHp*0.4;g.update(1/60);assert.ok(em.hp<em.maxHp*0.45,'una sola vez');
 // Carcajada: baraja dos torres y da su Gran Función
 g=nuevo4(16);const a=ponCerca(g,'espinas',200,200),b=ponCerca(g,'prisma',800,450),pa=[a.x,a.y],pb=[b.x,b.y];
 const rc=g.spawn('reyCirco',0,300,1,2);rc.barajaT=0.01;g.update(1/60);g.update(1/60);
 assert.deepEqual([a.x,a.y],pb);assert.deepEqual([b.x,b.y],pa);
 const n=g.enemies.length;rc.shield=0;rc.hp=rc.maxHp*0.2;g.update(1/60);assert.ok(rc.invulnT>2&&g.enemies.length>=n+6,'invulnerable y con payasos');
 // El Códice: roba el saber de las torres que más daño hicieron y escribe capítulos
 g=nuevo4(17);const t1=ponCerca(g,'espinas',300,200);t1.dealt=500;const co=g.spawn('codice',0,200,1,2);co.x=t1.x;co.y=t1.y+60;co.hp=co.maxHp*0.9;co.robaT=0.01;
 const hp0=co.hp;g.cuartaEra(co,co.d,1/60,false,1,false);assert.ok(t1.robadoT>0&&co.hp>hp0);
 const mi=g.spawn('brote',0,400,1);co.hp=co.maxHp*0.7;g.cuartaEra(co,co.d,1/60,false,1,false);assert.ok(mi.shield>0&&mi.maxShield>=mi.maxHp*0.25,'capítulo: escudo para todos');
 // Vórtex: pozos que aceleran y desvía proyectiles
 g=nuevo4(18);const vx=g.spawn('vortex',0,300,1,2);vx.pozoT=0.01;g.update(1/60);g.update(1/60);assert.equal(g.pozos.length,1);
 const p0=g.pozos[0],pi=g.spawn('brote',0,0,1);pi.x=p0.x;pi.y=p0.y;g.aurasCuarta(g.enemies,1/60);assert.equal(pi.pozoF,2);
 let desv=0;const tv=ponCerca(g,'espinas',600,300);for(let k=0;k<100;k++){g.projs=[];g.fireProjectile(tv,vx.x-30,vx.y,0,{dmg:1,speed:600,life:1});const p=g.projs[0],v=p.vy;g.updateProjectiles(1/60);if(Math.abs(p.vy-v)>1)desv++;}
 assert.ok(desv>25&&desv<75,'desvía cerca de la mitad ('+desv+')');
 // Aion: rebobina su vida y su Paradoja frena las torres cercanas
 g=nuevo4(19);const ai=g.spawn('aion',0,300,1,2);const tt=ponCerca(g,'espinas',ai.x,ai.y-70);
 for(let k=0;k<60*7;k++){ai.dist=300;g.cuartaEra(ai,ai.d,1/60,false,1,false);}
 ai.hp=ai.maxHp*0.3;ai.rebT=0.01;g.cuartaEra(ai,ai.d,1/60,false,1,false);assert.ok(ai.hp>ai.maxHp*0.9,'vuelve a la vida de hace 6 s');
 ai.paraT=0.01;g.cuartaEra(ai,ai.d,1/60,false,1,false);assert.ok(tt.paradojaT>0,'paradoja');
});

test('cuarta era: las defensas nuevas',()=>{
 // Pagoda de Jade: marca, y el marcado que muere estalla sobre los de al lado
 let g=nuevo4(15);const pj=ponCerca(g,'jade',400,200),e1=g.spawn('robusto',0,300,1),e2=g.spawn('robusto',0,310,1);
 e2.hp=e2.maxHp=1e6;g.marcaJade(e1,pj.s,pj);g.grid.clear();g.grid.add(e1);g.grid.add(e2);g.damage(e1,1e6,'arcane',null,{});
 assert.ok(g.jadeQ.length===1);g.estallidos();assert.ok(e2.hp<e2.maxHp,'el estallido daña al vecino');
 // Ruleta: con la misma semilla tira lo mismo, y a veces critica
 const tira=()=>{const h=nuevo4(16,77),r=ponCerca(h,'ruleta',400,200),e=h.spawn('robusto',0,300,1);let s=0,c=0;for(let k=0;k<300;k++){const d=h.ruleta(e,{src:r},10);s+=d;if(d>10)c++;}return [s,c];};
 const [s1,c1]=tira();assert.deepEqual(tira(),[s1,c1]);assert.ok(c1>40,'hay críticos');
 // Grimorio: aprende de cada muerte y no lo olvida (va en la foto)
 g=nuevo4(17);const gr=ponCerca(g,'grimorio',400,200);for(let k=0;k<5;k++)g.damage(g.spawn('brote',0,300,1),1e6,'arcane',gr,{});
 assert.equal(gr.saber,5);const foto=g.snapshot();assert.equal(foto.towers.find(t=>t.type==='grimorio').sb,5);
 assert.equal(new PD.Game(17,JSON.parse(JSON.stringify(foto)),1).towers.find(t=>t.type==='grimorio').saber,5);
 assert.ok(!('sb' in new PD.Game(0,null,1).snapshot().towers),'las fotos de antes no cambian');
 // Satélite: alcanza a cualquiera del mapa y lo quema
 g=nuevo4(18);const sa=ponCerca(g,'satelite',100,600),lej=g.spawn('robusto',0,1500,1);lej.hp=lej.maxHp=1e6;
 for(let k=0;k<60*12;k++){lej.dist=1500;g.grid.clear();g.grid.add(lej);g.updateTowers(1/60);}assert.ok(lej.hp<lej.maxHp,'el haz llegó');
 // Cronotorre: detiene (no a los jefes) y cobra al volver
 g=nuevo4(19);const cr=ponCerca(g,'crono',300,200),en=g.spawn('robusto',0,0,1);en.hp=en.maxHp=1e6;
 const cerca=g.enemies.filter(e=>e===en);en.x=cr.x+40;en.y=cr.y;g.tCrono(cr,cr.s,0.1);assert.ok(en.paradoT>0);
 g.damage(en,1000,'arcane',null,{});const antes=en.hp;en.paradoT=0.001;g.cuartaEra(en,en.d,1/60,false,1,false);assert.ok(Math.abs((antes-en.hp)-500)<1e-6,'cobra la mitad de lo recibido');
 const bo=g.spawn('aion',0,0,1,2);bo.x=cr.x+40;bo.y=cr.y;cr.cdT=0;g.tCrono(cr,cr.s,0.1);assert.ok(!(bo.paradoT>0),'al jefe no lo detiene');
});

test('cuarta era: habilidades de los héroes y eventos de titanes',()=>{
 let g=nuevo4(15);const hk=ponCerca(g,'heroejade',400,300);g.spawn('robusto',0,300,1);g.spawn('robusto',1,200,1);
 g.useAbility(hk);assert.ok(g.enemies.every(e=>e.jadeT>0),'el Dragón marca a todos');
 g=nuevo4(16);const hm=ponCerca(g,'heroecirco',400,300),dl=g.spawn('robusto',0,1500,1),tr=g.spawn('robusto',0,100,1);dl.hp=dl.maxHp=tr.hp=tr.maxHp=1e7;
 g.useAbility(hm);assert.equal(Math.round(dl.dist),100);assert.equal(Math.round(tr.dist),1500);
 g=nuevo4(17);const hb=ponCerca(g,'heroebiblio',400,300),bl=g.spawn('blindado',0,300,1);bl.hp=bl.maxHp=1e6;const d0=g.damage(bl,20,'phys',null,{});
 g.useAbility(hb);assert.ok(g.escritoT>0);assert.ok(g.damage(bl,20,'phys',null,{})>d0,'ignora el blindaje');
 g=nuevo4(18);const hv=ponCerca(g,'heroeestelar',400,300),ad=g.spawn('robusto',0,1500,1),at=g.spawn('robusto',0,100,1);ad.hp=ad.maxHp=at.hp=at.maxHp=1e7;
 g.useAbility(hv);assert.ok(ad.maxHp-ad.hp>at.maxHp-at.hp,'al más adelantado, más');
 g=nuevo4(19);const hc=ponCerca(g,'heroetiempo',400,300),q=g.spawn('robusto',0,300,1);q.hp=q.maxHp=1e6;g.useAbility(hc);assert.ok(q.paradoT>0);
 // eventos
 g=nuevo4(19);g.evento={id:'elite',a:2,b:3,n:0};const es=[];for(let k=0;k<8;k++){const e=g.spawn('robusto',0,100,1);g.alAparecer(e);es.push(e);}
 assert.equal(es.filter(e=>e.elite).length,2);const el=es.find(e=>e.elite);g.applySlow(el,0.5,3);assert.equal(el.slowF,0,'la élite no se frena');
 g.evento={id:'runas',a:2,b:3,n:0};const ru=g.spawn('robusto',0,100,1);g.alAparecer(ru);assert.ok(Math.abs(ru.shield-ru.maxHp*0.4)<1e-9);
 g.evento={id:'furia',a:2,b:3,n:0};const fu=g.spawn('robusto',0,100,1);const vf=g.velCuarta(fu);fu.hp=fu.maxHp*0.3;assert.ok(Math.abs(g.velCuarta(fu)-vf*1.5)<1e-9);
 g.evento={id:'vital',a:2,b:3,n:0};const vi=g.spawn('robusto',0,100,1);vi.hp=vi.maxHp*0.5;g.cuartaEra(vi,vi.d,1,false,1,false);assert.ok(vi.hp>vi.maxHp*0.51);
 g.evento={id:'portales',a:0.01,b:3,n:0};const po=g.spawn('robusto',0,400,1);g.enemies=[po];g.tickCuarta(1/60);assert.ok(po.dist>=499);
 g.evento={id:'terremoto',a:0.01,b:3,n:0};const tq=ponCerca(g,'espinas',300,300);g.tickCuarta(1/60);assert.ok(tq.disabledT>0);
});

test('cuarta era: la partida se rehace igual con pactos, poderes, eventos y recargas',()=>{
 for(const li of CUARTA){
  let a=31+li;const azar=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296;};
  let G=new P.Grabadora(li,'uidC4',null);const ids=PD.towersFor(li).filter(id=>!PD.TOWERS[id].hero),nueva=ids.find(id=>PD.TOWERS[id].realm===li);
  const vistas=[];
  for(let r=0;r<14&&!G.game.over;r++){
   const g=G.game;
   if(g.pactoPendiente())assert.ok(G.pacto(Math.floor(azar()*4)));
   for(let k=0;k<8;k++){const ty=k%4===1?nueva:ids[Math.floor(azar()*ids.length)];if(g.money>=g.towerCost(ty))for(let q=0;q<80;q++)if(G.colocar(ty,30+azar()*940,30+azar()*580))break;const t=g.towers[Math.floor(azar()*g.towers.length)];if(t&&azar()<0.5)G.mejorar(t,azar()<0.5?0:1);}
   if(r===5)G=new P.Grabadora(li,'uidC4',JSON.parse(JSON.stringify(G.guardado())));
   G.ronda();
   while(G.game.active&&!G.game.over){G.tick();if(G.game.poderListo()&&G.game.enemies.length){const e=G.game.enemies[0];G.poder(e.x,e.y);}}
   if(!G.game.over)vistas.push({r:G.game.round,t:G.tiempo(),p:JSON.parse(JSON.stringify(G.prueba()))});
  }
  assert.ok(vistas.length>1,PD.LEVELS[li].short+' jugó varias rondas');
  const cache=new Map();
  for(const v of vistas){const x=P.rehace(v.p,'uidC4',cache);assert.equal(x.ronda,v.r);assert.equal(x.tiempo,v.t);}
 }
});

/* Quinta era: los Mundos Vivos (js/data/quinta.js y js/quinta.js). */
const QUINTA=[20,21,22,23,24];
const nuevo5=(li,ronda=1)=>{const g=new PD.Game(li,null,5);g.money=1e7;g.round=ronda-1;for(let r=0;r<ronda;r+=10)g.pactos.push({r,id:null});return g;};
const enRonda=(li,ronda=1)=>{const g=nuevo5(li,ronda);g.startRound();g.queue=[{t:1e9,type:'brote',path:0}];return g;};
test('quinta era: cinco mundos, uno por semana desde el 22 de diciembre, con su tabla, su defensa y su jefe',()=>{
 assert.deepEqual(QUINTA.map(li=>PD.LEVELS[li].abre),['2026-12-22','2026-12-29','2027-01-05','2027-01-12','2027-01-19']);
 assert.deepEqual(QUINTA.map(li=>PD.abierto(li,'2026-12-21')),[false,false,false,false,false]);
 assert.deepEqual(QUINTA.map(li=>PD.abierto(li,'2026-12-22')),[true,false,false,false,false],'el primero, el día del estreno');
 assert.deepEqual(QUINTA.map(li=>PD.abierto(li,'2027-01-06')),[true,true,true,false,false]);
 assert.deepEqual(QUINTA.map(li=>P.categoria(li)),['navidad','neon','dulce','estaciones','cartucho'].map(s=>'club-prodefender-'+s));
 const musicas=new Set();
 for(const li of QUINTA){
  const L=PD.LEVELS[li],ids=PD.towersFor(li);
  assert.equal(L.era,5);assert.equal(L.pide,0,'solo pide la ronda 50 del Prado');musicas.add(L.musica);
  assert.equal(ids.filter(id=>!PD.TOWERS[id].hero&&PD.TOWERS[id].realm===li).length,1,L.short+': su defensa nueva');
  assert.ok(PD.ENEMIES[L.boss].boss&&PD.PODERES[L.poder],'jefe y poder');
  for(const [id] of L.pool)assert.ok(PD.ENEMIES[id],id);
  for(const id of L.torres)assert.ok(PD.TOWERS[id],id);
  for(const id of L.eventos)assert.ok(PD.EVENTOS[id],id);
  assert.equal(PD.buildRounds(li).length,100);
  assert.equal(P.reinoDe(P.categoria(li)),li);assert.ok(C.categoriaClub('prodefender',P.categoria(li)));
 }
 assert.equal(musicas.size,5,'cada mundo con su música');
 // el orden de las torres es el de las pruebas guardadas: las nuevas van al final
 const nuevas=PD.TOWER_ORDER.filter(id=>PD.TOWERS[id].realm>=20);
 assert.deepEqual(PD.TOWER_ORDER.slice(-nuevas.length),nuevas);
});
test('quinta era: el verificador pide la ronda 50 del Prado, no la del reino anterior',async()=>{
 const {pruebas}=juega(20,'uidQ',4,{semilla:9});
 const x=pruebas[pruebas.length-1];assert.ok(x,'jugó alguna ronda');
 const dato={categoria:'club-prodefender-navidad',puntos:x.ronda,tiempo:x.tiempo,partida:'p1'},pedidas=[];
 const con=puntos=>({uid:'uidQ',filaEn:async cat=>{pedidas.push(cat);return {uid:'uidQ',puntos};}});
 assert.equal(await V.verificaClub('prodefender',dato,x.p,con(50)),null);
 assert.deepEqual(pedidas,['club-prodefender-prado']);
 assert.match(await V.verificaClub('prodefender',dato,x.p,con(49)),/sin desbloquear.*Prado/);
});
test('quinta era: tocar el mapa',()=>{
 // Navidad: el tren pita solo en ronda, y descansa después; el tren golpea a los de tierra
 let g=nuevo5(20);g.mu.regalos=[];assert.equal(g.tocar(225,215),false,'entre rondas no hay a quién pitarle');
 g=enRonda(20);g.update(P.STEP);
 const loco=PD.enVia(g.mu.via,g.mu.s,{});assert.ok(g.tocar(loco.x,loco.y));assert.ok(g.mu.silbatoT>0);assert.equal(g.tocar(loco.x,loco.y),false,'descansa');
 g.mu.espera=0;const e=g.spawn('robusto',0,10,1);e.hp=e.maxHp=1e6;
 const cruce=()=>{const p={};for(let d=0;d<g.paths[0].len;d+=2){PD.posAt(g.paths[0],d,p);const q=PD.enVia(g.mu.via,g.mu.s+20,{});if(Math.hypot(p.x-q.x,p.y-q.y)<14)return d;}return -1;};
 let d=-1;for(let k=0;k<4000&&d<0;k++){g.update(P.STEP);d=cruce();}
 assert.ok(d>=0,'la vía cruza el camino');e.dist=d;const h=e.hp;for(let k=0;k<40;k++)g.update(P.STEP);assert.ok(e.hp<h,'el tren lo atropella');
 // los regalos: oro, y nunca una lluvia
 g.mu.regalos=[];g.mu.regaloT=0;g.sueltaRegalo(400,250);g.sueltaRegalo(420,250);assert.equal(g.mu.regalos.length,1,'uno cada pocos segundos');
 const R=g.mu.regalos[0];R.tipo='oro';const oro=g.money;assert.ok(g.tocar(R.x,R.y));assert.ok(g.money>oro);assert.equal(g.mu.regalos.length,0);
 // Neón: el puente cambia la ruta de los que vienen
 g=nuevo5(21);const D=PD.LEVELS[21].desvios[0];assert.ok(g.tocar(D.x,D.y));assert.equal(g.mu.via[0],1);assert.deepEqual(g.snapshot().quinta?g.snapshot().quinta.via:g.fotoQuinta().via,[1,0],'queda en la foto');
 // Caramelo: la torre sobre el carrusel gira con él
 g=enRonda(22);const c=PD.LEVELS[22].carruseles[0];const t=g.place('espinas',c.x+50,c.y);assert.ok(t&&t.car);const x0=t.x,y0=t.y;for(let k=0;k<120;k++)g.update(P.STEP);assert.ok(Math.hypot(t.x-x0,t.y-y0)>5);assert.ok(Math.abs(Math.hypot(t.x-c.x,t.y-c.y)-50)<1e-6);
 // Estaciones: cambia cada cinco rondas
 assert.deepEqual([1,5,6,11,16,21].map(PD.estacionDe),[0,0,1,2,3,0]);
 g=enRonda(23);const A=PD.LEVELS[23].arbol;assert.ok(g.tocar(A.x,A.y));assert.equal(g.tocar(A.x,A.y),false);
 // Cartucho: el bloque sorpresa sale en la ronda y se cobra una vez
 g=enRonda(24);for(let k=0;k<60*8&&!g.mu.bloque;k++)g.update(P.STEP);assert.ok(g.mu.bloque);const b=PD.LEVELS[24].bloques[g.mu.bloque.i];assert.ok(g.tocar(b.x,b.y));assert.equal(g.mu.bloque,null);assert.equal(g.tocar(b.x,b.y),false);
 // y en los reinos de antes no hay nada que tocar
 for(const li of [0,9,19])assert.equal(new PD.Game(li,null,5).tocable(300,170),null);
});
test('quinta era: la partida se rehace igual, con toques, poderes y recargas, y se guarda compacta',()=>{
 const VP=carga('src/juegos/solo/verifica/prodefender.js');
 for(const li of QUINTA){
  let a=51+li;const azar=()=>{a=(a*1103515245+12345)>>>0;return a/4294967296;};
  let G=new P.Grabadora(li,'uidQ5',null);const ids=PD.towersFor(li).filter(id=>!PD.TOWERS[id].hero),nueva=ids.find(id=>PD.TOWERS[id].realm===li),L=PD.LEVELS[li];
  const vistas=[];let toques=0;
  const toca=()=>{const mu=G.game.mu,p=li===20?(mu.regalos[0]||PD.enVia(mu.via,mu.s,{})):li===21?L.desvios[toques%2]:li===22?L.carruseles[toques%3]:li===23?L.arbol:mu.bloque&&L.bloques[mu.bloque.i];if(p&&G.tocar(Math.round(p.x),Math.round(p.y)))toques++;};
  for(let r=0;r<12&&!G.game.over;r++){
   if(G.game.pactoPendiente())assert.ok(G.pacto(Math.floor(azar()*4)));
   for(let k=0;k<8;k++){const g=G.game,ty=k%4===1?nueva:ids[Math.floor(azar()*ids.length)];if(g.money>=g.towerCost(ty))for(let q=0;q<80;q++)if(G.colocar(ty,Math.round(30+azar()*940),Math.round(30+azar()*580)))break;const t=g.towers[Math.floor(azar()*g.towers.length)];if(t&&azar()<0.5)G.mejorar(t,azar()<0.5?0:1);}
   if(li===21||li===22)toca();
   if(r===4)G=new P.Grabadora(li,'uidQ5',JSON.parse(JSON.stringify(G.guardado())));
   G.ronda();let n=0;
   while(G.game.active&&!G.game.over){G.tick();if(++n%180===0)toca();if(G.game.poderListo()&&G.game.enemies.length){const e=G.game.enemies[0];G.poder(e.x,e.y);}}
   if(!G.game.over)vistas.push({r:G.game.round,t:G.tiempo(),p:JSON.parse(JSON.stringify(G.prueba()))});
  }
  assert.ok(vistas.length>1&&toques>2,L.short+' jugó varias rondas y tocó el mapa ('+vistas.length+', '+toques+')');
  assert.ok(vistas[vistas.length-1].p.j.some(j=>j[1]===9),'los toques van en la prueba');
  const cache=new Map();
  for(const v of vistas){const x=P.rehace(v.p,'uidQ5',cache);assert.equal(x.ronda,v.r);assert.equal(x.tiempo,v.t);}
  const u=vistas[vistas.length-1].p,cp=VP.compacta(u);assert.equal(cp.v,2,'se compacta');assert.match(cp.j,/J/);assert.deepEqual(VP.expande(cp),u);
 }
});
