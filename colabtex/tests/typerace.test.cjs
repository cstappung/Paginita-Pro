const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../src/juegos/motor.js'),'utf8').replace(/\bexport\s+/g,'');
const context={crypto:require('node:crypto').webcrypto};vm.createContext(context);
vm.runInContext(code+';Object.assign(this,{TR_CUENTA_MS,TR_HOLGURA_MS,TR_GRACIA_MS,TR_RESUMEN_MS,TR_PUNTOS,TR_LIMPIA,ajustesTyperace,clasificaTyperace,JUEGOS});',context);
const {reducir,meToca,progreso,TR_CUENTA_MS,TR_HOLGURA_MS,TR_GRACIA_MS,TR_RESUMEN_MS,TR_PUNTOS,TR_LIMPIA,ajustesTyperace}=context;
const M=require('../../juegos/typerace/motor.js');
const P=require('../../juegos/typerace/postales.js');
const llano=x=>JSON.parse(JSON.stringify(x));

const sala=(n,extra={})=>{
 const p={juego:'typerace',semilla:777,estado:'jugando',anfitrion:'a',cupo:10,jugadores:{},jugadas:{},...extra};
 for(let i=0;i<n;i++)p.jugadores['abcdefghij'[i]]={nombre:'abcdefghij'[i].toUpperCase(),orden:i};
 return p;
};
const mover=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]=j;return reducir(p);};
const T0=1e6, SAL=T0+TR_CUENTA_MS;

test('el texto es determinista y su prefijo no cambia al pedir más',()=>{
 for(const texto of ['palabras','postales','frases','cuentos'])for(const idioma of ['es','en']){
  const a=M.palabras({texto,idioma},42,60),b=M.palabras({texto,idioma},42,400);
  assert.equal(a.length,60);
  assert.deepEqual(a,b.slice(0,60),texto+'/'+idioma);
  assert.deepEqual(a,M.palabras({texto,idioma},42,60));
  assert.notDeepEqual(a,M.palabras({texto,idioma},43,60));
 }
 const w=M.palabras({texto:'palabras'},1,500);
 for(let i=1;i<w.length;i++)assert.notEqual(w[i],w[i-1],'no repite la palabra anterior');
});

test('sin tildes quita acentos y deja la ñ; en inglés no hay opción',()=>{
 assert.equal(M.sinAcentos('canción pingüino árbol niño'),'cancion pinguino arbol niño');
 const sin=M.palabras({texto:'cuentos',idioma:'es',acentos:0},9,300).join(' ');
 assert.ok(!/[áéíóúü]/i.test(sin));
 assert.equal(M.ajustes({idioma:'en',acentos:0}).acentos,true);
});

test('el libre siempre va con reloj, y los ajustes raros se recortan',()=>{
 assert.equal(M.ajustes({largo:0,final:'todos'}).final,'tiempo');
 assert.deepEqual(M.ajustes({largo:7,tiempo:9999,texto:'x',final:'y'}),{idioma:'es',texto:'palabras',largo:50,final:'margen',tiempo:60,acentos:true,etapas:1,turbos:true});
 assert.deepEqual(JSON.parse(JSON.stringify(ajustesTyperace({largo:0}))),M.ajustes({largo:0}),'el reductor y la pantalla leen igual la sala');
 assert.deepEqual(JSON.parse(JSON.stringify(ajustesTyperace({idioma:'en',texto:'frases',largo:100,final:'primero',tiempo:30}))),M.ajustes({idioma:'en',texto:'frases',largo:100,final:'primero',tiempo:30}));
 for(const o of [{etapas:3,turbos:0},{etapas:4,turbos:'1'},{etapas:'5',texto:'postales'},{turbos:null}])assert.deepEqual(llano(ajustesTyperace(o)),M.ajustes(o));
});

