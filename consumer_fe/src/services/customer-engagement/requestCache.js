const STORAGE_PREFIX = 'engage.ce.';

let limitedUntil = 0;
let queue = Promise.resolve();
let hasSent = false;

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function readSessionCache(key, ttlMs) {
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.at !== 'number') return null;
    if (Date.now() - parsed.at > ttlMs) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSessionCache(key, value) {
  try {
    window.sessionStorage.setItem(
      `${STORAGE_PREFIX}${key}`,
      JSON.stringify({ at: Date.now(), value }),
    );
  } catch {
    // Ignore private-mode and quota failures. The in-memory cache still works.
  }
}

export function clearSessionCache(prefix) {
  try {
    const fullPrefix = `${STORAGE_PREFIX}${prefix}`;
    const keys = [];
    for (let index = 0; index < window.sessionStorage.length; index += 1) {
      const key = window.sessionStorage.key(index);
      if (key && key.startsWith(fullPrefix)) keys.push(key);
    }
    keys.forEach((key) => window.sessionStorage.removeItem(key));
  } catch {
    // Ignore storage access failures.
  }
}

function rateLimitError() {
  const error = new Error('Too many requests. Wait a moment and try again.');
  error.status = 429;
  error.retryAfterMs = Math.max(0, limitedUntil - Date.now());
  return error;
}

/** Run customer GETs one after another, and stop the rest after a 429. */
export function spacedCustomerGet(run) {
  const job = queue.then(async () => {
    if (Date.now() < limitedUntil) throw rateLimitError();
    if (hasSent) await wait(400);
    hasSent = true;
    try {
      return await run();
    } catch (error) {
      if (error?.status === 429) {
        limitedUntil = Date.now() + (error.retryAfterMs || 60000);
      }
      throw error;
    }
  });

  queue = job.then(
    () => {},
    () => {},
  );
  return job;
}
