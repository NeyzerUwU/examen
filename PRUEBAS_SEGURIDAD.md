# 🧪 Manual de Pruebas de Seguridad

Guía completa para probar todas las características de seguridad implementadas.

---

## 1. Prueba de Validación de Campos

### ✅ Objetivo
Verificar que la validación frontend y backend rechace datos inválidos.

### 📋 Pasos

#### Prueba 1.1: Email inválido
1. Ir a http://localhost:3000/register.html
2. Ingresar email inválido: `usuario@invalido`
3. **Resultado esperado**: Error de validación

#### Prueba 1.2: Teléfono inválido
1. Ingresar teléfono con menos de 10 dígitos: `123456`
2. **Resultado esperado**: Error de validación

#### Prueba 1.3: Contraseña débil
1. Ingresar contraseña sin símbolos: `Password123`
2. **Resultado esperado**: Error indicando falta de símbolos

#### Prueba 1.4: Campos vacíos
1. Dejar campos vacíos y enviar formulario
2. **Resultado esperado**: Mensaje de campos requeridos

---

## 2. Prueba de Hash de Contraseñas

### ✅ Objetivo
Verificar que las contraseñas se almacenan hasheadas en la base de datos.

### 📋 Pasos

1. Registrar un usuario con contraseña: `Password123!`
2. Abrir pgAdmin o psql
3. Ejecutar query:
```sql
SELECT id, email, password FROM users;
```
4. **Resultado esperado**: 
   - El campo `password` debe mostrar un hash bcrypt
   - Debe empezar con `$2b$12$`
   - Debe tener aproximadamente 60 caracteres
   - NO debe mostrar `Password123!` en texto plano

**Ejemplo de hash válido**:
```
$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5NU7tr8MdMK3i
```

---

## 3. Prueba de CAPTCHA

### ✅ Objetivo
Verificar que el CAPTCHA bloquea envíos con código incorrecto.

### 📋 Pasos

#### Prueba 3.1: CAPTCHA incorrecto
1. Ir a formulario de login o registro
2. Ingresar CAPTCHA incorrecto: `ABCDE`
3. Enviar formulario
4. **Resultado esperado**: Error "El código CAPTCHA no es válido"

#### Prueba 3.2: CAPTCHA correcto
1. Leer el código del CAPTCHA correctamente
2. Ingresarlo y enviar
3. **Resultado esperado**: Formulario se procesa correctamente

#### Prueba 3.3: Recarga de CAPTCHA
1. Click en botón 🔄 de recargar
2. **Resultado esperado**: Nuevo CAPTCHA se genera

---

## 4. Prueba de Límite de Intentos

### ✅ Objetivo
Verificar el bloqueo temporal después de 5 intentos fallidos.

### 📋 Pasos

1. Ir a http://localhost:3000/login.html
2. Ingresar email válido: `test@example.com`
3. Ingresar contraseña incorrecta: `Wrong123!`
4. Completar CAPTCHA correctamente
5. Enviar formulario
6. **Repetir pasos 3-5 un total de 5 veces**

**Resultados esperados por intento**:
- Intento 1: "Credenciales inválidas. Le quedan 4 intento(s)"
- Intento 2: "Credenciales inválidas. Le quedan 3 intento(s)"
- Intento 3: "Credenciales inválidas. Le quedan 2 intento(s)"
- Intento 4: "Credenciales inválidas. Le quedan 1 intento(s)"
- Intento 5: "Demasiados intentos fallidos. Su cuenta ha sido bloqueada temporalmente por 15 minutos"

7. Intentar login nuevamente
8. **Resultado esperado**: Mensaje de cuenta bloqueada con tiempo restante

### Verificación en base de datos
```sql
SELECT * FROM login_attempts;
```
- Debe mostrar el registro con `attempts = 5`
- `lockedUntil` debe ser 15 minutos en el futuro

---

## 5. Prueba de Expiración de Sesión

### ✅ Objetivo
Verificar que la sesión expira tras 15 minutos de inactividad.

### 📋 Pasos

#### Método 1: Espera real (más confiable)
1. Iniciar sesión correctamente
2. Ir al dashboard
3. **NO tocar nada por 15 minutos**
4. Después de 15 minutos, hacer click en cualquier parte
5. **Resultado esperado**: Redirigir a login con mensaje "Su sesión ha expirado"

#### Método 2: Manipulación manual (para prueba rápida)
1. Iniciar sesión
2. Ir al dashboard
3. Abrir DevTools (F12) → Application → Cookies
4. Eliminar la cookie de sesión
5. Intentar acceder a una página protegida
6. **Resultado esperado**: Redirigir a login

### Verificación en base de datos
```sql
SELECT * FROM sessions WHERE expire < NOW();
```
- Debe mostrar sesiones expiradas

---

## 6. Prueba de Inyección SQL

### ✅ Objetivo
Verificar protección contra SQL injection.

### 📋 Pasos

#### Prueba 6.1: Inyección en email
1. Ir a login
2. Ingresar en campo email: `' OR '1'='1`
3. Ingresar cualquier contraseña
4. **Resultado esperado**: Error de validación de email o login fallido (NO acceso)

#### Prueba 6.2: Inyección en nombre de registro
1. Ir a registro
2. Ingresar en nombre: `'; DROP TABLE users; --`
3. Completar otros campos
4. **Resultado esperado**: Error de validación o rechazo del registro

