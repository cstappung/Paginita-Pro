/* ============================================================
   Radar — el marcador «Enviar al Radar» (Portal Inmobiliario)

   Portal Inmobiliario pide verificación a los servidores y a la máquina
   de la casa, pero no a una persona que lo mira en su navegador. Este
   marcador corre en la página del portal que la persona YA abrió: toma lo
   que trae esa página (las tarjetas de una búsqueda o una ficha) y se lo
   pasa a radar.html, que lo sube a Storage para que nube.py lo junte
   (radar/motor/navegador.py). No navega solo, no pide nada más al portal
   y no toca su verificación: si el portal la pide, la resuelve la persona.

   `marcador` se convierte en texto (toString) para el enlace javascript:,
   así que no puede usar nada de fuera de su cuerpo. Solo manda los
   <script> con datos de avisos y dos textos visibles; el lector de
   verdad está en Python, para que un cambio del portal se arregle sin
   reinstalar el marcador.

   Conversación con la ventana del Radar (postMessage, origen comprobado
   en ambos lados): {radarHola} → {radarListo} → {radarEnvio, ...} →
   {radarRecibido, texto} o {radarError, texto}; {radarEspera, texto}
   mientras la persona inicia sesión en el Radar.
   ============================================================ */

export function marcador(RADAR) {
  var d = document, w = window;
  function aviso(t, ok) {
    var b = d.getElementById("radar-envio-aviso");
    if (!b) {
      b = d.createElement("div");
      b.id = "radar-envio-aviso";
      b.style.cssText = "position:fixed;z-index:2147483647;top:16px;right:16px;max-width:340px;padding:12px 16px;border-radius:10px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);color:#fff;cursor:pointer";
      b.onclick = function () { b.remove(); };
      d.body.appendChild(b);
    }
    b.style.background = ok === false ? "#b3261e" : "#1f5f99";
    b.textContent = t;
    clearTimeout(b._t);
    if (ok !== undefined) b._t = setTimeout(function () { b.remove(); }, 9000);
  }
  if (!/(^|\.)portalinmobiliario\.com$/.test(location.hostname)) {
    alert("Este botón se usa en Portal Inmobiliario: abre ahí una búsqueda o una ficha y púlsalo en esa página.");
    return;
  }
  var partes = [], ss = d.querySelectorAll("script:not([src])");
  for (var i = 0; i < ss.length; i++) {
    var t = ss[i].textContent || "";
    if (t.indexOf('"polycard"') >= 0 || t.indexOf('"latitude"') >= 0 || t.indexOf("item_status_message") >= 0) partes.push(t);
  }
  if (!partes.length) { aviso("No encontré avisos en esta página. Abre una búsqueda o una ficha de Portal Inmobiliario y vuelve a pulsar.", false); return; }
  var txt = (d.body && d.body.innerText) || "";
  var m = txt.match(/[\d.]+\s+resultados/), p = txt.match(/Publicado hace[^\n]{1,40}/);
  var envio = { radarEnvio: 1, formato: 1, url: location.href, titulo: d.title,
    html: partes.join("\n") + (m ? "\n<p>" + m[0] + "</p>" : "") + (p ? "\n<p>" + p[0] + "</p>" : "") };
  var origen = RADAR.split("/").slice(0, 3).join("/");
  var v = w.open(RADAR + "#enviar", "radarEnvio");
  if (!v) { aviso("El navegador no dejó abrir el Radar: permite las ventanas emergentes de este sitio y vuelve a pulsar.", false); return; }
  aviso("Abriendo el Radar…");
  var listo = false, n = 0, reloj;
  function fin() { clearInterval(reloj); w.removeEventListener("message", oir); }
  function oir(e) {
    if (e.origin !== origen || e.source !== v) return;
    var x = e.data || {};
    if (x.radarListo && !listo) { listo = true; v.postMessage(envio, origen); aviso("Enviando al Radar…"); }
    else if (x.radarEspera) aviso(x.texto);
    else if (x.radarRecibido) { fin(); aviso(x.texto || "Listo: enviado al Radar.", true); }
    else if (x.radarError) { fin(); aviso(x.texto || "El Radar no pudo recibirlo.", false); }
  }
  w.addEventListener("message", oir);
  reloj = setInterval(function () {
    if (++n > 360) { fin(); aviso("El Radar no respondió. ¿Iniciaste sesión en esa pestaña? Vuelve a pulsar cuando esté abierto.", false); return; }
    if (!listo) { try { v.postMessage({ radarHola: 1 }, origen); } catch (err) { /* aún cargando */ } }
  }, 500);
}

/** El enlace para arrastrar a la barra de marcadores. `radar`: la URL de radar.html sin # ni ?. */
export function enlaceMarcador(radar) {
  return "javascript:" + encodeURIComponent(`(${marcador.toString()})(${JSON.stringify(radar)})`);
}
