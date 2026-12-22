/* La mesa de Tetris Club (juegos/club/tetris/mesa.js): nada se sale ni se
   encima en ninguna resolución, y lo que alguien acomodó en un monitor sigue
   sirviendo en otro. */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const M=require('../../juegos/club/tetris/mesa.js');
const dir='../juegos/club/tetris/';
const PANTALLAS=[[560,500],[700,420],[844,300],[990,554],[1024,700],[1088,854],[1334,590],[1366,720],[1888,890],[2528,1380],[3408,1340],[3808,2060]];
const conCaja=p=>Object.fromEntries(Object.entries(p).map(([b,q])=>[b,{...q,w:M.NATURAL[b][0]*q.k,h:M.NATURAL[b][1]*q.k}]));
function sana(p,W,H,txt){
 const c=conCaja(p);
 for(const [b,q] of Object.entries(c)){
  assert.ok([q.x,q.y,q.k].every(Number.isFinite)&&q.k>0,txt+' '+b);
  assert.ok(q.x>=-1&&q.y>=-1&&q.x+q.w<=W+1&&q.y+q.h<=H+1,`${txt}: ${b} se sale`);
 }
 assert.deepEqual(M.pares(c),[],txt+': bloques encimados');
}

test('mesa automática: cabe todo y nada se encima, en cualquier pantalla',()=>{
 for(const [W,H] of PANTALLAS)for(const op of [{},{elo:true},{elo:true,barra:true}])sana(M.auto(W,H,null,op),W,H,`${W}×${H} ${JSON.stringify(op)}`);
});
test('mesa automática: el pozo crece con el monitor',()=>{
 const k=(W,H)=>M.auto(W,H,null,{}).pozo.k;
 assert.ok(k(1366,590)<k(1888,890)&&k(1888,890)<k(2528,1380)&&k(2528,1380)<k(3808,2060));
 assert.ok(k(1888,890)*M.NATURAL.pozo[1]>880,'usa todo el alto');
});
test('las plantillas también caben, en los dos grupos',()=>{
 for(const [W,H] of PANTALLAS)for(const elo of [false,true])for(const [id] of M.PLANTILLAS){
  const p=M.plantilla(id,W,H,null,elo);
  sana(p,W,H,`${id} ${W}×${H} elo=${elo}`);
  assert.deepEqual(Object.keys(p).sort(),(elo?M.BLOQUES:M.BLOQUES.slice(0,4)).slice().sort());
 }
});
test('guardar y volver a poner en la misma pantalla no mueve nada',()=>{
 const W=1888,H=890,p=M.plantilla('espejo',W,H,null,true),c=M.coloca(M.aGuardar(p,W,H,null),W,H,null);
 for(const b in p)for(const e of ['x','y'])assert.ok(Math.abs(p[b][e]-c[b][e])<1,`${b}.${e}`);
});
test('lo acomodado en un monitor cabe en los demás, sin encimarse',()=>{
 const p=M.auto(1888,890,null,{elo:true,barra:true});
 p.guarda.x=0;p.guarda.y=700;p.rivales.x=1888-M.NATURAL.rivales[0]*p.rivales.k;p.pozo.k*=.8;
 sana(p,1888,890,'el de partida');
 const g=M.aGuardar(p,1888,890,null);
 for(const [W,H] of PANTALLAS)sana(M.coloca(g,W,H,null),W,H,`${W}×${H}`);
 /* y más grande donde hay más sitio */
 assert.ok(M.coloca(g,3808,2060,null).pozo.k>2*p.pozo.k);
});
test('lo que se encimó a propósito se respeta',()=>{
 const p=M.auto(1888,890,null,{});p.guarda.x=p.pozo.x+10;p.guarda.y=p.pozo.y+10;
 const c=M.coloca(M.aGuardar(p,1888,890,null),1888,890,null);
 assert.ok(Math.abs(c.pozo.k-p.pozo.k)<.01,'no se achicó');
 assert.deepEqual(M.pares(c),['pozo|guarda']);
});
test('lo guardado se lee con desconfianza',()=>{
 const g=M.aGuardar(M.auto(1000,700,null,{}),1000,700,null);
 assert.deepEqual(M.limpia(g,false),g);
 assert.equal(M.limpia(g,true),null,'a la Batalla ELO le faltan bloques');
 for(const malo of [null,1,'x',[],{},{...g,pozo:{x:'1',y:0,k:1}},{...g,cola:{x:NaN,y:0,k:1}}])assert.equal(M.limpia(malo,false),null);
 const r=M.limpia({...g,pozo:{x:0,y:0,k:1e9,oculto:true,extra:1},cola:{...g.cola,n:99,acostado:true},guarda:{...g.guarda,acostado:true}},false);
 assert.deepEqual(r.pozo,{x:0,y:0,k:10},'el pozo no se puede esconder');
 assert.equal(r.cola.n,undefined);assert.equal(r.cola.acostado,true);assert.equal(r.guarda.acostado,undefined);
});
test('el imán arrima bordes y centros, y suelta lejos',()=>{
 assert.deepEqual(M.iman(96,50,[100],7),{d:4,l:100});
 assert.deepEqual(M.iman(72,50,[100],7),{d:3,l:100});
 assert.equal(M.iman(80,10,[200],7),null);
});
test('es solo pantalla: la mesa no toca la partida ni su prueba',()=>{
 const s=fs.readFileSync(dir+'mesa.js','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 assert.ok(!/TetrisMotor|TetrisVS|Club\.|pulsos|prueba|postMessage/.test(s));
 const html=fs.readFileSync(dir+'index.html','utf8');
 assert.ok(html.indexOf('mesa.js')>0&&html.indexOf('mesa.js')<html.indexOf('game.js'));
});