test('el tecleo sin «estricto» (las pruebas viejas): errores, espacio, volver a la palabra mala y la última sin espacio',()=>{
 const s=M.crear(['hola','mundo','feliz']);
 assert.equal(M.escribe(s,'h',1000),'ok');
 assert.equal(M.escribe(s,'hx',1100),'mal');
 M.escribe(s,'h',1150);M.escribe(s,'hola',1300);
 assert.equal(M.espacio(s,1400),'palabra');
 M.escribe(s,'mudno',1800);
 assert.equal(M.espacio(s,1900),'mal');
 assert.equal(M.retrocede(s),'mudno','vuelve a la palabra mala con lo escrito');
 M.escribe(s,'mu',1950);M.escribe(s,'mundo',2100);M.espacio(s,2200);
 assert.equal(M.retrocede(s),null,'la palabra bien escrita ya no se toca');
 assert.equal(M.escribe(s,'feliz',3000),'fin');
 assert.ok(s.fin);
 const c=M.cuentas(s,9999);
 assert.equal(c.ms,2000);
 assert.equal(c.c,'hola mundo feliz'.length);
 assert.equal(c.p,3);
 assert.equal(c.avance,1);
 assert.ok(c.prec<100&&c.e>0);
 assert.equal(c.ppm,Math.round(16/5/(2/60)));
});

test('hasta que todos terminen: gana el más rápido aunque llegue su meta después',()=>{
 const p=sala(3,{final:'todos'});
 let e=reducir(p);
 assert.equal(e.etapa,'arranque');
 e=mover(p,{t:'arranca',uid:'a',at:T0});
 assert.equal(e.salida,SAL);
 assert.equal(e.plazo,0);
 mover(p,{t:'arranca',uid:'b',at:T0+500});
 assert.equal(reducir(p).salida,SAL,'el segundo arranca del relevo no hace nada');
 e=mover(p,{t:'meta',uid:'b',at:SAL+30000,ok:1,c:250,e:2,p:50,ms:30000});
 assert.equal(e.fase,'jugando');
 assert.ok(meToca(e,'a')&&!meToca(e,'b'));
 mover(p,{t:'meta',uid:'c',at:SAL+40000,ok:1,c:250,e:0,p:50,ms:40000});
 /* La meta de a llega tarde (red lenta) pero dice que tardó menos. */
 e=mover(p,{t:'meta',uid:'a',at:SAL+29500,ok:1,c:250,e:5,p:50,ms:29000});
 assert.equal(e.fase,'fin');
 assert.equal(e.ganador,'a');
 assert.equal(e.motivo,'tecleo');
 assert.deepEqual([...e.orden],['a','b','c']);
 assert.equal(e.puntos.b,100);
});

test('una meta no puede decir que tardó menos de lo que pasó desde la largada',()=>{
 const p=sala(2);
 mover(p,{t:'arranca',uid:'a',at:T0});
 const e=mover(p,{t:'meta',uid:'a',at:SAL+5000,ok:1,c:250,e:0,p:50,ms:999999});
 assert.ok(e.metas.a.ms<=6500);
 const q=sala(2);
 mover(q,{t:'arranca',uid:'a',at:T0});
 assert.equal(mover(q,{t:'meta',uid:'a',at:T0+100,ok:1,c:250,e:0,p:50,ms:10}).metas.a,undefined,'antes de la largada no vale');
});

test('termina el primero: los demás quedan donde iban y no pueden llegar después',()=>{
 const p=sala(3,{final:'primero'});
 mover(p,{t:'arranca',uid:'a',at:T0});
 let e=mover(p,{t:'meta',uid:'c',at:SAL+20000,ok:1,c:200,e:0,p:40,ms:20000});
 assert.equal(e.etapa,'cierre');
 assert.equal(e.corte,SAL+20000);
 e=mover(p,{t:'meta',uid:'a',at:SAL+21000,ok:1,c:200,e:0,p:40,ms:20500});
 assert.equal(e.metas.a.ok,0,'llegó después del corte: queda a medias');
 assert.equal(e.fase,'jugando');
 e=mover(p,{t:'corta',uid:'a',at:SAL+20000+1000});
 assert.equal(e.fase,'jugando','el corta antes de la holgura no cierra');
 e=mover(p,{t:'corta',uid:'a',at:SAL+20000+TR_HOLGURA_MS});
 assert.equal(e.fase,'fin');
 assert.equal(e.ganador,'c');
 assert.deepEqual([...e.orden],['c','a','b']);
});

