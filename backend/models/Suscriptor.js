const mongoose = require('mongoose');

const suscriptorSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  correo: { type: String, required: true, unique: true },
  clave: { type: String, required: true },
  frecuencia: { type: String, required: true },
  terminos: { type: Boolean, required: true },
  token: { type: String },
  creadoPor: { type: String },
  fechaSuscripcion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Suscriptor', suscriptorSchema);
