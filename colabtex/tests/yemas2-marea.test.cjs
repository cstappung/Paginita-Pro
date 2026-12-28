// «La Ofrenda» (Yemas 2, Balneario): la misión grande, jugada entera
// desde Node. Cada acto, lo que obliga a hacer lo otro, y que otro navegador
// pueda seguir donde iba.
const {test}=require('node:test'),assert=require('node:assert/strict'),D='../../juegos/yemas2/js/';
async function arma(sem=7){
 const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),R=await import(D+'direccion.js'),B=await import(D+'mapas/balneario-mision.js'),X=await import(D+'balneario/mision.js');M.usaMapa('balneario');
 const azar=()=>(sem=(sem*16807)%2147483647)/2147483647,s=new F.Solidos(M.construye().cajas),c=new F.Caminos(s,M.LIMITES,{}),q=new R.Direccion({solidos:s,caminos:c,azar,semilla:42});
 let n=0;const pide=(que)=>{const a=q.ev.length?q.ev.at(-1)[0]:0;q.pide('a',++n,que);const e=q.ev.findLast(e=>e[0]>a&&(e[1]==='ok'||e[1]==='no'));return e?e[1]:null};
 const g={M,F,R,B,X,q,s,c,azar,pide,vistos:new Set()};Object.defineProperty(g,'m',{get:()=>g.q.E.mq});Object.defineProperty(g,'E',{get:()=>g.q.E});return g;
}
const J=(x,z,y=0,uid='a')=>({uid,x,y,z,pie:true});
// Anda hasta que se cumpla algo; `antes` corre en cada paso (disparos, limpiar la horda).
function anda(g,seg,l,fin,antes){const L=typeof l==='function'?l:()=>l;for(let t=0;t<seg;t+=1/30){antes?.(t);g.q.paso(1/30,L());for(const e of g.q.ev)if(e[1]==='q')g.vistos.add(e[2]);if(fin?.())return t}return seg}
const limpia=g=>{for(const z of [...g.q.h.l])if(z.est!=='muere')g.q.h.mata(z,'a','n')};
const revienta=g=>{for(const t of g.m.te)for(let k=0;k<3;k++)g.pide(`blanco:t${t.i}.${k}:999999`)};
/** Salta a la noche en que ya cayó el Almirante, con la Centella hecha. */
async function lista(){const g=await arma(),{q}=g;g.M.PUERTAS.forEach(p=>{q.E.ab.add(p.id);q.s.abre(p.id)});q.E.luz=1;q.E.le=[1,1,1];q.E.fa={f:2,t:0};q.E.paso=8;q.ronda=12;q.h.ronda=12;q.fase='ronda';q.h.quedan=9;q.E.mi.m=1;return g}
const empuja=g=>()=>{const p=g.B.enRuta(g.m.cz.s);return[J(p.x+1,p.z)]};

test('la ruta del carrito cabe por todo el mapa y pasa por las tres paradas',async()=>{
 const g=await arma(),{B,M,s}=g;M.PUERTAS.forEach(p=>s.abre(p.id));assert.ok(B.LARGO>120&&B.LARGO<170,'largo '+B.LARGO);
 B.RUTA.forEach(([x,z],i)=>{assert.ok(s.cabe(x,.12,z,.62,1.2),`choca en ${x.toFixed(1)},${z.toFixed(1)}`);assert.ok(Math.abs(s.suelo(x,z,.1,.6))<.2,'piso parejo');if(i)assert.ok(Math.hypot(x-B.RUTA[i-1][0],z-B.RUTA[i-1][1])<.3)});
 assert.deepEqual([...B.PARADAS].sort((a,b)=>a-b),B.PARADAS);assert.ok(B.PARADAS[3]<B.PLAZA&&B.PLAZA<B.LARGO);B.T_MUELLE.forEach(t=>assert.ok(t.s>B.PARADAS[2]&&t.s<B.PARADAS[3]));
 // lo que hay que mirar o tomar queda en el aire, no dentro de un muro
 for(const l of B.PINTAS)for(const p of l){const dx=[0,1,0,-1][p.giro],dz=[1,0,-1,0][p.giro];assert.ok(s.ve(p.x+dx*.25,p.y,p.z+dz*.25,p.x+dx*1.6,1.6,p.z+dz*1.6),`pinta tapada en ${p.x},${p.z}`)}
 for(const l of B.PARTES)for(const p of l)assert.ok(s.cabe(p.x,.1,p.z,.2,1),`parte dentro de algo en ${p.x},${p.z}`);
});

