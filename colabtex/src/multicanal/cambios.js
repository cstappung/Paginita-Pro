/** Solo lo que la persona cambió: lo demás no se manda, para no pisar lo que alguien haya editado en la red. */
export function changed(before, after) {
  const plain = (v) => JSON.stringify(typeof v === 'string' ? v.trim() : v);
  return Object.fromEntries(Object.entries(after).filter(([k, v]) => plain(v) !== plain(before[k])));
}
