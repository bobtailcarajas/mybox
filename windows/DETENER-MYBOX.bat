@echo off
chcp 65001 >nul
title Detener MyBox

echo.
echo ========================================
echo    Deteniendo MyBox...
echo ========================================
echo.

:: Matar proceso mybox.exe
taskkill /F /IM mybox.exe >nul 2>&1

if %errorlevel% equ 0 (
    echo ✅ MyBox detenido correctamente
) else (
    echo ℹ️  MyBox no se estaba ejecutando
)

echo.
pause