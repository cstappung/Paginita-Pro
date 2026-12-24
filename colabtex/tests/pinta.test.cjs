const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={crypto:require('node:crypto').webcrypto};vm.createContext(context);vm.runInContext(fs.readFileSync('src/juegos/motor.js','utf8').replace(/\bexport\s+/g,''),context);
const {reducir}=context,M=require('../../juegos/pinta/js/motor.js'),K=require('../../juegos/pinta/js/mapas.js');
const sala=(n,x={})=>({juego:'pinta',semilla:5,estado:'jugando',cupo:8,anfitrion:'a',jugadores:Object.fromEntries('abcdefghij'.slice(0,n).split('').map((u,i)=>[u,{nombre:u,orden:i}])),jugadas:{},...x});
const mete=(p,j)=>{p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]=j;return reducir(p)};
const limpios=e=>e.jugadores.map(j=>j.uid).filter(u=>!e.pintados.includes(u)&&!e.fuera[u]);
const input=o=>({fx:0,fz:0,yaw:0,pitch:0,salto:false,mano:[false,false],...o});

test('pinta: la mancha se acumula y solo valen los toques legales',()=>{
 const p=sala(4,{rondas:2});let e=reducir(p);assert.equal(e.pintados.length,1);
 const a=e.pintados[0],[b,c,d]=limpios(e);
 e=mete(p,{t:'pinta',uid:b,a:c,r:0});assert.equal(e.pintados.length,1,'un limpio no pinta');
 e=mete(p,{t:'pinta',uid:a,a:b,r:1});assert.equal(e.pintados.length,1,'otra ronda no vale');
 e=mete(p,{t:'pinta',uid:a,a:b,r:0});assert.deepEqual([e.puntos[a],e.puntos[b],e.puntos[c],e.puntos[d]],[2,0,1,1]);
 e=mete(p,{t:'pinta',uid:a,a:b,r:0});assert.equal(e.puntos[a],2,'repetido');
 mete(p,{t:'pinta',uid:b,a:c,r:0});e=mete(p,{t:'pinta',uid:c,a:d,r:0});
 assert.equal(e.ronda,1);assert.equal(e.motivoAnterior,'todos');assert.equal(e.pintados.length,1);assert.notEqual(e.pintados[0],a,'parte otro');
 e=mete(p,{t:'tiempo',uid:a,r:0});assert.equal(e.fase,'jugando','un reloj viejo no cierra');
 e=mete(p,{t:'tiempo',uid:a,r:1});assert.equal(e.fase,'fin');assert.ok(['rondas','empate'].includes(e.motivo));
});
test('pinta: en La lleva la pintura pasa de mano',()=>{
 const p=sala(3,{variante:'lleva',rondas:2});let e=reducir(p);const a=e.pintados[0],[b,c]=limpios(e);
 e=mete(p,{t:'pinta',uid:a,a:b,r:0});assert.deepEqual([...e.pintados],[b]);assert.equal(e.puntos[a],1);
 e=mete(p,{t:'tiempo',uid:c,r:0});assert.deepEqual([e.puntos[a],e.puntos[b],e.puntos[c]],[4,0,3]);
});
test('pinta: abandonos',()=>{
 let p=sala(3),e=reducir(p);const a=e.pintados[0];e=mete(p,{t:'abandona',uid:a});
 assert.equal(e.pintados.length,1,'otro toma la pintura');assert.ok(!e.fuera[e.pintados[0]]);
 const q=limpios(e)[0];e=mete(p,{t:'abandona',uid:e.pintados[0]});assert.equal(e.ganador,q);assert.equal(e.motivo,'abandono');
 assert.equal(reducir(sala(1,{estado:'esperando'})).fase,'espera');
});
test('pinta: partidas al azar siempre terminan',()=>{
 for(let s=1;s<=40;s++){const r=M.azar(s),p=sala(2+s%9,{semilla:s,variante:s%2?'mancha':'lleva',rondas:[2,4,6,8][s%4]});let e=reducir(p),n=0;
  while(e.fase!=='fin'&&n++<400){const l=limpios(e);e=mete(p,r()<.12||!l.length?{t:'tiempo',uid:'a',r:e.ronda}:{t:'pinta',uid:e.pintados[Math.floor(r()*e.pintados.length)],a:l[Math.floor(r()*l.length)],r:e.ronda});}
  assert.equal(e.fase,'fin');}
});
for(const id of ['cerro','astillero'])test('pinta: el mapa '+id+' se puede recorrer entero',()=>{
 const m=K.mapa(id),w=M.creaMundo(m);assert.ok(m.salidas.length>=11,'una salida por jugador');
 for(const s of m.salidas)assert.ok(w.cerca(...s,1).d>.34,'salida libre '+s);
 const N=M.grafo(w),ok=N.filter(n=>n.ok);assert.ok(ok.length>200);assert.ok(ok.some(n=>n.y>6),'los bots llegan a los techos');
 const r=M.azar(3),B=[0,1,2,3].map(i=>Object.assign(M.creaMono(...m.salidas[i*2]),{lado:0,pintado:!i}));let c=0;
 for(let t=0;t<7200&&c<3;t++){for(const b of B)M.pasoBot(w,N,b,B.filter(o=>o!==b),1/60,2,r);for(const a of B)if(a.pintado)for(const b of B)if(!b.pintado&&M.toca(a,b)){b.pintado=true;c++}
  for(const b of B)assert.ok(Math.abs(b.x)<23&&Math.abs(b.z)<23&&b.y>0&&b.y<20);}
 assert.ok(c>0,'un bot alcanza a alguien');
});
test('pinta: manos: trepar, lanzarse y no atravesar nada',()=>{
 const w=M.creaMundo(K.mapa('cerro')),r=M.azar(8);let j=M.creaMono(-16,.4,7.1),alto=0;
 for(let i=0;i<300;i++){M.paso(w,j,input({fz:1,pitch:1,mano:[i%40<20,i%40>=20]}),1/60);alto=Math.max(alto,j.y)}assert.ok(alto>3,'trepa la casa: '+alto);
 j=M.creaMono(0,.5,.5);for(let i=0;i<30;i++)M.paso(w,j,input({fz:1}),1/60);assert.ok(Math.hypot(j.vx,j.vz)<=5.41);
 j=M.creaMono(0,.5,.5);for(let i=0;i<6000;i++){M.paso(w,j,input({fz:1,yaw:Math.sin(i/70)*4,pitch:Math.sin(i/31),salto:r()<.03,mano:[i%30<14,i%34<12]}),1/60);assert.ok([j.x,j.y,j.z].every(Number.isFinite)&&j.y>0&&w.cerca(j.x,j.y,j.z,1).d>.1,'dentro de algo en '+[i,j.x,j.y,j.z]);}
});
test('pinta: VR: la mano apoyada se queda y el cuerpo avanza al revés',()=>{
 const w=M.creaMundo(K.mapa('cerro')),j=M.creaMono(0,.37,.5);let z=0;
 for(let i=0;i<20;i++)M.pasoVR(w,j,[[-.3,.2,-.5],[.3,.2,-.5]],1/72);
 for(let i=0;i<10;i++)M.pasoVR(w,j,[[-.3,-.42,-.5+i*.05],[.3,-.42,-.5+i*.05]],1/72);
 assert.ok(j.z<.2,'avanzó: '+j.z);z=j.z;
 M.pasoVR(w,j,[[-.3,.2,0],[.3,.2,0]],1/72);assert.ok(j.vz<-1,'sale con impulso: '+j.vz);
 for(let i=0;i<20;i++)M.pasoVR(w,j,[[-.3,.2,0],[.3,.2,0]],1/72);assert.ok(j.z<z);
});
