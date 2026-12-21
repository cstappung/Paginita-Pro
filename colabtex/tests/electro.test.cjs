/* Electrodle: los catálogos, el motor (juegos/club/electro/motor.js) y su
   registro en el club, en Discord, en las monedas y en las reglas. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const D=require('../../juegos/club/electro/datos.js');
const S=require('../../juegos/club/electro/simbolos.js');
const M=require('../../juegos/club/electro/motor.js');
const X=require('../../juegos/club/electro/retos.js');
const sin=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const ctx={};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/solo/club-datos.js')+';globalThis.__C={categoriaClub,resultadoClub};',ctx);
const C=ctx.__C;

test('cada ficha está completa, con ids únicos y valores del vocabulario',()=>{
 const unicos=l=>assert.equal(new Set(l.map(x=>x.id)).size,l.length);
 unicos(D.COMPONENTES);unicos(D.CIENTIFICOS);unicos(D.FORMULAS);
 assert.ok(D.COMPONENTES.length>=40&&D.CIENTIFICOS.length>=40&&D.FORMULAS.length>=40);
 for(const c of D.COMPONENTES){
  assert.ok(c.n&&c.f&&c.d&&c.ref,c.id);
  assert.ok(Array.isArray(c.fn)&&c.fn.length>=1,c.id);
  assert.ok(Number.isInteger(c.t)&&c.t>=1&&c.t<=40,c.id);
  assert.equal(typeof c.p,'boolean',c.id);
  assert.ok(Number.isInteger(c.e)&&c.e>=0&&c.e<D.EPOCAS.length,c.id);
 }
 for(const c of D.CIENTIFICOS){
  assert.ok(c.n&&c.d&&c.pais.length&&c.area.length,c.id);
  assert.ok(c.nace<c.muere&&c.muere-c.nace<100,c.id);
  assert.ok(['SI','CGS','Otra','No'].includes(c.u),c.id);
  assert.equal(typeof c.nobel,'boolean',c.id);
 }
 for(const f of D.FORMULAS){assert.ok(f.n&&f.a&&f.d,f.id);assert.ok(M.variables(f.f).length>=1,f.id);}
 // Los nombres no se repiten: el buscador elige por nombre.
 for(const l of [D.COMPONENTES,D.CIENTIFICOS,D.FORMULAS])assert.equal(new Set(l.map(x=>M.normaliza(x.n))).size,l.length);
});

test('cada símbolo es de un componente y su foco cae dentro del dibujo',()=>{
 for(const [id,s] of Object.entries(S.SIMBOLOS)){
  assert.ok(D.COMPONENTES.some(c=>c.id===id),id);
  assert.ok(s.foco[0]>=0&&s.foco[0]<=S.ANCHO&&s.foco[1]>=0&&s.foco[1]<=S.ALTO,id);
  assert.doesNotMatch(s.svg,/undefined|NaN|<script|href=/,id);
 }
 assert.ok(Object.keys(S.SIMBOLOS).length>=30);
 for(const id of Object.keys(S.SIMBOLOS)){
  let antes=null;
  for(let k=0;k<=6;k++){
   const v=M.vista(id,k);
   assert.ok(v.x>=0&&v.y>=0&&v.x+v.w<=S.ANCHO+1e-6&&v.y+v.h<=S.ALTO+1e-6,id+' '+k);
   if(antes)assert.ok(v.w>=antes.w,'el zoom solo se aleja');
   antes=v;
  }
  assert.deepEqual(M.vista(id,6),{x:0,y:0,w:120,h:80,zoom:1});
 }
});

test('el objetivo del día es el mismo para todos y no se repite en una vuelta',()=>{
 const fd=d=>new Date(d*864e5).toISOString().slice(0,10);
 for(const m of M.MODOS.filter(x=>!x.reto)){
  assert.equal(M.objetivoDelDia(m.id,'2026-10-01'),M.objetivoDelDia(m.id,'2026-10-01'));
  /* Antes de la renovación: el catálogo de entonces (sin las fichas con
     `desde`), en vueltas contadas desde 1970. */
  const viejos=m.objetivos.filter(x=>!x.desde),N=viejos.length,inicio=M.numeroDia('2026-01-01'),vistos=[];
  const desde=Math.ceil(inicio/N)*N;
  for(let d=desde;d<desde+N;d++)vistos.push(M.objetivoDelDia(m.id,fd(d)));
  assert.equal(new Set(vistos).size,N,m.id);
  for(let d=inicio;d<M.numeroDia(M.RENOVACION)+3*m.objetivos.length;d++)
   assert.notEqual(M.objetivoDelDia(m.id,fd(d)),M.objetivoDelDia(m.id,fd(d+1)),m.id+' '+fd(d));
  /* Desde la renovación: vueltas por el catálogo entero, contadas desde
     ese día, y la primera no repite lo del último mes de antes. */
  const r0=M.numeroDia(M.RENOVACION),N2=m.objetivos.length;
  for(let v=0;v<3;v++){
   const l=[];for(let d=r0+v*N2;d<r0+(v+1)*N2;d++)l.push(M.objetivoDelDia(m.id,fd(d)));
   assert.equal(new Set(l).size,N2,m.id+' vuelta '+v);
  }
  const mes=new Set();for(let d=1;d<=30;d++)mes.add(M.objetivoDelDia(m.id,fd(r0-d)));
  for(let d=0;d<N2-mes.size;d++)assert.ok(!mes.has(M.objetivoDelDia(m.id,fd(r0+d))),m.id+' repite el último mes '+fd(r0+d));
 }
 // El Símbolo solo sale de los que tienen dibujo.
 assert.ok(M.MODO.simb.objetivos.every(c=>S.SIMBOLOS[c.id]));
 // Y la renovación agrandó los catálogos.
 assert.ok(D.COMPONENTES.length>=80&&D.FORMULAS.length>=80&&M.MODO.simb.objetivos.length>=50);
});

