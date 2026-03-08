'use strict';
const nodemailer = require('nodemailer');

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    // Usar servidor SMTP real configurado en .env
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Usar cuenta de prueba Ethereal (no requiere configuración)
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('\n📧  Email configurado con cuenta de prueba Ethereal:');
    console.log('    Usuario :', testAccount.user);
    console.log('    Ver emails en: https://ethereal.email\n');
  }

  return transporter;
}

// ─── Email de bienvenida con link de verificación ───────────────────────────
async function sendVerificationEmail(email, token, baseUrl) {
  const transport = await getTransporter();
  const verifyUrl = `${baseUrl}/auth/verify/${token}`;

  const info = await transport.sendMail({
    from: '"Bike Rental Tegucigalpa" <no-reply@bikerental.hn>',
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

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log('📬  Preview email de verificación:', previewUrl);
  }

  return info;
}

// ─── Email de recuperación de contraseña ────────────────────────────────────
async function sendPasswordResetEmail(email, token, baseUrl) {
  const transport = await getTransporter();
  const resetUrl = `${baseUrl}/auth/reset-password/${token}`;

  const info = await transport.sendMail({
    from: '"Bike Rental Tegucigalpa" <no-reply@bikerental.hn>',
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

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log('📬  Preview email de recuperación:', previewUrl);
  }

  return info;
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
