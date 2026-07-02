# 🔒 Documento de Seguridad - AutoPartes XYZ

## Controles de Seguridad Implementados

Este documento detalla todos los controles de seguridad implementados según los requisitos de OWASP Top 10 y OWASP ASVS.

---

## 1. Validación de Campos (Frontend + Backend)

### ✅ Implementación

**Frontend (JavaScript)**:
- Validación de formato de email
- Validación de longitud de contraseña
- Validación regex de política de contraseñas
- Validación de teléfono (10 dígitos)

**Backend (Express-Validator)**:
```javascript
// middleware/validation.js
- Validación de nombre (2-100 caracteres, solo letras)
- Validación de email (formato válido)
- Validación de teléfono (exactamente 10 dígitos)
- Validación de dirección (10-500 caracteres)
- Validación de contraseña (política completa)
```

### 🎯 Protección contra
- Inyección SQL
- XSS (Cross-Site Scripting)
- Datos malformados
- Ataques de buffer overflow

### 📍 Archivos
- `middleware/validation.js`
- `public/register.js` (líneas 21-25)

---

## 2. Hash de Contraseñas con Salt por Usuario

### ✅ Implementación

**Tecnología**: bcrypt con factor de costo 12

```javascript
// models/User.js
const salt = await bcrypt.genSalt(12);
user.password = await bcrypt.hash(user.password, salt);
```

### 🔐 Características
- Salt único generado para cada usuario
- Factor de costo: 12 (2^12 = 4096 rondas)
- Resistente a ataques de rainbow tables
- Hash almacenado de forma segura en BD

### 🎯 Protección contra
- Rainbow table attacks
- Fuerza bruta
- Diccionarios de contraseñas

### 📍 Archivos
- `models/User.js` (hooks beforeCreate)

---

## 3. Cifrado en Tránsito (HTTPS/TLS)

### ✅ Implementación

**Desarrollo**: HTTP (localhost)
**Producción**: HTTPS obligatorio

### 🌐 Configuración recomendada

**Opción 1 - Reverse Proxy con Nginx**:
```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
}
```

**Opción 2 - Certificado directo**:
```env
SSL_KEY_PATH=/path/to/key.pem
SSL_CERT_PATH=/path/to/cert.pem
```

### 🎯 Protección contra
- Man-in-the-middle (MITM)
- Sniffing de credenciales
- Session hijacking
- Ataques de red

### 📍 Documentación
- `README.md` (sección "Configuración HTTPS")

---

## 4. CAPTCHA con Validación en Servidor

### ✅ Implementación

**Tecnología**: svg-captcha

```javascript
// routes/auth.js - Generación
const captcha = svgCaptcha.create({
  size: 5,
  noise: 2,
  color: true
});
req.session.captcha = captcha.text;
```

### 🔐 Características
- Generado dinámicamente en servidor
- Almacenado en sesión
- Validación case-insensitive
- Auto-destrucción después de uso
- Recarga automática en error

### 🎯 Protección contra
- Bots automatizados
- Scraping
- Registro masivo
- Ataques de fuerza bruta automatizados

### 📍 Archivos
- `routes/auth.js` (endpoint `/captcha`)
- `public/login.js` (función loadCaptcha)
- `public/register.js` (función loadCaptcha)

---

## 5. Límite de Intentos y Bloqueo Temporal

### ✅ Implementación

**Doble capa de protección**:

1. **Rate Limiter (express-rate-limit)**:
   - Login: 10 intentos por 15 minutos por IP
   - Registro: 5 intentos por hora por IP

2. **Control en Base de Datos**:
   - Máximo 5 intentos fallidos por usuario/IP
   - Bloqueo de 15 minutos después del 5º intento
   - Backoff progresivo

```javascript
// Configuración
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME_MINUTES=15
```

### 🔐 Flujo de seguridad

