const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

// Archivo para guardar la configuración de IA
const CONFIG_FILE = path.join(__dirname, '../config/ai-config.json');

// Asegurarse de que el directorio de configuración existe
async function ensureConfigDir() {
  const configDir = path.dirname(CONFIG_FILE);
  try {
    await fs.access(configDir);
  } catch {
    await fs.mkdir(configDir, { recursive: true });
  }
}

// Leer configuración de IA
async function readAIConfig() {
  try {
    await ensureConfigDir();
    const data = await fs.readFile(CONFIG_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Si el archivo no existe, devolver configuración por defecto
    return {
      provider: 'google',
      google: {
        projectId: ''
      },
      aws: {
        region: 'us-east-1'
      },
      azure: {},
      openai: {}
    };
  }
}

// Escribir configuración de IA
async function writeAIConfig(config) {
  try {
    await ensureConfigDir();
    await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error escribiendo configuración de IA:', error);
    return false;
  }
}

// Obtener configuración de IA
router.get('/', async (req, res) => {
  try {
    const config = await readAIConfig();
    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error obteniendo configuración de IA:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener la configuración de IA'
    });
  }
});

// Guardar configuración de IA
router.post('/', async (req, res) => {
  try {
    const config = req.body;
    const success = await writeAIConfig(config);
    
    if (success) {
      res.json({
        success: true,
        message: 'Configuración de IA guardada correctamente'
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error al guardar la configuración de IA'
      });
    }
  } catch (error) {
    console.error('Error guardando configuración de IA:', error);
    res.status(500).json({
      success: false,
      error: 'Error al guardar la configuración de IA'
    });
  }
});

module.exports = router;