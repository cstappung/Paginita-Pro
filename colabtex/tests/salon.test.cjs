/* El salón (vestíbulo) en datos: qué es de un jugador, qué es nuevo y qué
   puede abrir un invitado. Carga `salon-datos.js` y la tabla `JUEGOS` de
   `motor.js` sin navegador, como el resto de pruebas de Juegos. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sin=f=>fs.readFileSync(f,'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const ctx={crypto:require('node:crypto').webcrypto};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/motor.js')+'\n;globalThis.__J=JUEGOS;',ctx);
vm.runInContext(sin('src/juegos/controles-datos.js'),ctx);
vm.runInContext(sin('src/juegos/salon-datos.js')+'\n;globalThis.__S={SOLOS,GENERO,practicaDe,diasDesde,nuevos,cupoTexto,entradasSalon,bloqueado,modoSalon,esClaveInvitado,MOTIVO_CUENTA,rutaLibre,COLOR_SOLO,CONTROLES,enMovil,enPc,pideEnVez,juegoDeNovedad,DESTACADOS_INVITADO,CON_CUENTA_SOLO,limpiaNombreInvitado,sugiereNombreInvitado,NOMBRE_INVITADO_MAX,anchasSalon};',ctx);
const S=ctx.__S,J=ctx.__J;
const main=fs.readFileSync('src/juegos-main.js','utf8');
const reglas=fs.readFileSync('src/juegos/reglas.js','utf8');
const DIA=86400000,dia=f=>Date.parse(f+'T12:00:00');

test('cada juego de un jugador tiene adónde ir, manual y fecha',()=>{
 const ids=new Set();
 for(const s of S.SOLOS){
  assert.ok(!ids.has(s.id),'id repetido: '+s.id);ids.add(s.id);
  assert.ok(s.nombre&&s.lema&&s.genero&&s.icono,s.id+' sin textos');
  assert.ok(Number.isFinite(S.diasDesde(s.alta,Date.now())),s.id+' sin alta legible');
  /* Una pantalla de Juegos (`sitio`, los desafíos de plantilla) no tiene
     manual: su ayuda está dentro, y lleva a una ruta que leerRuta conoce. */
  if(s.tipo==='sitio'){
   assert.ok(!s.reglas);assert.match(s.ruta,/^#(cartas\/retos|prokingdoms|lienzo)$/);assert.ok(S.COLOR_SOLO[s.id],s.id+' sin color');
   assert.ok(main.includes('h === "'+s.ruta.slice(1)+'"')||main.includes('h === "cartas" || h === "'+s.ruta.slice(1)+'"'),s.id+': leerRuta no conoce '+s.ruta);
   assert.ok(fs.existsSync('../'+s.codigo),s.id+': no existe '+s.codigo);
   continue;
  }
  assert.match(reglas,new RegExp('^  "?'+s.reglas+'"?: \\{','m'),s.id+': el manual «'+s.reglas+'» no existe');
  if(s.tipo==='club'){
   /* La ruta tiene que ser una que `leerRuta` reconozca, o el clic
      acabaría en el vestíbulo otra vez. */
   const m=/^#solo\/(\w+)$/.exec(s.ruta);assert.ok(m,s.id+' sin ruta');
   assert.match(main,new RegExp('solo\\\\/\\([^)]*\\b'+m[1]+'\\b'),s.id+': leerRuta no conoce '+s.ruta);
   assert.ok(main.includes('"'+s.popular+'"'),s.id+': su clave de popularidad no está en CLUBES');
   assert.ok(S.COLOR_SOLO[s.id],s.id+' sin color');
  }else{
   assert.equal(s.tipo,'bots');assert.ok(J[s.juego]||s.juego==='duelo',s.id+' practica un juego que no existe');   // Mundos Partidos todavía no tiene sala
   if(!J[s.juego]) assert.ok(S.COLOR_SOLO[s.id],s.id+' sin color');
   assert.ok(fs.existsSync('../'+s.url.split('?')[0]),s.id+': no existe '+s.url);
  }
 }
});

/* Lo que está a prueba (`beta: true`) solo entra en el salón de un beta
   tester, y nunca es del invitado: ni siquiera lo ve. Hoy está
   Mundos Partidos, la primera prueba (2027-01-02). */