#### Prueba 6.3: Verificar tablas
```sql
-- Verificar que las tablas siguen existiendo
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```
- Todas las tablas deben estar intactas

---

## 7. Prueba de Cross-Site Scripting (XSS)

### ✅ Objetivo
Verificar protección contra XSS.

### 📋 Pasos

#### Prueba 7.1: XSS en nombre
1. Registrar usuario con nombre: `<script>alert('XSS')</script>`
2. Iniciar sesión
3. Ir al dashboard
4. **Resultado esperado**: 
   - NO debe ejecutarse el script
   - Debe mostrarse como texto plano o escapado

#### Prueba 7.2: XSS en dirección
1. Registrar con dirección: `<img src=x onerror=alert('XSS')>`
2. Ver en dashboard
3. **Resultado esperado**: Texto escapado, sin ejecución

---

## 8. Prueba de Rate Limiting

### ✅ Objetivo
Verificar limitación de peticiones por IP.

### 📋 Pasos

#### Método con script (PowerShell)
Crear archivo `test-rate-limit.ps1`:
```powershell
for ($i=1; $i -le 15; $i++) {
    Write-Host "Intento $i"
    Invoke-WebRequest -Uri "http://localhost:3000/api/auth/captcha" -Method GET
}
```

Ejecutar: `powershell .\test-rate-limit.ps1`

**Resultado esperado**: 
- Después de 10-15 peticiones, recibir error 429 (Too Many Requests)

---

## 9. Prueba de Cookies Seguras

### ✅ Objetivo
Verificar configuración de cookies httpOnly y sameSite.

### 📋 Pasos

1. Iniciar sesión
2. Abrir DevTools (F12) → Application → Cookies
3. Buscar cookie de sesión (generalmente `connect.sid`)

**Resultado esperado**:
- ✅ **HttpOnly**: Debe estar marcado (cookie no accesible desde JavaScript)
- ✅ **SameSite**: Debe ser `Strict` o `Lax`
- ✅ **Secure**: Debe estar en producción (con HTTPS)

#### Verificar HttpOnly con JavaScript
En la consola del navegador:
```javascript
document.cookie
```
**Resultado esperado**: NO debe mostrar la cookie de sesión

---

## 10. Prueba de Headers de Seguridad

### ✅ Objetivo
Verificar que Helmet está configurando headers de seguridad.

### 📋 Pasos

1. Abrir DevTools (F12) → Network
2. Cargar cualquier página
3. Seleccionar la petición principal
4. Ver sección "Response Headers"

**Headers esperados**:
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: default-src 'self'; ...
```

---

## 11. Prueba de Política de Contraseñas

### ✅ Objetivo
Verificar que solo se aceptan contraseñas seguras.

### 📋 Casos de prueba

| Contraseña | ¿Debe aceptarse? | Razón |
|------------|------------------|-------|
| `abc` | ❌ NO | Muy corta |
| `password` | ❌ NO | Sin mayúsculas, números, símbolos |
| `Password` | ❌ NO | Sin números, símbolos |
| `Password1` | ❌ NO | Sin símbolos |
| `Password1!` | ✅ SÍ | Cumple todos los requisitos |
| `MyP@ssw0rd` | ✅ SÍ | Cumple todos los requisitos |
| `Abcd1234!` | ✅ SÍ | Cumple todos los requisitos |

---

## 12. Prueba de Mensajes de Error Genéricos

### ✅ Objetivo
Verificar que no se revela información sensible.

### 📋 Pasos

#### Prueba 12.1: Usuario no existente
1. Intentar login con email: `noexiste@test.com`
2. **Resultado esperado**: "Credenciales inválidas" (NO "Usuario no existe")

#### Prueba 12.2: Contraseña incorrecta
1. Intentar login con usuario existente y contraseña incorrecta
2. **Resultado esperado**: "Credenciales inválidas" (NO "Contraseña incorrecta")

#### Prueba 12.3: Email duplicado en registro
1. Intentar registrar con email ya existente
2. **Resultado esperado**: Mensaje genérico (NO "Email ya registrado")

---

## 📊 Checklist de Pruebas Completo

- [ ] Validación de campos funciona en frontend y backend
- [ ] Contraseñas se almacenan hasheadas (bcrypt)
- [ ] CAPTCHA rechaza códigos incorrectos
- [ ] Bloqueo temporal después de 5 intentos fallidos
- [ ] Sesión expira tras 15 minutos de inactividad
- [ ] Protección contra SQL injection
- [ ] Protección contra XSS
- [ ] Rate limiting por IP funciona
- [ ] Cookies configuradas como httpOnly
- [ ] Headers de seguridad presentes
- [ ] Política de contraseñas se aplica
- [ ] Mensajes de error son genéricos

---

## 🐛 Qué hacer si una prueba falla

1. **Revisar logs del servidor**: Ver consola donde corre `npm start`
2. **Revisar DevTools**: Console y Network tabs
3. **Verificar configuración**: Revisar archivo `.env`
4. **Verificar base de datos**: Usar pgAdmin o psql
5. **Reiniciar servidor**: A veces es necesario

---

## 📸 Capturas Recomendadas para Documentación

1. CAPTCHA funcionando
2. Mensaje de bloqueo temporal
3. Cookies en DevTools mostrando httpOnly
4. Headers de seguridad en Network tab
5. Hash de contraseña en base de datos
6. Mensaje de sesión expirada

---

**Última actualización**: Julio 2026
