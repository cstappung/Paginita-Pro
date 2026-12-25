/* ¡Canta, Pollo!: el motor (juegos/cantapollo/js/motor.js), los casos, los
   bots, la cara de palo y la conexión en línea con varios marcos. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),esbuild=require('esbuild');
const D=path.join(__dirname,'../../juegos/cantapollo/js');
const M=require(path.join(D,'motor.js')),B=require(path.join(D,'bots.js')),CASOS=require(path.join(D,'casos.js')),Cara=require(path.join(D,'cara.js'));
const lee=f=>fs.readFileSync(path.join(D,f),'utf8');
const sec=(s,i)=>({sem:s*7+i,sal:'x'+i});
const gente=n=>Array.from({length:n},(_,i)=>({uid:'u'+i,nombre:'J'+i}));

/* Una partida entera jugada por los bots, con un reloj de mentira. */
function juega(semilla,n,op={}){
 const js=gente(n),l=[{t:'arranca',uid:'u0',at:1000}],az=M.rng('az'+semilla);let at=1000;
 for(let g=0;g<4000;g++){
  const e=M.reducir(l,js,{semilla,...op});if(e.fase==='fin')return {e,l,js,at};
  at=Math.max(at+400,Math.min(e.ocupado,at+6000));let x=null;
  for(const j of M.baraja(js,az))if((x=B.decide(e,j.uid,sec(semilla,+j.uid[1]),az))){l.push({...x,uid:j.uid,at});break;}
  if(!x){if(at>=e.plazo)l.push({t:'cierra',r:e.R.r,k:e.k,e:e.etapa,uid:'u0',at});else at+=2500;}
 }
 assert.fail('no termina: '+semilla+' con '+n);
}
const semillas=(l,js,s)=>l.concat(js.map((j,i)=>({t:'s',uid:j.uid,...sec(s,i)})));

test('los casos se pueden resolver',()=>{
 assert.ok(CASOS.length>=8);assert.equal(new Set(CASOS.map(c=>c.id)).size,CASOS.length);
 for(const c of CASOS){
  assert.equal(c.cat.length,M.NC);
  for(const k of c.cat){
   assert.equal(k.fichas.length,M.NF,c.id);assert.equal(k.preguntas.length,M.NQ,c.id);
   assert.equal(new Set(k.fichas.map(f=>f.si)).size,M.NF,c.id+': dos fichas responden igual');
   assert.equal(new Set(k.fichas.map(f=>f.i)).size,M.NF,c.id+': dibujo repetido');
   for(let q=0;q<M.NQ;q++){const si=k.fichas.filter(f=>f.si[q]==='1').length;assert.ok(si>=2&&si<=4,c.id+' «'+k.preguntas[q]+'» parte mal: '+si);}
  }
 }
});

test('las escenas duran lo que dice el motor, y todos los sonidos existen',()=>{
 const g=lee('gags.js'),c={};vm.runInNewContext(g.slice(g.indexOf('export const DURA'),g.indexOf('};',g.indexOf('export const DURA'))+2).replace('export const','var'),c);
 for(const [k,v] of Object.entries({...M.GOLPES,...M.MANAS}))assert.equal(Math.round(c.DURA[k]*1000),v.ms,k);
 for(const [k,v] of Object.entries(M.ESCENAS))assert.equal(Math.round(c.DURA[k]*1000),v,k);
 assert.equal(Math.round(c.DURA.intro*1000),M.T.intro);
 for(const k of [...M.IDS,...Object.keys(M.MANAS)])assert.match(g,new RegExp('^\\s*(GAGS\\.)?'+k+'\\b','m'),k+' sin escena');
 const son={document:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){}};son.globalThis=son;son.window=son;vm.runInNewContext(lee('sonido.js'),son);
 const hay=new Set(son.CantaPolloSonido.NOMBRES);assert.ok(hay.size>=90);
 for(const f of ['gags.js','teatro.js','main.js','manos.js'])for(const m of lee(f).matchAll(/\bsuena\(\s*"([\w-]+)"/g))assert.ok(hay.has(m[1]),f+': no existe el sonido '+m[1]);
});

