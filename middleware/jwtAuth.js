const passport = require('passport');

// Protege rutas de la API: requiere un JWT válido en el header Authorization: Bearer <token>
function jwtAuth(req, res, next) {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      return res.status(401).json({
        error: 'Acceso denegado. Token JWT requerido o inválido.',
        detalle: info ? info.message : 'Sin token proporcionado'
      });
    }

    req.user = user;
    next();
  })(req, res, next);
}

module.exports = { jwtAuth };
