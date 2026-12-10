const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attemptsByIp = new Map();

export const limitLoginAttempts = (req, res, next) => {
  const now = Date.now();
  const key = req.ip;
  const current = attemptsByIp.get(key);

  if (!current || current.resetAt <= now) {
    attemptsByIp.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else if (current.count >= MAX_ATTEMPTS) {
    res.setHeader('Retry-After', Math.ceil((current.resetAt - now) / 1000));
    return res.status(429).json({ message: 'Too many sign-in attempts. Try again later.' });
  } else {
    current.count += 1;
  }

  if (attemptsByIp.size > 10000) {
    for (const [ip, entry] of attemptsByIp) {
      if (entry.resetAt <= now) attemptsByIp.delete(ip);
    }
  }
  return next();
};
