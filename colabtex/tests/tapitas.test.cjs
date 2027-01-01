const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const lee=f=>fs.readFileSync('src/juegos/'+f,'utf8').replace(/^import [^;]+;$/mg,'').replace(/\bexport\s+/g,'');
const context={crypto:require('node:crypto').webcrypto};vm.createContext(context);
vm.runInContext(lee('motor.js'),context);vm.runInContext(lee('tapitas-motor.js'),context);vm.runInContext(lee('tapitas-bot.js'),context);vm.runInContext(lee('tapitas-retos.js'),context);
const {reducir,meToca,progreso,rng,ganoEn,tpMesa,tpSimula,tpPaso,tpGolpe,tpKits,tpPiensa,cupoDe}=context;
const [tpClona,tpRadio,TP,TP_FORMAS,TP_EQUIPOS,JUEGOS]=vm.runInContext('[tpClona,tpRadio,TP,TP_FORMAS,TP_EQUIPOS,JUEGOS]',context);
const copia=x=>JSON.parse(JSON.stringify(x));

function sala(semilla=2,extra={}){return{juego:'tapitas',semilla,cupo:2,estado:'jugando',jugadores:{u0:{nombre:'A',orden:0},u1:{nombre:'B',orden:1}},jugadas:{},...extra}}
const poner=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]=j;return reducir(p)};
function lista(p,at=1000,f=[0,0],e=[0,2]){poner(p,{t:'listo',uid:'u0',f:f[0],e:e[0],at});return poner(p,{t:'listo',uid:'u1',f:f[1],e:e[1],at})}
/* Lleva la pelota sola a la red del bando contrario: el arquero la empuja desde cerca. */
function jugar(p,g,niv=['normal','normal'],max=400){
 let e=reducir(p),n=0;if(e.etapa==='alinea')e=lista(p);let at=2000;
 while(e.fase==='jugando'&&n++<max){const b=e.bando[e.turno];at+=9000;e=poner(p,{t:'tiro',uid:e.turno,...tpPiensa(e.mesa,b,niv[b],g),at})}
 return e;
}