test('la mesa: cada herramienta y cada maña tiene su dibujo, y cada módulo su sello',()=>{
 const i=lee('iconos.js'),h=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../juegos/cantapollo/index.html'),'utf8');
 for(const k of [...M.IDS,...Object.keys(M.MANAS),'charchazo','megafono'])assert.match(i,new RegExp('\\b'+k+': \\['),k+' sin dibujo');
 for(const f of ['main.js','manos.js','iconos.js','gags.js','teatro.js','objetos.js','escena.js','cuerpo.js'])for(const m of lee(f).matchAll(/from "(\.\/[a-z]+\.js)"/g))assert.ok(h.includes('"./js/'+m[1].slice(2)+'":"./js/'+m[1].slice(2)+'?v='),f+': '+m[1]+' no está en el importmap');
});

test('robots: la partida siempre termina, con dos, tres y cuatro, y nadie sale tramposo',()=>{
 let canta=0,rondas=0;
 for(const n of [2,3,4])for(let s=1;s<=25;s++){
  const {e,l,js}=juega(s,n);
  assert.equal(e.rondas.length,n,'todos pasan por la silla');assert.equal(new Set(e.rondas.map(r=>r.pollo)).size,n);
  assert.ok(e.motivo==='canto'||e.motivo==='empate');
  if(e.ganador)assert.equal(e.puntos[e.ganador],Math.max(...Object.values(e.puntos)));
  for(const r of e.rondas){rondas++;if(r.res.gano)canta++;for(const u in r.res.pts)assert.ok(r.res.pts[u]>=0);}
  assert.deepEqual(M.auditar(M.reducir(semillas(l,js,s),js,{semilla:s}),js,null),[]);
 }
 const q=canta/rondas;assert.ok(q>.45&&q<.85,'el pollo canta el '+Math.round(q*100)+' %');
});

test('mentir en algo que no se puede mentir queda a la vista',()=>{
 const {l,js}=juega(3,2);
 const mal=(t,f)=>{const i=l.findIndex(j=>j.t===t);assert.ok(i>=0,t);const k=l.slice(0,i).concat({...l[i],...f(l[i])},l.slice(i+1));return M.auditar(M.reducir(semillas(k,js,3),js,{semilla:3}),js,null).map(x=>x.que);};
 assert.ok(mal('confiesa',j=>({a:(j.a+1)%6})).includes('confesion'));
 const e=M.reducir(semillas(l,js,3),js,{semilla:3});
 assert.deepEqual(M.auditar(e,js.map(j=>({...j,hmazo:'zz'})),()=>'yy').map(x=>x.que).slice(0,2),['semilla','semilla']);
});

/* Una partida puesta en un momento preciso. */
function mesa(n=2,semilla=5){
 const js=gente(n),l=[];let at=1000;
 const est=()=>M.reducir(l,js,{semilla});
 const S={l,js,est,pon(uid,j){const e=est();l.push({uid,at,...(e.R?{r:e.R.r}:{}),...j});return est();},
  espera(ms){at+=ms;return S;},libre(){at=Math.max(at,est().ocupado)+1;return S;},
  cierra(){const e=est();at=Math.max(at,e.plazo)+1;return S.pon('u0',{t:'cierra',k:e.k,e:e.etapa});}};
 S.pon('u0',{t:'arranca'});let e=S.cierra();assert.equal(e.etapa,'pregunta');
 S.pollo=e.R.pollo;S.det=e.R.asker;S.s=M.secretoDe(sec(semilla,+S.pollo[1]),0);S.caso=e.R.caso;S.real=(c,q)=>M.vale(S.caso,c,S.s[c],q);
 return S;
}
const resp=v=>v?'s':'n';

test('una pregunta: se contesta, se duda y se sigue',()=>{
 const S=mesa();let e=S.pon(S.det,{t:'pregunta',c:0,q:0});assert.equal(e.etapa,'respuesta');assert.deepEqual(e.debe,[S.pollo]);
 e=S.pon(S.det,{t:'resp',v:'s',m:0});assert.equal(e.etapa,'respuesta','el detective no contesta por él');
 e=S.pon(S.pollo,{t:'resp',v:resp(S.real(0,0)),m:1});assert.equal(e.etapa,'duda');
 e=S.libre().pon(S.det,{t:'cree'});assert.equal(e.etapa,'pregunta');assert.equal(e.R.turno,1);assert.equal(e.R.resp[0][0].firme,false);
 e=S.libre().pon(S.det,{t:'pregunta',c:0,q:0});assert.equal(e.etapa,'pregunta','no se pregunta dos veces lo mismo');
});

