@echo off
chcp 65001 >nul
title MyBox - Sistema de Inventario

echo.
echo ========================================
echo    MyBox - Sistema de Inventario v1.4.0
echo ========================================
echo.

:: Verificar si el ejecutable existe
if not exist "%~dp0mybox.exe" (
    echo [ERROR] No se encontro mybox.exe en esta carpeta.
    echo Asegurate de estar en la carpeta de instalacion.
    pause
    exit /b 1
)

:: Crear carpeta de datos si no existe
if not exist "%~dp0data" mkdir "%~dp0data"

:: Iniciar MyBox
echo Iniciando servidor MyBox...
echo.

start "" "%~dp0mybox.exe"

:: Esperar un momento para que el servidor inicie
timeout /t 3 /nobreak >nul

:: Abrir navegador
echo Abriendo navegador en http://localhost:3000
start http://localhost:3000

echo.
echo MyBox esta ejecutándose en segundo plano.
echo Cierra esta ventana para detener el servidor.
echo.
pause