/* La tienda del perfil y los marcos de campeón: el cobro en la economía
   (src/juegos/monedas.js), los requisitos (src/juegos/perfil-tarjeta.js)
   y los dibujos animados (src/juegos/marcos-animados.js). */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const PM=require('../../juegos/prodrop/motor.js');
const sin=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8').replace(/^import [\s\S]*?;$/mg,'').replace(/\bexport\s+/g,'');
const carga=(fs_,exp)=>{const c={__PM:PM};vm.createContext(c);vm.runInContext('const PM=__PM;'+fs_.map(f=>sin('src/juegos/'+f+'.js')).join('\n')+';globalThis.__T={'+exp+'}',c);return c.__T;};
/* Cada módulo es suyo en el bundle; concatenados, chocan nombres internos
   (`juegoDeCategoria`, `snake`), así que van en contextos separados. */
const T=Object.assign(carga(['motor','logros','tienda','cortes','referidos','monedas'],'TIENDA,PRECIO_TIENDA,HALLOWEEN,RAREZAS_HW,VENTA_HALLOWEEN,PREMIOS_HALLOWEEN,NAVIDAD,RAREZAS_NV,VENTA_NAVIDAD,PREMIOS_NAVIDAD,claveRegalo,leeRegalo,regalosHechos,regalosRecibidos,esLimitado,precioDe,aLaVenta,edicion,edicionesDe,economia,monedasDe,cuentasEconomia'),
 carga(['motor','logros','tienda','perfil-tarjeta'],'MARCOS,FONDOS,estadisticas,requisito,marcoVisible,fondoVisible,campeones,topDeCategoria,SOLO_PREFIJO,JUEGOS'),
 carga(['marcos-animados'],'MARCOS_ANIMADOS,adorno,tieneAdorno'),
 carga(['fondos-halloween'],'ESCENAS_HW'),
 carga(['fondos-navidad'],'ESCENAS_NV'));

/* BBTAN hasta la ronda 300: unas once mil monedas. */
const rico={solo:{'club-bbtan-rondas':{a:{nombre:'Ana',puntos:300,tiempo:1}}}};
const conTienda=(t,base=rico)=>Object.assign({},base,{tienda:t});

test('la tienda: diez artículos de siempre a 5000, y los de temporada a su rareza',()=>{
 assert.equal(T.PRECIO_TIENDA,5000);
 const siempre=Object.entries(T.TIENDA).filter(([id])=>!T.HALLOWEEN[id]&&!T.NAVIDAD[id]).map(([,t])=>t);
 assert.equal(siempre.filter(x=>x==='marco').length,5);assert.equal(siempre.filter(x=>x==='fondo').length,5);
 for(const [id,rz] of [...Object.entries(T.HALLOWEEN),...Object.entries(T.NAVIDAD)]){
  assert.ok(T.TIENDA[id],id+' está en la tienda');assert.ok(T.RAREZAS_HW[rz],id+': rareza '+rz);
  assert.equal(T.precioDe(id),T.RAREZAS_HW[rz].p);
 }
 assert.equal(T.precioDe('cometa'),5000);
 for(const [id,t] of Object.entries(T.TIENDA)){
  const l=t==='marco'?T.MARCOS:T.FONDOS,x=l.find(m=>m.id===id);
  assert.ok(x,'falta '+id);assert.ok(x.anim,id+' es animado');assert.ok(x.req&&x.req.tienda,id+' se compra');
 }
});

test('una compra cobra una vez, al precio, y solo con saldo',()=>{
 const g=T.monedasDe('a',rico).saldo;
 assert.ok(g>=10000,'BBTAN 300 da para dos compras');
 let d=conTienda({a:{cometa:{at:10,p:5000}}});
 assert.equal(T.monedasDe('a',d).saldo,g-5000);
 assert.ok(T.economia(d).usuarios.a.tienda.cometa);
 d=conTienda({a:{cometa:{at:10,p:50}}});
 assert.equal(T.monedasDe('a',d).saldo,g,'precio equivocado: no cuenta');
 assert.ok(!(T.economia(d).usuarios.a||{tienda:{}}).tienda.cometa);
 d=conTienda({a:{inventado:{at:10,p:5000}}});
 assert.equal(T.monedasDe('a',d).saldo,g,'artículo que no existe');
 d=conTienda({b:{olas:{at:10,p:5000}}});
 const b=T.economia(d).usuarios.b;
 assert.ok(!b.tienda.olas,'sin saldo no se compra');assert.ok(b.parada);
 assert.equal(T.monedasDe('b',d).saldo,0,'el saldo nunca queda negativo');
 const tres={a:{cometa:{at:1,p:5000},olas:{at:2,p:5000},holo:{at:3,p:5000}}};
 const e=T.economia(conTienda(tres)).usuarios.a;
 assert.ok(e.tienda.cometa&&e.tienda.olas&&!e.tienda.holo,'la tercera no cabe');
});

