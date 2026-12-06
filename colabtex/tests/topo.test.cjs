const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('src/juegos/motor.js','utf8').replace(/\bexport\s+/g,'');
const context={crypto:require('node:crypto').webcrypto,TextEncoder,setTimeout};vm.createContext(context);
vm.runInContext(code+';Object.assign(this,{alcanceTp,sabotajeTp,frioTp,TP_R,TP_COMEDOR,TP_GEN,pkTp,llaveTp,llaveRepTp,llaveFaseTp,vecinosTp,puedeIrTp,claroTp,largoTp});',context);
const {alcanceTp,sabotajeTp,frioTp,reducir,meToca,progreso,ganoEn,compromiso,pkTp,llaveTp,llaveRepTp,llaveFaseTp,mezclaPr,quitaPr,rolTp,historiaTp,vectorTp,sellaTp,misTareasTp,vecinosTp,puedeIrTp,auditaTopo,jugadoresDe,mascaraTp,pksTp,formaTp,TP_R,TP_COMEDOR,TP_GEN}=context;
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
const mover=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]=j;return reducir(p)};
const azar=s=>{let x=s>>>0||1;return()=>((x=(x*1103515245+12345)>>>0)/4294967296);};

/* Lo que mandaría la pantalla de `u` (con un jugador que elige al azar, pero bien). */
function robot(p,est,u,s,r,trampa={}){
 if(est.fuera[u])return null;
 if(est.fase==='fin')return est.semillas[u]?null:{t:'s',uid:u,sem:s.sem,sal:s.sal};
 const js=jugadoresDe(p),ll=llaveTp(s.sem,s.sal);
 if(est.etapa==='reparto'){
  const R=est.reparto,m=R.orden.length;
  if(est.debe[0]!==u)return null;
  const lr=llaveRepTp(ll,R.e);
  return R.paso<m?{t:'mezcla',uid:u,e:R.e,x:mezclaPr(R.x,lr,m)}:{t:'quita',uid:u,e:R.e,x:quitaPr(R.x,lr,m,m,R.orden.indexOf(u))};
 }
 const rol=rolTp(est,u,s),h=historiaTp(est,js,u,s),vivo=est.vivos[u];
 if(est.etapa==='ataque'){
  if(!est.pendientes.includes(u)||est.debe.indexOf(u)<0)return null;
  const yo=h.rondas[est.ronda],inf=est.informes[est.informes.length-1];
  const m=rol==='tecnico'&&inf.ataques.some(a=>a.uid===u&&alcanceTp(a.r,yo.sala))?1:0;
  return {t:'cae',uid:u,f:est.f,m:trampa.vive===u?0:m,r:yo.sala};
 }
 if(!est.part.includes(u))return null;
 if(est.cifrados[u]){
  if(est.part.some(x=>!est.cifrados[x])||est.llaves[u])return null;
  return {t:'v',uid:u,f:est.f,ll:llaveFaseTp(ll,est.f)};
 }
 const n=js.length;
 let v;
 if(est.tipo==='k')v=vectorTp('k',n,{topo:vivo&&rol==='topo'});
 else if(est.tipo==='v'){
  const vivos=js.map((j,i)=>[j.uid,i]).filter(([x])=>est.vivos[x]&&!est.fuera[x]&&x!==u);
  v=vectorTp('v',n,r()<0.3?n:vivos[Math.floor(r()*vivos.length)][1]);
 } else if(!vivo){
  const quedan=est.T-h.hechas.length-h.fantasma;
  v=vectorTp('a',n,{sala:-1,fantasma:rol==='tecnico'&&quedan>0});
 } else {
  const op=[h.sala,...vecinosTp(h.sala)];
  const tareas=misTareasTp(ll,est.T).filter(x=>!h.hechas.includes(x));
  if(rol==='tecnico'){
   const camino=d=>{const vis={[h.sala]:null},q=[h.sala];while(q.length){const x=q.shift();if(x===d)break;for(const y of vecinosTp(x))if(!(y in vis)){vis[y]=x;q.push(y);}}let x=d;while(vis[x]!==h.sala&&vis[x]!=null)x=vis[x];return x===h.sala?h.sala:x;};
   const meta=est.critico&&r()<0.9?camino(TP_GEN):op.find(x=>tareas.includes(x));
   let sala=meta!==undefined?meta:op[Math.floor(r()*op.length)];
   let tarea=meta!==undefined&&tareas.includes(meta);
   if(trampa.tarea===u&&!tarea){tarea=true;}
   v=vectorTp('a',n,{sala,tarea});
  } else {
   const sala=op[Math.floor(r()*op.length)];
   const frio=frioTp(est);
   const vivos=js.map((j,i)=>[j.uid,i]).filter(([x])=>est.vivos[x]&&!est.fuera[x]&&x!==u);
   const sab=sabotajeTp(est)&&r()<0.15;
   const ataque=!frio&&!sab&&r()<0.8?vivos[Math.floor(r()*vivos.length)][1]:-1;
   v=vectorTp('a',n,{sala,topo:true,sabotaje:sab,ataque});
  }
 }
 return {t:'c',uid:u,f:est.f,e:sellaTp(est,js,u,s,v)};
}

