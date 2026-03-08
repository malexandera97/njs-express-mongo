const passport = require('passport');
const { Strategy: LocalStrategy }    = require('passport-local');
const { Strategy: JwtStrategy,
        ExtractJwt }                 = require('passport-jwt');
const { Strategy: GoogleStrategy }   = require('passport-google-oauth20');
const { Strategy: FacebookStrategy } = require('passport-facebook');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_2026';

// ─── Estrategia Local (login con email + password → sesión web) ─────────────
passport.use(
  'local',
  new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        return done(null, false, { message: 'Email o contraseña incorrectos' });
      }

      const match = await user.comparePassword(password);
      if (!match) {
        return done(null, false, { message: 'Email o contraseña incorrectos' });
      }

      if (!user.verificado) {
        return done(null, false, {
          message: 'Debes verificar tu cuenta antes de iniciar sesión. Revisa tu email.'
        });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);

// ─── Estrategia JWT (autenticación API con Bearer token) ────────────────────
passport.use(
  'jwt',
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: JWT_SECRET
    },
    async (payload, done) => {
      try {
        const user = await User.findById(payload.id);
        if (!user) return done(null, false);
        return done(null, user);
      } catch (err) {
        return done(err, false);
      }
    }
  )
);

// ─── Estrategia Google OAuth 2.0 ────────────────────────────────────────────
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    'google',
    new GoogleStrategy(
      {
        clientID:     process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:  process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
        scope: ['profile', 'email']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await User.findOneOrCreateByGoogle(profile);
          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
}

// ─── Estrategia Facebook OAuth ───────────────────────────────────────────────
// Valida el token de Facebook y obtiene/crea el usuario correspondiente
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(
    'facebook',
    new FacebookStrategy(
      {
        clientID:     process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL:  process.env.FACEBOOK_CALLBACK_URL || '/auth/facebook/callback',
        profileFields: ['id', 'displayName', 'photos', 'email']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await User.findOneOrCreateByFacebook(profile);
          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
}

// ─── Serialización de sesión ─────────────────────────────────────────────────
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
