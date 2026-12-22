const express = require('express');
const router = express.Router();
const axios = require('axios');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const { db } = require('../db/database');
const fs = require('fs');
const path = require('path');

// Versión actual de la aplicación
const CURRENT_VERSION = require('../package.json').version;

// Verificar si hay actualizaciones disponibles
router.get('/check', async (req, res) => {
  try {
    // Verificar en GitHub releases
    const response = await axios.get('https://api.github.com/repos/bobtailcarajas/mybox/releases/latest', {
      headers: {
        'User-Agent': 'MyBox-App'
      }
    });
    
    const latestVersion = response.data.tag_name.replace('v', '');
    const hasUpdate = compareVersions(latestVersion, CURRENT_VERSION) > 0;
    
    res.json({
      currentVersion: CURRENT_VERSION,
      latestVersion: latestVersion,
      hasUpdate: hasUpdate,
      releaseUrl: response.data.html_url,
      releaseNotes: response.data.body
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'No se pudo verificar actualizaciones',
      currentVersion: CURRENT_VERSION,
      latestVersion: CURRENT_VERSION,
      hasUpdate: false
    });
  }
});

// Actualizar la aplicación
router.post('/update', async (req, res) => {
  try {
    // Verificar que estamos en un contenedor LXC o VM de Proxmox
    const isProxmoxCT = fs.existsSync('/usr/share/proxmox-base-files') || fs.existsSync('/etc/pve');
    
    if (!isProxmoxCT) {
      return res.status(400).json({ 
        error: 'La actualización automática solo está disponible en contenedores LXC de Proxmox' 
      });
    }
    
    // Obtener la última versión
    const response = await axios.get('https://api.github.com/repos/bobtailcarajas/mybox/releases/latest', {
      headers: {
        'User-Agent': 'MyBox-App'
      }
    });
    
    const latestVersion = response.data.tag_name.replace('v', '');
    
    if (compareVersions(latestVersion, CURRENT_VERSION) <= 0) {
      return res.json({ 
        message: 'Ya tienes la última versión',
        currentVersion: CURRENT_VERSION 
      });
    }
    
    // Ejecutar el script de actualización
    const updateScript = '/usr/local/bin/mybox-update';
    
    if (!fs.existsSync(updateScript)) {
      return res.status(404).json({ 
        error: 'Script de actualización no encontrado. Por favor ejecuta: bash -c "$(wget -qLO - https://raw.githubusercontent.com/bobtailcarajas/mybox/main/install/mybox-install.sh)"' 
      });
    }
    
    // Ejecutar en segundo plano
    exec(updateScript, (error, stdout, stderr) => {
      if (error) {
        console.error('Update error:', error);
        return res.status(500).json({ error: 'Error al actualizar: ' + error.message });
      }
      
      console.log('Update output:', stdout);
      res.json({ 
        message: 'Actualización completada. Reiniciando servicio...',
        currentVersion: CURRENT_VERSION,
        updatedTo: latestVersion
      });
      
      // Reiniciar el servicio después de 2 segundos
      setTimeout(() => {
        exec('systemctl restart mybox', (err) => {
          if (err) {
            console.error('Restart error:', err);
          }
        });
      }, 2000);
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener información de la versión
router.get('/version', async (req, res) => {
  try {
    const response = await axios.get('https://api.github.com/repos/bobtailcarajas/mybox/releases/latest', {
      headers: {
        'User-Agent': 'MyBox-App'
      },
      timeout: 5000
    });
    
    const latestVersion = response.data.tag_name.replace('v', '');
    const hasUpdate = compareVersions(latestVersion, CURRENT_VERSION) > 0;
    
    res.json({
      currentVersion: CURRENT_VERSION,
      latestVersion: latestVersion,
      hasUpdate: hasUpdate
    });
  } catch (error) {
    // Si no se puede conectar, asumir que no hay actualizaciones
    res.json({
      currentVersion: CURRENT_VERSION,
      latestVersion: CURRENT_VERSION,
      hasUpdate: false,
      offline: true
    });
  }
});

// Función para comparar versiones semánticas
function compareVersions(v1, v2) {
  const parts1 = v1.split('.').map(Number);
  const parts2 = v2.split('.').map(Number);
  
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const part1 = parts1[i] || 0;
    const part2 = parts2[i] || 0;
    
    if (part1 > part2) return 1;
    if (part1 < part2) return -1;
  }
  
  return 0;
}

module.exports = router;