test('lo comprado desbloquea; lo no comprado cae al anillo',()=>{
 const d=conTienda({a:{cometa:{at:10,p:5000}}});
 d.compras={a:T.economia(d).usuarios.a.tienda};
 const est=T.estadisticas('a',d);
 assert.ok(T.requisito(T.MARCOS.find(m=>m.id==='cometa'),est).ok);
 const r=T.requisito(T.MARCOS.find(m=>m.id==='plasma'),est);
 assert.ok(!r.ok);assert.ok(r.tienda);
 assert.equal(T.marcoVisible({marco:'cometa'},est),'cometa');
 assert.equal(T.marcoVisible({marco:'plasma'},est),'anillo');
 assert.equal(T.marcoVisible({marco:'plasma'},Object.assign({},est,{parcial:true})),'plasma','sin la lectura entera se confía');
});

test('un n.º 1 cuenta solo contra alguien',()=>{
 const d={ranks:{uno:{a:{puntos:9},b:{puntos:3}},cacho:{a:{puntos:5}},reversi:{a:{puntos:0},b:{puntos:0}}},
  solo:{'club-snake-classic-easy':{a:{puntos:40,tiempo:5},b:{puntos:20,tiempo:5}},'club-minas-hard':{b:{puntos:1,tiempo:9}},
        'yemas-zombis-nacht':{b:{puntos:7,tiempo:1},a:{puntos:3,tiempo:1}},'club-tetris-sprint':{a:{puntos:40,tiempo:9},b:{puntos:40,tiempo:12}}},
  lideres:{monedas:'b',prodrop:'a'}};
 const c=T.campeones(d),a=[...(c.get('a')||[])].sort(),b=[...(c.get('b')||[])].sort();
 assert.deepEqual(a,['prodrop','snake','tetris','uno']);
 assert.deepEqual(b,['monedas','zombis']);
 const est=T.estadisticas('b',d);
 assert.ok(T.requisito(T.MARCOS.find(m=>m.id==='tzombis'),est).ok);
 assert.ok(!T.requisito(T.MARCOS.find(m=>m.id==='tyemas'),est).ok,'zombis no es Yemas');
 assert.equal(T.marcoVisible({marco:'tsnake'},est),'anillo');
 assert.equal(T.marcoVisible({marco:'tsnake'},T.estadisticas('a',d)),'tsnake');
});

test('un marco de campeón por juego, y uno para zombis, monedas y PRODROP',()=>{
 const tops=T.MARCOS.filter(m=>m.req&&m.req.top).map(m=>m.req.top);
 assert.equal(new Set(tops).size,tops.length,'un solo marco por top');
 for(const j of Object.keys(T.JUEGOS))assert.ok(tops.includes(j),'falta el marco de '+j);
 for(const j of Object.keys(T.SOLO_PREFIJO))assert.ok(tops.includes(T.topDeCategoria(T.SOLO_PREFIJO[j]+'x')),'falta el marco de '+j);
 for(const k of ['zombis','monedas','prodrop'])assert.ok(tops.includes(k),k);
});

test('cada marco animado tiene su dibujo',()=>{
 for(const m of T.MARCOS.filter(m=>m.anim)){
  assert.ok(T.tieneAdorno(m.id),'falta el dibujo de '+m.id);
  const s=T.adorno(m.id);
  assert.match(s,/^<b class="jg-av-ad" aria-hidden="true"><svg viewBox="0 0 140 140"/);
  assert.ok(!/undefined|NaN/.test(s),m.id);
 }
 for(const id of T.MARCOS_ANIMADOS)assert.ok(T.MARCOS.some(m=>m.id===id&&m.anim),'dibujo sin marco: '+id);
});

