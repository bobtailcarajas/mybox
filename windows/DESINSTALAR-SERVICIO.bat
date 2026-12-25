@echo off
chcp 65001 >nul
title MyBox - Desinstalar Servicio

:: Verificar si se ejecuta como administrador
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ❌ ERROR: Se requieren privilegios de administrador
    echo.
    echo Por favor, haz clic derecho en este archivo y selecciona:
    echo "Ejecutar como administrador"
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo    Desinstalando Servicio MyBox
echo ========================================
echo.

:: Verificar si el servicio existe
sc query MyBox >nul 2>&1
if %errorlevel% neq 0 (
    echo ℹ️  El servicio MyBox no está instalado
    pause
    exit /b 0
)

:: Preguntar confirmación
set /p confirmar="¿Estás seguro de que deseas desinstalar el servicio MyBox? (S/N): "

if /i not "!confirmar!"=="S" (
    echo.
    echo [INFO] Desinstalación cancelada
    pause
    exit /b 0
)

:: Detener el servicio si está corriendo
echo [INFO] Deteniendo servicio...
nssm stop MyBox >nul 2>&1

:: Esperar un momento
timeout /t 2 /nobreak >nul

:: Eliminar el servicio
echo [INFO] Eliminando servicio...
nssm remove MyBox confirm

if %errorlevel% equ 0 (
    echo.
    echo ✅ Servicio MyBox desinstalado correctamente
    echo.
    echo MyBox ya no se iniciará automáticamente con Windows
) else (
    echo.
    echo ❌ Error al desinstalar el servicio
)

echo.
pause