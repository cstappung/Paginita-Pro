/* Chain Reaction: los efectos (cadena-fx.js) y cuándo los pide la pantalla (cadena.js). */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const lee=f=>fs.readFileSync('src/juegos/'+f,'utf8').replace(/^export (default )?/gm,'').replace(/^import .*$/gm,'');
const c={Math,console};vm.createContext(c);
vm.runInContext(lee('cadena-fx.js')+';Object.assign(this,{empuje,gritoDe,calorDe,VEL_ONDA});',c);

test('la onda de la rejilla sale del centro, viaja y se apaga',()=>{
 const {empuje,VEL_ONDA}=c;
 assert.equal(empuje(100,-0.1,20),0,'antes de nacer no empuja');
 assert.equal(empuje(100,2,20),0,'y al final no queda nada');
 for(const t of [0.1,0.3,0.6]){const cresta=empuje(VEL_ONDA*t,t,20);
  assert.ok(cresta>empuje(VEL_ONDA*t+200,t,20)&&cresta>empuje(Math.max(0,VEL_ONDA*t-200),t,20),'lo más alto va en el frente');}
 assert.ok(empuje(VEL_ONDA*0.1,0.1,20)>empuje(VEL_ONDA*0.6,0.6,20));
 assert.ok(empuje(VEL_ONDA*0.95,0.95,58)<3,'cuando se deja de pintar ya casi no dobla: no hay salto');
});

test('el grito y el calor suben con la cadena y nunca bajan',()=>{
 const vistos=[];for(let n=1;n<=40;n++){const g=c.gritoDe(n);if(vistos.at(-1)!==g)vistos.push(g);assert.ok(c.calorDe(n)>=c.calorDe(n-1)&&c.calorDe(n)<=1);}
 assert.deepEqual(vistos,['¡Boom!','Cadena','¡TREMENDO!','¡BRUTAL!','¡IMPARABLE!','¡DEVASTADOR!','¡SUPERNOVA!']);
});

/* La jugada contada con un `fx` de mentira que solo apunta lo que le piden. */
async function cuenta(est,oculta=false){
 const s=fs.readFileSync('src/juegos/cadena.js','utf8'),pide=[],tableros=[];
 const fx=new Proxy({centro:()=>[0,0],distancia:()=>0,saltos:(e)=>e},{get:(o,k)=>o[k]||((...a)=>{pide.push([k,...a]);return Promise.resolve();})});
 const x={fx,est,uid:'b',gen:0,pendiente:-1,animando:false,muerto:false,MAX_ONDAS:60,document:{hidden:oculta},ctx:{listo:()=>pide.push(['listo'])},
  host:{querySelectorAll:()=>[]},corta(){},pintaTab:t=>tableros.push(t),marcaUlt(){},tiñe(){},pinta(){},colorDe:u=>u,nombreDe:u=>u,espera:()=>Promise.resolve(),suena(){},combo(){},calor(){},grita(){},aviso(){},calorDe:()=>0,Math,Set,Promise};
 vm.createContext(x);
 vm.runInContext(lee('motor.js').slice(lee('motor.js').indexOf('const CR_MALLAS'),lee('motor.js').indexOf('function redCadena'))+s.slice(s.indexOf('  async function remate('),s.indexOf('  /* ---------- el resto de la pantalla'))+';this.crPon=crPon;this.anima=anima;',x);
 const {antes,i}=est.ultima,r=x.crPon(antes,i,'a',2,3,new Set(['b']));
 est.tab=r.tab;est.ultima.ondas=r.ondas;
 await x.anima(est.ultima);
 return {pide:pide.map(p=>p[0]),todo:pide,tableros,final:r.tab};
}
const N=null,o=(u,n)=>({u,n});
const sala=(antes,extra)=>({filas:2,cols:3,fase:'jugando',ganador:null,motivo:'',turno:'b',jugadores:[{uid:'a'},{uid:'b'}],ultima:{uid:'a',i:0,antes,caen:[]},...extra});

test('una jugada con cadena: cae, carga, estalla, conquista y termina en el tablero del motor',async()=>{
 const r=await cuenta(sala([o('a',1),o('b',1),N,N,N,o('b',1)]));
 assert.deepEqual(r.pide.filter(k=>['cae','carga','estalla','conquista','listo'].includes(k)),['cae','carga','estalla','conquista','listo']);
 assert.ok(!r.pide.includes('supernova'),'sin ganador no hay remate');
 assert.deepEqual(JSON.stringify(r.tableros.at(-1)),JSON.stringify(r.final));
});

test('la que gana lleva remate antes del aviso; sin cadena o con la pestaña detrás, no',async()=>{
 const fin={fase:'fin',ganador:'a',motivo:'reaccion',turno:''};
 const r=await cuenta(sala([o('a',1),o('b',1),N,N,N,N],fin));
 const a=r.pide.indexOf('implosion'),b=r.pide.indexOf('supernova'),z=r.pide.indexOf('listo');
 assert.ok(a>0&&b>a&&z>b,'el cartel espera al remate');
 const sin=await cuenta(sala([N,N,N,N,N,o('b',1)]));
 assert.ok(!sin.pide.includes('carga')&&!sin.pide.includes('estalla'));
 const det=await cuenta(sala([o('a',1),o('b',1),N,N,N,N],fin),true);
 assert.ok(!det.pide.includes('supernova')&&det.pide.at(-1)==='listo');
});