1. Usuario intenta login
2. Se verifica si está bloqueado
3. Si credenciales inválidas → contador++
4. Si contador >= 5 → bloqueo 15 minutos
5. Login exitoso → resetear contador

### 🎯 Protección contra
- Ataques de fuerza bruta
- Credential stuffing
- Password spraying

### 📍 Archivos
- `middleware/rateLimiter.js`
- `routes/auth.js` (lógica de bloqueo)
- `models/LoginAttempt.js`

---

## 6. Expiración de Sesión por Inactividad

### ✅ Implementación

**Configuración**:
```env
SESSION_TIMEOUT_MINUTES=15
```

**Funcionamiento**:
1. Se guarda timestamp en `req.session.lastActivity`
2. Cada petición verifica tiempo transcurrido
3. Si > 15 minutos → destruir sesión
4. Si activo → actualizar timestamp

```javascript
// middleware/auth.js
if (now - req.session.lastActivity > sessionTimeout) {
  req.session.destroy();
  return res.status(401).json({ sessionExpired: true });
}
```

### 🎯 Protección contra
- Sesiones abandonadas
- Session hijacking
- Uso no autorizado de sesiones inactivas

### 📍 Archivos
- `middleware/auth.js` (checkSessionTimeout)
- `server.js` (configuración de sesión)

---

## 7. Consultas Parametrizadas + Sanitización XSS

### ✅ Implementación

**Consultas Parametrizadas (Sequelize ORM)**:
```javascript
// SEGURO - Sequelize maneja la parametrización
const user = await User.findOne({ where: { email } });

// NUNCA se hace (vulnerable):
// db.query(`SELECT * FROM users WHERE email = '${email}'`)
```

**Sanitización de Entrada**:
```javascript
// express-validator
body('nombre').trim().escape()
body('direccion').trim().escape()
```

**Protección en Frontend**:
- Uso de `textContent` en lugar de `innerHTML`
- Escape automático de datos

### 🎯 Protección contra
- Inyección SQL
- Cross-Site Scripting (XSS)
- Code injection
- Command injection

### 📍 Archivos
- `config/database.js` (Sequelize)
- `middleware/validation.js` (sanitización)
- Todos los modelos usan Sequelize

---

## 8. Política de Contraseñas Segura

### ✅ Implementación

