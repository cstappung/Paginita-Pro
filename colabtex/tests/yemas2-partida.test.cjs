// Una partida de Yemas 2 completa sin pantalla (compras, misión secreta, jefa
// y cambio de quien dirige) y su lado de la sala: el reductor.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),D='../../juegos/yemas2/js/';

test('la misión secreta se puede cumplir de principio a fin',async()=>{
 const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),{Direccion}=await import(D+'direccion.js');
 let sem=11;const azar=()=>(sem=(sem*16807)%2147483647)/2147483647,s=new F.Solidos(M.construye().cajas),c=new F.Caminos(s,M.LIMITES,{}),nueva=()=>new Direccion({solidos:s,caminos:c,azar,semilla:42});
 let Q=nueva(),n=1;const J=[{uid:'a',x:0,y:0,z:-3,pie:true},{uid:'b',x:2,y:0,z:-2,pie:true}];
 const pide=(q,u='a')=>{Q.pide(u,n++,q);return Q.ev.filter(e=>e[1]==='ok'||e[1]==='no').at(-1)?.[1]};
 const corre=seg=>{for(let t=0;t<seg;t+=1/30){Q.paso(1/30,J);for(const z of Q.h.l)if(z.est==='ataca')Q.h.golpea(z.id,z.tipo==='clueca'?900:1e9,'n','a')}};
 corre(6);assert.equal(Q.ronda,1);assert.equal(pide('trampa:0'),'no','sin luz no hay cerco');assert.equal(pide('puerta:silo'),'no','el silo no se compra');
 for(const p of M.PUERTAS)if(p.id!=='silo')assert.equal(pide('puerta:'+p.id),'ok');assert.equal(pide('puerta:frio'),'no','ya estaba abierta');
 pide('luz');for(const i of [0,1,2])pide('calor:'+i);assert.ok(Q.E.ab.has('silo'));
 assert.equal(pide('caja:cascarita'),'ok');assert.equal(pide('toma'),'no','todavía gira');corre(3.6);assert.equal(pide('toma','b'),'no','no es de b');
 pide('bocina');pide('pieza:bocina');for(const i of [0,1,2])pide('frasco:'+i);pide('pieza:diapason');pide('forja');corre(46);pide('pieza:sol');
 for(let k=0;k<Q.E.cod[0];k++)pide('dial:0');assert.equal(Q.E.di[0],Q.E.cod[0]);pide('mesa');assert.equal(Q.E.paso,3,'la Alborada');
 for(let i=0;i<4;i++)for(let k=0;k<12&&Q.E.di[i]!==Q.E.cod[i];k++)pide('dial:'+i);assert.equal(Q.E.paso,5,'los diales');
 for(const i of [0,1,2]){J[0].x=M.NIDOS[i].x+1.5;J[0].z=M.NIDOS[i].z+1.5;J[1].x=J[0].x+.5;J[1].z=J[0].z;for(let t=0;t<60&&Q.E.go[i]<1;t++)corre(5);assert.equal(Q.E.go[i],1,'nido '+i);pide('oro:'+i)}
 J[0].x=0;J[0].z=-3;J[1].x=2;J[1].z=-3;const b=JSON.parse(JSON.stringify(Q.cierra())),r0=Q.ronda;assert.ok(JSON.stringify(b).length<2600);
 Q=nueva();Q.adopta(b);assert.deepEqual([Q.E.paso,Q.ronda],[6,r0],'quien toma el mando sigue donde iba');
 pide('incubar');assert.equal(Q.fase,'jefe');for(let t=0;t<100&&Q.fase==='jefe';t++)corre(5);assert.equal(Q.E.paso,8,'cae La Clueca');
 assert.equal(pide('veleta'),'ok');assert.ok(Q.E.alba);corre(120);assert.ok(Q.ronda>r0,'la partida sigue');
});

test('cada mejora que se suelta tiene su figura, y se busca por nombre',async()=>{
 const {MEJORAS}=await import(D+'direccion.js'),fx=fs.readFileSync('../juegos/yemas2/js/efectos.js','utf8');
 assert.match(fx,/this\.mejM\[MEJORAS\.indexOf\(p\.m\)\]/);
 const lista=/this\.mejM = \[(.*)\];/.exec(fx.split('\n').find(l=>l.includes('this.mejM = ')).replace(/\]; this\.verde.*/,'];'))[1];let n=1,p=0;for(const ch of lista){if('([{'.includes(ch))p++;else if(')]}'.includes(ch))p--;else if(ch===','&&!p)n++}
 assert.equal(n,MEJORAS.length);
});

const c={globalThis:{},console,Math,Date};vm.createContext(c);
const motor=fs.readFileSync('src/juegos/motor.js','utf8').replace(/^import[^;]*;/gm,'').replace(/^export\s*\{[^}]*\}[^;]*;/gm,'').replace(/\bexport\s+(default\s+)?/g,'');
vm.runInContext(motor+'\n;globalThis.__M={reducir,ganoEn,minimoDe,cupoDe,nombreZombis,JUEGOS,Y2_META};',c);
const M=c.globalThis.__M||c.__M;
const sala=(n,jugadas,extra={})=>({juego:'yemas2',cupo:4,semilla:3,estado:'jugando',empezo:1,...extra,jugadores:Object.fromEntries(Array.from({length:n},(_,i)=>['u'+i,{nombre:'J'+i,orden:i,at:i+1}])),jugadas:Object.fromEntries(jugadas.map((j,i)=>['k'+String(i).padStart(5,'0'),j]))});
const rondas=h=>Array.from({length:h-1},(_,i)=>({t:'ronda',uid:'u0',r:i+2}));
const plano=x=>JSON.parse(JSON.stringify(x));

