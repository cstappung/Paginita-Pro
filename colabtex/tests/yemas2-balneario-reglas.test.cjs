// Balneario Cáscara Brava (Yemas 2), las reglas: la Prensa sin misión, el faro
// completo, la misión secreta de la Centella y lo que hacen las dos armas nuevas.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),D='../../juegos/yemas2/js/';
async function arma(sem=7,mapa='balneario'){
 const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),R=await import(D+'direccion.js'),Z=await import(D+'zombis.js'),A=await import(D+'arsenal.js');M.usaMapa(mapa);
 const azar=()=>(sem=(sem*16807)%2147483647)/2147483647,s=new F.Solidos(M.construye().cajas),c=new F.Caminos(s,M.LIMITES,{}),q=new R.Direccion({solidos:s,caminos:c,azar,semilla:42}),E=q.E;
 let n=0;const pide=(que)=>{const a=q.ev.length;q.pide('a',++n,que);const e=q.ev.slice(a).findLast(e=>e[1]==='ok'||e[1]==='no');return e?e[1]:null};
 return{M,R,Z,A,q,E,s,c,pide,hitos:()=>q.ev.filter(e=>e[1]==='h').map(e=>e[2])};
}
const J=(x,z,y=0,uid='a')=>({uid,x,y,z,pie:true}),anda=(q,seg,l,f)=>{for(let t=0;t<seg;t+=1/30){q.paso(1/30,l);if(f?.()===false)return t}return seg};
const abre=(q)=>q.M.PUERTAS.forEach(p=>{q.E.ab.add(p.id);q.s.abre(p.id)});

test('la Prensa del balneario funciona desde el principio, sin luz ni misión, y tiene tres niveles',async()=>{
 const g=await arma(),{q,E,pide}=g;assert.equal(E.luz,0);
 for(const n of [1,2,3]){assert.equal(pide('prensa:poche:'+n),'ok');anda(q,g.R.PRENSA_TARDA+.2,[J(0,44)]);assert.equal(E.pr.f,2);assert.equal(pide('saca'),'ok')}
 assert.equal(pide('prensa:poche:4'),'no');
 const d=[0,1,2,3].map(n=>g.A.datos('poche',n).danio);assert.ok(d[0]<d[1]&&d[1]<d[2]&&d[2]<d[3],'cada nivel pega más: '+d);
 const h=await arma(7,'nidal');assert.equal(h.pide('prensa:poche:1'),'no','en El Nidal hay que ganársela');
});

test('la caja da la Burbujera solo en el balneario, y la Centella nunca',async()=>{
 let g=await arma();assert.ok(g.R.deCaja().burbujera>0);assert.ok(!('centella' in g.R.deCaja()));
 g=await arma(7,'nidal');assert.ok(!('burbujera' in g.R.deCaja())&&!('centella' in g.R.deCaja()));
 for(const id of ['burbujera','centella']){const a=g.A.ARSENAL[id];assert.ok(a&&a.mejorada,id);assert.equal(Object.values(g.A.ARSENAL).filter(b=>b.n===a.n).length,1,'número propio: viaja por la red')}
});

// Las pruebas de cada lente, las tres canciones, el tentáculo y todo lo que viene después están en yemas2-marea.test.cjs.
test('el faro: tres lentes, aguantar cerca, el Almirante, y la sirena pide la Centella',async()=>{
 const g=await arma(),{q,E,pide,M}=g;abre(g);assert.equal(pide('faro'),'no');assert.equal(pide('luz'),'ok');assert.equal(pide('lente:0'),'no','cada una tiene su prueba');
 E.le=[1,1,1];assert.equal(pide('lente:0'),'no');assert.equal(pide('faro'),'ok');assert.equal(E.fa.f,1);
 const lejos=[J(0,44)];anda(q,3,lejos);assert.equal(E.fa.t,M.FARO.dura,'sin nadie cerca no se calienta');
 const cerca=[J(M.FARO.x,M.FARO.z+1.4)];anda(q,M.FARO.dura+30,cerca,()=>E.paso<4&&q.fase!=='jefe'?true:false);
 assert.equal(q.fase,'jefe');assert.equal(q.h.jefe.tipo,'clueca');q.h.golpea(q.h.jefe.id,1e9,'n','a');assert.equal(E.paso,8);
 assert.equal(pide('sirena'),'no','muda sin la Centella');E.mi.m=1;assert.equal(pide('sirena'),'ok');assert.equal(E.alba,0,'todavía falta devolver el huevito');
});

