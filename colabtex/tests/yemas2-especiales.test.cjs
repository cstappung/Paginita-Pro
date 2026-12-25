// Los enemigos con maña de Yemas 2 y lo que hace justa la dificultad: el
// avestruz que embiste y se estrella, el hinchado que se infla, el escupidor,
// los corredores de las primeras rondas y el respiro entre mordidas.
const {test}=require('node:test'),assert=require('node:assert/strict'),D='../../juegos/yemas2/js/';
async function horda(sem=7,abre='todas'){
 const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),Z=await import(D+'zombis.js'),{estadoVacio}=await import(D+'estado.js');
 const azar=()=>(sem=(sem*16807)%2147483647)/2147483647,s=new F.Solidos(M.construye().cajas),c=new F.Caminos(s,M.LIMITES,{}),E=estadoVacio(),ev=[];
 for(const p of abre==='todas'?M.PUERTAS.map(p=>p.id):abre){E.ab.add(p);s.abre(p)}
 const h=new Z.Enjambre({solidos:s,caminos:c,E,azar,avisa:e=>ev.push(e)});return{h,ev,Z,M,s};
}
const J=(x,z,y=0,uid='a')=>({uid,x,y,z,pie:true}),corre=(h,seg,l,f)=>{for(let t=0;t<seg;t+=1/60){h.paso(1/60,l);if(f?.()===false)return t}return seg};

test('rodeado, entre todos no muerden más seguido que el respiro',async()=>{
 const {h,ev,Z}=await horda();h.ronda=5;for(let i=0;i<9;i++)h.nuevo('polluelo',Math.sin(i*.7),0,24+Math.cos(i*.7));let t=0;const l=[J(0,24)],m=[];
 corre(h,4,l,()=>{t+=1/60;for(const e of ev.splice(0))if(e[0]==='b')m.push([t,e[2]])});
 assert.ok(m.length>4,'algo muerden');for(let i=1;i<m.length;i++)assert.ok(m[i][0]-m[i-1][0]>Z.GRACIA-.02,'dos mordidas juntas');
 assert.ok(m.filter(q=>q[0]<m[0][0]+1).reduce((s,q)=>s+q[1],0)<=75,'en el primer segundo queda tiempo de reaccionar');
});

test('el avestruz avisa, embiste derecho y contra un muro queda vendido',async()=>{
 const {h,ev}=await horda();h.ronda=8;const z=h.nuevo('avestruz',0,0,17),l=[J(0,30)],vio=new Set();
 corre(h,12,l,()=>{vio.add(z.est);if(z.est==='carga'&&z.p>.8)l[0].x=5;return z.est!=='aturde'});
 assert.deepEqual([...vio].filter(e=>e!=='ataca'&&e!=='anda'),['carga','embiste','aturde']);assert.ok(!ev.some(e=>e[0]==='b'),'el que se corre a tiempo no recibe');assert.ok(ev.some(e=>e[0]==='c'),'suena el choque');
 const a=z.hp;h.golpea(z.id,100,'n','a');assert.equal(a-z.hp,200,'aturdido duele el doble y sin coraza');
 corre(h,4,l,()=>z.est!=='anda');assert.equal(z.est,'anda','se recupera');const b=z.hp;h.golpea(z.id,100,'n','a');assert.equal(Math.round(b-z.hp),35);
});
test('el avestruz le pega una sola vez a quien no se mueve y arrolla a los suyos',async()=>{
 const {h,ev}=await horda();h.ronda=8;const z=h.nuevo('avestruz',0,0,16),l=[J(0,25)];corre(h,10,l,()=>z.est!=='embiste');const p=h.nuevo('podrido',z.x+z.ex*2,0,z.z+z.ez*2,{vel:0});
 corre(h,3,l,()=>z.est==='embiste');assert.equal(ev.filter(e=>e[0]==='b'&&e[2]===60).length,1);assert.equal(p.est,'muere');
});

