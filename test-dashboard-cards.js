// Script de prueba para verificar la funcionalidad de tarjetas del dashboard
const { db } = require('./db/database');

console.log('🧪 Probando funcionalidad de tarjetas del dashboard...\n');

// 1. Verificar que la tabla config existe y tiene la estructura esperada
db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='config'", (err, row) => {
    if (err) {
        console.error('❌ Error: la tabla config no existe');
        process.exit(1);
    }
    if (!row) {
        console.error('❌ Error: la tabla config no está creada');
        process.exit(1);
    }
    console.log('✅ Tabla config existe');
    
    // 2. Verificar que podemos guardar valores de configuración
    db.run(
        `INSERT OR REPLACE INTO config (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)`,
        ['dashboard_card_test', 'true'],
        (err) => {
            if (err) {
                console.error('❌ Error al guardar configuración:', err.message);
                process.exit(1);
            }
            console.log('✅ Se puede guardar configuración de tarjetas');
            
            // 3. Verificar que podemos leer la configuración
            db.get('SELECT * FROM config WHERE key = ?', ['dashboard_card_test'], (err, row) => {
                if (err) {
                    console.error('❌ Error al leer configuración:', err.message);
                    process.exit(1);
                }
                if (!row) {
                    console.error('❌ Error: configuración no encontrada');
                    process.exit(1);
                }
                console.log('✅ Se puede leer configuración de tarjetas');
                
                // 4. Limpiar el valor de prueba
                db.run('DELETE FROM config WHERE key = ?', ['dashboard_card_test'], (err) => {
                    if (err) {
                        console.error('❌ Error al limpiar prueba:', err.message);
                        process.exit(1);
                    }
                    console.log('✅ Configuración de prueba limpiada');
                    
                    console.log('\n🎉 Todas las pruebas pasaron. La funcionalidad está lista.');
                    process.exit(0);
                });
            });
        }
    );
});