const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync('src/juegos/motor.js','utf8').replace(/\bexport\s+/g,'');
const context={crypto:require('node:crypto').webcrypto};vm.createContext(context);
vm.runInContext(code+';Object.assign(this,{JUEGOS,guiaTemasBasta,claveTemaBasta,limpiaTemaBasta,completasBasta,BA_CLASICOS,BA_INTRO_MS,BA_RULETA_MS,BA_RESUMEN_MS,BA_GRACIA,BA_MAX_TEMAS,BA_MIN_TEMAS,BA_TEMAS_MODOS,BA_CIERRES,BA_JUECES,BA_LETRAS,BA_PUNTAJES});',context);
const {reducir,meToca,progreso,JUEGOS,normaBasta,conLetraBasta,letrasBasta,cierraTemasBasta,puntosRondaBasta,claveTemaBasta,ajustesBasta,
 BA_CLASICOS,BA_INTRO_MS,BA_RULETA_MS,BA_RESUMEN_MS,BA_GRACIA,BA_MAX_TEMAS,BA_TEMAS_MODOS,BA_CIERRES,BA_JUECES,BA_LETRAS,BA_PUNTAJES}=context;
const nombres=['a','b','c','d','e','f','g','h','i','j','k','l'];
const sala=(n,extra={})=>{
 const p={juego:'basta',semilla:4242,estado:'jugando',anfitrion:'a',cupo:12,jugadores:{},jugadas:{},...extra};
 for(let i=0;i<n;i++)p.jugadores[nombres[i]]={nombre:nombres[i].toUpperCase(),orden:i};
 return p;
};
let reloj=1e12;
const tic=(ms=1000)=>(reloj+=ms);
const pon=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]=j;return reducir(p);};
/* Respuestas que empiezan con la letra: `u` + tema, para que sean únicas. */
const resp=(est,u,rep=false)=>est.temas.map((t,c)=>est.letra+(rep?'aaa'+c:u+c));
/* La revisión va tema por tema: todos marcan «listo» con cada tema hasta que se acaba. */
const revisaTodo=(p,est,us)=>{const r=est.r;let v=0;while(est.etapa==='revisar'&&est.r===r&&v++<40){const c=est.tema;for(const u of us)est=pon(p,{t:'listo',uid:u,r,e:'revisar',c,at:tic()});}return est;};
const aEscribir=(p,est)=>{tic(Math.max(0,est.inicio-reloj)+10);return est;};

function partida(n,extra,cada){
 const p=sala(n,extra);let est=reducir(p);
 assert.equal(est.etapa,'arranque');
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 assert.equal(est.etapa,'temas');
 if(cada)cada(p,est);else est=pon(p,{t:'empieza',uid:'a',at:tic()});
 est=reducir(p);
 let v=0;
 while(est.fase==='jugando'&&v++<500){
  if(est.etapa==='escribir'){aEscribir(p,est);for(const u of est.jugadores.map(j=>j.uid))est=pon(p,{t:'resp',uid:u,r:est.r,x:resp(est,u,u==='b'||u==='c'),at:tic()});
   est=pon(p,{t:'basta',uid:'a',r:est.r,at:tic()});assert.ok(est.basta);tic(BA_GRACIA.basta10+10);est=pon(p,{t:'cierra',uid:'b',r:est.r,e:'escribir',at:tic()});continue;}
  if(est.etapa==='revisar'){est=revisaTodo(p,est,est.jugadores.map(j=>j.uid));continue;}
  if(est.etapa==='charla'){assert.ok(est.decidido);for(const u of est.jugadores.map(j=>j.uid))est=pon(p,{t:'listo',uid:u,e:'charla',at:tic()});continue;}
  assert.fail('etapa '+est.etapa);
 }
 return {p,est};
}

test('Basta está en JUEGOS con ajustes por omisión sanos',()=>{
 assert.equal(JUEGOS.basta.minimo,2);assert.equal(JUEGOS.basta.cupo,12);
 const a=ajustesBasta({});assert.equal(a.temas,'clasicos');assert.equal(a.cierre,'basta0');assert.equal(ajustesBasta({cierre:'basta10'}).cierre,'basta10');assert.equal(a.juez,'mayoria');
 assert.equal(ajustesBasta({temas:'raro',tiempo:7}).tiempo,120);
});

