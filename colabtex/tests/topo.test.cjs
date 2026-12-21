/* El Topo en tiempo real (motor.js `redTopo` / `auditaTopo`, topo-mapa.js).
   Los robots no caminan: escriben lo que escribiría su pantalla, con un
   reloj de servidor simulado que avanza un segundo por vuelta. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('src/juegos/motor.js','utf8').replace(/\bexport\s+/g,'');
const context={crypto:require('node:crypto').webcrypto,TextEncoder,setTimeout};vm.createContext(context);
vm.runInContext(code+';Object.assign(this,{pkTp,llaveTp,llaveRepTp,porTp,abrePorTp,vectorTp,TP_T,TP_L,TP_ESTACIONES,TP_MAX_JUGADAS});',context);
const {reducir,meToca,progreso,ganoEn,compromiso,pkTp,llaveTp,llaveRepTp,mezclaPr,quitaPr,rolTp,censoTp,mascaraTp,pksTp,porTp,abrePorTp,auditaTopo,jugadoresDe,TP_T,TP_L,TP_ESTACIONES}=context;
/* La planta (datos) va antes de la geometría que la lee; el import se quita. */
const mapa=(fs.readFileSync('src/juegos/topo-planta.js','utf8')+'\n'+fs.readFileSync('src/juegos/topo-mapa.js','utf8').replace(/^import .*$/m,'')).replace(/\bexport\s+/g,'');
const cm={};vm.createContext(cm);vm.runInContext(mapa+';Object.assign(this,{TP_MAPA,TP_TILE,TP_RADIO,TP_ALCANCE,TP_PUERTAS,libreTp,pxTp,salaEnTp,sueloTp,mueveTp,seVeTp,vistaTp,salidaTp,puertaTp});',cm);
const J=x=>JSON.parse(JSON.stringify(x));
const nombres='abcdefghij'.split('');

async function sala(nj,semilla,ops={}){
 const p={juego:'topo',estado:'jugando',cupo:10,semilla,jugadores:{},jugadas:{},...ops},sec={};
 for(let i=0;i<nj;i++){
  const u=nombres[i],sem=(semilla*7919+i*104729)>>>0,sal='sal'+semilla+u;
  sec[u]={sem,sal};
  p.jugadores[u]={nombre:u.toUpperCase(),orden:i,hmazo:await compromiso(sem,sal),pk:pkTp(sem,sal)};
 }
 return {p,sec};
}
let reloj=1e6;
const mover=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]={at:reloj,...j};return reducir(p)};
const azar=s=>{let x=s>>>0||1;return()=>((x=(x*1103515245+12345)>>>0)/4294967296);};

/* Una vuelta de lo que mandaría cada pantalla. `T` guarda lo que cada robot sabe de sí. */
function vuelta(p,est,sec,r,M,trampa){
 const js=jugadoresDe(p),out=[];
 const rol=u=>rolTp(est,u,sec[u]);
 for(const u of Object.keys(sec)){
  if(est.fuera[u])continue;
  const s=sec[u],ll=llaveTp(s.sem,s.sal),yo=M[u]=M[u]||{tareas:0,ult:0,sab:''};
  if(est.fase==='fin'){if(!est.semillas[u])out.push({t:'s',uid:u,sem:s.sem,sal:s.sal});continue;}
  if(est.etapa==='reparto'){
   if(est.debe[0]!==u)continue;
   const R=est.reparto,m=R.orden.length,lr=llaveRepTp(ll,R.e);
   out.push(R.paso<m?{t:'mezcla',uid:u,e:R.e,x:mezclaPr(R.x,lr,m)}:{t:'quita',uid:u,e:R.e,x:quitaPr(R.x,lr,m,m,R.orden.indexOf(u))});
   return out;   // el reparto es de a uno
  }
  const papel=rol(u),vivo=est.vivos[u];
  if(est.muertos[u]&&est.muertos[u].como==='expulsado'&&!est.semillas[u])out.push({t:'s',uid:u,sem:s.sem,sal:s.sal});
  /* El censo. */
  const C=est.censo;
  if(C&&C.part.includes(u)&&!C.v[u]&&reloj>=C.desde+TP_T.censo){
   const mentira=trampa.censo===u;
   out.push({t:'c',uid:u,f:C.f,v:censoTp(est,js,u,s,{tareas:papel==='tecnico'?yo.tareas:(trampa.tareas===u?2:0),vivo,topo:mentira?false:papel==='topo',luces:yo.sab==='luces'||trampa.sab===u,gen:yo.sab==='gen'})});
   yo.sab='';
  }
  if(est.etapa==='juego'){
   if(papel==='tecnico'&&yo.tareas<est.T&&r()<0.05)yo.tareas++;
   if(papel==='topo'&&!est.sabotaje&&(M.flojos||r()<0.02))yo.sab=M.flojos||r()<0.4?'gen':'luces';
   /* Ataques: el topo elige a alguien; si es técnico, es la víctima quien escribe. */
   const puede=reloj-est.tramo.desde>=TP_T.enfria0&&(yo.ult<est.tramo.desde||reloj-yo.ult>=TP_T.enfria);
   if(vivo&&(papel==='topo'||trampa.mata===u)&&puede&&!M.flojos&&r()<0.12){
    const blancos=Object.keys(sec).filter(x=>x!==u&&est.vivos[x]&&!est.fuera[x]);
    const v=blancos[Math.floor(r()*blancos.length)];
    if(v&&rol(v)==='tecnico'){
     const lv=llaveTp(sec[v].sem,sec[v].sal);
     out.push({t:'muere',uid:v,x:100,y:100,por:trampa.por===v?'zzzz':porTp(lv,est.idx[u])});
     yo.ult=reloj;
    }
   }
   if(vivo&&papel==='tecnico'&&est.cuerpos.length&&r()<0.3)out.push({t:'reunion',uid:u,cuerpo:est.cuerpos[0].uid});
   if(vivo&&!M.flojos&&!est.botones[u]&&r()<0.004)out.push({t:'reunion',uid:u});
   const B=est.sabotaje;
   if(B&&vivo&&papel==='tecnico'&&r()<0.25){
    if(B.tipo==='luces')out.push({t:'repara',uid:u,s:'luces'});
    else{const libre=[0,1].find(i=>!B.paneles[i]);if(libre!=null&&!Object.values(B.paneles).includes(u)&&!M.flojos)out.push({t:'repara',uid:u,s:'gen',p:libre});}
   }
  }
  if(est.etapa==='reunion'&&vivo&&est.reunion.votos[u]===undefined&&reloj>=est.reunion.charla&&r()<0.5){
   const cand=Object.keys(sec).filter(x=>x!==u&&est.vivos[x]&&!est.fuera[x]);
   /* Los técnicos aciertan algo más que el azar si alguien ha visto al topo. */
   const topos=cand.filter(x=>rol(x)==='topo');
   const a=r()<0.25?'':papel==='tecnico'&&topos.length&&r()<0.35?topos[0]:cand[Math.floor(r()*cand.length)];
   out.push({t:'vota',uid:u,a});
  }
 }
 return out;
}

