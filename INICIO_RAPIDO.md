# 🚀 Guía de Inicio Rápido - AutoPartes XYZ

## Pasos para ejecutar el proyecto

### ✅ Paso 1: Verificar Node.js

Abre una terminal y verifica que tienes Node.js instalado:

```bash
node --version
```

Debe mostrar v14 o superior. Si no tienes Node.js, descárgalo de: https://nodejs.org/

### ✅ Paso 2: Instalar PostgreSQL

Si no tienes PostgreSQL instalado:

**Windows**: Descargar de https://www.postgresql.org/download/windows/

Durante la instalación:
- Anota el puerto (por defecto: 5432)
- Anota la contraseña del usuario `postgres`

### ✅ Paso 3: Crear la base de datos

Abre **pgAdmin 4** o **SQL Shell (psql)** y ejecuta:

```sql
CREATE DATABASE autopartes_xyz;
```

### ✅ Paso 4: Configurar el archivo .env

El archivo `.env` ya está creado. **Edítalo** con tus credenciales de PostgreSQL:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=autopartes_xyz
DB_USER=postgres
DB_PASSWORD=TU_PASSWORD_AQUI  ← CAMBIAR ESTO

SESSION_SECRET=autopartes_xyz_secret_2026_change_in_production

MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME_MINUTES=15
SESSION_TIMEOUT_MINUTES=15
```

### ✅ Paso 5: Instalar dependencias

En la terminal, dentro de la carpeta del proyecto:

```bash
npm install
```

Esto instalará todas las librerías necesarias. Tomará unos minutos.

### ✅ Paso 6: Iniciar el servidor

```bash
npm start
```

Deberías ver:

```
✓ Conexión a la base de datos establecida correctamente.
✓ Modelos sincronizados con la base de datos.
✓ Tabla de sesiones creada.

🚀 Servidor corriendo en http://localhost:3000
📝 Ambiente: development

⚠️  IMPORTANTE: Configurar archivo .env con tus credenciales de PostgreSQL
```

### ✅ Paso 7: Abrir en el navegador

Abre tu navegador y ve a:

```
http://localhost:3000
```

---

## 🎯 Probar el sistema

### 1. Registrar un usuario

1. Click en "Registrarse"
2. Completa el formulario:
   - **Nombre**: Juan Pérez
   - **Email**: juan@example.com
   - **Teléfono**: 5551234567
   - **Dirección**: Calle Principal 123
   - **Contraseña**: Password123!
   - **CAPTCHA**: Ingresa el código que aparece
3. Click en "Registrarse"

### 2. Iniciar sesión

1. Serás redirigido automáticamente al dashboard
2. O puedes ir a "Iniciar Sesión" manualmente
3. Ingresa tu email y contraseña
4. Completa el CAPTCHA
5. Accederás al Panel de Control

### 3. Probar el límite de intentos

1. Intenta hacer login con contraseña incorrecta
2. Después de 5 intentos fallidos, la cuenta se bloqueará por 15 minutos
3. Verás un mensaje indicando el bloqueo

---

## 🐛 Solución de Problemas Comunes

### Error: "Cannot connect to database"

**Solución**:
1. Verifica que PostgreSQL esté corriendo
   - Windows: Servicios → PostgreSQL debe estar "Iniciado"
2. Verifica las credenciales en `.env`
3. Verifica que la base de datos `autopartes_xyz` existe

### Error: "Port 3000 already in use"

**Solución**: Cambia el puerto en `.env`:
```env
PORT=3001
```

### Las tablas no se crean

**Solución**: El servidor las crea automáticamente al iniciar. Si no se crean:

```sql
-- Ejecutar en pgAdmin o psql:
DROP DATABASE autopartes_xyz;
CREATE DATABASE autopartes_xyz;
```

Luego reinicia el servidor: `npm start`

### Error al instalar dependencias

**Solución**:
```bash
# Limpiar caché de npm
npm cache clean --force

# Reinstalar
del /f /s /q node_modules
del package-lock.json
npm install
```

---

## 📋 Comandos útiles

```bash
# Iniciar servidor
npm start

# Iniciar con recarga automática (desarrollo)
npm run dev

# Ver versión de Node
node --version

# Ver versión de npm
npm --version

# Revisar vulnerabilidades
npm audit

# Actualizar dependencias
npm update
```

---

## 📚 Archivos importantes

| Archivo | Descripción |
|---------|-------------|
| `server.js` | Servidor principal |
| `.env` | Configuración (NO SUBIR A GIT) |
| `README.md` | Documentación completa |
| `SEGURIDAD.md` | Detalles de seguridad |
| `package.json` | Dependencias del proyecto |

---

## 🔐 Características de seguridad activas

- ✅ Validación de campos (frontend + backend)
- ✅ Hash de contraseñas con bcrypt
- ✅ CAPTCHA en registro y login
- ✅ Límite de 5 intentos de login
- ✅ Bloqueo temporal de 15 minutos
- ✅ Sesión expira tras 15 minutos de inactividad
- ✅ Protección contra SQL injection
- ✅ Protección contra XSS
- ✅ Rate limiting por IP
- ✅ Cookies seguras (httpOnly, sameSite)
- ✅ Headers de seguridad (Helmet)

---

## 📖 Para más información

- Ver `README.md` para documentación completa
- Ver `SEGURIDAD.md` para detalles de seguridad
- Ver estructura de carpetas en `README.md`

---

## ✅ Checklist de verificación

- [ ] PostgreSQL instalado y corriendo
- [ ] Base de datos `autopartes_xyz` creada
- [ ] Archivo `.env` configurado con tu contraseña
- [ ] Dependencias instaladas con `npm install`
- [ ] Servidor iniciado con `npm start`
- [ ] Navegador abierto en http://localhost:3000
- [ ] Registro de usuario exitoso
- [ ] Login exitoso

---

¡Listo! El sistema está funcionando correctamente. 🎉
