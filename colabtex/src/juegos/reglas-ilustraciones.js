/* Diagramas propios del manual. Sin imágenes externas ni estado de partida. */
import {paisajeNorte,teclaAuto,escudo,AUTOS} from './typerace-arte.js';
let nCielo=0;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const C={verde:'#8cddb3',azul:'#88caff',rojo:'#ff9c9c',oro:'#f6d47e',violeta:'#c5b3ff',blanco:'#f2f5ff',gris:'#9eaac3'};
const txt=(x,y,t,size=17,color='#e6edf9',anchor='start')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="system-ui,sans-serif" text-anchor="${anchor}">${esc(t)}</text>`;
const rect=(x,y,w,h,fill='#273650',stroke='#465773',rx=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const circle=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line=(x,y,a,b,color=C.verde,w=4)=>`<path d="M${x} ${y} L${a} ${b}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const svg=(nombre,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 250" role="img" aria-label="${esc(nombre)}"><title>${esc(nombre)}</title><rect width="480" height="250" rx="14" fill="#142139"/>${body}</svg>`;
const tarjeta=(x,y,v,col='blanco',sub='',w=58)=>rect(x,y,w,76,C[col]||col,'#ffffff55',9)+txt(x+w/2,y+43,v,Math.min(25,(w-10)/(String(v).length*.65)),'#17243b','middle')+txt(x+w/2,y+64,sub,Math.min(11,(w-6)/Math.max(1,sub.length*.6)),'#273650','middle');
/* Filas: [etiqueta, [[valor,color,subtítulo], ...]]. */
export const cartas=(filas,nota='')=>svg(filas.map(([n,cs])=>n+': '+cs.map(c=>c.join(' ')).join(', ')).join('. '),filas.map(([n,cs],i)=>{
 const y=24+i*110,w=Math.min(58,390/Math.max(1,cs.length)-8),x=(480-cs.length*(w+8)+8)/2;
 return txt(24,y,n,15)+cs.map((c,k)=>tarjeta(x+k*(w+8),y+10,c[0],c[1],c[2]||'',w)).join('');
}).join('')+(nota?txt(456,238,nota,12,C.gris,'end'):''));
export const cart=(a,b,nota='')=>cartas([a,...(b?[b]:[])],nota);
const dado=(x,y,n,color='blanco')=>{
 const pos={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 return rect(x,y,44,44,C[color],'#ffffff44',8)+pos[n].map(([a,b])=>circle(x+22+a*11,y+22+b*11,3.5,'#17243b')).join('');
};
export const dados=(filas,nota)=>svg(nota,filas.map(([nom,ds,marca],i)=>txt(24,30+i*95,nom,16)+ds.map((n,k)=>dado(24+54*k,43+i*95,n,marca&&marca(n)?'oro':'blanco')).join('')).join('')+txt(24,237,nota,16,C.verde));
export const tablero=(nombre,cols,rows,celdas,especial={})=>{
 const z=Math.min(54,360/cols,198/rows),ox=(480-cols*z)/2,oy=(250-rows*z)/2;
 return svg(nombre,Array.from({length:cols*rows},(_,i)=>{
  const x=ox+i%cols*z,y=oy+Math.floor(i/cols)*z,v=celdas[i],col=especial[i];
  return rect(x+2,y+2,z-4,z-4,col?C[col]:'#24344e',col?'#fff8':'#465773',5)+(v?txt(x+z/2,y+z/2+7,v,Math.min(23,z*.5),col?'#152139':'#ecf4ff','middle'):'');
 }).join(''));
};
export const orbes=estado=>svg('Esquina y vecinas: '+estado.map((n,i)=>`celda ${i+1}, ${n} orbes`).join('; '),[0,1,2,3].map(i=>{
 const x=151+i%2*90,y=30+Math.floor(i/2)*90,n=estado[i];return rect(x,y,84,84)+(n?Array.from({length:n},(_,k)=>circle(x+30+k*22,y+42,12,C.verde)).join(''):'');
}).join(''));
export const reversi=k=>tablero('Negras encierran y convierten las blancas',5,1,k===0?['●','○','○','','']:k===1?['●','○','○','●','']:['●','●','●','●',''],{0:'azul',...(k?{3:'verde'}:{}),...(k===2?{1:'azul',2:'azul'}:{})});
export const cajas=cerrado=>svg('Caja '+(cerrado?'cerrada por el lado derecho':'con tres lados'),(cerrado?rect(165,40,150,150,'#365d54','#365d54',0):'')+line(165,40,315,40)+line(165,40,165,190)+line(165,190,315,190)+(cerrado?line(315,40,315,190,C.oro,7):'')+[[165,40],[315,40],[165,190],[315,190]].map(([x,y])=>circle(x,y,7,C.blanco)).join('')+txt(240,129,cerrado?'+1':'?',32,C.blanco,'middle'));
const persona=(x,y,gorro,ropa,bolso=false)=>circle(x,y,5,C.oro)+rect(x-6,y+7,12,18,ropa,'none',2)+rect(x-6,y-6,12,4,gorro,'none',1)+(bolso?rect(x+6,y+9,5,10,C.violeta,'none',2):'');
export const paisaje=mostrar=>svg(mostrar?'Persona buscada: gorro rojo, camiseta verde y mochila; círculo de solución':'Multitud con prendas parecidas; busca gorro rojo, camiseta verde y mochila',rect(18,18,444,214,'#233e3c','#45635b',16)+Array.from({length:30},(_,i)=>{
 if(i===14)return "";
 const x=40+i%10*44,y=50+Math.floor(i/10)*65;
 return persona(x,y,i%4?C.azul:C.rojo,i%3?C.verde:C.oro,i%3===1&&i%4!==0);
}).join('')+persona(222,115,C.rojo,C.verde,true)+rect(202,138,52,22,'#866e4d','#b4a380',3)+(mostrar?`<circle cx="222" cy="122" r="27" fill="none" stroke="${C.oro}" stroke-width="3"/>`:'')+txt(240,220,'Gorro rojo · Camiseta verde · Mochila',14,C.blanco,'middle'));
export const tiro=etapa=>svg('Tiro en arco: moverse, apuntar, disparar; ejemplo sin viento',`<path d="M0 205 L0 175 Q100 155 180 186 T480 160 V250 H0" fill="#476b58"/>`+circle(65,153,12,C.azul)+circle(406,148,12,C.rojo)+line(65,153,95,133,C.azul,7)+(etapa>=1?`<path d="M85 143 Q235 -45 396 140" fill="none" stroke="${C.oro}" stroke-width="3" stroke-dasharray="7 8"/>`:'')+(etapa===2?circle(386,135,27,'#ffcc6755')+circle(386,135,13,C.oro):'')+txt(24,32,etapa===0?'1 · Muévete':etapa===1?'2 · Apunta y carga':'3 · Suelta para disparar',19));
export const orbita=etapa=>svg(['Apunta desde tu base: ángulo y potencia','La gravedad curva la sonda y recoge estrellas','El satélite sigue moviéndose en turnos futuros'][etapa],circle(245,125,34,C.oro)+circle(340,62,13,C.violeta)+rect(22,170,40,40,C.azul)+txt(42,197,'A',20,'#142139','middle')+[[103,101],[168,68],[310,179],[364,171]].map(([x,y])=>txt(x,y,'✦',23,C.blanco,'middle')).join('')+`<path d="M62 179 Q88 130 113 115" fill="none" stroke="${C.azul}" stroke-width="4"/>`+(etapa>0?`<path d="M113 115 C160 20 330 30 352 100 S280 234 163 199" fill="none" stroke="${C.azul}" stroke-width="3" stroke-dasharray="5 7"/>`+circle(etapa===1?350:163,etapa===1?91:199,8,C.azul):'')+txt(24,30,etapa===0?'Ángulo + potencia':etapa===1?'La gravedad curva el vuelo':'Sigue capturando en otros turnos',17)+txt(456,235,'Trayectoria ilustrativa',12,C.gris,'end'));
export const serpiente=(body,fruta,portales=[])=>{
 const c=Array(40).fill(''),col={};body.forEach((i,k)=>{c[i]=k===0?'●':'•';col[i]='verde';});if(fruta!=null){c[fruta]='◆';col[fruta]='oro';}portales.forEach(i=>{c[i]='◎';col[i]='violeta';});return tablero('Cabeza ●, cuerpo •, fruta ◆ y portales ◎',8,5,c,col);
};
export const tetris=estado=>{
 const c=Array(48).fill(''),col={};for(let i=40;i<48;i++){if(estado<2&&i===43)continue;if(estado<2){c[i]='■';col[i]='azul';}}
 (estado===0?[11,19,27,35]:estado===1?[19,27,35,43]:[27,35,43]).forEach(i=>{c[i]='■';col[i]='oro';});
 return tablero('La pieza completa una fila; al borrarse, las celdas superiores bajan',8,6,c,col);
};
export const isla=tipo=>svg(tipo===2?'El ladrón bloquea el terreno: no produce recursos':'Trigo 8: poblado en vértice y camino en arista',`<path d="M240 35l92 53v106l-92 53-92-53V88z" fill="#bba563" stroke="#ead9a2" stroke-width="3"/>`+circle(240,128,26,'#fff0c7')+(tipo===2?circle(240,112,10,'#152139')+rect(227,123,26,27,'#152139','#fff',5):txt(240,136,'8',25,'#342a22','middle'))+line(148,88,240,35,C.azul,8)+`<path d="M137 76l11-10 11 10v17h-22z" fill="${C.azul}" stroke="#142139" stroke-width="2"/>`+(tipo>0?`<path d="M319 78h10V65h14v28h-24z" fill="${C.rojo}" stroke="#142139" stroke-width="2"/>`:'')+txt(24,30,tipo===0?'Vértice: poblado · Arista: camino':tipo===2?'Ladrón: terreno bloqueado':'Sale 8: producen los edificios vecinos',16)+(tipo>0?rect(12,198,456,34,'#142139','#142139',8):'')+(tipo===2?txt(240,219,'Este terreno no produce recursos',16,C.oro,'middle'):tipo>0?txt(24,219,'Poblado: 1 trigo',16,C.azul)+txt(290,219,'Ciudad: 2 trigo',16,C.rojo):''));
/* Ajedrez: un trozo de tablero con piezas escritas en texto. Aquí el
   manual sí usa caracteres, como el resto de ilustraciones; el peón negro
   lleva el selector de texto para que ningún sistema lo pinte como emoji. */
export const ajedrez=(nombre,cols,rows,celdas,marcas={})=>{
 const z=Math.min(48,420/cols,214/rows),ox=(480-cols*z)/2,oy=(250-rows*z)/2;
 return svg(nombre,Array.from({length:cols*rows},(_,i)=>{
  const c=i%cols,f=Math.floor(i/cols),x=ox+c*z,y=oy+f*z,v=celdas[i]||'',m=marcas[i];
  const fondo=m?C[m]:((c+f)%2?'#8a6a4c':'#d8c3a0');
  return `<rect x="${x}" y="${y}" width="${z}" height="${z}" fill="${fondo}"/>`+(v?txt(x+z/2,y+z*.72,v==='♟'?'♟︎':v,z*.68,'#17120c','middle'):'');
 }).join('')+`<rect x="${ox}" y="${oy}" width="${cols*z}" height="${rows*z}" fill="none" stroke="#465773" stroke-width="2"/>`);
};
/* FANAL: la formación de polillas, los cascos, el fanal con su llama y el
   metrónomo de abajo. `etapa`: 0 tiro fuera del pulso, 1 tiro afinado, 2 el
   barrido del Faro con su sector, 3 el muro de la Esfinge con su hueco. */
const polillaF=(x,y,c='#b8a088')=>`<path d="M${x} ${y+6}l-2-6l-9-6l-2 9l9 1zM${x} ${y+6}l2-6l9-6l2 9l-9 1z" fill="${c}"/><path d="M${x} ${y-5}v11" stroke="#3a2a22" stroke-width="2.4" stroke-linecap="round"/>`;
const farolF=(x,y)=>`<path d="M${x-16} ${y+10}h32l-5 7h-22z" fill="#6b4a32"/>`+rect(x-7,y-10,14,20,'#2a1a10','#d9a85b',3)+`<path d="M${x} ${y+5}c-5-4-4-9 0-13c4 4 5 9 0 13z" fill="#ffcf6b"/>`;
const cascoF=x=>`<path d="M${x-26} 196q26-30 52 0v8h-12q-14-10-28 0h-12z" fill="#5a4232" stroke="#7d5c40" stroke-width="2"/>`;
export const fanal=etapa=>{
 const nombre=['El tiro sale fuera del pulso: un tiro normal','El tiro cae en el pulso: sale afinado, dorado, y el multiplicador sube','El Faro anuncia su barrido con dos líneas: el sector entre ellas se ilumina','La Esfinge baja un muro de polvo con un solo hueco, que su marca señala'][etapa];
 let cuerpo=`<rect x="0" y="0" width="480" height="250" rx="14" fill="#0e0b1e"/>`;
 if(etapa<2){
  cuerpo+=[0,1,2,3,4,5].map(i=>polillaF(130+i*44,46,i%2?'#c47a3c':'#b8a088')).join('')+[0,1,2,3,4,5].map(i=>polillaF(130+i*44,82,'#9a4a62')).join('');
  cuerpo+=cascoF(150)+cascoF(330)+farolF(240,216);
  cuerpo+=etapa===1?line(240,180,240,120,C.oro,6)+circle(240,118,7,'#fff6d8'):line(240,180,240,130,'#ffe6a8',3);
  // El metrónomo: corcheas chicas, pulsos grandes; el que suena, encendido.
  [0,1,2,3,4,5,6].forEach(i=>{const pulso=[0,2,4].includes(i),on=i===2;cuerpo+=`<rect x="${330+i*16}" y="${pulso?226:231}" width="${on?6:4}" height="${pulso?12:7}" fill="${on?(etapa===1?C.oro:'#fff6d8'):'#8a7a9a'}"/>`;});
  cuerpo+=txt(24,34,etapa===1?'Afinado: doble daño y atraviesa':'Fuera del pulso',17,etapa===1?C.oro:C.blanco)+txt(330,218,'pulso',12,C.gris)+(etapa===1?txt(24,236,'multiplicador ×2',16,C.oro):'');
 }else if(etapa===2){
  cuerpo+=`<rect x="226" y="20" width="28" height="40" rx="4" fill="#2e4442" stroke="#b08a50" stroke-width="3"/>`+circle(240,40,7,'#e6f2d8');
  cuerpo+=`<path d="M240 44L470 235L300 235Z" fill="#e6f6dc" opacity=".22"/>`;
  for(let k=0;k<14;k++){cuerpo+=circle(240+k*16.4,44+k*13.6,2,'#e6f6dc');cuerpo+=circle(240+k*4.3,44+k*13.6,1.6,'#e6f6dc88');}
  cuerpo+=cascoF(330)+`<path d="M318 204L344 204L392 250L355 250Z" fill="#0e0b1e" opacity=".85"/>`+farolF(120,216);
  cuerpo+=txt(24,34,'Sal del sector o escóndete tras un casco',16,C.verde);
 }else{
  cuerpo+=`<path d="M170 34q70-30 140 0l-20 10q-50-16-100 0z" fill="#241a2c" stroke="#9a86b8" stroke-width="2"/>`;
  for(let i=0;i<24;i++)if(i<14||i>16)cuerpo+=`<rect x="${12+i*19}" y="120" width="12" height="8" fill="#8a5cff"/>`;
  cuerpo+=`<path d="M${12+15*19+6} 92l-9-10h18z" fill="#e8dcc8"/>`+circle(12+15*19+6,76,9,'#e8dcc855');
  cuerpo+=farolF(12+15*19+6,216)+txt(24,34,'Busca el hueco que señala la marca',16,C.violeta);
 }
 return svg(nombre,cuerpo);
};
/* Trastienda: el plano de las oficinas, visto desde arriba. */
export const trastienda=(etapa,sola)=>{
 const nombres=['Los tubos de acero van de la puerta a los tableros','Cada tablero apaga una parte del lugar','Te detienes y él da un paso de más','Encerrado: los golpes dicen dónde','Mantener el botón frente al casillero lo abre'];
 const muro='#c9b45a',piso='#3a3418',tab=(x,y,on)=>rect(x-11,y-15,22,30,on?'#5b6b5a':'#2a2f2a','#142139',3)+line(x,y-6,x,y+6,on?C.rojo:C.gris,4);
 const casi=(x,y,col)=>rect(x-15,y-24,30,48,'#5d7a6a',col,3)+[0,1,2].map(i=>line(x-8,y-14+i*6,x+8,y-14+i*6,'#142139',2)).join('');
 const el=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="13" fill="#0b0a06" stroke="${C.rojo}"/>`+circle(x-3,y-4,1.6,'#fff')+circle(x+3,y-4,1.6,'#fff');
 const yo=(x,y,col=C.azul)=>circle(x,y,10,col,'#142139');
 let c=rect(18,18,444,214,piso,muro,8);
 if(etapa<2){const luz=etapa===0;c+=line(180,18,180,120,muro,6)+line(310,130,310,232,muro,6)+rect(34,96,26,58,'#14532d',C.verde,3)+txt(47,172,'SALIDA',11,C.verde,'middle');
  c+=line(60,110,240,110,'#aab4bd',4)+line(240,50,240,200,'#aab4bd',4)+line(240,50,410,50,'#aab4bd',4)+line(240,200,400,200,'#aab4bd',4)+tab(240,170,luz)+tab(420,50,true)+tab(410,200,true)+yo(120,140);
  if(!luz)c+=rect(186,122,120,106,'#000c','none',2)+tab(240,170,false)+txt(240,222,'A OSCURAS',11,C.gris,'middle');}
 else if(etapa===2)c+=yo(120,125)+txt(120,160,'QUIETO',13,C.azul,'middle')+[180,220,260,300].map((x,i)=>`<ellipse cx="${x}" cy="${118+(i%2)*14}" rx="8" ry="4" fill="${i?'#8d7826':C.rojo}"/>`).join('')+el(345,125)+txt(180,100,'UNO DE MÁS',12,C.rojo,'middle');
 else c+=casi(350,125,etapa===3?C.oro:C.verde)+(etapa===3?[24,36,48].map(r=>`<circle cx="350" cy="125" r="${r+8}" fill="none" stroke="${C.oro}" stroke-width="2" opacity="${1-r/60}"/>`).join('')+txt(350,205,'¡TOC, TOC!',14,C.oro,'middle')+yo(110,125,C.verde)+line(130,125,270,125,C.verde,2):yo(318,125,C.verde)+yo(388,125)+circle(240,125,17,'#142139',C.oro)+txt(240,131,'E',16,C.blanco,'middle'));
 if(sola)c=rect(18,18,444,214,piso,muro,8)+el(110,125)+casi(350,125,C.azul)+yo(350,128)+txt(350,205,'ESCONDITE',13,C.azul,'middle')+[150,190,230].map((x,i)=>`<ellipse cx="${x}" cy="${118+(i%2)*14}" rx="8" ry="4" fill="${C.rojo}" opacity="${1-i*.28}"/>`).join('');
 return svg(sola?'Metido en un casillero mientras él pasa':nombres[etapa],c);
};
/* Boxhead: vista de arriba, cabezas cuadradas, combo y explosiones. */
const cabeza=(x,y,col,dir='→')=>rect(x-11,y-11,22,22,col,'#142139',3)+txt(x,y+5,dir,13,'#142139','middle');
export const boxhead=etapa=>{
 const nombres=['Una baja tras otra sube el multiplicador','El barril revienta y se lleva a todos los cercanos','Las armas llegan con el multiplicador más alto','En supervivencia, quien cae vuelve en el nivel siguiente','En versus gana el primero en llegar a la meta de bajas'];
 const suelo=rect(18,18,444,214,'#4a4536','#6b6450',12)+[60,140,220,300,380].map(x=>line(x,30,x,220,'#57513f',1)).join('');
 let c='';
 if(etapa===0){c=cabeza(90,125,C.azul)+line(104,125,230,125,C.oro,3)+[250,300,350].map((x,i)=>circle(x,125-(i%2)*20,11,i?'#7fa36a':'#7fa36a88')).join('')+rect(300,190,150,26,'#142139','#465773',6)+rect(304,195,100,16,C.oro,'none',3)+txt(428,209,'×3',16,C.oro,'middle');}
 else if(etapa===1){c=cabeza(80,170,C.azul,'↗')+rect(232,92,26,32,'#c0563f','#142139',4)+circle(245,108,62,'#ffb34744')+circle(245,108,30,'#ffd36b88')+[[205,80],[290,95],[250,160],[200,140]].map(([x,y])=>circle(x,y,10,'#7fa36a')).join('')+line(96,158,232,112,C.oro,3);}
 else if(etapa===2){c=['PISTOLA ×1','UZI ×5','ESCOPETA ×10','BARRILES ×15','GRANADAS ×20','MURO ×25','COHETES ×30','CARGAS ×40'].map((t,i)=>rect(34+(i%4)*108,60+Math.floor(i/4)*80,96,56,i<3?C.oro:'#273650','#465773',6)+txt(82+(i%4)*108,93+Math.floor(i/4)*80,t,12,i<3?'#142139':C.gris,'middle')).join('');}
 else if(etapa===3){c=cabeza(120,120,C.azul)+cabeza(190,140,C.verde)+rect(300,110,22,22,'#55606b','#142139',3)+txt(311,160,'CAÍDO',12,C.rojo,'middle')+txt(240,215,'Nivel limpio → vuelve al empezar el siguiente',15,C.verde,'middle');}
 else {c=cabeza(120,125,C.azul,'→')+cabeza(330,125,C.rojo,'←')+line(134,125,316,125,C.oro,3)+txt(120,170,'A: 9',16,C.azul,'middle')+txt(330,170,'B: 7',16,C.rojo,'middle')+txt(240,215,'Meta: 10 bajas',16,C.oro,'middle');}
 return svg(nombres[etapa],suelo+c);
};
/* BT3: las pantallas de verdad, dibujadas en chico. `escena` dice cuál: la sala del duelo, la pelea (barras de vida y
   reloj), el K.O., el marcador con la revancha, dar la victoria; los inscritos del torneo, la llave (arrastrar, el
   ganador que sube, la copa), los personajes con candado y el menú de un jugador. Fondo azul noche y naranja de la sala. */
