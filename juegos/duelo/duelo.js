(()=>{var kf=Object.create;var Wh=Object.defineProperty;var Hf=Object.getOwnPropertyDescriptor;var Vf=Object.getOwnPropertyNames;var Gf=Object.getPrototypeOf,Wf=Object.prototype.hasOwnProperty;var ai=(s,t,e)=>()=>{if(e)throw e[0];try{return s&&(t=s(s=0)),t}catch(i){throw e=[i],i}};var qh=(s,t)=>()=>{try{return t||s((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}};var qf=(s,t,e,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of Vf(t))!Wf.call(s,n)&&n!==e&&Wh(s,n,{get:()=>t[n],enumerable:!(i=Hf(t,n))||i.enumerable});return s};var Bl=(s,t,e)=>(e=s!=null?kf(Gf(s)):{},qf(t||!s||!s.__esModule?Wh(e,"default",{value:s,enumerable:!0}):e,s));var oa=qh((Xh,aa)=>{(function(s,t){typeof aa=="object"&&aa.exports?aa.exports=t():s.DueloMotor=t()})(typeof self<"u"?self:Xh,function(){"use strict";let s={IZQ:1,DER:2,ARR:4,ABA:8,GOLPE:16,FUERTE:32,KI:64,PODER:128,DASH:256,GUARDIA:512,DEFIN:1024,DESP:2048},t=13,e=9,i=1e3,n=300,r=2,a=5940,o=1/60,l={roce:{ini:1,act:4,rec:9,dano:30,alc:.7,alto:1.1,rad:.9,kx:2,ky:1.5,stun:26,hs:7,tipo:"leve"}},c={crupier:{id:"crupier",nombre:"El Crupier",alto:1.8,vel:5.6,vuelo:7,golpes:Object.assign({g1:{ini:5,act:3,rec:9,dano:26,alc:.85,alto:1.35,rad:.55,kx:1.6,ky:0,stun:19,hs:5,tipo:"leve",sig:"g2",lim:3.2},g2:{ini:5,act:3,rec:10,dano:28,alc:.9,alto:1.25,rad:.55,kx:1.8,ky:0,stun:20,hs:5,tipo:"leve",sig:"g3",lim:3},g3:{ini:7,act:4,rec:12,dano:36,alc:1.05,alto:1.15,rad:.65,kx:2.4,ky:0,stun:24,hs:7,tipo:"leve",sig:"g4",lim:3},g4:{ini:9,act:4,rec:20,dano:48,alc:1.05,alto:1.5,rad:.85,kx:3,ky:13.5,stun:46,hs:11,tipo:"lanza",lim:3,arco:1},f:{ini:15,act:4,rec:22,dano:84,alc:1.1,alto:1.2,rad:.75,kx:21,ky:4.5,stun:52,hs:15,tipo:"lanza",lim:3.6,arco:1,romp:42},fArr:{ini:11,act:5,rec:24,dano:76,alc:.8,alto:1.7,rad:.85,kx:2.5,ky:18,stun:56,hs:14,tipo:"lanza",lim:2.6,arco:1,romp:36},fAba:{ini:13,act:5,rec:22,dano:80,alc:.8,alto:.9,rad:.9,kx:6,ky:-24,stun:60,hs:15,tipo:"lanza",lim:2.6,arco:1,romp:36},barrida:{ini:9,act:4,rec:19,dano:58,alc:1.15,alto:.3,rad:.6,kx:5,ky:7.5,stun:40,hs:10,tipo:"lanza",lim:2.4,romp:24}},l),ki:{vel:19,dano:17,rad:.28,vida:70,cada:9,gira:0},rayo:"Rayo del Siete",abajo:"Castillo de Naipes",arriba:"Giro de Ruleta",definitivo:"Siete de la Suerte",despertar:"Mano Dorada"},payaso:{id:"payaso",nombre:"El Payaso",alto:2.15,vel:5,vuelo:6.6,golpes:Object.assign({g1:{ini:6,act:3,rec:9,dano:29,alc:1.25,alto:1.5,rad:.55,kx:1.6,ky:0,stun:21,hs:5,tipo:"leve",sig:"g2",lim:3.6},g2:{ini:6,act:3,rec:10,dano:30,alc:1.3,alto:1.4,rad:.55,kx:1.8,ky:0,stun:21,hs:5,tipo:"leve",sig:"g3",lim:3.4},g3:{ini:8,act:4,rec:13,dano:40,alc:1.25,alto:1.1,rad:.7,kx:2.4,ky:0,stun:25,hs:7,tipo:"leve",sig:"g4",lim:3.4},g4:{ini:11,act:5,rec:20,dano:50,alc:1.2,alto:1.8,rad:.95,kx:3,ky:13.5,stun:46,hs:11,tipo:"lanza",lim:3.4,arco:1},f:{ini:17,act:4,rec:23,dano:92,alc:1.7,alto:1.4,rad:.75,kx:21,ky:4.5,stun:52,hs:16,tipo:"lanza",lim:4.2,arco:1,romp:46},fArr:{ini:13,act:5,rec:24,dano:80,alc:1,alto:2,rad:1,kx:2.5,ky:18,stun:56,hs:14,tipo:"lanza",lim:3,arco:1,romp:38},fAba:{ini:15,act:5,rec:23,dano:86,alc:1,alto:1,rad:1,kx:6,ky:-24,stun:60,hs:15,tipo:"lanza",lim:3,arco:1,romp:38},barrida:{ini:11,act:4,rec:20,dano:62,alc:1.5,alto:.3,rad:.65,kx:5,ky:7.5,stun:40,hs:10,tipo:"lanza",lim:2.8,romp:26}},l),ki:{vel:11.5,dano:22,rad:.42,vida:100,cada:12,gira:2.6},rayo:"Aliento de Fiesta",abajo:"Globo Sorpresa",arriba:"Brazos Locos",definitivo:"La \xDAltima Risa",despertar:"Funci\xF3n Final"}},h=["crupier","payaso"],f={rayo:{ini:36,act:52,rec:20,costo:100},abajo:{ini:24,act:16,rec:24,costo:100},arriba:{ini:9,act:44,rec:20,costo:100},defin:{ini:40,act:26,rec:34,costo:300},desp:{ini:58,act:1,rec:14,costo:0}},u=270,p=250,v=84,x=(w,m,C)=>w<m?m:w>C?C:w,g=(w,m,C)=>w+(m-w)*C,d=(w,m,C)=>w<m?Math.min(m,w+C):Math.max(m,w-C);function _(w){let m=w.sem=w.sem+1831565813|0;return m=Math.imul(m^m>>>15,1|m),m=m+Math.imul(m^m>>>7,61|m)^m,((m^m>>>14)>>>0)/4294967296}function E(w,m,C){return{id:w,x:m?3.2:-3.2,y:0,vx:0,vy:0,mira:m?-1:1,vida:i,roja:i,ki:C??100,guarda:100,e:"libre",t:0,ata:null,toco:0,aturd:0,inv:0,combo:0,dano:0,rebotes:0,desp:0,usoDesp:0,buf:{},ant:0,roces:0,tira:0,mano:0,cargaT:0,tx:0,ty:0,ang:0,largo:0,aire:0,dashes:0,pegado:0,aire4:0}}function b(w){w=w||{};let m=w.quien||["crupier","payaso"];return{t:0,tf:0,sem:(w.semilla||1)|0,fase:"entrada",ronda:1,gan:[0,0],f:[E(m[0],0),E(m[1],1)],pr:[],hs:0,lento:0,cine:null,duelo:null,rafaga:null,sinRafaga:0,reloj:a,ev:[],np:1,ganador:-1,entreno:!!w.entreno,entrada:w.entrada==null?150:w.entrada}}let M=(w,m,C)=>w.ev.push(Object.assign({k:m},C)),T=w=>w.y<=0,L=w=>c[w.id],y=(w,m)=>{w.e=m,w.t=0,w.toco=0,m!=="golpe"&&(w.ata=null)},A={libre:1,guardia:1,carga:1},D=w=>!(w.inv>0||w.e==="caido"||w.e==="ko"||w.e==="tele"||w.e==="cine");function U(w,m){let C=m&~w.ant;w.ant=m,w.m=m;for(let H in w.buf)--w.buf[H]<=0&&delete w.buf[H];for(let H of["GOLPE","FUERTE","KI","PODER","DASH","DEFIN","DESP"])C&s[H]&&(w.buf[H]=11);return C}let B=(w,m)=>w.buf[m]?(delete w.buf[m],!0):!1,G=(w,m)=>{Math.abs(m.x-w.x)>.08&&(w.mira=m.x>w.x?1:-1)};function O(w){return w<3?1:Math.max(.22,1-(w-2)*.085)}function z(w,m,C,H,I,rt){if(!D(C))return null;let lt=w.f.indexOf(m),P=H.fuerza||(H.tipo==="lanza"?2:1);if((C.e==="guardia"||C.e==="bloquea")&&!H.sinGuardia){let it=H.poder?H.dano*.14:0;return C.vida=Math.max(1,C.vida-it),C.roja=Math.max(C.vida,C.roja-it),C.guarda-=H.romp||H.dano*.28,C.vx=m.mira*(H.multi?1.5:4.2+P),C.ki=Math.min(n,C.ki+3),C.guarda<=0?(C.guarda=100,y(C,"roto"),C.aturd=74,M(w,"roto",{x:C.x,y:C.y+1.2,q:1-lt}),w.hs=14,"bloqueo"):(y(C,"bloquea"),C.aturd=H.multi?10:13+P*3,H.multi||(w.hs=Math.max(w.hs,Math.round((H.hs||6)*.6))),M(w,"bloqueo",{x:I,y:rt,q:1-lt,fza:P}),"bloqueo")}let N=C.aturd>0||C.e==="vuela"||C.e==="roto";m.combo=N?m.combo+1:1,N||(m.dano=0,m.roces=0);let k=m.ata==="roce"&&!H.poder&&!H.multi&&++m.roces>=3;k&&(H=Object.assign({},H,{tipo:"lanza",kx:13,ky:7,stun:34,hs:10}));let q=H.dano*O(m.combo)*(m.desp?1.18:1)*(C.desp?.9:1);if(C.vida-=q,m.dano+=q,m.comboT=70,m.ki=Math.min(n,m.ki+(H.poder?q*.05:q*.24)),C.ki=Math.min(n,C.ki+q*.17),C.mira=m.x>C.x+.05?1:m.x<C.x-.05?-1:C.mira,C.x=x(C.x,-t,t),H.tipo==="lanza"){let it=Math.max(.72,1-m.combo*.012);y(C,"vuela"),C.aturd=Math.max(16,H.stun*(m.combo>14?.5:1)),C.vx=(H.dir||m.mira)*H.kx*it,C.vy=H.ky,C.rebotes=0,C.fuerte=H.kx>15||Math.abs(H.ky)>15,T(C)&&C.vy>0&&(C.y=.02)}else{let it=!T(C)||C.e==="vuela";y(C,"dolor"),C.aturd=Math.max(9,H.stun-Math.max(0,m.combo-8)*.8),C.vx=(H.dir||m.mira)*H.kx,C.vy=it?Math.max(.6,H.ky):H.ky,C.ramo=(C.ramo||0)+1}return k&&(C.inv=45),w.hs=Math.max(w.hs,H.hs||0),M(w,"golpe",{x:I,y:rt,q:lt,fza:P,dano:q,tipo:H.tipo,dx:C.vx,dy:C.vy,combo:m.combo,nom:H.nom||"",multi:H.multi?1:0}),C.vida<=0?w.entreno?C.vida=i:$(w,lt,C,H):w.entreno&&C.vida<200&&(C.vida=i),"golpe"}function $(w,m,C,H){C.vida=0,y(C,"vuela"),C.aturd=999,Math.abs(C.vx)<9&&(C.vx=(H&&H.dir||w.f[m].mira)*13),C.vy<7&&C.vy>-10&&(C.vy=9),T(C)&&(C.y=.02,C.vy=Math.abs(C.vy)),w.fase==="pelea"&&(w.fase="ko",w.tf=0,w.ganador=m,w.gan[m]++,w.hs=26,w.lento=90,M(w,"ko",{q:m,x:C.x,y:C.y+1}))}let K=(w,m,C,H)=>{let I=L(w).alto,rt=Math.abs(m-w.x),lt=x(C,w.y+.3,w.y+I-.2),P=C-lt;return rt<.42+H&&rt*rt+P*P<(H+.42)*(H+.42)};function at(w,m,C,H){G(m,C),y(m,"golpe"),m.ata=H,m.conecto=0;let I=L(m).golpes[H];M(w,"tira",{q:w.f.indexOf(m),n:H}),m.impX=0,m.impY=0;let rt=(C.x-m.x)*m.mira,lt=C.y-m.y,P=rt-(I.alc+.15);I.lim&&rt>-.2&&rt<I.lim+I.alc&&Math.abs(lt)<2.4&&(m.impX=x(P,-.3,I.lim)*m.mira/(I.ini*o),m.impY=T(m)&&lt<.9?0:x(lt,-1.8,1.8)/(I.ini*o))}function J(w,m,C){G(m,C),y(m,"embiste"),M(w,"embiste",{q:w.f.indexOf(m),x:m.x,y:m.y+1})}function nt(w,m,C){M(w,"tele",{q:w.f.indexOf(m),x:m.x,y:m.y+1}),y(m,"tele"),m.aturd=0,m.vx=m.vy=0,m.inv=16,C.combo=0}function ot(w,m,C,H){let I=f[H];return m.ki<I.costo?!1:(m.ki-=I.costo,G(m,C),y(m,H),m.pegado=0,m.largo=0,m.vx=m.vy=0,M(w,"poder",{q:w.f.indexOf(m),n:H,x:m.x,y:m.y+1}),(H==="defin"||H==="desp")&&(w.pausa={q:w.f.indexOf(m),t:H==="desp"?58:40}),!0)}function Ft(w,m,C){let H=m.m,I=H&s.ARR,rt=H&s.ABA;return m.buf.DESP&&!m.usoDesp&&m.vida<=i*.5?(delete m.buf.DESP,m.usoDesp=1,ot(w,m,C,"desp")):m.buf.DEFIN&&m.ki>=f.defin.costo?(delete m.buf.DEFIN,ot(w,m,C,"defin")):m.buf.PODER&&m.ki>=100?(delete m.buf.PODER,ot(w,m,C,I?"arriba":rt?"abajo":"rayo")):!1}function It(w,m,C){if(Ft(w,m,C))return!0;let H=m.m,I=T(m);if(B(m,"DASH")){let rt=(H&s.DER?1:0)-(H&s.IZQ?1:0),lt=(H&s.ARR?1:0)-(H&s.ABA?1:0);return rt&&rt!==(C.x>m.x?1:-1)?(G(m,C),y(m,"atras"),m.vx=rt*15,m.vy=I?0:lt*6,m.inv=9,M(w,"dash",{q:w.f.indexOf(m),x:m.x,y:m.y+1})):J(w,m,C),!0}return B(m,"FUERTE")?(at(w,m,C,H&s.ARR?"fArr":H&s.ABA?I?"barrida":"fAba":"f"),!0):B(m,"GOLPE")?(at(w,m,C,H&s.ABA&&I?"barrida":"g1"),!0):B(m,"KI")&&m.ki>=5?(G(m,C),y(m,"tira"),!0):!1}function ye(w,m,C,H){let I=L(m),rt=m.m;m.t++,m.inv>0&&m.inv--,m.comboT>0&&C.aturd<=0&&C.e!=="vuela"&&--m.comboT<=40&&(m.comboT=0,m.combo=0),m.e!=="bloquea"&&m.e!=="guardia"&&(m.guarda=Math.min(100,m.guarda+.22)),m.desp&&(m.desp++,m.ki=Math.min(n,m.ki+.11));let lt=24,P=T(m),S=(rt&s.DER?1:0)-(rt&s.IZQ?1:0);switch(m.e){case"libre":case"guardia":case"carga":{if(w.fase!=="pelea"){m.vx=d(m.vx,0,1),m.e!=="libre"&&y(m,"libre"),G(m,C);break}if(It(w,m,C)){lt=0;break}if(G(m,C),rt&s.GUARDIA){m.e!=="guardia"&&y(m,"guardia"),m.vx=d(m.vx,0,.8),P||(m.vy=d(m.vy,0,1.2),lt=0);break}if(rt&s.KI&&m.cargaT>15){m.e!=="carga"&&(y(m,"carga"),M(w,"carga",{q:H,x:m.x,y:m.y})),m.vx=d(m.vx,0,.8),m.vy=P?0:d(m.vy,0,1.2),lt=0,m.t>6&&(m.ki=Math.min(n,m.ki+1.35));break}m.e!=="libre"&&y(m,"libre"),P?(m.vx=d(m.vx,S*I.vel*(rt&s.ABA?.35:1),1.1),m.dashes=0,rt&s.ARR&&(m.vy=8.5,m.y=.01,M(w,"salto",{q:H,x:m.x,y:0}),lt=0)):(m.vx=d(m.vx,S*I.vuelo,.6),rt&s.ARR?(m.vy=d(m.vy,I.vuelo*.95,.9),lt=0):rt&s.ABA?(m.vy=d(m.vy,-14,1.6),lt=0):lt=m.vy>0?20:11);break}case"tira":{if(m.vx=d(m.vx,0,.5),P||(m.vy=d(m.vy,0,1),lt=0),m.t===4){m.ki-=5,m.mano^=1;let N=I.ki,k=m.x+m.mira*.8,q=m.y+I.alto*.68,it=C.x-k,ut=C.y+1-q,j=x(Math.atan2(ut,Math.abs(it)),-1,1);w.pr.push({n:w.np++,q:H,x:k,y:q,vx:Math.cos(j)*N.vel*m.mira,vy:Math.sin(j)*N.vel,r:N.rad,t:0,vida:N.vida,dano:N.dano,gira:N.gira,c:w.np%5}),M(w,"tiro",{q:H,x:k,y:q})}if(m.t>=I.ki.cada){if(m.buf.KI&&m.ki>=5&&(delete m.buf.KI,m.tira++,m.tira<7)){m.t=0,G(m,C);break}if(m.tira=0,m.t>I.ki.cada+5)y(m,"libre");else if(Ft(w,m,C)||m.buf.DASH&&It(w,m,C))break}break}case"golpe":{let N=I.golpes[m.ata];if(lt=P?24:0,m.t<=N.ini?(m.vx=m.impX||d(m.vx,0,.6),m.vy=m.impY?m.impY:P?0:d(m.vy,0,1.5),m.impY>0&&P&&(m.y=.01),m.impY&&(lt=0)):(m.vx=d(m.vx,0,1.8),P||(m.vy=d(m.vy,0,1.6))),m.t>N.ini&&m.t<=N.ini+N.act&&!m.toco){let k=m.x+m.mira*N.alc*.75,q=m.y+N.alto;if(K(C,k,q,N.rad)){if(C.e==="golpe"&&C.t>I.golpes[m.ata].ini-5&&!C.toco&&w.sinRafaga<=0&&m.ata!=="roce"&&C.ata!=="roce"&&w.fase==="pelea"){ue(w);break}m.toco=1;let it=z(w,m,C,N,(k+C.x)/2,x(q,C.y+.4,C.y+L(C).alto-.2));m.conecto=it==="golpe"?2:it?1:0}}if(m.conecto&&m.t>N.ini+1){if(Ft(w,m,C))break;if(m.conecto===2&&N.tipo==="lanza"&&(m.buf.DASH||m.buf.GOLPE)&&m.t>N.ini+4){delete m.buf.DASH,delete m.buf.GOLPE,m.persigue=1,J(w,m,C);break}if(N.sig&&m.buf.FUERTE){delete m.buf.FUERTE,at(w,m,C,rt&s.ARR?"fArr":rt&s.ABA?P?"barrida":"fAba":"f");break}if(N.sig&&m.buf.GOLPE){delete m.buf.GOLPE;let k=N.sig;k==="g4"&&!P&&(m.aire4?(k="fAba",m.aire4=0):m.aire4=1),at(w,m,C,k);break}if(m.ata==="roce"&&m.buf.GOLPE){delete m.buf.GOLPE,at(w,m,C,"g1");break}if(m.ata==="roce"&&m.buf.FUERTE){delete m.buf.FUERTE,at(w,m,C,rt&s.ARR?"fArr":rt&s.ABA?"fAba":"f");break}if(N.tipo==="leve"&&m.buf.DASH){delete m.buf.DASH,J(w,m,C);break}}m.t>N.ini+N.act+N.rec?(m.aire4=0,y(m,"libre")):!m.conecto&&N.sig&&m.t>N.ini+N.act+2&&m.buf.GOLPE&&(delete m.buf.GOLPE,at(w,m,C,N.sig));break}case"embiste":{if(lt=0,m.t<7){m.vx=d(m.vx,0,2),m.vy=d(m.vy,0,2);break}let N=C.x-m.mira*.75-m.x,k=C.y+(C.e==="vuela"?.1:0)-m.y,q=Math.hypot(N,k)||1,it=m.persigue?32:25;if(m.vx=N/q*it,m.vy=k/q*it,q<it*o*1.3||Math.abs(C.x-m.x)<.95&&Math.abs(k)<.8){if(m.vx*=.1,m.vy*=.1,C.e==="embiste"&&w.sinRafaga<=0){ue(w);break}m.persigue=0,at(w,m,C,"roce"),m.impX=m.impY=0;break}m.t>52&&(m.persigue=0,m.vx*=.3,m.vy*=.3,y(m,"libre"));break}case"atras":{lt=0,m.vx*=.93,m.vy*=.9,m.t>17&&y(m,"libre");break}case"tele":{if(lt=0,m.vx=m.vy=0,m.t===8){let N=C.x-m.x>=0?1:-1;m.x=x(C.x+N*1.15,-t,t),Math.abs(m.x-C.x)<.6&&(m.x=C.x-N*1.15),m.y=Math.max(0,C.y),G(m,C),M(w,"llega",{q:H,x:m.x,y:m.y+1})}m.t>=11&&(at(w,m,C,"f"),m.t=7,m.inv=6);break}case"dolor":case"bloquea":{if(m.vx*=.9,P||(m.vy=d(m.vy,m.e==="dolor"?-1.2:0,.5),lt=0),m.buf.DASH&&m.ki>=100&&w.fase==="pelea"&&m.t>3){delete m.buf.DASH,m.ki-=100,nt(w,m,C);break}--m.aturd<=0&&(m.aturd=0,y(m,m.e==="bloquea"&&rt&s.GUARDIA?"guardia":"libre"),T(m)||(m.vy=0));break}case"roto":{m.vx*=.9,--m.aturd<=0&&(m.aturd=0,y(m,"libre"));break}case"vuela":{if(lt=m.t<12?6:21,m.vx*=.985,m.buf.DASH&&m.ki>=100&&m.vida>0&&w.fase==="pelea"&&m.t>8){delete m.buf.DASH,m.ki-=100,nt(w,m,C);break}if(Math.abs(m.x)>=t&&Math.abs(m.vx)>9&&m.rebotes<1&&(m.rebotes++,M(w,"pared",{q:H,x:m.x,y:m.y+1,fza:Math.abs(m.vx)}),m.vx*=-.35,m.vy=Math.max(m.vy,6),w.hs=Math.max(w.hs,7)),m.aturd>0&&m.aturd--,m.y<=0&&m.t>2){let N=-m.vy,k=N>14;M(w,"suelo",{q:H,x:m.x,fza:N}),k&&(w.hs=Math.max(w.hs,6)),N>9&&m.rebotes<2?(m.rebotes+=k?2:1,m.y=.02,m.vy=k?7.5:4.5,m.vx*=.55,m.t=3):m.vida<=0?(y(m,"ko"),m.vx*=.5):(y(m,"caido"),m.aturd=0)}else m.aturd<=0&&m.vida>0&&m.y>.4&&m.t>20&&(y(m,"libre"),m.vy=Math.max(m.vy*.2,1),m.inv=10,M(w,"recupera",{q:H,x:m.x,y:m.y+1}));break}case"caido":{m.vx*=.82,m.t>24&&(y(m,"libre"),m.inv=16);break}case"ko":{m.vx*=.85;break}case"rayo":{let N=f.rayo;if(lt=0,m.vx=d(m.vx,0,1),m.vy=P?0:d(m.vy,0,1),m.t<N.ini){G(m,C);break}let k=I.alto*.66;if(m.t===N.ini&&(m.ang=x(Math.atan2(C.y+1-(m.y+k),Math.abs(C.x-m.x)),-1,1),P&&(m.ang=Math.max(m.ang,-.12)),m.largo=1,M(w,"rayo",{q:H,x:m.x,y:m.y+k})),m.t<=N.ini+N.act){if(m.largo=Math.min(34,m.largo+1.1),C.e==="rayo"&&C.t>N.ini-12&&C.mira===-m.mira&&w.fase==="pelea"){st(w);break}if((m.t-N.ini)%5===1){let q=m.x+m.mira*.8,it=m.y+k,ut=Math.cos(m.ang)*m.mira,j=Math.sin(m.ang),tt=C.x-q,ct=C.y+L(C).alto*.5-it,At=tt*ut+ct*j,gt=Math.abs(tt*j-ct*ut);if(At>-.3&&At<m.largo&&gt<1.15){let mt=m.t>N.ini+N.act-6;z(w,m,C,mt?{dano:40,kx:19,ky:7,stun:46,hs:12,tipo:"lanza",poder:1,fuerza:3,nom:"rayo"}:{dano:17,kx:5,ky:1.2,stun:24,hs:2,tipo:"leve",poder:1,multi:1,nom:"rayo"},C.x,C.y+1.1)==="golpe"&&(m.pegado=1)}}}m.t===N.ini+N.act&&M(w,"finrayo",{q:H}),m.t>N.ini+N.act+N.rec&&y(m,"libre");break}case"abajo":{let N=f.abajo;if(lt=0,m.vx=d(m.vx,0,1),m.vy=P?0:d(m.vy,0,1),m.id==="crupier"?(m.t===9&&(m.tx=x(C.x+C.vx*.12,-t,t),M(w,"aviso",{q:H,x:m.tx})),m.t===N.ini&&M(w,"castillo",{q:H,x:m.tx}),m.t>=N.ini&&m.t<N.ini+N.act&&!m.toco&&Math.abs(C.x-m.tx)<1.35&&C.y<(m.t-N.ini+2)*.75&&z(w,m,C,{dano:128,kx:1.5,ky:17,stun:58,hs:14,tipo:"lanza",poder:1,fuerza:3,nom:"castillo"},C.x,C.y+1)&&(m.toco=1,m.conecto=2)):(m.t<N.ini&&(m.inv=Math.max(m.inv,1)),m.t===N.ini&&M(w,"globo",{q:H,x:m.x,y:m.y+1.1}),m.t>=N.ini&&m.t<N.ini+7&&!m.toco&&Math.hypot(C.x-m.x,C.y+1-m.y-1.1)<3.1&&z(w,m,C,{dano:122,kx:17,ky:10,stun:52,hs:14,tipo:"lanza",dir:C.x>=m.x?1:-1,poder:1,fuerza:3,nom:"globo"},(C.x+m.x)/2,C.y+1)&&(m.toco=1,m.conecto=2)),m.toco&&m.conecto===2&&m.t>N.ini+8&&m.buf.DASH){delete m.buf.DASH,m.persigue=1,J(w,m,C);break}m.t>N.ini+N.act+N.rec&&y(m,"libre");break}case"arriba":{let N=f.arriba;if(lt=0,m.t===N.ini&&M(w,"giro",{q:H}),m.t>=N.ini&&m.t<=N.ini+N.act){let k=(C.x-m.x)*m.mira,q=m.id==="crupier"?.9:1.7;if(m.vx=m.mira*(k>q?11:k<q-.5?-2:1.5),m.vy=x((C.y-m.y)*7,-7,7),(m.t-N.ini)%5===3&&K(C,m.x+m.mira*q*.8,m.y+1.2,.95)){let it=m.t>N.ini+N.act-5;z(w,m,C,it?{dano:46,kx:17,ky:8,stun:50,hs:14,tipo:"lanza",poder:1,fuerza:3,nom:"giro"}:{dano:15,kx:3,ky:.6,stun:20,hs:3,tipo:"leve",poder:1,multi:1,nom:"giro"},C.x-m.mira*.3,C.y+.7+m.t*7%9*.1)}}else m.vx*=.85,m.vy=P?0:m.vy*.85;m.t>N.ini+N.act+N.rec&&y(m,"libre");break}case"desp":{let N=f.desp;lt=0,m.vx=0,m.vy=P&&m.t<30?1.6:0,m.inv=4,m.t===N.ini&&(m.desp=1,m.ki=Math.min(n,m.ki+120),m.vida=Math.min(i,m.vida+60),M(w,"despierta",{q:H,x:m.x,y:m.y+1}),Math.hypot(C.x-m.x,C.y-m.y)<5.5&&D(C)&&z(w,m,C,{dano:20,kx:18,ky:8,stun:44,hs:8,tipo:"lanza",dir:C.x>=m.x?1:-1,sinGuardia:1,fuerza:3},C.x,C.y+1)),m.t>N.ini+N.rec&&y(m,"libre");break}case"defin":{let N=f.defin;if(lt=0,m.t<N.ini){m.vx=m.vy=0,m.inv=3;break}if(m.t===N.ini&&(G(m,C),M(w,"embiste",{q:H,x:m.x,y:m.y+1,def:1})),m.t<N.ini+N.act&&!m.toco){let k=C.x-m.mira*.9-m.x,q=C.y-m.y,it=Math.hypot(k,q)||1;if(m.vx=k/it*30,m.vy=q/it*30,it<.7||Math.abs(C.x-m.x)<1.1&&Math.abs(q)<1){if(m.toco=1,m.vx=m.vy=0,C.e==="guardia"||C.e==="bloquea")z(w,m,C,{dano:220,kx:12,ky:0,stun:30,hs:14,tipo:"lanza",poder:1,romp:70,fuerza:3},(C.x+m.x)/2,C.y+1.2);else if(D(C)){qt(w,H);break}}}else m.vx*=.8,m.vy*=.8;m.t>N.ini+N.act+N.rec&&y(m,"libre");break}}m.y>0&&(m.vy-=lt*o)}function se(w,m){w.x+=w.vx*o,w.y+=w.vy*o,w.y<=0&&(w.y=0,w.vy<0&&w.e!=="vuela"&&(w.vy=0)),w.y>e&&(w.y=e,w.vy>0&&(w.vy*=.5)),w.x=x(w.x,-t,t)}function ue(w){let[m,C]=w.f,H=x((m.x+C.x)/2,-t+2,t-2),I=Math.max(1.2,(m.y+C.y)/2);w.rafaga={t:0,x:H,y:I,p:[0,0]};for(let rt of w.f)y(rt,"rafaga"),rt.vx=rt.vy=0,rt.aturd=0,rt.buf={};M(w,"rafaga",{x:H,y:I+1})}function Q(w,m){let C=w.rafaga,[H,I]=w.f,rt=H.x<=I.x?H:I,lt=rt===H?I:H;C.t++;let P=Math.sin(C.t*.11)*.5+C.t*.012;rt.x=g(rt.x,C.x-.78,.3),lt.x=g(lt.x,C.x+.78,.3),rt.y=lt.y=g(rt.y,C.y+P,.2),rt.mira=1,lt.mira=-1;for(let S=0;S<2;S++)m[S]&(s.GOLPE|s.FUERTE|s.KI|s.PODER)&&C.p[S]++;if(C.t%6===0&&M(w,"cruce",{x:C.x+(_(w)-.5)*.7,y:rt.y+.8+_(w)*.9,n:C.t/6}),C.t>=v){let S=C.p[0]-C.p[1],N=S?S>0?0:1:_(w)<.5?0:1,k=w.f[N],q=w.f[1-N];w.rafaga=null,w.sinRafaga=1080,H.t=I.t=0,y(k,"golpe"),k.ata="f",k.toco=1,k.conecto=2,k.t=L(k).golpes.f.ini,y(q,"libre"),k.combo=0,z(w,k,q,{dano:90,kx:23,ky:6,stun:50,hs:20,tipo:"lanza",fuerza:3,sinGuardia:1},C.x,k.y+1.2)}}function st(w){let[m,C]=w.f;w.duelo={t:0,p:.5,v:0,n:[0,0]};for(let H of w.f)H.e="duelo",H.t=0,H.vx=H.vy=0,H.buf={};if(Math.abs(m.x-C.x)<7){let H=x((m.x+C.x)/2,-t+4,t-4),I=m.x<=C.x?1:-1;m.tx=H-I*4,C.tx=H+I*4}else m.tx=m.x,C.tx=C.x;m.ty=C.ty=(m.y+C.y)/2,M(w,"duelo",{x:(m.x+C.x)/2,y:(m.y+C.y)/2+1.3})}function Tt(w,m){let C=w.duelo;C.t++,w.f.forEach((I,rt)=>{I.t++,I.x=g(I.x,I.tx,.12),I.y=g(I.y,I.ty,.12),m[rt]&(s.GOLPE|s.FUERTE|s.KI|s.PODER)&&(C.n[rt]++,C.v+=(rt?-1:1)*(.0042+(I.desp?9e-4:0)))}),C.v=C.v*.955+(_(w)-.5)*.0011,C.p=x(C.p+C.v,0,1);let H=C.t>p?.02*(C.p>=.5?1:-1):0;if(C.p=x(C.p+H,0,1),C.p<=.04||C.p>=.96){let I=C.p>.5?0:1,rt=w.f[I],lt=w.f[1-I];w.duelo=null,y(rt,"libre"),y(lt,"libre"),G(rt,lt),rt.combo=0,M(w,"finduelo",{q:I,x:lt.x,y:lt.y+1}),z(w,rt,lt,{dano:250,kx:22,ky:10,stun:60,hs:22,tipo:"lanza",fuerza:4,sinGuardia:1,poder:1,nom:"duelo"},lt.x,lt.y+1)}}function qt(w,m){let C=w.f[m],H=w.f[1-m],I=x(C.x,-t+5,t-5);w.cine={q:m,t:0,id:C.id,x:I,mira:C.mira,fx:C.x,fy:C.y,ox:H.x,oy:H.y,hecho:0},y(C,"cine"),y(H,"cine"),C.combo=0,C.dano=0,w.pr=[],M(w,"cine",{q:m,id:C.id,x:C.x,y:C.y+1})}let pt=w=>w<=0?0:w>=1?1:w*w*(3-2*w);function jt(w){let m=w.cine,C=w.f[m.q],H=w.f[1-m.q],I=++m.t,rt=m.mira;C.t++,H.t++,C.vx=C.vy=H.vx=H.vy=0;let lt=(P,S,N,k,q)=>{C.combo++;let it=P*(C.desp?1.12:1);H.vida=Math.max(0,H.vida-it),C.dano+=it,C.comboT=70,M(w,"cinegolpe",{q:m.q,x:S,y:N,fza:k,dano:it,n:q})};m.id==="crupier"?(C.x=g(m.fx,m.x-rt*1,pt(I/14)),C.y=g(m.fy,0,pt(I/14)),H.x=g(m.ox,m.x+rt*2.4,pt((I-20)/30)),H.y=I<20?g(m.oy,.1,pt(I/14)):g(.1,5,pt((I-20)/26)),I===20&&lt(40,H.x,H.y+1,2,0),I>=150&&I<192&&(I-150)%7===0&&lt(12,H.x,H.y+1,1,1+(I-150)/7),I===212&&lt(215,H.x,H.y+1,4,9)):(C.x=g(m.fx,m.x-rt*2,pt(I/26)),C.y=g(m.fy,0,pt(I/20)),H.x=I<40?g(m.ox,m.x+rt*1.1,pt(I/20)):g(m.x+rt*1.1,m.x+rt*5,pt((I-40)/30)),H.y=I<40?g(m.oy,.3,pt(I/20)):I<176?g(.3,3.2,pt((I-40)/30)):g(3.2,.3,pt((I-176)/30)),I===40&&lt(50,H.x,H.y+1,2,0),I>=176&&I<206&&(I-176)%7===0&&lt(12,H.x,H.y+1,1,1+(I-176)/7),I===212&&lt(212,H.x,H.y+1,4,9)),H.mira=-rt,C.mira=rt,(I>=u-40&&m.id==="crupier"&&!m.hecho||I>=u-52&&m.id==="payaso"&&!m.hecho)&&(m.hecho=1,w.cine=null,y(C,"libre"),y(H,"vuela"),H.aturd=40,H.vx=rt*12,H.vy=m.id==="crupier"?-6:9,H.y=Math.max(.05,H.y),H.rebotes=0,H.vida<=0&&(w.entreno?H.vida=i:$(w,m.q,H,{dir:rt})))}function Oe(w){for(let m of w.pr){m.t++;let C=w.f[1-m.q];if(m.gira){let H=Math.atan2(C.y+1-m.y,C.x-m.x),I=Math.hypot(m.vx,m.vy),rt=Math.atan2(m.vy,m.vx),lt=H-rt;lt=Math.atan2(Math.sin(lt),Math.cos(lt));let P=rt+x(lt,-m.gira*o,m.gira*o);m.vx=Math.cos(P)*I,m.vy=Math.sin(P)*I}if(m.x+=m.vx*o,m.y+=m.vy*o,m.y<.15&&(m.y=.15,m.gira?m.vy=Math.abs(m.vy)*.8:m.fin=1),(m.t>m.vida||Math.abs(m.x)>t+4)&&(m.fin=1),!m.fin&&C.e==="embiste"&&K(C,m.x,m.y,m.r))m.fin=1,M(w,"desvia",{q:1-m.q,x:m.x,y:m.y});else if(!m.fin&&D(C)&&K(C,m.x,m.y,m.r)){let H=w.f[m.q];z(w,H,C,{dano:m.dano,kx:3,ky:.5,stun:17,hs:2,tipo:"leve",dir:m.vx>0?1:-1,multi:1,nom:"ki"},m.x,m.y)&&(m.fin=1)}for(let H of w.pr)!m.fin&&!H.fin&&H.q!==m.q&&Math.hypot(H.x-m.x,H.y-m.y)<H.r+m.r&&(m.fin=H.fin=1,M(w,"desvia",{q:m.q,x:(m.x+H.x)/2,y:(m.y+H.y)/2}));m.fin&&M(w,"finki",{q:m.q,x:m.x,y:m.y})}w.pr=w.pr.filter(m=>!m.fin)}function ie(w){let m=w.f.map(C=>Math.max(100,Math.min(200,C.ki)));w.ronda++,w.f=w.f.map((C,H)=>E(C.id,H,m[H])),w.pr=[],w.reloj=a,w.fase="entrada",w.entrada=130,w.tf=0,w.ganador=-1,w.lento=0,w.sinRafaga=0,w.pausa=null,w.cine=w.duelo=w.rafaga=null,M(w,"ronda",{n:w.ronda})}function de(w,m,C){w.ev.length=0,w.t++;let H=[m|0,C|0],I=[U(w.f[0],H[0]),U(w.f[1],H[1])];if(w.hs>0)return w.hs--,w;if(w.lento>0&&(w.lento--,w.lento%3))return w;if(w.tf++,w.fase==="entrada")w.tf>=w.entrada&&(w.fase="pelea",w.tf=0,M(w,"pelea",{}));else if(w.fase==="pelea"){if(!w.entreno&&!w.cine&&!w.duelo&&!w.rafaga&&!w.pausa&&--w.reloj<=0){let[P,S]=w.f,N=P.vida===S.vida?_(w)<.5?0:1:P.vida>S.vida?0:1;w.fase="ko",w.tf=0,w.ganador=N,w.gan[N]++,w.f[1-N].e="ko",w.f[1-N].t=0,M(w,"tiempo",{q:N})}}else w.fase==="ko"&&w.tf>210&&(w.gan[w.ganador]>=r?(w.fase="fin",w.tf=0,M(w,"fin",{q:w.ganador})):ie(w));w.sinRafaga>0&&w.sinRafaga--;for(let P of w.f)P.cargaT=H[w.f.indexOf(P)]&s.KI?P.cargaT+1:0;if(w.cine)return jt(w),w;if(w.duelo)return Tt(w,I),w;if(w.rafaga)return Q(w,I),w;if(w.pausa){let P=w.pausa,S=w.f[P.q];return ye(w,S,w.f[1-P.q],P.q),se(S),--P.t<=0&&(w.pausa=null),w}for(let P=0;P<2&&(ye(w,w.f[P],w.f[1-P],P),!(w.cine||w.duelo||w.rafaga||w.pausa));P++);!w.cine&&!w.duelo&&!w.rafaga&&(se(w.f[0]),se(w.f[1]));let[rt,lt]=w.f;if(!w.cine&&rt.e!=="tele"&&lt.e!=="tele"&&rt.e!=="vuela"&&lt.e!=="vuela"&&Math.abs(rt.y-lt.y)<1.5){let P=lt.x-rt.x,S=P>=0?1:-1,N=.8-Math.abs(P);N>0&&(rt.x=x(rt.x-S*N*.25,-t,t),lt.x=x(lt.x+S*N*.25,-t,t))}for(let P of w.f)P.roja>P.vida&&P.aturd<=0&&P.e!=="vuela"&&P.e!=="cine"&&(P.roja=Math.max(P.vida,P.roja-6));return Oe(w),w}let _e=[{nombre:"Amistoso",piensa:24,cubre:.22,sigue:.45,agresion:.4,mash:9,escapa:.05,especial:.25},{nombre:"Serio",piensa:13,cubre:.5,sigue:.8,agresion:.62,mash:6,escapa:.14,especial:.55},{nombre:"Despiadado",piensa:7,cubre:.78,sigue:.97,agresion:.8,mash:4,escapa:.16,especial:.9}];function re(w,m){return{n:x(w|0,0,2),sem:(m||7)|0,espera:0,plan:"nada",hasta:0,mant:0,pulsa:0,vio:""}}function Se(w,m,C){let H=_e[C.n],I=w.f[m],rt=w.f[1-m],lt=Math.abs(rt.x-I.x),P=rt.y-I.y,S=rt.x>I.x?s.DER:s.IZQ,N=S===s.DER?s.IZQ:s.DER,k=_(C),q=0,it=ct=>{q|=w.t%2?ct:0};if(w.duelo||w.rafaga)return w.t%H.mash===0||k<.05?s.GOLPE:0;if(w.fase!=="pelea"||w.cine)return 0;if(I.vida<=i*.5&&!I.usoDesp&&(I.e==="libre"||I.e==="carga")&&(lt>2||rt.e==="vuela"||rt.e==="caido")&&k<.03+.06*C.n)return s.DESP;if(I.e==="dolor"||I.e==="vuela")return I.ki>=100&&I.ki<290&&rt.combo>4&&k<H.escapa*.05?s.DASH:0;if(I.e==="golpe"&&I.conecto===2)return C.comboT!==w.t&&k>H.sigue&&(C.corta=w.t+20),C.corta>w.t?0:c[I.id].golpes[I.ata].tipo==="lanza"?I.ki>=300&&k<H.especial*.12?s.DEFIN:I.ki>=200&&k<H.especial*.06?s.PODER:(I.combo<13&&it(k<.5?s.DASH:s.GOLPE),q):I.combo>9||k<.04?(it(s.FUERTE),q|(I.y>1.5?s.ABA:k<.5?s.ARR:0)):(it(s.GOLPE),q);if(I.e!=="libre"&&I.e!=="guardia"&&I.e!=="carga"&&I.e!=="tira")return 0;let ut=w.pr.some(ct=>ct.q!==m&&Math.abs(ct.x-I.x)<3.5&&(I.x-ct.x)*ct.vx>0);if(rt.e==="golpe"&&lt<3&&!rt.toco||rt.e==="embiste"&&lt<6||rt.e==="rayo"&&rt.t>20||rt.e==="arriba"||rt.e==="defin"&&rt.t>36||ut){let ct=rt.e+(rt.ata||"")+(ut?"v":"");if(C.vio!==ct&&(C.vio=ct,C.cubre=k<H.cubre,C.desde=w.t+Math.round(H.piensa*.35)),C.cubre&&w.t>=C.desde)return s.GUARDIA}else C.vio="";if(C.hasta<=w.t){let ct=_(C),At=rt.e==="caido"||rt.e==="roto"||rt.aturd>0;C.hasta=w.t+H.piensa+Math.floor(_(C)*26),rt.e==="roto"?C.plan="embiste":lt>5?C.plan=ct<H.agresion*.62?"embiste":ct<.58?"tira":ct<.7&&I.ki>=100?"rayo":I.ki<260?"carga":"acerca":lt>2.4?C.plan=ct<H.agresion*.5?"embiste":ct<.55?"acerca":ct<.55+H.especial*.2&&I.ki>=100?_(C)<.5?"arriba":"rayo":ct<.8?"tira":ct<.9?"vuela":"atras":C.plan=ct<H.agresion?"pega":ct<H.agresion+.1?"fuerte":ct<H.agresion+.16&&I.ki>=100&&_(C)<H.especial?"abajo":ct<.93?"guardia":"atras",At&&lt>4&&I.ki<200&&_(C)<.5&&(C.plan="carga"),I.ki>=300&&_(C)<H.especial*.35&&lt<7&&(C.plan="defin"),C.plan==="carga"&&(C.hasta=w.t+40+Math.floor(_(C)*50)),C.nuevo=1}let tt=ct=>C.nuevo?(C.nuevo=0,ct):0;switch(C.plan){case"embiste":return tt(s.DASH);case"tira":return it(s.KI),q;case"carga":return lt<3.2?(C.hasta=0,0):s.KI;case"rayo":return tt(s.PODER);case"arriba":return tt(s.PODER|s.ARR);case"abajo":return tt(s.PODER|s.ABA);case"defin":return tt(s.DEFIN);case"acerca":return S|(P>.8?s.ARR:P<-.8?s.ABA:0);case"vuela":return s.ARR|(k<.5?S:0);case"atras":return C.nuevo?(C.nuevo=0,N|s.DASH):N;case"guardia":return s.GUARDIA;case"fuerte":return tt(s.FUERTE|(P>1?s.ARR:0))||(lt>1.6?S:0);case"pega":return it(s.GOLPE),q|(lt>1.4?S:0)|(P>1?s.ARR:P<-1?s.ABA:0)}return 0}return{B:s,ANCHO:t,TECHO:e,VIDA:i,KI:n,GANA:r,TIEMPO:a,LUCHADORES:c,ORDEN:h,PODERES:f,CINE:u,RAFAGA:v,NIVELES:_e,nueva:b,paso:de,robot:re,piensa:Se}})});function Xf(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Yf(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function vr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function rd(){let s=vr("canvas");return s.style.display="block",s}function Gc(...s){let t="THREE."+s.shift();Is?Is("log",t,...s):console.log(t,...s)}function ad(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Bt(...s){s=ad(s);let t="THREE."+s.shift();if(Is)Is("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Vt(...s){s=ad(s);let t="THREE."+s.shift();if(Is)Is("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Jn(...s){let t=s.join(" ");t in Yh||(Yh[t]=!0,Bt(...s))}function od(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function Gs(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ti[s&255]+ti[s>>8&255]+ti[s>>16&255]+ti[s>>24&255]+"-"+ti[t&255]+ti[t>>8&255]+"-"+ti[t>>16&15|64]+ti[t>>24&255]+"-"+ti[e&63|128]+ti[e>>8&255]+"-"+ti[e>>16&255]+ti[e>>24&255]+ti[i&255]+ti[i>>8&255]+ti[i>>16&255]+ti[i>>24&255]).toLowerCase()}function oe(s,t,e){return Math.max(t,Math.min(e,s))}function Zf(s,t){return(s%t+t)%t}function kl(s,t,e){return(1-e)*s+e*t}function sr(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:case Uint8ClampedArray:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function di(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function $f(){let s={enabled:!0,workingColorSpace:pr,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ve&&(n.r=hn(n.r),n.g=hn(n.g),n.b=hn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ve&&(n.r=Rs(n.r),n.g=Rs(n.g),n.b=Rs(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===pn?mr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(n,r){return Jn("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(n,r)},toWorkingColorSpace:function(n,r){return Jn("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(n,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[pr]:{primaries:t,whitePoint:i,transfer:mr,toXYZ:$h,fromXYZ:Jh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ue},outputColorSpaceConfig:{drawingBufferColorSpace:Ue}},[Ue]:{primaries:t,whitePoint:i,transfer:ve,toXYZ:$h,fromXYZ:Jh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ue}}}),s}function hn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Rs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}function Gl(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Wa.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Bt("Texture: Unable to serialize Texture."),{})}function Xl(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}function tc(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){Yn.fromArray(s,r);let o=n.x*Math.abs(Yn.x)+n.y*Math.abs(Yn.y)+n.z*Math.abs(Yn.z),l=t.dot(Yn),c=e.dot(Yn),h=i.dot(Yn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}function up(s,t,e,i,n,r,a,o){let l;if(t.side===je?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===Zi,o),l===null)return null;Ma.copy(o),Ma.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Ma);return c<e.near||c>e.far?null:{distance:c,point:Ma.clone(),object:s}}function Sa(s,t,e,i,n,r,a,o,l,c){s.getVertexPosition(o,xa),s.getVertexPosition(l,ya),s.getVertexPosition(c,_a);let h=up(s,t,e,i,xa,ya,_a,ou);if(h){let f=new F;Pn.getBarycoord(ou,xa,ya,_a,f),n&&(h.uv=Pn.getInterpolatedAttribute(n,o,l,c,f,new St)),r&&(h.uv1=Pn.getInterpolatedAttribute(r,o,l,c,f,new St)),a&&(h.normal=Pn.getInterpolatedAttribute(a,o,l,c,f,new F),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new F,materialIndex:0};Pn.getNormal(xa,ya,_a,u.normal),h.face=u,h.barycoord=f}return h}function Aa(s,t,e,i,n,r,a){let o=s.geometry.attributes.position;if(Ya.fromBufferAttribute(o,n),Za.fromBufferAttribute(o,r),e.distanceSqToSegment(Ya,Za,lc,pu)>i)return;lc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(lc);if(!(c<t.near||c>t.far))return{distance:c,point:pu.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}function xu(s,t,e,i,n,r,a){let o=xc.distanceSqToPoint(s);if(o<e){let l=new F;xc.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}function Wc(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,f){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+f)+(l-o)/f;u*=h,p*=h,n(a,o,u,p)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+i*o}}}function bu(s,t,e,i,n){let r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function mp(s,t){let e=1-s;return e*e*t}function gp(s,t){return 2*(1-s)*s*t}function vp(s,t){return s*s*t}function ur(s,t,e,i){return mp(s,t)+gp(s,e)+vp(s,i)}function xp(s,t){let e=1-s;return e*e*e*t}function yp(s,t){let e=1-s;return 3*e*e*s*t}function _p(s,t){return 3*(1-s)*s*s*t}function bp(s,t){return s*s*s*t}function dr(s,t,e,i,n){return xp(s,t)+yp(s,e)+_p(s,i)+bp(s,n)}function ss(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(Mu(n))n.isRenderTargetTexture?(Bt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Mu(n[0])){let r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function ni(s){let t={};for(let e=0;e<s.length;e++){let i=ss(s[e]);for(let n in i)t[n]=i[n]}return t}function Mu(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Sp(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function qc(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:he.workingColorSpace}function Ts(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function dc(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function ud(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function wp(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function Ap(s,t,e,i,n){let r=(s-t)/(n-t);for(let a=0;a<8;a++){let o=ud(r,t,e,i,n)-s;if(Math.abs(o)<1e-10)break;let l=wp(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}function Su(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}function Zc(s,t,e,i){let n=Fp(i);switch(e){case Bc:return s*t;case kc:return s*t/n.components*n.byteLength;case Co:return s*t/n.components*n.byteLength;case kn:return s*t*2/n.components*n.byteLength;case Po:return s*t*2/n.components*n.byteLength;case zc:return s*t*3/n.components*n.byteLength;case hi:return s*t*4/n.components*n.byteLength;case Io:return s*t*4/n.components*n.byteLength;case Br:case zr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case kr:case Hr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Do:case Uo:return Math.max(s,16)*Math.max(t,8)/4;case Lo:case No:return Math.max(s,8)*Math.max(t,8)/2;case Fo:case Oo:case zo:case ko:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Bo:case Vr:case Ho:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Vo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Go:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Wo:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case qo:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Xo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Yo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Zo:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case $o:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Jo:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Ko:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case jo:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Qo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case tl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case el:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case il:case nl:case sl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case rl:case al:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Gr:case ol:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Fp(s){switch(s){case xi:case Nc:return{byteLength:1,components:1};case Hs:case Uc:case ci:return{byteLength:2,components:1};case Ao:case Ro:return{byteLength:2,components:4};case Ni:case wo:case Ei:return{byteLength:4,components:1};case Fc:case Oc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}var wu,bc,Au,Dr,Ru,zs,Zi,je,we,$i,On,Ji,Mc,Sc,Nr,is,Cu,Pu,Iu,Lu,Du,Ur,Nu,Uu,Ec,ks,Fu,Ou,Bu,zu,ku,Hu,Vu,Gu,Wu,Na,Ua,Fa,Cs,Oa,Ba,za,ka,Tc,qu,Xu,Di,wc,Ac,Rc,Cc,Pc,Ic,Lc,fc,Yu,Dc,Bn,ns,So,Eo,Fr,Ps,ki,Ha,$e,Zu,Or,Pe,To,Ki,xi,Nc,Uc,Hs,wo,Ni,Ei,ci,Ao,Ro,Vs,Fc,Oc,Bc,zc,hi,Hi,zn,kc,Co,kn,Po,Io,Br,zr,kr,Hr,Lo,Do,No,Uo,Fo,Oo,Bo,zo,ko,Vr,Ho,Vo,Go,Wo,qo,Xo,Yo,Zo,$o,Jo,Ko,jo,Qo,tl,el,il,nl,sl,rl,al,Gr,ol,fr,Va,La,pc,mc,gc,vc,$u,Hc,Ju,pn,Ue,pr,mr,ve,Da,Ku,ju,Qu,td,ll,ed,id,cl,nd,sd,Wr,Vc,Li,gr,Yh,Is,ld,Vi,ti,zl,Ga,$c,St,Je,Jc,F,Hl,Zh,Kc,Wt,Vl,$h,Jh,he,ms,Wa,Jf,Ls,Kf,Wl,oi,jc,pe,qa,Le,xr,Xa,Mo,Xt,gs,Ri,jf,Qf,Tn,la,mi,Kh,jh,Gi,yr,tp,Qh,vs,rn,ca,rr,ep,ip,tu,eu,iu,nu,np,xs,ql,li,Ze,sp,Ds,cd,wn,ha,dt,ei,Wi,Ci,an,Yl,on,ys,_s,su,Zl,$l,Jl,Kl,jl,Ql,Pn,un,ln,Pi,ua,bs,Ms,Ss,An,Rn,Xn,ar,da,fa,Yn,Ve,pa,rp,ze,_r,br,Zt,ap,or,ec,qi,op,bi,ic,Es,gi,lr,Xe,xe,nc,lp,cp,Ii,hp,dn,cn,sc,ma,ga,Kn,Xi,ru,Zn,va,au,xa,ya,_a,rc,ba,ou,Ma,$t,cr,lu,cu,dp,hu,Ea,ac,uu,oc,Ns,jn,Qn,du,fp,Us,In,$n,pp,Ta,Mr,Fs,Ya,Za,fu,hr,wa,lc,pu,$a,mu,gu,Sr,Ja,vu,xc,Ra,Ca,Er,Tr,Mi,Ln,Ka,wr,fi,Os,Ge,Yi,ja,Si,Ar,Qa,yu,_u,cc,hc,uc,Bs,to,eo,io,no,so,Rr,ro,Mp,ts,ke,Cr,ii,Dn,Pr,hd,Ep,Tp,Yt,ao,oo,lo,Nn,co,ho,uo,fo,vi,Un,po,mo,go,Ir,Fn,vo,xo,dd,yo,Pa,Ia,zi,Lr,Cn,Eu,Tu,Ye,fn,es,ws,As,_o,bo,Xc,Rp,Yc,Cp,Pp,Ip,Lp,Dp,Np,Up,yc,Ce,a1,Qc,_c,th=ai(()=>{wu=0,bc=1,Au=2,Dr=1,Ru=2,zs=3,Zi=0,je=1,we=2,$i=0,On=1,Ji=2,Mc=3,Sc=4,Nr=5,is=100,Cu=101,Pu=102,Iu=103,Lu=104,Du=200,Ur=201,Nu=202,Uu=203,Ec=204,ks=205,Fu=206,Ou=207,Bu=208,zu=209,ku=210,Hu=211,Vu=212,Gu=213,Wu=214,Na=0,Ua=1,Fa=2,Cs=3,Oa=4,Ba=5,za=6,ka=7,Tc=0,qu=1,Xu=2,Di=0,wc=1,Ac=2,Rc=3,Cc=4,Pc=5,Ic=6,Lc=7,fc="attached",Yu="detached",Dc=300,Bn=301,ns=302,So=303,Eo=304,Fr=306,Ps=1e3,ki=1001,Ha=1002,$e=1003,Zu=1004,Or=1005,Pe=1006,To=1007,Ki=1008,xi=1009,Nc=1010,Uc=1011,Hs=1012,wo=1013,Ni=1014,Ei=1015,ci=1016,Ao=1017,Ro=1018,Vs=1020,Fc=35902,Oc=35899,Bc=1021,zc=1022,hi=1023,Hi=1026,zn=1027,kc=1028,Co=1029,kn=1030,Po=1031,Io=1033,Br=33776,zr=33777,kr=33778,Hr=33779,Lo=35840,Do=35841,No=35842,Uo=35843,Fo=36196,Oo=37492,Bo=37496,zo=37488,ko=37489,Vr=37490,Ho=37491,Vo=37808,Go=37809,Wo=37810,qo=37811,Xo=37812,Yo=37813,Zo=37814,$o=37815,Jo=37816,Ko=37817,jo=37818,Qo=37819,tl=37820,el=37821,il=36492,nl=36494,sl=36495,rl=36283,al=36284,Gr=36285,ol=36286,fr=2300,Va=2301,La=2302,pc=2303,mc=2400,gc=2401,vc=2402,$u=3200,Hc=0,Ju=1,pn="",Ue="srgb",pr="srgb-linear",mr="linear",ve="srgb",Da=7680,Ku=519,ju=512,Qu=513,td=514,ll=515,ed=516,id=517,cl=518,nd=519,sd=35044,Wr=35048,Vc="300 es",Li=2e3,gr=2001;Yh={},Is=null;ld={[Na]:Ua,[Fa]:za,[Oa]:ka,[Cs]:Ba,[Ua]:Na,[za]:Fa,[ka]:Oa,[Ba]:Cs},Vi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}},ti=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zl=Math.PI/180,Ga=180/Math.PI;$c=class $c{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(oe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};$c.prototype.isVector2=!0;St=$c,Je=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],f=i[n+3],u=r[a+0],p=r[a+1],v=r[a+2],x=r[a+3];if(f!==x||l!==u||c!==p||h!==v){let g=l*u+c*p+h*v+f*x;g<0&&(u=-u,p=-p,v=-v,x=-x,g=-g);let d=1-o;if(g<.9995){let _=Math.acos(g),E=Math.sin(_);d=Math.sin(d*_)/E,o=Math.sin(o*_)/E,l=l*d+u*o,c=c*d+p*o,h=h*d+v*o,f=f*d+x*o}else{l=l*d+u*o,c=c*d+p*o,h=h*d+v*o,f=f*d+x*o;let _=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=_,c*=_,h*=_,f*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,n,r,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],f=r[a],u=r[a+1],p=r[a+2],v=r[a+3];return t[e]=o*v+h*f+l*p-c*u,t[e+1]=l*v+h*u+c*f-o*p,t[e+2]=c*v+h*p+o*u-l*f,t[e+3]=h*v-o*f-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),f=o(r/2),u=l(i/2),p=l(n/2),v=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*p*v,this._y=c*p*f-u*h*v,this._z=c*h*v+u*p*f,this._w=c*h*f-u*p*v;break;case"YXZ":this._x=u*h*f+c*p*v,this._y=c*p*f-u*h*v,this._z=c*h*v-u*p*f,this._w=c*h*f+u*p*v;break;case"ZXY":this._x=u*h*f-c*p*v,this._y=c*p*f+u*h*v,this._z=c*h*v+u*p*f,this._w=c*h*f-u*p*v;break;case"ZYX":this._x=u*h*f-c*p*v,this._y=c*p*f+u*h*v,this._z=c*h*v-u*p*f,this._w=c*h*f+u*p*v;break;case"YZX":this._x=u*h*f+c*p*v,this._y=c*p*f+u*h*v,this._z=c*h*v-u*p*f,this._w=c*h*f-u*p*v;break;case"XZY":this._x=u*h*f-c*p*v,this._y=c*p*f-u*h*v,this._z=c*h*v+u*p*f,this._w=c*h*f+u*p*v;break;default:Bt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=i+o+f;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-n)*p}else if(i>o&&i>f){let p=2*Math.sqrt(1+i-o-f);this._w=(h-l)/p,this._x=.25*p,this._y=(n+a)/p,this._z=(r+c)/p}else if(o>f){let p=2*Math.sqrt(1+o-i-f);this._w=(r-c)/p,this._x=(n+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+f-i-o);this._w=(a-n)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Jc=class Jc{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Zh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Zh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-r*n),f=2*(r*i-a*e);return this.x=e+l*c+a*f-o*h,this.y=i+l*h+o*c-r*f,this.z=n+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Hl.copy(this).projectOnVector(t),this.sub(Hl)}reflect(t){return this.sub(Hl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(oe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Jc.prototype.isVector3=!0;F=Jc,Hl=new F,Zh=new Je,Kc=class Kc{constructor(t,e,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c)}set(t,e,i,n,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],f=i[7],u=i[2],p=i[5],v=i[8],x=n[0],g=n[3],d=n[6],_=n[1],E=n[4],b=n[7],M=n[2],T=n[5],L=n[8];return r[0]=a*x+o*_+l*M,r[3]=a*g+o*E+l*T,r[6]=a*d+o*b+l*L,r[1]=c*x+h*_+f*M,r[4]=c*g+h*E+f*T,r[7]=c*d+h*b+f*L,r[2]=u*x+p*_+v*M,r[5]=u*g+p*E+v*T,r[8]=u*d+p*b+v*L,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*r,p=c*r-a*l,v=e*f+i*u+n*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/v;return t[0]=f*x,t[1]=(n*c-h*i)*x,t[2]=(o*i-n*a)*x,t[3]=u*x,t[4]=(h*e-n*l)*x,t[5]=(n*r-o*e)*x,t[6]=p*x,t[7]=(i*l-c*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Vl.makeScale(t,e)),this}rotate(t){return Jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Vl.makeRotation(-t)),this}translate(t,e){return Jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Vl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Kc.prototype.isMatrix3=!0;Wt=Kc,Vl=new Wt,$h=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Jh=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);he=$f();Wa=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ms===void 0&&(ms=vr("canvas")),ms.width=t.width,ms.height=t.height;let n=ms.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=ms}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=vr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=hn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(hn(e[i]/255)*255):e[i]=hn(e[i]);return{data:e,width:t.width,height:t.height}}else return Bt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Jf=0,Ls=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=Gs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(Gl(n[a].image)):r.push(Gl(n[a]))}else r=Gl(n);i.url=r}return e||(t.images[this.uuid]=i),i}};Kf=0,Wl=new F,oi=class s extends Vi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=ki,n=ki,r=Pe,a=Ki,o=hi,l=xi,c=s.DEFAULT_ANISOTROPY,h=pn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=Gs(),this.name="",this.source=new Ls(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Wl).x}get height(){return this.source.getSize(Wl).y}get depth(){return this.source.getSize(Wl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Bt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Bt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Dc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ps:t.x=t.x-Math.floor(t.x);break;case ki:t.x=t.x<0?0:1;break;case Ha:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ps:t.y=t.y-Math.floor(t.y);break;case ki:t.y=t.y<0?0:1;break;case Ha:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};oi.DEFAULT_IMAGE=null;oi.DEFAULT_MAPPING=Dc;oi.DEFAULT_ANISOTROPY=1;jc=class jc{constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],p=l[5],v=l[9],x=l[2],g=l[6],d=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-x)<.01&&Math.abs(v-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+x)<.1&&Math.abs(v+g)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let E=(c+1)/2,b=(p+1)/2,M=(d+1)/2,T=(h+u)/4,L=(f+x)/4,y=(v+g)/4;return E>b&&E>M?E<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(E),n=T/i,r=L/i):b>M?b<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(b),i=T/n,r=y/n):M<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(M),i=L/r,n=y/r),this.set(i,n,r,e),this}let _=Math.sqrt((g-v)*(g-v)+(f-x)*(f-x)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(g-v)/_,this.y=(f-x)/_,this.z=(u-h)/_,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(oe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};jc.prototype.isVector4=!0;pe=jc,qa=class extends Vi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Pe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new pe(0,0,t,e),this.scissorTest=!1,this.viewport=new pe(0,0,t,e),this.textures=[];let n={width:t,height:e,depth:i.depth},r=new oi(n),a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Pe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Ls(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Le=class extends qa{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},xr=class extends oi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=$e,this.minFilter=$e,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Xa=class extends oi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=$e,this.minFilter=$e,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},Mo=class Mo{constructor(t,e,i,n,r,a,o,l,c,h,f,u,p,v,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,c,h,f,u,p,v,x,g)}set(t,e,i,n,r,a,o,l,c,h,f,u,p,v,x,g){let d=this.elements;return d[0]=t,d[4]=e,d[8]=i,d[12]=n,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=f,d[14]=u,d[3]=p,d[7]=v,d[11]=x,d[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Mo().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/gs.setFromMatrixColumn(t,0).length(),r=1/gs.setFromMatrixColumn(t,1).length(),a=1/gs.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,p=a*f,v=o*h,x=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=p+v*c,e[5]=u-x*c,e[9]=-o*l,e[2]=x-u*c,e[6]=v+p*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,p=l*f,v=c*h,x=c*f;e[0]=u+x*o,e[4]=v*o-p,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=p*o-v,e[6]=x+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,p=l*f,v=c*h,x=c*f;e[0]=u-x*o,e[4]=-a*f,e[8]=v+p*o,e[1]=p+v*o,e[5]=a*h,e[9]=x-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,p=a*f,v=o*h,x=o*f;e[0]=l*h,e[4]=v*c-p,e[8]=u*c+x,e[1]=l*f,e[5]=x*c+u,e[9]=p*c-v,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,p=a*c,v=o*l,x=o*c;e[0]=l*h,e[4]=x-u*f,e[8]=v*f+p,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*f+v,e[10]=u-x*f}else if(t.order==="XZY"){let u=a*l,p=a*c,v=o*l,x=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+x,e[5]=a*h,e[9]=p*f-v,e[2]=v*f-p,e[6]=o*h,e[10]=x*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(jf,t,Qf)}lookAt(t,e,i){let n=this.elements;return mi.subVectors(t,e),mi.lengthSq()===0&&(mi.z=1),mi.normalize(),Tn.crossVectors(i,mi),Tn.lengthSq()===0&&(Math.abs(i.z)===1?mi.x+=1e-4:mi.z+=1e-4,mi.normalize(),Tn.crossVectors(i,mi)),Tn.normalize(),la.crossVectors(mi,Tn),n[0]=Tn.x,n[4]=la.x,n[8]=mi.x,n[1]=Tn.y,n[5]=la.y,n[9]=mi.y,n[2]=Tn.z,n[6]=la.z,n[10]=mi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],f=i[5],u=i[9],p=i[13],v=i[2],x=i[6],g=i[10],d=i[14],_=i[3],E=i[7],b=i[11],M=i[15],T=n[0],L=n[4],y=n[8],A=n[12],D=n[1],U=n[5],B=n[9],G=n[13],O=n[2],z=n[6],$=n[10],K=n[14],at=n[3],J=n[7],nt=n[11],ot=n[15];return r[0]=a*T+o*D+l*O+c*at,r[4]=a*L+o*U+l*z+c*J,r[8]=a*y+o*B+l*$+c*nt,r[12]=a*A+o*G+l*K+c*ot,r[1]=h*T+f*D+u*O+p*at,r[5]=h*L+f*U+u*z+p*J,r[9]=h*y+f*B+u*$+p*nt,r[13]=h*A+f*G+u*K+p*ot,r[2]=v*T+x*D+g*O+d*at,r[6]=v*L+x*U+g*z+d*J,r[10]=v*y+x*B+g*$+d*nt,r[14]=v*A+x*G+g*K+d*ot,r[3]=_*T+E*D+b*O+M*at,r[7]=_*L+E*U+b*z+M*J,r[11]=_*y+E*B+b*$+M*nt,r[15]=_*A+E*G+b*K+M*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],p=t[14],v=t[3],x=t[7],g=t[11],d=t[15],_=l*p-c*u,E=o*p-c*f,b=o*u-l*f,M=a*p-c*h,T=a*u-l*h,L=a*f-o*h;return e*(x*_-g*E+d*b)-i*(v*_-g*M+d*T)+n*(v*E-x*M+d*L)-r*(v*b-x*T+g*L)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],p=t[11],v=t[12],x=t[13],g=t[14],d=t[15],_=e*o-i*a,E=e*l-n*a,b=e*c-r*a,M=i*l-n*o,T=i*c-r*o,L=n*c-r*l,y=h*x-f*v,A=h*g-u*v,D=h*d-p*v,U=f*g-u*x,B=f*d-p*x,G=u*d-p*g,O=_*G-E*B+b*U+M*D-T*A+L*y;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/O;return t[0]=(o*G-l*B+c*U)*z,t[1]=(n*B-i*G-r*U)*z,t[2]=(x*L-g*T+d*M)*z,t[3]=(u*T-f*L-p*M)*z,t[4]=(l*D-a*G-c*A)*z,t[5]=(e*G-n*D+r*A)*z,t[6]=(g*b-v*L-d*E)*z,t[7]=(h*L-u*b+p*E)*z,t[8]=(a*B-o*D+c*y)*z,t[9]=(i*D-e*B-r*y)*z,t[10]=(v*T-x*b+d*_)*z,t[11]=(f*b-h*T-p*_)*z,t[12]=(o*A-a*U-l*y)*z,t[13]=(e*U-i*A+n*y)*z,t[14]=(x*E-v*M-g*_)*z,t[15]=(h*M-f*E+u*_)*z,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,u=r*c,p=r*h,v=r*f,x=a*h,g=a*f,d=o*f,_=l*c,E=l*h,b=l*f,M=i.x,T=i.y,L=i.z;return n[0]=(1-(x+d))*M,n[1]=(p+b)*M,n[2]=(v-E)*M,n[3]=0,n[4]=(p-b)*T,n[5]=(1-(u+d))*T,n[6]=(g+_)*T,n[7]=0,n[8]=(v+E)*L,n[9]=(g-_)*L,n[10]=(1-(u+x))*L,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let a=gs.set(n[0],n[1],n[2]).length(),o=gs.set(n[4],n[5],n[6]).length(),l=gs.set(n[8],n[9],n[10]).length();r<0&&(a=-a),Ri.copy(this);let c=1/a,h=1/o,f=1/l;return Ri.elements[0]*=c,Ri.elements[1]*=c,Ri.elements[2]*=c,Ri.elements[4]*=h,Ri.elements[5]*=h,Ri.elements[6]*=h,Ri.elements[8]*=f,Ri.elements[9]*=f,Ri.elements[10]*=f,e.setFromRotationMatrix(Ri),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,r,a,o=Li,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(i-n),u=(e+t)/(e-t),p=(i+n)/(i-n),v,x;if(l)v=r/(a-r),x=a*r/(a-r);else if(o===Li)v=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===gr)v=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=v,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=Li,l=!1){let c=this.elements,h=2/(e-t),f=2/(i-n),u=-(e+t)/(e-t),p=-(i+n)/(i-n),v,x;if(l)v=1/(a-r),x=a/(a-r);else if(o===Li)v=-2/(a-r),x=-(a+r)/(a-r);else if(o===gr)v=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=v,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Mo.prototype.isMatrix4=!0;Xt=Mo,gs=new F,Ri=new Xt,jf=new F(0,0,0),Qf=new F(1,1,1),Tn=new F,la=new F,mi=new F,Kh=new Xt,jh=new Je,Gi=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],f=n[2],u=n[6],p=n[10];switch(e){case"XYZ":this._y=Math.asin(oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-oe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Bt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Kh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Kh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return jh.setFromEuler(this),this.setFromQuaternion(jh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Gi.DEFAULT_ORDER="XYZ";yr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},tp=0,Qh=new F,vs=new Je,rn=new Xt,ca=new F,rr=new F,ep=new F,ip=new Je,tu=new F(1,0,0),eu=new F(0,1,0),iu=new F(0,0,1),nu={type:"added"},np={type:"removed"},xs={type:"childadded",child:null},ql={type:"childremoved",child:null},li=class s extends Vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:tp++}),this.uuid=Gs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new F,e=new Gi,i=new Je,n=new F(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Xt},normalMatrix:{value:new Wt}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new yr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vs.setFromAxisAngle(t,e),this.quaternion.multiply(vs),this}rotateOnWorldAxis(t,e){return vs.setFromAxisAngle(t,e),this.quaternion.premultiply(vs),this}rotateX(t){return this.rotateOnAxis(tu,t)}rotateY(t){return this.rotateOnAxis(eu,t)}rotateZ(t){return this.rotateOnAxis(iu,t)}translateOnAxis(t,e){return Qh.copy(t).applyQuaternion(this.quaternion),this.position.add(Qh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(tu,t)}translateY(t){return this.translateOnAxis(eu,t)}translateZ(t){return this.translateOnAxis(iu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(rn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ca.copy(t):ca.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),rr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?rn.lookAt(rr,ca,this.up):rn.lookAt(ca,rr,this.up),this.quaternion.setFromRotationMatrix(rn),n&&(rn.extractRotation(n.matrixWorld),vs.setFromRotationMatrix(rn),this.quaternion.premultiply(vs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Vt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(nu),xs.child=t,this.dispatchEvent(xs),xs.child=null):Vt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(np),ql.child=t,this.dispatchEvent(ql),ql.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),rn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),rn.multiply(t.parent.matrixWorld)),t.applyMatrix4(rn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(nu),xs.child=t,this.dispatchEvent(xs),xs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rr,t,ep),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rr,ip,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),p=a(t.animations),v=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),v.length>0&&(i.nodes=v)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};li.DEFAULT_UP=new F(0,1,0);li.DEFAULT_MATRIX_AUTO_UPDATE=!0;li.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;Ze=class extends li{constructor(){super(),this.isGroup=!0,this.type="Group"}},sp={type:"move"},Ds=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ze,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ze,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ze,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,i),d=this._getHandJoint(c,x);g!==null&&(d.matrix.fromArray(g.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=g.radius),d.visible=g!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),p=.02,v=.005;c.inputState.pinching&&u>p+v?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-v&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(sp)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Ze;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},cd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},wn={h:0,s:0,l:0},ha={h:0,s:0,l:0};dt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ue){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,he.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=he.workingColorSpace){return this.r=t,this.g=e,this.b=i,he.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=he.workingColorSpace){if(t=Zf(t,1),e=oe(e,0,1),i=oe(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=Xl(a,r,t+1/3),this.g=Xl(a,r,t),this.b=Xl(a,r,t-1/3)}return he.colorSpaceToWorking(this,n),this}setStyle(t,e=Ue){function i(r){r!==void 0&&parseFloat(r)<1&&Bt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Bt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Bt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ue){let i=cd[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Bt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=hn(t.r),this.g=hn(t.g),this.b=hn(t.b),this}copyLinearToSRGB(t){return this.r=Rs(t.r),this.g=Rs(t.g),this.b=Rs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ue){return he.workingToColorSpace(ei.copy(this),t),Math.round(oe(ei.r*255,0,255))*65536+Math.round(oe(ei.g*255,0,255))*256+Math.round(oe(ei.b*255,0,255))}getHexString(t=Ue){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=he.workingColorSpace){he.workingToColorSpace(ei.copy(this),e);let i=ei.r,n=ei.g,r=ei.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case i:l=(n-r)/f+(n<r?6:0);break;case n:l=(r-i)/f+2;break;case r:l=(i-n)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=he.workingColorSpace){return he.workingToColorSpace(ei.copy(this),e),t.r=ei.r,t.g=ei.g,t.b=ei.b,t}getStyle(t=Ue){he.workingToColorSpace(ei.copy(this),t);let e=ei.r,i=ei.g,n=ei.b;return t!==Ue?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(wn),this.setHSL(wn.h+t,wn.s+e,wn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(wn),t.getHSL(ha);let i=kl(wn.h,ha.h,e),n=kl(wn.s,ha.s,e),r=kl(wn.l,ha.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ei=new dt;dt.NAMES=cd;Wi=class extends li{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Gi,this.environmentIntensity=1,this.environmentRotation=new Gi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ci=new F,an=new F,Yl=new F,on=new F,ys=new F,_s=new F,su=new F,Zl=new F,$l=new F,Jl=new F,Kl=new pe,jl=new pe,Ql=new pe,Pn=class s{constructor(t=new F,e=new F,i=new F){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Ci.subVectors(t,e),n.cross(Ci);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Ci.subVectors(n,e),an.subVectors(i,e),Yl.subVectors(t,e);let a=Ci.dot(Ci),o=Ci.dot(an),l=Ci.dot(Yl),c=an.dot(an),h=an.dot(Yl),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,p=(c*l-o*h)*u,v=(a*h-o*l)*u;return r.set(1-p-v,v,p)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,on)===null?!1:on.x>=0&&on.y>=0&&on.x+on.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,on)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,on.x),l.addScaledVector(a,on.y),l.addScaledVector(o,on.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return Kl.setScalar(0),jl.setScalar(0),Ql.setScalar(0),Kl.fromBufferAttribute(t,e),jl.fromBufferAttribute(t,i),Ql.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(Kl,r.x),a.addScaledVector(jl,r.y),a.addScaledVector(Ql,r.z),a}static isFrontFacing(t,e,i,n){return Ci.subVectors(i,e),an.subVectors(t,e),Ci.cross(an).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ci.subVectors(this.c,this.b),an.subVectors(this.a,this.b),Ci.cross(an).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,a,o;ys.subVectors(n,i),_s.subVectors(r,i),Zl.subVectors(t,i);let l=ys.dot(Zl),c=_s.dot(Zl);if(l<=0&&c<=0)return e.copy(i);$l.subVectors(t,n);let h=ys.dot($l),f=_s.dot($l);if(h>=0&&f<=h)return e.copy(n);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(i).addScaledVector(ys,a);Jl.subVectors(t,r);let p=ys.dot(Jl),v=_s.dot(Jl);if(v>=0&&p<=v)return e.copy(r);let x=p*c-l*v;if(x<=0&&c>=0&&v<=0)return o=c/(c-v),e.copy(i).addScaledVector(_s,o);let g=h*v-p*f;if(g<=0&&f-h>=0&&p-v>=0)return su.subVectors(r,n),o=(f-h)/(f-h+(p-v)),e.copy(n).addScaledVector(su,o);let d=1/(g+x+u);return a=x*d,o=u*d,e.copy(i).addScaledVector(ys,a).addScaledVector(_s,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},un=class{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Pi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Pi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Pi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Pi):Pi.fromBufferAttribute(r,a),Pi.applyMatrix4(t.matrixWorld),this.expandByPoint(Pi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ua.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ua.copy(i.boundingBox)),ua.applyMatrix4(t.matrixWorld),this.union(ua)}let n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Pi),Pi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ar),da.subVectors(this.max,ar),bs.subVectors(t.a,ar),Ms.subVectors(t.b,ar),Ss.subVectors(t.c,ar),An.subVectors(Ms,bs),Rn.subVectors(Ss,Ms),Xn.subVectors(bs,Ss);let e=[0,-An.z,An.y,0,-Rn.z,Rn.y,0,-Xn.z,Xn.y,An.z,0,-An.x,Rn.z,0,-Rn.x,Xn.z,0,-Xn.x,-An.y,An.x,0,-Rn.y,Rn.x,0,-Xn.y,Xn.x,0];return!tc(e,bs,Ms,Ss,da)||(e=[1,0,0,0,1,0,0,0,1],!tc(e,bs,Ms,Ss,da))?!1:(fa.crossVectors(An,Rn),e=[fa.x,fa.y,fa.z],tc(e,bs,Ms,Ss,da))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Pi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Pi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ln),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ln=[new F,new F,new F,new F,new F,new F,new F,new F],Pi=new F,ua=new un,bs=new F,Ms=new F,Ss=new F,An=new F,Rn=new F,Xn=new F,ar=new F,da=new F,fa=new F,Yn=new F;Ve=new F,pa=new St,rp=0,ze=class extends Vi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:rp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=sd,this.updateRanges=[],this.gpuType=Ei,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)pa.fromBufferAttribute(this,e),pa.applyMatrix3(t),this.setXY(e,pa.x,pa.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix3(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=sr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=di(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=sr(e,this.array)),e}setX(t,e){return this.normalized&&(e=di(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=sr(e,this.array)),e}setY(t,e){return this.normalized&&(e=di(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=sr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=di(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=sr(e,this.array)),e}setW(t,e){return this.normalized&&(e=di(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=di(e,this.array),i=di(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=di(e,this.array),i=di(i,this.array),n=di(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=di(e,this.array),i=di(i,this.array),n=di(n,this.array),r=di(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}},_r=class extends ze{constructor(t,e,i){super(new Uint16Array(t),e,i)}},br=class extends ze{constructor(t,e,i){super(new Uint32Array(t),e,i)}},Zt=class extends ze{constructor(t,e,i){super(new Float32Array(t),e,i)}},ap=new un,or=new F,ec=new F,qi=class{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):ap.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;or.subVectors(t,this.center);let e=or.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(or,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ec.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(or.copy(t.center).add(ec)),this.expandByPoint(or.copy(t.center).sub(ec))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},op=0,bi=new Xt,ic=new li,Es=new F,gi=new un,lr=new un,Xe=new F,xe=class s extends Vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:op++}),this.uuid=Gs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Xf(t)?br:_r)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Wt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return bi.makeRotationFromQuaternion(t),this.applyMatrix4(bi),this}rotateX(t){return bi.makeRotationX(t),this.applyMatrix4(bi),this}rotateY(t){return bi.makeRotationY(t),this.applyMatrix4(bi),this}rotateZ(t){return bi.makeRotationZ(t),this.applyMatrix4(bi),this}translate(t,e,i){return bi.makeTranslation(t,e,i),this.applyMatrix4(bi),this}scale(t,e,i){return bi.makeScale(t,e,i),this.applyMatrix4(bi),this}lookAt(t){return ic.lookAt(t),ic.updateMatrix(),this.applyMatrix4(ic.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Es).negate(),this.translate(Es.x,Es.y,Es.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Zt(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Bt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new un);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Vt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];gi.setFromBufferAttribute(r),this.morphTargetsRelative?(Xe.addVectors(this.boundingBox.min,gi.min),this.boundingBox.expandByPoint(Xe),Xe.addVectors(this.boundingBox.max,gi.max),this.boundingBox.expandByPoint(Xe)):(this.boundingBox.expandByPoint(gi.min),this.boundingBox.expandByPoint(gi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Vt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Vt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){let i=this.boundingSphere.center;if(gi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];lr.setFromBufferAttribute(o),this.morphTargetsRelative?(Xe.addVectors(gi.min,lr.min),gi.expandByPoint(Xe),Xe.addVectors(gi.max,lr.max),gi.expandByPoint(Xe)):(gi.expandByPoint(lr.min),gi.expandByPoint(lr.max))}gi.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)Xe.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Xe));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Xe.fromBufferAttribute(o,c),l&&(Es.fromBufferAttribute(t,c),Xe.add(Es)),n=Math.max(n,i.distanceToSquared(Xe))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Vt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Vt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new ze(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let y=0;y<i.count;y++)o[y]=new F,l[y]=new F;let c=new F,h=new F,f=new F,u=new St,p=new St,v=new St,x=new F,g=new F;function d(y,A,D){c.fromBufferAttribute(i,y),h.fromBufferAttribute(i,A),f.fromBufferAttribute(i,D),u.fromBufferAttribute(r,y),p.fromBufferAttribute(r,A),v.fromBufferAttribute(r,D),h.sub(c),f.sub(c),p.sub(u),v.sub(u);let U=1/(p.x*v.y-v.x*p.y);isFinite(U)&&(x.copy(h).multiplyScalar(v.y).addScaledVector(f,-p.y).multiplyScalar(U),g.copy(f).multiplyScalar(p.x).addScaledVector(h,-v.x).multiplyScalar(U),o[y].add(x),o[A].add(x),o[D].add(x),l[y].add(g),l[A].add(g),l[D].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let y=0,A=_.length;y<A;++y){let D=_[y],U=D.start,B=D.count;for(let G=U,O=U+B;G<O;G+=3)d(t.getX(G+0),t.getX(G+1),t.getX(G+2))}let E=new F,b=new F,M=new F,T=new F;function L(y){M.fromBufferAttribute(n,y),T.copy(M);let A=o[y];E.copy(A),E.sub(M.multiplyScalar(M.dot(A))).normalize(),b.crossVectors(T,A);let U=b.dot(l[y])<0?-1:1;a.setXYZW(y,E.x,E.y,E.z,U)}for(let y=0,A=_.length;y<A;++y){let D=_[y],U=D.start,B=D.count;for(let G=U,O=U+B;G<O;G+=3)L(t.getX(G+0)),L(t.getX(G+1)),L(t.getX(G+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ze(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);let n=new F,r=new F,a=new F,o=new F,l=new F,c=new F,h=new F,f=new F;if(t)for(let u=0,p=t.count;u<p;u+=3){let v=t.getX(u+0),x=t.getX(u+1),g=t.getX(u+2);n.fromBufferAttribute(e,v),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),f.subVectors(n,r),h.cross(f),o.fromBufferAttribute(i,v),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(v,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)n.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(n,r),h.cross(f),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Xe.fromBufferAttribute(t,e),Xe.normalize(),t.setXYZ(e,Xe.x,Xe.y,Xe.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h),p=0,v=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*h;for(let d=0;d<h;d++)u[v++]=c[p++]}return new ze(u,h,f)}if(this.index===null)return Bt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=t(l,i);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let u=c[h],p=t(u,i);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let p=c[f];h.push(p.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,p=f.length;u<p;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},nc=new F,lp=new F,cp=new Wt,Ii=class{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=nc.subVectors(i,e).cross(lp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(nc),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||cp.getNormalMatrix(t),n=this.coplanarPoint(nc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},hp=0,dn=class extends Vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=Gs(),this.name="",this.type="Material",this.blending=On,this.side=Zi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ec,this.blendDst=ks,this.blendEquation=is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new dt(0,0,0),this.blendAlpha=0,this.depthFunc=Cs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ku,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Da,this.stencilZFail=Da,this.stencilZPass=Da,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Bt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Bt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new dt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ii().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new St().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new St().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},cn=new F,sc=new F,ma=new F,ga=new F,Kn=class{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,cn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=cn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(cn.copy(this.origin).addScaledVector(this.direction,e),cn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){sc.copy(t).add(e).multiplyScalar(.5),ma.copy(e).sub(t).normalize(),ga.copy(this.origin).sub(sc);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ma),o=ga.dot(this.direction),l=-ga.dot(ma),c=ga.lengthSq(),h=Math.abs(1-a*a),f,u,p,v;if(h>0)if(f=a*l-o,u=a*o-l,v=r*h,f>=0)if(u>=-v)if(u<=v){let x=1/h;f*=x,u*=x,p=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u<=-v?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c):u<=v?(f=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),n&&n.copy(sc).addScaledVector(ma,u),p}intersectSphere(t,e){if(t.radius<0)return null;cn.subVectors(t.center,this.origin);let i=cn.dot(this.direction),n=cn.dot(cn)-i*i,r=t.radius*t.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,n=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,n=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,cn)!==null}intersectTriangle(t,e,i,n,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,p=t.z-a.z,v=e.x-a.x,x=e.y-a.y,g=e.z-a.z,d=i.x-a.x,_=i.y-a.y,E=i.z-a.z,b=Math.abs(l),M=Math.abs(c),T=Math.abs(h),L,y,A,D,U,B,G,O,z,$,K,at;if(b>=M&&b>=T?(A=l,B=f,z=v,at=d,l>=0?(L=c,y=h,D=u,U=p,G=x,O=g,$=_,K=E):(L=h,y=c,D=p,U=u,G=g,O=x,$=E,K=_)):M>=T?(A=c,B=u,z=x,at=_,c>=0?(L=h,y=l,D=p,U=f,G=g,O=v,$=E,K=d):(L=l,y=h,D=f,U=p,G=v,O=g,$=d,K=E)):(A=h,B=p,z=g,at=E,h>=0?(L=l,y=c,D=f,U=u,G=v,O=x,$=d,K=_):(L=c,y=l,D=u,U=f,G=x,O=v,$=_,K=d)),A===0)return null;let J=L/A,nt=y/A,ot=1/A,Ft=D-J*B,It=U-nt*B,ye=G-J*z,se=O-nt*z,ue=$-J*at,Q=K-nt*at,st=ue*se-Q*ye,Tt=Ft*Q-It*ue,qt=ye*It-se*Ft;if(n){if(st<0||Tt<0||qt<0)return null}else if((st<0||Tt<0||qt<0)&&(st>0||Tt>0||qt>0))return null;let pt=st+Tt+qt;if(pt===0)return null;let jt=ot*(st*B+Tt*z+qt*at);return(pt>0?jt<0:jt>0)?null:this.at(jt/pt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xi=class extends dn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Gi,this.combine=Tc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},ru=new Xt,Zn=new Kn,va=new qi,au=new F,xa=new F,ya=new F,_a=new F,rc=new F,ba=new F,ou=new F,Ma=new F,$t=class extends li{constructor(t=new xe,e=new Xi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let o=this.morphTargetInfluences;if(r&&o){ba.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],f=r[l];h!==0&&(rc.fromBufferAttribute(f,t),a?ba.addScaledVector(rc,h):ba.addScaledVector(rc.sub(e),h))}e.add(ba)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),va.copy(i.boundingSphere),va.applyMatrix4(r),Zn.copy(t.ray).recast(t.near),!(va.containsPoint(Zn.origin)===!1&&(Zn.intersectSphere(va,au)===null||Zn.origin.distanceToSquared(au)>(t.far-t.near)**2))&&(ru.copy(r).invert(),Zn.copy(t.ray).applyMatrix4(ru),!(i.boundingBox!==null&&Zn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Zn)))}_computeIntersections(t,e,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,x=u.length;v<x;v++){let g=u[v],d=a[g.materialIndex],_=Math.max(g.start,p.start),E=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let b=_,M=E;b<M;b+=3){let T=o.getX(b),L=o.getX(b+1),y=o.getX(b+2);n=Sa(this,d,t,i,c,h,f,T,L,y),n&&(n.faceIndex=Math.floor(b/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let v=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=v,d=x;g<d;g+=3){let _=o.getX(g),E=o.getX(g+1),b=o.getX(g+2);n=Sa(this,a,t,i,c,h,f,_,E,b),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let v=0,x=u.length;v<x;v++){let g=u[v],d=a[g.materialIndex],_=Math.max(g.start,p.start),E=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let b=_,M=E;b<M;b+=3){let T=b,L=b+1,y=b+2;n=Sa(this,d,t,i,c,h,f,T,L,y),n&&(n.faceIndex=Math.floor(b/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let v=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let g=v,d=x;g<d;g+=3){let _=g,E=g+1,b=g+2;n=Sa(this,a,t,i,c,h,f,_,E,b),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}}};cr=new pe,lu=new pe,cu=new pe,dp=new pe,hu=new Xt,Ea=new F,ac=new qi,uu=new Xt,oc=new Kn,Ns=class extends $t{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=fc,this.bindMatrix=new Xt,this.bindMatrixInverse=new Xt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new un),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Ea),this.boundingBox.expandByPoint(Ea)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new qi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Ea),this.boundingSphere.expandByPoint(Ea)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ac.copy(this.boundingSphere),ac.applyMatrix4(n),t.ray.intersectsSphere(ac)!==!1&&(uu.copy(n).invert(),oc.copy(t.ray).applyMatrix4(uu),!(this.boundingBox!==null&&oc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,oc)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new pe,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===fc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Yu?this.bindMatrixInverse.copy(this.bindMatrix).invert():Bt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;lu.fromBufferAttribute(n.attributes.skinIndex,t),cu.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(cr.copy(e),e.set(0,0,0,0)):(cr.set(...e,1),e.set(0,0,0)),cr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=cu.getComponent(r);if(a!==0){let o=lu.getComponent(r);hu.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),e.addScaledVector(dp.copy(cr).applyMatrix4(hu),a)}}return e.isVector4&&(e.w=cr.w),e.applyMatrix4(this.bindMatrixInverse)}},jn=class extends li{constructor(){super(),this.isBone=!0,this.type="Bone"}},Qn=class extends oi{constructor(t=null,e=1,i=1,n,r,a,o,l,c=$e,h=$e,f,u){super(null,a,o,l,c,h,n,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},du=new Xt,fp=new Xt,Us=class s{constructor(t=[],e=[]){this.uuid=Gs(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Bt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Xt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new Xt;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:fp;du.multiplyMatrices(o,e[r]),du.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new Qn(e,t,t,hi,Ei);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let r=t.bones[i],a=e[r];a===void 0&&(Bt("Skeleton: No bone found with UUID:",r),a=new jn),this.bones.push(a),this.boneInverses.push(new Xt().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,r=e.length;n<r;n++){let a=e[n];t.bones.push(a.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},In=class extends ze{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},$n=new qi,pp=new St(.5,.5),Ta=new F,Mr=class{constructor(t=new Ii,e=new Ii,i=new Ii,n=new Ii,r=new Ii,a=new Ii){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Li,i=!1){let n=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],p=r[7],v=r[8],x=r[9],g=r[10],d=r[11],_=r[12],E=r[13],b=r[14],M=r[15];if(n[0].setComponents(c-a,p-h,d-v,M-_).normalize(),n[1].setComponents(c+a,p+h,d+v,M+_).normalize(),n[2].setComponents(c+o,p+f,d+x,M+E).normalize(),n[3].setComponents(c-o,p-f,d-x,M-E).normalize(),i)n[4].setComponents(l,u,g,b).normalize(),n[5].setComponents(c-l,p-u,d-g,M-b).normalize();else if(n[4].setComponents(c-l,p-u,d-g,M-b).normalize(),e===Li)n[5].setComponents(c+l,p+u,d+g,M+b).normalize();else if(e===gr)n[5].setComponents(l,u,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$n.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$n.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($n)}intersectsSprite(t){$n.center.set(0,0,0);let e=pp.distanceTo(t.center);return $n.radius=.7071067811865476+e,$n.applyMatrix4(t.matrixWorld),this.intersectsSphere($n)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Ta.x=n.normal.x>0?t.max.x:t.min.x,Ta.y=n.normal.y>0?t.max.y:t.min.y,Ta.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Ta)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Fs=class extends dn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new dt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ya=new F,Za=new F,fu=new Xt,hr=new Kn,wa=new qi,lc=new F,pu=new F,$a=class extends li{constructor(t=new xe,e=new Fs){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,r=e.count;n<r;n++)Ya.fromBufferAttribute(e,n-1),Za.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=Ya.distanceTo(Za);t.setAttribute("lineDistance",new Zt(i,1))}else Bt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),wa.copy(i.boundingSphere),wa.applyMatrix4(n),wa.radius+=r,t.ray.intersectsSphere(wa)===!1)return;fu.copy(n).invert(),hr.copy(t.ray).applyMatrix4(fu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,u=i.attributes.position;if(h!==null){let p=Math.max(0,a.start),v=Math.min(h.count,a.start+a.count);for(let x=p,g=v-1;x<g;x+=c){let d=h.getX(x),_=h.getX(x+1),E=Aa(this,t,hr,l,d,_,x);E&&e.push(E)}if(this.isLineLoop){let x=h.getX(v-1),g=h.getX(p),d=Aa(this,t,hr,l,x,g,v-1);d&&e.push(d)}}else{let p=Math.max(0,a.start),v=Math.min(u.count,a.start+a.count);for(let x=p,g=v-1;x<g;x+=c){let d=Aa(this,t,hr,l,x,x+1,x);d&&e.push(d)}if(this.isLineLoop){let x=Aa(this,t,hr,l,v-1,p,v-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};mu=new F,gu=new F,Sr=class extends $a{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,r=e.count;n<r;n+=2)mu.fromBufferAttribute(e,n),gu.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+mu.distanceTo(gu);t.setAttribute("lineDistance",new Zt(i,1))}else Bt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Ja=class extends dn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new dt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},vu=new Xt,xc=new Kn,Ra=new qi,Ca=new F,Er=class extends li{constructor(t=new xe,e=new Ja){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ra.copy(i.boundingSphere),Ra.applyMatrix4(n),Ra.radius+=r,t.ray.intersectsSphere(Ra)===!1)return;vu.copy(n).invert(),xc.copy(t.ray).applyMatrix4(vu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,f=i.attributes.position;if(c!==null){let u=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let v=u,x=p;v<x;v++){let g=c.getX(v);Ca.fromBufferAttribute(f,g),xu(Ca,g,l,n,t,e,this)}}else{let u=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let v=u,x=p;v<x;v++)Ca.fromBufferAttribute(f,v),xu(Ca,v,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};Tr=class extends oi{constructor(t=[],e=Bn,i,n,r,a,o,l,c,h){super(t,e,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Mi=class extends oi{constructor(t,e,i,n,r,a,o,l,c){super(t,e,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ln=class extends oi{constructor(t,e,i=Ni,n,r,a,o=$e,l=$e,c,h=Hi,f=1){if(h!==Hi&&h!==zn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ls(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ka=class extends Ln{constructor(t,e=Ni,i=Bn,n,r,a=$e,o=$e,l,c=Hi){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,i,n,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},wr=class extends oi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},fi=class s extends xe{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],u=0,p=0;v("z","y","x",-1,-1,i,e,t,a,r,0),v("z","y","x",1,-1,i,e,-t,a,r,1),v("x","z","y",1,1,t,i,e,n,a,2),v("x","z","y",1,-1,t,i,-e,n,a,3),v("x","y","z",1,-1,t,e,i,n,r,4),v("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Zt(c,3)),this.setAttribute("normal",new Zt(h,3)),this.setAttribute("uv",new Zt(f,2));function v(x,g,d,_,E,b,M,T,L,y,A){let D=b/L,U=M/y,B=b/2,G=M/2,O=T/2,z=L+1,$=y+1,K=0,at=0,J=new F;for(let nt=0;nt<$;nt++){let ot=nt*U-G;for(let Ft=0;Ft<z;Ft++){let It=Ft*D-B;J[x]=It*_,J[g]=ot*E,J[d]=O,c.push(J.x,J.y,J.z),J[x]=0,J[g]=0,J[d]=T>0?1:-1,h.push(J.x,J.y,J.z),f.push(Ft/L),f.push(1-nt/y),K+=1}}for(let nt=0;nt<y;nt++)for(let ot=0;ot<L;ot++){let Ft=u+ot+z*nt,It=u+ot+z*(nt+1),ye=u+(ot+1)+z*(nt+1),se=u+(ot+1)+z*nt;l.push(Ft,It,se),l.push(It,ye,se),at+=6}o.addGroup(p,at,A),p+=at,u+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Os=class s extends xe{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new F,h=new St;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let p=i+f/e*n;c.x=t*Math.cos(p),c.y=t*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Zt(a,3)),this.setAttribute("normal",new Zt(o,3)),this.setAttribute("uv",new Zt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Ge=class s extends xe{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),r=Math.floor(r);let h=[],f=[],u=[],p=[],v=0,x=[],g=i/2,d=0;_(),a===!1&&(t>0&&E(!0),e>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new Zt(f,3)),this.setAttribute("normal",new Zt(u,3)),this.setAttribute("uv",new Zt(p,2));function _(){let b=new F,M=new F,T=0,L=(e-t)/i;for(let y=0;y<=r;y++){let A=[],D=y/r,U=D*(e-t)+t;for(let B=0;B<=n;B++){let G=B/n,O=G*l+o,z=Math.sin(O),$=Math.cos(O);M.x=U*z,M.y=-D*i+g,M.z=U*$,f.push(M.x,M.y,M.z),b.set(z,L,$).normalize(),u.push(b.x,b.y,b.z),p.push(G,1-D),A.push(v++)}x.push(A)}for(let y=0;y<n;y++)for(let A=0;A<r;A++){let D=x[A][y],U=x[A+1][y],B=x[A+1][y+1],G=x[A][y+1];(t>0||A!==0)&&(h.push(D,U,G),T+=3),(e>0||A!==r-1)&&(h.push(U,B,G),T+=3)}c.addGroup(d,T,0),d+=T}function E(b){let M=v,T=new St,L=new F,y=0,A=b===!0?t:e,D=b===!0?1:-1;for(let B=1;B<=n;B++)f.push(0,g*D,0),u.push(0,D,0),p.push(.5,.5),v++;let U=v;for(let B=0;B<=n;B++){let O=B/n*l+o,z=Math.cos(O),$=Math.sin(O);L.x=A*$,L.y=g*D,L.z=A*z,f.push(L.x,L.y,L.z),u.push(0,D,0),T.x=z*.5+.5,T.y=$*.5*D+.5,p.push(T.x,T.y),v++}for(let B=0;B<n;B++){let G=M+B,O=U+B;b===!0?h.push(O,O+1,G):h.push(O+1,O,G),y+=3}c.addGroup(d,y,b===!0?1:2),d+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Yi=class s extends Ge{constructor(t=1,e=1,i=32,n=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ja=class s extends xe{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let r=[],a=[];o(n),c(i),h(),this.setAttribute("position",new Zt(r,3)),this.setAttribute("normal",new Zt(r.slice(),3)),this.setAttribute("uv",new Zt(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let E=new F,b=new F,M=new F;for(let T=0;T<e.length;T+=3)p(e[T+0],E),p(e[T+1],b),p(e[T+2],M),l(E,b,M,_)}function l(_,E,b,M){let T=M+1,L=[];for(let y=0;y<=T;y++){L[y]=[];let A=_.clone().lerp(b,y/T),D=E.clone().lerp(b,y/T),U=T-y;for(let B=0;B<=U;B++)B===0&&y===T?L[y][B]=A:L[y][B]=A.clone().lerp(D,B/U)}for(let y=0;y<T;y++)for(let A=0;A<2*(T-y)-1;A++){let D=Math.floor(A/2);A%2===0?(u(L[y][D+1]),u(L[y+1][D]),u(L[y][D])):(u(L[y][D+1]),u(L[y+1][D+1]),u(L[y+1][D]))}}function c(_){let E=new F;for(let b=0;b<r.length;b+=3)E.x=r[b+0],E.y=r[b+1],E.z=r[b+2],E.normalize().multiplyScalar(_),r[b+0]=E.x,r[b+1]=E.y,r[b+2]=E.z}function h(){let _=new F;for(let E=0;E<r.length;E+=3){_.x=r[E+0],_.y=r[E+1],_.z=r[E+2];let b=g(_)/2/Math.PI+.5,M=d(_)/Math.PI+.5;a.push(b,1-M)}v(),f()}function f(){for(let _=0;_<a.length;_+=6){let E=a[_+0],b=a[_+2],M=a[_+4],T=Math.max(E,b,M),L=Math.min(E,b,M);T>.9&&L<.1&&(E<.2&&(a[_+0]+=1),b<.2&&(a[_+2]+=1),M<.2&&(a[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function p(_,E){let b=_*3;E.x=t[b+0],E.y=t[b+1],E.z=t[b+2]}function v(){let _=new F,E=new F,b=new F,M=new F,T=new St,L=new St,y=new St;for(let A=0,D=0;A<r.length;A+=9,D+=6){_.set(r[A+0],r[A+1],r[A+2]),E.set(r[A+3],r[A+4],r[A+5]),b.set(r[A+6],r[A+7],r[A+8]),T.set(a[D+0],a[D+1]),L.set(a[D+2],a[D+3]),y.set(a[D+4],a[D+5]),M.copy(_).add(E).add(b).divideScalar(3);let U=g(M);x(T,D+0,_,U),x(L,D+2,E,U),x(y,D+4,b,U)}}function x(_,E,b,M){M<0&&_.x===1&&(a[E]=_.x-1),b.x===0&&b.z===0&&(a[E]=M/2/Math.PI+.5)}function g(_){return Math.atan2(_.z,-_.x)}function d(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}},Si=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Bt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let h=i[n],u=i[n+1]-h,p=(a-h)/u;return(n+p)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new St:new F);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new F,n=[],r=[],a=[],o=new F,l=new Xt;for(let p=0;p<=t;p++){let v=p/t;n[p]=this.getTangentAt(v,new F)}r[0]=new F,a[0]=new F;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),f=Math.abs(n[0].y),u=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),f<=c&&(c=f,i.set(0,1,0)),u<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(n[p-1],n[p]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(oe(n[p-1].dot(n[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,v))}a[p].crossVectors(n[p],r[p])}if(e===!0){let p=Math.acos(oe(r[0].dot(r[t]),-1,1));p/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let v=1;v<=t;v++)r[v].applyMatrix4(l.makeRotationAxis(n[v],p*v)),a[v].crossVectors(n[v],r[v])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Ar=class extends Si{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new St){let i=e,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*h-p*f+this.aX,c=u*f+p*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Qa=class extends Ar{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};yu=new F,_u=new F,cc=new Wc,hc=new Wc,uc=new Wc,Bs=class extends Si{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new F){let i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(_u.subVectors(n[0],n[1]).add(n[0]),c=_u);let f=n[o%r],u=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(yu.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=yu),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,v=Math.pow(c.distanceToSquared(f),p),x=Math.pow(f.distanceToSquared(u),p),g=Math.pow(u.distanceToSquared(h),p);x<1e-4&&(x=1),v<1e-4&&(v=x),g<1e-4&&(g=x),cc.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,v,x,g),hc.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,v,x,g),uc.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,v,x,g)}else this.curveType==="catmullrom"&&(cc.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),hc.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),uc.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return i.set(cc.calc(l),hc.calc(l),uc.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new F().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};to=class extends Si{constructor(t=new St,e=new St,i=new St,n=new St){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new St){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(dr(t,n.x,r.x,a.x,o.x),dr(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},eo=class extends Si{constructor(t=new F,e=new F,i=new F,n=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new F){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(dr(t,n.x,r.x,a.x,o.x),dr(t,n.y,r.y,a.y,o.y),dr(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},io=class extends Si{constructor(t=new St,e=new St){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new St){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new St){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},no=class extends Si{constructor(t=new F,e=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new F){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new F){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},so=class extends Si{constructor(t=new St,e=new St,i=new St){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new St){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(ur(t,n.x,r.x,a.x),ur(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Rr=class extends Si{constructor(t=new F,e=new F,i=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new F){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(ur(t,n.x,r.x,a.x),ur(t,n.y,r.y,a.y),ur(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ro=class extends Si{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new St){let i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],f=n[a>n.length-3?n.length-1:a+2];return i.set(bu(o,l.x,c.x,h.x,f.x),bu(o,l.y,c.y,h.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new St().fromArray(n))}return this}},Mp=Object.freeze({__proto__:null,ArcCurve:Qa,CatmullRomCurve3:Bs,CubicBezierCurve:to,CubicBezierCurve3:eo,EllipseCurve:Ar,LineCurve:io,LineCurve3:no,QuadraticBezierCurve:so,QuadraticBezierCurve3:Rr,SplineCurve:ro}),ts=class s extends ja{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},ke=class s extends xe{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,f=t/o,u=e/l,p=[],v=[],x=[],g=[];for(let d=0;d<h;d++){let _=d*u-a;for(let E=0;E<c;E++){let b=E*f-r;v.push(b,-_,0),x.push(0,0,1),g.push(E/o),g.push(1-d/l)}}for(let d=0;d<l;d++)for(let _=0;_<o;_++){let E=_+c*d,b=_+c*(d+1),M=_+1+c*(d+1),T=_+1+c*d;p.push(E,b,T),p.push(b,M,T)}this.setIndex(p),this.setAttribute("position",new Zt(v,3)),this.setAttribute("normal",new Zt(x,3)),this.setAttribute("uv",new Zt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},Cr=class s extends xe{constructor(t=.5,e=1,i=32,n=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:r,thetaLength:a},i=Math.max(3,i),n=Math.max(1,n);let o=[],l=[],c=[],h=[],f=t,u=(e-t)/n,p=new F,v=new St;for(let x=0;x<=n;x++){for(let g=0;g<=i;g++){let d=r+g/i*a;p.x=f*Math.cos(d),p.y=f*Math.sin(d),l.push(p.x,p.y,p.z),c.push(0,0,1),v.x=(p.x/e+1)/2,v.y=(p.y/e+1)/2,h.push(v.x,v.y)}f+=u}for(let x=0;x<n;x++){let g=x*(i+1);for(let d=0;d<i;d++){let _=d+g,E=_,b=_+i+1,M=_+i+2,T=_+1;o.push(E,b,T),o.push(b,M,T)}}this.setIndex(o),this.setAttribute("position",new Zt(l,3)),this.setAttribute("normal",new Zt(c,3)),this.setAttribute("uv",new Zt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},ii=class s extends xe{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],f=new F,u=new F,p=[],v=[],x=[],g=[];for(let d=0;d<=i;d++){let _=[],E=d/i,b=a+E*o,M=t*Math.cos(b),T=Math.sqrt(t*t-M*M),L=0;d===0&&a===0?L=.5/e:d===i&&l===Math.PI&&(L=-.5/e);for(let y=0;y<=e;y++){let A=y/e,D=n+A*r;f.x=-T*Math.cos(D),f.y=M,f.z=T*Math.sin(D),v.push(f.x,f.y,f.z),u.copy(f).normalize(),x.push(u.x,u.y,u.z),g.push(A+L,1-E),_.push(c++)}h.push(_)}for(let d=0;d<i;d++)for(let _=0;_<e;_++){let E=h[d][_+1],b=h[d][_],M=h[d+1][_],T=h[d+1][_+1];(d!==0||a>0)&&p.push(E,b,T),(d!==i-1||l<Math.PI)&&p.push(b,M,T)}this.setIndex(p),this.setAttribute("position",new Zt(v,3)),this.setAttribute("normal",new Zt(x,3)),this.setAttribute("uv",new Zt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Dn=class s extends xe{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let l=[],c=[],h=[],f=[],u=new F,p=new F,v=new F;for(let x=0;x<=i;x++){let g=a+x/i*o;for(let d=0;d<=n;d++){let _=d/n*r;p.x=(t+e*Math.cos(g))*Math.cos(_),p.y=(t+e*Math.cos(g))*Math.sin(_),p.z=e*Math.sin(g),c.push(p.x,p.y,p.z),u.x=t*Math.cos(_),u.y=t*Math.sin(_),v.subVectors(p,u).normalize(),h.push(v.x,v.y,v.z),f.push(d/n),f.push(x/i)}}for(let x=1;x<=i;x++)for(let g=1;g<=n;g++){let d=(n+1)*x+g-1,_=(n+1)*(x-1)+g-1,E=(n+1)*(x-1)+g,b=(n+1)*x+g;l.push(d,_,b),l.push(_,E,b)}this.setIndex(l),this.setAttribute("position",new Zt(c,3)),this.setAttribute("normal",new Zt(h,3)),this.setAttribute("uv",new Zt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Pr=class s extends xe{constructor(t=new Rr(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),e=64,i=1,n=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new F,l=new F,c=new St,h=new F,f=[],u=[],p=[],v=[];x(),this.setIndex(v),this.setAttribute("position",new Zt(f,3)),this.setAttribute("normal",new Zt(u,3)),this.setAttribute("uv",new Zt(p,2));function x(){for(let E=0;E<e;E++)g(E);g(r===!1?e:0),_(),d()}function g(E){h=t.getPointAt(E/e,h);let b=a.normals[E],M=a.binormals[E];for(let T=0;T<=n;T++){let L=T/n*Math.PI*2,y=Math.sin(L),A=-Math.cos(L);l.x=A*b.x+y*M.x,l.y=A*b.y+y*M.y,l.z=A*b.z+y*M.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,f.push(o.x,o.y,o.z)}}function d(){for(let E=1;E<=e;E++)for(let b=1;b<=n;b++){let M=(n+1)*(E-1)+(b-1),T=(n+1)*E+(b-1),L=(n+1)*E+b,y=(n+1)*(E-1)+b;v.push(M,T,y),v.push(T,L,y)}}function _(){for(let E=0;E<=e;E++)for(let b=0;b<=n;b++)c.x=E/e,c.y=b/n,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new Mp[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};hd={clone:ss,merge:ni},Ep=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yt=class extends dn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ep,this.fragmentShader=Tp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ss(t.uniforms),this.uniformsGroups=Sp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new dt().setHex(n.value);break;case"v2":this.uniforms[i].value=new St().fromArray(n.value);break;case"v3":this.uniforms[i].value=new F().fromArray(n.value);break;case"v4":this.uniforms[i].value=new pe().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Wt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Xt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ao=class extends Yt{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},oo=class extends dn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=$u,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},lo=class extends dn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};Nn=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=e[++i],t<n)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let a=0;a!==n;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},co=class extends Nn{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:mc,endingEnd:mc}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,a=t+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case gc:r=t,o=2*e-i;break;case vc:r=n.length-2,o=e+n[r]-n[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case gc:a=t,l=2*i-e;break;case vc:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,p=this._weightNext,v=(i-e)/(n-e),x=v*v,g=x*v,d=-u*g+2*u*x-u*v,_=(1+u)*g+(-1.5-2*u)*x+(-.5+u)*v+1,E=(-1-p)*g+(1.5+p)*x+.5*v,b=p*g-p*x;for(let M=0;M!==o;++M)r[M]=d*a[h+M]+_*a[c+M]+E*a[l+M]+b*a[f+M];return r}},ho=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(n-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}},uo=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},fo=class extends Nn{interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let v=(i-e)/(n-e),x=1-v;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*v;return r}let u=o*2,p=t-1;for(let v=0;v!==o;++v){let x=a[c+v],g=a[l+v],d=p*u+v*2,_=f[d],E=f[d+1],b=t*u+v*2,M=h[b],T=h[b+1],L=Ap(i,e,_,M,n);r[v]=ud(L,x,E,T,g)}return r}};vi=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ts(e,this.TimeBufferType),this.values=Ts(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Ts(t.times,Array),values:Ts(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),dc(t.settings)&&(i.settings={inTangents:Ts(t.settings.inTangents,Array),outTangents:Ts(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new uo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ho(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new co(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new fo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case fr:e=this.InterpolantFactoryMethodDiscrete;break;case Va:e=this.InterpolantFactoryMethodLinear;break;case La:e=this.InterpolantFactoryMethodSmooth;break;case pc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Bt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return fr;case this.InterpolantFactoryMethodLinear:return Va;case this.InterpolantFactoryMethodSmooth:return La;case this.InterpolantFactoryMethodBezier:return pc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;dc(this.settings)&&(Su(this.settings.inTangents,t),Su(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Vt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(Vt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Vt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Vt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&Yf(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){Vt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===La,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(n)l=!0;else{let f=o*i,u=f-i,p=f+i;for(let v=0;v!==i;++v){let x=e[f+v];if(x!==e[u+v]||x!==e[p+v]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*i,u=a*i;for(let p=0;p!==i;++p)e[u+p]=e[f+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,dc(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};vi.prototype.ValueTypeName="";vi.prototype.TimeBufferType=Float32Array;vi.prototype.ValueBufferType=Float32Array;vi.prototype.DefaultInterpolation=Va;Un=class extends vi{constructor(t,e,i){super(t,e,i)}};Un.prototype.ValueTypeName="bool";Un.prototype.ValueBufferType=Array;Un.prototype.DefaultInterpolation=fr;Un.prototype.InterpolantFactoryMethodLinear=void 0;Un.prototype.InterpolantFactoryMethodSmooth=void 0;po=class extends vi{constructor(t,e,i,n){super(t,e,i,n)}};po.prototype.ValueTypeName="color";mo=class extends vi{constructor(t,e,i,n){super(t,e,i,n)}};mo.prototype.ValueTypeName="number";go=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),c=t*o;for(let h=c+o;c!==h;c+=4)Je.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ir=class extends vi{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new go(this.times,this.values,this.getValueSize(),t)}};Ir.prototype.ValueTypeName="quaternion";Ir.prototype.InterpolantFactoryMethodSmooth=void 0;Fn=class extends vi{constructor(t,e,i){super(t,e,i)}};Fn.prototype.ValueTypeName="string";Fn.prototype.ValueBufferType=Array;Fn.prototype.DefaultInterpolation=fr;Fn.prototype.InterpolantFactoryMethodLinear=void 0;Fn.prototype.InterpolantFactoryMethodSmooth=void 0;vo=class extends vi{constructor(t,e,i,n){super(t,e,i,n)}};vo.prototype.ValueTypeName="vector";xo=class{constructor(t,e,i){let n=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&n.onStart!==void 0&&n.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let p=c[f],v=c[f+1];if(p.global&&(p.lastIndex=0),p.test(h))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},dd=new xo,yo=class{constructor(t){this.manager=t!==void 0?t:dd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};yo.DEFAULT_MATERIAL_NAME="__DEFAULT";Pa=new F,Ia=new Je,zi=new F,Lr=class extends li{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=Li,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Pa,Ia,zi),zi.x===1&&zi.y===1&&zi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Pa,Ia,zi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(Pa,Ia,zi),zi.x===1&&zi.y===1&&zi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Pa,Ia,zi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Cn=new F,Eu=new St,Tu=new St,Ye=class extends Lr{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ga*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(zl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ga*2*Math.atan(Math.tan(zl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Cn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Cn.x,Cn.y).multiplyScalar(-t/Cn.z),Cn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Cn.x,Cn.y).multiplyScalar(-t/Cn.z)}getViewSize(t,e){return this.getViewBounds(t,Eu,Tu),e.subVectors(Tu,Eu)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(zl*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},fn=class extends Lr{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},es=class extends xe{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},ws=-90,As=1,_o=class extends li{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Ye(ws,As,t,e);n.layers=this.layers,this.add(n);let r=new Ye(ws,As,t,e);r.layers=this.layers,this.add(r);let a=new Ye(ws,As,t,e);a.layers=this.layers,this.add(a);let o=new Ye(ws,As,t,e);o.layers=this.layers,this.add(o);let l=new Ye(ws,As,t,e);l.layers=this.layers,this.add(l);let c=new Ye(ws,As,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Li)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===gr)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,p),t.xr.enabled=v,i.texture.needsPMREMUpdate=!0}},bo=class extends Ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},Xc="\\[\\]\\.:\\/",Rp=new RegExp("["+Xc+"]","g"),Yc="[^"+Xc+"]",Cp="[^"+Xc.replace("\\.","")+"]",Pp=/((?:WC+[\/:])*)/.source.replace("WC",Yc),Ip=/(WCOD+)?/.source.replace("WCOD",Cp),Lp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yc),Dp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yc),Np=new RegExp("^"+Pp+Ip+Lp+Dp+"$"),Up=["material","materials","bones","map"],yc=class{constructor(t,e,i){let n=i||Ce.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ce=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Rp,"")}static parseTrackName(t){let e=Np.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);Up.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Bt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Vt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Vt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Vt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Vt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Vt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Vt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Vt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[n];if(a===void 0){let c=e.nodeName;Vt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Vt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Vt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ce.Composite=yc;Ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ce.prototype.GetterByBindingType=[Ce.prototype._getValue_direct,Ce.prototype._getValue_array,Ce.prototype._getValue_arrayElement,Ce.prototype._getValue_toArray];Ce.prototype.SetterByBindingTypeAndVersioning=[[Ce.prototype._setValue_direct,Ce.prototype._setValue_direct_setNeedsUpdate,Ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ce.prototype._setValue_array,Ce.prototype._setValue_array_setNeedsUpdate,Ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ce.prototype._setValue_arrayElement,Ce.prototype._setValue_arrayElement_setNeedsUpdate,Ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ce.prototype._setValue_fromArray,Ce.prototype._setValue_fromArray_setNeedsUpdate,Ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];a1=new Float32Array(1),Qc=class Qc{constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};Qc.prototype.isMatrix2=!0;_c=Qc;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Bt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186")});function Nd(){let s=null,t=!1,e=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Bp(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,f=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=s.HALF_FLOAT:p=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=s.SHORT;else if(c instanceof Uint32Array)p=s.UNSIGNED_INT;else if(c instanceof Int32Array)p=s.INT;else if(c instanceof Int8Array)p=s.BYTE;else if(c instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,c){let h=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,h);else{f.sort((p,v)=>p.start-v.start);let u=0;for(let p=1;p<f.length;p++){let v=f[u],x=f[p];x.start<=v.start+v.count+1?v.count=Math.max(v.count,x.start+x.count-v.start):(++u,f[u]=x)}f.length=u+1;for(let p=0,v=f.length;p<v;p++){let x=f[p];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:r,update:a}}function _g(s,t,e,i,n,r){let a=new dt(0),o=n===!0?0:1,l,c,h=null,f=0,u=null;function p(_){let E=_.isScene===!0?_.background:null;if(E&&E.isTexture){let b=_.backgroundBlurriness>0;E=t.get(E,b)}return E}function v(_){let E=!1,b=p(_);b===null?g(a,o):b&&b.isColor&&(g(b,1),E=!0);let M=s.xr.getEnvironmentBlendMode();M==="additive"?e.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||E)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(_,E){let b=p(E);b&&(b.isCubeTexture||b.mapping===Fr)?(c===void 0&&(c=new $t(new fi(1,1,1),new Yt({name:"BackgroundCubeMaterial",uniforms:ss(Qi.backgroundCube.uniforms),vertexShader:Qi.backgroundCube.vertexShader,fragmentShader:Qi.backgroundCube.fragmentShader,side:je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,T,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(yg.makeRotationFromEuler(E.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ud),c.material.toneMapped=he.getTransfer(b.colorSpace)!==ve,(h!==b||f!==b.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=b,f=b.version,u=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new $t(new ke(2,2),new Yt({name:"BackgroundMaterial",uniforms:ss(Qi.background.uniforms),vertexShader:Qi.background.vertexShader,fragmentShader:Qi.background.fragmentShader,side:Zi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=he.getTransfer(b.colorSpace)!==ve,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||f!==b.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=b,f=b.version,u=s.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function g(_,E){_.getRGB(hl,qc(s)),e.buffers.color.setClear(hl.r,hl.g,hl.b,E,r)}function d(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,E=1){a.set(_),o=E,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,g(a,o)},render:v,addToRenderList:x,dispose:d}}function bg(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=u(null),r=n,a=!1;function o(U,B,G,O,z){let $=!1,K=f(U,O,G,B);r!==K&&(r=K,c(r.object)),$=p(U,O,G,z),$&&v(U,O,G,z),z!==null&&t.update(z,s.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,b(U,B,G,O),z!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return s.createVertexArray()}function c(U){return s.bindVertexArray(U)}function h(U){return s.deleteVertexArray(U)}function f(U,B,G,O){let z=O.wireframe===!0,$=i[B.id];$===void 0&&($={},i[B.id]=$);let K=U.isInstancedMesh===!0?U.id:0,at=$[K];at===void 0&&(at={},$[K]=at);let J=at[G.id];J===void 0&&(J={},at[G.id]=J);let nt=J[z];return nt===void 0&&(nt=u(l()),J[z]=nt),nt}function u(U){let B=[],G=[],O=[];for(let z=0;z<e;z++)B[z]=0,G[z]=0,O[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:G,attributeDivisors:O,object:U,attributes:{},index:null}}function p(U,B,G,O){let z=r.attributes,$=B.attributes,K=0,at=G.getAttributes();for(let J in at)if(at[J].location>=0){let ot=z[J],Ft=$[J];if(Ft===void 0&&(J==="instanceMatrix"&&U.instanceMatrix&&(Ft=U.instanceMatrix),J==="instanceColor"&&U.instanceColor&&(Ft=U.instanceColor)),ot===void 0||ot.attribute!==Ft||Ft&&ot.data!==Ft.data)return!0;K++}return r.attributesNum!==K||r.index!==O}function v(U,B,G,O){let z={},$=B.attributes,K=0,at=G.getAttributes();for(let J in at)if(at[J].location>=0){let ot=$[J];ot===void 0&&(J==="instanceMatrix"&&U.instanceMatrix&&(ot=U.instanceMatrix),J==="instanceColor"&&U.instanceColor&&(ot=U.instanceColor));let Ft={};Ft.attribute=ot,ot&&ot.data&&(Ft.data=ot.data),z[J]=Ft,K++}r.attributes=z,r.attributesNum=K,r.index=O}function x(){let U=r.newAttributes;for(let B=0,G=U.length;B<G;B++)U[B]=0}function g(U){d(U,0)}function d(U,B){let G=r.newAttributes,O=r.enabledAttributes,z=r.attributeDivisors;G[U]=1,O[U]===0&&(s.enableVertexAttribArray(U),O[U]=1),z[U]!==B&&(s.vertexAttribDivisor(U,B),z[U]=B)}function _(){let U=r.newAttributes,B=r.enabledAttributes;for(let G=0,O=B.length;G<O;G++)B[G]!==U[G]&&(s.disableVertexAttribArray(G),B[G]=0)}function E(U,B,G,O,z,$,K){K===!0?s.vertexAttribIPointer(U,B,G,z,$):s.vertexAttribPointer(U,B,G,O,z,$)}function b(U,B,G,O){x();let z=O.attributes,$=G.getAttributes(),K=B.defaultAttributeValues;for(let at in $){let J=$[at];if(J.location>=0){let nt=z[at];if(nt===void 0&&(at==="instanceMatrix"&&U.instanceMatrix&&(nt=U.instanceMatrix),at==="instanceColor"&&U.instanceColor&&(nt=U.instanceColor)),nt!==void 0){let ot=nt.normalized,Ft=nt.itemSize,It=t.get(nt);if(It===void 0)continue;let ye=It.buffer,se=It.type,ue=It.bytesPerElement,Q=se===s.INT||se===s.UNSIGNED_INT||nt.gpuType===wo;if(nt.isInterleavedBufferAttribute){let st=nt.data,Tt=st.stride,qt=nt.offset;if(st.isInstancedInterleavedBuffer){for(let pt=0;pt<J.locationSize;pt++)d(J.location+pt,st.meshPerAttribute);U.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let pt=0;pt<J.locationSize;pt++)g(J.location+pt);s.bindBuffer(s.ARRAY_BUFFER,ye);for(let pt=0;pt<J.locationSize;pt++)E(J.location+pt,Ft/J.locationSize,se,ot,Tt*ue,(qt+Ft/J.locationSize*pt)*ue,Q)}else{if(nt.isInstancedBufferAttribute){for(let st=0;st<J.locationSize;st++)d(J.location+st,nt.meshPerAttribute);U.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let st=0;st<J.locationSize;st++)g(J.location+st);s.bindBuffer(s.ARRAY_BUFFER,ye);for(let st=0;st<J.locationSize;st++)E(J.location+st,Ft/J.locationSize,se,ot,Ft*ue,Ft/J.locationSize*st*ue,Q)}}else if(K!==void 0){let ot=K[at];if(ot!==void 0)switch(ot.length){case 2:s.vertexAttrib2fv(J.location,ot);break;case 3:s.vertexAttrib3fv(J.location,ot);break;case 4:s.vertexAttrib4fv(J.location,ot);break;default:s.vertexAttrib1fv(J.location,ot)}}}}_()}function M(){A();for(let U in i){let B=i[U];for(let G in B){let O=B[G];for(let z in O){let $=O[z];for(let K in $)h($[K].object),delete $[K];delete O[z]}}delete i[U]}}function T(U){if(i[U.id]===void 0)return;let B=i[U.id];for(let G in B){let O=B[G];for(let z in O){let $=O[z];for(let K in $)h($[K].object),delete $[K];delete O[z]}}delete i[U.id]}function L(U){for(let B in i){let G=i[B];for(let O in G){let z=G[O];if(z[U.id]===void 0)continue;let $=z[U.id];for(let K in $)h($[K].object),delete $[K];delete z[U.id]}}}function y(U){for(let B in i){let G=i[B],O=U.isInstancedMesh===!0?U.id:0,z=G[O];if(z!==void 0){for(let $ in z){let K=z[$];for(let at in K)h(K[at].object),delete K[at];delete z[$]}delete G[O],Object.keys(G).length===0&&delete i[B]}}}function A(){D(),a=!0,r!==n&&(r=n,c(r.object))}function D(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:A,resetDefaultState:D,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfObject:y,releaseStatesOfProgram:L,initAttributes:x,enableAttribute:g,disableUnusedAttributes:_}}function Mg(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let p=0;p<h;p++)u+=c[p];e.update(u,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Sg(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let L=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(L.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(L){return!(L!==hi&&i.convert(L)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(L){let y=L===ci&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(L!==xi&&L!==Ei&&!y&&i.convert(L)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(L){if(L==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";L="mediump"}return L==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Bt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&u===!1&&Bt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),d=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),E=s.getParameter(s.MAX_VARYING_VECTORS),b=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),M=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:v,maxTextureSize:x,maxCubemapSize:g,maxAttributes:d,maxVertexUniforms:_,maxVaryings:E,maxFragmentUniforms:b,maxSamples:M,samples:T}}function Eg(s){let t=this,e=null,i=0,n=!1,r=!1,a=new Ii,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let p=f.length!==0||u||i!==0||n;return n=u,i=f.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,p){let v=f.clippingPlanes,x=f.clipIntersection,g=f.clipShadows,d=s.get(f);if(!n||v===null||v.length===0||r&&!g)r?h(null):c();else{let _=r?0:i,E=_*4,b=d.clippingState||null;l.value=b,b=h(v,u,E,p);for(let M=0;M!==E;++M)b[M]=e[M];d.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(f,u,p,v){let x=f!==null?f.length:0,g=null;if(x!==0){if(g=l.value,v!==!0||g===null){let d=p+x*4,_=u.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<d)&&(g=new Float32Array(d));for(let E=0,b=p;E!==x;++E,b+=4)a.copy(f[E]).applyMatrix4(_,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function Cg(s){let t=[],e=[],i=s,n=s-qs+1+Tg;for(let r=0;r<n;r++){let a=Math.pow(2,i);t.push(a);let o=1/(a-2),l=-o,c=1+o,h=[l,l,c,l,c,c,l,l,c,c,l,c],f=6,u=6,p=3,v=new Float32Array(p*u*f),x=new Float32Array(p*u*f);for(let d=0;d<f;d++){let _=d%3*2/3-1,E=d>2?0:-1,b=[_,E,0,_+2/3,E,0,_+2/3,E+1,0,_,E,0,_+2/3,E+1,0,_,E+1,0];v.set(b,p*u*d);for(let M=0;M<u;M++){let T=h[M*2]*2-1,L=h[M*2+1]*2-1;d===0?rs.set(1,L,T):d===1?rs.set(-T,1,-L):d===2?rs.set(-T,L,1):d===3?rs.set(-1,L,-T):d===4?rs.set(-T,-1,L):rs.set(T,L,-1),rs.toArray(x,(d*u+M)*p)}}let g=new xe;g.setAttribute("position",new ze(v,p)),g.setAttribute("outputDirection",new ze(x,p)),e.push(new $t(g,null)),i>qs&&i--}return{lodMeshes:e,sizeLods:t}}function pd(s,t,e){let i=new Le(s,t,e);return i.texture.mapping=Fr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ws(s,t,e,i,n){s.viewport.set(t,e,i,n),s.scissor.set(t,e,i,n)}function Pg(s,t,e){return new Yt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Ag,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:ml(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:$i,depthTest:!1,depthWrite:!1})}function Ig(s,t,e){return new Yt({name:"SphericalGaussianBlur",defines:{SAMPLES:wg,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:ml(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:$i,depthTest:!1,depthWrite:!1})}function md(){return new Yt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ml(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:$i,depthTest:!1,depthWrite:!1})}function gd(){return new Yt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ml(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:$i,depthTest:!1,depthWrite:!1})}function ml(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}function Lg(s){let t=new WeakMap,e=new WeakMap,i=null;function n(u,p=!1){return u==null?null:p?a(u):r(u)}function r(u){if(u&&u.isTexture){let p=u.mapping;if(p===So||p===Eo)if(t.has(u)){let v=t.get(u).texture;return o(v,u.mapping)}else{let v=u.image;if(v&&v.height>0){let x=new fl(v.height);return x.fromEquirectangularTexture(s,u),t.set(u,x),u.addEventListener("dispose",c),o(x.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let p=u.mapping,v=p===So||p===Eo,x=p===Bn||p===ns;if(v||x){let g=e.get(u),d=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==d)return i===null&&(i=new dl(s)),g=v?i.fromEquirectangular(u,g):i.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let _=u.image;return v&&_&&_.height>0||x&&_&&l(_)?(i===null&&(i=new dl(s)),g=v?i.fromEquirectangular(u):i.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function o(u,p){return p===So?u.mapping=Bn:p===Eo&&(u.mapping=ns),u}function l(u){let p=0,v=6;for(let x=0;x<v;x++)u[x]!==void 0&&p++;return p===v}function c(u){let p=u.target;p.removeEventListener("dispose",c);let v=t.get(p);v!==void 0&&(t.delete(p),v.dispose())}function h(u){let p=u.target;p.removeEventListener("dispose",h);let v=e.get(p);v!==void 0&&(e.delete(p),v.dispose())}function f(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:f}}function Dg(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&Jn("WebGLRenderer: "+i+" extension not supported."),n}}}function Ng(s,t,e,i){let n={},r=new WeakMap;function a(f){let u=f.target;u.index!==null&&t.remove(u.index);for(let v in u.attributes)t.remove(u.attributes[v]);u.removeEventListener("dispose",a),delete n[u.id];let p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(f,u){return n[u.id]===!0||(u.addEventListener("dispose",a),n[u.id]=!0,e.memory.geometries++),u}function l(f){let u=f.attributes;for(let p in u)t.update(u[p],s.ARRAY_BUFFER)}function c(f){let u=[],p=f.index,v=f.attributes.position,x=0;if(v===void 0)return;if(p!==null){let _=p.array;x=p.version;for(let E=0,b=_.length;E<b;E+=3){let M=_[E+0],T=_[E+1],L=_[E+2];u.push(M,T,T,L,L,M)}}else{let _=v.array;x=v.version;for(let E=0,b=_.length/3-1;E<b;E+=3){let M=E+0,T=E+1,L=E+2;u.push(M,T,T,L,L,M)}}let g=new(v.count>=65535?br:_r)(u,1);g.version=x;let d=r.get(f);d&&t.remove(d),r.set(f,g)}function h(f){let u=r.get(f);if(u){let p=f.index;p!==null&&u.version<p.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:h}}function Ug(s,t,e){let i;function n(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){s.drawElements(i,u,r,f*a),e.update(u,i,1)}function c(f,u,p){p!==0&&(s.drawElementsInstanced(i,u,r,f*a,p),e.update(u,i,p))}function h(f,u,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,f,0,p);let x=0;for(let g=0;g<p;g++)x+=u[g];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Fg(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Vt("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Og(s,t,e){let i=new WeakMap,n=new pe;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=i.get(o);if(u===void 0||u.count!==f){let A=function(){L.dispose(),i.delete(o),o.removeEventListener("dispose",A)};u!==void 0&&u.texture.dispose();let p=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],E=0;p===!0&&(E=1),v===!0&&(E=2),x===!0&&(E=3);let b=o.attributes.position.count*E,M=1;b>t.maxTextureSize&&(M=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let T=new Float32Array(b*M*4*f),L=new xr(T,b,M,f);L.type=Ei,L.needsUpdate=!0;let y=E*4;for(let D=0;D<f;D++){let U=g[D],B=d[D],G=_[D],O=b*M*4*D;for(let z=0;z<U.count;z++){let $=z*y;p===!0&&(n.fromBufferAttribute(U,z),T[O+$+0]=n.x,T[O+$+1]=n.y,T[O+$+2]=n.z,T[O+$+3]=0),v===!0&&(n.fromBufferAttribute(B,z),T[O+$+4]=n.x,T[O+$+5]=n.y,T[O+$+6]=n.z,T[O+$+7]=0),x===!0&&(n.fromBufferAttribute(G,z),T[O+$+8]=n.x,T[O+$+9]=n.y,T[O+$+10]=n.z,T[O+$+11]=G.itemSize===4?n.w:1)}}u={count:f,texture:L,size:new St(b,M)},i.set(o,u),o.addEventListener("dispose",A)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let v=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function Bg(s,t,e,i,n){let r=new WeakMap;function a(c){let h=n.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}function kg(s,t,e,i,n,r){let a=new Le(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new xe;c.setAttribute("position",new Zt([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new Zt([0,2,0,0,2,0],2));let h=new ao({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new $t(c,h),u=new fn(-1,1,1,-1,0,1),p=null,v=null,x=!1,g,d=null,_=[],E=!1;this.setSize=function(b,M){a.setSize(b,M),o!==null&&o.setSize(b,M),l!==null&&l.setSize(b,M);for(let T=0;T<_.length;T++){let L=_[T];L.setSize&&L.setSize(b,M)}},this.setEffects=function(b){_=b,E=_.length>0&&_[0].isRenderPass===!0;let M=a.width,T=a.height;_.length>0&&o===null&&(o=new Le(M,T,{type:ci,depthBuffer:!1,stencilBuffer:!1}),l=new Le(M,T,{type:ci,depthBuffer:!1,stencilBuffer:!1}));for(let L=0;L<_.length;L++){let y=_[L];y.setSize&&y.setSize(M,T)}},this.begin=function(b,M){if(x||b.toneMapping===Di&&_.length===0)return!1;if(d=M,M!==null){let T=M.width,L=M.height;(a.width!==T||a.height!==L)&&this.setSize(T,L)}return E===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=Di,!0},this.hasRenderPass=function(){return E},this.end=function(b,M){b.toneMapping=g,x=!0;let T=a,L=o;for(let y=0;y<_.length;y++){let A=_[y];A.enabled!==!1&&(A.render(b,L,T,M),A.needsSwap!==!1&&(T=L,L=L===o?l:o))}if(p!==b.outputColorSpace||v!==b.toneMapping){p=b.outputColorSpace,v=b.toneMapping,h.defines={},he.getTransfer(p)===ve&&(h.defines.SRGB_TRANSFER="");let y=zg[v];y&&(h.defines[y]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=T.texture,b.setRenderTarget(d),b.render(f,u),d=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),h.dispose()}}function Ys(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=vd[n];if(r===void 0&&(r=new Float32Array(n),vd[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function We(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function qe(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function gl(s,t){let e=xd[t];e===void 0&&(e=new Int32Array(t),xd[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Hg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Vg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2fv(this.addr,t),qe(e,t)}}function Gg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(We(e,t))return;s.uniform3fv(this.addr,t),qe(e,t)}}function Wg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4fv(this.addr,t),qe(e,t)}}function qg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(We(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),qe(e,t)}else{if(We(e,i))return;bd.set(i),s.uniformMatrix2fv(this.addr,!1,bd),qe(e,i)}}function Xg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(We(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),qe(e,t)}else{if(We(e,i))return;_d.set(i),s.uniformMatrix3fv(this.addr,!1,_d),qe(e,i)}}function Yg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(We(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),qe(e,t)}else{if(We(e,i))return;yd.set(i),s.uniformMatrix4fv(this.addr,!1,yd),qe(e,i)}}function Zg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function $g(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2iv(this.addr,t),qe(e,t)}}function Jg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;s.uniform3iv(this.addr,t),qe(e,t)}}function Kg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4iv(this.addr,t),qe(e,t)}}function jg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Qg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2uiv(this.addr,t),qe(e,t)}}function tv(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;s.uniform3uiv(this.addr,t),qe(e,t)}}function ev(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4uiv(this.addr,t),qe(e,t)}}function iv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?(oh.compareFunction=e.isReversedDepthBuffer()?cl:ll,r=oh):r=Fd,e.setTexture2D(t||r,n)}function nv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Bd,n)}function sv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTextureCube(t||zd,n)}function rv(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Od,n)}function av(s){switch(s){case 5126:return Hg;case 35664:return Vg;case 35665:return Gg;case 35666:return Wg;case 35674:return qg;case 35675:return Xg;case 35676:return Yg;case 5124:case 35670:return Zg;case 35667:case 35671:return $g;case 35668:case 35672:return Jg;case 35669:case 35673:return Kg;case 5125:return jg;case 36294:return Qg;case 36295:return tv;case 36296:return ev;case 35678:case 36198:case 36298:case 36306:case 35682:return iv;case 35679:case 36299:case 36307:return nv;case 35680:case 36300:case 36308:case 36293:return sv;case 36289:case 36303:case 36311:case 36292:return rv}}function ov(s,t){s.uniform1fv(this.addr,t)}function lv(s,t){let e=Ys(t,this.size,2);s.uniform2fv(this.addr,e)}function cv(s,t){let e=Ys(t,this.size,3);s.uniform3fv(this.addr,e)}function hv(s,t){let e=Ys(t,this.size,4);s.uniform4fv(this.addr,e)}function uv(s,t){let e=Ys(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function dv(s,t){let e=Ys(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function fv(s,t){let e=Ys(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function pv(s,t){s.uniform1iv(this.addr,t)}function mv(s,t){s.uniform2iv(this.addr,t)}function gv(s,t){s.uniform3iv(this.addr,t)}function vv(s,t){s.uniform4iv(this.addr,t)}function xv(s,t){s.uniform1uiv(this.addr,t)}function yv(s,t){s.uniform2uiv(this.addr,t)}function _v(s,t){s.uniform3uiv(this.addr,t)}function bv(s,t){s.uniform4uiv(this.addr,t)}function Mv(s,t,e){let i=this.cache,n=t.length,r=gl(e,n);We(i,r)||(s.uniform1iv(this.addr,r),qe(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=oh:a=Fd;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,r[o])}function Sv(s,t,e){let i=this.cache,n=t.length,r=gl(e,n);We(i,r)||(s.uniform1iv(this.addr,r),qe(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||Bd,r[a])}function Ev(s,t,e){let i=this.cache,n=t.length,r=gl(e,n);We(i,r)||(s.uniform1iv(this.addr,r),qe(i,r));for(let a=0;a!==n;++a)e.setTextureCube(t[a]||zd,r[a])}function Tv(s,t,e){let i=this.cache,n=t.length,r=gl(e,n);We(i,r)||(s.uniform1iv(this.addr,r),qe(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||Od,r[a])}function wv(s){switch(s){case 5126:return ov;case 35664:return lv;case 35665:return cv;case 35666:return hv;case 35674:return uv;case 35675:return dv;case 35676:return fv;case 5124:case 35670:return pv;case 35667:case 35671:return mv;case 35668:case 35672:return gv;case 35669:case 35673:return vv;case 5125:return xv;case 36294:return yv;case 36295:return _v;case 36296:return bv;case 35678:case 36198:case 36298:case 36306:case 35682:return Mv;case 35679:case 36299:case 36307:return Sv;case 35680:case 36300:case 36308:case 36293:return Ev;case 36289:case 36303:case 36311:case 36292:return Tv}}function Md(s,t){s.seq.push(t),s.map[t.id]=t}function Av(s,t,e){let i=s.name,n=i.length;for(rh.lastIndex=0;;){let r=rh.exec(i),a=rh.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){Md(e,c===void 0?new lh(o,s,t):new ch(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new hh(o),Md(e,f)),e=f}}}function Sd(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}function Pv(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}function Iv(s){he._getMatrix(Ed,he.workingColorSpace,s);let t=`mat3( ${Ed.elements.map(e=>e.toFixed(4))} )`;switch(he.getTransfer(s)){case mr:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return Bt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Td(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Pv(s.getShaderSource(t),o)}else return r}function Lv(s,t){let e=Iv(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Nv(s,t){let e=Dv[t];return e===void 0?(Bt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function Uv(){he.getLuminanceCoefficients(ul);let s=ul.x.toFixed(4),t=ul.y.toFixed(4),e=ul.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Fv(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Yr).join(`
`)}function Ov(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Bv(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Yr(s){return s!==""}function wd(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ad(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}function uh(s){return s.replace(zv,Hv)}function Hv(s,t){let e=te[t];if(e===void 0){let i=kv.get(t);if(i!==void 0)e=te[i],Bt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return uh(e)}function Rd(s){return s.replace(Vv,Gv)}function Gv(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Cd(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function qv(s){return Wv[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function Yv(s){return s.envMap===!1?"ENVMAP_TYPE_CUBE":Xv[s.envMapMode]||"ENVMAP_TYPE_CUBE"}function $v(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Zv[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}function Kv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Jv[s.combine]||"ENVMAP_BLENDING_NONE"}function jv(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Qv(s,t,e,i){let n=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=qv(e),c=Yv(e),h=$v(e),f=Kv(e),u=jv(e),p=Fv(e),v=Ov(r),x=n.createProgram(),g,d,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Yr).join(`
`),g.length>0&&(g+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Yr).join(`
`),d.length>0&&(d+=`
`)):(g=[Cd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yr).join(`
`),d=[Cd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Di?"#define TONE_MAPPING":"",e.toneMapping!==Di?te.tonemapping_pars_fragment:"",e.toneMapping!==Di?Nv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",te.colorspace_pars_fragment,Lv("linearToOutputTexel",e.outputColorSpace),Uv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Yr).join(`
`)),a=uh(a),a=wd(a,e),a=Ad(a,e),o=uh(o),o=wd(o,e),o=Ad(o,e),a=Rd(a),o=Rd(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,d=["#define varying in",e.glslVersion===Vc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Vc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let E=_+g+a,b=_+d+o,M=Sd(n,n.VERTEX_SHADER,E),T=Sd(n,n.FRAGMENT_SHADER,b);n.attachShader(x,M),n.attachShader(x,T),e.index0AttributeName!==void 0?n.bindAttribLocation(x,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(x,0,"position"),n.linkProgram(x);function L(U){if(s.debug.checkShaderErrors){let B=n.getProgramInfoLog(x)||"",G=n.getShaderInfoLog(M)||"",O=n.getShaderInfoLog(T)||"",z=B.trim(),$=G.trim(),K=O.trim(),at=!0,J=!0;if(n.getProgramParameter(x,n.LINK_STATUS)===!1)if(at=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,x,M,T);else{let nt=Td(n,M,"vertex"),ot=Td(n,T,"fragment");Vt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(x,n.VALIDATE_STATUS)+`

Material Name: `+U.name+`
Material Type: `+U.type+`

Program Info Log: `+z+`
`+nt+`
`+ot)}else z!==""?Bt("WebGLProgram: Program Info Log:",z):($===""||K==="")&&(J=!1);J&&(U.diagnostics={runnable:at,programLog:z,vertexShader:{log:$,prefix:g},fragmentShader:{log:K,prefix:d}})}n.deleteShader(M),n.deleteShader(T),y=new Xs(n,x),A=Bv(n,x)}let y;this.getUniforms=function(){return y===void 0&&L(this),y};let A;this.getAttributes=function(){return A===void 0&&L(this),A};let D=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=n.getProgramParameter(x,Rv)),D},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Cv++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=M,this.fragmentShader=T,this}function ex(s){return s===kn||s===Vr||s===Gr}function ix(s,t,e,i,n,r){let a=new yr,o=new dh,l=new Set,c=[],h=new Map,f=i.logarithmicDepthBuffer,u=i.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(y){return l.add(y),y===0?"uv":`uv${y}`}function x(y,A,D,U,B,G){let O=U.fog,z=B.geometry,$=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?U.environment:null,K=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,at=t.get(y.envMap||$,K),J=at&&at.mapping===Fr?at.image.height:null,nt=p[y.type];y.precision!==null&&(u=i.getMaxPrecision(y.precision),u!==y.precision&&Bt("WebGLProgram.getParameters:",y.precision,"not supported, using",u,"instead."));let ot=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Ft=ot!==void 0?ot.length:0,It=0;z.morphAttributes.position!==void 0&&(It=1),z.morphAttributes.normal!==void 0&&(It=2),z.morphAttributes.color!==void 0&&(It=3);let ye,se,ue,Q;if(nt){let Ee=Qi[nt];ye=Ee.vertexShader,se=Ee.fragmentShader}else{ye=y.vertexShader,se=y.fragmentShader;let Ee=o.getVertexShaderStage(y),me=o.getFragmentShaderStage(y);o.update(y,Ee,me),ue=Ee.id,Q=me.id}let st=s.getRenderTarget(),Tt=s.state.buffers.depth.getReversed(),qt=B.isInstancedMesh===!0,pt=B.isBatchedMesh===!0,jt=!!y.map,Oe=!!y.matcap,ie=!!at,de=!!y.aoMap,_e=!!y.lightMap,re=!!y.bumpMap&&y.wireframe===!1,Se=!!y.normalMap,w=!!y.displacementMap,m=!!y.emissiveMap,C=!!y.metalnessMap,H=!!y.roughnessMap,I=y.anisotropy>0,rt=y.clearcoat>0,lt=y.dispersion>0,P=y.retroreflectivity>0,S=y.iridescence>0,N=y.sheen>0,k=y.transmission>0,q=I&&!!y.anisotropyMap,it=rt&&!!y.clearcoatMap,ut=rt&&!!y.clearcoatNormalMap,j=rt&&!!y.clearcoatRoughnessMap,tt=S&&!!y.iridescenceMap,ct=S&&!!y.iridescenceThicknessMap,At=N&&!!y.sheenColorMap,gt=N&&!!y.sheenRoughnessMap,mt=!!y.specularMap,Nt=!!y.specularColorMap,Ht=!!y.specularIntensityMap,Jt=k&&!!y.transmissionMap,W=k&&!!y.thicknessMap,vt=!!y.gradientMap,et=!!y.alphaMap,xt=y.alphaTest>0,Mt=!!y.alphaHash,ht=!!y.extensions,Ot=Di;y.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(Ot=s.toneMapping);let Pt={shaderID:nt,shaderType:y.type,shaderName:y.name,vertexShader:ye,fragmentShader:se,defines:y.defines,customVertexShaderID:ue,customFragmentShaderID:Q,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:u,batching:pt,batchingColor:pt&&B._colorsTexture!==null,instancing:qt,instancingColor:qt&&B.instanceColor!==null,instancingMorph:qt&&B.morphTexture!==null,outputColorSpace:st===null?s.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:he.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:jt,matcap:Oe,envMap:ie,envMapMode:ie&&at.mapping,envMapCubeUVHeight:J,aoMap:de,lightMap:_e,bumpMap:re,normalMap:Se,displacementMap:w,emissiveMap:m,normalMapObjectSpace:Se&&y.normalMapType===Ju,normalMapTangentSpace:Se&&y.normalMapType===Hc,packedNormalMap:Se&&y.normalMapType===Hc&&ex(y.normalMap.format),metalnessMap:C,roughnessMap:H,anisotropy:I,anisotropyMap:q,clearcoat:rt,clearcoatMap:it,clearcoatNormalMap:ut,clearcoatRoughnessMap:j,dispersion:lt,retroreflection:P,iridescence:S,iridescenceMap:tt,iridescenceThicknessMap:ct,sheen:N,sheenColorMap:At,sheenRoughnessMap:gt,specularMap:mt,specularColorMap:Nt,specularIntensityMap:Ht,transmission:k,transmissionMap:Jt,thicknessMap:W,gradientMap:vt,opaque:y.transparent===!1&&y.blending===On&&y.alphaToCoverage===!1,alphaMap:et,alphaTest:xt,alphaHash:Mt,combine:y.combine,mapUv:jt&&v(y.map.channel),aoMapUv:de&&v(y.aoMap.channel),lightMapUv:_e&&v(y.lightMap.channel),bumpMapUv:re&&v(y.bumpMap.channel),normalMapUv:Se&&v(y.normalMap.channel),displacementMapUv:w&&v(y.displacementMap.channel),emissiveMapUv:m&&v(y.emissiveMap.channel),metalnessMapUv:C&&v(y.metalnessMap.channel),roughnessMapUv:H&&v(y.roughnessMap.channel),anisotropyMapUv:q&&v(y.anisotropyMap.channel),clearcoatMapUv:it&&v(y.clearcoatMap.channel),clearcoatNormalMapUv:ut&&v(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&v(y.clearcoatRoughnessMap.channel),iridescenceMapUv:tt&&v(y.iridescenceMap.channel),iridescenceThicknessMapUv:ct&&v(y.iridescenceThicknessMap.channel),sheenColorMapUv:At&&v(y.sheenColorMap.channel),sheenRoughnessMapUv:gt&&v(y.sheenRoughnessMap.channel),specularMapUv:mt&&v(y.specularMap.channel),specularColorMapUv:Nt&&v(y.specularColorMap.channel),specularIntensityMapUv:Ht&&v(y.specularIntensityMap.channel),transmissionMapUv:Jt&&v(y.transmissionMap.channel),thicknessMapUv:W&&v(y.thicknessMap.channel),alphaMapUv:et&&v(y.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(Se||I),vertexNormals:!!z.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!z.attributes.uv&&(jt||et),fog:!!O,useFog:y.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||z.attributes.normal===void 0&&Se===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Tt,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:z.attributes.position!==void 0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:Ft,morphTextureStride:It,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:G.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&D.length>0,shadowMapType:s.shadowMap.type,toneMapping:Ot,decodeVideoTexture:jt&&y.map.isVideoTexture===!0&&he.getTransfer(y.map.colorSpace)===ve,decodeVideoTextureEmissive:m&&y.emissiveMap.isVideoTexture===!0&&he.getTransfer(y.emissiveMap.colorSpace)===ve,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===we,flipSided:y.side===je,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ht&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ht&&y.extensions.multiDraw===!0||pt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Pt.vertexUv1s=l.has(1),Pt.vertexUv2s=l.has(2),Pt.vertexUv3s=l.has(3),l.clear(),Pt}function g(y){let A=[];if(y.shaderID?A.push(y.shaderID):(A.push(y.customVertexShaderID),A.push(y.customFragmentShaderID)),y.defines!==void 0)for(let D in y.defines)A.push(D),A.push(y.defines[D]);return y.isRawShaderMaterial===!1&&(d(A,y),_(A,y),A.push(s.outputColorSpace)),A.push(y.customProgramCacheKey),A.join()}function d(y,A){y.push(A.precision),y.push(A.outputColorSpace),y.push(A.envMapMode),y.push(A.envMapCubeUVHeight),y.push(A.mapUv),y.push(A.alphaMapUv),y.push(A.lightMapUv),y.push(A.aoMapUv),y.push(A.bumpMapUv),y.push(A.normalMapUv),y.push(A.displacementMapUv),y.push(A.emissiveMapUv),y.push(A.metalnessMapUv),y.push(A.roughnessMapUv),y.push(A.anisotropyMapUv),y.push(A.clearcoatMapUv),y.push(A.clearcoatNormalMapUv),y.push(A.clearcoatRoughnessMapUv),y.push(A.iridescenceMapUv),y.push(A.iridescenceThicknessMapUv),y.push(A.sheenColorMapUv),y.push(A.sheenRoughnessMapUv),y.push(A.specularMapUv),y.push(A.specularColorMapUv),y.push(A.specularIntensityMapUv),y.push(A.transmissionMapUv),y.push(A.thicknessMapUv),y.push(A.combine),y.push(A.fogExp2),y.push(A.sizeAttenuation),y.push(A.morphTargetsCount),y.push(A.morphAttributeCount),y.push(A.numSunLights),y.push(A.numDirLights),y.push(A.numPointLights),y.push(A.numSpotLights),y.push(A.numSpotLightMaps),y.push(A.numHemiLights),y.push(A.numRectAreaLights),y.push(A.numSunLightShadows),y.push(A.numDirLightShadows),y.push(A.numPointLightShadows),y.push(A.numSpotLightShadows),y.push(A.numSpotLightShadowsWithMaps),y.push(A.numLightProbes),y.push(A.shadowMapType),y.push(A.toneMapping),y.push(A.numClippingPlanes),y.push(A.numClipIntersection),y.push(A.depthPacking)}function _(y,A){a.disableAll(),A.instancing&&a.enable(0),A.instancingColor&&a.enable(1),A.instancingMorph&&a.enable(2),A.matcap&&a.enable(3),A.envMap&&a.enable(4),A.normalMapObjectSpace&&a.enable(5),A.normalMapTangentSpace&&a.enable(6),A.clearcoat&&a.enable(7),A.iridescence&&a.enable(8),A.alphaTest&&a.enable(9),A.vertexColors&&a.enable(10),A.vertexAlphas&&a.enable(11),A.vertexUv1s&&a.enable(12),A.vertexUv2s&&a.enable(13),A.vertexUv3s&&a.enable(14),A.vertexTangents&&a.enable(15),A.anisotropy&&a.enable(16),A.alphaHash&&a.enable(17),A.batching&&a.enable(18),A.dispersion&&a.enable(19),A.retroreflection&&a.enable(24),A.batchingColor&&a.enable(20),A.gradientMap&&a.enable(21),A.packedNormalMap&&a.enable(22),A.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.reversedDepthBuffer&&a.enable(4),A.skinning&&a.enable(5),A.morphTargets&&a.enable(6),A.morphNormals&&a.enable(7),A.morphColors&&a.enable(8),A.premultipliedAlpha&&a.enable(9),A.shadowMapEnabled&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),A.decodeVideoTextureEmissive&&a.enable(20),A.alphaToCoverage&&a.enable(21),A.numLightProbeGrids>0&&a.enable(22),A.hasPositionAttribute&&a.enable(23),y.push(a.mask)}function E(y){let A=p[y.type],D;if(A){let U=Qi[A];D=hd.clone(U.uniforms)}else D=y.uniforms;return D}function b(y,A){let D=h.get(A);return D!==void 0?++D.usedTimes:(D=new Qv(s,A,y,n),c.push(D),h.set(A,D)),D}function M(y){if(--y.usedTimes===0){let A=c.indexOf(y);c[A]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function T(y){o.remove(y)}function L(){o.dispose()}return{getParameters:x,getProgramCacheKey:g,getUniforms:E,acquireProgram:b,releaseProgram:M,releaseShaderCache:T,programs:c,dispose:L}}function nx(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function sx(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Pd(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Id(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,v,x,g,d){let _=s[t];return _===void 0?(_={id:u.id,object:u,geometry:p,material:v,materialVariant:a(u),groupOrder:x,renderOrder:u.renderOrder,z:g,group:d},s[t]=_):(_.id=u.id,_.object=u,_.geometry=p,_.material=v,_.materialVariant=a(u),_.groupOrder=x,_.renderOrder=u.renderOrder,_.z=g,_.group=d),t++,_}function l(u,p,v,x,g,d,_){_.reversedDepth===!0&&(g=-g);let E=o(u,p,v,x,g,d);v.transmission>0?i.push(E):v.transparent===!0?n.push(E):e.push(E)}function c(u,p,v,x,g,d){let _=o(u,p,v,x,g,d);v.transmission>0?i.unshift(_):v.transparent===!0?n.unshift(_):e.unshift(_)}function h(u,p){e.length>1&&e.sort(u||sx),i.length>1&&i.sort(p||Pd),n.length>1&&n.sort(p||Pd)}function f(){for(let u=t,p=s.length;u<p;u++){let v=s[u];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:f,sort:h}}function rx(){let s=new WeakMap;function t(i,n){let r=s.get(i),a;return r===void 0?(a=new Id,s.set(i,[a])):n>=r.length?(a=new Id,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function ax(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new F,color:new dt};break;case"SpotLight":e={position:new F,direction:new F,color:new dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new dt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new dt,groundColor:new dt};break;case"RectAreaLight":e={color:new dt,position:new F,halfWidth:new F,halfHeight:new F};break}return s[t.id]=e,e}}}function ox(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}function cx(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function hx(s){let t=new ax,e=ox(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new F);let n=new F,r=new Xt,a=new Xt;function o(c){let h=0,f=0,u=0;for(let B=0;B<9;B++)i.probe[B].set(0,0,0);let p=0,v=0,x=0,g=0,d=0,_=0,E=0,b=0,M=0,T=0,L=0,y=0,A=0,D=0;c.sort(cx);for(let B=0,G=c.length;B<G;B++){let O=c[B],z=O.color,$=O.intensity,K=O.distance,at=null;if(O.shadow&&O.shadow.map&&(O.shadow.map.texture.format===kn?at=O.shadow.map.texture:at=O.shadow.map.depthTexture||O.shadow.map.texture),O.isAmbientLight)h+=z.r*$,f+=z.g*$,u+=z.b*$;else if(O.isLightProbe){for(let J=0;J<9;J++)i.probe[J].addScaledVector(O.sh.coefficients[J],$);D++}else if(O.isSunLight){let J=t.get(O);if(J.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let nt=O.shadow,ot=e.get(O);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize.copy(nt.mapSize).multiply(nt.getFrameExtents()),i.sunShadow[v]=ot,i.sunShadowMap[v]=at;let Ft=nt.getViewportCount();for(let It=0;It<Ft;It++)i.sunShadowMatrix[x+It]=nt.getMatrix(It),i.sunShadowCascade[x+It]=nt._cascadeData[It];x+=Ft,v++}i.sun[p]=J,p++}else if(O.isDirectionalLight){let J=t.get(O);if(J.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let nt=O.shadow,ot=e.get(O);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize=nt.mapSize,i.directionalShadow[g]=ot,i.directionalShadowMap[g]=at,i.directionalShadowMatrix[g]=O.shadow.matrix,M++}i.directional[g]=J,g++}else if(O.isSpotLight){let J=t.get(O);J.position.setFromMatrixPosition(O.matrixWorld),J.color.copy(z).multiplyScalar($),J.distance=K,J.coneCos=Math.cos(O.angle),J.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),J.decay=O.decay,i.spot[_]=J;let nt=O.shadow;if(O.map&&(i.spotLightMap[y]=O.map,y++,nt.updateMatrices(O),O.castShadow&&A++),i.spotLightMatrix[_]=nt.matrix,O.castShadow){let ot=e.get(O);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize=nt.mapSize,i.spotShadow[_]=ot,i.spotShadowMap[_]=at,L++}_++}else if(O.isRectAreaLight){let J=t.get(O);J.color.copy(z).multiplyScalar($),J.halfWidth.set(O.width*.5,0,0),J.halfHeight.set(0,O.height*.5,0),i.rectArea[E]=J,E++}else if(O.isPointLight){let J=t.get(O);if(J.color.copy(O.color).multiplyScalar(O.intensity),J.distance=O.distance,J.decay=O.decay,O.castShadow){let nt=O.shadow,ot=e.get(O);ot.shadowIntensity=nt.intensity,ot.shadowBias=nt.bias,ot.shadowNormalBias=nt.normalBias,ot.shadowRadius=nt.radius,ot.shadowMapSize=nt.mapSize,ot.shadowCameraNear=nt.camera.near,ot.shadowCameraFar=nt.camera.far,i.pointShadow[d]=ot,i.pointShadowMap[d]=at,i.pointShadowMatrix[d]=O.shadow.matrix,T++}i.point[d]=J,d++}else if(O.isHemisphereLight){let J=t.get(O);J.skyColor.copy(O.color).multiplyScalar($),J.groundColor.copy(O.groundColor).multiplyScalar($),i.hemi[b]=J,b++}}E>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=yt.LTC_FLOAT_1,i.rectAreaLTC2=yt.LTC_FLOAT_2):(i.rectAreaLTC1=yt.LTC_HALF_1,i.rectAreaLTC2=yt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=f,i.ambient[2]=u;let U=i.hash;(U.sunLength!==p||U.directionalLength!==g||U.pointLength!==d||U.spotLength!==_||U.rectAreaLength!==E||U.hemiLength!==b||U.numSunShadows!==v||U.numDirectionalShadows!==M||U.numPointShadows!==T||U.numSpotShadows!==L||U.numSpotMaps!==y||U.numLightProbes!==D)&&(i.sun.length=p,i.directional.length=g,i.spot.length=_,i.rectArea.length=E,i.point.length=d,i.hemi.length=b,i.sunShadow.length=v,i.sunShadowMap.length=v,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.directionalShadowMatrix.length=M,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=L,i.spotShadowMap.length=L,i.spotLightMatrix.length=L+y-A,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=D,U.sunLength=p,U.directionalLength=g,U.pointLength=d,U.spotLength=_,U.rectAreaLength=E,U.hemiLength=b,U.numSunShadows=v,U.numDirectionalShadows=M,U.numPointShadows=T,U.numSpotShadows=L,U.numSpotMaps=y,U.numLightProbes=D,i.version=lx++)}function l(c,h){let f=0,u=0,p=0,v=0,x=0,g=0,d=h.matrixWorldInverse;for(let _=0,E=c.length;_<E;_++){let b=c[_];if(b.isSunLight){let M=i.sun[f];M.direction.setFromMatrixPosition(b.matrixWorld),M.direction.transformDirection(d),f++}else if(b.isDirectionalLight){let M=i.directional[u];M.direction.setFromMatrixPosition(b.matrixWorld),n.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(n),M.direction.transformDirection(d),u++}else if(b.isSpotLight){let M=i.spot[v];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(d),M.direction.setFromMatrixPosition(b.matrixWorld),n.setFromMatrixPosition(b.target.matrixWorld),M.direction.sub(n),M.direction.transformDirection(d),v++}else if(b.isRectAreaLight){let M=i.rectArea[x];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(d),a.identity(),r.copy(b.matrixWorld),r.premultiply(d),a.extractRotation(r),M.halfWidth.set(b.width*.5,0,0),M.halfHeight.set(0,b.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),x++}else if(b.isPointLight){let M=i.point[p];M.position.setFromMatrixPosition(b.matrixWorld),M.position.applyMatrix4(d),p++}else if(b.isHemisphereLight){let M=i.hemi[g];M.direction.setFromMatrixPosition(b.matrixWorld),M.direction.transformDirection(d),g++}}}return{setup:o,setupView:l,state:i}}function Ld(s){let t=new hx(s),e=[],i=[],n=[];function r(u){f.camera=u,e.length=0,i.length=0,n.length=0}function a(u){e.push(u)}function o(u){i.push(u)}function l(u){n.push(u)}function c(){t.setup(e)}function h(u){t.setupView(e,u)}let f={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function ux(s){let t=new WeakMap;function e(n,r=0){let a=t.get(n),o;return a===void 0?(o=new Ld(s),t.set(n,[o])):r>=a.length?(o=new Ld(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}function gx(s,t,e){let i=new Mr,n=new St,r=new St,a=new pe,o=new oo,l=new lo,c={},h=e.maxTextureSize,f={[Zi]:je,[je]:Zi,[we]:we},u=new Yt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new St},radius:{value:4}},vertexShader:dx,fragmentShader:fx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let v=new xe;v.setAttribute("position",new ze(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new $t(v,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dr;let d=this.type;this.render=function(T,L,y){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;this.type===Ru&&(Bt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Dr);let A=s.getRenderTarget(),D=s.getActiveCubeFace(),U=s.getActiveMipmapLevel(),B=s.state;B.setBlending($i),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let G=d!==this.type;G&&L.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(z=>z.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,z=T.length;O<z;O++){let $=T[O],K=$.shadow;if(K===void 0){Bt("WebGLShadowMap:",$,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;n.copy(K.mapSize);let at=K.getFrameExtents();n.multiply(at),r.copy(K.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/at.x),n.x=r.x*at.x,K.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/at.y),n.y=r.y*at.y,K.mapSize.y=r.y));let J=s.state.buffers.depth.getReversed();if(K.camera._reversedDepth=J,K.map===null||G===!0){if(K.map!==null&&(K.map.depthTexture!==null&&(K.map.depthTexture.dispose(),K.map.depthTexture=null),K.map.dispose()),this.type===zs){if($.isPointLight){Bt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}K.map=new Le(n.x,n.y,{format:kn,type:ci,minFilter:Pe,magFilter:Pe,generateMipmaps:!1}),K.map.texture.name=$.name+".shadowMap",K.map.depthTexture=new Ln(n.x,n.y,Ei),K.map.depthTexture.name=$.name+".shadowMapDepth",K.map.depthTexture.format=Hi,K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=$e,K.map.depthTexture.magFilter=$e}else $.isPointLight?(K.map=new fl(n.x),K.map.depthTexture=new Ka(n.x,Ni)):(K.map=new Le(n.x,n.y),K.map.depthTexture=new Ln(n.x,n.y,Ni)),K.map.depthTexture.name=$.name+".shadowMap",K.map.depthTexture.format=Hi,this.type===Dr?(K.map.depthTexture.compareFunction=J?cl:ll,K.map.depthTexture.minFilter=Pe,K.map.depthTexture.magFilter=Pe):(K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=$e,K.map.depthTexture.magFilter=$e);K.camera.updateProjectionMatrix()}K.map.isWebGLCubeRenderTarget!==!0&&(K.map.width!==n.x||K.map.height!==n.y)&&K.map.setSize(n.x,n.y);let nt=K.map.isWebGLCubeRenderTarget?6:K.getViewportCount();$.isPointLight!==!0&&K.updateMatrices($,y);for(let ot=0;ot<nt;ot++){let Ft=K.getCamera(ot);if($.isPointLight){let It=K.camera,ye=K.matrix,se=$.distance||It.far;se!==It.far&&(It.far=se,It.updateProjectionMatrix()),Xr.setFromMatrixPosition($.matrixWorld),It.position.copy(Xr),ah.copy(It.position),ah.add(px[ot]),It.up.copy(mx[ot]),It.lookAt(ah),It.updateMatrixWorld(),ye.makeTranslation(-Xr.x,-Xr.y,-Xr.z),Dd.multiplyMatrices(It.projectionMatrix,It.matrixWorldInverse),K._frustum.setFromProjectionMatrix(Dd,It.coordinateSystem,It.reversedDepth)}if(K.map.isWebGLCubeRenderTarget)s.setRenderTarget(K.map,ot),s.clear();else{ot===0&&(s.setRenderTarget(K.map),s.clear());let It=K.getViewport(ot);a.set(r.x*It.x,r.y*It.y,r.x*It.z,r.y*It.w),B.viewport(a)}i=K.getFrustum(ot),b(L,y,Ft,$,this.type)}K.isPointLightShadow!==!0&&this.type===zs&&_(K,y),K.needsUpdate=!1}d=this.type,g.needsUpdate=!1,s.setRenderTarget(A,D,U)};function _(T,L){let y=t.update(x);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null?T.mapPass=new Le(n.x,n.y,{format:kn,type:ci}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value.set(T.map.width,T.map.height),u.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(L,null,y,u,x,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value.set(T.map.width,T.map.height),p.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(L,null,y,p,x,null)}function E(T,L,y,A){let D=null,U=y.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(U!==void 0)D=U;else if(D=y.isPointLight===!0?l:o,s.localClippingEnabled&&L.clipShadows===!0&&Array.isArray(L.clippingPlanes)&&L.clippingPlanes.length!==0||L.displacementMap&&L.displacementScale!==0||L.alphaMap&&L.alphaTest>0||L.map&&L.alphaTest>0||L.alphaToCoverage===!0){let B=D.uuid,G=L.uuid,O=c[B];O===void 0&&(O={},c[B]=O);let z=O[G];z===void 0&&(z=D.clone(),O[G]=z,L.addEventListener("dispose",M)),D=z}if(D.visible=L.visible,D.wireframe=L.wireframe,A===zs?D.side=L.shadowSide!==null?L.shadowSide:L.side:D.side=L.shadowSide!==null?L.shadowSide:f[L.side],D.alphaMap=L.alphaMap,D.alphaTest=L.alphaToCoverage===!0?.5:L.alphaTest,D.map=L.map,D.clipShadows=L.clipShadows,D.clippingPlanes=L.clippingPlanes,D.clipIntersection=L.clipIntersection,D.displacementMap=L.displacementMap,D.displacementScale=L.displacementScale,D.displacementBias=L.displacementBias,D.wireframeLinewidth=L.wireframeLinewidth,D.linewidth=L.linewidth,y.isPointLight===!0&&D.isMeshDistanceMaterial===!0){let B=s.properties.get(D);B.light=y}return D}function b(T,L,y,A,D){if(T.visible===!1)return;if(T.layers.test(L.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&D===zs)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,T.matrixWorld);let G=t.update(T),O=T.material;if(Array.isArray(O)){let z=G.groups;for(let $=0,K=z.length;$<K;$++){let at=z[$],J=O[at.materialIndex];if(J&&J.visible){let nt=E(T,J,A,D);T.onBeforeShadow(s,T,L,y,G,nt,at),s.renderBufferDirect(y,null,G,nt,T,at),T.onAfterShadow(s,T,L,y,G,nt,at)}}}else if(O.visible){let z=E(T,O,A,D);T.onBeforeShadow(s,T,L,y,G,z,null),s.renderBufferDirect(y,null,G,z,T,null),T.onAfterShadow(s,T,L,y,G,z,null)}}let B=T.children;for(let G=0,O=B.length;G<O;G++)b(B[G],L,y,A,D)}function M(T){T.target.removeEventListener("dispose",M);for(let y in c){let A=c[y],D=T.target.uuid;D in A&&(A[D].dispose(),delete A[D])}}}function vx(s,t){function e(){let W=!1,vt=new pe,et=null,xt=new pe(0,0,0,0);return{setMask:function(Mt){et!==Mt&&!W&&(s.colorMask(Mt,Mt,Mt,Mt),et=Mt)},setLocked:function(Mt){W=Mt},setClear:function(Mt,ht,Ot,Pt,Ee){Ee===!0&&(Mt*=Pt,ht*=Pt,Ot*=Pt),vt.set(Mt,ht,Ot,Pt),xt.equals(vt)===!1&&(s.clearColor(Mt,ht,Ot,Pt),xt.copy(vt))},reset:function(){W=!1,et=null,xt.set(-1,0,0,0)}}}function i(){let W=!1,vt=!1,et=null,xt=null,Mt=null;return{setReversed:function(ht){if(vt!==ht){let Ot=t.get("EXT_clip_control");ht?Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.ZERO_TO_ONE_EXT):Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.NEGATIVE_ONE_TO_ONE_EXT),vt=ht;let Pt=Mt;Mt=null,this.setClear(Pt)}},getReversed:function(){return vt},setTest:function(ht){ht?st(s.DEPTH_TEST):Tt(s.DEPTH_TEST)},setMask:function(ht){et!==ht&&!W&&(s.depthMask(ht),et=ht)},setFunc:function(ht){if(vt&&(ht=ld[ht]),xt!==ht){switch(ht){case Na:s.depthFunc(s.NEVER);break;case Ua:s.depthFunc(s.ALWAYS);break;case Fa:s.depthFunc(s.LESS);break;case Cs:s.depthFunc(s.LEQUAL);break;case Oa:s.depthFunc(s.EQUAL);break;case Ba:s.depthFunc(s.GEQUAL);break;case za:s.depthFunc(s.GREATER);break;case ka:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}xt=ht}},setLocked:function(ht){W=ht},setClear:function(ht){Mt!==ht&&(Mt=ht,vt&&(ht=1-ht),s.clearDepth(ht))},reset:function(){W=!1,et=null,xt=null,Mt=null,vt=!1}}}function n(){let W=!1,vt=null,et=null,xt=null,Mt=null,ht=null,Ot=null,Pt=null,Ee=null;return{setTest:function(me){W||(me?st(s.STENCIL_TEST):Tt(s.STENCIL_TEST))},setMask:function(me){vt!==me&&!W&&(s.stencilMask(me),vt=me)},setFunc:function(me,Ai,Oi){(et!==me||xt!==Ai||Mt!==Oi)&&(s.stencilFunc(me,Ai,Oi),et=me,xt=Ai,Mt=Oi)},setOp:function(me,Ai,Oi){(ht!==me||Ot!==Ai||Pt!==Oi)&&(s.stencilOp(me,Ai,Oi),ht=me,Ot=Ai,Pt=Oi)},setLocked:function(me){W=me},setClear:function(me){Ee!==me&&(s.clearStencil(me),Ee=me)},reset:function(){W=!1,vt=null,et=null,xt=null,Mt=null,ht=null,Ot=null,Pt=null,Ee=null}}}let r=new e,a=new i,o=new n,l=new WeakMap,c=new WeakMap,h={},f={},u={},p=new WeakMap,v=[],x=null,g=!1,d=null,_=null,E=null,b=null,M=null,T=null,L=null,y=new dt(0,0,0),A=0,D=!1,U=null,B=null,G=null,O=null,z=null,$=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),K=!1,at=0,J=s.getParameter(s.VERSION);J.indexOf("WebGL")!==-1?(at=parseFloat(/^WebGL (\d)/.exec(J)[1]),K=at>=1):J.indexOf("OpenGL ES")!==-1&&(at=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),K=at>=2);let nt=null,ot={},Ft=s.getParameter(s.SCISSOR_BOX),It=s.getParameter(s.VIEWPORT),ye=new pe().fromArray(Ft),se=new pe().fromArray(It);function ue(W,vt,et,xt){let Mt=new Uint8Array(4),ht=s.createTexture();s.bindTexture(W,ht),s.texParameteri(W,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(W,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ot=0;Ot<et;Ot++)W===s.TEXTURE_3D||W===s.TEXTURE_2D_ARRAY?s.texImage3D(vt,0,s.RGBA,1,1,xt,0,s.RGBA,s.UNSIGNED_BYTE,Mt):s.texImage2D(vt+Ot,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Mt);return ht}let Q={};Q[s.TEXTURE_2D]=ue(s.TEXTURE_2D,s.TEXTURE_2D,1),Q[s.TEXTURE_CUBE_MAP]=ue(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Q[s.TEXTURE_2D_ARRAY]=ue(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Q[s.TEXTURE_3D]=ue(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),st(s.DEPTH_TEST),a.setFunc(Cs),re(!1),Se(bc),st(s.CULL_FACE),de($i);function st(W){h[W]!==!0&&(s.enable(W),h[W]=!0)}function Tt(W){h[W]!==!1&&(s.disable(W),h[W]=!1)}function qt(W,vt){return u[W]!==vt?(s.bindFramebuffer(W,vt),u[W]=vt,W===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=vt),W===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=vt),!0):!1}function pt(W,vt){let et=v,xt=!1;if(W){et=p.get(vt),et===void 0&&(et=[],p.set(vt,et));let Mt=W.textures;if(et.length!==Mt.length||et[0]!==s.COLOR_ATTACHMENT0){for(let ht=0,Ot=Mt.length;ht<Ot;ht++)et[ht]=s.COLOR_ATTACHMENT0+ht;et.length=Mt.length,xt=!0}}else et[0]!==s.BACK&&(et[0]=s.BACK,xt=!0);xt&&s.drawBuffers(et)}function jt(W){return x!==W?(s.useProgram(W),x=W,!0):!1}let Oe={[is]:s.FUNC_ADD,[Cu]:s.FUNC_SUBTRACT,[Pu]:s.FUNC_REVERSE_SUBTRACT};Oe[Iu]=s.MIN,Oe[Lu]=s.MAX;let ie={[Du]:s.ZERO,[Ur]:s.ONE,[Nu]:s.SRC_COLOR,[Ec]:s.SRC_ALPHA,[ku]:s.SRC_ALPHA_SATURATE,[Bu]:s.DST_COLOR,[Fu]:s.DST_ALPHA,[Uu]:s.ONE_MINUS_SRC_COLOR,[ks]:s.ONE_MINUS_SRC_ALPHA,[zu]:s.ONE_MINUS_DST_COLOR,[Ou]:s.ONE_MINUS_DST_ALPHA,[Hu]:s.CONSTANT_COLOR,[Vu]:s.ONE_MINUS_CONSTANT_COLOR,[Gu]:s.CONSTANT_ALPHA,[Wu]:s.ONE_MINUS_CONSTANT_ALPHA};function de(W,vt,et,xt,Mt,ht,Ot,Pt,Ee,me){if(W===$i){g===!0&&(Tt(s.BLEND),g=!1);return}if(g===!1&&(st(s.BLEND),g=!0),W!==Nr){if(W!==d||me!==D){if((_!==is||M!==is)&&(s.blendEquation(s.FUNC_ADD),_=is,M=is),me)switch(W){case On:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ji:s.blendFunc(s.ONE,s.ONE);break;case Mc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Sc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Vt("WebGLState: Invalid blending: ",W);break}else switch(W){case On:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ji:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Mc:Vt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Sc:Vt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Vt("WebGLState: Invalid blending: ",W);break}E=null,b=null,T=null,L=null,y.set(0,0,0),A=0,d=W,D=me}return}Mt=Mt||vt,ht=ht||et,Ot=Ot||xt,(vt!==_||Mt!==M)&&(s.blendEquationSeparate(Oe[vt],Oe[Mt]),_=vt,M=Mt),(et!==E||xt!==b||ht!==T||Ot!==L)&&(s.blendFuncSeparate(ie[et],ie[xt],ie[ht],ie[Ot]),E=et,b=xt,T=ht,L=Ot),(Pt.equals(y)===!1||Ee!==A)&&(s.blendColor(Pt.r,Pt.g,Pt.b,Ee),y.copy(Pt),A=Ee),d=W,D=!1}function _e(W,vt){W.side===we?Tt(s.CULL_FACE):st(s.CULL_FACE);let et=W.side===je;vt&&(et=!et),re(et),W.blending===On&&W.transparent===!1?de($i):de(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),a.setFunc(W.depthFunc),a.setTest(W.depthTest),a.setMask(W.depthWrite),r.setMask(W.colorWrite);let xt=W.stencilWrite;o.setTest(xt),xt&&(o.setMask(W.stencilWriteMask),o.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),o.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),m(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?st(s.SAMPLE_ALPHA_TO_COVERAGE):Tt(s.SAMPLE_ALPHA_TO_COVERAGE)}function re(W){U!==W&&(W?s.frontFace(s.CW):s.frontFace(s.CCW),U=W)}function Se(W){W!==wu?(st(s.CULL_FACE),W!==B&&(W===bc?s.cullFace(s.BACK):W===Au?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Tt(s.CULL_FACE),B=W}function w(W){W!==G&&(K&&s.lineWidth(W),G=W)}function m(W,vt,et){W?(st(s.POLYGON_OFFSET_FILL),(O!==vt||z!==et)&&(O=vt,z=et,a.getReversed()&&(vt=-vt),s.polygonOffset(vt,et))):Tt(s.POLYGON_OFFSET_FILL)}function C(W){W?st(s.SCISSOR_TEST):Tt(s.SCISSOR_TEST)}function H(W){W===void 0&&(W=s.TEXTURE0+$-1),nt!==W&&(s.activeTexture(W),nt=W)}function I(W,vt,et){et===void 0&&(nt===null?et=s.TEXTURE0+$-1:et=nt);let xt=ot[et];xt===void 0&&(xt={type:void 0,texture:void 0},ot[et]=xt),(xt.type!==W||xt.texture!==vt)&&(nt!==et&&(s.activeTexture(et),nt=et),s.bindTexture(W,vt||Q[W]),xt.type=W,xt.texture=vt)}function rt(){let W=ot[nt];W!==void 0&&W.type!==void 0&&(s.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function lt(){try{s.compressedTexImage2D(...arguments)}catch(W){Vt("WebGLState:",W)}}function P(){try{s.compressedTexImage3D(...arguments)}catch(W){Vt("WebGLState:",W)}}function S(){try{s.texSubImage2D(...arguments)}catch(W){Vt("WebGLState:",W)}}function N(){try{s.texSubImage3D(...arguments)}catch(W){Vt("WebGLState:",W)}}function k(){try{s.compressedTexSubImage2D(...arguments)}catch(W){Vt("WebGLState:",W)}}function q(){try{s.compressedTexSubImage3D(...arguments)}catch(W){Vt("WebGLState:",W)}}function it(){try{s.texStorage2D(...arguments)}catch(W){Vt("WebGLState:",W)}}function ut(){try{s.texStorage3D(...arguments)}catch(W){Vt("WebGLState:",W)}}function j(){try{s.texImage2D(...arguments)}catch(W){Vt("WebGLState:",W)}}function tt(){try{s.texImage3D(...arguments)}catch(W){Vt("WebGLState:",W)}}function ct(W){return f[W]!==void 0?f[W]:s.getParameter(W)}function At(W,vt){f[W]!==vt&&(s.pixelStorei(W,vt),f[W]=vt)}function gt(W){ye.equals(W)===!1&&(s.scissor(W.x,W.y,W.z,W.w),ye.copy(W))}function mt(W){se.equals(W)===!1&&(s.viewport(W.x,W.y,W.z,W.w),se.copy(W))}function Nt(W,vt){let et=c.get(vt);et===void 0&&(et=new WeakMap,c.set(vt,et));let xt=et.get(W);xt===void 0&&(xt=s.getUniformBlockIndex(vt,W.name),et.set(W,xt))}function Ht(W,vt){let xt=c.get(vt).get(W);l.get(vt)!==xt&&(s.uniformBlockBinding(vt,xt,W.__bindingPointIndex),l.set(vt,xt))}function Jt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},f={},nt=null,ot={},u={},p=new WeakMap,v=[],x=null,g=!1,d=null,_=null,E=null,b=null,M=null,T=null,L=null,y=new dt(0,0,0),A=0,D=!1,U=null,B=null,G=null,O=null,z=null,ye.set(0,0,s.canvas.width,s.canvas.height),se.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:st,disable:Tt,bindFramebuffer:qt,drawBuffers:pt,useProgram:jt,setBlending:de,setMaterial:_e,setFlipSided:re,setCullFace:Se,setLineWidth:w,setPolygonOffset:m,setScissorTest:C,activeTexture:H,bindTexture:I,unbindTexture:rt,compressedTexImage2D:lt,compressedTexImage3D:P,texImage2D:j,texImage3D:tt,pixelStorei:At,getParameter:ct,updateUBOMapping:Nt,uniformBlockBinding:Ht,texStorage2D:it,texStorage3D:ut,texSubImage2D:S,texSubImage3D:N,compressedTexSubImage2D:k,compressedTexSubImage3D:q,scissor:gt,viewport:mt,reset:Jt}}function xx(s,t,e,i,n,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new St,h=new WeakMap,f=new Set,u,p=new WeakMap,v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(P,S){return v?new OffscreenCanvas(P,S):vr("canvas")}function g(P,S,N){let k=1,q=lt(P);if((q.width>N||q.height>N)&&(k=N/Math.max(q.width,q.height)),k<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let it=Math.floor(k*q.width),ut=Math.floor(k*q.height);u===void 0&&(u=x(it,ut));let j=S?x(it,ut):u;return j.width=it,j.height=ut,j.getContext("2d").drawImage(P,0,0,it,ut),Bt("WebGLRenderer: Texture has been resized from ("+q.width+"x"+q.height+") to ("+it+"x"+ut+")."),j}else return"data"in P&&Bt("WebGLRenderer: Image in DataTexture is too big ("+q.width+"x"+q.height+")."),P;return P}function d(P){return P.generateMipmaps}function _(P){s.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?s.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(P,S,N,k,q,it=!1){if(P!==null){if(s[P]!==void 0)return s[P];Bt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ut;k&&(ut=t.get("EXT_texture_norm16"),ut||Bt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=S;if(S===s.RED&&(N===s.FLOAT&&(j=s.R32F),N===s.HALF_FLOAT&&(j=s.R16F),N===s.UNSIGNED_BYTE&&(j=s.R8),N===s.UNSIGNED_SHORT&&ut&&(j=ut.R16_EXT),N===s.SHORT&&ut&&(j=ut.R16_SNORM_EXT)),S===s.RED_INTEGER&&(N===s.UNSIGNED_BYTE&&(j=s.R8UI),N===s.UNSIGNED_SHORT&&(j=s.R16UI),N===s.UNSIGNED_INT&&(j=s.R32UI),N===s.BYTE&&(j=s.R8I),N===s.SHORT&&(j=s.R16I),N===s.INT&&(j=s.R32I)),S===s.RG&&(N===s.FLOAT&&(j=s.RG32F),N===s.HALF_FLOAT&&(j=s.RG16F),N===s.UNSIGNED_BYTE&&(j=s.RG8),N===s.UNSIGNED_SHORT&&ut&&(j=ut.RG16_EXT),N===s.SHORT&&ut&&(j=ut.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(N===s.UNSIGNED_BYTE&&(j=s.RG8UI),N===s.UNSIGNED_SHORT&&(j=s.RG16UI),N===s.UNSIGNED_INT&&(j=s.RG32UI),N===s.BYTE&&(j=s.RG8I),N===s.SHORT&&(j=s.RG16I),N===s.INT&&(j=s.RG32I)),S===s.RGB_INTEGER&&(N===s.UNSIGNED_BYTE&&(j=s.RGB8UI),N===s.UNSIGNED_SHORT&&(j=s.RGB16UI),N===s.UNSIGNED_INT&&(j=s.RGB32UI),N===s.BYTE&&(j=s.RGB8I),N===s.SHORT&&(j=s.RGB16I),N===s.INT&&(j=s.RGB32I)),S===s.RGBA_INTEGER&&(N===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),N===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),N===s.UNSIGNED_INT&&(j=s.RGBA32UI),N===s.BYTE&&(j=s.RGBA8I),N===s.SHORT&&(j=s.RGBA16I),N===s.INT&&(j=s.RGBA32I)),S===s.RGB&&(N===s.UNSIGNED_SHORT&&ut&&(j=ut.RGB16_EXT),N===s.SHORT&&ut&&(j=ut.RGB16_SNORM_EXT),N===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),N===s.UNSIGNED_INT_10F_11F_11F_REV&&(j=s.R11F_G11F_B10F)),S===s.RGBA){let tt=it?mr:he.getTransfer(q);N===s.FLOAT&&(j=s.RGBA32F),N===s.HALF_FLOAT&&(j=s.RGBA16F),N===s.UNSIGNED_BYTE&&(j=tt===ve?s.SRGB8_ALPHA8:s.RGBA8),N===s.UNSIGNED_SHORT&&ut&&(j=ut.RGBA16_EXT),N===s.SHORT&&ut&&(j=ut.RGBA16_SNORM_EXT),N===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),N===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function M(P,S){let N;return P?S===null||S===Ni||S===Vs?N=s.DEPTH24_STENCIL8:S===Ei?N=s.DEPTH32F_STENCIL8:S===Hs&&(N=s.DEPTH24_STENCIL8,Bt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Ni||S===Vs?N=s.DEPTH_COMPONENT24:S===Ei?N=s.DEPTH_COMPONENT32F:S===Hs&&(N=s.DEPTH_COMPONENT16),N}function T(P,S){return d(P)===!0||P.isFramebufferTexture&&P.minFilter!==$e&&P.minFilter!==Pe?Math.log2(Math.max(S.width,S.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?S.mipmaps.length:1}function L(P){let S=P.target;S.removeEventListener("dispose",L),A(S),S.isVideoTexture&&h.delete(S),S.isHTMLTexture&&f.delete(S)}function y(P){let S=P.target;S.removeEventListener("dispose",y),U(S)}function A(P){let S=i.get(P);if(S.__webglInit===void 0)return;let N=P.source,k=p.get(N);if(k){let q=k[S.__cacheKey];q.usedTimes--,q.usedTimes===0&&D(P),Object.keys(k).length===0&&p.delete(N)}i.remove(P)}function D(P){let S=i.get(P);s.deleteTexture(S.__webglTexture);let N=P.source,k=p.get(N);delete k[S.__cacheKey],a.memory.textures--}function U(P){let S=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let k=0;k<6;k++){if(Array.isArray(S.__webglFramebuffer[k]))for(let q=0;q<S.__webglFramebuffer[k].length;q++)s.deleteFramebuffer(S.__webglFramebuffer[k][q]);else s.deleteFramebuffer(S.__webglFramebuffer[k]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[k])}else{if(Array.isArray(S.__webglFramebuffer))for(let k=0;k<S.__webglFramebuffer.length;k++)s.deleteFramebuffer(S.__webglFramebuffer[k]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let k=0;k<S.__webglColorRenderbuffer.length;k++)S.__webglColorRenderbuffer[k]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[k]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let N=P.textures;for(let k=0,q=N.length;k<q;k++){let it=i.get(N[k]);it.__webglTexture&&(s.deleteTexture(it.__webglTexture),a.memory.textures--),i.remove(N[k])}i.remove(P)}let B=0;function G(){B=0}function O(){return B}function z(P){B=P}function $(){let P=B;return P>=n.maxTextures&&Bt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+n.maxTextures),B+=1,P}function K(P){let S=[];return S.push(P.wrapS),S.push(P.wrapT),S.push(P.wrapR||0),S.push(P.magFilter),S.push(P.minFilter),S.push(P.anisotropy),S.push(P.internalFormat),S.push(P.format),S.push(P.type),S.push(P.generateMipmaps),S.push(P.premultiplyAlpha),S.push(P.flipY),S.push(P.unpackAlignment),S.push(P.colorSpace),S.join()}function at(P,S){let N=i.get(P);if(P.isVideoTexture&&I(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&N.__version!==P.version){let k=P.image;if(k===null)Bt("WebGLRenderer: Texture marked for update but no image data found.");else if(k.complete===!1)Bt("WebGLRenderer: Texture marked for update but image is incomplete");else{Tt(N,P,S);return}}else P.isExternalTexture&&(N.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,N.__webglTexture,s.TEXTURE0+S)}function J(P,S){let N=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&N.__version!==P.version){Tt(N,P,S);return}else P.isExternalTexture&&(N.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,N.__webglTexture,s.TEXTURE0+S)}function nt(P,S){let N=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&N.__version!==P.version){Tt(N,P,S);return}e.bindTexture(s.TEXTURE_3D,N.__webglTexture,s.TEXTURE0+S)}function ot(P,S){let N=i.get(P);if(P.isCubeDepthTexture!==!0&&P.version>0&&N.__version!==P.version){qt(N,P,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,N.__webglTexture,s.TEXTURE0+S)}let Ft={[Ps]:s.REPEAT,[ki]:s.CLAMP_TO_EDGE,[Ha]:s.MIRRORED_REPEAT},It={[$e]:s.NEAREST,[Zu]:s.NEAREST_MIPMAP_NEAREST,[Or]:s.NEAREST_MIPMAP_LINEAR,[Pe]:s.LINEAR,[To]:s.LINEAR_MIPMAP_NEAREST,[Ki]:s.LINEAR_MIPMAP_LINEAR},ye={[ju]:s.NEVER,[nd]:s.ALWAYS,[Qu]:s.LESS,[ll]:s.LEQUAL,[td]:s.EQUAL,[cl]:s.GEQUAL,[ed]:s.GREATER,[id]:s.NOTEQUAL};function se(P,S){if(S.type===Ei&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Pe||S.magFilter===To||S.magFilter===Or||S.magFilter===Ki||S.minFilter===Pe||S.minFilter===To||S.minFilter===Or||S.minFilter===Ki)&&Bt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(P,s.TEXTURE_WRAP_S,Ft[S.wrapS]),s.texParameteri(P,s.TEXTURE_WRAP_T,Ft[S.wrapT]),(P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY)&&s.texParameteri(P,s.TEXTURE_WRAP_R,Ft[S.wrapR]),s.texParameteri(P,s.TEXTURE_MAG_FILTER,It[S.magFilter]),s.texParameteri(P,s.TEXTURE_MIN_FILTER,It[S.minFilter]),S.compareFunction&&(s.texParameteri(P,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(P,s.TEXTURE_COMPARE_FUNC,ye[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===$e||S.minFilter!==Or&&S.minFilter!==Ki||S.type===Ei&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let N=t.get("EXT_texture_filter_anisotropic");s.texParameterf(P,N.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,n.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function ue(P,S){let N=!1;P.__webglInit===void 0&&(P.__webglInit=!0,S.addEventListener("dispose",L));let k=S.source,q=p.get(k);q===void 0&&(q={},p.set(k,q));let it=K(S);if(it!==P.__cacheKey){q[it]===void 0&&(q[it]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,N=!0),q[it].usedTimes++;let ut=q[P.__cacheKey];ut!==void 0&&(q[P.__cacheKey].usedTimes--,ut.usedTimes===0&&D(S)),P.__cacheKey=it,P.__webglTexture=q[it].texture}return N}function Q(P,S,N){return Math.floor(Math.floor(P/N)/S)}function st(P,S,N,k){let it=P.updateRanges;if(it.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,N,k,S.data);else{it.sort((At,gt)=>At.start-gt.start);let ut=0;for(let At=1;At<it.length;At++){let gt=it[ut],mt=it[At],Nt=gt.start+gt.count,Ht=Q(mt.start,S.width,4),Jt=Q(gt.start,S.width,4);mt.start<=Nt+1&&Ht===Jt&&Q(mt.start+mt.count-1,S.width,4)===Ht?gt.count=Math.max(gt.count,mt.start+mt.count-gt.start):(++ut,it[ut]=mt)}it.length=ut+1;let j=e.getParameter(s.UNPACK_ROW_LENGTH),tt=e.getParameter(s.UNPACK_SKIP_PIXELS),ct=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let At=0,gt=it.length;At<gt;At++){let mt=it[At],Nt=Math.floor(mt.start/4),Ht=Math.ceil(mt.count/4),Jt=Nt%S.width,W=Math.floor(Nt/S.width),vt=Ht,et=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,Jt),e.pixelStorei(s.UNPACK_SKIP_ROWS,W),e.texSubImage2D(s.TEXTURE_2D,0,Jt,W,vt,et,N,k,S.data)}P.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,j),e.pixelStorei(s.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(s.UNPACK_SKIP_ROWS,ct)}}function Tt(P,S,N){let k=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(k=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(k=s.TEXTURE_3D);let q=ue(P,S),it=S.source;e.bindTexture(k,P.__webglTexture,s.TEXTURE0+N);let ut=i.get(it);if(it.version!==ut.__version||q===!0){if(e.activeTexture(s.TEXTURE0+N),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let et=he.getPrimaries(he.workingColorSpace),xt=S.colorSpace===pn?null:he.getPrimaries(S.colorSpace),Mt=S.colorSpace===pn||et===xt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let tt=g(S.image,!1,n.maxTextureSize);tt=rt(S,tt);let ct=r.convert(S.format,S.colorSpace),At=r.convert(S.type),gt=b(S.internalFormat,ct,At,S.normalized,S.colorSpace,S.isVideoTexture);se(k,S);let mt,Nt=S.mipmaps,Ht=S.isVideoTexture!==!0,Jt=ut.__version===void 0||q===!0,W=it.dataReady,vt=T(S,tt);if(S.isDepthTexture)gt=M(S.format===zn,S.type),Jt&&(Ht?e.texStorage2D(s.TEXTURE_2D,1,gt,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,gt,tt.width,tt.height,0,ct,At,null));else if(S.isDataTexture)if(Nt.length>0){Ht&&Jt&&e.texStorage2D(s.TEXTURE_2D,vt,gt,Nt[0].width,Nt[0].height);for(let et=0,xt=Nt.length;et<xt;et++)mt=Nt[et],Ht?W&&e.texSubImage2D(s.TEXTURE_2D,et,0,0,mt.width,mt.height,ct,At,mt.data):e.texImage2D(s.TEXTURE_2D,et,gt,mt.width,mt.height,0,ct,At,mt.data);S.generateMipmaps=!1}else Ht?(Jt&&e.texStorage2D(s.TEXTURE_2D,vt,gt,tt.width,tt.height),W&&st(S,tt,ct,At)):e.texImage2D(s.TEXTURE_2D,0,gt,tt.width,tt.height,0,ct,At,tt.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Ht&&Jt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,vt,gt,Nt[0].width,Nt[0].height,tt.depth);for(let et=0,xt=Nt.length;et<xt;et++)if(mt=Nt[et],S.format!==hi)if(ct!==null)if(Ht){if(W)if(S.layerUpdates.size>0){let Mt=Zc(mt.width,mt.height,S.format,S.type);for(let ht of S.layerUpdates){let Ot=mt.data.subarray(ht*Mt/mt.data.BYTES_PER_ELEMENT,(ht+1)*Mt/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,et,0,0,ht,mt.width,mt.height,1,ct,Ot)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,et,0,0,0,mt.width,mt.height,tt.depth,ct,mt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,et,gt,mt.width,mt.height,tt.depth,0,mt.data,0,0);else Bt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ht?W&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,et,0,0,0,mt.width,mt.height,tt.depth,ct,At,mt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,et,gt,mt.width,mt.height,tt.depth,0,ct,At,mt.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{Ht&&Jt&&e.texStorage2D(s.TEXTURE_2D,vt,gt,Nt[0].width,Nt[0].height);for(let et=0,xt=Nt.length;et<xt;et++)mt=Nt[et],S.format!==hi?ct!==null?Ht?W&&e.compressedTexSubImage2D(s.TEXTURE_2D,et,0,0,mt.width,mt.height,ct,mt.data):e.compressedTexImage2D(s.TEXTURE_2D,et,gt,mt.width,mt.height,0,mt.data):Bt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ht?W&&e.texSubImage2D(s.TEXTURE_2D,et,0,0,mt.width,mt.height,ct,At,mt.data):e.texImage2D(s.TEXTURE_2D,et,gt,mt.width,mt.height,0,ct,At,mt.data)}else if(S.isDataArrayTexture)if(Ht){if(Jt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,vt,gt,tt.width,tt.height,tt.depth),W)if(S.layerUpdates.size>0){let et=Zc(tt.width,tt.height,S.format,S.type);for(let xt of S.layerUpdates){let Mt=tt.data.subarray(xt*et/tt.data.BYTES_PER_ELEMENT,(xt+1)*et/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,xt,tt.width,tt.height,1,ct,At,Mt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,ct,At,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,gt,tt.width,tt.height,tt.depth,0,ct,At,tt.data);else if(S.isData3DTexture)Ht?(Jt&&e.texStorage3D(s.TEXTURE_3D,vt,gt,tt.width,tt.height,tt.depth),W&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,ct,At,tt.data)):e.texImage3D(s.TEXTURE_3D,0,gt,tt.width,tt.height,tt.depth,0,ct,At,tt.data);else if(S.isFramebufferTexture){if(Jt)if(Ht)e.texStorage2D(s.TEXTURE_2D,vt,gt,tt.width,tt.height);else{let et=tt.width,xt=tt.height;for(let Mt=0;Mt<vt;Mt++)e.texImage2D(s.TEXTURE_2D,Mt,gt,et,xt,0,ct,At,null),et>>=1,xt>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in s){let et=s.canvas;if(et.hasAttribute("layoutsubtree")||et.setAttribute("layoutsubtree","true"),tt.parentNode!==et){et.appendChild(tt),f.add(S),et.onpaint=xt=>{let Mt=xt.changedElements;for(let ht of f)Mt.includes(ht.image)&&(ht.needsUpdate=!0)},et.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,tt);else{let Mt=s.RGBA,ht=s.RGBA,Ot=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Mt,ht,Ot,tt)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(Nt.length>0){if(Ht&&Jt){let et=lt(Nt[0]);e.texStorage2D(s.TEXTURE_2D,vt,gt,et.width,et.height)}for(let et=0,xt=Nt.length;et<xt;et++)mt=Nt[et],Ht?W&&e.texSubImage2D(s.TEXTURE_2D,et,0,0,ct,At,mt):e.texImage2D(s.TEXTURE_2D,et,gt,ct,At,mt);S.generateMipmaps=!1}else if(Ht){if(Jt){let et=lt(tt);e.texStorage2D(s.TEXTURE_2D,vt,gt,et.width,et.height)}W&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ct,At,tt)}else e.texImage2D(s.TEXTURE_2D,0,gt,ct,At,tt);d(S)&&_(k),ut.__version=it.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function qt(P,S,N){if(S.image.length!==6)return;let k=ue(P,S),q=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,P.__webglTexture,s.TEXTURE0+N);let it=i.get(q);if(q.version!==it.__version||k===!0){e.activeTexture(s.TEXTURE0+N);let ut=he.getPrimaries(he.workingColorSpace),j=S.colorSpace===pn?null:he.getPrimaries(S.colorSpace),tt=S.colorSpace===pn||ut===j?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let ct=S.isCompressedTexture||S.image[0].isCompressedTexture,At=S.image[0]&&S.image[0].isDataTexture,gt=[];for(let ht=0;ht<6;ht++)!ct&&!At?gt[ht]=g(S.image[ht],!0,n.maxCubemapSize):gt[ht]=At?S.image[ht].image:S.image[ht],gt[ht]=rt(S,gt[ht]);let mt=gt[0],Nt=r.convert(S.format,S.colorSpace),Ht=r.convert(S.type),Jt=b(S.internalFormat,Nt,Ht,S.normalized,S.colorSpace),W=S.isVideoTexture!==!0,vt=it.__version===void 0||k===!0,et=q.dataReady,xt=T(S,mt);se(s.TEXTURE_CUBE_MAP,S);let Mt;if(ct){W&&vt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,xt,Jt,mt.width,mt.height);for(let ht=0;ht<6;ht++){Mt=gt[ht].mipmaps;for(let Ot=0;Ot<Mt.length;Ot++){let Pt=Mt[Ot];S.format!==hi?Nt!==null?W?et&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot,0,0,Pt.width,Pt.height,Nt,Pt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot,Jt,Pt.width,Pt.height,0,Pt.data):Bt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):W?et&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot,0,0,Pt.width,Pt.height,Nt,Ht,Pt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot,Jt,Pt.width,Pt.height,0,Nt,Ht,Pt.data)}}}else{if(Mt=S.mipmaps,W&&vt){Mt.length>0&&xt++;let ht=lt(gt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,xt,Jt,ht.width,ht.height)}for(let ht=0;ht<6;ht++)if(At){W?et&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,0,0,gt[ht].width,gt[ht].height,Nt,Ht,gt[ht].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,Jt,gt[ht].width,gt[ht].height,0,Nt,Ht,gt[ht].data);for(let Ot=0;Ot<Mt.length;Ot++){let Ee=Mt[Ot].image[ht].image;W?et&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot+1,0,0,Ee.width,Ee.height,Nt,Ht,Ee.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot+1,Jt,Ee.width,Ee.height,0,Nt,Ht,Ee.data)}}else{W?et&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,0,0,Nt,Ht,gt[ht]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0,Jt,Nt,Ht,gt[ht]);for(let Ot=0;Ot<Mt.length;Ot++){let Pt=Mt[Ot];W?et&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot+1,0,0,Nt,Ht,Pt.image[ht]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Ot+1,Jt,Nt,Ht,Pt.image[ht])}}}d(S)&&_(s.TEXTURE_CUBE_MAP),it.__version=q.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function pt(P,S,N,k,q,it){let ut=r.convert(N.format,N.colorSpace),j=r.convert(N.type),tt=b(N.internalFormat,ut,j,N.normalized,N.colorSpace),ct=i.get(S),At=i.get(N);if(At.__renderTarget=S,!ct.__hasExternalTextures){let gt=Math.max(1,S.width>>it),mt=Math.max(1,S.height>>it);q===s.TEXTURE_3D||q===s.TEXTURE_2D_ARRAY?e.texImage3D(q,it,tt,gt,mt,S.depth,0,ut,j,null):e.texImage2D(q,it,tt,gt,mt,0,ut,j,null)}e.bindFramebuffer(s.FRAMEBUFFER,P),H(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,k,q,At.__webglTexture,0,C(S)):(q===s.TEXTURE_2D||q>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&q<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,k,q,At.__webglTexture,it),e.bindFramebuffer(s.FRAMEBUFFER,null)}function jt(P,S,N){if(s.bindRenderbuffer(s.RENDERBUFFER,P),S.depthBuffer){let k=S.depthTexture,q=k&&k.isDepthTexture?k.type:null,it=M(S.stencilBuffer,q),ut=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;H(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,C(S),it,S.width,S.height):N?s.renderbufferStorageMultisample(s.RENDERBUFFER,C(S),it,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,it,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ut,s.RENDERBUFFER,P)}else{let k=S.textures;for(let q=0;q<k.length;q++){let it=k[q],ut=r.convert(it.format,it.colorSpace),j=r.convert(it.type),tt=b(it.internalFormat,ut,j,it.normalized,it.colorSpace);H(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,C(S),tt,S.width,S.height):N?s.renderbufferStorageMultisample(s.RENDERBUFFER,C(S),tt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,tt,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Oe(P,S,N){let k=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,P),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let q=i.get(S.depthTexture);if(q.__renderTarget=S,(!q.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),k){if(q.__webglInit===void 0&&(q.__webglInit=!0,S.depthTexture.addEventListener("dispose",L)),q.__webglTexture===void 0){q.__webglTexture=s.createTexture(),e.bindTexture(s.TEXTURE_CUBE_MAP,q.__webglTexture),se(s.TEXTURE_CUBE_MAP,S.depthTexture);let ct=r.convert(S.depthTexture.format),At=r.convert(S.depthTexture.type),gt;S.depthTexture.format===Hi?gt=s.DEPTH_COMPONENT24:S.depthTexture.format===zn&&(gt=s.DEPTH24_STENCIL8);for(let mt=0;mt<6;mt++)s.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0,gt,S.width,S.height,0,ct,At,null)}}else at(S.depthTexture,0);let it=q.__webglTexture,ut=C(S),j=k?s.TEXTURE_CUBE_MAP_POSITIVE_X+N:s.TEXTURE_2D,tt=S.depthTexture.format===zn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===Hi)H(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,tt,j,it,0,ut):s.framebufferTexture2D(s.FRAMEBUFFER,tt,j,it,0);else if(S.depthTexture.format===zn)H(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,tt,j,it,0,ut):s.framebufferTexture2D(s.FRAMEBUFFER,tt,j,it,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ie(P){let S=i.get(P),N=P.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==P.depthTexture){let k=P.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),k){let q=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,k.removeEventListener("dispose",q)};k.addEventListener("dispose",q),S.__depthDisposeCallback=q}S.__boundDepthTexture=k}if(P.depthTexture&&!S.__autoAllocateDepthBuffer)if(N)for(let k=0;k<6;k++)Oe(S.__webglFramebuffer[k],P,k);else{let k=P.texture.mipmaps;k&&k.length>0?Oe(S.__webglFramebuffer[0],P,0):Oe(S.__webglFramebuffer,P,0)}else if(N){S.__webglDepthbuffer=[];for(let k=0;k<6;k++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[k]),S.__webglDepthbuffer[k]===void 0)S.__webglDepthbuffer[k]=s.createRenderbuffer(),jt(S.__webglDepthbuffer[k],P,!1);else{let q=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,it=S.__webglDepthbuffer[k];s.bindRenderbuffer(s.RENDERBUFFER,it),s.framebufferRenderbuffer(s.FRAMEBUFFER,q,s.RENDERBUFFER,it)}}else{let k=P.texture.mipmaps;if(k&&k.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),jt(S.__webglDepthbuffer,P,!1);else{let q=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,it=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,it),s.framebufferRenderbuffer(s.FRAMEBUFFER,q,s.RENDERBUFFER,it)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function de(P,S,N){let k=i.get(P);S!==void 0&&pt(k.__webglFramebuffer,P,P.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),N!==void 0&&ie(P)}function _e(P){let S=P.texture,N=i.get(P),k=i.get(S);P.addEventListener("dispose",y);let q=P.textures,it=P.isWebGLCubeRenderTarget===!0,ut=q.length>1;if(ut||(k.__webglTexture===void 0&&(k.__webglTexture=s.createTexture()),k.__version=S.version,a.memory.textures++),it){N.__webglFramebuffer=[];for(let j=0;j<6;j++)if(S.mipmaps&&S.mipmaps.length>0){N.__webglFramebuffer[j]=[];for(let tt=0;tt<S.mipmaps.length;tt++)N.__webglFramebuffer[j][tt]=s.createFramebuffer()}else N.__webglFramebuffer[j]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){N.__webglFramebuffer=[];for(let j=0;j<S.mipmaps.length;j++)N.__webglFramebuffer[j]=s.createFramebuffer()}else N.__webglFramebuffer=s.createFramebuffer();if(ut)for(let j=0,tt=q.length;j<tt;j++){let ct=i.get(q[j]);ct.__webglTexture===void 0&&(ct.__webglTexture=s.createTexture(),a.memory.textures++)}if(P.samples>0&&H(P)===!1){N.__webglMultisampledFramebuffer=s.createFramebuffer(),N.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,N.__webglMultisampledFramebuffer);for(let j=0;j<q.length;j++){let tt=q[j];N.__webglColorRenderbuffer[j]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,N.__webglColorRenderbuffer[j]);let ct=r.convert(tt.format,tt.colorSpace),At=r.convert(tt.type),gt=b(tt.internalFormat,ct,At,tt.normalized,tt.colorSpace,P.isXRRenderTarget===!0),mt=C(P);s.renderbufferStorageMultisample(s.RENDERBUFFER,mt,gt,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+j,s.RENDERBUFFER,N.__webglColorRenderbuffer[j])}s.bindRenderbuffer(s.RENDERBUFFER,null),P.depthBuffer&&(N.__webglDepthRenderbuffer=s.createRenderbuffer(),jt(N.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(it){e.bindTexture(s.TEXTURE_CUBE_MAP,k.__webglTexture),se(s.TEXTURE_CUBE_MAP,S);for(let j=0;j<6;j++)if(S.mipmaps&&S.mipmaps.length>0)for(let tt=0;tt<S.mipmaps.length;tt++)pt(N.__webglFramebuffer[j][tt],P,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+j,tt);else pt(N.__webglFramebuffer[j],P,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);d(S)&&_(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ut){for(let j=0,tt=q.length;j<tt;j++){let ct=q[j],At=i.get(ct),gt=s.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(gt=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(gt,At.__webglTexture),se(gt,ct),pt(N.__webglFramebuffer,P,ct,s.COLOR_ATTACHMENT0+j,gt,0),d(ct)&&_(gt)}e.unbindTexture()}else{let j=s.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(j=P.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(j,k.__webglTexture),se(j,S),S.mipmaps&&S.mipmaps.length>0)for(let tt=0;tt<S.mipmaps.length;tt++)pt(N.__webglFramebuffer[tt],P,S,s.COLOR_ATTACHMENT0,j,tt);else pt(N.__webglFramebuffer,P,S,s.COLOR_ATTACHMENT0,j,0);d(S)&&_(j),e.unbindTexture()}P.depthBuffer&&ie(P)}function re(P){let S=P.textures;for(let N=0,k=S.length;N<k;N++){let q=S[N];if(d(q)){let it=E(P),ut=i.get(q).__webglTexture;e.bindTexture(it,ut),_(it),e.unbindTexture()}}}let Se=[],w=[];function m(P){if(P.samples>0){if(H(P)===!1){let S=P.textures,N=P.width,k=P.height,q=s.COLOR_BUFFER_BIT,it=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=i.get(P),j=S.length>1;if(j)for(let ct=0;ct<S.length;ct++)e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ut.__webglMultisampledFramebuffer);let tt=P.texture.mipmaps;tt&&tt.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglFramebuffer);for(let ct=0;ct<S.length;ct++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(q|=s.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(q|=s.STENCIL_BUFFER_BIT)),j){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ut.__webglColorRenderbuffer[ct]);let At=i.get(S[ct]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,At,0)}s.blitFramebuffer(0,0,N,k,0,0,N,k,q,s.NEAREST),l===!0&&(Se.length=0,w.length=0,Se.push(s.COLOR_ATTACHMENT0+ct),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&(Se.push(it),w.push(it),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,w)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Se))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),j)for(let ct=0;ct<S.length;ct++){e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.RENDERBUFFER,ut.__webglColorRenderbuffer[ct]);let At=i.get(S[ct]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ut.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.TEXTURE_2D,At,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ut.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let S=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function C(P){return Math.min(n.maxSamples,P.samples)}function H(P){let S=i.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function I(P){let S=a.render.frame;h.get(P)!==S&&(h.set(P,S),P.update())}function rt(P,S){let N=P.colorSpace,k=P.format,q=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||N!==pr&&N!==pn&&(he.getTransfer(N)===ve?(k!==hi||q!==xi)&&Bt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Vt("WebGLTextures: Unsupported texture color space:",N)),S}function lt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=$,this.resetTextureUnits=G,this.getTextureUnits=O,this.setTextureUnits=z,this.setTexture2D=at,this.setTexture2DArray=J,this.setTexture3D=nt,this.setTextureCube=ot,this.rebindTextures=de,this.setupRenderTarget=_e,this.updateRenderTargetMipmap=re,this.updateMultisampleRenderTarget=m,this.setupDepthRenderbuffer=ie,this.setupFrameBufferTexture=pt,this.useMultisampledRTT=H,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function yx(s,t){function e(i,n=pn){let r,a=he.getTransfer(n);if(i===xi)return s.UNSIGNED_BYTE;if(i===Ao)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Ro)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Fc)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Oc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Nc)return s.BYTE;if(i===Uc)return s.SHORT;if(i===Hs)return s.UNSIGNED_SHORT;if(i===wo)return s.INT;if(i===Ni)return s.UNSIGNED_INT;if(i===Ei)return s.FLOAT;if(i===ci)return s.HALF_FLOAT;if(i===Bc)return s.ALPHA;if(i===zc)return s.RGB;if(i===hi)return s.RGBA;if(i===Hi)return s.DEPTH_COMPONENT;if(i===zn)return s.DEPTH_STENCIL;if(i===kc)return s.RED;if(i===Co)return s.RED_INTEGER;if(i===kn)return s.RG;if(i===Po)return s.RG_INTEGER;if(i===Io)return s.RGBA_INTEGER;if(i===Br||i===zr||i===kr||i===Hr)if(a===ve)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Br)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===zr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Br)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===zr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===kr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Hr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Lo||i===Do||i===No||i===Uo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Lo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Do)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===No)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Uo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Fo||i===Oo||i===Bo||i===zo||i===ko||i===Vr||i===Ho)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Fo||i===Oo)return a===ve?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Bo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===zo)return r.COMPRESSED_R11_EAC;if(i===ko)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Vr)return r.COMPRESSED_RG11_EAC;if(i===Ho)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Vo||i===Go||i===Wo||i===qo||i===Xo||i===Yo||i===Zo||i===$o||i===Jo||i===Ko||i===jo||i===Qo||i===tl||i===el)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Vo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Go)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Wo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===qo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Xo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Yo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Zo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===$o)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Jo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ko)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===jo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Qo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===tl)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===el)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===il||i===nl||i===sl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===il)return a===ve?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===nl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===sl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===rl||i===al||i===Gr||i===ol)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===rl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===al)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Gr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ol)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Vs?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}function Sx(s,t){function e(g,d){g.matrixAutoUpdate===!0&&g.updateMatrix(),d.value.copy(g.matrix)}function i(g,d){d.color.getRGB(g.fogColor.value,qc(s)),d.isFog?(g.fogNear.value=d.near,g.fogFar.value=d.far):d.isFogExp2&&(g.fogDensity.value=d.density)}function n(g,d,_,E,b){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?r(g,d):d.isMeshLambertMaterial?(r(g,d),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(r(g,d),f(g,d)):d.isMeshPhongMaterial?(r(g,d),h(g,d),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(r(g,d),u(g,d),d.isMeshPhysicalMaterial&&p(g,d,b)):d.isMeshMatcapMaterial?(r(g,d),v(g,d)):d.isMeshDepthMaterial?r(g,d):d.isMeshDistanceMaterial?(r(g,d),x(g,d)):d.isMeshNormalMaterial?r(g,d):d.isLineBasicMaterial?(a(g,d),d.isLineDashedMaterial&&o(g,d)):d.isPointsMaterial?l(g,d,_,E):d.isSpriteMaterial?c(g,d):d.isShadowMaterial?(g.color.value.copy(d.color),g.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(g,d){g.opacity.value=d.opacity,d.color&&g.diffuse.value.copy(d.color),d.emissive&&g.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.bumpMap&&(g.bumpMap.value=d.bumpMap,e(d.bumpMap,g.bumpMapTransform),g.bumpScale.value=d.bumpScale,d.side===je&&(g.bumpScale.value*=-1)),d.normalMap&&(g.normalMap.value=d.normalMap,e(d.normalMap,g.normalMapTransform),g.normalScale.value.copy(d.normalScale),d.side===je&&g.normalScale.value.negate()),d.displacementMap&&(g.displacementMap.value=d.displacementMap,e(d.displacementMap,g.displacementMapTransform),g.displacementScale.value=d.displacementScale,g.displacementBias.value=d.displacementBias),d.emissiveMap&&(g.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,g.emissiveMapTransform)),d.specularMap&&(g.specularMap.value=d.specularMap,e(d.specularMap,g.specularMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest);let _=t.get(d),E=_.envMap,b=_.envMapRotation;E&&(g.envMap.value=E,g.envMapRotation.value.setFromMatrix4(Mx.makeRotationFromEuler(b)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(kd),g.reflectivity.value=d.reflectivity,g.ior.value=d.ior,g.refractionRatio.value=d.refractionRatio),d.lightMap&&(g.lightMap.value=d.lightMap,g.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,g.lightMapTransform)),d.aoMap&&(g.aoMap.value=d.aoMap,g.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,g.aoMapTransform))}function a(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform))}function o(g,d){g.dashSize.value=d.dashSize,g.totalSize.value=d.dashSize+d.gapSize,g.scale.value=d.scale}function l(g,d,_,E){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.size.value=d.size*_,g.scale.value=E*.5,d.map&&(g.map.value=d.map,e(d.map,g.uvTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function c(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.rotation.value=d.rotation,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function h(g,d){g.specular.value.copy(d.specular),g.shininess.value=Math.max(d.shininess,1e-4)}function f(g,d){d.gradientMap&&(g.gradientMap.value=d.gradientMap)}function u(g,d){g.metalness.value=d.metalness,d.metalnessMap&&(g.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,g.metalnessMapTransform)),g.roughness.value=d.roughness,d.roughnessMap&&(g.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,g.roughnessMapTransform)),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)}function p(g,d,_){g.ior.value=d.ior,d.sheen>0&&(g.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),g.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(g.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,g.sheenColorMapTransform)),d.sheenRoughnessMap&&(g.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,g.sheenRoughnessMapTransform))),d.clearcoat>0&&(g.clearcoat.value=d.clearcoat,g.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(g.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,g.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(g.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===je&&g.clearcoatNormalScale.value.negate())),d.dispersion>0&&(g.dispersion.value=d.dispersion),d.retroreflectivity>0&&(g.retroreflectivity.value=d.retroreflectivity),d.iridescence>0&&(g.iridescence.value=d.iridescence,g.iridescenceIOR.value=d.iridescenceIOR,g.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(g.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,g.iridescenceMapTransform)),d.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),d.transmission>0&&(g.transmission.value=d.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),d.transmissionMap&&(g.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,g.transmissionMapTransform)),g.thickness.value=d.thickness,d.thicknessMap&&(g.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=d.attenuationDistance,g.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(g.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(g.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=d.specularIntensity,g.specularColor.value.copy(d.specularColor),d.specularColorMap&&(g.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,g.specularColorMapTransform)),d.specularIntensityMap&&(g.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,d){d.matcap&&(g.matcap.value=d.matcap)}function x(g,d){let _=t.get(d).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Ex(s,t,e,i){let n={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,M){let T=M.program;i.uniformBlockBinding(b,T)}function c(b,M){let T=n[b.id];T===void 0&&(g(b),T=h(b),n[b.id]=T,b.addEventListener("dispose",_));let L=M.program;i.updateUBOMapping(b,L);let y=t.render.frame;r[b.id]!==y&&(u(b),r[b.id]=y)}function h(b){let M=f();b.__bindingPointIndex=M;let T=s.createBuffer(),L=b.__size,y=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,T),s.bufferData(s.UNIFORM_BUFFER,L,y),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,M,T),T}function f(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return Vt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){let M=n[b.id],T=b.uniforms,L=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let y=0,A=T.length;y<A;y++){let D=T[y];if(Array.isArray(D))for(let U=0,B=D.length;U<B;U++)p(D[U],y,U,L);else p(D,y,0,L)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(b,M,T,L){if(x(b,M,T,L)===!0){let y=b.__offset,A=b.value;if(Array.isArray(A)){let D=0;for(let U=0;U<A.length;U++){let B=A[U],G=d(B);v(B,b.__data,D),typeof B!="number"&&typeof B!="boolean"&&!B.isMatrix3&&!ArrayBuffer.isView(B)&&(D+=G.storage/Float32Array.BYTES_PER_ELEMENT)}}else v(A,b.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,y,b.__data)}}function v(b,M,T){typeof b=="number"||typeof b=="boolean"?M[0]=b:b.isMatrix3?(M[0]=b.elements[0],M[1]=b.elements[1],M[2]=b.elements[2],M[3]=0,M[4]=b.elements[3],M[5]=b.elements[4],M[6]=b.elements[5],M[7]=0,M[8]=b.elements[6],M[9]=b.elements[7],M[10]=b.elements[8],M[11]=0):ArrayBuffer.isView(b)?M.set(new b.constructor(b.buffer,b.byteOffset,M.length)):b.toArray(M,T)}function x(b,M,T,L){let y=b.value,A=M+"_"+T;if(L[A]===void 0)return typeof y=="number"||typeof y=="boolean"?L[A]=y:ArrayBuffer.isView(y)?L[A]=y.slice():L[A]=y.clone(),!0;{let D=L[A];if(typeof y=="number"||typeof y=="boolean"){if(D!==y)return L[A]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(D.equals(y)===!1)return D.copy(y),!0}}return!1}function g(b){let M=b.uniforms,T=0,L=16;for(let A=0,D=M.length;A<D;A++){let U=Array.isArray(M[A])?M[A]:[M[A]];for(let B=0,G=U.length;B<G;B++){let O=U[B],z=Array.isArray(O.value)?O.value:[O.value];for(let $=0,K=z.length;$<K;$++){let at=z[$],J=d(at),nt=T%L,ot=nt%J.boundary,Ft=nt+ot;T+=ot,Ft!==0&&L-Ft<J.storage&&(T+=L-Ft),O.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=T,T+=J.storage}}}let y=T%L;return y>0&&(T+=L-y),b.__size=T,b.__cache={},this}function d(b){let M={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(M.boundary=4,M.storage=4):b.isVector2?(M.boundary=8,M.storage=8):b.isVector3||b.isColor?(M.boundary=16,M.storage=12):b.isVector4?(M.boundary=16,M.storage=16):b.isMatrix3?(M.boundary=48,M.storage=48):b.isMatrix4?(M.boundary=64,M.storage=64):b.isTexture?Bt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(M.boundary=16,M.storage=b.byteLength):Bt("WebGLRenderer: Unsupported uniform value type.",b),M}function _(b){let M=b.target;M.removeEventListener("dispose",_);let T=a.indexOf(M.__bindingPointIndex);a.splice(T,1),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function E(){for(let b in n)s.deleteBuffer(n[b]);a=[],n={},r={}}return{bind:l,update:c,dispose:E}}function wx(){return ji===null&&(ji=new Qn(Tx,16,16,kn,ci),ji.name="DFG_LUT",ji.minFilter=Pe,ji.magFilter=Pe,ji.wrapS=ki,ji.wrapT=ki,ji.generateMipmaps=!1,ji.needsUpdate=!0),ji}var zp,kp,Hp,Vp,Gp,Wp,qp,Xp,Yp,Zp,$p,Jp,Kp,jp,Qp,tm,em,im,nm,sm,rm,am,om,lm,cm,hm,um,dm,fm,pm,mm,gm,vm,xm,ym,_m,bm,Mm,Sm,Em,Tm,wm,Am,Rm,Cm,Pm,Im,Lm,Dm,Nm,Um,Fm,Om,Bm,zm,km,Hm,Vm,Gm,Wm,qm,Xm,Ym,Zm,$m,Jm,Km,jm,Qm,t0,e0,i0,n0,s0,r0,a0,o0,l0,c0,h0,u0,d0,f0,p0,m0,g0,v0,x0,y0,_0,b0,M0,S0,E0,T0,w0,A0,R0,C0,P0,I0,L0,D0,N0,U0,F0,O0,B0,z0,k0,H0,V0,G0,W0,q0,X0,Y0,Z0,$0,J0,K0,j0,Q0,tg,eg,ig,ng,sg,rg,ag,og,lg,cg,hg,ug,dg,fg,pg,mg,gg,vg,xg,te,yt,Qi,hl,yg,Ud,qs,Tg,wg,Ag,qr,fd,eh,ih,nh,sh,Rg,rs,dl,fl,zg,Fd,oh,Od,Bd,zd,vd,xd,yd,_d,bd,lh,ch,hh,rh,Xs,Rv,Cv,Ed,Dv,ul,zv,kv,Vv,Wv,Xv,Zv,Jv,tx,dh,fh,lx,dx,fx,px,mx,Dd,Xr,ah,_x,bx,ph,mh,Mx,kd,Tx,ji,pl,tn=ai(()=>{th();th();zp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,kp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Hp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,qp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Xp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Zp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$p=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Jp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Kp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,jp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Qp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,tm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,em=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,im=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,nm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,sm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,rm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,am=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,om=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,lm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,hm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,um=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,dm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,fm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,pm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mm="gl_FragColor = linearToOutputTexel( gl_FragColor );",gm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,vm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,xm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,ym=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,_m=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Mm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Em=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Tm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,wm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Am=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Rm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Cm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Pm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Im=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Lm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Dm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Nm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Um=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Om=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Bm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,zm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,km=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Hm=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Vm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Xm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ym=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,$m=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Km=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,t0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,e0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,i0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,n0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,s0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,r0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,o0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,l0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,c0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,h0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,u0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,d0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,f0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,p0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,m0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,g0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,v0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,x0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,y0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,b0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,M0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,S0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,E0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,T0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,w0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,A0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,R0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,C0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,P0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,I0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,L0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,D0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,N0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,U0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,F0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,O0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,B0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,z0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,k0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,H0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,V0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,q0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,X0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Y0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Z0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,$0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,J0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,K0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,j0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Q0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,tg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,eg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ig=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ng=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,sg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,ag=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,og=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,hg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ug=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,pg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,te={alphahash_fragment:zp,alphahash_pars_fragment:kp,alphamap_fragment:Hp,alphamap_pars_fragment:Vp,alphatest_fragment:Gp,alphatest_pars_fragment:Wp,aomap_fragment:qp,aomap_pars_fragment:Xp,batching_pars_vertex:Yp,batching_vertex:Zp,begin_vertex:$p,beginnormal_vertex:Jp,bsdfs:Kp,iridescence_fragment:jp,bumpmap_pars_fragment:Qp,clipping_planes_fragment:tm,clipping_planes_pars_fragment:em,clipping_planes_pars_vertex:im,clipping_planes_vertex:nm,color_fragment:sm,color_pars_fragment:rm,color_pars_vertex:am,color_vertex:om,common:lm,cube_uv_reflection_fragment:cm,defaultnormal_vertex:hm,displacementmap_pars_vertex:um,displacementmap_vertex:dm,emissivemap_fragment:fm,emissivemap_pars_fragment:pm,colorspace_fragment:mm,colorspace_pars_fragment:gm,envmap_fragment:vm,envmap_common_pars_fragment:xm,envmap_pars_fragment:ym,envmap_pars_vertex:_m,envmap_physical_pars_fragment:Im,envmap_vertex:bm,fog_vertex:Mm,fog_pars_vertex:Sm,fog_fragment:Em,fog_pars_fragment:Tm,gradientmap_pars_fragment:wm,lightmap_pars_fragment:Am,lights_lambert_fragment:Rm,lights_lambert_pars_fragment:Cm,lights_pars_begin:Pm,lights_toon_fragment:Lm,lights_toon_pars_fragment:Dm,lights_phong_fragment:Nm,lights_phong_pars_fragment:Um,lights_physical_fragment:Fm,lights_physical_pars_fragment:Om,lights_fragment_begin:Bm,lights_fragment_maps:zm,lights_fragment_end:km,lightprobes_pars_fragment:Hm,logdepthbuf_fragment:Vm,logdepthbuf_pars_fragment:Gm,logdepthbuf_pars_vertex:Wm,logdepthbuf_vertex:qm,map_fragment:Xm,map_pars_fragment:Ym,map_particle_fragment:Zm,map_particle_pars_fragment:$m,metalnessmap_fragment:Jm,metalnessmap_pars_fragment:Km,morphinstance_vertex:jm,morphcolor_vertex:Qm,morphnormal_vertex:t0,morphtarget_pars_vertex:e0,morphtarget_vertex:i0,normal_fragment_begin:n0,normal_fragment_maps:s0,normal_pars_fragment:r0,normal_pars_vertex:a0,normal_vertex:o0,normalmap_pars_fragment:l0,clearcoat_normal_fragment_begin:c0,clearcoat_normal_fragment_maps:h0,clearcoat_pars_fragment:u0,iridescence_pars_fragment:d0,opaque_fragment:f0,packing:p0,premultiplied_alpha_fragment:m0,project_vertex:g0,dithering_fragment:v0,dithering_pars_fragment:x0,roughnessmap_fragment:y0,roughnessmap_pars_fragment:_0,shadowmap_pars_fragment:b0,shadowmap_pars_vertex:M0,shadowmap_vertex:S0,shadowmask_pars_fragment:E0,skinbase_vertex:T0,skinning_pars_vertex:w0,skinning_vertex:A0,skinnormal_vertex:R0,specularmap_fragment:C0,specularmap_pars_fragment:P0,tonemapping_fragment:I0,tonemapping_pars_fragment:L0,transmission_fragment:D0,transmission_pars_fragment:N0,uv_pars_fragment:U0,uv_pars_vertex:F0,uv_vertex:O0,worldpos_vertex:B0,background_vert:z0,background_frag:k0,backgroundCube_vert:H0,backgroundCube_frag:V0,cube_vert:G0,cube_frag:W0,depth_vert:q0,depth_frag:X0,distance_vert:Y0,distance_frag:Z0,equirect_vert:$0,equirect_frag:J0,linedashed_vert:K0,linedashed_frag:j0,meshbasic_vert:Q0,meshbasic_frag:tg,meshlambert_vert:eg,meshlambert_frag:ig,meshmatcap_vert:ng,meshmatcap_frag:sg,meshnormal_vert:rg,meshnormal_frag:ag,meshphong_vert:og,meshphong_frag:lg,meshphysical_vert:cg,meshphysical_frag:hg,meshtoon_vert:ug,meshtoon_frag:dg,points_vert:fg,points_frag:pg,shadow_vert:mg,shadow_frag:gg,sprite_vert:vg,sprite_frag:xg},yt={common:{diffuse:{value:new dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new dt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new F},probesMax:{value:new F},probesResolution:{value:new F}},points:{diffuse:{value:new dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new dt(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},Qi={basic:{uniforms:ni([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.fog]),vertexShader:te.meshbasic_vert,fragmentShader:te.meshbasic_frag},lambert:{uniforms:ni([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new dt(0)},envMapIntensity:{value:1}}]),vertexShader:te.meshlambert_vert,fragmentShader:te.meshlambert_frag},phong:{uniforms:ni([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new dt(0)},specular:{value:new dt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:te.meshphong_vert,fragmentShader:te.meshphong_frag},standard:{uniforms:ni([yt.common,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.roughnessmap,yt.metalnessmap,yt.fog,yt.lights,{emissive:{value:new dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag},toon:{uniforms:ni([yt.common,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.gradientmap,yt.fog,yt.lights,{emissive:{value:new dt(0)}}]),vertexShader:te.meshtoon_vert,fragmentShader:te.meshtoon_frag},matcap:{uniforms:ni([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,{matcap:{value:null}}]),vertexShader:te.meshmatcap_vert,fragmentShader:te.meshmatcap_frag},points:{uniforms:ni([yt.points,yt.fog]),vertexShader:te.points_vert,fragmentShader:te.points_frag},dashed:{uniforms:ni([yt.common,yt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:te.linedashed_vert,fragmentShader:te.linedashed_frag},depth:{uniforms:ni([yt.common,yt.displacementmap]),vertexShader:te.depth_vert,fragmentShader:te.depth_frag},normal:{uniforms:ni([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,{opacity:{value:1}}]),vertexShader:te.meshnormal_vert,fragmentShader:te.meshnormal_frag},sprite:{uniforms:ni([yt.sprite,yt.fog]),vertexShader:te.sprite_vert,fragmentShader:te.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:te.background_vert,fragmentShader:te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:te.backgroundCube_vert,fragmentShader:te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:te.cube_vert,fragmentShader:te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:te.equirect_vert,fragmentShader:te.equirect_frag},distance:{uniforms:ni([yt.common,yt.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:te.distance_vert,fragmentShader:te.distance_frag},shadow:{uniforms:ni([yt.lights,yt.fog,{color:{value:new dt(0)},opacity:{value:1}}]),vertexShader:te.shadow_vert,fragmentShader:te.shadow_frag}};Qi.physical={uniforms:ni([Qi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new dt(0)},specularColor:{value:new dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag};hl={r:0,b:0,g:0},yg=new Xt,Ud=new Wt;Ud.set(-1,0,0,0,1,0,0,0,1);qs=4,Tg=6,wg=20,Ag=256,qr=new fn,fd=new dt,eh=null,ih=0,nh=0,sh=!1,Rg=new F,rs=new F,dl=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:a=256,position:o=Rg}=r;eh=this._renderer.getRenderTarget(),ih=this._renderer.getActiveCubeFace(),nh=this._renderer.getActiveMipmapLevel(),sh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,n,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=md(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(eh,ih,nh),this._renderer.xr.enabled=sh,t.scissorTest=!1,Ws(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Bn||t.mapping===ns?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),eh=this._renderer.getRenderTarget(),ih=this._renderer.getActiveCubeFace(),nh=this._renderer.getActiveMipmapLevel(),sh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Pe,minFilter:Pe,generateMipmaps:!1,type:ci,format:hi,colorSpace:pr,depthBuffer:!1},n=pd(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pd(t,e,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Cg(r)),this._blurMaterial=Ig(r,t,e),this._ggxMaterial=Pg(r,t,e)}return n}_compileMaterial(t){let e=new $t(new xe,t);this._renderer.compile(e,qr)}_sceneToCubeUV(t,e,i,n,r){let l=new Ye(90,1,e,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,p=f.toneMapping;f.getClearColor(fd),f.toneMapping=Di,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(n),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new $t(new fi,new Xi({name:"PMREM.Background",side:je,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,d=!1,_=t.background;_?_.isColor&&(g.color.copy(_),t.background=null,d=!0):(g.color.copy(fd),d=!0);for(let E=0;E<6;E++){let b=E%3;b===0?(l.up.set(0,c[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[E],r.y,r.z)):b===1?(l.up.set(0,0,c[E]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[E],r.z)):(l.up.set(0,c[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[E]));let M=this._cubeSize;Ws(n,b*M,E>2?M:0,M,M),f.setRenderTarget(n),d&&f.render(x,l),f.render(t,l)}f.toneMapping=p,f.autoClear=u,t.background=_}_textureToCubeUV(t,e){let i=this._renderer,n=t.mapping===Bn||t.mapping===ns;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=gd()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=md());let r=n?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Ws(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,qr)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let n=this._lodMeshes.length;for(let r=1;r<n;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=i}_applyGGXFilter(t,e,i){let n=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),f=Math.sqrt(c*c-h*h),u=c*1.25,p=f*u,{_lodMax:v}=this,x=this._sizeLods[i],g=3*x*(i>v-qs?i-v+qs:0),d=4*(this._cubeSize-x);l.envMap.value=t.texture,l.roughness.value=p,l.mipInt.value=v-e,Ws(r,g,d,3*x,2*x),n.setRenderTarget(r),n.render(o,qr),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=v-i,Ws(t,g,d,3*x,2*x),n.setRenderTarget(t),n.render(o,qr)}_blur(t,e,i,n){let r=this._pingPongRenderTarget,a=Math.min(n,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,i,a),this._blurPass(r,t,i,i,a)}_blurPass(t,e,i,n,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[n];l.material=o;let c=o.uniforms;c.envMap.value=t.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-i;let h=this._sizeLods[n],f=3*h*(n>this._lodMax-qs?n-this._lodMax+qs:0),u=4*(this._cubeSize-h);Ws(e,f,u,3*h,2*h),a.setRenderTarget(e),a.render(l,qr)}};fl=class extends Le{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Tr(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new fi(5,5,5),r=new Yt({name:"CubemapFromEquirect",uniforms:ss(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:je,blending:$i});r.uniforms.tEquirect.value=e;let a=new $t(n,r),o=e.minFilter;return e.minFilter===Ki&&(e.minFilter=Pe),new _o(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}};zg={[wc]:"LINEAR_TONE_MAPPING",[Ac]:"REINHARD_TONE_MAPPING",[Rc]:"CINEON_TONE_MAPPING",[Cc]:"ACES_FILMIC_TONE_MAPPING",[Ic]:"AGX_TONE_MAPPING",[Lc]:"NEUTRAL_TONE_MAPPING",[Pc]:"CUSTOM_TONE_MAPPING"};Fd=new oi,oh=new Ln(1,1),Od=new xr,Bd=new Xa,zd=new Tr,vd=[],xd=[],yd=new Float32Array(16),_d=new Float32Array(9),bd=new Float32Array(4);lh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=av(e.type)}},ch=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=wv(e.type)}},hh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(t,e[o.id],i)}}},rh=/(\w+)(\])?(\[|\.)?/g;Xs=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Av(o,l,this)}let n=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let a=t[n];a.id in e&&i.push(a)}return i}};Rv=37297,Cv=0;Ed=new Wt;Dv={[wc]:"Linear",[Ac]:"Reinhard",[Rc]:"Cineon",[Cc]:"ACESFilmic",[Ic]:"AgX",[Lc]:"Neutral",[Pc]:"Custom"};ul=new F;zv=/^[ \t]*#include +<([\w\d./]+)>/gm;kv=new Map;Vv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;Wv={[Dr]:"SHADOWMAP_TYPE_PCF",[zs]:"SHADOWMAP_TYPE_VSM"};Xv={[Bn]:"ENVMAP_TYPE_CUBE",[ns]:"ENVMAP_TYPE_CUBE",[Fr]:"ENVMAP_TYPE_CUBE_UV"};Zv={[ns]:"ENVMAP_MODE_REFRACTION"};Jv={[Tc]:"ENVMAP_BLENDING_MULTIPLY",[qu]:"ENVMAP_BLENDING_MIX",[Xu]:"ENVMAP_BLENDING_ADD"};tx=0,dh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new fh(t),e.set(t,i)),i}},fh=class{constructor(t){this.id=tx++,this.code=t,this.usedTimes=0}};lx=0;dx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,px=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],mx=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],Dd=new Xt,Xr=new F,ah=new F;_x=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,bx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ph=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new wr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Yt({vertexShader:_x,fragmentShader:bx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new $t(new ke(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mh=class extends Vi{constructor(t,e){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,p=null,v=null,x=typeof XRWebGLBinding<"u",g=new ph,d={},_=e.getContextAttributes(),E=null,b=null,M=[],T=[],L=new St,y=null,A=null,D=new Ye;D.viewport=new pe;let U=new Ye;U.viewport=new pe;let B=[D,U],G=new bo,O=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let st=M[Q];return st===void 0&&(st=new Ds,M[Q]=st),st.getTargetRaySpace()},this.getControllerGrip=function(Q){let st=M[Q];return st===void 0&&(st=new Ds,M[Q]=st),st.getGripSpace()},this.getHand=function(Q){let st=M[Q];return st===void 0&&(st=new Ds,M[Q]=st),st.getHandSpace()};function $(Q){let st=T.indexOf(Q.inputSource);if(st===-1)return;let Tt=M[st];Tt!==void 0&&(Tt.update(Q.inputSource,Q.frame,c||a),Tt.dispatchEvent({type:Q.type,data:Q.inputSource}))}function K(){n.removeEventListener("select",$),n.removeEventListener("selectstart",$),n.removeEventListener("selectend",$),n.removeEventListener("squeeze",$),n.removeEventListener("squeezestart",$),n.removeEventListener("squeezeend",$),n.removeEventListener("end",K),n.removeEventListener("inputsourceschange",at);for(let Q=0;Q<M.length;Q++){let st=T[Q];st!==null&&(T[Q]=null,M[Q].disconnect(st))}O=null,z=null,g.reset();for(let Q in d)delete d[Q];if(t.setRenderTarget(E),p=null,u=null,f=null,n=null,b=null,ue.stop(),i.isPresenting=!1,t.setPixelRatio(y),t.setSize(L.width,L.height,!1),A!==null){let Q=A.camera;Q.fov=A.fov,Q.zoom=A.zoom,Q.updateProjectionMatrix(),A=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,i.isPresenting===!0&&Bt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,i.isPresenting===!0&&Bt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(n,e)),f},this.getFrame=function(){return v},this.getSession=function(){return n},this.setSession=async function(Q){if(n=Q,n!==null){if(E=t.getRenderTarget(),n.addEventListener("select",$),n.addEventListener("selectstart",$),n.addEventListener("selectend",$),n.addEventListener("squeeze",$),n.addEventListener("squeezestart",$),n.addEventListener("squeezeend",$),n.addEventListener("end",K),n.addEventListener("inputsourceschange",at),_.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(L),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Tt=null,qt=null,pt=null;_.depth&&(pt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Tt=_.stencil?zn:Hi,qt=_.stencil?Vs:Ni);let jt={colorFormat:e.RGBA8,depthFormat:pt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(jt),n.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),b=new Le(u.textureWidth,u.textureHeight,{format:hi,type:xi,depthTexture:new Ln(u.textureWidth,u.textureHeight,qt,void 0,void 0,void 0,void 0,void 0,void 0,Tt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Tt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(n,e,Tt),n.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new Le(p.framebufferWidth,p.framebufferHeight,{format:hi,type:xi,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),ue.setContext(n),ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function at(Q){for(let st=0;st<Q.removed.length;st++){let Tt=Q.removed[st],qt=T.indexOf(Tt);qt>=0&&(T[qt]=null,M[qt].disconnect(Tt))}for(let st=0;st<Q.added.length;st++){let Tt=Q.added[st],qt=T.indexOf(Tt);if(qt===-1){for(let jt=0;jt<M.length;jt++)if(jt>=T.length){T.push(Tt),qt=jt;break}else if(T[jt]===null){T[jt]=Tt,qt=jt;break}if(qt===-1)break}let pt=M[qt];pt&&pt.connect(Tt)}}let J=new F,nt=new F;function ot(Q,st,Tt){J.setFromMatrixPosition(st.matrixWorld),nt.setFromMatrixPosition(Tt.matrixWorld);let qt=J.distanceTo(nt),pt=st.projectionMatrix.elements,jt=Tt.projectionMatrix.elements,Oe=pt[14]/(pt[10]-1),ie=pt[14]/(pt[10]+1),de=(pt[9]+1)/pt[5],_e=(pt[9]-1)/pt[5],re=(pt[8]-1)/pt[0],Se=(jt[8]+1)/jt[0],w=Oe*re,m=Oe*Se,C=qt/(-re+Se),H=C*-re;if(st.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(H),Q.translateZ(C),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert(),pt[10]===-1)Q.projectionMatrix.copy(st.projectionMatrix),Q.projectionMatrixInverse.copy(st.projectionMatrixInverse);else{let I=Oe+C,rt=ie+C,lt=w-H,P=m+(qt-H),S=de*ie/rt*I,N=_e*ie/rt*I;Q.projectionMatrix.makePerspective(lt,P,S,N,I,rt),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}}function Ft(Q,st){st===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(st.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(n===null)return;let st=Q.near,Tt=Q.far;g.texture!==null&&(g.depthNear>0&&(st=g.depthNear),g.depthFar>0&&(Tt=g.depthFar)),G.near=U.near=D.near=st,G.far=U.far=D.far=Tt,(O!==G.near||z!==G.far)&&(n.updateRenderState({depthNear:G.near,depthFar:G.far}),O=G.near,z=G.far),G.layers.mask=Q.layers.mask|6,D.layers.mask=G.layers.mask&-5,U.layers.mask=G.layers.mask&-3;let qt=Q.parent,pt=G.cameras;Ft(G,qt);for(let jt=0;jt<pt.length;jt++)Ft(pt[jt],qt);pt.length===2?ot(G,D,U):G.projectionMatrix.copy(D.projectionMatrix),A===null&&Q.isPerspectiveCamera&&(A={camera:Q,fov:Q.fov,zoom:Q.zoom}),It(Q,G,qt)};function It(Q,st,Tt){Tt===null?Q.matrix.copy(st.matrixWorld):(Q.matrix.copy(Tt.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(st.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(st.projectionMatrix),Q.projectionMatrixInverse.copy(st.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Ga*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return G},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(Q){l=Q,u!==null&&(u.fixedFoveation=Q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(G)},this.getCameraTexture=function(Q){return d[Q]};let ye=null;function se(Q,st){if(h=st.getViewerPose(c||a),v=st,h!==null){let Tt=h.views;p!==null&&(t.setRenderTargetFramebuffer(b,p.framebuffer),t.setRenderTarget(b));let qt=!1;Tt.length!==G.cameras.length&&(G.cameras.length=0,qt=!0);for(let ie=0;ie<Tt.length;ie++){let de=Tt[ie],_e=null;if(p!==null)_e=p.getViewport(de);else{let Se=f.getViewSubImage(u,de);_e=Se.viewport,ie===0&&(t.setRenderTargetTextures(b,Se.colorTexture,Se.depthStencilTexture),t.setRenderTarget(b))}let re=B[ie];re===void 0&&(re=new Ye,re.layers.enable(ie),re.viewport=new pe,B[ie]=re),re.matrix.fromArray(de.transform.matrix),re.matrix.decompose(re.position,re.quaternion,re.scale),re.projectionMatrix.fromArray(de.projectionMatrix),re.projectionMatrixInverse.copy(re.projectionMatrix).invert(),re.viewport.set(_e.x,_e.y,_e.width,_e.height),ie===0&&(G.matrix.copy(re.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale)),qt===!0&&G.cameras.push(re)}let pt=n.enabledFeatures;if(pt&&pt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){f=i.getBinding();let ie=f.getDepthInformation(Tt[0]);ie&&ie.isValid&&ie.texture&&g.init(ie,n.renderState)}if(pt&&pt.includes("camera-access")&&x){t.state.unbindTexture(),f=i.getBinding();for(let ie=0;ie<Tt.length;ie++){let de=Tt[ie].camera;if(de){let _e=d[de];_e||(_e=new wr,d[de]=_e);let re=f.getCameraImage(de);_e.sourceTexture=re}}}}for(let Tt=0;Tt<M.length;Tt++){let qt=T[Tt],pt=M[Tt];qt!==null&&pt!==void 0&&pt.update(qt,st,c||a)}ye&&ye(Q,st),st.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:st}),v=null}let ue=new Nd;ue.setAnimationLoop(se),this.setAnimationLoop=function(Q){ye=Q},this.dispose=function(){}}},Mx=new Xt,kd=new Wt;kd.set(-1,0,0,0,1,0,0,0,1);Tx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ji=null;pl=class{constructor(t={}){let{canvas:e=rd(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:p=xi}=t;this.isWebGLRenderer=!0;let v;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=i.getContextAttributes().alpha}else v=a;let x=p,g=new Set([Io,Po,Co]),d=new Set([xi,Ni,Hs,Vs,Ao,Ro]),_=new Uint32Array(4),E=new Int32Array(4),b=new F,M=null,T=null,L=[],y=[],A=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let D=this,U=!1,B=null,G=null,O=null,z=null;this._outputColorSpace=Ue;let $=0,K=0,at=null,J=-1,nt=null,ot=new pe,Ft=new pe,It=null,ye=new dt(0),se=0,ue=e.width,Q=e.height,st=1,Tt=null,qt=null,pt=new pe(0,0,ue,Q),jt=new pe(0,0,ue,Q),Oe=!1,ie=new Mr,de=!1,_e=!1,re=new Xt,Se=new F,w=new pe,m={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},C=!1;function H(){return at===null?st:1}let I=i;function rt(R,V){return e.getContext(R,V)}let lt,P,S,N,k,q,it,ut,j,tt,ct,At,gt,mt,Nt,Ht,Jt,W,vt,et,xt,Mt,ht;try{let R={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",Ee,!1),e.addEventListener("webglcontextrestored",me,!1),e.addEventListener("webglcontextcreationerror",Ai,!1),I===null){let V="webgl2";if(I=rt(V,R),I===null)throw rt(V)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ot()}catch(R){throw e.removeEventListener("webglcontextlost",Ee,!1),e.removeEventListener("webglcontextrestored",me,!1),e.removeEventListener("webglcontextcreationerror",Ai,!1),Vt("WebGLRenderer: "+R.message),R}function Ot(){lt=new Dg(I),lt.init(),xt=new yx(I,lt),P=new Sg(I,lt,t,xt),S=new vx(I,lt),P.reversedDepthBuffer&&u&&S.buffers.depth.setReversed(!0),G=I.createFramebuffer(),O=I.createFramebuffer(),z=I.createFramebuffer(),N=new Fg(I),k=new nx,q=new xx(I,lt,S,k,P,xt,N),it=new Lg(D),ut=new Bp(I),Mt=new bg(I,ut),j=new Ng(I,ut,N,Mt),tt=new Bg(I,j,ut,Mt,N),W=new Og(I,P,q),Nt=new Eg(k),ct=new ix(D,it,lt,P,Mt,Nt),At=new Sx(D,k),gt=new rx,mt=new ux(lt),Jt=new _g(D,it,S,tt,v,l),Ht=new gx(D,tt,P),ht=new Ex(I,N,P,S),vt=new Mg(I,lt,N),et=new Ug(I,lt,N),N.programs=ct.programs,D.capabilities=P,D.extensions=lt,D.properties=k,D.renderLists=gt,D.shadowMap=Ht,D.state=S,D.info=N}x!==xi&&(A=new kg(x,e.width,e.height,o,n,r));let Pt=new mh(D,I);this.xr=Pt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let R=lt.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=lt.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return st},this.setPixelRatio=function(R){R!==void 0&&(st=R,this.setSize(ue,Q,!1))},this.getSize=function(R){return R.set(ue,Q)},this.setSize=function(R,V,Z=!0){if(Pt.isPresenting){Bt("WebGLRenderer: Can't change size while VR device is presenting.");return}ue=R,Q=V,e.width=Math.floor(R*st),e.height=Math.floor(V*st),Z===!0&&(e.style.width=R+"px",e.style.height=V+"px"),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,R,V)},this.getDrawingBufferSize=function(R){return R.set(ue*st,Q*st).floor()},this.setDrawingBufferSize=function(R,V,Z){ue=R,Q=V,st=Z,e.width=Math.floor(R*Z),e.height=Math.floor(V*Z),this.setViewport(0,0,R,V)},this.setEffects=function(R){if(x===xi){Vt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let V=0;V<R.length;V++)if(R[V].isOutputPass===!0){Bt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(ot)},this.getViewport=function(R){return R.copy(pt)},this.setViewport=function(R,V,Z,X){R.isVector4?pt.set(R.x,R.y,R.z,R.w):pt.set(R,V,Z,X),S.viewport(ot.copy(pt).multiplyScalar(st).round())},this.getScissor=function(R){return R.copy(jt)},this.setScissor=function(R,V,Z,X){R.isVector4?jt.set(R.x,R.y,R.z,R.w):jt.set(R,V,Z,X),S.scissor(Ft.copy(jt).multiplyScalar(st).round())},this.getScissorTest=function(){return Oe},this.setScissorTest=function(R){S.setScissorTest(Oe=R)},this.setOpaqueSort=function(R){Tt=R},this.setTransparentSort=function(R){qt=R},this.getClearColor=function(R){return R.copy(Jt.getClearColor())},this.setClearColor=function(){Jt.setClearColor(...arguments)},this.getClearAlpha=function(){return Jt.getClearAlpha()},this.setClearAlpha=function(){Jt.setClearAlpha(...arguments)},this.clear=function(R=!0,V=!0,Z=!0){let X=0;if(R){let Y=!1;if(at!==null){let bt=at.texture.format;Y=g.has(bt)}if(Y){let bt=at.texture.type,wt=d.has(bt),_t=Jt.getClearColor(),Rt=Jt.getClearAlpha(),Lt=_t.r,Qt=_t.g,ae=_t.b;wt?(_[0]=Lt,_[1]=Qt,_[2]=ae,_[3]=Rt,I.clearBufferuiv(I.COLOR,0,_)):(E[0]=Lt,E[1]=Qt,E[2]=ae,E[3]=Rt,I.clearBufferiv(I.COLOR,0,E))}else X|=I.COLOR_BUFFER_BIT}V&&(X|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(X|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&I.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),B=R},this.dispose=function(){e.removeEventListener("webglcontextlost",Ee,!1),e.removeEventListener("webglcontextrestored",me,!1),e.removeEventListener("webglcontextcreationerror",Ai,!1),Jt.dispose(),gt.dispose(),mt.dispose(),k.dispose(),it.dispose(),tt.dispose(),Mt.dispose(),ht.dispose(),ct.dispose(),Pt.dispose(),Pt.removeEventListener("sessionstart",Uh),Pt.removeEventListener("sessionend",Fh),qn.stop()};function Ee(R){R.preventDefault(),Gc("WebGLRenderer: Context Lost."),U=!0}function me(){Gc("WebGLRenderer: Context Restored."),U=!1;let R=N.autoReset,V=Ht.enabled,Z=Ht.autoUpdate,X=Ht.needsUpdate,Y=Ht.type;Ot(),N.autoReset=R,Ht.enabled=V,Ht.autoUpdate=Z,Ht.needsUpdate=X,Ht.type=Y}function Ai(R){Vt("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Oi(R){let V=R.target;V.removeEventListener("dispose",Oi),Df(V)}function Df(R){Nf(R),k.remove(R)}function Nf(R){let V=k.get(R).programs;V!==void 0&&(V.forEach(function(Z){ct.releaseProgram(Z)}),R.isShaderMaterial&&ct.releaseShaderCache(R))}this.renderBufferDirect=function(R,V,Z,X,Y,bt){V===null&&(V=m);let wt=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,_t=Of(R,V,Z,X,Y);S.setMaterial(X,wt);let Rt=Z.index,Lt=1;if(X.wireframe===!0){if(Rt=j.getWireframeAttribute(Z),Rt===void 0)return;Lt=2}let Qt=Z.drawRange,ae=Z.attributes.position,Ct=Qt.start*Lt,ge=(Qt.start+Qt.count)*Lt;bt!==null&&(Ct=Math.max(Ct,bt.start*Lt),ge=Math.min(ge,(bt.start+bt.count)*Lt)),Rt!==null?(Ct=Math.max(Ct,0),ge=Math.min(ge,Rt.count)):ae!=null&&(Ct=Math.max(Ct,0),ge=Math.min(ge,ae.count));let He=ge-Ct;if(He<0||He===1/0)return;Mt.setup(Y,X,_t,Z,Rt);let Re,Me=vt;if(Rt!==null&&(Re=ut.get(Rt),Me=et,Me.setIndex(Re)),Y.isMesh)X.wireframe===!0?(S.setLineWidth(X.wireframeLinewidth*H()),Me.setMode(I.LINES)):Me.setMode(I.TRIANGLES);else if(Y.isLine){let Qe=X.linewidth;Qe===void 0&&(Qe=1),S.setLineWidth(Qe*H()),Y.isLineSegments?Me.setMode(I.LINES):Y.isLineLoop?Me.setMode(I.LINE_LOOP):Me.setMode(I.LINE_STRIP)}else Y.isPoints?Me.setMode(I.POINTS):Y.isSprite&&Me.setMode(I.TRIANGLES);if(Y.isBatchedMesh)if(lt.get("WEBGL_multi_draw"))Me.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let Qe=Y._multiDrawStarts,Et=Y._multiDrawCounts,ri=Y._multiDrawCount,fe=Rt?ut.get(Rt).bytesPerElement:1,_i=k.get(X).currentProgram.getUniforms();for(let Bi=0;Bi<ri;Bi++)_i.setValue(I,"_gl_DrawID",Bi),Me.render(Qe[Bi]/fe,Et[Bi])}else if(Y.isInstancedMesh)Me.renderInstances(Ct,He,Y.count);else if(Z.isInstancedBufferGeometry){let Qe=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Et=Math.min(Z.instanceCount,Qe);Me.renderInstances(Ct,He,Et)}else Me.render(Ct,He)};function Nh(R,V,Z,X){B!==null&&R.isNodeMaterial&&B.setObject(X,R),de===!0&&Nt.setState(R,Z,!1),R.transparent===!0&&R.side===we&&R.forceSinglePass===!1?(R.side=je,R.needsUpdate=!0,ra(R,V,X),R.side=Zi,R.needsUpdate=!0,ra(R,V,X),R.side=we):ra(R,V,X)}this.compile=function(R,V,Z=null){Z===null&&(Z=R),B!==null&&B.renderStart(R,V,Z),T=mt.get(Z),T.init(V),y.push(T),Z.traverseVisible(function(Y){Y.isLight&&Y.layers.test(V.layers)&&(T.pushLight(Y),Y.castShadow&&T.pushShadow(Y))}),R!==Z&&R.traverseVisible(function(Y){Y.isLight&&Y.layers.test(V.layers)&&(T.pushLight(Y),Y.castShadow&&T.pushShadow(Y))}),T.setupLights(),B!==null&&B.updateLights(T.state.lightsArray),_e=this.localClippingEnabled,de=Nt.init(this.clippingPlanes,_e),de===!0&&Nt.setGlobalState(this.clippingPlanes,V),B!==null&&Ht.render(T.state.shadowsArray,Z,V);let X=new Set;return R.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let bt=Y.material;if(bt)if(Array.isArray(bt))for(let wt=0;wt<bt.length;wt++){let _t=bt[wt];Nh(_t,Z,V,Y),X.add(_t)}else Nh(bt,Z,V,Y),X.add(bt)}),T=y.pop(),B!==null&&B.renderEnd(),X},this.compileAsync=function(R,V,Z=null){let X=this.compile(R,V,Z);return new Promise(Y=>{function bt(){if(X.forEach(function(wt){let Rt=k.get(wt).currentProgram;(Rt===void 0||Rt.isReady())&&X.delete(wt)}),X.size===0){Y(R);return}setTimeout(bt,10)}lt.get("KHR_parallel_shader_compile")!==null?bt():setTimeout(bt,10)})};let Fl=null;function Uf(R){Fl&&Fl(R)}function Uh(){qn.stop()}function Fh(){qn.start()}let qn=new Nd;qn.setAnimationLoop(Uf),typeof self<"u"&&qn.setContext(self),this.setAnimationLoop=function(R){Fl=R,Pt.setAnimationLoop(R),R===null?qn.stop():qn.start()},Pt.addEventListener("sessionstart",Uh),Pt.addEventListener("sessionend",Fh),this.render=function(R,V){if(V!==void 0&&V.isCamera!==!0){Vt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;B!==null&&B.renderStart(R,V);let Z=Pt.enabled===!0&&Pt.isPresenting===!0,X=A!==null&&(at===null||Z)&&A.begin(D,at);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),Pt.enabled===!0&&Pt.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(Pt.cameraAutoUpdate===!0&&Pt.updateCamera(V),V=Pt.getCamera()),R.isScene===!0&&R.onBeforeRender(D,R,V,at),T=mt.get(R,y.length),T.init(V),T.state.textureUnits=q.getTextureUnits(),y.push(T),re.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),ie.setFromProjectionMatrix(re,Li,V.reversedDepth),_e=this.localClippingEnabled,de=Nt.init(this.clippingPlanes,_e),M=gt.get(R,L.length),M.init(),L.push(M),Pt.enabled===!0&&Pt.isPresenting===!0){let wt=D.xr.getDepthSensingMesh();wt!==null&&Ol(wt,V,-1/0,D.sortObjects)}Ol(R,V,0,D.sortObjects),M.finish(),B!==null&&B.updateLights(T.state.lightsArray),D.sortObjects===!0&&M.sort(Tt,qt),C=Pt.enabled===!1||Pt.isPresenting===!1||Pt.hasDepthSensing()===!1,C&&Jt.addToRenderList(M,R),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),de===!0&&Nt.beginShadows();let Y=T.state.shadowsArray;if(Ht.render(Y,R,V),de===!0&&Nt.endShadows(),(X&&A.hasRenderPass())===!1){let wt=M.opaque,_t=M.transmissive;if(T.setupLights(),V.isArrayCamera){let Rt=V.cameras;if(_t.length>0)for(let Lt=0,Qt=Rt.length;Lt<Qt;Lt++){let ae=Rt[Lt];Bh(wt,_t,R,ae)}C&&Jt.render(R);for(let Lt=0,Qt=Rt.length;Lt<Qt;Lt++){let ae=Rt[Lt];Oh(M,R,ae,ae.viewport)}}else _t.length>0&&Bh(wt,_t,R,V),C&&Jt.render(R),Oh(M,R,V)}at!==null&&K===0&&(q.updateMultisampleRenderTarget(at),q.updateRenderTargetMipmap(at)),X&&A.end(D),R.isScene===!0&&R.onAfterRender(D,R,V),Mt.resetDefaultState(),J=-1,nt=null,y.pop(),y.length>0?(T=y[y.length-1],q.setTextureUnits(T.state.textureUnits),de===!0&&Nt.setGlobalState(D.clippingPlanes,T.state.camera)):T=null,L.pop(),L.length>0?M=L[L.length-1]:M=null,B!==null&&B.renderEnd()};function Ol(R,V,Z,X){if(R.visible===!1)return;if(R.layers.test(V.layers)){if(R.isGroup)Z=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(V);else if(R.isLightProbeGrid)T.pushLightProbeGrid(R);else if(R.isLight)T.pushLight(R),R.castShadow&&T.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||R.intersectsFrustum(ie)){X&&w.setFromMatrixPosition(R.matrixWorld).applyMatrix4(re);let wt=tt.update(R),_t=R.material;_t.visible&&M.push(R,wt,_t,Z,w.z,null,V)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||R.intersectsFrustum(ie))){let wt=tt.update(R),_t=R.material;if(X&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),w.copy(R.boundingSphere.center)):(wt.boundingSphere===null&&wt.computeBoundingSphere(),w.copy(wt.boundingSphere.center)),w.applyMatrix4(R.matrixWorld).applyMatrix4(re)),Array.isArray(_t)){let Rt=wt.groups;for(let Lt=0,Qt=Rt.length;Lt<Qt;Lt++){let ae=Rt[Lt],Ct=_t[ae.materialIndex];Ct&&Ct.visible&&M.push(R,wt,Ct,Z,w.z,ae,V)}}else _t.visible&&M.push(R,wt,_t,Z,w.z,null,V)}}let bt=R.children;for(let wt=0,_t=bt.length;wt<_t;wt++)Ol(bt[wt],V,Z,X)}function Oh(R,V,Z,X){let{opaque:Y,transmissive:bt,transparent:wt}=R;T.setupLightsView(Z),de===!0&&Nt.setGlobalState(D.clippingPlanes,Z),X&&S.viewport(ot.copy(X)),Y.length>0&&sa(Y,V,Z),bt.length>0&&sa(bt,V,Z),wt.length>0&&sa(wt,V,Z),S.buffers.depth.setTest(!0),S.buffers.depth.setMask(!0),S.buffers.color.setMask(!0),S.setPolygonOffset(!1)}function Bh(R,V,Z,X){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[X.id]===void 0){let Ct=lt.has("EXT_color_buffer_half_float")||lt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[X.id]=new Le(1,1,{generateMipmaps:!0,type:Ct?ci:xi,minFilter:Ki,samples:Math.max(4,P.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:he.workingColorSpace})}let bt=T.state.transmissionRenderTarget[X.id],wt=X.viewport||ot;bt.setSize(wt.z*D.transmissionResolutionScale,wt.w*D.transmissionResolutionScale);let _t=D.getRenderTarget(),Rt=D.getActiveCubeFace(),Lt=D.getActiveMipmapLevel();D.setRenderTarget(bt),D.getClearColor(ye),se=D.getClearAlpha(),se<1&&D.setClearColor(16777215,.5),D.clear(),C&&Jt.render(Z);let Qt=D.toneMapping;D.toneMapping=Di;let ae=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),T.setupLightsView(X),de===!0&&Nt.setGlobalState(D.clippingPlanes,X),sa(R,Z,X),q.updateMultisampleRenderTarget(bt),q.updateRenderTargetMipmap(bt),lt.has("WEBGL_multisampled_render_to_texture")===!1){let Ct=!1;for(let ge=0,He=V.length;ge<He;ge++){let Re=V[ge],{object:Me,geometry:Qe,material:Et,group:ri}=Re;if(Et.side===we&&Me.layers.test(X.layers)){let fe=Et.side;Et.side=je,Et.needsUpdate=!0,zh(Me,Z,X,Qe,Et,ri),Et.side=fe,Et.needsUpdate=!0,Ct=!0}}Ct===!0&&(q.updateMultisampleRenderTarget(bt),q.updateRenderTargetMipmap(bt))}D.setRenderTarget(_t,Rt,Lt),D.setClearColor(ye,se),ae!==void 0&&(X.viewport=ae),D.toneMapping=Qt}function sa(R,V,Z){let X=V.isScene===!0?V.overrideMaterial:null;for(let Y=0,bt=R.length;Y<bt;Y++){let wt=R[Y],{object:_t,geometry:Rt,group:Lt}=wt,Qt=wt.material;Qt.allowOverride===!0&&X!==null&&(Qt=X),_t.layers.test(Z.layers)&&zh(_t,V,Z,Rt,Qt,Lt)}}function zh(R,V,Z,X,Y,bt){B!==null&&Y.isNodeMaterial&&B.setObject(R,Y),R.onBeforeRender(D,V,Z,X,Y,bt),R.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),Y.onBeforeRender(D,V,Z,X,R,bt),Y.transparent===!0&&Y.side===we&&Y.forceSinglePass===!1?(Y.side=je,Y.needsUpdate=!0,D.renderBufferDirect(Z,V,X,Y,R,bt),Y.side=Zi,Y.needsUpdate=!0,D.renderBufferDirect(Z,V,X,Y,R,bt),Y.side=we):D.renderBufferDirect(Z,V,X,Y,R,bt),R.onAfterRender(D,V,Z,X,Y,bt)}function ra(R,V,Z){V.isScene!==!0&&(V=m);let X=k.get(R),Y=T.state.lights,bt=T.state.shadowsArray,wt=Y.state.version,_t=ct.getParameters(R,Y.state,bt,V,Z,T.state.lightProbeGridArray),Rt=ct.getProgramCacheKey(_t),Lt=X.programs;X.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?V.environment:null,X.fog=V.fog;let Qt=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;X.envMap=it.get(R.envMap||X.environment,Qt),X.envMapRotation=X.environment!==null&&R.envMap===null?V.environmentRotation:R.envMapRotation,Lt===void 0&&(R.addEventListener("dispose",Oi),Lt=new Map,X.programs=Lt);let ae=Lt.get(Rt);if(ae!==void 0){if(X.currentProgram===ae&&X.lightsStateVersion===wt)return Hh(R,_t),ae}else _t.uniforms=ct.getUniforms(R),B!==null&&R.isNodeMaterial&&B.build(R,Z,_t),R.onBeforeCompile(_t,D),ae=ct.acquireProgram(_t,Rt),Lt.set(Rt,ae),X.uniforms=_t.uniforms;let Ct=X.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Ct.clippingPlanes=Nt.uniform),Hh(R,_t),X.needsLights=zf(R),X.lightsStateVersion=wt,X.needsLights&&(Ct.ambientLightColor.value=Y.state.ambient,Ct.lightProbe.value=Y.state.probe,Ct.sunLights.value=Y.state.sun,Ct.sunLightShadows.value=Y.state.sunShadow,Ct.directionalLights.value=Y.state.directional,Ct.directionalLightShadows.value=Y.state.directionalShadow,Ct.spotLights.value=Y.state.spot,Ct.spotLightShadows.value=Y.state.spotShadow,Ct.rectAreaLights.value=Y.state.rectArea,Ct.ltc_1.value=Y.state.rectAreaLTC1,Ct.ltc_2.value=Y.state.rectAreaLTC2,Ct.pointLights.value=Y.state.point,Ct.pointLightShadows.value=Y.state.pointShadow,Ct.hemisphereLights.value=Y.state.hemi,Ct.sunShadowMatrix.value=Y.state.sunShadowMatrix,Ct.sunShadowCascade.value=Y.state.sunShadowCascade,Ct.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Ct.spotLightMatrix.value=Y.state.spotLightMatrix,Ct.spotLightMap.value=Y.state.spotLightMap,Ct.pointShadowMatrix.value=Y.state.pointShadowMatrix),X.lightProbeGrid=T.state.lightProbeGridArray.length>0,X.currentProgram=ae,X.uniformsList=null,ae}function kh(R){if(R.uniformsList===null){let V=R.currentProgram.getUniforms();R.uniformsList=Xs.seqWithValue(V.seq,R.uniforms)}return R.uniformsList}function Hh(R,V){let Z=k.get(R);Z.outputColorSpace=V.outputColorSpace,Z.batching=V.batching,Z.batchingColor=V.batchingColor,Z.instancing=V.instancing,Z.instancingColor=V.instancingColor,Z.instancingMorph=V.instancingMorph,Z.skinning=V.skinning,Z.morphTargets=V.morphTargets,Z.morphNormals=V.morphNormals,Z.morphColors=V.morphColors,Z.morphTargetsCount=V.morphTargetsCount,Z.numClippingPlanes=V.numClippingPlanes,Z.numIntersection=V.numClipIntersection,Z.vertexAlphas=V.vertexAlphas,Z.vertexTangents=V.vertexTangents,Z.toneMapping=V.toneMapping}function Ff(R,V){if(R.length===0)return null;if(R.length===1)return R[0].texture!==null?R[0]:null;b.setFromMatrixPosition(V.matrixWorld);for(let Z=0,X=R.length;Z<X;Z++){let Y=R[Z];if(Y.texture!==null&&Y.boundingBox.containsPoint(b))return Y}return null}function Of(R,V,Z,X,Y){V.isScene!==!0&&(V=m),q.resetTextureUnits();let bt=V.fog,wt=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?V.environment:null,_t=at===null?D.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:he.workingColorSpace,Rt=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Lt=it.get(X.envMap||wt,Rt),Qt=X.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,ae=!!Z.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ct=!!Z.morphAttributes.position,ge=!!Z.morphAttributes.normal,He=!!Z.morphAttributes.color,Re=Di;X.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(Re=D.toneMapping);let Me=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Qe=Me!==void 0?Me.length:0,Et=k.get(X),ri=T.state.lights;if(de===!0&&(_e===!0||R!==nt)){let Te=R===nt&&X.id===J;Nt.setState(X,R,Te)}let fe=!1;X.version===Et.__version?(Et.needsLights&&Et.lightsStateVersion!==ri.state.version||Et.outputColorSpace!==_t||Y.isBatchedMesh&&Et.batching===!1||!Y.isBatchedMesh&&Et.batching===!0||Y.isBatchedMesh&&Et.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Et.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Et.instancing===!1||!Y.isInstancedMesh&&Et.instancing===!0||Y.isSkinnedMesh&&Et.skinning===!1||!Y.isSkinnedMesh&&Et.skinning===!0||Y.isInstancedMesh&&Et.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Et.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Et.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Et.instancingMorph===!1&&Y.morphTexture!==null||Et.envMap!==Lt||X.fog===!0&&Et.fog!==bt||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==Nt.numPlanes||Et.numIntersection!==Nt.numIntersection)||Et.vertexAlphas!==Qt||Et.vertexTangents!==ae||Et.morphTargets!==Ct||Et.morphNormals!==ge||Et.morphColors!==He||Et.toneMapping!==Re||Et.morphTargetsCount!==Qe||!!Et.lightProbeGrid!=T.state.lightProbeGridArray.length>0)&&(fe=!0):(fe=!0,Et.__version=X.version);let _i=Et.currentProgram;fe===!0&&(_i=ra(X,V,Y),B&&X.isNodeMaterial&&B.onUpdateProgram(X,_i,Et));let Bi=!1,Mn=!1,fs=!1,be=_i.getUniforms(),Be=Et.uniforms;if(S.useProgram(_i.program)&&(Bi=!0,Mn=!0,fs=!0),X.id!==J&&(J=X.id,Mn=!0),Et.needsLights){let Te=Ff(T.state.lightProbeGridArray,Y);Et.lightProbeGrid!==Te&&(Et.lightProbeGrid=Te,Mn=!0)}if(Bi||nt!==R){S.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),be.setValue(I,"projectionMatrix",R.projectionMatrix),be.setValue(I,"viewMatrix",R.matrixWorldInverse);let En=be.map.cameraPosition;En!==void 0&&En.setValue(I,Se.setFromMatrixPosition(R.matrixWorld)),P.logarithmicDepthBuffer&&be.setValue(I,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&be.setValue(I,"isOrthographic",R.isOrthographicCamera===!0),nt!==R&&(nt=R,Mn=!0,fs=!0)}if(Et.needsLights&&(ri.state.sunShadowMap.length>0&&be.setValue(I,"sunShadowMap",ri.state.sunShadowMap,q),ri.state.directionalShadowMap.length>0&&be.setValue(I,"directionalShadowMap",ri.state.directionalShadowMap,q),ri.state.spotShadowMap.length>0&&be.setValue(I,"spotShadowMap",ri.state.spotShadowMap,q),ri.state.pointShadowMap.length>0&&be.setValue(I,"pointShadowMap",ri.state.pointShadowMap,q)),Y.isSkinnedMesh){be.setOptional(I,Y,"bindMatrix"),be.setOptional(I,Y,"bindMatrixInverse");let Te=Y.skeleton;Te&&(Te.boneTexture===null&&Te.computeBoneTexture(),be.setValue(I,"boneTexture",Te.boneTexture,q))}Y.isBatchedMesh&&(be.setOptional(I,Y,"batchingTexture"),be.setValue(I,"batchingTexture",Y._matricesTexture,q),be.setOptional(I,Y,"batchingIdTexture"),be.setValue(I,"batchingIdTexture",Y._indirectTexture,q),be.setOptional(I,Y,"batchingColorTexture"),Y._colorsTexture!==null&&be.setValue(I,"batchingColorTexture",Y._colorsTexture,q));let Sn=Z.morphAttributes;if((Sn.position!==void 0||Sn.normal!==void 0||Sn.color!==void 0)&&W.update(Y,Z,_i),(Mn||Et.receiveShadow!==Y.receiveShadow)&&(Et.receiveShadow=Y.receiveShadow,be.setValue(I,"receiveShadow",Y.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&V.environment!==null&&(Be.envMapIntensity.value=V.environmentIntensity),Be.dfgLUT!==void 0&&(Be.dfgLUT.value=wx()),Mn){if(be.setValue(I,"toneMappingExposure",D.toneMappingExposure),Et.needsLights&&Bf(Be,fs),bt&&X.fog===!0&&At.refreshFogUniforms(Be,bt),At.refreshMaterialUniforms(Be,X,st,Q,T.state.transmissionRenderTarget[R.id]),Et.needsLights&&Et.lightProbeGrid){let Te=Et.lightProbeGrid;Be.probesSH.value=Te.texture,Be.probesMin.value.copy(Te.boundingBox.min),Be.probesMax.value.copy(Te.boundingBox.max),Be.probesResolution.value.copy(Te.resolution)}Xs.upload(I,kh(Et),Be,q)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Xs.upload(I,kh(Et),Be,q),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&be.setValue(I,"center",Y.center),be.setValue(I,"modelViewMatrix",Y.modelViewMatrix),be.setValue(I,"normalMatrix",Y.normalMatrix),be.setValue(I,"modelMatrix",Y.matrixWorld),X.uniformsGroups!==void 0){let Te=X.uniformsGroups;for(let En=0,ps=Te.length;En<ps;En++){let Gh=Te[En];ht.update(Gh,_i),ht.bind(Gh,_i)}}return _i}function Bf(R,V){R.ambientLightColor.needsUpdate=V,R.lightProbe.needsUpdate=V,R.sunLights.needsUpdate=V,R.sunLightShadows.needsUpdate=V,R.directionalLights.needsUpdate=V,R.directionalLightShadows.needsUpdate=V,R.pointLights.needsUpdate=V,R.pointLightShadows.needsUpdate=V,R.spotLights.needsUpdate=V,R.spotLightShadows.needsUpdate=V,R.rectAreaLights.needsUpdate=V,R.hemisphereLights.needsUpdate=V}function zf(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return K},this.getRenderTarget=function(){return at},this.setRenderTargetTextures=function(R,V,Z){let X=k.get(R);X.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),k.get(R.texture).__webglTexture=V,k.get(R.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:Z,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,V){let Z=k.get(R);Z.__webglFramebuffer=V,Z.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(R,V=0,Z=0){at=R,$=V,K=Z;let X=null,Y=!1,bt=!1;if(R){let _t=k.get(R);if(_t.__useDefaultFramebuffer!==void 0){S.bindFramebuffer(I.FRAMEBUFFER,_t.__webglFramebuffer),ot.copy(R.viewport),Ft.copy(R.scissor),It=R.scissorTest,S.viewport(ot),S.scissor(Ft),S.setScissorTest(It),J=-1;return}else if(_t.__webglFramebuffer===void 0)q.setupRenderTarget(R);else if(_t.__hasExternalTextures)q.rebindTextures(R,k.get(R.texture).__webglTexture,k.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Qt=R.depthTexture;if(_t.__boundDepthTexture!==Qt){if(Qt!==null&&k.has(Qt)&&(R.width!==Qt.image.width||R.height!==Qt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");q.setupDepthRenderbuffer(R)}}let Rt=R.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(bt=!0);let Lt=k.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Lt[V])?X=Lt[V][Z]:X=Lt[V],Y=!0):R.samples>0&&q.useMultisampledRTT(R)===!1?X=k.get(R).__webglMultisampledFramebuffer:Array.isArray(Lt)?X=Lt[Z]:X=Lt,ot.copy(R.viewport),Ft.copy(R.scissor),It=R.scissorTest}else ot.copy(pt).multiplyScalar(st).floor(),Ft.copy(jt).multiplyScalar(st).floor(),It=Oe;if(Z!==0&&(X=G),S.bindFramebuffer(I.FRAMEBUFFER,X)&&S.drawBuffers(R,X),S.viewport(ot),S.scissor(Ft),S.setScissorTest(It),Y){let _t=k.get(R.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+V,_t.__webglTexture,Z)}else if(bt){let _t=V;for(let Rt=0;Rt<R.textures.length;Rt++){let Lt=k.get(R.textures[Rt]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Rt,Lt.__webglTexture,Z,_t)}}else if(R!==null&&Z!==0){let _t=k.get(R.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,_t.__webglTexture,Z)}J=-1};function Vh(R){let V=k.get(R);return(V.__readFormat!==R.format||V.__readType!==R.type)&&(V.__readFormat=R.format,V.__readType=R.type,V.__formatReadable=P.textureFormatReadable(R.format),V.__typeReadable=P.textureTypeReadable(R.type)),V}this.readRenderTargetPixels=function(R,V,Z,X,Y,bt,wt,_t=0){if(!(R&&R.isWebGLRenderTarget)){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=k.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&wt!==void 0&&(Rt=Rt[wt]),Rt){S.bindFramebuffer(I.FRAMEBUFFER,Rt);try{let Lt=R.textures[_t],Qt=Lt.format,ae=Lt.type;R.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+_t);let Ct=Vh(Lt);if(Ct.__formatReadable===!1){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ct.__typeReadable===!1){Vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=R.width-X&&Z>=0&&Z<=R.height-Y&&I.readPixels(V,Z,X,Y,xt.convert(Qt),xt.convert(ae),bt)}finally{let Lt=at!==null?k.get(at).__webglFramebuffer:null;S.bindFramebuffer(I.FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(R,V,Z,X,Y,bt,wt,_t=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=k.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&wt!==void 0&&(Rt=Rt[wt]),Rt)if(V>=0&&V<=R.width-X&&Z>=0&&Z<=R.height-Y){S.bindFramebuffer(I.FRAMEBUFFER,Rt);let Lt=R.textures[_t],Qt=Lt.format,ae=Lt.type;R.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+_t);let Ct=Vh(Lt);if(Ct.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ct.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ge=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,ge),I.bufferData(I.PIXEL_PACK_BUFFER,bt.byteLength,I.STREAM_READ),I.readPixels(V,Z,X,Y,xt.convert(Qt),xt.convert(ae),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);let He=at!==null?k.get(at).__webglFramebuffer:null;S.bindFramebuffer(I.FRAMEBUFFER,He);let Re=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await od(I,Re,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,ge),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,bt),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(ge),I.deleteSync(Re),bt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,V=null,Z=0){let X=Math.pow(2,-Z),Y=Math.floor(R.image.width*X),bt=Math.floor(R.image.height*X),wt=V!==null?V.x:0,_t=V!==null?V.y:0;q.setTexture2D(R,0),I.copyTexSubImage2D(I.TEXTURE_2D,Z,0,0,wt,_t,Y,bt),S.unbindTexture()},this.copyTextureToTexture=function(R,V,Z=null,X=null,Y=0,bt=0){let wt,_t,Rt,Lt,Qt,ae,Ct,ge,He,Re=R.isCompressedTexture?R.mipmaps[bt]:R.image;if(Z!==null)wt=Z.max.x-Z.min.x,_t=Z.max.y-Z.min.y,Rt=Z.isBox3?Z.max.z-Z.min.z:1,Lt=Z.min.x,Qt=Z.min.y,ae=Z.isBox3?Z.min.z:0;else{let Be=Math.pow(2,-Y);wt=Math.floor(Re.width*Be),_t=Math.floor(Re.height*Be),R.isDataArrayTexture?Rt=Re.depth:R.isData3DTexture?Rt=Math.floor(Re.depth*Be):Rt=1,Lt=0,Qt=0,ae=0}X!==null?(Ct=X.x,ge=X.y,He=X.z):(Ct=0,ge=0,He=0);let Me=xt.convert(V.format),Qe=xt.convert(V.type),Et;V.isData3DTexture?(q.setTexture3D(V,0),Et=I.TEXTURE_3D):V.isDataArrayTexture||V.isCompressedArrayTexture?(q.setTexture2DArray(V,0),Et=I.TEXTURE_2D_ARRAY):(q.setTexture2D(V,0),Et=I.TEXTURE_2D),S.activeTexture(I.TEXTURE0),S.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,V.flipY),S.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),S.pixelStorei(I.UNPACK_ALIGNMENT,V.unpackAlignment);let ri=S.getParameter(I.UNPACK_ROW_LENGTH),fe=S.getParameter(I.UNPACK_IMAGE_HEIGHT),_i=S.getParameter(I.UNPACK_SKIP_PIXELS),Bi=S.getParameter(I.UNPACK_SKIP_ROWS),Mn=S.getParameter(I.UNPACK_SKIP_IMAGES);S.pixelStorei(I.UNPACK_ROW_LENGTH,Re.width),S.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Re.height),S.pixelStorei(I.UNPACK_SKIP_PIXELS,Lt),S.pixelStorei(I.UNPACK_SKIP_ROWS,Qt),S.pixelStorei(I.UNPACK_SKIP_IMAGES,ae);let fs=R.isDataArrayTexture||R.isData3DTexture,be=V.isDataArrayTexture||V.isData3DTexture;if(R.isDepthTexture){let Be=k.get(R),Sn=k.get(V),Te=k.get(Be.__renderTarget),En=k.get(Sn.__renderTarget);S.bindFramebuffer(I.READ_FRAMEBUFFER,Te.__webglFramebuffer),S.bindFramebuffer(I.DRAW_FRAMEBUFFER,En.__webglFramebuffer);for(let ps=0;ps<Rt;ps++)fs&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,k.get(R).__webglTexture,Y,ae+ps),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,k.get(V).__webglTexture,bt,He+ps)),I.blitFramebuffer(Lt,Qt,wt,_t,Ct,ge,wt,_t,I.DEPTH_BUFFER_BIT,I.NEAREST);S.bindFramebuffer(I.READ_FRAMEBUFFER,null),S.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(Y!==0||R.isRenderTargetTexture||k.has(R)){let Be=k.get(R),Sn=k.get(V);S.bindFramebuffer(I.READ_FRAMEBUFFER,O),S.bindFramebuffer(I.DRAW_FRAMEBUFFER,z);for(let Te=0;Te<Rt;Te++)fs?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Be.__webglTexture,Y,ae+Te):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Be.__webglTexture,Y),be?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Sn.__webglTexture,bt,He+Te):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Sn.__webglTexture,bt),Y!==0?I.blitFramebuffer(Lt,Qt,wt,_t,Ct,ge,wt,_t,I.COLOR_BUFFER_BIT,I.NEAREST):be?I.copyTexSubImage3D(Et,bt,Ct,ge,He+Te,Lt,Qt,wt,_t):I.copyTexSubImage2D(Et,bt,Ct,ge,Lt,Qt,wt,_t);S.bindFramebuffer(I.READ_FRAMEBUFFER,null),S.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else be?R.isDataTexture||R.isData3DTexture?I.texSubImage3D(Et,bt,Ct,ge,He,wt,_t,Rt,Me,Qe,Re.data):V.isCompressedArrayTexture?I.compressedTexSubImage3D(Et,bt,Ct,ge,He,wt,_t,Rt,Me,Re.data):I.texSubImage3D(Et,bt,Ct,ge,He,wt,_t,Rt,Me,Qe,Re):R.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,bt,Ct,ge,wt,_t,Me,Qe,Re.data):R.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,bt,Ct,ge,Re.width,Re.height,Me,Re.data):I.texSubImage2D(I.TEXTURE_2D,bt,Ct,ge,wt,_t,Me,Qe,Re);S.pixelStorei(I.UNPACK_ROW_LENGTH,ri),S.pixelStorei(I.UNPACK_IMAGE_HEIGHT,fe),S.pixelStorei(I.UNPACK_SKIP_PIXELS,_i),S.pixelStorei(I.UNPACK_SKIP_ROWS,Bi),S.pixelStorei(I.UNPACK_SKIP_IMAGES,Mn),bt===0&&V.generateMipmaps&&I.generateMipmap(Et),S.unbindTexture()},this.initRenderTarget=function(R){k.get(R).__webglFramebuffer===void 0&&q.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?q.setTextureCube(R,0):R.isData3DTexture?q.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?q.setTexture2DArray(R,0):q.setTexture2D(R,0),S.unbindTexture()},this.resetState=function(){$=0,K=0,at=null,S.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Li}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=he._getDrawingBufferColorSpace(t),e.unpackColorSpace=he._getUnpackColorSpace()}}});var Ax,Zs,$s,Hd=ai(()=>{tn();Ax=Math.PI*2,Zs=class{constructor(){this.p=[],this.n=[],this.a=[],this.b=[],this.r=[],this.s=[],this.w=[],this.i=[],this.uv=[]}superficie(t,e){let{nu:i=16,nv:n=10,u0:r=0,u1:a=Ax,v0:o=0,v1:l=1}=e,c=this.p.length/3,h=new dt(e.color),f=new dt(e.otro==null?e.color:e.otro),u=new F,p=new F,v=new F,x=new F,g=new F,d=.001;for(let E=0;E<=n;E++)for(let b=0;b<=i;b++){let M=r+(a-r)*b/i,T=o+(l-o)*E/n;if(t(M,T,u),t(M+d,T,p),t(M-d,T,g),p.sub(g),t(M,Math.min(1,T+d),v),t(M,Math.max(0,T-d),g),v.sub(g),x.crossVectors(p,v),x.lengthSq()<1e-18){let D=Math.min(.996,Math.max(.004,T));t(M+d,D,p),t(M-d,D,g),p.sub(g),t(M,D+d,v),t(M,D-d,g),v.sub(g),x.crossVectors(p,v)}x.normalize(),e.voltea&&x.negate(),this.p.push(u.x,u.y,u.z),this.n.push(x.x,x.y,x.z),this.a.push(h.r,h.g,h.b),this.b.push(f.r,f.g,f.b),this.r.push(e.raya?e.raya(M,T,u):.25,e.ropa||0,e.brillo||0),this.uv.push(b/i,E/n);let L=e.pesos?e.pesos(u,T):[[e.hueso,1]],y=[0,0,0,0],A=[0,0,0,0];L.forEach((D,U)=>{y[U]=D[0],A[U]=D[1]}),this.s.push(...y),this.w.push(...A)}let _=i+1;for(let E=0;E<n;E++)for(let b=0;b<i;b++){let M=c+E*_+b,T=M+1,L=M+_,y=L+1;e.voltea?this.i.push(M,L,T,T,L,y):this.i.push(M,T,L,T,y,L)}return this}elipsoide(t,e,i){return this.superficie((n,r,a)=>{let o=r*Math.PI,l=Math.sin(o);a.set(t[0]+e[0]*l*Math.sin(n),t[1]+e[1]*Math.cos(o),t[2]+e[2]*l*Math.cos(n))},Object.assign({nu:16,nv:10},i,{voltea:!0}))}tubo(t,e){let i=t.length-1,n=(a,o,l,c,h)=>.5*(2*o+(-a+l)*h+(2*a-5*o+4*l-c)*h*h+(-a+3*o-3*l+c)*h*h*h),r=(a,o,l)=>{let c=Math.min(.99999,Math.max(0,o))*i,h=Math.floor(c),f=c-h,u=M=>t[Math.max(0,Math.min(i,M))],p=u(h-1),v=u(h),x=u(h+1),g=u(h+2),d=M=>n(M(p),M(v),M(x),M(g),f),_=e.onda?1+e.onda(a,o):1,E=Math.max(0,d(M=>M.rx))*_,b=Math.max(0,d(M=>M.rz==null?M.rx:M.rz))*_;l.set(d(M=>M.p[0])+E*Math.sin(a),d(M=>M.p[1]),d(M=>M.p[2])+b*Math.cos(a))};return e.fn&&e.fn(r),this.superficie(r,Object.assign({nu:16,nv:i*3},e,{voltea:!0}))}caja(t,e,i){let n=(a,o)=>Math.sign(a)*Math.pow(Math.abs(a),o),r=i.filo||.35;return this.superficie((a,o,l)=>{let c=o*Math.PI,h=Math.sin(c);l.set(t[0]+e[0]*n(h,r)*n(Math.sin(a),r),t[1]+e[1]*n(Math.cos(c),r),t[2]+e[2]*n(h,r)*n(Math.cos(a),r))},Object.assign({nu:16,nv:10},i,{voltea:!0}))}geometria(){let t=new xe,e=(i,n,r,a=Float32Array)=>t.setAttribute(i,new ze(new a(n),r));return e("position",this.p,3),e("normal",this.n,3),e("aA",this.a,3),e("aB",this.b,3),e("aR",this.r,3),e("uv",this.uv,2),e("skinIndex",this.s,4,Uint16Array),e("skinWeight",this.w,4),t.setIndex(this.i),t}},$s=(s,t,e,i,n)=>{let r=Math.min(1,Math.max(0,(t-s)/(t-e))),a=r*r*(3-2*r);return[[i,1-a],[n,a]]}});function ft(s,t){let e=t?t.slice():new Array(gn).fill(0);if(!t)for(let i in Vd)e[Ae[i]]=Vd[i];for(let i in s){let n=s[i];i!=="car"&&(Array.isArray(n)?n.forEach((r,a)=>{e[Ae[i+a]]=r}):e[Ae[i]]=n)}return e.car=s.car==null?t?t.car:1:s.car,e}function gh(s,t,e){if(t<=e[0][0])return le(s[e[0][1]]);for(let i=1;i<e.length;i++)if(t<=e[i][0]){let n=e[i-1],r=e[i],a=(t-n[0])/Math.max(1,r[0]-n[0]);return vh(s[n[1]],s[r[1]],a)}return le(s[e[e.length-1][1]])}function le(s){for(let t=0;t<gn;t++)Js[t]=s[t];return Js.car=s.car,Js}function vh(s,t,e){for(let i=0;i<gn;i++)Js[i]=s[i]+(t[i]-s[i])*e;return Js.car=e>.5?t.car:s.car,Js}function qd(s,t,e,i,n,r){let a=Px[s.id],o=s.t,l=s.y<=0,c,h=26,f=Math.sin(r*3.1+(s.id==="payaso"?1.4:0))*.5+.5;switch(s.e){case"libre":{if(e.fase==="entrada"&&e.tf<e.entrada-50){c=le(a.entra),h=9;break}if(e.fase==="fin"||e.fase==="ko"&&e.tf>70){c=le(a.victoria),h=7;break}if(l)if(Math.abs(s.vx)>.8){let u=Math.sin(r*11*Math.sign(s.vx*s.mira))*.5+.5;c=vh(a.camina1,a.camina2,u),h=20}else c=vh(a.quieto,a.quieto2,f),h=15;else{let u=s.vx*s.mira;u>3.2?c=le(a.avanza):u<-3.2?c=le(a.retro):s.vy>2?c=le(a.sube):s.vy<-5?c=le(a.baja):(c=le(a.flota),c[0]+=(f-.5)*6),h=12}break}case"guardia":case"bloquea":c=le(a.guardia),s.e==="bloquea"&&(c[0]-=10*Math.max(0,1-o/8)),h=34;break;case"carga":c=le(a.carga),c[0]+=Math.sin(r*60)*1.4,c[3]+=Math.sin(r*47)*2,h=16;break;case"tira":{let u=s.mano?"A":"T";c=gh(a,o,[[0,"tira"+u+"0"],[2,"tira"+u+"0"],[5,"tira"+u+"1"],[9,"tira"+u+"1"],[16,"quieto"]]),h=46;break}case"golpe":{if(s.ata==="roce"){c=le(a.rodillazo),h=50;break}let u=Lx[s.ata],p=i.golpes[s.ata];c=gh(a,o,Ix(u[0],u[1],p,p.tipo==="lanza"?9:4)),h=48;break}case"embiste":o<6?(c=le(a.embistePre),h=40):(c=le(a.embiste),c[5]+=Math.atan2(-s.vy,Math.abs(s.vx))*57.3,h=40);break;case"atras":c=le(a.retro),h=34;break;case"tele":c=le(a.tele),h=40;break;case"dolor":c=le(s.ramo&1?a.dolor1:a.dolor2);{let u=Math.min(1,o/22);Dx(c,a.quieto,u*u*.7)}h=44;break;case"vuela":{let u=s.vy<-9?a.cae:s.rebotes?a.vuela2:a.vuela;c=le(u),h=24,s.fuerte&&s.y>.6&&(c[5]-=o*9%360);break}case"caido":c=gh(a,o,[[0,"caido"],[13,"caido"],[20,"levanta"],[26,"quieto"]]),h=22;break;case"ko":c=le(a.caido),h=22;break;case"roto":c=le(a.roto),c[2]+=Math.sin(r*6)*12,c[3]+=Math.cos(r*6)*10,h=12;break;case"rayo":{let u=n.rayo;c=o<u.ini?le(a.rayoPre):o<u.ini+u.act+4?le(a.rayo):le(a.quieto),o>=u.ini&&o<u.ini+u.act&&(c[0]+=Math.sin(r*70)*1.5,c[Ae.ba0]+=s.ang*57,c[Ae.ba2]+=s.ang*57,c[Ae.bt0]+=s.ang*57,c[Ae.bt2]+=s.ang*57),h=o<u.ini?14:44;break}case"duelo":c=le(a.rayo),c[0]+=Math.sin(r*70)*2.4,c[Ae.px]+=Math.sin(r*53)*.02,h=34;break;case"abajo":c=le(o<n.abajo.ini-2?a.abajoPre:o<n.abajo.ini+n.abajo.act+6?a.abajo:a.quieto),h=o<n.abajo.ini-2?16:40;break;case"arriba":{let u=n.arriba;if(o<u.ini)c=le(a.arribaPre),h=30;else if(o<=u.ini+u.act)if(s.id==="crupier")c=le(a.giro),c[6]+=(o-u.ini)*34%360,c.brinca=1,h=60;else{let p=Math.floor((o-u.ini)/3)%2;c=le(p?a.g1b:a.fb),c[Ae.ba0]+=Math.sin(o*2.3)*18,c[Ae.ba2]+=Math.sin(o*2.3)*18,c[Ae.bt0]+=Math.cos(o*1.9)*18,c[Ae.bt2]+=Math.cos(o*1.9)*18,c[Ae.ea]=p?1.6:1,c.car=4,h=60}else c=le(a.quieto),h=20;break}case"desp":c=le(o<n.desp.ini-4?a.despPre:a.desp),c[0]+=Math.sin(r*60)*2,h=o<n.desp.ini-4?9:40;break;case"defin":{let u=n.defin;c=le(o<u.ini?a.definPre:o<u.ini+u.act&&!s.toco?a.embiste:a.quieto),h=o<u.ini?11:40;break}case"rafaga":{let u=Math.floor(e.rafaga?e.rafaga.t/3:o/3)%4,p=s.id==="payaso"?u:(u+2)%4;c=le([a.g1b,a.g2b,a.g3b,a.ub][p]),c[Ae.pla]=0,c[Ae.hip]=.9,c[Ae.ea]=Math.min(1.1,c[Ae.ea]),c[Ae.et]=Math.min(1.1,c[Ae.et]),h=60;break}case"cine":c=Nx(a,s,t,e,r),h=c.v||20;break;default:c=le(a.quieto)}return e.fase==="ko"&&s.e==="libre"&&e.tf>70&&(h=7),{p:c,v:h}}function Dx(s,t,e){for(let i=0;i<gn;i++)s[i]+=(t[i]-s[i])*e}function Nx(s,t,e,i,n){let r=i.cine;if(!r)return le(s.quieto);let a=r.t,o=i.f[r.q]===t,l;return o?r.id==="crupier"?(l=le(a<16?s.ua:a<40?s.ub:a<128?s.chasquido:a<200||a<214?s.espalda:s.victoria),a>120&&a<128&&(l[Ae.bt2]+=20),l.v=a<40?44:12,a<40&&(l[Ae.pla]=1),l):(l=le(a<38?s.agarra:a<62?s.lanza:a<170?s.genki:a<214?s.genkiTira:s.victoria),l.v=a<62||a>168&&a<214?34:9,a>70&&a<170&&(l[0]+=Math.sin(n*50)*1.2),l):(l=le(a<20?s.dolor2:r.id==="payaso"&&a<40?s.dolor1:a<150?s.vuela:s.dolor1),l[Ae.pla]=0,l[Ae.hip]=.9,a>60&&a<205&&(l[5]=-20+Math.sin(n*2)*10),a>212&&(l[5]-=a*14%360),l.v=22,l)}var Gd,gn,Ae,Vd,Rx,Wd,Cx,Px,Ix,Lx,Js,Xd=ai(()=>{Gd=["inc","gir","lad","cab","cay","rot","yaw","rol","ba0","ba1","ba2","ba3","bt0","bt1","bt2","bt3","pa0","pa1","pa2","pa3","pt0","pt1","pt2","pt3","fa","ft","px","py","hip","pla","ea","et","da","dt"],gn=Gd.length,Ae=Object.fromEntries(Gd.map((s,t)=>[s,t])),Vd={pla:1,ea:1,et:1,yaw:-32};Rx={dolor1:ft({inc:-24,gir:12,cab:-30,ba:[30,30,60,20],bt:[10,40,40,30],pa:[34,6,-4,4],pt:[-8,8,-38,6],car:3,px:-.05,da:.6,dt:.6}),dolor2:ft({inc:46,gir:-8,cab:10,ba:[40,14,110,-20],bt:[50,10,120,-24],pa:[40,8,-6,4],pt:[4,8,-44,6],car:3,px:-.1,da:.2,dt:.2}),vuela:ft({rot:-66,inc:-24,cab:-24,ba:[70,40,100,30],bt:[40,50,76,40],pa:[46,14,20,8],pt:[22,16,-30,10],fa:1,ft:1,pla:0,hip:.55,car:3,da:.8,dt:.8}),vuela2:ft({rot:-110,inc:-10,cab:-30,ba:[110,30,150,20],bt:[140,40,160,20],pa:[20,14,-30,8],pt:[60,16,-10,10],fa:1,ft:1,pla:0,hip:.55,car:3,da:.8,dt:.8}),cae:ft({rot:64,inc:20,cab:-10,ba:[120,40,150,30],bt:[100,50,140,40],pa:[10,14,-30,8],pt:[40,16,-20,10],fa:1,ft:1,pla:0,hip:.7,car:3,da:.8,dt:.8}),caido:ft({rot:-88,inc:2,cab:0,ba:[18,60,24,60],bt:[10,60,20,60],pa:[12,10,-6,6],pt:[40,12,-40,8],fa:1,ft:1,pla:0,hip:.17,car:3,da:.8,dt:.8}),levanta:ft({inc:56,gir:0,cab:-36,ba:[60,8,40,4],bt:[20,30,40,10],pa:[86,10,-8,4],pt:[0,8,-88,4],ft:.5,car:1}),roto:ft({inc:24,gir:10,cab:34,lad:8,ba:[14,10,10,8],bt:[6,10,2,8],pa:[26,14,-12,6],pt:[8,16,-24,8],car:3,da:.7,dt:.7}),tele:ft({inc:8,ba:[60,0,130,-40],bt:[60,0,140,-50],pa:[20,4,-10,2],pt:[6,4,-20,2],car:1,pla:0,hip:.9})},Wd=Object.assign({},Rx,{quieto:ft({inc:8,gir:6,cab:0,ba:[44,12,104,-8],bt:[22,22,96,-18],pa:[30,8,-8,4],pt:[-10,14,-32,8],car:1}),quieto2:ft({inc:11,gir:9,cab:2,ba:[40,14,98,-8],bt:[18,24,90,-18],pa:[36,8,-10,4],pt:[-8,14,-38,8],car:1}),camina1:ft({inc:14,gir:-4,ba:[44,12,100,-6],bt:[26,20,94,-14],pa:[34,4,8,2],pt:[-22,6,-52,4],car:1}),camina2:ft({inc:14,gir:10,ba:[40,12,98,-6],bt:[30,20,98,-14],pa:[-16,4,-40,2],pt:[26,6,-2,4],car:1}),sube:ft({inc:-4,cab:-14,ba:[-16,26,-6,16],bt:[-28,28,-14,16],pa:[40,6,-30,4],pt:[-6,8,-24,4],fa:.8,ft:1,pla:0,hip:.9,car:1}),flota:ft({inc:8,cab:2,ba:[30,24,74,4],bt:[6,34,46,10],pa:[36,6,-34,4],pt:[2,10,-16,6],fa:.8,ft:1,pla:0,hip:.9,car:1}),baja:ft({inc:16,cab:12,ba:[70,40,110,20],bt:[60,50,120,24],pa:[54,8,-24,4],pt:[20,10,-40,6],fa:.6,ft:.8,pla:0,hip:.9,car:1}),avanza:ft({rot:34,inc:6,cab:-26,ba:[24,18,70,0],bt:[-34,20,-20,10],pa:[30,6,-24,4],pt:[-8,8,-24,4],fa:1,ft:1,pla:0,hip:.9,car:1}),retro:ft({rot:-14,inc:-8,cab:8,ba:[60,10,110,-8],bt:[50,12,110,-14],pa:[44,6,-4,4],pt:[20,8,-20,4],fa:.8,ft:1,pla:0,hip:.9,car:1}),guardia:ft({inc:18,gir:0,cab:10,ba:[66,2,152,-26],bt:[62,2,150,-30],pa:[38,10,-14,4],pt:[0,14,-42,8],car:1}),carga:ft({inc:-6,gir:0,yaw:-58,cab:-16,ba:[12,42,76,2],bt:[12,42,76,2],pa:[26,34,-12,12],pt:[18,34,-20,12],car:2}),embistePre:ft({inc:34,cab:-24,ba:[-30,24,10,10],bt:[-40,24,0,10],pa:[66,10,-14,4],pt:[10,10,-60,6],car:1}),embiste:ft({rot:66,inc:4,cab:-52,ba:[140,8,150,4],bt:[-10,22,-14,12],pa:[34,6,-46,4],pt:[-6,6,-14,4],fa:1,ft:1,pla:0,hip:.9,car:2}),rodillazo:ft({inc:-10,gir:12,cab:8,ba:[40,14,110,0],bt:[-20,26,40,10],pa:[-4,6,-24,4],pt:[104,2,-14,2],ft:.7,car:1,px:.12}),g1a:ft({inc:10,gir:14,ba:[20,12,120,-4],bt:[24,20,110,-14],pa:[34,8,-10,4],pt:[-12,14,-34,8],car:1}),g1b:ft({inc:18,gir:-30,ba:[88,-4,92,-2],bt:[14,24,104,-14],pa:[46,8,-6,4],pt:[-22,12,-42,8],car:1,px:.12}),g2a:ft({inc:10,gir:-34,ba:[60,6,112,-8],bt:[-24,24,74,4],pa:[40,8,-8,4],pt:[-16,12,-40,8],car:1}),g2b:ft({inc:24,gir:44,ba:[24,18,110,-10],bt:[92,-10,92,-6],pa:[50,8,-8,4],pt:[-30,10,-52,6],ft:.4,car:2,px:.18}),g3a:ft({inc:4,gir:20,ba:[50,14,110,0],bt:[30,30,90,0],pa:[8,6,-14,4],pt:[70,20,-40,10],ft:.7,car:1}),g3b:ft({inc:-26,gir:50,cab:14,ba:[30,40,60,20],bt:[-30,40,10,20],pa:[-6,6,-14,4],pt:[100,12,98,8],ft:.8,yaw:-20,car:2,px:.15}),g4a:ft({inc:34,gir:-30,cab:-20,ba:[40,14,100,0],bt:[-40,20,20,4],pa:[66,10,-30,4],pt:[20,12,-64,6],car:1}),g4b:ft({inc:-22,gir:40,cab:-24,ba:[-10,34,40,20],bt:[160,-4,176,0],pa:[6,6,-12,4],pt:[-14,10,-34,6],ft:1,car:2,px:.1,py:.08}),fa_:ft({inc:6,gir:-62,cab:0,ba:[86,4,80,2],bt:[-50,26,66,16],pa:[44,10,-14,4],pt:[-20,14,-48,8],car:1,px:-.1}),fb:ft({inc:32,gir:62,cab:-18,ba:[-20,30,60,10],bt:[94,-14,92,-8],pa:[70,8,2,4],pt:[-48,8,-62,6],ft:.6,car:2,px:.34}),ua:ft({inc:40,gir:34,cab:-30,ba:[50,14,110,0],bt:[-20,18,50,0],pa:[76,10,-36,4],pt:[30,12,-72,6],car:1}),ub:ft({inc:-18,gir:46,cab:-34,ba:[-20,30,30,20],bt:[168,-6,178,-2],pa:[-4,8,-20,4],pt:[60,8,-40,4],fa:1,ft:.8,car:2,px:.1,py:.25}),ma:ft({inc:-26,gir:0,cab:10,ba:[176,4,210,-10],bt:[176,4,210,-10],pa:[24,8,-40,4],pt:[6,8,-60,4],fa:.8,ft:.8,car:2}),mb:ft({inc:58,gir:0,cab:-20,ba:[54,-6,30,-12],bt:[54,-6,30,-12],pa:[60,8,-20,4],pt:[-16,8,-50,4],fa:.8,ft:.8,car:2,px:.1}),ba_:ft({inc:24,gir:-10,ba:[40,16,90,0],bt:[10,30,60,10],pa:[70,8,-50,4],pt:[40,20,-70,8],car:1}),bb:ft({inc:-12,gir:34,cab:18,ba:[30,40,50,20],bt:[-46,30,-30,20],pa:[84,10,-60,4],pt:[78,6,80,4],ft:.6,car:2,px:.1}),tiraA0:ft({inc:2,gir:24,ba:[70,20,150,-30],bt:[10,24,80,0],pa:[32,8,-8,4],pt:[-10,14,-32,8],car:1}),tiraA1:ft({inc:12,gir:-34,ba:[90,2,88,4],bt:[-10,26,60,4],pa:[42,8,-6,4],pt:[-18,14,-40,8],da:1,car:1,px:.06}),tiraT0:ft({inc:2,gir:-24,ba:[30,14,90,0],bt:[60,24,160,-20],pa:[32,8,-8,4],pt:[-10,14,-32,8],car:1}),tiraT1:ft({inc:14,gir:36,ba:[10,20,70,0],bt:[90,-6,88,-2],pa:[44,8,-6,4],pt:[-20,14,-42,8],dt:1,car:1,px:.08}),rayoPre:ft({inc:18,gir:-58,cab:0,ba:[26,-24,40,-40],bt:[-26,14,44,-20],pa:[52,14,-20,6],pt:[-10,20,-52,10],da:1,dt:1,car:2,px:-.08}),rayo:ft({inc:16,gir:8,cab:-6,ba:[88,-12,90,-8],bt:[90,-14,90,-10],pa:[58,12,-8,6],pt:[-34,14,-54,8],da:1,dt:1,car:2,px:.1}),abajoPre:ft({inc:-12,gir:-10,cab:-14,ba:[60,10,110,0],bt:[150,20,186,0],pa:[30,10,-10,4],pt:[-4,12,-30,6],dt:.4,car:1}),abajo:ft({inc:64,gir:24,cab:-40,ba:[-20,30,30,10],bt:[46,4,16,2],pa:[84,12,-16,4],pt:[-6,12,-84,6],ft:.6,dt:1,car:2}),arribaPre:ft({inc:20,gir:-50,ba:[60,10,110,0],bt:[-20,30,50,10],pa:[40,10,-20,4],pt:[0,12,-40,6],car:1}),giro:ft({inc:20,gir:0,cab:-10,ba:[20,74,20,84],bt:[20,74,20,84],pa:[-4,4,-10,2],pt:[92,10,92,8],ft:.7,pla:0,hip:.9,car:2,da:.8,dt:.8}),despPre:ft({inc:40,gir:0,yaw:-58,cab:26,ba:[40,10,120,-50],bt:[40,10,120,-50],pa:[60,20,-44,6],pt:[52,20,-50,6],car:1}),desp:ft({inc:-24,gir:0,yaw:-70,cab:-26,ba:[20,60,40,60],bt:[20,60,40,60],pa:[20,24,-10,12],pt:[10,24,-24,12],fa:.6,ft:.6,pla:0,hip:.9,car:2,da:1,dt:1}),definPre:ft({inc:10,gir:-16,yaw:-50,cab:4,ba:[70,6,160,-36],bt:[10,30,30,14],pa:[34,10,-8,4],pt:[-6,16,-30,8],da:.5,car:4}),chasquido:ft({inc:-2,gir:10,yaw:-52,cab:-6,ba:[14,20,60,-20],bt:[120,30,170,0],pa:[20,10,-4,4],pt:[-8,14,-24,8],dt:.5,car:4}),espalda:ft({inc:2,gir:-6,yaw:-150,cab:6,cay:-14,ba:[6,14,10,8],bt:[100,26,160,-10],pa:[10,8,2,4],pt:[-4,10,-12,6],dt:.5,car:4}),victoria:ft({inc:-4,gir:0,yaw:-70,cab:-4,ba:[6,12,6,8],bt:[70,30,156,10],pa:[8,8,2,4],pt:[-2,10,-6,6],dt:.6,car:0}),entra:ft({inc:2,yaw:-56,cab:2,ba:[30,6,100,-46],bt:[30,6,110,-50],pa:[12,8,2,4],pt:[-6,10,-14,6],car:0})}),Cx=Object.assign({},Wd,{quieto:ft({inc:22,gir:4,cab:-4,lad:4,ba:[34,26,70,6],bt:[14,34,50,10],pa:[44,16,-24,6],pt:[4,22,-46,10],da:.8,dt:.8,car:1}),quieto2:ft({inc:27,gir:8,cab:0,lad:-5,ba:[28,30,62,10],bt:[8,40,42,14],pa:[50,16,-28,6],pt:[6,22,-52,10],da:.9,dt:.9,car:1}),camina1:ft({inc:24,gir:-8,lad:6,ba:[40,26,74,10],bt:[-10,34,20,14],pa:[46,10,2,4],pt:[-20,12,-58,6],da:.8,dt:.8,car:1}),camina2:ft({inc:24,gir:12,lad:-6,ba:[0,30,30,10],bt:[30,34,60,14],pa:[-10,10,-48,4],pt:[36,12,-4,6],da:.8,dt:.8,car:1}),flota:ft({inc:14,cab:0,lad:6,ba:[40,44,70,30],bt:[10,54,40,40],pa:[44,14,-44,6],pt:[0,16,-20,8],fa:.8,ft:1,pla:0,hip:1.1,da:1,dt:1,car:1}),carga:ft({inc:-14,gir:0,yaw:-58,cab:-20,ba:[100,56,150,40],bt:[100,56,150,40],pa:[30,32,-20,12],pt:[20,32,-28,12],da:1,dt:1,car:2}),g1a:ft({inc:14,gir:24,ba:[-20,30,60,10],bt:[20,30,60,10],pa:[40,14,-18,6],pt:[0,20,-42,10],da:1,dt:.6,car:1}),g1b:ft({inc:26,gir:-34,ba:[92,-2,92,0],bt:[-20,40,20,20],pa:[56,12,-12,6],pt:[-20,16,-50,8],da:1,dt:.6,ea:1.25,car:4,px:.1}),g2a:ft({inc:14,gir:-40,ba:[70,10,90,0],bt:[-60,40,0,30],pa:[44,14,-14,6],pt:[-10,20,-46,10],da:.6,dt:1,car:1}),g2b:ft({inc:30,gir:50,ba:[-10,40,30,20],bt:[94,-10,90,-6],pa:[60,12,-14,6],pt:[-30,14,-58,8],ft:.4,da:.6,dt:1,et:1.3,car:4,px:.14}),g3b:ft({inc:-34,gir:50,cab:20,ba:[40,60,60,50],bt:[-40,50,-10,40],pa:[-6,8,-16,4],pt:[104,12,100,8],ft:.7,yaw:-20,da:1,dt:1,car:2,px:.15}),g4b:ft({inc:-26,gir:30,cab:-20,ba:[150,10,176,6],bt:[160,0,180,0],pa:[6,8,-14,4],pt:[-14,14,-40,8],ft:1,da:1,dt:1,et:1.2,ea:1.2,car:2,px:.1,py:.08}),fa_:ft({inc:0,gir:-76,cab:0,ba:[86,8,80,4],bt:[-84,30,-60,20],pa:[50,14,-20,6],pt:[-16,18,-54,10],da:1,dt:.1,et:1.1,car:4,px:-.14}),fb:ft({inc:36,gir:66,cab:-20,ba:[-30,40,20,30],bt:[94,-14,92,-8],pa:[76,10,-4,4],pt:[-46,10,-66,6],ft:.6,da:1,dt:0,et:1.62,car:2,px:.3}),rayoPre:ft({inc:-22,gir:-20,cab:-16,ba:[60,30,130,-20],bt:[30,40,110,-20],pa:[40,16,-26,6],pt:[0,22,-46,10],da:1,dt:1,car:2,px:-.08}),rayo:ft({inc:26,gir:6,cab:-14,ba:[92,4,96,10],bt:[86,4,82,10],pa:[62,14,-14,6],pt:[-30,16,-58,8],da:1,dt:1,car:2,px:.1}),abajoPre:ft({inc:50,gir:0,yaw:-58,cab:20,ba:[60,10,130,-60],bt:[60,10,130,-60],pa:[80,16,-60,6],pt:[74,16,-66,6],pla:0,hip:1,da:.4,dt:.4,car:1}),abajo:ft({inc:-20,gir:0,yaw:-64,cab:-20,ba:[60,74,90,74],bt:[60,74,90,74],pa:[26,46,0,46],pt:[16,46,-10,46],fa:.7,ft:.7,pla:0,hip:1,da:1,dt:1,ea:1.15,et:1.15,car:2}),arribaPre:ft({inc:0,gir:-30,ba:[-40,40,40,20],bt:[-60,40,20,20],pa:[46,14,-18,6],pt:[0,20,-46,10],car:4}),desp:ft({inc:-28,gir:0,yaw:-74,cab:-30,ba:[120,70,150,50],bt:[120,70,150,50],pa:[26,30,-14,14],pt:[14,30,-26,14],fa:.6,ft:.6,pla:0,hip:1.1,da:1,dt:1,car:2}),definPre:ft({inc:20,gir:-20,yaw:-50,cab:-6,lad:8,ba:[40,40,120,-30],bt:[20,50,90,-10],pa:[44,16,-20,6],pt:[4,22,-46,10],da:1,dt:1,car:4}),agarra:ft({inc:26,gir:40,cab:-10,ba:[20,40,40,20],bt:[92,-6,90,-4],pa:[56,14,-14,6],pt:[-20,18,-54,8],da:1,dt:.6,et:1.5,car:4}),lanza:ft({inc:-20,gir:40,cab:-24,ba:[-10,40,30,20],bt:[170,0,176,0],pa:[20,14,-14,6],pt:[-10,18,-40,8],da:1,dt:1,et:1.3,car:2}),genki:ft({inc:-12,gir:0,yaw:-56,cab:-24,ba:[172,30,178,14],bt:[172,30,178,14],pa:[26,20,-12,8],pt:[6,20,-28,8],da:1,dt:1,car:4}),genkiTira:ft({inc:46,gir:10,cab:-30,ba:[84,10,78,6],bt:[88,6,80,2],pa:[74,14,-6,6],pt:[-36,14,-66,8],ft:.6,da:1,dt:1,et:1.2,ea:1.2,car:2,px:.2}),victoria:ft({inc:-6,gir:0,yaw:-74,cab:6,lad:10,ba:[20,50,60,20],bt:[140,50,176,20],pa:[20,14,-4,6],pt:[0,18,-16,8],da:1,dt:1,car:0}),entra:ft({inc:10,yaw:-60,cab:6,lad:-10,ba:[6,20,0,6],bt:[4,20,-4,6],pa:[20,12,-6,4],pt:[-4,14,-20,8],da:.9,dt:.9,car:0})}),Px={crupier:Wd,payaso:Cx},Ix=(s,t,e,i)=>[[0,s],[e.ini-2,s],[e.ini+1,t],[e.ini+e.act+(i||4),t],[e.ini+e.act+e.rec,"quieto"]],Lx={g1:["g1a","g1b"],g2:["g2a","g2b"],g3:["g3a","g3b"],g4:["g4a","g4b"],f:["fa_","fb"],fArr:["ua","ub"],fAba:["ma","mb"],barrida:["ba_","bb"]},Js=new Array(gn).fill(0)});function Hn(){if(Ks)return Ks;let s=256,t=356,e=document.createElement("canvas");e.width=s*4,e.height=t;let i=e.getContext("2d");return[["6","#1f66d6"],["7","#d8142f"],["12","#0f9a52"],["","#d8142f"]].forEach(([n,r],a)=>{let o=a*s,l=(c,h)=>{i.beginPath(),i.roundRect(o+c,c,s-2*c,t-2*c,h)};if(i.fillStyle="#1c0d2b",i.fillRect(o,0,s,t),i.fillStyle="#fffdf3",l(7,26),i.fill(),n)i.strokeStyle=r,i.lineWidth=12,l(25,16),i.stroke(),i.fillStyle=r,i.textAlign="center",i.textBaseline="middle",i.font=`900 ${n.length>1?150:205}px Georgia,'Times New Roman',serif`,i.fillText(n,o+s/2,t/2+8),i.font="900 40px Georgia,serif";else{i.fillStyle=r,l(22,14),i.fill(),i.save(),i.clip(),i.fillStyle="#ffcf3a";for(let c=-6;c<16;c++)for(let h=-3;h<14;h++){i.beginPath();let f=o+c*36+h%2*18,u=h*31;i.moveTo(f,u-9),i.lineTo(f+9,u),i.lineTo(f,u+9),i.lineTo(f-9,u),i.fill()}i.restore()}}),Ks=new Mi(e),Ks.colorSpace=Ue,Ks.anisotropy=8,Ks}function js(s,t,e,i=1){let n=t+"_"+i,r=new ke(e*.72,e),a=r.attributes.uv;for(let o=0;o<a.count;o++)a.setX(o,(a.getX(o)+t)/4);return xh[n]||(xh[n]=new Xi({map:s,side:we,transparent:!0,color:new dt(i,i,i),toneMapped:!1})),new $t(r,xh[n])}function vn(){if(en)return en;let s=256,t=new Uint8Array(s*s*4),e=1234567,i=()=>(e=Math.imul(e^e>>>15,2246822519)+2654435769|0,(e>>>0)/4294967296),n=x=>{let g=new Float32Array(x*x).map(()=>i());return(d,_)=>{let E=d*x,b=_*x,M=Math.floor(E),T=Math.floor(b),L=E-M,y=b-T;L=L*L*(3-2*L),y=y*y*(3-2*y);let A=(D,U)=>g[(U%x+x)%x*x+(D%x+x)%x];return(A(M,T)*(1-L)+A(M+1,T)*L)*(1-y)+(A(M,T+1)*(1-L)+A(M+1,T+1)*L)*y}},r=(x,g)=>{let d=[];for(let _=0;_<g;_++)d.push(n(x<<_));return(_,E)=>{let b=0,M=.5,T=0;for(let L of d)b+=L(_,E)*M,T+=M,M*=.5;return b/T}},a=r(4,5),o=r(12,4),l=[];for(let x=0;x<60;x++)l.push([i(),i()]);let c=new Float32Array(s*s),h=new Float32Array(s*s),f=9,u=-9,p=9,v=-9;for(let x=0;x<s;x++)for(let g=0;g<s;g++){let d=a(g/s,x/s),_=o(g/s,x/s),E=x*s+g;c[E]=d,h[E]=_,f=Math.min(f,d),u=Math.max(u,d),p=Math.min(p,_),v=Math.max(v,_)}for(let x=0;x<s;x++)for(let g=0;g<s;g++){let d=x*s+g,_=9;for(let E of l){let b=Math.abs(E[0]-g/s),M=Math.abs(E[1]-x/s);b=Math.min(b,1-b),M=Math.min(M,1-M),_=Math.min(_,b*b+M*M)}t[d*4]=(c[d]-f)/(u-f)*255,t[d*4+1]=(h[d]-p)/(v-p)*255,t[d*4+2]=Math.min(255,Math.sqrt(_)*1700),t[d*4+3]=i()*255}return en=new Qn(t,s,s),en.wrapS=en.wrapT=Ps,en.magFilter=Pe,en.minFilter=Ki,en.generateMipmaps=!0,en.needsUpdate=!0,en}var Ks,en,xh,Ui,Qs=ai(()=>{tn();Ks=null,en=null;xh={};Ui="uniform sampler2D uRuido; float ruido(vec2 p){ return texture2D(uRuido,p).r; } float fino(vec2 p){ return texture2D(uRuido,p).g; } float celda(vec2 p){ return texture2D(uRuido,p).b; }"});function Zd(s){let t={};t.cadera=[0,s.cadera,0],t.torso=[0,s.torso,0],t.pecho=[0,s.pecho,0],t.cuello=[0,s.cuello,0],t.cabeza=[0,s.cabeza,0];for(let[e,i]of[["I",1],["D",-1]])t["brazo"+e]=[i*s.hx,s.hy,0],t["ante"+e]=[i*s.hx,s.hy-s.bz,0],t["mano"+e]=[i*s.hx,s.hy-s.bz-s.an,0],t["dedos"+e]=[i*s.hx,s.hy-s.bz-s.an-.1,0],t["muslo"+e]=[i*s.mx,s.my,0],t["canilla"+e]=[i*s.mx,s.my-s.mu,0],t["pie"+e]=[i*s.mx,s.my-s.mu-s.ca,0];return t}function Fx(s){let t=new Zs,e=Zd(s),i="#8e1230",n="#5c0a22",r="#1b1830",a="#ffc894",o="#f0ae78",l="#fffaf0",c="#ffc93c",h="#2a1a22",f=_=>_.y>s.torso+.06?$s(_.y,s.pecho+.06,s.pecho-.1,zt.pecho,zt.torso):$s(_.y,s.torso+.06,s.torso-.12,zt.torso,zt.cadera),u=[{y:1.495,rx:.075,rz:.075},{y:1.47,rx:.14,rz:.095},{y:1.42,rx:.245,rz:.125},{y:1.33,rx:.262,rz:.148},{y:1.2,rx:.235,rz:.15},{y:1.06,rx:.195,rz:.132},{y:.94,rx:.205,rz:.14},{y:.82,rx:.235,rz:.16},{y:.74,rx:.25,rz:.172}].map(_=>({p:[0,_.y,0],rx:_.rx,rz:_.rz})),p;t.tubo(u,{color:i,pesos:f,ropa:1,nu:24,fn:_=>p=_}),t.tubo([{p:[0,.76,0],rx:.24,rz:.162},{p:[0,.8,0],rx:.1,rz:.07}],{color:"#3a0616",hueso:zt.cadera,nu:24,nv:2,ropa:1,voltea:!0});let v=new F,x=(_,E,b)=>t.superficie((M,T,L)=>{let y=_(M,T);p(y[0],y[1],L),p(y[0],y[1],v);let A=1+E;L.x*=A,L.z=L.z*A+E*.35},Object.assign({u0:-1,u1:1,nu:8,nv:6,pesos:f,voltea:!0},b));x((_,E)=>[_*.6*(1-E)+0*E,.055+E*.37],.018,{color:l});for(let _ of[-1,1])x((E,b)=>{let M=.62*(1-b)*_,T=(.42*Math.sin(Math.min(1,b*1.25+.12)*Math.PI)+.03)*_;return[M+T*(E*.5+.5),.06+b*.38]},.034,{color:n,ropa:1,voltea:_>0});for(let _ of[.47,.57,.67,.77]){p(0,_,v),t.elipsoide([0,v.y,v.z*1.03],[.021,.021,.014],{color:c,pesos:()=>f(v),nu:8,nv:6,brillo:1});let E=v.clone();t.w.length&&f(E)}x((_,E)=>[.62+_*.17,.3+E*.05],.04,{color:c,brillo:1,nu:4,nv:2});for(let _ of[-1,1])x((E,b)=>[_*.85+E*.32,.74+b*.018+E*_*.008],.03,{color:n,ropa:1,nu:5,nv:1});for(let _ of[-1,1])t.tubo([{p:[_*.078,1.492,.128],rx:.004,rz:.02},{p:[_*.078,1.478,.128],rx:.012,rz:.022},{p:[_*.078,1.45,.13],rx:.03,rz:.024},{p:[_*.078,1.42,.135],rx:.012,rz:.022},{p:[_*.078,1.405,.135],rx:.004,rz:.02}],{color:"#15131f",hueso:zt.pecho,nu:8});for(let _ of[-1,1])t.superficie((E,b,M)=>{let T=b;M.set(_*(.015+T*.075),1.447+E*(.014+T*.032),.14+.012*(1-E*E))},{u0:-1,u1:1,nu:4,nv:3,color:"#15131f",hueso:zt.pecho,voltea:_>0});t.elipsoide([0,1.447,.15],[.02,.022,.016],{color:"#2b2740",hueso:zt.pecho,nu:8,nv:6}),t.tubo([{p:[0,1.6,0],rx:.068},{p:[0,1.44,0],rx:.07}],{color:o,hueso:zt.cuello,nv:3});for(let[_,E]of[["I",1],["D",-1]]){let b=E*s.mx,M=s.my-s.mu,T=M-s.ca;t.tubo([{p:[b,s.my+.07,0],rx:.03,rz:.04},{p:[b,s.my+.05,0],rx:.09,rz:.1},{p:[b,s.my-.05,0],rx:.108,rz:.118},{p:[b,s.my-.24,0],rx:.094,rz:.104},{p:[b,M,0],rx:.08,rz:.088},{p:[b,M-.2,0],rx:.078,rz:.086},{p:[b,T+.02,0],rx:.084,rz:.094},{p:[b,T-.01,0],rx:.06,rz:.07}],{color:r,pesos:xl(zt["muslo"+_],zt["canilla"+_],M,.07),ropa:1,nv:20}),t.caja([b,T-.005,.06],[.066,.062,.15],{color:"#120f1d",hueso:zt["pie"+_],filo:.6,brillo:1})}for(let[_,E]of[["I",1],["D",-1]]){let b=E*s.hx,M=s.hy-s.bz,T=M-s.an;t.tubo([{p:[b,s.hy+.092,0],rx:.012},{p:[b,s.hy+.078,0],rx:.055},{p:[b,s.hy+.03,0],rx:.088},{p:[b,s.hy-.06,0],rx:.086},{p:[b,M,0],rx:.072},{p:[b,M-.13,0],rx:.074},{p:[b,T+.03,0],rx:.07},{p:[b,T+.02,0],rx:.04}],{color:i,pesos:xl(zt["brazo"+_],zt["ante"+_],M,.06),ropa:1,nv:20,nu:14}),t.tubo([{p:[b,T+.05,0],rx:.06},{p:[b,T+.045,0],rx:.078},{p:[b,T+.005,0],rx:.076},{p:[b,T,0],rx:.05}],{color:l,hueso:zt["ante"+_],nv:6,nu:14}),Ox(t,b,T,E,zt["mano"+_],zt["dedos"+_],a,o,1)}let g=[0,1.7,.012],d=[.168,.2,.176];t.elipsoide(g,d,{color:a,hueso:zt.cabeza,nu:24,nv:16});for(let _ of[-1,1])t.elipsoide([_*.168,1.685,-.005],[.032,.048,.024],{color:o,hueso:zt.cabeza,nu:10,nv:8});return t.elipsoide([0,1.665,.192],[.02,.024,.026],{color:o,hueso:zt.cabeza,nu:10,nv:8}),t.superficie((_,E,b)=>{let M=Math.cos(_),T=(1.62-M*.68-Math.max(0,M)*.05)/Math.PI,L=E*T*Math.PI,y=Math.sin(L),A=1.065;b.set(d[0]*A*y*Math.sin(_),g[1]+.006+d[1]*A*Math.cos(L),g[2]-.008+d[2]*A*y*Math.cos(_))},{nu:28,nv:10,color:h,hueso:zt.cabeza,voltea:!0,brillo:.6}),t.superficie((_,E,b)=>{b.set((d[0]+.016)*Math.sin(_),1.806-E*.034-Math.cos(_)*-.006,g[2]+(d[2]+.014)*Math.cos(_))},{nu:28,nv:2,color:"#0c7a4d",hueso:zt.cabeza,voltea:!0}),t.superficie((_,E,b)=>{let M=_,T=.012+E*.085*Math.pow(Math.max(0,Math.cos(M)),.7);b.set((d[0]+T)*Math.sin(M),1.792-E*E*.012+Math.cos(M)*.006,g[2]+(d[2]+T)*Math.cos(M))},{u0:-1.35,u1:1.35,nu:20,nv:4,color:"#25d189",hueso:zt.cabeza,voltea:!0,brillo:1}),t.superficie((_,E,b)=>{let M=_,T=.012+E*.085*Math.pow(Math.max(0,Math.cos(M)),.7);b.set((d[0]+T)*Math.sin(M),1.786-E*E*.012+Math.cos(M)*.006,g[2]+(d[2]+T)*Math.cos(M))},{u0:-1.35,u1:1.35,nu:20,nv:4,color:"#0c7a4d",hueso:zt.cabeza}),{g:t.geometria(),cara:{c:g,r:d.map(_=>_*1.012),lx:1.02,v0:.33,v1:.84}}}function Ox(s,t,e,i,n,r,a,o,l){s.elipsoide([t,e-.05,.006],[.052*l,.062*l,.056*l],{color:a,hueso:n,nu:12,nv:8});for(let c=0;c<4;c++){let h=-.036+c*.025;s.tubo([{p:[t,e-.075,h],rx:.008},{p:[t,e-.085,h],rx:.017},{p:[t,e-.12,h],rx:.0165},{p:[t,e-.15-(c%3?.01:0),h],rx:.014},{p:[t,e-.163-(c%3?.01:0),h],rx:.003}],{color:a,hueso:r,nu:7,nv:8})}s.tubo([{p:[t-i*.01,e-.02,.05],rx:.008},{p:[t-i*.012,e-.03,.056],rx:.019},{p:[t-i*.016,e-.07,.07],rx:.017},{p:[t-i*.02,e-.1,.072],rx:.004}],{color:o,hueso:n,nu:7,nv:6})}function Bx(s){let t=new Zs,e="#fff0cf",i="#12a8b8",n="#e8193c",r="#e9e2d8",a="#b9b0b4",o="#ffcf2e",l="#ff9d1f",c=x=>x.y>s.torso+.07?$s(x.y,s.pecho+.08,s.pecho-.12,zt.pecho,zt.torso):$s(x.y,s.torso+.07,s.torso-.13,zt.torso,zt.cadera),h=[[1.72,.05,.05],[1.69,.1,.08],[1.64,.2,.11],[1.54,.212,.128],[1.4,.175,.12],[1.25,.145,.11],[1.14,.165,.122],[1.03,.19,.135],[.96,.17,.12],[.93,.05,.04]].map(x=>({p:[0,x[0],0],rx:x[1],rz:x[2]})),f;for(let x of[0,1])t.tubo(h,{color:x?i:n,otro:e,raya:g=>g/ui*20+.25,pesos:c,ropa:1,nu:14,nv:26,u0:x?0:Math.PI,u1:x?Math.PI:ui,fn:g=>f=g});let u=new F;for(let x of[.27,.44,.6]){f(0,x,u);let g=u.clone();t.superficie((d,_,E)=>{let b=_*Math.PI,M=1+.16*Math.sin(d*5)*Math.sin(b*4);E.set(g.x+.038*M*Math.sin(b)*Math.sin(d),g.y+.038*M*Math.cos(b),g.z+.012+.032*M*Math.sin(b)*Math.cos(d))},{nu:14,nv:8,color:o,pesos:()=>c(g),voltea:!0})}for(let[x,g,d]of[[1.715,.245,.05],[1.745,.19,.035]])for(let _ of[0,1])t.superficie((E,b,M)=>{let T=.05+b*(g-.05),L=Math.sin(E*11+d*90)*d*b;M.set(T*Math.sin(E),x-b*b*.05+L-_*.012,T*.82*Math.cos(E))},{nu:66,nv:3,color:_?a:"#fffaf0",hueso:zt.pecho,voltea:!_});t.tubo([{p:[0,1.9,0],rx:.05},{p:[0,1.86,0],rx:.03},{p:[0,1.8,0],rx:.032},{p:[0,1.72,0],rx:.055}],{color:"#3a3440",hueso:zt.cuello,nv:8,nu:10});for(let x of[-1,1])t.superficie((g,d,_)=>{let E=d*ui,b=.045,M=.011,T=x*(.05+Math.cos(E)*b),L=1.855+Math.sin(E)*b*.62;_.set(T+Math.cos(g)*M*Math.cos(E)*x,L+Math.cos(g)*M*Math.sin(E),.045+Math.sin(g)*M)},{nu:6,nv:16,color:n,hueso:zt.cuello,voltea:x<0}),t.tubo([{p:[x*.006,1.855,.045],rx:.01},{p:[x*.03,1.79,.07],rx:.009},{p:[x*.045,1.74,.1],rx:.006}],{color:n,hueso:zt.cuello,nu:6,nv:6});t.elipsoide([0,1.855,.05],[.02,.02,.018],{color:"#b00d2c",hueso:zt.cuello,nu:8,nv:6});for(let[x,g]of[["I",1],["D",-1]]){let d=g*s.mx,_=s.my-s.mu,E=_-s.ca,b=g>0?i:n;t.tubo([{p:[d,s.my+.08,0],rx:.03},{p:[d,s.my+.05,0],rx:.085},{p:[d,s.my-.05,0],rx:.105},{p:[d,s.my-.3,0],rx:.09},{p:[d,_,0],rx:.084},{p:[d,_-.2,0],rx:.09},{p:[d,E+.1,0],rx:.112},{p:[d,E+.065,0],rx:.07}],{color:b,otro:e,raya:M=>M/ui*10+.25,pesos:xl(zt["muslo"+x],zt["canilla"+x],_,.08),ropa:1,nv:24,nu:20}),t.superficie((M,T,L)=>{let y=.07+T*.068,A=Math.sin(M*8)*.016*T;L.set(d+y*Math.sin(M),E+.085-T*.04+A,y*Math.cos(M))},{nu:40,nv:2,color:"#fffaf0",hueso:zt["canilla"+x],voltea:!0}),t.elipsoide([d,E+.03,0],[.05,.07,.055],{color:l,hueso:zt["pie"+x],nu:10,nv:8}),t.elipsoide([d,E-.005,.1],[.095,.075,.155],{color:l,hueso:zt["pie"+x],nu:16,nv:10,brillo:1}),t.elipsoide([d,E+.075,.15],[.04,.036,.04],{color:o,hueso:zt["pie"+x],nu:10,nv:8})}for(let[x,g]of[["I",1],["D",-1]]){let d=g*s.hx,_=s.hy-s.bz,E=_-s.an,b=g>0?i:n;t.tubo([{p:[d,s.hy+.078,0],rx:.01},{p:[d,s.hy+.066,0],rx:.05},{p:[d,s.hy+.02,0],rx:.078},{p:[d,s.hy-.1,0],rx:.07},{p:[d,_,0],rx:.064},{p:[d,_-.2,0],rx:.074},{p:[d,E+.07,0],rx:.092},{p:[d,E+.03,0],rx:.055}],{color:b,otro:e,raya:(M,T,L)=>(s.hy-L.y)*8.2+.6,pesos:xl(zt["brazo"+x],zt["ante"+x],_,.07),ropa:1,nv:30,nu:14}),t.superficie((M,T,L)=>{let y=.045+T*.058,A=Math.sin(M*7)*.014*T;L.set(d+y*Math.sin(M),E+.045-T*.03+A,y*Math.cos(M))},{nu:36,nv:2,color:"#fffaf0",hueso:zt["ante"+x],voltea:!0}),t.tubo([{p:[d,E+.04,0],rx:.024},{p:[d,E-.01,0],rx:.028},{p:[d,E-.06,0],rx:.034,rz:.05},{p:[d,E-.1,0],rx:.024,rz:.05},{p:[d,E-.115,0],rx:.006,rz:.02}],{color:r,hueso:zt["mano"+x],nu:10,nv:10});for(let M=0;M<4;M++){let T=-.045+M*.03,L=(M-1.5)*.018;t.tubo([{p:[d,E-.09,T],rx:.006},{p:[d,E-.1,T],rx:.0155},{p:[d+g*.014,E-.165,T+L],rx:.0115},{p:[d+g*.008,E-.18,T+L],rx:.0145},{p:[d-g*.006,E-.245,T+L*1.5],rx:.009},{p:[d-g*.02,E-.285,T+L*1.6],rx:.002}],{color:r,hueso:zt["dedos"+x],nu:7,nv:12})}t.tubo([{p:[d,E-.03,.03],rx:.007},{p:[d,E-.04,.04],rx:.015},{p:[d-g*.01,E-.1,.085],rx:.012},{p:[d-g*.02,E-.16,.098],rx:.003}],{color:a,hueso:zt["mano"+x],nu:7,nv:8})}let p=[0,2.1,.01],v=[.225,.262,.225];return t.superficie((x,g,d)=>{let _=g*Math.PI,E=Math.sin(_),b=1-Math.pow(g,5)*.12;d.set(p[0]+v[0]*b*E*Math.sin(x),p[1]+v[1]*Math.cos(_),p[2]+v[2]*b*E*Math.cos(x))},{nu:28,nv:20,color:"#ffb52b",hueso:zt.cabeza,voltea:!0,brillo:1.5}),t.elipsoide([0,1.84,.01],[.035,.028,.035],{color:"#e88a10",hueso:zt.cabeza,nu:10,nv:6}),t.elipsoide([0,2.085,.245],[.042,.042,.038],{color:"#ff1e38",hueso:zt.cabeza,nu:12,nv:10,brillo:1.5}),{g:t.geometria(),cara:{c:p,r:v.map(x=>x*1.01),lx:1.12,v0:.26,v1:.86}}}function zx(s){let t=document.createElement("canvas");t.width=Zr*5,t.height=Zr;let e=t.getContext("2d");e.lineCap=e.lineJoin="round";let i=(a,o,l)=>{e.strokeStyle=a,e.lineWidth=o,e.beginPath(),l(),e.stroke()},n=(a,o)=>{e.fillStyle=a,e.beginPath(),o(),e.fill()};for(let a=0;a<5;a++){if(e.save(),e.translate(a*Zr,0),e.beginPath(),e.rect(2,0,Zr-4,Zr),e.clip(),s==="crupier"){let o="#2a1a22";for(let f of[-1,1]){if(e.save(),e.translate(128+f*52,98),e.scale(f,1),a===3)i(o,9,()=>{e.moveTo(-20,-12),e.lineTo(14,2),e.lineTo(-20,14)}),i(o,11,()=>{e.moveTo(-26,-30),e.lineTo(24,-18)});else{let u=a===2?21:a===0?17:15;n("#fff",()=>e.ellipse(0,0,23,u,0,0,ui)),n(o,()=>e.ellipse(-4,a===2?1:2,a===2?8:11,a===2?9:13,0,0,ui)),n("#fff",()=>e.arc(-7,-3,3.6,0,ui)),a!==0?(n("#ffc894",()=>{e.moveTo(-34,-30),e.lineTo(34,-30),e.lineTo(30,-12),e.lineTo(-26,-1),e.closePath()}),i(o,6,()=>{e.moveTo(-26,-1),e.lineTo(26,-11)})):i(o,5,()=>{e.arc(0,2,23,Math.PI*1.1,Math.PI*1.9)}),i(o,a===0?9:12,()=>{a===0?(e.moveTo(-24,-30),e.quadraticCurveTo(0,-38,26,-28)):(e.moveTo(-28,-14),e.lineTo(28,a===4?-36:-31))})}e.restore()}let h=176;a===0&&i("#8a2f34",7,()=>{e.moveTo(92,h+8),e.quadraticCurveTo(128,h+36,164,h+8)}),a===1&&i("#8a2f34",7,()=>{e.moveTo(100,h+20),e.quadraticCurveTo(128,h+10,156,h+20)}),a===2&&(n("#5a0f1c",()=>{e.moveTo(90,h+4),e.quadraticCurveTo(128,h-6,166,h+4),e.quadraticCurveTo(168,h+62,128,h+64),e.quadraticCurveTo(88,h+62,90,h+4)}),n("#fff",()=>{e.moveTo(96,h+4),e.quadraticCurveTo(128,h-4,160,h+4),e.lineTo(157,h+17),e.quadraticCurveTo(128,h+10,99,h+17)}),n("#e85a62",()=>e.ellipse(128,h+50,22,10,0,0,ui))),a===3&&(n("#5a0f1c",()=>e.ellipse(128,h+24,26,18,0,0,ui)),n("#fff",()=>e.rect(108,h+12,40,9))),a===4&&i("#8a2f34",7,()=>{e.moveTo(98,h+18),e.quadraticCurveTo(136,h+30,166,h+2)}),n(o,()=>{e.moveTo(128,158),e.quadraticCurveTo(104,142,72,170),e.quadraticCurveTo(100,184,128,172),e.quadraticCurveTo(156,184,184,170),e.quadraticCurveTo(152,142,128,158)})}else{let o="#1a0d16",l=a!==0;for(let c of[-1,1])e.save(),e.translate(128+c*48,78),e.scale(c,1),a===0?(n(o,()=>e.ellipse(0,0,14,27,0,0,ui)),n("#fff",()=>e.ellipse(-4,-11,5,9,0,0,ui)),i(o,6,()=>{e.moveTo(-18,-40),e.quadraticCurveTo(0,-56,20,-42)}),n("rgba(255,70,60,.5)",()=>e.ellipse(32,46,18,14,0,0,ui))):a===3?i(o,11,()=>{e.moveTo(-18,-18),e.lineTo(18,18),e.moveTo(18,-18),e.lineTo(-18,18)}):(n("#fffbe8",()=>{e.moveTo(-26,12),e.quadraticCurveTo(-4,30,30,8),e.lineTo(34,-26),e.lineTo(-26,0),e.closePath()}),n(a===4?"#ff1030":o,()=>e.arc(2,4,a===2?7:10,0,ui)),n(o,()=>e.arc(2,4,a===4?4:.1,0,ui)),n(o,()=>{e.moveTo(-32,4),e.lineTo(40,-32),e.lineTo(46,-48),e.lineTo(-30,-16),e.closePath()}),i(o,4,()=>{e.moveTo(-26,12),e.quadraticCurveTo(-4,30,30,8)}),i("#e01030",6,()=>{e.moveTo(8,26),e.lineTo(12,50)})),e.restore();if(a===0){i("#e01030",11,()=>{e.moveTo(50,138),e.quadraticCurveTo(128,232,206,138)});for(let c of[50,206])n("#e01030",()=>e.arc(c,136,11,0,ui))}else if(a===3)i("#e01030",10,()=>{e.moveTo(66,190),e.lineTo(92,168),e.lineTo(118,192),e.lineTo(144,168),e.lineTo(170,192),e.lineTo(194,170)});else{let c=a===2?66:34,h=132,f=()=>{e.moveTo(40,h-4),e.quadraticCurveTo(128,h+34,216,h-4),e.quadraticCurveTo(206,h+34+c,128,h+42+c),e.quadraticCurveTo(50,h+34+c,40,h-4)};if(n(a===2?"#4a0618":"#fffbe8",f),e.save(),e.beginPath(),f(),e.clip(),a===2){e.fillStyle="#fffbe8";for(let u=0;u<9;u++){let p=38+u*20,v=(p+10-128)/88,x=h+15-19*v*v;e.beginPath(),e.moveTo(p,x-12),e.lineTo(p+20,x-12),e.lineTo(p+10,x+22),e.fill(),e.beginPath(),e.moveTo(p,x+92),e.lineTo(p+20,x+92),e.lineTo(p+10,x+58-v*v*16),e.fill()}}else i(o,4,()=>{for(let u=0;u<9;u++){let p=52+u*19;e.moveTo(p,h-6),e.lineTo(p+(p-128)*-.06,h+92)}e.moveTo(40,h+12),e.quadraticCurveTo(128,h+58,216,h+12)});e.restore(),i("#e01030",9,f)}}e.restore()}let r=new Mi(t);return r.colorSpace=Ue,r.anisotropy=4,r}function kx(s){let t=new Zs,e=14;return t.superficie((i,n,r)=>{let a=(s.v0+(s.v1-s.v0)*n)*Math.PI,o=Math.sin(a);r.set(s.c[0]+s.r[0]*o*Math.sin(i),s.c[1]+s.r[1]*Math.cos(a),s.c[2]+s.r[2]*o*Math.cos(i))},{u0:-s.lx,u1:s.lx,nu:e,nv:e,color:"#fff",hueso:zt.cabeza,voltea:!0}),t.geometria()}function Hx(s,t){let e=Object.assign({},Mh,{uForma:{value:0},uEner:{value:0},uDest:{value:0},uAura:{value:new dt("#ffd23a")},uAura2:{value:new dt("#0c9a55")},uFilo:{value:0},uCara:{value:1},uMapa:{value:t},uGrosor:{value:.0042},uAspecto:{value:1.6},uModo:{value:s==="payaso"?1:0},uVer:{value:1},uMasc:{value:new F(s==="crupier"?1:0,0,0)},uTinta:{value:new dt("#2a0a1e")},uGolpe:{value:0}}),i=`
    vec3 forma(vec3 c, float ropa){ if(ropa<.5) return c; float l=dot(c,vec3(.3,.6,.1));
      if(uModo<.5) return mix(c, mix(vec3(.93,.84,.62),vec3(1.,.985,.9),smoothstep(.0,.12,l)), uForma);
      vec3 d = l>.55 ? vec3(.055,.03,.11) : c*1.15+vec3(.05,0.,.02); return mix(c,d,uForma); }`,n=new Yt({uniforms:e,transparent:!0,depthWrite:!0,vertexShader:`${$r}
      attribute vec3 aA; attribute vec3 aB; attribute vec3 aR; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV;
      void main(){ vA=aA; vB=aB; vR=aR; ${Jr}
        vec4 w=vec4(transformed,1.); vN=objectNormal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:`uniform vec3 uLuz,uSombra,uLuzC,uAura; uniform float uForma,uEner,uDest,uModo,uVer,uFilo; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV; ${i}
      void main(){ if(uVer<.5) discard; vec3 n=normalize(vN), v=normalize(vV); if(!gl_FrontFacing) n=-n;
        float f=abs(fract(vR.x)-.5), w=fwidth(vR.x)*.75+1e-4; float s=smoothstep(.25-w,.25+w,f); vec3 b=mix(forma(vA,vR.y),forma(vB,vR.y),vR.y>.5?s:0.);
        float d=dot(n,uLuz), t=smoothstep(.02,.075,d), t2=smoothstep(.62,.66,d);
        vec3 c=b*mix(uSombra*1.05+b*.25, uLuzC, t); c+=b*t2*.13;
        vec3 hv=normalize(uLuz+v); float e=pow(max(dot(n,hv),0.),48.); c+=vR.z*smoothstep(.42,.5,e)*vec3(.85);
        float r=pow(1.-max(dot(n,v),0.),2.6); c+=mix(vec3(.28,.12,.42)*smoothstep(.35,.6,r)*.8, uAura*smoothstep(.22,.5,r)*1.5, uFilo);
        float l=dot(c,vec3(.33)); c=mix(c, uAura*.55+vec3(1.15,1.1,1.)*(.45+l*.9), uEner); c=mix(c,vec3(2.2),uDest);
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
 }`}),r=new Yt({uniforms:e,transparent:!0,depthWrite:!0,side:je,vertexShader:`${$r}
      uniform float uGrosor,uAspecto,uFilo; 
      void main(){ ${Jr} vec4 p=projectionMatrix*viewMatrix*vec4(transformed,1.); vec2 n=(projectionMatrix*viewMatrix*vec4(objectNormal,0.)).xy; n/=max(length(n),1e-4); float g=uGrosor*(1.+uFilo*.35)*clamp(p.w,.0,9.); g=max(g,.0016*p.w); p.xy+=n*vec2(g/uAspecto,g); gl_Position=p; }`,fragmentShader:`uniform vec3 uTinta,uAura; uniform float uFilo,uVer,uEner; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(mix(uTinta,uAura*1.7+.25,clamp(uFilo*.92+uEner,0.,1.)),1.);
#include <colorspace_fragment>
 }`}),a=new Yt({uniforms:e,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`${$r}
      uniform float uCara; varying vec2 vU; varying vec3 vN; void main(){ vU=vec2((uv.x*.98+.01+uCara)/5.,1.-uv.y); ${Jr} vN=objectNormal; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,fragmentShader:`uniform sampler2D uMapa; uniform vec3 uLuz,uSombra,uAura; uniform float uEner,uDest,uVer; varying vec2 vU; varying vec3 vN; void main(){ if(uVer<.5) discard; vec4 t=texture2D(uMapa,vU); if(t.a<.02) discard; t.rgb/=max(t.a,.01); float d=smoothstep(.02,.075,dot(normalize(vN),uLuz)); vec3 c=t.rgb*mix(uSombra*.9+.25,vec3(1.),d); c=mix(c,uAura*.4+c*.5,uEner*.6); c=mix(c,vec3(2.2),uDest); gl_FragColor=vec4(c,t.a*(1.-uDest));
#include <colorspace_fragment>
 }`}),o=new Yt({uniforms:e,side:we,blending:Ji,depthTest:!1,depthWrite:!1,vertexShader:`${$r}
      void main(){ ${Jr} gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,fragmentShader:"uniform vec3 uMasc; uniform float uVer; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(uMasc,1.); }"});return{u:e,cuerpo:n,tinta:r,cara:a,masc:o}}function tr(s){return new Yt({transparent:!0,uniforms:{c:{value:new dt(s)},uLuz:Mh.uLuz,e:{value:0}},vertexShader:"varying vec3 n; varying vec3 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=mat3(modelMatrix)*normal; v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform vec3 c,uLuz; uniform float e; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float d=dot(N,uLuz), r=1.-max(dot(N,V),0.); vec3 k=c*mix(vec3(.5,.34,.72),vec3(1.1),smoothstep(0.,.06,d)); k=mix(k,c*.18,smoothstep(.72,.78,r)); k+=smoothstep(.86,.9,dot(reflect(-uLuz,N),V))*.95; gl_FragColor=vec4(k*(1.+e)+c*e,1.); }"})}var os,zt,wi,ui,Ux,xl,Zr,Mh,xn,$r,Jr,$d,Jd,vl,Vn,Yd,yh,Ti,_h,Vx,bh,as,Gx,yi,Sh,Kr,jr=ai(()=>{tn();Hd();Xd();Qs();os=["cadera","torso","pecho","cuello","cabeza","brazoI","anteI","manoI","dedosI","brazoD","anteD","manoD","dedosD","musloI","canillaI","pieI","musloD","canillaD","pieD"],zt=Object.fromEntries(os.map((s,t)=>[s,t])),wi=Math.PI/180,ui=Math.PI*2,Ux={crupier:{cadera:.9,torso:1.02,pecho:1.24,cuello:1.47,cabeza:1.55,hx:.245,hy:1.4,bz:.29,an:.27,mx:.1,my:.88,mu:.41,ca:.4,suela:.07},payaso:{cadera:1.08,torso:1.22,pecho:1.48,cuello:1.7,cabeza:1.84,hx:.2,hy:1.62,bz:.44,an:.42,mx:.1,my:1.06,mu:.5,ca:.48,suela:.08}};xl=(s,t,e,i=.07)=>n=>$s(n.y,e+i,e-i,s,t);Zr=256;Mh={uLuz:{value:new F(-.35,.7,.62).normalize()},uSombra:{value:new dt("#6a3fa8")},uLuzC:{value:new dt("#fff3e0")}},xn=Mh,$r=`#include <common>
#include <skinning_pars_vertex>
`,Jr=`vec3 transformed=position; vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
`;$d=new F(1,0,0),Jd=new F(0,1,0),vl=new F(0,0,1),Vn=new Je,Yd=new Je,yh=new Je,Ti=new F,_h=new F,Vx=new F(1,1,1),bh=new F,as=(s,t,e,i)=>(s.setFromAxisAngle($d,t*wi),e&&s.multiply(Yd.setFromAxisAngle(Jd,e*wi)),i&&s.multiply(Yd.setFromAxisAngle(vl,i*wi)),s),Gx=new Set(["rot","yaw","rol"].map(s=>Ae[s])),yi={crupier:[["#ffd21f","#0fa35a","#fff6b0"],["#ffe23a","#f08a12","#fffbd6"]],payaso:[["#5fe6ff","#1763e6","#e6fbff"],["#ff7a1c","#e0124e","#ffe9a8"]]},Sh=2,Kr=class{constructor(t,e,i={}){this.id=t,this.lado=e,this.m=Ux[t],this.grupo=new Ze;let n=t==="payaso"?Bx(this.m):Fx(this.m),r=zx(t);this.mat=Hx(t,r),this.u=this.mat.u,this.u.uMasc.value.set(e?0:1,e?1:0,0);let a=Zd(this.m);this.rep=os.map(f=>new F(...a[f])),this.huesos=os.map(()=>{let f=new jn;return f.matrixAutoUpdate=!1,f.matrixWorldAutoUpdate=!1,f});let o=this.rep.map(f=>new Xt().makeTranslation(-f.x,-f.y,-f.z));this.esq=new Us(this.huesos,o);let l=new Xt,c=(f,u,p,v)=>{let x=new Ns(f,u);return x.bindMode="detached",x.bind(this.esq,l),x.frustumCulled=!1,x.renderOrder=p,v&&x.layers.set(v),this.grupo.add(x),x};this.cuerpo=c(n.g,this.mat.cuerpo,20),this.tinta=c(n.g,this.mat.tinta,20.5);let h=kx(n.cara);this.cara=c(h,this.mat.cara,21),this.masc=c(n.g,this.mat.masc,1,Sh),this.pos=os.map(()=>new F),this.rotH=os.map(()=>new Je),this.act=null,this.aire=0,this.extra=t==="crupier"?this.abanico():this.ramo(),this.forma=0,this.ener=0,this.filo=0,this.dest=0,this.carta=null,this.fantasmas=[],this.sig=0,this.nF=i.fantasmas==null?4:i.fantasmas,this.creaFantasmas(n.g)}creaFantasmas(t){for(let e=0;e<this.nF;e++){let i=os.map(()=>{let l=new jn;return l.matrixAutoUpdate=l.matrixWorldAutoUpdate=!1,l}),n=new Us(i,this.esq.boneInverses),r={uC:{value:new dt},uA:{value:0}},a=new Yt({uniforms:r,transparent:!0,depthWrite:!1,blending:Ji,vertexShader:`${$r}
        varying vec3 vN; varying vec3 vV; void main(){ ${Jr} vN=objectNormal; vV=cameraPosition-transformed; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,fragmentShader:"uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float r=1.-abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(uC*(.18+r*1.1)*uA,1.); }"}),o=new Ns(t,a);o.bindMode="detached",o.bind(n,new Xt),o.frustumCulled=!1,o.visible=!1,o.renderOrder=12,this.grupo.add(o),this.fantasmas.push({s:o,hs:i,u:r,t:9})}}estela(t,e=1){if(!this.nF)return;let i=this.fantasmas[this.sig=(this.sig+1)%this.nF];i.hs.forEach((n,r)=>n.matrixWorld.copy(this.huesos[r].matrixWorld)),i.s.visible=!0,i.t=0,i.fza=e,i.u.uC.value.set(t||yi[this.id][this.forma>.5?1:0][0])}abanico(){let t=new Ze,e=Hn();this.alas=[];for(let i=0;i<14;i++){let n=js(e,[1,2,0][i%3],.36,1.5);n.renderOrder=15+(i<7?i:13-i)*.1,t.add(n),this.alas.push(n)}return t.visible=!1,this.grupo.add(t),t}ramo(){let t=new Ze,e=new ii(.17,14,10),i=["#ff2a3c","#1a1530","#ffb01f","#14b8c8","#1a1530","#ff2a3c","#ffb01f","#1a1530","#ff5a1c","#14b8c8"];this.globos=[];for(let r=0;r<10;r++){let a=new $t(e,tr(i[r]));a.renderOrder=15+r*.1;let o=r*2.4,l=.28+r%4*.14;a.userData={o:new F(Math.cos(o)*l,.55+r%3*.24+Math.sin(o)*.2,-.25-r%2*.2),p:new F,v:new F},t.add(a),this.globos.push(a)}let n=new xe;return n.setAttribute("position",new ze(new Float32Array(60),3)),this.hilos=new Sr(n,new Fs({color:"#ffd9a0",transparent:!0,opacity:.7})),this.hilos.frustumCulled=!1,this.hilos.renderOrder=14.9,t.add(this.hilos),t.visible=!1,this.grupo.add(t),t}muestra(t){this.u.uVer.value=t?1:0,this.visto=t}pinta(t,e,i,n,r,a,o,l,c,h){let{p:f,v:u}=qd(t,e,i,n,r,a),p=t.mira,v=this.m,x=this.act;if(!x){x=this.act=new Float32Array(gn);for(let E=0;E<gn;E++)x[E]=f[E];this.mira=p}let g=h?0:1-Math.exp(-u*o);for(let E=0;E<gn;E++){let b=f[E]-x[E];Gx.has(E)&&(b=((b+180)%360+360)%360-180),x[E]+=b*g}this.aire+=((c>.05?1:0)-this.aire)*(1-Math.exp(-22*o)),this.u.uCara.value=t.vida<1?3:f.car,this.arma(x,p,l,c),this.pose=f;for(let E of this.fantasmas)if(E.s.visible){E.t+=o;let b=1-E.t/.26;b<=0&&(E.s.visible=!1),E.u.uA.value=Math.max(0,b*b*.9*E.fza)}let d=t.desp?1:0;this.forma+=(d-this.forma)*(1-Math.exp(-7*o)),this.u.uForma.value=this.forma,this.dest*=Math.exp(-16*o),this.u.uDest.value=this.dest,this.u.uEner.value=this.ener,this.u.uFilo.value=this.filo;let _=yi[this.id][d];this.u.uAura.value.set(_[2]),this.extra.visible=this.forma>.05&&this.visto!==!1,this.extra.visible&&this.adorna(a,o)}arma(t,e,i,n){let r=D=>t[Ae[D]],a=this.m,o=this.pos,l=this.rotH,c=e,h=c>0?"I":"D",f=c>0?"D":"I",u=c>0?1:-1,p=this.raiz||(this.raiz=new Je);p.setFromAxisAngle(Jd,c*(90+r("yaw"))*wi),p.multiply(yh.setFromAxisAngle($d,r("rot")*wi)),r("rol")&&p.multiply(yh.setFromAxisAngle(vl,r("rol")*wi));let v=r("pla")*(1-this.aire),x=(D,U,B,G)=>a.mu*Math.cos(U*wi)*Math.cos(D*wi)+a.ca*Math.cos(G*wi)*Math.cos(B*wi),d=(Math.max(x(r("pa0"),r("pa1"),r("pa2"),r("pa3")),x(r("pt0"),r("pt1"),r("pt2"),r("pt3")))+a.suela+a.cadera-a.my)*v+(r("hip")||.9)*a.cadera/.9*(1-v)+r("py");o[0].set(i+r("px")*c,n+d,0),l[0].copy(p).multiply(as(Vn,r("inc")*.25,r("gir")*-c*-.25*1,0));let _=r("gir")*c,E=r("lad")*c,b=(D,U,B,G)=>l[D].copy(p).multiply(as(Vn,U,B,G)),M=(D,U,B)=>{Ti.copy(B).applyQuaternion(l[U]),o[D].copy(o[U]).add(Ti)},T=(D,U)=>_h.copy(this.rep[D]).sub(this.rep[U]);b(1,r("inc")*.55,_*.5,E*.5),M(1,0,T(1,0)),b(2,r("inc"),_,E),M(2,1,T(2,1)),b(3,r("inc")*.7+r("cab")*.4,_*.4,E*.5),M(3,2,T(3,2)),b(4,r("inc")*.4+r("cab"),_*.2+r("cay")*c,E*.3+(this.id==="payaso"?Math.sin(performance.now()*.003)*4:0)),M(4,3,T(4,3));let L=(D,U,B,G,O)=>{let z=zt["brazo"+D];M(z,2,T(z,2)),l[z].copy(p).multiply(as(Vn,-r(U+"0"),0,r(U+"1")*O)),y(z+1,z,a.bz*B),l[z+1].copy(p).multiply(as(Vn,-r(U+"2"),0,r(U+"3")*O)),y(z+2,z+1,a.an*B),l[z+2].copy(l[z+1]),M(z+3,z+2,T(z+3,z+2));let $=(1-r(G))*(this.id==="payaso"?88:104);l[z+3].copy(l[z+2]).multiply(yh.setFromAxisAngle(vl,-$*O*wi)),this.est=this.est||{},this.est[z]=this.est[z+1]=B},y=(D,U,B)=>{Ti.set(0,-B,0).applyQuaternion(l[U]),o[D].copy(o[U]).add(Ti)};L(h,"ba",r("ea"),"da",u),L(f,"bt",r("et"),"dt",-u);let A=(D,U,B,G)=>{let O=zt["muslo"+D];M(O,0,T(O,0)),l[O].copy(p).multiply(as(Vn,-r(U+"0"),0,r(U+"1")*G)),y(O+1,O,a.mu),l[O+1].copy(p).multiply(as(Vn,-r(U+"2"),0,r(U+"3")*G)),y(O+2,O+1,a.ca),l[O+2].copy(p).multiply(as(Vn,-r(U+"2")*r(B)+(1-r(B))*Math.max(0,-r(U+"2")-30)*.9,G*14,0))};A(h,"pa","fa",u),A(f,"pt","ft",-u);for(let D=0;D<os.length;D++){let U=this.est[D];bh.copy(Vx),U&&U!==1&&bh.set(1/Math.sqrt(U)*.5+.5,U,1/Math.sqrt(U)*.5+.5),this.huesos[D].matrixWorld.compose(o[D],l[D],bh)}}hueso(t){return this.pos[zt[t]]}manos(t){let e=this.pos[zt[t>0?"dedosI":"dedosD"]],i=this.pos[zt[t>0?"dedosD":"dedosI"]];return{a:e,t:i}}adorna(t,e){let i=this.forma,n=this.pos[2],r=this.rotH[2];if(this.alas)this.alas.forEach((a,o)=>{let l=o<7?-1:1,c=o<7?6-o:o-7,h=(26+c*19+Math.sin(t*4+c*.5)*3)*i*wi;Ti.set(l*(Math.sin(h)*.62+.1),Math.cos(h)*.5+.12,-.2-c*.012).applyQuaternion(r),a.position.copy(n).add(Ti),a.quaternion.copy(r).multiply(Vn.setFromAxisAngle(vl,-l*h)),a.scale.setScalar(Math.max(.01,i*(1+(3-Math.abs(c-3))*.05)))});else{let a=this.hilos.geometry.attributes.position;this.globos.forEach((o,l)=>{let c=o.userData;Ti.copy(c.o).applyQuaternion(r).add(n),Ti.y+=Math.sin(t*2+l)*.05,c.ya||(c.p.copy(Ti),c.ya=1),_h.copy(Ti).sub(c.p).multiplyScalar(90),c.v.addScaledVector(_h,e).multiplyScalar(Math.exp(-7*e)),c.p.addScaledVector(c.v,e),c.p.distanceTo(Ti)>2.5&&c.p.copy(Ti),o.position.copy(c.p),o.scale.setScalar(Math.max(.01,i)),a.setXYZ(l*2,c.p.x,c.p.y-.18,c.p.z),a.setXYZ(l*2+1,n.x,n.y,n.z-.1)}),a.needsUpdate=!0}}}});var Fe,yn,Qr,Wx,Gn,Kt,yl,Kd=ai(()=>{tn();jr();Qs();Fe=Math.PI*2,yn=(s,t,e)=>new F(s,t,e),Qr=s=>()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},Wx={feria:{arriba:"#150845",medio:"#3c1380",abajo:"#9c2490",nube:"#e84cb4",nube2:"#7a2498",luna:[.06,.27,-1],lunaR:.15,lunaC:"#fff2c9",niebla:"#6a2290",nd:[16,60],sombra:"#6a3fa8",cant:.52},islas:{arriba:"#3a1470",medio:"#a63c94",abajo:"#ffb27a",nube:"#ffb48c",nube2:"#c8569a",luna:[-.5,.42,-1],lunaR:.07,lunaC:"#fff6dc",niebla:"#d8688c",nd:[20,75],sombra:"#8a3f98",cant:.6},espacio:{arriba:"#0a0838",medio:"#2a1478",abajo:"#7a1fa8",nube:"#a82fd0",nube2:"#4a1a9c",luna:[.6,.6,-1],lunaR:.045,lunaC:"#d6f2ff",niebla:"#3a1a86",nd:[26,95],sombra:"#4a3ab8",cant:.5,estrellas:1}},Gn=class{constructor(){this.p=[],this.n=[],this.c=[],this.e=[]}pon(t,e,i,n=0){let r=t.index?t.toNonIndexed():t,a=r.attributes.position,o=r.attributes.normal,l=new dt,c=yn(),h=new Wt;i&&h.getNormalMatrix(i);for(let f=0;f<a.count;f++)c.fromBufferAttribute(a,f),i&&c.applyMatrix4(i),this.p.push(c.x,c.y,c.z),c.fromBufferAttribute(o,f),i&&c.applyMatrix3(h).normalize(),this.n.push(c.x,c.y,c.z),l.set(typeof e=="function"?e(Math.floor(f/3),a,f):e),this.c.push(l.r,l.g,l.b),this.e.push(n);return this}malla(t){let e=new xe;return e.setAttribute("position",new Zt(this.p,3)),e.setAttribute("normal",new Zt(this.n,3)),e.setAttribute("color",new Zt(this.c,3)),e.setAttribute("brillo",new Zt(this.e,1)),new $t(e,t)}},Kt=(s,t,e,i=0,n=0,r=0,a=1,o,l)=>new Xt().compose(yn(s,t,e),new Je().setFromEuler(new Gi(i,n,r)),yn(a,o??a,l??a)),yl=class{constructor(t,e){this.escena=t,this.cal=e,this.t=0,this.u={uRuido:{value:vn()},uT:{value:0},uNiebla:{value:new dt},uND:{value:new St(20,60)},uLuz:xn.uLuz,uSombra:xn.uSombra},this.mat=new Yt({uniforms:this.u,side:we,vertexColors:!0,vertexShader:"attribute float brillo; varying vec3 c; varying vec3 n; varying float d; varying float b; void main(){ vec4 w=modelMatrix*vec4(position,1.); c=color; b=brillo; n=mat3(modelMatrix)*normal; vec4 v=viewMatrix*w; d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:"uniform vec3 uNiebla,uLuz,uSombra; uniform vec2 uND; varying vec3 c; varying vec3 n; varying float d; varying float b; void main(){ vec3 N=normalize(n); if(!gl_FrontFacing) N=-N; float l=smoothstep(.0,.04,dot(N,uLuz)); vec3 k=c*mix(uSombra*.5+.06,vec3(.8,.68,.84),l); k=mix(k,c*(.85+b*.8),step(.01,b)); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); k=mix(k,uNiebla,f*.72*(1.-.6*step(.01,b))); gl_FragColor=vec4(k,1.); }"}),this.grupos={},this.armaCielo(),this.armaPiso(),this.armaComun(),this.girones=[],this.pon("feria")}armaCielo(){let t=this.uc={uRuido:this.u.uRuido,uT:this.u.uT,a:{value:new dt},b:{value:new dt},c:{value:new dt},n1:{value:new dt},n2:{value:new dt},l:{value:yn()},lr:{value:.15},lc:{value:new dt},cant:{value:.5},es:{value:0},inv:{value:new Xt},cam:{value:yn()},uAg:{value:0}},e=new Yt({uniforms:t,depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,1.,1.); }",fragmentShader:`${Ui} uniform float uT,lr,cant,es,uAg; uniform vec3 a,b,c,n1,n2,l,lc,cam; uniform mat4 inv; varying vec2 p;
      void main(){ vec4 q=inv*vec4(p,1.,1.); vec3 d=normalize(q.xyz/q.w-cam); float h=d.y; vec3 k=mix(c,b,smoothstep(-.05,.13,h)); k=mix(k,a,smoothstep(.08,.4,h));
        if(es>.5){ vec2 s=vec2(atan(d.x,-d.z),h)*26.; vec2 i=floor(s), f=fract(s)-.5; float r=texture2D(uRuido,i*.013).a; float tw=.6+.4*sin(uT*3.+r*40.); k+=vec3(.9,.95,1.)*smoothstep(.12*r,.0,length(f+(r-.5)*.5))*step(.72,r)*tw*1.6; }
        vec3 L=normalize(l); float m=acos(clamp(dot(d,L),-1.,1.)); vec3 tx=normalize(cross(L,vec3(0.,1.,0.))); vec2 mu=vec2(dot(d,tx),d.y-L.y)/lr; float disco=smoothstep(lr+.002,lr-.002,m);
        k+=lc*.42*exp(-max(m-lr,0.)*9.); float cr=ruido(mu*.11+.3); vec3 luna=lc*mix(1.12,.84,smoothstep(.5,.53,cr)); luna=mix(luna,lc*vec3(.78,.66,.86),smoothstep(.35,.42,length(mu-vec2(-.35,.3))-.72)); k=mix(k,luna*.98,disco);
        float y=max(h+.12,.02); vec2 w=vec2(d.x/(y+.32)*.34+uT*.004,(h)*1.05); float v=ruido(w*.62)*.68+fino(w*.55+uT*.001)*.32; float e=smoothstep(.62,.0,h)*.1-smoothstep(.3,.7,h)*.06; float z=v+e+uAg;
        float n0=smoothstep(cant-.005,cant+.005,z), n3=smoothstep(cant+.085,cant+.09,z), n4=smoothstep(cant+.17,cant+.175,z);
        k=mix(k,mix(n2,a,.35),n0*.85); k=mix(k,n2,n3*.95); k=mix(k,n1,n4);
        gl_FragColor=vec4(k,1.); }`});this.cielo=new $t(new ke(2,2),e),this.cielo.frustumCulled=!1,this.cielo.renderOrder=-10,this.escena.add(this.cielo)}armaPiso(){let t=this.up=Object.assign({},this.u,{uLugar:{value:0},uGrieta:{value:0},uSomb:{value:[yn(),yn()]},uCr:{value:Array.from({length:6},()=>new pe(0,0,0,9))},uCc:{value:Array.from({length:6},()=>new dt("#ffb04a"))},uLuzP:{value:[new pe,new pe]},uLuzC:{value:[new dt,new dt]},uAviso:{value:new pe}}),e=new Yt({uniforms:t,side:we,vertexShader:"varying vec3 w; varying float d; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 v=viewMatrix*q; d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:`${Ui} uniform float uT,uLugar,uGrieta; uniform vec3 uNiebla,uSombra; uniform vec2 uND; uniform vec3 uSomb[2]; uniform vec4 uCr[6]; uniform vec3 uCc[6]; uniform vec4 uLuzP[2]; uniform vec3 uLuzC[2]; uniform vec4 uAviso; varying vec3 w; varying float d;
      float az(float n){ return fract(sin(n*127.1)*43758.5453); }
      void main(){ vec2 p=w.xz; vec3 k; float aa=fwidth(p.x)+fwidth(p.y)+1e-4;
        float zz=(ruido(vec2(p.y*.045,.3))-.5)*2.2+(fino(vec2(p.y*.1,.7))-.5)*.9; float g=p.x-zz*min(1.,uGrieta*1.2); 
        vec2 q=p/1.9; float ch=(smoothstep(-aa,aa,sin(q.x*3.14159))*2.-1.)*(smoothstep(-aa,aa,sin(q.y*3.14159))*2.-1.)*.5+.5; vec3 azul=mix(vec3(.02,.36,.46),vec3(.98,.86,.68),ch); azul*=.93+.12*step(.5,fino(p*.05)); vec2 jn=abs(fract(q)-.5); azul=mix(azul,vec3(.02,.1,.2),smoothstep(.5-aa*.8,.5,max(jn.x,jn.y))*.35);
        vec2 r=p/2.6; vec2 rf=fract(r)-.5; float rom=abs(rf.x)+abs(rf.y); vec3 rojo=vec3(.36,.01,.055); rojo=mix(rojo,vec3(.5,.025,.08),step(rom,.3)); rojo=mix(rojo,vec3(.95,.55,.12),smoothstep(.022+aa*.4,.022-aa*.1,abs(rom-.3))*.75); rojo=mix(rojo,vec3(.95,.55,.12),smoothstep(.06,.045,length(rf)));
        if(uLugar<1.5) k=mix(rojo,azul,smoothstep(-aa,aa,g)); else { float rr=length(p*vec2(1.,1.)); vec3 v=mix(vec3(.05,.05,.28),vec3(.16,.1,.5),ch); v+=vec3(.3,.7,1.)*smoothstep(.5-aa*1.6,.5,max(jn.x,jn.y))*.8; v+=vec3(1.,.5,.95)*smoothstep(.12,.0,abs(rr-15.2))*1.2; k=v; if(rr>15.4) discard; }
        if(uLugar>.5&&uLugar<1.5){ float bo=max(abs(p.x)-15.5,(abs(p.y+1.5)-7.)) + (celda(p*.06)-.4)*2.4+(ruido(p*.05)-.5)*2.; if(bo>0.) discard; k=mix(k,vec3(1.,.85,.6),smoothstep(-.14,-.02,bo)*.7); }
        k*=uLugar<.5?vec3(.66,.56,.76):vec3(.8,.72,.86); for(int i=0;i<2;i++){ float s=length((p-uSomb[i].xy)*vec2(1.,1.5)); k=mix(k,k*uSombra*.35,smoothstep(.72,.5,s)*uSomb[i].z); }
        float ab=uGrieta*1.05*(uLugar<1.5?1.:0.)*smoothstep(-26.,4.,p.y); float eg=abs(g)-ab*(.55+.5*fino(vec2(p.y*.17,.1)));
        if(uLugar<1.5&&uGrieta>.01){ float dentro=smoothstep(aa,-aa,eg); vec3 fo=mix(vec3(.11,.03,.02),vec3(.02,.05,.17),smoothstep(-.1,.1,g))*(1.-.6*smoothstep(0.,-.5,eg)); k=mix(k,fo,dentro); vec3 lc=g<0.?vec3(1.,.72,.16):vec3(.28,.72,1.); float pul=.75+.25*sin(uT*7.+p.y*.8); float bo=abs(eg); k+=lc*(smoothstep(.07+aa,.02,bo)*1.5+exp(-bo*3.4)*.35)*pul*min(1.,uGrieta*2.); k+=vec3(1.)*smoothstep(.03+aa,.0,bo)*.9*min(1.,uGrieta*2.); }
        for(int i=0;i<6;i++){ vec4 c=uCr[i]; if(c.w<1.){ vec2 v=p-c.xy; float l=length(v); if(l<c.z){ float an=atan(v.y,v.x)/6.28318+.5, n=11.; float ce=an*n+ (fino(v*.09+float(i)*.3)-.5)*1.5; float id=floor(ce), f=abs(fract(ce)-.5-(az(id+float(i)*7.)-.5)*.5)*l*6.28318/n; float larga=c.z*(.5+.5*az(id+3.)); float an2=(.02+.055*(1.-l/larga))*step(l,larga); float li=smoothstep(an2+aa,an2*.2,f)*step(l,larga); float an3=smoothstep(.05+aa,.0,abs(l-c.z*.34-(fino(v*.12)-.5)*.5))*.8; li=max(li,an3); float ca=pow(1.-c.w,1.4); k=mix(k,k*.25,smoothstep(c.z*.42,.0,l)*.6*min(1.,(1.-c.w)*3.)); k=mix(k,mix(vec3(.1,.02,.08),uCc[i]*2.6,ca),li*min(1.,(1.-c.w)*3.)); k+=uCc[i]*exp(-l*1.3)*ca*.8; } } }
        for(int i=0;i<2;i++){ float l=length(p-uLuzP[i].xy); k+=(k*.9+.05)*uLuzC[i]*uLuzP[i].z*(exp(-l*.55)*1.5); }
        if(uAviso.z>0.){ float l=length((p-uAviso.xy)*vec2(1.,1.6)); k+=vec3(1.,.8,.2)*(smoothstep(.09,.0,abs(l-uAviso.w))*2.+step(l,uAviso.w)*.35)*uAviso.z; }
        float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); k=mix(k,uNiebla,f*.85); gl_FragColor=vec4(k,1.); }`}),i=new ke(90,52,1,1);i.rotateX(-Math.PI/2),i.translate(0,0,-14),this.piso=new $t(i,e),this.piso.renderOrder=-5,this.escena.add(this.piso),this.nCr=0}crater(t,e,i,n=0){let r=this.nCr=(this.nCr+1)%6;this.up.uCr.value[r].set(t,n,e,0),this.up.uCc.value[r].set(i)}armaComun(){let t=this.cal>1?170:this.cal?110:60,e=Qr(5),i=new es,n=new ke(.11,.07);i.index=n.index,i.setAttribute("position",n.attributes.position);let r=[],a=[],o=new dt,l=["#ff3b5c","#ffd23a","#3ae0ff","#6bff6b","#ff7af0","#fff"];for(let u=0;u<t;u++)r.push(e()*34-17,e()*14,e()*18-12,e()*6.28),o.set(l[u%6]),a.push(o.r,o.g,o.b);i.setAttribute("o",new In(new Float32Array(r),4)),i.setAttribute("c",new In(new Float32Array(a),3)),i.instanceCount=t;let c=new Yt({uniforms:{uT:this.u.uT,cx:this.ucx={value:0}},side:we,vertexShader:"attribute vec4 o; attribute vec3 c; uniform float uT,cx; varying vec3 k; void main(){ float t=uT*(.6+fract(o.w)*.5); vec3 p=position; float a=uT*3.+o.w*9., s=sin(a),q=cos(a); p.yz=mat2(q,-s,s,q)*p.yz; float b=uT*2.+o.w*5.; p.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xy; vec3 w=o.xyz; w.y=mod(w.y-t*.9,14.)-.2; w.x+=sin(uT*.8+o.w*3.)*.7; w.x=mod(w.x-cx+17.,34.)-17.+cx; k=c*(.75+.5*abs(q)); gl_Position=projectionMatrix*viewMatrix*vec4(w+p,1.); }",fragmentShader:"varying vec3 k; void main(){ gl_FragColor=vec4(k,1.); }"});this.papel=new $t(i,c),this.papel.frustumCulled=!1,this.escena.add(this.papel);let h=new ii(.3,14,10);h.scale(1,1.18,1),this.globos=[];let f=["#ff2a3c","#18b8c8","#ffb01f","#3ddc4a","#8a3cff"];for(let u=0;u<14;u++){let p=new $t(h,tr(f[u%5]));p.userData={x:e()*26-13,y:e()*12,z:-2.5-e()*9,f:e()*9,v:.35+e()*.4,s:.8+e()*.9},p.scale.setScalar(p.userData.s),this.escena.add(p),this.globos.push(p)}}luces(t,e,i){let n=new xe,r=[],a=[],o=[],l=new dt;t.forEach(([f,u,p,v,x],g)=>{r.push(f,u,p),l.set(v),a.push(l.r,l.g,l.b),o.push(g*.7,x||1)}),n.setAttribute("position",new Zt(r,3)),n.setAttribute("color",new Zt(a,3)),n.setAttribute("f",new Zt(o,2));let c=new Yt({uniforms:{uT:this.u.uT,h:this.uh||(this.uh={value:900})},transparent:!0,depthWrite:!1,blending:Ji,vertexColors:!0,vertexShader:`attribute vec2 f; uniform float uT,h; varying vec3 c; void main(){ float t=.62+.38*sin(uT*4.+f.x*2.1); c=color*t; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=max(2.,${e.toFixed(2)}*f.y*h/-v.z); }`,fragmentShader:"varying vec3 c; void main(){ float l=length(gl_PointCoord-.5); float a=smoothstep(.2,.14,l)*1.7+smoothstep(.5,.0,l)*.5; gl_FragColor=vec4(c*a*.8+smoothstep(.13,.05,l)*.35,a); }"}),h=new Er(n,c);return h.renderOrder=2,i.add(h),h}carpa(t,e,i,n,r,a,o,l=0){let h=new Yi(n*1.12,r*.62,24,1,!0),f=new Ge(n,n*1.02,r*.42,24,1,!0);t.pon(f,u=>Math.floor(u/4)%2?a:o,Kt(e,r*.21,i,0,l)),t.pon(h,(u,p)=>Math.floor(u/2)%2?a:o,Kt(e,r*.42+r*.31,i,0,l)),t.pon(new Ge(n*1.14,n*1.12,r*.05,24,1,!0),u=>Math.floor(u/2)%2?"#fff3d0":"#ffc93a",Kt(e,r*.42,i,0,l)),t.pon(new ke(n*.7,r*.36),"#ffdf7a",Kt(e+Math.sin(l)*n*1.03,r*.18,i+Math.cos(l)*n*1.03,0,l),.35),t.pon(new Ge(.03,.03,r*.2,5),"#4a2050",Kt(e,r*1.12,i)),t.pon(new Yi(.12,.5,3),a,Kt(e+.22,r*1.17,i,0,0,-Math.PI/2))}naipes(t,e,i=1){let n=[],r=[],a=[],o=yn();t.forEach(([f,u],p)=>{for(let[x,g]of[[-.36,-.5],[.36,-.5],[.36,.5],[-.36,.5]])o.set(x,g,0).applyMatrix4(f),n.push(o.x,o.y,o.z),r.push((u+x/.72+.5)/4,g+.5);let v=p*4;a.push(v,v+1,v+2,v,v+2,v+3)});let l=new xe;l.setAttribute("position",new Zt(n,3)),l.setAttribute("uv",new Zt(r,2)),l.setIndex(a);let c=new Yt({uniforms:Object.assign({t:{value:Hn()},k:{value:i}},this.u),side:we,vertexShader:"varying vec2 u; varying float d; void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:"uniform sampler2D t; uniform vec3 uNiebla; uniform vec2 uND; uniform float k; varying vec2 u; varying float d; void main(){ vec3 c=texture2D(t,u).rgb; c*=mix(vec3(.3,.2,.6),vec3(1.),k); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); gl_FragColor=vec4(mix(c,uNiebla,f*.75),1.); }"}),h=new $t(l,c);return h.frustumCulled=!1,e.add(h),h}neon(t,e,i,n,r,a,o,l=1){let c=new Bs(t.map(u=>yn(u[0],u[1],0)),!0,"catmullrom",.08),h=new Pr(c,t.length*8,i,5,!0),f=new $t(h,new Xi({color:new dt(e).multiplyScalar(1.35),fog:!1}));return f.userData.c=f.material.color.clone(),f.position.set(r,a,o),f.scale.setScalar(l),n.add(f),(this.neones||(this.neones=[])).push(f),f}rueda(t,e){let i=document.createElement("canvas");i.width=i.height=512;let n=i.getContext("2d"),r=24;n.translate(256,256);for(let l=0;l<r;l++)n.fillStyle=e[l%e.length],n.beginPath(),n.moveTo(0,0),n.arc(0,0,250,l/r*Fe,(l+1)/r*Fe),n.fill(),n.save(),n.rotate((l+.5)/r*Fe),n.translate(212,0),n.rotate(Math.PI/2),n.fillStyle="#ffe9b8",n.font="900 38px Georgia,serif",n.textAlign="center",n.textBaseline="middle",n.fillText(["7","6","12"][l%3],0,0),n.restore();n.lineWidth=12,n.strokeStyle="#ffbe3a";for(let l of[244,178,74])n.beginPath(),n.arc(0,0,l,0,Fe),n.stroke();n.fillStyle="#6a1030",n.beginPath(),n.arc(0,0,68,0,Fe),n.fill(),n.fillStyle="#ffbe3a";for(let l=0;l<4;l++)n.save(),n.rotate(l*Math.PI/2),n.beginPath(),n.ellipse(34,0,32,9,0,0,Fe),n.fill(),n.restore();let a=new Mi(i);a.colorSpace=Ue;let o=new Yt({uniforms:Object.assign({t:{value:a}},this.u),side:we,transparent:!0,vertexShader:"varying vec2 u; varying float d; void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:"uniform sampler2D t; uniform vec3 uNiebla; uniform vec2 uND; varying vec2 u; varying float d; void main(){ vec4 c=texture2D(t,u); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); gl_FragColor=vec4(mix(c.rgb*vec3(.82,.72,1.),uNiebla,f*.6),c.a); }"});return new $t(new Os(t,48),o)}feria(){let t=new Ze,e=new Gn,i=Qr(11),n=[],r=new Ze;r.position.set(-9.5,7.2,-21),r.add(this.rueda(6.6,["#b3123a","#3a1030","#8a0f3c","#54143c"]));let a=new Gn;a.pon(new Dn(6.75,.26,8,48),"#7a1a4a"),a.pon(new Dn(6.95,.1,6,48),"#ffbe3a",null,.2);let o=a.malla(this.mat);r.add(o);let l=[];for(let y=0;y<40;y++)l.push([Math.cos(y/40*Fe)*6.85,Math.sin(y/40*Fe)*6.85,.3,y%2?"#ffe9a0":"#ff6ab0"]);this.luces(l,.5,r),t.add(r),this.ruleta=r,e.pon(new Ge(.35,.6,7,6),"#4a1448",Kt(-9.5,2,-21.8));let c=new Ze;c.position.set(10.5,8.2,-24);let h=new Gn,f=7.2;for(let y of[0,.7]){h.pon(new Dn(f,.11,6,56),"#b43cae",Kt(0,0,y)),h.pon(new Dn(f*.62,.07,5,40),"#8a2c94",Kt(0,0,y));for(let A=0;A<16;A++)h.pon(new fi(.06,f,.06),"#7a2a8c",Kt(Math.cos(A/16*Fe)*f/2,Math.sin(A/16*Fe)*f/2,y,0,0,A/16*Fe+Math.PI/2))}h.pon(new Ge(.6,.6,1.3,12),"#ffbe3a",Kt(0,0,.35,Math.PI/2)),c.add(h.malla(this.mat));let u=[];for(let y=0;y<56;y++)u.push([Math.cos(y/56*Fe)*f,Math.sin(y/56*Fe)*f,.9,["#fff0b0","#ff7ad0","#7ae8ff"][y%3]]);for(let y=0;y<48;y++){let A=(y%6+1)/7*f,D=Math.floor(y/6)/8*Fe;u.push([Math.cos(D)*A,Math.sin(D)*A,.9,"#ffb0e6",.7])}this.luces(u,.46,c),t.add(c),this.noria=c,this.cabinas=[];for(let y=0;y<8;y++){let A=new Gn,D=["#ff3b5c","#ffb01f","#18b8c8","#8a3cff"][y%4];A.pon(new ii(.62,10,6,0,Fe,Math.PI/2,Math.PI/2),D),A.pon(new Yi(.75,.45,10),"#fff0c8",Kt(0,.7,0)),A.pon(new Ge(.03,.03,.7,4),"#fff0c8",Kt(.5,.3,0)),A.pon(new Ge(.03,.03,.7,4),"#fff0c8",Kt(-.5,.3,0));let U=A.malla(this.mat);t.add(U),this.cabinas.push(U)}for(let y of[-1,1])e.pon(new fi(.4,10,.4),"#5a1c70",Kt(10.5+y*2.6,3.6,-24,0,0,y*.32));let p=[],v=(y,A,D,U,B)=>{let G=Kt(y,0,A,0,B),O=U*.44;for(let z=0;z<D;z++){let $=z*U*.93+U*.46;for(let K=0;K<D-z;K++){let at=(K-(D-z-1)/2)*O*2.05;for(let J of[-1,1])p.push([G.clone().multiply(Kt(at+J*O*.5,$,0,0,J*.15,J*.25,U)),[0,1,2,1,0,2][(K*2+z+(J>0?1:0))%6]])}}};v(-7.2,-11.5,5,1.1,.22),v(-12.8,-10,5,1.3,.5),v(-3.2,-15,4,1.1,.05),v(-17.5,-12,6,1.5,.6),p.push([Kt(-10.4,2.5,-7.8,-.08,.34,-.05,5),1]),p.push([Kt(-15,2.1,-6.5,-.06,.6,.08,4.2),2]),this.naipes(p,t,.22);let x="#e5193f",g="#fff0d2",d="#1c6fd0",_="#ffb52a";this.carpa(e,5.6,-11,2.1,5,x,g,-.25),this.carpa(e,10.4,-9,2.6,6,d,g,-.45),this.carpa(e,15,-12,2.8,6.6,x,_,-.5),this.carpa(e,2,-15,1.7,4,_,x,0),this.carpa(e,8,-16,2.2,5.4,"#7a2cd0",g,-.2),this.carpa(e,19,-8,2.4,5.6,d,_,-.7);for(let[y,A,D]of[[3.4,-8,x],[13,-6.6,_]])e.pon(new fi(2,1,1),"#4a1a50",Kt(y,.5,A)),e.pon(new fi(1.9,.9,.1),"#ffdf7a",Kt(y,1.45,A-.3),.3),e.pon(new fi(2.3,.12,1.4),U=>Math.floor(U)%2?D:g,Kt(y,2.1,A+.1,.22));this.dado(e,-5,.55,-6,1.1,.5),this.dado(e,-7.2,.45,-5,.9,1.1),this.dado(e,-13,.8,-5.6,1.6,.3);for(let[y,A,D]of[[-3.6,-7,5],[-4.5,-7.6,8],[-9,-5.4,4],[-15.5,-4.6,7]])for(let U=0;U<D;U++)e.pon(new Ge(.42,.42,.13,14),B=>B<28?Math.floor(B/4)%2?"#fff":["#d8142f","#1f66d6","#0f9a52"][U%3]:["#d8142f","#1f66d6","#0f9a52"][U%3],Kt(y+Math.sin(U*9)*.05,.07+U*.14,A,0,U));for(let y=0;y<5;y++)e.pon(new ii(.5,12,8),["#ff2a3c","#18b8c8","#ffb01f"][y%3],Kt(5+y*2.3,.5,-5.4-y%2*1.6));let E=[[-16,-7],[-8.5,-6],[-2.2,-9],[3.2,-6.5],[9,-6.5],[16,-6]];for(let[y,A]of E)e.pon(new Ge(.06,.09,6.2,6),"#2c1038",Kt(y,3.1,A)),n.push([y,6.35,A,"#fff6d8",3]);let b=["#ffe27a","#ff5a8c","#6affb0","#6ad8ff","#ff9a3a"];for(let y=0;y<E.length-1;y++)for(let A of[0,1]){let D=E[y],U=E[y+1];for(let B=0;B<=18;B++){let G=B/18,O=D[0]+(U[0]-D[0])*G,z=D[1]+(U[1]-D[1])*G;n.push([O,6.1-A*1.1-Math.sin(G*Math.PI)*(1.1+A*.25),z,b[(B+y+A*2)%5],.85])}}this.luces(n,.34,t);let M=[];for(let y=0;y<10;y++){let A=y/10*Fe+Math.PI/2,D=y%2?.42:1;M.push([Math.cos(A)*D,Math.sin(A)*D])}let T=[];for(let y=0;y<20;y++){let A=y/20*Fe;T.push([.062*16*Math.sin(A)**3,.062*(13*Math.cos(A)-5*Math.cos(2*A)-2*Math.cos(3*A)-Math.cos(4*A))])}let L=[[0,1.1],[.38,.55],[.75,0],[.38,-.55],[0,-1.1],[-.38,-.55],[-.75,0],[-.38,.55]];this.neon(M,"#ffd23a",.07,t,.5,7.2,-10,.85),this.neon(T,"#ff3b8c",.07,t,7.5,7.4,-9.5,.9),this.neon(L,"#ff4a4a",.07,t,-5.5,7,-9,.85),this.neon(M,"#5ae0ff",.07,t,13,7.6,-10,.8),this.neon(L,"#ff7ae0",.07,t,-13,7.4,-9,.9);for(let y=0;y<3;y++)this.neon([[-.5,.8],[.5,.8],[.1,-.8]].flatMap((A,D,U)=>D<2?[A,[(A[0]+U[D+1][0])/2,(A[1]+U[D+1][1])/2]]:[A]),"#ffb01f",.07,t,-11.3+y*1.2,5.3,-7.4,.6);return t.add(e.malla(this.mat)),t}dado(t,e,i,n,r,a,o=0,l=0){let c=Kt(e,i,n,o,a,l);t.pon(new fi(r,r,r),"#fff6ea",c);let h=(f,u)=>{for(let[p,v]of u){let x=new Os(r*.095,10),g=f[0]==="z"?Kt(p*r,v*r,r*.503):f[0]==="x"?Kt(r*.503,v*r,p*r,0,Math.PI/2):Kt(p*r,r*.503,v*r,-Math.PI/2);t.pon(x,"#2a1030",c.clone().multiply(g))}};h("z",[[-.25,.25],[.25,.25],[0,0],[-.25,-.25],[.25,-.25]]),h("x",[[-.22,.22],[.22,-.22],[0,0]]),h("y",[[-.22,-.25],[-.22,0],[-.22,.25],[.22,-.25],[.22,0],[.22,.25]])}isla(t,e,i,n,r,a){let o=Qr(Math.round(e*31+n*17)),l=new Yi(r,r*1.9,9,3),c=l.attributes.position;for(let f=0;f<c.count;f++){let u=1+Math.sin(c.getX(f)*9.1+c.getZ(f)*7.3+c.getY(f)*4.1)*.11;c.setX(f,c.getX(f)*u),c.setZ(f,c.getZ(f)*u)}let h=l.toNonIndexed();if(h.computeVertexNormals(),t.pon(h,f=>["#9a4a7c","#8a3c74","#7a3070"][f%3],Kt(e,i-r*.95,n,Math.PI)),t.pon(new Ge(r*1.02,r*.96,.35,9),"#3fae8c",Kt(e,i,n)),a){let f={pon:(u,p,v,x)=>t.pon(u,p,Kt(e,i+.15,n).multiply(v),x)};this.carpa(f,0,0,r*.55,r*1.5,o()>.5?"#e5193f":"#1c6fd0",o()>.5?"#fff0d2":"#ffb52a",o()-.5)}}aerostato(t,e,i,n,r,a,o){let l=new ii(1,20,12),c=l.attributes.position;for(let h=0;h<c.count;h++)if(c.getY(h)<0){let f=1+c.getY(h)*.42;c.setX(h,c.getX(h)*f),c.setZ(h,c.getZ(h)*f),c.setY(h,c.getY(h)*1.25)}l.computeVertexNormals(),t.pon(l,(h,f,u)=>{let p=Math.atan2(f.getZ(Math.floor(u/3)*3%f.count),f.getX(Math.floor(u/3)*3%f.count));return Math.floor(h%40/4)%2?a:o},Kt(e,i,n,0,0,0,r)),t.pon(new fi(.42,.36,.42),"#8a4a2c",Kt(e,i-r*1.9,n,0,.4,0,r));for(let h of[-1,1])t.pon(new Ge(.012,.012,.7,4),"#4a2050",Kt(e+h*.2*r,i-r*1.5,n,0,0,h*-.1,r))}islas(){let t=new Ze,e=new Gn,i=[];t.position.y=0;let n=new Yi(15,13,14,3),r=n.attributes.position;for(let h=0;h<r.count;h++){let f=1+Math.sin(r.getX(h)*1.7+r.getY(h)*2.3+r.getZ(h))*.1;r.setX(h,r.getX(h)*f),r.setZ(h,r.getZ(h)*.5*f)}let a=n.toNonIndexed();a.computeVertexNormals(),e.pon(a,h=>["#8a3c74","#7a3070","#9a4a7c"][h%3],Kt(0,-6.9,-2,Math.PI));for(let[h,f,u,p,v]of[[-10,3.5,-17,2.4,1],[9,5.5,-19,3,1],[3,1,-24,2.6,1],[-19,1,-13,2.6,1],[19,1.5,-14,3,1],[-4,8.5,-30,3.4,1],[15,10,-32,3.2,1],[-15,11,-34,3,0]])this.isla(e,h,f,u,p,v);for(let[h,f,u,p,v,x]of[[-6,8.8,-20,1.9,"#ff3b4c","#fff0d2"],[4.6,10,-24,2.1,"#e5193f","#ffb52a"],[12.5,8,-15,1.5,"#8a3cff","#ffd0e8"],[-14,7.4,-15,1.4,"#18a8c8","#fff0d2"],[0,13,-36,2.4,"#ff8a1f","#fff0d2"]])this.aerostato(e,h,f,u,p,v,x);let o=Qr(8);for(let h=0;h<26;h++)i.push([Kt(o()*44-22,o()*14-1,-8-o()*18,o()*2,o()*6,o()*6,1+o()*1.1),h%3]);this.flotan=this.naipes(i,t,.75);for(let h=0;h<9;h++)this.dado(e,o()*40-20,o()*12+1,-9-o()*14,.7+o()*.8,o()*6,o()*6,o()*6);t.add(e.malla(this.mat));let l=new Yt({uniforms:this.u,transparent:!0,depthWrite:!1,vertexShader:"varying vec3 w; varying float d; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 v=viewMatrix*q; d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:`${Ui} uniform float uT; uniform vec3 uNiebla; varying vec3 w; varying float d; void main(){ vec2 p=w.xz*.016; float v=ruido(p+vec2(uT*.004,0.))*.7+fino(p*.8-vec2(uT*.003,0.))*.3; vec3 k=mix(vec3(.86,.3,.42),vec3(1.,.52,.38),smoothstep(.44,.45,v)); k=mix(k,vec3(1.,.74,.5),smoothstep(.56,.57,v)); k=mix(k,vec3(1.,.9,.72),smoothstep(.67,.68,v)); k=mix(k,vec3(1.,.66,.46),clamp(d/90.,0.,1.)*.8); gl_FragColor=vec4(k,1.); }`}),c=new $t(new ke(220,130),l);return c.rotation.x=-Math.PI/2,c.position.set(0,-9,-40),c.renderOrder=-6,t.add(c),t}espacio(){let t=new Ze,e=new Gn,i=Qr(21),n=[],r=document.createElement("canvas");r.width=1024,r.height=512;let a=r.getContext("2d");a.fillStyle="#ff9d2a",a.fillRect(0,0,1024,512),a.fillStyle="#ffb648";for(let u=0;u<40;u++)a.beginPath(),a.ellipse(i()*1024,i()*512,20+i()*60,8+i()*18,0,0,Fe),a.fill();a.fillStyle="#4a1430";for(let u of[200,312])a.beginPath(),a.ellipse(u,205,17,34,0,0,Fe),a.fill();a.fillStyle="#e8193c",a.beginPath(),a.arc(256,248,20,0,Fe),a.fill(),a.strokeStyle="#c0122e",a.lineWidth=14,a.lineCap="round",a.beginPath(),a.moveTo(148,276),a.quadraticCurveTo(256,390,364,276),a.stroke();let o=new Mi(r);o.colorSpace=Ue;let l=new Yt({uniforms:{t:{value:o},uLuz:this.u.uLuz},vertexShader:"varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u=uv; n=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform sampler2D t; uniform vec3 uLuz; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n); float d=smoothstep(-.02,.03,dot(N,uLuz)); vec3 c=texture2D(t,u).rgb*mix(vec3(.34,.16,.5),vec3(1.05),d); float r=1.-max(dot(N,normalize(v)),0.); c+=vec3(1.,.5,.3)*smoothstep(.55,1.,r)*.9; gl_FragColor=vec4(c,1.); }"});this.planeta=new $t(new ii(8.5,40,26),l),this.planeta.position.set(11,7.5,-36),this.planeta.rotation.y=Math.PI+.12+Math.PI/2*0,t.add(this.planeta);let c=new $t(new ii(3.2,26,18),tr("#e0305a"));c.position.set(-16,4,-34),t.add(c);let h=new $t(new Cr(4,5.6,48),new Xi({color:"#ffb03a",side:we,transparent:!0,opacity:.85}));h.position.copy(c.position),h.rotation.set(1.25,.3,0),t.add(h);let f=new Ze;for(let u=0;u<44;u++){let p=u/44*Fe;n.push([Kt(Math.cos(p)*14,Math.sin(p)*14,0,0,.1,p-Math.PI/2,1.7),u%3])}this.naipes(n,f,.8),f.position.set(0,4,-17),f.rotation.x=-.5,t.add(f),this.anillo=f;for(let u=0;u<16;u++)this.dado(e,i()*44-22,i()*16-3,-11-i()*18,.7+i()*1.3,i()*6,i()*6,i()*6);for(let u=0;u<16;u++){let p=["#d8142f","#1f66d6","#0f9a52"][u%3];e.pon(new Ge(.8,.8,.2,16),v=>v<32&&Math.floor(v/4)%2?"#fff":p,Kt(i()*44-22,i()*15-3,-10-i()*16,i()*6,i()*6,0))}return e.pon(new Ge(15.3,13.6,.7,40,1,!0),"#3a2a9c",Kt(0,-.38,0)),e.pon(new Yi(13.6,7,12),u=>["#2a1a7c","#34208c","#22166a"][u%3],Kt(0,-4.2,0,Math.PI)),t.add(e.malla(this.mat)),t}pon(t){this.grupos[t]||(this.grupos[t]=this[t](),this.escena.add(this.grupos[t]));for(let n in this.grupos)this.grupos[n].visible=n===t;this.lugar=t;let e=Wx[t],i=this.uc;i.a.value.set(e.arriba),i.b.value.set(e.medio),i.c.value.set(e.abajo),i.n1.value.set(e.nube),i.n2.value.set(e.nube2),i.l.value.set(...e.luna),i.lr.value=e.lunaR,i.lc.value.set(e.lunaC),i.cant.value=e.cant,i.es.value=e.estrellas||0,this.u.uNiebla.value.set(e.niebla),this.u.uND.value.set(...e.nd),xn.uSombra.value.set(e.sombra),this.up.uLugar.value=t==="feria"?0:t==="islas"?1:2;for(let n of this.up.uCr.value)n.w=9}prepara(){for(let t of["islas","espacio"])this.grupos[t]||(this.grupos[t]=this[t](),this.grupos[t].visible=!1,this.escena.add(this.grupos[t]))}anima(t,e,i,n){this.t+=t;let r=this.t;this.u.uT.value=r,this.uc.inv.value.copy(e.projectionMatrix).multiply(e.matrixWorldInverse).invert(),this.uc.cam.value.copy(e.position),this.ucx.value=e.position.x,this.up.uGrieta.value+=(n-this.up.uGrieta.value)*(1-Math.exp(-3*t));for(let a of this.up.uCr.value)a.w<1&&(a.w+=t/7);i.forEach((a,o)=>this.up.uSomb.value[o].set(a.x,0,Math.max(0,.9-a.y*.13)*(a.ver===!1?0:1))),this.ruleta&&(this.ruleta.rotation.z=-r*.12,this.noria.rotation.z=r*.09,this.cabinas.forEach((a,o)=>{let l=r*.09+o/8*Fe;a.position.set(10.5+Math.cos(l)*7.2,7.5+Math.sin(l)*7.2,-23.6),a.rotation.z=Math.sin(r*1.3+o)*.08})),this.flotan&&(this.flotan.position.y=Math.sin(r*.5)*.4),this.anillo&&(this.anillo.rotation.z=r*.1,this.planeta.rotation.z=Math.sin(r*.4)*.06),this.neones&&this.neones.forEach((a,o)=>{let l=(.75+.25*Math.sin(r*5+o*2))*(Math.sin(r*31+o*17)>-.97?1:.35);a.material.color.copy(a.userData.c).multiplyScalar(l)}),this.globos.forEach(a=>{let o=a.userData;o.y+=o.v*t,o.y>13&&(o.y=-1),a.position.set(o.x+Math.sin(r*.7+o.f)*.5,o.y,o.z),a.visible=this.lugar!=="espacio"})}}});var jd,_l,Qd=ai(()=>{tn();Qs();jr();jd="varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",_l=class{constructor(t){this.r=t;let e={type:ci,format:hi,minFilter:Pe,magFilter:Pe,depthBuffer:!1};this.masc=new Le(4,4,e),this.a=new Le(4,4,e),this.b=new Le(4,4,e),this.u={uM:{value:null},uP:{value:null},uRuido:{value:vn()},uInv:{value:new Xt},uPrev:{value:new Xt},uCam:{value:new F},uDt:{value:.016},uT:{value:0},uF:{value:new St},uSube:{value:new St(3,3)},uVP:{value:new Xt}},this.paso=new Yt({uniforms:this.u,depthTest:!1,depthWrite:!1,vertexShader:jd,fragmentShader:`${Ui} uniform sampler2D uM,uP; uniform mat4 uInv,uPrev,uVP; uniform vec3 uCam; uniform float uDt,uT; uniform vec2 uF,uSube; varying vec2 p;
      vec2 de(vec3 w,mat4 m){ vec4 q=m*vec4(w,1.); return q.xy/q.w*.5+.5; }
      void main(){ vec4 q=uInv*vec4(p*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uCam); float s=-uCam.z/min(d.z,-.02); vec3 w=uCam+d*s;
        float n=fino(vec2(w.x*.15,w.y*.055-uT*.36)), n2=ruido(vec2(w.x*.16+uT*.05,w.y*.09-uT*.3)); vec2 v=vec2((n-.5)*4.4,1.); 
        vec2 a=de(w-vec3(v.x*uDt,uSube.x*(.6+n2*.9)*uDt,0.),uPrev), b=de(w-vec3(v.x*uDt,uSube.y*(.6+n2*.9)*uDt,0.),uPrev); float h0=texture2D(uP,a).r, h1=texture2D(uP,b).g; 
        if(a.x<0.||a.x>1.||a.y>1.||a.y<0.) h0=0.; if(b.x<0.||b.x>1.||b.y>1.||b.y<0.) h1=0.;
        float cut=(.3+5.6*pow(n,2.3)+1.3*n2*n2)*uDt; h0=max(0.,h0-cut); h1=max(0.,h1-cut);
        vec2 m=texture2D(uM,p).rg; vec2 g=vec2(0.); for(int i=0;i<8;i++){ float k=float(i)*.7854; vec2 o=vec2(cos(k),sin(k)); g=max(g,texture2D(uM,de(w+vec3(o*.075,0.),uVP)).rg); g=max(g,texture2D(uM,de(w+vec3(o*(.13+n*.09),0.),uVP)).rg*.8); }
        g=min(g,1.); gl_FragColor=vec4(max(h0,g.x*uF.x*(.9+.1*n)),max(h1,g.y*uF.y*(.9+.1*n)),m.r,m.g); }`}),this.ud={uH:{value:null},uRuido:this.u.uRuido,c1:{value:[new dt,new dt]},c2:{value:[new dt,new dt]},c3:{value:[new dt,new dt]},uF:this.u.uF,uPx:{value:new St}};let i=new Yt({uniforms:this.ud,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:jd,fragmentShader:`uniform sampler2D uH; uniform vec3 c1[2],c2[2],c3[2]; uniform vec2 uF,uPx; varying vec2 p;
      vec4 capa(float h,float borde,float m,vec3 a,vec3 b,vec3 c,float f){ float w=.02; float fu=smoothstep(.1,.1+w,h), de=smoothstep(.4,.4+w,h), cl=smoothstep(.7,.74,h); vec3 k=mix(b,a,de); k=mix(k,mix(a,c,.3),cl*.35); k=mix(k,c*1.25,borde*min(1.,f*1.3)); float al=max(fu*(.82+.18*de),borde*min(1.,f*1.3)); return vec4(k,al); }
      void main(){ vec4 h=texture2D(uH,p); vec2 bo=vec2(0.); for(int i=0;i<6;i++){ float k=float(i)*1.0472; bo+=texture2D(uH,p+vec2(cos(k),sin(k))*uPx).ba; } bo=smoothstep(.02,.3,bo/6.);
        vec4 a=capa(h.r,bo.x,h.b,c1[0],c2[0],c3[0],uF.x), b=capa(h.g,bo.y,h.a,c1[1],c2[1],c3[1],uF.y); vec4 z=h.r>h.g?a:b, y=h.r>h.g?b:a; vec3 k=mix(y.rgb,z.rgb,z.a); float al=max(z.a,y.a); if(al<.01) discard; gl_FragColor=vec4(k,al); }`});this.quad=new $t(new ke(2,2),i),this.quad.frustumCulled=!1,this.quad.renderOrder=8,this.esc=new Wi,this.fs=new $t(new ke(2,2),this.paso),this.fs.frustumCulled=!1,this.esc.add(this.fs),this.co=new fn(-1,1,1,-1,0,1),this.prev=new Xt,this.negro=new dt(0),this.t=0}tam(t,e){for(let i of[this.masc,this.a,this.b])i.setSize(Math.max(8,t|0),Math.max(8,e|0));this.alto=e}colores(t,e,i=1){let n=this.tmp||(this.tmp=new dt);this.ud.c1.value[t].lerp(n.set(e[0]),i),this.ud.c2.value[t].lerp(n.set(e[1]),i),this.ud.c3.value[t].lerp(n.set(e[2]),i)}calcula(t,e,i,n,r,a,o){let l=this.r,c=this.u;this.t+=i;let h=e.layers.mask,f=t.background;e.layers.set(Sh),l.setRenderTarget(this.masc),l.setClearColor(this.negro,0),l.clear(),l.render(t,e),e.layers.mask=h;let u=new Xt().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);c.uInv.value.copy(u).invert(),c.uVP.value.copy(u),c.uPrev.value.copy(this.prev),c.uCam.value.copy(e.position),c.uDt.value=Math.min(.05,i),c.uT.value=this.t,c.uF.value.set(n,r),c.uSube.value.set(a,o),c.uM.value=this.masc.texture,c.uP.value=this.a.texture,l.setRenderTarget(this.b),l.render(this.esc,this.co),l.setRenderTarget(null),this.prev.copy(u);let p=this.a;this.a=this.b,this.b=p,this.ud.uH.value=this.a.texture;let v=this.alto/(2*Math.tan(e.fov*Math.PI/360)*e.position.z);this.ud.uPx.value.set(.028*v/this.a.width,.028*v/this.a.height)}limpia(){let t=this.r;for(let e of[this.a,this.b])t.setRenderTarget(e),t.setClearColor(this.negro,0),t.clear();t.setRenderTarget(null)}}});var qx,bl,tf=ai(()=>{tn();Qs();qx="varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",bl=class{constructor(t,e){this.r=t;let i={type:ci,minFilter:Pe,magFilter:Pe,depthBuffer:!1};this.rt=new Le(4,4,{...i,depthBuffer:!0,samples:e>0?4:0}),this.n=e>1?5:4,this.baj=[],this.sub=[];for(let a=0;a<this.n;a++)this.baj.push(new Le(4,4,i)),this.sub.push(new Le(4,4,i));let n=(a,o)=>new Yt({uniforms:a,depthTest:!1,depthWrite:!1,vertexShader:qx,fragmentShader:o});this.mB=n({t:{value:null},px:{value:new St},u:{value:0}},"uniform sampler2D t; uniform vec2 px; uniform float u; varying vec2 p; vec3 g(vec2 o){ vec3 c=min(texture2D(t,p+o*px).rgb,vec3(6.)); if(u>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.12,2.1,l)*.8; } return c; } void main(){ gl_FragColor=vec4((g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.)))*.25,1.); }"),this.mS=n({t:{value:null},b:{value:null},px:{value:new St}},"uniform sampler2D t,b; uniform vec2 px; varying vec2 p; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ float w=(i==0?2.:1.)*(j==0?2.:1.)/16.; c+=texture2D(t,p+vec2(float(i),float(j))*px).rgb*w; } gl_FragColor=vec4(texture2D(b,p).rgb*.8+c*.72,1.); }");let r=()=>({value:new dt});this.u={t:{value:null},b:{value:null},h:{value:null},uRuido:{value:vn()},asp:{value:1.6},uT:{value:0},cen:{value:new St(.5,.5)},radial:{value:0},tinte:r(),tinteK:{value:0},flash:{value:0},flashC:r(),lin:{value:0},linC:r(),imp:{value:0},impA:r(),impB:r(),impS:{value:0},vin:{value:.34},abe:{value:0},osc:{value:0},bl:{value:.5}},this.mF=n(this.u,`${Ui} uniform sampler2D t,b,h; uniform float asp,uT,radial,tinteK,flash,lin,imp,impS,vin,abe,osc,bl; uniform vec2 cen; uniform vec3 tinte,flashC,linC,impA,impB; varying vec2 p;
      float az(float n){ return fract(sin(n*91.7+impS*13.1)*43758.5453); }
      float tinta(float a,float l,float n,float k){ float c=(a/6.28318+.5)*n; float i=floor(c), f=abs(fract(c)-.5); float r=az(i), q=.12+.5*az(i+40.); return step(q*(1.3-l*k),.0)+ (1.-smoothstep(0.,.02,f-(.5*smoothstep(q,q+.9,l)*(.35+r)))); }
      void main(){ vec2 v=(p-cen)*vec2(asp,1.); float l=length(v), an=atan(v.y,v.x); vec3 c=vec3(0.);
        if(radial>.002){ for(int i=0;i<9;i++){ float k=1.-radial*float(i)/8.*.22*smoothstep(.02,.5,l); c+=texture2D(t,cen+(p-cen)*k).rgb; } c/=9.; } else c=texture2D(t,p).rgb;
        if(abe>.001){ vec2 o=(p-.5)*abe*.03; c.r=texture2D(t,p+o).r; c.b=texture2D(t,p-o).b; }
        c=c*(1.-osc*.72); c+=texture2D(b,p).rgb*bl*.5;
        if(tinteK>.002){ float y=dot(c,vec3(.3,.55,.15)); vec3 d=mix(tinte*vec3(.16,.08,.3),tinte*1.25,smoothstep(0.,.5,y)); d=mix(d,vec3(1.25),smoothstep(.55,1.25,y)); c=mix(c,d,tinteK); }
        if(lin>.002){ float q=an/6.28318+.5; float f=fino(vec2(q*1.,floor(uT*18.)*.137)), g=fino(vec2(q*3.,floor(uT*18.)*.31)); float e=smoothstep(.62,.74,f*.6+g*.5)*smoothstep(.34,.85,l); c=mix(c,linC*1.15,e*lin*.85); }
        if(imp>.002){ float y=dot(texture2D(t,p).rgb,vec3(.33)); vec2 m=texture2D(h,p).ba; float s=smoothstep(.3,.6,max(m.x,m.y)); float f=step(.42,y*.9+.14); float ra=(an/6.28318+.5)*96.; float i=floor(ra), q=abs(fract(ra)-.5)*2.; float r0=.1+.42*az(i), an2=smoothstep(r0,r0+.75,l)*(.55+.6*az(i+9.)); float ray=1.-smoothstep(an2-.04,an2+.02,q); float luz=max(f*.0+1.,0.); luz*=1.-ray; luz*=mix(1.,f,.28*step(.18,l)); luz=mix(luz,step(.5,1.-f),s); vec3 k=mix(impB,impA,luz); k=mix(k,mix(vec3(0.),vec3(.95,.02,.08),step(.5,f)),s*step(.5,impS-floor(impS/2.)*2.)); c=mix(c,k,imp); }
        c=mix(c,flashC*1.2,clamp(flash*(1.-imp),0.,.9)); float vi=length((p-.5)*vec2(1.1,1.25)); c*=1.-vin*smoothstep(.36,.92,vi)*(1.-imp); 
        c=max(c,0.); float mx=max(c.r,max(c.g,c.b)); c=mix(c,vec3(min(mx,1.15)),smoothstep(1.,3.2,mx)*.75); c=min(c,1.); c=pow(c,vec3(.93)); float gr=texture2D(uRuido,p*vec2(asp,1.)*3.+fract(uT*7.3)).a; c+=(gr-.5)*.018;
        gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }`),this.esc=new Wi,this.q=new $t(new ke(2,2),this.mB),this.q.frustumCulled=!1,this.esc.add(this.q),this.co=new fn(-1,1,1,-1,0,1),this.impT=0,this.cola=[]}tam(t,e){this.rt.setSize(t,e);let i=t,n=e;for(let r=0;r<this.n;r++)i=Math.max(2,i>>1),n=Math.max(2,n>>1),this.baj[r].setSize(i,n),this.sub[r].setSize(i,n);this.u.asp.value=t/e}pasa(t,e){this.q.material=t,this.r.setRenderTarget(e),this.r.render(this.esc,this.co)}impacto(t,e){if(this.suave){this.destello(.35,t[0][1]);return}this.cola=t.map(i=>i.slice()),e&&this.u.cen.value.copy(e),this.u.impS.value=Math.floor(this.u.impS.value+2)%90+1}destello(t,e){let i=this.u;i.flash.value=Math.max(i.flash.value,this.suave?t*.3:t),e&&i.flashC.value.set(e)}tinte(t,e,i){let n=this.u;e>=n.tinteK.value*.8&&(n.tinte.value.set(t),n.tinteK.value=Math.max(n.tinteK.value,this.suave?e*.6:e),this.baja=i||3.2)}anima(t){let e=this.u;if(e.uT.value=(e.uT.value+t)%600,e.flash.value*=Math.exp(-9*t),e.flash.value<.004&&(e.flash.value=0),e.tinteK.value*=Math.exp(-(this.baja||3.2)*t),e.tinteK.value<.004&&(e.tinteK.value=0),e.radial.value*=Math.exp(-6.5*t),e.abe.value*=Math.exp(-7*t),this.cola.length){let i=this.cola[0];e.imp.value=1,e.impA.value.set(i[1]),e.impB.value.set(i[2]),i[3]!==this.ult&&(e.impS.value+=1,this.ult=i[3]),i[0]-=t,i[0]<=0&&this.cola.shift()}else e.imp.value=0,this.ult=null}saca(t){let e=this.baj,i=this.sub,n=(o,l)=>o.uniforms.px.value.set(1/l.width,1/l.height),r=this.rt;for(let o=0;o<this.n;o++)this.mB.uniforms.t.value=r.texture,this.mB.uniforms.u.value=o?0:1,n(this.mB,r),this.pasa(this.mB,e[o]),r=e[o];let a=e[this.n-1];for(let o=this.n-2;o>=0;o--)this.mS.uniforms.t.value=a.texture,this.mS.uniforms.b.value=e[o].texture,n(this.mS,a),this.pasa(this.mS,i[o]),a=i[o];this.u.t.value=this.rt.texture,this.u.b.value=a.texture,this.u.h.value=t,this.pasa(this.mF,null)}}});var ls,Ut,ta,cs,ef,_n,Ml,nf=ai(()=>{tn();jr();Qs();ls=Math.PI*2,Ut=(s=1,t)=>t==null?Math.random()*s:s+Math.random()*(t-s),ta=`attribute vec4 iP; attribute vec4 iV; attribute vec4 iC; attribute vec4 iD; uniform float uT; 
  /* iP: lugar, hora \xB7 iV: velocidad, vida \xB7 iC: color, tama\xF1o \xB7 iD: roce, gravedad, azar, tipo */
  float edad(){ return uT-iP.w; } vec3 lugar(float t){ float k=max(iD.x,.01); vec3 p=iP.xyz+iV.xyz*(1.-exp(-k*t))/k; p.y-=.5*iD.y*t*t; return p; } vec3 veloc(float t){ vec3 v=iV.xyz*exp(-iD.x*t); v.y-=iD.y*t; return v; }`,cs=class{constructor(t,e,i,n,r){this.n=e,this.i=0;let a=this.g=new es;a.index=i.index;for(let o in i.attributes)a.setAttribute(o,i.attributes[o]);a.instanceCount=e;for(let o of["iP","iV","iC","iD"]){let l=new In(new Float32Array(e*4),4);l.setUsage(Wr),a.setAttribute(o,l),this[o]=l}for(let o=0;o<e;o++)this.iP.array[o*4+3]=-99;this.m=new $t(a,n),this.m.frustumCulled=!1,this.m.renderOrder=r,t.add(this.m)}echa(t,e,i,n,r,a,o,l,c,h,f,u,p=0){let v=this.i=(this.i+1)%this.n,x=v*4;this.iP.array.set([e,i,n,t],x),this.iV.array.set([r,a,o,l],x),this.iC.array.set([c.r,c.g,c.b,h],x),this.iD.array.set([f,u,Math.random(),p],x),this.sucio=1}sube(){this.sucio&&(this.iP.needsUpdate=this.iV.needsUpdate=this.iC.needsUpdate=this.iD.needsUpdate=!0,this.sucio=0)}},ef={},_n=s=>ef[s]||(ef[s]=new dt(s)),Ml=class{constructor(t,e){this.esc=t,this.cal=e,this.t=0,this.uT={value:0};let i=e>1?1:e?.65:.4;this.q=i;let n={value:vn()},r=new ke(1,1),a=l=>Object.assign({transparent:!0,depthWrite:!1},l);this.chispas=new cs(t,Math.round(700*i),r,new Yt(a({uniforms:{uT:this.uT},blending:Ji,side:we,vertexShader:`${ta} varying vec2 u; varying vec4 c; void main(){ float t=edad(), k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t), v=veloc(t); vec4 a=viewMatrix*vec4(w,1.); vec3 d=mat3(viewMatrix)*v; float s=length(d.xy); vec2 e=s>.01?d.xy/s:vec2(0.,1.); float l=iC.w*(1.+s*.28*iD.w), g=iC.w*(1.-k*k)*.55; a.xy+=e*position.y*l+vec2(-e.y,e.x)*position.x*g; u=uv-.5; c=vec4(iC.rgb,1.-k*k); gl_Position=projectionMatrix*a; }`,fragmentShader:"varying vec2 u; varying vec4 c; void main(){ float l=1.-smoothstep(.0,.5,length(u*vec2(1.,1.))); float n=smoothstep(.28,.0,length(u)); gl_FragColor=vec4((c.rgb*l*1.2+n*.8)*c.a,1.); }"})),30);let o=new ts(.5,0);this.rocas=new cs(t,Math.round(150*i),o,new Yt({uniforms:{uT:this.uT,uLuz:xn.uLuz,uSombra:xn.uSombra},transparent:!0,vertexShader:`${ta} varying vec3 n; varying vec3 c; mat3 gira(vec3 a,float t){ float s=sin(t),q=cos(t); vec3 k=a*(1.-q); return mat3(k.x*a.x+q,k.x*a.y+s*a.z,k.x*a.z-s*a.y,k.y*a.x-s*a.z,k.y*a.y+q,k.y*a.z+s*a.x,k.z*a.x+s*a.y,k.z*a.y-s*a.x,k.z*a.z+q); } void main(){ float t=edad(), k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t); w.y=max(w.y,iC.w*.3*step(0.,iP.y+.3)+min(0.,iP.y+.3)*99.); mat3 g=gira(normalize(vec3(iD.z-.5,.6,fract(iD.z*7.)-.5)),t*(4.+iD.z*9.)+iD.z*9.); float s=iC.w*(1.-smoothstep(.75,1.,k)); n=g*normal; c=iC.rgb; gl_Position=projectionMatrix*viewMatrix*vec4(w+g*(position*vec3(1.,.72+iD.z*.4,1.))*s,1.); }`,fragmentShader:"uniform vec3 uLuz,uSombra; varying vec3 n; varying vec3 c; void main(){ float d=dot(normalize(n),uLuz); gl_FragColor=vec4(c*mix(uSombra*.5,vec3(1.1),step(.08,d)),1.); }"}),17),this.papeles=new cs(t,Math.round(260*i),new ke(.72,1),new Yt({uniforms:{uT:this.uT,t:{value:Hn()}},transparent:!0,side:we,vertexShader:`${ta} varying vec2 u; varying vec4 c; varying float z; void main(){ float t=edad(), k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t); if(iP.y>-.4) w.y=max(w.y,.04); vec3 p=position*iC.w*(1.-smoothstep(.8,1.,k)); float a=t*(5.+iD.z*9.)+iD.z*20., b=t*(3.+fract(iD.z*5.)*7.); p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz; p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy; z=.7+.5*abs(cos(a)); c=vec4(iC.rgb,iD.w); u=vec2((uv.x+max(0.,iD.w-1.))/4.,uv.y); gl_Position=projectionMatrix*viewMatrix*vec4(w+p,1.); }`,fragmentShader:"uniform sampler2D t; varying vec2 u; varying vec4 c; varying float z; void main(){ vec3 k=c.a>.5?texture2D(t,u).rgb*c.rgb:c.rgb; gl_FragColor=vec4(k*z,1.); }"}),18),this.humo=new cs(t,Math.round(130*i),new ts(.5,2),new Yt({uniforms:{uT:this.uT,uLuz:xn.uLuz,uRuido:n},transparent:!0,vertexShader:`uniform sampler2D uRuido; ${ta} varying vec3 n; varying vec3 c; varying float k; varying vec3 v; void main(){ float t=edad(); k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t); float s=iC.w*(1.-pow(1.-min(1.,k*3.2),3.))*(1.-smoothstep(.45,1.,k)); float b=texture2D(uRuido,position.xy*.35+position.z*.2+iD.z).r; n=normal; c=iC.rgb; s*=smoothstep(3.,11.,distance(cameraPosition,w)); vec3 q=w+position*s*(.75+b*.6); v=cameraPosition-q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,fragmentShader:"uniform vec3 uLuz; varying vec3 n; varying vec3 c; varying float k; varying vec3 v; void main(){ vec3 N=normalize(n); float d=dot(N,uLuz), r=1.-max(0.,dot(N,normalize(v))); vec3 q=c*mix(.42,1.,step(.0,d)); q=mix(q,c*1.5+.12,step(.55,d)); q=mix(q,vec3(.16,.06,.22),step(.8,r)*.75); gl_FragColor=vec4(q,1.); }"}),16),this.sellos=new cs(t,Math.round(70),r,new Yt(a({uniforms:{uT:this.uT,uRuido:n},blending:Nr,blendSrc:Ur,blendDst:ks,side:we,depthTest:!1,vertexShader:`${ta} varying vec2 u; varying vec3 c; varying float k; varying float s; varying float a; void main(){ float t=edad(); k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } a=iD.w; s=iD.z; u=uv*2.-1.; c=iC.rgb; float g=iV.x, x=cos(g),y=sin(g); vec2 p=mat2(x,y,-y,x)*position.xy*2.*iC.w*vec2(iV.y,1.); if(a>4.5&&a<5.5){ gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+vec3(p.x,0.,p.y),1.); } else { vec4 q=viewMatrix*vec4(iP.xyz,1.); q.xy+=p; gl_Position=projectionMatrix*q; } }`,fragmentShader:`${Ui} varying vec2 u; varying vec3 c; varying float k; varying float s; varying float a; float az(float n){ return fract(sin(n*91.7+s*57.)*43758.5453); }
      void main(){ float l=length(u), an=atan(u.y,u.x)/6.28318+.5; vec3 q=vec3(0.); float al=0.;
        if(a<.5){ float n=26., x=an*n, i=floor(x), f=abs(fract(x)-.5)*2.; float la=(.35+.65*az(i))*smoothstep(0.,.16,k); float an2=(1.-l/la)*.62*(1.-k*.8); float r=smoothstep(an2+.06,an2-.02,f)*step(l,la)*step(k*.75*la,l+.05); float nu=smoothstep(.3*(1.-k),.0,l); q=mix(c*1.3,vec3(1.9),smoothstep(.4,.0,l)); al=(r+nu)*(1.-k*k); q=q*al; al*=.85; }
        else if(a<1.5||a>4.5&&a<5.5){ float ra=1.-pow(1.-k,3.2); ra*=.92; float on=(fino(vec2(an*2.,s+k*.25))-.5)*.16+(ruido(vec2(an,s*3.))-.5)*.1; float d=abs(l-ra*(1.+on*.7)); float g=.02*(1.-k)+.004; float bo=smoothstep(g*1.5,g*.6,d); float de=step(l,ra*(1.+on*.7)); q=mix(vec3(1.25),c*1.3,.25)*bo+c*.8*exp(-d*18.)*(1.-k); q+=c*de*.32*(1.-k)*(1.-k)*(a<1.5?1.:.3); al=clamp(bo+exp(-d*18.)*.35,0.,1.)*(1.-k*k); q*=1.-k*k; }
        else if(a<2.5){ float r1=smoothstep(.98,.95,l), o=length(u-vec2(-.30-.34*k,.06)); float h=smoothstep(.80,.84,o)*r1; float ar=smoothstep(-.9+k*1.5,-.7+k*1.5,u.y*(s>.5?1.:-1.)); h*=ar; float nu=smoothstep(1.02,1.24,o)*r1*ar; q=mix(c*1.12,vec3(1.2),nu*.7)*h*(1.-k*k*k); al=h*(1.-k*k*k); }
        else if(a<3.5){ float g=pow(max(0.,1.-l),2.2)*(1.-k); q=c*g*1.3+vec3(1.)*pow(max(0.,1.-l*1.6),4.)*(1.-k); al=0.; }
        else if(a<4.5){ float g=max(smoothstep(.055*(1.-l),.0,abs(u.x)),smoothstep(.055*(1.-l),.0,abs(u.y)))*(1.-k); float n=smoothstep(.2,.0,l)*(1.-k); q=mix(c*1.3,vec3(1.8),n)*(g+n); al=0.; }
        else { float r=1.-pow(1.-k,2.); float n=celda(u*.5+s); float d=abs(l-r*.8)-.1*(1.-k); float h=smoothstep(.02,-.02,d+(n-.5)*.2)*(1.-k); q=c*1.4*h; al=h*.7; }
        gl_FragColor=vec4(q,al); }`})),32),this.armaRelampagos(),this.armaRayos(),this.armaTiros(),this.armaEspeciales(n)}sello(t,e,i,n,r,a,o,l=0,c=1){let h=this.sellos,f=h.i=(h.i+1)%h.n,u=f*4,p=_n(o);h.iP.array.set([e,i,n,this.t],u),h.iV.array.set([l,c,0,a],u),h.iC.array.set([p.r,p.g,p.b,r],u),h.iD.array.set([0,0,Math.random(),t],u),h.sucio=1}explota(t,e,i,n,r,a={}){let o=_n(n);i=Math.round(i*this.q);for(let l=0;l<i;l++){let c=a.dir==null?Ut(ls):a.dir+Ut(-1,1)*(a.abre||.5),h=Ut(-.7,.7),f=r*Ut(.25,1);this.chispas.echa(this.t,t,e,a.z||0,Math.cos(c)*f*Math.cos(h),Math.sin(c)*f*Math.cos(h),Math.sin(h)*f,Ut(.25,.75)*(a.vida||1),o,(a.tam||.09)*Ut(.5,1.3),a.roce||3.2,a.grav==null?7:a.grav,1)}}piedras(t,e,i,n,r,a=.3,o={}){i=Math.round(i*this.q);for(let l=0;l<i;l++){let c=Ut(ls);this.rocas.echa(this.t,t+Math.cos(c)*Ut(.5),e,Math.sin(c)*Ut(.5),Math.cos(c)*n*Ut(.15,.7),n*Ut(.45,1.15),Math.sin(c)*n*Ut(.1,.5),Ut(.8,1.7),_n(Array.isArray(r)?r[l%r.length]:r),a*Ut(.35,1.25),.5,o.grav||17)}}cartas(t,e,i,n,r={}){i=Math.round(i*this.q);for(let a=0;a<i;a++){let o=Ut(ls);this.papeles.echa(this.t,t+Ut(-.4,.4),e,Ut(-.5,.5),Math.cos(o)*n*Ut(.2,1),(r.arriba||0)+Math.sin(o)*n*Ut(.2,1),Ut(-.4,.5)*n,Ut(.9,2),_n("#fff"),(r.tam||.42)*Ut(.6,1.2),1.6,4.5,1+Math.floor(Ut(3)))}}trozos(t,e,i,n,r,a=.5){i=Math.round(i*this.q);for(let o=0;o<i;o++){let l=Ut(ls);this.papeles.echa(this.t,t+Ut(-1,1)*3,e,Ut(-3,3),Math.cos(l)*n*Ut(.2,1),n*Ut(.3,1.3),Math.sin(l)*n*Ut(.1,.8),Ut(1,2.4),_n(r[o%r.length]),a*Ut(.35,1.3),.7,12,0)}}polvo(t,e,i,n,r,a=1,o={}){i=Math.max(1,Math.round(i*this.q));for(let l=0;l<i;l++){let c=o.plano?(l%2?0:Math.PI)+Ut(-.35,.5):Ut(ls),h=n*Ut(.3,1);this.humo.echa(this.t,t+Ut(-.3,.3),e+Ut(.1,.4),Ut(-1.5,-.2),Math.cos(c)*h,Math.abs(Math.sin(c))*h*(o.plano?.7:1)+(o.sube||.6),Ut(-.6,.05)*h,Ut(.5,1.05)*(o.vida||1),_n(Array.isArray(r)?r[l%r.length]:r),a*Ut(.4,1.05),2.8,-.4)}}armaRelampagos(){let t=this.nB=this.cal>1?26:16,e=this.sB=13,i=new xe,n=t*e*2;this.bp=new Float32Array(n*3),this.bc=new Float32Array(n*4),this.bu=new Float32Array(n*2);let r=[];for(let o=0;o<t;o++)for(let l=0;l<e-1;l++){let c=(o*e+l)*2;r.push(c,c+1,c+2,c+1,c+3,c+2)}for(let o=0;o<t;o++)for(let l=0;l<e;l++)for(let c=0;c<2;c++){let h=((o*e+l)*2+c)*2;this.bu[h]=c*2-1,this.bu[h+1]=l/(e-1)}i.setIndex(r),i.setAttribute("position",new ze(this.bp,3).setUsage(Wr)),i.setAttribute("c",new ze(this.bc,4).setUsage(Wr)),i.setAttribute("u",new ze(this.bu,2));let a=new Yt({transparent:!0,depthWrite:!1,depthTest:!1,side:we,blending:Nr,blendSrc:Ur,blendDst:ks,vertexShader:"attribute vec4 c; attribute vec2 u; varying vec4 k; varying vec2 w; void main(){ k=c; w=u; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",fragmentShader:"varying vec4 k; varying vec2 w; void main(){ float d=abs(w.x), n=abs(k.a), pu=smoothstep(0.,.06,w.y)*smoothstep(1.,.8,w.y); float nu=smoothstep(.34,.26,d)*pu, bo=smoothstep(.62,.4,d)*pu, g=pow(max(0.,1.-d),2.)*.8; vec3 q; float al; if(k.a<0.){ q=mix(k.rgb*1.5*bo+k.rgb*g*.6,vec3(.05,0.,.04),nu); al=max(bo*.6,nu); } else { q=mix(k.rgb*1.15*bo+k.rgb*g*.6,vec3(1.5),nu); al=bo*.5; } gl_FragColor=vec4(q*n,al*n); }"});this.mb=new $t(i,a),this.mb.frustumCulled=!1,this.mb.renderOrder=31,this.esc.add(this.mb),this.rel=[]}relampago(t,e,i,n=.25,r=.12,a=.35,o=!1){this.rel.length>=this.nB&&this.rel.shift(),this.rel.push({a:t,b:e,c:_n(i),t:0,vida:n,ancho:r,q:a,negro:o,paso:9})}estallidoRayos(t,e,i,n,r,a,o=.3,l=.14){i=Math.round(i*(this.cal?1:.6));for(let c=0;c<i;c++){let h=c/i*ls+Ut(-.3,.3),f=n*Ut(.5,1.1);this.relampago([t,e,Ut(.1,.4)],[t+Math.cos(h)*f,e+Math.sin(h)*f,Ut(-.5,.6)],r,o*Ut(.6,1.2),l,.28,a)}}pintaRelampagos(t){let e=this.sB;this.bc.fill(0),this.rel=this.rel.filter(n=>(n.t+=t)<n.vida),this.rel.forEach((n,r)=>{if(n.paso+=t,n.paso>.05){n.paso=0,n.p=[];let l=typeof n.a=="function"?n.a():n.a,c=typeof n.b=="function"?n.b():n.b,h=c[0]-l[0],f=c[1]-l[1],u=(c[2]||0)-(l[2]||0),p=Math.hypot(h,f,u)||1;for(let v=0;v<e;v++){let x=v/(e-1),g=Math.sin(x*Math.PI)*.8+(v&&v<e-1?.2:0),d=(Math.random()-.5)*n.q*p*g*.55;n.p.push([l[0]+h*x-f/p*d,l[1]+f*x+h/p*d,(l[2]||0)+u*x+(Math.random()-.5)*n.q*g*.5])}}let a=1-n.t/n.vida,o=n.ancho*(.5+.5*a);for(let l=0;l<e;l++){let c=n.p[l],h=n.p[Math.min(e-1,l+1)],f=n.p[Math.max(0,l-1)],u=h[0]-f[0],p=h[1]-f[1],v=Math.hypot(u,p)||1;u/=v,p/=v;let x=o*(1.15-l/e*.8)*2.6;for(let g=0;g<2;g++){let d=(r*e+l)*2+g,_=g*2-1;this.bp[d*3]=c[0]-p*_*x,this.bp[d*3+1]=c[1]+u*_*x,this.bp[d*3+2]=c[2],this.bc[d*4]=n.c.r,this.bc[d*4+1]=n.c.g,this.bc[d*4+2]=n.c.b,this.bc[d*4+3]=Math.min(1,a*2.2)*(n.negro?-1:1)}}});let i=this.mb.geometry;i.attributes.position.needsUpdate=i.attributes.c.needsUpdate=!0,this.mb.visible=this.rel.length>0}armaRayos(){this.rayos=[0,1].map(()=>{let t={uT:this.uT,uRuido:{value:vn()},c1:{value:new dt},c2:{value:new dt},L:{value:1},r:{value:.4},k:{value:1}},e=new Ge(1,1,1,28,40,!0);e.rotateZ(-Math.PI/2),e.translate(.5,0,0);let i=(r,a,o)=>{let l=new $t(e,new Yt({uniforms:Object.assign({cap:{value:r}},t),transparent:!0,depthWrite:!1,side:Zi,blending:o||On,vertexShader:"uniform float L,r,cap,uT,k; uniform sampler2D uRuido; varying vec3 n; varying vec3 v; varying vec2 u; void main(){ float x=position.x*L; float w=r*k*(cap>.5?.62:1.)*(.55+.45*smoothstep(0.,1.1,x))*(1.+.1*sin(x*3.1-uT*46.)+.07*sin(x*7.3-uT*71.)); w*=smoothstep(0.,.25,(L-x)/max(r,.1))*.999+.001; if(x>L-r*1.1) w*=1.; vec3 p=vec3(x,position.yz*w); vec4 q=modelMatrix*vec4(p,1.); n=mat3(modelMatrix)*vec3(0.,normal.yz); v=cameraPosition-q.xyz; u=vec2(x,atan(position.z,position.y)/6.28318+.5); gl_Position=projectionMatrix*viewMatrix*q; }",fragmentShader:`${Ui} uniform float uT,cap,L; uniform vec3 c1,c2; varying vec3 n; varying vec3 v; varying vec2 u; void main(){ float f=abs(dot(normalize(n),normalize(v))); float z=fino(vec2(u.x*.09-uT*2.6,u.y*1.)), z2=ruido(vec2(u.x*.12-uT*3.4,u.y*2.)); if(cap>.5){ float a=smoothstep(.12,.3,f+z*.25); gl_FragColor=vec4(mix(c1*1.1,vec3(1.7),smoothstep(.74,.93,f+(z2-.5)*.3)),a); } else { float b=f+(z-.5)*.75; if(b<.17) discard; vec3 c=mix(c2,c1*1.05,smoothstep(.5,.53,b)); c=mix(c,vec3(1.2),smoothstep(.98,1.02,b+z2*.1)); gl_FragColor=vec4(c,.94); } }`}));return l.renderOrder=a,l.frustumCulled=!1,l.visible=!1,this.esc.add(l),l},n={u:t,fuera:i(0,24),dentro:i(1,25),cabeza:new $t(new ts(1,3),null)};return n.cabeza.material=new Yt({uniforms:t,transparent:!0,depthWrite:!1,vertexShader:"uniform sampler2D uRuido; uniform float uT; varying vec3 n; varying vec3 v; void main(){ float b=texture2D(uRuido,position.xy*.3+vec2(uT*.9,position.z*.3)).r; vec4 q=modelMatrix*vec4(position*(.78+b*.5),1.); n=normal; v=cameraPosition-q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }",fragmentShader:"uniform vec3 c1,c2; varying vec3 n; varying vec3 v; void main(){ float f=abs(dot(normalize(n),normalize(v))); vec3 c=mix(c2*1.1,c1*1.15,smoothstep(.34,.38,f)); c=mix(c,vec3(1.8),smoothstep(.68,.73,f)); gl_FragColor=vec4(c,.96); }"}),n.cabeza.renderOrder=26,n.cabeza.frustumCulled=!1,n.cabeza.visible=!1,this.esc.add(n.cabeza),n})}rayo(t,e,i,n,r,a,o,l,c=1){let h=this.rayos[t];h.visto=1,h.u.L.value=a,h.u.r.value=o,h.u.k.value=c,h.u.c1.value.set(l[0]),h.u.c2.value.set(l[1]);for(let u of[h.fuera,h.dentro])u.visible=!0,u.position.set(e,i,.05),u.rotation.set(0,r>0?0:Math.PI,(r>0,n)),r<0&&u.rotation.set(0,0,Math.PI-n);h.cabeza.visible=c>.2;let f=r>0?n:Math.PI-n;h.cabeza.position.set(e+Math.cos(f)*(a-o*.2),i+Math.sin(f)*(a-o*.2),.05),h.cabeza.scale.setScalar(o*c*1.35*(1+Math.sin(this.t*60)*.07)),h.fin=[h.cabeza.position.x,h.cabeza.position.y]}bola(t,e,i,n,r){let a=this.rayos[t];a.visto=1,a.fuera.visible=a.dentro.visible=!1,a.u.c1.value.set(r[0]),a.u.c2.value.set(r[1]),a.cabeza.visible=!0,a.cabeza.position.set(e,i,.12),a.cabeza.scale.setScalar(n*(1+Math.sin(this.t*50)*.1))}armaTiros(){let t=Hn();this.tc=[],this.tg=[];for(let e=0;e<14;e++){let i=js(t,e%3,.62,1.55);i.visible=!1,i.renderOrder=23,this.esc.add(i),this.tc.push(i);let n=new $t(new ii(.34,16,12),tr(["#ff2a4c","#18c8e0","#ffc01f","#7a3cff","#3ddc5a"][e%5]));n.material.uniforms.e.value=.35,n.visible=!1,n.renderOrder=23,this.esc.add(n),this.tg.push(n)}}tiros(t,e,i){let n=0,r=0;for(let a of t)if(e[a.q].id==="crupier"){let o=this.tc[n++];if(!o)continue;o.visible=!0,o.position.set(a.x,a.y,0),o.rotation.set(this.t*9+a.n,this.t*5,Math.atan2(a.vy,a.vx)+this.t*26*Math.sign(a.vx)),Math.random()<.7&&this.chispas.echa(this.t,a.x,a.y,0,-a.vx*.12,Ut(-.5,.5),Ut(-.5,.5),Ut(.14,.32),_n(e[a.q].desp?"#ffe23a":"#ffd21f"),.13,2,0,.8)}else{let o=this.tg[r++];if(!o)continue;o.visible=!0,o.material.uniforms.c.value.set(["#ff2a4c","#18c8e0","#ffc01f","#7a3cff","#3ddc5a"][a.c]);let l=1.15+Math.sin(this.t*14+a.n)*.09;o.position.set(a.x,a.y,0),o.scale.set(l,2.3-l,l),Math.random()<.5&&this.chispas.echa(this.t,a.x,a.y,0,Ut(-.6,.6),Ut(-.6,.6),Ut(-.5,.5),Ut(.2,.4),_n(e[a.q].desp?"#ff7a1c":"#5fe6ff"),.14,2,0,.3)}for(;n<this.tc.length;n++)this.tc[n].visible=!1;for(;r<this.tg.length;r++)this.tg[r].visible=!1}armaEspeciales(t){let e=Hn();this.cas=[];for(let o=0;o<16;o++){let l=js(e,o%3,1,1.35);l.visible=!1,l.renderOrder=22,this.esc.add(l),this.cas.push(l)}this.casT=99,this.globo=new $t(new ii(1,32,22),new Yt({uniforms:{c:{value:new dt("#ff3b6c")},uT:this.uT},transparent:!0,depthWrite:!1,vertexShader:"varying vec3 n; varying vec3 v; uniform float uT; void main(){ vec3 p=position*(1.+.02*sin(uT*40.+position.y*6.)); vec4 w=modelMatrix*vec4(p,1.); n=normal; v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float r=1.-abs(dot(N,V)); float b=smoothstep(.3,.95,r); vec3 k=c*(1.+b*1.6); float s=smoothstep(.88,.92,dot(reflect(-normalize(vec3(-.4,.7,.6)),N),V)); gl_FragColor=vec4(k+s*1.4,.22+b*.6+s*.6); }"})),this.globo.visible=!1,this.globo.renderOrder=27,this.esc.add(this.globo);let i=document.createElement("canvas");i.width=1024,i.height=512;let n=i.getContext("2d");n.fillStyle="#e8102e",n.fillRect(0,0,1024,512),n.translate(256,250),n.lineJoin="round";for(let o of[-1,1])n.save(),n.scale(o,1),n.fillStyle="#fff4c8",n.beginPath(),n.moveTo(22,-28),n.lineTo(100,-76),n.lineTo(104,-26),n.quadraticCurveTo(66,10,22,-28),n.fill(),n.fillStyle="#1a0410",n.beginPath(),n.arc(62,-34,15,0,ls),n.fill(),n.beginPath(),n.moveTo(10,-44),n.lineTo(112,-112),n.lineTo(120,-84),n.lineTo(18,-26),n.fill(),n.restore();n.fillStyle="#1a0410";let r=()=>{n.beginPath(),n.moveTo(-118,28),n.quadraticCurveTo(0,76,118,28),n.quadraticCurveTo(96,136,0,140),n.quadraticCurveTo(-96,136,-118,28)};r(),n.fill(),n.save(),r(),n.clip(),n.fillStyle="#fff4c8";for(let o=-5;o<5;o++){let l=o*24,c=(l+12)/118,h=52-c*c*24;n.beginPath(),n.moveTo(l,h-14),n.lineTo(l+24,h-14),n.lineTo(l+12,h+30),n.fill(),n.beginPath(),n.moveTo(l,150),n.lineTo(l+24,150),n.lineTo(l+12,104-c*c*20),n.fill()}n.restore();let a=new Mi(i);a.colorSpace=Ue,this.cabezon=new $t(new ii(1,40,28),new Yt({uniforms:{t:{value:a},uLuz:xn.uLuz,uT:this.uT,e:{value:0}},transparent:!0,vertexShader:"varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u=uv; n=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform sampler2D t; uniform vec3 uLuz; uniform float uT,e; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float d=smoothstep(.0,.04,dot(N,uLuz)), r=1.-max(0.,dot(N,V)); vec3 c=texture2D(t,u).rgb; c*=mix(vec3(.62,.3,.55),vec3(1.2),d); c=mix(c,vec3(2.4,.5,.25),smoothstep(.55,.95,r)); c+=smoothstep(.9,.93,dot(reflect(-uLuz,N),V))*.9; gl_FragColor=vec4(c*(1.+e),1.); }"})),this.cabezon.visible=!1,this.cabezon.renderOrder=22,this.cabezon.rotation.y=0,this.esc.add(this.cabezon),this.ruedaC=[];for(let o=0;o<12;o++){let l=js(e,[1,0,2][o%3],1.9,1.3);l.visible=!1,l.renderOrder=22,this.esc.add(l),this.ruedaC.push(l)}}castillo(t){this.casT=0,this.casX=t,this.cas.forEach((e,i)=>{e.userData={x:(i/15-.5)*2.3+Ut(-.15,.15),z:Ut(-.6,.5),r:Ut(-.4,.4),v:Ut(.75,1.15),h:Ut(1.1,2.1),d:Math.abs(i-7.5)*.012+Ut(.03)},e.visible=!0})}especiales(t){this.casT<1.2&&(this.casT+=t,this.cas.forEach(e=>{let i=e.userData,n=Math.max(0,this.casT-i.d),r=n<.16?1-Math.pow(1-n/.16,3):1,a=Math.max(0,n-.5);e.position.set(this.casX+i.x*(1+r*.25)+i.r*a*3,-1.5+r*(i.h*1.9+1)+a*i.v*4-a*a*14,i.z),e.rotation.set(-.15+a*6*i.r,i.r+a*7,i.r*1.3*r),e.scale.set(i.h*.8,i.h*1.1,1),e.position.y<-2&&(e.visible=!1)}),this.casT>=1.2&&this.cas.forEach(e=>e.visible=!1))}anima(t){this.t+=t,this.uT.value=this.t,this.especiales(t),this.pintaRelampagos(t);for(let e of[this.chispas,this.rocas,this.papeles,this.humo,this.sellos])e.sube();for(let e of this.rayos)e.visto||(e.fuera.visible=e.dentro.visible=e.cabeza.visible=!1),e.visto=0}limpia(){this.rel=[],this.cabezon.visible=this.globo.visible=!1,this.casT=99,this.cas.forEach(t=>t.visible=!1),this.ruedaC.forEach(t=>t.visible=!1)}}});function rf(s,t,e,i){let n=s.pausa;if(s.cine)return Xx(s,t);if(s.duelo){let[r,a]=t,o=s.duelo.t/250,l=(r.x+a.x)/2,c=(r.y+a.y)/2,h=Math.sin(o*5)*.35;return{p:[l+Math.sin(h)*9.5,c+1.3-o*.5,Math.cos(h)*(9.8-o*1.5)],m:[l,c+1.45,0],v:4,rol:Math.sin(o*9)*.03}}if(s.rafaga){let r=s.rafaga,a=r.t/84,o=-.5+a*1.1;return{p:[r.x+Math.sin(o)*5.6,t[0].y+1.2,Math.cos(o)*5.6],m:[r.x,t[0].y+1.1,0],v:7,rol:Math.sin(a*7)*.05}}if(n){let r=t[n.q],a=r.t,o=r.mira,l=sf(a/50);return r.e==="desp"?{p:[r.x+o*(1.2-l*.7),r.y+.7+l*.5,4.3-l*.9+(a>48?2:0)],m:[r.x,r.y+1.25,0],fov:40,v:11,corte:"d"+n.q}:{p:[r.x+o*(2.1-l*.5),r.y+1+l*.35,3.2-l*.5],m:[r.x+o*.25,r.y+1.35,0],fov:38,v:10,corte:"f"+n.q,rol:o*.09}}for(let r=0;r<2;r++){let a=t[r];if(a.e==="rayo"&&a.t>6&&a.t<37){let o=t[1-r],l=a.mira;if(Math.abs(o.x-a.x)>2.4)return{p:[a.x+l*2.6,a.y+1.15,4.6],m:[a.x+l*.9,a.y+1.2,0],v:6,fov:38,rol:l*.05}}}if(s.fase==="entrada"&&s.ronda===1){let r=s.tf,a=sf(r/100),o=r<50?0:1;if(r<50)return{p:[t[0].x+1.6-r*.012,1.25,3.4],m:[t[0].x,1.3,0],fov:36,v:3,corte:"e0",rol:-.05};if(r<100)return{p:[t[1].x-1.6+(r-50)*.012,1.2,3.7],m:[t[1].x,1.5,0],fov:36,v:3,corte:"e1",rol:.05}}if(s.fase==="ko"&&s.tf>74||s.fase==="fin"){let r=t[s.ganador],a=s.fase==="fin"?200:s.tf,o=r.mira;return{p:[r.x+o*1.3,r.y+1,4.2-Math.min(.8,a*.004)],m:[r.x,r.y+1.25,0],fov:36,v:2.6}}return null}function Xx(s,t){let e=s.cine,i=e.t,n=t[e.q],r=t[1-e.q],a=e.mira;if(e.id==="crupier"){if(i<20)return{p:[n.x+a*1.2,1,4.6],m:[(n.x+r.x)/2,1.1,0],v:12,corte:"c1"};if(i<52)return{p:[n.x-a*1.5,.5,5.4],m:[(n.x+r.x)/2+a*.4,r.y*.6+1.2,0],v:9,fov:48,rol:a*.1};if(i<118){let o=(i-52)/66;return{p:[r.x+Math.sin(o*2.6-1.2)*7.5,r.y+.2+o,Math.cos(o*2.6-1.2)*7.5],m:[r.x,r.y+1,0],v:8,fov:40,corte:"c2"}}if(i<148)return{p:[n.x+a*1.1,1.35,2.5],m:[n.x+a*.1,1.58,0],v:7,fov:34,corte:"c3",rol:-a*.1};if(i<208){let o=(i-148)/60;return{p:[r.x-a*1,r.y-1.5,9-o*1.2],m:[r.x,r.y+1.2,0],v:8,fov:46,corte:"c4",rol:a*.06*o}}return{p:[n.x+a*2.2,.95,6.4],m:[n.x+a*.9,2.3,0],v:4,fov:50,corte:"c5"}}if(i<40)return{p:[e.x-a*.3,1.2,4.9],m:[e.x-a*.3,1.3,0],v:10,corte:"p1",rol:-a*.07};if(i<76)return{p:[n.x-a*2.6,1,5.5],m:[e.x+a*1.6,2.4,0],v:8,fov:46};if(i<150){let o=(i-76)/74;return{p:[n.x+a*(2.8-o*1.2),.5,7.4+o*1.6],m:[n.x,2.9+o*.9,0],v:6,fov:46,corte:"p2",rol:a*.07*(1-o)}}return i<168?{p:[n.x+a*1,1.6,2.7],m:[n.x+a*.05,1.95,0],v:9,fov:36,corte:"p3",rol:a*.1}:{p:[e.x+a*1.2,1.9,11.5],m:[e.x+a*1.8,2.5,0],v:7,fov:44,corte:"p4"}}var Eh,sf,Sl,af=ai(()=>{tn();Eh=(s,t,e)=>new F(s,t,e),sf=s=>s<=0?0:s>=1?1:s*s*(3-2*s),Sl=class{constructor(){this.c=new Ye(36,1.6,.1,260),this.p=Eh(0,2.4,11),this.m=Eh(0,1.6,0),this.t=0,this.tra=0,this.pu=0,this.rol=0,this.fov=36,this.orb=0,this.orbO=0,this.ladoG=1}sacude(t){this.tra=Math.min(1,this.tra+t*(this.suave?.35:1))}golpe(t){this.pu=Math.min(1.4,Math.max(this.pu,t))}gira(t){this.orbO=t,this.orbT=1.1}anima(t,e,i,n,r){this.t+=t;let a=this.c,o=a.aspect,l=Math.tan(this.fov*Math.PI/360),[c,h]=e,f=Math.abs(c.x-h.x),u=Math.abs(c.y-h.y),p=(c.x+h.x)/2,v=Math.min(c.y,h.y),x=Math.max(c.y,h.y),g=o<1?1.15:2.1+(this.aire||0),d=Math.max((f/2+g)/(l*o),(u/2+1.9)/l,o<1?8.2:6.9);d=Math.min(d,o<1?30:17);let _=p,E=v+1.25+u*.5+d*.055,b=p,M=v+1.12+u*.48,T=0,L=36,y=5.2,A=0;v<.5&&(M=Math.max(M,d*l*.8-.42+u*.1),E=Math.max(.9,M+.1)),this.orbT=(this.orbT||0)-t,this.orbT<0&&(this.orbO*=Math.exp(-2*t)),this.orb+=(this.orbO+Math.sin(this.t*.31)*.05-this.orb)*(1-Math.exp(-3*t)),_+=Math.sin(this.orb)*d;let D=Math.cos(this.orb)*d;if(n){let z=n;if(_=z.p[0],E=z.p[1],D=z.p[2],b=z.m[0],M=z.m[1],T=z.m[2]||0,L=z.fov||36,y=z.v||9,A=z.rol||0,o<1&&!z.fija){let $=Math.min(1.9,1.25/o);_=b+(_-b)*$,E=M+(E-M)*$,D=T+(D-T)*$}}let U=1-Math.exp(-y*t);n&&n.corte&&this.ultima!==n.corte&&(this.p.set(_,E,D),this.m.set(b,M,T),this.fov=L),this.ultima=n?n.corte:null,this.p.x+=(_-this.p.x)*U,this.p.y+=(E-this.p.y)*U,this.p.z+=(D-this.p.z)*U,this.m.x+=(b-this.m.x)*U,this.m.y+=(M-this.m.y)*U,this.m.z+=(T-this.m.z)*U,this.fov+=(L-this.fov)*U,this.rol+=(A-this.rol)*U,this.pu*=Math.exp(-6*t),this.tra=Math.max(0,this.tra-t*1.9);let B=this.tra*this.tra,G=this.t*34,O=Eh(Math.sin(G*1.1)+Math.sin(G*2.3)*.5,Math.sin(G*1.37+2)+Math.sin(G*2.9)*.5,0).multiplyScalar(B*.2*Math.max(.6,this.p.z/10));a.position.copy(this.p).lerp(this.m,this.pu*.2).add(O),a.position.y=Math.max(.28,a.position.y),a.up.set(Math.sin(this.rol+B*Math.sin(G*.9)*.03),Math.cos(this.rol),0),a.lookAt(this.m.x+O.x*.6,this.m.y+O.y*.6,this.m.z),a.fov=this.fov-this.pu*3,a.updateProjectionMatrix(),a.updateMatrixWorld(),a.matrixWorldInverse.copy(a.matrixWorld).invert()}}});var Dt,El,of,Fi,Yx,lf,Tl,cf=ai(()=>{tn();jr();Kd();Qd();tf();nf();af();Dt=(s,t)=>s+Math.random()*(t-s),El=s=>s<=0?0:s>=1?1:s*s*(3-2*s),of=["feria","islas","espacio"],Fi={feria:["#18a0b0","#ffe6b8","#a01030","#5a0a20"],islas:["#18a0b0","#ffe6b8","#9a4a7c","#7a3070"],espacio:["#3a3ac8","#6ae0ff","#2a1a8c","#a04af0"]},Yx={crupier:{rayo:["#ffe23a","#ff9a12"],tinte:"#ffb02a",tinta:"#ffb050"},payaso:{rayo:["#7af0ff","#2a5cff"],tinte:"#e03ae8",tinta:"#8ae8ff"}},lf={crupier:{rayo:["#fff6a0","#ffb51a"],tinte:"#ffc83a",tinta:"#ffd91f"},payaso:{rayo:["#ffb03a","#ff1e4a"],tinte:"#ff3040",tinta:"#ff5a4a"}},Tl=class{constructor(t,e={}){this.cal=e.calidad==null?2:e.calidad,this.son=e.sonido||{toca(){}};let i=this.r=new pl({canvas:t,antialias:!1,powerPreference:"high-performance",alpha:!1,stencil:!1});i.autoClear=!1,i.setPixelRatio(1),i.info.autoReset=!0,this.escena=new Wi,this.cam=new Sl,this.lugar=new yl(this.escena,this.cal),this.aura=new _l(i),this.escena.add(this.aura.quad),this.post=new bl(i,this.cal),this.fx=new Ml(this.escena,this.cal),this.per={},this.p=[null,null],this.reloj=0,this.fza=[0,0],this.an=[{},{}],this.grieta=0,this.escala=1,this.ray=[null,null],this.menu=!1}suave(t){this.post.suave=this.cam.suave=t}quienes(t){t.forEach((e,i)=>{let n=e+i;this.per[n]||(this.per[n]=new Kr(e,i,{fantasmas:this.cal?4:2}),this.escena.add(this.per[n].grupo))});for(let e in this.per)this.per[e].grupo.visible=!1;this.p=t.map((e,i)=>this.per[e+i]),this.p.forEach((e,i)=>{e.grupo.visible=!0,e.act=null,e.forma=0,e.muestra(!0),this.aura.colores(i,yi[e.id][0])}),this.fza=[0,0],this.an=[{},{}]}tam(t,e,i){this.w=t,this.h=e;let n=this.cal>1?1.5:this.cal?1.25:1;this.dpr=Math.min(i||1,n),this.ajusta()}ajusta(){let t=this.dpr*this.escala,e=Math.max(16,Math.round(this.w*t)),i=Math.max(16,Math.round(this.h*t));if(e===this.W&&i===this.H)return;this.W=e,this.H=i,this.r.setSize(e,i,!1),this.post.tam(e,i);let n=this.cal>1?2.2:3;this.aura.tam(e/n,i/n),this.cam.c.aspect=e/i,this.cam.c.updateProjectionMatrix(),this.lugar.uh&&(this.lugar.uh.value=i/(2*Math.tan(18*Math.PI/180)));for(let r in this.per)this.per[r].u.uAspecto.value=e/i}ritmo(t){this.med=(this.med||16)*.96+t*.04,this.cada=(this.cada||0)+1,!(this.cada<90)&&(this.cada=0,this.med>21&&this.escala>.5?(this.escala=Math.max(.5,this.escala-.12),this.ajusta()):this.med<14.5&&this.escala<1&&(this.escala=Math.min(1,this.escala+.06),this.ajusta()))}nuevaPelea(t){this.quienes(t.f.map(e=>e.id)),this.lugar.pon(of[0]),this.grieta=0,this.lugar.up.uGrieta.value=0,this.fx.limpia(),this.aura.limpia(),this.cam.ultima=null}tec(t){return(t.desp?lf:Yx)[t.id]}aPantalla(t,e,i=0){let n=new F(t,e,i).project(this.cam.c);return new St(n.x*.5+.5,n.y*.5+.5)}suceso(t,e){let i=this.fx,n=this.post,r=this.cam,a=t.f,o=a[e.q],l=o?this.tec(o):null,c=e.x!=null?this.aPantalla(e.x,e.y==null?.5:e.y):null,h=Fi[this.lugar.lugar],f=(x,g)=>this.son.toca(x,g),u=e.x!=null?Math.max(-1,Math.min(1,e.x/12)):0,p=x=>{c&&n.u.cen.value.copy(c),n.u.radial.value=Math.max(n.u.radial.value,x)},v=(x,g,d)=>n.impacto(x===1?[[d||.05,g,"#12051c",1]]:x===2?[[.05,"#fffdf4","#08030c",1],[.055,g,"#160622",2]]:[[.055,"#fffdf4","#08030c",1],[.05,"#0a0410",g,2],[.07,g,"#12051c",3]],c);switch(e.k){case"tira":{let x={g1:0,g2:0,g3:1,barrida:1}[e.n];f(x===0?"aire":"aireG",{lado:o.x/12});break}case"golpe":{let x=a[1-e.q],g=yi[o.id][o.desp?1:0],d=e.fza;this.p[1-e.q].dest=e.multi?.35:.85;let _=Math.atan2(e.dy,e.dx||.01);if(e.multi){i.explota(e.x,e.y,9,g[0],7,{dir:_,abre:.9}),i.sello(0,e.x,e.y,.3,.7,.2,g[0],Dt(0,6)),r.sacude(.12),f("golpeC",{lado:u,tono:Dt(.9,1.2)}),e.nom==="ki"&&i.sello(1,e.x,e.y,.2,.7,.3,g[0]);break}i.sello(0,e.x,e.y,.4,d>1?2.5:1.35,d>1?.34:.24,g[0],Dt(0,6)),i.sello(1,e.x,e.y,.2,d>1?2.7:1.1,d>1?.5:.32,g[0]),d>1&&i.sello(4,e.x,e.y,.5,3.4,.3,g[2],Dt(-.3,.3)),i.explota(e.x,e.y,d>1?44:16,g[0],d>1?17:9,{dir:_,abre:d>1?1.1:.9,tam:d>1?.13:.09}),i.explota(e.x,e.y,d>1?16:5,"#ffffff",12,{tam:.07}),d>1?i.estallidoRayos(e.x,e.y,d>2?9:6,d>2?4.2:2.6,d>2?"#ff2038":g[1],!0,.3,d>2?.2:.13):Math.random()<.5&&i.estallidoRayos(e.x,e.y,3,1.2,g[0],!1,.18,.07),(e.tipo==="lanza"||d>1)&&(i.polvo(e.x,e.y,3,3,"#c8b0e0",.5),o.id==="crupier"?i.cartas(e.x,e.y,7,7):i.trozos(e.x,e.y,0,0,["#fff"])),r.sacude(d>2?.85:d>1?.6:.28),r.golpe(d>2?1.1:d>1?.8:.3),p(d>1?1:.3),d>1&&(n.u.abe.value=.8,r.gira(Math.sign(e.dx||1)*Dt(.18,.4))),d>1&&(n.tinte(Math.random()<.5?l.tinte:["#ff3a4a","#38a8ff","#d838e8","#58e07a"][Math.floor(Dt(0,4))],d>2?.92:.62,3.6),n.u.lin.value=.9,n.u.linC.value.set("#fff6e0")),d>2?v(d>3?3:2,l.tinta):d>1&&(e.combo>3||Math.random()<.4)&&v(1,l.tinta),f(d>2?"golpeX":d>1?"golpeF":"golpe",{lado:u,tono:Dt(.92,1.1)}),d>1&&f("trueno",{lado:u,vol:.5}),(d>1&&Math.random()<.5||d>2)&&f("quejido",{quien:x.id,lado:u});break}case"bloqueo":i.sello(1,e.x,e.y,.3,.9+e.fza*.2,.3,"#a8c8ff"),i.sello(3,e.x,e.y,.3,1,.2,"#cfe0ff"),i.explota(e.x,e.y,9,"#cfe0ff",7),r.sacude(.14*e.fza),f("bloqueo",{lado:u});break;case"roto":i.sello(1,e.x,e.y,.3,2.6,.6,"#ffffff"),i.estallidoRayos(e.x,e.y,8,2.4,"#fff",!1,.35,.12),i.explota(e.x,e.y,30,"#bcd4ff",12),n.tinte("#8ab0ff",.7),r.sacude(.6),f("vidrio",{lado:u});break;case"embiste":i.sello(1,e.x,e.y,0,1.5,.4,yi[o.id][o.desp?1:0][0]),o.y<.6&&(i.polvo(e.x,0,6,5,["#e8c8d8","#b890c8"],.7,{plano:1}),i.piedras(e.x,.1,5,5,h,.2)),n.u.lin.value=1,n.u.linC.value.set(yi[o.id][o.desp?1:0][2]),c&&n.u.cen.value.copy(c),r.sacude(.2),f("embiste",{lado:u});break;case"dash":i.polvo(e.x,e.y-1,4,3,"#d8b8e0",.5,{plano:1}),this.p[e.q].estela(null,.9),f("dash",{lado:u});break;case"salto":i.polvo(e.x,0,4,3,["#e8c8d8","#b890c8"],.45,{plano:1}),i.sello(5,e.x,.05,0,1,.35,"#ffffff"),f("salto",{lado:u});break;case"recupera":i.sello(1,e.x,e.y,0,1,.3,"#ffffff"),f("dash",{lado:u});break;case"tele":i.sello(4,e.x,e.y,.2,1.8,.25,"#ffffff",.4),i.explota(e.x,e.y,12,"#ffffff",6),this.p[e.q].estela("#ffffff",1.3),f("tele",{lado:u});break;case"llega":i.sello(1,e.x,e.y,.2,1.3,.3,yi[o.id][o.desp?1:0][0]),i.sello(4,e.x,e.y,.2,2,.25,"#ffffff",-.4),f("tele",{lado:u,tono:1.3});break;case"carga":i.sello(5,e.x,.06,0,2.2,.6,yi[o.id][o.desp?1:0][0]),f("prende",{lado:u});break;case"tiro":i.sello(3,e.x,e.y,.3,.8,.2,yi[o.id][o.desp?1:0][0]),f(o.id==="crupier"?"carta":"globito",{lado:u,tono:Dt(.9,1.15)});break;case"finki":o.id==="crupier"?i.cartas(e.x,e.y,2,3,{tam:.3}):(i.explota(e.x,e.y,9,["#ff2a4c","#18c8e0","#ffc01f"][Math.floor(Dt(0,3))],6,{grav:3}),i.sello(1,e.x,e.y,.2,.8,.28,"#fff"),f("plop",{lado:u,tono:Dt(.8,1.3)}));break;case"desvia":i.sello(0,e.x,e.y,.3,.9,.2,"#fff"),f("bloqueo",{lado:u,vol:.5});break;case"pared":{let x=Math.sign(e.x);i.sello(1,e.x+x*.4,e.y,0,3,.55,"#ffffff",0,.55),i.sello(0,e.x,e.y,.2,2,.3,"#fff"),i.estallidoRayos(e.x+x*.3,e.y,8,2.8,"#ff8ae0",!1,.35,.12),i.piedras(e.x,e.y,10,8,h,.28),i.polvo(e.x,e.y,6,4,["#b890c8","#8a5aa0"],.8),r.sacude(.6),p(.5),f("choque",{lado:u});break}case"suelo":{let x=e.fza,g=this.p[e.q].id==="crupier"?"#ffa82a":"#3ad0ff";x>14?this.crater(e.x,2.6+x*.05,x,this.tec(a[1-e.q]).tinte):x>5&&(i.polvo(e.x,0,5,4,["#e8c8d8","#b890c8"],.6,{plano:1}),i.sello(5,e.x,.05,0,1.6,.4,"#fff"),r.sacude(.22),f("caida",{lado:u}));break}case"poder":{let x=yi[o.id][o.desp?1:0];i.sello(1,e.x,e.y,0,1.8,.45,x[0]),f(e.n==="desp"?"despPre":e.n==="defin"?"definPre":e.n==="rayo"?"rayoPre":"prende",{lado:u}),(e.n==="defin"||e.n==="desp")&&(n.destello(.5,x[2]),i.sello(4,e.x,e.y+.5,.6,4.5,.5,x[2]),this.osc=1),e.n!=="desp"&&f("grito",{quien:o.id,lado:u}),this.rotulo&&this.rotulo(e.q,e.n);break}case"rayo":i.sello(1,e.x+o.mira,e.y,.2,3,.55,l.rayo[0]),i.sello(5,e.x,.05,0,3.4,.6,l.rayo[0]),i.polvo(e.x,0,8,6,["#e8c8d8","#b890c8"],.8,{plano:1}),n.destello(.55,l.rayo[0]),n.tinte(l.tinte,.5,2),r.sacude(.7),p(.8),f("rayo",{lado:u,quien:o.id});break;case"finrayo":f("finrayo");break;case"aviso":this.av={x:e.x,t:0},f("aviso",{lado:u});break;case"castillo":i.castillo(e.x),this.crater(e.x,2.8,18,"#ffc02a"),i.cartas(e.x,.5,20,9,{arriba:7}),i.sello(0,e.x,.6,.3,2.6,.35,"#ffd21f"),f("naipes",{lado:u}),this.av=null;break;case"globo":{i.sello(1,e.x,e.y,.2,4.2,.6,"#ff5a8c"),i.sello(0,e.x,e.y,.3,3.2,.35,"#ffd23a");for(let x of["#ff2a4c","#18c8e0","#ffc01f","#7a3cff"])i.explota(e.x,e.y,22,x,15,{grav:9,tam:.13});i.trozos(e.x,e.y,22,8,["#ff2a4c","#ff6a8c","#c8102e"],.35),n.tinte("#ff4a9a",.8),v(1,"#ff9ad0"),r.sacude(.8),p(1),f("globazo",{lado:u});break}case"giro":f("giro",{lado:o.x/12});break;case"rafaga":i.sello(1,e.x,e.y,.2,4,.7,"#ffffff"),i.estallidoRayos(e.x,e.y,10,4,"#ffe23a",!1,.5,.16),v(2,"#ffd91f"),r.sacude(.9),f("golpeX",{lado:u}),f("rafaga"),this.rotulo&&this.rotulo(-1,"rafaga");break;case"cruce":{let x=e.n%2?"#ffd21f":"#5fe6ff";i.sello(0,e.x,e.y,.4,Dt(1,1.9),.2,x,Dt(0,6)),i.sello(2,e.x,e.y,.3,Dt(1.1,1.7),.24,x,Dt(0,6)),i.explota(e.x,e.y,12,x,12),e.n%3===0&&(i.sello(1,e.x,e.y,.2,2.6,.4,"#fff"),i.estallidoRayos(e.x,e.y,4,2.6,e.n%2?"#ff2038":"#8a5aff",!0,.25,.13),n.tinte(x,.35,6)),r.sacude(.3),p(.35),f("golpe",{lado:u,tono:Dt(.85,1.3)});break}case"duelo":i.sello(1,e.x,e.y,.2,5,.8,"#ffffff"),v(3,"#ffffff"),r.sacude(1),f("golpeX",{lado:u}),f("duelo"),this.rotulo&&this.rotulo(-1,"duelo");break;case"finduelo":f("finrayo"),this.megaExplosion(e.x,e.y,l,1);break;case"despierta":{let x=yi[o.id][1],g=l.rayo[0];for(let d=0;d<3;d++)setTimeout(()=>i.sello(1,e.x,e.y,.1,4+d*2.5,.8,x[0]),d*90);i.sello(0,e.x,e.y,-.2,3.2,.5,x[1]),i.explota(e.x,e.y,60,x[0],22,{tam:.15}),i.estallidoRayos(e.x,e.y,12,5,x[0],!1,.6,.2),this.crater(e.x,4,24,x[0]),i.piedras(e.x,.1,22,13,Fi[this.lugar.lugar],.4,{grav:9}),v(3,lf[o.id].tinta),n.destello(.5,x[2]),n.tinte(l.tinte,.7,1.4),r.sacude(1),r.golpe(-.6),this.osc=0,o.id==="crupier"&&i.cartas(e.x,e.y,34,12),this.p[e.q].ener=1,f("despierta",{quien:o.id}),f("grito",{quien:o.id,largo:1}),this.rotulo&&this.rotulo(e.q,"despierta");break}case"cine":v(2,l.tinta),r.sacude(.8),this.osc=0,f("golpeX",{lado:u}),i.sello(0,e.x,e.y,.3,3,.4,"#fff"),this.cin={};break;case"cinegolpe":{if(e.fza>=4){this.megaExplosion(e.x,e.y,l,1.6);break}let x=e.n?["#ffd21f","#ff3a4a","#3adf7a"][e.n%3]:l.rayo[0];i.sello(0,e.x,e.y,.4,2.4,.32,x,Dt(0,6)),i.sello(1,e.x,e.y,.2,2.6,.45,x),i.explota(e.x,e.y,30,x,15),o.id==="crupier"&&i.cartas(e.x,e.y,6,9),i.polvo(e.x,e.y,4,4,"#d8b0e0",.8),r.sacude(e.fza>1?.8:.45),p(.6),this.p[1-e.q].dest=.9,e.fza>1?(v(1,l.tinta),this.crater(o.x,2,14,l.tinte)):n.tinte(x,.5,5),f(e.fza>1?"golpeF":"boom",{lado:u,tono:Dt(.9,1.2)});break}case"ko":v(3,"#ff2a3a"),n.destello(.8,"#fff"),n.tinte("#ff3040",1,1.1),i.sello(1,e.x,e.y,.2,6,1,"#fff"),i.sello(0,e.x,e.y,.3,4.5,.7,"#ffe23a"),i.estallidoRayos(e.x,e.y,12,6,"#ff2038",!0,.6,.26),i.explota(e.x,e.y,90,"#ffd21f",22,{tam:.16}),r.sacude(1),r.golpe(1.3),f("ko"),f("golpeX",{});break;case"tiempo":f("campana");break;case"pelea":f("gong"),t.ronda===1&&this.parte();break;case"ronda":this.cambia(t);break;case"fin":f("victoria");break}}crater(t,e,i,n){let r=this.fx,a=Fi[this.lugar.lugar];this.lugar.crater(t,e,n),r.sello(5,t,.06,0,e*1.6,.6,"#ffffff"),r.sello(1,t,.3,.1,e*1.2,.5,n),r.sello(0,t,.35,.3,e*1.05,.38,n),r.piedras(t,.05,16,9+i*.2,a,.42),r.trozos(t,.1,12,7,a,.45),r.polvo(t,0,12,7,["#c8a0d8","#9a6ab8","#e8c0d0"],1.15,{plano:1}),r.polvo(t,.2,5,4,["#8a5aa8"],1,{sube:3}),r.explota(t,.2,34,n,15,{dir:Math.PI/2,abre:1.2}),this.cam.sacude(.85),this.cam.golpe(.5),this.post.u.cen.value.copy(this.aPantalla(t,.3)),this.post.u.radial.value=1,this.post.tinte(n,.6,3.4),this.son.toca("crater",{lado:t/12})}megaExplosion(t,e,i,n){let r=this.fx,a=i.rayo[0];for(let o=0;o<4;o++)setTimeout(()=>{r.sello(1,t,e,.1,(4+o*2.4)*n,.95,o%2?"#ffffff":a),r.sello(5,t,.06,0,(4+o*2)*n,.8,a)},o*110);r.sello(0,t,e,.3,4*n,.7,a),r.sello(3,t,e,.4,3.4*n,.5,a),r.explota(t,e,130,a,26,{tam:.18}),r.explota(t,e,50,"#fff",20,{tam:.12}),r.polvo(t,e,34,11,["#a06ac8","#d898c0","#6a4a9c","#ffc89a"],1.9*n,{vida:1.9,sube:2}),r.piedras(t,Math.min(e,1),30,15,Fi[this.lugar.lugar],.55,{grav:11}),r.trozos(t,.2,34,13,Fi[this.lugar.lugar],.7),r.cartas(t,e,20,12),r.estallidoRayos(t,e,14,7*n,"#ff2038",!0,.7,.28),e<3&&this.lugar.crater(t,5.5*n,a),this.post.impacto([[.06,"#fffdf4","#08030c",1],[.05,"#08030c","#fffdf4",2],[.09,i.tinta,"#12051c",3]],this.aPantalla(t,e)),this.post.destello(1,"#fffbe6"),this.post.tinte(i.tinte,.85,1),this.post.u.radial.value=1.4,this.cam.sacude(1),this.son.toca("explosion",{}),this.son.toca("trueno",{})}parte(){this.grieta=1;let t=this.fx;this.post.impacto([[.05,"#fffdf4","#08030c",1],[.06,"#ffb050","#12051c",2]],this.aPantalla(0,0)),this.cam.sacude(1);for(let e=-6;e<4;e+=1.1)t.relampago([0,.1,e],[Dt(-2,2),Dt(1,3.5),e+Dt(-1,1)],e%2>.5?"#ffc23a":"#4ac8ff",.7,.13,.6);for(let e=0;e<5;e++)t.sello(5,0,.06,-5+e*2,2.4,.7,e%2?"#ffc23a":"#4ac8ff");t.piedras(0,0,22,11,Fi.feria,.4,{grav:10}),t.polvo(0,0,10,6,["#c8a0d8","#9a6ab8"],1,{plano:1}),this.son.toca("grieta",{})}cambia(t){let e=of[Math.min(2,t.ronda-1)];this.fx.limpia(),this.fx.rayos.forEach(i=>{i.fuera.visible=i.dentro.visible=i.cabeza.visible=!1}),this.lugar.pon(e),this.aura.limpia(),this.fx.trozos(0,1,90,16,[...Fi.feria,...Fi[e]],1),this.post.destello(1.2,"#fff6e0"),this.post.tinte(e==="islas"?"#ffb070":"#9a5aff",.8,1.2),this.cam.ultima=null,this.grieta=e==="feria"?1:0,this.p.forEach(i=>{i.act=null}),this.son.toca("explosion",{vol:.5})}sigue(t,e,i,n){let r=t.f,a=this.fx,o=n.LUCHADORES,l=n.PODERES,c=this.post.u;c.lin.value*=Math.exp(-5*e);let h=t.pausa?.8:0,f=this.lugar.up;for(let u=0;u<2;u++){let p=r[u],v=this.p[u],x=r[1-u],g=yi[p.id][p.desp?1:0],d=this.tec(p),[_,E]=i[u],b=o[p.id].alto,M=v.manos(p.mira),T=this.an[u],L=(M.a.x+M.t.x)/2,y=(M.a.y+M.t.y)/2,A=p.desp?.78:0,D=p.desp?3.1:2.4;if(["golpe","embiste","tira","atras","arriba","dolor","bloquea"].includes(p.e)&&(A=Math.max(A,.55)),p.e==="embiste"&&(A=1,D=1.6,Math.random()<e*30&&v.estela(null,.8)),p.e==="vuela"&&(A=Math.max(A,p.fuerte?.8:.5)),["rayo","duelo","abajo","rafaga","cine"].includes(p.e)&&(A=Math.max(A,.95),D=3.6),(p.e==="carga"||p.e==="desp"||p.e==="defin")&&(A=1.05,D=4.6),p.combo>2&&(A=Math.max(A,.75)),(t.fase==="entrada"&&t.tf<80||p.e==="ko"||t.fase==="fin"&&u!==t.ganador)&&(A=0),p.ki>=300&&(A=Math.max(A,.7)),T.z=A,this.fza[u]+=(A-this.fza[u])*(1-Math.exp(-(A>this.fza[u]?12:3.2)*e)),T.s=(T.s||3)+(D-(T.s||3))*(1-Math.exp(-6*e)),this.aura.colores(u,g,1-Math.exp(-9*e)),v.filo+=((A>.3?1:.12)-v.filo)*(1-Math.exp(-10*e)),v.ener*=Math.exp(-2.6*e),v.muestra(p.e!=="tele"||p.t<2),f.uLuzP.value[u].set(_,0,this.fza[u]*Math.max(.1,1-E*.16),0),f.uLuzC.value[u].set(g[1]),Math.random()<e*26*this.fza[u]*a.q&&a.chispas.echa(a.t,_+Dt(-.6,.6),E+Dt(0,b*.8),Dt(-.3,.3),Dt(-.4,.4),Dt(1.5,4),0,Dt(.35,.8),new dt(g[0]),Dt(.05,.12),.8,-1,.6),p.desp&&Math.random()<e*5&&a.relampago([_+Dt(-.4,.4),E+Dt(.3,b),.3],[_+Dt(-.9,.9),E+Dt(0,b+.4),.3],g[0],.16,.05,.7),p.e==="carga"&&(Math.random()<e*14&&a.relampago([_+Dt(-.5,.5),E+Dt(.2,b),.3],[_+Dt(-1.5,1.5),E+Dt(-.2,b+.7),.2],g[0],.18,.07,.6),Math.random()<e*9*a.q&&a.piedras(_+Dt(-1.2,1.2),.05,1,5,Fi[this.lugar.lugar],.22,{grav:3}),Math.random()<e*2.6&&(a.sello(5,_,.06,0,2.4,.6,g[0]),a.polvo(_,0,3,5,"#d8b8e0",.5,{plano:1})),this.cam.sacude(e*1.5),this.son.sigue&&this.son.sigue("carga"+u,.5)),p.e==="golpe"&&p.t===o[p.id].golpes[p.ata].ini+1&&T.arco!==t.t&&o[p.id].golpes[p.ata].arco){T.arco=t.t;let G=g[0],O={fArr:1.3,g4:1.3,fAba:-1.3,f:0}[p.ata]||0;a.sello(2,_+p.mira*.7,E+1.15,.25,p.ata==="f"?1.75:1.6,.26,G,p.mira>0?O:Math.PI-O,1)}p.e==="arriba"&&p.t>l.arriba.ini&&p.t<l.arriba.ini+l.arriba.act&&t.t%4===0&&T.gi!==t.t&&(T.gi=t.t,p.id==="crupier"?(a.sello(2,_,E+.95,.2,1.5,.22,g[0],Dt(0,6.28),.55),a.cartas(_,E+1,2,7)):a.sello(0,_+p.mira*Dt(1.2,2),E+Dt(.8,1.9),.3,.8,.16,g[0]),v.estela(null,.5));let U=E+b*.66,B=p.desp?.62:.48;if(p.e==="rayo"){if(p.t<l.rayo.ini){let G=p.t/l.rayo.ini;if(a.bola(u,L,y,.08+G*.34*(p.desp?1.3:1),d.rayo),h=Math.max(h,G*.55),Math.random()<e*60*a.q){let O=Dt(0,6.28),z=Dt(1,2.2);a.chispas.echa(a.t,L+Math.cos(O)*z,y+Math.sin(O)*z,0,-Math.cos(O)*z*5,-Math.sin(O)*z*5,0,.28,new dt(d.rayo[0]),.1,2.2,0,.8)}Math.random()<e*16&&a.relampago([L,y,.2],[L+Dt(-1,1),y+Dt(-1,1),.2],d.rayo[0],.12,.06,.6),this.cam.sacude(e*1.4*G)}else if(p.t<=l.rayo.ini+l.rayo.act+7){let G=p.t>l.rayo.ini+l.rayo.act?Math.max(0,1-(p.t-l.rayo.ini-l.rayo.act)/7):Math.min(1,(p.t-l.rayo.ini+1)/5),O=Math.max(.8,p.largo);a.rayo(u,_+p.mira*.75,E+b*.66,p.ang,p.mira,O,B*1.15,d.rayo,G);let z=a.rayos[u].fin;if(Math.random()<e*40){let $=Dt(0,1);a.relampago([_+p.mira*.8,U,.3],[_+p.mira*(1+O*$),U+Math.sin(p.ang)*O*$+Dt(-1,1),.4],d.rayo[0],.12,.08,.5)}a.explota(z[0],z[1],2,d.rayo[0],12),this.cam.sacude(e*3.4),c.radial.value=Math.max(c.radial.value,.18),this.son.sigue&&this.son.sigue("rayo",.7,p.id),f.uLuzP.value[u].z=2.4,(p.ang<-.05||E<.5)&&Math.random()<e*20*a.q&&a.piedras(_+p.mira*Dt(1,O),.05,1,5,Fi[this.lugar.lugar],.2),p.id==="crupier"&&Math.random()<e*22*a.q&&a.cartas(_+p.mira*Dt(1,Math.min(9,O)),U,1,4,{tam:.4})}}if(p.e==="abajo"&&p.id==="payaso"&&p.t<l.abajo.ini){let G=El(p.t/l.abajo.ini);a.globo.visible=!0,a.globo.position.set(_,E+1,0),a.globo.scale.setScalar(.4+G*1.5),a.globo.material.uniforms.c.value.set(G>.7&&Math.floor(p.t/2)%2?"#ffffff":"#ff3b6c"),this.cam.sacude(e*2)}}if(r.some(u=>u.e==="abajo"&&u.id==="payaso"&&u.t<l.abajo.ini)||(a.globo.visible=!1),this.av){this.av.t+=e;let u=Math.min(1,this.av.t/.25);f.uAviso.value.set(this.av.x,0,.6+.4*Math.sin(this.av.t*40),2.2-u*.9),this.av.t>.6&&(this.av=null)}else f.uAviso.value.z=0;t.duelo&&this.choque(t,i,o,e),t.cine?h=Math.max(h,this.cinema(t,e,i)):(a.cabezon.visible=!1,this.rc&&(a.ruedaC.forEach(u=>u.visible=!1),this.rc=0)),c.osc.value+=(h-c.osc.value)*(1-Math.exp(-9*e)),a.tiros(t.pr,r,e)}choque(t,e,i,n){let r=this.fx,a=t.duelo,o=t.f[0].x<=t.f[1].x?0:1,l=t.f[o],c=t.f[1-o],h=o?1-a.p:a.p,f=e[o][0]+.8,u=e[1-o][0]-.8,p=f+(u-f)*(.08+h*.84),v=e[o][1]+i[l.id].alto*.66,x=e[1-o][1]+i[c.id].alto*.66,g=(v+x)/2,d=1+Math.sin(t.t*.7)*.08;if(r.rayo(o,f,v,Math.atan2(g-v,p-f),1,Math.max(.6,Math.hypot(p-f,g-v)),.6*d,this.tec(l).rayo),r.rayo(1-o,u,x,Math.atan2(g-x,u-p),-1,Math.max(.6,Math.hypot(p-u,g-x)),.6*d,this.tec(c).rayo),Math.random()<n*22){let E=Dt(0,6.28),b=Dt(2,4.6);r.relampago([p,g,.4],[p+Math.cos(E)*b,g+Math.sin(E)*b,.3],Math.random()<.5?this.tec(l).rayo[0]:this.tec(c).rayo[0],.22,.13,.5,Math.random()<.3)}Math.random()<n*9&&(r.sello(1,p,g,.2,Dt(1.6,3.4),.45,Math.random()<.5?"#fff":this.tec(l).rayo[0]),r.sello(0,p,g,.5,Dt(1.3,2.2),.22,Math.random()<.5?this.tec(l).rayo[0]:this.tec(c).rayo[0],Dt(0,6))),t.t%3===0&&r.sello(3,p,g,.5,Dt(1.1,1.5),.08,t.t%2?this.tec(l).rayo[0]:this.tec(c).rayo[0]),r.explota(p,g,3,Math.random()<.5?this.tec(l).rayo[0]:this.tec(c).rayo[0],17),Math.random()<n*8*r.q&&r.piedras(p+Dt(-3,3),.05,1,8,Fi[this.lugar.lugar],.35,{grav:6}),this.cam.sacude(n*4.4),this.post.u.cen.value.copy(this.aPantalla(p,g)),this.post.u.radial.value=Math.max(this.post.u.radial.value,.4),this.post.u.lin.value=Math.max(this.post.u.lin.value,.45),this.son.sigue&&this.son.sigue("rayo",1,l.id),this.px=p;let _=this.lugar.up.uLuzP.value;_[0].z=_[1].z=2.6}cinema(t,e,i){let n=t.cine,r=n.t,a=this.fx,o=t.f[1-n.q],l=t.f[n.q],c=this.tec(l),h=this.cin||(this.cin={}),f=(x,g)=>g&&!h[x]?(h[x]=1,!0):!1,u=n.mira,p=i[1-n.q][0],v=i[1-n.q][1]+1;if(n.id==="crupier"){if(r>50&&r<212){this.rc=1;let x=El((r-52)/24),g=El((r-196)/15);if(a.ruedaC.forEach((d,_)=>{d.visible=!0;let E=_/12*Math.PI*2+this.reloj*(.9+(r>148?2.4:0)),b=(5.4-x*2.6)*(1-g*.85);d.position.set(p+Math.cos(E)*b,v+Math.sin(E)*b*.96,.2+Math.sin(E*2)*.3),d.rotation.set(0,(1-x)*9,E-Math.PI/2),d.scale.setScalar(Math.max(.01,Math.min(1,(r-50-_*1.3)/9))*(1+.06*Math.sin(this.reloj*20+_)))}),f("ab",r>53)&&this.son.toca("naipes",{}),Math.random()<e*9){let d=Dt(0,6.28);a.relampago([p+Math.cos(d)*2.8,v+Math.sin(d)*2.8,.4],[p,v,.2],"#ffe23a",.2,.09,.5)}f("gira",r>60)&&this.son.toca("giro",{})}if(f("chas",r>=130)){let x=this.p[n.q].manos(l.mira);a.sello(4,x.t.x,x.t.y,.4,1.8,.4,"#fff"),a.sello(1,x.t.x,x.t.y,.3,1.4,.5,"#ffe23a"),this.son.toca("chasquido",{}),this.rotulo&&this.rotulo(n.q,"siete")}return r<205?.5:0}if(r<62&&f("ag",r>2)&&this.son.toca("grito",{quien:"payaso"}),r>66&&r<212){let x=El((r-66)/80),g=this.p[n.q],d=.2+x*2.5;a.cabezon.visible=!0;let _=l.x,E=l.y+3+d,b=Math.max(0,(r-170)/42),M=b*b;a.cabezon.position.set(_+(p-_)*M,E+(v-.2-E)*M,0),a.cabezon.scale.setScalar(d*(1+Math.sin(this.reloj*22)*.012)),a.cabezon.rotation.set(Math.sin(this.reloj*2)*.06,u*(.35-.1)+Math.PI*0,b*-u*.6),a.cabezon.material.uniforms.e.value=.1+x*.25+.1*Math.sin(this.reloj*16);let T=a.cabezon.position;if(r<168){if(Math.random()<e*90*a.q){let L=Dt(0,6.28),y=d+Dt(1.5,3.5);a.chispas.echa(a.t,T.x+Math.cos(L)*y,T.y+Math.sin(L)*y,0,-Math.cos(L)*y*2.6,-Math.sin(L)*y*2.6,0,.4,new dt(Math.random()<.5?"#ff7a1c":"#ff3a6c"),.16,1.5,0,.9)}if(Math.random()<e*14){let L=Dt(0,6.28);a.relampago([T.x+Math.cos(L)*d,T.y+Math.sin(L)*d,.5],[T.x+Math.cos(L+Dt(-.6,.6))*(d+1.8),T.y+Math.sin(L)*(d+1.8),.3],"#ff2a4a",.2,.12,.6,Math.random()<.5)}Math.random()<e*5&&a.sello(1,T.x,T.y,-.3,d*1.9,.5,"#ff5a3a"),this.post.tinte("#ff2a48",.22+x*.2,3),this.son.sigue&&this.son.sigue("rayo",.55,"payaso")}else a.explota(T.x,T.y,4,"#ff7a1c",12),this.cam.sacude(e*5),this.post.u.radial.value=.5;f("risa",r>84)&&this.son.toca("risa",{}),f("tira",r>=170)&&(this.son.toca("embiste",{}),this.son.toca("grito",{quien:"payaso",largo:1}),a.sello(1,T.x,T.y,.2,5,.6,"#fff"),this.rotulo&&this.rotulo(n.q,"risa")),r>=211&&(a.cabezon.visible=!1),this.cam.sacude(e*1.6)}else a.cabezon.visible=!1;return r>60&&r<168?.28:0}dibuja(t,e,i,n){let r=this.cam.c,a=this.W>this.H,o=this.menu&&a?-.17:0,l=this.menu?a?0:.16:this.tactil?a?.05:.2:0;this.cam.aire=this.tactil&&!this.menu&&a?1.5:0,o||l?r.setViewOffset(this.W,this.H,o*this.W,l*this.H,this.W,this.H):r.view&&r.view.enabled&&r.clearViewOffset(),this.reloj+=e;let c=t.f,h=c.map((v,x)=>{let g=this.an[x],d=g.px==null||Math.abs(v.x-g.px)>1.5?v.x:g.px+(v.x-g.px)*i,_=g.py==null||Math.abs(v.y-g.py)>1.5?v.y:g.py+(v.y-g.py)*i;return[d,_]}),f=t.hs>0;c.forEach((v,x)=>{let g=f&&(v.e==="vuela"||v.e==="dolor"||v.e==="bloquea")?(t.hs%2?.07:-.07)*Math.min(1,t.hs/8):0;this.p[x].pinta(v,c[1-x],t,n.LUCHADORES[v.id],n.PODERES,this.reloj,f?e*.25:e,h[x][0]+g,h[x][1],!1)});let u=c.map((v,x)=>({x:h[x][0],y:h[x][1],e:v.e,t:v.t,mira:v.mira,id:v.id,ver:v.e!=="tele"}));this.sigue(t,e,h,n),this.cam.anima(e,u,t,rf(t,u,0),this.menu),this.lugar.anima(e,this.cam.c,u,this.grieta),this.fx.anima(e),this.post.anima(e),this.aura.calcula(this.escena,this.cam.c,e,this.fza[0],this.fza[1],this.an[0].s||3,this.an[1].s||3);let p=this.r;p.setRenderTarget(this.post.rt),p.setClearColor(1181224,1),p.clear(),p.render(this.escena,this.cam.c),this.post.saca(this.aura.a.texture),p.setRenderTarget(null)}guarda(t){t.f.forEach((e,i)=>{this.an[i].px=e.x,this.an[i].py=e.y})}retratos(t){let e=this.r,i={};for(let n of t.ORDEN){let r=new Kr(n,0,{fantasmas:0}),a=new Wi,o=t.nueva({quien:[n,n]});a.add(r.grupo),o.fase="pelea",o.f[0].x=0,o.f[1].x=4,r.filo=.2;let l=t.LUCHADORES[n].alto,c=(h,f,u,p,v)=>{let x=new Ye(v,h/f,.1,50),g=new Le(h,f,{samples:4}),d=new Uint8Array(h*f*4);x.position.set(...u),x.lookAt(...p),x.updateMatrixWorld(),r.u.uAspecto.value=h/f;for(let M=0;M<2;M++)r.pinta(o.f[0],o.f[1],o,t.LUCHADORES[n],t.PODERES,.4,.5,0,0,!1);e.setRenderTarget(g),e.setClearColor(0,0),e.clear(),e.render(a,x),e.readRenderTargetPixels(g,0,0,h,f,d),e.setRenderTarget(null),g.dispose();let _=document.createElement("canvas");_.width=h,_.height=f;let E=_.getContext("2d"),b=E.createImageData(h,f);for(let M=0;M<f;M++)for(let T=0;T<h;T++){let L=(M*h+T)*4,y=((f-1-M)*h+T)*4;for(let A=0;A<3;A++){let D=Math.min(1,d[L+A]/255);b.data[y+A]=255*(D<.0031308?D*12.92:1.055*Math.pow(D,1/2.4)-.055)}b.data[y+3]=d[L+3]}return E.putImageData(b,0,0),_.toDataURL("image/png")};i[n]={cara:c(160,160,[1.7,l-.1,2.3],[.05,l-.24,0],19),cuerpo:c(460,620,[2.2,l*.62,4.2],[.02,l*.52,0],29)}}return i}libera(){this.r.dispose(),this.r.forceContextLoss&&this.r.forceContextLoss()}}});var wl,ea,Th,Zx,wh,hf,ee,Wn,uf,$x,Jx,er,Kx,df,ff,pf,Al,mf=ai(()=>{wl=Bl(oa()),{LUCHADORES:ea,VIDA:Th,KI:Zx,GANA:wh}=wl.default,hf=["crupier","payaso"],ee=(s,t)=>s.querySelector(t),Wn=(s,t)=>[...s.querySelectorAll(t)],uf=["La feria partida","Las islas que flotan","El fin del espacio"],$x={crupier:{lema:"R\xE1pido y de cerca. Encadena golpes y reparte cartas."},payaso:{lema:"Brazos largos y golpes pesados. Llena el aire de globos."}},Jx={golpe:"M7 11V7.5a1.6 1.6 0 0 1 3.2 0V10 5.8a1.6 1.6 0 0 1 3.2 0V10 6.6a1.6 1.6 0 0 1 3.2 0v4-1.8a1.5 1.5 0 0 1 3 0V14a6.5 6.5 0 0 1-6.5 6.5h-1A5 5 0 0 1 8 18.400L4.600 14a1.500 1.500 0 0 1 2.400-1.800z",fuerte:"M12 1.500l2.600 6 6.100-2.400-2.400 6.100 4.200 3.300-5.300 1.200.3 6.300-5.500-3.400L6.500 22l.3-6.300-5.300-1.200 4.200-3.300L3.300 5.100l6.100 2.400z",ki:"M12 2c1 4 5.500 6 5.500 11.500A5.500 5.500 0 0 1 12 19.500a5.500 5.500 0 0 1-5.500-6C6.500 10 9 9 9 6c2 1 2.600 2.600 2.600 4.200C12.800 8 13 5 12 2z",poder:"M2 10h9l-2-4 11 6-11 6 2-4H2z",guardia:"M12 2l8 3v6.500c0 5-3.400 8.700-8 10.500-4.600-1.800-8-5.500-8-10.500V5z",dash:"M3 5l8 7-8 7V5zm9 0l9 7-9 7V5z"},er=s=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Jx[s]}"/></svg>`,Kx='<h1 class="md-logo" aria-label="Mundos Partidos"><span class="md-l1" aria-hidden="true">Mundos<br>Partidos</span><span class="md-l2" aria-hidden="true">Mundos<br>Partidos</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M62 -4L55 22L63 34L48 58L56 68L44 104"/></svg></h1>',df=s=>`<div class="md-lado md-lado${s}"><div class="md-cara"><img alt="" draggable="false"></div><div class="md-info"><b class="md-nom"></b><div class="md-vida"><i class="md-roja"></i><i class="md-verde"></i></div><div class="md-gan">${"<i></i>".repeat(wh)}</div></div></div>`,ff=s=>`<div class="md-pie md-pie${s}"><div class="md-combo" hidden><b translate="no"></b><span>golpes</span><em translate="no"></em></div><div class="md-aviso2"><span class="md-desp" hidden></span><span class="md-fin3" hidden></span></div><div class="md-ki"><i><u></u></i><i><u></u></i><i><u></u></i></div></div>`,pf=(s,t)=>`<table><thead><tr><th></th>${s.map(e=>`<th>${e}</th>`).join("")}</tr></thead><tbody>${t.map(e=>`<tr><th>${e[0]}</th>${e.slice(1).map(i=>`<td>${i.split(" ").map(n=>/^[a-zé]+$/.test(n)?n:`<kbd translate="no">${n}</kbd>`).join(" ")}</td>`).join("")}</tr>`).join("")}</tbody></table>`,Al=class{constructor(t,e){this.r=t,this.al=e,this.v={},t.insertAdjacentHTML("beforeend",`
    <div class="md-hud" hidden>
      <div class="md-arriba">${df(0)}<div class="md-medio"><b class="md-reloj" translate="no">99</b><div class="md-tec"><button type="button" data-a="pausa" aria-label="Pausa"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg></button><span data-volumen="compacto"></span></div></div>${df(1)}</div>
      <div class="md-rotulo md-rot0" hidden><b></b></div><div class="md-rotulo md-rot1" hidden><b></b></div>
      <div class="md-centro" hidden><b></b><span></span></div>
      <div class="md-choque" hidden><b>\xA1Golpea sin parar!</b><div><i></i></div></div>
      <p class="md-pista" hidden></p>
      ${ff(0)}${ff(1)}
      <div class="md-tactil" hidden><div class="md-palanca"><div class="md-base"><i class="md-pomo"></i></div></div><div class="md-botones">
        <button type="button" class="b-golpe" data-b="GOLPE" aria-label="Golpe">${er("golpe")}<small>Golpe</small></button><button type="button" class="b-fuerte" data-b="FUERTE" aria-label="Golpe fuerte">${er("fuerte")}<small>Fuerte</small></button><button type="button" class="b-ki" data-b="KI" aria-label="Energ\xEDa: toca para disparar, mant\xE9n para cargar">${er("ki")}<small>Energ\xEDa</small></button><button type="button" class="b-dash" data-b="DASH" aria-label="Embestida">${er("dash")}<small>Embestir</small></button><button type="button" class="b-guardia" data-b="GUARDIA" aria-label="Cubrirse">${er("guardia")}<small>Cubrir</small></button><button type="button" class="b-poder" data-b="PODER" aria-label="Poder">${er("poder")}<small>Poder</small></button><button type="button" class="b-defin" data-b="DEFIN" hidden>Final</button><button type="button" class="b-desp" data-b="DESP" hidden>Despertar</button></div></div>
    </div>
    <div class="md-menus">
      <section class="md-p md-portada" hidden>${Kx}<nav><button type="button" class="md-g" data-a="elige:maquina">Contra la m\xE1quina</button><button type="button" class="md-g" data-a="ver">Ver pelear</button><button type="button" class="md-g" data-a="elige:dos">Dos jugadores</button><button type="button" class="md-g" data-a="elige:practica">Pr\xE1ctica</button><div class="md-chicos"><button type="button" data-a="controles">Controles</button><button type="button" data-a="opciones">Opciones</button></div></nav><p class="md-ojo">Tiene destellos fuertes. Los puedes bajar en Opciones.</p></section>
      <section class="md-p md-elige" hidden><h2>Elige tu luchador</h2><div class="md-cartas">${hf.map(i=>`<button type="button" class="md-carta md-de-${i}" data-id="${i}" aria-pressed="false"><img alt="" draggable="false"><span><b>${ea[i].nombre}</b><small>${$x[i].lema}</small></span><em></em></button>`).join("")}</div><div class="md-filaE"><div class="md-seg" role="group" aria-label="Dificultad">${wl.default.NIVELES.map((i,n)=>`<button type="button" data-n="${n}" aria-pressed="false">${i.nombre}</button>`).join("")}</div><div class="md-bot"><button type="button" data-a="menu">Volver</button><button type="button" class="md-si" data-a="pelear">\xA1A pelear!</button></div></div></section>
      <section class="md-p md-pausa" hidden><div class="md-col"><h2>Pausa</h2><div class="md-pila"><button type="button" class="md-g" data-a="sigue">Seguir</button><button type="button" class="md-g md-solo-practica" data-a="rival"></button><button type="button" class="md-g" data-a="otra">Empezar de nuevo</button><button type="button" class="md-g" data-a="controles">Controles</button><button type="button" class="md-g" data-a="opciones">Opciones</button><button type="button" class="md-g" data-a="menu">Salir al men\xFA</button></div></div></section>
      <section class="md-p md-hoja md-como" hidden><div class="md-papel"><h2>Controles</h2><div class="md-tabs" role="group" aria-label="Con qu\xE9 juegas"><button type="button" data-t="teclado">Teclado</button><button type="button" data-t="dos">Dos en un teclado</button><button type="button" data-t="mando">Mando</button><button type="button" data-t="tactil">Pantalla</button></div><div class="md-tabla"></div><h3>C\xF3mo se pelea</h3><ul><li><b>Golpes seguidos:</b> golpe, golpe, golpe, golpe. El cuarto lanza al rival por el aire; aprieta embestir para alcanzarlo y seguir.</li><li><b>Energ\xEDa:</b> un toque dispara, mantener apretado la carga. Cada poder gasta una barra.</li><li><b>Tres poderes:</b> poder solo, poder con arriba y poder con abajo. Si los dos lanzan el rayo a la vez, gana quien golpee m\xE1s r\xE1pido.</li><li><b>Escapar:</b> si te est\xE1n golpeando y tienes una barra, embestir te hace aparecer detr\xE1s del rival.</li><li><b>Poder final:</b> con las tres barras llenas. Tiene que tocar al rival.</li><li><b>Despertar:</b> una vez por ronda, cuando te queda la mitad de la vida o menos.</li></ul><div class="md-bot"><button type="button" class="md-si" data-a="vuelve">Listo</button></div></div></section>
      <section class="md-p md-hoja md-op" hidden><div class="md-papel"><h2>Opciones</h2><label class="md-op1">M\xFAsica<input type="range" min="0" max="100" step="5" data-o="musica"></label><label class="md-op1"><span>Menos destellos<small>Sin cuadros en blanco y negro y con menos sacudidas</small></span><input type="checkbox" data-o="suave"></label><label class="md-op1"><span>Calidad<small>Baja si se ve lento</small></span><select data-o="calidad"><option value="2">Alta</option><option value="1">Media</option><option value="0">Baja</option></select></label><label class="md-op1">Vibraci\xF3n del mando<input type="checkbox" data-o="vibra"></label><div class="md-op1 md-opv">Volumen general<span data-volumen></span></div><div class="md-bot"><button type="button" data-a="pantalla" class="md-pant">Pantalla completa</button><button type="button" class="md-si" data-a="vuelve">Listo</button></div></div></section>
      <section class="md-p md-final" hidden><div class="md-col"><h2></h2><p></p><dl></dl><div class="md-pila"><button type="button" class="md-g" data-a="otra">Revancha</button><button type="button" class="md-g" data-a="cambia">Cambiar luchador</button><button type="button" class="md-g" data-a="menu">Men\xFA</button></div></div></section>
      <section class="md-p md-falla" hidden><div class="md-col"><h2>No se pudo abrir la pelea</h2><p>Este navegador no puede dibujar en 3D ahora. Prueba cerrando otras pesta\xF1as, o con Chrome, Safari o Firefox al d\xEDa.</p></div></section>
    </div>`),this.hud=ee(t,".md-hud"),this.lados=[0,1].map(i=>{let n=ee(t,".md-lado"+i),r=ee(t,".md-pie"+i);return{a:n,img:ee(n,"img"),nom:ee(n,".md-nom"),verde:ee(n,".md-verde"),roja:ee(n,".md-roja"),gan:Wn(n,".md-gan i"),p:r,ki:Wn(r,".md-ki u"),combo:ee(r,".md-combo"),cn:ee(r,".md-combo b"),cd:ee(r,".md-combo em"),desp:ee(r,".md-desp"),fin:ee(r,".md-fin3"),rot:ee(t,".md-rot"+i),max:0}}),this.reloj=ee(t,".md-reloj"),this.centro=ee(t,".md-centro"),this.choque=ee(t,".md-choque"),this.pista=ee(t,".md-pista"),this.tac=ee(t,".md-tactil"),this.bDef=ee(t,".b-defin"),this.bDes=ee(t,".b-desp"),t.addEventListener("click",i=>{let n=i.target.closest("button");n&&(n.dataset.a?e(n.dataset.a,n):n.dataset.id?this.marca(n.dataset.id):n.dataset.n?this.nivel(+n.dataset.n):n.dataset.t&&this.tabla(n.dataset.t),(n.detail!==0||i.detail)&&n.blur())}),t.addEventListener("input",i=>{let n=i.target.dataset.o;n&&e("op:"+n,i.target.type==="checkbox"?i.target.checked:+i.target.value)}),t.addEventListener("pointerover",i=>{i.pointerType==="mouse"&&i.target.closest("button.md-g,.md-carta")&&e("pasa")}),addEventListener("keydown",i=>{let n=this.viendo&&ee(t,".md-"+this.viendo);if(!n||n.hidden||!/^Arrow/.test(i.key)||/INPUT|SELECT/.test(document.activeElement.tagName))return;let r=Wn(n,"button").filter(l=>l.offsetParent),a=r.indexOf(document.activeElement),o=/Down|Right/.test(i.key)?1:-1;r.length&&(i.preventDefault(),r[a<0?0:(a+o+r.length)%r.length].focus(),e("pasa"))}),this.crono={}}retratos(t){this.fotos=t;for(let e of hf)ee(this.r,`.md-carta[data-id=${e}] img`).src=t[e].cuerpo}menu(t){let e=this.viendo;for(let i of Wn(this.r,".md-p"))i.hidden=!i.classList.contains("md-"+t);if(this.viendo=t,this.r.dataset.menu=t||"",t&&t!==e){let i=ee(this.r,`.md-${t} .md-si`)||ee(this.r,`.md-${t} button`);i&&this.porTecla&&i.focus({preventScroll:!0})}}elige(t,e,i){this.modo=t;let n=ee(this.r,".md-elige");ee(n,"h2").textContent=t==="dos"?"Jugador 1, elige tu luchador":"Elige tu luchador",ee(n,".md-seg").hidden=t!=="maquina",this.marca(e),this.nivel(i),this.menu("elige")}marca(t){let e=this.id!==t;this.id=t;for(let i of Wn(this.r,".md-carta")){let n=i.dataset.id===t;i.setAttribute("aria-pressed",n),ee(i,"em").textContent=n?this.modo==="dos"?"Jugador 1":"T\xFA":this.modo==="dos"?"Jugador 2":"Rival"}e&&this.al("elige")}nivel(t){this.n=t;for(let e of Wn(this.r,".md-seg button"))e.setAttribute("aria-pressed",+e.dataset.n===t)}tabla(t){for(let i of Wn(this.r,".md-tabs button"))i.setAttribute("aria-pressed",i.dataset.t===t);let e=ee(this.r,".md-tabla");if(t==="teclado")e.innerHTML=pf(["Tecla"],[["Moverse y volar","W A S D o \u2190 \u2191 \u2193 \u2192"],["Golpe","J"],["Golpe fuerte","K"],["Energ\xEDa","L"],["Cubrirse","U"],["Poder","I"],["Embestir","Espacio"],["Poder final","O"],["Despertar","P"]]);else if(t==="dos")e.innerHTML=pf(["Jugador 1","Jugador 2"],[["Moverse","W A S D","\u2190 \u2191 \u2193 \u2192"],["Golpe","F","J"],["Golpe fuerte","G","K"],["Energ\xEDa","H","L"],["Cubrirse","R","U"],["Poder","T","I"],["Embestir","Espacio","Enter"],["Poder final","Y","O"],["Despertar","Q","P"]])+"<p>Con un mando conectado, lo usa el jugador 2. Con dos, uno cada uno.</p>";else if(t==="mando"){let i=n=>window.Mando?Mando.glifo(n):n.toUpperCase();e.innerHTML=`<table><tbody>${[["Moverse y volar","stickL"],["Golpe","x"],["Golpe fuerte","y"],["Energ\xEDa","b"],["Embestir","a"],["Cubrirse","lb"],["Poder","rb"],["Poder final","rt"],["Despertar","l3"],["Pausa","start"]].map(([n,r])=>`<tr><th>${n}</th><td translate="no">${i(r)}</td></tr>`).join("")}</tbody></table>`}else e.innerHTML="<p>Apoya el pulgar izquierdo en cualquier parte de la mitad izquierda y arr\xE1stralo para moverte y volar. Los botones est\xE1n a la derecha; \xABFinal\xBB y \xABDespertar\xBB aparecen cuando los puedes usar.</p>"}opciones(t){for(let e of Wn(this.r,"[data-o]")){let i=t[e.dataset.o];e.type==="checkbox"?e.checked=!!i:e.value=i}}pelea(t,e){this.op=e,this.hud.hidden=!1,this.v={},this.lados.forEach((i,n)=>{let r=t.f[n].id;i.nom.textContent=ea[r].nombre+(e.humanos[n]&&e.dos?" \xB7 J"+(n+1):""),i.a.dataset.de=i.p.dataset.de=i.rot.dataset.de=r,this.fotos&&(i.img.src=this.fotos[r].cara),i.max=0,i.combo.hidden=i.desp.hidden=i.fin.hidden=i.rot.hidden=!0,i.vR=1}),this.centro.hidden=this.choque.hidden=!0,this.pista.hidden=!0,this.r.classList.toggle("md-mira",!e.humanos[0]&&!e.humanos[1]),clearTimeout(this.crono.c),this.tac.hidden=!e.tactil||!e.humanos[0]}fuera(){this.hud.hidden=!0}pon(t,e,i){this.v[t]!==e&&(this.v[t]=e,i(e))}cuadro(t,e){if(this.hud.hidden)return;let i=!!t.cine||!!t.pausa;this.pon("cine",i,r=>this.hud.classList.toggle("md-cine",r)),this.pon("t",t.entreno?"\u221E":Math.max(0,Math.ceil(t.reloj/60)),r=>{this.reloj.textContent=r,this.reloj.classList.toggle("md-poco",r!=="\u221E"&&r<=10)}),t.f.forEach((r,a)=>{let o=this.lados[a],l=Math.max(0,r.vida/Th),c=Math.max(l,r.roja/Th);this.pon("v"+a,l.toFixed(3),v=>{o.verde.style.transform=`scaleX(${v})`,o.a.classList.toggle("md-mal",v<=.25)}),this.pon("r"+a,c.toFixed(3),v=>{o.roja.style.transform=`scaleX(${v})`});for(let v=0;v<3;v++)this.pon("k"+a+v,Math.max(0,Math.min(1,r.ki/100-v)).toFixed(2),x=>{o.ki[v].style.transform=`scaleX(${x})`,o.ki[v].parentNode.classList.toggle("md-lleno",x>=1)});this.pon("g"+a,t.gan[a],v=>o.gan.forEach((x,g)=>x.classList.toggle("on",g<v))),this.pon("d"+a,!!r.desp,v=>o.a.classList.toggle("md-dorado",v));let h=this.op.humanos[a],f=t.fase==="pelea",u=f&&r.vida<=Th*.5&&!r.usoDesp&&h,p=f&&r.ki>=Zx&&h;this.pon("ad"+a,u,v=>{o.desp.hidden=!v,v&&(o.desp.innerHTML=`Despertar <kbd translate="no">${this.op.tecla(a,"DESP")}</kbd>`),a||(this.bDes.hidden=!v)}),this.pon("af"+a,p,v=>{o.fin.hidden=!v,v&&(o.fin.innerHTML=`Poder final <kbd translate="no">${this.op.tecla(a,"DEFIN")}</kbd>`),a||(this.bDef.hidden=!v)}),r.combo>1&&(t.fase==="pelea"||o.fc!==r.combo)?(o.fc=r.combo,o.cT=1.1,o.max=Math.max(o.max,r.combo),this.pon("c"+a,r.combo,v=>{o.combo.hidden=!1,o.cn.textContent=v,o.combo.classList.remove("md-pum"),o.combo.offsetWidth,o.combo.classList.add("md-pum")}),this.pon("cd"+a,Math.round(r.dano||0),v=>{o.cd.textContent=v?"\u2212"+v:""})):o.cT>0&&(o.cT-=e,o.cT<=0&&(o.combo.hidden=!0,this.v["c"+a]=0))});let n=t.duelo?1:t.rafaga?2:0;if(this.pon("ch",n,r=>{this.choque.hidden=!r,r&&(ee(this.choque,"b").textContent=this.op.humanos[0]||this.op.humanos[1]?"\xA1Golpea sin parar!":r===1?"\xA1Choque de rayos!":"\xA1Choque de golpes!")}),n){let r=t.duelo?t.duelo.p:t.rafaga.p==null?.5:t.rafaga.p;ee(this.choque,"i").style.transform=`scaleX(${r})`}}rotulo(t,e,i){if(t<0)return;let n=ea[i.f[t].id],r={rayo:n.rayo,abajo:n.abajo,arriba:n.arriba,defin:n.definitivo,despierta:n.despertar}[e];if(e==="siete")return this.grita("\xA1Siete!","",900,"md-oro");if(e==="risa")return this.grita("\xA1Ja, ja, ja!","",900,"md-rojo");if(!r)return;let a=this.lados[t].rot;ee(a,"b").textContent=r,a.hidden=!0,a.offsetWidth,a.hidden=!1,a.classList.toggle("md-gran",e==="defin"||e==="despierta"),clearTimeout(this.crono["r"+t]),this.crono["r"+t]=setTimeout(()=>{a.hidden=!0},e==="defin"||e==="despierta"?1900:1400)}grita(t,e,i,n=""){let r=this.centro;r.hidden=!0,r.className="md-centro "+n,ee(r,"b").textContent=t,ee(r,"span").textContent=e||"",r.offsetWidth,r.hidden=!1,clearTimeout(this.crono.c),this.crono.c=setTimeout(()=>{r.hidden=!0},i)}suceso(t,e){this.hud.hidden||(e.k==="pelea"?this.grita("\xA1Pelea!","",800,"md-oro"):e.k==="ronda"?this.grita(t.gan[0]===wh-1&&t.gan[1]===wh-1?"Ronda final":"Ronda "+t.ronda,uf[Math.min(2,t.ronda-1)],1700):e.k==="ko"?this.grita("K. O.","",1900,"md-ko"):e.k==="tiempo"?this.grita("\xA1Tiempo!","",1700):e.k==="roto"&&this.grita("\xA1Guardia rota!","",700,"md-chico"))}arranca(t){this.grita(t.entreno?"Pr\xE1ctica":"Ronda 1",uf[0],1900)}consejo(t,e){clearTimeout(this.crono.p),this.pista.hidden=!t,t&&(this.pista.innerHTML=t,e&&(this.crono.p=setTimeout(()=>{this.pista.hidden=!0},e)))}final(t,e){let i=t.ganador,n=ee(this.r,".md-final"),r=e.humanos[0]&&!e.dos;n.dataset.de=t.f[i].id,ee(n,"h2").textContent=r?i===0?"\xA1Ganaste!":"Perdiste":"Gana "+ea[t.f[i].id].nombre,ee(n,"p").textContent=`${t.gan[0]} a ${t.gan[1]}`+(r?" \xB7 "+wl.default.NIVELES[e.nivel].nombre:""),ee(n,"dl").innerHTML=[0,1].map(a=>`<dt>${ea[t.f[a].id].nombre}</dt><dd>mejor racha: <b translate="no">${this.lados[a].max}</b></dd>`).join(""),ee(n,"[data-a=otra]").textContent=r||e.dos?"Revancha":"Otra pelea",ee(n,"[data-a=cambia]").hidden=!e.humanos[0],this.menu("final")}}});var _f,kt,gf,vf,xf,Ah,yf,Rl,bf=ai(()=>{_f=Bl(oa()),{B:kt}=_f.default,gf={KeyA:kt.IZQ,KeyD:kt.DER,KeyW:kt.ARR,KeyS:kt.ABA},vf={ArrowLeft:kt.IZQ,ArrowRight:kt.DER,ArrowUp:kt.ARR,ArrowDown:kt.ABA},xf={KeyJ:kt.GOLPE,KeyK:kt.FUERTE,KeyL:kt.KI,KeyU:kt.GUARDIA,KeyI:kt.PODER,KeyO:kt.DEFIN,KeyP:kt.DESP},Ah={uno:[{...gf,...vf,...xf,Space:kt.DASH,ShiftLeft:kt.GUARDIA,ShiftRight:kt.DASH,Enter:kt.DASH},{}],dos:[{...gf,KeyF:kt.GOLPE,KeyG:kt.FUERTE,KeyH:kt.KI,KeyR:kt.GUARDIA,KeyT:kt.PODER,KeyY:kt.DEFIN,KeyQ:kt.DESP,Space:kt.DASH,ShiftLeft:kt.GUARDIA},{...vf,...xf,Enter:kt.DASH,ShiftRight:kt.DASH,NumpadEnter:kt.DASH}]},yf={0:kt.DASH,1:kt.KI,2:kt.GOLPE,3:kt.FUERTE,4:kt.GUARDIA,5:kt.PODER,6:kt.GUARDIA,7:kt.DEFIN,10:kt.DESP,11:kt.DESP,12:kt.ARR,13:kt.ABA,14:kt.IZQ,15:kt.DER},Rl=class{constructor(){this.t=new Set,this.dos=!1,this.tac=0,this.toques=0,this.activo=!1,this.usoTactil=!1,this.sueltas=new Set,addEventListener("keydown",t=>{if(t.ctrlKey||t.metaKey||t.altKey||!this.activo)return;let e=t.code;this.mapa().some(i=>e in i)&&(t.preventDefault(),this.t.add(e),this.sueltas.delete(e),this.usoTactil=!1)}),addEventListener("keyup",t=>{this.leida&&this.leida.has(t.code)?this.t.delete(t.code):this.t.has(t.code)&&this.sueltas.add(t.code)}),addEventListener("blur",()=>this.suelta())}mapa(){return Ah[this.dos?"dos":"uno"]}suelta(){this.t.clear(),this.sueltas.clear(),this.tac=0,this.limpiaTactil&&this.limpiaTactil()}pads(){let t=[];try{t=[...navigator.getGamepads()].filter(e=>e&&e.connected&&e.buttons.length>=8)}catch{}return t}pad(t){let e=0;for(let r in yf){let a=t.buttons[r];a&&(a.pressed||a.value>.5)&&(e|=yf[r])}let i=t.axes[0]||0,n=t.axes[1]||0;return i<-.45&&(e|=kt.IZQ),i>.45&&(e|=kt.DER),n<-.5&&(e|=kt.ARR),n>.5&&(e|=kt.ABA),e}lee(){let t=[0,0];this.mapa().forEach((i,n)=>{for(let r of this.t)i[r]&&(t[n]|=i[r])}),this.leida=new Set(this.t);for(let i of this.sueltas)this.t.delete(i);this.sueltas.clear();let e=this.pads();if(this.dos)e.length>1?(t[0]|=this.pad(e[0]),t[1]|=this.pad(e[1])):e.length&&(t[1]|=this.pad(e[0]));else for(let i of e)t[0]|=this.pad(i);return t[0]|=this.tac,t}vibra(t,e,i){let n=this.pads(),r=this.dos&&n.length>1?n[t]:this.dos?t===1?n[0]:null:t===0?n[0]:null;try{r&&r.vibrationActuator?r.vibrationActuator.playEffect("dual-rumble",{duration:i,strongMagnitude:e,weakMagnitude:e*.6}):this.usoTactil&&t===0&&navigator.vibrate&&e>.5&&navigator.vibrate(Math.min(40,i/3))}catch{}}tactil(t){let e=t.querySelector(".md-palanca"),i=t.querySelector(".md-base"),n=t.querySelector(".md-pomo"),r=[...t.querySelectorAll("[data-b]")],a=null,o=0,l=0,c=0,h=new Map,f=()=>{let d=c;h.forEach(_=>{d|=kt[_]}),this.tac=d},u=(d,_)=>{n.style.transform=`translate(${d}px,${_}px)`};this.limpiaTactil=()=>{a=null,c=0,h.clear(),r.forEach(d=>d.classList.remove("on")),u(0,0),i.style.left=i.style.top=""},e.addEventListener("pointerdown",d=>{if(a!==null)return;d.preventDefault(),this.usoTactil=!0,a=d.pointerId;try{e.setPointerCapture(a)}catch{}let _=e.getBoundingClientRect();o=d.clientX,l=d.clientY,i.style.left=o-_.left+"px",i.style.top=l-_.top+"px"}),e.addEventListener("pointermove",d=>{if(d.pointerId!==a)return;let _=d.clientX-o,E=d.clientY-l,b=Math.hypot(_,E),M=46;if(b>M*1.5){o+=_*(1-M*1.5/b),l+=E*(1-M*1.5/b);let T=e.getBoundingClientRect();i.style.left=o-T.left+"px",i.style.top=l-T.top+"px"}if(b>M&&(_*=M/b,E*=M/b),u(_,E),c=0,b>13){let T=Math.atan2(-E,_)/Math.PI*4;Math.abs(T)<1.55&&(c|=kt.DER),Math.abs(T)>2.45&&(c|=kt.IZQ),T>.95&&T<3.05&&(c|=kt.ARR),T<-.95&&T>-3.05&&(c|=kt.ABA)}f()});let p=d=>{d.pointerId===a&&(a=null,c=0,u(0,0),i.style.left=i.style.top="",f())};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p);let v=t.querySelector(".md-botones"),x=d=>{let _=document.elementFromPoint(d.clientX,d.clientY);return _&&_.closest?_.closest("[data-b]"):null},g=(d,_)=>{let E=h.get(d);E!==(_?_.dataset.b:void 0)&&(E&&(h.delete(d),[...h.values()].includes(E)||r.forEach(b=>b.dataset.b===E&&b.classList.remove("on"))),_&&(h.set(d,_.dataset.b),_.classList.add("on")),f())};v.addEventListener("pointerdown",d=>{let _=x(d);if(_){d.preventDefault(),this.usoTactil=!0;try{_.releasePointerCapture(d.pointerId)}catch{}g(d.pointerId,_)}}),addEventListener("pointermove",d=>{if(h.has(d.pointerId)){let _=x(d);_&&g(d.pointerId,_)}});for(let d of["pointerup","pointercancel"])addEventListener(d,_=>g(_.pointerId,null));t.addEventListener("contextmenu",d=>d.preventDefault())}}});var bn,nn,De,Mf,Cl,Yb,Sf=ai(()=>{bn=(s,t=.5)=>s+(Math.random()-.5)*t,nn=s=>440*Math.pow(2,(s-69)/12),De=s=>s.trim().split(/\s+/).map(t=>t==="."?0:t==="-"?-1:+t),Mf={feria:{bpm:158,voz:"square",brillo:2600,ac:[[38,"m"],[38,"m"],[34,"M"],[33,"M"],[38,"m"],[41,"M"],[43,"m"],[33,"M"]],bajo:"galope",mel:[De("74 - 73 74 77 - 74 - 69 - 74 - 77 76 74 73"),De("74 - - - 81 - 80 81 82 - 81 - 77 - 74 -"),De("77 - 76 77 82 - 77 - 74 - 77 - 82 81 79 77"),De("76 - - - 73 - 76 - 79 - 76 - 73 - 69 -"),De("74 - 73 74 77 - 74 - 81 - 77 - 86 - 81 -"),De("84 - 82 81 77 - 81 - 84 - 81 - 77 - 72 -"),De("79 - 78 79 82 - 79 - 86 - 82 - 79 - 74 -"),De("76 - 79 - 81 - 82 - 81 79 76 73 69 - - -")]},islas:{bpm:164,voz:"sawtooth",brillo:2100,ac:[[40,"m"],[36,"M"],[43,"M"],[38,"M"],[40,"m"],[36,"M"],[38,"M"],[35,"M"]],bajo:"octava",mel:[De("76 - - 79 - - 83 - 81 - 79 - 78 - 79 -"),De("76 - - 72 - - 76 - 79 - - - 78 - 76 -"),De("74 - - 79 - - 83 - 86 - 83 - 81 - 79 -"),De("78 - - 81 - - 78 - 74 - - - 74 76 78 -"),De("79 - - 83 - - 88 - 86 - 83 - 81 - 83 -"),De("84 - - 83 - - 79 - 76 - - - 79 - 81 -"),De("81 - 78 - 81 - 86 - 85 - 86 - 81 - 78 -"),De("83 - - - 81 - 79 - 78 - 75 - 71 - - -")]},espacio:{bpm:170,voz:"square",brillo:3e3,ac:[[36,"m"],[36,"m"],[32,"M"],[34,"M"],[36,"m"],[39,"M"],[41,"m"],[31,"M"]],bajo:"motor",mel:[De("72 75 79 75 84 79 75 79 72 75 79 75 86 84 79 75"),De("72 75 79 75 84 79 75 79 87 - 86 - 84 - 79 -"),De("68 72 75 72 80 75 72 75 68 72 75 80 84 80 75 72"),De("70 74 77 74 82 77 74 77 86 - 84 - 82 - 77 -"),De("72 75 79 84 87 84 79 75 72 75 79 84 91 87 84 79"),De("75 79 82 79 87 82 79 82 91 - 89 - 87 - 82 -"),De("77 80 84 80 89 84 80 84 77 80 84 89 92 89 84 80"),De("71 74 79 74 83 79 74 79 86 83 79 74 71 - - -")]}},Cl=class{constructor(){this.ctx=null,this.musVol=.4,this.cuida={},this.con={},this.tema=null,this.ten=0}prende(){if(this.ctx){this.ctx.state==="suspended"&&!this.dormido&&this.ctx.resume().catch(()=>{});return}let t=window.AudioContext||window.webkitAudioContext;if(t){try{this.arma(new t)}catch{this.ctx=null;return}if(this.espera){let e=this.espera;this.espera=null,this.musica(e)}}}arma(t){this.ctx=t;let e=v=>{let x=t.createGain();return x.gain.value=v,x},i=t.createDynamicsCompressor();i.threshold.value=-16,i.ratio.value=5,i.attack.value=.003,i.release.value=.16,this.sal=e(.85),this.sal.connect(i),this.fx=e(1),this.fx.connect(this.sal),this.mus=e(this.musVol),this.mus.connect(this.sal);let n=t.sampleRate,r=this.rui=t.createBuffer(1,n*2,n),a=r.getChannelData(0);for(let v=0;v<a.length;v++)a[v]=Math.random()*2-1;let o=t.createBuffer(2,n*1.5,n);for(let v=0;v<2;v++){let x=o.getChannelData(v),g=0;for(let d=0;d<x.length;d++)g+=(Math.random()*2-1-g)*.45,x[d]=g*Math.pow(1-d/x.length,3.2)}this.eco=t.createConvolver(),this.eco.buffer=o;let l=e(.55);this.eco.connect(l),l.connect(this.sal);let c=v=>{let x=new Float32Array(1024);for(let d=0;d<1024;d++){let _=d/512-1;x[d]=Math.tanh(_*v)}let g=t.createWaveShaper();return g.curve=x,g};{let v=e(.5),x=c(2);i.connect(v),v.connect(x),x.connect(t.destination)}this.muele=c(5),this.muele.connect(this.fx);let h=this.gui=c(14),f=t.createBiquadFilter(),u=t.createBiquadFilter();f.type="lowpass",f.frequency.value=3400,u.type="peaking",u.frequency.value=900,u.gain.value=5,u.Q.value=.8;let p=e(.15);h.connect(u),u.connect(f),f.connect(p),p.connect(this.mus)}pan(t,e){let i=this.ctx;if(!t||!i.createStereoPanner)return e;let n=i.createStereoPanner();return n.pan.value=Math.max(-.7,Math.min(.7,t*.7)),n.connect(e),n}env(t,e,i,n,r){t.gain.setValueAtTime(1e-4,e),t.gain.exponentialRampToValueAtTime(Math.max(2e-4,i),e+n),t.gain.exponentialRampToValueAtTime(1e-4,e+n+r)}R(t){let e=this.ctx,i=e.currentTime+(t.en||0),n=e.createBufferSource(),r=e.createBiquadFilter(),a=e.createGain(),o=t.d||.2,l=t.at||.004;n.buffer=this.rui,n.loop=!0,n.playbackRate.value=t.vel||1,r.type=t.tipo||"bandpass",r.Q.value=t.q||.8,r.frequency.setValueAtTime(t.f0,i),r.frequency.exponentialRampToValueAtTime(Math.max(20,t.f1||t.f0),i+l+o),this.env(a,i,t.v||.5,l,o),n.connect(r),r.connect(a);let c=this.pan(t.lado,t.duro?this.muele:this.fx);if(a.connect(c),t.eco){let h=e.createGain();h.gain.value=t.eco,a.connect(h),h.connect(this.eco)}n.start(i,Math.random()),n.stop(i+l+o+.05)}T(t){let e=this.ctx,i=e.currentTime+(t.en||0),n=e.createOscillator(),r=e.createGain(),a=t.d||.2,o=t.at||.003;if(n.type=t.tipo||"sine",n.frequency.setValueAtTime(t.f0,i),n.frequency.exponentialRampToValueAtTime(Math.max(18,t.f1||t.f0),i+(t.baja||o+a)),t.vib){let c=e.createOscillator(),h=e.createGain();c.frequency.value=t.vib,h.gain.value=t.f0*(t.vibA||.04),c.connect(h),h.connect(n.frequency),c.start(i),c.stop(i+o+a+.05)}this.env(r,i,t.v||.5,o,a),n.connect(r);let l=this.pan(t.lado,t.duro?this.muele:this.fx);if(r.connect(l),t.eco){let c=e.createGain();c.gain.value=t.eco,r.connect(c),c.connect(this.eco)}n.start(i),n.stop(i+o+a+.05)}voz(t){let e=this.ctx,i=e.currentTime+(t.en||0),n=t.d||.4,r=e.createOscillator(),a=e.createGain(),o=e.createBufferSource(),l=e.createGain(),c=t.quien==="payaso",h=(t.f||(c?205:138))*bn(1,.06);r.type="sawtooth",r.frequency.setValueAtTime(h*(t.de||.85),i),r.frequency.linearRampToValueAtTime(h*(t.al||1.35),i+n*.35),r.frequency.linearRampToValueAtTime(h*(t.fin||1),i+n);let f=e.createOscillator(),u=e.createGain();f.frequency.value=c?13:8,u.gain.value=h*(c?.05:.025),f.connect(u),u.connect(r.frequency),f.start(i),f.stop(i+n+.1),o.buffer=this.rui,o.loop=!0,l.gain.value=.35,o.connect(l),this.env(a,i,t.v||.5,.03,n);let p=this.pan(t.lado,this.fx),v=e.createGain();v.gain.value=.3,a.connect(p),a.connect(v),v.connect(this.eco);let x=t.v2||(c?[[820,7,1],[1350,9,.75],[3100,9,.5]]:[[700,6,1],[1120,8,.8],[2600,9,.4]]),g=e.createWaveShaper();g.curve=this.muele.curve,g.connect(a);for(let[d,_,E]of x){let b=e.createBiquadFilter(),M=e.createGain();b.type="bandpass",b.frequency.setValueAtTime(d*.8,i),b.frequency.linearRampToValueAtTime(d*1.08,i+n*.3),b.Q.value=_,M.gain.value=E*.9,r.connect(b),l.connect(b),b.connect(M),M.connect(g)}r.start(i),r.stop(i+n+.1),o.start(i,Math.random()),o.stop(i+n+.1)}toca(t,e={}){let i=this.ctx;if(!i||i.state!=="running"&&!this.fuera)return;let n=i.currentTime;if(this.cuida[t]>n-.028)return;this.cuida[t]=n;let r=e.lado||0,a=(e.tono||1)*bn(1,.06),o=e.vol==null?1:e.vol,l=h=>this.R({lado:r,...h,v:(h.v||.5)*o,f0:h.f0*a,f1:(h.f1||h.f0)*a}),c=h=>this.T({lado:r,...h,v:(h.v||.5)*o,f0:h.f0*a,f1:(h.f1||h.f0)*a});switch(t){case"aire":l({f0:900,f1:2600,d:.09,at:.03,v:.26,q:1.4});break;case"aireG":l({f0:420,f1:1500,d:.2,at:.05,v:.42,q:1.2});break;case"golpeC":c({f0:260,f1:90,d:.07,v:.5,duro:1}),l({f0:1900,d:.05,v:.32});break;case"golpe":c({f0:230,f1:58,d:.16,v:1,duro:1}),l({f0:1400,f1:500,d:.08,v:.55,duro:1}),l({f0:4200,d:.03,v:.3,tipo:"highpass"});break;case"golpeF":c({f0:190,f1:36,d:.34,v:1,duro:1}),l({f0:1700,f1:240,d:.2,v:.85,duro:1,eco:.35}),l({f0:5200,d:.05,v:.45,tipo:"highpass"}),c({f0:74,f1:34,d:.5,v:.55});break;case"golpeX":c({f0:230,f1:28,d:.7,v:1.1,duro:1}),l({f0:2600,f1:130,d:.5,v:1,duro:1,eco:.6}),l({f0:6e3,f1:2500,d:.12,v:.5,tipo:"highpass"}),c({f0:60,f1:28,d:1,v:.7}),l({f0:300,f1:60,d:1.1,v:.4,tipo:"lowpass",eco:.5,en:.05});break;case"boom":c({f0:150,f1:34,d:.42,v:.9,duro:1}),l({f0:1100,f1:160,d:.34,v:.7,eco:.4});break;case"trueno":l({f0:3200,f1:300,d:.22,v:.4,q:.5,eco:.5});for(let h=0;h<4;h++)l({f0:bn(2600,2200),d:.03,en:.04+h*.05*Math.random(),v:.35,q:2});break;case"quejido":this.voz({quien:e.quien,d:.2,v:.34*o,al:1.15,fin:.7,lado:r});break;case"grito":this.voz({quien:e.quien,d:e.largo?1.5:.7,v:.55*o,de:.7,al:e.largo?1.55:1.4,fin:e.largo?1.7:1.3,lado:r});break;case"risa":for(let h=0;h<9;h++)this.voz({quien:"payaso",en:h*.145,d:.1,f:290-h*11+h%2*26,v:.5,de:1.15,al:1.1,fin:.8});break;case"bloqueo":c({f0:620,f1:380,d:.07,v:.35,tipo:"triangle"}),l({f0:2400,f1:1200,d:.07,v:.4,q:2}),c({f0:120,f1:70,d:.1,v:.5});break;case"vidrio":for(let h=0;h<9;h++)c({f0:bn(3600,3600),d:bn(.3,.3),en:h*.018,v:.16,tipo:"triangle",eco:.5});l({f0:5200,f1:2600,d:.3,v:.6,tipo:"highpass",eco:.4});break;case"embiste":l({f0:300,f1:3800,d:.28,at:.05,v:.7,q:.9,eco:.25}),c({f0:110,f1:420,d:.22,v:.35,tipo:"sawtooth"}),c({f0:90,f1:40,d:.25,v:.6});break;case"dash":l({f0:700,f1:2600,d:.12,at:.02,v:.4});break;case"salto":l({f0:500,f1:1300,d:.13,at:.02,v:.3});break;case"tele":c({f0:2400,f1:420,d:.07,v:.3,tipo:"square"}),c({f0:420,f1:3200,d:.08,en:.05,v:.22,tipo:"square"}),l({f0:6e3,d:.05,v:.3,tipo:"highpass",eco:.4});break;case"prende":l({f0:180,f1:1500,d:.5,at:.05,v:.8,tipo:"lowpass",eco:.3}),c({f0:70,f1:190,d:.45,v:.5,tipo:"sawtooth"});break;case"carta":l({f0:3600,f1:6200,d:.05,v:.4,q:2}),c({f0:1300,f1:2300,d:.07,v:.16,tipo:"triangle"});break;case"globito":c({f0:260,f1:620,d:.12,v:.36,baja:.09}),l({f0:1200,d:.05,v:.15});break;case"plop":c({f0:900,f1:180,d:.05,v:.4}),l({f0:2600,d:.045,v:.5});break;case"choque":c({f0:130,f1:38,d:.4,v:.9,duro:1}),l({f0:900,f1:180,d:.4,v:.7,eco:.5});break;case"caida":c({f0:110,f1:46,d:.16,v:.7}),l({f0:500,f1:180,d:.16,v:.4,tipo:"lowpass"});break;case"crater":c({f0:120,f1:24,d:.9,v:1,duro:1}),l({f0:1300,f1:90,d:.9,v:.9,eco:.6,tipo:"lowpass"});for(let h=0;h<7;h++)l({f0:bn(700,700),d:.05,en:.12+h*.07*Math.random()*2,v:.24,q:2});break;case"explosion":c({f0:150,f1:20,d:1.7,v:1.2,duro:1}),l({f0:3600,f1:60,d:1.9,v:1.1,eco:.9,tipo:"lowpass",duro:1}),l({f0:240,f1:50,d:2.4,v:.6,en:.15,tipo:"lowpass"});for(let h=0;h<9;h++)l({f0:bn(900,1e3),d:.06,en:.3+Math.random()*.9,v:.2,q:2});break;case"grieta":for(let h=0;h<12;h++)l({f0:bn(1500,2200),d:.05,en:h*.035,v:.6,q:1.6,duro:1});c({f0:70,f1:24,d:1.3,v:1,duro:1}),l({f0:420,f1:70,d:1.3,v:.8,tipo:"lowpass",eco:.6});break;case"rayoPre":c({f0:90,f1:760,d:.6,at:.05,v:.4,tipo:"sawtooth",vib:24,vibA:.05}),c({f0:400,f1:2600,d:.6,at:.1,v:.16,eco:.5}),l({f0:400,f1:4200,d:.6,at:.2,v:.36,q:2});break;case"definPre":case"despPre":c({f0:55,f1:420,d:1,at:.1,v:.6,tipo:"sawtooth",vib:18,vibA:.06}),l({f0:160,f1:5200,d:1,at:.3,v:.6,q:1.2,eco:.4});for(let h=0;h<6;h++)c({f0:520*Math.pow(1.19,h),d:.2,en:h*.09,v:.16,tipo:"square",eco:.6});break;case"rayo":c({f0:340,f1:52,d:.7,v:1,duro:1}),l({f0:5200,f1:700,d:.7,v:.9,eco:.5,duro:1});break;case"finrayo":l({f0:1800,f1:160,d:.5,v:.5,eco:.4});break;case"aviso":for(let h=0;h<3;h++)c({f0:880,d:.05,en:h*.09,v:.25,tipo:"square"});break;case"naipes":for(let h=0;h<16;h++)l({f0:bn(3400,2600),d:.028,en:h*.019,v:.45,q:2.2});c({f0:140,f1:44,d:.3,v:.8,duro:1});break;case"globazo":c({f0:1100,f1:60,d:.18,v:1,duro:1}),l({f0:3200,f1:400,d:.32,v:1,duro:1,eco:.5}),c({f0:90,f1:30,d:.5,v:.8});break;case"giro":for(let h=0;h<11;h++)l({f0:1100,f1:1900,d:.035,en:h*.055,v:.34,q:3});l({f0:300,f1:1600,d:.7,at:.1,v:.4});break;case"rafaga":for(let h=0;h<6;h++)c({f0:330*Math.pow(1.122,h),d:.09,en:h*.05,v:.2,tipo:"square",eco:.4});break;case"duelo":c({f0:60,f1:300,d:1.4,v:.7,tipo:"sawtooth",duro:1}),l({f0:200,f1:6e3,d:1.4,at:.1,v:.6,eco:.5});break;case"despierta":c({f0:200,f1:30,d:1.2,v:1.1,duro:1}),l({f0:6e3,f1:200,d:1.3,v:1,eco:.9,duro:1}),[0,3,7,12,15,19].forEach((h,f)=>c({f0:294*Math.pow(2,h/12),d:.9,en:.05+f*.05,v:.16,tipo:"sawtooth",eco:.8}));break;case"chasquido":l({f0:2600,d:.03,v:1,q:1.5,eco:1}),c({f0:1800,f1:900,d:.03,v:.6,eco:.8});break;case"ko":[0,7,12].forEach(h=>c({f0:73*Math.pow(2,h/12),d:2.2,v:.4,tipo:"sawtooth",duro:1,eco:.5})),c({f0:520,d:2.4,v:.3,eco:.8}),c({f0:781,d:1.8,v:.2,eco:.8});break;case"campana":case"gong":for(let[h,f,u]of[[1,2,.5],[1.48,1.5,.3],[2.13,1,.24],[2.77,.7,.18]])c({f0:(t==="gong"?196:620)*h,d:f,v:u,eco:.6});l({f0:2600,d:.05,v:.5}),t==="gong"&&c({f0:100,f1:50,d:.5,v:.8});break;case"victoria":[[62,0],[66,.12],[69,.24],[74,.36],[69,.5],[74,.62],[78,.78]].forEach(([h,f])=>{c({f0:nn(h),d:.3,en:f,v:.22,tipo:"square",eco:.5}),c({f0:nn(h-12),d:.3,en:f,v:.2,tipo:"sawtooth"})});break;case"elige":c({f0:660,f1:990,d:.06,v:.2,tipo:"square"});break;case"pasa":c({f0:440,d:.03,v:.12,tipo:"square"});break;case"acepta":c({f0:523,d:.07,v:.22,tipo:"square"}),c({f0:1046,d:.2,en:.06,v:.2,tipo:"square",eco:.4}),l({f0:300,f1:3200,d:.25,v:.35});break;case"numero":c({f0:98,f1:49,d:.5,v:.8,duro:1}),l({f0:900,f1:200,d:.3,v:.4,eco:.5});break}}sigue(t,e,i){let n=this.ctx;if(!n||n.state!=="running"&&!this.fuera)return;let r=this.con[t];if(!r){let a=t.startsWith("carga"),o=n.createGain(),l=n.createOscillator(),c=n.createOscillator(),h=n.createBufferSource(),f=n.createBiquadFilter(),u=n.createGain();o.gain.value=0,l.type="sawtooth",c.type="square";let p=a?t==="carga1"?92:78:58;l.frequency.value=p,c.frequency.value=p*1.506,h.buffer=this.rui,h.loop=!0,f.type="bandpass",f.frequency.value=a?900:1900,f.Q.value=.6,u.gain.value=a?.5:.9;let v=n.createGain();v.gain.value=.22;let x=n.createOscillator(),g=n.createGain();x.frequency.value=a?17:31,g.gain.value=a?260:900,x.connect(g),g.connect(f.frequency),l.connect(v),c.connect(v),v.connect(o),h.connect(f),f.connect(u),u.connect(o),o.connect(this.fx),[l,c,h,x].forEach(d=>d.start()),r=this.con[t]={g:o,o:l,v:0,b:p}}r.pide=e,r.o.frequency.setTargetAtTime(r.b*(1+e*.25),n.currentTime,.4)}cuadro(){let t=this.ctx;if(t)for(let e in this.con){let i=this.con[e],n=i.pide||0;Math.abs(n-i.v)>.01&&(i.g.gain.setTargetAtTime(n*.55,t.currentTime,n>i.v?.04:.09),i.v=n),i.pide=0}}duerme(t){this.dormido=t;let e=this.ctx;e&&(t?e.suspend().catch(()=>{}):e.resume().catch(()=>{}))}volMusica(t){this.musVol=t,this.mus&&this.mus.gain.setTargetAtTime(t,this.ctx.currentTime,.05)}musica(t){if(!this.ctx){this.espera=t;return}this.tema!==t&&(this.tema=t,clearInterval(this.rel),t&&(this.pa=0,this.prox=this.ctx.currentTime+.08,this.rel=setInterval(()=>this.compone(),45)))}compone(t){let e=this.ctx,i=Mf[this.tema];if(!i||e.state!=="running"&&!t)return;this.prox<e.currentTime-.4&&(this.prox=e.currentTime+.05);let n=60/i.bpm/4;for(;this.prox<(t||e.currentTime+.16);)this.pasoM(i,this.pa,this.prox,n),this.pa++,this.prox+=n}nota(t,e,i,n,r,a,o){let l=this.ctx,c=l.createOscillator(),h=l.createGain();if(c.type=r,c.frequency.value=t,h.gain.setValueAtTime(1e-4,e),h.gain.linearRampToValueAtTime(n,e+.006),h.gain.setValueAtTime(n*.8,e+Math.max(.01,i-.03)),h.gain.linearRampToValueAtTime(1e-4,e+i),o){let f=l.createBiquadFilter();f.type="lowpass",f.frequency.setValueAtTime(o*1.6,e),f.frequency.exponentialRampToValueAtTime(o*.6,e+i),c.connect(f),f.connect(h)}else c.connect(h);h.connect(a),c.start(e),c.stop(e+i+.02)}caja(t,e,i,n,r){let a=this.ctx,o=a.createBufferSource(),l=a.createBiquadFilter(),c=a.createGain();o.buffer=this.rui,o.loop=!0,l.type=r,l.frequency.value=i,c.gain.setValueAtTime(e,t),c.gain.exponentialRampToValueAtTime(1e-4,t+n),o.connect(l),l.connect(c),c.connect(this.mus),o.start(t,Math.random()),o.stop(t+n+.02)}bombo(t,e){let i=this.ctx,n=i.createOscillator(),r=i.createGain();n.frequency.setValueAtTime(150,t),n.frequency.exponentialRampToValueAtTime(42,t+.1),r.gain.setValueAtTime(e,t),r.gain.exponentialRampToValueAtTime(1e-4,t+.2),n.connect(r),r.connect(this.mus),n.start(t),n.stop(t+.22)}pasoM(t,e,i,n){let r=e%16,a=Math.floor(e/16),o=t.ac[a%8],l=Math.floor(a/8),c=t.mel[a%8],h=a<2,f=o[0],u=o[1]==="m"?3:4;(r%8===0||r===6&&a%2||r===10||this.ten>.5&&r%4===2)&&this.bombo(i,.85),(r===4||r===12||a%4===3&&r>=14)&&(this.caja(i,.42,1900,.15,"bandpass"),this.caja(i,.2,5200,.1,"highpass"),this.nota(190,i,.05,.18,"triangle",this.mus)),r%2===0&&this.caja(i,r%4===2?.15:.09,8200,r%4===2?.09:.03,"highpass"),r===0&&a%4===0&&this.caja(i,.24,5600,.8,"highpass"),(t.bajo==="galope"?r%4!==1:t.bajo!=="octava"||r%2===0)&&this.nota(nn(f+(t.bajo==="octava"&&r%4===2||t.bajo==="motor"&&r%8===7?12:0)),i,n*.85,.3,"sawtooth",this.mus,520);let v=r===0||r===6||r===12,x=v?r===0||r===6?5:3.5:0;if(v)for(let d of[12,19,24])this.nota(nn(f+d),i,n*x*.92,.16,"sawtooth",this.gui);else(r%2===0||r%4===3)&&this.nota(nn(f+12),i,n*.5,.2,"sawtooth",this.gui);if(!h&&r%4===2)for(let d of[24,24+u,31])this.nota(nn(f+d),i,n*.9,.034,"square",this.mus,2400);let g=c[r];if(!h&&g>0){let d=1;for(;r+d<16&&c[r+d]===-1;)d++;let _=l%3===2?12:0;this.nota(nn(g+_),i,n*d*.94,.085,t.voz,this.mus,t.brillo),this.nota(nn(g+_)*1.006,i,n*d*.94,.06,t.voz,this.mus,t.brillo),l%2&&this.nota(nn(g+_-(o[1]==="m"?5:4)),i,n*d*.9,.035,"triangle",this.mus),d>1&&this.nota(nn(g+_),i+n*3,n*.8,.02,t.voz,this.mus,1600)}}},Yb=Object.keys(Mf)});var s1=qh(()=>{var si=Bl(oa());cf();mf();bf();Sf();var ds=document.getElementById("duelo"),jx=document.getElementById("lienzo"),Rh=1e3/60,{B:ia}=si.default,Ef=s=>{try{return matchMedia(s).matches}catch{return!1}},Lh=Ef("(pointer:coarse)"),pi={musica:70,suave:Ef("(prefers-reduced-motion:reduce)"),calidad:Lh?1:2,vibra:!0,id:"crupier",nivel:1};try{Object.assign(pi,JSON.parse(localStorage.getItem("duelo.op")||"{}"))}catch{}var Tf=()=>{try{localStorage.setItem("duelo.op",JSON.stringify(pi))}catch{}},Ke=new Cl,Ne=new Rl,Ie=null,ce=null,na=[null,null],Gt={modo:"menu",humanos:[!1,!1]},sn=!1,Dl=!1,Nl=0,ir=0,Ch=null,Ul=0,us=0,Ph=null,wf=!1,Pl=Date.now()^1523|0,Qx={toca:(s,t)=>{Gt.modo!=="menu"&&Ke.toca(s,t)},sigue:(s,t,e)=>{Gt.modo!=="menu"&&Ke.sigue(s,t,e)}},ne=new Al(ds,Il);Ne.tactil(ds);var t1={Space:"Espacio",Enter:"Enter"};function e1(s,t){let e=Ne.pads();if((Ne.dos?e.length>1?!0:s===1&&e.length>0:e.length>0&&!Ne.ultTecla)&&window.Mando)return Mando.glifo({DEFIN:"rt",DESP:"l3"}[t]);if(!Ne.dos&&Ne.usoTactil)return"";let n=Ah[Ne.dos?"dos":"uno"][s],r=Object.keys(n).find(a=>n[a]===ia[t])||"";return t1[r]||r.replace(/^Key/,"")}function nr(s,t,e,i){Pl=Pl*1103515245+12345|0,ce=si.default.nueva({quien:t,semilla:Pl,entreno:s==="practica",entrada:s==="menu"?30:150}),Gt={modo:s,humanos:e,dos:s==="dos",nivel:i,quien:t,tactil:Lh||Ne.usoTactil,tecla:e1},na=[0,1].map(n=>e[n]?null:si.default.robot(i,Pl+n*77)),Ne.dos=s==="dos",Ne.suelta(),ir=0,Ul=0,sn=!1,Ie.menu=s==="menu",Ie.tactil=Gt.tactil&&e[0],Ie.nuevaPelea(ce),s==="menu"?(ne.fuera(),Ne.activo=!1):(ne.menu(null),ne.pelea(ce,Gt),ne.arranca(ce),Ne.activo=!0,Af()),document.documentElement.classList.toggle("md-jugando",s!=="menu"),Dh()}var Dh=()=>{Ke.volMusica(pi.musica/100*.58*(Gt.modo==="menu"?.6:1)),Ke.musica(["feria","islas","espacio"][Math.min(2,(ce?ce.ronda:1)-1)])},Ih=()=>{nr("menu",["crupier","payaso"],[!1,!1],1),ne.menu("portada")};function Af(){if(!Gt.humanos[0]&&!Gt.humanos[1]||Gt.tactil&&Gt.modo!=="practica")return ne.consejo("");let s=e=>`<kbd translate="no">${e}</kbd>`,t=e=>window.Mando?Mando.glifo(e):e;ne.consejo(Gt.tactil?"Toca golpe varias veces y luego embestir":Gt.dos?"":Ne.pads().length?`${t("x")} golpe \xB7 ${t("y")} fuerte \xB7 ${t("b")} energ\xEDa \xB7 ${t("rb")} poder \xB7 ${t("lb")} cubrir \xB7 ${t("a")} embestir`:`${s("J")} golpe \xB7 ${s("K")} fuerte \xB7 ${s("L")} energ\xEDa \xB7 ${s("I")} poder \xB7 ${s("U")} cubrir \xB7 ${s("Espacio")} embestir`,Gt.modo==="practica"?0:15e3)}function hs(s){if(!(!ce||Gt.modo==="menu"||ce.fase==="fin"||sn===s)){if(sn=s,Ne.activo=!s,Ne.suelta(),Ke.duerme(s),ne.menu(s?"pausa":null),s){let t=ds.querySelector("[data-a=rival]");t.hidden=Gt.modo!=="practica",t.textContent=["El rival: quieto","El rival: se cubre","El rival: pelea"][us]}document.documentElement.classList.toggle("md-enpausa",s)}}function Il(s,t){if(Ke.prende(),s==="pasa")return Ke.toca("pasa");if(s==="elige")return Ke.toca("elige");if(s!=="pausa"&&!s.startsWith("op:")&&(sn&&s!=="sigue"&&!/controles|opciones|vuelve|rival|pantalla/.test(s)&&(sn=!1,Ke.duerme(!1),document.documentElement.classList.remove("md-enpausa")),Ke.toca("acepta")),s.startsWith("elige:"))return ne.elige(s.slice(6),pi.id,pi.nivel);if(s.startsWith("op:"))return i1(s.slice(3),t);switch(s){case"ver":return nr("ver",Math.random()<.5?["crupier","payaso"]:["payaso","crupier"],[!1,!1],1);case"pelear":{pi.id=ne.id,pi.nivel=ne.n,Tf();let e=si.default.ORDEN.find(i=>i!==ne.id);return us=0,nr(ne.modo,[ne.id,e],[!0,ne.modo==="dos"],ne.modo==="maquina"?ne.n:1)}case"pausa":return hs(!0);case"sigue":return hs(!1);case"otra":return nr(Gt.modo,Gt.quien,Gt.humanos,Gt.nivel);case"cambia":{let e=Gt.modo;return Ih(),ne.elige(e,pi.id,pi.nivel)}case"menu":return Ih();case"controles":return Ch=ne.viendo,ne.tabla(Gt.dos?"dos":Ne.pads().length?"mando":Lh?"tactil":"teclado"),ne.menu("como");case"opciones":return Ch=ne.viendo,ne.opciones(pi),ne.menu("op");case"vuelve":return ne.menu(Ch||"portada");case"rival":us=(us+1)%3,t.textContent=["El rival: quieto","El rival: se cubre","El rival: pelea"][us];return;case"pantalla":return n1()}}function i1(s,t){pi[s]=t,Tf(),s==="musica"&&Dh(),s==="suave"&&Ie.suave(t),s==="calidad"&&If()}function n1(){let s=document,t=s.documentElement;try{if(s.fullscreenElement||s.webkitFullscreenElement)(s.exitFullscreen||s.webkitExitFullscreen).call(s);else{let e=(t.requestFullscreen||t.webkitRequestFullscreen).call(t,{navigationUI:"hide"});e&&e.catch&&e.catch(()=>{})}}catch{}}function Rf(){Ie.guarda(ce);let s=Ph||Ne.lee(),t=[0,1].map(e=>Gt.humanos[e]?s[e]:Gt.modo==="practica"&&us<2?us&&ce.f[0].e!=="libre"?ia.GUARDIA:0:si.default.piensa(ce,e,na[e]));for(let e=0;e<2;e++)Gt.humanos[e]&&t[e]&ia.DEFIN&&ce.f[e].ki<si.default.KI&&ce.f[e].vida<=si.default.VIDA/2&&!ce.f[e].usoDesp&&(t[e]=t[e]&~ia.DEFIN|ia.DESP);si.default.paso(ce,t[0],t[1]);for(let e of ce.ev)if(Ie.suceso(ce,e),ne.suceso(ce,e),(e.k==="ronda"||e.k==="pelea")&&Dh(),pi.vibra&&Gt.modo!=="menu"&&(e.k==="golpe"&&!e.multi&&e.fza>1||e.k==="ko"||e.k==="cinegolpe"||e.k==="castillo"))for(let i=0;i<2;i++)Gt.humanos[i]&&Ne.vibra(i,e.k==="golpe"&&e.fza<3?.5:1,e.k==="golpe"?110:220);Ke.ten=Math.min(ce.f[0].vida,ce.f[1].vida)<300?1:0}function Cf(s){if(requestAnimationFrame(Cf),!Dl||wf)return;let t=Math.min(100,Math.max(0,s-Nl));if(Nl=s,sn||document.hidden||window.Gira&&Gira.puesta&&Gira.puesta()&&Gt.modo!=="menu"){Ke.cuadro();return}ir+=t;let e=0;for(;ir>=Rh-.2&&e<5;)Rf(),ir-=Rh,e++,Gt.modo==="menu"&&ce.fase==="fin"&&ce.tf>200&&nr("menu",["crupier","payaso"],[!1,!1],1);e===5&&(ir=0),Ie.dibuja(ce,t/1e3,Math.max(0,Math.min(1,ir/Rh)),si.default),Ie.ritmo(t),ne.cuadro(ce,t/1e3),Ke.cuadro(),Gt.modo!=="menu"&&ce.fase==="fin"&&!Ul&&ce.tf>110&&(Ul=1,Ne.activo=!1,ne.final(ce,Gt))}function Ll(){let s=ds.getBoundingClientRect();Ie&&s.width&&s.height&&Ie.tam(s.width,s.height,window.devicePixelRatio||1),ds.classList.toggle("md-alto",s.height>s.width)}function Pf(){Ie=new Tl(document.getElementById("lienzo"),{calidad:pi.calidad,sonido:Qx}),Ie.suave(pi.suave),Ie.rotulo=(s,t)=>{Gt.modo!=="menu"&&ne.rotulo(s,t,ce)}}function If(){let s=document.getElementById("lienzo"),t=s.cloneNode(!1);Ie.libera(),s.replaceWith(t),Pf(),Ll(),Ie.quienes(ce.f.map(e=>e.id)),Ie.lugar.pon(["feria","islas","espacio"][Math.min(2,ce.ronda-1)]),Ie.menu=Gt.modo==="menu",Ie.tactil=Gt.tactil&&Gt.humanos[0],Ie.grieta=ce.ronda===1&&ce.fase!=="entrada"?1:0,Ie.dibuja(ce,.016,1,si.default),Lf(t)}function Lf(s){let t=()=>s===document.getElementById("lienzo");s.addEventListener("webglcontextlost",e=>{t()&&(e.preventDefault(),Dl=!1)}),s.addEventListener("webglcontextrestored",()=>{t()&&(If(),Dl=!0)})}try{Pf()}catch(s){console.error(s),ne.menu("falla"),document.documentElement.classList.add("md-listo")}Ie&&(ne.retratos(Ie.retratos(si.default)),Ih(),Ll(),Lf(jx),new ResizeObserver(Ll).observe(ds),addEventListener("resize",Ll),addEventListener("keydown",s=>{Ne.ultTecla=!0,ne.porTecla=!0,Ke.prende(),(s.code==="Escape"||s.code==="KeyM"&&!1)&&(ne.viendo==="como"||ne.viendo==="op"?Il("vuelve"):ne.viendo==="elige"?Il("menu"):Gt.modo!=="menu"&&hs(!sn)),s.code==="Space"&&s.target===document.body&&s.preventDefault()}),addEventListener("pointerdown",s=>{ne.porTecla=!1,Ke.prende(),s.pointerType==="touch"&&!Ne.usoTactil&&(Ne.usoTactil=!0,Gt.tactil=!0,Gt.modo!=="menu"&&(ne.tac.hidden=!Gt.humanos[0],Ie.tactil=Gt.humanos[0]))},!0),addEventListener("gamepadconnected",()=>{Ne.ultTecla=!1,Af()}),document.addEventListener("visibilitychange",()=>{document.hidden?Gt.modo!=="menu"?hs(!0):Ke.duerme(!0):sn||Ke.duerme(!1),Nl=performance.now()}),addEventListener("blur",()=>{Gt.humanos[0]&&document.activeElement&&document.activeElement.tagName!=="IFRAME"&&hs(!0)}),!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen&&(ds.querySelector(".md-pant").hidden=!0),window.Mando&&Mando.configura({stick:null,flechas:!1,botones:{start:()=>{Gt.modo!=="menu"&&hs(!sn)}},menu:()=>Gt.modo==="menu"||sn||ce.fase==="fin"&&Ul,inicio:".md-p:not([hidden]) button",pistas:[["x","golpe"],["y","fuerte"],["b","energ\xEDa"],["a","embestir"],["rb","poder"],["lb","cubrir"],["rt","final"],["start","pausa"]]}),/[?&]prueba\b/.test(location.search)&&(window.Duelo={MOT:si.default,vista:Ie,ui:ne,control:Ne,son:Ke,accion:Il,pelea:nr,get est(){return ce},get M(){return Gt},set para(s){wf=s},bot(s,t,e=5){Gt.humanos[s]=!1,na[s]=si.default.robot(t,e)},avanza(s,t=null,e=null,i=!0){for(let n=0;n<s;n++){let r=Gt.humanos.slice();Ph=[t||0,e||0],Gt.humanos=[t!==null,e!==null];for(let a=0;a<2;a++)na[a]=na[a]||si.default.robot(1,9+a);Rf(),Gt.humanos=r,Ph=null}i&&(Ie.dibuja(ce,s/60,1,si.default),ne.cuadro(ce,s/60))}}),Dl=!0,Nl=performance.now(),document.documentElement.classList.add("md-listo"),requestAnimationFrame(Cf))});s1();})();
