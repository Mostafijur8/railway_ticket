import { environment } from '../../config/environment.js';

type PasswordResetEmail = {
  to: string;
  name: string;
  resetUrl: string;
};

/**
 * Password reset emails are delivered through Resend when both credentials are
 * configured. Local development logs the link instead so the flow can be tested
 * without an email account.
 */
export function canSendPasswordResetEmail(): boolean {
  return Boolean(environment.RESEND_API_KEY && environment.EMAIL_FROM);
}

export async function sendPasswordResetEmail({ to, name, resetUrl }: PasswordResetEmail): Promise<void> {
  const apiKey = environment.RESEND_API_KEY;
  const from = environment.EMAIL_FROM;

  if (!apiKey || !from) {
    if (environment.NODE_ENV !== 'production') {
      console.info(`[auth] Password reset link for ${to}: ${resetUrl}`);
      return;
    }
    throw new Error('Password reset email delivery is not configured.');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: 'Reset your Railway password',
      text: [
        `Hello ${name},`,
        '',
        'Use the link below to reset your Railway password. It expires in one hour and can be used once.',
        resetUrl,
        '',
        'If you did not request this, you can ignore this email.',
      ].join('\n'),
      html: [
        `<p>Hello ${escapeHtml(name)},</p>`,
        '<p>Use the link below to reset your Railway password. It expires in one hour and can be used once.</p>',
        `<p><a href="${escapeHtml(resetUrl)}">Reset your password</a></p>`,
        '<p>If you did not request this, you can ignore this email.</p>',
      ].join(''),
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend rejected the password reset email (${response.status}): ${detail.slice(0, 300)}`);
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