test('Normalizar, letra y clave',()=>{
 assert.equal(normaBasta('  Árbol  Ñandú! '),'arbol nandu');
 assert.equal(normaBasta('La Paz',true),'paz');
 assert.ok(conLetraBasta('La Paz','P'));assert.ok(conLetraBasta('La Paz','L'));assert.ok(!conLetraBasta('Paz','L'));
 assert.ok(conLetraBasta('Ébano','E'));assert.ok(!conLetraBasta('','A'));
 assert.equal(claveTemaBasta('País o ciudad'),'pais-o-ciudad');
 assert.match(claveTemaBasta('Ñoño ñandú'),/^[a-z0-9-]+$/);
 const l=letrasBasta(1,'faciles');assert.equal(new Set(l).size,l.length);assert.ok(!l.some(x=>'KQWXYZÑ'.includes(x)));
 assert.equal(letrasBasta(1,'todas').length,26);
});

test('Cerrar temas: sin repetidos, con mínimo y tope',()=>{
 assert.deepEqual([...cierraTemasBasta(['Animal','animal ',' Animál'])],['Animal','Nombre','Apellido']);
 assert.equal(cierraTemasBasta(Array.from({length:30},(_,i)=>'Tema '+i)).length,BA_MAX_TEMAS);
});

test('Una partida entera de 3 jugadores termina tras la charla',()=>{
 const {est}=partida(3,{rondas:3});
 assert.equal(est.fase,'fin');assert.equal(est.historial.length,3);
 // a tiene todo único (10 o 20), b y c repiten entre ellos (5 cada tema)
 const n=BA_CLASICOS.slice(0,8).length;
 assert.equal(est.historial[0].suma.b,5*n);
 assert.equal(est.historial[0].suma.a,10*n);
 assert.equal(est.ganador,'a');assert.equal(est.motivo,'puntos');
 assert.equal(est.stats.a.bastas,3);assert.equal(est.stats.a.llenas,3);
});

test('El 20: única respuesta del tema con puntaje clásico; 10 con simple',()=>{
 const base={temas:['Animal','Color'],letra:'P',vivos:['a','b'],juez:'mayoria',jefe:'a',obj:{}};
 let t=puntosRondaBasta({...base,resp:{a:['Perro','Plata'],b:['','Pardo']},puntaje:'clasico'});
 assert.equal(t.a[0].p,20);assert.equal(t.a[0].e,'sola');assert.equal(t.a[1].p,10);assert.equal(t.b[0].e,'vacia');
 t=puntosRondaBasta({...base,resp:{a:['Perro','Plata'],b:['','el plata']},puntaje:'simple'});
 assert.equal(t.a[0].p,10);assert.equal(t.a[1].p,5);assert.equal(t.b[1].p,5);
 t=puntosRondaBasta({...base,resp:{a:['Gato','Plata'],b:['Puma','']},puntaje:'clasico'});
 assert.equal(t.a[0].e,'letra');assert.equal(t.b[0].p,20);
});

test('Objeciones: mayoría, anfitrión y libre',()=>{
 const base={temas:['Animal'],letra:'P',vivos:['a','b','c'],jefe:'a',puntaje:'simple',resp:{a:['Perro'],b:['Pikachu'],c:['Puma']}};
 let t=puntosRondaBasta({...base,juez:'mayoria',obj:{b:{0:['a']}}});
 assert.equal(t.b[0].p,10,'una de dos no es mayoría');
 t=puntosRondaBasta({...base,juez:'mayoria',obj:{b:{0:['a','c']}}});
 assert.equal(t.b[0].e,'rechazo');
 t=puntosRondaBasta({...base,juez:'anfitrion',obj:{b:{0:['a']}}});
 assert.equal(t.b[0].e,'rechazo','el jefe solo basta');
 t=puntosRondaBasta({...base,juez:'anfitrion',obj:{a:{0:['b']}}});
 assert.equal(t.a[0].p,10,'al jefe lo juzga la mayoría');
 t=puntosRondaBasta({...base,juez:'libre',obj:{b:{0:['a','c']}}});
 assert.equal(t.b[0].p,10);
});

