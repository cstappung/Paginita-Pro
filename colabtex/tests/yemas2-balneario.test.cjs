// Balneario Cáscara Brava (Yemas 2) sin pantalla: se llega a todo caminando y
// ninguna cosa está metida en otra ni en un muro.
const {test}=require('node:test'),assert=require('node:assert/strict'),D='../../juegos/yemas2/js/';
const carga=async()=>{const M=await import(D+'mapa.js'),F=await import(D+'fisica.js');M.usaMapa('balneario');const {cajas,pisos}=M.construye(),s=new F.Solidos(cajas);return{M,s,cajas,pisos,k:new F.Caminos(s,M.LIMITES)}};
const llega=(k,x,z,y=0,r=1.6)=>{let d=1e9;for(let i=0;i<k.n;i++)if(Math.hypot(k.X[i]-x,k.Z[i]-z)<r&&Math.abs(k.Y[i]-y)<.7)d=Math.min(d,k.dist[i]);return d<1e9};
const frente=c=>{const g=c.giro??0;return[c.x+[0,1,0,-1][g]*1.25,c.z+[1,0,-1,0][g]*1.25]};
const centro={terminal:[0,41],mercado:[33,38.4],hotel:[-24,40],costanera:[4,19],juegos:[33,14],termas:[-22,11],playa:[-30,-9],muelle:[0,-20],casa:[28,-6],faro:[28,-44],rueda:[0,-52],astillero:[-28,-43]};

test('cada puerta abre justo lo que dice, y con todas abiertas se llega a todo',async()=>{
 const {M,s,k}=await carga(),ini=[{x:0,y:0,z:44}],malo=[];
 const vivas=ab=>{const z=M.zonasActivas(ab);k.inunda(ini);for(const[q,[x,w]]of Object.entries(centro))assert.equal(llega(k,x,w,M.ZONAS[q].y||0,1.2),z.has(q),`${q} con ${[...ab].join(' ')||'todo cerrado'}`)};
 const ab=new Set();vivas(ab);for(const p of ['arco','bajada','botes','molinete','puente','roquerio','terror','trastienda'])  {ab.add(p);s.abre(p);vivas(ab)}
 for(const p of M.PUERTAS){ab.add(p.id);s.abre(p.id)}vivas(ab);
 const ve=(q,x,z,y,r)=>{if(!llega(k,x,z,y,r))malo.push(q)};
 M.VENTANAS.forEach(v=>ve('ventana de '+v.zona+' '+v.x+','+v.z,v.ix,v.iz,v.b,.8));M.BROTES.forEach(v=>ve('brote de '+v.zona+' '+v.x+','+v.z,v.x,v.z,v.y||0,.6));
 for(const[q,l]of Object.entries({bebida:M.MAQUINAS,caja:M.CAJAS,pared:M.PARED,palanca:M.TRAMPAS.map(t=>t.palanca),fijo:[M.PRENSA,M.LUZ,M.FARO,M.GARRA,M.CHALECO,M.MUNICION],canon:M.CANONES}))l.forEach((c,i)=>ve(`${q} ${c.id||i} ${c.x},${c.z}`,...frente(c),c.y||0,.75));
 M.NOTAS.forEach((c,i)=>ve('nota '+i,c.x,c.z,0,1.9));M.LENTES.forEach((c,i)=>ve('lente '+i,c.x,c.z,[4.2,-1.3,0][i],1.7));M.CANONES.forEach((c,i)=>ve('aterrizaje '+i,c.a.x,c.a.z,c.a.y,.5));M.INICIO.forEach((c,i)=>ve('inicio '+i,c[0],c[1],0,.5));ve('jefe',M.JEFE.x,M.JEFE.z,0,.6);
 assert.deepEqual(malo,[]);
});

