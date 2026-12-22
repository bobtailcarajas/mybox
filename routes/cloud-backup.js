const express = require('express');
const router = express.Router();
const axios = require('axios');
const FormData = require('form-data');
const { db } = require('../db/database');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');

// Google Drive backup
async function backupToGoogleDrive(filePath, fileName) {
  try {
    // This is a simplified implementation
    // In production, you would use googleapis library with OAuth2
    const { google } = require('googleapis');
    
    // Load credentials from config
    const credentials = await new Promise((resolve, reject) => {
      db.get('SELECT value FROM config WHERE key = ?', ['google_drive_credentials'], (err, row) => {
        if (err) reject(err);
        else resolve(row ? JSON.parse(row.value) : null);
      });
    });
    
    if (!credentials) {
      throw new Error('Google Drive credentials not configured');
    }
    
    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/drive.file']
    });
    
    const drive = google.drive({ version: 'v3', auth });
    
    const fileMetadata = {
      name: fileName,
      mimeType: 'application/zip'
    };
    
    const media = {
      mimeType: 'application/zip',
      body: fs.createReadStream(filePath)
    };
    
    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, webViewLink'
    });
    
    return {
      fileId: response.data.id,
      fileUrl: response.data.webViewLink
    };
  } catch (error) {
    throw new Error(`Google Drive backup failed: ${error.message}`);
  }
}

// Dropbox backup
async function backupToDropbox(filePath, fileName) {
  try {
    const { Dropbox } = require('dropbox');
    
    // Load access token from config
    const accessToken = await new Promise((resolve, reject) => {
      db.get('SELECT value FROM config WHERE key = ?', ['dropbox_access_token'], (err, row) => {
        if (err) reject(err);
        else resolve(row ? row.value : null);
      });
    });
    
    if (!accessToken) {
      throw new Error('Dropbox access token not configured');
    }
    
    const dbx = new Dropbox({ accessToken });
    
    const fileContent = fs.readFileSync(filePath);
    
    const response = await dbx.filesUpload({
      path: `/${fileName}`,
      contents: fileContent,
      mode: 'add'
    });
    
    return {
      fileId: response.result.id,
      fileUrl: response.result.path_lower
    };
  } catch (error) {
    throw new Error(`Dropbox backup failed: ${error.message}`);
  }
}

// OneDrive backup
async function backupToOneDrive(filePath, fileName) {
  try {
    // This is a simplified implementation
    // In production, you would use Microsoft Graph API with OAuth2
    const accessToken = await new Promise((resolve, reject) => {
      db.get('SELECT value FROM config WHERE key = ?', ['onedrive_access_token'], (err, row) => {
        if (err) reject(err);
        else resolve(row ? row.value : null);
      });
    });
    
    if (!accessToken) {
      throw new Error('OneDrive access token not configured');
    }
    
    const fileContent = fs.readFileSync(filePath);
    
    const response = await axios({
      method: 'PUT',
      url: `https://graph.microsoft.com/v1.0/me/drive/root:/${fileName}:/content`,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/zip'
      },
      data: fileContent,
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });
    
    return {
      fileId: response.data.id,
      fileUrl: response.data.webUrl
    };
  } catch (error) {
    throw new Error(`OneDrive backup failed: ${error.message}`);
  }
}

// Crear un backup completo
router.post('/create', async (req, res) => {
  try {
    const { provider } = req.body;
    
    if (!provider || !['google_drive', 'dropbox', 'onedrive'].includes(provider)) {
      return res.status(400).json({ error: 'Provider must be google_drive, dropbox, or onedrive' });
    }
    
    // Crear archivo ZIP con todos los datos
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = `mybox-backup-${timestamp}.zip`;
    const backupPath = path.resolve('./data/backups/' + backupFileName);
    
    if (!fs.existsSync(path.resolve('./data/backups'))) {
      fs.mkdirSync(path.resolve('./data/backups'), { recursive: true });
    }
    
    const output = fs.createWriteStream(backupPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    output.on('close', async () => {
      try {
        // Subir a la nube
        let result;
        if (provider === 'google_drive') {
          result = await backupToGoogleDrive(backupPath, backupFileName);
        } else if (provider === 'dropbox') {
          result = await backupToDropbox(backupPath, backupFileName);
        } else if (provider === 'onedrive') {
          result = await backupToOneDrive(backupPath, backupFileName);
        }
        
        // Guardar registro del backup
        db.run(
          `INSERT INTO cloud_backups (filename, provider, file_id, file_url, size, status)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [backupFileName, provider, result.fileId, result.fileUrl, archive.pointer(), 'completed'],
          (err) => {
            if (err) {
              console.error('Error saving backup record:', err);
            }
            
            // Eliminar el archivo local después de subir
            fs.unlinkSync(backupPath);
            
            res.json({
              message: 'Backup completed successfully',
              filename: backupFileName,
              provider: provider,
              fileUrl: result.fileUrl
            });
          }
        );
      } catch (error) {
        // Guardar registro de backup fallido
        db.run(
          `INSERT INTO cloud_backups (filename, provider, size, status, error_message)
           VALUES (?, ?, ?, ?, ?)`,
          [backupFileName, provider, 0, 'failed', error.message],
          (err) => {
            if (err) {
              console.error('Error saving failed backup record:', err);
            }
          }
        );
        
        res.status(500).json({ error: error.message });
      }
    });
    
    archive.on('error', (err) => {
      throw err;
    });
    
    archive.pipe(output);
    
    // Agregar base de datos
    const dbPath = path.resolve(process.env.DB_PATH || './data/inventory.db');
    if (fs.existsSync(dbPath)) {
      archive.file(dbPath, { name: 'inventory.db' });
    }
    
    // Agregar fotos
    const photosPath = path.resolve('./data/photos');
    if (fs.existsSync(photosPath)) {
      archive.directory(photosPath, 'photos');
    }
    
    // Agregar configuración
    db.all('SELECT * FROM config', (err, rows) => {
      if (!err && rows) {
        const configData = JSON.stringify(rows, null, 2);
        archive.append(configData, { name: 'config.json' });
      }
      
      archive.finalize();
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener historial de backups
router.get('/history', async (req, res) => {
  try {
    db.all('SELECT * FROM cloud_backups ORDER BY created_at DESC LIMIT 50', (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Configurar credenciales para un provider
router.post('/configure', async (req, res) => {
  try {
    const { provider, credentials } = req.body;
    
    if (!provider || !['google_drive', 'dropbox', 'onedrive'].includes(provider)) {
      return res.status(400).json({ error: 'Invalid provider' });
    }
    
    let key;
    if (provider === 'google_drive') {
      key = 'google_drive_credentials';
    } else if (provider === 'dropbox') {
      key = 'dropbox_access_token';
    } else if (provider === 'onedrive') {
      key = 'onedrive_access_token';
    }
    
    const value = typeof credentials === 'string' ? credentials : JSON.stringify(credentials);
    
    db.run(
      `INSERT OR REPLACE INTO config (key, value, updated_at) 
       VALUES (?, ?, CURRENT_TIMESTAMP)`,
      [key, value],
      (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Credentials configured successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;