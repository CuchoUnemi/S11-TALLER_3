const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto_jwt_taller_web_2026';

// Middleware de seguridad: Valida el encabezado 'Authorization: Bearer <token>'
const verificarToken = (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Acceso denegado. No se proporcionó un Token Bearer válido en los encabezados.' 
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodificado = jwt.verify(token, JWT_SECRET);
    req.usuario = decodificado;
    next();
  } catch (error) {
    return res.status(403).json({ 
      error: 'Token inválido o ha expirado. Por favor, inicia sesión nuevamente.' 
    });
  }
};

module.exports = verificarToken;