test('la fecha es la de Santiago y falta lo justo para medianoche',()=>{
 assert.equal(M.diaChile(new Date('2026-10-01T02:30:00Z')),'2026-09-30');
 assert.equal(M.diaChile(new Date('2026-10-01T05:00:00Z')),'2026-10-01');
 // 23:00 en Chile (UTC−3 en octubre) = 02:00 UTC: queda una hora.
 assert.equal(M.faltaParaManana(new Date('2026-10-02T02:00:00Z')),3600000);
 assert.equal(M.diaAnterior('2026-03-01'),'2026-02-28');
});

test('comparar: verde, amarillo, rojo y flechas',()=>{
 const c=M.compara('comp','resistencia','potenciometro');
 assert.deepEqual(c.map(x=>x.e),['si','casi','no','si','no','si']);
 assert.equal(c[2].flecha,'↑','el potenciómetro tiene más terminales');
 const t=M.compara('cien','tesla','nyquist');
 assert.equal(t[0].e,'casi','comparten EE. UU.');
 assert.equal(t[1].flecha,'↑');assert.equal(t[2].flecha,'↑');
 assert.ok(M.compara('cien','ohm','ohm').every(x=>x.e==='si'));
 const e=M.compara('comp','igbt','resistencia')[5];
 assert.equal(e.e,'no');assert.equal(e.flecha,'↓','la época del correcto es anterior');
});

test('fórmulas: se destapa una variable por fallo, siempre en el mismo orden',()=>{
 assert.deepEqual(M.variables(M.item('form','joule').f),['P','I','R']);
 assert.deepEqual(M.variables(M.item('form','coulomb').f),['F','k','q_1','q_2','r']);
 for(const f of D.FORMULAS){
  const n=M.variables(f.f).length;
  assert.equal(M.destapadas(f.id,0).size,0);
  for(let k=1;k<=n;k++){
   const a=M.destapadas(f.id,k-1),b=M.destapadas(f.id,k);
   assert.equal(b.size,k);for(const x of a)assert.ok(b.has(x));
  }
  assert.equal(M.destapadas(f.id,99).size,n);
 }
});

