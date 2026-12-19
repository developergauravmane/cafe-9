import nodemailer from 'nodemailer';
import type { CelebrationPayload, ContactPayload } from './validation.ts';

export interface EmailNotificationStatus {
  sent: boolean;
  reason?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const ownerEmail = process.env.OWNER_EMAIL?.trim();

  if (!host || !user || !pass || !ownerEmail) {
    return null;
  }

  return {
    ownerEmail,
    from: process.env.SMTP_FROM?.trim() || `"Cafe #9 Umarkhed" <${user}>`,
    transporter: nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    }),
  };
}

export async function sendContactNotification(
  payload: ContactPayload,
  referenceId: string
): Promise<EmailNotificationStatus> {
  const config = createTransporter();
  if (!config) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  try {
    await config.transporter.sendMail({
      from: config.from,
      to: config.ownerEmail,
      replyTo: payload.email,
      subject: `[Cafe #9 Enquiry ${referenceId}] Message from ${payload.name}`,
      text: [
        `New Contact Enquiry (${referenceId})`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Phone: ${payload.phone}`,
        '',
        'Message:',
        payload.message,
      ].join('\n'),
      html: `
        <div style="font-family: sans-serif; background: #080808; color: #F5EBDD; padding: 24px; border-radius: 12px;">
          <h2 style="color: #F5C400; margin-top: 0;">Cafe #9 — New Contact Enquiry</h2>
          <p><strong>Reference:</strong> ${escapeHtml(referenceId)}</p>
          <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(payload.phone)}</p>
          <p><strong>Message:</strong><br/>${escapeHtml(payload.message).replaceAll('\n', '<br/>')}</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.warn(
      '[Cafe #9 Mailer] Failed to send contact email:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return { sent: false, reason: 'SMTP delivery error' };
  }
}

export async function sendCelebrationNotification(
  payload: CelebrationPayload,
  referenceId: string
): Promise<EmailNotificationStatus> {
  const config = createTransporter();
  if (!config) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  try {
    await config.transporter.sendMail({
      from: config.from,
      to: config.ownerEmail,
      replyTo: payload.email,
      subject: `[Cafe #9 Celebration ${referenceId}] ${payload.celebrationType} — ${payload.name}`,
      text: [
        `New Celebration Enquiry (${referenceId})`,
        `Name: ${payload.name}`,
        `Phone: ${payload.phone}`,
        `Email: ${payload.email}`,
        `Celebration Type: ${payload.celebrationType}`,
        `Preferred Date: ${payload.preferredDate}`,
        `Number of Guests: ${payload.guests}`,
        '',
        'Additional Requirements:',
        payload.requirements || 'None specified',
      ].join('\n'),
      html: `
        <div style="font-family: sans-serif; background: #080808; color: #F5EBDD; padding: 24px; border-radius: 12px;">
          <h2 style="color: #F5C400; margin-top: 0;">Cafe #9 — New Celebration Enquiry</h2>
          <p><strong>Reference:</strong> ${escapeHtml(referenceId)}</p>
          <p><strong>Customer Name:</strong> ${escapeHtml(payload.name)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(payload.phone)}</p>
          <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
          <p><strong>Celebration Type:</strong> ${escapeHtml(payload.celebrationType)}</p>
          <p><strong>Preferred Date:</strong> ${escapeHtml(payload.preferredDate)}</p>
          <p><strong>Estimated Guests:</strong> ${escapeHtml(String(payload.guests))}</p>
          <p><strong>Additional Requirements:</strong><br/>${escapeHtml(payload.requirements || 'None specified').replaceAll('\n', '<br/>')}</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.warn(
      '[Cafe #9 Mailer] Failed to send celebration email:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return { sent: false, reason: 'SMTP delivery error' };
  }
}
