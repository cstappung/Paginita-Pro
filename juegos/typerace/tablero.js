/* Type Race — el tablero de la carrera: la escena (pista.js) con lo que va
   encima (la torre de puestos, el escudo con mi lugar, el semáforo, los
   avisos), la ruta con todos y el panel de abajo, donde va la caja de
   escribir o los resultados. Lo comparten la sala y el modo de un jugador;
   no sabe de reglas ni de red: le dicen el orden y él lo muestra.

   Todo el lenguaje visual es el de una carretera chilena: letreros verdes,
   escudo de ruta, amarillo de demarcación y la letra de las señales
   (Overpass). Inyecta su CSS una vez; los colores salen de variables con su
   versión clara y oscura (`html[data-tema=oscuro]`, el mismo atributo en
   juegos.html y en el marco del Solo Club). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./pista.js"));
  else raiz.TypeRaceTablero = fabrica(raiz.TypeRacePista);
})(typeof globalThis !== "undefined" ? globalThis : this, function (Pista) {
  "use strict";
  const CSS = `
.trc{scroll-margin:10px 0;--tr-fondo:#fffaf0;--tr-panel:#f3ead7;--tr-linea:#dccfb4;--tr-texto:#231c2c;--tr-suave:#6d6474;--tr-pend:#574f60;--tr-tenue:#6f6778;--tr-hecha:#1f8a55;--tr-mal:#d3322c;--tr-toca:#231c2c14;--tr-acento:#d3322c;--tr-turbo:#ffcf3f;--tr-turbo-tinta:#4c3300;--tr-rayo:#d9480f;--verde:#0b7a4b;--amarillo:#ffcf3f;
  position:relative;display:flex;flex-direction:column;overflow:hidden;border-radius:16px;background:var(--tr-fondo);color:var(--tr-texto);font:600 15px/1.4 "Overpass","IBM Plex Sans",system-ui,sans-serif;text-align:left}
html[data-tema=oscuro] .trc{--tr-fondo:#1c1926;--tr-panel:#272334;--tr-linea:#3c364c;--tr-texto:#f6f2ff;--tr-suave:#aaa3bb;--tr-pend:#cfc9dd;--tr-tenue:#a7a0b8;--tr-hecha:#5cc78e;--tr-mal:#e5484d;--tr-toca:#ffffff1c;--tr-acento:#ffcf3f}
.trc *{box-sizing:border-box}
.trc-cab{display:flex;align-items:center;gap:8px 14px;padding:9px 14px;background:var(--verde);color:#fff;min-height:44px}
.trc-cab b{font-weight:800;font-size:16px}
.trc-tit{flex:1;min-width:0;display:flex;align-items:center;gap:10px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.trc-tit small{font-size:13px;opacity:.86;overflow:hidden;text-overflow:ellipsis}
.trc-km{display:inline-flex;gap:4px;flex-shrink:0}
.trc-km i{width:22px;height:20px;border-radius:4px;border:1.6px solid #ffffffb0;display:grid;place-items:center;font-weight:800;font-style:normal;font-size:12px;line-height:1;padding-top:2px}
.trc-km i.ya{background:#ffffff40}.trc-km i.toca{background:var(--amarillo);border-color:var(--amarillo);color:#231c2c}
.trc-reloj{font-weight:900;font-size:20px;font-variant-numeric:tabular-nums;min-width:2.9em;text-align:right;padding-top:3px}
.trc-salir{font:800 14px/1 "Overpass",system-ui,sans-serif;background:#ffffff26;color:#fff;border:0;border-radius:7px;padding:9px 12px 7px;cursor:pointer;flex-shrink:0}.trc-salir:hover{background:#ffffff40}.trc-salir:focus-visible{outline:3px solid var(--amarillo);outline-offset:2px}
.trc-reloj.urge{background:#fff;color:#d3322c;border-radius:6px;padding:3px 8px 0}
.trc-escena{position:relative;height:clamp(230px,33vw,310px);background:#2a1a4a;overflow:hidden;flex-shrink:0}
.trc-escena>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.trc-torre{position:absolute;left:10px;top:10px;width:176px;background:var(--verde);border:2px solid #fff;border-radius:8px;box-shadow:0 0 0 2px var(--verde),0 6px 16px #0005;color:#fff;overflow:hidden;margin:2px;transition:height .2s}
.trc-torre:empty,.trc-torre.no{display:none}
.trc-fila{position:absolute;left:0;right:0;top:0;height:var(--f);display:flex;align-items:center;gap:6px;padding:0 8px 0 5px;font-weight:700;font-size:calc(var(--f)*.56);line-height:1;transition:transform .38s cubic-bezier(.3,1.3,.5,1);white-space:nowrap}
.trc-fila b{width:1.55em;text-align:center;font-weight:900;border-radius:3px;background:var(--c);color:var(--ct);padding:.28em 0 .1em}
.trc-fila span{flex:1;overflow:hidden;text-overflow:ellipsis;padding-top:.2em}
.trc-fila em{font-style:normal;font-variant-numeric:tabular-nums;opacity:.9;font-size:.88em;padding-top:.2em}
.trc-fila.yo{background:var(--amarillo);color:#231c2c}
.trc-fila.fuera{opacity:.45;text-decoration:line-through}
.trc-escudo{position:absolute;right:12px;top:10px;width:86px;height:96px;filter:drop-shadow(0 5px 10px #0006);--e:#0b57a4;--et:#fff}
.trc-escudo[data-p="1"]{--e:#f3b51b;--et:#231c2c}.trc-escudo[data-p="2"]{--e:#aeb9c7;--et:#231c2c}.trc-escudo[data-p="3"]{--e:#cd7b42;--et:#fff}
.trc-escudo svg{position:absolute;inset:0;width:100%;height:100%}
.trc-escudo b{position:absolute;inset:14px 0 auto;text-align:center;font-weight:900;font-size:48px;line-height:1;color:var(--et)}
.trc-escudo b sup{font-size:.42em;vertical-align:baseline;position:relative;top:-.95em;margin-left:1px}
.trc-escudo small{position:absolute;left:0;right:0;bottom:15px;text-align:center;font-weight:800;font-size:12px;color:var(--et)}
.trc-escudo.sube{animation:trcSube .5s cubic-bezier(.3,1.5,.5,1)}.trc-escudo.baja{animation:trcBaja .45s ease-out}
.trc-escudo.no{display:none}
@keyframes trcSube{0%{transform:translateY(16px) scale(1.35)}100%{transform:none}}
@keyframes trcBaja{30%{transform:translateY(9px) rotate(-5deg)}60%{transform:rotate(3deg)}}
.trc-avisos{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;width:max-content;max-width:calc(100% - 300px)}
.trc-aviso{background:#17121de8;color:#fff;border-radius:8px;padding:8px 14px 5px;font-weight:800;font-size:16px;animation:trcAviso 2.1s ease both;text-align:center}
.trc-aviso.sube{background:#0b7a4b;box-shadow:inset 0 0 0 2px #fff}.trc-aviso.baja{background:#a32a25}.trc-aviso.turbo{background:#17121d;color:var(--amarillo);box-shadow:inset 0 0 0 2px var(--amarillo)}.trc-aviso.zona{background:#0b7a4b;box-shadow:inset 0 0 0 2px #fff;font-size:18px}
@keyframes trcAviso{0%{transform:translateY(-14px) scale(.9);opacity:0}9%{transform:none;opacity:1}80%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}
.trc-luces{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;gap:12px;background:#17121d;border-radius:16px;padding:13px 16px;box-shadow:0 10px 30px #0008,inset 0 0 0 2px #ffffff22}
.trc-luces.no{display:none}
.trc-luces i{width:46px;height:46px;border-radius:50%;background:#3a3342;box-shadow:inset 0 4px 8px #0008}
.trc-luces i.si{background:#ff4438;box-shadow:0 0 22px #ff4438a0,inset 0 -5px 8px #0004}
.trc-luces.ya{animation:trcYa .7s ease-in both .35s}.trc-luces.ya i{background:#3ddc84;box-shadow:0 0 26px #3ddc84c0,inset 0 -5px 8px #0004}
@keyframes trcYa{to{opacity:0;transform:translate(-50%,-90%)}}
.trc-ruta{position:relative;height:34px;background:#35303f;flex-shrink:0;overflow:hidden}
.trc-ruta::before{content:"";position:absolute;left:16px;right:40px;top:50%;height:2px;background:repeating-linear-gradient(90deg,#ffd76a 0 14px,transparent 14px 24px)}
.trc-ruta .fin{position:absolute;right:12px;top:5px;width:16px;height:24px;background:conic-gradient(#fff 25%,#17121d 0 50%,#fff 0 75%,#17121d 0) 0 0/8px 8px;border-radius:2px}
.trc-ruta .pt{position:absolute;top:50%;left:calc(16px + (100% - 56px)*var(--a,0));width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:5px;background:var(--c);border:2px solid #17121d;font:900 10px/15px "Overpass",sans-serif;text-align:center;color:var(--ct);transition:left .35s linear}
.trc-ruta .pt.yo{width:24px;height:24px;margin:-12px 0 0 -12px;line-height:21px;font-size:12px;border-color:#fff;z-index:2}
.trc-ruta .pt.fuera{display:none}
.trc-panel{padding:14px 22px 18px;position:relative;flex:1}
.trc-datos{display:flex;flex-wrap:wrap;align-items:center;gap:4px 24px;min-height:34px;margin-bottom:6px;color:var(--tr-suave);font-size:14px}
.trc-datos span{display:inline-flex;align-items:baseline;gap:5px}
.trc-datos b{font-weight:900;font-size:24px;line-height:1;color:var(--tr-texto);font-variant-numeric:tabular-nums}
.trc-datos .racha.arde b{color:var(--tr-rayo)}html[data-tema=oscuro] .trc-datos .racha.arde b{color:var(--amarillo)}
.trc-datos .der{margin-left:auto}
.trc-pista-txt{margin:8px 0 0;min-height:1.4em;color:var(--tr-suave);font-size:14px}
.trc-pista-txt.mal{color:var(--tr-mal);font-weight:800}html[data-tema=oscuro] .trc-pista-txt.mal{color:#ff8f8f}
.trc [hidden]{display:none!important}
.trc-extra{animation:trcEntra .3s ease both}
@keyframes trcEntra{from{opacity:0;transform:translateY(8px)}}
.trc h3{margin:0 0 10px;font-weight:900;font-size:22px;line-height:1.2}
.trc h3 small{font-weight:700;font-size:15px;color:var(--tr-suave);margin-left:8px}
.trc-consejos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0;padding:0;list-style:none}
.trc-consejos li{background:var(--tr-panel);border-radius:10px;padding:12px 14px;font-size:14px}
.trc-consejos b{display:block;font-weight:900;font-size:16px;margin-bottom:3px}
.trc-consejos kbd{font:700 13px "Overpass Mono",monospace;background:var(--tr-turbo);color:#4c3300;border-radius:4px;padding:2px 6px 0}
.trc-btn{font:800 16px/1 "Overpass",system-ui,sans-serif;background:var(--verde);color:#fff;border:0;border-radius:9px;padding:14px 20px 11px;cursor:pointer;box-shadow:inset 0 0 0 2px #fff,0 0 0 2px var(--verde);margin:2px}
.trc-btn:hover{filter:brightness(1.12)}.trc-btn:active{transform:translateY(1px)}
.trc-btn:focus-visible{outline:3px solid var(--amarillo);outline-offset:4px}
.trc-btn.dos{background:var(--tr-panel);color:var(--tr-texto);box-shadow:inset 0 0 0 2px var(--tr-linea)}
.trc-btn:disabled{opacity:.6;cursor:default;filter:none}
.trc-btns{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:16px}
.trc-btns small{color:var(--tr-suave);font-size:14px}
.trc-tabla{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}
.trc-tabla th{font-weight:700;font-size:13px;color:var(--tr-suave);text-align:right;padding:4px 8px}
.trc-tabla td{padding:7px 8px 5px;text-align:right;border-top:1px solid var(--tr-linea);white-space:nowrap}
.trc-tabla :is(th,td):nth-child(2){text-align:left;width:40%;max-width:0;overflow:hidden;text-overflow:ellipsis}
.trc-tabla :is(th,td):first-child{text-align:center;width:44px;padding-left:4px}
.trc-tabla tr.yo td{background:color-mix(in srgb,var(--amarillo) 26%,transparent)}
.trc-tabla tr.fuera{opacity:.5}
.trc-tabla td .n{display:inline-block;min-width:26px;border-radius:5px;padding:4px 4px 1px;font-weight:900;background:var(--c);color:var(--ct);text-align:center}
.trc-tabla td .n.p1{background:#f3b51b;color:#231c2c}.trc-tabla td .n.p2{background:#aeb9c7;color:#231c2c}.trc-tabla td .n.p3{background:#cd7b42;color:#fff}
.trc-tabla .pts{font-weight:900;font-size:17px}
.trc-tabla .mov{font-size:13px;font-weight:800;margin-left:6px}.trc-tabla .mov.s{color:var(--tr-hecha)}.trc-tabla .mov.b{color:var(--tr-mal)}
.trc-tabla .pt2{display:inline-block;width:11px;height:11px;border-radius:3px;background:var(--c);margin-right:7px}
.trc-tabla .lim{font-size:12px;font-weight:800;color:var(--tr-hecha);margin-left:6px}
.trc-premios{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0;padding:0;list-style:none}
.trc-premios li{background:var(--tr-panel);border-radius:10px;padding:9px 14px 7px;font-size:14px;color:var(--tr-suave)}
.trc-premios b{display:block;color:var(--tr-texto);font-weight:900;font-size:16px}
.trc-llegada{display:flex;flex-wrap:wrap;align-items:center;gap:8px 26px}
.trc-llegada .gran{font-weight:900;font-size:40px;line-height:1}
.trc-llegada p{margin:0;color:var(--tr-suave);font-size:14px}.trc-llegada p b{display:block;color:var(--tr-texto);font-weight:900;font-size:22px;line-height:1.15}
.trc.quieta .trc-panel .tr-velo{opacity:0}
@media(max-width:700px){
  .trc-escena{height:210px}.trc-torre{width:128px;left:6px;top:6px}.trc-escudo{width:62px;height:70px;right:7px;top:7px}.trc-escudo b{font-size:34px;inset:11px 0 auto}.trc-escudo small{font-size:10px;bottom:10px}
  .trc-avisos{left:140px;right:76px;top:8px;width:auto;max-width:none;transform:none}.trc-aviso{font-size:13px;padding:6px 9px 3px}.trc-aviso.zona{font-size:14px}
  .trc-luces i{width:34px;height:34px}.trc-panel{padding:10px 14px 14px}.trc-datos{gap:4px 16px;font-size:12px}.trc-datos b{font-size:20px}.trc-datos .prec{font-size:0}.trc-datos .prec b{font-size:20px}
  .trc-cab{padding:7px 12px;min-height:38px}.trc-cab b{font-size:14px}.trc-tit small{font-size:12px}.trc-tit b{flex:none}.trc-ruta{height:28px}.trc-ruta .fin{top:2px}
  .trc-consejos{grid-template-columns:minmax(0,1fr);gap:8px}.trc-consejos li{padding:9px 12px}
  .trc-tabla{font-size:13px}.trc-tabla :is(th,td){padding-left:4px;padding-right:4px}.trc-tabla .op{display:none}.trc h3{font-size:19px}.trc-llegada .gran{font-size:32px}.trc-llegada{gap:8px 18px}
}
/* Celular apaisado: poca altura, la escena cede lugar al texto. */
@media(max-height:480px) and (min-width:560px){.trc-escena{height:128px}.trc-cab{min-height:32px;padding:4px 12px}.trc-ruta{height:22px}.trc-ruta .fin{display:none}.trc-panel{padding:8px 16px 10px}.trc-datos{min-height:24px;margin-bottom:0}.trc-escudo{transform:scale(.8);transform-origin:100% 0}.tr-caja{--tr-tam:20px;--tr-l:1.75em}}
/* Con el teclado del celular abierto la escena se encoge para que se vea el texto. */
.trc.apretada .trc-escena{height:clamp(96px,calc(var(--tr-alto) - 236px),210px)}
.trc.apretada .trc-cab{min-height:32px;padding:4px 12px}.trc.apretada .trc-panel{padding-top:6px;padding-bottom:6px}.trc.apretada .trc-datos{min-height:24px;margin-bottom:0}.trc.apretada .trc-ruta{height:22px}
.trc.apretada .trc-escudo{transform-origin:100% 0;scale:.8}
@media(prefers-reduced-motion:reduce){.trc-fila,.trc-ruta .pt{transition:none}.trc-escudo,.trc-extra,.trc-luces.ya{animation:none!important}.trc-luces.ya{opacity:0}.trc-aviso{animation-name:trcQuieto}}
@keyframes trcQuieto{0%,85%{opacity:1}100%{opacity:0}}`;

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tinta = c => Pista.luz(c || "#888888") > 128 ? "#231c2c" : "#fff";
  const estiloDe = c => `--c:${esc(c || "#888888")};--ct:${tinta(c)}`;
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const segs = ms => (ms / 1000).toFixed(1).replace(".", ",") + " s";

  /* `op`: {reducido, tu (cómo me nombro), alSalir (pone el botón), salir (su texto)}. */
  function crear(host, op) {
    op = op || {};
    const doc = host.ownerDocument, win = doc.defaultView;
    if (!doc.getElementById("trc-estilo")) { const st = doc.createElement("style"); st.id = "trc-estilo"; st.textContent = CSS; doc.head.appendChild(st); }
    const el = doc.createElement("div"); el.className = "trc";
    el.innerHTML = `
      <div class="trc-cab">${op.alSalir ? `<button type="button" class="trc-salir">${esc(op.salir || "‹ Salir")}</button>` : ""}<span class="trc-km"></span><span class="trc-tit"></span><span class="trc-reloj" translate="no"></span></div>
      <div class="trc-escena"><canvas aria-hidden="true"></canvas>
        <div class="trc-torre no" aria-label="Puestos"></div>
        <div class="trc-escudo no"><svg viewBox="0 0 86 96" aria-hidden="true"><path d="M43 3C54 9 66 10 78 7c6 13 8 25 5 40-4 22-20 37-40 46C23 84 7 69 3 47 0 32 2 20 8 7c12 3 24 2 35-4z" fill="#fff"/><path d="M43 8c11 5 22 7 32 5 4 11 6 22 3 33-4 20-17 33-35 41C25 79 12 66 8 46 5 35 7 24 11 13c10 2 21 0 32-5z" fill="var(--e)"/></svg><b translate="no"></b><small translate="no"></small></div>
        <div class="trc-avisos" aria-live="polite"></div>
        <div class="trc-luces no" aria-hidden="true"><i></i><i></i><i></i></div>
      </div>
      <div class="trc-ruta" aria-hidden="true"><span class="fin"></span></div>
      <div class="trc-panel"><div class="trc-datos"></div><div class="trc-caja"></div><p class="trc-pista-txt"></p><div class="trc-extra" hidden></div></div>`;
    host.appendChild(el);
    const $ = q => el.querySelector(q);
    const torre = $(".trc-torre"), escudo = $(".trc-escudo"), avisos = $(".trc-avisos"), luces = $(".trc-luces"), ruta = $(".trc-ruta"), extra = $(".trc-extra"), caja = $(".trc-caja"), datos = $(".trc-datos"), pistaTxt = $(".trc-pista-txt"), escena = $(".trc-escena");
    if (op.alSalir) $(".trc-salir").addEventListener("click", op.alSalir);
    const pista = Pista.crear($("canvas"), op);
    const firmas = {}, filas = {}, puntos = {};
    let lugar = 0, apagaLuces = 0, luz = null;
    const pon = (k, nodo, html) => { if (firmas[k] === html) return false; firmas[k] = html; nodo.innerHTML = html; return true; };

    return {
      el, caja, pista, extra,
      cabecera(etapas, k, titulo, detalle) {
        pon("km", $(".trc-km"), etapas > 1 ? Array.from({ length: etapas }, (_, i) => `<i class="${i < k ? "ya" : i === k ? "toca" : ""}">${i + 1}</i>`).join("") : "");
        pon("tit", $(".trc-tit"), `<b>${esc(titulo)}</b>${detalle ? `<small>${esc(detalle)}</small>` : ""}`);
      },
      reloj(txt, urge) { pon("reloj", $(".trc-reloj"), esc(txt)); $(".trc-reloj").classList.toggle("urge", !!urge && !!txt); },
      /* `orden`: [{id, nombre, color, dato, fuera, a}] ya en su puesto.
         `yo`: mi id. Con `lugares` en false (antes de partir) no hay puestos. */
      puestos(orden, yo, lugares) {
        const n = orden.length, H = escena.offsetHeight || 300, chico = el.offsetWidth < 700;
        torre.classList.toggle("no", !lugares || n < 2);
        const f = chico ? 18 : n > 6 ? 21 : 26, caben = Math.max(3, Math.floor((H * 0.64 - 14) / f)), mio = orden.findIndex(x => x.id === yo);
        /* Si no caben todos: el primero y los que van cerca de mí. */
        let ver = orden.map((_, i) => i);
        if (n > caben) { const m = Math.max(0, mio), de = Math.max(1, Math.min(m - Math.floor((caben - 1) / 2), n - caben + 1)); ver = [0]; for (let i = de; ver.length < caben; i++) ver.push(i); }
        torre.style.setProperty("--f", f + "px"); torre.style.height = ver.length * f + 4 + "px";
        const vistas = new Set();
        ver.forEach((i, fila) => {
          const c = orden[i]; vistas.add(c.id);
          let q = filas[c.id];
          if (!q) { q = filas[c.id] = doc.createElement("div"); q.innerHTML = "<b translate=\"no\"></b><span translate=\"no\"></span><em translate=\"no\"></em>"; torre.appendChild(q); }
          q.hidden = false; q.className = "trc-fila" + (c.id === yo ? " yo" : "") + (c.fuera ? " fuera" : "");
          q.style.cssText = estiloDe(c.color) + `;transform:translateY(${fila * f}px)`;
          const t = [String(i + 1), c.id === yo ? (op.tu || "Tú") : c.nombre || "", c.dato || ""];
          t.forEach((x, k) => { if (q.children[k].textContent !== x) q.children[k].textContent = x; });
        });
        for (const id in filas) if (!vistas.has(id)) filas[id].hidden = true;
        orden.forEach((c, i) => pista.marca(c.id, { puesto: lugares ? i + 1 : 0, fuera: !!c.fuera }));
        const p = lugares && mio >= 0 && n > 1 ? mio + 1 : 0;
        escudo.classList.toggle("no", !p);
        if (p && p !== lugar) {
          escudo.dataset.p = p; escudo.querySelector("b").innerHTML = p + "<sup>º</sup>";
          if (lugar) { const k = p < lugar ? "sube" : "baja"; escudo.classList.remove("sube", "baja"); void escudo.offsetWidth; escudo.classList.add(k); }
        }
        if (p) { const de = "/ " + n, sm = escudo.querySelector("small"); if (sm.textContent !== de) sm.textContent = de; }
        lugar = p;
        /* La ruta: todos sobre el mismo camino. */
        for (const c of orden) {
          let q = puntos[c.id];
          if (!q) { q = puntos[c.id] = doc.createElement("span"); ruta.appendChild(q); }
          q.className = "pt" + (c.id === yo ? " yo" : "") + (c.fuera ? " fuera" : "");
          q.style.cssText = estiloDe(c.color) + `;--a:${Math.max(0, Math.min(1, c.a || 0)).toFixed(4)}`;
          const t = c.cara || (c.nombre || "?").charAt(0).toUpperCase(); if (q.textContent !== t) q.textContent = t;
        }
        for (const id in puntos) if (!orden.some(c => c.id === id)) { puntos[id].remove(); delete puntos[id]; }
        return p;
      },
      aviso(txt, tipo) {
        const a = doc.createElement("div"); a.className = "trc-aviso " + (tipo || ""); a.innerHTML = txt;
        const par = /^(sube|baja)$/.test(tipo) ? ["sube", "baja"] : [tipo];
        if (tipo && tipo !== "zona") for (const v of [...avisos.children]) if (par.some(k => v.classList.contains(k))) v.remove();
        while (avisos.children.length > 1) avisos.firstChild.remove();
        avisos.appendChild(a); setTimeout(() => a.remove(), 2150);
      },
      /* 3, 2, 1 encienden las luces rojas; 0, verde; null, fuera. */
      semaforo(n) {
        if (n === luz) return; luz = n; clearTimeout(apagaLuces);
        luces.classList.toggle("no", n == null); luces.classList.toggle("ya", n === 0);
        [...luces.children].forEach((i, k) => i.classList.toggle("si", n > 0 && k < 4 - n));
        if (n === 0) apagaLuces = setTimeout(() => { luces.classList.add("no"); luz = null; }, 1100);
      },
      datos(lista) { pon("datos", datos, lista.map(d => `<span class="${d.k || ""}"><b>${esc(d.v)}</b>${esc(d.t || "")}</span>`).join("")); },
      consejo(txt, mal) { if (pistaTxt.dataset.t !== txt) { pistaTxt.dataset.t = txt; pistaTxt.textContent = txt; } pistaTxt.classList.toggle("mal", !!mal); },
      /* El panel de abajo: la caja de escribir (null) o un HTML propio. */
      panel(html) {
        const hay = html != null;
        extra.hidden = !hay; caja.hidden = datos.hidden = pistaTxt.hidden = hay;
        return pon("extra", extra, hay ? html : "");
      },
      /* El alto que deja el teclado del celular (px), o 0 si no está. */
      aprieta(alto) { const v = alto > 0; el.classList.toggle("apretada", v); if (v) el.style.setProperty("--tr-alto", alto + "px"); },
      destruir() { clearTimeout(apagaLuces); pista.destruir(); el.remove(); }
    };
  }
  return { crear, esc, tinta, estiloDe, mmss, segs };
});