const B3={naranja:'#ff8a00',noche:'#101a33',caja:'#1c2a4f',borde:'#3a5aa8',vida:'#f5c400',ki:'#4fc3ff'};
const b3cara=(x,y,col,letra,r=15)=>circle(x,y,r,col,'#0b1226')+txt(x,y+5,letra,r>12?14:11,'#0b1226','middle');
const b3boton=(x,y,w,t,fill=B3.naranja,col='#2a1300')=>rect(x,y,w,30,fill,'#ffd18a',15)+txt(x+w/2,y+20,t,14,col,'middle');
const b3ficha=(x,y,w,t,on)=>rect(x,y,w,24,on?B3.naranja:'#24345f',on?'#ffd18a':B3.borde,12)+txt(x+w/2,y+16,t,12,on?'#2a1300':C.blanco,'middle');
const b3slot=(x,y,w,nom,col,extra='')=>rect(x,y,w,28,B3.caja,B3.borde,6)+(col?b3cara(x+16,y+14,col,nom[0],10):circle(x+16,y+14,10,'#24345f',B3.borde))+txt(x+32,y+19,nom,12,col?C.blanco:C.gris)+extra;
const b3barra=(x,y,w,p,der)=>rect(x,y,w,12,'#2b0d12','#000',3)+`<rect x="${der?x+w-w*p:x}" y="${y+1}" width="${w*p}" height="10" rx="2" fill="${B3.vida}"/>`;
export const bt3=escena=>{
 const N={vest:'La sala del duelo: los dos con el disco listo, el anfitrión elige las reglas',pelea:'La pelea: barras de vida, ki y el reloj del round',
  ko:'K.O.: el juego anota solo al ganador',marcador:'De vuelta en la sala: el marcador y la revancha',dar:'Dar la victoria: dos clics para confirmar',
  inscritos:'Los inscritos del torneo y las CPU para completar',arrastra:'La llave: arrastra a un peleador sobre otro para cambiarlos',
  avanza:'El ganador sube a la ronda siguiente',copa:'El campeón se lleva la copa',vetos:'Los vetados salen con candado en la selección',
  modos:'Un jugador: el menú de modos y la dificultad',cpu:'Contra la CPU: la batalla, el tiempo y Jugar'};
 let c='';
 if(escena==='vest'){
  const carta=(x,col,nom,rol)=>rect(x,28,150,118,B3.caja,col,12)+b3cara(x+75,62,col,nom[0],20)+txt(x+75,102,nom,16,C.blanco,'middle')+txt(x+75,120,rol,12,C.oro,'middle')+txt(x+75,138,'● Disco listo',12,C.verde,'middle');
  c=carta(40,B3.naranja,'Ana','👑 Anfitrión · J1')+carta(290,'#5689e5','Beto','J2')+txt(240,96,'VS',26,B3.naranja,'middle')
   +b3ficha(40,160,70,'Single',1)+b3ficha(116,160,60,'240 s',1)+b3ficha(182,160,70,'No OP',1)+b3boton(300,200,140,'¡A pelear!')+txt(40,222,'Las reglas las elige Ana',12,C.gris);
 }else if(escena==='pelea'){
  c=b3barra(20,20,180,.72,0)+b3barra(280,20,180,.35,1)+txt(20,52,'Goku',13,C.blanco)+txt(460,52,'Vegeta',13,C.blanco,'end')
   +rect(214,12,52,30,'#000','#f5c400',6)+txt(240,34,'187',17,C.oro,'middle')
   +`<rect x="20" y="58" width="120" height="6" rx="3" fill="${B3.ki}"/><rect x="380" y="58" width="60" height="6" rx="3" fill="${B3.ki}"/>`
   +circle(140,150,26,B3.naranja,'#ffd18a')+circle(340,140,26,'#5689e5','#bcd4ff')+line(168,148,312,141,B3.ki,6)+circle(312,141,10,'#e8f7ff')
   +txt(240,226,'Cada uno con su teclado o su mando',13,C.gris,'middle');
 }else if(escena==='ko'){
  c=b3barra(20,20,180,.4,0)+b3barra(280,20,180,0,1)+`<text x="240" y="130" fill="${B3.naranja}" stroke="#2a1300" stroke-width="3" font-size="64" font-weight="900" font-family="system-ui,sans-serif" text-anchor="middle">K.O.</text>`
   +rect(130,160,220,40,'#2a1d05',C.oro,10)+txt(240,186,'Gana Ana · se anota sola',15,C.oro,'middle')+txt(240,226,'La sala espera la celebración y el menú del juego',12,C.gris,'middle');
 }else if(escena==='marcador'){
  c=b3cara(120,60,B3.naranja,'A',22)+b3cara(360,60,'#5689e5','B',22)+txt(240,72,'2 – 1',34,C.oro,'middle')+txt(120,104,'Ana',14,C.blanco,'middle')+txt(360,104,'Beto',14,C.blanco,'middle')
   +b3boton(150,128,180,'🔁 ¡Acepto la revancha!')+txt(240,190,'Beto quiere la revancha.',13,C.blanco,'middle')+txt(240,214,'Empieza sola, con las mismas reglas',13,C.gris,'middle');
 }else if(escena==='dar'){
  c=txt(240,40,'La pelea 3 quedó sin resultado',15,C.blanco,'middle')+rect(50,62,380,52,B3.caja,B3.borde,10)+txt(64,93,'🏆 Dar la victoria:',14,C.oro)
   +b3ficha(210,76,90,'Ana',0)+b3ficha(310,76,90,'Beto',0)+rect(50,132,380,52,B3.caja,C.oro,10)+b3boton(150,143,180,'✓ Confirmar: gana Ana','#f6d47e')
   +txt(240,214,'Primer clic elige, el segundo confirma',13,C.gris,'middle');
 }else if(escena==='inscritos'){
  const fila=(y,col,nom,der)=>rect(30,y,420,32,B3.caja,B3.borde,8)+(col?b3cara(50,y+16,col,nom[0],11):circle(50,y+16,11,'#3bd17a','#0b1226'))+txt(70,y+21,nom,13,C.blanco)+txt(436,y+21,der,12,C.gris,'end');
  c=fila(18,B3.naranja,'Ana','👑 Organiza · ● Disco listo')+fila(56,'#5689e5','Beto','● Disco listo')+fila(94,'','CPU 1','Nivel 3 · Normal')
   +b3ficha(30,140,150,'＋ Agregar una CPU',0)+b3ficha(188,140,140,'Rellenar con CPU',0)+b3boton(150,184,180,'¡Empezar torneo!')+txt(240,236,'Mínimo 3, contando las CPU',12,C.gris,'middle');
 }else if(escena==='arrastra'||escena==='avanza'||escena==='copa'){
  const L=(r,k)=>({x:[22,180,330][r],y:r===0?[30,70,130,170][k]:r===1?[50,150][k]:100});
  const ronda0=escena==='arrastra'?[['Ana',B3.naranja],['CPU 1',''],['Beto','#5689e5'],['Carla','#8b5cf6']]:[['Ana',B3.naranja],['CPU 1',''],['Beto','#5689e5'],['Carla','#8b5cf6']];
  c=txt(80,20,'Semifinal',12,C.oro,'middle')+txt(240,20,'Final',12,C.oro,'middle')+txt(400,20,'Campeón',12,C.oro,'middle');
  ronda0.forEach(([n,col],k)=>{const p=L(0,k),pierde=escena!=='arrastra'&&(n==='CPU 1'||(escena==='copa'&&n==='Carla'));c+=b3slot(p.x,p.y,120,n,col)+(pierde?line(p.x+28,p.y+14,p.x+110,p.y+14,C.rojo,2):'');});
  c+=line(142,58,160,58,B3.borde,2)+line(160,58,160,79,B3.borde,2)+line(142,158,160,158,B3.borde,2)+line(160,158,160,124,B3.borde,2)+line(160,100,180,100,B3.borde,2);
  const f1=escena==='arrastra'?['Por definir','']:['Ana',B3.naranja], f2=escena==='copa'?['Beto','#5689e5']:['Por definir',''];
  c+=b3slot(180,72,130,f1[0],f1[1])+b3slot(180,104,130,f2[0],f2[1]);
  c+=rect(340,66,120,72,'#2a1d05',escena==='copa'?C.oro:B3.borde,10)+txt(400,98,'🏆',24,C.oro,'middle')+txt(400,126,escena==='copa'?'Ana':'Por definir',13,escena==='copa'?C.oro:C.gris,'middle')+(escena==='copa'?txt(400,82,'👑',16,C.oro,'middle'):'');
  if(escena==='arrastra')c+=`<path d="M100 84 C150 100 150 120 100 140" stroke="${B3.naranja}" stroke-width="3" fill="none" stroke-dasharray="6 4" marker-end="url(#b3f)"/><defs><marker id="b3f" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${B3.naranja}"/></marker></defs>`
   +b3ficha(22,212,110,'🔀 Mezclar',0)+txt(146,229,'o toca uno y después el otro',12,C.gris);
  else if(escena==='avanza')c+=line(310,86,330,86,C.verde,3)+txt(240,226,'Ana ganó a la CPU 1 y espera en la final',13,C.verde,'middle');
  else c+=txt(240,226,'Ana gana la final y el torneo',14,C.oro,'middle');
 }else if(escena==='vetos'){
  c=b3ficha(14,18,70,'Todos',0)+b3ficha(90,18,74,'No OP',1)+b3ficha(170,18,104,'Sólo malos',0)+b3ficha(280,18,124,'Sólo gigantes',0);
  const nombres=['Goku','Broly LSSJ','Gohan','Vegito','Krillin','Cell SP','Gogeta 4','Gran Simio'],veto=new Set([1,3,5,6,7]);   // (con No OP: fuera BROLY, S++, S+, S y N/C)
  nombres.forEach((n,k)=>{const x=30+(k%4)*108,y=60+Math.floor(k/4)*72;c+=rect(x,y,96,60,veto.has(k)?'#1a1f2e':B3.caja,veto.has(k)?'#55606b':B3.borde,8)+txt(x+48,y+28,veto.has(k)?'🔒':'🙂',18,C.blanco,'middle')+txt(x+48,y+50,n,12,veto.has(k)?C.gris:C.blanco,'middle');});
  c+=txt(240,226,'El cursor se salta los vetados; el aleatorio nunca los saca',12,C.gris,'middle');
 }else if(escena==='modos'){
  const m=(y,t,on)=>rect(30,y,190,34,on?B3.naranja:B3.caja,on?'#ffd18a':B3.borde,8)+txt(46,y+22,t,14,on?'#2a1300':C.blanco);
  c=txt(30,22,'Elige el modo',13,C.oro)+m(32,'Entrenamiento',0)+m(72,'Contra la CPU',1)+m(112,'Duelo · en línea',0)+m(152,'Torneo · en línea',0)
   +txt(250,48,'Dificultad',13,C.oro)+[1,2,3,4,5].map(k=>b3ficha(250+(k-1)*42,58,36,String(k),k===3)).join('')+txt(250,104,'3 · Normal',13,C.blanco)
   +txt(250,140,'Duelo y Torneo abren una sala',12,C.gris)+txt(250,158,'y tus amigos entran con el enlace',12,C.gris);
 }else{
  c=txt(30,30,'Batalla',13,C.oro)+b3ficha(30,40,70,'Single',1)+b3ficha(106,40,80,'3 vs 3',0)+b3ficha(192,40,64,'Team',0)+b3ficha(262,40,64,'DP 15',0)
   +txt(30,96,'Tiempo por round',13,C.oro)+b3ficha(30,106,50,'60',0)+b3ficha(86,106,50,'90',0)+b3ficha(142,106,50,'180',1)+b3ficha(198,106,50,'240',0)+b3ficha(254,106,40,'∞',0)
   +b3boton(30,160,140,'Jugar')+txt(186,180,'entra directo a la pelea',13,C.gris)+txt(30,226,'← Modos (arriba) vuelve al menú',12,C.gris);
 }
 return svg(N[escena]||'Budokai Tenkaichi 3',`<rect width="480" height="250" rx="14" fill="${B3.noche}"/>`+c);
};
/* HaxBall: la cancha de arriba, discos rojos y azules y la pelota. */
export const haxball=etapa=>{
 const nombres=['El saque: cada uno en su mitad, solo el que saca entra al círculo','La patada empuja la pelota lejos','Gol: la pelota cruza la línea entre los postes'];
 let c=rect(18,18,444,214,'#5a8a4a','#e8f0e0',8)+line(240,18,240,232,'#e8f0e0',2)+circle(240,125,40,'none','#e8f0e0');
 c+=rect(4,95,14,60,'#5a8a4a','#e8f0e0',2)+rect(462,95,14,60,'#5a8a4a','#e8f0e0',2);
 const d=(x,y,col,k)=>circle(x,y,13,col)+(k?circle(x,y,16,'none','#fff'):'');
 const p=(x,y)=>circle(x,y,8,'#fff');
 if(etapa===0)c+=d(150,90,'#e56e56')+d(205,125,'#e56e56')+d(330,90,'#5689e5')+d(330,165,'#5689e5')+p(240,125)+txt(130,215,'Saca el rojo',15,C.blanco,'middle');
 else if(etapa===1)c+=d(150,140,'#e56e56',1)+p(178,128)+line(190,123,330,80,C.oro,3)+d(360,150,'#5689e5')+txt(240,215,'Espacio o X: patada',15,C.oro,'middle');
 else c+=d(380,110,'#e56e56')+d(420,170,'#5689e5')+p(470,125)+txt(240,215,'¡Gol del rojo! 1 – 0',16,C.oro,'middle');
 return svg(nombres[etapa],c);
};
/* La Pinta: un muro con techo y los titíes; `etapa` 0 agarrarse, 1 lanzarse, 2 el toque. */
export const pinta=etapa=>{
 const nombre=['Una mano se agarra del muro','Al soltar, el tití sale volando hacia el techo','El tití pintado toca a otro y lo mancha'][etapa];
 const mono=(x,y,c,mx,my,nx,ny)=>line(x-8,y-4,mx,my,c,8)+line(x+8,y-4,nx,ny,c,8)+circle(mx,my,7,'#d99a78')+circle(nx,ny,7,'#d99a78')+`<path d="M${x+10} ${y+14}q26 10 22-18" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`+`<ellipse cx="${x}" cy="${y+6}" rx="15" ry="19" fill="${c}"/>`+`<path d="M${x-12} ${y-22}l-14-8 6 14zM${x+12} ${y-22}l14-8-6 14z" fill="#fff"/>`+circle(x,y-20,13,c)+circle(x-5,y-22,2.5,'#1d1626')+circle(x+5,y-22,2.5,'#1d1626');
 let c=rect(0,214,480,36,'#b9a184','none',0);
 if(etapa<2)c+=rect(300,96,150,118,'#1c7c8c','#ffffff33',4)+rect(290,84,170,14,'#8fa3ad','#ffffff33',4)+rect(350,124,40,46,'#33506b','#fff6e4',3);
 if(etapa===0)c+=mono(250,160,'#7a5638',290,132,214,178)+txt(30,40,'Mantén el clic: esa mano se agarra',16);
 else if(etapa===1)c+=`<path d="M250 170Q270 60 366 52" stroke="${C.oro}" stroke-width="3" stroke-dasharray="7 7" fill="none"/>`+mono(368,58,'#7a5638',398,34,336,34)+txt(24,40,'Suelta: sales hacia donde miras',16);
 else c+=mono(150,166,'#ff3d81',232,150,112,192)+mono(262,166,'#7a5638',300,120,236,192)+circle(236,146,9,'#ff3d81')+circle(250,132,4,'#ff3d81')+circle(228,128,5,'#ff3d81')+txt(240,40,'¡Pintado!',20,'#ff9cbf','middle');
 return svg(nombre,c);
};
/* Atasco: el estacionamiento de 6×6 visto desde arriba, con la salida a la
   derecha de la 3.ª fila. Un ejemplo de cuatro movidas: `etapa` 0 el auto
   rojo encerrado, 1 el camino abierto (tres movidas), 2 el rojo saliendo. */
