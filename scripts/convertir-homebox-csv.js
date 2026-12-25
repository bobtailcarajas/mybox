#!/usr/bin/env node

/**
 * Script para convertir CSV de Homebox al formato de MyBox
 * 
 * Homebox exporta CSV con columnas HB.* que necesitan ser mapeadas
 * al formato interno de MyBox.
 * 
 * Uso:
 *   node convertir-homebox-csv.js archivo-homebox.csv
 * 
 * El script creará un archivo convertido listo para importar en MyBox.
 */

const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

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

/**
 * Convierte una fecha de Homebox (0001-11-16) a formato válido o null
 */
function convertirFecha(fecha) {
    if (!fecha || fecha.trim() === '') return null;
    // Las fechas 0001-xx-xx son fechas inválidas/vacías en Homebox
    if (fecha.startsWith('0001-')) return null;
    // Validar formato YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        const date = new Date(fecha);
        if (!isNaN(date.getTime())) {
            return fecha;
        }
    }
    return null;
}

/**
 * Convierte un número a float, manejando valores vacíos o inválidos
 */
function convertirNumero(valor, defecto = 0) {
    if (valor === null || valor === undefined || valor === '') return defecto;
    const num = parseFloat(valor);
    return isNaN(num) ? defecto : num;
}

/**
 * Convierte un número a entero, manejando valores vacíos o inválidos
 */
function convertirEntero(valor, defecto = 1) {
    if (valor === null || valor === undefined || valor === '') return defecto;
    const num = parseInt(valor, 10);
    return isNaN(num) ? defecto : num;
}

/**
 * Extrae la ubicación principal de una ruta como "Habitaciones / Erik"
 */
function extraerUbicacionPrincipal(locationPath) {
    if (!locationPath || locationPath.trim() === '') return null;
    const partes = locationPath.split('/').map(p => p.trim()).filter(p => p);
    return partes[0] || null;
}

/**
 * Extrae la ubicación completa (sububicación)
 */
function extraerUbicacionCompleta(locationPath) {
    if (!locationPath || locationPath.trim() === '') return null;
    return locationPath.trim();
}

/**
 * Extrae la primera etiqueta como categoría
 */
function extraerCategoria(tags) {
    if (!tags || tags.trim() === '') return null;
    const etiquetas = tags.split(';').map(t => t.trim()).filter(t => t);
    return etiquetas[0] || null;
}

/**
 * Convierte todas las etiquetas a string para guardar en notas
 */
function formatearTags(tags) {
    if (!tags || tags.trim() === '') return '';
    return tags.split(';').map(t => t.trim()).filter(t => t).join(', ');
}

/**
 * Convierte una fila CSV de Homebox a un item de MyBox
 */
