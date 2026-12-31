const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { db } = require('../db/database');
const auth = require('../middleware/auth');

// Configurar transporter de nodemailer
const createTransporter = async () => {
  const config = await new Promise((resolve, reject) => {
    db.get(`SELECT * FROM config WHERE key IN ('smtp_host', 'smtp_port', 'smtp_user', 'smtp_password', 'smtp_from', 'email_notifications')`, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });

  if (!config.smtp_host) {
    throw new Error('SMTP no configurado');
  }

  return nodemailer.createTransport({
    host: config.smtp_host,
    port: parseInt(config.smtp_port) || 587,
    secure: config.smtp_port === 465,
    auth: {
      user: config.smtp_user,
      pass: config.smtp_password
    }
  });
};

// Enviar notificación por email
router.post('/send', auth.authenticate, async (req, res) => {
  try {
    const { type, to, subject, message, data } = req.body;
    
    // Verificar si las notificaciones están habilitadas
    const notificationsEnabled = await new Promise((resolve, reject) => {
      db.get(`SELECT value FROM config WHERE key = 'email_notifications'`, (err, row) => {
        if (err) reject(err);
        else resolve(row && row.value === 'true');
      });
    });

    if (!notificationsEnabled) {
      return res.status(400).json({ error: 'Notificaciones por email deshabilitadas' });
    }

    const transporter = await createTransporter();
    
    const mailOptions = {
      from: await new Promise((resolve, reject) => {
        db.get(`SELECT value FROM config WHERE key = 'smtp_from'`, (err, row) => {
          if (err) reject(err);
          else resolve(row ? row.value : 'MyBox <noreply@mybox.local>');
        });
      }),
      to: to,
      subject: subject,
      html: generateEmailTemplate(type, message, data)
    };

    const info = await transporter.sendMail(mailOptions);
    
    // Registrar en historial de notificaciones
    db.run(`INSERT INTO notifications (type, recipient, subject, status, created_at) 
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [type, to, subject, 'sent']);

    res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('Error enviando notificación:', error);
    res.status(500).json({ error: error.message });
  }
});

// Notificación de stock bajo
router.post('/low-stock', auth.authenticate, async (req, res) => {
  try {
    const { itemId } = req.body;
    
    const item = await new Promise((resolve, reject) => {
      db.get(`SELECT * FROM items WHERE id = ?`, [itemId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!item) {
      return res.status(404).json({ error: 'Artículo no encontrado' });
    }

    if (item.quantity > item.min_quantity) {
      return res.status(400).json({ error: 'El artículo no tiene stock bajo' });
    }

    // Obtener emails de administradores
    const admins = await new Promise((resolve, reject) => {
      db.all(`SELECT email FROM users WHERE email IS NOT NULL`, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    const emails = admins.map(admin => admin.email).filter(email => email);
    
    if (emails.length === 0) {
      return res.status(400).json({ error: 'No hay emails de administradores configurados' });
    }

    const subject = `🚨 Stock Bajo - ${item.name}`;
    const message = `El artículo "${item.name}" tiene stock bajo. Cantidad actual: ${item.quantity}, Cantidad mínima: ${item.min_quantity}`;
    
    const mailOptions = {
      from: 'MyBox <noreply@mybox.local>',
      to: emails.join(','),
      subject: subject,
      html: generateEmailTemplate('low-stock', message, { item })
    };

    const transporter = await createTransporter();
    const info = await transporter.sendMail(mailOptions);

    // Registrar notificación
    db.run(`INSERT INTO notifications (type, recipient, subject, status, created_at) 
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      ['low-stock', emails.join(','), subject, 'sent']);

    res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('Error enviando notificación de stock bajo:', error);
    res.status(500).json({ error: error.message });
  }
});

// Notificación de backup completado
router.post('/backup-completed', auth.authenticate, async (req, res) => {
  try {
    const { backupId, provider, size } = req.body;
    
    const admins = await new Promise((resolve, reject) => {
      db.all(`SELECT email FROM users WHERE email IS NOT NULL`, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    const emails = admins.map(admin => admin.email).filter(email => email);
    
    if (emails.length === 0) {
      return res.status(400).json({ error: 'No hay emails de administradores configurados' });
    }

    const subject = `✅ Backup Completado - ${provider}`;
    const message = `El backup se ha completado exitosamente. Proveedor: ${provider}, Tamaño: ${size}`;
    
    const mailOptions = {
      from: 'MyBox <noreply@mybox.local>',
      to: emails.join(','),
      subject: subject,
      html: generateEmailTemplate('backup-completed', message, { backupId, provider, size })
    };

    const transporter = await createTransporter();
    const info = await transporter.sendMail(mailOptions);

    // Registrar notificación
    db.run(`INSERT INTO notifications (type, recipient, subject, status, created_at) 
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      ['backup-completed', emails.join(','), subject, 'sent']);

    res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('Error enviando notificación de backup:', error);
    res.status(500).json({ error: error.message });
  }
});

// Obtener historial de notificaciones
router.get('/history', auth.authenticate, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    const notifications = await new Promise((resolve, reject) => {
      db.all(`SELECT * FROM notifications ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [parseInt(limit), parseInt(offset)], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json(notifications);
  } catch (error) {
    console.error('Error obteniendo historial de notificaciones:', error);
    res.status(500).json({ error: error.message });
  }
});

// Configurar SMTP
router.post('/smtp-config', auth.authenticate, async (req, res) => {
  try {
    const { host, port, user, password, from } = req.body;
    
    const config = {
      smtp_host: host,
      smtp_port: port,
      smtp_user: user,
      smtp_password: password,
      smtp_from: from
    };

    for (const [key, value] of Object.entries(config)) {
      await new Promise((resolve, reject) => {
        db.run(`INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)`, [key, value], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    res.json({ success: true, message: 'Configuración SMTP guardada' });
  } catch (error) {
    console.error('Error guardando configuración SMTP:', error);
    res.status(500).json({ error: error.message });
  }
});

// Probar configuración SMTP
router.post('/smtp-test', auth.authenticate, async (req, res) => {
  try {
    const transporter = await createTransporter();
    await transporter.verify();
    res.json({ success: true, message: 'Configuración SMTP válida' });
  } catch (error) {
    res.status(400).json({ error: 'Error de configuración SMTP: ' + error.message });
  }
});

// Función para generar plantillas de email
function generateEmailTemplate(type, message, data) {
  const templates = {
    'low-stock': `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #EF4444; color: white; padding: 20px; text-align: center;">
          <h1>🚨 Stock Bajo</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <p>${message}</p>
          ${data.item ? `
            <div style="background: white; padding: 15px; border-radius: 5px; margin: 10px 0;">
              <h3>${data.item.name}</h3>
              <p><strong>SKU:</strong> ${data.item.sku}</p>
              <p><strong>Cantidad actual:</strong> ${data.item.quantity}</p>
              <p><strong>Cantidad mínima:</strong> ${data.item.min_quantity}</p>
              <p><strong>Ubicación:</strong> ${data.item.location || 'No especificada'}</p>
            </div>
          ` : ''}
        </div>
        <div style="background: #333; color: white; padding: 15px; text-align: center;">
          <p>MyBox - Sistema de Gestión de Inventario</p>
        </div>
      </div>
    `,
    'backup-completed': `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #10B981; color: white; padding: 20px; text-align: center;">
          <h1>✅ Backup Completado</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <p>${message}</p>
          <div style="background: white; padding: 15px; border-radius: 5px; margin: 10px 0;">
            <p><strong>Proveedor:</strong> ${data.provider}</p>
            <p><strong>Tamaño:</strong> ${data.size}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleString()}</p>
          </div>
        </div>
        <div style="background: #333; color: white; padding: 15px; text-align: center;">
          <p>MyBox - Sistema de Gestión de Inventario</p>
        </div>
      </div>
    `,
    'default': `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #3B82F6; color: white; padding: 20px; text-align: center;">
          <h1>MyBox</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <p>${message}</p>
        </div>
        <div style="background: #333; color: white; padding: 15px; text-align: center;">
          <p>MyBox - Sistema de Gestión de Inventario</p>
        </div>
      </div>
    `
  };

  return templates[type] || templates.default;
}

// ========================================
// PUSH NOTIFICATIONS DEL NAVEGADOR
// ========================================

const webpush = require('web-push');
const vapidConfig = require('../config/vapid');

// Configurar las claves VAPID
webpush.setVapidDetails(
  'mailto:admin@mybox.local',
  vapidConfig.publicKey,
  vapidConfig.privateKey
);

// Guardar suscripciones de push (en memoria por simplicidad; en producción usar base de datos)
const pushSubscriptions = [];

// Obtener la clave pública VAPID
router.get('/vapid-public-key', (req, res) => {
  res.json({ publicKey: vapidConfig.publicKey });
});

// Registrar suscripción de push
router.post('/push/subscribe', auth.authenticate, (req, res) => {
  const subscription = req.body;
  
  if (!subscription || !subscription.endpoint) {
    return res.status(400).json({ error: 'Suscripción inválida' });
  }

  // Verificar si ya existe esta suscripción
  const existingIndex = pushSubscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
  
  if (existingIndex >= 0) {
    // Actualizar suscripción existente
    pushSubscriptions[existingIndex] = subscription;
  } else {
    // Agregar nueva suscripción
    pushSubscriptions.push(subscription);
  }

  res.json({ success: true, message: 'Suscripción registrada' });
});

// Eliminar suscripción de push
router.post('/push/unsubscribe', auth.authenticate, (req, res) => {
  const { endpoint } = req.body;
  
  if (!endpoint) {
    return res.status(400).json({ error: 'Endpoint requerido' });
  }

  const index = pushSubscriptions.findIndex(sub => sub.endpoint === endpoint);
  if (index >= 0) {
    pushSubscriptions.splice(index, 1);
  }

  res.json({ success: true, message: 'Suscripción eliminada' });
});

// Enviar push notification
router.post('/push/send', auth.authenticate, async (req, res) => {
  const { title, body, tag, data } = req.body;

  if (!title || !body) {
    return res.status(400).json({ error: 'Título y mensaje requeridos' });
  }

  const payload = JSON.stringify({
    title,
    body,
    tag: tag || 'mybox-notification',
    data: data || {},
    icon: '/icon-192.png',
    badge: '/icon-192.png'
  });

  const results = [];

  // Enviar a todas las suscripciones
  for (const subscription of pushSubscriptions) {
    try {
      await webpush.sendNotification(subscription, payload);
      results.push({ endpoint: subscription.endpoint, success: true });
    } catch (error) {
      console.error('Error enviando push notification:', error);
      results.push({ endpoint: subscription.endpoint, success: false, error: error.message });
      
      // Si la suscripción es inválida, eliminarla
      if (error.statusCode === 404 || error.statusCode === 410) {
        const index = pushSubscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
        if (index >= 0) {
          pushSubscriptions.splice(index, 1);
        }
      }
    }
  }

  res.json({ 
    success: true, 
    sent: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    results 
  });
});

// Enviar alerta de stock bajo
router.post('/push/low-stock', auth.authenticate, async (req, res) => {
  try {
    // Obtener productos con stock bajo
    const lowStockItems = await new Promise((resolve, reject) => {
      db.all(`
        SELECT i.id, i.name, i.sku, i.quantity, i.min_quantity, l.name as location
        FROM items i
        LEFT JOIN locations l ON i.location_id = l.id
        WHERE i.quantity <= i.min_quantity
        LIMIT 10
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    if (lowStockItems.length === 0) {
      return res.json({ success: true, message: 'No hay productos con stock bajo' });
    }

    const title = '⚠️ Alerta de Stock Bajo';
    const body = `${lowStockItems.length} producto(s) con stock bajo. Revisa el inventario.`;
    
    const payload = JSON.stringify({
      title,
      body,
      tag: 'low-stock',
      data: { items: lowStockItems },
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      requireInteraction: true
    });

    const results = [];

    // Enviar a todas las suscripciones
    for (const subscription of pushSubscriptions) {
      try {
        await webpush.sendNotification(subscription, payload);
        results.push({ endpoint: subscription.endpoint, success: true });
      } catch (error) {
        console.error('Error enviando push notification:', error);
        results.push({ endpoint: subscription.endpoint, success: false, error: error.message });
        
        // Si la suscripción es inválida, eliminarla
        if (error.statusCode === 404 || error.statusCode === 410) {
          const index = pushSubscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
          if (index >= 0) {
            pushSubscriptions.splice(index, 1);
          }
        }
      }
    }

    res.json({ 
      success: true, 
      sent: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      lowStockItems: lowStockItems.length
    });
  } catch (error) {
    console.error('Error enviando alerta de stock bajo:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;