test('la misión secreta: botellas antes que campanas, y viaja entera a los demás',async()=>{
 const g=await arma(),{E,pide,M,hitos}=g,m=E.mi;abre(g);assert.match(m.o,/^[0-3]{3}$/);
 pide('campana:'+m.o[0]);assert.equal(m.k,0,'antes de las botellas las campanas solo suenan');
 M.BOTELLAS.forEach((b,i)=>assert.equal(pide('botella:'+i),'ok'));assert.equal(pide('botella:1'),'no');assert.ok(hitos().includes('botellas'));
 pide('campana:'+m.o[0]);assert.equal(m.k,1);for(const x of ['clava','banco','arpon'])assert.equal(pide(x),'no',x+' antes de tiempo');
 const {cierraEstado,abreEstado}=await import(D+"estado.js"),v=abreEstado(JSON.parse(JSON.stringify(cierraEstado(E))));assert.deepEqual(v.mi,m);assert.deepEqual(v.mq,E.mq);
});

test('la misión secreta no existe en El Nidal',async()=>{const g=await arma(7,'nidal');for(const x of ['botella:0','campana:0','arpon','clava','banco','sirena','faro','lente:0'])assert.notEqual(g.pide(x),'ok',x)});

test('la burbuja encierra, flota sin morder, y revienta sola, al tocarla o de un tiro',async()=>{
 const g=await arma(),{q}=g,h=q.h;abre(g);h.ronda=12;const l=[J(0,-10)],ev=[];h.avisa=e=>ev.push(e);
 const z=h.nuevo('podrido',0,0,-16);h.golpea(z.id,1,'b','a');assert.equal(z.est,'burbuja');const y=z.y;for(let i=0;i<30;i++)h.paso(1/30,l);assert.ok(z.y>y+.5,'sube');assert.ok(!ev.some(e=>e[0]==='b'));
 for(let i=0;i<90&&z.est==='burbuja';i++)h.paso(1/30,l);assert.equal(z.est,'muere');assert.ok(ev.some(e=>e[0]==='w'),'avisa el reventón');
 const a=h.nuevo('hinchado',3,0,-20);h.golpea(a.id,1,'b','a');h.golpea(a.id,1,'n','a');assert.equal(a.est,'muere','un tiro la revienta');
 const c=h.nuevo('escupidor',-3,0,-20);h.golpea(c.id,1,'b','a');h.paso(1/30,[J(-3,-20)]);assert.equal(c.est,'muere','tocarla también');
 const j=h.nuevo('clueca',0,0,-24,{hp:1e5});h.golpea(j.id,100,'b','a');assert.notEqual(j.est,'burbuja','el Almirante no cabe');
});

test('las boyas alumbran el orden y después callan un rato',async()=>{
 const src=fs.readFileSync('../juegos/yemas2/js/balneario/secreto.js','utf8'),f=src.match(/export const NOTA_BOYA[^\n]+\n[^\n]*export function boyaPrendida[^\n]+/)[0].replace(/export /g,'');
 const boya=new Function(f+';return boyaPrendida')(),v=[];for(let t=0;t<5.2;t+=.05){const k=boya(t,'2031');if(k!==v.at(-1))v.push(k)}
 assert.deepEqual(v.filter(k=>k>=0),[2,0,3,1]);assert.equal(v.at(-1),-1);
});