test('tapitas: ficha del juego y opciones',()=>{
 assert.equal(JUEGOS.tapitas.minimo,2);assert.equal(cupoDe({juego:'tapitas',cupo:6}),4);
 const e=reducir(sala(2,{goles:99,turno:7}));assert.equal(e.meta,3);assert.equal(e.segundos,25);
 assert.equal(reducir(sala(2,{turno:0})).segundos,0);
});
test('tapitas: ninguna formación se pisa, se sale ni tapa el saque',()=>{
 for(let a=0;a<TP_FORMAS.length;a++)for(let b=0;b<TP_FORMAS.length;b++){const m=tpMesa(a,b);assert.equal(m.q.length,13);
  for(let i=0;i<13;i++){const q=m.q[i],r=tpRadio(i);assert.ok(q.x>=r&&q.x<=TP.L-r&&q.y>=r&&q.y<=TP.W-r);
   for(let j=0;j<i;j++)assert.ok(Math.hypot(q.x-m.q[j].x,q.y-m.q[j].y)>r+tpRadio(j)+4,TP_FORMAS[a].id+' '+TP_FORMAS[b].id+' '+i+' '+j)}}
});
test('tapitas: equipos de la misma familia de color no se confunden',()=>{
 for(let a=0;a<TP_EQUIPOS.length;a++)for(let b=0;b<TP_EQUIPOS.length;b++){const [x,y]=tpKits(a,b);assert.notEqual(x.a,y.a);const d=[1,3,5].reduce((n,i)=>n+Math.abs(parseInt(x.a.substr(i,2),16)-parseInt(y.a.substr(i,2),16)),0);assert.ok(d>=130,x.id+' '+y.id+' '+d)}
 const ids=TP_EQUIPOS.map(e=>e.id);assert.equal(new Set(ids).size,ids.length);const h=fs.readFileSync('../juegos/tapitas/banderas.webp'),x=h.toString('latin1',12,16)==='VP8X',[ancho,alto]=x?[24,27].map(k=>h.readUIntLE(k,3)+1):[26,28].map(k=>h.readUInt16LE(k)&0x3fff);assert.equal(ancho,2048);assert.equal(alto,Math.ceil(ids.length/16)*128,'una casilla por país: correr scripts/banderas-tapitas.cjs');assert.ok(ids.length>=200);
});
test('tapitas: la simulación es determinista, termina y no deja a nadie fuera ni encimado',()=>{
 const g=rng(5);
 for(let k=0;k<400;k++){const m=tpMesa(k%6,(k*5)%6);for(let v=0;v<4&&m.gol<0;v++){const an=g()*6.28,t={i:Math.floor(g()*12),dx:Math.cos(an),dy:Math.sin(an),f:.2+g()*.8};
  const c=tpClona(m),r=tpSimula(m,t);tpSimula(c,t);assert.deepEqual(copia(c),copia(m));assert.ok(r.ms<12000,'dura '+r.ms);
  for(let i=0;i<13;i++){const q=m.q[i];assert.ok(Number.isFinite(q.x)&&q.x>-TP.FONDO&&q.x<TP.L+TP.FONDO&&q.y>0&&q.y<TP.W);
   for(let j=0;j<i;j++)assert.ok(Math.hypot(q.x-m.q[j].x,q.y-m.q[j].y)>tpRadio(i)+tpRadio(j)-6)}}}
});
test('tapitas: se juega en espejo — los dos bandos tienen la misma física',()=>{
 const a=tpMesa(0,0),b=tpMesa(0,0);tpSimula(a,{i:5,dx:1,dy:0,f:.6});tpSimula(b,{i:11,dx:-1,dy:0,f:.6});
 assert.ok(Math.abs(a.q[12].x+b.q[12].x-TP.L)<.01);
});
test('tapitas: el gol vale cuando la pelota entra entera, y el palo la devuelve',()=>{
 const m=tpMesa(0,0);for(let i=0;i<12;i++){m.q[i].x=60+i*95;m.q[i].y=50}
 m.q[12].x=900;m.q[12].y=380;m.q[12].vx=900;while(tpPaso(m));assert.equal(m.gol,0);assert.ok(m.q[12].x>TP.L);
 const n=tpMesa(0,0);for(let i=0;i<12;i++){n.q[i].x=60+i*95;n.q[i].y=50}
 n.q[12].x=900;n.q[12].y=380+TP.ARCO/2-7;n.q[12].vx=900;let palo=0;while(tpPaso(n,(k,i)=>{if(k==='palo'&&i===12)palo++}));assert.equal(n.gol,-1);assert.ok(palo>0);
});
test('tapitas: primero se alinea; con los dos listos saca quien dice la semilla',()=>{
 const p=sala(3);let e=reducir(p);assert.equal(e.etapa,'alinea');assert.ok(meToca(e,'u0')&&meToca(e,'u1'));
 e=poner(p,{t:'listo',uid:'u0',f:2,e:1,at:1000});assert.ok(!meToca(e,'u0')&&meToca(e,'u1'));
 e=poner(p,{t:'listo',uid:'u1',f:1,e:1,at:2000});assert.equal(e.turno,'u1');assert.deepEqual(copia(e.forma),[2,1]);
 assert.equal(reducir(lista2(4)).turno,'u0');
 function lista2(s){const q=sala(s);lista(q);return q}
});
test('tapitas: rechaza tiros fuera de turno, de otro o mal hechos',()=>{
 const p=sala(2);lista(p);
 for(const j of [{uid:'u1',i:0,dx:1,dy:0,f:.5},{uid:'x',i:0,dx:1,dy:0,f:.5},{uid:'u0',i:6,dx:1,dy:0,f:.5},{uid:'u0',i:1.5,dx:1,dy:0,f:.5},{uid:'u0',i:0,dx:3,dy:0,f:.5},{uid:'u0',i:0,dx:1,dy:0,f:9},{uid:'u0',i:0,dx:'a',dy:0,f:.5}])
  assert.equal(poner(p,{t:'tiro',at:3000,...j}).movs,0,JSON.stringify(j));
 const e=poner(p,{t:'tiro',uid:'u0',i:5,dx:1,dy:0,f:.5,at:3000});assert.equal(e.movs,1);assert.equal(e.turno,'u1');
});
test('tapitas: el reloj — no se pasa antes de tiempo, y tres seguidas pierden',()=>{
 const p=sala(2,{turno:15});let e=lista(p,1000);assert.equal(e.turno,'u0');const pl=e.plazo;assert.equal(pl,1000+1200+15000);
 e=poner(p,{t:'pasa',uid:'u1',n:0,at:pl-1});assert.equal(e.movs,0);
 e=poner(p,{t:'pasa',uid:'u1',n:0,at:pl});assert.equal(e.turno,'u1');
 e=poner(p,{t:'pasa',uid:'u0',n:0,at:pl+99999});assert.equal(e.movs,1,'el repetido no pasa dos turnos');
 let at=pl;for(let i=0;i<2;i++){at+=5000;e=poner(p,{t:'tiro',uid:'u1',i:1,dx:0,dy:1,f:.1,at});at=e.plazo;e=poner(p,{t:'pasa',uid:'u1',n:e.movs,at})}
 assert.equal(e.fase,'fin');assert.equal(e.ganador,'u1');assert.equal(e.motivo,'ausente');
 const q=sala(2);poner(q,{t:'listo',uid:'u1',f:1,e:3,at:1000});const f=poner(q,{t:'pasa',uid:'u1',n:0,at:1000+45000});assert.equal(f.etapa,'juego');
});
test('tapitas: la formación cambia recién en el saque siguiente, y saca quien recibió el gol',()=>{
 const p=sala(2,{goles:5});let e=lista(p);const g=rng(9);let at=2000;
 const antes=copia(e.mesa);e=poner(p,{t:'forma',uid:'u0',f:3,at:1500});assert.deepEqual(copia(e.mesa),antes);
 while(!e.hist.length){at+=9000;const b=e.bando[e.turno];e=poner(p,{t:'tiro',uid:e.turno,...tpPiensa(e.mesa,b,'experto',g),at})}
 assert.deepEqual(copia(e.mesa),copia(tpMesa(3,0)));assert.equal(e.bando[e.turno],1-e.hist[0].b);
 assert.equal(e.puntos.u0+e.puntos.u1,1);
});
test('tapitas: partidos completos de robots acaban con un ganador válido',()=>{
 let tiros=0;
 for(let s=1;s<=12;s++){const p=sala(s),e=jugar(p,rng(s*77));assert.equal(e.fase,'fin');assert.ok(['goles','reloj','oro','empate'].includes(e.motivo));
  if(e.motivo==='goles')assert.equal(e.puntos[e.ganador],3);assert.equal(ganoEn(p,e.ganador,e.ganador||'x'),!!e.ganador);tiros+=e.tiros}
 console.log('tiros por partido:',(tiros/12).toFixed(1));
});
test('tapitas: el robot difícil le gana al fácil',()=>{
 let g=0;for(let s=1;s<=10;s++){const e=jugar(sala(s),rng(s*31),s%2?['experto','facil']:['facil','experto']);if(e.ganador===(s%2?'u0':'u1'))g++}
 console.log('difícil gana',g,'de 10');assert.ok(g>=8);
});
test('tapitas: abandonar da la victoria al otro',()=>{const p=sala(2);lista(p);const e=poner(p,{t:'abandona',uid:'u0'});assert.equal(e.ganador,'u1');assert.equal(e.motivo,'abandono')});
module.exports={sala,jugar,lista};