async function partida(nj,semilla,ops={},trampa={},opc={}){
 const {p,sec}=await sala(nj,semilla,ops);
 const r=azar(semilla),M={flojos:!!opc.flojos};
 reloj=1e6;
 let est=reducir(p);
 for(let k=0;k<6000;k++){
  if(opc.abandona&&!est.fuera[opc.abandona.uid]&&est.fase!=='fin'&&est.rondas>=opc.abandona.ronda){est=mover(p,{t:'abandona',uid:opc.abandona.uid});continue;}
  const js=vuelta(p,est,sec,r,M,trampa);
  for(const j of js)est=mover(p,j);
  if(est.fase==='fin'&&Object.keys(sec).every(u=>est.fuera[u]||est.semillas[u]))break;
  reloj+=1000;
 }
 return {p,sec,est};
}

test('el mapa: estaciones en su sala, salidas y madrigueras libres',()=>{
 const {TP_MAPA:M,libreTp,pxTp,salaEnTp,salidaTp}=cm;
 assert.equal(M.estaciones.length,TP_ESTACIONES);
 M.estaciones.forEach((e,i)=>{const q=pxTp(e);const k=salaEnTp(q.x,q.y);assert.ok(k>=0,e.n+' fuera de sala');
  assert.equal(M.salas[k].id,e.sala,e.n+' no está en '+e.sala);assert.equal(e.id,'e'+i);});
 for(const t of M.tuneles){const q=pxTp(t);assert.ok(libreTp(q.x,q.y),'túnel tapado');}
 for(let n=4;n<=10;n++)for(let a=0;a<n;a++){const q=salidaTp(a,n);assert.ok(libreTp(q.x,q.y),'salida '+a+'/'+n);}
 assert.equal(new Set(M.salidas.map(s=>s.x+','+s.y)).size,10);
 assert.equal(new Set(M.tuneles.map(t=>t.red)).size,3);
 for(let r=0;r<3;r++)assert.equal(M.tuneles.filter(t=>t.red===r).length,3);
 assert.equal(M.rejilla.length,M.h);for(const f of M.rejilla)assert.equal(f.length,M.w);
 assert.ok(M.salas.length>=11&&M.salas.length<=12);
});

test('el mapa: tareas cortas, una común y tres largas de dos pasos en salas distintas',()=>{
 const {TP_MAPA:M}=cm;
 assert.equal(M.estaciones.filter(e=>e.tipo==='comun').length,1);
 assert.ok(M.estaciones.every(e=>['corta','comun','larga'].includes(e.tipo)));
 for(let l=0;l<3;l++){const p=M.estaciones.filter(e=>e.tipo==='larga'&&e.larga===l).sort((a,b)=>a.paso-b.paso);
  assert.equal(p.map(e=>e.paso).join(),'1,2','larga '+l);assert.notEqual(p[0].sala,p[1].sala);}
 /* Repartidas: ninguna sala tiene más de 3. */
 const por={};for(const e of M.estaciones)por[e.sala]=(por[e.sala]||0)+1;
 assert.ok(Object.values(por).every(n=>n<=3),JSON.stringify(por));
});

/* Casillas que alcanza caminando un minero desde el primer puesto de salida
   (BFS de centro a centro de casilla, con el choque de verdad). */
function alcanzables(cerradas){
 const {TP_MAPA:M,TP_TILE:T,mueveTp,salidaTp,libreTp}=cm;
 const vis=new Uint8Array(M.w*M.h),cola=[];
 const s=salidaTp(0,10);const i0=Math.floor(s.x/T),j0=Math.floor(s.y/T);vis[j0*M.w+i0]=1;cola.push([i0,j0]);
 while(cola.length){const [i,j]=cola.shift();
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=M.w||b>=M.h||vis[b*M.w+a])continue;
   const x=(i+.5)*T,y=(j+.5)*T,q=mueveTp(x,y,di*T,dj*T,false,cerradas);
   if(Math.floor(q.x/T)===a&&Math.floor(q.y/T)===b){vis[b*M.w+a]=1;cola.push([a,b]);}}}
 return vis;
}
function alcanza(vis,p,r){const {TP_MAPA:M,TP_TILE:T}=cm;
 for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)if(vis[j*M.w+i]&&Math.hypot((i+.5)*T-p.x*T,(j+.5)*T-p.y*T)<=r)return true;return false;}