test('puntos, pistas y buscador',()=>{
 assert.equal(M.puntosDe(1),100);assert.equal(M.puntosDe(4),70);assert.equal(M.puntosDe(10),10);assert.equal(M.puntosDe(40),10);
 const p=M.pistas('form','ohm',3);assert.ok(p[0].abierta&&!p[1].abierta);assert.match(p[0].t,/Circuitos/);
 assert.ok(M.pistas('comp','resistencia',8).every(x=>x.abierta));
 assert.deepEqual(M.sugerencias('comp','transf',[]).map(x=>x.id),['transformador']);
 for(const q of ['ORSTED','ørsted','oersted'])assert.deepEqual(M.sugerencias('cien',q,[]).map(x=>x.id),['oersted'],q);
 assert.equal(M.sugerencias('comp','condensador',[])[0].id,'capacitor','por su alias');
 assert.equal(M.sugerencias('comp','condensador',[])[0].por,'Condensador');
 assert.equal(M.sugerencias('comp','termocupla',[])[0].id,'termopar');
 assert.equal(M.sugerencias('comp','capa',[])[0].por,undefined,'por su nombre no dice alias');
 assert.equal(M.sugerencias('cien','ampere',[])[0].id,'ampere','sin tildes');
 assert.ok(!M.sugerencias('comp','diodo',['diodo']).some(x=>x.id==='diodo'),'lo ya probado no sale');
 assert.equal(M.sugerencias('comp','',[]).length,0);
});