test('tapitas: el tema se lee entero y sus compases calzan',()=>{
 const Chip=require('../../juegos/audio/chip.js');const T=new Function(fs.readFileSync('src/juegos/tapitas-musica.js','utf8').replace('export const','const')+';return TAPITAS')();
 const son=t=>String(t).trim().split(/\s+/).filter(f=>f&&f[0]!=='.').length;
 assert.equal(Chip.compila(T).length,T.orden.split(' ').length);
 for(const [n,s] of Object.entries(T.secciones)){const l={lead:Chip.pista(s.lead,'mel'),bajo:Chip.pista(s.bajo,'mel'),arp:Chip.pista(s.arp,'arp',4),bat:Chip.pista(s.bat,'bat')};
  for(const [c,x] of Object.entries(l))if(x.largo)assert.equal(64%x.largo,0,n+'.'+c+' '+x.largo);
  assert.equal(l.lead.ev.length,son(s.lead),n+'.lead');assert.equal(l.bajo.ev.length,son(s.bajo),n+'.bajo');assert.equal(l.arp.ev.length,son(s.arp),n+'.arp');assert.match(s.bat.replace(/\s/g,''),/^[kshoxtTKc.]+$/);}
});

test('tapitas: el roce da giro sin crear energía, y todo termina quieto',()=>{
 const E=m=>m.q.reduce((t,b,i)=>{const M=i===12?TP.MP:i%6?TP.MT:TP.MA,r=tpRadio(i);return t+M*(b.vx*b.vx+b.vy*b.vy)/2+M*r*r*(b.w||0)*(b.w||0)/4},0);
 const paso=vm.runInContext('tpPaso',context),golpe=vm.runInContext('tpGolpe',context),mesa=vm.runInContext('tpMesa',context);let giro=0;
 for(let k=0;k<60;k++){const m=mesa([k%6,(k*5)%6]),a=k*0.7;golpe(m,{i:k%12,dx:Math.cos(a),dy:Math.sin(a),f:1});let e=E(m),n=0;
  while(paso(m)&&++n<TP.MAX){const x=E(m);assert.ok(x<=e+1e-6,'energía '+k+' '+(x-e));e=x;giro=Math.max(giro,...m.q.map(b=>Math.abs(b.w||0)));}
  assert.ok(n*TP.DT<6,'dura '+n*TP.DT);for(const b of m.q)assert.ok(Number.isFinite(b.x+b.y));}
 assert.ok(giro>3&&giro<60,'giro '+giro);
});

