'use strict';
const nodemailer = require('nodemailer');
const sgMail    = require('@sendgrid/mail');

// ─── Selecciona el proveedor según el entorno ────────────────────────────────
// Producción (NODE_ENV=production + SENDGRID_API_KEY) → SendGrid
// Desarrollo/local                                    → Ethereal (sin config)

async function sendMail({ to, subject, html }) {
  if (process.env.NODE_ENV === 'production' && process.env.SENDGRID_API_KEY) {
    // ── SendGrid (producción / Heroku) ──────────────────────────────────────
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    await sgMail.send({
      from:    process.env.SENDGRID_FROM || 'no-reply@bikerental.hn',
      to, subject, html
    });
    console.log(`📧  Email enviado vía SendGrid a ${to}`);
  } else {
    // ── Ethereal (local / desarrollo) ──────────────────────────────────────
    const testAccount = await nodemailer.createTestAccount();
    const transport   = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
    const info = await transport.sendMail({
      from: '"Bike Rental Tegucigalpa" <no-reply@bikerental.hn>',
      to, subject, html
    });
    console.log('\n📧  Email de prueba (Ethereal):');
    console.log('    Para:', to);
    console.log('    Preview:', nodemailer.getTestMessageUrl(info), '\n');
  }
}

// ─── Email de bienvenida con link de verificación ───────────────────────────
async function sendVerificationEmail(email, token, baseUrl) {
  const verifyUrl = `${baseUrl}/auth/verify/${token}`;
  return sendMail({
    to: email,
    subject: '¡Bienvenido! Verifica tu cuenta — Bike Rental',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:#2c3e50;padding:24px;text-align:center;">
          <h1 style="color:white;margin:0;">🚲 Bike Rental Tegucigalpa</h1>
        </div>
        <div style="padding:32px;background:#f9f9f9;">
          <h2 style="color:#2c3e50;">¡Bienvenido/a!</h2>
          <p>Gracias por registrarte. Para activar tu cuenta haz clic en el botón:</p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${verifyUrl}"
               style="background:#27ae60;color:white;padding:14px 32px;text-decoration:none;
                      border-radius:5px;font-size:16px;display:inline-block;">
              ✅ Verificar mi cuenta
            </a>
          </div>
          <p style="color:#666;">O copia este enlace en tu navegador:</p>
          <p style="word-break:break-all;color:#3498db;">${verifyUrl}</p>
          <p style="color:#999;font-size:12px;">El enlace expira en 24 horas.</p>
        </div>
        <div style="background:#2c3e50;padding:16px;text-align:center;">
          <p style="color:#aaa;margin:0;font-size:12px;">© 2026 Bike Rental Tegucigalpa</p>
        </div>
      </div>
    `
  });
}

// ─── Email de recuperación de contraseña ────────────────────────────────────
async function sendPasswordResetEmail(email, token, baseUrl) {
  const resetUrl = `${baseUrl}/auth/reset-password/${token}`;
  return sendMail({
    to: email,
    subject: 'Recuperación de contraseña — Bike Rental',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:#2c3e50;padding:24px;text-align:center;">
          <h1 style="color:white;margin:0;">🚲 Bike Rental Tegucigalpa</h1>
        </div>
        <div style="padding:32px;background:#f9f9f9;">
          <h2 style="color:#2c3e50;">Recuperación de contraseña</h2>
          <p>Recibimos una solicitud para restablecer tu contraseña. Haz clic aquí:</p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${resetUrl}"
               style="background:#e74c3c;color:white;padding:14px 32px;text-decoration:none;
                      border-radius:5px;font-size:16px;display:inline-block;">
              🔑 Restablecer contraseña
            </a>
          </div>
          <p style="color:#666;">O copia este enlace en tu navegador:</p>
          <p style="word-break:break-all;color:#3498db;">${resetUrl}</p>
          <p style="color:#999;font-size:12px;">El enlace expira en 1 hora. Si no solicitaste esto, ignora este mensaje.</p>
        </div>
        <div style="background:#2c3e50;padding:16px;text-align:center;">
          <p style="color:#aaa;margin:0;font-size:12px;">© 2026 Bike Rental Tegucigalpa</p>
        </div>
      </div>
    `
  });
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