test('un corte anula lo que no se pudo pagar sin parar la cuenta, y lo ganado después es suyo',()=>{
 const tres={a:{cometa:{at:1,p:5000},olas:{at:2,p:5000},holo:{at:3,p:5000}}};
 const g=T.monedasDe('a',conTienda(tres)).total;
 assert.ok(T.economia(conTienda(tres)).usuarios.a.parada,'sin corte la tercera la para');
 const corte={a:{hasta:5,tope:g}};
 let d=Object.assign(conTienda(tres),{cortes:corte}),e=T.economia(d).usuarios.a;
 assert.ok(!e.parada,'con corte no queda parada');assert.ok(!e.tienda.holo,'la que no cabía no vale');
 assert.equal(T.monedasDe('a',d).saldo,g-10000);
 /* Gana mucho más después: la tercera sigue anulada (se midió contra el
    tope), y una compra posterior al corte se paga con lo nuevo. */
 const masRico={solo:{'club-bbtan-rondas':{a:{nombre:'Ana',puntos:900,tiempo:1}}}};
 const cuatro=Object.assign({},tres.a,{fuegos:{at:10,p:5000}});
 d=Object.assign(conTienda({a:cuatro},masRico),{cortes:corte});e=T.economia(d).usuarios.a;
 assert.ok(!e.tienda.holo,'lo ganado después no revive lo anulado');assert.ok(e.tienda.fuegos);assert.ok(!e.parada);
 assert.equal(T.monedasDe('a',d).saldo,T.monedasDe('a',d).total-15000);
 /* Si después se borran más récords y gana menos que el tope, se mide contra eso. */
 d=Object.assign(conTienda(tres,{solo:{'club-bbtan-rondas':{a:{nombre:'Ana',puntos:200,tiempo:1}}}}),{cortes:corte});
 const g2=T.monedasDe('a',d).total;assert.ok(g2<g);
 e=T.economia(d).usuarios.a;assert.ok(!e.parada);
 assert.equal(Object.keys(e.tienda).length,Math.min(3,Math.floor(g2/5000)),'con menos ganado cabe menos');
 assert.ok(T.monedasDe('a',d).saldo>=0);
});

test('con «desde», lo comprado antes vale entero y el saldo queda en cero, no negativo',()=>{
 const tres={a:{cometa:{at:1,p:5000},olas:{at:2,p:5000},holo:{at:3,p:5000},fuegos:{at:6,p:5000}}};
 const g=T.monedasDe('a',conTienda(tres)).total;
 const d=Object.assign(conTienda(tres),{cortes:{a:{desde:4,hasta:8,tope:g}}}),e=T.economia(d).usuarios.a;
 assert.ok(e.tienda.cometa&&e.tienda.olas&&e.tienda.holo,'antes de «desde» todo vale');
 assert.ok(!e.tienda.fuegos,'entre «desde» y «hasta» lo que no alcanza se anula');assert.ok(!e.parada);
 assert.equal(T.monedasDe('a',d).saldo,0,'lo que no alcanzaba se perdona: el saldo queda en cero');
});

/* ---------- La tienda de Halloween ---------- */
const V=T.VENTA_HALLOWEEN, EN=V.desde+3600e3;
const ricoHw={solo:{'club-bbtan-rondas':{a:{nombre:'Ana',puntos:600,tiempo:1}}}};   // ~ 43 000 monedas

test('Halloween: se cobra a su precio y solo mientras se vende',()=>{
 const g=T.monedasDe('a',ricoHw).saldo;
 assert.ok(g>=10000,'BBTAN 600 da para la Parca: '+g);
 let d=conTienda({a:{parca:{at:EN,p:10000}}},ricoHw);
 assert.equal(T.monedasDe('a',d).saldo,g-10000);
 assert.ok(T.economia(d).usuarios.a.tienda.parca);
 d=conTienda({a:{parca:{at:EN,p:5000}}},ricoHw);
 assert.equal(T.monedasDe('a',d).saldo,g,'al precio de la tienda de siempre no vale');
 d=conTienda({a:{parca:{at:V.hasta,p:10000}}},ricoHw);
 assert.equal(T.monedasDe('a',d).saldo,g,'después del cierre no vale');
 assert.ok(!(T.economia(d).usuarios.a||{tienda:{}}).tienda.parca);
 d=conTienda({a:{parca:{at:V.desde-1,p:10000}}},ricoHw);
 assert.equal(T.monedasDe('a',d).saldo,g,'antes de abrir tampoco');
 assert.ok(T.aLaVenta('cometa',V.hasta+1e9),'lo de siempre no cierra');
 assert.ok(!T.aLaVenta('inventado',EN));
});

