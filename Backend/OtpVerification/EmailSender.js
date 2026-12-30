const nodemailer = require('nodemailer');
const config = require('../config');

// Sender details come from environment variables.
// - BREVO_API_KEY set: email goes through Brevo's HTTPS API. Needed on hosts that
//   block normal email ports (SMTP), such as Railway's cheaper plans.
// - otherwise: Gmail with an App password (EMAIL_USER, EMAIL_PASS).
const { EMAIL_USER, EMAIL_PASS, BREVO_API_KEY } = config;

const sendWithBrevo = async (to, subject, html) => {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Liflow', email: EMAIL_USER },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
};

const sendWithGmail = (to, subject, html) =>
  nodemailer
    .createTransport({
      service: 'gmail',
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
      connectionTimeout: 15000,
    })
    .sendMail({ from: `"Liflow" <${EMAIL_USER}>`, to, subject, html });

/**
 * Sends an email with the given subject and HTML content
 * @param {string} to - Recipient email (user's email)
 * @param {string} subject - Email subject
 * @param {string} html - HTML content of the email
 */
const sendEmail = async (to, subject, html) => {
  try {
    await (BREVO_API_KEY ? sendWithBrevo : sendWithGmail)(to, subject, html);
    console.log('Email sent');
  } catch (error) {
    console.error('Failed to send email:', error.message);
    throw error;
  }
};

module.exports = sendEmail;
