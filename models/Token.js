const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '24h'   // MongoDB TTL index: el documento se borra automáticamente tras 24h
  }
});

module.exports = mongoose.model('Token', tokenSchema);
