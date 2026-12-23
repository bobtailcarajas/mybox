# Script para crear release de v1.3.0 en GitHub
$token = Get-Content .github-token -Raw
$token = $token.Trim()

$body = @"
{
  "tag_name": "v1.3.0",
  "name": "MyBox v1.3.0 - Correcciones de UX/UI",
  "body": "## MyBox v1.3.0 - Correcciones de UX/UI\n\n**Fecha de lanzamiento:** 23 de Diciembre de 2026\n\n### Correcciones Implementadas\n\n#### 1. Eliminado QR del Usuario Admin\n- Antes: Boton de QR junto al nombre de usuario admin\n- Ahora: Eliminado completamente\n- Razon: Solo existe un usuario (admin), no es necesario\n\n#### 2. Menu Lateral Movil Mejorado\n- Antes: Menu fijo que ocupaba espacio en pantallas pequenas\n- Ahora: Menu colapsable con overlay y cierre automatico\n\n**Caracteristicas:**\n- Boton hamburguesa para abrir/cerrar menu\n- Overlay semitransparente que cierra el menu al hacer clic\n- Cierre automatico al navegar a otra pagina\n- Cierre automatico al redimensionar ventana\n- Bloqueo de scroll cuando el menu esta abierto\n- Animaciones suaves\n\n### Script de Migracion Incluido\n\n**Archivo:** scripts/migrar-homebox-a-mybox.js\n\nConvierte datos de Homebox al formato de MyBox.\n\n### Como Actualizar\n\nReejecutar el instalador en el host Proxmox:\n\n```\nbash -c \"\$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/mybox-install.sh)\"\n```\n\nEl script detectara la instalacion existente y la actualizara automaticamente.\n\n### Verificacion\n\n```\npct exec 126 -- cat /opt/mybox/package.json | grep version\npct exec 126 -- systemctl status mybox\n```\n\n### Documentacion\n\n- CHANGELOG.md - Historial completo de cambios\n- GUIA-MIGRACION-HOMEBOX-MYBOX.md - Guia de migracion\n- RESUMEN-V1.3.0.txt - Resumen detallado",
  "draft": false,
  "prerelease": false
}
"@

$headers = @{
    "Authorization" = "token $token"
    "Accept" = "application/vnd.github.v3+json"
    "Content-Type" = "application/json"
}

try {
    $response = Invoke-RestMethod -Uri "https://api.github.com/repos/bobtailcarajas/mybox/releases" -Method Post -Headers $headers -Body $body
    Write-Host "✓ Release creada exitosamente!"
    Write-Host "URL: $($response.html_url)"
    Write-Host "ID: $($response.id)"
} catch {
    Write-Host "✗ Error al crear release:"
    Write-Host $_.Exception.Message
    if ($_.ErrorDetails.Message) {
        Write-Host $_.ErrorDetails.Message
    }
}