async function partida(nj,semilla,ops={},trampa={},abandona=null){
 const {p,sec}=await sala(nj,semilla,ops);
 const r=azar(semilla);let est=reducir(p),pasos=0;
 while(pasos++<4000){
  if(abandona&&est.ronda===abandona.ronda&&!est.fuera[abandona.uid]&&est.fase!=='fin'){est=mover(p,{t:'abandona',uid:abandona.uid});continue;}
  const orden=Object.keys(sec).sort(()=>r()-0.5);
  let hubo=false;
  for(const u of orden){const j=robot(p,est,u,sec[u],r,trampa);if(j){est=mover(p,j);hubo=true;}}
  if(!hubo)break;
 }
 return {p,sec,est};
}

test('el mapa: vecinos y ductos',()=>{
 assert.deepEqual([...vecinosTp(4)].sort().join(),'1,3,5,7');
 assert.deepEqual([...vecinosTp(0)].sort().join(),'1,3');
 assert.ok(puedeIrTp(0,8,true));assert.ok(!puedeIrTp(0,8,false));
 assert.ok(puedeIrTp(4,4,false));assert.ok(!puedeIrTp(0,4,false));
});

test('las máscaras se anulan al sumar',async()=>{
 const {p,sec}=await sala(5,3);
 const js=jugadoresDe(p),part=js.map(j=>j.uid),pks=pksTp(js,part),L=formaTp(5).L;
 const tot=new Array(L).fill(0);
 js.forEach((j,i)=>{const m=mascaraTp(llaveTp(sec[j.uid].sem,sec[j.uid].sal),'a1.0',i,pks,L);for(let k=0;k<L;k++)tot[k]=(tot[k]+m[k])>>>0;});
 assert.ok(tot.every(x=>x===0));
});

test('robots juegan partidas enteras y la auditoría sale limpia',async()=>{
 const motivos=new Set();
 for(let s=1;s<=14;s++){
  const nj=4+(s%7),{p,est}=await partida(nj,s,{topos:2,tareas:2+(s%3)});
  assert.equal(est.fase,'fin','partida '+s+' sin acabar: '+est.etapa);
  motivos.add(est.motivo);
  assert.ok(['eq:topos','eq:tecnicos'].includes(est.ganador));
  assert.equal(Object.keys(est.roles).length,nj,'faltan papeles');
  const topos=Object.values(est.roles).filter(x=>x==='topo').length;
  assert.equal(topos,nj>=7?2:1);
  const mal=auditaTopo(p,est);
  assert.deepEqual(JSON.parse(JSON.stringify(mal)),[],'auditoría de '+s);
  const gan=Object.keys(est.roles).filter(u=>ganoEn(p,est.ganador,u));
  assert.ok(gan.length>0);
  for(const u of gan)assert.equal(est.roles[u],est.ganador==='eq:topos'?'topo':'tecnico');
  assert.equal(progreso(est,'topo'),0);
 }
 assert.ok(motivos.size>=2,'siempre el mismo final: '+[...motivos]);
});

test('meToca sigue a quien falta por mandar',async()=>{
 const {p,sec}=await sala(4,9);
 let est=reducir(p);
 assert.equal(est.etapa,'reparto');
 assert.ok(meToca(est,'a'));assert.ok(!meToca(est,'b'));
});

test('la auditoría pilla una tarea inventada y una víctima que no cae',async()=>{
 let pillada=false,vive=false;
 for(let s=20;s<40&&!(pillada&&vive);s++){
  const {p,sec,est}=await partida(5,s,{},{tarea:'b',vive:'c'});
  if(est.fase!=='fin')continue;
  const mal=auditaTopo(p,est);
  if(est.roles.b==='tecnico'&&mal.some(x=>x.uid==='b'&&x.que==='tarea'))pillada=true;
  if(mal.some(x=>x.uid==='c'&&x.que==='cae'))vive=true;
 }
 assert.ok(pillada,'no pilló la tarea inventada');
 assert.ok(vive,'no pilló al que no quiso caer');
});

test('quien se va a media partida no la rompe',async()=>{
 for(let s=50;s<56;s++){
  const {p,est}=await partida(6,s,{},{},{uid:'d',ronda:2});
  assert.equal(est.fase,'fin');
  assert.ok(est.fuera.d||est.ronda<2);
  assert.deepEqual(JSON.parse(JSON.stringify(auditaTopo(p,est).filter(x=>x.que!=='oculta'))),[]);
 }
});

test('expulsar por votación de la sala cuenta como abandono',async()=>{
 const {p,sec}=await sala(5,77);
 let est=reducir(p);
 for(const u of ['a','c','d'])est=mover(p,{t:'voto',uid:u,contra:'b'});
 assert.ok(est.fuera.b);
 assert.equal(est.reparto.orden.length,4);
});
