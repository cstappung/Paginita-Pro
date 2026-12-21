/* ============================================================
   Radar — recibir lo que manda el marcador «Enviar al Radar»

   El marcador (marcador.js) corre en una página de Portal Inmobiliario
   y abre radar.html#enviar en la ventana «radarEnvio». Aquí se escucha:
   solo mensajes de portalinmobiliario.com, solo de una admin (nube.py
   además ignora las carpetas de quien no esté en admins/), y lo recibido
   se sube comprimido a radar/navegador/<uid>/<ms>.json.gz. El proceso
   automático lo junta en su próxima revisión (corrida «envío»): el
   cron dice cada 30 min, pero GitHub lo corre cada 3 a 10 horas.

   `resumirEnvio` es puro (lo prueba tests/radar.test.cjs): solo cuenta
   para avisar; el lector de verdad es radar/motor/navegador.py.
   ============================================================ */
export const ORIGEN_PORTAL = /^https:\/\/([a-z0-9-]+\.)*portalinmobiliario\.com$/;
export const MAX_ENVIO = 12 * 1024 * 1024;

/** {tipo: "listado"|"ficha"|null, avisos, op, ptype, lugar} de lo que mandó el marcador. */
export function resumirEnvio(e) {
  const out = { tipo: null, avisos: 0, op: "", ptype: "", lugar: "" };
  if (!e || typeof e.url !== "string" || typeof e.html !== "string") return out;
  let u;
  try { u = new URL(e.url); } catch { return out; }
  if (!ORIGEN_PORTAL.test(u.origin)) return out;
  if (/\/MLC-?\d{6,}/.test(u.pathname)) return { ...out, tipo: "ficha", avisos: 1 };
  const partes = u.pathname.toLowerCase().split("/").filter((p) => p && !p.startsWith("_"));
  if (!["venta", "arriendo"].includes(partes[0])) return out;
  const ids = new Set();
  for (const m of e.html.matchAll(/"polycard":\{"metadata":\{"id":"(MLC\d+)"/g)) ids.add(m[1]);
  // si el portal cambia el orden de los campos, al menos contar las tarjetas
  const avisos = ids.size || (e.html.match(/"polycard":/g) || []).length;
  const lugar = (partes.find((p) => p.endsWith("-metropolitana")) || "").replace(/-metropolitana$/, "")
    .split("-").map((w) => w && w[0].toUpperCase() + w.slice(1)).join(" ");
  return { tipo: "listado", avisos, op: partes[0], ptype: partes[1] || "", lugar };
}

/** Texto para la persona: «48 avisos de departamentos en venta en Providencia». */
export function textoEnvio(r) {
  if (r.tipo === "ficha") return "la ficha";
  const plural = { departamento: "departamentos", casa: "casas", oficina: "oficinas" }[r.ptype] || "propiedades";
  return `${r.avisos} ${r.avisos === 1 ? "aviso" : "avisos"} de ${plural} en ${r.op}${r.lugar ? " en " + r.lugar : ""}`;
}

async function gzip(texto) {
  const datos = new TextEncoder().encode(texto);
  if (typeof CompressionStream === "undefined") return { bytes: datos, gz: false };
  const s = new Blob([datos]).stream().pipeThrough(new CompressionStream("gzip"));
  return { bytes: new Uint8Array(await new Response(s).arrayBuffer()), gz: true };
}

/**
 * Empieza a escuchar. `listo()` → true cuando hay sesión de una admin, {espera: texto} si falta iniciar sesión,
 * un texto si no se puede, undefined si aún no se sabe; `subir(uid, nombre, bytes)` sube;
 * `alRecibir(texto)` avisa en la página. Devuelve una función para dejar de escuchar.
 */
export function escucharEnvios({ listo, uid, subir, alRecibir }) {
  const responder = (e, msg) => { try { e.source.postMessage(msg, e.origin); } catch { /* la pestaña del portal se cerró */ } };
  const oir = async (e) => {
    if (!ORIGEN_PORTAL.test(e.origin) || !e.data || typeof e.data !== "object") return;
    const d = e.data;
    if (d.radarHola) {
      const r = listo();
      if (r === true) responder(e, { radarListo: 1 });
      else if (r?.espera) responder(e, { radarEspera: 1, texto: r.espera });   // falta algo de la persona: sigue esperando
      else if (r) responder(e, { radarError: 1, texto: r });       // un texto: por qué no se puede
      return;
    }
    if (!d.radarEnvio) return;
    const r = resumirEnvio(d);
    if (!r.tipo || (r.tipo === "listado" && !r.avisos)) {
      responder(e, { radarError: 1, texto: "El Radar no reconoció avisos en esa página. Prueba con una búsqueda (por ejemplo, departamentos en venta en una comuna) o una ficha." });
      return;
    }
    const json = JSON.stringify({ formato: 1, url: d.url, titulo: String(d.titulo || "").slice(0, 300), html: d.html, enviado: new Date().toISOString() });
    if (json.length > MAX_ENVIO) { responder(e, { radarError: 1, texto: "La página es demasiado grande para enviarla." }); return; }
    try {
      const { bytes } = await gzip(json);
      await subir(uid(), `${Date.now()}.json.gz`, bytes);
      const texto = `✓ Enviado al Radar: ${textoEnvio(r)}. Aparecerá en el mapa en las próximas horas.`;
      responder(e, { radarRecibido: 1, texto });
      alRecibir?.(texto, r);
    } catch (err) {
      responder(e, { radarError: 1, texto: "No se pudo guardar en el Radar: " + (err.code || err.message || err) });
    }
  };
  window.addEventListener("message", oir);
  return () => window.removeEventListener("message", oir);
}
