// Cada símbolo representa entre 1 y 256 pasos consecutivos con una misma entrada.
// El intervalo no contiene comillas, caracteres de control ni pares sustitutos.
const base = 0x3400,
  entradas = 113,
  bloque = 256;
export const maxSimbolos = 199000;
export const maxTiempoClub = 604800000;
export const maxBajasClub = 1e9;
export function grabadora() {
  let a = '',
    previa = -1,
    n = 0;
  const emitir = () => {
    if (n && a.length <= maxSimbolos) a += String.fromCharCode(base + previa + entradas * (n - 1));
  };
  return {
    agregar(valor) {
      if (a.length > maxSimbolos) return;
      if (valor !== previa || n === bloque) {
        emitir();
        previa = valor;
        n = 0;
      }
      n++;
    },
    terminar() {
      emitir();
      n = 0;
      return a;
    },
  };
}
export function leerBloque(simbolo) {
  const codigo = simbolo - base;
  if (codigo < 0 || codigo >= entradas * bloque) return null;
  return [codigo % entradas, 1 + Math.floor(codigo / entradas)];
}
