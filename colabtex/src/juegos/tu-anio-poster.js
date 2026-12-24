/* La imagen para compartir de «Tu año en Paginita»: 1080×1920, el formato
   de una historia. Es un afiche de bloques de color plano, con los mismos
   colores de las escenas, y dos fotos de los cubitos que saca el mundo 3D
   (`retrato`): el año y el emoji de la personalidad. Sin 3D, van letras.

   Una foto de Google viene de otro origen y «ensuciaría» el lienzo (toBlob
   fallaría), así que solo se dibuja la foto subida (data URL); si no, van
   las iniciales. Las portadas de los juegos son del sitio y no dan problema. */
import { formato } from "./tu-anio.js";

const TIT = "'Lilita One', system-ui, sans-serif", NUM = "Bungee, 'Lilita One', system-ui, sans-serif", TXT = "'IBM Plex Sans', system-ui, sans-serif";
const imagen = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export async function dibujaTarjeta(t, { foto, color, mundo, partes } = {}) {
  const W = 1080, H = 1920, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  try { await Promise.all(["72px 'Bungee'", "72px 'Lilita One'", "600 40px 'IBM Plex Sans'"].map(f => document.fonts.load(f))); } catch (_) {}
  const [fav, cara] = await Promise.all([imagen(t.favFoto), /^data:image\//.test(foto || "") ? imagen(foto) : null]);
  const cabe = (txt, fam, max, tam, peso = "") => { let s = tam; do { g.font = `${peso} ${s}px ${fam}`; if (g.measureText(txt).width <= max) break; s -= 2; } while (s > 22); return s; };
  const pon = (txt, x, y, { fam = TIT, tam = 40, max = 900, c = "#fff", peso = "", al = "left" } = {}) => { cabe(txt, fam, max, tam, peso); g.fillStyle = c; g.textAlign = al; g.textBaseline = "alphabetic"; g.fillText(txt, x, y, max); };
  const caja = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const retrato = o => { try { return mundo ? mundo.retrato(Object.assign({ partes }, o)) : null; } catch (e) { console.warn("[tu año] retrato", e); return null; } };

  /* arriba: el año en cubos */
  caja(0, 0, W, 660, "#ff4b33");
  const anio = retrato({ texto: String(t.anio), fondo: "#ff4b33", w: W, h: 470, giro: -0.22, el: 0.2, aire: 1.12, partes: [["#fff1d6", 1]] });
  if (anio) g.drawImage(anio, 0, 118); else pon(String(t.anio), W / 2, 460, { fam: NUM, tam: 330, al: "center", c: "#fff1d6", max: 1000 });
  /* quién es */
  const R = 46, cx = 60 + R, cy = 84;
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = color || "#2b1b6b"; g.fill(); g.clip();
  if (cara) g.drawImage(cara, cx - R, cy - R, 2 * R, 2 * R);
  else pon((String(t.nombre).trim()[0] || "?").toUpperCase(), cx, cy + 20, { tam: 54, al: "center" });
  g.restore();
  pon(t.nombre, 172, 102, { tam: 56, max: 560 });
  pon("Paginita Pro", W - 60, 100, { tam: 38, al: "right", max: 280, c: "#ffe3c2" });
  pon("Mi año en juegos", 60, 628, { tam: 60 });

  /* el juego del año, con su portada */
  let y = 660;
  caja(0, y, W, 520, "#1d1145");
  if (fav) { const h = 520, w = 610; g.save(); g.beginPath(); g.rect(W - w, y, w, h); g.clip(); const e = Math.max(w / fav.width, h / fav.height); g.drawImage(fav, W - w + (w - fav.width * e) / 2, y + (h - fav.height * e) / 2, fav.width * e, fav.height * e); g.restore(); }
  if (t.favorito) {
    const max = fav ? 370 : 960;
    pon("Mi juego del año", 60, y + 92, { tam: 42, c: "#c9bdf5", max });
    const pal = String(t.favorito).split(" "), L = []; let fila = "";
    g.font = `84px ${TIT}`; for (const p of pal) { if (fila && g.measureText(fila + " " + p).width > max) { L.push(fila); fila = p; } else fila = fila ? fila + " " + p : p; } L.push(fila);
    L.slice(0, 3).forEach((l, i) => pon(l, 60, y + 190 + i * 88, { tam: 84, max }));
    pon(formato(t.favN), 60, y + 440, { fam: NUM, tam: 66, c: "#ffd23f", max }); pon(t.favN === 1 ? "partida" : "partidas", 60, y + 482, { fam: TXT, peso: "600", tam: 34, max, c: "#c9bdf5" });
  }
  y += 520;
  /* cuatro bloques de números */
  const cifras = [[t.partidas, t.partidas === 1 ? "partida" : "partidas", "#ffc928", "#231338"], [t.juegos, t.juegos === 1 ? "juego" : "juegos", "#ff7ab6", "#3a0a2e"], [t.logros, "logros", "#12b5cb", "#06283d"], [t.monedas, "monedas", "#0a5b46", "#ffe08a"]];
  cifras.forEach(([n, et, f, c], i) => {
    const w = W / 2, h = 200, x = (i % 2) * w, yy = y + Math.floor(i / 2) * h;
    caja(x, yy, w, h, f); pon(formato(n), x + 60, yy + 112, { fam: NUM, tam: 92, c, max: w - 100 }); pon(et, x + 60, yy + 162, { tam: 40, c, max: w - 100 });
  });
  y += 400;
  /* la personalidad */
  caja(0, y, W, H - y, "#6a22e6");
  if (t.personalidad) {
    const h = H - y - 20, em = retrato({ icono: t.personalidad.i, fondo: "#6a22e6", w: 380, h, giro: -0.4, el: 0.12, aire: 1.15 });
    if (em) g.drawImage(em, W - 400, y); else pon(t.personalidad.i, W - 210, y + 220, { al: "center", tam: 200 });
    pon("Mi personalidad", 60, y + 88, { tam: 42, c: "#dcc6ff", max: 600 }); pon(t.personalidad.t, 60, y + 172, { tam: 82, max: 620 });
  }
  if (t.marca) pon(`N.º ${t.marca.puesto} en ${t.marca.nombre}`, 60, y + 236, { fam: TXT, peso: "600", tam: 36, max: 620, c: "#ffd23f" });
  pon("¿Y tu año? Míralo en Paginita Pro", 60, H - 44, { fam: TXT, peso: "600", tam: 32, max: 700, c: "#dcc6ff" });
  return cv;
}
