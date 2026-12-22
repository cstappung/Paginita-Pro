/* Los trazados de FILO que se ofrecen, por id: los mismos archivos que corre
   el juego. Los ocultos (`prueba`) no tienen tabla. */
import NIVELES from '../../../../../juegos/club/filo/niveles/indice.js';

export const TRAZADOS = Object.fromEntries(NIVELES.filter(n => !n.oculto).map(n => [n.id, n]));