test('tapitas: se saca con toda la fuerza, y del saque no hay gol de ninguna manera',()=>{
 let p=sala(2),e=lista(p);assert.equal(e.saque,true);const b=e.turno;
 e=poner(p,{t:'tiro',uid:b,i:5,dx:1,dy:0,f:1,at:9000});assert.equal(e.ultima.tiro.f,1);assert.equal(e.ultima.tiro.s,1);assert.equal(e.saque,false);
 e=poner(p,{t:'tiro',uid:e.turno,i:5,dx:-1,dy:0,f:1,at:18000});assert.equal(e.ultima.tiro.s,0);
 const g=rng(8);let llega=0;
 for(let k=0;k<2500;k++){const m=tpMesa(k%6,(k*7+1)%6),a=g()*6.283,q=m.q[0];if(k%5===0){m.q[12].x=q.x+80;m.q[12].y=380}
  const t=k%5?{i:Math.floor(g()*12),dx:Math.cos(a),dy:Math.sin(a),f:.5+g()*.5,p:0,s:1}:{i:0,dx:k%2?1:-1,dy:0,f:1,p:0,s:1};
  if(k%5){const c=m.q[t.i],l=Math.hypot(600-c.x,380-c.y),n=(g()-.5)*.16;t.dx=(600-c.x)/l-(380-c.y)/l*n;t.dy=(380-c.y)/l+(600-c.x)/l*n;const z=Math.hypot(t.dx,t.dy);t.dx/=z;t.dy/=z}
  tpGolpe(m,t);let n=0;while(tpPaso(m,x=>{if(x==='cerrado')llega++})&&++n<4000);assert.equal(m.gol,-1);assert.ok(m.q[12].x>=TP.RP-1&&m.q[12].x<=TP.L-TP.RP+1)}
 assert.ok(llega>5,'alguna llegó a la línea: '+llega);
});
test('tapitas: las tapas se meten en el arco, no lo atraviesan y salen de nuevo',()=>{
 const g=rng(5);let adentro=0,salen=0;
 for(let n=0;n<300;n++){const m=tpMesa(n%6,(n*5)%6),i=Math.floor(g()*12),q=m.q[i];q.y=300+g()*160;q.x=i<6?120:TP.L-120;tpSimula(m,{i,dx:i<6?-1:1,dy:0,f:.3+g()*.7});
  m.q.slice(0,12).forEach((b,k)=>{const r=tpRadio(k);assert.ok(b.x>=TP.R-TP.FONDO-12&&b.x<=TP.L+TP.FONDO-TP.R+12,'tapa '+k+' '+b.x);
   if(b.x<0||b.x>TP.L){adentro++;assert.ok(Math.abs(b.y-380)<=TP.ARCO/2-r+6,'por el costado '+b.y);
    const c=tpClona(m);c.q.forEach((o,z)=>{if(z!==k){o.x=600;o.y=60+z*52}});tpSimula(c,{i:k,dx:b.x<0?1:-1,dy:0,f:.35});if(c.q[k].x>r&&c.q[k].x<TP.L-r)salen++}});}
 assert.ok(adentro>40,'entran '+adentro);assert.equal(salen,adentro,'todas pueden salir');
});
test('tapitas: con tres tapas metidas al fondo del arco igual entra el gol',()=>{
 for(let y=280;y<=480;y+=10){const m=tpMesa(0,0);m.q.forEach((b,i)=>{b.x=100+(i%6)*90;b.y=i<6?700:60});
  [6,8,9].forEach((i,k)=>{m.q[i].x=TP.L+TP.FONDO-TP.R+6;m.q[i].y=[302,390,464][k]});Object.assign(m.q[12],{x:1000,y});Object.assign(m.q[1],{x:900,y});
  assert.equal(tpSimula(m,{i:1,dx:1,dy:0,f:.5}).toque>=0&&m.gol,0,'a la altura '+y)}
});