const vehA=(x,y,w,h,color,rojo)=>rect(x+3,y+3,w-6,h-6,color,'#1d2330',9)+(rojo?`<path d="M${x+10} ${y+h/2-4}H${x+w-10}M${x+10} ${y+h/2+4}H${x+w-10}" stroke="#fff" stroke-width="3"/>`:'');
export const atasco=etapa=>{
 const nombre=['El auto rojo está encerrado por un auto, un camión y un furgón','Tres movidas abren el camino: el furgón a la izquierda, el camión abajo y el auto arriba','La cuarta movida saca al auto rojo por la salida: cuatro movidas, tres estrellas'][etapa];
 const z=34,ox=28,oy=22,X=c=>ox+c*z,Y=f=>oy+f*z;
 let cuerpo=rect(ox-8,oy-8,6*z+16,6*z+16,'#c9cdd4','#f5b700',12)+`<rect x="${ox}" y="${oy}" width="${6*z}" height="${6*z}" rx="6" fill="#474c56"/>`;
 for(let c=1;c<6;c++)cuerpo+=line(X(c),oy,X(c),oy+6*z,'#ffffff2e',2);
 cuerpo+=`<rect x="${X(6)-2}" y="${Y(2)}" width="14" height="${z}" fill="#474c56"/>`+`<path d="M${X(6)+8} ${Y(2)}v${z}" stroke="#e8322f" stroke-width="5" stroke-dasharray="6 5"${etapa===2?' transform="rotate(-80 '+(X(6)+8)+' '+Y(2)+')"':''}/>`;
 // Posiciones: D (furgón, fila 5), C (camión de pie, col 4), B (auto de pie, col 3), A (el rojo, fila 2).
 const d=etapa?2:3,cf=etapa?3:2,bf=etapa?0:1,ac=etapa===2?4:0;
 cuerpo+=vehA(X(d),Y(5),2*z,z,'#ff8a1e')+vehA(X(4),Y(cf),z,3*z,'#2a9d8f')+vehA(X(3),Y(bf),z,2*z,'#2f7de1');
 cuerpo+=vehA(X(ac),Y(2),2*z,z,'#e8322f',true);
 if(etapa===1){cuerpo+=line(X(4)+z/2,Y(2)+10,X(4)+z/2,Y(3)+z/2,C.oro,3)+line(X(3)+z/2,Y(2)+z-8,X(3)+z/2,Y(1)+z/2,C.oro,3)+line(X(5)-6,Y(5)+z/2,X(4)+6,Y(5)+z/2,C.oro,3);}
 if(etapa===2)cuerpo+=line(X(1),Y(2)+z/2,X(3)+8,Y(2)+z/2,C.oro,3);
 const textos=[['El auto rojo','está encerrado.','Mínimo: 4 movidas'],['Abre el camino','sin sacar nada','del estacionamiento.'],['¡Afuera!','4 movidas:','★★★']][etapa];
 cuerpo+=txt(272,90,textos[0],22,etapa===2?C.oro:C.blanco)+txt(272,122,textos[1],17)+txt(272,150,textos[2],17,etapa===2?C.oro:C.verde);
 return svg(nombre,cuerpo);
};
/* Tulones: un tulón en calzoncillos trepando. Etapa 0, sale al pie del
   pudú; 1, una mano agarrada al pudú y el ratón abajo lo sube;
   2, se congela y el siguiente trepa por encima. */
const tulon=(x,y,piel,pelo,calzon,brazos,piernas,frio)=>{
 const tinta='#1a1a1a',p=frio?'#bfe6ff':piel;
 let g=`<g transform="translate(${x} ${y})">`;
 for(const [a,b,c,d] of piernas)g+=`<path d="M${a} ${b} L${c} ${d}" stroke="${tinta}" stroke-width="11" stroke-linecap="round"/><path d="M${a} ${b} L${c} ${d}" stroke="${p}" stroke-width="7" stroke-linecap="round"/>`+circle(c,d,5,'#ffffff');
 g+=`<rect x="-12" y="-40" width="24" height="38" rx="10" fill="${p}" stroke="${tinta}" stroke-width="2"/>`;
 g+=`<path d="M-12 -12 H12 V2 Q6 8 0 4 Q-6 8 -12 2 Z" fill="${calzon}" stroke="${tinta}" stroke-width="2"/><ellipse cx="0" cy="0" rx="4" ry="3" fill="${calzon}" stroke="${tinta}" stroke-width="1.2"/>`;
 for(const [a,b,c,d] of brazos)g+=`<path d="M${a} ${b} L${c} ${d}" stroke="${tinta}" stroke-width="9" stroke-linecap="round"/><path d="M${a} ${b} L${c} ${d}" stroke="${p}" stroke-width="5.5" stroke-linecap="round"/>`+circle(c,d,4.5,p,tinta);
 g+=`<circle cx="0" cy="-54" r="13" fill="${p}" stroke="${tinta}" stroke-width="2"/><path d="M-13 -56 Q-12 -70 0 -69 Q12 -70 13 -56 Q6 -62 0 -60 Q-6 -62 -13 -56 Z" fill="${pelo}"/>`;
 g+=`<circle cx="-4" cy="-54" r="1.8" fill="${tinta}"/><circle cx="5" cy="-54" r="1.8" fill="${tinta}"/><path d="M-4 -47 Q1 -44 6 -47" stroke="${tinta}" stroke-width="1.6" fill="none"/>`;
 return g+'</g>';
};
const pudu=(x,y)=>`<g transform="translate(${x} ${y})" stroke="#1a1a1a" stroke-width="2">`+[-32,-14,14,32].map(a=>`<path d="M${a} -24 L${a} 0" stroke="#c9743f" stroke-width="7" stroke-linecap="round"/><ellipse cx="${a}" cy="0" rx="4" ry="3" fill="#1a1a1a"/>`).join('')+`<ellipse cx="0" cy="-42" rx="46" ry="24" fill="#b4622e"/><path d="M-36 -30 Q0 -14 36 -30" stroke="#d98a52" stroke-width="6" fill="none"/><path d="M36 -52 L50 -68" stroke="#b4622e" stroke-width="16" stroke-linecap="round"/><ellipse cx="44" cy="-82" rx="5" ry="11" fill="#b4622e" transform="rotate(-35 44 -82)"/><ellipse cx="60" cy="-84" rx="5" ry="11" fill="#b4622e" transform="rotate(30 60 -84)"/><path d="M49 -78 L46 -88 M55 -78 L57 -88" stroke="#efe4c8" stroke-width="3"/><ellipse cx="52" cy="-68" rx="13" ry="11" fill="#b4622e"/><ellipse cx="63" cy="-63" rx="7" ry="5" fill="#d98a52"/><circle cx="68" cy="-62" r="2.6" fill="#1a1a1a" stroke="none"/><circle cx="53" cy="-71" r="2" fill="#1a1a1a" stroke="none"/></g>`;
export const tulones=etapa=>{
 const nombre=['Al empezar el turno, el tulón aparece al pie del pudú','La mano se suelta con A, va al lomo del pudú y se agarra al soltar la tecla','El tulón se congela y el siguiente trepa por encima de él'][etapa];
 let cuerpo=`<rect x="14" y="14" width="452" height="222" rx="10" fill="#8fd3ff"/>`+circle(420,48,20,'#ffe46b')+`<rect x="14" y="200" width="452" height="36" fill="#6fbf4a"/>`;
 cuerpo+=pudu(150,200);
 if(etapa===0){
  cuerpo+=tulon(290,186,'#f1c9a5','#5b3a22','#ffffff',[[-10,-36,-22,-14],[10,-36,22,-14]],[[-6,0,-8,14],[6,0,8,14]]);
  cuerpo+=txt(332,90,'Tu turno:',20,'#17243b')+txt(332,116,'45 s para',16,'#17243b')+txt(332,138,'trepar',16,'#17243b');
 }else if(etapa===1){
  cuerpo+=tulon(232,150,'#f1c9a5','#5b3a22','#ffffff',[[-10,-36,-34,-30],[10,-36,26,-18]],[[-6,0,-10,30],[6,0,12,26]]);
  cuerpo+=circle(198,120,9,'none','#2f9e4a');
  cuerpo+=txt(330,76,'Mantén A:',16,'#17243b')+txt(330,96,'se suelta',16,'#e07b00')+txt(330,124,'Suelta A:',16,'#17243b')+txt(330,146,'¡se agarra!',18,'#2f9e4a');
 }else{
  cuerpo+=tulon(176,136,'#f1c9a5','#5b3a22','#ffffff',[[-10,-36,-26,-50],[10,-36,24,-48]],[[-6,0,-14,24],[6,0,14,26]],true);
  cuerpo+=tulon(200,78,'#8d5a3b','#1a1a1a','#e8322f',[[-10,-36,-30,-28],[10,-36,26,-52]],[[-6,0,-18,22],[6,0,6,40]]);
  cuerpo+=txt(176,96,'❄',18,'#17243b','middle');
  cuerpo+=txt(300,90,'Congelado:',18,'#17243b')+txt(300,114,'ahora es torre',16,'#17243b')+txt(300,138,'Torre: 2,4 m',16,'#17243b');
 }
 return svg(nombre,cuerpo);
};
/* ALETEO: el pájaro entre tubos, de costado. Etapa 0, aletea y sube;
   1, deja de aletear y cae por el hueco; 2, pasa el tubo y suma el punto.
   El cielo es el de la mañana: el manual no cuenta lo que viene después. */
