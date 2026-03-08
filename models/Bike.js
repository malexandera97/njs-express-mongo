const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  description: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const bikeSchema = new mongoose.Schema(
  {
    model:     { type: String, required: true },
    brand:     { type: String, required: true },
    color:     { type: String, required: true },
    available: { type: Boolean, default: true },
    location:  { type: locationSchema, required: true }
  },
  { timestamps: true }
);

const Bike = mongoose.model('Bike', bikeSchema);

module.exports = Bike;
