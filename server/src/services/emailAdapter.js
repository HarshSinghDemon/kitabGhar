import nodemailer from 'nodemailer';

const devEmailOutbox = [];

export function getEmailAdapterStatus() {
  const configured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  return {
    configured,
    mode: configured ? 'smtp' : 'local_dev_outbox',
    host: process.env.SMTP_HOST || null,
  };
}

export async function sendEmailNotification({ to, subject, text, html = null }) {
  const status = getEmailAdapterStatus();

  if (!status.configured) {
    const entry = {
      id: `DEV-MAIL-${Date.now()}`,
      to,
      subject,
      text,
      queuedAt: new Date().toISOString(),
    };
    devEmailOutbox.unshift(entry);
    if (devEmailOutbox.length > 50) devEmailOutbox.pop();
    return { delivered: false, mode: 'local_dev_outbox', entry };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@kitabghar.local',
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });

  return { delivered: true, mode: 'smtp', messageId: info.messageId };
}

export function getDevEmailOutbox() {
  return devEmailOutbox;
}
