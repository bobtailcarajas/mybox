#!/usr/bin/env node

// ========================================
// SCRIPT DE BACKUP PROGRAMADO
// ========================================
// Este script ejecuta el backup de la base de datos periódicamente
// Usando node-cron para programar las ejecuciones
// ========================================

const cron = require('node-cron');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

// Leer la configuración de backups desde la base de datos
const sqlite3 = require('sqlite3').verbose();
const dbPath = path.resolve('./data/inventory.db');

function getBackupConfig() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath);
    
    db.get(`SELECT value FROM config WHERE key = 'auto_backup'`, (err, row) => {
      if (err) {
        db.close();
        reject(err);
        return;
      }
      
      const autoBackup = row ? row.value === 'true' : false;
      db.close();
      resolve({ autoBackup });
    });
  });
}

// Función para ejecutar el backup
function runBackup() {
  console.log(`[${new Date().toISOString()}] Iniciando backup programado...`);
  
  const backupScript = path.join(__dirname, 'backup-database.js');
  
  exec(`node "${backupScript}"`, (error, stdout, stderr) => {
    if (error) {
      console.error(`[${new Date().toISOString()}] Error al ejecutar el backup:`, error);
      return;
    }
    
    console.log(stdout);
    if (stderr) {
      console.error(stderr);
    }
    
    console.log(`[${new Date().toISOString()}] Backup programado completado`);
  });
}

// Función principal
async function main() {
  try {
    const config = await getBackupConfig();
    
    if (!config.autoBackup) {
      console.log('Backups automáticos deshabilitados. El script se detendrá.');
      process.exit(0);
    }
    
    console.log('='.repeat(60));
    console.log('SISTEMA DE BACKUP AUTOMÁTICO DE MYBOX');
    console.log('='.repeat(60));
    console.log(`[${new Date().toISOString()}] Iniciando sistema de backup automático...`);
    console.log(`[${new Date().toISOString()}] Frecuencia: Diario a las 2:00 AM`);
    console.log(`[${new Date().toISOString()}] Presiona Ctrl+C para detener el sistema`);
    console.log('='.repeat(60));
    
    // Programar el backup para que se ejecute todos los días a las 2:00 AM
    // Formato: minuto hora día del mes mes día de la semana
    cron.schedule('0 2 * * *', () => {
      runBackup();
    });
    
    console.log(`[${new Date().toISOString()}] Sistema de backup programado correctamente`);
    console.log(`[${new Date().toISOString()}] Esperando la próxima ejecución...`);
    
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error al iniciar el sistema de backup:`, error);
    process.exit(1);
  }
}

// Ejecutar el script principal
main();