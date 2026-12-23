/* El Tetris con los dedos (juegos/club/tetris/tactil.js y acomodo.js): el
   reparto cabe en cualquier teléfono, los gestos hacen lo que dicen y ni un
   dedo loco pasa de lo que el antitrampas acepta, y lo que cada quien acomodó
   vuelve a su sitio. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const T=require('../../juegos/club/tetris/tactil.js'),A=require('../../juegos/club/tetris/acomodo.js');
const TM=require('../../juegos/club/tetris/motor.js');
const dir='../juegos/club/tetris/',lee=f=>fs.readFileSync(dir+f,'utf8');

/* ---------- el reparto ---------- */
/* Ancho × alto útiles: del iPhone SE con las barras de Safari a un plegable. */
const TELEFONOS=[[320,454],[320,568],[360,560],[360,640],[375,553],[390,664],[390,844],[393,727],[412,915],[430,932],[540,720],[600,900]];
const TODOS=TELEFONOS.concat(TELEFONOS.map(([w,h])=>[h,w]));
test('el reparto cabe entero en cualquier teléfono, de pie y apaisado',()=>{
 for(const [W,H] of TODOS)for(const elo of [false,true])for(const botones of [false,true]){
  const r=T.reparte(W,H,{elo,botones}),txt=`${W}×${H} elo=${elo} botones=${botones} ${JSON.stringify(r)}`;
  assert.equal(r.ph,r.pw*2,txt);assert.ok(r.pw>=100,'pozo minúsculo '+txt);
  if(r.tipo==='apaisado'){
   assert.ok(W>H,txt);assert.ok(r.ph+8<=H,txt);
   assert.ok(r.pw+8+2*r.lado+2*r.franja<=W,'no caben los lados '+txt);
  }else{
   assert.ok(W<=H,txt);
   assert.ok(r.barra+r.tira+r.ph+8+r.franja+r.feed<=H,'se sale de alto '+txt);
   assert.ok(r.pw+8+(r.tipo==='lados'?2*r.lado:0)<=W,'se sale de ancho '+txt);
   assert.ok(botones?r.franja>=112:r.franja===0,'dos filas de botones de 48 px '+txt);
  }
 }
});
test('el pozo ocupa lo que la pantalla deja (antes, 190 px en la batalla)',()=>{
 assert.ok(T.reparte(390,664,{elo:true}).pw>=240);
 assert.ok(T.reparte(390,844,{elo:false}).pw>=280);
 for(const [W,H] of TELEFONOS)assert.ok(T.reparte(W,H,{botones:false}).pw>=T.reparte(W,H,{}).pw,'sin botones hay más pozo');
});

/* ---------- los gestos ---------- */
/* Un pozo de 300 px (columna de 30) con el centro en 150, y una mano que
   mueve el dedo cada 8 ms, con un cuadro cada 16. */
