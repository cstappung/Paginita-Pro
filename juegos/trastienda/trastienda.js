(()=>{var wx=Object.create;var tf=Object.defineProperty;var Ax=Object.getOwnPropertyDescriptor;var Cx=Object.getOwnPropertyNames;var Rx=Object.getPrototypeOf,Ix=Object.prototype.hasOwnProperty;var yn=(s,t,e)=>()=>{if(e)throw e[0];try{return s&&(t=s(s=0)),t}catch(n){throw e=[n],n}};var ef=(s,t)=>()=>{try{return t||s((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}},Px=(s,t)=>{for(var e in t)tf(s,e,{get:t[e],enumerable:!0})},Lx=(s,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Cx(t))!Ix.call(s,i)&&i!==e&&tf(s,i,{get:()=>t[i],enumerable:!(n=Ax(t,i))||n.enumerable});return s};var Ua=(s,t,e)=>(e=s!=null?wx(Rx(s)):{},Lx(t||!s||!s.__esModule?tf(e,"default",{value:s,enumerable:!0}):e,s));function Nx(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Fr(s,t){return new Dx[s](t)}function U0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Hr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Dd(){let s=Hr("canvas");return s.style.display="block",s}function F0(s){es=s}function O0(){return es}function Gr(...s){let t="THREE."+s.shift();es?es("log",t,...s):console.log(t,...s)}function z0(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Bt(...s){s=z0(s);let t="THREE."+s.shift();if(es)es("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Zt(...s){s=z0(s);let t="THREE."+s.shift();if(es)es("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function hi(...s){let t=s.join(" ");t in Pp||(Pp[t]=!0,Bt(...s))}function B0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Ln(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[s&255]+nn[s>>8&255]+nn[s>>16&255]+nn[s>>24&255]+"-"+nn[t&255]+nn[t>>8&255]+"-"+nn[t>>16&15|64]+nn[t>>24&255]+"-"+nn[e&63|128]+nn[e>>8&255]+"-"+nn[e>>16&255]+nn[e>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function ne(s,t,e){return Math.max(t,Math.min(e,s))}function Ud(s,t){return(s%t+t)%t}function Ux(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Fx(s,t,e){return s!==t?(e-s)/(t-s):0}function ja(s,t,e){return(1-e)*s+e*t}function Ox(s,t,e,n){return ja(s,t,1-Math.exp(-e*n))}function zx(s,t=1){return t-Math.abs(Ud(s,t*2)-t)}function Bx(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function kx(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Vx(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Hx(s,t){return s+Math.random()*(t-s)}function Gx(s){return s*(.5-Math.random())}function Wx(s){s!==void 0&&(Lp=s);let t=Lp+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Xx(s){return s*Fs}function qx(s){return s*zs}function Yx(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Jx(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Zx(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function $x(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),f=r((t-n)/2),u=a((t-n)/2),d=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*f,l*u,o*c);break;case"YZY":s.set(l*u,o*h,l*f,o*c);break;case"ZXZ":s.set(l*f,l*u,o*h,o*c);break;case"XZX":s.set(o*h,l*m,l*d,o*c);break;case"YXY":s.set(l*d,o*h,l*m,o*c);break;case"ZYZ":s.set(l*m,l*d,o*h,o*c);break;default:Bt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function pn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:case Uint8ClampedArray:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function re(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Kx(){let s={enabled:!0,workingColorSpace:Qi,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===xe&&(i.r=Ai(i.r),i.g=Ai(i.g),i.b=Ai(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===xe&&(i.r=Or(i.r),i.g=Or(i.g),i.b=Or(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===gi?Vr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return hi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return hi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Qi]:{primaries:t,whitePoint:n,transfer:Vr,toXYZ:Dp,fromXYZ:Up,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Pe},outputColorSpaceConfig:{drawingBufferColorSpace:Pe}},[Pe]:{primaries:t,whitePoint:n,transfer:xe,toXYZ:Dp,fromXYZ:Up,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Pe}}}),s}function Ai(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Or(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}function rf(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?uo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Bt("Texture: Unable to serialize Texture."),{})}function lf(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}function gf(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Ts.fromArray(s,r);let o=i.x*Math.abs(Ts.x)+i.y*Math.abs(Ts.y)+i.z*Math.abs(Ts.z),l=t.dot(Ts),c=e.dot(Ts),h=n.dot(Ts);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}function ov(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function bn(s){Math.abs(s)>65504&&Bt("DataUtils.toHalfFloat(): Value out of range."),s=ne(s,-65504,65504),wi.floatView[0]=s;let t=wi.uint32View[0],e=t>>23&511;return wi.baseTable[e]+((t&8388607)>>wi.shiftTable[e])}function Ja(s){let t=s>>10;return wi.uint32View[0]=wi.mantissaTable[wi.offsetTable[t]+(s&1023)]+wi.exponentTable[t],wi.floatView[0]}function Ac(s,t,e,n,i,r){Rr.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Va.x=r*Rr.x-i*Rr.y,Va.y=i*Rr.x+r*Rr.y):Va.copy(Rr),s.copy(t),s.x+=Va.x,s.y+=Va.y,s.applyMatrix4(G0)}function pv(s,t,e,n,i,r,a,o){let l;if(t.side===cn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===Fi,o),l===null)return null;Fc.copy(o),Fc.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Fc);return c<e.near||c>e.far?null:{distance:c,point:Fc.clone(),object:s}}function Oc(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Lc),s.getVertexPosition(l,Nc),s.getVertexPosition(c,Dc);let h=pv(s,t,e,n,Lc,Nc,Dc,Zp);if(h){let f=new k;Kn.getBarycoord(Zp,Lc,Nc,Dc,f),i&&(h.uv=Kn.getInterpolatedAttribute(i,o,l,c,f,new Ct)),r&&(h.uv1=Kn.getInterpolatedAttribute(r,o,l,c,f,new Ct)),a&&(h.normal=Kn.getInterpolatedAttribute(a,o,l,c,f,new k),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new k,materialIndex:0};Kn.getNormal(Lc,Nc,Dc,u.normal),h.face=u,h.barycoord=f}return h}function Tf(s,t){return s-t}function _v(s,t){return s.z-t.z}function yv(s,t){return t.z-s.z}function Tv(s,t,e=0){let n=t.itemSize;if(s.isInterleavedBufferAttribute||s.array.constructor!==t.array.constructor){let i=s.count;for(let r=0;r<i;r++)for(let a=0;a<n;a++)t.setComponent(r+e,a,s.getComponent(r,a))}else t.array.set(s.array,e*n);t.needsUpdate=!0}function Rs(s,t){if(s.constructor!==t.constructor){let e=Math.min(s.length,t.length);for(let n=0;n<e;n++)t[n]=s[n]}else{let e=Math.min(s.length,t.length);t.set(new s.constructor(s.buffer,0,e))}}function Wc(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(vu.fromBufferAttribute(o,i),_u.fromBufferAttribute(o,r),e.distanceSqToSegment(vu,_u,Af,am)>n)return;Af.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Af);if(!(c<t.near||c>t.far))return{distance:c,point:am.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}function um(s,t,e,n,i,r,a){let o=kf.distanceSqToPoint(s);if(o<e){let l=new k;kf.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}function Fd(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,f){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+f)+(l-o)/f;u*=h,d*=h,i(a,o,u,d)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}function dm(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function wv(s,t){let e=1-s;return e*e*t}function Av(s,t){return 2*(1-s)*s*t}function Cv(s,t){return s*s*t}function Qa(s,t,e,n){return wv(s,t)+Av(s,e)+Cv(s,n)}function Rv(s,t){let e=1-s;return e*e*e*t}function Iv(s,t){let e=1-s;return 3*e*e*s*t}function Pv(s,t){return 3*(1-s)*s*s*t}function Lv(s,t){return s*s*s*t}function to(s,t,e,n,i){return Rv(s,t)+Iv(s,e)+Pv(s,n)+Lv(s,i)}function Nv(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=W0(s,0,i,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=zv(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,f=l;for(let u=e;u<i;u+=e){let d=s[u],m=s[u+1];d<o&&(o=d),m<l&&(l=m),d>h&&(h=d),m>f&&(f=m)}c=Math.max(h-o,f-l),c=c!==0?32767/c:0}return Ro(r,a,e,o,l,c,0),a}function W0(s,t,e,n,i){let r;if(i===Zv(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=pm(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=pm(a/n|0,s[a],s[a+1],r);return r&&ia(r,r.next)&&(Po(r),r=r.next),r}function $s(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(ia(e,e.next)||Re(e.prev,e,e.next)===0)){if(Po(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Ro(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Gv(s,n,i,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?Uv(s,n,i,r):Dv(s)){t.push(l.i,s.i,c.i),Po(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Fv($s(s),t),Ro(s,t,e,n,i,r,2)):a===2&&Ov(s,t,e,n,i,r):Ro($s(s),t,e,n,i,r,1);break}}}function Dv(s){let t=s.prev,e=s,n=s.next;if(Re(t,e,n)>=0)return!1;let i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),f=Math.min(o,l,c),u=Math.max(i,r,a),d=Math.max(o,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=u&&m.y>=f&&m.y<=d&&Za(i,o,r,l,a,c,m.x,m.y)&&Re(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Uv(s,t,e,n){let i=s.prev,r=s,a=s.next;if(Re(i,r,a)>=0)return!1;let o=i.x,l=r.x,c=a.x,h=i.y,f=r.y,u=a.y,d=Math.min(o,l,c),m=Math.min(h,f,u),M=Math.max(o,l,c),p=Math.max(h,f,u),g=Vf(d,m,t,e,n),_=Vf(M,p,t,e,n),S=s.prevZ,v=s.nextZ;for(;S&&S.z>=g&&v&&v.z<=_;){if(S.x>=d&&S.x<=M&&S.y>=m&&S.y<=p&&S!==i&&S!==a&&Za(o,h,l,f,c,u,S.x,S.y)&&Re(S.prev,S,S.next)>=0||(S=S.prevZ,v.x>=d&&v.x<=M&&v.y>=m&&v.y<=p&&v!==i&&v!==a&&Za(o,h,l,f,c,u,v.x,v.y)&&Re(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;S&&S.z>=g;){if(S.x>=d&&S.x<=M&&S.y>=m&&S.y<=p&&S!==i&&S!==a&&Za(o,h,l,f,c,u,S.x,S.y)&&Re(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;v&&v.z<=_;){if(v.x>=d&&v.x<=M&&v.y>=m&&v.y<=p&&v!==i&&v!==a&&Za(o,h,l,f,c,u,v.x,v.y)&&Re(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Fv(s,t){let e=s;do{let n=e.prev,i=e.next.next;!ia(n,i)&&q0(n,e,e.next,i)&&Io(n,i)&&Io(i,n)&&(t.push(n.i,e.i,i.i),Po(e),Po(e.next),e=s=i),e=e.next}while(e!==s);return $s(e)}function Ov(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&qv(a,o)){let l=Y0(a,o);a=$s(a,a.next),l=$s(l,l.next),Ro(a,t,e,n,i,r,0),Ro(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function zv(s,t,e,n){let i=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=W0(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Xv(c))}i.sort(Bv);for(let r=0;r<i.length;r++)e=kv(i[r],e);return e}function Bv(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function kv(s,t){let e=Vv(s,t);if(!e)return t;let n=Y0(e,s);return $s(n,n.next),$s(e,e.next)}function Vv(s,t){let e=t,n=s.x,i=s.y,r=-1/0,a;if(ia(s,e))return e;do{if(ia(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let f=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&X0(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){let f=Math.abs(i-e.y)/(n-e.x);Io(e,s)&&(f<h||f===h&&(e.x>a.x||e.x===a.x&&Hv(a,e)))&&(a=e,h=f)}e=e.next}while(e!==o);return a}function Hv(s,t){return Re(s.prev,s,t.prev)<0&&Re(t.next,s,s.next)<0}function Gv(s,t,e,n){let i=s;do i.z===0&&(i.z=Vf(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Wv(i)}function Wv(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function Vf(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Xv(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function X0(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Za(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&X0(s,t,e,n,i,r,a,o)}function qv(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Yv(s,t)&&(Io(s,t)&&Io(t,s)&&Jv(s,t)&&(Re(s.prev,s,t.prev)||Re(s,t.prev,t))||ia(s,t)&&Re(s.prev,s,s.next)>0&&Re(t.prev,t,t.next)>0)}function Re(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ia(s,t){return s.x===t.x&&s.y===t.y}function q0(s,t,e,n){let i=Kc(Re(s,t,e)),r=Kc(Re(s,t,n)),a=Kc(Re(e,n,s)),o=Kc(Re(e,n,t));return!!(i!==r&&a!==o||i===0&&$c(s,e,t)||r===0&&$c(s,n,t)||a===0&&$c(e,s,n)||o===0&&$c(e,t,n))}function $c(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Kc(s){return s>0?1:s<0?-1:0}function Yv(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&q0(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Io(s,t){return Re(s.prev,s,s.next)<0?Re(s,t,s.next)>=0&&Re(s,s.prev,t)>=0:Re(s,t,s.prev)<0||Re(s,s.next,t)<0}function Jv(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Y0(s,t){let e=Hf(s.i,s.x,s.y),n=Hf(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function pm(s,t,e,n){let i=Hf(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Po(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Hf(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Zv(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}function mm(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function gm(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}function Kv(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}function jv(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){let i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}function xm(s,t,e){let n=`${s.x},${s.y},${s.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${s.x},${s.y},${s.z}`;return e.has(n)===!0||e.has(i)===!0?!1:(e.add(n),e.add(i),!0)}function or(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(_m(i))i.isRenderTargetTexture?(Bt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(_m(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function hn(s){let t={};for(let e=0;e<s.length;e++){let n=or(s[e]);for(let i in n)t[i]=n[i]}return t}function _m(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Qv(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Od(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:le.workingColorSpace}function $n(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function eo(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function J0(s){function t(i,r){return s[i]-s[r]}let e=s.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function Wf(s,t,e){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=e[r]*t;for(let l=0;l!==t;++l)i[a++]=s[o+l]}return i}function Z0(s,t,e,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(t.push(r.time),e.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(t.push(r.time),a.toArray(e,e.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(t.push(r.time),e.push(a)),r=s[i++];while(r!==void 0)}function n_(s,t,e,n,i=30){let r=s.clone();r.name=t;let a=[];for(let l=0;l<r.tracks.length;++l){let c=r.tracks[l],h=c.getValueSize(),f=[],u=[];for(let d=0;d<c.times.length;++d){let m=c.times[d]*i;if(!(m<e||m>=n)){f.push(c.times[d]);for(let M=0;M<h;++M)u.push(c.values[d*h+M])}}f.length!==0&&(c.times=$n(f,c.times.constructor),c.values=$n(u,c.values.constructor),a.push(c))}r.tracks=a;let o=1/0;for(let l=0;l<r.tracks.length;++l)o>r.tracks[l].times[0]&&(o=r.tracks[l].times[0]);for(let l=0;l<r.tracks.length;++l)r.tracks[l].shift(-1*o);return r.resetDuration(),r}function i_(s,t=0,e=s,n=30){n<=0&&(n=30);let i=e.tracks.length,r=t/n;for(let a=0;a<i;++a){let o=e.tracks[a],l=o.ValueTypeName;if(l==="bool"||l==="string")continue;let c=s.tracks.find(function(g){return g.name===o.name&&g.ValueTypeName===l});if(c===void 0)continue;let h=0,f=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=f/3);let u=0,d=c.getValueSize();c.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(u=d/3);let m=o.times.length-1,M;if(r<=o.times[0]){let g=h,_=f-h;M=o.values.slice(g,_)}else if(r>=o.times[m]){let g=m*f+h,_=g+f-h;M=o.values.slice(g,_)}else{let g=o.createInterpolant(),_=h,S=f-h;g.evaluate(r),M=g.resultBuffer.slice(_,S)}l==="quaternion"&&new Ne().fromArray(M).normalize().conjugate().toArray(M);let p=c.times.length;for(let g=0;g<p;++g){let _=g*d+u;if(l==="quaternion")Ne.multiplyQuaternionsFlat(c.values,_,M,0,c.values,_);else{let S=d-u*2;for(let v=0;v<S;++v)c.values[_+v]-=M[v]}}}return s.blendMode=Nh,s}function $0(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function s_(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function r_(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=$0(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=s_(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}function ym(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}function a_(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ks;case"vector":case"vector2":case"vector3":case"vector4":return ua;case"color":return ca;case"quaternion":return js;case"bool":case"boolean":return di;case"string":return pi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function o_(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=a_(s.type);if(s.times===void 0){let n=[],i=[];Z0(s.keys,n,i,"value"),s.times=n,s.values=i}let e;return t.parse!==void 0?e=t.parse(s):e=new t(s.name,s.times,s.values,s.interpolation),eo(s.settings)&&(e.settings={inTangents:$n(s.settings.inTangents,Float32Array),outTangents:$n(s.settings.outTangents,Float32Array)}),e}function Mm(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}function c_(){this._document.hidden===!1&&this.reset()}function Nm(s,t){return s.distance-t.distance}function $f(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)$f(r[a],t,e,!0)}}function K0(s){let t=[];s.isBone===!0&&t.push(s);for(let e=0;e<s.children.length;e++)t.push(...K0(s.children[e]));return t}function Fe(s,t,e,n,i,r,a){su.set(i,r,a).unproject(n);let o=t[s];if(o!==void 0){let l=e.getAttribute("position");for(let c=0,h=o.length;c<h;c++)l.setXYZ(o[c],su.x,su.y,su.z)}}function T_(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2):(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0),s}function w_(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0):(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2),s}function A_(s){return s.repeat.x=1,s.repeat.y=1,s.offset.x=0,s.offset.y=0,s}function Uh(s,t,e,n){let i=C_(n);switch(e){case Ph:return s*t;case _l:return s*t/i.components*i.byteLength;case ya:return s*t/i.components*i.byteLength;case Bi:return s*t*2/i.components*i.byteLength;case yl:return s*t*2/i.components*i.byteLength;case Lh:return s*t*3/i.components*i.byteLength;case Ke:return s*t*4/i.components*i.byteLength;case Ml:return s*t*4/i.components*i.byteLength;case Ma:case ba:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Sa:case Ea:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Sl:case Tl:return Math.max(s,16)*Math.max(t,8)/4;case bl:case El:return Math.max(s,8)*Math.max(t,8)/2;case wl:case Al:case Rl:case Il:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Cl:case Ta:case Pl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ll:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Nl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Dl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Ul:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Fl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Ol:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case zl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Bl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case kl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Hl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Gl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Wl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Xl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ql:case Yl:case Jl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Zl:case $l:return Math.ceil(s/4)*Math.ceil(t/4)*8;case wa:case Kl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function C_(s){switch(s){case xn:case Ah:return{byteLength:1,components:1};case rr:case Ch:case un:return{byteLength:2,components:1};case xl:case vl:return{byteLength:2,components:4};case Un:case gl:case an:return{byteLength:4,components:1};case Rh:case Ih:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}var Kf,Hm,Gm,jf,ph,Qf,Wm,Xm,ms,td,er,Fi,cn,Dn,ni,nr,gs,mh,gh,ed,qm,xs,nd,id,sd,rd,ad,od,ld,cd,xh,vh,ud,hd,fd,dd,pd,md,gd,xd,vd,no,io,so,Os,ro,ao,oo,lo,ga,_d,yd,An,_h,yh,Mh,bh,Sh,Eh,Th,ou,Md,ml,ii,Oi,xa,va,ir,ji,mn,zr,Ce,wh,Ym,sr,Jm,ge,_a,Zm,si,$m,xn,Ah,Ch,rr,gl,Un,an,un,xl,vl,ar,Rh,Ih,Ph,Lh,Ke,Qn,zi,_l,ya,Bi,yl,Km,Ml,Ma,ba,Sa,Ea,bl,Sl,El,Tl,wl,Al,Cl,Rl,Il,Ta,Pl,Ll,Nl,Dl,Ul,Fl,Ol,zl,Bl,kl,Vl,Hl,Gl,Wl,Xl,ql,Yl,Jl,Zl,$l,wa,Kl,bd,Sd,Ed,Br,co,$a,lu,$i,Ki,kr,jl,Nh,jm,Qm,t0,Td,e0,n0,i0,mi,wd,gi,Pe,Qi,Vr,xe,s0,r0,a0,o0,Ka,l0,c0,u0,h0,f0,d0,p0,m0,g0,x0,v0,_0,y0,Ad,Cd,Rd,Id,Ql,Pd,Ld,tc,Nd,ec,M0,b0,S0,E0,T0,w0,A0,C0,R0,Dh,Sn,ts,I0,P0,L0,N0,D0,Dx,Pp,es,k0,En,nn,Lp,Fs,zs,V0,Hd,Ct,Ne,Gd,k,nf,Np,Wd,se,sf,Dp,Up,le,gr,uo,jx,kn,cu,Qx,af,De,Xd,he,Wr,He,Bs,uu,ks,hu,dh,ee,xr,Yn,tv,ev,Wi,vc,Rn,Fp,Op,on,Vs,nv,zp,vr,yi,_c,Fa,iv,sv,Bp,kp,Vp,Hp,rv,_r,of,fe,Pn,av,Hs,H0,Xi,yc,kt,sn,ho,fo,Ci,Jn,Mi,cf,bi,yr,Mr,Gp,uf,hf,ff,df,pf,mf,Kn,Xe,Si,Zn,Mc,br,Sr,Er,qi,Yi,Es,Oa,bc,Sc,Ts,wi,Xr,ke,Ec,lv,Qt,fu,du,pu,mu,qr,gu,Yr,xu,Gt,cv,za,xf,Ve,uv,zn,vf,Tr,In,Ba,$e,Kt,Gs,dn,ns,_f,hv,fv,Bn,dv,Ge,Jr,wr,ka,Ar,Cr,Rr,Va,G0,Tc,Ha,wc,Wp,yf,Xp,po,Cc,qp,mo,Ei,Mf,Rc,Ic,Ri,ln,Yp,ws,Pc,Jp,Lc,Nc,Dc,bf,Uc,Zp,Fc,ue,Ga,$p,Kp,mv,jp,zc,Sf,Qp,Ef,Ws,is,qe,tm,gv,Xs,Hn,Ir,em,Bc,nm,xv,Wa,Xa,ss,As,vv,kc,fi,im,go,Bf,Mn,Mv,bv,Sv,Vc,Cs,qa,sm,Ev,wf,rn,Hc,xo,je,vu,_u,rm,Ya,Gc,Af,am,ti,om,lm,Nn,vo,Zr,cm,kf,Xc,qc,qs,_o,yu,Mu,Ys,bu,Su,rs,Ii,Eu,Pi,yo,$r,as,Mo,Js,os,Kr,Li,bo,Yc,Jc,Cf,Zc,So,Tn,Zs,Eo,hm,fm,Rf,If,Pf,To,jr,wo,Qr,Ao,ta,ea,na,Tu,Co,ls,cs,Gf,Vn,Lo,$v,No,Do,sa,wn,Uo,Fo,us,Oo,zo,Bo,ko,Vo,vm,Ho,zd,t_,e_,Oe,ra,hs,Go,Wo,Xo,qo,Yo,aa,oa,Jo,Zo,wu,Ni,$o,la,Ko,jo,gn,di,ca,Ks,Qo,js,pi,ua,fs,jn,ha,Bd,tn,Ti,Xf,Gn,Au,Cu,Pr,ds,Ru,Iu,fa,ei,tl,Lf,bm,Sm,Qs,jc,Qc,ui,Di,Ji,Em,Tm,Le,qf,tr,Yf,Ui,ps,Jf,el,nl,il,da,sl,wm,rl,pa,al,ol,Nf,Pu,l_,Am,Cm,Df,Lu,tu,ma,Nu,Rm,Im,Is,Du,Lr,Nr,ll,cl,ul,Ps,Uf,u_,Ls,Ns,Uu,hl,Ds,Pm,h_,Us,Fu,Ou,fl,kd,f_,Vd,d_,p_,m_,g_,x_,v_,__,Zf,_e,zu,dl,y_,Bu,ku,Vu,M_,Hu,Gu,Wu,Lm,Xu,qu,Yu,Ju,qd,Zu,Dm,pl,Um,eu,Dr,Ur,Ff,b_,S_,$u,Fm,Ku,Zi,nu,Of,ju,Qu,E_,Om,zm,th,eh,nh,Bm,iu,km,ih,su,Ie,sh,ru,rh,ah,oh,Vm,au,zf,lh,ch,uh,hh,fh,Yd=yn(()=>{Kf="186",Hm={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Gm={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},jf=0,ph=1,Qf=2,Wm=3,Xm=0,ms=1,td=2,er=3,Fi=0,cn=1,Dn=2,ni=0,nr=1,gs=2,mh=3,gh=4,ed=5,qm=6,xs=100,nd=101,id=102,sd=103,rd=104,ad=200,od=201,ld=202,cd=203,xh=204,vh=205,ud=206,hd=207,fd=208,dd=209,pd=210,md=211,gd=212,xd=213,vd=214,no=0,io=1,so=2,Os=3,ro=4,ao=5,oo=6,lo=7,ga=0,_d=1,yd=2,An=0,_h=1,yh=2,Mh=3,bh=4,Sh=5,Eh=6,Th=7,ou="attached",Md="detached",ml=300,ii=301,Oi=302,xa=303,va=304,ir=306,ji=1e3,mn=1001,zr=1002,Ce=1003,wh=1004,Ym=1004,sr=1005,Jm=1005,ge=1006,_a=1007,Zm=1007,si=1008,$m=1008,xn=1009,Ah=1010,Ch=1011,rr=1012,gl=1013,Un=1014,an=1015,un=1016,xl=1017,vl=1018,ar=1020,Rh=35902,Ih=35899,Ph=1021,Lh=1022,Ke=1023,Qn=1026,zi=1027,_l=1028,ya=1029,Bi=1030,yl=1031,Km=1032,Ml=1033,Ma=33776,ba=33777,Sa=33778,Ea=33779,bl=35840,Sl=35841,El=35842,Tl=35843,wl=36196,Al=37492,Cl=37496,Rl=37488,Il=37489,Ta=37490,Pl=37491,Ll=37808,Nl=37809,Dl=37810,Ul=37811,Fl=37812,Ol=37813,zl=37814,Bl=37815,kl=37816,Vl=37817,Hl=37818,Gl=37819,Wl=37820,Xl=37821,ql=36492,Yl=36494,Jl=36495,Zl=36283,$l=36284,wa=36285,Kl=36286,bd=2200,Sd=2201,Ed=2202,Br=2300,co=2301,$a=2302,lu=2303,$i=2400,Ki=2401,kr=2402,jl=2500,Nh=2501,jm=0,Qm=1,t0=2,Td=3200,e0=3201,n0=3202,i0=3203,mi=0,wd=1,gi="",Pe="srgb",Qi="srgb-linear",Vr="linear",xe="srgb",s0="",r0="rg",a0="ga",o0=0,Ka=7680,l0=7681,c0=7682,u0=7683,h0=34055,f0=34056,d0=5386,p0=512,m0=513,g0=514,x0=515,v0=516,_0=517,y0=518,Ad=519,Cd=512,Rd=513,Id=514,Ql=515,Pd=516,Ld=517,tc=518,Nd=519,ec=35044,M0=35048,b0=35040,S0=35045,E0=35049,T0=35041,w0=35046,A0=35050,C0=35042,R0="100",Dh="300 es",Sn=2e3,ts=2001,I0={COMPUTE:"compute",RENDER:"render"},P0={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},L0={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},N0={TEXTURE_COMPARE:"depthTextureCompare"},D0={NONE:0,SHARED:1,FULL:2};Dx={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};Pp={},es=null;k0={[no]:io,[so]:oo,[ro]:lo,[Os]:ao,[io]:no,[oo]:so,[lo]:ro,[ao]:Os},En=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Lp=1234567,Fs=Math.PI/180,zs=180/Math.PI;V0={DEG2RAD:Fs,RAD2DEG:zs,generateUUID:Ln,clamp:ne,euclideanModulo:Ud,mapLinear:Ux,inverseLerp:Fx,lerp:ja,damp:Ox,pingpong:zx,smoothstep:Bx,smootherstep:kx,randInt:Vx,randFloat:Hx,randFloatSpread:Gx,seededRandom:Wx,degToRad:Xx,radToDeg:qx,isPowerOfTwo:Yx,ceilPowerOfTwo:Jx,floorPowerOfTwo:Zx,setQuaternionFromProperEuler:$x,normalize:re,denormalize:pn},Hd=class Hd{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Hd.prototype.isVector2=!0;Ct=Hd,Ne=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],f=n[i+3],u=r[a+0],d=r[a+1],m=r[a+2],M=r[a+3];if(f!==M||l!==u||c!==d||h!==m){let p=l*u+c*d+h*m+f*M;p<0&&(u=-u,d=-d,m=-m,M=-M,p=-p);let g=1-o;if(p<.9995){let _=Math.acos(p),S=Math.sin(_);g=Math.sin(g*_)/S,o=Math.sin(o*_)/S,l=l*g+u*o,c=c*g+d*o,h=h*g+m*o,f=f*g+M*o}else{l=l*g+u*o,c=c*g+d*o,h=h*g+m*o,f=f*g+M*o;let _=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=_,c*=_,h*=_,f*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],f=r[a],u=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+h*f+l*d-c*u,t[e+1]=l*m+h*u+c*f-o*d,t[e+2]=c*m+h*d+o*u-l*f,t[e+3]=h*m-o*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),f=o(r/2),u=l(n/2),d=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*d*m,this._y=c*d*f-u*h*m,this._z=c*h*m+u*d*f,this._w=c*h*f-u*d*m;break;case"YXZ":this._x=u*h*f+c*d*m,this._y=c*d*f-u*h*m,this._z=c*h*m-u*d*f,this._w=c*h*f+u*d*m;break;case"ZXY":this._x=u*h*f-c*d*m,this._y=c*d*f+u*h*m,this._z=c*h*m+u*d*f,this._w=c*h*f-u*d*m;break;case"ZYX":this._x=u*h*f-c*d*m,this._y=c*d*f+u*h*m,this._z=c*h*m-u*d*f,this._w=c*h*f+u*d*m;break;case"YZX":this._x=u*h*f+c*d*m,this._y=c*d*f+u*h*m,this._z=c*h*m-u*d*f,this._w=c*h*f-u*d*m;break;case"XZY":this._x=u*h*f-c*d*m,this._y=c*d*f-u*h*m,this._z=c*h*m+u*d*f,this._w=c*h*f+u*d*m;break;default:Bt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ne(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Gd=class Gd{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Np.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Np.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=i+l*f+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return nf.copy(this).projectOnVector(t),this.sub(nf)}reflect(t){return this.sub(nf.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ne(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Gd.prototype.isVector3=!0;k=Gd,nf=new k,Np=new Ne,Wd=class Wd{constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],m=n[8],M=i[0],p=i[3],g=i[6],_=i[1],S=i[4],v=i[7],A=i[2],E=i[5],R=i[8];return r[0]=a*M+o*_+l*A,r[3]=a*p+o*S+l*E,r[6]=a*g+o*v+l*R,r[1]=c*M+h*_+f*A,r[4]=c*p+h*S+f*E,r[7]=c*g+h*v+f*R,r[2]=u*M+d*_+m*A,r[5]=u*p+d*S+m*E,r[8]=u*g+d*v+m*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=h*a-o*c,u=o*l-h*r,d=c*r-a*l,m=e*f+n*u+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/m;return t[0]=f*M,t[1]=(i*c-h*n)*M,t[2]=(o*n-i*a)*M,t[3]=u*M,t[4]=(h*e-i*l)*M,t[5]=(i*r-o*e)*M,t[6]=d*M,t[7]=(n*l-c*e)*M,t[8]=(a*e-n*r)*M,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return hi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(sf.makeScale(t,e)),this}rotate(t){return hi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(sf.makeRotation(-t)),this}translate(t,e){return hi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(sf.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Wd.prototype.isMatrix3=!0;se=Wd,sf=new se,Dp=new se().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Up=new se().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);le=Kx();uo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{gr===void 0&&(gr=Hr("canvas")),gr.width=t.width,gr.height=t.height;let i=gr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=gr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Hr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Ai(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ai(e[n]/255)*255):e[n]=Ai(e[n]);return{data:e,width:t.width,height:t.height}}else return Bt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},jx=0,kn=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:jx++}),this.uuid=Ln(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(rf(i[a].image)):r.push(rf(i[a]))}else r=rf(i);n.url=r}return e||(t.images[this.uuid]=n),n}};cu=class extends kn{constructor(t=null){hi('Source: "Source" has been renamed to "TextureSource". Please update your code to use "THREE.TextureSource" instead.'),super(t),this.isSource=!0}},Qx=0,af=new k,De=class s extends En{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=mn,i=mn,r=ge,a=si,o=Ke,l=xn,c=s.DEFAULT_ANISOTROPY,h=gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qx++}),this.uuid=Ln(),this.name="",this.source=new kn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ct(0,0),this.repeat=new Ct(1,1),this.center=new Ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new se,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(af).x}get height(){return this.source.getSize(af).y}get depth(){return this.source.getSize(af).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Bt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Bt(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ml)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ji:t.x=t.x-Math.floor(t.x);break;case mn:t.x=t.x<0?0:1;break;case zr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ji:t.y=t.y-Math.floor(t.y);break;case mn:t.y=t.y<0?0:1;break;case zr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};De.DEFAULT_IMAGE=null;De.DEFAULT_MAPPING=ml;De.DEFAULT_ANISOTROPY=1;Xd=class Xd{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],m=l[9],M=l[2],p=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-M)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+M)<.1&&Math.abs(m+p)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,v=(d+1)/2,A=(g+1)/2,E=(h+u)/4,R=(f+M)/4,y=(m+p)/4;return S>v&&S>A?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=E/n,r=R/n):v>A?v<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(v),n=E/i,r=y/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=R/r,i=y/r),this.set(n,i,r,e),this}let _=Math.sqrt((p-m)*(p-m)+(f-M)*(f-M)+(u-h)*(u-h));return Math.abs(_)<.001&&(_=1),this.x=(p-m)/_,this.y=(f-M)/_,this.z=(u-h)/_,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ne(this.x,t.x,e.x),this.y=ne(this.y,t.y,e.y),this.z=ne(this.z,t.z,e.z),this.w=ne(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ne(this.x,t,e),this.y=ne(this.y,t,e),this.z=ne(this.z,t,e),this.w=ne(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ne(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Xd.prototype.isVector4=!0;he=Xd,Wr=class extends En{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ge,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new he(0,0,t,e),this.scissorTest=!1,this.viewport=new he(0,0,t,e),this.textures=[];let i={width:t,height:e,depth:n.depth},r=new De(i),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:ge,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new kn(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},He=class extends Wr{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Bs=class extends De{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ce,this.minFilter=Ce,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},uu=class extends He{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new Bs(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},ks=class extends De{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ce,this.minFilter=Ce,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},hu=class extends He{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new ks(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},dh=class dh{constructor(t,e,n,i,r,a,o,l,c,h,f,u,d,m,M,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,f,u,d,m,M,p)}set(t,e,n,i,r,a,o,l,c,h,f,u,d,m,M,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=f,g[14]=u,g[3]=d,g[7]=m,g[11]=M,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dh().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/xr.setFromMatrixColumn(t,0).length(),r=1/xr.setFromMatrixColumn(t,1).length(),a=1/xr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,m=o*h,M=o*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+m*c,e[5]=u-M*c,e[9]=-o*l,e[2]=M-u*c,e[6]=m+d*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,m=c*h,M=c*f;e[0]=u+M*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-m,e[6]=M+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,m=c*h,M=c*f;e[0]=u-M*o,e[4]=-a*f,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*h,e[9]=M-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,d=a*f,m=o*h,M=o*f;e[0]=l*h,e[4]=m*c-d,e[8]=u*c+M,e[1]=l*f,e[5]=M*c+u,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,d=a*c,m=o*l,M=o*c;e[0]=l*h,e[4]=M-u*f,e[8]=m*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*f+m,e[10]=u-M*f}else if(t.order==="XZY"){let u=a*l,d=a*c,m=o*l,M=o*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+M,e[5]=a*h,e[9]=d*f-m,e[2]=m*f-d,e[6]=o*h,e[10]=M*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(tv,t,ev)}lookAt(t,e,n){let i=this.elements;return Rn.subVectors(t,e),Rn.lengthSq()===0&&(Rn.z=1),Rn.normalize(),Wi.crossVectors(n,Rn),Wi.lengthSq()===0&&(Math.abs(n.z)===1?Rn.x+=1e-4:Rn.z+=1e-4,Rn.normalize(),Wi.crossVectors(n,Rn)),Wi.normalize(),vc.crossVectors(Rn,Wi),i[0]=Wi.x,i[4]=vc.x,i[8]=Rn.x,i[1]=Wi.y,i[5]=vc.y,i[9]=Rn.y,i[2]=Wi.z,i[6]=vc.z,i[10]=Rn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],m=n[2],M=n[6],p=n[10],g=n[14],_=n[3],S=n[7],v=n[11],A=n[15],E=i[0],R=i[4],y=i[8],T=i[12],P=i[1],C=i[5],U=i[9],V=i[13],F=i[2],B=i[6],G=i[10],J=i[14],ct=i[3],j=i[7],it=i[11],dt=i[15];return r[0]=a*E+o*P+l*F+c*ct,r[4]=a*R+o*C+l*B+c*j,r[8]=a*y+o*U+l*G+c*it,r[12]=a*T+o*V+l*J+c*dt,r[1]=h*E+f*P+u*F+d*ct,r[5]=h*R+f*C+u*B+d*j,r[9]=h*y+f*U+u*G+d*it,r[13]=h*T+f*V+u*J+d*dt,r[2]=m*E+M*P+p*F+g*ct,r[6]=m*R+M*C+p*B+g*j,r[10]=m*y+M*U+p*G+g*it,r[14]=m*T+M*V+p*J+g*dt,r[3]=_*E+S*P+v*F+A*ct,r[7]=_*R+S*C+v*B+A*j,r[11]=_*y+S*U+v*G+A*it,r[15]=_*T+S*V+v*J+A*dt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],m=t[3],M=t[7],p=t[11],g=t[15],_=l*d-c*u,S=o*d-c*f,v=o*u-l*f,A=a*d-c*h,E=a*u-l*h,R=a*f-o*h;return e*(M*_-p*S+g*v)-n*(m*_-p*A+g*E)+i*(m*S-M*A+g*R)-r*(m*v-M*E+p*R)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],m=t[12],M=t[13],p=t[14],g=t[15],_=e*o-n*a,S=e*l-i*a,v=e*c-r*a,A=n*l-i*o,E=n*c-r*o,R=i*c-r*l,y=h*M-f*m,T=h*p-u*m,P=h*g-d*m,C=f*p-u*M,U=f*g-d*M,V=u*g-d*p,F=_*V-S*U+v*C+A*P-E*T+R*y;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/F;return t[0]=(o*V-l*U+c*C)*B,t[1]=(i*U-n*V-r*C)*B,t[2]=(M*R-p*E+g*A)*B,t[3]=(u*E-f*R-d*A)*B,t[4]=(l*P-a*V-c*T)*B,t[5]=(e*V-i*P+r*T)*B,t[6]=(p*v-m*R-g*S)*B,t[7]=(h*R-u*v+d*S)*B,t[8]=(a*U-o*P+c*y)*B,t[9]=(n*P-e*U-r*y)*B,t[10]=(m*E-M*v+g*_)*B,t[11]=(f*v-h*E-d*_)*B,t[12]=(o*T-a*C-l*y)*B,t[13]=(e*C-n*T+i*y)*B,t[14]=(M*S-m*A-p*_)*B,t[15]=(h*A-f*S+u*_)*B,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,f=o+o,u=r*c,d=r*h,m=r*f,M=a*h,p=a*f,g=o*f,_=l*c,S=l*h,v=l*f,A=n.x,E=n.y,R=n.z;return i[0]=(1-(M+g))*A,i[1]=(d+v)*A,i[2]=(m-S)*A,i[3]=0,i[4]=(d-v)*E,i[5]=(1-(u+g))*E,i[6]=(p+_)*E,i[7]=0,i[8]=(m+S)*R,i[9]=(p-_)*R,i[10]=(1-(u+M))*R,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=xr.set(i[0],i[1],i[2]).length(),o=xr.set(i[4],i[5],i[6]).length(),l=xr.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Yn.copy(this);let c=1/a,h=1/o,f=1/l;return Yn.elements[0]*=c,Yn.elements[1]*=c,Yn.elements[2]*=c,Yn.elements[4]*=h,Yn.elements[5]*=h,Yn.elements[6]*=h,Yn.elements[8]*=f,Yn.elements[9]*=f,Yn.elements[10]*=f,e.setFromRotationMatrix(Yn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=Sn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),m,M;if(l)m=r/(a-r),M=a*r/(a-r);else if(o===Sn)m=-(a+r)/(a-r),M=-2*a*r/(a-r);else if(o===ts)m=-a/(a-r),M=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Sn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),m,M;if(l)m=1/(a-r),M=a/(a-r);else if(o===Sn)m=-2/(a-r),M=-(a+r)/(a-r);else if(o===ts)m=-1/(a-r),M=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=m,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};dh.prototype.isMatrix4=!0;ee=dh,xr=new k,Yn=new ee,tv=new k(0,0,0),ev=new k(1,1,1),Wi=new k,vc=new k,Rn=new k,Fp=new ee,Op=new Ne,on=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],f=i[2],u=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(ne(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ne(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(ne(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ne(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ne(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ne(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Bt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Fp.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Fp,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Op.setFromEuler(this),this.setFromQuaternion(Op,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};on.DEFAULT_ORDER="XYZ";Vs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},nv=0,zp=new k,vr=new Ne,yi=new ee,_c=new k,Fa=new k,iv=new k,sv=new Ne,Bp=new k(1,0,0),kp=new k(0,1,0),Vp=new k(0,0,1),Hp={type:"added"},rv={type:"removed"},_r={type:"childadded",child:null},of={type:"childremoved",child:null},fe=class s extends En{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nv++}),this.uuid=Ln(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new k,e=new on,n=new Ne,i=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ee},normalMatrix:{value:new se}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Vs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vr.setFromAxisAngle(t,e),this.quaternion.multiply(vr),this}rotateOnWorldAxis(t,e){return vr.setFromAxisAngle(t,e),this.quaternion.premultiply(vr),this}rotateX(t){return this.rotateOnAxis(Bp,t)}rotateY(t){return this.rotateOnAxis(kp,t)}rotateZ(t){return this.rotateOnAxis(Vp,t)}translateOnAxis(t,e){return zp.copy(t).applyQuaternion(this.quaternion),this.position.add(zp.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Bp,t)}translateY(t){return this.translateOnAxis(kp,t)}translateZ(t){return this.translateOnAxis(Vp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(yi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?_c.copy(t):_c.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Fa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yi.lookAt(Fa,_c,this.up):yi.lookAt(_c,Fa,this.up),this.quaternion.setFromRotationMatrix(yi),i&&(yi.extractRotation(i.matrixWorld),vr.setFromRotationMatrix(yi),this.quaternion.premultiply(vr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hp),_r.child=t,this.dispatchEvent(_r),_r.child=null):Zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(rv),of.child=t,this.dispatchEvent(of),of.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),yi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),yi.multiply(t.parent.matrixWorld)),t.applyMatrix4(yi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hp),_r.child=t,this.dispatchEvent(_r),_r.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fa,t,iv),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fa,sv,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};fe.DEFAULT_UP=new k(0,1,0);fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;Pn=class extends fe{constructor(){super(),this.isGroup=!0,this.type="Group"}},av={type:"move"},Hs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let M of t.hand.values()){let p=e.getJointPose(M,n),g=this._getHandJoint(c,M);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,m=.005;c.inputState.pinching&&u>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(av)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Pn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},H0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xi={h:0,s:0,l:0},yc={h:0,s:0,l:0};kt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Pe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,le.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=le.workingColorSpace){return this.r=t,this.g=e,this.b=n,le.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=le.workingColorSpace){if(t=Ud(t,1),e=ne(e,0,1),n=ne(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=lf(a,r,t+1/3),this.g=lf(a,r,t),this.b=lf(a,r,t-1/3)}return le.colorSpaceToWorking(this,i),this}setStyle(t,e=Pe){function n(r){r!==void 0&&parseFloat(r)<1&&Bt("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Bt("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Bt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Pe){let n=H0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Bt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ai(t.r),this.g=Ai(t.g),this.b=Ai(t.b),this}copyLinearToSRGB(t){return this.r=Or(t.r),this.g=Or(t.g),this.b=Or(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Pe){return le.workingToColorSpace(sn.copy(this),t),Math.round(ne(sn.r*255,0,255))*65536+Math.round(ne(sn.g*255,0,255))*256+Math.round(ne(sn.b*255,0,255))}getHexString(t=Pe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=le.workingColorSpace){le.workingToColorSpace(sn.copy(this),e);let n=sn.r,i=sn.g,r=sn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(i-r)/f+(i<r?6:0);break;case i:l=(r-n)/f+2;break;case r:l=(n-i)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=le.workingColorSpace){return le.workingToColorSpace(sn.copy(this),e),t.r=sn.r,t.g=sn.g,t.b=sn.b,t}getStyle(t=Pe){le.workingToColorSpace(sn.copy(this),t);let e=sn.r,n=sn.g,i=sn.b;return t!==Pe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Xi),this.setHSL(Xi.h+t,Xi.s+e,Xi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Xi),t.getHSL(yc);let n=ja(Xi.h,yc.h,e),i=ja(Xi.s,yc.s,e),r=ja(Xi.l,yc.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},sn=new kt;kt.NAMES=H0;ho=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new kt(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},fo=class s{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new kt(t),this.near=e,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ci=class extends fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new on,this.environmentIntensity=1,this.environmentRotation=new on,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Jn=new k,Mi=new k,cf=new k,bi=new k,yr=new k,Mr=new k,Gp=new k,uf=new k,hf=new k,ff=new k,df=new he,pf=new he,mf=new he,Kn=class s{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Jn.subVectors(t,e),i.cross(Jn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Jn.subVectors(i,e),Mi.subVectors(n,e),cf.subVectors(t,e);let a=Jn.dot(Jn),o=Jn.dot(Mi),l=Jn.dot(cf),c=Mi.dot(Mi),h=Mi.dot(cf),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-o*h)*u,m=(a*h-o*l)*u;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,bi)===null?!1:bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,bi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,bi.x),l.addScaledVector(a,bi.y),l.addScaledVector(o,bi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return df.setScalar(0),pf.setScalar(0),mf.setScalar(0),df.fromBufferAttribute(t,e),pf.fromBufferAttribute(t,n),mf.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(df,r.x),a.addScaledVector(pf,r.y),a.addScaledVector(mf,r.z),a}static isFrontFacing(t,e,n,i){return Jn.subVectors(n,e),Mi.subVectors(t,e),Jn.cross(Mi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Jn.subVectors(this.c,this.b),Mi.subVectors(this.a,this.b),Jn.cross(Mi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;yr.subVectors(i,n),Mr.subVectors(r,n),uf.subVectors(t,n);let l=yr.dot(uf),c=Mr.dot(uf);if(l<=0&&c<=0)return e.copy(n);hf.subVectors(t,i);let h=yr.dot(hf),f=Mr.dot(hf);if(h>=0&&f<=h)return e.copy(i);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(yr,a);ff.subVectors(t,r);let d=yr.dot(ff),m=Mr.dot(ff);if(m>=0&&d<=m)return e.copy(r);let M=d*c-l*m;if(M<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Mr,o);let p=h*m-d*f;if(p<=0&&f-h>=0&&d-m>=0)return Gp.subVectors(r,i),o=(f-h)/(f-h+(d-m)),e.copy(i).addScaledVector(Gp,o);let g=1/(p+M+u);return a=M*g,o=u*g,e.copy(n).addScaledVector(yr,a).addScaledVector(Mr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Xe=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Zn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Zn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Zn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Zn):Zn.fromBufferAttribute(r,a),Zn.applyMatrix4(t.matrixWorld),this.expandByPoint(Zn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Mc.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Mc.copy(n.boundingBox)),Mc.applyMatrix4(t.matrixWorld),this.union(Mc)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Zn),Zn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Oa),bc.subVectors(this.max,Oa),br.subVectors(t.a,Oa),Sr.subVectors(t.b,Oa),Er.subVectors(t.c,Oa),qi.subVectors(Sr,br),Yi.subVectors(Er,Sr),Es.subVectors(br,Er);let e=[0,-qi.z,qi.y,0,-Yi.z,Yi.y,0,-Es.z,Es.y,qi.z,0,-qi.x,Yi.z,0,-Yi.x,Es.z,0,-Es.x,-qi.y,qi.x,0,-Yi.y,Yi.x,0,-Es.y,Es.x,0];return!gf(e,br,Sr,Er,bc)||(e=[1,0,0,0,1,0,0,0,1],!gf(e,br,Sr,Er,bc))?!1:(Sc.crossVectors(qi,Yi),e=[Sc.x,Sc.y,Sc.z],gf(e,br,Sr,Er,bc))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Zn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Zn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Si),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Si=[new k,new k,new k,new k,new k,new k,new k,new k],Zn=new k,Mc=new Xe,br=new k,Sr=new k,Er=new k,qi=new k,Yi=new k,Es=new k,Oa=new k,bc=new k,Sc=new k,Ts=new k;wi=ov();Xr=class{static toHalfFloat(t){return bn(t)}static fromHalfFloat(t){return Ja(t)}},ke=new k,Ec=new Ct,lv=0,Qt=class extends En{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lv++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ec,this.updateRanges=[],this.gpuType=an,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ec.fromBufferAttribute(this,e),Ec.applyMatrix3(t),this.setXY(e,Ec.x,Ec.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix3(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=pn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=re(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=pn(e,this.array)),e}setX(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=pn(e,this.array)),e}setY(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=pn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=pn(e,this.array)),e}setW(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=re(e,this.array),n=re(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=re(e,this.array),n=re(n,this.array),i=re(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=re(e,this.array),n=re(n,this.array),i=re(i,this.array),r=re(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}},fu=class extends Qt{constructor(t,e,n){super(new Int8Array(t),e,n)}},du=class extends Qt{constructor(t,e,n){super(new Uint8Array(t),e,n)}},pu=class extends Qt{constructor(t,e,n){super(new Uint8ClampedArray(t),e,n)}},mu=class extends Qt{constructor(t,e,n){super(new Int16Array(t),e,n)}},qr=class extends Qt{constructor(t,e,n){super(new Uint16Array(t),e,n)}},gu=class extends Qt{constructor(t,e,n){super(new Int32Array(t),e,n)}},Yr=class extends Qt{constructor(t,e,n){super(new Uint32Array(t),e,n)}},xu=class extends Qt{constructor(t,e,n){super(new Uint16Array(t),e,n),this.isFloat16BufferAttribute=!0}getX(t){let e=Ja(this.array[t*this.itemSize]);return this.normalized&&(e=pn(e,this.array)),e}setX(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize]=bn(e),this}getY(t){let e=Ja(this.array[t*this.itemSize+1]);return this.normalized&&(e=pn(e,this.array)),e}setY(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize+1]=bn(e),this}getZ(t){let e=Ja(this.array[t*this.itemSize+2]);return this.normalized&&(e=pn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize+2]=bn(e),this}getW(t){let e=Ja(this.array[t*this.itemSize+3]);return this.normalized&&(e=pn(e,this.array)),e}setW(t,e){return this.normalized&&(e=re(e,this.array)),this.array[t*this.itemSize+3]=bn(e),this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=re(e,this.array),n=re(n,this.array)),this.array[t+0]=bn(e),this.array[t+1]=bn(n),this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=re(e,this.array),n=re(n,this.array),i=re(i,this.array)),this.array[t+0]=bn(e),this.array[t+1]=bn(n),this.array[t+2]=bn(i),this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=re(e,this.array),n=re(n,this.array),i=re(i,this.array),r=re(r,this.array)),this.array[t+0]=bn(e),this.array[t+1]=bn(n),this.array[t+2]=bn(i),this.array[t+3]=bn(r),this}},Gt=class extends Qt{constructor(t,e,n){super(new Float32Array(t),e,n)}},cv=new Xe,za=new k,xf=new k,Ve=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):cv.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;za.subVectors(t,this.center);let e=za.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(za,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(xf.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(za.copy(t.center).add(xf)),this.expandByPoint(za.copy(t.center).sub(xf))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},uv=0,zn=new ee,vf=new fe,Tr=new k,In=new Xe,Ba=new Xe,$e=new k,Kt=class s extends En{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uv++}),this.uuid=Ln(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Nx(t)?Yr:qr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new se().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return zn.makeRotationFromQuaternion(t),this.applyMatrix4(zn),this}rotateX(t){return zn.makeRotationX(t),this.applyMatrix4(zn),this}rotateY(t){return zn.makeRotationY(t),this.applyMatrix4(zn),this}rotateZ(t){return zn.makeRotationZ(t),this.applyMatrix4(zn),this}translate(t,e,n){return zn.makeTranslation(t,e,n),this.applyMatrix4(zn),this}scale(t,e,n){return zn.makeScale(t,e,n),this.applyMatrix4(zn),this}lookAt(t){return vf.lookAt(t),vf.updateMatrix(),this.applyMatrix4(vf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Tr).negate(),this.translate(Tr.x,Tr.y,Tr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Gt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Bt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?($e.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint($e),$e.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint($e)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ve);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ba.setFromBufferAttribute(o),this.morphTargetsRelative?($e.addVectors(In.min,Ba.min),In.expandByPoint($e),$e.addVectors(In.max,Ba.max),In.expandByPoint($e)):(In.expandByPoint(Ba.min),In.expandByPoint(Ba.max))}In.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)$e.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared($e));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)$e.fromBufferAttribute(o,c),l&&(Tr.fromBufferAttribute(t,c),$e.add(Tr)),i=Math.max(i,n.distanceToSquared($e))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Qt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[];for(let y=0;y<n.count;y++)o[y]=new k,l[y]=new k;let c=new k,h=new k,f=new k,u=new Ct,d=new Ct,m=new Ct,M=new k,p=new k;function g(y,T,P){c.fromBufferAttribute(n,y),h.fromBufferAttribute(n,T),f.fromBufferAttribute(n,P),u.fromBufferAttribute(r,y),d.fromBufferAttribute(r,T),m.fromBufferAttribute(r,P),h.sub(c),f.sub(c),d.sub(u),m.sub(u);let C=1/(d.x*m.y-m.x*d.y);isFinite(C)&&(M.copy(h).multiplyScalar(m.y).addScaledVector(f,-d.y).multiplyScalar(C),p.copy(f).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(C),o[y].add(M),o[T].add(M),o[P].add(M),l[y].add(p),l[T].add(p),l[P].add(p))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let y=0,T=_.length;y<T;++y){let P=_[y],C=P.start,U=P.count;for(let V=C,F=C+U;V<F;V+=3)g(t.getX(V+0),t.getX(V+1),t.getX(V+2))}let S=new k,v=new k,A=new k,E=new k;function R(y){A.fromBufferAttribute(i,y),E.copy(A);let T=o[y];S.copy(T),S.sub(A.multiplyScalar(A.dot(T))).normalize(),v.crossVectors(E,T);let C=v.dot(l[y])<0?-1:1;a.setXYZW(y,S.x,S.y,S.z,C)}for(let y=0,T=_.length;y<T;++y){let P=_[y],C=P.start,U=P.count;for(let V=C,F=C+U;V<F;V+=3)R(t.getX(V+0)),R(t.getX(V+1)),R(t.getX(V+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Qt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new k,r=new k,a=new k,o=new k,l=new k,c=new k,h=new k,f=new k;if(t)for(let u=0,d=t.count;u<d;u+=3){let m=t.getX(u+0),M=t.getX(u+1),p=t.getX(u+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,M),a.fromBufferAttribute(e,p),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,M),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(M,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)$e.fromBufferAttribute(t,e),$e.normalize(),t.setXYZ(e,$e.x,$e.y,$e.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h),d=0,m=0;for(let M=0,p=l.length;M<p;M++){o.isInterleavedBufferAttribute?d=l[M]*o.data.stride+o.offset:d=l[M]*h;for(let g=0;g<h;g++)u[m++]=c[d++]}return new Qt(u,h,f)}if(this.index===null)return Bt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Gs=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ec,this.updateRanges=[],this.version=0,this.uuid=Ln()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ln()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ln()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let e={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return e.usage=this.usage,e}},dn=new k,ns=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.applyMatrix4(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.applyNormalMatrix(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.transformDirection(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=pn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=re(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=re(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=re(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=re(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=re(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=pn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=pn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=pn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=pn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=re(e,this.array),n=re(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=re(e,this.array),n=re(n,this.array),i=re(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=re(e,this.array),n=re(n,this.array),i=re(i,this.array),r=re(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Gr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new Qt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Gr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},_f=new k,hv=new k,fv=new se,Bn=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=_f.subVectors(n,e).cross(hv.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(_f),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||fv.getNormalMatrix(t),i=this.coplanarPoint(_f).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},dv=0,Ge=class extends En{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dv++}),this.uuid=Ln(),this.name="",this.type="Material",this.blending=nr,this.side=Fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=xh,this.blendDst=vh,this.blendEquation=xs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ad,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ka,this.stencilZFail=Ka,this.stencilZPass=Ka,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Bt(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Bt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new kt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Bn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ct().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ct().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Jr=class extends Ge{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new kt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ka=new k,Ar=new k,Cr=new k,Rr=new Ct,Va=new Ct,G0=new ee,Tc=new k,Ha=new k,wc=new k,Wp=new Ct,yf=new Ct,Xp=new Ct,po=class extends fe{constructor(t=new Jr){if(super(),this.isSprite=!0,this.type="Sprite",wr===void 0){wr=new Kt;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Gs(e,5);wr.setIndex([0,1,2,0,2,3]),wr.setAttribute("position",new ns(n,3,0,!1)),wr.setAttribute("uv",new ns(n,2,3,!1))}this.geometry=wr,this.material=t,this.center=new Ct(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Zt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ar.setFromMatrixScale(this.matrixWorld),G0.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Cr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ar.multiplyScalar(-Cr.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;Ac(Tc.set(-.5,-.5,0),Cr,a,Ar,i,r),Ac(Ha.set(.5,-.5,0),Cr,a,Ar,i,r),Ac(wc.set(.5,.5,0),Cr,a,Ar,i,r),Wp.set(0,0),yf.set(1,0),Xp.set(1,1);let o=t.ray.intersectTriangle(Tc,Ha,wc,!1,ka);if(o===null&&(Ac(Ha.set(-.5,.5,0),Cr,a,Ar,i,r),yf.set(0,1),o=t.ray.intersectTriangle(Tc,wc,Ha,!1,ka),o===null))return;let l=t.ray.origin.distanceTo(ka);l<t.near||l>t.far||e.push({distance:l,point:ka.clone(),uv:Kn.getInterpolation(ka,Tc,Ha,wc,Wp,yf,Xp,new Ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};Cc=new k,qp=new k,mo=class extends fe{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0}copy(t){super.copy(t,!1);let e=t.levels;for(let n=0,i=e.length;n<i;n++){let r=e[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=t.autoUpdate,this}addLevel(t,e=0,n=0){e=Math.abs(e);let i=this.levels,r;for(r=0;r<i.length&&!(e<i[r].distance);r++);return i.splice(r,0,{distance:e,hysteresis:n,object:t}),this.add(t),this}removeLevel(t){let e=this.levels;for(let n=0;n<e.length;n++)if(e[n].distance===t){let i=e.splice(n,1);return this.remove(i[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getObjectForDistance(t){let e=this.levels;if(e.length>0){let n,i;for(n=1,i=e.length;n<i;n++){let r=e[n].distance;if(e[n].object.visible&&(r-=r*e[n].hysteresis),t<r)break}return e[n-1].object}return null}raycast(t,e){if(this.levels.length>0){Cc.setFromMatrixPosition(this.matrixWorld);let i=t.ray.origin.distanceTo(Cc);this.getObjectForDistance(i).raycast(t,e)}}update(t){let e=this.levels;if(e.length>1){Cc.setFromMatrixPosition(t.matrixWorld),qp.setFromMatrixPosition(this.matrixWorld);let n=Cc.distanceTo(qp)/t.zoom;e[0].object.visible=!0;let i,r;for(i=1,r=e.length;i<r;i++){let a=e[i].distance;if(e[i].object.visible&&(a-=a*e[i].hysteresis),n>=a)e[i-1].object.visible=!1,e[i].object.visible=!0;else break}for(this._currentLevel=i-1;i<r;i++)e[i].object.visible=!1}}toJSON(t){let e=super.toJSON(t);e.object.autoUpdate=this.autoUpdate,e.object.levels=[];let n=this.levels;for(let i=0,r=n.length;i<r;i++){let a=n[i];e.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return e}},Ei=new k,Mf=new k,Rc=new k,Ic=new k,Ri=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ei.copy(this.origin).addScaledVector(this.direction,e),Ei.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Mf.copy(t).add(e).multiplyScalar(.5),Rc.copy(e).sub(t).normalize(),Ic.copy(this.origin).sub(Mf);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Rc),o=Ic.dot(this.direction),l=-Ic.dot(Rc),c=Ic.lengthSq(),h=Math.abs(1-a*a),f,u,d,m;if(h>0)if(f=a*l-o,u=a*o-l,m=r*h,f>=0)if(u>=-m)if(u<=m){let M=1/h;f*=M,u*=M,d=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;else u<=-m?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=m?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(Mf).addScaledVector(Rc,u),d}intersectSphere(t,e){if(t.radius<0)return null;Ei.subVectors(t.center,this.origin);let n=Ei.dot(this.direction),i=Ei.dot(Ei)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ei)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,d=t.z-a.z,m=e.x-a.x,M=e.y-a.y,p=e.z-a.z,g=n.x-a.x,_=n.y-a.y,S=n.z-a.z,v=Math.abs(l),A=Math.abs(c),E=Math.abs(h),R,y,T,P,C,U,V,F,B,G,J,ct;if(v>=A&&v>=E?(T=l,U=f,B=m,ct=g,l>=0?(R=c,y=h,P=u,C=d,V=M,F=p,G=_,J=S):(R=h,y=c,P=d,C=u,V=p,F=M,G=S,J=_)):A>=E?(T=c,U=u,B=M,ct=_,c>=0?(R=h,y=l,P=d,C=f,V=p,F=m,G=S,J=g):(R=l,y=h,P=f,C=d,V=m,F=p,G=g,J=S)):(T=h,U=d,B=p,ct=S,h>=0?(R=l,y=c,P=f,C=u,V=m,F=M,G=g,J=_):(R=c,y=l,P=u,C=f,V=M,F=m,G=_,J=g)),T===0)return null;let j=R/T,it=y/T,dt=1/T,Pt=P-j*U,At=C-it*U,I=V-j*B,x=F-it*B,$=G-j*ct,z=J-it*ct,W=$*x-z*I,nt=Pt*z-At*$,yt=I*At-x*Pt;if(i){if(W<0||nt<0||yt<0)return null}else if((W<0||nt<0||yt<0)&&(W>0||nt>0||yt>0))return null;let pt=W+nt+yt;if(pt===0)return null;let rt=dt*(W*U+nt*B+yt*ct);return(pt>0?rt<0:rt>0)?null:this.at(rt/pt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ln=class extends Ge{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=ga,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Yp=new ee,ws=new Ri,Pc=new Ve,Jp=new k,Lc=new k,Nc=new k,Dc=new k,bf=new k,Uc=new k,Zp=new k,Fc=new k,ue=class extends fe{constructor(t=new Kt,e=new ln){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Uc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],f=r[l];h!==0&&(bf.fromBufferAttribute(f,t),a?Uc.addScaledVector(bf,h):Uc.addScaledVector(bf.sub(e),h))}e.add(Uc)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pc.copy(n.boundingSphere),Pc.applyMatrix4(r),ws.copy(t.ray).recast(t.near),!(Pc.containsPoint(ws.origin)===!1&&(ws.intersectSphere(Pc,Jp)===null||ws.origin.distanceToSquared(Jp)>(t.far-t.near)**2))&&(Yp.copy(r).invert(),ws.copy(t.ray).applyMatrix4(Yp),!(n.boundingBox!==null&&ws.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ws)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,M=u.length;m<M;m++){let p=u[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),S=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let v=_,A=S;v<A;v+=3){let E=o.getX(v),R=o.getX(v+1),y=o.getX(v+2);i=Oc(this,g,t,n,c,h,f,E,R,y),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),M=Math.min(o.count,d.start+d.count);for(let p=m,g=M;p<g;p+=3){let _=o.getX(p),S=o.getX(p+1),v=o.getX(p+2);i=Oc(this,a,t,n,c,h,f,_,S,v),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,M=u.length;m<M;m++){let p=u[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),S=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let v=_,A=S;v<A;v+=3){let E=v,R=v+1,y=v+2;i=Oc(this,g,t,n,c,h,f,E,R,y),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),M=Math.min(l.count,d.start+d.count);for(let p=m,g=M;p<g;p+=3){let _=p,S=p+1,v=p+2;i=Oc(this,a,t,n,c,h,f,_,S,v),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}}};Ga=new he,$p=new he,Kp=new he,mv=new he,jp=new ee,zc=new k,Sf=new Ve,Qp=new ee,Ef=new Ri,Ws=class extends ue{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ou,this.bindMatrix=new ee,this.bindMatrixInverse=new ee,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Xe),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,zc),this.boundingBox.expandByPoint(zc)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Ve),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,zc),this.boundingSphere.expandByPoint(zc)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Sf.copy(this.boundingSphere),Sf.applyMatrix4(i),t.ray.intersectsSphere(Sf)!==!1&&(Qp.copy(i).invert(),Ef.copy(t.ray).applyMatrix4(Qp),!(this.boundingBox!==null&&Ef.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Ef)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new he,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===ou?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Md?this.bindMatrixInverse.copy(this.bindMatrix).invert():Bt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;$p.fromBufferAttribute(i.attributes.skinIndex,t),Kp.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(Ga.copy(e),e.set(0,0,0,0)):(Ga.set(...e,1),e.set(0,0,0)),Ga.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Kp.getComponent(r);if(a!==0){let o=$p.getComponent(r);jp.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(mv.copy(Ga).applyMatrix4(jp),a)}}return e.isVector4&&(e.w=Ga.w),e.applyMatrix4(this.bindMatrixInverse)}},is=class extends fe{constructor(){super(),this.isBone=!0,this.type="Bone"}},qe=class extends De{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Ce,h=Ce,f,u){super(null,a,o,l,c,h,i,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},tm=new ee,gv=new ee,Xs=class s{constructor(t=[],e=[]){this.uuid=Ln(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Bt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new ee)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new ee;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:gv;tm.multiplyMatrices(o,e[r]),tm.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new qe(e,t,t,Ke,an);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(Bt("Skeleton: No bone found with UUID:",r),a=new is),this.bones.push(a),this.boneInverses.push(new ee().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Hn=class extends Qt{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ir=new ee,em=new ee,Bc=[],nm=new Xe,xv=new ee,Wa=new ue,Xa=new Ve,ss=class extends ue{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Hn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,xv)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Xe),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ir),nm.copy(t.boundingBox).applyMatrix4(Ir),this.boundingBox.union(nm)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ve),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ir),Xa.copy(t.boundingSphere).applyMatrix4(Ir),this.boundingSphere.union(Xa)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Wa.geometry=this.geometry,Wa.material=this.material,Wa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xa.copy(this.boundingSphere),Xa.applyMatrix4(n),t.ray.intersectsSphere(Xa)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Ir),em.multiplyMatrices(n,Ir),Wa.matrixWorld=em,Wa.raycast(t,Bc);for(let a=0,o=Bc.length;a<o;a++){let l=Bc[a];l.instanceId=r,l.object=this,e.push(l)}Bc.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Hn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new qe(new Float32Array(i*this.count),i,this.count,_l,an));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},As=new Ve,vv=new Ct(.5,.5),kc=new k,fi=class{constructor(t=new Bn,e=new Bn,n=new Bn,i=new Bn,r=new Bn,a=new Bn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Sn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],m=r[8],M=r[9],p=r[10],g=r[11],_=r[12],S=r[13],v=r[14],A=r[15];if(i[0].setComponents(c-a,d-h,g-m,A-_).normalize(),i[1].setComponents(c+a,d+h,g+m,A+_).normalize(),i[2].setComponents(c+o,d+f,g+M,A+S).normalize(),i[3].setComponents(c-o,d-f,g-M,A-S).normalize(),n)i[4].setComponents(l,u,p,v).normalize(),i[5].setComponents(c-l,d-u,g-p,A-v).normalize();else if(i[4].setComponents(c-l,d-u,g-p,A-v).normalize(),e===Sn)i[5].setComponents(c+l,d+u,g+p,A+v).normalize();else if(e===ts)i[5].setComponents(l,u,p,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),As.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),As.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(As)}intersectsSprite(t){As.center.set(0,0,0);let e=vv.distanceTo(t.center);return As.radius=.7071067811865476+e,As.applyMatrix4(t.matrixWorld),this.intersectsSphere(As)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(kc.x=i.normal.x>0?t.max.x:t.min.x,kc.y=i.normal.y>0?t.max.y:t.min.y,kc.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(kc)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},im=new ee,go=class s{constructor(){this.coordinateSystem=Sn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];im.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new fi),n[i].setFromProjectionMatrix(im,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new fi),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};Bf=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n,i){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=n,o.index=i}reset(){this.list.length=0,this.index=0}},Mn=new ee,Mv=new kt(1,1,1),bv=new fi,Sv=new go,Vc=new Xe,Cs=new Ve,qa=new k,sm=new k,Ev=new k,wf=new Bf,rn=new ue,Hc=[];xo=class extends ue{constructor(t,e,n=e*2,i){super(new Kt,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new qe(e,t,t,Ke,an);this._matricesTexture=n}_initIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t),n=new qe(e,t,t,ya,Un);this._indirectTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new qe(e,t,t,Ke,an);n.colorSpace=le.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let a=t.getAttribute(r),{array:o,itemSize:l,normalized:c}=a,h=new o.constructor(n*l),f=new Qt(h,l,c);e.setAttribute(r,f)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);e.setIndex(new Qt(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=t.getAttribute(n),r=e.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(t){let e=this._instanceInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${t}. Instance is either out of range or has been deleted.`)}validateGeometryId(t){let e=this._geometryInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${t}. Geometry is either out of range or has been deleted.`)}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xe);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,Mn),this.getBoundingBoxAt(r,Vc).applyMatrix4(Mn),t.union(Vc)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ve);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,Mn),this.getBoundingSphereAt(r,Cs).applyMatrix4(Mn),t.union(Cs)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},i=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Tf),i=this._availableInstanceIds.shift(),this._instanceInfo[i]=n):(i=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;Mn.identity().toArray(r.image.data,i*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(Mv.toArray(a.image.data,i*4),a.needsUpdate=!0),this._visibilityChanged=!0,i}addGeometry(t,e=-1,n=-1){this._initializeGeometry(t),this._validateGeometry(t);let i={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;i.vertexStart=this._nextVertexStart,i.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let a=t.getIndex();if(a!==null&&(i.indexStart=this._nextIndexStart,i.reservedIndexCount=n===-1?a.count:n),i.indexStart!==-1&&i.indexStart+i.reservedIndexCount>this._maxIndexCount||i.vertexStart+i.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Tf),l=this._availableGeometryIds.shift(),r[l]=i):(l=this._geometryCount,this._geometryCount++,r.push(i)),this.setGeometryAt(l,t),this._nextIndexStart=i.indexStart+i.reservedIndexCount,this._nextVertexStart=i.vertexStart+i.reservedVertexCount,l}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),a=e.getIndex(),o=this._geometryInfo[t];if(i&&a.count>o.reservedIndexCount||e.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=e.getAttribute("position").count;for(let h in n.attributes){let f=e.getAttribute(h),u=n.getAttribute(h);Tv(f,u,l);let d=f.itemSize;for(let m=f.count,M=c;m<M;m++){let p=l+m;for(let g=0;g<d;g++)u.setComponent(p,g,0)}u.needsUpdate=!0,u.addUpdateRange(l*d,c*d)}if(i){let h=o.indexStart,f=o.reservedIndexCount;o.indexCount=e.getIndex().count;for(let u=0;u<a.count;u++)r.setX(h+u,l+a.getX(u));for(let u=a.count,d=f;u<d;u++)r.setX(h+u,l);r.needsUpdate=!0,r.addUpdateRange(h,o.reservedIndexCount)}return o.start=i?o.indexStart:o.vertexStart,o.count=i?o.indexCount:o.vertexCount,o.boundingBox=null,e.boundingBox!==null&&(o.boundingBox=e.boundingBox.clone()),o.boundingSphere=null,e.boundingSphere!==null&&(o.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let n=this._instanceInfo;for(let i=0,r=n.length;i<r;i++)n[i].active&&n[i].geometryIndex===t&&this.deleteInstance(i);return e[t].active=!1,this._availableGeometryIds.push(t),this._visibilityChanged=!0,this}deleteInstance(t){return this.validateInstanceId(t),this._instanceInfo[t].active=!1,this._availableInstanceIds.push(t),this._visibilityChanged=!0,this}optimize(){let t=0,e=0,n=this._geometryInfo,i=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let l=i[a],c=n[l];if(c.active!==!1){if(r.index!==null){if(c.indexStart!==e){let{indexStart:h,vertexStart:f,reservedIndexCount:u}=c,d=r.index,m=d.array,M=t-f;for(let p=h;p<h+u;p++)m[p]=m[p]+M;d.array.copyWithin(e,h,h+u),d.addUpdateRange(e,u),d.needsUpdate=!0,c.indexStart=e}e+=c.reservedIndexCount}if(c.vertexStart!==t){let{vertexStart:h,reservedVertexCount:f}=c,u=r.attributes;for(let d in u){let m=u[d],{array:M,itemSize:p}=m;M.copyWithin(t*p,h*p,(h+f)*p),m.addUpdateRange(t*p,f*p),m.needsUpdate=!0}c.vertexStart=t}t+=c.reservedVertexCount,c.start=r.index?c.indexStart:c.vertexStart}}return this._nextIndexStart=e,this._nextVertexStart=t,this._visibilityChanged=!0,this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingBox===null){let r=new Xe,a=n.index,o=n.attributes.position;for(let l=i.start,c=i.start+i.count;l<c;l++){let h=l;a&&(h=a.getX(h)),r.expandByPoint(qa.fromBufferAttribute(o,h))}i.boundingBox=r}return e.copy(i.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingSphere===null){let r=new Ve;this.getBoundingBoxAt(t,Vc),Vc.getCenter(r.center);let a=n.index,o=n.attributes.position,l=0;for(let c=i.start,h=i.start+i.count;c<h;c++){let f=c;a&&(f=a.getX(f)),qa.fromBufferAttribute(o,f),l=Math.max(l,r.center.distanceToSquared(qa))}r.radius=Math.sqrt(l),i.boundingSphere=r}return e.copy(i.boundingSphere),e}setMatrixAt(t,e){this.validateInstanceId(t);let n=this._matricesTexture,i=this._matricesTexture.image.data;return e.toArray(i,t*16),n.needsUpdate=!0,this}getMatrixAt(t,e){return this.validateInstanceId(t),e.fromArray(this._matricesTexture.image.data,t*16)}setColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null&&this._initColorsTexture(),e.toArray(this._colorsTexture.image.data,t*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null?e.isVector4?e.set(1,1,1,1):e.setRGB(1,1,1):e.fromArray(this._colorsTexture.image.data,t*4)}setVisibleAt(t,e){return this.validateInstanceId(t),this._instanceInfo[t].visible===e?this:(this._instanceInfo[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){return this.validateInstanceId(t),this._instanceInfo[t].visible}setGeometryIdAt(t,e){return this.validateInstanceId(t),this.validateGeometryId(e),this._instanceInfo[t].geometryIndex=e,this._visibilityChanged=!0,this}getGeometryIdAt(t){return this.validateInstanceId(t),this._instanceInfo[t].geometryIndex}getGeometryRangeAt(t,e={}){this.validateGeometryId(t);let n=this._geometryInfo[t];return e.vertexStart=n.vertexStart,e.vertexCount=n.vertexCount,e.reservedVertexCount=n.reservedVertexCount,e.indexStart=n.indexStart,e.indexCount=n.indexCount,e.reservedIndexCount=n.reservedIndexCount,e.start=n.start,e.count=n.count,e}setInstanceCount(t){let e=this._availableInstanceIds,n=this._instanceInfo;for(e.sort(Tf);e[e.length-1]===n.length-1;)n.pop(),e.pop();if(t<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let i=new Int32Array(t),r=new Int32Array(t);Rs(this._multiDrawCounts,i),Rs(this._multiDrawStarts,r),this._multiDrawCounts=i,this._multiDrawStarts=r,this._maxInstanceCount=t;let a=this._indirectTexture,o=this._matricesTexture,l=this._colorsTexture;a.dispose(),this._initIndirectTexture(),Rs(a.image.data,this._indirectTexture.image.data),o.dispose(),this._initMatricesTexture(),Rs(o.image.data,this._matricesTexture.image.data),l&&(l.dispose(),this._initColorsTexture(),Rs(l.image.data,this._colorsTexture.image.data))}setGeometrySize(t,e){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(l=>l.indexStart+l.reservedIndexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Kt,this._initializeGeometry(r));let a=this.geometry;r.index&&Rs(r.index.array,a.index.array);for(let o in r.attributes)Rs(r.attributes[o].array,a.attributes[o].array)}raycast(t,e){let n=this._instanceInfo,i=this._geometryInfo,r=this.matrixWorld,a=this.geometry;rn.material=this.material,rn.geometry.index=a.index,rn.geometry.attributes=a.attributes,rn.geometry.boundingBox===null&&(rn.geometry.boundingBox=new Xe),rn.geometry.boundingSphere===null&&(rn.geometry.boundingSphere=new Ve);for(let o=0,l=n.length;o<l;o++){if(!n[o].visible||!n[o].active)continue;let c=n[o].geometryIndex,h=i[c];rn.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,rn.matrixWorld).premultiply(r),this.getBoundingBoxAt(c,rn.geometry.boundingBox),this.getBoundingSphereAt(c,rn.geometry.boundingSphere),rn.raycast(t,Hc);for(let f=0,u=Hc.length;f<u;f++){let d=Hc[f];d.object=this,d.batchId=o,e.push(d)}Hc.length=0}rn.material=null,rn.geometry.index=null,rn.geometry.attributes={},rn.geometry.setDrawRange(0,1/0)}copy(t){return super.copy(t),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this._geometryInfo=t._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox!==null?e.boundingBox.clone():null,boundingSphere:e.boundingSphere!==null?e.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(e=>({...e})),this._availableInstanceIds=t._availableInstanceIds.slice(),this._availableGeometryIds=t._availableGeometryIds.slice(),this._nextIndexStart=t._nextIndexStart,this._nextVertexStart=t._nextVertexStart,this._geometryCount=t._geometryCount,this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._multiDrawBytesPerElement=t._multiDrawBytesPerElement,this._indirectTexture=t._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null)}onBeforeRender(t,e,n,i,r){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=i.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,l=1;r.wireframe&&(l=2,o=i.attributes.position.count>65535?4:2);let c=this._instanceInfo,h=this._multiDrawStarts,f=this._multiDrawCounts,u=this._geometryInfo,d=this.perObjectFrustumCulled,m=this._indirectTexture,M=m.image.data,p=n.isArrayCamera?Sv:bv;d&&(n.isArrayCamera?p.setFromArrayCamera(n):(Mn.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).multiply(this.matrixWorld),p.setFromProjectionMatrix(Mn,n.coordinateSystem,n.reversedDepth)));let g=0;if(this.sortObjects){Mn.copy(this.matrixWorld).invert(),qa.setFromMatrixPosition(n.matrixWorld).applyMatrix4(Mn),sm.set(0,0,-1).transformDirection(n.matrixWorld).transformDirection(Mn);for(let v=0,A=c.length;v<A;v++)if(c[v].visible&&c[v].active){let E=c[v].geometryIndex;this.getMatrixAt(v,Mn),this.getBoundingSphereAt(E,Cs).applyMatrix4(Mn);let R=!1;if(d&&(R=!p.intersectsSphere(Cs)),!R){let y=u[E],T=Ev.subVectors(Cs.center,qa).dot(sm);wf.push(y.start,y.count,T,v)}}let _=wf.list,S=this.customSort;S===null?_.sort(r.transparent?yv:_v):S.call(this,_,n);for(let v=0,A=_.length;v<A;v++){let E=_[v];h[g]=E.start*o*l,f[g]=E.count*l,M[g]=E.index,g++}wf.reset()}else for(let _=0,S=c.length;_<S;_++)if(c[_].visible&&c[_].active){let v=c[_].geometryIndex,A=!1;if(d&&(this.getMatrixAt(_,Mn),this.getBoundingSphereAt(v,Cs).applyMatrix4(Mn),A=!p.intersectsSphere(Cs)),!A){let E=u[v];h[g]=E.start*o*l,f[g]=E.count*l,M[g]=_,g++}}m.needsUpdate=!0,this._multiDrawCount=g,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeShadow(t,e,n,i,r,a){this.onBeforeRender(t,null,i,r,a)}},je=class extends Ge{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new kt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},vu=new k,_u=new k,rm=new ee,Ya=new Ri,Gc=new Ve,Af=new k,am=new k,ti=class extends fe{constructor(t=new Kt,e=new je){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)vu.fromBufferAttribute(e,i-1),_u.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=vu.distanceTo(_u);t.setAttribute("lineDistance",new Gt(n,1))}else Bt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Gc.copy(n.boundingSphere),Gc.applyMatrix4(i),Gc.radius+=r,t.ray.intersectsSphere(Gc)===!1)return;rm.copy(i).invert(),Ya.copy(t.ray).applyMatrix4(rm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let M=d,p=m-1;M<p;M+=c){let g=h.getX(M),_=h.getX(M+1),S=Wc(this,t,Ya,l,g,_,M);S&&e.push(S)}if(this.isLineLoop){let M=h.getX(m-1),p=h.getX(d),g=Wc(this,t,Ya,l,M,p,m-1);g&&e.push(g)}}else{let d=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let M=d,p=m-1;M<p;M+=c){let g=Wc(this,t,Ya,l,M,M+1,M);g&&e.push(g)}if(this.isLineLoop){let M=Wc(this,t,Ya,l,m-1,d,m-1);M&&e.push(M)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};om=new k,lm=new k,Nn=class extends ti{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)om.fromBufferAttribute(e,i),lm.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+om.distanceTo(lm);t.setAttribute("lineDistance",new Gt(n,1))}else Bt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},vo=class extends ti{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Zr=class extends Ge{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new kt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},cm=new ee,kf=new Ri,Xc=new Ve,qc=new k,qs=class extends fe{constructor(t=new Kt,e=new Zr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Xc.copy(n.boundingSphere),Xc.applyMatrix4(i),Xc.radius+=r,t.ray.intersectsSphere(Xc)===!1)return;cm.copy(i).invert(),kf.copy(t.ray).applyMatrix4(cm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=u,M=d;m<M;m++){let p=c.getX(m);qc.fromBufferAttribute(f,p),um(qc,p,l,i,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let m=u,M=d;m<M;m++)qc.fromBufferAttribute(f,m),um(qc,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};_o=class extends De{constructor(t,e,n,i,r=ge,a=ge,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function f(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(f)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(f))}clone(){return new this.constructor(this.image).copy(this)}update(){let t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}},yu=class extends _o{constructor(t,e,n,i,r,a,o,l){super({},t,e,n,i,r,a,o,l),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(t){this.image=t,this.needsUpdate=!0}},Mu=class extends De{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Ce,this.minFilter=Ce,this.generateMipmaps=!1,this.needsUpdate=!0}},Ys=class extends De{constructor(t,e,n,i,r,a,o,l,c,h,f,u){super(null,a,o,l,c,h,i,r,f,u),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},bu=class extends Ys{constructor(t,e,n,i,r,a){super(t,e,n,r,a),this.isCompressedArrayTexture=!0,this.image.depth=i,this.wrapR=mn,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Su=class extends Ys{constructor(t,e,n){super(void 0,t[0].width,t[0].height,e,n,ii),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=t}},rs=class extends De{constructor(t=[],e=ii,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ii=class extends De{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Eu=class extends De{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isHTMLTexture=!0,this.generateMipmaps=!1,this.needsUpdate=!0;let h=t?t.parentNode:null;h!==null&&"requestPaint"in h&&(h.onpaint=()=>{this.needsUpdate=!0},h.requestPaint())}dispose(){let t=this.image?this.image.parentNode:null;t!==null&&"onpaint"in t&&(t.onpaint=null),super.dispose()}},Pi=class extends De{constructor(t,e,n=Un,i,r,a,o=Ce,l=Ce,c,h=Qn,f=1){if(h!==Qn&&h!==zi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new kn(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},yo=class extends Pi{constructor(t,e=Un,n=ii,i,r,a=Ce,o=Ce,l,c=Qn){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},$r=class extends De{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},as=class s extends Kt{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],f=[],u=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2));function m(M,p,g,_,S,v,A,E,R,y,T){let P=v/R,C=A/y,U=v/2,V=A/2,F=E/2,B=R+1,G=y+1,J=0,ct=0,j=new k;for(let it=0;it<G;it++){let dt=it*C-V;for(let Pt=0;Pt<B;Pt++){let At=Pt*P-U;j[M]=At*_,j[p]=dt*S,j[g]=F,c.push(j.x,j.y,j.z),j[M]=0,j[p]=0,j[g]=E>0?1:-1,h.push(j.x,j.y,j.z),f.push(Pt/R),f.push(1-it/y),J+=1}}for(let it=0;it<y;it++)for(let dt=0;dt<R;dt++){let Pt=u+dt+B*it,At=u+dt+B*(it+1),I=u+(dt+1)+B*(it+1),x=u+(dt+1)+B*it;l.push(Pt,At,x),l.push(At,I,x),ct+=6}o.addGroup(d,ct,T),d+=ct,u+=J}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Mo=class s extends Kt{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,f=Math.PI/2*t,u=e,d=2*f+u,m=n*2+r,M=i+1,p=new k,g=new k;for(let _=0;_<=m;_++){let S=0,v=0,A=0,E=0;if(_<=n){let T=_/n,P=T*Math.PI/2;v=-h-t*Math.cos(P),A=t*Math.sin(P),E=-t*Math.cos(P),S=T*f}else if(_<=n+r){let T=(_-n)/r;v=-h+T*e,A=t,E=0,S=f+T*u}else{let T=(_-n-r)/n,P=T*Math.PI/2;v=h+t*Math.sin(P),A=t*Math.cos(P),E=t*Math.sin(P),S=f+u+T*f}let R=Math.max(0,Math.min(1,S/d)),y=0;_===0?y=.5/i:_===m&&(y=-.5/i);for(let T=0;T<=i;T++){let P=T/i,C=P*Math.PI*2,U=Math.sin(C),V=Math.cos(C);g.x=-A*V,g.y=v,g.z=A*U,o.push(g.x,g.y,g.z),p.set(-A*V,E,A*U),p.normalize(),l.push(p.x,p.y,p.z),c.push(P+y,R)}if(_>0){let T=(_-1)*M;for(let P=0;P<i;P++){let C=T+P,U=T+P+1,V=_*M+P,F=_*M+P+1;a.push(C,U,V),a.push(U,F,V)}}}this.setIndex(a),this.setAttribute("position",new Gt(o,3)),this.setAttribute("normal",new Gt(l,3)),this.setAttribute("uv",new Gt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Js=class s extends Kt{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new k,h=new Ct;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Gt(a,3)),this.setAttribute("normal",new Gt(o,3)),this.setAttribute("uv",new Gt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},os=class s extends Kt{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],f=[],u=[],d=[],m=0,M=[],p=n/2,g=0;_(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function _(){let v=new k,A=new k,E=0,R=(e-t)/n;for(let y=0;y<=r;y++){let T=[],P=y/r,C=P*(e-t)+t;for(let U=0;U<=i;U++){let V=U/i,F=V*l+o,B=Math.sin(F),G=Math.cos(F);A.x=C*B,A.y=-P*n+p,A.z=C*G,f.push(A.x,A.y,A.z),v.set(B,R,G).normalize(),u.push(v.x,v.y,v.z),d.push(V,1-P),T.push(m++)}M.push(T)}for(let y=0;y<i;y++)for(let T=0;T<r;T++){let P=M[T][y],C=M[T+1][y],U=M[T+1][y+1],V=M[T][y+1];(t>0||T!==0)&&(h.push(P,C,V),E+=3),(e>0||T!==r-1)&&(h.push(C,U,V),E+=3)}c.addGroup(g,E,0),g+=E}function S(v){let A=m,E=new Ct,R=new k,y=0,T=v===!0?t:e,P=v===!0?1:-1;for(let U=1;U<=i;U++)f.push(0,p*P,0),u.push(0,P,0),d.push(.5,.5),m++;let C=m;for(let U=0;U<=i;U++){let F=U/i*l+o,B=Math.cos(F),G=Math.sin(F);R.x=T*G,R.y=p*P,R.z=T*B,f.push(R.x,R.y,R.z),u.push(0,P,0),E.x=B*.5+.5,E.y=G*.5*P+.5,d.push(E.x,E.y),m++}for(let U=0;U<i;U++){let V=A+U,F=C+U;v===!0?h.push(F,F+1,V):h.push(F+1,F,V),y+=3}c.addGroup(g,y,v===!0?1:2),g+=y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Kr=class s extends os{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Li=class s extends Kt{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Gt(r,3)),this.setAttribute("normal",new Gt(r.slice(),3)),this.setAttribute("uv",new Gt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let S=new k,v=new k,A=new k;for(let E=0;E<e.length;E+=3)d(e[E+0],S),d(e[E+1],v),d(e[E+2],A),l(S,v,A,_)}function l(_,S,v,A){let E=A+1,R=[];for(let y=0;y<=E;y++){R[y]=[];let T=_.clone().lerp(v,y/E),P=S.clone().lerp(v,y/E),C=E-y;for(let U=0;U<=C;U++)U===0&&y===E?R[y][U]=T:R[y][U]=T.clone().lerp(P,U/C)}for(let y=0;y<E;y++)for(let T=0;T<2*(E-y)-1;T++){let P=Math.floor(T/2);T%2===0?(u(R[y][P+1]),u(R[y+1][P]),u(R[y][P])):(u(R[y][P+1]),u(R[y+1][P+1]),u(R[y+1][P]))}}function c(_){let S=new k;for(let v=0;v<r.length;v+=3)S.x=r[v+0],S.y=r[v+1],S.z=r[v+2],S.normalize().multiplyScalar(_),r[v+0]=S.x,r[v+1]=S.y,r[v+2]=S.z}function h(){let _=new k;for(let S=0;S<r.length;S+=3){_.x=r[S+0],_.y=r[S+1],_.z=r[S+2];let v=p(_)/2/Math.PI+.5,A=g(_)/Math.PI+.5;a.push(v,1-A)}m(),f()}function f(){for(let _=0;_<a.length;_+=6){let S=a[_+0],v=a[_+2],A=a[_+4],E=Math.max(S,v,A),R=Math.min(S,v,A);E>.9&&R<.1&&(S<.2&&(a[_+0]+=1),v<.2&&(a[_+2]+=1),A<.2&&(a[_+4]+=1))}}function u(_){r.push(_.x,_.y,_.z)}function d(_,S){let v=_*3;S.x=t[v+0],S.y=t[v+1],S.z=t[v+2]}function m(){let _=new k,S=new k,v=new k,A=new k,E=new Ct,R=new Ct,y=new Ct;for(let T=0,P=0;T<r.length;T+=9,P+=6){_.set(r[T+0],r[T+1],r[T+2]),S.set(r[T+3],r[T+4],r[T+5]),v.set(r[T+6],r[T+7],r[T+8]),E.set(a[P+0],a[P+1]),R.set(a[P+2],a[P+3]),y.set(a[P+4],a[P+5]),A.copy(_).add(S).add(v).divideScalar(3);let C=p(A);M(E,P+0,_,C),M(R,P+2,S,C),M(y,P+4,v,C)}}function M(_,S,v,A){A<0&&_.x===1&&(a[S]=_.x-1),v.x===0&&v.z===0&&(a[S]=A/2/Math.PI+.5)}function p(_){return Math.atan2(_.z,-_.x)}function g(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}},bo=class s extends Li{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Yc=new k,Jc=new k,Cf=new k,Zc=new Kn,So=class extends Kt{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let i=Math.pow(10,4),r=Math.cos(Fs*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],f=new Array(3),u={},d=[];for(let m=0;m<l;m+=3){a?(c[0]=a.getX(m),c[1]=a.getX(m+1),c[2]=a.getX(m+2)):(c[0]=m,c[1]=m+1,c[2]=m+2);let{a:M,b:p,c:g}=Zc;if(M.fromBufferAttribute(o,c[0]),p.fromBufferAttribute(o,c[1]),g.fromBufferAttribute(o,c[2]),Zc.getNormal(Cf),f[0]=`${Math.round(M.x*i)},${Math.round(M.y*i)},${Math.round(M.z*i)}`,f[1]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,f[2]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,!(f[0]===f[1]||f[1]===f[2]||f[2]===f[0]))for(let _=0;_<3;_++){let S=(_+1)%3,v=f[_],A=f[S],E=Zc[h[_]],R=Zc[h[S]],y=`${v}_${A}`,T=`${A}_${v}`;T in u&&u[T]?(Cf.dot(u[T].normal)<=r&&(d.push(E.x,E.y,E.z),d.push(R.x,R.y,R.z)),u[T]=null):y in u||(u[y]={index0:c[_],index1:c[S],normal:Cf.clone()})}}for(let m in u)if(u[m]){let{index0:M,index1:p}=u[m];Yc.fromBufferAttribute(o,M),Jc.fromBufferAttribute(o,p),d.push(Yc.x,Yc.y,Yc.z),d.push(Jc.x,Jc.y,Jc.z)}this.setAttribute("position",new Gt(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},Tn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Bt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],u=n[i+1]-h,d=(a-h)/u;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new Ct:new k);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new k,i=[],r=[],a=[],o=new k,l=new ee;for(let d=0;d<=t;d++){let m=d/t;i[d]=this.getTangentAt(m,new k)}r[0]=new k,a[0]=new k;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),f=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(ne(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,m))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(ne(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],d*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Zs=class extends Tn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Ct){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*h-d*f+this.aX,c=u*f+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Eo=class extends Zs{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};hm=new k,fm=new k,Rf=new Fd,If=new Fd,Pf=new Fd,To=class extends Tn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new k){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(fm.subVectors(i[0],i[1]).add(i[0]),c=fm);let f=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(hm.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=hm),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(f),d),M=Math.pow(f.distanceToSquared(u),d),p=Math.pow(u.distanceToSquared(h),d);M<1e-4&&(M=1),m<1e-4&&(m=M),p<1e-4&&(p=M),Rf.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,m,M,p),If.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,m,M,p),Pf.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,m,M,p)}else this.curveType==="catmullrom"&&(Rf.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),If.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),Pf.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return n.set(Rf.calc(l),If.calc(l),Pf.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new k().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};jr=class extends Tn{constructor(t=new Ct,e=new Ct,n=new Ct,i=new Ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Ct){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(to(t,i.x,r.x,a.x,o.x),to(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},wo=class extends Tn{constructor(t=new k,e=new k,n=new k,i=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new k){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(to(t,i.x,r.x,a.x,o.x),to(t,i.y,r.y,a.y,o.y),to(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Qr=class extends Tn{constructor(t=new Ct,e=new Ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ao=class extends Tn{constructor(t=new k,e=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new k){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new k){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ta=class extends Tn{constructor(t=new Ct,e=new Ct,n=new Ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Ct){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Qa(t,i.x,r.x,a.x),Qa(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ea=class extends Tn{constructor(t=new k,e=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new k){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Qa(t,i.x,r.x,a.x),Qa(t,i.y,r.y,a.y),Qa(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},na=class extends Tn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Ct){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],f=i[a>i.length-3?i.length-1:a+2];return n.set(dm(o,l.x,c.x,h.x,f.x),dm(o,l.y,c.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new Ct().fromArray(i))}return this}},Tu=Object.freeze({__proto__:null,ArcCurve:Eo,CatmullRomCurve3:To,CubicBezierCurve:jr,CubicBezierCurve3:wo,EllipseCurve:Zs,LineCurve:Qr,LineCurve3:Ao,QuadraticBezierCurve:ta,QuadraticBezierCurve3:ea,SplineCurve:na}),Co=class extends Tn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Tu[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new Tu[i.type]().fromJSON(i))}return this}},ls=class extends Co{constructor(t){super(),this.type="Path",this.currentPoint=new Ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Qr(this.currentPoint.clone(),new Ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let r=new ta(this.currentPoint.clone(),new Ct(t,e),new Ct(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){let o=new jr(this.currentPoint.clone(),new Ct(t,e),new Ct(n,i),new Ct(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new na(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){let c=new Zs(t,e,n,i,r,a,o,l);if(this.curves.length>0){let f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},cs=class extends ls{constructor(t){super(t),this.uuid=Ln(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new ls().fromJSON(i))}return this}};Gf=class{static triangulate(t,e,n=2){return Nv(t,e,n)}},Vn=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];mm(t),gm(n,t);let a=t.length;e.forEach(mm);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,gm(n,e[l]);let o=Gf.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};Lo=class s extends Kt{constructor(t=new cs([new Ct(.5,.5),new Ct(-.5,.5),new Ct(-.5,-.5),new Ct(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new Gt(i,3)),this.setAttribute("uv",new Gt(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:d-.1,M=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,_=e.UVGenerator!==void 0?e.UVGenerator:$v,S,v=!1,A,E,R,y;if(g){S=g.getSpacedPoints(h),v=!0,u=!1;let Z=g.isCatmullRomCurve3?g.closed:!1;A=g.computeFrenetFrames(h,Z),E=new k,R=new k,y=new k}u||(p=0,d=0,m=0,M=0);let T=o.extractPoints(c),P=T.shape,C=T.holes;if(!Vn.isClockWise(P)){P=P.reverse();for(let Z=0,lt=C.length;Z<lt;Z++){let mt=C[Z];Vn.isClockWise(mt)&&(C[Z]=mt.reverse())}}function V(Z){let mt=10000000000000001e-36,bt=Z[0];for(let Tt=1;Tt<=Z.length;Tt++){let Ft=Tt%Z.length,Lt=Z[Ft],et=Lt.x-bt.x,Rt=Lt.y-bt.y,w=et*et+Rt*Rt,K=Math.max(Math.abs(Lt.x),Math.abs(Lt.y),Math.abs(bt.x),Math.abs(bt.y)),_t=mt*K*K;if(w<=_t){Z.splice(Ft,1),Tt--;continue}bt=Lt}}V(P),C.forEach(V);let F=C.length,B=P;for(let Z=0;Z<F;Z++){let lt=C[Z];P=P.concat(lt)}function G(Z,lt,mt){return lt||Zt("ExtrudeGeometry: vec does not exist"),Z.clone().addScaledVector(lt,mt)}let J=P.length;function ct(Z,lt,mt){let bt,Tt,Ft,Lt=Z.x-lt.x,et=Z.y-lt.y,Rt=mt.x-Z.x,w=mt.y-Z.y,K=Lt*Lt+et*et,_t=Lt*w-et*Rt;if(Math.abs(_t)>Number.EPSILON){let L=Math.sqrt(K),b=Math.sqrt(Rt*Rt+w*w),H=lt.x-et/L,Y=lt.y+Lt/L,st=mt.x-w/b,Mt=mt.y+Rt/b,wt=((st-H)*w-(Mt-Y)*Rt)/(Lt*w-et*Rt);bt=H+Lt*wt-Z.x,Tt=Y+et*wt-Z.y;let ot=bt*bt+Tt*Tt;if(ot<=2)return new Ct(bt,Tt);Ft=Math.sqrt(ot/2)}else{let L=!1;Lt>Number.EPSILON?Rt>Number.EPSILON&&(L=!0):Lt<-Number.EPSILON?Rt<-Number.EPSILON&&(L=!0):Math.sign(et)===Math.sign(w)&&(L=!0),L?(bt=-et,Tt=Lt,Ft=Math.sqrt(K)):(bt=Lt,Tt=et,Ft=Math.sqrt(K/2))}return new Ct(bt/Ft,Tt/Ft)}let j=[];for(let Z=0,lt=B.length,mt=lt-1,bt=Z+1;Z<lt;Z++,mt++,bt++)mt===lt&&(mt=0),bt===lt&&(bt=0),j[Z]=ct(B[Z],B[mt],B[bt]);let it=[],dt,Pt=j.concat();for(let Z=0,lt=F;Z<lt;Z++){let mt=C[Z];dt=[];for(let bt=0,Tt=mt.length,Ft=Tt-1,Lt=bt+1;bt<Tt;bt++,Ft++,Lt++)Ft===Tt&&(Ft=0),Lt===Tt&&(Lt=0),dt[bt]=ct(mt[bt],mt[Ft],mt[Lt]);it.push(dt),Pt=Pt.concat(dt)}let At;if(p===0)At=Vn.triangulateShape(B,C);else{let Z=[],lt=[];for(let mt=0;mt<p;mt++){let bt=mt/p,Tt=d*Math.cos(bt*Math.PI/2),Ft=m*Math.sin(bt*Math.PI/2)+M;for(let Lt=0,et=B.length;Lt<et;Lt++){let Rt=G(B[Lt],j[Lt],Ft);nt(Rt.x,Rt.y,-Tt),bt===0&&Z.push(Rt)}for(let Lt=0,et=F;Lt<et;Lt++){let Rt=C[Lt];dt=it[Lt];let w=[];for(let K=0,_t=Rt.length;K<_t;K++){let L=G(Rt[K],dt[K],Ft);nt(L.x,L.y,-Tt),bt===0&&w.push(L)}bt===0&&lt.push(w)}}At=Vn.triangulateShape(Z,lt)}let I=At.length,x=m+M;for(let Z=0;Z<J;Z++){let lt=u?G(P[Z],Pt[Z],x):P[Z];v?(R.copy(A.normals[0]).multiplyScalar(lt.x),E.copy(A.binormals[0]).multiplyScalar(lt.y),y.copy(S[0]).add(R).add(E),nt(y.x,y.y,y.z)):nt(lt.x,lt.y,0)}for(let Z=1;Z<=h;Z++)for(let lt=0;lt<J;lt++){let mt=u?G(P[lt],Pt[lt],x):P[lt];v?(R.copy(A.normals[Z]).multiplyScalar(mt.x),E.copy(A.binormals[Z]).multiplyScalar(mt.y),y.copy(S[Z]).add(R).add(E),nt(y.x,y.y,y.z)):nt(mt.x,mt.y,f/h*Z)}for(let Z=p-1;Z>=0;Z--){let lt=Z/p,mt=d*Math.cos(lt*Math.PI/2),bt=m*Math.sin(lt*Math.PI/2)+M;for(let Tt=0,Ft=B.length;Tt<Ft;Tt++){let Lt=G(B[Tt],j[Tt],bt);nt(Lt.x,Lt.y,f+mt)}for(let Tt=0,Ft=C.length;Tt<Ft;Tt++){let Lt=C[Tt];dt=it[Tt];for(let et=0,Rt=Lt.length;et<Rt;et++){let w=G(Lt[et],dt[et],bt);v?nt(w.x,w.y+S[h-1].y,S[h-1].x+mt):nt(w.x,w.y,f+mt)}}}$(),z();function $(){let Z=i.length/3;if(u){let lt=0,mt=J*lt;for(let bt=0;bt<I;bt++){let Tt=At[bt];yt(Tt[2]+mt,Tt[1]+mt,Tt[0]+mt)}lt=h+p*2,mt=J*lt;for(let bt=0;bt<I;bt++){let Tt=At[bt];yt(Tt[0]+mt,Tt[1]+mt,Tt[2]+mt)}}else{for(let lt=0;lt<I;lt++){let mt=At[lt];yt(mt[2],mt[1],mt[0])}for(let lt=0;lt<I;lt++){let mt=At[lt];yt(mt[0]+J*h,mt[1]+J*h,mt[2]+J*h)}}n.addGroup(Z,i.length/3-Z,0)}function z(){let Z=i.length/3,lt=0;W(B,lt),lt+=B.length;for(let mt=0,bt=C.length;mt<bt;mt++){let Tt=C[mt];W(Tt,lt),lt+=Tt.length}n.addGroup(Z,i.length/3-Z,1)}function W(Z,lt){let mt=Z.length;for(;--mt>=0;){let bt=mt,Tt=mt-1;Tt<0&&(Tt=Z.length-1);for(let Ft=0,Lt=h+p*2;Ft<Lt;Ft++){let et=J*Ft,Rt=J*(Ft+1),w=lt+bt+et,K=lt+Tt+et,_t=lt+Tt+Rt,L=lt+bt+Rt;pt(w,K,_t,L)}}}function nt(Z,lt,mt){l.push(Z),l.push(lt),l.push(mt)}function yt(Z,lt,mt){rt(Z),rt(lt),rt(mt);let bt=i.length/3,Tt=_.generateTopUV(n,i,bt-3,bt-2,bt-1);St(Tt[0]),St(Tt[1]),St(Tt[2])}function pt(Z,lt,mt,bt){rt(Z),rt(lt),rt(bt),rt(lt),rt(mt),rt(bt);let Tt=i.length/3,Ft=_.generateSideWallUV(n,i,Tt-6,Tt-3,Tt-2,Tt-1);St(Ft[0]),St(Ft[1]),St(Ft[3]),St(Ft[1]),St(Ft[2]),St(Ft[3])}function rt(Z){i.push(l[Z*3+0]),i.push(l[Z*3+1]),i.push(l[Z*3+2])}function St(Z){r.push(Z.x),r.push(Z.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Kv(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Tu[i.type]().fromJSON(i)),new s(n,t.options)}},$v={generateTopUV:function(s,t,e,n,i){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new Ct(r,a),new Ct(o,l),new Ct(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],f=t[n*3+2],u=t[i*3],d=t[i*3+1],m=t[i*3+2],M=t[r*3],p=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new Ct(a,1-l),new Ct(c,1-f),new Ct(u,1-m),new Ct(M,1-g)]:[new Ct(o,1-l),new Ct(h,1-f),new Ct(d,1-m),new Ct(p,1-g)]}};No=class s extends Li{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Do=class s extends Kt{constructor(t=[new Ct(0,-.5),new Ct(.5,0),new Ct(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ne(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,f=new k,u=new Ct,d=new k,m=new k,M=new k,p=0,g=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:p=t[_+1].x-t[_].x,g=t[_+1].y-t[_].y,d.x=g*1,d.y=-p,d.z=g*0,M.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(M.x,M.y,M.z);break;default:p=t[_+1].x-t[_].x,g=t[_+1].y-t[_].y,d.x=g*1,d.y=-p,d.z=g*0,m.copy(d),d.x+=M.x,d.y+=M.y,d.z+=M.z,d.normalize(),l.push(d.x,d.y,d.z),M.copy(m)}for(let _=0;_<=e;_++){let S=n+_*h*i,v=Math.sin(S),A=Math.cos(S);for(let E=0;E<=t.length-1;E++){f.x=t[E].x*v,f.y=t[E].y,f.z=t[E].x*A,a.push(f.x,f.y,f.z),u.x=_/e,u.y=E/(t.length-1),o.push(u.x,u.y);let R=l[3*E+0]*v,y=l[3*E+1],T=l[3*E+0]*A;c.push(R,y,T)}}for(let _=0;_<e;_++)for(let S=0;S<t.length-1;S++){let v=S+_*t.length,A=v,E=v+t.length,R=v+t.length+1,y=v+1;r.push(A,E,y),r.push(R,y,E)}this.setIndex(r),this.setAttribute("position",new Gt(a,3)),this.setAttribute("uv",new Gt(o,2)),this.setAttribute("normal",new Gt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}},sa=class s extends Li{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},wn=class s extends Kt{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,f=t/o,u=e/l,d=[],m=[],M=[],p=[];for(let g=0;g<h;g++){let _=g*u-a;for(let S=0;S<c;S++){let v=S*f-r;m.push(v,-_,0),M.push(0,0,1),p.push(S/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let _=0;_<o;_++){let S=_+c*g,v=_+c*(g+1),A=_+1+c*(g+1),E=_+1+c*g;d.push(S,v,E),d.push(v,A,E)}this.setIndex(d),this.setAttribute("position",new Gt(m,3)),this.setAttribute("normal",new Gt(M,3)),this.setAttribute("uv",new Gt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},Uo=class s extends Kt{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);let o=[],l=[],c=[],h=[],f=t,u=(e-t)/i,d=new k,m=new Ct;for(let M=0;M<=i;M++){for(let p=0;p<=n;p++){let g=r+p/n*a;d.x=f*Math.cos(g),d.y=f*Math.sin(g),l.push(d.x,d.y,d.z),c.push(0,0,1),m.x=(d.x/e+1)/2,m.y=(d.y/e+1)/2,h.push(m.x,m.y)}f+=u}for(let M=0;M<i;M++){let p=M*(n+1);for(let g=0;g<n;g++){let _=g+p,S=_,v=_+n+1,A=_+n+2,E=_+1;o.push(S,v,E),o.push(v,A,E)}}this.setIndex(o),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(c,3)),this.setAttribute("uv",new Gt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Fo=class s extends Kt{constructor(t=new cs([new Ct(0,.5),new Ct(-.5,-.5),new Ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],i=[],r=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Gt(i,3)),this.setAttribute("normal",new Gt(r,3)),this.setAttribute("uv",new Gt(a,2));function c(h){let f=i.length/3,u=h.extractPoints(e),d=u.shape,m=u.holes;Vn.isClockWise(d)===!1&&(d=d.reverse());for(let p=0,g=m.length;p<g;p++){let _=m[p];Vn.isClockWise(_)===!0&&(m[p]=_.reverse())}let M=Vn.triangulateShape(d,m);for(let p=0,g=m.length;p<g;p++){let _=m[p];d=d.concat(_)}for(let p=0,g=d.length;p<g;p++){let _=d[p];i.push(_.x,_.y,0),r.push(0,0,1),a.push(_.x,_.y)}for(let p=0,g=M.length;p<g;p++){let _=M[p],S=_[0]+f,v=_[1]+f,A=_[2]+f;n.push(S,v,A),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return jv(e,t)}static fromJSON(t,e){let n=[];for(let i=0,r=t.shapes.length;i<r;i++){let a=e[t.shapes[i]];n.push(a)}return new s(n,t.curveSegments)}};us=class s extends Kt{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],f=new k,u=new k,d=[],m=[],M=[],p=[];for(let g=0;g<=n;g++){let _=[],S=g/n,v=a+S*o,A=t*Math.cos(v),E=Math.sqrt(t*t-A*A),R=0;g===0&&a===0?R=.5/e:g===n&&l===Math.PI&&(R=-.5/e);for(let y=0;y<=e;y++){let T=y/e,P=i+T*r;f.x=-E*Math.cos(P),f.y=A,f.z=E*Math.sin(P),m.push(f.x,f.y,f.z),u.copy(f).normalize(),M.push(u.x,u.y,u.z),p.push(T+R,1-S),_.push(c++)}h.push(_)}for(let g=0;g<n;g++)for(let _=0;_<e;_++){let S=h[g][_+1],v=h[g][_],A=h[g+1][_],E=h[g+1][_+1];(g!==0||a>0)&&d.push(S,v,E),(g!==n-1||l<Math.PI)&&d.push(v,A,E)}this.setIndex(d),this.setAttribute("position",new Gt(m,3)),this.setAttribute("normal",new Gt(M,3)),this.setAttribute("uv",new Gt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Oo=class s extends Li{constructor(t=1,e=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],i=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,i,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},zo=class s extends Kt{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],f=[],u=new k,d=new k,m=new k;for(let M=0;M<=n;M++){let p=a+M/n*o;for(let g=0;g<=i;g++){let _=g/i*r;d.x=(t+e*Math.cos(p))*Math.cos(_),d.y=(t+e*Math.cos(p))*Math.sin(_),d.z=e*Math.sin(p),c.push(d.x,d.y,d.z),u.x=t*Math.cos(_),u.y=t*Math.sin(_),m.subVectors(d,u).normalize(),h.push(m.x,m.y,m.z),f.push(g/i),f.push(M/n)}}for(let M=1;M<=n;M++)for(let p=1;p<=i;p++){let g=(i+1)*M+p-1,_=(i+1)*(M-1)+p-1,S=(i+1)*(M-1)+p,v=(i+1)*M+p;l.push(g,_,v),l.push(_,S,v)}this.setIndex(l),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Bo=class s extends Kt{constructor(t=1,e=.4,n=64,i=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:n,radialSegments:i,p:r,q:a},n=Math.floor(n),i=Math.floor(i);let o=[],l=[],c=[],h=[],f=new k,u=new k,d=new k,m=new k,M=new k,p=new k,g=new k;for(let S=0;S<=n;++S){let v=S/n*r*Math.PI*2;_(v,r,a,t,d),_(v+.01,r,a,t,m),p.subVectors(m,d),g.addVectors(m,d),M.crossVectors(p,g),g.crossVectors(M,p),M.normalize(),g.normalize();for(let A=0;A<=i;++A){let E=A/i*Math.PI*2,R=-e*Math.cos(E),y=e*Math.sin(E);f.x=d.x+(R*g.x+y*M.x),f.y=d.y+(R*g.y+y*M.y),f.z=d.z+(R*g.z+y*M.z),l.push(f.x,f.y,f.z),u.subVectors(f,d).normalize(),c.push(u.x,u.y,u.z),h.push(S/n),h.push(A/i)}}for(let S=1;S<=n;S++)for(let v=1;v<=i;v++){let A=(i+1)*(S-1)+(v-1),E=(i+1)*S+(v-1),R=(i+1)*S+v,y=(i+1)*(S-1)+v;o.push(A,E,y),o.push(E,R,y)}this.setIndex(o),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(c,3)),this.setAttribute("uv",new Gt(h,2));function _(S,v,A,E,R){let y=Math.cos(S),T=Math.sin(S),P=A/v*S,C=Math.cos(P);R.x=E*(2+C)*.5*y,R.y=E*(2+C)*T*.5,R.z=E*Math.sin(P)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},ko=class s extends Kt{constructor(t=new ea(new k(-1,-1,0),new k(-1,1,0),new k(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new k,l=new k,c=new Ct,h=new k,f=[],u=[],d=[],m=[];M(),this.setIndex(m),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function M(){for(let S=0;S<e;S++)p(S);p(r===!1?e:0),_(),g()}function p(S){h=t.getPointAt(S/e,h);let v=a.normals[S],A=a.binormals[S];for(let E=0;E<=i;E++){let R=E/i*Math.PI*2,y=Math.sin(R),T=-Math.cos(R);l.x=T*v.x+y*A.x,l.y=T*v.y+y*A.y,l.z=T*v.z+y*A.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,f.push(o.x,o.y,o.z)}}function g(){for(let S=1;S<=e;S++)for(let v=1;v<=i;v++){let A=(i+1)*(S-1)+(v-1),E=(i+1)*S+(v-1),R=(i+1)*S+v,y=(i+1)*(S-1)+v;m.push(A,E,y),m.push(E,R,y)}}function _(){for(let S=0;S<=e;S++)for(let v=0;v<=i;v++)c.x=S/e,c.y=v/i,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new Tu[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Vo=class extends Kt{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],n=new Set,i=new k,r=new k;if(t.index!==null){let a=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let f=l[c],u=f.start,d=f.count;for(let m=u,M=u+d;m<M;m+=3)for(let p=0;p<3;p++){let g=o.getX(m+p),_=o.getX(m+(p+1)%3);i.fromBufferAttribute(a,g),r.fromBufferAttribute(a,_),xm(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}}else{let a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,f=3*o+(c+1)%3;i.fromBufferAttribute(a,h),r.fromBufferAttribute(a,f),xm(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}this.setAttribute("position",new Gt(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};vm=Object.freeze({__proto__:null,BoxGeometry:as,CapsuleGeometry:Mo,CircleGeometry:Js,ConeGeometry:Kr,CylinderGeometry:os,DodecahedronGeometry:bo,EdgesGeometry:So,ExtrudeGeometry:Lo,IcosahedronGeometry:No,LatheGeometry:Do,OctahedronGeometry:sa,PlaneGeometry:wn,PolyhedronGeometry:Li,RingGeometry:Uo,ShapeGeometry:Fo,SphereGeometry:us,TetrahedronGeometry:Oo,TorusGeometry:zo,TorusKnotGeometry:Bo,TubeGeometry:ko,WireframeGeometry:Vo}),Ho=class extends Ge{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new kt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};zd={clone:or,merge:hn},t_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,e_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Oe=class extends Ge{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=t_,this.fragmentShader=e_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=or(t.uniforms),this.uniformsGroups=Qv(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new kt().setHex(i.value);break;case"v2":this.uniforms[n].value=new Ct().fromArray(i.value);break;case"v3":this.uniforms[n].value=new k().fromArray(i.value);break;case"v4":this.uniforms[n].value=new he().fromArray(i.value);break;case"m3":this.uniforms[n].value=new se().fromArray(i.value);break;case"m4":this.uniforms[n].value=new ee().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ra=class extends Oe{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},hs=class extends Ge{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new kt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mi,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Go=class extends hs{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ct(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ne(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new kt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new kt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new kt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},Wo=class extends Ge{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new kt(16777215),this.specular=new kt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mi,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=ga,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Xo=class extends Ge{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new kt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mi,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},qo=class extends Ge{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mi,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}},Yo=class extends Ge{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mi,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=ga,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},aa=class extends Ge{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Td,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},oa=class extends Ge{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Jo=class extends Ge{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new kt(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mi,this.normalScale=new Ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this.fog=t.fog,this}},Zo=class extends je{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};wu=class{static convertArray(t,e){return $n(t,e)}static isTypedArray(t){return U0(t)}static hasTangents(t){return eo(t)}static getKeyframeOrder(t){return J0(t)}static sortedArray(t,e,n){return Wf(t,e,n)}static flattenJSON(t,e,n,i){Z0(t,e,n,i)}static subclip(t,e,n,i,r=30){return n_(t,e,n,i,r)}static makeClipAdditive(t,e=0,n=t,i=30){return i_(t,e,n,i)}},Ni=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},$o=class extends Ni{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$i,endingEnd:$i}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ki:r=t,o=2*e-n;break;case kr:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ki:a=t,l=2*n-e;break;case kr:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,m=(n-e)/(i-e),M=m*m,p=M*m,g=-u*p+2*u*M-u*m,_=(1+u)*p+(-1.5-2*u)*M+(-.5+u)*m+1,S=(-1-d)*p+(1.5+d)*M+.5*m,v=d*p-d*M;for(let A=0;A!==o;++A)r[A]=g*a[h+A]+_*a[c+A]+S*a[l+A]+v*a[f+A];return r}},la=class extends Ni{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}},Ko=class extends Ni{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},jo=class extends Ni{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let m=(n-e)/(i-e),M=1-m;for(let p=0;p!==o;++p)r[p]=a[c+p]*M+a[l+p]*m;return r}let u=o*2,d=t-1;for(let m=0;m!==o;++m){let M=a[c+m],p=a[l+m],g=d*u+m*2,_=f[g],S=f[g+1],v=t*u+m*2,A=h[v],E=h[v+1],R=r_(n,e,_,A,i);r[m]=$0(R,M,S,E,p)}return r}};gn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=$n(e,this.TimeBufferType),this.values=$n(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:$n(t.times,Array),values:$n(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),eo(t.settings)&&(n.settings={inTangents:$n(t.settings.inTangents,Array),outTangents:$n(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ko(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new la(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new $o(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new jo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Br:e=this.InterpolantFactoryMethodDiscrete;break;case co:e=this.InterpolantFactoryMethodLinear;break;case $a:e=this.InterpolantFactoryMethodSmooth;break;case lu:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Bt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Br;case this.InterpolantFactoryMethodLinear:return co;case this.InterpolantFactoryMethodSmooth:return $a;case this.InterpolantFactoryMethodBezier:return lu}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;eo(this.settings)&&(ym(this.settings.inTangents,t),ym(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Zt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Zt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Zt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&U0(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Zt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===$a,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let f=o*n,u=f-n,d=f+n;for(let m=0;m!==n;++m){let M=e[f+m];if(M!==e[u+m]||M!==e[d+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,eo(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};gn.prototype.ValueTypeName="";gn.prototype.TimeBufferType=Float32Array;gn.prototype.ValueBufferType=Float32Array;gn.prototype.DefaultInterpolation=co;di=class extends gn{constructor(t,e,n){super(t,e,n)}};di.prototype.ValueTypeName="bool";di.prototype.ValueBufferType=Array;di.prototype.DefaultInterpolation=Br;di.prototype.InterpolantFactoryMethodLinear=void 0;di.prototype.InterpolantFactoryMethodSmooth=void 0;ca=class extends gn{constructor(t,e,n,i){super(t,e,n,i)}};ca.prototype.ValueTypeName="color";Ks=class extends gn{constructor(t,e,n,i){super(t,e,n,i)}};Ks.prototype.ValueTypeName="number";Qo=class extends Ni{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)Ne.slerpFlat(r,0,a,c-o,a,c,l);return r}},js=class extends gn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Qo(this.times,this.values,this.getValueSize(),t)}};js.prototype.ValueTypeName="quaternion";js.prototype.InterpolantFactoryMethodSmooth=void 0;pi=class extends gn{constructor(t,e,n){super(t,e,n)}};pi.prototype.ValueTypeName="string";pi.prototype.ValueBufferType=Array;pi.prototype.DefaultInterpolation=Br;pi.prototype.InterpolantFactoryMethodLinear=void 0;pi.prototype.InterpolantFactoryMethodSmooth=void 0;ua=class extends gn{constructor(t,e,n,i){super(t,e,n,i)}};ua.prototype.ValueTypeName="vector";fs=class{constructor(t="",e=-1,n=[],i=jl){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Ln(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(o_(n[a]).scale(i));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,a=n.length;r!==a;++r)e.push(gn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let r=e.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=J0(l);l=Wf(l,1,h),c=Wf(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Ks(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(r);if(h&&h.length>1){let f=h[1],u=i[f];u||(i[f]=u=[]),u.push(c)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};jn={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(Mm(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!Mm(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};ha=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],m=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Bd=new ha,tn=class{constructor(t){this.manager=t!==void 0?t:Bd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};tn.DEFAULT_MATERIAL_NAME="__DEFAULT";Ti={},Xf=class extends Error{constructor(t,e){super(t),this.response=e}},Gn=class extends tn{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=jn.get(`file:${t}`);if(r!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0);return}if(Ti[t]!==void 0){Ti[t].push({onLoad:e,onProgress:n,onError:i});return}Ti[t]=[],Ti[t].push({onLoad:e,onProgress:n,onError:i});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Bt("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Ti[t],f=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=u?parseInt(u):0,m=d!==0,M=0,p=new ReadableStream({start(g){_();function _(){f.read().then(({done:S,value:v})=>{if(S)g.close();else{M+=v.byteLength;let A=new ProgressEvent("progress",{lengthComputable:m,loaded:M,total:d});for(let E=0,R=h.length;E<R;E++){let y=h[E];y.onProgress&&y.onProgress(A)}g.enqueue(v),_()}},S=>{g.error(S)})}}});return new Response(p)}else throw new Xf(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let f=/charset="?([^;"\s]*)"?/i.exec(o),u=f&&f[1]?f[1].toLowerCase():void 0,d=new TextDecoder(u);return c.arrayBuffer().then(m=>d.decode(m))}}}).then(c=>{jn.add(`file:${t}`,c);let h=Ti[t];delete Ti[t];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=Ti[t];if(h===void 0)throw this.manager.itemError(t),c;delete Ti[t];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onError&&d.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Au=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Gn(this.manager);a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):Zt(l),r.manager.itemError(t)}},n,i)}parse(t){let e=[];for(let n=0;n<t.length;n++){let i=fs.parse(t[n]);e.push(i)}return e}},Cu=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=[],o=new Ys,l=new Gn(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(r.withCredentials);let c=0;function h(f){l.load(t[f],function(u){let d=r.parse(u,!0);a[f]={width:d.width,height:d.height,format:d.format,mipmaps:d.mipmaps},c+=1,c===6&&(d.mipmapCount===1&&(o.minFilter=ge),o.image=a,o.format=d.format,o.needsUpdate=!0,e&&e(o))},n,i)}if(Array.isArray(t))for(let f=0,u=t.length;f<u;++f)h(f);else l.load(t,function(f){let u=r.parse(f,!0);if(u.isCubemap){let d=u.mipmaps.length/u.mipmapCount;for(let m=0;m<d;m++){a[m]={mipmaps:[]};for(let M=0;M<u.mipmapCount;M++)a[m].mipmaps.push(u.mipmaps[m*u.mipmapCount+M]),a[m].format=u.format,a[m].width=u.width,a[m].height=u.height}o.image=a}else o.image.width=u.width,o.image.height=u.height,o.mipmaps=u.mipmaps;u.mipmapCount===1&&(o.minFilter=ge),o.format=u.format,o.needsUpdate=!0,e&&e(o)},n,i);return o}},Pr=new WeakMap,ds=class extends tn{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=jn.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let f=Pr.get(a);f===void 0&&(f=[],Pr.set(a,f)),f.push({onLoad:e,onError:i})}return a}let o=Hr("img");function l(){h(),e&&e(this);let f=Pr.get(this)||[];for(let u=0;u<f.length;u++){let d=f[u];d.onLoad&&d.onLoad(this)}Pr.delete(this),r.manager.itemEnd(t)}function c(f){h(),i&&i(f),jn.remove(`image:${t}`);let u=Pr.get(this)||[];for(let d=0;d<u.length;d++){let m=u[d];m.onError&&m.onError(f)}Pr.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),jn.add(`image:${t}`,o),r.manager.itemStart(t),o.src=t,o}},Ru=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=new rs;r.colorSpace=Pe;let a=new ds(this.manager);a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function l(c){a.load(t[c],function(h){r.images[c]=h,o++,o===6&&(r.needsUpdate=!0,e&&e(r))},void 0,i)}for(let c=0;c<t.length;++c)l(c);return r}},Iu=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new qe,o=new Gn(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(t,function(l){let c;try{c=r.parse(l)}catch(h){i!==void 0?i(h):Zt(h);return}r._applyTexData(a,c),e&&e(a,c)},n,i),a}createDataTexture(t){let e=new qe;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:mn,t.wrapT=e.wrapT!==void 0?e.wrapT:mn,t.magFilter=e.magFilter!==void 0?e.magFilter:ge,t.minFilter=e.minFilter!==void 0?e.minFilter:ge,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=si),e.mipmapCount===1&&(t.minFilter=ge),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},fa=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=new De,a=new ds(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},ei=class extends fe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new kt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},tl=class extends ei{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new kt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Lf=new ee,bm=new k,Sm=new k,Qs=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ct(512,512),this.mapType=xn,this.map=null,this.mapPass=null,this.matrix=new ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fi,this._frameExtents=new Ct(1,1),this._viewportCount=1,this._viewports=[new he(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;bm.setFromMatrixPosition(t.matrixWorld),e.position.copy(bm),Sm.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Sm),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Lf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Lf,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===ts||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Lf)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},jc=new k,Qc=new Ne,ui=new k,Di=class extends fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=Sn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(jc,Qc,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jc,Qc,ui.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(jc,Qc,ui),ui.x===1&&ui.y===1&&ui.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jc,Qc,ui.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ji=new k,Em=new Ct,Tm=new Ct,Le=class extends Di{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=zs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Fs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return zs*2*Math.atan(Math.tan(Fs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ji.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ji.x,Ji.y).multiplyScalar(-t/Ji.z),Ji.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ji.x,Ji.y).multiplyScalar(-t/Ji.z)}getViewSize(t,e){return this.getViewBounds(t,Em,Tm),e.subVectors(Tm,Em)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Fs*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},qf=class extends Qs{constructor(){super(new Le(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=zs*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},tr=class extends ei{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.target=new fe,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new qf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},Yf=class extends Qs{constructor(){super(new Le(90,1,.5,500)),this.isPointLightShadow=!0}},Ui=class extends ei{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Yf}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},ps=class extends Di{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Jf=class extends Qs{constructor(){super(new ps(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},el=class extends ei{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(fe.DEFAULT_UP),this.updateMatrix(),this.target=new fe,this.shadow=new Jf}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},nl=class extends ei{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}},il=class extends ei{constructor(t,e,n=10,i=10){super(t,e),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=i}get power(){return this.intensity*this.width*this.height*Math.PI}set power(t){this.intensity=t/(this.width*this.height*Math.PI)}copy(t){return super.copy(t),this.width=t.width,this.height=t.height,this}toJSON(t){let e=super.toJSON(t);return e.object.width=this.width,e.object.height=this.height,e}},da=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let t=0;t<9;t++)this.coefficients.push(new k)}set(t){for(let e=0;e<9;e++)this.coefficients[e].copy(t[e]);return this}zero(){for(let t=0;t<9;t++)this.coefficients[t].set(0,0,0);return this}getAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.282095),e.addScaledVector(a[1],.488603*i),e.addScaledVector(a[2],.488603*r),e.addScaledVector(a[3],.488603*n),e.addScaledVector(a[4],1.092548*(n*i)),e.addScaledVector(a[5],1.092548*(i*r)),e.addScaledVector(a[6],.315392*(3*r*r-1)),e.addScaledVector(a[7],1.092548*(n*r)),e.addScaledVector(a[8],.546274*(n*n-i*i)),e}getIrradianceAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.886227),e.addScaledVector(a[1],2*.511664*i),e.addScaledVector(a[2],2*.511664*r),e.addScaledVector(a[3],2*.511664*n),e.addScaledVector(a[4],2*.429043*n*i),e.addScaledVector(a[5],2*.429043*i*r),e.addScaledVector(a[6],.743125*r*r-.247708),e.addScaledVector(a[7],2*.429043*n*r),e.addScaledVector(a[8],.429043*(n*n-i*i)),e}add(t){for(let e=0;e<9;e++)this.coefficients[e].add(t.coefficients[e]);return this}addScaledSH(t,e){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(t.coefficients[n],e);return this}scale(t){for(let e=0;e<9;e++)this.coefficients[e].multiplyScalar(t);return this}lerp(t,e){for(let n=0;n<9;n++)this.coefficients[n].lerp(t.coefficients[n],e);return this}equals(t){for(let e=0;e<9;e++)if(!this.coefficients[e].equals(t.coefficients[e]))return!1;return!0}copy(t){return this.set(t.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(t,e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].fromArray(t,e+i*3);return this}toArray(t=[],e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].toArray(t,e+i*3);return t}static getBasisAt(t,e){let n=t.x,i=t.y,r=t.z;e[0]=.282095,e[1]=.488603*i,e[2]=.488603*r,e[3]=.488603*n,e[4]=1.092548*n*i,e[5]=1.092548*i*r,e[6]=.315392*(3*r*r-1),e[7]=1.092548*n*r,e[8]=.546274*(n*n-i*i)}},sl=class extends ei{constructor(t=new da,e=1){super(void 0,e),this.isLightProbe=!0,this.sh=t}copy(t){return super.copy(t),this.sh.copy(t.sh),this}toJSON(t){let e=super.toJSON(t);return e.object.sh=this.sh.toArray(),e}},wm={},rl=class s extends tn{constructor(t){super(t),this.textures={}}load(t,e,n,i){let r=this,a=new Gn(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):Zt(l),r.manager.itemError(t)}},n,i)}parse(t){let e=this.createMaterialFromType(t.type);return e.fromJSON(t,this.textures),e}setTextures(t){return this.textures=t,this}createMaterialFromType(t){return s.createMaterialFromType(t)}static createMaterialFromType(t){let n={ShadowMaterial:Ho,SpriteMaterial:Jr,RawShaderMaterial:ra,ShaderMaterial:Oe,PointsMaterial:Zr,MeshPhysicalMaterial:Go,MeshStandardMaterial:hs,MeshPhongMaterial:Wo,MeshToonMaterial:Xo,MeshNormalMaterial:qo,MeshLambertMaterial:Yo,MeshDepthMaterial:aa,MeshDistanceMaterial:oa,MeshBasicMaterial:ln,MeshMatcapMaterial:Jo,LineDashedMaterial:Zo,LineBasicMaterial:je,Material:Ge,...wm}[t],i;return n===void 0?(hi(`MaterialLoader: Unknown material type "${t}". Use .registerMaterial() before starting the deserialization process.`),i=new Ge):i=new n,i}static registerMaterial(t,e){wm[t]=e}},pa=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},al=class extends Kt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},ol=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Gn(r.manager);a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(l){i?i(l):Zt(l),r.manager.itemError(t)}},n,i)}parse(t){let e={},n={};function i(d,m){if(e[m]!==void 0)return e[m];let p=d.interleavedBuffers[m],g=r(d,p.buffer),_=Fr(p.type,g),S=new Gs(_,p.stride);return S.uuid=p.uuid,p.usage!==void 0&&S.setUsage(p.usage),e[m]=S,S}function r(d,m){if(n[m]!==void 0)return n[m];let p=d.arrayBuffers[m],g=new Uint32Array(p).buffer;return n[m]=g,g}let a=t.isInstancedBufferGeometry?new al:new Kt,o=t.data.index;if(o!==void 0){let d=Fr(o.type,o.array);a.setIndex(new Qt(d,1))}let l=t.data.attributes;for(let d in l){let m=l[d],M;if(m.isInterleavedBufferAttribute){let p=i(t.data,m.data);M=new ns(p,m.itemSize,m.offset,m.normalized)}else{let p=Fr(m.type,m.array),g=m.isInstancedBufferAttribute?Hn:Qt;M=new g(p,m.itemSize,m.normalized)}m.name!==void 0&&(M.name=m.name),m.usage!==void 0&&M.setUsage(m.usage),m.gpuType!==void 0&&(M.gpuType=m.gpuType),a.setAttribute(d,M)}let c=t.data.morphAttributes;if(c)for(let d in c){let m=c[d],M=[];for(let p=0,g=m.length;p<g;p++){let _=m[p],S;if(_.isInterleavedBufferAttribute){let v=i(t.data,_.data);S=new ns(v,_.itemSize,_.offset,_.normalized)}else{let v=Fr(_.type,_.array);S=new Qt(v,_.itemSize,_.normalized)}_.name!==void 0&&(S.name=_.name),_.usage!==void 0&&S.setUsage(_.usage),_.gpuType!==void 0&&(S.gpuType=_.gpuType),M.push(S)}a.morphAttributes[d]=M}t.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let f=t.data.groups||t.data.drawcalls||t.data.offsets;if(f!==void 0)for(let d=0,m=f.length;d!==m;++d){let M=f[d];a.addGroup(M.start,M.count,M.materialIndex)}let u=t.data.boundingSphere;return u!==void 0&&(a.boundingSphere=new Ve().fromJSON(u)),t.name&&(a.name=t.name),t.userData&&(a.userData=t.userData),a}},Nf={},Pu=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=this.path===""?pa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||a;let o=new Gn(this.manager);o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(t,function(l){let c=null;try{c=JSON.parse(l)}catch(f){i!==void 0&&i(f),Zt("ObjectLoader: Can't parse "+t+".",f.message);return}let h=c.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){i!==void 0&&i(new Error("THREE.ObjectLoader: Can't load "+t)),Zt("ObjectLoader: Can't load "+t);return}r.parse(c,e)},n,i)}async loadAsync(t,e){let n=this,i=this.path===""?pa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||i;let r=new Gn(this.manager);r.setPath(this.path),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials);let a=await r.loadAsync(t,e),o;try{o=JSON.parse(a)}catch(c){throw new Error("THREE.ObjectLoader: Can't parse "+t+". "+c.message)}let l=o.metadata;if(l===void 0||l.type===void 0||l.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+t);return await n.parseAsync(o)}parse(t,e){let n=this.parseAnimations(t.animations),i=this.parseShapes(t.shapes),r=this.parseGeometries(t.geometries,i),a=this.parseImages(t.images,function(){e!==void 0&&e(c)}),o=this.parseTextures(t.textures,a),l=this.parseMaterials(t.materials,o),c=this.parseObject(t.object,r,l,o,n),h=this.parseSkeletons(t.skeletons,c);if(this.bindSkeletons(c,h),this.bindLightTargets(c),e!==void 0){let f=!1;for(let u in a)if(a[u].data instanceof HTMLImageElement){f=!0;break}f===!1&&e(c)}return c}async parseAsync(t){let e=this.parseAnimations(t.animations),n=this.parseShapes(t.shapes),i=this.parseGeometries(t.geometries,n),r=await this.parseImagesAsync(t.images),a=this.parseTextures(t.textures,r),o=this.parseMaterials(t.materials,a),l=this.parseObject(t.object,i,o,a,e),c=this.parseSkeletons(t.skeletons,l);return this.bindSkeletons(l,c),this.bindLightTargets(l),l}static registerGeometry(t,e){Nf[t]=e}parseShapes(t){let e={};if(t!==void 0)for(let n=0,i=t.length;n<i;n++){let r=new cs().fromJSON(t[n]);e[r.uuid]=r}return e}parseSkeletons(t,e){let n={},i={};if(e.traverse(function(r){r.isBone&&(i[r.uuid]=r)}),t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=new Xs().fromJSON(t[r],i);n[o.uuid]=o}return n}parseGeometries(t,e){let n={};if(t!==void 0){let i=new ol;for(let r=0,a=t.length;r<a;r++){let o,l=t[r];switch(l.type){case"BufferGeometry":case"InstancedBufferGeometry":o=i.parse(l);break;default:l.type in vm?o=vm[l.type].fromJSON(l,e):l.type in Nf?o=Nf[l.type].fromJSON(l,e):Bt(`ObjectLoader: Unknown geometry type "${l.type}". Use .registerGeometry() before starting the deserialization process.`)}o.uuid=l.uuid,l.name!==void 0&&(o.name=l.name),l.userData!==void 0&&(o.userData=l.userData),n[l.uuid]=o}}return n}parseMaterials(t,e){let n={},i={};if(t!==void 0){let r=new rl;r.setTextures(e);for(let a=0,o=t.length;a<o;a++){let l=t[a];n[l.uuid]===void 0&&(n[l.uuid]=r.parse(l)),i[l.uuid]=n[l.uuid]}}return i}parseAnimations(t){let e={};if(t!==void 0)for(let n=0;n<t.length;n++){let i=t[n],r=fs.parse(i);e[r.uuid]=r}return e}parseImages(t,e){let n=this,i={},r;function a(l){return l=n.manager.resolveURL(l),n.manager.itemStart(l),r.load(l,function(){n.manager.itemEnd(l)},void 0,function(){n.manager.itemError(l),n.manager.itemEnd(l)})}function o(l){if(typeof l=="string"){let c=l,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(c)?c:n.resourcePath+c;return a(h)}else return l.data?{data:Fr(l.type,l.data),width:l.width,height:l.height}:null}if(t!==void 0&&t.length>0){let l=new ha(e);r=new ds(l),r.setCrossOrigin(this.crossOrigin);for(let c=0,h=t.length;c<h;c++){let f=t[c],u=f.url;if(Array.isArray(u)){let d=[];for(let m=0,M=u.length;m<M;m++){let p=u[m],g=o(p);g!==null&&(g instanceof HTMLImageElement?d.push(g):d.push(new qe(g.data,g.width,g.height)))}i[f.uuid]=new kn(d)}else{let d=o(f.url);i[f.uuid]=new kn(d)}}}return i}async parseImagesAsync(t){let e=this,n={},i;async function r(a){if(typeof a=="string"){let o=a,l=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:e.resourcePath+o;return await i.loadAsync(l)}else return a.data?{data:Fr(a.type,a.data),width:a.width,height:a.height}:null}if(t!==void 0&&t.length>0){i=new ds(this.manager),i.setCrossOrigin(this.crossOrigin);for(let a=0,o=t.length;a<o;a++){let l=t[a],c=l.url;if(Array.isArray(c)){let h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f],m=await r(d);m!==null&&(m instanceof HTMLImageElement?h.push(m):h.push(new qe(m.data,m.width,m.height)))}n[l.uuid]=new kn(h)}else{let h=await r(l.url);n[l.uuid]=new kn(h)}}}return n}parseTextures(t,e){function n(r,a){return typeof r=="number"?r:(Bt("ObjectLoader.parseTexture: Constant should be in numeric form.",r),a[r])}let i={};if(t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=t[r];o.image===void 0&&Bt('ObjectLoader: No "image" specified for',o.uuid),e[o.image]===void 0&&Bt("ObjectLoader: Undefined image",o.image);let l=e[o.image],c=l.data,h;Array.isArray(c)?(h=new rs,c.length===6&&(h.needsUpdate=!0)):(c&&c.data?h=new qe:h=new De,c&&(h.needsUpdate=!0)),h.source=l,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=n(o.mapping,l_)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=n(o.wrap[0],Am),h.wrapT=n(o.wrap[1],Am)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=n(o.minFilter,Cm)),o.magFilter!==void 0&&(h.magFilter=n(o.magFilter,Cm)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.normalized!==void 0&&(h.normalized=o.normalized),o.userData!==void 0&&(h.userData=o.userData),i[o.uuid]=h}return i}parseObject(t,e,n,i,r){let a;function o(u){return e[u]===void 0&&Bt("ObjectLoader: Undefined geometry",u),e[u]}function l(u){if(u!==void 0){if(Array.isArray(u)){let d=[];for(let m=0,M=u.length;m<M;m++){let p=u[m];n[p]===void 0&&Bt("ObjectLoader: Undefined material",p),d.push(n[p])}return d}return n[u]===void 0&&Bt("ObjectLoader: Undefined material",u),n[u]}}function c(u){return i[u]===void 0&&Bt("ObjectLoader: Undefined texture",u),i[u]}let h,f;switch(t.type){case"Scene":a=new Ci,t.background!==void 0&&(Number.isInteger(t.background)?a.background=new kt(t.background):a.background=c(t.background)),t.environment!==void 0&&(a.environment=c(t.environment)),t.fog!==void 0&&(t.fog.type==="Fog"?a.fog=new fo(t.fog.color,t.fog.near,t.fog.far):t.fog.type==="FogExp2"&&(a.fog=new ho(t.fog.color,t.fog.density)),t.fog.name!==""&&(a.fog.name=t.fog.name)),t.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=t.backgroundBlurriness),t.backgroundIntensity!==void 0&&(a.backgroundIntensity=t.backgroundIntensity),t.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(t.backgroundRotation),t.environmentIntensity!==void 0&&(a.environmentIntensity=t.environmentIntensity),t.environmentRotation!==void 0&&a.environmentRotation.fromArray(t.environmentRotation);break;case"PerspectiveCamera":a=new Le(t.fov,t.aspect,t.near,t.far),t.focus!==void 0&&(a.focus=t.focus),t.zoom!==void 0&&(a.zoom=t.zoom),t.filmGauge!==void 0&&(a.filmGauge=t.filmGauge),t.filmOffset!==void 0&&(a.filmOffset=t.filmOffset),t.view!==void 0&&(a.view=Object.assign({},t.view));break;case"OrthographicCamera":a=new ps(t.left,t.right,t.top,t.bottom,t.near,t.far),t.zoom!==void 0&&(a.zoom=t.zoom),t.view!==void 0&&(a.view=Object.assign({},t.view));break;case"AmbientLight":a=new nl(t.color,t.intensity);break;case"DirectionalLight":a=new el(t.color,t.intensity),a.target=t.target||"";break;case"PointLight":a=new Ui(t.color,t.intensity,t.distance,t.decay);break;case"RectAreaLight":a=new il(t.color,t.intensity,t.width,t.height);break;case"SpotLight":a=new tr(t.color,t.intensity,t.distance,t.angle,t.penumbra,t.decay),a.target=t.target||"";break;case"HemisphereLight":a=new tl(t.color,t.groundColor,t.intensity);break;case"LightProbe":let u=new da().fromArray(t.sh);a=new sl(u,t.intensity);break;case"SkinnedMesh":h=o(t.geometry),f=l(t.material),a=new Ws(h,f),t.bindMode!==void 0&&(a.bindMode=t.bindMode),t.bindMatrix!==void 0&&a.bindMatrix.fromArray(t.bindMatrix),t.skeleton!==void 0&&(a.skeleton=t.skeleton);break;case"Mesh":h=o(t.geometry),f=l(t.material),a=new ue(h,f);break;case"InstancedMesh":h=o(t.geometry),f=l(t.material);let d=t.count,m=t.instanceMatrix,M=t.instanceColor;a=new ss(h,f,d),a.instanceMatrix=new Hn(new Float32Array(m.array),16),M!==void 0&&(a.instanceColor=new Hn(new Float32Array(M.array),M.itemSize));break;case"BatchedMesh":h=o(t.geometry),f=l(t.material),a=new xo(t.maxInstanceCount,t.maxVertexCount,t.maxIndexCount,f),a.geometry=h,a.perObjectFrustumCulled=t.perObjectFrustumCulled,a.sortObjects=t.sortObjects,a._drawRanges=t.drawRanges,a._reservedRanges=t.reservedRanges,a._geometryInfo=t.geometryInfo.map(p=>{let g=null,_=null;return p.boundingBox!==void 0&&(g=new Xe().fromJSON(p.boundingBox)),p.boundingSphere!==void 0&&(_=new Ve().fromJSON(p.boundingSphere)),{...p,boundingBox:g,boundingSphere:_}}),a._instanceInfo=t.instanceInfo,a._availableInstanceIds=t._availableInstanceIds,a._availableGeometryIds=t._availableGeometryIds,a._nextIndexStart=t.nextIndexStart,a._nextVertexStart=t.nextVertexStart,a._geometryCount=t.geometryCount,a._maxInstanceCount=t.maxInstanceCount,a._maxVertexCount=t.maxVertexCount,a._maxIndexCount=t.maxIndexCount,a._geometryInitialized=t.geometryInitialized,a._matricesTexture=c(t.matricesTexture.uuid),a._indirectTexture=c(t.indirectTexture.uuid),t.colorsTexture!==void 0&&(a._colorsTexture=c(t.colorsTexture.uuid)),t.boundingSphere!==void 0&&(a.boundingSphere=new Ve().fromJSON(t.boundingSphere)),t.boundingBox!==void 0&&(a.boundingBox=new Xe().fromJSON(t.boundingBox));break;case"LOD":a=new mo;break;case"Line":a=new ti(o(t.geometry),l(t.material));break;case"LineLoop":a=new vo(o(t.geometry),l(t.material));break;case"LineSegments":a=new Nn(o(t.geometry),l(t.material));break;case"PointCloud":case"Points":a=new qs(o(t.geometry),l(t.material));break;case"Sprite":a=new po(l(t.material));break;case"Group":a=new Pn;break;case"Bone":a=new is;break;default:a=new fe}if(a.uuid=t.uuid,t.name!==void 0&&(a.name=t.name),t.matrix!==void 0?(a.matrix.fromArray(t.matrix),t.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=t.matrixAutoUpdate),a.matrixAutoUpdate&&a.matrix.decompose(a.position,a.quaternion,a.scale)):(t.position!==void 0&&a.position.fromArray(t.position),t.rotation!==void 0&&a.rotation.fromArray(t.rotation),t.quaternion!==void 0&&a.quaternion.fromArray(t.quaternion),t.scale!==void 0&&a.scale.fromArray(t.scale)),t.up!==void 0&&a.up.fromArray(t.up),t.pivot!==void 0&&(a.pivot=new k().fromArray(t.pivot)),t.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),t.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=t.morphTargetInfluences.slice()),t.castShadow!==void 0&&(a.castShadow=t.castShadow),t.receiveShadow!==void 0&&(a.receiveShadow=t.receiveShadow),t.shadow&&(t.shadow.intensity!==void 0&&(a.shadow.intensity=t.shadow.intensity),t.shadow.bias!==void 0&&(a.shadow.bias=t.shadow.bias),t.shadow.normalBias!==void 0&&(a.shadow.normalBias=t.shadow.normalBias),t.shadow.radius!==void 0&&(a.shadow.radius=t.shadow.radius),t.shadow.blurSamples!==void 0&&(a.shadow.blurSamples=t.shadow.blurSamples),t.shadow.focus!==void 0&&(a.shadow.focus=t.shadow.focus),t.shadow.aspect!==void 0&&(a.shadow.aspect=t.shadow.aspect),t.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(t.shadow.mapSize),t.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(t.shadow.camera))),t.visible!==void 0&&(a.visible=t.visible),t.frustumCulled!==void 0&&(a.frustumCulled=t.frustumCulled),t.renderOrder!==void 0&&(a.renderOrder=t.renderOrder),t.static!==void 0&&(a.static=t.static),t.userData!==void 0&&(a.userData=t.userData),t.layers!==void 0&&(a.layers.mask=t.layers),t.children!==void 0){let u=t.children;for(let d=0;d<u.length;d++)a.add(this.parseObject(u[d],e,n,i,r))}if(t.animations!==void 0){let u=t.animations;for(let d=0;d<u.length;d++){let m=u[d];a.animations.push(r[m])}}if(t.type==="LOD"){t.autoUpdate!==void 0&&(a.autoUpdate=t.autoUpdate);let u=t.levels;for(let d=0;d<u.length;d++){let m=u[d],M=a.getObjectByProperty("uuid",m.object);M!==void 0&&a.addLevel(M,m.distance,m.hysteresis)}}return a}bindSkeletons(t,e){Object.keys(e).length!==0&&t.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){let i=e[n.skeleton];i===void 0?Bt("ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(i,n.bindMatrix)}})}bindLightTargets(t){t.traverse(function(e){if(e.isDirectionalLight||e.isSpotLight){let n=e.target,i=t.getObjectByProperty("uuid",n);i!==void 0?e.target=i:e.target=new fe}})}},l_={UVMapping:ml,CubeReflectionMapping:ii,CubeRefractionMapping:Oi,EquirectangularReflectionMapping:xa,EquirectangularRefractionMapping:va,CubeUVReflectionMapping:ir},Am={RepeatWrapping:ji,ClampToEdgeWrapping:mn,MirroredRepeatWrapping:zr},Cm={NearestFilter:Ce,NearestMipmapNearestFilter:wh,NearestMipmapLinearFilter:sr,LinearFilter:ge,LinearMipmapNearestFilter:_a,LinearMipmapLinearFilter:si},Df=new WeakMap,Lu=class extends tn{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Bt("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Bt("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=jn.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(c=>{Df.has(a)===!0?(i&&i(Df.get(a)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(c),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);return}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return jn.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){i&&i(c),Df.set(l,c),jn.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});jn.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},ma=class{static getContext(){return tu===void 0&&(tu=new(window.AudioContext||window.webkitAudioContext)),tu}static setContext(t){tu=t}},Nu=class extends tn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Gn(this.manager);a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(l){try{let c=l.slice(0),h=ma.getContext(),f=t+"#decode";r.manager.itemStart(f),h.decodeAudioData(c,function(u){e(u),r.manager.itemEnd(f)}).catch(function(u){o(u),r.manager.itemEnd(f)})}catch(c){o(c)}},n,i);function o(l){i?i(l):Zt(l),r.manager.itemError(t)}}},Rm=new ee,Im=new ee,Is=new ee,Du=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new Le,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new Le,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(t){let e=this._cache;if(e.focus!==t.focus||e.fov!==t.fov||e.aspect!==t.aspect*this.aspect||e.near!==t.near||e.far!==t.far||e.zoom!==t.zoom||e.eyeSep!==this.eyeSep){e.focus=t.focus,e.fov=t.fov,e.aspect=t.aspect*this.aspect,e.near=t.near,e.far=t.far,e.zoom=t.zoom,e.eyeSep=this.eyeSep,Is.copy(t.projectionMatrix);let i=e.eyeSep/2,r=i*e.near/e.focus,a=e.near*Math.tan(Fs*e.fov*.5)/e.zoom,o,l;Im.elements[12]=-i,Rm.elements[12]=i,o=-a*e.aspect+r,l=a*e.aspect+r,Is.elements[0]=2*e.near/(l-o),Is.elements[8]=(l+o)/(l-o),this.cameraL.projectionMatrix.copy(Is),o=-a*e.aspect-r,l=a*e.aspect-r,Is.elements[0]=2*e.near/(l-o),Is.elements[8]=(l+o)/(l-o),this.cameraR.projectionMatrix.copy(Is)}this.cameraL.matrix.copy(t.matrixWorld).multiply(Im),this.cameraL.matrixWorldNeedsUpdate=!0,this.cameraR.matrix.copy(t.matrixWorld).multiply(Rm),this.cameraR.matrixWorldNeedsUpdate=!0}},Lr=-90,Nr=1,ll=class extends fe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Le(Lr,Nr,t,e);i.layers=this.layers,this.add(i);let r=new Le(Lr,Nr,t,e);r.layers=this.layers,this.add(r);let a=new Le(Lr,Nr,t,e);a.layers=this.layers,this.add(a);let o=new Le(Lr,Nr,t,e);o.layers=this.layers,this.add(o);let l=new Le(Lr,Nr,t,e);l.layers=this.layers,this.add(l);let c=new Le(Lr,Nr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Sn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ts)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let M=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=M,t.setRenderTarget(n,5,i),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},cl=class extends Le{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},ul=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=c_.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};Ps=new k,Uf=new Ne,u_=new k,Ls=new k,Ns=new k,Uu=class extends fe{constructor(){super(),this.type="AudioListener",this.context=ma.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._timer=new ul}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(t){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=t,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}updateMatrixWorld(t){super.updateMatrixWorld(t),this._timer.update();let e=this.context.listener;if(this.timeDelta=this._timer.getDelta(),this.matrixWorld.decompose(Ps,Uf,u_),Ls.set(0,0,-1).applyQuaternion(Uf),Ns.set(0,1,0).applyQuaternion(Uf),e.positionX){let n=this.context.currentTime+this.timeDelta;e.positionX.linearRampToValueAtTime(Ps.x,n),e.positionY.linearRampToValueAtTime(Ps.y,n),e.positionZ.linearRampToValueAtTime(Ps.z,n),e.forwardX.linearRampToValueAtTime(Ls.x,n),e.forwardY.linearRampToValueAtTime(Ls.y,n),e.forwardZ.linearRampToValueAtTime(Ls.z,n),e.upX.linearRampToValueAtTime(Ns.x,n),e.upY.linearRampToValueAtTime(Ns.y,n),e.upZ.linearRampToValueAtTime(Ns.z,n)}else e.setPosition(Ps.x,Ps.y,Ps.z),e.setOrientation(Ls.x,Ls.y,Ls.z,Ns.x,Ns.y,Ns.z)}},hl=class extends fe{constructor(t){super(),this.type="Audio",this.listener=t,this.context=t.context,this.gain=this.context.createGain(),this.gain.connect(t.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(t){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=t,this.connect(),this}setMediaElementSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(t),this.connect(),this}setMediaStreamSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(t),this.connect(),this}setBuffer(t){return this.buffer=t,this.sourceType="buffer",this.autoplay&&this.play(),this}play(t=0){if(this.isPlaying===!0){Bt("Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){Bt("Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+t;let e=this.context.createBufferSource();return e.buffer=this.buffer,e.loop=this.loop,e.loopStart=this.loopStart,e.loopEnd=this.loopEnd,e.onended=this.onEnded.bind(this),e.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=e,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){Bt("Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(t=0){if(this.hasPlaybackControl===!1){Bt("Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+t),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].connect(this.filters[t]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].disconnect(this.filters[t]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(t){return t||(t=[]),this._connected===!0?(this.disconnect(),this.filters=t.slice(),this.connect()):this.filters=t.slice(),this}setDetune(t){return this.detune=t,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(t){return this.setFilters(t?[t]:[])}setPlaybackRate(t){if(this.hasPlaybackControl===!1){Bt("Audio: this Audio has no playback control.");return}return this.playbackRate=t,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(Bt("Audio: this Audio has no playback control."),!1):this.loop}setLoop(t){if(this.hasPlaybackControl===!1){Bt("Audio: this Audio has no playback control.");return}return this.loop=t,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(t){return this.loopStart=t,this}setLoopEnd(t){return this.loopEnd=t,this}getVolume(){return this.gain.gain.value}setVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}copy(t,e){return super.copy(t,e),t.sourceType!=="buffer"?(Bt("Audio: Audio source type cannot be copied."),this):(this.autoplay=t.autoplay,this.buffer=t.buffer,this.detune=t.detune,this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this.offset=t.offset,this.duration=t.duration,this.playbackRate=t.playbackRate,this.hasPlaybackControl=t.hasPlaybackControl,this.sourceType=t.sourceType,this.filters=t.filters.slice(),this)}clone(t){return new this.constructor(this.listener).copy(this,t)}},Ds=new k,Pm=new Ne,h_=new k,Us=new k,Fu=class extends hl{constructor(t){super(t),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(t){return this.panner.refDistance=t,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(t){return this.panner.rolloffFactor=t,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(t){return this.panner.distanceModel=t,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(t){return this.panner.maxDistance=t,this}setDirectionalCone(t,e,n){return this.panner.coneInnerAngle=t,this.panner.coneOuterAngle=e,this.panner.coneOuterGain=n,this}updateMatrixWorld(t){if(super.updateMatrixWorld(t),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(Ds,Pm,h_),Us.set(0,0,1).applyQuaternion(Pm);let e=this.panner;if(e.positionX){let n=this.context.currentTime+this.listener.timeDelta;e.positionX.linearRampToValueAtTime(Ds.x,n),e.positionY.linearRampToValueAtTime(Ds.y,n),e.positionZ.linearRampToValueAtTime(Ds.z,n),e.orientationX.linearRampToValueAtTime(Us.x,n),e.orientationY.linearRampToValueAtTime(Us.y,n),e.orientationZ.linearRampToValueAtTime(Us.z,n)}else e.setPosition(Ds.x,Ds.y,Ds.z),e.setOrientation(Us.x,Us.y,Us.z)}},Ou=class{constructor(t,e=2048){this.analyser=t.context.createAnalyser(),this.analyser.fftSize=e,this.data=new Uint8Array(this.analyser.frequencyBinCount),t.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let t=0,e=this.getFrequencyData();for(let n=0;n<e.length;n++)t+=e[n];return t/e.length}},fl=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,r,a;switch(e){case"quaternion":i=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,r=t*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[r+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,r,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-r,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let r=n,a=i;r!==a;++r)e[r]=e[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,r){if(i>=.5)for(let a=0;a!==r;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){Ne.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,r){let a=this._workIndex*r;Ne.multiplyQuaternionsFlat(t,a,t,e,t,n),Ne.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,r){let a=1-i;for(let o=0;o!==r;++o){let l=e+o;t[l]=t[l]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,r){for(let a=0;a!==r;++a){let o=e+a;t[o]=t[o]+t[n+a]*i}}},kd="\\[\\]\\.:\\/",f_=new RegExp("["+kd+"]","g"),Vd="[^"+kd+"]",d_="[^"+kd.replace("\\.","")+"]",p_=/((?:WC+[\/:])*)/.source.replace("WC",Vd),m_=/(WCOD+)?/.source.replace("WCOD",d_),g_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Vd),x_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Vd),v_=new RegExp("^"+p_+m_+g_+x_+"$"),__=["material","materials","bones","map"],Zf=class{constructor(t,e,n){let i=n||_e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},_e=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(f_,"")}static parseTrackName(t){let e=v_.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);__.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Bt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Zt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_e.Composite=Zf;_e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_e.prototype.GetterByBindingType=[_e.prototype._getValue_direct,_e.prototype._getValue_array,_e.prototype._getValue_arrayElement,_e.prototype._getValue_toArray];_e.prototype.SetterByBindingTypeAndVersioning=[[_e.prototype._setValue_direct,_e.prototype._setValue_direct_setNeedsUpdate,_e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_array,_e.prototype._setValue_array_setNeedsUpdate,_e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_arrayElement,_e.prototype._setValue_arrayElement_setNeedsUpdate,_e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_fromArray,_e.prototype._setValue_fromArray_setNeedsUpdate,_e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];zu=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=Ln(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let t={};this._indicesByUUID=t;for(let n=0,i=arguments.length;n!==i;++n)t[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let e=this;this.stats={objects:{get total(){return e._objects.length},get inUse(){return this.total-e.nCachedObjects_}},get bindingsPerObject(){return e._bindings.length}}}add(){let t=this._objects,e=this._indicesByUUID,n=this._paths,i=this._parsedPaths,r=this._bindings,a=r.length,o,l=t.length,c=this.nCachedObjects_;for(let h=0,f=arguments.length;h!==f;++h){let u=arguments[h],d=u.uuid,m=e[d];if(m===void 0){m=l++,e[d]=m,t.push(u);for(let M=0,p=a;M!==p;++M)r[M].push(new _e(u,n[M],i[M]))}else if(m<c){o=t[m];let M=--c,p=t[M];e[p.uuid]=m,t[m]=p,e[d]=M,t[M]=u;for(let g=0,_=a;g!==_;++g){let S=r[g],v=S[M],A=S[m];S[m]=v,A===void 0&&(A=new _e(u,n[g],i[g])),S[M]=A}}else t[m]!==o&&Zt("AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=c}remove(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let l=arguments[a],c=l.uuid,h=e[c];if(h!==void 0&&h>=r){let f=r++,u=t[f];e[u.uuid]=h,t[h]=u,e[c]=f,t[f]=l;for(let d=0,m=i;d!==m;++d){let M=n[d],p=M[f],g=M[h];M[h]=p,M[f]=g}}}this.nCachedObjects_=r}uncache(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_,a=t.length;for(let o=0,l=arguments.length;o!==l;++o){let c=arguments[o],h=c.uuid,f=e[h];if(f!==void 0)if(delete e[h],f<r){let u=--r,d=t[u],m=--a,M=t[m];f!==u&&(e[d.uuid]=f),t[f]=d,u!==m&&(e[M.uuid]=u),t[u]=M,t.pop();for(let p=0,g=i;p!==g;++p){let _=n[p],S=_[u],v=_[m];_[f]=S,_[u]=v,_.pop()}}else{let u=--a,d=t[u];f!==u&&(e[d.uuid]=f),t[f]=d,t.pop();for(let m=0,M=i;m!==M;++m){let p=n[m];p[f]=p[u],p.pop()}}}this.nCachedObjects_=r}subscribe_(t,e){let n=this._bindingsIndicesByPath,i=n[t],r=this._bindings;if(i!==void 0)return r[i];let a=this._paths,o=this._parsedPaths,l=this._objects,c=l.length,h=this.nCachedObjects_,f=new Array(c);i=r.length,n[t]=i,a.push(t),o.push(e),r.push(f);for(let u=h,d=l.length;u!==d;++u){let m=l[u];f[u]=new _e(m,t,e)}return f}unsubscribe_(t){let e=this._bindingsIndicesByPath,n=e[t];if(n!==void 0){let i=this._paths,r=this._parsedPaths,a=this._bindings,o=a.length-1,l=a[o],c=i[o];e[c]=n,a[n]=l,a.pop(),r[n]=r[o],r.pop(),i[n]=i[o],i.pop()}}},dl=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let r=e.tracks,a=r.length,o=new Array(a),l={endingStart:$i,endingEnd:$i};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Sd,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,r=t._clip.duration,a=r/i,o=i/r;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,r=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let r=this._startTime;if(r!==null){let l=(t-r)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Nh:for(let h=0,f=l.length;h!==f;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case jl:default:for(let h=0,f=l.length;h!==f;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,r=this._loopCount,a=n===Ed;if(t===0)return r===-1?i:a&&(r&1)===1?e-i:i;if(n===bd){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(r===-1&&(t>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=i;if(a&&(r&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings;n?(i.endingStart=Ki,i.endingEnd=Ki):(t?i.endingStart=this.zeroSlopeAtStart?Ki:$i:i.endingStart=kr,e?i.endingEnd=this.zeroSlopeAtEnd?Ki:$i:i.endingEnd=kr)}_scheduleFading(t,e,n){let i=this._mixer,r=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=e,o[1]=r+t,l[1]=n,this}},y_=new Float32Array(1),Bu=class extends En{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,r=i.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let f=0;f!==r;++f){let u=i[f],d=u.name,m=h[d];if(m!==void 0)++m.referenceCount,a[f]=m;else{if(m=a[f],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,d));continue}let M=e&&e._propertyBindings[f].binding.parsedPath;m=new fl(_e.create(n,d,M),u.ValueTypeName,u.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,d),a[f]=m}o[f].resultBuffer=m.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,r=this._actionsByClip[i];this._bindAction(t,r&&r.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,r=this._actionsByClip,a=r[e];if(a===void 0)a={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,r[e]=a;else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot[n]=t}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let r=t._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let f=o.actionByRoot,u=(t._localRoot||this._root).uuid;delete f[u],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,r=this._bindings,a=i[e];a===void 0&&(a={},i[e]=a),a[n]=t,t._cacheIndex=r.length,r.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[i],l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),delete o[r],Object.keys(o).length===0&&delete a[i]}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new la(new Float32Array(2),new Float32Array(2),1,y_),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,r=e[i];t.__cacheIndex=i,e[i]=t,r.__cacheIndex=n,e[n]=r}clipAction(t,e,n){let i=e||this._root,r=i.uuid,a=typeof t=="string"?fs.findByName(i,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip[o],c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=jl),l!==void 0){let f=l.actionByRoot[r];if(f!==void 0&&f.blendMode===n)return f;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new dl(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(t,e){let n=e||this._root,i=n.uuid,r=typeof t=="string"?fs.findByName(n,t):t,a=r?r.uuid:t,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,r=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,f=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,f._cacheIndex=h,e[h]=f,e.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a in n){let o=n[a].actionByRoot,l=o[e];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,r=i[e];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},ku=class extends Wr{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isRenderTarget3D=!0,this.depth=n;for(let r=0;r<this.textures.length;r++){let a=new ks(null,t,e,n);a.isRenderTargetTexture=!0,a.renderTarget=this,this.textures[r]=a}this._setTextureOptions(i)}},Vu=class s{constructor(t){this.value=t}clone(){return new s(this.value.clone===void 0?this.value:this.value.clone())}},M_=0,Hu=class extends En{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:M_++}),this.name="",this.usage=ec,this.uniforms=[]}add(t){return this.uniforms.push(t),this}remove(t){let e=this.uniforms.indexOf(t);return e!==-1&&this.uniforms.splice(e,1),this}setName(t){return this.name=t,this}setUsage(t){return this.usage=t,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(t){this.name=t.name,this.usage=t.usage;let e=t.uniforms;this.uniforms.length=0;for(let n=0,i=e.length;n<i;n++){let r=Array.isArray(e[n])?e[n]:[e[n]];for(let a=0;a<r.length;a++)this.uniforms.push(r[a].clone())}return this}clone(){return new this.constructor().copy(this)}},Gu=class extends Gs{constructor(t,e,n=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){let e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){let e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}},Wu=class{constructor(t,e,n,i,r,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=t,this.type=e,this.itemSize=n,this.elementSize=i,this.count=r,this.normalized=a,this.version=0}set needsUpdate(t){t===!0&&this.version++}setBuffer(t){return this.buffer=t,this}setType(t,e){return this.type=t,this.elementSize=e,this}setItemSize(t){return this.itemSize=t,this}setCount(t){return this.count=t,this}},Lm=new ee,Xu=class{constructor(t,e,n=0,i=1/0){this.ray=new Ri(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Vs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Zt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Lm.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Lm),this}intersectObject(t,e=!0,n=[]){return $f(t,this,n,e),n.sort(Nm),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)$f(t[i],this,n,e);return n.sort(Nm),n}};qu=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Bt("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=performance.now();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}},Yu=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=ne(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ne(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},Ju=class{constructor(t=1,e=0,n=0){this.radius=t,this.theta=e,this.y=n}set(t,e,n){return this.radius=t,this.theta=e,this.y=n,this}copy(t){return this.radius=t.radius,this.theta=t.theta,this.y=t.y,this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+n*n),this.theta=Math.atan2(t,n),this.y=e,this}clone(){return new this.constructor().copy(this)}},qd=class qd{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};qd.prototype.isMatrix2=!0;Zu=qd,Dm=new Ct,pl=class{constructor(t=new Ct(1/0,1/0),e=new Ct(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Dm.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Dm).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Um=new k,eu=new k,Dr=new k,Ur=new k,Ff=new k,b_=new k,S_=new k,$u=class{constructor(t=new k,e=new k){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Um.subVectors(t,this.start),eu.subVectors(this.end,this.start);let n=eu.dot(eu);if(n===0)return 0;let r=eu.dot(Um)/n;return e&&(r=ne(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}distanceSqToLine3(t,e=b_,n=S_){let i=10000000000000001e-32,r,a,o=this.start,l=t.start,c=this.end,h=t.end;Dr.subVectors(c,o),Ur.subVectors(h,l),Ff.subVectors(o,l);let f=Dr.dot(Dr),u=Ur.dot(Ur),d=Ur.dot(Ff);if(f<=i&&u<=i)return e.copy(o),n.copy(l),e.sub(n),e.dot(e);if(f<=i)r=0,a=d/u,a=ne(a,0,1);else{let m=Dr.dot(Ff);if(u<=i)a=0,r=ne(-m/f,0,1);else{let M=Dr.dot(Ur),p=f*u-M*M;p!==0?r=ne((M*d-m*u)/p,0,1):r=0,a=(M*r+d)/u,a<0?(a=0,r=ne(-m/f,0,1)):a>1&&(a=1,r=ne((M-m)/f,0,1))}}return e.copy(o).addScaledVector(Dr,r),n.copy(l).addScaledVector(Ur,a),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},Fm=new k,Ku=class extends fe{constructor(t,e){super(),this.light=t,this.matrixAutoUpdate=!1,this.color=e,this.type="SpotLightHelper";let n=new Kt,i=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,l=32;a<l;a++,o++){let c=a/l*Math.PI*2,h=o/l*Math.PI*2;i.push(Math.cos(c),Math.sin(c),1,Math.cos(h),Math.sin(h),1)}n.setAttribute("position",new Gt(i,3));let r=new je({fog:!1,toneMapped:!1});this.cone=new Nn(n,r),this.add(this.cone),this.update()}dispose(){super.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorldNeedsUpdate=!0;let t=this.light.distance?this.light.distance:1e3,e=t*Math.tan(this.light.angle);this.cone.scale.set(e,e,t),Fm.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(Fm),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},Zi=new k,nu=new ee,Of=new ee,ju=class extends Nn{constructor(t){let e=K0(t),n=new Kt,i=[],r=[];for(let c=0;c<e.length;c++){let h=e[c];h.parent&&h.parent.isBone&&(i.push(0,0,0),i.push(0,0,0),r.push(0,0,0),r.push(0,0,0))}n.setAttribute("position",new Gt(i,3)),n.setAttribute("color",new Gt(r,3));let a=new je({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=t,this.bones=e,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1;let o=new kt(255),l=new kt(65280);this.setColors(o,l)}updateMatrixWorld(t){let e=this.bones,n=this.geometry,i=n.getAttribute("position");Of.copy(this.root.matrixWorld).invert();for(let r=0,a=0;r<e.length;r++){let o=e[r];o.parent&&o.parent.isBone&&(nu.multiplyMatrices(Of,o.matrixWorld),Zi.setFromMatrixPosition(nu),i.setXYZ(a,Zi.x,Zi.y,Zi.z),nu.multiplyMatrices(Of,o.parent.matrixWorld),Zi.setFromMatrixPosition(nu),i.setXYZ(a+1,Zi.x,Zi.y,Zi.z),a+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(t)}setColors(t,e){let i=this.geometry.getAttribute("color");for(let r=0;r<i.count;r+=2)i.setXYZ(r,t.r,t.g,t.b),i.setXYZ(r+1,e.r,e.g,e.b);return i.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};Qu=class extends ue{constructor(t,e,n){let i=new us(e,4,2),r=new ln({wireframe:!0,fog:!1,toneMapped:!1});super(i,r),this.light=t,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},E_=new k,Om=new kt,zm=new kt,th=class extends fe{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";let i=new sa(e);i.rotateY(Math.PI*.5),this.material=new ln({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let r=i.getAttribute("position"),a=new Float32Array(r.count*3);i.setAttribute("color",new Qt(a,3)),this.add(new ue(i,this.material)),this.update()}dispose(){super.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let t=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let e=t.geometry.getAttribute("color");Om.copy(this.light.color),zm.copy(this.light.groundColor);for(let n=0,i=e.count;n<i;n++){let r=n<i/2?Om:zm;e.setXYZ(n,r.r,r.g,r.b)}e.needsUpdate=!0}this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),t.lookAt(E_.setFromMatrixPosition(this.light.matrixWorld).negate())}},eh=class extends Nn{constructor(t=10,e=10,n=4473924,i=8947848){n=new kt(n),i=new kt(i);let r=e/2,a=t/e,o=t/2,l=[],c=[];for(let u=0,d=0,m=-o;u<=e;u++,m+=a){l.push(-o,0,m,o,0,m),l.push(m,0,-o,m,0,o);let M=u===r?n:i;M.toArray(c,d),d+=3,M.toArray(c,d),d+=3,M.toArray(c,d),d+=3,M.toArray(c,d),d+=3}let h=new Kt;h.setAttribute("position",new Gt(l,3)),h.setAttribute("color",new Gt(c,3));let f=new je({vertexColors:!0,toneMapped:!1});super(h,f),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},nh=class extends Nn{constructor(t=10,e=16,n=8,i=64,r=4473924,a=8947848){r=new kt(r),a=new kt(a);let o=[],l=[];if(e>1)for(let f=0;f<e;f++){let u=f/e*(Math.PI*2),d=Math.sin(u)*t,m=Math.cos(u)*t;o.push(0,0,0),o.push(d,0,m);let M=f&1?r:a;l.push(M.r,M.g,M.b),l.push(M.r,M.g,M.b)}for(let f=0;f<n;f++){let u=f&1?r:a,d=t-t/n*f;for(let m=0;m<i;m++){let M=m/i*(Math.PI*2),p=Math.sin(M)*d,g=Math.cos(M)*d;o.push(p,0,g),l.push(u.r,u.g,u.b),M=(m+1)/i*(Math.PI*2),p=Math.sin(M)*d,g=Math.cos(M)*d,o.push(p,0,g),l.push(u.r,u.g,u.b)}}let c=new Kt;c.setAttribute("position",new Gt(o,3)),c.setAttribute("color",new Gt(l,3));let h=new je({vertexColors:!0,toneMapped:!1});super(c,h),this.type="PolarGridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Bm=new k,iu=new k,km=new k,ih=class extends fe{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",e===void 0&&(e=1);let i=new Kt;i.setAttribute("position",new Gt([-e,e,0,e,e,0,e,-e,0,-e,-e,0,-e,e,0],3));let r=new je({fog:!1,toneMapped:!1});this.lightPlane=new ti(i,r),this.add(this.lightPlane),i=new Kt,i.setAttribute("position",new Gt([0,0,0,0,0,1],3)),this.targetLine=new ti(i,r),this.add(this.targetLine),this.update()}dispose(){super.dispose(),this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),Bm.setFromMatrixPosition(this.light.matrixWorld),iu.setFromMatrixPosition(this.light.target.matrixWorld),km.subVectors(iu,Bm),this.lightPlane.lookAt(iu),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(iu),this.targetLine.scale.z=km.length()}},su=new k,Ie=new Di,sh=class extends Nn{constructor(t){let e=new Kt,n=new je({color:16777215,vertexColors:!0,toneMapped:!1}),i=[],r=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(m,M){l(m),l(M)}function l(m){i.push(0,0,0),r.push(0,0,0),a[m]===void 0&&(a[m]=[]),a[m].push(i.length/3-1)}e.setAttribute("position",new Gt(i,3)),e.setAttribute("color",new Gt(r,3)),super(e,n),this.type="CameraHelper",this.camera=t,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let c=new kt(16755200),h=new kt(16711680),f=new kt(43775),u=new kt(16777215),d=new kt(3355443);this.setColors(c,h,f,u,d)}setColors(t,e,n,i,r){let o=this.geometry.getAttribute("color");return o.setXYZ(0,t.r,t.g,t.b),o.setXYZ(1,t.r,t.g,t.b),o.setXYZ(2,t.r,t.g,t.b),o.setXYZ(3,t.r,t.g,t.b),o.setXYZ(4,t.r,t.g,t.b),o.setXYZ(5,t.r,t.g,t.b),o.setXYZ(6,t.r,t.g,t.b),o.setXYZ(7,t.r,t.g,t.b),o.setXYZ(8,t.r,t.g,t.b),o.setXYZ(9,t.r,t.g,t.b),o.setXYZ(10,t.r,t.g,t.b),o.setXYZ(11,t.r,t.g,t.b),o.setXYZ(12,t.r,t.g,t.b),o.setXYZ(13,t.r,t.g,t.b),o.setXYZ(14,t.r,t.g,t.b),o.setXYZ(15,t.r,t.g,t.b),o.setXYZ(16,t.r,t.g,t.b),o.setXYZ(17,t.r,t.g,t.b),o.setXYZ(18,t.r,t.g,t.b),o.setXYZ(19,t.r,t.g,t.b),o.setXYZ(20,t.r,t.g,t.b),o.setXYZ(21,t.r,t.g,t.b),o.setXYZ(22,t.r,t.g,t.b),o.setXYZ(23,t.r,t.g,t.b),o.setXYZ(24,e.r,e.g,e.b),o.setXYZ(25,e.r,e.g,e.b),o.setXYZ(26,e.r,e.g,e.b),o.setXYZ(27,e.r,e.g,e.b),o.setXYZ(28,e.r,e.g,e.b),o.setXYZ(29,e.r,e.g,e.b),o.setXYZ(30,e.r,e.g,e.b),o.setXYZ(31,e.r,e.g,e.b),o.setXYZ(32,n.r,n.g,n.b),o.setXYZ(33,n.r,n.g,n.b),o.setXYZ(34,n.r,n.g,n.b),o.setXYZ(35,n.r,n.g,n.b),o.setXYZ(36,n.r,n.g,n.b),o.setXYZ(37,n.r,n.g,n.b),o.setXYZ(38,i.r,i.g,i.b),o.setXYZ(39,i.r,i.g,i.b),o.setXYZ(40,r.r,r.g,r.b),o.setXYZ(41,r.r,r.g,r.b),o.setXYZ(42,r.r,r.g,r.b),o.setXYZ(43,r.r,r.g,r.b),o.setXYZ(44,r.r,r.g,r.b),o.setXYZ(45,r.r,r.g,r.b),o.setXYZ(46,r.r,r.g,r.b),o.setXYZ(47,r.r,r.g,r.b),o.setXYZ(48,r.r,r.g,r.b),o.setXYZ(49,r.r,r.g,r.b),o.needsUpdate=!0,this}update(){let t=this.geometry,e=this.pointMap,n=1,i=1,r,a;if(Ie.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)r=1,a=0;else if(this.camera.coordinateSystem===Sn)r=-1,a=1;else if(this.camera.coordinateSystem===ts)r=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);Fe("c",e,t,Ie,0,0,r),Fe("t",e,t,Ie,0,0,a),Fe("n1",e,t,Ie,-n,-i,r),Fe("n2",e,t,Ie,n,-i,r),Fe("n3",e,t,Ie,-n,i,r),Fe("n4",e,t,Ie,n,i,r),Fe("f1",e,t,Ie,-n,-i,a),Fe("f2",e,t,Ie,n,-i,a),Fe("f3",e,t,Ie,-n,i,a),Fe("f4",e,t,Ie,n,i,a),Fe("u1",e,t,Ie,n*.7,i*1.1,r),Fe("u2",e,t,Ie,-n*.7,i*1.1,r),Fe("u3",e,t,Ie,0,i*2,r),Fe("cf1",e,t,Ie,-n,0,a),Fe("cf2",e,t,Ie,n,0,a),Fe("cf3",e,t,Ie,0,-i,a),Fe("cf4",e,t,Ie,0,i,a),Fe("cn1",e,t,Ie,-n,0,r),Fe("cn2",e,t,Ie,n,0,r),Fe("cn3",e,t,Ie,0,-i,r),Fe("cn4",e,t,Ie,0,i,r),t.getAttribute("position").needsUpdate=!0}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};ru=new Xe,rh=class extends Nn{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=new Float32Array(24),r=new Kt;r.setIndex(new Qt(n,1)),r.setAttribute("position",new Qt(i,3)),super(r,new je({color:e,toneMapped:!1})),this.object=t,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&ru.setFromObject(this.object),ru.isEmpty())return;let t=ru.min,e=ru.max,n=this.geometry.attributes.position,i=n.array;i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=t.x,i[4]=e.y,i[5]=e.z,i[6]=t.x,i[7]=t.y,i[8]=e.z,i[9]=e.x,i[10]=t.y,i[11]=e.z,i[12]=e.x,i[13]=e.y,i[14]=t.z,i[15]=t.x,i[16]=e.y,i[17]=t.z,i[18]=t.x,i[19]=t.y,i[20]=t.z,i[21]=e.x,i[22]=t.y,i[23]=t.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(t){return this.object=t,this.update(),this}copy(t,e){return super.copy(t,e),this.object=t.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},ah=class extends Nn{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],r=new Kt;r.setIndex(new Qt(n,1)),r.setAttribute("position",new Gt(i,3)),super(r,new je({color:e,toneMapped:!1})),this.box=t,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(t){let e=this.box;e.isEmpty()||(e.getCenter(this.position),e.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(t))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},oh=class extends ti{constructor(t,e=1,n=16776960){let i=n,r=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new Kt;a.setAttribute("position",new Gt(r,3)),a.computeBoundingSphere(),super(a,new je({color:i,toneMapped:!1})),this.type="PlaneHelper",this.plane=t,this.size=e;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],l=new Kt;l.setAttribute("position",new Gt(o,3)),l.computeBoundingSphere(),this.add(new ue(l,new ln({color:i,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(t){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(t)}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},Vm=new k,lh=class extends fe{constructor(t=new k(0,0,1),e=new k(0,0,0),n=1,i=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",au===void 0&&(au=new Kt,au.setAttribute("position",new Gt([0,0,0,0,1,0],3)),zf=new Kr(.5,1,5,1),zf.translate(0,-.5,0)),this.position.copy(e),this.line=new ti(au,new je({color:i,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new ue(zf,new ln({color:i,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{Vm.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(Vm,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},ch=class extends Nn{constructor(t=1){let e=[0,0,0,t,0,0,0,0,0,0,t,0,0,0,0,0,0,t],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],i=new Kt;i.setAttribute("position",new Gt(e,3)),i.setAttribute("color",new Gt(n,3));let r=new je({vertexColors:!0,toneMapped:!1});super(i,r),this.type="AxesHelper"}setColors(t,e,n){let i=new kt,r=this.geometry.attributes.color.array;return i.set(t),i.toArray(r,0),i.toArray(r,3),i.set(e),i.toArray(r,6),i.toArray(r,9),i.set(n),i.toArray(r,12),i.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},uh=class{constructor(){this.type="ShapePath",this.color=new kt,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new ls,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,i){return this.currentPath.quadraticCurveTo(t,e,n,i),this}bezierCurveTo(t,e,n,i,r,a){return this.currentPath.bezierCurveTo(t,e,n,i,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(l,c){let h=!1,f=c.length;for(let u=0,d=f-1;u<f;d=u++){let m=c[u],M=c[d];m.y>l.y!=M.y>l.y&&l.x<(M.x-m.x)*(l.y-m.y)/(M.y-m.y)+m.x&&(h=!h)}return h}function e(l,c){let h=c.getCenter(new Ct);if(t(h,l))return h;let f=h.y,u=[],d=l.length;for(let m=0;m<d;m++){let M=l[m],p=l[(m+1)%d];if(M.y>f!=p.y>f){let g=M.x+(f-M.y)*(p.x-M.x)/(p.y-M.y);u.push(g)}}return u.length>1&&(u.sort((m,M)=>m-M),h.x=(u[0]+u[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(Bt('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let i=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=Vn.area(c);if(h===0)continue;let f=new pl;for(let u=0;u<c.length;u++)f.expandByPoint(c[u]);r.push({subPath:l,points:c,boundingBox:f,interiorPoint:e(c,f),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let f=l-1;f>=0;f--){let u=r[f];if(u.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,u.points)){c.container=u.exclude?u.container:u,h=u.winding,c.winding+=h;break}}i(c.winding)===i(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new cs;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new ls;h.curves=l.subPath.curves,c.holes.push(h)}return a}},hh=class extends En{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};fh=class{static contain(t,e){return T_(t,e)}static cover(t,e){return w_(t,e)}static fill(t){return A_(t)}static getByteLength(t,e,n,i){return Uh(t,e,n,i)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Bt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186")});var ki={};Px(ki,{ACESFilmicToneMapping:()=>bh,AddEquation:()=>xs,AddOperation:()=>yd,AdditiveAnimationBlendMode:()=>Nh,AdditiveBlending:()=>gs,AgXToneMapping:()=>Eh,AlphaFormat:()=>Ph,AlwaysCompare:()=>Nd,AlwaysDepth:()=>io,AlwaysStencilFunc:()=>Ad,AmbientLight:()=>nl,AnimationAction:()=>dl,AnimationClip:()=>fs,AnimationLoader:()=>Au,AnimationMixer:()=>Bu,AnimationObjectGroup:()=>zu,AnimationUtils:()=>wu,ArcCurve:()=>Eo,ArrayCamera:()=>cl,ArrowHelper:()=>lh,AttachedBindMode:()=>ou,Audio:()=>hl,AudioAnalyser:()=>Ou,AudioContext:()=>ma,AudioListener:()=>Uu,AudioLoader:()=>Nu,AxesHelper:()=>ch,BackSide:()=>cn,BasicDepthPacking:()=>Td,BasicShadowMap:()=>Xm,BatchedMesh:()=>xo,BezierInterpolant:()=>jo,Bone:()=>is,BooleanKeyframeTrack:()=>di,Box2:()=>pl,Box3:()=>Xe,Box3Helper:()=>ah,BoxGeometry:()=>as,BoxHelper:()=>rh,BufferAttribute:()=>Qt,BufferGeometry:()=>Kt,BufferGeometryLoader:()=>ol,ByteType:()=>Ah,Cache:()=>jn,Camera:()=>Di,CameraHelper:()=>sh,CanvasTexture:()=>Ii,CapsuleGeometry:()=>Mo,CatmullRomCurve3:()=>To,CineonToneMapping:()=>Mh,CircleGeometry:()=>Js,ClampToEdgeWrapping:()=>mn,Clock:()=>qu,Color:()=>kt,ColorKeyframeTrack:()=>ca,ColorManagement:()=>le,Compatibility:()=>N0,CompressedArrayTexture:()=>bu,CompressedCubeTexture:()=>Su,CompressedTexture:()=>Ys,CompressedTextureLoader:()=>Cu,ConeGeometry:()=>Kr,ConstantAlphaFactor:()=>xd,ConstantColorFactor:()=>md,Controls:()=>hh,CubeCamera:()=>ll,CubeDepthTexture:()=>yo,CubeReflectionMapping:()=>ii,CubeRefractionMapping:()=>Oi,CubeTexture:()=>rs,CubeTextureLoader:()=>Ru,CubeUVReflectionMapping:()=>ir,CubicBezierCurve:()=>jr,CubicBezierCurve3:()=>wo,CubicInterpolant:()=>$o,CullFaceBack:()=>ph,CullFaceFront:()=>Qf,CullFaceFrontBack:()=>Wm,CullFaceNone:()=>jf,Curve:()=>Tn,CurvePath:()=>Co,CustomBlending:()=>ed,CustomToneMapping:()=>Sh,CylinderGeometry:()=>os,Cylindrical:()=>Ju,Data3DTexture:()=>ks,DataArrayTexture:()=>Bs,DataTexture:()=>qe,DataTextureLoader:()=>Iu,DataUtils:()=>Xr,DecrementStencilOp:()=>u0,DecrementWrapStencilOp:()=>f0,DefaultLoadingManager:()=>Bd,DepthFormat:()=>Qn,DepthStencilFormat:()=>zi,DepthTexture:()=>Pi,DetachedBindMode:()=>Md,DirectionalLight:()=>el,DirectionalLightHelper:()=>ih,DiscreteInterpolant:()=>Ko,DodecahedronGeometry:()=>bo,DoubleSide:()=>Dn,DstAlphaFactor:()=>ud,DstColorFactor:()=>fd,DynamicCopyUsage:()=>A0,DynamicDrawUsage:()=>M0,DynamicReadUsage:()=>E0,EdgesGeometry:()=>So,EllipseCurve:()=>Zs,EqualCompare:()=>Id,EqualDepth:()=>ro,EqualStencilFunc:()=>g0,EquirectangularReflectionMapping:()=>xa,EquirectangularRefractionMapping:()=>va,Euler:()=>on,EventDispatcher:()=>En,ExternalTexture:()=>$r,ExtrudeGeometry:()=>Lo,FileLoader:()=>Gn,Float16BufferAttribute:()=>xu,Float32BufferAttribute:()=>Gt,FloatType:()=>an,Fog:()=>fo,FogExp2:()=>ho,FramebufferTexture:()=>Mu,FrontSide:()=>Fi,Frustum:()=>fi,FrustumArray:()=>go,GLBufferAttribute:()=>Wu,GLSL1:()=>R0,GLSL3:()=>Dh,GreaterCompare:()=>Pd,GreaterDepth:()=>oo,GreaterEqualCompare:()=>tc,GreaterEqualDepth:()=>ao,GreaterEqualStencilFunc:()=>y0,GreaterStencilFunc:()=>v0,GridHelper:()=>eh,Group:()=>Pn,HTMLTexture:()=>Eu,HalfFloatType:()=>un,HemisphereLight:()=>tl,HemisphereLightHelper:()=>th,IcosahedronGeometry:()=>No,ImageBitmapLoader:()=>Lu,ImageLoader:()=>ds,ImageUtils:()=>uo,IncrementStencilOp:()=>c0,IncrementWrapStencilOp:()=>h0,InstancedBufferAttribute:()=>Hn,InstancedBufferGeometry:()=>al,InstancedInterleavedBuffer:()=>Gu,InstancedMesh:()=>ss,Int16BufferAttribute:()=>mu,Int32BufferAttribute:()=>gu,Int8BufferAttribute:()=>fu,IntType:()=>gl,InterleavedBuffer:()=>Gs,InterleavedBufferAttribute:()=>ns,Interpolant:()=>Ni,InterpolateBezier:()=>lu,InterpolateDiscrete:()=>Br,InterpolateLinear:()=>co,InterpolateSmooth:()=>$a,InterpolationSamplingMode:()=>L0,InterpolationSamplingType:()=>P0,InvertStencilOp:()=>d0,KeepStencilOp:()=>Ka,KeyframeTrack:()=>gn,LOD:()=>mo,LatheGeometry:()=>Do,Layers:()=>Vs,LessCompare:()=>Rd,LessDepth:()=>so,LessEqualCompare:()=>Ql,LessEqualDepth:()=>Os,LessEqualStencilFunc:()=>x0,LessStencilFunc:()=>m0,Light:()=>ei,LightProbe:()=>sl,LightShadow:()=>Qs,Line:()=>ti,Line3:()=>$u,LineBasicMaterial:()=>je,LineCurve:()=>Qr,LineCurve3:()=>Ao,LineDashedMaterial:()=>Zo,LineLoop:()=>vo,LineSegments:()=>Nn,LinearFilter:()=>ge,LinearInterpolant:()=>la,LinearMipMapLinearFilter:()=>$m,LinearMipMapNearestFilter:()=>Zm,LinearMipmapLinearFilter:()=>si,LinearMipmapNearestFilter:()=>_a,LinearSRGBColorSpace:()=>Qi,LinearToneMapping:()=>_h,LinearTransfer:()=>Vr,Loader:()=>tn,LoaderUtils:()=>pa,LoadingManager:()=>ha,LoopOnce:()=>bd,LoopPingPong:()=>Ed,LoopRepeat:()=>Sd,MOUSE:()=>Hm,Material:()=>Ge,MaterialBlending:()=>qm,MaterialLoader:()=>rl,MathUtils:()=>V0,Matrix2:()=>Zu,Matrix3:()=>se,Matrix4:()=>ee,MaxEquation:()=>rd,Mesh:()=>ue,MeshBasicMaterial:()=>ln,MeshDepthMaterial:()=>aa,MeshDistanceMaterial:()=>oa,MeshLambertMaterial:()=>Yo,MeshMatcapMaterial:()=>Jo,MeshNormalMaterial:()=>qo,MeshPhongMaterial:()=>Wo,MeshPhysicalMaterial:()=>Go,MeshStandardMaterial:()=>hs,MeshToonMaterial:()=>Xo,MinEquation:()=>sd,MirroredRepeatWrapping:()=>zr,MixOperation:()=>_d,MultiplyBlending:()=>gh,MultiplyOperation:()=>ga,NearestFilter:()=>Ce,NearestMipMapLinearFilter:()=>Jm,NearestMipMapNearestFilter:()=>Ym,NearestMipmapLinearFilter:()=>sr,NearestMipmapNearestFilter:()=>wh,NeutralToneMapping:()=>Th,NeverCompare:()=>Cd,NeverDepth:()=>no,NeverStencilFunc:()=>p0,NoBlending:()=>ni,NoColorSpace:()=>gi,NoNormalPacking:()=>s0,NoToneMapping:()=>An,NormalAnimationBlendMode:()=>jl,NormalBlending:()=>nr,NormalGAPacking:()=>a0,NormalRGPacking:()=>r0,NotEqualCompare:()=>Ld,NotEqualDepth:()=>lo,NotEqualStencilFunc:()=>_0,NumberKeyframeTrack:()=>Ks,Object3D:()=>fe,ObjectLoader:()=>Pu,ObjectSpaceNormalMap:()=>wd,OctahedronGeometry:()=>sa,OneFactor:()=>od,OneMinusConstantAlphaFactor:()=>vd,OneMinusConstantColorFactor:()=>gd,OneMinusDstAlphaFactor:()=>hd,OneMinusDstColorFactor:()=>dd,OneMinusSrcAlphaFactor:()=>vh,OneMinusSrcColorFactor:()=>cd,OrthographicCamera:()=>ps,PCFShadowMap:()=>ms,PCFSoftShadowMap:()=>td,PMREMGenerator:()=>rc,Path:()=>ls,PerspectiveCamera:()=>Le,Plane:()=>Bn,PlaneGeometry:()=>wn,PlaneHelper:()=>oh,PointLight:()=>Ui,PointLightHelper:()=>Qu,Points:()=>qs,PointsMaterial:()=>Zr,PolarGridHelper:()=>nh,PolyhedronGeometry:()=>Li,PositionalAudio:()=>Fu,PropertyBinding:()=>_e,PropertyMixer:()=>fl,QuadraticBezierCurve:()=>ta,QuadraticBezierCurve3:()=>ea,Quaternion:()=>Ne,QuaternionKeyframeTrack:()=>js,QuaternionLinearInterpolant:()=>Qo,R11_EAC_Format:()=>Rl,RED_GREEN_RGTC2_Format:()=>wa,RED_RGTC1_Format:()=>Zl,REVISION:()=>Kf,RG11_EAC_Format:()=>Ta,RGBADepthPacking:()=>e0,RGBAFormat:()=>Ke,RGBAIntegerFormat:()=>Ml,RGBA_ASTC_10x10_Format:()=>Gl,RGBA_ASTC_10x5_Format:()=>kl,RGBA_ASTC_10x6_Format:()=>Vl,RGBA_ASTC_10x8_Format:()=>Hl,RGBA_ASTC_12x10_Format:()=>Wl,RGBA_ASTC_12x12_Format:()=>Xl,RGBA_ASTC_4x4_Format:()=>Ll,RGBA_ASTC_5x4_Format:()=>Nl,RGBA_ASTC_5x5_Format:()=>Dl,RGBA_ASTC_6x5_Format:()=>Ul,RGBA_ASTC_6x6_Format:()=>Fl,RGBA_ASTC_8x5_Format:()=>Ol,RGBA_ASTC_8x6_Format:()=>zl,RGBA_ASTC_8x8_Format:()=>Bl,RGBA_BPTC_Format:()=>ql,RGBA_ETC2_EAC_Format:()=>Cl,RGBA_PVRTC_2BPPV1_Format:()=>Tl,RGBA_PVRTC_4BPPV1_Format:()=>El,RGBA_S3TC_DXT1_Format:()=>ba,RGBA_S3TC_DXT3_Format:()=>Sa,RGBA_S3TC_DXT5_Format:()=>Ea,RGBDepthPacking:()=>n0,RGBFormat:()=>Lh,RGBIntegerFormat:()=>Km,RGB_BPTC_SIGNED_Format:()=>Yl,RGB_BPTC_UNSIGNED_Format:()=>Jl,RGB_ETC1_Format:()=>wl,RGB_ETC2_Format:()=>Al,RGB_PVRTC_2BPPV1_Format:()=>Sl,RGB_PVRTC_4BPPV1_Format:()=>bl,RGB_S3TC_DXT1_Format:()=>Ma,RGDepthPacking:()=>i0,RGFormat:()=>Bi,RGIntegerFormat:()=>yl,RawShaderMaterial:()=>ra,Ray:()=>Ri,Raycaster:()=>Xu,RectAreaLight:()=>il,RedFormat:()=>_l,RedIntegerFormat:()=>ya,ReinhardToneMapping:()=>yh,RenderObjectRefreshType:()=>D0,RenderTarget:()=>Wr,RenderTarget3D:()=>ku,RepeatWrapping:()=>ji,ReplaceStencilOp:()=>l0,ReverseSubtractEquation:()=>id,RingGeometry:()=>Uo,SIGNED_R11_EAC_Format:()=>Il,SIGNED_RED_GREEN_RGTC2_Format:()=>Kl,SIGNED_RED_RGTC1_Format:()=>$l,SIGNED_RG11_EAC_Format:()=>Pl,SRGBColorSpace:()=>Pe,SRGBTransfer:()=>xe,Scene:()=>Ci,ShaderChunk:()=>ae,ShaderLib:()=>ri,ShaderMaterial:()=>Oe,ShadowMaterial:()=>Ho,Shape:()=>cs,ShapeGeometry:()=>Fo,ShapePath:()=>uh,ShapeUtils:()=>Vn,ShortType:()=>Ch,Skeleton:()=>Xs,SkeletonHelper:()=>ju,SkinnedMesh:()=>Ws,Source:()=>cu,Sphere:()=>Ve,SphereGeometry:()=>us,Spherical:()=>Yu,SphericalHarmonics3:()=>da,SplineCurve:()=>na,SpotLight:()=>tr,SpotLightHelper:()=>Ku,Sprite:()=>po,SpriteMaterial:()=>Jr,SrcAlphaFactor:()=>xh,SrcAlphaSaturateFactor:()=>pd,SrcColorFactor:()=>ld,StaticCopyUsage:()=>w0,StaticDrawUsage:()=>ec,StaticReadUsage:()=>S0,StereoCamera:()=>Du,StreamCopyUsage:()=>C0,StreamDrawUsage:()=>b0,StreamReadUsage:()=>T0,StringKeyframeTrack:()=>pi,SubtractEquation:()=>nd,SubtractiveBlending:()=>mh,TOUCH:()=>Gm,TangentSpaceNormalMap:()=>mi,TetrahedronGeometry:()=>Oo,Texture:()=>De,TextureLoader:()=>fa,TextureSource:()=>kn,TextureUtils:()=>fh,Timer:()=>ul,TimestampQuery:()=>I0,TorusGeometry:()=>zo,TorusKnotGeometry:()=>Bo,Triangle:()=>Kn,TriangleFanDrawMode:()=>t0,TriangleStripDrawMode:()=>Qm,TrianglesDrawMode:()=>jm,TubeGeometry:()=>ko,UVMapping:()=>ml,Uint16BufferAttribute:()=>qr,Uint32BufferAttribute:()=>Yr,Uint8BufferAttribute:()=>du,Uint8ClampedBufferAttribute:()=>pu,Uniform:()=>Vu,UniformsGroup:()=>Hu,UniformsLib:()=>Vt,UniformsUtils:()=>zd,UnsignedByteType:()=>xn,UnsignedInt101111Type:()=>Ih,UnsignedInt248Type:()=>ar,UnsignedInt5999Type:()=>Rh,UnsignedIntType:()=>Un,UnsignedShort4444Type:()=>xl,UnsignedShort5551Type:()=>vl,UnsignedShortType:()=>rr,VSMShadowMap:()=>er,Vector2:()=>Ct,Vector3:()=>k,Vector4:()=>he,VectorKeyframeTrack:()=>ua,VideoFrameTexture:()=>yu,VideoTexture:()=>_o,WebGL3DRenderTarget:()=>hu,WebGLArrayRenderTarget:()=>uu,WebGLCoordinateSystem:()=>Sn,WebGLCubeRenderTarget:()=>ac,WebGLRenderTarget:()=>He,WebGLRenderer:()=>oc,WebGLUtils:()=>Tg,WebGPUCoordinateSystem:()=>ts,WebXRController:()=>Hs,WireframeGeometry:()=>Vo,WrapAroundEnding:()=>kr,ZeroCurvatureEnding:()=>$i,ZeroFactor:()=>ad,ZeroSlopeEnding:()=>Ki,ZeroStencilOp:()=>o0,createCanvasElement:()=>Dd,error:()=>Zt,getConsoleFunction:()=>O0,log:()=>Gr,setConsoleFunction:()=>F0,warn:()=>Bt,warnOnce:()=>hi});function _g(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function R_(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,f=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let h=l.array,f=l.updateRanges;if(s.bindBuffer(c,o),f.length===0)s.bufferSubData(c,0,h);else{f.sort((d,m)=>d.start-m.start);let u=0;for(let d=1;d<f.length;d++){let m=f[u],M=f[d];M.start<=m.start+m.count+1?m.count=Math.max(m.count,M.start+M.count-m.start):(++u,f[u]=M)}f.length=u+1;for(let d=0,m=f.length;d<m;d++){let M=f[d];s.bufferSubData(c,M.start*h.BYTES_PER_ELEMENT,h,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}function hb(s,t,e,n,i,r){let a=new kt(0),o=i===!0?0:1,l,c,h=null,f=0,u=null;function d(_){let S=_.isScene===!0?_.background:null;if(S&&S.isTexture){let v=_.backgroundBlurriness>0;S=t.get(S,v)}return S}function m(_){let S=!1,v=d(_);v===null?p(a,o):v&&v.isColor&&(p(v,1),S=!0);let A=s.xr.getEnvironmentBlendMode();A==="additive"?e.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function M(_,S){let v=d(S);v&&(v.isCubeTexture||v.mapping===ir)?(c===void 0&&(c=new ue(new as(1,1,1),new Oe({name:"BackgroundCubeMaterial",uniforms:or(ri.backgroundCube.uniforms),vertexShader:ri.backgroundCube.vertexShader,fragmentShader:ri.backgroundCube.fragmentShader,side:cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,E,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ub.makeRotationFromEuler(S.backgroundRotation)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(yg),c.material.toneMapped=le.getTransfer(v.colorSpace)!==xe,(h!==v||f!==v.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=v,f=v.version,u=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new ue(new wn(2,2),new Oe({name:"BackgroundMaterial",uniforms:or(ri.background.uniforms),vertexShader:ri.background.vertexShader,fragmentShader:ri.background.fragmentShader,side:Fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=le.getTransfer(v.colorSpace)!==xe,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||f!==v.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=v,f=v.version,u=s.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function p(_,S){_.getRGB(Fh,Od(s)),e.buffers.color.setClear(Fh.r,Fh.g,Fh.b,S,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,S=1){a.set(_),o=S,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,p(a,o)},render:m,addToRenderList:M,dispose:g}}function fb(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,a=!1;function o(C,U,V,F,B){let G=!1,J=f(C,F,V,U);r!==J&&(r=J,c(r.object)),G=d(C,F,V,B),G&&m(C,F,V,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,v(C,U,V,F),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(C){return s.bindVertexArray(C)}function h(C){return s.deleteVertexArray(C)}function f(C,U,V,F){let B=F.wireframe===!0,G=n[U.id];G===void 0&&(G={},n[U.id]=G);let J=C.isInstancedMesh===!0?C.id:0,ct=G[J];ct===void 0&&(ct={},G[J]=ct);let j=ct[V.id];j===void 0&&(j={},ct[V.id]=j);let it=j[B];return it===void 0&&(it=u(l()),j[B]=it),it}function u(C){let U=[],V=[],F=[];for(let B=0;B<e;B++)U[B]=0,V[B]=0,F[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:V,attributeDivisors:F,object:C,attributes:{},index:null}}function d(C,U,V,F){let B=r.attributes,G=U.attributes,J=0,ct=V.getAttributes();for(let j in ct)if(ct[j].location>=0){let dt=B[j],Pt=G[j];if(Pt===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(Pt=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(Pt=C.instanceColor)),dt===void 0||dt.attribute!==Pt||Pt&&dt.data!==Pt.data)return!0;J++}return r.attributesNum!==J||r.index!==F}function m(C,U,V,F){let B={},G=U.attributes,J=0,ct=V.getAttributes();for(let j in ct)if(ct[j].location>=0){let dt=G[j];dt===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(dt=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(dt=C.instanceColor));let Pt={};Pt.attribute=dt,dt&&dt.data&&(Pt.data=dt.data),B[j]=Pt,J++}r.attributes=B,r.attributesNum=J,r.index=F}function M(){let C=r.newAttributes;for(let U=0,V=C.length;U<V;U++)C[U]=0}function p(C){g(C,0)}function g(C,U){let V=r.newAttributes,F=r.enabledAttributes,B=r.attributeDivisors;V[C]=1,F[C]===0&&(s.enableVertexAttribArray(C),F[C]=1),B[C]!==U&&(s.vertexAttribDivisor(C,U),B[C]=U)}function _(){let C=r.newAttributes,U=r.enabledAttributes;for(let V=0,F=U.length;V<F;V++)U[V]!==C[V]&&(s.disableVertexAttribArray(V),U[V]=0)}function S(C,U,V,F,B,G,J){J===!0?s.vertexAttribIPointer(C,U,V,B,G):s.vertexAttribPointer(C,U,V,F,B,G)}function v(C,U,V,F){M();let B=F.attributes,G=V.getAttributes(),J=U.defaultAttributeValues;for(let ct in G){let j=G[ct];if(j.location>=0){let it=B[ct];if(it===void 0&&(ct==="instanceMatrix"&&C.instanceMatrix&&(it=C.instanceMatrix),ct==="instanceColor"&&C.instanceColor&&(it=C.instanceColor)),it!==void 0){let dt=it.normalized,Pt=it.itemSize,At=t.get(it);if(At===void 0)continue;let I=At.buffer,x=At.type,$=At.bytesPerElement,z=x===s.INT||x===s.UNSIGNED_INT||it.gpuType===gl;if(it.isInterleavedBufferAttribute){let W=it.data,nt=W.stride,yt=it.offset;if(W.isInstancedInterleavedBuffer){for(let pt=0;pt<j.locationSize;pt++)g(j.location+pt,W.meshPerAttribute);C.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let pt=0;pt<j.locationSize;pt++)p(j.location+pt);s.bindBuffer(s.ARRAY_BUFFER,I);for(let pt=0;pt<j.locationSize;pt++)S(j.location+pt,Pt/j.locationSize,x,dt,nt*$,(yt+Pt/j.locationSize*pt)*$,z)}else{if(it.isInstancedBufferAttribute){for(let W=0;W<j.locationSize;W++)g(j.location+W,it.meshPerAttribute);C.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let W=0;W<j.locationSize;W++)p(j.location+W);s.bindBuffer(s.ARRAY_BUFFER,I);for(let W=0;W<j.locationSize;W++)S(j.location+W,Pt/j.locationSize,x,dt,Pt*$,Pt/j.locationSize*W*$,z)}}else if(J!==void 0){let dt=J[ct];if(dt!==void 0)switch(dt.length){case 2:s.vertexAttrib2fv(j.location,dt);break;case 3:s.vertexAttrib3fv(j.location,dt);break;case 4:s.vertexAttrib4fv(j.location,dt);break;default:s.vertexAttrib1fv(j.location,dt)}}}}_()}function A(){T();for(let C in n){let U=n[C];for(let V in U){let F=U[V];for(let B in F){let G=F[B];for(let J in G)h(G[J].object),delete G[J];delete F[B]}}delete n[C]}}function E(C){if(n[C.id]===void 0)return;let U=n[C.id];for(let V in U){let F=U[V];for(let B in F){let G=F[B];for(let J in G)h(G[J].object),delete G[J];delete F[B]}}delete n[C.id]}function R(C){for(let U in n){let V=n[U];for(let F in V){let B=V[F];if(B[C.id]===void 0)continue;let G=B[C.id];for(let J in G)h(G[J].object),delete G[J];delete B[C.id]}}}function y(C){for(let U in n){let V=n[U],F=C.isInstancedMesh===!0?C.id:0,B=V[F];if(B!==void 0){for(let G in B){let J=B[G];for(let ct in J)h(J[ct].object),delete J[ct];delete B[G]}delete V[F],Object.keys(V).length===0&&delete n[U]}}}function T(){P(),a=!0,r!==i&&(r=i,c(r.object))}function P(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:T,resetDefaultState:P,dispose:A,releaseStatesOfGeometry:E,releaseStatesOfObject:y,releaseStatesOfProgram:R,initAttributes:M,enableAttribute:p,disableUnusedAttributes:_}}function db(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];e.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function pb(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(R){return!(R!==Ke&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let y=R===un&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==xn&&R!==an&&!y&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(R){if(R==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Bt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&u===!1&&Bt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),A=s.getParameter(s.MAX_SAMPLES),E=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:m,maxTextureSize:M,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:_,maxVaryings:S,maxFragmentUniforms:v,maxSamples:A,samples:E}}function mb(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Bn,o=new se,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||i;return i=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let m=f.clippingPlanes,M=f.clipIntersection,p=f.clipShadows,g=s.get(f);if(!i||m===null||m.length===0||r&&!p)r?h(null):c();else{let _=r?0:n,S=_*4,v=g.clippingState||null;l.value=v,v=h(m,u,S,d);for(let A=0;A!==S;++A)v[A]=e[A];g.clippingState=v,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,m){let M=f!==null?f.length:0,p=null;if(M!==0){if(p=l.value,m!==!0||p===null){let g=d+M*4,_=u.matrixWorldInverse;o.getNormalMatrix(_),(p===null||p.length<g)&&(p=new Float32Array(g));for(let S=0,v=d;S!==M;++S,v+=4)a.copy(f[S]).applyMatrix4(_,o),a.normal.toArray(p,v),p[v+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,p}}function yb(s){let t=[],e=[],n=s,i=s-Ca+1+gb;for(let r=0;r<i;r++){let a=Math.pow(2,n);t.push(a);let o=1/(a-2),l=-o,c=1+o,h=[l,l,c,l,c,c,l,l,c,c,l,c],f=6,u=6,d=3,m=new Float32Array(d*u*f),M=new Float32Array(d*u*f);for(let g=0;g<f;g++){let _=g%3*2/3-1,S=g>2?0:-1,v=[_,S,0,_+2/3,S,0,_+2/3,S+1,0,_,S,0,_+2/3,S+1,0,_,S+1,0];m.set(v,d*u*g);for(let A=0;A<u;A++){let E=h[A*2]*2-1,R=h[A*2+1]*2-1;g===0?lr.set(1,R,E):g===1?lr.set(-E,1,-R):g===2?lr.set(-E,R,1):g===3?lr.set(-1,R,-E):g===4?lr.set(-E,-1,R):lr.set(E,R,-1),lr.toArray(M,(g*u+A)*d)}}let p=new Kt;p.setAttribute("position",new Qt(m,d)),p.setAttribute("outputDirection",new Qt(M,d)),e.push(new ue(p,null)),n>Ca&&n--}return{lodMeshes:e,sizeLods:t}}function Q0(s,t,e){let n=new He(s,t,e);return n.texture.mapping=ir,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Aa(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Mb(s,t,e){return new Oe({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:vb,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:zh(),fragmentShader:`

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
		`,blending:ni,depthTest:!1,depthWrite:!1})}function bb(s,t,e){return new Oe({name:"SphericalGaussianBlur",defines:{SAMPLES:xb,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:zh(),fragmentShader:`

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
		`,blending:ni,depthTest:!1,depthWrite:!1})}function tg(){return new Oe({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:zh(),fragmentShader:`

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
		`,blending:ni,depthTest:!1,depthWrite:!1})}function eg(){return new Oe({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:zh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ni,depthTest:!1,depthWrite:!1})}function zh(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}function Sb(s){let t=new WeakMap,e=new WeakMap,n=null;function i(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===xa||d===va)if(t.has(u)){let m=t.get(u).texture;return o(m,u.mapping)}else{let m=u.image;if(m&&m.height>0){let M=new ac(m.height);return M.fromEquirectangularTexture(s,u),t.set(u,M),u.addEventListener("dispose",c),o(M.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture){let d=u.mapping,m=d===xa||d===va,M=d===ii||d===Oi;if(m||M){let p=e.get(u),g=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new rc(s)),p=m?n.fromEquirectangular(u,p):n.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,e.set(u,p),p.texture;if(p!==void 0)return p.texture;{let _=u.image;return m&&_&&_.height>0||M&&_&&l(_)?(n===null&&(n=new rc(s)),p=m?n.fromEquirectangular(u):n.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,e.set(u,p),u.addEventListener("dispose",h),p.texture):null}}}return u}function o(u,d){return d===xa?u.mapping=ii:d===va&&(u.mapping=Oi),u}function l(u){let d=0,m=6;for(let M=0;M<m;M++)u[M]!==void 0&&d++;return d===m}function c(u){let d=u.target;d.removeEventListener("dispose",c);let m=t.get(d);m!==void 0&&(t.delete(d),m.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let m=e.get(d);m!==void 0&&(e.delete(d),m.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:f}}function Eb(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&hi("WebGLRenderer: "+n+" extension not supported."),i}}}function Tb(s,t,e,n){let i={},r=new WeakMap;function a(f){let u=f.target;u.index!==null&&t.remove(u.index);for(let m in u.attributes)t.remove(u.attributes[m]);u.removeEventListener("dispose",a),delete i[u.id];let d=r.get(u);d&&(t.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(f,u){return i[u.id]===!0||(u.addEventListener("dispose",a),i[u.id]=!0,e.memory.geometries++),u}function l(f){let u=f.attributes;for(let d in u)t.update(u[d],s.ARRAY_BUFFER)}function c(f){let u=[],d=f.index,m=f.attributes.position,M=0;if(m===void 0)return;if(d!==null){let _=d.array;M=d.version;for(let S=0,v=_.length;S<v;S+=3){let A=_[S+0],E=_[S+1],R=_[S+2];u.push(A,E,E,R,R,A)}}else{let _=m.array;M=m.version;for(let S=0,v=_.length/3-1;S<v;S+=3){let A=S+0,E=S+1,R=S+2;u.push(A,E,E,R,R,A)}}let p=new(m.count>=65535?Yr:qr)(u,1);p.version=M;let g=r.get(f);g&&t.remove(g),r.set(f,p)}function h(f){let u=r.get(f);if(u){let d=f.index;d!==null&&u.version<d.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:h}}function wb(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){s.drawElements(n,u,r,f*a),e.update(u,n,1)}function c(f,u,d){d!==0&&(s.drawElementsInstanced(n,u,r,f*a,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let M=0;for(let p=0;p<d;p++)M+=u[p];e.update(M,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Ab(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Zt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Cb(s,t,e){let n=new WeakMap,i=new he;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let T=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",T)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,M=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],S=0;d===!0&&(S=1),m===!0&&(S=2),M===!0&&(S=3);let v=o.attributes.position.count*S,A=1;v>t.maxTextureSize&&(A=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let E=new Float32Array(v*A*4*f),R=new Bs(E,v,A,f);R.type=an,R.needsUpdate=!0;let y=S*4;for(let P=0;P<f;P++){let C=p[P],U=g[P],V=_[P],F=v*A*4*P;for(let B=0;B<C.count;B++){let G=B*y;d===!0&&(i.fromBufferAttribute(C,B),E[F+G+0]=i.x,E[F+G+1]=i.y,E[F+G+2]=i.z,E[F+G+3]=0),m===!0&&(i.fromBufferAttribute(U,B),E[F+G+4]=i.x,E[F+G+5]=i.y,E[F+G+6]=i.z,E[F+G+7]=0),M===!0&&(i.fromBufferAttribute(V,B),E[F+G+8]=i.x,E[F+G+9]=i.y,E[F+G+10]=i.z,E[F+G+11]=V.itemSize===4?i.w:1)}}u={count:f,texture:R,size:new Ct(v,A)},n.set(o,u),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let M=0;M<c.length;M++)d+=c[M];let m=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function Rb(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}function Pb(s,t,e,n,i,r){let a=new He(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=new Kt;c.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),c.setAttribute("uv",new Gt([0,2,0,0,2,0],2));let h=new ra({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new ue(c,h),u=new ps(-1,1,1,-1,0,1),d=null,m=null,M=!1,p,g=null,_=[],S=!1;this.setSize=function(v,A){a.setSize(v,A),o!==null&&o.setSize(v,A),l!==null&&l.setSize(v,A);for(let E=0;E<_.length;E++){let R=_[E];R.setSize&&R.setSize(v,A)}},this.setEffects=function(v){_=v,S=_.length>0&&_[0].isRenderPass===!0;let A=a.width,E=a.height;_.length>0&&o===null&&(o=new He(A,E,{type:un,depthBuffer:!1,stencilBuffer:!1}),l=new He(A,E,{type:un,depthBuffer:!1,stencilBuffer:!1}));for(let R=0;R<_.length;R++){let y=_[R];y.setSize&&y.setSize(A,E)}},this.begin=function(v,A){if(M||v.toneMapping===An&&_.length===0)return!1;if(g=A,A!==null){let E=A.width,R=A.height;(a.width!==E||a.height!==R)&&this.setSize(E,R)}return S===!1&&v.setRenderTarget(a),p=v.toneMapping,v.toneMapping=An,!0},this.hasRenderPass=function(){return S},this.end=function(v,A){v.toneMapping=p,M=!0;let E=a,R=o;for(let y=0;y<_.length;y++){let T=_[y];T.enabled!==!1&&(T.render(v,R,E,A),T.needsSwap!==!1&&(E=R,R=R===o?l:o))}if(d!==v.outputColorSpace||m!==v.toneMapping){d=v.outputColorSpace,m=v.toneMapping,h.defines={},le.getTransfer(d)===xe&&(h.defines.SRGB_TRANSFER="");let y=Ib[m];y&&(h.defines[y]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=E.texture,v.setRenderTarget(g),v.render(f,u),g=null,M=!1},this.isCompositing=function(){return M},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c.dispose(),h.dispose()}}function Ia(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=ng[i];if(r===void 0&&(r=new Float32Array(i),ng[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ye(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Je(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Bh(s,t){let e=ig[t];e===void 0&&(e=new Int32Array(t),ig[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Lb(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Nb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;s.uniform2fv(this.addr,t),Je(e,t)}}function Db(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ye(e,t))return;s.uniform3fv(this.addr,t),Je(e,t)}}function Ub(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;s.uniform4fv(this.addr,t),Je(e,t)}}function Fb(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Je(e,t)}else{if(Ye(e,n))return;ag.set(n),s.uniformMatrix2fv(this.addr,!1,ag),Je(e,n)}}function Ob(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Je(e,t)}else{if(Ye(e,n))return;rg.set(n),s.uniformMatrix3fv(this.addr,!1,rg),Je(e,n)}}function zb(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Je(e,t)}else{if(Ye(e,n))return;sg.set(n),s.uniformMatrix4fv(this.addr,!1,sg),Je(e,n)}}function Bb(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function kb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;s.uniform2iv(this.addr,t),Je(e,t)}}function Vb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;s.uniform3iv(this.addr,t),Je(e,t)}}function Hb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;s.uniform4iv(this.addr,t),Je(e,t)}}function Gb(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Wb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;s.uniform2uiv(this.addr,t),Je(e,t)}}function Xb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;s.uniform3uiv(this.addr,t),Je(e,t)}}function qb(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;s.uniform4uiv(this.addr,t),Je(e,t)}}function Yb(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(tp.compareFunction=e.isReversedDepthBuffer()?tc:Ql,r=tp):r=Mg,e.setTexture2D(t||r,i)}function Jb(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Sg,i)}function Zb(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Eg,i)}function $b(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||bg,i)}function Kb(s){switch(s){case 5126:return Lb;case 35664:return Nb;case 35665:return Db;case 35666:return Ub;case 35674:return Fb;case 35675:return Ob;case 35676:return zb;case 5124:case 35670:return Bb;case 35667:case 35671:return kb;case 35668:case 35672:return Vb;case 35669:case 35673:return Hb;case 5125:return Gb;case 36294:return Wb;case 36295:return Xb;case 36296:return qb;case 35678:case 36198:case 36298:case 36306:case 35682:return Yb;case 35679:case 36299:case 36307:return Jb;case 35680:case 36300:case 36308:case 36293:return Zb;case 36289:case 36303:case 36311:case 36292:return $b}}function jb(s,t){s.uniform1fv(this.addr,t)}function Qb(s,t){let e=Ia(t,this.size,2);s.uniform2fv(this.addr,e)}function tS(s,t){let e=Ia(t,this.size,3);s.uniform3fv(this.addr,e)}function eS(s,t){let e=Ia(t,this.size,4);s.uniform4fv(this.addr,e)}function nS(s,t){let e=Ia(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function iS(s,t){let e=Ia(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function sS(s,t){let e=Ia(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function rS(s,t){s.uniform1iv(this.addr,t)}function aS(s,t){s.uniform2iv(this.addr,t)}function oS(s,t){s.uniform3iv(this.addr,t)}function lS(s,t){s.uniform4iv(this.addr,t)}function cS(s,t){s.uniform1uiv(this.addr,t)}function uS(s,t){s.uniform2uiv(this.addr,t)}function hS(s,t){s.uniform3uiv(this.addr,t)}function fS(s,t){s.uniform4uiv(this.addr,t)}function dS(s,t,e){let n=this.cache,i=t.length,r=Bh(e,i);Ye(n,r)||(s.uniform1iv(this.addr,r),Je(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=tp:a=Mg;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function pS(s,t,e){let n=this.cache,i=t.length,r=Bh(e,i);Ye(n,r)||(s.uniform1iv(this.addr,r),Je(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Sg,r[a])}function mS(s,t,e){let n=this.cache,i=t.length,r=Bh(e,i);Ye(n,r)||(s.uniform1iv(this.addr,r),Je(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Eg,r[a])}function gS(s,t,e){let n=this.cache,i=t.length,r=Bh(e,i);Ye(n,r)||(s.uniform1iv(this.addr,r),Je(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||bg,r[a])}function xS(s){switch(s){case 5126:return jb;case 35664:return Qb;case 35665:return tS;case 35666:return eS;case 35674:return nS;case 35675:return iS;case 35676:return sS;case 5124:case 35670:return rS;case 35667:case 35671:return aS;case 35668:case 35672:return oS;case 35669:case 35673:return lS;case 5125:return cS;case 36294:return uS;case 36295:return hS;case 36296:return fS;case 35678:case 36198:case 36298:case 36306:case 35682:return dS;case 35679:case 36299:case 36307:return pS;case 35680:case 36300:case 36308:case 36293:return mS;case 36289:case 36303:case 36311:case 36292:return gS}}function og(s,t){s.seq.push(t),s.map[t.id]=t}function vS(s,t,e){let n=s.name,i=n.length;for(jd.lastIndex=0;;){let r=jd.exec(n),a=jd.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){og(e,c===void 0?new ep(o,s,t):new np(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new ip(o),og(e,f)),e=f}}}function lg(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}function MS(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function bS(s){le._getMatrix(cg,le.workingColorSpace,s);let t=`mat3( ${cg.elements.map(e=>e.toFixed(4))} )`;switch(le.getTransfer(s)){case Vr:return[t,"LinearTransferOETF"];case xe:return[t,"sRGBTransferOETF"];default:return Bt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function ug(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+MS(s.getShaderSource(t),o)}else return r}function SS(s,t){let e=bS(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function TS(s,t){let e=ES[t];return e===void 0?(Bt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function wS(){le.getLuminanceCoefficients(Oh);let s=Oh.x.toFixed(4),t=Oh.y.toFixed(4),e=Oh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function AS(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(sc).join(`
`)}function CS(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function RS(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function sc(s){return s!==""}function hg(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function fg(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}function sp(s){return s.replace(IS,LS)}function LS(s,t){let e=ae[t];if(e===void 0){let n=PS.get(t);if(n!==void 0)e=ae[n],Bt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">")}return sp(e)}function dg(s){return s.replace(NS,DS)}function DS(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function pg(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}function FS(s){return US[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function zS(s){return s.envMap===!1?"ENVMAP_TYPE_CUBE":OS[s.envMapMode]||"ENVMAP_TYPE_CUBE"}function kS(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":BS[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}function HS(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":VS[s.combine]||"ENVMAP_BLENDING_NONE"}function GS(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function WS(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=FS(e),c=zS(e),h=kS(e),f=HS(e),u=GS(e),d=AS(e),m=CS(r),M=i.createProgram(),p,g,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(sc).join(`
`),p.length>0&&(p+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(sc).join(`
`),g.length>0&&(g+=`
`)):(p=[pg(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(sc).join(`
`),g=[pg(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==An?"#define TONE_MAPPING":"",e.toneMapping!==An?ae.tonemapping_pars_fragment:"",e.toneMapping!==An?TS("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ae.colorspace_pars_fragment,SS("linearToOutputTexel",e.outputColorSpace),wS(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(sc).join(`
`)),a=sp(a),a=hg(a,e),a=fg(a,e),o=sp(o),o=hg(o,e),o=fg(o,e),a=dg(a),o=dg(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,g=["#define varying in",e.glslVersion===Dh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Dh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let S=_+p+a,v=_+g+o,A=lg(i,i.VERTEX_SHADER,S),E=lg(i,i.FRAGMENT_SHADER,v);i.attachShader(M,A),i.attachShader(M,E),e.index0AttributeName!==void 0?i.bindAttribLocation(M,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(M,0,"position"),i.linkProgram(M);function R(C){if(s.debug.checkShaderErrors){let U=i.getProgramInfoLog(M)||"",V=i.getShaderInfoLog(A)||"",F=i.getShaderInfoLog(E)||"",B=U.trim(),G=V.trim(),J=F.trim(),ct=!0,j=!0;if(i.getProgramParameter(M,i.LINK_STATUS)===!1)if(ct=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,M,A,E);else{let it=ug(i,A,"vertex"),dt=ug(i,E,"fragment");Zt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(M,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+B+`
`+it+`
`+dt)}else B!==""?Bt("WebGLProgram: Program Info Log:",B):(G===""||J==="")&&(j=!1);j&&(C.diagnostics={runnable:ct,programLog:B,vertexShader:{log:G,prefix:p},fragmentShader:{log:J,prefix:g}})}i.deleteShader(A),i.deleteShader(E),y=new Ra(i,M),T=RS(i,M)}let y;this.getUniforms=function(){return y===void 0&&R(this),y};let T;this.getAttributes=function(){return T===void 0&&R(this),T};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=i.getProgramParameter(M,_S)),P},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(M),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=yS++,this.cacheKey=t,this.usedTimes=1,this.program=M,this.vertexShader=A,this.fragmentShader=E,this}function qS(s){return s===Bi||s===Ta||s===wa}function YS(s,t,e,n,i,r){let a=new Vs,o=new rp,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u=n.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(y){return l.add(y),y===0?"uv":`uv${y}`}function M(y,T,P,C,U,V){let F=C.fog,B=U.geometry,G=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?C.environment:null,J=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,ct=t.get(y.envMap||G,J),j=ct&&ct.mapping===ir?ct.image.height:null,it=d[y.type];y.precision!==null&&(u=n.getMaxPrecision(y.precision),u!==y.precision&&Bt("WebGLProgram.getParameters:",y.precision,"not supported, using",u,"instead."));let dt=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,Pt=dt!==void 0?dt.length:0,At=0;B.morphAttributes.position!==void 0&&(At=1),B.morphAttributes.normal!==void 0&&(At=2),B.morphAttributes.color!==void 0&&(At=3);let I,x,$,z;if(it){let ie=ri[it];I=ie.vertexShader,x=ie.fragmentShader}else{I=y.vertexShader,x=y.fragmentShader;let ie=o.getVertexShaderStage(y),jt=o.getFragmentShaderStage(y);o.update(y,ie,jt),$=ie.id,z=jt.id}let W=s.getRenderTarget(),nt=s.state.buffers.depth.getReversed(),yt=U.isInstancedMesh===!0,pt=U.isBatchedMesh===!0,rt=!!y.map,St=!!y.matcap,Z=!!ct,lt=!!y.aoMap,mt=!!y.lightMap,bt=!!y.bumpMap&&y.wireframe===!1,Tt=!!y.normalMap,Ft=!!y.displacementMap,Lt=!!y.emissiveMap,et=!!y.metalnessMap,Rt=!!y.roughnessMap,w=y.anisotropy>0,K=y.clearcoat>0,_t=y.dispersion>0,L=y.retroreflectivity>0,b=y.iridescence>0,H=y.sheen>0,Y=y.transmission>0,st=w&&!!y.anisotropyMap,Mt=K&&!!y.clearcoatMap,wt=K&&!!y.clearcoatNormalMap,ot=K&&!!y.clearcoatRoughnessMap,gt=b&&!!y.iridescenceMap,It=b&&!!y.iridescenceThicknessMap,zt=H&&!!y.sheenColorMap,Ut=H&&!!y.sheenRoughnessMap,Dt=!!y.specularMap,N=!!y.specularColorMap,q=!!y.specularIntensityMap,ft=Y&&!!y.transmissionMap,O=Y&&!!y.thicknessMap,at=!!y.gradientMap,X=!!y.alphaMap,tt=y.alphaTest>0,Et=!!y.alphaHash,xt=!!y.extensions,Nt=An;y.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(Nt=s.toneMapping);let Ot={shaderID:it,shaderType:y.type,shaderName:y.name,vertexShader:I,fragmentShader:x,defines:y.defines,customVertexShaderID:$,customFragmentShaderID:z,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:u,batching:pt,batchingColor:pt&&U._colorsTexture!==null,instancing:yt,instancingColor:yt&&U.instanceColor!==null,instancingMorph:yt&&U.morphTexture!==null,outputColorSpace:W===null?s.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:le.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:rt,matcap:St,envMap:Z,envMapMode:Z&&ct.mapping,envMapCubeUVHeight:j,aoMap:lt,lightMap:mt,bumpMap:bt,normalMap:Tt,displacementMap:Ft,emissiveMap:Lt,normalMapObjectSpace:Tt&&y.normalMapType===wd,normalMapTangentSpace:Tt&&y.normalMapType===mi,packedNormalMap:Tt&&y.normalMapType===mi&&qS(y.normalMap.format),metalnessMap:et,roughnessMap:Rt,anisotropy:w,anisotropyMap:st,clearcoat:K,clearcoatMap:Mt,clearcoatNormalMap:wt,clearcoatRoughnessMap:ot,dispersion:_t,retroreflection:L,iridescence:b,iridescenceMap:gt,iridescenceThicknessMap:It,sheen:H,sheenColorMap:zt,sheenRoughnessMap:Ut,specularMap:Dt,specularColorMap:N,specularIntensityMap:q,transmission:Y,transmissionMap:ft,thicknessMap:O,gradientMap:at,opaque:y.transparent===!1&&y.blending===nr&&y.alphaToCoverage===!1,alphaMap:X,alphaTest:tt,alphaHash:Et,combine:y.combine,mapUv:rt&&m(y.map.channel),aoMapUv:lt&&m(y.aoMap.channel),lightMapUv:mt&&m(y.lightMap.channel),bumpMapUv:bt&&m(y.bumpMap.channel),normalMapUv:Tt&&m(y.normalMap.channel),displacementMapUv:Ft&&m(y.displacementMap.channel),emissiveMapUv:Lt&&m(y.emissiveMap.channel),metalnessMapUv:et&&m(y.metalnessMap.channel),roughnessMapUv:Rt&&m(y.roughnessMap.channel),anisotropyMapUv:st&&m(y.anisotropyMap.channel),clearcoatMapUv:Mt&&m(y.clearcoatMap.channel),clearcoatNormalMapUv:wt&&m(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&m(y.clearcoatRoughnessMap.channel),iridescenceMapUv:gt&&m(y.iridescenceMap.channel),iridescenceThicknessMapUv:It&&m(y.iridescenceThicknessMap.channel),sheenColorMapUv:zt&&m(y.sheenColorMap.channel),sheenRoughnessMapUv:Ut&&m(y.sheenRoughnessMap.channel),specularMapUv:Dt&&m(y.specularMap.channel),specularColorMapUv:N&&m(y.specularColorMap.channel),specularIntensityMapUv:q&&m(y.specularIntensityMap.channel),transmissionMapUv:ft&&m(y.transmissionMap.channel),thicknessMapUv:O&&m(y.thicknessMap.channel),alphaMapUv:X&&m(y.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(Tt||w),vertexNormals:!!B.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!B.attributes.uv&&(rt||X),fog:!!F,useFog:y.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||B.attributes.normal===void 0&&Tt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:nt,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:Pt,morphTextureStride:At,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:V.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:Nt,decodeVideoTexture:rt&&y.map.isVideoTexture===!0&&le.getTransfer(y.map.colorSpace)===xe,decodeVideoTextureEmissive:Lt&&y.emissiveMap.isVideoTexture===!0&&le.getTransfer(y.emissiveMap.colorSpace)===xe,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Dn,flipSided:y.side===cn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:xt&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(xt&&y.extensions.multiDraw===!0||pt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ot.vertexUv1s=l.has(1),Ot.vertexUv2s=l.has(2),Ot.vertexUv3s=l.has(3),l.clear(),Ot}function p(y){let T=[];if(y.shaderID?T.push(y.shaderID):(T.push(y.customVertexShaderID),T.push(y.customFragmentShaderID)),y.defines!==void 0)for(let P in y.defines)T.push(P),T.push(y.defines[P]);return y.isRawShaderMaterial===!1&&(g(T,y),_(T,y),T.push(s.outputColorSpace)),T.push(y.customProgramCacheKey),T.join()}function g(y,T){y.push(T.precision),y.push(T.outputColorSpace),y.push(T.envMapMode),y.push(T.envMapCubeUVHeight),y.push(T.mapUv),y.push(T.alphaMapUv),y.push(T.lightMapUv),y.push(T.aoMapUv),y.push(T.bumpMapUv),y.push(T.normalMapUv),y.push(T.displacementMapUv),y.push(T.emissiveMapUv),y.push(T.metalnessMapUv),y.push(T.roughnessMapUv),y.push(T.anisotropyMapUv),y.push(T.clearcoatMapUv),y.push(T.clearcoatNormalMapUv),y.push(T.clearcoatRoughnessMapUv),y.push(T.iridescenceMapUv),y.push(T.iridescenceThicknessMapUv),y.push(T.sheenColorMapUv),y.push(T.sheenRoughnessMapUv),y.push(T.specularMapUv),y.push(T.specularColorMapUv),y.push(T.specularIntensityMapUv),y.push(T.transmissionMapUv),y.push(T.thicknessMapUv),y.push(T.combine),y.push(T.fogExp2),y.push(T.sizeAttenuation),y.push(T.morphTargetsCount),y.push(T.morphAttributeCount),y.push(T.numSunLights),y.push(T.numDirLights),y.push(T.numPointLights),y.push(T.numSpotLights),y.push(T.numSpotLightMaps),y.push(T.numHemiLights),y.push(T.numRectAreaLights),y.push(T.numSunLightShadows),y.push(T.numDirLightShadows),y.push(T.numPointLightShadows),y.push(T.numSpotLightShadows),y.push(T.numSpotLightShadowsWithMaps),y.push(T.numLightProbes),y.push(T.shadowMapType),y.push(T.toneMapping),y.push(T.numClippingPlanes),y.push(T.numClipIntersection),y.push(T.depthPacking)}function _(y,T){a.disableAll(),T.instancing&&a.enable(0),T.instancingColor&&a.enable(1),T.instancingMorph&&a.enable(2),T.matcap&&a.enable(3),T.envMap&&a.enable(4),T.normalMapObjectSpace&&a.enable(5),T.normalMapTangentSpace&&a.enable(6),T.clearcoat&&a.enable(7),T.iridescence&&a.enable(8),T.alphaTest&&a.enable(9),T.vertexColors&&a.enable(10),T.vertexAlphas&&a.enable(11),T.vertexUv1s&&a.enable(12),T.vertexUv2s&&a.enable(13),T.vertexUv3s&&a.enable(14),T.vertexTangents&&a.enable(15),T.anisotropy&&a.enable(16),T.alphaHash&&a.enable(17),T.batching&&a.enable(18),T.dispersion&&a.enable(19),T.retroreflection&&a.enable(24),T.batchingColor&&a.enable(20),T.gradientMap&&a.enable(21),T.packedNormalMap&&a.enable(22),T.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),T.numLightProbeGrids>0&&a.enable(22),T.hasPositionAttribute&&a.enable(23),y.push(a.mask)}function S(y){let T=d[y.type],P;if(T){let C=ri[T];P=zd.clone(C.uniforms)}else P=y.uniforms;return P}function v(y,T){let P=h.get(T);return P!==void 0?++P.usedTimes:(P=new WS(s,T,y,i),c.push(P),h.set(T,P)),P}function A(y){if(--y.usedTimes===0){let T=c.indexOf(y);c[T]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function E(y){o.remove(y)}function R(){o.dispose()}return{getParameters:M,getProgramCacheKey:p,getUniforms:S,acquireProgram:v,releaseProgram:A,releaseShaderCache:E,programs:c,dispose:R}}function JS(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function ZS(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function mg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function gg(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,m,M,p,g){let _=s[t];return _===void 0?(_={id:u.id,object:u,geometry:d,material:m,materialVariant:a(u),groupOrder:M,renderOrder:u.renderOrder,z:p,group:g},s[t]=_):(_.id=u.id,_.object=u,_.geometry=d,_.material=m,_.materialVariant=a(u),_.groupOrder=M,_.renderOrder=u.renderOrder,_.z=p,_.group=g),t++,_}function l(u,d,m,M,p,g,_){_.reversedDepth===!0&&(p=-p);let S=o(u,d,m,M,p,g);m.transmission>0?n.push(S):m.transparent===!0?i.push(S):e.push(S)}function c(u,d,m,M,p,g){let _=o(u,d,m,M,p,g);m.transmission>0?n.unshift(_):m.transparent===!0?i.unshift(_):e.unshift(_)}function h(u,d){e.length>1&&e.sort(u||ZS),n.length>1&&n.sort(d||mg),i.length>1&&i.sort(d||mg)}function f(){for(let u=t,d=s.length;u<d;u++){let m=s[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:f,sort:h}}function $S(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new gg,s.set(n,[a])):i>=r.length?(a=new gg,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function KS(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new kt};break;case"SpotLight":e={position:new k,direction:new k,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new k,halfWidth:new k,halfHeight:new k};break}return s[t.id]=e,e}}}function jS(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}function t1(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function e1(s){let t=new KS,e=jS(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new k);let i=new k,r=new ee,a=new ee;function o(c){let h=0,f=0,u=0;for(let U=0;U<9;U++)n.probe[U].set(0,0,0);let d=0,m=0,M=0,p=0,g=0,_=0,S=0,v=0,A=0,E=0,R=0,y=0,T=0,P=0;c.sort(t1);for(let U=0,V=c.length;U<V;U++){let F=c[U],B=F.color,G=F.intensity,J=F.distance,ct=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===Bi?ct=F.shadow.map.texture:ct=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)h+=B.r*G,f+=B.g*G,u+=B.b*G;else if(F.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(F.sh.coefficients[j],G);P++}else if(F.isSunLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let it=F.shadow,dt=e.get(F);dt.shadowIntensity=it.intensity,dt.shadowBias=it.bias,dt.shadowNormalBias=it.normalBias,dt.shadowRadius=it.radius,dt.shadowMapSize.copy(it.mapSize).multiply(it.getFrameExtents()),n.sunShadow[m]=dt,n.sunShadowMap[m]=ct;let Pt=it.getViewportCount();for(let At=0;At<Pt;At++)n.sunShadowMatrix[M+At]=it.getMatrix(At),n.sunShadowCascade[M+At]=it._cascadeData[At];M+=Pt,m++}n.sun[d]=j,d++}else if(F.isDirectionalLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let it=F.shadow,dt=e.get(F);dt.shadowIntensity=it.intensity,dt.shadowBias=it.bias,dt.shadowNormalBias=it.normalBias,dt.shadowRadius=it.radius,dt.shadowMapSize=it.mapSize,n.directionalShadow[p]=dt,n.directionalShadowMap[p]=ct,n.directionalShadowMatrix[p]=F.shadow.matrix,A++}n.directional[p]=j,p++}else if(F.isSpotLight){let j=t.get(F);j.position.setFromMatrixPosition(F.matrixWorld),j.color.copy(B).multiplyScalar(G),j.distance=J,j.coneCos=Math.cos(F.angle),j.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),j.decay=F.decay,n.spot[_]=j;let it=F.shadow;if(F.map&&(n.spotLightMap[y]=F.map,y++,it.updateMatrices(F),F.castShadow&&T++),n.spotLightMatrix[_]=it.matrix,F.castShadow){let dt=e.get(F);dt.shadowIntensity=it.intensity,dt.shadowBias=it.bias,dt.shadowNormalBias=it.normalBias,dt.shadowRadius=it.radius,dt.shadowMapSize=it.mapSize,n.spotShadow[_]=dt,n.spotShadowMap[_]=ct,R++}_++}else if(F.isRectAreaLight){let j=t.get(F);j.color.copy(B).multiplyScalar(G),j.halfWidth.set(F.width*.5,0,0),j.halfHeight.set(0,F.height*.5,0),n.rectArea[S]=j,S++}else if(F.isPointLight){let j=t.get(F);if(j.color.copy(F.color).multiplyScalar(F.intensity),j.distance=F.distance,j.decay=F.decay,F.castShadow){let it=F.shadow,dt=e.get(F);dt.shadowIntensity=it.intensity,dt.shadowBias=it.bias,dt.shadowNormalBias=it.normalBias,dt.shadowRadius=it.radius,dt.shadowMapSize=it.mapSize,dt.shadowCameraNear=it.camera.near,dt.shadowCameraFar=it.camera.far,n.pointShadow[g]=dt,n.pointShadowMap[g]=ct,n.pointShadowMatrix[g]=F.shadow.matrix,E++}n.point[g]=j,g++}else if(F.isHemisphereLight){let j=t.get(F);j.skyColor.copy(F.color).multiplyScalar(G),j.groundColor.copy(F.groundColor).multiplyScalar(G),n.hemi[v]=j,v++}}S>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Vt.LTC_FLOAT_1,n.rectAreaLTC2=Vt.LTC_FLOAT_2):(n.rectAreaLTC1=Vt.LTC_HALF_1,n.rectAreaLTC2=Vt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let C=n.hash;(C.sunLength!==d||C.directionalLength!==p||C.pointLength!==g||C.spotLength!==_||C.rectAreaLength!==S||C.hemiLength!==v||C.numSunShadows!==m||C.numDirectionalShadows!==A||C.numPointShadows!==E||C.numSpotShadows!==R||C.numSpotMaps!==y||C.numLightProbes!==P)&&(n.sun.length=d,n.directional.length=p,n.spot.length=_,n.rectArea.length=S,n.point.length=g,n.hemi.length=v,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=R,n.spotShadowMap.length=R,n.spotLightMatrix.length=R+y-T,n.spotLightMap.length=y,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=P,C.sunLength=d,C.directionalLength=p,C.pointLength=g,C.spotLength=_,C.rectAreaLength=S,C.hemiLength=v,C.numSunShadows=m,C.numDirectionalShadows=A,C.numPointShadows=E,C.numSpotShadows=R,C.numSpotMaps=y,C.numLightProbes=P,n.version=QS++)}function l(c,h){let f=0,u=0,d=0,m=0,M=0,p=0,g=h.matrixWorldInverse;for(let _=0,S=c.length;_<S;_++){let v=c[_];if(v.isSunLight){let A=n.sun[f];A.direction.setFromMatrixPosition(v.matrixWorld),A.direction.transformDirection(g),f++}else if(v.isDirectionalLight){let A=n.directional[u];A.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(g),u++}else if(v.isSpotLight){let A=n.spot[m];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(g),A.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),A.direction.sub(i),A.direction.transformDirection(g),m++}else if(v.isRectAreaLight){let A=n.rectArea[M];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(g),a.identity(),r.copy(v.matrixWorld),r.premultiply(g),a.extractRotation(r),A.halfWidth.set(v.width*.5,0,0),A.halfHeight.set(0,v.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),M++}else if(v.isPointLight){let A=n.point[d];A.position.setFromMatrixPosition(v.matrixWorld),A.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){let A=n.hemi[p];A.direction.setFromMatrixPosition(v.matrixWorld),A.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:n}}function xg(s){let t=new e1(s),e=[],n=[],i=[];function r(u){f.camera=u,e.length=0,n.length=0,i.length=0}function a(u){e.push(u)}function o(u){n.push(u)}function l(u){i.push(u)}function c(){t.setup(e)}function h(u){t.setupView(e,u)}let f={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:h,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function n1(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new xg(s),t.set(i,[o])):r>=a.length?(o=new xg(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}function o1(s,t,e){let n=new fi,i=new Ct,r=new Ct,a=new he,o=new aa,l=new oa,c={},h=e.maxTextureSize,f={[Fi]:cn,[cn]:Fi,[Dn]:Dn},u=new Oe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ct},radius:{value:4}},vertexShader:i1,fragmentShader:s1}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let m=new Kt;m.setAttribute("position",new Qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new ue(m,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ms;let g=this.type;this.render=function(E,R,y){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;this.type===td&&(Bt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ms);let T=s.getRenderTarget(),P=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),U=s.state;U.setBlending(ni),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let V=g!==this.type;V&&R.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(B=>B.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,B=E.length;F<B;F++){let G=E[F],J=G.shadow;if(J===void 0){Bt("WebGLShadowMap:",G,"has no shadow.");continue}if(J.autoUpdate===!1&&J.needsUpdate===!1)continue;i.copy(J.mapSize);let ct=J.getFrameExtents();i.multiply(ct),r.copy(J.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ct.x),i.x=r.x*ct.x,J.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ct.y),i.y=r.y*ct.y,J.mapSize.y=r.y));let j=s.state.buffers.depth.getReversed();if(J.camera._reversedDepth=j,J.map===null||V===!0){if(J.map!==null&&(J.map.depthTexture!==null&&(J.map.depthTexture.dispose(),J.map.depthTexture=null),J.map.dispose()),this.type===er){if(G.isPointLight){Bt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}J.map=new He(i.x,i.y,{format:Bi,type:un,minFilter:ge,magFilter:ge,generateMipmaps:!1}),J.map.texture.name=G.name+".shadowMap",J.map.depthTexture=new Pi(i.x,i.y,an),J.map.depthTexture.name=G.name+".shadowMapDepth",J.map.depthTexture.format=Qn,J.map.depthTexture.compareFunction=null,J.map.depthTexture.minFilter=Ce,J.map.depthTexture.magFilter=Ce}else G.isPointLight?(J.map=new ac(i.x),J.map.depthTexture=new yo(i.x,Un)):(J.map=new He(i.x,i.y),J.map.depthTexture=new Pi(i.x,i.y,Un)),J.map.depthTexture.name=G.name+".shadowMap",J.map.depthTexture.format=Qn,this.type===ms?(J.map.depthTexture.compareFunction=j?tc:Ql,J.map.depthTexture.minFilter=ge,J.map.depthTexture.magFilter=ge):(J.map.depthTexture.compareFunction=null,J.map.depthTexture.minFilter=Ce,J.map.depthTexture.magFilter=Ce);J.camera.updateProjectionMatrix()}J.map.isWebGLCubeRenderTarget!==!0&&(J.map.width!==i.x||J.map.height!==i.y)&&J.map.setSize(i.x,i.y);let it=J.map.isWebGLCubeRenderTarget?6:J.getViewportCount();G.isPointLight!==!0&&J.updateMatrices(G,y);for(let dt=0;dt<it;dt++){let Pt=J.getCamera(dt);if(G.isPointLight){let At=J.camera,I=J.matrix,x=G.distance||At.far;x!==At.far&&(At.far=x,At.updateProjectionMatrix()),ic.setFromMatrixPosition(G.matrixWorld),At.position.copy(ic),Qd.copy(At.position),Qd.add(r1[dt]),At.up.copy(a1[dt]),At.lookAt(Qd),At.updateMatrixWorld(),I.makeTranslation(-ic.x,-ic.y,-ic.z),vg.multiplyMatrices(At.projectionMatrix,At.matrixWorldInverse),J._frustum.setFromProjectionMatrix(vg,At.coordinateSystem,At.reversedDepth)}if(J.map.isWebGLCubeRenderTarget)s.setRenderTarget(J.map,dt),s.clear();else{dt===0&&(s.setRenderTarget(J.map),s.clear());let At=J.getViewport(dt);a.set(r.x*At.x,r.y*At.y,r.x*At.z,r.y*At.w),U.viewport(a)}n=J.getFrustum(dt),v(R,y,Pt,G,this.type)}J.isPointLightShadow!==!0&&this.type===er&&_(J,y),J.needsUpdate=!1}g=this.type,p.needsUpdate=!1,s.setRenderTarget(T,P,C)};function _(E,R){let y=t.update(M);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null?E.mapPass=new He(i.x,i.y,{format:Bi,type:un}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),u.uniforms.shadow_pass.value=E.map.depthTexture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(R,null,y,u,M,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(R,null,y,d,M,null)}function S(E,R,y,T){let P=null,C=y.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(C!==void 0)P=C;else if(P=y.isPointLight===!0?l:o,s.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let U=P.uuid,V=R.uuid,F=c[U];F===void 0&&(F={},c[U]=F);let B=F[V];B===void 0&&(B=P.clone(),F[V]=B,R.addEventListener("dispose",A)),P=B}if(P.visible=R.visible,P.wireframe=R.wireframe,T===er?P.side=R.shadowSide!==null?R.shadowSide:R.side:P.side=R.shadowSide!==null?R.shadowSide:f[R.side],P.alphaMap=R.alphaMap,P.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,P.map=R.map,P.clipShadows=R.clipShadows,P.clippingPlanes=R.clippingPlanes,P.clipIntersection=R.clipIntersection,P.displacementMap=R.displacementMap,P.displacementScale=R.displacementScale,P.displacementBias=R.displacementBias,P.wireframeLinewidth=R.wireframeLinewidth,P.linewidth=R.linewidth,y.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let U=s.properties.get(P);U.light=y}return P}function v(E,R,y,T,P){if(E.visible===!1)return;if(E.layers.test(R.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&P===er)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,E.matrixWorld);let V=t.update(E),F=E.material;if(Array.isArray(F)){let B=V.groups;for(let G=0,J=B.length;G<J;G++){let ct=B[G],j=F[ct.materialIndex];if(j&&j.visible){let it=S(E,j,T,P);E.onBeforeShadow(s,E,R,y,V,it,ct),s.renderBufferDirect(y,null,V,it,E,ct),E.onAfterShadow(s,E,R,y,V,it,ct)}}}else if(F.visible){let B=S(E,F,T,P);E.onBeforeShadow(s,E,R,y,V,B,null),s.renderBufferDirect(y,null,V,B,E,null),E.onAfterShadow(s,E,R,y,V,B,null)}}let U=E.children;for(let V=0,F=U.length;V<F;V++)v(U[V],R,y,T,P)}function A(E){E.target.removeEventListener("dispose",A);for(let y in c){let T=c[y],P=E.target.uuid;P in T&&(T[P].dispose(),delete T[P])}}}function l1(s,t){function e(){let O=!1,at=new he,X=null,tt=new he(0,0,0,0);return{setMask:function(Et){X!==Et&&!O&&(s.colorMask(Et,Et,Et,Et),X=Et)},setLocked:function(Et){O=Et},setClear:function(Et,xt,Nt,Ot,ie){ie===!0&&(Et*=Ot,xt*=Ot,Nt*=Ot),at.set(Et,xt,Nt,Ot),tt.equals(at)===!1&&(s.clearColor(Et,xt,Nt,Ot),tt.copy(at))},reset:function(){O=!1,X=null,tt.set(-1,0,0,0)}}}function n(){let O=!1,at=!1,X=null,tt=null,Et=null;return{setReversed:function(xt){if(at!==xt){let Nt=t.get("EXT_clip_control");xt?Nt.clipControlEXT(Nt.LOWER_LEFT_EXT,Nt.ZERO_TO_ONE_EXT):Nt.clipControlEXT(Nt.LOWER_LEFT_EXT,Nt.NEGATIVE_ONE_TO_ONE_EXT),at=xt;let Ot=Et;Et=null,this.setClear(Ot)}},getReversed:function(){return at},setTest:function(xt){xt?W(s.DEPTH_TEST):nt(s.DEPTH_TEST)},setMask:function(xt){X!==xt&&!O&&(s.depthMask(xt),X=xt)},setFunc:function(xt){if(at&&(xt=k0[xt]),tt!==xt){switch(xt){case no:s.depthFunc(s.NEVER);break;case io:s.depthFunc(s.ALWAYS);break;case so:s.depthFunc(s.LESS);break;case Os:s.depthFunc(s.LEQUAL);break;case ro:s.depthFunc(s.EQUAL);break;case ao:s.depthFunc(s.GEQUAL);break;case oo:s.depthFunc(s.GREATER);break;case lo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}tt=xt}},setLocked:function(xt){O=xt},setClear:function(xt){Et!==xt&&(Et=xt,at&&(xt=1-xt),s.clearDepth(xt))},reset:function(){O=!1,X=null,tt=null,Et=null,at=!1}}}function i(){let O=!1,at=null,X=null,tt=null,Et=null,xt=null,Nt=null,Ot=null,ie=null;return{setTest:function(jt){O||(jt?W(s.STENCIL_TEST):nt(s.STENCIL_TEST))},setMask:function(jt){at!==jt&&!O&&(s.stencilMask(jt),at=jt)},setFunc:function(jt,me,Ae){(X!==jt||tt!==me||Et!==Ae)&&(s.stencilFunc(jt,me,Ae),X=jt,tt=me,Et=Ae)},setOp:function(jt,me,Ae){(xt!==jt||Nt!==me||Ot!==Ae)&&(s.stencilOp(jt,me,Ae),xt=jt,Nt=me,Ot=Ae)},setLocked:function(jt){O=jt},setClear:function(jt){ie!==jt&&(s.clearStencil(jt),ie=jt)},reset:function(){O=!1,at=null,X=null,tt=null,Et=null,xt=null,Nt=null,Ot=null,ie=null}}}let r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap,h={},f={},u={},d=new WeakMap,m=[],M=null,p=!1,g=null,_=null,S=null,v=null,A=null,E=null,R=null,y=new kt(0,0,0),T=0,P=!1,C=null,U=null,V=null,F=null,B=null,G=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),J=!1,ct=0,j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(ct=parseFloat(/^WebGL (\d)/.exec(j)[1]),J=ct>=1):j.indexOf("OpenGL ES")!==-1&&(ct=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),J=ct>=2);let it=null,dt={},Pt=s.getParameter(s.SCISSOR_BOX),At=s.getParameter(s.VIEWPORT),I=new he().fromArray(Pt),x=new he().fromArray(At);function $(O,at,X,tt){let Et=new Uint8Array(4),xt=s.createTexture();s.bindTexture(O,xt),s.texParameteri(O,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(O,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Nt=0;Nt<X;Nt++)O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?s.texImage3D(at,0,s.RGBA,1,1,tt,0,s.RGBA,s.UNSIGNED_BYTE,Et):s.texImage2D(at+Nt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Et);return xt}let z={};z[s.TEXTURE_2D]=$(s.TEXTURE_2D,s.TEXTURE_2D,1),z[s.TEXTURE_CUBE_MAP]=$(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),z[s.TEXTURE_2D_ARRAY]=$(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),z[s.TEXTURE_3D]=$(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),W(s.DEPTH_TEST),a.setFunc(Os),bt(!1),Tt(ph),W(s.CULL_FACE),lt(ni);function W(O){h[O]!==!0&&(s.enable(O),h[O]=!0)}function nt(O){h[O]!==!1&&(s.disable(O),h[O]=!1)}function yt(O,at){return u[O]!==at?(s.bindFramebuffer(O,at),u[O]=at,O===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=at),O===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=at),!0):!1}function pt(O,at){let X=m,tt=!1;if(O){X=d.get(at),X===void 0&&(X=[],d.set(at,X));let Et=O.textures;if(X.length!==Et.length||X[0]!==s.COLOR_ATTACHMENT0){for(let xt=0,Nt=Et.length;xt<Nt;xt++)X[xt]=s.COLOR_ATTACHMENT0+xt;X.length=Et.length,tt=!0}}else X[0]!==s.BACK&&(X[0]=s.BACK,tt=!0);tt&&s.drawBuffers(X)}function rt(O){return M!==O?(s.useProgram(O),M=O,!0):!1}let St={[xs]:s.FUNC_ADD,[nd]:s.FUNC_SUBTRACT,[id]:s.FUNC_REVERSE_SUBTRACT};St[sd]=s.MIN,St[rd]=s.MAX;let Z={[ad]:s.ZERO,[od]:s.ONE,[ld]:s.SRC_COLOR,[xh]:s.SRC_ALPHA,[pd]:s.SRC_ALPHA_SATURATE,[fd]:s.DST_COLOR,[ud]:s.DST_ALPHA,[cd]:s.ONE_MINUS_SRC_COLOR,[vh]:s.ONE_MINUS_SRC_ALPHA,[dd]:s.ONE_MINUS_DST_COLOR,[hd]:s.ONE_MINUS_DST_ALPHA,[md]:s.CONSTANT_COLOR,[gd]:s.ONE_MINUS_CONSTANT_COLOR,[xd]:s.CONSTANT_ALPHA,[vd]:s.ONE_MINUS_CONSTANT_ALPHA};function lt(O,at,X,tt,Et,xt,Nt,Ot,ie,jt){if(O===ni){p===!0&&(nt(s.BLEND),p=!1);return}if(p===!1&&(W(s.BLEND),p=!0),O!==ed){if(O!==g||jt!==P){if((_!==xs||A!==xs)&&(s.blendEquation(s.FUNC_ADD),_=xs,A=xs),jt)switch(O){case nr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case gs:s.blendFunc(s.ONE,s.ONE);break;case mh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case gh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Zt("WebGLState: Invalid blending: ",O);break}else switch(O){case nr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case gs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case mh:Zt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gh:Zt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Zt("WebGLState: Invalid blending: ",O);break}S=null,v=null,E=null,R=null,y.set(0,0,0),T=0,g=O,P=jt}return}Et=Et||at,xt=xt||X,Nt=Nt||tt,(at!==_||Et!==A)&&(s.blendEquationSeparate(St[at],St[Et]),_=at,A=Et),(X!==S||tt!==v||xt!==E||Nt!==R)&&(s.blendFuncSeparate(Z[X],Z[tt],Z[xt],Z[Nt]),S=X,v=tt,E=xt,R=Nt),(Ot.equals(y)===!1||ie!==T)&&(s.blendColor(Ot.r,Ot.g,Ot.b,ie),y.copy(Ot),T=ie),g=O,P=!1}function mt(O,at){O.side===Dn?nt(s.CULL_FACE):W(s.CULL_FACE);let X=O.side===cn;at&&(X=!X),bt(X),O.blending===nr&&O.transparent===!1?lt(ni):lt(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),a.setFunc(O.depthFunc),a.setTest(O.depthTest),a.setMask(O.depthWrite),r.setMask(O.colorWrite);let tt=O.stencilWrite;o.setTest(tt),tt&&(o.setMask(O.stencilWriteMask),o.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),o.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Lt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?W(s.SAMPLE_ALPHA_TO_COVERAGE):nt(s.SAMPLE_ALPHA_TO_COVERAGE)}function bt(O){C!==O&&(O?s.frontFace(s.CW):s.frontFace(s.CCW),C=O)}function Tt(O){O!==jf?(W(s.CULL_FACE),O!==U&&(O===ph?s.cullFace(s.BACK):O===Qf?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):nt(s.CULL_FACE),U=O}function Ft(O){O!==V&&(J&&s.lineWidth(O),V=O)}function Lt(O,at,X){O?(W(s.POLYGON_OFFSET_FILL),(F!==at||B!==X)&&(F=at,B=X,a.getReversed()&&(at=-at),s.polygonOffset(at,X))):nt(s.POLYGON_OFFSET_FILL)}function et(O){O?W(s.SCISSOR_TEST):nt(s.SCISSOR_TEST)}function Rt(O){O===void 0&&(O=s.TEXTURE0+G-1),it!==O&&(s.activeTexture(O),it=O)}function w(O,at,X){X===void 0&&(it===null?X=s.TEXTURE0+G-1:X=it);let tt=dt[X];tt===void 0&&(tt={type:void 0,texture:void 0},dt[X]=tt),(tt.type!==O||tt.texture!==at)&&(it!==X&&(s.activeTexture(X),it=X),s.bindTexture(O,at||z[O]),tt.type=O,tt.texture=at)}function K(){let O=dt[it];O!==void 0&&O.type!==void 0&&(s.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function _t(){try{s.compressedTexImage2D(...arguments)}catch(O){Zt("WebGLState:",O)}}function L(){try{s.compressedTexImage3D(...arguments)}catch(O){Zt("WebGLState:",O)}}function b(){try{s.texSubImage2D(...arguments)}catch(O){Zt("WebGLState:",O)}}function H(){try{s.texSubImage3D(...arguments)}catch(O){Zt("WebGLState:",O)}}function Y(){try{s.compressedTexSubImage2D(...arguments)}catch(O){Zt("WebGLState:",O)}}function st(){try{s.compressedTexSubImage3D(...arguments)}catch(O){Zt("WebGLState:",O)}}function Mt(){try{s.texStorage2D(...arguments)}catch(O){Zt("WebGLState:",O)}}function wt(){try{s.texStorage3D(...arguments)}catch(O){Zt("WebGLState:",O)}}function ot(){try{s.texImage2D(...arguments)}catch(O){Zt("WebGLState:",O)}}function gt(){try{s.texImage3D(...arguments)}catch(O){Zt("WebGLState:",O)}}function It(O){return f[O]!==void 0?f[O]:s.getParameter(O)}function zt(O,at){f[O]!==at&&(s.pixelStorei(O,at),f[O]=at)}function Ut(O){I.equals(O)===!1&&(s.scissor(O.x,O.y,O.z,O.w),I.copy(O))}function Dt(O){x.equals(O)===!1&&(s.viewport(O.x,O.y,O.z,O.w),x.copy(O))}function N(O,at){let X=c.get(at);X===void 0&&(X=new WeakMap,c.set(at,X));let tt=X.get(O);tt===void 0&&(tt=s.getUniformBlockIndex(at,O.name),X.set(O,tt))}function q(O,at){let tt=c.get(at).get(O);l.get(at)!==tt&&(s.uniformBlockBinding(at,tt,O.__bindingPointIndex),l.set(at,tt))}function ft(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},f={},it=null,dt={},u={},d=new WeakMap,m=[],M=null,p=!1,g=null,_=null,S=null,v=null,A=null,E=null,R=null,y=new kt(0,0,0),T=0,P=!1,C=null,U=null,V=null,F=null,B=null,I.set(0,0,s.canvas.width,s.canvas.height),x.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:W,disable:nt,bindFramebuffer:yt,drawBuffers:pt,useProgram:rt,setBlending:lt,setMaterial:mt,setFlipSided:bt,setCullFace:Tt,setLineWidth:Ft,setPolygonOffset:Lt,setScissorTest:et,activeTexture:Rt,bindTexture:w,unbindTexture:K,compressedTexImage2D:_t,compressedTexImage3D:L,texImage2D:ot,texImage3D:gt,pixelStorei:zt,getParameter:It,updateUBOMapping:N,uniformBlockBinding:q,texStorage2D:Mt,texStorage3D:wt,texSubImage2D:b,texSubImage3D:H,compressedTexSubImage2D:Y,compressedTexSubImage3D:st,scissor:Ut,viewport:Dt,reset:ft}}function c1(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ct,h=new WeakMap,f=new Set,u,d=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function M(L,b){return m?new OffscreenCanvas(L,b):Hr("canvas")}function p(L,b,H){let Y=1,st=_t(L);if((st.width>H||st.height>H)&&(Y=H/Math.max(st.width,st.height)),Y<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let Mt=Math.floor(Y*st.width),wt=Math.floor(Y*st.height);u===void 0&&(u=M(Mt,wt));let ot=b?M(Mt,wt):u;return ot.width=Mt,ot.height=wt,ot.getContext("2d").drawImage(L,0,0,Mt,wt),Bt("WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+Mt+"x"+wt+")."),ot}else return"data"in L&&Bt("WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),L;return L}function g(L){return L.generateMipmaps}function _(L){s.generateMipmap(L)}function S(L){return L.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?s.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function v(L,b,H,Y,st,Mt=!1){if(L!==null){if(s[L]!==void 0)return s[L];Bt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let wt;Y&&(wt=t.get("EXT_texture_norm16"),wt||Bt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ot=b;if(b===s.RED&&(H===s.FLOAT&&(ot=s.R32F),H===s.HALF_FLOAT&&(ot=s.R16F),H===s.UNSIGNED_BYTE&&(ot=s.R8),H===s.UNSIGNED_SHORT&&wt&&(ot=wt.R16_EXT),H===s.SHORT&&wt&&(ot=wt.R16_SNORM_EXT)),b===s.RED_INTEGER&&(H===s.UNSIGNED_BYTE&&(ot=s.R8UI),H===s.UNSIGNED_SHORT&&(ot=s.R16UI),H===s.UNSIGNED_INT&&(ot=s.R32UI),H===s.BYTE&&(ot=s.R8I),H===s.SHORT&&(ot=s.R16I),H===s.INT&&(ot=s.R32I)),b===s.RG&&(H===s.FLOAT&&(ot=s.RG32F),H===s.HALF_FLOAT&&(ot=s.RG16F),H===s.UNSIGNED_BYTE&&(ot=s.RG8),H===s.UNSIGNED_SHORT&&wt&&(ot=wt.RG16_EXT),H===s.SHORT&&wt&&(ot=wt.RG16_SNORM_EXT)),b===s.RG_INTEGER&&(H===s.UNSIGNED_BYTE&&(ot=s.RG8UI),H===s.UNSIGNED_SHORT&&(ot=s.RG16UI),H===s.UNSIGNED_INT&&(ot=s.RG32UI),H===s.BYTE&&(ot=s.RG8I),H===s.SHORT&&(ot=s.RG16I),H===s.INT&&(ot=s.RG32I)),b===s.RGB_INTEGER&&(H===s.UNSIGNED_BYTE&&(ot=s.RGB8UI),H===s.UNSIGNED_SHORT&&(ot=s.RGB16UI),H===s.UNSIGNED_INT&&(ot=s.RGB32UI),H===s.BYTE&&(ot=s.RGB8I),H===s.SHORT&&(ot=s.RGB16I),H===s.INT&&(ot=s.RGB32I)),b===s.RGBA_INTEGER&&(H===s.UNSIGNED_BYTE&&(ot=s.RGBA8UI),H===s.UNSIGNED_SHORT&&(ot=s.RGBA16UI),H===s.UNSIGNED_INT&&(ot=s.RGBA32UI),H===s.BYTE&&(ot=s.RGBA8I),H===s.SHORT&&(ot=s.RGBA16I),H===s.INT&&(ot=s.RGBA32I)),b===s.RGB&&(H===s.UNSIGNED_SHORT&&wt&&(ot=wt.RGB16_EXT),H===s.SHORT&&wt&&(ot=wt.RGB16_SNORM_EXT),H===s.UNSIGNED_INT_5_9_9_9_REV&&(ot=s.RGB9_E5),H===s.UNSIGNED_INT_10F_11F_11F_REV&&(ot=s.R11F_G11F_B10F)),b===s.RGBA){let gt=Mt?Vr:le.getTransfer(st);H===s.FLOAT&&(ot=s.RGBA32F),H===s.HALF_FLOAT&&(ot=s.RGBA16F),H===s.UNSIGNED_BYTE&&(ot=gt===xe?s.SRGB8_ALPHA8:s.RGBA8),H===s.UNSIGNED_SHORT&&wt&&(ot=wt.RGBA16_EXT),H===s.SHORT&&wt&&(ot=wt.RGBA16_SNORM_EXT),H===s.UNSIGNED_SHORT_4_4_4_4&&(ot=s.RGBA4),H===s.UNSIGNED_SHORT_5_5_5_1&&(ot=s.RGB5_A1)}return(ot===s.R16F||ot===s.R32F||ot===s.RG16F||ot===s.RG32F||ot===s.RGBA16F||ot===s.RGBA32F)&&t.get("EXT_color_buffer_float"),ot}function A(L,b){let H;return L?b===null||b===Un||b===ar?H=s.DEPTH24_STENCIL8:b===an?H=s.DEPTH32F_STENCIL8:b===rr&&(H=s.DEPTH24_STENCIL8,Bt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Un||b===ar?H=s.DEPTH_COMPONENT24:b===an?H=s.DEPTH_COMPONENT32F:b===rr&&(H=s.DEPTH_COMPONENT16),H}function E(L,b){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==Ce&&L.minFilter!==ge?Math.log2(Math.max(b.width,b.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?b.mipmaps.length:1}function R(L){let b=L.target;b.removeEventListener("dispose",R),T(b),b.isVideoTexture&&h.delete(b),b.isHTMLTexture&&f.delete(b)}function y(L){let b=L.target;b.removeEventListener("dispose",y),C(b)}function T(L){let b=n.get(L);if(b.__webglInit===void 0)return;let H=L.source,Y=d.get(H);if(Y){let st=Y[b.__cacheKey];st.usedTimes--,st.usedTimes===0&&P(L),Object.keys(Y).length===0&&d.delete(H)}n.remove(L)}function P(L){let b=n.get(L);s.deleteTexture(b.__webglTexture);let H=L.source,Y=d.get(H);delete Y[b.__cacheKey],a.memory.textures--}function C(L){let b=n.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),n.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(b.__webglFramebuffer[Y]))for(let st=0;st<b.__webglFramebuffer[Y].length;st++)s.deleteFramebuffer(b.__webglFramebuffer[Y][st]);else s.deleteFramebuffer(b.__webglFramebuffer[Y]);b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer[Y])}else{if(Array.isArray(b.__webglFramebuffer))for(let Y=0;Y<b.__webglFramebuffer.length;Y++)s.deleteFramebuffer(b.__webglFramebuffer[Y]);else s.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&s.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Y=0;Y<b.__webglColorRenderbuffer.length;Y++)b.__webglColorRenderbuffer[Y]&&s.deleteRenderbuffer(b.__webglColorRenderbuffer[Y]);b.__webglDepthRenderbuffer&&s.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let H=L.textures;for(let Y=0,st=H.length;Y<st;Y++){let Mt=n.get(H[Y]);Mt.__webglTexture&&(s.deleteTexture(Mt.__webglTexture),a.memory.textures--),n.remove(H[Y])}n.remove(L)}let U=0;function V(){U=0}function F(){return U}function B(L){U=L}function G(){let L=U;return L>=i.maxTextures&&Bt("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+i.maxTextures),U+=1,L}function J(L){let b=[];return b.push(L.wrapS),b.push(L.wrapT),b.push(L.wrapR||0),b.push(L.magFilter),b.push(L.minFilter),b.push(L.anisotropy),b.push(L.internalFormat),b.push(L.format),b.push(L.type),b.push(L.generateMipmaps),b.push(L.premultiplyAlpha),b.push(L.flipY),b.push(L.unpackAlignment),b.push(L.colorSpace),b.join()}function ct(L,b){let H=n.get(L);if(L.isVideoTexture&&w(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&H.__version!==L.version){let Y=L.image;if(Y===null)Bt("WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)Bt("WebGLRenderer: Texture marked for update but image is incomplete");else{nt(H,L,b);return}}else L.isExternalTexture&&(H.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,H.__webglTexture,s.TEXTURE0+b)}function j(L,b){let H=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&H.__version!==L.version){nt(H,L,b);return}else L.isExternalTexture&&(H.__webglTexture=L.sourceTexture?L.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,H.__webglTexture,s.TEXTURE0+b)}function it(L,b){let H=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&H.__version!==L.version){nt(H,L,b);return}e.bindTexture(s.TEXTURE_3D,H.__webglTexture,s.TEXTURE0+b)}function dt(L,b){let H=n.get(L);if(L.isCubeDepthTexture!==!0&&L.version>0&&H.__version!==L.version){yt(H,L,b);return}e.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture,s.TEXTURE0+b)}let Pt={[ji]:s.REPEAT,[mn]:s.CLAMP_TO_EDGE,[zr]:s.MIRRORED_REPEAT},At={[Ce]:s.NEAREST,[wh]:s.NEAREST_MIPMAP_NEAREST,[sr]:s.NEAREST_MIPMAP_LINEAR,[ge]:s.LINEAR,[_a]:s.LINEAR_MIPMAP_NEAREST,[si]:s.LINEAR_MIPMAP_LINEAR},I={[Cd]:s.NEVER,[Nd]:s.ALWAYS,[Rd]:s.LESS,[Ql]:s.LEQUAL,[Id]:s.EQUAL,[tc]:s.GEQUAL,[Pd]:s.GREATER,[Ld]:s.NOTEQUAL};function x(L,b){if(b.type===an&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===ge||b.magFilter===_a||b.magFilter===sr||b.magFilter===si||b.minFilter===ge||b.minFilter===_a||b.minFilter===sr||b.minFilter===si)&&Bt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(L,s.TEXTURE_WRAP_S,Pt[b.wrapS]),s.texParameteri(L,s.TEXTURE_WRAP_T,Pt[b.wrapT]),(L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY)&&s.texParameteri(L,s.TEXTURE_WRAP_R,Pt[b.wrapR]),s.texParameteri(L,s.TEXTURE_MAG_FILTER,At[b.magFilter]),s.texParameteri(L,s.TEXTURE_MIN_FILTER,At[b.minFilter]),b.compareFunction&&(s.texParameteri(L,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(L,s.TEXTURE_COMPARE_FUNC,I[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Ce||b.minFilter!==sr&&b.minFilter!==si||b.type===an&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");s.texParameterf(L,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,i.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function $(L,b){let H=!1;L.__webglInit===void 0&&(L.__webglInit=!0,b.addEventListener("dispose",R));let Y=b.source,st=d.get(Y);st===void 0&&(st={},d.set(Y,st));let Mt=J(b);if(Mt!==L.__cacheKey){st[Mt]===void 0&&(st[Mt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,H=!0),st[Mt].usedTimes++;let wt=st[L.__cacheKey];wt!==void 0&&(st[L.__cacheKey].usedTimes--,wt.usedTimes===0&&P(b)),L.__cacheKey=Mt,L.__webglTexture=st[Mt].texture}return H}function z(L,b,H){return Math.floor(Math.floor(L/H)/b)}function W(L,b,H,Y){let Mt=L.updateRanges;if(Mt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,b.width,b.height,H,Y,b.data);else{Mt.sort((zt,Ut)=>zt.start-Ut.start);let wt=0;for(let zt=1;zt<Mt.length;zt++){let Ut=Mt[wt],Dt=Mt[zt],N=Ut.start+Ut.count,q=z(Dt.start,b.width,4),ft=z(Ut.start,b.width,4);Dt.start<=N+1&&q===ft&&z(Dt.start+Dt.count-1,b.width,4)===q?Ut.count=Math.max(Ut.count,Dt.start+Dt.count-Ut.start):(++wt,Mt[wt]=Dt)}Mt.length=wt+1;let ot=e.getParameter(s.UNPACK_ROW_LENGTH),gt=e.getParameter(s.UNPACK_SKIP_PIXELS),It=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,b.width);for(let zt=0,Ut=Mt.length;zt<Ut;zt++){let Dt=Mt[zt],N=Math.floor(Dt.start/4),q=Math.ceil(Dt.count/4),ft=N%b.width,O=Math.floor(N/b.width),at=q,X=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,ft),e.pixelStorei(s.UNPACK_SKIP_ROWS,O),e.texSubImage2D(s.TEXTURE_2D,0,ft,O,at,X,H,Y,b.data)}L.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,ot),e.pixelStorei(s.UNPACK_SKIP_PIXELS,gt),e.pixelStorei(s.UNPACK_SKIP_ROWS,It)}}function nt(L,b,H){let Y=s.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Y=s.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Y=s.TEXTURE_3D);let st=$(L,b),Mt=b.source;e.bindTexture(Y,L.__webglTexture,s.TEXTURE0+H);let wt=n.get(Mt);if(Mt.version!==wt.__version||st===!0){if(e.activeTexture(s.TEXTURE0+H),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let X=le.getPrimaries(le.workingColorSpace),tt=b.colorSpace===gi?null:le.getPrimaries(b.colorSpace),Et=b.colorSpace===gi||X===tt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Et)}e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment);let gt=p(b.image,!1,i.maxTextureSize);gt=K(b,gt);let It=r.convert(b.format,b.colorSpace),zt=r.convert(b.type),Ut=v(b.internalFormat,It,zt,b.normalized,b.colorSpace,b.isVideoTexture);x(Y,b);let Dt,N=b.mipmaps,q=b.isVideoTexture!==!0,ft=wt.__version===void 0||st===!0,O=Mt.dataReady,at=E(b,gt);if(b.isDepthTexture)Ut=A(b.format===zi,b.type),ft&&(q?e.texStorage2D(s.TEXTURE_2D,1,Ut,gt.width,gt.height):e.texImage2D(s.TEXTURE_2D,0,Ut,gt.width,gt.height,0,It,zt,null));else if(b.isDataTexture)if(N.length>0){q&&ft&&e.texStorage2D(s.TEXTURE_2D,at,Ut,N[0].width,N[0].height);for(let X=0,tt=N.length;X<tt;X++)Dt=N[X],q?O&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,Dt.width,Dt.height,It,zt,Dt.data):e.texImage2D(s.TEXTURE_2D,X,Ut,Dt.width,Dt.height,0,It,zt,Dt.data);b.generateMipmaps=!1}else q?(ft&&e.texStorage2D(s.TEXTURE_2D,at,Ut,gt.width,gt.height),O&&W(b,gt,It,zt)):e.texImage2D(s.TEXTURE_2D,0,Ut,gt.width,gt.height,0,It,zt,gt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){q&&ft&&e.texStorage3D(s.TEXTURE_2D_ARRAY,at,Ut,N[0].width,N[0].height,gt.depth);for(let X=0,tt=N.length;X<tt;X++)if(Dt=N[X],b.format!==Ke)if(It!==null)if(q){if(O)if(b.layerUpdates.size>0){let Et=Uh(Dt.width,Dt.height,b.format,b.type);for(let xt of b.layerUpdates){let Nt=Dt.data.subarray(xt*Et/Dt.data.BYTES_PER_ELEMENT,(xt+1)*Et/Dt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,xt,Dt.width,Dt.height,1,It,Nt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,Dt.width,Dt.height,gt.depth,It,Dt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,X,Ut,Dt.width,Dt.height,gt.depth,0,Dt.data,0,0);else Bt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else q?O&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,Dt.width,Dt.height,gt.depth,It,zt,Dt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,X,Ut,Dt.width,Dt.height,gt.depth,0,It,zt,Dt.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{q&&ft&&e.texStorage2D(s.TEXTURE_2D,at,Ut,N[0].width,N[0].height);for(let X=0,tt=N.length;X<tt;X++)Dt=N[X],b.format!==Ke?It!==null?q?O&&e.compressedTexSubImage2D(s.TEXTURE_2D,X,0,0,Dt.width,Dt.height,It,Dt.data):e.compressedTexImage2D(s.TEXTURE_2D,X,Ut,Dt.width,Dt.height,0,Dt.data):Bt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):q?O&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,Dt.width,Dt.height,It,zt,Dt.data):e.texImage2D(s.TEXTURE_2D,X,Ut,Dt.width,Dt.height,0,It,zt,Dt.data)}else if(b.isDataArrayTexture)if(q){if(ft&&e.texStorage3D(s.TEXTURE_2D_ARRAY,at,Ut,gt.width,gt.height,gt.depth),O)if(b.layerUpdates.size>0){let X=Uh(gt.width,gt.height,b.format,b.type);for(let tt of b.layerUpdates){let Et=gt.data.subarray(tt*X/gt.data.BYTES_PER_ELEMENT,(tt+1)*X/gt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,tt,gt.width,gt.height,1,It,zt,Et)}b.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,gt.width,gt.height,gt.depth,It,zt,gt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ut,gt.width,gt.height,gt.depth,0,It,zt,gt.data);else if(b.isData3DTexture)q?(ft&&e.texStorage3D(s.TEXTURE_3D,at,Ut,gt.width,gt.height,gt.depth),O&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,gt.width,gt.height,gt.depth,It,zt,gt.data)):e.texImage3D(s.TEXTURE_3D,0,Ut,gt.width,gt.height,gt.depth,0,It,zt,gt.data);else if(b.isFramebufferTexture){if(ft)if(q)e.texStorage2D(s.TEXTURE_2D,at,Ut,gt.width,gt.height);else{let X=gt.width,tt=gt.height;for(let Et=0;Et<at;Et++)e.texImage2D(s.TEXTURE_2D,Et,Ut,X,tt,0,It,zt,null),X>>=1,tt>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in s){let X=s.canvas;if(X.hasAttribute("layoutsubtree")||X.setAttribute("layoutsubtree","true"),gt.parentNode!==X){X.appendChild(gt),f.add(b),X.onpaint=tt=>{let Et=tt.changedElements;for(let xt of f)Et.includes(xt.image)&&(xt.needsUpdate=!0)},X.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,gt);else{let Et=s.RGBA,xt=s.RGBA,Nt=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,Et,xt,Nt,gt)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(N.length>0){if(q&&ft){let X=_t(N[0]);e.texStorage2D(s.TEXTURE_2D,at,Ut,X.width,X.height)}for(let X=0,tt=N.length;X<tt;X++)Dt=N[X],q?O&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,It,zt,Dt):e.texImage2D(s.TEXTURE_2D,X,Ut,It,zt,Dt);b.generateMipmaps=!1}else if(q){if(ft){let X=_t(gt);e.texStorage2D(s.TEXTURE_2D,at,Ut,X.width,X.height)}O&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,It,zt,gt)}else e.texImage2D(s.TEXTURE_2D,0,Ut,It,zt,gt);g(b)&&_(Y),wt.__version=Mt.version,b.onUpdate&&b.onUpdate(b)}L.__version=b.version}function yt(L,b,H){if(b.image.length!==6)return;let Y=$(L,b),st=b.source;e.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+H);let Mt=n.get(st);if(st.version!==Mt.__version||Y===!0){e.activeTexture(s.TEXTURE0+H);let wt=le.getPrimaries(le.workingColorSpace),ot=b.colorSpace===gi?null:le.getPrimaries(b.colorSpace),gt=b.colorSpace===gi||wt===ot?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);let It=b.isCompressedTexture||b.image[0].isCompressedTexture,zt=b.image[0]&&b.image[0].isDataTexture,Ut=[];for(let xt=0;xt<6;xt++)!It&&!zt?Ut[xt]=p(b.image[xt],!0,i.maxCubemapSize):Ut[xt]=zt?b.image[xt].image:b.image[xt],Ut[xt]=K(b,Ut[xt]);let Dt=Ut[0],N=r.convert(b.format,b.colorSpace),q=r.convert(b.type),ft=v(b.internalFormat,N,q,b.normalized,b.colorSpace),O=b.isVideoTexture!==!0,at=Mt.__version===void 0||Y===!0,X=st.dataReady,tt=E(b,Dt);x(s.TEXTURE_CUBE_MAP,b);let Et;if(It){O&&at&&e.texStorage2D(s.TEXTURE_CUBE_MAP,tt,ft,Dt.width,Dt.height);for(let xt=0;xt<6;xt++){Et=Ut[xt].mipmaps;for(let Nt=0;Nt<Et.length;Nt++){let Ot=Et[Nt];b.format!==Ke?N!==null?O?X&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt,0,0,Ot.width,Ot.height,N,Ot.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt,ft,Ot.width,Ot.height,0,Ot.data):Bt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?X&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt,0,0,Ot.width,Ot.height,N,q,Ot.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt,ft,Ot.width,Ot.height,0,N,q,Ot.data)}}}else{if(Et=b.mipmaps,O&&at){Et.length>0&&tt++;let xt=_t(Ut[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,tt,ft,xt.width,xt.height)}for(let xt=0;xt<6;xt++)if(zt){O?X&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,0,0,Ut[xt].width,Ut[xt].height,N,q,Ut[xt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,ft,Ut[xt].width,Ut[xt].height,0,N,q,Ut[xt].data);for(let Nt=0;Nt<Et.length;Nt++){let ie=Et[Nt].image[xt].image;O?X&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt+1,0,0,ie.width,ie.height,N,q,ie.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt+1,ft,ie.width,ie.height,0,N,q,ie.data)}}else{O?X&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,0,0,N,q,Ut[xt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,ft,N,q,Ut[xt]);for(let Nt=0;Nt<Et.length;Nt++){let Ot=Et[Nt];O?X&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt+1,0,0,N,q,Ot.image[xt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Nt+1,ft,N,q,Ot.image[xt])}}}g(b)&&_(s.TEXTURE_CUBE_MAP),Mt.__version=st.version,b.onUpdate&&b.onUpdate(b)}L.__version=b.version}function pt(L,b,H,Y,st,Mt){let wt=r.convert(H.format,H.colorSpace),ot=r.convert(H.type),gt=v(H.internalFormat,wt,ot,H.normalized,H.colorSpace),It=n.get(b),zt=n.get(H);if(zt.__renderTarget=b,!It.__hasExternalTextures){let Ut=Math.max(1,b.width>>Mt),Dt=Math.max(1,b.height>>Mt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,Mt,gt,Ut,Dt,b.depth,0,wt,ot,null):e.texImage2D(st,Mt,gt,Ut,Dt,0,wt,ot,null)}e.bindFramebuffer(s.FRAMEBUFFER,L),Rt(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Y,st,zt.__webglTexture,0,et(b)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Y,st,zt.__webglTexture,Mt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function rt(L,b,H){if(s.bindRenderbuffer(s.RENDERBUFFER,L),b.depthBuffer){let Y=b.depthTexture,st=Y&&Y.isDepthTexture?Y.type:null,Mt=A(b.stencilBuffer,st),wt=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Rt(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,et(b),Mt,b.width,b.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,et(b),Mt,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,Mt,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,wt,s.RENDERBUFFER,L)}else{let Y=b.textures;for(let st=0;st<Y.length;st++){let Mt=Y[st],wt=r.convert(Mt.format,Mt.colorSpace),ot=r.convert(Mt.type),gt=v(Mt.internalFormat,wt,ot,Mt.normalized,Mt.colorSpace);Rt(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,et(b),gt,b.width,b.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,et(b),gt,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,gt,b.width,b.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function St(L,b,H){let Y=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,L),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let st=n.get(b.depthTexture);if(st.__renderTarget=b,(!st.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),Y){if(st.__webglInit===void 0&&(st.__webglInit=!0,b.depthTexture.addEventListener("dispose",R)),st.__webglTexture===void 0){st.__webglTexture=s.createTexture(),e.bindTexture(s.TEXTURE_CUBE_MAP,st.__webglTexture),x(s.TEXTURE_CUBE_MAP,b.depthTexture);let It=r.convert(b.depthTexture.format),zt=r.convert(b.depthTexture.type),Ut;b.depthTexture.format===Qn?Ut=s.DEPTH_COMPONENT24:b.depthTexture.format===zi&&(Ut=s.DEPTH24_STENCIL8);for(let Dt=0;Dt<6;Dt++)s.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,Ut,b.width,b.height,0,It,zt,null)}}else ct(b.depthTexture,0);let Mt=st.__webglTexture,wt=et(b),ot=Y?s.TEXTURE_CUBE_MAP_POSITIVE_X+H:s.TEXTURE_2D,gt=b.depthTexture.format===zi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(b.depthTexture.format===Qn)Rt(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,gt,ot,Mt,0,wt):s.framebufferTexture2D(s.FRAMEBUFFER,gt,ot,Mt,0);else if(b.depthTexture.format===zi)Rt(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,gt,ot,Mt,0,wt):s.framebufferTexture2D(s.FRAMEBUFFER,gt,ot,Mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Z(L){let b=n.get(L),H=L.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==L.depthTexture){let Y=L.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Y){let st=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Y.removeEventListener("dispose",st)};Y.addEventListener("dispose",st),b.__depthDisposeCallback=st}b.__boundDepthTexture=Y}if(L.depthTexture&&!b.__autoAllocateDepthBuffer)if(H)for(let Y=0;Y<6;Y++)St(b.__webglFramebuffer[Y],L,Y);else{let Y=L.texture.mipmaps;Y&&Y.length>0?St(b.__webglFramebuffer[0],L,0):St(b.__webglFramebuffer,L,0)}else if(H){b.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[Y]),b.__webglDepthbuffer[Y]===void 0)b.__webglDepthbuffer[Y]=s.createRenderbuffer(),rt(b.__webglDepthbuffer[Y],L,!1);else{let st=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Mt=b.__webglDepthbuffer[Y];s.bindRenderbuffer(s.RENDERBUFFER,Mt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,Mt)}}else{let Y=L.texture.mipmaps;if(Y&&Y.length>0?e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=s.createRenderbuffer(),rt(b.__webglDepthbuffer,L,!1);else{let st=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Mt=b.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Mt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,Mt)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function lt(L,b,H){let Y=n.get(L);b!==void 0&&pt(Y.__webglFramebuffer,L,L.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),H!==void 0&&Z(L)}function mt(L){let b=L.texture,H=n.get(L),Y=n.get(b);L.addEventListener("dispose",y);let st=L.textures,Mt=L.isWebGLCubeRenderTarget===!0,wt=st.length>1;if(wt||(Y.__webglTexture===void 0&&(Y.__webglTexture=s.createTexture()),Y.__version=b.version,a.memory.textures++),Mt){H.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(b.mipmaps&&b.mipmaps.length>0){H.__webglFramebuffer[ot]=[];for(let gt=0;gt<b.mipmaps.length;gt++)H.__webglFramebuffer[ot][gt]=s.createFramebuffer()}else H.__webglFramebuffer[ot]=s.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){H.__webglFramebuffer=[];for(let ot=0;ot<b.mipmaps.length;ot++)H.__webglFramebuffer[ot]=s.createFramebuffer()}else H.__webglFramebuffer=s.createFramebuffer();if(wt)for(let ot=0,gt=st.length;ot<gt;ot++){let It=n.get(st[ot]);It.__webglTexture===void 0&&(It.__webglTexture=s.createTexture(),a.memory.textures++)}if(L.samples>0&&Rt(L)===!1){H.__webglMultisampledFramebuffer=s.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let ot=0;ot<st.length;ot++){let gt=st[ot];H.__webglColorRenderbuffer[ot]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,H.__webglColorRenderbuffer[ot]);let It=r.convert(gt.format,gt.colorSpace),zt=r.convert(gt.type),Ut=v(gt.internalFormat,It,zt,gt.normalized,gt.colorSpace,L.isXRRenderTarget===!0),Dt=et(L);s.renderbufferStorageMultisample(s.RENDERBUFFER,Dt,Ut,L.width,L.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,H.__webglColorRenderbuffer[ot])}s.bindRenderbuffer(s.RENDERBUFFER,null),L.depthBuffer&&(H.__webglDepthRenderbuffer=s.createRenderbuffer(),rt(H.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Mt){e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture),x(s.TEXTURE_CUBE_MAP,b);for(let ot=0;ot<6;ot++)if(b.mipmaps&&b.mipmaps.length>0)for(let gt=0;gt<b.mipmaps.length;gt++)pt(H.__webglFramebuffer[ot][gt],L,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ot,gt);else pt(H.__webglFramebuffer[ot],L,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);g(b)&&_(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(wt){for(let ot=0,gt=st.length;ot<gt;ot++){let It=st[ot],zt=n.get(It),Ut=s.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(Ut=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Ut,zt.__webglTexture),x(Ut,It),pt(H.__webglFramebuffer,L,It,s.COLOR_ATTACHMENT0+ot,Ut,0),g(It)&&_(Ut)}e.unbindTexture()}else{let ot=s.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ot=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ot,Y.__webglTexture),x(ot,b),b.mipmaps&&b.mipmaps.length>0)for(let gt=0;gt<b.mipmaps.length;gt++)pt(H.__webglFramebuffer[gt],L,b,s.COLOR_ATTACHMENT0,ot,gt);else pt(H.__webglFramebuffer,L,b,s.COLOR_ATTACHMENT0,ot,0);g(b)&&_(ot),e.unbindTexture()}L.depthBuffer&&Z(L)}function bt(L){let b=L.textures;for(let H=0,Y=b.length;H<Y;H++){let st=b[H];if(g(st)){let Mt=S(L),wt=n.get(st).__webglTexture;e.bindTexture(Mt,wt),_(Mt),e.unbindTexture()}}}let Tt=[],Ft=[];function Lt(L){if(L.samples>0){if(Rt(L)===!1){let b=L.textures,H=L.width,Y=L.height,st=s.COLOR_BUFFER_BIT,Mt=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,wt=n.get(L),ot=b.length>1;if(ot)for(let It=0;It<b.length;It++)e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+It,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+It,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,wt.__webglMultisampledFramebuffer);let gt=L.texture.mipmaps;gt&&gt.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,wt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let It=0;It<b.length;It++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),ot){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,wt.__webglColorRenderbuffer[It]);let zt=n.get(b[It]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,zt,0)}s.blitFramebuffer(0,0,H,Y,0,0,H,Y,st,s.NEAREST),l===!0&&(Tt.length=0,Ft.length=0,Tt.push(s.COLOR_ATTACHMENT0+It),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&(Tt.push(Mt),Ft.push(Mt),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,Ft)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Tt))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ot)for(let It=0;It<b.length;It++){e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+It,s.RENDERBUFFER,wt.__webglColorRenderbuffer[It]);let zt=n.get(b[It]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+It,s.TEXTURE_2D,zt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,wt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&l){let b=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[b])}}}function et(L){return Math.min(i.maxSamples,L.samples)}function Rt(L){let b=n.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function w(L){let b=a.render.frame;h.get(L)!==b&&(h.set(L,b),L.update())}function K(L,b){let H=L.colorSpace,Y=L.format,st=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||H!==Qi&&H!==gi&&(le.getTransfer(H)===xe?(Y!==Ke||st!==xn)&&Bt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Zt("WebGLTextures: Unsupported texture color space:",H)),b}function _t(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=G,this.resetTextureUnits=V,this.getTextureUnits=F,this.setTextureUnits=B,this.setTexture2D=ct,this.setTexture2DArray=j,this.setTexture3D=it,this.setTextureCube=dt,this.rebindTextures=lt,this.setupRenderTarget=mt,this.updateRenderTargetMipmap=bt,this.updateMultisampleRenderTarget=Lt,this.setupDepthRenderbuffer=Z,this.setupFrameBufferTexture=pt,this.useMultisampledRTT=Rt,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function Tg(s,t){function e(n,i=gi){let r,a=le.getTransfer(i);if(n===xn)return s.UNSIGNED_BYTE;if(n===xl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===vl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Rh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Ih)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ah)return s.BYTE;if(n===Ch)return s.SHORT;if(n===rr)return s.UNSIGNED_SHORT;if(n===gl)return s.INT;if(n===Un)return s.UNSIGNED_INT;if(n===an)return s.FLOAT;if(n===un)return s.HALF_FLOAT;if(n===Ph)return s.ALPHA;if(n===Lh)return s.RGB;if(n===Ke)return s.RGBA;if(n===Qn)return s.DEPTH_COMPONENT;if(n===zi)return s.DEPTH_STENCIL;if(n===_l)return s.RED;if(n===ya)return s.RED_INTEGER;if(n===Bi)return s.RG;if(n===yl)return s.RG_INTEGER;if(n===Ml)return s.RGBA_INTEGER;if(n===Ma||n===ba||n===Sa||n===Ea)if(a===xe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ma)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ma)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ba)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Sa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ea)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===bl||n===Sl||n===El||n===Tl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===bl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Sl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===El)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Tl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===wl||n===Al||n===Cl||n===Rl||n===Il||n===Ta||n===Pl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===wl||n===Al)return a===xe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Cl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Rl)return r.COMPRESSED_R11_EAC;if(n===Il)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ta)return r.COMPRESSED_RG11_EAC;if(n===Pl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ll||n===Nl||n===Dl||n===Ul||n===Fl||n===Ol||n===zl||n===Bl||n===kl||n===Vl||n===Hl||n===Gl||n===Wl||n===Xl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ll)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Nl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Dl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ul)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Fl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ol)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===zl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Bl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===kl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Vl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Hl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Gl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Wl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Xl)return a===xe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ql||n===Yl||n===Jl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ql)return a===xe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Yl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Jl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Zl||n===$l||n===wa||n===Kl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Zl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===$l)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Kl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ar?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}function d1(s,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,Od(s)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function i(p,g,_,S,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),f(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),u(p,g),g.isMeshPhysicalMaterial&&d(p,g,v)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),M(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,_,S):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===cn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===cn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let _=t.get(g),S=_.envMap,v=_.envMapRotation;S&&(p.envMap.value=S,p.envMapRotation.value.setFromMatrix4(f1.makeRotationFromEuler(v)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(wg),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,_,S){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*_,p.scale.value=S*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function f(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function u(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,_){p.ior.value=g.ior,g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===cn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=_.texture,p.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function M(p,g){let _=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(_.matrixWorld),p.nearDistance.value=_.shadow.camera.near,p.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function p1(s,t,e,n){let i={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,A){let E=A.program;n.uniformBlockBinding(v,E)}function c(v,A){let E=i[v.id];E===void 0&&(p(v),E=h(v),i[v.id]=E,v.addEventListener("dispose",_));let R=A.program;n.updateUBOMapping(v,R);let y=t.render.frame;r[v.id]!==y&&(u(v),r[v.id]=y)}function h(v){let A=f();v.__bindingPointIndex=A;let E=s.createBuffer(),R=v.__size,y=v.usage;return s.bindBuffer(s.UNIFORM_BUFFER,E),s.bufferData(s.UNIFORM_BUFFER,R,y),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,A,E),E}function f(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return Zt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){let A=i[v.id],E=v.uniforms,R=v.__cache;s.bindBuffer(s.UNIFORM_BUFFER,A);for(let y=0,T=E.length;y<T;y++){let P=E[y];if(Array.isArray(P))for(let C=0,U=P.length;C<U;C++)d(P[C],y,C,R);else d(P,y,0,R)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(v,A,E,R){if(M(v,A,E,R)===!0){let y=v.__offset,T=v.value;if(Array.isArray(T)){let P=0;for(let C=0;C<T.length;C++){let U=T[C],V=g(U);m(U,v.__data,P),typeof U!="number"&&typeof U!="boolean"&&!U.isMatrix3&&!ArrayBuffer.isView(U)&&(P+=V.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(T,v.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,y,v.__data)}}function m(v,A,E){typeof v=="number"||typeof v=="boolean"?A[0]=v:v.isMatrix3?(A[0]=v.elements[0],A[1]=v.elements[1],A[2]=v.elements[2],A[3]=0,A[4]=v.elements[3],A[5]=v.elements[4],A[6]=v.elements[5],A[7]=0,A[8]=v.elements[6],A[9]=v.elements[7],A[10]=v.elements[8],A[11]=0):ArrayBuffer.isView(v)?A.set(new v.constructor(v.buffer,v.byteOffset,A.length)):v.toArray(A,E)}function M(v,A,E,R){let y=v.value,T=A+"_"+E;if(R[T]===void 0)return typeof y=="number"||typeof y=="boolean"?R[T]=y:ArrayBuffer.isView(y)?R[T]=y.slice():R[T]=y.clone(),!0;{let P=R[T];if(typeof y=="number"||typeof y=="boolean"){if(P!==y)return R[T]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(P.equals(y)===!1)return P.copy(y),!0}}return!1}function p(v){let A=v.uniforms,E=0,R=16;for(let T=0,P=A.length;T<P;T++){let C=Array.isArray(A[T])?A[T]:[A[T]];for(let U=0,V=C.length;U<V;U++){let F=C[U],B=Array.isArray(F.value)?F.value:[F.value];for(let G=0,J=B.length;G<J;G++){let ct=B[G],j=g(ct),it=E%R,dt=it%j.boundary,Pt=it+dt;E+=dt,Pt!==0&&R-Pt<j.storage&&(E+=R-Pt),F.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=E,E+=j.storage}}}let y=E%R;return y>0&&(E+=R-y),v.__size=E,v.__cache={},this}function g(v){let A={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(A.boundary=4,A.storage=4):v.isVector2?(A.boundary=8,A.storage=8):v.isVector3||v.isColor?(A.boundary=16,A.storage=12):v.isVector4?(A.boundary=16,A.storage=16):v.isMatrix3?(A.boundary=48,A.storage=48):v.isMatrix4?(A.boundary=64,A.storage=64):v.isTexture?Bt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(A.boundary=16,A.storage=v.byteLength):Bt("WebGLRenderer: Unsupported uniform value type.",v),A}function _(v){let A=v.target;A.removeEventListener("dispose",_);let E=a.indexOf(A.__bindingPointIndex);a.splice(E,1),s.deleteBuffer(i[A.id]),delete i[A.id],delete r[A.id]}function S(){for(let v in i)s.deleteBuffer(i[v]);a=[],i={},r={}}return{bind:l,update:c,dispose:S}}function g1(){return xi===null&&(xi=new qe(m1,16,16,Bi,un),xi.name="DFG_LUT",xi.minFilter=ge,xi.magFilter=ge,xi.wrapS=mn,xi.wrapT=mn,xi.generateMipmaps=!1,xi.needsUpdate=!0),xi}var I_,P_,L_,N_,D_,U_,F_,O_,z_,B_,k_,V_,H_,G_,W_,X_,q_,Y_,J_,Z_,$_,K_,j_,Q_,ty,ey,ny,iy,sy,ry,ay,oy,ly,cy,uy,hy,fy,dy,py,my,gy,xy,vy,_y,yy,My,by,Sy,Ey,Ty,wy,Ay,Cy,Ry,Iy,Py,Ly,Ny,Dy,Uy,Fy,Oy,zy,By,ky,Vy,Hy,Gy,Wy,Xy,qy,Yy,Jy,Zy,$y,Ky,jy,Qy,tM,eM,nM,iM,sM,rM,aM,oM,lM,cM,uM,hM,fM,dM,pM,mM,gM,xM,vM,_M,yM,MM,bM,SM,EM,TM,wM,AM,CM,RM,IM,PM,LM,NM,DM,UM,FM,OM,zM,BM,kM,VM,HM,GM,WM,XM,qM,YM,JM,ZM,$M,KM,jM,QM,tb,eb,nb,ib,sb,rb,ab,ob,lb,cb,ae,Vt,ri,Fh,ub,yg,Ca,gb,xb,vb,nc,j0,Jd,Zd,$d,Kd,_b,lr,rc,ac,Ib,Mg,tp,bg,Sg,Eg,ng,ig,sg,rg,ag,ep,np,ip,jd,Ra,_S,yS,cg,ES,Oh,IS,PS,NS,US,OS,BS,VS,XS,rp,ap,QS,i1,s1,r1,a1,vg,ic,Qd,u1,h1,op,lp,f1,wg,m1,xi,oc,vs=yn(()=>{Yd();Yd();I_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,P_=`#ifdef USE_ALPHAHASH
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
#endif`,L_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,N_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,D_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,U_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,F_=`#ifdef USE_AOMAP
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
#endif`,O_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,z_=`#ifdef USE_BATCHING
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
#endif`,B_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,k_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,V_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,H_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,G_=`#ifdef USE_IRIDESCENCE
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
#endif`,W_=`#ifdef USE_BUMPMAP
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
#endif`,X_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,q_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Y_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,J_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Z_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,$_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,K_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,j_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Q_=`#define PI 3.141592653589793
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
} // validated`,ty=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ey=`vec3 transformedNormal = objectNormal;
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
#endif`,ny=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,iy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ry=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ay="gl_FragColor = linearToOutputTexel( gl_FragColor );",oy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ly=`#ifdef USE_ENVMAP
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
#endif`,cy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,uy=`#ifdef USE_ENVMAP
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
#endif`,hy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fy=`#ifdef USE_ENVMAP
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
#endif`,dy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,py=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,my=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,gy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,xy=`#ifdef USE_GRADIENTMAP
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
}`,vy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_y=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,yy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,My=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,by=`#ifdef USE_ENVMAP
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
#endif`,Sy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ey=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ty=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,wy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ay=`PhysicalMaterial material;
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
#endif`,Cy=`uniform sampler2D dfgLUT;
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
}`,Ry=`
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
#endif`,Iy=`#if defined( RE_IndirectDiffuse )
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
#endif`,Py=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ly=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,Ny=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Dy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Uy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Oy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,zy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,By=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,ky=`#if defined( USE_POINTS_UV )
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
#endif`,Vy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Hy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Gy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wy=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qy=`#ifdef USE_MORPHTARGETS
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
#endif`,Yy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Zy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,$y=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ky=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Qy=`#ifdef USE_NORMALMAP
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
#endif`,tM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,eM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,sM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,rM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,aM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,oM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,uM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,hM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,mM=`float getShadowMask() {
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
}`,gM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,xM=`#ifdef USE_SKINNING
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
#endif`,vM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_M=`#ifdef USE_SKINNING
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
#endif`,yM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,MM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,bM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,SM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,EM=`#ifdef USE_TRANSMISSION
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
#endif`,TM=`#ifdef USE_TRANSMISSION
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
#endif`,wM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,AM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,CM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,RM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,IM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,PM=`uniform sampler2D t2D;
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
}`,LM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,NM=`#ifdef ENVMAP_TYPE_CUBE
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
}`,DM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,UM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,FM=`#include <common>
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
}`,OM=`#if DEPTH_PACKING == 3200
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
}`,zM=`#define DISTANCE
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
}`,BM=`#define DISTANCE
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
}`,kM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,VM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,HM=`uniform float scale;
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
}`,GM=`uniform vec3 diffuse;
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
}`,WM=`#include <common>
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
}`,XM=`uniform vec3 diffuse;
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
}`,qM=`#define LAMBERT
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
}`,YM=`#define LAMBERT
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
}`,JM=`#define MATCAP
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
}`,ZM=`#define MATCAP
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
}`,$M=`#define NORMAL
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
}`,KM=`#define NORMAL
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
}`,jM=`#define PHONG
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
}`,QM=`#define PHONG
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
}`,tb=`#define STANDARD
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
}`,eb=`#define STANDARD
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
}`,nb=`#define TOON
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
}`,ib=`#define TOON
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
}`,sb=`uniform float size;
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
}`,rb=`uniform vec3 diffuse;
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
}`,ab=`#include <common>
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
}`,ob=`uniform vec3 color;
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
}`,lb=`uniform float rotation;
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
}`,cb=`uniform vec3 diffuse;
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
}`,ae={alphahash_fragment:I_,alphahash_pars_fragment:P_,alphamap_fragment:L_,alphamap_pars_fragment:N_,alphatest_fragment:D_,alphatest_pars_fragment:U_,aomap_fragment:F_,aomap_pars_fragment:O_,batching_pars_vertex:z_,batching_vertex:B_,begin_vertex:k_,beginnormal_vertex:V_,bsdfs:H_,iridescence_fragment:G_,bumpmap_pars_fragment:W_,clipping_planes_fragment:X_,clipping_planes_pars_fragment:q_,clipping_planes_pars_vertex:Y_,clipping_planes_vertex:J_,color_fragment:Z_,color_pars_fragment:$_,color_pars_vertex:K_,color_vertex:j_,common:Q_,cube_uv_reflection_fragment:ty,defaultnormal_vertex:ey,displacementmap_pars_vertex:ny,displacementmap_vertex:iy,emissivemap_fragment:sy,emissivemap_pars_fragment:ry,colorspace_fragment:ay,colorspace_pars_fragment:oy,envmap_fragment:ly,envmap_common_pars_fragment:cy,envmap_pars_fragment:uy,envmap_pars_vertex:hy,envmap_physical_pars_fragment:by,envmap_vertex:fy,fog_vertex:dy,fog_pars_vertex:py,fog_fragment:my,fog_pars_fragment:gy,gradientmap_pars_fragment:xy,lightmap_pars_fragment:vy,lights_lambert_fragment:_y,lights_lambert_pars_fragment:yy,lights_pars_begin:My,lights_toon_fragment:Sy,lights_toon_pars_fragment:Ey,lights_phong_fragment:Ty,lights_phong_pars_fragment:wy,lights_physical_fragment:Ay,lights_physical_pars_fragment:Cy,lights_fragment_begin:Ry,lights_fragment_maps:Iy,lights_fragment_end:Py,lightprobes_pars_fragment:Ly,logdepthbuf_fragment:Ny,logdepthbuf_pars_fragment:Dy,logdepthbuf_pars_vertex:Uy,logdepthbuf_vertex:Fy,map_fragment:Oy,map_pars_fragment:zy,map_particle_fragment:By,map_particle_pars_fragment:ky,metalnessmap_fragment:Vy,metalnessmap_pars_fragment:Hy,morphinstance_vertex:Gy,morphcolor_vertex:Wy,morphnormal_vertex:Xy,morphtarget_pars_vertex:qy,morphtarget_vertex:Yy,normal_fragment_begin:Jy,normal_fragment_maps:Zy,normal_pars_fragment:$y,normal_pars_vertex:Ky,normal_vertex:jy,normalmap_pars_fragment:Qy,clearcoat_normal_fragment_begin:tM,clearcoat_normal_fragment_maps:eM,clearcoat_pars_fragment:nM,iridescence_pars_fragment:iM,opaque_fragment:sM,packing:rM,premultiplied_alpha_fragment:aM,project_vertex:oM,dithering_fragment:lM,dithering_pars_fragment:cM,roughnessmap_fragment:uM,roughnessmap_pars_fragment:hM,shadowmap_pars_fragment:fM,shadowmap_pars_vertex:dM,shadowmap_vertex:pM,shadowmask_pars_fragment:mM,skinbase_vertex:gM,skinning_pars_vertex:xM,skinning_vertex:vM,skinnormal_vertex:_M,specularmap_fragment:yM,specularmap_pars_fragment:MM,tonemapping_fragment:bM,tonemapping_pars_fragment:SM,transmission_fragment:EM,transmission_pars_fragment:TM,uv_pars_fragment:wM,uv_pars_vertex:AM,uv_vertex:CM,worldpos_vertex:RM,background_vert:IM,background_frag:PM,backgroundCube_vert:LM,backgroundCube_frag:NM,cube_vert:DM,cube_frag:UM,depth_vert:FM,depth_frag:OM,distance_vert:zM,distance_frag:BM,equirect_vert:kM,equirect_frag:VM,linedashed_vert:HM,linedashed_frag:GM,meshbasic_vert:WM,meshbasic_frag:XM,meshlambert_vert:qM,meshlambert_frag:YM,meshmatcap_vert:JM,meshmatcap_frag:ZM,meshnormal_vert:$M,meshnormal_frag:KM,meshphong_vert:jM,meshphong_frag:QM,meshphysical_vert:tb,meshphysical_frag:eb,meshtoon_vert:nb,meshtoon_frag:ib,points_vert:sb,points_frag:rb,shadow_vert:ab,shadow_frag:ob,sprite_vert:lb,sprite_frag:cb},Vt={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new se},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new se}},envmap:{envMap:{value:null},envMapRotation:{value:new se},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new se}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new se}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new se},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new se},normalScale:{value:new Ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new se},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new se}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new se}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new se}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new k},probesMax:{value:new k},probesResolution:{value:new k}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0},uvTransform:{value:new se}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new Ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new se},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0}}},ri={basic:{uniforms:hn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.fog]),vertexShader:ae.meshbasic_vert,fragmentShader:ae.meshbasic_frag},lambert:{uniforms:hn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new kt(0)},envMapIntensity:{value:1}}]),vertexShader:ae.meshlambert_vert,fragmentShader:ae.meshlambert_frag},phong:{uniforms:hn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ae.meshphong_vert,fragmentShader:ae.meshphong_frag},standard:{uniforms:hn([Vt.common,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.roughnessmap,Vt.metalnessmap,Vt.fog,Vt.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag},toon:{uniforms:hn([Vt.common,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.gradientmap,Vt.fog,Vt.lights,{emissive:{value:new kt(0)}}]),vertexShader:ae.meshtoon_vert,fragmentShader:ae.meshtoon_frag},matcap:{uniforms:hn([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,{matcap:{value:null}}]),vertexShader:ae.meshmatcap_vert,fragmentShader:ae.meshmatcap_frag},points:{uniforms:hn([Vt.points,Vt.fog]),vertexShader:ae.points_vert,fragmentShader:ae.points_frag},dashed:{uniforms:hn([Vt.common,Vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ae.linedashed_vert,fragmentShader:ae.linedashed_frag},depth:{uniforms:hn([Vt.common,Vt.displacementmap]),vertexShader:ae.depth_vert,fragmentShader:ae.depth_frag},normal:{uniforms:hn([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,{opacity:{value:1}}]),vertexShader:ae.meshnormal_vert,fragmentShader:ae.meshnormal_frag},sprite:{uniforms:hn([Vt.sprite,Vt.fog]),vertexShader:ae.sprite_vert,fragmentShader:ae.sprite_frag},background:{uniforms:{uvTransform:{value:new se},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ae.background_vert,fragmentShader:ae.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new se}},vertexShader:ae.backgroundCube_vert,fragmentShader:ae.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ae.cube_vert,fragmentShader:ae.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ae.equirect_vert,fragmentShader:ae.equirect_frag},distance:{uniforms:hn([Vt.common,Vt.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ae.distance_vert,fragmentShader:ae.distance_frag},shadow:{uniforms:hn([Vt.lights,Vt.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:ae.shadow_vert,fragmentShader:ae.shadow_frag}};ri.physical={uniforms:hn([ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new se},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new se},clearcoatNormalScale:{value:new Ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new se},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new se},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new se},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new se},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new se},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new se},transmissionSamplerSize:{value:new Ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new se},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new se},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new se},anisotropyVector:{value:new Ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new se}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag};Fh={r:0,b:0,g:0},ub=new ee,yg=new se;yg.set(-1,0,0,0,1,0,0,0,1);Ca=4,gb=6,xb=20,vb=256,nc=new ps,j0=new kt,Jd=null,Zd=0,$d=0,Kd=!1,_b=new k,lr=new k,rc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=_b}=r;Jd=this._renderer.getRenderTarget(),Zd=this._renderer.getActiveCubeFace(),$d=this._renderer.getActiveMipmapLevel(),Kd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=eg(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tg(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Jd,Zd,$d),this._renderer.xr.enabled=Kd,t.scissorTest=!1,Aa(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ii||t.mapping===Oi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Jd=this._renderer.getRenderTarget(),Zd=this._renderer.getActiveCubeFace(),$d=this._renderer.getActiveMipmapLevel(),Kd=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:ge,minFilter:ge,generateMipmaps:!1,type:un,format:Ke,colorSpace:Qi,depthBuffer:!1},i=Q0(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Q0(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=yb(r)),this._blurMaterial=bb(r,t,e),this._ggxMaterial=Mb(r,t,e)}return i}_compileMaterial(t){let e=new ue(new Kt,t);this._renderer.compile(e,nc)}_sceneToCubeUV(t,e,n,i,r){let l=new Le(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,d=f.toneMapping;f.getClearColor(j0),f.toneMapping=An,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(i),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ue(new as,new ln({name:"PMREM.Background",side:cn,depthWrite:!1,depthTest:!1})));let M=this._backgroundBox,p=M.material,g=!1,_=t.background;_?_.isColor&&(p.color.copy(_),t.background=null,g=!0):(p.color.copy(j0),g=!0);for(let S=0;S<6;S++){let v=S%3;v===0?(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[S],r.y,r.z)):v===1?(l.up.set(0,0,c[S]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[S],r.z)):(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[S]));let A=this._cubeSize;Aa(i,v*A,S>2?A:0,A,A),f.setRenderTarget(i),g&&f.render(M,l),f.render(t,l)}f.toneMapping=d,f.autoClear=u,t.background=_}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===ii||t.mapping===Oi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=eg()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=tg());let r=i?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Aa(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,nc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let i=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let l=a.uniforms,c=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),f=Math.sqrt(c*c-h*h),u=c*1.25,d=f*u,{_lodMax:m}=this,M=this._sizeLods[n],p=3*M*(n>m-Ca?n-m+Ca:0),g=4*(this._cubeSize-M);l.envMap.value=t.texture,l.roughness.value=d,l.mipInt.value=m-e,Aa(r,p,g,3*M,2*M),i.setRenderTarget(r),i.render(o,nc),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-n,Aa(t,p,g,3*M,2*M),i.setRenderTarget(t),i.render(o,nc)}_blur(t,e,n,i){let r=this._pingPongRenderTarget,a=Math.min(i,Math.PI)/Math.SQRT2;this._blurPass(t,r,e,n,a),this._blurPass(r,t,n,n,a)}_blurPass(t,e,n,i,r){let a=this._renderer,o=this._blurMaterial,l=this._lodMeshes[i];l.material=o;let c=o.uniforms;c.envMap.value=t.texture,c.sigma.value=r,c.mipInt.value=this._lodMax-n;let h=this._sizeLods[i],f=3*h*(i>this._lodMax-Ca?i-this._lodMax+Ca:0),u=4*(this._cubeSize-h);Aa(e,f,u,3*h,2*h),a.setRenderTarget(e),a.render(l,nc)}};ac=class extends He{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new rs(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new as(5,5,5),r=new Oe({name:"CubemapFromEquirect",uniforms:or(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:cn,blending:ni});r.uniforms.tEquirect.value=e;let a=new ue(i,r),o=e.minFilter;return e.minFilter===si&&(e.minFilter=ge),new ll(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}};Ib={[_h]:"LINEAR_TONE_MAPPING",[yh]:"REINHARD_TONE_MAPPING",[Mh]:"CINEON_TONE_MAPPING",[bh]:"ACES_FILMIC_TONE_MAPPING",[Eh]:"AGX_TONE_MAPPING",[Th]:"NEUTRAL_TONE_MAPPING",[Sh]:"CUSTOM_TONE_MAPPING"};Mg=new De,tp=new Pi(1,1),bg=new Bs,Sg=new ks,Eg=new rs,ng=[],ig=[],sg=new Float32Array(16),rg=new Float32Array(9),ag=new Float32Array(4);ep=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Kb(e.type)}},np=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=xS(e.type)}},ip=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},jd=/(\w+)(\])?(\[|\.)?/g;Ra=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);vS(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};_S=37297,yS=0;cg=new se;ES={[_h]:"Linear",[yh]:"Reinhard",[Mh]:"Cineon",[bh]:"ACESFilmic",[Eh]:"AgX",[Th]:"Neutral",[Sh]:"Custom"};Oh=new k;IS=/^[ \t]*#include +<([\w\d./]+)>/gm;PS=new Map;NS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;US={[ms]:"SHADOWMAP_TYPE_PCF",[er]:"SHADOWMAP_TYPE_VSM"};OS={[ii]:"ENVMAP_TYPE_CUBE",[Oi]:"ENVMAP_TYPE_CUBE",[ir]:"ENVMAP_TYPE_CUBE_UV"};BS={[Oi]:"ENVMAP_MODE_REFRACTION"};VS={[ga]:"ENVMAP_BLENDING_MULTIPLY",[_d]:"ENVMAP_BLENDING_MIX",[yd]:"ENVMAP_BLENDING_ADD"};XS=0,rp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new ap(t),e.set(t,n)),n}},ap=class{constructor(t){this.id=XS++,this.code=t,this.usedTimes=0}};QS=0;i1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,s1=`uniform sampler2D shadow_pass;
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
}`,r1=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],a1=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],vg=new ee,ic=new k,Qd=new k;u1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,h1=`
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

}`,op=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new $r(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Oe({vertexShader:u1,fragmentShader:h1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ue(new wn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lp=class extends En{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,m=null,M=typeof XRWebGLBinding<"u",p=new op,g={},_=e.getContextAttributes(),S=null,v=null,A=[],E=[],R=new Ct,y=null,T=null,P=new Le;P.viewport=new he;let C=new Le;C.viewport=new he;let U=[P,C],V=new cl,F=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(z){let W=A[z];return W===void 0&&(W=new Hs,A[z]=W),W.getTargetRaySpace()},this.getControllerGrip=function(z){let W=A[z];return W===void 0&&(W=new Hs,A[z]=W),W.getGripSpace()},this.getHand=function(z){let W=A[z];return W===void 0&&(W=new Hs,A[z]=W),W.getHandSpace()};function G(z){let W=E.indexOf(z.inputSource);if(W===-1)return;let nt=A[W];nt!==void 0&&(nt.update(z.inputSource,z.frame,c||a),nt.dispatchEvent({type:z.type,data:z.inputSource}))}function J(){i.removeEventListener("select",G),i.removeEventListener("selectstart",G),i.removeEventListener("selectend",G),i.removeEventListener("squeeze",G),i.removeEventListener("squeezestart",G),i.removeEventListener("squeezeend",G),i.removeEventListener("end",J),i.removeEventListener("inputsourceschange",ct);for(let z=0;z<A.length;z++){let W=E[z];W!==null&&(E[z]=null,A[z].disconnect(W))}F=null,B=null,p.reset();for(let z in g)delete g[z];if(t.setRenderTarget(S),d=null,u=null,f=null,i=null,v=null,$.stop(),n.isPresenting=!1,t.setPixelRatio(y),t.setSize(R.width,R.height,!1),T!==null){let z=T.camera;z.fov=T.fov,z.zoom=T.zoom,z.updateProjectionMatrix(),T=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(z){r=z,n.isPresenting===!0&&Bt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(z){o=z,n.isPresenting===!0&&Bt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(z){c=z},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&M&&(f=new XRWebGLBinding(i,e)),f},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(z){if(i=z,i!==null){if(S=t.getRenderTarget(),i.addEventListener("select",G),i.addEventListener("selectstart",G),i.addEventListener("selectend",G),i.addEventListener("squeeze",G),i.addEventListener("squeezestart",G),i.addEventListener("squeezeend",G),i.addEventListener("end",J),i.addEventListener("inputsourceschange",ct),_.xrCompatible!==!0&&await e.makeXRCompatible(),y=t.getPixelRatio(),t.getSize(R),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let nt=null,yt=null,pt=null;_.depth&&(pt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=_.stencil?zi:Qn,yt=_.stencil?ar:Un);let rt={colorFormat:e.RGBA8,depthFormat:pt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(rt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),v=new He(u.textureWidth,u.textureHeight,{format:Ke,type:xn,depthTexture:new Pi(u.textureWidth,u.textureHeight,yt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let nt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,nt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new He(d.framebufferWidth,d.framebufferHeight,{format:Ke,type:xn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),$.setContext(i),$.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function ct(z){for(let W=0;W<z.removed.length;W++){let nt=z.removed[W],yt=E.indexOf(nt);yt>=0&&(E[yt]=null,A[yt].disconnect(nt))}for(let W=0;W<z.added.length;W++){let nt=z.added[W],yt=E.indexOf(nt);if(yt===-1){for(let rt=0;rt<A.length;rt++)if(rt>=E.length){E.push(nt),yt=rt;break}else if(E[rt]===null){E[rt]=nt,yt=rt;break}if(yt===-1)break}let pt=A[yt];pt&&pt.connect(nt)}}let j=new k,it=new k;function dt(z,W,nt){j.setFromMatrixPosition(W.matrixWorld),it.setFromMatrixPosition(nt.matrixWorld);let yt=j.distanceTo(it),pt=W.projectionMatrix.elements,rt=nt.projectionMatrix.elements,St=pt[14]/(pt[10]-1),Z=pt[14]/(pt[10]+1),lt=(pt[9]+1)/pt[5],mt=(pt[9]-1)/pt[5],bt=(pt[8]-1)/pt[0],Tt=(rt[8]+1)/rt[0],Ft=St*bt,Lt=St*Tt,et=yt/(-bt+Tt),Rt=et*-bt;if(W.matrixWorld.decompose(z.position,z.quaternion,z.scale),z.translateX(Rt),z.translateZ(et),z.matrixWorld.compose(z.position,z.quaternion,z.scale),z.matrixWorldInverse.copy(z.matrixWorld).invert(),pt[10]===-1)z.projectionMatrix.copy(W.projectionMatrix),z.projectionMatrixInverse.copy(W.projectionMatrixInverse);else{let w=St+et,K=Z+et,_t=Ft-Rt,L=Lt+(yt-Rt),b=lt*Z/K*w,H=mt*Z/K*w;z.projectionMatrix.makePerspective(_t,L,b,H,w,K),z.projectionMatrixInverse.copy(z.projectionMatrix).invert()}}function Pt(z,W){W===null?z.matrixWorld.copy(z.matrix):z.matrixWorld.multiplyMatrices(W.matrixWorld,z.matrix),z.matrixWorldInverse.copy(z.matrixWorld).invert()}this.updateCamera=function(z){if(i===null)return;let W=z.near,nt=z.far;p.texture!==null&&(p.depthNear>0&&(W=p.depthNear),p.depthFar>0&&(nt=p.depthFar)),V.near=C.near=P.near=W,V.far=C.far=P.far=nt,(F!==V.near||B!==V.far)&&(i.updateRenderState({depthNear:V.near,depthFar:V.far}),F=V.near,B=V.far),V.layers.mask=z.layers.mask|6,P.layers.mask=V.layers.mask&-5,C.layers.mask=V.layers.mask&-3;let yt=z.parent,pt=V.cameras;Pt(V,yt);for(let rt=0;rt<pt.length;rt++)Pt(pt[rt],yt);pt.length===2?dt(V,P,C):V.projectionMatrix.copy(P.projectionMatrix),T===null&&z.isPerspectiveCamera&&(T={camera:z,fov:z.fov,zoom:z.zoom}),At(z,V,yt)};function At(z,W,nt){nt===null?z.matrix.copy(W.matrixWorld):(z.matrix.copy(nt.matrixWorld),z.matrix.invert(),z.matrix.multiply(W.matrixWorld)),z.matrix.decompose(z.position,z.quaternion,z.scale),z.updateMatrixWorld(!0),z.projectionMatrix.copy(W.projectionMatrix),z.projectionMatrixInverse.copy(W.projectionMatrixInverse),z.isPerspectiveCamera&&(z.fov=zs*2*Math.atan(1/z.projectionMatrix.elements[5]),z.zoom=1)}this.getCamera=function(){return V},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(z){l=z,u!==null&&(u.fixedFoveation=z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=z)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(V)},this.getCameraTexture=function(z){return g[z]};let I=null;function x(z,W){if(h=W.getViewerPose(c||a),m=W,h!==null){let nt=h.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let yt=!1;nt.length!==V.cameras.length&&(V.cameras.length=0,yt=!0);for(let Z=0;Z<nt.length;Z++){let lt=nt[Z],mt=null;if(d!==null)mt=d.getViewport(lt);else{let Tt=f.getViewSubImage(u,lt);mt=Tt.viewport,Z===0&&(t.setRenderTargetTextures(v,Tt.colorTexture,Tt.depthStencilTexture),t.setRenderTarget(v))}let bt=U[Z];bt===void 0&&(bt=new Le,bt.layers.enable(Z),bt.viewport=new he,U[Z]=bt),bt.matrix.fromArray(lt.transform.matrix),bt.matrix.decompose(bt.position,bt.quaternion,bt.scale),bt.projectionMatrix.fromArray(lt.projectionMatrix),bt.projectionMatrixInverse.copy(bt.projectionMatrix).invert(),bt.viewport.set(mt.x,mt.y,mt.width,mt.height),Z===0&&(V.matrix.copy(bt.matrix),V.matrix.decompose(V.position,V.quaternion,V.scale)),yt===!0&&V.cameras.push(bt)}let pt=i.enabledFeatures;if(pt&&pt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&M){f=n.getBinding();let Z=f.getDepthInformation(nt[0]);Z&&Z.isValid&&Z.texture&&p.init(Z,i.renderState)}if(pt&&pt.includes("camera-access")&&M){t.state.unbindTexture(),f=n.getBinding();for(let Z=0;Z<nt.length;Z++){let lt=nt[Z].camera;if(lt){let mt=g[lt];mt||(mt=new $r,g[lt]=mt);let bt=f.getCameraImage(lt);mt.sourceTexture=bt}}}}for(let nt=0;nt<A.length;nt++){let yt=E[nt],pt=A[nt];yt!==null&&pt!==void 0&&pt.update(yt,W,c||a)}I&&I(z,W),W.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:W}),m=null}let $=new _g;$.setAnimationLoop(x),this.setAnimationLoop=function(z){I=z},this.dispose=function(){}}},f1=new ee,wg=new se;wg.set(-1,0,0,0,1,0,0,0,1);m1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),xi=null;oc=class{constructor(t={}){let{canvas:e=Dd(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=xn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let M=d,p=new Set([Ml,yl,ya]),g=new Set([xn,Un,rr,ar,xl,vl]),_=new Uint32Array(4),S=new Int32Array(4),v=new k,A=null,E=null,R=[],y=[],T=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=An,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,C=!1,U=null,V=null,F=null,B=null;this._outputColorSpace=Pe;let G=0,J=0,ct=null,j=-1,it=null,dt=new he,Pt=new he,At=null,I=new kt(0),x=0,$=e.width,z=e.height,W=1,nt=null,yt=null,pt=new he(0,0,$,z),rt=new he(0,0,$,z),St=!1,Z=new fi,lt=!1,mt=!1,bt=new ee,Tt=new k,Ft=new he,Lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},et=!1;function Rt(){return ct===null?W:1}let w=n;function K(D,Q){return e.getContext(D,Q)}let _t,L,b,H,Y,st,Mt,wt,ot,gt,It,zt,Ut,Dt,N,q,ft,O,at,X,tt,Et,xt;try{let D={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"186"}`),e.addEventListener("webglcontextlost",ie,!1),e.addEventListener("webglcontextrestored",jt,!1),e.addEventListener("webglcontextcreationerror",me,!1),w===null){let Q="webgl2";if(w=K(Q,D),w===null)throw K(Q)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Nt()}catch(D){throw e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",jt,!1),e.removeEventListener("webglcontextcreationerror",me,!1),Zt("WebGLRenderer: "+D.message),D}function Nt(){_t=new Eb(w),_t.init(),tt=new Tg(w,_t),L=new pb(w,_t,t,tt),b=new l1(w,_t),L.reversedDepthBuffer&&u&&b.buffers.depth.setReversed(!0),V=w.createFramebuffer(),F=w.createFramebuffer(),B=w.createFramebuffer(),H=new Ab(w),Y=new JS,st=new c1(w,_t,b,Y,L,tt,H),Mt=new Sb(P),wt=new R_(w),Et=new fb(w,wt),ot=new Tb(w,wt,H,Et),gt=new Rb(w,ot,wt,Et,H),O=new Cb(w,L,st),N=new mb(Y),It=new YS(P,Mt,_t,L,Et,N),zt=new d1(P,Y),Ut=new $S,Dt=new n1(_t),ft=new hb(P,Mt,b,gt,m,l),q=new o1(P,gt,L),xt=new p1(w,H,L,b),at=new db(w,_t,H),X=new wb(w,_t,H),H.programs=It.programs,P.capabilities=L,P.extensions=_t,P.properties=Y,P.renderLists=Ut,P.shadowMap=q,P.state=b,P.info=H}M!==xn&&(T=new Pb(M,e.width,e.height,o,i,r));let Ot=new lp(P,w);this.xr=Ot,this.getContext=function(){return w},this.getContextAttributes=function(){return w.getContextAttributes()},this.forceContextLoss=function(){let D=_t.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=_t.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(D){D!==void 0&&(W=D,this.setSize($,z,!1))},this.getSize=function(D){return D.set($,z)},this.setSize=function(D,Q,vt=!0){if(Ot.isPresenting){Bt("WebGLRenderer: Can't change size while VR device is presenting.");return}$=D,z=Q,e.width=Math.floor(D*W),e.height=Math.floor(Q*W),vt===!0&&(e.style.width=D+"px",e.style.height=Q+"px"),T!==null&&T.setSize(e.width,e.height),this.setViewport(0,0,D,Q)},this.getDrawingBufferSize=function(D){return D.set($*W,z*W).floor()},this.setDrawingBufferSize=function(D,Q,vt){$=D,z=Q,W=vt,e.width=Math.floor(D*vt),e.height=Math.floor(Q*vt),this.setViewport(0,0,D,Q)},this.setEffects=function(D){if(M===xn){Zt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(D){for(let Q=0;Q<D.length;Q++)if(D[Q].isOutputPass===!0){Bt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}T.setEffects(D||[])},this.getCurrentViewport=function(D){return D.copy(dt)},this.getViewport=function(D){return D.copy(pt)},this.setViewport=function(D,Q,vt,ut){D.isVector4?pt.set(D.x,D.y,D.z,D.w):pt.set(D,Q,vt,ut),b.viewport(dt.copy(pt).multiplyScalar(W).round())},this.getScissor=function(D){return D.copy(rt)},this.setScissor=function(D,Q,vt,ut){D.isVector4?rt.set(D.x,D.y,D.z,D.w):rt.set(D,Q,vt,ut),b.scissor(Pt.copy(rt).multiplyScalar(W).round())},this.getScissorTest=function(){return St},this.setScissorTest=function(D){b.setScissorTest(St=D)},this.setOpaqueSort=function(D){nt=D},this.setTransparentSort=function(D){yt=D},this.getClearColor=function(D){return D.copy(ft.getClearColor())},this.setClearColor=function(){ft.setClearColor(...arguments)},this.getClearAlpha=function(){return ft.getClearAlpha()},this.setClearAlpha=function(){ft.setClearAlpha(...arguments)},this.clear=function(D=!0,Q=!0,vt=!0){let ut=0;if(D){let ht=!1;if(ct!==null){let Wt=ct.texture.format;ht=p.has(Wt)}if(ht){let Wt=ct.texture.type,qt=g.has(Wt),Ht=ft.getClearColor(),Yt=ft.getClearAlpha(),$t=Ht.r,oe=Ht.g,ce=Ht.b;qt?(_[0]=$t,_[1]=oe,_[2]=ce,_[3]=Yt,w.clearBufferuiv(w.COLOR,0,_)):(S[0]=$t,S[1]=oe,S[2]=ce,S[3]=Yt,w.clearBufferiv(w.COLOR,0,S))}else ut|=w.COLOR_BUFFER_BIT}Q&&(ut|=w.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),vt&&(ut|=w.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ut!==0&&w.clear(ut)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(D){D.setRenderer(this),U=D},this.dispose=function(){e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",jt,!1),e.removeEventListener("webglcontextcreationerror",me,!1),ft.dispose(),Ut.dispose(),Dt.dispose(),Y.dispose(),Mt.dispose(),gt.dispose(),Et.dispose(),xt.dispose(),It.dispose(),Ot.dispose(),Ot.removeEventListener("sessionstart",mc),Ot.removeEventListener("sessionend",Sp),Ss.stop()};function ie(D){D.preventDefault(),Gr("WebGLRenderer: Context Lost."),C=!0}function jt(){Gr("WebGLRenderer: Context Restored."),C=!1;let D=H.autoReset,Q=q.enabled,vt=q.autoUpdate,ut=q.needsUpdate,ht=q.type;Nt(),H.autoReset=D,q.enabled=Q,q.autoUpdate=vt,q.needsUpdate=ut,q.type=ht}function me(D){Zt("WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function Ae(D){let Q=D.target;Q.removeEventListener("dispose",Ae),hr(Q)}function hr(D){fr(D),Y.remove(D)}function fr(D){let Q=Y.get(D).programs;Q!==void 0&&(Q.forEach(function(vt){It.releaseProgram(vt)}),D.isShaderMaterial&&It.releaseShaderCache(D))}this.renderBufferDirect=function(D,Q,vt,ut,ht,Wt){Q===null&&(Q=Lt);let qt=ht.isMesh&&ht.matrixWorld.determinantAffine()<0,Ht=Sx(D,Q,vt,ut,ht);b.setMaterial(ut,qt);let Yt=vt.index,$t=1;if(ut.wireframe===!0){if(Yt=ot.getWireframeAttribute(vt),Yt===void 0)return;$t=2}let oe=vt.drawRange,ce=vt.attributes.position,Jt=oe.start*$t,ve=(oe.start+oe.count)*$t;Wt!==null&&(Jt=Math.max(Jt,Wt.start*$t),ve=Math.min(ve,(Wt.start+Wt.count)*$t)),Yt!==null?(Jt=Math.max(Jt,0),ve=Math.min(ve,Yt.count)):ce!=null&&(Jt=Math.max(Jt,0),ve=Math.min(ve,ce.count));let Be=ve-Jt;if(Be<0||Be===1/0)return;Et.setup(ht,ut,Ht,vt,Yt);let we,Se=at;if(Yt!==null&&(we=wt.get(Yt),Se=X,Se.setIndex(we)),ht.isMesh)ut.wireframe===!0?(b.setLineWidth(ut.wireframeLinewidth*Rt()),Se.setMode(w.LINES)):Se.setMode(w.TRIANGLES);else if(ht.isLine){let en=ut.linewidth;en===void 0&&(en=1),b.setLineWidth(en*Rt()),ht.isLineSegments?Se.setMode(w.LINES):ht.isLineLoop?Se.setMode(w.LINE_LOOP):Se.setMode(w.LINE_STRIP)}else ht.isPoints?Se.setMode(w.POINTS):ht.isSprite&&Se.setMode(w.TRIANGLES);if(ht.isBatchedMesh)if(_t.get("WEBGL_multi_draw"))Se.renderMultiDraw(ht._multiDrawStarts,ht._multiDrawCounts,ht._multiDrawCount);else{let en=ht._multiDrawStarts,Xt=ht._multiDrawCounts,fn=ht._multiDrawCount,de=Yt?wt.get(Yt).bytesPerElement:1,On=Y.get(ut).currentProgram.getUniforms();for(let ci=0;ci<fn;ci++)On.setValue(w,"_gl_DrawID",ci),Se.render(en[ci]/de,Xt[ci])}else if(ht.isInstancedMesh)Se.renderInstances(Jt,Be,ht.count);else if(vt.isInstancedBufferGeometry){let en=vt._maxInstanceCount!==void 0?vt._maxInstanceCount:1/0,Xt=Math.min(vt.instanceCount,en);Se.renderInstances(Jt,Be,Xt)}else Se.render(Jt,Be)};function _i(D,Q,vt,ut){U!==null&&D.isNodeMaterial&&U.setObject(ut,D),lt===!0&&N.setState(D,vt,!1),D.transparent===!0&&D.side===Dn&&D.forceSinglePass===!1?(D.side=cn,D.needsUpdate=!0,xc(D,Q,ut),D.side=Fi,D.needsUpdate=!0,xc(D,Q,ut),D.side=Dn):xc(D,Q,ut)}this.compile=function(D,Q,vt=null){vt===null&&(vt=D),U!==null&&U.renderStart(D,Q,vt),E=Dt.get(vt),E.init(Q),y.push(E),vt.traverseVisible(function(ht){ht.isLight&&ht.layers.test(Q.layers)&&(E.pushLight(ht),ht.castShadow&&E.pushShadow(ht))}),D!==vt&&D.traverseVisible(function(ht){ht.isLight&&ht.layers.test(Q.layers)&&(E.pushLight(ht),ht.castShadow&&E.pushShadow(ht))}),E.setupLights(),U!==null&&U.updateLights(E.state.lightsArray),mt=this.localClippingEnabled,lt=N.init(this.clippingPlanes,mt),lt===!0&&N.setGlobalState(this.clippingPlanes,Q),U!==null&&q.render(E.state.shadowsArray,vt,Q);let ut=new Set;return D.traverse(function(ht){if(!(ht.isMesh||ht.isPoints||ht.isLine||ht.isSprite))return;let Wt=ht.material;if(Wt)if(Array.isArray(Wt))for(let qt=0;qt<Wt.length;qt++){let Ht=Wt[qt];_i(Ht,vt,Q,ht),ut.add(Ht)}else _i(Wt,vt,Q,ht),ut.add(Wt)}),E=y.pop(),U!==null&&U.renderEnd(),ut},this.compileAsync=function(D,Q,vt=null){let ut=this.compile(D,Q,vt);return new Promise(ht=>{function Wt(){if(ut.forEach(function(qt){let Yt=Y.get(qt).currentProgram;(Yt===void 0||Yt.isReady())&&ut.delete(qt)}),ut.size===0){ht(D);return}setTimeout(Wt,10)}_t.get("KHR_parallel_shader_compile")!==null?Wt():setTimeout(Wt,10)})};let dr=null;function jh(D){dr&&dr(D)}function mc(){Ss.stop()}function Sp(){Ss.start()}let Ss=new _g;Ss.setAnimationLoop(jh),typeof self<"u"&&Ss.setContext(self),this.setAnimationLoop=function(D){dr=D,Ot.setAnimationLoop(D),D===null?Ss.stop():Ss.start()},Ot.addEventListener("sessionstart",mc),Ot.addEventListener("sessionend",Sp),this.render=function(D,Q){if(Q!==void 0&&Q.isCamera!==!0){Zt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;U!==null&&U.renderStart(D,Q);let vt=Ot.enabled===!0&&Ot.isPresenting===!0,ut=T!==null&&(ct===null||vt)&&T.begin(P,ct);if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),Q.parent===null&&Q.matrixWorldAutoUpdate===!0&&Q.updateMatrixWorld(),Ot.enabled===!0&&Ot.isPresenting===!0&&(T===null||T.isCompositing()===!1)&&(Ot.cameraAutoUpdate===!0&&Ot.updateCamera(Q),Q=Ot.getCamera()),D.isScene===!0&&D.onBeforeRender(P,D,Q,ct),E=Dt.get(D,y.length),E.init(Q),E.state.textureUnits=st.getTextureUnits(),y.push(E),bt.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),Z.setFromProjectionMatrix(bt,Sn,Q.reversedDepth),mt=this.localClippingEnabled,lt=N.init(this.clippingPlanes,mt),A=Ut.get(D,R.length),A.init(),R.push(A),Ot.enabled===!0&&Ot.isPresenting===!0){let qt=P.xr.getDepthSensingMesh();qt!==null&&Qh(qt,Q,-1/0,P.sortObjects)}Qh(D,Q,0,P.sortObjects),A.finish(),U!==null&&U.updateLights(E.state.lightsArray),P.sortObjects===!0&&A.sort(nt,yt),et=Ot.enabled===!1||Ot.isPresenting===!1||Ot.hasDepthSensing()===!1,et&&ft.addToRenderList(A,D),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),lt===!0&&N.beginShadows();let ht=E.state.shadowsArray;if(q.render(ht,D,Q),lt===!0&&N.endShadows(),(ut&&T.hasRenderPass())===!1){let qt=A.opaque,Ht=A.transmissive;if(E.setupLights(),Q.isArrayCamera){let Yt=Q.cameras;if(Ht.length>0)for(let $t=0,oe=Yt.length;$t<oe;$t++){let ce=Yt[$t];Tp(qt,Ht,D,ce)}et&&ft.render(D);for(let $t=0,oe=Yt.length;$t<oe;$t++){let ce=Yt[$t];Ep(A,D,ce,ce.viewport)}}else Ht.length>0&&Tp(qt,Ht,D,Q),et&&ft.render(D),Ep(A,D,Q)}ct!==null&&J===0&&(st.updateMultisampleRenderTarget(ct),st.updateRenderTargetMipmap(ct)),ut&&T.end(P),D.isScene===!0&&D.onAfterRender(P,D,Q),Et.resetDefaultState(),j=-1,it=null,y.pop(),y.length>0?(E=y[y.length-1],st.setTextureUnits(E.state.textureUnits),lt===!0&&N.setGlobalState(P.clippingPlanes,E.state.camera)):E=null,R.pop(),R.length>0?A=R[R.length-1]:A=null,U!==null&&U.renderEnd()};function Qh(D,Q,vt,ut){if(D.visible===!1)return;if(D.layers.test(Q.layers)){if(D.isGroup)vt=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(Q);else if(D.isLightProbeGrid)E.pushLightProbeGrid(D);else if(D.isLight)E.pushLight(D),D.castShadow&&E.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||D.intersectsFrustum(Z)){ut&&Ft.setFromMatrixPosition(D.matrixWorld).applyMatrix4(bt);let qt=gt.update(D),Ht=D.material;Ht.visible&&A.push(D,qt,Ht,vt,Ft.z,null,Q)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||D.intersectsFrustum(Z))){let qt=gt.update(D),Ht=D.material;if(ut&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),Ft.copy(D.boundingSphere.center)):(qt.boundingSphere===null&&qt.computeBoundingSphere(),Ft.copy(qt.boundingSphere.center)),Ft.applyMatrix4(D.matrixWorld).applyMatrix4(bt)),Array.isArray(Ht)){let Yt=qt.groups;for(let $t=0,oe=Yt.length;$t<oe;$t++){let ce=Yt[$t],Jt=Ht[ce.materialIndex];Jt&&Jt.visible&&A.push(D,qt,Jt,vt,Ft.z,ce,Q)}}else Ht.visible&&A.push(D,qt,Ht,vt,Ft.z,null,Q)}}let Wt=D.children;for(let qt=0,Ht=Wt.length;qt<Ht;qt++)Qh(Wt[qt],Q,vt,ut)}function Ep(D,Q,vt,ut){let{opaque:ht,transmissive:Wt,transparent:qt}=D;E.setupLightsView(vt),lt===!0&&N.setGlobalState(P.clippingPlanes,vt),ut&&b.viewport(dt.copy(ut)),ht.length>0&&gc(ht,Q,vt),Wt.length>0&&gc(Wt,Q,vt),qt.length>0&&gc(qt,Q,vt),b.buffers.depth.setTest(!0),b.buffers.depth.setMask(!0),b.buffers.color.setMask(!0),b.setPolygonOffset(!1)}function Tp(D,Q,vt,ut){if((vt.isScene===!0?vt.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[ut.id]===void 0){let Jt=_t.has("EXT_color_buffer_half_float")||_t.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[ut.id]=new He(1,1,{generateMipmaps:!0,type:Jt?un:xn,minFilter:si,samples:Math.max(4,L.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:le.workingColorSpace})}let Wt=E.state.transmissionRenderTarget[ut.id],qt=ut.viewport||dt;Wt.setSize(qt.z*P.transmissionResolutionScale,qt.w*P.transmissionResolutionScale);let Ht=P.getRenderTarget(),Yt=P.getActiveCubeFace(),$t=P.getActiveMipmapLevel();P.setRenderTarget(Wt),P.getClearColor(I),x=P.getClearAlpha(),x<1&&P.setClearColor(16777215,.5),P.clear(),et&&ft.render(vt);let oe=P.toneMapping;P.toneMapping=An;let ce=ut.viewport;if(ut.viewport!==void 0&&(ut.viewport=void 0),E.setupLightsView(ut),lt===!0&&N.setGlobalState(P.clippingPlanes,ut),gc(D,vt,ut),st.updateMultisampleRenderTarget(Wt),st.updateRenderTargetMipmap(Wt),_t.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let ve=0,Be=Q.length;ve<Be;ve++){let we=Q[ve],{object:Se,geometry:en,material:Xt,group:fn}=we;if(Xt.side===Dn&&Se.layers.test(ut.layers)){let de=Xt.side;Xt.side=cn,Xt.needsUpdate=!0,wp(Se,vt,ut,en,Xt,fn),Xt.side=de,Xt.needsUpdate=!0,Jt=!0}}Jt===!0&&(st.updateMultisampleRenderTarget(Wt),st.updateRenderTargetMipmap(Wt))}P.setRenderTarget(Ht,Yt,$t),P.setClearColor(I,x),ce!==void 0&&(ut.viewport=ce),P.toneMapping=oe}function gc(D,Q,vt){let ut=Q.isScene===!0?Q.overrideMaterial:null;for(let ht=0,Wt=D.length;ht<Wt;ht++){let qt=D[ht],{object:Ht,geometry:Yt,group:$t}=qt,oe=qt.material;oe.allowOverride===!0&&ut!==null&&(oe=ut),Ht.layers.test(vt.layers)&&wp(Ht,Q,vt,Yt,oe,$t)}}function wp(D,Q,vt,ut,ht,Wt){U!==null&&ht.isNodeMaterial&&U.setObject(D,ht),D.onBeforeRender(P,Q,vt,ut,ht,Wt),D.modelViewMatrix.multiplyMatrices(vt.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),ht.onBeforeRender(P,Q,vt,ut,D,Wt),ht.transparent===!0&&ht.side===Dn&&ht.forceSinglePass===!1?(ht.side=cn,ht.needsUpdate=!0,P.renderBufferDirect(vt,Q,ut,ht,D,Wt),ht.side=Fi,ht.needsUpdate=!0,P.renderBufferDirect(vt,Q,ut,ht,D,Wt),ht.side=Dn):P.renderBufferDirect(vt,Q,ut,ht,D,Wt),D.onAfterRender(P,Q,vt,ut,ht,Wt)}function xc(D,Q,vt){Q.isScene!==!0&&(Q=Lt);let ut=Y.get(D),ht=E.state.lights,Wt=E.state.shadowsArray,qt=ht.state.version,Ht=It.getParameters(D,ht.state,Wt,Q,vt,E.state.lightProbeGridArray),Yt=It.getProgramCacheKey(Ht),$t=ut.programs;ut.environment=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?Q.environment:null,ut.fog=Q.fog;let oe=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap;ut.envMap=Mt.get(D.envMap||ut.environment,oe),ut.envMapRotation=ut.environment!==null&&D.envMap===null?Q.environmentRotation:D.envMapRotation,$t===void 0&&(D.addEventListener("dispose",Ae),$t=new Map,ut.programs=$t);let ce=$t.get(Yt);if(ce!==void 0){if(ut.currentProgram===ce&&ut.lightsStateVersion===qt)return Cp(D,Ht),ce}else Ht.uniforms=It.getUniforms(D),U!==null&&D.isNodeMaterial&&U.build(D,vt,Ht),D.onBeforeCompile(Ht,P),ce=It.acquireProgram(Ht,Yt),$t.set(Yt,ce),ut.uniforms=Ht.uniforms;let Jt=ut.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(Jt.clippingPlanes=N.uniform),Cp(D,Ht),ut.needsLights=Tx(D),ut.lightsStateVersion=qt,ut.needsLights&&(Jt.ambientLightColor.value=ht.state.ambient,Jt.lightProbe.value=ht.state.probe,Jt.sunLights.value=ht.state.sun,Jt.sunLightShadows.value=ht.state.sunShadow,Jt.directionalLights.value=ht.state.directional,Jt.directionalLightShadows.value=ht.state.directionalShadow,Jt.spotLights.value=ht.state.spot,Jt.spotLightShadows.value=ht.state.spotShadow,Jt.rectAreaLights.value=ht.state.rectArea,Jt.ltc_1.value=ht.state.rectAreaLTC1,Jt.ltc_2.value=ht.state.rectAreaLTC2,Jt.pointLights.value=ht.state.point,Jt.pointLightShadows.value=ht.state.pointShadow,Jt.hemisphereLights.value=ht.state.hemi,Jt.sunShadowMatrix.value=ht.state.sunShadowMatrix,Jt.sunShadowCascade.value=ht.state.sunShadowCascade,Jt.directionalShadowMatrix.value=ht.state.directionalShadowMatrix,Jt.spotLightMatrix.value=ht.state.spotLightMatrix,Jt.spotLightMap.value=ht.state.spotLightMap,Jt.pointShadowMatrix.value=ht.state.pointShadowMatrix),ut.lightProbeGrid=E.state.lightProbeGridArray.length>0,ut.currentProgram=ce,ut.uniformsList=null,ce}function Ap(D){if(D.uniformsList===null){let Q=D.currentProgram.getUniforms();D.uniformsList=Ra.seqWithValue(Q.seq,D.uniforms)}return D.uniformsList}function Cp(D,Q){let vt=Y.get(D);vt.outputColorSpace=Q.outputColorSpace,vt.batching=Q.batching,vt.batchingColor=Q.batchingColor,vt.instancing=Q.instancing,vt.instancingColor=Q.instancingColor,vt.instancingMorph=Q.instancingMorph,vt.skinning=Q.skinning,vt.morphTargets=Q.morphTargets,vt.morphNormals=Q.morphNormals,vt.morphColors=Q.morphColors,vt.morphTargetsCount=Q.morphTargetsCount,vt.numClippingPlanes=Q.numClippingPlanes,vt.numIntersection=Q.numClipIntersection,vt.vertexAlphas=Q.vertexAlphas,vt.vertexTangents=Q.vertexTangents,vt.toneMapping=Q.toneMapping}function bx(D,Q){if(D.length===0)return null;if(D.length===1)return D[0].texture!==null?D[0]:null;v.setFromMatrixPosition(Q.matrixWorld);for(let vt=0,ut=D.length;vt<ut;vt++){let ht=D[vt];if(ht.texture!==null&&ht.boundingBox.containsPoint(v))return ht}return null}function Sx(D,Q,vt,ut,ht){Q.isScene!==!0&&(Q=Lt),st.resetTextureUnits();let Wt=Q.fog,qt=ut.isMeshStandardMaterial||ut.isMeshLambertMaterial||ut.isMeshPhongMaterial?Q.environment:null,Ht=ct===null?P.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:le.workingColorSpace,Yt=ut.isMeshStandardMaterial||ut.isMeshLambertMaterial&&!ut.envMap||ut.isMeshPhongMaterial&&!ut.envMap,$t=Mt.get(ut.envMap||qt,Yt),oe=ut.vertexColors===!0&&!!vt.attributes.color&&vt.attributes.color.itemSize===4,ce=!!vt.attributes.tangent&&(!!ut.normalMap||ut.anisotropy>0),Jt=!!vt.morphAttributes.position,ve=!!vt.morphAttributes.normal,Be=!!vt.morphAttributes.color,we=An;ut.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(we=P.toneMapping);let Se=vt.morphAttributes.position||vt.morphAttributes.normal||vt.morphAttributes.color,en=Se!==void 0?Se.length:0,Xt=Y.get(ut),fn=E.state.lights;if(lt===!0&&(mt===!0||D!==it)){let Ee=D===it&&ut.id===j;N.setState(ut,D,Ee)}let de=!1;ut.version===Xt.__version?(Xt.needsLights&&Xt.lightsStateVersion!==fn.state.version||Xt.outputColorSpace!==Ht||ht.isBatchedMesh&&Xt.batching===!1||!ht.isBatchedMesh&&Xt.batching===!0||ht.isBatchedMesh&&Xt.batchingColor===!0&&ht._colorsTexture===null||ht.isBatchedMesh&&Xt.batchingColor===!1&&ht._colorsTexture!==null||ht.isInstancedMesh&&Xt.instancing===!1||!ht.isInstancedMesh&&Xt.instancing===!0||ht.isSkinnedMesh&&Xt.skinning===!1||!ht.isSkinnedMesh&&Xt.skinning===!0||ht.isInstancedMesh&&Xt.instancingColor===!0&&ht.instanceColor===null||ht.isInstancedMesh&&Xt.instancingColor===!1&&ht.instanceColor!==null||ht.isInstancedMesh&&Xt.instancingMorph===!0&&ht.morphTexture===null||ht.isInstancedMesh&&Xt.instancingMorph===!1&&ht.morphTexture!==null||Xt.envMap!==$t||ut.fog===!0&&Xt.fog!==Wt||Xt.numClippingPlanes!==void 0&&(Xt.numClippingPlanes!==N.numPlanes||Xt.numIntersection!==N.numIntersection)||Xt.vertexAlphas!==oe||Xt.vertexTangents!==ce||Xt.morphTargets!==Jt||Xt.morphNormals!==ve||Xt.morphColors!==Be||Xt.toneMapping!==we||Xt.morphTargetsCount!==en||!!Xt.lightProbeGrid!=E.state.lightProbeGridArray.length>0)&&(de=!0):(de=!0,Xt.__version=ut.version);let On=Xt.currentProgram;de===!0&&(On=xc(ut,Q,ht),U&&ut.isNodeMaterial&&U.onUpdateProgram(ut,On,Xt));let ci=!1,Vi=!1,pr=!1,Me=On.getUniforms(),Ue=Xt.uniforms;if(b.useProgram(On.program)&&(ci=!0,Vi=!0,pr=!0),ut.id!==j&&(j=ut.id,Vi=!0),Xt.needsLights){let Ee=bx(E.state.lightProbeGridArray,ht);Xt.lightProbeGrid!==Ee&&(Xt.lightProbeGrid=Ee,Vi=!0)}if(ci||it!==D){b.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),Me.setValue(w,"projectionMatrix",D.projectionMatrix),Me.setValue(w,"viewMatrix",D.matrixWorldInverse);let Gi=Me.map.cameraPosition;Gi!==void 0&&Gi.setValue(w,Tt.setFromMatrixPosition(D.matrixWorld)),L.logarithmicDepthBuffer&&Me.setValue(w,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(ut.isMeshPhongMaterial||ut.isMeshToonMaterial||ut.isMeshLambertMaterial||ut.isMeshBasicMaterial||ut.isMeshStandardMaterial||ut.isShaderMaterial)&&Me.setValue(w,"isOrthographic",D.isOrthographicCamera===!0),it!==D&&(it=D,Vi=!0,pr=!0)}if(Xt.needsLights&&(fn.state.sunShadowMap.length>0&&Me.setValue(w,"sunShadowMap",fn.state.sunShadowMap,st),fn.state.directionalShadowMap.length>0&&Me.setValue(w,"directionalShadowMap",fn.state.directionalShadowMap,st),fn.state.spotShadowMap.length>0&&Me.setValue(w,"spotShadowMap",fn.state.spotShadowMap,st),fn.state.pointShadowMap.length>0&&Me.setValue(w,"pointShadowMap",fn.state.pointShadowMap,st)),ht.isSkinnedMesh){Me.setOptional(w,ht,"bindMatrix"),Me.setOptional(w,ht,"bindMatrixInverse");let Ee=ht.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),Me.setValue(w,"boneTexture",Ee.boneTexture,st))}ht.isBatchedMesh&&(Me.setOptional(w,ht,"batchingTexture"),Me.setValue(w,"batchingTexture",ht._matricesTexture,st),Me.setOptional(w,ht,"batchingIdTexture"),Me.setValue(w,"batchingIdTexture",ht._indirectTexture,st),Me.setOptional(w,ht,"batchingColorTexture"),ht._colorsTexture!==null&&Me.setValue(w,"batchingColorTexture",ht._colorsTexture,st));let Hi=vt.morphAttributes;if((Hi.position!==void 0||Hi.normal!==void 0||Hi.color!==void 0)&&O.update(ht,vt,On),(Vi||Xt.receiveShadow!==ht.receiveShadow)&&(Xt.receiveShadow=ht.receiveShadow,Me.setValue(w,"receiveShadow",ht.receiveShadow)),(ut.isMeshStandardMaterial||ut.isMeshLambertMaterial||ut.isMeshPhongMaterial)&&ut.envMap===null&&Q.environment!==null&&(Ue.envMapIntensity.value=Q.environmentIntensity),Ue.dfgLUT!==void 0&&(Ue.dfgLUT.value=g1()),Vi){if(Me.setValue(w,"toneMappingExposure",P.toneMappingExposure),Xt.needsLights&&Ex(Ue,pr),Wt&&ut.fog===!0&&zt.refreshFogUniforms(Ue,Wt),zt.refreshMaterialUniforms(Ue,ut,W,z,E.state.transmissionRenderTarget[D.id]),Xt.needsLights&&Xt.lightProbeGrid){let Ee=Xt.lightProbeGrid;Ue.probesSH.value=Ee.texture,Ue.probesMin.value.copy(Ee.boundingBox.min),Ue.probesMax.value.copy(Ee.boundingBox.max),Ue.probesResolution.value.copy(Ee.resolution)}Ra.upload(w,Ap(Xt),Ue,st)}if(ut.isShaderMaterial&&ut.uniformsNeedUpdate===!0&&(Ra.upload(w,Ap(Xt),Ue,st),ut.uniformsNeedUpdate=!1),ut.isSpriteMaterial&&Me.setValue(w,"center",ht.center),Me.setValue(w,"modelViewMatrix",ht.modelViewMatrix),Me.setValue(w,"normalMatrix",ht.normalMatrix),Me.setValue(w,"modelMatrix",ht.matrixWorld),ut.uniformsGroups!==void 0){let Ee=ut.uniformsGroups;for(let Gi=0,mr=Ee.length;Gi<mr;Gi++){let Ip=Ee[Gi];xt.update(Ip,On),xt.bind(Ip,On)}}return On}function Ex(D,Q){D.ambientLightColor.needsUpdate=Q,D.lightProbe.needsUpdate=Q,D.sunLights.needsUpdate=Q,D.sunLightShadows.needsUpdate=Q,D.directionalLights.needsUpdate=Q,D.directionalLightShadows.needsUpdate=Q,D.pointLights.needsUpdate=Q,D.pointLightShadows.needsUpdate=Q,D.spotLights.needsUpdate=Q,D.spotLightShadows.needsUpdate=Q,D.rectAreaLights.needsUpdate=Q,D.hemisphereLights.needsUpdate=Q}function Tx(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return J},this.getRenderTarget=function(){return ct},this.setRenderTargetTextures=function(D,Q,vt){let ut=Y.get(D);ut.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,ut.__autoAllocateDepthBuffer===!1&&(ut.__useRenderToTexture=!1),Y.get(D.texture).__webglTexture=Q,Y.get(D.depthTexture).__webglTexture=ut.__autoAllocateDepthBuffer?void 0:vt,ut.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,Q){let vt=Y.get(D);vt.__webglFramebuffer=Q,vt.__useDefaultFramebuffer=Q===void 0},this.setRenderTarget=function(D,Q=0,vt=0){ct=D,G=Q,J=vt;let ut=null,ht=!1,Wt=!1;if(D){let Ht=Y.get(D);if(Ht.__useDefaultFramebuffer!==void 0){b.bindFramebuffer(w.FRAMEBUFFER,Ht.__webglFramebuffer),dt.copy(D.viewport),Pt.copy(D.scissor),At=D.scissorTest,b.viewport(dt),b.scissor(Pt),b.setScissorTest(At),j=-1;return}else if(Ht.__webglFramebuffer===void 0)st.setupRenderTarget(D);else if(Ht.__hasExternalTextures)st.rebindTextures(D,Y.get(D.texture).__webglTexture,Y.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let oe=D.depthTexture;if(Ht.__boundDepthTexture!==oe){if(oe!==null&&Y.has(oe)&&(D.width!==oe.image.width||D.height!==oe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");st.setupDepthRenderbuffer(D)}}let Yt=D.texture;(Yt.isData3DTexture||Yt.isDataArrayTexture||Yt.isCompressedArrayTexture)&&(Wt=!0);let $t=Y.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray($t[Q])?ut=$t[Q][vt]:ut=$t[Q],ht=!0):D.samples>0&&st.useMultisampledRTT(D)===!1?ut=Y.get(D).__webglMultisampledFramebuffer:Array.isArray($t)?ut=$t[vt]:ut=$t,dt.copy(D.viewport),Pt.copy(D.scissor),At=D.scissorTest}else dt.copy(pt).multiplyScalar(W).floor(),Pt.copy(rt).multiplyScalar(W).floor(),At=St;if(vt!==0&&(ut=V),b.bindFramebuffer(w.FRAMEBUFFER,ut)&&b.drawBuffers(D,ut),b.viewport(dt),b.scissor(Pt),b.setScissorTest(At),ht){let Ht=Y.get(D.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Ht.__webglTexture,vt)}else if(Wt){let Ht=Q;for(let Yt=0;Yt<D.textures.length;Yt++){let $t=Y.get(D.textures[Yt]);w.framebufferTextureLayer(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0+Yt,$t.__webglTexture,vt,Ht)}}else if(D!==null&&vt!==0){let Ht=Y.get(D.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Ht.__webglTexture,vt)}j=-1};function Rp(D){let Q=Y.get(D);return(Q.__readFormat!==D.format||Q.__readType!==D.type)&&(Q.__readFormat=D.format,Q.__readType=D.type,Q.__formatReadable=L.textureFormatReadable(D.format),Q.__typeReadable=L.textureTypeReadable(D.type)),Q}this.readRenderTargetPixels=function(D,Q,vt,ut,ht,Wt,qt,Ht=0){if(!(D&&D.isWebGLRenderTarget)){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Yt=Y.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&qt!==void 0&&(Yt=Yt[qt]),Yt){b.bindFramebuffer(w.FRAMEBUFFER,Yt);try{let $t=D.textures[Ht],oe=$t.format,ce=$t.type;D.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+Ht);let Jt=Rp($t);if(Jt.__formatReadable===!1){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Jt.__typeReadable===!1){Zt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Q>=0&&Q<=D.width-ut&&vt>=0&&vt<=D.height-ht&&w.readPixels(Q,vt,ut,ht,tt.convert(oe),tt.convert(ce),Wt)}finally{let $t=ct!==null?Y.get(ct).__webglFramebuffer:null;b.bindFramebuffer(w.FRAMEBUFFER,$t)}}},this.readRenderTargetPixelsAsync=async function(D,Q,vt,ut,ht,Wt,qt,Ht=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Yt=Y.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&qt!==void 0&&(Yt=Yt[qt]),Yt)if(Q>=0&&Q<=D.width-ut&&vt>=0&&vt<=D.height-ht){b.bindFramebuffer(w.FRAMEBUFFER,Yt);let $t=D.textures[Ht],oe=$t.format,ce=$t.type;D.textures.length>1&&w.readBuffer(w.COLOR_ATTACHMENT0+Ht);let Jt=Rp($t);if(Jt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Jt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ve=w.createBuffer();w.bindBuffer(w.PIXEL_PACK_BUFFER,ve),w.bufferData(w.PIXEL_PACK_BUFFER,Wt.byteLength,w.STREAM_READ),w.readPixels(Q,vt,ut,ht,tt.convert(oe),tt.convert(ce),0),w.bindBuffer(w.PIXEL_PACK_BUFFER,null);let Be=ct!==null?Y.get(ct).__webglFramebuffer:null;b.bindFramebuffer(w.FRAMEBUFFER,Be);let we=w.fenceSync(w.SYNC_GPU_COMMANDS_COMPLETE,0);return w.flush(),await B0(w,we,4),w.bindBuffer(w.PIXEL_PACK_BUFFER,ve),w.getBufferSubData(w.PIXEL_PACK_BUFFER,0,Wt),w.bindBuffer(w.PIXEL_PACK_BUFFER,null),w.deleteBuffer(ve),w.deleteSync(we),Wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,Q=null,vt=0){let ut=Math.pow(2,-vt),ht=Math.floor(D.image.width*ut),Wt=Math.floor(D.image.height*ut),qt=Q!==null?Q.x:0,Ht=Q!==null?Q.y:0;st.setTexture2D(D,0),w.copyTexSubImage2D(w.TEXTURE_2D,vt,0,0,qt,Ht,ht,Wt),b.unbindTexture()},this.copyTextureToTexture=function(D,Q,vt=null,ut=null,ht=0,Wt=0){let qt,Ht,Yt,$t,oe,ce,Jt,ve,Be,we=D.isCompressedTexture?D.mipmaps[Wt]:D.image;if(vt!==null)qt=vt.max.x-vt.min.x,Ht=vt.max.y-vt.min.y,Yt=vt.isBox3?vt.max.z-vt.min.z:1,$t=vt.min.x,oe=vt.min.y,ce=vt.isBox3?vt.min.z:0;else{let Ue=Math.pow(2,-ht);qt=Math.floor(we.width*Ue),Ht=Math.floor(we.height*Ue),D.isDataArrayTexture?Yt=we.depth:D.isData3DTexture?Yt=Math.floor(we.depth*Ue):Yt=1,$t=0,oe=0,ce=0}ut!==null?(Jt=ut.x,ve=ut.y,Be=ut.z):(Jt=0,ve=0,Be=0);let Se=tt.convert(Q.format),en=tt.convert(Q.type),Xt;Q.isData3DTexture?(st.setTexture3D(Q,0),Xt=w.TEXTURE_3D):Q.isDataArrayTexture||Q.isCompressedArrayTexture?(st.setTexture2DArray(Q,0),Xt=w.TEXTURE_2D_ARRAY):(st.setTexture2D(Q,0),Xt=w.TEXTURE_2D),b.activeTexture(w.TEXTURE0),b.pixelStorei(w.UNPACK_FLIP_Y_WEBGL,Q.flipY),b.pixelStorei(w.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Q.premultiplyAlpha),b.pixelStorei(w.UNPACK_ALIGNMENT,Q.unpackAlignment);let fn=b.getParameter(w.UNPACK_ROW_LENGTH),de=b.getParameter(w.UNPACK_IMAGE_HEIGHT),On=b.getParameter(w.UNPACK_SKIP_PIXELS),ci=b.getParameter(w.UNPACK_SKIP_ROWS),Vi=b.getParameter(w.UNPACK_SKIP_IMAGES);b.pixelStorei(w.UNPACK_ROW_LENGTH,we.width),b.pixelStorei(w.UNPACK_IMAGE_HEIGHT,we.height),b.pixelStorei(w.UNPACK_SKIP_PIXELS,$t),b.pixelStorei(w.UNPACK_SKIP_ROWS,oe),b.pixelStorei(w.UNPACK_SKIP_IMAGES,ce);let pr=D.isDataArrayTexture||D.isData3DTexture,Me=Q.isDataArrayTexture||Q.isData3DTexture;if(D.isDepthTexture){let Ue=Y.get(D),Hi=Y.get(Q),Ee=Y.get(Ue.__renderTarget),Gi=Y.get(Hi.__renderTarget);b.bindFramebuffer(w.READ_FRAMEBUFFER,Ee.__webglFramebuffer),b.bindFramebuffer(w.DRAW_FRAMEBUFFER,Gi.__webglFramebuffer);for(let mr=0;mr<Yt;mr++)pr&&(w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Y.get(D).__webglTexture,ht,ce+mr),w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Y.get(Q).__webglTexture,Wt,Be+mr)),w.blitFramebuffer($t,oe,qt,Ht,Jt,ve,qt,Ht,w.DEPTH_BUFFER_BIT,w.NEAREST);b.bindFramebuffer(w.READ_FRAMEBUFFER,null),b.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else if(ht!==0||D.isRenderTargetTexture||Y.has(D)){let Ue=Y.get(D),Hi=Y.get(Q);b.bindFramebuffer(w.READ_FRAMEBUFFER,F),b.bindFramebuffer(w.DRAW_FRAMEBUFFER,B);for(let Ee=0;Ee<Yt;Ee++)pr?w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Ue.__webglTexture,ht,ce+Ee):w.framebufferTexture2D(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Ue.__webglTexture,ht),Me?w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Hi.__webglTexture,Wt,Be+Ee):w.framebufferTexture2D(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Hi.__webglTexture,Wt),ht!==0?w.blitFramebuffer($t,oe,qt,Ht,Jt,ve,qt,Ht,w.COLOR_BUFFER_BIT,w.NEAREST):Me?w.copyTexSubImage3D(Xt,Wt,Jt,ve,Be+Ee,$t,oe,qt,Ht):w.copyTexSubImage2D(Xt,Wt,Jt,ve,$t,oe,qt,Ht);b.bindFramebuffer(w.READ_FRAMEBUFFER,null),b.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else Me?D.isDataTexture||D.isData3DTexture?w.texSubImage3D(Xt,Wt,Jt,ve,Be,qt,Ht,Yt,Se,en,we.data):Q.isCompressedArrayTexture?w.compressedTexSubImage3D(Xt,Wt,Jt,ve,Be,qt,Ht,Yt,Se,we.data):w.texSubImage3D(Xt,Wt,Jt,ve,Be,qt,Ht,Yt,Se,en,we):D.isDataTexture?w.texSubImage2D(w.TEXTURE_2D,Wt,Jt,ve,qt,Ht,Se,en,we.data):D.isCompressedTexture?w.compressedTexSubImage2D(w.TEXTURE_2D,Wt,Jt,ve,we.width,we.height,Se,we.data):w.texSubImage2D(w.TEXTURE_2D,Wt,Jt,ve,qt,Ht,Se,en,we);b.pixelStorei(w.UNPACK_ROW_LENGTH,fn),b.pixelStorei(w.UNPACK_IMAGE_HEIGHT,de),b.pixelStorei(w.UNPACK_SKIP_PIXELS,On),b.pixelStorei(w.UNPACK_SKIP_ROWS,ci),b.pixelStorei(w.UNPACK_SKIP_IMAGES,Vi),Wt===0&&Q.generateMipmaps&&w.generateMipmap(Xt),b.unbindTexture()},this.initRenderTarget=function(D){Y.get(D).__webglFramebuffer===void 0&&st.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?st.setTextureCube(D,0):D.isData3DTexture?st.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?st.setTexture2DArray(D,0):st.setTexture2D(D,0),b.unbindTexture()},this.resetState=function(){G=0,J=0,ct=null,b.reset(),Et.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=le._getDrawingBufferColorSpace(t),e.unpackColorSpace=le._getUnpackColorSpace()}}});var Pa=ef((Ag,kh)=>{(function(s,t){typeof kh=="object"&&kh.exports?kh.exports=t():s.TrastiendaMapa=t()})(typeof self<"u"?self:Ag,function(){"use strict";let i=48.800000000000004,r=2.7,a=2.1;function o(P){let C=P>>>0,U=()=>{C=C+1831565813|0;let V=Math.imul(C^C>>>15,1|C);return V=V+Math.imul(V^V>>>7,61|V)^V,((V^V>>>14)>>>0)/4294967296};return U.ent=(V,F)=>V+Math.floor(U()*(F-V+1)),U.uno=V=>V[Math.floor(U()*V.length)],U.baraja=V=>{for(let F=V.length-1;F>0;F--){let B=Math.floor(U()*(F+1));[V[F],V[B]]=[V[B],V[F]]}return V},U}let l={casillero:[.4,.3,1.95],archivador:[.24,.31,1.32],escritorio:[.75,.38,.74],silla:[.27,.27,.88],cajas:[.42,.36,.82],bidon:[.17,.17,1.05],mesa:[.6,.6,.72],estante:[.5,.2,1.85],tablero:[.3,.09,1.7]},c=[[0,1],[1,0],[0,-1],[-1,0]];function h(P){for(let C=0;C<40;C++){let U=f((P>>>0)+C*7919>>>0);if(U)return U.semilla=P>>>0,U.vuelta=C,U}throw new Error("sin plano para "+P)}function f(P){let C=o(P),U=new Uint8Array(59536),V=(N,q)=>N<0||q<0||N>=244||q>=244?1:U[q*244+N],F=[];(function N(q,ft,O,at,X){let tt=O*at,Et=O>=9,xt=at>=9;if(!Et&&!xt||X>3&&tt<150&&C()<.42||X>2&&tt<330&&Math.max(O,at)<21&&C()<.16){F.push({x:q,z:ft,w:O,h:at});return}let Ot=Et&&(!xt||(O>at*1.25?!0:at>O*1.25?!1:C()<.5)),ie=Ot?O:at;if(ie>=13&&C()<.24){let me=C.ent(2,3),Ae=C.ent(4,ie-me-4);Ot?(N(q,ft,Ae,at,X+1),F.push({x:q+Ae,z:ft,w:me,h:at,pasillo:!0}),N(q+Ae+me,ft,O-Ae-me,at,X+1)):(N(q,ft,O,Ae,X+1),F.push({x:q,z:ft+Ae,w:O,h:me,pasillo:!0}),N(q,ft+Ae+me,O,at-Ae-me,X+1));return}let jt=C.ent(4,ie-4);Ot?(N(q,ft,jt,at,X+1),N(q+jt,ft,O-jt,at,X+1)):(N(q,ft,O,jt,X+1),N(q,ft+jt,O,at-jt,X+1))})(0,0,81,81,0),F.forEach((N,q)=>{N.i=q,N.cx=(N.x+N.w/2)*.6+.1,N.cz=(N.z+N.h/2)*.6+.1,N.ady=[]});for(let N of F){for(let q=N.x*3;q<=(N.x+N.w)*3;q++)U[N.z*3*244+q]=1,U[(N.z+N.h)*3*244+q]=1;for(let q=N.z*3;q<=(N.z+N.h)*3;q++)U[q*244+N.x*3]=1,U[q*244+(N.x+N.w)*3]=1}let B=[];for(let N=0;N<F.length;N++)for(let q=N+1;q<F.length;q++){let ft=F[N],O=F[q],at=null;if(ft.x+ft.w===O.x||O.x+O.w===ft.x){let X=Math.max(ft.z,O.z),tt=Math.min(ft.z+ft.h,O.z+O.h);tt-X>=2&&(at={eje:0,p:ft.x+ft.w===O.x?O.x:ft.x,d:X,h:tt})}else if(ft.z+ft.h===O.z||O.z+O.h===ft.z){let X=Math.max(ft.x,O.x),tt=Math.min(ft.x+ft.w,O.x+O.w);tt-X>=2&&(at={eje:1,p:ft.z+ft.h===O.z?O.z:ft.z,d:X,h:tt})}at&&B.push({a:N,b:q,...at})}C.baraja(B);let G=F.map((N,q)=>q),J=N=>{for(;G[N]!==N;)N=G[N]=G[G[N]];return N},ct=F.map(()=>0);for(let N of B){let q=J(N.a),ft=J(N.b);q!==ft&&(G[q]=ft,N.pasa=!0,ct[N.a]++,ct[N.b]++)}for(let N of B)!N.pasa&&(C()<.36||ct[N.a]<2||ct[N.b]<2)&&(N.pasa=!0,ct[N.a]++,ct[N.b]++);let j=[],it=(N,q,ft)=>{N.eje===0?U[q*244+N.p*3]=ft:U[N.p*3*244+q]=ft};for(let N of B){if(!N.pasa)continue;F[N.a].ady.push(N.b),F[N.b].ady.push(N.a);let q=N.d*3+1,ft=N.h*3-1,O=ft-q+1,at=C();if(at<.34||O<7){let X=Math.min(5,O),tt=q+C.ent(0,O-X);for(let Nt=tt;Nt<tt+X;Nt++)it(N,Nt,2);let Et=(tt+X/2)*.2,xt=(N.p*3+.5)*.2;X===5&&j.push({x:N.eje===0?xt:Et,z:N.eje===0?Et:xt,eje:N.eje,ancho:1,c0:tt,p:N.p*3})}else if(at<.72){let X=C.ent(6,Math.min(15,O)),tt=q+C.ent(0,O-X);for(let Et=tt;Et<tt+X;Et++)it(N,Et,0)}else{let X=O>12?C.ent(1,4):0;for(let tt=q+X;tt<=ft-X;tt++)it(N,tt,0)}}for(let N of F){if(N.pasillo||N.w<7||N.h<7)continue;let q=C();if(q<.42){let ft=C.ent(4,6),O=C.ent(4,6);for(let at=N.z+3;at<=N.z+N.h-3;at+=O)for(let X=N.x+3;X<=N.x+N.w-3;X+=ft)if(!(C()<.12))for(let tt=0;tt<3;tt++)for(let Et=0;Et<3;Et++)U[(at*3+tt)*244+X*3+Et]=1}else if(q<.86){let ft=C.ent(1,Math.max(1,Math.floor(N.w*N.h/55)));for(let O=0;O<ft;O++){let at=C.ent(3,6),X=C()<.5,tt=C()<.35,Et=N.x+C.ent(2,Math.max(2,N.w-(X?at:0)-2)),xt=N.z+C.ent(2,Math.max(2,N.h-(X?0:at)-2));for(let Nt=0;Nt<=at*3;Nt++){let Ot=Et*3+(X?Nt:0),ie=xt*3+(X?0:Nt);Ot<(N.x+N.w)*3&&ie<(N.z+N.h)*3&&(U[ie*244+Ot]=1)}if(tt)for(let Nt=0;Nt<=6;Nt++){let Ot=Et*3+(X?0:Nt),ie=xt*3+(X?Nt:0);Ot<(N.x+N.w)*3&&ie<(N.z+N.h)*3&&(U[ie*244+Ot]=1)}}}}for(let N of B)if(N.pasa){for(let q=N.d*3+1;q<N.h*3;q++)if((N.eje===0?U[q*244+N.p*3]:U[N.p*3*244+q])!==1)for(let O=-4;O<=4;O++){if(!O)continue;let at=N.eje===0?N.p*3+O:q,X=N.eje===0?q:N.p*3+O;at>0&&X>0&&at<243&&X<243&&at%3+X%3>0&&u(F,at,X)===!1&&(U[X*244+at]=0)}}let dt=()=>d(U,null,2),Pt=C.uno(F.filter(N=>!N.pasillo&&N.w>=5&&N.h>=5&&N.w*N.h<140));if(!Pt)return null;let At=dt(),I=N=>m(At,Math.floor(N.cx/.2),Math.floor(N.cz/.2),12),x=I(Pt);if(x<0)return null;let $=A(At,x);for(let N of F)if(N.c=I(N),N.d=N.c<0?-1:$[N.c],N.d<0&&N.w*N.h>20)return null;let z=[];for(let N of F)N.d<28/.2||(N.x===0&&N.h>=4&&z.push([N,1]),N.x+N.w===81&&N.h>=4&&z.push([N,3]),N.z===0&&N.w>=4&&z.push([N,0]),N.z+N.h===81&&N.w>=4&&z.push([N,2]));if(!z.length)return null;let W=null;for(let[N,q]of C.baraja(z)){let ft=q%2?(N.z+C.ent(1,N.h-2))*.6+.4:(N.x+C.ent(1,N.w-2))*.6+.4,O=q===1?.2:q===3?i-.2:ft,at=q===0?.2:q===2?i-.2:ft,X=O+c[q][0]*.7,tt=at+c[q][1]*.7,Et=Math.floor(tt/.2)*244+Math.floor(X/.2);if(At[Et]&&$[Et]>0&&y(U,X,tt,.5)){W={x:O,z:at,g:q,sala:N.i,c:Et};break}}if(!W)return null;let nt=A(At,W.c),yt=F.filter(N=>!N.pasillo&&N.w>=4&&N.h>=4&&N.d>14/.2&&nt[N.c]>12/.2&&N.i!==W.sala);if(yt.length<6)return null;let pt=null;for(let N=0;N<24;N++){let q=[C.uno(yt),C.uno(yt),C.uno(yt)];if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;let ft=A(At,q[0].c),O=A(At,q[1].c),at=Math.min(ft[q[1].c],ft[q[2].c],O[q[2].c]);(!pt||at>pt.v)&&(pt={v:at,t:q})}if(!pt||pt.v<17/.2)return null;let rt=pt.t.map(N=>A(At,N.c));for(let N of F){let q=0;for(let ft=1;ft<3;ft++)rt[ft][N.c]<rt[q][N.c]&&(q=ft);N.sec=N.c<0?0:q}let St=[],Z=new Uint8Array(59536),lt=(N,q,ft,O,at)=>{for(let X=Math.floor((q-O-at)/.2);X<=Math.floor((q+O+at)/.2);X++)for(let tt=Math.floor((N-ft-at)/.2);tt<=Math.floor((N+ft+at)/.2);tt++)if(V(tt,X)||Z[X*244+tt])return!1;return!0},mt=(N,q,ft,O,at)=>{for(let X=Math.floor((q-O)/.2+.01);X<=Math.floor((q+O)/.2-.01);X++)for(let tt=Math.floor((N-ft)/.2+.01);tt<=Math.floor((N+ft)/.2-.01);tt++)Z[X*244+tt]=at};for(let N of B)if(N.pasa){for(let q=N.d*3+1;q<N.h*3;q++)if((N.eje===0?U[q*244+N.p*3]:U[N.p*3*244+q])!==1)for(let O=-5;O<=5;O++){let at=N.eje===0?N.p*3+O:q,X=N.eje===0?q:N.p*3+O;at>=0&&X>=0&&at<244&&X<244&&(Z[X*244+at]=2)}}mt(W.x,W.z,1.1,1.1,2);let bt=(N,q,ft,O,at)=>{let[X,tt,Et]=l[N],xt=O%2?tt:X,Nt=O%2?X:tt;mt(q,ft,xt,Nt,1);let Ot={t:N,x:q,z:ft,g:O,hx:xt,hz:Nt,h:Et,...at};return St.push(Ot),Ot},Tt=(N,q,ft)=>{let[O,at]=l[q];for(let X=0;X<14;X++){let tt=C.ent(0,3),Et=O+.05,xt=N.x*.6+.2,Nt=(N.x+N.w)*.6,Ot=N.z*.6+.2,ie=(N.z+N.h)*.6,jt,me;tt===0?(me=Ot+at+.03,jt=xt+Et+C()*Math.max(0,Nt-xt-2*Et)):tt===2?(me=ie-at-.03,jt=xt+Et+C()*Math.max(0,Nt-xt-2*Et)):tt===1?(jt=xt+at+.03,me=Ot+Et+C()*Math.max(0,ie-Ot-2*Et)):(jt=Nt-at-.03,me=Ot+Et+C()*Math.max(0,ie-Ot-2*Et));let Ae=tt%2?at:O,hr=tt%2?O:at;if(!lt(jt,me,Ae,hr,-.02))continue;let fr=!0;for(let dr of[-O*.95,0,O*.95]){let jh=jt-c[tt][0]*(at+.14)+(tt%2?0:dr),mc=me-c[tt][1]*(at+.14)+(tt%2?dr:0);V(Math.floor(jh/.2),Math.floor(mc/.2))!==1&&(fr=!1)}let _i=ft||.75;if(!(!fr||!lt(jt+c[tt][0]*(at+_i/2),me+c[tt][1]*(at+_i/2),tt%2?_i/2-.02:O,tt%2?O:_i/2-.02,-.02)))return{x:jt,z:me,g:tt}}return null},Ft=(N,q)=>({x:N.x+c[N.g][0]*q,z:N.z+c[N.g][1]*q}),Lt=[];for(let N=0;N<3;N++){let q=Tt(pt.t[N],"tablero",1);if(!q)return null;bt("tablero",q.x,q.z,q.g,{k:N});let ft=Ft(q,.6);mt(ft.x,ft.z,.4,.4,2),Lt.push({x:q.x,z:q.z,g:q.g,sala:pt.t[N].i,fx:ft.x,fz:ft.z})}let et=[];for(let N of C.baraja(F.slice())){if(et.length>=15)break;if(N.w*N.h<24||N===Pt||et.some(O=>{let at=O.x-N.cx,X=O.z-N.cz;return at*at+X*X<56}))continue;let q=Tt(N,"casillero",.9);if(!q)continue;bt("casillero",q.x,q.z,q.g,{k:et.length});let ft=Ft(q,.75);mt(ft.x,ft.z,.3,.3,2),et.push({x:q.x,z:q.z,g:q.g,fx:ft.x,fz:ft.z})}if(et.length<9)return null;let Rt=(N,q)=>{let[ft,O]=l[q];for(let at=0;at<10;at++){let X=(N.x+1)*.6+C()*Math.max(.1,(N.w-2)*.6),tt=(N.z+1)*.6+C()*Math.max(.1,(N.h-2)*.6),Et=Math.max(ft,O);if(lt(X,tt,Et,Et,.65))return{x:X,z:tt,g:C.ent(0,3)}}return null};for(let N of F){if(N.w*N.h<20)continue;let q=C(),ft=(O,at)=>{for(let X=0;X<at;X++){let tt=Tt(N,O);tt&&bt(O,tt.x,tt.z,tt.g,{v:C()})}};if(q<.34){let O=Rt(N,"silla");O&&C()<.6&&bt("silla",O.x,O.z,O.g,{v:C(),gira:C()*6.28})}else if(q<.5)ft("archivador",C.ent(1,3)),C()<.5&&ft("cajas",1);else if(q<.68){let O=Rt(N,"escritorio");if(O){bt("escritorio",O.x,O.z,O.g,{v:C()});let at=Ft(O,.72);lt(at.x,at.z,.27,.27,0)&&bt("silla",at.x,at.z,(O.g+2)%4,{v:C(),gira:C()*.9-.45})}ft("archivador",C.ent(0,2))}else q<.8?(ft("cajas",C.ent(1,3)),ft("estante",1)):q<.9&&(ft("bidon",1),ft("silla",C.ent(1,3)))}let w=d(U,St,2),K=m(w,Math.floor(Pt.cx/.2),Math.floor(Pt.cz/.2),14);if(K<0)return null;At=w,$=A(At,K);let _t=(N,q)=>{let ft=m(At,Math.floor(N/.2),Math.floor(q/.2),3);return ft>=0&&$[ft]>=0};for(let N of Lt)if(!_t(N.fx,N.fz))return null;for(let N of et)if(!_t(N.fx,N.fz))return null;if(!_t(W.x+c[W.g][0]*.7,W.z+c[W.g][1]*.7))return null;for(let N of F)N.c=m(At,Math.floor(N.cx/.2),Math.floor(N.cz/.2),12),N.d=N.c<0?-1:$[N.c];let L=[];for(let N of C.baraja(j)){if(L.length>=11)break;L.some(q=>(q.x-N.x)*(q.x-N.x)+(q.z-N.z)*(q.z-N.z)<30)||L.push({x:N.x,z:N.z,eje:N.eje,abierta:C()<.55?1:0,bis:C()<.5?1:-1})}let b=new Int16Array(6561).fill(-1);for(let N of F)for(let q=N.z;q<N.z+N.h;q++)for(let ft=N.x;ft<N.x+N.w;ft++)b[q*81+ft]=N.i;let H=[],Y=F.map(()=>{let N=C();return N<.13?0:N<.32?.45:.86});Y[Pt.i]=1,Y[W.sala]=.9;for(let N=1;N<80;N+=4)for(let q=1;q<79;q+=5){let ft=F[b[N*81+q]],O=ft&&b[N*81+q+1]===ft.i;for(let tt=0;tt<=3&&O;tt++)for(let Et=0;Et<=6;Et++)if(V(q*3+Et,N*3+tt)){O=!1;break}if(!O)continue;let at=C()<Y[ft.i],X=at&&C()<.055&&ft!==Pt;H.push({x:(q+1)*.6,z:(N+.5)*.6,sec:X?3:ft.sec,vive:at})}let st=Lt.map((N,q)=>T(U,W,N,q));if(st.some(N=>!N))return null;let Mt=[],wt=(N,q,ft)=>{for(let O=0;O<20;O++){let at=(N.x+.8)*.6+C()*(N.w-1.2)*.6,X=(N.z+.8)*.6+C()*(N.h-1.2)*.6,tt=Math.floor(X/.2)*244+Math.floor(at/.2);if(At[tt]&&$[tt]>=0&&!Mt.some(Et=>(Et.x-at)*(Et.x-at)+(Et.z-X)*(Et.z-X)<1))return Mt.push({t:q,x:at,z:X,y:.012,g:C()*6.28,...ft}),!0}return!1};wt(Pt,"nota",{n:0});let ot=F.filter(N=>N!==Pt&&N.d>0&&N.w*N.h>=16).sort((N,q)=>N.d-q.d);for(let N=1;N<7;N++){let q=[0,.1,.22,.38,.54,.72,.9][N],O=Math.min(ot.length-1,Math.floor(q*ot.length)+C.ent(0,2));for(;O<ot.length&&!wt(ot[O],"nota",{n:N});)O++}let gt=0;for(let N of C.baraja(ot.slice())){if(gt>=7)break;wt(N,"pila",{})&&gt++}let It=K%244,zt=K/244|0,Ut=0,Dt=-1;for(let N=0;N<16;N++){let q=N*Math.PI/8,ft=E(U,(It+.5)*.2,(zt+.5)*.2,-Math.sin(q),-Math.cos(q),20);ft>Dt&&(Dt=ft,Ut=q)}return{N:244,CEL:.2,ALTO:r,DINTEL:a,LADO:i,s:U,libre:At,salas:F,deSala:b,NT:81,inicio:{x:(It+.5)*.2,z:(zt+.5)*.2,giro:Ut,sala:Pt.i},salida:W,tableros:Lt,casilleros:et,puertas:L,muebles:St,tubos:H,ductos:st,sueltos:Mt}}function u(P,C,U){if(C%3&&U%3)return!1;for(let V of P){let F=V.x*3,B=(V.x+V.w)*3,G=V.z*3,J=(V.z+V.h)*3;if(!(C<F||C>B||U<G||U>J)&&(C===F||C===B||U===G||U===J))return!0}return!1}function d(P,C,U){let V=new Uint8Array(59536),F=new Uint8Array(59536);for(let B=0;B<59536;B++)F[B]=P[B]===1?1:0;if(C)for(let B of C)for(let G=Math.floor((B.z-B.hz)/.2+.2);G<=Math.floor((B.z+B.hz)/.2-.2);G++)for(let J=Math.floor((B.x-B.hx)/.2+.2);J<=Math.floor((B.x+B.hx)/.2-.2);J++)J>=0&&G>=0&&J<244&&G<244&&(F[G*244+J]=1);for(let B=0;B<244;B++)for(let G=0;G<244;G++){if(F[B*244+G])continue;let J=1;for(let ct=-U+1;ct<U&&J;ct++)for(let j=-U+1;j<U;j++){let it=G+j,dt=B+ct;if(it<0||dt<0||it>=244||dt>=244||F[dt*244+it]){J=0;break}}V[B*244+G]=J}return V}function m(P,C,U,V){let F=-1,B=1e9;for(let G=-V;G<=V;G++)for(let J=-V;J<=V;J++){let ct=C+J,j=U+G;if(ct<0||j<0||ct>=244||j>=244||!P[j*244+ct])continue;let it=J*J+G*G;it<B&&(B=it,F=j*244+ct)}return F}let M=8,p=[1,-1,244,-244,245,243,-243,-245],g=[0,0,0,0,1,-1,1,-1],_=[0,0,0,0,244,244,-244,-244],S=null,v=new Int32Array(59536);function A(P,C,U,V){let F=V||new Float32Array(59536);if(F.fill(-1),C<0)return F;if(!S){S=[];for(let j=0;j<M;j++)S.push(new Int32Array(59536))}let B=new Int32Array(M),G=v.fill(1<<29),J=U?U/.2*5:1<<28;G[C]=0,S[0][B[0]++]=C;let ct=0;for(let j=0;ct<M&&j<J;j++){let it=j%M,dt=S[it];if(!B[it]){ct++;continue}ct=0;let Pt=B[it];B[it]=0;for(let At=0;At<Pt;At++){let I=dt[At];if(!(G[I]!==j||F[I]>=0)){F[I]=j/5;for(let x=0;x<8;x++){let $=I+p[x];if(!P[$]||F[$]>=0||x>=4&&(!P[I+g[x]]||!P[I+_[x]]))continue;let z=j+(x<4?5:7);if(z<G[$]){G[$]=z;let W=z&7;S[W][B[W]++]=$}}}}}return F}function E(P,C,U,V,F,B){let G=Math.floor(C/.2),J=Math.floor(U/.2),ct=V>0?1:-1,j=F>0?1:-1,it=V?Math.abs(.2/V):1e9,dt=F?Math.abs(.2/F):1e9,Pt=V?(V>0?(G+1)*.2-C:C-G*.2)/Math.abs(V):1e9,At=F?(F>0?(J+1)*.2-U:U-J*.2)/Math.abs(F):1e9,I=0;for(;I<B;){if(G<0||J<0||G>=244||J>=244||P[J*244+G]===1)return I;Pt<At?(I=Pt,Pt+=it,G+=ct):(I=At,At+=dt,J+=j)}return B}function R(P,C,U,V,F){let B=V-C,G=F-U,J=Math.sqrt(B*B+G*G);return J<.01||E(P,C,U,B/J,G/J,J)>=J}function y(P,C,U,V){for(let F=Math.floor((U-V)/.2);F<=Math.floor((U+V)/.2);F++)for(let B=Math.floor((C-V)/.2);B<=Math.floor((C+V)/.2);B++)if(B>0&&F>0&&B<243&&F<243&&P[F*244+B]===1)return!1;return!0}function T(P,C,U,V){let B=Z=>Math.max(0,Math.min(80,Math.floor((Z-.2)/.6))),G=[B(C.x+c[C.g][0]*.5),B(C.z+c[C.g][1]*.5)],J=[B(U.fx),B(U.fz)],ct=(V-1)*.13,j=(Z,lt,mt,bt)=>{for(let Tt=0;Tt<=3;Tt++)if(P[(lt*3+2+bt*Tt)*244+Z*3+2+mt*Tt]===1)return!1;return!0},it=[[1,0],[-1,0],[0,1],[0,-1]],dt=new Float32Array(6561*4).fill(1e9),Pt=new Int32Array(6561*4).fill(-1),At=[],I=(Z,lt)=>{(At[Z]||(At[Z]=[])).push(lt)};for(let Z=0;Z<4;Z++){let lt=(G[1]*81+G[0])*4+Z;dt[lt]=0,I(0,lt)}let x=-1;for(let Z=0;Z<At.length&&x<0;Z++)for(let lt of At[Z]||[]){if(dt[lt]!==Z)continue;let mt=lt&3,bt=lt>>2,Tt=bt%81,Ft=bt/81|0;if(Tt===J[0]&&Ft===J[1]){x=lt;break}for(let Lt=0;Lt<4;Lt++){let et=Tt+it[Lt][0],Rt=Ft+it[Lt][1];if(et<0||Rt<0||et>=81||Rt>=81||!j(Tt,Ft,it[Lt][0],it[Lt][1]))continue;let w=(Rt*81+et)*4+Lt,K=Z+1+(Lt===mt?0:5);K<dt[w]&&(dt[w]=K,Pt[w]=lt,I(K,w))}}if(x<0)return null;let $=[];for(let Z=x;Z>=0;Z=Pt[Z]){let lt=Z>>2;$.push([(lt%81+.5)*.6+.2+ct,((lt/81|0)+.5)*.6+.2+ct])}$.reverse();let z=[];$.forEach((Z,lt)=>{let mt=$[lt-1],bt=$[lt+1];(!mt||!bt||Math.abs((Z[0]-mt[0])*(bt[1]-Z[1])-(Z[1]-mt[1])*(bt[0]-Z[0]))>1e-6)&&(!mt||Math.abs(Z[0]-mt[0])+Math.abs(Z[1]-mt[1])>1e-6)&&z.push(Z)});let W=(Z,lt,mt)=>mt%2?[lt.x,Z[1]]:[Z[0],lt.z],nt=z[0],yt=z[z.length-1],pt=W(nt,C,C.g),rt={x:U.x-c[U.g][0]*.03,z:U.z-c[U.g][1]*.03},St=U.g%2?[yt[0],U.z]:[U.x,yt[1]];return[pt,...z,St,[rt.x,rt.z]]}return{genera:h,azar:o,distancias:A,camina:d,cerca:m,rayo:E,ve:R,CEL:.2,N:244,NT:81,LADO:i,ALTO:r,DINTEL:a,MUEBLES:l,GIROS:c,TEJ:3}})});var Rg=ef((Cg,Vh)=>{(function(s,t){typeof Vh=="object"&&Vh.exports?Vh.exports=t(Pa()):s.TrastiendaMotor=t(s.TrastiendaMapa)})(typeof self<"u"?self:Cg,function(s){"use strict";let{CEL:t,N:e,GIROS:n}=s,i=1/60,r=1,a={radio:.26,cuclillas:1.15,anda:2.15,corre:4.55,aire:7.5,repone:11,oyeCuclillas:1.6,oyeAnda:6.2,oyeCorre:17,bateria:330,pila:.55,cintas:14,vidas:3,bajar:2.4,abrir:2.6,aliento:9,alcance:.95,ronda:1.15,investiga:2.3,persigue:4.2,extra:.16},o=(I,x)=>Math.sqrt(I*I+x*x),l=(I,x,$)=>I<x?x:I>$?$:I,c=(I,x)=>Math.floor(x/t)*e+Math.floor(I/t);function h(I,x){let $=x&&x.mapa||s.genera(I),z={semilla:I,mapa:$,op:{tranquilo:!1,...x,mapa:void 0},t:0,paso:0,ev:[],fin:null,tab:[0,0,0],baja:[0,0,0],puertas:$.puertas.map(W=>({ab:W.abierta,v:W.abierta?1:0})),sueltos:$.sueltos.map(()=>1),marcas:[],jug:[],abre:0,r:s.azar((I^334515)>>>0)};return z.libreInq=s.camina($.s,$.muebles,2),z.jug.push(f($.inicio)),z.inq={x:1,z:1,giro:0,v:0,est:"lejos",t:0,meta:-1,campo:new Float32Array(e*e),campoT:0,campoC:-2,ve:0,sigue:0,sosp:null,ira:0,pie:0,quieto:0,fuera:!0,ultimo:null,px:0,pz:0,asomo:0,hx:0,hz:0},z.dir={tension:0,calma:60,acechos:0,asomos:0,proximoAsomo:95,persecuciones:0},T(z,y(z,26)),z}let f=I=>({x:I.x,z:I.z,giro:I.giro,alza:0,vx:0,vz:0,modo:0,aire:1,ahogo:0,alto:1.62,linterna:0,bateria:1,dentro:-1,aliento:1,aguanta:0,vidas:a.vidas,vivo:!0,caido:0,usaA:0,linA:0,cinA:0,haz:0,hazQ:null,notas:[],cintas:a.cintas,pie:0,lado:1,dist:null,distC:-1,fuera:!1,mira:null,ruido:0,vistoT:9});function u(I,x,$){let z=0;for(let W of I.mapa.tubos){if(!W.vive||(W.sec<3?I.tab[W.sec]:I.tab[0]+I.tab[1]+I.tab[2]===3))continue;let nt=(W.x-x)*(W.x-x)+(W.z-$)*(W.z-$);nt<30&&s.ve(I.mapa.s,x,$,W.x,W.z)&&(z+=3.2/(2.4+nt))}return Math.min(1,z)}function d(I,x,$){let z=I.mapa.s;for(let W=0;W<2;W++){let nt=Math.floor((x.x-$)/t),yt=Math.floor((x.x+$)/t),pt=Math.floor((x.z-$)/t),rt=Math.floor((x.z+$)/t);for(let St=pt;St<=rt;St++)for(let Z=nt;Z<=yt;Z++)Z>=0&&St>=0&&Z<e&&St<e&&z[St*e+Z]!==1||m(x,$,Z*t,St*t,(Z+1)*t,(St+1)*t);for(let St of I.mapa.muebles)Math.abs(St.x-x.x)>1.4||Math.abs(St.z-x.z)>1.4||m(x,$,St.x-St.hx,St.z-St.hz,St.x+St.hx,St.z+St.hz);I.mapa.puertas.forEach((St,Z)=>{I.puertas[Z].v>.35||Math.abs(St.x-x.x)>1.4||Math.abs(St.z-x.z)>1.4||(St.eje===0?m(x,$,St.x-.05,St.z-.5,St.x+.05,St.z+.5):m(x,$,St.x-.5,St.z-.05,St.x+.5,St.z+.05))})}}function m(I,x,$,z,W,nt){let yt=l(I.x,$,W),pt=l(I.z,z,nt),rt=I.x-yt,St=I.z-pt,Z=rt*rt+St*St;if(Z>=x*x)return;if(Z>1e-9){let Lt=Math.sqrt(Z),et=(x-Lt)/Lt;I.x+=rt*et,I.z+=St*et;return}let lt=I.x-$,mt=W-I.x,bt=I.z-z,Tt=nt-I.z,Ft=Math.min(lt,mt,bt,Tt);Ft===lt?I.x=$-x:Ft===mt?I.x=W+x:Ft===bt?I.z=z-x:I.z=nt+x}function M(I,x){let $=I.mapa;if(x.dentro>=0)return{q:"sale",i:x.dentro};let z=-Math.sin(x.giro),W=-Math.cos(x.giro),nt=null,yt=0,pt=(rt,St,Z,lt,mt,bt)=>{let Tt=Z-x.x,Ft=lt-x.z,Lt=o(Tt,Ft);if(Lt>mt)return;let et=Lt<.25?1:(Tt*z+Ft*W)/Lt;if(et<.55)return;let Rt=et*1.4-Lt*.35+(bt||0);Rt>yt&&(yt=Rt,nt={q:rt,i:St})};return $.sueltos.forEach((rt,St)=>{I.sueltos[St]&&pt(rt.t,St,rt.x,rt.z,1.6,x.alza<-.25?.3:0)}),$.tableros.forEach((rt,St)=>{I.tab[St]||pt("tablero",St,rt.x,rt.z,1.35,.1)}),$.casilleros.forEach((rt,St)=>pt("casillero",St,rt.x,rt.z,1.35)),$.puertas.forEach((rt,St)=>pt("puerta",St,rt.x,rt.z,1.45,-.1)),pt("salida",0,$.salida.x,$.salida.z,1.4,.1),nt}let p=(I,x,$,z,W)=>{I.ruidos.push({x,z:$,radio:z,que:W})};function g(I,x){return I.ev.length=0,I.ruidos=[],I.fin||(I.t+=i,I.paso++,I.jug.forEach(($,z)=>_(I,$,z,x[z]||{})),I.puertas.forEach($=>{$.v+=l($.ab-$.v,-i*2.6,i*2.6)}),G(I),I.jug.every($=>$.fuera||!$.vivo&&!$.caido)&&!I.fin&&(I.fin=I.jug.some($=>$.fuera)?"sale":"muere",I.ev.push(["fin",I.fin]))),I}function _(I,x,$,z){if(!x.vivo||x.fuera){x.modo=0;return}if(x.caido>0){x.caido-=i,x.modo=0,x.vx=x.vz=0,x.caido<=0&&(x.caido=0,A(I,x,$));return}typeof z.giro=="number"&&(x.giro=z.giro,x.alza=l(z.alza||0,-1.45,1.45)),z.linterna&&!x.linA&&x.bateria>0&&(x.linterna=x.linterna?0:1,I.ev.push(["linterna",$,x.linterna])),x.linA=z.linterna?1:0,x.linterna&&(x.bateria=Math.max(0,x.bateria-i/a.bateria),x.bateria||(x.linterna=0,I.ev.push(["sinpila",$])));let W=l(z.ax||0,-1,1),nt=l(z.az||0,-1,1),yt=o(W,nt);yt>1&&(W/=yt,nt/=yt,yt=1);let pt=!!z.agacha,rt=!!z.corre&&!pt&&nt<-.3&&!x.ahogo&&yt>.5;(x.dentro>=0||x.haz>0)&&(W=nt=yt=0,rt=!1);let St=pt?a.cuclillas:rt?a.corre:a.anda*(nt>.2?.8:1),Z=Math.sin(x.giro),lt=Math.cos(x.giro),mt=(W*lt+nt*Z)*St,bt=(-W*Z+nt*lt)*St,Tt=1-Math.exp(-i*(yt>0?9:12));x.vx+=(mt-x.vx)*Tt,x.vz+=(bt-x.vz)*Tt;let Ft=x.x,Lt=x.z;x.dentro<0&&(x.x+=x.vx*i,x.z+=x.vz*i,d(I,x,a.radio));let et=o(x.x-Ft,x.z-Lt)/i;if(x.v=et,x.modo=et<.25?0:pt?1:rt?3:2,x.agachado=pt,x.alto+=((pt?.98:1.62)-x.alto)*(1-Math.exp(-i*9)),rt&&et>1?(x.aire=Math.max(0,x.aire-i/a.aire),x.aire||(x.ahogo=2.6,I.ev.push(["ahogo",$]))):x.aire=Math.min(1,x.aire+i/(x.modo===0?a.repone*.6:a.repone)),x.ahogo>0&&(x.ahogo=Math.max(0,x.ahogo-i)),x.pie+=et*i/(rt?1.18:pt?.62:.76),x.pie>=1&&(x.pie-=1,x.lado=-x.lado,I.ev.push(["pie",$,x.modo,x.x,x.z,x.lado])),x.ruido=x.modo===0?0:x.modo===1?a.oyeCuclillas:x.modo===2?a.oyeAnda:a.oyeCorre,x.dentro>=0&&z.aguanta&&!x.sinAire?(x.aguanta=1,x.aliento=Math.max(0,x.aliento-i/a.aliento),x.aliento||(x.sinAire=2.5,x.aguanta=0,I.ev.push(["jadeo",$]),p(I,x.x,x.z,7,"jadeo"))):(x.aguanta=0,x.aliento=Math.min(1,x.aliento+i/5),x.sinAire&&(x.sinAire=Math.max(0,x.sinAire-i))),z.cinta&&!x.cinA&&x.dentro<0&&x.cintas>0){let b=-Math.sin(x.giro),H=-Math.cos(x.giro),Y=s.rayo(I.mapa.s,x.x,x.z,b,H,1.8);if(Y<1.8){let st=x.x+b*Y,Mt=x.z+H*Y,wt=st/t+b*.05,ot=Mt/t+H*.05,gt=Math.abs(st/t-Math.round(st/t)),It=Math.abs(Mt/t-Math.round(Mt/t)),zt=gt<It?b>0?3:1:H>0?2:0,Ut=l(x.alto+Math.tan(x.alza)*Y,.5,2.1);I.marcas.push({x:st,z:Mt,y:Ut,g:zt,i:wt|0,j:ot|0,k:$}),x.cintas--,I.ev.push(["cinta",$,I.marcas.length-1])}else I.ev.push(["lejos",$])}x.cinA=z.cinta?1:0,x.mira=M(I,x);let Rt=!!z.usa;if(Rt&&!x.usaA&&x.mira){let{q:b,i:H}=x.mira;if(b==="nota")I.sueltos[H]=0,x.notas.push(I.mapa.sueltos[H].n),I.ev.push(["nota",$,I.mapa.sueltos[H].n]);else if(b==="pila")I.sueltos[H]=0,x.bateria=Math.min(1,x.bateria+a.pila),I.ev.push(["pila",$]);else if(b==="puerta")v(I,H,!I.puertas[H].ab,o(x.vx,x.vz)>3?11:5.5,$);else if(b==="casillero"&&x.dentro<0){let Y=I.mapa.casilleros[H];I.jug.some(st=>st!==x&&st.dentro===H)?I.ev.push(["ocupado",$]):(x.dentro=H,x.x=Y.x,x.z=Y.z,x.vx=x.vz=0,x.entro=I.t,x.aliento=1,x.sale=!1,I.ev.push(["entra",$,H]),p(I,Y.x,Y.z,4.5,"casillero"))}else b==="sale"?S(I,x,$):b==="salida"&&I.tab[0]+I.tab[1]+I.tab[2]<3&&I.ev.push(["trabada",$])}let K=x.mira&&x.mira.q;Rt&&(K==="tablero"||K==="salida"&&I.tab[0]+I.tab[1]+I.tab[2]===3)&&yt<.3?(x.haz===0&&I.ev.push(["agarra",$,K,x.mira.i]),x.haz+=i/(K==="tablero"?a.bajar:a.abrir),x.hazQ=K,K==="tablero"&&(I.baja[x.mira.i]=x.haz),x.haz>=1&&(x.haz=0,x.hazQ=null,K==="tablero"?(I.tab[x.mira.i]=1,I.baja[x.mira.i]=1,I.ev.push(["corte",$,x.mira.i]),p(I,x.x,x.z,34,"corte"),I.dir.corte=3.4,I.dir.donde={x:x.x,z:x.z}):(x.fuera=!0,I.abre=1,I.ev.push(["escapa",$])))):x.haz>0&&(x.hazQ==="tablero"&&I.baja.forEach((b,H)=>{I.tab[H]||(I.baja[H]=0)}),I.ev.push(["suelta",$]),x.haz=0,x.hazQ=null),x.usaA=Rt?1:0;let L=s.cerca(I.libreInq,Math.floor(x.x/t),Math.floor(x.z/t),5);(L!==x.distC&&(I.paso+$*7)%14===0||!x.dist)&&(x.dist=s.distancias(I.libreInq,L,0,x.dist),x.distC=L)}function S(I,x,$){let z=I.mapa.casilleros[x.dentro];x.x=z.fx,x.z=z.fz,x.dentro=-1,x.giro=Math.atan2(-n[z.g][0],-n[z.g][1]),I.ev.push(["sale",$]),p(I,z.fx,z.fz,4.5,"casillero")}function v(I,x,$,z,W){I.puertas[x].ab=$?1:0;let nt=I.mapa.puertas[x];I.ev.push(["puerta",x,$?1:0,W,z>8?1:0]),W>=0&&p(I,nt.x,nt.z,z,"puerta")}function A(I,x,$){if(x.vidas<=0){x.vivo=!1,I.ev.push(["muere",$]);return}let z=null,W=-1;for(let nt=0;nt<40;nt++){let yt=I.r.uno(I.mapa.salas);if(yt.c<0||yt.d<0)continue;let pt=(yt.c%e+.5)*t,rt=((yt.c/e|0)+.5)*t,St=Math.min(o(pt-I.inq.x,rt-I.inq.z),24)+Math.min(o(pt-x.x,rt-x.z),18)+Math.min(o(pt-I.mapa.salida.x,rt-I.mapa.salida.z),10)+I.r()*5;St>W&&(W=St,z={x:pt,z:rt})}x.x=z.x,x.z=z.z,x.giro=I.r()*6.28,x.alza=0,x.bateria=Math.max(.12,x.bateria-.25),x.linterna=0,x.aire=.5,x.dentro=-1,x.vistoT=9,x.dist=null,I.ev.push(["despierta",$,x.vidas])}let E=(I,x,$)=>{I.est=x,I.t=$||0},R=I=>I.jug.filter(x=>x.vivo&&!x.fuera&&!x.caido);function y(I,x){let $=null,z=-1;for(let W=0;W<24;W++){let nt=I.r.uno(I.mapa.salas);if(nt.c<0||nt.d<0)continue;let yt=(nt.c%e+.5)*t,pt=((nt.c/e|0)+.5)*t,rt=99;for(let Z of I.jug)rt=Math.min(rt,o(yt-Z.x,pt-Z.z));let St=Math.min(rt,x)+I.r()*4;St>z&&(z=St,$=nt.c)}return $}function T(I,x){I.inq.x=(x%e+.5)*t,I.inq.z=((x/e|0)+.5)*t,I.inq.campoC=-2}function P(I,x,$){let z=I.inq;if(x<0)return!0;x!==z.campoC&&(I.paso-z.campoT>15||z.campoC===-2)&&(s.distancias(I.libreInq,x,0,z.campo),z.campoC=x,z.campoT=I.paso,z.rumboT=0);let W=z.campo,nt=s.cerca(I.libreInq,Math.floor(z.x/t),Math.floor(z.z/t),4);if(nt<0||W[nt]<0)return!0;if(W[nt]*t<.3)return z.v+=(0-z.v)*.2,!0;if(!(z.rumboT>I.paso)){let lt=nt,mt=nt;for(let bt=0;bt<26;bt++){let Tt=lt,Ft=W[lt];for(let Lt=-1;Lt<=1;Lt++)for(let et=-1;et<=1;et++){let Rt=lt+Lt*e+et;W[Rt]>=0&&W[Rt]<Ft&&(!et||!Lt||W[lt+et]>=0&&W[lt+Lt*e]>=0)&&(Ft=W[Rt],Tt=Rt)}if(Tt===lt)break;if(lt=Tt,bt<3||C(I,z.x,z.z,lt))mt=lt;else break}z.rx=(mt%e+.5)*t,z.rz=((mt/e|0)+.5)*t,z.rumboT=I.paso+5}let pt=z.rx-z.x,rt=z.rz-z.z,St=o(pt,rt)||1;for(let lt=0;lt<I.puertas.length;lt++){let mt=I.mapa.puertas[lt];if(!(I.puertas[lt].ab||o(mt.x-z.x,mt.z-z.z)>1)&&!((mt.x-z.x)*pt+(mt.z-z.z)*rt<0))return z.v*=.7,z.traba=(z.traba||0)+i,z.traba>(z.est==="persigue"?1.7:1.1)?(z.traba=0,v(I,lt,!0,0,-1),I.ev.push(["portazo",lt])):Math.floor((z.traba-i)/.55)!==Math.floor(z.traba/.55)&&I.ev.push(["golpe",lt]),!1}z.v+=l($-z.v,-i*9,i*7),z.x+=pt/St*z.v*i,z.z+=rt/St*z.v*i;let Z=Math.atan2(-pt,-rt)-z.giro;return Z=Math.atan2(Math.sin(Z),Math.cos(Z)),z.giro+=l(Z,-i*7,i*7),!1}function C(I,x,$,z){let W=I.libreInq,nt=(z%e+.5)*t,yt=((z/e|0)+.5)*t,pt=Math.ceil(o(nt-x,yt-$)/.12);for(let rt=1;rt<pt;rt++)if(!W[c(x+(nt-x)*rt/pt,$+(yt-$)*rt/pt)])return!1;return!0}let U=(I,x,$,z,W)=>{for(let nt=0;nt<I.puertas.length;nt++){if(I.puertas[nt].v>.4)continue;let yt=I.mapa.puertas[nt];if(yt.eje===0){if((x-yt.x)*(z-yt.x)<0){let pt=(yt.x-x)/(z-x),rt=$+(W-$)*pt;if(Math.abs(rt-yt.z)<.5)return!0}}else if(($-yt.z)*(W-yt.z)<0){let pt=(yt.z-$)/(W-$),rt=x+(z-x)*pt;if(Math.abs(rt-yt.x)<.5)return!0}}return!1},V=(I,x,$,z,W)=>s.ve(I.mapa.s,x,$,z,W)&&!U(I,x,$,z,W),F=(I,x)=>{if(!x.dist)return 99;let $=s.cerca(I.libreInq,Math.floor(I.inq.x/t),Math.floor(I.inq.z/t),4);return $<0||x.dist[$]<0?99:x.dist[$]*t};function B(I,x,$,z,W){let nt=$-x.x,yt=z-x.z,pt=o(nt,yt);return pt>26||x.dentro>=0?!1:(nt*-Math.sin(x.giro)+yt*-Math.cos(x.giro))/(pt||1)>(W||.62)&&V(I,x.x,x.z,$,z)}function G(I){let x=I.inq,$=I.dir,z=I.tab[0]+I.tab[1]+I.tab[2],W=I.op.tranquilo?1:0,nt=x.x,yt=x.z;x.t+=i;let pt=R(I);if(x.est==="atrapa"){x.t>2.7&&J(I,45-z*6);return}if(!pt.length){x.v=0;return}let rt=pt[0],St=1e9;for(let et of pt){let Rt=F(I,et);Rt<St&&(St=Rt,rt=et)}let Z=St,lt=I.jug.indexOf(rt);if(x.cerca=Z,x.est!=="persigue"&&x.est!=="asoma"){let et=(Rt,w,K,_t,L)=>{if(L>K*(W?.75:1))return;let b=_t==="corte"?1.5:L*.16;x.sosp={x:Rt+(I.r()-.5)*2*b,z:w+(I.r()-.5)*2*b,que:_t,t:I.t},x.est!=="investiga"?(I.ev.push(["oyo",x.x,x.z,L]),E(x,"investiga"),x.duda=_t==="corte"?2.6:.7):_t!=="paso"&&(x.duda=0)};if(!($.calma>0&&x.est==="lejos")){for(let Rt of pt)if(Rt.ruido&&!(x.est==="acecha"&&Rt.modo<3)){let w=F(I,Rt);w<Rt.ruido&&I.paso%12===0&&et(Rt.x,Rt.z,Rt.ruido,"paso",w)}}for(let Rt of I.ruidos){if(s.cerca(I.libreInq,Math.floor(Rt.x/t),Math.floor(Rt.z/t),6)<0)continue;let K=rt.dist&&F(I,rt)<98?o(Rt.x-rt.x,Rt.z-rt.z)+F(I,rt):99;Rt.que!=="corte"&&!($.calma>0&&x.est==="lejos")&&et(Rt.x,Rt.z,Rt.radio,Rt.que,K)}}else if(x.est==="persigue")for(let et of I.ruidos)et.que==="jadeo"&&(x.sosp={x:et.x,z:et.z,que:et.que,t:I.t});if($.corte>0&&($.corte-=i,$.corte<=0&&x.est!=="persigue")){if($.calma=0,x.fuera=!1,Z>34||Z<14){let et=j(I,rt,21,33);et>=0&&T(I,et)}x.sosp={x:$.donde.x,z:$.donde.z,que:"corte",t:I.t},E(x,"investiga"),x.duda=.4,I.ev.push(["llamado",x.x,x.z])}let mt=null,bt=0;if(x.est!=="lejos"||$.calma<=0)for(let et of pt){if(et.dentro>=0)continue;let Rt=et.x-x.x,w=et.z-x.z,K=o(Rt,w);if(K>20||!V(I,x.x,x.z,et.x,et.z)||(Rt*-Math.sin(x.giro)+w*-Math.cos(x.giro))/(K||1)<(x.est==="persigue"?-.3:.25)&&K>1.6)continue;(I.paso%10===0||et.claro===void 0)&&(et.claro=u(I,et.x,et.z));let L=et.linterna?19:(3.2+13*et.claro)*(et.agachado?.66:1);if(K>L*(W?.8:1))continue;let b=(1.15-K/L)*(et.modo===0?1.1:et.modo===1?1.2:2.1)*(K<3?2.4:1);b>bt&&(bt=b,mt=et)}mt?(x.ve=Math.min(1,x.ve+bt*i*(x.est==="persigue"?6:W?.7:1)),x.ultimo={x:mt.x,z:mt.z,vx:mt.vx,vz:mt.vz,t:I.t,k:I.jug.indexOf(mt)},mt.vistoT=0):x.ve=Math.max(0,x.ve-i*.5);for(let et of pt)et.vistoT+=i;if(x.est==="persigue"||x.est==="investiga"||x.est==="busca"){for(let et of pt)if(et.dentro<0&&o(et.x-x.x,et.z-x.z)<a.alcance&&V(I,x.x,x.z,et.x,et.z)){ct(I,et,"alcanza");return}}let Tt=et=>{x.est!=="persigue"&&(E(x,"persigue"),x.quien=I.jug.indexOf(et),x.pierde=0,$.persecuciones++,x.ve=1,I.ev.push(["ve",x.quien,x.x,x.z]))};switch(x.est){case"lejos":{if($.calma-=i,(x.meta<0||P(I,x.meta,a.ronda))&&(x.meta=y(I,30)),Z<20&&$.calma>0){let et=y(I,34);!B(I,rt,x.x,x.z,.3)&&et!==null&&I.jug.every(Rt=>!V(I,Rt.x,Rt.z,et%e*t,(et/e|0)*t))&&(T(I,et),x.meta=-1)}if($.calma<=0){x.fuera=!1;let et=j(I,rt,17,26);et>=0&&(Z>28||Z<12)&&T(I,et),E(x,$.acechos++<1||I.r()<.7?"acecha":"ronda"),x.meta=-1,x.vueltas=0}break}case"ronda":{x.espera>0?(x.espera-=i,x.v*=.85,x.giro+=Math.sin(x.t*1.7)*i*.7):(x.meta<0||P(I,x.meta,a.ronda))&&(x.espera=x.meta<0?0:1.2+I.r()*2,x.meta=it(I,rt,5,15),x.vueltas=(x.vueltas||0)+1),x.ve>.75?Tt(mt||rt):x.vueltas>6&&(E(x,"acecha"),x.vueltas=0);break}case"acecha":{let et=rt.modo>0&&rt.dentro<0,Rt=8.5-z*.9,w=B(I,rt,x.x,x.z);et?(x.sigue=.34,x.para=1):x.sigue>0&&(x.sigue-=i,x.sigue<=0&&x.para&&(x.para=0,Z<15&&(x.demas=.42))),x.demas>0?(x.demas-=i,x.demas<=0&&(x.demas=0,I.ev.push(["demas",x.x,x.z,Z]),Z>3.4&&(P(I,rt.distC,1.6),x.x+=(x.rx-x.x)*.05,x.z+=(x.rz-x.z)*.05)),x.v*=.8):x.sigue>0&&Z>Rt?P(I,rt.distC,l(rt.v*1.06+(Z-Rt)*.12,0,3.1)):x.v*=.8,w?x.mirado=(x.mirado||0)+i:x.mirado=Math.max(0,(x.mirado||0)-i*.5),x.mirado>.55||w&&Z<4?(x.mirado=0,I.ev.push(["visto",x.x,x.z,Z]),I.r()<.12+z*.24+(Z<5?.35:0)-W*.15?Tt(rt):(E(x,"retira"),x.meta=-1)):x.ve>.9&&!w&&Z<6&&I.r()<i*(.1+.14*z)?Tt(rt):x.t>55-z*8&&(I.r()<.35+z*.18?(x.sosp={x:rt.x,z:rt.z,que:"paso",t:I.t},E(x,"investiga"),x.duda=0):J(I,22-z*4));break}case"retira":{if(x.t<.35){x.v*=.7;break}x.meta<0&&(x.meta=Pt(I,rt)),(P(I,x.meta,3.4)||x.t>2&&!B(I,rt,x.x,x.z,.1)||x.t>7)&&(B(I,rt,x.x,x.z,.1)?x.meta=-1:J(I,16+I.r()*14-z*4)),Z<2.4&&Tt(rt);break}case"asoma":{let et=B(I,rt,x.x,x.z,.8);x.t<.8&&(x.x+=(x.hx-x.x)*.05,x.z+=(x.hz-x.z)*.05),x.giro=Math.atan2(x.x-rt.x,x.z-rt.z),x.v=0,et&&(x.mirado=(x.mirado||0)+i),(x.mirado>.8||x.t>14||Z<6)&&(x.mirado>.3&&!x.vuelve&&I.ev.push(["visto",x.x,x.z,Z]),x.vuelve=(x.vuelve||0)+i,x.x+=(x.px-x.x)*.09,x.z+=(x.pz-x.z)*.09,x.vuelve>.9&&(x.vuelve=0,x.mirado=0,J(I,14+I.r()*16)));break}case"investiga":{if(x.duda>0){if(x.duda-=i,x.v*=.85,x.sosp){let et=Math.atan2(x.x-x.sosp.x,x.z-x.sosp.z)-x.giro;et=Math.atan2(Math.sin(et),Math.cos(et)),x.giro+=l(et,-i*2.4,i*2.4)}}else if(x.sosp){let et=s.cerca(I.libreInq,Math.floor(x.sosp.x/t),Math.floor(x.sosp.z/t),12);P(I,et,x.sosp.que==="corte"?2.9:a.investiga+z*.12)&&(x.sosp=null,E(x,"busca"),x.meta=-1,x.vueltas=0)}else E(x,"busca"),x.meta=-1,x.vueltas=0;x.ve>.55?Tt(mt||rt):x.t>26&&(E(x,"busca"),x.vueltas=0);break}case"persigue":{let et=I.jug[x.quien],Rt=mt===et&&mt;if(!et||!et.vivo||et.fuera||et.caido){J(I,25);break}Rt?(x.pierde=0,x.sosp=null):x.pierde+=i,et.dentro>=0&&et.entro-(x.ultimo&&x.ultimo.k===x.quien?x.ultimo.t:-9)<.7&&!x.sabe&&(x.sabe=et.dentro+1);let w;if(x.sabe&&et.dentro===x.sabe-1){let _t=I.mapa.casilleros[et.dentro];if(w=s.cerca(I.libreInq,Math.floor(_t.fx/t),Math.floor(_t.fz/t),4),o(x.x-_t.fx,x.z-_t.fz)<.8){x.sabe=0,ct(I,et,"casillero");return}}else{x.sabe=0;let _t=x.ultimo;w=x.pierde<1.1?et.distC:s.cerca(I.libreInq,Math.floor((_t.x+_t.vx*.5)/t),Math.floor((_t.z+_t.vz*.5)/t),6),x.sosp?w=s.cerca(I.libreInq,Math.floor(x.sosp.x/t),Math.floor(x.sosp.z/t),6):x.pierde>=1.1&&et.modo===3&&Z<13&&(x.pierde=1.1,w=et.distC)}(P(I,w,x.t<.7?.2:(a.persigue+z*a.extra+Math.min(.5,x.t*.03))*(W?.9:1))&&x.pierde>1.1||x.pierde>9)&&(I.ev.push(["perdio",x.x,x.z]),x.sosp=null,E(x,"busca"),x.meta=-1,x.vueltas=0,x.ve=0);break}case"busca":{if(x.oido>0){x.oido-=i,x.v*=.8;let et=I.mapa.casilleros[x.cas],Rt=Math.atan2(x.x-et.x,x.z-et.z)-x.giro;Rt=Math.atan2(Math.sin(Rt),Math.cos(Rt)),x.giro+=l(Rt,-i*3,i*3);let w=pt.find(K=>K.dentro===x.cas);if(w&&!w.aguanta&&(x.oyendo=(x.oyendo||0)+i,x.oyendo>(W?2:1.3))){x.oyendo=0,x.oido=0,ct(I,w,"respira");return}x.oido<=0&&(x.oyendo=0,x.revisados=(x.revisados||[]).concat(x.cas).slice(-4))}else if(x.espera>0)x.espera-=i,x.v*=.85,x.giro+=Math.sin(x.t*2.1)*i*1.3;else if(x.meta<0||P(I,x.meta,1.7+z*.1)){x.espera=x.meta<0?.4:.5+I.r()*1.2,x.vueltas=(x.vueltas||0)+1;let et=I.mapa.casilleros.findIndex((w,K)=>o(w.fx-x.x,w.fz-x.z)<.9&&!(x.revisados||[]).includes(K));if(et>=0){x.cas=et,x.oido=3+I.r()*1.6,x.oyendo=0,x.espera=0,I.ev.push(["escucha",et]),x.meta=-1;break}let Rt=I.mapa.casilleros.map((w,K)=>[o(w.fx-x.x,w.fz-x.z),K]).filter(w=>w[0]<9&&!(x.revisados||[]).includes(w[1])).sort((w,K)=>w[0]-K[0])[0];if(Rt&&I.r()<.62){let w=I.mapa.casilleros[Rt[1]];x.meta=s.cerca(I.libreInq,Math.floor(w.fx/t),Math.floor(w.fz/t),4)}else x.meta=dt(I,x.x,x.z,3,9)}x.ve>.5?Tt(mt||rt):x.vueltas>5+z&&!(x.oido>0)&&(x.revisados=[],J(I,40-z*7+I.r()*14));break}}if($.proximoAsomo-=i,$.proximoAsomo<=0&&(x.est==="lejos"||x.est==="ronda"&&Z>14)&&I.paso%15===0&&!I.op.sinAsomos){let et=At(I,rt);et&&(x.px=et.x,x.pz=et.z,x.hx=et.hx,x.hz=et.hz,x.x=et.x,x.z=et.z,x.campoC=-2,x.mirado=0,x.vuelve=0,x.fuera=!1,E(x,"asoma"),$.asomos++,$.proximoAsomo=100+I.r()*90,I.ev.push(["asoma",et.hx,et.hz]))}let Ft=x.est==="persigue"?1:x.fuera?0:l(1.15-Z/13,0,.85)*(x.est==="busca"||x.est==="investiga"?1:.8);$.tension+=(Ft-$.tension)*i*(Ft>$.tension?1.6:.22);let Lt=o(x.x-nt,x.z-yt);Lt<.4&&!x.fuera&&(x.pie+=Lt/(x.est==="persigue"?1.35:.92),x.pie>=1&&(x.pie-=1,I.ev.push(["pisa",x.x,x.z,x.v,x.est==="persigue"?1:0,Z]))),x.anda=Lt/i}function J(I,x){let $=I.inq;E($,"lejos"),$.meta=-1,$.ve=0,$.sosp=null,$.fuera=!0,$.sabe=0,$.oido=0,$.espera=0,I.dir.calma=Math.max(8,x*(I.op.tranquilo?1.4:1)),I.ev.push(["seva"])}function ct(I,x,$){let z=I.inq,W=I.jug.indexOf(x);if(x.dentro>=0){let nt=I.mapa.casilleros[x.dentro];x.x=nt.x,x.z=nt.z}x.vidas--,x.caido=2.7,x.haz=0,x.linterna=x.linterna&&1,x.como=$,E(z,"atrapa"),z.v=0,z.giro=Math.atan2(z.x-x.x,z.z-x.z),z.sabe=0,z.oido=0,I.baja.forEach((nt,yt)=>{I.tab[yt]||(I.baja[yt]=0)}),I.ev.push(["atrapa",W,$,x.vidas])}function j(I,x,$,z){for(let W=0;W<260;W++){let nt=I.r()*e*e|0;if(!I.libreInq[nt]||!x.dist)continue;let yt=x.dist[nt]*t;if(yt<$||yt>z)continue;let pt=(nt%e+.5)*t,rt=((nt/e|0)+.5)*t;if(!I.jug.some(St=>St.vivo&&V(I,St.x,St.z,pt,rt)))return nt}return-1}function it(I,x,$,z){let W=j(I,x,$,z);return W>=0?W:y(I,12)}function dt(I,x,$,z,W){for(let nt=0;nt<60;nt++){let yt=I.r()*6.283,pt=z+I.r()*(W-z),rt=s.cerca(I.libreInq,Math.floor((x+Math.sin(yt)*pt)/t),Math.floor(($+Math.cos(yt)*pt)/t),3);if(rt>=0)return rt}return-1}function Pt(I,x){let $=-1,z=1e9;for(let W=0;W<70;W++){let nt=dt(I,I.inq.x,I.inq.z,1.5,9);if(nt<0)continue;let yt=(nt%e+.5)*t,pt=((nt/e|0)+.5)*t;if(s.ve(I.mapa.s,x.x,x.z,yt,pt))continue;let rt=o(yt-I.inq.x,pt-I.inq.z)-.7*o(yt-x.x,pt-x.z);rt<z&&(z=rt,$=nt)}return $}function At(I,x){if(x.dentro>=0||x.haz)return null;for(let $=0;$<50;$++){let z=x.giro+(I.r()-.5)*1.1,W=-Math.sin(z),nt=-Math.cos(z),yt=s.rayo(I.mapa.s,x.x,x.z,W,nt,21);if(yt<10.5)continue;let pt=10+I.r()*(Math.min(yt,19)-10.3),rt=x.x+W*pt,St=x.z+nt*pt;if(!(!I.libreInq[c(rt,St)]||U(I,x.x,x.z,rt,St)))for(let Z=0;Z<8;Z++){let lt=Z*Math.PI/4,mt=rt+Math.sin(lt)*.75,bt=St+Math.cos(lt)*.75;if(!I.libreInq[c(mt,bt)]||V(I,x.x,x.z,mt,bt))continue;let Tt=-nt*.3,Ft=W*.3,Lt=mt+Math.sin(lt)*.3,et=bt+Math.cos(lt)*.3;if(!(s.ve(I.mapa.s,x.x,x.z,mt+Tt,bt+Ft)||s.ve(I.mapa.s,x.x,x.z,mt-Tt,bt-Ft)))return{x:mt,z:bt,hx:rt,hz:St}}}return null}return{crea:h,paso:g,jugador:f,claridad:u,objetivo:M,seVen:V,K:a,DT:i,VERSION:r,celda:c}})});function Ng(s){let{N:t,s:e}=s,n=[],i=(h,f)=>h<0||f<0||h>=t||f>=t?1:e[f*t+h],r=[0,1,0,-1],a=[1,0,-1,0];for(let h=0;h<4;h++)for(let f=0;f<t;f++){let u=-1,d=0;for(let m=0;m<=t;m++){let M=h%2?f:m,p=h%2?m:f,g=0;if(m<t){let _=i(M,p),S=i(M+r[h],p+a[h]);_===1&&S===0?g=1:_===1&&S===2?g=2:_===2&&S===0&&(g=3)}g!==d&&(d&&n.push({g:h,a:f,b0:u,n:m-u,tipo:d}),u=m,d=g)}}let o=1024,l=0,c=0;n.sort((h,f)=>f.n-h.n);for(let h of n)l+h.n+2>o&&(l=0,c+=14),h.u=l+1,h.v=c+1,l+=h.n+2;return{lista:n,W:o,H:c+12+2}}function Dg(s,t){let{N:e,CEL:n,s:i}=s,r=e*e,a=new Int32Array(r*4).fill(-1);t.lista.forEach(_=>{for(let S=0;S<_.n;S++){let v=_.b0+S,A=_.g%2?_.a:v,E=_.g%2?v:_.a;a[(E*e+A)*4+_.g]=_.v*t.W+_.u+S}});let o=new Int32Array(r).fill(-1),l=[],c=[];s.muebles.forEach((_,S)=>{for(let v=Math.max(0,Math.floor((_.z-_.hz)/n));v<=Math.min(e-1,Math.floor((_.z+_.hz)/n));v++)for(let A=Math.max(0,Math.floor((_.x-_.hx)/n));A<=Math.min(e-1,Math.floor((_.x+_.hx)/n));A++)l.push(o[v*e+A]),c.push(S),o[v*e+A]=l.length-1});let h=s.muebles.map(_=>{let S={escritorio:.62,mesa:.66,silla:.4}[_.t]||0;return[_.x-_.hx,S,_.z-_.hz,_.x+_.hx,_.t==="silla"?.5:_.h,_.z+_.hz]}),f=r*2+t.W*t.H,u=new Float32Array(f),d=new Float32Array(f),m=new Float32Array(f),M=new Int8Array(f).fill(-1);for(let _=0;_<e;_++)for(let S=0;S<e;S++){let v=_*e+S;i[v]!==1&&(u[v]=u[r+v]=(S+.5)*n,m[v]=m[r+v]=(_+.5)*n,d[v]=.004,d[r+v]=(i[v]===2?s.DINTEL:s.ALTO)-.004,M[v]=4,M[r+v]=5)}let p=[0,1,0,-1],g=[1,0,-1,0];return t.lista.forEach(_=>{for(let S=0;S<12;S++)for(let v=0;v<_.n;v++){let A=r*2+(_.v+S)*t.W+_.u+v,E=(_.b0+v+.5)*n,R=(S+.5)/12*s.ALTO;if(_.tipo===2&&R>s.DINTEL||_.tipo===3&&R<s.DINTEL)continue;let y=(_.a+(_.g<2?1:0))*n+(_.g<2?1:-1)*.004;u[A]=_.g%2?y:E,m[A]=_.g%2?E:y,d[A]=R,M[A]=_.g}}),{m:s,hoja:t,cara:a,cab:o,sig:Int32Array.from(l),cual:Int32Array.from(c),cajas:h,T:f,NN:r,px:u,py:d,pz:m,nor:M}}function cp(s,t,e,n,i,r,a,o){let{N:l,CEL:c,s:h,ALTO:f,DINTEL:u}=s.m,d=Math.floor(t/c),m=Math.floor(n/c),M=i>0?1:-1,p=a>0?1:-1,g=i?1/i:1e9,_=a?1/a:1e9,S=Math.abs(c*g),v=Math.abs(c*_),A=i?((i>0?d+1:d)*c-t)*g:1e9,E=a?((a>0?m+1:m)*c-n)*_:1e9,R=r>1e-6?(f-e)/r:r<-1e-6?-e/r:1e9,y=0,T=-1;for(;;){let P=m*l+d,C=h[P];if(C===1){if(be.i=s.cara[P*4+T],be.i>=0){let V=(e+r*y)/f*12|0;V=V<0?0:V>=12?11:V,be.i+=s.NN*2+V*s.hoja.W}return be.rho=La.muro,be.t=y,!0}let U=A<E?A:E;if(C===2){let V=e+r*y,F=e+r*(U<R?U:R);if(V>u&&T>=0){if(be.i=s.cara[P*4+T],be.i>=0){let B=V/f*12|0;be.i+=s.NN*2+(B>=12?11:B)*s.hoja.W}return be.rho=La.muro,be.t=y,!0}if(F>u)return be.i=s.NN+P,be.rho=La.muro,be.t=(u-e)/r,!0}for(let V=s.cab[P];V>=0;V=s.sig[V]){let F=s.cajas[s.cual[V]],B=(F[0]-t)*g,G=(F[3]-t)*g,J=(F[2]-n)*_,ct=(F[5]-n)*_,j=r?1/r:1e9,it=(F[1]-e)*j,dt=(F[4]-e)*j,Pt=Math.max(Math.min(B,G),Math.min(J,ct),Math.min(it,dt)),At=Math.min(Math.max(B,G),Math.max(J,ct),Math.max(it,dt));if(Pt<At&&At>.001&&Pt<o){if(Pt<.001)continue;return be.i=P,be.rho=La.mueble,be.t=Pt,Pt<o}}if(R<=U)return be.i=(r>0?s.NN:0)+P,be.rho=r>0?La.cielo:La.piso,be.t=R,R<o;if(U>=o)return!1;y=U,A<E?(A+=S,d+=M,T=M>0?3:1):(E+=v,m+=p,T=p>0?2:0)}}function Ug(s,t,e,n){let{tubos:i}=s.m,r=i.filter(u=>u.vive),a=10.5,o=s.m.ALTO-.03,l=1.2*.6,c=5,h=Math.ceil(s.m.LADO/c),f=Array.from({length:h*h},()=>[]);r.forEach(u=>{for(let d=0;d<h;d++)for(let m=0;m<h;m++){let M=Math.max(m*c-u.x,u.x-(m+1)*c,0),p=Math.max(d*c-u.z,u.z-(d+1)*c,0);M*M+p*p<a*a&&f[d*h+m].push(u)}});for(let u=t,d=0;u<s.T;u+=e,d+=4){let m=s.nor[u];if(m<0||m===5)continue;let M=s.px[u],p=s.py[u],g=s.pz[u],_=u*.618034%1;for(let S of f[Math.min(h-1,g/c|0)*h+Math.min(h-1,M/c|0)]){let v=S.x-M,A=S.z-g,E=o-p,R=v*v+A*A+E*E;if(R>a*a)continue;let y=Ig[m]*v+Pg[m]*E+Lg[m]*A;if(y<-.6||l*E*Math.max(y,.1)/(R*R)<6e-4)continue;let T=0,P=0;for(let C=0;C<6;C++){let U=((C%3+(_+C*.37)%1)/3-.5)*1.16,V=(((C/3|0)+(_*7+C*.71)%1)/2-.5)*.56,F=v+U,B=A+V,G=F*F+B*B+E*E,J=Math.sqrt(G),ct=Ig[m]*F+Pg[m]*E+Lg[m]*B;if(!(ct<=0)){if(C===3&&P===3)break;if(cp(s,M,p,g,F/J,E/J,B/J,J-.02)){P++;continue}T+=E*ct/(G*G)}}n[d+S.sec]+=T*l/6*9.5}}}function Fg(s,t,e,n,i,r){let o=[];for(let l=0;l<r;l++){let c=(l+.5)/r,h=Math.sqrt(c);o.push([h,Math.sqrt(1-c),l*2.399963])}for(let l=e,c=0;l<s.T;l+=n,c+=4){let h=s.nor[l];if(h<0)continue;let f=l<s.NN*2?s.m.N:s.hoja.W,u=l<s.NN*2?l%s.NN:l-s.NN*2,d=u%f,m=u/f|0,M=((d&3)*4+(m&3)*7+((d^m)&1)*3)%16/16*2.399963*2.7,p=s.px[l],g=s.py[l],_=s.pz[l],S=0,v=0,A=0,E=0;for(let R=0;R<r;R++){let[y,T,P]=o[R],C=P+M,U=y*Math.cos(C),V=y*Math.sin(C),F,B,G;if(h>=4?(F=U,G=V,B=h===4?T:-T):h%2?(F=h===1?T:-T,B=U,G=V):(G=h===0?T:-T,B=U,F=V),!cp(s,p,g,_,F,B,G,60)||be.i<0)continue;let J=be.i*4,ct=be.rho;S+=t[J]*ct,v+=t[J+1]*ct,A+=t[J+2]*ct,E+=t[J+3]*ct}i[c]=S/r,i[c+1]=v/r,i[c+2]=A/r,i[c+3]=E/r}}function Og(s,t){let{N:e}=s.m,n=new Float32Array(t.length),i=(o,l,c,h)=>{for(let f=0;f<c;f++)for(let u=0;u<l;u++){let d=o+f*l+u;if(s.nor[d]<0)continue;let m=0,M=0,p=0,g=0,_=0;for(let S=-2;S<3;S++)for(let v=-2;v<3;v++){let A=u+v,E=f+S;if(A<0||E<0||A>=l||E>=c)continue;let R=o+E*l+A;if(s.nor[R]!==s.nor[d]||!h(d,R,u,f,A,E))continue;let y=(v===-2||v===2?.5:1)*(S===-2||S===2?.5:1);m+=y,M+=t[R*4]*y,p+=t[R*4+1]*y,g+=t[R*4+2]*y,_+=t[R*4+3]*y}n[d*4]=M/m,n[d*4+1]=p/m,n[d*4+2]=g/m,n[d*4+3]=_/m}},r=s.m.s,a=(o,l,c,h,f,u)=>{for(let d=Math.min(c,f);d<=Math.max(c,f);d++)if(r[h*e+d]===1||r[u*e+d]===1)return!1;for(let d=Math.min(h,u);d<=Math.max(h,u);d++)if(r[d*e+c]===1||r[d*e+f]===1)return!1;return!0};return i(0,e,e,a),i(s.NN,e,e,a),i(s.NN*2,s.hoja.W,s.hoja.H,(o,l)=>Math.abs(s.px[o]-s.px[l])+Math.abs(s.pz[o]-s.pz[l])<.5),n}function zg(s,t,e,n,i){let r=Math.ceil(s.m.LADO/lc),{N:a,CEL:o,s:l}=s.m,c=26;for(let h=e,f=0;h<r*r*2;h+=n,f+=24){let u=h%(r*r),d=(u%r+.5)*lc,m=((u/r|0)+.5)*lc,M=h<r*r?.55:1.65;if(l[(m/o|0)*a+(d/o|0)]!==1)for(let p=0;p<6;p++)for(let g=0;g<c;g++){let _=(g+.5)/c,S=Math.sqrt(_),v=Math.sqrt(1-_),A=g*2.399963+h,E=S*Math.cos(A),R=S*Math.sin(A),y,T,P;if(p>=4?(y=E,P=R,T=p===4?v:-v):p%2?(y=p===1?v:-v,T=E,P=R):(P=p===0?v:-v,T=E,y=R),!(!cp(s,d,M,m,y,T,P,60)||be.i<0)){for(let C=0;C<4;C++)i[f+p*4+C]+=t[be.i*4+C]*be.rho/c;if(be.i>=s.NN&&be.i<s.NN*2&&s.tubo){let C=s.tubo[be.i-s.NN];C&&(i[f+p*4+C-1]+=9.5/c*3.14)}}}}}function Bg(s){let{N:t,CEL:e,tubos:n}=s.m;s.tubo=new Uint8Array(s.NN);for(let i of n)if(i.vive)for(let r=Math.floor((i.z-.3)/e+.5);r<Math.floor((i.z+.3)/e+.5);r++)for(let a=Math.floor((i.x-.6)/e+.5);a<Math.floor((i.x+.6)/e+.5);a++)s.tubo[r*t+a]=i.sec+1}var La,be,Ig,Pg,Lg,lc,kg=yn(()=>{La={muro:.6,cielo:.7,piso:.24,mueble:.35};be={i:-1,rho:0,t:0};Ig=[0,1,0,-1,0,0],Pg=[0,0,0,0,1,-1],Lg=[1,0,-1,0,0,0];lc=.6});var Hg,Vg=yn(()=>{Hg=`(()=>{var tt=(t,a,n)=>()=>{if(n)throw n[0];try{return t&&(a=t(t=0)),a}catch(N){throw n=[N],N}};var ot=(t,a)=>()=>{try{return a||t((a={exports:{}}).exports,a),a.exports}catch(n){throw a=0,n}};function _(t,a){let{N:n,CEL:N,s:x}=t,e=n*n,L=new Int32Array(e*4).fill(-1);a.lista.forEach(o=>{for(let f=0;f<o.n;f++){let r=o.b0+f,h=o.g%2?o.a:r,p=o.g%2?r:o.a;L[(p*n+h)*4+o.g]=o.v*a.W+o.u+f}});let S=new Int32Array(e).fill(-1),M=[],s=[];t.muebles.forEach((o,f)=>{for(let r=Math.max(0,Math.floor((o.z-o.hz)/N));r<=Math.min(n-1,Math.floor((o.z+o.hz)/N));r++)for(let h=Math.max(0,Math.floor((o.x-o.hx)/N));h<=Math.min(n-1,Math.floor((o.x+o.hx)/N));h++)M.push(S[r*n+h]),s.push(f),S[r*n+h]=M.length-1});let u=t.muebles.map(o=>{let f={escritorio:.62,mesa:.66,silla:.4}[o.t]||0;return[o.x-o.hx,f,o.z-o.hz,o.x+o.hx,o.t==="silla"?.5:o.h,o.z+o.hz]}),I=e*2+a.W*a.H,i=new Float32Array(I),m=new Float32Array(I),c=new Float32Array(I),T=new Int8Array(I).fill(-1);for(let o=0;o<n;o++)for(let f=0;f<n;f++){let r=o*n+f;x[r]!==1&&(i[r]=i[e+r]=(f+.5)*N,c[r]=c[e+r]=(o+.5)*N,m[r]=.004,m[e+r]=(x[r]===2?t.DINTEL:t.ALTO)-.004,T[r]=4,T[e+r]=5)}let b=[0,1,0,-1],D=[1,0,-1,0];return a.lista.forEach(o=>{for(let f=0;f<12;f++)for(let r=0;r<o.n;r++){let h=e*2+(o.v+f)*a.W+o.u+r,p=(o.b0+r+.5)*N,A=(f+.5)/12*t.ALTO;if(o.tipo===2&&A>t.DINTEL||o.tipo===3&&A<t.DINTEL)continue;let F=(o.a+(o.g<2?1:0))*N+(o.g<2?1:-1)*.004;i[h]=o.g%2?F:p,c[h]=o.g%2?p:F,m[h]=A,T[h]=o.g}}),{m:t,hoja:a,cara:L,cab:S,sig:Int32Array.from(M),cual:Int32Array.from(s),cajas:u,T:I,NN:e,px:i,py:m,pz:c,nor:T}}function G(t,a,n,N,x,e,L,S){let{N:M,CEL:s,s:u,ALTO:I,DINTEL:i}=t.m,m=Math.floor(a/s),c=Math.floor(N/s),T=x>0?1:-1,b=L>0?1:-1,D=x?1/x:1e9,o=L?1/L:1e9,f=Math.abs(s*D),r=Math.abs(s*o),h=x?((x>0?m+1:m)*s-a)*D:1e9,p=L?((L>0?c+1:c)*s-N)*o:1e9,A=e>1e-6?(I-n)/e:e<-1e-6?-n/e:1e9,F=0,g=-1;for(;;){let E=c*M+m,z=u[E];if(z===1){if(l.i=t.cara[E*4+g],l.i>=0){let v=(n+e*F)/I*12|0;v=v<0?0:v>=12?11:v,l.i+=t.NN*2+v*t.hoja.W}return l.rho=X.muro,l.t=F,!0}let W=h<p?h:p;if(z===2){let v=n+e*F,y=n+e*(W<A?W:A);if(v>i&&g>=0){if(l.i=t.cara[E*4+g],l.i>=0){let O=v/I*12|0;l.i+=t.NN*2+(O>=12?11:O)*t.hoja.W}return l.rho=X.muro,l.t=F,!0}if(y>i)return l.i=t.NN+E,l.rho=X.muro,l.t=(i-n)/e,!0}for(let v=t.cab[E];v>=0;v=t.sig[v]){let y=t.cajas[t.cual[v]],O=(y[0]-a)*D,k=(y[3]-a)*D,w=(y[2]-N)*o,j=(y[5]-N)*o,U=e?1/e:1e9,Y=(y[1]-n)*U,B=(y[4]-n)*U,H=Math.max(Math.min(O,k),Math.min(w,j),Math.min(Y,B)),J=Math.min(Math.max(O,k),Math.max(w,j),Math.max(Y,B));if(H<J&&J>.001&&H<S){if(H<.001)continue;return l.i=E,l.rho=X.mueble,l.t=H,H<S}}if(A<=W)return l.i=(e>0?t.NN:0)+E,l.rho=e>0?X.cielo:X.piso,l.t=A,A<S;if(W>=S)return!1;F=W,h<p?(h+=f,m+=T,g=T>0?3:1):(p+=r,c+=b,g=b>0?2:0)}}function $(t,a,n,N){let{tubos:x}=t.m,e=x.filter(i=>i.vive),L=10.5,S=t.m.ALTO-.03,M=1.2*.6,s=5,u=Math.ceil(t.m.LADO/s),I=Array.from({length:u*u},()=>[]);e.forEach(i=>{for(let m=0;m<u;m++)for(let c=0;c<u;c++){let T=Math.max(c*s-i.x,i.x-(c+1)*s,0),b=Math.max(m*s-i.z,i.z-(m+1)*s,0);T*T+b*b<L*L&&I[m*u+c].push(i)}});for(let i=a,m=0;i<t.T;i+=n,m+=4){let c=t.nor[i];if(c<0||c===5)continue;let T=t.px[i],b=t.py[i],D=t.pz[i],o=i*.618034%1;for(let f of I[Math.min(u-1,D/s|0)*u+Math.min(u-1,T/s|0)]){let r=f.x-T,h=f.z-D,p=S-b,A=r*r+h*h+p*p;if(A>L*L)continue;let F=K[c]*r+Q[c]*p+V[c]*h;if(F<-.6||M*p*Math.max(F,.1)/(A*A)<6e-4)continue;let g=0,E=0;for(let z=0;z<6;z++){let W=((z%3+(o+z*.37)%1)/3-.5)*1.16,v=(((z/3|0)+(o*7+z*.71)%1)/2-.5)*.56,y=r+W,O=h+v,k=y*y+O*O+p*p,w=Math.sqrt(k),j=K[c]*y+Q[c]*p+V[c]*O;if(!(j<=0)){if(z===3&&E===3)break;if(G(t,T,b,D,y/w,p/w,O/w,w-.02)){E++;continue}g+=p*j/(k*k)}}N[m+f.sec]+=g*M/6*9.5}}}function q(t,a,n,N,x,e){let S=[];for(let M=0;M<e;M++){let s=(M+.5)/e,u=Math.sqrt(s);S.push([u,Math.sqrt(1-s),M*2.399963])}for(let M=n,s=0;M<t.T;M+=N,s+=4){let u=t.nor[M];if(u<0)continue;let I=M<t.NN*2?t.m.N:t.hoja.W,i=M<t.NN*2?M%t.NN:M-t.NN*2,m=i%I,c=i/I|0,T=((m&3)*4+(c&3)*7+((m^c)&1)*3)%16/16*2.399963*2.7,b=t.px[M],D=t.py[M],o=t.pz[M],f=0,r=0,h=0,p=0;for(let A=0;A<e;A++){let[F,g,E]=S[A],z=E+T,W=F*Math.cos(z),v=F*Math.sin(z),y,O,k;if(u>=4?(y=W,k=v,O=u===4?g:-g):u%2?(y=u===1?g:-g,O=W,k=v):(k=u===0?g:-g,O=W,y=v),!G(t,b,D,o,y,O,k,60)||l.i<0)continue;let w=l.i*4,j=l.rho;f+=a[w]*j,r+=a[w+1]*j,h+=a[w+2]*j,p+=a[w+3]*j}x[s]=f/e,x[s+1]=r/e,x[s+2]=h/e,x[s+3]=p/e}}function R(t,a,n,N,x){let e=Math.ceil(t.m.LADO/Z),{N:L,CEL:S,s:M}=t.m,s=26;for(let u=n,I=0;u<e*e*2;u+=N,I+=24){let i=u%(e*e),m=(i%e+.5)*Z,c=((i/e|0)+.5)*Z,T=u<e*e?.55:1.65;if(M[(c/S|0)*L+(m/S|0)]!==1)for(let b=0;b<6;b++)for(let D=0;D<s;D++){let o=(D+.5)/s,f=Math.sqrt(o),r=Math.sqrt(1-o),h=D*2.399963+u,p=f*Math.cos(h),A=f*Math.sin(h),F,g,E;if(b>=4?(F=p,E=A,g=b===4?r:-r):b%2?(F=b===1?r:-r,g=p,E=A):(E=b===0?r:-r,g=p,F=A),!(!G(t,m,T,c,F,g,E,60)||l.i<0)){for(let z=0;z<4;z++)x[I+b*4+z]+=a[l.i*4+z]*l.rho/s;if(l.i>=t.NN&&l.i<t.NN*2&&t.tubo){let z=t.tubo[l.i-t.NN];z&&(x[I+b*4+z-1]+=9.5/s*3.14)}}}}}function d(t){let{N:a,CEL:n,tubos:N}=t.m;t.tubo=new Uint8Array(t.NN);for(let x of N)if(x.vive)for(let e=Math.floor((x.z-.3)/n+.5);e<Math.floor((x.z+.3)/n+.5);e++)for(let L=Math.floor((x.x-.6)/n+.5);L<Math.floor((x.x+.6)/n+.5);L++)t.tubo[e*a+L]=x.sec+1}var X,l,K,Q,V,Z,P=tt(()=>{X={muro:.6,cielo:.7,piso:.24,mueble:.35};l={i:-1,rho:0,t:0};K=[0,1,0,-1,0,0],Q=[0,0,0,0,1,-1],V=[1,0,-1,0,0,0];Z=.6});var et=ot(()=>{P();var C=null;self.onmessage=({data:t})=>{if(t.que==="mapa"){C=_(t.m,t.hoja),d(C),self.postMessage({que:"listo"});return}let a=t.que==="sondas"?Math.ceil((t.total-t.de)/t.paso)*24:Math.ceil((C.T-t.de)/t.paso)*4,n=new Float32Array(a);t.que==="directa"?$(C,t.de,t.paso,n):t.que==="rebote"?q(C,t.luz,t.de,t.paso,n,t.rayos):R(C,t.luz,t.de,t.paso,n),self.postMessage({que:t.que,de:t.de,sal:n},[n.buffer])}});et();})();
`});async function Gg(s,t){let e=Ng(s),n=Dg(s,e),i=Math.ceil(s.LADO/lc),r=n.T;Bg(n);let a={N:s.N,CEL:s.CEL,s:s.s,ALTO:s.ALTO,DINTEL:s.DINTEL,LADO:s.LADO,muebles:s.muebles.map(R=>({t:R.t,x:R.x,z:R.z,hx:R.hx,hz:R.hz,h:R.h})),tubos:s.tubos},o=[];try{let R=URL.createObjectURL(new Blob([Hg],{type:"text/javascript"})),y=Math.max(1,Math.min(4,(navigator.hardwareConcurrency||4)-1));for(let T=0;T<y;T++)o.push(new Worker(R));await Promise.all(o.map(T=>new Promise((P,C)=>{T.onmessage=P,T.onerror=C,T.postMessage({que:"mapa",m:a,hoja:e}),setTimeout(C,6e3)})))}catch{o.forEach(y=>y.terminate()),o=[]}let l=(R,y,T,P,C)=>{let U=new Float32Array(y*T);return o.length?Promise.all(o.map((V,F)=>new Promise((B,G)=>{V.onerror=G,V.onmessage=({data:J})=>{let ct=J.sal;for(let j=F,it=0;j<y;j+=o.length,it+=T)for(let dt=0;dt<T;dt++)U[j*T+dt]=ct[it+dt];B()},V.postMessage({que:R,de:F,paso:o.length,total:y,...P})}))).then(()=>U):(C(U),Promise.resolve(U))},c=(R,y)=>{let T=new Float32Array(R.length);for(let P=0;P<T.length;P++)T[P]=R[P]+y[P];return T};t(.05);let h=await l("directa",r,4,{},R=>Ug(n,0,1,R));t(.4);let f=new Float32Array(r*4),u=h;for(let[R,y]of[[24,.52],[24,.65],[48,.88]])f=await l("rebote",r,4,{luz:u,rayos:R},T=>Fg(n,u,0,1,T,R)),R>30&&(f=Og(n,f)),u=c(h,f),t(y),await 0;let d=await l("sondas",i*i*2,24,{luz:u},R=>zg(n,u,0,1,R));o.forEach(R=>R.terminate()),t(1);let{N:m}=s,M=m*m,p=Xr.toHalfFloat,g=(R,y,T,P)=>{let C=new Uint16Array(R*y*4);T(C);let U=new qe(C,R,y,Ke,un);return U.minFilter=U.magFilter=P?ge:Ce,U.needsUpdate=!0,U},_=R=>g(m,m*2,y=>{for(let T=0;T<M*2;T++){let P=s.s[T%M]===1;for(let C=0;C<4;C++)y[T*4+C]=p(P?-1:R[T*4+C])}},!1),S=R=>g(e.W,e.H,y=>{let T=M*2;for(let C=0;C<e.W*e.H*4;C++)y[C]=p(R[T*4+C]);let P=(C,U)=>{for(let V=0;V<4;V++)y[C*4+V]=y[U*4+V]};for(let C of e.lista){let U=C.v+(C.tipo===3?10:0),V=C.v+(C.tipo===2?9:12);if(C.tipo===3)for(let F=0;F<C.n;F++)P((U-1)*e.W+C.u+F,U*e.W+C.u+F);if(C.tipo===2)for(let F=0;F<C.n;F++)P(V*e.W+C.u+F,(V-1)*e.W+C.u+F);for(let F=0;F<C.n;F++)P((C.v-1)*e.W+C.u+F,C.v*e.W+C.u+F),P((C.v+12)*e.W+C.u+F,(C.v+11)*e.W+C.u+F);for(let F=C.v-1;F<=C.v+12;F++)P(F*e.W+C.u-1,F*e.W+C.u),P(F*e.W+C.u+C.n,F*e.W+C.u+C.n-1)}},!0),v=R=>{for(let y=0;y<24;y++)if(d[R*24+y])return!1;return!0},A=new Uint8Array(i*i*2);for(let R=0;R<A.length;R++)A[R]=v(R)?0:1;for(let R=0;R<2;R++)for(let y=0;y<2;y++)for(let T=0;T<i;T++)for(let P=0;P<i;P++){let C=y*i*i+T*i+P;if(A[C])continue;let U=0,V=new Float32Array(24);for(let[F,B]of[[1,0],[-1,0],[0,1],[0,-1]]){let G=P+F,J=T+B;if(G<0||J<0||G>=i||J>=i)continue;let ct=y*i*i+J*i+G;if(A[ct]===1){U++;for(let j=0;j<24;j++)V[j]+=d[ct*24+j]}}if(U){for(let F=0;F<24;F++)d[C*24+F]=V[F]/U;A[C]=2}}let E=g(i*6,i*2,R=>{for(let y=0;y<2;y++)for(let T=0;T<i;T++)for(let P=0;P<i;P++)for(let C=0;C<6;C++)for(let U=0;U<4;U++)R[((y*i+T)*i*6+C*i+P)*4+U]=p(d[(y*i*i+T*i+P)*24+C*4+U])},!0);return{hoja:e,G:i,planoD:_(h),planoI:_(f),muroD:S(h),muroI:S(f),sondas:E,en(R,y,T){let P=Math.min(m-1,Math.max(0,Math.floor(y/s.CEL)))*m+Math.min(m-1,Math.max(0,Math.floor(R/s.CEL))),C=0;for(let U=0;U<4;U++)C+=(u[P*4+U]+u[(M+P)*4+U])*.5*T[U];return C},suelta(){for(let R of[this.planoD,this.planoI,this.muroD,this.muroI,this.sondas])R.dispose()}}}var Wg=yn(()=>{vs();kg();Vg()});function qg(s){let t={uSec:{value:new he(1,1,1,1)},uNegro:{value:new he(0,0,1,0)},uInq:{value:new he(0,0,0,0)},uK:{value:1},uOjos:{value:new k(.0042,.0046,.0056)},tPlanoD:{value:null},tPlanoI:{value:null},tMuroD:{value:null},tMuroI:{value:null},tSondas:{value:null},tTubos:{value:null},uN:{value:1},uG:{value:1},uT:{value:0},uEncima:{value:1}},e=new fa,n=[],i=(m,M)=>{let p;n.push(new Promise(_=>{p=_}));let g=e.load(s.url("tex/"+m+".webp"),p,void 0,p);return g.wrapS=g.wrapT=ji,M&&(g.colorSpace=Pe),g.anisotropy=Math.min(8,s.render.capabilities.getMaxAnisotropy()),g},r={papelC:i("papel_c",1),papelN:i("papel_n"),alfC:i("alfombra_c",1),alfN:i("alfombra_n"),cieC:i("cielo_c",1),cieN:i("cielo_n"),mugre:i("mugre"),pintura:i("pintura"),carton:i("carton"),madera:i("madera")};t.tMugre={value:r.mugre};function a(m,{vert:M="",decl:p="",cuerpo:g,extra:_={},vertPos:S=""}){let v=new hs({roughness:1,metalness:0,...m});return v.onBeforeCompile=A=>{Object.assign(A.uniforms,t,_),A.vertexShader=A.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vMun; varying vec3 vNor;
`+M).replace("#include <project_vertex>",`#include <project_vertex>
          { vec4 pw = vec4(transformed, 1.); vec3 nw = objectNormal;
          #ifdef USE_INSTANCING
            pw = instanceMatrix * pw; nw = mat3(instanceMatrix) * nw;
          #endif
          vMun = (modelMatrix * pw).xyz; vNor = normalize(mat3(modelMatrix) * nw); }
          ${S}`),A.fragmentShader=A.fragmentShader.replace("#include <common>",`#include <common>
`+Xg+p).replace("#include <map_fragment>",`float rug = .8, met = 0., oc = 1., espej = 1.; vec3 nMun = normalize(vNor), E = vec3(0.);
${g}`).replace("#include <roughnessmap_fragment>","{ vec3 dn = fwidth(nMun); rug = sqrt(min(1., rug * rug + min(.35, 1.2 * dot(dn, dn)))); } float roughnessFactor = clamp(rug, .08, 1.);").replace("#include <metalnessmap_fragment>","float metalnessFactor = met;").replace("#include <normal_fragment_maps>","normal = normalize((viewMatrix * vec4(nMun, 0.)).xyz);").replace("#include <lights_fragment_end>",v1)},v.customProgramCacheKey=()=>g+M+S,v}let o=a({},{vert:`attribute vec2 aLuz; attribute vec2 aPlano; varying vec2 vLuz; varying vec2 vPlano;
`,vertPos:"vLuz = aLuz; vPlano = aPlano;",decl:`uniform sampler2D tPapC, tPapN, tMuroD, tMuroI; varying vec2 vLuz; varying vec2 vPlano;
`,extra:{tPapC:{value:r.papelC},tPapN:{value:r.papelN}},cuerpo:`
      vec2 u = vPlano / 1.2; vec4 c = texture2D(tPapC, u); vec3 n = texture2D(tPapN, u).xyz; vec2 g = vec2(vPlano.x * .25 + floor(vNor.x * 3. + vNor.z * 7.) * .37, vPlano.y * .25);
      vec3 mu = texture2D(tMugre, g).rgb; float mu2 = texture2D(tMugre, g * .37 + .21).r; float alt = vPlano.y;
      float hum = clamp(mu.r * .9 + mu2 * .8 - .1, 0., 1.); float baj = smoothstep(.75, .0, alt - mu.b * .5) ; float cho = mu.g * smoothstep(.2, 2.6, alt);
      c.rgb *= mix(vec3(1.), vec3(.62, .52, .36), hum * .75); c.rgb *= mix(vec3(1.), vec3(.60, .50, .36), cho * .6); c.rgb *= mix(vec3(1.), vec3(.58, .52, .42), baj * .55); c.rgb *= .93 + .14 * mu.b;
      diffuseColor = vec4(c.rgb, 1.); rug = clamp(n.b - hum * .18 - cho * .16, .3, 1.);
      vec3 T = normalize(cross(vec3(0., 1., 0.), nMun)); vec2 r = (n.xy * 2. - 1.) * (1. + hum * .6); nMun = normalize(nMun + T * r.x + vec3(0., 1., 0.) * r.y);
      E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * (.62 + .38 * smoothstep(0., .22, alt)) * pie(vMun);`}),l=a({},{vert:`attribute vec2 aLuz; varying vec2 vLuz;
`,vertPos:"vLuz = aLuz;",decl:`uniform sampler2D tMuroD, tMuroI; varying vec2 vLuz;
`,cuerpo:`float s = texture2D(tMugre, vMun.xz * .31 + vMun.y).b; diffuseColor = vec4(vec3(.30, .235, .13) * (.7 + .6 * s), 1.); rug = .42 + .2 * s;
      E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * (vMun.y > 1. ? 1. : .8) * pie(vMun);`}),c=a({},{decl:`uniform sampler2D tAlfC, tAlfN;
`,extra:{tAlfC:{value:r.alfC},tAlfN:{value:r.alfN}},cuerpo:`
      vec2 u = vMun.xz / .9, w = vMun.zx / 1.37 + .3; float a = texture2D(tMugre, vMun.xz * .083).r, b = texture2D(tMugre, vMun.zx * .19 + .4).r, fi = texture2D(tMugre, vMun.xz * .6).b;
      vec4 c = texture2D(tAlfC, u); vec3 n = texture2D(tAlfN, u).xyz; c.rgb = mix(c.rgb, texture2D(tAlfC, w).rgb, .35);
      float moj = smoothstep(.30, .62, a + b * .45 + (fi - .5) * .35), charco = smoothstep(.72, .95, a + b * .4 + (fi - .5) * .2);
      c.rgb *= mix(vec3(1.), vec3(.40, .35, .28), moj * .85); c.rgb *= mix(vec3(1.), vec3(.55), charco); c.rgb *= .84 + .32 * fi;
      vec4 D, I; plano(vMun, 0., D, I); 
      diffuseColor = vec4(c.rgb, 1.); rug = mix(n.b, .44, moj); rug = mix(rug, .17, charco);
      vec2 r = (n.xy * 2. - 1.) * mix(1., .42, moj) * mix(1., .10, charco); nMun = normalize(vec3(r.x, 1., -r.y)); espej = mix(.35, 1., moj);
      E = irrad(D, I, vMun) * pie(vMun);`}),h=a({},{decl:`uniform sampler2D tCieC, tCieN;
`,extra:{tCieC:{value:r.cieC},tCieN:{value:r.cieN}},cuerpo:`
      vec2 id = floor(vMun.xz / .6), u = vMun.xz / 1.2; vec4 c = texture2D(tCieC, u); vec3 n = texture2D(tCieN, u).xyz; vec2 en = fract(vMun.xz / .6);
      float a = texture2D(tMugre, vMun.xz * .13 + .5).r, b = texture2D(tMugre, vMun.xz * .41).r, fi = texture2D(tMugre, vMun.zx * .5).b; float h = h12(id);
      float man = smoothstep(.25, .8, a * (.5 + h)) ; float an = smoothstep(.12, .3, b) * smoothstep(.7, .4, b);
      c.rgb *= .88 + .14 * h; c.rgb *= mix(vec3(1.), vec3(.56, .43, .25), man * .72 + an * .22 * step(.6, h)); c.rgb *= .9 + .2 * fi;
      float bor = max(abs(en.x - .5), abs(en.y - .5)); 
      vec4 D, I; plano(vMun, 1., D, I); diffuseColor = vec4(c.rgb * vec3(1., .97, .87), 1.); rug = n.b;
      vec2 r = n.xy * 2. - 1. + (h12(id + 9.) - .5) * .03; nMun = normalize(vec3(r.x, vNor.y > 0. ? 1. : -1., -r.y));
      E = irrad(D, I, vMun); if (h12(id + 31.) < .007 && bor < .475) { diffuseColor.rgb *= .015; E *= .25; }`}),f=`
    const vec3 PAL[8] = vec3[8](vec3(.40, .385, .30), vec3(.44, .30, .165), vec3(.34, .205, .10), vec3(.74, .73, .67), vec3(.17, .125, .065), vec3(.09, .088, .082), vec3(.56, .55, .52), vec3(.72, .69, .58));
    const vec3 RUM[8] = vec3[8](vec3(.46, 0., 0.), vec3(.9, 0., 1.), vec3(.5, 0., 2.), vec3(.42, 0., 0.), vec3(.95, 0., 1.), vec3(.62, 0., 0.), vec3(.36, 1., 0.), vec3(.88, 0., 1.));
`,u=m=>a({},{vert:`attribute vec3 aCol; attribute vec3 aTinte; varying vec3 vCol; varying vec3 vTin; varying vec3 vLoc; varying vec3 vNl; varying float vSem;
`+(m?`uniform float uEncima;
`:""),vertPos:`vCol = aCol; vTin = aTinte; vLoc = position; vNl = normal; vSem = 0.;
      #ifdef USE_INSTANCING
        vSem = fract(instanceMatrix[3].x * 1.37 + instanceMatrix[3].z * 2.11);
      #endif
      ${m?"gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;":""}`,decl:f+`uniform sampler2D tPin, tCar, tMad; varying vec3 vCol; varying vec3 vTin; varying vec3 vLoc; varying vec3 vNl; varying float vSem;
`,extra:{tPin:{value:r.pintura},tCar:{value:r.carton},tMad:{value:r.madera}},cuerpo:`
      int k = int(vCol.g * 255. / 32.); vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vLoc * 1.1 + vSem * 7.; vec3 R = RUM[k], d;
      if (R.z > 1.5) d = texture2D(tMad, q.zx * vec2(1.3, .8)).rgb * w.y + texture2D(tMad, q.xy).rgb * w.z + texture2D(tMad, q.zy).rgb * w.x;
      else if (R.z > .5) d = texture2D(tCar, q.xz * 1.6).rgb * w.y + texture2D(tCar, q.xy * 1.6).rgb * w.z + texture2D(tCar, q.zy * 1.6).rgb * w.x;
      else d = texture2D(tPin, q.xz).rgb * w.y + texture2D(tPin, q.xy).rgb * w.z + texture2D(tPin, q.zy).rgb * w.x;
      vec3 c = PAL[k] * (vCol.b * 2.) * (.35 + 1.3 * d.r); if (k == 0 || k == 4) c *= mix(vec3(1.), vTin, 1.); 
      float pol = smoothstep(.35, .95, nMun.y) * .35; c = mix(c, vec3(.30, .26, .17), pol * .5);
      diffuseColor = vec4(c, 1.); rug = clamp(R.x + (d.g - .5) * .5 + pol * .25, .12, 1.); met = R.y * (1. - pol * .5); oc = vCol.r;
      E = irrSonda(vMun + nMun * .12, nMun) * pie(vMun);`}),d=new Oe({uniforms:t,vertexShader:"attribute vec2 aSec; varying vec2 vSec; varying vec2 vUv; varying vec3 vMun; varying vec3 vNor; void main() { vUv = uv; vSec = aSec; vNor = vec3(0., -1., 0.); vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.); vMun = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",fragmentShader:Xg+`varying vec2 vSec; varying vec2 vUv; 
      void main() { vec4 s = secEn(vMun); int k = int(vSec.x + .5); float on = vSec.y * (k == 0 ? s.x : k == 1 ? s.y : k == 2 ? s.z : s.w);
        float t = exp(-pow((abs(vUv.y - .5) - .23) / .085, 2.)); float fin = smoothstep(.0, .06, vUv.x) * smoothstep(1., .94, vUv.x);
        vec2 pr = abs(fract(vUv * vec2(96., 46.)) - .5); float pris = mix(.84 + .32 * max(pr.x, pr.y), .95, smoothstep(.2, .6, max(fwidth(vUv.x) * 96., fwidth(vUv.y) * 46.))); float muj = texture2D(tMugre, vUv * .4 + vMun.xz * .3).b;
        vec4 D, I; plano(vMun, 1., D, I); vec3 lej = irrad(D, I, vMun) * .2;
        vec3 c = TUBO * uK * on * (3.6 + 9.5 * t * fin) * pris * (.8 + .4 * muj) + lej * vec3(.9, .88, .78) * pris * .7; gl_FragColor = vec4(c, 1.); }`});return d.uniforms={...t},{U:t,X:r,muro:o,zocalo:l,piso:c,cielo:h,objeto:u(!1),enMano:u(!0),tubo:d,hecho:a,listo:Promise.all(n)}}var Xg,v1,Yg=yn(()=>{vs();Xg=`
uniform vec4 uSec; uniform vec4 uNegro; uniform vec4 uInq; uniform sampler2D tPlanoD, tPlanoI, tTubos, tMugre, tSondas;
uniform float uN, uG, uK; uniform vec3 uOjos;
varying vec3 vMun; varying vec3 vNor;
const vec3 TUBO = vec3(1.0, .972, .86), REB = vec3(1.0, .885, .63);
vec4 secEn(vec3 p) { float d = distance(p.xz, uNegro.xy); return uSec * (1. - uNegro.w * smoothstep(uNegro.z, uNegro.z * .2, d)); }
vec3 irrad(vec4 D, vec4 I, vec3 p) { vec4 s = secEn(p); return uK * (dot(max(D, 0.), s) * TUBO + dot(max(I, 0.), s) * REB) + uOjos; }
void plano(vec3 p, float capa, out vec4 D, out vec4 I) {
  vec2 q = p.xz / .2 - .5; vec2 f = fract(q); ivec2 b = ivec2(floor(q)); D = I = vec4(0.); float w = 0.; int n = int(uN);
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec2 c = clamp(b + ivec2(i, j), ivec2(0), ivec2(n - 1)); c.y += int(capa) * n; vec4 d = texelFetch(tPlanoD, c, 0);
    float k = (i == 0 ? 1. - f.x : f.x) * (j == 0 ? 1. - f.y : f.y); if (d.r < 0.) continue; k += 1e-4;
    D += d * k; I += texelFetch(tPlanoI, c, 0) * k; w += k;
  }
  if (w > 0.) { D /= w; I /= w; }
}
bool hayMuro(vec2 p) { return texelFetch(tPlanoD, ivec2(clamp(p / .2, vec2(0.), vec2(uN - 1.))), 0).r < 0.; }
vec4 sonda(vec3 p, vec3 n) {
  vec2 q = clamp(p.xz / .6, vec2(.5), vec2(uG - .5)); float c = clamp((p.y - .55) / 1.1, 0., 1.); vec3 m = n * n; vec4 o = vec4(0.);
  vec3 cara = vec3(n.x > 0. ? 1. : 3., n.y > 0. ? 4. : 5., n.z > 0. ? 0. : 2.); vec2 t = vec2(uG * 6., uG * 2.);
  for (int i = 0; i < 3; i++) { float x = (cara[i] * uG + q.x); o += m[i] * mix(texture2D(tSondas, vec2(x, q.y) / t), texture2D(tSondas, vec2(x, q.y + uG) / t), c); }
  return o;
}
vec3 irrSonda(vec3 p, vec3 n) { vec4 s = secEn(p) * sonda(p, n); return uK * (s.x + s.y + s.z + s.w) * mix(TUBO, REB, .62) + uOjos; }
/* Reflejo de los tubos: van en una trama fija, as\xED que basta ver d\xF3nde pega el rayo en el cielo. */
vec3 brilloTubos(vec3 p, vec3 R, float rug) {
  if (R.y < .03 || p.y > 2.45) return vec3(0.); float t = (2.68 - p.y) / R.y; if (t > 16.) return vec3(0.); vec2 q = p.xz + R.xz * t;
  float an = rug * rug * t * 1.5 + .015; vec3 o = vec3(0.); vec4 s = secEn(vec3(q.x, 0., q.y));
  vec2 c0 = floor(vec2((q.x - 1.2) / 3., (q.y - .9) / 2.4) + .5);
  for (int k = 0; k < (an > .5 ? 5 : 1); k++) {
    vec2 c = c0 + (k == 0 ? vec2(0.) : k == 1 ? vec2(1., 0.) : k == 2 ? vec2(-1., 0.) : k == 3 ? vec2(0., 1.) : vec2(0., -1.));
    if (c.x < 0. || c.y < 0. || c.x > 31. || c.y > 63.) continue;
    vec2 d = abs(q - vec2(1.2 + c.x * 3., .9 + c.y * 2.4));
    float v = smoothstep(.6 + an, .6 - min(an, .6), d.x) * smoothstep(.3 + an, .3 - min(an, .3), d.y); if (v <= 0.) continue;
    o += v * dot(texelFetch(tTubos, ivec2(c), 0), s) * .72 / (.72 + 3.2 * an * an) * TUBO;
  }
  if (dot(o, o) > 0.) for (int i = 1; i < 7; i++) if (hayMuro(mix(p.xz, q, (float(i) - .4) / 6.6))) return vec3(0.);
  return o * uK * 9.5 * exp(-t * .06);
}
vec2 ambBRDF(float r, float nv) { vec4 q = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; return vec2(-1.04, 1.04) * a + q.zw; }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float pie(vec3 p) { vec2 d = p.xz - uInq.xy; return 1. - uInq.z * .72 * exp(-dot(d, d) * 5.5) * smoothstep(.6, 0., p.y); }
`,v1=`
#include <lights_fragment_end>
{ vec3 Vw = normalize(cameraPosition - vMun), Rw = reflect(-Vw, nMun); float nv = clamp(dot(nMun, Vw), 0., 1.);
  reflectedLight.indirectDiffuse += E * oc * diffuseColor.rgb * (1. - metalnessFactor) * RECIPROCAL_PI;
  vec3 f0 = mix(vec3(.04), diffuseColor.rgb, metalnessFactor); vec2 ab = ambBRDF(roughnessFactor, nv);
  vec3 br = E * RECIPROCAL_PI * .55 * REB; br += brilloTubos(vMun + nMun * .01, Rw, roughnessFactor);
  reflectedLight.indirectSpecular += br * (f0 * ab.x + ab.y) * oc * espej; }
`});function cc(s,t,e){let n=t.v,i=new Float32Array(s,0,n*3),r=new Int8Array(s,n*12,n*3),a=new Uint8Array(s,n*15,n*3),o=n*18,l={p:i,n:r,c:a};return e&&(l.i=new Uint8Array(s,o,n*4),l.w=new Uint8Array(s,o+n*4,n*4),o+=n*8),o+=(4-o%4)%4,l.t=new Uint32Array(s,o,t.t*3),l}async function Zg(s){let[t,e]=await Promise.all([fetch(s.url("mod/piezas.bin")).then(r=>r.arrayBuffer()),fetch(s.url("mod/piezas.json")).then(r=>r.json())]),n=cc(t,e),i={};for(let[r,[a,o,l,c]]of Object.entries(e.piezas)){let h=new Kt;h.setAttribute("position",new Qt(n.p.slice(a*3,(a+o)*3),3)),h.setAttribute("normal",new Qt(n.n.slice(a*3,(a+o)*3),3,!0)),h.setAttribute("aCol",new Qt(n.c.slice(a*3,(a+o)*3),3,!0)),h.setIndex(new Qt(n.t.slice(l*3,(l+c)*3),1)),i[r]=h}return i}function $g(s,t,e,n,i){let r=new Pn,a=n.U,o=y1(t.semilla+5),l=t.s;s.escena.add(r),a.tPlanoD.value=e.planoD,a.tPlanoI.value=e.planoI,a.tMuroD.value=e.muroD,a.tMuroI.value=e.muroI,a.tSondas.value=e.sondas,a.uN.value=Wn,a.uG.value=e.G;{let w=new Uint8Array(8192);for(let _t of t.tubos)_t.vive&&(w[(Math.round((_t.z-.9)/2.4)*32+Math.round((_t.x-1.2)/3))*4+_t.sec]=255);let K=new qe(w,32,64);K.needsUpdate=!0,a.tTubos.value=K}let c=new Map,h=(w,K,_t)=>{let L=w+","+Math.floor(K/Jg)+","+Math.floor(_t/Jg),b=c.get(L);return b||c.set(L,b={que:w,p:[],n:[],l:[],a:[],i:[]}),b},f=(w,K,_t,L,b)=>{let H=w.p.length/3;for(let Y of K)w.p.push(...Y);for(let Y=0;Y<4;Y++)w.n.push(..._t);if(L)for(let Y of L)w.l.push(...Y);if(b)for(let Y of b)w.a.push(...Y);w.i.push(H,H+1,H+2,H,H+2,H+3)},u=e.hoja.W,d=e.hoja.H,m=(w,K)=>w>=0&&K>=0&&w<Wn&&K<Wn&&l[K*Wn+w]!==1,M=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]];for(let w of e.hoja.lista){let K=w.g,_t=M[K],L=(w.a+(K<2?1:0))*Qe,b=w.tipo===3?Te.default.DINTEL:0,H=w.tipo===2?Te.default.DINTEL:Te.default.ALTO,Y=K===0||K===3?1:-1;for(let st=0;st<w.n;){let Mt=w.b0+st,wt=Math.min(w.n-st,40-Mt%40),ot=Mt*Qe,gt=(Mt+wt)*Qe,It=(xt,Nt,Ot)=>K%2?[L+_t[0]*Ot,Nt,xt]:[xt,Nt,L+_t[2]*Ot],zt=(xt,Nt)=>[(w.u+(xt/Qe-w.b0))/u,(w.v+Nt/Te.default.ALTO*12)/d],Ut=(xt,Nt)=>Y>0?[xt,Nt]:[Nt,xt],[Dt,N]=Ut(ot,gt),q=K%2?L+_t[0]*.1:(ot+gt)/2,ft=K%2?(ot+gt)/2:L+_t[2]*.1,O=K===3?N:Dt,at=K===3?Dt:N,[X,tt]=K===0?[ot,gt]:K===1?[gt,ot]:K===2?[gt,ot]:[ot,gt],Et=(xt,Nt)=>[K===0||K===3?xt:-xt,Nt];if(f(h("muro",q,ft),[It(X,b,0),It(tt,b,0),It(tt,H,0),It(X,H,0)],_t,[zt(X,b),zt(tt,b),zt(tt,H),zt(X,H)],[Et(X,b),Et(tt,b),Et(tt,H),Et(X,H)]),w.tipo!==3){let xt=hr=>{let fr=K%2?w.a:hr,_i=K%2?hr:w.a;return m(fr,_i)},Nt=st===0&&xt(w.b0-1)?_s:0,Ot=st+wt===w.n&&xt(w.b0+w.n)?_s:0,ie=X===ot?X-Nt:X+Ot,jt=tt===ot?tt-Nt:tt+Ot,me=h("zocalo",q,ft);f(me,[It(ie,0,_s),It(jt,0,_s),It(jt,Na-.012,_s),It(ie,Na-.012,_s)],_t,[zt(X,.1),zt(tt,.1),zt(tt,.15),zt(X,.15)]);let Ae=.6;f(me,[It(ie,Na-.012,_s),It(jt,Na-.012,_s),It(jt,Na,0),It(ie,Na,0)],[_t[0]*Ae,.8,_t[2]*Ae],[zt(X,.12),zt(tt,.12),zt(tt,.15),zt(X,.15)])}if(w.tipo!==2){let xt=h("zocalo",q,ft);f(xt,[It(X,Te.default.ALTO-.022,.018),It(tt,Te.default.ALTO-.022,.018),It(tt,Te.default.ALTO,.018),It(X,Te.default.ALTO,.018)],_t,[zt(X,2.6),zt(tt,2.6),zt(tt,2.65),zt(X,2.65)]),f(xt,[It(X,Te.default.ALTO-.022,0),It(tt,Te.default.ALTO-.022,0),It(tt,Te.default.ALTO-.022,.018),It(X,Te.default.ALTO-.022,.018)],[0,-1,0],[zt(X,2.6),zt(tt,2.6),zt(tt,2.6),zt(X,2.6)])}st+=wt}}for(let w=0;w<Wn;w+=40)for(let K=0;K<Wn;K+=40){let _t=K*Qe,L=w*Qe,b=Math.min(Wn,K+40)*Qe,H=Math.min(Wn,w+40)*Qe;f(h("piso",_t+1,L+1),[[_t,0,H],[b,0,H],[b,0,L],[_t,0,L]],[0,1,0]),f(h("cielo",_t+1,L+1),[[_t,Te.default.ALTO,L],[b,Te.default.ALTO,L],[b,Te.default.ALTO,H],[_t,Te.default.ALTO,H]],[0,-1,0])}for(let w=0;w<Wn;w++)for(let K=0;K<Wn;K++)if(l[w*Wn+K]===2){let _t=K*Qe,L=w*Qe;f(h("cielo",_t,L),[[_t,Te.default.DINTEL,L],[_t+Qe,Te.default.DINTEL,L],[_t+Qe,Te.default.DINTEL,L+Qe],[_t,Te.default.DINTEL,L+Qe]],[0,-1,0])}let p=w=>{let K=new Kt;return K.setAttribute("position",new Gt(w.p,3)),K.setAttribute("normal",new Gt(w.n,3)),w.l.length&&K.setAttribute("aLuz",new Gt(w.l,2)),w.a.length&&K.setAttribute("aPlano",new Gt(w.a,2)),K.setIndex(w.i),K};for(let w of c.values()){let K=new ue(p(w),n[w.que]);K.castShadow=w.que==="muro",K.receiveShadow=!0,K.matrixAutoUpdate=!1,r.add(K)}let g={},_=new ee,S=new Ne,v=new on,A=new k,E=new k,R=(w,K,_t,L,b=0,H=[1,1,1],Y=1,st=0,Mt=0)=>((g[w]||(g[w]=[])).push([_.compose(A.set(K,_t,L),S.setFromEuler(v.set(st,b,Mt,"YXZ")),Array.isArray(Y)?E.set(...Y):E.set(Y,Y,Y)).clone(),H]),g[w].length-1),y=[[1,1,1],[.78,.9,.78],[1.15,1.02,.8],[.8,.84,.95]];for(let w of t.muebles){let K=w.g*Math.PI/2,_t=w.v||0,L=w.t;L==="archivador"&&_t>.6&&(L="archivadorAbierto"),L!=="mesa"&&R(L,w.x,0,w.z,K+(w.gira||(L==="silla"?_t*.5-.25:0)),L==="silla"?_t>.5?[1.5,.9,.5]:[.8,1,.75]:y[L==="casillero"?0:Math.floor(_t*3.99)])}t.puertas.forEach(w=>R("marco",w.x,0,w.z,w.eje===0?Math.PI/2:0));for(let w of t.tubos)R("tubo",w.x,Te.default.ALTO,w.z);{let w=t.salida;R("salida",w.x,0,w.z,w.g*Math.PI/2)}for(let w=0;w<130;w++){let K=o.uno(e.hoja.lista);if(K.tipo!==1||K.n<6)continue;let _t=(K.b0+2+o()*(K.n-4))*Qe,L=(K.a+(K.g<2?1:0))*Qe,b=K.g%2?L:_t,H=K.g%2?_t:L;t.muebles.some(Y=>Math.abs(Y.x-b)<Y.hx+.2&&Math.abs(Y.z-H)<Y.hz+.2)||R("enchufe",b,.3,H,K.g*Math.PI/2,[1,1,1],1,0,o()<.06?.5:0)}for(let w=0;w<46;w++){let K=o.ent(0,15)*3+2.7+0,_t=o.ent(0,19)*2.4+2.1,L=Math.floor(K/Qe),b=Math.floor(_t/Qe),H=!0;for(let Y=-2;Y<3;Y++)for(let st=-2;st<3;st++)(!m(L+Y,b+st)||l[(b+st)*Wn+L+Y])&&(H=!1);H&&R("rejilla",K,Te.default.ALTO,_t,o.ent(0,3)*Math.PI/2)}let T=[[1.35,.16,.1],[1.9,1.9,1.75],[.16,.36,.95]];if(t.ductos.forEach((w,K)=>{let _t=Te.default.ALTO-.075;for(let b=1;b<w.length;b++){let[H,Y]=w[b-1],[st,Mt]=w[b],wt=Math.abs(st-H)+Math.abs(Mt-Y);if(wt<.01)continue;let ot=Math.atan2(st-H,Mt-Y);R("ducto",H,_t,Y,ot,[1,1,1],[1,1,wt]),b<w.length-1&&R("codo",st,_t,Mt);for(let gt=.7;gt<wt-.3;gt+=1.6)R("abrazadera",H+(st-H)*gt/wt,_t,Y+(Mt-Y)*gt/wt,ot);for(let gt=.35;gt<wt-.15;gt+=2.4)R("anillo",H+(st-H)*gt/wt,_t,Y+(Mt-Y)*gt/wt,ot,T[K])}let L=t.tableros[K];R("anillo",L.x-ai[L.g][0]*.02,2.2,L.z-ai[L.g][1]*.02,0,T[K],[1.5,1.5,1.5],Math.PI/2)}),!i.anillo){let w=new os(.0155,.0155,.075,12,1,!0).rotateX(Math.PI/2).toNonIndexed(),K=w.attributes.position.count;w.setAttribute("aCol",new Qt(new Uint8Array(K*3).map((_t,L)=>[255,5,150][L%3]),3,!0)),i.anillo=w}let P={},C={enchufe:11,abrazadera:13,codo:16,anillo:24,ducto:40,rejilla:22,tubo:24,silla:30},U=1e9,V=1e9,F=w=>{if(!((w.x-U)**2+(w.z-V)**2<1.5)){U=w.x,V=w.z;for(let K of Object.values(P)){let{l:_t,at:L,R:b}=K.userData,H=0;for(let[Y,st]of _t){let Mt=Y.elements,wt=Mt[10]>1.5||Mt[8]>1.5||Mt[10]<-1.5||Mt[8]<-1.5?50:b;(Mt[12]-U)**2+(Mt[14]-V)**2>wt*wt||(K.setMatrixAt(H,Y),L.array.set(st,H*3),H++)}K.count=H,K.instanceMatrix.needsUpdate=!0,L.needsUpdate=!0}}},B=(w,K,_t,L)=>{let b=i[w].clone(),H=new ss(b,_t,K.length),Y=new Float32Array(K.length*3),st=new Hn(Y,3);return b.setAttribute("aTinte",st),H.userData={l:K,at:st,R:C[w]||34},H.castShadow=L,H.receiveShadow=!0,H.frustumCulled=!1,r.add(H),P[w]=H,H},G=new Set(["enchufe","tubo","rejilla","ducto","codo","abrazadera","anillo"]);for(let[w,K]of Object.entries(g))B(w,K,n.objeto,!G.has(w));let J=(w,K=[1,1,1])=>{let _t=i[w].clone(),L=_t.attributes.position.count,b=new Float32Array(L*3);for(let Y=0;Y<L;Y++)b.set(K,Y*3);_t.setAttribute("aTinte",new Qt(b,3));let H=new ue(_t,n.objeto);return H.castShadow=H.receiveShadow=!0,r.add(H),H},ct=t.puertas.map(w=>{let K=J("hoja");return w.eje===0?(K.position.set(w.x,0,w.z+.4925*w.bis),K.userData.g=w.bis>0?Math.PI/2:-Math.PI/2):(K.position.set(w.x-.4925*w.bis,0,w.z),K.userData.g=w.bis>0?0:Math.PI),K}),j=t.tableros.map(w=>{let K=J("palanca");return K.castShadow=!1,K.position.set(w.x+ai[w.g][0]*.075,1.35,w.z+ai[w.g][1]*.075),K.rotation.order="YXZ",K.rotation.y=w.g*Math.PI/2,K}),it=t.salida,dt=J("hojaSalida",[.62,.8,.66]);{let w=ai[it.g],K=[w[1],-w[0]];dt.position.set(it.x-K[0]*.5+w[0]*.02,0,it.z-K[1]*.5+w[1]*.02),dt.rotation.y=it.g*Math.PI/2}let Pt=(w,K,_t,L,b,H)=>{let Y=new ue(w,new ln({color:H}));return Y.position.set(K,_t,L),Y.rotation.y=b,r.add(Y),Y},At=ai[it.g],I=At[1],x=-At[0],$=new us(.014,10,8),z=it.g*Math.PI/2,W=[0,1,2].map(w=>Pt($,it.x+I*.78+At[0]*.056,1.38-w*.075,it.z+x*.78+At[1]*.056,z,16711680)),nt=t.tableros.map(w=>Pt($,w.x+ai[w.g][0]*.07+ai[w.g][1]*.17,1.62,w.z+ai[w.g][1]*.07-ai[w.g][0]*.17,0,16711680)),yt=document.createElement("canvas");yt.width=256,yt.height=116;{let w=yt.getContext("2d");w.fillStyle="#021a0a",w.fillRect(0,0,256,116),w.fillStyle="#c8ffd8",w.font="800 70px Arial, sans-serif",w.textAlign="center",w.textBaseline="middle",w.fillText("SALIDA",128,62,230)}let pt=new Ii(yt);pt.colorSpace=Pe;let rt=new ue(new wn(.42,.19),new ln({map:pt}));rt.position.set(it.x+At[0]*.067,2.37,it.z+At[1]*.067),rt.rotation.y=z,r.add(rt);let St=new Ui(3538810,0,16,1.7);St.position.set(it.x+At[0]*.55,2.25,it.z+At[1]*.55),r.add(St);{let w=new wn(1.156,.556).rotateX(Math.PI/2),K=new ss(w,n.tubo,t.tubos.length),_t=new Float32Array(t.tubos.length*2);t.tubos.forEach((L,b)=>{K.setMatrixAt(b,_.makeTranslation(L.x,Te.default.ALTO-.004,L.z)),_t[b*2]=L.sec,_t[b*2+1]=L.vive?1:0}),w.setAttribute("aSec",new Hn(_t,2)),K.frustumCulled=!1,r.add(K)}let Z=document.createElement("canvas");Z.width=256,Z.height=340;{let w=Z.getContext("2d");w.fillStyle="#d9d2b4",w.fillRect(0,0,256,340),w.strokeStyle="#9aa7b0",w.lineWidth=1;for(let K=40;K<330;K+=18)w.beginPath(),w.moveTo(0,K),w.lineTo(256,K),w.stroke();w.strokeStyle="#1c2748",w.lineWidth=2;for(let K=36;K<270;K+=18){let _t=22;for(;_t<200+o()*40;){let L=10+o()*26;w.beginPath(),w.moveTo(_t,K);for(let b=0;b<L;b+=3)w.lineTo(_t+b,K-2-o()*7);w.stroke(),_t+=L+7}}w.fillStyle="rgba(110,80,30,.28)",w.beginPath(),w.arc(190,270,60,0,7),w.fill()}let lt=new Ii(Z);lt.colorSpace=Pe;let mt=n.hecho({side:Dn},{vert:`varying vec2 vU;
`,vertPos:"vU = uv;",decl:`uniform sampler2D tHoja; varying vec2 vU;
`,extra:{tHoja:{value:lt}},cuerpo:"diffuseColor = vec4(texture2D(tHoja, vU).rgb, 1.); rug = .8; vec4 D, I; plano(vMun, 0., D, I); E = irrad(D, I, vMun);"}),bt=new wn(.21,.28,6,8).rotateX(-Math.PI/2);{let w=bt.attributes.position;for(let K=0;K<w.count;K++){let _t=w.getX(K)/.105,L=w.getZ(K)/.14;w.setY(K,.004+.018*Math.max(0,_t*L)**2+.006*_t*_t)}bt.computeVertexNormals()}let Tt=t.sueltos.map(w=>{let K;return w.t==="nota"?(K=new ue(bt,mt),K.receiveShadow=!0,r.add(K),K.position.set(w.x,.006,w.z),K.rotation.y=w.g):(K=J("pila"),K.position.set(w.x,.019,w.z),K.rotation.set(-Math.PI/2,0,w.g)),K}),Ft=new wn(.3,.036),Lt=n.hecho({polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2},{cuerpo:"float a = texture2D(tMugre, vMun.xy * 1.7 + vMun.z).b; diffuseColor = vec4(vec3(.66, .10, .05) * (.7 + .5 * a), 1.); rug = .38; E = irrSonda(vMun + nMun * .15, nMun);"}),et=0,Rt=new kt;return{grupo:r,marcasHechas:()=>et,cuadro(w,K,_t,L){F(L),ct.forEach((Mt,wt)=>{let ot=w.puertas[wt].v;Mt.rotation.y=Mt.userData.g+ot*ot*(3-2*ot)*1.62}),j.forEach((Mt,wt)=>{let ot=w.baja[wt],gt=ot<.12?ot:Math.min(1,.05+ot*ot*.95);Mt.rotation.x=-1+gt*2});let b=w.tab[0]+w.tab[1]+w.tab[2],H=.6+.4*Math.sin(K*3);W.forEach((Mt,wt)=>Mt.material.color.copy(wt<b?Rt.setRGB(.1,2.4,.5):Rt.setRGB(2.6*H,.06,.03))),nt.forEach((Mt,wt)=>Mt.material.color.copy(w.tab[wt]?Rt.setRGB(.02,.02,.02):Rt.setRGB(2.4,.08,.03)));let Y=b===3?1:0;St.intensity+=(Y*5.5-St.intensity)*Math.min(1,_t*2);let st=.03+St.intensity*.5;for(rt.material.color.setRGB(st*.5,st,st*.6),dt.rotation.y=z+(w.abre?Math.min(1.25,(dt.userData.t=(dt.userData.t||0)+_t)*1.1):0),Tt.forEach((Mt,wt)=>{Mt.visible=!!w.sueltos[wt]});et<w.marcas.length;){let Mt=w.marcas[et++],wt=ai[Mt.g];for(let ot of[.72,-.78]){let gt=new ue(Ft,Lt);gt.position.set(Mt.x+wt[0]*.004,Mt.y,Mt.z+wt[1]*.004),gt.rotation.set(0,Mt.g*Math.PI/2,ot+et%5*.03,"YXZ"),gt.receiveShadow=!0,r.add(gt)}}},suelta(){s.escena.remove(r),r.traverse(w=>{w.geometry&&!Object.values(i).includes(w.geometry)&&w.geometry.dispose()}),e.suelta()}}}var Te,Qe,Wn,ai,y1,Jg,Na,_s,Hh=yn(()=>{vs();Te=Ua(Pa()),{CEL:Qe,N:Wn,GIROS:ai,azar:y1}=Te.default,Jg=8,Na=.095,_s=.014});async function jg(s,t){let[e,n]=await Promise.all([fetch(s.url("mod/inquilino.bin")).then(p=>p.arrayBuffer()),fetch(s.url("mod/inquilino.json")).then(p=>p.json())]),i=cc(e,n,!0),r=new Kt;r.setAttribute("position",new Qt(i.p,3)),r.setAttribute("normal",new Qt(i.n,3,!0)),r.setAttribute("aCol",new Qt(i.c,3,!0)),r.setAttribute("skinIndex",new Qt(i.i,4)),r.setAttribute("skinWeight",new Qt(i.w,4,!0)),r.setIndex(new Qt(i.t,1));let a=t.hecho({},{vert:`attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;
`,vertPos:"vCol = aCol; vLoc = position; vNl = normal;",decl:`uniform sampler2D tPapC, tPapN; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;
`,extra:{tPapC:{value:t.X.papelC},tPapN:{value:t.X.papelN}},cuerpo:`
      vec3 w = pow(abs(vNl), vec3(5.)); w /= w.x + w.y + w.z; vec2 a = vLoc.zy / 1.2, b = vLoc.xy / 1.2, e = vLoc.xz / 1.2;
      vec3 c = texture2D(tPapC, a).rgb * w.x + texture2D(tPapC, b).rgb * w.z + texture2D(tPapC, e).rgb * w.y;
      vec3 f = texture2D(tMugre, b * 5. + a * 3.).rgb, f2 = texture2D(tMugre, a * 11. + b * 9.).rgb; float pa = smoothstep(.36, .62, vCol.g + (f.b - .5) * .55 + (f2.b - .5) * .35);
      float bor = pa * (1. - pa) * 4.; vec3 pulpa = mix(vec3(.052, .030, .021), vec3(.13, .075, .045), f.b) * (.7 + .6 * f2.b);
      c = c * mix(vec3(.62, .54, .42), vec3(.95), vCol.b) * (.72 + .5 * f.b); c = mix(c, c * vec3(.5, .4, .3), smoothstep(.2, .8, f.r + f.g * .5));
      c = mix(pulpa, c, pa) * (1. - bor * .45); diffuseColor = vec4(c, 1.); rug = mix(.27 + .2 * f2.b, .74, pa); oc = vCol.r * mix(.8, 1., pa);
      float gx = f.b + f2.b * .6; vec3 bump = vec3(dFdx(gx), dFdy(gx), 0.); vec3 dx = dFdx(vMun), dy = dFdy(vMun); vec3 r1 = cross(dy, nMun), r2 = cross(nMun, dx); float de = dot(dx, r1);
      nMun = normalize(abs(de) * nMun - sign(de) * .006 * (bump.x * r1 + bump.y * r2)); E = irrSonda(vMun + nMun * .1, nMun);`}),o=a.onBeforeCompile;a.onBeforeCompile=p=>{o(p)};let l={},c=[],h=n.huesos.map(p=>p[2]);n.huesos.forEach(([p,g,_],S)=>{let v=new is;v.name=p;let A=g>=0?h[g]:[0,0,0];v.position.set(_[0]-A[0],_[1]-A[1],_[2]-A[2]),v.userData.p=v.position.clone(),g>=0&&c[g].add(v),c.push(v),l[p]=v});let f=new Ws(r,a);f.add(c[0]),f.bind(new Xs(c)),f.castShadow=f.receiveShadow=!0,f.frustumCulled=!1,s.escena.add(f);let u={fase:0,lean:0,corre:0,anda:0,agacha:0,alza:0,ladea:0,cab:0,giro:0,tic:0,ticT:2,asoma:0,tx:0},d=(p,g,_,S)=>{u[p]+=(g-u[p])*(1-Math.exp(-_/S))},m=.571,M=.62;return{malla:f,H:l,cuadro(p,g,_,S,v){let A=p.inq,E=s.muestraInq!==void 0?s.muestraInq:!A.fuera||A.est==="atrapa";if(f.visible=E,!E){u.primera=1;return}let R=Xn(A.xa===void 0?A.x:A.xa,A.x,g),y=Xn(A.za===void 0?A.z:A.za,A.z,g),T=A.anda||0,P=A.est==="persigue",C=A.est==="atrapa";u.fase+=T*_/(P?1.35:.92)*Math.PI,d("anda",up(T/1,0,1),_,.15),d("corre",P&&A.t>.5?1:0,_,.25),d("alza",C?1:P?A.t<.7?.2:.88:0,_,C?.09:.3);let U=0,V=p.mapa.s,F=Kg.default.N;for(let W=-4;W<=4;W++)for(let nt=-4;nt<=4;nt+=2){let yt=(Math.floor(y/.2)+W)*F+Math.floor(R/.2)+nt;V[yt]===2&&(U=1)}d("agacha",U,_,.2),d("asoma",A.est==="asoma"?1:0,_,.4);let B=A.giro-u.giro;B=Math.atan2(Math.sin(B),Math.cos(B)),u.giro+=B*(1-Math.exp(-_/.09)),(u.ticT-=_)<0&&(u.ticT=.8+p.paso*7919%100/28,u.tic=(p.paso*104729%200/100-1)*.35),u.tx+=(u.tic-u.tx)*(1-Math.exp(-_/.05));let G=u.fase,J=Math.sin(G),ct=Xn(.36,.72,u.corre)*u.anda,j=Math.sin(S*1.7)*.5+.5,it=.2+u.agacha*.62+u.corre*.42+u.alza*.22,dt=-it*.45,Pt=.17+u.agacha*.34+u.corre*.2+u.alza*.12,At=(W,nt)=>{let yt=Math.sin(G+W),pt=Math.cos(G+W),rt=yt*ct+Pt,St=-(Pt*1.9+Math.max(0,pt)*Xn(.62,1.25,u.corre)*u.anda);return l["muslo"+nt].rotation.set(rt-dt,0,(nt==="I"?1:-1)*.02),l["pierna"+nt].rotation.x=St,l["pie"+nt].rotation.x=-(rt+St)-Math.max(0,pt)*.45*u.anda*Math.max(0,-yt+.3),Math.cos(rt)*m+Math.cos(rt+St)*M+.085},I=Math.max(At(0,"I"),At(Math.PI,"D")),x=l.pelvis;x.position.set(Math.sin(G)*.022*u.anda,I+0,.03+it*.1),x.rotation.set(dt,Math.sin(G)*.09*u.anda,Math.sin(G)*.05*u.anda),l.lumbar.rotation.set(-it*.55-j*.015,Math.sin(G+.4)*-.08*u.anda,.05+u.asoma*.18),l.pecho.rotation.set(-it*.45+j*.02,Math.sin(G+.7)*-.1*u.anda,-.03+u.asoma*.16),l.cuello.rotation.set(it*.5-.12,0,.12+u.tx*.3);let $=0,z=0;if(v){let W=Math.atan2(R-v.x,y-v.z)-u.giro;z=up(Math.atan2(Math.sin(W),Math.cos(W)),-1,1)*(A.est==="busca"||A.est==="ronda"?.15:.75),$=up(Math.atan2(v.y-2,Math.hypot(v.x-R,v.z-y)),-.7,.4)}l.cabeza.rotation.set(it*.62+$*.7,z,.2*Math.sin(S*.6)+u.tx+u.asoma*.35);for(let[W,nt,yt]of[["I",1,Math.PI],["D",-1,0]]){let pt=Math.sin(G+yt)*Xn(.22,.35,u.corre)*u.anda,rt=u.alza;l["brazo"+W].rotation.set(Xn(.12+it*.95+pt,1.35+it*.75+pt*.5,rt),0,nt*Xn(.06,C?-.22:-.06,rt)+nt*.03*j),l["ante"+W].rotation.set(Xn(.16+Math.max(0,pt)*.6,C?.35:.55,rt),0,nt*Xn(0,-.05,rt)),l["mano"+W].rotation.set(Xn(.12,C?-.1:-.45,rt),0,nt*Xn(0,.1,rt));for(let St=0;St<5;St++){let Z=Xn(.22+.1*Math.sin(S*1.3+St*1.7+nt),C?.75:.12+.12*Math.sin(S*9+St*2),rt),lt=(St-1.5)*.09*(1+rt);l["dedo"+St+W].rotation.set(St<4?lt:0,0,-nt*Z*(St<4?1:.4)),l["punta"+St+W].rotation.set(0,0,-nt*Z*1.2)}}u.asoma>.05&&(l.brazoI.rotation.x+=u.asoma*.5,l.anteI.rotation.x+=u.asoma*.9),f.position.set(R,0,y),f.rotation.y=u.giro},cara(p){return l.cabeza.localToWorld(p.set(0,.05,-.13))},suelta(){s.escena.remove(f),r.dispose()}}}var Kg,up,Xn,Qg=yn(()=>{vs();Hh();Kg=Ua(Pa()),up=(s,t,e)=>s<t?t:s>e?e:s,Xn=(s,t,e)=>s+(t-s)*e});async function tx(s,t,e){let[n,i]=await Promise.all([fetch(s.url("mod/mano.bin")).then(B=>B.arrayBuffer()),fetch(s.url("mod/mano.json")).then(B=>B.json())]),r=s.camara,a=cc(n,i),o=new Kt,l=new Pn;s.escena.add(r),r.add(l),o.setAttribute("position",new Qt(a.p,3)),o.setAttribute("normal",new Qt(a.n,3,!0)),o.setAttribute("aCol",new Qt(a.c,3,!0)),o.setIndex(new Qt(a.t,1));let h=t.hecho({},{vert:`attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;
`,vertPos:"vCol = aCol; vLoc = position; vNl = normal;"+"gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;",decl:`uniform sampler2D tCar, tPin; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;
`,extra:{tCar:{value:t.X.carton},tPin:{value:t.X.pintura}},cuerpo:`vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vLoc * 5.; vec3 f = texture2D(tPin, q.xy).rgb * w.z + texture2D(tPin, q.zy).rgb * w.x + texture2D(tPin, q.xz).rgb * w.y;
      float man = step(.5, vCol.g); vec2 t = vec2(vLoc.z * 900., (vLoc.x + vLoc.y) * 700.); float sarga = .5 + .5 * sin(t.x + t.y);
      vec3 c = mix(vec3(.105, .088, .066) * (.6 + .9 * f.r), vec3(.055, .066, .082) * (.75 + .35 * sarga) * (.7 + .6 * f.r), man); diffuseColor = vec4(c * (.8 + .4 * vCol.b), 1.); rug = mix(.58, .93, man); oc = vCol.r; espej = mix(1., .3, man);
      vec3 c1 = dFdx(vMun), c2 = dFdy(vMun); float h = mix(f.b * 1.4 + f.r, sarga * .10 + f.b * .2, man); vec3 r1 = cross(c2, nMun), r2 = cross(nMun, c1); float de = dot(c1, r1); nMun = normalize(abs(de) * nMun - sign(de) * .0007 * (dFdx(h) * r1 + dFdy(h) * r2));
      E = irrSonda(cameraPosition, nMun);`}),f=new ue(o,h),u=e.linterna.clone(),d=u.attributes.position.count;u.setAttribute("aTinte",new Qt(new Float32Array(d*3).fill(1),3));let m=new ue(u,t.enMano);f.frustumCulled=m.frustumCulled=!1,l.add(f,m),f.renderOrder=m.renderOrder=-1;let M=new ue(new Js(.0205,24).rotateY(Math.PI),new ln({color:1118481}));M.position.z=-.1125,l.add(M);let p=document.createElement("canvas");p.width=p.height=256;{let B=p.getContext("2d"),G=B.createImageData(256,256);for(let J=0;J<256;J++)for(let ct=0;ct<256;ct++){let j=Math.hypot(ct-127.5,J-127.5)/127.5,it=Math.atan2(J-127.5,ct-127.5),dt=.95*Math.exp(-((j/.24)**2))+.34*(1-Math.min(1,Math.max(0,(j-.55)/.35)))+.09*Math.exp(-(((j-.62)/.05)**2));dt*=1+.05*Math.sin(it*3+j*9)+.03*Math.sin(it*11),dt*=j>.98?0:1;let Pt=(J*256+ct)*4;G.data[Pt]=G.data[Pt+1]=G.data[Pt+2]=255*Math.min(1,dt),G.data[Pt+3]=255}B.putImageData(G,0,0)}let g=new Ii(p);g.colorSpace=Pe;let _=new tr(16773330,0,28,.58,.4,1.75),S=new fe;_.map=g,_.castShadow=!0,_.shadow.mapSize.set(1024,1024),_.shadow.camera.near=.25,_.shadow.bias=-6e-4,_.shadow.normalBias=.02,_.shadow.radius=2.2,_.target=S,s.escena.add(_,S);let v=new Ui(16770740,0,12,1.35);s.escena.add(v);let A=420,E=new Kt,R=new Float32Array(A*3);for(let B=0;B<A*3;B++)R[B]=Math.random();E.setAttribute("position",new Qt(R,3));let y=new qs(E,new Oe({transparent:!0,depthWrite:!1,blending:gs,uniforms:{T:{value:0},o:{value:new k},d:{value:new k},I:{value:0},e:{value:1}},vertexShader:"uniform float T, e; uniform vec3 o, d; varying float v; void main() { vec3 L = vec3(6., 2.7, 6.); vec3 p = position * L + vec3(sin(T * .11 + position.y * 20.) * .3, -T * .012, cos(T * .09 + position.x * 20.) * .3); p = mod(p - cameraPosition + L * .5, L) + cameraPosition - L * .5; vec3 q = p - o; float t = dot(q, d); float r = length(q - d * t) / max(t * .46, .02); v = step(0., t) * smoothstep(1., .1, r) / (1. + t * t * .35); vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(e * (.7 + position.z) * 2.6 / -m.z, 1., 5. * e); v *= smoothstep(.15, .6, -m.z); }",fragmentShader:"uniform float I; varying float v; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .93, .78) * I * v * smoothstep(.5, .1, r), 1.); }"}));y.frustumCulled=!1,s.escena.add(y);let T={giro:0,alza:0,y:1.62,bal:0,vel:0,px:0,py:0,sube:0,sac:0,hg:0,ha:0,on:0,roll:0,golpe:0,agarre:0},P=new k,C=new k,U=new Ne,V=new on(0,0,0,"YXZ"),F=!0;return{foco:_,mano:l,s:T,sacude(B){T.sac=Math.min(1.4,T.sac+B)},reinicia(){F=!0,T.golpe=0},cuadro(B,G,J,ct,j,it,dt,Pt){let At=dt.movimiento?1:.25,I=tt=>1-Math.exp(-ct/tt),x=Cn(G.xa===void 0?G.x:G.xa,G.x,J),$=Cn(G.za===void 0?G.z:G.za,G.z,J),z=G.dentro>=0||G.caido?G.giro:it.giro,W=G.caido?0:it.alza;F&&(T.hg=z,T.ha=W,T.y=G.alto,F=!1),T.y+=(G.alto-T.y)*I(.06),T.vel+=((G.v||0)-T.vel)*I(.12);let nt=(G.pie+(G.lado>0?0:1))*Math.PI,yt=oi(T.vel/4.5,0,1),pt=G.modo===3?1:0,rt=-Math.abs(Math.sin(nt))*Cn(.022,.062,yt)*oi(T.vel/1.2,0,1)*At,St=Math.sin(nt)*Cn(.012,.035,yt)*oi(T.vel/1.2,0,1)*At;T.sac*=Math.exp(-ct*3.2);let Z=(Math.sin(j*31)+Math.sin(j*47.3))*.004*T.sac*At,lt=(Math.sin(j*37.7)+Math.sin(j*53.1))*.004*T.sac*At,mt=Math.sin(j*Cn(1.25,3.4,1-G.aire))*Cn(.0035,.014,1-G.aire)*At,bt=Math.cos(z),Tt=Math.sin(z);r.position.set(x+bt*St,T.y+rt+mt,$-Tt*St),T.roll+=(oi(-(G.vx*bt-G.vz*Tt)*.006,-.03,.03)*At+Math.sin(nt)*.004*yt*At-T.roll)*I(.1);let Ft=z+Z,Lt=W+lt+Math.sin(nt*2)*.0035*yt*At,et=T.roll;if(B.inq.est==="atrapa"&&G.caido>0&&Pt){T.golpe=Math.min(1,T.golpe+ct*5),Pt.cara(P);let tt=P.x-r.position.x,Et=P.y-r.position.y,xt=P.z-r.position.z,Nt=Math.atan2(-tt,-xt),Ot=Math.atan2(Et,Math.hypot(tt,xt)),ie=Math.atan2(Math.sin(Nt-z),Math.cos(Nt-z));Ft=z+ie*T.golpe+Z*4,Lt=Cn(W,Ot,T.golpe)+lt*4,et+=.12*T.golpe*Math.sin(j*9)}else T.golpe=0;if(G.dentro>=0){let tt=B.mapa.casilleros[G.dentro],Et=hp.default.GIROS[tt.g],xt=Math.atan2(-Et[0],-Et[1]),Nt=Math.atan2(Math.sin(it.giro-xt),Math.cos(it.giro-xt));Ft=xt+oi(Nt,-.6,.6),Lt=oi(it.alza,-.35,.3),r.position.set(tt.x+Et[0]*.34,1.52+mt,tt.z+Et[1]*.34),T.dentroX=oi(Nt,-.6,.6),T.dentroY=Lt}r.quaternion.setFromEuler(V.set(Lt,Ft,et));let w=Cn(68,73,pt*yt*At)-B.dir.tension*1.5;Math.abs(r.fov-w)>.05&&(r.fov+=(w-r.fov)*I(.25),r.updateProjectionMatrix()),T.hg+=Math.atan2(Math.sin(Ft-T.hg),Math.cos(Ft-T.hg))*I(.07),T.ha+=(Lt-T.ha)*I(.07);let K=oi(Math.atan2(Math.sin(T.hg-Ft),Math.cos(T.hg-Ft)),-.25,.25),_t=oi(T.ha-Lt,-.2,.2),L=G.haz>0?1:0;T.agarre+=(L-T.agarre)*I(.15);let b=pt*yt*.5+T.agarre*.4+(G.dentro>=0?1:0)+(G.caido?1.2:0);T.sube+=(b-T.sube)*I(.14),l.position.set(.165+K*.12+St*.5,-.165-_t*.12-T.sube*.16+rt*.5+Math.sin(nt*2+.6)*.004*yt,-.335+T.sube*.05),l.rotation.set(.05+_t*1.1-T.sube*.35+Math.sin(nt*2)*.012*yt,.055+K*1.1+pt*yt*.12*Math.sin(nt),-.06+K*.5),l.visible=G.dentro<0,r.updateMatrixWorld();let H=G.linterna&&G.dentro<0&&!G.caido?1:0,Y=G.bateria;H&&Y<.12&&(H*=.55+.45*Math.sin(j*23)*Math.sin(j*7.3)>.2?.75:.35);let st=Math.hypot(B.inq.x-x,B.inq.z-$);H&&!B.inq.fuera&&st<5.5&&(H*=.72+.28*(Math.sin(j*41)*Math.sin(j*13.7)>-.3?1:0)),T.on+=(H-T.on)*I(.025);let Mt=Cn(.62,1,Math.min(1,Y*2.2)),wt=30*T.on*Mt;l.localToWorld(P.set(0,0,-.13)),l.getWorldQuaternion(U),C.set(0,0,-1).applyQuaternion(U),r.getWorldDirection(_.userData.d||(_.userData.d=new k));let ot=_.userData.d,gt=r.position.x+ot.x*7,It=r.position.y+ot.y*7,zt=r.position.z+ot.z*7;S.position.set(Cn(P.x+C.x*7,gt,.75),Cn(P.y+C.y*7,It,.75),Cn(P.z+C.z*7,zt,.75)),_.position.copy(P),_.intensity=wt,_.visible=wt>.01,_.color.setRGB(1,Cn(.74,.9,Mt),Cn(.46,.72,Mt)),M.material.color.setRGB(.05+16*T.on,.05+14*T.on,.05+10*T.on);let Ut=S.position.x-P.x,Dt=S.position.y-P.y,N=S.position.z-P.z,q=Math.hypot(Ut,Dt,N)||1,ft=Math.hypot(Ut,N)/q,O=hp.default.rayo(B.mapa.s,x,$,Ut/q/(ft||1),N/q/(ft||1),12)/Math.max(ft,.05);Dt<0?O=Math.min(O,-P.y/(Dt/q)):Dt>0&&(O=Math.min(O,(2.7-P.y)/(Dt/q))),O=oi(O,.3,12),v.position.set(P.x+Ut/q*(O-.22),P.y+Dt/q*(O-.22),P.z+N/q*(O-.22));let at=wt*.17*oi(1.3-O/11,0,1);v.intensity+=(at-v.intensity)*I(.05),v.visible=v.intensity>.005;let X=y.material.uniforms;X.T.value=j,X.o.value.copy(P),X.d.value.set(Ut/q,Dt/q,N/q),X.I.value=.16*T.on,X.e.value=s.alto/700,y.visible=T.on>.02}}}var hp,oi,Cn,ex=yn(()=>{vs();Hh();hp=Ua(Pa()),oi=(s,t,e)=>s<t?t:s>e?e:s,Cn=(s,t,e)=>s+(t-s)*e});function nx(s){let t=s.render,e=new Ci,n=new Di,i=new ue(new wn(2,2));i.frustumCulled=!1,e.add(i);let r={type:un,minFilter:ge,magFilter:ge,depthBuffer:!1},a=null,o=[],l=null,c=(g,_)=>new Oe({vertexShader:E1,fragmentShader:g,uniforms:_,depthTest:!1,depthWrite:!1}),h=c("uniform sampler2D t; uniform vec2 p; uniform float um; varying vec2 u; void main() { vec3 c = (texture2D(t, u + p * vec2(-1., -1.)).rgb + texture2D(t, u + p * vec2(1., -1.)).rgb + texture2D(t, u + p * vec2(-1., 1.)).rgb + texture2D(t, u + p * vec2(1., 1.)).rgb) * .25; if (um > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(um, um * 4., l); c = min(c, vec3(14.)); } gl_FragColor = vec4(c, 1.); }",{t:{value:null},p:{value:new Ct},um:{value:0}}),f=c("uniform sampler2D t; uniform vec2 p; varying vec2 u; void main() { vec3 c = texture2D(t, u).rgb * 4.; c += (texture2D(t, u + vec2(p.x, 0.)).rgb + texture2D(t, u - vec2(p.x, 0.)).rgb + texture2D(t, u + vec2(0., p.y)).rgb + texture2D(t, u - vec2(0., p.y)).rgb) * 2.; c += texture2D(t, u + p).rgb + texture2D(t, u - p).rgb + texture2D(t, u + vec2(p.x, -p.y)).rgb + texture2D(t, u + vec2(-p.x, p.y)).rgb; gl_FragColor = vec4(c / 16. * .72, 1.); }",{t:{value:null},p:{value:new Ct}});f.blending=gs,f.transparent=!0;let u=c(`
    uniform sampler2D t, b; uniform float ex, T, grano, vin, neg, rend, asp, alr, rojo, br; uniform vec2 mir; varying vec2 u;
    float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec3 tono(vec3 x) { x *= .82; vec3 a = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return clamp(a, 0., 1.); }
    void main() {
      vec2 c = u - .5; float r2 = dot(c * vec2(asp, 1.), c * vec2(asp, 1.)); vec2 v = c * (1. + .028 * r2 + alr * .02 * sin(T * 7.) * r2) * .992 + .5; vec2 d = c * r2 * (.0032 + alr * .006);
      vec3 q = vec3(texture2D(t, v + d).r, texture2D(t, v).g, texture2D(t, v - d).b); q += texture2D(b, v).rgb * br;
      q *= ex; float l0 = dot(q, vec3(.25, .65, .1));
      q = mix(vec3(l0) * vec3(.88, .98, 1.12), q, clamp(.45 + l0 * 9., .0, 1.) * (1. - alr * .22));   // con poca luz se pierde el color
      q *= 1. - vin * smoothstep(.10, .95, r2 * 1.25) - alr * .35 * smoothstep(.05, .7, r2);
      if (rend > 0.) { // las rendijas de la puerta del casillero
        vec2 p = c * vec2(asp, 1.) + mir * vec2(.55, .5); float f = (p.y + .012) / .078, k = abs(fract(f) - .5); float dentro = smoothstep(.27, .20, k) * step(-3., f) * step(f, 3.) * smoothstep(.62, .60, abs(p.x + .0));
        float rj = smoothstep(.12, .27, k) * step(-3.2, f) * step(f, 3.2) * smoothstep(.65, .6, abs(p.x)); q = mix(q, q * dentro + rj * .02 * q + vec3(.0012, .0011, .0009) * (.6 + .4 * h(floor(gl_FragCoord.xy / 2.))), rend); }
      q = tono(q); q = mix(q, vec3(q.r * .8 + .05, q.g * .15, q.b * .12), rojo * smoothstep(.0, .5, r2 + rojo * .25));
      q = pow(q, vec3(1. / 2.2)); float g = h(gl_FragCoord.xy + fract(T * 7.13) * 911.) + h(gl_FragCoord.xy * 1.37 + fract(T * 3.7) * 377.) - 1.; q += g * grano * (.55 + .75 * (1. - clamp(l0, 0., 1.)));
      gl_FragColor = vec4(q * (1. - neg), 1.); }`,{t:{value:null},b:{value:null},ex:{value:1},T:{value:0},grano:{value:.05},vin:{value:.55},neg:{value:1},rend:{value:0},asp:{value:1.7},alr:{value:0},rojo:{value:0},br:{value:.055},mir:{value:new Ct}}),d=(g,_)=>{i.material=g,t.setRenderTarget(_),t.render(e,n)},m=0,M=0;function p(g,_,S){if(g===m&&_===M&&S===l)return;m=g,M=_,l=S,a&&a.dispose(),o.forEach(E=>E.dispose()),o=[],a=new He(g,_,{...r,depthBuffer:!0,samples:S==="alta"?4:S==="media"?2:0});let v=g,A=_;for(let E=0;E<(S==="baja"?4:6);E++)v=Math.max(2,v>>1),A=Math.max(2,A>>1),o.push(new He(v,A,r));u.uniforms.asp.value=g/_}return{mide:p,u:u.uniforms,pinta(g,_){t.setRenderTarget(a),t.clear(),t.render(g,_),t.autoClear=!1;let S=a;o.forEach((v,A)=>{h.uniforms.t.value=S.texture,h.uniforms.p.value.set(.5/(S.width||m),.5/(S.height||M)),h.uniforms.um.value=A?0:.7,d(h,v),S=v});for(let v=o.length-1;v>0;v--)f.uniforms.t.value=o[v].texture,f.uniforms.p.value.set(1/o[v].width,1/o[v].height),d(f,o[v-1]);u.uniforms.t.value=a.texture,u.uniforms.b.value=o[0].texture,d(u,null),t.autoClear=!0}}}var E1,ix=yn(()=>{vs();E1="varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }"});function sx(s){let t=new Set,e=s.ajustes,n={giro:0,alza:0},i=!1,r={},a=null,o=s.caja,l={KeyW:"ad",ArrowUp:"ad",KeyS:"at",ArrowDown:"at",KeyA:"iz",ArrowLeft:"iz",KeyD:"de",ArrowRight:"de",ShiftLeft:"corre",ShiftRight:"corre",ControlLeft:"agacha",KeyC:"agachaF",KeyE:"usa",KeyF:"linterna",KeyQ:"cinta",Space:"aguanta"},c=!1,h=(p,g,_)=>{n.giro-=p*_*e.sensibilidad,n.alza=Math.max(-1.45,Math.min(1.45,n.alza-g*_*e.sensibilidad*(e.invertir?-1:1)))};addEventListener("keydown",p=>{if(s.estado()!=="juega")return;let g=l[p.code];if(p.code==="Escape"||p.code==="KeyP"){s.accion("pausa");return}if(p.code==="Tab"||p.code==="KeyJ"){p.preventDefault(),s.accion("notas");return}if(p.code==="KeyM"){s.accion("mudo");return}g&&(p.ctrlKey&&g!=="agacha"&&["KeyW","KeyS"].includes(p.code)===!1&&g==="linterna"||p.preventDefault(),g==="agachaF"&&!p.repeat&&(c=!c),t.add(g))}),addEventListener("keyup",p=>{let g=l[p.code];g&&t.delete(g)}),addEventListener("blur",()=>{t.clear(),s.estado()==="juega"&&!s.prueba&&s.accion("pausa")}),document.addEventListener("mousemove",p=>{i&&s.estado()==="juega"&&Math.abs(p.movementX)<400&&h(p.movementX,p.movementY,.0021)}),document.addEventListener("mousedown",p=>{s.estado()!=="juega"||!i||(p.button===0&&t.add("usa"),p.button===2&&t.add("aguanta"))}),document.addEventListener("mouseup",p=>{p.button===0&&t.delete("usa"),p.button===2&&t.delete("aguanta")}),o.addEventListener("contextmenu",p=>p.preventDefault()),document.addEventListener("pointerlockchange",()=>{let p=document.pointerLockElement===o;i&&!p&&s.estado()==="juega"&&s.accion("pausa"),i=p});let f=null;o.addEventListener("pointerdown",p=>{p.pointerType==="mouse"&&!i&&s.estado()==="juega"&&(f=[p.clientX,p.clientY])}),addEventListener("pointermove",p=>{f&&!i&&(h(p.clientX-f[0],p.clientY-f[1],.004),f=[p.clientX,p.clientY])}),addEventListener("pointerup",()=>{f=null});let u={pal:null,mira:null},d={};if(s.tactil){a=document.createElement("div"),a.className="ts-tactil",a.innerHTML='<div class="ts-palo" hidden><i></i></div>'+[["usa","Usar","M8 12V5a2 2 0 0 1 4 0v6m0-3a2 2 0 0 1 4 0v3m0-1a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1c-3 0-4-1-6-4l-2-4a2 2 0 0 1 3-2l1 1"],["linterna","Linterna","M6 3h12v4l-3 4v10H9V11L6 7zM6 7h12"],["agacha","Agacharse","M12 4v12m-6-6 6 6 6-6M5 20h14"],["aguanta","Contener","M4 9h10a3 3 0 1 0-3-3M4 13h14a3 3 0 1 1-3 3M4 17h6"],["cinta","Cinta","M5 5l14 14M19 5 5 19"]].map(([S,v,A])=>`<button type="button" data-b="${S}" aria-label="${v}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${A}"/></svg></button>`).join("")+'<button type="button" data-b="menu" aria-label="Pausa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg></button><button type="button" data-b="notas" aria-label="Notas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/></svg></button>',o.appendChild(a);let p=a.querySelector(".ts-palo"),g=p.firstChild;a.querySelectorAll("button").forEach(S=>{d[S.dataset.b]=S;let v=S.dataset.b;S.addEventListener("pointerdown",E=>{E.preventDefault(),E.stopPropagation();try{S.setPointerCapture(E.pointerId)}catch{}v==="menu"?s.accion("pausa"):v==="notas"?s.accion("notas"):v==="agacha"?(c=!c,S.classList.toggle("on",c)):t.add(v),S.classList.add("ap")});let A=()=>{t.delete(v),S.classList.remove("ap")};S.addEventListener("pointerup",A),S.addEventListener("pointercancel",A)}),o.addEventListener("pointerdown",S=>{if(S.pointerType==="mouse"||s.estado()!=="juega"||S.target.closest("button,.ts-panel"))return;let v=o.getBoundingClientRect(),A=S.clientX-v.left,E=S.clientY-v.top;A<v.width*.42&&!u.pal?(u.pal={id:S.pointerId,x:S.clientX,y:S.clientY,dx:0,dy:0},p.hidden=!1,p.style.left=A+"px",p.style.top=E+"px",g.style.transform=""):u.mira||(u.mira={id:S.pointerId,x:S.clientX,y:S.clientY})}),addEventListener("pointermove",S=>{if(u.pal&&S.pointerId===u.pal.id){let v=(S.clientX-u.pal.x)/52,A=(S.clientY-u.pal.y)/52,E=Math.hypot(v,A);u.pal.l=E,E>1&&(v/=E,A/=E),u.pal.dx=v,u.pal.dy=A,g.style.transform=`translate(${v*40}px,${A*40}px)`,p.classList.toggle("corre",E>1.45&&A<-.5)}else u.mira&&S.pointerId===u.mira.id&&(h(S.clientX-u.mira.x,S.clientY-u.mira.y,.0062),u.mira.x=S.clientX,u.mira.y=S.clientY)});let _=S=>{u.pal&&S.pointerId===u.pal.id&&(u.pal=null,p.hidden=!0,p.classList.remove("corre")),u.mira&&S.pointerId===u.mira.id&&(u.mira=null)};addEventListener("pointerup",_),addEventListener("pointercancel",_)}let m=p=>Math.abs(p)<.16?0:(p-Math.sign(p)*.16)/.84,M=[];return{mira:n,pon(p,g){n.giro=p,n.alza=g||0},bot:d,tac:a,toma(){if(t.clear(),r={},!s.tactil&&o.requestPointerLock)try{let p=o.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch{}},deja(){t.clear(),document.pointerLockElement&&document.exitPointerLock()},conMando:()=>!!(navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected)),lee(p){let g={ax:(t.has("de")?1:0)-(t.has("iz")?1:0),az:(t.has("at")?1:0)-(t.has("ad")?1:0),corre:t.has("corre"),agacha:t.has("agacha")&&!s.tactil||c,usa:t.has("usa"),linterna:t.has("linterna"),cinta:t.has("cinta"),aguanta:t.has("aguanta")};u.pal&&(g.ax=u.pal.dx,g.az=u.pal.dy,Math.hypot(g.ax,g.az)<.18&&(g.ax=g.az=0),g.corre=u.pal.l>1.45&&u.pal.dy<-.5,g.corre&&(g.az=-1));let _=navigator.getGamepads&&[...navigator.getGamepads()].find(S=>S&&S.connected&&S.axes.length>3);if(_){let S=y=>_.buttons[y]&&_.buttons[y].value>.4,v=m(_.axes[0]),A=m(_.axes[1]);(v||A)&&(g.ax=v,g.az=A);let E=m(_.axes[2]),R=m(_.axes[3]);h(E*Math.abs(E),R*Math.abs(R),p*3.1),g.corre=g.corre||S(10)||S(7),g.usa=g.usa||S(0),g.linterna=g.linterna||S(3),g.cinta=g.cinta||S(5),g.aguanta=g.aguanta||S(6),S(1)&&!M[1]&&(c=!c),S(9)&&!M[9]&&s.accion("pausa"),S(8)&&!M[8]&&s.accion("notas"),M=_.buttons.map((y,T)=>S(T))}return g.corre&&c&&g.az<-.3&&(c=!1,d.agacha&&d.agacha.classList.remove("on")),g.giro=n.giro,g.alza=n.alza,g}}}var rx=yn(()=>{});var fp,uc,ax=yn(()=>{fp=[["Si encontraste esto, respira. Yo tambi\xE9n entr\xE9 por una puerta que ya no est\xE1.","Lo primero que aprend\xED aqu\xED: no corras sin motivo. La alfombra guarda los pasos, y hay alguien que los junta.","\u2014 Nora, turno de noche"],["Encontr\xE9 la salida. Es una puerta verde de metal, trabada con imanes.","De arriba salen tres tubos de acero que van por el cielo, con cintas de color: roja, blanca y azul. Cada uno llega a un tablero. Si bajas los tres, la puerta se suelta."],["Hoy hice una prueba. Camin\xE9 veinte pasos y par\xE9 en seco.","Cont\xE9 veintiuno."],["No ve bien, pero la linterna se lo regala todo. A oscuras y en cuclillas me pas\xF3 a dos metros.","Los tubos se debilitan cuando anda cerca. Mira el cielo antes que el pasillo."],["Los casilleros sirven si no te vio entrar. Se queda afuera, escuchando.","Aguanta la respiraci\xF3n hasta que se aburra, y no te apures en salir."],["Baj\xE9 el primero y se apag\xF3 todo ese lado. Lleg\xF3 antes de un minuto.","Cuando bajes una palanca, ya tienes que saber hacia d\xF3nde te vas."],["Lo vi quieto contra el muro y tard\xE9 en entender que no era el muro. Creo que es eso: un pedazo de este lugar que aprendi\xF3 a caminar.","Me faltan dos palancas. Si lees esto y la puerta sigue cerrada, no llegu\xE9. B\xE1jalas por m\xED.","\u2014 N."]],uc={teclado:[["W A S D","Caminar"],["Rat\xF3n","Mirar"],["Shift","Correr"],["C","Agacharse"],["E o clic","Usar"],["F","Linterna"],["Q","Marcar el muro con cinta"],["Espacio","Contener la respiraci\xF3n, dentro de un casillero"],["Tab","Leer tus notas"],["Esc","Pausa"]],dedos:[["Izquierda","Arrastra para caminar; lejos hacia arriba, corres"],["Derecha","Arrastra para mirar"],["Botones","Usar, linterna, agacharse, contener la respiraci\xF3n y cinta"]],mando:[["Palancas","Caminar y mirar"],["A","Usar"],["B","Agacharse"],["Y","Linterna"],["RT","Correr"],["LT","Contener la respiraci\xF3n"],["RB","Cinta"]]}});function ox(s){let t=document.createElement("div");t.className="ts-ui",s.caja.appendChild(t);let e=s.ajustes,n=s.tactil;t.innerHTML=`
   <div class="ts-hud" aria-hidden="true"><i class="ts-punto"></i><div class="ts-usa" hidden><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle class="v" cx="20" cy="20" r="17" pathLength="100"/></svg><b></b><span></span></div>
     <div class="ts-aliento" hidden><i></i><span>Conteniendo la respiraci\xF3n</span></div><div class="ts-pila" hidden><i></i></div></div>
   <div class="ts-sub" aria-live="polite"></div><div class="ts-aviso" aria-live="polite"></div>
   <section class="ts-panel ts-portada"><div class="ts-col"><h1 translate="no">Trastienda</h1><p class="ts-lema">Para salir tienes que apagar la luz.</p>
     <div class="ts-carga"><i></i><span></span></div><div class="ts-bot" hidden><button class="ts-p" data-a="juega">Entrar</button><button data-a="como">C\xF3mo se juega</button><button data-a="op">Opciones</button></div>
     <p class="ts-ojo">Juego de terror: oscuridad, persecuciones y luces que parpadean. En Opciones puedes suavizarlo. Se juega mejor con aud\xEDfonos.</p></div></section>
   <section class="ts-panel ts-pausa" hidden><div class="ts-col"><h2>Pausa</h2><p class="ts-lema" data-pista></p><div class="ts-bot"><button class="ts-p" data-a="sigue">Seguir</button><button data-a="notas">Notas <span data-n></span></button><button data-a="como">C\xF3mo se juega</button><button data-a="op">Opciones</button><button data-a="portada">Salir al inicio</button></div></div></section>
   <section class="ts-panel ts-fin" hidden><div class="ts-col"><h2></h2><p class="ts-lema"></p><dl></dl><div class="ts-bot"><button class="ts-p" data-a="juega">Entrar otra vez</button><button data-a="portada">Volver al inicio</button></div></div></section>
   <section class="ts-panel ts-hoja" hidden><article class="ts-papel"><div class="ts-txt"></div><footer><button data-a="ant" aria-label="Nota anterior">\u2039</button><span></span><button data-a="sig" aria-label="Nota siguiente">\u203A</button></footer></article><button class="ts-p" data-a="cierra">Guardar la nota</button></section>
   <section class="ts-panel ts-op" hidden><div class="ts-col"><h2>Opciones</h2><div class="ts-filas"></div><div class="ts-bot"><button class="ts-p" data-a="listo">Listo</button></div></div></section>
   <section class="ts-panel ts-como" hidden><div class="ts-col"><h2>C\xF3mo se juega</h2><p>Baja las palancas de los tres tableros y vuelve a la puerta verde. Los tubos de acero del cielo unen la puerta con cada tablero. Algo camina cuando t\xFA caminas: detente a escuchar.</p><dl></dl><div class="ts-bot"><button class="ts-p" data-a="listo">Listo</button></div></div></section>
   <div class="ts-fps" translate="no" hidden></div>`;let i=E=>t.querySelector(E),r={portada:i(".ts-portada"),pausa:i(".ts-pausa"),fin:i(".ts-fin"),hoja:i(".ts-hoja"),op:i(".ts-op"),como:i(".ts-como")},a=null,o="portada",l=0,c=[],h=[],f=E=>{for(let y in r)r[y].hidden=y!==E;o=E,t.classList.toggle("abierto",!!E);let R=E&&r[E].querySelector(".ts-p:not([hidden])");R&&!n&&setTimeout(()=>R.focus({preventScroll:!0}),30)},u=[["volumen","Volumen","vol"],["sensibilidad","Velocidad al mirar","rango",.3,2.2],["calidad","Calidad de imagen","lista",[["auto","Autom\xE1tica"],["alta","Alta"],["media","Media"],["baja","Baja"]]],["tranquilo","Modo tranquilo","si","Oye y ve menos, y descansa m\xE1s"],["destellos","Luces que parpadean","si"],["movimiento","Movimiento de c\xE1mara","si"],["sustos","Sustos de golpe","si","Sin ellos, al atraparte solo se apaga todo"],["subtitulos","Subt\xEDtulos de sonidos","si","Dice qu\xE9 suena y hacia d\xF3nde"],["invertir","Mirar con el eje invertido","si"]],d=i(".ts-filas");for(let[E,R,y,T,P]of u){let C=document.createElement("label");C.className="ts-fila",C.innerHTML=`<span>${R}${y==="si"&&T?`<small>${T}</small>`:""}</span>`;let U;if(y==="vol")C.className+=" v",U=document.createElement("div"),U.setAttribute("data-volumen",""),C.appendChild(U),window.VolumenJuego&&window.VolumenJuego.control&&window.VolumenJuego.control(U);else if(y==="rango")U=document.createElement("input"),U.type="range",U.min=T,U.max=P,U.step=.05,U.value=e[E],U.oninput=()=>s.accion("ajuste",{[E]:+U.value}),C.appendChild(U);else if(y==="lista"){U=document.createElement("select");for(let[V,F]of T)U.add(new Option(F,V));U.value=e[E],U.onchange=()=>s.accion("ajuste",{[E]:U.value}),C.appendChild(U)}else U=document.createElement("input"),U.type="checkbox",U.checked=!!e[E],U.className="ts-int",U.onchange=()=>s.accion("ajuste",{[E]:U.checked}),C.appendChild(U);d.appendChild(C)}let m=()=>{let E=n?uc.dedos:s.mando()?uc.mando.concat(uc.teclado):uc.teclado;r.como.querySelector("dl").innerHTML=E.map(([R,y])=>`<dt>${R}</dt><dd>${y}</dd>`).join("")},M=()=>{let E=c[l];i(".ts-txt").innerHTML=E===void 0?"<p>Todav\xEDa no encuentras ninguna nota.</p>":fp[E].map(R=>`<p${R[0]==="\u2014"?' class="f"':""}>${R}</p>`).join(""),r.hoja.querySelector("footer").hidden=c.length<2,r.hoja.querySelector("footer span").textContent=l+1+" de "+c.length};t.addEventListener("click",E=>{let R=E.target.closest("[data-a]");if(!R)return;let y=R.dataset.a;s.toque(),y==="op"||y==="como"?(a=o,y==="como"&&m(),f(y)):y==="listo"?f(a):y==="notas"?A.notas(c,null,"pausa"):y==="ant"||y==="sig"?(l=(l+(y==="sig"?1:c.length-1))%c.length,M()):y==="cierra"?a==="pausa"?(f("pausa"),a=null):s.accion("sigue"):s.accion(y)}),addEventListener("keydown",E=>{(E.code==="Escape"||o==="hoja"&&["KeyE","Tab","KeyJ"].includes(E.code))&&(o==="hoja"?(E.preventDefault(),r.hoja.querySelector("[data-a=cierra]").click()):o==="op"||o==="como"?f(a):o==="pausa"&&!E.repeat&&s.accion("sigue"))});let p=i(".ts-usa"),g=p.querySelector(".v"),_={nota:"Leer",pila:"Tomar la pila",tablero:"Mant\xE9n para bajar la palanca",casillero:"Esconderte",puerta:"Abrir",salida:"Mant\xE9n para abrir",sale:"Salir"},S="",v=0,A={raiz:t,ve:f,actual:()=>o,carga(E,R){let y=i(".ts-carga");y.firstElementChild.style.setProperty("--p",E),y.lastElementChild.textContent=R||"",y.hidden=E>=1,r.portada.querySelector(".ts-bot").hidden=E<1,E>=1&&o==="portada"&&f("portada")},pausa(E,R){c=E,i("[data-n]").textContent=E.length?E.length+" de "+fp.length:"",i("[data-pista]").textContent=R,f("pausa")},notas(E,R,y){c=E,l=R==null?Math.max(0,E.length-1):E.indexOf(R),a=y||null,r.hoja.querySelector(".ts-p").textContent=y?"Volver":"Guardar la nota",M(),f("hoja")},fin(E,R){r.fin.querySelector("h2").textContent=E?"Saliste":"Te quedaste",r.fin.querySelector(".ts-lema").textContent=E?"Detr\xE1s de la puerta verde hay una escalera que baja.":"Ya no se distingue d\xF3nde terminas t\xFA y d\xF3nde empieza el muro.",r.fin.querySelector("dl").innerHTML=R.map(([y,T])=>`<dt>${y}</dt><dd>${T}</dd>`).join(""),f("fin")},aviso(E,R=4){let y=i(".ts-aviso");y.textContent=E,y.classList.add("on"),v=R},sub(E,R){if(!e.subtitulos)return;let y=E+R,T=h.find(C=>C.k===y);if(T){T.v=2.2;return}let P=document.createElement("p");P.textContent=`${R==="izq"?"\u2039 ":""}[${E}]${R==="der"?" \u203A":R==="atras"?" detr\xE1s de ti":""}`,i(".ts-sub").appendChild(P),h.push({k:y,e:P,v:2.4}),h.length>3&&(h[0].e.remove(),h.shift())},fps(E){let R=i(".ts-fps");R.hidden=!1,R.textContent=E},cuadro(E,R,y,T){v>0&&(v-=y)<=0&&i(".ts-aviso").classList.remove("on");for(let B=h.length-1;B>=0;B--)(h[B].v-=y)<=0&&(h[B].e.remove(),h.splice(B,1));if(t.classList.toggle("juega",T),!T)return;let P=R.mira&&!R.caido?R.mira.q:"",C=E.tab[0]+E.tab[1]+E.tab[2],U=P?_[P]:"";P==="puerta"&&(U=E.puertas[R.mira.i].ab?"Cerrar":"Abrir"),P==="salida"&&C<3&&(U=`Trabada: ${C===2?"falta 1 tablero":`faltan ${3-C} tableros`}`),U!==S&&(S=U,p.hidden=!U,p.querySelector("span").textContent=U,p.querySelector("b").textContent=n?"":s.mando()?"A":"E"),g.style.strokeDashoffset=100-100*Math.min(1,R.haz),p.classList.toggle("haz",R.haz>0);let V=i(".ts-aliento");V.hidden=!(R.dentro>=0&&(R.aguanta||R.aliento<.98)),V.firstElementChild.style.setProperty("--p",R.aliento),V.lastElementChild.textContent=R.aguanta?"Conteniendo la respiraci\xF3n":R.sinAire?"Sin aire":n?"Mant\xE9n el bot\xF3n del viento para no respirar":"Espacio para no respirar",R.dentro>=0&&!E.inq.fuera&&E.inq.cerca<9&&(V.hidden=!1);let F=i(".ts-pila");F.hidden=!R.linterna,F.style.setProperty("--p",R.bateria),F.classList.toggle("poca",R.bateria<.15)}};return A}var lx=yn(()=>{ax()});function cx(){let s=()=>{};return{listo:Promise.resolve(),despierta:s,partida:s,calla:s,evento:s,cuadro:s}}var ux=yn(()=>{});var U1=ef(()=>{vs();var vp=Ua(Pa()),Kh=Ua(Rg());Wg();Yg();Hh();Qg();ex();ix();rx();lx();ux();var _p="jg.trastienda.ajustes",bs=new URLSearchParams(location.search),Zh=document.getElementById("trastienda"),gx=document.getElementById("lienzo"),_n={sensibilidad:1,calidad:"auto",tranquilo:!1,destellos:!0,movimiento:!0,sustos:!0,subtitulos:!1,invertir:!1};try{Object.assign(_n,JSON.parse(localStorage.getItem(_p)||"{}"))}catch{}matchMedia("(prefers-reduced-motion: reduce)").matches&&!localStorage.getItem(_p)&&(_n.movimiento=!1,_n.destellos=!1);var hx=(document.currentScript&&document.currentScript.src||(document.querySelector("script[src*='trastienda.js']")||{}).src||"").split("?")[1]||"",pe="carga",te=null,fc=null,xx=null,dp=0,li=0,Da=0,pp=0,ur="alta",mp=null,fx=[],qh=0,cr=1,vi=1,ys=3,Fn=new oc({canvas:gx,antialias:!1,powerPreference:"high-performance",stencil:!1});Fn.shadowMap.enabled=!0;Fn.shadowMap.type=ms;Fn.toneMapping=An;Fn.outputColorSpace=Qi;Fn.info.autoReset=!1;var yp=new Ci;yp.background=new kt(0);var vn=new Le(68,16/9,.03,75),ze={THREE:ki,render:Fn,escena:yp,camara:vn,caja:Zh,lienzo:gx,ajustes:_n,alto:700,tactil:matchMedia("(pointer: coarse)").matches&&!matchMedia("(any-pointer: fine)").matches||bs.has("dedos"),url:s=>s+(hx?"?"+hx:""),estado:()=>pe,accion:Mp,prueba:bs.has("prueba")},dc=qg(ze),gp=nx(ze),Ze=sx(ze),qn=cx(ze);ze.mando=()=>Ze.conMando();ze.toque=()=>qn.despierta();var ye=ox(ze),xp,$h,We,Ms=[1,1,1,1],Yh=dc.U;function pc(s){ur=s;let t=s==="alta"?1.5:s==="media"?1.15:.85,e=+bs.get("dpr")||Math.min(devicePixelRatio||1,t);if(Fn.setPixelRatio(e),We){let n=s==="alta"?1536:s==="media"?1024:512;We.foco.shadow.mapSize.x!==n&&(We.foco.shadow.mapSize.set(n,n),We.foco.shadow.map&&(We.foco.shadow.map.dispose(),We.foco.shadow.map=null))}vx(!0)}function vx(s){let t=Zh.clientWidth,e=Zh.clientHeight;if(!t||!e)return;Fn.setSize(t,e,!1);let n=Fn.getDrawingBufferSize(new Ct);ze.alto=n.y,vn.aspect=t/e,vn.updateProjectionMatrix(),gp.mide(n.x,n.y,ur)}async function _x(s){let t=++dp;ye.carga(.12,"Dibujando los pasillos"),await Gh();let e=vp.default.genera(s);ye.carga(.2,"Encendiendo los tubos"),await Gh();let n=await Gg(e,r=>{t===dp&&ye.carga(.2+r*.6,"Encendiendo los tubos")});if(t!==dp){n.suelta();return}fc&&fc.suelta(),xx=n,ze.mapa=e,ye.carga(.84,"Colgando el papel mural"),await Gh(),fc=$g(ze,e,n,dc,xp),dx(s),ze.muestraInq=!0;let i=te.jug[0];i.linterna=1,te.inq.x=i.x,te.inq.z=i.z-3;for(let r=0;r<3;r++)bp(.05,0),await Gh();delete ze.muestraInq,dx(s),ye.carga(1)}var Gh=()=>new Promise(s=>setTimeout(s,0));function dx(s){te=Kh.default.crea(s,{mapa:ze.mapa,tranquilo:_n.tranquilo});let t=te.jug[0];Ze.pon(t.giro,0),We.reinicia(),Da=0,Ms.fill(1),te.usada=!1,qn.partida(ze.mapa)}async function R1(){try{ye.carga(.03,"Buscando la puerta"),pc(_n.calidad==="auto"?ze.tactil?"baja":"alta":_n.calidad),bs.get("c")&&pc(bs.get("c")),[xp]=await Promise.all([Zg(ze),dc.listo,qn.listo]),$h=await jg(ze,dc),We=await tx(ze,dc,xp),pc(ur),mp=_x(+bs.get("semilla")||Math.random()*1e9|0),await mp,pe="portada",vi=0,ye.ve("portada")}catch(s){console.error(s),ye.carga(.5,"No se pudo abrir: este navegador no permite gr\xE1ficos 3D, o fall\xF3 la descarga. Recarga la p\xE1gina.")}}function Mp(s,t){let e=te&&te.jug[0];if(s==="juega"){if(pe==="carga"||pe==="nueva")return;if(qn.despierta(),!te.usada&&!te.fin){px();return}pe="nueva",vi=1,qn.calla(!0),ye.ve("portada"),mp=_x(Math.random()*1e9|0).then(()=>px())}else if(s==="pausa"){if(pe!=="juega")return;pe="pausa",Ze.deja(),qn.calla(!0),ye.pausa(e.notas,I1())}else if(s==="sigue"){if(pe!=="pausa")return;pe="juega",ye.ve(null),Ze.toma(),qn.calla(!1)}else if(s==="notas"){if(pe!=="juega")return;pe="pausa",Ze.deja(),qn.calla(!0),ye.notas(e.notas,null)}else if(s==="mudo")window.VolumenJuego&&(VolumenJuego.silenciar(!VolumenJuego.silenciado()),ye.aviso(VolumenJuego.silenciado()?"Sin sonido (M)":"Con sonido (M)",1.6));else if(s==="portada")pe="portada",te.usada=!0,vi=0,ye.ve("portada");else if(s==="ajuste"){Object.assign(_n,t);try{localStorage.setItem(_p,JSON.stringify(_n))}catch{}t.calidad&&pc(t.calidad==="auto"?ze.tactil?"baja":"alta":t.calidad),"tranquilo"in t&&te&&(te.op.tranquilo=t.tranquilo)}}function px(){pe="juega",te.usada=!0,cr=1,vi=0,ye.ve(null),Ze.toma(),qn.calla(!1);let s=te.jug[0];Ze.pon(s.giro,-.15),ye.aviso("Busca los tres tableros. Hay un papel cerca, en el piso.",7)}function I1(){let s=te.tab[0]+te.tab[1]+te.tab[2];return s===3?"La puerta est\xE1 suelta. Su letrero verde es la \xFAnica luz fija que queda.":s?`Bajaste ${s} de 3 tableros. Sigue los tubos de acero del cielo.`:"Los tubos de acero del cielo llevan a los tres tableros."}function P1(){for(let s of te.ev)switch(qn.evento(s,te),s[0]){case"nota":pe="pausa",Ze.deja(),ye.notas(te.jug[0].notas,s[2]);break;case"pila":ye.aviso("Pila nueva en la linterna.",2.5);break;case"sinpila":ye.aviso("La linterna se agot\xF3. Busca pilas.",4);break;case"corte":{Jh[s[2]]=1e-4,We.sacude(.7);let t=te.tab.reduce((e,n)=>e+n);ye.aviso(t===3?"La puerta se solt\xF3. Busca la luz verde.":t===1?"Un tablero menos. Algo lo escuch\xF3: al\xE9jate.":"Falta uno. Al\xE9jate de aqu\xED.",5);break}case"ve":qh=1,_n.sustos&&We.sacude(.8);break;case"portazo":We.sacude(.4);break;case"atrapa":_n.sustos?We.sacude(1.4):vi=1;break;case"despierta":cr=1,vi=0,Ze.pon(te.jug[0].giro,-.5),We.reinicia(),ye.aviso(s[2]===2?"Te solt\xF3. No sabes por qu\xE9.":"Una vez m\xE1s y no despiertas.",5);break;case"ocupado":ye.aviso("Ya hay alguien adentro.",2);break;case"lejos":ye.aviso("Ac\xE9rcate a un muro para pegar la cinta.",2);break;case"cinta":te.jug[0].cintas===3&&ye.aviso("Te quedan 3 cintas.",2);break;case"fin":pe="fin",vi=1,Ze.deja(),setTimeout(()=>{if(pe!=="fin")return;let t=te.jug[0],e=Math.floor(te.t);ye.fin(s[1]==="sale",[["Tiempo",Math.floor(e/60)+" min "+e%60+" s"],["Tableros",te.tab.reduce((n,i)=>n+i)+" de 3"],["Notas",t.notas.length+" de 7"],["Veces que te atrap\xF3",String(3-t.vidas)]])},s[1]==="sale"?2200:1400);break}}var Jh=[0,0,0],Wh=s=>{let t=Math.sin(s*12.9898)*43758.5453;return t-Math.floor(t)};function L1(s){let t=_n.destellos;for(let h=0;h<3;h++)if(te.tab[h]){Jh[h]+=s;let f=Jh[h]||9;Ms[h]=f>.62?Math.max(0,Ms[h]-s*9):t?Wh(Math.floor(f*22)+h)>.45?.9:.15:1-f/.62}else Ms[h]=1,Jh[h]=0;let e=Math.floor(li*14),n=Wh(Math.floor(li*.7)+3)>.45,i=te.tab[0]+te.tab[1]+te.tab[2],r=t?n?Wh(e)>.35?1:.12:.95:.7;i===3&&(r=0),Ms[3]+=(r-Ms[3])*Math.min(1,s*45);let a=te.inq,o=a.fuera?0:a.est==="asoma"?.45:a.est==="persigue"||a.est==="atrapa"?.86:.66,l=t?.86+.24*(Wh(Math.floor(li*17)+7)-.4):1,c=Yh.uNegro.value;c.x=a.x,c.y=a.z,c.z=a.est==="persigue"?11:9,c.w+=(Math.min(.96,o*l)-c.w)*Math.min(1,s*(t?18:2)),Yh.uSec.value.set(...Ms),Yh.uInq.value.set(a.x,a.z,a.fuera?0:1,0)}function bp(s,t){let e=te.jug[0];if(li+=s,L1(s),fc.cuadro(te,li,s,vn.position),We.cuadro(te,e,t,s,li,Ze.mira,_n,$h),$h.cuadro(te,t,s,li,vn.position),pe==="portada"){let o=e.giro+Math.sin(li*.13)*.35;vn.rotation.set(-.02+Math.sin(li*.21)*.02,o,0,"YXZ"),We.mano.visible=!1,vn.updateMatrixWorld()}let n=0;{let o=Yh.uNegro.value,l=Math.hypot(vn.position.x-o.x,vn.position.z-o.y),c=Math.max(0,Math.min(1,(o.z-l)/(o.z*.8)));n=1-o.w*c*c*(3-2*c)}let i=0;{let o=pe==="portada"?vn.rotation.y:Ze.mira.giro,l=-Math.sin(o),c=-Math.cos(o),h=vn.position.x,f=vn.position.z,u=Math.min(3,vp.default.rayo(ze.mapa.s,h,f,l,c,3)-.15);for(let[d,m,M]of[[0,.2,0],[.4,.2,0],[.8,.2,0],[.6,.2,.5],[.6,.2,-.5]])i+=m*xx.en(h+(l-c*M)*u*d,f+(c+l*M)*u*d,Ms)}i=i*n+We.s.on*.2,meta=Math.min(15,2.5/Math.pow(i+.05,.62)),ys+=(meta-ys)*(1-Math.exp(-s/(meta>ys?2.6:.35))),(!isFinite(ys)||s===0)&&(ys=meta),cr+=(vi-cr)*(1-Math.exp(-s/(vi>cr?.35:.9)));let r=te.dir.tension;qh=Math.max(0,qh-s*.8);let a=gp.u;a.ex.value=ys,a.T.value=li%100,a.alr.value=Math.min(1,r*.8+qh*.5)*(_n.movimiento?1:.5),a.grano.value=.024+Math.min(.045,Math.max(0,ys-2)*.005),a.rend.value=e.dentro>=0?1:0,a.mir.value.set(We.s.dentroX||0,-(We.s.dentroY||0)),a.neg.value=Math.min(1,cr+(e.caido>0&&e.caido<.7?1-e.caido/.7:0)),a.rojo.value=e.caido>0?Math.min(.7,(2.7-e.caido)*.5):0,Fn.info.reset(),gp.pinta(yp,vn)}function yx(s,t){for(let e=0;e<s;e++){let n=te.jug[0],i=te.inq;if(n.xa=n.x,n.za=n.z,i.xa=i.x,i.za=i.z,Kh.default.paso(te,[t]),Math.hypot(n.x-n.xa,n.z-n.za)>.5&&(n.xa=n.x,n.za=n.z),Math.hypot(i.x-i.xa,i.z-i.za)>.5&&(i.xa=i.x,i.za=i.z),P1(),pe!=="juega")break}}var hc=0,Xh=0,mx=0,N1=bs.has("fps")||!!window.TRASTIENDA_SUELTA;function Mx(s){if(requestAnimationFrame(Mx),D1.para||!te||!fc){pp=s;return}let t=(s-pp)/1e3,e=Math.min(.1,t||.016);if(pp=s,!(pe==="carga"||pe==="nueva")){if(pe==="juega"){let n=Ze.lee(e);Da=Math.min(Da+e,.12);let i=Math.floor(Da*60+1e-6);Da-=i/60,yx(i,n)}if(!(pe==="pausa"&&ye.actual()!=="hoja"&&fx.quieto)&&(fx.quieto=pe==="pausa",document.documentElement.classList.toggle("ts-jugando",pe==="juega"),Ze.tac&&Ze.tac.classList.toggle("on",pe==="juega"),bp(e,Math.min(1,Da*60)),qn.cuadro(te,te.jug[0],e,li,vn),ye.cuadro(te,te.jug[0],e,pe==="juega"),pe==="juega"&&t<.5&&(hc++,Xh+=t,N1&&s-mx>1e3&&(mx=s,ye.fps(Math.round(hc/Xh)+" cuadros/s \xB7 "+ur)),hc>=150))){let n=Xh/hc;_n.calidad==="auto"&&!bs.get("c")&&n>.0225&&ur!=="baja"&&pc(ur==="alta"?"media":"baja"),hc=Xh=0}}}var D1=window.__trastienda={para:!1,get est(){return te},get estado(){return pe},get calidad(){return ur},ctl:Ze,ui:ye,son:qn,Motor:Kh.default,render:Fn,ctx:ze,accion:Mp,get vista(){return We},get criatura(){return $h},camara:vn,avanza(s,t={},e=1/60){for(let n=0;n<s&&pe==="juega";n++)yx(1,typeof t=="function"?t(te):{giro:Ze.mira.giro,alza:Ze.mira.alza,...t});return this.pinta(e*Math.min(s,6)),{t:te.t,dib:Fn.info.render.calls,tri:Fn.info.render.triangles}},pinta(s=0){ys=NaN,bp(s||.016,1),ye.cuadro(te,te.jug[0],.016,pe==="juega")},pon(s,t,e,n){let i=te.jug[0];i.x=i.xa=s,i.z=i.za=t,i.dist=null,Ze.pon(e,n||0),We.reinicia()},sinNegro(){cr=vi=0}};new ResizeObserver(()=>vx()).observe(Zh);document.addEventListener("visibilitychange",()=>{document.hidden&&pe==="juega"&&Mp("pausa")});requestAnimationFrame(Mx);R1()});U1();})();