function convertirFilaHomebox(fila) {
    const ubicacion = extraerUbicacionCompleta(fila['HB.location']);
    const categoria = extraerCategoria(fila['HB.tags']);
    const tags = formatearTags(fila['HB.tags']);
    
    // Generar SKU a partir del asset_id si no existe
    let sku = fila['HB.asset_id'] || '';
    if (!sku) {
        sku = 'HB-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }
    
    // Construir notas adicionales
    let notas = [];
    if (fila['HB.description']) notas.push(fila['HB.description']);
    if (fila['HB.notes']) notas.push(fila['HB.notes']);
    if (tags) notas.push(`Etiquetas: ${tags}`);
    if (fila['HB.manufacturer']) notas.push(`Fabricante: ${fila['HB.manufacturer']}`);
    if (fila['HB.model_number']) notas.push(`Modelo: ${fila['HB.model_number']}`);
    if (fila['HB.warranty_details']) notas.push(`Garantía: ${fila['HB.warranty_details']}`);
    if (fila['HB.sold_notes']) notas.push(`Notas de venta: ${fila['HB.sold_notes']}`);
    
    return {
        sku: sku,
        name: fila['HB.name'] || 'Sin nombre',
        description: fila['HB.description'] || '',
        category: categoria, // Se mapeará por nombre después
        location: ubicacion, // Se mapeará por nombre después
        purchase_price: convertirNumero(fila['HB.purchase_price']),
        sale_price: convertirNumero(fila['HB.sold_price']),
        vendor: fila['HB.purchase_from'] || '',
        buyer: fila['HB.sold_to'] || '',
        purchase_date: convertirFecha(fila['HB.purchase_date']),
        sale_date: convertirFecha(fila['HB.sold_date']),
        quantity: convertirEntero(fila['HB.quantity'], 1),
        min_quantity: 0,
        barcode: null,
        serial_number: fila['HB.serial_number'] || null,
        warranty_expiry: convertirFecha(fila['HB.warranty_expires']),
        notes: notas.join(' | '),
        status: fila['HB.archived'] === 'true' ? 'retired' : 'available'
    };
}

/**
 * Extrae ubicaciones únicas del CSV
 */
function extraerUbicaciones(filas) {
    const ubicaciones = new Set();
    filas.forEach(fila => {
        const loc = fila['HB.location'];
        if (loc && loc.trim()) {
            ubicaciones.add(loc.trim());
            // También agregar la ubicación principal
            const principal = extraerUbicacionPrincipal(loc);
            if (principal) ubicaciones.add(principal);
        }
    });
    return Array.from(ubicaciones).sort();
}

/**
 * Extrae categorías únicas del CSV
 */
function extraerCategorias(filas) {
    const categorias = new Set();
    filas.forEach(fila => {
        const tags = fila['HB.tags'];
        if (tags && tags.trim()) {
            tags.split(';').forEach(t => {
                const cat = t.trim();
                if (cat) categorias.add(cat);
            });
        }
    });
    return Array.from(categorias).sort();
}

/**
 * Extrae contactos únicos (proveedores y compradores)
 */
function extraerContactos(filas) {
    const proveedores = new Set();
    const compradores = new Set();
    
    filas.forEach(fila => {
        const vendor = fila['HB.purchase_from'];
        if (vendor && vendor.trim()) proveedores.add(vendor.trim());
        
        const buyer = fila['HB.sold_to'];
        if (buyer && buyer.trim()) compradores.add(buyer.trim());
    });
    
    return {
        proveedores: Array.from(proveedores).sort(),
        compradores: Array.from(compradores).sort()
    };
}

// Función principal
function convertirCSV(nombreArchivo) {
    try {
        // Verificar que el archivo existe
        if (!fs.existsSync(nombreArchivo)) {
            error(`El archivo ${nombreArchivo} no existe`);
            process.exit(1);
        }

        info(`Procesando archivo: ${nombreArchivo}`);

        // Leer y parsear el CSV
        const contenido = fs.readFileSync(nombreArchivo, 'utf8');
        const filas = parse(contenido, {
            columns: true,
            skip_empty_lines: true,
            trim: true
        });

        if (filas.length === 0) {
            error('El archivo CSV está vacío');
            process.exit(1);
        }

        info(`Encontradas ${filas.length} filas en el CSV`);

        // Verificar que es un export de Homebox válido
        const primeraFila = filas[0];
        if (!primeraFila['HB.name'] && !primeraFila['HB.location']) {
            error('El archivo no parece ser un export de Homebox válido');
            error('Columnas encontradas: ' + Object.keys(primeraFila).join(', '));
            process.exit(1);
        }

        info('Convertiendo datos...');

        // Extraer datos auxiliares
        const ubicaciones = extraerUbicaciones(filas);
        const categorias = extraerCategorias(filas);
        const contactos = extraerContactos(filas);

        // Convertir items
        const items = filas.map(convertirFilaHomebox).filter(item => item.name !== 'Sin nombre');

        // Generar nombre del archivo de salida
        const nombreSalida = nombreArchivo
            .replace(/\.csv$/i, '')
            .replace(/homebox-entities_/i, 'mybox-') + '-convertido.csv';

        // Crear CSV de salida en formato MyBox
        const headers = [
            'sku', 'name', 'description', 'category', 'location',
            'purchase_price', 'sale_price', 'vendor', 'buyer',
            'purchase_date', 'sale_date', 'quantity', 'min_quantity',
            'barcode', 'serial_number', 'warranty_expiry', 'notes', 'status'
        ];

        const csvLines = [
            headers.join(','),
            ...items.map(item => 
                headers.map(h => {
                    const val = item[h];
                    if (val === null || val === undefined) return '';
                    const str = String(val);
                    // Escapar comillas y envolver en comillas si contiene comas o saltos de línea
                    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                        return '"' + str.replace(/"/g, '""') + '"';
                    }
                    return str;
                }).join(',')
            )
        ];

        fs.writeFileSync(nombreSalida, '\uFEFF' + csvLines.join('\n'), 'utf8');

        // Mostrar estadísticas
        success('Conversión completada!');
        info(`Archivo generado: ${nombreSalida}`);
        info(`Artículos: ${items.length}`);
        info(`Ubicaciones únicas: ${ubicaciones.length}`);
        info(`Categorías únicas: ${categorias.length}`);
        info(`Proveedores: ${contactos.proveedores.length}`);
        info(`Compradores: ${contactos.compradores.length}`);

        // Mostrar muestras
        if (items.length > 0) {
            info('\n--- Muestra de artículos convertidos ---');
            items.slice(0, 5).forEach((item, i) => {
                info(`${i + 1}. ${item.name} | SKU: ${item.sku} | Cant: ${item.quantity} | Ubicación: ${item.location || 'N/D'}`);
            });
        }

        if (ubicaciones.length > 0) {
            info('\n--- Ubicaciones encontradas ---');
            ubicaciones.slice(0, 10).forEach((u, i) => {
                info(`  ${i + 1}. ${u}`);
            });
            if (ubicaciones.length > 10) {
                info(`  ... y ${ubicaciones.length - 10} más`);
            }
        }

        if (categorias.length > 0) {
            info('\n--- Categorías encontradas ---');
            info('  ' + categorias.join(', '));
        }

        info('\n--- Instrucciones para importar ---');
        info('1. Accede a tu MyBox');
        info('2. Ve a Importar/Exportar → Importar CSV');
        info(`3. Selecciona el archivo: ${nombreSalida}`);
        info('4. El importador creará automáticamente las categorías y ubicaciones');

    } catch (err) {
        error(`Error durante la conversión: ${err.message}`);
        process.exit(1);
    }
}

// Función principal
function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        log('🔄 Convertidor CSV Homebox → MyBox', 'cyan');
        log('====================================', 'cyan');
        log('');
        log('Uso:', 'yellow');
        log('  node convertir-homebox-csv.js <archivo-homebox.csv>', 'yellow');
        log('');
        log('Ejemplo:', 'yellow');
        log('  node convertir-homebox-csv.js homebox-entities_2026-12-23.csv', 'yellow');
        log('');
        log('El script creará un archivo nuevo listo para importar en MyBox.', 'yellow');
        process.exit(1);
    }

    const nombreArchivo = args[0];
    convertirCSV(nombreArchivo);
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

module.exports = { convertirCSV, convertirFilaHomebox, extraerUbicaciones, extraerCategorias };