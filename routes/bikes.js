const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Bike = require('../models/Bike');
const inMemoryBikes = require('../data/bikes');
const { jwtAuth } = require('../middleware/jwtAuth');

// Protege todos los endpoints de bicicletas con JWT
router.use(jwtAuth);

// Comprueba si Mongoose esta conectado para decidir usar BD o memoria
function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// GET /api/bikes  — Obtener todas las bicicletas
router.get('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const bikes = await Bike.find();
      return res.json(bikes);
    }
    res.json(inMemoryBikes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bikes/:id  — Obtener una bicicleta por ID
router.get('/:id', async (req, res) => {
  try {
    if (isDbConnected()) {
      const bike = await Bike.findById(req.params.id);
      if (!bike) return res.status(404).json({ error: 'Bicicleta no encontrada' });
      return res.json(bike);
    }
    // Fallback en memoria
    const bike = inMemoryBikes.find((b) => b.id === req.params.id);
    if (!bike) return res.status(404).json({ error: 'Bicicleta no encontrada' });
    res.json(bike);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/bikes  — Crear una nueva bicicleta
router.post('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const bike = new Bike(req.body);
      const saved = await bike.save();
      return res.status(201).json(saved);
    }
    // Fallback en memoria
    const newBike = { id: String(inMemoryBikes.length + 1).padStart(3, '0'), ...req.body };
    inMemoryBikes.push(newBike);
    res.status(201).json(newBike);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/bikes/:id  — Actualizar una bicicleta
router.put('/:id', async (req, res) => {
  try {
    if (isDbConnected()) {
      const bike = await Bike.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!bike) return res.status(404).json({ error: 'Bicicleta no encontrada' });
      return res.json(bike);
    }
    // Fallback en memoria
    const idx = inMemoryBikes.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Bicicleta no encontrada' });
    inMemoryBikes[idx] = { ...inMemoryBikes[idx], ...req.body };
    res.json(inMemoryBikes[idx]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/bikes/:id  — Eliminar una bicicleta
router.delete('/:id', async (req, res) => {
  try {
    if (isDbConnected()) {
      const bike = await Bike.findByIdAndDelete(req.params.id);
      if (!bike) return res.status(404).json({ error: 'Bicicleta no encontrada' });
      return res.json({ message: 'Bicicleta eliminada', bike });
    }
    // Fallback en memoria
    const idx = inMemoryBikes.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Bicicleta no encontrada' });
    const [removed] = inMemoryBikes.splice(idx, 1);
    res.json({ message: 'Bicicleta eliminada', bike: removed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
