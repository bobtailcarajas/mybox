const express = require('express');
const router = express.Router();
const { db } = require('../db/database');
const auth = require('../middleware/auth');
const PDFDocument = require('pdfkit');

// Generar etiqueta de envío para un contacto
router.get('/contact/:contactId', auth.authenticate, async (req, res) => {
  try {
    const { contactId } = req.params;
    const { format = 'pdf' } = req.query;

    // Obtener datos del contacto
    const contact = await new Promise((resolve, reject) => {
      db.get(`SELECT * FROM contacts WHERE id = ?`, [contactId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!contact) {
      return res.status(404).json({ error: 'Contacto no encontrado' });
    }

    if (format === 'pdf') {
      // Generar PDF
      const doc = new PDFDocument({
        size: [288, 144], // Etiqueta de 4x2 pulgadas (102mm x 51mm)
        margins: { top: 10, bottom: 10, left: 10, right: 10 }
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="etiqueta-${contactId}.pdf"`);

      doc.pipe(res);

      // Dibujar borde de la etiqueta
      doc.rect(5, 5, 278, 134).stroke();

      // Remitente (arriba)
      doc.fontSize(8).font('Helvetica-Bold').text('REMITENTE:', 10, 10);
      doc.fontSize(7).font('Helvetica');
      doc.text('MyBox', 10, 22);
      doc.text('Tu Dirección', 10, 32);
      doc.text('Ciudad, CP', 10, 42);

      // Línea divisoria
      doc.moveTo(10, 55).lineTo(278, 55).stroke();

      // Destinatario (centro)
      doc.fontSize(9).font('Helvetica-Bold').text('DESTINATARIO:', 10, 60);
      doc.fontSize(8).font('Helvetica');
      
      const nombreCompleto = `${contact.first_name || ''} ${contact.last_name || ''}`.trim();
      doc.text(nombreCompleto || contact.company || 'Contacto', 10, 75);
      
      if (contact.address) {
        doc.text(contact.address, 10, 85);
      }
      
      const ciudadCP = `${contact.city || ''} ${contact.postal_code || ''}`.trim();
      if (ciudadCP) {
        doc.text(ciudadCP, 10, 95);
      }
      
      if (contact.country) {
        doc.text(contact.country, 10, 105);
      }

      // Teléfono/Email (abajo)
      doc.fontSize(7).font('Helvetica');
      if (contact.phone || contact.mobile) {
        doc.text(`Tel: ${contact.phone || contact.mobile}`, 10, 120);
      }
      if (contact.email) {
        doc.text(`Email: ${contact.email}`, 10, 130);
      }

      doc.end();
    } else {
      // Retornar datos JSON para generar etiqueta en el frontend
      res.json({
        contact: {
          id: contact.id,
          name: `${contact.first_name || ''} ${contact.last_name || ''}`.trim() || contact.company,
          address: contact.address,
          city: contact.city,
          postal_code: contact.postal_code,
          country: contact.country,
          phone: contact.phone || contact.mobile,
          email: contact.email
        },
        sender: {
          name: 'MyBox',
          address: 'Tu Dirección',
          city: 'Tu Ciudad',
          postal_code: 'Tu CP',
          country: 'Tu País'
        }
      });
    }
  } catch (error) {
    console.error('Error generando etiqueta de envío:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generar etiqueta de envío para una venta
router.get('/sale/:saleId', auth.authenticate, async (req, res) => {
  try {
    const { saleId } = req.params;
    const { format = 'pdf' } = req.query;

    // Obtener datos de la venta con el contacto
    const sale = await new Promise((resolve, reject) => {
      db.get(`
        SELECT s.*, c.first_name, c.last_name, c.company, c.address, c.city, 
               c.postal_code, c.country, c.phone, c.mobile, c.email
        FROM sales s
        LEFT JOIN contacts c ON s.contact_id = c.id
        WHERE s.id = ?
      `, [saleId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!sale) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    if (!sale.contact_id) {
      return res.status(400).json({ error: 'La venta no tiene un contacto asociado' });
    }

    // Redirigir a la generación de etiqueta por contacto
    req.params.contactId = sale.contact_id;
    req.query.format = format;
    return router.handle(req, res);
  } catch (error) {
    console.error('Error generando etiqueta de envío para venta:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generar múltiples etiquetas (lote)
router.post('/batch', auth.authenticate, async (req, res) => {
  try {
    const { contactIds } = req.body;

    if (!Array.isArray(contactIds) || contactIds.length === 0) {
      return res.status(400).json({ error: 'Se requiere un array de IDs de contactos' });
    }

    // Obtener todos los contactos
    const contacts = await new Promise((resolve, reject) => {
      const placeholders = contactIds.map(() => '?').join(',');
      db.all(`SELECT * FROM contacts WHERE id IN (${placeholders})`, contactIds, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Generar PDF con múltiples etiquetas
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 20, bottom: 20, left: 20, right: 20 }
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="etiquetas-lote.pdf"');

    doc.pipe(res);

    // Posición inicial
    let x = 20;
    let y = 20;
    const labelWidth = 288; // 4 pulgadas
    const labelHeight = 144; // 2 pulgadas
    const labelsPerRow = 2;
    const labelsPerColumn = 6;

    contacts.forEach((contact, index) => {
      // Calcular posición
      const row = Math.floor(index / labelsPerRow);
      const col = index % labelsPerRow;
      
      x = 20 + (col * (labelWidth + 10));
      y = 20 + (row * (labelHeight + 10));

      // Nueva página si es necesario
      if (y + labelHeight > doc.page.height - 20) {
        doc.addPage();
        y = 20;
        x = 20;
      }

      // Dibujar etiqueta
      doc.rect(x, y, labelWidth, labelHeight).stroke();

      // Remitente
      doc.fontSize(8).font('Helvetica-Bold').text('REMITENTE:', x + 5, y + 5);
      doc.fontSize(7).font('Helvetica');
      doc.text('MyBox', x + 5, y + 17);
      doc.text('Tu Dirección', x + 5, y + 27);
      doc.text('Ciudad, CP', x + 5, y + 37);

      // Línea divisoria
      doc.moveTo(x + 5, y + 50).lineTo(x + labelWidth - 5, y + 50).stroke();

      // Destinatario
      doc.fontSize(9).font('Helvetica-Bold').text('DESTINATARIO:', x + 5, y + 55);
      doc.fontSize(8).font('Helvetica');
      
      const nombreCompleto = `${contact.first_name || ''} ${contact.last_name || ''}`.trim();
      doc.text(nombreCompleto || contact.company || 'Contacto', x + 5, y + 70);
      
      if (contact.address) {
        doc.text(contact.address, x + 5, y + 80);
      }
      
      const ciudadCP = `${contact.city || ''} ${contact.postal_code || ''}`.trim();
      if (ciudadCP) {
        doc.text(ciudadCP, x + 5, y + 90);
      }
      
      if (contact.country) {
        doc.text(contact.country, x + 5, y + 100);
      }

      // Teléfono/Email
      doc.fontSize(7).font('Helvetica');
      if (contact.phone || contact.mobile) {
        doc.text(`Tel: ${contact.phone || contact.mobile}`, x + 5, y + 115);
      }
      if (contact.email) {
        doc.text(`Email: ${contact.email}`, x + 5, y + 125);
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error generando etiquetas en lote:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;