test('tapitas: el gol vale solo cuando la pelota pasó entera',()=>{
 const g=rng(11);let goles=0;
 for(let n=0;n<400;n++){const m=tpMesa(n%6,(n*5)%6);for(const i of [6,7,8,9])if(g()<.6){m.q[i].x=TP.L+20+g()*70;m.q[i].y=300+(i-6)*52}
  Object.assign(m.q[12],{x:1000,y:300+g()*160});Object.assign(m.q[1],{x:900,y:m.q[12].y});tpGolpe(m,{i:1,dx:1,dy:(g()-.5)*.1,f:.15+g()*.6,p:0});let z=0,x=0;
  while(tpPaso(m,k=>{if(k==='gol')x=m.q[12].x})&&++z<TP.MAX);assert.ok(z<TP.MAX,'no queda trabada');
  if(m.gol<0)assert.ok(m.q[12].x<=TP.L+1&&m.q[12].x>=-1,'quieta sobre la línea '+m.q[12].x);else{goles++;if(m.tiro.tr<=960)assert.ok(x>TP.L+TP.RP||x<-TP.RP,'entera '+x)}}
 assert.ok(goles>60,'goles '+goles);
});
function sala4(extra={}){const p=sala(2,{cupo:4,...extra});p.jugadores.u2={nombre:'C',orden:2};p.jugadores.u3={nombre:'D',orden:3};return p}
test('tapitas: dos contra dos, los bandos se alternan y cada pareja se turna',()=>{
 const p=sala4({pareja:2});assert.equal(cupoDe(p),4);assert.equal(vm.runInContext('minimoDe',context)(p),4);
 const tres=sala4();delete tres.jugadores.u3;assert.equal(reducir(tres).fase,'espera');
 let e=reducir(p);assert.deepEqual(copia(e.bandos),[['u0','u2'],['u1','u3']]);
 assert.equal(poner(p,{t:'listo',uid:'u2',f:0,e:5,at:900}).listo[0],null,'la pareja no elige por el jefe');
 e=lista(p);const orden=[];let at=9000;
 for(let i=0;i<8;i++){orden.push(e.turno);const mal=poner(p,{t:'tiro',uid:e.bandos[e.bando[e.turno]].find(x=>x!==e.turno),i:0,dx:0,dy:1,f:.1,at});assert.equal(mal.tiros,i,'solo tira el de turno');e=poner(p,{t:'tiro',uid:e.turno,i:0,dx:0,dy:i%2?1:-1,f:.1,at:at+=9000})}
 assert.deepEqual(orden,['u0','u1','u2','u3','u0','u1','u2','u3']);
});
test('tapitas: en pareja, si uno se va sigue el otro, y gana el equipo entero',()=>{
 const p=sala4({pareja:2});lista(p);let e=poner(p,{t:'abandona',uid:'u1',at:5000});assert.equal(e.fase,'jugando');assert.deepEqual(copia(e.sigue),['u0','u3'].map((x,k)=>k?x:e.sigue[0]));
 e=jugar(p,rng(4),['experto','facil']);assert.equal(e.fase,'fin');
 assert.ok(!e.hist.some(h=>h.uid==='u1'));if(e.ganador){const g=e.ganador==='eq:a'?0:1;for(const u of ['u0','u1','u2','u3'])assert.equal(ganoEn(p,e.ganador,u),e.bando[u]===g,u)}
 const q=sala4({pareja:2});lista(q);poner(q,{t:'abandona',uid:'u1',at:5000});e=poner(q,{t:'abandona',uid:'u3',at:6000});assert.equal(e.ganador,'eq:a');assert.equal(e.motivo,'abandono');
 assert.equal(cupoDe({juego:'tapitas',cupo:3}),4);assert.equal(cupoDe({juego:'tapitas'}),2);
});

