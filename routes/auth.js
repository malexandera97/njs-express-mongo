const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const passport = require('passport');
const User = require('../models/User');
const Token = require('../models/Token');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/email');

// ─── GET /auth/register ─────────────────────────────────────────────────────
router.get('/register', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('register', {
    errors: req.flash('error'),
    success: req.flash('success')
  });
});

// ─── POST /auth/register ────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { email, password, confirmPassword } = req.body;

  if (!email || !password || !confirmPassword) {
    req.flash('error', 'Todos los campos son requeridos');
    return res.redirect('/auth/register');
  }
  if (password !== confirmPassword) {
    req.flash('error', 'Las contraseñas no coinciden');
    return res.redirect('/auth/register');
  }
  if (password.length < 6) {
    req.flash('error', 'La contraseña debe tener al menos 6 caracteres');
    return res.redirect('/auth/register');
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      req.flash('error', 'Ya existe una cuenta con ese email');
      return res.redirect('/auth/register');
    }

    const user = await User.create({ email, password });

    // Crear token de verificación (TTL 24h gestionado por MongoDB)
    const tokenValue = crypto.randomBytes(32).toString('hex');
    await Token.create({ user: user._id, token: tokenValue });

    // Enviar email de bienvenida con link de verificación
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    await sendVerificationEmail(email, tokenValue, baseUrl);

    req.flash('success', 'Cuenta creada. Revisa tu email para verificar tu cuenta.');
    res.redirect('/auth/login');
  } catch (err) {
    req.flash('error', 'Error al crear la cuenta: ' + err.message);
    res.redirect('/auth/register');
  }
});

// ─── GET /auth/verify/:token ────────────────────────────────────────────────
router.get('/verify/:token', async (req, res) => {
  try {
    const tokenDoc = await Token.findOne({ token: req.params.token }).populate('user');
    if (!tokenDoc) {
      req.flash('error', 'El enlace de verificación es inválido o ha expirado');
      return res.redirect('/auth/login');
    }

    await User.findByIdAndUpdate(tokenDoc.user._id, { verificado: true });
    await Token.deleteOne({ _id: tokenDoc._id });

    req.flash('success', '✅ Cuenta verificada exitosamente. Ya puedes iniciar sesión.');
    res.redirect('/auth/login');
  } catch (err) {
    req.flash('error', 'Error al verificar la cuenta');
    res.redirect('/auth/login');
  }
});

// ─── GET /auth/login ────────────────────────────────────────────────────────
router.get('/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('login', {
    errors: req.flash('error'),
    success: req.flash('success')
  });
});

// ─── POST /auth/login ───────────────────────────────────────────────────────
router.post('/login', (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/auth/login',
    failureFlash: true
  })(req, res, next);
});

// ─── GET /auth/logout ───────────────────────────────────────────────────────
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash('success', 'Sesión cerrada correctamente');
    res.redirect('/auth/login');
  });
});

// ─── GET /auth/forgot-password ──────────────────────────────────────────────
router.get('/forgot-password', (req, res) => {
  res.render('forgot-password', {
    errors: req.flash('error'),
    success: req.flash('success')
  });
});

// ─── POST /auth/forgot-password ─────────────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    // Siempre mostrar éxito para evitar enumeración de emails
    if (user) {
      const tokenValue = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 3_600_000); // 1 hora

      await User.findByIdAndUpdate(user._id, {
        passwordResetToken: tokenValue,
        passwordResetTokenExpires: expires
      });

      const baseUrl = `${req.protocol}://${req.get('host')}`;
      await sendPasswordResetEmail(email, tokenValue, baseUrl);
    }

    req.flash('success', 'Si el email existe recibirás instrucciones para recuperar tu contraseña.');
    res.redirect('/auth/forgot-password');
  } catch (err) {
    req.flash('error', 'Error al procesar la solicitud');
    res.redirect('/auth/forgot-password');
  }
});

// ─── GET /auth/reset-password/:token ────────────────────────────────────────
router.get('/reset-password/:token', async (req, res) => {
  const user = await User.findOne({
    passwordResetToken: req.params.token,
    passwordResetTokenExpires: { $gt: Date.now() }
  });

  if (!user) {
    req.flash('error', 'El enlace de recuperación es inválido o ha expirado');
    return res.redirect('/auth/forgot-password');
  }

  res.render('reset-password', {
    token: req.params.token,
    errors: req.flash('error'),
    success: req.flash('success')
  });
});

// ─── POST /auth/reset-password/:token ───────────────────────────────────────
router.post('/reset-password/:token', async (req, res) => {
  const { password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    req.flash('error', 'Las contraseñas no coinciden');
    return res.redirect(`/auth/reset-password/${req.params.token}`);
  }
  if (password.length < 6) {
    req.flash('error', 'La contraseña debe tener al menos 6 caracteres');
    return res.redirect(`/auth/reset-password/${req.params.token}`);
  }

  try {
    const user = await User.findOne({
      passwordResetToken: req.params.token,
      passwordResetTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error', 'El enlace de recuperación es inválido o ha expirado');
      return res.redirect('/auth/forgot-password');
    }

    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetTokenExpires = null;
    await user.save();

    req.flash('success', '✅ Contraseña actualizada. Ya puedes iniciar sesión.');
    res.redirect('/auth/login');
  } catch (err) {
    req.flash('error', 'Error al actualizar la contraseña');
    res.redirect(`/auth/reset-password/${req.params.token}`);
  }
});

// ─── Google OAuth ────────────────────────────────────────────────────────────
// GET /auth/google  — Iniciar flujo OAuth con Google
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// GET /auth/google/callback  — Google redirige aquí tras autenticar
router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/auth/login',
    failureFlash: true
  }),
  (req, res) => res.redirect('/dashboard')
);

// ─── Facebook OAuth ───────────────────────────────────────────────────────────
// GET /auth/facebook  — Iniciar flujo OAuth con Facebook
router.get('/facebook',
  passport.authenticate('facebook', { scope: ['email'] })
);

// GET /auth/facebook/callback  — Facebook redirige aquí
router.get('/facebook/callback',
  passport.authenticate('facebook', {
    failureRedirect: '/auth/login',
    failureFlash: true
  }),
  (req, res) => res.redirect('/dashboard')
);

module.exports = router;
