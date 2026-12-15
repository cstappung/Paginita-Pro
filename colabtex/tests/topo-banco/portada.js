/* La portada del salón (juegos/topo/portada.webp), pintada con los mineros del juego.
   Se regenera con `node tests/topo-banco/portada.mjs` (desde colabtex/). */
import { crearElenco, TP_ANIM } from "../../src/juegos/topo-personajes.js";
import { TP_PALETA as P } from "../../src/juegos/topo-estilo.js";
const S = 3, W = 132, H = 86;
const c = document.createElement("canvas"); c.width = W*S; c.height = H*S; document.body.appendChild(c);
const g = c.getContext("2d"); g.scale(S,S);
const E = crearElenco({ dpr: 3 });
// roca
let gr = g.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#120e0b"); gr.addColorStop(1,P.roca2); g.fillStyle=gr; g.fillRect(0,0,W,H);
// vetas de roca
g.strokeStyle="rgba(255,220,180,0.05)"; g.lineWidth=1;
for (const [x,y,l] of [[8,10,18],[40,6,14],[96,12,20],[70,22,10],[14,30,12],[112,30,12]]) { g.beginPath(); g.moveTo(x,y); g.lineTo(x+l,y+3); g.stroke(); }
// suelo de tierra
const piso = 58;
gr = g.createLinearGradient(0,piso,0,H); gr.addColorStop(0,P.tierra); gr.addColorStop(1,"#3b2c20"); g.fillStyle=gr;
g.beginPath(); g.moveTo(0,piso+2); g.quadraticCurveTo(W/2,piso-3,W,piso+1); g.lineTo(W,H); g.lineTo(0,H); g.fill();
// rieles
g.strokeStyle="#7a5a3c"; g.lineWidth=2; for (let x=-4;x<W;x+=11){ g.beginPath(); g.moveTo(x,H-6); g.lineTo(x+7,H-2); g.stroke(); }
g.strokeStyle="#8e9aa2"; g.lineWidth=1.2; g.beginPath(); g.moveTo(0,H-8); g.lineTo(W,H-6); g.moveTo(0,H-3); g.lineTo(W,H-1); g.stroke();
// vigas
const viga=(x)=>{ g.fillStyle=P.tabla; g.strokeStyle=P.borde; g.lineWidth=1.2; g.beginPath(); g.roundRect(x,4,6,piso,1.5); g.fill(); g.stroke(); g.fillStyle="rgba(255,255,255,0.12)"; g.fillRect(x+1,5,1.5,piso-2); };
viga(4); viga(W-10);
g.fillStyle=P.tabla; g.beginPath(); g.roundRect(0,2,W,6,1.5); g.fill(); g.stroke();
// lámpara colgante y su cono
const lx=58, ly=14;
gr=g.createRadialGradient(lx,ly+40,2,lx,ly+40,62); gr.addColorStop(0,"rgba(255,200,97,0.38)"); gr.addColorStop(1,"rgba(255,200,97,0)"); g.fillStyle=gr; g.fillRect(0,0,W,H);
g.strokeStyle="#2b2420"; g.lineWidth=1; g.beginPath(); g.moveTo(lx,8); g.lineTo(lx,ly-3); g.stroke();
g.fillStyle="#3d4449"; g.beginPath(); g.moveTo(lx-5,ly+1); g.lineTo(lx+5,ly+1); g.lineTo(lx+3,ly-3); g.lineTo(lx-3,ly-3); g.closePath(); g.fill(); g.stroke();
g.fillStyle="#fff3c4"; g.beginPath(); g.arc(lx,ly+2,2,0,Math.PI*2); g.fill();
// mineros (escala 0.82)
const k = 0.8;
const pon=(x,y,m,t)=>{ g.save(); g.translate(x,y); g.scale(k,k); E.pinta(g,{x:0,y:0,...m},t); g.restore(); };
pon(30, 74, {dir:"e", anim:"quieto", desde:0, color:1}, 0);
pon(64, 77, {dir:"s", anim:"usa", desde:0, color:0}, TP_ANIM.usa.ms*0.3);
// el topo asomando de su madriguera, con ojos que brillan
pon(104, 72, {dir:"s", anim:"sube", desde:0, color:2}, TP_ANIM.sube.ms*0.62);
gr=g.createRadialGradient(104,46,0,104,46,14); gr.addColorStop(0,"rgba(255,122,217,0.35)"); gr.addColorStop(1,"rgba(255,122,217,0)"); g.fillStyle=gr; g.fillRect(88,30,32,32);
// viñeta
gr=g.createRadialGradient(W/2,H/2,30,W/2,H/2,90); gr.addColorStop(0,"rgba(0,0,0,0)"); gr.addColorStop(1,"rgba(0,0,0,0.55)"); g.fillStyle=gr; g.fillRect(0,0,W,H);
window.png = c.toDataURL("image/webp",0.9);
