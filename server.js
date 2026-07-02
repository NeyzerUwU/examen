const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const sequelize = require('./config/database');
const authRoutes = require('./routes/auth');
const { generalLimiter } = require('./middleware/rateLimiter');
const { checkSessionTimeout } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de almacenamiento de sesiones en base de datos
const sessionStore = new SequelizeStore({
  db: sequelize,
  tableName: 'sessions',
  checkExpirationInterval: 15 * 60 * 1000, // Limpiar sesiones expiradas cada 15 minutos
  expiration: 15 * 60 * 1000 // 15 minutos de expiración
});

// Middlewares de seguridad
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"]
    }
  }
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Middleware de parseo
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuración de sesiones
app.use(session({
  secret: process.env.SESSION_SECRET || 'tu_secreto_super_seguro_cambiar_en_produccion',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // true solo en HTTPS
    httpOnly: true, // Prevenir acceso desde JavaScript
    maxAge: 15 * 60 * 1000, // 15 minutos
    sameSite: 'strict' // Protección CSRF
  }
}));

// Middleware de verificación de timeout de sesión
app.use(checkSessionTimeout);

// Aplicar rate limiter general a todas las rutas
app.use(generalLimiter);

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API
app.use('/api/auth', authRoutes);

// Ruta raíz
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({ 
    success: false, 
    message: 'Ocurrió un error inesperado en el servidor.' 
  });
});

// Inicializar base de datos y servidor
async function startServer() {
  try {
    // Probar conexión a la base de datos
    await sequelize.authenticate();
    console.log('✓ Conexión a la base de datos establecida correctamente.');
    
    // Sincronizar modelos (crear tablas si no existen)
    await sequelize.sync();
    console.log('✓ Modelos sincronizados con la base de datos.');
    
    // Sincronizar tabla de sesiones
    await sessionStore.sync();
    console.log('✓ Tabla de sesiones creada.');
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📝 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`\n⚠️  IMPORTANTE: Configurar archivo .env con tus credenciales de PostgreSQL\n`);
    });
    
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

startServer();