test('acto 1: cada lente tiene su prueba y ninguna se puede tomar antes',async()=>{
 const g=await arma(),{q,B,pide}=g;assert.equal(pide('luz'),'ok');for(const i of [0,1,2])assert.equal(pide('lente:'+i),'no');
 g.m.cf.c.forEach((n,i)=>{assert.ok(n>=1&&n<=9);for(let k=0;k<n;k++)assert.equal(pide('perilla:'+i),'ok')});assert.equal(g.m.cf.o,1);assert.equal(pide('perilla:0'),'no');assert.equal(pide('lente:0'),'ok');
 const mata=(x,z,y=-.4)=>q.suceso(['k','a','n',1,x,y,z,0]);mata(0,40);assert.equal(g.m.al,0,'lejos de la piscina no cuenta');for(let i=0;i<B.ALMAS_PILETA;i++)mata(-35,11);assert.equal(g.m.al,B.ALMAS_PILETA);assert.equal(pide('lente:1'),'ok');
 const aqui=[J(B.SALA_ESPEJOS.x,B.SALA_ESPEJOS.z)];anda(g,1,aqui);assert.equal(g.m.es.f,1);const i=g.m.es.i;pide(`blanco:e${(i+1)%6}:50`);assert.equal(g.m.es.k,0,'al espejo equivocado no cuenta');pide(`blanco:e${i}:50`);assert.equal(g.m.es.k,1);assert.notEqual(g.m.es.i,i,'se cambia de espejo');
 anda(g,3.6,aqui);assert.equal(g.m.es.k,0,'si se demoran, pierde un acierto');anda(g,1,[J(0,44)]);assert.equal(g.m.es.f,0,'sin nadie se duerme');
 anda(g,.2,aqui);for(let k=0;k<B.MIRADAS;k++)pide(`blanco:e${g.m.es.i}:50`);assert.equal(g.m.es.f,2);assert.equal(pide('lente:2'),'ok');assert.equal(pide('faro'),'ok');
});

test('acto 2: tres canciones, el tentáculo que guarda el arpón, las descargas y las dos partes',async()=>{
 const g=await arma(),{q,E,B,M,pide}=g,mi=E.mi;pide('luz');M.PUERTAS.forEach(p=>{E.ab.add(p.id);q.s.abre(p.id)});
 B.canciones(42).forEach((c,i)=>{assert.equal(c.length,B.RONDAS_CANCION[i]);assert.doesNotMatch(c,/(.)\1/);assert.match(c,/^[0-3]+$/)});
 [0,1,2].forEach(i=>pide('botella:'+i));pide('campana:'+mi.o[0]);assert.equal(mi.k,1);const mal=(+mi.o[1]+1)%4;pide('campana:'+mal);assert.equal(mi.k,0);assert.ok(q.h.l.some(z=>z.tipo==='polluelo'),'equivocarse trae cangrejos');limpia(g);
 for(let r=0;r<3;r++)for(const c of mi.o.slice())pide('campana:'+c);assert.equal(g.m.te.length,1);assert.equal(pide('arpon'),'no','lo tiene el tentáculo');
 const ahi=[J(0,-42.4)];anda(g,30,ahi,()=>g.m.te[0]?.e===g.X.T.mece,()=>limpia(g));pide('blanco:t10.0:999999');anda(g,12,[J(0,-20)],null,()=>limpia(g));assert.deepEqual(g.m.te[0].v,[1,1,1],'si lo dejan, cicatriza');
 anda(g,60,ahi,()=>mi.a===1,()=>{revienta(g);limpia(g)});assert.equal(mi.a,1);assert.equal(pide('arpon'),'ok');assert.equal(pide('clava'),'ok');
 const Q=M.PARARRAYOS,cerca=[J(Q.x+1.5,Q.z,M.PARARRAYOS.y)];const t0=mi.t;let antes=t0;anda(g,40,cerca,()=>g.vistos.has('fuga'),()=>{antes=mi.t;limpia(g)});assert.ok(g.vistos.has('fuga')&&mi.t>antes+5,'sin cortar la descarga se pierde avance: '+mi.t);
 anda(g,140,cerca,()=>mi.a===4,()=>{if(g.m.dc.i>=0)pide('blanco:d'+g.m.dc.i+':10');limpia(g)});assert.equal(mi.a,4);pide('arpon');assert.equal(pide('banco'),'no','faltan las partes');assert.equal(pide('parte:0'),'ok');assert.equal(pide('parte:0'),'no');assert.equal(pide('banco'),'no');assert.equal(pide('parte:1'),'ok');assert.equal(pide('banco'),'ok');assert.equal(mi.m,1);
});

