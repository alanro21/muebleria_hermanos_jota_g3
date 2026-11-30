const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Token no proporcionado'
    });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({
      error: 'Token no proporcionado'
    });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || !jwtSecret.trim()) {
    console.error('JWT_SECRET no está configurado');
    return res.status(500).json({
      error: 'Servicio de autenticación no configurado'
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch {
    return res.status(401).json({
      error: 'Token inválido o expirado'
    });
  }

  if (!decoded || typeof decoded !== 'object' || typeof decoded.id !== 'string' || !decoded.id) {
    return res.status(401).json({
      error: 'Token inválido o expirado'
    });
  }

  req.usuario = decoded;
  return next();
};

module.exports = verificarToken;