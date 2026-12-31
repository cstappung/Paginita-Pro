import { runSchedule, cleanGroups } from './publisher.js';
import { syncGroups, syncLive } from './sync.js';

/** Se ejecuta cada minuto en la nube. Lo programado va primero, para que salga a su hora. */
export async function tick(now = Date.now()) {
  await runSchedule(now);
  const minute = Math.floor(now / 60_000);
  if (minute % 3 === 0) await syncLive(now); // antes que la completa: si no, esa esperaría y la rápida saldría tarde
  if (minute % 15 === 0) await syncGroups(now);
  if (minute % 1440 === 420) await cleanGroups(now); // una vez al día, de madrugada
}