test('la sirena no suena sin la Centella',async()=>{const g=await lista();g.E.mi.m=0;assert.equal(g.pide('sirena'),'no');g.E.mi.m=1;assert.equal(g.pide('sirena'),'ok');assert.equal(g.q.fase,'marea');assert.equal(g.E.alba,0,'todavía no amanece')});

test('acto 3: el carrito avanza solo acompañado, se traba, se rompe y vuelve',async()=>{
 const g=await lista(),{B,q,pide}=g,junto=empuja(g);pide('sirena');anda(g,B.CINE.despierta+1,junto,()=>g.m.f===2);assert.equal(g.m.f,2);
 anda(g,2,[J(0,-20)],null,()=>limpia(g));assert.ok(g.m.cz.s<.1,'solo no avanza');anda(g,3,junto,null,()=>limpia(g));assert.ok(g.m.cz.s>1.5);
 limpia(g);const p=B.enRuta(g.m.cz.s);q.h.nuevo('podrido',p.x,0,p.z+1,{vel:0});anda(g,.1,junto);assert.equal(g.m.cz.n,-1,'con uno encima se traba');limpia(g);
 // la horda lo busca y lo rompe
 anda(g,200,junto,()=>g.m.cz.k>=1,()=>limpia(g));const k1=B.PARADAS[1];anda(g,4,junto,null,()=>limpia(g));assert.ok(g.m.cz.s>k1+2);let quebrado=false;
 anda(g,60,[J(0,-20)],()=>quebrado=g.vistos.has('quebrado'));assert.ok(quebrado,'si lo abandonan, se quiebra');anda(g,3,junto,null,()=>limpia(g));assert.ok(g.m.cz.s>=k1-.1&&g.m.cz.s<k1+3.5,'vuelve a la última parada, no al principio: '+g.m.cz.s);
});