test('el mapa: todo se alcanza caminando, y sigue así con cualquier derrumbe cerrado',()=>{
 const {TP_MAPA:M,TP_ALCANCE:A,TP_TILE:T,pxTp,salaEnTp}=cm;
 const puntos=[...M.estaciones.map(e=>[e.n,e,A.usar]),['botón',M.boton,A.boton],['luces',M.luces,A.usar],['radio',M.radio,A.usar],
  ['vigilancia',M.vigilancia,A.usar],...M.paneles.map(p=>[p.n,p,A.usar]),...M.tuneles.map((t,i)=>['madriguera '+i,t,A.usar])];
 for(const cerr of [null,...M.puertas.map(p=>new Set([p.id]))]){
  const vis=alcanzables(cerr),nom=cerr?[...cerr][0]:'nada';
  for(const [n,p,r] of puntos)assert.ok(alcanza(vis,p,r),n+' inalcanzable con '+nom+' cerrada');
  /* Ninguna sala queda aislada. */
  for(let k=0;k<M.salas.length;k++){let ok=false;
   for(let j=0;j<M.h&&!ok;j++)for(let i=0;i<M.w;i++)if(vis[j*M.w+i]&&salaEnTp((i+.5)*T,(j+.5)*T)===k){ok=true;break;}
   assert.ok(ok,M.salas[k].n+' aislada con '+nom+' cerrada');}
 }
});

test('el mapa: cada sala tiene dos salidas, y hay cuellos de botella y rincones',()=>{
 const {TP_MAPA:M,TP_TILE:T,salaEnTp,sueloTp}=cm;
 /* Puertas de cada sala: tramos de pasillo pegados a ella. */
 const sale=k=>{const vis=new Set();let n=0;
  for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){if(salaEnTp((i+.5)*T,(j+.5)*T)!==k)continue;
   for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(!sueloTp(a,b)||salaEnTp((a+.5)*T,(b+.5)*T)===k||vis.has(a+','+b))continue;
    n++;const pila=[[a,b]];vis.add(a+','+b);   // un tramo de borde: sus vecinas de pasillo pegadas a la sala cuentan juntas
    while(pila.length){const [c,d]=pila.pop();for(const [e,f] of [[c+1,d],[c-1,d],[c,d+1],[c,d-1]]){
     if(vis.has(e+','+f)||!sueloTp(e,f)||salaEnTp((e+.5)*T,(f+.5)*T)===k)continue;
     const pegada=[[e+1,f],[e-1,f],[e,f+1],[e,f-1]].some(([g,h])=>salaEnTp((g+.5)*T,(h+.5)*T)===k);
     if(pegada){vis.add(e+','+f);pila.push([e,f]);}}}}}
  return n;};
 M.salas.forEach((s,k)=>assert.ok(sale(k)>=2,s.n+' tiene '+sale(k)+' salida(s)'));
 /* Cuellos: casillas de pasillo con roca a ambos lados (de una casilla de ancho). */
 const cuello=(i,j)=>(!sueloTp(i-1,j)&&!sueloTp(i+1,j))||(!sueloTp(i,j-1)&&!sueloTp(i,j+1));
 let n=0;for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)if(M.rejilla[j][i]===','&&cuello(i,j))n++;
 assert.ok(n>=3*2,'pocos cuellos de botella');
 /* Rincones: casillas de pasillo con una sola vecina de suelo. */
 let r=0;for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)if(M.rejilla[j][i]===','&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>sueloTp(i+a,j+b)).length===1)r++;
 assert.ok(r>=2,'faltan rincones sin salida');
 assert.ok(M.puertas.length>=4&&M.puertas.length<=6);
 assert.ok(M.camaras.length>=3);
});

test('un derrumbe cerrado frena y tapa la vista; quien quedó dentro puede salir',()=>{
 const {TP_MAPA:M,TP_TILE:T,TP_PUERTAS,mueveTp,seVeTp,puertaTp}=cm;
 const d=M.puertas[0],c=TP_PUERTAS[0],cerr=new Set([d.id]);
 assert.equal(puertaTp(c.x,c.y),d.id);
 /* d0 va de norte a sur: dos casillas arriba y abajo de ella. */
 const a={x:c.x,y:c.y-2*T},b={x:c.x,y:c.y+2*T};
 assert.ok(seVeTp(a.x,a.y,b.x,b.y,10*T));
 assert.ok(!seVeTp(a.x,a.y,b.x,b.y,10*T,cerr));
 const q=mueveTp(a.x,a.y,0,4*T,false,cerr);assert.ok(q.y<c.y-T/2,'atravesó el derrumbe');
 const libre=mueveTp(a.x,a.y,0,4*T);assert.ok(libre.y>c.y);
 const sale=mueveTp(c.x,c.y,0,2*T,false,cerr);assert.ok(sale.y>c.y+T,'quedó clavado en el derrumbe');
});

test('las paredes frenan y tapan la vista; el fantasma las atraviesa',()=>{
 const {mueveTp,seVeTp,TP_TILE,pxTp}=cm;
 const c=pxTp({x:7,y:6});            // en la Sala de Control
 const a=mueveTp(c.x,c.y,0,-8*TP_TILE);
 assert.ok(a.y>TP_TILE,'atravesó la pared de arriba');
 const f=mueveTp(c.x,c.y,0,-5*TP_TILE,true);
 assert.ok(f.y<a.y);
 /* De la Sala de Control al Laboratorio hay roca en medio (salvo el pasillo). */
 assert.ok(!seVeTp(pxTp({x:7,y:8}).x,pxTp({x:7,y:8}).y,pxTp({x:23,y:8}).x,pxTp({x:23,y:8}).y,30*TP_TILE));
 assert.ok(seVeTp(pxTp({x:3,y:3}).x,pxTp({x:3,y:3}).y,pxTp({x:8,y:3}).x,pxTp({x:8,y:3}).y,8*TP_TILE));
});

test('las máscaras del censo se anulan al sumar, y el sello de quién atacó vuelve',async()=>{
 const {p,sec}=await sala(5,3);
 const js=jugadoresDe(p),part=js.map(j=>j.uid),pks=pksTp(js,part),tot=new Array(TP_L).fill(0);
 part.forEach((u,i)=>{const m=mascaraTp(llaveTp(sec[u].sem,sec[u].sal),'c0.0',i,pks);m.forEach((x,k)=>{tot[k]=(tot[k]+x)>>>0;});});
 assert.ok(tot.length===TP_L&&tot.every(x=>x===0),tot.join());
 const ll=llaveTp(1,'x');
 for(const a of [0,3,9])assert.equal(abrePorTp(ll,porTp(ll,a)),a);
});