test('Las objeciones del registro cuentan al cerrar la revisión, y se pueden retirar',()=>{
 const p=sala(3,{rondas:3,temas:'anfitrion'});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 est=pon(p,{t:'lista',uid:'b',l:['Fruta'],at:tic()});assert.deepEqual([...est.temas],[],'solo el jefe arma la lista');
 est=pon(p,{t:'lista',uid:'a',l:['Fruta','Animal','fruta'],at:tic()});assert.deepEqual([...est.temas],['Fruta','Animal']);
 est=pon(p,{t:'empieza',uid:'a',at:tic()});
 assert.deepEqual([...est.temas],['Fruta','Animal','Nombre'],'se completa hasta 3');
 aEscribir(p,est);
 for(const u of ['a','b','c'])est=pon(p,{t:'resp',uid:u,r:1,x:[est.letra+u+'x',est.letra+u+'y',est.letra+u+'z'],at:tic()});
 tic(130000);est=pon(p,{t:'cierra',uid:'c',r:1,e:'escribir',at:tic()});
 assert.equal(est.etapa,'revisar');
 assert.equal(est.tema,0);
 est=pon(p,{t:'objeta',uid:'a',r:1,u:'b',c:0,at:tic()});
 est=pon(p,{t:'objeta',uid:'c',r:1,u:'b',c:0,at:tic()});
 est=pon(p,{t:'objeta',uid:'a',r:1,u:'b',c:1,at:tic()});assert.deepEqual(est.obj.b[1],undefined,'solo se objeta el tema que se revisa');
 for(const u of ['a','b','c'])est=pon(p,{t:'listo',uid:u,r:1,e:'revisar',c:0,at:tic()});
 assert.equal(est.tema,1);
 est=pon(p,{t:'objeta',uid:'a',r:1,u:'b',c:1,at:tic()});
 est=pon(p,{t:'objeta',uid:'c',r:1,u:'b',c:1,at:tic()});
 est=pon(p,{t:'objeta',uid:'c',r:1,u:'b',c:1,no:true,at:tic()});
 /* ✓ a la vista: un ✓ borra el ✗ del mismo jugador y al revés; no cambia puntos por sí solo. */
 est=pon(p,{t:'aprueba',uid:'a',r:1,u:'b',c:1,at:tic()});
 assert.deepEqual([...est.ok.b[1]],['a']);assert.deepEqual([...est.obj.b[1]],[],'el ✓ de a borró su ✗');
 est=pon(p,{t:'objeta',uid:'a',r:1,u:'b',c:1,at:tic()});
 assert.deepEqual([...est.ok.b[1]],[]);assert.deepEqual([...est.obj.b[1]],['a']);
 est=pon(p,{t:'aprueba',uid:'a',r:1,u:'b',c:1,at:tic()});
 est=pon(p,{t:'aprueba',uid:'c',r:1,u:'b',c:1,at:tic()});
 est=pon(p,{t:'aprueba',uid:'b',r:1,u:'b',c:1,at:tic()});assert.deepEqual([...est.ok.b[1]],['a','c'],'votarse a sí mismo no cuenta');
 est=pon(p,{t:'aprueba',uid:'c',r:1,u:'b',c:1,no:true,at:tic()});assert.deepEqual([...est.ok.b[1]],['a'],'se retira');
 for(const u of ['a','b','c'])est=pon(p,{t:'listo',uid:u,r:1,e:'revisar',c:1,at:tic()});
 est=pon(p,{t:'objeta',uid:'b',r:1,u:'b',c:2,at:tic()});
 for(const u of ['a','b','c'])est=pon(p,{t:'listo',uid:u,r:1,e:'revisar',c:2,at:tic()});
 assert.equal(est.etapa,'escribir');assert.equal(est.r,2);
 const h=est.historial[0];
 assert.equal(h.tabla.b[0].e,'rechazo');assert.equal(h.tabla.b[1].p,10,'retirada');assert.equal(h.tabla.b[2].p,10,'objetarse a sí mismo no cuenta');
});

test('¡Basta! al instante: el plazo es el grito y vale la hoja que llega antes del cierre',()=>{
 const p=sala(2,{cierre:'basta0'});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});est=pon(p,{t:'empieza',uid:'a',at:tic()});aEscribir(p,est);
 est=pon(p,{t:'resp',uid:'a',r:1,x:resp(est,'a'),at:tic()});
 const at=tic();est=pon(p,{t:'basta',uid:'a',r:1,at});
 assert.equal(BA_GRACIA.basta0,0);assert.equal(est.plazo,at,'sin segundos de gracia');
 est=pon(p,{t:'resp',uid:'b',r:1,x:resp(est,'b'),at:tic(300)});
 est=pon(p,{t:'cierra',uid:'b',r:1,e:'escribir',at:tic(1500)});assert.equal(est.etapa,'revisar');
 assert.ok(est.resp.b.every(x=>x),'la hoja que mandó al ver el grito cuenta');
});