function mano(op={}){
 const h=[];let t=0;
 const g=T.crearGestos(Object.assign({celda:()=>30,centro:()=>150,mueve(d){h.push(d>0?'der':'izq');},gira(d){h.push(d>0?'gira':'contra');},
  blando(s){h.push(s?'blando':'fin');},caer(){h.push('caer');},guarda(){h.push('guarda');}},op));
 const espera=ms=>{for(const f=t+ms;t<f;){t+=8;g.paso(t);}};
 return{h,g,espera,ahora:()=>t,baja(x,y,id=1){g.baja(id,x,y,t);},sube(x,y,id=1){g.sube(id,x,y,t);},
  va(x0,y0,x1,y1,ms,id=1){const n=Math.max(1,Math.round(ms/8));for(let i=1;i<=n;i++){t+=8;g.mueve(id,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t);g.paso(t);}},
  gesto(x0,y0,x1,y1,ms){this.baja(x0,y0);this.va(x0,y0,x1,y1,ms);this.sube(x1,y1);return h.splice(0);}};
}
test('tocar gira: a la derecha del pozo horario, a la izquierda al revés',()=>{
 const m=mano();
 m.baja(200,300);m.espera(60);m.sube(202,301);assert.deepEqual(m.h.splice(0),['gira']);
 m.baja(80,300);m.espera(60);m.sube(80,303);assert.deepEqual(m.h.splice(0),['contra']);
 m.baja(200,300);m.espera(900);m.sube(200,300);assert.deepEqual(m.h,[],'apoyar el dedo un rato no es tocar');
});
test('arrastrar sigue al dedo columna a columna, y vuelve',()=>{
 const m=mano();
 assert.deepEqual(m.gesto(150,300,150+30*3,300,200),['der','der','der']);
 m.baja(150,300);m.va(150,300,90,300,120);m.va(90,300,150,300,120);m.sube(150,300);
 const n=k=>m.h.filter(x=>x===k).length;
 assert.equal(n('izq'),n('der'),'ida y vuelta queda donde estaba');assert.ok(n('izq')>=2);
 assert.ok(!m.h.some(x=>!['izq','der'].includes(x)),'no gira ni suelta al levantar');
});
test('contra la pared el dedo no acumula: al volver, responde enseguida',()=>{
 let pared=0;const m=mano({mueve(d){if(d>0&&pared>=2)return false;pared+=d;m.h.push(d>0?'der':'izq');}});
 m.baja(100,300);m.va(100,300,300,300,300);assert.equal(pared,2);
 m.va(300,300,264,300,60);m.sube(264,300);assert.equal(pared,1,'a poco más de una columna de vuelta ya se movió');
});
test('hacia abajo: un golpe suelta; bajar y mantener es caída rápida y no suelta',()=>{
 const m=mano();
 assert.deepEqual(m.gesto(150,200,152,360,90),['caer']);
 m.baja(150,200);m.va(150,200,150,260,160);m.espera(300);m.sube(150,260);
 assert.deepEqual(m.h.splice(0),['blando','fin']);
 m.baja(150,200);m.va(150,200,150,500,150);m.sube(150,500);
 assert.deepEqual(m.h.splice(0),['caer'],'un golpe largo no enciende antes la caída rápida');
 m.baja(150,200);m.va(150,200,150,400,700);m.sube(150,400);
 assert.deepEqual(m.h.splice(0),['blando','fin'],'bajar despacio no cuesta la pieza');
});
test('deslizar hacia arriba guarda, una vez por gesto',()=>{
 const m=mano();
 assert.deepEqual(m.gesto(150,400,148,250,120),['guarda']);
});
test('al fijarse la pieza, el dedo que la bajaba no arrastra a la siguiente',()=>{
 const m=mano();
 m.baja(150,200);m.va(150,200,150,260,160);m.espera(200);assert.deepEqual(m.h.splice(0),['blando']);
 m.g.corta();assert.deepEqual(m.h.splice(0),['fin']);
 m.va(150,260,150,420,60);m.espera(300);m.sube(150,420);assert.deepEqual(m.h,[]);
});
test('dos dedos: uno arrastra y el otro gira',()=>{
 const m=mano();
 m.baja(100,300,1);m.va(100,300,140,300,60,1);m.baja(250,300,2);m.espera(40);m.sube(250,300,2);m.va(140,300,190,300,60,1);m.sube(190,300,1);
 assert.equal(m.h.filter(x=>x==='gira').length,1);assert.equal(m.h.filter(x=>x==='der').length,3);
});
test('sacudir el dedo no parece un programa: nunca más de PASOS_SEG por segundo',()=>{
 const ins=[];const m=mano({mueve(){ins.push(m.ahora());}});
 m.baja(20,300);for(let i=0;i<40;i++)m.va(i%2?290:20,300,i%2?20:290,300,60);
 assert.ok(ins.length>60);
 for(let i=0;i<ins.length;i++)assert.ok(ins.filter(t=>t>=ins[i]&&t<ins[i]+1000).length<=T.PASOS_SEG);
 assert.ok(T.PASOS_SEG<=35,'el verificador rechaza 50 acciones en un segundo, y hay que dejar sitio a girar y soltar');
});
test('«cabe al lado» mira la pared y la pila, sin tocar la partida',()=>{
 const s=TM.grabadora({cuenta:'x',sal:1,modo:'maraton'}).s,antes=JSON.stringify(s.p);
 assert.ok(T.cabeAlLado(TM,s,1));assert.ok(!T.cabeAlLado(TM,s,-9));assert.ok(!T.cabeAlLado(TM,s,9));
 for(let y=0;y<TM.H;y++)s.pozo[y*TM.W+TM.W-1]='I';
 let d=0;while(T.cabeAlLado(TM,s,d+1))d++;
 assert.equal(Math.max(...TM.celdas({...s.p,x:s.p.x+d}).map(c=>c[0])),TM.W-2,'se detiene antes de la columna llena');
 assert.equal(JSON.stringify(s.p),antes);assert.equal(T.cabeAlLado(TM,null,1),false);
});
test('los ajustes se leen con desconfianza',()=>{
 for(const malo of [null,3,'x',{modo:'volar',mano:7,vistas:-1}])assert.deepEqual(T.limpiaCfg(malo),{...T.DEFECTO,vistas:0});
 assert.equal(T.limpiaCfg({modo:'gestos'}).modo,'gestos');
});