test('tapitas: un pase es la pelota de una tapa tuya a otra tuya sin que la toque el rival',()=>{
 const arma=pon=>{const m=tpMesa(0,0);m.q.forEach((b,i)=>{b.x=80+(i%6)*95;b.y=i<6?700:60});for(const [i,x,y] of pon)Object.assign(m.q[i],{x,y});return m};
 const tiro={i:5,dx:1,dy:0,f:.5};
 assert.equal(tpSimula(arma([[5,400,380],[12,500,380],[4,700,380]]),tiro).pase,4);
 assert.equal(tpSimula(arma([[5,400,380],[12,500,380],[10,700,380]]),tiro).pase,-1,'le llega al rival');
 assert.equal(tpSimula(arma([[5,400,380],[12,500,380]]),{...tiro,f:.3}).pase,-1,'no le llega a nadie');
});
test('tapitas: el pase conserva el turno, dos seguidos como mucho y nunca en el saque',()=>{
 const g=rng(8);let vistos=0,tope=0;
 for(const p of [sala(2,{goles:5}),sala4({pareja:2,goles:5,semilla:3})]){
  let e=lista(p),at=2000,n=0;
  while(e.fase==='jugando'&&n++<90){
   const antes=e,b=e.bando[e.turno],quien=e.turno;at+=9000;
   e=poner(p,{t:'tiro',uid:quien,...tpPiensa(e.mesa,b,'normal',g,1,e.pases<2),at});if(e.fase!=='jugando')break;
   if(e.ultima.pase>=0){vistos++;assert.equal(antes.saque,false);assert.ok(antes.pases<2);assert.equal(e.pases,antes.pases+1);assert.equal(e.bando[e.turno],b);if(e.dos)assert.notEqual(e.turno,quien,'tira el compañero');tope=Math.max(tope,e.pases)}
   else{assert.equal(e.pases,0);if(e.ultima.gol<0)assert.equal(e.bando[e.turno],1-b)}
  }
 }
 assert.ok(vistos>5,'hubo pases: '+vistos);assert.ok(tope<=2);
});
test('tapitas: toda formación es simétrica respecto del centro',()=>{
 for(const f of TP_FORMAS)for(const [x,y] of f.p)assert.ok(f.p.some(([a,b])=>a===x&&b===760-y),f.id+' '+x+','+y);
});
test('tapitas: en pareja el jefe elige el país y su compañero la formación',()=>{
 const p=sala4({pareja:2});
 let e=poner(p,{t:'pais',uid:'u0',e:7,at:900});assert.equal(e.equipo[0],7);
 e=poner(p,{t:'pais',uid:'u2',e:9,at:910});assert.equal(e.equipo[0],7,'el compañero no cambia el país');
 e=poner(p,{t:'forma',uid:'u2',f:3,at:920});assert.equal(e.forma[0],3);
 e=poner(p,{t:'forma',uid:'u0',f:1,at:930});assert.equal(e.forma[0],3,'ni el jefe la formación');
 e=lista(p,1000,[0,2],[7,4]);assert.equal(e.etapa,'juego');assert.deepEqual(copia(e.forma),[3,2]);assert.deepEqual(copia(e.equipo),[7,4]);
 const q=sala(2);assert.equal(poner(q,{t:'forma',uid:'u0',f:3,at:900}).forma[0],0,'uno contra uno sigue igual');
});
test('tapitas: una pelota lenta que cruza la línea es gol, nunca queda parada en la red',()=>{
 for(const x of [1,-1])for(let v=100;v<=900;v+=25)for(const y of [300,380,460]){const m=tpMesa([0,0],1);
  m.q.forEach((q,i)=>{if(i<12){q.x=600;q.y=60+i*58}});const P=m.q[12];P.x=x<0?60:1140;P.y=y;
  /* Se empuja la pelota con una tapa puesta justo detrás. */
  const t=m.q[x<0?6:0];t.x=P.x-x*70;t.y=y;tpSimula(m,{i:x<0?6:0,dx:x,dy:0,f:v/1000});
  assert.ok(m.gol>=0||(P.x>=0&&P.x<=1200),x+' '+v+' '+y+' quedó en '+P.x);}
});
test('tapitas: el límite de tiros crece con los goles y el robot respeta sus estilos',()=>{
 assert.deepEqual([2,3,5].map(g=>{const p=sala(1);p.goles=g;return lista(p).limite}),[70,90,120]);
 const e=lista(sala(1)),r=rng(5);for(let s=-1;s<5;s++){const t=tpPiensa(e.mesa,0,'dificil',r,1,1,s);assert.ok(t.i>=0&&t.i<6&&t.f>=.1&&t.f<=1&&Math.abs(Math.hypot(t.dx,t.dy)-1)<.01)}
});

