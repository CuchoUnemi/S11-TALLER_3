const Suscriptor = require('../models/Suscriptor');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto_jwt_taller_web_2026';

const generarJWT = (id, correo) => {
  return jwt.sign({ id, correo }, JWT_SECRET, { expiresIn: '2h' });
};

exports.crearSuscriptor = async (req, res) => {
  try {
    const { nombre, correo, clave, frecuencia, terminos } = req.body;
    
    const existe = await Suscriptor.findOne({ correo });
    if (existe) {
      return res.status(400).json({ mensaje: 'El correo electrónico ya está registrado' });
    }

    const terminosBool = terminos === 'on' || terminos === true;
    const claveHasheada = bcrypt.hashSync(clave, 10);

    const nuevoSuscriptor = new Suscriptor({
      nombre,
      correo,
      clave: claveHasheada,
      frecuencia,
      terminos: terminosBool
    });

    const guardado = await nuevoSuscriptor.save();
    const token = generarJWT(guardado._id, guardado.correo);

    const datosUsuario = guardado.toObject();
    delete datosUsuario.clave;

    res.status(201).json({ 
      mensaje: 'Usuario registrado con contraseña hasheada y token temporal JWT generado', 
      token, 
      datos: datosUsuario 
    });
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al crear la cuenta', error: error.message });
  }
};

exports.iniciarSesion = async (req, res) => {
  try {
    const { correo, clave } = req.body;
    
    const suscriptor = await Suscriptor.findOne({ correo });
    if (!suscriptor) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }
    
    const claveValida = bcrypt.compareSync(clave, suscriptor.clave);
    if (!claveValida) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }
    
    const token = generarJWT(suscriptor._id, suscriptor.correo);
    
    const datosUsuario = suscriptor.toObject();
    delete datosUsuario.clave;

    res.status(200).json({ 
      mensaje: 'Inicio de sesión exitoso. Token JWT generado.', 
      token, 
      datos: datosUsuario 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor al iniciar sesión: ' + error.message });
  }
};

exports.consultarPorToken = async (req, res) => {
  try {
    const { token } = req.params;
    
    let decodificado;
    try {
      decodificado = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Token JWT inválido o ha expirado (el tiempo de sesión terminó)' });
    }

    const suscriptor = await Suscriptor.findById(decodificado.id).select('-clave');
    
    if (!suscriptor) {
      return res.status(404).json({ error: 'Usuario asociado al token ya no existe en MongoDB' });
    }
    
    res.status(200).json({ 
      mensaje: 'Registro recuperado exitosamente de MongoDB mediante decodificación del Token JWT temporal', 
      datos: suscriptor 
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al consultar MongoDB con el token JWT', error: error.message });
  }
};

exports.obtenerSuscriptores = async (req, res) => {
  try {
    const suscriptores = await Suscriptor.find().select('-clave');
    res.status(200).json(suscriptores);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los suscriptores', error: error.message });
  }
};

exports.obtenerSuscriptor = async (req, res) => {
  try {
    const suscriptor = await Suscriptor.findById(req.params.id).select('-clave');
    if (!suscriptor) return res.status(404).json({ mensaje: 'Suscriptor no encontrado' });
    
    res.status(200).json(suscriptor);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al buscar el suscriptor', error: error.message });
  }
};

exports.actualizarSuscriptor = async (req, res) => {
  try {
    const datosActualizar = { ...req.body };
    if (datosActualizar.clave) {
      datosActualizar.clave = bcrypt.hashSync(datosActualizar.clave, 10);
    }

    const actualizado = await Suscriptor.findByIdAndUpdate(
      req.params.id, 
      datosActualizar, 
      { new: true, runValidators: true }
    ).select('-clave');
    
    if (!actualizado) return res.status(404).json({ mensaje: 'Suscriptor no encontrado' });
    
    res.status(200).json({ mensaje: 'Suscriptor actualizado', datos: actualizado });
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al actualizar el suscriptor', error: error.message });
  }
};

exports.eliminarSuscriptor = async (req, res) => {
  try {
    const eliminado = await Suscriptor.findByIdAndDelete(req.params.id);
    
    if (!eliminado) return res.status(404).json({ mensaje: 'Suscriptor no encontrado' });
    
    res.status(200).json({ mensaje: 'Suscriptor eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el suscriptor', error: error.message });
  }
};
