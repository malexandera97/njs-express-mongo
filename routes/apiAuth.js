const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_2026';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '24h';

// ─── POST /api/auth/login ────────────────────────────────────────────────────
// Autentica con email + password y devuelve un JWT
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son requeridos' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    if (!user.verificado) {
      return res.status(401).json({
        error: 'Debes verificar tu cuenta antes de iniciar sesión'
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      message: 'Autenticación exitosa',
      token,
      user: { id: user._id, email: user.email }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/auth/register ─────────────────────────────────────────────────
// Crea un usuario ya verificado (para uso con Postman/API; sin flujo de email)
router.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son requeridos' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Ya existe una cuenta con ese email' });
    }

    // El usuario de API se crea directamente verificado
    const user = await User.create({ email, password, verificado: true });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.status(201).json({
      message: 'Usuario creado exitosamente',
      token,
      user: { id: user._id, email: user.email }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
