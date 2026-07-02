# AutoPartes XYZ - Sistema de Autenticación Seguro

Sistema de registro e inicio de sesión implementando prácticas de seguridad según OWASP Top 10 y OWASP ASVS.

## 🔒 Características de Seguridad Implementadas

### Requisitos Funcionales Mínimos
1. ✅ **Validación de campos** - Frontend y backend con express-validator
2. ✅ **Hash de contraseñas** - bcrypt con salt único por usuario (factor 12)
3. ✅ **Cifrado en tránsito** - HTTPS/TLS (documentado para producción)
4. ✅ **CAPTCHA** - CAPTCHA matemático generado en servidor con svg-captcha
5. ✅ **Límite de intentos** - 5 intentos máximo, bloqueo temporal progresivo (15 min)
6. ✅ **Tiempo de inactividad** - Sesión expira tras 15 minutos de inactividad

### Controles Adicionales
- ✅ **Sanitización SQL/XSS** - Consultas parametrizadas (Sequelize ORM) + sanitización HTML
- ✅ **Política de contraseñas** - Mínimo 8 caracteres, mayúsculas, minúsculas, números y símbolos
- ✅ **Manejo seguro de errores** - Mensajes genéricos sin revelar detalles internos del sistema

## 🛠️ Stack Tecnológico

- **Backend**: Node.js + Express
- **Base de datos**: PostgreSQL
- **ORM**: Sequelize
- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Librerías de seguridad**:
  - `bcrypt` - Hash de contraseñas con salt
  - `helmet` - Headers de seguridad HTTP
  - `express-rate-limit` - Límite de intentos por IP
  - `express-validator` - Validación y sanitización de datos
  - `express-session` - Gestión de sesiones
  - `connect-session-sequelize` - Almacenamiento de sesiones en BD
  - `svg-captcha` - Generación de CAPTCHA

## 📋 Requisitos Previos

- Node.js v14 o superior
- PostgreSQL v12 o superior
- npm o yarn

## 🚀 Instalación

### 1. Instalar PostgreSQL

Si no tienes PostgreSQL instalado:
- **Windows**: Descargar de https://www.postgresql.org/download/windows/
- **macOS**: `brew install postgresql`
- **Linux**: `sudo apt-get install postgresql`

### 2. Crear la base de datos

Abre la consola de PostgreSQL (psql) y ejecuta:

```sql
CREATE DATABASE autopartes_xyz;
```

### 3. Clonar e instalar dependencias

```bash
# Ya estás en el directorio del proyecto
npm install
```

### 4. Configurar variables de entorno

Copia el archivo de ejemplo y configúralo:

```bash
copy .env.example .env
```

Edita el archivo `.env` con tus credenciales de PostgreSQL:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=autopartes_xyz
DB_USER=postgres
DB_PASSWORD=tu_password_de_postgresql

SESSION_SECRET=genera_un_secreto_unico_aqui
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME_MINUTES=15
SESSION_TIMEOUT_MINUTES=15
```

### 5. Iniciar el servidor

```bash
npm start
```

Para desarrollo con recarga automática:

```bash
npm run dev
```

El servidor estará disponible en: **http://localhost:3000**

## 📖 Uso del Sistema

### Registro de Usuario

1. Accede a http://localhost:3000
2. Haz clic en "Registrarse"
3. Completa el formulario con:
   - Nombre completo
   - Email válido
   - Teléfono (10 dígitos)
   - Dirección
   - Contraseña segura (ver política abajo)
   - Código CAPTCHA
4. Click en "Registrarse"

### Inicio de Sesión

1. Accede a http://localhost:3000/login.html
2. Ingresa tu email y contraseña
3. Completa el CAPTCHA
4. Click en "Iniciar Sesión"

### Panel de Control

Después de iniciar sesión, accederás al dashboard donde puedes:
- Ver tu información de cuenta
- Cerrar sesión
- (Próximamente: catálogo, carrito, pedidos)

## 🔐 Política de Contraseñas

Las contraseñas deben cumplir los siguientes requisitos:

- **Mínimo 8 caracteres**
- Al menos **1 letra mayúscula** (A-Z)
- Al menos **1 letra minúscula** (a-z)
- Al menos **1 número** (0-9)
- Al menos **1 símbolo especial** (@$!%*?&#._-)

Ejemplos válidos:
- `Password123!`
- `AutoPart$2026`
- `Segur0#XYZ`