test('el hinchado se infla antes de reventar, da tiempo de correr y se lleva a los vecinos',async()=>{
 const {h,ev}=await horda();h.ronda=6;const z=h.nuevo('hinchado',0,0,20),v=h.nuevo('podrido',1.8,0,20,{vel:0}),l=[J(0,25)];let t=0;
 corre(h,15,l,()=>z.est!=='carga');assert.equal(z.est,'carga');corre(h,5,l,()=>{t+=1/60;return z.est==='carga'});assert.ok(t>.8,'avisa '+t.toFixed(2)+' s');assert.equal(ev.filter(e=>e[0]==='x').length,1);
 const o=await horda();o.h.ronda=6;const a=o.h.nuevo('hinchado',0,0,20),b=o.h.nuevo('podrido',1.5,0,20),c=o.h.nuevo('podrido',6,0,20);o.h.golpea(a.id,1e9,'n','yo');
 assert.equal(b.est,'muere');assert.equal(c.est,'anda');assert.ok(o.ev.some(e=>e[0]==='k'&&e[3]===b.id&&e[1]==='yo'),'los vecinos cuentan para quien lo reventó');void v;
});

test('el escupidor acierta al que se queda quieto, se esquiva andando y después se acerca',async()=>{
 const tira=async(mueve)=>{const {h,ev}=await horda();h.ronda=7;const z=h.nuevo('escupidor',0,0,16),l=[J(0,25)];let n=0;corre(h,9,l,()=>{if(mueve&&z.est==='escupe'&&z.p>.5||mueve&&h.gargajos.length)l[0].x=Math.min(6,l[0].x+4.7/60);n+=ev.splice(0).filter(e=>e[0]==='b'&&e[2]===25).length;return !z.salivas||z.est==='escupe'||h.gargajos.length>0});return n};
 assert.ok(await tira(false)>=1,'al quieto le llega');assert.equal(await tira(true),0,'andando de lado se esquiva');
 const {h}=await horda();h.ronda=7;const z=h.nuevo('escupidor',0,0,15),l=[J(0,25)];corre(h,60,l,()=>z.est!=='ataca');assert.equal(z.est,'ataca','no se queda lejos para siempre');assert.equal(z.salivas,3);
});

test('hay corredores en la 2, 3 y 4, y ninguna ronda junta plaga con avestruz',async()=>{
 const {h,Z}=await horda(5,[]);for(const [r,n] of [[1,0],[2,1],[3,3],[4,5]]){h.l=[];h.empieza(r,1);let c=0;const vistos=new Set();corre(h,90,[J(0,25)],()=>{for(const z of h.l)if(!vistos.has(z.id)){vistos.add(z.id);if(z.vel>=4)c++}for(const z of h.l)if(z.ven==null&&z.est!=='sale')h.golpea(z.id,1e9,'n','a');return h.quedan>0||h.vivos()>0});assert.equal(c,n,'ronda '+r)}
 for(let r=1;r<60;r++)assert.ok(!(Z.esPlaga(r)&&Z.esAvestruz(r)),'ronda '+r);
});
for(const [n,x,z] of [['el extremo este',12.1,-18.3],['el medio',0,-18],['junto a la bebida',-11,-18.6]])
 test('la plaga alcanza a quien se para en la pasarela: '+n,async()=>{const {h,ev}=await horda(9);h.empieza(5,1);corre(h,70,[J(x,z,3.6)],()=>!ev.some(e=>e[0]==='b'));assert.ok(ev.some(e=>e[0]==='b'),h.l.map(q=>[q.x,q.y,q.z,q.est].map(v=>v.toFixed?.(1)??v).join()).join(' | '))});