test('con límite de tiempo gana quien más escribió bien, y la meta tardía no cuenta',()=>{
 const p=sala(3,{final:'tiempo',tiempo:30,largo:0});
 let e=mover(p,{t:'arranca',uid:'a',at:T0});
 assert.equal(e.plazo,SAL+30000);
 e=mover(p,{t:'meta',uid:'a',at:SAL+30200,ok:0,c:180,e:4,p:36,ms:30000});
 assert.equal(e.corte,SAL+30000);
 mover(p,{t:'meta',uid:'b',at:SAL+30300,ok:0,c:180,e:1,p:36,ms:30000});
 e=mover(p,{t:'meta',uid:'c',at:SAL+30000+TR_HOLGURA_MS+500,ok:0,c:400,e:0,p:80,ms:30000});
 assert.equal(e.metas.c,undefined,'fuera de la holgura no vale');
 e=mover(p,{t:'corta',uid:'b',at:SAL+30000+TR_HOLGURA_MS+800});
 assert.equal(e.fase,'fin');
 assert.equal(e.ganador,'b','mismos caracteres, menos errores');
 assert.equal(e.motivo,'cronometro');
 assert.equal(e.puntos.a,72);
});

test('solo: el anfitrión empieza con uno y corre contra el reloj',()=>{
 const p=sala(1,{estado:'esperando',cupo:4});
 assert.equal(reducir(p).fase,'espera');
 p.estado='jugando';
 mover(p,{t:'arranca',uid:'a',at:T0});
 const e=mover(p,{t:'meta',uid:'a',at:SAL+10000,ok:1,c:100,e:0,p:20,ms:10000});
 assert.equal(e.fase,'fin');
 assert.equal(e.ganador,'a');
 assert.ok(progreso(reducir(sala(1)),'typerace')===0);
});

test('abandonar y ser expulsado cuentan como irse; si se van todos, nadie gana',()=>{
 const p=sala(3);
 mover(p,{t:'arranca',uid:'a',at:T0});
 mover(p,{t:'meta',uid:'a',at:SAL+9000,ok:1,c:100,e:0,p:20,ms:9000});
 let e=mover(p,{t:'abandona',uid:'c'});
 assert.deepEqual([...e.debe],['b']);
 e=mover(p,{t:'voto',uid:'a',contra:'b'});
 assert.equal(e.fase,'fin','con c fuera, el voto de a basta para echar a b');
 assert.equal(e.ganador,'a');
 const q=sala(2);
 mover(q,{t:'arranca',uid:'a',at:T0});
 mover(q,{t:'abandona',uid:'a'});
 e=mover(q,{t:'abandona',uid:'b'});
 assert.equal(e.fase,'fin');
 assert.equal(e.ganador,'');
 const r=sala(2);
 mover(r,{t:'arranca',uid:'a',at:T0});
 e=mover(r,{t:'abandona',uid:'b'});
 assert.equal(e.fase,'jugando','quien queda sigue corriendo');
 e=mover(r,{t:'meta',uid:'a',at:SAL+9000,ok:1,c:100,e:0,p:20,ms:9000});
 assert.equal(e.ganador,'a');
});