test('¡chamullo!: si mentía se corrige y vale un punto; si no, llega más cerca el abogado',()=>{
 for(const miente of [true,false]){
  const S=mesa();S.pon(S.det,{t:'pregunta',c:1,q:2});S.pon(S.pollo,{t:'resp',v:resp(S.real(1,2)!==miente),m:0});
  let e=S.libre().pon(S.det,{t:'chamullo'});assert.equal(e.etapa,'verifica');
  const j=M.autoPollo(e,S.s);assert.deepEqual([j.t,j.m],['fue',miente]);
  e=S.pon(S.pollo,j);assert.equal(e.R.resp[1][2].v,S.real(1,2));assert.equal(e.R.resp[1][2].firme,true);assert.equal(e.R.chamullos,M.CHAMULLOS-1);
  if(miente){assert.equal(e.R.bien[S.det],1);assert.equal(e.R.ablande,25);}else{assert.equal(e.R.mal[S.det],1);assert.equal(e.R.abogado,40);}
 }
});

test('las herramientas: una vez cada una, solo quien la tiene, y a cien suelta una pista',()=>{
 const S=mesa();let e=S.est();const mano=e.R.manos[S.det];assert.ok(mano.length>=5);
 const g=mano[0];e=S.libre().pon(S.det,{t:'golpe',g});assert.equal(e.R.usados[g],S.det);assert.equal(e.hechos.at(-1).tipo,'golpe');
 const antes=e.hechos.length;e=S.libre().pon(S.det,{t:'golpe',g});assert.equal(e.hechos.length,antes,'ya se usó');
 e=S.libre().pon(S.pollo,{t:'golpe',g:mano[1]});assert.equal(e.hechos.length,antes,'el pollo no se pega solo');
 for(let i=1;i<mano.length&&e.etapa==='pregunta'&&e.R.veto<0;i++)e=S.libre().pon(S.det,{t:'golpe',g:mano[i]});
 assert.ok(e.etapa==='suelta'||e.R.veto>=0,'algo se llenó: '+e.R.ablande+'/'+e.R.abogado);
});

test('charchazos: tres por turno, y con abogado en la pieza, ninguno',()=>{
 const S=mesa();let e;const k=S.est().hechos.length;assert.equal(S.libre().pon(S.pollo,{t:'mana',g:'constructor'}).hechos.length,k);for(let i=0;i<5;i++)e=S.libre().espera(700).pon(S.det,{t:'charchazo'});
 assert.equal(e.R.ch[S.det],M.CHARCHAZOS);assert.equal(e.R.ablande,M.CHARCHAZO.a*M.CHARCHAZOS);
});

test('acusar: con las tres canta, y con dos fallos se libra',()=>{
 let S=mesa();let e=S.pon(S.det,{t:'acusa',a:S.s[0],b:S.s[1],c:S.s[2]});assert.equal(e.etapa,'veredicto');
 e=S.pon(S.pollo,M.autoPollo(e,S.s));assert.equal(e.etapa,'cierre');assert.equal(e.R.res.gano,true);assert.ok(e.puntos[S.det]>=9);assert.equal(e.stats[S.det].resolvio,1);
 S=mesa();for(let i=1;i<=2;i++){e=S.libre().pon(S.det,{t:'acusa',a:(S.s[0]+i)%6,b:S.s[1],c:S.s[2]});e=S.pon(S.pollo,M.autoPollo(e,S.s));}
 assert.equal(e.etapa,'cierre');assert.equal(e.R.res.gano,false);assert.equal(e.puntos[S.pollo],12);assert.equal(e.puntos[S.det],2,'lo que acertó su mejor acusación');
});

test('los relojes: nadie los cierra antes de tiempo, y si alguien se duerme se sigue',()=>{
 const S=mesa();const e=S.est();
 assert.equal(S.pon(S.pollo,{t:'cierra',k:e.k,e:e.etapa}).R.turno,0);
 assert.equal(S.cierra().R.turno,1,'pierde el turno');
 S.libre().pon(S.det,{t:'pregunta',c:0,q:1});const x=S.cierra();assert.ok(x.hechos.some(h=>h.tipo==='mudo'));assert.ok(x.R.ablande>=45);
});

