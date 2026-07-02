// Middleware para verificar si el usuario está autenticado
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    // Actualizar el tiempo de última actividad
    req.session.touch();
    return next();
  }
  
  return res.status(401).json({ 
    success: false, 
    message: 'No autorizado. Por favor inicie sesión.' 
  });
};

// Middleware para verificar timeout de sesión
const checkSessionTimeout = (req, res, next) => {
  if (req.session && req.session.userId) {
    const now = Date.now();
    const sessionTimeout = parseInt(process.env.SESSION_TIMEOUT_MINUTES || 15) * 60 * 1000;
    
    if (req.session.lastActivity && (now - req.session.lastActivity > sessionTimeout)) {
      // Sesión expirada por inactividad
      req.session.destroy((err) => {
        if (err) {
          console.error('Error al destruir sesión:', err);
        }
      });
      
      return res.status(401).json({ 
        success: false, 
        message: 'Su sesión ha expirado por inactividad. Por favor inicie sesión nuevamente.',
        sessionExpired: true
      });
    }
    
    // Actualizar última actividad
    req.session.lastActivity = now;
  }
  
  next();
};

module.exports = {
  isAuthenticated,
  checkSessionTimeout
};
