// La horda de Yemas 2 sin pantalla: que todos lleguen, que nadie se atasque y
// que lo que viaja por la red quepa.
const {test}=require('node:test'),assert=require('node:assert/strict'),D='../../juegos/yemas2/js/';
const j=(x,y,z,uid='a')=>({uid,x,y,z,pie:true});
async function caso(abre,J,ronda,seg,mata=true){
 const M=await import(D+'mapa.js'),F=await import(D+'fisica.js'),{Enjambre}=await import(D+'zombis.js'),{estadoVacio}=await import(D+'estado.js');
 let sem=7;const azar=()=>(sem=(sem*16807)%2147483647)/2147483647,s=new F.Solidos(M.construye().cajas),c=new F.Caminos(s,M.LIMITES,{}),E=estadoVacio();
 for(const p of abre==='todas'?M.PUERTAS.map(p=>p.id):abre){E.ab.add(p);s.abre(p)}
 const h=new Enjambre({solidos:s,caminos:c,E,azar,avisa(){}});h.empieza(ronda,J.length);let t=0,max=0,rec=0,cerca=99;
 for(;t<seg;t+=1/30){h.paso(1/30,J);rec+=h.l.filter(z=>z.fuera).length;h.recicla();max=Math.max(max,h.vivos());
  for(const z of h.l){assert.ok(Number.isFinite(z.x+z.y+z.z),'posición rota');if(z.est==='ataca')for(const p of J)if(Math.abs(p.y-z.y)<1)cerca=Math.min(cerca,Math.hypot(p.x-z.x,p.z-z.z))}
  if(mata)for(const z of h.l)if(z.est==='ataca'&&z.p>.6)h.golpea(z.id,1e9,'n','a');
  if(mata&&!h.quedan&&!h.vivos())break}
 return{fin:!h.quedan&&!h.vivos(),t,max,rec,cerca,h};
}

test('la primera ronda y la de cuatro jugadores se pueden terminar',async()=>{
 const a=await caso([],[j(0,0,25)],1,200);assert.ok(a.fin);
 const b=await caso([],[j(0,0,25),j(5,0,20,'b'),j(-8,0,30,'c'),j(9,0,31,'d')],8,300);assert.ok(b.fin);assert.ok(b.max<=24);
});
for(const [n,x,y,z] of [['el galpón',-25,0,17],['la incubadora por arriba',9,3.6,-18.5],['la cámara fría',-23,0,-8],['las máquinas',25,0,-5],['el laboratorio',4,0,-28],['el silo',20,0,-33]])
 test('la horda llega hasta '+n+' y no se atasca',async()=>{const r=await caso('todas',[j(x,y,z)],14,400);assert.ok(r.fin,'quedaron zombis sin llegar');assert.ok(r.rec<6,r.rec+' atascos')});
test('con 24 vivos el estado de la red cabe, y nadie se mete encima del jugador',async()=>{
 const r=await caso('todas',[j(0,0,-3),j(20,0,-5,'b')],20,40,false);assert.equal(r.max,24);assert.ok(JSON.stringify(r.h.cierra()).length<2200);assert.ok(r.cerca>.55,'a '+r.cerca.toFixed(2)+' m de la cámara');
});
