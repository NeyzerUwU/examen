const rateLimit = require('express-rate-limit');

// Limitador general de peticiones para proteger la API
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Máximo 100 peticiones por ventana
  message: {
    success: false,
    message: 'Demasiadas peticiones desde esta IP, por favor intente más tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limitador estricto para login (adicional al control en base de datos)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Máximo 10 peticiones de login por IP
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Por favor intente más tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limitador para registro
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5, // Máximo 5 registros por hora por IP
  message: {
    success: false,
    message: 'Demasiados registros desde esta IP. Por favor intente más tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  generalLimiter,
  loginLimiter,
  registerLimiter
};
