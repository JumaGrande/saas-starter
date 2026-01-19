import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  if (!resend) {
    console.warn('RESEND_API_KEY not set. Email not sent:', { to, subject });
    console.log('Email content:', html);
    return;
  }

  const fromEmail = process.env.EMAIL_FROM || 'noreply@example.com';

  try {
    const result = await resend.emails.send({
      from: fromEmail,
      to,
      subject,
      html,
    });

    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}
