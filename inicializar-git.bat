@echo off
echo ============================================
echo Inicializando Repositorio Git
echo AutoPartes XYZ - Sistema de Autenticacion
echo ============================================
echo.

REM Inicializar repositorio
git init

echo.
echo Configurando usuario de Git...
echo Por favor ingresa tu nombre:
set /p NOMBRE="Nombre: "
echo Por favor ingresa tu email:
set /p EMAIL="Email: "

git config user.name "%NOMBRE%"
git config user.email "%EMAIL%"

echo.
echo ============================================
echo Creando commits por caracteristica...
echo ============================================
echo.

REM Commit inicial
echo [1/11] Commit inicial...
git add .gitignore package.json .env.example
git commit -m "Initial commit: Estructura base del proyecto" > nul

REM Commit 1: Validacion
echo [2/11] Validacion de campos frontend + backend...
git add middleware/validation.js
git commit -m "commit: validacion de campos frontend + backend" > nul

REM Commit 2: Hash de contraseñas
echo [3/11] Hash de contrasenas con salt por usuario...
git add models/User.js
git commit -m "commit: hash de contrasenas con salt por usuario" > nul

REM Commit 3: Base de datos y modelos
echo [4/11] Configuracion de base de datos...
git add config/database.js models/LoginAttempt.js
git commit -m "commit: configuracion de base de datos PostgreSQL y modelo de intentos" > nul

REM Commit 4: CAPTCHA
echo [5/11] CAPTCHA con validacion en servidor...
git add routes/auth.js
git commit -m "commit: CAPTCHA con validacion en servidor" > nul

REM Commit 5: Limite de intentos
echo [6/11] Limite de intentos y bloqueo temporal...
git add middleware/rateLimiter.js
git commit -m "commit: limite de intentos y bloqueo temporal" > nul

REM Commit 6: Expiracion de sesion
echo [7/11] Expiracion de sesion por inactividad...
git add middleware/auth.js
git commit -m "commit: expiracion de sesion por inactividad" > nul

REM Commit 7: Servidor principal
echo [8/11] Configuracion del servidor...
git add server.js
git commit -m "commit: configuracion/documentacion de HTTPS-TLS y servidor Express" > nul

REM Commit 8: Frontend
echo [9/11] Frontend completo...
git add public/
git commit -m "feat: Frontend HTML/CSS/JS con validaciones y CAPTCHA" > nul

REM Commit 9: Documentacion
echo [10/11] Documentacion de seguridad...
git add README.md SEGURIDAD.md INICIO_RAPIDO.md GIT_COMMITS.md
git commit -m "docs: Documentacion completa de seguridad y uso" > nul

REM Commit final
echo [11/11] Commit final...
git add .
git commit -m "chore: Archivos finales y scripts de inicializacion" > nul

echo.
echo ============================================
echo Repositorio inicializado exitosamente!
echo ============================================
echo.
echo Historial de commits:
echo.
git log --oneline

echo.
echo ============================================
echo Para subir a GitHub:
echo 1. Crea un repositorio en GitHub
echo 2. Ejecuta:
echo    git remote add origin https://github.com/usuario/repo.git
echo    git branch -M main
echo    git push -u origin main
echo ============================================
echo.
pause
