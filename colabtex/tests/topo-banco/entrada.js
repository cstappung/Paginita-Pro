import {crearTopo} from "../../src/juegos/topo.js";
import {reducir,compromiso,pkTp,llaveTp,llaveRepTp,mezclaPr,quitaPr,rolTp,censoTp,jugadoresDe,TP_T} from "../../src/juegos/motor.js";
import {crearRobots} from "./robots.js";
import * as SON from "../../src/juegos/sonido.js";
import {salidaTp,TP_TILE,TP_MAPA} from "../../src/juegos/topo-mapa.js";
const N=+(new URLSearchParams(location.search).get('n')||7), YO='a';
const nom=['Lila','Tomás','Cata','Benja','Sofi','Nico','Vale','Mati','Isi','Lu'];
const H=window.H={p:null,est:null,sec:{},mod:null};
async function inicio(){
 const p={juego:'topo',estado:'jugando',cupo:10,semilla:+(new URLSearchParams(location.search).get('s')||5),jugadores:{},jugadas:{},tareas:5,topos:1};
 for(let i=0;i<N;i++){const u='abcdefghij'[i],sem=1000+i*7919+p.semilla*31,sal='s'+i;H.sec[u]={sem,sal};p.jugadores[u]={nombre:nom[i],orden:i,hmazo:await compromiso(sem,sal),pk:pkTp(sem,sal)};}
 H.p=p;H.est=reducir(p);
 const ctx={uid:YO,pid:'pid1',jugar:async j=>{mete(j);return true;},terminar(){},secreto:async()=>H.sec[YO],avatar:(j,s)=>'<span style="display:inline-block;width:'+s+'px;height:'+s+'px;border-radius:50%;background:#888"></span>'};
 H.mod=crearTopo(ctx);H.mod.montar(document.getElementById('host'));H.mod.actualizar(H.p,H.est);
 if(new URLSearchParams(location.search).get('juego'))window.POS={},H.cabeza=crearRobots(H,YO,mete);
 setInterval(robots,250);
}
function mete(j){const p=H.p;p.jugadas[String(Object.keys(p.jugadas).length).padStart(4,'0')]={at:Date.now(),...j};H.est=reducir(p);H.mod.actualizar(p,H.est);}
H.mete=mete;
async function robots(){
 const est=H.est;
 if(est.fase==='fin'&&H.cabeza&&!H.reveladas){H.reveladas=1;for(const j of est.jugadores)if(j.uid!==YO&&!est.semillas[j.uid])mete({t:'s',uid:j.uid,...H.sec[j.uid]});}
 if(est.fase!=='jugando')return;
 if(est.etapa==='reparto'){const u=est.debe[0];if(u===YO)return;const s=H.sec[u],R=est.reparto,m=R.orden.length,lr=llaveRepTp(await llaveTp(s.sem,s.sal),R.e);
  if(H.est!==est)return;
  mete(R.paso<m?{t:'mezcla',uid:u,e:R.e,x:await mezclaPr(R.x,lr,m)}:{t:'quita',uid:u,e:R.e,x:await quitaPr(R.x,lr,m,m,R.orden.indexOf(u))});return;}
 const C=est.censo;
 if(C)for(const u of C.part){if(u===YO||C.v[u]||Date.now()<C.desde+TP_T.censo)continue;const s=H.sec[u];const rol=await rolTp(est,u,s);const v=await censoTp(est,jugadoresDe(H.p),u,s,{tareas:H.cabeza&&rol!=='topo'?H.cabeza.hechas(u):0,vivo:!!est.vivos[u],topo:rol==='topo',luces:rol==='topo'&&window.SAB==='luces',gen:rol==='topo'&&window.SAB==='gen',radio:rol==='topo'&&window.SAB==='radio',derrumbe:rol==='topo'&&/^derrumbe:/.test(window.SAB||'')?+window.SAB.slice(9)+1:0});if(H.est.censo&&H.est.censo.f===C.f&&!H.est.censo.v[u])mete({t:'c',uid:u,f:C.f,v});}
 if(!window.POS&&est.tramo){window.POS={};const js=jugadoresDe(H.p);js.forEach((j,i)=>{if(j.uid!==YO){const q=salidaTp(i,js.length);window.POS[j.uid]={x:q.x,y:q.y,d:1,m:0,g:0,tn:0};}});}
}
/* Lo que la sala hace por el sonido: el tema del juego y destrabar el audio con el primer toque. */
window.SON=SON;SON.ambientar('topo');for(const e of ['pointerdown','keydown'])document.addEventListener(e,SON.activarAudio);
window.TP_MAPA=TP_MAPA;window.rolDe=async u=>rolTp(H.est,u,H.sec[u]);inicio();
