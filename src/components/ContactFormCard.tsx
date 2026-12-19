import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, Send, AlertCircle } from 'lucide-react';

interface ContactFormState {
  name: string;
  email: string;
  phone: string;
  message: string;
  website: string;
}

const INITIAL_STATE: ContactFormState = {
  name: '',
  email: '',
  phone: '',
  message: '',
  website: '',
};

export function ContactFormCard() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  const validateClient = (): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      next.phone = 'Please enter a valid phone number (8–15 digits).';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please write at least 10 characters in your message.';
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
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
          data.message || 'Could not send your message. Please check your entries.'
        );
        return;
      }

      setSuccessInfo({
        referenceId: data.referenceId || 'SAVED',
        message:
          data.message ||
          'Your enquiry has been received by Cafe #9.',
      });
      setForm(INITIAL_STATE);
      setErrors({});
    } catch {
      setServerError(
        'Network error while sending your message. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl bg-surface-container border border-outline-variant p-6 md:p-8 flex flex-col justify-between">
      <AnimatePresence mode="wait">
        {successInfo ? (
          <motion.div
            key="contact-success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center justify-center text-center py-10 gap-4 my-auto"
          >
            <div className="w-16 h-16 rounded-full bg-primary/15 border border-primary flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-primary" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-2xl font-semibold text-on-surface-container">
              Message Received
            </h3>
            <p className="font-body text-sm text-on-surface-variant max-w-md leading-relaxed">
              {successInfo.message}
            </p>
            <p className="font-mono text-xs text-primary tracking-wider tabular-nums">
              Reference ID: {successInfo.referenceId}
            </p>
            <button
              type="button"
              onClick={() => setSuccessInfo(null)}
              className="mt-2 px-6 py-2.5 rounded-full border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Send Another Message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="contact-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1 mb-1">
              <span className="font-label text-xs font-medium text-secondary tracking-[0.12em] uppercase">
                Send an Enquiry
              </span>
              <h3 className="font-headline text-2xl font-semibold text-on-surface-container">
                Write to Cafe #9
              </h3>
            </div>

            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-950/50 border border-red-700/60 text-red-200 text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Honeypot spam protection */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-name"
                className="font-label text-xs font-medium text-on-surface"
              >
                Customer Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                placeholder="Your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors"
              />
              {errors.name && (
                <span className="text-xs text-red-400">{errors.name}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-email"
                  className="font-label text-xs font-medium text-on-surface"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors"
                />
                {errors.email && (
                  <span className="text-xs text-red-400">{errors.email}</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="contact-phone"
                  className="font-label text-xs font-medium text-on-surface"
                >
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors"
                />
                {errors.phone && (
                  <span className="text-xs text-red-400">{errors.phone}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-message"
                className="font-label text-xs font-medium text-on-surface"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                placeholder="Tell us how we can help..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors resize-y"
              />
              {errors.message && (
                <span className="text-xs text-red-400">{errors.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-primary text-on-primary font-label text-sm font-semibold transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Sending Message...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