export const aleteo=etapa=>{
 const nombre=['Un aleteo sube al pájaro hacia el hueco entre los tubos','Sin aletear, la gravedad lo baja por el hueco','Pasado el par de tubos, el marcador suma un punto'][etapa];
 let cuerpo=`<rect x="14" y="14" width="452" height="196" rx="10" fill="#3fb6f5"/><rect x="14" y="120" width="452" height="90" fill="#c4efff" opacity=".55"/>`;
 cuerpo+=circle(410,52,22,'#ffe46b')+circle(90,60,14,'#ffffff')+circle(108,56,18,'#ffffff')+circle(126,62,12,'#ffffff');
 const tubo=(x,y,h)=>rect(x,y,52,h,'#6fd04b','#24451a',4)+`<rect x="${x+8}" y="${y+4}" width="9" height="${Math.max(0,h-8)}" fill="#c2f58a" opacity=".7"/>`;
 const tx=etapa===2?120:250,hueco=[96,150];
 cuerpo+=tubo(tx,14,hueco[0]-14)+rect(tx-6,hueco[0]-20,64,20,'#6fd04b','#24451a',4)+tubo(tx,hueco[1],196-(hueco[1]-14))+rect(tx-6,hueco[1],64,20,'#6fd04b','#24451a',4);
 cuerpo+=`<rect x="14" y="196" width="452" height="14" fill="#86cf3c"/><rect x="14" y="206" width="452" height="30" rx="0" fill="#ead79a"/>`;
 const [bx,by]=[[150,150],[262,112],[250,122]][etapa];
 const rot=[-25,25,5][etapa];
 cuerpo+=`<g transform="translate(${bx} ${by}) rotate(${rot})"><ellipse rx="17" ry="13" fill="#ffd23f" stroke="#1a1a1a" stroke-width="2"/><ellipse cx="3" cy="5" rx="9" ry="6" fill="#fff4c2"/><ellipse cx="-6" cy="${etapa===0?-6:3}" rx="9" ry="5" fill="#ffae12" stroke="#1a1a1a" stroke-width="1.5"/><circle cx="7" cy="-4" r="4" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.5"/><circle cx="8" cy="-4" r="1.8" fill="#1a1a1a"/><path d="M14 0 L24 3 L14 7 Z" fill="#ff7a1a" stroke="#1a1a1a" stroke-width="1.5"/></g>`;
 if(etapa===0)cuerpo+=line(bx-30,by+40,bx-4,by+14,C.blanco,3)+txt(bx-60,by+64,'¡aleteo!',16,'#ffffff');
 if(etapa===1)cuerpo+=line(bx-40,by-28,bx-8,by-6,'#ffffffaa',3)+txt(330,190,'cae solo',16,'#173052');
 const pts=etapa===2?1:0;
 cuerpo+=txt(240,48,String(pts),40,'#ffffff','middle');
 if(etapa===2)cuerpo+=txt(330,110,'+1 tubo',22,C.oro)+txt(330,138,'El hueco no',15,'#173052')+txt(330,158,'cambia de ancho',15,'#173052')+txt(330,178,'desde aquí.',15,'#173052');
 return svg(nombre,cuerpo);
};
/* 2048: un tablero de 4×4. Etapa 0, dos 8 en la misma fila; 1, deslizado a
   la izquierda quedan en un 16; 2, aparece un 2 nuevo en una casilla vacía. */
