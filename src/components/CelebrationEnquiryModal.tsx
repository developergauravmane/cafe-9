import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, PartyPopper, X } from 'lucide-react';

const CELEBRATION_OPTIONS = [
  'Birthday',
  'Anniversary',
  'Friends & Family Get-Together',
  'Special Party',
  'Other',
] as const;

interface CelebrationEnquiryModalProps {
  open: boolean;
  onClose: () => void;
  defaultType?: (typeof CELEBRATION_OPTIONS)[number];
}

interface CelebrationFormState {
  name: string;
  phone: string;
  email: string;
  celebrationType: (typeof CELEBRATION_OPTIONS)[number];
  preferredDate: string;
  guests: string;
  requirements: string;
  website: string;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CelebrationEnquiryModal({
  open,
  onClose,
  defaultType = 'Birthday',
}: CelebrationEnquiryModalProps) {
  const [form, setForm] = useState<CelebrationFormState>({
    name: '',
    phone: '',
    email: '',
    celebrationType: defaultType,
    preferredDate: '',
    guests: '10',
    requirements: '',
    website: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    setForm((prev) => ({ ...prev, celebrationType: defaultType }));
  }, [defaultType]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const validateClient = (): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your name.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      next.phone = 'Please enter a valid phone number (8–15 digits).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.preferredDate) {
      next.preferredDate = 'Please choose a preferred date.';
    }
    const guestCount = Number(form.guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 200) {
      next.guests = 'Enter a guest count between 1 and 200.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/celebrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          guests: Number(form.guests),
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        referenceId?: string;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(
          data.message ||
            'Could not submit your celebration enquiry. Please review the form.'
        );
        return;
      }

      setConfirmation({
        referenceId: data.referenceId || 'SAVED',
        message:
          data.message ||
          'Your celebration enquiry has been saved. Our team will reach out to coordinate details.',
      });
      setErrors({});
    } catch {
      setServerError(
        'Network error while submitting your enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setConfirmation(null);
    setServerError(null);
    setErrors({});
    setForm({
      name: '',
      phone: '',
      email: '',
      celebrationType: defaultType,
      preferredDate: '',
      guests: '10',
      requirements: '',
      website: '',
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-black/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-modal-title"
      onClick={handleResetAndClose}
    >
      <div
        className="rounded-xl bg-surface-container text-on-surface border border-outline-variant p-6 md:p-8 max-w-xl w-full shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <span className="font-label text-xs font-medium text-secondary tracking-[0.12em] uppercase">
              Cafe #9 Celebrations
            </span>
            <h2
              id="celebration-modal-title"
              className="font-headline text-2xl md:text-3xl font-semibold text-on-surface-container mt-1"
            >
              Plan Your Celebration
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close celebration enquiry dialog"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface hover:text-primary shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {confirmation ? (
            <motion.div
              key="celebration-success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center text-center py-8 gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-primary/15 border border-primary flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-headline text-2xl font-semibold text-on-surface-container">
                Enquiry Submitted
              </h3>
              <p className="font-body text-sm text-on-surface-variant max-w-md leading-relaxed">
                {confirmation.message}
              </p>
              <p className="font-mono text-xs text-primary tracking-wider tabular-nums">
                Enquiry Reference: {confirmation.referenceId}
              </p>
              <p className="font-body text-xs text-on-surface-variant max-w-sm">
                Please note: this is an enquiry request—dates and decor
                arrangements are confirmed directly with our team.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-2 px-7 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Done
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="celebration-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                Share your celebration details below. Submitting sends an
                enquiry to our team—final arrangements are confirmed directly
                with you.
              </p>

              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/50 border border-red-700/60 text-red-200 text-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="celeb-website">Website</label>
                <input
                  id="celeb-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="celeb-name"
                    className="font-label text-xs font-medium text-on-surface"
                  >
                    Customer Name
                  </label>
                  <input
                    id="celeb-name"
                    type="text"
                    required
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                  />
                  {errors.name && (
                    <span className="text-xs text-red-400">{errors.name}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="celeb-phone"
                    className="font-label text-xs font-medium text-on-surface"
                  >
                    Phone Number
                  </label>
                  <input
                    id="celeb-phone"
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                  />
                  {errors.phone && (
                    <span className="text-xs text-red-400">{errors.phone}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="celeb-email"
                    className="font-label text-xs font-medium text-on-surface"
                  >
                    Email
                  </label>
                  <input
                    id="celeb-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                  />
                  {errors.email && (
                    <span className="text-xs text-red-400">{errors.email}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="celeb-type"
                    className="font-label text-xs font-medium text-on-surface"
                  >
                    Celebration Type
                  </label>
                  <select
                    id="celeb-type"
                    value={form.celebrationType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        celebrationType: e.target
                          .value as (typeof CELEBRATION_OPTIONS)[number],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    {CELEBRATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.celebrationType && (
                    <span className="text-xs text-red-400">
                      {errors.celebrationType}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="celeb-date"
                    className="font-label text-xs font-medium text-on-surface"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="celeb-date"
                    type="date"
                    required
                    min={getTodayDateString()}
                    value={form.preferredDate}
                    onChange={(e) =>
                      setForm({ ...form, preferredDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                  {errors.preferredDate && (
                    <span className="text-xs text-red-400">
                      {errors.preferredDate}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="celeb-guests"
                    className="font-label text-xs font-medium text-on-surface"
                  >
                    Number of Guests
                  </label>
                  <input
                    id="celeb-guests"
                    type="number"
                    min={1}
                    max={200}
                    required
                    value={form.guests}
                    onChange={(e) =>
                      setForm({ ...form, guests: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                  />
                  {errors.guests && (
                    <span className="text-xs text-red-400">{errors.guests}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="celeb-requirements"
                  className="font-label text-xs font-medium text-on-surface"
                >
                  Additional Requirements
                </label>
                <textarea
                  id="celeb-requirements"
                  rows={3}
                  placeholder="Balloon colour preferences, seating area, time window, or special requests..."
                  value={form.requirements}
                  onChange={(e) =>
                    setForm({ ...form, requirements: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-2.5 rounded-full border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold transition-transform hover:scale-[1.01] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <PartyPopper className="w-4 h-4" aria-hidden="true" />
                      <span>Send Celebration Enquiry</span>
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
