'use server';

import { headers } from 'next/headers';

type RateLimitTier = 'standard' | 'heavy';

interface Bucket {
  timestamps: number[];
}

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const TIER_LIMITS: Record<RateLimitTier, number> = {
  standard: 60, // 60 calls / 10 min per IP (live interview cues, evals, questions, transcription)
  heavy: 15, // 15 calls / 10 min per IP (full CV reviews, cover letters, prep briefs, scorecards)
};

// Persist across hot reloads in dev and warm Cloud Run instances in prod
const globalForRateLimit = globalThis as unknown as {
  __interviewAceRateBuckets?: Map<string, Bucket>;
};

const buckets =
  globalForRateLimit.__interviewAceRateBuckets ?? new Map<string, Bucket>();
globalForRateLimit.__interviewAceRateBuckets = buckets;

async function getClientKey(): Promise<string> {
  try {
    const hdrs = await headers();
    const forwarded = hdrs.get('x-forwarded-for');
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    const realIp = hdrs.get('x-real-ip');
    if (realIp) return realIp.trim();
  } catch {
    // Fallback outside request context (e.g. CLI / genkit dev runner)
  }
  return 'local-client';
}

/**
 * Enforces a sliding-window per-IP rate limit on AI Server Actions to protect
 * the Gemini API quota from automated abuse on public deployments.
 */
export async function enforceRateLimit(
  tier: RateLimitTier = 'standard'
): Promise<void> {
  const clientIp = await getClientKey();
  // Never throttle local development testing
  if (
    clientIp === 'local-client' ||
    clientIp === '127.0.0.1' ||
    clientIp === '::1'
  ) {
    return;
  }

  const key = `${tier}:${clientIp}`;
  const now = Date.now();
  const limit = TIER_LIMITS[tier];

  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0];
    const retrySeconds = Math.max(
      5,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    throw new Error(
      `AI usage rate limit reached. Please wait about ${retrySeconds} seconds before trying again.`
    );
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);

  // Periodic cleanup to keep memory tiny on long-running containers
  if (buckets.size > 500) {
    for (const [k, b] of buckets.entries()) {
      const fresh = b.timestamps.filter((ts) => now - ts < WINDOW_MS);
      if (fresh.length === 0) {
        buckets.delete(k);
      } else {
        b.timestamps = fresh;
      }
    }
  }
}
