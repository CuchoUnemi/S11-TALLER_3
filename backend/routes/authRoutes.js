const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verificarToken = require('../middlewares/authMiddleware');

// Ruta pública para iniciar sesión
// POST /api/auth/login
router.post('/login', authController.login);

// Ruta protegida que requiere el Bearer Token en los headers
// GET /api/auth/protected
router.get('/protected', verificarToken, authController.datosProtegidos);

// Ruta para crear nueva cuenta
// POST /api/auth/register
router.post('/register', authController.register);

// =====================================================================
// RUTAS CRUD PROTEGIDAS PARA EL DASHBOARD (/api/auth/crud/suscriptores)
// =====================================================================
router.get('/crud/suscriptores', verificarToken, authController.listarSuscriptores);
router.post('/crud/suscriptores', verificarToken, authController.crearSuscriptorCrud);
router.put('/crud/suscriptores/:id', verificarToken, authController.actualizarSuscriptorCrud);
router.delete('/crud/suscriptores/:id', verificarToken, authController.eliminarSuscriptorCrud);

module.exports = router;
