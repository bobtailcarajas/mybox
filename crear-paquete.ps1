# Script para crear el paquete de instalación
# Ejecutar en PowerShell desde el directorio del proyecto

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Creando Paquete de Instalación" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "package.json")) {
    Write-Host "ERROR: Ejecuta este script desde el directorio inventory-app" -ForegroundColor Red
    exit 1
}

# Nombre del paquete
$packageName = "inventory-app-v1.0.zip"

# Eliminar paquete anterior si existe
if (Test-Path $packageName) {
    Write-Host "Eliminando paquete anterior..." -ForegroundColor Yellow
    Remove-Item $packageName -Force
}

# Crear lista de archivos a excluir
$excludePatterns = @(
    "node_modules\*",
    "data\*",
    "*.log",
    ".git\*",
    ".DS_Store"
)

Write-Host "Creando paquete: $packageName" -ForegroundColor Yellow
Write-Host ""

# Crear el zip
try {
    # Obtener todos los archivos excluyendo los patrones
    $files = Get-ChildItem -Recurse -File | Where-Object {
        $exclude = $false
        foreach ($pattern in $excludePatterns) {
            if ($_.FullName -like "*$pattern") {
                $exclude = $true
                break
            }
        }
        -not $exclude
    }
    
    # Crear el zip
    Compress-Archive -Path $files.FullName -DestinationPath $packageName -CompressionLevel Optimal
    
    # Obtener tamaño del paquete
    $packageSize = (Get-Item $packageName).Length
    $packageSizeMB = [math]::Round($packageSize / 1MB, 2)
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  PAQUETE CREADO EXITOSAMENTE" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Archivo: $packageName" -ForegroundColor Cyan
    Write-Host "Tamaño: $packageSizeMB MB" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Próximos pasos:" -ForegroundColor Yellow
    Write-Host "1. Copiar $packageName al servidor Proxmox" -ForegroundColor White
    Write-Host "2. Descomprimir: unzip $packageName" -ForegroundColor White
    Write-Host "3. Entrar al directorio: cd inventory-app" -ForegroundColor White
    Write-Host "4. Ejecutar: sudo ./install-proxmox.sh" -ForegroundColor White
    Write-Host ""
    Write-Host "Para instalación manual:" -ForegroundColor Yellow
    Write-Host "1. Copiar archivos al servidor" -ForegroundColor White
    Write-Host "2. Ejecutar: ./install.sh" -ForegroundColor White
    Write-Host ""
    
} catch {
    Write-Host "ERROR al crear el paquete: $_" -ForegroundColor Red
    exit 1
}

Write-Host "========================================" -ForegroundColor Green