test('robots juegan partidas enteras y la auditoría sale limpia',async()=>{
 const motivos=new Set(),ganan=new Set();
 for(let s=1;s<=12;s++){
  const nj=4+(s%7),{p,est}=await partida(nj,s,{topos:2,tareas:[3,5,7][s%3]});
  assert.equal(est.fase,'fin','partida '+s+' sin acabar: '+est.etapa);
  motivos.add(est.motivo);ganan.add(est.ganador);
  assert.ok(['eq:topos','eq:tecnicos'].includes(est.ganador),est.ganador+' '+est.motivo);
  assert.equal(Object.keys(est.roles).length,nj,'faltan papeles');
  assert.equal(Object.values(est.roles).filter(x=>x==='topo').length,nj>=7?2:1);
  assert.deepEqual(J(auditaTopo(p,est)),[],'auditoría de '+s);
  const gan=Object.keys(est.roles).filter(u=>ganoEn(p,est.ganador,u));
  assert.ok(gan.length>0);
  for(const u of gan)assert.equal(est.roles[u],est.ganador==='eq:topos'?'topo':'tecnico');
  assert.ok(est.censos.length>1);
 }
 assert.ok(motivos.size>=2,'siempre el mismo final: '+[...motivos]);
 assert.equal(ganan.size,2,'siempre gana el mismo equipo');
});

test('el generador sin reparar se funde y ganan los topos',async()=>{
 for(let s=40;s<44;s++){
  const {p,est}=await partida(5,s,{tareas:7},{},{flojos:true});
  assert.equal(est.motivo,'generador');assert.equal(est.ganador,'eq:topos');
  assert.deepEqual(J(auditaTopo(p,est)),[]);
 }
});

test('la auditoría pilla mentiras: censo, sabotaje, ataque de un técnico y un sello roto',async()=>{
 const pillado={};
 for(let s=100;s<130;s++){
  for(const [que,tr] of [['censo',{censo:'a'}],['sabotaje',{sab:'b'}],['ataque',{mata:'c'}],['cae',{por:'d'}],['tarea',{tareas:'a'}]]){
   if(pillado[que])continue;
   const {p,est}=await partida(5,s,{},tr);
   if(est.fase!=='fin')continue;
   const f=auditaTopo(p,est),u=Object.values(tr)[0];
   const rol=est.roles[u];
   if(que==='censo'&&rol==='topo'&&f.some(x=>x.uid===u&&x.que==='censo'))pillado[que]=1;
   if(que==='sabotaje'&&rol==='tecnico'&&f.some(x=>x.uid===u&&x.que==='sabotaje'))pillado[que]=1;
   if(que==='ataque'&&rol==='tecnico'&&f.some(x=>x.uid===u&&x.que==='ataque'))pillado[que]=1;
   if(que==='cae'&&est.muertos.d&&est.muertos.d.como==='atacado'&&f.some(x=>x.uid==='d'&&x.que==='cae'))pillado[que]=1;
   if(que==='tarea'&&rol==='topo'&&f.some(x=>x.uid===u&&x.que==='tarea'))pillado[que]=1;
  }
 }
 assert.deepEqual(Object.keys(pillado).sort(),['ataque','cae','censo','sabotaje','tarea']);
});

test('reunión: hay que esperar la charla, se cierra al votar todos y el expulsado deja de estar vivo',async()=>{
 const {p,sec}=await sala(5,7);
 reloj=1e6;
 let est=reducir(p);
 const r=azar(7),M={};
 while(est.etapa==='reparto'){for(const j of vuelta(p,est,sec,r,M,{}))est=mover(p,j);}
 assert.equal(est.etapa,'juego');
 /* El botón no vale al empezar. */
 est=mover(p,{t:'reunion',uid:'a'});
 assert.equal(est.etapa,'juego');
 reloj+=TP_T.boton;
 est=mover(p,{t:'reunion',uid:'a'});
 assert.equal(est.etapa,'reunion');
 assert.ok(meToca(est,'b'));
 est=mover(p,{t:'vota',uid:'b',a:'c'});
 assert.equal(est.reunion.votos.b,undefined,'votó durante la charla');
 reloj+=TP_T.charla;
 for(const u of ['a','b','d'])est=mover(p,{t:'vota',uid:u,a:'c'});
 est=mover(p,{t:'vota',uid:'c',a:''});
 assert.equal(est.etapa,'reunion');
 est=mover(p,{t:'vota',uid:'e',a:'a'});
 assert.equal(est.etapa,'expulsion');
 assert.equal(est.expulsion.uid,'c');
 assert.ok(!est.vivos.c);
 assert.equal(est.votaciones[0].cuenta.c,3);
 /* Pasado el cartel, la próxima jugada abre un tramo nuevo; el botón de a ya está gastado. */
 reloj+=TP_T.expulsion+TP_T.boton;
 est=mover(p,{t:'reunion',uid:'a'});
 assert.equal(est.etapa,'juego');
 assert.equal(est.tramo.n,1);
});

test('quien se va a media partida no la rompe',async()=>{
 for(let s=50;s<55;s++){
  const {p,est}=await partida(6,s,{},{},{abandona:{uid:'d',ronda:3}});
  assert.equal(est.fase,'fin');
  assert.ok(est.fuera.d);
  assert.deepEqual(J(auditaTopo(p,est).filter(x=>x.que!=='oculta')),[]);
 }
});

test('expulsar por votación de la sala cuenta como abandono',async()=>{
 const {p}=await sala(5,77);
 let est=reducir(p);
 for(const u of ['a','c','d'])est=mover(p,{t:'voto',uid:u,contra:'b'});
 assert.ok(est.fuera.b);
 assert.equal(est.reparto.orden.length,4);
});

