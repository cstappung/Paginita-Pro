/* El Lienzo (juegos/lienzo/datos.js): las tizas (cinco por minuto),
   la copia guardada en el navegador, las claves que acepta la regla, la
   escritura de un píxel y el zum. Y que la regla de Firebase pida lo mismo. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild'),fs=require('node:fs');
const carga=entry=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
const L=carga('src/juegos/lienzo/datos.js');
const MIN=60000;

test('cinco tizas, cada una vuelve al minuto',()=>{
 const t0=1e12;
 assert.equal(L.libres({},t0),5);
 assert.equal(L.falta({},t0),0);
 const cupo={};
 for(let k=0;k<5;k++){const s=L.eligeTiza(cupo,t0+k*1000);assert.ok(s>=0);cupo[s]={k:'1_1',t:t0+k*1000};}
 assert.equal(L.libres(cupo,t0+5000),0);
 assert.equal(L.eligeTiza(cupo,t0+5000),-1);
 assert.ok(L.falta(cupo,t0+5000)>50000,'la primera vuelve al minuto');
 assert.equal(L.libres(cupo,t0+MIN+2000),1,'vuelve solo la primera (con el margen)');
 assert.equal(L.libres(cupo,t0+MIN+6000),5);
 assert.equal(L.libres(cupo,t0+MIN,0),1,'sin margen, justo al minuto');
 assert.equal(L.reloj(65000),'1:05');
});

test('las claves son las de la regla',()=>{
 const reglas=JSON.parse(fs.readFileSync('../firebase/database.rules.json','utf8')).rules;
 const re=reglas.lienzo.$k['.validate'].match(/matches\((\/.*?\/)\)/)[1];
 assert.equal(re,String(L.RE_CLAVE),'la expresión de la clave es la misma en la regla');
 for(const [x,y] of [[0,0],[499,499],[10,207],[100,9]]){const k=L.clave(x,y);assert.ok(L.RE_CLAVE.test(k));assert.deepEqual(L.deClave(k),{x,y,i:y*500+x});}
 for(const k of ['500_0','01_1','-1_2','1_1_1','a_b','','1e2_3'])assert.equal(L.deClave(k),null,k);
 assert.equal(L.claveDe(207*500+10),'10_207');
 assert.equal(L.PALETA.length,48);
 assert.match(reglas.lienzo.$k.c['.validate'],/<= 47 /);
 assert.match(reglas.lienzoHistoria.$h.c['.validate'],/<= 47 /);
 assert.deepEqual(L.PALETA.slice(0,16),['#ffffff','#e4e4e4','#888888','#222222','#ffa7d1','#e50000','#e59500','#a06a42','#e5d900','#94e044','#02be01','#00d3dd','#0083c7','#0000ea','#cf6ee4','#820080'],'los 16 de siempre no se mueven: lo pintado se ve igual');
 assert.deepEqual([...L.ORDEN].sort((a,b)=>a-b),[...Array(48).keys()],'la paleta muestra los 48, una vez cada uno');
 assert.equal(new Set(L.PALETA).size,48);assert.equal(L.NOMBRES.length,48);
 assert.match(reglas.lienzoCupo.$uid.$s['.write'],/now - 60000\)/,'la regla espera un minuto');
 assert.equal(L.VENTANA_MS,60000);assert.equal(L.CUPO,5);
 const w=reglas.lienzo.$k['.write'];
 for(let s=0;s<5;s++)assert.ok(w.includes(`child('${s}').child('k').val() === $k`),'la regla conoce la tiza '+s);
 assert.ok(!w.includes("child('5')"));
});

test('la escritura junta píxel, firma y tiza',()=>{
 const m={'.sv':'timestamp'};
 assert.deepEqual(L.escritura('u1',3,4,7,2,m,'-Nabc12345'),{'lienzo/3_4':{c:7,t:m},'lienzoQuien/3_4':{u:'u1',h:'-Nabc12345'},'lienzoHistoria/-Nabc12345':{k:'3_4',c:7,t:m,u:'u1'},'lienzoCupo/u1/2':{k:'3_4',t:m}});
 assert.deepEqual(Object.keys(L.escritura('u1',3,4,7,null,m,'-Nabc12345')),['lienzo/3_4','lienzoQuien/3_4','lienzoHistoria/-Nabc12345'],'el admin no gasta tiza, pero sí deja historial');
 const reglas=JSON.parse(fs.readFileSync('../firebase/database.rules.json','utf8')).rules;
 assert.match(reglas.lienzo.$k['.validate'],/lienzoHistoria/,'no se pinta sin dejar historial');
 assert.match(reglas.lienzoHistoria.$h['.write'],/!data\.exists\(\)/,'el historial no se reescribe');
 assert.deepEqual(L.leePixel('3_4',{c:7,t:5}),{i:2003,c:7,t:5});
 assert.equal(L.leePixel('3_4',{c:48,t:5}),null);assert.deepEqual(L.leePixel('3_4',{c:47,t:5}),{i:2003,c:47,t:5});
 assert.equal(L.leePixel('3_4',{c:2}),null);
 assert.equal(L.leePixel('x',{c:2,t:1}),null);
});

test('la copia guardada ida y vuelta',()=>{
 const c=new Uint8Array(500*500);
 for(let i=0;i<c.length;i+=997)c[i]=i%48;
 c[c.length-1]=47;
 const t=L.empaqueta(c);
 assert.ok(t.length<340000,'menos de 340 KB');
 const malo=c.slice();malo[5]=48;assert.equal(L.desempaqueta(L.empaqueta(malo)),null,'un color que no existe invalida la copia');
 assert.equal(L.desempaqueta(L.empaqueta(new Uint8Array(125000))),null,'la copia de 16 colores (medio byte) no se lee');
 assert.deepEqual(L.desempaqueta(t),c);
 assert.equal(L.desempaqueta('basura'),null);
 assert.equal(L.desempaqueta(''),null);
});

test('el zum deja quieto el punto bajo el cursor',()=>{
 const v=L.vistaEntera(1000,500);
 const antes=L.pixelEn(v,300,200);
 const v2=L.zum(v,3,300,200);
 assert.deepEqual(L.pixelEn(v2,300,200),antes);
 assert.ok(v2.z>v.z);
 assert.ok(L.zum(v,1e6,0,0).z<=40);
 assert.equal(L.pixelEn({x:0,y:0,z:1},-1,0),null);
 const lejos=L.encuadra({x:9999,y:-9999,z:2},800,600);
 assert.ok(lejos.x<500&&lejos.y>-300);
});

test('el Lienzo está en el salón, el buscador, la ruta y el riel',()=>{
 const main=fs.readFileSync('src/juegos-main.js','utf8'),rieles=fs.readFileSync('src/juegos/rieles.js','utf8');
 assert.match(main,/h === "lienzo"/);
 assert.match(main,/crearLienzo\(/);
 assert.match(main,/id: "lienzo"[^\n]*alta: "2026-12-15"/,'está en las novedades');
 assert.match(rieles,/POR_DIA - 1/,'el Lienzo toma el hueco de una repetición');
 assert.match(fs.readFileSync('src/juegos/buscador.js','utf8'),/ lienzo: "/);
 assert.match(fs.readFileSync('src/juegos/portadas-solo.js','utf8'),/ lienzo: u =>/);
});

test('un admin pinta con el límite de todos salvo que pulse ∞',()=>{
 const v=fs.readFileSync('src/juegos/lienzo/vista.js','utf8');
 assert.match(v,/let sinLimite = false;/,'el modo sin límite empieza apagado');
 assert.doesNotMatch(v,/sinLimite[^\n]*localStorage/,'y no se guarda entre visitas');
 assert.match(v,/const libre = admin && sinLimite;\n\s*const s = libre \? null : eligeTiza/,'solo sin tiza con el ∞ encendido');
 assert.match(v,/class="btn2 jg-lz-inf" type="button" hidden/,'el botón ∞ nace oculto (solo admins lo ven)');
});