test('acto 3 y 4 completos: emboscada, dos tentáculos, los brazos, el ojo, la astilla y la entrega',async()=>{
 const g=await lista(),{B,q,X,pide}=g,junto=empuja(g),m=()=>g.m;pide('sirena');
 let t=anda(g,520,junto,()=>m().f===3,()=>{revienta(g);limpia(g)});assert.equal(m().f,3,'llegó a la plaza');assert.ok(t>150&&t<330,'dura unos minutos: '+t.toFixed(0)+' s');for(const e of ['emboscada','corta','parada','reina'])assert.ok(g.vistos.has(e),e);
 // otro navegador toma la dirección a mitad de la pelea y nada se pierde
 const b=JSON.parse(JSON.stringify(q.cierra())),g2=await arma(3);g2.q.adopta(b);assert.equal(g2.m.f,3);assert.equal(g2.m.re.fa,1);assert.equal(g2.q.fase,'marea');Object.assign(g,{q:g2.q,pide:g2.pide});
 assert.equal(g.q.mar.presas([]).length,0,'en la pelea el huevo no es presa');const lejos=()=>[J(1,-52)];let golpes=0;t=anda(g,30,()=>[J(-6.6,-63)],null,()=>{golpes+=g.q.ev.filter(e=>e[1]==='b').length;limpia(g)});t=anda(g,200,lejos,()=>m().re.fa===2,()=>{revienta(g);limpia(g)});assert.equal(m().re.fa,2);assert.ok(golpes>0,'los brazos golpean');
 g.pide('blanco:o:999999');assert.equal(m().re.h,1,'con el ojo cerrado no pasa nada');anda(g,6,lejos,()=>m().t<=0);
 let turno=0;t=anda(g,300,lejos,()=>m().re.fa===3,()=>{const r=m().re;if(r.o>0)g.pide('blanco:o:900');else B.FOCOS.forEach((F,i)=>{if(F.sirve.includes(r.l)&&r.fo[i]===0&&g.pide('foco:'+i)==='ok')turno++});limpia(g)});assert.equal(m().re.fa,3);assert.ok(turno>=3,'hubo que usar los focos: '+turno);
 // la ola se salta
 anda(g,6,lejos,()=>m().t<=0);const pies=y=>()=>[J(6,-52,y)];anda(g,30,pies(1),()=>g.vistos.has('ola')&&m().re.ol===null,()=>limpia(g));assert.ok(!g.vistos.has('mojado'),'saltando no moja');anda(g,30,pies(0),()=>g.vistos.has('mojado'),()=>limpia(g));assert.ok(g.vistos.has('mojado'));
 g.pide('blanco:h:999999');assert.equal(+m().re.h.toFixed(2),.67,'la astilla cede de a tercios');anda(g,90,lejos,()=>m().re.fa===4,()=>{if(!(m().re.m>0))g.pide('blanco:h:9000');limpia(g)});assert.equal(m().re.fa,4);assert.equal(g.pide('entrega'),'no','falta llevarlo a la orilla');
 // el último tramo no se empuja: va solo, entre ahogados quietos que no atacan ni se pierden de vista
 const quietos=()=>g.q.h.l.filter(z=>z.est==='mira').length;anda(g,8,lejos,()=>quietos()>0);const q0=quietos();assert.ok(q0>=10,'testigos: '+q0);const s0=m().cz.s;let muerden=0;t=anda(g,90,[J(20,-52)],()=>g.vistos.has('orilla'),()=>{muerden+=g.q.ev.filter(e=>e[1]==='b').length});assert.ok(m().cz.s>s0+8&&t<60,'llega solo en '+t.toFixed(0)+' s');assert.equal(quietos(),q0,'nadie se movió');assert.equal(g.q.h.l.length,q0,'no llega nadie más');assert.equal(muerden,0);assert.ok(g.vistos.has('orilla'));assert.equal(g.pide('entrega'),'ok');assert.equal(m().f,4);assert.equal(g.E.alba,0);anda(g,B.CINE.final+1,empuja(g),()=>m().f===5);assert.equal(m().f,5);assert.equal(g.E.alba,1);assert.ok(g.vistos.has('fin'));
});

test('a veces todos se callan y miran, y después siguen',async()=>{
 const g=await lista(),{q}=g,h=q.h;h.l.length=0;q.fase='ronda';for(let i=0;i<4;i++)h.nuevo('podrido',i*1.5,0,20,{vel:1});for(const z of h.l)z.est='anda';q.mar.callan(2);assert.ok(g.q.ev.some(e=>e[1]==='q'&&e[2]==='callan'));
 assert.ok(h.l.every(z=>z.est==='mira'));const x=h.l.map(z=>z.x);anda(g,1.5,[J(0,30)]);assert.deepEqual(h.l.slice(0,4).map(z=>z.x),x,'quietos');anda(g,1,[J(0,30)]);assert.ok(h.l.slice(0,4).every(z=>z.est!=='mira'),'vuelven a caminar');
});

test('lo que viaja por la red es poco, y lo incompleto se completa',async()=>{
 const g=await lista(),{B}=g;g.m.te=[0,1,2,3].map(i=>({i,e:3,t:1.23456,a:.123456,v:[1,.33333,.5]}));const s=JSON.stringify(B.cierraMision(g.m));assert.ok(s.length<900,'pesa '+s.length);assert.ok(!s.includes('.123456'));
 const m=B.abreMision({f:2,cz:{s:9}});assert.equal(m.cz.s,9);assert.equal(m.cz.h,100);assert.deepEqual(m.te,[]);const o=B.objetivo(g.E);assert.ok(o[0]&&o[1]);
});
