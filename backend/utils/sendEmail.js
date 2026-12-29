
import nodemailer from "nodemailer";

/**
 * TaleBridge — Email Sender using Mailjet SMTP
 */

export async function sendEmail({ to, subject, html }) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM;

  if (!host || !user || !pass || !from) {
    throw new Error(
      `[sendEmail] Missing SMTP configuration. host=${!!host}, user=${!!user}, pass=${!!pass}, from=${!!from}`
    );
  }

  if (!to || !subject || !html) {
    throw new Error(
      "[sendEmail] Missing required email fields."
    );
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: false,
    auth: {
      user,
      pass,
    },
  });

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    console.log("Mailjet email sent successfully:", info.messageId);
    return info;
  } catch (error) {
    console.error(
      "Mailjet SMTP error:",
      error.response || error.message || error
    );

    throw error;
  }
}
