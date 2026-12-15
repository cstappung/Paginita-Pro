const {chromium,devices}=require('playwright');
const O='/tmp/topocap/';require('fs').mkdirSync(O,{recursive:true});
async function corre(b,pref,opt,seed){
 const pg=await b.newPage(opt);
 await pg.goto('http://localhost:8790/index.html?n=7&s='+seed);
 await pg.waitForTimeout(700);await pg.screenshot({path:O+pref+'0-reparto.png'});
 await pg.waitForFunction(()=>H.est.etapa==='juego',null,{timeout:30000});
 await pg.waitForTimeout(600);await pg.screenshot({path:O+pref+'1-intro.png'});
 await pg.waitForTimeout(3800);await pg.screenshot({path:O+pref+'2-comedor.png'});
 await pg.click('.jg-tp2-escena',{position:{x:5,y:200}}).catch(()=>{});
 await pg.keyboard.press('m');await pg.waitForTimeout(300);await pg.screenshot({path:O+pref+'3-mapa.png'});await pg.keyboard.press('m');
 // caminar al norte por el pasillo del Comedor al Laboratorio (planta nueva)
 await pg.evaluate(()=>{__yo.x=28*32;__yo.y=13.6*32;});
 await pg.keyboard.down('w');await pg.waitForTimeout(900);await pg.keyboard.up('w');await pg.waitForTimeout(200);
 await pg.screenshot({path:O+pref+'4-laboratorio.png'});
 // estación
 await pg.evaluate(()=>{const e=TP_MAPA.estaciones[3];__yo.x=e.x*32;__yo.y=(e.y+1.2)*32;});
 await pg.waitForTimeout(300);await pg.screenshot({path:O+pref+'5-estacion.png'});
 await pg.keyboard.press('e');await pg.waitForTimeout(500);await pg.screenshot({path:O+pref+'6-tarea.png'});
 await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
 // sabotaje de luces
 await pg.evaluate(()=>{window.SAB='luces';});
 await pg.waitForFunction(()=>!!H.est.sabotaje,null,{timeout:40000}).catch(()=>{});
 await pg.evaluate(()=>{window.SAB='';__yo.x=8*32;__yo.y=19*32;});
 await pg.waitForTimeout(600);await pg.screenshot({path:O+pref+'7-apagon.png'});
 // reunión
 await pg.evaluate(()=>H.mete({t:'reunion',uid:'b'}));await pg.waitForTimeout(800);await pg.screenshot({path:O+pref+'8-reunion.png'});
 await pg.close();
}
(async()=>{const b=await chromium.launch();
 await corre(b,'pc-',{viewport:{width:1366,height:820}},5);
 await corre(b,'cel-',{...devices['iPhone 13']},5);
 await corre(b,'pc-topo-',{viewport:{width:1366,height:820}},4);
 await b.close();})();