test('Halloween: lo no comprado desaparece al cerrar; lo comprado queda',()=>{
 const est=T.estadisticas('a',{compras:{a:{calabazas:{p:3000}}}});
 const cal=T.MARCOS.find(m=>m.id==='calabazas'),parca=T.MARCOS.find(m=>m.id==='parca');
 let r=T.requisito(parca,est,EN);
 assert.ok(!r.ok&&r.tienda&&r.precio===10000&&!r.agotado,'a la venta, con su precio');
 r=T.requisito(parca,est,V.hasta);
 assert.ok(!r.ok&&r.agotado&&!r.tienda,'cerrada: agotado, no se compra');
 assert.ok(T.requisito(cal,est,V.hasta+1e9).ok,'lo comprado es para siempre');
 assert.equal(T.marcoVisible({marco:'calabazas'},est),'calabazas');
});

test('Halloween: los premios de coleccionista salen de lo comprado',()=>{
 const rey=T.MARCOS.find(m=>m.id==='reycalabaza'),noche=T.FONDOS.find(f=>f.id==='nocheeterna');
 assert.equal(rey.req.coleccion,5);assert.equal(noche.req.coleccion,Object.keys(T.HALLOWEEN).length);
 for(const p of T.PREMIOS_HALLOWEEN){
  const l=p.tipo==='marco'?T.MARCOS:T.FONDOS,x=l.find(i=>i.id===p.id);
  assert.ok(x&&x.req.coleccion===p.n&&!T.TIENDA[p.id],p.id+' se gana, no se vende');
 }
 const ids=Object.keys(T.HALLOWEEN),con=n=>T.estadisticas('a',{compras:{a:Object.fromEntries(ids.slice(0,n).map(id=>[id,{p:1}]))}});
 assert.ok(!T.requisito(rey,con(4),EN).ok);assert.ok(T.requisito(rey,con(5),EN).ok);
 assert.ok(T.requisito(rey,con(5),V.hasta+1e9).ok,'ganado, para siempre');
 assert.ok(T.requisito(rey,con(4),V.hasta).agotado,'sin ganar, al cerrar desaparece');
 assert.ok(!T.requisito(noche,con(10),EN).ok);assert.ok(T.requisito(noche,con(11),EN).ok);
 /* Lo de siempre no cuenta para la colección. */
 assert.ok(!T.requisito(rey,T.estadisticas('a',{compras:{a:{cometa:{p:1},vortice:{p:1},sakura:{p:1},plasma:{p:1},mariposas:{p:1}}}}),EN).ok);
});

test('Halloween: cada fondo tiene su escena y cada id cabe en la regla del perfil',()=>{
 for(const f of T.FONDOS.filter(f=>f.hw)){
  assert.ok(f.anim,f.id+' es animado');assert.ok(T.ESCENAS_HW[f.id],'falta la escena de '+f.id);
  assert.ok(!/undefined|NaN/.test(T.ESCENAS_HW[f.id]),f.id);
 }
 for(const id of Object.keys(T.ESCENAS_HW))assert.ok(T.FONDOS.some(f=>f.id===id&&f.hw),'escena sin fondo: '+id);
 /* users/$uid/perfil/marco y /fondo: ^[a-z]{1,20}$ */
 for(const x of [...T.MARCOS,...T.FONDOS].filter(x=>x.hw))assert.match(x.id,/^[a-z]{1,20}$/,x.id);
});

