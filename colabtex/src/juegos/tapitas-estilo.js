/* Los estilos de Fútbol Tapitas. Van en el módulo y no en juegos.html
   porque los usan dos páginas: la sala y la práctica (`juegos/tapitas/`). */
/* Las letras van con el juego (Paytone One y Rubik, licencia OFL, recortadas a
   las latinas): pedidas a otro sitio a veces no llegaban y los títulos salían
   en Arial. `#B#` es la carpeta, que cambia según la página que las pida. */
const CSS = `
@font-face{font-family:'Tapitas Titulo';src:url(#B#titulo.woff2) format('woff2');font-display:block}
@font-face{font-family:'Tapitas Texto';src:url(#B#texto.woff2) format('woff2');font-weight:400 800;font-display:swap}
/* Los letreros: relleno en degradé y un borde redondo hecho con sombras (el
   trazo del navegador deja puntas en las tildes). */
.tp-letra{color:#ffd23f;background:linear-gradient(#ffec8a 18%,#ffc21f 82%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;padding:.12em .08em;letter-spacing:.01em;--k:#0d2417;--g:.034em;filter:drop-shadow(var(--g) 0 0 var(--k)) drop-shadow(calc(var(--g)*-1) 0 0 var(--k)) drop-shadow(0 var(--g) 0 var(--k)) drop-shadow(0 calc(var(--g)*-1) 0 var(--k)) drop-shadow(.02em .02em 0 var(--k)) drop-shadow(-.02em -.02em 0 var(--k)) drop-shadow(0 .06em 0 var(--k)) drop-shadow(0 .06em .08em #0006)}
.tp-letra.blanca{background-image:linear-gradient(#fff 40%,#dcebe0)}
.jg-tp{--tp-v:#1f8a45;--tp-sup:#fff;--tp-sup2:#f1f5ef;--tp-bor:#d9e2d6;--tp-tx:#1d2b22;--tp-tx2:#566459;position:relative;max-width:1560px;margin:0 auto;color:var(--tp-tx);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--tp-tit:'Tapitas Titulo','Trebuchet MS',system-ui,sans-serif;--tp-txt:'Tapitas Texto',system-ui,-apple-system,'Segoe UI',sans-serif;font-family:var(--tp-txt)}
html[data-tema=oscuro] .jg-tp{--tp-v:#3fbf6d;--tp-sup:#1b211d;--tp-sup2:#252d27;--tp-bor:#ffffff1f;--tp-tx:#edf4ee;--tp-tx2:#b9c7bd}
.jg-tp *{box-sizing:border-box}
.jg-tp button:not(.tp-prim){font-family:inherit}
.jg-tp button{color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.jg-tp :focus-visible{outline:3px solid #ffb31a;outline-offset:2px}.jg-tp input:focus-visible{outline:none}
.jg-tp.juego{touch-action:pan-y}
body.llena .jg-tp,html.jg-inm .jg-tp{max-width:none}
.jg-tp [hidden]{display:none!important}
.tp-hud{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:stretch;margin:0 auto 8px;max-width:var(--tp-ancho,none)}
.tp-eq{display:flex;align-items:center;gap:10px;min-width:0;padding:6px 12px 9px;border-radius:14px;background:var(--tp-sup);border:2px solid var(--tp-bor);position:relative;overflow:hidden;transition:border-color .2s,background .2s}
.tp-eq.rival{flex-direction:row-reverse;text-align:right}
.tp-eq.tiro{border-color:color-mix(in srgb,var(--tp-v) 45%,var(--tp-bor))}
.tp-eq.toca{animation:tpToca .45s cubic-bezier(.2,1.6,.4,1)}@keyframes tpToca{40%{transform:scale(1.03)}}
.tp-eq.toca{border-color:var(--tp-v);background:color-mix(in srgb,var(--tp-v) 14%,var(--tp-sup))}
.tp-eq canvas{flex:none;width:42px;height:42px}
.tp-eq>div{min-width:0;flex:1}
.tp-eq b{display:block;font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-eq b span{opacity:.62;font-weight:500}.tp-eq b .le{opacity:1;font-weight:700}
.tp-parejas{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;width:min(620px,100%);margin:0 auto}.tp-parejas>div{padding:9px 8px;border-radius:12px;background:var(--tp-sup2);border:2px solid var(--tp-bor);text-align:center;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis}.tp-parejas .mia{border-color:var(--tp-v)}.tp-parejas i{font-style:normal;opacity:.5;margin:0 6px}.tp-parejas small{display:block;font-size:13px;font-weight:500;color:var(--tp-tx2)}.tp-parejas em{font:400 20px/1 var(--tp-tit)}
.tp-eq small{display:block;font-size:12.5px;color:var(--tp-tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tp-seg{flex:none;min-width:30px;font:700 20px/1 var(--tp-tit);font-variant-numeric:tabular-nums;text-align:center;visibility:hidden}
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
.tp-cartel b{font-size:clamp(46px,12vmin,104px);line-height:1;font-weight:400;color:#ffd23f}
.tp-cartel span{line-height:1.1;font-size:clamp(23px,5.2vmin,44px);animation-delay:.12s}
.tp-cartel.chico{place-content:start center;padding-top:clamp(50px,13%,130px)}
.tp-cartel.chico b{font-size:clamp(32px,7.5vmin,58px)}
.tp-cartel.sale>*{transition:opacity .25s;animation:none;opacity:0}
@keyframes tpCartel{from{transform:scale(.3) rotate(-6deg);opacity:0}}
.tp-pie{max-width:var(--tp-ancho,none);margin-inline:auto;display:flex;align-items:center;gap:10px;justify-content:center;min-height:44px;margin-top:8px}
.tp-est{flex:1 1 auto;min-width:0;text-align:center;font-size:15px;line-height:1.3;font-weight:500}
.tp-est.mia{color:var(--tp-v)}.tp-est b{font-weight:700}
/* En el PC los botones van juntos al centro: las esquinas de abajo son del
   chat y del ⚑ de la página, que flotan encima. */
@media(min-width:701px){.jg-tp:not(.lado) .tp-est{flex:0 1 auto;min-width:min(340px,40%)}}
.tp-b{flex:none;min-height:44px;padding:0 14px;border-radius:12px;border:2px solid var(--tp-bor);background:var(--tp-sup);font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:7px}
.tp-b{white-space:nowrap}.tp-b:hover{border-color:var(--tp-v)}
.tp-b svg{width:27px;height:17px}.tp-b[data-giro] svg{width:24px;height:24px}.tp-giro .corto{display:none}
.tp-prim{border:0;background:#1a7a3c;color:#fff!important;font:400 24px/1 var(--tp-tit);letter-spacing:.01em;text-shadow:0 2px 0 #0004;min-height:54px;padding:0 34px;border-radius:14px;box-shadow:0 4px 0 #0f5427;justify-content:center}
.tp-prim:hover{background:#1d8843}.tp-prim:active{transform:translateY(3px);box-shadow:0 1px 0 #0f5427}
.tp-prim:disabled{background:#64766a;box-shadow:none;cursor:default}
/* La alineación */
.tp-ali{display:flex;flex-direction:column;gap:12px;max-width:1280px;margin:0 auto;padding:16px;border-radius:18px;background:var(--tp-sup);border:2px solid var(--tp-bor)}
.tp-ali h3{margin:0;font:400 24px/1.1 var(--tp-tit);text-align:center}
.tp-ali h4{margin:0 0 7px;font-size:14px;font-weight:700;color:var(--tp-tx2)}
.tp-cols{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:22px}.tp-cols>div{min-width:0;display:flex;flex-direction:column}
.tp-eqs{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:7px;align-content:start;height:var(--tp-3f,clamp(300px,50vh,480px));overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--tp-bor) transparent;padding:2px 2px 26px;margin:0 -2px;-webkit-mask:linear-gradient(#000 calc(100% - 34px),#0000);mask:linear-gradient(#000 calc(100% - 34px),#0000)}
.tp-previa{flex:1 1 0;min-height:170px;margin-top:10px;display:grid;place-items:center;overflow:hidden}.tp-previa canvas{border-radius:12px;box-shadow:0 6px 16px #0004}
.tp-eqs p{grid-column:1/-1;margin:24px 0;text-align:center;color:var(--tp-tx2)}
.tp-elegido{display:flex;align-items:center;gap:9px;margin-bottom:8px}.tp-elegido canvas{flex:none;width:54px;height:54px}.tp-elegido>div{flex:1 1 0;min-width:0}.tp-elegido b{display:block;font:400 21px/1.1 var(--tp-tit);overflow:hidden;text-overflow:ellipsis}.tp-elegido small{font-size:12.5px;color:var(--tp-tx2)}
.tp-elegido label{display:flex;align-items:center;gap:6px;flex:0 1 150px;min-width:0;height:44px;padding:0 10px;border-radius:12px;border:2px solid var(--tp-bor);background:var(--tp-sup2)}.tp-elegido label:focus-within{border-color:var(--tp-v)}
.tp-elegido label svg{flex:none;width:17px;height:17px;fill:none;stroke:var(--tp-tx2);stroke-width:2.4;stroke-linecap:round}
.tp-elegido input{all:unset;flex:1;min-width:0;width:100%;font-size:16px;color:var(--tp-tx);user-select:text;-webkit-user-select:text}.tp-elegido .tp-b{padding:0 11px}.tp-elegido .tp-b svg{width:22px;height:22px;fill:currentColor}
.tp-ali h4 .tp-foq{font-weight:500}
.tp-tabs{display:flex;gap:2px;margin-bottom:8px;padding:3px;border-radius:12px;background:var(--tp-sup2)}
.tp-tabs button{font-weight:600!important;flex:1 1 auto;min-height:40px;padding:0 4px;white-space:nowrap;border:0;border-radius:10px;background:none;font-weight:700;font-size:clamp(12px,3.4vw,14px);letter-spacing:-.2px;color:var(--tp-tx2)}
.tp-tabs button[aria-selected=true]{background:var(--tp-sup);color:var(--tp-tx);box-shadow:0 1px 3px #0003}
.tp-ali .tp-fos{grid-template-columns:repeat(6,minmax(0,1fr))}
.tp-fos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.tp-op{padding:7px 3px;border-radius:12px;border:2px solid var(--tp-bor);background:var(--tp-sup2);display:flex;flex-direction:column;align-items:center;gap:3px;font-size:13px;font-weight:600;min-width:0;line-height:1.15;transition:transform .12s}
.tp-op:hover{border-color:var(--tp-v)}.tp-op:active{transform:scale(.96)}
.tp-op[aria-checked=true]{border-color:var(--tp-v);background:color-mix(in srgb,var(--tp-v) 16%,var(--tp-sup));box-shadow:0 0 0 1px var(--tp-v)}
.tp-op canvas{width:46px;height:46px}.tp-op svg{width:100%;max-width:104px;height:auto}
.tp-op span{max-width:100%;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere;text-align:center}.tp-eqs .tp-op{justify-content:flex-start;overflow-wrap:normal}
.tp-op small{font-size:13px;font-weight:500;color:var(--tp-tx2)}
.tp-ali-pie{display:flex;flex-direction:column;align-items:center;gap:8px}
.tp-ali-pie p{margin:0;font-size:14px;font-weight:500;color:var(--tp-tx2);text-align:center}
.tp-hoja{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:10px;background:#07130caa;border-radius:16px;touch-action:auto}
.tp-hoja>div{background:var(--tp-sup);border-radius:16px;padding:14px;width:min(430px,100%);max-height:100%;overflow:auto;display:grid;gap:10px}
.tp-hoja h4{margin:0;font:400 20px/1.1 var(--tp-tit)}.tp-hoja p{margin:0;font-size:13.5px;color:var(--tp-tx2)}
/* Celular de pie: todo en una columna, con la cancha de pie */
@media(max-width:700px) and (orientation:portrait),(max-width:700px) and (min-height:521px){
.tp-previa,.tp-elegido .tp-b span{display:none}.tp-cols{grid-template-columns:minmax(0,1fr);gap:10px}.tp-ali{padding:10px 8px;gap:8px}.tp-ali h3{font-size:21px}.tp-ali h4{margin-bottom:5px}
.tp-eqs{grid-template-columns:repeat(auto-fill,minmax(64px,1fr))}.tp-eqs,.tp-fos{gap:5px}.tp-op{padding:5px 1px;font-size:12px;letter-spacing:-.02em}.tp-op canvas{width:44px;height:44px}.tp-eqs{--tp-3f:min(37vh,322px)}.tp-ali .tp-fos small{display:none}.tp-ali .tp-fos .tp-op{font-size:11px}.tp-tabs{margin-bottom:5px}.tp-elegido{margin-bottom:5px}.tp-elegido canvas{width:44px;height:44px}.tp-elegido b{font-size:18px}.tp-elegido label{flex-basis:118px}.tp-giro .largo{display:none}.tp-giro .corto{display:inline}.tp-giro{padding:0 9px;gap:5px;font-size:13px}.tp-op svg{max-width:88px}
.tp-ali-pie{position:sticky;bottom:0;margin:0 -8px -10px;padding:8px 8px 10px;background:var(--tp-sup);border-radius:0 0 16px 16px;gap:6px}.tp-ali-pie .tp-prim{width:100%;min-height:50px}.tp-ali-pie p{font-size:13px}
.tp-hud{gap:5px;margin-bottom:5px}.tp-eq{padding:4px 7px 8px;gap:6px;border-radius:12px}.tp-eq canvas{width:30px;height:30px}.tp-eq b{font-size:13.5px}.tp-eq small{font-size:12px}
.tp-seg{min-width:22px;font-size:17px}.tp-marc{padding:3px 11px;gap:0 6px}.tp-marc b{font-size:32px;min-width:18px}
.tp-pie{margin-top:5px;gap:7px}.tp-est{font-size:14px;text-align:left}.tp-b{padding:0 11px}
}
@media(max-width:350px){.tp-eq{padding:4px 5px 8px;gap:4px}.tp-eq canvas{width:24px;height:24px}.tp-marc{padding:3px 7px;gap:0 3px}.tp-marc b{font-size:27px}.tp-b[data-forma] svg{display:none}.tp-ali-pie p{display:none}.tp-eqs{--tp-3f:30vh}}
@media(max-width:380px) and (orientation:portrait){.tp-ali .tp-fos .tp-op{font-size:10.5px;letter-spacing:-.03em}.tp-eqs{--tp-3f:min(30vh,300px)}.tp-ali-pie p{display:none}}
/* El marcador al lado: celular acostado, o cancha de pie en un PC */
.jg-tp.juego.lado{display:grid;grid-template:auto minmax(0,1fr)/minmax(0,auto) clamp(190px,18vw,260px);justify-content:center;gap:8px 12px;max-width:none}
.jg-tp.juego.lado .tp-escena{grid-area:1/1/3/2;align-items:center;min-width:0}
.jg-tp.juego.lado .tp-hud{grid-area:1/2;grid-template-columns:1fr;gap:7px;margin:0}
.jg-tp.juego.lado .tp-eq,.jg-tp.juego.lado .tp-eq.rival{flex-direction:row;text-align:left}
.jg-tp.juego.lado .rival .tp-rel{transform-origin:left}
.jg-tp.juego.lado .tp-pie{grid-area:2/2;flex-direction:column;justify-content:flex-start;align-items:stretch;margin:0;min-height:0}
.jg-tp.juego.lado .tp-marc{justify-content:center;padding:10px 16px}.jg-tp.juego.lado .tp-est{flex:0 1 auto;text-align:center;order:-1;padding:6px 4px;font-size:17px}.jg-tp.juego.lado .tp-b{justify-content:center}
@media(orientation:landscape) and (max-height:520px){
.jg-tp.juego.lado{grid-template-columns:minmax(0,1fr) 148px;gap:6px 8px}
.jg-tp.juego.lado .tp-hud{gap:5px}.jg-tp.juego.lado .tp-eq,.jg-tp.juego.lado .tp-eq.rival{padding:3px 7px 7px}.tp-eq canvas{width:28px;height:28px}.tp-seg{font-size:17px;min-width:22px}
.jg-tp.juego.lado .tp-marc{padding:3px 8px}.jg-tp.juego.lado .tp-pie{flex-flow:row wrap;gap:5px;align-content:flex-start}.jg-tp.juego.lado .tp-est{flex:1 0 100%;font-size:13px;order:3}.jg-tp.juego.lado .tp-b{flex:1;padding:0 5px;gap:5px;font-size:12.5px}.jg-tp.juego.lado .tp-giro{flex:0 1 44px}.tp-giro .largo{display:none}.tp-previa,.tp-elegido .tp-b span{display:none}.tp-ali .tp-fos{grid-template-columns:repeat(3,minmax(0,1fr))}
.tp-cols{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px}.tp-eqs{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}.tp-op canvas{width:34px;height:34px}.tp-op svg{max-width:74px}.tp-ali{padding:8px 12px;gap:6px}.tp-ali h3{display:none}.tp-op{padding:4px 3px}.tp-eqs{--tp-3f:max(120px,calc(100vh - 250px))}.tp-elegido canvas{width:36px;height:36px}
.tp-ali-pie{flex-direction:row-reverse;justify-content:center;position:sticky;bottom:0;background:var(--tp-sup);padding:5px 0}.tp-ali-pie p{font-size:12.5px;max-width:34ch}.tp-prim{min-height:44px;font-size:18px}
}
@media(orientation:landscape) and (max-height:350px){.jg-tp.juego.lado .tp-marc{padding:1px 8px}.jg-tp.juego.lado .tp-marc b{font-size:26px}.jg-tp.juego.lado .tp-marc small{margin-top:0}.jg-tp.juego.lado .tp-est{padding:0;font-size:12.5px;line-height:1.2}.tp-ali{padding:4px 10px;gap:3px}.tp-elegido,.tp-tabs{margin-bottom:3px}.tp-elegido b{font-size:17px}.tp-elegido small,.tp-ali h4,.tp-ali-pie p,.tp-ali .tp-fos small{display:none}.tp-elegido label,.tp-elegido .tp-b{height:40px;min-height:40px}.tp-tabs button{min-height:34px}.tp-eqs{--tp-3f:max(116px,calc(100vh - 196px))}.tp-op svg{max-width:62px}.tp-op{font-size:11.5px;padding:3px 2px}}
/* Notebook bajo: todo el panel sin bajar */
@media(min-width:701px) and (min-height:521px) and (max-height:720px){.tp-ali{padding:10px 16px;gap:8px}.tp-ali h3{display:none}.tp-eqs{--tp-3f:clamp(240px,calc(100vh - 330px),400px)}.tp-prim{min-height:48px}.tp-previa{min-height:120px}}
.tp-fos .tp-op span{display:block;white-space:nowrap}.tp-ali .tp-fos .tp-op{padding-left:1px;padding-right:1px}
.tp-eq b i{font-style:normal;opacity:.5;margin:0 5px}
/* Dos contra dos: la fila de parejas le quita alto a los países, y en lo
   angosto los dos nombres van uno sobre otro en vez del país. */
@media(min-width:701px) and (min-height:521px){.tp-fos .tp-op span{font-size:12px}.tp-ali.dos h3{display:none}.tp-ali.dos .tp-eqs{--tp-3f:clamp(210px,calc(100vh - 440px),460px)}}
@media(max-width:700px) and (orientation:portrait){.tp-ali.dos .tp-eqs{--tp-3f:clamp(150px,calc(100vh - 510px),300px)}.tp-parejas>div{padding:6px 5px;font-size:14px}}
@media(max-width:700px),(orientation:landscape) and (max-height:520px){.tp-eq.dos b{white-space:normal}.tp-eq.dos b i,.tp-eq.dos small{display:none}.tp-eq.dos b span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}}
@media(orientation:landscape) and (max-height:520px){.tp-parejas>div{padding:3px 6px;font-size:13px}.tp-ali.dos:has(.tp-eqs) .tp-parejas small{display:none}.tp-ali.dos .tp-eqs{--tp-3f:max(100px,calc(100vh - 262px))}}
@media(prefers-reduced-motion:reduce){.tp-cartel>*,.tp-marc b.sube,.tp-eq.apura .tp-seg{animation:none}}
`;
export function ponEstilo() {
  if (document.getElementById("tpCss")) return;
  const s = document.createElement("style");
  s.id = "tpCss"; s.textContent = CSS.replace(/#B#/g, /\/juegos\/tapitas\//.test(location.pathname) ? "" : "juegos/tapitas/");
  document.head.appendChild(s);
}