test('¡Basta! solo vale con todo lleno y acorta el plazo',()=>{
 const p=sala(2,{cierre:'basta3'});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});est=pon(p,{t:'empieza',uid:'a',at:tic()});
 const antes=est.plazo;
 est=pon(p,{t:'resp',uid:'a',r:1,x:['x'],at:tic()});
 est=pon(p,{t:'basta',uid:'a',r:1,at:tic()});assert.equal(est.basta,null,'antes de que empiece a correr no vale');
 aEscribir(p,est);
 est=pon(p,{t:'resp',uid:'a',r:1,x:resp(est,'a').slice(0,-1).concat(''),at:tic()});
 est=pon(p,{t:'basta',uid:'a',r:1,at:tic()});assert.equal(est.basta,null,'falta un tema');
 est=pon(p,{t:'resp',uid:'a',r:1,x:resp(est,'a'),at:tic()});
 const at=tic();est=pon(p,{t:'basta',uid:'a',r:1,at});
 assert.equal(est.basta.uid,'a');assert.equal(est.plazo,at+BA_GRACIA.basta3);assert.ok(est.plazo<antes);
 est=pon(p,{t:'cierra',uid:'b',r:1,e:'escribir',at:tic(100)});assert.equal(est.etapa,'escribir','aún no vence');
 tic(4000);est=pon(p,{t:'cierra',uid:'b',r:1,e:'escribir',at:tic()});assert.equal(est.etapa,'revisar');
 const q=sala(2,{cierre:'reloj'});est=reducir(q);
 est=pon(q,{t:'arranca',uid:'a',at:tic()});est=pon(q,{t:'empieza',uid:'a',at:tic()});aEscribir(q,est);
 est=pon(q,{t:'resp',uid:'a',r:1,x:resp(est,'a'),at:tic()});est=pon(q,{t:'basta',uid:'a',r:1,at:tic()});
 assert.equal(est.basta,null,'sin ¡Basta! en modo reloj');
 for(const u of ['a','b'])est=pon(q,{t:'listo',uid:u,r:1,e:'escribir',at:tic()});
 assert.equal(est.etapa,'revisar','todos terminaron');
});

test('Cada jugador propone: sin repetir, con cupo, y arranca cuando todos llenan',()=>{
 const p=sala(3,{temas:'cada',propias:2});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 assert.deepEqual([...est.debe].sort(),['a','b','c']);
 est=pon(p,{t:'propone',uid:'a',x:'Animal',at:tic()});
 est=pon(p,{t:'propone',uid:'b',x:'animal',at:tic()});
 assert.equal((est.propuestas.b||[]).length,0,'repetido');
 est=pon(p,{t:'propone',uid:'b',x:'Fruta',at:tic()});
 est=pon(p,{t:'propone',uid:'b',x:'Color',at:tic()});
 est=pon(p,{t:'propone',uid:'b',x:'Marca',at:tic()});
 assert.equal(est.propuestas.b.length,2,'cupo');
 est=pon(p,{t:'retira',uid:'c',x:'Fruta',at:tic()});assert.equal(est.propuestas.b.length,2,'no es suyo');
 est=pon(p,{t:'retira',uid:'a',x:'Fruta',at:tic()});assert.equal(est.propuestas.b.length,1,'el jefe modera');
 est=pon(p,{t:'propone',uid:'b',x:'Fruta',at:tic()});
 est=pon(p,{t:'propone',uid:'a',x:'Deporte',at:tic()});
 est=pon(p,{t:'propone',uid:'c',x:'Comida',at:tic()});
 assert.equal(est.etapa,'temas');
 est=pon(p,{t:'propone',uid:'c',x:'País',at:tic()});
 assert.equal(est.etapa,'escribir');
 assert.deepEqual([...est.temas],['Animal','Deporte','Color','Fruta','Comida','País']);
});

test('Los temas se cierran solos al vencer su plazo; al azar sale del banco',()=>{
 const p=sala(2,{temas:'azar',cuantos:6});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'b',at:tic()});
 assert.equal(est.temas.length,6);
 est=pon(p,{t:'cierra',uid:'b',e:'temas',at:tic()});assert.equal(est.etapa,'temas');
 tic(61000);est=pon(p,{t:'cierra',uid:'b',e:'temas',at:tic()});assert.equal(est.etapa,'escribir');
 assert.equal(est.temas.length,6);
});

test('Abandono: con uno solo gana; en la charla ya no cambia el ganador',()=>{
 let p=sala(2);let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});est=pon(p,{t:'abandona',uid:'b'});
 assert.equal(est.fase,'fin');assert.equal(est.ganador,'a');assert.equal(est.motivo,'abandono');
 p=sala(2,{rondas:3});est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});est=pon(p,{t:'empieza',uid:'a',at:tic()});
 for(let r=1;r<=3;r++){aEscribir(p,est);est=pon(p,{t:'resp',uid:'b',r,x:resp(est,'b'),at:tic()});
  for(const u of ['a','b'])est=pon(p,{t:'listo',uid:u,r,e:'escribir',at:tic()});
  est=revisaTodo(p,est,['a','b']);}
 assert.equal(est.etapa,'charla');assert.equal(est.decidido.ganador,'b');
 est=pon(p,{t:'abandona',uid:'b'});assert.equal(est.fase,'jugando');
 est=pon(p,{t:'listo',uid:'a',e:'charla',at:tic()});
 assert.equal(est.fase,'fin');assert.equal(est.ganador,'b');assert.equal(est.motivo,'puntos');
});

