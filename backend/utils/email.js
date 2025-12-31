const nodemailer = require('nodemailer');

let transporter;

const isEmailConfigured =
  process.env.SMTP_HOST &&
  process.env.SMTP_PORT &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS;

if (isEmailConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} else {
  console.warn('SMTP settings are not fully configured. Email notifications are disabled.');
}

const sendEmail = async ({ to, subject, text, html }) => {
  if (!transporter) {
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `Room Booking <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });
  } catch (error) {
    console.error('Error sending email:', error.message);
  }
};

module.exports = { sendEmail, isEmailConfigured };