test('progreso sigue la barra de tareas',async()=>{
 const {est}=await partida(6,5);
 assert.equal(progreso(est,'topo'),0);
});

/* La guía (topo-guia.js, Jugabilidad): metros por camino y rumbo por los pasillos. */
const guiaSrc=(fs.readFileSync('src/juegos/topo-planta.js','utf8')+'\n'+fs.readFileSync('src/juegos/topo-mapa.js','utf8')+'\n'+fs.readFileSync('src/juegos/topo-guia.js','utf8')).replace(/^import .*$/mg,'').replace(/\bexport\s+/g,'');
const cg={};vm.createContext(cg);vm.runInContext(guiaSrc+';Object.assign(this,{TP_MAPA,TP_TILE,pxTp,sueloTp,salidaTp,guiaTp});',cg);
test('guía: toda estación tiene camino desde la mesa, y el rumbo cae en suelo', () => {
 const {TP_MAPA,TP_TILE,pxTp,sueloTp,salidaTp,guiaTp}=cg;
 const s=salidaTp(0,7), metas=TP_MAPA.estaciones.map(pxTp);
 const r=guiaTp(s.x,s.y,metas);
 r.forEach((m,i)=>{
  assert.ok(m,'sin camino a la estación '+i);
  const recta=Math.hypot(metas[i].x-s.x,metas[i].y-s.y)/TP_TILE;
  assert.ok(m.d+2>=recta,'el camino no puede ser más corto que la recta ('+i+')');
  if(m.d>3) assert.ok(sueloTp(Math.floor(m.hx/TP_TILE),Math.floor(m.hy/TP_TILE)),'rumbo en roca ('+i+')');
 });
 /* Junto a la meta, el rumbo es la meta misma. */
 const e=metas[0], c=guiaTp(e.x,e.y+TP_TILE,[e])[0];
 assert.equal(c.hx,e.x); assert.equal(c.hy,e.y);
 assert.equal(guiaTp(s.x,s.y,[null])[0],null);
});

/* Tareas de tres clases y tiempos de sala (motor.js, Jugabilidad). */
const cj={crypto:require('node:crypto').webcrypto,TextEncoder,setTimeout};vm.createContext(cj);
vm.runInContext(code+';Object.assign(this,{misTareasTp,antesTp,tiemposTp,tareasTp,confirmaTp,TP_T});',cj);
test('tareas: común para todos, largas en orden y completas, y el resto cortas', () => {
 const {misTareasTp,antesTp}=cj;
 const tipos=[{tipo:'comun'},{tipo:'larga',larga:0,paso:1},{tipo:'larga',larga:0,paso:2},{tipo:'larga',larga:1,paso:2},{tipo:'larga',larga:1,paso:1},
  ...Array.from({length:12},()=>({tipo:'corta'}))];
 for(const T of [4,6,8]) for(let k=0;k<20;k++){
  const l=misTareasTp('llave'+k,T,tipos);
  assert.equal(l.length,T); assert.equal(new Set(l).size,T);
  assert.ok(l.includes(0),'la común');
  const largas=l.filter(i=>tipos[i].tipo==='larga');
  assert.equal(largas.length,T>=8?4:2);
  for(const i of largas){const a=antesTp(i,tipos); if(a>=0) assert.ok(l.includes(a),'falta el paso 1 de '+i);}
 }
 assert.equal(antesTp(2,tipos),1); assert.equal(antesTp(3,tipos),4); assert.equal(antesTp(1,tipos),-1); assert.equal(antesTp(5,tipos),-1);
 /* Sin clases, como antes del rediseño: mismo reparto que la versión vieja. */
 assert.deepEqual(J(misTareasTp('x',5)), J(misTareasTp('x',5,Array.from({length:22},()=>({})))));
});
test('opciones de sala: tareas, espera entre ataques, votación y confirmar', () => {
 const {tiemposTp,tareasTp,confirmaTp,TP_T}=cj;
 assert.equal(tareasTp({}),6); assert.equal(tareasTp({tareas:5}),5); assert.equal(tareasTp({tareas:8}),8); assert.equal(tareasTp({tareas:20}),6);
 assert.equal(tiemposTp({}).enfria,TP_T.enfria); assert.equal(tiemposTp({enfria:15}).enfria,15000); assert.equal(tiemposTp({enfria:99}).enfria,TP_T.enfria);
 assert.equal(tiemposTp({votacion:30}).reunion,TP_T.charla+30000);
 assert.equal(confirmaTp({}),true); assert.equal(confirmaTp({confirmar:0}),false);
});

/* ---------- Dibujo: personajes, escenas y misiones ----------
   Sin navegador: los módulos se copian a una carpeta «module» (aquí el
   paquete es commonjs) y se les da un lienzo de mentira que acepta cualquier
   trazo, cuenta los drawImage y reclama si le llega un número que no es número. */