test('lo que está en beta solo lo ven los beta testers',()=>{
 const betas=S.SOLOS.filter(s=>s.beta).map(s=>s.id);
 assert.deepEqual([...betas],['bots-duelo'],'lo que espera a que se publique');
 /* el filtro, con una entrada a prueba inventada (se quita al terminar) */
 S.SOLOS.push({id:'zz-beta',tipo:'sitio',beta:true,nombre:'A prueba',genero:'Reinos',icono:'🧪',alta:'2026-11-11',ruta:'#zz',lema:'x',modos:[]});
 try{
  const s0=S.entradasSalon(J).solos.map(e=>e.id),c0=S.entradasSalon(J,undefined,{beta:true}).solos;
  assert.ok(!s0.includes('zz-beta'),'lo que está a prueba se ve sin ser beta tester');
  assert.ok(c0.some(e=>e.id==='zz-beta'),'el beta tester no ve lo que está a prueba');
  assert.equal(S.bloqueado(c0.find(e=>e.id==='zz-beta'),true),true,'el invitado no abre lo que está a prueba');
 }finally{S.SOLOS.pop();}
 const sin=S.entradasSalon(J).solos.map(e=>e.id),con=S.entradasSalon(J,undefined,{beta:true}).solos.map(e=>e.id);
 for(const id of betas){assert.ok(!sin.includes(id),id+' se ve sin ser beta tester');assert.ok(con.includes(id),id+' no se ve siendo beta tester');}
 assert.equal(con.length,sin.length+betas.length);
 for(const id of betas)assert.equal(S.bloqueado(S.entradasSalon(J,undefined,{beta:true}).solos.find(e=>e.id===id),true),true,id+': el invitado no lo abre');
 assert.ok(S.MOTIVO_CUENTA.prokingdoms.t&&S.MOTIVO_CUENTA.prokingdoms.d,'la puerta del invitado en #prokingdoms');
 /* Pro Kingdoms: de todos los que tienen cuenta, y solo de ellos */
 const pk=S.entradasSalon(J).solos.find(e=>e.id==='prokingdoms');
 assert.ok(pk,'Pro Kingdoms se ve sin ser beta tester');
 assert.equal(S.bloqueado(pk,true),true,'Pro Kingdoms pide cuenta al invitado');
 assert.equal(S.bloqueado(pk,false),false);
 assert.doesNotMatch(main,/state\.vista === "prokingdoms"[^\n]*state\.beta/,'la ruta de Pro Kingdoms ya no mira la lista de beta testers');
 assert.match(main,/entradasSalon\(JUEGOS, orden, \{ beta: state\.beta === true \|\| !!state\.admin \}\)/,'el salón filtra por la lista de beta testers (y los admins, como en los juegos de sala)');
 assert.match(main,/fb\.watchBeta\(user\.uid/,'cada sesión escucha su propia entrada de betaTesters');
});

/* La ficha se busca por `data-id` en las dos listas, primero en la de un
   jugador: Tetris Club con id "tetris" hacía que la tarjeta del Tetris
   multijugador abriera la ficha del club. */
test('ninguna tarjeta del salón comparte id con otra',()=>{
 const {multi,solos}=S.entradasSalon(J);
 const ids=[...solos,...multi].map(e=>e.id);
 assert.deepEqual(ids.filter((x,i)=>ids.indexOf(x)!==i),[]);
});

test('todos los multijugador entran en el salón, con género y cupo',()=>{
 const {multi,solos}=S.entradasSalon(J);
 assert.deepEqual([...multi.map(m=>m.id)].sort(),Object.keys(J).sort());
 for(const m of multi){assert.equal(m.modo,'multi');assert.ok(S.GENERO[m.id],m.id+' sin género');assert.match(m.cupo,/^\d+(–\d+)?$/);}
 assert.equal(multi.find(m=>m.id==='ajedrez').cupo,'2');
 assert.equal(multi.find(m=>m.id==='uno').cupo,'2–10');
 assert.equal(multi.find(m=>m.id==='yemas').cupo,'1–8','Yemas se puede jugar solo (zombis)');
 assert.equal(multi.find(m=>m.id==='yemas').practica,'bots-yemas');
 assert.equal(multi.find(m=>m.id==='uno').practica,'');
 assert.ok(solos.every(s=>s.modo==='solo'||s.modo==='bots'));
 /* Un orden dado manda (el de popularidad), y una clave que ya no existe se ignora. */
 assert.deepEqual([...S.entradasSalon(J,['uno','nada','ajedrez']).multi.map(m=>m.id)],['uno','ajedrez']);
});

test('«Nuevo» marca los cuatro últimos de las dos últimas semanas, sin empates que bailen',()=>{
 const e=[{id:'a',alta:'2026-10-01'},{id:'b',alta:'2026-10-04'},{id:'c',alta:'2026-09-01'},{id:'d',alta:'2026-10-03'},{id:'e',alta:'2026-10-03'},{id:'f',alta:'2026-10-02'},{id:'g',alta:'2026-10-05'}];
 const hoy=dia('2026-10-04');
 assert.deepEqual([...S.nuevos(e,hoy)],['b','d','e','f'],'g es del futuro y c tiene un mes');
 assert.deepEqual([...S.nuevos(e,hoy,{max:2})],['b','d']);
 assert.deepEqual([...S.nuevos(e,hoy+30*DIA)],[],'un mes después no queda nada nuevo');
 assert.deepEqual([...S.nuevos([{id:'x',alta:'mal'}],hoy)],[]);
});

test('el invitado juega todo lo de un jugador menos PRO HERO, Tenkaichi 3, los desafíos de plantilla, Pro Kingdoms y el Lienzo',()=>{
 const {multi,solos}=S.entradasSalon(J);
 for(const m of multi){assert.equal(S.bloqueado(m,true),true);assert.equal(S.bloqueado(m,false),false);}
 const cerrados=solos.filter(s=>S.bloqueado(s,true)).map(s=>s.id).sort();
 assert.deepEqual([...cerrados],['bots-bt3','desafios','heroclub','lienzo','prokingdoms']);
 assert.deepEqual([...S.CON_CUENTA_SOLO].sort(),[...cerrados],'la lista y lo que se ve con candado son lo mismo');
 assert.deepEqual([...S.DESTACADOS_INVITADO],['bbtan','aleteo','fanal','trigon']);
 for(const d of S.DESTACADOS_INVITADO)assert.ok(solos.some(s=>s.id===d&&s.ruta==='#solo/'+d),'el destacado tiene su ruta: '+d);
 for(const s of solos)assert.equal(S.bloqueado(s,false),false,'con cuenta se juega todo: '+s.id);
 assert.ok(solos.some(s=>s.modo==='bots'&&!S.bloqueado(s,true)),'las prácticas contra bots se juegan sin cuenta');
 // Las rutas #solo/<x>: el Tetris del club va por «tetris», PRO HERO por «hero».
 for(const s of solos.filter(s=>s.ruta&&s.ruta.startsWith('#solo/')))assert.equal(S.rutaLibre(s.ruta.slice(6)),!S.bloqueado(s,true),s.ruta);
 for(const r of ['snake','minas','tetris','sortem','bbtan','aleteo','fanal','trigon','sopa','electro','integral','sudoku','atasco','dosmil','protiles','metrorush','pokelike','prodefender','propac','snaketd','boxhead','ajedrez','tulones','frontera'])assert.ok(S.rutaLibre(r),r);
 for(const r of ['hero','bt3','tetrisclub','nada',''])assert.ok(!S.rutaLibre(r),r);
 for(const k of ['solo','partida','ranks','logros','monedas','cartas','mascotas','mercado','perfil','casino'])assert.ok(S.MOTIVO_CUENTA[k].t&&S.MOTIVO_CUENTA[k].d,k);
});

test('al empezar otra visita se borra solo lo del invitado',()=>{
 for(const k of ['snake-club-v1.cuenta.invitado','bbtan-partida-v1.cuenta.invitado','frontera.invitado','pk.equipos.invitado','jg.club.pendientes.invitado.minas'])assert.ok(S.esClaveInvitado(k),k);
 for(const k of ['snake-club-v1.cuenta.abc123','frontera.abc','pk.equipos.abc','jg.tema','jg.popular','sitio.idioma','jg.club.pendientes.abc.minas','invitado',null])assert.ok(!S.esClaveInvitado(k),String(k));
});

test('el modo guardado vuelve a «todos» si no es uno de los tres',()=>{
 assert.equal(S.modoSalon('solo'),'solo');assert.equal(S.modoSalon('multi'),'multi');
 assert.equal(S.modoSalon('x'),'todos');assert.equal(S.modoSalon(null),'todos');
});

test('cada juego dice dónde se juega, y los que no van en el celular dicen qué piden',()=>{
 const {multi,solos}=S.entradasSalon(J);
 /* La tabla la escribe el build leyendo el código (tests/controles.test.cjs
    comprueba que está al día); aquí, que el salón la usa entera. */
 for(const e of [...multi,...solos]){
  const c=S.CONTROLES[e.id];
  assert.ok(c,e.id+': no está en controles-datos.js (corre npm run build)');
  assert.equal(e.movil,c.movil,e.id);assert.equal(e.pc,c.pc,e.id);
  assert.equal(e.pide,c.movil?'':c.pide,e.id);
  if(!e.movil)assert.match(e.pide,/^teclado( y ratón)?$/,e.id+': no va en el celular y no dice qué pide');
 }
 assert.equal(S.enMovil('no-existe'),false);assert.equal(S.enPc('no-existe'),false);assert.equal(S.pideEnVez('no-existe'),'');
 assert.equal(S.pideEnVez('uno'),'','lo que va en el celular no pide nada');
});

test('una novedad lleva las etiquetas del juego al que lleva',()=>{
 assert.equal(S.juegoDeNovedad({juego:'fanal'}),'fanal');
 assert.equal(S.juegoDeNovedad({sala:{k:'boxhead'}}),'boxhead');
 assert.equal(S.juegoDeNovedad({ruta:'#solo/atasco'}),'atasco');
 assert.equal(S.juegoDeNovedad({ruta:'#solo/tetris'}),'tetrisclub','la ruta del club lleva a su entrada, no al Tetris de sala');
 assert.equal(S.juegoDeNovedad({ruta:'#cartas'}),'','PRODROP no es un juego del salón');
 /* Y las de verdad: cada novedad que abre una sala o un juego del club lo encuentra. */
 const nov=main.slice(main.indexOf('const NOVEDADES'),main.indexOf('];',main.indexOf('const NOVEDADES')));
 for(const m of nov.matchAll(/ruta: "(#solo\/\w+)"|sala: \{ k: "(\w+)"/g)){const n=m[1]?{ruta:m[1]}:{sala:{k:m[2]}};assert.ok(S.CONTROLES[S.juegoDeNovedad(n)],JSON.stringify(n));}
});

/* Las novedades del banner son las que eligió la dueña del sitio, en su
   orden, y cada una tiene adónde llevar con su botón grande. */
test('las novedades: las elegidas , en su orden, con su botón',()=>{
 const nov=main.slice(main.indexOf('const NOVEDADES'),main.indexOf('];',main.indexOf('const NOVEDADES')));
 const ids=[...nov.matchAll(/^  \{ id: "(\w+)"/mg)].map(m=>m[1]);
 assert.deepEqual(ids,['eclipse','minigolf','filozonas','balneario','cantapollo','yemas2','anio','casino','uno','trastiendacumbre','filo','snaketd','mundosvivos','typerace','prokingdoms','electro','tetris','protiles','garabato','lienzo','topo','basta','futbol','boxhead','memazo','hero','mascotas','haxball','tulones','trigon','prodrop','fanal']);
 for(const m of nov.split(/^  \{ id: /m).slice(1)) assert.match(m,/ruta: "#|ficha: "\w+"/,'sin adónde ir: '+m.slice(0,20));
 assert.ok(!nov.includes('sala: {'),'el banner no abre salas de un toque');
});

/* Las fotos (portadas-foto.js): todo lo que sale en el salón tiene la suya,
   cada novedad su escena ancha, y los datos corresponden a los archivos que
   hay (si no, un navegador se queda con la foto vieja en caché). */
test('cada juego y cada novedad tiene su foto',()=>{
 const c={};vm.createContext(c);
 vm.runInContext(sin('src/juegos/portadas-datos.js')+'\n'+sin('src/juegos/portadas-foto.js')+'\n;globalThis.__P={FOTOS,fotoPortada,fotoBanner};',c);
 const P=c.__P,ocultos=['bt3','mkw'];
 for(const s of S.SOLOS){const id=s.tipo==='bots'?s.juego:s.id;if(!ocultos.includes(id)) assert.match(P.fotoPortada(id),/^<img class="jg-foto3d" src="juegos\/portadas\//,s.id+' sin foto');}
 for(const id of Object.keys(J)) if(!ocultos.includes(id)) assert.ok(P.fotoPortada(id),id+' sin foto');
 for(const id of ocultos) assert.equal(P.fotoPortada(id),'','un juego oculto no se publica');
 const nov=main.slice(main.indexOf('const NOVEDADES'),main.indexOf('];',main.indexOf('const NOVEDADES')));
 for(const [,id] of nov.matchAll(/^  \{ id: "(\w+)"/mg)){const b=P.fotoBanner(id);assert.ok(b,id+' sin escena ancha');assert.match(b.velo,/^#[0-9a-f]{6}$/);}
 assert.equal(P.fotoBanner('no-existe'),null);
 const dir='../juegos/portadas/',huella=f=>require('node:crypto').createHash('sha1').update(fs.readFileSync(dir+f)).digest('hex').slice(0,6);
 const hay=fs.readdirSync(dir).filter(f=>f.endsWith('.webp'));
 assert.deepEqual(hay.map(f=>f.slice(0,-5)).sort(),Object.keys(P.FOTOS).sort());
 for(const f of hay) assert.equal(P.FOTOS[f.slice(0,-5)].h,huella(f),f+': corre `npm run portadas -- --datos`');
 /* El video de cada una, con su huella; nada de más en la carpeta. */
 for(const [id,d] of Object.entries(P.FOTOS)) assert.equal(d.m,huella(id+'.mp4'),id+' sin video: `npm run portadas -- '+id+'`');
 assert.deepEqual(fs.readdirSync(dir).filter(f=>!/^[a-z0-9]+(-banner)?\.(webp|mp4)$/.test(f)),[]);
 /* La sala que es el mismo juego que su versión del Club usa su partida. */
 assert.match(P.fotoPortada('tulones'),/tulonesclub/);
 assert.match(P.fotoPortada('uno'),/ data-v="juegos\/portadas\/uno\?h=[0-9a-f]{6}"/);
 assert.match(P.fotoBanner('topo').html,/ data-v="juegos\/portadas\/topo-banner\?h=/);
 const inicio=fs.readFileSync('../Inicio.dc.html','utf8');
 for(const [,f] of inicio.matchAll(/juegos\/portadas\/([\w-]+\.webp)/g)) assert.ok(hay.includes(f),f);
});

/* Una portada solo se mueve mientras se la señala (portadas-video.js). */
test('portadas: un solo video, solo con el cursor encima, y ninguno si se pidió calma',async()=>{
 const arma=(calma=false)=>{
  const oyen={},puestos=[];
  const zona=n=>{const z={isConnected:true,parentElement:null,matches:q=>q!=='.jg-ban'&&q!==':hover',closest:()=>z,contains:e=>e===z,querySelector:()=>z.img};
   z.img={className:'jg-foto3d',dataset:{v:'r/'+n+'?h=1'},after(v){v.isConnected=true;puestos.push(v);}};return z;};
  const document={hidden:false,addEventListener:(t,f)=>{oyen[t]=f;},createElement:()=>({classList:{add(){},remove(){}},setAttribute(){},removeAttribute(){},addEventListener(){},canPlayType:()=>'probably',load(){},pause(){},play:()=>Promise.resolve(),remove(){const i=puestos.indexOf(this);if(i>=0)puestos.splice(i,1);this.isConnected=false;}})};
  const c={document,navigator:{},matchMedia:()=>({matches:calma}),setTimeout,clearTimeout};vm.createContext(c);
  vm.runInContext(sin('src/juegos/portadas-video.js')+'\n;animaPortadas();globalThis.__e=esperaVideo;',c);
  return {oyen,puestos,zona,espera:c.__e};
 };
 const pausa=ms=>new Promise(r=>setTimeout(r,ms)),p=arma(),A=p.zona('a'),B=p.zona('b'),va=()=>p.puestos.map(v=>v.src);
 assert.ok(p.espera('touch')>p.espera('mouse'),'el dedo espera más: puede ser un desplazamiento');
 assert.deepEqual(va(),[],'sin señalar nada, nada se mueve');
 p.oyen.pointerover({target:A,pointerType:'mouse'});assert.deepEqual(va(),[]);
 await pausa(160);assert.deepEqual(va(),['r/a.mp4?h=1']);
 p.oyen.pointerover({target:B,pointerType:'mouse'});await pausa(420);assert.deepEqual(va(),['r/b.mp4?h=1']);
 p.oyen.pointerout({relatedTarget:null});await pausa(300);assert.deepEqual(va(),[]);
 p.oyen.pointerover({target:A,pointerType:'mouse'});p.oyen.pointerover({target:B,pointerType:'mouse'});p.oyen.pointerout({relatedTarget:null});
 await pausa(200);assert.deepEqual(va(),[],'cruzar de largo no pide videos');
 const q=arma(true);q.oyen.pointerover({target:q.zona('a'),pointerType:'mouse'});await pausa(160);assert.equal(q.puestos.length,0);
});

test('el nombre del invitado: limpio, corto y con uno sugerido',()=>{
 assert.equal(S.limpiaNombreInvitado('  Ana   María  '),'Ana María');
 assert.equal(S.limpiaNombreInvitado('<b>Ana</b>'),'bAna/b');
 assert.equal(S.limpiaNombreInvitado('a\tb\nc\u0007'),'a b c');
 assert.equal(S.limpiaNombreInvitado(null),'');
 assert.equal(S.limpiaNombreInvitado('x'.repeat(50)).length,S.NOMBRE_INVITADO_MAX);
 assert.equal(Array.from(S.limpiaNombreInvitado('😀'.repeat(30))).length,S.NOMBRE_INVITADO_MAX,'cuenta caracteres, no mitades de emoji');
 for(const r of [0,0.5,0.999999,1]){const n=S.sugiereNombreInvitado(()=>r);assert.match(n,/^\S+ \d{2}$/,n);assert.equal(S.limpiaNombreInvitado(n),n);}
});

/* La renovación de las tarjetas (dic 2026): una ancha por grupo y solo los
   sellos que distinguen. */
test('una tarjeta ancha por grupo: el primero de un jugador, el primer duelo y el primero en grupo',()=>{
 const e=S.entradasSalon(J,Object.keys(J));
 const a=S.anchasSalon(e.solos,e.multi);
 assert.ok(a.has(e.solos[0].id));
 assert.ok(a.has(e.multi.find(x=>!x.grupo).id));
 assert.ok(a.has(e.multi.find(x=>x.grupo).id));
 assert.equal(a.size,3);
 assert.equal(S.anchasSalon([],[]).size,0);
});
test('la tarjeta ya no repite «1 jugador», «Celular · PC» ni «🏆 Ranking»',()=>{
 const sal=fs.readFileSync('src/juegos/salon.js','utf8');
 const t=sal.slice(sal.indexOf('function tarjeta('),sal.indexOf('/* ---------- tocar'));
 assert.ok(!t.includes('plataformas(e)'),'la píldora completa volvió a la tarjeta');
 assert.ok(!t.includes('🏆 Ranking'));
 assert.match(t,/e\.modo === "solo"\s*\? \(e\.diario \?/,'en los de un jugador solo «Reto diario»');
 assert.match(sal,/Solo PC/);
 assert.match(main,/ancha: anchas\.has\(e\.id\)/);
});

test('miniaturas del salón y capturas de cada ficha, incluidas las variantes del Club',()=>{
 const c={}; vm.createContext(c);
 vm.runInContext(['capturas','portadas-datos','portadas-foto'].map(n=>sin('src/juegos/'+n+'.js')).join('\n')+'\n;globalThis.__gal={capturasHtml,fotoPortada,serieDe};',c);
 const {capturasHtml,fotoPortada}=c.__gal;
 const ids=new Set([...S.SOLOS.map(e=>e.tipo==='bots'?e.juego:e.id),...Object.keys(J)]);
 const series=new Set();
 for(const id of ids){
  if(['bt3','mkw'].includes(id)){assert.equal(capturasHtml(id),'');continue;}
  const serie=c.__gal.serieDe(id);
  assert.ok(serie,id+' sin serie');
  assert.ok(fotoPortada(id,{miniatura:true}).includes('juegos/miniaturas/'+serie+'.webp'),id);
  assert.equal(capturasHtml(id),capturasHtml(serie));
  series.add(serie);
 }
 for(const id of series){
  const ruta='juegos/miniaturas/'+id+'.webp';
  assert.ok(fs.existsSync('../'+ruta));
  assert.ok(fotoPortada(id,{miniatura:true}).includes(ruta));
  assert.ok(fotoPortada(id).includes('juegos/portadas/'));
  const fotos=[...capturasHtml(id).matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(fotos).size,id==='minigolf'?6:id==='trastienda'?5:3);
  for(const f of fotos) assert.ok(fs.existsSync('../'+f),f);
 }
 assert.equal(capturasHtml('boxheadclub'),capturasHtml('boxhead'));
 assert.equal(capturasHtml('tetris'),capturasHtml('tetrisclub'));
 assert.equal(capturasHtml('no-existe'),'');
 assert.equal(fotoPortada('no-existe',{miniatura:true}),fotoPortada('no-existe'));
});