test('Una expulsión por votos se trata como abandono',()=>{
 const p=sala(3);let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 est=pon(p,{t:'voto',uid:'a',contra:'c'});est=pon(p,{t:'voto',uid:'b',contra:'c'});
 assert.ok(est.fuera.c);assert.equal(est.fase,'jugando');
});

test('meToca y progreso',()=>{
 const p=sala(2,{rondas:3});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 assert.ok(meToca(est,'a'));assert.ok(!meToca(est,'b'));
 est=pon(p,{t:'empieza',uid:'a',at:tic()});
 assert.ok(meToca(est,'b'));assert.equal(progreso(est,'basta'),0);
 aEscribir(p,est);for(const u of ['a','b'])est=pon(p,{t:'listo',uid:u,r:1,e:'escribir',at:tic()});
 est=revisaTodo(p,est,['a','b']);
 assert.ok(progreso(est,'basta')>0.3);
});

test('Las opciones de la sala no se llaman `modo` y existen en las tablas',()=>{
 const main=fs.readFileSync(path.join(__dirname,'../src/juegos-main.js'),'utf8');
 const bloque=main.slice(main.indexOf('  basta: ['),main.indexOf('\n  ],',main.indexOf('  basta: [')));
 assert.ok(bloque.length>50,'OPCIONES.basta');
 assert.doesNotMatch(bloque,/clave: "modo"/);
 for(const k of ['temas','propias','cuantos','rondas','tiempo','cierre','juez','letras','puntaje','charla'])assert.match(bloque,new RegExp('clave: "'+k+'"'));
});

test('Las reglas conocen Basta y su nodo de temas populares',()=>{
 const reglas=fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8');
 assert.match(reglas,/newData\.val\(\) === 'basta'/);
 assert.match(reglas,/\|basta\)\$\//);
 assert.match(reglas,/val\(\) !== 'basta'/,'jugadas/at');
 const r=JSON.parse(reglas).rules.bastaTemas;
 assert.ok(r&&r.$k,'bastaTemas');
 assert.match(r['.read'],/limitToLast <= 100/);
});

test('Revisión tema por tema: pasa cuando todos votan o vence el tiempo del tema',()=>{
 const p=sala(3,{revision:20});let est=reducir(p);
 assert.equal(ajustesBasta({}).revision,30);assert.equal(ajustesBasta({revision:7}).revision,30);assert.equal(ajustesBasta({revision:0}).revision,0);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});est=pon(p,{t:'empieza',uid:'a',at:tic()});aEscribir(p,est);
 for(const u of ['a','b','c'])est=pon(p,{t:'listo',uid:u,r:1,e:'escribir',at:tic()});
 assert.equal(est.etapa,'revisar');assert.equal(est.tema,0);
 const n=est.temas.length;
 // dos votan: todavía no
 est=pon(p,{t:'listo',uid:'a',r:1,e:'revisar',c:0,at:tic()});est=pon(p,{t:'listo',uid:'b',r:1,e:'revisar',c:0,at:tic()});
 assert.equal(est.tema,0);
 // un cierra antes de tiempo no vale
 est=pon(p,{t:'cierra',uid:'a',r:1,e:'revisar',c:0,at:tic()});assert.equal(est.tema,0);
 est=pon(p,{t:'listo',uid:'c',r:1,e:'revisar',c:0,at:tic()});
 assert.equal(est.tema,1,'todos votaron');assert.deepEqual([...est.listosYa],[]);
 // un «listo» atrasado del tema 0 no cuenta para el 1
 est=pon(p,{t:'listo',uid:'a',r:1,e:'revisar',c:0,at:tic()});assert.deepEqual([...est.listosYa],[]);
 // vence el plazo del tema: el cierra de ese tema pasa al siguiente; un relevo atrasado no salta otro
 assert.equal(est.plazo-est.desde,20000);
 tic(20500);const at=tic();
 est=pon(p,{t:'cierra',uid:'a',r:1,e:'revisar',c:1,at});assert.equal(est.tema,2);
 est=pon(p,{t:'cierra',uid:'b',r:1,e:'revisar',c:1,at:tic(1800)});assert.equal(est.tema,2,'relevo atrasado ignorado');
 est=revisaTodo(p,est,['a','b','c']);
 assert.equal(est.etapa,'escribir');assert.equal(est.r,2);assert.equal(est.historial.length,1);
 assert.equal(est.historial[0].tabla.a.length,n);
});

