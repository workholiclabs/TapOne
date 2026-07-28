export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

export function validateEmail(email: string): ValidationResult {
  const errors: string[] = [];
  if (!email || email.trim().length === 0) {
    errors.push('Email is required');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('Invalid email format');
    }
    if (email.length > 254) {
      errors.push('Email is too long');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validatePhone(phone: string): ValidationResult {
  const errors: string[] = [];
  if (!phone || phone.trim().length === 0) {
    errors.push('Phone number is required');
  } else {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10 || cleaned.length > 15) {
      errors.push('Phone number must be between 10 and 15 digits');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validateURL(url: string): ValidationResult {
  const errors: string[] = [];
  if (!url || url.trim().length === 0) {
    errors.push('URL is required');
  } else {
    try {
      new URL(url);
    } catch {
      errors.push('Invalid URL format');
    }
    if (url.length > 2048) {
      errors.push('URL is too long');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validateSlug(slug: string): ValidationResult {
  const errors: string[] = [];
  if (!slug || slug.trim().length === 0) {
    errors.push('Slug is required');
  } else {
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(slug)) {
      errors.push('Slug must contain only lowercase letters, numbers, and hyphens');
    }
    if (slug.length < 3) {
      errors.push('Slug must be at least 3 characters');
    }
    if (slug.length > 50) {
      errors.push('Slug must be 50 characters or less');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validateCardTitle(title: string): ValidationResult {
  const errors: string[] = [];
  if (!title || title.trim().length === 0) {
    errors.push('Card title is required');
  } else {
    if (title.length < 2) {
      errors.push('Card title must be at least 2 characters');
    }
    if (title.length > 100) {
      errors.push('Card title must be 100 characters or less');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
}

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count++;
  return true;
}

export function getRateLimitRemaining(key: string, maxRequests: number, windowMs: number): number {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    return maxRequests;
  }

  return Math.max(0, maxRequests - entry.count);
}

export function clearRateLimit(key: string): void {
  rateLimitMap.delete(key);
}

export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];
  if (!password || password.length === 0) {
    errors.push('Password is required');
  } else {
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    if (password.length > 128) {
      errors.push('Password must be 128 characters or less');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validateName(name: string): ValidationResult {
  const errors: string[] = [];
  if (!name || name.trim().length === 0) {
    errors.push('Name is required');
  } else {
    if (name.length < 1) {
      errors.push('Name must be at least 1 character');
    }
    if (name.length > 100) {
      errors.push('Name must be 100 characters or less');
    }
  }
  return { valid: errors.length === 0, errors };
}