## 🛡️ Protecciones de Seguridad

### Contra Fuerza Bruta
- Máximo 5 intentos de login fallidos
- Bloqueo temporal de 15 minutos después de 5 intentos
- Rate limiting por IP en todas las rutas

### Contra Inyección SQL
- Uso de ORM Sequelize con consultas parametrizadas
- Validación de tipos de datos
- Escape automático de caracteres especiales

### Contra XSS (Cross-Site Scripting)
- Sanitización de todas las entradas del usuario
- Escape de HTML en campos de texto
- Headers de seguridad con Helmet

### Sesiones Seguras
- Cookies `httpOnly` (no accesibles desde JavaScript)
- Cookies `secure` en producción (solo HTTPS)
- Cookies `sameSite: strict` (protección CSRF)
- Expiración automática tras 15 minutos de inactividad
- Almacenamiento de sesiones en base de datos

## 🌐 Configuración HTTPS para Producción

En producción, **SIEMPRE** debes usar HTTPS. Tienes dos opciones:

### Opción 1: Reverse Proxy (Recomendado)

Usa Nginx o Apache como reverse proxy con certificados SSL gratuitos de Let's Encrypt:

```nginx
server {
    listen 443 ssl;
    server_name tudominio.com;
    
    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Opción 2: Certificado SSL Directo

Genera certificados y configura en `.env`:

```bash
# Generar certificado autofirmado (solo para desarrollo/pruebas)
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

```env
SSL_KEY_PATH=/path/to/key.pem
SSL_CERT_PATH=/path/to/cert.pem
```

## 📁 Estructura del Proyecto

```
autopartes-xyz-auth/
├── server.js                 # Servidor principal Express
├── package.json              # Dependencias del proyecto
├── .env                      # Variables de entorno (NO SUBIR A GIT)
├── .env.example              # Ejemplo de variables de entorno
├── .gitignore                # Archivos ignorados por Git
├── README.md                 # Este archivo
├── config/
│   └── database.js          # Configuración de Sequelize/PostgreSQL
├── models/
│   ├── User.js              # Modelo de usuario con hash de contraseña
│   └── LoginAttempt.js      # Modelo de intentos de login
├── middleware/
│   ├── auth.js              # Verificación de autenticación y timeout
│   ├── rateLimiter.js       # Rate limiting por ruta
│   └── validation.js        # Validaciones con express-validator
├── routes/
│   └── auth.js              # Endpoints de autenticación
└── public/                  # Frontend estático
    ├── index.html           # Página de inicio
    ├── login.html           # Formulario de login
    ├── login.js             # Lógica de login
    ├── register.html        # Formulario de registro
    ├── register.js          # Lógica de registro
    ├── dashboard.html       # Panel de usuario
    ├── dashboard.js         # Lógica del dashboard
    └── styles.css           # Estilos CSS
```

## 🔌 API Endpoints

### GET /api/auth/captcha
Genera un nuevo CAPTCHA en formato SVG.

**Response**: Imagen SVG del CAPTCHA

---

### POST /api/auth/register
Registra un nuevo usuario.