test('Revisión sin límite: espera a que todos voten (con tope de seguridad)',()=>{
 const p=sala(2,{revision:0});let est=reducir(p);
 est=pon(p,{t:'arranca',uid:'a',at:tic()});est=pon(p,{t:'empieza',uid:'a',at:tic()});aEscribir(p,est);
 for(const u of ['a','b'])est=pon(p,{t:'listo',uid:u,r:1,e:'escribir',at:tic()});
 assert.equal(est.etapa,'revisar');
 tic(120000);est=pon(p,{t:'cierra',uid:'a',r:1,e:'revisar',c:0,at:tic()});assert.equal(est.tema,0,'dos minutos no bastan');
 for(const u of ['a','b'])est=pon(p,{t:'listo',uid:u,r:1,e:'revisar',c:0,at:tic()});
 assert.equal(est.tema,1);
});

test('Puntaje por votos: base × parte de ✓, 20 si es la única y 0 sin ningún ✓',()=>{
 const temas=['Animal','País'],vivos=['a','b','c','d','e','f'];
 const resp={a:['Mono','Mali'],b:['Mapache','Mali'],c:['Mula',''],d:['Mosca',''],e:['Merluza',''],f:['Marmota','']};
 const base={temas,letra:'M',resp,vivos,juez:'mayoria',jefe:'a',puntaje:'proporcional'};
 let t=puntosRondaBasta({...base,obj:{}});
 assert.equal(t.a[0].p,10);assert.equal(t.a[0].si,5);assert.equal(t.a[0].de,5);
 assert.equal(t.a[1].p,5,'repetida 5 con todos los ✓');
 t=puntosRondaBasta({...base,obj:{a:{0:['b']},b:{0:['a','c','d','e','f']}}});
 assert.equal(t.a[0].p,8,'4 de 5 = 8');assert.equal(t.a[0].e,'unica');
 assert.equal(t.b[0].p,0);assert.equal(t.b[0].e,'rechazo','sin ningún ✓');
 t=puntosRondaBasta({...base,obj:{a:{0:['b','c','d']}}});assert.equal(t.a[0].p,4,'2 de 5 = 4, no la rechaza la mayoría');
 t=puntosRondaBasta({...base,obj:{a:{0:['a']}}});assert.equal(t.a[0].p,10,'quitarse el ✓ a sí mismo no cuenta');
 /* La única del tema conserva el 20. */
 const r2={a:['Mono'],b:[''],c:[''],d:[''],e:[''],f:['']};
 t=puntosRondaBasta({...base,temas:['Animal'],resp:r2,obj:{}});assert.equal(t.a[0].p,20);assert.equal(t.a[0].e,'sola');
 t=puntosRondaBasta({...base,temas:['Animal'],resp:r2,obj:{a:{0:['b']}}});assert.equal(t.a[0].p,16,'20 × 4/5');
 /* Con «decide el anfitrión» solo cuenta el ✓ del jefe. */
 t=puntosRondaBasta({...base,juez:'anfitrion',obj:{b:{0:['c','d']}}});assert.equal(t.b[0].p,10);assert.equal(t.b[0].de,1);
 t=puntosRondaBasta({...base,juez:'anfitrion',obj:{b:{0:['a']}}});assert.equal(t.b[0].p,0);
 assert.ok(BA_PUNTAJES.proporcional);assert.equal(ajustesBasta({puntaje:'proporcional'}).puntaje,'proporcional');
});

