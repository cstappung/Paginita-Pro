// El Nidal (Yemas 2) sin pantalla: a todo lo que se usa se puede llegar
// caminando, y ninguna cosa está metida en otra ni en un muro.
const {test}=require('node:test'),assert=require('node:assert/strict'),D='../../juegos/yemas2/js/';
const carga=async()=>{const M=await import(D+'mapa.js'),F=await import(D+'fisica.js');const {cajas}=M.construye(),s=new F.Solidos(cajas);return{M,s,cajas,k:new F.Caminos(s,M.LIMITES)}};
const llega=(k,x,z,y=0,r=1.6)=>{let d=1e9;for(let i=0;i<k.n;i++)if(Math.hypot(k.X[i]-x,k.Z[i]-z)<r&&Math.abs(k.Y[i]-y)<.7)d=Math.min(d,k.dist[i]);return d<1e9};

test('con las puertas cerradas nadie sale del patio, y abiertas se llega a todo',async()=>{
 const {M,s,k}=await carga();k.inunda([{x:0,y:0,z:27}]);
 assert.ok(llega(k,0,16),'el patio');assert.ok(!llega(k,0,-3),'la incubadora está cerrada');assert.ok(!llega(k,M.PRENSA.x,M.PRENSA.z,0,2),'el silo está cerrado');
 for(const p of M.PUERTAS)if(p.id!=='silo')s.abre(p.id);k.inunda([{x:0,y:0,z:27}]);
 assert.ok(!llega(k,M.SILO.x,M.SILO.z,0,.8),'el silo no se compra: lo abren los calentadores');
 s.abre('silo');k.inunda([{x:0,y:0,z:27}]);
 for(const v of M.VENTANAS)assert.ok(llega(k,v.ix,v.iz,0,.8),'ventana de '+v.zona+' en '+v.x+','+v.z);
 for(const v of M.BROTES)assert.ok(llega(k,v.x,v.z,0,.6),'brote de '+v.zona);
 const frente={maquina:M.MAQUINAS,caja:M.CAJAS,pared:M.PARED,calentador:M.CALENTADORES,nido:M.NIDOS,dial:M.DIALES,palanca:M.TRAMPAS.map(t=>t.palanca),fijo:[M.PRENSA,M.LUZ,M.MESA]};
 for(const [q,l] of Object.entries(frente))l.forEach((c,i)=>{const g=c.giro??0;assert.ok(llega(k,c.x+[0,1,0,-1][g]*1.2,c.z+[1,0,-1,0][g]*1.2,c.y>4?3.6:c.y||0,.7),`${q} ${c.id||i}`)});
 M.NOTAS.forEach((c,i)=>assert.ok(llega(k,c.x,c.z,0,1.9),'nota '+i));
 M.GALLINITAS.forEach((c,i)=>assert.ok(llega(k,c.x,c.z,c.y>4?3.6:0,2),'gallinita '+i));
 M.FRASCOS.forEach((c,i)=>assert.ok(llega(k,c.x,c.z,0,2),'frasco '+i));
});

test('ningún mueble está metido en otro ni en un muro',async()=>{
 const {M,cajas}=await carga(),caja=(n,c,w,h,d)=>({n,x0:c.x-w,x1:c.x+w,z0:c.z-d,z1:c.z+d,y0:c.y||0,y1:(c.y||0)+h});
 const l=[...M.COSAS.filter(c=>!c.oculto&&M.TAM[c.tipo][1]).map(c=>({...M.cajaDe(c),n:c.tipo+' en '+c.x+','+c.z})),
  ...M.MAQUINAS.map(m=>caja('bebida '+m.id,m,.55,2,.55)),...M.CAJAS.map((m,i)=>m.giro%2?caja('caja '+i,m,.45,.7,1.05):caja('caja '+i,m,1.05,.7,.45)),
  ...M.CALENTADORES.map((c,i)=>caja('calentador '+i,c,.4,1.5,.4)),...M.NIDOS.map((c,i)=>caja('nido '+i,c,.6,.5,.6)),caja('mesa',M.MESA,1.1,1,.5)];
 const choca=(a,b,m=0)=>a.x0+m<b.x1&&a.x1-m>b.x0&&a.z0+m<b.z1&&a.z1-m>b.z0&&a.y0+m<b.y1&&a.y1>b.y0;
 l.forEach((a,i)=>{for(const b of l.slice(i+1))assert.ok(!choca(a,b),a.n+' choca con '+b.n);for(const c of cajas)if(c.mat&&c.mat!=='tierra')assert.ok(!choca(a,c,.05),a.n+' está dentro de un muro')});
});

test('las compras cuestan lo que dice el manual y todas las armas de la pared existen',async()=>{
 const {M}=await carga(),{ARSENAL}=await import(D+'arsenal.js');
 for(const p of M.PARED)if(p.id!=='duro')assert.ok(ARSENAL[p.id],p.id);
 assert.deepEqual([M.COSTO_CAJA,M.COSTO_PRENSA],[950,5000]);
 for(const p of M.PUERTAS)if(p.id!=='silo')assert.ok(p.costo>=750&&p.costo<=1500,p.id);
 assert.equal(new Set(Object.values(ARSENAL).map(a=>a.n)).size,Object.keys(ARSENAL).length,'cada arma tiene su número en la red');
});