test('si el pollo se va la ronda no vale; si se va un detective, hereda sus herramientas el otro',()=>{
 let S=mesa(3);let e=S.pon(S.pollo,{t:'abandona'});assert.equal(e.etapa,'cierre');assert.equal(e.R.res.corta,true);assert.equal(e.fase,'jugando');
 S=mesa(3);e=S.est();const [a,b]=e.R.dets,total=e.R.manos[a].length+e.R.manos[b].length;e=S.pon(a,{t:'abandona'});assert.equal(e.R.manos[b].length,total);assert.equal(e.R.asker,b);
 S=mesa(2);e=S.pon(S.pollo,{t:'abandona'});assert.equal(e.fase,'fin');assert.equal(e.motivo,'abandono');assert.equal(e.ganador,S.det);
});

test('la cara de palo: mintiendo cuesta más, y quedarse quieto no sirve',()=>{
 const media=(o,bueno)=>{let t=0;const N=150,az=M.rng('cara'+JSON.stringify(o)+bueno);for(let i=0;i<N;i++){const c=Cara.crear(o,az),cola=[];while(!c.fin){cola.push(c.b+c.v*.15);const x=cola.length>16?cola[cola.length-17]:0;c.paso(1/60,bueno?-x*1.3+(az()-.5)*.3:0);}assert.ok(c.m>=0&&c.m<=3);t+=c.m;}return t/N;};
 const v=media({},1),m=media({miente:true},1);assert.ok(v<m-.4,`${v} / ${m}`);assert.ok(media({miente:true},0)>2.2);
});

/* ---------- la sala ---------- */
const src=fs.readFileSync(path.join(__dirname,'../src/juegos/motor.js'),'utf8').replace(/\bexport\s+/g,'');
const sala=(()=>{const c={crypto:require('node:crypto').webcrypto,TextEncoder,CantaPolloMotor:M};c.globalThis=c;vm.createContext(c);vm.runInContext(src+';Object.assign(this,{JUEGOS,reducir,meToca,progreso});',c);return c;})();
const cartero=(()=>{const m={exports:{}};const code=esbuild.buildSync({entryPoints:[path.join(__dirname,'../src/juegos/cantapollo.js')],bundle:true,format:'cjs',write:false,logLevel:'error'}).outputFiles[0].text;vm.runInNewContext(code,{module:m,exports:m.exports,TextEncoder,crypto:require('node:crypto').webcrypto,setTimeout,clearTimeout,console});return m.exports;})();

test('en la sala: la partida entera pasa por el reductor, y expulsar es abandonar',()=>{
 assert.deepEqual([sala.JUEGOS.cantapollo.minimo,sala.JUEGOS.cantapollo.cupo],[2,4]);
 const {l,e,js}=juega(9,3);
 const p={juego:'cantapollo',semilla:9,estado:'jugando',cupo:3,jugadores:Object.fromEntries(js.map((j,i)=>[j.uid,{nombre:j.nombre,orden:i}])),jugadas:{}};
 l.forEach((j,i)=>{p.jugadas[String(i).padStart(5,'0')]=j;});
 let x=sala.reducir(p);assert.equal(x.fase,'fin');assert.equal(x.ganador,e.ganador);assert.ok(x.jugadores[0].nombre);
 const m=l.findIndex(j=>j.t==='pregunta');p.jugadas=Object.fromEntries(l.slice(0,m).map((j,i)=>[String(i).padStart(5,'0'),j]));
 x=sala.reducir(p);assert.equal(x.etapa,'pregunta');assert.ok(sala.meToca(x,x.R.asker));assert.ok(!sala.meToca(x,x.R.pollo));assert.ok(sala.progreso('cantapollo',x)<.4);
 const [a,b]=x.R.dets;for(const u of [a,b])p.jugadas['z'+u+'000']={t:'voto',uid:u,contra:x.R.pollo,at:l[m-1].at+1};
 x=sala.reducir(p);assert.ok(x.fuera[x.R.pollo]);assert.equal(x.etapa,'cierre');
});

