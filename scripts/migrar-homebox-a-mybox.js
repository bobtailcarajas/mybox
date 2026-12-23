#!/usr/bin/env node

/**
 * Script para migrar datos de Homebox a MyBox
 * 
 * Uso:
 * 1. Exporta tus datos desde Homebox (Configuración → Exportar)
 * 2. Coloca el archivo en la misma carpeta que este script
 * 3. Ejecuta: node migrar-homebox-a-mybox.js nombre-archivo-homebox.json
 */

const fs = require('fs');
const path = require('path');

// Colores para output
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function error(message) {
    log(`❌ ${message}`, 'red');
}

function success(message) {
    log(`✅ ${message}`, 'green');
}

function info(message) {
    log(`ℹ️  ${message}`, 'blue');
}

function warning(message) {
    log(`⚠️  ${message}`, 'yellow');
}

// Función principal
function migrarDatos(nombreArchivo) {
    try {
        // Verificar que el archivo existe
        if (!fs.existsSync(nombreArchivo)) {
            error(`El archivo ${nombreArchivo} no existe`);
            process.exit(1);
        }

        info(`Procesando archivo: ${nombreArchivo}`);

        // Leer el archivo
        const contenido = fs.readFileSync(nombreArchivo, 'utf8');
        const homeboxData = JSON.parse(contenido);

        // Verificar que es un archivo de Homebox válido
        if (!homeboxData.items && !homeboxData.locations && !homeboxData.categories) {
            error('El archivo no parece ser un export de Homebox válido');
            process.exit(1);
        }

        info('Iniciando conversión de datos...');

        // Convertir datos
        const myboxData = convertirDatos(homeboxData);

        // Generar nombre del archivo de salida
        const nombreSalida = nombreArchivo.replace('.json', '-mybox.json');

        // Guardar archivo convertido
        fs.writeFileSync(nombreSalida, JSON.stringify(myboxData, null, 2));

        // Mostrar estadísticas
        success('Conversión completada!');
        info(`Archivo generado: ${nombreSalida}`);
        info(`Artículos: ${myboxData.items.length}`);
        info(`Ubicaciones: ${myboxData.locations.length}`);
        info(`Categorías: ${myboxData.categories.length}`);
        info(`Contactos: ${myboxData.contacts.length}`);
        info(`Ventas: ${myboxData.sales.length}`);
        info(`Compras: ${myboxData.purchases.length}`);

        // Mostrar algunas muestras de datos
        if (myboxData.items.length > 0) {
            info('\n--- Muestra de artículos ---');
            myboxData.items.slice(0, 3).forEach((item, index) => {
                info(`${index + 1}. ${item.name} (SKU: ${item.sku || 'N/A'}) - Cantidad: ${item.quantity}`);
            });
        }

        if (myboxData.locations.length > 0) {
            info('\n--- Muestra de ubicaciones ---');
            myboxData.locations.slice(0, 3).forEach((location, index) => {
                info(`${index + 1}. ${location.name}`);
            });
        }

        info('\n--- Instrucciones para importar ---');
        info('1. Accede a tu MyBox');
        info('2. Ve a Configuración → Importar datos');
        info(`3. Selecciona el archivo: ${nombreSalida}`);
        info('4. Revisa los datos y confirma la importación');

    } catch (err) {
        error(`Error durante la migración: ${err.message}`);
        process.exit(1);
    }
}

