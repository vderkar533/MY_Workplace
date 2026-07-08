const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../utils/logger');

let transporter;

function getTransporter() {
  if (!env.mail.host || !env.mail.user) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      auth: { user: env.mail.user, pass: env.mail.pass }
    });
  }
  return transporter;
}

const path = require('path');

async function sendMail({ to, subject, text, html }) {
  const tx = getTransporter();
  if (!tx || !to) {
    logger.info({ to, subject }, 'Email skipped; SMTP is not configured');
    return;
  }
  
  const mailOptions = { from: env.mail.from, to, subject, text, html };
  await tx.sendMail(mailOptions);
}

function buildAttractiveEmailHtml({ title, greeting = 'Dear Sir/Mam,', contentHtml }) {
  return `
<div style="font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #334155; max-width: 650px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05); background-color: #ffffff;">
  <!-- Header with Workplace styled HTML circle + Portal name on Left, and Lloyds Metals styled HTML badge on Right -->
  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #0f172a; border-bottom: 4px solid #dc2626; padding: 18px 24px; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;">
    <tr>
      <td align="left" valign="middle">
        <table cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="middle" style="padding-right: 12px;">
              <!-- Pure HTML Workplace Circle Logo -->
              <div style="width: 38px; height: 38px; border-radius: 50%; background-color: #ffffff; color: #dc2626; text-align: center; line-height: 38px; font-weight: 900; font-size: 15px; font-family: system-ui, -apple-system, sans-serif; box-shadow: 0 2px 4px rgba(0,0,0,0.1); border: 2px solid #dc2626;">
                MW
              </div>
            </td>
            <td valign="middle" style="line-height: 1.2;">
              <span style="font-size: 19px; font-weight: 900; letter-spacing: 2px; color: #ffffff; text-transform: uppercase; display: block;">MY WORKPLACE</span>
              <span style="font-size: 10px; font-weight: 600; letter-spacing: 1px; color: #94a3b8; text-transform: uppercase; display: block; margin-top: 2px;">HR TICKETING SYSTEM</span>
            </td>
          </tr>
        </table>
      </td>
      <td align="right" valign="middle">
        <!-- Pure HTML Lloyds Metals Logo Block -->
        <table cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td valign="middle" style="padding-right: 8px;">
              <!-- Gear shape representation: white border circle with center line -->
              <div style="width: 24px; height: 24px; border-radius: 50%; border: 2px dashed #ffffff; background-color: transparent; text-align: center; line-height: 24px; color: #ffffff; font-weight: 900; font-size: 10px;">
                |
              </div>
            </td>
            <td valign="middle">
              <div style="background-color: #dc2626; padding: 4px 10px; border-radius: 2px;">
                <span style="color: #000000; font-weight: 900; font-size: 12px; letter-spacing: 1px; font-family: system-ui, -apple-system, sans-serif; text-transform: uppercase; display: block;">LLOYDS</span>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  
  <!-- Body Container -->
  <div style="padding: 32px 24px; line-height: 1.6; background-color: #ffffff;">
    ${title ? `<h2 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px;">${title}</h2>` : ''}
    <p style="font-size: 15px; margin-top: 0; color: #0f172a; font-weight: 600;">${greeting}</p>
    <div style="font-size: 15px; color: #334155;">
      ${contentHtml}
    </div>
  </div>
  
  <!-- Footer -->
  <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 24px; text-align: center;">
    <p style="margin: 0; font-size: 13px; font-weight: 700; color: #0f172a;">Thanks & Regards,</p>
    <p style="margin: 4px 0 0 0; font-size: 13px; font-weight: 600; color: #64748b;">MY workplace team</p>
    <p style="margin: 2px 0 0 0; font-size: 13px; font-weight: 600; color: #dc2626;">Hr Ticketing System</p>
    <p style="margin: 16px 0 0 0; font-size: 11px; color: #94a3b8; line-height: 1.4;">
      This is an automated system notification from the MY WORKPLACE HR TICKETING SYSTEM. Please do not reply directly to this email.
    </p>
  </div>
</div>
  `;
}

module.exports = { sendMail, buildAttractiveEmailHtml };