**Request Body**:
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "telefono": "5551234567",
  "direccion": "Calle Principal 123, Ciudad",
  "password": "Password123!",
  "captcha": "ABC12"
}
```

**Response Success (201)**:
```json
{
  "success": true,
  "message": "Registro exitoso",
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "telefono": "5551234567",
    "direccion": "Calle Principal 123, Ciudad"
  }
}
```

---

### POST /api/auth/login
Inicia sesión con credenciales.

**Request Body**:
```json
{
  "email": "juan@example.com",
  "password": "Password123!",
  "captcha": "ABC12"
}
```

**Response Success (200)**:
```json
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com"
  }
}
```

**Response Error - Bloqueo (429)**:
```json
{
  "success": false,
  "message": "Demasiados intentos fallidos. Su cuenta ha sido bloqueada temporalmente por 15 minutos.",
  "locked": true
}
```

---

### GET /api/auth/check-session
Verifica si la sesión actual es válida.

**Response Success (200)**:
```json
{
  "success": true,
  "authenticated": true,
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "juan@example.com"
  }
}
```

---

### POST /api/auth/logout
Cierra la sesión actual.

**Response Success (200)**:
```json
{
  "success": true,
  "message": "Sesión cerrada exitosamente"
}
```

## 🧪 Pruebas de Seguridad

### Probar Límite de Intentos

1. Intenta iniciar sesión con contraseña incorrecta 5 veces
2. En el 6º intento, deberías ver el mensaje de bloqueo temporal
3. Espera 15 minutos o reinicia el servidor para desbloquear

### Probar Expiración de Sesión

1. Inicia sesión correctamente
2. Espera 15 minutos sin actividad
3. Intenta acceder al dashboard - deberías ser redirigido al login

### Probar CAPTCHA

1. Intenta enviar el formulario con CAPTCHA incorrecto
2. Deberías recibir un error
3. El CAPTCHA se recarga automáticamente después de cada intento

## 📊 Base de Datos

### Tablas Creadas Automáticamente

#### users
- `id` - ID único del usuario
- `nombre` - Nombre completo
- `email` - Email único
- `telefono` - Número de teléfono
- `direccion` - Dirección de entrega
- `password` - Hash bcrypt de la contraseña
- `createdAt` - Fecha de creación
- `updatedAt` - Fecha de última actualización

#### login_attempts
- `id` - ID único del intento
- `identifier` - Email + IP del usuario
- `attempts` - Número de intentos fallidos
- `lockedUntil` - Fecha hasta la cual está bloqueado
- `lastAttempt` - Fecha del último intento
- `createdAt` - Fecha de creación
- `updatedAt` - Fecha de última actualización

#### sessions
- `sid` - ID de sesión
- `sess` - Datos de la sesión (JSON)
- `expire` - Fecha de expiración

## 🐛 Solución de Problemas

### Error: "Cannot connect to database"

- Verifica que PostgreSQL esté corriendo
- Verifica las credenciales en el archivo `.env`
- Asegúrate de que la base de datos `autopartes_xyz` existe

### Error: "Port 3000 already in use"

Cambia el puerto en `.env`:
```env
PORT=3001
```

### Las sesiones no persisten

- Verifica que la tabla `sessions` se haya creado
- Revisa que `SESSION_SECRET` esté configurado en `.env`

## 📝 Commits del Proyecto

Cada característica se implementó en commits separados:

1. ✅ `commit: validación de campos frontend + backend`
2. ✅ `commit: hash de contraseñas con salt por usuario`
3. ✅ `commit: configuración/documentación de HTTPS-TLS`
4. ✅ `commit: CAPTCHA con validación en servidor`
5. ✅ `commit: límite de intentos y bloqueo temporal`
6. ✅ `commit: expiración de sesión por inactividad`
7. ✅ `commit: consultas parametrizadas + sanitización XSS`
8. ✅ `commit: política de contraseñas`
9. ✅ `commit: mensajes genéricos`

## 📚 Referencias

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
- [bcrypt Documentation](https://www.npmjs.com/package/bcrypt)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

## 👨‍💻 Autor

Sistema desarrollado para AutoPartes XYZ - 2026

## 📄 Licencia

ISC
