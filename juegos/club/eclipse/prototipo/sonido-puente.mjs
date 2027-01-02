// Conecta el motor de sonido del juego grande (música y efectos generados por
// código) con el prototipo. POR QUÉ: ya existe y suena mucho mejor que un pitido.
import { iniciar, detener, reactivar, sonido, mezclar, musica, menuMusical, partituraEscena } from '../sonido.mjs';
// window.SON es la "ventanilla" que usan los scripts normales del prototipo.
window.SON = { iniciar, detener, reactivar, sonido, mezclar, musica, menuMusical, partituraEscena };
