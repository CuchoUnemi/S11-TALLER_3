const jwt = require('jsonwebtoken');
const Suscriptor = require('../models/Suscriptor');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto_jwt_taller_web_2026';

// Base de datos simulada (Mock User) para pruebas rápidas
const USUARIO_MOCK = {
  id: 1,
  nombre: 'Desarrollador Senior',
  email: 'admin@sistema.com',
  password: 'password123',
  rol: 'Arquitecto de Software'
};

// Controlador para POST /api/auth/login
exports.login = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Por favor, proporciona el correo electrónico (email) y la contraseña (password).' 
      });
    }

    email = email.trim().toLowerCase();
    password = password.trim();

    let usuarioVerificado = null;

    if (email === USUARIO_MOCK.email && password === USUARIO_MOCK.password) {
      usuarioVerificado = {
        id: USUARIO_MOCK.id,
        nombre: USUARIO_MOCK.nombre,
        email: USUARIO_MOCK.email,
        rol: USUARIO_MOCK.rol
      };
    } else {
      try {
        const suscriptorMongo = await Suscriptor.findOne({ correo: email });
        if (suscriptorMongo) {
          const esValidaBcrypt = bcrypt.compareSync(password, suscriptorMongo.clave || '');
          const esValidaPlana = suscriptorMongo.clave === password;

          if (esValidaBcrypt || esValidaPlana) {
            usuarioVerificado = {
              id: suscriptorMongo._id,
              nombre: suscriptorMongo.nombre,
              email: suscriptorMongo.correo,
              rol: 'Suscriptor Registrado (MongoDB)'
            };
          }
        }
      } catch (errMongo) {
        console.warn('Búsqueda en MongoDB omitida o fallida:', errMongo.message);
      }
    }

    if (!usuarioVerificado) {
      return res.status(401).json({ 
        error: 'Credenciales inválidas. Verifica que no haya espacios en blanco al copiar. Puedes probar con: admin@sistema.com / password123' 
      });
    }

    const token = jwt.sign(usuarioVerificado, JWT_SECRET, { expiresIn: '2h' });

    res.status(200).json({
      mensaje: '¡Autenticación exitosa!',
      token: token,
      usuario: usuarioVerificado
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Error interno del servidor durante el proceso de login: ' + error.message 
    });
  }
};

// Controlador para GET /api/auth/protected
exports.datosProtegidos = (req, res) => {
  res.status(200).json({
    mensaje: '✅ ¡Éxito! Has accedido al Endpoint Protegido del Backend.',
    informacionConfidencial: {
      servidor: 'Node.js Express API v5.0',
      arquitectura: 'Desacoplada (Client-Server REST)',
      nivelSeguridad: 'Alto (JWT firmado)',
      timestampConsulta: new Date().toISOString()
    },
    datosUsuarioAutenticado: req.usuario
  });
};

// Controlador para POST /api/auth/register
exports.register = async (req, res) => {
  try {
    let { nombre, email, password, rol } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ 
        error: 'Todos los campos (nombre, email y contraseña) son obligatorios para crear una cuenta.' 
      });
    }

    email = email.trim().toLowerCase();
    password = password.trim();

    if (email === USUARIO_MOCK.email) {
      return res.status(400).json({ error: 'Ese correo electrónico ya está en uso por el administrador del sistema.' });
    }

    try {
      const existeMongo = await Suscriptor.findOne({ correo: email });
      if (existeMongo) {
        return res.status(400).json({ error: 'Ya existe una cuenta registrada con ese correo electrónico.' });
      }

      const claveHasheada = bcrypt.hashSync(password, 10);

      const nuevoUsuario = new Suscriptor({
        nombre: nombre.trim(),
        correo: email,
        clave: claveHasheada,
        frecuencia: rol || 'Usuario SPA',
        terminos: true
      });

      const guardado = await nuevoUsuario.save();

      const usuarioVerificado = {
        id: guardado._id,
        nombre: guardado.nombre,
        email: guardado.correo,
        rol: guardado.frecuencia
      };

      const token = jwt.sign(usuarioVerificado, JWT_SECRET, { expiresIn: '2h' });

      res.status(201).json({
        mensaje: '¡Cuenta creada exitosamente en MongoDB y token JWT firmado!',
        token: token,
        usuario: usuarioVerificado
      });

    } catch (errMongo) {
      res.status(500).json({ error: 'Error en la base de datos al registrar: ' + errMongo.message });
    }

  } catch (error) {
    res.status(500).json({ error: 'Error interno en el servidor al registrar: ' + error.message });
  }
};

