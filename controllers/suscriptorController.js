const Suscriptor = require('../models/Suscriptor');

// 1. CREATE: Crear un nuevo suscriptor (POST)
exports.crearSuscriptor = async (req, res) => {
  try {
    const { nombre, correo, clave, frecuencia, terminos } = req.body;
    
    // Convertimos términos a booleano
    const terminosBool = terminos === 'on' || terminos === true;

    const nuevoSuscriptor = new Suscriptor({
      nombre,
      correo,
      clave,
      frecuencia,
      terminos: terminosBool
    });

    const guardado = await nuevoSuscriptor.save();
    res.status(201).json({ mensaje: 'Suscriptor creado', datos: guardado });
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al crear el suscriptor', error: error.message });
  }
};

// 2. READ: Obtener todos los suscriptores (GET)
exports.obtenerSuscriptores = async (req, res) => {
  try {
    const suscriptores = await Suscriptor.find();
    res.status(200).json(suscriptores);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los suscriptores', error: error.message });
  }
};

// 3. READ: Obtener un suscriptor por ID (GET)
exports.obtenerSuscriptor = async (req, res) => {
  try {
    const suscriptor = await Suscriptor.findById(req.params.id);
    if (!suscriptor) return res.status(404).json({ mensaje: 'Suscriptor no encontrado' });
    
    res.status(200).json(suscriptor);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al buscar el suscriptor', error: error.message });
  }
};

// 4. UPDATE: Actualizar un suscriptor (PUT)
exports.actualizarSuscriptor = async (req, res) => {
  try {
    const actualizado = await Suscriptor.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!actualizado) return res.status(404).json({ mensaje: 'Suscriptor no encontrado' });
    
    res.status(200).json({ mensaje: 'Suscriptor actualizado', datos: actualizado });
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al actualizar el suscriptor', error: error.message });
  }
};

// 5. DELETE: Eliminar un suscriptor (DELETE)
exports.eliminarSuscriptor = async (req, res) => {
  try {
    const eliminado = await Suscriptor.findByIdAndDelete(req.params.id);
    
    if (!eliminado) return res.status(404).json({ mensaje: 'Suscriptor no encontrado' });
    
    res.status(200).json({ mensaje: 'Suscriptor eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el suscriptor', error: error.message });
  }
};
