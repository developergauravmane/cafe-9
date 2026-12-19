export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
  website?: string;
}

export const CELEBRATION_TYPES = [
  'Birthday',
  'Anniversary',
  'Friends & Family Get-Together',
  'Special Party',
  'Other',
] as const;

export type CelebrationType = (typeof CELEBRATION_TYPES)[number];

export interface CelebrationPayload {
  name: string;
  phone: string;
  email: string;
  celebrationType: CelebrationType;
  preferredDate: string;
  guests: number;
  requirements: string;
  website?: string;
}

export interface ValidationResult<T> {
  ok: boolean;
  errors: Record<string, string>;
  data?: T;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s()-]{6,18}\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function cleanMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateContactInput(body: unknown): ValidationResult<ContactPayload> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errors: { form: 'Invalid request payload.' } };
  }

  const raw = body as Record<string, unknown>;
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return { ok: false, errors: { form: 'Submission rejected.' } };
  }

  const name = cleanString(raw.name, 100);
  const email = cleanString(raw.email, 160).toLowerCase();
  const phone = cleanString(raw.phone, 24);
  const message = cleanMultiline(raw.message, 1500);

  const errors: Record<string, string> = {};

  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = phone.replace(/\D/g, '');
  if (!PHONE_RE.test(phone) || digits.length < 8 || digits.length > 15) {
    errors.phone = 'Please enter a valid phone number (8–15 digits).';
  }
  if (message.length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: { name, email, phone, message },
  };
}

export function validateCelebrationInput(
  body: unknown
): ValidationResult<CelebrationPayload> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errors: { form: 'Invalid request payload.' } };
  }

  const raw = body as Record<string, unknown>;
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return { ok: false, errors: { form: 'Submission rejected.' } };
  }

  const name = cleanString(raw.name, 100);
  const phone = cleanString(raw.phone, 24);
  const email = cleanString(raw.email, 160).toLowerCase();
  const celebrationType = cleanString(raw.celebrationType, 60);
  const preferredDate = cleanString(raw.preferredDate, 20);
  const guestsNum = Number(raw.guests);
  const requirements = cleanMultiline(raw.requirements, 1500);

  const errors: Record<string, string> = {};

  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  const digits = phone.replace(/\D/g, '');
  if (!PHONE_RE.test(phone) || digits.length < 8 || digits.length > 15) {
    errors.phone = 'Please enter a valid phone number (8–15 digits).';
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!CELEBRATION_TYPES.includes(celebrationType as CelebrationType)) {
    errors.celebrationType = 'Please select a valid celebration type.';
  }
  if (!DATE_RE.test(preferredDate)) {
    errors.preferredDate = 'Please select a preferred date.';
  } else {
    const parsedDate = new Date(`${preferredDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate < today) {
      errors.preferredDate = 'Preferred date cannot be in the past.';
    }
  }
  if (!Number.isInteger(guestsNum) || guestsNum < 1 || guestsNum > 200) {
    errors.guests = 'Please enter a guest count between 1 and 200.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      name,
      phone,
      email,
      celebrationType: celebrationType as CelebrationType,
      preferredDate,
      guests: guestsNum,
      requirements,
    },
  };
}
