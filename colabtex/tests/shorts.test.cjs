/* Los videos verticales del panel (shorts-datos.js, shorts-escena.js): el
   tramo que entra, el orden de los récords y que cada juego se pinta en la
   caja de 1080 × 1920 sin salirse ni decir el nombre si no se pidió. */
const {test}=require('node:test'),assert=require('node:assert/strict'),esbuild=require('esbuild'),fs=require('node:fs');
const carga=entry=>{const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:[entry],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text)(mod,mod.exports,require);return mod.exports;};
/* Las tablas salen de la clasificación (ranks.js), que al cargar escucha a la
   ventana: se le presta una mientras carga. */
const VENTANA={window:globalThis,document:{addEventListener(){},documentElement:{}},addEventListener(){}};
Object.assign(globalThis,VENTANA);
const D=carga('src/juegos/shorts-datos.js'),E=carga('src/juegos/shorts-escena.js'),J=carga('src/juegos/shorts-juegos.js'),S=carga('src/juegos/shorts-sonido.js'),C=carga('src/juegos/shorts-cinta.js');
for(const k in VENTANA)delete globalThis[k];

test('El video muestra el final de la partida y dura lo pedido',()=>{
  const g=D.guion({dur:200000,segundos:30,vel:1});
  assert.equal(g.ini,170000);assert.equal(g.jugado,30000);assert.equal(g.total,30000+D.QUIETO+D.CIERRE);
  assert.equal(D.instante(g,0).juego,170000);assert.equal(D.instante(g,g.total).juego,200000);
  assert.equal(D.instante(g,g.jugado+D.QUIETO).cierre,0);assert.equal(D.instante(g,g.total).cierre,1);
});
test('A más velocidad entra más partida, y una corta entra entera',()=>{
  assert.equal(D.guion({dur:200000,segundos:30,vel:4}).ini,80000);
  const c=D.guion({dur:8000,segundos:30,vel:1});
  assert.equal(c.ini,0);assert.equal(c.jugado,8000);assert.equal(c.tope,0);
});
test('Se puede partir en otro momento, sin pasarse del final',()=>{
  const g=D.guion({dur:200000,segundos:30,vel:1,desde:5000});
  assert.equal(g.ini,5000);assert.equal(g.quieto,0,'si no llega al final no hay cuadro quieto');
  assert.equal(D.guion({dur:200000,segundos:30,vel:1,desde:1e9}).ini,170000);
});
test('Ningún video pasa de los tres minutos de los Shorts',()=>{
  for(const s of D.DURACIONES)for(const vel of D.VELOCIDADES)assert.ok(D.guion({dur:36e5,segundos:s,vel}).total<180000);
});
test('Los récords salen en orden, sin vetados ni filas sin partida',()=>{
  const f=(puntos,tiempo,partida='x')=>({puntos,tiempo,partida,nombre:'n'});
  const l=D.mejores({a:f(1,500),b:f(9,900),c:f(9,300),v:f(99,1),s:f(50,1,'')},{v:{at:1}});
  assert.deepEqual(l.map(x=>x.uid),['c','b','a']);assert.deepEqual(l.map(x=>x.puesto),[1,2,3]);
});
test('Cada tabla tiene su juego en repeticion.js y su frase',()=>{
  const src=fs.readFileSync('src/juegos/repeticion.js','utf8'),fab=/const FABRICAS = \{([^}]*)\}/.exec(src)[1];
  for(const t of D.TABLAS){assert.ok(t.dentro?J.DENTRO[t.juego]:fab.includes(t.juego+':'),t.juego);assert.ok(D.POR_JUEGO[t.juego].frase.length<=D.FRASE_MAX);assert.ok(D.VELOCIDADES.includes(D.POR_JUEGO[t.juego].vel));}
  assert.equal(new Set(D.TABLAS.map(t=>t.cat)).size,D.TABLAS.length);
});
test('El nombre del archivo no lleva tildes ni signos',()=>{
  assert.equal(D.nombreArchivo(D.tablaDe('club-bbtan-rondas'),{puntos:412,tiempo:1}),'paginita-pro-bbtan-ronda-412.mp4');
});

