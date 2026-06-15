require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Importaciones de nuestra arquitectura
const connectDB = require('./config/db');
const suscriptorRoutes = require('./routes/suscriptorRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Conexión a Base de Datos
connectDB();

// 2. Middlewares (Configuraciones base)
app.use(cors());
app.use(express.json()); // Permite recibir datos en formato JSON
app.use(express.urlencoded({ extended: true })); // Permite recibir datos de formularios
app.use(express.static(path.join(__dirname, 'public'))); // Sirve los archivos estáticos de la carpeta public

// 3. Rutas de la API (Backend puro)
app.use('/api/suscriptores', suscriptorRoutes);

// 4. Rutas de Vistas (Frontend)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 5. Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
