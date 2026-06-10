// Simple in-memory rate limiter for Netlify Functions.
// In production, use a shared store (Redis, Upstash) — this is per-instance.
const buckets = new Map();

export function rateLimit({ key, max, windowMs }) {
  const now = Date.now();
  const bucket = buckets.get(key) || { count: 0, resetAt: now + windowMs };

  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }

  bucket.count += 1;
  buckets.set(key, bucket);

  const remaining = Math.max(0, max - bucket.count);
  const resetSeconds = Math.ceil((bucket.resetAt - now) / 1000);

  if (bucket.count > max) {
    return {
      allowed: false,
      headers: {
        'Retry-After': String(resetSeconds),
        'X-RateLimit-Limit': String(max),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': String(resetSeconds)
      }
    };
  }

  return {
    allowed: true,
    headers: {
      'X-RateLimit-Limit': String(max),
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(resetSeconds)
    }
  };
}

export function getClientKey(event) {
  const ip = event.headers?.['client-ip']
    || event.headers?.['x-forwarded-for']?.split(',')[0]?.trim()
    || event.headers?.['x-real-ip']
    || 'unknown';
  return ip;
}

export function tooManyRequests(headers = {}) {
  return {
    statusCode: 429,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ error: 'Too many requests. Please try again later.' })
  };
}