test('Halloween: la regla de `tienda` dice los mismos precios y la misma hora de cierre',()=>{
 const reglas=JSON.parse(fs.readFileSync(path.join(__dirname,'..','..','firebase','database.rules.json'),'utf8'));
 const v=reglas.rules.tienda.$uid.$item['.validate'];
 assert.ok(v.includes('now >= '+V.desde+' && now < '+V.hasta),'la ventana de la regla es VENTA_HALLOWEEN');
 const grupos=[...v.matchAll(/\$item\.matches\(\/\^\(([a-z|]+)\)(\(-\[A-Za-z0-9\]\{20,40\}\)\?)?\$\/\) && newData\.child\('p'\)\.val\(\) === (\d+)/g)].map(m=>[m[1].split('|'),+m[3],!!m[2]]);
 const deRegla={};
 for(const [ids,p,regalable] of grupos)for(const id of ids){deRegla[id]=p;assert.equal(regalable,!!T.NAVIDAD[id],id+': solo lo de Navidad admite la clave de regalo');}
 for(const id of Object.keys(T.TIENDA))assert.equal(deRegla[id],T.precioDe(id),'precio de '+id+' en la regla');
 assert.equal(Object.keys(deRegla).length,Object.keys(T.TIENDA).length,'la regla no vende nada más');
});

test('Halloween: el número de edición es el orden de compra, y cuántos lo tienen',()=>{
 const ed=(...a)=>({...T.edicion(...a)});
 const c={b:{parca:EN+20},a:{parca:EN+10,calabazas:{at:EN+50,p:3000}},c:{parca:{p:10000}},d:{calabazas:EN+1}};
 assert.deepEqual(ed('parca','a',c),{n:1,total:3});
 assert.deepEqual(ed('parca','b',c),{n:2,total:3});
 assert.deepEqual(ed('parca','c',c),{n:3,total:3},'sin hora (recién comprada aquí) va al final');
 assert.deepEqual(ed('parca','nadie',c),{n:0,total:3});
 assert.deepEqual(ed('calabazas','a',c),{n:2,total:2},'acepta {at,p} del nodo tal cual');
 /* Empate de hora: por uid, para que todos vean el mismo número. */
 assert.deepEqual(ed('olas','y',{y:{olas:5},x:{olas:5}}),{n:2,total:2});
 /* El premio se numera por la hora de la quinta compra. */
 const ids=Object.keys(T.HALLOWEEN).slice(0,5),cinco=(u,t0)=>Object.fromEntries(ids.map((id,i)=>[id,t0+i]));
 const p={a:cinco('a',EN+100),b:cinco('b',EN),z:{parca:EN}};
 assert.deepEqual(ed('reycalabaza','a',p),{n:2,total:2});
 const e=T.edicionesDe('b',p);
 assert.deepEqual({...e.reycalabaza},{n:1,total:2});assert.equal(e[ids[0]].n,1);assert.ok(!e.nocheeterna);
});

/* ---------- La tienda de Navidad ---------- */
const VN=T.VENTA_NAVIDAD, ENV=VN.desde+3600e3;
const ANA='uidAnaAAAAAAAAAAAAAAAAAAAA', BETO='uidBetoBBBBBBBBBBBBBBBBBBB';
const ricoNv={solo:{'club-bbtan-rondas':{[ANA]:{nombre:'Ana',puntos:600,tiempo:1},[BETO]:{nombre:'Beto',puntos:1,tiempo:1}}}};

test('Navidad: trece artículos, se cobra a su precio y solo del 1 al 25 de diciembre',()=>{
 assert.equal(Object.keys(T.NAVIDAD).length,13);
 assert.equal(new Date(VN.desde).toISOString(),'2026-12-01T03:00:00.000Z','abre el 1 de diciembre a las 00:00 de Chile');
 assert.equal(new Date(VN.hasta).toISOString(),'2026-12-26T03:00:00.000Z','cierra el 26 a las 00:00 de Chile');
 const g=T.monedasDe(ANA,ricoNv).saldo;
 let d=conTienda({[ANA]:{trineo:{at:ENV,p:10000}}},ricoNv);
 assert.equal(T.monedasDe(ANA,d).saldo,g-10000);
 d=conTienda({[ANA]:{trineo:{at:VN.hasta,p:10000}}},ricoNv);
 assert.equal(T.monedasDe(ANA,d).saldo,g,'después del cierre no vale');
 d=conTienda({[ANA]:{trineo:{at:ENV,p:5000}}},ricoNv);
 assert.equal(T.monedasDe(ANA,d).saldo,g,'a otro precio no vale');
 assert.ok(!T.aLaVenta('parca',ENV),'lo de Halloween no vuelve en Navidad');
});