const cuenta={draw:0,lienzos:0,malos:[]};
const PROPIEDADES=['fillStyle','strokeStyle','lineWidth','globalAlpha','font','textAlign','textBaseline','lineCap','lineJoin','shadowColor','shadowBlur','globalCompositeOperation','lineDashOffset','filter','imageSmoothingEnabled'];
function ctx2d(){
 const o={getTransform:()=>({a:2.5,b:0,c:0,d:2.5,e:0,f:0}),measureText:()=>({width:30}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),createPattern:()=>({setTransform(){}}),
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}),drawImage(){cuenta.draw++;}};
 return new Proxy(o,{get:(q,k)=>k in q||PROPIEDADES.includes(k)||typeof k!=='string'?q[k]:(...a)=>{if(a.some(v=>typeof v==='number'&&!Number.isFinite(v)))cuenta.malos.push(k+'('+a.join()+')');},set:(q,k,v)=>{q[k]=v;return true;}});
}
let dibujo;
function cargaDibujo(){
 return dibujo=dibujo||(async()=>{
  const os=require('node:os'),path=require('node:path'),{pathToFileURL}=require('node:url');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'topo-'));
  fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
  for(const f of fs.readdirSync('src/juegos'))if(/^topo-.*\.js$/.test(f))fs.copyFileSync('src/juegos/'+f,path.join(dir,f));
  global.document={createElement:()=>{cuenta.lienzos++;const g=ctx2d();return {width:0,height:0,style:{},getContext:()=>g};}};
  global.Path2D=global.Path2D||class{moveTo(){}lineTo(){}closePath(){}arc(){}ellipse(){}rect(){}quadraticCurveTo(){}bezierCurveTo(){}addPath(){}};
  const trae=f=>import(pathToFileURL(path.join(dir,f)).href);
  const r={...await trae('topo-estilo.js'),...await trae('topo-personajes.js'),...await trae('topo-escenas.js'),...await trae('topo-mini-juegos.js')};
  fs.rmSync(dir,{recursive:true});
  return r;
 })();
}
test('personajes: cada animación tiene poses con números en las 4 direcciones',async()=>{
 const c=await cargaDibujo();
 assert.deepEqual([...c.TP_DIRS].sort(),['e','n','o','s']);
 const campos=Object.keys(c.poseTp('quieto','s',0));assert.ok(campos.length>20);
 for(const [a,A] of Object.entries(c.TP_ANIM)){
  assert.ok(A.cuadros>=1&&A.ms>0,a);
  for(const d of c.TP_DIRS)for(let i=0;i<=A.cuadros;i++){const p=c.poseTp(a,d,i/A.cuadros);for(const k of campos)assert.ok(Number.isFinite(p[k]),a+' '+d+' '+k);}
 }
 for(const a of ['quieto','camina','usa','ataca','cae','cuerpo','fantasma','baja','sube','tunel','boton','gana','pierde',...c.TP_GESTOS])assert.ok(c.TP_ANIM[a],a);
 /* Una especie por color: el color solo no basta para reconocer a alguien. */
 assert.equal(c.TP_ESPECIES.length,c.TP_COLORES.length);assert.equal(new Set(c.TP_ESPECIES.map(e=>e.som)).size,c.TP_COLORES.length);
});
test('personajes: se redibujan pocas veces por segundo sobre el mismo lienzo, y los retratos miden 256×256',async()=>{
 const c=await cargaDibujo();cuenta.malos.length=0;
 const E=c.crearElenco({dpr:2}),g=ctx2d();
 for(let k=0;k<c.TP_COLORES.length;k++)for(const a of Object.keys(c.TP_ANIM))for(const d of c.TP_DIRS)E.pinta(g,{x:100,y:100,dir:d,anim:a,desde:0,color:k,nombre:'Ana',yo:true},250);
 const yo={x:100,y:100,dir:'o',anim:'camina',desde:0,color:3,nombre:'Ana',yo:true};
 E.pinta(g,yo,0);const lienzos=cuenta.lienzos,antes=cuenta.draw;
 for(let t=0;t<2000;t+=16)E.pinta(g,yo,t);
 assert.equal(cuenta.lienzos,lienzos,'caminar no arma lienzos nuevos');
 assert.ok(cuenta.draw-antes>=125,'cada cuadro copia su lienzo');
 assert.equal(E.cuadro('cae',0,10000),c.TP_ANIM.cae.cuadros-1,'cae se queda en el último cuadro');
 assert.equal(E.cuadro('camina',0,c.TP_ANIM.camina.ms),0,'camina da la vuelta');
 for(const cara of ['normal','susto','fantasma','topo','triste','feliz','enojo']){const r=E.retrato(7,cara);assert.equal(r.width,256);assert.equal(r.height,256);}
 const d0=cuenta.draw;E.nombre(g,{x:1,y:1,anim:'quieto',nombre:'Ana',yo:true});assert.equal(cuenta.draw,d0+1,'nombre pinta solo la etiqueta');
 assert.deepEqual(cuenta.malos.slice(0,3),[]);
});
test('escenas: reparto, ataque, expulsión y final se dibujan de principio a fin',async()=>{
 const c=await cargaDibujo();cuenta.malos.length=0;
 const E=c.crearElenco({dpr:1}),g=ctx2d(),otros=[1,2,4,5,6,7,8,9];
 const pasa=(ms,op)=>{for(let t=0;t<=ms+500;t+=130)E.escena(g,900,500,t,op);};
 const T=c.TP_ESCENA_MS;
 pasa(T.tecnico,{tipo:'tecnico',yo:0,otros});pasa(T.topo,{tipo:'topo',yo:3});
 pasa(T.muerte,{tipo:"muerte",yo:3,por:2});pasa(T.muerte,{tipo:"muerte",yo:3});
 for(const rol of ['topo','tecnico',''])pasa(T.expulsa,{tipo:'expulsa',yo:3,rol,otros});
 pasa(T.expulsa,{tipo:'nadie',otros});
 for(const topos of [true,false])pasa(T.fin,{tipo:'fin',ganan:[1,2],pierden:[0,4,5],topos});
 assert.deepEqual(cuenta.malos.slice(0,3),[]);
});

/* ---------- Misiones ----------
   Un robot juega cada una siguiendo su `guia()` (la mano perfecta) y tiene
   que llegar a `exito()`: ninguna puede quedar sin salida. */
