/* A pantalla completa, que ninguna tecla saque del juego.
   Escape sale de la pantalla completa sin pasar por la página, y Ctrl+W o la
   tecla Windows ni siquiera avisan. Chrome y Edge dejan pedirlas mientras dure
   la pantalla completa (Keyboard Lock); ahí se sale manteniendo Escape. En
   Firefox y Safari no existe y todo queda como siempre. Solo lo puede pedir la
   página de arriba: si el juego va en un marco, lo pide la sala.
   Tab no está a propósito: atraparía también Alt+Tab. */
export const TECLAS = ["Escape", "KeyW", "KeyT", "KeyN", "MetaLeft"];
export function candado(nuestra, doc = document, nav = navigator) {
  if (!nav.keyboard || !nav.keyboard.lock) return () => {};
  let puesto = false;
  const mira = () => {
    const si = !!nuestra(doc.fullscreenElement);
    if (si === puesto) return;
    puesto = si;
    if (si) Promise.resolve(nav.keyboard.lock(TECLAS)).catch(() => {}); else nav.keyboard.unlock();
  };
  doc.addEventListener("fullscreenchange", mira);
  mira();
  return () => { doc.removeEventListener("fullscreenchange", mira); if (puesto) nav.keyboard.unlock(); puesto = false; };
}
