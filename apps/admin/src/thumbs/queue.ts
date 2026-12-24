/** Runs jobs three at a time, in order, so a long list doesn't ask the site for every page at once. */
const AT_ONCE = 3;
let running = 0;
const waiting: (() => void)[] = [];

export async function inTurn<T>(job: () => Promise<T>): Promise<T> {
  if (running >= AT_ONCE) await new Promise<void>((go) => waiting.push(go));
  else running++;
  try {
    return await job();
  } finally {
    // A waiting job takes over this place; otherwise the place is free.
    const next = waiting.shift();
    if (next) next();
    else running--;
  }
}
