import { Card } from '../types/card';

export interface CardValidationError {
  field: string;
  message: string;
}

export interface CardValidationResult {
  isValid: boolean;
  errors: CardValidationError[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s\-().]{7,20}$/;
const URL_REGEX = /^https?:\/\/.+/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const MAX_NAME_LENGTH = 100;
const MAX_TITLE_LENGTH = 100;
const MAX_COMPANY_LENGTH = 100;
const MAX_BIO_LENGTH = 500;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 20;
const MAX_URL_LENGTH = 2048;
const MAX_LOCATION_LENGTH = 200;
const MAX_SLUG_LENGTH = 100;

export function validateCardName(name: string): CardValidationError | null {
  const trimmed = name.trim();
  if (!trimmed) return { field: 'name', message: 'Name is required.' };
  if (trimmed.length > MAX_NAME_LENGTH)
    return { field: 'name', message: `Name must be under ${MAX_NAME_LENGTH} characters.` };
  return null;
}

export function validateCardEmail(email: string): CardValidationError | null {
  if (!email.trim()) return null;
  if (email.length > MAX_EMAIL_LENGTH)
    return { field: 'email', message: `Email must be under ${MAX_EMAIL_LENGTH} characters.` };
  if (!EMAIL_REGEX.test(email.trim()))
    return { field: 'email', message: 'Invalid email format.' };
  return null;
}

export function validateCardPhone(phone: string): CardValidationError | null {
  if (!phone.trim()) return null;
  if (phone.length > MAX_PHONE_LENGTH)
    return { field: 'phone', message: `Phone must be under ${MAX_PHONE_LENGTH} characters.` };
  if (!PHONE_REGEX.test(phone.trim()))
    return { field: 'phone', message: 'Invalid phone format.' };
  return null;
}

export function validateCardUrl(url: string, fieldName: string): CardValidationError | null {
  if (!url.trim()) return null;
  if (url.length > MAX_URL_LENGTH)
    return { field: fieldName, message: `URL must be under ${MAX_URL_LENGTH} characters.` };
  if (!URL_REGEX.test(url.trim()))
    return { field: fieldName, message: 'URL must start with http:// or https://.' };
  return null;
}

export function validateCardSlug(slug: string): CardValidationError | null {
  if (!slug.trim()) return { field: 'slug', message: 'Slug is required.' };
  if (slug.length > MAX_SLUG_LENGTH)
    return { field: 'slug', message: `Slug must be under ${MAX_SLUG_LENGTH} characters.` };
  if (!SLUG_REGEX.test(slug))
    return { field: 'slug', message: 'Slug must contain only lowercase letters, numbers, and hyphens.' };
  return null;
}

export function validateSocialUrl(url: string, platform: string): CardValidationError | null {
  if (!url.trim()) return null;
  return validateCardUrl(url.trim(), `social_${platform}`);
}

export function validateCard(data: {
  title?: string;
  profile?: {
    name?: string;
    jobTitle?: string;
    company?: string;
    email?: string;
    phone?: string;
    website?: string;
    location?: string;
    bio?: string;
  };
  slug?: string;
}): CardValidationResult {
  const errors: CardValidationError[] = [];

  if (data.title) {
    const titleErr = validateCardName(data.title);
    if (titleErr) errors.push(titleErr);
  }

  if (data.profile) {
    if (data.profile.name !== undefined) {
      const nameErr = validateCardName(data.profile.name);
      if (nameErr) errors.push(nameErr);
    }
    if (data.profile.jobTitle !== undefined && data.profile.jobTitle.length > MAX_TITLE_LENGTH) {
      errors.push({ field: 'jobTitle', message: `Job title must be under ${MAX_TITLE_LENGTH} characters.` });
    }
    if (data.profile.company !== undefined && data.profile.company.length > MAX_COMPANY_LENGTH) {
      errors.push({ field: 'company', message: `Company must be under ${MAX_COMPANY_LENGTH} characters.` });
    }
    if (data.profile.bio !== undefined && data.profile.bio.length > MAX_BIO_LENGTH) {
      errors.push({ field: 'bio', message: `Bio must be under ${MAX_BIO_LENGTH} characters.` });
    }
    if (data.profile.location !== undefined && data.profile.location.length > MAX_LOCATION_LENGTH) {
      errors.push({ field: 'location', message: `Location must be under ${MAX_LOCATION_LENGTH} characters.` });
    }
    if (data.profile.email) {
      const emailErr = validateCardEmail(data.profile.email);
      if (emailErr) errors.push(emailErr);
    }
    if (data.profile.phone) {
      const phoneErr = validateCardPhone(data.profile.phone);
      if (phoneErr) errors.push(phoneErr);
    }
    if (data.profile.website) {
      const webErr = validateCardUrl(data.profile.website, 'website');
      if (webErr) errors.push(webErr);
    }
  }

  if (data.slug) {
    const slugErr = validateCardSlug(data.slug);
    if (slugErr) errors.push(slugErr);
  }

  return { isValid: errors.length === 0, errors };
}

export function validateNewCard(cardData: Partial<Card>): CardValidationResult {
  const errors: CardValidationError[] = [];

  const nameErr = validateCardName(cardData.title || '');
  if (nameErr) errors.push(nameErr);

  if (cardData.profile) {
    const profileNameErr = validateCardName(cardData.profile.name);
    if (profileNameErr) errors.push({ ...profileNameErr, field: 'profile.name' });
  }

  if (cardData.profile?.email) {
    const emailErr = validateCardEmail(cardData.profile.email);
    if (emailErr) errors.push({ ...emailErr, field: 'profile.email' });
  }
  if (cardData.profile?.phone) {
    const phoneErr = validateCardPhone(cardData.profile.phone);
    if (phoneErr) errors.push({ ...phoneErr, field: 'profile.phone' });
  }
  if (cardData.profile?.website) {
    const webErr = validateCardUrl(cardData.profile.website, 'profile.website');
    if (webErr) errors.push({ ...webErr, field: 'profile.website' });
  }

  if (cardData.settings?.links) {
    cardData.settings.links.forEach((link, i) => {
      if (link.url) {
        const urlErr = validateCardUrl(link.url, `settings.links[${i}].url`);
        if (urlErr) errors.push(urlErr);
      }
    });
  }

  if (cardData.settings?.socials) {
    cardData.settings.socials.forEach((social) => {
      if (social.url) {
        const socialErr = validateSocialUrl(social.url, social.platform);
        if (socialErr) errors.push(socialErr);
      }
    });
  }

  return { isValid: errors.length === 0, errors };
}
