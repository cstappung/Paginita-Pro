/* «Tu año en Paginita» (src/juegos/tu-anio.js, puro): qué láminas salen,
   con qué números, y la temporada en que el salón lo anuncia. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const sin=f=>fs.readFileSync(f,'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const ctx={Intl};vm.createContext(ctx);
vm.runInContext(sin('src/juegos/tu-anio.js')+'\n;globalThis.__A={resumenAnio,partidasPorJuego,percentil,personalidad,enTemporada,anioDe,DESDE,HASTA,PERSONALIDADES};',ctx);
const A=ctx.__A;
const plano=x=>JSON.parse(JSON.stringify(x));

const INFO={bbtan:{nombre:'BBTAN',genero:'Arcade',color:'#c4f568',icono:'●'},cacho:{nombre:'Cacho',genero:'Dados',color:'#b5462c',icono:'🎲'},
 uno:{nombre:'UNO',genero:'Cartas',color:'#e11',icono:'🟥'},sopa:{nombre:'Sopa de letras',genero:'Palabras',color:'#ffb070',icono:'🔤'}};
const info=j=>INFO[j]||{nombre:j,genero:'',color:'#888',icono:'🎮'};
const datos={
 ranks:{cacho:{a:{jugadas:12,ganadas:10},b:{jugadas:10,ganadas:4}},uno:{a:{jugadas:4,ganadas:1},c:{jugadas:1}}},
 clubJugadas:{a:{bbtan:{total:30},sopa:{total:2}},b:{bbtan:{total:100}},d:{sopa:{total:1}}},
 diario:{a:{dias:40,mejor:9,racha:2,bono:1}}
};
const est={nombre:'Ana',partidas:16,victorias:11,nLogros:5,totalLogros:400,podios:1,primeros:1,
 logros:[{j:'cacho',n:'Calzo',d:'x',i:'🎯',pct:40},{j:'uno',n:'Raro',d:'y',i:'💎',pct:3}],
 tablas:[{tipo:'r',j:'cacho',puesto:1,de:2},{tipo:'s',j:'bbtan',c:'club-bbtan-rondas',puesto:1,de:3,valor:'ronda 120'}]};
const mon={total:5000,premios:200,saldo:3100,partes:{records:3000,club:1500,logros:500},casino:{rondas:4}};
const AHORA=Date.UTC(2026,11,20,15);

test('las partidas por juego juntan las salas y el club',()=>{
 assert.deepEqual(plano(A.partidasPorJuego('a',datos)),{cacho:12,uno:4,bbtan:30,sopa:2});
 assert.deepEqual(plano(A.partidasPorJuego('nadie',datos)),{});
});

test('el percentil es sobre quienes jugaron algo',()=>{
 // a=48, b=110, c=1, d=1: a jugó más que dos de los otros tres
 assert.equal(A.percentil('a',datos),67);
 assert.equal(A.percentil('b',datos),100);
 assert.equal(A.percentil('c',datos),0);
});

test('el resumen: láminas en orden y con sus números',()=>{
 const r=A.resumenAnio({uid:'a',datos,est,mon,info,categoria:c=>'BBTAN · Ronda máxima',ahora:AHORA});
 assert.equal(r.anio,2026);
 assert.deepEqual(plano(r.laminas.map(l=>l.tipo)),['portada','partidas','favorito','variedad','victorias','marca','logros','monedas','constancia','personalidad','final']);
 const L=t=>r.laminas.find(l=>l.tipo===t);
 assert.equal(L('partidas').total,48);assert.equal(L('partidas').sala,16);assert.equal(L('partidas').club,32);
 assert.equal(L('favorito').juego.nombre,'BBTAN');assert.equal(L('favorito').pctFav,63);
 assert.deepEqual(plano(L('favorito').top.map(x=>x.j)),['bbtan','cacho','uno','sopa']);
 assert.equal(L('variedad').n,4);assert.equal(L('variedad').generos,4);
 assert.equal(L('victorias').tasa,69);
 assert.equal(L('marca').valor,'ronda 120');assert.equal(L('marca').puesto,1);
 assert.equal(L('logros').raro.n,'Raro','el logro más raro es el de menor porcentaje');
 assert.equal(L('monedas').ganadas,5200);assert.equal(L('monedas').fuente,'con tus récords');assert.equal(L('monedas').casino,4);
 assert.equal(L('constancia').dias,40);assert.equal(L('constancia').mejor,9);
 assert.equal(r.tarjeta.favorito,'BBTAN');assert.deepEqual(plano(r.tarjeta.top),['BBTAN','Cacho','UNO']);
 assert.equal(r.tarjeta.partidas,48);assert.equal(r.tarjeta.juegos,4);
 assert.ok(!r.vacio);
});

test('quien no jugó nada ve solo la portada y el final, sin números rotos',()=>{
 const r=A.resumenAnio({uid:'z',datos,est:{},mon:{},info,ahora:AHORA});
 assert.ok(r.vacio);
 assert.deepEqual(plano(r.laminas.map(l=>l.tipo)),['portada','final']);
 assert.ok(!/NaN|undefined/.test(JSON.stringify(r)));
 const s=A.resumenAnio({uid:'z',ahora:AHORA});
 assert.ok(s.vacio,'sin datos tampoco se cae');
});

test('la personalidad sale del género de lo más jugado',()=>{
 assert.equal(A.personalidad({bbtan:30,cacho:12},info).k,'veloz');
 assert.equal(A.personalidad({cacho:12,uno:4,bbtan:5},info).k,'mesa');
 const diez={};for(let i=0;i<10;i++)diez['j'+i]=1;
 assert.equal(A.personalidad(diez,info).k,'explorador','diez juegos o más: trotamundos');
 for(const p of Object.values(A.PERSONALIDADES)){assert.ok(p.t&&p.i&&p.d);}
});

test('la temporada y el año que se cuenta',()=>{
 assert.ok(!A.enTemporada(Date.UTC(2026,11,15,2)),'antes del 15 de diciembre en Chile');
 assert.ok(A.enTemporada(Date.UTC(2026,11,15,4)));
 assert.ok(A.enTemporada(Date.UTC(2027,0,31,20)));
 assert.ok(!A.enTemporada(Date.UTC(2027,1,1,4)),'se acaba con enero');
 assert.equal(A.anioDe(Date.UTC(2026,11,31,12)),2026);
 assert.equal(A.anioDe(Date.UTC(2027,0,10,12)),2026,'en enero todavía se cuenta el año que terminó');
 assert.equal(A.anioDe(Date.UTC(2027,0,1,1)),2026,'la medianoche de Chile llega tres horas después');
});