test('racha, puntos y tiempo salen de lo terminado',()=>{
 let e=M.vacio();
 const todo=(e,f,n=1)=>{for(const m of M.CLASICOS)e=M.registra(e,f,m,n,1000);return e;};
 e=todo(e,'2026-09-28');e=todo(e,'2026-09-29',3);
 assert.equal(M.racha(e,'2026-09-29'),2);
 assert.equal(M.racha(e,'2026-09-30'),2,'hoy sin terminar no corta la racha de ayer');
 assert.equal(M.racha(e,'2026-10-01'),0,'un día sin jugar sí');
 e=M.registra(e,'2026-09-30','comp',2,500);
 assert.ok(!M.diaCompleto(e,'2026-09-30'));
 assert.equal(M.racha(e,'2026-09-30'),2);
 e=todo(e,'2026-10-02');
 assert.equal(M.racha(e,'2026-10-02'),1);assert.equal(M.mejorRacha(e),2);
 const t=M.total(e);
 assert.equal(t.puntos,300+3*80+90+300);
 assert.equal(t.ms,9*1000+500);
 assert.equal(M.tiempoDia(e,'2026-09-29'),3000);
 assert.match(M.resumen(e,'2026-10-02'),/Electrodle #2 · 2026-10-02[\s\S]*300 pts · 🔥 1/);
 assert.doesNotMatch(M.resumen(e,'2026-10-02'),/Científico/);
});

test('limpia descarta lo inválido y mezcla junta dos dispositivos',()=>{
 const sucio={hist:{'2026-02-30':{comp:[100,1,5]},'2026-10-01':{comp:[9999,2,5],nada:[1,1,1],cien:['x',0,1]}},
  prog:{fecha:'2026-10-01',m:{comp:{i:['resistencia','resistencia','inventado'],ms:-5}}}};
 const l=M.limpia(sucio);
 assert.deepEqual(l.hist,{'2026-10-01':{comp:[90,2,5,1]}},'los puntos se recalculan de los intentos');
 assert.deepEqual(l.prog.m.comp,{i:['resistencia'],ms:0});
 assert.deepEqual(M.limpia(null),M.vacio());assert.deepEqual(M.limpia('basura'),M.vacio());
 const a={hist:{'2026-09-30':{comp:[100,1,10]}},prog:{fecha:'2026-10-01',m:{comp:{i:['led'],ms:5}}}};
 const b={hist:{'2026-09-30':{cien:[80,3,10]},'2026-09-29':{form:[100,1,1]}},prog:{fecha:'2026-10-01',m:{comp:{i:['led','bjt'],ms:9}}}};
 const m=M.mezcla(a,b);
 assert.deepEqual(Object.keys(m.hist).sort(),['2026-09-29','2026-09-30']);
 assert.deepEqual(Object.keys(m.hist['2026-09-30']).sort(),['cien','comp']);
 assert.deepEqual(m.prog.m.comp.i,['led','bjt'],'gana el que lleva más intentos');
 assert.deepEqual(M.mezcla(m,m),m);
 assert.equal(M.mezcla({prog:{fecha:'2026-10-02',m:{}}},a).prog.fecha,'2026-10-02','gana el día más nuevo');
});

test('las categorías del club, la regla y Discord',()=>{
 assert.ok(C.categoriaClub('electro','club-electro-puntos'));
 assert.ok(C.categoriaClub('electro','club-electro-racha'));
 assert.ok(!C.categoriaClub('electro','club-electro-comp'));
 const r=(categoria,puntos)=>C.resultadoClub('electro',{categoria,puntos,tiempo:5000,partida:'abc-1'});
 assert.ok(r('club-electro-puntos',350));assert.ok(r('club-electro-racha',12));
 assert.equal(r('club-electro-racha',5000),null);assert.equal(r('club-electro-puntos',2000000),null);
 const reglas=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8'));
 const v=reglas.rules.soloRanks.$categoria.$uid;
 const re=new RegExp(v['.validate'].match(/matches\(\/(.+?)\/\)/)[1]);
 for(const c of ['club-electro-racha','club-electro-puntos'])assert.ok(re.test(c),c);
 assert.ok(!re.test('club-electro-otra'));
 assert.match(v.puntos['.validate'],/club-electro-puntos' \? 1000000/);
 const dctx={};vm.createContext(dctx);
 vm.runInContext(sin('src/juegos/discord.js')+'\n;globalThis.__D={marcaSolo,categoriaLegible,mensajePodio};',dctx);
 const {marcaSolo,categoriaLegible,mensajePodio}=dctx.__D;
 assert.equal(categoriaLegible('club-electro-puntos').club.nombre,'Electrodle');
 assert.equal(categoriaLegible('club-electro-racha').modalidad,'racha diaria');
 assert.equal(marcaSolo('club-electro-racha',{puntos:3,tiempo:1}),'🔥 3 días seguidos');
 assert.match(marcaSolo('club-electro-puntos',{puntos:1200,tiempo:1}),/^⚡ 1.200 pts$/);
 const msg=mensajePodio({categoria:'club-electro-puntos',uid:'a',nombre:'Ana',puesto:1,filas:[{uid:'a',nombre:'Ana',puntos:400,tiempo:9000}],enlace:'https://x/juegos.html#solo/electro'});
 assert.ok(msg&&msg.content.includes('Electrodle · puntos totales'));
});

test('bandas: código, valor y marcas como en Wordle',()=>{
 assert.equal(X.valor('472a'),4700);assert.equal(X.textoBandas('472a'),'4,7 kΩ ±5 %');
 assert.equal(X.textoBandas('1051'),'1 MΩ ±1 %');assert.equal(X.textoBandas('1002'),'10 Ω ±2 %');
 assert.ok(X.codigoValido('472a'));
 for(const c of ['072a','4727','47a2','472','472aa',''])assert.ok(!X.codigoValido(c),c);
 // El objetivo es siempre E12 y cabe en las bandas permitidas.
 for(let s=1;s<300;s++){const t=X.bandasDe(s*7919);assert.ok(X.codigoValido(t),t);const d=X.deCodigo(t);assert.ok(X.E12.includes(10*d[0]+d[1]),t);}
 assert.deepEqual(X.comparaBandas('472a','472a'),{e:['si','si','si','si'],flecha:'='});
 // Rojo tres veces en el intento y dos en el objetivo (una ya verde): un solo
 // amarillo para el rojo; el café final sí está, en la primera banda.
 assert.deepEqual(X.comparaBandas('2221','1022').e,['casi','no','si','casi']);
 assert.deepEqual(X.comparaBandas('2223','1022').e,['casi','no','si','no']);
 assert.equal(X.comparaBandas('1021','472a').flecha,'↑');assert.equal(X.comparaBandas('1051','472a').flecha,'↓');
});

test('circuito: respuestas coherentes y lectura de números',()=>{
 for(let s=1;s<400;s++){
  const c=X.circuitoDe(s*104729);
  assert.ok(Number.isFinite(c.resp)&&c.resp>0,c.topo);
  assert.ok(c.pasos.length>=1&&c.pasos.every(p=>!/NaN|undefined/.test(p)));
  const req=X.TOPOLOGIAS[c.topo].req(c.R);
  if(c.pide==='I')assert.ok(Math.abs(c.resp-c.V/req*1000)<1e-9);
  if(c.pide==='V')assert.ok(c.resp<c.V,'un voltaje interno no supera la fuente');
  if(c.pide==='Req')assert.ok(Math.abs(c.resp*(c.unidad==='kΩ'?1000:1)-req)<1e-6);
 }
 // R1 + R2∥R3 con 1k, 2k2 y 2k2: 2,1 kΩ.
 assert.equal(X.TOPOLOGIAS.serieparalelo.req([1000,2200,2200]),2100);
 assert.equal(X.leeNumero('3,9'),3.9);assert.equal(X.leeNumero(' 12.50 '),12.5);
 for(const t of ['','abc','1e3','-2','3,9,1','1/2'])assert.ok(Number.isNaN(X.leeNumero(t)),t);
 assert.equal(X.evaluaCircuito('101',100).e,'si');assert.equal(X.evaluaCircuito('108',100).e,'casi');
 const v=X.evaluaCircuito('50',100);assert.equal(v.e,'no');assert.equal(v.flecha,'↑');
});

test('conexiones: banco sin fichas repetidas, un grupo por nivel y solución única',()=>{
 const todas=X.GRUPOS.flatMap(g=>g.f);
 assert.equal(new Set(todas.map(M.normaliza)).size,todas.length,'ninguna ficha en dos grupos');
 for(const n of [1,2,3,4])assert.ok(X.GRUPOS.filter(g=>g.nivel===n).length>=3,'nivel '+n);
 for(const g of X.GRUPOS){assert.ok(g.f.length>=5,g.id);for(const c of g.choca||[])assert.ok(X.GRUPOS.some(h=>h.id===c),c);}
 for(let s=1;s<300;s++){
  const c=X.conexionesDe(s*31337);
  assert.deepEqual(c.grupos.map(g=>g.nivel),[1,2,3,4]);
  assert.equal(new Set(c.fichas).size,16);
  for(const g of c.grupos)assert.ok(!(X.GRUPOS.find(h=>h.id===g.id).choca||[]).some(k=>c.grupos.some(h=>h.id===k)),'grupos que chocan');
 }
 const c=X.conexionesDe(42),ix=n=>c.fichas.indexOf(n),k=g=>X.claveIntento(g.f.map(ix));
 assert.ok(X.intentoValido(k(c.grupos[0])));assert.ok(!X.intentoValido('3-1-2-0'));assert.ok(!X.intentoValido('1-1-2-3'));
 const mal=X.claveIntento([...c.grupos[1].f.slice(0,3),c.grupos[2].f[0]].map(ix));
 assert.equal(X.evaluaConexiones(c,mal).mejor,3);
 let e=X.estadoConexiones(c,[k(c.grupos[0]),mal]);assert.deepEqual(e.hallados,[0]);assert.equal(e.errores,1);assert.ok(!e.gano&&!e.perdio);
 e=X.estadoConexiones(c,c.grupos.map(k));assert.ok(e.gano);
});

test('renovación: Conexiones del banco nuevo, con trampas pero solución única',()=>{
 const G=X.GRUPOS2,norm=M.normaliza;
 assert.equal(new Set(G.map(g=>g.id)).size,G.length);
 for(const n of [1,2,3,4])assert.ok(G.filter(g=>g.nivel===n).length>=12,'nivel '+n);
 for(const g of G){
  assert.ok(g.f.length>=4,g.id);assert.equal(new Set(g.f.map(norm)).size,g.f.length,g.id);
  for(const c of g.choca||[])assert.ok(G.some(h=>h.id===c),c);
 }
 const revisa=(c,que)=>{
  assert.deepEqual(c.grupos.map(g=>g.nivel),[1,2,3,4],que);
  assert.equal(new Set(c.fichas.map(norm)).size,16,que);
  const llenos=c.grupos.map(g=>G.find(h=>h.id===g.id));
  /* Cada ficha del tablero está en uno solo de los cuatro grupos (en su lista entera). */
  for(const f of c.fichas)assert.equal(llenos.filter(g=>g.f.some(x=>norm(x)===norm(f))).length,1,que+' '+f);
  for(const a of llenos)for(const b of llenos)assert.ok(!(a.choca||[]).includes(b.id),que+' chocan '+a.id+' '+b.id);
 };
 let antes=null;const vistos=new Set();
 for(let k=0;k<1500;k++){
  const c=X.conexionesDelDia(k);revisa(c,'día '+k);
  if(antes)for(const g of c.grupos)assert.ok(!antes.includes(g.id),'el mismo grupo dos días seguidos: '+g.id+' día '+k);
  antes=c.grupos.map(g=>g.id);
  if(k<60)c.grupos.forEach(g=>vistos.add(g.id));
 }
 assert.ok(vistos.size>=50,'en dos meses salen casi todos los grupos: '+vistos.size);
 for(let s=1;s<300;s++)revisa(X.conexionesAlAzar(s*7919),'práctica '+s);
 /* Hay trampas: alguna ficha del banco está en dos grupos. */
 const todas=G.flatMap(g=>g.f.map(norm));assert.ok(todas.length>new Set(todas).size);
});

test('renovación: Circuito con dos topologías más y la potencia',()=>{
 const vistos=new Set();
 for(let s=1;s<800;s++){
  const c=X.circuitoDe2(s*104729),req=X.TOPOLOGIAS2[c.topo].req(c.R);vistos.add(c.topo+c.pide);
  assert.ok(Number.isFinite(c.resp)&&c.resp>0,c.topo);
  assert.ok(c.pasos.every(p=>!/NaN|undefined/.test(p)));
  if(c.pide==='P')assert.ok(Math.abs(c.resp*(c.unidad==='W'?1000:1)-c.V*c.V/req*1000)<1e-6);
  if(c.pide==='V')assert.ok(c.resp<c.V);
  if(c.pide==='I')assert.ok(Math.abs(c.resp-c.V/req*1000)<1e-9);
 }
 for(const t of ['doble','ramas'])for(const p of ['I','Req','V','P'])assert.ok(vistos.has(t+p),t+p);
 assert.equal(X.TOPOLOGIAS2.ramas.req([1000,1000,1000,1000]),1000);
 assert.equal(X.TOPOLOGIAS2.doble.req([100,1000,1000,100]),700);
});

test('renovación: el motor usa lo nuevo desde esa fecha y lo viejo antes',()=>{
 const r=M.RENOVACION,antes=M.diaAnterior(r);
 assert.equal(M.objetivoDelDia('conx',r),'d0');assert.match(M.objetivoDelDia('circ',r),/^t\d+$/);
 assert.match(M.objetivoDelDia('conx',antes),/^s\d+$/);assert.match(M.objetivoDelDia('circ',antes),/^s\d+$/);
 const c=M.reto('conx','d0');assert.deepEqual(c,X.conexionesDelDia(0));
 const ix=n=>c.fichas.indexOf(n),k=g=>X.claveIntento(g.f.map(ix));
 const st=M.estado('conx','d0',c.grupos.map(k));assert.ok(st.fin&&st.gano&&st.fallos===0);
 assert.ok(X.GRUPOS2.some(g=>g.id===M.reto('conx',M.objetivoAlAzar('conx',M.mulberry32(3))).grupos[0].id));
 /* Un desafío de la versión vieja (en caché) en un día nuevo no acierta: limpia lo bota. */
 const vieja=X.conexionesDe(+M.objetivoDelDia('conx',antes).slice(1)>>>0);
 const iv=vieja.grupos.map(g=>X.claveIntento(g.f.map(n=>vieja.fichas.indexOf(n))));
 const e={hist:{[r]:{conx:[100,4,9000,1,iv],comp:[90,2,100,1]},[antes]:{conx:[100,4,9000,1,iv]}}};
 const l=M.limpia(e);
 assert.ok(!l.hist[r].conx&&l.hist[r].comp,'el reto viejo en un día nuevo se bota');
 assert.ok(l.hist[antes].conx,'antes de la renovación no se toca');
 const bien=M.limpia({hist:{[r]:{conx:[100,4,9000,1,c.grupos.map(k)]}}});
 assert.ok(bien.hist[r].conx,'el reto nuevo bien jugado queda');
});

test('los desafíos en el motor: estado, puntos y lo guardado',()=>{
 assert.deepEqual(M.CLASICOS,['comp','form','simb'],'Científico es solo de práctica');
 assert.deepEqual(M.DIARIOS,['comp','form','simb','band','circ','conx']);
 assert.equal(M.numeroElectrodle('2026-10-01'),1);assert.equal(M.numeroElectrodle('2026-10-02'),2);
 const f='2026-10-01',ob=M.objetivoDelDia('band',f);
 assert.equal(ob,M.objetivoDelDia('band',f));assert.notEqual(ob,M.objetivoDelDia('band','2026-10-02'));
 const t=M.reto('band',ob);
 assert.deepEqual(M.estado('band',ob,[t]),{fin:true,gano:true,fallos:0});
 const malos=['1001','1011','1021','1031','1041','1051'].filter(x=>x!==t).slice(0,6);
 assert.equal(M.estado('band',ob,malos).fin,malos.length>=6);
 assert.equal(M.puntos('band',1,true),100);assert.equal(M.puntos('band',6,true),50);assert.equal(M.puntos('band',6,false),0);
 assert.equal(M.puntos('conx',4,true),100);assert.equal(M.puntos('conx',7,true),40);assert.equal(M.puntos('comp',12,true),10);
 assert.ok(M.valida('circ','3.9')&&!M.valida('circ','tres'));assert.ok(M.valida('band','472a')&&!M.valida('band','resistencia'));
 // Un desafío perdido se guarda sin puntos y no toca la racha.
 let e=M.registra(M.vacio(),f,'circ',6,1000,false);
 assert.deepEqual(e.hist[f].circ,[0,6,1000,0]);assert.equal(M.total(e).puntos,0);
 e=M.registra(e,f,'band',2,500,true);assert.equal(M.total(e).puntos,90);
 for(const m of M.CLASICOS)e=M.registra(e,f,m,1,1);
 assert.equal(M.racha(e,f),1,'la racha solo pide los tres clásicos del diario');
 // limpia recalcula los puntos con el campo «ganó» y respeta lo viejo de tres campos.
 assert.deepEqual(M.limpia({hist:{[f]:{band:[999,3,10,1],comp:[1,2,3]}}}).hist[f],{band:[80,3,10,1],comp:[90,2,3,1]});
 assert.deepEqual(M.limpia({prog:{fecha:f,m:{circ:{i:['3.9','x'],ms:1}}}}).prog.m.circ.i,['3.9']);
 assert.match(M.resumen(e,f),/🔋 Circuito: ❌/);
});
