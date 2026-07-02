# 📝 Guía de Commits por Característica de Seguridad

Este documento describe cómo realizar commits individuales para cada característica de seguridad implementada, siguiendo las especificaciones del proyecto.

## Estructura de Commits Recomendada

Cada commit debe representar una característica de seguridad específica:

### 1. Commit: Validación de campos frontend + backend

**Archivos incluidos**:
- `middleware/validation.js`
- `public/register.js` (validación frontend)
- `public/login.js`

**Comando**:
```bash
git add middleware/validation.js public/register.js public/login.js
git commit -m "commit: validación de campos frontend + backend

- Implementada validación de campos en frontend con regex
- Validación de backend con express-validator
- Sanitización de entradas con escape()
- Validación de email, teléfono, nombre, dirección y contraseña
- Mensajes de error personalizados"
```

---

### 2. Commit: Hash de contraseñas con salt por usuario

**Archivos incluidos**:
- `models/User.js`

**Comando**:
```bash
git add models/User.js
git commit -m "commit: hash de contraseñas con salt por usuario

- Implementado bcrypt con factor de costo 12
- Generación de salt único por usuario
- Hash automático en hook beforeCreate
- Método validPassword para verificación
- Contraseña nunca se expone en JSON"
```

---

### 3. Commit: Configuración/documentación de HTTPS-TLS

**Archivos incluidos**:
- `README.md` (sección HTTPS)
- `SEGURIDAD.md` (sección HTTPS)
- `server.js` (configuración de cookies secure)

**Comando**:
```bash
git add README.md SEGURIDAD.md server.js
git commit -m "commit: configuración/documentación de HTTPS-TLS

- Documentación completa para configurar HTTPS en producción
- Opciones con reverse proxy (Nginx) y certificados directos
- Cookie 'secure' activada en producción
- Instrucciones para Let's Encrypt y certificados autofirmados
- Headers de seguridad configurados con Helmet"
```

---

### 4. Commit: CAPTCHA con validación en servidor

**Archivos incluidos**:
- `routes/auth.js` (endpoint /captcha)
- `public/login.js` (loadCaptcha)
- `public/register.js` (loadCaptcha)
- `package.json` (dependencia svg-captcha)

**Comando**:
```bash
git add routes/auth.js public/login.js public/register.js package.json
git commit -m "commit: CAPTCHA con validación en servidor

- Implementado svg-captcha para generar CAPTCHAs dinámicos
- Almacenamiento de CAPTCHA en sesión del servidor
- Validación case-insensitive
- Auto-destrucción después de uso
- Recarga automática en frontend con botón refresh"
```

---

### 5. Commit: Límite de intentos y bloqueo temporal

**Archivos incluidos**:
- `middleware/rateLimiter.js`
- `models/LoginAttempt.js`
- `routes/auth.js` (lógica de bloqueo)
- `.env.example` (variables MAX_LOGIN_ATTEMPTS, LOCKOUT_TIME_MINUTES)

**Comando**:
```bash
git add middleware/rateLimiter.js models/LoginAttempt.js routes/auth.js .env.example
git commit -m "commit: límite de intentos y bloqueo temporal

- Rate limiting con express-rate-limit por IP
- Control de intentos en base de datos por usuario/IP
- Máximo 5 intentos fallidos antes de bloqueo
- Bloqueo temporal de 15 minutos con backoff progresivo
- Reseteo automático de contador en login exitoso
- Mensajes informativos de intentos restantes"
```

---

### 6. Commit: Expiración de sesión por inactividad

**Archivos incluidos**:
- `middleware/auth.js` (checkSessionTimeout)
- `server.js` (configuración de sesión)
- `.env.example` (SESSION_TIMEOUT_MINUTES)

**Comando**:
```bash
git add middleware/auth.js server.js .env.example
git commit -m "commit: expiración de sesión por inactividad

- Timeout de sesión tras 15 minutos de inactividad
- Middleware checkSessionTimeout en todas las rutas
- Actualización automática de lastActivity
- Destrucción de sesión expirada
- Almacenamiento de sesiones en PostgreSQL con connect-session-sequelize"
```

---

### 7. Commit: Consultas parametrizadas + sanitización XSS

**Archivos incluidos**:
- `config/database.js`
- `models/User.js`
- `models/LoginAttempt.js`
- `middleware/validation.js` (escape y sanitización)

**Comando**:
```bash
git add config/database.js models/ middleware/validation.js
git commit -m "commit: consultas parametrizadas + sanitización XSS

- Uso de Sequelize ORM para consultas parametrizadas
- Prevención de inyección SQL con queries seguras
- Sanitización de entradas con trim() y escape()
- Protección XSS en campos de texto
- Validación de tipos de datos en modelos"
```

