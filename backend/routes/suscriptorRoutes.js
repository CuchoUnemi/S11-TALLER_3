const express = require('express');
const router = express.Router();

// Importar los controladores
const { 
  crearSuscriptor, 
  obtenerSuscriptores, 
  obtenerSuscriptor, 
  actualizarSuscriptor, 
  eliminarSuscriptor,
  consultarPorToken,
  iniciarSesion
} = require('../controllers/suscriptorController');

// Definir las rutas
router.post('/', crearSuscriptor);
router.post('/login', iniciarSesion);
router.get('/', obtenerSuscriptores);
router.get('/buscar-por-token/:token', consultarPorToken);
router.get('/:id', obtenerSuscriptor);
router.put('/:id', actualizarSuscriptor);
router.delete('/:id', eliminarSuscriptor);

module.exports = router;