test('tapitas: los retos del día son los mismos para todos y todos tienen solución',()=>{
 const [BANCO,TP_RETOS]=vm.runInContext('[BANCO,TP_RETOS]',context);
 assert.equal(BANCO.length,5);assert.equal(TP_RETOS.length,5);
 BANCO.forEach((l,i)=>{assert.ok(l.length>=58&&l.length%7);assert.equal(new Set(l).size,l.length);for(const n of l.filter((x,k)=>k%15===0))assert.ok(context.tpSirve(n,i),TP_RETOS[i].n+' '+n)});
 for(let i=0;i<5;i++){assert.deepEqual(copia(context.tpReto(20000,i)),copia(context.tpReto(20000,i)));assert.notDeepEqual(copia(context.tpReto(20000,i)),copia(context.tpReto(20001,i)))}
});
test('tapitas: un reto parte con la jugada armada, a un gol, y la sala no lo conoce',()=>{
 const m=context.tpReto(20000,0),L=[{t:'listo',uid:'a',f:0,e:0,at:1},{t:'listo',uid:'b',f:0,e:1,at:1}];
 const e=context.tpReduce({semilla:1,goles:3,turno:0},L,['a','b'],true,m);
 assert.equal(e.turno,'a');assert.equal(e.saque,false);assert.equal(e.meta,1);assert.deepEqual(copia(e.mesa.q),copia(m.q));
 const n=context.tpReduce({semilla:1,goles:3,turno:0},L,['a','b']);assert.equal(n.saque,true);assert.equal(n.meta,3);
});
test('tapitas: entre dos tapas pegadas la pelota no viaja y no hay pase',()=>{
 const m=tpMesa(0,0);m.q.forEach((q,i)=>{q.x=i<6?60+i*90:1140-(i-6)*90;q.y=i<6?60:700});
 Object.assign(m.q[5],{x:400,y:380});Object.assign(m.q[12],{x:480,y:380});Object.assign(m.q[4],{x:570,y:380});
 assert.equal(tpSimula(m,{i:5,dx:1,dy:0,f:.2}).pase,-1);
});

test('tapitas: un reto no se gana si el gol no cumplió la consigna',()=>{
 const f=vm.runInContext('TP_RETOS.map(r=>r.falta?[r.n,r.falta({pases:0,banda:0}),r.falta({pases:1,banda:1})]:null).filter(Boolean)',context);
 assert.deepEqual(JSON.parse(JSON.stringify(f)),[['Por la banda','Faltó la banda',''],['Pase y gol','Faltó el pase','']]);
 // Y el partido anota en cada gol lo que esas reglas miran.
 assert.match(lee('tapitas-motor.js'),/S\.hist\.concat\(\{[^}]*banda:[^}]*pases:/);
});

test('tapitas: la lata de campeón no confunde a los dos equipos',()=>{
 for(let e=0;e<211;e++)for(const t of [1,2,3]){const [a,b]=context.tpKits(e,(e+7)%211,t);assert.equal(a.oro,t);assert.notEqual(a.a,b.a);assert.ok(!b.oro)}
 assert.ok(!context.tpKits(0,1)[0].oro);
});