---

### 8. Commit: Política de contraseñas

**Archivos incluidos**:
- `middleware/validation.js` (regex de contraseña)
- `public/register.js` (validación frontend)
- `README.md` (documentación de política)

**Comando**:
```bash
git add middleware/validation.js public/register.js README.md
git commit -m "commit: política de contraseñas

- Política de contraseña segura implementada
- Mínimo 8 caracteres obligatorio
- Requisitos: mayúscula, minúscula, número y símbolo
- Validación en frontend y backend
- Regex robusto para verificación
- Documentación de política para usuarios"
```

---

### 9. Commit: Mensajes genéricos

**Archivos incluidos**:
- `routes/auth.js` (todos los mensajes de error)
- `server.js` (manejador global de errores)

**Comando**:
```bash
git add routes/auth.js server.js
git commit -m "commit: mensajes genéricos

- Mensajes de error genéricos sin información sensible
- No se revela si usuario existe o no
- No se exponen detalles de base de datos
- No se revelan rutas internas del sistema
- Logging detallado solo en consola del servidor
- Protección contra user enumeration"
```

---

## Script de Inicialización Completo

Para inicializar el repositorio con todos los commits en orden:

```bash
# Inicializar repositorio
git init

# Configurar usuario (cambiar por tus datos)
git config user.name "Tu Nombre"
git config user.email "tu@email.com"

# Commit inicial con estructura base
git add .gitignore package.json
git commit -m "Initial commit: Estructura base del proyecto

- Configuración de package.json con dependencias
- Archivo .gitignore para archivos sensibles"

# Commit 1: Validación
git add middleware/validation.js public/register.js public/login.js
git commit -m "commit: validación de campos frontend + backend"

# Commit 2: Hash de contraseñas
git add models/User.js
git commit -m "commit: hash de contraseñas con salt por usuario"

# Commit 3: HTTPS
git add README.md SEGURIDAD.md server.js
git commit -m "commit: configuración/documentación de HTTPS-TLS"

# Commit 4: CAPTCHA
git add routes/auth.js public/login.js public/register.js
git commit -m "commit: CAPTCHA con validación en servidor"

# Commit 5: Límite de intentos
git add middleware/rateLimiter.js models/LoginAttempt.js routes/auth.js
git commit -m "commit: límite de intentos y bloqueo temporal"

# Commit 6: Expiración de sesión
git add middleware/auth.js server.js
git commit -m "commit: expiración de sesión por inactividad"

# Commit 7: SQL/XSS
git add config/database.js models/ middleware/validation.js
git commit -m "commit: consultas parametrizadas + sanitización XSS"

# Commit 8: Política de contraseñas
git add middleware/validation.js public/register.js README.md
git commit -m "commit: política de contraseñas"

# Commit 9: Mensajes genéricos
git add routes/auth.js server.js
git commit -m "commit: mensajes genéricos"

# Commit final: Frontend y documentación
git add public/ *.md
git commit -m "feat: Frontend completo y documentación

- Páginas HTML de login, registro y dashboard
- Estilos CSS responsivos
- JavaScript para interacción con API
- Documentación completa en README.md
- Documentación de seguridad en SEGURIDAD.md
- Guía de inicio rápido"

# Ver historial de commits
git log --oneline
```

---

## Verificar Commits

Para verificar que todos los commits están correctos:

```bash
# Ver lista de commits
git log --oneline

# Ver detalles de un commit específico
git show <commit-hash>

# Ver archivos modificados en cada commit
git log --name-only

# Ver estadísticas
git log --stat
```

---

## Notas Importantes

1. **NO incluir archivos sensibles**: `.env` nunca debe ser commiteado
2. **Commits atómicos**: Cada commit debe representar UNA característica
3. **Mensajes descriptivos**: Explicar QUÉ se hizo y POR QUÉ
4. **Orden lógico**: Los commits siguen el orden de las especificaciones
5. **Referencias a OWASP**: Mencionar cuando sea relevante

---

## Ejemplo de Historial Final

```
9a8b7c6 commit: mensajes genéricos
8d7e6f5 commit: política de contraseñas
7c6d5e4 commit: consultas parametrizadas + sanitización XSS
6b5c4d3 commit: expiración de sesión por inactividad
5a4b3c2 commit: límite de intentos y bloqueo temporal
4d3e2f1 commit: CAPTCHA con validación en servidor
3c2d1e0 commit: configuración/documentación de HTTPS-TLS
2b1c0d9 commit: hash de contraseñas con salt por usuario
1a0b9c8 commit: validación de campos frontend + backend
0123456 Initial commit: Estructura base del proyecto
```

---

**Última actualización**: Julio 2026