test('los retos: se cumplen, pagan una vez y cada tres regalan',async()=>{
 const {Retos,RETOS,premio}=await import(D+'retos.js'),b={como:'c',dist:20,x:0,z:20,asomado:true};let i=0;const R=new Retos(()=>(i=(i+.37)%1));
 assert.equal(R.ronda(1,new Set()),null,'la primera va sin reto');const vistos=new Set();
 for(let r=2,h=0;r<40;r++){const q=R.ronda(r,new Set(['recepcion']),{plaga:r%6===5,duros:2});vistos.add(q.id);assert.ok(q.n>=1&&q.n<=16&&q.texto.includes(q.n)&&!/undefined|NaN/.test(q.texto),q.texto);
  const bien={...b,como:{sarten:'m',estallido:'e'}[q.id]||'c',...(q.id==='zona'?{x:0,z:6}:{})};let sale=null;for(let k=0;k<q.n;k++){assert.equal(sale,null);sale=R.baja(bien);R.paso(.1)}assert.ok(sale,q.id);h++;assert.equal(sale.paga,premio(r));assert.equal(sale.regalo,h%3===0);assert.equal(R.baja(bien),null,'no paga dos veces')}
 assert.deepEqual([...vistos].sort(),Object.keys(RETOS).sort());
 R.actual={id:'racha',n:3,van:0,marcas:[]};R.baja(b);R.paso(11);assert.equal(R.actual.van,0,'la racha se enfría');R.actual={id:'ileso',n:5,van:3,marcas:[]};R.herido();assert.equal(R.actual.van,0);
 R.actual={id:'lejos',n:2,van:0,marcas:[]};R.baja({...b,dist:5});assert.equal(R.actual.van,0);
});

test('muerden de a tres: el resto espera un paso más atrás y entra cuando hay lugar',async()=>{
 const {h}=await horda();h.ronda=8;for(let i=0;i<8;i++)h.nuevo('podrido',(i-3.5)*.9,0,19);const l=[J(0,25)];corre(h,8,l);let mas=0;
 const lejos=()=>h.l.filter(z=>z.est!=='muere').map(z=>Math.hypot(z.x-l[0].x,z.z-l[0].z)).sort((a,b)=>a-b);
 corre(h,4,l,()=>{mas=Math.max(mas,h.l.filter(z=>z.est==='ataca').length)});assert.ok(mas>=2&&mas<=3,'muerden '+mas);assert.ok(lejos()[5]>1.5,'los de atrás dejan ver: '+lejos().map(d=>d.toFixed(1)));
 for(const z of h.l.filter(z=>z.est==='ataca'))h.golpea(z.id,1e9,'n','a');let entra=0;corre(h,3,l,()=>{entra=Math.max(entra,h.l.filter(z=>z.est==='ataca').length)});assert.ok(entra>=2,'los que esperaban toman el lugar');
});
test('levantarse bota a los que estaban encima y da un respiro, sin mover a La Clueca',async()=>{
 const {h}=await horda();h.ronda=8;const p=[0,1,2,3].map(i=>h.nuevo('podrido',Math.sin(i*1.6),0,24+Math.cos(i*1.6))),f=h.nuevo('podrido',0,0,14),c=h.nuevo('clueca',2,0,24),x=c.x;
 h.aparto(0,0,24);for(const z of p){assert.equal(z.est,'aturde');assert.ok(Math.hypot(z.x,z.z-24)>2,'quedó lejos')}assert.equal(f.est,'anda');assert.notEqual(c.est,'aturde');assert.equal(c.x,x);
 const l=[J(0,24)];let t=0;corre(h,6,l,()=>{t+=1/60;return !h.l.some(z=>z.est==='ataca'&&z.tipo==='podrido')});assert.ok(t>1.8,'respiro de '+t.toFixed(1)+' s');
});
test('el casco se lleva el primer tiro a la cabeza desde la ronda 4',async()=>{
 const {h,Z}=await horda();h.ronda=5;let a,b;for(let i=0;i<60&&!(a&&b);i++){const z=h.nuevo('podrido',0,0,20);if(Z.conCasco(z.id))a||=z;else b||=z}
 const da=z=>{const v=z.hp;h.golpea(z.id,100,'c','yo');return Math.round(v-z.hp)};assert.equal(da(a),35);assert.equal(da(a),100);assert.equal(da(b),100);
 h.ronda=2;const c=h.l.find(z=>z!==a&&Z.conCasco(z.id)&&!z.pelado)||h.l.at(-1);if(Z.conCasco(c.id)){c.hp=1e4;assert.equal(da(c),100)}
});