test('una robot-carrera de diez llega al final',()=>{
 const p=sala(10,{final:'todos',largo:25});
 mover(p,{t:'arranca',uid:'a',at:T0});
 const ids='abcdefghij'.split('');
 ids.forEach((u,i)=>mover(p,{t:'meta',uid:u,at:SAL+20000+i*700,ok:1,c:150,e:i,p:25,ms:20000+i*700}));
 const e=reducir(p);
 assert.equal(e.fase,'fin');
 assert.deepEqual([...e.orden],ids);
 assert.equal(e.ganador,'a');
});

/* ---------- la carrera nueva: tecleo estricto, turbos, puestos y copa ---------- */
const teclea=(s,w,t)=>{for(let k=1;k<=w.length;k++)M.escribe(s,w.slice(0,k),t+k*50);return M.espacio(s,t+w.length*50+40);};

test('estricto: aporrear teclas y espacios no avanza ni gana',()=>{
 const s=M.crear(['hola','mundo','feliz','dia'],false,{estricto:true});
 for(let i=0;i<50;i++)assert.equal(teclea(s,'zxcv',1000+i*400),'repite');
 assert.equal(s.i,0);assert.ok(!s.fin);
 assert.equal(M.cuentas(s,30000).d,0,'la tecla no se movió');
 assert.equal(teclea(s,'hola',40000),'palabra');
 assert.equal(M.retrocede(s),null,'en estricto no se vuelve atrás');
 /* Una entrada que trae varias palabras de una vez (el celular) también. */
 assert.equal(M.entrada(s,'mundo felix ',41000),'repite');
 assert.equal(s.i,2);assert.equal(s.esc,'');
 M.entrada(s,'feliz di',42000);assert.equal(M.entrada(s,'dia',42100),'fin');
 const c=M.cuentas(s,99999);
 assert.equal(c.c,'hola mundo feliz dia'.length);assert.equal(c.d,c.total);assert.equal(c.avance,1);
 assert.equal(c.rachaMax,1,'una palabra que se repitió no cuenta para la racha');
 assert.ok(c.prec<30);
});

test('los turbos ahorran palabras del final, nunca la que viene, y no suben las ppm',()=>{
 const pal=M.palabras({texto:'palabras'},5,30),s=M.crear(pal,false,{estricto:true,turbos:true,semilla:9});
 const marcas=Object.keys(s.marcas).map(Number);
 assert.ok(marcas.length>=2&&marcas.every(k=>k>=3&&k<27),'ni al partir ni en la recta final');
 while(s.i<marcas[0])teclea(s,pal[s.i],s.i*1000+1000);
 M.escribe(s,'¡',20000);M.escribe(s,'',20010);              // un error y se corrige
 teclea(s,pal[s.i],20100);
 assert.equal(s.pend,0,'con un error no hay turbo');
 while(s.i<marcas[1])teclea(s,pal[s.i],30000+s.i*1000);
 teclea(s,pal[s.i],60000);
 assert.equal(s.pend,1);s.pend--;
 const antes=M.cuentas(s,61000);
 assert.equal(M.impulsa(s,3),3);
 const d=M.cuentas(s,61000);
 assert.equal(M.hasta(s),27);assert.ok(d.d>antes.d);assert.equal(d.ppm,antes.ppm);assert.equal(d.turbos,1);
 while(!s.fin&&s.i<30)teclea(s,pal[s.i],70000+s.i*1000);
 assert.ok(s.fin);assert.equal(s.hechas.length,27);
 const f=M.cuentas(s,1e6);assert.equal(f.d,f.total,'la meta es la misma para todos');
 /* Con el texto casi terminado no queda qué ahorrar. */
 const q=M.crear(['uno','dos','tres'],false,{estricto:true,turbos:true});assert.equal(M.impulsa(q,3),1);
});

test('el turbo ayuda más a quien va más atrás',()=>{
 assert.deepEqual([1,2,3,4].map(p=>M.fuerzaTurbo(p,4)),[1,2,2,3]);
 assert.deepEqual([1,2].map(p=>M.fuerzaTurbo(p,2)),[1,2]);
 assert.equal(M.fuerzaTurbo(1,1),1);
});