const DM={2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b'};
export const dosmil=etapa=>{
 const nombre=['Dos fichas de 8 en la misma fila','Deslizado a la izquierda, los dos 8 se juntan en un 16','Tras la jugada aparece una ficha nueva de 2'][etapa];
 const tabs=[[[0,8,0,8],[2,0,0,0],[0,4,0,0],[0,0,0,2]],[[16,0,0,0],[2,0,0,0],[4,0,0,0],[2,0,0,0]],[[16,0,0,0],[2,0,0,0],[4,0,0,2],[2,0,0,0]]][etapa];
 let cuerpo=`<rect x="14" y="14" width="452" height="196" rx="10" fill="#faf8ef"/><rect x="40" y="22" width="180" height="180" rx="8" fill="#bbada0"/>`;
 tabs.forEach((fila,r)=>fila.forEach((v,c)=>{const x=48+c*43,y=30+r*43;
  const nueva=(etapa===1&&r===0&&c===0)||(etapa===2&&r===2&&c===3);
  cuerpo+=`<rect x="${x}" y="${y}" width="37" height="37" rx="4" fill="${v?DM[v]:'#cdc1b4'}"${nueva?' stroke="#edc22e" stroke-width="3"':''}/>`;
  if(v)cuerpo+=txt(x+18.5,y+25,String(v),v>8?16:18,v>=8?'#ffffff':'#776e65','middle');}));
 if(etapa===0)cuerpo+=txt(250,70,'Dos 8 en fila,',20,'#776e65')+txt(250,98,'sin nada entre medio.',16,'#776e65')+txt(250,150,'← desliza',22,C.oro);
 if(etapa===1)cuerpo+=txt(250,70,'8 + 8 = 16',22,'#f59563')+txt(250,100,'+16 puntos',18,C.verde)+txt(250,140,'Todo corrió',16,'#776e65')+txt(250,160,'hasta el borde.',16,'#776e65');
 if(etapa===2)cuerpo+=txt(250,70,'Ficha nueva',22,'#776e65')+txt(250,100,'casi siempre un 2,',16,'#776e65')+txt(250,122,'a veces un 4.',16,'#776e65');
 return svg(nombre,cuerpo);
};
/* Trigon: un hexágono chico (lado 2) de la misma red triangular que el
   juego. `etapa`: 0 una línea horizontal a la que le falta un triángulo y la
   pieza que la cierra; 1 la línea llena, iluminada; 2 la línea borrada y su
   bono; 3 las tres direcciones de línea, una de cada color. */
export const trigon=etapa=>{
 const nombre=['Una línea horizontal a la que le falta un triángulo, y la pieza que la cierra','La pieza puesta: la línea queda llena y se ilumina','La línea se borra y suma su bono','Las tres direcciones en que se forma una línea'][etapa];
 const L=2,S=46,H=Math.sqrt(3)/2,cx=150,cy=125;
 const pt=(x,y)=>[cx+(x+y/2)*S,cy+y*H*S];
 const tri=(x,y,d)=>d?[[x+1,y],[x,y+1],[x+1,y+1]]:[[x,y],[x+1,y],[x,y+1]];
 const dentro=([x,y])=>Math.abs(x)<=L&&Math.abs(y)<=L&&Math.abs(x+y)<=L;
 const poli=(v,fill,stroke='none',k=.86)=>{const q=v.map(([a,b])=>pt(a,b)),mx=(q[0][0]+q[1][0]+q[2][0])/3,my=(q[0][1]+q[1][1]+q[2][1])/3;
  return `<polygon points="${q.map(([a,b])=>(mx+(a-mx)*k).toFixed(1)+','+(my+(b-my)*k).toFixed(1)).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;};
 const celdas=[];
 for(let y=-L;y<L;y++)for(let x=-L;x<=L;x++)for(const d of [0,1])if(tri(x,y,d).every(dentro))celdas.push([x,y,d]);
 const enFila=c=>c[1]===0,hueco=c=>c[0]===1&&c[1]===0&&c[2]===0;
 const enX=c=>c[0]===-1,enS=c=>c[0]+c[1]+c[2]===1;
 let cuerpo=`<rect x="14" y="14" width="452" height="222" rx="10" fill="#2a2230"/>`;
 for(const c of celdas){
  let fill='#54465b',stroke='none';
  if(etapa===0&&enFila(c)&&!hueco(c))fill=C.azul;
  if(etapa===1&&enFila(c)){fill=hueco(c)?'#9b7fe6':C.azul;stroke=C.oro;}
  if(etapa===3){if(enFila(c))fill=C.azul;else if(enX(c))fill=C.verde;else if(enS(c))fill=C.rojo;}
  cuerpo+=poli(tri(...c),fill,stroke);
 }
 if(etapa===0)cuerpo+=txt(300,70,'Le falta uno.',20,C.blanco)+txt(300,98,'Esta pieza la cierra:',15,C.gris)+poli(tri(3.8,.35,0),'#9b7fe6')+txt(300,200,'Arrástrala al hueco.',15,C.oro);
 if(etapa===1)cuerpo+=txt(300,80,'¡Línea llena!',22,C.oro)+txt(300,110,'Se ilumina antes',15,C.gris)+txt(300,130,'de borrarse.',15,C.gris);
 if(etapa===2)cuerpo+=txt(300,80,'Se borró.',22,C.blanco)+txt(300,112,'+1 por el triángulo',15,C.gris)+txt(300,140,'+20 de bono',20,C.verde);
 if(etapa===3)cuerpo+=txt(300,70,'Horizontal',18,C.azul)+txt(300,104,'Diagonal ↘',18,C.verde)+txt(300,138,'Diagonal ↗',18,C.rojo)+txt(300,190,'Cualquiera sirve.',15,C.gris);
 return svg(nombre,cuerpo);
};
/* PRO TILES: los cuatro carriles en papel crema y las fichas negras.
   `etapa`: 0 la ficha de inicio en coral; 1 la negra más baja y un carril
   vacío marcado en rojo; 2 una larga a medio mantener; 3 la larga completa
   con su bono; 4 una doble de los niveles nuevos; 5 la misma con una ya tocada. */
export const protiles=etapa=>{
 const nombre=['La ficha de inicio, en coral, sobre los cuatro carriles','Se toca la ficha negra más baja; tocar un carril vacío termina la partida','Una ficha larga mantenida: la barra coral sube','La ficha larga completa suma su bono','Dos fichas unidas por una barra: se tocan las dos','Una de las dos ya se tocó; la otra todavía falta'][etapa];
 const W=46,x0=36,y0=14,h=222;
 let cuerpo=`<rect x="${x0}" y="${y0}" width="${W*4}" height="${h}" rx="8" fill="#faf7f1"/>`;
 for(let i=1;i<4;i++)cuerpo+=`<rect x="${x0+i*W}" y="${y0}" width="1.5" height="${h}" fill="#e2d9cb"/>`;
 const ficha=(c,y,alto,fill='#141414')=>`<rect x="${x0+c*W+3}" y="${y}" width="${W-6}" height="${alto}" rx="6" fill="${fill}"/>`;
 if(etapa===0)cuerpo+=ficha(2,170,54,'#ff5a36')+txt(x0+2*W+W/2,201,'Iniciar',12,'#ffffff','middle')+ficha(0,110,54)+ficha(3,50,54)+
  txt(270,90,'La primera, en coral,',17,C.blanco)+txt(270,116,'empieza la canción.',17,C.blanco)+txt(270,170,'Después, las negras.',15,C.gris);
 if(etapa===1)cuerpo+=ficha(1,168,54)+ficha(3,108,54)+ficha(0,48,54)+`<rect x="${x0+2*W+3}" y="168" width="${W-6}" height="54" rx="6" fill="none" stroke="#d7263d" stroke-width="3" stroke-dasharray="6 4"/>`+
  txt(270,80,'✓ La más baja primero.',16,C.verde)+txt(270,120,'✗ Un carril vacío',16,C.rojo)+txt(270,142,'termina la partida.',16,C.rojo)+txt(270,190,'Y no dejes que se escape.',14,C.gris);
 if(etapa>=4)cuerpo+=`<rect x="${x0}" y="${y0}" width="${W*4}" height="${h}" rx="8" fill="#071d2e"/>`+[1,2,3].map(i=>`<rect x="${x0+i*W}" y="${y0}" width="1.5" height="${h}" fill="#1d4a63"/>`).join('')+
  `<rect x="${x0+W/2}" y="147" width="${W*2}" height="8" fill="#ff9e6b"/>`+ficha(0,124,54,etapa===5?'#245a66':'#5fe6d0')+ficha(2,124,54,'#5fe6d0')+ficha(3,50,54,'#5fe6d0')+
  (etapa===4?txt(270,90,'Dos dedos.',22,C.oro)+txt(270,124,'+1 por cada una',15,C.verde)+txt(270,152,'En cualquier orden.',15,C.gris)
   :`<rect x="${x0+2*W}" y="121" width="${W}" height="60" rx="8" fill="none" stroke="${C.rojo}" stroke-width="3" stroke-dasharray="6 4"/>`+txt(270,90,'Falta una.',22,C.rojo)+txt(270,124,'Si se escapa,',15,C.gris)+txt(270,146,'termina la partida.',15,C.gris));
 if(etapa===2||etapa===3){
  const y=etapa===2?74:120,alto=150,lleno=etapa===2?70:alto-6;
  cuerpo+=ficha(1,y,alto)+`<rect x="${x0+W+6}" y="${y+alto-lleno-3}" width="${W-12}" height="${lleno}" rx="5" fill="#ff7a55"/>`+`<circle cx="${x0+W+W/2}" cy="${y+alto-lleno+5}" r="5" fill="#ffffff"/>`;
  if(etapa===2)cuerpo+=txt(270,90,'Mantén apretado',17,C.blanco)+txt(270,116,'mientras baja.',17,C.blanco)+txt(270,170,'La barra coral sube.',15,C.gris);
  else cuerpo+=txt(270,90,'¡Completa!',22,C.oro)+txt(270,124,'+1 por la nota',15,C.gris)+txt(270,152,'+2 de bono (4 corcheas)',15,C.verde);
 }
 return svg(nombre,cuerpo);
};
/* Metro Rush: el corredor visto de costado (salta la barrera baja, rueda
   bajo la alta, sube por la rampa y corre por los techos) y, de espaldas,
   las tres vías con un tren que viene de frente. `etapa`: 0 barrera baja,
   1 barrera alta, 2 tren de frente, 3 la rampa, 4 los techos con monedas. */
const VL={suelo:'#2b2730',riel:'#c9ccd4',durmiente:'#7a5236',tren:'#ff6a3d',trenOsc:'#b8441f',vidrio:'#1f2a3a',piel:'#f1c27d',polera:'#3b82f6',gorra:'#ff6a3d'};
// El suelo de costado: balasto, un riel y los durmientes debajo.
const sueloV=()=>`<rect x="0" y="200" width="480" height="50" fill="${VL.suelo}"/>`+Array.from({length:17},(_,i)=>`<rect x="${6+i*29}" y="201" width="16" height="7" fill="${VL.durmiente}"/>`).join('')+line(0,199,480,199,VL.riel,4);
// El corredor de costado, con los pies en `fy`, mirando a la derecha.
const corredorV=(x,fy)=>{
 const l=(a,b,c,d,col,w)=>line(x+a,fy+b,x+c,fy+d,col,w);
 return l(0,-32,10,-16,C.gris,6)+l(10,-16,4,0,C.gris,6)+l(0,-32,-6,-17,C.gris,6)+l(-6,-17,-17,-8,C.gris,6)+   // piernas
  l(0,-58,10,-46,VL.piel,5)+l(10,-46,18,-56,VL.piel,5)+l(0,-58,-10,-48,VL.piel,5)+l(-10,-48,-14,-38,VL.piel,5)+ // brazos
  l(0,-60,0,-32,VL.polera,11)+circle(x+1,fy-70,10,VL.piel)+`<path d="M${x-10} ${fy-72}q11-14 22-1h7v4h-29z" fill="${VL.gorra}"/>`;    // polera, cabeza y gorra
};
// Hecho un ovillo para rodar, con las rayas de velocidad detrás.
const ovilloV=(x,fy)=>circle(x,fy-18,18,VL.polera,'#88caff')+circle(x+7,fy-24,7,VL.piel)+`<path d="M${x-1} ${fy-27}q8-9 16 0z" fill="${VL.gorra}"/>`+
 [0,1,2].map(i=>line(x-28-i*6,fy-30+i*12,x-44-i*6,fy-30+i*12,C.gris,3)).join('');
// Un vagón de costado: cuerpo naranja, franja, ventanas y ruedas sobre el riel.
const vagonV=(x,w,frente=false)=>rect(x,118,w,74,VL.tren,VL.trenOsc,6)+`<rect x="${x}" y="168" width="${w}" height="8" fill="${VL.trenOsc}"/>`+
 Array.from({length:Math.floor((w-20)/34)},(_,i)=>`<rect x="${x+14+i*34}" y="132" width="24" height="22" rx="3" fill="${VL.vidrio}"/>`).join('')+
 circle(x+22,194,8,'#3a3f4a','#9aa3b3')+circle(x+w-22,194,8,'#3a3f4a','#9aa3b3')+(frente?circle(x+w-6,180,4,'#fff6c2'):'');
const monedaV=(x,y,r=8)=>circle(x,y,r,'#ffc83d','#b07a10')+`<rect x="${x-1.5}" y="${y-r/2}" width="3" height="${r}" fill="#d99a1c"/>`;
export const metrorush=etapa=>{
 const nombre=['La barrera baja, a rayas y a la altura de la cintura, se salta','La barrera alta, con una flecha hacia abajo, se pasa rodando','Un tren que viene de frente por tu carril: cambia de carril para esquivarlo','Un tren detenido con rampa: corre por ella y subes al techo','Por los techos de los trenes, con una fila de monedas encima'][etapa];
 // El cielo de tarde: una banda cálida sobre el azul del manual.
 let cuerpo=`<rect x="0" y="0" width="480" height="250" rx="14" fill="#1d2440"/><rect x="0" y="120" width="480" height="80" fill="#3a2a4a" opacity=".55"/>`;
 if(etapa===0){
  // Barrera baja: dos patas y una tabla a rayas rojas y blancas a la altura de la cintura.
  cuerpo+=sueloV()+rect(282,150,8,50,'#6b7280','none',2)+rect(352,150,8,50,'#6b7280','none',2)+rect(274,150,94,20,C.blanco,'#ff9c9c',3);
  for(let i=0;i<5;i++)cuerpo+=`<path d="M${278+i*19} 168l10-16h8l-10 16z" fill="#e5484d"/>`;
  // El salto: el arco punteado y el corredor en lo más alto, justo encima de la tabla.
  cuerpo+=`<path d="M160 200Q318 44 476 200" fill="none" stroke="${C.oro}" stroke-width="3" stroke-dasharray="7 8"/>`+corredorV(318,122);
  cuerpo+=txt(24,34,'Barrera baja: salta',17,C.blanco)+txt(24,58,'↑, W, Espacio o desliza hacia arriba',14,C.gris);
 }else if(etapa===1){
  // Barrera alta: patas largas, tabla arriba con una flecha hacia abajo; por debajo se pasa rodando.
  cuerpo+=sueloV()+rect(282,96,8,104,'#6b7280','none',2)+rect(352,96,8,104,'#6b7280','none',2)+rect(274,96,94,40,'#facc15','#a16207',4);
  cuerpo+=`<path d="M321 102v18m-9-8l9 10l9-10" stroke="#17243b" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  cuerpo+=`<path d="M120 186H460" stroke="${C.verde}" stroke-width="3" stroke-dasharray="7 8"/>`+ovilloV(318,200)+corredorV(110,200);
  cuerpo+=txt(24,34,'Barrera alta: rueda por debajo',17,C.blanco)+txt(24,58,'↓, S o desliza hacia abajo',14,C.gris);
 }else if(etapa===2){
  // De espaldas: tres carriles que se juntan en el horizonte, con sus durmientes y sus rieles.
  const borde=(y,k)=>{const t=(y-70)/180;return 210-170*t+(60+340*t)*k;};
  cuerpo+=`<path d="M40 250L210 70H270L440 250Z" fill="${VL.suelo}"/>`;
  for(const y of [92,108,128,152,180,212,246])cuerpo+=line(borde(y,0),y,borde(y,1),y,VL.durmiente,y/40);
  for(let c=0;c<3;c++)for(const f of [.22,.78])cuerpo+=line(borde(70,(c+f)/3),70,borde(250,(c+f)/3),250,VL.riel,2.5);
  // El tren de frente en el carril del medio, con los dos focos encendidos.
  cuerpo+=rect(206,84,68,66,VL.tren,VL.trenOsc,8)+`<rect x="214" y="92" width="52" height="24" rx="4" fill="${VL.vidrio}"/>`;
  cuerpo+=circle(218,138,9,'#fff6c255')+circle(262,138,9,'#fff6c255')+circle(218,138,5,'#fff6c2')+circle(262,138,5,'#fff6c2');
  // El corredor de espaldas y la flecha que lo lleva al carril de la izquierda.
  cuerpo+=line(240,212,240,184,VL.polera,14)+line(235,214,233,226,C.gris,5)+line(245,214,247,226,C.gris,5)+circle(240,172,10,VL.piel)+`<path d="M230 168q10-12 20 0z" fill="${VL.gorra}"/>`;
  cuerpo+=`<path d="M228 192Q180 192 156 174" fill="none" stroke="${C.verde}" stroke-width="4" stroke-linecap="round"/><path d="M150 168l14 0l-6 12z" fill="${C.verde}"/>`;
  cuerpo+=txt(24,34,'Tren de frente: cambia de carril',17,C.blanco)+txt(24,58,'← → o desliza a un lado',14,C.gris);
  // El aviso va sobre una placa para que los rieles no lo crucen.
  cuerpo+=`<rect x="238" y="220" width="228" height="24" rx="6" fill="#142139" opacity=".9"/>`+txt(456,237,'Chocar de frente termina la carrera',13,C.rojo,'end');
 }else if(etapa===3){
  // Un tren detenido con su rampa: el corredor sube por ella al techo.
  cuerpo+=sueloV()+vagonV(240,220)+`<path d="M150 199L240 118V199Z" fill="#facc15" stroke="#a16207" stroke-width="3"/>`;
  for(let i=0;i<4;i++)cuerpo+=line(166+i*20,190-i*18,176+i*20,199,'#a16207',3);
  cuerpo+=`<path d="M90 196H150L240 116H300" fill="none" stroke="${C.oro}" stroke-width="3" stroke-dasharray="7 8"/>`+corredorV(196,158);
  cuerpo+=txt(24,34,'Tren detenido con rampa: sube',17,C.blanco)+txt(24,58,'o esquívalo por otro carril',14,C.gris);
 }else{
  // Dos vagones en fila y el corredor arriba, con una fila de monedas sobre los techos.
  cuerpo+=sueloV()+vagonV(30,200)+vagonV(244,206);
  for(let i=0;i<8;i++)cuerpo+=monedaV(150+i*36,92);
  // Los textos van a la derecha: a la izquierda está el corredor sobre el primer techo.
  cuerpo+=corredorV(110,118)+txt(456,34,'Por los techos',17,C.blanco,'end')+txt(456,58,'monedas arriba, trenes abajo',14,C.gris,'end');
 }
 return svg(nombre,cuerpo);
};
/* PRO HERO: la autopista de cinco carriles vista de frente. Etapa 0, una
   nota verde baja hacia su botón; 1, llega y se acierta (pisar y rasguear);
   2, el final de la canción con estrellas doradas encima de las azules. */
export const hero=etapa=>{
 const nombre=['Una nota verde baja por la autopista hacia su botón','La nota llega al botón: se pisa el traste y se rasguea a la vez','Las estrellas de una canción: doradas encima de las azules'][etapa];
 const cols=['#22c84a','#e8312f','#f5d21c','#2f7bf0','#f28a1c'];
 let cuerpo=`<path d="M200 22 L280 22 L400 236 L80 236 Z" fill="#2a1d14" stroke="#8a6a44" stroke-width="2"/>`;
 for(let i=1;i<5;i++)cuerpo+=line(200+16*i,22,80+64*i,236,'#ffffff22',2);
 if(etapa<2){
  cuerpo+=cols.map((c,i)=>`<ellipse cx="${112+64*i}" cy="212" rx="24" ry="11" fill="none" stroke="${c}" stroke-width="5"/>`).join('');
  const y=etapa===0?110:212,x=etapa===0?152:112,rx=etapa===0?16:24,ry=etapa===0?8:11;
  cuerpo+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${cols[0]}" stroke="#0d3"/><ellipse cx="${x}" cy="${y}" rx="${rx/2}" ry="${ry/2}" fill="#fff" opacity=".8"/>`;
  if(etapa===1)cuerpo+=circle(112,212,36,'none','#ffe46b')+txt(240,140,'¡+50!',26,'#ffe46b','middle')+txt(330,60,'Racha ×1',16,C.blanco);
  else cuerpo+=txt(330,60,'Prepárate…',16,C.blanco);
 }else{
  cuerpo+=`<rect x="70" y="70" width="340" height="110" rx="14" fill="#142139ee" stroke="#ffc443" stroke-width="2"/>`;
  const est=(x,c)=>`<path transform="translate(${x} 120)" d="M0-24L7-8H24L10 3 15 20 0 10-15 20-10 3-24-8H-7Z" fill="${c}" stroke="#ffffff55" stroke-width="1.5"/>`;
  cuerpo+=[0,1,2].map(i=>est(130+55*i,'#ffc443')).join('')+est(295,'#53a8ff')+est(350,'#ffffff22');
  cuerpo+=txt(240,170,'3 doradas · 1 azul de más',16,C.blanco,'middle');
 }
 return svg(nombre,cuerpo);
};
/* Type Race: la caja de texto; una palabra de turbo y lo que ahorra; la
   carrera con su escudo; y los puntos de una etapa. */
export const typerace=etapa=>{
 const nombre=['El texto con lo ya escrito en verde, la palabra que toca y una letra en rojo','Una palabra turbo en amarillo y dos palabras tachadas al final','La carrera: tres teclas con ruedas, el letrero de puestos y el escudo con el segundo lugar','La tabla de una etapa: diez puntos al primero y ocho más dos a quien llegó limpio'][etapa];
 /* Monoespaciada a 19 px: cada letra mide 11,4 px, así que los fondos se ponen a mano. */
 const L=11.4,fila=(y,trozos)=>`<text x="30" y="${y}" font-size="19" font-weight="700" font-family="ui-monospace,Menlo,Consolas,monospace" xml:space="preserve">`+trozos.map(([t,col,tacha])=>`<tspan fill="${col}"${tacha?' text-decoration="line-through"':''}>${esc(t)}</tspan>`).join('')+`</text>`;
 let c=`<rect x="0" y="0" width="480" height="250" rx="14" fill="#fffaf0"/>`;
 if(etapa===0){
  c+=`<rect x="${30+9*L-6}" y="72" width="${5*L+12}" height="30" rx="7" fill="#231c2c1c"/><rect x="${30+12*L}" y="75" width="${L}" height="24" rx="3" fill="#d3322c"/>`;
  c+=fila(94,[['el viaje ','#1f8a55'],['par','#231c2c'],['r','#fff'],['e',"#574f60"],[' en Arica, la','#574f60']])+fila(136,[['ciudad de la eterna','#574f60']]);
  c+=txt(30,190,'Verde: ya escrito',15,'#1f8a55')+txt(30,216,'Rojo: letra equivocada. Borra y sigue',15,'#d3322c');
 }else if(etapa===1){
  c+=`<rect x="${30+7*L-6}" y="72" width="${5*L+12}" height="30" rx="7" fill="#ffcf3f"/><path d="M${30+12*L+8} 62l-12 16h7l-3 13 13-18h-7z" fill="#d9480f"/>`;
  c+=fila(94,[['cruza ','#1f8a55'],[' ','#574f60'],['valle','#4c3300'],['  y sube al','#574f60']])+fila(136,[['cerro con ','#574f60'],['mucho viento','#b9a48f',1]]);
  c+=txt(30,190,'Sin errores: 2 palabras menos',16,'#d9480f')+txt(30,216,'Se quitan del final, nunca la que viene',15,'#574f60');
 }else if(etapa===2){
  c=`<g>${paisajeNorte('r'+(++nCielo),0,480,250,172,300)}</g>`;
  c+=`<rect x="12" y="12" width="132" height="76" rx="7" fill="#0b7a4b" stroke="#fff" stroke-width="2.5"/>`+['1  Ana','2  Tú','3  Leo'].map((t,i)=>(i===1?`<rect x="14" y="38" width="128" height="24" fill="#ffcf3f"/>`:'')+txt(24,31+i*24,t,15,i===1?'#231c2c':'#fff')).join('');
  c+=escudo(394,10,.86,2,'#aeb9c7')+teclaAuto(96,204,.8,{...AUTOS.shift,l:'L',corona:'3'})+teclaAuto(372,204,.82,{...AUTOS.tab,l:'A',corona:'1'})+teclaAuto(254,238,1.02,{...AUTOS.esc,l:'T',llama:true,corona:'2'});
 }else{
  [['1','Ana','#f3b51b','+10',''],['2','Tú','#aeb9c7','+10','8 por el puesto y 2 por no equivocarse'],['3','Leo','#cd7b42','+6','']].forEach(([n,q,col,p,d],i)=>{
   const y=62+i*60;
   c+=(i===1?`<rect x="16" y="${y-30}" width="448" height="54" rx="8" fill="#ffcf3f55"/>`:'')+`<rect x="28" y="${y-20}" width="32" height="32" rx="7" fill="${col}"/>`+txt(44,y+3,n,18,'#231c2c','middle')+txt(76,y+(d?-3:3),q,18,'#231c2c')+(d?txt(76,y+15,d,13,'#6d6474'):'')+txt(448,y+4,p,20,'#0b7a4b','end');
  });
 }
 return svg(nombre,c);
};
/* Basta: la lista de temas con sugerencias, la hoja de la ronda con su
   letra y el ¡Basta!, y la revisión de un tema con una objeción. */
export const basta=etapa=>{
 const nombre=['La lista de temas de la sala y, al lado, hot topics para agregar','La hoja de la ronda: la letra P, cuatro temas llenos y el botón ¡Basta!','La revisión del tema Animal: una respuesta única, dos repetidas y una objetada'][etapa];
 let c=`<rect x="0" y="0" width="480" height="250" rx="14" fill="#3a1410"/>`;
 const chip=(x,y,t,f,s)=>rect(x,y,t.length*8.6+22,30,f,s,15)+txt(x+11,y+20,t,14,'#fff');
 if(etapa===0){
  c+=txt(24,36,'Temas de la sala',16,'#ffd7a8');
  [['Nombre',0],['Animal',1],['Fruta',2],['Marca',0],['Equipo de fútbol',1]].forEach(([t,k],i)=>{c+=chip(24+(i%2)*112,50+Math.floor(i/2)*40,t,'#ffffff14',['#fbbf24','#60a5fa','#4ade80'][k]);});
  c+=txt(272,36,'🔥 Hot topics',16,'#ffd7a8');
  [['Excusas',0],['Golosina',0],['Chilenismo',0],['Videojuego',0]].forEach(([t],i)=>{c+=chip(272,50+i*40,t+' +','#e8553d33','#e8553d');});
  c+=txt(240,232,'Tocar una sugerencia la agrega; lo repetido no entra',14,'#fbbf24','middle');
 }else if(etapa===1){
  c+=circle(62,64,38,'#e8553d','#fff')+txt(62,78,'P',40,'#fff','middle');
  [['Nombre','Pía',1],['Animal','Puma',1],['País','Perú',1],['Color','Lila',0]].forEach(([t,r,ok],i)=>{const y=34+i*44;
   c+=txt(126,y+20,t,14,'#ffd7a8')+rect(210,y,190,32,'#ffffff12',ok?'#4ade80':'#f87171',8)+txt(222,y+21,r,15,'#fff')+txt(412,y+21,ok?'✓':'✗',16,ok?'#4ade80':'#f87171');});
  c+=rect(126,214,150,30,'#e8553d','#fbbf24',15)+txt(201,234,'📣 ¡BASTA!',15,'#fff','middle')+txt(290,234,'Corta la ronda: 10 s para el resto',12,'#ffd7a8');
 }else{
  c+=txt(24,36,'Animal · letra P',17,'#ffd7a8');
  [['Ana','Puma','+10','#88caff',''],['Tú','Perro','+5','#ffc443',''],['Leo','Perro','+5','#9be37a',''],['Sol','Pikachu','0','#f9a8d4','✗ 2']].forEach(([n,r,pt,col,obj],i)=>{const y=50+i*44;
   c+=circle(40,y+15,13,col,'#fff')+txt(40,y+20,n[0],13,'#17243b','middle')+txt(64,y+20,n,14,'#ffd7a8')+rect(120,y,190,30,obj?'#f8717122':'#ffffff12',obj?'#f87171':'#ffffff44',8)+txt(132,y+20,r,15,obj?'#f87171':'#fff')+txt(330,y+20,pt,16,'#fbbf24')+(obj?rect(380,y,64,30,'#f87171','#f87171',15)+txt(412,y+20,obj,14,'#fff','middle'):'');});
  c+=txt(240,236,'Repetidas valen 5; la mayoría anuló «Pikachu»',13,'#fbbf24','middle');
 }
 return svg(nombre,c);
};
/* Memazo: elegir plantilla, escribir, calificar y la revelación. */
export const memazo=etapa=>{
 const nombre=['Tres plantillas para elegir; la elegida queda marcada','La plantilla elegida con sus dos textos escritos','Un meme sin nombre y las cinco notas para calificarlo','Se revela el autor del meme y lo que sumó'][etapa];
 const meme=(x,y,w,h,arriba,abajo)=>rect(x,y,w,h,'#f6c75a','#1c0b38',4)+rect(x+w*.55,y,w*.45,h,'#ffffff','#1c0b38',4)+
  (arriba?txt(x+w*.775,y+h*.3,arriba,Math.min(15,w*.06),'#141414','middle'):'')+(abajo?txt(x+w*.775,y+h*.75,abajo,Math.min(15,w*.06),'#141414','middle'):'')+
  circle(x+w*.27,y+h*.3,h*.13,'#ffdf8a','#1c0b38')+circle(x+w*.27,y+h*.75,h*.13,'#ffdf8a','#1c0b38')+
  line(x+w*.2,y+h*.27,x+w*.34,y+h*.33,'#1c0b38',3)+line(x+w*.2,y+h*.78,x+w*.34,y+h*.72,'#1c0b38',3);
 let c=`<rect x="0" y="0" width="480" height="250" rx="14" fill="#2b1060"/>`;
 if(etapa===0){
  [0,1,2].map(i=>{c+=meme(40+i*140,50,120,110,'','')+(i===1?`<rect x="${34+i*140}" y="44" width="132" height="122" rx="8" fill="none" stroke="#ffd23f" stroke-width="4"/>`:'');});
  c+=txt(240,200,'Te tocan tres: elige una',18,'#ffd23f','middle')+txt(240,228,'60, 90 o 120 segundos para escribir',13,C.violeta,'middle');
 }else if(etapa===1){
  c+=meme(30,30,220,190,'Jugar solo','Con amigos');
  c+=rect(280,40,170,46,'#12062a','#ffffff55',8)+txt(292,68,'Jugar solo',15,'#fff')+rect(280,100,170,46,'#12062a','#ffffff55',8)+txt(292,128,'Con amigos',15,'#fff');
  c+=rect(300,170,130,40,'#ff3d8b','#ff3d8b',10)+txt(365,196,'¡Listo!',17,'#fff','middle');
 }else if(etapa===2){
  c+=meme(140,18,200,150,'Lunes','Viernes')+txt(240,186,'¿De quién será?',14,C.violeta,'middle');
  ['🍅','😐','🙂','😂','🔥'].forEach((e,i)=>{c+=rect(70+i*70,196,60,46,i===4?'#ffd23f33':'#ffffff18',i===4?'#ffd23f':'#ffffff44',12)+txt(100+i*70,228,e,24,'#fff','middle');});
 }else{
  c+=meme(24,30,230,190,'Lunes','Viernes');
  c+=txt(360,62,'ERA DE',13,C.violeta,'middle')+circle(360,96,20,'#88caff','#fff')+txt(360,104,'A',20,'#17243b','middle')+txt(360,142,'Ana',18,'#fff','middle');
  c+=txt(360,176,'🔥 🔥 😂 🙂',20,'#fff','middle')+txt(360,222,'+17',34,'#ffd23f','middle');
 }
 return svg(nombre,c);
};
/* ¡Canta, Pollo!: 0 la respuesta tacha fichas, 1 la cara de palo, 2 el
   chamullo pillado, 3 lo que hace un golpe, 4 la barra llena. */
export const pollo=etapa=>{
 const nombre=['El pollo contesta que no y la carpeta tacha las fichas con patas','La burbuja de la cara de palo se sale del centro y el pollo suda','El detective grita chamullo y la respuesta se corrige','La merluza sube la barra de ablande y un poco la del abogado','La barra de ablande llena suelta una pista segura'][etapa];
 const ave=(x,y,cara)=>`<ellipse cx="${x}" cy="${y}" rx="46" ry="44" fill="#fde047" stroke="#a16207" stroke-width="3"/><path d="M${x-14} ${y-40}Q${x-9} ${y-64} ${x} ${y-46}Q${x+9} ${y-64} ${x+14} ${y-40}Z" fill="#ef4444"/>`+
  circle(x-16,y-10,11,'#fff','#a16207')+circle(x+16,y-10,11,'#fff','#a16207')+circle(x-14+(cara==='mal'?-5:0),y-8,5,'#1c1917')+circle(x+14+(cara==='mal'?5:0),y-8,5,'#1c1917')+
  `<path d="M${x-10} ${y+6}H${x+10}L${x} ${y+20}Z" fill="#f97316"/>`+(cara==='mal'?[[-52,-24],[54,-30],[-50,8],[50,6]].map(([a,b])=>`<path d="M${x+a} ${y+b}q-6 10 0 13q6 -3 0 -13z" fill="#88caff"/>`).join(''):'');
 const globo=(x,y,w,t,c)=>rect(x,y,w,44,'#fff','#17243b',14)+txt(x+w/2,y+29,t,19,c||'#17243b','middle');
 const ficha=(x,y,t,no)=>rect(x,y,86,52,no?'#46506a':'#f6ead0','#17243b',8)+txt(x+43,y+33,t,24,'#17243b','middle')+(no?line(x+8,y+44,x+78,y+8,C.rojo,5):'');
 const barra=(y,t,v,antes,c)=>txt(200,y-8,t,14,C.gris)+rect(200,y,250,26,'#0d1626','#465773',13)+`<rect x="203" y="${y+3}" width="${Math.max(12,244*v)}" height="20" rx="10" fill="${c}"/>`+(antes<v&&antes>0?line(203+244*antes,y+2,203+244*antes,y+24,'#fff',3):'');
 let c='';
 if(etapa===0){c=ave(90,140)+globo(24,26,140,'«No»')+txt(320,40,'¿Tiene patas?',18,C.oro,'middle')+ficha(200,62,'🐓',true)+ficha(294,62,'🚲')+ficha(388,62,'🐐',true)+ficha(200,126,'📺')+ficha(294,126,'🗿')+ficha(388,126,'🪑',true)+txt(337,220,'Tachadas, pero no seguras',15,C.gris,'middle');}
 else if(etapa===1){c=ave(100,140,'mal')+txt(320,60,'Cara de palo',18,C.oro,'middle')+rect(200,84,240,50,'#0d1626','#465773',25)+rect(290,88,60,42,'#8cddb344',C.verde,10)+circle(408,109,17,'#ffd23f','#fff')+txt(320,172,'Se le escapa la burbuja',15,C.rojo,'middle')+txt(320,200,'Todos lo ven sudar',15,C.gris,'middle');}
 else if(etapa===2){c=ave(100,140,'mal')+globo(200,28,240,'¡CHAMULLO!','#c0392b')+ficha(200,96,'🐓')+ficha(294,96,'🚲',true)+ficha(388,96,'🐐')+rect(232,170,176,40,'#8cddb322',C.verde,8)+txt(320,196,'SÍ tiene patas · seguro',15,C.verde,'middle')+txt(320,232,'+1 punto',16,C.oro,'middle');}
 else if(etapa===3){c=ave(90,150,'mal')+txt(90,66,'🐟',42,'#fff','middle')+barra(56,'Ablande  +34',.62,.28,'#ff8a4c')+barra(118,'Abogado  +14',.3,.16,'#88caff')+txt(325,190,'Pega harto… pero no todo de una',15,C.gris,'middle');}
 else{c=ave(90,150,'mal')+globo(20,30,150,'«¡Ya, ya!»')+barra(56,'Ablande',1,0,'#ff8a4c')+rect(200,112,250,78,'#8cddb322',C.verde,10)+txt(325,142,'📼 PISTA SEGURA',16,C.verde,'middle')+txt(325,170,'«Está bajo techo: SÍ»',17,'#fff','middle');}
 return svg(nombre,c);
};
/* PRO GOLFITO: 0 la honda, 1 el molino, 2 el hoyo que escupe. */
export const minigolf=etapa=>{
 const nombre=['El dedo tira hacia abajo y la flecha apunta hacia arriba','La bola espera frente a un molino cuyo túnel está abierto','Una bola lenta cae en el hoyo y una rápida pasa de largo'][etapa];
 const pista=(x,y,w,h)=>rect(x-7,y-7,w+14,h+14,'#f3e3bd','#a9743f',16)+rect(x,y,w,h,'#3fae55','#2c7f3d',11);
 const bola=(x,y)=>circle(x,y,9,'#fff','#17243b'),hoyo=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="17" ry="14" fill="#10241a"/>`,bandera=(x,y)=>line(x,y,x,y-58,'#fff',4)+`<path d="M${x+2} ${y-58}l30 11l-30 11z" fill="#ff4d5e"/>`;
 const puntos=(l,c='#fff')=>l.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}" opacity="${1-i/(l.length+2)}"/>`).join('');
 let c='';
 if(etapa===0)c=pista(60,20,120,210)+hoyo(120,60)+bandera(120,60)+puntos([[120,132],[120,114],[120,97]])+line(120,178,120,150,C.oro,9)+`<path d="M104 154L120 132L136 154Z" fill="${C.oro}"/>`+bola(120,190)+`<path d="M300 80V178" stroke="${C.azul}" stroke-width="5" stroke-dasharray="9 8"/><path d="M286 170L300 194L314 170Z" fill="${C.azul}"/>`+circle(300,70,13,'none',C.azul)+circle(300,206,17,C.azul,'#fff')+txt(334,76,'pones el dedo',16)+txt(334,212,'y sueltas',16);
 else if(etapa===1)c=pista(30,80,420,90)+bola(80,125)+puntos([[110,125],[135,125],[160,125],[185,125],[210,125],[235,125],[260,125],[285,125],[310,125]])+hoyo(400,125)+bandera(400,125)+rect(205,66,70,36,'#f6ead2','#7a4e2a',6)+rect(205,148,70,36,'#f6ead2','#7a4e2a',6)+[45,135,225,315].map(a=>`<g transform="rotate(${a} 240 84)"><rect x="237" y="28" width="6" height="56" fill="#7a4e2a"/><rect x="243" y="30" width="16" height="38" fill="#fffdf2" stroke="#7a4e2a"/></g>`).join('')+circle(240,84,8,'#d9534a')+txt(240,226,'Las aspas no tapan el túnel: ahora sí',16,C.verde,'middle');
 else c=pista(30,30,190,150)+hoyo(150,105)+puntos([[128,105],[108,105],[88,105]])+bola(150,103)+txt(125,220,'Despacio: cae',16,C.verde,'middle')+pista(260,30,190,150)+hoyo(355,105)+`<path d="M280 118C320 112 335 82 358 84S392 100 425 62" stroke="#fff" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>`+bola(427,60)+txt(355,220,'Rápido: sigue de largo',16,C.rojo,'middle');
 return svg(nombre,c);
};
/* Dibuja Pro: la cadena de un cuaderno. 0 escribir la frase, 1 dibujarla,
   2 adivinar el dibujo, 3 abrir el cuaderno y darle ❤ a la mejor parte;
   4 un turno En vivo, con las respuestas al lado; 5 las tres palabras. */
