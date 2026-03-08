// New Relic — debe ser el primer require en producción
if (process.env.NODE_ENV === 'production') {
  require('newrelic');
}

require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('./config/passport');
const { ensureAuth } = require('./middleware/ensureAuth');

const bikesRouter   = require('./routes/bikes');
const authRouter    = require('./routes/auth');
const apiAuthRouter = require('./routes/apiAuth');

const app = express();
const PORT      = process.env.PORT      || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/red_bicicletas';

// ─── Motor de vistas ────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── Middleware estático y parsers ──────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Sesión ─────────────────────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_session_secret_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 horas
}));

// ─── Passport ───────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ─── Flash ──────────────────────────────────────────────────────────────────
app.use(flash());

// Hace disponible el usuario en todas las vistas
app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  next();
});

// ─── Rutas ──────────────────────────────────────────────────────────────────
app.use('/auth',      authRouter);
app.use('/api/auth',  apiAuthRouter);
app.use('/api/bikes', bikesRouter);

// Dashboard protegido — redirige a login si no hay sesión
app.get('/dashboard', ensureAuth, (req, res) => {
  res.render('dashboard', { user: req.user });
});

// Raíz: redirige a dashboard si está autenticado, sino sirve el mapa público
app.get('/', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// ─── Arranque (solo cuando se ejecuta directamente, no en tests) ─────────────
if (require.main === module) {
  mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado a MongoDB en', MONGO_URI))
    .catch((err) => console.warn('MongoDB no disponible:', err.message));

  app.listen(PORT, () => {
    console.log(`Servidor Express corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
