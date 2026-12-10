export interface PiiRedactionResult {
  sanitized: string;
  redactedCount: number;
  redactedTypes: string[];
}

export function redactCandidatePII(input: string): PiiRedactionResult {
  if (!input || typeof input !== 'string') {
    return { sanitized: '', redactedCount: 0, redactedTypes: [] };
  }

  let sanitized = input;
  let redactedCount = 0;
  const types = new Set<string>();

  const applyMask = (regex: RegExp, replacement: string, label: string) => {
    sanitized = sanitized.replace(regex, () => {
      redactedCount += 1;
      types.add(label);
      return replacement;
    });
  };

  // SSN patterns: 123-45-6789
  applyMask(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED_SSN]', 'SSN');

  // Email addresses
  applyMask(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[REDACTED_EMAIL]', 'Email');

  // US Phone numbers: (555) 123-4567, 555-123-4567, +1 555 123 4567
  applyMask(/(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b/g, '[REDACTED_PHONE]', 'Phone');

  // I-94 numbers (11 alphanumeric chars often labeled I-94)
  applyMask(/\b(I-?94(?:\s*(?:No|Number|#|:))?\s*[:#]?\s*)([A-Z0-9]{9,11})\b/gi, '$1[REDACTED_I94]', 'I-94 Number');

  // USCIS Receipt Numbers (EAC/WAC/LIN/SRC/IOE + 10 digits)
  applyMask(/\b(?:EAC|WAC|LIN|SRC|IOE)\d{10}\b/gi, '[REDACTED_USCIS_RECEIPT]', 'USCIS Receipt');

  // Passport / Alien Registration Number (A-Number)
  applyMask(/\bA-?\d{8,9}\b/g, '[REDACTED_A_NUMBER]', 'A-Number');

  // Street addresses with common suffixes
  applyMask(
    /\b\d{1,5}\s+[A-Za-z0-9.\s]{2,30}\s+(?:Street|St|Avenue|Ave|Boulevard|Blvd|Drive|Dr|Lane|Ln|Road|Rd|Court|Ct|Way|Parkway|Pkwy)\b\.?(?:\s*,?\s*(?:Apt|Suite|Ste|Unit)\s*#?\w+)?/gi,
    '[REDACTED_ADDRESS]',
    'Street Address'
  );

  return {
    sanitized,
    redactedCount,
    redactedTypes: Array.from(types),
  };
}

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

export function checkRateLimit(clientKey: string, maxRequestsPerMinute: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const bucket = rateBuckets.get(clientKey) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < windowMs);

  if (bucket.timestamps.length >= Math.max(1, maxRequestsPerMinute)) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(clientKey, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  rateBuckets.set(clientKey, bucket);
  return { allowed: true, retryAfterSec: 0 };
}