export const garabato=etapa=>{
 const nombre=['Una hoja con la frase «Un gato astronauta» recién escrita','El lienzo con el gato astronauta a medio dibujar y la paleta de colores','El dibujo que llegó y, debajo, la respuesta «¿Un búho en una pecera?»','El cuaderno abierto: la frase, el dibujo y la respuesta, con un corazón en el dibujo','Un turno en vivo: el dibujo a medio hacer y, al lado, la palabra en rayas y lo que va escribiendo la mesa','Tres tarjetas con palabras para elegir: fácil, media y difícil'][etapa];
 const gato=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><circle r="36" fill="#e3f3ff" stroke="#4aa3ff" stroke-width="3"/><path d="M-20-6l-3-18 15 9M20-6l3-18-15 9" fill="#fb8c00" stroke="#1f2937" stroke-width="2.5" stroke-linejoin="round"/><ellipse cy="5" rx="24" ry="20" fill="#fb8c00" stroke="#1f2937" stroke-width="2.5"/><circle cx="-9" cy="1" r="2.8" fill="#1f2937"/><circle cx="9" cy="1" r="2.8" fill="#1f2937"/><path d="M-6 11q3 4 6 0q3 4 6 0M-15 8l-14-2M15 8l14-2" fill="none" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/></g>`;
 let c=`<rect x="0" y="0" width="480" height="250" rx="14" fill="#1f727a"/>`;
 if(etapa===0){
  c+=rect(90,40,300,150,'#fffdf7','#d6dee5',10)+txt(240,100,'Un gato astronauta',26,'#1e3a8a','middle')+line(130,118,350,118,'#bcd7f5',2);
  c+=rect(170,200,140,36,'#ffd23f','#ffd23f',10)+txt(240,224,'¡Listo!',17,'#16202e','middle');
 }else if(etapa===1){
  c+=txt(240,30,'Dibuja esto: «Un gato astronauta»',15,'#d9f3f5','middle')+rect(110,42,260,170,'#ffffff','#d6dee5',8)+gato(240,126,1.3);
  ['#000','#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'].forEach((col,i)=>{c+=circle(60,58+i*24,9,col,'#fff');});
  c+=txt(420,120,'✏️',26,'#fff','middle')+txt(420,160,'🪣',24,'#fff','middle')+txt(420,200,'↶',24,'#fff','middle');
 }else if(etapa===2){
  c+=rect(130,24,220,140,'#ffffff','#d6dee5',8)+gato(240,94,1.1);
  c+=txt(240,186,'¿Qué es esto?',15,'#d9f3f5','middle')+rect(90,196,300,38,'#fffdf7','#d6dee5',8)+txt(240,221,'¿Un búho en una pecera?',17,'#1e3a8a','middle');
 }else if(etapa===3){
  c+=txt(24,32,'El cuaderno de Ana',16,'#d9f3f5');
  c+=rect(24,46,140,40,'#fffdf7','#ffffff55',10)+txt(94,72,'Un gato astronauta',12,'#1e3a8a','middle');
  c+=rect(180,46,140,110,'#ffffff','#d6dee5',8)+gato(250,100,.9)+circle(306,148,15,'#ff5d8f','#fff')+txt(306,154,'❤',15,'#fff','middle');
  c+=rect(336,46,130,40,'#fffdf7','#ffffff55',10)+txt(401,72,'¿Un búho…?',13,'#1e3a8a','middle');
  c+=txt(240,196,'Cada ❤ es un punto para quien la hizo',16,'#fbbf24','middle')+txt(240,224,'Gana quien junta más corazones',14,'#d9f3f5','middle');
 }else if(etapa===5){
  c+=txt(240,56,'Te toca dibujar',24,'#ffffff','middle');
  [['Fácil','gato','#5b6878'],['Media','astronauta','#5b6878'],['Difícil · +10','gravedad','#c81e42']].forEach(([n,w,col],i)=>{c+=rect(26+i*146,86,136,96,'#ffffff',i===1?'#ffd23f':'#d6dee5',8)+txt(94+i*146,114,n,13,col,'middle')+txt(94+i*146,150,w,21,'#1e3a8a','middle');});
  c+=txt(240,216,'Eliges una y los demás no la ven',15,'#d9f3f5','middle');
 }else{
  c+=rect(24,26,240,180,'#ffffff','#d6dee5',8)+gato(144,112,1.3)+txt(144,232,'Dibuja Ana',14,'#d9f3f5','middle');
  c+=rect(280,26,180,180,'#fffdf7','#d6dee5',8)+[0,1,2,3].map(i=>line(322+i*26,66,340+i*26,66,'#16202e',3)).join('')+txt(357,61,'A',17,'#c81e42','middle');
  c+=txt(294,104,'Benja: ¿un perro?',14,'#16202e')+txt(294,130,'Cata: ¿un búho?',14,'#16202e')+rect(290,142,160,26,'#cdf0df','none',7)+txt(298,160,'Josefa adivinó +92',14,'#0b6b43');
 }
 return svg(nombre,c);
};
/* PRO DEFENDER: un trozo de camino. `etapa`: 0 una torre recién puesta con
   su alcance y atacantes entrando; 1 los dos caminos de mejora (uno llega a
   4, el otro se queda en 2); 2 el récord que sube de la 60 a la 70 y lo que
   paga. */
export const defensa=etapa=>{
 const nombre=['Una torre junto al camino, con su círculo de alcance, y atacantes entrando','Los dos caminos de mejora de una torre: uno llega al nivel 4 y el otro se queda en el 2','El récord sube de la ronda 60 a la 70: diez rondas nuevas, 200 monedas en el Prado'][etapa];
 let cuerpo=`<rect x="14" y="14" width="452" height="222" rx="10" fill="#3e8f3a"/>`;
 if(etapa===0){
  cuerpo+=`<path d="M14 90 H250 V200 H466" fill="none" stroke="#8f7140" stroke-width="44" stroke-linejoin="round"/><path d="M14 90 H250 V200 H466" fill="none" stroke="#c9a86a" stroke-width="36" stroke-linejoin="round"/>`;
  cuerpo+=circle(180,150,78,'#ffffff22','#ffffff99')+circle(180,150,20,'#2a3156','#161a30')+circle(180,150,14,'#5fbf4a');
  cuerpo+=[40,82,124].map((x,i)=>circle(x,90,11,i===2?'#e2c14d':'#8fd16a','#0006')).join('')+line(180,150,124,92,C.oro,4);
  cuerpo+=txt(300,60,'Alcance',18,C.blanco)+txt(300,84,'de la torre',16,C.blanco);
 }
 if(etapa===1){
  cuerpo=`<rect x="14" y="14" width="452" height="222" rx="10" fill="#1c2238"/>`;
  const fila=(y,nombre,n,max,col)=>txt(40,y,nombre,17,C.blanco)+[0,1,2,3].map(i=>rect(220+i*52,y-22,40,30,i<n?col:'#242b46',i<max?'#ffffff66':'#ff9c9c',6)).join('')+(max<4?txt(440,y,'🔒',18,C.rojo,'end'):'');
  cuerpo+=fila(90,'Camino 1',4,4,C.verde)+fila(170,'Camino 2',2,2,C.azul)+txt(240,226,'Solo un camino pasa del nivel 2',15,C.gris,'middle');
 }
 if(etapa===2){
  cuerpo=`<rect x="14" y="14" width="452" height="222" rx="10" fill="#1c2238"/>`;
  cuerpo+=rect(40,70,400,34,'#242b46','#465773',8)+rect(40,70,240,34,C.verde,'none',8)+rect(280,70,40,34,C.oro,'none',0);
  cuerpo+=txt(40,58,'Récord del Prado',16,C.blanco)+txt(280,130,'60',16,C.verde,'middle')+txt(320,130,'70',16,C.oro,'middle');
  cuerpo+=txt(240,180,'10 rondas nuevas × 20 = +200 monedas',20,C.oro,'middle')+txt(240,212,'Las primeras 60 ya se pagaron',15,C.gris,'middle');
 }
 return svg(nombre,cuerpo);
};

/* Mario Kart Wii: dibujos propios (una pista ovalada con puntos de colores; nada del arte del juego).
   0 el vestíbulo · 1 la carrera en línea · 2 quien llega tarde mira y entra en la siguiente · 3 el VR que sigue a la cuenta. */
export const mkw=etapa=>{
 const nombre=['El vestíbulo de la sala: los pilotos, el anfitrión y la CPU de relleno','Una carrera en línea: los pilotos de la sala y la CPU que completa la parrilla','Quien llega con la carrera andando mira y entra en la siguiente','El VR de cada uno queda en su cuenta y sube o baja con cada carrera'][etapa];
 const cols=['#e8312f','#2f7bf0','#22c84a','#f5d21c','#c26bf0','#f28a1c'];
 let cuerpo='';
 if(etapa===0){
  ['Ana 👑','Beto','Carla'].forEach((n,i)=>{cuerpo+=rect(40,30+i*52,250,42,'#273650','#465773')+circle(64,51+i*52,10,cols[i])+txt(84,57+i*52,n,17);});
  cuerpo+=rect(310,30,140,42,'#3a2a14','#8a6a44')+txt(380,57,'CPU normal',15,C.oro,'middle');
  cuerpo+=rect(310,92,140,52,'#1f5a35','#2f8a55')+txt(380,124,'¡A correr!',18,'#e6f9ee','middle');
  cuerpo+=txt(240,226,'El anfitrión elige la CPU y abre las carreras',14,C.gris,'middle');
 } else if(etapa===1||etapa===2){
  cuerpo+=`<ellipse cx="240" cy="120" rx="190" ry="88" fill="none" stroke="#465773" stroke-width="34"/><ellipse cx="240" cy="120" rx="190" ry="88" fill="none" stroke="#f2f5ff" stroke-width="2" stroke-dasharray="10 12"/>`;
  cuerpo+=line(240,22,240,56,'#f2f5ff',3)+txt(252,44,'meta',13,C.gris);
  const pos=[[120,48],[175,36],[300,36],[370,58],[420,120],[60,120]];
  pos.forEach(([x,y],i)=>{ if(etapa===2&&i===5) return; cuerpo+=circle(x,y,11,cols[i],'#ffffff88'); });
  if(etapa===1){ cuerpo+=txt(240,126,'3 personas + 3 CPU',16,C.blanco,'middle'); cuerpo+=txt(240,234,'Cada uno corre en su computador; la carrera va entre ellos',13,C.gris,'middle'); }
  else { cuerpo+=rect(150,98,180,46,'#273650','#465773')+circle(172,121,10,cols[5])+txt(188,127,'Dani mira…',16)+txt(240,234,'Termina la carrera y Dani entra en la siguiente',13,C.gris,'middle'); }
 } else {
  [['Ana','5.230','+48',C.verde],['Beto','4.990','−21',C.rojo],['Carla','6.100','+12',C.verde]].forEach(([n,v,d,c],i)=>{cuerpo+=rect(60,30+i*56,360,46,'#273650','#465773')+txt(84,60+i*56,n,17)+txt(300,60+i*56,'VR '+v,17,C.blanco,'end')+txt(390,60+i*56,d,17,c,'end');});
  cuerpo+=txt(240,226,'Se guarda en tu cuenta: en otro aparato sigue igual',14,C.gris,'middle');
 }
 return svg(nombre,cuerpo);
};
/* PRO PACMAN: un tramo del laberinto de neón. `etapa`: 0 la racha que
   multiplica los puntos; 1 un núcleo comido y los fantasmas azules; 2 el
   pulso que aturde a los cercanos; 3 una compuerta cerrada y Glitch que
   salta. */
export const pacman=etapa=>{
 const nombre=['El pacman come una fila de puntos seguidos y la racha sube a ×2','Tras comer un núcleo, los fantasmas se vuelven azules y valen 200, 400, 800…','El pulso aturde a los dos fantasmas dentro del anillo; el lejano sigue cazando','Una compuerta roja cierra un pasillo y Glitch salta a otro lugar del laberinto'][etapa];
 const pac=(x,y,col='#ffe14d')=>`<path d="M${x} ${y} L${x+16} ${y-9} A18 18 0 1 0 ${x+16} ${y+9} Z" fill="${col}"/>`;
 const fan=(x,y,col)=>`<path d="M${x-15} ${y+15} V${y} A15 15 0 0 1 ${x+15} ${y} V${y+15} L${x+8} ${y+9} L${x} ${y+15} L${x-8} ${y+9} Z" fill="${col}"/>`+circle(x-5,y-1,4,'#fff')+circle(x+6,y-1,4,'#fff');
 const pared=(x,y,a,b)=>line(x,y,a,b,'#2de2ff',6);
 let cuerpo=`<rect x="14" y="14" width="452" height="222" rx="10" fill="#060818"/>`+pared(30,60,450,60)+pared(30,190,450,190);
 if(etapa===0){
  cuerpo+=pac(70,125);
  for(let i=0;i<10;i++)cuerpo+=rect(110+i*32,121,8,8,i<3?'#ffe9b8':'#ffe9b855','none',1);
  cuerpo+=txt(40,44,'×2',22,'#ffb02e')+txt(84,44,'racha 13',15,C.gris)+txt(440,44,'+20 por punto',15,C.oro,'end')+txt(240,226,'Si pasas un rato sin comer, vuelve a ×1.',14,C.gris,'middle');
 }
 if(etapa===1){
  cuerpo+=pac(70,125)+fan(200,120,'#2a3cff')+fan(290,120,'#2a3cff')+fan(380,120,'#2a3cff');
  cuerpo+=txt(200,100,'200',15,'#7ff','middle')+txt(290,100,'400',15,'#7ff','middle')+txt(380,100,'800',15,'#7ff','middle')+txt(240,44,'Cómetelos mientras están azules',16,C.blanco,'middle')+txt(240,226,'Cada uno vale el doble que el anterior.',14,C.gris,'middle');
 }
 if(etapa===2){
  cuerpo+=`<circle cx="150" cy="125" r="100" fill="#8fd8ff18" stroke="#8fd8ff" stroke-width="3" stroke-dasharray="8 6"/>`+pac(140,125);
  cuerpo+=fan(90,120,'#7d84a6')+fan(215,120,'#7d84a6')+fan(390,120,'#ff3b5c');
  cuerpo+=txt(90,96,'★ ★',13,C.oro,'middle')+txt(215,96,'★ ★',13,C.oro,'middle')+txt(390,96,'fuera',14,C.rojo,'middle')+txt(330,44,'+100 por cada aturdido',15,C.oro,'middle');
 }
 if(etapa===3){
  cuerpo+=pac(70,125)+line(170,64,170,186,'#ff4d6d',8)+txt(170,44,'cerrada',15,'#ff4d6d','middle');
  cuerpo+=`<g opacity=".45">${fan(270,120,'#b6ff3d')}</g>`+fan(400,120,'#b6ff3d')+`<path d="M290 112 Q335 70 380 112" fill="none" stroke="#b6ff3d" stroke-width="3" stroke-dasharray="6 5"/>`;
  cuerpo+=txt(335,82,'¡salta!',15,'#b6ff3d','middle')+txt(240,226,'Cada 8 s las compuertas se abren o se cierran.',14,C.gris,'middle');
 }
 return svg(nombre,cuerpo);
};
/* PRO TAPAGOL: 0 estirar, 1 el choque, 2 la pelota dentro del arco y 3 el saque. */
export const tapitas=etapa=>{
 const nombre=['Se arrastra la tapita roja hacia atrás y una flecha muestra hacia dónde sale','La tapita roja choca la pelota y la pelota sale hacia el arco','La pelota cruzó entera la línea del arco','Las tapitas vuelven a su formación y la pelota está al centro'][etapa];
 const tapa=(x,y,c,r=17)=>circle(x,y,r,c,'#fff')+circle(x,y,r-6,'none','#ffffff88');
 const bola=(x,y)=>circle(x,y,11,'#fbfbf7','#1c222b')+circle(x,y,4,'#1c222b'),R='#c8372d',A='#1c5fc4',P='stroke-linecap="round" fill="none"';
 const base=rect(20,20,440,210,'#2f9a4c','#4a2f1f',12)+(etapa===3?line(240,22,240,228,'#ffffff99',3)+circle(240,125,42,'none','#ffffff99'):`<path d="M400 70H448V180H400" fill="#12241a" stroke="#fff" stroke-width="4"/>`+line(400,24,400,226,'#ffffff99',3));
 let c='';
 if(etapa===0)c=line(140,128,72,134,"#ffffff88",5)+circle(72,134,9,"#fff","#0c2415")+`<path d="M166 123L214 120L213 110L242 122L214 134L214 126L166 130Z" fill="#ffb02e" stroke="#0c2415" stroke-width="3"/>`+tapa(140,128,R)+bola(280,120)+txt(80,172,'arrastra',16,'#fff','middle');
 if(etapa===1)c=tapa(250,122,R)+circle(270,121,26,'none','#ffffffaa')+`<path d="M290 119L366 114" stroke="#ffe14a" stroke-width="5" stroke-dasharray="8 7" ${P}/>`+bola(378,113)+tapa(372,168,A);
 if(etapa===2)c=tapa(330,130,R)+tapa(380,176,A)+bola(426,112)+txt(230,84,'¡Gol!',30,'#ffe14a','middle');
 if(etapa===3)c=[[52,125],[110,75],[110,175],[160,50],[160,200],[180,125]].map(([x,y],i)=>tapa(x,y,R,i?14:17)).join('')+[[428,125],[370,75],[370,175],[320,50],[320,200],[300,125]].map(([x,y],i)=>tapa(x,y,A,i?14:17)).join('')+bola(240,125);
 return svg(nombre,base+c);
};
/* Pool: una mesa vista desde arriba (400×200 en el dibujo). `bolas` son [x, y, n, color] con
   n = '' para la blanca, `trazos` son [x1, y1, x2, y2, color, discontinuo] y `marcas` textos [x, y, t, color]. */
const COLOR_POOL={1:'#f7c612',2:'#1452c4',3:'#d82828',4:'#6a2c92',5:'#f07818',6:'#0e7e42',7:'#841e26',8:'#1b1b20'};
export const pool=(nombre,bolas,trazos=[],marcas=[],troneras=[])=>{
 const ox=40,oy=25,w=400,h=200;
 const bocas=[[0,0],[w/2,0],[w,0],[0,h],[w/2,h],[w,h]].map(([x,y],i)=>circle(ox+x,oy+y,i%3===1?11:13,troneras.includes(i)?'#f6d47e':'#05110a',troneras.includes(i)?'#fff':'#1d1208')).join('');
 const bola=([x,y,n,c])=>{
  const num=Number(n),base=n===''?'#f4f0e6':(COLOR_POOL[num>8?num-8:num]);
  const ray=num>8;
  return circle(ox+x,oy+y,11,ray?'#f4f0e6':base,'#0008')+(ray?`<rect x="${ox+x-10}" y="${oy+y-5}" width="20" height="10" fill="${base}"/>`:'')+
   (n===''?'':circle(ox+x,oy+y,5.2,'#f7f5ee')+txt(ox+x,oy+y+3.6,n,8,'#111','middle'))+(c?circle(ox+x,oy+y,14,'none',c):'');
 };
 return svg(nombre,rect(ox-14,oy-14,w+28,h+28,'#5a2e15','#2b170b',14)+rect(ox,oy,w,h,'#1f8a4c','#14583a',4)+bocas+
  trazos.map(([a,b,c,d,col,dash])=>`<path d="M${ox+a} ${oy+b} L${ox+c} ${oy+d}" stroke="${col||'#fff'}" stroke-width="3" stroke-linecap="round" fill="none"${dash?' stroke-dasharray="7 6"':''}/>`).join('')+
  bolas.map(bola).join('')+marcas.map(([x,y,t,col])=>txt(ox+x,oy+y,t,14,col||'#fff','middle')).join(''));
};

/* Snake Club 3D, vista de lado: casillas de 48, la serpiente como un tubo. */
/* Mundos Partidos: 0 el cuarto golpe, 1 la embestida, 2 los rayos parejos y 3 el que va ganando. */
export const duelo=etapa=>{
 const OR='#ffd21f',CE='#3ad8ff',nombre=['El Crupier da el cuarto golpe y el Payaso sale volando','El Crupier embiste por el aire y alcanza al Payaso','Los dos rayos chocan justo en el medio','El rayo del Crupier empuja al otro hacia el Payaso'][etapa];
 const aura=(x,y,c)=>`<path d="M${x-26} ${y}C${x-40} ${y-50} ${x-20} ${y-70} ${x-14} ${y-112}C${x-4} ${y-92} ${x+4} ${y-104} ${x+10} ${y-122}C${x+22} ${y-80} ${x+42} ${y-50} ${x+26} ${y}Z" fill="${c}" opacity=".45"/>`;
 const quien=(x,y,c,cu,m,g=0)=>`<g transform="translate(${x} ${y}) rotate(${g}) scale(${m} 1)">`+line(0,-30,-12,0,cu,8)+line(0,-30,14,-2,cu,8)+line(0,-58,0,-30,cu,15)+line(2,-54,32,-52,cu,7)+circle(2,-76,12,c,'#12051c')+'</g>';
 const piso=rect(0,190,240,70,'#8a1f38','#c8203a')+rect(240,190,240,70,'#1c6c94','#3ad8ff')+line(240,190,232,214,'#fff',4)+line(232,214,246,258,'#fff',4);
 const C=(x,y,g)=>aura(x,y,OR)+quien(x,y,'#f0c8a0','#a01a34',1,g),P=(x,y,g)=>aura(x,y,CE)+quien(x,y,'#ff9a3a','#e8e0f0',-1,g);
 const rayo=(a,b,y,c)=>line(a,y,b,y,c,26)+line(a,y,b,y,'#fff',9);
 if(etapa===0)return svg(nombre,piso+C(110,190)+`<path d="M168 124C220 70 280 60 330 78" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/>`+circle(156,134,15,'#fff',OR)+P(366,116,38)+txt(110,222,'golpe ×4',17,'#fff','middle'));
 if(etapa===1)return svg(nombre,piso+line(60,150,214,104,OR,5)+line(50,128,200,88,OR,4)+C(256,136,24)+P(352,126,18)+circle(312,84,14,'#fff',OR)+txt(240,226,'embestir',17,'#fff','middle'));
 const q=etapa===2?240:318;
 return svg(nombre,piso+C(58,190)+P(422,190)+rayo(96,q,136,OR)+rayo(q,384,136,CE)+circle(q,136,30,'#fff',etapa===2?'#ff2a78':OR)+txt(240,226,etapa===2?'parejos':'¡golpea sin parar!',17,'#fff','middle'));
};
/* FILO: 0 correr por la pantalla, 1 deslizarse bajo el ducto, 2 devolver la bala (los tres de lado) y 3 el escudo desde arriba. */
export const filo=etapa=>{
 const nombre=['Centella salta desde el tubo ámbar, corre por una pantalla gigante y cae en el tubo cian','Centella se desliza por debajo de un ducto y sale más rápido','Centella corta justo cuando llega la bala y la bala vuelve al vigía','Visto desde arriba: el escudo tapa el frente y se le corta por el lado o por detrás'][etapa];
 const AM='#ffb84d',CI='#62d6e8',MA='#ff4f8b',AC='#c9cfe6';
 const techo=(x,w,y=190)=>rect(x,y,w,70,'#33305c','#51458c',3);
 /* Quien corre: cabeza, pañuelo, cuerpo inclinado y piernas. */
 const corre=(x,y,g=12)=>`<g transform="translate(${x} ${y}) rotate(${g})">`+line(-8,-46,-34,-50,MA,6)+line(0,-22,-14,0,'#8f83d6',7)+line(0,-22,12,-6,'#8f83d6',7)+line(0,-44,0,-22,'#6c5cc4',13)+line(2,-40,20,-30,'#8f83d6',6)+line(20,-30,42,-46,'#f1ecf5',4)+circle(3,-58,10,'#221d44','#8f83d6')+line(6,-59,13,-59,CI,5)+'</g>';
 const vigia=(x,y,ojo='#ff5a5a')=>rect(x-11,y-52,22,30,AC,'#8f97bd',5)+rect(x-9,y-72,18,18,'#8f97bd','#c9cfe6',5)+line(x-5,y-63,x+3,y-63,ojo,5)+line(x-5,y-20,x-6,y,'#8f97bd',7)+line(x+5,y-20,x+6,y,'#8f97bd',7)+line(x-8,y-40,x-30,y-40,'#5d6390',7);
 const punta=(x,y,g,c)=>`<path d="M0 0L-13 -7L-13 7Z" fill="${c}" transform="translate(${x} ${y}) rotate(${g})"/>`;
 const curva=(d,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>`;
 if(etapa===0)return svg(nombre,techo(0,120)+techo(372,108)+rect(134,52,222,92,'#3a1740',MA,4)+line(150,72,340,72,'#ff4f8b55',3)+line(150,124,340,124,'#ff4f8b55',3)+line(98,188,120,188,AM,7)+line(372,188,396,188,CI,7)+curva('M70 150C110 100 150 98 190 100L300 100C340 100 370 130 398 160',CI)+corre(52,188)+corre(246,136,4)+txt(109,222,'salta',16,AM,'middle')+txt(420,222,'cae',16,CI,'middle')+txt(245,40,'por la pantalla se corre',16,'#e6edf9','middle'));
 if(etapa===1)return svg(nombre,techo(0,480)+rect(176,70,130,84,'#4a4478','#8f83d6',6)+line(190,92,292,92,'#6c62a8',4)+line(190,130,292,130,'#6c62a8',4)+corre(70,188)+`<g transform="translate(236 186) rotate(-72)">`+line(0,-22,-9,0,'#8f83d6',7)+line(0,-22,5,2,'#8f83d6',7)+line(0,-44,0,-22,'#6c5cc4',13)+circle(3,-58,10,'#221d44','#8f83d6')+line(6,-59,13,-59,CI,5)+'</g>'+line(316,176,372,176,CI)+line(330,164,372,164,CI,3)+punta(392,170,0,CI)+txt(241,54,'desliza',17,CI,'middle'));
 if(etapa===2)return svg(nombre,techo(0,480)+corre(96,188)+vigia(396,190)+`<path d="M138 96A66 66 0 0 1 150 176" fill="none" stroke="${CI}" stroke-width="9" stroke-linecap="round"/>`+line(356,144,196,136,'#ff5a5a',3)+circle(188,136,7,'#ffd08a','#ff5a5a')+punta(202,136,184,'#ff5a5a')+curva('M176 122C230 84 310 84 368 126',CI)+punta(380,136,40,CI)+txt(270,72,'corta al llegar y vuelve',17,CI,'middle'));
 /* Desde arriba: el que tapa mira hacia la izquierda. */
 return svg(nombre,rect(20,20,440,210,'#2a2750','#51458c',6)+circle(290,125,25,AC,'#8f97bd')+circle(290,125,12,'#8f97bd')+`<path d="M258 82A54 54 0 0 0 258 168" fill="none" stroke="#ffd08a" stroke-width="13" stroke-linecap="round"/>`+circle(70,125,17,'#6c5cc4','#8f83d6')+line(70,125,98,125,'#f1ecf5',5)+curva('M108 125L216 125',MA)+line(208,113,226,137,MA,6)+line(226,113,208,137,MA,6)+curva('M92 106C150 44 240 38 290 80',CI)+punta(298,88,52,CI)+txt(160,152,'de frente, no',16,'#ff9fc0','middle')+txt(330,56,'por el lado, sí',16,CI,'middle'));
};
export const saltos=etapa=>{
 const nombre=['La serpiente salta por encima de su propio cuerpo y cae al otro lado','El cuerpo queda arqueado y la cabeza vuelve por debajo del arco','La serpiente cruza tres casillas de agua de un salto','La serpiente sube a un bloque y alcanza una fruta que flota'][etapa];
 const L='#a4ea4c',X=i=>48+i*48,Y=z=>172-z*48;
 const bloque=(i,z,agua)=>rect(X(i)-24,Y(z)+24,48,agua?14:226-Y(z)-24,agua?'#2f9be0':z?'#d9b26a':'#4f9c4a',agua?'#7fd0ff':'#1d3a2c',3);
 const tubo=(ps,cab=true)=>{const d='M'+ps.map(([i,z])=>X(i)+' '+Y(z)).join(' L'),[i,z]=ps[ps.length-1];
  return `<path d="${d}" fill="none" stroke="#3f7d1e" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${L}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`+(cab?circle(X(i)+2,Y(z)-2,17,L,'#3f7d1e')+circle(X(i)+8,Y(z)-7,5,'#fff')+circle(X(i)+10,Y(z)-7,2.5,'#142139'):'');};
 const corte=i=>circle(X(i),Y(0),15,L,'#3f7d1e')+circle(X(i),Y(0),7,'#3f7d1e');
 const fruta=(i,z)=>circle(X(i),Y(z),12,'#ff5a5f','#a82630')+line(X(i),Y(z)-12,X(i)+5,Y(z)-19,'#4f9c4a',4);
 let suelo='',c='';
 for(let i=0;i<9;i++)suelo+=etapa===2&&i>=3&&i<=5?bloque(i,0,true):etapa===3&&i>=4?bloque(i,1):bloque(i,0);
 if(etapa===0)c=corte(4)+tubo([[0,0],[1,0],[2,0],[3,1],[4,1],[5,0],[6,0]])+txt(X(4),40,'por encima',16,C.oro,'middle');
 if(etapa===1)c=corte(4)+tubo([[1,0],[2,0],[3,1],[4,1],[5,0],[6,0]],false)+circle(X(4)+2,Y(0)-2,17,L,'#3f7d1e')+circle(X(4)+8,Y(0)-7,5,'#fff')+circle(X(4)+10,Y(0)-7,2.5,'#142139')+txt(X(4),40,'por debajo',16,C.oro,'middle');
 if(etapa===2)c=tubo([[0,0],[1,0],[2,0],[3,1],[4,1],[5,1],[6,0]])+txt(X(4),40,'hasta 3 de agua',16,C.azul,'middle');
 if(etapa===3)c=tubo([[0,0],[1,0],[2,0],[3,1],[4,1]])+fruta(6,2)+txt(X(6),34,'25 puntos',16,C.oro,'middle');
 return svg(nombre,suelo+c);
};

export function eclipse(poder) {
 const figura = rect(90,95,36,46,C.azul) + rect(97,101,22,16,'#142139') + circle(108,109,4,C.blanco);
 const cristales = [180,245,310].map(x => rect(x,111,14,19,C.verde)).join('');
 const tormenta = [0,1,2].map(i=>line(108,120,240+i*60,80+i*31,C.azul)+circle(240+i*60,80+i*31,13,C.rojo)).join('');
 const titulo = poder ? 'Activa Tríada con Tesla' : 'Camina hacia los cristales';
 return svg(titulo,txt(40,42,titulo,20,C.oro)+figura+(poder?tormenta:cristales)+txt(40,211,poder?'Espacio o botón de poder':'WASD, flechas o arrastra para moverte'));
}