test('Navidad: regalar cobra a quien regala y se lo da a quien recibe',()=>{
 const k=T.claveRegalo('reno',BETO);
 assert.deepEqual({...T.leeRegalo(k)},{id:'reno',para:BETO});
 assert.equal(T.leeRegalo('parca-'+BETO),null,'lo de Halloween no se regala');
 assert.equal(T.leeRegalo('reno'),null);assert.equal(T.leeRegalo('reno-corto'),null);
 const ga=T.monedasDe(ANA,ricoNv).saldo,gb=T.monedasDe(BETO,ricoNv).saldo;
 const d=conTienda({[ANA]:{[k]:{at:ENV,p:7500}}},ricoNv),e=T.economia(d);
 assert.equal(T.monedasDe(ANA,d).saldo,ga-7500,'paga quien regala');
 assert.equal(T.monedasDe(BETO,d).saldo,gb,'quien recibe no paga');
 assert.ok(e.usuarios[BETO].tienda.reno,'Beto tiene el reno');
 assert.ok(!e.usuarios[ANA].tienda.reno,'Ana no');assert.ok(e.usuarios[ANA].tienda[k],'Ana guarda la clave del regalo');
 assert.deepEqual(Object.keys(T.regalosRecibidos(BETO,{[ANA]:e.usuarios[ANA].tienda})),['reno']);
 assert.equal(T.regalosHechos(e.usuarios[ANA].tienda),1);
});

test('Navidad: un regalo que no vale no se cobra',()=>{
 const ga=T.monedasDe(ANA,ricoNv).saldo,k=T.claveRegalo('reno',BETO);
 const cobra=t=>T.monedasDe(ANA,conTienda(t,ricoNv)).saldo;
 assert.equal(cobra({[ANA]:{[T.claveRegalo('reno',ANA)]:{at:ENV,p:7500}}}),ga,'a sí mismo no');
 assert.equal(cobra({[ANA]:{[k]:{at:ENV,p:3000}}}),ga,'a otro precio no');
 assert.equal(cobra({[ANA]:{[k]:{at:VN.hasta,p:7500}}}),ga,'cerrada no');
 /* Beto ya lo tenía: el regalo de Ana no vale y no le cuesta nada. */
 const ricoAmbos={solo:{'club-bbtan-rondas':{[ANA]:{nombre:'Ana',puntos:600,tiempo:1},[BETO]:{nombre:'Beto',puntos:600,tiempo:1}}}};
 const d=conTienda({[BETO]:{reno:{at:ENV,p:7500}},[ANA]:{[k]:{at:ENV+10,p:7500}}},ricoAmbos);
 assert.equal(T.monedasDe(ANA,d).saldo,T.monedasDe(ANA,ricoAmbos).saldo,'ya lo tenía');
 /* Dos regalos del mismo a la misma persona: el segundo no vale. */
 const otro='uidOtroCCCCCCCCCCCCCCCCCCC',ricoTres={solo:{'club-bbtan-rondas':Object.assign({},ricoAmbos.solo['club-bbtan-rondas'],{[otro]:{nombre:'O',puntos:600,tiempo:1}})}};
 const d2=conTienda({[ANA]:{[k]:{at:ENV,p:7500}},[otro]:{[k]:{at:ENV+5,p:7500}}},ricoTres);
 assert.equal(T.monedasDe(otro,d2).saldo,T.monedasDe(otro,ricoTres).saldo,'el segundo regalo del mismo artículo no vale');
 /* Sin saldo, el regalo no llega y la cuenta se para como una compra. */
 const pobre=conTienda({[BETO]:{[T.claveRegalo('trineo',ANA)]:{at:ENV,p:10000}}},ricoNv),e=T.economia(pobre);
 assert.ok(!(e.usuarios[ANA]||{tienda:{}}).tienda.trineo,'no llega');
});