test('la sala: se puede abrir para uno y termina cuando están todos afuera',()=>{
 assert.equal(M.minimoDe({juego:'yemas2'}),1);
 let e=M.reducir(sala(2,[{t:'muere',uid:'u0',pts:900,zk:12,r:1}]));assert.notEqual(e.fase,'fin');assert.deepEqual(plano(e.caidos),['u0']);
 e=M.reducir(sala(2,[{t:'muere',uid:'u0',pts:900,zk:12,r:1},{t:'ronda',uid:'u1',r:2}]));assert.deepEqual(plano(e.caidos),[],'vuelve en la ronda siguiente');
 e=M.reducir(sala(2,[{t:'muere',uid:'u0',pts:900,zk:12,r:1},{t:'muere',uid:'u1',pts:50,zk:1,r:1}]));assert.deepEqual([e.fase,e.ganador,e.motivo],['fin','','cocinados']);assert.deepEqual(plano(e.puntos),{u0:900,u1:50});
});
test('la sala: llegar a la ronda 10 o ver el amanecer es victoria de todos los que se quedaron',()=>{
 const cae=u=>({t:'muere',uid:u,pts:1,zk:1,r:1});
 let p=sala(3,[...rondas(M.Y2_META),{t:'abandona',uid:'u2'},cae('u0'),cae('u1')]),e=M.reducir(p);
 assert.deepEqual([e.fase,e.ganador,e.motivo,e.ronda],['fin','eq:granja','aguante',10]);assert.ok(M.ganoEn(p,e.ganador,'u0')&&M.ganoEn(p,e.ganador,'u1'));assert.ok(!M.ganoEn(p,e.ganador,'u2'),'quien se fue no gana');
 p=sala(1,[{t:'alba',uid:'u0'},cae('u0')]);e=M.reducir(p);assert.equal(e.motivo,'amanecio');assert.ok(M.ganoEn(p,e.ganador,'u0'));
 e=M.reducir(sala(1,[{t:'ronda',uid:'u0',r:10},{t:'ronda',uid:'intruso',r:2},cae('u0')]));assert.equal(e.ronda,1,'no se saltan rondas ni las anota un extraño');
 e=M.reducir(sala(2,[{t:'abandona',uid:'u0'},{t:'abandona',uid:'u1'}]));assert.deepEqual([e.fase,e.ganador],['fin','']);
});
test('la sala: devolver el huevito termina la partida del balneario para todos, y solo ahí',()=>{
 const mar={mapa:'balneario'},fin=[{t:'ronda',uid:'u0',r:2},{t:'cuenta',uid:'u0',pts:5000,zk:80},{t:'cuenta',uid:'u1',pts:3000,zk:120},{t:'marea',uid:'u0'},{t:'ronda',uid:'u0',r:3}];
 let p=sala(3,[{t:'abandona',uid:'u2'},...fin],mar),e=M.reducir(p);assert.deepEqual([e.fase,e.ganador,e.motivo,e.ronda,e.alba],['fin','eq:granja','marea',2,2]);assert.deepEqual(plano(e.zombis),{u0:80,u1:120,u2:0});assert.equal(e.puntos.u1,3000);
 assert.ok(M.ganoEn(p,e.ganador,'u1')&&!M.ganoEn(p,e.ganador,'u2'));e=M.reducir(sala(3,fin,{mapa:'nidal'}));assert.notEqual(e.fase,'fin','en El Nidal no existe');e=M.reducir(sala(2,[{t:'marea',uid:'intruso'}],mar));assert.notEqual(e.fase,'fin');
});
test('la sala: en la misión del balneario se vuelve por etapa, y que caiga otro después no termina la partida',()=>{
 const cae=u=>({t:'muere',uid:u,pts:1,zk:1,r:1}),v={t:'vuelve',uid:'u0'},mar={mapa:'balneario'};
 let e=M.reducir(sala(2,[cae('u0'),v,cae('u1')],mar));assert.notEqual(e.fase,'fin');assert.deepEqual(plano(e.caidos),['u1']);
 e=M.reducir(sala(2,[cae('u0'),v,cae('u1'),cae('u0'),v],mar));assert.equal(e.motivo,'cocinados');e=M.reducir(sala(2,[cae('u0'),v,cae('u1')],{mapa:'nidal'}));assert.equal(e.fase,'fin','en El Nidal se vuelve por ronda');
});
test('la sala: su récord tiene nombre y las reglas lo dejan pasar',()=>{
 assert.equal(M.nombreZombis('yemas-zombis-nidal'),'Yemas 2 · El Nidal');assert.match(M.nombreZombis('yemas-zombis-kino'),/Kino/);
 const r=fs.readFileSync('../firebase/database.rules.json','utf8');assert.ok(r.includes("newData.val() === 'yemas2'"));assert.ok(r.includes('|pueblo|nidal|balneario)'));assert.ok(r.includes('|yemas|yemas2|'));
});
test('Yemas 2: los diales puestos antes de armar la Alborada también sirven',async()=>{
 const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),{Direccion}=await import(D+'direccion.js'),s=new F.Solidos(M.construye().cajas);
 const Q=new Direccion({solidos:s,caminos:new F.Caminos(s,M.LIMITES,{}),semilla:42}),E=Q.E;E.luz=1;E.di=[...E.cod];E.pz={bocina:2,diapason:2,sol:3};Q.pide('a',1,'mesa');assert.equal(E.paso,5);
});
