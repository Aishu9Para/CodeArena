import nodemailer from 'nodemailer';
import { env } from './env';

// Create transporter — supports Gmail, Outlook, or any SMTP
function createTransporter() {
  if (!env.SMTP_USER || !env.SMTP_PASS) return null;

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465, // true for port 465 (SSL), false for 587 (TLS)
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false, // allow self-signed certs in dev
    },
  });
}

export const transporter = createTransporter();

export async function sendMail(to: string, subject: string, html: string) {
  if (!transporter) {
    console.log(`[MAIL SKIPPED — no SMTP config] To: ${to} | Subject: ${subject}`);
    console.log('[TIP] Add SMTP_USER and SMTP_PASS to server/.env to enable emails');
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM || `"CodeArena" <${env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[MAIL SENT] To: ${to} | MessageId: ${info.messageId}`);
  } catch (err) {
    console.error(`[MAIL FAILED] To: ${to} | Error:`, err);
    throw err; // rethrow so callers can handle (or use .catch() to ignore)
  }
}