/* ---------- acomodar la pantalla ---------- */
const DEFS={pozo:{min:[108,208],pozo:true,fijo:true},barra:{min:[200,40],fijo:true},cola:{min:[44,46],dir:[1.2,2]},mueve:{min:[88,48],fijo:true}},IDS=Object.keys(DEFS);
const BASE={pozo:{x:68,y:46,w:254,h:500},barra:{x:0,y:0,w:390,h:44},cola:{x:327,y:46,w:59,h:224},mueve:{x:6,y:551,w:149,h:105}};
const guarda=(c,W,H)=>Object.fromEntries(Object.entries(c).map(([b,r])=>[b,A.aFraccion(r,W,H)]));
test('acomodar: guardar y volver a poner no mueve nada',()=>{
 const g=A.limpia(guarda(BASE,390,664),IDS,DEFS),c=A.coloca(g,390,664,DEFS);
 for(const b of IDS)for(const k of ['x','y','w','h'])assert.ok(Math.abs(c[b][k]-BASE[b][k])<=1.5,`${b}.${k}: ${c[b][k]}`);
});
test('acomodar: con otro alto todo se achica parejo, cabe, y nada pasa a encimarse',()=>{
 const g=guarda(BASE,390,664),junta=(a,b)=>a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1;
 for(const [W,H] of TELEFONOS){
  const c=A.coloca(g,W,H,DEFS);
  for(const b of IDS){assert.ok(c[b].x>=-.1&&c[b].y>=-.1&&c[b].x+c[b].w<=W+.1&&c[b].y+c[b].h<=H+.1,`${b} en ${W}×${H}`);
   for(const o of IDS)if(o!==b)assert.ok(!junta(c[b],c[o]),`${b} y ${o} en ${W}×${H}`);}
  assert.equal(c.pozo.h-8,(c.pozo.w-8)*2,'el pozo sigue siendo 1 × 2');
 }
});
test('acomodar: estirar deja quieta la esquina contraria y respeta mínimos y bordes',()=>{
 const r=BASE.cola,e=A.estira(r,'so',-40,-300,390,664,DEFS.cola);
 assert.deepEqual([e.x+e.w,e.y],[r.x+r.w,r.y]);assert.equal(e.w,99);assert.equal(e.h,46);
 const f=A.estira(BASE.mueve,'se',999,999,390,664,DEFS.mueve);assert.deepEqual([f.x,f.y,f.x+f.w,f.y+f.h],[6,551,390,664]);
 for(const q of ['no','ne','so','se'])for(const [dx,dy] of [[-500,-500],[37,21],[500,500],[-60,90]]){
  const p=A.estira(BASE.pozo,q,dx,dy,390,664,DEFS.pozo);
  assert.equal(p.h-8,(p.w-8)*2);assert.ok(p.w>=106&&p.x>=-.1&&p.y>=-.1&&p.x+p.w<=390.1&&p.y+p.h<=664.1,q+dx+','+dy+JSON.stringify(p));
 }
 const m=A.mueve(BASE.cola,-80,9999,390,664);assert.deepEqual([m.x,m.y],[0,664-224]);
});
test('acomodar: lo guardado se lee con desconfianza',()=>{
 const g=guarda(BASE,390,664);
 for(const malo of [null,5,[],{},{...g,pozo:undefined},{...g,cola:{x:NaN,y:0,w:1,h:1}},{...g,cola:{x:'0',y:0,w:1,h:1}}])assert.equal(A.limpia(malo,IDS,DEFS),null);
 const r=A.limpia({...g,pozo:{x:9,y:-9,w:99,h:99,oculto:true},cola:{...g.cola,oculto:true},otro:1},IDS,DEFS);
 assert.deepEqual(r.pozo,{x:0,y:0,w:1,h:1},'el pozo no se puede esconder ni sacar de la pantalla');
 assert.equal(r.cola.oculto,true);assert.equal(r.otro,undefined);
});
test('acomodar: al cambiar de mano los botones quedan en espejo, y dos veces es igual',()=>{
 const g=guarda(BASE,390,664),x=g.mueve.x;A.espejo(g,['mueve']);assert.ok(g.mueve.x>.5);A.espejo(g,['mueve']);assert.ok(Math.abs(g.mueve.x-x)<1e-3);
});
test('acomodar: lo de dentro se ordena según la forma',()=>{
 assert.equal(A.direccion({w:200,h:60},DEFS.cola),'fila');assert.equal(A.direccion({w:50,h:200},DEFS.cola),'col');assert.equal(A.direccion({w:60,h:60},DEFS.cola),'');
});

