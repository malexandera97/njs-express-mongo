const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bikesRouter = require('./routes/bikes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/red_bicicletas';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Rutas
app.use('/api/bikes', bikesRouter);

// Ruta raiz - mensaje de bienvenida a Express
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Solo conectar y escuchar cuando se ejecuta directamente (no en tests)
if (require.main === module) {
  mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado a MongoDB en', MONGO_URI))
    .catch((err) => console.warn('MongoDB no disponible:', err.message));

  app.listen(PORT, () => {
    console.log(`Servidor Express corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
