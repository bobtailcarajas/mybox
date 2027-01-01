// ========================================
// INTEGRACIÓN CON IMPRESORAS BLUETOOTH
// ========================================

class BluetoothPrinter {
    constructor() {
        this.device = null;
        this.server = null;
        this.characteristic = null;
        this.isConnected = false;
    }

    // Verificar si el navegador soporta Web Bluetooth
    isSupported() {
        return navigator.bluetooth !== undefined;
    }

    // Solicitar conexión a una impresora Bluetooth
    async connect() {
        if (!this.isSupported()) {
            throw new Error('Web Bluetooth no está soportado en este navegador');
        }

        try {
            // Solicitar dispositivo
            this.device = await navigator.bluetooth.requestDevice({
                filters: [
                    { services: ['000018f0-0000-1000-8000-00805f9b34fb'] }, // UUID común para impresoras térmicas
                    { namePrefix: 'PT-' }, // Prefijo común para algunas impresoras
                    { namePrefix: 'Thermal' }
                ],
                optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb']
            });

            // Conectar al servidor GATT
            this.server = await this.device.gatt.connect();

            // Obtener el servicio
            const service = await this.server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');

            // Obtener la característica
            this.characteristic = await service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');

            this.isConnected = true;
            console.log('Conectado a impresora:', this.device.name);
            
            return this.device;
        } catch (error) {
            console.error('Error al conectar con la impresora:', error);
            throw error;
        }
    }

    // Desconectar de la impresora
    disconnect() {
        if (this.server && this.server.connected) {
            this.server.disconnect();
        }
        this.isConnected = false;
        this.device = null;
        this.server = null;
        this.characteristic = null;
    }

    // Enviar comandos ESC/POS a la impresora
    async sendCommand(command) {
        if (!this.isConnected || !this.characteristic) {
            throw new Error('No hay conexión con la impresora');
        }

        try {
            // Convertir el comando a Uint8Array
            const data = new TextEncoder().encode(command);
            
            // Enviar el comando
            await this.characteristic.writeValueWithoutResponse(data);
            
            console.log('Comando enviado:', command);
        } catch (error) {
            console.error('Error al enviar comando:', error);
            throw error;
        }
    }

    // Imprimir texto simple
    async printText(text, options = {}) {
        const {
            align = 'center',
            bold = false,
            fontSize = 'normal',
            lineSpacing = 1
        } = options;

        let command = '';

        // Comandos de inicialización
        command += '\x1B\x40'; // ESC @ - Inicializar impresora

        // Comandos de alineación
        if (align === 'center') {
            command += '\x1B\x61\x01'; // ESC a 1 - Centrar
        } else if (align === 'left') {
            command += '\x1B\x61\x00'; // ESC a 0 - Alinear a la izquierda
        } else if (align === 'right') {
            command += '\x1B\x61\x02'; // ESC a 2 - Alinear a la derecha
        }

        // Comandos de fuente
        if (bold) {
            command += '\x1B\x45\x01'; // ESC E 1 - Negrita
        }

        if (fontSize === 'large') {
            command += '\x1D\x21\x11'; // GS ! 0x11 - Tamaño grande
        } else if (fontSize === 'small') {
            command += '\x1D\x21\x01'; // GS ! 0x01 - Tamaño pequeño
        }

        // Comando de texto
        command += text;

        // Salto de línea
        command += '\n';

        // Comandos de corte
        command += '\x1D\x56\x00'; // GS V 0 - Corte parcial

        await this.sendCommand(command);
    }

    // Imprimir código QR
    async printQRCode(data, options = {}) {
        const {
            size = 6,
            align = 'center'
        } = options;

        let command = '';

        // Comandos de inicialización
        command += '\x1B\x40'; // ESC @ - Inicializar impresora

        // Comandos de alineación
        if (align === 'center') {
            command += '\x1B\x61\x01'; // ESC a 1 - Centrar
        }

        // Comando para imprimir código QR
        // GS ( k p1L p2L p3L p4L p5L fn a n1 n2
        command += '\x1D\x28\x6B\x04\x00\x31\x41\x32\x00'; // Modelo 2
        command += '\x1D\x28\x6B\x03\x00\x31\x43' + String.fromCharCode(size); // Tamaño
        command += '\x1D\x28\x6B\x03\x00\x31\x45\x30'; // Corrección de errores: M
        command += '\x1D\x28\x6B'; // almacenar datos
        command += String.fromCharCode(data.length + 3); // longitud
        command += '\x31\x50\x30'; // almacenar datos en el programa
        command += data;
        command += '\x1D\x28\x6B\x03\x00\x31\x51\x30'; // imprimir

        // Salto de línea
        command += '\n';

        await this.sendCommand(command);
    }

