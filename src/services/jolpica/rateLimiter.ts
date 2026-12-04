/**
 * Serialises request starts so that at most one request begins every
 * `minIntervalMs` milliseconds, app-wide. Requests are started in the order
 * they were scheduled.
 */
export function createRateLimiter(minIntervalMs: number) {
  let lastStart = 0;
  let queue: Promise<void> = Promise.resolve();

  return function schedule<T>(task: () => Promise<T>): Promise<T> {
    const slot = queue.then(async () => {
      const wait = lastStart + minIntervalMs - Date.now();
      if (wait > 0) await sleep(wait);
      lastStart = Date.now();
    });
    // The next request waits for this slot, never for this task's result.
    queue = slot.catch(() => undefined);
    return slot.then(task);
  };
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