test('ninguna cosa está metida en otra ni en un muro',async()=>{
 const {M,cajas}=await carga(),caja=(n,c,w,h,d)=>{const g=(c.giro||0)%2;if(g)[w,d]=[d,w];return{n:n+' en '+c.x+','+c.z,x0:c.x-w/2,x1:c.x+w/2,z0:c.z-d/2,z1:c.z+d/2,y0:c.y||0,y1:(c.y||0)+h}},malo=[];
 const l=[...M.COSAS.filter(c=>!c.oculto).map(c=>{const q=M.cajaDe(c);return{...q,y1:Math.max(q.y1,q.y0+1),n:c.tipo+' en '+c.x+','+c.z}}),...M.MAQUINAS.map(m=>caja('bebida '+m.id,m,1.1,2,1.1)),...M.CAJAS.map((m,i)=>caja('caja '+i,m,2.1,.7,.9)),
  caja('prensa',M.PRENSA,2,2.2,1.4),caja('garra',M.GARRA,1.3,2.1,1.2),caja('chaleco',M.CHALECO,1.5,1.9,.7),caja('municion',M.MUNICION,1.8,1.3,.9),...M.CANONES.map((c,i)=>caja('canon '+i,c,1.7,1.9,2.6)),
  // Donde se compra un arma no puede haber un mueble delante, ni frente a una puerta.
  ...M.PARED.map(p=>{const[x,z]=frente(p);return caja('frente de '+p.id,{x,z},.8,1.6,.8)}),...M.PUERTAS.map(p=>caja('paso '+p.id,p,p.ancho,2,2.4)),...M.VENTANAS.map(v=>caja('ventana',{x:v.ix,z:v.iz,y:v.b},.9,1.6,.9)),...M.BROTES.map(v=>caja('brote',v,.8,1.4,.8))];
 const choca=(a,b,m=0)=>a.x0+m<b.x1&&a.x1-m>b.x0&&a.z0+m<b.z1&&a.z1-m>b.z0&&a.y0+m<b.y1&&a.y1>b.y0+m;
 l.forEach((a,i)=>{for(const b of l.slice(i+1))if(choca(a,b,.01))malo.push(a.n+' choca con '+b.n);if(!/^paso|^frente/.test(a.n))for(const c of cajas)if(c.mat&&c.mat!=='tierra'&&!c.piso&&choca(a,c,.06))malo.push(a.n+' está dentro de '+c.mat+' '+[c.x0,c.z0,c.x1,c.z1].map(n=>n.toFixed(1)))});
 assert.deepEqual(malo,[]);
});

test('lo que se usa está apoyado: notas y botellas en una superficie, armas de pared en un muro',async()=>{
 const {M,cajas}=await carga(),malo=[],firmes=cajas.filter(c=>!c.soloJugador);
 const apoyo=(x,y,z,m)=>firmes.some(c=>x>c.x0-.02&&x<c.x1+.02&&z>c.z0-.02&&z<c.z1+.02&&Math.abs(c.y1-y)<m);
 M.NOTAS.forEach((n,i)=>{if(!apoyo(n.x,n.y,n.z,.12))malo.push('nota '+i)});
 M.PARED.forEach(p=>{const g=p.giro,x=p.x-[0,1,0,-1][g]*.15,z=p.z-[1,0,-1,0][g]*.15;if(!firmes.some(c=>x>c.x0-.1&&x<c.x1+.1&&z>c.z0-.1&&z<c.z1+.1&&c.y0<1.3&&c.y1>1.6))malo.push(`${p.id} ${p.x},${p.z}`)});
 assert.deepEqual(malo,[]);
});

test('ningún tope invisible del primer piso del hotel sale por el piso de arriba',async()=>{
 const {M,cajas}=await carga(),y=M.ZONAS.hotel&&4.2;
 const malo=cajas.filter(c=>c.soloJugador&&c.invisible&&c.mat!=='baranda'&&!c.baranda&&c.y0<y-.35&&c.y1>y+.1&&c.x0>-50&&c.x1<=-34&&c.z0>22.2&&c.z1<49.8);
 assert.deepEqual(malo,[]);
});
