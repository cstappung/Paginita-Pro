/* PRO GOLFITO: el motor (juegos/minigolf/js/motor.js), los hoyos, los bots y
   el camino por la sala. La física tiene que dar LO MISMO en todas partes:
   de eso depende que dos pantallas vean la bola en el mismo sitio. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const D=path.join(__dirname,'../../juegos/minigolf/js/'),M=require(D+'motor.js'),B=require(D+'bots.js');
const HOYOS=Object.entries(M.CAMPOS).flatMap(([c,T])=>T.hoyos.map((h,i)=>[c,i,h]));
const js=n=>Array.from({length:n},(_,i)=>({uid:'u'+i,nombre:'J'+i}));
/* Una partida entera jugada por bots; `corta(est)` puede meter otra jugada. */
function juega(o,n,corta){const J=js(n),l=[{t:'arranca',uid:'u0',at:1000}],az=M.rng(o.semilla+9);let e=M.reducir(l,J,o),at=1000,g=0;
 while(e.fase!=='fin'&&g++<400){at+=9000;const x=corta&&corta(e,at,g);if(x){l.push(x);e=M.reducir(l,J,o);continue;}
  const H=M.prepara(e.H.campo,e.H.idx),i=e.bolaT,t=B.plan1(H,e.fis.map((b,q)=>({...b,en:b.en||q===i})),e.mundo,i,at*M.HZ/1000,'facil',az,null,1.4,e.bolsa[i],e.pesa);
  l.push({t:'tiro',uid:e.turno,dx:t.dx,dy:t.dy,f:t.f,r:t.k,at,...(t.p?{p:t.p}:{})});e=M.reducir(l,J,o);}
 return{l,e,J};}

test('hay 6 mundos con 9 hoyos, 3 de cada dificultad, bien armados',()=>{
 assert.equal(HOYOS.length,54);assert.equal(new Set(HOYOS.map(h=>h[2].n)).size,54,'nombres sin repetir');
 for(const T of Object.values(M.CAMPOS))for(const nv of [1,2,3])assert.equal(new Set(T.hoyos.filter(h=>h.nv===nv).map(h=>h.mec)).size,3,T.nombre+' nivel '+nv);
 for(const [c,i,h] of HOYOS){const H=M.prepara(c,i),n=c+' '+h.n;
  assert.ok(h.par>=2&&h.par<=8,n);
  for(const [q,p] of [['salida',H.tee],['hoyo',H.hoyo],['estrella',H.estrella]]){const s=M.suelo(H,p[0],p[1],M.suelo0(H,p[0],p[1]));assert.ok(s.ok,n+': '+q+' fuera de la pista');assert.ok(!['agua','lava'].includes(M.superficie(H,s.Z,p[0],p[1])),n+': '+q+' en el agua');
   for(const m of H.muros)if(!m.libre){const x=M.cerca(m.ax,m.ay,m.bx,m.by,p[0],p[1]);assert.ok(Math.hypot(x[0]-p[0],x[1]-p[1])>=M.K.R+(m.rr||0)-1e-6,n+': '+q+' dentro de una pared');}}
  assert.ok(B.falta(H,...H.tee)<200,n+': no hay camino al hoyo');}
});

test('todos los hoyos se terminan, y ninguna bola queda dando vueltas',()=>{
 for(const [c,i,h] of HOYOS){const H=M.prepara(c,i),az=M.rng(41+i);let bs=[M.bola(H.tee[0],H.tee[1],H.tz)],m={b:{},e:-1},n=0,k=500;
  while(!bs[0].d&&n<H.tope){const t=B.plan1(H,bs,m,0,k,'dificil',az),S=M.simula(H,bs,m,0,t);assert.ok(S.n<M.K.MAXPASOS,c+' '+h.n+': la bola no se detuvo');k=S.k;bs=S.bolas;m=S.m;n++;assert.ok(Number.isFinite(bs[0].x+bs[0].y+bs[0].z));}
  assert.ok(bs[0].d,c+' '+h.n+' no se pudo terminar');}
});

