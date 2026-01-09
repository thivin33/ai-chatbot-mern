const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
  // If SMTP settings are provided via env, attempt to send real email. Otherwise log to console.
  const smtpHost = process.env.SMTP_HOST;
  if (smtpHost) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });

    return transporter.sendMail({ from: process.env.SMTP_FROM || 'noreply@example.com', to, subject, text, html });
  }

  // Fallback: log link to console (useful for local development)
  console.log('--- sendEmail (dev mode) ---');
  console.log('To:', to);
  console.log('Subject:', subject);
  if (text) console.log('Text:', text);
  if (html) console.log('HTML:', html);
  console.log('---------------------------');
  return Promise.resolve();
};

module.exports = { sendEmail };