function convertirDatos(homeboxData) {
    const myboxData = {
        items: [],
        locations: [],
        categories: [],
        contacts: [],
        sales: [],
        purchases: []
    };

    // Convertir artículos
    if (homeboxData.items) {
        homeboxData.items.forEach(item => {
            myboxData.items.push({
                sku: item.sku || item.skuCode || item.code || '',
                name: item.name || item.title || item.nombre || '',
                description: item.description || item.descripcion || '',
                category_id: null, // Se mapeará después
                location_id: null, // Se mapeará después
                purchase_price: parseFloat(item.purchasePrice || item.precioCompra || item.cost || 0),
                sale_price: parseFloat(item.salePrice || item.precioVenta || item.price || 0),
                quantity: parseInt(item.quantity || item.cantidad || item.stock || 1),
                barcode: item.barcode || item.codigoBarras || '',
                serial_number: item.serialNumber || item.numeroSerie || '',
                status: mapearEstado(item.status || item.estado || 'available'),
                notes: item.notes || item.notas || '',
                // Campos adicionales de MyBox
                vendor: item.vendor || item.proveedor || '',
                buyer: item.buyer || item.comprador || '',
                purchase_date: item.purchaseDate || item.fechaCompra || '',
                sale_date: item.saleDate || item.fechaVenta || '',
                min_quantity: parseInt(item.minQuantity || item.stockMinimo || 0),
                warranty_expiry: item.warrantyExpiry || item.garantia || '',
                image_url: item.imageUrl || item.imagen || ''
            });
        });
    }

    // Convertir ubicaciones
    if (homeboxData.locations) {
        homeboxData.locations.forEach(location => {
            myboxData.locations.push({
                name: location.name || location.nombre || '',
                description: location.description || location.descripcion || '',
                parent_id: null // Se mapeará después
            });
        });
    }

    // Convertir categorías
    if (homeboxData.categories) {
        homeboxData.categories.forEach(category => {
            myboxData.categories.push({
                name: category.name || category.nombre || '',
                description: category.description || category.descripcion || '',
                color: category.color || '#3B82F6' // Color por defecto
            });
        });
    }

    // Convertir contactos (si existen)
    if (homeboxData.contacts || homeboxData.customers || homeboxData.vendors) {
        const contactos = [
            ...(homeboxData.contacts || []),
            ...(homeboxData.customers || []).map(c => ({ ...c, type: 'customer' })),
            ...(homeboxData.vendors || []).map(v => ({ ...v, type: 'vendor' }))
        ];

        contactos.forEach(contacto => {
            myboxData.contacts.push({
                type: contacto.type || 'customer',
                first_name: contacto.firstName || contacto.nombre || '',
                last_name: contacto.lastName || contacto.apellidos || '',
                company: contacto.company || contacto.empresa || '',
                email: contacto.email || contacto.correo || '',
                phone: contacto.phone || contacto.telefono || '',
                mobile: contacto.mobile || contacto.movil || '',
                address: contacto.address || contacto.direccion || '',
                city: contacto.city || contacto.ciudad || '',
                postal_code: contacto.postalCode || contacto.codigoPostal || '',
                country: contacto.country || contacto.pais || 'España',
                tax_id: contacto.taxId || contacto.nif || '',
                notes: contacto.notes || contacto.notas || ''
            });
        });
    }

    // Convertir ventas (si existen)
    if (homeboxData.sales) {
        homeboxData.sales.forEach(sale => {
            myboxData.sales.push({
                item_id: null, // Se mapeará después
                customer_id: null, // Se mapeará después
                quantity: parseInt(sale.quantity || sale.cantidad || 1),
                unit_price: parseFloat(sale.unitPrice || sale.precioUnitario || 0),
                total_price: parseFloat(sale.totalPrice || sale.precioTotal || 0),
                sale_date: sale.date || sale.fecha || new Date().toISOString().split('T')[0],
                platform: sale.platform || sale.plataforma || '',
                notes: sale.notes || sale.notas || ''
            });
        });
    }

    // Convertir compras (si existen)
    if (homeboxData.purchases) {
        homeboxData.purchases.forEach(purchase => {
            myboxData.purchases.push({
                item_id: null, // Se mapeará después
                vendor_id: null, // Se mapeará después
                quantity: parseInt(purchase.quantity || purchase.cantidad || 1),
                unit_price: parseFloat(purchase.unitPrice || purchase.precioUnitario || 0),
                total_price: parseFloat(purchase.totalPrice || purchase.precioTotal || 0),
                purchase_date: purchase.date || purchase.fecha || new Date().toISOString().split('T')[0],
                platform: purchase.platform || purchase.plataforma || '',
                invoice_number: purchase.invoiceNumber || purchase.numeroFactura || '',
                notes: purchase.notes || purchase.notas || ''
            });
        });
    }

    return myboxData;
}

function mapearEstado(estado) {
    const mapeo = {
        'available': 'available',
        'disponible': 'available',
        'en_stock': 'available',
        'in_stock': 'available',
        'out_of_stock': 'out_of_stock',
        'agotado': 'out_of_stock',
        'sin_stock': 'out_of_stock',
        'maintenance': 'maintenance',
        'mantenimiento': 'maintenance',
        'retired': 'retired',
        'retirado': 'retired'
    };

    return mapeo[estado.toLowerCase()] || 'available';
}

// Función principal
function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        log('🔄 Script de Migración Homebox → MyBox', 'cyan');
        log('=====================================', 'cyan');
        log('');
        log('Uso:', 'yellow');
        log('  node migrar-homebox-a-mybox.js <archivo-homebox.json>', 'yellow');
        log('');
        log('Ejemplo:', 'yellow');
        log('  node migrar-homebox-a-mybox.js mi-inventario-homebox.json', 'yellow');
        log('');
        log('El script creará un archivo nuevo con el sufijo "-mybox.json"', 'yellow');
        log('que puedes importar directamente en MyBox.', 'yellow');
        process.exit(1);
    }

    const nombreArchivo = args[0];
    migrarDatos(nombreArchivo);
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

module.exports = { migrarDatos, convertirDatos };
