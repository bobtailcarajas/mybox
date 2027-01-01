#!/usr/bin/env node

// ========================================
// SCRIPT DE BACKUP AUTOMÁTICO DE LA BASE DE DATOS
// ========================================
// Este script crea una copia de seguridad de la base de datos SQLite
// y la guarda en el directorio ./data/backups/
// ========================================

const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.resolve('./data/inventory.db');
const BACKUP_DIR = path.resolve('./data/backups');
const MAX_BACKUPS = 30; // Mantener los últimos 30 backups

// Crear directorio de backups si no existe
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  console.log('Directorio de backups creado:', BACKUP_DIR);
}

// Función para realizar el backup
function performBackup() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const backupFileName = `inventory-backup-${timestamp}.db`;
  const backupPath = path.join(BACKUP_DIR, backupFileName);

  console.log(`[${new Date().toISOString()}] Iniciando backup de la base de datos...`);
  console.log(`Origen: ${DB_PATH}`);
  console.log(`Destino: ${backupPath}`);

  try {
    // Verificar que la base de datos existe
    if (!fs.existsSync(DB_PATH)) {
      console.error('Error: La base de datos no existe:', DB_PATH);
      process.exit(1);
    }

    // Copiar la base de datos
    fs.copyFileSync(DB_PATH, backupPath);
    
    // Verificar que el backup se creó correctamente
    const stats = fs.statSync(backupPath);
    console.log(`[${new Date().toISOString()}] Backup completado exitosamente`);
    console.log(`Tamaño: ${(stats.size / 1024).toFixed(2)} KB`);
    console.log(`Archivo: ${backupFileName}`);

    // Limpiar backups antiguos
    cleanupOldBackups();

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error al crear el backup:`, error);
    process.exit(1);
  }
}

// Función para limpiar backups antiguos
function cleanupOldBackups() {
  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(file => file.startsWith('inventory-backup-') && file.endsWith('.db'))
      .map(file => ({
        name: file,
        path: path.join(BACKUP_DIR, file),
        mtime: fs.statSync(path.join(BACKUP_DIR, file)).mtime
      }))
      .sort((a, b) => b.mtime - a.mtime); // Ordenar por fecha (más reciente primero)

    if (files.length > MAX_BACKUPS) {
      const filesToDelete = files.slice(MAX_BACKUPS);
      console.log(`[${new Date().toISOString()}] Limpiando backups antiguos (${filesToDelete.length} archivos)...`);
      
      filesToDelete.forEach(file => {
        try {
          fs.unlinkSync(file.path);
          console.log(`  - Eliminado: ${file.name}`);
        } catch (error) {
          console.error(`  - Error al eliminar ${file.name}:`, error);
        }
      });
    }
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error al limpiar backups antiguos:`, error);
  }
}

// Ejecutar el backup
performBackup();