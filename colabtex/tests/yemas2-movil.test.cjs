// El movimiento de Yemas 2 sin pantalla: andar, correr, deslizarse, saltar y
// encaramarse, y que nadie llegue a un sitio donde la horda no lo alcance.
const {test}=require('node:test'),assert=require('node:assert/strict'),D='../../juegos/yemas2/js/';
const carga=async()=>{const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),V=await import(D+'movil.js'),Z=await import(D+'zombis.js');const {cajas}=M.construye(),s=new F.Solidos(cajas);return{M,F,V,Z,s,cajas}};
const nuevo=(V,x,z,yaw=0,y=0)=>({p:{x,y,z},v:{x:0,y:0,z:0},yaw,...V.cuerpo(),piso:y});
const Q={x:0,y:0};
const corre=(V,s,j,t,c,o={})=>{const ev={},dt=1/60;let tope=0;for(let k=0;k<Math.round(t*60);k++){const q=typeof c==='function'?c(k,j):c,m=V.mueve(j,dt,{...Q,...q},{solidos:s,...o});for(const e in m)if(m[e])ev[e]=(ev[e]||0)+1;tope=Math.max(tope,Math.hypot(j.v.x,j.v.z));if(o.mira)o.mira(j)}return{ev,tope}};
const rapidez=j=>Math.hypot(j.v.x,j.v.z);
// Un piso vacío para medir, sin nada con qué chocar.
const llano=F=>new F.Solidos([{x0:-80,y0:-1,z0:-80,x1:80,y1:0,z1:80}]);