test('Navidad: los premios (Ángel con 5, Envuelto por regalar 2, Nochebuena con los 13)',()=>{
 const angel=T.MARCOS.find(m=>m.id==='angel'),env=T.MARCOS.find(m=>m.id==='envuelto'),noche=T.FONDOS.find(f=>f.id==='nochebuena');
 for(const p of T.PREMIOS_NAVIDAD){const l=p.tipo==='marco'?T.MARCOS:T.FONDOS;assert.ok(l.find(i=>i.id===p.id&&i.nv),p.id);assert.ok(!T.TIENDA[p.id],p.id+' no se vende');}
 const ids=Object.keys(T.NAVIDAD),con=n=>T.estadisticas('a',{compras:{a:Object.fromEntries(ids.slice(0,n).map(id=>[id,ENV]))}});
 assert.ok(!T.requisito(angel,con(4),ENV).ok);assert.ok(T.requisito(angel,con(5),ENV).ok);
 assert.ok(!T.requisito(noche,con(12),ENV).ok);assert.ok(T.requisito(noche,con(13),ENV).ok);
 assert.ok(T.requisito(angel,con(4),VN.hasta).agotado,'sin ganar, al cerrar desaparece');
 const regala=n=>T.estadisticas('a',{compras:{a:Object.fromEntries(ids.slice(0,n).map(id=>[T.claveRegalo(id,BETO),ENV]))}});
 assert.ok(!T.requisito(env,regala(1),ENV).ok);assert.ok(T.requisito(env,regala(2),ENV).ok);
 assert.ok(!T.requisito(angel,regala(5),ENV).ok,'lo regalado cuenta para quien lo recibe, no para quien regala');
 /* Lo de Halloween no cuenta para la colección de Navidad. */
 assert.ok(!T.requisito(angel,T.estadisticas('a',{compras:{a:Object.fromEntries(Object.keys(T.HALLOWEEN).map(id=>[id,1]))}}),ENV).ok);
 /* Ediciones: el premio de regalar se numera por la hora del segundo regalo. */
 const c={a:{[T.claveRegalo('luces',BETO)]:ENV,[T.claveRegalo('gorro',BETO)]:ENV+50},b:{[T.claveRegalo('luces',ANA)]:ENV+1,[T.claveRegalo('reno',ANA)]:ENV+2}};
 assert.deepEqual({...T.edicion('envuelto','b',c)},{n:1,total:2});
 assert.ok(T.esLimitado('trineo')&&T.esLimitado('envuelto')&&!T.esLimitado('cometa'));
});

test('Navidad: cada artículo tiene su dibujo, su escena y un id que cabe en el perfil',()=>{
 for(const f of T.FONDOS.filter(f=>f.nv)){
  assert.ok(f.anim,f.id);assert.ok(T.ESCENAS_NV[f.id],'falta la escena de '+f.id);
  assert.ok(!/undefined|NaN/.test(T.ESCENAS_NV[f.id]),f.id);
 }
 for(const id of Object.keys(T.ESCENAS_NV))assert.ok(T.FONDOS.some(f=>f.id===id&&f.nv),'escena sin fondo: '+id);
 for(const x of [...T.MARCOS,...T.FONDOS].filter(x=>x.nv))assert.match(x.id,/^[a-z]{1,20}$/,x.id);
 for(const m of T.MARCOS.filter(m=>m.nv))assert.ok(T.tieneAdorno(m.id),'falta el dibujo de '+m.id);
});

test('Navidad: la regla dice la misma ventana y prohíbe regalarse a sí mismo',()=>{
 const reglas=JSON.parse(fs.readFileSync(path.join(__dirname,'..','..','firebase','database.rules.json'),'utf8'));
 const v=reglas.rules.tienda.$uid.$item['.validate'];
 assert.ok(v.includes('now >= '+VN.desde+' && now < '+VN.hasta+" && !$item.endsWith('-' + $uid)"),'la ventana de la regla es VENTA_NAVIDAD');
});

test('Navidad: a quién se le puede regalar sale de las cuentas de la economía',()=>{
 const l=T.cuentasEconomia(conTienda({[BETO]:{luces:{at:ENV,p:3000}}},ricoNv));
 assert.ok(l.some(x=>x.uid===ANA&&x.nombre==='Ana'));assert.ok(l.some(x=>x.uid===BETO));
});