test('las marcas de turbo no cambian al alargar el contrarreloj',()=>{
 const aj={largo:0,texto:'palabras'};
 const s=M.crear(M.textoCarrera(aj,3,0,120),true,{estricto:true,turbos:true,semilla:3}),a={...s.marcas};
 M.alarga(s,M.textoCarrera(aj,3,0,260));
 assert.equal(s.pal.length,260);
 for(const k in a)assert.ok(s.marcas[k],'la '+k);
});

test('los puestos en vivo: llegados por tiempo, el resto por distancia, y los empates no bailan',()=>{
 const L=[{id:'a',d:10},{id:'b',d:90,ms:5000},{id:'c',d:90,ms:4000},{id:'d',d:40},{id:'e',d:40}];
 assert.deepEqual(M.puestos(L),['c','b','d','e','a']);
 assert.deepEqual(M.puestos(L,['a','e','d','b','c']),['c','b','e','d','a']);
});

test('el texto de cada etapa: exacto en palabras, entero en lo demás y distinto entre etapas',()=>{
 for(const etapas of [1,3,5])for(const texto of ['palabras','postales','frases','cuentos'])for(const largo of [10,25,50,100,200])for(const idioma of ['es','en']){
  const aj={etapas,texto,largo,idioma},T=Array.from({length:etapas},(_,k)=>M.textoCarrera(aj,91,k));
  T.forEach((t,k)=>{
   assert.deepEqual(t,M.textoCarrera(aj,91,k),'todos sacan el mismo');
   if(texto==='palabras')assert.equal(t.length,largo);
   else{assert.match(t[t.length-1],/[.!?]["»”]?$/,'acaba en punto');assert.ok(t.length>=largo/2&&t.length<=largo*2+45,`${texto} ${largo}: ${t.length}`);}
   if(k)assert.notDeepEqual(t,T[k-1]);
  });
 }
});

test('el camino: cinco zonas de norte a sur, tres postales en cada una, y las copas bajan',()=>{
 assert.equal(P.ZONAS.length,5);assert.equal(P.POSTALES.length,15);
 for(const [i,p] of P.POSTALES.entries()){
  assert.equal(p.zona,P.ZONAS[Math.floor(i/3)].id);
  for(const l of ['es','en']){assert.ok(p[l].split(' ').length>=35&&p[l].split(' ').length<=70,p.id+' '+l);assert.doesNotMatch(p[l],/\s\s|[“”—…]/,'solo lo que sale del teclado: '+p.id);}
 }
 const Z=P.ZONAS.map(z=>z.id);
 for(let s=0;s<6;s++){
  assert.deepEqual(M.rutaDe({etapas:1},s,0),Z);
  assert.deepEqual([0,1,2,3,4].map(k=>M.rutaDe({etapas:5},s,k)[0]),Z);
  const t=[0,1,2].map(k=>Z.indexOf(M.rutaDe({etapas:3},s,k)[0]));assert.ok(t[0]<t[1]&&t[1]<t[2]);
 }
});

const meta=(uid,k,at,ms,extra={})=>({t:'meta',uid,k,at,ok:1,c:150,e:1,p:25,d:180,tb:1,r:8,ms,...extra});

test('el margen: llega el primero y quedan 30 segundos',()=>{
 const p=sala(3);
 mover(p,{t:'arranca',uid:'a',k:0,at:T0});
 let e=mover(p,meta('b',0,SAL+20000,20000));
 assert.ok(e.gracia);assert.equal(e.plazo,SAL+20000+TR_GRACIA_MS);assert.equal(e.fase,'jugando');
 e=mover(p,meta('a',0,SAL+40000,40000));
 assert.equal(e.metas.a.ok,1,'dentro del margen se llega');assert.equal(e.plazo,SAL+20000+TR_GRACIA_MS,'el margen no se renueva');
 e=mover(p,meta('c',0,SAL+50500,50000,{ok:1,d:120}));
 assert.equal(e.metas.c.ok,0);assert.equal(e.fase,'fin');assert.equal(e.ganador,'b');assert.deepEqual([...e.orden],['b','a','c']);
});

test('una copa de 3 etapas: puntos por puesto, limpia, general y ganador',()=>{
 const p=sala(3,{etapas:3});let t=T0;
 const corre=(k,orden,limpias=[])=>{
  let e=mover(p,{t:'arranca',uid:'a',k,at:t});
  assert.equal(e.k,k);assert.equal(e.etapa,'carrera');assert.deepEqual(Object.keys(e.metas),[]);
  const s=e.salida;
  orden.forEach((u,i)=>{e=mover(p,meta(u,k,s+10000+i*1000,10000+i*1000,{e:limpias.includes(u)?0:2}));});
  t=s+20000;return e;
 };
 let e=corre(0,['a','b','c'],['b']);
 assert.equal(e.etapa,'resumen');assert.equal(e.fase,'jugando');
 assert.deepEqual(llano(e.total),{a:TR_PUNTOS[0],b:TR_PUNTOS[1]+TR_LIMPIA,c:TR_PUNTOS[2]});
 assert.equal(progreso(e,'typerace')>0.3&&progreso(e,'typerace')<0.4,true);
 /* La siguiente no parte antes de tiempo salvo que todos digan «lista». */
 const antes=e.resumenHasta-1000;
 assert.equal(mover(p,{t:'arranca',uid:'a',k:1,at:antes}).k,0);
 mover(p,{t:'lista',uid:'a',k:0,at:antes});mover(p,{t:'lista',uid:'b',k:0,at:antes});
 assert.equal(mover(p,{t:'arranca',uid:'a',k:1,at:antes}).k,0,'falta c');
 mover(p,{t:'lista',uid:'c',k:0,at:antes});t=antes+1;
 e=corre(1,['c','b','a']);
 assert.deepEqual(llano(e.total),{a:16,b:18,c:16});
 assert.deepEqual([...e.general],['b','c','a'],'a igualdad, la misma cantidad de etapas y el mejor puesto de la última');
 mover(p,meta('a',0,t,900));assert.equal(reducir(p).total.a,16,'una meta de otra etapa no cuenta');
 t=e.resumenHasta;
 e=corre(2,['b','c','a']);
 assert.equal(e.fase,'fin');assert.equal(e.motivo,'copa');assert.equal(e.ganador,'b');
 assert.equal(e.historial.length,3);assert.equal(e.puntos.b,28);assert.equal(e.stats.b.ganadas,1);assert.equal(e.stats.b.limpias,1);
 assert.equal(e.stats.a.turbos,3);
});

test('en la copa, quien no llega dentro del margen se lleva un punto; quien se va, ninguno más',()=>{
 const p=sala(3,{etapas:3});
 mover(p,{t:'arranca',uid:'a',k:0,at:T0});
 mover(p,meta('a',0,SAL+9000,9000));
 mover(p,{t:'abandona',uid:'c'});
 let e=mover(p,meta('b',0,SAL+39100,39000,{ok:0,d:60,c:60}));
 assert.equal(e.etapa,'resumen');assert.equal(e.total.b,1);assert.equal(e.total.c,0);
 assert.deepEqual([...e.general],['a','b','c']);
 e=mover(p,{t:'abandona',uid:'b'});
 assert.equal(e.fase,'fin','queda uno: la copa termina');assert.equal(e.ganador,'a');assert.equal(e.motivo,'abandono');
});

test('los logros miran todas las etapas, no solo la última',()=>{
 const sin=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
 const c={crypto:require('node:crypto').webcrypto};vm.createContext(c);
 vm.runInContext(sin('src/juegos/motor.js')+'\n'+sin('src/juegos/logros.js')+'\n;globalThis.__L={detecta,reducir};',c);
 const p=sala(2,{etapas:3,largo:25});
 mover(p,{t:'arranca',uid:'a',k:0,at:T0});
 mover(p,meta('a',0,SAL+15000,15000,{e:0}));mover(p,meta('b',0,SAL+15400,15400));
 const e=c.__L.reducir(p);
 const mios=c.__L.detecta(p,e,'a').map(l=>l.id||l);
 for(const id of ['cien','limpio','foto'])assert.ok(mios.includes(id),id+' en '+mios);
 assert.ok(!c.__L.detecta(p,e,'b').map(l=>l.id||l).includes('foto'));
});

/* ---------- un jugador ---------- */
test('los rivales: tres distintos por parada, más rápidos hacia el sur y hacia arriba de nivel',()=>{
 const top=(i,n)=>M.rivalesViaje(i,n)[0].ppm;
 for(const n of ['paseo','ruta','carrera'])for(let i=0;i<M.PARADAS;i++){
  const R=M.rivalesViaje(i,n);
  assert.equal(new Set(R.map(r=>r.id)).size,3);
  assert.ok(R[0].ppm>R[1].ppm&&R[1].ppm>R[2].ppm);
  assert.deepEqual(R,M.rivalesViaje(i,n),'siempre los mismos en la misma parada');
  if(i)assert.ok(top(i,n)>=top(i-1,n));
 }
 assert.ok(top(0,'paseo')<=22&&top(14,'carrera')>=110&&top(5,'ruta')>top(5,'paseo'));
 /* Avanzan siempre y su promedio es el que dicen. */
 const r=M.rivalesViaje(7,'ruta')[0];let a=0;
 for(let t=0;t<60000;t+=50){const d=M.dRival(r,t);assert.ok(d>=a-1e-9);a=d;}
 assert.ok(Math.abs(a-r.ppm*5)<r.ppm*0.35,'un minuto a '+r.ppm+' ppm: '+a);
 const ms=M.llegaRival(r,250);assert.ok(M.dRival(r,ms)>=249.9&&M.dRival(r,ms-20)<250);
});

test('el fantasma repite la mejor carrera',()=>{
 const h=[[400,.1],[800,.1],[2000,1]];
 assert.equal(M.dFantasma(h,0),0);assert.ok(Math.abs(M.dFantasma(h,200)-.05)<1e-9);
 assert.equal(M.dFantasma(h,600),.1);assert.equal(M.dFantasma(h,9999),1);assert.equal(M.dFantasma(null,5),0);
});

test('el Viaje: estrellas por puesto, paradas que se abren y lo mejor de cada lado',()=>{
 assert.deepEqual([1,2,3,4,0].map(M.estrellasPuesto),[3,2,1,0,0]);
 let v=M.leeViaje(null);
 assert.ok(M.abierta(v,0)&&!M.abierta(v,1));
 v=M.anotaViaje(v,'paseo',0,2);
 assert.ok(M.abierta(v,1),'con una estrella en cualquier nivel');assert.ok(!M.abierta(v,2));
 v=M.anotaViaje(v,'paseo',0,1);assert.equal(v.e.paseo[0],'2','un resultado peor no borra el mejor');
 const otro=M.anotaViaje(M.anotaViaje(null,'ruta',0,3),'paseo',1,1),j=M.mezclaViaje(v,otro);
 assert.equal(j.e.paseo.slice(0,2),'21');assert.equal(j.e.ruta[0],'3');
 assert.equal(M.sumaViaje(j,'paseo'),3);
 /* Lo guardado puede venir roto. */
 for(const x of [null,5,{e:7},{e:{ruta:'9x3'}},{e:{ruta:'3'.repeat(99)}}]){const l=M.leeViaje(x);for(const n in l.e)assert.match(l.e[n],/^[0-3]{15}$/);}
});
