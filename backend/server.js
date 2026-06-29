require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Importaciones de nuestra arquitectura
const connectDB = require('./config/db');
const suscriptorRoutes = require('./routes/suscriptorRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Conexión a Base de Datos
connectDB();

// 2. Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Rutas de la API
app.use('/api/suscriptores', suscriptorRoutes);
app.use('/api/auth', authRoutes);

// 4. Iniciar servidor
app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});
