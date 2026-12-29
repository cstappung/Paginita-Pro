/* Los estilos de PRO TAPAGOL. Van en el módulo y no en juegos.html
   porque los usan dos páginas: la sala y la práctica (`juegos/tapitas/`). */
/* Las letras van con el juego (Paytone One y Rubik, licencia OFL, recortadas a
   las latinas): pedidas a otro sitio a veces no llegaban y los títulos salían
   en Arial. `#B#` es la carpeta, que cambia según la página que las pida. */
const CSS = `
@font-face{font-family:'Tapitas Titulo';src:url(#B#titulo.woff2) format('woff2');font-display:block}
@font-face{font-family:'Tapitas Texto';src:url(#B#texto.woff2) format('woff2');font-weight:400 800;font-display:swap}
/* Los letreros van en dos capas: abajo el texto con un trazo grueso y redondo,
   y encima (::after, copia de data-t) el mismo texto con el degradé. Hecho
   con sombras el borde salía escalonado y tapaba los huecos de las letras.
   La copia la mantiene al día tpLetra(), también si la página se traduce. */
.tp-letra{position:relative;padding:.12em .08em;letter-spacing:.01em;--k:#0d2417;color:var(--k);-webkit-text-fill-color:var(--k);-webkit-text-stroke:.115em var(--k);stroke-linejoin:round;text-shadow:0 .055em 0 var(--k),0 .09em .1em #0007}
.tp-letra::after{content:attr(data-t);content:attr(data-t) / "";position:absolute;inset:0;padding:inherit;background:linear-gradient(#fff3b0 16%,#ffd53a 46%,#ffb814 84%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:0;text-shadow:none}
.tp-letra.blanca::after{background-image:linear-gradient(#fff 40%,#d5e8da)}
.jg-tp{--z:1;--tp-v:#1a7a3c;--tp-sup:#fff;--tp-sup2:#f1f5ef;--tp-bor:#d9e2d6;--tp-tx:#1d2b22;--tp-tx2:#566459;position:relative;max-width:2300px;margin:0 auto;color:var(--tp-tx);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--tp-tit:'Tapitas Titulo','Trebuchet MS',system-ui,sans-serif;--tp-txt:'Tapitas Texto',system-ui,-apple-system,'Segoe UI',sans-serif;font-family:var(--tp-txt)}
html[data-tema=oscuro] .jg-tp{--tp-v:#3fbf6d;--tp-sup:#1b211d;--tp-sup2:#252d27;--tp-bor:#ffffff1f;--tp-tx:#edf4ee;--tp-tx2:#b9c7bd}
.jg-tp *{box-sizing:border-box}
.jg-tp button:not(.tp-prim){font-family:inherit}
.jg-tp button{color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.jg-tp :focus-visible{outline:3px solid #ffb31a;outline-offset:2px}.jg-tp input:focus-visible{outline:none}
.jg-tp.juego{touch-action:pan-y}
body.llena .jg-tp,html.jg-inm .jg-tp{max-width:none}
.jg-tp [hidden]{display:none!important}
.tp-hud,.tp-pie{position:relative;z-index:2}
.tp-seg:empty{display:none}.tp-est{text-wrap:balance}
/* Una franja oscura detrás: las letras caían sobre las tapas. */
.tp-cartel.mal::before{content:"";position:absolute;left:50%;width:min(100%,var(--cw,100%));top:50%;height:calc(var(--cv,5px)*24);translate:-50% -50%;background:linear-gradient(90deg,#06100a00,#06100acc 18%,#06100acc 82%,#06100a00)}.tp-cartel.mal b{white-space:nowrap;font-size:clamp(34px,calc(var(--cv,5px)*11),140px);rotate:none}.tp-cartel.mal>*{animation-name:tpCae}@keyframes tpCae{from{transform:translateY(-30px);opacity:0}}
.tp-hud{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:stretch;margin:0 auto 8px;max-width:var(--tp-ancho,none)}
.tp-eq{display:flex;align-items:center;gap:10px;min-width:0;padding:6px 12px 9px;border-radius:14px;background:var(--tp-sup);border:2px solid var(--tp-bor);position:relative;overflow:hidden;transition:border-color .2s,background .2s}
.tp-eq.rival{flex-direction:row-reverse;text-align:right}
.tp-eq.tiro{border-color:color-mix(in srgb,var(--tp-v) 45%,var(--tp-bor))}
.tp-eq.toca{animation:tpToca .45s cubic-bezier(.2,1.6,.4,1)}@keyframes tpToca{40%{transform:scale(1.03)}}
.tp-eq.toca{border-color:var(--tp-v);background:color-mix(in srgb,var(--tp-v) 14%,var(--tp-sup))}
.tp-eq canvas{flex:none;width:42px;height:42px}
.tp-eq>div{min-width:0;flex:1}
.tp-eq b{display:block;font-size:17px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-eq b span{opacity:.62;font-weight:500}.tp-eq b .le{opacity:1;font-weight:700}
.tp-parejas{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;width:min(620px,100%);margin:0 auto}.tp-parejas>div{padding:9px 8px;border-radius:12px;background:var(--tp-sup2);border:2px solid var(--tp-bor);text-align:center;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis}.tp-parejas .mia{border-color:var(--tp-v)}.tp-parejas i{font-style:normal;opacity:.5;margin:0 6px}.tp-parejas small{display:block;font-size:13px;font-weight:500;color:var(--tp-tx2)}.tp-parejas em{font:400 20px/1 var(--tp-tit)}
.tp-eq small{display:block;font-size:12.5px;color:var(--tp-tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-seg{flex:none;min-width:30px;font:400 20px/1 var(--tp-tit);font-variant-numeric:tabular-nums;text-align:center;visibility:hidden}
.tp-eq.toca .tp-seg.con{visibility:visible}
.tp-eq:not(.toca) .tp-rel{display:none}
.tp-rel{position:absolute;left:0;right:0;bottom:0;height:5px;background:var(--tp-v);transform-origin:left;transform:scaleX(0)}
.rival .tp-rel{transform-origin:right}
.tp-eq.apura{border-color:#e0392b}.tp-eq.apura .tp-rel{background:#e0392b}.tp-eq.apura .tp-seg{color:#d32f22;animation:tpLate .5s infinite alternate}
html[data-tema=oscuro] .tp-eq.apura .tp-seg{color:#ff8478}
@keyframes tpLate{to{transform:scale(1.18)}}
.tp-marc{display:grid;grid-template-columns:auto auto auto;align-items:center;justify-items:center;align-content:center;gap:0 8px;padding:4px 16px;border-radius:14px;background:#15251b;color:#fff;font-family:var(--tp-tit)}
.tp-marc b{font-variant-numeric:tabular-nums;font-size:40px;line-height:1;font-weight:400;min-width:24px;text-align:center}
.tp-marc b.sube{animation:tpSube .6s cubic-bezier(.2,1.8,.4,1)}
@keyframes tpSube{0%{transform:scale(1)}40%{transform:scale(1.7);color:#ffd84a}100%{transform:none}}
.tp-marc i{font-style:normal;opacity:.6;font-size:20px}
.tp-marc small{margin-top:4px;grid-column:1/4;font:600 12px/1.2 var(--tp-txt);color:#cfe3d5;white-space:nowrap}
.tp-escena{position:relative;display:flex;justify-content:center;align-items:center;touch-action:none}
.tp-escena>canvas{display:block;touch-action:none;border-radius:16px;box-shadow:0 10px 26px #0004;outline-offset:3px}
.jg-tp:not(.tab) .tp-escena>canvas:focus-visible{outline:none}
.tp-escena>canvas.puede{cursor:grab}.tp-escena>canvas.tira{cursor:grabbing}
.tp-cartel{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;pointer-events:none;color:#fff;font-family:var(--tp-tit);gap:4px;overflow:hidden}
.tp-cartel>*{animation:tpCartel .45s cubic-bezier(.2,1.6,.4,1) both;}
.tp-cartel b{font-size:clamp(52px,calc(var(--cv,5px)*19),240px);line-height:1;font-weight:400;rotate:-4deg}
.tp-cartel span{line-height:1.1;font-size:clamp(20px,calc(var(--cv,5px)*6.4),84px);max-width:88%;text-wrap:balance;animation-delay:.12s}
/* El aviso corto va en una línea sobre el borde de arriba, donde no hay tapas. */
.tp-cartel.chico{display:flex;justify-content:center;align-items:baseline;align-content:flex-start;flex-wrap:wrap;gap:0 10px;padding-top:var(--marco,8px)}.tp-cartel.chico span{white-space:nowrap;font-size:clamp(20px,calc(var(--cv,5px)*5.4),62px);line-height:1.25}
.tp-cartel.chico b{rotate:none;white-space:nowrap;font-size:clamp(24px,calc(var(--cv,5px)*6.6),76px);line-height:1}
.tp-cartel.sale>*{transition:opacity .25s;animation:none;opacity:0}
@keyframes tpCartel{from{transform:scale(.3) rotate(-6deg);opacity:0}}
.tp-pie{max-width:var(--tp-ancho,none);margin-inline:auto;display:flex;align-items:center;gap:10px;justify-content:center;min-height:44px;margin-top:8px}
.tp-est{flex:1 1 auto;min-width:0;text-align:center;font-size:15px;line-height:1.3;font-weight:500}
.tp-est.mia{color:var(--tp-v)}.tp-est b{font-weight:700}
/* En el PC los botones van juntos al centro: las esquinas de abajo son del
   chat y del ⚑ de la página, que flotan encima. */
@media(min-width:701px){.jg-tp:not(.lado) .tp-pie{display:grid;grid-template-columns:minmax(0,1fr) min(760px,66%) minmax(0,1fr)}.jg-tp:not(.lado) .tp-est{grid-column:2;grid-row:1}.jg-tp:not(.lado) [data-forma]{grid-column:1;grid-row:1;justify-self:end}.jg-tp:not(.lado) .tp-giro{grid-column:3;grid-row:1;justify-self:start}}
@media(max-width:700px),(max-height:520px){.tp-eq small{white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.1}.tp-eq small.larga{font-size:12px!important;letter-spacing:-.02em}}
.tp-b{flex:none;min-height:44px;padding:0 14px;border-radius:12px;border:2px solid var(--tp-bor);background:var(--tp-sup);font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:7px}
.tp-b{white-space:nowrap}@media(hover:hover){.tp-b:not(.tp-prim):hover{border-color:var(--tp-tx2)}}
.tp-b svg{width:27px;height:17px}.tp-b[data-giro] svg{width:24px;height:24px}.tp-giro .corto{display:none}
.tp-prim{border:0;background:#1a7a3c;color:#fff!important;font:400 24px/1 var(--tp-tit);letter-spacing:.01em;text-shadow:0 2px 0 #0004;min-height:54px;padding:0 34px;border-radius:14px;box-shadow:0 4px 0 #0f5427;justify-content:center}
.tp-prim:hover{background:#1d8843}.tp-prim:active{transform:translateY(3px);box-shadow:0 1px 0 #0f5427}
.tp-prim:disabled{background:#64766a;box-shadow:none;cursor:default}
/* La alineación */
.tp-ali{display:flex;flex-direction:column;gap:12px;max-width:1280px;margin:0 auto;padding:16px;border-radius:18px;background:var(--tp-sup);border:2px solid var(--tp-bor)}
.tp-ali h3{margin:0;font:400 24px/1.1 var(--tp-tit);text-align:center}
.tp-ali h4{margin:0 0 7px;font-size:14px;font-weight:700;color:var(--tp-tx2)}
.tp-cols{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:22px}.tp-cols>div{min-width:0;display:flex;flex-direction:column}
.tp-eqs{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:7px;align-content:start;height:var(--tp-3f,clamp(300px,calc(100vh/var(--z) - 400px),1000px));overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--tp-bor) transparent;padding:2px 2px 26px;margin:0 -2px;-webkit-mask:linear-gradient(#000 calc(100% - 34px),#0000);mask:linear-gradient(#000 calc(100% - 34px),#0000)}
.tp-previa{flex:1 1 0;min-height:170px;margin-top:10px;display:grid;place-items:center;overflow:hidden}.tp-previa canvas{border-radius:12px}
.tp-eqs p{grid-column:1/-1;margin:24px 0;text-align:center;color:var(--tp-tx2)}
.tp-elegido{display:flex;align-items:center;gap:9px;margin-bottom:8px}.tp-elegido canvas{flex:none;width:54px;height:54px}.tp-elegido>div{flex:1 1 0;min-width:0}.tp-elegido b{display:block;font:400 21px/1.3 var(--tp-tit);overflow:hidden;text-overflow:ellipsis}.tp-elegido small{font-size:12.5px;color:var(--tp-tx2)}
.tp-elegido label{display:flex;align-items:center;gap:6px;flex:0 1 150px;min-width:0;height:44px;padding:0 10px;border-radius:12px;border:2px solid var(--tp-bor);background:var(--tp-sup2)}.tp-elegido label:focus-within{border-color:var(--tp-v)}
.tp-elegido label svg{flex:none;width:17px;height:17px;fill:none;stroke:var(--tp-tx2);stroke-width:2.4;stroke-linecap:round}
.tp-elegido input::-webkit-search-cancel-button{-webkit-appearance:none;width:16px;height:16px;cursor:pointer;background:linear-gradient(45deg,#0000 44%,var(--tp-tx2) 45% 55%,#0000 56%),linear-gradient(-45deg,#0000 44%,var(--tp-tx2) 45% 55%,#0000 56%)}.tp-elegido input{all:unset;flex:1;min-width:0;width:100%;font-size:16px;color:var(--tp-tx);user-select:text;-webkit-user-select:text}.tp-elegido .tp-b{padding:0 11px}.tp-elegido .tp-b svg{width:22px;height:22px;fill:currentColor}
.tp-ali h4 .tp-foq{font-weight:500}
.tp-tabs{display:flex;gap:2px;margin-bottom:8px;padding:3px;border-radius:12px;background:var(--tp-sup2)}
.tp-b[data-forma] small{display:block;font-size:10.5px;line-height:1;color:var(--tp-v)}.tp-b[data-forma] span{line-height:1.15}
.tp-tabs button{font-weight:600!important;flex:1 1 auto;min-height:44px;min-width:44px;padding:0 4px;white-space:nowrap;border:0;border-radius:10px;background:none;font-weight:700;font-size:clamp(12px,3.4vw,14px);letter-spacing:-.2px;color:var(--tp-tx2)}
.tp-tabs button[aria-selected=true]{background:var(--tp-sup);color:var(--tp-tx);box-shadow:0 1px 3px #0003}
.tp-ali .tp-fos{grid-template-columns:repeat(6,minmax(0,1fr))}
.tp-fos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.tp-op{padding:7px 3px;border-radius:12px;border:2px solid var(--tp-bor);background:var(--tp-sup2);display:flex;flex-direction:column;align-items:center;gap:3px;font-size:13px;font-weight:600;min-width:0;line-height:1.15;transition:transform .12s}
@media(hover:hover){.tp-op:not([aria-checked=true]):not(:disabled):hover{border-color:var(--tp-tx2);transform:translateY(-2px)}}.tp-op:active{transform:scale(.96)}
.tp-op[aria-checked=true]{border-color:var(--tp-v);background:color-mix(in srgb,var(--tp-v) 16%,var(--tp-sup));box-shadow:0 0 0 1px var(--tp-v)}
.tp-op canvas{width:46px;height:46px}.tp-op svg{width:100%;max-width:104px;height:auto}
.tp-op span{max-width:100%;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere;text-align:center}.tp-eqs .tp-op{justify-content:flex-start;overflow-wrap:normal}
.tp-op small{font-size:13px;font-weight:500;color:var(--tp-tx2)}
.tp-ali-pie{display:flex;flex-direction:column;align-items:center;gap:8px}
.tp-ali-pie p{margin:0;font-size:14px;font-weight:500;color:var(--tp-tx2);text-align:center}
.tp-hoja{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:10px;background:#07130cb8;touch-action:auto}
.tp-hoja>div{background:var(--tp-sup);border-radius:16px;padding:14px;width:min(430px,100%);max-height:100%;overflow:auto;display:grid;gap:10px}
.tp-hoja>div{align-content:start;zoom:var(--z,1)}
@media(orientation:landscape) and (max-height:520px){.tp-hoja{position:fixed;z-index:80;border-radius:0}.tp-hoja>div{width:min(620px,100%);padding:10px;gap:7px}.tp-hoja .tp-fos{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(max-width:700px) and (orientation:portrait){.tp-hoja{position:fixed;z-index:80;border-radius:0}.tp-hoja .tp-op svg{max-width:78px}}
.tp-escena>canvas.cerca{animation:tpCerca 1.5s ease-in-out}@keyframes tpCerca{0%,100%{clip-path:inset(0 round var(--rad))}35%,65%{transform:scale(1.09);clip-path:var(--rec)}}
/* El cartel del final en la sala (el marco es del sitio) */
.tp-fin{--tp-tit:'Tapitas Titulo','Trebuchet MS',sans-serif;font-family:'Tapitas Texto',system-ui,sans-serif;width:430px!important}.tp-fin .jg-fin-t{font:400 34px/1.1 var(--tp-tit);display:inline-block}.tp-fin .jg-fin-t.tp-letra{font-size:46px}.tp-fin .jg-fin-cara{font-size:15px;margin:0 0 6px;animation:none}.tp-fin .btn{background:#1a7a3c!important;border-color:#1a7a3c!important;font:400 20px/1 var(--tp-tit)!important;min-height:50px;box-shadow:0 4px 0 #0f5427}.tp-fin .btn2{min-height:50px;font-family:inherit!important}
.tp-duelo{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;gap:10px}.tp-duelo>div{display:grid;justify-items:center;min-width:0}.tp-duelo canvas{width:64px;height:64px;filter:grayscale(.55);opacity:.8}.tp-duelo .gan canvas{width:86px;height:86px;filter:none;opacity:1}.tp-duelo b{line-height:1.15;margin-top:5px}.tp-duelo small{font-size:13px;opacity:.75;line-height:1.3}.tp-duelo strong{font:400 54px/1 var(--tp-tit);align-self:center;white-space:nowrap}.tp-duelo strong i{font-style:normal;opacity:.5;font-size:34px;margin:0 5px;vertical-align:.12em}
.tp-datos{list-style:none;margin:12px 0 0;padding:0;font-size:14px;line-height:1.4}.tp-datos li{display:grid;grid-template-columns:44px 1fr 44px;padding:4px 0;border-top:1px solid #8884}.tp-datos span{opacity:.75}
@media(max-height:520px){.tp-fin{width:560px!important;padding:10px 18px!important}.tp-datos{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-top:4px}.tp-fin .jg-fin-t,.tp-fin .jg-fin-t.tp-letra{font-size:26px}.tp-duelo canvas{width:44px;height:44px}.tp-duelo .gan canvas{width:56px;height:56px}.tp-duelo strong{font-size:40px}.tp-fin .jg-fin-btns{margin-top:8px}}
/* La barra de la sala en el celular: los nombres ya están en el marcador */
html.jg-inm:has(.jg-tp) .jg-quien-chip{padding:3px 6px 3px 4px!important;gap:4px;border-left-width:3px;max-width:none;overflow:visible}html.jg-inm:has(.jg-tp) .jg-quien-chip .jg-voto{position:relative;right:auto;margin:0}
@media(max-width:700px){html.jg-inm:has(.jg-tp) .jg-quien-chip>span[translate],html.jg-inm:has(.jg-tp) .jg-quien-tu{display:none}html.jg-inm:has(.jg-tp) .jg-quien-chip .jg-voto{width:20px;height:20px}html.jg-inm:has(.jg-tp) .jg-quienes{gap:3px}}
@media(min-width:701px) and (max-height:820px){body:has(.jg-tp) .jg-chat-form{padding-right:46px}}
.tp-hoja h4{margin:0;font:400 20px/1.1 var(--tp-tit)}.tp-hoja p{margin:0;font-size:13.5px;color:var(--tp-tx2)}
/* Celular de pie: todo en una columna, con la cancha de pie */
@media(max-width:700px) and (orientation:portrait),(max-width:700px) and (min-height:521px){
.tp-previa,.tp-elegido .tp-b span{display:none}.tp-cols{grid-template-columns:minmax(0,1fr);gap:10px}.tp-ali{padding:10px 8px;gap:8px}.tp-ali h3{font-size:21px}.tp-ali h4{margin-bottom:5px}
.tp-eqs{grid-template-columns:repeat(auto-fill,minmax(64px,1fr))}.tp-eqs,.tp-fos{gap:5px}.tp-op{padding:5px 1px;font-size:12px;letter-spacing:-.02em}.tp-op.larga{font-size:11px;letter-spacing:-.045em}.tp-op canvas{width:44px;height:44px}.tp-eqs{--tp-3f:min(37vh,322px)}.tp-ali .tp-fos small{display:none}.tp-ali .tp-fos .tp-op{font-size:12px;letter-spacing:-.045em}.tp-tabs{margin-bottom:5px}.tp-elegido{margin-bottom:5px}.tp-elegido canvas{width:44px;height:44px}.tp-elegido b{font-size:18px}.tp-elegido label{flex-basis:118px}.tp-giro .largo{display:none}.tp-giro .corto{display:inline}.tp-giro{padding:0 9px;gap:5px;font-size:13px}.tp-op svg{max-width:88px}
.tp-ali-pie{position:sticky;bottom:0;margin:0 -8px -10px;padding:8px 8px 10px;background:var(--tp-sup);border-radius:0 0 16px 16px;gap:6px}.tp-ali-pie .tp-prim{width:100%;min-height:50px}.tp-ali-pie p{font-size:13px}
.tp-hud{gap:5px;margin-bottom:5px}.tp-eq{padding:4px 7px 8px;gap:6px;border-radius:12px}.tp-eq canvas{width:30px;height:30px}.tp-eq b{font-size:13.5px}.tp-eq small{font-size:12px}
.tp-seg{min-width:22px;font-size:17px}.tp-marc{padding:3px 11px;gap:0 6px}.tp-marc b{font-size:32px;min-width:18px}
.tp-pie{margin-top:5px;gap:7px;height:48px}.tp-est{font-size:14px;line-height:1.2;max-height:2.4em;overflow:hidden;text-align:left}.tp-b{padding:0 11px}
}
@media(max-width:350px){.tp-eq{padding:4px 5px 8px;gap:4px}.tp-eq canvas{width:24px;height:24px}.tp-marc{padding:3px 7px;gap:0 3px}.tp-marc b{font-size:27px}.tp-b[data-forma]{padding:0 7px;gap:4px}.tp-b[data-forma] svg{width:22px;height:14px}.tp-est{font-size:13px}.tp-ali-pie p{display:none}.tp-eqs{--tp-3f:30vh}}
@media(max-width:380px) and (orientation:portrait){.tp-ali .tp-fos .tp-op{font-size:12px;letter-spacing:-.06em}.tp-eqs{--tp-3f:min(30vh,300px)}.tp-ali-pie p{display:none}}
/* El marcador al lado: celular acostado, o cancha de pie en un PC */
.jg-tp.juego.lado{display:grid;grid-template:auto minmax(0,1fr)/minmax(0,auto) calc(clamp(190px,18vw,260px)*var(--z,1));justify-content:center;gap:8px 12px;max-width:none}
.jg-tp.juego.lado .tp-escena{grid-area:1/1/3/2;align-items:center;min-width:0}
.jg-tp.juego.lado .tp-hud{grid-area:1/2;grid-template-columns:1fr;gap:7px;margin:0}
.jg-tp.juego.lado .tp-eq,.jg-tp.juego.lado .tp-eq.rival{flex-direction:row;text-align:left}
/* Cada tarjeta, del lado de su arco. */
.jg-tp.juego.lado.depie .tp-eq.rival{order:-1}.jg-tp.juego.lado.depie .tp-eq.mio{order:1}
/* Y el marcador se lee en el mismo orden: primero el de arriba. */
.jg-tp.juego.lado.depie .tp-marc b:first-child{order:3}.jg-tp.juego.lado.depie .tp-marc i{order:2}.jg-tp.juego.lado.depie .tp-marc small{order:4}
.jg-tp.juego.lado .rival .tp-rel{transform-origin:left}
.jg-tp.juego.lado .tp-pie{grid-area:2/2;flex-direction:column;justify-content:flex-start;align-items:stretch;margin:0;min-height:0}
.jg-tp.juego.lado .tp-marc{justify-content:center;padding:10px 16px}.jg-tp.juego.lado .tp-est{flex:0 1 auto;text-align:center;order:-1;padding:6px 4px;font-size:17px}.jg-tp.juego.lado .tp-b{justify-content:center}
@media(orientation:landscape) and (max-height:520px){
.jg-tp.juego.lado{grid-template-columns:minmax(0,1fr) 148px;gap:6px 8px}.jg-tp.juego.lado .tp-escena{align-items:flex-start}
.tp-elegido label{flex:0 0 44px;padding:0 11px;transition:flex-basis .15s}.tp-elegido label:focus-within,.tp-elegido label:has(input:not(:placeholder-shown)){flex:1 1 130px}
.jg-tp.juego.lado .tp-hud{gap:5px}.jg-tp.juego.lado .tp-eq,.jg-tp.juego.lado .tp-eq.rival{padding:3px 7px 7px}.tp-eq canvas{width:28px;height:28px}.tp-seg{font-size:17px;min-width:22px}
.jg-tp.juego.lado .tp-marc{padding:3px 8px}.jg-tp.juego.lado .tp-pie{flex-flow:row wrap;gap:5px;align-content:flex-start}.jg-tp.juego.lado .tp-est{flex:1 0 100%;font-size:13px;order:3}.jg-tp.juego.lado .tp-b{flex:1;padding:0 5px;gap:5px;font-size:12.5px}.jg-tp.juego.lado .tp-giro{flex:0 1 44px}.tp-giro .largo{display:none}.tp-previa,.tp-elegido .tp-b span{display:none}.tp-ali .tp-fos{grid-template-columns:repeat(3,minmax(0,1fr))}
.tp-cols{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px}.tp-eqs{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}.tp-op canvas{width:34px;height:34px}.tp-op svg{max-width:74px}.tp-ali{padding:8px 12px;gap:6px}.tp-ali h3{display:none}.tp-op{padding:4px 3px}.tp-eqs{--tp-3f:max(120px,calc(100vh - 250px))}.tp-elegido canvas{width:36px;height:36px}
.tp-ali-pie{flex-direction:row-reverse;justify-content:center;position:sticky;bottom:0;background:var(--tp-sup);padding:5px 0}.tp-ali-pie p{font-size:12.5px;max-width:34ch}.tp-prim{min-height:44px;font-size:18px}
}
@media(orientation:landscape) and (max-height:350px){.jg-tp.juego.lado .tp-marc{padding:1px 8px}.jg-tp.juego.lado .tp-marc b{font-size:26px}.jg-tp.juego.lado .tp-marc small{margin-top:0}.jg-tp.juego.lado .tp-est{padding:0;font-size:12.5px;line-height:1.2}.tp-ali{padding:4px 10px;gap:3px}.tp-elegido,.tp-tabs{margin-bottom:3px}.tp-elegido b{font-size:17px}.tp-elegido small,.tp-ali h4,.tp-ali-pie p,.tp-ali .tp-fos small{display:none}.tp-elegido label,.tp-elegido .tp-b{height:40px;min-height:40px}.tp-tabs button{min-height:36px;position:relative}.tp-tabs button::after{content:"";position:absolute;inset:-4px 0}.tp-eqs{--tp-3f:max(116px,calc(100vh - 196px))}.tp-op svg{max-width:62px}.tp-op{font-size:11.5px;padding:3px 2px}}
/* Notebook bajo: todo el panel sin bajar */
@media(min-width:701px) and (min-height:521px) and (max-height:720px){.tp-ali{padding:10px 16px;gap:8px}.tp-ali h3{display:none}.tp-eqs{--tp-3f:clamp(240px,calc(100vh - 330px),400px)}.tp-prim{min-height:48px}.tp-previa{min-height:120px}}
/* Monitores grandes: todo crece junto en vez de quedar chico al medio. */
@media(min-width:1800px) and (min-height:900px){.jg-tp{--z:1.2}.tp-ali,.tp-hud,.tp-pie{zoom:1.2}}
@media(min-width:2400px) and (min-height:1250px){.jg-tp{--z:1.6}.tp-ali,.tp-hud,.tp-pie{zoom:1.6}}
.tp-cols.solof{grid-template-columns:minmax(0,1fr);width:min(620px,100%);margin:0 auto}.tp-cols.solof .tp-previa{flex:none;height:clamp(150px,calc(100vh/var(--z) - 460px),560px)}
@media(max-width:700px) and (orientation:portrait){.tp-cols.solof .tp-previa{display:grid;height:clamp(150px,calc(100vh - 380px),420px)}.tp-parejas canvas{width:34px!important;height:34px!important}.tp-parejas small{font-size:12px!important;line-height:1.2}}
@media(orientation:landscape) and (max-height:520px){.tp-cols.sinf .tp-previa,.tp-cols.solof .tp-previa{display:grid;min-height:130px;height:auto;flex:1 1 0}.tp-cols.solof{width:100%;grid-template-columns:minmax(0,1fr)}.tp-cols.solof>div{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.tp-cols.solof h4{grid-column:1/3}.tp-cols.solof .tp-previa{height:max(130px,calc(100vh - 190px));margin:0}.tp-parejas canvas{width:26px!important;height:26px!important;grid-row:auto!important}.tp-fin .jg-fin-btns{flex-wrap:nowrap}}
.tp-cols.sinf .tp-previa{place-items:start center}.tp-copa:empty{display:none}@media(min-width:701px) and (min-height:521px){.tp-copa:not(:empty)~.tp-cols .tp-eqs{height:calc(var(--tp-3f,clamp(300px,calc(100vh/var(--z) - 400px),1000px)) - 62px)}}
/* El sonido, a la vista también en el PC y en pantalla completa. */
body:has(.jg-tp) #jgCabSon{display:inline-flex!important;align-items:center;justify-content:center;min-width:44px;font-size:17px;line-height:1}
/* En la tableta los botones van al centro: las esquinas son del chat y del aviso. */
@media(min-width:701px) and (max-width:1100px) and (min-height:521px){.jg-tp:not(.lado) .tp-pie{padding-inline:64px}body:has(.jg-tp) #jgInm{font-size:0;gap:0;min-width:44px}body:has(.jg-tp) #jgInm::first-letter{font-size:18px}body:has(.jg-tp) #jgReglas .jg-cab-txt{display:none}}
@media(orientation:portrait) and (min-width:701px){.jg-tp .tp-eqs{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}}
@media(min-width:901px) and (min-height:521px){.jg-tp .tp-eq small,.jg-tp .tp-marc small{font-size:14px}}
/* La barra de la sala y su chat, con la letra del juego. */
body:has(.jg-tp) .jg-cab,body:has(.jg-tp) .jg-cab button{font-family:'Tapitas Texto',system-ui,sans-serif}body:has(.jg-tp) #jgTitulo{font-family:'Tapitas Titulo',sans-serif;font-weight:400}
/* Los goles que faltan, como pelotas: llenan la tarjeta en pantallas anchas. */
.tp-pips{display:none;gap:5px;margin:0 4px}.tp-pips i{width:15px;height:15px;border-radius:50%;border:2px solid color-mix(in srgb,var(--tp-tx2) 55%,transparent);box-sizing:border-box}.tp-pips i.si{border-color:#fff;background:radial-gradient(circle,var(--c) 0 36%,#fff 42%);box-shadow:0 0 0 1.5px var(--tp-tx2)}
@media(min-width:901px) and (min-height:521px){.jg-tp:not(.lado) .tp-pips{display:flex}}
/* Pantalla completa en un PC: la cancha con todo el alto y lo demás al lado. */
.jg-tp.juego.lado.ancha{grid-template-columns:minmax(0,auto) calc(216px*var(--z,1))}body.llena .jg-tp.juego.lado.ancha{min-height:calc(100vh - 14px)}
/* De pie, el aviso cae sobre el arco: lleva una franja para leerse. */
.depie .tp-cartel.chico::before{content:"";position:absolute;z-index:-1;top:0;left:50%;translate:-50%;width:min(100%,var(--cw,100%));height:calc(var(--cv,4px)*11 + 14px);background:linear-gradient(#06100ae0 60%,#06100a00);border-radius:var(--rad) var(--rad) 0 0}.tp-cartel.chico{z-index:1}
/* En la sala, los íconos de la barra son los del juego. */
body:has(.jg-tp) :is(#jgReglas,#jgCabSon,#jgCabChat){font-size:0!important;gap:6px}body:has(.jg-tp) #jgReglas .jg-cab-txt{font-size:13px}
body:has(.jg-tp) :is(#jgReglas,#jgCabSon,#jgCabChat)::before{content:"";width:20px;height:20px;flex:none;background:currentColor;-webkit-mask:var(--ico) center/contain no-repeat;mask:var(--ico) center/contain no-repeat}body:has(.jg-tp) :is(#jgReglas,#jgCabSon,#jgCabChat){display:inline-flex;align-items:center;justify-content:center}
#jgReglas{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'%3E%3Cpath d='M12 6.500C9 4.500 6 4.300 3 5V19C6 18.300 9 18.500 12 20.500C15 18.500 18 18.300 21 19V5C18 4.300 15 4.500 12 6.500ZV20'/%3E%3C/svg%3E")}
#jgCabChat{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.5' stroke-linejoin='round'%3E%3Cpath d='M4 4H20V16H11L6 20.500V16H4Z'/%3E%3C/svg%3E")}
#jgCabSon{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'%3E%3Cpath d='M4 9.500V14.500H8L13 19V5L8 9.500Z'/%3E%3Cpath d='M16.500 9A4.500 4.500 0 0 1 16.500 15M19 6.500A8 8 0 0 1 19 17.500'/%3E%3C/svg%3E")}
#jgCabSon.mudo{--ico:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'%3E%3Cpath d='M4 9.500V14.500H8L13 19V5L8 9.500Z'/%3E%3Cpath d='M17 9.500L22 14.500M22 9.500L17 14.500'/%3E%3C/svg%3E")}
body:has(.jg-tp) .jg-chat{font-family:'Tapitas Texto',system-ui,sans-serif}body:has(.jg-tp) .jg-chat-form button{background:#1a7a3c;border-color:#1a7a3c;font-family:inherit}
.tp-parejas>div{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:0 9px;grid-auto-flow:row}.tp-parejas canvas{width:44px;height:44px;grid-row:1/3}.tp-parejas p{margin:0}
@media(min-width:701px) and (min-height:521px){.tp-cols>div{container-type:inline-size}@container (max-width:440px){.tp-ali .tp-fos{grid-template-columns:repeat(3,minmax(0,1fr))}.tp-ali .tp-fos .tp-op{padding:4px 1px}.tp-ali .tp-fos svg{max-width:62px}}}
@media(orientation:portrait) and (min-width:701px){.tp-cols{grid-template-columns:minmax(0,1fr)}.tp-cols:not(.solof,.sinf)>div:last-child{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0 16px;align-items:start}.tp-cols:not(.solof,.sinf) h4{grid-column:1/3}.tp-ali .tp-fos{grid-template-columns:repeat(3,minmax(0,1fr))!important}.tp-ali .tp-fos .tp-op{padding:8px 2px!important}.tp-ali .tp-fos svg{max-width:92px!important}.tp-ali .tp-previa{height:270px;margin:0;flex:none}.tp-ali .tp-eqs{--tp-3f:clamp(260px,calc(100vh/var(--z) - 740px),900px)!important}.tp-ali.dos .tp-eqs{--tp-3f:clamp(260px,calc(100vh - 860px),900px)!important}.tp-op,.tp-fos .tp-op span{font-size:14.5px!important}.tp-op.larga{font-size:12px!important}.tp-op canvas{width:52px;height:52px}.tp-ali h4,.tp-ali-pie p,.tp-est,.tp-eq small{font-size:16px!important}.tp-hoja>div{width:min(580px,100%);padding:22px;gap:14px}.tp-hoja h4{font-size:26px}.tp-hoja p{font-size:16px}.tp-hoja .tp-op svg{max-width:140px}.tp-cols.solof .tp-previa{display:grid;height:420px}}
.tp-fos .tp-op span{display:block;white-space:nowrap;overflow:visible}.tp-ali .tp-fos .tp-op{padding-left:1px;padding-right:1px}
.tp-eq b i{font-style:normal;opacity:.5;margin:0 5px}
/* Dos contra dos: la fila de parejas le quita alto a los países, y en lo
   angosto los dos nombres van uno sobre otro en vez del país. */
@media(min-width:701px) and (min-height:521px){.tp-fos .tp-op span{font-size:12px}.tp-ali.dos h3{display:none}.tp-ali.dos .tp-eqs{--tp-3f:clamp(210px,calc(100vh/var(--z) - 440px),900px)}}
@media(max-width:700px) and (orientation:portrait){.tp-ali.dos .tp-eqs{--tp-3f:clamp(150px,calc(100vh - 510px),300px)}.tp-parejas>div{padding:6px 5px;font-size:14px}}
@media(max-width:700px),(orientation:landscape) and (max-height:520px){.tp-eq.dos b{white-space:normal}.tp-eq.dos b i,.tp-eq.dos small{display:none}.tp-eq.dos b span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}}
@media(orientation:landscape) and (max-height:520px){.tp-parejas>div{padding:3px 6px;font-size:13px}.tp-ali.dos:has(.tp-eqs) .tp-parejas small{display:none}.tp-ali.dos .tp-eqs{--tp-3f:max(100px,calc(100vh - 262px))}}
/* Teléfonos chicos: las formaciones en una fila que se desliza, y la lupa cerrada. */
@media(max-width:350px) and (orientation:portrait){.tp-ali .tp-fos{display:flex;overflow-x:auto;scrollbar-width:none;gap:6px;scroll-snap-type:x proximity;-webkit-mask:linear-gradient(90deg,#000 90%,#0000);mask:linear-gradient(90deg,#000 90%,#0000);padding-right:22px}.tp-ali .tp-fos .tp-op{flex:0 0 74px;scroll-snap-align:start;padding:4px 2px!important}.tp-ali .tp-fos svg{width:58px;max-width:58px}.tp-ali-pie p{display:none}}
@media(max-width:350px) and (orientation:portrait){.tp-elegido label{flex:0 0 44px;padding:0 11px;transition:flex-basis .15s}.tp-elegido label:focus-within,.tp-elegido label:has(input:not(:placeholder-shown)){flex:1 1 110px}.tp-ali h3{display:none}.tp-ali h4{margin-bottom:3px}.tp-eqs{--tp-3f:clamp(108px,calc(100vh - 372px),300px)!important}.tp-tabs{gap:0;padding:2px 0}.tp-tabs button{padding:0 1px;font-size:12px}}
@media(orientation:landscape) and (max-height:520px){.tp-ali .tp-eqs{--tp-3f:max(112px,calc(100vh - 194px))}.tp-ali-pie{width:calc(44.4% - 6px);margin:-54px 0 0 auto}.tp-ali-pie .tp-prim{width:100%;padding:0 8px}.tp-ali-pie p,.tp-ali .tp-fos small{display:none}.tp-ali .tp-fos svg{max-width:50px}.tp-ali .tp-fos .tp-op{padding:3px 1px!important}.tp-cols>div:last-child{padding-bottom:54px}}
@media(prefers-reduced-motion:reduce){.tp-cartel>*,.tp-marc b.sube,.tp-eq.apura .tp-seg{animation:none}}
`;
export function ponEstilo() {
  if (document.getElementById("tpCss")) return;
  const s = document.createElement("style");
  s.id = "tpCss"; s.textContent = CSS.replace(/#B#/g, /\/juegos\/tapitas\//.test(location.pathname) ? "" : "juegos/tapitas/");
  document.head.appendChild(s);
}
/* Mantiene la copia de un letrero igual a su texto. */
/* Achica la letra hasta que el texto entre en `ancho` (o en su propia caja). */
export function tpCabe(el, ancho) {
  el.style.fontSize = "";
  const w = ancho || el.clientWidth, t = ancho ? el.offsetWidth : el.scrollWidth;
  if (w > 0 && t > w) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * w / t * 0.98 * 10) / 10 + "px";
}
export function tpLetra(el) {
  const copia = () => { const t = el.textContent; if (el.dataset.t !== t) el.dataset.t = t; };
  copia(); if (el.tpMira) return el;
  el.tpMira = new MutationObserver(copia); el.tpMira.observe(el, { childList: true, characterData: true, subtree: true });
  return el;
}