test('Voto a la mejor: una estrella por persona y ronda, +1, nunca a uno mismo',()=>{
 const p=sala(3,{rondas:3,temas:'anfitrion',mejor:'si'});let est=reducir(p);
 assert.equal(ajustesBasta({}).mejor,'no');assert.equal(ajustesBasta({mejor:'si'}).mejor,'si');
 est=pon(p,{t:'arranca',uid:'a',at:tic()});
 est=pon(p,{t:'lista',uid:'a',l:['Fruta','Animal','Color'],at:tic()});
 est=pon(p,{t:'empieza',uid:'a',at:tic()});aEscribir(p,est);
 for(const u of ['a','b','c'])est=pon(p,{t:'resp',uid:u,r:1,x:[est.letra+u+'x',est.letra+u+'y',est.letra+u+'z'],at:tic()});
 tic(130000);est=pon(p,{t:'cierra',uid:'c',r:1,e:'escribir',at:tic()});
 assert.equal(est.etapa,'revisar');
 est=pon(p,{t:'mejor',uid:'a',r:1,u:'b',c:1,at:tic()});assert.equal(est.mejores.a,undefined,'un tema que aún no se muestra');
 est=pon(p,{t:'mejor',uid:'a',r:1,u:'a',c:0,at:tic()});assert.equal(est.mejores.a,undefined,'a uno mismo no');
 est=pon(p,{t:'mejor',uid:'a',r:1,u:'b',c:0,at:tic()});assert.deepEqual({...est.mejores.a},{u:'b',c:0});
 est=pon(p,{t:'mejor',uid:'c',r:1,u:'b',c:0,at:tic()});
 for(const u of ['a','b','c'])est=pon(p,{t:'listo',uid:u,r:1,e:'revisar',c:0,at:tic()});
 est=pon(p,{t:'mejor',uid:'c',r:1,u:'a',c:1,at:tic()});assert.deepEqual({...est.mejores.c},{u:'a',c:1},'votar otra la mueve');
 est=pon(p,{t:'mejor',uid:'b',r:1,u:'a',c:1,at:tic()});est=pon(p,{t:'mejor',uid:'b',r:1,u:'a',c:1,no:true,at:tic()});assert.equal(est.mejores.b,undefined,'se retira');
 est=revisaTodo(p,est,['a','b','c']);
 const h=est.historial[0];
 assert.equal(h.tabla.b[0].p,11);assert.equal(h.tabla.b[0].m,1);assert.equal(h.tabla.a[1].p,11);
 assert.equal(h.suma.b,31);assert.equal(est.stats.b.estrellas,1);assert.equal(est.stats.a.estrellas,1);
 /* Sin la opción, la jugada no cuenta. */
 const q=sala(2);let e2=reducir(q);e2=pon(q,{t:'arranca',uid:'a',at:tic()});e2=pon(q,{t:'empieza',uid:'a',at:tic()});aEscribir(q,e2);
 for(const u of ['a','b'])e2=pon(q,{t:'listo',uid:u,r:1,e:'escribir',at:tic()});
 e2=pon(q,{t:'mejor',uid:'a',r:1,u:'b',c:0,at:tic()});assert.equal(e2.mejores.a,undefined);
});

test('El menú de temas dice una sola cosa que hacer, según quién mira',()=>{
 const {guiaTemasBasta}=context,g=(est,u)=>({...guiaTemasBasta(est,u)});
 let p=sala(3,{temas:'clasicos'}),est;est=pon(p,{t:'arranca',uid:'a',at:tic()});
 assert.deepEqual(g(est,'a'),{caso:'elige',falta:0});assert.deepEqual(g(est,'b'),{caso:'espera',falta:0});assert.deepEqual(g(est,''),{caso:'mira',falta:0});assert.equal(g(est,'zz').caso,'mira');
 p=sala(3,{temas:'cada',propias:2});est=pon(p,{t:'arranca',uid:'a',at:tic()});
 assert.deepEqual(g(est,'b'),{caso:'propon',falta:2});
 est=pon(p,{t:'propone',uid:'b',x:'Postre',at:tic()});assert.deepEqual(g(est,'b'),{caso:'propon',falta:1});
 est=pon(p,{t:'propone',uid:'b',x:'Río',at:tic()});assert.deepEqual(g(est,'b'),{caso:'listo',falta:0});assert.equal(g(est,'a').falta,2);
 est=pon(p,{t:'retira',uid:'b',x:'Río',at:tic()});assert.equal(g(est,'b').caso,'propon');
});

test('Lo que se mueve respeta «menos movimiento» y no deja ids repetidos',()=>{
 const html=fs.readFileSync('../juegos.html','utf8'),animo=fs.readFileSync('src/juegos/basta-animo.js','utf8'),pantalla=fs.readFileSync('src/juegos/basta.js','utf8');
 assert.match(html,/prefers-reduced-motion:reduce\)\{\.jg-basta,\.jg-basta \*[^}]*animation:none!important/);
 assert.match(animo,/removeAttribute\("id"\)/);
 /* Toda clase que anima lo suyo tiene su @keyframes en la hoja de estilos. */
 for(const k of new Set([...html.matchAll(/animation:(jgBa\w+)/g)].map(m=>m[1])))assert.ok(html.includes('@keyframes '+k+'{'),k);
});

