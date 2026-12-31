/* Bajar un archivo sin rendirse a la primera: en un celular con mala señal, uno solo que fallara dejaba el juego
   pegado en la barra de carga. `como`: "json" o "arrayBuffer". */
export async function baja(url, como, veces = 4) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url); if (!r.ok) throw new Error(r.status + " " + url); return await r[como](); }
    catch (e) { if (i >= veces) throw e; await new Promise(s => setTimeout(s, 500 * i * i)); }
  }
}
