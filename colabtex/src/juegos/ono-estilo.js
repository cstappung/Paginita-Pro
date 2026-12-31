/* ONO — los estilos. Se ponen al abrir la primera sala, así que quien no
 * juega ONO no los baja con juegos.html. La mesa es oscura en los dos temas
 * a propósito, como el tapete de Flip 7: no hay gemelo en el bloque oscuro.
 * Lo compartido que cae dentro (`.jg-trampa`) se reviste con `:root .jg-ono`,
 * que pesa más que `html[data-tema=oscuro] .jg-trampa`.
 *
 * Presidente y Spicy usan los `.jg-un-*` de juegos.html, que eran los de este
 * juego: aquí todo es `.on-*` para que ninguno mueva al otro.
 */
import { TONO, logo } from "./ono-cartas.js";

const LETRA = "'Lilita One','Arial Black',system-ui,sans-serif";
const svgUrl = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
/* El logo a una tinta, estampado en el paño. */
const ESTAMPA = svgUrl(logo().replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`).replace(/stroke="#[0-9a-f]{6}"/g, `stroke="#fff"`));

const CSS = `
.jg-ono{--on-R:${TONO.R};--on-A:${TONO.A};--on-V:${TONO.V};--on-Z:${TONO.Z};--on-N:${TONO.N};position:relative;border-radius:20px;overflow:hidden;background:#0c0918;color:#f3efff;font-family:'IBM Plex Sans',system-ui,sans-serif;box-shadow:0 18px 50px #0c091840}
:root .jg-ono .jg-trampa{background:#3d1418;border-left-color:#ff6b5c;color:#ffb4a8;margin:0;border-radius:0}

/* ---------- las cartas ---------- */
.on-c{--w:62px;--k:var(--on-N);--k2:#1b1430;position:relative;display:block;box-sizing:border-box;width:var(--w);height:calc(var(--w)*1.5);border-radius:calc(var(--w)*.13);background:#fff;padding:calc(var(--w)*.045);flex-shrink:0;box-shadow:0 0 0 1px #0000002e,0 calc(var(--w)*.05) calc(var(--w)*.12) #0005;user-select:none;-webkit-user-select:none}
.on-c>svg{display:block;width:100%;height:100%;border-radius:calc(var(--w)*.095);background:linear-gradient(155deg,#ffffff4d 0 12%,#fff0 42%),radial-gradient(ellipse at 50% 115%,var(--k2),transparent 78%),var(--k)}
.on-c.c-R{--k:var(--on-R);--k2:#a00a28}.on-c.c-A{--k:var(--on-A);--k2:#e06a00}.on-c.c-V{--k:var(--on-V);--k2:#04693c}.on-c.c-Z{--k:var(--on-Z);--k2:#0b3bb8}
.on-c.c-N{--k:#2a1f4d;--k2:#0a0716}
.on-c .aro{stroke:#fff;stroke-width:9;opacity:.94}
.on-c .aron path{stroke-width:10}
.on-g{fill:#fff;stroke:#fff;stroke-linejoin:round;stroke-linecap:round}
.on-c .on-g{filter:drop-shadow(0 2.5px 0 #0000004d)}
.on-g .t{font-family:${LETRA};text-anchor:middle;stroke:#1a1030;stroke-width:7;paint-order:stroke;letter-spacing:-.5px}
.on-g .e{stroke-width:3.5}.on-g .f{stroke:none}
.on-g .h{fill:#1a1030;stroke:none}.on-g .s{stroke:#1a1030}.on-g .r{stroke:#1a1030}.on-g .c{stroke:#fff}
.on-c>u{position:absolute;right:6%;top:3%;font-size:calc(var(--w)*.24);line-height:1;text-decoration:none;filter:drop-shadow(0 1px 1px #000a)}
.on-c.mentira{background:repeating-linear-gradient(45deg,#fff 0 5px,#1a1030 5px 10px)}
.on-c.dorso>svg{background:radial-gradient(circle at 50% 42%,#4b37a0,#1b1145 72%)}
.on-c .ondas{stroke:#fff;stroke-width:5;opacity:.09}
.on-logo{display:block;width:100%;height:auto}

/* ---------- la escena ---------- */
@property --aura{syntax:'<color>';inherits:true;initial-value:#6b52d8}
.on-escena{--aura:#6b52d8;position:relative;height:clamp(560px,calc(100dvh - 150px),820px);overflow:hidden;isolation:isolate;transition:--aura .8s;touch-action:manipulation;
  background:radial-gradient(ellipse 70% 46% at 50% 34%,color-mix(in srgb,var(--aura) 34%,#120c26) 0%,#120c26 62%,#090613 100%)}
.on-escena[data-tinte=R]{--aura:${TONO.R}}.on-escena[data-tinte=A]{--aura:${TONO.A}}.on-escena[data-tinte=V]{--aura:${TONO.V}}.on-escena[data-tinte=Z]{--aura:${TONO.Z}}
.on-escena:after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse 60% 34% at 50% 104%,#ffd76a66,transparent 72%)}
.on-escena.mia:after{opacity:1}
.on-camara{position:absolute;inset:0}
.on-mundo,.on-aire{position:absolute;inset:0;perspective:1200px;perspective-origin:var(--cx) var(--cy)}
.on-aire{z-index:30;pointer-events:none}
.on-plano{position:absolute;left:var(--cx);top:var(--cy);width:0;height:0;transform-style:preserve-3d;transform:rotateX(var(--incl))}
.on-plano>*{position:absolute}

/* La mesa: canto, borde y paño, todo elipses centradas en (0,0). */
.on-canto,.on-borde,.on-tela{left:calc(-1*var(--rx) - var(--e,0px));top:calc(-1*var(--ry) - var(--e,0px));width:calc(2*(var(--rx) + var(--e,0px)));height:calc(2*(var(--ry) + var(--e,0px)));border-radius:50%}
.on-canto{--e:19px;background:#090514;transform:translateZ(-34px);box-shadow:0 26px 60px 20px #000c}
.on-canto.c2{background:#150d2b;transform:translateZ(-23px);box-shadow:none}
.on-canto.c1{background:#1f1440;transform:translateZ(-11px);box-shadow:none}
.on-borde{--e:19px;background:conic-gradient(from 200deg,#3b2a72,#1c1240 18%,#4b3790 34%,#1c1240 52%,#33246a 70%,#181038 84%,#3b2a72);box-shadow:inset 0 0 0 2px #ffffff1f,inset 0 0 0 13px #00000040}
.on-tela{overflow:hidden;box-shadow:0 0 0 3px color-mix(in srgb,var(--aura) 80%,#fff),0 0 26px 5px var(--aura),inset 0 0 70px #0009;transition:box-shadow .5s;background:var(--p)}
.on-tela:before,.on-ola:before{content:"";position:absolute;inset:0;background:repeating-radial-gradient(ellipse 50% 50% at 50% 50%,#fff0 0 8.6%,#ffffff12 8.8% 9.4%,#fff0 9.6% 10%)}
.on-tela:after{content:"";position:absolute;left:50%;top:21%;width:34%;height:20%;transform:translate(-50%,-50%);background:${ESTAMPA} center/contain no-repeat;opacity:.13}
.on-tela,.on-ola{--p:radial-gradient(ellipse at 50% 42%,#5642ad,#2c1f66 55%,#150e36)}
.on-tela.t-R,.on-ola.t-R{--p:radial-gradient(ellipse at 50% 42%,#d2283d,#871027 55%,#3f0615)}
.on-tela.t-A,.on-ola.t-A{--p:radial-gradient(ellipse at 50% 42%,#f7b020,#bd6f04 55%,#5a3003)}
.on-tela.t-V,.on-ola.t-V{--p:radial-gradient(ellipse at 50% 42%,#1a9d57,#0a5a38 55%,#042a1d)}
.on-tela.t-Z,.on-ola.t-Z{--p:radial-gradient(ellipse at 50% 42%,#2a6fe8,#133b9c 55%,#08194a)}
.on-ola{position:absolute;inset:0;background:var(--p)}

/* El aro del sentido: una circunferencia que gira, achatada a la elipse. En
   espejo (.inv) gira y apunta al revés. */
.on-led{width:400px;height:400px;left:-200px;top:-200px;transform:translateZ(1px) scale(calc(var(--rx)/200px*.88),calc(var(--ry)/200px*.88));transition:transform .7s cubic-bezier(.6,0,.3,1);pointer-events:none;opacity:0}
.on-escena.juega .on-led{opacity:.85}
.on-escena.inv .on-led{transform:translateZ(1px) scale(calc(var(--rx)/200px*-.88),calc(var(--ry)/200px*.88))}
.on-led svg{width:100%;height:100%;overflow:visible;animation:onGira 40s linear infinite}
.on-led path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.on-led .d{opacity:.35}
@keyframes onGira{to{transform:rotate(360deg)}}

/* El haz de luz hacia quien le toca. */
.on-foco{left:0;top:0;width:0;height:0;transition:opacity .4s;pointer-events:none;transform:translateZ(1px)}
.on-foco i{position:absolute;left:0;top:-52px;height:104px;width:var(--l,100px);transform-origin:0 50%;transform:rotate(var(--a,90deg));transition:transform .6s cubic-bezier(.5,0,.2,1),width .6s;
  background:linear-gradient(90deg,transparent 18%,color-mix(in srgb,var(--c,#ffd76a) 40%,#ffffff60) 62%,transparent);clip-path:polygon(0 48%,100% 0,100% 100%,0 52%);opacity:.8;filter:blur(4px)}
.on-foco.off{opacity:0}

/* Mazo, descarte y lo que hay escrito en el paño. */
.on-mazo{left:calc(-1*var(--sep) - var(--ct)/2);top:calc(var(--ct)*-.75);width:var(--ct);height:calc(var(--ct)*1.5);padding:0;border:0;background:none;color:inherit;transform-style:preserve-3d;cursor:default;-webkit-tap-highlight-color:transparent}
.on-mazo .on-c{--w:var(--ct);position:absolute;left:0;top:0;transform:translateZ(calc(var(--i)*3.2px));box-shadow:0 0 0 1px #00000040;transition:transform .25s cubic-bezier(.3,1.5,.5,1)}
.on-mazo .on-c:first-child{box-shadow:10px 12px 22px #0009}
.on-mazo.vivo{cursor:pointer}
.on-mazo.vivo .on-c:last-of-type{box-shadow:0 0 0 3px #ffe14d,0 0 30px #ffe14dcc;animation:onFlota 1.5s ease-in-out infinite}
.on-mazo.vivo:hover .on-c:last-of-type{transform:translateZ(46px) rotateZ(-4deg);animation:none}
.on-mazo:focus-visible{outline:3px solid #ffe14d;outline-offset:6px;border-radius:12px}
@keyframes onFlota{0%,100%{transform:translateZ(18px)}50%{transform:translateZ(30px)}}
.on-pila{left:var(--sep);top:0;width:0;height:0;transform-style:preserve-3d}
.on-pila .on-c{--w:var(--ct);position:absolute;left:calc(var(--ct)/-2);top:calc(var(--ct)*-.75);transform:translate3d(var(--dx,0px),var(--dy,0px),var(--z,0px)) rotateZ(var(--g,0deg))}
.on-pila .on-c.vieja{filter:brightness(.82)}
.on-pila .on-c:last-child{box-shadow:0 0 0 1px #0004,6px 9px 18px #0008}
.on-pila .on-c.espera{visibility:hidden}
.on-pila .on-c.golpe{animation:onGolpe .34s cubic-bezier(.2,1.6,.4,1)}
@keyframes onGolpe{from{scale:1.13}40%{scale:.965}}
.on-sombra{left:calc(var(--ct)/-2);top:calc(var(--ct)*-.75);width:var(--ct);height:calc(var(--ct)*1.5);border-radius:14%;background:#000;filter:blur(7px);pointer-events:none}
.on-onda{left:calc(var(--ct)*-.8);top:calc(var(--ct)*-.8);width:calc(var(--ct)*1.6);height:calc(var(--ct)*1.6);border-radius:50%;box-sizing:border-box;border:7px solid var(--o);box-shadow:0 0 26px var(--o),inset 0 0 26px var(--o);pointer-events:none;--o:#fff}
.on-onda.t-R{--o:#ff7b83}.on-onda.t-A{--o:#ffe08a}.on-onda.t-V{--o:#6ff0a6}.on-onda.t-Z{--o:#8fc0ff}
.on-zona{left:calc(var(--sep) - var(--ct)*.72);top:calc(var(--ct)*-.97);width:calc(var(--ct)*1.44);height:calc(var(--ct)*1.94);border-radius:calc(var(--ct)*.2);border:3px dashed #fff;box-sizing:border-box;opacity:0;transition:opacity .15s,scale .15s;transform:translateZ(1px);pointer-events:none}
.on-escena.arrastra .on-zona{opacity:.6}.on-escena.arrastra.cae .on-zona{opacity:1;scale:1.06;background:#ffffff24}
.on-letrero{left:0;top:calc(var(--ct)*1.06);transform:translate(-50%,-50%) translateZ(1px);display:flex;align-items:center;gap:.4em;white-space:nowrap;font:400 calc(var(--ct)*.27)/1 ${LETRA};letter-spacing:.08em;text-transform:uppercase;color:#fff;opacity:.88;text-shadow:0 2px 0 #0005;pointer-events:none}
.on-letrero svg{width:.72em;height:.72em;fill:#fff;overflow:visible}
.on-aviso{left:0;top:0;transform:translate(-50%,-50%) translateZ(1px);white-space:nowrap;font:400 22px/1 ${LETRA};letter-spacing:.04em;opacity:.8}
.on-vuelo{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d;will-change:transform}
.on-naipe{position:absolute;left:calc(var(--ct)/-2);top:calc(var(--ct)*-.75);width:var(--ct);height:calc(var(--ct)*1.5);transform-style:preserve-3d}
.on-naipe .on-c{--w:var(--ct);position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.on-naipe .cruz{transform:rotateY(180deg)}

/* Lo acumulado (+6, +10…), de pie sobre el descarte. */
.on-pena{position:absolute;z-index:6;left:0;top:0;transform:translate(-50%,-50%);pointer-events:none;font:400 calc(var(--ct)*.56)/1 ${LETRA};color:#fff;-webkit-text-stroke:9px #b3001f;paint-order:stroke;filter:drop-shadow(0 0 18px #ff2a4d);animation:onLatido .9s ease-in-out infinite}
@keyframes onLatido{50%{scale:1.13}}

/* ---------- los asientos ---------- */
.on-asientos{position:absolute;inset:0;z-index:5;pointer-events:none}
.on-asiento{--c:#888;position:absolute;left:0;top:0;width:0;height:0;transition:transform .5s,opacity .4s,filter .4s}
.on-asiento>div{position:absolute;left:0;top:0;transform:translate(-50%,-58%);display:grid;justify-items:center;pointer-events:auto}
.on-asiento.fuera,.on-asiento.elim{opacity:.45;filter:grayscale(.9)}
.on-ava{position:relative;display:grid;place-items:center;width:var(--av);height:var(--av);border-radius:50%;box-shadow:0 0 0 3px #150e2c,0 8px 18px #000a;transition:box-shadow .3s}
.on-ava>span{display:grid;place-items:center;width:100%;height:100%;border-radius:50%}
.on-ava .jg-av{--t:var(--av)!important}
.on-ava .on-foto{overflow:hidden;background:var(--c);font:700 calc(var(--av)*.42) system-ui;color:#fff}.on-ava img{width:100%;height:100%;object-fit:cover}
.on-asiento.turno .on-ava{box-shadow:0 0 0 3px #150e2c,0 0 0 6px var(--c),0 0 30px 6px var(--c)}
.on-asiento.turno .on-ava:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:3px solid var(--c);animation:onPulso 1.5s ease-out infinite}
@keyframes onPulso{to{transform:scale(1.55);opacity:0}}
.on-asiento.gana .on-ava{box-shadow:0 0 0 3px #150e2c,0 0 0 6px #ffd23f,0 0 36px 8px #ffd23f}
.on-abanico{position:relative;height:calc(var(--av)*.62);width:var(--av);margin-top:calc(var(--av)*-.24);z-index:1}
.on-abanico i{--w:calc(var(--av)*.46);position:absolute;left:50%;bottom:0;width:var(--w);height:calc(var(--w)*1.5);margin-left:calc(var(--w)/-2);box-sizing:border-box;border-radius:14%;border:1.5px solid #fff;background:radial-gradient(ellipse 34% 34% at 50% 50%,#1b1145 0 52%,#ffd23f 56% 76%,#0000 80%),radial-gradient(circle,#4b37a0,#1b1145);box-shadow:0 2px 5px #0008;transform-origin:50% 160%;transform:rotate(calc((var(--k) - (var(--n) - 1)/2)*var(--p)));transition:transform .4s cubic-bezier(.3,1.4,.5,1)}
.on-placa{position:relative;z-index:2;display:flex;align-items:center;gap:6px;max-width:128px;margin-top:-7px;padding:3px 4px 3px 10px;border-radius:100px;background:#150e2cee;box-shadow:0 0 0 1px #ffffff24,0 4px 12px #0008;font-weight:600;font-size:12.5px;line-height:1.2}
.on-placa span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.on-n{display:grid;place-items:center;min-width:22px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:100px;background:#fff;color:#150e2c;font:400 13px/1 ${LETRA}}
.on-n.late{animation:onCuenta .3s cubic-bezier(.3,1.6,.5,1)}
@keyframes onCuenta{from{scale:1.7}}
.on-asiento.uno .on-n{background:var(--on-R);color:#fff}
.on-asiento.uno .on-ava:before{content:"";position:absolute;inset:-14px;border-radius:50%;background:radial-gradient(circle,#ff3d5a99 40%,transparent 70%);z-index:-1;animation:onLatido .8s ease-in-out infinite}
.on-marcas{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:4px;max-width:140px}
.on-marca{padding:2px 7px;border-radius:100px;background:#150e2ccc;color:#d6cdf2;font-weight:600;font-size:10.5px;white-space:nowrap}
.on-marca.olvido{background:#4a3500;color:#ffd76a}.on-marca.elim{background:#4a0d18;color:#ffabb4}
.on-marca.moneda{font-size:12px}.on-marca.usada{opacity:.4;filter:grayscale(1)}
.on-pilla{position:relative;font:400 14px/1 ${LETRA};letter-spacing:.03em;padding:8px 13px;border:0;border-radius:100px;background:var(--on-R);color:#fff;cursor:pointer;box-shadow:0 0 0 3px #fff,0 0 24px #ff3d5a;animation:onLatido .7s ease-in-out infinite}
.on-pilla:disabled{opacity:.5;animation:none}
.on-pilla:after{content:"";position:absolute;inset:-9px}
.on-tapa{position:absolute;left:100%;top:8px;display:flex;align-items:center;gap:3px}.on-tapa .on-c{--w:32px}.on-tapa b.ok{color:#5fe39a}.on-tapa b.no{color:#ff7a86}
.on-asiento.der .on-tapa{left:auto;right:100%}
.on-asiento.elige{z-index:4;cursor:pointer}
.on-asiento.elige>div{cursor:pointer}
.on-asiento.elige .on-ava{box-shadow:0 0 0 3px #150e2c,0 0 0 6px #ffe14d,0 0 30px 6px #ffe14d;animation:onLatido .9s ease-in-out infinite}
/* Yo: la placa sola, a la izquierda de mi mano. */
.on-asiento.yo>div{transform:none;display:flex;align-items:center;gap:0}
.on-asiento.yo .on-ava{--av:40px;width:40px;height:40px;z-index:3}.on-asiento.yo .on-placa{margin:0 0 0 -12px;padding-left:18px}
.on-asiento.yo .on-marcas{position:absolute;left:0;bottom:calc(100% + 6px);flex-wrap:nowrap;margin:0}

/* ---------- arriba: de quién es el turno ---------- */
.on-alto{position:absolute;z-index:8;left:0;right:0;top:0;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:12px 14px;pointer-events:none}
.on-fase{font:400 20px/1.15 ${LETRA};letter-spacing:.02em;text-shadow:0 2px 0 #0007;min-width:0}
.on-escena.mia .on-fase{color:#ffe14d}
.on-ult{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:4px;font:500 12px/1.35 'IBM Plex Sans',system-ui,sans-serif;letter-spacing:0;color:#c9bfe8;text-shadow:0 1px 2px #000;animation:onEntra .35s ease-out}
@keyframes onEntra{from{opacity:0;transform:translateX(-10px)}}
.on-modo{flex-shrink:0;display:flex;align-items:center;gap:6px;padding:5px 11px;border-radius:100px;background:#150e2cb8;font-weight:600;font-size:12px;color:#d6cdf2}
.on-modo:empty{display:none}

/* ---------- la mano ---------- */
.on-mano{position:absolute;z-index:12;left:0;right:0;bottom:0;height:var(--mh,150px);touch-action:none;-webkit-tap-highlight-color:transparent}
.on-mano.vacia{display:none}
.on-hueco{--w:var(--cw);position:absolute;left:50%;top:0;width:var(--cw);height:calc(var(--cw)*1.5);margin-left:calc(var(--cw)/-2);padding:0;border:0;background:none;transform-origin:50% 50%;transition:transform .26s cubic-bezier(.25,1.25,.5,1);touch-action:none;cursor:default;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;outline:none}
.on-hueco.llega{visibility:hidden}
.on-hueco.ok{cursor:grab}
.on-hueco .on-c{--w:var(--cw);pointer-events:none;transition:filter .25s,box-shadow .2s}
.on-hueco.ok .on-c{box-shadow:0 0 0 2px #ffe14d,0 0 18px #ffe14d80,0 6px 14px #0007}
.on-hueco.no .on-c{filter:brightness(.56) saturate(.75)}
.on-hueco.alto .on-c{box-shadow:0 0 0 1px #0003,0 16px 26px #000a}
.on-hueco.alto.no .on-c{filter:brightness(.8)}
.on-hueco.ok.alto .on-c,.on-hueco.sel .on-c{box-shadow:0 0 0 3px #ffe14d,0 0 32px #ffe14dbb,0 18px 30px #000a}
.on-hueco:focus-visible .on-c{box-shadow:0 0 0 4px #fff,0 0 0 7px #1f7bff}
.on-hueco.lleva{transition:none;cursor:grabbing;z-index:200!important}
.on-hueco.niega .on-c{animation:onNiega .34s}
@keyframes onNiega{20%{translate:-7px 0}45%{translate:6px 0}70%{translate:-4px 0}}
.on-nota-mano{position:absolute;z-index:12;left:50%;bottom:24px;transform:translateX(-50%);width:min(92%,460px);text-align:center;font-size:13.5px;color:#d6cdf2}
.on-nota-mano .jg-trampa{border-radius:12px}

/* El botón ¡ONO!: el logo entero, para acertarle con el pulgar. */
.on-canta{position:absolute;z-index:14;right:16px;bottom:calc(var(--mh,150px) + 10px);width:104px;padding:15px 13px;border-radius:26px;border:3px solid #ffffff59;background:#1b1145ee;box-shadow:0 8px 22px #000a;cursor:pointer;transition:transform .15s,background .2s,border-color .2s;-webkit-tap-highlight-color:transparent}
.on-canta small{display:block;margin-top:5px;font:600 10.5px/1.1 'IBM Plex Sans',system-ui,sans-serif;color:#d6cdf2;white-space:nowrap}
.on-canta:hover{transform:scale(1.05)}.on-canta:active{transform:scale(.95)}
.on-canta.on{border-color:#ffe14d;background:#4a3500;box-shadow:0 0 28px #ffe14d88}.on-canta.on small{color:#ffe14d}
.on-canta.ya{border-color:var(--on-R);background:#fff;box-shadow:0 0 36px #ff3d5a;animation:onLatido .6s ease-in-out infinite}.on-canta.ya small{color:#b3001f}.on-canta.ya path[fill]:not([fill=none]){fill:#150e2c}

/* ---------- lo que me toca decidir ---------- */
.on-pie{position:absolute;z-index:13;left:0;right:0;bottom:calc(var(--mh,150px) + 10px);display:grid;justify-items:center;padding:0 12px;pointer-events:none}
.on-panel{display:grid;justify-items:center;gap:8px;max-width:min(620px,100%);box-sizing:border-box;text-align:center}
.on-panel.caja{padding:12px 14px;border-radius:18px;background:#150e2cf2;box-shadow:0 0 0 1px #ffffff24,0 14px 34px #000b;pointer-events:auto}
.on-panel button{pointer-events:auto}
.on-dice{padding:5px 13px;border-radius:14px;background:#150e2cd9;color:#e2dbf7;font-size:13px;line-height:1.35}
.on-caja-t{font-size:13.5px;line-height:1.4;color:#e2dbf7}.on-caja-t b{color:#fff}
.on-fila{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}
.on-boton{font:600 14px/1.2 'IBM Plex Sans',system-ui,sans-serif;min-height:42px;padding:9px 18px;border-radius:14px;border:0;background:#3a2b74;color:#fff;cursor:pointer;box-shadow:0 4px 0 #1b1240,0 8px 18px #0007;transition:transform .1s,box-shadow .1s,filter .15s;-webkit-tap-highlight-color:transparent}
.on-boton:hover:not(:disabled){filter:brightness(1.14)}.on-boton:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #1b1240}
.on-boton:disabled{opacity:.5;cursor:default}
.on-boton:focus-visible,.on-canta:focus-visible,.on-pilla:focus-visible{outline:3px solid #fff;outline-offset:2px}
.on-boton small{font-weight:500;opacity:.8}
.on-boton.oro{background:#ffc93c;color:#2a1800;box-shadow:0 4px 0 #b57a00,0 8px 18px #0007}
.on-boton.malo{background:var(--on-R);box-shadow:0 4px 0 #8c0e1e,0 8px 18px #0007}
.on-boton.suave{background:none;box-shadow:none;color:#c9bfe8;min-height:36px;padding:6px 12px}
.on-boton.sel{background:#6a4a00;box-shadow:0 0 0 2px #ffe14d}
.on-boton.moneda{display:grid;gap:3px;max-width:240px;text-align:left}.on-boton.moneda small{font-size:12px}
.on-anuncios{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;max-height:min(34vh,250px);overflow-y:auto;padding:4px;touch-action:pan-y}
.on-anuncios button{padding:0;border:0;background:none;cursor:pointer;border-radius:7px}
.on-anuncios .on-c{--w:38px;transition:transform .12s}.on-anuncios button:hover .on-c{transform:translateY(-4px)}
.on-anuncios .verdad .on-c{box-shadow:0 0 0 3px #5fe39a}

/* La rueda para pedir color: la O del logo, en cuatro gajos. */
.on-velo{position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:#07040fb3;animation:onVelo .2s}
@keyframes onVelo{from{opacity:0}}
.on-rueda{position:absolute;left:var(--cx);top:var(--cy);width:var(--rd);height:var(--rd);--rd:min(300px,74vw,56vh);margin:calc(var(--rd)/-2) 0 0 calc(var(--rd)/-2);animation:onRueda .38s cubic-bezier(.2,1.5,.4,1)}
@keyframes onRueda{from{transform:scale(.3) rotate(-120deg);opacity:0}}
.on-gajo{position:absolute;width:49%;height:49%;border:0;padding:0;background:var(--k);cursor:pointer;color:#fff;font:400 calc(var(--rd)*.07)/1 ${LETRA};letter-spacing:.03em;transition:transform .16s cubic-bezier(.3,1.6,.5,1),filter .15s;-webkit-tap-highlight-color:transparent;text-shadow:0 2px 0 #0004;text-transform:capitalize}
.on-gajo:nth-child(1){left:0;top:0;border-radius:100% 0 0 0;--k:var(--on-R);transform-origin:100% 100%}
.on-gajo:nth-child(2){right:0;top:0;border-radius:0 100% 0 0;--k:var(--on-A);transform-origin:0 100%}
.on-gajo:nth-child(3){left:0;bottom:0;border-radius:0 0 0 100%;--k:var(--on-V);transform-origin:100% 0}
.on-gajo:nth-child(4){right:0;bottom:0;border-radius:0 0 100% 0;--k:var(--on-Z);transform-origin:0 0}
.on-gajo:hover:not(:disabled),.on-gajo:focus-visible{transform:scale(1.09);filter:brightness(1.12);outline:none;z-index:1}
.on-gajo:active{transform:scale(1.02)}
.on-gajo span{position:absolute;display:grid;justify-items:center;gap:5px}
.on-gajo svg{width:1.3em;height:1.3em;fill:#fff;overflow:visible}
.on-gajo:nth-child(1) span{left:22%;top:32%}.on-gajo:nth-child(2) span{right:16%;top:32%}.on-gajo:nth-child(3) span{left:22%;bottom:32%}.on-gajo:nth-child(4) span{right:26%;bottom:32%}
.on-cubo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:36%;height:36%;border-radius:50%;border:0;background:#150e2c;color:#e2dbf7;font:600 13px/1.2 'IBM Plex Sans',system-ui,sans-serif;cursor:pointer;z-index:2;box-shadow:0 0 0 6px #07040f}.on-cubo:disabled{font-size:34px;cursor:default}
.on-escena.mira .on-pie{bottom:8px}
.on-escena:has(.caja) .on-asiento.yo{opacity:0}
.on-pregunta{position:absolute;left:50%;top:calc(var(--cy) - min(300px,74vw,56vh)/2 - 46px);transform:translateX(-50%);font:400 24px/1 ${LETRA};white-space:nowrap;text-shadow:0 2px 0 #000}

/* ---------- lo que pasa encima ---------- */
.on-chispas{position:absolute;inset:0;width:100%;height:100%;z-index:31;pointer-events:none}
.on-rotulos{position:absolute;inset:0;z-index:32;pointer-events:none;overflow:hidden}
.on-rotulo{position:absolute;display:grid;justify-items:center;gap:2px;font:400 clamp(40px,8vw,84px)/.95 ${LETRA};letter-spacing:.02em;color:#fff;-webkit-text-stroke:12px #150e2c;paint-order:stroke;white-space:nowrap;text-align:center;filter:drop-shadow(0 10px 18px #000a)}
.chico .on-rotulo{font-size:46px;-webkit-text-stroke-width:9px}
.on-rotulo svg{width:1.5em;height:1.5em;overflow:visible}
.on-rotulo .on-logo{width:clamp(210px,38vw,400px);height:auto;filter:drop-shadow(0 0 0 #000) drop-shadow(0 6px 0 #150e2c)}
.on-rotulo.R{color:#ff8a90}.on-rotulo.A{color:#ffd45e}.on-rotulo.V{color:#6ff0a6}.on-rotulo.Z{color:#8fc0ff}.on-rotulo.malo{color:#ff6b78}
.on-grito{position:absolute;padding:7px 14px;border-radius:100px;font:400 17px/1 ${LETRA};letter-spacing:.02em;white-space:nowrap;background:#fff;color:#150e2c;box-shadow:0 6px 18px #000a}
.on-grito.oro{background:#ffd23f;font-size:21px}.on-grito.malo{background:var(--on-R);color:#fff}.on-grito.bien{background:var(--on-V);color:#fff}
.on-grito.turno{background:#ffe14d;font-size:20px}.on-grito.suave{background:#2a1f4d;color:#d6cdf2;font-size:14px}
.on-grito.suma{font-size:26px;background:none;box-shadow:none;color:#fff;-webkit-text-stroke:7px var(--on-R);paint-order:stroke}

/* ---------- el historial, bajo la mesa ---------- */
.on-hist{padding:12px 18px 16px;background:#0c0918;font-size:12.5px;color:#a89ccb;display:grid;gap:4px}.on-hist:empty{display:none}
.on-hist b{color:#f3efff;font-size:13px}

/* ---------- tamaños ---------- */
@media(max-width:720px){
  .on-escena{height:clamp(540px,calc(100svh - 118px),800px)}
}
.chico .on-placa{max-width:78px;font-size:11px;padding:2px 3px 2px 8px;gap:4px;margin-top:-6px}
.chico .on-n{min-width:19px;height:17px;font-size:11.5px;padding:0 4px}
.chico .on-asiento.yo .on-placa{max-width:120px;font-size:12px}
.chico .on-marcas{max-width:96px}.chico .on-marca{font-size:9.5px;padding:2px 6px}
.chico .on-fase{font-size:18px}.chico .on-ult{font-size:11.5px;max-width:52vw}
.chico .on-modo{font-size:11px;padding:4px 9px}
.chico .on-canta{width:84px;padding:12px 10px;right:10px;border-radius:22px}
.chico .on-dice{font-size:12.5px}
.chico .on-pie{padding:0 10px}
.chico .on-grito{font-size:15px;padding:6px 12px}.chico .on-grito.oro,.chico .on-grito.turno{font-size:18px}.chico .on-grito.suma{font-size:24px;padding:0}
.bajo .on-alto{padding:6px 12px}.bajo .on-fase{font-size:16px}.bajo .on-ult{font-size:11px}
.bajo .on-canta{width:78px;padding:9px 9px;border-radius:18px;bottom:calc(var(--mh,110px) + 4px)}
.bajo .on-pie{bottom:calc(var(--mh,110px) + 2px)}.bajo .on-panel:not(.caja){grid-auto-flow:column;align-items:center}.bajo .on-letrero{display:none}.bajo .on-dice{font-size:12px;padding:5px 12px}.bajo .on-boton{min-height:36px;padding:6px 14px}

/* Pantalla completa de la sala (⛶): la mesa llena la ventana y el chat
   flota encima, a la izquierda y por sobre la mano. */
html.jg-inm .jg-partida-layout:has(.jg-ono){display:flex;flex-direction:column;align-items:stretch;min-height:0;padding:0}
html.jg-inm .jg-partida-juego:has(.jg-ono){flex:1;min-height:0;display:flex;flex-direction:column}
html.jg-inm #jgHost:has(.jg-ono){flex:1;min-height:0;display:flex;flex-direction:column}
html.jg-inm .jg-ono{flex:1;min-height:0;border-radius:0;box-shadow:none;display:flex;flex-direction:column}
html.jg-inm .jg-ono .on-escena{height:auto;flex:1;min-height:0}
html.jg-inm .jg-ono .on-hist{display:none}
html.jg-inm .jg-partida-layout:has(.jg-ono)>.jg-chat{bottom:calc(var(--on-mano,150px) + 12px + env(safe-area-inset-bottom))}
html.jg-inm .jg-partida-layout:has(.on-escena.bajo)>.jg-chat{bottom:calc(12px + env(safe-area-inset-bottom))}
html.jg-inm .on-asiento.yo{margin-left:52px}
@media(prefers-reduced-motion:reduce){.on-led svg{animation:none}}
`;

export function ponEstilo() {
  if (document.getElementById("onoEstilo")) return;
  const s = document.createElement("style");
  s.id = "onoEstilo";
  s.textContent = CSS;
  document.head.appendChild(s);
}