/* ---------- el sonido ---------- */
const leeSon=f=>fs.readFileSync('src/juegos/'+f,'utf8').replace(/^import .*$/gm,'').replace(/\bexport\s+/g,'');
function moduloSon(hayTira){
 const T=[],S=[],R=[],c={document:{hidden:false},Math,Number,Set,Object,Array,Date,performance:{now:()=>c.t},t:1000,cargaTira(){},tocaTira:(u,trozo,op)=>{if(!hayTira)return false;T.push([trozo,op]);return true},suena:(n,v)=>S.push(n),
  setTimeout:(f,ms)=>{R.push({f,ms});return R.length-1},clearTimeout:k=>{if(R[k])R[k].f=()=>{}}};
 vm.createContext(c);
 vm.runInContext(leeSon('basta-sonidos.js')+'\n'+leeSon('basta-sonido.js')+';Object.assign(this,{BA_SONIDOS,BA_MEZCLA,BA_SUPLENTE,sonBa,sonTecla,tocaGuion,callaBa,guionIntro,guionRevisar,guionPlanilla,guionPodio});',c);
 return {c,T,S,R};
}
test('sonido: lo que la pantalla y los guiones piden existe, con su volumen, y la tira no se pisa',()=>{
 const {c}=moduloSon(true),pantalla=fs.readFileSync('src/juegos/basta.js','utf8'),synth=fs.readFileSync('src/juegos/sonido.js','utf8');
 const pide=new Set(['letra','borra']);
 for(const l of pantalla.matchAll(/sonBa\(([^;]*?)\)/g))for(const m of l[1].matchAll(/"(\w+)"/g))if(m[1]!=='objeta')pide.add(m[1]);
 for(const g of [c.guionIntro(8),c.guionRevisar([{escribe:true,puntos:true}],130,false),c.guionPlanilla(4,true),c.guionPodio(3,4,true)])for(const [,n] of g)pide.add(n);
 assert.ok(pide.size>=28,'la pantalla pide '+pide.size);
 for(const n of pide)assert.ok(c.BA_SONIDOS[n],'falta el sonido '+n);
 assert.deepEqual(Object.keys(c.BA_SONIDOS).filter(n=>!pide.has(n)),[],'sonidos que nadie toca');
 let fin=0;
 for(const [n,L] of Object.entries(c.BA_SONIDOS)){assert.ok(c.BA_MEZCLA[n]>0&&c.BA_MEZCLA[n]<=1,n);for(const [a,d] of L){assert.ok(a>=fin,n+' se pisa con el anterior');assert.ok(d>0.05);fin=a+d;}}
 for(const [n,f] of Object.entries(c.BA_SUPLENTE)){assert.ok(c.BA_SONIDOS[n],n);assert.ok(new RegExp('\\b'+f+':').test(synth),'suplente '+f);}
 assert.ok(!/[^\w]suena\(/.test(pantalla),'la pantalla toca por sonBa');
 assert.ok(fs.statSync('../juegos/basta/audio/efectos.mp3').size>1e5);
 assert.ok(c.BA_SONIDOS.basta.length>=3,'el grito tiene varias tomas');assert.match(pantalla,/!antes\.basta && gritado !== est\.r/,'el grito suena una vez por ronda');
});
test('sonido: no repite toma, el lápiz no se atropella y sin la tira suena el de antes',()=>{
 const {c,T}=moduloSon(true);
 for(let i=0;i<40;i++)c.sonBa('nota');
 for(let i=1;i<40;i++)assert.notEqual(T[i][0][0],T[i-1][0][0]);
 T.length=0;for(let i=0;i<20;i++){c.sonTecla(false);c.t+=20;}
 assert.ok(T.length>=6&&T.length<=8,T.length+' trazos en 0,4 s');
 const s=moduloSon(false);s.c.sonBa('basta');s.c.sonBa('letra');assert.deepEqual(s.S,['explota'],'el lápiz sin tira se calla');
});
test('sonido: los guiones siguen a las animaciones y uno nuevo corta al anterior',()=>{
 const {c,T,R}=moduloSon(true),html=fs.readFileSync('../juegos.html','utf8');
 /* Los tiempos del podio son los del CSS. */
 assert.match(html,/\.jg-ba-podio3\.entra \.jg-ba-escalon\{animation:jgBaSube \.7s \.1s/);assert.match(html,/escalon\.p2\{animation-delay:\.6s\}\.jg-ba-podio3\.entra \.jg-ba-escalon\.p1\{animation-delay:1\.2s\}/);
 assert.deepEqual([...c.guionPodio(3,0,true)].filter(g=>g[1]==='escalon').map(g=>g[0]),[100,600,1200]);
 assert.ok(!c.guionPodio(2,0,false).some(g=>g[1]==='fiesta'),'en empate no hay fiesta');
 const doce=c.guionRevisar(Array(12).fill({escribe:true,puntos:true}),83,false);
 assert.ok(doce.filter(g=>g[1]==='punto').every(g=>g[2].vol<=0.51),'con doce respuestas cada una baja');
 assert.equal(c.guionRevisar([{escribe:false,puntos:false}],130,false).length,2,'una respuesta vacía no se escribe ni puntúa');
 c.tocaGuion(c.guionIntro(5));const viejos=R.length;c.tocaGuion([[0,'sello']]);
 for(const r of R)r.f();
 assert.equal(viejos,6);assert.equal(T.length,1,'solo suena el último guion');
});
