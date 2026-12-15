export const senalMalla=()=>({});export const borraYemasVivo=()=>{};
/* Chat de la sala en memoria (la reunión lo usa): window.CHAT y window.H_CHAT(uid,nombre,t). */
const chatCb=new Set();const chat=globalThis.CHAT=[];
export const watchChat=(pid,cb)=>{chatCb.add(cb);cb(chat.slice());return()=>chatCb.delete(cb);};
export const mandaChat=(pid,q,t)=>{chat.push({id:'m'+chat.length,uid:q.uid,nombre:q.nombre,t,at:Date.now()});for(const c of chatCb)c(chat.slice());return Promise.resolve(true);};
globalThis.H_CHAT=(uid,nombre,t)=>mandaChat('',{uid,nombre},t);
export const senalVoz=()=>({});
