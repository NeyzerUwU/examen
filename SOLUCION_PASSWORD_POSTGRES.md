# 🔑 Solución: Contraseña de PostgreSQL

## Problema

El servidor no puede conectarse a PostgreSQL porque la contraseña en `.env` no es correcta.

**Error**: `la autentificación password falló para el usuario postgres`

---

## Soluciones

### ✅ Opción 1: Encontrar la contraseña actual

#### Método 1: Usar pgAdmin 4
1. Abre **pgAdmin 4** (busca en el menú inicio)
2. Te pedirá una contraseña maestra
3. Esa es tu contraseña de PostgreSQL
4. Copia esa contraseña en el archivo `.env`:
   ```env
   DB_PASSWORD=tu_contraseña_aqui
   ```

#### Método 2: Revisar documentación de instalación
- Revisa si guardaste la contraseña cuando instalaste PostgreSQL
- Algunas instalaciones te envían la contraseña por email

---

### ✅ Opción 2: Cambiar la contraseña de PostgreSQL

#### Paso 1: Abrir SQL Shell (psql)
Busca en el menú inicio: **SQL Shell (psql)**

#### Paso 2: Conectar
Presiona Enter en todo hasta llegar a "Password for user postgres:"

Si te pide contraseña y no la sabes, cierra y ve a la Opción 3.

#### Paso 3: Cambiar contraseña
Una vez conectado, ejecuta:
```sql
ALTER USER postgres WITH PASSWORD 'nuevacontraseña';
```

#### Paso 4: Actualizar .env
Actualiza el archivo `.env`:
```env
DB_PASSWORD=nuevacontraseña
```

---

### ✅ Opción 3: Reinstalar PostgreSQL

Si no recuerdas la contraseña y no puedes cambiarla:

1. Desinstala PostgreSQL desde "Panel de Control → Programas"
2. Descarga e instala nuevamente de: https://www.postgresql.org/download/windows/
3. **IMPORTANTE**: Anota la contraseña que uses durante la instalación
4. Actualiza `.env` con esa contraseña

---

### ✅ Opción 4: Usar método de autenticación trust (Temporal)

**⚠️ SOLO PARA DESARROLLO LOCAL**

#### Paso 1: Encontrar pg_hba.conf
Ubicación típica:
```
C:\Program Files\PostgreSQL\[versión]\data\pg_hba.conf
```

#### Paso 2: Editar pg_hba.conf
Abre como Administrador y busca esta línea:
```
host    all             all             127.0.0.1/32            scram-sha-256
```

Cámbiala a:
```
host    all             all             127.0.0.1/32            trust
```

#### Paso 3: Reiniciar PostgreSQL
1. Abre **Servicios** (tecla Windows + R → services.msc)
2. Busca "postgresql-x64-[versión]"
3. Click derecho → Reiniciar

#### Paso 4: Conectar sin contraseña
Ahora puedes dejar vacío el password en `.env`:
```env
DB_PASSWORD=
```

#### Paso 5: Cambiar la contraseña
Abre SQL Shell y ejecuta:
```sql
ALTER USER postgres WITH PASSWORD 'nuevacontraseña';
```

#### Paso 6: Revertir cambios en pg_hba.conf
Vuelve a cambiar `trust` por `scram-sha-256` y reinicia el servicio.

---

## Después de solucionar

Una vez que tengas la contraseña correcta en `.env`:

1. Guarda el archivo `.env`
2. Ejecuta:
   ```bash
   npm start
   ```
3. Deberías ver:
   ```
   ✓ Conexión a la base de datos establecida correctamente.
   ✓ Modelos sincronizados con la base de datos.
   ✓ Tabla de sesiones creada.
   
   🚀 Servidor corriendo en http://localhost:3000
   ```

---

## Crear la base de datos

Si PostgreSQL se conecta pero la base de datos no existe:

### Con pgAdmin 4:
1. Click derecho en "Databases"
2. Create → Database
3. Name: `autopartes_xyz`
4. Save

### Con SQL Shell:
```sql
CREATE DATABASE autopartes_xyz;
```

---

## Verificar que funciona

Prueba la conexión con este comando de PowerShell:
```powershell
$env:PGPASSWORD="tu_contraseña"
psql -U postgres -h localhost -d autopartes_xyz -c "SELECT version();"
```

Si funciona, verás la versión de PostgreSQL.

---

## ¿Necesitas ayuda?

Si sigues teniendo problemas:

1. Verifica que PostgreSQL esté corriendo:
   - Windows + R → `services.msc`
   - Busca "postgresql" → debe estar "Iniciado"

2. Verifica el puerto:
   - Por defecto es 5432
   - Algunos usan 5433
   - Actualiza `.env` si es necesario

3. Verifica el usuario:
   - Por defecto es "postgres"
   - Algunos usan otro usuario

---

**Una vez solucionado, vuelve a ejecutar `npm start`**