// =====================================================================
// CRUD PROTEGIDO PARA EL DASHBOARD
// =====================================================================

exports.listarSuscriptores = async (req, res) => {
  try {
    let filtro = {};
    // Si no es el administrador mock, mostrar únicamente su propia cuenta
    if (req.usuario.email !== USUARIO_MOCK.email) {
      filtro = { correo: req.usuario.email };
    }
    const lista = await Suscriptor.find(filtro).select('-clave');
    res.status(200).json(lista);
  } catch (error) {
    res.status(500).json({ error: 'Error al listar registros en MongoDB: ' + error.message });
  }
};

exports.crearSuscriptorCrud = async (req, res) => {
  try {
    // Si no es el administrador mock, bloquear la creación de cuentas desde el CRUD
    if (req.usuario.email !== USUARIO_MOCK.email) {
      return res.status(403).json({ error: 'Acceso denegado. No tienes permisos para crear nuevas cuentas desde el panel CRUD. Solo puedes editar la tuya.' });
    }

    const { nombre, correo, frecuencia } = req.body;
    if (!nombre || !correo) {
      return res.status(400).json({ error: 'El nombre y correo son obligatorios.' });
    }

    const existe = await Suscriptor.findOne({ correo: correo.trim().toLowerCase() });
    if (existe) {
      return res.status(400).json({ error: 'Ya existe un registro con ese correo electrónico.' });
    }

    const claveHasheada = bcrypt.hashSync('123456', 10);
    const nuevo = new Suscriptor({
      nombre: nombre.trim(),
      correo: correo.trim().toLowerCase(),
      clave: claveHasheada,
      frecuencia: frecuencia || 'semanal',
      terminos: true,
      creadoPor: req.usuario.email
    });

    const guardado = await nuevo.save();
    const datos = guardado.toObject();
    delete datos.clave;

    res.status(201).json({ mensaje: 'Registro creado exitosamente en el CRUD protegido', datos });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear en el CRUD: ' + error.message });
  }
};

exports.actualizarSuscriptorCrud = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, frecuencia } = req.body;

    const registro = await Suscriptor.findById(id);
    if (!registro) {
      return res.status(404).json({ error: 'Registro no encontrado en MongoDB.' });
    }

    // Validar que sea su propia cuenta (a menos que sea el admin mock)
    if (req.usuario.email !== USUARIO_MOCK.email && registro.correo !== req.usuario.email) {
      return res.status(403).json({ error: 'No tienes permisos para modificar la cuenta de otro usuario.' });
    }

    const actualizado = await Suscriptor.findByIdAndUpdate(
      id,
      { nombre, frecuencia },
      { new: true, runValidators: true }
    ).select('-clave');

    res.status(200).json({ mensaje: 'Registro actualizado exitosamente', datos: actualizado });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar en el CRUD: ' + error.message });
  }
};

exports.eliminarSuscriptorCrud = async (req, res) => {
  try {
    // Si no es el administrador mock, bloquear la eliminación
    if (req.usuario.email !== USUARIO_MOCK.email) {
      return res.status(403).json({ error: 'Acceso denegado. Solo el administrador puede eliminar cuentas del sistema.' });
    }

    const { id } = req.params;
    const registro = await Suscriptor.findById(id);

    if (!registro) {
      return res.status(404).json({ error: 'Registro no encontrado para eliminar.' });
    }

    await Suscriptor.findByIdAndDelete(id);

    res.status(200).json({ mensaje: 'Registro eliminado exitosamente de MongoDB' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar en el CRUD: ' + error.message });
  }
};