test('parte rápido, corre más que anda y frena corto',async()=>{
 const {F,V}=await carga(),s=llano(F),j=nuevo(V,0,0);
 corre(V,s,j,.2,{y:1});assert.ok(rapidez(j)>V.ANDA*.85,'arranca: '+rapidez(j));
 corre(V,s,j,1,{y:1,corre:true});assert.ok(Math.abs(rapidez(j)-V.CORRE)<.05);
 const z=j.p.z;corre(V,s,j,.4,{});assert.ok(rapidez(j)<.05,'se detiene');assert.ok(Math.abs(j.p.z-z)<1.1,'patina '+Math.abs(j.p.z-z));
 const k=nuevo(V,0,0);corre(V,s,k,1,{y:-1,corre:true});assert.ok(rapidez(k)<V.ANDA,'hacia atrás no corre');
});
test('el salto conserva el envión y se perdona el apretón temprano y el borde',async()=>{
 const {F,V}=await carga(),s=llano(F),j=nuevo(V,0,0);corre(V,s,j,.6,{y:1,corre:true});
 const r=corre(V,s,j,.3,k=>({salta:k===0}));assert.equal(r.ev.salta,1);assert.ok(rapidez(j)>V.CORRE*.95,'sin tocar nada no se frena en el aire');
 let alto=0;const k=nuevo(V,0,0);corre(V,s,k,.9,n=>({salta:n===0}),{mira:q=>alto=Math.max(alto,q.p.y)});assert.ok(alto>.95&&alto<1.15,'alto '+alto);
 // Apretado un poco antes de caer, salta apenas toca.
 const t=nuevo(V,0,0,0,.35);t.suelo=false;assert.equal(corre(V,s,t,.4,n=>({salta:n===4})).ev.salta,1);
 // Y si se acaba de salir de un borde, todavía salta.
 const b=new F.Solidos([{x0:-2,y0:-1,z0:-2,x1:2,y1:0,z1:2},{x0:-80,y0:-9,z0:-80,x1:80,y1:-4,z1:80}]),e=nuevo(V,0,-1.7);let fuera=0;
 const w=corre(V,b,e,.6,()=>{if(!e.suelo)fuera++;return{y:1,corre:true,salta:fuera===3}});assert.equal(w.ev.salta,1,'salta tras el borde');
});
test('deslizarse arranca más rápido, se va frenando, y saltar desde ahí conserva la velocidad',async()=>{
 const {F,V}=await carga(),s=llano(F),j=nuevo(V,0,0);corre(V,s,j,.6,{y:1,corre:true});const z=j.p.z;
 const r=corre(V,s,j,.95,k=>({y:1,corre:true,agachaYa:k===0}));assert.equal(r.ev.desliza,1);assert.ok(r.tope>V.CORRE+1.5);assert.ok(Math.abs(j.p.z-z)>5);
 assert.equal(j.desliz,0);assert.equal(j.agachado,false,'sin mantener el botón se levanta solo');corre(V,s,j,.4,{y:1,corre:true});assert.ok(rapidez(j)>V.CORRE-.1,'y sigue corriendo');
 const k=nuevo(V,0,0);corre(V,s,k,.6,{y:1,corre:true});corre(V,s,k,.2,n=>({y:1,agachaYa:n===0}));corre(V,s,k,.1,n=>({y:1,salta:n===0}));assert.ok(!k.suelo&&rapidez(k)>7.25,'sale volando '+rapidez(k));
 const q=nuevo(V,0,0);corre(V,s,q,.5,{y:1});corre(V,s,q,.3,n=>({y:1,agachaYa:n===0}));assert.ok(q.agachado&&!q.desliz,'andando solo se agacha');
});
test('se encarama a un cajón, pasa por encima de lo angosto y no trepa los muros',async()=>{
 const {F,V}=await carga(),piso={x0:-80,y0:-1,z0:-80,x1:80,y1:0,z1:80},caja=(z0,z1,y1)=>({x0:-2,y0:0,z0,x1:2,y1,z1});
 const s=new F.Solidos([piso,caja(-4,-2,1.1)]),j=nuevo(V,0,-1.4);const r=corre(V,s,j,.6,k=>({y:k<30?1:0,salta:k===0}));assert.equal(r.ev.trepa,1);assert.ok(Math.abs(j.p.y-1.1)<.03&&j.suelo,'arriba '+j.p.y);
 const v=new F.Solidos([piso,caja(-2.3,-2,1)]),k=nuevo(V,0,-1.4);corre(V,v,k,1.2,n=>({y:1,salta:n===0}));assert.ok(k.p.z<-2.7&&k.p.y<.05,'al otro lado');
 const m=new F.Solidos([piso,caja(-4,-2,1.9)]),q=nuevo(V,0,-1.4);let alto=0;corre(V,m,q,1.5,n=>({y:1,salta:n%30===0}),{mira:a=>alto=Math.max(alto,a.p.y)});assert.ok(alto<1.2,'no sube a 1,9');
});
test('la escalera se sube corriendo sin perder el paso',async()=>{
 const {V,s}=await carga(),j=nuevo(V,14.8,-10,0);corre(V,s,j,1.6,{y:1,corre:true});assert.ok(j.p.y>3.5,'llega arriba: '+j.p.y);
});
test('nadie sale del mapa ni se sube a donde la horda no llega, por mucho que salte',async()=>{
 const {M,V,s,cajas}=await carga();for(const p of M.PUERTAS)s.abre(p.id);
 let q=5;const az=()=>(q=q*16807%2147483647)/2147483647;const n=[];
 for(const c of M.COSAS)if(M.TAM[c.tipo][1]){const b=M.cajaDe(c);n.push([c.x,b.z1+.6],[b.x1+.6,c.z],[b.x0-.6,c.z],[c.x,b.z0-.6])}
 let vistos=0;for(const [x,z] of n){if(!s.cabe(x,.02,z,.36,1.7,true))continue;const j=nuevo(V,x,z,az()*6.3);let giro=0;
  corre(V,s,j,5,k=>{if(k%40===0)giro=(az()-.5)*5;j.yaw+=giro/60;return{x:(az()-.5)*.4,y:1,corre:k%240>30,salta:k%22===0,agachaYa:k%97===0}},{mira:a=>{
   assert.ok(a.p.x>M.LIMITES.x0&&a.p.x<M.LIMITES.x1&&a.p.z>M.LIMITES.z0&&a.p.z<M.LIMITES.z1&&a.p.y>-.5,`se salió en ${a.p.x},${a.p.y},${a.p.z}`);
   if(a.suelo&&!a.sube){const abajo=s.suelo(a.p.x,a.p.z,.01,3.7);assert.ok(a.p.y<M.SUBIBLE+.01||Math.abs(a.p.y-3.6)<M.SUBIBLE||cajas.some(c=>c.escalera&&Math.abs(c.y1-a.p.y)<.05),`subido a ${a.p.y} en ${a.p.x},${a.p.z}`);void abajo}}});vistos++}
 assert.ok(vistos>120);
});
test('la horda alcanza a quien se sube a un mueble, en la escalera y a quien se arrincona',async()=>{
 const {M,F,Z,s,cajas}=await carga(),{estadoVacio}=await import(D+'estado.js');for(const p of M.PUERTAS)s.abre(p.id);const k=new F.Caminos(s,M.LIMITES,{});
 let q=9;const az=()=>(q=q*16807%2147483647)/2147483647;
 const P=cajas.filter(c=>c.cosa&&c.y1<=M.SUBIBLE).map(c=>[(c.x0+c.x1)/2,c.y1,(c.z0+c.z1)/2]).filter(c=>s.cabe(c[0],c[1]+.02,c[2],.3,1.05,true));
 P.push([-14.8,1.8,-13.7],[14.8,2.7,-15],[0,3.6,-19.3],[26.6,0,-26.3],[-33.4,0,29.4],[15.4,0,33.4],[-33.4,0,-19.4]);assert.ok(P.length>40);
 for(const [x,y,z] of P){const E=estadoVacio();for(const d of M.PUERTAS)E.ab.add(d.id);E.tb.fill(0);let m=0;
  const h=new Z.Enjambre({solidos:s,caminos:k,E,azar:az,avisa:e=>{if(e[0]==='b')m++}});h.empieza(4,1);const J=[{uid:'a',x,y,z,pie:true}];
  for(let t=0;t<40&&!m;t+=.05){h.paso(.05,J);h.recicla()}assert.ok(m,`nadie muerde en ${x},${y},${z}`)}
});
test('un zombi no muerde a través de un muro ni de una puerta cerrada',async()=>{
 const {M,F,Z,s}=await carga(),{estadoVacio}=await import(D+'estado.js'),k=new F.Caminos(s,M.LIMITES,{});
 const h=new Z.Enjambre({solidos:s,caminos:k,E:estadoVacio(),azar:()=>.5});const z=h.nuevo('podrido',10,0,11.45);
 assert.equal(h.alcanza(z,{x:10,y:0,z:12.56}),false);assert.equal(h.alcanza(z,{x:10,y:0,z:10.4}),true);
});