function juegaMision(def,semilla,tope){
 const r=azar(semilla),p={x:240,y:186,on:false,dentro:false},g=ctx2d();let ok=false,t=0,espera=0;
 const M={W:480,H:300,p,eje:{},az:(a,b)=>a+r()*(b-a),baraja(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;},
  son(){},dice(){},fallo(){},chispas(){},letra(){},exito(){ok=true;},get acabada(){return ok;}};
 const azarDeAntes=Math.random;Math.random=r;
 try{
  def.fondo(g);const J=def.crea(M),dt=1/60;
  const aprieta=()=>{if(!p.on){p.on=true;J.toca&&J.toca(p.x,p.y);}},afloja=()=>{if(p.on){p.on=false;J.suelta&&J.suelta(p.x,p.y);}};
  while(!ok&&t<tope){
   t+=dt*1000;espera-=dt;for(const k in M.eje)M.eje[k]=false;
   const o=J.guia();
   if(!o)afloja();
   else if(o.eje){M.eje[o.eje]=true;aprieta();}
   else if(o.flecha){if(espera<=0){J.flecha(o.flecha);espera=.14;}}
   else{
    let llega=true;
    if(o.x!=null){p.dentro=true;const d=Math.hypot(o.x-p.x,o.y-p.y),v=750*dt;if(d>v){p.x+=(o.x-p.x)/d*v;p.y+=(o.y-p.y)/d*v;llega=d<8;}else{p.x=o.x;p.y=o.y;}J.mueve&&J.mueve(p.x,p.y);}
    if(o.clic){if(p.on)afloja();else if(llega&&espera<=0){aprieta();espera=.15;}}
    else if(llega)o.on?aprieta():afloja();
   }
   if(!ok){J.paso&&J.paso(dt,t);J.pinta(g,t);}
  }
 }finally{Math.random=azarDeAntes;}
 return ok?t:Infinity;
}
test('misiones: cada estación y cada reparación tiene la suya, y ninguna se repite',async()=>{
 const {TP_MINIS}=await cargaDibujo();
 const usadas=cm.TP_MAPA.estaciones.map(e=>e.mini);
 for(const k of usadas)assert.ok(TP_MINIS[k],'falta la misión '+k);
 assert.equal(new Set(usadas).size,usadas.length,'una misión distinta por estación');
 const src=fs.readFileSync('src/juegos/topo.js','utf8'),i=src.indexOf('const REPARA = {'),rep=[...src.slice(i,src.indexOf('}[o.tipo]',i)).matchAll(/\["([a-z]+)"/g)].map(m=>m[1]);
 assert.equal(rep.length,4);for(const k of rep)assert.ok(TP_MINIS[k],'falta la reparación '+k);
 for(const [k,m] of Object.entries(TP_MINIS))assert.ok(m.n&&m.d,k+' sin nombre o instrucciones');
});
test('misiones: una mano perfecta termina todas en menos de 8 segundos',async()=>{
 const {TP_MINIS}=await cargaDibujo();cuenta.malos.length=0;
 for(const [k,def] of Object.entries(TP_MINIS))for(let s=1;s<=6;s++){const ms=juegaMision(def,s*31,8000);assert.ok(ms<8000,k+' no se termina (semilla '+s+')');}
 assert.deepEqual(cuenta.malos.slice(0,3),[]);
});

/* Sabotajes nuevos (Jugabilidad): derrumbe y radio viajan en el censo. */
async function hastaJuego(nj,semilla){
 const {p,sec}=await sala(nj,semilla);
 reloj=2e6;let est=reducir(p);const r=azar(semilla),M={flojos:true};
 for(let k=0;k<400&&est.etapa==='reparto';k++){for(const j of vuelta(p,est,sec,r,M,{}))est=mover(p,j);reloj+=500;}
 return {p,sec,est};
}
function censoCon(p,est,sec,pide){
 const js=jugadoresDe(p),C=est.censo;
 for(const u of C.part){const s=sec[u],rol=rolTp(est,u,s);est=mover(p,{t:'c',uid:u,f:C.f,v:censoTp(est,js,u,s,{tareas:0,vivo:!!est.vivos[u],topo:rol==='topo',...(rol==='topo'||pide.todos?pide.o:{})})});}
 return est;
}
test('sabotajes nuevos: derrumbe (se despeja solo o picando) y radio (se arregla)',async()=>{
 const {p,sec}=await hastaJuego(5,41);
 let est=reducir(p);
 assert.equal(est.etapa,'juego');
 reloj+=TP_T.inicio+TP_T.censo;
 est=censoCon(p,est,sec,{o:{derrumbe:3}});
 assert.equal(est.sabotaje&&est.sabotaje.tipo,'derrumbe'); assert.equal(est.sabotaje.puerta,2);
 const hasta=est.sabotaje.hasta;
 reloj=hasta+10; est=censoCon(p,est,sec,{o:{}});
 assert.equal(est.sabotaje,null,'el derrumbe se despeja solo');
 reloj+=TP_T.sabEspera+TP_T.censo; est=censoCon(p,est,sec,{o:{radio:true}});
 assert.equal(est.sabotaje&&est.sabotaje.tipo,'radio');
 const tec=Object.keys(sec).find(u=>rolTp(est,u,sec[u])==='tecnico');
 est=mover(p,{t:'repara',uid:tec,s:'luces'}); assert.equal(est.sabotaje.tipo,'radio','arreglar otra cosa no sirve');
 est=mover(p,{t:'repara',uid:tec,s:'radio'}); assert.equal(est.sabotaje,null);
 reloj+=TP_T.sabEspera+TP_T.censo; est=censoCon(p,est,sec,{o:{derrumbe:1}});
 est=mover(p,{t:'repara',uid:tec,s:'derrumbe'}); assert.equal(est.sabotaje,null,'picando se despeja');
});
test('la auditoría pilla a un técnico que pide un derrumbe o cortar la radio',async()=>{
 for(const o of [{derrumbe:2},{radio:true}]){
  const {p,sec}=await hastaJuego(5,43);
  let est=reducir(p);
  reloj+=TP_T.inicio+TP_T.censo;
  est=censoCon(p,est,sec,{o,todos:true});
  for(const u of Object.keys(sec))est=mover(p,{t:'abandona',uid:u});
  for(const u of Object.keys(sec))est=mover(p,{t:'s',uid:u,sem:sec[u].sem,sal:sec[u].sal});
  const f=auditaTopo(p,est);
  const tecs=Object.keys(sec).filter(u=>est.roles[u]==='tecnico');
  assert.ok(tecs.length&&tecs.every(u=>f.some(x=>x.uid===u&&x.que==='sabotaje')),JSON.stringify(f));
 }
});

/* El 15 dic 2026 una mezcla con main se quedó con el juegos.html viejo y
   borró el CSS del HUD, los minijuegos y la reunión: la pantalla parecía
   rota (íconos gigantes, sin tarjetas ni botones). Cada clase `jg-tp2-*`
   que pintan los módulos del Topo debe tener su regla en juegos.html. */
test('cada clase jg-tp2 de la pantalla tiene su CSS en juegos.html', () => {
 const dir='src/juegos/',js=fs.readdirSync(dir).filter(f=>/^topo.*\.js$/.test(f)).map(f=>fs.readFileSync(dir+f,'utf8')).join('\n');
 const html=fs.readFileSync('../juegos.html','utf8'),css=html.slice(html.indexOf('<style>'),html.indexOf('</style>'));
 const sinRegla=new Set(['jg-tp2-final','jg-tp2-red']);   // ganchos para querySelector; los pinta otra clase
 const usadas=[...new Set(js.match(/jg-tp2-[a-z0-9-]*[a-z0-9]/g))].filter(c=>!sinRegla.has(c));
 const faltan=usadas.filter(c=>!new RegExp('\\.'+c+'(?![a-z0-9-])').test(css));
 assert.deepEqual(faltan,[],'clases sin CSS: '+faltan.join(', '));
});

/* ---------- el sonido ---------- */
const lee=f=>fs.readFileSync(f,'utf8');
const mapaSon=()=>vm.runInNewContext('('+lee('src/juegos/topo-sonidos.js').split('TP_SONIDOS = ')[1].replace(/;\s*$/,'')+')');
const MINIS_SON=/M\.son\("(\w+)"/g;
function moduloSon(tocados){
 const c={document:{hidden:false},Math,Number,Map,Set,cargaTira(){},tocaTira:(u,trozo,op)=>{tocados.push([trozo,op]);return op.bucle?{vol(){},para(){}}:true},suena(){},variarMusica:v=>{c.tema=v}};
 vm.createContext(c);
 vm.runInContext(lee('src/juegos/topo-sonidos.js').replace(/\bexport\s+/g,'')+'\n'+lee('src/juegos/topo-sonido.js').replace(/^import .*$/gm,'').replace(/\bexport\s+/g,'')+';Object.assign(this,{TP_SONIDOS,TP_GUION,SUPLENTE,AL_EMPEZAR,sonTp,sonMini,apuntador,crearOidoTp,musicaTp});',c);
 return c;
}
test('sonido: todo lo que el juego pide existe en la tira, y la tira no se pisa',()=>{
 const S=mapaSon(),c=moduloSon([]),pide=new Set();
 for(const f of ['topo.js','topo-mini.js'])for(const m of lee('src/juegos/'+f).matchAll(/sonTp\("(\w+)"/g))pide.add(m[1]);
 for(const m of lee('src/juegos/topo-reunion.js').matchAll(/op\.sonido\("(\w+)"/g))pide.add(m[1]);
 for(const G of Object.values(c.TP_GUION))for(const [,n] of G)pide.add(n);
 for(const n of Object.values(c.AL_EMPEZAR))pide.add(n);
 for(const m of lee('src/juegos/topo-mini-juegos.js').matchAll(MINIS_SON))if(!['capta','hito','ficha'].includes(m[1]))pide.add(m[1]);
 for(const n of pide)assert.ok(S[n],'falta el sonido '+n);
 let fin=0;
 for(const [n,L] of Object.entries(S))for(const [a,d] of L){assert.ok(a>=fin,n+' se pisa con el anterior');assert.ok(d>0.05);fin=a+d;}
 for(const f of ['efectos','partida','reunion','peligro'])assert.ok(fs.statSync('../juegos/topo/audio/'+f+'.mp3').size>1e5,f);
});
test('sonido: a los demás solo se les oye si están pintados, y más bajo cuanto más lejos',()=>{
 const T=[],c=moduloSon(T),o=c.crearOidoTp({}),yo={x:0,y:0},p=x=>({x,y:0,color:3,anim:'camina',desde:0});
 for(let t=0;t<2300;t+=50)o.oye([],yo,t);
 assert.equal(T.length,0);
 for(let t=0;t<2300;t+=50)o.oye([p(60)],yo,t);
 const cerca=T.splice(0);assert.ok(cerca.length>=8&&cerca.length<=11,cerca.length+' pasos en 2,3 s');
 for(let t=0;t<2300;t+=50)o.oye([p(240)],yo,t);
 assert.ok(T[0][1].vol<cerca[0][1].vol/3);T.length=0;
 for(let t=0;t<2300;t+=50)o.oye([p(900)],yo,t);
 assert.equal(T.length,0);
 for(let t=0;t<2300;t+=50)o.oye([{...p(60),anim:'tunel'}],yo,t);
 assert.equal(T.length,0,'bajo tierra no se oye');
});
test('sonido: el guion de cada escena suena una vez y en orden; la música sigue a la partida',()=>{
 const T=[],c=moduloSon(T),a=c.apuntador();
 for(const k of Object.keys(c.TP_GUION)){T.length=0;for(let ms=0;ms<7000;ms+=16)a(k,ms);assert.equal(T.length,c.TP_GUION[k].length,k);}
 T.length=0;a('expulsa',6000,'tarde');assert.equal(T.length,0,'lo que ya pasó no suena de golpe');
 const e=(x)=>{c.musicaTp(x);return c.tema};
 assert.equal(e({fase:'jugando',etapa:'juego'}),'');
 assert.equal(e({fase:'jugando',etapa:'juego',sabotaje:{tipo:'gen'}}),'peligro');
 assert.equal(e({fase:'jugando',etapa:'juego',sabotaje:{tipo:'luces'}}),'');
 assert.equal(e({fase:'jugando',etapa:'reunion'}),'reunion');
 assert.equal(e({fase:'fin'}),'callada');
});
