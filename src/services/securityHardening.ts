export interface SecurityConfig {
  enableInputSanitization: boolean;
  enableRateLimiting: boolean;
  enableCSRFProtection: boolean;
  enableContentSecurityPolicy: boolean;
  maxRequestSize: number;
  rateLimitWindow: number;
  rateLimitMaxRequests: number;
}

const DEFAULT_SECURITY_CONFIG: SecurityConfig = {
  enableInputSanitization: true,
  enableRateLimiting: true,
  enableCSRFProtection: true,
  enableContentSecurityPolicy: true,
  maxRequestSize: 1024 * 1024,
  rateLimitWindow: 60 * 1000,
  rateLimitMaxRequests: 100,
};

let config: SecurityConfig = { ...DEFAULT_SECURITY_CONFIG };

export function configureSecurity(newConfig: Partial<SecurityConfig>): void {
  config = { ...config, ...newConfig };
}

export function getSecurityConfig(): SecurityConfig {
  return { ...config };
}

const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(key: string): { allowed: boolean; remaining: number; resetIn: number } {
  if (!config.enableRateLimiting) {
    return { allowed: true, remaining: config.rateLimitMaxRequests, resetIn: 0 };
  }

  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + config.rateLimitWindow });
    return { allowed: true, remaining: config.rateLimitMaxRequests - 1, resetIn: config.rateLimitWindow };
  }

  if (entry.count >= config.rateLimitMaxRequests) {
    const resetIn = entry.resetTime - now;
    return { allowed: false, remaining: 0, resetIn };
  }

  entry.count++;
  return { allowed: true, remaining: config.rateLimitMaxRequests - entry.count, resetIn: entry.resetTime - now };
}

export function sanitizeInput(input: string): string {
  if (!config.enableInputSanitization) return input;

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized = { ...obj };
  for (const key of Object.keys(sanitized)) {
    const value = sanitized[key];
    if (typeof value === 'string') {
      (sanitized as Record<string, unknown>)[key] = sanitizeInput(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      (sanitized as Record<string, unknown>)[key] = sanitizeObject(value as Record<string, unknown>);
    }
  }
  return sanitized;
}

export function validateCSRFToken(token: string, expectedToken: string): boolean {
  if (!config.enableCSRFProtection) return true;
  return token === expectedToken;
}

export function generateCSRFToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
}

export function isValidURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^[._]+/, '')
    .substring(0, 255);
}

export function isValidSlug(slug: string): boolean {
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug) && slug.length >= 3 && slug.length <= 50;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const maskedLocal = local.substring(0, 2) + '***' + local.substring(local.length - 1);
  return `${maskedLocal}@${domain}`;
}

export function maskPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 4) return phone;
  return '*'.repeat(cleaned.length - 4) + cleaned.substring(cleaned.length - 4);
}

export function isSecureUrl(url: string): boolean {
  return url.startsWith('https://');
}

export function detectXSS(input: string): boolean {
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /data:text\/html/gi,
    /vbscript:/gi,
  ];
  return xssPatterns.some((pattern) => pattern.test(input));
}

export function detectSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /'\s*OR\s+'1'\s*=\s*'1/gi,
    /'\s*OR\s+1\s*=\s*1/gi,
    /;\s*DROP\s+TABLE/gi,
    /;\s*DELETE\s+FROM/gi,
    /;\s*INSERT\s+INTO/gi,
    /;\s*UPDATE\s+.+\s+SET/gi,
  ];
  return sqlPatterns.some((pattern) => pattern.test(input));
}

export function getContentSecurityPolicy(): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com",
    "frame-src 'none'",
    "object-src 'none'",
  ].join('; ');
}

export function getSecurityHeaders(): Record<string, string> {
  return {
    'Content-Security-Policy': getContentSecurityPolicy(),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };
}