**Requisitos obligatorios**:
- ✅ Mínimo 8 caracteres
- ✅ Al menos 1 letra mayúscula (A-Z)
- ✅ Al menos 1 letra minúscula (a-z)
- ✅ Al menos 1 número (0-9)
- ✅ Al menos 1 símbolo especial (@$!%*?&#._-)

**Regex utilizada**:
```javascript
/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-])[A-Za-z\d@$!%*?&#._-]{8,}$/
```

**Validación en dos capas**:
1. Frontend: Validación inmediata antes de enviar
2. Backend: Validación con express-validator

### 🎯 Protección contra
- Contraseñas débiles
- Diccionarios comunes
- Ataques de fuerza bruta más rápidos

### 📍 Archivos
- `middleware/validation.js`
- `public/register.js` (validación frontend)

---

## 9. Manejo Seguro de Errores - Mensajes Genéricos

### ✅ Implementación

**Principio**: NUNCA revelar detalles internos

### ❌ MAL (vulnerable):
```javascript
// NO hacer esto:
"Error: User 'admin' not found in database 'users'"
"Error: Invalid password for user juan@example.com"
"Error: Connection to PostgreSQL failed at localhost:5432"
```

### ✅ BIEN (seguro):
```javascript
// Mensajes genéricos implementados:
"Credenciales inválidas. Por favor intente nuevamente."
"No se pudo completar el registro. Por favor verifique sus datos."
"Ocurrió un error al procesar su solicitud. Por favor intente más tarde."
```

**Registro de errores**:
```javascript
// Los detalles se registran en consola del servidor (no al cliente)
console.error('Error en login:', error);
```

### 🎯 Protección contra
- Information disclosure
- User enumeration
- Reconocimiento del sistema
- Ingeniería social

### 📍 Archivos
- `routes/auth.js` (todos los endpoints)
- `server.js` (manejador global de errores)

---

## 10. Headers de Seguridad (Helmet)

### ✅ Implementación

```javascript
// server.js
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
```

**Headers configurados**:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security` (HSTS)
- `Content-Security-Policy`

### 🎯 Protección contra
- Clickjacking
- MIME sniffing
- XSS reflejado
- Ataques de redirección

---

## 11. Configuración de Cookies Seguras

### ✅ Implementación

```javascript
cookie: {
  secure: process.env.NODE_ENV === 'production', // Solo HTTPS
  httpOnly: true,        // No accesible desde JavaScript
  maxAge: 15 * 60 * 1000, // 15 minutos
  sameSite: 'strict'     // Protección CSRF
}
```

### 🔐 Características
- **httpOnly**: Cookie no accesible desde JavaScript del navegador
- **secure**: Cookie solo se envía por HTTPS en producción
- **sameSite**: Previene envío de cookies en peticiones cross-site
- **maxAge**: Expiración automática

### 🎯 Protección contra
- XSS (no se puede robar cookie con JavaScript)
- CSRF (Cross-Site Request Forgery)
- Session fixation
- Cookie theft

---

## 12. Rate Limiting Global

### ✅ Implementación

```javascript
// middleware/rateLimiter.js
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutos
  max: 100,                   // 100 peticiones
  message: 'Demasiadas peticiones desde esta IP'
});
```

**Limitadores específicos**:
- General API: 100 req/15min
- Login: 10 req/15min
- Registro: 5 req/hora

### 🎯 Protección contra
- DDoS (Distributed Denial of Service)
- Ataques de fuerza bruta distribuidos
- Abuso de API
- Scraping automatizado

---

## Resumen de Cumplimiento OWASP

### OWASP Top 10 2021

| # | Vulnerabilidad | ✅ Protegido | Controles |
|---|---------------|-------------|-----------|
| A01 | Broken Access Control | ✅ | Middleware auth, sesiones |
| A02 | Cryptographic Failures | ✅ | bcrypt, HTTPS/TLS |
| A03 | Injection | ✅ | Sequelize ORM, validación |
| A04 | Insecure Design | ✅ | Arquitectura segura |
| A05 | Security Misconfiguration | ✅ | Helmet, env vars |
| A06 | Vulnerable Components | ✅ | Deps actualizadas |
| A07 | Auth Failures | ✅ | Rate limit, bloqueos |
| A08 | Software & Data Integrity | ✅ | Validación datos |
| A09 | Logging Failures | ✅ | Logs sin info sensible |
| A10 | SSRF | ✅ | Sin peticiones externas |

---

## Recomendaciones Adicionales para Producción

### 1. Monitoreo y Logs
- Implementar sistema de logging centralizado
- Alertas de intentos de intrusión
- Monitoreo de sesiones activas

### 2. Backups
- Backup automático de base de datos
- Encriptación de backups
- Almacenamiento seguro

### 3. Actualizaciones
- Mantener dependencias actualizadas
- Revisar vulnerabilidades con `npm audit`
- Aplicar parches de seguridad

### 4. Auditorías
- Realizar pentesting periódico
- Revisión de código de seguridad
- Validación de cumplimiento OWASP

### 5. WAF (Web Application Firewall)
- Considerar CloudFlare o AWS WAF
- Protección DDoS adicional
- Filtrado de tráfico malicioso

---

## Contacto para Incidentes de Seguridad

Si encuentras una vulnerabilidad de seguridad, por favor repórtala de forma responsable.

**NO abrir issues públicos con vulnerabilidades.**

---

**Última actualización**: Julio 2026
**Versión del documento**: 1.0
**Responsable de Seguridad**: Equipo de Desarrollo AutoPartes XYZ
