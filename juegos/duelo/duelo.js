(()=>{var s0=Object.create;var Xh=Object.defineProperty;var r0=Object.getOwnPropertyDescriptor;var o0=Object.getOwnPropertyNames;var c0=Object.getPrototypeOf,l0=Object.prototype.hasOwnProperty;var Qe=(a,t,e)=>()=>{if(e)throw e[0];try{return a&&(t=a(a=0)),t}catch(i){throw e=[i],i}};var Yh=(a,t)=>()=>{try{return t||a((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}};var u0=(a,t,e,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of o0(t))!l0.call(a,n)&&n!==e&&Xh(a,n,{get:()=>t[n],enumerable:!(i=r0(t,n))||i.enumerable});return a};var Dl=(a,t,e)=>(e=a!=null?s0(c0(a)):{},u0(t||!a||!a.__esModule?Xh(e,"default",{value:a,enumerable:!0}):e,a));var Gr=Yh((Zh,Vr)=>{(function(a,t){typeof Vr=="object"&&Vr.exports?Vr.exports=t():a.DueloMotor=t()})(typeof self<"u"?self:Zh,function(){"use strict";let a={IZQ:1,DER:2,ARR:4,ABA:8,GOLPE:16,FUERTE:32,KI:64,PODER:128,DASH:256,GUARDIA:512,DEFIN:1024,DESP:2048},t=13,e=9,i=1e3,n=300,s=2,r=5940,o=1/60,c={roce:{ini:1,act:4,rec:9,dano:30,alc:.7,alto:1.1,rad:.9,kx:2,ky:1.5,stun:26,hs:7,tipo:"leve"}},l={crupier:{id:"crupier",nombre:"El Crupier",alto:1.8,vel:5.6,vuelo:7,golpes:Object.assign({g1:{ini:5,act:3,rec:9,dano:26,alc:.85,alto:1.35,rad:.55,kx:1.6,ky:0,stun:19,hs:5,tipo:"leve",sig:"g2",lim:3.2},g2:{ini:5,act:3,rec:10,dano:28,alc:.9,alto:1.25,rad:.55,kx:1.8,ky:0,stun:20,hs:5,tipo:"leve",sig:"g3",lim:3},g3:{ini:7,act:4,rec:12,dano:36,alc:1.05,alto:1.15,rad:.65,kx:2.4,ky:0,stun:24,hs:7,tipo:"leve",sig:"g4",lim:3},g4:{ini:9,act:4,rec:20,dano:48,alc:1.05,alto:1.5,rad:.85,kx:3,ky:13.5,stun:46,hs:11,tipo:"lanza",lim:3,arco:1},f:{ini:15,act:4,rec:22,dano:84,alc:1.1,alto:1.2,rad:.75,kx:21,ky:4.5,stun:52,hs:15,tipo:"lanza",lim:3.6,arco:1,romp:42},fArr:{ini:11,act:5,rec:24,dano:76,alc:.8,alto:1.7,rad:.85,kx:2.5,ky:18,stun:56,hs:14,tipo:"lanza",lim:2.6,arco:1,romp:36},fAba:{ini:13,act:5,rec:22,dano:80,alc:.8,alto:.9,rad:.9,kx:6,ky:-24,stun:60,hs:15,tipo:"lanza",lim:2.6,arco:1,romp:36},barrida:{ini:9,act:4,rec:19,dano:58,alc:1.15,alto:.3,rad:.6,kx:5,ky:7.5,stun:40,hs:10,tipo:"lanza",lim:2.4,romp:24}},c),ki:{vel:19,dano:17,rad:.28,vida:70,cada:9,gira:0},rayo:"Rayo del Siete",abajo:"Castillo de Naipes",arriba:"Giro de Ruleta",adel:"Ficha Cortante",retr:"Dados del Destino",definitivo:"Siete de la Suerte",despertar:"Mano Dorada",fatal:"La casa siempre gana",cadenas:[{sec:"GGF",n:"c1",nombre:"Corte de Baraja"},{sec:"GGGF",n:"c2",nombre:"Doble o Nada"},{sec:"FG",fin:1,n:"c3",nombre:"Ruleta Rel\xE1mpago"}],series:{c1:{rec:20,pasos:[{t:8,de:[.95,0],dano:17,kx:.6,ky:.5,hs:4},{t:14,de:[.95,0],dano:17,kx:.6,ky:.5,hs:4},{t:21,de:[-1,.1],dano:19,kx:.6,ky:.8,hs:5},{t:28,de:[1,.1],dano:19,kx:.6,ky:.8,hs:5},{t:35,de:[-1,.2],dano:19,kx:.4,ky:1,hs:5},{t:54,de:[1.1,0],dano:88,kx:21,ky:6,hs:16,tipo:"lanza",remata:1}]},c2:{rec:22,pasos:[{t:9,de:[.9,0],dano:38,kx:.5,ky:15,hs:10,tipo:"lanza"},{t:30,tp:1,de:[.5,.7],dano:52,kx:.5,ky:-25,hs:12,tipo:"lanza"},{t:56,tp:1,de:[1,0],dano:82,kx:23,ky:7,hs:17,tipo:"lanza",remata:1}]},c3:{rec:22,pasos:[{t:15,tp:1,de:[-.95,0],dano:24,kx:15,ky:4,hs:7,tipo:"lanza"},{t:27,tp:1,de:[.95,0],dano:24,kx:15,ky:4,hs:7,tipo:"lanza"},{t:38,tp:1,de:[-.95,.1],dano:24,kx:14,ky:4.5,hs:7,tipo:"lanza"},{t:48,tp:1,de:[.95,.1],dano:24,kx:13,ky:5,hs:7,tipo:"lanza"},{t:58,tp:1,de:[-.4,-.6],dano:30,kx:1,ky:14,hs:9,tipo:"lanza"},{t:80,tp:1,de:[.45,.8],dano:86,kx:5,ky:-27,hs:18,tipo:"lanza",remata:1}]}}},payaso:{id:"payaso",nombre:"El Payaso",alto:2.15,vel:5,vuelo:6.6,golpes:Object.assign({g1:{ini:6,act:3,rec:9,dano:29,alc:1.25,alto:1.5,rad:.55,kx:1.6,ky:0,stun:21,hs:5,tipo:"leve",sig:"g2",lim:3.6},g2:{ini:6,act:3,rec:10,dano:30,alc:1.3,alto:1.4,rad:.55,kx:1.8,ky:0,stun:21,hs:5,tipo:"leve",sig:"g3",lim:3.4},g3:{ini:8,act:4,rec:13,dano:40,alc:1.25,alto:1.1,rad:.7,kx:2.4,ky:0,stun:25,hs:7,tipo:"leve",sig:"g4",lim:3.4},g4:{ini:11,act:5,rec:20,dano:50,alc:1.2,alto:1.8,rad:.95,kx:3,ky:13.5,stun:46,hs:11,tipo:"lanza",lim:3.4,arco:1},f:{ini:17,act:4,rec:23,dano:92,alc:1.7,alto:1.4,rad:.75,kx:21,ky:4.5,stun:52,hs:16,tipo:"lanza",lim:4.2,arco:1,romp:46},fArr:{ini:13,act:5,rec:24,dano:80,alc:1,alto:2,rad:1,kx:2.5,ky:18,stun:56,hs:14,tipo:"lanza",lim:3,arco:1,romp:38},fAba:{ini:15,act:5,rec:23,dano:86,alc:1,alto:1,rad:1,kx:6,ky:-24,stun:60,hs:15,tipo:"lanza",lim:3,arco:1,romp:38},barrida:{ini:11,act:4,rec:20,dano:62,alc:1.5,alto:.3,rad:.65,kx:5,ky:7.5,stun:40,hs:10,tipo:"lanza",lim:2.8,romp:26}},c),ki:{vel:11.5,dano:22,rad:.42,vida:100,cada:12,gira:2.6},rayo:"Aliento de Fiesta",abajo:"Globo Sorpresa",arriba:"Brazos Locos",adel:"Auto Chocador",retr:"Caja Sorpresa",definitivo:"La \xDAltima Risa",despertar:"Funci\xF3n Final",fatal:"Un globo m\xE1s",cadenas:[{sec:"GGF",n:"c1",nombre:"Serpentina"},{sec:"GGGF",n:"c2",nombre:"Martillo de Feria"},{sec:"FG",fin:1,n:"c3",nombre:"Yoy\xF3"}],series:{c1:{rec:22,pasos:[{t:9,de:[2.3,0],dano:17,kx:.2,ky:.6,hs:4},{t:15,de:[2.4,0],dano:17,kx:.2,ky:.6,hs:4},{t:21,de:[2.5,0],dano:17,kx:.2,ky:.8,hs:4},{t:27,de:[2.5,0],dano:18,kx:.2,ky:.8,hs:4},{t:33,de:[2.6,0],dano:18,kx:.2,ky:1,hs:5},{t:42,de:[2.6,0],dano:18,kx:-9,ky:2,hs:6},{t:58,de:[.9,0],dano:92,kx:22,ky:6,hs:17,tipo:"lanza",remata:1}]},c2:{rec:30,pasos:[{t:9,de:[1.3,0],dano:30,kx:0,ky:0,hs:8,stun:70},{t:48,de:[1.9,0],dano:150,kx:4,ky:25,hs:22,tipo:"lanza",remata:1}]},c3:{rec:24,pasos:[{t:16,de:[2.6,0],dano:24,kx:-7,ky:9,hs:6,tipo:"lanza"},{t:32,de:[-1.2,-.2],dano:34,kx:4,ky:-24,hs:9,tipo:"lanza"},{t:50,de:[2,0],dano:24,kx:-6,ky:10,hs:6,tipo:"lanza"},{t:66,de:[-1.2,-.2],dano:34,kx:4,ky:-24,hs:9,tipo:"lanza"},{t:90,de:[1.5,0],dano:84,kx:24,ky:9,hs:18,tipo:"lanza",remata:1}]}}}},u=["crupier","payaso"],f={rayo:{ini:36,act:52,rec:20,costo:100},abajo:{ini:24,act:16,rec:24,costo:100},arriba:{ini:9,act:44,rec:20,costo:100},adel:{ini:20,act:48,rec:18,costo:100},retr:{ini:20,act:8,rec:20,costo:100},defin:{ini:40,act:26,rec:34,costo:300},desp:{ini:58,act:1,rec:14,costo:0}},d=270,p=250,v=84,x=330,g={crupier:450,payaso:440},m=(b,h,E)=>b<h?h:b>E?E:b,_=(b,h,E)=>b+(h-b)*E,T=(b,h,E)=>b<h?Math.min(h,b+E):Math.max(h,b-E);function M(b){let h=b.sem=b.sem+1831565813|0;return h=Math.imul(h^h>>>15,1|h),h=h+Math.imul(h^h>>>7,61|h)^h,((h^h>>>14)>>>0)/4294967296}function w(b,h,E){return{id:b,x:h?3.2:-3.2,y:0,vx:0,vy:0,mira:h?-1:1,vida:i,roja:i,ki:E??100,guarda:100,e:"libre",t:0,ata:null,toco:0,aturd:0,inv:0,combo:0,dano:0,rebotes:0,desp:0,usoDesp:0,buf:{},ant:0,roces:0,tira:0,mano:0,cargaT:0,tx:0,ty:0,ang:0,largo:0,aire:0,dashes:0,pegado:0,aire4:0,sec:"",usadas:{},paso:0,lado0:1}}function S(b){b=b||{};let h=b.quien||["crupier","payaso"];return{t:0,tf:0,sem:(b.semilla||1)|0,fase:"entrada",ronda:1,gan:[0,0],f:[w(h[0],0),w(h[1],1)],pr:[],cosas:[],remate:0,fatal:null,hs:0,lento:0,cine:null,duelo:null,rafaga:null,sinRafaga:0,reloj:r,ev:[],np:1,ganador:-1,entreno:!!b.entreno,entrada:b.entrada==null?150:b.entrada}}let R=(b,h,E)=>b.ev.push(Object.assign({k:h},E)),y=b=>b.y<=0,A=b=>l[b.id],C=(b,h)=>{b.e=h,b.t=0,b.toco=0,h!=="golpe"&&(b.ata=null)},D={libre:1,guardia:1,carga:1},N=b=>!(b.inv>0||b.e==="caido"||b.e==="ko"||b.e==="tele"||b.e==="cine"||b.e==="fuera");function O(b,h){let E=h&~b.ant;b.ant=h,b.m=h;for(let L in b.buf)--b.buf[L]<=0&&delete b.buf[L];for(let L of["GOLPE","FUERTE","KI","PODER","DASH","DEFIN","DESP"])E&a[L]&&(b.buf[L]=11);return E}let F=(b,h)=>b.buf[h]?(delete b.buf[h],!0):!1,H=(b,h)=>{Math.abs(h.x-b.x)>.08&&(b.mira=h.x>b.x?1:-1)};function Y(b){return b<3?1:Math.max(.22,1-(b-2)*.085)}function Z(b,h,E,L,k,z){if(!N(E))return null;let V=b.f.indexOf(h),K=L.fuerza||(L.tipo==="lanza"?2:1);if((E.e==="guardia"||E.e==="bloquea")&&!L.sinGuardia){let ht=L.poder?L.dano*.14:0;return E.vida=Math.max(1,E.vida-ht),E.roja=Math.max(E.vida,E.roja-ht),E.guarda-=L.romp||L.dano*.28,E.vx=h.mira*(L.multi?1.5:4.2+K),E.ki=Math.min(n,E.ki+3),E.guarda<=0?(E.guarda=100,C(E,"roto"),E.aturd=74,R(b,"roto",{x:E.x,y:E.y+1.2,q:1-V}),b.hs=14,"bloqueo"):(C(E,"bloquea"),E.aturd=L.multi?10:13+K*3,L.multi||(b.hs=Math.max(b.hs,Math.round((L.hs||6)*.6))),R(b,"bloqueo",{x:k,y:z,q:1-V,fza:K}),"bloqueo")}let W=E.aturd>0||E.e==="vuela"||E.e==="roto";h.combo=W?h.combo+1:1,W||(h.dano=0,h.roces=0,h.usadas={});let Q=h.ata==="roce"&&!L.poder&&!L.multi&&++h.roces>=3;Q&&(L=Object.assign({},L,{tipo:"lanza",kx:13,ky:7,stun:34,hs:10}));let lt=L.dano*Y(h.combo)*(h.desp?1.18:1)*(E.desp?.9:1);if(E.vida-=lt,L.noMata&&(E.vida=Math.max(1,E.vida)),h.dano+=lt,h.comboT=70,h.ki=Math.min(n,h.ki+(L.poder?lt*.05:lt*.24)),E.ki=Math.min(n,E.ki+lt*.17),E.mira=h.x>E.x+.05?1:h.x<E.x-.05?-1:E.mira,E.x=m(E.x,-t,t),L.tipo==="lanza"){let ht=Math.max(.72,1-h.combo*.012);C(E,"vuela"),E.aturd=Math.max(16,L.stun*(h.combo>14?.5:1)),E.vx=(L.dir||h.mira)*L.kx*ht,E.vy=L.ky,E.rebotes=0,E.fuerte=L.kx>15||Math.abs(L.ky)>15,y(E)&&E.vy>0&&(E.y=.02)}else{let ht=!y(E)||E.e==="vuela";C(E,"dolor"),E.aturd=Math.max(9,L.stun-Math.max(0,h.combo-8)*.8),E.vx=(L.dir||h.mira)*L.kx,E.vy=ht?Math.max(.6,L.ky):L.ky,E.ramo=(E.ramo||0)+1}return Q&&(E.inv=45),b.hs=Math.max(b.hs,L.hs||0),R(b,"golpe",{x:k,y:z,q:V,fza:K,dano:lt,tipo:L.tipo,dx:E.vx,dy:E.vy,combo:h.combo,nom:L.nom||"",multi:L.multi?1:0,serie:L.serie||""}),L.remata&&(b.lento=Math.max(b.lento,30),R(b,"remate",{q:V,x:E.x,y:E.y+1,n:L.serie})),E.vida<=0?b.entreno?E.vida=i:ct(b,V,E,L):b.entreno&&E.vida<200&&(E.vida=i),"golpe"}function ct(b,h,E,L){E.vida=0,C(E,"vuela"),E.aturd=999,Math.abs(E.vx)<9&&(E.vx=(L&&L.dir||b.f[h].mira)*13),E.vy<7&&E.vy>-10&&(E.vy=9),y(E)&&(E.y=.02,E.vy=Math.abs(E.vy)),b.fase==="pelea"&&!b.entreno&&b.gan[h]+1>=s?(b.fase="remate",b.tf=0,b.remate=x,b.ganador=h,b.hs=20,b.lento=50,b.pr=[],b.cosas=[],R(b,"remata",{q:h,x:E.x,y:E.y+1})):(b.fase==="pelea"||b.fase==="remate")&&(b.fase="ko",b.tf=0,b.ganador=h,b.gan[h]++,b.hs=26,b.lento=90,R(b,"ko",{q:h,x:E.x,y:E.y+1}))}let tt=(b,h,E,L)=>{let k=A(b).alto,z=Math.abs(h-b.x),V=m(E,b.y+.3,b.y+k-.2),K=E-V;return z<.42+L&&z*z+K*K<(L+.42)*(L+.42)};function at(b,h,E,L){h.e!=="golpe"&&(h.sec=""),H(h,E),C(h,"golpe"),h.ata=L,h.conecto=0,h.sec+=L[0]==="g"?"G":L==="f"?"F":"-";let k=A(h).golpes[L];R(b,"tira",{q:b.f.indexOf(h),n:L}),h.impX=0,h.impY=0;let z=(E.x-h.x)*h.mira,V=E.y-h.y,K=z-(k.alc+.15);k.lim&&z>-.2&&z<k.lim+k.alc&&Math.abs(V)<2.4&&(h.impX=m(K,-.3,k.lim)*h.mira/(k.ini*o),h.impY=y(h)&&V<.9?0:m(V,-1.8,1.8)/(k.ini*o))}function rt(b,h,E){H(h,E),C(h,"embiste"),R(b,"embiste",{q:b.f.indexOf(h),x:h.x,y:h.y+1})}function Ut(b,h,E,L){if(h.conecto!==2)return!1;let k=h.sec+L,z=A(h).cadenas.find(V=>!h.usadas[V.n]&&(V.sec===k||V.fin&&k.endsWith(V.sec)));return z?(h.usadas[z.n]=1,H(h,E),h.lado0=h.x<=E.x?-1:1,C(h,"serie"),h.ata=z.n,h.paso=0,h.sec="",h.vx=h.vy=0,E.aturd=Math.max(E.aturd,40),E.inv=0,R(b,"serie",{q:b.f.indexOf(h),n:z.n,x:h.x,y:h.y+1}),!0):!1}function Rt(b,h,E){R(b,"tele",{q:b.f.indexOf(h),x:h.x,y:h.y+1}),C(h,"tele"),h.aturd=0,h.vx=h.vy=0,h.inv=16,E.combo=0}function be(b,h,E,L){let k=f[L];return h.ki<k.costo?!1:(h.ki-=k.costo,H(h,E),C(h,L),h.pegado=0,h.largo=0,h.vx=h.vy=0,R(b,"poder",{q:b.f.indexOf(h),n:L,x:h.x,y:h.y+1}),(L==="defin"||L==="desp")&&(b.pausa={q:b.f.indexOf(h),t:L==="desp"?58:40}),!0)}function re(b,h,E){if(b.fase==="remate")return!1;let L=h.m,k=L&a.ARR,z=L&a.ABA;if(h.buf.DESP&&!h.usoDesp&&h.vida<=i*.5)return delete h.buf.DESP,h.usoDesp=1,be(b,h,E,"desp");if(h.buf.DEFIN&&h.ki>=f.defin.costo)return delete h.buf.DEFIN,be(b,h,E,"defin");if(h.buf.PODER&&h.ki>=100){delete h.buf.PODER;let V=(L&a.DER?1:0)-(L&a.IZQ?1:0),K=V*(E.x>=h.x?1:-1);return be(b,h,E,k?"arriba":z?"abajo":K>0?"adel":K<0?"retr":"rayo")}return!1}function ve(b,h,E){if(re(b,h,E))return!0;let L=h.m,k=y(h);if(F(h,"DASH")){let z=(L&a.DER?1:0)-(L&a.IZQ?1:0),V=(L&a.ARR?1:0)-(L&a.ABA?1:0);return z&&z!==(E.x>h.x?1:-1)?(H(h,E),C(h,"atras"),h.vx=z*15,h.vy=k?0:V*6,h.inv=9,R(b,"dash",{q:b.f.indexOf(h),x:h.x,y:h.y+1})):rt(b,h,E),!0}return F(h,"FUERTE")?(at(b,h,E,L&a.ARR?"fArr":L&a.ABA?k?"barrida":"fAba":"f"),!0):F(h,"GOLPE")?(at(b,h,E,L&a.ABA&&k?"barrida":"g1"),!0):F(h,"KI")&&h.ki>=5?(H(h,E),C(h,"tira"),!0):!1}function nt(b,h,E,L){let k=A(h),z=h.m;h.t++,h.inv>0&&h.inv--,h.comboT>0&&E.aturd<=0&&E.e!=="vuela"&&--h.comboT<=40&&(h.comboT=0,h.combo=0),h.e!=="bloquea"&&h.e!=="guardia"&&(h.guarda=Math.min(100,h.guarda+.22)),h.desp&&(h.desp++,h.ki=Math.min(n,h.ki+.11));let V=24,K=y(h),yt=(z&a.DER?1:0)-(z&a.IZQ?1:0);switch(h.e){case"libre":case"guardia":case"carga":{if(b.fase==="remate"&&L===b.ganador&&E.e==="mareado"&&(h.buf.DEFIN||h.buf.PODER)){pt(b,L);break}if(b.fase!=="pelea"&&!(b.fase==="remate"&&L===b.ganador)){h.vx=T(h.vx,0,1),h.e!=="libre"&&C(h,"libre"),H(h,E);break}if(ve(b,h,E)){V=0;break}if(H(h,E),z&a.GUARDIA){h.e!=="guardia"&&C(h,"guardia"),h.vx=T(h.vx,0,.8),K||(h.vy=T(h.vy,0,1.2),V=0);break}if(z&a.KI&&h.cargaT>15){h.e!=="carga"&&(C(h,"carga"),R(b,"carga",{q:L,x:h.x,y:h.y})),h.vx=T(h.vx,0,.8),h.vy=K?0:T(h.vy,0,1.2),V=0,h.t>6&&(h.ki=Math.min(n,h.ki+1.35));break}h.e!=="libre"&&C(h,"libre"),K?(h.vx=T(h.vx,yt*k.vel*(z&a.ABA?.35:1),1.1),h.dashes=0,z&a.ARR&&(h.vy=8.5,h.y=.01,R(b,"salto",{q:L,x:h.x,y:0}),V=0)):(h.vx=T(h.vx,yt*k.vuelo,.6),z&a.ARR?(h.vy=T(h.vy,k.vuelo*.95,.9),V=0):z&a.ABA?(h.vy=T(h.vy,-14,1.6),V=0):V=h.vy>0?20:11);break}case"tira":{if(h.vx=T(h.vx,0,.5),K||(h.vy=T(h.vy,0,1),V=0),h.t===4){h.ki-=5,h.mano^=1;let W=k.ki,Q=h.x+h.mira*.8,lt=h.y+k.alto*.68,ht=E.x-Q,Vt=E.y+1-lt,q=m(Math.atan2(Vt,Math.abs(ht)),-1,1);b.pr.push({n:b.np++,q:L,x:Q,y:lt,vx:Math.cos(q)*W.vel*h.mira,vy:Math.sin(q)*W.vel,r:W.rad,t:0,vida:W.vida,dano:W.dano,gira:W.gira,c:b.np%5}),R(b,"tiro",{q:L,x:Q,y:lt})}if(h.t>=k.ki.cada){if(h.buf.KI&&h.ki>=5&&(delete h.buf.KI,h.tira++,h.tira<7)){h.t=0,H(h,E);break}if(h.tira=0,h.t>k.ki.cada+5)C(h,"libre");else if(re(b,h,E)||h.buf.DASH&&ve(b,h,E))break}break}case"golpe":{let W=k.golpes[h.ata];if(V=K?24:0,h.t<=W.ini?(h.vx=h.impX||T(h.vx,0,.6),h.vy=h.impY?h.impY:K?0:T(h.vy,0,1.5),h.impY>0&&K&&(h.y=.01),h.impY&&(V=0)):(h.vx=T(h.vx,0,1.8),K||(h.vy=T(h.vy,0,1.6))),h.t>W.ini&&h.t<=W.ini+W.act&&!h.toco){let Q=h.x+h.mira*W.alc*.75,lt=h.y+W.alto;if(tt(E,Q,lt,W.rad)){if(E.e==="golpe"&&E.t>k.golpes[h.ata].ini-5&&!E.toco&&b.sinRafaga<=0&&h.ata!=="roce"&&E.ata!=="roce"&&b.fase==="pelea"){_t(b);break}h.toco=1;let ht=Z(b,h,E,W,(Q+E.x)/2,m(lt,E.y+.4,E.y+A(E).alto-.2));h.conecto=ht==="golpe"?2:ht?1:0}}if(h.conecto&&h.t>W.ini+1){if(re(b,h,E))break;if(h.buf.FUERTE&&!(z&(a.ARR|a.ABA))&&Ut(b,h,E,"F")){delete h.buf.FUERTE;break}if(h.buf.GOLPE&&h.ata==="f"&&h.t>W.ini+4&&Ut(b,h,E,"G")){delete h.buf.GOLPE;break}if(h.conecto===2&&W.tipo==="lanza"&&(h.buf.DASH||h.buf.GOLPE)&&h.t>W.ini+4){delete h.buf.DASH,delete h.buf.GOLPE,h.persigue=1,rt(b,h,E);break}if(W.sig&&h.buf.FUERTE){delete h.buf.FUERTE,at(b,h,E,z&a.ARR?"fArr":z&a.ABA?K?"barrida":"fAba":"f");break}if(W.sig&&h.buf.GOLPE){delete h.buf.GOLPE;let Q=W.sig;Q==="g4"&&!K&&(h.aire4?(Q="fAba",h.aire4=0):h.aire4=1),at(b,h,E,Q);break}if(h.ata==="roce"&&h.buf.GOLPE){delete h.buf.GOLPE,at(b,h,E,"g1");break}if(h.ata==="roce"&&h.buf.FUERTE){delete h.buf.FUERTE,at(b,h,E,z&a.ARR?"fArr":z&a.ABA?"fAba":"f");break}if(W.tipo==="leve"&&h.buf.DASH){delete h.buf.DASH,rt(b,h,E);break}}h.t>W.ini+W.act+W.rec?(h.aire4=0,C(h,"libre")):!h.conecto&&W.sig&&h.t>W.ini+W.act+2&&h.buf.GOLPE&&(delete h.buf.GOLPE,at(b,h,E,W.sig));break}case"embiste":{if(V=0,h.t<7){h.vx=T(h.vx,0,2),h.vy=T(h.vy,0,2);break}let W=E.x-h.mira*.75-h.x,Q=E.y+(E.e==="vuela"?.1:0)-h.y,lt=Math.hypot(W,Q)||1,ht=h.persigue?32:25;if(h.vx=W/lt*ht,h.vy=Q/lt*ht,lt<ht*o*1.3||Math.abs(E.x-h.x)<.95&&Math.abs(Q)<.8){if(h.vx*=.1,h.vy*=.1,E.e==="embiste"&&b.sinRafaga<=0){_t(b);break}h.persigue=0,at(b,h,E,"roce"),h.impX=h.impY=0;break}h.t>52&&(h.persigue=0,h.vx*=.3,h.vy*=.3,C(h,"libre"));break}case"atras":{V=0,h.vx*=.93,h.vy*=.9,h.t>17&&C(h,"libre");break}case"tele":{if(V=0,h.vx=h.vy=0,h.t===8){let W=E.x-h.x>=0?1:-1;h.x=m(E.x+W*1.15,-t,t),Math.abs(h.x-E.x)<.6&&(h.x=E.x-W*1.15),h.y=Math.max(0,E.y),H(h,E),R(b,"llega",{q:L,x:h.x,y:h.y+1})}h.t>=11&&(at(b,h,E,"f"),h.t=7,h.inv=6);break}case"dolor":case"bloquea":{if(h.vx*=.9,K||(h.vy=T(h.vy,h.e==="dolor"?-1.2:0,.5),V=0),h.buf.DASH&&h.ki>=100&&b.fase==="pelea"&&h.t>3){delete h.buf.DASH,h.ki-=100,Rt(b,h,E);break}--h.aturd<=0&&(h.aturd=0,C(h,h.e==="bloquea"&&z&a.GUARDIA?"guardia":"libre"),y(h)||(h.vy=0));break}case"roto":{h.vx*=.9,--h.aturd<=0&&(h.aturd=0,C(h,"libre"));break}case"vuela":{if(V=h.t<12?6:21,h.vx*=.985,h.buf.DASH&&h.ki>=100&&h.vida>0&&b.fase==="pelea"&&h.t>8){delete h.buf.DASH,h.ki-=100,Rt(b,h,E);break}if(Math.abs(h.x)>=t&&Math.abs(h.vx)>9&&h.rebotes<1&&(h.rebotes++,R(b,"pared",{q:L,x:h.x,y:h.y+1,fza:Math.abs(h.vx)}),h.vx*=-.35,h.vy=Math.max(h.vy,6),b.hs=Math.max(b.hs,7)),h.aturd>0&&h.aturd--,h.y<=0&&h.t>2){let W=-h.vy,Q=W>14;R(b,"suelo",{q:L,x:h.x,fza:W}),Q&&(b.hs=Math.max(b.hs,6)),W>9&&h.rebotes<2?(h.rebotes+=Q?2:1,h.y=.02,h.vy=Q?7.5:4.5,h.vx*=.55,h.t=3):h.vida<=0?(C(h,b.fase==="remate"?"caido":"ko"),h.vx*=.5):(C(h,"caido"),h.aturd=0)}else h.aturd<=0&&h.vida>0&&h.y>.4&&h.t>20&&(C(h,"libre"),h.vy=Math.max(h.vy*.2,1),h.inv=10,R(b,"recupera",{q:L,x:h.x,y:h.y+1}));break}case"caido":{h.vx*=.82,h.vida<=0&&h.t>40?(C(h,"mareado"),h.inv=0):h.vida>0&&h.t>24&&(C(h,"libre"),h.inv=16);break}case"ko":{h.vx*=.85;break}case"mareado":{if(h.vx*=.85,H(h,E),b.fase==="remate"&&--b.remate<=0){if(b.entreno){bt(b);break}C(h,"ko"),b.fase="ko",b.tf=30,b.gan[b.ganador]++,R(b,"cae",{q:L,x:h.x})}break}case"fuera":{h.vx=h.vy=0,V=0;break}case"serie":{let W=k.series[h.ata],Q=W.pasos,lt=h.paso,ht=Q[lt],Vt=Q[Q.length-1];if(V=0,h.vx=h.vy=0,h.inv=Math.max(h.inv,2),E.e==="tele"||E.e==="cine"||E.e==="desp"){C(h,"libre");break}if(ht){lt&&ht.tipo!=="lanza"&&E.y>0&&(E.vy=Math.max(E.vy,-.6));let q=m(E.x+ht.de[0]*h.lado0,-t,t),gt=Math.max(0,E.y+ht.de[1]);if(ht.tp){if(h.t<ht.t-4)break;h.t===ht.t-4&&(R(b,"salta",{q:L,x:h.x,y:h.y+1}),h.x=q,h.y=gt,H(h,E),R(b,"llega",{q:L,x:h.x,y:h.y+1}))}let j=ht.tp?1:h.t>ht.t-7?.5:.16;if(h.x=_(h.x,q,j),h.y=_(h.y,gt,j),H(h,E),h.t>=ht.t){E.e==="caido"&&C(E,"vuela"),E.inv=0;let vt=Q[lt+1],Mt=ht.tipo==="lanza";Z(b,h,E,Object.assign({tipo:"leve",fuerza:ht.remata?3:Mt?2:1,sinGuardia:1,serie:h.ata,noMata:!!vt},ht,{stun:ht.stun||(vt?vt.t-ht.t+24:54),dir:ht.kx<0?-h.mira:h.mira,kx:Math.abs(ht.kx)}),(h.x+E.x)/2,E.y+1.1),vt&&(E.aturd=vt.t-ht.t+24),h.paso++,h.conecto=2}break}if(h.t>Vt.t+8&&h.buf.DASH){delete h.buf.DASH,h.persigue=1,rt(b,h,E);break}if(h.t>Vt.t+6&&re(b,h,E))break;h.t>Vt.t+W.rec&&C(h,"libre");break}case"rayo":{let W=f.rayo;if(V=0,h.vx=T(h.vx,0,1),h.vy=K?0:T(h.vy,0,1),h.t<W.ini){H(h,E);break}let Q=k.alto*.66;if(h.t===W.ini&&(h.ang=m(Math.atan2(E.y+1-(h.y+Q),Math.abs(E.x-h.x)),-1,1),K&&(h.ang=Math.max(h.ang,-.12)),h.largo=1,R(b,"rayo",{q:L,x:h.x,y:h.y+Q})),h.t<=W.ini+W.act){if(h.largo=Math.min(34,h.largo+1.1),E.e==="rayo"&&E.t>W.ini-12&&E.mira===-h.mira&&b.fase==="pelea"){At(b);break}if((h.t-W.ini)%5===1){let lt=h.x+h.mira*.8,ht=h.y+Q,Vt=Math.cos(h.ang)*h.mira,q=Math.sin(h.ang),gt=E.x-lt,j=E.y+A(E).alto*.5-ht,vt=gt*Vt+j*q,Mt=Math.abs(gt*q-j*Vt);if(vt>-.3&&vt<h.largo&&Mt<1.15){let ut=h.t>W.ini+W.act-6;Z(b,h,E,ut?{dano:40,kx:19,ky:7,stun:46,hs:12,tipo:"lanza",poder:1,fuerza:3,nom:"rayo"}:{dano:17,kx:5,ky:1.2,stun:24,hs:2,tipo:"leve",poder:1,multi:1,nom:"rayo"},E.x,E.y+1.1)==="golpe"&&(h.pegado=1)}}}h.t===W.ini+W.act&&R(b,"finrayo",{q:L}),h.t>W.ini+W.act+W.rec&&C(h,"libre");break}case"abajo":{let W=f.abajo;if(V=0,h.vx=T(h.vx,0,1),h.vy=K?0:T(h.vy,0,1),h.id==="crupier"?(h.t===9&&(h.tx=m(E.x+E.vx*.12,-t,t),R(b,"aviso",{q:L,x:h.tx})),h.t===W.ini&&R(b,"castillo",{q:L,x:h.tx}),h.t>=W.ini&&h.t<W.ini+W.act&&!h.toco&&Math.abs(E.x-h.tx)<1.35&&E.y<(h.t-W.ini+2)*.75&&Z(b,h,E,{dano:128,kx:1.5,ky:17,stun:58,hs:14,tipo:"lanza",poder:1,fuerza:3,nom:"castillo"},E.x,E.y+1)&&(h.toco=1,h.conecto=2)):(h.t<W.ini&&(h.inv=Math.max(h.inv,1)),h.t===W.ini&&R(b,"globo",{q:L,x:h.x,y:h.y+1.1}),h.t>=W.ini&&h.t<W.ini+7&&!h.toco&&Math.hypot(E.x-h.x,E.y+1-h.y-1.1)<3.1&&Z(b,h,E,{dano:122,kx:17,ky:10,stun:52,hs:14,tipo:"lanza",dir:E.x>=h.x?1:-1,poder:1,fuerza:3,nom:"globo"},(E.x+h.x)/2,E.y+1)&&(h.toco=1,h.conecto=2)),h.toco&&h.conecto===2&&h.t>W.ini+8&&h.buf.DASH){delete h.buf.DASH,h.persigue=1,rt(b,h,E);break}h.t>W.ini+W.act+W.rec&&C(h,"libre");break}case"arriba":{let W=f.arriba;if(V=0,h.t===W.ini&&R(b,"giro",{q:L}),h.t>=W.ini&&h.t<=W.ini+W.act){let Q=(E.x-h.x)*h.mira,lt=h.id==="crupier"?.9:1.7;if(h.vx=h.mira*(Q>lt?11:Q<lt-.5?-2:1.5),h.vy=m((E.y-h.y)*7,-7,7),(h.t-W.ini)%5===3&&tt(E,h.x+h.mira*lt*.8,h.y+1.2,.95)){let ht=h.t>W.ini+W.act-5;Z(b,h,E,ht?{dano:46,kx:17,ky:8,stun:50,hs:14,tipo:"lanza",poder:1,fuerza:3,nom:"giro"}:{dano:15,kx:3,ky:.6,stun:20,hs:3,tipo:"leve",poder:1,multi:1,nom:"giro"},E.x-h.mira*.3,E.y+.7+h.t*7%9*.1)}}else h.vx*=.85,h.vy=K?0:h.vy*.85;h.t>W.ini+W.act+W.rec&&C(h,"libre");break}case"adel":{let W=f.adel;if(V=0,h.vy=K?0:T(h.vy,0,1),h.id==="crupier"){h.vx=T(h.vx,0,1),h.t===W.ini&&(b.cosas.push({k:"ficha",n:b.np++,q:L,x:h.x+h.mira*.9,y:h.y+1.05,vx:h.mira*13,t:0,vida:130,golpes:6,prox:0,dir:h.mira}),R(b,"ficha",{q:L,x:h.x+h.mira,y:h.y+1.1})),h.t>W.ini+24&&C(h,"libre");break}if(h.t<W.ini){h.vx=T(h.vx,0,1);break}if(h.t===W.ini&&(h.viaja=1,R(b,"auto",{q:L,x:h.x,y:h.y})),h.viaja){h.vx=h.mira*17,K||(h.vy=-7);let Q=h.t-W.ini;if(!h.toco&&tt(E,h.x+h.mira*.9,h.y+.9,.85)){let lt=Z(b,h,E,{dano:24,kx:15,ky:1,stun:30,hs:8,tipo:"leve",poder:1,fuerza:2,nom:"auto"},E.x,E.y+.9);lt==="golpe"?h.toco=1:lt&&(h.t=W.ini+W.act)}else h.toco&&(E.x=m(h.x+h.mira*1.35,-t,t),E.y=_(E.y,h.y+.35,.4),E.vx=h.vx,E.e==="dolor"&&(E.aturd=Math.max(E.aturd,12)),Q%7===0&&Z(b,h,E,{dano:11,kx:15,ky:.5,stun:30,hs:1,tipo:"leve",poder:1,multi:1,nom:"auto"},E.x,E.y+1));(h.t>=W.ini+W.act||Math.abs(h.x+h.mira*(h.toco?1.4:.6))>=t)&&(h.viaja=0,h.t=W.ini+W.act,h.vx*=.2,R(b,"choca",{q:L,x:h.x+h.mira*1.2,y:h.y+.8}),h.toco&&E.e!=="tele"&&Z(b,h,E,{dano:72,kx:15,ky:12,stun:54,hs:16,tipo:"lanza",poder:1,fuerza:3,nom:"auto"},E.x,E.y+1))}else h.vx*=.85,h.t>W.ini+W.act+W.rec&&C(h,"libre");break}case"retr":{let W=f.retr;if(V=0,h.vx=T(h.vx,0,1),h.vy=K?0:T(h.vy,0,1),h.t===W.ini)if(h.id==="crupier"){for(let Q=0;Q<2;Q++){let lt=m(E.x+E.vx*.2+(Q?h.mira*1.5:0),-t,t);b.cosas.push({k:"dado",n:b.np++,q:L,x:lt,y:11+Q*4.5,t:0,num:1+Math.floor(M(b)*6)})}R(b,"dados",{q:L,x:E.x})}else b.cosas=b.cosas.filter(Q=>!(Q.k==="caja"&&Q.q===L)),b.cosas.push({k:"caja",n:b.np++,q:L,x:m(h.x+h.mira*1.3,-t,t),y:h.y+.8,t:0,abre:0}),R(b,"caja",{q:L,x:h.x+h.mira*1.3,y:h.y+.5});h.t>W.ini+W.act+W.rec&&C(h,"libre");break}case"desp":{let W=f.desp;V=0,h.vx=0,h.vy=K&&h.t<30?1.6:0,h.inv=4,h.t===W.ini&&(h.desp=1,h.ki=Math.min(n,h.ki+120),h.vida=Math.min(i,h.vida+60),R(b,"despierta",{q:L,x:h.x,y:h.y+1}),Math.hypot(E.x-h.x,E.y-h.y)<5.5&&N(E)&&Z(b,h,E,{dano:20,kx:18,ky:8,stun:44,hs:8,tipo:"lanza",dir:E.x>=h.x?1:-1,sinGuardia:1,fuerza:3},E.x,E.y+1)),h.t>W.ini+W.rec&&C(h,"libre");break}case"defin":{let W=f.defin;if(V=0,h.t<W.ini){h.vx=h.vy=0,h.inv=3;break}if(h.t===W.ini&&(H(h,E),R(b,"embiste",{q:L,x:h.x,y:h.y+1,def:1})),h.t<W.ini+W.act&&!h.toco){let Q=E.x-h.mira*.9-h.x,lt=E.y-h.y,ht=Math.hypot(Q,lt)||1;if(h.vx=Q/ht*30,h.vy=lt/ht*30,ht<.7||Math.abs(E.x-h.x)<1.1&&Math.abs(lt)<1){if(h.toco=1,h.vx=h.vy=0,E.e==="guardia"||E.e==="bloquea")Z(b,h,E,{dano:220,kx:12,ky:0,stun:30,hs:14,tipo:"lanza",poder:1,romp:70,fuerza:3},(E.x+h.x)/2,E.y+1.2);else if(N(E)){Se(b,L);break}}}else h.vx*=.8,h.vy*=.8;h.t>W.ini+W.act+W.rec&&C(h,"libre");break}}h.y>0&&(h.vy-=V*o)}function ot(b,h){b.x+=b.vx*o,b.y+=b.vy*o,b.y<=0&&(b.y=0,b.vy<0&&b.e!=="vuela"&&(b.vy=0)),b.y>e&&(b.y=e,b.vy>0&&(b.vy*=.5)),b.x=m(b.x,-t,t)}function _t(b){let[h,E]=b.f,L=m((h.x+E.x)/2,-t+2,t-2),k=Math.max(1.2,(h.y+E.y)/2);b.rafaga={t:0,x:L,y:k,p:[0,0]};for(let z of b.f)C(z,"rafaga"),z.vx=z.vy=0,z.aturd=0,z.buf={};R(b,"rafaga",{x:L,y:k+1})}function Yt(b,h){let E=b.rafaga,[L,k]=b.f,z=L.x<=k.x?L:k,V=z===L?k:L;E.t++;let K=Math.sin(E.t*.11)*.5+E.t*.012;z.x=_(z.x,E.x-.78,.3),V.x=_(V.x,E.x+.78,.3),z.y=V.y=_(z.y,E.y+K,.2),z.mira=1,V.mira=-1;for(let yt=0;yt<2;yt++)h[yt]&(a.GOLPE|a.FUERTE|a.KI|a.PODER)&&E.p[yt]++;if(E.t%6===0&&R(b,"cruce",{x:E.x+(M(b)-.5)*.7,y:z.y+.8+M(b)*.9,n:E.t/6}),E.t>=v){let yt=E.p[0]-E.p[1],W=yt?yt>0?0:1:M(b)<.5?0:1,Q=b.f[W],lt=b.f[1-W];b.rafaga=null,b.sinRafaga=1080,L.t=k.t=0,C(Q,"golpe"),Q.ata="f",Q.toco=1,Q.conecto=2,Q.t=A(Q).golpes.f.ini,C(lt,"libre"),Q.combo=0,Z(b,Q,lt,{dano:90,kx:23,ky:6,stun:50,hs:20,tipo:"lanza",fuerza:3,sinGuardia:1},E.x,Q.y+1.2)}}function At(b){let[h,E]=b.f;b.duelo={t:0,p:.5,v:0,n:[0,0]};for(let L of b.f)L.e="duelo",L.t=0,L.vx=L.vy=0,L.buf={};if(Math.abs(h.x-E.x)<7){let L=m((h.x+E.x)/2,-t+4,t-4),k=h.x<=E.x?1:-1;h.tx=L-k*4,E.tx=L+k*4}else h.tx=h.x,E.tx=E.x;h.ty=E.ty=(h.y+E.y)/2,R(b,"duelo",{x:(h.x+E.x)/2,y:(h.y+E.y)/2+1.3})}function $t(b,h){let E=b.duelo;E.t++,b.f.forEach((k,z)=>{k.t++,k.x=_(k.x,k.tx,.12),k.y=_(k.y,k.ty,.12),h[z]&(a.GOLPE|a.FUERTE|a.KI|a.PODER)&&(E.n[z]++,E.v+=(z?-1:1)*(.0042+(k.desp?9e-4:0)))}),E.v=E.v*.955+(M(b)-.5)*.0011,E.p=m(E.p+E.v,0,1);let L=E.t>p?.02*(E.p>=.5?1:-1):0;if(E.p=m(E.p+L,0,1),E.p<=.04||E.p>=.96){let k=E.p>.5?0:1,z=b.f[k],V=b.f[1-k];b.duelo=null,C(z,"libre"),C(V,"libre"),H(z,V),z.combo=0,R(b,"finduelo",{q:k,x:V.x,y:V.y+1}),Z(b,z,V,{dano:250,kx:22,ky:10,stun:60,hs:22,tipo:"lanza",fuerza:4,sinGuardia:1,poder:1,nom:"duelo"},V.x,V.y+1)}}function Se(b,h){let E=b.f[h],L=b.f[1-h],k=m(E.x,-t+5,t-5);b.cine={q:h,t:0,id:E.id,x:k,mira:E.mira,fx:E.x,fy:E.y,ox:L.x,oy:L.y,hecho:0},C(E,"cine"),C(L,"cine"),E.combo=0,E.dano=0,b.pr=[],b.cosas=[],R(b,"cine",{q:h,id:E.id,x:E.x,y:E.y+1})}let it=b=>b<=0?0:b>=1?1:b*b*(3-2*b);function ft(b){let h=b.cine,E=b.f[h.q],L=b.f[1-h.q],k=++h.t,z=h.mira;E.t++,L.t++,E.vx=E.vy=L.vx=L.vy=0;let V=(K,yt,W,Q,lt)=>{E.combo++;let ht=K*(E.desp?1.12:1);L.vida=Math.max(0,L.vida-ht),E.dano+=ht,E.comboT=70,R(b,"cinegolpe",{q:h.q,x:yt,y:W,fza:Q,dano:ht,n:lt})};h.id==="crupier"?(E.x=_(h.fx,h.x-z*1,it(k/14)),E.y=_(h.fy,0,it(k/14)),L.x=_(h.ox,h.x+z*2.4,it((k-20)/30)),L.y=k<20?_(h.oy,.1,it(k/14)):_(.1,5,it((k-20)/26)),k===20&&V(40,L.x,L.y+1,2,0),k>=150&&k<192&&(k-150)%7===0&&V(12,L.x,L.y+1,1,1+(k-150)/7),k===212&&V(215,L.x,L.y+1,4,9)):(E.x=_(h.fx,h.x-z*2,it(k/26)),E.y=_(h.fy,0,it(k/20)),L.x=k<40?_(h.ox,h.x+z*1.1,it(k/20)):_(h.x+z*1.1,h.x+z*5,it((k-40)/30)),L.y=k<40?_(h.oy,.3,it(k/20)):k<176?_(.3,3.2,it((k-40)/30)):_(3.2,.3,it((k-176)/30)),k===40&&V(50,L.x,L.y+1,2,0),k>=176&&k<206&&(k-176)%7===0&&V(12,L.x,L.y+1,1,1+(k-176)/7),k===212&&V(212,L.x,L.y+1,4,9)),L.mira=-z,E.mira=z,(k>=d-40&&h.id==="crupier"&&!h.hecho||k>=d-52&&h.id==="payaso"&&!h.hecho)&&(h.hecho=1,b.cine=null,C(E,"libre"),C(L,"vuela"),L.aturd=40,L.vx=z*12,L.vy=h.id==="crupier"?-6:9,L.y=Math.max(.05,L.y),L.rebotes=0,L.vida<=0&&(b.entreno?L.vida=i:ct(b,h.q,L,{dir:z})))}function pt(b,h){let E=b.f[h],L=b.f[1-h],k=E.x<=L.x?1:-1,z=m(L.x,-t+5,t-5);b.fatal={q:h,t:0,id:E.id,mira:k,x:z,fx:E.x,fy:E.y,ox:L.x,oy:L.y},b.pr=[],b.cosas=[],C(E,"fatal"),C(L,"fatal"),E.buf={},E.inv=L.inv=0,E.mira=k,L.mira=-k,R(b,"fatal",{q:h,id:E.id,x:E.x,y:E.y+1})}function mt(b,h){let E=b.f[h],L=b.f[1-h];b.pr=[],b.cosas=[],b.cine=b.duelo=b.rafaga=b.pausa=null,b.hs=b.lento=0,E.x=m(E.x,-t+4,t-7),L.x=E.x+2.6,E.y=L.y=E.vx=E.vy=L.vx=L.vy=0,E.mira=1,L.mira=-1,E.buf={},C(E,"libre"),C(L,"mareado"),L.vida=0,b.fase="remate",b.tf=0,b.ganador=h,b.remate=x,R(b,"remata",{q:h,x:L.x,y:1})}function bt(b){b.fatal=null,b.fase="pelea",b.tf=0,b.f.forEach(h=>{h.vida=h.roja=i,h.y=h.vx=h.vy=0,C(h,"libre")}),b.ganador=-1}let kt={crupier:{naipe1:40,naipe2:52,naipe3:64,naipe4:76,techo:96,chasquido:138,encierra:146,muestra:196,lanza:262,corta:300,estalla:330},payaso:{agarra:30,sopla1:66,sopla2:94,sopla3:122,sopla4:150,nudo:176,suelta:196,pincha:292,revienta:304,cae:380}};function zt(b){let h=b.fatal,E=b.f[h.q],L=b.f[1-h.q],k=++h.t,z=h.mira;E.t++,L.t++,E.vx=E.vy=L.vx=L.vy=0;for(let V in kt[h.id])kt[h.id][V]===k&&R(b,"hito",{q:h.q,n:V,x:L.x,y:L.y+1,id:h.id});h.id==="crupier"?(E.x=_(h.fx,h.x-z*2.9,it(k/30)),E.y=_(h.fy,0,it(k/24)),L.x=_(h.ox,h.x,it(k/30)),L.y=k<100?0:k<146?it((k-100)/40)*.5:0,k===146&&(L.e="fuera")):(E.x=_(h.fx,h.x-z*1.25,it(k/30)),E.y=_(h.fy,0,it(k/24)),L.x=_(h.ox,h.x+z*.15,it(k/30))+(k>196?Math.sin((k-196)*.05)*.5*it((k-196)/60):0),L.y=k<60?0:k<196?it((k-60)/130)*.55:_(.55,5.4,it((k-196)/110)),k===304&&(L.e="fuera")),k>=g[h.id]&&b.entreno?(R(b,"finfatal",{q:h.q}),bt(b)):k>=g[h.id]&&(b.fatal=null,b.fase="ko",b.tf=76,b.gan[h.q]++,b.hizoFatal=h.id,C(E,"libre"),L.e="fuera",L.y=0,R(b,"finfatal",{q:h.q}))}function Jt(b){for(let h of b.cosas){let E=b.f[h.q],L=b.f[1-h.q];if(h.t++,h.k==="ficha"){let k=N(L)&&tt(L,h.x,h.y,.72);if(h.x+=h.vx*(k?.22:1)*o,h.y=T(h.y,Math.max(.75,L.y+.95),.035),k&&h.t>=h.prox){h.prox=h.t+5,h.golpes--;let z=h.golpes<=0;Z(b,E,L,z?{dano:46,kx:17,ky:8,stun:48,hs:13,tipo:"lanza",dir:h.dir,poder:1,fuerza:3,nom:"ficha"}:{dano:15,kx:3.2,ky:.6,stun:22,hs:2,tipo:"leve",dir:h.dir,poder:1,multi:1,nom:"ficha"},h.x+h.dir*.4,h.y),z&&(h.fin=1)}for(let z of b.pr)z.q!==h.q&&Math.hypot(z.x-h.x,z.y-h.y)<1&&(z.fin=1,R(b,"finki",{q:z.q,x:z.x,y:z.y}));b.pr=b.pr.filter(z=>!z.fin),(h.t>h.vida||Math.abs(h.x)>t+3)&&(h.fin=1),h.fin&&R(b,"finficha",{q:h.q,x:h.x,y:h.y})}else if(h.k==="dado")if(h.toco)h.t-h.toco>46&&(h.fin=1);else{h.y-=19*o;let k=1.05+h.num*.09;h.y<=.55&&(h.y=.55,h.toco=h.t,R(b,"dadocae",{q:h.q,x:h.x,y:.55,num:h.num}),N(L)&&Math.abs(L.x-h.x)<k&&L.y<1.9&&Z(b,E,L,{dano:40+h.num*9,kx:4,ky:12+h.num*.7,stun:50,hs:8+h.num,tipo:"lanza",dir:L.x>=h.x?1:-1,poder:1,fuerza:h.num>4?3:2,nom:"dado"},L.x,L.y+.8))}else h.y>0&&(h.y=Math.max(0,h.y-5*o)),!h.abre&&h.t>34&&N(L)&&Math.abs(L.x-h.x)<1.45&&L.y<2.1&&(h.abre=h.t,R(b,"resorte",{q:h.q,x:h.x,y:.8})),h.abre&&h.t===h.abre+3&&N(L)&&Math.abs(L.x-h.x)<1.9&&L.y<2.6&&Z(b,E,L,{dano:112,kx:13,ky:13,stun:54,hs:15,tipo:"lanza",dir:L.x>=h.x?1:-1,poder:1,fuerza:3,nom:"caja"},L.x,L.y+1.1),(h.abre?h.t>h.abre+50:h.t>720)&&(h.fin=1,R(b,"fincaja",{x:h.x,y:.4}))}b.cosas=b.cosas.filter(h=>!h.fin)}function ie(b){for(let h of b.pr){h.t++;let E=b.f[1-h.q];if(h.gira){let L=Math.atan2(E.y+1-h.y,E.x-h.x),k=Math.hypot(h.vx,h.vy),z=Math.atan2(h.vy,h.vx),V=L-z;V=Math.atan2(Math.sin(V),Math.cos(V));let K=z+m(V,-h.gira*o,h.gira*o);h.vx=Math.cos(K)*k,h.vy=Math.sin(K)*k}if(h.x+=h.vx*o,h.y+=h.vy*o,h.y<.15&&(h.y=.15,h.gira?h.vy=Math.abs(h.vy)*.8:h.fin=1),(h.t>h.vida||Math.abs(h.x)>t+4)&&(h.fin=1),!h.fin&&E.e==="embiste"&&tt(E,h.x,h.y,h.r))h.fin=1,R(b,"desvia",{q:1-h.q,x:h.x,y:h.y});else if(!h.fin&&N(E)&&tt(E,h.x,h.y,h.r)){let L=b.f[h.q];Z(b,L,E,{dano:h.dano,kx:3,ky:.5,stun:17,hs:2,tipo:"leve",dir:h.vx>0?1:-1,multi:1,nom:"ki"},h.x,h.y)&&(h.fin=1)}for(let L of b.pr)!h.fin&&!L.fin&&L.q!==h.q&&Math.hypot(L.x-h.x,L.y-h.y)<L.r+h.r&&(h.fin=L.fin=1,R(b,"desvia",{q:h.q,x:(h.x+L.x)/2,y:(h.y+L.y)/2}));h.fin&&R(b,"finki",{q:h.q,x:h.x,y:h.y})}b.pr=b.pr.filter(h=>!h.fin)}function G(b){let h=b.f.map(E=>Math.max(100,Math.min(200,E.ki)));b.ronda++,b.f=b.f.map((E,L)=>w(E.id,L,h[L])),b.pr=[],b.cosas=[],b.reloj=r,b.fase="entrada",b.entrada=130,b.tf=0,b.ganador=-1,b.lento=0,b.sinRafaga=0,b.pausa=null,b.cine=b.duelo=b.rafaga=null,R(b,"ronda",{n:b.ronda})}function Me(b,h,E){b.ev.length=0,b.t++;let L=[h|0,E|0],k=[O(b.f[0],L[0]),O(b.f[1],L[1])];if(b.hs>0)return b.hs--,b;if(b.lento>0&&(b.lento--,b.lento%3))return b;if(b.tf++,b.fase==="entrada")b.tf>=b.entrada&&(b.fase="pelea",b.tf=0,R(b,"pelea",{}));else if(b.fase==="pelea"){if(!b.entreno&&!b.cine&&!b.duelo&&!b.rafaga&&!b.pausa&&--b.reloj<=0){let[K,yt]=b.f,W=K.vida===yt.vida?M(b)<.5?0:1:K.vida>yt.vida?0:1;b.fase="ko",b.tf=0,b.ganador=W,b.gan[W]++,b.f[1-W].e="ko",b.f[1-W].t=0,R(b,"tiempo",{q:W})}}else b.fase==="ko"&&b.tf>210&&(b.gan[b.ganador]>=s?(b.fase="fin",b.tf=0,R(b,"fin",{q:b.ganador})):G(b));b.sinRafaga>0&&b.sinRafaga--;for(let K of b.f)K.cargaT=L[b.f.indexOf(K)]&a.KI?K.cargaT+1:0;if(b.fatal)return zt(b),b;if(b.cine)return ft(b),b;if(b.duelo)return $t(b,k),b;if(b.rafaga)return Yt(b,k),b;if(b.pausa){let K=b.pausa,yt=b.f[K.q];return nt(b,yt,b.f[1-K.q],K.q),ot(yt),--K.t<=0&&(b.pausa=null),b}for(let K=0;K<2&&(nt(b,b.f[K],b.f[1-K],K),!(b.cine||b.duelo||b.rafaga||b.pausa||b.fatal));K++);!b.cine&&!b.duelo&&!b.rafaga&&!b.fatal&&(ot(b.f[0]),ot(b.f[1]));let[z,V]=b.f;if(!b.cine&&!b.fatal&&z.e!=="tele"&&V.e!=="tele"&&z.e!=="serie"&&V.e!=="serie"&&z.e!=="adel"&&V.e!=="adel"&&z.e!=="vuela"&&V.e!=="vuela"&&Math.abs(z.y-V.y)<1.5){let K=V.x-z.x,yt=K>=0?1:-1,W=.8-Math.abs(K);W>0&&(z.x=m(z.x-yt*W*.25,-t,t),V.x=m(V.x+yt*W*.25,-t,t))}for(let K of b.f)K.roja>K.vida&&K.aturd<=0&&K.e!=="vuela"&&K.e!=="cine"&&(K.roja=Math.max(K.vida,K.roja-6));return ie(b),b.cosas.length&&Jt(b),b}let le=[{nombre:"Amistoso",piensa:24,cubre:.22,sigue:.45,agresion:.4,mash:9,escapa:.05,especial:.25},{nombre:"Serio",piensa:13,cubre:.5,sigue:.8,agresion:.62,mash:6,escapa:.14,especial:.55},{nombre:"Despiadado",piensa:7,cubre:.78,sigue:.97,agresion:.8,mash:4,escapa:.16,especial:.9}];function U(b,h){return{n:m(b|0,0,2),sem:(h||7)|0,espera:0,plan:"nada",hasta:0,mant:0,pulsa:0,vio:""}}function P(b,h,E){let L=le[E.n],k=b.f[h],z=b.f[1-h],V=Math.abs(z.x-k.x),K=z.y-k.y,yt=z.x>k.x?a.DER:a.IZQ,W=yt===a.DER?a.IZQ:a.DER,Q=M(E),lt=0,ht=j=>{lt|=b.t%2?j:0};if(b.duelo||b.rafaga)return b.t%L.mash===0||Q<.05?a.GOLPE:0;if(b.fase==="remate")return h===b.ganador&&z.e==="mareado"&&z.t>46&&b.t%20===0?a.DEFIN:0;if(b.fase!=="pelea"||b.cine)return 0;if(k.e==="serie")return k.conecto===2&&Q<L.sigue*.3&&ht(a.DASH),lt;if(k.vida<=i*.5&&!k.usoDesp&&(k.e==="libre"||k.e==="carga")&&(V>2||z.e==="vuela"||z.e==="caido")&&Q<.03+.06*E.n)return a.DESP;if(k.e==="dolor"||k.e==="vuela")return k.ki>=100&&k.ki<290&&z.combo>4&&Q<L.escapa*.05?a.DASH:0;if(k.e==="golpe"&&k.conecto===2){if(E.comboT!==b.t&&Q>L.sigue&&(E.corta=b.t+20),E.corta>b.t)return 0;let j=l[k.id].golpes[k.ata];return(k.combo<2||!E.meta)&&(E.meta=M(E)<L.especial*.95?["GGF","GGGF","GGF","GGGF","GFG"][Math.floor(M(E)*5)]:"GGGG"),k.ata==="f"&&!k.usadas.c3&&E.meta==="GFG"?(ht(a.GOLPE),lt):j.tipo==="lanza"?k.ki>=300&&Q<L.especial*.12?a.DEFIN:k.ki>=200&&Q<L.especial*.06?a.PODER:(k.combo<13&&ht(Q<.5?a.DASH:a.GOLPE),lt):k.combo>9||Q<.04&&E.meta==="GGGG"?(ht(a.FUERTE),lt|(k.y>1.5?a.ABA:Q<.5?a.ARR:0)):(ht(E.meta[k.sec.length]==="F"?a.FUERTE:a.GOLPE),lt)}if(k.e!=="libre"&&k.e!=="guardia"&&k.e!=="carga"&&k.e!=="tira")return 0;let Vt=b.pr.some(j=>j.q!==h&&Math.abs(j.x-k.x)<3.5&&(k.x-j.x)*j.vx>0);if(z.e==="golpe"&&V<3&&!z.toco||z.e==="embiste"&&V<6||z.e==="rayo"&&z.t>20||z.e==="adel"&&z.t>14&&V<7||b.cosas.some(j=>j.q!==h&&Math.abs(j.x-k.x)<(j.k==="ficha"?3.4:1.8)&&j.t>(j.k==="dado"?24:0)&&j.k!=="caja")||z.e==="arriba"||z.e==="defin"&&z.t>36||Vt){let j=z.e+(z.ata||"")+(Vt?"v":"");if(E.vio!==j&&(E.vio=j,E.cubre=Q<L.cubre,E.desde=b.t+Math.round(L.piensa*.35)),E.cubre&&b.t>=E.desde)return a.GUARDIA}else E.vio="";if(E.hasta<=b.t){let j=M(E),vt=z.e==="caido"||z.e==="roto"||z.aturd>0;E.hasta=b.t+L.piensa+Math.floor(M(E)*26),z.e==="roto"?E.plan="embiste":V>5?E.plan=j<L.agresion*.62?"embiste":j<.52?"tira":j<.74&&k.ki>=100?M(E)<.5?"rayo":M(E)<.5?"adel":"retr":k.ki<260?"carga":"acerca":V>2.4?E.plan=j<L.agresion*.5?"embiste":j<.55?"acerca":j<.55+L.especial*.26&&k.ki>=100?["arriba","rayo","adel","retr"][Math.floor(M(E)*4)]:j<.8?"tira":j<.9?"vuela":"atras":E.plan=j<L.agresion?"pega":j<L.agresion+.1?"fuerte":j<L.agresion+.16&&k.ki>=100&&M(E)<L.especial?"abajo":j<.93?"guardia":"atras",vt&&V>4&&k.ki<200&&M(E)<.5&&(E.plan="carga"),k.ki>=300&&M(E)<L.especial*.35&&V<7&&(E.plan="defin"),E.plan==="carga"&&(E.hasta=b.t+40+Math.floor(M(E)*50)),E.nuevo=1}let gt=j=>E.nuevo?(E.nuevo=0,j):0;switch(E.plan){case"embiste":return gt(a.DASH);case"tira":return ht(a.KI),lt;case"carga":return V<3.2?(E.hasta=0,0):a.KI;case"rayo":return gt(a.PODER);case"adel":return gt(a.PODER|yt);case"retr":return gt(a.PODER|W);case"arriba":return gt(a.PODER|a.ARR);case"abajo":return gt(a.PODER|a.ABA);case"defin":return gt(a.DEFIN);case"acerca":return yt|(K>.8?a.ARR:K<-.8?a.ABA:0);case"vuela":return a.ARR|(Q<.5?yt:0);case"atras":return E.nuevo?(E.nuevo=0,W|a.DASH):W;case"guardia":return a.GUARDIA;case"fuerte":return gt(a.FUERTE|(K>1?a.ARR:0))||(V>1.6?yt:0);case"pega":return ht(a.GOLPE),lt|(V>1.4?yt:0)|(K>1?a.ARR:K<-1?a.ABA:0)}return 0}return{empiezaFatal:pt,ensayaFatal:mt,B:a,ANCHO:t,TECHO:e,VIDA:i,KI:n,GANA:s,TIEMPO:r,LUCHADORES:l,ORDEN:u,PODERES:f,CINE:d,RAFAGA:v,REMATE:x,FATAL:g,HITOS:kt,NIVELES:le,nueva:S,paso:Me,robot:U,piensa:P}})});function h0(a){for(let t=a.length-1;t>=0;--t)if(a[t]>=65535)return!0;return!1}function d0(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}function Xs(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}function hf(){let a=Xs("canvas");return a.style.display="block",a}function Hu(...a){let t="THREE."+a.shift();cs?cs("log",t,...a):console.log(t,...a)}function df(a){let t=a[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=a[1];e&&e.isStackTrace?a[0]+=" "+e.getLocation():a[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return a}function Ht(...a){a=df(a);let t="THREE."+a.shift();if(cs)cs("warn",t,...a);else{let e=a[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...a)}}function Kt(...a){a=df(a);let t="THREE."+a.shift();if(cs)cs("error",t,...a);else{let e=a[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...a)}}function xa(...a){let t=a.join(" ");t in jh||(jh[t]=!0,Ht(...a))}function ff(a,t,e){return new Promise(function(i,n){function s(){switch(a.clientWaitSync(t,a.SYNC_FLUSH_COMMANDS_BIT,0)){case a.WAIT_FAILED:n();break;case a.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function Pa(){let a=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(fi[a&255]+fi[a>>8&255]+fi[a>>16&255]+fi[a>>24&255]+"-"+fi[t&255]+fi[t>>8&255]+"-"+fi[t>>16&15|64]+fi[t>>24&255]+"-"+fi[e&63|128]+fi[e>>8&255]+"-"+fi[e>>16&255]+fi[e>>24&255]+fi[i&255]+fi[i>>8&255]+fi[i>>16&255]+fi[i>>24&255]).toLowerCase()}function fe(a,t,e){return Math.max(t,Math.min(e,a))}function f0(a,t){return(a%t+t)%t}function Ul(a,t,e){return(1-e)*a+e*t}function Ls(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:case Uint8ClampedArray:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Ti(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function p0(){let a={enabled:!0,workingColorSpace:Gs,spaces:{},convert:function(n,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===Ae&&(n.r=An(n.r),n.g=An(n.g),n.b=An(n.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Ae&&(n.r=ss(n.r),n.g=ss(n.g),n.b=ss(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===In?Ws:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,r){return n.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(n,s){return xa("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),a.workingToColorSpace(n,s)},toWorkingColorSpace:function(n,s){return xa("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),a.colorSpaceToWorking(n,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return a.define({[Gs]:{primaries:t,whitePoint:i,transfer:Ws,toXYZ:Jh,fromXYZ:Kh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Be},outputColorSpaceConfig:{drawingBufferColorSpace:Be}},[Be]:{primaries:t,whitePoint:i,transfer:Ae,toXYZ:Jh,fromXYZ:Kh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Be}}}),a}function An(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function ss(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}function Bl(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?Co.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(Ht("Texture: Unable to serialize Texture."),{})}function Hl(a,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?a+(t-a)*6*e:e<1/2?t:e<2/3?a+(t-a)*6*(2/3-e):a}function jl(a,t,e,i,n){for(let s=0,r=a.length-3;s<=r;s+=3){pa.fromArray(a,s);let o=n.x*Math.abs(pa.x)+n.y*Math.abs(pa.y)+n.z*Math.abs(pa.z),c=t.dot(pa),l=e.dot(pa),u=i.dot(pa);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}function P0(a,t,e,i,n,s,r,o){let c;if(t.side===ei?c=i.intersectTriangle(r,s,n,!0,o):c=i.intersectTriangle(n,s,r,t.side===Hi,o),c===null)return null;ao.copy(o),ao.applyMatrix4(a.matrixWorld);let l=e.ray.origin.distanceTo(ao);return l<e.near||l>e.far?null:{distance:l,point:ao.clone(),object:a}}function so(a,t,e,i,n,s,r,o,c,l){a.getVertexPosition(o,to),a.getVertexPosition(c,eo),a.getVertexPosition(l,io);let u=P0(a,t,e,i,to,eo,io,ld);if(u){let f=new B;Gn.getBarycoord(ld,to,eo,io,f),n&&(u.uv=Gn.getInterpolatedAttribute(n,o,c,l,f,new dt)),s&&(u.uv1=Gn.getInterpolatedAttribute(s,o,c,l,f,new dt)),r&&(u.normal=Gn.getInterpolatedAttribute(r,o,c,l,f,new B),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new B,materialIndex:0};Gn.getNormal(to,eo,io,d.normal),u.face=d,u.barycoord=f}return u}function lo(a,t,e,i,n,s,r){let o=a.geometry.attributes.position;if(Lo.fromBufferAttribute(o,n),Do.fromBufferAttribute(o,s),e.distanceSqToSegment(Lo,Do,nu,gd)>i)return;nu.applyMatrix4(a.matrixWorld);let l=t.ray.origin.distanceTo(nu);if(!(l<t.near||l>t.far))return{distance:l,point:gd.clone().applyMatrix4(a.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:a}}function bd(a,t,e,i,n,s,r){let o=fu.distanceSqToPoint(a);if(o<e){let c=new B;fu.closestPointToPoint(a,c),c.applyMatrix4(i);let l=n.ray.origin.distanceTo(c);if(l<n.near||l>n.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}function Vu(){let a=0,t=0,e=0,i=0;function n(s,r,o,c){a=s,t=o,e=-3*s+3*r-2*o-c,i=2*s-2*r+o+c}return{initCatmullRom:function(s,r,o,c,l){n(r,o,l*(o-s),l*(c-r))},initNonuniformCatmullRom:function(s,r,o,c,l,u,f){let d=(r-s)/l-(o-s)/(l+u)+(o-r)/u,p=(o-r)/u-(c-r)/(u+f)+(c-o)/f;d*=u,p*=u,n(r,o,d,p)},calc:function(s){let r=s*s,o=r*s;return a+t*s+e*r+i*o}}}function Sd(a,t,e,i,n){let s=(i-t)*.5,r=(n-e)*.5,o=a*a,c=a*o;return(2*e-2*i+s+r)*c+(-3*e+3*i-2*s-r)*o+s*a+e}function N0(a,t){let e=1-a;return e*e*t}function U0(a,t){return 2*(1-a)*a*t}function F0(a,t){return a*a*t}function ks(a,t,e,i){return N0(a,t)+U0(a,e)+F0(a,i)}function O0(a,t){let e=1-a;return e*e*e*t}function B0(a,t){let e=1-a;return 3*e*e*a*t}function z0(a,t){return 3*(1-a)*a*a*t}function k0(a,t){return a*a*a*t}function Hs(a,t,e,i,n){return O0(a,t)+B0(a,e)+z0(a,i)+k0(a,n)}function H0(a,t,e=2){let i=t&&t.length,n=i?t[0]*e:a.length,s=gf(a,0,n,e,!0),r=[];if(!s||s.next===s.prev)return r;let o,c,l;if(i&&(s=X0(a,t,s,e)),a.length>80*e){o=a[0],c=a[1];let u=o,f=c;for(let d=e;d<n;d+=e){let p=a[d],v=a[d+1];p<o&&(o=p),v<c&&(c=v),p>u&&(u=p),v>f&&(f=v)}l=Math.max(u-o,f-c),l=l!==0?32767/l:0}return cr(s,r,e,o,c,l,0),r}function gf(a,t,e,i,n){let s;if(n===nm(a,t,e,i)>0)for(let r=t;r<e;r+=i)s=Ed(r/i|0,a[r],a[r+1],s);else for(let r=e-i;r>=t;r-=i)s=Ed(r/i|0,a[r],a[r+1],s);return s&&vs(s,s.next)&&(ur(s),s=s.next),s}function Ma(a,t){if(!a)return a;t||(t=a);let e=a,i;do if(i=!1,!e.steiner&&(vs(e,e.next)||Ve(e.prev,e,e.next)===0)){if(ur(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function cr(a,t,e,i,n,s,r){if(!a)return;!r&&s&&J0(a,i,n,s);let o=a;for(;a.prev!==a.next;){let c=a.prev,l=a.next;if(s?G0(a,i,n,s):V0(a)){t.push(c.i,a.i,l.i),ur(a),a=l.next,o=l.next;continue}if(a=l,a===o){r?r===1?(a=W0(Ma(a),t),cr(a,t,e,i,n,s,2)):r===2&&q0(a,t,e,i,n,s):cr(Ma(a),t,e,i,n,s,1);break}}}function V0(a){let t=a.prev,e=a,i=a.next;if(Ve(t,e,i)>=0)return!1;let n=t.x,s=e.x,r=i.x,o=t.y,c=e.y,l=i.y,u=Math.min(n,s,r),f=Math.min(o,c,l),d=Math.max(n,s,r),p=Math.max(o,c,l),v=i.next;for(;v!==t;){if(v.x>=u&&v.x<=d&&v.y>=f&&v.y<=p&&zs(n,o,s,c,r,l,v.x,v.y)&&Ve(v.prev,v,v.next)>=0)return!1;v=v.next}return!0}function G0(a,t,e,i){let n=a.prev,s=a,r=a.next;if(Ve(n,s,r)>=0)return!1;let o=n.x,c=s.x,l=r.x,u=n.y,f=s.y,d=r.y,p=Math.min(o,c,l),v=Math.min(u,f,d),x=Math.max(o,c,l),g=Math.max(u,f,d),m=pu(p,v,t,e,i),_=pu(x,g,t,e,i),T=a.prevZ,M=a.nextZ;for(;T&&T.z>=m&&M&&M.z<=_;){if(T.x>=p&&T.x<=x&&T.y>=v&&T.y<=g&&T!==n&&T!==r&&zs(o,u,c,f,l,d,T.x,T.y)&&Ve(T.prev,T,T.next)>=0||(T=T.prevZ,M.x>=p&&M.x<=x&&M.y>=v&&M.y<=g&&M!==n&&M!==r&&zs(o,u,c,f,l,d,M.x,M.y)&&Ve(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;T&&T.z>=m;){if(T.x>=p&&T.x<=x&&T.y>=v&&T.y<=g&&T!==n&&T!==r&&zs(o,u,c,f,l,d,T.x,T.y)&&Ve(T.prev,T,T.next)>=0)return!1;T=T.prevZ}for(;M&&M.z<=_;){if(M.x>=p&&M.x<=x&&M.y>=v&&M.y<=g&&M!==n&&M!==r&&zs(o,u,c,f,l,d,M.x,M.y)&&Ve(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function W0(a,t){let e=a;do{let i=e.prev,n=e.next.next;!vs(i,n)&&xf(i,e,e.next,n)&&lr(i,n)&&lr(n,i)&&(t.push(i.i,e.i,n.i),ur(e),ur(e.next),e=a=n),e=e.next}while(e!==a);return Ma(e)}function q0(a,t,e,i,n,s){let r=a;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&tm(r,o)){let c=yf(r,o);r=Ma(r,r.next),c=Ma(c,c.next),cr(r,t,e,i,n,s,0),cr(c,t,e,i,n,s,0);return}o=o.next}r=r.next}while(r!==a)}function X0(a,t,e,i){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s]*i,c=s<r-1?t[s+1]*i:a.length,l=gf(a,o,c,i,!1);l===l.next&&(l.steiner=!0),n.push(Q0(l))}n.sort(Y0);for(let s=0;s<n.length;s++)e=Z0(n[s],e);return e}function Y0(a,t){let e=a.x-t.x;if(e===0&&(e=a.y-t.y,e===0)){let i=(a.next.y-a.y)/(a.next.x-a.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function Z0(a,t){let e=j0(a,t);if(!e)return t;let i=yf(e,a);return Ma(i,i.next),Ma(e,e.next)}function j0(a,t){let e=t,i=a.x,n=a.y,s=-1/0,r;if(vs(a,e))return e;do{if(vs(a,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){let f=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=i&&f>s&&(s=f,r=e.x<e.next.x?e:e.next,f===i))return r}e=e.next}while(e!==t);if(!r)return null;let o=r,c=r.x,l=r.y,u=1/0;e=r;do{if(i>=e.x&&e.x>=c&&i!==e.x&&vf(n<l?i:s,n,c,l,n<l?s:i,n,e.x,e.y)){let f=Math.abs(n-e.y)/(i-e.x);lr(e,a)&&(f<u||f===u&&(e.x>r.x||e.x===r.x&&$0(r,e)))&&(r=e,u=f)}e=e.next}while(e!==o);return r}function $0(a,t){return Ve(a.prev,a,t.prev)<0&&Ve(t.next,a,a.next)<0}function J0(a,t,e,i){let n=a;do n.z===0&&(n.z=pu(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==a);n.prevZ.nextZ=null,n.prevZ=null,K0(n)}function K0(a){let t,e=1;do{let i=a,n;a=null;let s=null;for(t=0;i;){t++;let r=i,o=0;for(let l=0;l<e&&(o++,r=r.nextZ,!!r);l++);let c=e;for(;o>0||c>0&&r;)o!==0&&(c===0||!r||i.z<=r.z)?(n=i,i=i.nextZ,o--):(n=r,r=r.nextZ,c--),s?s.nextZ=n:a=n,n.prevZ=s,s=n;i=r}s.nextZ=null,e*=2}while(t>1);return a}function pu(a,t,e,i,n){return a=(a-e)*n|0,t=(t-i)*n|0,a=(a|a<<8)&16711935,a=(a|a<<4)&252645135,a=(a|a<<2)&858993459,a=(a|a<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,a|t<<1}function Q0(a){let t=a,e=a;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==a);return e}function vf(a,t,e,i,n,s,r,o){return(n-r)*(t-o)>=(a-r)*(s-o)&&(a-r)*(i-o)>=(e-r)*(t-o)&&(e-r)*(s-o)>=(n-r)*(i-o)}function zs(a,t,e,i,n,s,r,o){return!(a===r&&t===o)&&vf(a,t,e,i,n,s,r,o)}function tm(a,t){return a.next.i!==t.i&&a.prev.i!==t.i&&!em(a,t)&&(lr(a,t)&&lr(t,a)&&im(a,t)&&(Ve(a.prev,a,t.prev)||Ve(a,t.prev,t))||vs(a,t)&&Ve(a.prev,a,a.next)>0&&Ve(t.prev,t,t.next)>0)}function Ve(a,t,e){return(t.y-a.y)*(e.x-t.x)-(t.x-a.x)*(e.y-t.y)}function vs(a,t){return a.x===t.x&&a.y===t.y}function xf(a,t,e,i){let n=po(Ve(a,t,e)),s=po(Ve(a,t,i)),r=po(Ve(e,i,a)),o=po(Ve(e,i,t));return!!(n!==s&&r!==o||n===0&&fo(a,e,t)||s===0&&fo(a,i,t)||r===0&&fo(e,a,i)||o===0&&fo(e,t,i))}function fo(a,t,e){return t.x<=Math.max(a.x,e.x)&&t.x>=Math.min(a.x,e.x)&&t.y<=Math.max(a.y,e.y)&&t.y>=Math.min(a.y,e.y)}function po(a){return a>0?1:a<0?-1:0}function em(a,t){let e=a;do{if(e.i!==a.i&&e.next.i!==a.i&&e.i!==t.i&&e.next.i!==t.i&&xf(e,e.next,a,t))return!0;e=e.next}while(e!==a);return!1}function lr(a,t){return Ve(a.prev,a,a.next)<0?Ve(a,t,a.next)>=0&&Ve(a,a.prev,t)>=0:Ve(a,t,a.prev)<0||Ve(a,a.next,t)<0}function im(a,t){let e=a,i=!1,n=(a.x+t.x)/2,s=(a.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&n<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==a);return i}function yf(a,t){let e=mu(a.i,a.x,a.y),i=mu(t.i,t.x,t.y),n=a.next,s=t.prev;return a.next=t,t.prev=a,e.next=n,n.prev=e,i.next=e,e.prev=i,s.next=i,i.prev=s,i}function Ed(a,t,e,i){let n=mu(a,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function ur(a){a.next.prev=a.prev,a.prev.next=a.next,a.prevZ&&(a.prevZ.nextZ=a.nextZ),a.nextZ&&(a.nextZ.prevZ=a.prevZ)}function mu(a,t,e){return{i:a,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function nm(a,t,e,i){let n=0;for(let s=t,r=e-i;s<e;s+=i)n+=(a[r]-a[s])*(a[s+1]+a[r+1]),r=s;return n}function Td(a){let t=a.length;t>2&&a[t-1].equals(a[0])&&a.pop()}function wd(a,t){for(let e=0;e<t.length;e++)a.push(t[e].x),a.push(t[e].y)}function sm(a,t,e){if(e.shapes=[],Array.isArray(a))for(let i=0,n=a.length;i<n;i++){let s=a[i];e.shapes.push(s.uuid)}else e.shapes.push(a.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}function Ia(a){let t={};for(let e in a){t[e]={};for(let i in a[e]){let n=a[e][i];if(Ad(n))n.isRenderTargetTexture?(Ht("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(Ad(n[0])){let s=[];for(let r=0,o=n.length;r<o;r++)s[r]=n[r].clone();t[e][i]=s}else t[e][i]=n.slice();else t[e][i]=n}}return t}function mi(a){let t={};for(let e=0;e<a.length;e++){let i=Ia(a[e]);for(let n in i)t[n]=i[n]}return t}function Ad(a){return a&&(a.isColor||a.isMatrix3||a.isMatrix4||a.isVector2||a.isVector3||a.isVector4||a.isTexture||a.isQuaternion)}function rm(a){let t=[];for(let e=0;e<a.length;e++)t.push(a[e].clone());return t}function Gu(a){let t=a.getRenderTarget();return t===null?a.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:xe.workingColorSpace}function is(a,t){return!a||a.constructor===t?a:typeof t.BYTES_PER_ELEMENT=="number"?new t(a):Array.prototype.slice.call(a)}function ou(a){return a!==void 0&&a.inTangents!==void 0&&a.outTangents!==void 0}function _f(a,t,e,i,n){let s=1-a;return s*s*s*t+3*s*s*a*e+3*s*a*a*i+a*a*a*n}function lm(a,t,e,i,n){let s=1-a;return 3*s*s*(e-t)+6*s*a*(i-e)+3*a*a*(n-i)}function um(a,t,e,i,n){let s=(a-t)/(n-t);for(let r=0;r<8;r++){let o=_f(s,t,e,i,n)-a;if(Math.abs(o)<1e-10)break;let c=lm(s,t,e,i,n);if(Math.abs(c)<1e-10)break;s=Math.max(0,Math.min(1,s-o/c))}return s}function Rd(a,t){for(let e=0,i=a.length;e!==i;e+=2)a[e]*=t}function Xu(a,t,e,i){let n=ym(i);switch(e){case Fu:return a*t;case Bu:return a*t/n.components*n.byteLength;case hc:return a*t/n.components*n.byteLength;case ta:return a*t*2/n.components*n.byteLength;case dc:return a*t*2/n.components*n.byteLength;case Ou:return a*t*3/n.components*n.byteLength;case _i:return a*t*4/n.components*n.byteLength;case fc:return a*t*4/n.components*n.byteLength;case yr:case br:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*8;case _r:case Mr:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case mc:case vc:return Math.max(a,16)*Math.max(t,8)/4;case pc:case gc:return Math.max(a,8)*Math.max(t,8)/2;case xc:case yc:case _c:case Mc:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*8;case bc:case Sr:case Sc:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case Ec:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case Tc:return Math.floor((a+4)/5)*Math.floor((t+3)/4)*16;case wc:return Math.floor((a+4)/5)*Math.floor((t+4)/5)*16;case Ac:return Math.floor((a+5)/6)*Math.floor((t+4)/5)*16;case Rc:return Math.floor((a+5)/6)*Math.floor((t+5)/6)*16;case Cc:return Math.floor((a+7)/8)*Math.floor((t+4)/5)*16;case Pc:return Math.floor((a+7)/8)*Math.floor((t+5)/6)*16;case Ic:return Math.floor((a+7)/8)*Math.floor((t+7)/8)*16;case Lc:return Math.floor((a+9)/10)*Math.floor((t+4)/5)*16;case Dc:return Math.floor((a+9)/10)*Math.floor((t+5)/6)*16;case Nc:return Math.floor((a+9)/10)*Math.floor((t+7)/8)*16;case Uc:return Math.floor((a+9)/10)*Math.floor((t+9)/10)*16;case Fc:return Math.floor((a+11)/12)*Math.floor((t+9)/10)*16;case Oc:return Math.floor((a+11)/12)*Math.floor((t+11)/12)*16;case Bc:case zc:case kc:return Math.ceil(a/4)*Math.ceil(t/4)*16;case Hc:case Vc:return Math.ceil(a/4)*Math.ceil(t/4)*8;case Er:case Gc:return Math.ceil(a/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ym(a){switch(a){case Di:case Lu:return{byteLength:1,components:1};case ys:case Du:case bi:return{byteLength:2,components:1};case lc:case uc:return{byteLength:2,components:4};case Qi:case cc:case Vi:return{byteLength:4,components:1};case Nu:case Uu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${a}.`)}var Id,yu,Ld,gr,Dd,xs,Hi,ei,Ee,hn,$n,dn,bu,_u,wa,Aa,Nd,Ud,Fd,Od,Bd,Ra,zd,kd,Mu,Jn,Hd,Vd,Gd,Wd,qd,Xd,Yd,Zd,jd,yo,bo,_o,rs,Mo,So,Eo,To,Su,$d,Jd,Ki,Eu,Tu,wu,Au,Ru,Cu,Pu,cu,Kd,Iu,Kn,Ca,sc,rc,vr,os,rn,wo,ri,Qd,xr,Oe,oc,fn,Di,Lu,Du,ys,cc,Qi,Vi,bi,lc,uc,bs,Nu,Uu,Fu,Ou,_i,on,Qn,Bu,hc,ta,dc,fc,yr,br,_r,Mr,pc,mc,gc,vc,xc,yc,bc,_c,Mc,Sr,Sc,Ec,Tc,wc,Ac,Rc,Cc,Pc,Ic,Lc,Dc,Nc,Uc,Fc,Oc,Bc,zc,kc,Hc,Vc,Er,Gc,Vs,Ao,vo,lu,uu,hu,du,tf,zu,ef,In,Be,Gs,Ws,Ae,xo,nf,af,sf,rf,Wc,of,cf,qc,lf,uf,ea,ku,$i,qs,jh,cs,pf,cn,fi,Nl,Ro,Yu,dt,je,Zu,B,Fl,$h,ju,ee,Ol,Jh,Kh,xe,Xa,Co,m0,ls,g0,zl,vi,$u,pe,Po,ze,Ys,Io,ac,te,Ya,Xi,v0,x0,Bn,Wr,Ri,Qh,td,Pi,Zs,y0,ed,Za,Mn,qr,Ds,b0,_0,id,nd,ad,sd,M0,ja,kl,xi,We,S0,us,mf,zn,Xr,xt,pi,ln,Yi,Sn,Vl,En,$a,Ja,rd,Gl,Wl,ql,Xl,Yl,Zl,Gn,Rn,Tn,Zi,Yr,Ka,Qa,ts,kn,Hn,fa,Ns,Zr,jr,pa,Ke,$r,E0,Fe,js,$s,Gt,T0,Us,$l,un,w0,zi,Jl,es,Ci,Fs,ai,ge,Kl,A0,R0,ji,C0,Cn,wn,Ql,Jr,Kr,ya,ki,od,ma,Qr,cd,to,eo,io,tu,no,ld,ao,Qt,Os,ud,hd,I0,dd,ro,eu,fd,iu,hs,ba,_a,pd,L0,ds,Wn,ga,D0,oo,Js,fs,Lo,Do,md,Bs,co,nu,gd,No,vd,xd,Ks,Uo,yd,fu,uo,ho,Qs,tr,wi,qn,Fo,er,oi,ps,qe,yi,Oo,Ii,ms,Bo,_d,Md,au,su,ru,Xn,ir,zo,nr,ko,ar,sr,rr,Ho,Vo,or,gs,gu,va,hr,am,Sa,dr,$e,fr,ti,Ji,Ea,bf,om,cm,Zt,Go,Wo,qo,Yn,Xo,Yo,Zo,jo,Li,Zn,$o,Jo,Ko,pr,jn,Qo,tc,Mf,ec,mo,go,sn,mr,Vn,Cd,Pd,si,Pn,Ta,ns,as,ic,nc,Wu,hm,qu,dm,fm,pm,mm,gm,vm,xm,vu,Ue,ib,Ju,xu,Ku=Qe(()=>{Id=0,yu=1,Ld=2,gr=1,Dd=2,xs=3,Hi=0,ei=1,Ee=2,hn=0,$n=1,dn=2,bu=3,_u=4,wa=5,Aa=100,Nd=101,Ud=102,Fd=103,Od=104,Bd=200,Ra=201,zd=202,kd=203,Mu=204,Jn=205,Hd=206,Vd=207,Gd=208,Wd=209,qd=210,Xd=211,Yd=212,Zd=213,jd=214,yo=0,bo=1,_o=2,rs=3,Mo=4,So=5,Eo=6,To=7,Su=0,$d=1,Jd=2,Ki=0,Eu=1,Tu=2,wu=3,Au=4,Ru=5,Cu=6,Pu=7,cu="attached",Kd="detached",Iu=300,Kn=301,Ca=302,sc=303,rc=304,vr=306,os=1e3,rn=1001,wo=1002,ri=1003,Qd=1004,xr=1005,Oe=1006,oc=1007,fn=1008,Di=1009,Lu=1010,Du=1011,ys=1012,cc=1013,Qi=1014,Vi=1015,bi=1016,lc=1017,uc=1018,bs=1020,Nu=35902,Uu=35899,Fu=1021,Ou=1022,_i=1023,on=1026,Qn=1027,Bu=1028,hc=1029,ta=1030,dc=1031,fc=1033,yr=33776,br=33777,_r=33778,Mr=33779,pc=35840,mc=35841,gc=35842,vc=35843,xc=36196,yc=37492,bc=37496,_c=37488,Mc=37489,Sr=37490,Sc=37491,Ec=37808,Tc=37809,wc=37810,Ac=37811,Rc=37812,Cc=37813,Pc=37814,Ic=37815,Lc=37816,Dc=37817,Nc=37818,Uc=37819,Fc=37820,Oc=37821,Bc=36492,zc=36494,kc=36495,Hc=36283,Vc=36284,Er=36285,Gc=36286,Vs=2300,Ao=2301,vo=2302,lu=2303,uu=2400,hu=2401,du=2402,tf=3200,zu=0,ef=1,In="",Be="srgb",Gs="srgb-linear",Ws="linear",Ae="srgb",xo=7680,nf=519,af=512,sf=513,rf=514,Wc=515,of=516,cf=517,qc=518,lf=519,uf=35044,ea=35048,ku="300 es",$i=2e3,qs=2001;jh={},cs=null;pf={[yo]:bo,[_o]:Eo,[Mo]:To,[rs]:So,[bo]:yo,[Eo]:_o,[To]:Mo,[So]:rs},cn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let s=n.indexOf(e);s!==-1&&n.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let s=0,r=n.length;s<r;s++)n[s].call(this,t);t.target=null}}},fi=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Nl=Math.PI/180,Ro=180/Math.PI;Yu=class Yu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(fe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*i-r*n+t.x,this.y=s*n+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Yu.prototype.isVector2=!0;dt=Yu,je=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,s,r,o){let c=i[n+0],l=i[n+1],u=i[n+2],f=i[n+3],d=s[r+0],p=s[r+1],v=s[r+2],x=s[r+3];if(f!==x||c!==d||l!==p||u!==v){let g=c*d+l*p+u*v+f*x;g<0&&(d=-d,p=-p,v=-v,x=-x,g=-g);let m=1-o;if(g<.9995){let _=Math.acos(g),T=Math.sin(_);m=Math.sin(m*_)/T,o=Math.sin(o*_)/T,c=c*m+d*o,l=l*m+p*o,u=u*m+v*o,f=f*m+x*o}else{c=c*m+d*o,l=l*m+p*o,u=u*m+v*o,f=f*m+x*o;let _=1/Math.sqrt(c*c+l*l+u*u+f*f);c*=_,l*=_,u*=_,f*=_}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,n,s,r){let o=i[n],c=i[n+1],l=i[n+2],u=i[n+3],f=s[r],d=s[r+1],p=s[r+2],v=s[r+3];return t[e]=o*v+u*f+c*p-l*d,t[e+1]=c*v+u*d+l*f-o*p,t[e+2]=l*v+u*p+o*d-c*f,t[e+3]=u*v-o*f-c*d-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,s=t._z,r=t._order,o=Math.cos,c=Math.sin,l=o(i/2),u=o(n/2),f=o(s/2),d=c(i/2),p=c(n/2),v=c(s/2);switch(r){case"XYZ":this._x=d*u*f+l*p*v,this._y=l*p*f-d*u*v,this._z=l*u*v+d*p*f,this._w=l*u*f-d*p*v;break;case"YXZ":this._x=d*u*f+l*p*v,this._y=l*p*f-d*u*v,this._z=l*u*v-d*p*f,this._w=l*u*f+d*p*v;break;case"ZXY":this._x=d*u*f-l*p*v,this._y=l*p*f+d*u*v,this._z=l*u*v+d*p*f,this._w=l*u*f-d*p*v;break;case"ZYX":this._x=d*u*f-l*p*v,this._y=l*p*f+d*u*v,this._z=l*u*v-d*p*f,this._w=l*u*f+d*p*v;break;case"YZX":this._x=d*u*f+l*p*v,this._y=l*p*f+d*u*v,this._z=l*u*v-d*p*f,this._w=l*u*f-d*p*v;break;case"XZY":this._x=d*u*f-l*p*v,this._y=l*p*f-d*u*v,this._z=l*u*v+d*p*f,this._w=l*u*f+d*p*v;break;default:Ht("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],s=e[8],r=e[1],o=e[5],c=e[9],l=e[2],u=e[6],f=e[10],d=i+o+f;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(u-c)*p,this._y=(s-l)*p,this._z=(r-n)*p}else if(i>o&&i>f){let p=2*Math.sqrt(1+i-o-f);this._w=(u-c)/p,this._x=.25*p,this._y=(n+r)/p,this._z=(s+l)/p}else if(o>f){let p=2*Math.sqrt(1+o-i-f);this._w=(s-l)/p,this._x=(n+r)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+f-i-o);this._w=(r-n)/p,this._x=(s+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(fe(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,s=t._z,r=t._w,o=e._x,c=e._y,l=e._z,u=e._w;return this._x=i*u+r*o+n*l-s*c,this._y=n*u+r*c+s*o-i*l,this._z=s*u+r*l+i*c-n*o,this._w=r*u-i*o-n*c-s*l,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,s=t._z,r=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,s=-s,r=-r,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+i*e,this._y=this._y*c+n*e,this._z=this._z*c+s*e,this._w=this._w*c+r*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+n*e,this._z=this._z*c+s*e,this._w=this._w*c+r*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Zu=class Zu{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion($h.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion($h.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*n,this.y=s[1]*e+s[4]*i+s[7]*n,this.z=s[2]*e+s[5]*i+s[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=t.elements,r=1/(s[3]*e+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*n+s[12])*r,this.y=(s[1]*e+s[5]*i+s[9]*n+s[13])*r,this.z=(s[2]*e+s[6]*i+s[10]*n+s[14])*r,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,s=t.x,r=t.y,o=t.z,c=t.w,l=2*(r*n-o*i),u=2*(o*e-s*n),f=2*(s*i-r*e);return this.x=e+c*l+r*f-o*u,this.y=i+c*u+o*l-s*f,this.z=n+c*f+s*u-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*n,this.y=s[1]*e+s[5]*i+s[9]*n,this.z=s[2]*e+s[6]*i+s[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,s=t.z,r=e.x,o=e.y,c=e.z;return this.x=n*c-s*o,this.y=s*r-i*c,this.z=i*o-n*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Fl.copy(this).projectOnVector(t),this.sub(Fl)}reflect(t){return this.sub(Fl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(fe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Zu.prototype.isVector3=!0;B=Zu,Fl=new B,$h=new je,ju=class ju{constructor(t,e,i,n,s,r,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,r,o,c,l)}set(t,e,i,n,s,r,o,c,l){let u=this.elements;return u[0]=t,u[1]=n,u[2]=o,u[3]=e,u[4]=s,u[5]=c,u[6]=i,u[7]=r,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,r=i[0],o=i[3],c=i[6],l=i[1],u=i[4],f=i[7],d=i[2],p=i[5],v=i[8],x=n[0],g=n[3],m=n[6],_=n[1],T=n[4],M=n[7],w=n[2],S=n[5],R=n[8];return s[0]=r*x+o*_+c*w,s[3]=r*g+o*T+c*S,s[6]=r*m+o*M+c*R,s[1]=l*x+u*_+f*w,s[4]=l*g+u*T+f*S,s[7]=l*m+u*M+f*R,s[2]=d*x+p*_+v*w,s[5]=d*g+p*T+v*S,s[8]=d*m+p*M+v*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],o=t[5],c=t[6],l=t[7],u=t[8];return e*r*u-e*o*l-i*s*u+i*o*c+n*s*l-n*r*c}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],o=t[5],c=t[6],l=t[7],u=t[8],f=u*r-o*l,d=o*c-u*s,p=l*s-r*c,v=e*f+i*d+n*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/v;return t[0]=f*x,t[1]=(n*l-u*i)*x,t[2]=(o*i-n*r)*x,t[3]=d*x,t[4]=(u*e-n*c)*x,t[5]=(n*s-o*e)*x,t[6]=p*x,t[7]=(i*c-l*e)*x,t[8]=(r*e-i*s)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,s,r,o){let c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*r+l*o)+r+t,-n*l,n*c,-n*(-l*r+c*o)+o+e,0,0,1),this}scale(t,e){return xa("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ol.makeScale(t,e)),this}rotate(t){return xa("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ol.makeRotation(-t)),this}translate(t,e){return xa("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ol.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};ju.prototype.isMatrix3=!0;ee=ju,Ol=new ee,Jh=new ee().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Kh=new ee().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);xe=p0();Co=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Xa===void 0&&(Xa=Xs("canvas")),Xa.width=t.width,Xa.height=t.height;let n=Xa.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Xa}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Xs("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),s=n.data;for(let r=0;r<s.length;r++)s[r]=An(s[r]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(An(e[i]/255)*255):e[i]=An(e[i]);return{data:e,width:t.width,height:t.height}}else return Ht("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},m0=0,ls=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:m0++}),this.uuid=Pa(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let r=0,o=n.length;r<o;r++)n[r].isDataTexture?s.push(Bl(n[r].image)):s.push(Bl(n[r]))}else s=Bl(n);i.url=s}return e||(t.images[this.uuid]=i),i}};g0=0,zl=new B,vi=class a extends cn{constructor(t=a.DEFAULT_IMAGE,e=a.DEFAULT_MAPPING,i=rn,n=rn,s=Oe,r=fn,o=_i,c=Di,l=a.DEFAULT_ANISOTROPY,u=In){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:g0++}),this.uuid=Pa(),this.name="",this.source=new ls(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new dt(0,0),this.repeat=new dt(1,1),this.center=new dt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ee,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(zl).x}get height(){return this.source.getSize(zl).y}get depth(){return this.source.getSize(zl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Ht(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ht(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Iu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case os:t.x=t.x-Math.floor(t.x);break;case rn:t.x=t.x<0?0:1;break;case wo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case os:t.y=t.y-Math.floor(t.y);break;case rn:t.y=t.y<0?0:1;break;case wo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};vi.DEFAULT_IMAGE=null;vi.DEFAULT_MAPPING=Iu;vi.DEFAULT_ANISOTROPY=1;$u=class $u{constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n+r[12]*s,this.y=r[1]*e+r[5]*i+r[9]*n+r[13]*s,this.z=r[2]*e+r[6]*i+r[10]*n+r[14]*s,this.w=r[3]*e+r[7]*i+r[11]*n+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,s,c=t.elements,l=c[0],u=c[4],f=c[8],d=c[1],p=c[5],v=c[9],x=c[2],g=c[6],m=c[10];if(Math.abs(u-d)<.01&&Math.abs(f-x)<.01&&Math.abs(v-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(f+x)<.1&&Math.abs(v+g)<.1&&Math.abs(l+p+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let T=(l+1)/2,M=(p+1)/2,w=(m+1)/2,S=(u+d)/4,R=(f+x)/4,y=(v+g)/4;return T>M&&T>w?T<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(T),n=S/i,s=R/i):M>w?M<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(M),i=S/n,s=y/n):w<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(w),i=R/s,n=y/s),this.set(i,n,s,e),this}let _=Math.sqrt((g-v)*(g-v)+(f-x)*(f-x)+(d-u)*(d-u));return Math.abs(_)<.001&&(_=1),this.x=(g-v)/_,this.y=(f-x)/_,this.z=(d-u)/_,this.w=Math.acos((l+p+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this.w=fe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this.w=fe(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(fe(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};$u.prototype.isVector4=!0;pe=$u,Po=class extends cn{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Oe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new pe(0,0,t,e),this.scissorTest=!1,this.viewport=new pe(0,0,t,e),this.textures=[];let n={width:t,height:e,depth:i.depth},s=new vi(n),r=i.count;for(let o=0;o<r;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Oe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new ls(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ze=class extends Po{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Ys=class extends vi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ri,this.minFilter=ri,this.wrapR=rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Io=class extends vi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ri,this.minFilter=ri,this.wrapR=rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},ac=class ac{constructor(t,e,i,n,s,r,o,c,l,u,f,d,p,v,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,r,o,c,l,u,f,d,p,v,x,g)}set(t,e,i,n,s,r,o,c,l,u,f,d,p,v,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=n,m[1]=s,m[5]=r,m[9]=o,m[13]=c,m[2]=l,m[6]=u,m[10]=f,m[14]=d,m[3]=p,m[7]=v,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ac().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/Ya.setFromMatrixColumn(t,0).length(),s=1/Ya.setFromMatrixColumn(t,1).length(),r=1/Ya.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,s=t.z,r=Math.cos(i),o=Math.sin(i),c=Math.cos(n),l=Math.sin(n),u=Math.cos(s),f=Math.sin(s);if(t.order==="XYZ"){let d=r*u,p=r*f,v=o*u,x=o*f;e[0]=c*u,e[4]=-c*f,e[8]=l,e[1]=p+v*l,e[5]=d-x*l,e[9]=-o*c,e[2]=x-d*l,e[6]=v+p*l,e[10]=r*c}else if(t.order==="YXZ"){let d=c*u,p=c*f,v=l*u,x=l*f;e[0]=d+x*o,e[4]=v*o-p,e[8]=r*l,e[1]=r*f,e[5]=r*u,e[9]=-o,e[2]=p*o-v,e[6]=x+d*o,e[10]=r*c}else if(t.order==="ZXY"){let d=c*u,p=c*f,v=l*u,x=l*f;e[0]=d-x*o,e[4]=-r*f,e[8]=v+p*o,e[1]=p+v*o,e[5]=r*u,e[9]=x-d*o,e[2]=-r*l,e[6]=o,e[10]=r*c}else if(t.order==="ZYX"){let d=r*u,p=r*f,v=o*u,x=o*f;e[0]=c*u,e[4]=v*l-p,e[8]=d*l+x,e[1]=c*f,e[5]=x*l+d,e[9]=p*l-v,e[2]=-l,e[6]=o*c,e[10]=r*c}else if(t.order==="YZX"){let d=r*c,p=r*l,v=o*c,x=o*l;e[0]=c*u,e[4]=x-d*f,e[8]=v*f+p,e[1]=f,e[5]=r*u,e[9]=-o*u,e[2]=-l*u,e[6]=p*f+v,e[10]=d-x*f}else if(t.order==="XZY"){let d=r*c,p=r*l,v=o*c,x=o*l;e[0]=c*u,e[4]=-f,e[8]=l*u,e[1]=d*f+x,e[5]=r*u,e[9]=p*f-v,e[2]=v*f-p,e[6]=o*u,e[10]=x*f+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(v0,t,x0)}lookAt(t,e,i){let n=this.elements;return Ri.subVectors(t,e),Ri.lengthSq()===0&&(Ri.z=1),Ri.normalize(),Bn.crossVectors(i,Ri),Bn.lengthSq()===0&&(Math.abs(i.z)===1?Ri.x+=1e-4:Ri.z+=1e-4,Ri.normalize(),Bn.crossVectors(i,Ri)),Bn.normalize(),Wr.crossVectors(Ri,Bn),n[0]=Bn.x,n[4]=Wr.x,n[8]=Ri.x,n[1]=Bn.y,n[5]=Wr.y,n[9]=Ri.y,n[2]=Bn.z,n[6]=Wr.z,n[10]=Ri.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,r=i[0],o=i[4],c=i[8],l=i[12],u=i[1],f=i[5],d=i[9],p=i[13],v=i[2],x=i[6],g=i[10],m=i[14],_=i[3],T=i[7],M=i[11],w=i[15],S=n[0],R=n[4],y=n[8],A=n[12],C=n[1],D=n[5],N=n[9],O=n[13],F=n[2],H=n[6],Y=n[10],Z=n[14],ct=n[3],tt=n[7],at=n[11],rt=n[15];return s[0]=r*S+o*C+c*F+l*ct,s[4]=r*R+o*D+c*H+l*tt,s[8]=r*y+o*N+c*Y+l*at,s[12]=r*A+o*O+c*Z+l*rt,s[1]=u*S+f*C+d*F+p*ct,s[5]=u*R+f*D+d*H+p*tt,s[9]=u*y+f*N+d*Y+p*at,s[13]=u*A+f*O+d*Z+p*rt,s[2]=v*S+x*C+g*F+m*ct,s[6]=v*R+x*D+g*H+m*tt,s[10]=v*y+x*N+g*Y+m*at,s[14]=v*A+x*O+g*Z+m*rt,s[3]=_*S+T*C+M*F+w*ct,s[7]=_*R+T*D+M*H+w*tt,s[11]=_*y+T*N+M*Y+w*at,s[15]=_*A+T*O+M*Z+w*rt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[12],r=t[1],o=t[5],c=t[9],l=t[13],u=t[2],f=t[6],d=t[10],p=t[14],v=t[3],x=t[7],g=t[11],m=t[15],_=c*p-l*d,T=o*p-l*f,M=o*d-c*f,w=r*p-l*u,S=r*d-c*u,R=r*f-o*u;return e*(x*_-g*T+m*M)-i*(v*_-g*w+m*S)+n*(v*T-x*w+m*R)-s*(v*M-x*S+g*R)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[1],r=t[5],o=t[9],c=t[2],l=t[6],u=t[10];return e*(r*u-o*l)-i*(s*u-o*c)+n*(s*l-r*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],o=t[5],c=t[6],l=t[7],u=t[8],f=t[9],d=t[10],p=t[11],v=t[12],x=t[13],g=t[14],m=t[15],_=e*o-i*r,T=e*c-n*r,M=e*l-s*r,w=i*c-n*o,S=i*l-s*o,R=n*l-s*c,y=u*x-f*v,A=u*g-d*v,C=u*m-p*v,D=f*g-d*x,N=f*m-p*x,O=d*m-p*g,F=_*O-T*N+M*D+w*C-S*A+R*y;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/F;return t[0]=(o*O-c*N+l*D)*H,t[1]=(n*N-i*O-s*D)*H,t[2]=(x*R-g*S+m*w)*H,t[3]=(d*S-f*R-p*w)*H,t[4]=(c*C-r*O-l*A)*H,t[5]=(e*O-n*C+s*A)*H,t[6]=(g*M-v*R-m*T)*H,t[7]=(u*R-d*M+p*T)*H,t[8]=(r*N-o*C+l*y)*H,t[9]=(i*C-e*N-s*y)*H,t[10]=(v*S-x*M+m*_)*H,t[11]=(f*M-u*S-p*_)*H,t[12]=(o*A-r*D-c*y)*H,t[13]=(e*D-i*A+n*y)*H,t[14]=(x*T-v*w-g*_)*H,t[15]=(u*w-f*T+d*_)*H,this}scale(t){let e=this.elements,i=t.x,n=t.y,s=t.z;return e[0]*=i,e[4]*=n,e[8]*=s,e[1]*=i,e[5]*=n,e[9]*=s,e[2]*=i,e[6]*=n,e[10]*=s,e[3]*=i,e[7]*=n,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),s=1-i,r=t.x,o=t.y,c=t.z,l=s*r,u=s*o;return this.set(l*r+i,l*o-n*c,l*c+n*o,0,l*o+n*c,u*o+i,u*c-n*r,0,l*c-n*o,u*c+n*r,s*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,s,r){return this.set(1,i,s,0,t,1,r,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,s=e._x,r=e._y,o=e._z,c=e._w,l=s+s,u=r+r,f=o+o,d=s*l,p=s*u,v=s*f,x=r*u,g=r*f,m=o*f,_=c*l,T=c*u,M=c*f,w=i.x,S=i.y,R=i.z;return n[0]=(1-(x+m))*w,n[1]=(p+M)*w,n[2]=(v-T)*w,n[3]=0,n[4]=(p-M)*S,n[5]=(1-(d+m))*S,n[6]=(g+_)*S,n[7]=0,n[8]=(v+T)*R,n[9]=(g-_)*R,n[10]=(1-(d+x))*R,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),e.identity(),this;let r=Ya.set(n[0],n[1],n[2]).length(),o=Ya.set(n[4],n[5],n[6]).length(),c=Ya.set(n[8],n[9],n[10]).length();s<0&&(r=-r),Xi.copy(this);let l=1/r,u=1/o,f=1/c;return Xi.elements[0]*=l,Xi.elements[1]*=l,Xi.elements[2]*=l,Xi.elements[4]*=u,Xi.elements[5]*=u,Xi.elements[6]*=u,Xi.elements[8]*=f,Xi.elements[9]*=f,Xi.elements[10]*=f,e.setFromRotationMatrix(Xi),i.x=r,i.y=o,i.z=c,this}makePerspective(t,e,i,n,s,r,o=$i,c=!1){let l=this.elements,u=2*s/(e-t),f=2*s/(i-n),d=(e+t)/(e-t),p=(i+n)/(i-n),v,x;if(c)v=s/(r-s),x=r*s/(r-s);else if(o===$i)v=-(r+s)/(r-s),x=-2*r*s/(r-s);else if(o===qs)v=-r/(r-s),x=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=f,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,n,s,r,o=$i,c=!1){let l=this.elements,u=2/(e-t),f=2/(i-n),d=-(e+t)/(e-t),p=-(i+n)/(i-n),v,x;if(c)v=1/(r-s),x=r/(r-s);else if(o===$i)v=-2/(r-s),x=-(r+s)/(r-s);else if(o===qs)v=-1/(r-s),x=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=f,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=v,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};ac.prototype.isMatrix4=!0;te=ac,Ya=new B,Xi=new te,v0=new B(0,0,0),x0=new B(1,1,1),Bn=new B,Wr=new B,Ri=new B,Qh=new te,td=new je,Pi=class a{constructor(t=0,e=0,i=0,n=a.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,s=n[0],r=n[4],o=n[8],c=n[1],l=n[5],u=n[9],f=n[2],d=n[6],p=n[10];switch(e){case"XYZ":this._y=Math.asin(fe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-fe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(fe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-fe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(fe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-fe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:Ht("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Qh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Qh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return td.setFromEuler(this),this.setFromQuaternion(td,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Pi.DEFAULT_ORDER="XYZ";Zs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},y0=0,ed=new B,Za=new je,Mn=new te,qr=new B,Ds=new B,b0=new B,_0=new je,id=new B(1,0,0),nd=new B(0,1,0),ad=new B(0,0,1),sd={type:"added"},M0={type:"removed"},ja={type:"childadded",child:null},kl={type:"childremoved",child:null},xi=class a extends cn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:y0++}),this.uuid=Pa(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let t=new B,e=new Pi,i=new je,n=new B(1,1,1);function s(){i.setFromEuler(e,!1)}function r(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new te},normalMatrix:{value:new ee}}),this.matrix=new te,this.matrixWorld=new te,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Za.setFromAxisAngle(t,e),this.quaternion.multiply(Za),this}rotateOnWorldAxis(t,e){return Za.setFromAxisAngle(t,e),this.quaternion.premultiply(Za),this}rotateX(t){return this.rotateOnAxis(id,t)}rotateY(t){return this.rotateOnAxis(nd,t)}rotateZ(t){return this.rotateOnAxis(ad,t)}translateOnAxis(t,e){return ed.copy(t).applyQuaternion(this.quaternion),this.position.add(ed.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(id,t)}translateY(t){return this.translateOnAxis(nd,t)}translateZ(t){return this.translateOnAxis(ad,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Mn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?qr.copy(t):qr.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),Ds.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mn.lookAt(Ds,qr,this.up):Mn.lookAt(qr,Ds,this.up),this.quaternion.setFromRotationMatrix(Mn),n&&(Mn.extractRotation(n.matrixWorld),Za.setFromRotationMatrix(Mn),this.quaternion.premultiply(Za.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(sd),ja.child=t,this.dispatchEvent(ja),ja.child=null):Kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(M0),kl.child=t,this.dispatchEvent(kl),kl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Mn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Mn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Mn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(sd),ja.child=t,this.dispatchEvent(ja),ja.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let r=this.children[i].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let s=0,r=n.length;s<r;s++)n[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,t,b0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,_0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*i-s[8]*n,s[13]+=i-s[1]*e-s[5]*i-s[9]*n,s[14]+=n-s[2]*e-s[6]*i-s[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let f=c[l];s(t.shapes,f)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(t.materials,this.material[c]));n.material=o}else n.material=s(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];n.animations.push(s(t.animations,c))}}if(e){let o=r(t.geometries),c=r(t.materials),l=r(t.textures),u=r(t.images),f=r(t.shapes),d=r(t.skeletons),p=r(t.animations),v=r(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),v.length>0&&(i.nodes=v)}return i.object=n,i;function r(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};xi.DEFAULT_UP=new B(0,1,0);xi.DEFAULT_MATRIX_AUTO_UPDATE=!0;xi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;We=class extends xi{constructor(){super(),this.isGroup=!0,this.type="Group"}},S0={type:"move"},us=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new We,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new We,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new We,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,s=null,r=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,i),m=this._getHandJoint(l,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],d=u.position.distanceTo(f.position),p=.02,v=.005;l.inputState.pinching&&d>p+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=p-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(S0)))}return o!==null&&(o.visible=n!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new We;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},mf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},zn={h:0,s:0,l:0},Xr={h:0,s:0,l:0};xt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Be){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,xe.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=xe.workingColorSpace){return this.r=t,this.g=e,this.b=i,xe.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=xe.workingColorSpace){if(t=f0(t,1),e=fe(e,0,1),i=fe(i,0,1),e===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+e):i+e-i*e,r=2*i-s;this.r=Hl(r,s,t+1/3),this.g=Hl(r,s,t),this.b=Hl(r,s,t-1/3)}return xe.colorSpaceToWorking(this,n),this}setStyle(t,e=Be){function i(s){s!==void 0&&parseFloat(s)<1&&Ht("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=n[1],o=n[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:Ht("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=n[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);Ht("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Be){let i=mf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Ht("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=An(t.r),this.g=An(t.g),this.b=An(t.b),this}copyLinearToSRGB(t){return this.r=ss(t.r),this.g=ss(t.g),this.b=ss(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Be){return xe.workingToColorSpace(pi.copy(this),t),Math.round(fe(pi.r*255,0,255))*65536+Math.round(fe(pi.g*255,0,255))*256+Math.round(fe(pi.b*255,0,255))}getHexString(t=Be){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=xe.workingColorSpace){xe.workingToColorSpace(pi.copy(this),e);let i=pi.r,n=pi.g,s=pi.b,r=Math.max(i,n,s),o=Math.min(i,n,s),c,l,u=(o+r)/2;if(o===r)c=0,l=0;else{let f=r-o;switch(l=u<=.5?f/(r+o):f/(2-r-o),r){case i:c=(n-s)/f+(n<s?6:0);break;case n:c=(s-i)/f+2;break;case s:c=(i-n)/f+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=xe.workingColorSpace){return xe.workingToColorSpace(pi.copy(this),e),t.r=pi.r,t.g=pi.g,t.b=pi.b,t}getStyle(t=Be){xe.workingToColorSpace(pi.copy(this),t);let e=pi.r,i=pi.g,n=pi.b;return t!==Be?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(zn),this.setHSL(zn.h+t,zn.s+e,zn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(zn),t.getHSL(Xr);let i=Ul(zn.h,Xr.h,e),n=Ul(zn.s,Xr.s,e),s=Ul(zn.l,Xr.l,e);return this.setHSL(i,n,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*n,this.g=s[1]*e+s[4]*i+s[7]*n,this.b=s[2]*e+s[5]*i+s[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pi=new xt;xt.NAMES=mf;ln=class extends xi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Pi,this.environmentIntensity=1,this.environmentRotation=new Pi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Yi=new B,Sn=new B,Vl=new B,En=new B,$a=new B,Ja=new B,rd=new B,Gl=new B,Wl=new B,ql=new B,Xl=new pe,Yl=new pe,Zl=new pe,Gn=class a{constructor(t=new B,e=new B,i=new B){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Yi.subVectors(t,e),n.cross(Yi);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(t,e,i,n,s){Yi.subVectors(n,e),Sn.subVectors(i,e),Vl.subVectors(t,e);let r=Yi.dot(Yi),o=Yi.dot(Sn),c=Yi.dot(Vl),l=Sn.dot(Sn),u=Sn.dot(Vl),f=r*l-o*o;if(f===0)return s.set(0,0,0),null;let d=1/f,p=(l*c-o*u)*d,v=(r*u-o*c)*d;return s.set(1-p-v,v,p)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,En)===null?!1:En.x>=0&&En.y>=0&&En.x+En.y<=1}static getInterpolation(t,e,i,n,s,r,o,c){return this.getBarycoord(t,e,i,n,En)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,En.x),c.addScaledVector(r,En.y),c.addScaledVector(o,En.z),c)}static getInterpolatedAttribute(t,e,i,n,s,r){return Xl.setScalar(0),Yl.setScalar(0),Zl.setScalar(0),Xl.fromBufferAttribute(t,e),Yl.fromBufferAttribute(t,i),Zl.fromBufferAttribute(t,n),r.setScalar(0),r.addScaledVector(Xl,s.x),r.addScaledVector(Yl,s.y),r.addScaledVector(Zl,s.z),r}static isFrontFacing(t,e,i,n){return Yi.subVectors(i,e),Sn.subVectors(t,e),Yi.cross(Sn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Yi.subVectors(this.c,this.b),Sn.subVectors(this.a,this.b),Yi.cross(Sn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return a.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return a.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,s){return a.getInterpolation(t,this.a,this.b,this.c,e,i,n,s)}containsPoint(t){return a.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return a.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,s=this.c,r,o;$a.subVectors(n,i),Ja.subVectors(s,i),Gl.subVectors(t,i);let c=$a.dot(Gl),l=Ja.dot(Gl);if(c<=0&&l<=0)return e.copy(i);Wl.subVectors(t,n);let u=$a.dot(Wl),f=Ja.dot(Wl);if(u>=0&&f<=u)return e.copy(n);let d=c*f-u*l;if(d<=0&&c>=0&&u<=0)return r=c/(c-u),e.copy(i).addScaledVector($a,r);ql.subVectors(t,s);let p=$a.dot(ql),v=Ja.dot(ql);if(v>=0&&p<=v)return e.copy(s);let x=p*l-c*v;if(x<=0&&l>=0&&v<=0)return o=l/(l-v),e.copy(i).addScaledVector(Ja,o);let g=u*v-p*f;if(g<=0&&f-u>=0&&p-v>=0)return rd.subVectors(s,n),o=(f-u)/(f-u+(p-v)),e.copy(n).addScaledVector(rd,o);let m=1/(g+x+d);return r=x*m,o=d*m,e.copy(i).addScaledVector($a,r).addScaledVector(Ja,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Rn=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Zi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Zi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Zi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,Zi):Zi.fromBufferAttribute(s,r),Zi.applyMatrix4(t.matrixWorld),this.expandByPoint(Zi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Yr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Yr.copy(i.boundingBox)),Yr.applyMatrix4(t.matrixWorld),this.union(Yr)}let n=t.children;for(let s=0,r=n.length;s<r;s++)this.expandByObject(n[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Zi),Zi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ns),Zr.subVectors(this.max,Ns),Ka.subVectors(t.a,Ns),Qa.subVectors(t.b,Ns),ts.subVectors(t.c,Ns),kn.subVectors(Qa,Ka),Hn.subVectors(ts,Qa),fa.subVectors(Ka,ts);let e=[0,-kn.z,kn.y,0,-Hn.z,Hn.y,0,-fa.z,fa.y,kn.z,0,-kn.x,Hn.z,0,-Hn.x,fa.z,0,-fa.x,-kn.y,kn.x,0,-Hn.y,Hn.x,0,-fa.y,fa.x,0];return!jl(e,Ka,Qa,ts,Zr)||(e=[1,0,0,0,1,0,0,0,1],!jl(e,Ka,Qa,ts,Zr))?!1:(jr.crossVectors(kn,Hn),e=[jr.x,jr.y,jr.z],jl(e,Ka,Qa,ts,Zr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Zi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Zi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Tn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Tn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Tn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Tn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Tn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Tn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Tn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Tn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Tn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Tn=[new B,new B,new B,new B,new B,new B,new B,new B],Zi=new B,Yr=new Rn,Ka=new B,Qa=new B,ts=new B,kn=new B,Hn=new B,fa=new B,Ns=new B,Zr=new B,jr=new B,pa=new B;Ke=new B,$r=new dt,E0=0,Fe=class extends cn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:E0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=uf,this.updateRanges=[],this.gpuType=Vi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)$r.fromBufferAttribute(this,e),$r.applyMatrix3(t),this.setXY(e,$r.x,$r.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ke.fromBufferAttribute(this,e),Ke.applyMatrix3(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ke.fromBufferAttribute(this,e),Ke.applyMatrix4(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ke.fromBufferAttribute(this,e),Ke.applyNormalMatrix(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ke.fromBufferAttribute(this,e),Ke.transformDirection(t),this.setXYZ(e,Ke.x,Ke.y,Ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Ls(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=Ti(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ls(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ti(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ls(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ti(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ls(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ti(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ls(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ti(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=Ti(e,this.array),i=Ti(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=Ti(e,this.array),i=Ti(i,this.array),n=Ti(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t*=this.itemSize,this.normalized&&(e=Ti(e,this.array),i=Ti(i,this.array),n=Ti(n,this.array),s=Ti(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}},js=class extends Fe{constructor(t,e,i){super(new Uint16Array(t),e,i)}},$s=class extends Fe{constructor(t,e,i){super(new Uint32Array(t),e,i)}},Gt=class extends Fe{constructor(t,e,i){super(new Float32Array(t),e,i)}},T0=new Rn,Us=new B,$l=new B,un=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):T0.setFromPoints(t).getCenter(i);let n=0;for(let s=0,r=t.length;s<r;s++)n=Math.max(n,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Us.subVectors(t,this.center);let e=Us.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Us,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($l.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Us.copy(t.center).add($l)),this.expandByPoint(Us.copy(t.center).sub($l))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},w0=0,zi=new te,Jl=new xi,es=new B,Ci=new Rn,Fs=new Rn,ai=new B,ge=class a extends cn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=Pa(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(h0(t)?$s:js)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new ee().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return zi.makeRotationFromQuaternion(t),this.applyMatrix4(zi),this}rotateX(t){return zi.makeRotationX(t),this.applyMatrix4(zi),this}rotateY(t){return zi.makeRotationY(t),this.applyMatrix4(zi),this}rotateZ(t){return zi.makeRotationZ(t),this.applyMatrix4(zi),this}translate(t,e,i){return zi.makeTranslation(t,e,i),this.applyMatrix4(zi),this}scale(t,e,i){return zi.makeScale(t,e,i),this.applyMatrix4(zi),this}lookAt(t){return Jl.lookAt(t),Jl.updateMatrix(),this.applyMatrix4(Jl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Gt(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let s=t[n];e.setXYZ(n,s.x,s.y,s.z||0)}t.length>e.count&&Ht("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let s=e[i];Ci.setFromBufferAttribute(s),this.morphTargetsRelative?(ai.addVectors(this.boundingBox.min,Ci.min),this.boundingBox.expandByPoint(ai),ai.addVectors(this.boundingBox.max,Ci.max),this.boundingBox.expandByPoint(ai)):(this.boundingBox.expandByPoint(Ci.min),this.boundingBox.expandByPoint(Ci.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new un);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let i=this.boundingSphere.center;if(Ci.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let o=e[s];Fs.setFromBufferAttribute(o),this.morphTargetsRelative?(ai.addVectors(Ci.min,Fs.min),Ci.expandByPoint(ai),ai.addVectors(Ci.max,Fs.max),Ci.expandByPoint(ai)):(Ci.expandByPoint(Fs.min),Ci.expandByPoint(Fs.max))}Ci.getCenter(i);let n=0;for(let s=0,r=t.count;s<r;s++)ai.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(ai));if(e)for(let s=0,r=e.length;s<r;s++){let o=e[s],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)ai.fromBufferAttribute(o,l),c&&(es.fromBufferAttribute(t,l),ai.add(es)),n=Math.max(n,i.distanceToSquared(ai))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,s=e.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new Fe(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));let o=[],c=[];for(let y=0;y<i.count;y++)o[y]=new B,c[y]=new B;let l=new B,u=new B,f=new B,d=new dt,p=new dt,v=new dt,x=new B,g=new B;function m(y,A,C){l.fromBufferAttribute(i,y),u.fromBufferAttribute(i,A),f.fromBufferAttribute(i,C),d.fromBufferAttribute(s,y),p.fromBufferAttribute(s,A),v.fromBufferAttribute(s,C),u.sub(l),f.sub(l),p.sub(d),v.sub(d);let D=1/(p.x*v.y-v.x*p.y);isFinite(D)&&(x.copy(u).multiplyScalar(v.y).addScaledVector(f,-p.y).multiplyScalar(D),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-v.x).multiplyScalar(D),o[y].add(x),o[A].add(x),o[C].add(x),c[y].add(g),c[A].add(g),c[C].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let y=0,A=_.length;y<A;++y){let C=_[y],D=C.start,N=C.count;for(let O=D,F=D+N;O<F;O+=3)m(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let T=new B,M=new B,w=new B,S=new B;function R(y){w.fromBufferAttribute(n,y),S.copy(w);let A=o[y];T.copy(A),T.sub(w.multiplyScalar(w.dot(A))).normalize(),M.crossVectors(S,A);let D=M.dot(c[y])<0?-1:1;r.setXYZW(y,T.x,T.y,T.z,D)}for(let y=0,A=_.length;y<A;++y){let C=_[y],D=C.start,N=C.count;for(let O=D,F=D+N;O<F;O+=3)R(t.getX(O+0)),R(t.getX(O+1)),R(t.getX(O+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Fe(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let n=new B,s=new B,r=new B,o=new B,c=new B,l=new B,u=new B,f=new B;if(t)for(let d=0,p=t.count;d<p;d+=3){let v=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);n.fromBufferAttribute(e,v),s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,g),u.subVectors(r,s),f.subVectors(n,s),u.cross(f),o.fromBufferAttribute(i,v),c.fromBufferAttribute(i,x),l.fromBufferAttribute(i,g),o.add(u),c.add(u),l.add(u),i.setXYZ(v,o.x,o.y,o.z),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,p=e.count;d<p;d+=3)n.fromBufferAttribute(e,d+0),s.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),u.subVectors(r,s),f.subVectors(n,s),u.cross(f),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)ai.fromBufferAttribute(t,e),ai.normalize(),t.setXYZ(e,ai.x,ai.y,ai.z)}toNonIndexed(){function t(o,c){let l=o.array,u=o.itemSize,f=o.normalized,d=new l.constructor(c.length*u),p=0,v=0;for(let x=0,g=c.length;x<g;x++){o.isInterleavedBufferAttribute?p=c[x]*o.data.stride+o.offset:p=c[x]*u;for(let m=0;m<u;m++)d[v++]=l[p++]}return new Fe(d,u,f)}if(this.index===null)return Ht("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new a,i=this.index.array,n=this.attributes;for(let o in n){let c=n[o],l=t(c,i);e.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let c=[],l=s[o];for(let u=0,f=l.length;u<f;u++){let d=l[u],p=t(d,i);c.push(p)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,c=r.length;o<c;o++){let l=r[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let l=i[c];t.data.attributes[c]=l.toJSON(t.data)}let n={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let f=0,d=l.length;f<d;f++){let p=l[f];u.push(p.toJSON(t.data))}u.length>0&&(n[c]=u,s=!0)}s&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let l in n){let u=n[l];this.setAttribute(l,u.clone(e))}let s=t.morphAttributes;for(let l in s){let u=[],f=s[l];for(let d=0,p=f.length;d<p;d++)u.push(f[d].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let l=0,u=r.length;l<u;l++){let f=r[l];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Kl=new B,A0=new B,R0=new ee,ji=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Kl.subVectors(i,e).cross(A0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Kl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return i===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||R0.getNormalMatrix(t),n=this.coplanarPoint(Kl).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},C0=0,Cn=class extends cn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:C0++}),this.uuid=Pa(),this.name="",this.type="Material",this.blending=$n,this.side=Hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mu,this.blendDst=Jn,this.blendEquation=Aa,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new xt(0,0,0),this.blendAlpha=0,this.depthFunc=rs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=nf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xo,this.stencilZFail=xo,this.stencilZPass=xo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Ht(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ht(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(s){let r=[];for(let o in s){let c=s[o];delete c.metadata,r.push(c)}return r}if(e){let s=n(t.textures),r=n(t.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new xt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ji().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new dt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new dt().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},wn=new B,Ql=new B,Jr=new B,Kr=new B,ya=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,wn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=wn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(wn.copy(this.origin).addScaledVector(this.direction,e),wn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Ql.copy(t).add(e).multiplyScalar(.5),Jr.copy(e).sub(t).normalize(),Kr.copy(this.origin).sub(Ql);let s=t.distanceTo(e)*.5,r=-this.direction.dot(Jr),o=Kr.dot(this.direction),c=-Kr.dot(Jr),l=Kr.lengthSq(),u=Math.abs(1-r*r),f,d,p,v;if(u>0)if(f=r*c-o,d=r*o-c,v=s*u,f>=0)if(d>=-v)if(d<=v){let x=1/u;f*=x,d*=x,p=f*(f+r*d+2*o)+d*(r*f+d+2*c)+l}else d=s,f=Math.max(0,-(r*d+o)),p=-f*f+d*(d+2*c)+l;else d=-s,f=Math.max(0,-(r*d+o)),p=-f*f+d*(d+2*c)+l;else d<=-v?(f=Math.max(0,-(-r*s+o)),d=f>0?-s:Math.min(Math.max(-s,-c),s),p=-f*f+d*(d+2*c)+l):d<=v?(f=0,d=Math.min(Math.max(-s,-c),s),p=d*(d+2*c)+l):(f=Math.max(0,-(r*s+o)),d=f>0?s:Math.min(Math.max(-s,-c),s),p=-f*f+d*(d+2*c)+l);else d=r>0?-s:s,f=Math.max(0,-(r*d+o)),p=-f*f+d*(d+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,f),n&&n.copy(Ql).addScaledVector(Jr,d),p}intersectSphere(t,e){if(t.radius<0)return null;wn.subVectors(t.center,this.origin);let i=wn.dot(this.direction),n=wn.dot(wn)-i*i,s=t.radius*t.radius;if(n>s)return null;let r=Math.sqrt(s-n),o=i-r,c=i+r;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,s,r,o,c,l=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,d=this.origin;return l>=0?(i=(t.min.x-d.x)*l,n=(t.max.x-d.x)*l):(i=(t.max.x-d.x)*l,n=(t.min.x-d.x)*l),u>=0?(s=(t.min.y-d.y)*u,r=(t.max.y-d.y)*u):(s=(t.max.y-d.y)*u,r=(t.min.y-d.y)*u),i>r||s>n||((s>i||isNaN(i))&&(i=s),(r<n||isNaN(n))&&(n=r),f>=0?(o=(t.min.z-d.z)*f,c=(t.max.z-d.z)*f):(o=(t.max.z-d.z)*f,c=(t.min.z-d.z)*f),i>c||o>n)||((o>i||i!==i)&&(i=o),(c<n||n!==n)&&(n=c),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,wn)!==null}intersectTriangle(t,e,i,n,s){let r=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,f=t.x-r.x,d=t.y-r.y,p=t.z-r.z,v=e.x-r.x,x=e.y-r.y,g=e.z-r.z,m=i.x-r.x,_=i.y-r.y,T=i.z-r.z,M=Math.abs(c),w=Math.abs(l),S=Math.abs(u),R,y,A,C,D,N,O,F,H,Y,Z,ct;if(M>=w&&M>=S?(A=c,N=f,H=v,ct=m,c>=0?(R=l,y=u,C=d,D=p,O=x,F=g,Y=_,Z=T):(R=u,y=l,C=p,D=d,O=g,F=x,Y=T,Z=_)):w>=S?(A=l,N=d,H=x,ct=_,l>=0?(R=u,y=c,C=p,D=f,O=g,F=v,Y=T,Z=m):(R=c,y=u,C=f,D=p,O=v,F=g,Y=m,Z=T)):(A=u,N=p,H=g,ct=T,u>=0?(R=c,y=l,C=f,D=d,O=v,F=x,Y=m,Z=_):(R=l,y=c,C=d,D=f,O=x,F=v,Y=_,Z=m)),A===0)return null;let tt=R/A,at=y/A,rt=1/A,Ut=C-tt*N,Rt=D-at*N,be=O-tt*H,re=F-at*H,ve=Y-tt*ct,nt=Z-at*ct,ot=ve*re-nt*be,_t=Ut*nt-Rt*ve,Yt=be*Rt-re*Ut;if(n){if(ot<0||_t<0||Yt<0)return null}else if((ot<0||_t<0||Yt<0)&&(ot>0||_t>0||Yt>0))return null;let At=ot+_t+Yt;if(At===0)return null;let $t=rt*(ot*N+_t*H+Yt*ct);return(At>0?$t<0:$t>0)?null:this.at($t/At,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ki=class extends Cn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pi,this.combine=Su,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},od=new te,ma=new ya,Qr=new un,cd=new B,to=new B,eo=new B,io=new B,tu=new B,no=new B,ld=new B,ao=new B,Qt=class extends xi{constructor(t=new ge,e=new ki){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,s=i.morphAttributes.position,r=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let o=this.morphTargetInfluences;if(s&&o){no.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let u=o[c],f=s[c];u!==0&&(tu.fromBufferAttribute(f,t),r?no.addScaledVector(tu,u):no.addScaledVector(tu.sub(e),u))}e.add(no)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Qr.copy(i.boundingSphere),Qr.applyMatrix4(s),ma.copy(t.ray).recast(t.near),!(Qr.containsPoint(ma.origin)===!1&&(ma.intersectSphere(Qr,cd)===null||ma.origin.distanceToSquared(cd)>(t.far-t.near)**2))&&(od.copy(s).invert(),ma.copy(t.ray).applyMatrix4(od),!(i.boundingBox!==null&&ma.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ma)))}_computeIntersections(t,e,i){let n,s=this.geometry,r=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,u=s.attributes.uv1,f=s.attributes.normal,d=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(r))for(let v=0,x=d.length;v<x;v++){let g=d[v],m=r[g.materialIndex],_=Math.max(g.start,p.start),T=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let M=_,w=T;M<w;M+=3){let S=o.getX(M),R=o.getX(M+1),y=o.getX(M+2);n=so(this,m,t,i,l,u,f,S,R,y),n&&(n.faceIndex=Math.floor(M/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let v=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=v,m=x;g<m;g+=3){let _=o.getX(g),T=o.getX(g+1),M=o.getX(g+2);n=so(this,r,t,i,l,u,f,_,T,M),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}else if(c!==void 0)if(Array.isArray(r))for(let v=0,x=d.length;v<x;v++){let g=d[v],m=r[g.materialIndex],_=Math.max(g.start,p.start),T=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let M=_,w=T;M<w;M+=3){let S=M,R=M+1,y=M+2;n=so(this,m,t,i,l,u,f,S,R,y),n&&(n.faceIndex=Math.floor(M/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let v=Math.max(0,p.start),x=Math.min(c.count,p.start+p.count);for(let g=v,m=x;g<m;g+=3){let _=g,T=g+1,M=g+2;n=so(this,r,t,i,l,u,f,_,T,M),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}}};Os=new pe,ud=new pe,hd=new pe,I0=new pe,dd=new te,ro=new B,eu=new un,fd=new te,iu=new ya,hs=class extends Qt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=cu,this.bindMatrix=new te,this.bindMatrixInverse=new te,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Rn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,ro),this.boundingBox.expandByPoint(ro)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new un),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,ro),this.boundingSphere.expandByPoint(ro)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),eu.copy(this.boundingSphere),eu.applyMatrix4(n),t.ray.intersectsSphere(eu)!==!1&&(fd.copy(n).invert(),iu.copy(t.ray).applyMatrix4(fd),!(this.boundingBox!==null&&iu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,iu)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new pe,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===cu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Kd?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ht("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;ud.fromBufferAttribute(n.attributes.skinIndex,t),hd.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(Os.copy(e),e.set(0,0,0,0)):(Os.set(...e,1),e.set(0,0,0)),Os.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let r=hd.getComponent(s);if(r!==0){let o=ud.getComponent(s);dd.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),e.addScaledVector(I0.copy(Os).applyMatrix4(dd),r)}}return e.isVector4&&(e.w=Os.w),e.applyMatrix4(this.bindMatrixInverse)}},ba=class extends xi{constructor(){super(),this.isBone=!0,this.type="Bone"}},_a=class extends vi{constructor(t=null,e=1,i=1,n,s,r,o,c,l=ri,u=ri,f,d){super(null,r,o,c,l,u,n,s,f,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pd=new te,L0=new te,ds=class a{constructor(t=[],e=[]){this.uuid=Pa(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ht("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new te)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new te;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let s=0,r=t.length;s<r;s++){let o=t[s]?t[s].matrixWorld:L0;pd.multiplyMatrices(o,e[s]),pd.toArray(i,s*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new a(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new _a(e,t,t,_i,Vi);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let s=t.bones[i],r=e[s];r===void 0&&(Ht("Skeleton: No bone found with UUID:",s),r=new ba),this.bones.push(r),this.boneInverses.push(new te().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,s=e.length;n<s;n++){let r=e[n];t.bones.push(r.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},Wn=class extends Fe{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ga=new un,D0=new dt(.5,.5),oo=new B,Js=class{constructor(t=new ji,e=new ji,i=new ji,n=new ji,s=new ji,r=new ji){this.planes=[t,e,i,n,s,r]}set(t,e,i,n,s,r){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(s),o[5].copy(r),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=$i,i=!1){let n=this.planes,s=t.elements,r=s[0],o=s[1],c=s[2],l=s[3],u=s[4],f=s[5],d=s[6],p=s[7],v=s[8],x=s[9],g=s[10],m=s[11],_=s[12],T=s[13],M=s[14],w=s[15];if(n[0].setComponents(l-r,p-u,m-v,w-_).normalize(),n[1].setComponents(l+r,p+u,m+v,w+_).normalize(),n[2].setComponents(l+o,p+f,m+x,w+T).normalize(),n[3].setComponents(l-o,p-f,m-x,w-T).normalize(),i)n[4].setComponents(c,d,g,M).normalize(),n[5].setComponents(l-c,p-d,m-g,w-M).normalize();else if(n[4].setComponents(l-c,p-d,m-g,w-M).normalize(),e===$i)n[5].setComponents(l+c,p+d,m+g,w+M).normalize();else if(e===qs)n[5].setComponents(c,d,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ga.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ga.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ga)}intersectsSprite(t){ga.center.set(0,0,0);let e=D0.distanceTo(t.center);return ga.radius=.7071067811865476+e,ga.applyMatrix4(t.matrixWorld),this.intersectsSphere(ga)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(oo.x=n.normal.x>0?t.max.x:t.min.x,oo.y=n.normal.y>0?t.max.y:t.min.y,oo.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(oo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},fs=class extends Cn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new xt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Lo=new B,Do=new B,md=new te,Bs=new ya,co=new un,nu=new B,gd=new B,No=class extends xi{constructor(t=new ge,e=new fs){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,s=e.count;n<s;n++)Lo.fromBufferAttribute(e,n-1),Do.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=Lo.distanceTo(Do);t.setAttribute("lineDistance",new Gt(i,1))}else Ht("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,s=t.params.Line.threshold,r=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),co.copy(i.boundingSphere),co.applyMatrix4(n),co.radius+=s,t.ray.intersectsSphere(co)===!1)return;md.copy(n).invert(),Bs.copy(t.ray).applyMatrix4(md);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,u=i.index,d=i.attributes.position;if(u!==null){let p=Math.max(0,r.start),v=Math.min(u.count,r.start+r.count);for(let x=p,g=v-1;x<g;x+=l){let m=u.getX(x),_=u.getX(x+1),T=lo(this,t,Bs,c,m,_,x);T&&e.push(T)}if(this.isLineLoop){let x=u.getX(v-1),g=u.getX(p),m=lo(this,t,Bs,c,x,g,v-1);m&&e.push(m)}}else{let p=Math.max(0,r.start),v=Math.min(d.count,r.start+r.count);for(let x=p,g=v-1;x<g;x+=l){let m=lo(this,t,Bs,c,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){let x=lo(this,t,Bs,c,v-1,p,v-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};vd=new B,xd=new B,Ks=class extends No{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,s=e.count;n<s;n+=2)vd.fromBufferAttribute(e,n),xd.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+vd.distanceTo(xd);t.setAttribute("lineDistance",new Gt(i,1))}else Ht("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Uo=class extends Cn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new xt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},yd=new te,fu=new ya,uo=new un,ho=new B,Qs=class extends xi{constructor(t=new ge,e=new Uo){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,s=t.params.Points.threshold,r=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),uo.copy(i.boundingSphere),uo.applyMatrix4(n),uo.radius+=s,t.ray.intersectsSphere(uo)===!1)return;yd.copy(n).invert(),fu.copy(t.ray).applyMatrix4(yd);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,f=i.attributes.position;if(l!==null){let d=Math.max(0,r.start),p=Math.min(l.count,r.start+r.count);for(let v=d,x=p;v<x;v++){let g=l.getX(v);ho.fromBufferAttribute(f,g),bd(ho,g,c,n,t,e,this)}}else{let d=Math.max(0,r.start),p=Math.min(f.count,r.start+r.count);for(let v=d,x=p;v<x;v++)ho.fromBufferAttribute(f,v),bd(ho,v,c,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};tr=class extends vi{constructor(t=[],e=Kn,i,n,s,r,o,c,l,u){super(t,e,i,n,s,r,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},wi=class extends vi{constructor(t,e,i,n,s,r,o,c,l){super(t,e,i,n,s,r,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},qn=class extends vi{constructor(t,e,i=Qi,n,s,r,o=ri,c=ri,l,u=on,f=1){if(u!==on&&u!==Qn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:f};super(d,n,s,r,o,c,u,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ls(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Fo=class extends qn{constructor(t,e=Qi,i=Kn,n,s,r=ri,o=ri,c,l=on){let u={width:t,height:t,depth:1},f=[u,u,u,u,u,u];super(t,t,e,i,n,s,r,o,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},er=class extends vi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},oi=class a extends ge{constructor(t=1,e=1,i=1,n=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:s,depthSegments:r};let o=this;n=Math.floor(n),s=Math.floor(s),r=Math.floor(r);let c=[],l=[],u=[],f=[],d=0,p=0;v("z","y","x",-1,-1,i,e,t,r,s,0),v("z","y","x",1,-1,i,e,-t,r,s,1),v("x","z","y",1,1,t,i,e,n,r,2),v("x","z","y",1,-1,t,i,-e,n,r,3),v("x","y","z",1,-1,t,e,i,n,s,4),v("x","y","z",-1,-1,t,e,-i,n,s,5),this.setIndex(c),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(f,2));function v(x,g,m,_,T,M,w,S,R,y,A){let C=M/R,D=w/y,N=M/2,O=w/2,F=S/2,H=R+1,Y=y+1,Z=0,ct=0,tt=new B;for(let at=0;at<Y;at++){let rt=at*D-O;for(let Ut=0;Ut<H;Ut++){let Rt=Ut*C-N;tt[x]=Rt*_,tt[g]=rt*T,tt[m]=F,l.push(tt.x,tt.y,tt.z),tt[x]=0,tt[g]=0,tt[m]=S>0?1:-1,u.push(tt.x,tt.y,tt.z),f.push(Ut/R),f.push(1-at/y),Z+=1}}for(let at=0;at<y;at++)for(let rt=0;rt<R;rt++){let Ut=d+rt+H*at,Rt=d+rt+H*(at+1),be=d+(rt+1)+H*(at+1),re=d+(rt+1)+H*at;c.push(Ut,Rt,re),c.push(Rt,be,re),ct+=6}o.addGroup(p,ct,A),p+=ct,d+=Z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ps=class a extends ge{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let s=[],r=[],o=[],c=[],l=new B,u=new dt;r.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let f=0,d=3;f<=e;f++,d+=3){let p=i+f/e*n;l.x=t*Math.cos(p),l.y=t*Math.sin(p),r.push(l.x,l.y,l.z),o.push(0,0,1),u.x=(r[d]/t+1)/2,u.y=(r[d+1]/t+1)/2,c.push(u.x,u.y)}for(let f=1;f<=e;f++)s.push(f,f+1,0);this.setIndex(s),this.setAttribute("position",new Gt(r,3)),this.setAttribute("normal",new Gt(o,3)),this.setAttribute("uv",new Gt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.segments,t.thetaStart,t.thetaLength)}},qe=class a extends ge{constructor(t=1,e=1,i=1,n=32,s=1,r=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:c};let l=this;n=Math.floor(n),s=Math.floor(s);let u=[],f=[],d=[],p=[],v=0,x=[],g=i/2,m=0;_(),r===!1&&(t>0&&T(!0),e>0&&T(!1)),this.setIndex(u),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(d,3)),this.setAttribute("uv",new Gt(p,2));function _(){let M=new B,w=new B,S=0,R=(e-t)/i;for(let y=0;y<=s;y++){let A=[],C=y/s,D=C*(e-t)+t;for(let N=0;N<=n;N++){let O=N/n,F=O*c+o,H=Math.sin(F),Y=Math.cos(F);w.x=D*H,w.y=-C*i+g,w.z=D*Y,f.push(w.x,w.y,w.z),M.set(H,R,Y).normalize(),d.push(M.x,M.y,M.z),p.push(O,1-C),A.push(v++)}x.push(A)}for(let y=0;y<n;y++)for(let A=0;A<s;A++){let C=x[A][y],D=x[A+1][y],N=x[A+1][y+1],O=x[A][y+1];(t>0||A!==0)&&(u.push(C,D,O),S+=3),(e>0||A!==s-1)&&(u.push(D,N,O),S+=3)}l.addGroup(m,S,0),m+=S}function T(M){let w=v,S=new dt,R=new B,y=0,A=M===!0?t:e,C=M===!0?1:-1;for(let N=1;N<=n;N++)f.push(0,g*C,0),d.push(0,C,0),p.push(.5,.5),v++;let D=v;for(let N=0;N<=n;N++){let F=N/n*c+o,H=Math.cos(F),Y=Math.sin(F);R.x=A*Y,R.y=g*C,R.z=A*H,f.push(R.x,R.y,R.z),d.push(0,C,0),S.x=H*.5+.5,S.y=Y*.5*C+.5,p.push(S.x,S.y),v++}for(let N=0;N<n;N++){let O=w+N,F=D+N;M===!0?u.push(F,F+1,O):u.push(F+1,F,O),y+=3}l.addGroup(m,y,M===!0?1:2),m+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},yi=class a extends qe{constructor(t=1,e=1,i=32,n=1,s=!1,r=0,o=Math.PI*2){super(0,t,e,i,n,s,r,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:s,thetaStart:r,thetaLength:o}}static fromJSON(t){return new a(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Oo=class a extends ge{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let s=[],r=[];o(n),l(i),u(),this.setAttribute("position",new Gt(s,3)),this.setAttribute("normal",new Gt(s.slice(),3)),this.setAttribute("uv",new Gt(r,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let T=new B,M=new B,w=new B;for(let S=0;S<e.length;S+=3)p(e[S+0],T),p(e[S+1],M),p(e[S+2],w),c(T,M,w,_)}function c(_,T,M,w){let S=w+1,R=[];for(let y=0;y<=S;y++){R[y]=[];let A=_.clone().lerp(M,y/S),C=T.clone().lerp(M,y/S),D=S-y;for(let N=0;N<=D;N++)N===0&&y===S?R[y][N]=A:R[y][N]=A.clone().lerp(C,N/D)}for(let y=0;y<S;y++)for(let A=0;A<2*(S-y)-1;A++){let C=Math.floor(A/2);A%2===0?(d(R[y][C+1]),d(R[y+1][C]),d(R[y][C])):(d(R[y][C+1]),d(R[y+1][C+1]),d(R[y+1][C]))}}function l(_){let T=new B;for(let M=0;M<s.length;M+=3)T.x=s[M+0],T.y=s[M+1],T.z=s[M+2],T.normalize().multiplyScalar(_),s[M+0]=T.x,s[M+1]=T.y,s[M+2]=T.z}function u(){let _=new B;for(let T=0;T<s.length;T+=3){_.x=s[T+0],_.y=s[T+1],_.z=s[T+2];let M=g(_)/2/Math.PI+.5,w=m(_)/Math.PI+.5;r.push(M,1-w)}v(),f()}function f(){for(let _=0;_<r.length;_+=6){let T=r[_+0],M=r[_+2],w=r[_+4],S=Math.max(T,M,w),R=Math.min(T,M,w);S>.9&&R<.1&&(T<.2&&(r[_+0]+=1),M<.2&&(r[_+2]+=1),w<.2&&(r[_+4]+=1))}}function d(_){s.push(_.x,_.y,_.z)}function p(_,T){let M=_*3;T.x=t[M+0],T.y=t[M+1],T.z=t[M+2]}function v(){let _=new B,T=new B,M=new B,w=new B,S=new dt,R=new dt,y=new dt;for(let A=0,C=0;A<s.length;A+=9,C+=6){_.set(s[A+0],s[A+1],s[A+2]),T.set(s[A+3],s[A+4],s[A+5]),M.set(s[A+6],s[A+7],s[A+8]),S.set(r[C+0],r[C+1]),R.set(r[C+2],r[C+3]),y.set(r[C+4],r[C+5]),w.copy(_).add(T).add(M).divideScalar(3);let D=g(w);x(S,C+0,_,D),x(R,C+2,T,D),x(y,C+4,M,D)}}function x(_,T,M,w){w<0&&_.x===1&&(r[T]=_.x-1),M.x===0&&M.z===0&&(r[T]=w/2/Math.PI+.5)}function g(_){return Math.atan2(_.z,-_.x)}function m(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.vertices,t.indices,t.radius,t.detail)}},Ii=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ht("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),s=0;e.push(0);for(let r=1;r<=t;r++)i=this.getPoint(r/t),s+=i.distanceTo(n),e.push(s),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,s=i.length,r;e?r=e:r=t*i[s-1];let o=0,c=s-1,l;for(;o<=c;)if(n=Math.floor(o+(c-o)/2),l=i[n]-r,l<0)o=n+1;else if(l>0)c=n-1;else{c=n;break}if(n=c,i[n]===r)return n/(s-1);let u=i[n],d=i[n+1]-u,p=(r-u)/d;return(n+p)/(s-1)}getTangent(t,e){let n=t-1e-4,s=t+1e-4;n<0&&(n=0),s>1&&(s=1);let r=this.getPoint(n),o=this.getPoint(s),c=e||(r.isVector2?new dt:new B);return c.copy(o).sub(r).normalize(),c}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new B,n=[],s=[],r=[],o=new B,c=new te;for(let p=0;p<=t;p++){let v=p/t;n[p]=this.getTangentAt(v,new B)}s[0]=new B,r[0]=new B;let l=Number.MAX_VALUE,u=Math.abs(n[0].x),f=Math.abs(n[0].y),d=Math.abs(n[0].z);u<=l&&(l=u,i.set(1,0,0)),f<=l&&(l=f,i.set(0,1,0)),d<=l&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),s[0].crossVectors(n[0],o),r[0].crossVectors(n[0],s[0]);for(let p=1;p<=t;p++){if(s[p]=s[p-1].clone(),r[p]=r[p-1].clone(),o.crossVectors(n[p-1],n[p]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(fe(n[p-1].dot(n[p]),-1,1));s[p].applyMatrix4(c.makeRotationAxis(o,v))}r[p].crossVectors(n[p],s[p])}if(e===!0){let p=Math.acos(fe(s[0].dot(s[t]),-1,1));p/=t,n[0].dot(o.crossVectors(s[0],s[t]))>0&&(p=-p);for(let v=1;v<=t;v++)s[v].applyMatrix4(c.makeRotationAxis(n[v],p*v)),r[v].crossVectors(n[v],s[v])}return{tangents:n,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ms=class extends Ii{constructor(t=0,e=0,i=1,n=1,s=0,r=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new dt){let i=e,n=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=n;for(;s>n;)s-=n;s<Number.EPSILON&&(r?s=0:s=n),this.aClockwise===!0&&!r&&(s===n?s=-n:s=s-n);let o=this.aStartAngle+t*s,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),d=c-this.aX,p=l-this.aY;c=d*u-p*f+this.aX,l=d*f+p*u+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Bo=class extends ms{constructor(t,e,i,n,s,r){super(t,e,i,i,n,s,r),this.isArcCurve=!0,this.type="ArcCurve"}};_d=new B,Md=new B,au=new Vu,su=new Vu,ru=new Vu,Xn=class extends Ii{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new B){let i=e,n=this.points,s=n.length,r=(s-(this.closed?0:1))*t,o=Math.floor(r),c=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:c===0&&o===s-1&&(o=s-2,c=1);let l,u;this.closed||o>0?l=n[(o-1)%s]:(Md.subVectors(n[0],n[1]).add(n[0]),l=Md);let f=n[o%s],d=n[(o+1)%s];if(this.closed||o+2<s?u=n[(o+2)%s]:(_d.subVectors(n[s-1],n[s-2]).add(n[s-1]),u=_d),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,v=Math.pow(l.distanceToSquared(f),p),x=Math.pow(f.distanceToSquared(d),p),g=Math.pow(d.distanceToSquared(u),p);x<1e-4&&(x=1),v<1e-4&&(v=x),g<1e-4&&(g=x),au.initNonuniformCatmullRom(l.x,f.x,d.x,u.x,v,x,g),su.initNonuniformCatmullRom(l.y,f.y,d.y,u.y,v,x,g),ru.initNonuniformCatmullRom(l.z,f.z,d.z,u.z,v,x,g)}else this.curveType==="catmullrom"&&(au.initCatmullRom(l.x,f.x,d.x,u.x,this.tension),su.initCatmullRom(l.y,f.y,d.y,u.y,this.tension),ru.initCatmullRom(l.z,f.z,d.z,u.z,this.tension));return i.set(au.calc(c),su.calc(c),ru.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new B().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};ir=class extends Ii{constructor(t=new dt,e=new dt,i=new dt,n=new dt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new dt){let i=e,n=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(Hs(t,n.x,s.x,r.x,o.x),Hs(t,n.y,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},zo=class extends Ii{constructor(t=new B,e=new B,i=new B,n=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new B){let i=e,n=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(Hs(t,n.x,s.x,r.x,o.x),Hs(t,n.y,s.y,r.y,o.y),Hs(t,n.z,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},nr=class extends Ii{constructor(t=new dt,e=new dt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new dt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new dt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ko=class extends Ii{constructor(t=new B,e=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new B){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new B){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ar=class extends Ii{constructor(t=new dt,e=new dt,i=new dt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new dt){let i=e,n=this.v0,s=this.v1,r=this.v2;return i.set(ks(t,n.x,s.x,r.x),ks(t,n.y,s.y,r.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},sr=class extends Ii{constructor(t=new B,e=new B,i=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new B){let i=e,n=this.v0,s=this.v1,r=this.v2;return i.set(ks(t,n.x,s.x,r.x),ks(t,n.y,s.y,r.y),ks(t,n.z,s.z,r.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},rr=class extends Ii{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new dt){let i=e,n=this.points,s=(n.length-1)*t,r=Math.floor(s),o=s-r,c=n[r===0?r:r-1],l=n[r],u=n[r>n.length-2?n.length-1:r+1],f=n[r>n.length-3?n.length-1:r+2];return i.set(Sd(o,c.x,l.x,u.x,f.x),Sd(o,c.y,l.y,u.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new dt().fromArray(n))}return this}},Ho=Object.freeze({__proto__:null,ArcCurve:Bo,CatmullRomCurve3:Xn,CubicBezierCurve:ir,CubicBezierCurve3:zo,EllipseCurve:ms,LineCurve:nr,LineCurve3:ko,QuadraticBezierCurve:ar,QuadraticBezierCurve3:sr,SplineCurve:rr}),Vo=class extends Ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ho[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),s=0;for(;s<n.length;){if(n[s]>=i){let r=n[s]-i,o=this.curves[s],c=o.getLength(),l=c===0?0:1-r/c;return o.getPointAt(l,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,s=this.curves;n<s.length;n++){let r=s[n],o=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,c=r.getPoints(o);for(let l=0;l<c.length;l++){let u=c[l];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new Ho[n.type]().fromJSON(n))}return this}},or=class extends Vo{constructor(t){super(),this.type="Path",this.currentPoint=new dt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new nr(this.currentPoint.clone(),new dt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let s=new ar(this.currentPoint.clone(),new dt(t,e),new dt(i,n));return this.curves.push(s),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,s,r){let o=new ir(this.currentPoint.clone(),new dt(t,e),new dt(i,n),new dt(s,r));return this.curves.push(o),this.currentPoint.set(s,r),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new rr(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,s,r){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,i,n,s,r),this}absarc(t,e,i,n,s,r){return this.absellipse(t,e,i,i,n,s,r),this}ellipse(t,e,i,n,s,r,o,c){let l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,i,n,s,r,o,c),this}absellipse(t,e,i,n,s,r,o,c){let l=new ms(t,e,i,n,s,r,o,c);if(this.curves.length>0){let f=l.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(l);let u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},gs=class extends or{constructor(t){super(t),this.uuid=Pa(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new or().fromJSON(n))}return this}};gu=class{static triangulate(t,e,i=2){return H0(t,e,i)}},va=class a{static area(t){let e=t.length,i=0;for(let n=e-1,s=0;s<e;n=s++)i+=t[n].x*t[s].y-t[s].x*t[n].y;return i*.5}static isClockWise(t){return a.area(t)<0}static triangulateShape(t,e){let i=[],n=[],s=[];Td(t),wd(i,t);let r=t.length;e.forEach(Td);for(let c=0;c<e.length;c++)n.push(r),r+=e[c].length,wd(i,e[c]);let o=gu.triangulate(i,n);for(let c=0;c<o.length;c+=3)s.push(o.slice(c,c+3));return s}};hr=class a extends ge{constructor(t=new gs([new dt(.5,.5),new dt(-.5,.5),new dt(-.5,-.5),new dt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,n=[],s=[];for(let o=0,c=t.length;o<c;o++){let l=t[o];r(l)}this.setAttribute("position",new Gt(n,3)),this.setAttribute("uv",new Gt(s,2)),this.computeVertexNormals();function r(o){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,v=e.bevelSize!==void 0?e.bevelSize:p-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,_=e.UVGenerator!==void 0?e.UVGenerator:am,T,M=!1,w,S,R,y;if(m){T=m.getSpacedPoints(u),M=!0,d=!1;let it=m.isCatmullRomCurve3?m.closed:!1;w=m.computeFrenetFrames(u,it),S=new B,R=new B,y=new B}d||(g=0,p=0,v=0,x=0);let A=o.extractPoints(l),C=A.shape,D=A.holes;if(!va.isClockWise(C)){C=C.reverse();for(let it=0,ft=D.length;it<ft;it++){let pt=D[it];va.isClockWise(pt)&&(D[it]=pt.reverse())}}function O(it){let pt=10000000000000001e-36,mt=it[0];for(let bt=1;bt<=it.length;bt++){let kt=bt%it.length,zt=it[kt],Jt=zt.x-mt.x,ie=zt.y-mt.y,G=Jt*Jt+ie*ie,Me=Math.max(Math.abs(zt.x),Math.abs(zt.y),Math.abs(mt.x),Math.abs(mt.y)),le=pt*Me*Me;if(G<=le){it.splice(kt,1),bt--;continue}mt=zt}}O(C),D.forEach(O);let F=D.length,H=C;for(let it=0;it<F;it++){let ft=D[it];C=C.concat(ft)}function Y(it,ft,pt){return ft||Kt("ExtrudeGeometry: vec does not exist"),it.clone().addScaledVector(ft,pt)}let Z=C.length;function ct(it,ft,pt){let mt,bt,kt,zt=it.x-ft.x,Jt=it.y-ft.y,ie=pt.x-it.x,G=pt.y-it.y,Me=zt*zt+Jt*Jt,le=zt*G-Jt*ie;if(Math.abs(le)>Number.EPSILON){let U=Math.sqrt(Me),P=Math.sqrt(ie*ie+G*G),b=ft.x-Jt/U,h=ft.y+zt/U,E=pt.x-G/P,L=pt.y+ie/P,k=((E-b)*G-(L-h)*ie)/(zt*G-Jt*ie);mt=b+zt*k-it.x,bt=h+Jt*k-it.y;let z=mt*mt+bt*bt;if(z<=2)return new dt(mt,bt);kt=Math.sqrt(z/2)}else{let U=!1;zt>Number.EPSILON?ie>Number.EPSILON&&(U=!0):zt<-Number.EPSILON?ie<-Number.EPSILON&&(U=!0):Math.sign(Jt)===Math.sign(G)&&(U=!0),U?(mt=-Jt,bt=zt,kt=Math.sqrt(Me)):(mt=zt,bt=Jt,kt=Math.sqrt(Me/2))}return new dt(mt/kt,bt/kt)}let tt=[];for(let it=0,ft=H.length,pt=ft-1,mt=it+1;it<ft;it++,pt++,mt++)pt===ft&&(pt=0),mt===ft&&(mt=0),tt[it]=ct(H[it],H[pt],H[mt]);let at=[],rt,Ut=tt.concat();for(let it=0,ft=F;it<ft;it++){let pt=D[it];rt=[];for(let mt=0,bt=pt.length,kt=bt-1,zt=mt+1;mt<bt;mt++,kt++,zt++)kt===bt&&(kt=0),zt===bt&&(zt=0),rt[mt]=ct(pt[mt],pt[kt],pt[zt]);at.push(rt),Ut=Ut.concat(rt)}let Rt;if(g===0)Rt=va.triangulateShape(H,D);else{let it=[],ft=[];for(let pt=0;pt<g;pt++){let mt=pt/g,bt=p*Math.cos(mt*Math.PI/2),kt=v*Math.sin(mt*Math.PI/2)+x;for(let zt=0,Jt=H.length;zt<Jt;zt++){let ie=Y(H[zt],tt[zt],kt);_t(ie.x,ie.y,-bt),mt===0&&it.push(ie)}for(let zt=0,Jt=F;zt<Jt;zt++){let ie=D[zt];rt=at[zt];let G=[];for(let Me=0,le=ie.length;Me<le;Me++){let U=Y(ie[Me],rt[Me],kt);_t(U.x,U.y,-bt),mt===0&&G.push(U)}mt===0&&ft.push(G)}}Rt=va.triangulateShape(it,ft)}let be=Rt.length,re=v+x;for(let it=0;it<Z;it++){let ft=d?Y(C[it],Ut[it],re):C[it];M?(R.copy(w.normals[0]).multiplyScalar(ft.x),S.copy(w.binormals[0]).multiplyScalar(ft.y),y.copy(T[0]).add(R).add(S),_t(y.x,y.y,y.z)):_t(ft.x,ft.y,0)}for(let it=1;it<=u;it++)for(let ft=0;ft<Z;ft++){let pt=d?Y(C[ft],Ut[ft],re):C[ft];M?(R.copy(w.normals[it]).multiplyScalar(pt.x),S.copy(w.binormals[it]).multiplyScalar(pt.y),y.copy(T[it]).add(R).add(S),_t(y.x,y.y,y.z)):_t(pt.x,pt.y,f/u*it)}for(let it=g-1;it>=0;it--){let ft=it/g,pt=p*Math.cos(ft*Math.PI/2),mt=v*Math.sin(ft*Math.PI/2)+x;for(let bt=0,kt=H.length;bt<kt;bt++){let zt=Y(H[bt],tt[bt],mt);_t(zt.x,zt.y,f+pt)}for(let bt=0,kt=D.length;bt<kt;bt++){let zt=D[bt];rt=at[bt];for(let Jt=0,ie=zt.length;Jt<ie;Jt++){let G=Y(zt[Jt],rt[Jt],mt);M?_t(G.x,G.y+T[u-1].y,T[u-1].x+pt):_t(G.x,G.y,f+pt)}}}ve(),nt();function ve(){let it=n.length/3;if(d){let ft=0,pt=Z*ft;for(let mt=0;mt<be;mt++){let bt=Rt[mt];Yt(bt[2]+pt,bt[1]+pt,bt[0]+pt)}ft=u+g*2,pt=Z*ft;for(let mt=0;mt<be;mt++){let bt=Rt[mt];Yt(bt[0]+pt,bt[1]+pt,bt[2]+pt)}}else{for(let ft=0;ft<be;ft++){let pt=Rt[ft];Yt(pt[2],pt[1],pt[0])}for(let ft=0;ft<be;ft++){let pt=Rt[ft];Yt(pt[0]+Z*u,pt[1]+Z*u,pt[2]+Z*u)}}i.addGroup(it,n.length/3-it,0)}function nt(){let it=n.length/3,ft=0;ot(H,ft),ft+=H.length;for(let pt=0,mt=D.length;pt<mt;pt++){let bt=D[pt];ot(bt,ft),ft+=bt.length}i.addGroup(it,n.length/3-it,1)}function ot(it,ft){let pt=it.length;for(;--pt>=0;){let mt=pt,bt=pt-1;bt<0&&(bt=it.length-1);for(let kt=0,zt=u+g*2;kt<zt;kt++){let Jt=Z*kt,ie=Z*(kt+1),G=ft+mt+Jt,Me=ft+bt+Jt,le=ft+bt+ie,U=ft+mt+ie;At(G,Me,le,U)}}}function _t(it,ft,pt){c.push(it),c.push(ft),c.push(pt)}function Yt(it,ft,pt){$t(it),$t(ft),$t(pt);let mt=n.length/3,bt=_.generateTopUV(i,n,mt-3,mt-2,mt-1);Se(bt[0]),Se(bt[1]),Se(bt[2])}function At(it,ft,pt,mt){$t(it),$t(ft),$t(mt),$t(ft),$t(pt),$t(mt);let bt=n.length/3,kt=_.generateSideWallUV(i,n,bt-6,bt-3,bt-2,bt-1);Se(kt[0]),Se(kt[1]),Se(kt[3]),Se(kt[1]),Se(kt[2]),Se(kt[3])}function $t(it){n.push(c[it*3+0]),n.push(c[it*3+1]),n.push(c[it*3+2])}function Se(it){s.push(it.x),s.push(it.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return sm(e,i,t)}static fromJSON(t,e){let i=[];for(let s=0,r=t.shapes.length;s<r;s++){let o=e[t.shapes[s]];i.push(o)}let n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new Ho[n.type]().fromJSON(n)),new a(i,t.options)}},am={generateTopUV:function(a,t,e,i,n){let s=t[e*3],r=t[e*3+1],o=t[i*3],c=t[i*3+1],l=t[n*3],u=t[n*3+1];return[new dt(s,r),new dt(o,c),new dt(l,u)]},generateSideWallUV:function(a,t,e,i,n,s){let r=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[i*3],u=t[i*3+1],f=t[i*3+2],d=t[n*3],p=t[n*3+1],v=t[n*3+2],x=t[s*3],g=t[s*3+1],m=t[s*3+2];return Math.abs(o-u)<Math.abs(r-l)?[new dt(r,1-c),new dt(l,1-f),new dt(d,1-v),new dt(x,1-m)]:[new dt(o,1-c),new dt(u,1-f),new dt(p,1-v),new dt(g,1-m)]}};Sa=class a extends Oo{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new a(t.radius,t.detail)}},dr=class a extends ge{constructor(t=[new dt(0,-.5),new dt(.5,0),new dt(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=fe(n,0,Math.PI*2);let s=[],r=[],o=[],c=[],l=[],u=1/e,f=new B,d=new dt,p=new B,v=new B,x=new B,g=0,m=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:g=t[_+1].x-t[_].x,m=t[_+1].y-t[_].y,p.x=m*1,p.y=-g,p.z=m*0,x.copy(p),p.normalize(),c.push(p.x,p.y,p.z);break;case t.length-1:c.push(x.x,x.y,x.z);break;default:g=t[_+1].x-t[_].x,m=t[_+1].y-t[_].y,p.x=m*1,p.y=-g,p.z=m*0,v.copy(p),p.x+=x.x,p.y+=x.y,p.z+=x.z,p.normalize(),c.push(p.x,p.y,p.z),x.copy(v)}for(let _=0;_<=e;_++){let T=i+_*u*n,M=Math.sin(T),w=Math.cos(T);for(let S=0;S<=t.length-1;S++){f.x=t[S].x*M,f.y=t[S].y,f.z=t[S].x*w,r.push(f.x,f.y,f.z),d.x=_/e,d.y=S/(t.length-1),o.push(d.x,d.y);let R=c[3*S+0]*M,y=c[3*S+1],A=c[3*S+0]*w;l.push(R,y,A)}}for(let _=0;_<e;_++)for(let T=0;T<t.length-1;T++){let M=T+_*t.length,w=M,S=M+t.length,R=M+t.length+1,y=M+1;s.push(w,S,y),s.push(R,y,S)}this.setIndex(s),this.setAttribute("position",new Gt(r,3)),this.setAttribute("uv",new Gt(o,2)),this.setAttribute("normal",new Gt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.points,t.segments,t.phiStart,t.phiLength)}},$e=class a extends ge{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let s=t/2,r=e/2,o=Math.floor(i),c=Math.floor(n),l=o+1,u=c+1,f=t/o,d=e/c,p=[],v=[],x=[],g=[];for(let m=0;m<u;m++){let _=m*d-r;for(let T=0;T<l;T++){let M=T*f-s;v.push(M,-_,0),x.push(0,0,1),g.push(T/o),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let _=0;_<o;_++){let T=_+l*m,M=_+l*(m+1),w=_+1+l*(m+1),S=_+1+l*m;p.push(T,M,S),p.push(M,w,S)}this.setIndex(p),this.setAttribute("position",new Gt(v,3)),this.setAttribute("normal",new Gt(x,3)),this.setAttribute("uv",new Gt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.widthSegments,t.heightSegments)}},fr=class a extends ge{constructor(t=.5,e=1,i=32,n=1,s=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:s,thetaLength:r},i=Math.max(3,i),n=Math.max(1,n);let o=[],c=[],l=[],u=[],f=t,d=(e-t)/n,p=new B,v=new dt;for(let x=0;x<=n;x++){for(let g=0;g<=i;g++){let m=s+g/i*r;p.x=f*Math.cos(m),p.y=f*Math.sin(m),c.push(p.x,p.y,p.z),l.push(0,0,1),v.x=(p.x/e+1)/2,v.y=(p.y/e+1)/2,u.push(v.x,v.y)}f+=d}for(let x=0;x<n;x++){let g=x*(i+1);for(let m=0;m<i;m++){let _=m+g,T=_,M=_+i+1,w=_+i+2,S=_+1;o.push(T,M,S),o.push(M,w,S)}}this.setIndex(o),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(l,3)),this.setAttribute("uv",new Gt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},ti=class a extends ge{constructor(t=1,e=32,i=16,n=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:s,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let c=Math.min(r+o,Math.PI),l=0,u=[],f=new B,d=new B,p=[],v=[],x=[],g=[];for(let m=0;m<=i;m++){let _=[],T=m/i,M=r+T*o,w=t*Math.cos(M),S=Math.sqrt(t*t-w*w),R=0;m===0&&r===0?R=.5/e:m===i&&c===Math.PI&&(R=-.5/e);for(let y=0;y<=e;y++){let A=y/e,C=n+A*s;f.x=-S*Math.cos(C),f.y=w,f.z=S*Math.sin(C),v.push(f.x,f.y,f.z),d.copy(f).normalize(),x.push(d.x,d.y,d.z),g.push(A+R,1-T),_.push(l++)}u.push(_)}for(let m=0;m<i;m++)for(let _=0;_<e;_++){let T=u[m][_+1],M=u[m][_],w=u[m+1][_],S=u[m+1][_+1];(m!==0||r>0)&&p.push(T,M,S),(m!==i-1||c<Math.PI)&&p.push(M,w,S)}this.setIndex(p),this.setAttribute("position",new Gt(v,3)),this.setAttribute("normal",new Gt(x,3)),this.setAttribute("uv",new Gt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Ji=class a extends ge{constructor(t=1,e=.4,i=12,n=48,s=Math.PI*2,r=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:s,thetaStart:r,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let c=[],l=[],u=[],f=[],d=new B,p=new B,v=new B;for(let x=0;x<=i;x++){let g=r+x/i*o;for(let m=0;m<=n;m++){let _=m/n*s;p.x=(t+e*Math.cos(g))*Math.cos(_),p.y=(t+e*Math.cos(g))*Math.sin(_),p.z=e*Math.sin(g),l.push(p.x,p.y,p.z),d.x=t*Math.cos(_),d.y=t*Math.sin(_),v.subVectors(p,d).normalize(),u.push(v.x,v.y,v.z),f.push(m/n),f.push(x/i)}}for(let x=1;x<=i;x++)for(let g=1;g<=n;g++){let m=(n+1)*x+g-1,_=(n+1)*(x-1)+g-1,T=(n+1)*(x-1)+g,M=(n+1)*x+g;c.push(m,_,M),c.push(_,T,M)}this.setIndex(c),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Ea=class a extends ge{constructor(t=new sr(new B(-1,-1,0),new B(-1,1,0),new B(1,1,0)),e=64,i=1,n=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:s};let r=t.computeFrenetFrames(e,s);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;let o=new B,c=new B,l=new dt,u=new B,f=[],d=[],p=[],v=[];x(),this.setIndex(v),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(d,3)),this.setAttribute("uv",new Gt(p,2));function x(){for(let T=0;T<e;T++)g(T);g(s===!1?e:0),_(),m()}function g(T){u=t.getPointAt(T/e,u);let M=r.normals[T],w=r.binormals[T];for(let S=0;S<=n;S++){let R=S/n*Math.PI*2,y=Math.sin(R),A=-Math.cos(R);c.x=A*M.x+y*w.x,c.y=A*M.y+y*w.y,c.z=A*M.z+y*w.z,c.normalize(),d.push(c.x,c.y,c.z),o.x=u.x+i*c.x,o.y=u.y+i*c.y,o.z=u.z+i*c.z,f.push(o.x,o.y,o.z)}}function m(){for(let T=1;T<=e;T++)for(let M=1;M<=n;M++){let w=(n+1)*(T-1)+(M-1),S=(n+1)*T+(M-1),R=(n+1)*T+M,y=(n+1)*(T-1)+M;v.push(w,S,y),v.push(S,R,y)}}function _(){for(let T=0;T<=e;T++)for(let M=0;M<=n;M++)l.x=T/e,l.y=M/n,p.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new a(new Ho[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};bf={clone:Ia,merge:mi},om=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,cm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zt=class extends Cn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=om,this.fragmentShader=cm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ia(t.uniforms),this.uniformsGroups=rm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?e.uniforms[n]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[n]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[n]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[n]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[n]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[n]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[n]={type:"m4",value:r.toArray()}:e.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new xt().setHex(n.value);break;case"v2":this.uniforms[i].value=new dt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new B().fromArray(n.value);break;case"v4":this.uniforms[i].value=new pe().fromArray(n.value);break;case"m3":this.uniforms[i].value=new ee().fromArray(n.value);break;case"m4":this.uniforms[i].value=new te().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Go=class extends Zt{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Wo=class extends Cn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=tf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},qo=class extends Cn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};Yn=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],s=e[i-1];i:{t:{let r;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<s)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=n,n=e[++i],t<n)break t}r=e.length;break e}if(!(t>=s)){let o=e[1];t<o&&(i=2,s=o);for(let c=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(n=s,s=e[--i-1],t>=s)break t}r=i,i=0;break e}break i}for(;i<r;){let o=i+r>>>1;t<e[o]?r=o:i=o+1}if(n=e[i],s=e[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,n)}return this.interpolate_(i,s,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=t*n;for(let r=0;r!==n;++r)e[r]=i[s+r];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Xo=class extends Yn{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:uu,endingEnd:uu}}intervalChanged_(t,e,i){let n=this.parameterPositions,s=t-2,r=t+1,o=n[s],c=n[r];if(o===void 0)switch(this.getSettings_().endingStart){case hu:s=t,o=2*e-i;break;case du:s=n.length-2,o=e+n[s]-n[s+1];break;default:s=t,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case hu:r=t,c=2*i-e;break;case du:r=1,c=i+n[1]-n[0];break;default:r=t-1,c=e}let l=(i-e)*.5,u=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-i),this._offsetPrev=s*u,this._offsetNext=r*u}interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,p=this._weightNext,v=(i-e)/(n-e),x=v*v,g=x*v,m=-d*g+2*d*x-d*v,_=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*v+1,T=(-1-p)*g+(1.5+p)*x+.5*v,M=p*g-p*x;for(let w=0;w!==o;++w)s[w]=m*r[u+w]+_*r[l+w]+T*r[c+w]+M*r[f+w];return s}},Yo=class extends Yn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=(i-e)/(n-e),f=1-u;for(let d=0;d!==o;++d)s[d]=r[l+d]*f+r[c+d]*u;return s}},Zo=class extends Yn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},jo=class extends Yn{interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this.inTangents,f=this.outTangents;if(!u||!f){let v=(i-e)/(n-e),x=1-v;for(let g=0;g!==o;++g)s[g]=r[l+g]*x+r[c+g]*v;return s}let d=o*2,p=t-1;for(let v=0;v!==o;++v){let x=r[l+v],g=r[c+v],m=p*d+v*2,_=f[m],T=f[m+1],M=t*d+v*2,w=u[M],S=u[M+1],R=um(i,e,_,w,n);s[v]=_f(R,x,T,S,g)}return s}};Li=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=is(e,this.TimeBufferType),this.values=is(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:is(t.times,Array),values:is(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),ou(t.settings)&&(i.settings={inTangents:is(t.settings.inTangents,Array),outTangents:is(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Zo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Yo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Xo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new jo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Vs:e=this.InterpolantFactoryMethodDiscrete;break;case Ao:e=this.InterpolantFactoryMethodLinear;break;case vo:e=this.InterpolantFactoryMethodSmooth;break;case lu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ht("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vs;case this.InterpolantFactoryMethodLinear:return Ao;case this.InterpolantFactoryMethodSmooth:return vo;case this.InterpolantFactoryMethodBezier:return lu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;ou(this.settings)&&(Rd(this.settings.inTangents,t),Rd(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,s=0,r=n-1;for(;s!==n&&i[s]<t;)++s;for(;r!==-1&&i[r]>e;)--r;if(++r,s!==0||r!==n){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=i.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,s=i.length;s===0&&(Kt("KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let o=0;o!==s;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){Kt("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(r!==null&&r>c){Kt("KeyframeTrack: Out of order keys.",this,o,c,r),t=!1;break}r=c}if(n!==void 0&&d0(n))for(let o=0,c=n.length;o!==c;++o){let l=n[o];if(isNaN(l)){Kt("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===vo,s=t.length-1,r=1;for(let o=1;o<s;++o){let c=!1,l=t[o],u=t[o+1];if(l!==u&&(o!==1||l!==t[0]))if(n)c=!0;else{let f=o*i,d=f-i,p=f+i;for(let v=0;v!==i;++v){let x=e[f+v];if(x!==e[d+v]||x!==e[p+v]){c=!0;break}}}if(c){if(o!==r){t[r]=t[o];let f=o*i,d=r*i;for(let p=0;p!==i;++p)e[d+p]=e[f+p]}++r}}if(s>0){t[r]=t[s];for(let o=s*i,c=r*i,l=0;l!==i;++l)e[c+l]=e[o+l];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,ou(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};Li.prototype.ValueTypeName="";Li.prototype.TimeBufferType=Float32Array;Li.prototype.ValueBufferType=Float32Array;Li.prototype.DefaultInterpolation=Ao;Zn=class extends Li{constructor(t,e,i){super(t,e,i)}};Zn.prototype.ValueTypeName="bool";Zn.prototype.ValueBufferType=Array;Zn.prototype.DefaultInterpolation=Vs;Zn.prototype.InterpolantFactoryMethodLinear=void 0;Zn.prototype.InterpolantFactoryMethodSmooth=void 0;$o=class extends Li{constructor(t,e,i,n){super(t,e,i,n)}};$o.prototype.ValueTypeName="color";Jo=class extends Li{constructor(t,e,i,n){super(t,e,i,n)}};Jo.prototype.ValueTypeName="number";Ko=class extends Yn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,c=(i-e)/(n-e),l=t*o;for(let u=l+o;l!==u;l+=4)je.slerpFlat(s,0,r,l-o,r,l,c);return s}},pr=class extends Li{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Ko(this.times,this.values,this.getValueSize(),t)}};pr.prototype.ValueTypeName="quaternion";pr.prototype.InterpolantFactoryMethodSmooth=void 0;jn=class extends Li{constructor(t,e,i){super(t,e,i)}};jn.prototype.ValueTypeName="string";jn.prototype.ValueBufferType=Array;jn.prototype.DefaultInterpolation=Vs;jn.prototype.InterpolantFactoryMethodLinear=void 0;jn.prototype.InterpolantFactoryMethodSmooth=void 0;Qo=class extends Li{constructor(t,e,i,n){super(t,e,i,n)}};Qo.prototype.ValueTypeName="vector";tc=class{constructor(t,e,i){let n=this,s=!1,r=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(u){o++,s===!1&&n.onStart!==void 0&&n.onStart(u,r,o),s=!0},this.itemEnd=function(u){r++,n.onProgress!==void 0&&n.onProgress(u,r,o),r===o&&(s=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(u){n.onError!==void 0&&n.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,f){return l.push(u,f),this},this.removeHandler=function(u){let f=l.indexOf(u);return f!==-1&&l.splice(f,2),this},this.getHandler=function(u){for(let f=0,d=l.length;f<d;f+=2){let p=l[f],v=l[f+1];if(p.global&&(p.lastIndex=0),p.test(u))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Mf=new tc,ec=class{constructor(t){this.manager=t!==void 0?t:Mf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,s){i.load(t,n,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};ec.DEFAULT_MATERIAL_NAME="__DEFAULT";mo=new B,go=new je,sn=new B,mr=class extends xi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new te,this.projectionMatrix=new te,this.projectionMatrixInverse=new te,this.coordinateSystem=$i,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(mo,go,sn),sn.x===1&&sn.y===1&&sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mo,go,sn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(mo,go,sn),sn.x===1&&sn.y===1&&sn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mo,go,sn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Vn=new B,Cd=new dt,Pd=new dt,si=class extends mr{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ro*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Nl*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ro*2*Math.atan(Math.tan(Nl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Vn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Vn.x,Vn.y).multiplyScalar(-t/Vn.z),Vn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Vn.x,Vn.y).multiplyScalar(-t/Vn.z)}getViewSize(t,e){return this.getViewBounds(t,Cd,Pd),e.subVectors(Pd,Cd)}setViewOffset(t,e,i,n,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Nl*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,s=-.5*n,r=this.view;if(this.view!==null&&this.view.enabled){let c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*n/c,e-=r.offsetY*i/l,n*=r.width/c,i*=r.height/l}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Pn=class extends mr{constructor(t=-1,e=1,i=1,n=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=i-t,r=i+t,o=n+e,c=n-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ta=class extends ge{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},ns=-90,as=1,ic=class extends xi{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new si(ns,as,t,e);n.layers=this.layers,this.add(n);let s=new si(ns,as,t,e);s.layers=this.layers,this.add(s);let r=new si(ns,as,t,e);r.layers=this.layers,this.add(r);let o=new si(ns,as,t,e);o.layers=this.layers,this.add(o);let c=new si(ns,as,t,e);c.layers=this.layers,this.add(c);let l=new si(ns,as,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,s,r,o,c]=e;for(let l of e)this.remove(l);if(t===$i)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===qs)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,r,o,c,l,u]=this.children,f=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(i,1,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,2,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(i,4,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,n),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(f,d,p),t.xr.enabled=v,i.texture.needsPMREMUpdate=!0}},nc=class extends si{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},Wu="\\[\\]\\.:\\/",hm=new RegExp("["+Wu+"]","g"),qu="[^"+Wu+"]",dm="[^"+Wu.replace("\\.","")+"]",fm=/((?:WC+[\/:])*)/.source.replace("WC",qu),pm=/(WCOD+)?/.source.replace("WCOD",dm),mm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qu),gm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qu),vm=new RegExp("^"+fm+pm+mm+gm+"$"),xm=["material","materials","bones","map"],vu=class{constructor(t,e,i){let n=i||Ue.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,s=i.length;n!==s;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ue=class a{constructor(t,e,i){this.path=e,this.parsedPath=i||a.parseTrackName(e),this.node=a.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new a.Composite(t,e,i):new a(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(hm,"")}static parseTrackName(t){let e=vm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=i.nodeName.substring(n+1);xm.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===e||o.uuid===e)return o;let c=i(o.children);if(c)return c}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,s=e.propertyIndex;if(t||(t=a.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ht("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){Kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let r=t[n];if(r===void 0){let l=e.nodeName;Kt("PropertyBinding: Trying to update property for track: "+l+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=n;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ue.Composite=vu;Ue.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ue.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ue.prototype.GetterByBindingType=[Ue.prototype._getValue_direct,Ue.prototype._getValue_array,Ue.prototype._getValue_arrayElement,Ue.prototype._getValue_toArray];Ue.prototype.SetterByBindingTypeAndVersioning=[[Ue.prototype._setValue_direct,Ue.prototype._setValue_direct_setNeedsUpdate,Ue.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_array,Ue.prototype._setValue_array_setNeedsUpdate,Ue.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_arrayElement,Ue.prototype._setValue_arrayElement_setNeedsUpdate,Ue.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_fromArray,Ue.prototype._setValue_fromArray_setNeedsUpdate,Ue.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];ib=new Float32Array(1),Ju=class Ju{constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let s=this.elements;return s[0]=t,s[2]=e,s[1]=i,s[3]=n,this}};Ju.prototype.isMatrix2=!0;xu=Ju;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Ht("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186")});function Wf(){let a=null,t=!1,e=null,i=null;function n(s,r){i=a.requestAnimationFrame(n),e(s,r)}return{start:function(){t!==!0&&e!==null&&a!==null&&(i=a.requestAnimationFrame(n),t=!0)},stop:function(){a!==null&&a.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){a=s}}}function _m(a){let t=new WeakMap;function e(o,c){let l=o.array,u=o.usage,f=l.byteLength,d=a.createBuffer();a.bindBuffer(c,d),a.bufferData(c,l,u),o.onUploadCallback();let p;if(l instanceof Float32Array)p=a.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=a.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=a.HALF_FLOAT:p=a.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=a.SHORT;else if(l instanceof Uint32Array)p=a.UNSIGNED_INT;else if(l instanceof Int32Array)p=a.INT;else if(l instanceof Int8Array)p=a.BYTE;else if(l instanceof Uint8Array)p=a.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=a.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,c,l){let u=c.array,f=c.updateRanges;if(a.bindBuffer(l,o),f.length===0)a.bufferSubData(l,0,u);else{f.sort((p,v)=>p.start-v.start);let d=0;for(let p=1;p<f.length;p++){let v=f[d],x=f[p];x.start<=v.start+v.count+1?v.count=Math.max(v.count,x.start+x.count-v.start):(++d,f[d]=x)}f.length=d+1;for(let p=0,v=f.length;p<v;p++){let x=f[p];a.bufferSubData(l,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(a.deleteBuffer(c.buffer),t.delete(o))}function r(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:n,remove:s,update:r}}function nv(a,t,e,i,n,s){let r=new xt(0),o=n===!0?0:1,c,l,u=null,f=0,d=null;function p(_){let T=_.isScene===!0?_.background:null;if(T&&T.isTexture){let M=_.backgroundBlurriness>0;T=t.get(T,M)}return T}function v(_){let T=!1,M=p(_);M===null?g(r,o):M&&M.isColor&&(g(M,1),T=!0);let w=a.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,s):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(a.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),a.clear(a.autoClearColor,a.autoClearDepth,a.autoClearStencil))}function x(_,T){let M=p(T);M&&(M.isCubeTexture||M.mapping===vr)?(l===void 0&&(l=new Qt(new oi(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:Ia(mn.backgroundCube.uniforms),vertexShader:mn.backgroundCube.vertexShader,fragmentShader:mn.backgroundCube.fragmentShader,side:ei,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(w,S,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(l)),l.material.uniforms.envMap.value=M,l.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(iv.makeRotationFromEuler(T.backgroundRotation)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(qf),l.material.toneMapped=xe.getTransfer(M.colorSpace)!==Ae,(u!==M||f!==M.version||d!==a.toneMapping)&&(l.material.needsUpdate=!0,u=M,f=M.version,d=a.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new Qt(new $e(2,2),new Zt({name:"BackgroundMaterial",uniforms:Ia(mn.background.uniforms),vertexShader:mn.background.vertexShader,fragmentShader:mn.background.fragmentShader,side:Hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.toneMapped=xe.getTransfer(M.colorSpace)!==Ae,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||f!==M.version||d!==a.toneMapping)&&(c.material.needsUpdate=!0,u=M,f=M.version,d=a.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function g(_,T){_.getRGB(Xc,Gu(a)),e.buffers.color.setClear(Xc.r,Xc.g,Xc.b,T,s)}function m(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return r},setClearColor:function(_,T=1){r.set(_),o=T,g(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,g(r,o)},render:v,addToRenderList:x,dispose:m}}function av(a,t){let e=a.getParameter(a.MAX_VERTEX_ATTRIBS),i={},n=d(null),s=n,r=!1;function o(D,N,O,F,H){let Y=!1,Z=f(D,F,O,N);s!==Z&&(s=Z,l(s.object)),Y=p(D,F,O,H),Y&&v(D,F,O,H),H!==null&&t.update(H,a.ELEMENT_ARRAY_BUFFER),(Y||r)&&(r=!1,M(D,N,O,F),H!==null&&a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function c(){return a.createVertexArray()}function l(D){return a.bindVertexArray(D)}function u(D){return a.deleteVertexArray(D)}function f(D,N,O,F){let H=F.wireframe===!0,Y=i[N.id];Y===void 0&&(Y={},i[N.id]=Y);let Z=D.isInstancedMesh===!0?D.id:0,ct=Y[Z];ct===void 0&&(ct={},Y[Z]=ct);let tt=ct[O.id];tt===void 0&&(tt={},ct[O.id]=tt);let at=tt[H];return at===void 0&&(at=d(c()),tt[H]=at),at}function d(D){let N=[],O=[],F=[];for(let H=0;H<e;H++)N[H]=0,O[H]=0,F[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:O,attributeDivisors:F,object:D,attributes:{},index:null}}function p(D,N,O,F){let H=s.attributes,Y=N.attributes,Z=0,ct=O.getAttributes();for(let tt in ct)if(ct[tt].location>=0){let rt=H[tt],Ut=Y[tt];if(Ut===void 0&&(tt==="instanceMatrix"&&D.instanceMatrix&&(Ut=D.instanceMatrix),tt==="instanceColor"&&D.instanceColor&&(Ut=D.instanceColor)),rt===void 0||rt.attribute!==Ut||Ut&&rt.data!==Ut.data)return!0;Z++}return s.attributesNum!==Z||s.index!==F}function v(D,N,O,F){let H={},Y=N.attributes,Z=0,ct=O.getAttributes();for(let tt in ct)if(ct[tt].location>=0){let rt=Y[tt];rt===void 0&&(tt==="instanceMatrix"&&D.instanceMatrix&&(rt=D.instanceMatrix),tt==="instanceColor"&&D.instanceColor&&(rt=D.instanceColor));let Ut={};Ut.attribute=rt,rt&&rt.data&&(Ut.data=rt.data),H[tt]=Ut,Z++}s.attributes=H,s.attributesNum=Z,s.index=F}function x(){let D=s.newAttributes;for(let N=0,O=D.length;N<O;N++)D[N]=0}function g(D){m(D,0)}function m(D,N){let O=s.newAttributes,F=s.enabledAttributes,H=s.attributeDivisors;O[D]=1,F[D]===0&&(a.enableVertexAttribArray(D),F[D]=1),H[D]!==N&&(a.vertexAttribDivisor(D,N),H[D]=N)}function _(){let D=s.newAttributes,N=s.enabledAttributes;for(let O=0,F=N.length;O<F;O++)N[O]!==D[O]&&(a.disableVertexAttribArray(O),N[O]=0)}function T(D,N,O,F,H,Y,Z){Z===!0?a.vertexAttribIPointer(D,N,O,H,Y):a.vertexAttribPointer(D,N,O,F,H,Y)}function M(D,N,O,F){x();let H=F.attributes,Y=O.getAttributes(),Z=N.defaultAttributeValues;for(let ct in Y){let tt=Y[ct];if(tt.location>=0){let at=H[ct];if(at===void 0&&(ct==="instanceMatrix"&&D.instanceMatrix&&(at=D.instanceMatrix),ct==="instanceColor"&&D.instanceColor&&(at=D.instanceColor)),at!==void 0){let rt=at.normalized,Ut=at.itemSize,Rt=t.get(at);if(Rt===void 0)continue;let be=Rt.buffer,re=Rt.type,ve=Rt.bytesPerElement,nt=re===a.INT||re===a.UNSIGNED_INT||at.gpuType===cc;if(at.isInterleavedBufferAttribute){let ot=at.data,_t=ot.stride,Yt=at.offset;if(ot.isInstancedInterleavedBuffer){for(let At=0;At<tt.locationSize;At++)m(tt.location+At,ot.meshPerAttribute);D.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let At=0;At<tt.locationSize;At++)g(tt.location+At);a.bindBuffer(a.ARRAY_BUFFER,be);for(let At=0;At<tt.locationSize;At++)T(tt.location+At,Ut/tt.locationSize,re,rt,_t*ve,(Yt+Ut/tt.locationSize*At)*ve,nt)}else{if(at.isInstancedBufferAttribute){for(let ot=0;ot<tt.locationSize;ot++)m(tt.location+ot,at.meshPerAttribute);D.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let ot=0;ot<tt.locationSize;ot++)g(tt.location+ot);a.bindBuffer(a.ARRAY_BUFFER,be);for(let ot=0;ot<tt.locationSize;ot++)T(tt.location+ot,Ut/tt.locationSize,re,rt,Ut*ve,Ut/tt.locationSize*ot*ve,nt)}}else if(Z!==void 0){let rt=Z[ct];if(rt!==void 0)switch(rt.length){case 2:a.vertexAttrib2fv(tt.location,rt);break;case 3:a.vertexAttrib3fv(tt.location,rt);break;case 4:a.vertexAttrib4fv(tt.location,rt);break;default:a.vertexAttrib1fv(tt.location,rt)}}}}_()}function w(){A();for(let D in i){let N=i[D];for(let O in N){let F=N[O];for(let H in F){let Y=F[H];for(let Z in Y)u(Y[Z].object),delete Y[Z];delete F[H]}}delete i[D]}}function S(D){if(i[D.id]===void 0)return;let N=i[D.id];for(let O in N){let F=N[O];for(let H in F){let Y=F[H];for(let Z in Y)u(Y[Z].object),delete Y[Z];delete F[H]}}delete i[D.id]}function R(D){for(let N in i){let O=i[N];for(let F in O){let H=O[F];if(H[D.id]===void 0)continue;let Y=H[D.id];for(let Z in Y)u(Y[Z].object),delete Y[Z];delete H[D.id]}}}function y(D){for(let N in i){let O=i[N],F=D.isInstancedMesh===!0?D.id:0,H=O[F];if(H!==void 0){for(let Y in H){let Z=H[Y];for(let ct in Z)u(Z[ct].object),delete Z[ct];delete H[Y]}delete O[F],Object.keys(O).length===0&&delete i[N]}}}function A(){C(),r=!0,s!==n&&(s=n,l(s.object))}function C(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:A,resetDefaultState:C,dispose:w,releaseStatesOfGeometry:S,releaseStatesOfObject:y,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:g,disableUnusedAttributes:_}}function sv(a,t,e){let i;function n(c){i=c}function s(c,l){a.drawArrays(i,c,l),e.update(l,i,1)}function r(c,l,u){u!==0&&(a.drawArraysInstanced(i,c,l,u),e.update(l,i,u))}function o(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,l,0,u);let d=0;for(let p=0;p<u;p++)d+=l[p];e.update(d,i,1)}this.setMode=n,this.render=s,this.renderInstances=r,this.renderMultiDraw=o}function rv(a,t,e,i){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");n=a.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(R){return!(R!==_i&&i.convert(R)!==a.getParameter(a.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let y=R===bi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==Di&&R!==Vi&&!y&&i.convert(R)!==a.getParameter(a.IMPLEMENTATION_COLOR_READ_TYPE))}function c(R){if(R==="highp"){if(a.getShaderPrecisionFormat(a.VERTEX_SHADER,a.HIGH_FLOAT).precision>0&&a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&a.getShaderPrecisionFormat(a.VERTEX_SHADER,a.MEDIUM_FLOAT).precision>0&&a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(Ht("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let f=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&d===!1&&Ht("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let p=a.getParameter(a.MAX_TEXTURE_IMAGE_UNITS),v=a.getParameter(a.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=a.getParameter(a.MAX_TEXTURE_SIZE),g=a.getParameter(a.MAX_CUBE_MAP_TEXTURE_SIZE),m=a.getParameter(a.MAX_VERTEX_ATTRIBS),_=a.getParameter(a.MAX_VERTEX_UNIFORM_VECTORS),T=a.getParameter(a.MAX_VARYING_VECTORS),M=a.getParameter(a.MAX_FRAGMENT_UNIFORM_VECTORS),w=a.getParameter(a.MAX_SAMPLES),S=a.getParameter(a.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:v,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:_,maxVaryings:T,maxFragmentUniforms:M,maxSamples:w,samples:S}}function ov(a){let t=this,e=null,i=0,n=!1,s=!1,r=new ji,o=new ee,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){let p=f.length!==0||d||i!==0||n;return n=d,i=f.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,d){e=u(f,d,0)},this.setState=function(f,d,p){let v=f.clippingPlanes,x=f.clipIntersection,g=f.clipShadows,m=a.get(f);if(!n||v===null||v.length===0||s&&!g)s?u(null):l();else{let _=s?0:i,T=_*4,M=m.clippingState||null;c.value=M,M=u(v,d,T,p);for(let w=0;w!==T;++w)M[w]=e[w];m.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(f,d,p,v){let x=f!==null?f.length:0,g=null;if(x!==0){if(g=c.value,v!==!0||g===null){let m=p+x*4,_=d.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<m)&&(g=new Float32Array(m));for(let T=0,M=p;T!==x;++T,M+=4)r.copy(f[T]).applyMatrix4(_,o),r.normal.toArray(g,M),g[M+3]=r.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function dv(a){let t=[],e=[],i=a,n=a-Ms+1+cv;for(let s=0;s<n;s++){let r=Math.pow(2,i);t.push(r);let o=1/(r-2),c=-o,l=1+o,u=[c,c,l,c,l,l,c,c,l,l,c,l],f=6,d=6,p=3,v=new Float32Array(p*d*f),x=new Float32Array(p*d*f);for(let m=0;m<f;m++){let _=m%3*2/3-1,T=m>2?0:-1,M=[_,T,0,_+2/3,T,0,_+2/3,T+1,0,_,T,0,_+2/3,T+1,0,_,T+1,0];v.set(M,p*d*m);for(let w=0;w<d;w++){let S=u[w*2]*2-1,R=u[w*2+1]*2-1;m===0?La.set(1,R,S):m===1?La.set(-S,1,-R):m===2?La.set(-S,R,1):m===3?La.set(-1,R,-S):m===4?La.set(-S,-1,R):La.set(S,R,-1),La.toArray(x,(m*d+w)*p)}}let g=new ge;g.setAttribute("position",new Fe(v,p)),g.setAttribute("outputDirection",new Fe(x,p)),e.push(new Qt(g,null)),i>Ms&&i--}return{lodMeshes:e,sizeLods:t}}function Ef(a,t,e){let i=new ze(a,t,e);return i.texture.mapping=vr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function _s(a,t,e,i,n){a.viewport.set(t,e,i,n),a.scissor.set(t,e,i,n)}function fv(a,t,e){return new Zt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:uv,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Jc(),fragmentShader:`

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
		`,blending:hn,depthTest:!1,depthWrite:!1})}function pv(a,t,e){return new Zt({name:"SphericalGaussianBlur",defines:{SAMPLES:lv,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Jc(),fragmentShader:`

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
		`,blending:hn,depthTest:!1,depthWrite:!1})}function Tf(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Jc(),fragmentShader:`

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
		`,blending:hn,depthTest:!1,depthWrite:!1})}function wf(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:hn,depthTest:!1,depthWrite:!1})}function Jc(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}function mv(a){let t=new WeakMap,e=new WeakMap,i=null;function n(d,p=!1){return d==null?null:p?r(d):s(d)}function s(d){if(d&&d.isTexture){let p=d.mapping;if(p===sc||p===rc)if(t.has(d)){let v=t.get(d).texture;return o(v,d.mapping)}else{let v=d.image;if(v&&v.height>0){let x=new jc(v.height);return x.fromEquirectangularTexture(a,d),t.set(d,x),d.addEventListener("dispose",l),o(x.texture,d.mapping)}else return null}}return d}function r(d){if(d&&d.isTexture){let p=d.mapping,v=p===sc||p===rc,x=p===Kn||p===Ca;if(v||x){let g=e.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return i===null&&(i=new Zc(a)),g=v?i.fromEquirectangular(d,g):i.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let _=d.image;return v&&_&&_.height>0||x&&_&&c(_)?(i===null&&(i=new Zc(a)),g=v?i.fromEquirectangular(d):i.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",u),g.texture):null}}}return d}function o(d,p){return p===sc?d.mapping=Kn:p===rc&&(d.mapping=Ca),d}function c(d){let p=0,v=6;for(let x=0;x<v;x++)d[x]!==void 0&&p++;return p===v}function l(d){let p=d.target;p.removeEventListener("dispose",l);let v=t.get(p);v!==void 0&&(t.delete(p),v.dispose())}function u(d){let p=d.target;p.removeEventListener("dispose",u);let v=e.get(p);v!==void 0&&(e.delete(p),v.dispose())}function f(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:f}}function gv(a){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=a.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&xa("WebGLRenderer: "+i+" extension not supported."),n}}}function vv(a,t,e,i){let n={},s=new WeakMap;function r(f){let d=f.target;d.index!==null&&t.remove(d.index);for(let v in d.attributes)t.remove(d.attributes[v]);d.removeEventListener("dispose",r),delete n[d.id];let p=s.get(d);p&&(t.remove(p),s.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(f,d){return n[d.id]===!0||(d.addEventListener("dispose",r),n[d.id]=!0,e.memory.geometries++),d}function c(f){let d=f.attributes;for(let p in d)t.update(d[p],a.ARRAY_BUFFER)}function l(f){let d=[],p=f.index,v=f.attributes.position,x=0;if(v===void 0)return;if(p!==null){let _=p.array;x=p.version;for(let T=0,M=_.length;T<M;T+=3){let w=_[T+0],S=_[T+1],R=_[T+2];d.push(w,S,S,R,R,w)}}else{let _=v.array;x=v.version;for(let T=0,M=_.length/3-1;T<M;T+=3){let w=T+0,S=T+1,R=T+2;d.push(w,S,S,R,R,w)}}let g=new(v.count>=65535?$s:js)(d,1);g.version=x;let m=s.get(f);m&&t.remove(m),s.set(f,g)}function u(f){let d=s.get(f);if(d){let p=f.index;p!==null&&d.version<p.version&&l(f)}else l(f);return s.get(f)}return{get:o,update:c,getWireframeAttribute:u}}function xv(a,t,e){let i;function n(f){i=f}let s,r;function o(f){s=f.type,r=f.bytesPerElement}function c(f,d){a.drawElements(i,d,s,f*r),e.update(d,i,1)}function l(f,d,p){p!==0&&(a.drawElementsInstanced(i,d,s,f*r,p),e.update(d,i,p))}function u(f,d,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,f,0,p);let x=0;for(let g=0;g<p;g++)x+=d[g];e.update(x,i,1)}this.setMode=n,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function yv(a){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,o){switch(e.calls++,r){case a.TRIANGLES:e.triangles+=o*(s/3);break;case a.LINES:e.lines+=o*(s/2);break;case a.LINE_STRIP:e.lines+=o*(s-1);break;case a.LINE_LOOP:e.lines+=o*s;break;case a.POINTS:e.points+=o*s;break;default:Kt("WebGLInfo: Unknown draw mode:",r);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function bv(a,t,e){let i=new WeakMap,n=new pe;function s(r,o,c){let l=r.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0,d=i.get(o);if(d===void 0||d.count!==f){let A=function(){R.dispose(),i.delete(o),o.removeEventListener("dispose",A)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],T=0;p===!0&&(T=1),v===!0&&(T=2),x===!0&&(T=3);let M=o.attributes.position.count*T,w=1;M>t.maxTextureSize&&(w=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let S=new Float32Array(M*w*4*f),R=new Ys(S,M,w,f);R.type=Vi,R.needsUpdate=!0;let y=T*4;for(let C=0;C<f;C++){let D=g[C],N=m[C],O=_[C],F=M*w*4*C;for(let H=0;H<D.count;H++){let Y=H*y;p===!0&&(n.fromBufferAttribute(D,H),S[F+Y+0]=n.x,S[F+Y+1]=n.y,S[F+Y+2]=n.z,S[F+Y+3]=0),v===!0&&(n.fromBufferAttribute(N,H),S[F+Y+4]=n.x,S[F+Y+5]=n.y,S[F+Y+6]=n.z,S[F+Y+7]=0),x===!0&&(n.fromBufferAttribute(O,H),S[F+Y+8]=n.x,S[F+Y+9]=n.y,S[F+Y+10]=n.z,S[F+Y+11]=O.itemSize===4?n.w:1)}}d={count:f,texture:R,size:new dt(M,w)},i.set(o,d),o.addEventListener("dispose",A)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(a,"morphTexture",r.morphTexture,e);else{let p=0;for(let x=0;x<l.length;x++)p+=l[x];let v=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(a,"morphTargetBaseInfluence",v),c.getUniforms().setValue(a,"morphTargetInfluences",l)}c.getUniforms().setValue(a,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(a,"morphTargetsTextureSize",d.size)}return{update:s}}function _v(a,t,e,i,n){let s=new WeakMap;function r(l){let u=n.render.frame,f=l.geometry,d=t.get(l,f);if(s.get(d)!==u&&(t.update(d),s.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),s.get(l)!==u&&(e.update(l.instanceMatrix,a.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,a.ARRAY_BUFFER),s.set(l,u))),l.isSkinnedMesh){let p=l.skeleton;s.get(p)!==u&&(p.update(),s.set(p,u))}return d}function o(){s=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:r,dispose:o}}function Sv(a,t,e,i,n,s){let r=new ze(t,e,{type:a,depthBuffer:n,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=new ge;l.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new Gt([0,2,0,0,2,0],2));let u=new Go({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Qt(l,u),d=new Pn(-1,1,1,-1,0,1),p=null,v=null,x=!1,g,m=null,_=[],T=!1;this.setSize=function(M,w){r.setSize(M,w),o!==null&&o.setSize(M,w),c!==null&&c.setSize(M,w);for(let S=0;S<_.length;S++){let R=_[S];R.setSize&&R.setSize(M,w)}},this.setEffects=function(M){_=M,T=_.length>0&&_[0].isRenderPass===!0;let w=r.width,S=r.height;_.length>0&&o===null&&(o=new ze(w,S,{type:bi,depthBuffer:!1,stencilBuffer:!1}),c=new ze(w,S,{type:bi,depthBuffer:!1,stencilBuffer:!1}));for(let R=0;R<_.length;R++){let y=_[R];y.setSize&&y.setSize(w,S)}},this.begin=function(M,w){if(x||M.toneMapping===Ki&&_.length===0)return!1;if(m=w,w!==null){let S=w.width,R=w.height;(r.width!==S||r.height!==R)&&this.setSize(S,R)}return T===!1&&M.setRenderTarget(r),g=M.toneMapping,M.toneMapping=Ki,!0},this.hasRenderPass=function(){return T},this.end=function(M,w){M.toneMapping=g,x=!0;let S=r,R=o;for(let y=0;y<_.length;y++){let A=_[y];A.enabled!==!1&&(A.render(M,R,S,w),A.needsSwap!==!1&&(S=R,R=R===o?c:o))}if(p!==M.outputColorSpace||v!==M.toneMapping){p=M.outputColorSpace,v=M.toneMapping,u.defines={},xe.getTransfer(p)===Ae&&(u.defines.SRGB_TRANSFER="");let y=Mv[v];y&&(u.defines[y]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=S.texture,M.setRenderTarget(m),M.render(f,d),m=null,x=!1},this.isCompositing=function(){return x},this.dispose=function(){r.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}function Es(a,t,e){let i=a[0];if(i<=0||i>0)return a;let n=t*e,s=Af[n];if(s===void 0&&(s=new Float32Array(n),Af[n]=s),t!==0){i.toArray(s,0);for(let r=1,o=0;r!==t;++r)o+=e,a[r].toArray(s,o)}return s}function ii(a,t){if(a.length!==t.length)return!1;for(let e=0,i=a.length;e<i;e++)if(a[e]!==t[e])return!1;return!0}function ni(a,t){for(let e=0,i=t.length;e<i;e++)a[e]=t[e]}function Kc(a,t){let e=Rf[t];e===void 0&&(e=new Int32Array(t),Rf[t]=e);for(let i=0;i!==t;++i)e[i]=a.allocateTextureUnit();return e}function Ev(a,t){let e=this.cache;e[0]!==t&&(a.uniform1f(this.addr,t),e[0]=t)}function Tv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(a.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ii(e,t))return;a.uniform2fv(this.addr,t),ni(e,t)}}function wv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(a.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(a.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ii(e,t))return;a.uniform3fv(this.addr,t),ni(e,t)}}function Av(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(a.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ii(e,t))return;a.uniform4fv(this.addr,t),ni(e,t)}}function Rv(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(ii(e,t))return;a.uniformMatrix2fv(this.addr,!1,t),ni(e,t)}else{if(ii(e,i))return;If.set(i),a.uniformMatrix2fv(this.addr,!1,If),ni(e,i)}}function Cv(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(ii(e,t))return;a.uniformMatrix3fv(this.addr,!1,t),ni(e,t)}else{if(ii(e,i))return;Pf.set(i),a.uniformMatrix3fv(this.addr,!1,Pf),ni(e,i)}}function Pv(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(ii(e,t))return;a.uniformMatrix4fv(this.addr,!1,t),ni(e,t)}else{if(ii(e,i))return;Cf.set(i),a.uniformMatrix4fv(this.addr,!1,Cf),ni(e,i)}}function Iv(a,t){let e=this.cache;e[0]!==t&&(a.uniform1i(this.addr,t),e[0]=t)}function Lv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(a.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ii(e,t))return;a.uniform2iv(this.addr,t),ni(e,t)}}function Dv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(a.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ii(e,t))return;a.uniform3iv(this.addr,t),ni(e,t)}}function Nv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(a.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ii(e,t))return;a.uniform4iv(this.addr,t),ni(e,t)}}function Uv(a,t){let e=this.cache;e[0]!==t&&(a.uniform1ui(this.addr,t),e[0]=t)}function Fv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(a.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ii(e,t))return;a.uniform2uiv(this.addr,t),ni(e,t)}}function Ov(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(a.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ii(e,t))return;a.uniform3uiv(this.addr,t),ni(e,t)}}function Bv(a,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(a.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ii(e,t))return;a.uniform4uiv(this.addr,t),ni(e,t)}}function zv(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n);let s;this.type===a.SAMPLER_2D_SHADOW?(sh.compareFunction=e.isReversedDepthBuffer()?qc:Wc,s=sh):s=Xf,e.setTexture2D(t||s,n)}function kv(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Zf,n)}function Hv(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n),e.setTextureCube(t||jf,n)}function Vv(a,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(a.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Yf,n)}function Gv(a){switch(a){case 5126:return Ev;case 35664:return Tv;case 35665:return wv;case 35666:return Av;case 35674:return Rv;case 35675:return Cv;case 35676:return Pv;case 5124:case 35670:return Iv;case 35667:case 35671:return Lv;case 35668:case 35672:return Dv;case 35669:case 35673:return Nv;case 5125:return Uv;case 36294:return Fv;case 36295:return Ov;case 36296:return Bv;case 35678:case 36198:case 36298:case 36306:case 35682:return zv;case 35679:case 36299:case 36307:return kv;case 35680:case 36300:case 36308:case 36293:return Hv;case 36289:case 36303:case 36311:case 36292:return Vv}}function Wv(a,t){a.uniform1fv(this.addr,t)}function qv(a,t){let e=Es(t,this.size,2);a.uniform2fv(this.addr,e)}function Xv(a,t){let e=Es(t,this.size,3);a.uniform3fv(this.addr,e)}function Yv(a,t){let e=Es(t,this.size,4);a.uniform4fv(this.addr,e)}function Zv(a,t){let e=Es(t,this.size,4);a.uniformMatrix2fv(this.addr,!1,e)}function jv(a,t){let e=Es(t,this.size,9);a.uniformMatrix3fv(this.addr,!1,e)}function $v(a,t){let e=Es(t,this.size,16);a.uniformMatrix4fv(this.addr,!1,e)}function Jv(a,t){a.uniform1iv(this.addr,t)}function Kv(a,t){a.uniform2iv(this.addr,t)}function Qv(a,t){a.uniform3iv(this.addr,t)}function tx(a,t){a.uniform4iv(this.addr,t)}function ex(a,t){a.uniform1uiv(this.addr,t)}function ix(a,t){a.uniform2uiv(this.addr,t)}function nx(a,t){a.uniform3uiv(this.addr,t)}function ax(a,t){a.uniform4uiv(this.addr,t)}function sx(a,t,e){let i=this.cache,n=t.length,s=Kc(e,n);ii(i,s)||(a.uniform1iv(this.addr,s),ni(i,s));let r;this.type===a.SAMPLER_2D_SHADOW?r=sh:r=Xf;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||r,s[o])}function rx(a,t,e){let i=this.cache,n=t.length,s=Kc(e,n);ii(i,s)||(a.uniform1iv(this.addr,s),ni(i,s));for(let r=0;r!==n;++r)e.setTexture3D(t[r]||Zf,s[r])}function ox(a,t,e){let i=this.cache,n=t.length,s=Kc(e,n);ii(i,s)||(a.uniform1iv(this.addr,s),ni(i,s));for(let r=0;r!==n;++r)e.setTextureCube(t[r]||jf,s[r])}function cx(a,t,e){let i=this.cache,n=t.length,s=Kc(e,n);ii(i,s)||(a.uniform1iv(this.addr,s),ni(i,s));for(let r=0;r!==n;++r)e.setTexture2DArray(t[r]||Yf,s[r])}function lx(a){switch(a){case 5126:return Wv;case 35664:return qv;case 35665:return Xv;case 35666:return Yv;case 35674:return Zv;case 35675:return jv;case 35676:return $v;case 5124:case 35670:return Jv;case 35667:case 35671:return Kv;case 35668:case 35672:return Qv;case 35669:case 35673:return tx;case 5125:return ex;case 36294:return ix;case 36295:return nx;case 36296:return ax;case 35678:case 36198:case 36298:case 36306:case 35682:return sx;case 35679:case 36299:case 36307:return rx;case 35680:case 36300:case 36308:case 36293:return ox;case 36289:case 36303:case 36311:case 36292:return cx}}function Lf(a,t){a.seq.push(t),a.map[t.id]=t}function ux(a,t,e){let i=a.name,n=i.length;for(nh.lastIndex=0;;){let s=nh.exec(i),r=nh.lastIndex,o=s[1],c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&r+2===n){Lf(e,l===void 0?new rh(o,a,t):new oh(o,a,t));break}else{let f=e.map[o];f===void 0&&(f=new ch(o),Lf(e,f)),e=f}}}function Df(a,t,e){let i=a.createShader(t);return a.shaderSource(i,e),a.compileShader(i),i}function fx(a,t){let e=a.split(`
`),i=[],n=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let r=n;r<s;r++){let o=r+1;i.push(`${o===t?">":" "} ${o}: ${e[r]}`)}return i.join(`
`)}function px(a){xe._getMatrix(Nf,xe.workingColorSpace,a);let t=`mat3( ${Nf.elements.map(e=>e.toFixed(4))} )`;switch(xe.getTransfer(a)){case Ws:return[t,"LinearTransferOETF"];case Ae:return[t,"sRGBTransferOETF"];default:return Ht("WebGLProgram: Unsupported color space: ",a),[t,"LinearTransferOETF"]}}function Uf(a,t,e){let i=a.getShaderParameter(t,a.COMPILE_STATUS),s=(a.getShaderInfoLog(t)||"").trim();if(i&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+fx(a.getShaderSource(t),o)}else return s}function mx(a,t){let e=px(t);return[`vec4 ${a}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function vx(a,t){let e=gx[t];return e===void 0?(Ht("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+a+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+a+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function xx(){xe.getLuminanceCoefficients(Yc);let a=Yc.x.toFixed(4),t=Yc.y.toFixed(4),e=Yc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${a}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function yx(a){return[a.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",a.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ar).join(`
`)}function bx(a){let t=[];for(let e in a){let i=a[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function _x(a,t){let e={},i=a.getProgramParameter(t,a.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let s=a.getActiveAttrib(t,n),r=s.name,o=1;s.type===a.FLOAT_MAT2&&(o=2),s.type===a.FLOAT_MAT3&&(o=3),s.type===a.FLOAT_MAT4&&(o=4),e[r]={type:s.type,location:a.getAttribLocation(t,r),locationSize:o}}return e}function Ar(a){return a!==""}function Ff(a,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return a.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Of(a,t){return a.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}function lh(a){return a.replace(Mx,Ex)}function Ex(a,t){let e=he[t];if(e===void 0){let i=Sx.get(t);if(i!==void 0)e=he[i],Ht('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return lh(e)}function Bf(a){return a.replace(Tx,wx)}function wx(a,t,e,i){let n="";for(let s=parseInt(t);s<parseInt(e);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function zf(a){let t=`precision ${a.precision} float;
	precision ${a.precision} int;
	precision ${a.precision} sampler2D;
	precision ${a.precision} samplerCube;
	precision ${a.precision} sampler3D;
	precision ${a.precision} sampler2DArray;
	precision ${a.precision} sampler2DShadow;
	precision ${a.precision} samplerCubeShadow;
	precision ${a.precision} sampler2DArrayShadow;
	precision ${a.precision} isampler2D;
	precision ${a.precision} isampler3D;
	precision ${a.precision} isamplerCube;
	precision ${a.precision} isampler2DArray;
	precision ${a.precision} usampler2D;
	precision ${a.precision} usampler3D;
	precision ${a.precision} usamplerCube;
	precision ${a.precision} usampler2DArray;
	`;return a.precision==="highp"?t+=`
#define HIGH_PRECISION`:a.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:a.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Rx(a){return Ax[a.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function Px(a){return a.envMap===!1?"ENVMAP_TYPE_CUBE":Cx[a.envMapMode]||"ENVMAP_TYPE_CUBE"}function Lx(a){return a.envMap===!1?"ENVMAP_MODE_REFLECTION":Ix[a.envMapMode]||"ENVMAP_MODE_REFLECTION"}function Nx(a){return a.envMap===!1?"ENVMAP_BLENDING_NONE":Dx[a.combine]||"ENVMAP_BLENDING_NONE"}function Ux(a){let t=a.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Fx(a,t,e,i){let n=a.getContext(),s=e.defines,r=e.vertexShader,o=e.fragmentShader,c=Rx(e),l=Px(e),u=Lx(e),f=Nx(e),d=Ux(e),p=yx(e),v=bx(s),x=n.createProgram(),g,m,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Ar).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Ar).join(`
`),m.length>0&&(m+=`
`)):(g=[zf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ar).join(`
`),m=[zf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ki?"#define TONE_MAPPING":"",e.toneMapping!==Ki?he.tonemapping_pars_fragment:"",e.toneMapping!==Ki?vx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",he.colorspace_pars_fragment,mx("linearToOutputTexel",e.outputColorSpace),xx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ar).join(`
`)),r=lh(r),r=Ff(r,e),r=Of(r,e),o=lh(o),o=Ff(o,e),o=Of(o,e),r=Bf(r),o=Bf(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===ku?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ku?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let T=_+g+r,M=_+m+o,w=Df(n,n.VERTEX_SHADER,T),S=Df(n,n.FRAGMENT_SHADER,M);n.attachShader(x,w),n.attachShader(x,S),e.index0AttributeName!==void 0?n.bindAttribLocation(x,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(x,0,"position"),n.linkProgram(x);function R(D){if(a.debug.checkShaderErrors){let N=n.getProgramInfoLog(x)||"",O=n.getShaderInfoLog(w)||"",F=n.getShaderInfoLog(S)||"",H=N.trim(),Y=O.trim(),Z=F.trim(),ct=!0,tt=!0;if(n.getProgramParameter(x,n.LINK_STATUS)===!1)if(ct=!1,typeof a.debug.onShaderError=="function")a.debug.onShaderError(n,x,w,S);else{let at=Uf(n,w,"vertex"),rt=Uf(n,S,"fragment");Kt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(x,n.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+H+`
`+at+`
`+rt)}else H!==""?Ht("WebGLProgram: Program Info Log:",H):(Y===""||Z==="")&&(tt=!1);tt&&(D.diagnostics={runnable:ct,programLog:H,vertexShader:{log:Y,prefix:g},fragmentShader:{log:Z,prefix:m}})}n.deleteShader(w),n.deleteShader(S),y=new Ss(n,x),A=_x(n,x)}let y;this.getUniforms=function(){return y===void 0&&R(this),y};let A;this.getAttributes=function(){return A===void 0&&R(this),A};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=n.getProgramParameter(x,hx)),C},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=dx++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=S,this}function Bx(a){return a===ta||a===Sr||a===Er}function zx(a,t,e,i,n,s){let r=new Zs,o=new uh,c=new Set,l=[],u=new Map,f=i.logarithmicDepthBuffer,d=i.precision,p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(y){return c.add(y),y===0?"uv":`uv${y}`}function x(y,A,C,D,N,O){let F=D.fog,H=N.geometry,Y=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?D.environment:null,Z=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,ct=t.get(y.envMap||Y,Z),tt=ct&&ct.mapping===vr?ct.image.height:null,at=p[y.type];y.precision!==null&&(d=i.getMaxPrecision(y.precision),d!==y.precision&&Ht("WebGLProgram.getParameters:",y.precision,"not supported, using",d,"instead."));let rt=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Ut=rt!==void 0?rt.length:0,Rt=0;H.morphAttributes.position!==void 0&&(Rt=1),H.morphAttributes.normal!==void 0&&(Rt=2),H.morphAttributes.color!==void 0&&(Rt=3);let be,re,ve,nt;if(at){let Le=mn[at];be=Le.vertexShader,re=Le.fragmentShader}else{be=y.vertexShader,re=y.fragmentShader;let Le=o.getVertexShaderStage(y),Te=o.getFragmentShaderStage(y);o.update(y,Le,Te),ve=Le.id,nt=Te.id}let ot=a.getRenderTarget(),_t=a.state.buffers.depth.getReversed(),Yt=N.isInstancedMesh===!0,At=N.isBatchedMesh===!0,$t=!!y.map,Se=!!y.matcap,it=!!ct,ft=!!y.aoMap,pt=!!y.lightMap,mt=!!y.bumpMap&&y.wireframe===!1,bt=!!y.normalMap,kt=!!y.displacementMap,zt=!!y.emissiveMap,Jt=!!y.metalnessMap,ie=!!y.roughnessMap,G=y.anisotropy>0,Me=y.clearcoat>0,le=y.dispersion>0,U=y.retroreflectivity>0,P=y.iridescence>0,b=y.sheen>0,h=y.transmission>0,E=G&&!!y.anisotropyMap,L=Me&&!!y.clearcoatMap,k=Me&&!!y.clearcoatNormalMap,z=Me&&!!y.clearcoatRoughnessMap,V=P&&!!y.iridescenceMap,K=P&&!!y.iridescenceThicknessMap,yt=b&&!!y.sheenColorMap,W=b&&!!y.sheenRoughnessMap,Q=!!y.specularMap,lt=!!y.specularColorMap,ht=!!y.specularIntensityMap,Vt=h&&!!y.transmissionMap,q=h&&!!y.thicknessMap,gt=!!y.gradientMap,j=!!y.alphaMap,vt=y.alphaTest>0,Mt=!!y.alphaHash,ut=!!y.extensions,Bt=Ki;y.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(Bt=a.toneMapping);let Ft={shaderID:at,shaderType:y.type,shaderName:y.name,vertexShader:be,fragmentShader:re,defines:y.defines,customVertexShaderID:ve,customFragmentShaderID:nt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:d,batching:At,batchingColor:At&&N._colorsTexture!==null,instancing:Yt,instancingColor:Yt&&N.instanceColor!==null,instancingMorph:Yt&&N.morphTexture!==null,outputColorSpace:ot===null?a.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:xe.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:$t,matcap:Se,envMap:it,envMapMode:it&&ct.mapping,envMapCubeUVHeight:tt,aoMap:ft,lightMap:pt,bumpMap:mt,normalMap:bt,displacementMap:kt,emissiveMap:zt,normalMapObjectSpace:bt&&y.normalMapType===ef,normalMapTangentSpace:bt&&y.normalMapType===zu,packedNormalMap:bt&&y.normalMapType===zu&&Bx(y.normalMap.format),metalnessMap:Jt,roughnessMap:ie,anisotropy:G,anisotropyMap:E,clearcoat:Me,clearcoatMap:L,clearcoatNormalMap:k,clearcoatRoughnessMap:z,dispersion:le,retroreflection:U,iridescence:P,iridescenceMap:V,iridescenceThicknessMap:K,sheen:b,sheenColorMap:yt,sheenRoughnessMap:W,specularMap:Q,specularColorMap:lt,specularIntensityMap:ht,transmission:h,transmissionMap:Vt,thicknessMap:q,gradientMap:gt,opaque:y.transparent===!1&&y.blending===$n&&y.alphaToCoverage===!1,alphaMap:j,alphaTest:vt,alphaHash:Mt,combine:y.combine,mapUv:$t&&v(y.map.channel),aoMapUv:ft&&v(y.aoMap.channel),lightMapUv:pt&&v(y.lightMap.channel),bumpMapUv:mt&&v(y.bumpMap.channel),normalMapUv:bt&&v(y.normalMap.channel),displacementMapUv:kt&&v(y.displacementMap.channel),emissiveMapUv:zt&&v(y.emissiveMap.channel),metalnessMapUv:Jt&&v(y.metalnessMap.channel),roughnessMapUv:ie&&v(y.roughnessMap.channel),anisotropyMapUv:E&&v(y.anisotropyMap.channel),clearcoatMapUv:L&&v(y.clearcoatMap.channel),clearcoatNormalMapUv:k&&v(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&v(y.clearcoatRoughnessMap.channel),iridescenceMapUv:V&&v(y.iridescenceMap.channel),iridescenceThicknessMapUv:K&&v(y.iridescenceThicknessMap.channel),sheenColorMapUv:yt&&v(y.sheenColorMap.channel),sheenRoughnessMapUv:W&&v(y.sheenRoughnessMap.channel),specularMapUv:Q&&v(y.specularMap.channel),specularColorMapUv:lt&&v(y.specularColorMap.channel),specularIntensityMapUv:ht&&v(y.specularIntensityMap.channel),transmissionMapUv:Vt&&v(y.transmissionMap.channel),thicknessMapUv:q&&v(y.thicknessMap.channel),alphaMapUv:j&&v(y.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(bt||G),vertexNormals:!!H.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!H.attributes.uv&&($t||j),fog:!!F,useFog:y.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||H.attributes.normal===void 0&&bt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:_t,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:H.attributes.position!==void 0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:Ut,morphTextureStride:Rt,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:O.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:y.dithering,shadowMapEnabled:a.shadowMap.enabled&&C.length>0,shadowMapType:a.shadowMap.type,toneMapping:Bt,decodeVideoTexture:$t&&y.map.isVideoTexture===!0&&xe.getTransfer(y.map.colorSpace)===Ae,decodeVideoTextureEmissive:zt&&y.emissiveMap.isVideoTexture===!0&&xe.getTransfer(y.emissiveMap.colorSpace)===Ae,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Ee,flipSided:y.side===ei,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ut&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ut&&y.extensions.multiDraw===!0||At)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ft.vertexUv1s=c.has(1),Ft.vertexUv2s=c.has(2),Ft.vertexUv3s=c.has(3),c.clear(),Ft}function g(y){let A=[];if(y.shaderID?A.push(y.shaderID):(A.push(y.customVertexShaderID),A.push(y.customFragmentShaderID)),y.defines!==void 0)for(let C in y.defines)A.push(C),A.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(m(A,y),_(A,y),A.push(a.outputColorSpace)),A.push(y.customProgramCacheKey),A.join()}function m(y,A){y.push(A.precision),y.push(A.outputColorSpace),y.push(A.envMapMode),y.push(A.envMapCubeUVHeight),y.push(A.mapUv),y.push(A.alphaMapUv),y.push(A.lightMapUv),y.push(A.aoMapUv),y.push(A.bumpMapUv),y.push(A.normalMapUv),y.push(A.displacementMapUv),y.push(A.emissiveMapUv),y.push(A.metalnessMapUv),y.push(A.roughnessMapUv),y.push(A.anisotropyMapUv),y.push(A.clearcoatMapUv),y.push(A.clearcoatNormalMapUv),y.push(A.clearcoatRoughnessMapUv),y.push(A.iridescenceMapUv),y.push(A.iridescenceThicknessMapUv),y.push(A.sheenColorMapUv),y.push(A.sheenRoughnessMapUv),y.push(A.specularMapUv),y.push(A.specularColorMapUv),y.push(A.specularIntensityMapUv),y.push(A.transmissionMapUv),y.push(A.thicknessMapUv),y.push(A.combine),y.push(A.fogExp2),y.push(A.sizeAttenuation),y.push(A.morphTargetsCount),y.push(A.morphAttributeCount),y.push(A.numSunLights),y.push(A.numDirLights),y.push(A.numPointLights),y.push(A.numSpotLights),y.push(A.numSpotLightMaps),y.push(A.numHemiLights),y.push(A.numRectAreaLights),y.push(A.numSunLightShadows),y.push(A.numDirLightShadows),y.push(A.numPointLightShadows),y.push(A.numSpotLightShadows),y.push(A.numSpotLightShadowsWithMaps),y.push(A.numLightProbes),y.push(A.shadowMapType),y.push(A.toneMapping),y.push(A.numClippingPlanes),y.push(A.numClipIntersection),y.push(A.depthPacking)}function _(y,A){r.disableAll(),A.instancing&&r.enable(0),A.instancingColor&&r.enable(1),A.instancingMorph&&r.enable(2),A.matcap&&r.enable(3),A.envMap&&r.enable(4),A.normalMapObjectSpace&&r.enable(5),A.normalMapTangentSpace&&r.enable(6),A.clearcoat&&r.enable(7),A.iridescence&&r.enable(8),A.alphaTest&&r.enable(9),A.vertexColors&&r.enable(10),A.vertexAlphas&&r.enable(11),A.vertexUv1s&&r.enable(12),A.vertexUv2s&&r.enable(13),A.vertexUv3s&&r.enable(14),A.vertexTangents&&r.enable(15),A.anisotropy&&r.enable(16),A.alphaHash&&r.enable(17),A.batching&&r.enable(18),A.dispersion&&r.enable(19),A.retroreflection&&r.enable(24),A.batchingColor&&r.enable(20),A.gradientMap&&r.enable(21),A.packedNormalMap&&r.enable(22),A.vertexNormals&&r.enable(23),y.push(r.mask),r.disableAll(),A.fog&&r.enable(0),A.useFog&&r.enable(1),A.flatShading&&r.enable(2),A.logarithmicDepthBuffer&&r.enable(3),A.reversedDepthBuffer&&r.enable(4),A.skinning&&r.enable(5),A.morphTargets&&r.enable(6),A.morphNormals&&r.enable(7),A.morphColors&&r.enable(8),A.premultipliedAlpha&&r.enable(9),A.shadowMapEnabled&&r.enable(10),A.doubleSided&&r.enable(11),A.flipSided&&r.enable(12),A.useDepthPacking&&r.enable(13),A.dithering&&r.enable(14),A.transmission&&r.enable(15),A.sheen&&r.enable(16),A.opaque&&r.enable(17),A.pointsUvs&&r.enable(18),A.decodeVideoTexture&&r.enable(19),A.decodeVideoTextureEmissive&&r.enable(20),A.alphaToCoverage&&r.enable(21),A.numLightProbeGrids>0&&r.enable(22),A.hasPositionAttribute&&r.enable(23),y.push(r.mask)}function T(y){let A=p[y.type],C;if(A){let D=mn[A];C=bf.clone(D.uniforms)}else C=y.uniforms;return C}function M(y,A){let C=u.get(A);return C!==void 0?++C.usedTimes:(C=new Fx(a,A,y,n),l.push(C),u.set(A,C)),C}function w(y){if(--y.usedTimes===0){let A=l.indexOf(y);l[A]=l[l.length-1],l.pop(),u.delete(y.cacheKey),y.destroy()}}function S(y){o.remove(y)}function R(){o.dispose()}return{getParameters:x,getProgramCacheKey:g,getUniforms:T,acquireProgram:M,releaseProgram:w,releaseShaderCache:S,programs:l,dispose:R}}function kx(){let a=new WeakMap;function t(r){return a.has(r)}function e(r){let o=a.get(r);return o===void 0&&(o={},a.set(r,o)),o}function i(r){a.delete(r)}function n(r,o,c){a.get(r)[o]=c}function s(){a=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:s}}function Hx(a,t){return a.groupOrder!==t.groupOrder?a.groupOrder-t.groupOrder:a.renderOrder!==t.renderOrder?a.renderOrder-t.renderOrder:a.material.id!==t.material.id?a.material.id-t.material.id:a.materialVariant!==t.materialVariant?a.materialVariant-t.materialVariant:a.z!==t.z?a.z-t.z:a.id-t.id}function kf(a,t){return a.groupOrder!==t.groupOrder?a.groupOrder-t.groupOrder:a.renderOrder!==t.renderOrder?a.renderOrder-t.renderOrder:a.z!==t.z?t.z-a.z:a.id-t.id}function Hf(){let a=[],t=0,e=[],i=[],n=[];function s(){t=0,e.length=0,i.length=0,n.length=0}function r(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,v,x,g,m){let _=a[t];return _===void 0?(_={id:d.id,object:d,geometry:p,material:v,materialVariant:r(d),groupOrder:x,renderOrder:d.renderOrder,z:g,group:m},a[t]=_):(_.id=d.id,_.object=d,_.geometry=p,_.material=v,_.materialVariant=r(d),_.groupOrder=x,_.renderOrder=d.renderOrder,_.z=g,_.group=m),t++,_}function c(d,p,v,x,g,m,_){_.reversedDepth===!0&&(g=-g);let T=o(d,p,v,x,g,m);v.transmission>0?i.push(T):v.transparent===!0?n.push(T):e.push(T)}function l(d,p,v,x,g,m){let _=o(d,p,v,x,g,m);v.transmission>0?i.unshift(_):v.transparent===!0?n.unshift(_):e.unshift(_)}function u(d,p){e.length>1&&e.sort(d||Hx),i.length>1&&i.sort(p||kf),n.length>1&&n.sort(p||kf)}function f(){for(let d=t,p=a.length;d<p;d++){let v=a[d];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:e,transmissive:i,transparent:n,init:s,push:c,unshift:l,finish:f,sort:u}}function Vx(){let a=new WeakMap;function t(i,n){let s=a.get(i),r;return s===void 0?(r=new Hf,a.set(i,[r])):n>=s.length?(r=new Hf,s.push(r)):r=s[n],r}function e(){a=new WeakMap}return{get:t,dispose:e}}function Gx(){let a={};return{get:function(t){if(a[t.id]!==void 0)return a[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new xt};break;case"SpotLight":e={position:new B,direction:new B,color:new xt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new xt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new xt,groundColor:new xt};break;case"RectAreaLight":e={color:new xt,position:new B,halfWidth:new B,halfHeight:new B};break}return a[t.id]=e,e}}}function Wx(){let a={};return{get:function(t){if(a[t.id]!==void 0)return a[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return a[t.id]=e,e}}}function Xx(a,t){return(t.castShadow?2:0)-(a.castShadow?2:0)+(t.map?1:0)-(a.map?1:0)}function Yx(a){let t=new Gx,e=Wx(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new B);let n=new B,s=new te,r=new te;function o(l){let u=0,f=0,d=0;for(let N=0;N<9;N++)i.probe[N].set(0,0,0);let p=0,v=0,x=0,g=0,m=0,_=0,T=0,M=0,w=0,S=0,R=0,y=0,A=0,C=0;l.sort(Xx);for(let N=0,O=l.length;N<O;N++){let F=l[N],H=F.color,Y=F.intensity,Z=F.distance,ct=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===ta?ct=F.shadow.map.texture:ct=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)u+=H.r*Y,f+=H.g*Y,d+=H.b*Y;else if(F.isLightProbe){for(let tt=0;tt<9;tt++)i.probe[tt].addScaledVector(F.sh.coefficients[tt],Y);C++}else if(F.isSunLight){let tt=t.get(F);if(tt.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let at=F.shadow,rt=e.get(F);rt.shadowIntensity=at.intensity,rt.shadowBias=at.bias,rt.shadowNormalBias=at.normalBias,rt.shadowRadius=at.radius,rt.shadowMapSize.copy(at.mapSize).multiply(at.getFrameExtents()),i.sunShadow[v]=rt,i.sunShadowMap[v]=ct;let Ut=at.getViewportCount();for(let Rt=0;Rt<Ut;Rt++)i.sunShadowMatrix[x+Rt]=at.getMatrix(Rt),i.sunShadowCascade[x+Rt]=at._cascadeData[Rt];x+=Ut,v++}i.sun[p]=tt,p++}else if(F.isDirectionalLight){let tt=t.get(F);if(tt.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let at=F.shadow,rt=e.get(F);rt.shadowIntensity=at.intensity,rt.shadowBias=at.bias,rt.shadowNormalBias=at.normalBias,rt.shadowRadius=at.radius,rt.shadowMapSize=at.mapSize,i.directionalShadow[g]=rt,i.directionalShadowMap[g]=ct,i.directionalShadowMatrix[g]=F.shadow.matrix,w++}i.directional[g]=tt,g++}else if(F.isSpotLight){let tt=t.get(F);tt.position.setFromMatrixPosition(F.matrixWorld),tt.color.copy(H).multiplyScalar(Y),tt.distance=Z,tt.coneCos=Math.cos(F.angle),tt.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),tt.decay=F.decay,i.spot[_]=tt;let at=F.shadow;if(F.map&&(i.spotLightMap[y]=F.map,y++,at.updateMatrices(F),F.castShadow&&A++),i.spotLightMatrix[_]=at.matrix,F.castShadow){let rt=e.get(F);rt.shadowIntensity=at.intensity,rt.shadowBias=at.bias,rt.shadowNormalBias=at.normalBias,rt.shadowRadius=at.radius,rt.shadowMapSize=at.mapSize,i.spotShadow[_]=rt,i.spotShadowMap[_]=ct,R++}_++}else if(F.isRectAreaLight){let tt=t.get(F);tt.color.copy(H).multiplyScalar(Y),tt.halfWidth.set(F.width*.5,0,0),tt.halfHeight.set(0,F.height*.5,0),i.rectArea[T]=tt,T++}else if(F.isPointLight){let tt=t.get(F);if(tt.color.copy(F.color).multiplyScalar(F.intensity),tt.distance=F.distance,tt.decay=F.decay,F.castShadow){let at=F.shadow,rt=e.get(F);rt.shadowIntensity=at.intensity,rt.shadowBias=at.bias,rt.shadowNormalBias=at.normalBias,rt.shadowRadius=at.radius,rt.shadowMapSize=at.mapSize,rt.shadowCameraNear=at.camera.near,rt.shadowCameraFar=at.camera.far,i.pointShadow[m]=rt,i.pointShadowMap[m]=ct,i.pointShadowMatrix[m]=F.shadow.matrix,S++}i.point[m]=tt,m++}else if(F.isHemisphereLight){let tt=t.get(F);tt.skyColor.copy(F.color).multiplyScalar(Y),tt.groundColor.copy(F.groundColor).multiplyScalar(Y),i.hemi[M]=tt,M++}}T>0&&(a.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=St.LTC_FLOAT_1,i.rectAreaLTC2=St.LTC_FLOAT_2):(i.rectAreaLTC1=St.LTC_HALF_1,i.rectAreaLTC2=St.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=d;let D=i.hash;(D.sunLength!==p||D.directionalLength!==g||D.pointLength!==m||D.spotLength!==_||D.rectAreaLength!==T||D.hemiLength!==M||D.numSunShadows!==v||D.numDirectionalShadows!==w||D.numPointShadows!==S||D.numSpotShadows!==R||D.numSpotMaps!==y||D.numLightProbes!==C)&&(i.sun.length=p,i.directional.length=g,i.spot.length=_,i.rectArea.length=T,i.point.length=m,i.hemi.length=M,i.sunShadow.length=v,i.sunShadowMap.length=v,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=R,i.spotShadowMap.length=R,i.spotLightMatrix.length=R+y-A,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=C,D.sunLength=p,D.directionalLength=g,D.pointLength=m,D.spotLength=_,D.rectAreaLength=T,D.hemiLength=M,D.numSunShadows=v,D.numDirectionalShadows=w,D.numPointShadows=S,D.numSpotShadows=R,D.numSpotMaps=y,D.numLightProbes=C,i.version=qx++)}function c(l,u){let f=0,d=0,p=0,v=0,x=0,g=0,m=u.matrixWorldInverse;for(let _=0,T=l.length;_<T;_++){let M=l[_];if(M.isSunLight){let w=i.sun[f];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(m),f++}else if(M.isDirectionalLight){let w=i.directional[d];w.direction.setFromMatrixPosition(M.matrixWorld),n.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(m),d++}else if(M.isSpotLight){let w=i.spot[v];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(M.matrixWorld),n.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(m),v++}else if(M.isRectAreaLight){let w=i.rectArea[x];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(m),r.identity(),s.copy(M.matrixWorld),s.premultiply(m),r.extractRotation(s),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(r),w.halfHeight.applyMatrix4(r),x++}else if(M.isPointLight){let w=i.point[p];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(m),p++}else if(M.isHemisphereLight){let w=i.hemi[g];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(m),g++}}}return{setup:o,setupView:c,state:i}}function Vf(a){let t=new Yx(a),e=[],i=[],n=[];function s(d){f.camera=d,e.length=0,i.length=0,n.length=0}function r(d){e.push(d)}function o(d){i.push(d)}function c(d){n.push(d)}function l(){t.setup(e)}function u(d){t.setupView(e,d)}let f={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:f,setupLights:l,setupLightsView:u,pushLight:r,pushShadow:o,pushLightProbeGrid:c}}function Zx(a){let t=new WeakMap;function e(n,s=0){let r=t.get(n),o;return r===void 0?(o=new Vf(a),t.set(n,[o])):s>=r.length?(o=new Vf(a),r.push(o)):o=r[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}function Qx(a,t,e){let i=new Js,n=new dt,s=new dt,r=new pe,o=new Wo,c=new qo,l={},u=e.maxTextureSize,f={[Hi]:ei,[ei]:Hi,[Ee]:Ee},d=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:jx,fragmentShader:$x}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let v=new ge;v.setAttribute("position",new Fe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Qt(v,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gr;let m=this.type;this.render=function(S,R,y){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;this.type===Dd&&(Ht("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=gr);let A=a.getRenderTarget(),C=a.getActiveCubeFace(),D=a.getActiveMipmapLevel(),N=a.state;N.setBlending(hn),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let O=m!==this.type;O&&R.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(H=>H.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,H=S.length;F<H;F++){let Y=S[F],Z=Y.shadow;if(Z===void 0){Ht("WebGLShadowMap:",Y,"has no shadow.");continue}if(Z.autoUpdate===!1&&Z.needsUpdate===!1)continue;n.copy(Z.mapSize);let ct=Z.getFrameExtents();n.multiply(ct),s.copy(Z.mapSize),(n.x>u||n.y>u)&&(n.x>u&&(s.x=Math.floor(u/ct.x),n.x=s.x*ct.x,Z.mapSize.x=s.x),n.y>u&&(s.y=Math.floor(u/ct.y),n.y=s.y*ct.y,Z.mapSize.y=s.y));let tt=a.state.buffers.depth.getReversed();if(Z.camera._reversedDepth=tt,Z.map===null||O===!0){if(Z.map!==null&&(Z.map.depthTexture!==null&&(Z.map.depthTexture.dispose(),Z.map.depthTexture=null),Z.map.dispose()),this.type===xs){if(Y.isPointLight){Ht("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}Z.map=new ze(n.x,n.y,{format:ta,type:bi,minFilter:Oe,magFilter:Oe,generateMipmaps:!1}),Z.map.texture.name=Y.name+".shadowMap",Z.map.depthTexture=new qn(n.x,n.y,Vi),Z.map.depthTexture.name=Y.name+".shadowMapDepth",Z.map.depthTexture.format=on,Z.map.depthTexture.compareFunction=null,Z.map.depthTexture.minFilter=ri,Z.map.depthTexture.magFilter=ri}else Y.isPointLight?(Z.map=new jc(n.x),Z.map.depthTexture=new Fo(n.x,Qi)):(Z.map=new ze(n.x,n.y),Z.map.depthTexture=new qn(n.x,n.y,Qi)),Z.map.depthTexture.name=Y.name+".shadowMap",Z.map.depthTexture.format=on,this.type===gr?(Z.map.depthTexture.compareFunction=tt?qc:Wc,Z.map.depthTexture.minFilter=Oe,Z.map.depthTexture.magFilter=Oe):(Z.map.depthTexture.compareFunction=null,Z.map.depthTexture.minFilter=ri,Z.map.depthTexture.magFilter=ri);Z.camera.updateProjectionMatrix()}Z.map.isWebGLCubeRenderTarget!==!0&&(Z.map.width!==n.x||Z.map.height!==n.y)&&Z.map.setSize(n.x,n.y);let at=Z.map.isWebGLCubeRenderTarget?6:Z.getViewportCount();Y.isPointLight!==!0&&Z.updateMatrices(Y,y);for(let rt=0;rt<at;rt++){let Ut=Z.getCamera(rt);if(Y.isPointLight){let Rt=Z.camera,be=Z.matrix,re=Y.distance||Rt.far;re!==Rt.far&&(Rt.far=re,Rt.updateProjectionMatrix()),wr.setFromMatrixPosition(Y.matrixWorld),Rt.position.copy(wr),ah.copy(Rt.position),ah.add(Jx[rt]),Rt.up.copy(Kx[rt]),Rt.lookAt(ah),Rt.updateMatrixWorld(),be.makeTranslation(-wr.x,-wr.y,-wr.z),Gf.multiplyMatrices(Rt.projectionMatrix,Rt.matrixWorldInverse),Z._frustum.setFromProjectionMatrix(Gf,Rt.coordinateSystem,Rt.reversedDepth)}if(Z.map.isWebGLCubeRenderTarget)a.setRenderTarget(Z.map,rt),a.clear();else{rt===0&&(a.setRenderTarget(Z.map),a.clear());let Rt=Z.getViewport(rt);r.set(s.x*Rt.x,s.y*Rt.y,s.x*Rt.z,s.y*Rt.w),N.viewport(r)}i=Z.getFrustum(rt),M(R,y,Ut,Y,this.type)}Z.isPointLightShadow!==!0&&this.type===xs&&_(Z,y),Z.needsUpdate=!1}m=this.type,g.needsUpdate=!1,a.setRenderTarget(A,C,D)};function _(S,R){let y=t.update(x);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null?S.mapPass=new ze(n.x,n.y,{format:ta,type:bi}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),d.uniforms.shadow_pass.value=S.map.depthTexture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,a.setRenderTarget(S.mapPass),a.clear(),a.renderBufferDirect(R,null,y,d,x,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value.set(S.map.width,S.map.height),p.uniforms.radius.value=S.radius,a.setRenderTarget(S.map),a.clear(),a.renderBufferDirect(R,null,y,p,x,null)}function T(S,R,y,A){let C=null,D=y.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(D!==void 0)C=D;else if(C=y.isPointLight===!0?c:o,a.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let N=C.uuid,O=R.uuid,F=l[N];F===void 0&&(F={},l[N]=F);let H=F[O];H===void 0&&(H=C.clone(),F[O]=H,R.addEventListener("dispose",w)),C=H}if(C.visible=R.visible,C.wireframe=R.wireframe,A===xs?C.side=R.shadowSide!==null?R.shadowSide:R.side:C.side=R.shadowSide!==null?R.shadowSide:f[R.side],C.alphaMap=R.alphaMap,C.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,C.map=R.map,C.clipShadows=R.clipShadows,C.clippingPlanes=R.clippingPlanes,C.clipIntersection=R.clipIntersection,C.displacementMap=R.displacementMap,C.displacementScale=R.displacementScale,C.displacementBias=R.displacementBias,C.wireframeLinewidth=R.wireframeLinewidth,C.linewidth=R.linewidth,y.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let N=a.properties.get(C);N.light=y}return C}function M(S,R,y,A,C){if(S.visible===!1)return;if(S.layers.test(R.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&C===xs)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,S.matrixWorld);let O=t.update(S),F=S.material;if(Array.isArray(F)){let H=O.groups;for(let Y=0,Z=H.length;Y<Z;Y++){let ct=H[Y],tt=F[ct.materialIndex];if(tt&&tt.visible){let at=T(S,tt,A,C);S.onBeforeShadow(a,S,R,y,O,at,ct),a.renderBufferDirect(y,null,O,at,S,ct),S.onAfterShadow(a,S,R,y,O,at,ct)}}}else if(F.visible){let H=T(S,F,A,C);S.onBeforeShadow(a,S,R,y,O,H,null),a.renderBufferDirect(y,null,O,H,S,null),S.onAfterShadow(a,S,R,y,O,H,null)}}let N=S.children;for(let O=0,F=N.length;O<F;O++)M(N[O],R,y,A,C)}function w(S){S.target.removeEventListener("dispose",w);for(let y in l){let A=l[y],C=S.target.uuid;C in A&&(A[C].dispose(),delete A[C])}}}function ty(a,t){function e(){let q=!1,gt=new pe,j=null,vt=new pe(0,0,0,0);return{setMask:function(Mt){j!==Mt&&!q&&(a.colorMask(Mt,Mt,Mt,Mt),j=Mt)},setLocked:function(Mt){q=Mt},setClear:function(Mt,ut,Bt,Ft,Le){Le===!0&&(Mt*=Ft,ut*=Ft,Bt*=Ft),gt.set(Mt,ut,Bt,Ft),vt.equals(gt)===!1&&(a.clearColor(Mt,ut,Bt,Ft),vt.copy(gt))},reset:function(){q=!1,j=null,vt.set(-1,0,0,0)}}}function i(){let q=!1,gt=!1,j=null,vt=null,Mt=null;return{setReversed:function(ut){if(gt!==ut){let Bt=t.get("EXT_clip_control");ut?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT),gt=ut;let Ft=Mt;Mt=null,this.setClear(Ft)}},getReversed:function(){return gt},setTest:function(ut){ut?ot(a.DEPTH_TEST):_t(a.DEPTH_TEST)},setMask:function(ut){j!==ut&&!q&&(a.depthMask(ut),j=ut)},setFunc:function(ut){if(gt&&(ut=pf[ut]),vt!==ut){switch(ut){case yo:a.depthFunc(a.NEVER);break;case bo:a.depthFunc(a.ALWAYS);break;case _o:a.depthFunc(a.LESS);break;case rs:a.depthFunc(a.LEQUAL);break;case Mo:a.depthFunc(a.EQUAL);break;case So:a.depthFunc(a.GEQUAL);break;case Eo:a.depthFunc(a.GREATER);break;case To:a.depthFunc(a.NOTEQUAL);break;default:a.depthFunc(a.LEQUAL)}vt=ut}},setLocked:function(ut){q=ut},setClear:function(ut){Mt!==ut&&(Mt=ut,gt&&(ut=1-ut),a.clearDepth(ut))},reset:function(){q=!1,j=null,vt=null,Mt=null,gt=!1}}}function n(){let q=!1,gt=null,j=null,vt=null,Mt=null,ut=null,Bt=null,Ft=null,Le=null;return{setTest:function(Te){q||(Te?ot(a.STENCIL_TEST):_t(a.STENCIL_TEST))},setMask:function(Te){gt!==Te&&!q&&(a.stencilMask(Te),gt=Te)},setFunc:function(Te,qi,nn){(j!==Te||vt!==qi||Mt!==nn)&&(a.stencilFunc(Te,qi,nn),j=Te,vt=qi,Mt=nn)},setOp:function(Te,qi,nn){(ut!==Te||Bt!==qi||Ft!==nn)&&(a.stencilOp(Te,qi,nn),ut=Te,Bt=qi,Ft=nn)},setLocked:function(Te){q=Te},setClear:function(Te){Le!==Te&&(a.clearStencil(Te),Le=Te)},reset:function(){q=!1,gt=null,j=null,vt=null,Mt=null,ut=null,Bt=null,Ft=null,Le=null}}}let s=new e,r=new i,o=new n,c=new WeakMap,l=new WeakMap,u={},f={},d={},p=new WeakMap,v=[],x=null,g=!1,m=null,_=null,T=null,M=null,w=null,S=null,R=null,y=new xt(0,0,0),A=0,C=!1,D=null,N=null,O=null,F=null,H=null,Y=a.getParameter(a.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Z=!1,ct=0,tt=a.getParameter(a.VERSION);tt.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(tt)[1]),Z=ct>=1):tt.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(tt)[1]),Z=ct>=2);let at=null,rt={},Ut=a.getParameter(a.SCISSOR_BOX),Rt=a.getParameter(a.VIEWPORT),be=new pe().fromArray(Ut),re=new pe().fromArray(Rt);function ve(q,gt,j,vt){let Mt=new Uint8Array(4),ut=a.createTexture();a.bindTexture(q,ut),a.texParameteri(q,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(q,a.TEXTURE_MAG_FILTER,a.NEAREST);for(let Bt=0;Bt<j;Bt++)q===a.TEXTURE_3D||q===a.TEXTURE_2D_ARRAY?a.texImage3D(gt,0,a.RGBA,1,1,vt,0,a.RGBA,a.UNSIGNED_BYTE,Mt):a.texImage2D(gt+Bt,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,Mt);return ut}let nt={};nt[a.TEXTURE_2D]=ve(a.TEXTURE_2D,a.TEXTURE_2D,1),nt[a.TEXTURE_CUBE_MAP]=ve(a.TEXTURE_CUBE_MAP,a.TEXTURE_CUBE_MAP_POSITIVE_X,6),nt[a.TEXTURE_2D_ARRAY]=ve(a.TEXTURE_2D_ARRAY,a.TEXTURE_2D_ARRAY,1,1),nt[a.TEXTURE_3D]=ve(a.TEXTURE_3D,a.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ot(a.DEPTH_TEST),r.setFunc(rs),mt(!1),bt(yu),ot(a.CULL_FACE),ft(hn);function ot(q){u[q]!==!0&&(a.enable(q),u[q]=!0)}function _t(q){u[q]!==!1&&(a.disable(q),u[q]=!1)}function Yt(q,gt){return d[q]!==gt?(a.bindFramebuffer(q,gt),d[q]=gt,q===a.DRAW_FRAMEBUFFER&&(d[a.FRAMEBUFFER]=gt),q===a.FRAMEBUFFER&&(d[a.DRAW_FRAMEBUFFER]=gt),!0):!1}function At(q,gt){let j=v,vt=!1;if(q){j=p.get(gt),j===void 0&&(j=[],p.set(gt,j));let Mt=q.textures;if(j.length!==Mt.length||j[0]!==a.COLOR_ATTACHMENT0){for(let ut=0,Bt=Mt.length;ut<Bt;ut++)j[ut]=a.COLOR_ATTACHMENT0+ut;j.length=Mt.length,vt=!0}}else j[0]!==a.BACK&&(j[0]=a.BACK,vt=!0);vt&&a.drawBuffers(j)}function $t(q){return x!==q?(a.useProgram(q),x=q,!0):!1}let Se={[Aa]:a.FUNC_ADD,[Nd]:a.FUNC_SUBTRACT,[Ud]:a.FUNC_REVERSE_SUBTRACT};Se[Fd]=a.MIN,Se[Od]=a.MAX;let it={[Bd]:a.ZERO,[Ra]:a.ONE,[zd]:a.SRC_COLOR,[Mu]:a.SRC_ALPHA,[qd]:a.SRC_ALPHA_SATURATE,[Gd]:a.DST_COLOR,[Hd]:a.DST_ALPHA,[kd]:a.ONE_MINUS_SRC_COLOR,[Jn]:a.ONE_MINUS_SRC_ALPHA,[Wd]:a.ONE_MINUS_DST_COLOR,[Vd]:a.ONE_MINUS_DST_ALPHA,[Xd]:a.CONSTANT_COLOR,[Yd]:a.ONE_MINUS_CONSTANT_COLOR,[Zd]:a.CONSTANT_ALPHA,[jd]:a.ONE_MINUS_CONSTANT_ALPHA};function ft(q,gt,j,vt,Mt,ut,Bt,Ft,Le,Te){if(q===hn){g===!0&&(_t(a.BLEND),g=!1);return}if(g===!1&&(ot(a.BLEND),g=!0),q!==wa){if(q!==m||Te!==C){if((_!==Aa||w!==Aa)&&(a.blendEquation(a.FUNC_ADD),_=Aa,w=Aa),Te)switch(q){case $n:a.blendFuncSeparate(a.ONE,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);break;case dn:a.blendFunc(a.ONE,a.ONE);break;case bu:a.blendFuncSeparate(a.ZERO,a.ONE_MINUS_SRC_COLOR,a.ZERO,a.ONE);break;case _u:a.blendFuncSeparate(a.DST_COLOR,a.ONE_MINUS_SRC_ALPHA,a.ZERO,a.ONE);break;default:Kt("WebGLState: Invalid blending: ",q);break}else switch(q){case $n:a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);break;case dn:a.blendFuncSeparate(a.SRC_ALPHA,a.ONE,a.ONE,a.ONE);break;case bu:Kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case _u:Kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Kt("WebGLState: Invalid blending: ",q);break}T=null,M=null,S=null,R=null,y.set(0,0,0),A=0,m=q,C=Te}return}Mt=Mt||gt,ut=ut||j,Bt=Bt||vt,(gt!==_||Mt!==w)&&(a.blendEquationSeparate(Se[gt],Se[Mt]),_=gt,w=Mt),(j!==T||vt!==M||ut!==S||Bt!==R)&&(a.blendFuncSeparate(it[j],it[vt],it[ut],it[Bt]),T=j,M=vt,S=ut,R=Bt),(Ft.equals(y)===!1||Le!==A)&&(a.blendColor(Ft.r,Ft.g,Ft.b,Le),y.copy(Ft),A=Le),m=q,C=!1}function pt(q,gt){q.side===Ee?_t(a.CULL_FACE):ot(a.CULL_FACE);let j=q.side===ei;gt&&(j=!j),mt(j),q.blending===$n&&q.transparent===!1?ft(hn):ft(q.blending,q.blendEquation,q.blendSrc,q.blendDst,q.blendEquationAlpha,q.blendSrcAlpha,q.blendDstAlpha,q.blendColor,q.blendAlpha,q.premultipliedAlpha),r.setFunc(q.depthFunc),r.setTest(q.depthTest),r.setMask(q.depthWrite),s.setMask(q.colorWrite);let vt=q.stencilWrite;o.setTest(vt),vt&&(o.setMask(q.stencilWriteMask),o.setFunc(q.stencilFunc,q.stencilRef,q.stencilFuncMask),o.setOp(q.stencilFail,q.stencilZFail,q.stencilZPass)),zt(q.polygonOffset,q.polygonOffsetFactor,q.polygonOffsetUnits),q.alphaToCoverage===!0?ot(a.SAMPLE_ALPHA_TO_COVERAGE):_t(a.SAMPLE_ALPHA_TO_COVERAGE)}function mt(q){D!==q&&(q?a.frontFace(a.CW):a.frontFace(a.CCW),D=q)}function bt(q){q!==Id?(ot(a.CULL_FACE),q!==N&&(q===yu?a.cullFace(a.BACK):q===Ld?a.cullFace(a.FRONT):a.cullFace(a.FRONT_AND_BACK))):_t(a.CULL_FACE),N=q}function kt(q){q!==O&&(Z&&a.lineWidth(q),O=q)}function zt(q,gt,j){q?(ot(a.POLYGON_OFFSET_FILL),(F!==gt||H!==j)&&(F=gt,H=j,r.getReversed()&&(gt=-gt),a.polygonOffset(gt,j))):_t(a.POLYGON_OFFSET_FILL)}function Jt(q){q?ot(a.SCISSOR_TEST):_t(a.SCISSOR_TEST)}function ie(q){q===void 0&&(q=a.TEXTURE0+Y-1),at!==q&&(a.activeTexture(q),at=q)}function G(q,gt,j){j===void 0&&(at===null?j=a.TEXTURE0+Y-1:j=at);let vt=rt[j];vt===void 0&&(vt={type:void 0,texture:void 0},rt[j]=vt),(vt.type!==q||vt.texture!==gt)&&(at!==j&&(a.activeTexture(j),at=j),a.bindTexture(q,gt||nt[q]),vt.type=q,vt.texture=gt)}function Me(){let q=rt[at];q!==void 0&&q.type!==void 0&&(a.bindTexture(q.type,null),q.type=void 0,q.texture=void 0)}function le(){try{a.compressedTexImage2D(...arguments)}catch(q){Kt("WebGLState:",q)}}function U(){try{a.compressedTexImage3D(...arguments)}catch(q){Kt("WebGLState:",q)}}function P(){try{a.texSubImage2D(...arguments)}catch(q){Kt("WebGLState:",q)}}function b(){try{a.texSubImage3D(...arguments)}catch(q){Kt("WebGLState:",q)}}function h(){try{a.compressedTexSubImage2D(...arguments)}catch(q){Kt("WebGLState:",q)}}function E(){try{a.compressedTexSubImage3D(...arguments)}catch(q){Kt("WebGLState:",q)}}function L(){try{a.texStorage2D(...arguments)}catch(q){Kt("WebGLState:",q)}}function k(){try{a.texStorage3D(...arguments)}catch(q){Kt("WebGLState:",q)}}function z(){try{a.texImage2D(...arguments)}catch(q){Kt("WebGLState:",q)}}function V(){try{a.texImage3D(...arguments)}catch(q){Kt("WebGLState:",q)}}function K(q){return f[q]!==void 0?f[q]:a.getParameter(q)}function yt(q,gt){f[q]!==gt&&(a.pixelStorei(q,gt),f[q]=gt)}function W(q){be.equals(q)===!1&&(a.scissor(q.x,q.y,q.z,q.w),be.copy(q))}function Q(q){re.equals(q)===!1&&(a.viewport(q.x,q.y,q.z,q.w),re.copy(q))}function lt(q,gt){let j=l.get(gt);j===void 0&&(j=new WeakMap,l.set(gt,j));let vt=j.get(q);vt===void 0&&(vt=a.getUniformBlockIndex(gt,q.name),j.set(q,vt))}function ht(q,gt){let vt=l.get(gt).get(q);c.get(gt)!==vt&&(a.uniformBlockBinding(gt,vt,q.__bindingPointIndex),c.set(gt,vt))}function Vt(){a.disable(a.BLEND),a.disable(a.CULL_FACE),a.disable(a.DEPTH_TEST),a.disable(a.POLYGON_OFFSET_FILL),a.disable(a.SCISSOR_TEST),a.disable(a.STENCIL_TEST),a.disable(a.SAMPLE_ALPHA_TO_COVERAGE),a.blendEquation(a.FUNC_ADD),a.blendFunc(a.ONE,a.ZERO),a.blendFuncSeparate(a.ONE,a.ZERO,a.ONE,a.ZERO),a.blendColor(0,0,0,0),a.colorMask(!0,!0,!0,!0),a.clearColor(0,0,0,0),a.depthMask(!0),a.depthFunc(a.LESS),r.setReversed(!1),a.clearDepth(1),a.stencilMask(4294967295),a.stencilFunc(a.ALWAYS,0,4294967295),a.stencilOp(a.KEEP,a.KEEP,a.KEEP),a.clearStencil(0),a.cullFace(a.BACK),a.frontFace(a.CCW),a.polygonOffset(0,0),a.activeTexture(a.TEXTURE0),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,null),a.bindFramebuffer(a.READ_FRAMEBUFFER,null),a.useProgram(null),a.lineWidth(1),a.scissor(0,0,a.canvas.width,a.canvas.height),a.viewport(0,0,a.canvas.width,a.canvas.height),a.pixelStorei(a.PACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,a.BROWSER_DEFAULT_WEBGL),a.pixelStorei(a.PACK_ROW_LENGTH,0),a.pixelStorei(a.PACK_SKIP_PIXELS,0),a.pixelStorei(a.PACK_SKIP_ROWS,0),a.pixelStorei(a.UNPACK_ROW_LENGTH,0),a.pixelStorei(a.UNPACK_IMAGE_HEIGHT,0),a.pixelStorei(a.UNPACK_SKIP_PIXELS,0),a.pixelStorei(a.UNPACK_SKIP_ROWS,0),a.pixelStorei(a.UNPACK_SKIP_IMAGES,0),u={},f={},at=null,rt={},d={},p=new WeakMap,v=[],x=null,g=!1,m=null,_=null,T=null,M=null,w=null,S=null,R=null,y=new xt(0,0,0),A=0,C=!1,D=null,N=null,O=null,F=null,H=null,be.set(0,0,a.canvas.width,a.canvas.height),re.set(0,0,a.canvas.width,a.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:ot,disable:_t,bindFramebuffer:Yt,drawBuffers:At,useProgram:$t,setBlending:ft,setMaterial:pt,setFlipSided:mt,setCullFace:bt,setLineWidth:kt,setPolygonOffset:zt,setScissorTest:Jt,activeTexture:ie,bindTexture:G,unbindTexture:Me,compressedTexImage2D:le,compressedTexImage3D:U,texImage2D:z,texImage3D:V,pixelStorei:yt,getParameter:K,updateUBOMapping:lt,uniformBlockBinding:ht,texStorage2D:L,texStorage3D:k,texSubImage2D:P,texSubImage3D:b,compressedTexSubImage2D:h,compressedTexSubImage3D:E,scissor:W,viewport:Q,reset:Vt}}function ey(a,t,e,i,n,s,r){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new dt,u=new WeakMap,f=new Set,d,p=new WeakMap,v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(U,P){return v?new OffscreenCanvas(U,P):Xs("canvas")}function g(U,P,b){let h=1,E=le(U);if((E.width>b||E.height>b)&&(h=b/Math.max(E.width,E.height)),h<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){let L=Math.floor(h*E.width),k=Math.floor(h*E.height);d===void 0&&(d=x(L,k));let z=P?x(L,k):d;return z.width=L,z.height=k,z.getContext("2d").drawImage(U,0,0,L,k),Ht("WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+L+"x"+k+")."),z}else return"data"in U&&Ht("WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),U;return U}function m(U){return U.generateMipmaps}function _(U){a.generateMipmap(U)}function T(U){return U.isWebGLCubeRenderTarget?a.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?a.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?a.TEXTURE_2D_ARRAY:a.TEXTURE_2D}function M(U,P,b,h,E,L=!1){if(U!==null){if(a[U]!==void 0)return a[U];Ht("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let k;h&&(k=t.get("EXT_texture_norm16"),k||Ht("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let z=P;if(P===a.RED&&(b===a.FLOAT&&(z=a.R32F),b===a.HALF_FLOAT&&(z=a.R16F),b===a.UNSIGNED_BYTE&&(z=a.R8),b===a.UNSIGNED_SHORT&&k&&(z=k.R16_EXT),b===a.SHORT&&k&&(z=k.R16_SNORM_EXT)),P===a.RED_INTEGER&&(b===a.UNSIGNED_BYTE&&(z=a.R8UI),b===a.UNSIGNED_SHORT&&(z=a.R16UI),b===a.UNSIGNED_INT&&(z=a.R32UI),b===a.BYTE&&(z=a.R8I),b===a.SHORT&&(z=a.R16I),b===a.INT&&(z=a.R32I)),P===a.RG&&(b===a.FLOAT&&(z=a.RG32F),b===a.HALF_FLOAT&&(z=a.RG16F),b===a.UNSIGNED_BYTE&&(z=a.RG8),b===a.UNSIGNED_SHORT&&k&&(z=k.RG16_EXT),b===a.SHORT&&k&&(z=k.RG16_SNORM_EXT)),P===a.RG_INTEGER&&(b===a.UNSIGNED_BYTE&&(z=a.RG8UI),b===a.UNSIGNED_SHORT&&(z=a.RG16UI),b===a.UNSIGNED_INT&&(z=a.RG32UI),b===a.BYTE&&(z=a.RG8I),b===a.SHORT&&(z=a.RG16I),b===a.INT&&(z=a.RG32I)),P===a.RGB_INTEGER&&(b===a.UNSIGNED_BYTE&&(z=a.RGB8UI),b===a.UNSIGNED_SHORT&&(z=a.RGB16UI),b===a.UNSIGNED_INT&&(z=a.RGB32UI),b===a.BYTE&&(z=a.RGB8I),b===a.SHORT&&(z=a.RGB16I),b===a.INT&&(z=a.RGB32I)),P===a.RGBA_INTEGER&&(b===a.UNSIGNED_BYTE&&(z=a.RGBA8UI),b===a.UNSIGNED_SHORT&&(z=a.RGBA16UI),b===a.UNSIGNED_INT&&(z=a.RGBA32UI),b===a.BYTE&&(z=a.RGBA8I),b===a.SHORT&&(z=a.RGBA16I),b===a.INT&&(z=a.RGBA32I)),P===a.RGB&&(b===a.UNSIGNED_SHORT&&k&&(z=k.RGB16_EXT),b===a.SHORT&&k&&(z=k.RGB16_SNORM_EXT),b===a.UNSIGNED_INT_5_9_9_9_REV&&(z=a.RGB9_E5),b===a.UNSIGNED_INT_10F_11F_11F_REV&&(z=a.R11F_G11F_B10F)),P===a.RGBA){let V=L?Ws:xe.getTransfer(E);b===a.FLOAT&&(z=a.RGBA32F),b===a.HALF_FLOAT&&(z=a.RGBA16F),b===a.UNSIGNED_BYTE&&(z=V===Ae?a.SRGB8_ALPHA8:a.RGBA8),b===a.UNSIGNED_SHORT&&k&&(z=k.RGBA16_EXT),b===a.SHORT&&k&&(z=k.RGBA16_SNORM_EXT),b===a.UNSIGNED_SHORT_4_4_4_4&&(z=a.RGBA4),b===a.UNSIGNED_SHORT_5_5_5_1&&(z=a.RGB5_A1)}return(z===a.R16F||z===a.R32F||z===a.RG16F||z===a.RG32F||z===a.RGBA16F||z===a.RGBA32F)&&t.get("EXT_color_buffer_float"),z}function w(U,P){let b;return U?P===null||P===Qi||P===bs?b=a.DEPTH24_STENCIL8:P===Vi?b=a.DEPTH32F_STENCIL8:P===ys&&(b=a.DEPTH24_STENCIL8,Ht("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):P===null||P===Qi||P===bs?b=a.DEPTH_COMPONENT24:P===Vi?b=a.DEPTH_COMPONENT32F:P===ys&&(b=a.DEPTH_COMPONENT16),b}function S(U,P){return m(U)===!0||U.isFramebufferTexture&&U.minFilter!==ri&&U.minFilter!==Oe?Math.log2(Math.max(P.width,P.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?P.mipmaps.length:1}function R(U){let P=U.target;P.removeEventListener("dispose",R),A(P),P.isVideoTexture&&u.delete(P),P.isHTMLTexture&&f.delete(P)}function y(U){let P=U.target;P.removeEventListener("dispose",y),D(P)}function A(U){let P=i.get(U);if(P.__webglInit===void 0)return;let b=U.source,h=p.get(b);if(h){let E=h[P.__cacheKey];E.usedTimes--,E.usedTimes===0&&C(U),Object.keys(h).length===0&&p.delete(b)}i.remove(U)}function C(U){let P=i.get(U);a.deleteTexture(P.__webglTexture);let b=U.source,h=p.get(b);delete h[P.__cacheKey],r.memory.textures--}function D(U){let P=i.get(U);if(U.depthTexture&&(U.depthTexture.dispose(),i.remove(U.depthTexture)),U.isWebGLCubeRenderTarget)for(let h=0;h<6;h++){if(Array.isArray(P.__webglFramebuffer[h]))for(let E=0;E<P.__webglFramebuffer[h].length;E++)a.deleteFramebuffer(P.__webglFramebuffer[h][E]);else a.deleteFramebuffer(P.__webglFramebuffer[h]);P.__webglDepthbuffer&&a.deleteRenderbuffer(P.__webglDepthbuffer[h])}else{if(Array.isArray(P.__webglFramebuffer))for(let h=0;h<P.__webglFramebuffer.length;h++)a.deleteFramebuffer(P.__webglFramebuffer[h]);else a.deleteFramebuffer(P.__webglFramebuffer);if(P.__webglDepthbuffer&&a.deleteRenderbuffer(P.__webglDepthbuffer),P.__webglMultisampledFramebuffer&&a.deleteFramebuffer(P.__webglMultisampledFramebuffer),P.__webglColorRenderbuffer)for(let h=0;h<P.__webglColorRenderbuffer.length;h++)P.__webglColorRenderbuffer[h]&&a.deleteRenderbuffer(P.__webglColorRenderbuffer[h]);P.__webglDepthRenderbuffer&&a.deleteRenderbuffer(P.__webglDepthRenderbuffer)}let b=U.textures;for(let h=0,E=b.length;h<E;h++){let L=i.get(b[h]);L.__webglTexture&&(a.deleteTexture(L.__webglTexture),r.memory.textures--),i.remove(b[h])}i.remove(U)}let N=0;function O(){N=0}function F(){return N}function H(U){N=U}function Y(){let U=N;return U>=n.maxTextures&&Ht("WebGLTextures: Trying to use "+(U+1)+" texture units while this GPU supports only "+n.maxTextures),N+=1,U}function Z(U){let P=[];return P.push(U.wrapS),P.push(U.wrapT),P.push(U.wrapR||0),P.push(U.magFilter),P.push(U.minFilter),P.push(U.anisotropy),P.push(U.internalFormat),P.push(U.format),P.push(U.type),P.push(U.generateMipmaps),P.push(U.premultiplyAlpha),P.push(U.flipY),P.push(U.unpackAlignment),P.push(U.colorSpace),P.join()}function ct(U,P){let b=i.get(U);if(U.isVideoTexture&&G(U),U.isRenderTargetTexture===!1&&U.isExternalTexture!==!0&&U.version>0&&b.__version!==U.version){let h=U.image;if(h===null)Ht("WebGLRenderer: Texture marked for update but no image data found.");else if(h.complete===!1)Ht("WebGLRenderer: Texture marked for update but image is incomplete");else{_t(b,U,P);return}}else U.isExternalTexture&&(b.__webglTexture=U.sourceTexture?U.sourceTexture:null);e.bindTexture(a.TEXTURE_2D,b.__webglTexture,a.TEXTURE0+P)}function tt(U,P){let b=i.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&b.__version!==U.version){_t(b,U,P);return}else U.isExternalTexture&&(b.__webglTexture=U.sourceTexture?U.sourceTexture:null);e.bindTexture(a.TEXTURE_2D_ARRAY,b.__webglTexture,a.TEXTURE0+P)}function at(U,P){let b=i.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&b.__version!==U.version){_t(b,U,P);return}e.bindTexture(a.TEXTURE_3D,b.__webglTexture,a.TEXTURE0+P)}function rt(U,P){let b=i.get(U);if(U.isCubeDepthTexture!==!0&&U.version>0&&b.__version!==U.version){Yt(b,U,P);return}e.bindTexture(a.TEXTURE_CUBE_MAP,b.__webglTexture,a.TEXTURE0+P)}let Ut={[os]:a.REPEAT,[rn]:a.CLAMP_TO_EDGE,[wo]:a.MIRRORED_REPEAT},Rt={[ri]:a.NEAREST,[Qd]:a.NEAREST_MIPMAP_NEAREST,[xr]:a.NEAREST_MIPMAP_LINEAR,[Oe]:a.LINEAR,[oc]:a.LINEAR_MIPMAP_NEAREST,[fn]:a.LINEAR_MIPMAP_LINEAR},be={[af]:a.NEVER,[lf]:a.ALWAYS,[sf]:a.LESS,[Wc]:a.LEQUAL,[rf]:a.EQUAL,[qc]:a.GEQUAL,[of]:a.GREATER,[cf]:a.NOTEQUAL};function re(U,P){if(P.type===Vi&&t.has("OES_texture_float_linear")===!1&&(P.magFilter===Oe||P.magFilter===oc||P.magFilter===xr||P.magFilter===fn||P.minFilter===Oe||P.minFilter===oc||P.minFilter===xr||P.minFilter===fn)&&Ht("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),a.texParameteri(U,a.TEXTURE_WRAP_S,Ut[P.wrapS]),a.texParameteri(U,a.TEXTURE_WRAP_T,Ut[P.wrapT]),(U===a.TEXTURE_3D||U===a.TEXTURE_2D_ARRAY)&&a.texParameteri(U,a.TEXTURE_WRAP_R,Ut[P.wrapR]),a.texParameteri(U,a.TEXTURE_MAG_FILTER,Rt[P.magFilter]),a.texParameteri(U,a.TEXTURE_MIN_FILTER,Rt[P.minFilter]),P.compareFunction&&(a.texParameteri(U,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(U,a.TEXTURE_COMPARE_FUNC,be[P.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(P.magFilter===ri||P.minFilter!==xr&&P.minFilter!==fn||P.type===Vi&&t.has("OES_texture_float_linear")===!1)return;if(P.anisotropy>1||i.get(P).__currentAnisotropy){let b=t.get("EXT_texture_filter_anisotropic");a.texParameterf(U,b.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(P.anisotropy,n.getMaxAnisotropy())),i.get(P).__currentAnisotropy=P.anisotropy}}}function ve(U,P){let b=!1;U.__webglInit===void 0&&(U.__webglInit=!0,P.addEventListener("dispose",R));let h=P.source,E=p.get(h);E===void 0&&(E={},p.set(h,E));let L=Z(P);if(L!==U.__cacheKey){E[L]===void 0&&(E[L]={texture:a.createTexture(),usedTimes:0},r.memory.textures++,b=!0),E[L].usedTimes++;let k=E[U.__cacheKey];k!==void 0&&(E[U.__cacheKey].usedTimes--,k.usedTimes===0&&C(P)),U.__cacheKey=L,U.__webglTexture=E[L].texture}return b}function nt(U,P,b){return Math.floor(Math.floor(U/b)/P)}function ot(U,P,b,h){let L=U.updateRanges;if(L.length===0)e.texSubImage2D(a.TEXTURE_2D,0,0,0,P.width,P.height,b,h,P.data);else{L.sort((yt,W)=>yt.start-W.start);let k=0;for(let yt=1;yt<L.length;yt++){let W=L[k],Q=L[yt],lt=W.start+W.count,ht=nt(Q.start,P.width,4),Vt=nt(W.start,P.width,4);Q.start<=lt+1&&ht===Vt&&nt(Q.start+Q.count-1,P.width,4)===ht?W.count=Math.max(W.count,Q.start+Q.count-W.start):(++k,L[k]=Q)}L.length=k+1;let z=e.getParameter(a.UNPACK_ROW_LENGTH),V=e.getParameter(a.UNPACK_SKIP_PIXELS),K=e.getParameter(a.UNPACK_SKIP_ROWS);e.pixelStorei(a.UNPACK_ROW_LENGTH,P.width);for(let yt=0,W=L.length;yt<W;yt++){let Q=L[yt],lt=Math.floor(Q.start/4),ht=Math.ceil(Q.count/4),Vt=lt%P.width,q=Math.floor(lt/P.width),gt=ht,j=1;e.pixelStorei(a.UNPACK_SKIP_PIXELS,Vt),e.pixelStorei(a.UNPACK_SKIP_ROWS,q),e.texSubImage2D(a.TEXTURE_2D,0,Vt,q,gt,j,b,h,P.data)}U.clearUpdateRanges(),e.pixelStorei(a.UNPACK_ROW_LENGTH,z),e.pixelStorei(a.UNPACK_SKIP_PIXELS,V),e.pixelStorei(a.UNPACK_SKIP_ROWS,K)}}function _t(U,P,b){let h=a.TEXTURE_2D;(P.isDataArrayTexture||P.isCompressedArrayTexture)&&(h=a.TEXTURE_2D_ARRAY),P.isData3DTexture&&(h=a.TEXTURE_3D);let E=ve(U,P),L=P.source;e.bindTexture(h,U.__webglTexture,a.TEXTURE0+b);let k=i.get(L);if(L.version!==k.__version||E===!0){if(e.activeTexture(a.TEXTURE0+b),(typeof ImageBitmap<"u"&&P.image instanceof ImageBitmap)===!1){let j=xe.getPrimaries(xe.workingColorSpace),vt=P.colorSpace===In?null:xe.getPrimaries(P.colorSpace),Mt=P.colorSpace===In||j===vt?a.NONE:a.BROWSER_DEFAULT_WEBGL;e.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,P.flipY),e.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),e.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt)}e.pixelStorei(a.UNPACK_ALIGNMENT,P.unpackAlignment);let V=g(P.image,!1,n.maxTextureSize);V=Me(P,V);let K=s.convert(P.format,P.colorSpace),yt=s.convert(P.type),W=M(P.internalFormat,K,yt,P.normalized,P.colorSpace,P.isVideoTexture);re(h,P);let Q,lt=P.mipmaps,ht=P.isVideoTexture!==!0,Vt=k.__version===void 0||E===!0,q=L.dataReady,gt=S(P,V);if(P.isDepthTexture)W=w(P.format===Qn,P.type),Vt&&(ht?e.texStorage2D(a.TEXTURE_2D,1,W,V.width,V.height):e.texImage2D(a.TEXTURE_2D,0,W,V.width,V.height,0,K,yt,null));else if(P.isDataTexture)if(lt.length>0){ht&&Vt&&e.texStorage2D(a.TEXTURE_2D,gt,W,lt[0].width,lt[0].height);for(let j=0,vt=lt.length;j<vt;j++)Q=lt[j],ht?q&&e.texSubImage2D(a.TEXTURE_2D,j,0,0,Q.width,Q.height,K,yt,Q.data):e.texImage2D(a.TEXTURE_2D,j,W,Q.width,Q.height,0,K,yt,Q.data);P.generateMipmaps=!1}else ht?(Vt&&e.texStorage2D(a.TEXTURE_2D,gt,W,V.width,V.height),q&&ot(P,V,K,yt)):e.texImage2D(a.TEXTURE_2D,0,W,V.width,V.height,0,K,yt,V.data);else if(P.isCompressedTexture)if(P.isCompressedArrayTexture){ht&&Vt&&e.texStorage3D(a.TEXTURE_2D_ARRAY,gt,W,lt[0].width,lt[0].height,V.depth);for(let j=0,vt=lt.length;j<vt;j++)if(Q=lt[j],P.format!==_i)if(K!==null)if(ht){if(q)if(P.layerUpdates.size>0){let Mt=Xu(Q.width,Q.height,P.format,P.type);for(let ut of P.layerUpdates){let Bt=Q.data.subarray(ut*Mt/Q.data.BYTES_PER_ELEMENT,(ut+1)*Mt/Q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(a.TEXTURE_2D_ARRAY,j,0,0,ut,Q.width,Q.height,1,K,Bt)}}else e.compressedTexSubImage3D(a.TEXTURE_2D_ARRAY,j,0,0,0,Q.width,Q.height,V.depth,K,Q.data)}else e.compressedTexImage3D(a.TEXTURE_2D_ARRAY,j,W,Q.width,Q.height,V.depth,0,Q.data,0,0);else Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ht?q&&e.texSubImage3D(a.TEXTURE_2D_ARRAY,j,0,0,0,Q.width,Q.height,V.depth,K,yt,Q.data):e.texImage3D(a.TEXTURE_2D_ARRAY,j,W,Q.width,Q.height,V.depth,0,K,yt,Q.data);P.layerUpdates.size>0&&P.clearLayerUpdates()}else{ht&&Vt&&e.texStorage2D(a.TEXTURE_2D,gt,W,lt[0].width,lt[0].height);for(let j=0,vt=lt.length;j<vt;j++)Q=lt[j],P.format!==_i?K!==null?ht?q&&e.compressedTexSubImage2D(a.TEXTURE_2D,j,0,0,Q.width,Q.height,K,Q.data):e.compressedTexImage2D(a.TEXTURE_2D,j,W,Q.width,Q.height,0,Q.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ht?q&&e.texSubImage2D(a.TEXTURE_2D,j,0,0,Q.width,Q.height,K,yt,Q.data):e.texImage2D(a.TEXTURE_2D,j,W,Q.width,Q.height,0,K,yt,Q.data)}else if(P.isDataArrayTexture)if(ht){if(Vt&&e.texStorage3D(a.TEXTURE_2D_ARRAY,gt,W,V.width,V.height,V.depth),q)if(P.layerUpdates.size>0){let j=Xu(V.width,V.height,P.format,P.type);for(let vt of P.layerUpdates){let Mt=V.data.subarray(vt*j/V.data.BYTES_PER_ELEMENT,(vt+1)*j/V.data.BYTES_PER_ELEMENT);e.texSubImage3D(a.TEXTURE_2D_ARRAY,0,0,0,vt,V.width,V.height,1,K,yt,Mt)}P.clearLayerUpdates()}else e.texSubImage3D(a.TEXTURE_2D_ARRAY,0,0,0,0,V.width,V.height,V.depth,K,yt,V.data)}else e.texImage3D(a.TEXTURE_2D_ARRAY,0,W,V.width,V.height,V.depth,0,K,yt,V.data);else if(P.isData3DTexture)ht?(Vt&&e.texStorage3D(a.TEXTURE_3D,gt,W,V.width,V.height,V.depth),q&&e.texSubImage3D(a.TEXTURE_3D,0,0,0,0,V.width,V.height,V.depth,K,yt,V.data)):e.texImage3D(a.TEXTURE_3D,0,W,V.width,V.height,V.depth,0,K,yt,V.data);else if(P.isFramebufferTexture){if(Vt)if(ht)e.texStorage2D(a.TEXTURE_2D,gt,W,V.width,V.height);else{let j=V.width,vt=V.height;for(let Mt=0;Mt<gt;Mt++)e.texImage2D(a.TEXTURE_2D,Mt,W,j,vt,0,K,yt,null),j>>=1,vt>>=1}}else if(P.isHTMLTexture){if("texElementImage2D"in a){let j=a.canvas;if(j.hasAttribute("layoutsubtree")||j.setAttribute("layoutsubtree","true"),V.parentNode!==j){j.appendChild(V),f.add(P),j.onpaint=vt=>{let Mt=vt.changedElements;for(let ut of f)Mt.includes(ut.image)&&(ut.needsUpdate=!0)},j.requestPaint();return}if(a.texElementImage2D.length===3)a.texElementImage2D(a.TEXTURE_2D,a.RGBA8,V);else{let Mt=a.RGBA,ut=a.RGBA,Bt=a.UNSIGNED_BYTE;a.texElementImage2D(a.TEXTURE_2D,0,Mt,ut,Bt,V)}a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE)}}else if(lt.length>0){if(ht&&Vt){let j=le(lt[0]);e.texStorage2D(a.TEXTURE_2D,gt,W,j.width,j.height)}for(let j=0,vt=lt.length;j<vt;j++)Q=lt[j],ht?q&&e.texSubImage2D(a.TEXTURE_2D,j,0,0,K,yt,Q):e.texImage2D(a.TEXTURE_2D,j,W,K,yt,Q);P.generateMipmaps=!1}else if(ht){if(Vt){let j=le(V);e.texStorage2D(a.TEXTURE_2D,gt,W,j.width,j.height)}q&&e.texSubImage2D(a.TEXTURE_2D,0,0,0,K,yt,V)}else e.texImage2D(a.TEXTURE_2D,0,W,K,yt,V);m(P)&&_(h),k.__version=L.version,P.onUpdate&&P.onUpdate(P)}U.__version=P.version}function Yt(U,P,b){if(P.image.length!==6)return;let h=ve(U,P),E=P.source;e.bindTexture(a.TEXTURE_CUBE_MAP,U.__webglTexture,a.TEXTURE0+b);let L=i.get(E);if(E.version!==L.__version||h===!0){e.activeTexture(a.TEXTURE0+b);let k=xe.getPrimaries(xe.workingColorSpace),z=P.colorSpace===In?null:xe.getPrimaries(P.colorSpace),V=P.colorSpace===In||k===z?a.NONE:a.BROWSER_DEFAULT_WEBGL;e.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,P.flipY),e.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),e.pixelStorei(a.UNPACK_ALIGNMENT,P.unpackAlignment),e.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,V);let K=P.isCompressedTexture||P.image[0].isCompressedTexture,yt=P.image[0]&&P.image[0].isDataTexture,W=[];for(let ut=0;ut<6;ut++)!K&&!yt?W[ut]=g(P.image[ut],!0,n.maxCubemapSize):W[ut]=yt?P.image[ut].image:P.image[ut],W[ut]=Me(P,W[ut]);let Q=W[0],lt=s.convert(P.format,P.colorSpace),ht=s.convert(P.type),Vt=M(P.internalFormat,lt,ht,P.normalized,P.colorSpace),q=P.isVideoTexture!==!0,gt=L.__version===void 0||h===!0,j=E.dataReady,vt=S(P,Q);re(a.TEXTURE_CUBE_MAP,P);let Mt;if(K){q&&gt&&e.texStorage2D(a.TEXTURE_CUBE_MAP,vt,Vt,Q.width,Q.height);for(let ut=0;ut<6;ut++){Mt=W[ut].mipmaps;for(let Bt=0;Bt<Mt.length;Bt++){let Ft=Mt[Bt];P.format!==_i?lt!==null?q?j&&e.compressedTexSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt,0,0,Ft.width,Ft.height,lt,Ft.data):e.compressedTexImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt,Vt,Ft.width,Ft.height,0,Ft.data):Ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):q?j&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt,0,0,Ft.width,Ft.height,lt,ht,Ft.data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt,Vt,Ft.width,Ft.height,0,lt,ht,Ft.data)}}}else{if(Mt=P.mipmaps,q&&gt){Mt.length>0&&vt++;let ut=le(W[0]);e.texStorage2D(a.TEXTURE_CUBE_MAP,vt,Vt,ut.width,ut.height)}for(let ut=0;ut<6;ut++)if(yt){q?j&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,W[ut].width,W[ut].height,lt,ht,W[ut].data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Vt,W[ut].width,W[ut].height,0,lt,ht,W[ut].data);for(let Bt=0;Bt<Mt.length;Bt++){let Le=Mt[Bt].image[ut].image;q?j&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt+1,0,0,Le.width,Le.height,lt,ht,Le.data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt+1,Vt,Le.width,Le.height,0,lt,ht,Le.data)}}else{q?j&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,lt,ht,W[ut]):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Vt,lt,ht,W[ut]);for(let Bt=0;Bt<Mt.length;Bt++){let Ft=Mt[Bt];q?j&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt+1,0,0,lt,ht,Ft.image[ut]):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+ut,Bt+1,Vt,lt,ht,Ft.image[ut])}}}m(P)&&_(a.TEXTURE_CUBE_MAP),L.__version=E.version,P.onUpdate&&P.onUpdate(P)}U.__version=P.version}function At(U,P,b,h,E,L){let k=s.convert(b.format,b.colorSpace),z=s.convert(b.type),V=M(b.internalFormat,k,z,b.normalized,b.colorSpace),K=i.get(P),yt=i.get(b);if(yt.__renderTarget=P,!K.__hasExternalTextures){let W=Math.max(1,P.width>>L),Q=Math.max(1,P.height>>L);E===a.TEXTURE_3D||E===a.TEXTURE_2D_ARRAY?e.texImage3D(E,L,V,W,Q,P.depth,0,k,z,null):e.texImage2D(E,L,V,W,Q,0,k,z,null)}e.bindFramebuffer(a.FRAMEBUFFER,U),ie(P)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,h,E,yt.__webglTexture,0,Jt(P)):(E===a.TEXTURE_2D||E>=a.TEXTURE_CUBE_MAP_POSITIVE_X&&E<=a.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&a.framebufferTexture2D(a.FRAMEBUFFER,h,E,yt.__webglTexture,L),e.bindFramebuffer(a.FRAMEBUFFER,null)}function $t(U,P,b){if(a.bindRenderbuffer(a.RENDERBUFFER,U),P.depthBuffer){let h=P.depthTexture,E=h&&h.isDepthTexture?h.type:null,L=w(P.stencilBuffer,E),k=P.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;ie(P)?o.renderbufferStorageMultisampleEXT(a.RENDERBUFFER,Jt(P),L,P.width,P.height):b?a.renderbufferStorageMultisample(a.RENDERBUFFER,Jt(P),L,P.width,P.height):a.renderbufferStorage(a.RENDERBUFFER,L,P.width,P.height),a.framebufferRenderbuffer(a.FRAMEBUFFER,k,a.RENDERBUFFER,U)}else{let h=P.textures;for(let E=0;E<h.length;E++){let L=h[E],k=s.convert(L.format,L.colorSpace),z=s.convert(L.type),V=M(L.internalFormat,k,z,L.normalized,L.colorSpace);ie(P)?o.renderbufferStorageMultisampleEXT(a.RENDERBUFFER,Jt(P),V,P.width,P.height):b?a.renderbufferStorageMultisample(a.RENDERBUFFER,Jt(P),V,P.width,P.height):a.renderbufferStorage(a.RENDERBUFFER,V,P.width,P.height)}}a.bindRenderbuffer(a.RENDERBUFFER,null)}function Se(U,P,b){let h=P.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(a.FRAMEBUFFER,U),!(P.depthTexture&&P.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let E=i.get(P.depthTexture);if(E.__renderTarget=P,(!E.__webglTexture||P.depthTexture.image.width!==P.width||P.depthTexture.image.height!==P.height)&&(P.depthTexture.image.width=P.width,P.depthTexture.image.height=P.height,P.depthTexture.needsUpdate=!0),h){if(E.__webglInit===void 0&&(E.__webglInit=!0,P.depthTexture.addEventListener("dispose",R)),E.__webglTexture===void 0){E.__webglTexture=a.createTexture(),e.bindTexture(a.TEXTURE_CUBE_MAP,E.__webglTexture),re(a.TEXTURE_CUBE_MAP,P.depthTexture);let K=s.convert(P.depthTexture.format),yt=s.convert(P.depthTexture.type),W;P.depthTexture.format===on?W=a.DEPTH_COMPONENT24:P.depthTexture.format===Qn&&(W=a.DEPTH24_STENCIL8);for(let Q=0;Q<6;Q++)a.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,W,P.width,P.height,0,K,yt,null)}}else ct(P.depthTexture,0);let L=E.__webglTexture,k=Jt(P),z=h?a.TEXTURE_CUBE_MAP_POSITIVE_X+b:a.TEXTURE_2D,V=P.depthTexture.format===Qn?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;if(P.depthTexture.format===on)ie(P)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,V,z,L,0,k):a.framebufferTexture2D(a.FRAMEBUFFER,V,z,L,0);else if(P.depthTexture.format===Qn)ie(P)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,V,z,L,0,k):a.framebufferTexture2D(a.FRAMEBUFFER,V,z,L,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function it(U){let P=i.get(U),b=U.isWebGLCubeRenderTarget===!0;if(P.__boundDepthTexture!==U.depthTexture){let h=U.depthTexture;if(P.__depthDisposeCallback&&P.__depthDisposeCallback(),h){let E=()=>{delete P.__boundDepthTexture,delete P.__depthDisposeCallback,h.removeEventListener("dispose",E)};h.addEventListener("dispose",E),P.__depthDisposeCallback=E}P.__boundDepthTexture=h}if(U.depthTexture&&!P.__autoAllocateDepthBuffer)if(b)for(let h=0;h<6;h++)Se(P.__webglFramebuffer[h],U,h);else{let h=U.texture.mipmaps;h&&h.length>0?Se(P.__webglFramebuffer[0],U,0):Se(P.__webglFramebuffer,U,0)}else if(b){P.__webglDepthbuffer=[];for(let h=0;h<6;h++)if(e.bindFramebuffer(a.FRAMEBUFFER,P.__webglFramebuffer[h]),P.__webglDepthbuffer[h]===void 0)P.__webglDepthbuffer[h]=a.createRenderbuffer(),$t(P.__webglDepthbuffer[h],U,!1);else{let E=U.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,L=P.__webglDepthbuffer[h];a.bindRenderbuffer(a.RENDERBUFFER,L),a.framebufferRenderbuffer(a.FRAMEBUFFER,E,a.RENDERBUFFER,L)}}else{let h=U.texture.mipmaps;if(h&&h.length>0?e.bindFramebuffer(a.FRAMEBUFFER,P.__webglFramebuffer[0]):e.bindFramebuffer(a.FRAMEBUFFER,P.__webglFramebuffer),P.__webglDepthbuffer===void 0)P.__webglDepthbuffer=a.createRenderbuffer(),$t(P.__webglDepthbuffer,U,!1);else{let E=U.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,L=P.__webglDepthbuffer;a.bindRenderbuffer(a.RENDERBUFFER,L),a.framebufferRenderbuffer(a.FRAMEBUFFER,E,a.RENDERBUFFER,L)}}e.bindFramebuffer(a.FRAMEBUFFER,null)}function ft(U,P,b){let h=i.get(U);P!==void 0&&At(h.__webglFramebuffer,U,U.texture,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,0),b!==void 0&&it(U)}function pt(U){let P=U.texture,b=i.get(U),h=i.get(P);U.addEventListener("dispose",y);let E=U.textures,L=U.isWebGLCubeRenderTarget===!0,k=E.length>1;if(k||(h.__webglTexture===void 0&&(h.__webglTexture=a.createTexture()),h.__version=P.version,r.memory.textures++),L){b.__webglFramebuffer=[];for(let z=0;z<6;z++)if(P.mipmaps&&P.mipmaps.length>0){b.__webglFramebuffer[z]=[];for(let V=0;V<P.mipmaps.length;V++)b.__webglFramebuffer[z][V]=a.createFramebuffer()}else b.__webglFramebuffer[z]=a.createFramebuffer()}else{if(P.mipmaps&&P.mipmaps.length>0){b.__webglFramebuffer=[];for(let z=0;z<P.mipmaps.length;z++)b.__webglFramebuffer[z]=a.createFramebuffer()}else b.__webglFramebuffer=a.createFramebuffer();if(k)for(let z=0,V=E.length;z<V;z++){let K=i.get(E[z]);K.__webglTexture===void 0&&(K.__webglTexture=a.createTexture(),r.memory.textures++)}if(U.samples>0&&ie(U)===!1){b.__webglMultisampledFramebuffer=a.createFramebuffer(),b.__webglColorRenderbuffer=[],e.bindFramebuffer(a.FRAMEBUFFER,b.__webglMultisampledFramebuffer);for(let z=0;z<E.length;z++){let V=E[z];b.__webglColorRenderbuffer[z]=a.createRenderbuffer(),a.bindRenderbuffer(a.RENDERBUFFER,b.__webglColorRenderbuffer[z]);let K=s.convert(V.format,V.colorSpace),yt=s.convert(V.type),W=M(V.internalFormat,K,yt,V.normalized,V.colorSpace,U.isXRRenderTarget===!0),Q=Jt(U);a.renderbufferStorageMultisample(a.RENDERBUFFER,Q,W,U.width,U.height),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+z,a.RENDERBUFFER,b.__webglColorRenderbuffer[z])}a.bindRenderbuffer(a.RENDERBUFFER,null),U.depthBuffer&&(b.__webglDepthRenderbuffer=a.createRenderbuffer(),$t(b.__webglDepthRenderbuffer,U,!0)),e.bindFramebuffer(a.FRAMEBUFFER,null)}}if(L){e.bindTexture(a.TEXTURE_CUBE_MAP,h.__webglTexture),re(a.TEXTURE_CUBE_MAP,P);for(let z=0;z<6;z++)if(P.mipmaps&&P.mipmaps.length>0)for(let V=0;V<P.mipmaps.length;V++)At(b.__webglFramebuffer[z][V],U,P,a.COLOR_ATTACHMENT0,a.TEXTURE_CUBE_MAP_POSITIVE_X+z,V);else At(b.__webglFramebuffer[z],U,P,a.COLOR_ATTACHMENT0,a.TEXTURE_CUBE_MAP_POSITIVE_X+z,0);m(P)&&_(a.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(k){for(let z=0,V=E.length;z<V;z++){let K=E[z],yt=i.get(K),W=a.TEXTURE_2D;(U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(W=U.isWebGL3DRenderTarget?a.TEXTURE_3D:a.TEXTURE_2D_ARRAY),e.bindTexture(W,yt.__webglTexture),re(W,K),At(b.__webglFramebuffer,U,K,a.COLOR_ATTACHMENT0+z,W,0),m(K)&&_(W)}e.unbindTexture()}else{let z=a.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(z=U.isWebGL3DRenderTarget?a.TEXTURE_3D:a.TEXTURE_2D_ARRAY),e.bindTexture(z,h.__webglTexture),re(z,P),P.mipmaps&&P.mipmaps.length>0)for(let V=0;V<P.mipmaps.length;V++)At(b.__webglFramebuffer[V],U,P,a.COLOR_ATTACHMENT0,z,V);else At(b.__webglFramebuffer,U,P,a.COLOR_ATTACHMENT0,z,0);m(P)&&_(z),e.unbindTexture()}U.depthBuffer&&it(U)}function mt(U){let P=U.textures;for(let b=0,h=P.length;b<h;b++){let E=P[b];if(m(E)){let L=T(U),k=i.get(E).__webglTexture;e.bindTexture(L,k),_(L),e.unbindTexture()}}}let bt=[],kt=[];function zt(U){if(U.samples>0){if(ie(U)===!1){let P=U.textures,b=U.width,h=U.height,E=a.COLOR_BUFFER_BIT,L=U.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,k=i.get(U),z=P.length>1;if(z)for(let K=0;K<P.length;K++)e.bindFramebuffer(a.FRAMEBUFFER,k.__webglMultisampledFramebuffer),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+K,a.RENDERBUFFER,null),e.bindFramebuffer(a.FRAMEBUFFER,k.__webglFramebuffer),a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0+K,a.TEXTURE_2D,null,0);e.bindFramebuffer(a.READ_FRAMEBUFFER,k.__webglMultisampledFramebuffer);let V=U.texture.mipmaps;V&&V.length>0?e.bindFramebuffer(a.DRAW_FRAMEBUFFER,k.__webglFramebuffer[0]):e.bindFramebuffer(a.DRAW_FRAMEBUFFER,k.__webglFramebuffer);for(let K=0;K<P.length;K++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(E|=a.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(E|=a.STENCIL_BUFFER_BIT)),z){a.framebufferRenderbuffer(a.READ_FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.RENDERBUFFER,k.__webglColorRenderbuffer[K]);let yt=i.get(P[K]).__webglTexture;a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,yt,0)}a.blitFramebuffer(0,0,b,h,0,0,b,h,E,a.NEAREST),c===!0&&(bt.length=0,kt.length=0,bt.push(a.COLOR_ATTACHMENT0+K),U.depthBuffer&&U.storeMultisampledDepthBuffer===!1&&(bt.push(L),kt.push(L),a.invalidateFramebuffer(a.DRAW_FRAMEBUFFER,kt)),a.invalidateFramebuffer(a.READ_FRAMEBUFFER,bt))}if(e.bindFramebuffer(a.READ_FRAMEBUFFER,null),e.bindFramebuffer(a.DRAW_FRAMEBUFFER,null),z)for(let K=0;K<P.length;K++){e.bindFramebuffer(a.FRAMEBUFFER,k.__webglMultisampledFramebuffer),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+K,a.RENDERBUFFER,k.__webglColorRenderbuffer[K]);let yt=i.get(P[K]).__webglTexture;e.bindFramebuffer(a.FRAMEBUFFER,k.__webglFramebuffer),a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0+K,a.TEXTURE_2D,yt,0)}e.bindFramebuffer(a.DRAW_FRAMEBUFFER,k.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.storeMultisampledDepthBuffer===!1&&c){let P=U.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;a.invalidateFramebuffer(a.DRAW_FRAMEBUFFER,[P])}}}function Jt(U){return Math.min(n.maxSamples,U.samples)}function ie(U){let P=i.get(U);return U.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&P.__useRenderToTexture!==!1}function G(U){let P=r.render.frame;u.get(U)!==P&&(u.set(U,P),U.update())}function Me(U,P){let b=U.colorSpace,h=U.format,E=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||b!==Gs&&b!==In&&(xe.getTransfer(b)===Ae?(h!==_i||E!==Di)&&Ht("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Kt("WebGLTextures: Unsupported texture color space:",b)),P}function le(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(l.width=U.naturalWidth||U.width,l.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(l.width=U.displayWidth,l.height=U.displayHeight):(l.width=U.width,l.height=U.height),l}this.allocateTextureUnit=Y,this.resetTextureUnits=O,this.getTextureUnits=F,this.setTextureUnits=H,this.setTexture2D=ct,this.setTexture2DArray=tt,this.setTexture3D=at,this.setTextureCube=rt,this.rebindTextures=ft,this.setupRenderTarget=pt,this.updateRenderTargetMipmap=mt,this.updateMultisampleRenderTarget=zt,this.setupDepthRenderbuffer=it,this.setupFrameBufferTexture=At,this.useMultisampledRTT=ie,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function iy(a,t){function e(i,n=In){let s,r=xe.getTransfer(n);if(i===Di)return a.UNSIGNED_BYTE;if(i===lc)return a.UNSIGNED_SHORT_4_4_4_4;if(i===uc)return a.UNSIGNED_SHORT_5_5_5_1;if(i===Nu)return a.UNSIGNED_INT_5_9_9_9_REV;if(i===Uu)return a.UNSIGNED_INT_10F_11F_11F_REV;if(i===Lu)return a.BYTE;if(i===Du)return a.SHORT;if(i===ys)return a.UNSIGNED_SHORT;if(i===cc)return a.INT;if(i===Qi)return a.UNSIGNED_INT;if(i===Vi)return a.FLOAT;if(i===bi)return a.HALF_FLOAT;if(i===Fu)return a.ALPHA;if(i===Ou)return a.RGB;if(i===_i)return a.RGBA;if(i===on)return a.DEPTH_COMPONENT;if(i===Qn)return a.DEPTH_STENCIL;if(i===Bu)return a.RED;if(i===hc)return a.RED_INTEGER;if(i===ta)return a.RG;if(i===dc)return a.RG_INTEGER;if(i===fc)return a.RGBA_INTEGER;if(i===yr||i===br||i===_r||i===Mr)if(r===Ae)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===yr)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===br)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===_r)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Mr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===yr)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===br)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===_r)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Mr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===pc||i===mc||i===gc||i===vc)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===pc)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===mc)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===gc)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===vc)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===xc||i===yc||i===bc||i===_c||i===Mc||i===Sr||i===Sc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===xc||i===yc)return r===Ae?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===bc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===_c)return s.COMPRESSED_R11_EAC;if(i===Mc)return s.COMPRESSED_SIGNED_R11_EAC;if(i===Sr)return s.COMPRESSED_RG11_EAC;if(i===Sc)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Ec||i===Tc||i===wc||i===Ac||i===Rc||i===Cc||i===Pc||i===Ic||i===Lc||i===Dc||i===Nc||i===Uc||i===Fc||i===Oc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Ec)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Tc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===wc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ac)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Rc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Cc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Pc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ic)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Lc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Dc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Nc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Uc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Fc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Oc)return r===Ae?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Bc||i===zc||i===kc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===Bc)return r===Ae?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===zc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===kc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Hc||i===Vc||i===Er||i===Gc)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===Hc)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Vc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Er)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Gc)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===bs?a.UNSIGNED_INT_24_8:a[i]!==void 0?a[i]:null}return{convert:e}}function ry(a,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,Gu(a)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function n(g,m,_,T,M){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?s(g,m):m.isMeshLambertMaterial?(s(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(s(g,m),f(g,m)):m.isMeshPhongMaterial?(s(g,m),u(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(s(g,m),d(g,m),m.isMeshPhysicalMaterial&&p(g,m,M)):m.isMeshMatcapMaterial?(s(g,m),v(g,m)):m.isMeshDepthMaterial?s(g,m):m.isMeshDistanceMaterial?(s(g,m),x(g,m)):m.isMeshNormalMaterial?s(g,m):m.isLineBasicMaterial?(r(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?c(g,m,_,T):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===ei&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===ei&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let _=t.get(m),T=_.envMap,M=_.envMapRotation;T&&(g.envMap.value=T,g.envMapRotation.value.setFromMatrix4(sy.makeRotationFromEuler(M)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply($f),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function r(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,_,T){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*_,g.scale.value=T*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function f(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function p(g,m,_){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===ei&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let _=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function oy(a,t,e,i){let n={},s={},r=[],o=a.getParameter(a.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,w){let S=w.program;i.uniformBlockBinding(M,S)}function l(M,w){let S=n[M.id];S===void 0&&(g(M),S=u(M),n[M.id]=S,M.addEventListener("dispose",_));let R=w.program;i.updateUBOMapping(M,R);let y=t.render.frame;s[M.id]!==y&&(d(M),s[M.id]=y)}function u(M){let w=f();M.__bindingPointIndex=w;let S=a.createBuffer(),R=M.__size,y=M.usage;return a.bindBuffer(a.UNIFORM_BUFFER,S),a.bufferData(a.UNIFORM_BUFFER,R,y),a.bindBuffer(a.UNIFORM_BUFFER,null),a.bindBufferBase(a.UNIFORM_BUFFER,w,S),S}function f(){for(let M=0;M<o;M++)if(r.indexOf(M)===-1)return r.push(M),M;return Kt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){let w=n[M.id],S=M.uniforms,R=M.__cache;a.bindBuffer(a.UNIFORM_BUFFER,w);for(let y=0,A=S.length;y<A;y++){let C=S[y];if(Array.isArray(C))for(let D=0,N=C.length;D<N;D++)p(C[D],y,D,R);else p(C,y,0,R)}a.bindBuffer(a.UNIFORM_BUFFER,null)}function p(M,w,S,R){if(x(M,w,S,R)===!0){let y=M.__offset,A=M.value;if(Array.isArray(A)){let C=0;for(let D=0;D<A.length;D++){let N=A[D],O=m(N);v(N,M.__data,C),typeof N!="number"&&typeof N!="boolean"&&!N.isMatrix3&&!ArrayBuffer.isView(N)&&(C+=O.storage/Float32Array.BYTES_PER_ELEMENT)}}else v(A,M.__data,0);a.bufferSubData(a.UNIFORM_BUFFER,y,M.__data)}}function v(M,w,S){typeof M=="number"||typeof M=="boolean"?w[0]=M:M.isMatrix3?(w[0]=M.elements[0],w[1]=M.elements[1],w[2]=M.elements[2],w[3]=0,w[4]=M.elements[3],w[5]=M.elements[4],w[6]=M.elements[5],w[7]=0,w[8]=M.elements[6],w[9]=M.elements[7],w[10]=M.elements[8],w[11]=0):ArrayBuffer.isView(M)?w.set(new M.constructor(M.buffer,M.byteOffset,w.length)):M.toArray(w,S)}function x(M,w,S,R){let y=M.value,A=w+"_"+S;if(R[A]===void 0)return typeof y=="number"||typeof y=="boolean"?R[A]=y:ArrayBuffer.isView(y)?R[A]=y.slice():R[A]=y.clone(),!0;{let C=R[A];if(typeof y=="number"||typeof y=="boolean"){if(C!==y)return R[A]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(C.equals(y)===!1)return C.copy(y),!0}}return!1}function g(M){let w=M.uniforms,S=0,R=16;for(let A=0,C=w.length;A<C;A++){let D=Array.isArray(w[A])?w[A]:[w[A]];for(let N=0,O=D.length;N<O;N++){let F=D[N],H=Array.isArray(F.value)?F.value:[F.value];for(let Y=0,Z=H.length;Y<Z;Y++){let ct=H[Y],tt=m(ct),at=S%R,rt=at%tt.boundary,Ut=at+rt;S+=rt,Ut!==0&&R-Ut<tt.storage&&(S+=R-Ut),F.__data=new Float32Array(tt.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=S,S+=tt.storage}}}let y=S%R;return y>0&&(S+=R-y),M.__size=S,M.__cache={},this}function m(M){let w={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(w.boundary=4,w.storage=4):M.isVector2?(w.boundary=8,w.storage=8):M.isVector3||M.isColor?(w.boundary=16,w.storage=12):M.isVector4?(w.boundary=16,w.storage=16):M.isMatrix3?(w.boundary=48,w.storage=48):M.isMatrix4?(w.boundary=64,w.storage=64):M.isTexture?Ht("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(w.boundary=16,w.storage=M.byteLength):Ht("WebGLRenderer: Unsupported uniform value type.",M),w}function _(M){let w=M.target;w.removeEventListener("dispose",_);let S=r.indexOf(w.__bindingPointIndex);r.splice(S,1),a.deleteBuffer(n[w.id]),delete n[w.id],delete s[w.id]}function T(){for(let M in n)a.deleteBuffer(n[M]);r=[],n={},s={}}return{bind:c,update:l,dispose:T}}function ly(){return pn===null&&(pn=new _a(cy,16,16,ta,bi),pn.name="DFG_LUT",pn.minFilter=Oe,pn.magFilter=Oe,pn.wrapS=rn,pn.wrapT=rn,pn.generateMipmaps=!1,pn.needsUpdate=!0),pn}var Mm,Sm,Em,Tm,wm,Am,Rm,Cm,Pm,Im,Lm,Dm,Nm,Um,Fm,Om,Bm,zm,km,Hm,Vm,Gm,Wm,qm,Xm,Ym,Zm,jm,$m,Jm,Km,Qm,t1,e1,i1,n1,a1,s1,r1,o1,c1,l1,u1,h1,d1,f1,p1,m1,g1,v1,x1,y1,b1,_1,M1,S1,E1,T1,w1,A1,R1,C1,P1,I1,L1,D1,N1,U1,F1,O1,B1,z1,k1,H1,V1,G1,W1,q1,X1,Y1,Z1,j1,$1,J1,K1,Q1,tg,eg,ig,ng,ag,sg,rg,og,cg,lg,ug,hg,dg,fg,pg,mg,gg,vg,xg,yg,bg,_g,Mg,Sg,Eg,Tg,wg,Ag,Rg,Cg,Pg,Ig,Lg,Dg,Ng,Ug,Fg,Og,Bg,zg,kg,Hg,Vg,Gg,Wg,qg,Xg,Yg,Zg,jg,$g,Jg,Kg,Qg,tv,ev,he,St,mn,Xc,iv,qf,Ms,cv,lv,uv,Tr,Sf,Qu,th,eh,ih,hv,La,Zc,jc,Mv,Xf,sh,Yf,Zf,jf,Af,Rf,Cf,Pf,If,rh,oh,ch,nh,Ss,hx,dx,Nf,gx,Yc,Mx,Sx,Tx,Ax,Cx,Ix,Dx,Ox,uh,hh,qx,jx,$x,Jx,Kx,Gf,wr,ah,ny,ay,dh,fh,sy,$f,cy,pn,$c,Ai=Qe(()=>{Ku();Ku();Mm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sm=`#ifdef USE_ALPHAHASH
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
#endif`,Em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Am=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rm=`#ifdef USE_AOMAP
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
#endif`,Cm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pm=`#ifdef USE_BATCHING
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
#endif`,Im=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Lm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Nm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Um=`#ifdef USE_IRIDESCENCE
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
#endif`,Fm=`#ifdef USE_BUMPMAP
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
#endif`,Om=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Bm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Gm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Wm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,qm=`#define PI 3.141592653589793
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
} // validated`,Xm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ym=`vec3 transformedNormal = objectNormal;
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
#endif`,Zm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,$m=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Km="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,t1=`#ifdef USE_ENVMAP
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
#endif`,e1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,i1=`#ifdef USE_ENVMAP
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
#endif`,n1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,a1=`#ifdef USE_ENVMAP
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
#endif`,s1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,r1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,o1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,c1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,l1=`#ifdef USE_GRADIENTMAP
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
}`,u1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,h1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,d1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,f1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,p1=`#ifdef USE_ENVMAP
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
#endif`,m1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,g1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,v1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,x1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,y1=`PhysicalMaterial material;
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
#endif`,b1=`uniform sampler2D dfgLUT;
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
}`,_1=`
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
#endif`,M1=`#if defined( RE_IndirectDiffuse )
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
#endif`,S1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,E1=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,T1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,w1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,A1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,R1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,C1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,P1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,I1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,L1=`#if defined( USE_POINTS_UV )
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
#endif`,D1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,N1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,U1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,F1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,O1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,B1=`#ifdef USE_MORPHTARGETS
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
#endif`,z1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,H1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,V1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,W1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,q1=`#ifdef USE_NORMALMAP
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
#endif`,X1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Y1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Z1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,j1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,J1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,K1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Q1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,tg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,eg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ig=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ng=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ag=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,rg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,og=`float getShadowMask() {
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
}`,cg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lg=`#ifdef USE_SKINNING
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
#endif`,ug=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hg=`#ifdef USE_SKINNING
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
#endif`,dg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,fg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,pg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,mg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,gg=`#ifdef USE_TRANSMISSION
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
#endif`,vg=`#ifdef USE_TRANSMISSION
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
#endif`,xg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_g=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Mg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Sg=`uniform sampler2D t2D;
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
}`,Eg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,wg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ag=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rg=`#include <common>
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
}`,Cg=`#if DEPTH_PACKING == 3200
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
}`,Pg=`#define DISTANCE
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
}`,Ig=`#define DISTANCE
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
}`,Lg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Dg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ng=`uniform float scale;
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
}`,Ug=`uniform vec3 diffuse;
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
}`,Fg=`#include <common>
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
}`,Og=`uniform vec3 diffuse;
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
}`,Bg=`#define LAMBERT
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
}`,zg=`#define LAMBERT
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
}`,kg=`#define MATCAP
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
}`,Hg=`#define MATCAP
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
}`,Vg=`#define NORMAL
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
}`,Gg=`#define NORMAL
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
}`,Wg=`#define PHONG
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
}`,qg=`#define PHONG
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
}`,Xg=`#define STANDARD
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
}`,Yg=`#define STANDARD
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
}`,Zg=`#define TOON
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
}`,jg=`#define TOON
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
}`,$g=`uniform float size;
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
}`,Jg=`uniform vec3 diffuse;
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
}`,Kg=`#include <common>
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
}`,Qg=`uniform vec3 color;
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
}`,tv=`uniform float rotation;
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
}`,ev=`uniform vec3 diffuse;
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
}`,he={alphahash_fragment:Mm,alphahash_pars_fragment:Sm,alphamap_fragment:Em,alphamap_pars_fragment:Tm,alphatest_fragment:wm,alphatest_pars_fragment:Am,aomap_fragment:Rm,aomap_pars_fragment:Cm,batching_pars_vertex:Pm,batching_vertex:Im,begin_vertex:Lm,beginnormal_vertex:Dm,bsdfs:Nm,iridescence_fragment:Um,bumpmap_pars_fragment:Fm,clipping_planes_fragment:Om,clipping_planes_pars_fragment:Bm,clipping_planes_pars_vertex:zm,clipping_planes_vertex:km,color_fragment:Hm,color_pars_fragment:Vm,color_pars_vertex:Gm,color_vertex:Wm,common:qm,cube_uv_reflection_fragment:Xm,defaultnormal_vertex:Ym,displacementmap_pars_vertex:Zm,displacementmap_vertex:jm,emissivemap_fragment:$m,emissivemap_pars_fragment:Jm,colorspace_fragment:Km,colorspace_pars_fragment:Qm,envmap_fragment:t1,envmap_common_pars_fragment:e1,envmap_pars_fragment:i1,envmap_pars_vertex:n1,envmap_physical_pars_fragment:p1,envmap_vertex:a1,fog_vertex:s1,fog_pars_vertex:r1,fog_fragment:o1,fog_pars_fragment:c1,gradientmap_pars_fragment:l1,lightmap_pars_fragment:u1,lights_lambert_fragment:h1,lights_lambert_pars_fragment:d1,lights_pars_begin:f1,lights_toon_fragment:m1,lights_toon_pars_fragment:g1,lights_phong_fragment:v1,lights_phong_pars_fragment:x1,lights_physical_fragment:y1,lights_physical_pars_fragment:b1,lights_fragment_begin:_1,lights_fragment_maps:M1,lights_fragment_end:S1,lightprobes_pars_fragment:E1,logdepthbuf_fragment:T1,logdepthbuf_pars_fragment:w1,logdepthbuf_pars_vertex:A1,logdepthbuf_vertex:R1,map_fragment:C1,map_pars_fragment:P1,map_particle_fragment:I1,map_particle_pars_fragment:L1,metalnessmap_fragment:D1,metalnessmap_pars_fragment:N1,morphinstance_vertex:U1,morphcolor_vertex:F1,morphnormal_vertex:O1,morphtarget_pars_vertex:B1,morphtarget_vertex:z1,normal_fragment_begin:k1,normal_fragment_maps:H1,normal_pars_fragment:V1,normal_pars_vertex:G1,normal_vertex:W1,normalmap_pars_fragment:q1,clearcoat_normal_fragment_begin:X1,clearcoat_normal_fragment_maps:Y1,clearcoat_pars_fragment:Z1,iridescence_pars_fragment:j1,opaque_fragment:$1,packing:J1,premultiplied_alpha_fragment:K1,project_vertex:Q1,dithering_fragment:tg,dithering_pars_fragment:eg,roughnessmap_fragment:ig,roughnessmap_pars_fragment:ng,shadowmap_pars_fragment:ag,shadowmap_pars_vertex:sg,shadowmap_vertex:rg,shadowmask_pars_fragment:og,skinbase_vertex:cg,skinning_pars_vertex:lg,skinning_vertex:ug,skinnormal_vertex:hg,specularmap_fragment:dg,specularmap_pars_fragment:fg,tonemapping_fragment:pg,tonemapping_pars_fragment:mg,transmission_fragment:gg,transmission_pars_fragment:vg,uv_pars_fragment:xg,uv_pars_vertex:yg,uv_vertex:bg,worldpos_vertex:_g,background_vert:Mg,background_frag:Sg,backgroundCube_vert:Eg,backgroundCube_frag:Tg,cube_vert:wg,cube_frag:Ag,depth_vert:Rg,depth_frag:Cg,distance_vert:Pg,distance_frag:Ig,equirect_vert:Lg,equirect_frag:Dg,linedashed_vert:Ng,linedashed_frag:Ug,meshbasic_vert:Fg,meshbasic_frag:Og,meshlambert_vert:Bg,meshlambert_frag:zg,meshmatcap_vert:kg,meshmatcap_frag:Hg,meshnormal_vert:Vg,meshnormal_frag:Gg,meshphong_vert:Wg,meshphong_frag:qg,meshphysical_vert:Xg,meshphysical_frag:Yg,meshtoon_vert:Zg,meshtoon_frag:jg,points_vert:$g,points_frag:Jg,shadow_vert:Kg,shadow_frag:Qg,sprite_vert:tv,sprite_frag:ev},St={common:{diffuse:{value:new xt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ee},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ee}},envmap:{envMap:{value:null},envMapRotation:{value:new ee},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ee}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ee}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ee},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ee},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ee},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ee}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ee}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ee}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new xt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new xt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0},uvTransform:{value:new ee}},sprite:{diffuse:{value:new xt(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ee},alphaMap:{value:null},alphaMapTransform:{value:new ee},alphaTest:{value:0}}},mn={basic:{uniforms:mi([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:he.meshbasic_vert,fragmentShader:he.meshbasic_frag},lambert:{uniforms:mi([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new xt(0)},envMapIntensity:{value:1}}]),vertexShader:he.meshlambert_vert,fragmentShader:he.meshlambert_frag},phong:{uniforms:mi([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new xt(0)},specular:{value:new xt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:he.meshphong_vert,fragmentShader:he.meshphong_frag},standard:{uniforms:mi([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new xt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:he.meshphysical_vert,fragmentShader:he.meshphysical_frag},toon:{uniforms:mi([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new xt(0)}}]),vertexShader:he.meshtoon_vert,fragmentShader:he.meshtoon_frag},matcap:{uniforms:mi([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:he.meshmatcap_vert,fragmentShader:he.meshmatcap_frag},points:{uniforms:mi([St.points,St.fog]),vertexShader:he.points_vert,fragmentShader:he.points_frag},dashed:{uniforms:mi([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:he.linedashed_vert,fragmentShader:he.linedashed_frag},depth:{uniforms:mi([St.common,St.displacementmap]),vertexShader:he.depth_vert,fragmentShader:he.depth_frag},normal:{uniforms:mi([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:he.meshnormal_vert,fragmentShader:he.meshnormal_frag},sprite:{uniforms:mi([St.sprite,St.fog]),vertexShader:he.sprite_vert,fragmentShader:he.sprite_frag},background:{uniforms:{uvTransform:{value:new ee},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:he.background_vert,fragmentShader:he.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ee}},vertexShader:he.backgroundCube_vert,fragmentShader:he.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:he.cube_vert,fragmentShader:he.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:he.equirect_vert,fragmentShader:he.equirect_frag},distance:{uniforms:mi([St.common,St.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:he.distance_vert,fragmentShader:he.distance_frag},shadow:{uniforms:mi([St.lights,St.fog,{color:{value:new xt(0)},opacity:{value:1}}]),vertexShader:he.shadow_vert,fragmentShader:he.shadow_frag}};mn.physical={uniforms:mi([mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ee},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ee},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ee},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ee},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ee},sheen:{value:0},sheenColor:{value:new xt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ee},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ee},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ee},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ee},attenuationDistance:{value:0},attenuationColor:{value:new xt(0)},specularColor:{value:new xt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ee},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ee},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ee}}]),vertexShader:he.meshphysical_vert,fragmentShader:he.meshphysical_frag};Xc={r:0,b:0,g:0},iv=new te,qf=new ee;qf.set(-1,0,0,0,1,0,0,0,1);Ms=4,cv=6,lv=20,uv=256,Tr=new Pn,Sf=new xt,Qu=null,th=0,eh=0,ih=!1,hv=new B,La=new B,Zc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,i=.1,n=100,s={}){let{size:r=256,position:o=hv}=s;Qu=this._renderer.getRenderTarget(),th=this._renderer.getActiveCubeFace(),eh=this._renderer.getActiveMipmapLevel(),ih=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,i,n,c,o),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Tf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Qu,th,eh),this._renderer.xr.enabled=ih,t.scissorTest=!1,_s(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Kn||t.mapping===Ca?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Qu=this._renderer.getRenderTarget(),th=this._renderer.getActiveCubeFace(),eh=this._renderer.getActiveMipmapLevel(),ih=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Oe,minFilter:Oe,generateMipmaps:!1,type:bi,format:_i,colorSpace:Gs,depthBuffer:!1},n=Ef(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ef(t,e,i);let{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=dv(s)),this._blurMaterial=pv(s,t,e),this._ggxMaterial=fv(s,t,e)}return n}_compileMaterial(t){let e=new Qt(new ge,t);this._renderer.compile(e,Tr)}_sceneToCubeUV(t,e,i,n,s){let c=new si(90,1,e,i),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],f=this._renderer,d=f.autoClear,p=f.toneMapping;f.getClearColor(Sf),f.toneMapping=Ki,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(n),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Qt(new oi,new ki({name:"PMREM.Background",side:ei,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,m=!1,_=t.background;_?_.isColor&&(g.color.copy(_),t.background=null,m=!0):(g.color.copy(Sf),m=!0);for(let T=0;T<6;T++){let M=T%3;M===0?(c.up.set(0,l[T],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x+u[T],s.y,s.z)):M===1?(c.up.set(0,0,l[T]),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y+u[T],s.z)):(c.up.set(0,l[T],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y,s.z+u[T]));let w=this._cubeSize;_s(n,M*w,T>2?w:0,w,w),f.setRenderTarget(n),m&&f.render(x,c),f.render(t,c)}f.toneMapping=p,f.autoClear=d,t.background=_}_textureToCubeUV(t,e){let i=this._renderer,n=t.mapping===Kn||t.mapping===Ca;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=wf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Tf());let s=n?this._cubemapMaterial:this._equirectMaterial,r=this._lodMeshes[0];r.material=s;let o=s.uniforms;o.envMap.value=t;let c=this._cubeSize;_s(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(r,Tr)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let n=this._lodMeshes.length;for(let s=1;s<n;s++)this._applyGGXFilter(t,s-1,s);e.autoClear=i}_applyGGXFilter(t,e,i){let n=this._renderer,s=this._pingPongRenderTarget,r=this._ggxMaterial,o=this._lodMeshes[i];o.material=r;let c=r.uniforms,l=i/(this._lodMeshes.length-1),u=e/(this._lodMeshes.length-1),f=Math.sqrt(l*l-u*u),d=l*1.25,p=f*d,{_lodMax:v}=this,x=this._sizeLods[i],g=3*x*(i>v-Ms?i-v+Ms:0),m=4*(this._cubeSize-x);c.envMap.value=t.texture,c.roughness.value=p,c.mipInt.value=v-e,_s(s,g,m,3*x,2*x),n.setRenderTarget(s),n.render(o,Tr),c.envMap.value=s.texture,c.roughness.value=0,c.mipInt.value=v-i,_s(t,g,m,3*x,2*x),n.setRenderTarget(t),n.render(o,Tr)}_blur(t,e,i,n){let s=this._pingPongRenderTarget,r=Math.min(n,Math.PI)/Math.SQRT2;this._blurPass(t,s,e,i,r),this._blurPass(s,t,i,i,r)}_blurPass(t,e,i,n,s){let r=this._renderer,o=this._blurMaterial,c=this._lodMeshes[n];c.material=o;let l=o.uniforms;l.envMap.value=t.texture,l.sigma.value=s,l.mipInt.value=this._lodMax-i;let u=this._sizeLods[n],f=3*u*(n>this._lodMax-Ms?n-this._lodMax+Ms:0),d=4*(this._cubeSize-u);_s(e,f,d,3*u,2*u),r.setRenderTarget(e),r.render(c,Tr)}};jc=class extends ze{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new tr(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new oi(5,5,5),s=new Zt({name:"CubemapFromEquirect",uniforms:Ia(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ei,blending:hn});s.uniforms.tEquirect.value=e;let r=new Qt(n,s),o=e.minFilter;return e.minFilter===fn&&(e.minFilter=Oe),new ic(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let s=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,i,n);t.setRenderTarget(s)}};Mv={[Eu]:"LINEAR_TONE_MAPPING",[Tu]:"REINHARD_TONE_MAPPING",[wu]:"CINEON_TONE_MAPPING",[Au]:"ACES_FILMIC_TONE_MAPPING",[Cu]:"AGX_TONE_MAPPING",[Pu]:"NEUTRAL_TONE_MAPPING",[Ru]:"CUSTOM_TONE_MAPPING"};Xf=new vi,sh=new qn(1,1),Yf=new Ys,Zf=new Io,jf=new tr,Af=[],Rf=[],Cf=new Float32Array(16),Pf=new Float32Array(9),If=new Float32Array(4);rh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Gv(e.type)}},oh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=lx(e.type)}},ch=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let s=0,r=n.length;s!==r;++s){let o=n[s];o.setValue(t,e[o.id],i)}}},nh=/(\w+)(\])?(\[|\.)?/g;Ss=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){let o=t.getActiveUniform(e,r),c=t.getUniformLocation(e,o.name);ux(o,c,this)}let n=[],s=[];for(let r of this.seq)r.type===t.SAMPLER_2D_SHADOW||r.type===t.SAMPLER_CUBE_SHADOW||r.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(r):s.push(r);n.length>0&&(this.seq=n.concat(s))}setValue(t,e,i,n){let s=this.map[e];s!==void 0&&s.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let s=0,r=e.length;s!==r;++s){let o=e[s],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.id in e&&i.push(r)}return i}};hx=37297,dx=0;Nf=new ee;gx={[Eu]:"Linear",[Tu]:"Reinhard",[wu]:"Cineon",[Au]:"ACESFilmic",[Cu]:"AgX",[Pu]:"Neutral",[Ru]:"Custom"};Yc=new B;Mx=/^[ \t]*#include +<([\w\d./]+)>/gm;Sx=new Map;Tx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;Ax={[gr]:"SHADOWMAP_TYPE_PCF",[xs]:"SHADOWMAP_TYPE_VSM"};Cx={[Kn]:"ENVMAP_TYPE_CUBE",[Ca]:"ENVMAP_TYPE_CUBE",[vr]:"ENVMAP_TYPE_CUBE_UV"};Ix={[Ca]:"ENVMAP_MODE_REFRACTION"};Dx={[Su]:"ENVMAP_BLENDING_MULTIPLY",[$d]:"ENVMAP_BLENDING_MIX",[Jd]:"ENVMAP_BLENDING_ADD"};Ox=0,uh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new hh(t),e.set(t,i)),i}},hh=class{constructor(t){this.id=Ox++,this.code=t,this.usedTimes=0}};qx=0;jx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$x=`uniform sampler2D shadow_pass;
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
}`,Jx=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],Kx=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Gf=new te,wr=new B,ah=new B;ny=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ay=`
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

}`,dh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new er(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Zt({vertexShader:ny,fragmentShader:ay,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Qt(new $e(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},fh=class extends cn{constructor(t,e){super();let i=this,n=null,s=1,r=null,o="local-floor",c=1,l=null,u=null,f=null,d=null,p=null,v=null,x=typeof XRWebGLBinding<"u",g=new dh,m={},_=e.getContextAttributes(),T=null,M=null,w=[],S=[],R=new dt,y=null,A=null,C=new si;C.viewport=new pe;let D=new si;D.viewport=new pe;let N=[C,D],O=new nc,F=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(nt){let ot=w[nt];return ot===void 0&&(ot=new us,w[nt]=ot),ot.getTargetRaySpace()},this.getControllerGrip=function(nt){let ot=w[nt];return ot===void 0&&(ot=new us,w[nt]=ot),ot.getGripSpace()},this.getHand=function(nt){let ot=w[nt];return ot===void 0&&(ot=new us,w[nt]=ot),ot.getHandSpace()};function Y(nt){let ot=S.indexOf(nt.inputSource);if(ot===-1)return;let _t=w[ot];_t!==void 0&&(_t.update(nt.inputSource,nt.frame,l||r),_t.dispatchEvent({type:nt.type,data:nt.inputSource}))}function Z(){n.removeEventListener("select",Y),n.removeEventListener("selectstart",Y),n.removeEventListener("selectend",Y),n.removeEventListener("squeeze",Y),n.removeEventListener("squeezestart",Y),n.removeEventListener("squeezeend",Y),n.removeEventListener("end",Z),n.removeEventListener("inputsourceschange",ct);for(let nt=0;nt<w.length;nt++){let ot=S[nt];ot!==null&&(S[nt]=null,w[nt].disconnect(ot))}F=null,H=null,g.reset();for(let nt in m)delete m[nt];if(t.setRenderTarget(T),p=null,d=null,f=null,n=null,M=null,ve.stop(),i.isPresenting=!1,t.setPixelRatio(y),t.setSize(R.width,R.height,!1),A!==null){let nt=A.camera;nt.fov=A.fov,nt.zoom=A.zoom,nt.updateProjectionMatrix(),A=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(nt){s=nt,i.isPresenting===!0&&Ht("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(nt){o=nt,i.isPresenting===!0&&Ht("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(nt){l=nt},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(n,e)),f},this.getFrame=function(){return v},this.getSession=function(){return n},this.setSession=async function(nt){if(n=nt,n!==null){if(T=t.getRenderTarget(),n.addEventListener("select",Y),n.addEventListener("selectstart",Y),n.addEventListener("selectend",Y),n.addEventListener("squeeze",Y),n.addEventListener("squeezestart",Y),n.addEventListener("squeezeend",Y),n.addEventListener("end",Z),n.addEventListener("inputsourceschange",ct),_.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(R),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let _t=null,Yt=null,At=null;_.depth&&(At=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,_t=_.stencil?Qn:on,Yt=_.stencil?bs:Qi);let $t={colorFormat:e.RGBA8,depthFormat:At,scaleFactor:s};f=this.getBinding(),d=f.createProjectionLayer($t),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new ze(d.textureWidth,d.textureHeight,{format:_i,type:Di,depthTexture:new qn(d.textureWidth,d.textureHeight,Yt,void 0,void 0,void 0,void 0,void 0,void 0,_t),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let _t={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(n,e,_t),n.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new ze(p.framebufferWidth,p.framebufferHeight,{format:_i,type:Di,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await n.requestReferenceSpace(o),ve.setContext(n),ve.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ct(nt){for(let ot=0;ot<nt.removed.length;ot++){let _t=nt.removed[ot],Yt=S.indexOf(_t);Yt>=0&&(S[Yt]=null,w[Yt].disconnect(_t))}for(let ot=0;ot<nt.added.length;ot++){let _t=nt.added[ot],Yt=S.indexOf(_t);if(Yt===-1){for(let $t=0;$t<w.length;$t++)if($t>=S.length){S.push(_t),Yt=$t;break}else if(S[$t]===null){S[$t]=_t,Yt=$t;break}if(Yt===-1)break}let At=w[Yt];At&&At.connect(_t)}}let tt=new B,at=new B;function rt(nt,ot,_t){tt.setFromMatrixPosition(ot.matrixWorld),at.setFromMatrixPosition(_t.matrixWorld);let Yt=tt.distanceTo(at),At=ot.projectionMatrix.elements,$t=_t.projectionMatrix.elements,Se=At[14]/(At[10]-1),it=At[14]/(At[10]+1),ft=(At[9]+1)/At[5],pt=(At[9]-1)/At[5],mt=(At[8]-1)/At[0],bt=($t[8]+1)/$t[0],kt=Se*mt,zt=Se*bt,Jt=Yt/(-mt+bt),ie=Jt*-mt;if(ot.matrixWorld.decompose(nt.position,nt.quaternion,nt.scale),nt.translateX(ie),nt.translateZ(Jt),nt.matrixWorld.compose(nt.position,nt.quaternion,nt.scale),nt.matrixWorldInverse.copy(nt.matrixWorld).invert(),At[10]===-1)nt.projectionMatrix.copy(ot.projectionMatrix),nt.projectionMatrixInverse.copy(ot.projectionMatrixInverse);else{let G=Se+Jt,Me=it+Jt,le=kt-ie,U=zt+(Yt-ie),P=ft*it/Me*G,b=pt*it/Me*G;nt.projectionMatrix.makePerspective(le,U,P,b,G,Me),nt.projectionMatrixInverse.copy(nt.projectionMatrix).invert()}}function Ut(nt,ot){ot===null?nt.matrixWorld.copy(nt.matrix):nt.matrixWorld.multiplyMatrices(ot.matrixWorld,nt.matrix),nt.matrixWorldInverse.copy(nt.matrixWorld).invert()}this.updateCamera=function(nt){if(n===null)return;let ot=nt.near,_t=nt.far;g.texture!==null&&(g.depthNear>0&&(ot=g.depthNear),g.depthFar>0&&(_t=g.depthFar)),O.near=D.near=C.near=ot,O.far=D.far=C.far=_t,(F!==O.near||H!==O.far)&&(n.updateRenderState({depthNear:O.near,depthFar:O.far}),F=O.near,H=O.far),O.layers.mask=nt.layers.mask|6,C.layers.mask=O.layers.mask&-5,D.layers.mask=O.layers.mask&-3;let Yt=nt.parent,At=O.cameras;Ut(O,Yt);for(let $t=0;$t<At.length;$t++)Ut(At[$t],Yt);At.length===2?rt(O,C,D):O.projectionMatrix.copy(C.projectionMatrix),A===null&&nt.isPerspectiveCamera&&(A={camera:nt,fov:nt.fov,zoom:nt.zoom}),Rt(nt,O,Yt)};function Rt(nt,ot,_t){_t===null?nt.matrix.copy(ot.matrixWorld):(nt.matrix.copy(_t.matrixWorld),nt.matrix.invert(),nt.matrix.multiply(ot.matrixWorld)),nt.matrix.decompose(nt.position,nt.quaternion,nt.scale),nt.updateMatrixWorld(!0),nt.projectionMatrix.copy(ot.projectionMatrix),nt.projectionMatrixInverse.copy(ot.projectionMatrixInverse),nt.isPerspectiveCamera&&(nt.fov=Ro*2*Math.atan(1/nt.projectionMatrix.elements[5]),nt.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(nt){c=nt,d!==null&&(d.fixedFoveation=nt),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=nt)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(O)},this.getCameraTexture=function(nt){return m[nt]};let be=null;function re(nt,ot){if(u=ot.getViewerPose(l||r),v=ot,u!==null){let _t=u.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let Yt=!1;_t.length!==O.cameras.length&&(O.cameras.length=0,Yt=!0);for(let it=0;it<_t.length;it++){let ft=_t[it],pt=null;if(p!==null)pt=p.getViewport(ft);else{let bt=f.getViewSubImage(d,ft);pt=bt.viewport,it===0&&(t.setRenderTargetTextures(M,bt.colorTexture,bt.depthStencilTexture),t.setRenderTarget(M))}let mt=N[it];mt===void 0&&(mt=new si,mt.layers.enable(it),mt.viewport=new pe,N[it]=mt),mt.matrix.fromArray(ft.transform.matrix),mt.matrix.decompose(mt.position,mt.quaternion,mt.scale),mt.projectionMatrix.fromArray(ft.projectionMatrix),mt.projectionMatrixInverse.copy(mt.projectionMatrix).invert(),mt.viewport.set(pt.x,pt.y,pt.width,pt.height),it===0&&(O.matrix.copy(mt.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Yt===!0&&O.cameras.push(mt)}let At=n.enabledFeatures;if(At&&At.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&x){f=i.getBinding();let it=f.getDepthInformation(_t[0]);it&&it.isValid&&it.texture&&g.init(it,n.renderState)}if(At&&At.includes("camera-access")&&x){t.state.unbindTexture(),f=i.getBinding();for(let it=0;it<_t.length;it++){let ft=_t[it].camera;if(ft){let pt=m[ft];pt||(pt=new er,m[ft]=pt);let mt=f.getCameraImage(ft);pt.sourceTexture=mt}}}}for(let _t=0;_t<w.length;_t++){let Yt=S[_t],At=w[_t];Yt!==null&&At!==void 0&&At.update(Yt,ot,l||r)}be&&be(nt,ot),ot.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ot}),v=null}let ve=new Wf;ve.setAnimationLoop(re),this.setAnimationLoop=function(nt){be=nt},this.dispose=function(){}}},sy=new te,$f=new ee;$f.set(-1,0,0,0,1,0,0,0,1);cy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),pn=null;$c=class{constructor(t={}){let{canvas:e=hf(),context:i=null,depth:n=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:d=!1,outputBufferType:p=Di}=t;this.isWebGLRenderer=!0;let v;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=i.getContextAttributes().alpha}else v=r;let x=p,g=new Set([fc,dc,hc]),m=new Set([Di,Qi,ys,bs,lc,uc]),_=new Uint32Array(4),T=new Int32Array(4),M=new B,w=null,S=null,R=[],y=[],A=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ki,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,D=!1,N=null,O=null,F=null,H=null;this._outputColorSpace=Be;let Y=0,Z=0,ct=null,tt=-1,at=null,rt=new pe,Ut=new pe,Rt=null,be=new xt(0),re=0,ve=e.width,nt=e.height,ot=1,_t=null,Yt=null,At=new pe(0,0,ve,nt),$t=new pe(0,0,ve,nt),Se=!1,it=new Js,ft=!1,pt=!1,mt=new te,bt=new B,kt=new pe,zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Jt=!1;function ie(){return ct===null?ot:1}let G=i;function Me(I,X){return e.getContext(I,X)}let le,U,P,b,h,E,L,k,z,V,K,yt,W,Q,lt,ht,Vt,q,gt,j,vt,Mt,ut;try{let I={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",Le,!1),e.addEventListener("webglcontextrestored",Te,!1),e.addEventListener("webglcontextcreationerror",qi,!1),G===null){let X="webgl2";if(G=Me(X,I),G===null)throw Me(X)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Bt()}catch(I){throw e.removeEventListener("webglcontextlost",Le,!1),e.removeEventListener("webglcontextrestored",Te,!1),e.removeEventListener("webglcontextcreationerror",qi,!1),Kt("WebGLRenderer: "+I.message),I}function Bt(){le=new gv(G),le.init(),vt=new iy(G,le),U=new rv(G,le,t,vt),P=new ty(G,le),U.reversedDepthBuffer&&d&&P.buffers.depth.setReversed(!0),O=G.createFramebuffer(),F=G.createFramebuffer(),H=G.createFramebuffer(),b=new yv(G),h=new kx,E=new ey(G,le,P,h,U,vt,b),L=new mv(C),k=new _m(G),Mt=new av(G,k),z=new vv(G,k,b,Mt),V=new _v(G,z,k,Mt,b),q=new bv(G,U,E),lt=new ov(h),K=new zx(C,L,le,U,Mt,lt),yt=new ry(C,h),W=new Vx,Q=new Zx(le),Vt=new nv(C,L,P,V,v,c),ht=new Qx(C,V,U),ut=new oy(G,b,U,P),gt=new sv(G,le,b),j=new xv(G,le,b),b.programs=K.programs,C.capabilities=U,C.extensions=le,C.properties=h,C.renderLists=W,C.shadowMap=ht,C.state=P,C.info=b}x!==Di&&(A=new Sv(x,e.width,e.height,o,n,s));let Ft=new fh(C,G);this.xr=Ft,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let I=le.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){let I=le.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return ot},this.setPixelRatio=function(I){I!==void 0&&(ot=I,this.setSize(ve,nt,!1))},this.getSize=function(I){return I.set(ve,nt)},this.setSize=function(I,X,et=!0){if(Ft.isPresenting){Ht("WebGLRenderer: Can't change size while VR device is presenting.");return}ve=I,nt=X,e.width=Math.floor(I*ot),e.height=Math.floor(X*ot),et===!0&&(e.style.width=I+"px",e.style.height=X+"px"),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,I,X)},this.getDrawingBufferSize=function(I){return I.set(ve*ot,nt*ot).floor()},this.setDrawingBufferSize=function(I,X,et){ve=I,nt=X,ot=et,e.width=Math.floor(I*et),e.height=Math.floor(X*et),this.setViewport(0,0,I,X)},this.setEffects=function(I){if(x===Di){Kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(I){for(let X=0;X<I.length;X++)if(I[X].isOutputPass===!0){Ht("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(I||[])},this.getCurrentViewport=function(I){return I.copy(rt)},this.getViewport=function(I){return I.copy(At)},this.setViewport=function(I,X,et,$){I.isVector4?At.set(I.x,I.y,I.z,I.w):At.set(I,X,et,$),P.viewport(rt.copy(At).multiplyScalar(ot).round())},this.getScissor=function(I){return I.copy($t)},this.setScissor=function(I,X,et,$){I.isVector4?$t.set(I.x,I.y,I.z,I.w):$t.set(I,X,et,$),P.scissor(Ut.copy($t).multiplyScalar(ot).round())},this.getScissorTest=function(){return Se},this.setScissorTest=function(I){P.setScissorTest(Se=I)},this.setOpaqueSort=function(I){_t=I},this.setTransparentSort=function(I){Yt=I},this.getClearColor=function(I){return I.copy(Vt.getClearColor())},this.setClearColor=function(){Vt.setClearColor(...arguments)},this.getClearAlpha=function(){return Vt.getClearAlpha()},this.setClearAlpha=function(){Vt.setClearAlpha(...arguments)},this.clear=function(I=!0,X=!0,et=!0){let $=0;if(I){let J=!1;if(ct!==null){let wt=ct.texture.format;J=g.has(wt)}if(J){let wt=ct.texture.type,Pt=m.has(wt),Et=Vt.getClearColor(),Dt=Vt.getClearAlpha(),Ot=Et.r,ue=Et.g,me=Et.b;Pt?(_[0]=Ot,_[1]=ue,_[2]=me,_[3]=Dt,G.clearBufferuiv(G.COLOR,0,_)):(T[0]=Ot,T[1]=ue,T[2]=me,T[3]=Dt,G.clearBufferiv(G.COLOR,0,T))}else $|=G.COLOR_BUFFER_BIT}X&&($|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),et&&($|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&G.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(I){I.setRenderer(this),N=I},this.dispose=function(){e.removeEventListener("webglcontextlost",Le,!1),e.removeEventListener("webglcontextrestored",Te,!1),e.removeEventListener("webglcontextcreationerror",qi,!1),Vt.dispose(),W.dispose(),Q.dispose(),h.dispose(),L.dispose(),V.dispose(),Mt.dispose(),ut.dispose(),K.dispose(),Ft.dispose(),Ft.removeEventListener("sessionstart",Oh),Ft.removeEventListener("sessionend",Bh),da.stop()};function Le(I){I.preventDefault(),Hu("WebGLRenderer: Context Lost."),D=!0}function Te(){Hu("WebGLRenderer: Context Restored."),D=!1;let I=b.autoReset,X=ht.enabled,et=ht.autoUpdate,$=ht.needsUpdate,J=ht.type;Bt(),b.autoReset=I,ht.enabled=X,ht.autoUpdate=et,ht.needsUpdate=$,ht.type=J}function qi(I){Kt("WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function nn(I){let X=I.target;X.removeEventListener("dispose",nn),Kp(X)}function Kp(I){Qp(I),h.remove(I)}function Qp(I){let X=h.get(I).programs;X!==void 0&&(X.forEach(function(et){K.releaseProgram(et)}),I.isShaderMaterial&&K.releaseShaderCache(I))}this.renderBufferDirect=function(I,X,et,$,J,wt){X===null&&(X=zt);let Pt=J.isMesh&&J.matrixWorld.determinantAffine()<0,Et=i0(I,X,et,$,J);P.setMaterial($,Pt);let Dt=et.index,Ot=1;if($.wireframe===!0){if(Dt=z.getWireframeAttribute(et),Dt===void 0)return;Ot=2}let ue=et.drawRange,me=et.attributes.position,Nt=ue.start*Ot,we=(ue.start+ue.count)*Ot;wt!==null&&(Nt=Math.max(Nt,wt.start*Ot),we=Math.min(we,(wt.start+wt.count)*Ot)),Dt!==null?(Nt=Math.max(Nt,0),we=Math.min(we,Dt.count)):me!=null&&(Nt=Math.max(Nt,0),we=Math.min(we,me.count));let Je=we-Nt;if(Je<0||Je===1/0)return;Mt.setup(J,$,Et,et,Dt);let Ne,Pe=gt;if(Dt!==null&&(Ne=k.get(Dt),Pe=j,Pe.setIndex(Ne)),J.isMesh)$.wireframe===!0?(P.setLineWidth($.wireframeLinewidth*ie()),Pe.setMode(G.LINES)):Pe.setMode(G.TRIANGLES);else if(J.isLine){let di=$.linewidth;di===void 0&&(di=1),P.setLineWidth(di*ie()),J.isLineSegments?Pe.setMode(G.LINES):J.isLineLoop?Pe.setMode(G.LINE_LOOP):Pe.setMode(G.LINE_STRIP)}else J.isPoints?Pe.setMode(G.POINTS):J.isSprite&&Pe.setMode(G.TRIANGLES);if(J.isBatchedMesh)if(le.get("WEBGL_multi_draw"))Pe.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{let di=J._multiDrawStarts,Ct=J._multiDrawCounts,gi=J._multiDrawCount,_e=Dt?k.get(Dt).bytesPerElement:1,Bi=h.get($).currentProgram.getUniforms();for(let an=0;an<gi;an++)Bi.setValue(G,"_gl_DrawID",an),Pe.render(di[an]/_e,Ct[an])}else if(J.isInstancedMesh)Pe.renderInstances(Nt,Je,J.count);else if(et.isInstancedBufferGeometry){let di=et._maxInstanceCount!==void 0?et._maxInstanceCount:1/0,Ct=Math.min(et.instanceCount,di);Pe.renderInstances(Nt,Je,Ct)}else Pe.render(Nt,Je)};function Fh(I,X,et,$){N!==null&&I.isNodeMaterial&&N.setObject($,I),ft===!0&&lt.setState(I,et,!1),I.transparent===!0&&I.side===Ee&&I.forceSinglePass===!1?(I.side=ei,I.needsUpdate=!0,Hr(I,X,$),I.side=Hi,I.needsUpdate=!0,Hr(I,X,$),I.side=Ee):Hr(I,X,$)}this.compile=function(I,X,et=null){et===null&&(et=I),N!==null&&N.renderStart(I,X,et),S=Q.get(et),S.init(X),y.push(S),et.traverseVisible(function(J){J.isLight&&J.layers.test(X.layers)&&(S.pushLight(J),J.castShadow&&S.pushShadow(J))}),I!==et&&I.traverseVisible(function(J){J.isLight&&J.layers.test(X.layers)&&(S.pushLight(J),J.castShadow&&S.pushShadow(J))}),S.setupLights(),N!==null&&N.updateLights(S.state.lightsArray),pt=this.localClippingEnabled,ft=lt.init(this.clippingPlanes,pt),ft===!0&&lt.setGlobalState(this.clippingPlanes,X),N!==null&&ht.render(S.state.shadowsArray,et,X);let $=new Set;return I.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;let wt=J.material;if(wt)if(Array.isArray(wt))for(let Pt=0;Pt<wt.length;Pt++){let Et=wt[Pt];Fh(Et,et,X,J),$.add(Et)}else Fh(wt,et,X,J),$.add(wt)}),S=y.pop(),N!==null&&N.renderEnd(),$},this.compileAsync=function(I,X,et=null){let $=this.compile(I,X,et);return new Promise(J=>{function wt(){if($.forEach(function(Pt){let Dt=h.get(Pt).currentProgram;(Dt===void 0||Dt.isReady())&&$.delete(Pt)}),$.size===0){J(I);return}setTimeout(wt,10)}le.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let Il=null;function t0(I){Il&&Il(I)}function Oh(){da.stop()}function Bh(){da.start()}let da=new Wf;da.setAnimationLoop(t0),typeof self<"u"&&da.setContext(self),this.setAnimationLoop=function(I){Il=I,Ft.setAnimationLoop(I),I===null?da.stop():da.start()},Ft.addEventListener("sessionstart",Oh),Ft.addEventListener("sessionend",Bh),this.render=function(I,X){if(X!==void 0&&X.isCamera!==!0){Kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;N!==null&&N.renderStart(I,X);let et=Ft.enabled===!0&&Ft.isPresenting===!0,$=A!==null&&(ct===null||et)&&A.begin(C,ct);if(I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),Ft.enabled===!0&&Ft.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(Ft.cameraAutoUpdate===!0&&Ft.updateCamera(X),X=Ft.getCamera()),I.isScene===!0&&I.onBeforeRender(C,I,X,ct),S=Q.get(I,y.length),S.init(X),S.state.textureUnits=E.getTextureUnits(),y.push(S),mt.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),it.setFromProjectionMatrix(mt,$i,X.reversedDepth),pt=this.localClippingEnabled,ft=lt.init(this.clippingPlanes,pt),w=W.get(I,R.length),w.init(),R.push(w),Ft.enabled===!0&&Ft.isPresenting===!0){let Pt=C.xr.getDepthSensingMesh();Pt!==null&&Ll(Pt,X,-1/0,C.sortObjects)}Ll(I,X,0,C.sortObjects),w.finish(),N!==null&&N.updateLights(S.state.lightsArray),C.sortObjects===!0&&w.sort(_t,Yt),Jt=Ft.enabled===!1||Ft.isPresenting===!1||Ft.hasDepthSensing()===!1,Jt&&Vt.addToRenderList(w,I),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),ft===!0&&lt.beginShadows();let J=S.state.shadowsArray;if(ht.render(J,I,X),ft===!0&&lt.endShadows(),($&&A.hasRenderPass())===!1){let Pt=w.opaque,Et=w.transmissive;if(S.setupLights(),X.isArrayCamera){let Dt=X.cameras;if(Et.length>0)for(let Ot=0,ue=Dt.length;Ot<ue;Ot++){let me=Dt[Ot];kh(Pt,Et,I,me)}Jt&&Vt.render(I);for(let Ot=0,ue=Dt.length;Ot<ue;Ot++){let me=Dt[Ot];zh(w,I,me,me.viewport)}}else Et.length>0&&kh(Pt,Et,I,X),Jt&&Vt.render(I),zh(w,I,X)}ct!==null&&Z===0&&(E.updateMultisampleRenderTarget(ct),E.updateRenderTargetMipmap(ct)),$&&A.end(C),I.isScene===!0&&I.onAfterRender(C,I,X),Mt.resetDefaultState(),tt=-1,at=null,y.pop(),y.length>0?(S=y[y.length-1],E.setTextureUnits(S.state.textureUnits),ft===!0&&lt.setGlobalState(C.clippingPlanes,S.state.camera)):S=null,R.pop(),R.length>0?w=R[R.length-1]:w=null,N!==null&&N.renderEnd()};function Ll(I,X,et,$){if(I.visible===!1)return;if(I.layers.test(X.layers)){if(I.isGroup)et=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update(X);else if(I.isLightProbeGrid)S.pushLightProbeGrid(I);else if(I.isLight)S.pushLight(I),I.castShadow&&S.pushShadow(I);else if(I.isSprite){if(!I.frustumCulled||I.intersectsFrustum(it)){$&&kt.setFromMatrixPosition(I.matrixWorld).applyMatrix4(mt);let Pt=V.update(I),Et=I.material;Et.visible&&w.push(I,Pt,Et,et,kt.z,null,X)}}else if((I.isMesh||I.isLine||I.isPoints)&&(!I.frustumCulled||I.intersectsFrustum(it))){let Pt=V.update(I),Et=I.material;if($&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),kt.copy(I.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),kt.copy(Pt.boundingSphere.center)),kt.applyMatrix4(I.matrixWorld).applyMatrix4(mt)),Array.isArray(Et)){let Dt=Pt.groups;for(let Ot=0,ue=Dt.length;Ot<ue;Ot++){let me=Dt[Ot],Nt=Et[me.materialIndex];Nt&&Nt.visible&&w.push(I,Pt,Nt,et,kt.z,me,X)}}else Et.visible&&w.push(I,Pt,Et,et,kt.z,null,X)}}let wt=I.children;for(let Pt=0,Et=wt.length;Pt<Et;Pt++)Ll(wt[Pt],X,et,$)}function zh(I,X,et,$){let{opaque:J,transmissive:wt,transparent:Pt}=I;S.setupLightsView(et),ft===!0&&lt.setGlobalState(C.clippingPlanes,et),$&&P.viewport(rt.copy($)),J.length>0&&kr(J,X,et),wt.length>0&&kr(wt,X,et),Pt.length>0&&kr(Pt,X,et),P.buffers.depth.setTest(!0),P.buffers.depth.setMask(!0),P.buffers.color.setMask(!0),P.setPolygonOffset(!1)}function kh(I,X,et,$){if((et.isScene===!0?et.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[$.id]===void 0){let Nt=le.has("EXT_color_buffer_half_float")||le.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[$.id]=new ze(1,1,{generateMipmaps:!0,type:Nt?bi:Di,minFilter:fn,samples:Math.max(4,U.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:xe.workingColorSpace})}let wt=S.state.transmissionRenderTarget[$.id],Pt=$.viewport||rt;wt.setSize(Pt.z*C.transmissionResolutionScale,Pt.w*C.transmissionResolutionScale);let Et=C.getRenderTarget(),Dt=C.getActiveCubeFace(),Ot=C.getActiveMipmapLevel();C.setRenderTarget(wt),C.getClearColor(be),re=C.getClearAlpha(),re<1&&C.setClearColor(16777215,.5),C.clear(),Jt&&Vt.render(et);let ue=C.toneMapping;C.toneMapping=Ki;let me=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),S.setupLightsView($),ft===!0&&lt.setGlobalState(C.clippingPlanes,$),kr(I,et,$),E.updateMultisampleRenderTarget(wt),E.updateRenderTargetMipmap(wt),le.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let we=0,Je=X.length;we<Je;we++){let Ne=X[we],{object:Pe,geometry:di,material:Ct,group:gi}=Ne;if(Ct.side===Ee&&Pe.layers.test($.layers)){let _e=Ct.side;Ct.side=ei,Ct.needsUpdate=!0,Hh(Pe,et,$,di,Ct,gi),Ct.side=_e,Ct.needsUpdate=!0,Nt=!0}}Nt===!0&&(E.updateMultisampleRenderTarget(wt),E.updateRenderTargetMipmap(wt))}C.setRenderTarget(Et,Dt,Ot),C.setClearColor(be,re),me!==void 0&&($.viewport=me),C.toneMapping=ue}function kr(I,X,et){let $=X.isScene===!0?X.overrideMaterial:null;for(let J=0,wt=I.length;J<wt;J++){let Pt=I[J],{object:Et,geometry:Dt,group:Ot}=Pt,ue=Pt.material;ue.allowOverride===!0&&$!==null&&(ue=$),Et.layers.test(et.layers)&&Hh(Et,X,et,Dt,ue,Ot)}}function Hh(I,X,et,$,J,wt){N!==null&&J.isNodeMaterial&&N.setObject(I,J),I.onBeforeRender(C,X,et,$,J,wt),I.modelViewMatrix.multiplyMatrices(et.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),J.onBeforeRender(C,X,et,$,I,wt),J.transparent===!0&&J.side===Ee&&J.forceSinglePass===!1?(J.side=ei,J.needsUpdate=!0,C.renderBufferDirect(et,X,$,J,I,wt),J.side=Hi,J.needsUpdate=!0,C.renderBufferDirect(et,X,$,J,I,wt),J.side=Ee):C.renderBufferDirect(et,X,$,J,I,wt),I.onAfterRender(C,X,et,$,J,wt)}function Hr(I,X,et){X.isScene!==!0&&(X=zt);let $=h.get(I),J=S.state.lights,wt=S.state.shadowsArray,Pt=J.state.version,Et=K.getParameters(I,J.state,wt,X,et,S.state.lightProbeGridArray),Dt=K.getProgramCacheKey(Et),Ot=$.programs;$.environment=I.isMeshStandardMaterial||I.isMeshLambertMaterial||I.isMeshPhongMaterial?X.environment:null,$.fog=X.fog;let ue=I.isMeshStandardMaterial||I.isMeshLambertMaterial&&!I.envMap||I.isMeshPhongMaterial&&!I.envMap;$.envMap=L.get(I.envMap||$.environment,ue),$.envMapRotation=$.environment!==null&&I.envMap===null?X.environmentRotation:I.envMapRotation,Ot===void 0&&(I.addEventListener("dispose",nn),Ot=new Map,$.programs=Ot);let me=Ot.get(Dt);if(me!==void 0){if($.currentProgram===me&&$.lightsStateVersion===Pt)return Gh(I,Et),me}else Et.uniforms=K.getUniforms(I),N!==null&&I.isNodeMaterial&&N.build(I,et,Et),I.onBeforeCompile(Et,C),me=K.acquireProgram(Et,Dt),Ot.set(Dt,me),$.uniforms=Et.uniforms;let Nt=$.uniforms;return(!I.isShaderMaterial&&!I.isRawShaderMaterial||I.clipping===!0)&&(Nt.clippingPlanes=lt.uniform),Gh(I,Et),$.needsLights=a0(I),$.lightsStateVersion=Pt,$.needsLights&&(Nt.ambientLightColor.value=J.state.ambient,Nt.lightProbe.value=J.state.probe,Nt.sunLights.value=J.state.sun,Nt.sunLightShadows.value=J.state.sunShadow,Nt.directionalLights.value=J.state.directional,Nt.directionalLightShadows.value=J.state.directionalShadow,Nt.spotLights.value=J.state.spot,Nt.spotLightShadows.value=J.state.spotShadow,Nt.rectAreaLights.value=J.state.rectArea,Nt.ltc_1.value=J.state.rectAreaLTC1,Nt.ltc_2.value=J.state.rectAreaLTC2,Nt.pointLights.value=J.state.point,Nt.pointLightShadows.value=J.state.pointShadow,Nt.hemisphereLights.value=J.state.hemi,Nt.sunShadowMatrix.value=J.state.sunShadowMatrix,Nt.sunShadowCascade.value=J.state.sunShadowCascade,Nt.directionalShadowMatrix.value=J.state.directionalShadowMatrix,Nt.spotLightMatrix.value=J.state.spotLightMatrix,Nt.spotLightMap.value=J.state.spotLightMap,Nt.pointShadowMatrix.value=J.state.pointShadowMatrix),$.lightProbeGrid=S.state.lightProbeGridArray.length>0,$.currentProgram=me,$.uniformsList=null,me}function Vh(I){if(I.uniformsList===null){let X=I.currentProgram.getUniforms();I.uniformsList=Ss.seqWithValue(X.seq,I.uniforms)}return I.uniformsList}function Gh(I,X){let et=h.get(I);et.outputColorSpace=X.outputColorSpace,et.batching=X.batching,et.batchingColor=X.batchingColor,et.instancing=X.instancing,et.instancingColor=X.instancingColor,et.instancingMorph=X.instancingMorph,et.skinning=X.skinning,et.morphTargets=X.morphTargets,et.morphNormals=X.morphNormals,et.morphColors=X.morphColors,et.morphTargetsCount=X.morphTargetsCount,et.numClippingPlanes=X.numClippingPlanes,et.numIntersection=X.numClipIntersection,et.vertexAlphas=X.vertexAlphas,et.vertexTangents=X.vertexTangents,et.toneMapping=X.toneMapping}function e0(I,X){if(I.length===0)return null;if(I.length===1)return I[0].texture!==null?I[0]:null;M.setFromMatrixPosition(X.matrixWorld);for(let et=0,$=I.length;et<$;et++){let J=I[et];if(J.texture!==null&&J.boundingBox.containsPoint(M))return J}return null}function i0(I,X,et,$,J){X.isScene!==!0&&(X=zt),E.resetTextureUnits();let wt=X.fog,Pt=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?X.environment:null,Et=ct===null?C.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:xe.workingColorSpace,Dt=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,Ot=L.get($.envMap||Pt,Dt),ue=$.vertexColors===!0&&!!et.attributes.color&&et.attributes.color.itemSize===4,me=!!et.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Nt=!!et.morphAttributes.position,we=!!et.morphAttributes.normal,Je=!!et.morphAttributes.color,Ne=Ki;$.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(Ne=C.toneMapping);let Pe=et.morphAttributes.position||et.morphAttributes.normal||et.morphAttributes.color,di=Pe!==void 0?Pe.length:0,Ct=h.get($),gi=S.state.lights;if(ft===!0&&(pt===!0||I!==at)){let De=I===at&&$.id===tt;lt.setState($,I,De)}let _e=!1;$.version===Ct.__version?(Ct.needsLights&&Ct.lightsStateVersion!==gi.state.version||Ct.outputColorSpace!==Et||J.isBatchedMesh&&Ct.batching===!1||!J.isBatchedMesh&&Ct.batching===!0||J.isBatchedMesh&&Ct.batchingColor===!0&&J._colorsTexture===null||J.isBatchedMesh&&Ct.batchingColor===!1&&J._colorsTexture!==null||J.isInstancedMesh&&Ct.instancing===!1||!J.isInstancedMesh&&Ct.instancing===!0||J.isSkinnedMesh&&Ct.skinning===!1||!J.isSkinnedMesh&&Ct.skinning===!0||J.isInstancedMesh&&Ct.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&Ct.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&Ct.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&Ct.instancingMorph===!1&&J.morphTexture!==null||Ct.envMap!==Ot||$.fog===!0&&Ct.fog!==wt||Ct.numClippingPlanes!==void 0&&(Ct.numClippingPlanes!==lt.numPlanes||Ct.numIntersection!==lt.numIntersection)||Ct.vertexAlphas!==ue||Ct.vertexTangents!==me||Ct.morphTargets!==Nt||Ct.morphNormals!==we||Ct.morphColors!==Je||Ct.toneMapping!==Ne||Ct.morphTargetsCount!==di||!!Ct.lightProbeGrid!=S.state.lightProbeGridArray.length>0)&&(_e=!0):(_e=!0,Ct.__version=$.version);let Bi=Ct.currentProgram;_e===!0&&(Bi=Hr($,X,J),N&&$.isNodeMaterial&&N.onUpdateProgram($,Bi,Ct));let an=!1,Un=!1,Wa=!1,Ce=Bi.getUniforms(),Ze=Ct.uniforms;if(P.useProgram(Bi.program)&&(an=!0,Un=!0,Wa=!0),$.id!==tt&&(tt=$.id,Un=!0),Ct.needsLights){let De=e0(S.state.lightProbeGridArray,J);Ct.lightProbeGrid!==De&&(Ct.lightProbeGrid=De,Un=!0)}if(an||at!==I){P.buffers.depth.getReversed()&&I.reversedDepth!==!0&&(I._reversedDepth=!0,I.updateProjectionMatrix()),Ce.setValue(G,"projectionMatrix",I.projectionMatrix),Ce.setValue(G,"viewMatrix",I.matrixWorldInverse);let On=Ce.map.cameraPosition;On!==void 0&&On.setValue(G,bt.setFromMatrixPosition(I.matrixWorld)),U.logarithmicDepthBuffer&&Ce.setValue(G,"logDepthBufFC",2/(Math.log(I.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&Ce.setValue(G,"isOrthographic",I.isOrthographicCamera===!0),at!==I&&(at=I,Un=!0,Wa=!0)}if(Ct.needsLights&&(gi.state.sunShadowMap.length>0&&Ce.setValue(G,"sunShadowMap",gi.state.sunShadowMap,E),gi.state.directionalShadowMap.length>0&&Ce.setValue(G,"directionalShadowMap",gi.state.directionalShadowMap,E),gi.state.spotShadowMap.length>0&&Ce.setValue(G,"spotShadowMap",gi.state.spotShadowMap,E),gi.state.pointShadowMap.length>0&&Ce.setValue(G,"pointShadowMap",gi.state.pointShadowMap,E)),J.isSkinnedMesh){Ce.setOptional(G,J,"bindMatrix"),Ce.setOptional(G,J,"bindMatrixInverse");let De=J.skeleton;De&&(De.boneTexture===null&&De.computeBoneTexture(),Ce.setValue(G,"boneTexture",De.boneTexture,E))}J.isBatchedMesh&&(Ce.setOptional(G,J,"batchingTexture"),Ce.setValue(G,"batchingTexture",J._matricesTexture,E),Ce.setOptional(G,J,"batchingIdTexture"),Ce.setValue(G,"batchingIdTexture",J._indirectTexture,E),Ce.setOptional(G,J,"batchingColorTexture"),J._colorsTexture!==null&&Ce.setValue(G,"batchingColorTexture",J._colorsTexture,E));let Fn=et.morphAttributes;if((Fn.position!==void 0||Fn.normal!==void 0||Fn.color!==void 0)&&q.update(J,et,Bi),(Un||Ct.receiveShadow!==J.receiveShadow)&&(Ct.receiveShadow=J.receiveShadow,Ce.setValue(G,"receiveShadow",J.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&X.environment!==null&&(Ze.envMapIntensity.value=X.environmentIntensity),Ze.dfgLUT!==void 0&&(Ze.dfgLUT.value=ly()),Un){if(Ce.setValue(G,"toneMappingExposure",C.toneMappingExposure),Ct.needsLights&&n0(Ze,Wa),wt&&$.fog===!0&&yt.refreshFogUniforms(Ze,wt),yt.refreshMaterialUniforms(Ze,$,ot,nt,S.state.transmissionRenderTarget[I.id]),Ct.needsLights&&Ct.lightProbeGrid){let De=Ct.lightProbeGrid;Ze.probesSH.value=De.texture,Ze.probesMin.value.copy(De.boundingBox.min),Ze.probesMax.value.copy(De.boundingBox.max),Ze.probesResolution.value.copy(De.resolution)}Ss.upload(G,Vh(Ct),Ze,E)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(Ss.upload(G,Vh(Ct),Ze,E),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&Ce.setValue(G,"center",J.center),Ce.setValue(G,"modelViewMatrix",J.modelViewMatrix),Ce.setValue(G,"normalMatrix",J.normalMatrix),Ce.setValue(G,"modelMatrix",J.matrixWorld),$.uniformsGroups!==void 0){let De=$.uniformsGroups;for(let On=0,qa=De.length;On<qa;On++){let qh=De[On];ut.update(qh,Bi),ut.bind(qh,Bi)}}return Bi}function n0(I,X){I.ambientLightColor.needsUpdate=X,I.lightProbe.needsUpdate=X,I.sunLights.needsUpdate=X,I.sunLightShadows.needsUpdate=X,I.directionalLights.needsUpdate=X,I.directionalLightShadows.needsUpdate=X,I.pointLights.needsUpdate=X,I.pointLightShadows.needsUpdate=X,I.spotLights.needsUpdate=X,I.spotLightShadows.needsUpdate=X,I.rectAreaLights.needsUpdate=X,I.hemisphereLights.needsUpdate=X}function a0(I){return I.isMeshLambertMaterial||I.isMeshToonMaterial||I.isMeshPhongMaterial||I.isMeshStandardMaterial||I.isShadowMaterial||I.isShaderMaterial&&I.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return Z},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(I,X,et){let $=h.get(I);$.__autoAllocateDepthBuffer=I.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),h.get(I.texture).__webglTexture=X,h.get(I.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:et,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(I,X){let et=h.get(I);et.__webglFramebuffer=X,et.__useDefaultFramebuffer=X===void 0},this.setRenderTarget=function(I,X=0,et=0){ct=I,Y=X,Z=et;let $=null,J=!1,wt=!1;if(I){let Et=h.get(I);if(Et.__useDefaultFramebuffer!==void 0){P.bindFramebuffer(G.FRAMEBUFFER,Et.__webglFramebuffer),rt.copy(I.viewport),Ut.copy(I.scissor),Rt=I.scissorTest,P.viewport(rt),P.scissor(Ut),P.setScissorTest(Rt),tt=-1;return}else if(Et.__webglFramebuffer===void 0)E.setupRenderTarget(I);else if(Et.__hasExternalTextures)E.rebindTextures(I,h.get(I.texture).__webglTexture,h.get(I.depthTexture).__webglTexture);else if(I.depthBuffer){let ue=I.depthTexture;if(Et.__boundDepthTexture!==ue){if(ue!==null&&h.has(ue)&&(I.width!==ue.image.width||I.height!==ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(I)}}let Dt=I.texture;(Dt.isData3DTexture||Dt.isDataArrayTexture||Dt.isCompressedArrayTexture)&&(wt=!0);let Ot=h.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Array.isArray(Ot[X])?$=Ot[X][et]:$=Ot[X],J=!0):I.samples>0&&E.useMultisampledRTT(I)===!1?$=h.get(I).__webglMultisampledFramebuffer:Array.isArray(Ot)?$=Ot[et]:$=Ot,rt.copy(I.viewport),Ut.copy(I.scissor),Rt=I.scissorTest}else rt.copy(At).multiplyScalar(ot).floor(),Ut.copy($t).multiplyScalar(ot).floor(),Rt=Se;if(et!==0&&($=O),P.bindFramebuffer(G.FRAMEBUFFER,$)&&P.drawBuffers(I,$),P.viewport(rt),P.scissor(Ut),P.setScissorTest(Rt),J){let Et=h.get(I.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+X,Et.__webglTexture,et)}else if(wt){let Et=X;for(let Dt=0;Dt<I.textures.length;Dt++){let Ot=h.get(I.textures[Dt]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+Dt,Ot.__webglTexture,et,Et)}}else if(I!==null&&et!==0){let Et=h.get(I.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,Et.__webglTexture,et)}tt=-1};function Wh(I){let X=h.get(I);return(X.__readFormat!==I.format||X.__readType!==I.type)&&(X.__readFormat=I.format,X.__readType=I.type,X.__formatReadable=U.textureFormatReadable(I.format),X.__typeReadable=U.textureTypeReadable(I.type)),X}this.readRenderTargetPixels=function(I,X,et,$,J,wt,Pt,Et=0){if(!(I&&I.isWebGLRenderTarget)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Dt=h.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Pt!==void 0&&(Dt=Dt[Pt]),Dt){P.bindFramebuffer(G.FRAMEBUFFER,Dt);try{let Ot=I.textures[Et],ue=Ot.format,me=Ot.type;I.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+Et);let Nt=Wh(Ot);if(Nt.__formatReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Nt.__typeReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=I.width-$&&et>=0&&et<=I.height-J&&G.readPixels(X,et,$,J,vt.convert(ue),vt.convert(me),wt)}finally{let Ot=ct!==null?h.get(ct).__webglFramebuffer:null;P.bindFramebuffer(G.FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(I,X,et,$,J,wt,Pt,Et=0){if(!(I&&I.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Dt=h.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Pt!==void 0&&(Dt=Dt[Pt]),Dt)if(X>=0&&X<=I.width-$&&et>=0&&et<=I.height-J){P.bindFramebuffer(G.FRAMEBUFFER,Dt);let Ot=I.textures[Et],ue=Ot.format,me=Ot.type;I.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+Et);let Nt=Wh(Ot);if(Nt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Nt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let we=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,we),G.bufferData(G.PIXEL_PACK_BUFFER,wt.byteLength,G.STREAM_READ),G.readPixels(X,et,$,J,vt.convert(ue),vt.convert(me),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null);let Je=ct!==null?h.get(ct).__webglFramebuffer:null;P.bindFramebuffer(G.FRAMEBUFFER,Je);let Ne=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await ff(G,Ne,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,we),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,wt),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(we),G.deleteSync(Ne),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(I,X=null,et=0){let $=Math.pow(2,-et),J=Math.floor(I.image.width*$),wt=Math.floor(I.image.height*$),Pt=X!==null?X.x:0,Et=X!==null?X.y:0;E.setTexture2D(I,0),G.copyTexSubImage2D(G.TEXTURE_2D,et,0,0,Pt,Et,J,wt),P.unbindTexture()},this.copyTextureToTexture=function(I,X,et=null,$=null,J=0,wt=0){let Pt,Et,Dt,Ot,ue,me,Nt,we,Je,Ne=I.isCompressedTexture?I.mipmaps[wt]:I.image;if(et!==null)Pt=et.max.x-et.min.x,Et=et.max.y-et.min.y,Dt=et.isBox3?et.max.z-et.min.z:1,Ot=et.min.x,ue=et.min.y,me=et.isBox3?et.min.z:0;else{let Ze=Math.pow(2,-J);Pt=Math.floor(Ne.width*Ze),Et=Math.floor(Ne.height*Ze),I.isDataArrayTexture?Dt=Ne.depth:I.isData3DTexture?Dt=Math.floor(Ne.depth*Ze):Dt=1,Ot=0,ue=0,me=0}$!==null?(Nt=$.x,we=$.y,Je=$.z):(Nt=0,we=0,Je=0);let Pe=vt.convert(X.format),di=vt.convert(X.type),Ct;X.isData3DTexture?(E.setTexture3D(X,0),Ct=G.TEXTURE_3D):X.isDataArrayTexture||X.isCompressedArrayTexture?(E.setTexture2DArray(X,0),Ct=G.TEXTURE_2D_ARRAY):(E.setTexture2D(X,0),Ct=G.TEXTURE_2D),P.activeTexture(G.TEXTURE0),P.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,X.flipY),P.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),P.pixelStorei(G.UNPACK_ALIGNMENT,X.unpackAlignment);let gi=P.getParameter(G.UNPACK_ROW_LENGTH),_e=P.getParameter(G.UNPACK_IMAGE_HEIGHT),Bi=P.getParameter(G.UNPACK_SKIP_PIXELS),an=P.getParameter(G.UNPACK_SKIP_ROWS),Un=P.getParameter(G.UNPACK_SKIP_IMAGES);P.pixelStorei(G.UNPACK_ROW_LENGTH,Ne.width),P.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Ne.height),P.pixelStorei(G.UNPACK_SKIP_PIXELS,Ot),P.pixelStorei(G.UNPACK_SKIP_ROWS,ue),P.pixelStorei(G.UNPACK_SKIP_IMAGES,me);let Wa=I.isDataArrayTexture||I.isData3DTexture,Ce=X.isDataArrayTexture||X.isData3DTexture;if(I.isDepthTexture){let Ze=h.get(I),Fn=h.get(X),De=h.get(Ze.__renderTarget),On=h.get(Fn.__renderTarget);P.bindFramebuffer(G.READ_FRAMEBUFFER,De.__webglFramebuffer),P.bindFramebuffer(G.DRAW_FRAMEBUFFER,On.__webglFramebuffer);for(let qa=0;qa<Dt;qa++)Wa&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,h.get(I).__webglTexture,J,me+qa),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,h.get(X).__webglTexture,wt,Je+qa)),G.blitFramebuffer(Ot,ue,Pt,Et,Nt,we,Pt,Et,G.DEPTH_BUFFER_BIT,G.NEAREST);P.bindFramebuffer(G.READ_FRAMEBUFFER,null),P.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(J!==0||I.isRenderTargetTexture||h.has(I)){let Ze=h.get(I),Fn=h.get(X);P.bindFramebuffer(G.READ_FRAMEBUFFER,F),P.bindFramebuffer(G.DRAW_FRAMEBUFFER,H);for(let De=0;De<Dt;De++)Wa?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Ze.__webglTexture,J,me+De):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,Ze.__webglTexture,J),Ce?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Fn.__webglTexture,wt,Je+De):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,Fn.__webglTexture,wt),J!==0?G.blitFramebuffer(Ot,ue,Pt,Et,Nt,we,Pt,Et,G.COLOR_BUFFER_BIT,G.NEAREST):Ce?G.copyTexSubImage3D(Ct,wt,Nt,we,Je+De,Ot,ue,Pt,Et):G.copyTexSubImage2D(Ct,wt,Nt,we,Ot,ue,Pt,Et);P.bindFramebuffer(G.READ_FRAMEBUFFER,null),P.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else Ce?I.isDataTexture||I.isData3DTexture?G.texSubImage3D(Ct,wt,Nt,we,Je,Pt,Et,Dt,Pe,di,Ne.data):X.isCompressedArrayTexture?G.compressedTexSubImage3D(Ct,wt,Nt,we,Je,Pt,Et,Dt,Pe,Ne.data):G.texSubImage3D(Ct,wt,Nt,we,Je,Pt,Et,Dt,Pe,di,Ne):I.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,wt,Nt,we,Pt,Et,Pe,di,Ne.data):I.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,wt,Nt,we,Ne.width,Ne.height,Pe,Ne.data):G.texSubImage2D(G.TEXTURE_2D,wt,Nt,we,Pt,Et,Pe,di,Ne);P.pixelStorei(G.UNPACK_ROW_LENGTH,gi),P.pixelStorei(G.UNPACK_IMAGE_HEIGHT,_e),P.pixelStorei(G.UNPACK_SKIP_PIXELS,Bi),P.pixelStorei(G.UNPACK_SKIP_ROWS,an),P.pixelStorei(G.UNPACK_SKIP_IMAGES,Un),wt===0&&X.generateMipmaps&&G.generateMipmap(Ct),P.unbindTexture()},this.initRenderTarget=function(I){h.get(I).__webglFramebuffer===void 0&&E.setupRenderTarget(I)},this.initTexture=function(I){I.isCubeTexture?E.setTextureCube(I,0):I.isData3DTexture?E.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?E.setTexture2DArray(I,0):E.setTexture2D(I,0),P.unbindTexture()},this.resetState=function(){Y=0,Z=0,ct=null,P.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=xe._getDrawingBufferColorSpace(t),e.unpackColorSpace=xe._getUnpackColorSpace()}}});function st(a,t){let e=t?t.slice():new Array(Ln).fill(0);if(!t)for(let i in Jf)e[oe[i]]=Jf[i];for(let i in a){let n=a[i];i!=="car"&&(Array.isArray(n)?n.forEach((s,r)=>{e[oe[i+r]]=s}):e[oe[i]]=n)}return e.car=a.car==null?t?t.car:1:a.car,e}function Kf(a,t,e,i,n){let r=t.y+i*.78,o=Math.abs(e.x-t.x)-.1-.15,c=e.y+1.05-r,l=Math.atan2(o*((e.x-t.x)*t.mira<0?-1:1),-c)*57.3,u=Math.min(5,Math.max(.8,Math.hypot(o,c)/.8));for(let f of n)a[oe[f+0]]=l,a[oe[f+2]]=l+(f==="ba"?4:-4),a[oe[f==="ba"?"ea":"et"]]=u}function ph(a,t,e){if(t<=e[0][0])return jt(a[e[0][1]]);for(let i=1;i<e.length;i++)if(t<=e[i][0]){let n=e[i-1],s=e[i],r=(t-n[0])/Math.max(1,s[0]-n[0]);return mh(a[n[1]],a[s[1]],r)}return jt(a[e[e.length-1][1]])}function jt(a){for(let t=0;t<Ln;t++)Ts[t]=a[t];return Ts.car=a.car,Ts}function mh(a,t,e){for(let i=0;i<Ln;i++)Ts[i]=a[i]+(t[i]-a[i])*e;return Ts.car=e>.5?t.car:a.car,Ts}function ep(a,t,e,i,n,s){let r=hy[a.id],o=a.t,c=a.y<=0,l,u=26,f=Math.sin(s*3.1+(a.id==="payaso"?1.4:0))*.5+.5;switch(a.e){case"libre":{if(e.fase==="entrada"&&e.tf<e.entrada-50){l=jt(r.entra),u=9;break}if(e.fase==="fin"||e.fase==="ko"&&e.tf>70){if(e.hizoFatal&&a.id===e.hizoFatal){l=jt(a.id==="crupier"?r.reverencia:r.risota),a.id==="payaso"&&(l[0]+=Math.sin(s*18)*5),u=8;break}l=jt(r.victoria),u=7;break}if(c)if(Math.abs(a.vx)>.8){let d=Math.sin(s*11*Math.sign(a.vx*a.mira))*.5+.5;l=mh(r.camina1,r.camina2,d),u=20}else l=mh(r.quieto,r.quieto2,f),u=15;else{let d=a.vx*a.mira;d>3.2?l=jt(r.avanza):d<-3.2?l=jt(r.retro):a.vy>2?l=jt(r.sube):a.vy<-5?l=jt(r.baja):(l=jt(r.flota),l[0]+=(f-.5)*6),u=12}break}case"guardia":case"bloquea":l=jt(r.guardia),a.e==="bloquea"&&(l[0]-=10*Math.max(0,1-o/8)),u=34;break;case"carga":l=jt(r.carga),l[0]+=Math.sin(s*60)*1.4,l[3]+=Math.sin(s*47)*2,u=16;break;case"tira":{let d=a.mano?"A":"T";l=ph(r,o,[[0,"tira"+d+"0"],[2,"tira"+d+"0"],[5,"tira"+d+"1"],[9,"tira"+d+"1"],[16,"quieto"]]),u=46;break}case"golpe":{if(a.ata==="roce"){l=jt(r.rodillazo),u=50;break}let d=py[a.ata],p=i.golpes[a.ata];l=ph(r,o,fy(d[0],d[1],p,p.tipo==="lanza"?9:4)),u=48;break}case"embiste":o<6?(l=jt(r.embistePre),u=40):(l=jt(r.embiste),l[5]+=Math.atan2(-a.vy,Math.abs(a.vx))*57.3,u=40);break;case"atras":l=jt(r.retro),u=34;break;case"tele":l=jt(r.tele),u=40;break;case"dolor":l=jt(a.ramo&1?r.dolor1:r.dolor2);{let d=Math.min(1,o/22);gy(l,r.quieto,d*d*.7)}u=44;break;case"vuela":{let d=a.vy<-9?r.cae:a.rebotes?r.vuela2:r.vuela;l=jt(d),u=24,a.fuerte&&a.y>.6&&(l[5]-=o*9%360);break}case"caido":l=ph(r,o,[[0,"caido"],[13,"caido"],[20,"levanta"],[26,"quieto"]]),u=22;break;case"ko":l=jt(r.caido),u=22;break;case"roto":l=jt(r.roto),l[2]+=Math.sin(s*6)*12,l[3]+=Math.cos(s*6)*10,u=12;break;case"rayo":{let d=n.rayo;l=o<d.ini?jt(r.rayoPre):o<d.ini+d.act+4?jt(r.rayo):jt(r.quieto),o>=d.ini&&o<d.ini+d.act&&(l[0]+=Math.sin(s*70)*1.5,l[oe.ba0]+=a.ang*57,l[oe.ba2]+=a.ang*57,l[oe.bt0]+=a.ang*57,l[oe.bt2]+=a.ang*57),u=o<d.ini?14:44;break}case"duelo":l=jt(r.rayo),l[0]+=Math.sin(s*70)*2.4,l[oe.px]+=Math.sin(s*53)*.02,u=34;break;case"abajo":l=jt(o<n.abajo.ini-2?r.abajoPre:o<n.abajo.ini+n.abajo.act+6?r.abajo:r.quieto),u=o<n.abajo.ini-2?16:40;break;case"arriba":{let d=n.arriba;if(o<d.ini)l=jt(r.arribaPre),u=30;else if(o<=d.ini+d.act)if(a.id==="crupier")l=jt(r.giro),l[6]+=(o-d.ini)*34%360,l.brinca=1,u=60;else{let p=Math.floor((o-d.ini)/3)%2;l=jt(p?r.g1b:r.fb),l[oe.ba0]+=Math.sin(o*2.3)*18,l[oe.ba2]+=Math.sin(o*2.3)*18,l[oe.bt0]+=Math.cos(o*1.9)*18,l[oe.bt2]+=Math.cos(o*1.9)*18,l[oe.ea]=p?1.6:1,l.car=4,u=60}else l=jt(r.quieto),u=20;break}case"desp":l=jt(o<n.desp.ini-4?r.despPre:r.desp),l[0]+=Math.sin(s*60)*2,u=o<n.desp.ini-4?9:40;break;case"defin":{let d=n.defin;l=jt(o<d.ini?r.definPre:o<d.ini+d.act&&!a.toco?r.embiste:r.quieto),u=o<d.ini?11:40;break}case"rafaga":{let d=Math.floor(e.rafaga?e.rafaga.t/3:o/3)%4,p=a.id==="payaso"?d:(d+2)%4;l=jt([r.g1b,r.g2b,r.g3b,r.ub][p]),l[oe.pla]=0,l[oe.hip]=.9,l[oe.ea]=Math.min(1.1,l[oe.ea]),l[oe.et]=Math.min(1.1,l[oe.et]),u=60;break}case"serie":{let d=i.series[a.ata],p=d.pasos,v=dy[a.id][a.ata],x=a.paso,g=x?p[x-1].t:0,m=p[x],_=!m;if(x&&(_?o<g+15:o<g+Math.min(8,(m.t-g)*.5)))l=jt(r[v[x-1][1]]),u=62;else if(_)l=jt(r[a.id==="crupier"?"firma":"risota"]),u=15;else if(a.id==="payaso"&&a.ata==="c2"&&x===1&&o<24)l=jt(r.saca),u=26;else{let T=o>=m.t-(a.id==="payaso"&&a.ata==="c2"&&x?6:2);l=jt(r[v[x][T?1:0]]),u=T||m.t-g<9?60:30}if(a.id==="payaso"){let T=x&&(_||o-g<3);a.ata==="c1"&&x<7&&!(x===6&&o>g+8)&&(T||m&&m.t-o<6)&&Kf(l,a,t,i.alto,x===6?["ba","bt"]:[(T?x:x+1)%2?"bt":"ba"]),a.ata==="c3"&&x<5&&o>12&&!(x===4&&o>80)&&Kf(l,a,t,i.alto,["bt"])}a.y>.3&&(l[oe.pla]=0,l[oe.hip]=.9);break}case"adel":{let d=n.adel;a.id==="crupier"?(l=jt(o<d.ini-1?r.lanzaFichaA:o<d.ini+14?r.lanzaFichaB:r.quieto),u=o<d.ini-1?18:44):(l=jt(o<6?r.saca:o<d.ini+d.act?r.maneja:r.quieto),o>d.ini&&o<d.ini+d.act&&(l[0]+=Math.sin(s*60)*1.5,l.car=4),u=26);break}case"retr":{let d=n.retr;l=jt(a.id==="crupier"?o<d.ini-4?r.sopla:o<d.ini+22?r.tiraDados:r.quieto:o<d.ini+8?r.deja:r.risota),u=20;break}case"mareado":l=jt(r.mareo),l[2]+=Math.sin(s*3.4)*15,l[0]+=Math.cos(s*2.3)*7,l[3]+=Math.cos(s*3.4)*12,u=9;break;case"fatal":l=my(r,a,t,e,s),u=l.v||18;break;case"cine":l=vy(r,a,t,e,s),u=l.v||20;break;default:l=jt(r.quieto)}return e.fase==="ko"&&a.e==="libre"&&e.tf>70&&(u=7),{p:l,v:u}}function my(a,t,e,i,n){let s=i.fatal;if(!s)return jt(a.quieto);let r=s.t,o=i.f[s.q]===t,c;if(s.id==="crupier"){if(!o){if(c=jt(r<38?a.mareo:a.atado),r>=38){let u=r>96?50:20;c[2]+=Math.sin(n*u)*4,c[3]+=Math.sin(n*9)*14,r<100&&(c[5]=0)}return c.v=16,c}return c=jt(r<34?a.presume:r<92?Math.floor((r-34)/12)%2?a.senala:a.tiraDados:r<138?a.chasquido:r<166?a.senala:r<250?a.presume:r<290?a.alza:r<297?a.tajo2a:r<336?a.tajo2b:r<352||r<410?a.espalda:a.reverencia),r>128&&r<138&&(c[oe.bt2]+=22),r>30&&(c[oe.da]=Math.min(c[oe.da],.8)),c.v=r>34&&r<92?34:r>288&&r<336?50:11,c}if(!o){c=jt(r<62?a.mareo:a.inflado);let u=Math.max(0,Math.min(1,(r-62)/110));return r>=62&&(c[2]+=Math.sin(n*5)*8*u,c[6]+=r>196?Math.sin(n*1.4)*40:0,c[oe.ba0]+=Math.sin(n*16)*14,c[oe.ba2]+=Math.sin(n*19)*16,c[oe.bt0]+=Math.cos(n*17)*14,c[oe.bt2]+=Math.cos(n*15)*16,c[oe.pa2]+=Math.sin(n*14)*14,c[oe.pt2]+=Math.cos(n*14)*14),c.v=12,c}let l=[66,94,122,150].some(u=>r>=u-2&&r<u+13);return c=jt(r<30?a.risota:r<166?l?a.soplaB:a.soplaA:r<196?a.amarra:r<262?a.adios:r<300?a.apunta:r<322?a.orejas:a.risota),r>176&&r<196&&(c[oe.ba2]+=Math.sin(r)*14,c[oe.bt2]-=Math.sin(r)*14),r>322&&(c[0]+=Math.sin(n*18)*5),c.v=l?34:12,c}function gy(a,t,e){for(let i=0;i<Ln;i++)a[i]+=(t[i]-a[i])*e}function vy(a,t,e,i,n){let s=i.cine;if(!s)return jt(a.quieto);let r=s.t,o=i.f[s.q]===t,c;return o?s.id==="crupier"?(c=jt(r<16?a.ua:r<40?a.ub:r<128?a.chasquido:r<200||r<214?a.espalda:a.victoria),r>120&&r<128&&(c[oe.bt2]+=20),c.v=r<40?44:12,r<40&&(c[oe.pla]=1),c):(c=jt(r<38?a.agarra:r<62?a.lanza:r<170?a.genki:r<214?a.genkiTira:a.victoria),c.v=r<62||r>168&&r<214?34:9,r>70&&r<170&&(c[0]+=Math.sin(n*50)*1.2),c):(c=jt(r<20?a.dolor2:s.id==="payaso"&&r<40?a.dolor1:r<150?a.vuela:a.dolor1),c[oe.pla]=0,c[oe.hip]=.9,r>60&&r<205&&(c[5]=-20+Math.sin(n*2)*10),r>212&&(c[5]-=r*14%360),c.v=22,c)}var Qf,Ln,oe,Jf,uy,Qc,gh,tp,hy,dy,fy,py,Ts,ip=Qe(()=>{Qf=["inc","gir","lad","cab","cay","rot","yaw","rol","ba0","ba1","ba2","ba3","bt0","bt1","bt2","bt3","pa0","pa1","pa2","pa3","pt0","pt1","pt2","pt3","fa","ft","px","py","hip","pla","ea","et","da","dt"],Ln=Qf.length,oe=Object.fromEntries(Qf.map((a,t)=>[a,t])),Jf={hip:.9,pla:1,ea:1,et:1,yaw:-32};uy={dolor1:st({inc:-24,gir:12,cab:-30,ba:[30,30,60,20],bt:[10,40,40,30],pa:[34,6,-4,4],pt:[-8,8,-38,6],car:3,px:-.05,da:.6,dt:.6}),dolor2:st({inc:46,gir:-8,cab:10,ba:[40,14,110,-20],bt:[50,10,120,-24],pa:[40,8,-6,4],pt:[4,8,-44,6],car:3,px:-.1,da:.2,dt:.2}),vuela:st({rot:-66,inc:-24,cab:-24,ba:[70,40,100,30],bt:[40,50,76,40],pa:[46,14,20,8],pt:[22,16,-30,10],fa:1,ft:1,pla:0,hip:.55,car:3,da:.8,dt:.8}),vuela2:st({rot:-110,inc:-10,cab:-30,ba:[110,30,150,20],bt:[140,40,160,20],pa:[20,14,-30,8],pt:[60,16,-10,10],fa:1,ft:1,pla:0,hip:.55,car:3,da:.8,dt:.8}),cae:st({rot:64,inc:20,cab:-10,ba:[120,40,150,30],bt:[100,50,140,40],pa:[10,14,-30,8],pt:[40,16,-20,10],fa:1,ft:1,pla:0,hip:.7,car:3,da:.8,dt:.8}),caido:st({rot:-88,inc:2,cab:0,ba:[18,60,24,60],bt:[10,60,20,60],pa:[12,10,-6,6],pt:[40,12,-40,8],fa:1,ft:1,pla:0,hip:.17,car:3,da:.8,dt:.8}),levanta:st({inc:56,gir:0,cab:-36,ba:[60,8,40,4],bt:[20,30,40,10],pa:[86,10,-8,4],pt:[0,8,-88,4],ft:.5,car:1}),roto:st({inc:24,gir:10,cab:34,lad:8,ba:[14,10,10,8],bt:[6,10,2,8],pa:[26,14,-12,6],pt:[8,16,-24,8],car:3,da:.7,dt:.7}),tele:st({inc:8,ba:[60,0,130,-40],bt:[60,0,140,-50],pa:[20,4,-10,2],pt:[6,4,-20,2],car:1,pla:0,hip:.9})},Qc=Object.assign({},uy,{quieto:st({inc:8,gir:6,cab:0,ba:[44,12,104,-8],bt:[22,22,96,-18],pa:[30,8,-8,4],pt:[-10,14,-32,8],car:1}),quieto2:st({inc:11,gir:9,cab:2,ba:[40,14,98,-8],bt:[18,24,90,-18],pa:[36,8,-10,4],pt:[-8,14,-38,8],car:1}),camina1:st({inc:14,gir:-4,ba:[44,12,100,-6],bt:[26,20,94,-14],pa:[34,4,8,2],pt:[-22,6,-52,4],car:1}),camina2:st({inc:14,gir:10,ba:[40,12,98,-6],bt:[30,20,98,-14],pa:[-16,4,-40,2],pt:[26,6,-2,4],car:1}),sube:st({inc:-4,cab:-14,ba:[-16,26,-6,16],bt:[-28,28,-14,16],pa:[40,6,-30,4],pt:[-6,8,-24,4],fa:.8,ft:1,pla:0,hip:.9,car:1}),flota:st({inc:8,cab:2,ba:[30,24,74,4],bt:[6,34,46,10],pa:[36,6,-34,4],pt:[2,10,-16,6],fa:.8,ft:1,pla:0,hip:.9,car:1}),baja:st({inc:16,cab:12,ba:[70,40,110,20],bt:[60,50,120,24],pa:[54,8,-24,4],pt:[20,10,-40,6],fa:.6,ft:.8,pla:0,hip:.9,car:1}),avanza:st({rot:34,inc:6,cab:-26,ba:[24,18,70,0],bt:[-34,20,-20,10],pa:[30,6,-24,4],pt:[-8,8,-24,4],fa:1,ft:1,pla:0,hip:.9,car:1}),retro:st({rot:-14,inc:-8,cab:8,ba:[60,10,110,-8],bt:[50,12,110,-14],pa:[44,6,-4,4],pt:[20,8,-20,4],fa:.8,ft:1,pla:0,hip:.9,car:1}),guardia:st({inc:18,gir:0,cab:10,ba:[66,2,152,-26],bt:[62,2,150,-30],pa:[38,10,-14,4],pt:[0,14,-42,8],car:1}),carga:st({inc:-6,gir:0,yaw:-58,cab:-16,ba:[12,42,76,2],bt:[12,42,76,2],pa:[26,34,-12,12],pt:[18,34,-20,12],car:2}),embistePre:st({inc:34,cab:-24,ba:[-30,24,10,10],bt:[-40,24,0,10],pa:[66,10,-14,4],pt:[10,10,-60,6],car:1}),embiste:st({rot:66,inc:4,cab:-52,ba:[140,8,150,4],bt:[-10,22,-14,12],pa:[34,6,-46,4],pt:[-6,6,-14,4],fa:1,ft:1,pla:0,hip:.9,car:2}),rodillazo:st({inc:-10,gir:12,cab:8,ba:[40,14,110,0],bt:[-20,26,40,10],pa:[-4,6,-24,4],pt:[104,2,-14,2],ft:.7,car:1,px:.12}),g1a:st({inc:10,gir:14,ba:[20,12,120,-4],bt:[24,20,110,-14],pa:[34,8,-10,4],pt:[-12,14,-34,8],car:1}),g1b:st({inc:18,gir:-30,ba:[88,-4,92,-2],bt:[14,24,104,-14],pa:[46,8,-6,4],pt:[-22,12,-42,8],car:1,px:.12}),g2a:st({inc:10,gir:-34,ba:[60,6,112,-8],bt:[-24,24,74,4],pa:[40,8,-8,4],pt:[-16,12,-40,8],car:1}),g2b:st({inc:24,gir:44,ba:[24,18,110,-10],bt:[92,-10,92,-6],pa:[50,8,-8,4],pt:[-30,10,-52,6],ft:.4,car:2,px:.18}),g3a:st({inc:4,gir:20,ba:[50,14,110,0],bt:[30,30,90,0],pa:[8,6,-14,4],pt:[70,20,-40,10],ft:.7,car:1}),g3b:st({inc:-26,gir:50,cab:14,ba:[30,40,60,20],bt:[-30,40,10,20],pa:[-6,6,-14,4],pt:[100,12,98,8],ft:.8,yaw:-20,car:2,px:.15}),g4a:st({inc:34,gir:-30,cab:-20,ba:[40,14,100,0],bt:[-40,20,20,4],pa:[66,10,-30,4],pt:[20,12,-64,6],car:1}),g4b:st({inc:-22,gir:40,cab:-24,ba:[-10,34,40,20],bt:[160,-4,176,0],pa:[6,6,-12,4],pt:[-14,10,-34,6],ft:1,car:2,px:.1,py:.08}),fa_:st({inc:6,gir:-62,cab:0,ba:[86,4,80,2],bt:[-50,26,66,16],pa:[44,10,-14,4],pt:[-20,14,-48,8],car:1,px:-.1}),fb:st({inc:32,gir:62,cab:-18,ba:[-20,30,60,10],bt:[94,-14,92,-8],pa:[70,8,2,4],pt:[-48,8,-62,6],ft:.6,car:2,px:.34}),ua:st({inc:40,gir:34,cab:-30,ba:[50,14,110,0],bt:[-20,18,50,0],pa:[76,10,-36,4],pt:[30,12,-72,6],car:1}),ub:st({inc:-18,gir:46,cab:-34,ba:[-20,30,30,20],bt:[168,-6,178,-2],pa:[-4,8,-20,4],pt:[60,8,-40,4],fa:1,ft:.8,car:2,px:.1,py:.25}),ma:st({inc:-26,gir:0,cab:10,ba:[176,4,210,-10],bt:[176,4,210,-10],pa:[24,8,-40,4],pt:[6,8,-60,4],fa:.8,ft:.8,car:2}),mb:st({inc:58,gir:0,cab:-20,ba:[54,-6,30,-12],bt:[54,-6,30,-12],pa:[60,8,-20,4],pt:[-16,8,-50,4],fa:.8,ft:.8,car:2,px:.1}),ba_:st({inc:24,gir:-10,ba:[40,16,90,0],bt:[10,30,60,10],pa:[70,8,-50,4],pt:[40,20,-70,8],car:1}),bb:st({inc:-12,gir:34,cab:18,ba:[30,40,50,20],bt:[-46,30,-30,20],pa:[84,10,-60,4],pt:[78,6,80,4],ft:.6,car:2,px:.1}),tiraA0:st({inc:2,gir:24,ba:[70,20,150,-30],bt:[10,24,80,0],pa:[32,8,-8,4],pt:[-10,14,-32,8],car:1}),tiraA1:st({inc:12,gir:-34,ba:[90,2,88,4],bt:[-10,26,60,4],pa:[42,8,-6,4],pt:[-18,14,-40,8],da:1,car:1,px:.06}),tiraT0:st({inc:2,gir:-24,ba:[30,14,90,0],bt:[60,24,160,-20],pa:[32,8,-8,4],pt:[-10,14,-32,8],car:1}),tiraT1:st({inc:14,gir:36,ba:[10,20,70,0],bt:[90,-6,88,-2],pa:[44,8,-6,4],pt:[-20,14,-42,8],dt:1,car:1,px:.08}),rayoPre:st({inc:18,gir:-58,cab:0,ba:[26,-24,40,-40],bt:[-26,14,44,-20],pa:[52,14,-20,6],pt:[-10,20,-52,10],da:1,dt:1,car:2,px:-.08}),rayo:st({inc:16,gir:8,cab:-6,ba:[88,-12,90,-8],bt:[90,-14,90,-10],pa:[58,12,-8,6],pt:[-34,14,-54,8],da:1,dt:1,car:2,px:.1}),abajoPre:st({inc:-12,gir:-10,cab:-14,ba:[60,10,110,0],bt:[150,20,186,0],pa:[30,10,-10,4],pt:[-4,12,-30,6],dt:.4,car:1}),abajo:st({inc:64,gir:24,cab:-40,ba:[-20,30,30,10],bt:[46,4,16,2],pa:[84,12,-16,4],pt:[-6,12,-84,6],ft:.6,dt:1,car:2}),arribaPre:st({inc:20,gir:-50,ba:[60,10,110,0],bt:[-20,30,50,10],pa:[40,10,-20,4],pt:[0,12,-40,6],car:1}),giro:st({inc:20,gir:0,cab:-10,ba:[20,74,20,84],bt:[20,74,20,84],pa:[-4,4,-10,2],pt:[92,10,92,8],ft:.7,pla:0,hip:.9,car:2,da:.8,dt:.8}),despPre:st({inc:40,gir:0,yaw:-58,cab:26,ba:[40,10,120,-50],bt:[40,10,120,-50],pa:[60,20,-44,6],pt:[52,20,-50,6],car:1}),desp:st({inc:-24,gir:0,yaw:-70,cab:-26,ba:[20,60,40,60],bt:[20,60,40,60],pa:[20,24,-10,12],pt:[10,24,-24,12],fa:.6,ft:.6,pla:0,hip:.9,car:2,da:1,dt:1}),definPre:st({inc:10,gir:-16,yaw:-50,cab:4,ba:[70,6,160,-36],bt:[10,30,30,14],pa:[34,10,-8,4],pt:[-6,16,-30,8],da:.5,car:4}),chasquido:st({inc:-2,gir:10,yaw:-52,cab:-6,ba:[14,20,60,-20],bt:[120,30,170,0],pa:[20,10,-4,4],pt:[-8,14,-24,8],dt:.5,car:4}),espalda:st({inc:2,gir:-6,yaw:-150,cab:6,cay:-14,ba:[6,14,10,8],bt:[100,26,160,-10],pa:[10,8,2,4],pt:[-4,10,-12,6],dt:.5,car:4}),victoria:st({inc:-4,gir:0,yaw:-70,cab:-4,ba:[6,12,6,8],bt:[70,30,156,10],pa:[8,8,2,4],pt:[-2,10,-6,6],dt:.6,car:0}),entra:st({inc:2,yaw:-56,cab:2,ba:[30,6,100,-46],bt:[30,6,110,-50],pa:[12,8,2,4],pt:[-6,10,-14,6],car:0})}),gh=Object.assign({},Qc,{quieto:st({inc:22,gir:4,cab:-4,lad:4,ba:[34,26,70,6],bt:[14,34,50,10],pa:[44,16,-24,6],pt:[4,22,-46,10],da:.8,dt:.8,car:1}),quieto2:st({inc:27,gir:8,cab:0,lad:-5,ba:[28,30,62,10],bt:[8,40,42,14],pa:[50,16,-28,6],pt:[6,22,-52,10],da:.9,dt:.9,car:1}),camina1:st({inc:24,gir:-8,lad:6,ba:[40,26,74,10],bt:[-10,34,20,14],pa:[46,10,2,4],pt:[-20,12,-58,6],da:.8,dt:.8,car:1}),camina2:st({inc:24,gir:12,lad:-6,ba:[0,30,30,10],bt:[30,34,60,14],pa:[-10,10,-48,4],pt:[36,12,-4,6],da:.8,dt:.8,car:1}),flota:st({inc:14,cab:0,lad:6,ba:[40,44,70,30],bt:[10,54,40,40],pa:[44,14,-44,6],pt:[0,16,-20,8],fa:.8,ft:1,pla:0,hip:1.1,da:1,dt:1,car:1}),carga:st({inc:-14,gir:0,yaw:-58,cab:-20,ba:[100,56,150,40],bt:[100,56,150,40],pa:[30,32,-20,12],pt:[20,32,-28,12],da:1,dt:1,car:2}),g1a:st({inc:14,gir:24,ba:[-20,30,60,10],bt:[20,30,60,10],pa:[40,14,-18,6],pt:[0,20,-42,10],da:1,dt:.6,car:1}),g1b:st({inc:26,gir:-34,ba:[92,-2,92,0],bt:[-20,40,20,20],pa:[56,12,-12,6],pt:[-20,16,-50,8],da:1,dt:.6,ea:1.25,car:4,px:.1}),g2a:st({inc:14,gir:-40,ba:[70,10,90,0],bt:[-60,40,0,30],pa:[44,14,-14,6],pt:[-10,20,-46,10],da:.6,dt:1,car:1}),g2b:st({inc:30,gir:50,ba:[-10,40,30,20],bt:[94,-10,90,-6],pa:[60,12,-14,6],pt:[-30,14,-58,8],ft:.4,da:.6,dt:1,et:1.3,car:4,px:.14}),g3b:st({inc:-34,gir:50,cab:20,ba:[40,60,60,50],bt:[-40,50,-10,40],pa:[-6,8,-16,4],pt:[104,12,100,8],ft:.7,yaw:-20,da:1,dt:1,car:2,px:.15}),g4b:st({inc:-26,gir:30,cab:-20,ba:[150,10,176,6],bt:[160,0,180,0],pa:[6,8,-14,4],pt:[-14,14,-40,8],ft:1,da:1,dt:1,et:1.2,ea:1.2,car:2,px:.1,py:.08}),fa_:st({inc:0,gir:-76,cab:0,ba:[86,8,80,4],bt:[-84,30,-60,20],pa:[50,14,-20,6],pt:[-16,18,-54,10],da:1,dt:.1,et:1.1,car:4,px:-.14}),fb:st({inc:36,gir:66,cab:-20,ba:[-30,40,20,30],bt:[94,-14,92,-8],pa:[76,10,-4,4],pt:[-46,10,-66,6],ft:.6,da:1,dt:0,et:1.62,car:2,px:.3}),rayoPre:st({inc:-22,gir:-20,cab:-16,ba:[60,30,130,-20],bt:[30,40,110,-20],pa:[40,16,-26,6],pt:[0,22,-46,10],da:1,dt:1,car:2,px:-.08}),rayo:st({inc:26,gir:6,cab:-14,ba:[92,4,96,10],bt:[86,4,82,10],pa:[62,14,-14,6],pt:[-30,16,-58,8],da:1,dt:1,car:2,px:.1}),abajoPre:st({inc:50,gir:0,yaw:-58,cab:20,ba:[60,10,130,-60],bt:[60,10,130,-60],pa:[80,16,-60,6],pt:[74,16,-66,6],pla:0,hip:1,da:.4,dt:.4,car:1}),abajo:st({inc:-20,gir:0,yaw:-64,cab:-20,ba:[60,74,90,74],bt:[60,74,90,74],pa:[26,46,0,46],pt:[16,46,-10,46],fa:.7,ft:.7,pla:0,hip:1,da:1,dt:1,ea:1.15,et:1.15,car:2}),arribaPre:st({inc:0,gir:-30,ba:[-40,40,40,20],bt:[-60,40,20,20],pa:[46,14,-18,6],pt:[0,20,-46,10],car:4}),desp:st({inc:-28,gir:0,yaw:-74,cab:-30,ba:[120,70,150,50],bt:[120,70,150,50],pa:[26,30,-14,14],pt:[14,30,-26,14],fa:.6,ft:.6,pla:0,hip:1.1,da:1,dt:1,car:2}),definPre:st({inc:20,gir:-20,yaw:-50,cab:-6,lad:8,ba:[40,40,120,-30],bt:[20,50,90,-10],pa:[44,16,-20,6],pt:[4,22,-46,10],da:1,dt:1,car:4}),agarra:st({inc:26,gir:40,cab:-10,ba:[20,40,40,20],bt:[92,-6,90,-4],pa:[56,14,-14,6],pt:[-20,18,-54,8],da:1,dt:.6,et:1.5,car:4}),lanza:st({inc:-20,gir:40,cab:-24,ba:[-10,40,30,20],bt:[170,0,176,0],pa:[20,14,-14,6],pt:[-10,18,-40,8],da:1,dt:1,et:1.3,car:2}),genki:st({inc:-12,gir:0,yaw:-56,cab:-24,ba:[172,30,178,14],bt:[172,30,178,14],pa:[26,20,-12,8],pt:[6,20,-28,8],da:1,dt:1,car:4}),genkiTira:st({inc:46,gir:10,cab:-30,ba:[84,10,78,6],bt:[88,6,80,2],pa:[74,14,-6,6],pt:[-36,14,-66,8],ft:.6,da:1,dt:1,et:1.2,ea:1.2,car:2,px:.2}),victoria:st({inc:-6,gir:0,yaw:-74,cab:6,lad:10,ba:[20,50,60,20],bt:[140,50,176,20],pa:[20,14,-4,6],pt:[0,18,-16,8],da:1,dt:1,car:0}),entra:st({inc:10,yaw:-60,cab:6,lad:-10,ba:[6,20,0,6],bt:[4,20,-4,6],pa:[20,12,-6,4],pt:[-4,14,-20,8],da:.9,dt:.9,car:0})});Object.assign(Qc,{tajo1a:st({inc:12,gir:-46,ba:[120,-24,168,-40],bt:[-20,24,50,6],pa:[48,10,-14,4],pt:[-14,12,-46,8],da:.7,car:1,px:-.05}),tajo1b:st({inc:30,gir:52,ba:[66,50,58,74],bt:[-46,26,10,10],pa:[64,8,-2,4],pt:[-36,10,-58,6],ft:.5,da:.9,car:2,px:.2}),tajo2a:st({inc:20,gir:56,ba:[60,34,90,30],bt:[-60,30,-10,20],pa:[52,10,-10,4],pt:[-20,12,-48,8],dt:.7,car:1}),tajo2b:st({inc:20,gir:-54,ba:[-30,30,40,10],bt:[104,-40,100,-56],pa:[60,8,-4,4],pt:[-34,10,-56,6],ft:.5,dt:.9,car:2,px:.2}),firma:st({inc:2,gir:30,cab:10,cay:-10,ba:[-34,40,-20,30],bt:[60,20,150,-20],pa:[62,14,-24,6],pt:[-26,14,-58,8],da:.9,dt:.6,car:1}),martilloA:st({inc:-34,gir:0,cab:16,ba:[170,10,220,-16],bt:[170,10,220,-16],pa:[30,10,-50,4],pt:[-10,10,-80,6],fa:1,ft:1,pla:0,hip:.9,car:2}),martilloB:st({inc:70,gir:0,cab:-30,rot:10,ba:[40,-8,20,-12],bt:[40,-8,20,-12],pa:[70,10,-30,4],pt:[-30,10,-50,4],fa:1,ft:1,pla:0,hip:.9,car:2,px:.1}),lanzaFichaA:st({inc:14,gir:-66,cab:0,ba:[70,10,60,0],bt:[-60,34,-20,30],pa:[58,14,-20,6],pt:[-16,16,-56,8],da:.6,dt:.5,car:1,px:-.1}),lanzaFichaB:st({inc:32,gir:60,cab:-18,ba:[-50,40,-20,30],bt:[96,6,88,20],pa:[72,10,0,4],pt:[-46,10,-64,6],ft:.5,da:.5,dt:1,car:2,px:.24}),sopla:st({inc:14,gir:-20,yaw:-50,cab:-8,ba:[30,20,80,0],bt:[60,6,150,-30],pa:[36,10,-8,4],pt:[-8,16,-32,8],dt:.1,car:1}),tiraDados:st({inc:-16,gir:24,yaw:-50,cab:-28,ba:[20,30,60,10],bt:[158,20,172,26],pa:[26,14,-8,6],pt:[-12,16,-32,8],dt:1,car:4}),senala:st({inc:6,gir:-30,cab:0,yaw:-42,ba:[88,6,90,4],bt:[-10,30,50,10],pa:[26,12,-4,4],pt:[-12,16,-26,8],da:.55,car:4}),presume:st({inc:0,gir:-10,yaw:-74,cab:-4,cay:8,ba:[20,14,20,6],bt:[86,30,158,6],pa:[14,12,0,4],pt:[-6,14,-14,6],dt:.7,car:4}),alza:st({inc:-8,gir:0,yaw:-64,cab:-22,ba:[14,20,30,0],bt:[150,24,174,16],pa:[18,14,0,4],pt:[-8,14,-20,6],dt:.8,car:1}),reverencia:st({inc:54,gir:0,yaw:-58,cab:10,ba:[40,10,110,-50],bt:[-30,50,-20,46],pa:[16,10,-8,4],pt:[-6,12,-22,6],da:.8,dt:1,car:0})});Object.assign(gh,{latA:st({inc:2,gir:-50,cab:-6,ba:[60,30,120,10],bt:[-50,50,10,40],pa:[54,18,-22,6],pt:[0,22,-52,10],da:1,dt:1,car:4}),latB:st({inc:22,gir:30,cab:-8,ba:[-20,50,30,30],bt:[92,4,90,2],pa:[64,16,-16,6],pt:[-16,20,-58,10],da:1,dt:1,et:1,car:4}),latC:st({inc:22,gir:-30,cab:-8,ba:[92,4,90,2],bt:[-20,50,30,30],pa:[64,16,-16,6],pt:[-16,20,-58,10],da:1,dt:1,car:4}),tira_:st({inc:-22,gir:0,cab:6,ba:[92,6,90,4],bt:[90,8,88,6],pa:[70,18,-6,6],pt:[30,20,-30,10],da:0,dt:0,car:2,px:-.12}),cabezaA:st({inc:-40,gir:0,cab:-36,ba:[60,14,90,6],bt:[60,14,90,6],pa:[60,16,-10,6],pt:[10,20,-40,10],da:0,dt:0,car:1,px:-.1}),cabezaB:st({inc:64,gir:0,cab:24,ba:[20,30,50,10],bt:[20,30,50,10],pa:[76,14,-4,6],pt:[-40,16,-66,8],ft:.6,da:0,dt:0,car:2,px:.3}),punza:st({inc:26,gir:46,cab:-6,ba:[-20,40,40,20],bt:[92,0,90,0],pa:[60,16,-14,6],pt:[-22,18,-58,8],da:.4,dt:.7,et:1.5,car:4,px:.1}),saca:st({inc:-4,gir:-60,cab:-8,ba:[-40,20,-80,10],bt:[-60,10,-96,6],pa:[44,18,-18,6],pt:[0,22,-48,10],da:0,dt:0,car:4}),mazoA:st({inc:-36,gir:0,cab:6,ba:[172,-6,206,-10],bt:[168,-6,204,-10],pa:[60,18,-30,6],pt:[10,22,-60,10],ft:.6,da:0,dt:0,car:2,px:-.1}),mazoB:st({inc:66,gir:0,cab:-30,ba:[70,-10,64,-12],bt:[66,-10,60,-12],pa:[84,16,-6,6],pt:[-36,16,-72,8],ft:.6,da:0,dt:0,car:2,px:.24}),lazoA:st({inc:30,gir:40,cab:-10,ba:[-30,50,20,30],bt:[92,0,90,0],pa:[60,16,-18,6],pt:[-20,20,-58,8],da:.8,dt:.1,car:4}),lazoB:st({inc:-20,gir:-30,cab:-26,ba:[-30,50,20,30],bt:[150,4,160,0],pa:[40,18,-20,6],pt:[0,22,-46,10],da:.8,dt:.1,car:2}),maneja:st({inc:2,gir:0,yaw:-24,cab:-6,ba:[60,-6,88,-16],bt:[60,-6,88,-16],pa:[84,14,40,6],pt:[80,14,36,6],pla:0,hip:.74,da:.1,dt:.1,car:4}),deja:st({inc:48,gir:10,cab:-30,ba:[50,20,70,0],bt:[44,16,66,0],pa:[84,24,-40,8],pt:[40,26,-70,10],da:.7,dt:.7,car:4}),soplaA:st({inc:-18,gir:0,yaw:-44,cab:-24,ba:[60,6,112,-20],bt:[56,6,112,-20],pa:[34,18,-12,6],pt:[0,22,-30,10],da:.2,dt:.2,car:1}),soplaB:st({inc:34,gir:0,yaw:-44,cab:-18,ba:[66,0,104,-16],bt:[62,0,104,-16],pa:[50,18,-14,6],pt:[-4,22,-44,10],da:.2,dt:.2,car:2,px:.06}),amarra:st({inc:20,gir:0,yaw:-50,cab:10,ba:[50,20,96,-30],bt:[50,20,96,-30],pa:[34,18,-12,6],pt:[0,22,-30,10],da:.1,dt:.1,car:4}),adios:st({inc:-10,gir:0,yaw:-66,cab:-26,lad:6,ba:[20,40,60,10],bt:[150,40,172,20],pa:[20,16,-4,6],pt:[0,18,-16,8],da:.8,dt:1,car:0}),apunta:st({inc:-4,gir:-60,cab:-30,ba:[128,6,130,4],bt:[-30,40,110,-20],pa:[40,18,-14,6],pt:[-10,22,-42,10],da:.5,dt:.1,car:4}),orejas:st({inc:30,gir:0,yaw:-60,cab:20,ba:[70,40,190,-60],bt:[70,40,190,-60],pa:[50,20,-40,6],pt:[30,22,-50,10],da:.6,dt:.6,car:3}),risota:st({inc:-24,gir:0,yaw:-70,cab:-26,ba:[40,26,110,-50],bt:[40,26,110,-50],pa:[24,20,-10,6],pt:[4,22,-24,8],da:.8,dt:.8,car:4})});tp={mareo:st({inc:20,gir:0,cab:26,lad:0,ba:[12,12,6,8],bt:[8,12,4,8],pa:[22,14,-16,6],pt:[0,16,-26,8],car:5,da:.8,dt:.8}),atado:st({inc:0,gir:0,cab:-6,yaw:-50,ba:[10,50,30,60],bt:[10,50,30,60],pa:[14,30,4,20],pt:[-4,30,-10,20],da:1,dt:1,car:3}),inflado:st({inc:-6,gir:0,cab:0,yaw:-62,ba:[60,84,70,96],bt:[60,84,70,96],pa:[14,40,10,50],pt:[6,40,0,50],fa:.6,ft:.6,pla:0,hip:1,da:1,dt:1,car:3})};Object.assign(Qc,tp);Object.assign(gh,tp);hy={crupier:Qc,payaso:gh},dy={crupier:{c1:[["tajo1a","tajo1b"],["tajo2a","tajo2b"],["tajo1a","tajo1b"],["tajo2a","tajo2b"],["tajo1a","tajo1b"],["tajo2a","tajo2b"]],c2:[["ua","ub"],["martilloA","martilloB"],["fa_","fb"]],c3:[["g3a","g3b"],["g2a","g2b"],["g1a","g1b"],["g3a","g3b"],["ua","ub"],["martilloA","martilloB"]]},payaso:{c1:[["latA","latB"],["latB","latC"],["latC","latB"],["latB","latC"],["latC","latB"],["latB","tira_"],["cabezaA","cabezaB"]],c2:[["g2a","punza"],["mazoA","mazoB"]],c3:[["lazoA","lazoB"],["lazoB","lazoA"],["lazoA","lazoB"],["lazoB","lazoA"],["lazoB","fb"]]}};fy=(a,t,e,i)=>[[0,a],[e.ini-2,a],[e.ini+1,t],[e.ini+e.act+(i||4),t],[e.ini+e.act+e.rec,"quieto"]],py={g1:["g1a","g1b"],g2:["g2a","g2b"],g3:["g3a","g3b"],g4:["g4a","g4b"],f:["fa_","fb"],fArr:["ua","ub"],fAba:["ma","mb"],barrida:["ba_","bb"]},Ts=new Array(Ln).fill(0)});function vn(){if(ws)return ws;let a=256,t=356,e=document.createElement("canvas");e.width=a*4,e.height=t;let i=e.getContext("2d");return[["6","#1f66d6"],["7","#d8142f"],["12","#0f9a52"],["","#d8142f"]].forEach(([n,s],r)=>{let o=r*a,c=(l,u)=>{i.beginPath(),i.roundRect(o+l,l,a-2*l,t-2*l,u)};if(i.fillStyle="#1c0d2b",i.fillRect(o,0,a,t),i.fillStyle="#fffdf3",c(7,26),i.fill(),n)i.strokeStyle=s,i.lineWidth=12,c(25,16),i.stroke(),i.fillStyle=s,i.textAlign="center",i.textBaseline="middle",i.font=`900 ${n.length>1?150:205}px Georgia,'Times New Roman',serif`,i.fillText(n,o+a/2,t/2+8),i.font="900 40px Georgia,serif";else{i.fillStyle=s,c(22,14),i.fill(),i.save(),i.clip(),i.fillStyle="#ffcf3a";for(let l=-6;l<16;l++)for(let u=-3;u<14;u++){i.beginPath();let f=o+l*36+u%2*18,d=u*31;i.moveTo(f,d-9),i.lineTo(f+9,d),i.lineTo(f,d+9),i.lineTo(f-9,d),i.fill()}i.restore()}}),ws=new wi(e),ws.colorSpace=Be,ws.anisotropy=8,ws}function ia(a,t,e,i=1){let n=t+"_"+i,s=new $e(e*.72,e),r=s.attributes.uv;for(let o=0;o<r.count;o++)r.setX(o,(r.getX(o)+t)/4);return vh[n]||(vh[n]=new ki({map:a,side:Ee,transparent:!0,color:new xt(i,i,i),toneMapped:!1})),new Qt(s,vh[n])}function tn(){if(gn)return gn;let a=256,t=new Uint8Array(a*a*4),e=1234567,i=()=>(e=Math.imul(e^e>>>15,2246822519)+2654435769|0,(e>>>0)/4294967296),n=x=>{let g=new Float32Array(x*x).map(()=>i());return(m,_)=>{let T=m*x,M=_*x,w=Math.floor(T),S=Math.floor(M),R=T-w,y=M-S;R=R*R*(3-2*R),y=y*y*(3-2*y);let A=(C,D)=>g[(D%x+x)%x*x+(C%x+x)%x];return(A(w,S)*(1-R)+A(w+1,S)*R)*(1-y)+(A(w,S+1)*(1-R)+A(w+1,S+1)*R)*y}},s=(x,g)=>{let m=[];for(let _=0;_<g;_++)m.push(n(x<<_));return(_,T)=>{let M=0,w=.5,S=0;for(let R of m)M+=R(_,T)*w,S+=w,w*=.5;return M/S}},r=s(4,5),o=s(12,4),c=[];for(let x=0;x<60;x++)c.push([i(),i()]);let l=new Float32Array(a*a),u=new Float32Array(a*a),f=9,d=-9,p=9,v=-9;for(let x=0;x<a;x++)for(let g=0;g<a;g++){let m=r(g/a,x/a),_=o(g/a,x/a),T=x*a+g;l[T]=m,u[T]=_,f=Math.min(f,m),d=Math.max(d,m),p=Math.min(p,_),v=Math.max(v,_)}for(let x=0;x<a;x++)for(let g=0;g<a;g++){let m=x*a+g,_=9;for(let T of c){let M=Math.abs(T[0]-g/a),w=Math.abs(T[1]-x/a);M=Math.min(M,1-M),w=Math.min(w,1-w),_=Math.min(_,M*M+w*w)}t[m*4]=(l[m]-f)/(d-f)*255,t[m*4+1]=(u[m]-p)/(v-p)*255,t[m*4+2]=Math.min(255,Math.sqrt(_)*1700),t[m*4+3]=i()*255}return gn=new _a(t,a,a),gn.wrapS=gn.wrapT=os,gn.magFilter=Oe,gn.minFilter=fn,gn.generateMipmaps=!0,gn.needsUpdate=!0,gn}var ws,gn,vh,en,Da=Qe(()=>{Ai();ws=null,gn=null;vh={};en="uniform sampler2D uRuido; float ruido(vec2 p){ return texture2D(uRuido,p).r; } float fino(vec2 p){ return texture2D(uRuido,p).g; } float celda(vec2 p){ return texture2D(uRuido,p).b; }"});var xy,Na,na,xh=Qe(()=>{Ai();xy=Math.PI*2,Na=class{constructor(){this.p=[],this.n=[],this.a=[],this.b=[],this.r=[],this.s=[],this.w=[],this.i=[],this.uv=[]}superficie(t,e){let{nu:i=16,nv:n=10,u0:s=0,u1:r=xy,v0:o=0,v1:c=1}=e,l=this.p.length/3,u=new xt(e.color),f=new xt(e.otro==null?e.color:e.otro),d=new B,p=new B,v=new B,x=new B,g=new B,m=.001;for(let T=0;T<=n;T++)for(let M=0;M<=i;M++){let w=s+(r-s)*M/i,S=o+(c-o)*T/n;if(t(w,S,d),t(w+m,S,p),t(w-m,S,g),p.sub(g),t(w,Math.min(1,S+m),v),t(w,Math.max(0,S-m),g),v.sub(g),x.crossVectors(p,v),x.lengthSq()<1e-18){let C=Math.min(.996,Math.max(.004,S));t(w+m,C,p),t(w-m,C,g),p.sub(g),t(w,C+m,v),t(w,C-m,g),v.sub(g),x.crossVectors(p,v)}x.normalize(),e.voltea&&x.negate(),this.p.push(d.x,d.y,d.z),this.n.push(x.x,x.y,x.z),this.a.push(u.r,u.g,u.b),this.b.push(f.r,f.g,f.b),this.r.push(e.raya?e.raya(w,S,d):.25,e.ropa||0,e.brillo||0),this.uv.push(M/i,T/n);let R=e.pesos?e.pesos(d,S):[[e.hueso,1]],y=[0,0,0,0],A=[0,0,0,0];R.forEach((C,D)=>{y[D]=C[0],A[D]=C[1]}),this.s.push(...y),this.w.push(...A)}let _=i+1;for(let T=0;T<n;T++)for(let M=0;M<i;M++){let w=l+T*_+M,S=w+1,R=w+_,y=R+1;e.voltea?this.i.push(w,R,S,S,R,y):this.i.push(w,S,R,S,y,R)}return this}elipsoide(t,e,i){return this.superficie((n,s,r)=>{let o=s*Math.PI,c=Math.sin(o);r.set(t[0]+e[0]*c*Math.sin(n),t[1]+e[1]*Math.cos(o),t[2]+e[2]*c*Math.cos(n))},Object.assign({nu:16,nv:10},i,{voltea:!0}))}tubo(t,e){let i=t.length-1,n=(r,o,c,l,u)=>.5*(2*o+(-r+c)*u+(2*r-5*o+4*c-l)*u*u+(-r+3*o-3*c+l)*u*u*u),s=(r,o,c)=>{let l=Math.min(.99999,Math.max(0,o))*i,u=Math.floor(l),f=l-u,d=w=>t[Math.max(0,Math.min(i,w))],p=d(u-1),v=d(u),x=d(u+1),g=d(u+2),m=w=>n(w(p),w(v),w(x),w(g),f),_=e.onda?1+e.onda(r,o):1,T=Math.max(0,m(w=>w.rx))*_,M=Math.max(0,m(w=>w.rz==null?w.rx:w.rz))*_;c.set(m(w=>w.p[0])+T*Math.sin(r),m(w=>w.p[1]),m(w=>w.p[2])+M*Math.cos(r))};return e.fn&&e.fn(s),this.superficie(s,Object.assign({nu:16,nv:i*3},e,{voltea:!0}))}guia(t,e){let i=t.length-1,n=(d,p,v,x,g)=>.5*(2*p+(-d+v)*g+(2*d-5*p+4*v-x)*g*g+(-d+3*p-3*v+x)*g*g*g),s=d=>t[Math.max(0,Math.min(i,d))],r=(d,p)=>{let v=Math.min(.99999,Math.max(0,d))*i,x=Math.floor(v),g=v-x;return n(p(s(x-1)),p(s(x)),p(s(x+1)),p(s(x+2)),g)},o=d=>new B(r(d,p=>p.p[0]),r(d,p=>p.p[1]),r(d,p=>p.p[2])),c=new B,l=new B,u=new B,f=new B(...e.ref||[0,0,1]);return this.superficie((d,p,v)=>{let x=o(p);c.copy(o(Math.min(1,p+.01))).sub(o(Math.max(0,p-.01))).normalize(),l.crossVectors(c,f).normalize(),u.crossVectors(l,c);let g=Math.max(0,r(p,_=>_.r)),m=r(p,_=>_.a==null?1:_.a);v.copy(x).addScaledVector(l,Math.cos(d)*g).addScaledVector(u,Math.sin(d)*g*m)},Object.assign({nu:8,nv:i*3},e,{voltea:!0}))}caja(t,e,i){let n=(r,o)=>Math.sign(r)*Math.pow(Math.abs(r),o),s=i.filo||.35;return this.superficie((r,o,c)=>{let l=o*Math.PI,u=Math.sin(l);c.set(t[0]+e[0]*n(u,s)*n(Math.sin(r),s),t[1]+e[1]*n(Math.cos(l),s),t[2]+e[2]*n(u,s)*n(Math.cos(r),s))},Object.assign({nu:16,nv:10},i,{voltea:!0}))}geometria(){let t=new ge,e=(i,n,s,r=Float32Array)=>t.setAttribute(i,new Fe(new r(n),s));return e("position",this.p,3),e("normal",this.n,3),e("aA",this.a,3),e("aB",this.b,3),e("aR",this.r,3),e("uv",this.uv,2),e("skinIndex",this.s,4,Uint16Array),e("skinWeight",this.w,4),t.setIndex(this.i),t}},na=(a,t,e,i,n)=>{let s=Math.min(1,Math.max(0,(t-a)/(t-e))),r=s*s*(3-2*s);return[[i,1-r],[n,r]]}});function sp(a){let t={};t.cadera=[0,a.cadera,0],t.torso=[0,a.torso,0],t.pecho=[0,a.pecho,0],t.cuello=[0,a.cuello,0],t.cabeza=[0,a.cabeza,0],t.pelo=[0,a.cabeza+.2,0];for(let[e,i]of[["I",1],["D",-1]]){let n=a.hy-a.bz-a.an;t["brazo"+e]=[i*a.hx,a.hy,0],t["ante"+e]=[i*a.hx,a.hy-a.bz,0],t["mano"+e]=[i*a.hx,n,0],t["dedos"+e]=[i*a.hx,n-.1,0],t["punta"+e]=[i*a.hx,n-.1-(a.bz>.4?.075:.042),0],t["muslo"+e]=[i*a.mx,a.my,0],t["canilla"+e]=[i*a.mx,a.my-a.mu,0],t["pie"+e]=[i*a.mx,a.my-a.mu-a.ca,0]}for(let e of yh(a))for(let i=0;i<e.n;i++)t[e.k+i]=[e.x,e.y-i*e.L,e.z];return t}function np(a,t,e=1){return(i,n,s)=>{let r=n*Xe,o=qt(r),c=ye(r),l=xn(0,-c),u=xn(0,ye(i)),f=il(l,1.5);s.set(a[0]+t[0]*e*o*qt(i)*(1-.36*f)*(1+.05*qt(r*2)*(c<0?-1:0)),a[1]+t[1]*e*(c-.1*l*l*(u-.35)),a[2]+t[2]*e*o*ye(i)*(1-.26*f*(1-u))+.014*u*l)}}function yy(a,t,e,i,n,s,r){let o=Tt["mano"+n],c=Tt["dedos"+n],l=Tt["punta"+n];a.superficie((f,d,p)=>{let v=d*Xe,x=.36,g=(m,_)=>Math.sign(m)*il(Ua(m),_);p.set(t+.036*g(qt(v),.7)*g(qt(f),.8),e-.052+.06*g(ye(v),.7),.004+.058*g(qt(v),.7)*g(ye(f),.8))},{nu:16,nv:10,color:s,hueso:o,voltea:!0});let u=e-.1;for(let f=0;f<4;f++){let d=-.041+f*.0275,p=[.0145,.0165,.0168,.0155][f],v=[.04,.046,.05,.045][f];a.tubo([{p:[t,u+.022,d],rx:p*.6},{p:[t,u+.01,d],rx:p},{p:[t,u-.02,d],rx:p*.98},{p:[t,u-.042,d],rx:p},{p:[t,u-.042-v*.55,d],rx:p*.9},{p:[t,u-.042-v,d],rx:p*.6},{p:[t,u-.046-v,d],rx:.002}],{color:s,pesos:x=>na(x.y,u-.034,u-.05,c,l),nu:9,nv:14})}a.guia([{p:[t-i*.006,e-.012,.04],r:.012},{p:[t-i*.012,e-.035,.062],r:.021},{p:[t-i*.022,e-.075,.072],r:.0185},{p:[t-i*.032,e-.11,.066],r:.014},{p:[t-i*.036,e-.122,.063],r:.002}],{color:r,hueso:o,nu:9,ref:[1,0,0]})}function rp(a){let t=new Na,e="#a01234",i="#4e0820",n="#d42a4c",s="#1d1a36",r="#ffc894",o="#f2b07c",c="#fffaf0",l="#ffc93c",u="#2c1a2a",f="#12b06e",d=S=>S.y>a.torso+.06?na(S.y,a.pecho+.06,a.pecho-.1,Tt.pecho,Tt.torso):na(S.y,a.torso+.06,a.torso-.12,Tt.torso,Tt.cadera),p,v=new B;t.tubo(As([[1.5,.07,.07],[1.478,.13,.092],[1.44,.232,.122],[1.385,.276,.146],[1.3,.274,.166,0,.006],[1.2,.242,.158,0,.006],[1.08,.198,.134],[.97,.19,.136],[.88,.222,.168],[.815,.248,.2]]),{color:e,pesos:d,ropa:1,nu:36,nv:34,fn:S=>p=S}),t.tubo([{p:[0,.825,0],rx:.235,rz:.19},{p:[0,.86,0],rx:.09,rz:.07}],{color:"#2c0412",hueso:Tt.cadera,nu:24,nv:2,ropa:1,voltea:!0});let x=(S,R,y)=>t.superficie((A,C,D)=>{let N=S(A,C);p(N[0],N[1],D);let O=1+R;D.x*=O,D.z=D.z*O+R*.35},Object.assign({u0:-1,u1:1,nu:10,nv:10,pesos:d,voltea:!0},y));x((S,R)=>[S*.62*(1-R),.05+R*.4],.016,{color:c,nv:12});for(let S of[-1,1])x((R,y)=>{let A=.64*(1-y)*S,C=(.46*qt(Rr(1,y*1.25+.12)*Xe)+.03)*S;return[A+C*(R*.5+.5),.055+y*.41]},.034,{color:i,ropa:1,voltea:S>0,nv:14}),x((R,y)=>{let A=.64*(1-y)*S,C=(.46*qt(Rr(1,y*1.25+.12)*Xe)+.03)*S;return[A+C*(.93+R*.07),.055+y*.41]},.042,{color:l,voltea:S>0,nv:14,nu:2,brillo:1}),x((R,y)=>[S*.95+R*.3,.76+y*.022+R*S*.012],.03,{color:i,ropa:1,nu:6,nv:2}),x((R,y)=>[S*.95+R*.3,.755+y*.006+R*S*.012],.036,{color:l,nu:6,nv:1,brillo:1}),t.superficie((R,y,A)=>{let C=y*Xe*.5,D=.105+.004*qt(R*14);A.set(S*(a.hx-.012)+D*qt(C)*qt(R),a.hy+.05+.05*ye(C),D*1.02*qt(C)*ye(R))},{nu:24,nv:6,color:i,hueso:Tt["brazo"+(S>0?"I":"D")],voltea:!0,ropa:1}),t.superficie((R,y,A)=>{let C=.107+.006*y;A.set(S*(a.hx-.012)+C*qt(R),a.hy+.052-y*(.026+.008*qt(R*22)),C*1.02*ye(R))},{nu:88,nv:1,color:l,hueso:Tt["brazo"+(S>0?"I":"D")],voltea:!0,brillo:1});for(let S of[.5,.585,.67]){p(0,S,v);let R=v.clone();for(let y of[-1,1])t.elipsoide([y*.042,R.y,R.z*1.03],[.017,.017,.012],{color:l,pesos:()=>d(R),nu:10,nv:6,brillo:1})}x((S,R)=>[.66+S*.19,.34+R*.045],.04,{color:l,brillo:1,nu:4,nv:2}),x((S,R)=>[.66+S*.13,.355+R*.012],.046,{color:i,nu:4,nv:1}),x((S,R)=>[-.66+S*.17*(1-R*.4),.3-R*.035*(1-.6*Ua(S))+.03],.042,{color:"#25d189",nu:6,nv:2,voltea:!1}),t.guia([0,.2,.4,.6,.8,1].map(S=>(p(-.15-S*.75,.6+qt(S*Xe)*.055,v),{p:[v.x*1.05,v.y,v.z*1.05+.008],r:.0065})),{color:l,pesos:S=>d(S),nu:6,nv:20,brillo:1});for(let[S,R]of[["I",1],["D",-1]])for(let y of[0,1,2]){let A=a.cola.y,C=.5,D=bh("cola"+S,3,A,a.cola.L);t.superficie((N,O,F)=>{let H=(N+1)/2,Y=Xe-R*(.06+H*1.12),Z=1+O*.22,ct=.232*Z,tt=A+.05-O*C*(1-H*.32)-0;F.set(ct*qt(Y),tt,.165*Z*ye(Y)-.012-O*.03+(y===1?.007:0)),y===2&&(F.z-=.004)},{u0:(y===2&&R>0,-1),u1:1,v0:y===2?.93:0,nu:10,nv:y===2?1:12,color:y===1?"#ff9a1f":y===2?l:e,ropa:y===2?0:1,brillo:y===2?1:0,pesos:D,voltea:R>0==(y===1)})}for(let S of[-1,1])t.superficie((R,y,A)=>{let C=y;A.set(S*(.008+C*.09),1.452+R*(.012+C*.034)+C*.004,.146+.018*(1-R*R)*(1-C*.3))},{u0:-1,u1:1,nu:6,nv:5,color:"#1a1626",hueso:Tt.pecho,voltea:S>0,brillo:.6}),t.superficie((R,y,A)=>{let C=y;A.set(S*(.008+C*.09),1.452+R*(.012+C*.034)+C*.004,.14)},{u0:-1,u1:1,nu:2,nv:3,color:"#1a1626",hueso:Tt.pecho,voltea:S<0}),t.superficie((R,y,A)=>{A.set(S*(.012+y*.07),1.487-y*.012-R*.03*(1-y*.3),.09+.03*(1-y)+R*.02)},{u0:0,u1:1,nu:2,nv:4,color:c,hueso:Tt.pecho,voltea:S<0});t.elipsoide([0,1.452,.163],[.02,.024,.016],{color:"#39304e",hueso:Tt.pecho,nu:10,nv:6,brillo:1}),t.tubo([{p:[0,1.62,.004],rx:.066},{p:[0,1.54,0],rx:.068},{p:[0,1.46,0],rx:.085}],{color:o,hueso:Tt.cuello,nv:6,nu:18}),t.tubo([{p:[0,1.505,0],rx:.084,rz:.086},{p:[0,1.462,0],rx:.1,rz:.096}],{color:c,hueso:Tt.pecho,nv:2,nu:20});for(let[S,R]of[["I",1],["D",-1]]){let y=R*a.mx,A=a.my-a.mu,C=A-a.ca,D=el(Tt["muslo"+S],Tt["canilla"+S],A,.075),N;t.tubo(As([[a.my+.075,.03,.04,y],[a.my+.04,.085,.095,y],[a.my-.04,.112,.124,y],[a.my-.18,.11,.122,y],[a.my-.33,.088,.098,y],[A,.08,.09,y,.006],[A-.09,.084,.094,y,-.006],[A-.2,.084,.096,y,-.01],[A-.32,.078,.09,y],[C+.03,.09,.108,y,.008],[C+0,.07,.09,y,.008]]),{color:s,pesos:D,ropa:1,nv:30,nu:22,fn:F=>N=F}),t.superficie((F,H,Y)=>{N(R*Xe/2+F*.16,.06+H*.86,Y),Y.x+=R*.004},{u0:-1,u1:1,nu:2,nv:26,color:n,pesos:D,ropa:1,voltea:!0,brillo:.5}),t.superficie((F,H,Y)=>{N(F*.03,.1+H*.8,Y),Y.z+=.004},{u0:-1,u1:1,nu:1,nv:24,color:"#0d0b1c",pesos:D,ropa:1,voltea:!0});let O=Tt["pie"+S];t.caja([y,C-.002,-.022],[.064,.066,.078],{color:"#171226",hueso:O,filo:.6,brillo:1}),t.caja([y,C-.012,.075],[.07,.054,.145],{color:c,hueso:O,filo:.62,brillo:1}),t.caja([y,C-.014,.158],[.0695,.05,.068],{color:"#171226",hueso:O,filo:.62,brillo:1}),t.caja([y,C-.058,.05],[.076,.014,.176],{color:"#0a0814",hueso:O,filo:.5})}for(let[S,R]of[["I",1],["D",-1]]){let y=R*a.hx,A=a.hy-a.bz,C=A-a.an,D=el(Tt["brazo"+S],Tt["ante"+S],A,.065),N=Tt["ante"+S];t.tubo(As([[a.hy+.1,.012,.012,y],[a.hy+.086,.06,.06,y],[a.hy+.03,.096,.1,y],[a.hy-.07,.098,.1,y],[a.hy-.18,.084,.086,y],[A,.07,.074,y],[A-.06,.078,.08,y],[A-.13,.082,.084,y],[C+.07,.072,.074,y],[C+.03,.076,.078,y],[C+.022,.05,.05,y]]),{color:e,pesos:D,ropa:1,nv:30,nu:20});for(let O of[a.hy-.135,a.hy-.165])t.tubo([{p:[y,O+.012,0],rx:.088},{p:[y,O+.008,0],rx:.0955},{p:[y,O-.006,0],rx:.0945},{p:[y,O-.01,0],rx:.086}],{color:l,hueso:Tt["brazo"+S],nv:5,nu:18,brillo:1});t.tubo([{p:[y,C+.1,0],rx:.072},{p:[y,C+.094,0],rx:.083},{p:[y,C+.03,0],rx:.086},{p:[y,C+.026,0],rx:.06}],{color:i,hueso:N,nv:6,nu:18,ropa:1}),t.tubo([{p:[y,C+.034,0],rx:.08},{p:[y,C+.03,0],rx:.0885},{p:[y,C+.024,0],rx:.0885},{p:[y,C+.02,0],rx:.06}],{color:l,hueso:N,nv:4,nu:18,brillo:1}),t.tubo([{p:[y,C+.05,0],rx:.06},{p:[y,C+.022,0],rx:.074},{p:[y,C-.012,0],rx:.071},{p:[y,C-.016,0],rx:.045}],{color:c,hueso:N,nv:6,nu:16});for(let O of[.02,-.012])t.elipsoide([y+R*.083,C+.065,O],[.009,.011,.011],{color:l,hueso:N,nu:8,nv:6,brillo:1});yy(t,y,C,R,S,r,o)}let g=[0,1.7,.012],m=[.16,.195,.172],_=np(g,m),T=Tt.cabeza;t.superficie(_,{nu:36,nv:26,color:r,hueso:T,voltea:!0});for(let S of[-1,1])t.elipsoide([S*.164,1.69,-.012],[.024,.046,.032],{color:r,hueso:T,nu:12,nv:10}),t.elipsoide([S*.181,1.69,-.004],[.01,.028,.018],{color:"#e0935e",hueso:T,nu:10,nv:8});t.guia([{p:[0,1.735,.165],r:.004},{p:[0,1.715,.185],r:.014},{p:[0,1.682,.214],r:.019},{p:[0,1.668,.2],r:.02},{p:[0,1.662,.17],r:.008}],{color:o,hueso:T,nu:10,nv:14,ref:[1,0,0]});for(let S of[-1,1])t.guia([{p:[S*.002,1.648,.187],r:.006,a:.8},{p:[S*.024,1.646,.19],r:.0165,a:.75},{p:[S*.055,1.634,.174],r:.014,a:.75},{p:[S*.085,1.638,.15],r:.009,a:.8},{p:[S*.1,1.66,.138],r:.0045},{p:[S*.098,1.676,.14],r:6e-4}],{color:u,hueso:T,nu:9,nv:20,ropa:2,voltea:S>0});t.superficie((S,R,y)=>{let A=ye(S),C=(1.66-A*.74-xn(0,A)*.05)/Xe,D=R*C*Xe,N=qt(D),O=1.075+.022*Ua(qt(S*9+1.57))*N;y.set(m[0]*O*N*qt(S),g[1]+.008+m[1]*O*ye(D),g[2]-.012+m[2]*O*N*ye(S))},{nu:72,nv:14,color:u,hueso:T,voltea:!0,brillo:.7,ropa:2});for(let S of[-1,1])t.superficie((R,y,A)=>{let C=1.735-y*.075,D=.03*(1-y*.7);_(S*(1.32+R*D*3),.5,A);let N=A.z;A.set(S*(.166-y*.006),C,.03+N*.1+R*D*.5)},{u0:-1,u1:1,nu:4,nv:5,color:u,hueso:T,voltea:S>0,ropa:2});let M=[[0,.09,1.875,.155,.13,1],[-.055,.085,1.868,.125,.12,.9],[.055,.085,1.868,.125,.12,.92],[-.1,.03,1.85,.11,.1,.8],[.1,.03,1.85,.11,.1,.8],[0,0,1.895,.15,.13,.95],[-.07,-.05,1.872,.13,.11,.85],[.07,-.05,1.872,.13,.11,.85],[0,-.1,1.855,.13,.12,.8]];for(let[S,R,y,A,C]of M)t.guia([{p:[S*.8,y-.045,R+.035],r:C*.22},{p:[S,y-.005,R+.01],r:C*.34,a:.75},{p:[S*1.12,y+A*.28,R-A*.32],r:C*.25,a:.7},{p:[S*1.25,y+A*.4,R-A*.78],r:C*.1,a:.7},{p:[S*1.3,y+A*.5,R-A*1.02],r:.001}],{color:u,hueso:Tt.pelo,nu:8,nv:14,ropa:2,ref:[1,0,0],brillo:.5});let w=(S,R,y,A)=>A.set((m[0]+R)*1.02*qt(S),y,g[2]-.004+(m[2]+R)*ye(S));t.superficie((S,R,y)=>w(S,.019+.004*qt(R*Xe),1.812-R*.04+ye(S)*.006,y),{nu:36,nv:3,color:"#0c7a4d",hueso:T,voltea:!0}),t.superficie((S,R,y)=>w(S,.0245,1.806-R*.006+ye(S)*.006,y),{nu:36,nv:1,color:l,hueso:T,voltea:!0,brillo:1});for(let S of[0,1])t.superficie((R,y,A)=>{let C=.018+y*.115*il(xn(0,ye(R*.98)),.62);w(R,C,1.793-y*y*.03+ye(R)*.008-S*.007,A)},{u0:-1.45,u1:1.45,nu:30,nv:6,color:S?"#0c7a4d":"#2be39a",hueso:T,voltea:!S,brillo:S?0:1});t.elipsoide([0,1.797,g[2]+m[2]+.024],[.02,.024,.012],{color:l,hueso:T,nu:12,nv:8,brillo:1});for(let[S,R]of[["I",1],["D",-1]])op(t,"cinta"+S,a.cinta,R,.028,"#1ed68c","#0c7a4d");return t.elipsoide([0,1.8,-.198],[.03,.024,.018],{color:"#0c7a4d",hueso:T,nu:10,nv:8}),{g:t.geometria(),cara:{fn:np(g,m,1.012),lx:1.05,v0:.3,v1:.85}}}function op(a,t,e,i,n,s,r,o=!0){let c=e.L*4,l=bh(t,4,e.y,e.L);for(let u of[0,1])a.superficie((f,d,p)=>{let v=n*(.6+d*.7);p.set(i*e.x+f*v,e.y+.01-d*c-(o&&d>.96?-Ua(f)*.03:0),e.z-.006+u*.004)},{u0:-1,u1:1,nu:2,nv:18,color:u?r:s,ropa:0,pesos:l,voltea:!!u})}function cp(a){let t=new Na,e="#fff0cf",i="#12a8b8",n="#e8193c",s="#f0e8da",r="#c3b6b4",o="#ffcf2e",c="#ff9d1f",l="#fffaf0",u=_=>_.y>a.torso+.07?na(_.y,a.pecho+.08,a.pecho-.12,Tt.pecho,Tt.torso):na(_.y,a.torso+.07,a.torso-.13,Tt.torso,Tt.cadera),f=As([[1.735,.05,.05],[1.705,.11,.085],[1.66,.212,.118],[1.58,.236,.138],[1.47,.206,.14],[1.34,.162,.122],[1.22,.142,.112],[1.12,.166,.128],[1.02,.205,.15],[.955,.19,.138],[.92,.05,.04]]),d,p=new B;for(let _ of[0,1])t.tubo(f,{color:_?i:n,otro:e,raya:T=>T/tl*20+.25,pesos:u,ropa:1,nu:22,nv:40,u0:_?0:Xe,u1:_?Xe:tl,fn:T=>d=T});for(let _ of[0,Xe])t.superficie((T,M,w)=>{d(_+T*.035,.14+M*.74,w),w.x*=1.02,w.z*=1.03},{u0:-1,u1:1,nu:1,nv:30,color:o,pesos:u,voltea:!0});for(let[_,T,M]of[[.62,.3,o],[-.7,.62,i],[.75,.66,n]])t.superficie((w,S,R)=>{let y=S*2-1,A=(1-Ua(y))*w;d(_+A*.3,T+y*.085,R),R.multiplyScalar(1),R.x*=1.03,R.z*=1.04},{u0:-1,u1:1,nu:4,nv:8,color:M,pesos:u,ropa:1,voltea:!0});let v=(_,T,M,w,S=1)=>t.superficie((R,y,A)=>{let C=y*Xe,D=1+.17*qt(R*6+y*3)*qt(C*5);A.set(_.x+T*D*qt(C)*qt(R),_.y+T*D*ye(C),_.z+T*.88*D*qt(C)*ye(R))},{nu:24,nv:14,color:M,pesos:w,voltea:!0});for(let _ of[.25,.41,.57]){d(0,_,p);let T=p.clone();T.z+=.018,v(T,.044,o,()=>u(T))}t.tubo([{p:[0,1.17,0],rx:.14,rz:.11},{p:[0,1.165,0],rx:.162,rz:.13},{p:[0,1.125,0],rx:.176,rz:.138},{p:[0,1.12,0],rx:.15,rz:.12}],{color:"#3a1030",pesos:u,nu:28,nv:6,brillo:.6}),t.elipsoide([0,1.147,.138],[.042,.042,.016],{color:o,pesos:()=>u({y:1.147}),nu:16,nv:8,brillo:1}),t.elipsoide([0,1.147,.15],[.022,.022,.01],{color:n,pesos:()=>u({y:1.147}),nu:12,nv:8,brillo:1});for(let[_,T,M,w]of[[1.7,.3,.062,n],[1.73,.245,.05,i],[1.765,.18,.034,n]])for(let S of[0,1,2])t.superficie((R,y,A)=>{let C=.05+y*(T-.05),D=qt(R*12+M*90)*M*y*y;A.set(C*qt(R),_-y*y*.07+D-(S===1?.012:0)+(S===2?.002:0),C*.84*ye(R))},{nu:96,nv:S===2?1:4,v0:S===2?.9:0,color:S===1?"#c9b8c8":S===2?w:l,hueso:Tt.pecho,voltea:S!==1});t.tubo([{p:[0,1.9,0],rx:.05},{p:[0,1.87,0],rx:.03},{p:[0,1.8,0],rx:.034},{p:[0,1.72,0],rx:.06}],{color:"#3a3048",hueso:Tt.cuello,nv:10,nu:12});for(let _ of[-1,1])t.guia([0,.17,.34,.5,.66,.83,1].map(T=>{let M=T*tl;return{p:[_*(.052-ye(M)*.05),1.858+qt(M)*.034,.052],r:.0125}}),{nu:8,nv:26,color:n,hueso:Tt.cuello,voltea:_>0}),t.guia([{p:[_*.006,1.855,.05],r:.012},{p:[_*.034,1.79,.085],r:.012,a:.5},{p:[_*.055,1.72,.15],r:.014,a:.4},{p:[_*.065,1.69,.17],r:.002}],{color:n,hueso:Tt.cuello,nu:7,nv:12,voltea:_<0}),op(t,"cinta"+(_>0?"I":"D"),a.cinta,_,.026,"#ff2c4c","#a80c2c");t.elipsoide([0,1.857,.058],[.022,.022,.02],{color:"#b00d2c",hueso:Tt.cuello,nu:10,nv:8,brillo:1});for(let[_,T]of[["I",1],["D",-1]])for(let M of[0,1]){let w=a.cola.y,S=bh("cola"+_,3,w,a.cola.L),R=T>0?i:n;if(t.superficie((y,A,C)=>{let D=(y+1)/2,N=Xe-T*(.05+D*1.25),O=1-Ua(D*2-1),F=w+.05-A*(.2+O*.36),H=1+A*.3;C.set(.19*H*qt(N),F,.142*H*ye(N)-.01-A*.02+M*.006)},{u0:-1,u1:1,nu:12,nv:12,color:M?"#ffd23a":R,otro:M?"#ffd23a":e,raya:y=>y*1.5+.25,ropa:1,pesos:S,voltea:T>0==!!M}),M){let y=Xe-T*.675,A=[.19*1.3*qt(y),w+.05-.57,.142*1.3*ye(y)-.03];t.elipsoide(A,[.03,.03,.03],{color:o,hueso:Tt["cola"+_+2],nu:12,nv:10,brillo:1.4})}}for(let[_,T]of[["I",1],["D",-1]]){let M=T*a.mx,w=a.my-a.mu,S=w-a.ca,R=T>0?i:n,y=Tt["pie"+_];t.tubo(As([[a.my+.08,.03,.03,M],[a.my+.055,.095,.1,M],[a.my-.05,.12,.126,M],[a.my-.2,.116,.124,M],[a.my-.36,.09,.096,M],[w,.082,.09,M,.006],[w-.1,.092,.098,M],[w-.24,.108,.112,M],[S+.12,.13,.132,M],[S+.085,.125,.126,M],[S+.065,.07,.07,M]]),{color:R,otro:e,raya:A=>A/tl*12+.25,pesos:el(Tt["muslo"+_],Tt["canilla"+_],w,.085),ropa:1,nv:36,nu:30});for(let A of[0,1])t.superficie((C,D,N)=>{let O=.07+D*.09,F=qt(C*9)*.022*D;N.set(M+O*qt(C),S+.095-D*.045+F-A*.006,O*ye(C))},{nu:54,nv:3,color:A?"#c9b8c8":l,hueso:Tt["canilla"+_],voltea:!A});t.elipsoide([M,S+.03,-.01],[.056,.075,.066],{color:c,hueso:y,nu:14,nv:10}),t.superficie((A,C,D)=>{let N=C*Xe,O=ye(N),F=.07+.034*xn(0,O)+0*A;D.set(M+F*qt(N)*qt(A)*(1+.1*O),xn(S-.058,S-.01+(.062+.022*xn(0,O))*qt(N)*ye(A)),.11+.2*O)},{nu:24,nv:18,color:c,hueso:y,voltea:!1,brillo:1}),t.superficie((A,C,D)=>{let N=C*Xe*.42,O=ye(N),F=.07+.034*O;D.set(M+F*1.02*qt(N)*qt(A)*(1+.1*O),xn(S-.058,S-.01+(.062+.022*O)*1.03*qt(N)*ye(A)),.112+.203*O)},{nu:22,nv:8,color:n,hueso:y,voltea:!1,brillo:1.3}),t.superficie((A,C,D)=>{let N=C*Xe,O=ye(N),F=(.078+.036*xn(0,O))*qt(N);D.set(M+F*qt(A),S-.066+.012*ye(A),.11+.21*O)},{nu:18,nv:14,color:"#fff4dc",hueso:y,voltea:!1});for(let A of[.03,.07,.11])t.guia([-1,0,1].map(C=>({p:[M+C*.03,S+.062-A*.1-Ua(C)*.012,A+C*.01],r:.006})),{color:l,hueso:y,nu:6,nv:6});v(new B(M,S+.095,.235),.03,o,()=>[[y,1]])}for(let[_,T]of[["I",1],["D",-1]]){let M=T*a.hx,w=a.hy-a.bz,S=w-a.an,R=T>0?i:n,y=Tt["ante"+_],A=Tt["mano"+_],C=Tt["dedos"+_],D=Tt["punta"+_];t.tubo(As([[a.hy+.1,.01,.01,M],[a.hy+.085,.07,.07,M],[a.hy+.02,.11,.112,M],[a.hy-.08,.098,.1,M],[a.hy-.2,.072,.074,M],[w,.062,.066,M],[w-.12,.07,.072,M],[w-.25,.086,.088,M],[S+.08,.108,.11,M],[S+.05,.104,.106,M],[S+.035,.06,.06,M]]),{color:R,otro:e,raya:(O,F,H)=>(a.hy-H.y)*8.6+.6,pesos:el(Tt["brazo"+_],y,w,.075),ropa:1,nv:44,nu:20});for(let O of[0,1])t.superficie((F,H,Y)=>{let Z=.045+H*.085,ct=qt(F*8)*.02*H;Y.set(M+Z*qt(F),S+.05-H*.035+ct-O*.006,Z*ye(F))},{nu:48,nv:3,color:O?"#c9b8c8":l,hueso:y,voltea:!O});for(let O of[-.016,.018])t.guia([{p:[M,S+.05,O*1.3],r:.014},{p:[M,S+0,O],r:.0115},{p:[M,S-.04,O*1.1],r:.016}],{color:r,hueso:A,nu:8,nv:8,ref:[1,0,0]});t.elipsoide([M,S-.035,0],[.028,.022,.042],{color:s,hueso:A,nu:12,nv:8});let N=S-.1;for(let O=0;O<4;O++){let F=-.054+O*.036,H=(O-1.5)*.024,Y=[.9,1.06,1.1,.98][O];t.guia([{p:[M,S-.03,F*.4],r:.012},{p:[M,S-.065,F*.8],r:.0095},{p:[M,N,F],r:.0185}],{color:r,hueso:A,nu:8,nv:8,ref:[1,0,0]}),t.guia([{p:[M,N+.004,F],r:.0175},{p:[M+T*.006,N-.035*Y,F+H*.5],r:.0105},{p:[M+T*.008,N-.075*Y,F+H],r:.0165},{p:[M+T*.004,N-.11*Y,F+H*1.2],r:.0095},{p:[M,N-.14*Y,F+H*1.4],r:.0145},{p:[M-T*.012,N-.19*Y,F+H*1.5],r:.0085},{p:[M-T*.03,N-.235*Y,F+H*1.5],r:8e-4}],{color:s,pesos:Z=>na(Z.y,N-.066,N-.084,C,D),nu:9,nv:24,ref:[1,0,0]})}t.guia([{p:[M,S-.03,.03],r:.014},{p:[M-T*.006,S-.06,.066],r:.011},{p:[M-T*.012,S-.095,.09],r:.0155},{p:[M-T*.02,S-.14,.102],r:.009},{p:[M-T*.032,S-.185,.104],r:8e-4}],{color:r,hueso:A,nu:8,nv:16,ref:[1,0,0]})}let x=[0,2.1,.01],g=[.226,.262,.226],m=_=>(T,M,w)=>{let S=M*Xe,R=qt(S),y=(1-il(M,4)*.16)*_;w.set(x[0]+g[0]*y*R*qt(T),x[1]+g[1]*_*ye(S),x[2]+g[2]*y*R*ye(T))};t.superficie(m(1),{nu:44,nv:34,color:"#ffb52b",hueso:Tt.cabeza,voltea:!0,brillo:1.5}),t.superficie((_,T,M)=>{let w=.018+T*.03+.006*qt(_*7)*T;M.set(w*qt(_),1.848-T*.03,.01+w*ye(_))},{nu:28,nv:3,color:"#e88a10",hueso:Tt.cabeza,voltea:!0}),t.elipsoide([0,2.085,.252],[.046,.045,.042],{color:"#ff1e38",hueso:Tt.cabeza,nu:18,nv:14,brillo:1.5});for(let _ of[-1,1])[[.235,2.1,-.01,.062],[.27,2.16,-.045,.055],[.262,2.045,-.045,.056],[.31,2.1,-.07,.05],[.225,2.2,-.05,.046],[.222,2,-.03,.042],[.245,2.11,-.12,.058]].forEach(([T,M,w,S],R)=>t.superficie((y,A,C)=>{let D=A*Xe,N=1+.1*qt(y*5+R)*qt(D*4+R);C.set(_*T+S*N*qt(D)*qt(y),M+S*N*ye(D),w+S*N*qt(D)*ye(y))},{nu:18,nv:12,color:R%3?"#e0143a":"#ff2c50",hueso:Tt.cabeza,ropa:2,voltea:!0}));return{g:t.geometria(),cara:{fn:m(1.01),lx:1.14,v0:.24,v1:.87}}}var aa,Tt,tl,qt,ye,xn,Rr,il,Ua,Xe,ap,yh,el,bh,As,Cr=Qe(()=>{Ai();xh();aa=["cadera","torso","pecho","cuello","cabeza","brazoI","anteI","manoI","dedosI","brazoD","anteD","manoD","dedosD","musloI","canillaI","pieI","musloD","canillaD","pieD","puntaI","puntaD","pelo","colaI0","colaI1","colaI2","colaD0","colaD1","colaD2","cintaI0","cintaI1","cintaI2","cintaI3","cintaD0","cintaD1","cintaD2","cintaD3"],Tt=Object.fromEntries(aa.map((a,t)=>[a,t])),tl=Math.PI*2,{sin:qt,cos:ye,max:xn,min:Rr,pow:il,abs:Ua,PI:Xe}=Math,ap={crupier:{cadera:.92,torso:1.03,pecho:1.24,cuello:1.47,cabeza:1.55,hx:.262,hy:1.405,bz:.295,an:.275,mx:.104,my:.9,mu:.42,ca:.41,suela:.07,cola:{de:"cadera",x:.1,y:.84,z:-.165,L:.15},cinta:{de:"cabeza",x:.025,y:1.8,z:-.195,L:.15}},payaso:{cadera:1.08,torso:1.22,pecho:1.48,cuello:1.7,cabeza:1.84,hx:.225,hy:1.625,bz:.44,an:.42,mx:.105,my:1.06,mu:.5,ca:.48,suela:.08,cola:{de:"cadera",x:.12,y:1.02,z:-.13,L:.17},cinta:{de:"cuello",x:.03,y:1.85,z:-.06,L:.15}}},yh=a=>[["colaI",1,a.cola,3],["colaD",-1,a.cola,3],["cintaI",1,a.cinta,4],["cintaD",-1,a.cinta,4]].map(([t,e,i,n])=>({k:t,i0:Tt[t+0],n,L:i.L,de:Tt[i.de],x:e*i.x,y:i.y,z:i.z,s:e,cinta:t.startsWith("cinta")}));el=(a,t,e,i=.07)=>n=>na(n.y,e+i,e-i,a,t),bh=(a,t,e,i)=>n=>{let s=xn(0,Rr(t-.001,(e-n.y)/i)),r=Rr(t-1,Math.floor(s)),o=s-r,c=Tt[a+r],l=Tt[a+Rr(t-1,r+1)],u=o*o*(3-2*o);return[[c,1-u*.9],[l,u*.9]]},As=a=>a.map(t=>({p:[t[3]||0,t[0],t[4]||0],rx:t[1],rz:t[2]==null?t[1]:t[2]}))});function lp(a){let t=document.createElement("canvas");t.width=Pr*nl,t.height=Pr;let e=t.getContext("2d");e.lineCap=e.lineJoin="round";let i=(u,f,d)=>{e.strokeStyle=u,e.lineWidth=f,e.beginPath(),d(),e.stroke()},n=(u,f)=>{e.fillStyle=u,e.beginPath(),f(),e.fill()},s=(...u)=>()=>{e.moveTo(u[0],u[1]);for(let f=2;f<u.length;f+=2)e.lineTo(u[f],u[f+1]);e.closePath()},r=(u,f,d,p,v)=>i(p,v,()=>{for(let x=0;x<=60;x++){let g=x/60*ke*2.6,m=d*x/60;e.lineTo(u+Math.cos(g)*m,f+Math.sin(g)*m)}});for(let u=0;u<nl;u++)e.save(),e.translate(u*Pr,0),e.beginPath(),e.rect(3,0,Pr-6,Pr),e.clip(),e.scale(2,2),a==="crupier"?o(u):c(u),e.restore();function o(u){let f="#241426";for(let x of[-1,1]){if(e.save(),e.translate(128+x*47,84),e.scale(x,1),u===3)i(f,7,()=>{e.moveTo(-20,-11),e.lineTo(12,2),e.lineTo(-20,13)}),n(f,s(-28,-20,-24,-30,26,-16,28,-8));else if(u===5)n("#fff",()=>e.ellipse(0,0,23,20,0,0,ke)),i(f,4,()=>e.ellipse(0,0,23,20,0,0,ke)),r(0,0,17,"#7a3cff",4.5),n(f,s(-24,-26,-20,-34,26,-38,26,-30));else{let g=u===2,m=g?22:u===0?17:15,_=u===6;e.save(),e.beginPath(),u===0?e.ellipse(0,1,24,m,0,0,ke):(e.moveTo(-25,g?2:3),e.quadraticCurveTo(-4,g?-14:-5,27,g?-19:-13),e.quadraticCurveTo(31,4,20,m*.8),e.quadraticCurveTo(-4,m+5,-25,g?2:3)),e.fillStyle=_?"#fff6c0":"#fff",e.fill(),e.clip(),u!==0&&n("rgba(120,90,160,.35)",()=>e.rect(-30,-24,64,g?12:17));let T=-3,M=g?1:3,w=g?9.5:12.5;if(n(_?"#ffb800":"#0d7a4a",()=>e.ellipse(T,M,w,w*1.15,0,0,ke)),n(_?"#fff3a0":"#35d98e",()=>e.ellipse(T,M+w*.42,w*.72,w*.55,0,0,ke)),n(_?"#a84a00":f,()=>e.ellipse(T,M,w*.45,w*.6,0,0,ke)),i(f,2.5,()=>e.ellipse(T,M,w,w*1.15,0,0,ke)),n("#fff",()=>e.ellipse(T-4,M-5,3.6,4.4,0,0,ke)),n("#fff",()=>e.arc(T+4.5,M+5,1.8,0,ke)),e.restore(),u===0)i(f,6,()=>{e.moveTo(-25,1),e.quadraticCurveTo(0,-25,27,-4)}),i(f,2.5,()=>{e.moveTo(-14,17),e.quadraticCurveTo(2,21,16,15)}),i("#b0684a",2.5,()=>{e.moveTo(-18,-19),e.quadraticCurveTo(2,-29,22,-17)}),n(f,()=>{e.moveTo(-26,-29),e.quadraticCurveTo(0,-47,30,-31),e.quadraticCurveTo(2,-37,-26,-29)});else{n(f,()=>{e.moveTo(-29,5),e.quadraticCurveTo(-4,g?-17:-9,33,g?-25:-19),e.lineTo(30,g?-14:-8),e.quadraticCurveTo(-2,g?-8:1,-29,5)}),i(f,2.5,()=>{e.moveTo(-10,m+2),e.quadraticCurveTo(8,m+2,20,m*.7)});let S=u===4?-10:0;n(f,()=>{e.moveTo(-31,-4),e.quadraticCurveTo(-4,-22+S,35,-40+S),e.quadraticCurveTo(18,-23+S,-26,4),e.closePath()}),i("#c87850",2.5,()=>{e.moveTo(-30,8),e.lineTo(-37,17)})}}e.restore()}(u===2||u===6||u===1)&&i("#c87850",3,()=>{e.moveTo(122,62),e.lineTo(125,76),e.moveTo(134,62),e.lineTo(131,76)}),n("rgba(205,110,80,.35)",s(60,126,78,118,74,134)),n("rgba(205,110,80,.35)",s(196,126,178,118,182,134));let v=157;if(u===0&&i("#7a2a30",5,()=>{e.moveTo(96,v),e.quadraticCurveTo(128,v+22,160,v)}),(u===1||u===6)&&(i("#7a2a30",5,()=>{e.moveTo(103,v+11),e.quadraticCurveTo(128,v+3,153,v+11)}),i("#c87850",2.5,()=>{e.moveTo(116,v+22),e.lineTo(140,v+22)})),u===2){let x=()=>{e.moveTo(88,v-2),e.quadraticCurveTo(128,v-12,168,v-2),e.quadraticCurveTo(172,v+52,128,v+56),e.quadraticCurveTo(84,v+52,88,v-2)};n("#4c0a18",x),e.save(),e.beginPath(),x(),e.clip(),n("#e5525c",()=>e.ellipse(128,v+50,30,18,0,0,ke)),n("#fff",()=>{e.moveTo(84,v-12),e.lineTo(172,v-12),e.lineTo(166,v+9),e.quadraticCurveTo(128,v+3,90,v+9)}),n("#fff",s(96,v+60,104,v+46,152,v+46,160,v+60)),e.restore(),i(f,3.5,x)}if(u===3){let x=()=>e.ellipse(128,v+14,27,17,0,0,ke);n("#4c0a18",x),e.save(),e.beginPath(),x(),e.clip(),n("#fff",()=>{e.rect(96,v-6,64,14),e.rect(96,v+22,64,12)}),e.restore(),i(f,3.5,x)}if(u===4){let x=()=>{e.moveTo(94,v+6),e.quadraticCurveTo(136,v+14,170,v-8),e.quadraticCurveTo(160,v+24,126,v+24),e.quadraticCurveTo(104,v+22,94,v+6)};n("#fff",x),i("#c9b8c8",2,()=>{for(let g=0;g<6;g++)e.moveTo(106+g*11,v),e.lineTo(106+g*11,v+26)}),i(f,4,x)}u===5&&i("#7a2a30",5,()=>{e.moveTo(98,v+10);for(let x=1;x<7;x++)e.lineTo(98+x*10,v+10+(x%2?-7:7))})}function c(u){let f="#1a0d16",d="#e01030";if(u!==0)for(let p of[-1,1])n("rgba(190,70,0,.45)",()=>{e.moveTo(128+p*14,62),e.quadraticCurveTo(128+p*62,124,128+p*100,62),e.quadraticCurveTo(128+p*70,30,128+p*14,62)});for(let p of[-1,1]){if(e.save(),e.translate(128+p*47,80),e.scale(p,1),u===0)n(f,()=>e.ellipse(0,0,14.5,27,0,0,ke)),n("#fff",()=>e.ellipse(-4,-11,5.5,9,0,0,ke)),n("#fff",()=>e.arc(5,11,3,0,ke)),i(f,6,()=>{e.moveTo(-18,-40),e.quadraticCurveTo(0,-57,21,-42)}),n("rgba(255,60,60,.55)",()=>e.ellipse(33,46,18,13,0,0,ke)),n(d,s(-4,31,4,31,0,50)),n(d,s(-4,-31,4,-31,0,-44));else if(u===3)i(f,11,()=>{e.moveTo(-18,-18),e.lineTo(18,18),e.moveTo(18,-18),e.lineTo(-18,18)});else if(u===5)n("#fffbe8",()=>e.ellipse(0,0,28,30,0,0,ke)),i(f,5,()=>e.ellipse(0,0,28,30,0,0,ke)),r(0,0,23,"#7a3cff",6);else{let v=u===6||u===4,x=()=>{e.moveTo(-28,10),e.quadraticCurveTo(-6,34,32,10),e.quadraticCurveTo(40,-8,37,-30),e.lineTo(-28,-2),e.closePath()};n(u===6?"#2a0410":"#fffbe0",x),e.save(),e.beginPath(),x(),e.clip(),u!==6&&n("rgba(150,60,40,.35)",s(-30,-4,40,-34,40,-20,-30,8));let g=u===2?7:10.5;v&&n(u===6?"rgba(255,40,40,.55)":"rgba(255,40,40,.3)",()=>e.arc(3,5,g*1.9,0,ke)),n(v?"#ff1a30":"#c81838",()=>e.arc(3,5,g,0,ke)),n(u===6?"#ffe9a0":f,()=>e.ellipse(3,5,g*.32,g*.8,0,0,ke)),n("#fff",()=>e.arc(-1,1,2.4,0,ke)),e.restore(),n(f,()=>{e.moveTo(-34,3),e.quadraticCurveTo(8,-10,43,-32),e.lineTo(54,-56),e.quadraticCurveTo(14,-26,-34,-17),e.closePath()}),i(f,4,()=>{e.moveTo(-28,10),e.quadraticCurveTo(-6,34,32,10),e.quadraticCurveTo(40,-8,37,-30)}),n(d,()=>{e.moveTo(2,27),e.lineTo(13,25),e.quadraticCurveTo(10,46,15,62),e.quadraticCurveTo(2,44,2,27)})}e.restore()}if(u===0){i(d,11,()=>{e.moveTo(50,138),e.quadraticCurveTo(128,232,206,138)});for(let p of[50,206])n(d,()=>e.arc(p,136,11,0,ke));i(f,3,()=>{e.moveTo(58,142),e.quadraticCurveTo(128,226,198,142)})}else if(u===3||u===5)i(d,10,()=>{e.moveTo(66,190),e.lineTo(92,168),e.lineTo(118,192),e.lineTo(144,168),e.lineTo(170,192),e.lineTo(194,170)}),u===5&&(n("#ff6a8a",()=>{e.moveTo(118,186),e.quadraticCurveTo(122,226,140,222),e.quadraticCurveTo(156,216,146,180)}),i(f,3,()=>{e.moveTo(133,190),e.lineTo(137,210)}));else{let p=u===2?64:34,v=130,x=()=>{e.moveTo(34,v-10),e.quadraticCurveTo(128,v+34,222,v-10),e.quadraticCurveTo(212,v+34+p,128,v+42+p),e.quadraticCurveTo(44,v+34+p,34,v-10)};if(i(d,15,x),n(u===2||u===6?"#3c0414":"#fffbe8",x),e.save(),e.beginPath(),x(),e.clip(),u===2||u===6){u===2&&n("#d8304a",()=>e.ellipse(128,v+100,46,30,0,0,ke)),e.fillStyle="#fffbe8";for(let g=0;g<11;g++){let m=30+g*18,_=(m+9-128)/94,T=v+15-23*_*_,M=u===6?20:25;s(m-1,T-14,m+19,T-14,m+9,T+M)(),e.beginPath(),s(m-1,T-14,m+19,T-14,m+9,T+M)(),e.fill();let w=v+42+p-30*_*_;e.beginPath(),s(m-1,w+14,m+19,w+14,m+9,w-M)(),e.fill()}}else n("rgba(190,140,90,.35)",()=>{e.moveTo(30,v-14),e.quadraticCurveTo(128,v+34,226,v-14),e.lineTo(226,v+2),e.quadraticCurveTo(128,v+48,30,v+2)}),i(f,4,()=>{for(let g=0;g<10;g++){let m=48+g*18;e.moveTo(m,v-10),e.lineTo(m+(m-128)*-.07,v+92)}e.moveTo(34,v+8),e.quadraticCurveTo(128,v+58,222,v+8)});e.restore(),i(f,3.5,x)}}let l=new wi(t);return l.colorSpace=Be,l.anisotropy=4,l}function up(a){let t=new Na,e=22,i=new B;return t.superficie((n,s,r)=>{a.fn(n,a.v0+(a.v1-a.v0)*s,i),r.copy(i)},{u0:-a.lx,u1:a.lx,nu:e,nv:e,color:"#fff",hueso:Tt.cabeza,voltea:!0}),t.geometria()}var nl,Pr,ke,hp=Qe(()=>{Ai();xh();Cr();nl=7,Pr=512,ke=Math.PI*2});function by(a,t){let e=Object.assign({},Mh,{uForma:{value:0},uEner:{value:0},uDest:{value:0},uAura:{value:new xt("#ffd23a")},uAura2:{value:new xt("#0c9a55")},uFilo:{value:0},uCara:{value:1},uMapa:{value:t},uRuido:{value:tn()},uGrosor:{value:.0042},uAspecto:{value:1.6},uModo:{value:a==="payaso"?1:0},uVer:{value:1},uMasc:{value:new B(a==="crupier"?1:0,0,0)},uTinta:{value:new xt("#2a0a1e")},uGolpe:{value:0}}),i=`
    vec3 forma(vec3 c, float de){ if(de<.5) return c; float l=dot(c,vec3(.3,.6,.1));
      if(de>1.5) return uModo<.5 ? mix(c,vec3(1.,.72,.08),uForma) : mix(c,vec3(.1,.05,.14),uForma);
      if(uModo<.5) return mix(c, mix(vec3(.93,.84,.62),vec3(1.,.985,.9),smoothstep(.0,.12,l)), uForma);
      vec3 d = l>.55 ? vec3(.055,.03,.11) : c*1.15+vec3(.05,0.,.02); return mix(c,d,uForma); }`,n=new Zt({uniforms:e,transparent:!0,depthWrite:!0,vertexShader:`${Ir}
      attribute vec3 aA; attribute vec3 aB; attribute vec3 aR; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW; varying float vJ;
      void main(){ vA=aA; vB=aB; vR=aR; vP=position; vJ=4.*skinWeight.x*skinWeight.y; ${Lr}
        vec4 w=vec4(transformed,1.); vW=w.xyz; vN=objectNormal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:`uniform sampler2D uRuido; uniform vec3 uLuz,uSombra,uLuzC,uAura,uPuntoC; uniform vec4 uPunto; uniform float uForma,uEner,uDest,uModo,uVer,uFilo; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW; varying float vJ; ${i}
      void main(){ if(uVer<.5) discard; vec3 n=normalize(vN), v=normalize(vV); if(!gl_FrontFacing) n=-n; float de=vR.y, tela=step(.5,de)*step(de,1.5), pelo=step(1.5,de);
        float f=abs(fract(vR.x)-.5), w=fwidth(vR.x)*.75+1e-4; float s=smoothstep(.25-w,.25+w,f); vec3 b=mix(forma(vA,de),forma(vB,de),de>.5?s:0.);
        /* arrugas: el ruido corre la luz, as\xED la sombra cae en picos como en un dibujo; m\xE1s donde la tela se dobla */
        vec2 q=vec2(vP.x+vP.z*.8,vP.y*.55+vP.x*.35); float h=texture2D(uRuido,q*1.15).r-.5, h2=texture2D(uRuido,q*2.7+.3).r-.5, arr=(h*.95+h2*.45)*tela*(.45+1.1*vJ)+pelo*(texture2D(uRuido,vec2(vP.x*2.6+vP.z*.3,vP.y*.5)).r-.5)*.9;
        float l0=dot(n,uLuz), d=l0+arr, w2=fwidth(d)*.8+.006; float t=smoothstep(.1-w2,.1+w2,d), t0=smoothstep(-.42-w2,-.42+w2,d), t2=smoothstep(.66-w2,.66+w2,d);
        vec3 som=b*b*.55+b*uSombra*.95, osc=som*vec3(.62,.5,.72); vec3 c=mix(mix(osc,som,t0),b*uLuzC,t); c+=b*t2*.16;
        /* trazo de tinta en los pliegues */
        float tr=1.-smoothstep(.0,.03,abs(h+h2*.4-.17)); c=mix(c,som*.42,tr*tela*smoothstep(.25,.8,vJ)*.75);
        vec3 hv=normalize(uLuz+v); float e=pow(max(dot(n,hv),0.),48.); c+=vR.z*smoothstep(.42,.5,e)*vec3(.85); c+=pelo*smoothstep(.35,.42,pow(max(dot(n,hv),0.),9.)+arr*.5)*(b*.9+.12)*(1.-uForma*.75);
        float fr=1.-max(dot(n,v),0.), r=pow(fr,2.6); vec3 lado=vec3(.45,.2,.75)*smoothstep(.3,.42,r+arr*.12)*step(0.,-n.x*.4+n.y*.3+.35); c+=mix(lado*.75, uAura*smoothstep(.2,.34,r+arr*.1)*1.35, uFilo);
        /* el fogonazo cercano, en una banda plana */
        vec3 pd=uPunto.xyz-vW; float pl=length(pd), pk=smoothstep(.12,.2,dot(n,pd/max(pl,.01))+arr*.5)*uPunto.w/(1.+pl*pl*.16); c+=(b*.75+.12)*uPuntoC*pk;
        float l=dot(c,vec3(.33)); c=mix(c, uAura*.55+vec3(1.15,1.1,1.)*(.45+l*.9), uEner); c=mix(c,vec3(2.2),uDest);
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
 }`}),s=new Zt({uniforms:e,transparent:!0,depthWrite:!0,side:ei,vertexShader:`${Ir}
      uniform float uGrosor,uAspecto,uFilo; 
      void main(){ ${Lr} vec4 p=projectionMatrix*viewMatrix*vec4(transformed,1.); vec2 n=(projectionMatrix*viewMatrix*vec4(objectNormal,0.)).xy; n/=max(length(n),1e-4); float g=uGrosor*(.72+.62*fract(sin(dot(floor(position*9.),vec3(12.9,78.2,37.7)))*437.5)*.6+.2)*(1.+uFilo*.45)*clamp(p.w,.0,9.); g=max(g,.0016*p.w); p.xy+=n*vec2(g/uAspecto,g); gl_Position=p; }`,fragmentShader:`uniform vec3 uTinta,uAura; uniform float uFilo,uVer,uEner; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(mix(uTinta,uAura*1.7+.25,clamp(uFilo*.92+uEner,0.,1.)),1.);
#include <colorspace_fragment>
 }`}),r=new Zt({uniforms:e,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`${Ir}
      uniform float uCara; varying vec2 vU; varying vec3 vN; void main(){ vU=vec2((uv.x*.98+.01+uCara)/${nl}.,1.-uv.y); ${Lr} vN=objectNormal; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,fragmentShader:`uniform sampler2D uMapa; uniform vec3 uLuz,uSombra,uAura; uniform float uEner,uDest,uVer; varying vec2 vU; varying vec3 vN; void main(){ if(uVer<.5) discard; vec4 t=texture2D(uMapa,vU); if(t.a<.02) discard; t.rgb/=max(t.a,.01); float d=smoothstep(.02,.075,dot(normalize(vN),uLuz)); vec3 c=t.rgb*mix(uSombra*.9+.25,vec3(1.),d); c=mix(c,uAura*.4+c*.5,uEner*.6); c=mix(c,vec3(2.2),uDest); gl_FragColor=vec4(c,t.a*(1.-uDest));
#include <colorspace_fragment>
 }`}),o=new Zt({uniforms:e,side:Ee,blending:dn,depthTest:!1,depthWrite:!1,vertexShader:`${Ir}
      void main(){ ${Lr} gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,fragmentShader:"uniform vec3 uMasc; uniform float uVer; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(uMasc,1.); }"});return{u:e,cuerpo:n,tinta:s,cara:r,masc:o}}function Ba(a){return new Zt({transparent:!0,uniforms:{c:{value:new xt(a)},uLuz:Mh.uLuz,e:{value:0}},vertexShader:"varying vec3 n; varying vec3 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=mat3(modelMatrix)*normal; v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform vec3 c,uLuz; uniform float e; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float d=dot(N,uLuz), r=1.-max(dot(N,V),0.); vec3 k=c*mix(vec3(.5,.34,.72),vec3(1.1),smoothstep(0.,.06,d)); k=mix(k,c*.18,smoothstep(.72,.78,r)); k+=smoothstep(.86,.9,dot(reflect(-uLuz,N),V))*.95; gl_FragColor=vec4(k*(1.+e)+c*e,1.); }"})}var Fi,Mh,ui,Ir,Lr,_h,mp,Dr,sa,dp,al,Ge,Ui,_y,Fa,My,Sy,fp,pp,Ey,Ty,Oa,wy,Mi,Sh,Nr,Rs=Qe(()=>{Ai();ip();Da();Cr();hp();Fi=Math.PI/180,Mh={uLuz:{value:new B(-.35,.7,.62).normalize()},uSombra:{value:new xt("#6a3fa8")},uLuzC:{value:new xt("#fff3e0")},uPunto:{value:new pe(0,1,1,0)},uPuntoC:{value:new xt("#ffd23a")}},ui=Mh,Ir=`#include <common>
#include <skinning_pars_vertex>
`,Lr=`vec3 transformed=position; vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
`;_h=new B(1,0,0),mp=new B(0,1,0),Dr=new B(0,0,1),sa=new je,dp=new je,al=new je,Ge=new B,Ui=new B,_y=new B(1,1,1),Fa=new B,My=new B,Sy=new B,fp=new B,pp=new te,Ey=(a,t)=>a.rotH[t],Ty=a=>Math.min(.05,a||.016),Oa=(a,t,e,i)=>(a.setFromAxisAngle(_h,t*Fi),e&&a.multiply(dp.setFromAxisAngle(mp,e*Fi)),i&&a.multiply(dp.setFromAxisAngle(Dr,i*Fi)),a),wy=new Set(["rot","yaw","rol"].map(a=>oe[a])),Mi={crupier:[["#ffd21f","#0fa35a","#fff6b0"],["#ffe23a","#f08a12","#fffbd6"]],payaso:[["#5fe6ff","#1763e6","#e6fbff"],["#ff7a1c","#e0124e","#ffe9a8"]]},Sh=2,Nr=class{constructor(t,e,i={}){this.id=t,this.lado=e,this.m=ap[t],this.grupo=new We;let n=t==="payaso"?cp(this.m):rp(this.m),s=lp(t);this.mat=by(t,s),this.u=this.mat.u,this.u.uMasc.value.set(e?0:1,e?1:0,0);let r=sp(this.m);this.rep=aa.map(f=>new B(...r[f])),this.huesos=aa.map(()=>{let f=new ba;return f.matrixAutoUpdate=!1,f.matrixWorldAutoUpdate=!1,f});let o=this.rep.map(f=>new te().makeTranslation(-f.x,-f.y,-f.z));this.esq=new ds(this.huesos,o);let c=new te,l=(f,d,p,v)=>{let x=new hs(f,d);return x.bindMode="detached",x.bind(this.esq,c),x.frustumCulled=!1,x.renderOrder=p,v&&x.layers.set(v),this.grupo.add(x),x};this.cuerpo=l(n.g,this.mat.cuerpo,20),this.tinta=l(n.g,this.mat.tinta,20.5);let u=up(n.cara);this.cara=l(u,this.mat.cara,21),this.masc=l(n.g,this.mat.masc,1,Sh),this.pos=aa.map(()=>new B),this.rotH=aa.map(()=>new je),this.cad=yh(this.m).map(f=>Object.assign(f,{pt:null})),this.act=null,this.aire=0,this.viento=0,this.extra=t==="crupier"?this.abanico():this.ramo(),this.forma=0,this.ener=0,this.filo=0,this.dest=0,this.carta=null,this.fantasmas=[],this.sig=0,this.nF=i.fantasmas==null?4:i.fantasmas,this.creaFantasmas(n.g)}creaFantasmas(t){for(let e=0;e<this.nF;e++){let i=aa.map(()=>{let c=new ba;return c.matrixAutoUpdate=c.matrixWorldAutoUpdate=!1,c}),n=new ds(i,this.esq.boneInverses),s={uC:{value:new xt},uA:{value:0}},r=new Zt({uniforms:s,transparent:!0,depthWrite:!1,blending:dn,vertexShader:`${Ir}
        varying vec3 vN; varying vec3 vV; void main(){ ${Lr} vN=objectNormal; vV=cameraPosition-transformed; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,fragmentShader:"uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float r=1.-abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(uC*(.18+r*1.1)*uA,1.); }"}),o=new hs(t,r);o.bindMode="detached",o.bind(n,new te),o.frustumCulled=!1,o.visible=!1,o.renderOrder=12,this.grupo.add(o),this.fantasmas.push({s:o,hs:i,u:s,t:9})}}estela(t,e=1){if(!this.nF)return;let i=this.fantasmas[this.sig=(this.sig+1)%this.nF];i.hs.forEach((n,s)=>n.matrixWorld.copy(this.huesos[s].matrixWorld)),i.s.visible=!0,i.t=0,i.fza=e,i.u.uC.value.set(t||Mi[this.id][this.forma>.5?1:0][0])}abanico(){let t=new We,e=vn();this.alas=[];for(let i=0;i<14;i++){let n=ia(e,[1,2,0][i%3],.36,1.5);n.renderOrder=15+(i<7?i:13-i)*.1,t.add(n),this.alas.push(n)}return t.visible=!1,this.grupo.add(t),t}ramo(){let t=new We,e=new ti(.17,14,10),i=["#ff2a3c","#1a1530","#ffb01f","#14b8c8","#1a1530","#ff2a3c","#ffb01f","#1a1530","#ff5a1c","#14b8c8"];this.globos=[];for(let s=0;s<10;s++){let r=new Qt(e,Ba(i[s]));r.renderOrder=15+s*.1;let o=s*2.4,c=.28+s%4*.14;r.userData={o:new B(Math.cos(o)*c,.55+s%3*.24+Math.sin(o)*.2,-.25-s%2*.2),p:new B,v:new B},t.add(r),this.globos.push(r)}let n=new ge;return n.setAttribute("position",new Fe(new Float32Array(60),3)),this.hilos=new Ks(n,new fs({color:"#ffd9a0",transparent:!0,opacity:.7})),this.hilos.frustumCulled=!1,this.hilos.renderOrder=14.9,t.add(this.hilos),t.visible=!1,this.grupo.add(t),t}muestra(t){this.u.uVer.value=t?1:0,this.visto=t}pinta(t,e,i,n,s,r,o,c,l,u){let{p:f,v:d}=ep(t,e,i,n,s,r),p=t.mira,v=this.m,x=this.act;if(!x){x=this.act=new Float32Array(Ln);for(let T=0;T<Ln;T++)x[T]=f[T];this.mira=p}let g=u?0:1-Math.exp(-d*o);for(let T=0;T<Ln;T++){let M=f[T]-x[T];wy.has(T)&&(M=((M+180)%360+360)%360-180),x[T]+=M*g}this.aire+=((l>.05?1:0)-this.aire)*(1-Math.exp(-22*o)),this.u.uCara.value=t.e==="mareado"?5:t.vida<1?3:f.car===1&&t.desp?6:f.car,this.dt=o,this.arma(x,p,c,l),this.pose=f;for(let T of this.fantasmas)if(T.s.visible){T.t+=o;let M=1-T.t/.26;M<=0&&(T.s.visible=!1),T.u.uA.value=Math.max(0,M*M*.9*T.fza)}let m=t.desp?1:0;this.forma+=(m-this.forma)*(1-Math.exp(-7*o)),this.u.uForma.value=this.forma,this.dest*=Math.exp(-16*o),this.u.uDest.value=this.dest,this.u.uEner.value=this.ener,this.u.uFilo.value=this.filo;let _=Mi[this.id][m];this.u.uAura.value.set(_[2]),this.extra.visible=this.forma>.05&&this.visto!==!1,this.extra.visible&&this.adorna(r,o)}arma(t,e,i,n){let s=D=>t[oe[D]],r=this.m,o=this.pos,c=this.rotH,l=e,u=l>0?"I":"D",f=l>0?"D":"I",d=l>0?1:-1,p=this.raiz||(this.raiz=new je);p.setFromAxisAngle(mp,l*(90+s("yaw"))*Fi),p.multiply(al.setFromAxisAngle(_h,s("rot")*Fi)),s("rol")&&p.multiply(al.setFromAxisAngle(Dr,s("rol")*Fi));let v=s("pla")*(1-this.aire),x=(D,N,O,F)=>r.mu*Math.cos(N*Fi)*Math.cos(D*Fi)+r.ca*Math.cos(F*Fi)*Math.cos(O*Fi),m=(Math.max(x(s("pa0"),s("pa1"),s("pa2"),s("pa3")),x(s("pt0"),s("pt1"),s("pt2"),s("pt3")))+r.suela+r.cadera-r.my)*v+(s("hip")||.9)*r.cadera/.9*(1-v)+s("py");o[0].set(i+s("px")*l,n+m,0),c[0].copy(p).multiply(Oa(sa,s("inc")*.25,s("gir")*-l*-.25*1,0));let _=s("gir")*l,T=s("lad")*l,M=(D,N,O,F)=>c[D].copy(p).multiply(Oa(sa,N,O,F)),w=this.infla,S=(D,N,O)=>{if(Ge.copy(O),w&&w[N]){let F=w[N],H=1+(F-1)*.42;Ge.x*=F,Ge.y*=H,Ge.z*=F}Ge.applyQuaternion(c[N]),o[D].copy(o[N]).add(Ge)},R=(D,N)=>Ui.copy(this.rep[D]).sub(this.rep[N]);M(1,s("inc")*.55,_*.5,T*.5),S(1,0,R(1,0)),M(2,s("inc"),_,T),S(2,1,R(2,1)),M(3,s("inc")*.7+s("cab")*.4,_*.4,T*.5),S(3,2,R(3,2)),M(4,s("inc")*.4+s("cab"),_*.2+s("cay")*l,T*.3+(this.id==="payaso"?Math.sin(performance.now()*.003)*4:0)),S(4,3,R(4,3));let y=(D,N,O,F,H)=>{let Y=Tt["brazo"+D];S(Y,2,R(Y,2)),c[Y].copy(p).multiply(Oa(sa,-s(N+"0"),0,s(N+"1")*H)),A(Y+1,Y,r.bz*O),c[Y+1].copy(p).multiply(Oa(sa,-s(N+"2"),0,s(N+"3")*H)),A(Y+2,Y+1,r.an*O),c[Y+2].copy(c[Y+1]),S(Y+3,Y+2,R(Y+3,Y+2));let Z=(1-s(F))*(this.id==="payaso"?88:104);c[Y+3].copy(c[Y+2]).multiply(al.setFromAxisAngle(Dr,-Z*H*Fi)),this.est=this.est||{},this.est[Y]=this.est[Y+1]=O},A=(D,N,O)=>{Ge.set(0,-O,0).applyQuaternion(c[N]),o[D].copy(o[N]).add(Ge)};y(u,"ba",s("ea"),"da",d),y(f,"bt",s("et"),"dt",-d);let C=(D,N,O,F)=>{let H=Tt["muslo"+D];S(H,0,R(H,0)),c[H].copy(p).multiply(Oa(sa,-s(N+"0"),0,s(N+"1")*F)),A(H+1,H,r.mu),c[H+1].copy(p).multiply(Oa(sa,-s(N+"2"),0,s(N+"3")*F)),A(H+2,H+1,r.ca),c[H+2].copy(p).multiply(Oa(sa,-s(N+"2")*s(O)+(1-s(O))*Math.max(0,-s(N+"2")-30)*.9,F*14,0))};C(u,"pa","fa",d),C(f,"pt","ft",-d);for(let[D,N]of[[u,"da"],[f,"dt"]]){let O=Tt["punta"+D],F=Tt["dedos"+D];S(O,F,R(O,F)),c[O].copy(c[F]).multiply(al.setFromAxisAngle(Dr,-(1-s(N))*(this.id==="payaso"?70:92)*(D==="I"?1:-1)*Fi))}S(Tt.pelo,4,R(Tt.pelo,4)),c[Tt.pelo].copy(c[4]),this.cuelgan(Ty(this.dt));for(let D=0;D<aa.length;D++){let N=this.est[D];if(Fa.copy(_y),N&&N!==1&&Fa.set(1/Math.sqrt(N)*.5+.5,N,1/Math.sqrt(N)*.5+.5),D===Tt.pelo&&Fa.set(1+this.forma*.25,1+this.forma*(1.1+Math.sin(performance.now()*.02)*.06),1+this.forma*.1),w&&w[D]){let O=w[D];Fa.x*=O,Fa.z*=O,Fa.y*=1+(O-1)*(D<3?.42:1)}this.huesos[D].matrixWorld.compose(o[D],c[D],Fa)}}cuelgan(t){let e=performance.now()*.001;for(let i of this.cad){let n=Ey(this,i.de),s=My.set(i.x,i.y,i.z).sub(this.rep[i.de]).applyQuaternion(n).add(this.pos[i.de]),r=i.n;if(!i.pt||i.pt[0].distanceTo(s)>1.1){i.pt=[],i.ve=[];for(let u=0;u<=r;u++)i.pt.push(new B(s.x,s.y-u*i.L,s.z)),i.ve.push(new B)}let o=t>.024?2:1,c=t/o,l=Sy.set(0,0,-1).applyQuaternion(n);for(let u=0;u<o;u++){i.pt[0].copy(s);for(let f=1;f<=r;f++){let d=i.pt[f],p=i.ve[f],v=this.viento,x=Math.sin(e*(9+f)+f*1.7+i.s*1.3+this.lado*2);Ge.copy(d),p.multiplyScalar(Math.exp(-(i.cinta?2.6:4.2)*c)),p.y+=(-13+v*(i.cinta?23:17)*(1+x*.35))*c,p.addScaledVector(l,(i.cinta?7:4)*(1+v+x*.5)*c),p.x+=x*(1.2+v*7)*c*(i.cinta?1.4:.8),p.z+=Math.cos(e*7+f*2+i.s)*(1+v*4)*c,d.addScaledVector(p,c),Ui.copy(d).sub(i.pt[f-1]);let g=Ui.length()||1e-4;if(d.copy(i.pt[f-1]).addScaledVector(Ui,i.L/g),!i.cinta){Ui.copy(d).sub(s);let m=Ui.dot(l),_=.02+f*.012;m<_&&d.addScaledVector(l,_-m)}d.y<.03&&(d.y=.03),p.copy(d).sub(Ge).divideScalar(Math.max(c,.001)),p.lengthSq()>900&&p.setLength(30)}}for(let u=0;u<r;u++){let f=Tt[i.k+u];this.pos[f].copy(i.pt[u]),Ge.copy(i.pt[u]).sub(i.pt[u+1]).normalize(),Ui.copy(_h).applyQuaternion(n),Ui.addScaledVector(Ge,-Ui.dot(Ge)).normalize(),fp.crossVectors(Ui,Ge),pp.makeBasis(Ui,Ge,fp),this.rotH[f].setFromRotationMatrix(pp)}}}hueso(t){return this.pos[Tt[t]]}manos(t){let e=this.pos[Tt[t>0?"dedosI":"dedosD"]],i=this.pos[Tt[t>0?"dedosD":"dedosI"]];return{a:e,t:i}}adorna(t,e){let i=this.forma,n=this.pos[2],s=this.rotH[2];if(this.alas)this.alas.forEach((r,o)=>{let c=o<7?-1:1,l=o<7?6-o:o-7,u=(26+l*19+Math.sin(t*4+l*.5)*3)*i*Fi;Ge.set(c*(Math.sin(u)*.62+.1),Math.cos(u)*.5+.12,-.2-l*.012).applyQuaternion(s),r.position.copy(n).add(Ge),r.quaternion.copy(s).multiply(sa.setFromAxisAngle(Dr,-c*u)),r.scale.setScalar(Math.max(.01,i*(1+(3-Math.abs(l-3))*.05)))});else{let r=this.hilos.geometry.attributes.position;this.globos.forEach((o,c)=>{let l=o.userData;Ge.copy(l.o).applyQuaternion(s).add(n),Ge.y+=Math.sin(t*2+c)*.05,l.ya||(l.p.copy(Ge),l.ya=1),Ui.copy(Ge).sub(l.p).multiplyScalar(90),l.v.addScaledVector(Ui,e).multiplyScalar(Math.exp(-7*e)),l.p.addScaledVector(l.v,e),l.p.distanceTo(Ge)>2.5&&l.p.copy(Ge),o.position.copy(l.p),o.scale.setScalar(Math.max(.01,i)),r.setXYZ(c*2,l.p.x,l.p.y-.18,l.p.z),r.setXYZ(c*2+1,n.x,n.y,n.z-.1)}),r.needsUpdate=!0}}}});var Ye,Dn,Ur,Ay,ra,ce,sl,gp=Qe(()=>{Ai();Rs();Da();Ye=Math.PI*2,Dn=(a,t,e)=>new B(a,t,e),Ur=a=>()=>{a=a+1831565813|0;let t=Math.imul(a^a>>>15,1|a);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},Ay={feria:{arriba:"#150845",medio:"#3c1380",abajo:"#9c2490",nube:"#e84cb4",nube2:"#7a2498",luna:[.06,.27,-1],lunaR:.15,lunaC:"#fff2c9",niebla:"#6a2290",nd:[16,60],sombra:"#6a3fa8",cant:.52},islas:{arriba:"#3a1470",medio:"#a63c94",abajo:"#ffb27a",nube:"#ffb48c",nube2:"#c8569a",luna:[-.5,.42,-1],lunaR:.07,lunaC:"#fff6dc",niebla:"#d8688c",nd:[20,75],sombra:"#8a3f98",cant:.6},espacio:{arriba:"#0a0838",medio:"#2a1478",abajo:"#7a1fa8",nube:"#a82fd0",nube2:"#4a1a9c",luna:[.6,.6,-1],lunaR:.045,lunaC:"#d6f2ff",niebla:"#3a1a86",nd:[26,95],sombra:"#4a3ab8",cant:.5,estrellas:1}},ra=class{constructor(){this.p=[],this.n=[],this.c=[],this.e=[]}pon(t,e,i,n=0){let s=t.index?t.toNonIndexed():t,r=s.attributes.position,o=s.attributes.normal,c=new xt,l=Dn(),u=new ee;i&&u.getNormalMatrix(i);for(let f=0;f<r.count;f++)l.fromBufferAttribute(r,f),i&&l.applyMatrix4(i),this.p.push(l.x,l.y,l.z),l.fromBufferAttribute(o,f),i&&l.applyMatrix3(u).normalize(),this.n.push(l.x,l.y,l.z),c.set(typeof e=="function"?e(Math.floor(f/3),r,f):e),this.c.push(c.r,c.g,c.b),this.e.push(n);return this}malla(t){let e=new ge;return e.setAttribute("position",new Gt(this.p,3)),e.setAttribute("normal",new Gt(this.n,3)),e.setAttribute("color",new Gt(this.c,3)),e.setAttribute("brillo",new Gt(this.e,1)),new Qt(e,t)}},ce=(a,t,e,i=0,n=0,s=0,r=1,o,c)=>new te().compose(Dn(a,t,e),new je().setFromEuler(new Pi(i,n,s)),Dn(r,o??r,c??r)),sl=class{constructor(t,e){this.escena=t,this.cal=e,this.t=0,this.u={uRuido:{value:tn()},uT:{value:0},uNiebla:{value:new xt},uND:{value:new dt(20,60)},uLuz:ui.uLuz,uSombra:ui.uSombra},this.mat=new Zt({uniforms:this.u,side:Ee,vertexColors:!0,vertexShader:"attribute float brillo; varying vec3 c; varying vec3 n; varying float d; varying float b; void main(){ vec4 w=modelMatrix*vec4(position,1.); c=color; b=brillo; n=mat3(modelMatrix)*normal; vec4 v=viewMatrix*w; d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:"uniform vec3 uNiebla,uLuz,uSombra; uniform vec2 uND; varying vec3 c; varying vec3 n; varying float d; varying float b; void main(){ vec3 N=normalize(n); if(!gl_FrontFacing) N=-N; float l=smoothstep(.0,.04,dot(N,uLuz)); vec3 k=c*mix(uSombra*.5+.06,vec3(.8,.68,.84),l); k=mix(k,c*(.85+b*.8),step(.01,b)); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); k=mix(k,uNiebla,f*.72*(1.-.6*step(.01,b))); gl_FragColor=vec4(k,1.); }"}),this.grupos={},this.armaCielo(),this.armaPiso(),this.armaComun(),this.girones=[],this.pon("feria")}armaCielo(){let t=this.uc={uRuido:this.u.uRuido,uT:this.u.uT,a:{value:new xt},b:{value:new xt},c:{value:new xt},n1:{value:new xt},n2:{value:new xt},l:{value:Dn()},lr:{value:.15},lc:{value:new xt},cant:{value:.5},es:{value:0},inv:{value:new te},cam:{value:Dn()},uAg:{value:0}},e=new Zt({uniforms:t,depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,1.,1.); }",fragmentShader:`${en} uniform float uT,lr,cant,es,uAg; uniform vec3 a,b,c,n1,n2,l,lc,cam; uniform mat4 inv; varying vec2 p;
      void main(){ vec4 q=inv*vec4(p,1.,1.); vec3 d=normalize(q.xyz/q.w-cam); float h=d.y; vec3 k=mix(c,b,smoothstep(-.05,.13,h)); k=mix(k,a,smoothstep(.08,.4,h));
        if(es>.5){ vec2 s=vec2(atan(d.x,-d.z),h)*26.; vec2 i=floor(s), f=fract(s)-.5; float r=texture2D(uRuido,i*.013).a; float tw=.6+.4*sin(uT*3.+r*40.); k+=vec3(.9,.95,1.)*smoothstep(.12*r,.0,length(f+(r-.5)*.5))*step(.72,r)*tw*1.6; }
        vec3 L=normalize(l); float m=acos(clamp(dot(d,L),-1.,1.)); vec3 tx=normalize(cross(L,vec3(0.,1.,0.))); vec2 mu=vec2(dot(d,tx),d.y-L.y)/lr; float disco=smoothstep(lr+.002,lr-.002,m);
        k+=lc*.42*exp(-max(m-lr,0.)*9.); float cr=ruido(mu*.11+.3); vec3 luna=lc*mix(1.12,.84,smoothstep(.5,.53,cr)); luna=mix(luna,lc*vec3(.78,.66,.86),smoothstep(.35,.42,length(mu-vec2(-.35,.3))-.72)); k=mix(k,luna*.98,disco);
        float y=max(h+.12,.02); vec2 w=vec2(d.x/(y+.32)*.34+uT*.004,(h)*1.05); float v=ruido(w*.62)*.68+fino(w*.55+uT*.001)*.32; float e=smoothstep(.62,.0,h)*.1-smoothstep(.3,.7,h)*.06; float z=v+e+uAg;
        float n0=smoothstep(cant-.005,cant+.005,z), n3=smoothstep(cant+.085,cant+.09,z), n4=smoothstep(cant+.17,cant+.175,z);
        k=mix(k,mix(n2,a,.35),n0*.85); k=mix(k,n2,n3*.95); k=mix(k,n1,n4);
        gl_FragColor=vec4(k,1.); }`});this.cielo=new Qt(new $e(2,2),e),this.cielo.frustumCulled=!1,this.cielo.renderOrder=-10,this.escena.add(this.cielo)}armaPiso(){let t=this.up=Object.assign({},this.u,{uLugar:{value:0},uGrieta:{value:0},uSomb:{value:[Dn(),Dn()]},uCr:{value:Array.from({length:6},()=>new pe(0,0,0,9))},uCc:{value:Array.from({length:6},()=>new xt("#ffb04a"))},uLuzP:{value:[new pe,new pe]},uLuzC:{value:[new xt,new xt]},uAviso:{value:new pe}}),e=new Zt({uniforms:t,side:Ee,vertexShader:"varying vec3 w; varying float d; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 v=viewMatrix*q; d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:`${en} uniform float uT,uLugar,uGrieta; uniform vec3 uNiebla,uSombra; uniform vec2 uND; uniform vec3 uSomb[2]; uniform vec4 uCr[6]; uniform vec3 uCc[6]; uniform vec4 uLuzP[2]; uniform vec3 uLuzC[2]; uniform vec4 uAviso; varying vec3 w; varying float d;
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
        float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); k=mix(k,uNiebla,f*.85); gl_FragColor=vec4(k,1.); }`}),i=new $e(90,52,1,1);i.rotateX(-Math.PI/2),i.translate(0,0,-14),this.piso=new Qt(i,e),this.piso.renderOrder=-5,this.escena.add(this.piso),this.nCr=0}crater(t,e,i,n=0){let s=this.nCr=(this.nCr+1)%6;this.up.uCr.value[s].set(t,n,e,0),this.up.uCc.value[s].set(i)}armaComun(){let t=this.cal>1?170:this.cal?110:60,e=Ur(5),i=new Ta,n=new $e(.11,.07);i.index=n.index,i.setAttribute("position",n.attributes.position);let s=[],r=[],o=new xt,c=["#ff3b5c","#ffd23a","#3ae0ff","#6bff6b","#ff7af0","#fff"];for(let d=0;d<t;d++)s.push(e()*34-17,e()*14,e()*18-12,e()*6.28),o.set(c[d%6]),r.push(o.r,o.g,o.b);i.setAttribute("o",new Wn(new Float32Array(s),4)),i.setAttribute("c",new Wn(new Float32Array(r),3)),i.instanceCount=t;let l=new Zt({uniforms:{uT:this.u.uT,cx:this.ucx={value:0}},side:Ee,vertexShader:"attribute vec4 o; attribute vec3 c; uniform float uT,cx; varying vec3 k; void main(){ float t=uT*(.6+fract(o.w)*.5); vec3 p=position; float a=uT*3.+o.w*9., s=sin(a),q=cos(a); p.yz=mat2(q,-s,s,q)*p.yz; float b=uT*2.+o.w*5.; p.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xy; vec3 w=o.xyz; w.y=mod(w.y-t*.9,14.)-.2; w.x+=sin(uT*.8+o.w*3.)*.7; w.x=mod(w.x-cx+17.,34.)-17.+cx; k=c*(.75+.5*abs(q)); gl_Position=projectionMatrix*viewMatrix*vec4(w+p,1.); }",fragmentShader:"varying vec3 k; void main(){ gl_FragColor=vec4(k,1.); }"});this.papel=new Qt(i,l),this.papel.frustumCulled=!1,this.escena.add(this.papel);let u=new ti(.3,14,10);u.scale(1,1.18,1),this.globos=[];let f=["#ff2a3c","#18b8c8","#ffb01f","#3ddc4a","#8a3cff"];for(let d=0;d<14;d++){let p=new Qt(u,Ba(f[d%5]));p.userData={x:e()*26-13,y:e()*12,z:-2.5-e()*9,f:e()*9,v:.35+e()*.4,s:.8+e()*.9},p.scale.setScalar(p.userData.s),this.escena.add(p),this.globos.push(p)}}luces(t,e,i){let n=new ge,s=[],r=[],o=[],c=new xt;t.forEach(([f,d,p,v,x],g)=>{s.push(f,d,p),c.set(v),r.push(c.r,c.g,c.b),o.push(g*.7,x||1)}),n.setAttribute("position",new Gt(s,3)),n.setAttribute("color",new Gt(r,3)),n.setAttribute("f",new Gt(o,2));let l=new Zt({uniforms:{uT:this.u.uT,h:this.uh||(this.uh={value:900})},transparent:!0,depthWrite:!1,blending:dn,vertexColors:!0,vertexShader:`attribute vec2 f; uniform float uT,h; varying vec3 c; void main(){ float t=.62+.38*sin(uT*4.+f.x*2.1); c=color*t; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=max(2.,${e.toFixed(2)}*f.y*h/-v.z); }`,fragmentShader:"varying vec3 c; void main(){ float l=length(gl_PointCoord-.5); float a=smoothstep(.2,.14,l)*1.7+smoothstep(.5,.0,l)*.5; gl_FragColor=vec4(c*a*.8+smoothstep(.13,.05,l)*.35,a); }"}),u=new Qs(n,l);return u.renderOrder=2,i.add(u),u}carpa(t,e,i,n,s,r,o,c=0){let u=new yi(n*1.12,s*.62,24,1,!0),f=new qe(n,n*1.02,s*.42,24,1,!0);t.pon(f,d=>Math.floor(d/4)%2?r:o,ce(e,s*.21,i,0,c)),t.pon(u,(d,p)=>Math.floor(d/2)%2?r:o,ce(e,s*.42+s*.31,i,0,c)),t.pon(new qe(n*1.14,n*1.12,s*.05,24,1,!0),d=>Math.floor(d/2)%2?"#fff3d0":"#ffc93a",ce(e,s*.42,i,0,c)),t.pon(new $e(n*.7,s*.36),"#ffdf7a",ce(e+Math.sin(c)*n*1.03,s*.18,i+Math.cos(c)*n*1.03,0,c),.35),t.pon(new qe(.03,.03,s*.2,5),"#4a2050",ce(e,s*1.12,i)),t.pon(new yi(.12,.5,3),r,ce(e+.22,s*1.17,i,0,0,-Math.PI/2))}naipes(t,e,i=1){let n=[],s=[],r=[],o=Dn();t.forEach(([f,d],p)=>{for(let[x,g]of[[-.36,-.5],[.36,-.5],[.36,.5],[-.36,.5]])o.set(x,g,0).applyMatrix4(f),n.push(o.x,o.y,o.z),s.push((d+x/.72+.5)/4,g+.5);let v=p*4;r.push(v,v+1,v+2,v,v+2,v+3)});let c=new ge;c.setAttribute("position",new Gt(n,3)),c.setAttribute("uv",new Gt(s,2)),c.setIndex(r);let l=new Zt({uniforms:Object.assign({t:{value:vn()},k:{value:i}},this.u),side:Ee,vertexShader:"varying vec2 u; varying float d; void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:"uniform sampler2D t; uniform vec3 uNiebla; uniform vec2 uND; uniform float k; varying vec2 u; varying float d; void main(){ vec3 c=texture2D(t,u).rgb; c*=mix(vec3(.3,.2,.6),vec3(1.),k); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); gl_FragColor=vec4(mix(c,uNiebla,f*.75),1.); }"}),u=new Qt(c,l);return u.frustumCulled=!1,e.add(u),u}neon(t,e,i,n,s,r,o,c=1){let l=new Xn(t.map(d=>Dn(d[0],d[1],0)),!0,"catmullrom",.08),u=new Ea(l,t.length*8,i,5,!0),f=new Qt(u,new ki({color:new xt(e).multiplyScalar(1.35),fog:!1}));return f.userData.c=f.material.color.clone(),f.position.set(s,r,o),f.scale.setScalar(c),n.add(f),(this.neones||(this.neones=[])).push(f),f}rueda(t,e){let i=document.createElement("canvas");i.width=i.height=512;let n=i.getContext("2d"),s=24;n.translate(256,256);for(let c=0;c<s;c++)n.fillStyle=e[c%e.length],n.beginPath(),n.moveTo(0,0),n.arc(0,0,250,c/s*Ye,(c+1)/s*Ye),n.fill(),n.save(),n.rotate((c+.5)/s*Ye),n.translate(212,0),n.rotate(Math.PI/2),n.fillStyle="#ffe9b8",n.font="900 38px Georgia,serif",n.textAlign="center",n.textBaseline="middle",n.fillText(["7","6","12"][c%3],0,0),n.restore();n.lineWidth=12,n.strokeStyle="#ffbe3a";for(let c of[244,178,74])n.beginPath(),n.arc(0,0,c,0,Ye),n.stroke();n.fillStyle="#6a1030",n.beginPath(),n.arc(0,0,68,0,Ye),n.fill(),n.fillStyle="#ffbe3a";for(let c=0;c<4;c++)n.save(),n.rotate(c*Math.PI/2),n.beginPath(),n.ellipse(34,0,32,9,0,0,Ye),n.fill(),n.restore();let r=new wi(i);r.colorSpace=Be;let o=new Zt({uniforms:Object.assign({t:{value:r}},this.u),side:Ee,transparent:!0,vertexShader:"varying vec2 u; varying float d; void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:"uniform sampler2D t; uniform vec3 uNiebla; uniform vec2 uND; varying vec2 u; varying float d; void main(){ vec4 c=texture2D(t,u); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); gl_FragColor=vec4(mix(c.rgb*vec3(.82,.72,1.),uNiebla,f*.6),c.a); }"});return new Qt(new ps(t,48),o)}feria(){let t=new We,e=new ra,i=Ur(11),n=[],s=new We;s.position.set(-9.5,7.2,-21),s.add(this.rueda(6.6,["#b3123a","#3a1030","#8a0f3c","#54143c"]));let r=new ra;r.pon(new Ji(6.75,.26,8,48),"#7a1a4a"),r.pon(new Ji(6.95,.1,6,48),"#ffbe3a",null,.2);let o=r.malla(this.mat);s.add(o);let c=[];for(let y=0;y<40;y++)c.push([Math.cos(y/40*Ye)*6.85,Math.sin(y/40*Ye)*6.85,.3,y%2?"#ffe9a0":"#ff6ab0"]);this.luces(c,.5,s),t.add(s),this.ruleta=s,e.pon(new qe(.35,.6,7,6),"#4a1448",ce(-9.5,2,-21.8));let l=new We;l.position.set(10.5,8.2,-24);let u=new ra,f=7.2;for(let y of[0,.7]){u.pon(new Ji(f,.11,6,56),"#b43cae",ce(0,0,y)),u.pon(new Ji(f*.62,.07,5,40),"#8a2c94",ce(0,0,y));for(let A=0;A<16;A++)u.pon(new oi(.06,f,.06),"#7a2a8c",ce(Math.cos(A/16*Ye)*f/2,Math.sin(A/16*Ye)*f/2,y,0,0,A/16*Ye+Math.PI/2))}u.pon(new qe(.6,.6,1.3,12),"#ffbe3a",ce(0,0,.35,Math.PI/2)),l.add(u.malla(this.mat));let d=[];for(let y=0;y<56;y++)d.push([Math.cos(y/56*Ye)*f,Math.sin(y/56*Ye)*f,.9,["#fff0b0","#ff7ad0","#7ae8ff"][y%3]]);for(let y=0;y<48;y++){let A=(y%6+1)/7*f,C=Math.floor(y/6)/8*Ye;d.push([Math.cos(C)*A,Math.sin(C)*A,.9,"#ffb0e6",.7])}this.luces(d,.46,l),t.add(l),this.noria=l,this.cabinas=[];for(let y=0;y<8;y++){let A=new ra,C=["#ff3b5c","#ffb01f","#18b8c8","#8a3cff"][y%4];A.pon(new ti(.62,10,6,0,Ye,Math.PI/2,Math.PI/2),C),A.pon(new yi(.75,.45,10),"#fff0c8",ce(0,.7,0)),A.pon(new qe(.03,.03,.7,4),"#fff0c8",ce(.5,.3,0)),A.pon(new qe(.03,.03,.7,4),"#fff0c8",ce(-.5,.3,0));let D=A.malla(this.mat);t.add(D),this.cabinas.push(D)}for(let y of[-1,1])e.pon(new oi(.4,10,.4),"#5a1c70",ce(10.5+y*2.6,3.6,-24,0,0,y*.32));let p=[],v=(y,A,C,D,N)=>{let O=ce(y,0,A,0,N),F=D*.44;for(let H=0;H<C;H++){let Y=H*D*.93+D*.46;for(let Z=0;Z<C-H;Z++){let ct=(Z-(C-H-1)/2)*F*2.05;for(let tt of[-1,1])p.push([O.clone().multiply(ce(ct+tt*F*.5,Y,0,0,tt*.15,tt*.25,D)),[0,1,2,1,0,2][(Z*2+H+(tt>0?1:0))%6]])}}};v(-7.2,-11.5,5,1.1,.22),v(-12.8,-10,5,1.3,.5),v(-3.2,-15,4,1.1,.05),v(-17.5,-12,6,1.5,.6),p.push([ce(-10.4,2.5,-7.8,-.08,.34,-.05,5),1]),p.push([ce(-15,2.1,-6.5,-.06,.6,.08,4.2),2]),this.naipes(p,t,.22);let x="#e5193f",g="#fff0d2",m="#1c6fd0",_="#ffb52a";this.carpa(e,5.6,-11,2.1,5,x,g,-.25),this.carpa(e,10.4,-9,2.6,6,m,g,-.45),this.carpa(e,15,-12,2.8,6.6,x,_,-.5),this.carpa(e,2,-15,1.7,4,_,x,0),this.carpa(e,8,-16,2.2,5.4,"#7a2cd0",g,-.2),this.carpa(e,19,-8,2.4,5.6,m,_,-.7);for(let[y,A,C]of[[3.4,-8,x],[13,-6.6,_]])e.pon(new oi(2,1,1),"#4a1a50",ce(y,.5,A)),e.pon(new oi(1.9,.9,.1),"#ffdf7a",ce(y,1.45,A-.3),.3),e.pon(new oi(2.3,.12,1.4),D=>Math.floor(D)%2?C:g,ce(y,2.1,A+.1,.22));this.dado(e,-5,.55,-6,1.1,.5),this.dado(e,-7.2,.45,-5,.9,1.1),this.dado(e,-13,.8,-5.6,1.6,.3);for(let[y,A,C]of[[-3.6,-7,5],[-4.5,-7.6,8],[-9,-5.4,4],[-15.5,-4.6,7]])for(let D=0;D<C;D++)e.pon(new qe(.42,.42,.13,14),N=>N<28?Math.floor(N/4)%2?"#fff":["#d8142f","#1f66d6","#0f9a52"][D%3]:["#d8142f","#1f66d6","#0f9a52"][D%3],ce(y+Math.sin(D*9)*.05,.07+D*.14,A,0,D));for(let y=0;y<5;y++)e.pon(new ti(.5,12,8),["#ff2a3c","#18b8c8","#ffb01f"][y%3],ce(5+y*2.3,.5,-5.4-y%2*1.6));let T=[[-16,-7],[-8.5,-6],[-2.2,-9],[3.2,-6.5],[9,-6.5],[16,-6]];for(let[y,A]of T)e.pon(new qe(.06,.09,6.2,6),"#2c1038",ce(y,3.1,A)),n.push([y,6.35,A,"#fff6d8",3]);let M=["#ffe27a","#ff5a8c","#6affb0","#6ad8ff","#ff9a3a"];for(let y=0;y<T.length-1;y++)for(let A of[0,1]){let C=T[y],D=T[y+1];for(let N=0;N<=18;N++){let O=N/18,F=C[0]+(D[0]-C[0])*O,H=C[1]+(D[1]-C[1])*O;n.push([F,6.1-A*1.1-Math.sin(O*Math.PI)*(1.1+A*.25),H,M[(N+y+A*2)%5],.85])}}this.luces(n,.34,t);let w=[];for(let y=0;y<10;y++){let A=y/10*Ye+Math.PI/2,C=y%2?.42:1;w.push([Math.cos(A)*C,Math.sin(A)*C])}let S=[];for(let y=0;y<20;y++){let A=y/20*Ye;S.push([.062*16*Math.sin(A)**3,.062*(13*Math.cos(A)-5*Math.cos(2*A)-2*Math.cos(3*A)-Math.cos(4*A))])}let R=[[0,1.1],[.38,.55],[.75,0],[.38,-.55],[0,-1.1],[-.38,-.55],[-.75,0],[-.38,.55]];this.neon(w,"#ffd23a",.07,t,.5,7.2,-10,.85),this.neon(S,"#ff3b8c",.07,t,7.5,7.4,-9.5,.9),this.neon(R,"#ff4a4a",.07,t,-5.5,7,-9,.85),this.neon(w,"#5ae0ff",.07,t,13,7.6,-10,.8),this.neon(R,"#ff7ae0",.07,t,-13,7.4,-9,.9);for(let y=0;y<3;y++)this.neon([[-.5,.8],[.5,.8],[.1,-.8]].flatMap((A,C,D)=>C<2?[A,[(A[0]+D[C+1][0])/2,(A[1]+D[C+1][1])/2]]:[A]),"#ffb01f",.07,t,-11.3+y*1.2,5.3,-7.4,.6);return t.add(e.malla(this.mat)),t}dado(t,e,i,n,s,r,o=0,c=0){let l=ce(e,i,n,o,r,c);t.pon(new oi(s,s,s),"#fff6ea",l);let u=(f,d)=>{for(let[p,v]of d){let x=new ps(s*.095,10),g=f[0]==="z"?ce(p*s,v*s,s*.503):f[0]==="x"?ce(s*.503,v*s,p*s,0,Math.PI/2):ce(p*s,s*.503,v*s,-Math.PI/2);t.pon(x,"#2a1030",l.clone().multiply(g))}};u("z",[[-.25,.25],[.25,.25],[0,0],[-.25,-.25],[.25,-.25]]),u("x",[[-.22,.22],[.22,-.22],[0,0]]),u("y",[[-.22,-.25],[-.22,0],[-.22,.25],[.22,-.25],[.22,0],[.22,.25]])}isla(t,e,i,n,s,r){let o=Ur(Math.round(e*31+n*17)),c=new yi(s,s*1.9,9,3),l=c.attributes.position;for(let f=0;f<l.count;f++){let d=1+Math.sin(l.getX(f)*9.1+l.getZ(f)*7.3+l.getY(f)*4.1)*.11;l.setX(f,l.getX(f)*d),l.setZ(f,l.getZ(f)*d)}let u=c.toNonIndexed();if(u.computeVertexNormals(),t.pon(u,f=>["#9a4a7c","#8a3c74","#7a3070"][f%3],ce(e,i-s*.95,n,Math.PI)),t.pon(new qe(s*1.02,s*.96,.35,9),"#3fae8c",ce(e,i,n)),r){let f={pon:(d,p,v,x)=>t.pon(d,p,ce(e,i+.15,n).multiply(v),x)};this.carpa(f,0,0,s*.55,s*1.5,o()>.5?"#e5193f":"#1c6fd0",o()>.5?"#fff0d2":"#ffb52a",o()-.5)}}aerostato(t,e,i,n,s,r,o){let c=new ti(1,20,12),l=c.attributes.position;for(let u=0;u<l.count;u++)if(l.getY(u)<0){let f=1+l.getY(u)*.42;l.setX(u,l.getX(u)*f),l.setZ(u,l.getZ(u)*f),l.setY(u,l.getY(u)*1.25)}c.computeVertexNormals(),t.pon(c,(u,f,d)=>{let p=Math.atan2(f.getZ(Math.floor(d/3)*3%f.count),f.getX(Math.floor(d/3)*3%f.count));return Math.floor(u%40/4)%2?r:o},ce(e,i,n,0,0,0,s)),t.pon(new oi(.42,.36,.42),"#8a4a2c",ce(e,i-s*1.9,n,0,.4,0,s));for(let u of[-1,1])t.pon(new qe(.012,.012,.7,4),"#4a2050",ce(e+u*.2*s,i-s*1.5,n,0,0,u*-.1,s))}islas(){let t=new We,e=new ra,i=[];t.position.y=0;let n=new yi(15,13,14,3),s=n.attributes.position;for(let u=0;u<s.count;u++){let f=1+Math.sin(s.getX(u)*1.7+s.getY(u)*2.3+s.getZ(u))*.1;s.setX(u,s.getX(u)*f),s.setZ(u,s.getZ(u)*.5*f)}let r=n.toNonIndexed();r.computeVertexNormals(),e.pon(r,u=>["#8a3c74","#7a3070","#9a4a7c"][u%3],ce(0,-6.9,-2,Math.PI));for(let[u,f,d,p,v]of[[-10,3.5,-17,2.4,1],[9,5.5,-19,3,1],[3,1,-24,2.6,1],[-19,1,-13,2.6,1],[19,1.5,-14,3,1],[-4,8.5,-30,3.4,1],[15,10,-32,3.2,1],[-15,11,-34,3,0]])this.isla(e,u,f,d,p,v);for(let[u,f,d,p,v,x]of[[-6,8.8,-20,1.9,"#ff3b4c","#fff0d2"],[4.6,10,-24,2.1,"#e5193f","#ffb52a"],[12.5,8,-15,1.5,"#8a3cff","#ffd0e8"],[-14,7.4,-15,1.4,"#18a8c8","#fff0d2"],[0,13,-36,2.4,"#ff8a1f","#fff0d2"]])this.aerostato(e,u,f,d,p,v,x);let o=Ur(8);for(let u=0;u<26;u++)i.push([ce(o()*44-22,o()*14-1,-8-o()*18,o()*2,o()*6,o()*6,1+o()*1.1),u%3]);this.flotan=this.naipes(i,t,.75);for(let u=0;u<9;u++)this.dado(e,o()*40-20,o()*12+1,-9-o()*14,.7+o()*.8,o()*6,o()*6,o()*6);t.add(e.malla(this.mat));let c=new Zt({uniforms:this.u,transparent:!0,depthWrite:!1,vertexShader:"varying vec3 w; varying float d; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 v=viewMatrix*q; d=-v.z; gl_Position=projectionMatrix*v; }",fragmentShader:`${en} uniform float uT; uniform vec3 uNiebla; varying vec3 w; varying float d; void main(){ vec2 p=w.xz*.016; float v=ruido(p+vec2(uT*.004,0.))*.7+fino(p*.8-vec2(uT*.003,0.))*.3; vec3 k=mix(vec3(.86,.3,.42),vec3(1.,.52,.38),smoothstep(.44,.45,v)); k=mix(k,vec3(1.,.74,.5),smoothstep(.56,.57,v)); k=mix(k,vec3(1.,.9,.72),smoothstep(.67,.68,v)); k=mix(k,vec3(1.,.66,.46),clamp(d/90.,0.,1.)*.8); gl_FragColor=vec4(k,1.); }`}),l=new Qt(new $e(220,130),c);return l.rotation.x=-Math.PI/2,l.position.set(0,-9,-40),l.renderOrder=-6,t.add(l),t}espacio(){let t=new We,e=new ra,i=Ur(21),n=[],s=document.createElement("canvas");s.width=1024,s.height=512;let r=s.getContext("2d");r.fillStyle="#ff9d2a",r.fillRect(0,0,1024,512),r.fillStyle="#ffb648";for(let d=0;d<40;d++)r.beginPath(),r.ellipse(i()*1024,i()*512,20+i()*60,8+i()*18,0,0,Ye),r.fill();r.fillStyle="#4a1430";for(let d of[200,312])r.beginPath(),r.ellipse(d,205,17,34,0,0,Ye),r.fill();r.fillStyle="#e8193c",r.beginPath(),r.arc(256,248,20,0,Ye),r.fill(),r.strokeStyle="#c0122e",r.lineWidth=14,r.lineCap="round",r.beginPath(),r.moveTo(148,276),r.quadraticCurveTo(256,390,364,276),r.stroke();let o=new wi(s);o.colorSpace=Be;let c=new Zt({uniforms:{t:{value:o},uLuz:this.u.uLuz},vertexShader:"varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u=uv; n=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform sampler2D t; uniform vec3 uLuz; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n); float d=smoothstep(-.02,.03,dot(N,uLuz)); vec3 c=texture2D(t,u).rgb*mix(vec3(.34,.16,.5),vec3(1.05),d); float r=1.-max(dot(N,normalize(v)),0.); c+=vec3(1.,.5,.3)*smoothstep(.55,1.,r)*.9; gl_FragColor=vec4(c,1.); }"});this.planeta=new Qt(new ti(8.5,40,26),c),this.planeta.position.set(11,7.5,-36),this.planeta.rotation.y=Math.PI+.12+Math.PI/2*0,t.add(this.planeta);let l=new Qt(new ti(3.2,26,18),Ba("#e0305a"));l.position.set(-16,4,-34),t.add(l);let u=new Qt(new fr(4,5.6,48),new ki({color:"#ffb03a",side:Ee,transparent:!0,opacity:.85}));u.position.copy(l.position),u.rotation.set(1.25,.3,0),t.add(u);let f=new We;for(let d=0;d<44;d++){let p=d/44*Ye;n.push([ce(Math.cos(p)*14,Math.sin(p)*14,0,0,.1,p-Math.PI/2,1.7),d%3])}this.naipes(n,f,.8),f.position.set(0,4,-17),f.rotation.x=-.5,t.add(f),this.anillo=f;for(let d=0;d<16;d++)this.dado(e,i()*44-22,i()*16-3,-11-i()*18,.7+i()*1.3,i()*6,i()*6,i()*6);for(let d=0;d<16;d++){let p=["#d8142f","#1f66d6","#0f9a52"][d%3];e.pon(new qe(.8,.8,.2,16),v=>v<32&&Math.floor(v/4)%2?"#fff":p,ce(i()*44-22,i()*15-3,-10-i()*16,i()*6,i()*6,0))}return e.pon(new qe(15.3,13.6,.7,40,1,!0),"#3a2a9c",ce(0,-.38,0)),e.pon(new yi(13.6,7,12),d=>["#2a1a7c","#34208c","#22166a"][d%3],ce(0,-4.2,0,Math.PI)),t.add(e.malla(this.mat)),t}pon(t){this.grupos[t]||(this.grupos[t]=this[t](),this.escena.add(this.grupos[t]));for(let n in this.grupos)this.grupos[n].visible=n===t;this.lugar=t;let e=Ay[t],i=this.uc;i.a.value.set(e.arriba),i.b.value.set(e.medio),i.c.value.set(e.abajo),i.n1.value.set(e.nube),i.n2.value.set(e.nube2),i.l.value.set(...e.luna),i.lr.value=e.lunaR,i.lc.value.set(e.lunaC),i.cant.value=e.cant,i.es.value=e.estrellas||0,this.u.uNiebla.value.set(e.niebla),this.u.uND.value.set(...e.nd),ui.uSombra.value.set(e.sombra),this.up.uLugar.value=t==="feria"?0:t==="islas"?1:2;for(let n of this.up.uCr.value)n.w=9}prepara(){for(let t of["islas","espacio"])this.grupos[t]||(this.grupos[t]=this[t](),this.grupos[t].visible=!1,this.escena.add(this.grupos[t]))}anima(t,e,i,n){this.t+=t;let s=this.t;this.u.uT.value=s,this.uc.inv.value.copy(e.projectionMatrix).multiply(e.matrixWorldInverse).invert(),this.uc.cam.value.copy(e.position),this.ucx.value=e.position.x,this.up.uGrieta.value+=(n-this.up.uGrieta.value)*(1-Math.exp(-3*t));for(let r of this.up.uCr.value)r.w<1&&(r.w+=t/7);i.forEach((r,o)=>this.up.uSomb.value[o].set(r.x,0,Math.max(0,.9-r.y*.13)*(r.ver===!1?0:1))),this.ruleta&&(this.ruleta.rotation.z=-s*.12,this.noria.rotation.z=s*.09,this.cabinas.forEach((r,o)=>{let c=s*.09+o/8*Ye;r.position.set(10.5+Math.cos(c)*7.2,7.5+Math.sin(c)*7.2,-23.6),r.rotation.z=Math.sin(s*1.3+o)*.08})),this.flotan&&(this.flotan.position.y=Math.sin(s*.5)*.4),this.anillo&&(this.anillo.rotation.z=s*.1,this.planeta.rotation.z=Math.sin(s*.4)*.06),this.neones&&this.neones.forEach((r,o)=>{let c=(.75+.25*Math.sin(s*5+o*2))*(Math.sin(s*31+o*17)>-.97?1:.35);r.material.color.copy(r.userData.c).multiplyScalar(c)}),this.globos.forEach(r=>{let o=r.userData;o.y+=o.v*t,o.y>13&&(o.y=-1),r.position.set(o.x+Math.sin(s*.7+o.f)*.5,o.y,o.z),r.visible=this.lugar!=="espacio"})}}});var vp,rl,xp=Qe(()=>{Ai();Da();Rs();vp="varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",rl=class{constructor(t){this.r=t;let e={type:bi,format:_i,minFilter:Oe,magFilter:Oe,depthBuffer:!1};this.masc=new ze(4,4,e),this.a=new ze(4,4,e),this.b=new ze(4,4,e),this.u={uM:{value:null},uP:{value:null},uRuido:{value:tn()},uInv:{value:new te},uPrev:{value:new te},uCam:{value:new B},uDt:{value:.016},uT:{value:0},uMov:{value:[new dt,new dt]},uCen:{value:[new pe,new pe]},uF:{value:new dt},uSube:{value:new dt(3,3)},uVP:{value:new te}},this.paso=new Zt({uniforms:this.u,depthTest:!1,depthWrite:!1,vertexShader:vp,fragmentShader:`${en} uniform sampler2D uM,uP; uniform mat4 uInv,uPrev,uVP; uniform vec3 uCam; uniform float uDt,uT; uniform vec2 uF,uSube,uMov[2]; uniform vec4 uCen[2]; varying vec2 p;
      vec2 de(vec3 w,mat4 m){ vec4 q=m*vec4(w,1.); return q.xy/q.w*.5+.5; }
      /* uCen: x, y del medio del cuerpo, media altura, media anchura de la llama.
         Devuelve de d\xF3nde viene el calor de este punto y, en \xABcut\xBB, cu\xE1nto se enfr\xEDa.
         El ruido se mira desde el cuerpo: las lenguas lo acompa\xF1an. */
      vec2 llama(int i,vec3 w,float sube,out float cut){ vec2 o=w.xy-uCen[i].xy; float al=uCen[i].z, an=uCen[i].w, k=float(i);
        float n=fino(vec2(o.x*.17+k*.37,o.y*.06-uT*.42)), n2=ruido(vec2(o.x*.21+uT*.05,o.y*.11-uT*.36)+k*.3);
        float lejos=smoothstep(an*.7,an*1.5,abs(o.x))+smoothstep(al*1.3,al*2.6,o.y)+smoothstep(al*.95,al*1.3,-o.y);
        cut=(.5+5.2*pow(n,2.1)+1.2*n2*n2+lejos*7.)*uDt; float junta=clamp(-o.x*(.7+1.2*smoothstep(0.,al*1.4,o.y)),-1.8,1.8);
        return vec2((n-.5)*3.2+junta,sube*(.55+n2*1.1))*uDt+uMov[i]; }
      void main(){ vec4 q=uInv*vec4(p*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uCam); float s=-uCam.z/min(d.z,-.02); vec3 w=uCam+d*s;
        float c0,c1; vec2 a=de(w-vec3(llama(0,w,uSube.x,c0),0.),uPrev), b=de(w-vec3(llama(1,w,uSube.y,c1),0.),uPrev); float h0=texture2D(uP,a).r, h1=texture2D(uP,b).g;
        if(a.x<0.||a.x>1.||a.y>1.||a.y<0.) h0=0.; if(b.x<0.||b.x>1.||b.y>1.||b.y<0.) h1=0.;
        h0=max(0.,h0-c0); h1=max(0.,h1-c1);
        vec2 m=texture2D(uM,p).rg; vec2 g=m; float az=fino(w.xy*.3-vec2(0.,uT*.5)); for(int i=0;i<10;i++){ float k=float(i)*.62832; vec2 o=vec2(cos(k),sin(k)); g=max(g,texture2D(uM,de(w+vec3(o*.07,0.),uVP)).rg); g=max(g,texture2D(uM,de(w+vec3(o*(.1+az*.1),0.),uVP)).rg*.78); }
        g=min(g,1.); gl_FragColor=vec4(max(h0,g.x*uF.x*(.9+.1*az)),max(h1,g.y*uF.y*(.9+.1*az)),m.r,m.g); }`}),this.ud={uH:{value:null},uRuido:this.u.uRuido,c1:{value:[new xt,new xt]},c2:{value:[new xt,new xt]},c3:{value:[new xt,new xt]},uF:this.u.uF,uPx:{value:new dt},uTx:{value:new dt},uT:this.u.uT,uInv:this.u.uInv,uCam:this.u.uCam,uCen:this.u.uCen};let i=new Zt({uniforms:this.ud,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:vp,fragmentShader:`uniform sampler2D uH; uniform vec3 c1[2],c2[2],c3[2]; uniform vec2 uF,uPx,uTx; varying vec2 p;
      /* Bandas planas: afuera el color oscuro, luego el vivo, y junto al cuerpo casi blanco. \xABf\xBB chica = llama baja, no transparente. */
      vec4 capa(float h,float borde,vec3 a,vec3 b,vec3 c,float f){ float w=max(fwidth(h)*.8,.01); float fu=smoothstep(.12-w,.12+w,h), de=smoothstep(.34-w,.34+w,h), cl=smoothstep(.6-w,.6+w,h), nu=smoothstep(.84-w,.84+w,h); vec3 k=mix(b,a,de); k=mix(k,mix(a,c,.38),cl); k=mix(k,mix(a,c,.8)*1.05,nu*.75); float e=borde*min(1.,f*1.3); k=mix(k,c*1.25,e); return vec4(k,max(fu*.94,e)); }
      uniform sampler2D uRuido; uniform float uT;
      float lee(vec2 q,int i){ vec4 t=texture2D(uH,q); return i==0?t.r:t.g; }
      float suave(vec2 q,int i){ vec2 o=uTx*.75; return (lee(q,i)*2.+lee(q+vec2(o.x,0.),i)+lee(q-vec2(o.x,0.),i)+lee(q+vec2(0.,o.y),i)+lee(q-vec2(0.,o.y),i))/6.; }
      uniform mat4 uInv; uniform vec3 uCam; uniform vec4 uCen[2];
      vec3 uCamW(vec2 q){ vec4 z=uInv*vec4(q*2.-1.,1.,1.); vec3 d=normalize(z.xyz/z.w-uCam); return uCam+d*(-uCam.z/min(d.z,-.02)); }
      float muerde(vec2 o,float h){ float n=texture2D(uRuido,vec2(o.x*.34,o.y*.1-uT*.62)).g, m=texture2D(uRuido,vec2(o.x*.8+.3,o.y*.2-uT*.95)).g; return (smoothstep(.35,.95,n)*.3+smoothstep(.4,1.,m)*.16)*(1.-smoothstep(.55,.95,h)); }
      void main(){ vec4 h=texture2D(uH,p); vec2 bo=vec2(0.); for(int i=0;i<8;i++){ float k=float(i)*.7854; bo+=texture2D(uH,p+vec2(cos(k),sin(k))*uPx).ba; } bo=smoothstep(.02,.3,bo/8.);
        /* muerde el borde con vetas que suben: lenguas filudas en vez de una nube */
        vec3 w=uCamW(p); float h0=suave(p,0), h1=suave(p,1); h0-=muerde(w.xy-uCen[0].xy,h0); h1-=muerde(w.xy-uCen[1].xy,h1);
        vec4 a=capa(h0,bo.x,c1[0],c2[0],c3[0],uF.x), b=capa(h1,bo.y,c1[1],c2[1],c3[1],uF.y); vec4 z=h0>h1?a:b, y=h0>h1?b:a; vec3 k=mix(y.rgb,z.rgb,z.a); float al=max(z.a,y.a); if(al<.01) discard; gl_FragColor=vec4(k,al); }`});this.quad=new Qt(new $e(2,2),i),this.quad.frustumCulled=!1,this.quad.renderOrder=8,this.esc=new ln,this.fs=new Qt(new $e(2,2),this.paso),this.fs.frustumCulled=!1,this.esc.add(this.fs),this.co=new Pn(-1,1,1,-1,0,1),this.prev=new te,this.negro=new xt(0),this.t=0}tam(t,e){for(let i of[this.masc,this.a,this.b])i.setSize(Math.max(8,t|0),Math.max(8,e|0));this.alto=e}colores(t,e,i=1){let n=this.tmp||(this.tmp=new xt);this.ud.c1.value[t].lerp(n.set(e[0]),i),this.ud.c2.value[t].lerp(n.set(e[1]),i),this.ud.c3.value[t].lerp(n.set(e[2]),i)}calcula(t,e,i,n,s,r,o,c){c.forEach((g,m)=>{let _=this.u.uCen.value[m],T=this.u.uMov.value[m];this.ya?T.set((g[0]-_.x)*g[4],(g[1]-_.y)*g[4]):T.set(0,0),_.set(g[0],g[1],g[2],g[3])}),this.ya=!0;let l=this.r,u=this.u;this.t+=i;let f=e.layers.mask,d=t.background;e.layers.set(Sh),l.setRenderTarget(this.masc),l.setClearColor(this.negro,0),l.clear(),l.render(t,e),e.layers.mask=f;let p=new te().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);u.uInv.value.copy(p).invert(),u.uVP.value.copy(p),u.uPrev.value.copy(this.prev),u.uCam.value.copy(e.position),u.uDt.value=Math.min(.05,i),u.uT.value=this.t,u.uF.value.set(n,s),u.uSube.value.set(r,o),u.uM.value=this.masc.texture,u.uP.value=this.a.texture,l.setRenderTarget(this.b),l.render(this.esc,this.co),l.setRenderTarget(null),this.prev.copy(p);let v=this.a;this.a=this.b,this.b=v,this.ud.uH.value=this.a.texture;let x=this.alto/(2*Math.tan(e.fov*Math.PI/360)*e.position.z);this.ud.uTx.value.set(1/this.a.width,1/this.a.height),this.ud.uPx.value.set(.028*x/this.a.width,.028*x/this.a.height)}limpia(){let t=this.r;for(let e of[this.a,this.b])t.setRenderTarget(e),t.setClearColor(this.negro,0),t.clear();t.setRenderTarget(null)}}});var Ry,ol,yp=Qe(()=>{Ai();Da();Ry="varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }",ol=class{constructor(t,e){this.r=t;let i={type:bi,minFilter:Oe,magFilter:Oe,depthBuffer:!1};this.rt=new ze(4,4,{...i,depthBuffer:!0,samples:e>0?4:0}),this.n=e>1?5:4,this.baj=[],this.sub=[];for(let r=0;r<this.n;r++)this.baj.push(new ze(4,4,i)),this.sub.push(new ze(4,4,i));let n=(r,o)=>new Zt({uniforms:r,depthTest:!1,depthWrite:!1,vertexShader:Ry,fragmentShader:o});this.mB=n({t:{value:null},px:{value:new dt},u:{value:0}},"uniform sampler2D t; uniform vec2 px; uniform float u; varying vec2 p; vec3 g(vec2 o){ vec3 c=min(texture2D(t,p+o*px).rgb,vec3(6.)); if(u>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.12,2.1,l)*.8; } return c; } void main(){ gl_FragColor=vec4((g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.)))*.25,1.); }"),this.mS=n({t:{value:null},b:{value:null},px:{value:new dt}},"uniform sampler2D t,b; uniform vec2 px; varying vec2 p; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ float w=(i==0?2.:1.)*(j==0?2.:1.)/16.; c+=texture2D(t,p+vec2(float(i),float(j))*px).rgb*w; } gl_FragColor=vec4(texture2D(b,p).rgb*.8+c*.72,1.); }");let s=()=>({value:new xt});this.u={t:{value:null},b:{value:null},h:{value:null},uRuido:{value:tn()},asp:{value:1.6},uT:{value:0},cen:{value:new dt(.5,.5)},radial:{value:0},tinte:s(),tinteK:{value:0},flash:{value:0},flashC:s(),lin:{value:0},linC:s(),imp:{value:0},impA:s(),impB:s(),impS:{value:0},vin:{value:.34},abe:{value:0},osc:{value:0},bl:{value:.5}},this.mF=n(this.u,`${en} uniform sampler2D t,b,h; uniform float asp,uT,radial,tinteK,flash,lin,imp,impS,vin,abe,osc,bl; uniform vec2 cen; uniform vec3 tinte,flashC,linC,impA,impB; varying vec2 p;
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
        gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }`),this.esc=new ln,this.q=new Qt(new $e(2,2),this.mB),this.q.frustumCulled=!1,this.esc.add(this.q),this.co=new Pn(-1,1,1,-1,0,1),this.impT=0,this.cola=[]}tam(t,e){this.rt.setSize(t,e);let i=t,n=e;for(let s=0;s<this.n;s++)i=Math.max(2,i>>1),n=Math.max(2,n>>1),this.baj[s].setSize(i,n),this.sub[s].setSize(i,n);this.u.asp.value=t/e}pasa(t,e){this.q.material=t,this.r.setRenderTarget(e),this.r.render(this.esc,this.co)}impacto(t,e){if(this.suave){this.destello(.35,t[0][1]);return}this.cola=t.map(i=>i.slice()),e&&this.u.cen.value.copy(e),this.u.impS.value=Math.floor(this.u.impS.value+2)%90+1}destello(t,e){let i=this.u;i.flash.value=Math.max(i.flash.value,this.suave?t*.3:t),e&&i.flashC.value.set(e)}tinte(t,e,i){let n=this.u;e>=n.tinteK.value*.8&&(n.tinte.value.set(t),n.tinteK.value=Math.max(n.tinteK.value,this.suave?e*.6:e),this.baja=i||3.2)}anima(t){let e=this.u;if(e.uT.value=(e.uT.value+t)%600,e.flash.value*=Math.exp(-9*t),e.flash.value<.004&&(e.flash.value=0),e.tinteK.value*=Math.exp(-(this.baja||3.2)*t),e.tinteK.value<.004&&(e.tinteK.value=0),e.radial.value*=Math.exp(-6.5*t),e.abe.value*=Math.exp(-7*t),this.cola.length){let i=this.cola[0];e.imp.value=1,e.impA.value.set(i[1]),e.impB.value.set(i[2]),i[3]!==this.ult&&(e.impS.value+=1,this.ult=i[3]),i[0]-=t,i[0]<=0&&this.cola.shift()}else e.imp.value=0,this.ult=null}saca(t){let e=this.baj,i=this.sub,n=(o,c)=>o.uniforms.px.value.set(1/c.width,1/c.height),s=this.rt;for(let o=0;o<this.n;o++)this.mB.uniforms.t.value=s.texture,this.mB.uniforms.u.value=o?0:1,n(this.mB,s),this.pasa(this.mB,e[o]),s=e[o];let r=e[this.n-1];for(let o=this.n-2;o>=0;o--)this.mS.uniforms.t.value=r.texture,this.mS.uniforms.b.value=e[o].texture,n(this.mS,r),this.pasa(this.mS,i[o]),r=i[o];this.u.t.value=this.rt.texture,this.u.b.value=r.texture,this.u.h.value=t,this.pasa(this.mF,null)}}});var oa,It,Fr,za,bp,yn,cl,_p=Qe(()=>{Ai();Rs();Da();oa=Math.PI*2,It=(a=1,t)=>t==null?Math.random()*a:a+Math.random()*(t-a),Fr=`attribute vec4 iP; attribute vec4 iV; attribute vec4 iC; attribute vec4 iD; uniform float uT; 
  /* iP: lugar, hora \xB7 iV: velocidad, vida \xB7 iC: color, tama\xF1o \xB7 iD: roce, gravedad, azar, tipo */
  float edad(){ return uT-iP.w; } vec3 lugar(float t){ float k=max(iD.x,.01); vec3 p=iP.xyz+iV.xyz*(1.-exp(-k*t))/k; p.y-=.5*iD.y*t*t; return p; } vec3 veloc(float t){ vec3 v=iV.xyz*exp(-iD.x*t); v.y-=iD.y*t; return v; }`,za=class{constructor(t,e,i,n,s){this.n=e,this.i=0;let r=this.g=new Ta;r.index=i.index;for(let o in i.attributes)r.setAttribute(o,i.attributes[o]);r.instanceCount=e;for(let o of["iP","iV","iC","iD"]){let c=new Wn(new Float32Array(e*4),4);c.setUsage(ea),r.setAttribute(o,c),this[o]=c}for(let o=0;o<e;o++)this.iP.array[o*4+3]=-99;this.m=new Qt(r,n),this.m.frustumCulled=!1,this.m.renderOrder=s,t.add(this.m)}echa(t,e,i,n,s,r,o,c,l,u,f,d,p=0){let v=this.i=(this.i+1)%this.n,x=v*4;this.iP.array.set([e,i,n,t],x),this.iV.array.set([s,r,o,c],x),this.iC.array.set([l.r,l.g,l.b,u],x),this.iD.array.set([f,d,Math.random(),p],x),this.sucio=1}sube(){this.sucio&&(this.iP.needsUpdate=this.iV.needsUpdate=this.iC.needsUpdate=this.iD.needsUpdate=!0,this.sucio=0)}},bp={},yn=a=>bp[a]||(bp[a]=new xt(a)),cl=class{constructor(t,e){this.esc=t,this.cal=e,this.t=0,this.uT={value:0};let i=e>1?1:e?.65:.4;this.q=i;let n={value:tn()},s=new $e(1,1),r=c=>Object.assign({transparent:!0,depthWrite:!1},c);this.chispas=new za(t,Math.round(700*i),s,new Zt(r({uniforms:{uT:this.uT},blending:dn,side:Ee,vertexShader:`${Fr} varying vec2 u; varying vec4 c; void main(){ float t=edad(), k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t), v=veloc(t); vec4 a=viewMatrix*vec4(w,1.); vec3 d=mat3(viewMatrix)*v; float s=length(d.xy); vec2 e=s>.01?d.xy/s:vec2(0.,1.); float l=iC.w*(1.+s*.28*iD.w), g=iC.w*(1.-k*k)*.55; a.xy+=e*position.y*l+vec2(-e.y,e.x)*position.x*g; u=uv-.5; c=vec4(iC.rgb,1.-k*k); gl_Position=projectionMatrix*a; }`,fragmentShader:"varying vec2 u; varying vec4 c; void main(){ float l=1.-smoothstep(.0,.5,length(u*vec2(1.,1.))); float n=smoothstep(.28,.0,length(u)); gl_FragColor=vec4((c.rgb*l*1.2+n*.8)*c.a,1.); }"})),30);let o=new Sa(.5,0);this.rocas=new za(t,Math.round(150*i),o,new Zt({uniforms:{uT:this.uT,uLuz:ui.uLuz,uSombra:ui.uSombra},transparent:!0,vertexShader:`${Fr} varying vec3 n; varying vec3 c; mat3 gira(vec3 a,float t){ float s=sin(t),q=cos(t); vec3 k=a*(1.-q); return mat3(k.x*a.x+q,k.x*a.y+s*a.z,k.x*a.z-s*a.y,k.y*a.x-s*a.z,k.y*a.y+q,k.y*a.z+s*a.x,k.z*a.x+s*a.y,k.z*a.y-s*a.x,k.z*a.z+q); } void main(){ float t=edad(), k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t); w.y=max(w.y,iC.w*.3*step(0.,iP.y+.3)+min(0.,iP.y+.3)*99.); mat3 g=gira(normalize(vec3(iD.z-.5,.6,fract(iD.z*7.)-.5)),t*(4.+iD.z*9.)+iD.z*9.); float s=iC.w*(1.-smoothstep(.75,1.,k)); n=g*normal; c=iC.rgb; gl_Position=projectionMatrix*viewMatrix*vec4(w+g*(position*vec3(1.,.72+iD.z*.4,1.))*s,1.); }`,fragmentShader:"uniform vec3 uLuz,uSombra; varying vec3 n; varying vec3 c; void main(){ float d=dot(normalize(n),uLuz); gl_FragColor=vec4(c*mix(uSombra*.5,vec3(1.1),step(.08,d)),1.); }"}),17),this.papeles=new za(t,Math.round(260*i),new $e(.72,1),new Zt({uniforms:{uT:this.uT,t:{value:vn()}},transparent:!0,side:Ee,vertexShader:`${Fr} varying vec2 u; varying vec4 c; varying float z; void main(){ float t=edad(), k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t); if(iP.y>-.4) w.y=max(w.y,.04); vec3 p=position*iC.w*(1.-smoothstep(.8,1.,k)); float a=t*(5.+iD.z*9.)+iD.z*20., b=t*(3.+fract(iD.z*5.)*7.); p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz; p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy; z=.7+.5*abs(cos(a)); c=vec4(iC.rgb,iD.w); u=vec2((uv.x+max(0.,iD.w-1.))/4.,uv.y); gl_Position=projectionMatrix*viewMatrix*vec4(w+p,1.); }`,fragmentShader:"uniform sampler2D t; varying vec2 u; varying vec4 c; varying float z; void main(){ vec3 k=c.a>.5?texture2D(t,u).rgb*c.rgb:c.rgb; gl_FragColor=vec4(k*z,1.); }"}),18),this.humo=new za(t,Math.round(130*i),new Sa(.5,2),new Zt({uniforms:{uT:this.uT,uLuz:ui.uLuz,uRuido:n},transparent:!0,vertexShader:`uniform sampler2D uRuido; ${Fr} varying vec3 n; varying vec3 c; varying float k; varying vec3 v; void main(){ float t=edad(); k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } vec3 w=lugar(t); float s=iC.w*(1.-pow(1.-min(1.,k*3.2),3.))*(1.-smoothstep(.45,1.,k)); float b=texture2D(uRuido,position.xy*.35+position.z*.2+iD.z).r; n=normal; c=iC.rgb; s*=smoothstep(3.,11.,distance(cameraPosition,w)); vec3 q=w+position*s*(.75+b*.6); v=cameraPosition-q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,fragmentShader:"uniform vec3 uLuz; varying vec3 n; varying vec3 c; varying float k; varying vec3 v; void main(){ vec3 N=normalize(n); float d=dot(N,uLuz), r=1.-max(0.,dot(N,normalize(v))); vec3 q=c*mix(.42,1.,step(.0,d)); q=mix(q,c*1.5+.12,step(.55,d)); q=mix(q,vec3(.16,.06,.22),step(.8,r)*.75); gl_FragColor=vec4(q,1.); }"}),16),this.sellos=new za(t,Math.round(70),s,new Zt(r({uniforms:{uT:this.uT,uRuido:n},blending:wa,blendSrc:Ra,blendDst:Jn,side:Ee,depthTest:!1,vertexShader:`${Fr} varying vec2 u; varying vec3 c; varying float k; varying float s; varying float a; void main(){ float t=edad(); k=t/iV.w; if(k>1.||k<0.){ gl_Position=vec4(2.); return; } a=iD.w; s=iD.z; u=uv*2.-1.; c=iC.rgb; float g=iV.x, x=cos(g),y=sin(g); vec2 p=mat2(x,y,-y,x)*position.xy*2.*iC.w*vec2(iV.y,1.); if(a>4.5&&a<5.5){ gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+vec3(p.x,0.,p.y),1.); } else { vec4 q=viewMatrix*vec4(iP.xyz,1.); q.xy+=p; gl_Position=projectionMatrix*q; } }`,fragmentShader:`${en} varying vec2 u; varying vec3 c; varying float k; varying float s; varying float a; float az(float n){ return fract(sin(n*91.7+s*57.)*43758.5453); }
      void main(){ float l=length(u), an=atan(u.y,u.x)/6.28318+.5; vec3 q=vec3(0.); float al=0.;
        if(a<.5){ float n=26., x=an*n, i=floor(x), f=abs(fract(x)-.5)*2.; float la=(.35+.65*az(i))*smoothstep(0.,.16,k); float an2=(1.-l/la)*.62*(1.-k*.8); float r=smoothstep(an2+.06,an2-.02,f)*step(l,la)*step(k*.75*la,l+.05); float nu=smoothstep(.3*(1.-k),.0,l); q=mix(c*1.15,vec3(1.35),smoothstep(.26,.0,l)); al=(r+nu)*(1.-k*k); q=q*al; al*=.85; }
        else if(a<1.5||a>4.5&&a<5.5){ float ra=1.-pow(1.-k,3.2); ra*=.92; float on=(fino(vec2(an*2.,s+k*.25))-.5)*.16+(ruido(vec2(an,s*3.))-.5)*.1; float d=abs(l-ra*(1.+on*.7)); float g=.02*(1.-k)+.004; float bo=smoothstep(g*1.5,g*.6,d); float de=step(l,ra*(1.+on*.7)); q=mix(vec3(1.25),c*1.3,.25)*bo+c*.8*exp(-d*18.)*(1.-k); q+=c*de*.2*(1.-k)*(1.-k)*(a<1.5?1.:.3); al=clamp(bo+exp(-d*18.)*.35,0.,1.)*(1.-k*k); q*=1.-k*k; }
        else if(a<2.5){ float r1=smoothstep(.98,.95,l), o=length(u-vec2(-.30-.34*k,.06)); float h=smoothstep(.80,.84,o)*r1; float ar=smoothstep(-.9+k*1.5,-.7+k*1.5,u.y*(s>.5?1.:-1.)); h*=ar; float nu=smoothstep(1.02,1.24,o)*r1*ar; q=mix(c*1.12,vec3(1.2),nu*.7)*h*(1.-k*k*k); al=h*(1.-k*k*k); }
        else if(a<3.5){ float g=pow(max(0.,1.-l),2.2)*(1.-k); q=c*g*1.3+vec3(1.)*pow(max(0.,1.-l*1.6),4.)*(1.-k); al=0.; }
        else if(a<4.5){ float z=.055*max(0.,1.-l)+1e-4; float g=max(1.-smoothstep(0.,z,abs(u.x)),1.-smoothstep(0.,z,abs(u.y)))*(1.-k)*step(l,1.); float n=smoothstep(.2,.0,l)*(1.-k); q=mix(c*1.3,vec3(1.8),n)*(g+n); al=0.; }
        else { float r=1.-pow(1.-k,2.); float n=celda(u*.5+s); float d=abs(l-r*.8)-.1*(1.-k); float h=smoothstep(.02,-.02,d+(n-.5)*.2)*(1.-k); q=c*1.4*h; al=h*.7; }
        gl_FragColor=vec4(q,al); }`})),32),this.armaRelampagos(),this.armaRayos(),this.armaTiros(),this.armaEspeciales(n)}sello(t,e,i,n,s,r,o,c=0,l=1){let u=this.sellos,f=u.i=(u.i+1)%u.n,d=f*4,p=yn(o);u.iP.array.set([e,i,n,this.t],d),u.iV.array.set([c,l,0,r],d),u.iC.array.set([p.r,p.g,p.b,s],d),u.iD.array.set([0,0,Math.random(),t],d),u.sucio=1}explota(t,e,i,n,s,r={}){let o=yn(n);i=Math.round(i*this.q);for(let c=0;c<i;c++){let l=r.dir==null?It(oa):r.dir+It(-1,1)*(r.abre||.5),u=It(-.7,.7),f=s*It(.25,1);this.chispas.echa(this.t,t,e,r.z||0,Math.cos(l)*f*Math.cos(u),Math.sin(l)*f*Math.cos(u),Math.sin(u)*f,It(.25,.75)*(r.vida||1),o,(r.tam||.09)*It(.5,1.3),r.roce||3.2,r.grav==null?7:r.grav,1)}}piedras(t,e,i,n,s,r=.3,o={}){i=Math.round(i*this.q);for(let c=0;c<i;c++){let l=It(oa);this.rocas.echa(this.t,t+Math.cos(l)*It(.5),e,Math.sin(l)*It(.5),Math.cos(l)*n*It(.15,.7),n*It(.45,1.15),Math.sin(l)*n*It(.1,.5),It(.8,1.7),yn(Array.isArray(s)?s[c%s.length]:s),r*It(.35,1.25),.5,o.grav||17)}}cartas(t,e,i,n,s={}){i=Math.round(i*this.q);for(let r=0;r<i;r++){let o=It(oa);this.papeles.echa(this.t,t+It(-.4,.4),e,It(-.5,.5),Math.cos(o)*n*It(.2,1),(s.arriba||0)+Math.sin(o)*n*It(.2,1),It(-.4,.5)*n,It(.9,2),yn("#fff"),(s.tam||.42)*It(.6,1.2),1.6,4.5,1+Math.floor(It(3)))}}trozos(t,e,i,n,s,r=.5){i=Math.round(i*this.q);for(let o=0;o<i;o++){let c=It(oa);this.papeles.echa(this.t,t+It(-1,1)*3,e,It(-3,3),Math.cos(c)*n*It(.2,1),n*It(.3,1.3),Math.sin(c)*n*It(.1,.8),It(1,2.4),yn(s[o%s.length]),r*It(.35,1.3),.7,12,0)}}confeti(t,e,i,n,s,r=.3){i=Math.round(i*this.q);for(let o=0;o<i;o++){let c=It(oa);this.papeles.echa(this.t,t,e,It(-.6,.6),Math.cos(c)*n*It(.2,1),Math.sin(c)*n*It(.2,1)+2,It(-.5,.5)*n,It(1.8,3.4),yn(s[o%s.length]),r*It(.5,1.2),2.4,2.2,0)}}polvo(t,e,i,n,s,r=1,o={}){i=Math.max(1,Math.round(i*this.q));for(let c=0;c<i;c++){let l=o.plano?(c%2?0:Math.PI)+It(-.35,.5):It(oa),u=n*It(.3,1);this.humo.echa(this.t,t+It(-.3,.3),e+It(.1,.4),It(-1.5,-.2),Math.cos(l)*u,Math.abs(Math.sin(l))*u*(o.plano?.7:1)+(o.sube||.6),It(-.6,.05)*u,It(.5,1.05)*(o.vida||1),yn(Array.isArray(s)?s[c%s.length]:s),r*It(.4,1.05),2.8,-.4)}}armaRelampagos(){let t=this.nB=this.cal>1?26:16,e=this.sB=13,i=new ge,n=t*e*2;this.bp=new Float32Array(n*3),this.bc=new Float32Array(n*4),this.bu=new Float32Array(n*2);let s=[];for(let o=0;o<t;o++)for(let c=0;c<e-1;c++){let l=(o*e+c)*2;s.push(l,l+1,l+2,l+1,l+3,l+2)}for(let o=0;o<t;o++)for(let c=0;c<e;c++)for(let l=0;l<2;l++){let u=((o*e+c)*2+l)*2;this.bu[u]=l*2-1,this.bu[u+1]=c/(e-1)}i.setIndex(s),i.setAttribute("position",new Fe(this.bp,3).setUsage(ea)),i.setAttribute("c",new Fe(this.bc,4).setUsage(ea)),i.setAttribute("u",new Fe(this.bu,2));let r=new Zt({transparent:!0,depthWrite:!1,depthTest:!1,side:Ee,blending:wa,blendSrc:Ra,blendDst:Jn,vertexShader:"attribute vec4 c; attribute vec2 u; varying vec4 k; varying vec2 w; void main(){ k=c; w=u; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",fragmentShader:"varying vec4 k; varying vec2 w; void main(){ float d=abs(w.x), n=abs(k.a), pu=smoothstep(0.,.06,w.y)*smoothstep(1.,.8,w.y); float nu=smoothstep(.34,.26,d)*pu, bo=smoothstep(.62,.4,d)*pu, g=pow(max(0.,1.-d),2.)*.8; vec3 q; float al; if(k.a<0.){ q=mix(k.rgb*1.5*bo+k.rgb*g*.6,vec3(.05,0.,.04),nu); al=max(bo*.6,nu); } else { q=mix(k.rgb*1.15*bo+k.rgb*g*.6,vec3(1.5),nu); al=bo*.5; } gl_FragColor=vec4(q*n,al*n); }"});this.mb=new Qt(i,r),this.mb.frustumCulled=!1,this.mb.renderOrder=31,this.esc.add(this.mb),this.rel=[]}relampago(t,e,i,n=.25,s=.12,r=.35,o=!1){this.rel.length>=this.nB&&this.rel.shift(),this.rel.push({a:t,b:e,c:yn(i),t:0,vida:n,ancho:s,q:r,negro:o,paso:9})}estallidoRayos(t,e,i,n,s,r,o=.3,c=.14){i=Math.round(i*(this.cal?1:.6));for(let l=0;l<i;l++){let u=l/i*oa+It(-.3,.3),f=n*It(.5,1.1);this.relampago([t,e,It(.1,.4)],[t+Math.cos(u)*f,e+Math.sin(u)*f,It(-.5,.6)],s,o*It(.6,1.2),c,.28,r)}}pintaRelampagos(t){let e=this.sB;this.bc.fill(0),this.rel=this.rel.filter(n=>(n.t+=t)<n.vida),this.rel.forEach((n,s)=>{if(n.paso+=t,n.paso>.05){n.paso=0,n.p=[];let c=typeof n.a=="function"?n.a():n.a,l=typeof n.b=="function"?n.b():n.b,u=l[0]-c[0],f=l[1]-c[1],d=(l[2]||0)-(c[2]||0),p=Math.hypot(u,f,d)||1;for(let v=0;v<e;v++){let x=v/(e-1),g=Math.sin(x*Math.PI)*.8+(v&&v<e-1?.2:0),m=(Math.random()-.5)*n.q*p*g*.55;n.p.push([c[0]+u*x-f/p*m,c[1]+f*x+u/p*m,(c[2]||0)+d*x+(Math.random()-.5)*n.q*g*.5])}}let r=1-n.t/n.vida,o=n.ancho*(.5+.5*r);for(let c=0;c<e;c++){let l=n.p[c],u=n.p[Math.min(e-1,c+1)],f=n.p[Math.max(0,c-1)],d=u[0]-f[0],p=u[1]-f[1],v=Math.hypot(d,p)||1;d/=v,p/=v;let x=o*(1.15-c/e*.8)*2.6;for(let g=0;g<2;g++){let m=(s*e+c)*2+g,_=g*2-1;this.bp[m*3]=l[0]-p*_*x,this.bp[m*3+1]=l[1]+d*_*x,this.bp[m*3+2]=l[2],this.bc[m*4]=n.c.r,this.bc[m*4+1]=n.c.g,this.bc[m*4+2]=n.c.b,this.bc[m*4+3]=Math.min(1,r*2.2)*(n.negro?-1:1)}}});let i=this.mb.geometry;i.attributes.position.needsUpdate=i.attributes.c.needsUpdate=!0,this.mb.visible=this.rel.length>0}armaRayos(){this.rayos=[0,1].map(()=>{let t={uT:this.uT,uRuido:{value:tn()},c1:{value:new xt},c2:{value:new xt},L:{value:1},r:{value:.4},k:{value:1}},e=new qe(1,1,1,28,40,!0);e.rotateZ(-Math.PI/2),e.translate(.5,0,0);let i=(s,r,o)=>{let c=new Qt(e,new Zt({uniforms:Object.assign({cap:{value:s}},t),transparent:!0,depthWrite:!1,side:Hi,blending:o||$n,vertexShader:"uniform float L,r,cap,uT,k; uniform sampler2D uRuido; varying vec3 n; varying vec3 v; varying vec2 u; void main(){ float x=position.x*L; float w=r*k*(cap>.5?.62:1.)*(.55+.45*smoothstep(0.,1.1,x))*(1.+.1*sin(x*3.1-uT*46.)+.07*sin(x*7.3-uT*71.)); w*=smoothstep(0.,.25,(L-x)/max(r,.1))*.999+.001; if(x>L-r*1.1) w*=1.; vec3 p=vec3(x,position.yz*w); vec4 q=modelMatrix*vec4(p,1.); n=mat3(modelMatrix)*vec3(0.,normal.yz); v=cameraPosition-q.xyz; u=vec2(x,atan(position.z,position.y)/6.28318+.5); gl_Position=projectionMatrix*viewMatrix*q; }",fragmentShader:`${en} uniform float uT,cap,L; uniform vec3 c1,c2; varying vec3 n; varying vec3 v; varying vec2 u; void main(){ float f=abs(dot(normalize(n),normalize(v))); float z=fino(vec2(u.x*.09-uT*2.6,u.y*1.)), z2=ruido(vec2(u.x*.12-uT*3.4,u.y*2.)); if(cap>.5){ float a=smoothstep(.12,.3,f+z*.25); gl_FragColor=vec4(mix(c1*1.1,vec3(1.7),smoothstep(.74,.93,f+(z2-.5)*.3)),a); } else { float b=f+(z-.5)*.75; if(b<.17) discard; vec3 c=mix(c2,c1*1.05,smoothstep(.5,.53,b)); c=mix(c,vec3(1.2),smoothstep(.98,1.02,b+z2*.1)); gl_FragColor=vec4(c,.94); } }`}));return c.renderOrder=r,c.frustumCulled=!1,c.visible=!1,this.esc.add(c),c},n={u:t,fuera:i(0,24),dentro:i(1,25),cabeza:new Qt(new Sa(1,3),null)};return n.cabeza.material=new Zt({uniforms:t,transparent:!0,depthWrite:!1,vertexShader:"uniform sampler2D uRuido; uniform float uT; varying vec3 n; varying vec3 v; void main(){ float b=texture2D(uRuido,position.xy*.3+vec2(uT*.9,position.z*.3)).r; vec4 q=modelMatrix*vec4(position*(.78+b*.5),1.); n=normal; v=cameraPosition-q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }",fragmentShader:"uniform vec3 c1,c2; varying vec3 n; varying vec3 v; void main(){ float f=abs(dot(normalize(n),normalize(v))); vec3 c=mix(c2*1.1,c1*1.15,smoothstep(.34,.38,f)); c=mix(c,vec3(1.8),smoothstep(.68,.73,f)); gl_FragColor=vec4(c,.96); }"}),n.cabeza.renderOrder=26,n.cabeza.frustumCulled=!1,n.cabeza.visible=!1,this.esc.add(n.cabeza),n})}rayo(t,e,i,n,s,r,o,c,l=1){let u=this.rayos[t];u.visto=1,u.u.L.value=r,u.u.r.value=o,u.u.k.value=l,u.u.c1.value.set(c[0]),u.u.c2.value.set(c[1]);for(let d of[u.fuera,u.dentro])d.visible=!0,d.position.set(e,i,.05),d.rotation.set(0,s>0?0:Math.PI,(s>0,n)),s<0&&d.rotation.set(0,0,Math.PI-n);u.cabeza.visible=l>.2;let f=s>0?n:Math.PI-n;u.cabeza.position.set(e+Math.cos(f)*(r-o*.2),i+Math.sin(f)*(r-o*.2),.05),u.cabeza.scale.setScalar(o*l*1.35*(1+Math.sin(this.t*60)*.07)),u.fin=[u.cabeza.position.x,u.cabeza.position.y]}bola(t,e,i,n,s){let r=this.rayos[t];r.visto=1,r.fuera.visible=r.dentro.visible=!1,r.u.c1.value.set(s[0]),r.u.c2.value.set(s[1]),r.cabeza.visible=!0,r.cabeza.position.set(e,i,.12),r.cabeza.scale.setScalar(n*(1+Math.sin(this.t*50)*.1))}armaTiros(){let t=vn();this.tc=[],this.tg=[];for(let e=0;e<14;e++){let i=ia(t,e%3,.62,1.55);i.visible=!1,i.renderOrder=23,this.esc.add(i),this.tc.push(i);let n=new Qt(new ti(.34,16,12),Ba(["#ff2a4c","#18c8e0","#ffc01f","#7a3cff","#3ddc5a"][e%5]));n.material.uniforms.e.value=.35,n.visible=!1,n.renderOrder=23,this.esc.add(n),this.tg.push(n)}}tiros(t,e,i){let n=0,s=0;for(let r of t)if(e[r.q].id==="crupier"){let o=this.tc[n++];if(!o)continue;o.visible=!0,o.position.set(r.x,r.y,0),o.rotation.set(this.t*9+r.n,this.t*5,Math.atan2(r.vy,r.vx)+this.t*26*Math.sign(r.vx)),Math.random()<.7&&this.chispas.echa(this.t,r.x,r.y,0,-r.vx*.12,It(-.5,.5),It(-.5,.5),It(.14,.32),yn(e[r.q].desp?"#ffe23a":"#ffd21f"),.13,2,0,.8)}else{let o=this.tg[s++];if(!o)continue;o.visible=!0,o.material.uniforms.c.value.set(["#ff2a4c","#18c8e0","#ffc01f","#7a3cff","#3ddc5a"][r.c]);let c=1.15+Math.sin(this.t*14+r.n)*.09;o.position.set(r.x,r.y,0),o.scale.set(c,2.3-c,c),Math.random()<.5&&this.chispas.echa(this.t,r.x,r.y,0,It(-.6,.6),It(-.6,.6),It(-.5,.5),It(.2,.4),yn(e[r.q].desp?"#ff7a1c":"#5fe6ff"),.14,2,0,.3)}for(;n<this.tc.length;n++)this.tc[n].visible=!1;for(;s<this.tg.length;s++)this.tg[s].visible=!1}armaEspeciales(t){let e=vn();this.cas=[];for(let o=0;o<16;o++){let c=ia(e,o%3,1,1.35);c.visible=!1,c.renderOrder=22,this.esc.add(c),this.cas.push(c)}this.casT=99,this.globo=new Qt(new ti(1,32,22),new Zt({uniforms:{c:{value:new xt("#ff3b6c")},uT:this.uT},transparent:!0,depthWrite:!1,vertexShader:"varying vec3 n; varying vec3 v; uniform float uT; void main(){ vec3 p=position*(1.+.02*sin(uT*40.+position.y*6.)); vec4 w=modelMatrix*vec4(p,1.); n=normal; v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float r=1.-abs(dot(N,V)); float b=smoothstep(.3,.95,r); vec3 k=c*(1.+b*1.6); float s=smoothstep(.88,.92,dot(reflect(-normalize(vec3(-.4,.7,.6)),N),V)); gl_FragColor=vec4(k+s*1.4,.22+b*.6+s*.6); }"})),this.globo.visible=!1,this.globo.renderOrder=27,this.esc.add(this.globo);let i=document.createElement("canvas");i.width=1024,i.height=512;let n=i.getContext("2d");n.fillStyle="#e8102e",n.fillRect(0,0,1024,512),n.translate(256,250),n.lineJoin="round";for(let o of[-1,1])n.save(),n.scale(o,1),n.fillStyle="#fff4c8",n.beginPath(),n.moveTo(22,-28),n.lineTo(100,-76),n.lineTo(104,-26),n.quadraticCurveTo(66,10,22,-28),n.fill(),n.fillStyle="#1a0410",n.beginPath(),n.arc(62,-34,15,0,oa),n.fill(),n.beginPath(),n.moveTo(10,-44),n.lineTo(112,-112),n.lineTo(120,-84),n.lineTo(18,-26),n.fill(),n.restore();n.fillStyle="#1a0410";let s=()=>{n.beginPath(),n.moveTo(-118,28),n.quadraticCurveTo(0,76,118,28),n.quadraticCurveTo(96,136,0,140),n.quadraticCurveTo(-96,136,-118,28)};s(),n.fill(),n.save(),s(),n.clip(),n.fillStyle="#fff4c8";for(let o=-5;o<5;o++){let c=o*24,l=(c+12)/118,u=52-l*l*24;n.beginPath(),n.moveTo(c,u-14),n.lineTo(c+24,u-14),n.lineTo(c+12,u+30),n.fill(),n.beginPath(),n.moveTo(c,150),n.lineTo(c+24,150),n.lineTo(c+12,104-l*l*20),n.fill()}n.restore();let r=new wi(i);r.colorSpace=Be,this.cabezon=new Qt(new ti(1,40,28),new Zt({uniforms:{t:{value:r},uLuz:ui.uLuz,uT:this.uT,e:{value:0}},transparent:!0,vertexShader:"varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u=uv; n=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform sampler2D t; uniform vec3 uLuz; uniform float uT,e; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float d=smoothstep(.0,.04,dot(N,uLuz)), r=1.-max(0.,dot(N,V)); vec3 c=texture2D(t,u).rgb; c*=mix(vec3(.62,.3,.55),vec3(1.2),d); c=mix(c,vec3(2.4,.5,.25),smoothstep(.55,.95,r)); c+=smoothstep(.9,.93,dot(reflect(-uLuz,N),V))*.9; gl_FragColor=vec4(c*(1.+e),1.); }"})),this.cabezon.visible=!1,this.cabezon.renderOrder=22,this.cabezon.rotation.y=0,this.esc.add(this.cabezon),this.ruedaC=[];for(let o=0;o<12;o++){let c=ia(e,[1,0,2][o%3],1.9,1.3);c.visible=!1,c.renderOrder=22,this.esc.add(c),this.ruedaC.push(c)}}castillo(t){this.casT=0,this.casX=t,this.cas.forEach((e,i)=>{e.userData={x:(i/15-.5)*2.3+It(-.15,.15),z:It(-.6,.5),r:It(-.4,.4),v:It(.75,1.15),h:It(1.1,2.1),d:Math.abs(i-7.5)*.012+It(.03)},e.visible=!0})}especiales(t){this.casT<1.2&&(this.casT+=t,this.cas.forEach(e=>{let i=e.userData,n=Math.max(0,this.casT-i.d),s=n<.16?1-Math.pow(1-n/.16,3):1,r=Math.max(0,n-.5);e.position.set(this.casX+i.x*(1+s*.25)+i.r*r*3,-1.5+s*(i.h*1.9+1)+r*i.v*4-r*r*14,i.z),e.rotation.set(-.15+r*6*i.r,i.r+r*7,i.r*1.3*s),e.scale.set(i.h*.8,i.h*1.1,1),e.position.y<-2&&(e.visible=!1)}),this.casT>=1.2&&this.cas.forEach(e=>e.visible=!1))}anima(t){this.t+=t,this.uT.value=this.t,this.especiales(t),this.pintaRelampagos(t);for(let e of[this.chispas,this.rocas,this.papeles,this.humo,this.sellos])e.sube();for(let e of this.rayos)e.visto||(e.fuera.visible=e.dentro.visible=e.cabeza.visible=!1),e.visto=0}limpia(){this.rel=[],this.cabezon.visible=this.globo.visible=!1,this.casT=99,this.cas.forEach(t=>t.visible=!1),this.ruedaC.forEach(t=>t.visible=!1)}}});function Mp(a,t,e,i){let n=a.pausa;if(a.fatal)return Py(a,t);if(a.cine)return Cy(a,t);if(a.duelo){let[r,o]=t,c=a.duelo.t/250,l=(r.x+o.x)/2,u=(r.y+o.y)/2,f=Math.sin(c*5)*.35;return{p:[l+Math.sin(f)*9.5,u+1.3-c*.5,Math.cos(f)*(9.8-c*1.5)],m:[l,u+1.45,0],v:4,rol:Math.sin(c*9)*.03}}if(a.rafaga){let r=a.rafaga,o=r.t/84,c=-.5+o*1.1;return{p:[r.x+Math.sin(c)*5.6,t[0].y+1.2,Math.cos(c)*5.6],m:[r.x,t[0].y+1.1,0],v:7,rol:Math.sin(o*7)*.05}}let s=a.f.findIndex(r=>r.e==="serie");if(s>=0&&!n){let r=a.f[s],o=t[1-s],c=t[s],l=c.mira,u=r.id==="payaso"&&r.ata==="c2"&&r.t>12&&r.t<80?1:0,f=(c.x+o.x)/2-u*l*.5,d=Math.min(c.y,o.y)+1.1+u*.55+Math.min(.7,Math.max(0,a.f[1-s].vy)*.07)+Math.abs(o.y-c.y)*.5,p=(r.paso%2?.42:-.34)*(1+r.paso*.06)*l,v=Math.max(4.7+u*2.1,Math.abs(o.x-c.x)*.8+2.6,Math.abs(o.y-c.y)*1.35+4.2);return{p:[f+Math.sin(p)*v,Math.max(.7,d-.25+r.paso%3*.3),Math.cos(p)*v],m:[f,d,0],v:15,fov:42,rol:r.paso%2?.11:-.11}}if(a.fase==="remate"){let r=a.ganador,o=t[r],c=t[1-r],l=Math.min(1,a.tf/200),u=(o.x+c.x)/2,f=Math.abs(o.x-c.x);return{p:[u-c.mira*.8,.8,Math.max(5,f*.8+3.4)-l*.5],m:[u,1.15+Math.max(0,o.y)*.4,0],v:4,fov:42,rol:.04*c.mira}}if(n){let r=t[n.q],o=r.t,c=r.mira,l=Th(o/50);return r.e==="desp"?{p:[r.x+c*(1.2-l*.7),r.y+.7+l*.5,4.3-l*.9+(o>48?2:0)],m:[r.x,r.y+1.25,0],fov:40,v:11,corte:"d"+n.q}:{p:[r.x+c*(2.1-l*.5),r.y+1+l*.35,3.2-l*.5],m:[r.x+c*.25,r.y+1.35,0],fov:38,v:10,corte:"f"+n.q,rol:c*.09}}for(let r=0;r<2;r++){let o=t[r];if(o.e==="rayo"&&o.t>6&&o.t<37){let c=t[1-r],l=o.mira;if(Math.abs(c.x-o.x)>2.4)return{p:[o.x+l*2.6,o.y+1.15,4.6],m:[o.x+l*.9,o.y+1.2,0],v:6,fov:38,rol:l*.05}}}if(a.fase==="entrada"&&a.ronda===1){let r=a.tf,o=Th(r/100),c=r<50?0:1;if(r<50)return{p:[t[0].x+1.6-r*.012,1.25,3.4],m:[t[0].x,1.3,0],fov:36,v:3,corte:"e0",rol:-.05};if(r<100)return{p:[t[1].x-1.6+(r-50)*.012,1.2,3.7],m:[t[1].x,1.5,0],fov:36,v:3,corte:"e1",rol:.05}}if(a.fase==="ko"&&a.tf>74||a.fase==="fin"){let r=t[a.ganador],o=a.fase==="fin"?200:a.tf,c=r.mira;return{p:[r.x+c*1.3,r.y+1,4.2-Math.min(.8,o*.004)],m:[r.x,r.y+1.25,0],fov:36,v:2.6}}return null}function Cy(a,t){let e=a.cine,i=e.t,n=t[e.q],s=t[1-e.q],r=e.mira;if(e.id==="crupier"){if(i<20)return{p:[n.x+r*1.2,1,4.6],m:[(n.x+s.x)/2,1.1,0],v:12,corte:"c1"};if(i<52)return{p:[n.x-r*1.5,.5,5.4],m:[(n.x+s.x)/2+r*.4,s.y*.6+1.2,0],v:9,fov:48,rol:r*.1};if(i<118){let o=(i-52)/66;return{p:[s.x+Math.sin(o*2.6-1.2)*7.5,s.y+.2+o,Math.cos(o*2.6-1.2)*7.5],m:[s.x,s.y+1,0],v:8,fov:40,corte:"c2"}}if(i<148)return{p:[n.x+r*1.1,1.35,2.5],m:[n.x+r*.1,1.58,0],v:7,fov:34,corte:"c3",rol:-r*.1};if(i<208){let o=(i-148)/60;return{p:[s.x-r*1,s.y-1.5,9-o*1.2],m:[s.x,s.y+1.2,0],v:8,fov:46,corte:"c4",rol:r*.06*o}}return{p:[n.x+r*2.2,.95,6.4],m:[n.x+r*.9,2.3,0],v:4,fov:50,corte:"c5"}}if(i<40)return{p:[e.x-r*.3,1.2,4.9],m:[e.x-r*.3,1.3,0],v:10,corte:"p1",rol:-r*.07};if(i<76)return{p:[n.x-r*2.6,1,5.5],m:[e.x+r*1.6,2.4,0],v:8,fov:46};if(i<150){let o=(i-76)/74;return{p:[n.x+r*(2.8-o*1.2),.5,7.4+o*1.6],m:[n.x,2.9+o*.9,0],v:6,fov:46,corte:"p2",rol:r*.07*(1-o)}}return i<168?{p:[n.x+r*1,1.6,2.7],m:[n.x+r*.05,1.95,0],v:9,fov:36,corte:"p3",rol:r*.1}:{p:[e.x+r*1.2,1.9,11.5],m:[e.x+r*1.8,2.5,0],v:7,fov:44,corte:"p4"}}function Py(a,t){let e=a.fatal,i=e.t,n=t[e.q],s=t[1-e.q],r=e.mira,o=e.x,c=(u,f,d,p={})=>Object.assign({p:f,m:d,v:7,corte:"F"+u},p),l=(u,f)=>Th((i-u)/(f-u));return e.id==="crupier"?i<36?c(1,[o-r*1.6,1.2,6],[o-r*1.4,1.2,0],{v:6,rol:-r*.05}):i<94?c(2,[o+r*2.4,.6,6.4-l(36,94)],[o-r*.5,1.55,0],{fov:46,rol:r*.07}):i<126?c(3,[o+r*.5,1.7,5-l(94,126)*.9],[o,1.5,0],{fov:40}):i<141?c(4,[n.x+r*1.1,1.5,2.5],[n.x-r*.02,1.62,0],{fov:36,rol:-r*.1}):i<168?c(5,[o-r*.9,1.2,6.8],[o-r*1,1.6,0],{fov:44}):i<262?c(6,[n.x+r*.9,1.5,3.5-l(168,262)*.75],[n.x-r*.02,1.62,0],{fov:36,v:5,rol:r*.04}):i<350?c(7,[o-r*1.5,1.5,7-l(262,350)*.9],[o-r*1.5,1.9,0],{fov:42,rol:-r*.05}):c(8,[n.x+r*1.2,.9,4.6-l(350,440)*.5],[n.x+r*.35,1.5,0],{fov:42,v:5}):i<42?c(1,[o-r*.8,1.2,5.6],[o-r*.6,1.4,0],{rol:r*.05}):i<168?c(2,[o-r*.4+r*l(42,168)*1.4,.9,5.4+l(60,168)*.7],[o-r*.45,1.5,0],{fov:42,rol:-r*.05}):i<198?c(3,[o+r*.9,s.y+1.3,3.7],[o+r*.1,s.y+1.5,0],{fov:42,rol:r*.06}):i<262?c(4,[o-r*1.6,.7+s.y*.3,7.2],[o-r*.4,1.4+s.y*.62,0],{fov:46}):i<291?c(5,[n.x+r*1.2,1.3,3.4],[n.x+r*.1,1.85,0],{fov:40,rol:-r*.1}):i<336?c(6,[s.x-r*.8,s.y+.2,6.8],[s.x,s.y+1.1,0],{fov:46,rol:r*.05}):i<384?c(7,[o-r*.5,1.1,6],[o-r*.4,1.5,0],{fov:44}):c(8,[n.x+r*1.4,1.1,4.1-l(384,440)*.5],[n.x+r*.3,1.45,0],{fov:42,v:5})}var Eh,Th,ll,Sp=Qe(()=>{Ai();Eh=(a,t,e)=>new B(a,t,e),Th=a=>a<=0?0:a>=1?1:a*a*(3-2*a),ll=class{constructor(){this.c=new si(36,1.6,.1,260),this.p=Eh(0,2.4,11),this.m=Eh(0,1.6,0),this.t=0,this.tra=0,this.pu=0,this.rol=0,this.fov=36,this.orb=0,this.orbO=0,this.ladoG=1}sacude(t){this.tra=Math.min(1,this.tra+t*(this.suave?.35:1))}golpe(t){this.pu=Math.min(1.4,Math.max(this.pu,t))}gira(t){this.orbO=t,this.orbT=1.1}anima(t,e,i,n,s){this.t+=t;let r=this.c,o=r.aspect,c=Math.tan(this.fov*Math.PI/360),[l,u]=e,f=Math.abs(l.x-u.x),d=Math.abs(l.y-u.y),p=(l.x+u.x)/2,v=Math.min(l.y,u.y),x=Math.max(l.y,u.y),g=o<1?1.15:2.1+(this.aire||0),m=Math.max((f/2+g)/(c*o),(d/2+1.9)/c,o<1?8.2:6.9);m=Math.min(m,o<1?30:17);let _=p,T=v+1.25+d*.5+m*.055,M=p,w=v+1.12+d*.48,S=0,R=36,y=5.2,A=0;v<.5&&(w=Math.max(w,m*c*.8-.42+d*.1),T=Math.max(.9,w+.1)),this.orbT=(this.orbT||0)-t,this.orbT<0&&(this.orbO*=Math.exp(-2*t)),this.orb+=(this.orbO+Math.sin(this.t*.31)*.05-this.orb)*(1-Math.exp(-3*t)),_+=Math.sin(this.orb)*m;let C=Math.cos(this.orb)*m;if(n){let H=n;if(_=H.p[0],T=H.p[1],C=H.p[2],M=H.m[0],w=H.m[1],S=H.m[2]||0,R=H.fov||36,y=H.v||9,A=H.rol||0,o<1&&!H.fija){let Y=Math.min(1.9,1.25/o);_=M+(_-M)*Y,T=w+(T-w)*Y,C=S+(C-S)*Y}}let D=1-Math.exp(-y*t);n&&n.corte&&this.ultima!==n.corte&&(this.p.set(_,T,C),this.m.set(M,w,S),this.fov=R),this.ultima=n?n.corte:null,this.p.x+=(_-this.p.x)*D,this.p.y+=(T-this.p.y)*D,this.p.z+=(C-this.p.z)*D,this.m.x+=(M-this.m.x)*D,this.m.y+=(w-this.m.y)*D,this.m.z+=(S-this.m.z)*D,this.fov+=(R-this.fov)*D,this.rol+=(A-this.rol)*D,this.pu*=Math.exp(-6*t),this.tra=Math.max(0,this.tra-t*1.9);let N=this.tra*this.tra,O=this.t*34,F=Eh(Math.sin(O*1.1)+Math.sin(O*2.3)*.5,Math.sin(O*1.37+2)+Math.sin(O*2.9)*.5,0).multiplyScalar(N*.2*Math.max(.6,this.p.z/10));r.position.copy(this.p).lerp(this.m,this.pu*.2).add(F),r.position.y=Math.max(.28,r.position.y),r.up.set(Math.sin(this.rol+N*Math.sin(O*.9)*.03),Math.cos(this.rol),0),r.lookAt(this.m.x+F.x*.6,this.m.y+F.y*.6,this.m.z),r.fov=this.fov-this.pu*3,r.updateProjectionMatrix(),r.updateMatrixWorld(),r.matrixWorldInverse.copy(r.matrixWorld).invert()}}});function Si(a,t){let e=[],i=[],n=[];for(let[l,u,f]of a){f&&f(l);let d=l.index?l.toNonIndexed():l,p=d.attributes.position,v=d.attributes.normal,x=typeof u=="string"?Ah(u):null;for(let g=0;g<p.count;g+=3){let m=x||Ah(u((p.getX(g)+p.getX(g+1)+p.getX(g+2))/3,(p.getY(g)+p.getY(g+1)+p.getY(g+2))/3,(p.getZ(g)+p.getZ(g+1)+p.getZ(g+2))/3));for(let _=g;_<g+3;_++)e.push(p.getX(_),p.getY(_),p.getZ(_)),i.push(v.getX(_),v.getY(_),v.getZ(_)),n.push(m.r,m.g,m.b)}}let s=new ge;for(let[l,u]of[["position",e],["normal",i],["color",n]])s.setAttribute(l,new Gt(u,3));let r=new We,o=new Qt(s,Iy(t)),c=new Qt(s,Ly);return o.frustumCulled=c.frustumCulled=!1,o.renderOrder=22.2,c.renderOrder=22.1,r.add(c,o),r.visible=!1,r.m=o,r}function Or(a,t,e,i=5){let n=new gs;for(let s=0;s<i*2;s++){let r=s/(i*2)*Ha+Math.PI/2,o=s%2?t:a;n[s?"lineTo":"moveTo"](Math.cos(r)*o,Math.sin(r)*o)}return new hr(n,{depth:e,bevelEnabled:!1})}function Dy(){let a=(e,i)=>((Math.atan2(i,e)/Ha+1)*16|0)%16%2?"#fff8e6":"#d8142f",t=[[ci(.78,.78,.17,48),(e,i,n)=>a(e,i),de(0,0,0,Math.PI/2)],[ci(.56,.56,.2,40),"#fff8e6",de(0,0,0,Math.PI/2)],[ci(.5,.5,.215,40),"#d8142f",de(0,0,0,Math.PI/2)],[hl(.57,.022,40),"#ffc93a"]];for(let e of[1,-1])t.push([Or(.4,.17,.04),"#ffc93a",i=>{i.translate(0,0,e>0?.1:-.14)}]);return Si(t)}function Uy(){let t=new oi(1,1,1,8,8,8),e=t.attributes.position,i=ca(),n=t.attributes.normal;for(let r=0;r<e.count;r++){i.fromBufferAttribute(e,r);let o=i.clone().clampScalar(-.34,.34),c=i.clone().sub(o).normalize();i.copy(o).addScaledVector(c,.16),e.setXYZ(r,i.x*.55*2,i.y*.55*2,i.z*.55*2),n.setXYZ(r,c.x,c.y,c.z)}let s=[[t,"#d8142f"]];for(let r in dl)for(let[o,c]of Ny[r])s.push([ci(r==="1"?.15:.095,r==="1"?.15:.095,.03,16),"#fff8e6",l=>{l.rotateX(Math.PI/2),l.translate(o*.27,c*.27,.55),l.rotateX(dl[r][0]),l.rotateY(dl[r][1])}]);return Si(s)}function Fy(){let a=new We,t=(l,u,f)=>(((Math.abs(l)>Math.abs(f)?f:l)+u+4)/.26|0)%2?"#ffc01f":"#d8142f",e=new oi(.94,.82,.94,14,14,14),i=Si([[e,t,de(0,.41,0)],...[[-.47,-.47],[.47,-.47],[-.47,.47],[.47,.47]].map(([l,u])=>[ka(.1,.86,.1),"#3a1a8c",de(l,.42,u)]),...[[0,.47],[0,-.47]].flatMap(([l,u])=>[.05,.79].map(f=>[ka(1,.1,.1),"#3a1a8c",de(l,f,u)])),...[.47,-.47].flatMap(l=>[.05,.79].map(u=>[ka(.1,.1,1),"#3a1a8c",de(l,u,0)])),[Or(.24,.1,.05),"#fff8e6",de(0,.42,.47)],[ci(.04,.04,.22,8),"#ffd23a",de(.58,.42,0,0,0,Math.PI/2)],[ci(.035,.035,.24,8),"#ffd23a",de(.68,.52,0)],[Gi(.075),"#18c8e0",de(.68,.66,0)]]),n=Si([[ka(1.02,.09,1.02),"#3a1a8c",de(0,.045,.5)],[ka(.8,.05,.8),"#ffc01f",de(0,.1,.5)]]),s=new Xn(Array.from({length:73},(l,u)=>ca(Math.cos(u/8*Ha)*.2,u/72,Math.sin(u/8*Ha)*.2))),r=Si([[new Ea(s,150,.035,6),"#c8d4f0"]]),o=Si([[Gi(.36,24,18),"#fff4ea"],[Gi(.12),"#ff1e3a",de(0,-.01,.37)],...[-1,1].flatMap(l=>[[Gi(.15),"#ff5a1c",de(l*.37,.1,0)],[Gi(.12),"#ff5a1c",de(l*.36,.25,-.05)],[Or(.13,.055,.03,4),"#3a1a8c",u=>{u.translate(l*.14,.1,.31)}],[Gi(.035,8,6),"#fff",de(l*.14,.1,.345)]]),[new Ji(.17,.035,8,20,Math.PI),"#d8142f",de(0,-.1,.29,0,0,Math.PI)],[ci(0,.2,.42,20),(l,u)=>((u+2)/.1|0)%2?"#18c8e0":"#ffc01f",de(0,.5,0)],[Gi(.07),"#fff8e6",de(0,.73,0)],[ci(.34,.42,.07,20),"#18c8e0",de(0,-.36,0)]]),c=[-1,1].map(l=>Si([[Gi(.25,18,14),"#ff1e3a"],[Gi(.11),"#ff1e3a",de(-l*.16,.14,.1)],[ci(.15,.17,.16,16),"#fff8e6",de(0,-.25,0)]]));for(let l of[i,n,r,o,...c])l.visible=!0,a.add(l);return n.position.set(0,.84,-.5),a.visible=!1,Object.assign(a,{base:i,tapa:n,res:r,cab:o,gu:c})}function Oy(){let a=[[0,.12],[.72,.12],[.8,.22],[.8,.42],[.7,.62],[.6,.66]].map(i=>new dt(...i)),t=new dr(a,36),e=[[t,(i,n,s)=>n>.5?"#ffc01f":Math.abs(s)<.16?"#fff8e6":"#d8142f",i=>i.scale(1.25,1,.86)],[hl(.84,.12,40),(i,n,s)=>"#2a1a5c",i=>{i.rotateX(Math.PI/2),i.scale(1.25,1,.9),i.translate(0,.24,0)}],[new ti(.5,20,10,0,Ha,0,Math.PI/2),"#ff5a1c",i=>{i.scale(1,.55,1),i.translate(.44,.5,0)}],[ka(.16,.62,.74),"#3a1a8c",de(-.62,.82,0,0,0,.18)],[hl(.17,.03,18),"#2a1a5c",de(.2,.96,0,0,Math.PI/2,-.5)],[ci(.025,.025,.4,8),"#c8d4f0",de(.3,.82,0,0,0,.9)],[ci(.03,.03,2.1,8),"#c8d4f0",de(-.78,1.55,0)],[Or(.2,.085,.06),"#ffd23a",i=>{i.translate(0,.4,.68)}]];for(let i of[-1,1])e.push([Gi(.13),"#fff6b0",de(.92,.5,i*.34)],[hl(.13,.03,16),"#c8d4f0",de(.97,.5,i*.34,0,Math.PI/2)]);return Si(e)}function By(){let a=[[ci(.05,.06,1.9,12),(t,e)=>((e+4)/.16|0)%2?"#ffc01f":"#d8142f",de(0,.95,0)],[ci(.07,.07,.1,12),"#3a1a8c",de(0,.02,0)],[ci(.46,.46,1,28),(t,e,i)=>Math.abs(t)>.48?"#fff8e6":"#e0182f",de(0,2.1,0,0,0,Math.PI/2)],...[-.42,0,.42].map(t=>[ci(.485,.485,.1,28),"#ffc93a",de(t,2.1,0,0,0,Math.PI/2)])];for(let t of[-1,1])a.push([Or(.3,.125,.04),"#d8142f",e=>{e.rotateY(Math.PI/2),e.translate(t>0?.5:-.54,2.1,0)}]);return Si(a)}function zy(a){let t=document.createElement("canvas");t.width=512,t.height=712;let e=t.getContext("2d"),i=(c,l)=>{e.beginPath(),e.roundRect(c,c,512-2*c,712-2*c,l)};e.fillStyle="#1c0d2b",i(0,44),e.fill(),e.fillStyle="#fffdf3",i(12,38),e.fill(),e.fillStyle="#2a1a6c",i(46,22),e.fill(),e.save(),i(46,22),e.clip(),e.translate(256,330);for(let c=0;c<24;c++)e.rotate(Ha/24),e.fillStyle=c%2?"#3a2a9c":"#5a3ad0",e.beginPath(),e.moveTo(0,0),e.lineTo(-70,-600),e.lineTo(70,-600),e.fill();e.setTransform(1,0,0,1,0,0);let n=new wi(t);n.colorSpace=Be;let s=()=>{e.restore(),e.strokeStyle="#ffc93a",e.lineWidth=10,i(46,22),e.stroke(),e.fillStyle="#d8142f",e.strokeStyle="#fffdf3",e.lineWidth=14,e.lineJoin="round",e.textAlign="center",e.textBaseline="middle",e.font="900 104px Georgia,serif";for(let c of[0,1])e.save(),c&&(e.translate(512,712),e.rotate(Math.PI)),e.strokeText("J",82,104),e.fillText("J",82,104),e.restore();n.needsUpdate=!0};if(a){let c=new Image;c.onload=()=>{let l=620/c.height;e.drawImage(c,256-c.width*l/2,76,c.width*l,620),s()},c.onerror=s,c.src=a}else s();let r=c=>{let l=c?[[-.5,-.5],[.5,-.5],[.5,.22],[-.5,-.22]]:[[-.5,-.22],[.5,.22],[.5,.5],[-.5,.5]],u=new ge;u.setAttribute("position",new Gt(l.flatMap(([d,p])=>[d*.72,p,0]),3)),u.setAttribute("uv",new Gt(l.flatMap(([d,p])=>[d+.5,p+.5]),2)),u.setIndex([0,1,2,0,2,3]);let f=new Qt(u,new ki({map:n,side:Ee,transparent:!0,toneMapped:!1}));return f.frustumCulled=!1,f.renderOrder=28,f},o=new We;return o.a=r(0),o.b=r(1),o.add(o.a,o.b),o.visible=!1,o}var Ha,ca,Ah,ul,Ep,wh,Iy,Ly,ci,Gi,ka,hl,de,Ny,dl,fl,Tp=Qe(()=>{Ai();Rs();Da();Cr();Ha=Math.PI*2,ca=(a,t,e)=>new B(a,t,e),Ah=a=>new xt(a),ul=a=>a<=0?0:a>=1?1:a*a*(3-2*a),Ep=(a,t)=>a+Math.random()*(t-a),wh=a=>a<=0?0:a>=1?1:1+Math.pow(2,-9*a)*Math.sin((a-.08)*20)*-1,Iy=(a={})=>new Zt({uniforms:Object.assign({e:{value:0},ce:{value:Ah("#fff")}},{uLuz:ui.uLuz,uPunto:ui.uPunto,uPuntoC:ui.uPuntoC}),side:a.dos?Ee:Hi,transparent:!0,vertexShader:"attribute vec3 color; varying vec3 c; varying vec3 n; varying vec3 v; varying vec3 w; void main(){ c=color; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=mat3(modelMatrix)*normal; v=cameraPosition-w; gl_Position=projectionMatrix*viewMatrix*p; }",fragmentShader:"uniform vec3 uLuz,ce,uPuntoC; uniform vec4 uPunto; uniform float e; varying vec3 c; varying vec3 n; varying vec3 v; varying vec3 w; void main(){ vec3 N=normalize(n),Q=normalize(v); if(dot(N,Q)<0.) N=-N; float d=dot(N,uLuz); vec3 k=c*mix(mix(vec3(.42,.28,.66),vec3(.74,.6,.86),smoothstep(-.34,-.3,d)),vec3(1.08),smoothstep(.06,.12,d)); k+=smoothstep(.9,.93,dot(reflect(-uLuz,N),Q))*.6; k+=c*smoothstep(.66,.72,1.-dot(N,Q))*.35; vec3 l=uPunto.xyz-w; k+=uPuntoC*c*uPunto.w*smoothstep(.1,.5,dot(N,normalize(l)))/(1.+dot(l,l)*.4); gl_FragColor=vec4(mix(k,ce,e),1.); }"}),Ly=new Zt({side:ei,transparent:!0,uniforms:{g:{value:.0042}},vertexShader:"uniform float g; void main(){ vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(viewMatrix)*mat3(modelMatrix)*normal); p.xy+=normalize(n.xy+1e-4)*g*clamp(p.w,2.,12.)*vec2(.62,1.); gl_Position=p; }",fragmentShader:"void main(){ gl_FragColor=vec4(.12,.02,.11,1.); }"});ci=(a,t,e,i=20,n)=>new qe(a,t,e,i,1,n),Gi=(a,t=16,e=12)=>new ti(a,t,e),ka=(a,t,e)=>new oi(a,t,e),hl=(a,t,e=28)=>new Ji(a,t,8,e),de=(a,t,e,i=0,n=0,s=0)=>r=>{i&&r.rotateX(i),n&&r.rotateY(n),s&&r.rotateZ(s),r.translate(a,t,e)};Ny={1:[[0,0]],2:[[-1,1],[1,-1]],3:[[-1,1],[0,0],[1,-1]],4:[[-1,1],[1,1],[-1,-1],[1,-1]],5:[[-1,1],[1,1],[0,0],[-1,-1],[1,-1]],6:[[-1,1],[1,1],[-1,0],[1,0],[-1,-1],[1,-1]]},dl={1:[0,0],6:[0,Math.PI],3:[0,Math.PI/2],4:[0,-Math.PI/2],2:[-Math.PI/2,0],5:[Math.PI/2,0]};fl=class{constructor(t,e){this.esc=t,this.fx=e,this.t=0;let i=s=>(t.add(s),s),n=vn();this.ficha=[0,1].map(()=>i(Dy())),this.dado=[0,1,2,3].map(()=>i(Uy())),this.caja=[0,1].map(()=>i(Fy())),this.auto=[0,1].map(()=>i(Oy())),this.mazo=[0,1].map(()=>i(By())),this.muro=Array.from({length:6},(s,r)=>{let o=i(ia(n,[1,0,2,3,3,1][r],2.7,1.25));return o.visible=!1,o.renderOrder=r===3?21.8:r===2?11:11.5,o}),this.pajita=i(Si([[ci(.03,.03,1,10),(s,r)=>((r+2)/.09|0)%2?"#fff8e6":"#ff3a5c",de(0,.5,0)]])),this.hilo=i(Si([[ci(.014,.014,1,6),"#fff4d8",de(0,.5,0)]])),this.nudo=i(Si([[new yi(.09,.14,12),"#ff3a5c"]])),this.dardo=i(Si([[new yi(.035,.4,8),"#dfe8ff",de(.2,0,0,0,0,-Math.PI/2)],[ci(.045,.045,.2,10),"#d8142f",de(-.08,0,0,0,0,Math.PI/2)],...[0,1].map(s=>[ka(.18,.012,.2),"#ffc01f",r=>{r.rotateX(s*Math.PI/2),r.translate(-.24,0,0)}])])),this.recuerdo={crupier:i(Si([[new yi(.13,.24,4),"#d8142f",de(-.12,0,0,0,0,-Math.PI/2)],[new yi(.13,.24,4),"#d8142f",de(.12,0,0,0,0,Math.PI/2)],[Gi(.06),"#ffc93a"]])),payaso:i(Si([[Gi(.15,20,16),"#ff1e3a"]]))},this.todo=[...this.ficha,...this.dado,...this.caja,...this.auto,...this.mazo,...this.muro,this.pajita,this.hilo,this.nudo,this.dardo,...Object.values(this.recuerdo)],this.retrato=null}limpia(){for(let t of this.todo)t.visible=!1;this.retrato&&(this.retrato.visible=!1)}recto(t,e,i,n=1){let s=ca(...i).sub(ca(...e)),r=s.length()||.01;t.visible=!0,t.position.set(...e),t.quaternion.setFromUnitVectors(ca(0,1,0),s.normalize()),t.scale.set(n,r,n)}cuadro(t,e,i,n,s){this.t+=n;let r=this.t,o=this.fx;this.limpia();let c=0,l=t.f,u={};for(let f of t.cosas)if(f.k==="ficha"){let d=this.ficha[f.q];d.visible=!0,d.position.set(f.x,f.y,.1),d.rotation.set(0,.34*f.dir,-r*34*f.dir),d.scale.setScalar(Math.min(1.05,.3+f.t*.12)),t.t%3===0&&u[f.n]!==t.t&&(u[f.n]=t.t,o.sello(2,f.x,f.y,.3,1.05,.14,s(f.q),-r*30)),o.explota(f.x-f.dir*.3,Math.max(.1,f.y-.6),1,"#ffe23a",9,{dir:f.dir>0?2.5:.6,abre:.4,tam:.08})}else if(f.k==="dado"){let d=this.dado[c++%4];d.visible=!0,d.position.set(f.x,f.y,0);let p=dl[f.num];if(!f.toco)d.rotation.set(f.t*.23+f.n,f.t*.31,f.t*.17);else{let v=new je().setFromEuler(new Pi(.28,.3,0)),x=new je().setFromEuler(new Pi(p[0],p[1],0,"YXZ")).invert();d.quaternion.copy(v).multiply(x);let g=f.t-f.toco;d.position.y=.55+Math.abs(Math.sin(Math.min(Math.PI,g*.22)))*.35*(g<15?1:0),d.scale.setScalar(g>38?Math.max(.01,1-(g-38)/8):1),d.m.material.uniforms.e.value=g<5?.7:0}f.toco||d.scale.setScalar(1)}else{let d=this.caja[f.q],p=f.abre?f.t-f.abre:-1,v=p<0?0:wh(p/26)*(p>42?Math.max(0,1-(p-42)/8):1),x=.1+Math.max(0,v)*1.55,g=f.t>30&&!f.abre?Math.sin(r*24)*.04:0;d.visible=!0,d.position.set(f.x,f.y,0),d.rotation.set(0,-.34*(f.q?-1:1),g),d.scale.setScalar(Math.min(1,f.t/8)),d.tapa.rotation.x=-Math.min(1,Math.max(0,v*2))*2.2-Math.abs(g)*2,d.res.visible=d.cab.visible=p>=0,d.gu.forEach((m,_)=>{m.visible=p>=0,m.position.set((_?1:-1)*(.3+Math.max(0,v)*.42),.5+x*.72+Math.sin(r*20+_*2)*.06,.12)}),d.res.position.y=.1,d.res.scale.set(1,x+.3,1),d.cab.position.y=.5+x,d.cab.rotation.set(0,.3,Math.sin(r*16)*.2*Math.max(0,1-p/40))}l.forEach((f,d)=>{let p=e[d],[v,x]=i[d],g=f.mira;if(f.e==="adel"&&f.id==="payaso"&&f.t>5&&f.t<74){let m=this.auto[d],_=Math.min(1,(f.t-5)/9),T=f.t>68?1-(f.t-68)/6:1;m.visible=!0,m.position.set(v+g*.1,x+(f.viaja?Math.abs(Math.sin(r*40))*.04:0),0),m.rotation.set(0,g>0?-.2:Math.PI+.2,f.viaja?.05:0),m.scale.setScalar(Math.max(.01,wh(_)*1.12*T)),f.viaja&&(Math.random()<n*40&&o.relampago([v-g*.8,x+2.7,0],[v-g*Ep(.9,1.6),x+Ep(2.9,3.6),0],"#7af0ff",.1,.06,.6),o.explota(v-g*.7,x+.12,1,"#ffb02a",8,{dir:g>0?2.7:.4,abre:.5,tam:.08}))}if(f.e==="serie"&&f.ata==="c2"&&f.id==="payaso"&&f.t>16){let m=this.mazo[d],_=Math.min(1,(f.t-16)/10),T=f.t>74?Math.max(.01,1-(f.t-74)/8):1,M=p.pose?p.act:null,w=p.manos(g),S=(w.a.x+w.t.x)/2,R=(w.a.y+w.t.y)/2,y=(w.a.z+w.t.z)/2,A=Tt[g>0?"anteI":"anteD"],C=p.pos[A],D=Tt[g>0?"manoI":"manoD"],N=p.pos[D],O=Math.atan2(N.y-C.y,N.x-C.x);f.t<40&&(O=g>0?2.5:.64),m.visible=!0,m.position.set(S,R,y+.05),m.an=m.an==null||f.t<18?O:m.an+((O-m.an+Math.PI*3)%Ha-Math.PI)*Math.min(1,n*40),m.rotation.set(0,0,m.an-Math.PI/2),m.scale.setScalar(Math.max(.01,wh(_)*1.12*T))}}),t.fatal&&this.fatal(t,e,i,n)}fatal(t,e,i,n){let s=t.fatal,r=s.t,o=s.mira,[c,l]=i[1-s.q],u=e[s.q],f=e[1-s.q],d=s.x;if(s.id==="crupier"){let g=[[-1.02,1.35,.1,1.22],[1.02,1.35,.1,-1.22],[0,1.45,-.95,0],[0,1.35,.9,0]],m=[40,52,64,76];if(r<152&&this.muro.forEach((_,T)=>{if(T>3){let y=ul((r-96-(T-4)*5)/10);if(y<=0)return;_.visible=!0,_.position.set(d,2.78+(1-y)*6,0),_.rotation.set(-Math.PI/2+.1*(T-4),0,(T-4)*.5),_.scale.setScalar(.9);return}let M=(r-m[T]+10)/10;if(M<=0)return;let w=Math.min(1,M*M),S=g[T],R=r>138?Math.sin(r*2.1+T)*.05:0;if(_.visible=!0,_.position.set(d+S[0]*(1+(T===3&&r<138,0))+R,S[1]+(1-w)*8,S[2]),_.rotation.set((1-w)*4,S[3],(T===3&&r<138,0)),_.scale.setScalar(1),T===3){let y=r<76?1:1-ul((r-122)/16);_.position.x=d+y*2.35,_.rotation.y=-y*.7}if(r>142){let y=(r-142)/10;_.position.lerp(ca(d,1.5,0),y),_.scale.setScalar(1-y*.75)}}),r>=146){(!this.retrato||this.retrato.de!==f.id)&&(this.retrato&&this.esc.remove(this.retrato),this.retrato=zy(this.fotos&&this.fotos[f.id].cuerpo),this.retrato.de=f.id,this.esc.add(this.retrato));let _=this.retrato;_.visible=r<336,_.a.position.set(0,0,0),_.b.position.set(0,0,0),_.a.rotation.set(0,0,0),_.b.rotation.set(0,0,0);let T=u.manos(o).t,M=ca(T.x+o*.02,T.y+.34,T.z+.12);if(r<200){let w=ul((r-160)/36),S=Math.sin(w*Math.PI)*.9;_.position.set(d,1.5,0).lerp(M,w),_.position.y+=S,_.rotation.set(0,(1-w)*26+w*.12*o,0),_.scale.setScalar(1.7-w*.95)}else if(r<262)_.position.copy(M),_.rotation.set(0,.12*o+Math.sin(this.t*2)*.1,-.08*o),_.scale.setScalar(.75),this.ult=M;else{let w=this.ult||M,S=ul((r-262)/30),R=s.x-o*.7;if(_.position.set(w.x+(R-w.x)*S,w.y+(2.25-w.y)*S+Math.sin(S*Math.PI)*.7,.2),_.rotation.set(0,(1-S)*-14,0),_.scale.setScalar(.75+S*1.15),r>=300){let A=(r-300)/30,C=A*.22+A*A*.5;_.a.position.set(-.1*C*o,C*.62,0),_.b.position.set(.1*C*o,-C*.62,0),_.a.rotation.z=C*.5,_.b.rotation.z=-C*.4,_.position.x+=Math.sin(r*3)*.012}}}return}let p=this.inf||0,v=u.hueso("cabeza"),x=f.hueso("pecho");if(r>50&&r<168){let g=u.rotH[Tt.cabeza],m=ca(0,.02,.2).applyQuaternion(g).add(v);this.recto(this.pajita,[m.x,m.y,m.z],[x.x-o*.16*(1+p),x.y-.1,x.z+.1])}if(r>178&&r<304){let g=f.hueso("cadera");this.nudo.visible=!0,this.nudo.position.set(g.x,g.y-.18*(1+p*1.5),g.z);let m=u.manos(o).t,_=r>200;this.recto(this.hilo,[g.x,g.y-.2*(1+p*1.5),g.z],_?[g.x+Math.sin(this.t*3)*.2,g.y-1.5,.1]:[m.x,m.y,m.z])}if(r>262&&r<306){let g=u.manos(o).a,m=Math.max(0,(r-292)/12),_=this.dardo,T=c,M=l+1;_.visible=!0,m||(this.sale=[g.x,g.y,g.z]);let w=this.sale||[g.x,g.y,0],S=Math.atan2(M-w[1],T-w[0]);_.position.set(w[0]+(T-w[0])*m*.8+Math.cos(S)*.1,w[1]+(M-w[1])*m*.8+Math.sin(S)*.1,w[2]*(1-m)+.1),_.rotation.set(m*20,0,S),_.scale.setScalar(1.3)}if(r>306){let g=this.recuerdo[f.id],m=Math.min(1,(r-306)/74),_=5.4*(1-m*m)+.12,T=r>380?Math.abs(Math.sin((r-380)*.2))*.5*Math.max(0,1-(r-380)/40):0;g.visible=!0,g.position.set(s.x+o*.15,_+T,.3),g.rotation.set((1-m)*12,.3,(1-m)*7),g.scale.setScalar(1.5)}}}});var ky,Va,pl,Hy,ml,wp=Qe(()=>{Ai();Cr();ky=[["anteI","dedosI",.5],["anteD","dedosD",.5],["canillaI","pieI",.35],["canillaD","pieD",.35]].map(([a,t,e])=>[Tt[a],Tt[t],e]),Va=9,pl=8,Hy={golpe:1,serie:1,arriba:1,rafaga:1,tira:1,adel:1,embiste:.5},ml=class{constructor(t){let e=pl*Va*2,i=new ge,n=[];this.p=new Float32Array(e*3),this.c=new Float32Array(e*4);for(let r=0;r<pl;r++)for(let o=0;o<Va-1;o++){let c=(r*Va+o)*2;n.push(c,c+1,c+2,c+1,c+3,c+2)}let s=new Float32Array(e);for(let r=0;r<e;r++)s[r]=r%2;i.setIndex(n),i.setAttribute("position",new Fe(this.p,3).setUsage(ea)),i.setAttribute("c",new Fe(this.c,4).setUsage(ea)),i.setAttribute("u",new Fe(s,1)),this.m=new Qt(i,new Zt({transparent:!0,depthWrite:!1,side:Ee,blending:wa,blendSrc:Ra,blendDst:Jn,vertexShader:"attribute vec4 c; attribute float u; varying vec4 k; varying float w; void main(){ k=c; w=u; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",fragmentShader:"varying vec4 k; varying float w; void main(){ float a=k.a*smoothstep(1.-k.a*1.15,1.-k.a*1.15+.06,w); vec3 q=mix(k.rgb*1.1,vec3(1.35),smoothstep(.72,.78,w)*k.a); gl_FragColor=vec4(q*a*.95,a*.6); }"})),this.m.frustumCulled=!1,this.m.renderOrder=24.5,t.add(this.m),this.t=Array.from({length:pl},()=>({l:[],n:0})),this.co=new xt}cuadro(t,e,i,n){if(this.c.fill(0),n>0)for(let o=0;o<2;o++){let c=t.f[o],l=e[o],u=l.pos[2],f=Hy[c.e]||0;ky.forEach(([d,p,v],x)=>{let g=this.t[o*4+x],m=l.pos[d],_=l.pos[p],T=_.x-u.x,M=_.y-u.y,w=_.z-u.z,S=g.r?Math.hypot(T-g.r[0],M-g.r[1],w-g.r[2])/n:0;g.r=[T,M,w];let R=g.u&&Math.hypot(_.x-g.u[0],_.y-g.u[1])>2.2;g.u=[_.x,_.y],R&&(g.l.length=0);let y=Math.min(1,Math.max(0,(S-6)/9))*f;g.l.forEach(C=>{C.t+=n});let A=1.12;g.l.unshift({t:0,f:R?0:y,a:[m.x+(_.x-m.x)*v,m.y+(_.y-m.y)*v,m.z+(_.z-m.z)*v],b:[m.x+(_.x-m.x)*A,m.y+(_.y-m.y)*A,m.z+(_.z-m.z)*A]}),g.l.length>Va&&(g.l.length=Va)})}let s=0;for(let o=0;o<pl;o++){let c=this.t[o],l=this.co.set(i(o>>2));for(let u=0;u<Va;u++){let f=c.l[Math.min(u,c.l.length-1)];if(!f)continue;let d=u<c.l.length?f.f*Math.max(0,1-f.t/.13):0;d>.02&&(s=1);for(let p=0;p<2;p++){let v=(o*Va+u)*2+p;this.p.set(p?f.b:f.a,v*3),this.c[v*4]=l.r,this.c[v*4+1]=l.g,this.c[v*4+2]=l.b,this.c[v*4+3]=d}}}this.m.visible=!!s;let r=this.m.geometry.attributes;r.position.needsUpdate=r.c.needsUpdate=!0}}});var Lt,gl,Ap,Wi,Vy,Rp,vl,Cp=Qe(()=>{Ai();Rs();gp();xp();yp();_p();Sp();Tp();wp();Lt=(a,t)=>a+Math.random()*(t-a),gl=a=>a<=0?0:a>=1?1:a*a*(3-2*a),Ap=["feria","islas","espacio"],Wi={feria:["#18a0b0","#ffe6b8","#a01030","#5a0a20"],islas:["#18a0b0","#ffe6b8","#9a4a7c","#7a3070"],espacio:["#3a3ac8","#6ae0ff","#2a1a8c","#a04af0"]},Vy={crupier:{rayo:["#ffe23a","#ff9a12"],tinte:"#ffb02a",tinta:"#ffb050"},payaso:{rayo:["#7af0ff","#2a5cff"],tinte:"#e03ae8",tinta:"#8ae8ff"}},Rp={crupier:{rayo:["#fff6a0","#ffb51a"],tinte:"#ffc83a",tinta:"#ffd91f"},payaso:{rayo:["#ffb03a","#ff1e4a"],tinte:"#ff3040",tinta:"#ff5a4a"}},vl=class{constructor(t,e={}){this.cal=e.calidad==null?2:e.calidad,this.son=e.sonido||{toca(){}};let i=this.r=new $c({canvas:t,antialias:!1,powerPreference:"high-performance",alpha:!1,stencil:!1});i.autoClear=!1,i.setPixelRatio(1),i.info.autoReset=!0,this.escena=new ln,this.cam=new ll,this.lugar=new sl(this.escena,this.cal),this.aura=new rl(i),this.escena.add(this.aura.quad),this.post=new ol(i,this.cal),this.fx=new cl(this.escena,this.cal),this.cosas=new fl(this.escena,this.fx),this.estelas=new ml(this.escena),this.luz=0,this.per={},this.p=[null,null],this.reloj=0,this.fza=[0,0],this.an=[{},{}],this.grieta=0,this.escala=1,this.ray=[null,null],this.menu=!1}suave(t){this.post.suave=this.cam.suave=t}quienes(t){t.forEach((e,i)=>{let n=e+i;this.per[n]||(this.per[n]=new Nr(e,i,{fantasmas:this.cal?4:2}),this.escena.add(this.per[n].grupo))});for(let e in this.per)this.per[e].grupo.visible=!1;this.p=t.map((e,i)=>this.per[e+i]),this.p.forEach((e,i)=>{e.grupo.visible=!0,e.act=null,e.forma=0,e.muestra(!0),this.aura.colores(i,Mi[e.id][0])}),this.fza=[0,0],this.an=[{},{}]}tam(t,e,i){this.w=t,this.h=e;let n=this.cal>1?1.5:this.cal?1.25:1;this.dpr=Math.min(i||1,n),this.ajusta()}ajusta(){let t=this.dpr*this.escala,e=Math.max(16,Math.round(this.w*t)),i=Math.max(16,Math.round(this.h*t));if(e===this.W&&i===this.H)return;this.W=e,this.H=i,this.r.setSize(e,i,!1),this.post.tam(e,i);let n=this.cal>1?2.2:3;this.aura.tam(e/n,i/n),this.cam.c.aspect=e/i,this.cam.c.updateProjectionMatrix(),this.lugar.uh&&(this.lugar.uh.value=i/(2*Math.tan(18*Math.PI/180)));for(let s in this.per)this.per[s].u.uAspecto.value=e/i}ritmo(t){this.med=(this.med||16)*.96+t*.04,this.cada=(this.cada||0)+1,!(this.cada<90)&&(this.cada=0,this.med>21&&this.escala>.5?(this.escala=Math.max(.5,this.escala-.12),this.ajusta()):this.med<14.5&&this.escala<1&&(this.escala=Math.min(1,this.escala+.06),this.ajusta()))}nuevaPelea(t){this.quienes(t.f.map(e=>e.id)),this.lugar.pon(Ap[0]),this.grieta=0,this.lugar.up.uGrieta.value=0,this.fx.limpia(),this.aura.limpia(),this.cam.ultima=null}fogon(t,e,i,n){i<this.luz*.8||(this.luz=i,ui.uPunto.value.set(t,e,.9,i),ui.uPuntoC.value.set(n))}col(t){let e=this.est.f[t];return Mi[e.id][e.desp?1:0][0]}tec(t){return(t.desp?Rp:Vy)[t.id]}aPantalla(t,e,i=0){let n=new B(t,e,i).project(this.cam.c);return new dt(n.x*.5+.5,n.y*.5+.5)}suceso(t,e){let i=this.fx,n=this.post,s=this.cam,r=t.f,o=r[e.q],c=o?this.tec(o):null,l=e.x!=null?this.aPantalla(e.x,e.y==null?.5:e.y):null,u=Wi[this.lugar.lugar],f=(x,g)=>this.son.toca(x,g),d=e.x!=null?Math.max(-1,Math.min(1,e.x/12)):0,p=x=>{l&&n.u.cen.value.copy(l),n.u.radial.value=Math.max(n.u.radial.value,x)},v=(x,g,m)=>n.impacto(x===1?[[m||.05,g,"#12051c",1]]:x===2?[[.05,"#fffdf4","#08030c",1],[.055,g,"#160622",2]]:[[.055,"#fffdf4","#08030c",1],[.05,"#0a0410",g,2],[.07,g,"#12051c",3]],l);if(!this.especial(t,e,f,p,v,d))switch(e.k){case"tira":{let x={g1:0,g2:0,g3:1,barrida:1}[e.n];f(x===0?"aire":"aireG",{lado:o.x/12});break}case"golpe":{let x=r[1-e.q],g=Mi[o.id][o.desp?1:0],m=e.fza;this.p[1-e.q].dest=e.multi?.35:.85,this.fogon(e.x,e.y,e.multi?.5:.6+m*.35,g[0]);let _=Math.atan2(e.dy,e.dx||.01);if(e.multi){i.explota(e.x,e.y,9,g[0],7,{dir:_,abre:.9}),i.sello(0,e.x,e.y,.3,.7,.2,g[0],Lt(0,6)),s.sacude(.12),f("golpeC",{lado:d,tono:Lt(.9,1.2)}),e.nom==="ki"&&i.sello(1,e.x,e.y,.2,.7,.3,g[0]);break}i.sello(0,e.x,e.y,.4,m>1?2.5:1.35,m>1?.34:.24,g[0],Lt(0,6)),i.sello(1,e.x,e.y,.2,m>1?2.7:1.1,m>1?.5:.32,g[0]),m>1&&i.sello(4,e.x,e.y,.5,3.4,.3,g[2],Lt(-.3,.3)),i.explota(e.x,e.y,m>1?44:16,g[0],m>1?17:9,{dir:_,abre:m>1?1.1:.9,tam:m>1?.13:.09}),i.explota(e.x,e.y,m>1?16:5,"#ffffff",12,{tam:.07}),m>1?i.estallidoRayos(e.x,e.y,m>2?9:6,m>2?4.2:2.6,m>2?"#ff2038":g[1],!0,.3,m>2?.2:.13):Math.random()<.5&&i.estallidoRayos(e.x,e.y,3,1.2,g[0],!1,.18,.07),(e.tipo==="lanza"||m>1)&&(i.polvo(e.x,e.y,3,3,"#c8b0e0",.5),o.id==="crupier"?i.cartas(e.x,e.y,7,7):i.trozos(e.x,e.y,0,0,["#fff"])),s.sacude(m>2?.85:m>1?.6:.28),s.golpe(m>2?1.1:m>1?.8:.3),p(m>1?1:.3),m>1&&(n.u.abe.value=.8,s.gira(Math.sign(e.dx||1)*Lt(.18,.4))),m>1&&(n.tinte(Math.random()<.5?c.tinte:["#ff3a4a","#38a8ff","#d838e8","#58e07a"][Math.floor(Lt(0,4))],m>2?.92:.62,3.6),n.u.lin.value=.9,n.u.linC.value.set("#fff6e0")),m>2?v(m>3?3:2,c.tinta):m>1&&(e.combo>3||Math.random()<.4)&&v(1,c.tinta),f(m>2?"golpeX":m>1?"golpeF":"golpe",{lado:d,tono:Lt(.92,1.1)}),m>1&&f("trueno",{lado:d,vol:.5}),(m>1&&Math.random()<.5||m>2)&&f("quejido",{quien:x.id,lado:d});break}case"bloqueo":i.sello(1,e.x,e.y,.3,.9+e.fza*.2,.3,"#a8c8ff"),i.sello(3,e.x,e.y,.3,1,.2,"#cfe0ff"),i.explota(e.x,e.y,9,"#cfe0ff",7),s.sacude(.14*e.fza),f("bloqueo",{lado:d});break;case"roto":i.sello(1,e.x,e.y,.3,2.6,.6,"#ffffff"),i.estallidoRayos(e.x,e.y,8,2.4,"#fff",!1,.35,.12),i.explota(e.x,e.y,30,"#bcd4ff",12),n.tinte("#8ab0ff",.7),s.sacude(.6),f("vidrio",{lado:d});break;case"embiste":i.sello(1,e.x,e.y,0,1.5,.4,Mi[o.id][o.desp?1:0][0]),o.y<.6&&(i.polvo(e.x,0,6,5,["#e8c8d8","#b890c8"],.7,{plano:1}),i.piedras(e.x,.1,5,5,u,.2)),n.u.lin.value=1,n.u.linC.value.set(Mi[o.id][o.desp?1:0][2]),l&&n.u.cen.value.copy(l),s.sacude(.2),f("embiste",{lado:d});break;case"dash":i.polvo(e.x,e.y-1,4,3,"#d8b8e0",.5,{plano:1}),this.p[e.q].estela(null,.9),f("dash",{lado:d});break;case"salto":i.polvo(e.x,0,4,3,["#e8c8d8","#b890c8"],.45,{plano:1}),i.sello(5,e.x,.05,0,1,.35,"#ffffff"),f("salto",{lado:d});break;case"recupera":i.sello(1,e.x,e.y,0,1,.3,"#ffffff"),f("dash",{lado:d});break;case"tele":i.sello(4,e.x,e.y,.2,1.8,.25,"#ffffff",.4),i.explota(e.x,e.y,12,"#ffffff",6),this.p[e.q].estela("#ffffff",1.3),f("tele",{lado:d});break;case"llega":i.sello(1,e.x,e.y,.2,1.3,.3,Mi[o.id][o.desp?1:0][0]),i.sello(4,e.x,e.y,.2,2,.25,"#ffffff",-.4),f("tele",{lado:d,tono:1.3});break;case"carga":i.sello(5,e.x,.06,0,2.2,.6,Mi[o.id][o.desp?1:0][0]),f("prende",{lado:d});break;case"tiro":i.sello(3,e.x,e.y,.3,.8,.2,Mi[o.id][o.desp?1:0][0]),f(o.id==="crupier"?"carta":"globito",{lado:d,tono:Lt(.9,1.15)});break;case"finki":o.id==="crupier"?i.cartas(e.x,e.y,2,3,{tam:.3}):(i.explota(e.x,e.y,9,["#ff2a4c","#18c8e0","#ffc01f"][Math.floor(Lt(0,3))],6,{grav:3}),i.sello(1,e.x,e.y,.2,.8,.28,"#fff"),f("plop",{lado:d,tono:Lt(.8,1.3)}));break;case"desvia":i.sello(0,e.x,e.y,.3,.9,.2,"#fff"),f("bloqueo",{lado:d,vol:.5});break;case"pared":{let x=Math.sign(e.x);i.sello(1,e.x+x*.4,e.y,0,3,.55,"#ffffff",0,.55),i.sello(0,e.x,e.y,.2,2,.3,"#fff"),i.estallidoRayos(e.x+x*.3,e.y,8,2.8,"#ff8ae0",!1,.35,.12),i.piedras(e.x,e.y,10,8,u,.28),i.polvo(e.x,e.y,6,4,["#b890c8","#8a5aa0"],.8),s.sacude(.6),p(.5),f("choque",{lado:d});break}case"suelo":{let x=e.fza,g=this.p[e.q].id==="crupier"?"#ffa82a":"#3ad0ff";x>14?this.crater(e.x,2.6+x*.05,x,this.tec(r[1-e.q]).tinte):x>5&&(i.polvo(e.x,0,5,4,["#e8c8d8","#b890c8"],.6,{plano:1}),i.sello(5,e.x,.05,0,1.6,.4,"#fff"),s.sacude(.22),f("caida",{lado:d}));break}case"poder":{let x=Mi[o.id][o.desp?1:0];i.sello(1,e.x,e.y,0,1.8,.45,x[0]),f(e.n==="desp"?"despPre":e.n==="defin"?"definPre":e.n==="rayo"?"rayoPre":"prende",{lado:d}),(e.n==="defin"||e.n==="desp")&&(n.destello(.5,x[2]),i.sello(4,e.x,e.y+.5,.6,4.5,.5,x[2]),this.osc=1),e.n!=="desp"&&f("grito",{quien:o.id,lado:d}),this.rotulo&&this.rotulo(e.q,e.n);break}case"rayo":i.sello(1,e.x+o.mira,e.y,.2,3,.55,c.rayo[0]),i.sello(5,e.x,.05,0,3.4,.6,c.rayo[0]),i.polvo(e.x,0,8,6,["#e8c8d8","#b890c8"],.8,{plano:1}),n.destello(.55,c.rayo[0]),n.tinte(c.tinte,.5,2),s.sacude(.7),p(.8),f("rayo",{lado:d,quien:o.id});break;case"finrayo":f("finrayo");break;case"aviso":this.av={x:e.x,t:0},f("aviso",{lado:d});break;case"castillo":i.castillo(e.x),this.crater(e.x,2.8,18,"#ffc02a"),i.cartas(e.x,.5,20,9,{arriba:7}),i.sello(0,e.x,.6,.3,2.6,.35,"#ffd21f"),f("naipes",{lado:d}),this.av=null;break;case"globo":{i.sello(1,e.x,e.y,.2,4.2,.6,"#ff5a8c"),i.sello(0,e.x,e.y,.3,3.2,.35,"#ffd23a");for(let x of["#ff2a4c","#18c8e0","#ffc01f","#7a3cff"])i.explota(e.x,e.y,22,x,15,{grav:9,tam:.13});i.trozos(e.x,e.y,22,8,["#ff2a4c","#ff6a8c","#c8102e"],.35),n.tinte("#ff4a9a",.8),v(1,"#ff9ad0"),s.sacude(.8),p(1),f("globazo",{lado:d});break}case"giro":f("giro",{lado:o.x/12});break;case"rafaga":i.sello(1,e.x,e.y,.2,4,.7,"#ffffff"),i.estallidoRayos(e.x,e.y,10,4,"#ffe23a",!1,.5,.16),v(2,"#ffd91f"),s.sacude(.9),f("golpeX",{lado:d}),f("rafaga"),this.rotulo&&this.rotulo(-1,"rafaga");break;case"cruce":{let x=e.n%2?"#ffd21f":"#5fe6ff";i.sello(0,e.x,e.y,.4,Lt(1,1.9),.2,x,Lt(0,6)),i.sello(2,e.x,e.y,.3,Lt(1.1,1.7),.24,x,Lt(0,6)),i.explota(e.x,e.y,12,x,12),e.n%3===0&&(i.sello(1,e.x,e.y,.2,2.6,.4,"#fff"),i.estallidoRayos(e.x,e.y,4,2.6,e.n%2?"#ff2038":"#8a5aff",!0,.25,.13),n.tinte(x,.35,6)),s.sacude(.3),p(.35),f("golpe",{lado:d,tono:Lt(.85,1.3)});break}case"duelo":i.sello(1,e.x,e.y,.2,5,.8,"#ffffff"),v(3,"#ffffff"),s.sacude(1),f("golpeX",{lado:d}),f("duelo"),this.rotulo&&this.rotulo(-1,"duelo");break;case"finduelo":f("finrayo"),this.megaExplosion(e.x,e.y,c,1);break;case"despierta":{let x=Mi[o.id][1],g=c.rayo[0];for(let m=0;m<3;m++)setTimeout(()=>i.sello(1,e.x,e.y,.1,4+m*2.5,.8,x[0]),m*90);i.sello(0,e.x,e.y,-.2,3.2,.5,x[1]),i.explota(e.x,e.y,60,x[0],22,{tam:.15}),i.estallidoRayos(e.x,e.y,12,5,x[0],!1,.6,.2),this.crater(e.x,4,24,x[0]),i.piedras(e.x,.1,22,13,Wi[this.lugar.lugar],.4,{grav:9}),v(3,Rp[o.id].tinta),n.destello(.5,x[2]),n.tinte(c.tinte,.7,1.4),s.sacude(1),s.golpe(-.6),this.osc=0,o.id==="crupier"&&i.cartas(e.x,e.y,34,12),this.p[e.q].ener=1,f("despierta",{quien:o.id}),f("grito",{quien:o.id,largo:1}),this.rotulo&&this.rotulo(e.q,"despierta");break}case"cine":v(2,c.tinta),s.sacude(.8),this.osc=0,f("golpeX",{lado:d}),i.sello(0,e.x,e.y,.3,3,.4,"#fff"),this.cin={};break;case"cinegolpe":{if(e.fza>=4){this.megaExplosion(e.x,e.y,c,1.6);break}let x=e.n?["#ffd21f","#ff3a4a","#3adf7a"][e.n%3]:c.rayo[0];i.sello(0,e.x,e.y,.4,2.4,.32,x,Lt(0,6)),i.sello(1,e.x,e.y,.2,2.6,.45,x),i.explota(e.x,e.y,30,x,15),o.id==="crupier"&&i.cartas(e.x,e.y,6,9),i.polvo(e.x,e.y,4,4,"#d8b0e0",.8),s.sacude(e.fza>1?.8:.45),p(.6),this.p[1-e.q].dest=.9,e.fza>1?(v(1,c.tinta),this.crater(o.x,2,14,c.tinte)):n.tinte(x,.5,5),f(e.fza>1?"golpeF":"boom",{lado:d,tono:Lt(.9,1.2)});break}case"ko":this.fogon(e.x,e.y,2.4,"#ffe23a"),v(3,"#ff2a3a"),n.destello(.8,"#fff"),n.tinte("#ff3040",1,1.1),i.sello(1,e.x,e.y,.2,6,1,"#fff"),i.sello(0,e.x,e.y,.3,4.5,.7,"#ffe23a"),i.estallidoRayos(e.x,e.y,12,6,"#ff2038",!0,.6,.26),i.explota(e.x,e.y,90,"#ffd21f",22,{tam:.16}),s.sacude(1),s.golpe(1.3),f("ko"),f("golpeX",{});break;case"tiempo":f("campana");break;case"pelea":f("gong"),t.ronda===1&&this.parte();break;case"ronda":this.cambia(t);break;case"fin":f("victoria");break}}especial(t,e,i,n,s,r){let o=this.fx,c=this.post,l=this.cam,u=t.f[e.q],f=u?this.tec(u):null,d=u?Mi[u.id][u.desp?1:0]:null,p=Wi[this.lugar.lugar],v=["#ff2a4c","#18c8e0","#ffc01f","#7a3cff","#3ddc5a","#ff7ac0"],x=(g,m)=>setTimeout(()=>{this.est===t&&g()},m);switch(e.k){case"golpe":{if(!e.serie)return!1;let g=u.id==="crupier",m=u.paso%2?.75:-.6,_=e.fza>2,T=_?5:2.5;if(l.gira((u.paso%2?1:-1)*Lt(.25,.5)),g&&(e.serie==="c1"||_)&&o.relampago([e.x-Math.cos(m)*T*.7,e.y-Math.sin(m)*T*.7,.5],[e.x+Math.cos(m)*T*.7,e.y+Math.sin(m)*T*.7,.5],"#ffd21f",_?.34:.16,_?.2:.1,.03),_)return o.cartas(e.x,e.y,10,11),g||o.confeti(e.x,e.y,40,10,v,.3),!1;let M=Math.atan2(e.dy,e.dx||.01);return o.sello(0,e.x,e.y,.45,e.fza>1?1.25:.8,.15,d[0],Lt(0,6)),o.sello(1,e.x,e.y,.3,e.fza>1?1.7:1,.3,d[0]),o.explota(e.x,e.y,e.fza>1?18:9,d[0],12,{dir:M,abre:1}),g?o.cartas(e.x,e.y,3,8):o.confeti(e.x,e.y,9,7,v,.24),e.fza>1&&(o.estallidoRayos(e.x,e.y,4,1.8,d[1],!0,.22,.1),c.tinte(f.tinte,.34,5),n(.28)),this.p[1-e.q].dest=.45,this.fogon(e.x,e.y,.9,d[0]),l.sacude(e.fza>1?.5:.25),l.golpe(e.fza>1?.6:.25),i(e.fza>1?"golpeF":"golpe",{lado:r,tono:Lt(.9,1.1)+u.paso*.05}),i(g?"carta":"aireG",{lado:r}),e.y<.9&&e.dy<-3&&this.crater(e.x,1.5,8,f.tinte),!0}case"serie":return c.destello(.12,d[2]),o.sello(1,e.x,e.y,.2,2.2,.4,d[0]),o.sello(4,e.x,e.y+.5,.5,2.2,.25,d[0],.3),this.p[e.q].ener=.35,i("serie",{lado:r,quien:u.id}),this.rotulo&&this.rotulo(e.q,e.n),!0;case"salta":return o.sello(4,e.x,e.y,.2,1.6,.2,"#ffffff",.4),this.p[e.q].estela("#ffffff",1.2),i("tele",{lado:r,tono:Lt(.9,1.2)}),!0;case"remate":{let g=d[0];for(let m=0;m<3;m++)x(()=>o.sello(1,e.x,e.y,.2,3.4+m*1.8,.7,m%2?"#fff":g),m*80);return o.sello(0,e.x,e.y,.4,3.8,.5,g),o.estallidoRayos(e.x,e.y,12,5,"#ff2038",!0,.5,.24),o.explota(e.x,e.y,70,g,22,{tam:.16}),u.id==="crupier"?o.cartas(e.x,e.y,22,14):o.trozos(e.x,e.y,26,12,v,.36),s(3,f.tinta),c.tinte(f.tinte,.95,1.6),l.sacude(1),l.golpe(1.2),this.fogon(e.x,e.y,2,g),i("golpeX",{lado:r}),i(u.id==="crupier"?"naipes":e.n==="c2"?"campana":"globazo",{lado:r}),this.remato&&this.remato(e.q),!0}case"remata":return s(3,"#ff2a3a"),c.destello(.7,"#ff5a5a"),o.sello(0,e.x,e.y,.4,4,.6,"#ff2a3a"),o.sello(1,e.x,e.y,.2,5,.9,"#fff"),o.explota(e.x,e.y,60,"#ffd21f",18),l.sacude(1),i("golpeX"),i("remata"),!0;case"cae":return o.polvo(e.x,0,5,3,["#e8c8d8","#b890c8"],.6,{plano:1}),i("caida",{lado:r}),i("ko"),!0;case"ficha":return o.sello(1,e.x,e.y,.2,2,.4,d[0]),o.sello(0,e.x,e.y,.4,1.5,.25,"#fff6d0"),l.sacude(.35),i("ficha",{lado:r}),!0;case"finficha":return o.trozos(e.x,e.y,12,8,["#d8142f","#fff8e6","#ffc93a"],.3),o.sello(1,e.x,e.y,.2,1.6,.35,"#ffe23a"),i("vidrio",{lado:r,vol:.4}),!0;case"dados":return i("dados",{lado:r}),this.av={x:e.x,t:0},!0;case"dadocae":return this.crater(e.x,1.5+e.num*.22,8+e.num*2,e.num>4?"#ffd21f":"#ff3a4a"),o.sello(1,e.x,1.1,.6,1.4+e.num*.25,.6,"#fff"),this.letrero&&this.letrero(e.num,this.aPantalla(e.x,2.1)),i("dadocae",{lado:r,tono:1.3-e.num*.07}),!0;case"caja":return o.polvo(e.x,0,4,3,"#e8c8d8",.4,{plano:1}),o.sello(5,e.x,.06,0,1.3,.5,d[0]),i("caja",{lado:r}),!0;case"resorte":return o.sello(1,e.x,e.y+1,.3,3.2,.5,"#ffd23a"),o.sello(0,e.x,e.y+1,.3,2.6,.35,"#ff3a5c"),o.trozos(e.x,e.y+.6,34,11,v,.32),o.estallidoRayos(e.x,e.y+1,6,2.4,"#ffd23a",!1,.3,.12),c.tinte("#ff4a9a",.7),l.sacude(.7),this.fogon(e.x,e.y+1,1.8,"#ffd23a"),i("resorte",{lado:r}),!0;case"fincaja":return o.explota(e.x,e.y,16,"#ffc01f",7),o.trozos(e.x,e.y,8,6,["#d8142f","#ffc01f","#3a1a8c"],.25),!0;case"auto":return o.polvo(e.x,0,8,6,["#e8c8d8","#b890c8"],.8,{plano:1}),o.sello(5,e.x,.06,0,2.2,.5,d[0]),c.u.lin.value=1,c.u.linC.value.set(d[2]),l.sacude(.4),i("bocina",{lado:r}),i("embiste",{lado:r}),!0;case"choca":return o.sello(1,e.x,e.y,.3,3,.5,"#7af0ff"),o.sello(0,e.x,e.y,.4,2.6,.35,"#fff"),o.trozos(e.x,.4,22,11,["#d8142f","#ffc01f","#fff8e6","#3a1a8c"],.4),o.estallidoRayos(e.x,e.y,7,2.6,"#7af0ff",!1,.35,.13),l.sacude(.8),n(.7),i("choque",{lado:r}),i("vidrio",{lado:r,vol:.5}),!0;case"fatal":return s(3,f.tinta),c.destello(1,d[2]),l.sacude(.6),this.fi={v:0,m:0},i("fatal"),this.rotulo&&this.rotulo(e.q,"fatal"),!0;case"finfatal":return this.cosas.limpia(),!0;case"hito":return this.hito(t,e,i,s,v,x),!0}return!1}hito(t,e,i,n,s,r){let o=this.fx,c=this.post,l=this.cam,u=t.fatal,f=u.x,d=u.mira,p=e.n,v=(x,g)=>{o.polvo(x,0,6,5,["#e8c8d8","#b890c8"],.7,{plano:1}),o.sello(5,x,.06,0,g,.5,"#ffe23a"),l.sacude(.5)};if(/^naipe/.test(p)){let x=f+{naipe1:-1,naipe2:1,naipe3:0,naipe4:2.3}[p];v(x,2),o.estallidoRayos(x,.2,4,1.6,"#ffd21f",!1,.25,.1),i("muro")}else if(p==="techo")i("muro",{tono:.7}),l.sacude(.4);else if(p==="chasquido"){let x=this.p[u.q].manos(d).t;o.sello(4,x.x,x.y,.5,2,.4,"#fff"),o.sello(1,x.x,x.y,.4,1.5,.5,"#ffe23a"),c.destello(.4,"#fff6d0"),i("chasquido")}else if(p==="encierra"){n(2,"#ffd21f"),c.destello(1,"#fff6d0");for(let x=0;x<3;x++)r(()=>o.sello(1,f,1.5,.3,3+x*1.6,.7,x%2?"#fff":"#ffd21f"),x*90);o.sello(0,f,1.5,.4,4,.5,"#ffe23a"),o.cartas(f,1.5,34,13),o.explota(f,1.5,80,"#ffd21f",20,{tam:.15}),this.fogon(f,1.5,2.5,"#ffd21f"),l.sacude(.9),i("encierra")}else if(p==="muestra"){let x=this.p[u.q].manos(d).t;o.sello(4,x.x+.2,x.y+.6,.5,.9,.4,"#ffe23a"),i("carta"),i("siete")}else if(p==="lanza")i("dash"),i("giro");else if(p==="corta"){let x=f-d*.7,g=2.25;n(3,"#fff6d0"),o.relampago([x-4.4,g-2.7,.6],[x+4.4,g+2.7,.6],"#ffffff",.55,.3,.015),o.relampago([x-4.4,g-2.7,.6],[x+4.4,g+2.7,.6],"#ffe23a",.7,.5,.02),o.sello(4,x,g,.6,6,.5,"#fff",.55),l.sacude(.8),i("tajo")}else if(p==="estalla"){let x=f-d*.7,g=2.25;o.explota(x,g,130,"#ffb02a",17,{tam:.17}),o.explota(x,g,60,"#ff5a1c",12,{tam:.2,vida:1.7,grav:1}),o.cartas(x,g,46,12,{arriba:2}),o.polvo(x,g,16,6,["#ffb04a","#ff6a2a","#a04ac8"],1.3,{sube:2});for(let m=0;m<4;m++)r(()=>o.sello(1,x,g,.3,3+m*2,.9,m%2?"#fff":"#ffd21f"),m*100);o.sello(0,x,g,.4,5,.8,"#ffe23a"),o.estallidoRayos(x,g,9,5,"#ffb02a",!1,.5,.09),n(2,"#ffb050"),c.tinte("#ffb02a",.8,1.6),c.destello(.35,"#fff6d0"),this.fogon(x,g,2.6,"#ffb02a"),l.sacude(1),i("explosion"),i("monedas")}else if(p==="agarra")i("risa");else if(/^sopla/.test(p)){this.fi.m+=.36,this.fi.v+=3.2;let x=this.p[1-u.q].hueso("pecho");o.sello(1,x.x,x.y,.5,1.6+this.fi.m,.4,"#ff8ab0"),l.sacude(.25),l.golpe(.4),i("sopla",{tono:.8+this.fi.m*.5})}else if(p==="nudo")i("nudo"),l.sacude(.2);else if(p==="suelta")i("sube");else if(p==="pincha")i("carta");else if(p==="revienta"){let x=this.p[1-u.q].hueso("pecho"),g=x.x,m=x.y;n(3,"#ff5a9a");for(let _=0;_<3;_++)r(()=>o.sello(1,g,m,.3,3+_*1.7,.9,s[_]),_*80);o.sello(0,g,m,.5,5.5,.7,"#ffe23a");for(let _ of s)o.explota(g,m,34,_,19,{tam:.16,grav:8});o.confeti(g,m,130,11,s,.34),r(()=>o.confeti(g,m+1,70,6,s,.3),160),o.estallidoRayos(g,m,14,5,"#ff2a6c",!1,.5,.2),c.tinte("#ff4a9a",.9,1),c.destello(.9,"#fff"),this.fogon(g,m,2.6,"#ff8ac0"),l.sacude(1),i("globazo"),i("explosion",{vol:.6}),i("vitoreo")}else p==="cae"&&(o.polvo(f,0,3,2,"#e8c8d8",.4,{plano:1}),i("bocina2"),i("risa"))}remata(t,e,i){let n=t.fatal,s=this.fi||(this.fi={v:0,m:0}),r=this.p[1-n.q];s.a=s.a||0;for(let c=0;c<2;c++){let l=e/2;s.v+=((s.m-s.a)*190-s.v*11)*l,s.a+=s.v*l}let o=Math.max(0,s.a);if(this.cosas.inf=o,n.id==="payaso"&&n.t>60){let c=r.infla=r.infla||{};c[0]=1+o*1.35,c[1]=1+o*1.75,c[2]=1+o*1.3,c[3]=1+o*.6,c[4]=1+o*.22;for(let l of[5,6,9,10])c[l]=1+o*.5;for(let l of[7,8,11,12])c[l]=1+o*.2;for(let l=13;l<19;l++)c[l]=1+o*.35;r.dest=Math.max(r.dest,n.t>270&&n.t<304&&n.t%6<3?.3:0)}return n.id==="crupier"?n.t<300?.62:.45:n.t<196?.45:.3}crater(t,e,i,n){let s=this.fx,r=Wi[this.lugar.lugar];this.lugar.crater(t,e,n),s.sello(5,t,.06,0,e*1.6,.6,"#ffffff"),s.sello(1,t,.3,.1,e*1.2,.5,n),s.sello(0,t,.35,.3,e*1.05,.38,n),s.piedras(t,.05,16,9+i*.2,r,.42),s.trozos(t,.1,12,7,r,.45),s.polvo(t,0,12,7,["#c8a0d8","#9a6ab8","#e8c0d0"],1.15,{plano:1}),s.polvo(t,.2,5,4,["#8a5aa8"],1,{sube:3}),s.explota(t,.2,34,n,15,{dir:Math.PI/2,abre:1.2}),this.cam.sacude(.85),this.cam.golpe(.5),this.post.u.cen.value.copy(this.aPantalla(t,.3)),this.post.u.radial.value=1,this.post.tinte(n,.6,3.4),this.son.toca("crater",{lado:t/12})}megaExplosion(t,e,i,n){let s=this.fx,r=i.rayo[0];for(let o=0;o<4;o++)setTimeout(()=>{s.sello(1,t,e,.1,(4+o*2.4)*n,.95,o%2?"#ffffff":r),s.sello(5,t,.06,0,(4+o*2)*n,.8,r)},o*110);s.sello(0,t,e,.3,4*n,.7,r),s.sello(3,t,e,.4,3.4*n,.5,r),s.explota(t,e,130,r,26,{tam:.18}),s.explota(t,e,50,"#fff",20,{tam:.12}),s.polvo(t,e,34,11,["#a06ac8","#d898c0","#6a4a9c","#ffc89a"],1.9*n,{vida:1.9,sube:2}),s.piedras(t,Math.min(e,1),30,15,Wi[this.lugar.lugar],.55,{grav:11}),s.trozos(t,.2,34,13,Wi[this.lugar.lugar],.7),s.cartas(t,e,20,12),s.estallidoRayos(t,e,14,7*n,"#ff2038",!0,.7,.28),e<3&&this.lugar.crater(t,5.5*n,r),this.post.impacto([[.06,"#fffdf4","#08030c",1],[.05,"#08030c","#fffdf4",2],[.09,i.tinta,"#12051c",3]],this.aPantalla(t,e)),this.post.destello(1,"#fffbe6"),this.post.tinte(i.tinte,.85,1),this.post.u.radial.value=1.4,this.cam.sacude(1),this.son.toca("explosion",{}),this.son.toca("trueno",{})}parte(){this.grieta=1;let t=this.fx;this.post.impacto([[.05,"#fffdf4","#08030c",1],[.06,"#ffb050","#12051c",2]],this.aPantalla(0,0)),this.cam.sacude(1);for(let e=-6;e<4;e+=1.1)t.relampago([0,.1,e],[Lt(-2,2),Lt(1,3.5),e+Lt(-1,1)],e%2>.5?"#ffc23a":"#4ac8ff",.7,.13,.6);for(let e=0;e<5;e++)t.sello(5,0,.06,-5+e*2,2.4,.7,e%2?"#ffc23a":"#4ac8ff");t.piedras(0,0,22,11,Wi.feria,.4,{grav:10}),t.polvo(0,0,10,6,["#c8a0d8","#9a6ab8"],1,{plano:1}),this.son.toca("grieta",{})}cambia(t){let e=Ap[Math.min(2,t.ronda-1)];this.fx.limpia(),this.fx.rayos.forEach(i=>{i.fuera.visible=i.dentro.visible=i.cabeza.visible=!1}),this.lugar.pon(e),this.aura.limpia(),this.fx.trozos(0,1,90,16,[...Wi.feria,...Wi[e]],1),this.post.destello(1.2,"#fff6e0"),this.post.tinte(e==="islas"?"#ffb070":"#9a5aff",.8,1.2),this.cam.ultima=null,this.grieta=e==="feria"?1:0,this.p.forEach(i=>{i.act=null}),this.son.toca("explosion",{vol:.5})}sigue(t,e,i,n){let s=t.f,r=this.fx,o=n.LUCHADORES,c=n.PODERES,l=this.post.u;l.lin.value*=Math.exp(-5*e);let u=t.pausa?.8:0,f=this.lugar.up;for(let d=0;d<2;d++){let p=s[d],v=this.p[d],x=s[1-d],g=Mi[p.id][p.desp?1:0],m=this.tec(p),[_,T]=i[d],M=o[p.id].alto,w=v.manos(p.mira),S=this.an[d],R=(w.a.x+w.t.x)/2,y=(w.a.y+w.t.y)/2,A=p.desp?.78:0,C=p.desp?3.1:2.4;if(["golpe","embiste","tira","atras","arriba","dolor","bloquea"].includes(p.e)&&(A=Math.max(A,.55)),p.e==="embiste"&&(A=1,C=1.6,Math.random()<e*30&&v.estela(null,.8)),p.e==="vuela"&&(A=Math.max(A,p.fuerte?.8:.5)),["rayo","duelo","abajo","rafaga","cine"].includes(p.e)&&(A=Math.max(A,.95),C=3.6),(p.e==="carga"||p.e==="desp"||p.e==="defin")&&(A=1.05,C=4.6),p.combo>2&&(A=Math.max(A,Math.min(1.12,.7+p.combo*.022))),p.e==="serie"&&(A=1.15,C=4.2,Math.random()<e*16&&v.estela(null,.7)),(p.e==="adel"||p.e==="retr")&&(A=Math.max(A,.9)),x.e==="serie"&&(A=Math.min(A,.4)),t.fatal&&(A=Math.min(A,.26)),(p.e==="mareado"||p.e==="fuera"||t.fatal&&d!==t.fatal.q)&&(A=0),(t.fase==="entrada"&&t.tf<80||p.e==="ko"||t.fase==="fin"&&d!==t.ganador)&&(A=0),p.ki>=300&&(A=Math.max(A,.7)),S.z=A,v.viento+=((A>.3?Math.min(1,A):.08)-v.viento)*(1-Math.exp(-5*e)),this.fza[d]+=(A-this.fza[d])*(1-Math.exp(-(A>this.fza[d]?12:3.2)*e)),S.s=(S.s||3)+(C-(S.s||3))*(1-Math.exp(-6*e)),this.aura.colores(d,g,1-Math.exp(-9*e)),v.filo+=((A>.3?1:.12)-v.filo)*(1-Math.exp(-10*e)),v.ener*=Math.exp(-2.6*e),v.muestra(p.e!=="fuera"&&(p.e!=="tele"||p.t<2)),f.uLuzP.value[d].set(_,0,this.fza[d]*Math.max(.1,1-T*.16),0),f.uLuzC.value[d].set(g[1]),Math.random()<e*26*this.fza[d]*r.q&&r.chispas.echa(r.t,_+Lt(-.6,.6),T+Lt(0,M*.8),Lt(-.3,.3),Lt(-.4,.4),Lt(1.5,4),0,Lt(.35,.8),new xt(g[0]),Lt(.05,.12),.8,-1,.6),p.desp&&Math.random()<e*5&&r.relampago([_+Lt(-.4,.4),T+Lt(.3,M),.3],[_+Lt(-.9,.9),T+Lt(0,M+.4),.3],g[0],.16,.05,.7),p.e==="carga"&&(Math.random()<e*14&&r.relampago([_+Lt(-.5,.5),T+Lt(.2,M),.3],[_+Lt(-1.5,1.5),T+Lt(-.2,M+.7),.2],g[0],.18,.07,.6),Math.random()<e*9*r.q&&r.piedras(_+Lt(-1.2,1.2),.05,1,5,Wi[this.lugar.lugar],.22,{grav:3}),Math.random()<e*2.6&&(r.sello(5,_,.06,0,2.4,.6,g[0]),r.polvo(_,0,3,5,"#d8b8e0",.5,{plano:1})),this.cam.sacude(e*1.5),this.son.sigue&&this.son.sigue("carga"+d,.5)),p.e==="golpe"&&p.t===o[p.id].golpes[p.ata].ini+1&&S.arco!==t.t&&o[p.id].golpes[p.ata].arco){S.arco=t.t;let O=g[0],F={fArr:1.3,g4:1.3,fAba:-1.3,f:0}[p.ata]||0;r.sello(2,_+p.mira*.7,T+1.15,.25,p.ata==="f"?1.75:1.6,.26,O,p.mira>0?F:Math.PI-F,1)}p.e==="arriba"&&p.t>c.arriba.ini&&p.t<c.arriba.ini+c.arriba.act&&t.t%4===0&&S.gi!==t.t&&(S.gi=t.t,p.id==="crupier"?(r.sello(2,_,T+.95,.2,1.5,.22,g[0],Lt(0,6.28),.55),r.cartas(_,T+1,2,7)):r.sello(0,_+p.mira*Lt(1.2,2),T+Lt(.8,1.9),.3,.8,.16,g[0]),v.estela(null,.5));let D=T+M*.66,N=p.desp?.62:.48;if(p.e==="rayo"){if(p.t<c.rayo.ini){let O=p.t/c.rayo.ini;if(r.bola(d,R,y,.08+O*.34*(p.desp?1.3:1),m.rayo),u=Math.max(u,O*.55),Math.random()<e*60*r.q){let F=Lt(0,6.28),H=Lt(1,2.2);r.chispas.echa(r.t,R+Math.cos(F)*H,y+Math.sin(F)*H,0,-Math.cos(F)*H*5,-Math.sin(F)*H*5,0,.28,new xt(m.rayo[0]),.1,2.2,0,.8)}Math.random()<e*16&&r.relampago([R,y,.2],[R+Lt(-1,1),y+Lt(-1,1),.2],m.rayo[0],.12,.06,.6),this.cam.sacude(e*1.4*O)}else if(p.t<=c.rayo.ini+c.rayo.act+7){let O=p.t>c.rayo.ini+c.rayo.act?Math.max(0,1-(p.t-c.rayo.ini-c.rayo.act)/7):Math.min(1,(p.t-c.rayo.ini+1)/5),F=Math.max(.8,p.largo);r.rayo(d,_+p.mira*.75,T+M*.66,p.ang,p.mira,F,N*1.15,m.rayo,O);let H=r.rayos[d].fin;if(Math.random()<e*40){let Y=Lt(0,1);r.relampago([_+p.mira*.8,D,.3],[_+p.mira*(1+F*Y),D+Math.sin(p.ang)*F*Y+Lt(-1,1),.4],m.rayo[0],.12,.08,.5)}r.explota(H[0],H[1],2,m.rayo[0],12),this.cam.sacude(e*3.4),l.radial.value=Math.max(l.radial.value,.18),this.son.sigue&&this.son.sigue("rayo",.7,p.id),f.uLuzP.value[d].z=2.4,(p.ang<-.05||T<.5)&&Math.random()<e*20*r.q&&r.piedras(_+p.mira*Lt(1,F),.05,1,5,Wi[this.lugar.lugar],.2),p.id==="crupier"&&Math.random()<e*22*r.q&&r.cartas(_+p.mira*Lt(1,Math.min(9,F)),D,1,4,{tam:.4})}}if(p.e==="abajo"&&p.id==="payaso"&&p.t<c.abajo.ini){let O=gl(p.t/c.abajo.ini);r.globo.visible=!0,r.globo.position.set(_,T+1,0),r.globo.scale.setScalar(.4+O*1.5),r.globo.material.uniforms.c.value.set(O>.7&&Math.floor(p.t/2)%2?"#ffffff":"#ff3b6c"),this.cam.sacude(e*2)}}if(s.some(d=>d.e==="abajo"&&d.id==="payaso"&&d.t<c.abajo.ini)||(r.globo.visible=!1),this.av){this.av.t+=e;let d=Math.min(1,this.av.t/.25);f.uAviso.value.set(this.av.x,0,.6+.4*Math.sin(this.av.t*40),2.2-d*.9),this.av.t>.6&&(this.av=null)}else f.uAviso.value.z=0;for(let d of s)d.e==="serie"?u=Math.max(u,.46):d.combo>9&&t.fase==="pelea"&&(u=Math.max(u,Math.min(.34,.12+d.combo*.008)));t.fase==="remate"&&(u=Math.max(u,.5)),t.fatal?u=Math.max(u,this.remata(t,e,i)):this.fi&&(this.fi=null,this.p.forEach(d=>{d.infla=null})),this.luz*=Math.exp(-9*e);for(let d of s)d.e==="rayo"&&d.t>c.rayo.ini&&d.t<c.rayo.ini+c.rayo.act&&this.fogon(d.x+d.mira*1.4,d.y+1.2,1.3,this.tec(d).rayo[0]);ui.uPunto.value.w=this.luz,this.cosas.cuadro(t,this.p,i,e,d=>this.col(d)),this.estelas.cuadro(t,this.p,d=>this.col(d),e),t.duelo&&this.choque(t,i,o,e),t.cine?u=Math.max(u,this.cinema(t,e,i)):(r.cabezon.visible=!1,this.rc&&(r.ruedaC.forEach(d=>d.visible=!1),this.rc=0)),l.osc.value+=(u-l.osc.value)*(1-Math.exp(-9*e)),r.tiros(t.pr,s,e)}choque(t,e,i,n){let s=this.fx,r=t.duelo,o=t.f[0].x<=t.f[1].x?0:1,c=t.f[o],l=t.f[1-o],u=o?1-r.p:r.p,f=e[o][0]+.8,d=e[1-o][0]-.8,p=f+(d-f)*(.08+u*.84),v=e[o][1]+i[c.id].alto*.66,x=e[1-o][1]+i[l.id].alto*.66,g=(v+x)/2,m=1+Math.sin(t.t*.7)*.08;if(s.rayo(o,f,v,Math.atan2(g-v,p-f),1,Math.max(.6,Math.hypot(p-f,g-v)),.6*m,this.tec(c).rayo),s.rayo(1-o,d,x,Math.atan2(g-x,d-p),-1,Math.max(.6,Math.hypot(p-d,g-x)),.6*m,this.tec(l).rayo),Math.random()<n*22){let T=Lt(0,6.28),M=Lt(2,4.6);s.relampago([p,g,.4],[p+Math.cos(T)*M,g+Math.sin(T)*M,.3],Math.random()<.5?this.tec(c).rayo[0]:this.tec(l).rayo[0],.22,.13,.5,Math.random()<.3)}Math.random()<n*9&&(s.sello(1,p,g,.2,Lt(1.6,3.4),.45,Math.random()<.5?"#fff":this.tec(c).rayo[0]),s.sello(0,p,g,.5,Lt(1.3,2.2),.22,Math.random()<.5?this.tec(c).rayo[0]:this.tec(l).rayo[0],Lt(0,6))),t.t%3===0&&s.sello(3,p,g,.5,Lt(1.1,1.5),.08,t.t%2?this.tec(c).rayo[0]:this.tec(l).rayo[0]),s.explota(p,g,3,Math.random()<.5?this.tec(c).rayo[0]:this.tec(l).rayo[0],17),Math.random()<n*8*s.q&&s.piedras(p+Lt(-3,3),.05,1,8,Wi[this.lugar.lugar],.35,{grav:6}),this.cam.sacude(n*4.4),this.post.u.cen.value.copy(this.aPantalla(p,g)),this.post.u.radial.value=Math.max(this.post.u.radial.value,.4),this.post.u.lin.value=Math.max(this.post.u.lin.value,.45),this.son.sigue&&this.son.sigue("rayo",1,c.id),this.px=p;let _=this.lugar.up.uLuzP.value;_[0].z=_[1].z=2.6}cinema(t,e,i){let n=t.cine,s=n.t,r=this.fx,o=t.f[1-n.q],c=t.f[n.q],l=this.tec(c),u=this.cin||(this.cin={}),f=(x,g)=>g&&!u[x]?(u[x]=1,!0):!1,d=n.mira,p=i[1-n.q][0],v=i[1-n.q][1]+1;if(n.id==="crupier"){if(s>50&&s<212){this.rc=1;let x=gl((s-52)/24),g=gl((s-196)/15);if(r.ruedaC.forEach((m,_)=>{m.visible=!0;let T=_/12*Math.PI*2+this.reloj*(.9+(s>148?2.4:0)),M=(5.4-x*2.6)*(1-g*.85);m.position.set(p+Math.cos(T)*M,v+Math.sin(T)*M*.96,.2+Math.sin(T*2)*.3),m.rotation.set(0,(1-x)*9,T-Math.PI/2),m.scale.setScalar(Math.max(.01,Math.min(1,(s-50-_*1.3)/9))*(1+.06*Math.sin(this.reloj*20+_)))}),f("ab",s>53)&&this.son.toca("naipes",{}),Math.random()<e*9){let m=Lt(0,6.28);r.relampago([p+Math.cos(m)*2.8,v+Math.sin(m)*2.8,.4],[p,v,.2],"#ffe23a",.2,.09,.5)}f("gira",s>60)&&this.son.toca("giro",{})}if(f("chas",s>=130)){let x=this.p[n.q].manos(c.mira);r.sello(4,x.t.x,x.t.y,.4,1.8,.4,"#fff"),r.sello(1,x.t.x,x.t.y,.3,1.4,.5,"#ffe23a"),this.son.toca("chasquido",{}),this.rotulo&&this.rotulo(n.q,"siete")}return s<205?.5:0}if(s<62&&f("ag",s>2)&&this.son.toca("grito",{quien:"payaso"}),s>66&&s<212){let x=gl((s-66)/80),g=this.p[n.q],m=.2+x*2.5;r.cabezon.visible=!0;let _=c.x,T=c.y+3+m,M=Math.max(0,(s-170)/42),w=M*M;r.cabezon.position.set(_+(p-_)*w,T+(v-.2-T)*w,0),r.cabezon.scale.setScalar(m*(1+Math.sin(this.reloj*22)*.012)),r.cabezon.rotation.set(Math.sin(this.reloj*2)*.06,d*(.35-.1)+Math.PI*0,M*-d*.6),r.cabezon.material.uniforms.e.value=.1+x*.25+.1*Math.sin(this.reloj*16);let S=r.cabezon.position;if(s<168){if(Math.random()<e*90*r.q){let R=Lt(0,6.28),y=m+Lt(1.5,3.5);r.chispas.echa(r.t,S.x+Math.cos(R)*y,S.y+Math.sin(R)*y,0,-Math.cos(R)*y*2.6,-Math.sin(R)*y*2.6,0,.4,new xt(Math.random()<.5?"#ff7a1c":"#ff3a6c"),.16,1.5,0,.9)}if(Math.random()<e*14){let R=Lt(0,6.28);r.relampago([S.x+Math.cos(R)*m,S.y+Math.sin(R)*m,.5],[S.x+Math.cos(R+Lt(-.6,.6))*(m+1.8),S.y+Math.sin(R)*(m+1.8),.3],"#ff2a4a",.2,.12,.6,Math.random()<.5)}Math.random()<e*5&&r.sello(1,S.x,S.y,-.3,m*1.9,.5,"#ff5a3a"),this.post.tinte("#ff2a48",.22+x*.2,3),this.son.sigue&&this.son.sigue("rayo",.55,"payaso")}else r.explota(S.x,S.y,4,"#ff7a1c",12),this.cam.sacude(e*5),this.post.u.radial.value=.5;f("risa",s>84)&&this.son.toca("risa",{}),f("tira",s>=170)&&(this.son.toca("embiste",{}),this.son.toca("grito",{quien:"payaso",largo:1}),r.sello(1,S.x,S.y,.2,5,.6,"#fff"),this.rotulo&&this.rotulo(n.q,"risa")),s>=211&&(r.cabezon.visible=!1),this.cam.sacude(e*1.6)}else r.cabezon.visible=!1;return s>60&&s<168?.28:0}dibuja(t,e,i,n){let s=this.cam.c,r=this.W>this.H,o=this.menu&&r?-.17:0,c=this.menu?r?0:.16:this.tactil?r?.05:.2:0;this.cam.aire=this.tactil&&!this.menu&&r?1.5:0,o||c?s.setViewOffset(this.W,this.H,o*this.W,c*this.H,this.W,this.H):s.view&&s.view.enabled&&s.clearViewOffset(),this.est=t,this.reloj+=e;let l=t.f,u=l.map((v,x)=>{let g=this.an[x],m=g.px==null||Math.abs(v.x-g.px)>1.5?v.x:g.px+(v.x-g.px)*i,_=g.py==null||Math.abs(v.y-g.py)>1.5?v.y:g.py+(v.y-g.py)*i;return[m,_]}),f=t.hs>0;l.forEach((v,x)=>{let g=f&&(v.e==="vuela"||v.e==="dolor"||v.e==="bloquea")?(t.hs%2?.07:-.07)*Math.min(1,t.hs/8):0;this.p[x].pinta(v,l[1-x],t,n.LUCHADORES[v.id],n.PODERES,this.reloj,f?e*.25:e,u[x][0]+g,u[x][1],!1)});let d=l.map((v,x)=>({x:u[x][0],y:u[x][1],e:v.e,t:v.t,mira:v.mira,id:v.id,ver:v.e!=="tele"}));this.sigue(t,e,u,n),this.cam.anima(e,d,t,Mp(t,d,0),this.menu),this.lugar.anima(e,this.cam.c,d,this.grieta),this.fx.anima(e),this.post.anima(e),this.aura.calcula(this.escena,this.cam.c,e,this.fza[0],this.fza[1],this.an[0].s||3,this.an[1].s||3,l.map((v,x)=>this.llama(v,x,u[x],n)));let p=this.r;p.setRenderTarget(this.post.rt),p.setClearColor(1181224,1),p.clear(),p.render(this.escena,this.cam.c),this.post.saca(this.aura.a.texture),p.setRenderTarget(null)}llama(t,e,i,n){let s=n.LUCHADORES[t.id].alto,r=this.p[e].hueso("torso"),o=this.an[e],c=Math.abs(i[0]-(o.lx==null?i[0]:o.lx))>1.2,l=t.e==="embiste"||t.e==="vuela";return o.lx=i[0],[r.x,r.y,s*.55,s*(l?.95:.55),c?1:t.e==="embiste"||t.e==="atras"?.8:.95]}guarda(t){t.f.forEach((e,i)=>{this.an[i].px=e.x,this.an[i].py=e.y})}retratos(t){let e=this.r,i={};for(let n of t.ORDEN){let s=new Nr(n,0,{fantasmas:0}),r=new ln,o=t.nueva({quien:[n,n]});r.add(s.grupo),o.fase="pelea",o.f[0].x=0,o.f[1].x=4,s.filo=.2;let c=t.LUCHADORES[n].alto,l=(u,f,d,p,v)=>{let x=new si(v,u/f,.1,50),g=new ze(u,f,{samples:4}),m=new Uint8Array(u*f*4);x.position.set(...d),x.lookAt(...p),x.updateMatrixWorld(),s.u.uAspecto.value=u/f;for(let w=0;w<2;w++)s.pinta(o.f[0],o.f[1],o,t.LUCHADORES[n],t.PODERES,.4,.5,0,0,!1);e.setRenderTarget(g),e.setClearColor(0,0),e.clear(),e.render(r,x),e.readRenderTargetPixels(g,0,0,u,f,m),e.setRenderTarget(null),g.dispose();let _=document.createElement("canvas");_.width=u,_.height=f;let T=_.getContext("2d"),M=T.createImageData(u,f);for(let w=0;w<f;w++)for(let S=0;S<u;S++){let R=(w*u+S)*4,y=((f-1-w)*u+S)*4;for(let A=0;A<3;A++){let C=Math.min(1,m[R+A]/255);M.data[y+A]=255*(C<.0031308?C*12.92:1.055*Math.pow(C,1/2.4)-.055)}M.data[y+3]=m[R+3]}return T.putImageData(M,0,0),_.toDataURL("image/png")};i[n]={cara:l(160,160,[1.7,c-.1,2.3],[.05,c-.24,0],19),cuerpo:l(460,620,[2.2,c*.62,4.2],[.02,c*.52,0],29)}}return i}libera(){this.r.dispose(),this.r.forceContextLoss&&this.r.forceContextLoss()}}});var xl,la,Rh,Gy,Ph,Ch,ae,Nn,Pp,Wy,qy,Cs,Xy,Ip,Lp,Dp,yl,Np=Qe(()=>{xl=Dl(Gr()),{LUCHADORES:la,VIDA:Rh,KI:Gy,GANA:Ph}=xl.default,Ch=["crupier","payaso"],ae=(a,t)=>a.querySelector(t),Nn=(a,t)=>[...a.querySelectorAll(t)],Pp=["La feria partida","Las islas que flotan","El fin del espacio"],Wy={crupier:{lema:"R\xE1pido y de cerca. Encadena golpes y reparte cartas."},payaso:{lema:"Brazos largos y golpes pesados. Llena el aire de globos."}},qy={golpe:"M7 11V7.5a1.6 1.6 0 0 1 3.2 0V10 5.8a1.6 1.6 0 0 1 3.2 0V10 6.6a1.6 1.6 0 0 1 3.2 0v4-1.8a1.5 1.5 0 0 1 3 0V14a6.5 6.5 0 0 1-6.5 6.5h-1A5 5 0 0 1 8 18.400L4.600 14a1.500 1.500 0 0 1 2.400-1.800z",fuerte:"M12 1.500l2.600 6 6.100-2.400-2.400 6.100 4.200 3.300-5.300 1.200.3 6.300-5.500-3.400L6.500 22l.3-6.300-5.300-1.200 4.200-3.300L3.300 5.100l6.100 2.400z",ki:"M12 2c1 4 5.500 6 5.500 11.500A5.500 5.500 0 0 1 12 19.500a5.500 5.500 0 0 1-5.500-6C6.500 10 9 9 9 6c2 1 2.600 2.600 2.600 4.200C12.800 8 13 5 12 2z",poder:"M2 10h9l-2-4 11 6-11 6 2-4H2z",guardia:"M12 2l8 3v6.500c0 5-3.400 8.700-8 10.500-4.600-1.800-8-5.500-8-10.500V5z",dash:"M3 5l8 7-8 7V5zm9 0l9 7-9 7V5z"},Cs=a=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${qy[a]}"/></svg>`,Xy='<h1 class="md-logo" aria-label="Mundos Partidos"><span class="md-l1" aria-hidden="true">Mundos<br>Partidos</span><span class="md-l2" aria-hidden="true">Mundos<br>Partidos</span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M62 -4L55 22L63 34L48 58L56 68L44 104"/></svg></h1>',Ip=a=>`<div class="md-lado md-lado${a}"><div class="md-cara"><img alt="" draggable="false"></div><div class="md-info"><b class="md-nom"></b><div class="md-vida"><i class="md-roja"></i><i class="md-verde"></i></div><div class="md-gan">${"<i></i>".repeat(Ph)}</div></div></div>`,Lp=a=>`<div class="md-pie md-pie${a}"><div class="md-combo" hidden><b translate="no"></b><span>golpes</span><em translate="no"></em><strong></strong></div><div class="md-aviso2"><span class="md-desp" hidden></span><span class="md-fin3" hidden></span></div><div class="md-ki"><i><u></u></i><i><u></u></i><i><u></u></i></div></div>`,Dp=(a,t)=>`<table><thead><tr><th></th>${a.map(e=>`<th>${e}</th>`).join("")}</tr></thead><tbody>${t.map(e=>`<tr><th>${e[0]}</th>${e.slice(1).map(i=>`<td>${i.split(" ").map(n=>/^[a-zé]+$/.test(n)?n:`<kbd translate="no">${n}</kbd>`).join(" ")}</td>`).join("")}</tr>`).join("")}</tbody></table>`,yl=class{constructor(t,e){this.r=t,this.al=e,this.v={},t.insertAdjacentHTML("beforeend",`
    <div class="md-hud" hidden>
      <div class="md-arriba">${Ip(0)}<div class="md-medio"><b class="md-reloj" translate="no">99</b><div class="md-tec"><button type="button" data-a="pausa" aria-label="Pausa"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg></button><span data-volumen="compacto"></span></div></div>${Ip(1)}</div>
      <div class="md-rotulo md-rot0" hidden><b></b></div><div class="md-rotulo md-rot1" hidden><b></b></div>
      <div class="md-centro" hidden><b></b><span></span></div>
      <b class="md-dado" translate="no" hidden></b><div class="md-choque" hidden><b>\xA1Golpea sin parar!</b><div><i></i></div></div>
      <p class="md-pista" hidden></p>
      ${Lp(0)}${Lp(1)}
      <div class="md-tactil" hidden><div class="md-palanca"><div class="md-base"><i class="md-pomo"></i></div></div><div class="md-botones">
        <button type="button" class="b-golpe" data-b="GOLPE" aria-label="Golpe">${Cs("golpe")}<small>Golpe</small></button><button type="button" class="b-fuerte" data-b="FUERTE" aria-label="Golpe fuerte">${Cs("fuerte")}<small>Fuerte</small></button><button type="button" class="b-ki" data-b="KI" aria-label="Energ\xEDa: toca para disparar, mant\xE9n para cargar">${Cs("ki")}<small>Energ\xEDa</small></button><button type="button" class="b-dash" data-b="DASH" aria-label="Embestida">${Cs("dash")}<small>Embestir</small></button><button type="button" class="b-guardia" data-b="GUARDIA" aria-label="Cubrirse">${Cs("guardia")}<small>Cubrir</small></button><button type="button" class="b-poder" data-b="PODER" aria-label="Poder">${Cs("poder")}<small>Poder</small></button><button type="button" class="b-defin" data-b="DEFIN" hidden>Final</button><button type="button" class="b-desp" data-b="DESP" hidden>Despertar</button></div></div>
    </div>
    <div class="md-menus">
      <section class="md-p md-portada" hidden>${Xy}<nav><button type="button" class="md-g" data-a="elige:maquina">Contra la m\xE1quina</button><button type="button" class="md-g" data-a="ver">Ver pelear</button><button type="button" class="md-g" data-a="elige:dos">Dos jugadores</button><button type="button" class="md-g" data-a="elige:practica">Pr\xE1ctica</button><div class="md-chicos"><button type="button" data-a="golpes">Golpes</button><button type="button" data-a="controles">Controles</button><button type="button" data-a="opciones">Opciones</button></div></nav><p class="md-ojo">Tiene destellos fuertes. Los puedes bajar en Opciones.</p></section>
      <section class="md-p md-elige" hidden><h2>Elige tu luchador</h2><div class="md-cartas">${Ch.map(i=>`<button type="button" class="md-carta md-de-${i}" data-id="${i}" aria-pressed="false"><img alt="" draggable="false"><span><b>${la[i].nombre}</b><small>${Wy[i].lema}</small></span><em></em></button>`).join("")}</div><div class="md-filaE"><div class="md-seg" role="group" aria-label="Dificultad">${xl.default.NIVELES.map((i,n)=>`<button type="button" data-n="${n}" aria-pressed="false">${i.nombre}</button>`).join("")}</div><div class="md-bot"><button type="button" data-a="menu">Volver</button><button type="button" class="md-si" data-a="pelear">\xA1A pelear!</button></div></div></section>
      <section class="md-p md-pausa" hidden><div class="md-col"><h2>Pausa</h2><div class="md-pila"><button type="button" class="md-g" data-a="sigue">Seguir</button><button type="button" class="md-g md-solo-practica" data-a="rival"></button><button type="button" class="md-g md-solo-practica" data-a="fatal">Probar el fatality</button><button type="button" class="md-g" data-a="golpes">Golpes</button><button type="button" class="md-g" data-a="otra">Empezar de nuevo</button><button type="button" class="md-g" data-a="controles">Controles</button><button type="button" class="md-g" data-a="opciones">Opciones</button><button type="button" class="md-g" data-a="menu">Salir al men\xFA</button></div></div></section>
      <section class="md-p md-hoja md-como" hidden><div class="md-papel"><h2>Controles</h2><div class="md-tabs" role="group" aria-label="Con qu\xE9 juegas"><button type="button" data-t="teclado">Teclado</button><button type="button" data-t="dos">Dos en un teclado</button><button type="button" data-t="mando">Mando</button><button type="button" data-t="tactil">Pantalla</button></div><div class="md-tabla"></div><h3>C\xF3mo se pelea</h3><ul><li><b>Golpes seguidos:</b> golpe, golpe, golpe, golpe. El cuarto lanza al rival por el aire; aprieta embestir para alcanzarlo y seguir.</li><li><b>Energ\xEDa:</b> un toque dispara, mantener apretado la carga. Cada poder gasta una barra.</li><li><b>Combinaciones:</b> mezcla golpe y fuerte sin parar. Cada luchador tiene tres propias; est\xE1n en \xABGolpes\xBB.</li><li><b>Cinco poderes:</b> poder solo, o con una direcci\xF3n: hacia el rival, hacia atr\xE1s, arriba y abajo. Si los dos lanzan el rayo a la vez, gana quien golpee m\xE1s r\xE1pido.</li><li><b>Escapar:</b> si te est\xE1n golpeando y tienes una barra, embestir te hace aparecer detr\xE1s del rival.</li><li><b>Poder final:</b> con las tres barras llenas. Tiene que tocar al rival.</li><li><b>Despertar:</b> una vez por ronda, cuando te queda la mitad de la vida o menos.</li></ul><div class="md-bot"><button type="button" class="md-si" data-a="vuelve">Listo</button></div></div></section>
      <section class="md-p md-hoja md-golpes" hidden><div class="md-papel"><h2>Golpes</h2><div class="md-tabs" role="group" aria-label="De qui\xE9n">${Ch.map(i=>`<button type="button" data-g="${i}">${la[i].nombre}</button>`).join("")}</div><div class="md-lista"></div><div class="md-bot"><button type="button" class="md-si" data-a="vuelve">Listo</button></div></div></section>
      <section class="md-p md-hoja md-op" hidden><div class="md-papel"><h2>Opciones</h2><label class="md-op1">M\xFAsica<input type="range" min="0" max="100" step="5" data-o="musica"></label><label class="md-op1"><span>Menos destellos<small>Sin cuadros en blanco y negro y con menos sacudidas</small></span><input type="checkbox" data-o="suave"></label><label class="md-op1"><span>Calidad<small>Baja si se ve lento</small></span><select data-o="calidad"><option value="2">Alta</option><option value="1">Media</option><option value="0">Baja</option></select></label><label class="md-op1">Vibraci\xF3n del mando<input type="checkbox" data-o="vibra"></label><div class="md-op1 md-opv">Volumen general<span data-volumen></span></div><div class="md-bot"><button type="button" data-a="pantalla" class="md-pant">Pantalla completa</button><button type="button" class="md-si" data-a="vuelve">Listo</button></div></div></section>
      <section class="md-p md-final" hidden><div class="md-col"><h2></h2><p></p><dl></dl><div class="md-pila"><button type="button" class="md-g" data-a="otra">Revancha</button><button type="button" class="md-g" data-a="cambia">Cambiar luchador</button><button type="button" class="md-g" data-a="menu">Men\xFA</button></div></div></section>
      <section class="md-p md-falla" hidden><div class="md-col"><h2>No se pudo abrir la pelea</h2><p>Este navegador no puede dibujar en 3D ahora. Prueba cerrando otras pesta\xF1as, o con Chrome, Safari o Firefox al d\xEDa.</p></div></section>
    </div>`),this.hud=ae(t,".md-hud"),this.lados=[0,1].map(i=>{let n=ae(t,".md-lado"+i),s=ae(t,".md-pie"+i);return{a:n,img:ae(n,"img"),nom:ae(n,".md-nom"),verde:ae(n,".md-verde"),roja:ae(n,".md-roja"),gan:Nn(n,".md-gan i"),p:s,ki:Nn(s,".md-ki u"),combo:ae(s,".md-combo"),cn:ae(s,".md-combo b"),cd:ae(s,".md-combo em"),ct:ae(s,".md-combo strong"),desp:ae(s,".md-desp"),fin:ae(s,".md-fin3"),rot:ae(t,".md-rot"+i),max:0}}),this.reloj=ae(t,".md-reloj"),this.centro=ae(t,".md-centro"),this.choque=ae(t,".md-choque"),this.pista=ae(t,".md-pista"),this.tac=ae(t,".md-tactil"),this.bDef=ae(t,".b-defin"),this.bDes=ae(t,".b-desp"),t.addEventListener("click",i=>{let n=i.target.closest("button");n&&(n.dataset.a?e(n.dataset.a,n):n.dataset.id?this.marca(n.dataset.id):n.dataset.n?this.nivel(+n.dataset.n):n.dataset.t?this.tabla(n.dataset.t):n.dataset.g&&this.golpes(n.dataset.g,this.gc),(n.detail!==0||i.detail)&&n.blur())}),t.addEventListener("input",i=>{let n=i.target.dataset.o;n&&e("op:"+n,i.target.type==="checkbox"?i.target.checked:+i.target.value)}),t.addEventListener("pointerover",i=>{i.pointerType==="mouse"&&i.target.closest("button.md-g,.md-carta")&&e("pasa")}),addEventListener("keydown",i=>{let n=this.viendo&&ae(t,".md-"+this.viendo);if(!n||n.hidden||!/^Arrow/.test(i.key)||/INPUT|SELECT/.test(document.activeElement.tagName))return;let s=Nn(n,"button").filter(c=>c.offsetParent),r=s.indexOf(document.activeElement),o=/Down|Right/.test(i.key)?1:-1;s.length&&(i.preventDefault(),s[r<0?0:(r+o+s.length)%s.length].focus(),e("pasa"))}),this.crono={}}retratos(t){this.fotos=t;for(let e of Ch)ae(this.r,`.md-carta[data-id=${e}] img`).src=t[e].cuerpo}menu(t){let e=this.viendo;for(let i of Nn(this.r,".md-p"))i.hidden=!i.classList.contains("md-"+t);if(this.viendo=t,this.r.dataset.menu=t||"",t&&t!==e){let i=ae(this.r,`.md-${t} .md-si`)||ae(this.r,`.md-${t} button`);i&&this.porTecla&&i.focus({preventScroll:!0})}}elige(t,e,i){this.modo=t;let n=ae(this.r,".md-elige");ae(n,"h2").textContent=t==="dos"?"Jugador 1, elige tu luchador":"Elige tu luchador",ae(n,".md-seg").hidden=t!=="maquina",this.marca(e),this.nivel(i),this.menu("elige")}marca(t){let e=this.id!==t;this.id=t;for(let i of Nn(this.r,".md-carta")){let n=i.dataset.id===t;i.setAttribute("aria-pressed",n),ae(i,"em").textContent=n?this.modo==="dos"?"Jugador 1":"T\xFA":this.modo==="dos"?"Jugador 2":"Rival"}e&&this.al("elige")}nivel(t){this.n=t;for(let e of Nn(this.r,".md-seg button"))e.setAttribute("aria-pressed",+e.dataset.n===t)}tabla(t){for(let i of Nn(this.r,".md-tabs button"))i.setAttribute("aria-pressed",i.dataset.t===t);let e=ae(this.r,".md-tabla");if(t==="teclado")e.innerHTML=Dp(["Tecla"],[["Moverse y volar","W A S D o \u2190 \u2191 \u2193 \u2192"],["Golpe","J"],["Golpe fuerte","K"],["Energ\xEDa","L"],["Cubrirse","U"],["Poder","I"],["Embestir","Espacio"],["Poder final","O"],["Despertar","P"]]);else if(t==="dos")e.innerHTML=Dp(["Jugador 1","Jugador 2"],[["Moverse","W A S D","\u2190 \u2191 \u2193 \u2192"],["Golpe","F","J"],["Golpe fuerte","G","K"],["Energ\xEDa","H","L"],["Cubrirse","R","U"],["Poder","T","I"],["Embestir","Espacio","Enter"],["Poder final","Y","O"],["Despertar","Q","P"]])+"<p>Con un mando conectado, lo usa el jugador 2. Con dos, uno cada uno.</p>";else if(t==="mando"){let i=n=>window.Mando?Mando.glifo(n):n.toUpperCase();e.innerHTML=`<table><tbody>${[["Moverse y volar","stickL"],["Golpe","x"],["Golpe fuerte","y"],["Energ\xEDa","b"],["Embestir","a"],["Cubrirse","lb"],["Poder","rb"],["Poder final","rt"],["Despertar","l3"],["Pausa","start"]].map(([n,s])=>`<tr><th>${n}</th><td translate="no">${i(s)}</td></tr>`).join("")}</tbody></table>`}else e.innerHTML="<p>Apoya el pulgar izquierdo en cualquier parte de la mitad izquierda y arr\xE1stralo para moverte y volar. Los botones est\xE1n a la derecha; \xABFinal\xBB y \xABDespertar\xBB aparecen cuando los puedes usar.</p>"}golpes(t,e){this.gc=e;for(let l of Nn(this.r,"[data-g]"))l.setAttribute("aria-pressed",l.dataset.g===t);let i=la[t],n=l=>window.Mando?Mando.glifo(l):l.toUpperCase(),s=l=>`<kbd translate="no">${l}</kbd>`,r=l=>`<kbd>${l}</kbd>`,o=e==="mando"?{G:n("x"),F:n("y"),P:n("rb"),Z:n("rt"),D:n("l3")}:e==="tactil"?{G:r("Golpe"),F:r("Fuerte"),P:r("Poder"),Z:r("Final"),D:r("Despertar")}:{G:s("J"),F:s("K"),P:s("I"),Z:s("O"),D:s("P")},c=(l,u)=>`<div><h3>${l}</h3><table><tbody>${u.map(([f,d])=>`<tr><th>${f}</th><td>${d}</td></tr>`).join("")}</tbody></table></div>`;ae(this.r,".md-lista").innerHTML=c("Combinaciones",i.cadenas.map(l=>[l.nombre,[...l.sec].map(u=>o[u]).join(" ")]))+c("Ataques, una barra",[[i.rayo,o.P],[i.adel,"hacia el rival + "+o.P],[i.retr,"hacia atr\xE1s + "+o.P],[i.arriba,"arriba + "+o.P],[i.abajo,"abajo + "+o.P]])+c("Lo m\xE1s fuerte",[[i.definitivo,o.Z+" con las tres barras"],[i.despertar,o.D+" con media vida o menos"],["Fatality: "+i.fatal,o.Z+" cuando salga \xAB\xA1Rem\xE1talo!\xBB"]])}numero(t,e){let i=ae(this.r,".md-dado");i.hidden=!0,i.textContent=t,i.style.left=e.x*100+"%",i.style.top=(1-e.y)*100+"%",i.classList.toggle("md-seis",t>4),i.offsetWidth,i.hidden=!1,clearTimeout(this.crono.n),this.crono.n=setTimeout(()=>{i.hidden=!0},800)}remato(t){let e=this.lados[t];e.cT=1.8,e.combo.classList.remove("md-fuego"),e.combo.offsetWidth,e.combo.classList.add("md-fuego")}opciones(t){for(let e of Nn(this.r,"[data-o]")){let i=t[e.dataset.o];e.type==="checkbox"?e.checked=!!i:e.value=i}}pelea(t,e){this.op=e,this.hud.hidden=!1,this.v={},this.lados.forEach((i,n)=>{let s=t.f[n].id;i.nom.textContent=la[s].nombre+(e.humanos[n]&&e.dos?" \xB7 J"+(n+1):""),i.a.dataset.de=i.p.dataset.de=i.rot.dataset.de=s,this.fotos&&(i.img.src=this.fotos[s].cara),i.max=0,i.combo.hidden=i.desp.hidden=i.fin.hidden=i.rot.hidden=!0,i.vR=1}),this.centro.hidden=this.choque.hidden=!0,this.pista.hidden=!0,this.r.classList.toggle("md-mira",!e.humanos[0]&&!e.humanos[1]),clearTimeout(this.crono.c),this.tac.hidden=!e.tactil||!e.humanos[0]}fuera(){this.hud.hidden=!0}pon(t,e,i){this.v[t]!==e&&(this.v[t]=e,i(e))}cuadro(t,e){if(this.hud.hidden)return;let i=!!t.cine||!!t.pausa||!!t.fatal;this.pon("cine",i,s=>this.hud.classList.toggle("md-cine",s)),this.pon("t",t.entreno?"\u221E":Math.max(0,Math.ceil(t.reloj/60)),s=>{this.reloj.textContent=s,this.reloj.classList.toggle("md-poco",s!=="\u221E"&&s<=10)}),t.f.forEach((s,r)=>{let o=this.lados[r],c=Math.max(0,s.vida/Rh),l=Math.max(c,s.roja/Rh);this.pon("v"+r,c.toFixed(3),x=>{o.verde.style.transform=`scaleX(${x})`,o.a.classList.toggle("md-mal",x<=.25)}),this.pon("r"+r,l.toFixed(3),x=>{o.roja.style.transform=`scaleX(${x})`});for(let x=0;x<3;x++)this.pon("k"+r+x,Math.max(0,Math.min(1,s.ki/100-x)).toFixed(2),g=>{o.ki[x].style.transform=`scaleX(${g})`,o.ki[x].parentNode.classList.toggle("md-lleno",g>=1)});this.pon("g"+r,t.gan[r],x=>o.gan.forEach((g,m)=>g.classList.toggle("on",m<x))),this.pon("d"+r,!!s.desp,x=>o.a.classList.toggle("md-dorado",x));let u=this.op.humanos[r],f=t.fase==="pelea",d=f&&s.vida<=Rh*.5&&!s.usoDesp&&u,p=t.fase==="remate"&&t.ganador===r,v=(p||f&&s.ki>=Gy)&&u;this.pon("ad"+r,d,x=>{o.desp.hidden=!x,x&&(o.desp.innerHTML=`Despertar <kbd translate="no">${this.op.tecla(r,"DESP")}</kbd>`),r||(this.bDes.hidden=!x)}),this.pon("af"+r,v&&(p?2:1),x=>{o.fin.hidden=!x,x&&(o.fin.innerHTML=`${p?"\xA1Rematar!":"Poder final"} <kbd translate="no">${this.op.tecla(r,"DEFIN")}</kbd>`),r||(this.bDef.hidden=!x)}),r||this.pon("re",p,x=>{this.bDef.textContent=x?"\xA1Rematar!":"Final"}),s.combo>1&&(t.fase==="pelea"||o.fc!==s.combo)?(o.fc=s.combo,o.cT=1.1,o.max=Math.max(o.max,s.combo),this.pon("c"+r,s.combo,x=>{o.combo.hidden=!1,o.cn.textContent=x;let g=x>29?4:x>19?3:x>11?2:x>5?1:0;o.combo.dataset.n=g,o.combo.style.setProperty("--k",Math.min(1,x/30)),g!==o.tn&&(o.tn=g,o.ct.textContent=["","\xA1Bien!","\xA1Brutal!","\xA1Salvaje!","\xA1Descomunal!"][g]),o.combo.classList.remove("md-pum","md-fuego"),o.combo.offsetWidth,o.combo.classList.add("md-pum")}),this.pon("cd"+r,Math.round(s.dano||0),x=>{o.cd.textContent=x?"\u2212"+x:""})):o.cT>0&&(o.cT-=e,o.cT<=0&&(o.combo.hidden=!0,o.combo.classList.remove("md-fuego"),this.v["c"+r]=0))});let n=t.duelo?1:t.rafaga?2:0;if(this.pon("ch",n,s=>{this.choque.hidden=!s,s&&(ae(this.choque,"b").textContent=this.op.humanos[0]||this.op.humanos[1]?"\xA1Golpea sin parar!":s===1?"\xA1Choque de rayos!":"\xA1Choque de golpes!")}),n){let s=t.duelo?t.duelo.p:t.rafaga.p==null?.5:t.rafaga.p;ae(this.choque,"i").style.transform=`scaleX(${s})`}}rotulo(t,e,i){if(t<0)return;let n=la[i.f[t].id],s={rayo:n.rayo,abajo:n.abajo,arriba:n.arriba,adel:n.adel,retr:n.retr,defin:n.definitivo,despierta:n.despertar,fatal:n.fatal,...Object.fromEntries(n.cadenas.map(o=>[o.n,o.nombre]))}[e];if(e==="siete")return this.grita("\xA1Siete!","",900,"md-oro");if(e==="risa")return this.grita("\xA1Ja, ja, ja!","",900,"md-rojo");if(!s)return;let r=this.lados[t].rot;ae(r,"b").textContent=s,r.hidden=!0,r.offsetWidth,r.hidden=!1,r.classList.toggle("md-serie",/^c\d$/.test(e)),r.classList.toggle("md-gran",/defin|despierta|fatal/.test(e)),clearTimeout(this.crono["r"+t]),this.crono["r"+t]=setTimeout(()=>{r.hidden=!0},/defin|despierta|fatal/.test(e)?1900:1400)}grita(t,e,i,n=""){let s=this.centro;s.hidden=!0,s.className="md-centro "+n,ae(s,"b").textContent=t,ae(s,"span").textContent=e||"",s.offsetWidth,s.hidden=!1,clearTimeout(this.crono.c),this.crono.c=setTimeout(()=>{s.hidden=!0},i)}suceso(t,e){if(!this.hud.hidden)if(e.k==="pelea")this.grita("\xA1Pelea!","",800,"md-oro");else if(e.k==="ronda")this.grita(t.gan[0]===Ph-1&&t.gan[1]===Ph-1?"Ronda final":"Ronda "+t.ronda,Pp[Math.min(2,t.ronda-1)],1700);else if(e.k==="ko")this.grita("K. O.","",1900,"md-ko");else if(e.k==="tiempo")this.grita("\xA1Tiempo!","",1700);else if(e.k==="remata"){let i=this.op.humanos[e.q],n=this.op.tecla(e.q,"DEFIN");this.grita("\xA1Rem\xE1talo!","",5200,"md-rojo md-remata"),i&&n&&(ae(this.centro,"span").innerHTML=`Aprieta <kbd translate="no">${n}</kbd>`)}else e.k==="fatal"||e.k==="cae"?(clearTimeout(this.crono.c),this.centro.hidden=!0,e.k==="cae"&&this.grita("K. O.","",1700,"md-ko")):e.k==="finfatal"?this.grita("Fatality",la[t.f[e.q].id].fatal,2300,"md-rojo"):e.k==="roto"&&this.grita("\xA1Guardia rota!","",700,"md-chico")}arranca(t){this.grita(t.entreno?"Pr\xE1ctica":"Ronda 1",Pp[0],1900)}consejo(t,e){clearTimeout(this.crono.p),this.pista.hidden=!t,t&&(this.pista.innerHTML=t,e&&(this.crono.p=setTimeout(()=>{this.pista.hidden=!0},e)))}final(t,e){let i=t.ganador,n=ae(this.r,".md-final"),s=e.humanos[0]&&!e.dos;n.dataset.de=t.f[i].id,ae(n,"h2").textContent=s?i===0?"\xA1Ganaste!":"Perdiste":"Gana "+la[t.f[i].id].nombre,ae(n,"p").textContent=`${t.gan[0]} a ${t.gan[1]}`+(s?" \xB7 "+xl.default.NIVELES[e.nivel].nombre:""),ae(n,"dl").innerHTML=[0,1].map(r=>`<dt>${la[t.f[r].id].nombre}</dt><dd>mejor racha: <b translate="no">${this.lados[r].max}</b></dd>`).join(""),ae(n,"[data-a=otra]").textContent=s||e.dos?"Revancha":"Otra pelea",ae(n,"[data-a=cambia]").hidden=!e.humanos[0],this.menu("final")}}});var zp,Wt,Up,Fp,Op,Ih,Bp,bl,kp=Qe(()=>{zp=Dl(Gr()),{B:Wt}=zp.default,Up={KeyA:Wt.IZQ,KeyD:Wt.DER,KeyW:Wt.ARR,KeyS:Wt.ABA},Fp={ArrowLeft:Wt.IZQ,ArrowRight:Wt.DER,ArrowUp:Wt.ARR,ArrowDown:Wt.ABA},Op={KeyJ:Wt.GOLPE,KeyK:Wt.FUERTE,KeyL:Wt.KI,KeyU:Wt.GUARDIA,KeyI:Wt.PODER,KeyO:Wt.DEFIN,KeyP:Wt.DESP},Ih={uno:[{...Up,...Fp,...Op,Space:Wt.DASH,ShiftLeft:Wt.GUARDIA,ShiftRight:Wt.DASH,Enter:Wt.DASH},{}],dos:[{...Up,KeyF:Wt.GOLPE,KeyG:Wt.FUERTE,KeyH:Wt.KI,KeyR:Wt.GUARDIA,KeyT:Wt.PODER,KeyY:Wt.DEFIN,KeyQ:Wt.DESP,Space:Wt.DASH,ShiftLeft:Wt.GUARDIA},{...Fp,...Op,Enter:Wt.DASH,ShiftRight:Wt.DASH,NumpadEnter:Wt.DASH}]},Bp={0:Wt.DASH,1:Wt.KI,2:Wt.GOLPE,3:Wt.FUERTE,4:Wt.GUARDIA,5:Wt.PODER,6:Wt.GUARDIA,7:Wt.DEFIN,10:Wt.DESP,11:Wt.DESP,12:Wt.ARR,13:Wt.ABA,14:Wt.IZQ,15:Wt.DER},bl=class{constructor(){this.t=new Set,this.dos=!1,this.tac=0,this.toques=0,this.activo=!1,this.usoTactil=!1,this.sueltas=new Set,addEventListener("keydown",t=>{if(t.ctrlKey||t.metaKey||t.altKey||!this.activo)return;let e=t.code;this.mapa().some(i=>e in i)&&(t.preventDefault(),this.t.add(e),this.sueltas.delete(e),this.usoTactil=!1)}),addEventListener("keyup",t=>{this.leida&&this.leida.has(t.code)?this.t.delete(t.code):this.t.has(t.code)&&this.sueltas.add(t.code)}),addEventListener("blur",()=>this.suelta())}mapa(){return Ih[this.dos?"dos":"uno"]}suelta(){this.t.clear(),this.sueltas.clear(),this.tac=0,this.limpiaTactil&&this.limpiaTactil()}pads(){let t=[];try{t=[...navigator.getGamepads()].filter(e=>e&&e.connected&&e.buttons.length>=8)}catch{}return t}pad(t){let e=0;for(let s in Bp){let r=t.buttons[s];r&&(r.pressed||r.value>.5)&&(e|=Bp[s])}let i=t.axes[0]||0,n=t.axes[1]||0;return i<-.45&&(e|=Wt.IZQ),i>.45&&(e|=Wt.DER),n<-.5&&(e|=Wt.ARR),n>.5&&(e|=Wt.ABA),e}lee(){let t=[0,0];this.mapa().forEach((i,n)=>{for(let s of this.t)i[s]&&(t[n]|=i[s])}),this.leida=new Set(this.t);for(let i of this.sueltas)this.t.delete(i);this.sueltas.clear();let e=this.pads();if(this.dos)e.length>1?(t[0]|=this.pad(e[0]),t[1]|=this.pad(e[1])):e.length&&(t[1]|=this.pad(e[0]));else for(let i of e)t[0]|=this.pad(i);return t[0]|=this.tac,t}vibra(t,e,i){let n=this.pads(),s=this.dos&&n.length>1?n[t]:this.dos?t===1?n[0]:null:t===0?n[0]:null;try{s&&s.vibrationActuator?s.vibrationActuator.playEffect("dual-rumble",{duration:i,strongMagnitude:e,weakMagnitude:e*.6}):this.usoTactil&&t===0&&navigator.vibrate&&e>.5&&navigator.vibrate(Math.min(40,i/3))}catch{}}tactil(t){let e=t.querySelector(".md-palanca"),i=t.querySelector(".md-base"),n=t.querySelector(".md-pomo"),s=[...t.querySelectorAll("[data-b]")],r=null,o=0,c=0,l=0,u=new Map,f=()=>{let m=l;u.forEach(_=>{m|=Wt[_]}),this.tac=m},d=(m,_)=>{n.style.transform=`translate(${m}px,${_}px)`};this.limpiaTactil=()=>{r=null,l=0,u.clear(),s.forEach(m=>m.classList.remove("on")),d(0,0),i.style.left=i.style.top=""},e.addEventListener("pointerdown",m=>{if(r!==null)return;m.preventDefault(),this.usoTactil=!0,r=m.pointerId;try{e.setPointerCapture(r)}catch{}let _=e.getBoundingClientRect();o=m.clientX,c=m.clientY,i.style.left=o-_.left+"px",i.style.top=c-_.top+"px"}),e.addEventListener("pointermove",m=>{if(m.pointerId!==r)return;let _=m.clientX-o,T=m.clientY-c,M=Math.hypot(_,T),w=46;if(M>w*1.5){o+=_*(1-w*1.5/M),c+=T*(1-w*1.5/M);let S=e.getBoundingClientRect();i.style.left=o-S.left+"px",i.style.top=c-S.top+"px"}if(M>w&&(_*=w/M,T*=w/M),d(_,T),l=0,M>13){let S=Math.atan2(-T,_)/Math.PI*4;Math.abs(S)<1.55&&(l|=Wt.DER),Math.abs(S)>2.45&&(l|=Wt.IZQ),S>.95&&S<3.05&&(l|=Wt.ARR),S<-.95&&S>-3.05&&(l|=Wt.ABA)}f()});let p=m=>{m.pointerId===r&&(r=null,l=0,d(0,0),i.style.left=i.style.top="",f())};e.addEventListener("pointerup",p),e.addEventListener("pointercancel",p);let v=t.querySelector(".md-botones"),x=m=>{let _=document.elementFromPoint(m.clientX,m.clientY);return _&&_.closest?_.closest("[data-b]"):null},g=(m,_)=>{let T=u.get(m);T!==(_?_.dataset.b:void 0)&&(T&&(u.delete(m),[...u.values()].includes(T)||s.forEach(M=>M.dataset.b===T&&M.classList.remove("on"))),_&&(u.set(m,_.dataset.b),_.classList.add("on")),f())};v.addEventListener("pointerdown",m=>{let _=x(m);if(_){m.preventDefault(),this.usoTactil=!0;try{_.releasePointerCapture(m.pointerId)}catch{}g(m.pointerId,_)}}),addEventListener("pointermove",m=>{if(u.has(m.pointerId)){let _=x(m);_&&g(m.pointerId,_)}});for(let m of["pointerup","pointercancel"])addEventListener(m,_=>g(_.pointerId,null));t.addEventListener("contextmenu",m=>m.preventDefault())}}});var Oi,bn,He,Hp,_l,$M,Vp=Qe(()=>{Oi=(a,t=.5)=>a+(Math.random()-.5)*t,bn=a=>440*Math.pow(2,(a-69)/12),He=a=>a.trim().split(/\s+/).map(t=>t==="."?0:t==="-"?-1:+t),Hp={feria:{bpm:158,voz:"square",brillo:2600,ac:[[38,"m"],[38,"m"],[34,"M"],[33,"M"],[38,"m"],[41,"M"],[43,"m"],[33,"M"]],bajo:"galope",mel:[He("74 - 73 74 77 - 74 - 69 - 74 - 77 76 74 73"),He("74 - - - 81 - 80 81 82 - 81 - 77 - 74 -"),He("77 - 76 77 82 - 77 - 74 - 77 - 82 81 79 77"),He("76 - - - 73 - 76 - 79 - 76 - 73 - 69 -"),He("74 - 73 74 77 - 74 - 81 - 77 - 86 - 81 -"),He("84 - 82 81 77 - 81 - 84 - 81 - 77 - 72 -"),He("79 - 78 79 82 - 79 - 86 - 82 - 79 - 74 -"),He("76 - 79 - 81 - 82 - 81 79 76 73 69 - - -")]},islas:{bpm:164,voz:"sawtooth",brillo:2100,ac:[[40,"m"],[36,"M"],[43,"M"],[38,"M"],[40,"m"],[36,"M"],[38,"M"],[35,"M"]],bajo:"octava",mel:[He("76 - - 79 - - 83 - 81 - 79 - 78 - 79 -"),He("76 - - 72 - - 76 - 79 - - - 78 - 76 -"),He("74 - - 79 - - 83 - 86 - 83 - 81 - 79 -"),He("78 - - 81 - - 78 - 74 - - - 74 76 78 -"),He("79 - - 83 - - 88 - 86 - 83 - 81 - 83 -"),He("84 - - 83 - - 79 - 76 - - - 79 - 81 -"),He("81 - 78 - 81 - 86 - 85 - 86 - 81 - 78 -"),He("83 - - - 81 - 79 - 78 - 75 - 71 - - -")]},espacio:{bpm:170,voz:"square",brillo:3e3,ac:[[36,"m"],[36,"m"],[32,"M"],[34,"M"],[36,"m"],[39,"M"],[41,"m"],[31,"M"]],bajo:"motor",mel:[He("72 75 79 75 84 79 75 79 72 75 79 75 86 84 79 75"),He("72 75 79 75 84 79 75 79 87 - 86 - 84 - 79 -"),He("68 72 75 72 80 75 72 75 68 72 75 80 84 80 75 72"),He("70 74 77 74 82 77 74 77 86 - 84 - 82 - 77 -"),He("72 75 79 84 87 84 79 75 72 75 79 84 91 87 84 79"),He("75 79 82 79 87 82 79 82 91 - 89 - 87 - 82 -"),He("77 80 84 80 89 84 80 84 77 80 84 89 92 89 84 80"),He("71 74 79 74 83 79 74 79 86 83 79 74 71 - - -")]}},_l=class{constructor(){this.ctx=null,this.musVol=.4,this.cuida={},this.con={},this.tema=null,this.ten=0}prende(){if(this.ctx){this.ctx.state==="suspended"&&!this.dormido&&this.ctx.resume().catch(()=>{});return}let t=window.AudioContext||window.webkitAudioContext;if(t){try{this.arma(new t)}catch{this.ctx=null;return}if(this.espera){let e=this.espera;this.espera=null,this.musica(e)}}}arma(t){this.ctx=t;let e=v=>{let x=t.createGain();return x.gain.value=v,x},i=t.createDynamicsCompressor();i.threshold.value=-16,i.ratio.value=5,i.attack.value=.003,i.release.value=.16,this.sal=e(.85),this.sal.connect(i),this.fx=e(1),this.fx.connect(this.sal),this.mus=e(this.musVol),this.mus.connect(this.sal);let n=t.sampleRate,s=this.rui=t.createBuffer(1,n*2,n),r=s.getChannelData(0);for(let v=0;v<r.length;v++)r[v]=Math.random()*2-1;let o=t.createBuffer(2,n*1.5,n);for(let v=0;v<2;v++){let x=o.getChannelData(v),g=0;for(let m=0;m<x.length;m++)g+=(Math.random()*2-1-g)*.45,x[m]=g*Math.pow(1-m/x.length,3.2)}this.eco=t.createConvolver(),this.eco.buffer=o;let c=e(.55);this.eco.connect(c),c.connect(this.sal);let l=v=>{let x=new Float32Array(1024);for(let m=0;m<1024;m++){let _=m/512-1;x[m]=Math.tanh(_*v)}let g=t.createWaveShaper();return g.curve=x,g};{let v=e(.5),x=l(2);i.connect(v),v.connect(x),x.connect(t.destination)}this.muele=l(5),this.muele.connect(this.fx);let u=this.gui=l(14),f=t.createBiquadFilter(),d=t.createBiquadFilter();f.type="lowpass",f.frequency.value=3400,d.type="peaking",d.frequency.value=900,d.gain.value=5,d.Q.value=.8;let p=e(.15);u.connect(d),d.connect(f),f.connect(p),p.connect(this.mus)}pan(t,e){let i=this.ctx;if(!t||!i.createStereoPanner)return e;let n=i.createStereoPanner();return n.pan.value=Math.max(-.7,Math.min(.7,t*.7)),n.connect(e),n}env(t,e,i,n,s){t.gain.setValueAtTime(1e-4,e),t.gain.exponentialRampToValueAtTime(Math.max(2e-4,i),e+n),t.gain.exponentialRampToValueAtTime(1e-4,e+n+s)}R(t){let e=this.ctx,i=e.currentTime+(t.en||0),n=e.createBufferSource(),s=e.createBiquadFilter(),r=e.createGain(),o=t.d||.2,c=t.at||.004;n.buffer=this.rui,n.loop=!0,n.playbackRate.value=t.vel||1,s.type=t.tipo||"bandpass",s.Q.value=t.q||.8,s.frequency.setValueAtTime(t.f0,i),s.frequency.exponentialRampToValueAtTime(Math.max(20,t.f1||t.f0),i+c+o),this.env(r,i,t.v||.5,c,o),n.connect(s),s.connect(r);let l=this.pan(t.lado,t.duro?this.muele:this.fx);if(r.connect(l),t.eco){let u=e.createGain();u.gain.value=t.eco,r.connect(u),u.connect(this.eco)}n.start(i,Math.random()),n.stop(i+c+o+.05)}T(t){let e=this.ctx,i=e.currentTime+(t.en||0),n=e.createOscillator(),s=e.createGain(),r=t.d||.2,o=t.at||.003;if(n.type=t.tipo||"sine",n.frequency.setValueAtTime(t.f0,i),n.frequency.exponentialRampToValueAtTime(Math.max(18,t.f1||t.f0),i+(t.baja||o+r)),t.vib){let l=e.createOscillator(),u=e.createGain();l.frequency.value=t.vib,u.gain.value=t.f0*(t.vibA||.04),l.connect(u),u.connect(n.frequency),l.start(i),l.stop(i+o+r+.05)}this.env(s,i,t.v||.5,o,r),n.connect(s);let c=this.pan(t.lado,t.duro?this.muele:this.fx);if(s.connect(c),t.eco){let l=e.createGain();l.gain.value=t.eco,s.connect(l),l.connect(this.eco)}n.start(i),n.stop(i+o+r+.05)}voz(t){let e=this.ctx,i=e.currentTime+(t.en||0),n=t.d||.4,s=e.createOscillator(),r=e.createGain(),o=e.createBufferSource(),c=e.createGain(),l=t.quien==="payaso",u=(t.f||(l?205:138))*Oi(1,.06);s.type="sawtooth",s.frequency.setValueAtTime(u*(t.de||.85),i),s.frequency.linearRampToValueAtTime(u*(t.al||1.35),i+n*.35),s.frequency.linearRampToValueAtTime(u*(t.fin||1),i+n);let f=e.createOscillator(),d=e.createGain();f.frequency.value=l?13:8,d.gain.value=u*(l?.05:.025),f.connect(d),d.connect(s.frequency),f.start(i),f.stop(i+n+.1),o.buffer=this.rui,o.loop=!0,c.gain.value=.35,o.connect(c),this.env(r,i,t.v||.5,.03,n);let p=this.pan(t.lado,this.fx),v=e.createGain();v.gain.value=.3,r.connect(p),r.connect(v),v.connect(this.eco);let x=t.v2||(l?[[820,7,1],[1350,9,.75],[3100,9,.5]]:[[700,6,1],[1120,8,.8],[2600,9,.4]]),g=e.createWaveShaper();g.curve=this.muele.curve,g.connect(r);for(let[m,_,T]of x){let M=e.createBiquadFilter(),w=e.createGain();M.type="bandpass",M.frequency.setValueAtTime(m*.8,i),M.frequency.linearRampToValueAtTime(m*1.08,i+n*.3),M.Q.value=_,w.gain.value=T*.9,s.connect(M),c.connect(M),M.connect(w),w.connect(g)}s.start(i),s.stop(i+n+.1),o.start(i,Math.random()),o.stop(i+n+.1)}toca(t,e={}){let i=this.ctx;if(!i||i.state!=="running"&&!this.fuera)return;let n=i.currentTime;if(this.cuida[t]>n-.028)return;this.cuida[t]=n;let s=e.lado||0,r=(e.tono||1)*Oi(1,.06),o=e.vol==null?1:e.vol,c=u=>this.R({lado:s,...u,v:(u.v||.5)*o,f0:u.f0*r,f1:(u.f1||u.f0)*r}),l=u=>this.T({lado:s,...u,v:(u.v||.5)*o,f0:u.f0*r,f1:(u.f1||u.f0)*r});switch(t){case"aire":c({f0:900,f1:2600,d:.09,at:.03,v:.26,q:1.4});break;case"aireG":c({f0:420,f1:1500,d:.2,at:.05,v:.42,q:1.2});break;case"golpeC":l({f0:260,f1:90,d:.07,v:.5,duro:1}),c({f0:1900,d:.05,v:.32});break;case"golpe":l({f0:230,f1:58,d:.16,v:1,duro:1}),c({f0:1400,f1:500,d:.08,v:.55,duro:1}),c({f0:4200,d:.03,v:.3,tipo:"highpass"});break;case"golpeF":l({f0:190,f1:36,d:.34,v:1,duro:1}),c({f0:1700,f1:240,d:.2,v:.85,duro:1,eco:.35}),c({f0:5200,d:.05,v:.45,tipo:"highpass"}),l({f0:74,f1:34,d:.5,v:.55});break;case"golpeX":l({f0:230,f1:28,d:.7,v:1.1,duro:1}),c({f0:2600,f1:130,d:.5,v:1,duro:1,eco:.6}),c({f0:6e3,f1:2500,d:.12,v:.5,tipo:"highpass"}),l({f0:60,f1:28,d:1,v:.7}),c({f0:300,f1:60,d:1.1,v:.4,tipo:"lowpass",eco:.5,en:.05});break;case"boom":l({f0:150,f1:34,d:.42,v:.9,duro:1}),c({f0:1100,f1:160,d:.34,v:.7,eco:.4});break;case"trueno":c({f0:3200,f1:300,d:.22,v:.4,q:.5,eco:.5});for(let u=0;u<4;u++)c({f0:Oi(2600,2200),d:.03,en:.04+u*.05*Math.random(),v:.35,q:2});break;case"quejido":this.voz({quien:e.quien,d:.2,v:.34*o,al:1.15,fin:.7,lado:s});break;case"grito":this.voz({quien:e.quien,d:e.largo?1.5:.7,v:.55*o,de:.7,al:e.largo?1.55:1.4,fin:e.largo?1.7:1.3,lado:s});break;case"risa":for(let u=0;u<9;u++)this.voz({quien:"payaso",en:u*.145,d:.1,f:290-u*11+u%2*26,v:.5,de:1.15,al:1.1,fin:.8});break;case"bloqueo":l({f0:620,f1:380,d:.07,v:.35,tipo:"triangle"}),c({f0:2400,f1:1200,d:.07,v:.4,q:2}),l({f0:120,f1:70,d:.1,v:.5});break;case"vidrio":for(let u=0;u<9;u++)l({f0:Oi(3600,3600),d:Oi(.3,.3),en:u*.018,v:.16,tipo:"triangle",eco:.5});c({f0:5200,f1:2600,d:.3,v:.6,tipo:"highpass",eco:.4});break;case"embiste":c({f0:300,f1:3800,d:.28,at:.05,v:.7,q:.9,eco:.25}),l({f0:110,f1:420,d:.22,v:.35,tipo:"sawtooth"}),l({f0:90,f1:40,d:.25,v:.6});break;case"dash":c({f0:700,f1:2600,d:.12,at:.02,v:.4});break;case"salto":c({f0:500,f1:1300,d:.13,at:.02,v:.3});break;case"tele":l({f0:2400,f1:420,d:.07,v:.3,tipo:"square"}),l({f0:420,f1:3200,d:.08,en:.05,v:.22,tipo:"square"}),c({f0:6e3,d:.05,v:.3,tipo:"highpass",eco:.4});break;case"prende":c({f0:180,f1:1500,d:.5,at:.05,v:.8,tipo:"lowpass",eco:.3}),l({f0:70,f1:190,d:.45,v:.5,tipo:"sawtooth"});break;case"carta":c({f0:3600,f1:6200,d:.05,v:.4,q:2}),l({f0:1300,f1:2300,d:.07,v:.16,tipo:"triangle"});break;case"globito":l({f0:260,f1:620,d:.12,v:.36,baja:.09}),c({f0:1200,d:.05,v:.15});break;case"plop":l({f0:900,f1:180,d:.05,v:.4}),c({f0:2600,d:.045,v:.5});break;case"choque":l({f0:130,f1:38,d:.4,v:.9,duro:1}),c({f0:900,f1:180,d:.4,v:.7,eco:.5});break;case"caida":l({f0:110,f1:46,d:.16,v:.7}),c({f0:500,f1:180,d:.16,v:.4,tipo:"lowpass"});break;case"crater":l({f0:120,f1:24,d:.9,v:1,duro:1}),c({f0:1300,f1:90,d:.9,v:.9,eco:.6,tipo:"lowpass"});for(let u=0;u<7;u++)c({f0:Oi(700,700),d:.05,en:.12+u*.07*Math.random()*2,v:.24,q:2});break;case"explosion":l({f0:150,f1:20,d:1.7,v:1.2,duro:1}),c({f0:3600,f1:60,d:1.9,v:1.1,eco:.9,tipo:"lowpass",duro:1}),c({f0:240,f1:50,d:2.4,v:.6,en:.15,tipo:"lowpass"});for(let u=0;u<9;u++)c({f0:Oi(900,1e3),d:.06,en:.3+Math.random()*.9,v:.2,q:2});break;case"grieta":for(let u=0;u<12;u++)c({f0:Oi(1500,2200),d:.05,en:u*.035,v:.6,q:1.6,duro:1});l({f0:70,f1:24,d:1.3,v:1,duro:1}),c({f0:420,f1:70,d:1.3,v:.8,tipo:"lowpass",eco:.6});break;case"rayoPre":l({f0:90,f1:760,d:.6,at:.05,v:.4,tipo:"sawtooth",vib:24,vibA:.05}),l({f0:400,f1:2600,d:.6,at:.1,v:.16,eco:.5}),c({f0:400,f1:4200,d:.6,at:.2,v:.36,q:2});break;case"definPre":case"despPre":l({f0:55,f1:420,d:1,at:.1,v:.6,tipo:"sawtooth",vib:18,vibA:.06}),c({f0:160,f1:5200,d:1,at:.3,v:.6,q:1.2,eco:.4});for(let u=0;u<6;u++)l({f0:520*Math.pow(1.19,u),d:.2,en:u*.09,v:.16,tipo:"square",eco:.6});break;case"rayo":l({f0:340,f1:52,d:.7,v:1,duro:1}),c({f0:5200,f1:700,d:.7,v:.9,eco:.5,duro:1});break;case"finrayo":c({f0:1800,f1:160,d:.5,v:.5,eco:.4});break;case"aviso":for(let u=0;u<3;u++)l({f0:880,d:.05,en:u*.09,v:.25,tipo:"square"});break;case"naipes":for(let u=0;u<16;u++)c({f0:Oi(3400,2600),d:.028,en:u*.019,v:.45,q:2.2});l({f0:140,f1:44,d:.3,v:.8,duro:1});break;case"globazo":l({f0:1100,f1:60,d:.18,v:1,duro:1}),c({f0:3200,f1:400,d:.32,v:1,duro:1,eco:.5}),l({f0:90,f1:30,d:.5,v:.8});break;case"giro":for(let u=0;u<11;u++)c({f0:1100,f1:1900,d:.035,en:u*.055,v:.34,q:3});c({f0:300,f1:1600,d:.7,at:.1,v:.4});break;case"rafaga":for(let u=0;u<6;u++)l({f0:330*Math.pow(1.122,u),d:.09,en:u*.05,v:.2,tipo:"square",eco:.4});break;case"duelo":l({f0:60,f1:300,d:1.4,v:.7,tipo:"sawtooth",duro:1}),c({f0:200,f1:6e3,d:1.4,at:.1,v:.6,eco:.5});break;case"despierta":l({f0:200,f1:30,d:1.2,v:1.1,duro:1}),c({f0:6e3,f1:200,d:1.3,v:1,eco:.9,duro:1}),[0,3,7,12,15,19].forEach((u,f)=>l({f0:294*Math.pow(2,u/12),d:.9,en:.05+f*.05,v:.16,tipo:"sawtooth",eco:.8}));break;case"chasquido":c({f0:2600,d:.03,v:1,q:1.5,eco:1}),l({f0:1800,f1:900,d:.03,v:.6,eco:.8});break;case"ko":[0,7,12].forEach(u=>l({f0:73*Math.pow(2,u/12),d:2.2,v:.4,tipo:"sawtooth",duro:1,eco:.5})),l({f0:520,d:2.4,v:.3,eco:.8}),l({f0:781,d:1.8,v:.2,eco:.8});break;case"campana":case"gong":for(let[u,f,d]of[[1,2,.5],[1.48,1.5,.3],[2.13,1,.24],[2.77,.7,.18]])l({f0:(t==="gong"?196:620)*u,d:f,v:d,eco:.6});c({f0:2600,d:.05,v:.5}),t==="gong"&&l({f0:100,f1:50,d:.5,v:.8});break;case"victoria":[[62,0],[66,.12],[69,.24],[74,.36],[69,.5],[74,.62],[78,.78]].forEach(([u,f])=>{l({f0:bn(u),d:.3,en:f,v:.22,tipo:"square",eco:.5}),l({f0:bn(u-12),d:.3,en:f,v:.2,tipo:"sawtooth"})});break;case"serie":c({f0:300,f1:5200,d:.3,at:.08,v:.7,q:1,eco:.4}),[0,7,12].forEach((u,f)=>l({f0:392*Math.pow(2,u/12),d:.16,en:f*.045,v:.2,tipo:"square",eco:.5})),this.voz({quien:e.quien,d:.3,v:.4,al:1.3,fin:1.1,lado:s});break;case"remata":[0,1,6,13].forEach(u=>l({f0:73*Math.pow(2,u/12),d:2,v:.34,tipo:"sawtooth",duro:1,eco:.6}));for(let u=0;u<4;u++)l({f0:74,f1:40,d:.16,en:.5+u*.55,v:.9}),l({f0:66,f1:38,d:.14,en:.66+u*.55,v:.7});break;case"fatal":l({f0:50,f1:300,d:1.3,at:.2,v:.7,tipo:"sawtooth",duro:1}),c({f0:180,f1:4200,d:1.3,at:.3,v:.6,eco:.8}),[0,3,6,9].forEach((u,f)=>l({f0:147*Math.pow(2,u/12),d:1.2,en:.1+f*.09,v:.18,tipo:"square",eco:.8}));break;case"ficha":c({f0:1800,f1:4200,d:.5,at:.04,v:.5,q:3});for(let u=0;u<9;u++)l({f0:1500+u%2*500,d:.03,en:u*.045,v:.13,tipo:"triangle"});break;case"dados":for(let u=0;u<9;u++)c({f0:Oi(2400,1400),d:.028,en:u*.055*(1+u*.04),v:.5,q:3});l({f0:1700,f1:300,d:.7,v:.18,tipo:"triangle"});break;case"dadocae":l({f0:150,f1:34,d:.5,v:1,duro:1}),c({f0:1900,f1:300,d:.2,v:.8,duro:1,eco:.4}),l({f0:1046,d:.3,en:.08,v:.2,tipo:"square",eco:.6}),l({f0:1568,d:.4,en:.16,v:.18,tipo:"square",eco:.6});break;case"caja":l({f0:300,f1:180,d:.1,v:.6}),c({f0:900,d:.07,v:.5}),[659,784,880,784,659,988].forEach((u,f)=>l({f0:u,d:.09,en:.1+f*.085,v:.14,tipo:"triangle",eco:.3}));break;case"resorte":l({f0:130,f1:620,d:.45,v:.7,tipo:"sawtooth",vib:26,vibA:.22,eco:.3}),l({f0:1100,f1:70,d:.16,v:.9,duro:1}),c({f0:2600,f1:500,d:.25,v:.8,eco:.5});for(let u=0;u<4;u++)this.voz({quien:"payaso",en:.12+u*.12,d:.09,f:330-u*14,v:.4,de:1.15,al:1.1,fin:.8});break;case"bocina":for(let u of[0,.17])l({f0:370,f1:360,d:.11,en:u,v:.36,tipo:"sawtooth"}),l({f0:466,f1:455,d:.11,en:u,v:.3,tipo:"square"});l({f0:70,f1:190,d:.9,v:.4,tipo:"sawtooth"});break;case"bocina2":l({f0:330,f1:120,d:.34,v:.4,tipo:"sawtooth"}),l({f0:300,f1:400,d:.1,en:.36,v:.2,tipo:"sawtooth"});break;case"muro":l({f0:110,f1:30,d:.45,v:1,duro:1}),c({f0:1500,f1:160,d:.24,v:.8,eco:.5}),c({f0:3800,d:.04,v:.5,q:2});break;case"encierra":l({f0:1400,f1:40,d:.5,v:.9,duro:1}),c({f0:6e3,f1:300,d:.8,v:.9,eco:.9});for(let u=0;u<12;u++)c({f0:Oi(3600,2400),d:.025,en:u*.022,v:.4,q:2.4});break;case"siete":[0,4,7,12].forEach((u,f)=>l({f0:784*Math.pow(2,u/12),d:.35,en:f*.07,v:.16,tipo:"triangle",eco:.8}));break;case"tajo":c({f0:7200,f1:1800,d:.4,v:.9,tipo:"highpass",eco:1}),l({f0:3200,f1:2400,d:1.1,v:.22,tipo:"triangle",eco:1}),l({f0:4700,f1:4100,d:.8,v:.14,eco:1});break;case"monedas":for(let u=0;u<20;u++)l({f0:Oi(3e3,1600),d:.14,en:.15+u*.05+Math.random()*.04,v:.12,tipo:"triangle",eco:.5});break;case"sopla":c({f0:500,f1:2400,d:.34,at:.06,v:.7,q:1.2}),l({f0:170,f1:420,d:.36,at:.05,v:.4,tipo:"sawtooth",vib:34,vibA:.08});break;case"nudo":l({f0:700,f1:1500,d:.16,v:.3,tipo:"sawtooth",vib:40,vibA:.15}),l({f0:1400,f1:800,d:.12,en:.18,v:.3,tipo:"sawtooth",vib:44,vibA:.15});break;case"sube":l({f0:260,f1:980,d:1.7,at:.1,v:.2,tipo:"triangle",vib:6,vibA:.05,eco:.6});break;case"vitoreo":c({f0:900,f1:1300,d:2,at:.3,v:.4,q:.7,eco:.7});for(let u=0;u<14;u++)c({f0:Oi(1700,900),d:.03,en:.2+u*.09*Math.random()*1.6,v:.34,q:1.4});break;case"elige":l({f0:660,f1:990,d:.06,v:.2,tipo:"square"});break;case"pasa":l({f0:440,d:.03,v:.12,tipo:"square"});break;case"acepta":l({f0:523,d:.07,v:.22,tipo:"square"}),l({f0:1046,d:.2,en:.06,v:.2,tipo:"square",eco:.4}),c({f0:300,f1:3200,d:.25,v:.35});break;case"numero":l({f0:98,f1:49,d:.5,v:.8,duro:1}),c({f0:900,f1:200,d:.3,v:.4,eco:.5});break}}sigue(t,e,i){let n=this.ctx;if(!n||n.state!=="running"&&!this.fuera)return;let s=this.con[t];if(!s){let r=t.startsWith("carga"),o=n.createGain(),c=n.createOscillator(),l=n.createOscillator(),u=n.createBufferSource(),f=n.createBiquadFilter(),d=n.createGain();o.gain.value=0,c.type="sawtooth",l.type="square";let p=r?t==="carga1"?92:78:58;c.frequency.value=p,l.frequency.value=p*1.506,u.buffer=this.rui,u.loop=!0,f.type="bandpass",f.frequency.value=r?900:1900,f.Q.value=.6,d.gain.value=r?.5:.9;let v=n.createGain();v.gain.value=.22;let x=n.createOscillator(),g=n.createGain();x.frequency.value=r?17:31,g.gain.value=r?260:900,x.connect(g),g.connect(f.frequency),c.connect(v),l.connect(v),v.connect(o),u.connect(f),f.connect(d),d.connect(o),o.connect(this.fx),[c,l,u,x].forEach(m=>m.start()),s=this.con[t]={g:o,o:c,v:0,b:p}}s.pide=e,s.o.frequency.setTargetAtTime(s.b*(1+e*.25),n.currentTime,.4)}cuadro(){let t=this.ctx;if(t)for(let e in this.con){let i=this.con[e],n=i.pide||0;Math.abs(n-i.v)>.01&&(i.g.gain.setTargetAtTime(n*.55,t.currentTime,n>i.v?.04:.09),i.v=n),i.pide=0}}duerme(t){this.dormido=t;let e=this.ctx;e&&(t?e.suspend().catch(()=>{}):e.resume().catch(()=>{}))}volMusica(t){this.musVol=t,this.mus&&this.mus.gain.setTargetAtTime(t,this.ctx.currentTime,.05)}musica(t){if(!this.ctx){this.espera=t;return}this.tema!==t&&(this.tema=t,clearInterval(this.rel),t&&(this.pa=0,this.prox=this.ctx.currentTime+.08,this.rel=setInterval(()=>this.compone(),45)))}compone(t){let e=this.ctx,i=Hp[this.tema];if(!i||e.state!=="running"&&!t)return;this.prox<e.currentTime-.4&&(this.prox=e.currentTime+.05);let n=60/i.bpm/4;for(;this.prox<(t||e.currentTime+.16);)this.pasoM(i,this.pa,this.prox,n),this.pa++,this.prox+=n}nota(t,e,i,n,s,r,o){let c=this.ctx,l=c.createOscillator(),u=c.createGain();if(l.type=s,l.frequency.value=t,u.gain.setValueAtTime(1e-4,e),u.gain.linearRampToValueAtTime(n,e+.006),u.gain.setValueAtTime(n*.8,e+Math.max(.01,i-.03)),u.gain.linearRampToValueAtTime(1e-4,e+i),o){let f=c.createBiquadFilter();f.type="lowpass",f.frequency.setValueAtTime(o*1.6,e),f.frequency.exponentialRampToValueAtTime(o*.6,e+i),l.connect(f),f.connect(u)}else l.connect(u);u.connect(r),l.start(e),l.stop(e+i+.02)}caja(t,e,i,n,s){let r=this.ctx,o=r.createBufferSource(),c=r.createBiquadFilter(),l=r.createGain();o.buffer=this.rui,o.loop=!0,c.type=s,c.frequency.value=i,l.gain.setValueAtTime(e,t),l.gain.exponentialRampToValueAtTime(1e-4,t+n),o.connect(c),c.connect(l),l.connect(this.mus),o.start(t,Math.random()),o.stop(t+n+.02)}bombo(t,e){let i=this.ctx,n=i.createOscillator(),s=i.createGain();n.frequency.setValueAtTime(150,t),n.frequency.exponentialRampToValueAtTime(42,t+.1),s.gain.setValueAtTime(e,t),s.gain.exponentialRampToValueAtTime(1e-4,t+.2),n.connect(s),s.connect(this.mus),n.start(t),n.stop(t+.22)}pasoM(t,e,i,n){let s=e%16,r=Math.floor(e/16),o=t.ac[r%8],c=Math.floor(r/8),l=t.mel[r%8],u=r<2,f=o[0],d=o[1]==="m"?3:4;(s%8===0||s===6&&r%2||s===10||this.ten>.5&&s%4===2)&&this.bombo(i,.85),(s===4||s===12||r%4===3&&s>=14)&&(this.caja(i,.42,1900,.15,"bandpass"),this.caja(i,.2,5200,.1,"highpass"),this.nota(190,i,.05,.18,"triangle",this.mus)),s%2===0&&this.caja(i,s%4===2?.15:.09,8200,s%4===2?.09:.03,"highpass"),s===0&&r%4===0&&this.caja(i,.24,5600,.8,"highpass"),(t.bajo==="galope"?s%4!==1:t.bajo!=="octava"||s%2===0)&&this.nota(bn(f+(t.bajo==="octava"&&s%4===2||t.bajo==="motor"&&s%8===7?12:0)),i,n*.85,.3,"sawtooth",this.mus,520);let v=s===0||s===6||s===12,x=v?s===0||s===6?5:3.5:0;if(v)for(let m of[12,19,24])this.nota(bn(f+m),i,n*x*.92,.16,"sawtooth",this.gui);else(s%2===0||s%4===3)&&this.nota(bn(f+12),i,n*.5,.2,"sawtooth",this.gui);if(!u&&s%4===2)for(let m of[24,24+d,31])this.nota(bn(f+m),i,n*.9,.034,"square",this.mus,2400);let g=l[s];if(!u&&g>0){let m=1;for(;s+m<16&&l[s+m]===-1;)m++;let _=c%3===2?12:0;this.nota(bn(g+_),i,n*m*.94,.085,t.voz,this.mus,t.brillo),this.nota(bn(g+_)*1.006,i,n*m*.94,.06,t.voz,this.mus,t.brillo),c%2&&this.nota(bn(g+_-(o[1]==="m"?5:4)),i,n*m*.9,.035,"triangle",this.mus),m>1&&this.nota(bn(g+_),i+n*3,n*.8,.02,t.voz,this.mus,1600)}}},$M=Object.keys(Hp)});var tb=Yh(()=>{var hi=Dl(Gr());Cp();Np();kp();Vp();var ha=document.getElementById("duelo"),Yy=document.getElementById("lienzo"),Lh=1e3/60,{B:Br}=hi.default,Gp=a=>{try{return matchMedia(a).matches}catch{return!1}},Pl=Gp("(pointer:coarse)"),Ei={musica:70,suave:Gp("(prefers-reduced-motion:reduce)"),calidad:Pl?1:2,vibra:!0,id:"crupier",nivel:1};try{Object.assign(Ei,JSON.parse(localStorage.getItem("duelo.op")||"{}"))}catch{}var Wp=()=>{try{localStorage.setItem("duelo.op",JSON.stringify(Ei))}catch{}},li=new _l,Ie=new bl,El=null,Re=null,se=null,zr=[null,null],Xt={modo:"menu",humanos:[!1,!1]},_n=!1,Al=!1,Rl=0,Ps=0,Ml=null,Cl=0,Ga=0,Dh=null,qp=!1,Sl=Date.now()^1523|0,Zy={toca:(a,t)=>{Xt.modo!=="menu"&&li.toca(a,t)},sigue:(a,t,e)=>{Xt.modo!=="menu"&&li.sigue(a,t,e)}},ne=new yl(ha,Tl);Ie.tactil(ha);var jy={Space:"Espacio",Enter:"Enter"};function $y(a,t){let e=Ie.pads();if((Ie.dos?e.length>1?!0:a===1&&e.length>0:e.length>0&&!Ie.ultTecla)&&window.Mando)return Mando.glifo({DEFIN:"rt",DESP:"l3"}[t]);if(!Ie.dos&&Ie.usoTactil)return"";let n=Ih[Ie.dos?"dos":"uno"][a],s=Object.keys(n).find(r=>n[r]===Br[t])||"";return jy[s]||s.replace(/^Key/,"")}function Is(a,t,e,i){Sl=Sl*1103515245+12345|0,se=hi.default.nueva({quien:t,semilla:Sl,entreno:a==="practica",entrada:a==="menu"?30:150}),Xt={modo:a,humanos:e,dos:a==="dos",nivel:i,quien:t,tactil:Pl||Ie.usoTactil,tecla:$y},zr=[0,1].map(n=>e[n]?null:hi.default.robot(i,Sl+n*77)),Ie.dos=a==="dos",Ie.suelta(),Ps=0,Cl=0,_n=!1,Re.menu=a==="menu",Re.tactil=Xt.tactil&&e[0],Re.nuevaPelea(se),a==="menu"?(ne.fuera(),Ie.activo=!1):(ne.menu(null),ne.pelea(se,Xt),ne.arranca(se),Ie.activo=!0,Xp()),document.documentElement.classList.toggle("md-jugando",a!=="menu"),Uh()}var Uh=()=>{li.volMusica(Ei.musica/100*.58*(Xt.modo==="menu"?.6:1)),li.musica(["feria","islas","espacio"][Math.min(2,(se?se.ronda:1)-1)])},Jy=()=>Ie.pads().length&&!Ie.ultTecla?"mando":Pl||Ie.usoTactil?"tactil":"teclado",Nh=()=>{Is("menu",["crupier","payaso"],[!1,!1],1),ne.menu("portada")};function Xp(){if(!Xt.humanos[0]&&!Xt.humanos[1]||Xt.tactil&&Xt.modo!=="practica")return ne.consejo("");let a=e=>`<kbd translate="no">${e}</kbd>`,t=e=>window.Mando?Mando.glifo(e):e;ne.consejo(Xt.tactil?"Toca golpe varias veces y luego embestir":Xt.dos?"":Ie.pads().length?`${t("x")} golpe \xB7 ${t("y")} fuerte \xB7 ${t("b")} energ\xEDa \xB7 ${t("rb")} poder \xB7 ${t("lb")} cubrir \xB7 ${t("a")} embestir`:`${a("J")} golpe \xB7 ${a("K")} fuerte \xB7 ${a("L")} energ\xEDa \xB7 ${a("I")} poder \xB7 ${a("U")} cubrir \xB7 ${a("Espacio")} embestir`,Xt.modo==="practica"?0:15e3)}function ua(a){if(!(!se||Xt.modo==="menu"||se.fase==="fin"||_n===a)){if(_n=a,Ie.activo=!a,Ie.suelta(),li.duerme(a),ne.menu(a?"pausa":null),a){let t=ha.querySelector("[data-a=rival]");t.hidden=ha.querySelector("[data-a=fatal]").hidden=Xt.modo!=="practica",t.textContent=["El rival: quieto","El rival: se cubre","El rival: pelea"][Ga]}document.documentElement.classList.toggle("md-enpausa",a)}}function Tl(a,t){if(li.prende(),a==="pasa")return li.toca("pasa");if(a==="elige")return li.toca("elige");if(a!=="pausa"&&!a.startsWith("op:")&&(_n&&a!=="sigue"&&!/controles|opciones|golpes|vuelve|rival|pantalla|fatal/.test(a)&&(_n=!1,li.duerme(!1),document.documentElement.classList.remove("md-enpausa")),li.toca("acepta")),a.startsWith("elige:"))return ne.elige(a.slice(6),Ei.id,Ei.nivel);if(a.startsWith("op:"))return Ky(a.slice(3),t);switch(a){case"ver":return Is("ver",Math.random()<.5?["crupier","payaso"]:["payaso","crupier"],[!1,!1],1);case"pelear":{Ei.id=ne.id,Ei.nivel=ne.n,Wp();let e=hi.default.ORDEN.find(i=>i!==ne.id);return Ga=0,Is(ne.modo,[ne.id,e],[!0,ne.modo==="dos"],ne.modo==="maquina"?ne.n:1)}case"pausa":return ua(!0);case"sigue":return ua(!1);case"otra":return Is(Xt.modo,Xt.quien,Xt.humanos,Xt.nivel);case"cambia":{let e=Xt.modo;return Nh(),ne.elige(e,Ei.id,Ei.nivel)}case"golpes":return Ml=ne.viendo,ne.golpes(Xt.modo==="menu"?Ei.id:Xt.quien[0],Jy()),ne.menu("golpes");case"fatal":ua(!1),ne.grita("","",1),hi.default.ensayaFatal(se,0);for(let e of se.ev)Re.suceso(se,e),ne.suceso(se,e);se.ev=[];return;case"menu":return Nh();case"controles":return Ml=ne.viendo,ne.tabla(Xt.dos?"dos":Ie.pads().length?"mando":Pl?"tactil":"teclado"),ne.menu("como");case"opciones":return Ml=ne.viendo,ne.opciones(Ei),ne.menu("op");case"vuelve":return ne.menu(Ml||"portada");case"rival":Ga=(Ga+1)%3,t.textContent=["El rival: quieto","El rival: se cubre","El rival: pelea"][Ga];return;case"pantalla":return Qy()}}function Ky(a,t){Ei[a]=t,Wp(),a==="musica"&&Uh(),a==="suave"&&Re.suave(t),a==="calidad"&&$p()}function Qy(){let a=document,t=a.documentElement;try{if(a.fullscreenElement||a.webkitFullscreenElement)(a.exitFullscreen||a.webkitExitFullscreen).call(a);else{let e=(t.requestFullscreen||t.webkitRequestFullscreen).call(t,{navigationUI:"hide"});e&&e.catch&&e.catch(()=>{})}}catch{}}function Yp(){Re.guarda(se);let a=Dh||Ie.lee(),t=[0,1].map(e=>Xt.humanos[e]?a[e]:Xt.modo==="practica"&&Ga<2?Ga&&se.f[0].e!=="libre"?Br.GUARDIA:0:hi.default.piensa(se,e,zr[e]));for(let e=0;e<2;e++)Xt.humanos[e]&&t[e]&Br.DEFIN&&se.f[e].ki<hi.default.KI&&se.f[e].vida<=hi.default.VIDA/2&&!se.f[e].usoDesp&&se.fase!=="remate"&&(t[e]=t[e]&~Br.DEFIN|Br.DESP);hi.default.paso(se,t[0],t[1]);for(let e of se.ev)if(Re.suceso(se,e),ne.suceso(se,e),(e.k==="ronda"||e.k==="pelea")&&Uh(),Ei.vibra&&Xt.modo!=="menu"&&(e.k==="golpe"&&!e.multi&&e.fza>1||e.k==="ko"||e.k==="cinegolpe"||e.k==="remate"||e.k==="hito"||e.k==="castillo"))for(let i=0;i<2;i++)Xt.humanos[i]&&Ie.vibra(i,e.k==="golpe"&&e.fza<3?.5:1,e.k==="golpe"?110:220);li.ten=Math.min(se.f[0].vida,se.f[1].vida)<300?1:0}function Zp(a){if(requestAnimationFrame(Zp),!Al||qp)return;let t=Math.min(100,Math.max(0,a-Rl));if(Rl=a,_n||document.hidden||window.Gira&&Gira.puesta&&Gira.puesta()&&Xt.modo!=="menu"){li.cuadro();return}Ps+=t;let e=0;for(;Ps>=Lh-.2&&e<5;)Yp(),Ps-=Lh,e++,Xt.modo==="menu"&&se.fase==="fin"&&se.tf>200&&Is("menu",["crupier","payaso"],[!1,!1],1);e===5&&(Ps=0),Re.dibuja(se,t/1e3,Math.max(0,Math.min(1,Ps/Lh)),hi.default),Re.ritmo(t),ne.cuadro(se,t/1e3),li.cuadro(),Xt.modo!=="menu"&&se.fase==="fin"&&!Cl&&se.tf>110&&(Cl=1,Ie.activo=!1,ne.final(se,Xt))}function wl(){let a=ha.getBoundingClientRect();Re&&a.width&&a.height&&Re.tam(a.width,a.height,window.devicePixelRatio||1),ha.classList.toggle("md-alto",a.height>a.width)}function jp(){Re=new vl(document.getElementById("lienzo"),{calidad:Ei.calidad,sonido:Zy}),Re.suave(Ei.suave),Re.cosas.fotos=El,Re.letrero=(a,t)=>{Xt.modo!=="menu"&&ne.numero(a,t)},Re.remato=a=>{Xt.modo!=="menu"&&ne.remato(a)},Re.rotulo=(a,t)=>{Xt.modo!=="menu"&&ne.rotulo(a,t,se)}}function $p(){let a=document.getElementById("lienzo"),t=a.cloneNode(!1);Re.libera(),a.replaceWith(t),jp(),wl(),Re.quienes(se.f.map(e=>e.id)),Re.lugar.pon(["feria","islas","espacio"][Math.min(2,se.ronda-1)]),Re.menu=Xt.modo==="menu",Re.tactil=Xt.tactil&&Xt.humanos[0],Re.grieta=se.ronda===1&&se.fase!=="entrada"?1:0,Re.dibuja(se,.016,1,hi.default),Jp(t)}function Jp(a){let t=()=>a===document.getElementById("lienzo");a.addEventListener("webglcontextlost",e=>{t()&&(e.preventDefault(),Al=!1)}),a.addEventListener("webglcontextrestored",()=>{t()&&($p(),Al=!0)})}try{jp()}catch(a){console.error(a),ne.menu("falla"),document.documentElement.classList.add("md-listo")}Re&&(El=Re.retratos(hi.default),Re.cosas.fotos=El,ne.retratos(El),Nh(),wl(),Jp(Yy),new ResizeObserver(wl).observe(ha),addEventListener("resize",wl),addEventListener("keydown",a=>{Ie.ultTecla=!0,ne.porTecla=!0,li.prende(),(a.code==="Escape"||a.code==="KeyM"&&!1)&&(/como|op|golpes/.test(ne.viendo)?Tl("vuelve"):ne.viendo==="elige"?Tl("menu"):Xt.modo!=="menu"&&ua(!_n)),a.code==="Space"&&a.target===document.body&&a.preventDefault()}),addEventListener("pointerdown",a=>{ne.porTecla=!1,li.prende(),a.pointerType==="touch"&&!Ie.usoTactil&&(Ie.usoTactil=!0,Xt.tactil=!0,Xt.modo!=="menu"&&(ne.tac.hidden=!Xt.humanos[0],Re.tactil=Xt.humanos[0]))},!0),addEventListener("gamepadconnected",()=>{Ie.ultTecla=!1,Xp()}),document.addEventListener("visibilitychange",()=>{document.hidden?Xt.modo!=="menu"?ua(!0):li.duerme(!0):_n||li.duerme(!1),Rl=performance.now()}),addEventListener("blur",()=>{Xt.humanos[0]&&document.activeElement&&document.activeElement.tagName!=="IFRAME"&&ua(!0)}),!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen&&(ha.querySelector(".md-pant").hidden=!0),window.Mando&&Mando.configura({stick:null,flechas:!1,botones:{start:()=>{Xt.modo!=="menu"&&ua(!_n)}},menu:()=>Xt.modo==="menu"||_n||se.fase==="fin"&&Cl,inicio:".md-p:not([hidden]) button",pistas:[["x","golpe"],["y","fuerte"],["b","energ\xEDa"],["a","embestir"],["rb","poder"],["lb","cubrir"],["rt","final"],["start","pausa"]]}),/[?&]prueba\b/.test(location.search)&&(window.Duelo={MOT:hi.default,vista:Re,ui:ne,control:Ie,son:li,accion:Tl,pelea:Is,get est(){return se},get M(){return Xt},set para(a){qp=a},bot(a,t,e=5){Xt.humanos[a]=!1,zr[a]=hi.default.robot(t,e)},avanza(a,t=null,e=null,i=!0){for(let n=0;n<a;n++){let s=Xt.humanos.slice();Dh=[t||0,e||0],Xt.humanos=[t!==null,e!==null];for(let r=0;r<2;r++)zr[r]=zr[r]||hi.default.robot(1,9+r);Yp(),Xt.humanos=s,Dh=null}i&&(Re.dibuja(se,a/60,1,hi.default),ne.cuadro(se,a/60))}}),Al=!0,Rl=performance.now(),document.documentElement.classList.add("md-listo"),requestAnimationFrame(Zp))});tb();})();
