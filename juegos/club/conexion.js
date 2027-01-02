/* Comunicación con la sección Juegos; no contiene credenciales ni Firebase. */
(() => {
  const embebido=window.parent!==window;
  if(embebido)document.documentElement.classList.add('club-integrado');
  /* `html.club-cel`: dentro de Juegos y en un teléfono (de pie o acostado). La
     página le da al marco todo el alto bajo una barra fina (juegos/celular.css),
     así que aquí `innerHeight` es de verdad lo que se ve, y cada juego se
     acomoda a él con reglas `html.club-cel` (conexion.css y la suya). */
  const telefono=()=>{const m=w=>w.matchMedia('(pointer:coarse)').matches&&Math.min(w.innerWidth,w.innerHeight)<=600;try{return m(window.top);}catch(e){return m(window);}};
  const ponCel=()=>document.documentElement.classList.toggle('club-cel',embebido&&telefono());
  ponCel();addEventListener('resize',ponCel);
  const cuenta=new URLSearchParams(location.search).get('cuenta')||'local';
  // Modo invitado (el salón sin sesión): se juega igual, pero la tabla no
  // se lee ni se escribe; el panel lo dice y no ofrece «reintentar».
  const invitado=new URLSearchParams(location.search).get('invitado')==='1';
  const AVISO_INVITADO='Modo invitado: esta partida no se guarda ni entra en la clasificación. Inicia sesión en Juegos para competir.';
  // Recién se inició sesión en esta pestaña después de jugar como invitado
  // (solo los juegos destacados del salón): el juego puede adoptar lo que
  // dejó con la cuenta «invitado» (Club.deInvitado).
  const deinvitado=embebido&&!invitado&&cuenta!=='invitado'&&new URLSearchParams(location.search).get('deinvitado')==='1';
  let categoria='',lista,estado,propio,alPartida=null,quiere=false,quiereOp=null,admin=false;
  /* El fantasma (Metro Rush, modos «Fantasma»): la mejor carrera de una tabla
     con su prueba, que pide el juego y lee la página (el juego no toca
     Firebase). Varias esperas por categoría, por si se pide dos veces. */
  const alFantasma=new Map(),alPropia=new Map(),alEscrita=new Map();let escrituras=0;
  const enviar=d=>{if(embebido)parent.postMessage({canal:'club-child',...d},location.origin);};
  /* `result(dato, prueba)`: la prueba es lo que el verificador de cada juego
     necesita para rehacer la partida (docs/antitrampas.md). Si la página
     la rechaza, llega un `rechazo` y se avisa con el evento `club-rechazo`. */
  window.Club=Object.freeze({
    storageKey:key=>key+'.cuenta.'+cuenta,
    /* `deInvitado(key)`: lo que el juego guardó en `key` jugando como
       invitado en esta pestaña, como texto (o null), y se borra, para que
       se adopte una sola vez. Solo después de iniciar sesión desde ahí. */
    deInvitado(key){if(!deinvitado)return null;const k=key+'.cuenta.invitado';try{const v=localStorage.getItem(k);if(v!==null)localStorage.removeItem(k);return v;}catch(e){return null;}},
    category(key){categoria=key;enviar({tipo:'categoria',categoria:key});if(lista)lista.replaceChildren();if(estado)estado.textContent=invitado?AVISO_INVITADO:key==='zen'?'Zen es libre: conserva tu récord local, sin clasificación competitiva.':'Clasificación por modalidad · cargando…';},
    result(dato,prueba){const {prueba:p0,...resto}=dato||{};enviar({tipo:'resultado',...resto,partida:crypto.randomUUID(),prueba:prueba===undefined?p0:prueba});},
    /* La partida a medias, en la cuenta (solo dentro de Juegos). Con `op`
       ({at, w, base, forzar, listo}) la escritura es condicionada: solo se
       hace si en la nube sigue la versión `base` ({at, w}) o una firmada con
       `w`; `listo({ok, dato, error})` dice si se escribió y, si no, qué hay. */
    guardarPartida(texto,op){
      if(!op){enviar({tipo:'partida-guardar',d:texto||null,at:Date.now()});return;}
      const id=++escrituras;if(typeof op.listo==='function'){if(embebido)alEscrita.set(id,op.listo);else{op.listo({error:true});return;}}
      enviar({tipo:'partida-guardar',cond:true,id,d:texto||null,at:Number.isFinite(op.at)?op.at:Date.now(),w:op.w||'',base:op.base||null,forzar:!!op.forzar});},
    // cb(dato, error): error = true si la lectura falló (dato null no quiere decir «no hay nada»).
    pedirPartida(cb){if(!embebido){cb(null);return;}alPartida=cb;enviar({tipo:'partida-pedir'});},
    /* `pedirFantasma(cat, cb)`: cb(dato, motivo). dato = {nombre, puntos,
       tiempo, yo, d (la prueba como texto)} o null; motivo dice por qué no
       hay: 'fuera' (no está dentro de Juegos), 'invitado', 'vacia' (nadie
       corrió aún esa tabla), 'error' o lo que diga la página. */
    pedirFantasma(cat,cb){if(!embebido){cb(null,'fuera');return;}if(invitado){cb(null,'invitado');return;}
      if(!alFantasma.has(cat))alFantasma.set(cat,[]);alFantasma.get(cat).push(cb);enviar({tipo:'fantasma-pedir',categoria:cat});},
    /* `pedirPruebaPropia(cat, cb)`: cb(texto) con la prueba guardada junto a
       tu fila de esa tabla ('' si no hay, null si falló o no hay cuenta). */
    pedirPruebaPropia(cat,cb){if(!embebido||invitado){cb(null);return;}alPropia.set(cat,cb);enviar({tipo:'prueba-propia-pedir',categoria:cat});},
    /* Pantalla completa en celular mientras se juega (CLAUDE.md, «Modo
       celular»): solo en pantallas táctiles de 600 px o menos, medidas en la
       ventana de arriba, porque el iframe mide lo que la página le dio.
       `{apaisado:true}`: el juego también sabe ponerse con el teléfono
       tumbado (Tetris); los demás solo de pie. */
    celular(op){const m=w=>matchMedia('(pointer:coarse)').matches&&Math.min(w.innerWidth,w.innerHeight)<=600&&(w.innerHeight>w.innerWidth||!!(op&&op.apaisado));try{return m(window.top);}catch(e){return m(window);}},
    /* `logro(id)`: un logro que el juego detecta en vivo (Metro Rush,
       «Cazafantasmas»). La página lo anota en la cuenta; el juego no toca Firebase. */
    logro(id){if(embebido&&!invitado&&typeof id==='string')enviar({tipo:'logro',id});},
    /* `esAdmin()`: si la cuenta es administradora de Juegos (lo manda la página
       al cargar el marco; false fuera de Juegos o mientras no se sabe). Solo
       abre contenido en pruebas que no guarda nada (PRO DEFENDER, reinos 6–10):
       no es una barrera de seguridad. Al saberse sale `club-admin`. */
    esAdmin(){return admin;},
    /* `pleno(on)`: la pantalla completa común (abajo). Sin argumento, dice si está puesta. */
    pleno(on){if(on!==undefined)ponPleno(on);return pleno;},
    inmersivo(on,op){quiere=!!on;if(op)quiereOp=op;const v=quiere&&window.Club.celular(quiereOp);
      for(const el of document.querySelectorAll('.i18n-flota'))el.style.visibility=v?'hidden':'';
      if(document.documentElement.classList.contains('club-inm')===v)return v;document.documentElement.classList.toggle('club-inm',v);enviar({tipo:'inmersivo',v});return v;}
  });
  /* Pantalla completa común (CLAUDE.md, «Pantalla completa común»): el ⛶ que
     pone esta hoja en los juegos que no traen uno propio. Pide la API de
     pantalla completa para el documento del marco (el iframe tiene
     allow=fullscreen) y, además, avisa a la página para que el marco ocupe la
     ventana entera sin la cabecera del sitio: en el iPhone, sin API para un
     elemento, eso es toda la pantalla completa. Dentro, `html.club-pleno`
     esconde la clasificación lateral y escala el juego con `zoom` hasta que
     su alto sea el de la ventana (crece en un monitor grande, achica con el
     celular apaisado), como el ajuste de las salas
     (colabtex/src/juegos/ajuste-pantalla.js). */
  const PLENO_PROPIO=/\/(tetris|metrorush|protiles|prodefender|snake|tulones|boxhead|hero|eclipse|tenis|filo)\//;
  let pleno=false,plenoApi=false,plenoBtn=null,zPropio=false,zMotor=null;
  const pantallaApi=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
  const zShell=()=>document.querySelector('.site-shell,.shell');
  /* El motor del ajuste (../ajuste.js, el mismo de las salas) se carga aparte, junto a esta hoja. */
  if(embebido&&!PLENO_PROPIO.test(location.pathname)&&!window.AjustePantalla){try{const yo=document.currentScript&&document.currentScript.src;if(yo){const sc=document.createElement('script');sc.src=new URL('ajuste.js'+(new URL(yo).search||''),yo).href;document.head.appendChild(sc);}}catch(e){}}
  /* Lo que sobra bajo el juego: el borde de abajo de su caja, no scrollHeight (que nunca baja del alto de la ventana). */
  const zSobra=()=>{const sh=zShell();if(!sh)return 0;const d=document.documentElement,abajo=sh.getBoundingClientRect().bottom+scrollY;return Math.min(innerHeight-abajo,d.scrollHeight>innerHeight?innerHeight-d.scrollHeight:Infinity);};
  function zCrea(){if(zMotor||!window.AjustePantalla)return zMotor;const A=window.AjustePantalla;
    zMotor=A.crear({medir:()=>({s:zSobra(),h:(zShell()||document.body).getBoundingClientRect().height}),
      aplicar(modo,x){const sh=zShell();if(!sh)return;sh.style.zoom=modo==='zoom'&&Math.abs(x-1)>=.005?String(x):'';sh.style.maxWidth=modo==='ancho'?x+'px':'';},
      limites:()=>({zMax:A.zoomMaximo(innerWidth),anchoLleno:innerWidth,anchoMin:A.anchoMinimo(innerWidth)}),
      avisa(){zPropio=true;dispatchEvent(new Event('resize'));zPropio=false;}});return zMotor;}
  /* Un juego que se mide solo en pantalla completa pone <html data-pleno-ajuste="no"> (FANAL). */
  function zAjusta(){const m=zCrea();if(!m)return;if(pleno&&document.documentElement.dataset.plenoAjuste!=='no')m.empieza();else m.para();}
  function pintaPleno(){if(!plenoBtn)return;plenoBtn.textContent=pleno?'✕':'⛶';plenoBtn.title=pleno?'Salir de la pantalla completa (Esc)':'Pantalla completa';plenoBtn.setAttribute('aria-pressed',String(pleno));}
  function ponPleno(on){on=!!on;if(on===pleno)return;pleno=on;
    document.documentElement.classList.toggle('club-pleno',on);enviar({tipo:'pleno',v:on});
    if(on){const el=document.documentElement,pide=el.requestFullscreen||el.webkitRequestFullscreen;
      if(pide&&!pantallaApi()){try{const r=pide.call(el,{navigationUI:'hide'});if(r&&r.then)r.then(()=>{plenoApi=true;},()=>{});else plenoApi=true;}catch(e){}}}
    else{const sal=document.exitFullscreen||document.webkitExitFullscreen;if(pantallaApi()&&sal){try{const r=sal.call(document);if(r&&r.catch)r.catch(()=>{});}catch(e){}}plenoApi=false;}
    pintaPleno();zAjusta();}
  const alCambiarApi=()=>{if(plenoApi&&!pantallaApi())ponPleno(false);};
  document.addEventListener('fullscreenchange',alCambiarApi);document.addEventListener('webkitfullscreenchange',alCambiarApi);
  /* Sin la API (iPhone) Esc no existe; con teclado, Esc sale. La API ya sale sola con Esc. */
  document.addEventListener('keydown',e=>{if(pleno&&!plenoApi&&e.key==='Escape')ponPleno(false);});
  addEventListener('resize',()=>{if(pleno&&!zPropio)zAjusta();});
  /* Girar el teléfono a horizontal sale del modo; volver a vertical lo recupera. */
  addEventListener('resize',()=>{if(quiere)window.Club.inmersivo(true);});
  document.addEventListener('DOMContentLoaded',()=>{
    const shell=document.querySelector('.site-shell,.shell');
    const volver=document.createElement('a');volver.textContent='← Volver a Juegos';volver.href='../../../juegos.html';volver.className='club-volver';
    volver.onclick=e=>{if(embebido){e.preventDefault();enviar({tipo:'volver'});}};shell.prepend(volver);
    const panel=document.createElement('section');panel.className='club-ranking';
    panel.innerHTML='<h2>Clasificación de este modo</h2><p class="club-propio"></p><ol></ol><p role="status" aria-live="polite"></p><button type="button">Reintentar sincronización</button>';
    const lateral=embebido?shell.querySelector(':is(.game-layout,.layout)>aside'):null;
    (lateral||shell).appendChild(panel);lista=panel.querySelector('ol');estado=panel.querySelector('[role=status]');propio=panel.querySelector('.club-propio');/* «Reintentar»: la página vuelve a subir lo pendiente y el juego se entera
       (`club-reintentar`), por si tiene algo que la tabla todavía no conoce
       (Atasco vuelve a mandar sus estrellas y su progreso). */
    panel.querySelector('button').onclick=()=>{if(!embebido||invitado)return;estado.textContent='Sincronizando…';enviar({tipo:'reintentar'});window.dispatchEvent(new CustomEvent('club-reintentar',{detail:{categoria}}));};
    if(invitado){panel.classList.add('club-invitado');panel.querySelector('button').hidden=true;}
    if(!embebido){estado.textContent='Abre este juego desde Juegos para sincronizar tu clasificación con tu cuenta.';}else window.Club.category(categoria);
    if(embebido){const sonido=document.getElementById('sound-button');if(sonido)shell.querySelector('.scorebar')?.appendChild(sonido);}
    // Volumen y silencio (../../audio/volumen.js): si el juego no le dio un sitio, junto al marcador o flotando en una esquina.
    if(window.VolumenJuego&&!document.querySelector('.vj-ctl')){const barra=shell.querySelector('.scorebar');if(barra)VolumenJuego.control(barra);else{const f=document.createElement('div');f.className='club-vol-flota';document.body.appendChild(f);VolumenJuego.control(f);}}
    /* El ⛶ común: junto al marcador o en la esquina de arriba. tabindex -1 y sin
       foco al pulsar: sortEm usa Espacio y un botón enfocado lo convertía en ⛶. */
    if(embebido&&!PLENO_PROPIO.test(location.pathname)){
      plenoBtn=document.createElement('button');plenoBtn.type='button';plenoBtn.className='club-pleno-btn';plenoBtn.tabIndex=-1;
      plenoBtn.addEventListener('mousedown',e=>e.preventDefault());plenoBtn.onclick=()=>{ponPleno(!pleno);plenoBtn.blur();};pintaPleno();
      const barra=shell.querySelector('.scorebar');if(barra)barra.appendChild(plenoBtn);else{plenoBtn.classList.add('club-pleno-flota');document.body.appendChild(plenoBtn);}}
    /* El juego cambió de alto (otra pantalla, un menú): se vuelve a escalar. */
    if(window.ResizeObserver){let t=0;new ResizeObserver(()=>{if(!pleno)return;clearTimeout(t);t=setTimeout(()=>{const m=zCrea();if(m&&pleno&&!m.ocupado()&&document.documentElement.dataset.plenoAjuste!=='no')m.corrige();},200);}).observe(shell);}
    let alto=0;const medir=()=>{const nuevo=Math.ceil(shell.getBoundingClientRect().bottom+32);if(nuevo!==alto){alto=nuevo;enviar({tipo:'alto',alto});}};
    new ResizeObserver(medir).observe(shell);medir();
  });
  window.addEventListener('message',e=>{
    if(!embebido||e.source!==parent||e.origin!==location.origin||e.data?.canal!=='club-parent')return;
    const d=e.data;
    if(d.tipo==='admin'){admin=!!d.admin;window.dispatchEvent(new CustomEvent('club-admin',{detail:{admin}}));return;}
    if(d.tipo==='tema'){document.documentElement.dataset.tema=d.oscuro?'oscuro':'claro';return;}
    if(d.tipo==='partida-escrita'){const f=alEscrita.get(d.id);alEscrita.delete(d.id);if(f)f({ok:!!d.ok,dato:d.dato||null,error:!!d.error});return;}
    if(d.tipo==='partida'){const f=alPartida;alPartida=null;if(f)f(d.error?null:d.dato||null,!!d.error);return;}
    if(d.tipo==='fantasma'){const l=alFantasma.get(d.categoria)||[];alFantasma.delete(d.categoria);for(const f of l)f(d.error?null:d.dato||null,d.error?'error':d.motivo||(d.dato?'':'vacia'));
      // nadie lo pidió: la página lo manda porque cambió el n.º 1 de la tabla (alguien batió el récord)
      if(!l.length&&!d.error)window.dispatchEvent(new CustomEvent('club-fantasma',{detail:{categoria:d.categoria,dato:d.dato||null,motivo:d.motivo||(d.dato?'':'vacia')}}));return;}
    if(d.tipo==='prueba-propia'){const f=alPropia.get(d.categoria);alPropia.delete(d.categoria);if(f)f(d.error?null:typeof d.d==='string'?d.d:'');return;}
    if(d.tipo==='rechazo'){window.dispatchEvent(new CustomEvent('club-rechazo',{detail:{categoria:d.categoria,partida:d.partida,motivo:d.motivo}}));if(d.categoria===categoria&&estado)estado.textContent='Esta partida no se guardó: '+d.motivo;return;}
    if(d.categoria!==categoria)return;
    if(d.tipo==='estado'&&estado){estado.textContent=d.texto;return;}
    if(d.tipo!=='ranking'||!lista)return;
    lista.replaceChildren();const racha=/^club-(sopa|electro|integral|sudoku)-racha$/.test(categoria),minas=!racha&&(categoria.startsWith('club-minas-')||categoria.startsWith('club-sortem-')||categoria.startsWith('club-sopa-')||/^club-sudoku-(facil|medio|dificil|experto)$/.test(categoria)||/^club-tetris-(sprint|bots-(facil|medio|dificil))$/.test(categoria));
    const estrellas=categoria==='club-atasco-estrellas'||categoria==='club-ajedrez-puzles',reloj=/^club-ajedrez-bot[1-4]$/.test(categoria),metros=/^club-(metrorush-(city)?distancia|filo-sinfin)$/.test(categoria),jornada=categoria==='club-fanal-jornadas',ronda=categoria.startsWith('club-prodefender-'),nivel=categoria.startsWith('club-boxhead-');
    const elo=categoria==='club-tetris-elo';const filo=/^club-filo-(?!sinfin)/.test(categoria),seg=t=>{const c=Math.floor(t/10+1e-6);return Math.floor(c/6000)+':'+String(Math.floor(c/100)%60).padStart(2,'0')+','+String(c%100).padStart(2,'0');};
    const marca=f=>categoria.startsWith('club-eclipse-')?f.puntos+' bajas':filo?seg(f.tiempo):elo?f.puntos+' ELO · '+f.tiempo+(f.tiempo===1?' partida':' partidas'):reloj?Math.floor(f.tiempo/60000)+':'+String(Math.floor(f.tiempo/1000)%60).padStart(2,'0')+'.'+String(Math.floor(f.tiempo/100)%10)+' de pensar':minas?(f.tiempo/1000).toFixed(2)+' s':racha?f.puntos+(f.puntos===1?' día':' días'):estrellas?f.puntos+' ★':metros?f.puntos+' m':jornada?'jornada '+f.puntos:ronda?'ronda '+f.puntos:nivel?'ronda '+f.puntos+(f.con?' 👥':''):f.puntos+' puntos';
    for(const f of d.filas||[]){const li=document.createElement('li');li.textContent=(f.nombre||'Jugador')+(f.yo?' (tú)':'')+' · '+marca(f);lista.appendChild(li);}
    estado.textContent=d.error?'No se pudo cargar el ranking en línea. Tu récord local se conserva.':d.filas?.length?(elo?'El ELO de todos, suba o baje: se actualiza en cada batalla.':'Cada modalidad tiene su propia clasificación.'):'Todavía no hay récords. ¡Estrena esta clasificación!';
    propio.textContent=d.propio?(elo?'Tu ELO en la nube: ':'Tu récord en la nube: ')+marca(d.propio):'';
    if(d.propio)window.dispatchEvent(new CustomEvent('club-record',{detail:{categoria, ...d.propio}}));
    /* `club-tabla`: lo que la tabla sabe de esta cuenta, también cuando no
       tiene fila (`propio` null). `club-record` solo sale con fila, y un
       juego que tiene que ponerse al día con la tabla (Atasco) nunca se
       enteraba de que ahí no había nada suyo. Con error no se sabe: no sale. */
    if(!d.error)window.dispatchEvent(new CustomEvent('club-tabla',{detail:{categoria,propio:d.propio||null}}));
  });
})();
