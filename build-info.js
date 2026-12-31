// ========================================
// INFORMACIÓN DE COMPILACIÓN
// ========================================
// Identificador único que cambia en cada arranque del servidor.
// Sirve para forzar al navegador a descargar los recursos frescos
// (css/js) después de una actualización, evitando que quede una
// versión obsoleta guardada en la caché.
// ========================================

module.exports = {
    BUILD_ID: Date.now().toString(36)
};