test('los topes de pinball rebotan de verdad (una vez la bola los atravesaba)',()=>{
 let toca=0,total=0;
 for(const [c,i] of HOYOS){const H=M.prepara(c,i);for(const q of H.cosas)if(q.t==='tope')for(let a=0;a<8;a++){
  const ux=M.cos(a/8),uy=M.sen(a/8),x=q.x+ux*(q.r+.5),y=q.y+uy*(q.r+.5),z=M.suelo0(H,x,y);if(!M.suelo(H,x,y,z).ok)continue;total++;
  if(M.simula(H,[M.bola(x,y,z)],null,0,{dx:-ux,dy:-uy,f:.4,k:0}).ev.some(e=>e.e==='tope'))toca++;}}
 assert.ok(total>50&&toca>=total*.9,toca+' de '+total);
});

test('la física es determinista: dos motores recién cargados dan lo mismo hasta el último bit',()=>{
 const limpio=()=>{const c={};vm.createContext(c);c.self=c;for(const f of ['campos.js','motor.js'])vm.runInContext(fs.readFileSync(D+f,'utf8'),c);return c.MinigolfMotor;};
 const A=limpio(),Z=limpio(),az=M.rng(7);
 for(const [c,i] of HOYOS){const a=az(),t={dx:M.cos(a),dy:M.sen(a),f:.3+.7*az(),k:Math.floor(az()*1e6)};
  const [x,y]=[A,Z].map(Q=>{const H=Q.prepara(c,i);return JSON.stringify(Q.simula(H,[Q.bola(H.tee[0],H.tee[1],H.tz)],null,0,t).bolas);});assert.equal(x,y,c+i);}
 const src=fs.readFileSync(D+'motor.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'');
 for(const no of ['Math.sin','Math.cos','Math.pow','Math.hypot','Math.atan','Math.random','Date.now'])assert.ok(!src.includes(no),no+' no da igual en todos los navegadores');
});

test('una partida individual llega al final y gana quien hizo menos golpes',()=>{
 for(const s of [1,2]){const {l,e}=juega({semilla:s,campo:'gira',hoyos:3,dificultad:s===1?'facil':'experto'},3);
  assert.equal(e.fase,'fin');assert.ok(['golpes','golfestrellas','empate'].includes(e.motivo));
  if(e.ganador){const m=Math.min(...Object.values(e.puntos));assert.equal(e.puntos[e.ganador],m);}
  assert.ok(e.tarjeta.every(t=>t.length===3&&t.every(v=>v>=1&&v<=13)));
  assert.deepEqual(M.reducir(JSON.parse(JSON.stringify(l)),js(3),{semilla:s,campo:'gira',hoyos:3,dificultad:s===1?'facil':'experto'}).puntos,e.puntos);}
});

test('en equipos: la mejor bola cuenta, y con una bola se turnan para pegarle',()=>{
 const a=juega({semilla:5,campo:'jardin',hoyos:3,variante:'mejor'},4).e;assert.equal(a.fase,'fin');
 for(const f of a.marcador)for(let h=0;h<3;h++)assert.equal(f.hoyos[h],Math.min(...a.bolas.map((b,i)=>b.eq===f.id?a.tarjeta[i][h]:99)));
 const {l,e}=juega({semilla:6,campo:'jardin',hoyos:3,variante:'alterno'},4);assert.equal(e.bolas.length,2);assert.ok(e.ganador===''||/^eq:(rojo|azul)$/.test(e.ganador));
 const rojos=l.filter(j=>j.t==='tiro'&&['u0','u2'].includes(j.uid)).map(j=>j.uid);for(let i=1;i<rojos.length;i++)assert.notEqual(rojos[i],rojos[i-1],'pega uno y después el otro');
});

test('el reloj, el abandono y las jugadas falsas',()=>{
 const o={semilla:3,campo:'nieve',hoyos:3},J=js(3),l=[{t:'arranca',uid:'u0',at:1000}];let e=M.reducir(l,J,o);const T=e.turno;
 const pasa=j=>M.reducir([...l,j],J,o);
 assert.equal(pasa({t:'tarde',uid:'u1',n:0,at:1000+M.RELOJ*1000-1}).movs,0,'todavía tenía tiempo');
 const t=pasa({t:'tarde',uid:'u1',n:0,at:1000+M.RELOJ*1000});assert.equal(t.movs,1);assert.notEqual(t.turno,T);assert.equal(t.golpes[t.bolas.findIndex(b=>b.id===T)],1);
 for(const j of [{t:'tiro',uid:'u1',dx:0,dy:1,f:.5,r:1},{t:'tiro',uid:T,dx:0,dy:9,f:.5,r:1},{t:'tiro',uid:T,dx:0,dy:1,f:5,r:1},{t:'tiro',uid:T,dx:NaN,dy:1,f:.5,r:1},{t:'tiro',uid:T,dx:0,dy:1,f:.5,r:-4},{t:'tiro',uid:T,dx:0,dy:1,f:.5},{t:'tiro',uid:'intruso',dx:0,dy:1,f:.5,r:1}])if(j.uid!==T||j.t!=='tiro'||!M.tiroValido(j))assert.equal(pasa({...j,at:2000}).movs,0,JSON.stringify(j));
 const f=pasa({t:'abandona',uid:T});assert.ok(f.fuera[T]);assert.notEqual(f.turno,T);
 const g=M.reducir([...l,{t:'abandona',uid:'u0'},{t:'abandona',uid:'u2'}],J,o);assert.deepEqual([g.fase,g.ganador,g.motivo],['fin','u1','abandono']);
 /* Alguien se va a mitad de camino: los demás terminan. */
 const x=juega({semilla:8,campo:'feria',hoyos:3},3,(e,at,n)=>n===4?{t:'abandona',uid:'u1',at}:null).e;assert.equal(x.fase,'fin');assert.notEqual(x.ganador,'u1');
});

test('la dificultad elige los mapas, y el sorteo no repite',()=>{
 for(const [dif,nv] of [['facil',1],['normal',2],['experto',3],['mixta',0]])for(let s=0;s<120;s++){
  for(const n of [3,6,9]){const r=M.recorrido({semilla:s*7919,campo:'gira',hoyos:n,dificultad:dif});assert.equal(r.length,n);assert.equal(new Set(r.join('|').split('|')).size,n);assert.equal(new Set(r.map(x=>x[0])).size,Math.min(6,n));
   if(nv)assert.ok(r.every(x=>M.nivelDe(...x)===nv),dif);else{assert.equal(M.nivelDe(...r[0]),1);assert.equal(M.nivelDe(...r[n-1]),3);}}
  const u=M.recorrido({semilla:s,campo:'volcan',hoyos:9,dificultad:dif});assert.equal(u.length,nv?3:9);assert.ok(u.every(x=>x[0]==='volcan'));}
 assert.equal(M.dificultadDe({dificultad:'constructor'}),'normal');
});
test('una partida nueva trae otros hoyos',()=>{
 const az=M.rng(3),o={campo:'gira',hoyos:6,dificultad:'normal'},ant=[];let rep=0;
 for(let i=0;i<30;i++){const l=M.recorrido({...o,semilla:M.semillaFresca(o,ant.slice(-4),()=>Math.floor(az()*2**32))});if(i)rep+=l.filter(h=>ant[ant.length-1].map(String).includes(String(h))).length;ant.push(l);}
 assert.ok(rep<=3,'repitió '+rep);
});

/* ---------- por la sala ---------- */
const src=fs.readFileSync(path.join(__dirname,'../src/juegos/motor.js'),'utf8');
const sala=(()=>{const code=esbuild.buildSync({stdin:{contents:'export {JUEGOS,reducir,meToca,progreso,ganoEn,cupoDe,minimoDe} from "./motor.js"; export {limpia} from "./minigolf.js";',resolveDir:path.join(__dirname,'../src/juegos')},bundle:true,format:'cjs',write:false,logLevel:'error'}).outputFiles[0].text;const m={exports:{}};const c={module:m,exports:m.exports,TextEncoder,crypto:require('node:crypto').webcrypto,setTimeout,clearTimeout,console};c.globalThis=c;vm.runInNewContext(code,c);return m.exports;})();
const mesa=(l,o,n)=>({juego:'minigolf',estado:'jugando',cupo:n,...o,jugadores:Object.fromEntries(js(n).map((j,i)=>[j.uid,{nombre:j.nombre,orden:i}])),jugadas:Object.fromEntries(l.map((j,i)=>[String(i).padStart(4,'0'),j]))});
test('en la sala: el registro pasa por el reductor, y el equipo entero gana',()=>{
 const o={semilla:12,campo:'gira',hoyos:3,variante:'mejor',dificultad:'normal'},{l,e}=juega(o,4),p=mesa(l,o,4),x=sala.reducir(p);
 assert.equal(x.fase,'fin');assert.equal(x.ganador,e.ganador);
 if(x.ganador){const g=js(4).filter(j=>sala.ganoEn(p,x.ganador,j.uid));assert.equal(g.length,2);}
 const y=sala.reducir(mesa(l.slice(0,3),o,4));assert.ok(sala.meToca(y,y.turno));assert.ok(sala.progreso('minigolf',y)<.4);
 assert.deepEqual([sala.cupoDe({juego:'minigolf',cupo:5}),sala.cupoDe({juego:'minigolf',cupo:5,variante:'mejor'}),sala.cupoDe({juego:'minigolf',cupo:2,variante:'alterno'}),sala.minimoDe({juego:'minigolf',variante:'alterno'}),sala.minimoDe({juego:'minigolf'})],[5,6,4,4,2]);
});
test('expulsar por votación es abandonar, y el registro llega intacto',()=>{
 const o={semilla:12,campo:'gira',hoyos:3},{l}=juega(o,3),c=l.slice(0,4),p=mesa(c,o,3);
 p.jugadas['0100']={t:'voto',uid:'u0',contra:'u1',at:9};p.jugadas['0101']={t:'voto',uid:'u2',contra:'u1',at:10};
 const x=sala.reducir(p);assert.ok(x.fuera.u1);assert.equal(x.movs,3,'los golpes de antes siguen contando');
});
test('en línea no se puede elegir el instante del mundo: `r` calza con la hora del golpe',()=>{
 const o={semilla:12,campo:'gira',hoyos:3,enLinea:true},J=js(2),at=1780000000000,k=Math.floor(at*M.HZ/1000)%207360000,z={t:'tiro',uid:'u0',dx:0,dy:1,f:.3,at};
 const n=r=>M.reducir([{t:'arranca',uid:'u0',at:at-5000},{...z,r}],J,o).movs;
 assert.equal(n(k),1);assert.equal(n(k-5*M.HZ),1,'el atraso visual se perdona');assert.equal(n(k+60*M.HZ),0);assert.equal(n(k-60*M.HZ),0);
});
test('el cartero deja pasar los golpes de verdad y nada más',()=>{
 for(const j of juega({semilla:2,campo:'pirata',hoyos:3},2).l){const {uid,at,...r}=j;assert.deepEqual({...sala.limpia(r)},r);}
 for(const j of [null,{},{t:'constructor'},{t:'voto'},{t:'abandona'},{t:'tiro',dx:0,dy:1,f:.5},{t:'tiro',dx:0,dy:3,f:.5,r:1},{t:'tiro',dx:'0',dy:1,f:.5,r:1},{t:'piel',n:99},{t:'tarde',n:'x'}])assert.equal(sala.limpia(j),null,JSON.stringify(j));
 assert.deepEqual({...sala.limpia({t:'trampa',p:'mareo',a:1,x:9,uid:'z'})},{t:'trampa',p:'mareo',a:1});assert.deepEqual({...sala.limpia({t:'trampa',p:'muro',x:1,y:2,h:0,a:1})},{t:'trampa',p:'muro',x:1,y:2,h:0});
 for(const j of [{p:'iman',a:1},{p:'mareo'},{p:'mareo',a:-1},{p:'muro',a:1},{p:'muro',x:1,y:'2',h:0},{p:'muro',x:1/0,y:2,h:0},{p:'constructor',a:1}])assert.equal(sala.limpia({t:'trampa',...j}),null,JSON.stringify(j));
 assert.deepEqual(Object.keys(sala.limpia({t:'tiro',dx:0,dy:1,f:.5,r:1,uid:'otro',basura:'<b>'})),['t','dx','dy','f','r']);
});
test('las reglas de la base conocen el juego, y la página trae volumen y pantalla completa',()=>{
 const r=JSON.parse(fs.readFileSync(path.join(__dirname,'../../firebase/database.rules.json'),'utf8').replace(/^\s*\/\/.*$/mg,'')).rules;
 assert.ok(r.partidas.$pid.juego['.validate'].includes("'minigolf'"));assert.ok(r.partidas.$pid.jugadas.$n.at['.validate'].includes("!== 'minigolf'"));assert.match(JSON.stringify(r),/\|minigolf\|/);
 const h=fs.readFileSync(D+'../index.html','utf8');for(const x of ['i18n.js','mando.js','volumen.js','data-volumen','b-pleno','viewport-fit=cover'])assert.ok(h.includes(x),x);
});

/* Al formatear, un comentario al final de una línea se tragó cuatro instrucciones de carga(). */
test("ningún comentario se tragó una instrucción", () => {
  const fs = require("node:fs"), path = require("node:path");
  const dir = path.join(__dirname, "../../juegos/minigolf/js");
  for (const f of fs.readdirSync(dir))
    fs.readFileSync(path.join(dir, f), "utf8").split("\n").forEach((l, i) => {
      const c = l.replace(/https?:\/\//g, "").split("//")[1] || "";
      assert.ok(!/\w+(\.\w+)* = [^;]*;|\w\(.*\);\s*$/.test(c), `${f}:${i + 1}: ${c}`);
    });
});

/* Audio de mentira: guarda el último volumen pedido a cada canal. */
test("pedir A, B y A deja sonando la música; ocultar la pestaña calla el fondo", () => {
  const canales = [], oye = {};
  let tic = null;
  const param = () => ({ value: 0, setTargetAtTime(v) { this.value = v; }, setValueAtTime(v) { this.value = v; }, cancelScheduledValues() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} });
  const nodo = () => new Proxy({ gain: param(), frequency: param(), Q: param(), delayTime: param(), detune: param(), playbackRate: param() }, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  const ctx = { currentTime: 1, state: "running", sampleRate: 8000, destination: {}, resume() {}, createBuffer: () => ({ getChannelData: () => new Float32Array(8000) }) };
  for (const k of ["createOscillator", "createBufferSource", "createBiquadFilter", "createDynamicsCompressor", "createDelay", "createWaveShaper"]) ctx[k] = nodo;
  ctx.createGain = () => { const n = nodo(); canales.push(n.gain); return n; };
  const doc = { hidden: false, addEventListener: (t, f) => (oye[t] = f) }, raiz = {};
  new Function("self", "window", "setInterval", "document", "localStorage", fs.readFileSync(D + "sonido.js", "utf8"))(raiz, { AudioContext: function () { return ctx; } }, f => ((tic = f), 1), doc, { getItem: () => null, setItem() {} });
  const S = raiz.MinigolfSonido;
  S.abre();
  const mus = canales[1], lleno = mus.value;
  assert.ok(lleno > 0.2);
  const pasa = t => { ctx.currentTime += t; tic(); };
  S.tema("menu"); pasa(1); pasa(1);
  assert.equal(mus.value, lleno);
  S.tema("jardin"); S.tema("menu"); pasa(1);
  assert.equal(mus.value, lleno, "la música del menú sigue");
  S.tema("nieve"); assert.equal(mus.value, 0); pasa(1); pasa(1);
  assert.equal(mus.value, lleno, "la canción nueva entra");
  const antes = canales.length;
  S.fondo(8, "nieve", 1); pasa(0.1);
  const capas = canales.slice(antes, antes + 3);
  assert.ok(capas.every(g => g.value > 0));
  doc.hidden = true; oye.visibilitychange();
  assert.ok(capas.every(g => g.value === 0), "todo callado");
});

test('poderes (2, 3, 4) y trampas (1, 2, 3) por hoyo, en suelo firme y al alcance',()=>{
 for(const [c,i,h] of HOYOS){const H=M.prepara(c,i),n=c+' '+h.n;assert.equal(h.poder.length,h.nv+1,n);assert.equal(h.trampa.length,h.nv,n);
  H.poderes.forEach((a,i)=>H.poderes.slice(i+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>.9,n+': dos fichas encimadas')));
  for(const q of H.poderes){assert.ok(M.PODERES[q.p]||M.TRAMPAS[q.p],n+': '+q.p);const s=M.suelo(H,q.x,q.y,99);assert.ok(s.ok&&!['agua','lava'].includes(M.superficie(H,s.Z,q.x,q.y)),n+': poder en mal suelo');
   assert.ok(B.falta(H,q.x,q.y,s.h)<200,n+': poder inalcanzable');}}
});

test('un poder se recoge una vez, se guarda, se gasta en un golpe, y no se puede inventar',()=>{
 const o={pista:[['jardin',0],['jardin',1]]},J=js(2),H=M.prepara('jardin',0),era=H.poderes,[x,y]=H.tee;
 H.poderes=[{x,y:y+.6,p:'cohete'}];
 try{
  const al={dx:0,dy:1,f:.25,r:10},l=[{t:'tiro',uid:'u0',...al}];let e=M.reducir(l,J,o);
  assert.deepEqual(e.bolsa,[['cohete'],[]]);
  // la otra bola también puede recogerlo: cada una tiene el suyo
  l.push({t:'tiro',uid:'u1',...al,f:.3,r:900});e=M.reducir(l,J,o);assert.deepEqual(e.bolsa,[['cohete'],['cohete']]);
  l.push({t:'tiro',uid:'u0',...al,p:'iman',r:2000});e=M.reducir(l,J,o);assert.equal(e.ultimo.tiro.p,'','no se gasta lo que no se tiene');assert.deepEqual(e.bolsa[0],['cohete']);
  l.push({t:'tiro',uid:'u1',...al,p:'cohete',r:3000});e=M.reducir(l,J,o);assert.equal(e.ultimo.tiro.p,'cohete');assert.deepEqual(e.bolsa,[['cohete'],[]]);
  assert.equal(M.reducir([...l,{t:'tiro',uid:'u0',...al,p:'__proto__',r:4000}],J,o).movs,4,'un poder que no existe no es un golpe');
 }finally{H.poderes=era;}
});

test('cada poder hace lo suyo',()=>{
 const G=(H,b,t,m)=>M.simula(H,[b],m||null,0,{dx:0,dy:1,f:.5,k:0,...t}),base=M.prepara('jardin',2);
 const b=()=>M.bola(base.tee[0],base.tee[1],base.tz),v=p=>{const S=M.arranca(base,[b()],null,0,{dx:0,dy:1,f:.5,k:0,p});return S.bolas[0];};
 assert.ok(v('cohete').vy>v('').vy*1.25);assert.ok(v('salto').vz>3&&v('salto').aire);
 // salvavidas: sin castigo donde sin él lo hay
 let agua=0;const az=M.rng(3);
 for(const [c,i] of HOYOS){const H=M.prepara(c,i);for(let q=0;q<12;q++){const a=az(),t={dx:M.cos(a),dy:M.sen(a),f:1},z=()=>M.bola(H.tee[0],H.tee[1],H.tz);
  if(!G(H,z(),t).bolas[0].out)continue;agua++;const S=G(H,z(),{...t,p:'burbuja'}),f=S.bolas[0];assert.ok(!f.out&&S.ev.some(e=>e.e==='salva'));
  const s=M.suelo(H,f.x,f.y,f.z);assert.ok(s.ok&&!['agua','lava'].includes(M.superficie(H,s.Z,f.x,f.y)),c+i+': salvado en mal suelo');}}
 assert.ok(agua>10,'hubo '+agua+' caídas');
 // fantasma: nada móvil lo toca; congelar: da igual el instante mientras las piezas estén igual
 let tocan=0;for(const [c,i] of HOYOS){const H=M.prepara(c,i);for(let q=0;q<10;q++){const a=az(),t={dx:M.cos(a),dy:M.sen(a),f:.8,k:q*97};
  if(G(H,M.bola(H.tee[0],H.tee[1],H.tz),t).ev.some(e=>e.e==='movil'))tocan++;assert.ok(!G(H,M.bola(H.tee[0],H.tee[1],H.tz),{...t,p:'fantasma'}).ev.some(e=>e.e==='movil'||e.e==='tope'));}}
 assert.ok(tocan>5);
 const C={S:null};C.S=M.arranca(base,[b()],null,0,{dx:0,dy:1,f:.5,k:77,p:'tiempo'});for(let n=0;n<50;n++)M.paso(C.S);assert.equal(M.relojDe(C.S),77);
 // imán: una bola que pasa al lado del hoyo entra
 const H=base,[hx,hy]=H.hoyo,z=M.suelo0(H,hx-.9,hy-.35),al={dx:1,dy:0,f:.3};
 assert.ok(!G(H,M.bola(hx-.9,hy-.35,z),al).bolas[0].d);assert.ok(G(H,M.bola(hx-.9,hy-.35,z),{...al,p:'iman'}).bolas[0].d);
});

/* Una partida en la que cada bola parte con estas trampas: se ponen las fichas sobre la salida. */
// (cada prueba usa otro instante `r`: el motor recuerda los golpes ya simulados y no sabe que cambiaron las fichas)
function conFichas(L,f){const H=M.prepara('jardin',0),era=H.poderes,[x,y]=H.tee;H.poderes=L.map((p,i)=>({x,y:y+.35+i*.12,p}));try{return f(H);}finally{H.poderes=era;}}
const O1={pista:[['jardin',0],['jardin',1]]},tiro=(uid,r,x)=>({t:'tiro',uid,dx:0,dy:1,f:.25,r,...x});

test('una trampa se lanza en cualquier momento, cae en el PRÓXIMO turno del rival y dura un golpe',()=>conFichas(['gigante','mareo'],()=>{
 const J=js(3),l=[tiro('u0',10),tiro('u1',900,{f:.3})],R=()=>M.reducir(l,J,O1);
 assert.deepEqual(R().malas,[['gigante','mareo'],['gigante','mareo'],[]]);
 // le toca a u2 y u0 le lanza ahora mismo: este golpe no cambia
 l.push({t:'trampa',uid:'u0',p:'gigante',a:2});let e=R();assert.equal(e.turno,'u2');assert.equal(e.pesa,'');assert.equal(e.cae[2],'gigante');assert.equal(e.movs,2,'lanzar no gasta golpe');
 l.push({t:'trampa',uid:'u1',p:'gigante',a:2});assert.deepEqual(R().malas[1],['gigante','mareo'],'una por víctima: la segunda no se gasta');
 for(const j of [{uid:'u0',p:'gigante',a:1},{uid:'u0',p:'mareo',a:0},{uid:'u0',p:'mareo',a:7},{uid:'u0',p:'jabon',a:1}]){l.push({t:'trampa',...j});assert.equal(R().lanzadas.length,1,JSON.stringify(j));l.pop();}
 l.push(tiro('u2',2000,{f:.35}));assert.equal(R().ultimo.tiro.d,'');
 l.push(tiro('u0',3000),tiro('u1',4000));e=R();assert.equal(e.turno,'u2');assert.equal(e.pesa,'gigante');assert.equal(e.cae[2],'');
 l.push(tiro('u2',5000));e=R();assert.equal(e.ultimo.tiro.d,'gigante');assert.equal(e.pesa,'');
}));

test('las trampas no van contra el equipo, y jugando solo no existen',()=>conFichas(['jabon'],()=>{
 const l=[tiro('u0',11),{t:'trampa',uid:'u0',p:'jabon',a:2}],o={...O1,variante:'mejor'};
 assert.equal(M.reducir(l,js(4),o).lanzadas.length,0);l[1].a=1;assert.equal(M.reducir(l,js(4),o).lanzadas.length,1);
 assert.deepEqual(M.reducir([tiro('u0',11)],js(1),O1).malas,[[]]);
}));

test('un obstáculo aparece después del golpe en curso, dura una vuelta y no se pone donde no corresponde',()=>conFichas(['muro'],H=>{
 const J=js(2),l=[tiro('u0',12)],R=()=>M.reducir(l,J,O1),[hx,hy]=H.hoyo,b=R().fis[0];
 for(const [x,y] of [[hx,hy],H.tee,[b.x,b.y+.3],[99,99]]){l.push({t:'trampa',uid:'u0',p:'muro',x,y,h:0});assert.equal(R().obst.length,0,x+','+y);l.pop();}
 const [x,y]=B.adelante(H,b.x,b.y,2.4,b.z,{});l.push({t:'trampa',uid:'u0',p:'muro',x,y,h:1});assert.equal(R().obst.length,0,'era para otro hoyo');l[1].h=0;
 let e=R();assert.equal(e.obst.length,1);assert.equal(e.mundo.o.length,0,'todavía no estorba');
 l.push(tiro('u1',900,{f:.2}));assert.equal(R().mundo.o.length,1);l.push(tiro('u0',2000,{f:.05}));assert.equal(R().mundo.o.length,1);l.push(tiro('u1',3000,{f:.05}));assert.equal(R().mundo.o.length,0,'pasó la vuelta');
}));

test('cada trampa hace lo suyo',()=>{
 const H=M.prepara('jardin',2),z=()=>M.bola(H.tee[0],H.tee[1],H.tz),S=(d,x,m)=>M.simula(H,[z()],m||null,0,{dx:0,dy:1,f:.3,k:0,d,...x}),lejos=s=>Math.hypot(s.bolas[0].x-H.tee[0],s.bolas[0].y-H.tee[1]);
 assert.ok(lejos(S('jabon'))>lejos(S(''))*1.2);assert.ok(lejos(S('chica'))<lejos(S(''))*.8);
 assert.equal(M.arranca(H,[z()],null,0,{dx:0,dy:1,f:.3,k:0,d:'gigante'}).bolas[0].R,.2);
 // la gigante no entra a una rapidez con la que la normal sí
 const [hx,hy]=H.hoyo,al={dx:1,dy:0,f:.42},g=d=>M.simula(H,[M.bola(hx-.8,hy,M.suelo0(H,hx-.8,hy))],null,0,{...al,k:0,d}).ev.some(e=>e.e==='hoyo'&&e.n<60);
 assert.ok(g(''));assert.ok(!g('gigante'));
 const o=p=>({b:{},e:-1,p:{},o:[{p,x:H.tee[0],y:H.tee[1]+1.1,z:H.tz,r:M.TRAMPAS[p].r}]});
 assert.ok(S('',{},o('muro')).ev.some(e=>e.e==='muro'));assert.ok(S('',{},o('tope')).ev.some(e=>e.e==='rebotin'));assert.ok(lejos(S('',{},o('barro')))<lejos(S(''))*.8);
 assert.ok(!S('',{p:'fantasma'},o('muro')).ev.some(e=>e.e==='muro'&&e.n<60));
});

test('con trampas y obstáculos todos los hoyos se terminan igual y ninguna bola se escapa',()=>{
 const D=['gigante','chica','jabon'];
 for(const [c,i] of HOYOS){const H=M.prepara(c,i),az=M.rng(i+77);for(let q=0;q<9;q++){const a=az(),S=M.simula(H,[M.bola(H.tee[0],H.tee[1],H.tz)],null,0,{dx:M.cos(a),dy:M.sen(a),f:.3+.7*az(),k:q*50,d:D[q%3]}),b=S.bolas[0];
  assert.ok(Number.isFinite(b.x+b.y+b.z)&&M.suelo(H,b.x,b.y,b.z+.1).ok,c+i+' '+D[q%3]);}}
});

test('el menú: «Más opciones» no repinta (eso anulaba la bajada), y el alto no depende solo de 100dvh',()=>{
 const s=fs.readFileSync(D+'juego.js','utf8'),i=s.indexOf('$("menu").addEventListener("click"'),h=s.slice(i,s.indexOf('function empieza',i));
 assert.ok(h.indexOf('contains("baja")')>0&&h.indexOf('contains("baja")')<h.indexOf('pintaMenu()'));assert.match(h,/scrollBy[\s\S]*?return;/);
 assert.match(s,/visualViewport\.addEventListener\("resize", altoReal\)/);
});
