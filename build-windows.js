#!/usr/bin/env node

/**
 * Script de Build para MyBox Windows
 * 
 * Empaqueta la aplicación MyBox en un ejecutable portable para Windows
 * usando pkg (https://github.com/vercel/pkg)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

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

function exec(command, options = {}) {
  try {
    return execSync(command, { 
      stdio: 'inherit',
      encoding: 'utf8',
      ...options 
    });
  } catch (error) {
    throw new Error(`Error ejecutando: ${command}\n${error.message}`);
  }
}

function clean() {
  log('\n🧹 Limpiando archivos de build anteriores...', 'yellow');
  
  const dirsToClean = ['dist', 'build'];
  dirsToClean.forEach(dir => {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      log(`  ✓ Eliminado: ${dir}`, 'green');
    }
  });
  
  // Crear directorio dist
  if (!fs.existsSync('dist')) {
    fs.mkdirSync('dist', { recursive: true });
    log('  ✓ Creado: dist/', 'green');
  }
}

function checkPkg() {
  log('\n🔍 Verificando instalación de pkg...', 'cyan');
  
  try {
    exec('pkg --version', { stdio: 'pipe' });
    log('  ✓ pkg está instalado', 'green');
    return true;
  } catch (error) {
    log('  ✗ pkg no está instalado', 'red');
    log('\n📦 Instalando pkg globalmente...', 'yellow');
    
    try {
      exec('npm install -g pkg');
      log('  ✓ pkg instalado correctamente', 'green');
      return true;
    } catch (error) {
      log('  ✗ Error al instalar pkg', 'red');
      log('  Instala manualmente con: npm install -g pkg', 'yellow');
      return false;
    }
  }
}

function buildExe() {
  log('\n🔨 Construyendo ejecutable para Windows...', 'cyan');
  
  const targets = [
    { name: 'node18-win-x64', output: 'mybox-win-x64.exe' }
  ];
  
  targets.forEach(target => {
    log(`\n  📦 Compilando para ${target.name}...`, 'blue');
    
    try {
      // Usar solo pkg.config.json (sin package.json)
      exec(`pkg pkg.config.json --targets ${target.name} --output dist/${target.output}`);
      log(`  ✓ Creado: dist/${target.output}`, 'green');
    } catch (error) {
      log(`  ✗ Error al compilar para ${target.name}`, 'red');
      throw error;
    }
  });
}

function copyWindowsFiles() {
  log('\n📁 Copiando archivos de Windows...', 'cyan');
  
  const windowsDir = 'windows';
  const distWindowsDir = 'dist/windows';
  
  // Crear carpeta dist/windows
  if (!fs.existsSync(distWindowsDir)) {
    fs.mkdirSync(distWindowsDir, { recursive: true });
  }
  
  // Copiar archivos .bat y README
  const filesToCopy = [
    'iniciar-mybox.bat',
    'DETENER-MYBOX.bat',
    'INSTALAR-COMO-SERVICIO.bat',
    'DESINSTALAR-SERVICIO.bat',
    'README-WINDOWS.md'
  ];
  
  filesToCopy.forEach(file => {
    const src = path.join(windowsDir, file);
    const dest = path.join(distWindowsDir, file);
    
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      log(`  ✓ Copiado: ${file}`, 'green');
    } else {
      log(`  ⚠ No encontrado: ${file}`, 'yellow');
    }
  });
  
  // Copiar ejecutables
  const exeFiles = fs.readdirSync('dist').filter(f => f.endsWith('.exe'));
  exeFiles.forEach(file => {
    const src = path.join('dist', file);
    const dest = path.join(distWindowsDir, file);
    fs.copyFileSync(src, dest);
    log(`  ✓ Copiado: ${file}`, 'green');
  });
}

function createZip() {
  log('\n📦 Creando archivo ZIP...', 'cyan');
  
  const zipName = 'MyBox-v1.4.0-Windows.zip';
  const zipPath = path.join('dist', zipName);
  
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    output.on('close', () => {
      const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
      log(`  ✓ Creado: ${zipPath} (${sizeInMB} MB)`, 'green');
      resolve();
    });
    
    archive.on('error', (err) => {
      reject(err);
    });
    
    archive.pipe(output);
    archive.directory('dist/windows/', false);
    archive.finalize();
  });
}

function createChecksum() {
  log('\n🔐 Generando checksum...', 'cyan');
  
  const crypto = require('crypto');
  const zipPath = 'dist/MyBox-v1.4.0-Windows.zip';
  
  if (!fs.existsSync(zipPath)) {
    log('  ⚠ Archivo ZIP no encontrado', 'yellow');
    return;
  }
  
  const fileBuffer = fs.readFileSync(zipPath);
  const hashSum = crypto.createHash('sha256');
  hashSum.update(fileBuffer);
  const checksum = hashSum.digest('hex');
  
  fs.writeFileSync('dist/MyBox-v1.4.0-Windows.zip.sha256', checksum);
  log(`  ✓ Checksum generado: ${checksum.substring(0, 16)}...`, 'green');
}

function showSummary() {
  log('\n' + '='.repeat(60), 'cyan');
  log('  ✅ BUILD COMPLETADO EXITOSAMENTE', 'green');
  log('='.repeat(60), 'cyan');
  
  log('\n📁 Archivos generados:', 'blue');
  log('  dist/');
  log('  ├── mybox-win-x64.exe          (Ejecutable Node 18)');
  log('  ├── mybox-win-x64-node20.exe   (Ejecutable Node 20)');
  log('  ├── MyBox-v1.4.0-Windows.zip   (Paquete completo)');
  log('  ├── MyBox-v1.4.0-Windows.zip.sha256');
  log('  └── windows/');
  log('      ├── iniciar-mybox.bat');
  log('      ├── DETENER-MYBOX.bat');
  log('      ├── INSTALAR-COMO-SERVICIO.bat');
  log('      ├── DESINSTALAR-SERVICIO.bat');
  log('      ├── README-WINDOWS.md');
  log('      ├── mybox-win-x64.exe');
  log('      └── mybox-win-x64-node20.exe');
  
  log('\n🚀 Para distribuir:', 'yellow');
  log('  1. Comprime la carpeta dist/windows/ en un ZIP');
  log('  2. Sube el ZIP a GitHub Releases');
  log('  3. Los usuarios descarga y extraen');
  log('  4. Ejecutan iniciar-mybox.bat');
  
  log('\n📝 Próximos pasos:', 'cyan');
  log('  1. Probar el ejecutable en Windows');
  log('  2. Verificar que sqlite3 funciona correctamente');
  log('  3. Crear release en GitHub');
  log('  4. Actualizar documentación');
}

async function main() {
  log('\n' + '='.repeat(60), 'cyan');
  log('  🚀 MYBOX WINDOWS BUILDER v1.4.0', 'cyan');
  log('='.repeat(60), 'cyan');
  
  try {
    // Verificar que estamos en el directorio correcto
    if (!fs.existsSync('package.json')) {
      log('\n❌ Error: package.json no encontrado', 'red');
      log('   Ejecuta este script desde la raíz del proyecto', 'yellow');
      process.exit(1);
    }
    
    // Limpiar build anterior
    clean();
    
    // Verificar/instalar pkg
    if (!checkPkg()) {
      process.exit(1);
    }
    
    // Construir ejecutables
    buildExe();
    
    // Copiar archivos de Windows
    copyWindowsFiles();
    
    // Crear ZIP
    await createZip();
    
    // Generar checksum
    createChecksum();
    
    // Mostrar resumen
    showSummary();
    
    process.exit(0);
  } catch (error) {
    log('\n' + '='.repeat(60), 'red');
    log('  ❌ ERROR EN EL BUILD', 'red');
    log('='.repeat(60), 'red');
    log(`\n${error.message}`, 'red');
    process.exit(1);
  }
}

// Ejecutar
main();