function lienzo(){
  const textos=[];
  // Los letreros se pintan corridos y a escala: se guarda dónde caen de verdad (el giro es de unos grados y no cuenta).
  const g={addColorStop(){}},pila=[];let m={x:0,y:0,a:1,b:1};
  const base={textos,font:'10px x',measureText(t){return {width:String(t).length*(parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font)[1])*.5)};},
    fillText(t,x,y){textos.push({t:String(t),x:m.x+x*m.a,y:m.y+y*m.b});},
    save(){pila.push(m);},restore(){m=pila.pop()||m;},translate(x,y){m={...m,x:m.x+x*m.a,y:m.y+y*m.b};},scale(a,b){m={...m,a:m.a*a,b:m.b*b};},
    createLinearGradient:()=>g,createRadialGradient:()=>g};
  return new Proxy(base,{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true;}});
}
test('La escena: la partida cabe en su caja y el nombre solo sale si se pide',()=>{
  for(const aspecto of [.45,1,1.6]){
    let caja=null;
    const repro={aspecto,en(){},pinta(c,w,h){caja={w,h};},cifras:()=>[['ronda',41],['bolas',30]]};
    const guion=D.guion({dur:60000,segundos:15,vel:1});
    const d={repro,guion,juego:'bbtan',titulo:'BBTAN',modo:'Rondas',frase:'una frase bastante larga para que tenga que partirse en dos renglones',marca:'ronda 41',puesto:1,nombre:'',logo:null};
    const c=lienzo();E.pintaVideo(c,d,1000);
    assert.ok(caja.w<=E.ANCHO&&caja.h<=1215.01);assert.ok(Math.abs(caja.h/caja.w-aspecto)<1e-9);
    assert.ok(c.textos.every(x=>x.y>=150&&x.y<=1600),'lo escrito queda fuera de la franja que tapan las redes');
    assert.ok(!c.textos.some(x=>/Jugado por/.test(x.t)));
    const n=lienzo();E.pintaVideo(n,{...d,nombre:'Ana'},1000);
    assert.ok(n.textos.some(x=>x.t==='Jugado por Ana'));
    const f=lienzo();E.pintaVideo(f,d,guion.total);
    assert.ok(f.textos.some(x=>x.t==='paginita-pro.cl'));
  }
});

/* Los que se muestran dentro del propio juego (shorts-juegos.js). */
test('Los juegos que se muestran a sí mismos: página, gancho y verificador de cada uno',()=>{
  const juegos=[...new Set(D.TABLAS.filter(t=>t.dentro).map(t=>t.juego))];
  assert.deepEqual(juegos.sort(),Object.keys(J.DENTRO).sort());
  const V=fs.readFileSync('src/juegos/solo/verifica.js','utf8'),verif=/VERIFICADORES = \{([^}]*)\}/.exec(V)[1].split(',').map(x=>x.trim());
  for(const j of juegos){
    const html=J.DENTRO[j].split('?')[0],dir=html.replace(/[^/]*$/,'');
    const pagina=fs.readFileSync('../'+html,'utf8');
    /* El gancho puede venir en un script de la página o en `repite.js`, que ese script carga solo para esto. */
    const srcs=[...pagina.matchAll(/<script[^>]*src="([^"?]+)/g)].map(m=>'../'+dir+m[1]).filter(x=>fs.existsSync(x));
    const con=srcs.filter(x=>/repite=1|['"]repite['"]|REPITE/.test(fs.readFileSync(x,'utf8')));
    assert.ok(con.length,j+': la página no mira ?repite=1');
    const todo=[...con,...con.map(x=>x.replace(/[^/]*$/,'repite.js')).filter(x=>fs.existsSync(x))].map(x=>fs.readFileSync(x,'utf8')).join('');
    assert.ok(todo.includes('window.__repite'),j+': falta window.__repite');
    const t=D.TABLAS.find(x=>x.dentro&&x.juego===j);
    assert.ok(verif.includes(t.verifica||t.juego),j+': sin verificador');
  }
});
test('Las marcas se dicen como en la clasificación',()=>{
  const m=(cat,puntos,tiempo)=>D.marcaDe(D.tablaDe(cat),{puntos,tiempo});
  assert.equal(m('club-filo-techos1',1,48350),'0:48,35');assert.equal(m('club-filo-sinfin',372,1),'372 m');
  assert.equal(m('club-boxhead-patio',23,1),'ronda 23');assert.equal(m('club-tetris-elo',1523,12),'1.523 ELO');assert.equal(m('club-typerace-en-50',90,1),'90 ppm');
  assert.equal(D.tablaDe('club-filo-techos1').menor,true);assert.equal(D.tablaDe('club-filo-sinfin').menor,false);
});
test('Una marca hecha en sala no tiene repetición, pero su puesto cuenta',()=>{
  const l=D.mejores({a:{puntos:9,tiempo:1,partida:'x',con:['b']},b:{puntos:5,tiempo:1,partida:'y'}},{});
  assert.deepEqual(l.map(x=>[x.uid,x.puesto]),[['b',2]]);
});
test('El juego de adentro avanza a pedazos, vuelve a empezar para retroceder y se puede cortar',async()=>{
  let t=0,vueltas=0,mayor=0;
  const r=J.envuelve({dur:90000,ancho:100,alto:100,reinicia(){t=0;vueltas++;},avanza(ms){t+=ms;mayor=Math.max(mayor,ms);},pinta(){},marcador:()=>[['a',1]]},()=>{});
  const avances=[];
  assert.equal(await r.prepara(60000,p=>avances.push(p)),true);
  assert.equal(t,60000);assert.equal(r.ahora,60000);assert.equal(vueltas,0);assert.ok(mayor<=1000);assert.equal(avances.at(-1),1);
  r.en(60500);assert.equal(t,60500);r.en(1000);assert.equal(t,1000);assert.equal(vueltas,1);r.en(1e9);assert.equal(t,90000);assert.ok(r.fin);
  let n=0;const lento=J.envuelve({dur:9e6,ancho:1,alto:1,reinicia(){},avanza(){const h=performance.now()+40;while(performance.now()<h);},pinta(){},marcador:()=>[]},()=>{});
  assert.equal(await lento.prepara(9e6,null,()=>++n<2),false,'elegir otra partida corta la preparación');
});