test('el cartero deja pasar todas las jugadas de verdad, y nada más',()=>{
 for(const s of [1,2,3,4]){const {l,js}=juega(s,1+s%3+1);for(const j of semillas(l,js,s)){const {uid,at,...r}=j;assert.deepEqual(JSON.parse(JSON.stringify(cartero.limpia(r))),JSON.parse(JSON.stringify(r)));}}
 for(const j of [null,{},{t:'voto'},{t:'constructor'},{t:'golpe',g:'constructor'},{t:'golpe',g:'nada'},{t:'mana',g:'constructor'},{t:'pregunta',c:3,q:0},{t:'resp',v:'x',m:0},{t:'resp',v:'s',m:9},{t:'acusa',a:0,b:0},{t:'s',sem:1,sal:'x'.repeat(41)}])assert.equal(cartero.limpia(j),null,JSON.stringify(j));
 assert.deepEqual(Object.keys(cartero.limpia({t:'cree',r:0,basura:'<b>'})),['t','r']);
});

test('en línea: cuatro marcos con el reloj corrido juegan solos hasta el final',()=>{
 const n=4,semilla=21,js=gente(n).map((j,i)=>({...j,hmazo:'',...sec(semilla,i)})),log=[],cola=[],marcos=[];let t=5e6;
 js.forEach((j,i)=>{
  const oyentes=[],ritmos=[],corrido=(i-1)*47000,F=function(){};F.now=()=>t-corrido;
  const padre={postMessage(m){if(m.tipo!=='jugar')return;cola.push(()=>{const x=cartero.limpia(m.j);assert.ok(x,JSON.stringify(m.j));log.push({...x,uid:j.uid,at:t});for(const o of marcos)o.recibe({canal:'cantapollo-padre',tipo:'jugadas',lista:log.slice(),desfase:o.corrido});});}};
  const c={CantaPolloMotor:M,console,Date:F,TextEncoder,Map,Set,setInterval:f=>ritmos.push(f),clearInterval(){},location:{origin:'http://s'},parent:padre,addEventListener:(k,f)=>oyentes.push(f),removeEventListener(){}};c.globalThis=c;vm.runInNewContext(lee('red.js'),c);
  const o={j,corrido,ritmos,recibe:d=>oyentes.forEach(f=>f({source:padre,origin:'http://s',data:d}))};marcos.push(o);
  c.CantaPolloRed.conectar().then(k=>{o.cx=k;k.suscribir(e=>{o.est=e;});});
  o.recibe({canal:'cantapollo-padre',tipo:'config',yo:j.uid,mirando:false,semilla,ritmo:'rapido',desfase:corrido,sec:{sem:j.sem,sal:j.sal},jugadores:js.map(({uid,nombre,hmazo})=>({uid,nombre,hmazo}))});
 });
 return new Promise(ok=>setImmediate(ok)).then(()=>{
  const az=M.rng('sala'),vacia=()=>{while(cola.length)cola.shift()();};
  for(let g=0;g<6000;g++){
   t+=500;for(const o of marcos)o.ritmos.forEach(f=>f());vacia();
   const e=marcos[0].est;if(e.fase==='fin'&&Object.keys(e.semillas).length===n)break;
   /* Uno se queda dormido toda la partida: los demás cierran por él. */
   for(const o of marcos.slice(0,3)){if(t<o.est.ocupado||az()<.7)continue;const x=B.decide(o.est,o.j.uid,o.j,az);if(x&&!['fue','pista','veredicto','confiesa'].includes(x.t))o.cx.jugar(x);vacia();}
  }
  for(const o of marcos){assert.equal(o.est.fase,'fin');assert.equal(o.est.ganador,marcos[0].est.ganador);assert.deepEqual([...o.cx.revisa()],[]);}
  assert.equal(marcos[0].est.rondas.length,n);assert.equal(Object.keys(marcos[0].est.semillas).length,n,'todos revelan su semilla');
 });
});

test('las reglas de la base conocen el juego',()=>{
 const r=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8').replace(/^\s*\/\/.*$/mg,'')).rules,s=JSON.stringify(r);
 assert.ok(r.partidas.$pid.juego['.validate'].includes("'cantapollo'"));
 assert.ok(r.partidas.$pid.jugadas.$n.at['.validate'].includes("!== 'cantapollo'"),'su reloj es el del servidor');
 assert.match(s,/\|cantapollo\|/);
});
