/* Monedas: el cálculo (src/juegos/monedas.js) y su tabla de niveles. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const sin=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const ctx={};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/motor.js')+'\n'+sin('src/juegos/logros.js')+'\n'+sin('src/juegos/tienda.js')+'\n'+sin('src/juegos/cortes.js')+'\n'+sin('src/juegos/referidos.js')+'\n'+sin('src/juegos/pase-pk.js')+'\n'+sin('src/juegos/monedas.js')+
 ';globalThis.__M={PRECIO_PASE,periodoPase,inicioPase,JUEGOS,LOGROS,NIVEL,PESO,VALOR_NIVEL,TARIFA,RECORD,monedasDe,topMonedas,registraDia,rachaHoy,pagoDia,diaChile,valorLogro,nivelDe,monedasBbtan,monedasFanal,monedasSortem,registraJugadaClub,registraMarea,pagoMareas,PAGO_MAREA,PAGO_CLUB,TOPE_CLUB_DIA,TOPE_BBTAN_DIA,topeClub,JUEGOS_CLUB,PODIO,podioValido,ultimosPodios}',ctx);
const M=ctx.__M;

test('cada logro tiene su nivel, y cada juego de sala su peso',()=>{
 for(const [j,l] of Object.entries(M.LOGROS)){
  assert.ok(M.NIVEL[j],'falta NIVEL de '+j);
  assert.equal(M.NIVEL[j].length,l.length,j);
  assert.match(M.NIVEL[j],/^[1-4]+$/,j);
 }
 for(const j of Object.keys(M.JUEGOS))assert.ok(M.PESO[j]>=1,'falta PESO de '+j);
 assert.deepEqual([...M.VALOR_NIVEL],[0,15,40,100,250]);
 assert.equal(M.valorLogro('bbtan','r500'),250);
 assert.equal(M.valorLogro('orbita','primera'),15);
 assert.equal(M.nivelDe('orbita','no-existe'),0);
});

test('la recompensa diaria: 250 y 250 más por día seguido, hasta 1000',()=>{
 assert.deepEqual([0,1,2,3,4,5,40].map(M.pagoDia),[250,250,500,750,1000,1000,1000]);
 let r=M.registraDia(null,100);assert.deepEqual({...r},{dia:100,racha:1,mejor:1,dias:1,bono:250});
 assert.equal(M.registraDia(r,100),null,'el mismo día no cuenta dos veces');
 assert.equal(M.registraDia(r,99),null);
 for(let d=101;d<=110;d++)r=M.registraDia(r,d);
 assert.equal(r.racha,11);assert.equal(r.dias,11);
 assert.equal(r.bono,250+500+750+1000*8);
 r=M.registraDia(r,113);assert.equal(r.racha,1);assert.equal(r.mejor,11);assert.equal(r.dias,12);
 assert.equal(M.rachaHoy(r,113),1);assert.equal(M.rachaHoy(r,114),1);assert.equal(M.rachaHoy(r,115),0);
});

test('el día es el de Chile',()=>{
 const d=M.diaChile(Date.parse('2026-10-01T02:30:00Z'));
 assert.equal(d,Math.round(Date.UTC(2026,8,30)/864e5),'a las 23:30 de Santiago aún es 30 de septiembre');
 assert.equal(M.diaChile(Date.parse('2026-10-01T12:00:00Z')),d+1);
});

const datos={
 ranks:{uno:{a:{nombre:'Ana',jugadas:10,ganadas:3,empates:1,mejorRacha:2},b:{nombre:'Beto',jugadas:1,ganadas:0}},
        catan:{a:{nombre:'Ana',jugadas:2,ganadas:1}}},
 solo:{'club-minas-easy':{a:{nombre:'Ana',puntos:1,tiempo:9000}},'club-bbtan-rondas':{c:{nombre:'Caro',puntos:120,tiempo:5}},
       'club-sopa-racha':{c:{nombre:'Caro',puntos:4,tiempo:60000}}},
 logros:{uno:{a:{pilla:1}}},
 diario:{a:{dia:5,racha:2,mejor:2,dias:2,bono:25},d:{dia:5,racha:1,mejor:1,dias:1,bono:10}}
};

test('el saldo suma partidas, victorias, récords, logros y días',()=>{
 const a=M.monedasDe('a',datos);
 const T=M.TARIFA,P=M.PESO;
 assert.equal(a.partes.partidas,Math.round(T.partida*P.uno*10+T.partida*P.catan*2));
 assert.equal(a.partes.victorias,Math.round(P.uno*(T.victoria*3+T.empate*1)+P.catan*T.victoria));
 // minas easy: récord 60; logros easy (1) y easy10 (2) en minas
 assert.equal(a.partes.records,60);
 // logros: uno primera (15) + pilla (15) · catan primera (15) · minas easy (15) + easy10 (40)
 assert.equal(a.partes.logros,15+15+15+15+40);
 assert.equal(a.partes.dias,25);
 assert.equal(a.total,Object.values(a.partes).reduce((x,y)=>x+y,0));
 const c=M.monedasDe('c',datos);
 assert.equal(c.partes.records,50+M.monedasBbtan(120)+30+40,'BBTAN 50 + ⌊n/4⌋ por ronda, sopa 30 + 10 por día de racha');
 assert.equal(M.monedasDe('nadie',datos).total,0);
});

test('el top va de más a menos según lo que cada uno tiene ahora',()=>{
 const t=M.topMonedas(datos);
 assert.deepEqual([...t.map(x=>x.uid)],['a','c','b','d'].sort((x,y)=>M.monedasDe(y,datos).saldo-M.monedasDe(x,datos).saldo||x.localeCompare(y)));
 assert.equal(t.find(x=>x.uid==='a').nombre,'Ana');
 assert.ok(t.every(x=>x.saldo>0));
 // gastar baja en el top: el top es el saldo, lo mismo que la cabecera
 const gasto=Object.assign({},datos,{cartas:{s:{a:{'-Nkgasto0001':{at:1,p:80}}}}});
 assert.equal(M.topMonedas(gasto).find(x=>x.uid==='a').saldo,M.monedasDe('a',datos).saldo-80);
});

test('BBTAN paga ⌊n/4⌋ por cada ronda hasta el récord; sortEm, por rapidez',()=>{
 assert.deepEqual([1,2,3,4,5,8].map(M.monedasBbtan),[0,0,0,1,2,6],'llegar a la 5 da 2');
 let suma=0;for(let n=1;n<=137;n++)suma+=Math.floor(n/4);
 assert.equal(M.monedasBbtan(137),suma);
 let tope=0;for(let n=1;n<=600;n++)tope+=Math.floor(Math.min(n,450)/4);
 assert.equal(M.monedasBbtan(600),tope,'satura en 450: 112 por ronda hasta la 600');
 assert.equal(M.monedasBbtan(451)-M.monedasBbtan(450),112);
 assert.equal(M.monedasBbtan(5000),M.monedasBbtan(600),'pasada la 600 no paga más');
 assert.equal(M.monedasSortem(10,30000),10);assert.equal(M.monedasSortem(10,10000),50);assert.equal(M.monedasSortem(20,90000),20);
});

test('partidas del club: cada juego paga lo suyo, con tope al día, como la regla',()=>{
 for(const j of M.JUEGOS_CLUB)assert.ok(M.PAGO_CLUB[j]>0,'falta PAGO_CLUB de '+j);
 assert.equal(M.PAGO_CLUB.bbtan,8,'BBTAN queda como estaba');assert.equal(M.topeClub('bbtan'),10);
 let r=M.registraJugadaClub(null,100,'bbtan');assert.deepEqual({...r},{dia:100,hoy:1,total:1});
 for(let i=0;i<9;i++)r=M.registraJugadaClub(r,100,'bbtan');
 assert.equal(r.hoy,10);assert.equal(M.registraJugadaClub(r,100,'bbtan'),null,'la undécima de BBTAN no paga');
 assert.equal(M.registraJugadaClub(r,100,'minas').hoy,11,'en otro juego sí');
 let m=r;for(let i=0;i<5;i++)m=M.registraJugadaClub(m,100,'minas');
 assert.equal(m.hoy,M.TOPE_CLUB_DIA);assert.equal(M.registraJugadaClub(m,100,'minas'),null);
 r=M.registraJugadaClub(r,101,'bbtan');assert.deepEqual({...r},{dia:101,hoy:1,total:11});
 const d=Object.assign({},datos,{clubJugadas:{a:{bbtan:{dia:101,hoy:1,total:11},minas:{total:3},uno:{total:99}}}});
 assert.equal(M.monedasDe('a',d).partes.club,11*M.PAGO_CLUB.bbtan+3*M.PAGO_CLUB.minas,'solo los juegos del club');
 const R=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8')).rules;
 assert.ok(R.clubJugadas.$uid.$juego['.validate'].includes("'hoy').val() <= ($juego === 'bbtan' ? "+M.TOPE_BBTAN_DIA+" : "+M.TOPE_CLUB_DIA+")"));
 assert.ok(R.diario.$uid['.validate'].includes("250 * (newData.child('racha').val() > 4 ? 4 : newData.child('racha').val())"),'la regla del diario paga lo mismo que pagoDia');
});

test('la misión del Balneario: 10.000 la primera vez y 1.000 después, una vez al día',()=>{
 let r=M.registraMarea(null,100,'partidaA');assert.deepEqual({...r},{n:1,dia:100,p:'partidaA'});
 assert.equal(M.registraMarea(r,100,'partidaB'),null,'hoy ya cobró');assert.equal(M.registraMarea(r,101,'partidaA'),null,'la misma partida no paga dos veces');
 r=M.registraMarea(r,101,'partidaB');assert.equal(r.n,2);assert.deepEqual([undefined,0,-1,1.5,1,2,5].map(M.pagoMareas),[0,0,0,0,10000,11000,14000]);
 const antes=M.monedasDe('a',datos),d=M.monedasDe('a',Object.assign({},datos,{mareas:{a:Object.assign({at:1},r)}}));
 assert.equal(d.partes.misiones,11000);assert.equal(d.saldo-antes.saldo,11000);assert.equal(d.porJuego.yemas2.misiones,11000);
 assert.equal(M.topMonedas({mareas:{z:{n:1,dia:1,p:'x',at:1}}})[0].saldo,10000,'cuenta aunque no tenga nada más');
 const v=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8')).rules.mareas.$uid['.validate'];
 for(const x of ["'yemas2'","'balneario'","'marea'","'eq:granja'","child('n').val() + 1"])assert.ok(v.includes(x),x);
});

test('podios: 500, 250 y 100 por quitarle el puesto a otra persona',()=>{
 assert.deepEqual([...M.PODIO],[0,500,250,100]);
 const solo={'club-bbtan-rondas':{a:{puntos:9},b:{puntos:5}}};
 const d=Object.assign({},datos,{solo:Object.assign({},datos.solo,solo),podios:{a:{
   p1:{c:'club-bbtan-rondas',p:1,q:'b',at:1},p2:{c:'club-bbtan-rondas',p:2,q:'b',at:2},
   mal1:{c:'club-bbtan-rondas',p:1,q:'a',at:3},mal2:{c:'club-bbtan-rondas',p:1,q:'zz',at:4},mal3:{c:'club-bbtan-rondas',p:4,q:'b',at:5}}}});
 assert.equal(M.monedasDe('a',d).partes.podios,750,'a uno mismo, a quien no está en la tabla o un puesto 4 no pagan');
 const R=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8')).rules;
 assert.match(R.podios.$uid.$p['.validate'],/soloRanks/);
});

test('la regla de diario es la que calcula registraDia',()=>{
 const R=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8')).rules;
 const v=R.diario.$uid['.validate'];
 assert.match(v,/=== now/);assert.match(v,/\+ 250 \* \(/);assert.match(v,/> 4 \? 4/);assert.match(v,/'bono'\)\.val\(\) === 250\)/);
 assert.equal(R.diario['.read'],'auth != null');
 assert.equal(R.diario.$uid['.write'],'auth != null && auth.uid === $uid');
});
test('Sudoku Arcade: récord, racha, arcade y partidas del club',()=>{
 assert.ok(M.JUEGOS_CLUB.includes('sudoku'));assert.ok(M.PAGO_CLUB.sudoku>0);
 const d={solo:{'club-sudoku-racha':{a:{puntos:5,tiempo:1}},'club-sudoku-arcade':{a:{puntos:12345,tiempo:1}},'club-sudoku-medio':{a:{puntos:1,tiempo:400000}}}};
 // tres modalidades con marca (40 cada una), 10 por día de racha y 1 por cada 1000 puntos del arcade
 assert.equal(M.monedasDe('a',d).partes.records,3*M.RECORD.sudoku+50+12);
 assert.equal(M.nivelDe('sudoku','a25000'),4);
});
test('FANAL: récord, jornadas, puntos y partidas del club',()=>{
 assert.ok(M.JUEGOS_CLUB.includes('fanal'));assert.ok(M.PAGO_CLUB.fanal>0);
 const d={solo:{'club-fanal-travesia':{a:{puntos:45000,tiempo:1}},'club-fanal-jornadas':{a:{puntos:13,tiempo:1}}}};
  // dos modalidades con marca (40 cada una), las jornadas como BBTAN (13 son 520) y 1 por cada 1000 puntos
 assert.equal(M.monedasDe('a',d).partes.records,2*M.RECORD.fanal+520+45);
 assert.equal(M.monedasFanal(25),1750);assert.equal(M.monedasFanal(100),19120);assert.equal(M.monedasFanal(500),M.monedasFanal(160));
 for(let j=1;j<=60;j++)assert.ok(M.monedasFanal(j)>=10*j&&M.monedasFanal(j)>M.monedasFanal(j-1),'nunca menos que antes: '+j);
 assert.equal(M.nivelDe('fanal','alba'),3);assert.equal(M.nivelDe('fanal','s250k'),4);
});
test('Atasco: récord, 4 monedas por estrella y partidas del club',()=>{
 assert.ok(M.JUEGOS_CLUB.includes('atasco'));assert.ok(M.PAGO_CLUB.atasco>0);
 const d={solo:{'club-atasco-estrellas':{a:{puntos:150,tiempo:600000}}}};
 // una modalidad con marca (40) y 4 por estrella
 assert.equal(M.monedasDe('a',d).partes.records,M.RECORD.atasco+600);
 assert.equal(M.nivelDe('atasco','e1'),1);assert.equal(M.nivelDe('atasco','e720'),4);
});
test('Metro Rush: récord, mejor carrera, distancia y partidas del club',()=>{
 assert.ok(M.JUEGOS_CLUB.includes('metrorush'));assert.equal(M.PAGO_CLUB.metrorush,20);assert.equal(M.RECORD.metrorush,40);
 const d={solo:{'club-metrorush-carrera':{a:{puntos:1000000,tiempo:1}},'club-metrorush-distancia':{a:{puntos:10000,tiempo:1}}}};
 // dos modalidades con marca (40 cada una), 1 por cada 25 000 puntos (un millón = 40) y 1 por cada 500 m (10 km = 20)
 assert.equal(M.monedasDe('a',d).partes.records,2*M.RECORD.metrorush+40+20);
 // Los topes: la carrera paga hasta 5 millones (200) y la distancia hasta 50 km (100).
 const t={solo:{'club-metrorush-carrera':{a:{puntos:900000000,tiempo:1}},'club-metrorush-distancia':{a:{puntos:999999,tiempo:1}}}};
 assert.equal(M.monedasDe('a',t).partes.records,2*M.RECORD.metrorush+200+100);
 assert.equal(M.nivelDe('metrorush','c50k'),1);assert.equal(M.nivelDe('metrorush','c10m'),4);
 assert.equal(M.nivelDe('metrorush','d1k'),1);assert.equal(M.nivelDe('metrorush','d42k'),4);
});

test('los últimos tops: podios válidos, del más reciente al más antiguo',()=>{
 const solo={'club-tetris-maraton':{a:{nombre:'A',puntos:900,tiempo:1,partida:'pA1234'},b:{nombre:'B',puntos:500,tiempo:1,partida:'pB1234'}},
  'club-snake-classic-mediano':{a:{nombre:'A',puntos:40,tiempo:1,partida:'otra99'},c:{nombre:'C',puntos:30,tiempo:1,partida:'pC1234'}}};
 const podios={
  a:{pA1234:{c:'club-tetris-maraton',p:1,q:'b',at:300},viejo1:{c:'club-snake-classic-mediano',p:1,q:'c',at:100}},
  b:{pB1234:{c:'club-tetris-maraton',p:2,q:'zz',at:400}},          // la víctima ya no está en la tabla: no vale
  c:{pC1234:{c:'club-snake-classic-mediano',p:2,q:'c',at:500}}};   // contra sí mismo: no vale
 const l=M.ultimosPodios({solo,podios});
 assert.equal(JSON.stringify(l.map(x=>[x.uid,x.partida])),JSON.stringify([['a','pA1234'],['a','viejo1']]));
 assert.equal(l[0].fila.puntos,900,'la fila sigue siendo esa partida: lleva la marca');
 assert.equal(l[1].fila,null,'la marca ya se mejoró: no se sabe la de entonces');
 assert.equal(M.ultimosPodios({solo,podios},1).length,1);
 assert.equal(M.ultimosPodios({}).length,0);
});

test('el detalle: lo gastado por categoría, los movimientos y lo ganado por juego',()=>{
 const T0=1.7e12;
 const d={ranks:{catan:{a:{jugadas:2,ganadas:1}},uno:{a:{jugadas:3}}},solo:{'club-minas-facil':{a:{puntos:1,tiempo:30,partida:'p1'}}},
  logros:{},diario:{a:{dia:1,racha:1,mejor:1,dias:1,bono:250}},clubJugadas:{a:{snake:{total:4}}},
  cartas:{s:{a:{sobreAAAAAAAAAAAA1:{at:T0,p:50},sobreAAAAAAAAAAAA2:{at:T0+1,p:0}}}},tienda:{a:{cometa:{at:T0+2,p:5000}}}};
 const sinTienda=JSON.parse(JSON.stringify(d));delete sinTienda.tienda;
 const m=M.monedasDe('a',d);
 assert.equal(m.gasto.sobre,50);assert.equal(m.cuenta.sobre,1);assert.equal(m.cuenta.sobreGratis,1);
 assert.equal(m.gasto.tienda,undefined,'sin saldo la compra de la tienda no vale ni se anota');
 assert.equal(m.movs.length,1);assert.equal(m.movs[0].c,'sobre');assert.equal(m.movs[0].p,-50);
 const suma=Object.values(m.porJuego).reduce((a,x)=>a+Object.values(x).reduce((b,c)=>b+c,0),0);
 assert.equal(suma,m.partes.partidas+m.partes.victorias+m.partes.records+m.partes.club+m.partes.podios+m.partes.logros,'por juego cuadra con el total de esas fuentes');
 assert.ok(m.porJuego.catan.partidas>0&&m.porJuego.catan.victorias>0);assert.ok(m.porJuego.snake.club>0);assert.ok(m.porJuego.minas.records>0);
 const rico=JSON.parse(JSON.stringify(d));rico.ajustes={a:{x:{n:10000}}};
 const r=M.monedasDe('a',rico);
 assert.equal(r.gasto.tienda,5000);assert.equal(r.cuenta.tienda,1);
 assert.equal(r.gastadas,Object.values(r.gasto).reduce((a,b)=>a+b,0),'lo gastado por categoría suma lo gastado');
 assert.deepEqual(r.movs.map(x=>x.c).join(),'sobre,tienda');
 assert.equal(M.monedasDe('a',sinTienda).movs.length,1);
});

test('el Pase del Reino de Pro Kingdoms se cobra una vez por período, en «pkPase»',()=>{
 const n=3,at=M.inicioPase(n)+86400000;
 const base={ranks:{},solo:{},logros:{},diario:{},clubJugadas:{},ajustes:{a:{x:{n:10000}}}};
 const d=Object.assign({},base,{pkPase:{a:{[n]:{at,p:M.PRECIO_PASE,s:n},[n+1]:{at,p:M.PRECIO_PASE,s:n+1},[n+2]:{at:M.inicioPase(n+2)+5,p:100,s:n+2}}}});
 const m=M.monedasDe('a',d);
 assert.equal(m.gasto.pkPase,M.PRECIO_PASE,'solo vale el del período en que se escribió y a su precio');
 assert.equal(m.cuenta.pkPase,1);
 assert.equal(m.gastadas,Object.values(m.gasto).reduce((a,b)=>a+b,0),'cuadra con lo gastado');
 const pobre=M.monedasDe('a',Object.assign({},d,{ajustes:{}}));
 assert.equal(pobre.gasto.pkPase,undefined,'sin saldo no vale');
 assert.equal(M.periodoPase(M.inicioPase(5)),5);assert.equal(M.periodoPase(M.inicioPase(5)-1),4);
});
test('el juego cuenta los períodos del pase igual que Juegos',()=>{
 const pase=fs.readFileSync(path.join(__dirname,'..','..','juegos','prokingdoms','js','pase.js'),'utf8');
 const w={},c=vm.createContext({window:w});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','..','juegos','prokingdoms','js','util.js'),'utf8'),c);
 vm.runInContext('window.PK.D={};',c);
 vm.runInContext(pase,c);
 const P=w.PK.D.PASE;
 for(const t of [M.inicioPase(0),M.inicioPase(7)-1,Date.now()])assert.equal(w.PK.D.paseDe(t),M.periodoPase(t));
 assert.equal(P.precio,M.PRECIO_PASE);
 const reglas=fs.readFileSync(path.join(__dirname,'..','..','firebase','database.rules.json'),'utf8');
 const r=/"pkPase":[\s\S]*?"\.validate": "([^"]+)"/.exec(reglas)[1];
 assert.ok(r.includes("newData.child('p').val() === "+M.PRECIO_PASE),'la regla cobra el mismo precio');
 assert.ok(r.includes(String(M.inicioPase(0))),'y cuenta desde el mismo lunes');
});