test('Un juego vertical llena el cuadro y la frase se va a los tres segundos',()=>{
  let caja=null;
  const repro={aspecto:16/9,en(){},pinta(c,w,h){caja={w,h};},cifras:()=>[['puntos',12]]},guion=D.guion({dur:60000,segundos:15,vel:1});
  const d={repro,guion,juego:'boxhead',titulo:'Pro BoxHead',modo:'Patio',frase:'hola',marca:'ronda 4',puesto:1,nombre:'',logo:null};
  const c=lienzo();E.pintaVideo(c,d,1500);
  assert.ok(caja.w>=E.ANCHO&&caja.h>=E.ALTO);assert.ok(c.textos.some(x=>x.t==='hola'));
  const l=lienzo();E.pintaVideo(l,d,E.LETRERO+500);assert.ok(!l.textos.some(x=>x.t==='hola'));
});

/* El sonido (shorts-sonido.js, shorts-cinta.js). */
test('Los relojes de la cinta disparan en orden y se pueden borrar',()=>{
  const r=C.crearRelojes(),l=[];
  r.setTimeout(()=>l.push('b'),20);r.setTimeout(x=>l.push(x+r.ahora),10,'a');
  const i=r.setInterval(()=>l.push('i'),8);r.borra(r.setTimeout(()=>l.push('no'),5));
  r.hasta(20);assert.deepEqual(l,['i','a10','i','b']);
  r.borra(i);r.hasta(100);assert.equal(l.length,4);assert.equal(r.ahora,100);
});
test('Cada juego tiene su sonido, y su música existe',()=>{
  const TE=require('../../juegos/audio/temas.js').temas,src=fs.readFileSync('src/juegos/shorts-sonido.js','utf8'),toc=/const TOCADORES = \{([^}]*)\}/.exec(src)[1];
  for(const [k] of S.MUSICAS)assert.ok(k==='juego'||k==='no'||TE[k],k);
  for(const j of new Set(D.TABLAS.map(t=>t.juego))){
    const m=S.musicaDe(j,'juego');
    if(j==='protiles')assert.deepEqual(m,{propia:false,tema:''});else assert.ok(m.propia!==!!m.tema&&(m.propia||TE[m.tema]),j);
    assert.deepEqual(S.musicaDe(j,'no'),{propia:false,tema:''});
    if(j!=='protiles')assert.equal(S.musicaDe(j,'surf').tema,'surf');
    if(!J.DENTRO[j]){assert.ok(toc.includes(j+':'),j);continue;}
    const html=J.DENTRO[j].split('?')[0],dir='../'+html.replace(/[^/]*$/,''),pagina=fs.readFileSync('../'+html,'utf8');
    const srcs=[...pagina.matchAll(/<script[^>]*src="([^"?]+)/g)].map(q=>dir+q[1]).filter(x=>fs.existsSync(x));
    const todo=[...srcs,...srcs.map(x=>x.replace(/[^/]*$/,'repite.js')).filter(x=>fs.existsSync(x))].map(x=>fs.readFileSync(x,'utf8')).find(x=>x.includes('window.__repite'));
    assert.ok(/\bsuena(\(|:)/.test(todo)&&/\boye(\(|:)/.test(todo),j+': falta suena u oye en la repetición');
  }
});
test('La música se agacha en el golpe del récord y termina en silencio',()=>{
  const g=D.guion({dur:60000,segundos:15,vel:1});
  assert.equal(S.agacha(g,5),1);assert.ok(S.agacha(g,15.3)<.35);assert.ok(S.agacha(g,17.2)>S.agacha(g,15.3));assert.equal(S.agacha(g,g.total/1000),0);
});
test('La mezcla empareja, no recorta y una explosión no tapa al resto',()=>{
  const hz=8000,g=D.guion({dur:60000,segundos:15,vel:1}),n=Math.round(g.total/1000*hz);
  const tono=(f,vol,boom)=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=Math.sin(i/hz*f*6.283)*(boom&&i>5*hz&&i<5.3*hz?1:vol);return [a,a];};
  const rms=(a,x,y)=>{let s=0;for(let i=x*hz|0;i<y*hz;i++)s+=a[i]*a[i];return Math.sqrt(s/((y-x)*hz));};
  const niveles=[.002,.3].map(vol=>{const [a]=S.mezcla(g,[{canales:tono(300,vol,vol<.1),nivel:.12}],n,hz);assert.ok(a.every(x=>Math.abs(x)<.93));return [rms(a,2,4),rms(a,5.05,5.25)];});
  assert.ok(niveles[1][0]>.12&&niveles[1][0]<.3);
  assert.ok(niveles[0][1]<.75);
  const [solo]=S.mezcla(g,[{canales:tono(300,.2),nivel:.12},{canales:tono(120,.001),nivel:.075,musica:true}],n,hz);
  assert.ok(rms(solo,2,4)>.12);assert.ok(rms(solo,g.total/1000-.05,g.total/1000)<.12);
});