    // Imprimir código de barras
    async printBarcode(data, options = {}) {
        const {
            type = 'CODE128',
            height = 80,
            width = 2,
            align = 'center'
        } = options;

        let command = '';

        // Comandos de inicialización
        command += '\x1B\x40'; // ESC @ - Inicializar impresora

        // Comandos de alineación
        if (align === 'center') {
            command += '\x1B\x61\x01'; // ESC a 1 - Centrar
        }

        // Comando para imprimir código de barras
        // GS h n - Altura
        command += '\x1D\x68' + String.fromCharCode(height);
        
        // GS w n - Ancho
        command += '\x1D\x77' + String.fromCharCode(width);
        
        // GS H n - HRI (Human Readable Interpretation) position
        command += '\x1D\x48\x02'; // Debajo del código de barras
        
        // GS f n - Fuente para HRI
        command += '\x1D\x66\x01'; // Fuente B
        
        // Imprimir código de barras
        command += '\x1D\x6B'; // GS k - Imprimir código de barras
        command += data;
        command += '\x00'; // Null terminator

        // Salto de línea
        command += '\n';

        await this.sendCommand(command);
    }

    // Imprimir imagen (como bitmap)
    async printImage(imageData, options = {}) {
        const {
            width = 384,
            height = 0,
            align = 'center'
        } = options;

        let command = '';

        // Comandos de inicialización
        command += '\x1B\x40'; // ESC @ - Inicializar impresora

        // Comandos de alineación
        if (align === 'center') {
            command += '\x1B\x61\x01'; // ESC a 1 - Centrar
        }

        // Comando para imprimir imagen bitmap
        // GS v 0 m xL xH yL yH d1...dk
        command += '\x1D\x76\x30\x00'; // GS v 0 - raster format
        command += String.fromCharCode(width & 0xFF); // xL
        command += String.fromCharCode((width >> 8) & 0xFF); // xH
        command += String.fromCharCode(height & 0xFF); // yL
        command += String.fromCharCode((height >> 8) & 0xFF); // yH
        
        // Datos de la imagen (en formato bitmap)
        command += imageData;

        // Salto de línea
        command += '\n';

        await this.sendCommand(command);
    }

    // Avanzar papel
    async feedPaper(lines = 1) {
        const command = '\x1D' + '4' + String.fromCharCode(lines); // GS 4 n - Avanzar n líneas
        await this.sendCommand(command);
    }

    // Cortar papel
    async cutPaper() {
        const command = '\x1D\x56\x00'; // GS V 0 - Corte parcial
        await this.sendCommand(command);
    }

    // Obtener estado de la impresora
    async getStatus() {
        if (!this.isConnected) {
            throw new Error('No hay conexión con la impresora');
        }

        // Este comando depende de la impresora específica
        // Generalmente se usa para verificar el estado del papel, tapa, etc.
        const command = '\x10\x04\x01'; // DLE EOT n - Transmisión en tiempo real
        await this.sendCommand(command);
        
        // La respuesta se recibiría en una característica de notificación
        // Esto requeriría configurar una characteristic para notificaciones
        return { status: 'unknown' };
    }
}

// Instancia global
const bluetoothPrinter = new BluetoothPrinter();

// Funciones de utilidad para la interfaz
function initBluetoothPrinter() {
    const connectBtn = document.getElementById('connect-bluetooth-btn');
    const disconnectBtn = document.getElementById('disconnect-bluetooth-btn');
    const statusDiv = document.getElementById('bluetooth-status');

    if (connectBtn) {
        connectBtn.addEventListener('click', async () => {
            try {
                connectBtn.disabled = true;
                const device = await bluetoothPrinter.connect();
                statusDiv.innerHTML = `<span style="color: green;">✓ Conectado a: ${device.name}</span>`;
                disconnectBtn.style.display = 'inline-block';
                connectBtn.style.display = 'none';
            } catch (error) {
                statusDiv.innerHTML = `<span style="color: red;">✗ Error: ${error.message}</span>`;
                connectBtn.disabled = false;
            }
        });
    }

    if (disconnectBtn) {
        disconnectBtn.addEventListener('click', () => {
            bluetoothPrinter.disconnect();
            statusDiv.innerHTML = '<span style="color: gray;">Desconectado</span>';
            disconnectBtn.style.display = 'none';
            connectBtn.style.display = 'inline-block';
            connectBtn.disabled = false;
        });
    }
}

// Función para imprimir etiqueta usando la impresora Bluetooth
async function printLabelWithBluetooth(labelContent, options = {}) {
    if (!bluetoothPrinter.isConnected) {
        throw new Error('No hay conexión con la impresora Bluetooth');
    }

    try {
        // Extraer el texto del contenido HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = labelContent;
        const textContent = tempDiv.textContent || tempDiv.innerText || '';

        // Imprimir el texto
        await bluetoothPrinter.printText(textContent, options);

        // Avanzar papel y cortar
        await bluetoothPrinter.feedPaper(2);
        await bluetoothPrinter.cutPaper();

        return true;
    } catch (error) {
        console.error('Error al imprimir etiqueta:', error);
        throw error;
    }
}