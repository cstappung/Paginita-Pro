import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { AppError } from './http.js';

// Las claves y permisos se guardan cifrados en la base de datos. La llave vive aparte, en Secret Manager:
// quien consiga leer la base sin la llave no obtiene ninguna clave.
function key() {
  const k = Buffer.from(process.env.MULTICANAL_LLAVE ?? '', 'base64');
  if (k.length !== 32) throw new AppError('Falta la llave de Multicanal en la nube. Revisa los pasos de instalación.', 500);
  return k;
}

/** `place` ata el texto cifrado a su lugar: copiado a otro documento no se puede abrir. */
export function seal(value, place) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(), iv).setAAD(Buffer.from(place));
  const data = Buffer.concat([c.update(JSON.stringify(value), 'utf8'), c.final()]);
  return ['v1', iv, c.getAuthTag(), data].map((x) => (typeof x === 'string' ? x : x.toString('base64url'))).join('.');
}
export function open(text, place) {
  const k = key();
  try {
    const [version, iv, tag, data] = text.split('.');
    if (version !== 'v1') throw new Error(version);
    const d = createDecipheriv('aes-256-gcm', k, Buffer.from(iv, 'base64url'), { authTagLength: 16 }).setAAD(Buffer.from(place)).setAuthTag(Buffer.from(tag, 'base64url'));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(data, 'base64url')), d.final()]).toString('utf8'));
  } catch { throw new AppError('No pudimos abrir las claves guardadas: la llave de la nube cambió. Vuelve a conectar tus cuentas.', 500); }
}
