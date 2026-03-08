const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email no válido']
    },
    password: {
      type: String,
      default: null       // null para usuarios que se registran vía OAuth
    },
    // ─── OAuth ──────────────────────────────────────────────────────────────
    googleId: {
      type: String,
      default: null
    },
    facebookId: {
      type: String,
      default: null
    },
    displayName: {
      type: String,
      default: null
    },
    foto: {
      type: String,
      default: null
    },
    // ─── Reset de contraseña ─────────────────────────────────────────────────
    passwordResetToken: {
      type: String,
      default: null
    },
    passwordResetTokenExpires: {
      type: Date,
      default: null
    },
    verificado: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Hash password before saving (solo si hay password local)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare plaintext password with hashed
userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

// ─── findOneOrCreateByGoogle ─────────────────────────────────────────────────
// Busca un usuario por googleId o por email; si no existe lo crea.
userSchema.statics.findOneOrCreateByGoogle = async function (profile) {
  const email = profile.emails && profile.emails[0]
    ? profile.emails[0].value
    : `${profile.id}@google.oauth`;

  let user = await this.findOne({ googleId: profile.id });
  if (user) return user;

  // Si ya existe un usuario con ese email (registro local previo), vincula la cuenta
  user = await this.findOne({ email });
  if (user) {
    user.googleId  = profile.id;
    user.verificado = true;
    if (!user.displayName) user.displayName = profile.displayName;
    if (!user.foto && profile.photos && profile.photos[0]) {
      user.foto = profile.photos[0].value;
    }
    return user.save();
  }

  // Crear nuevo usuario OAuth
  return this.create({
    googleId:    profile.id,
    email,
    displayName: profile.displayName,
    foto:        profile.photos && profile.photos[0] ? profile.photos[0].value : null,
    verificado:  true   // Los usuarios de Google ya tienen email verificado
  });
};

// ─── findOneOrCreateByFacebook ───────────────────────────────────────────────
userSchema.statics.findOneOrCreateByFacebook = async function (profile) {
  const email = profile.emails && profile.emails[0]
    ? profile.emails[0].value
    : `${profile.id}@facebook.oauth`;

  let user = await this.findOne({ facebookId: profile.id });
  if (user) return user;

  user = await this.findOne({ email });
  if (user) {
    user.facebookId = profile.id;
    user.verificado = true;
    if (!user.displayName) user.displayName = profile.displayName;
    return user.save();
  }

  return this.create({
    facebookId:  profile.id,
    email,
    displayName: profile.displayName,
    foto:        profile.photos && profile.photos[0] ? profile.photos[0].value : null,
    verificado:  true
  });
};

module.exports = mongoose.model('User', userSchema);
