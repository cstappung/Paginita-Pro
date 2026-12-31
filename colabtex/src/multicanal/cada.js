/** «cada 30 minutos», «cada hora», «cada hora y media», «cada 2 horas y 15 minutos». */
export function everyText(n) {
  const [hours, rest] = [Math.floor(n / 60), n % 60];
  if (!hours) return `cada ${rest} minutos`;
  const more = rest === 30 ? ' y media' : rest ? ` y ${rest} minutos` : '';
  return `cada ${hours === 1 ? 'hora' : `${hours} horas`}${more}`;
}