test('tapitas: la que recibe el pase se queda con la pelota pegada, y se pone detrás sin mover la pelota',()=>{
 const arma=pon=>{const m=tpMesa(0,0);m.q.forEach((b,i)=>{b.x=80+(i%6)*95;b.y=i<6?700:60});for(const [i,x,y] of pon)Object.assign(m.q[i],{x,y});return m};
 const AIRE=vm.runInContext('TP_AIRE',context),dist=m=>Math.hypot(m.q[12].x-m.q[m.con].x,m.q[12].y-m.q[m.con].y);
 /* De lleno y también de refilón. */
 for(const dy of [0,20,-34]){const m=arma([[5,400,380],[12,500,380],[4,700,380+dy]]),c=tpClona(m),r=tpSimula(m,{i:5,dx:1,dy:0,f:.45});
  assert.equal(r.pase,4,'dy '+dy);assert.equal(m.con,4);assert.ok(Math.abs(dist(m)-tpRadio(4)-TP.RP-AIRE)<1e-6);
  const P=m.q[12],q=m.q[4];assert.ok(Math.abs((P.x-q.x)*(380-q.y)-(P.y-q.y)*(1200-q.x))<1e-3&&P.x>q.x,'mira al arco');
  /* La pantalla corre paso a paso y llega a lo mismo; al girar, la pelota no se mueve. */
  tpGolpe(c,{i:5,dx:1,dy:0,f:.45});while(tpPaso(c));assert.equal(c.con,4);assert.deepEqual([c.q[12].x,c.q[12].y],[P.x,P.y]);
  /* Apuntando 60° para el lado, la pelota no sale para donde sea: sigue yendo al frente. */
  for(const a of [-60,-25,0,25,60]){const n=tpClona(m),w=Math.atan2(380-P.y,1200-P.x),z=w+a*Math.PI/180;n.q.forEach((b,i)=>{if(i<12&&i!==4){b.x=60+i*20;b.y=60}});tpSimula(n,{i:4,dx:Math.cos(z),dy:Math.sin(z),f:.3,p:0});
   const s=Math.atan2(n.q[12].y-P.y,n.q[12].x-P.x)-w;assert.ok(Math.abs(s)<.65,a+' salió a '+s)}}
 /* Demasiado fuerte no la controla. */
 {const m=arma([[5,400,380],[12,500,380],[4,700,380]]);assert.equal(tpSimula(m,{i:5,dx:1,dy:0,f:1}).pase,-1)}
 /* Cuenta con qué velocidad LLEGA, no la fuerza del tiro: con la misma, de cerca no y de lejos sí. */
 {const pasa=(d,f)=>{const m=arma([[5,150,380],[12,260,380],[4,325+d,380]]);return tpSimula(m,{i:5,dx:1,dy:0,f}).pase===4};
  assert.equal(pasa(150,.95),false);assert.equal(pasa(800,.95),true);assert.equal(pasa(150,.8),true,'fuerte, pero se controla')}
 /* El margen: la que pasa rozando despacio se le pega; un remate que pasa igual de cerca, no. */
 {const roza=(f,i=4)=>{const m=arma([[5,150,380],[12,260,380],[i,700,380+tpRadio(i)+TP.RP+TP.IMAN-6]]);return tpSimula(m,{i:5,dx:1,dy:0,f}).pase};
  assert.equal(roza(.5),4);assert.equal(roza(1),-1,'el remate sigue de largo');assert.equal(roza(.5,8),-1,'al rival no se le pega')}
 const s=arma([[5,400,380],[12,500,380],[4,700,380]]);assert.equal(tpSimula(s,{i:5,dx:1,dy:0,f:.6,p:0}).pase,-1,'sin pase permitido rebota');
});
test('tapitas: con la pelota pegada solo tira esa tapa, y si se acaba el tiempo la pierde',()=>{
 const g=rng(4);let vio=0;
 for(let s=1;s<30&&vio<4;s++){const p=sala(s,{turno:15});let e=lista(p),at=2000,n=0;
  while(e.fase==='jugando'&&n++<40){at+=9000;e=poner(p,{t:'tiro',uid:e.turno,...tpPiensa(e.mesa,e.bando[e.turno],'normal',g,1,e.pases<2),at});if(e.mesa.con>=0)break}
  if(!(e.mesa.con>=0)||e.fase!=='jugando')continue;vio++;
  const otra=(e.mesa.con+1)%6,m=e.movs;assert.equal(poner(p,{t:'tiro',uid:e.turno,i:otra,dx:1,dy:0,f:.5,at:at+1}).movs,m);
  const q=e.turno,f=poner(p,{t:'pasa',uid:q,n:m,at:e.plazo});assert.equal(f.mesa.con,-1);assert.notEqual(f.turno,q)}
 assert.ok(vio>=2);
});
test('tapitas: al girar aparta a las demás sin sacarlas de la cancha ni dejarlas encima',()=>{
 const g=rng(11),gira=vm.runInContext('tpGira',context);
 for(let k=0;k<3000;k++){const m=tpMesa(k%6,(k*5)%6);m.con=Math.floor(g()*12);const c=m.q[m.con];c.x=60+g()*1080;c.y=90+g()*580;const a=g()*6.28;for(let v=0;v<3;v++)gira(m,Math.cos(a),Math.sin(a));
  for(let i=0;i<13;i++){const q=m.q[i],r=tpRadio(i);assert.ok(q.x>=r-.01&&q.x<=TP.L-r+.01&&q.y>=r-.01&&q.y<=TP.W-r+.01,i+' '+q.x+' '+q.y);
   for(let j=0;j<i;j++)assert.ok(Math.hypot(q.x-m.q[j].x,q.y-m.q[j].y)>r+tpRadio(j)-8,k+' '+i+' '+j+' '+Math.hypot(q.x-m.q[j].x,q.y-m.q[j].y))}}
});
