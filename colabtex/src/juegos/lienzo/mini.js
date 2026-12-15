/* El Lienzo en chico, en vivo: la tarjeta del riel del salón (en lugar de
   una de las repeticiones del día) y la portada de su tarjeta en el salón.
   Usa la misma copia en memoria que la pantalla grande (almacen.js), así
   que verlo aquí y después abrirlo no baja nada dos veces.

   Sin sesión no se lee la base (la regla pide cuenta): se queda la
   portada dibujada y la invitación a entrar. */
import { PALETA } from "./datos.js";
import { almacenLienzo, crearImagen } from "./almacen.js";

/* Pinta el lienzo entero, nítido, dentro de `canvas` (cuadrado). */
export function crearMini(fb, canvas) {
  const datos = almacenLienzo(fb), imagen = crearImagen(PALETA);
  let off = null, raf = 0;
  const dibuja = () => {
    raf = 0;
    const w = canvas.clientWidth || canvas.width, dpr = Math.min(2, window.devicePixelRatio || 1);
    const lado = Math.max(1, Math.round(w * dpr));
    if (canvas.width !== lado) { canvas.width = lado; canvas.height = lado; }
    const g = canvas.getContext("2d");
    g.imageSmoothingEnabled = lado < imagen.lienzo.width;   // al achicar, suavizado; al agrandar, píxeles duros
    g.drawImage(imagen.lienzo, 0, 0, lado, lado);
  };
  const programa = () => { if (!raf) raf = requestAnimationFrame(dibuja); };
  return {
    enciende() {
      if (off) return;
      off = datos.suscribe((cambios) => { imagen.actualiza(datos.colores, cambios); programa(); });
    },
    apaga() { if (off) { off(); off = null; } if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    redibuja: programa,
    encendido: () => !!off
  };
}