/* ---------- cableado ---------- */
test('es solo pantalla y mandos: nada de esto toca las reglas ni la prueba',()=>{
 for(const f of ['tactil.js','acomodo.js']){
  const s=lee(f).replace(/\/\*[\s\S]*?\*\//g,'');
  assert.ok(!/TetrisMotor|TetrisVS|Club\.|grabadora|postMessage|\.pozo\[[^\]]*\]\s*=[^=]/.test(s),f);
 }
 const html=lee('index.html');
 for(const f of ['tactil.js','acomodo.js','movil.css'])assert.ok(html.indexOf(f)>0&&html.indexOf(f)<html.indexOf('game.js'),f);
});
test('la pausa y el volumen están siempre a la vista, y la barra no se puede esconder',()=>{
 assert.match(lee('index.html'),/id="hud"[\s\S]{0,400}id="hudPausa"[\s\S]{0,1600}data-volumen/);
 const b=A.bloques({}),g=guarda({...BASE},390,664);
 for(const k of ['pozo','barra','mueve','gira'])assert.equal(b[k].fijo,true,k);
 for(const elo of [false,true])for(const botones of [false,true]){
  const ids=A.ids(elo,botones),todo=Object.fromEntries(ids.map(k=>[k,{...g.cola,oculto:true}])),l=A.limpia(todo,ids,b);
  for(const k of ids)assert.equal(!!l[k].oculto,!b[k].fijo,k);
 }
});
test('la sala usa los mismos bloques y el mismo arreglo que la batalla del Club',()=>{
 const sala=fs.readFileSync('src/juegos/tetris.js','utf8');
 for(const f of ['tactil.js','acomodo.js'])assert.ok(sala.includes('juegos/club/tetris/'+f),f);
 assert.match(sala,/TA\.bloques\(/);assert.match(sala,/clave: TA\.CLAVE/);
 assert.equal(new Set([0,1,2,3,4,5,6,7].map(i=>A.cual(i&1,i&2,i&4))).size,8,'un arreglo por modo, posición y botones');
});
test('las cajas caben con uno o con siete rivales, y las piezas se distinguen',()=>{
 for(const [W,H] of TODOS)for(const elo of [false,true])for(const rivales of elo?[1,3,5,7]:[3]){
  const r=T.reparte(W,H,{elo}),m=T.medidas(r,{elo,rivales}),txt=`${W}×${H} ${r.tipo} rivales=${rivales} ${JSON.stringify(m.vars)}`;
  assert.ok(m.g.celda>=7&&m.c.sitios.every(q=>q.celda>=7),'piezas de menos de 7 px '+txt);
  assert.ok(m.g.h+26+(elo?0:0)<=(r.tira||r.ph+8),txt);assert.ok(m.c.h+26<=(r.tira||r.ph+8),txt);
  if(!elo)continue;
  const cols=r.tipo==='tira'?rivales:m.muchos?2:1,filas=Math.ceil(rivales/cols),ancho=r.tipo==='tira'?r.pw+8-m.vars.wg-m.vars.wc-10:r.lado;
  assert.ok(cols*(m.mini+2)+5*(cols-1)<=ancho+1,'rivales más anchos que su sitio '+txt);
  assert.ok(m.mini>=12,txt);
  if(r.tipo!=='tira')assert.ok(filas*(m.mini*2+(m.muchos?16:34))+5*(filas-1)<=r.ph+8-m.g.h-26,'rivales más altos que su sitio '+txt);
 }
});
