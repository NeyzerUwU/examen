const express = require('express');
const router = express.Router();
const svgCaptcha = require('svg-captcha');
const User = require('../models/User');
const LoginAttempt = require('../models/LoginAttempt');
const { registerValidation, loginValidation, validate } = require('../middleware/validation');
const { isAuthenticated } = require('../middleware/auth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimiter');

// Generar CAPTCHA
router.get('/captcha', (req, res) => {
  const captcha = svgCaptcha.create({
    size: 5,
    noise: 2,
    color: true,
    background: '#f0f0f0'
  });
  
  // Guardar el texto del CAPTCHA en la sesión
  req.session.captcha = captcha.text;
  
  res.type('svg');
  res.send(captcha.data);
});

// Registro de usuario
router.post('/register', registerLimiter, registerValidation, validate, async (req, res) => {
  try {
    const { nombre, email, telefono, direccion, password, captcha } = req.body;
    
    // Validar CAPTCHA
    if (!req.session.captcha || req.session.captcha.toLowerCase() !== captcha.toLowerCase()) {
      return res.status(400).json({ 
        success: false, 
        message: 'El código CAPTCHA no es válido. Por favor intente nuevamente.' 
      });
    }
    
    // Limpiar CAPTCHA de la sesión
    delete req.session.captcha;
    
    // Verificar si el email ya existe
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'No se pudo completar el registro. Por favor verifique sus datos.' 
      });
    }
    
    // Crear nuevo usuario (el hash de contraseña se hace automáticamente en el hook)
    const user = await User.create({
      nombre,
      email,
      telefono,
      direccion,
      password
    });
    
    // Iniciar sesión automáticamente después del registro
    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.lastActivity = Date.now();
    
    res.status(201).json({ 
      success: true, 
      message: 'Registro exitoso',
      user: user.toJSON()
    });
    
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Ocurrió un error al procesar su solicitud. Por favor intente más tarde.' 
    });
  }
});

// Inicio de sesión
router.post('/login', loginLimiter, loginValidation, validate, async (req, res) => {
  try {
    const { email, password, captcha } = req.body;
    const clientIp = req.ip || req.connection.remoteAddress;
    
    // Validar CAPTCHA
    if (!req.session.captcha || req.session.captcha.toLowerCase() !== captcha.toLowerCase()) {
      return res.status(400).json({ 
        success: false, 
        message: 'El código CAPTCHA no es válido. Por favor intente nuevamente.' 
      });
    }
    
    // Limpiar CAPTCHA de la sesión
    delete req.session.captcha;
    
    // Verificar intentos de login previos
    const identifier = `${email}_${clientIp}`;
    let loginAttempt = await LoginAttempt.findOne({ where: { identifier } });
    
    if (!loginAttempt) {
      loginAttempt = await LoginAttempt.create({ identifier, attempts: 0 });
    }
    
    // Verificar si está bloqueado
    if (loginAttempt.lockedUntil && new Date() < loginAttempt.lockedUntil) {
      const remainingTime = Math.ceil((loginAttempt.lockedUntil - new Date()) / 1000 / 60);
      return res.status(429).json({ 
        success: false, 
        message: `Cuenta temporalmente bloqueada. Por favor intente nuevamente en ${remainingTime} minuto(s).`,
        locked: true,
        remainingMinutes: remainingTime
      });
    }
    
    // Buscar usuario
    const user = await User.findOne({ where: { email } });
    
    if (!user || !(await user.validPassword(password))) {
      // Incrementar intentos fallidos
      loginAttempt.attempts += 1;
      loginAttempt.lastAttempt = new Date();
      
      const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS || 5);
      
      if (loginAttempt.attempts >= maxAttempts) {
        // Bloqueo con backoff progresivo: 15 minutos base
        const lockoutMinutes = parseInt(process.env.LOCKOUT_TIME_MINUTES || 15);
        loginAttempt.lockedUntil = new Date(Date.now() + lockoutMinutes * 60 * 1000);
        
        await loginAttempt.save();
        
        return res.status(429).json({ 
          success: false, 
          message: `Demasiados intentos fallidos. Su cuenta ha sido bloqueada temporalmente por ${lockoutMinutes} minutos.`,
          locked: true
        });
      }
      
      await loginAttempt.save();
      
      const remainingAttempts = maxAttempts - loginAttempt.attempts;
      return res.status(401).json({ 
        success: false, 
        message: `Credenciales inválidas. Le quedan ${remainingAttempts} intento(s) antes del bloqueo temporal.`,
        remainingAttempts
      });
    }
    
    // Login exitoso - resetear intentos
    await loginAttempt.destroy();
    
    // Crear sesión
    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.lastActivity = Date.now();
    
    res.json({ 
      success: true, 
      message: 'Inicio de sesión exitoso',
      user: user.toJSON()
    });
    
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Ocurrió un error al procesar su solicitud. Por favor intente más tarde.' 
    });
  }
});

// Cerrar sesión
router.post('/logout', isAuthenticated, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error al cerrar sesión:', err);
      return res.status(500).json({ 
        success: false, 
        message: 'Ocurrió un error al cerrar sesión.' 
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Sesión cerrada exitosamente' 
    });
  });
});

// Verificar sesión
router.get('/check-session', isAuthenticated, async (req, res) => {
  try {
    const user = await User.findByPk(req.session.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'Usuario no encontrado' 
      });
    }
    
    res.json({ 
      success: true, 
      authenticated: true,
      user: user.toJSON()
    });
    
  } catch (error) {
    console.error('Error al verificar sesión:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al verificar sesión' 
    });
  }
});

module.exports = router;
