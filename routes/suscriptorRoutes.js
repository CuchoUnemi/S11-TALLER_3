const express = require('express');
const router = express.Router();

// Importar los controladores
const { 
  crearSuscriptor, 
  obtenerSuscriptores, 
  obtenerSuscriptor, 
  actualizarSuscriptor, 
  eliminarSuscriptor 
} = require('../controllers/suscriptorController');

// Definir las rutas
router.post('/', crearSuscriptor);
router.get('/', obtenerSuscriptores);
router.get('/:id', obtenerSuscriptor);
router.put('/:id', actualizarSuscriptor);
router.delete('/:id', eliminarSuscriptor);

module.exports = router;
