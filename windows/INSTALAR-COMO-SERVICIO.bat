@echo off
chcp 65001 >nul
title MyBox - Instalador de Servicio Windows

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
echo    Instalando MyBox como Servicio
echo ========================================
echo.

:: Verificar si NSSM está instalado
where nssm >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] NSSM no esta instalado
    echo.
    echo NSSM (Non-Sucking Service Manager) permite ejecutar MyBox
    echo como un servicio de Windows que se inicia automaticamente.
    echo.
    set /p instalar="¿Deseas instalar NSSM? (S/N): "
    
    if /i "!instalar!"=="S" (
        echo.
        echo [INFO] Descargando NSSM...
        
        :: Crear carpeta temporal
        if not exist "%temp%\nssm" mkdir "%temp%\nssm"
        
        :: Descargar NSSM
        powershell -Command "& {Invoke-WebRequest -Uri 'https://www.nssm.cc/release/nssm-2.24.zip' -OutFile '%temp%\nssm\nssm.zip'}"
        
        if not exist "%temp%\nssm\nssm.zip" (
            echo ❌ Error al descargar NSSM
            pause
            exit /b 1
        )
        
        echo [INFO] Extrayendo NSSM...
        powershell -Command "& {Expand-Archive -Path '%temp%\nssm\nssm.zip' -DestinationPath '%temp%\nssm' -Force}"
        
        echo [INFO] Instalando NSSM...
        copy "%temp%\nssm\nssm-2.24\win64\nssm.exe" "C:\Windows\System32\" >nul
        
        if not exist "C:\Windows\System32\nssm.exe" (
            echo ❌ Error al instalar NSSM
            pause
            exit /b 1
        )
        
        echo ✅ NSSM instalado correctamente
    ) else (
        echo.
        echo [INFO] Instalación cancelada
        echo Puedes instalar MyBox manualmente más tarde
        pause
        exit /b 0
    )
)

:: Obtener ruta completa del ejecutable
set "MYBOX_PATH=%~dp0mybox.exe"

if not exist "%MYBOX_PATH%" (
    echo ❌ ERROR: No se encuentra mybox.exe en %~dp0
    pause
    exit /b 1
)

:: Crear servicio
echo.
echo [INFO] Creando servicio "MyBox"...
nssm install MyBox "%MYBOX_PATH%"

if %errorlevel% neq 0 (
    echo ❌ Error al crear el servicio
    pause
    exit /b 1
)

:: Configurar el servicio
echo [INFO] Configurando el servicio...
nssm set MyBox AppDirectory "%~dp0"
nssm set MyBox DisplayName "MyBox - Sistema de Inventario"
nssm set MyBox Description "Servicio de inventario MyBox con códigos QR"
nssm set MyBox Start SERVICE_AUTO_START
nssm set MyBox AppStdout "%~dp0data\mybox.log"
nssm set MyBox AppStderr "%~dp0data\mybox-error.log"

:: Iniciar el servicio
echo.
set /p iniciar="¿Deseas iniciar el servicio ahora? (S/N): "

if /i "!iniciar!"=="S" (
    echo [INFO] Iniciando servicio MyBox...
    nssm start MyBox
    
    if %errorlevel% equ 0 (
        echo ✅ Servicio iniciado correctamente
        echo.
        echo MyBox se ejecutará como servicio de Windows
        echo Se iniciará automáticamente con el sistema
        echo.
        echo Comandos útiles:
        echo   nssm start MyBox    - Iniciar servicio
        echo   nssm stop MyBox     - Detener servicio
        echo   nssm restart MyBox  - Reiniciar servicio
        echo   nssm remove MyBox   - Eliminar servicio
    ) else (
        echo ❌ Error al iniciar el servicio
    )
) else (
    echo.
    echo [INFO] Servicio creado pero no iniciado
    echo Puedes iniciarlo manualmente con: nssm start MyBox
)

echo.
echo ========================================
echo    Instalación completada
echo ========================================
echo.
pause