// ========================================
// APLICACIÓN PRINCIPAL - PARTE 1: INICIALIZACIÓN
// ========================================

let currentPage = 'dashboard';
let categories = [];
let locations = [];
let config = {};
let items = [];
let loadedBuildId = null; // Identificador de la compilación cargada en esta página

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
});

async function checkAuth() {
    const token = localStorage.getItem('token');
    
    if (token) {
        try {
            const user = await api.getProfile();
            showApp(user);
        } catch (error) {
            showLogin();
        }
    } else {
        showLogin();
    }
}

function showLogin() {
    document.getElementById('login-screen').classList.add('active');
    document.getElementById('app-screen').classList.remove('active');
}

function showApp(user) {
    document.getElementById('login-screen').classList.remove('active');
    document.getElementById('app-screen').classList.add('active');
    document.getElementById('current-user').textContent = user.username;

    loadInitialData();
    initBuildCheck();
    initPushNotifications();
    initBluetoothPrinter();
}

async function loadInitialData() {
    try {
        await Promise.all([
            loadCategories(),
            loadLocations(),
            loadConfig(),
            loadDashboard(),
            checkAppVersion()
        ]);
    } catch (error) {
        showToast('Error al cargar datos iniciales', 'error');
    }
}

async function checkAppVersion() {
    try {
        const versionInfo = await api.checkVersion();
        document.getElementById('version-info').textContent = `MyBox v${versionInfo.currentVersion}`;
        
        // Verificar actualizaciones en segundo plano
        checkForUpdates();
    } catch (error) {
        console.error('Error al verificar versión:', error);
        // Si hay error, mostrar versión por defecto
        document.getElementById('version-info').textContent = 'MyBox v1.2.0';
    }
}

async function checkForUpdates() {
    try {
        const updateInfo = await api.checkForUpdates();
        
        if (updateInfo.update_available) {
            showUpdateNotification(updateInfo);
        }
    } catch (error) {
        console.error('Error al verificar actualizaciones:', error);
    }
}

function showUpdateNotification(updateInfo) {
    const notification = document.createElement('div');
    notification.className = 'update-notification';
    notification.innerHTML = `
        <div class="update-notification-content">
            <div class="update-header">
                <i class="fas fa-arrow-up"></i>
                <h3>Actualización Disponible</h3>
            </div>
            <p>Versión ${updateInfo.latest_version} está disponible (tienes ${updateInfo.current_version})</p>
            <div class="update-actions">
                <button class="btn btn-primary" onclick="performUpdate()">Actualizar Ahora</button>
                <button class="btn btn-secondary" onclick="this.closest('.update-notification').remove()">Más Tarde</button>
            </div>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        border: 1px solid var(--primary);
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
}

async function performUpdate() {
    try {
        showToast('Iniciando actualización...', 'info');
        await api.performUpdate();
        showToast('Actualización completada. La página se recargará.', 'success');
        setTimeout(() => window.location.reload(), 3000);
    } catch (error) {
        showToast('Error al actualizar: ' + error.message, 'error');
    }
}

// ========================================
// CONTROL DE ACTUALIZACIÓN EN CALIENTE
// ========================================
// Detecta cuando el servidor se reinicia (después de una actualización) y avisa
// al usuario para recargar la página y así obtener la versión más reciente.

let buildCheckStarted = false;

function initBuildCheck() {
    // Evitar iniciar la comprobación más de una vez
    if (buildCheckStarted) return;
    buildCheckStarted = true;

    // Leer el identificador de la compilación cargada en esta página
    const meta = document.querySelector('meta[name="mybox-build"]');
    loadedBuildId = meta ? meta.content : null;

    // Comprobar cada 60 segundos si el servidor tiene una compilación nueva
    setInterval(checkForRebuild, 60000);
}

async function checkForRebuild() {
    try {
        const info = await api.checkBuild();
        if (info.buildId && loadedBuildId && info.buildId !== loadedBuildId) {
            showRebuildNotification();
        }
    } catch (error) {
        // Si falla la comprobación, no interrumpir al usuario
    }
}

function showRebuildNotification() {
    // Evitar mostrar el aviso más de una vez
    if (document.getElementById('rebuild-notification')) return;

    const notification = document.createElement('div');
    notification.id = 'rebuild-notification';
    notification.innerHTML = `
        <div class="update-notification-content">
            <div class="update-header">
                <i class="fas fa-sync-alt"></i>
                <h3>Nueva versión instalada</h3>
            </div>
            <p>El servidor se ha actualizado. Recarga la página para usar la versión más reciente.</p>
            <div class="update-actions">
                <button class="btn btn-primary" onclick="window.location.reload()">Recargar ahora</button>
                <button class="btn btn-secondary" onclick="this.closest('#rebuild-notification').remove()">Más tarde</button>
            </div>
        </div>
    `;

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        border: 1px solid var(--primary);
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        max-width: 400px;
    `;

    document.body.appendChild(notification);
}

// ========================================
// NOTIFICACIONES PUSH DEL NAVEGADOR
// ========================================

async function initPushNotifications() {
    // Verificar si el navegador soporta notificaciones
    if (!('Notification' in window)) {
        console.log('Este navegador no soporta notificaciones');
        return;
    }

    // Verificar si el Service Worker está disponible
    if (!('serviceWorker' in navigator)) {
        console.log('Este navegador no soporta Service Workers');
        return;
    }

    try {
        // Solicitar permiso al usuario
        const permission = await Notification.requestPermission();
        
        if (permission !== 'granted') {
            console.log('Permiso de notificaciones denegado');
            return;
        }

        // Obtener la clave pública VAPID del servidor
        const response = await fetch('/api/notifications/vapid-public-key');
        const { publicKey } = await response.json();

        // Registrarse para recibir push notifications
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey)
        });

        // Enviar la suscripción al servidor
        await fetch('/api/notifications/push/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(subscription)
        });

        console.log('Suscrito a push notifications');
    } catch (error) {
        console.error('Error configurando push notifications:', error);
    }
}

// Función auxiliar para convertir la clave VAPID de base64 a Uint8Array
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// ========================================
// PARTE 2: EVENT LISTENERS
// ========================================

function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Dashboard - botón actualizar
    document.getElementById('refresh-dashboard-btn').addEventListener('click', loadDashboard);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateTo(page);
        });
    });
    
        // Mobile menu
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const mobileOverlay = document.getElementById('mobile-overlay');
    
    function toggleMobileMenu() {
        if (window.innerWidth <= 768) {
            // Mobile: use mobile-open class and overlay
            sidebar.classList.toggle('mobile-open');
            mobileOverlay.classList.toggle('active');
            document.body.style.overflow = sidebar.classList.contains('mobile-open') ? 'hidden' : '';
        } else {
            // Desktop: use collapsed class
            sidebar.classList.toggle('collapsed');
            document.querySelector('.main-content').style.marginLeft = 
                sidebar.classList.contains('collapsed') ? '0' : '260px';
        }
    }
    
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    
    // Close mobile menu when clicking overlay
    mobileOverlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        mobileOverlay.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    // Close mobile menu when clicking nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('mobile-open');
                mobileOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
    
    // Close mobile menu on window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            sidebar.classList.remove('mobile-open');
            mobileOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Items
    document.getElementById('add-item-btn').addEventListener('click', () => showItemModal());
    document.getElementById('item-search').addEventListener('input', filterItems);
    document.getElementById('filter-category').addEventListener('change', filterItems);
    document.getElementById('filter-location').addEventListener('change', filterItems);
    
    // Sales
    document.getElementById('add-sale-btn').addEventListener('click', () => showSaleModal());
    
    // Purchases
    document.getElementById('add-purchase-btn').addEventListener('click', () => showPurchaseModal());
    
    // Contacts
    document.getElementById('add-contact-btn').addEventListener('click', () => showContactModal());
    document.getElementById('batch-labels-btn').addEventListener('click', () => generateBatchLabels());
    
    // Categories
    document.getElementById('add-category-btn').addEventListener('click', () => showCategoryModal());
    
    // Locations
    document.getElementById('add-location-btn').addEventListener('click', () => showLocationModal());
    
    // QR Scanner
    document.getElementById('qr-manual-search').addEventListener('click', handleManualQRScan);
    document.getElementById('qr-camera-toggle').addEventListener('click', () => {
        if (qrStream) {
            stopQRScanner();
        } else {
            startQRScanner();
        }
    });
    
    // Import/Export
    document.getElementById('export-json').addEventListener('click', handleExportJSON);
    document.getElementById('export-csv').addEventListener('click', handleExportCSV);
    document.getElementById('import-form').addEventListener('submit', handleImport);
    
    // Settings
    document.getElementById('setting-theme').addEventListener('change', handleThemeChange);
    document.getElementById('setting-language').addEventListener('change', handleLanguageChange);
    document.getElementById('setting-font-family').addEventListener('change', handleFontFamilyChange);
    document.getElementById('setting-font-size').addEventListener('change', handleFontSizeChange);
    document.getElementById('change-password-form').addEventListener('submit', handleChangePassword);
    
    // Listener para cambios en las preferencias del sistema (tema auto)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (config.theme === 'auto') {
            applyAutoTheme();
        }
    });
    
    // Field visibility checkboxes
    document.querySelectorAll('#field-visibility input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleFieldVisibilityChange);
    });
    
    // Dashboard cards visibility checkboxes
    document.querySelectorAll('input[data-field^="dashboard_card_"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleDashboardCardsChange);
    });

    // Dashboard widgets visibility checkboxes
    document.querySelectorAll('input[data-field^="dashboard_widget_"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleDashboardWidgetsChange);
    });

    // Export/import configuration buttons
    document.getElementById('export-config-btn').addEventListener('click', handleExportConfig);
    document.getElementById('import-config-btn').addEventListener('click', handleImportConfig);

    // Modal close
    document.getElementById('modal-close').addEventListener('click', closeModal);
    
    // Close modal on outside click
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') closeModal();
    });
}

// ========================================
// PARTE 3: AUTENTICACIÓN
// ========================================

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
        errorDiv.classList.remove('show');
        const data = await api.login(username, password);
        showApp(data.user);
        showToast('Bienvenido, ' + data.user.username, 'success');
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}

function handleLogout() {
    stopQRScanner();
    api.clearToken();
    showLogin();
    showToast('Sesión cerrada', 'info');
}

async function handleChangePassword(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    
    try {
        await api.changePassword(currentPassword, newPassword);
        showToast('Contraseña cambiada exitosamente', 'success');
        document.getElementById('change-password-form').reset();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// EXPORTAR/IMPORTAR CONFIGURACIÓN
// ========================================

async function handleExportConfig() {
    try {
        showToast('Exportando configuración...', 'info');
        const blob = await api.exportConfig();
        
        // Crear un enlace temporal para descargar el archivo
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `configuracion_mybox_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showToast('Configuración exportada exitosamente', 'success');
    } catch (error) {
        showToast('Error al exportar configuración: ' + error.message, 'error');
    }
}

async function handleImportConfig() {
    const fileInput = document.getElementById('import-config-file');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('Selecciona un archivo de configuración primero', 'error');
        return;
    }
    
    if (!confirm('¿Estás seguro? Al importar, se sobrescribirán los valores de configuración actuales.')) {
        return;
    }
    
    try {
        showToast('Importando configuración...', 'info');
        const result = await api.importConfig(file);
        
        showToast(`Configuración importada exitosamente (${result.imported_settings} ajustes)`, 'success');
        
        // Recargar la página para aplicar los cambios
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    } catch (error) {
        showToast('Error al importar configuración: ' + error.message, 'error');
    } finally {
        fileInput.value = ''; // Limpiar el input
    }
}

// ========================================
// PARTE 4: NAVEGACIÓN
// ========================================

function navigateTo(page) {
    // Detener la cámara del escáner QR al cambiar de página
    stopQRScanner();

    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });
    
    // Update active page
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    document.getElementById(`${page}-page`).classList.add('active');
    
    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'items': 'Artículos',
        'sales': 'Ventas',
        'purchases': 'Compras',
        'contacts': 'Contactos',
        'locations': 'Ubicaciones',
        'categories': 'Categorías',
        'qr-scanner': 'Escanear QR',
        'reports': 'Reportes',
        'notifications': 'Notificaciones',
        'import-export': 'Importar/Exportar',
        'settings': 'Configuración'
    };
    document.getElementById('page-title').textContent = titles[page] || 'Inventario';
    
    currentPage = page;
    
    // Load page data
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'items':
            loadItems();
            initLabelsSection();
            initImageAnalysis();
            break;
        case 'sales':
            loadSales();
            break;
        case 'purchases':
            loadPurchases();
            break;
        case 'contacts':
            loadContacts();
            break;
        case 'locations':
            loadLocationsList();
            break;
        case 'categories':
            loadCategoriesList();
            break;
        case 'qr-scanner':
            startQRScanner();
            loadScanHistory();
            break;
        case 'reports':
            loadReports();
            break;
        case 'notifications':
            loadNotifications();
            break;
        case 'settings':
            loadSettings();
            initAIConfig();
            break;
    }
}

// ========================================
// PARTE 5: DASHBOARD
// ========================================

// Dashboard mejorado (v1.4.0)
let dashboardCharts = [];

async function loadDashboard() {
    try {
        destroyDashboardCharts();

        // Reload config to get latest dashboard cards visibility
        await loadConfig();

        // Métricas + ventas/compras recientes (una sola llamada)
        const dash = await api.getReportDashboard();
        renderDashboardStats(dash.metrics || {});
        renderRecentSales(dash.recent_sales || []);
        renderRecentPurchases(dash.recent_purchases || []);

        // Gráficos y alertas de stock bajo (en paralelo)
        const [sales30, valueByCategory, lowStock] = await Promise.all([
            api.getReportSales(last30DaysParams()),
            api.getReportInventoryValue({ group_by: 'category' }),
            api.getReportLowStock()
        ]);
        renderDashboardSalesChart(sales30);
        renderDashboardCategoriesChart(valueByCategory);
        renderLowStockAlerts(lowStock);
        
        // Apply dashboard cards visibility
        updateDashboardCardsVisibility();

        // Apply dashboard widgets visibility
        updateDashboardWidgetsVisibility();
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error al cargar dashboard', 'error');
    }
}

function renderDashboardStats(m) {
    document.getElementById('stat-total-items').textContent = m.total_items || 0;
    document.getElementById('stat-total-value').textContent = '€' + (m.inventory_value || 0).toFixed(2);
    document.getElementById('stat-sales-today').textContent = m.sales_today || 0;
    document.getElementById('stat-sales-month').textContent = m.sales_this_month || 0;
    document.getElementById('stat-low-stock').textContent = m.low_stock_count || 0;
    document.getElementById('stat-total-revenue').textContent = '€' + (m.total_revenue || 0).toFixed(2);
    document.getElementById('stat-revenue-today').textContent = '€' + (m.revenue_today || 0).toFixed(2);
    document.getElementById('stat-revenue-month').textContent = '€' + (m.revenue_this_month || 0).toFixed(2);
    document.getElementById('stat-total-purchases').textContent = m.total_purchases || 0;
    document.getElementById('stat-purchase-value').textContent = '€' + (m.total_purchase_value || 0).toFixed(2);
    document.getElementById('stat-total-quantity').textContent = m.total_quantity || 0;
}

function last30DaysParams() {
    const end = new Date();
    const start = new Date(Date.now() - 29 * 86400000);
    return {
        start_date: formatDateLocal(start),
        end_date: formatDateLocal(end),
        group_by: 'day'
    };
}

function renderDashboardSalesChart(data) {
    const container = document.getElementById('chart-sales-30-container');
    const emptyMsg = document.getElementById('chart-sales-30-empty');
    // La API devuelve los períodos DESC; se invierte para orden cronológico
    const byPeriod = (data.sales_by_period || []).slice().reverse();

    if (byPeriod.length === 0) {
        container.style.display = 'none';
        emptyMsg.style.display = '';
        return;
    }

    container.style.display = '';
    emptyMsg.style.display = 'none';

    createDashboardChart('chart-dashboard-sales', {
        type: 'bar',
        data: {
            labels: byPeriod.map(p => p.period),
            datasets: [{
                label: 'Ingresos (€)',
                data: byPeriod.map(p => p.total_revenue || 0),
                backgroundColor: '#3B82F6',
                borderRadius: 4
            }]
        },
        options: baseChartOptions()
    });
}

function renderDashboardCategoriesChart(data) {
    const container = document.getElementById('chart-categories-container');
    const emptyMsg = document.getElementById('chart-categories-empty');
    const breakdown = data.breakdown || [];

    if (breakdown.length === 0) {
        container.style.display = 'none';
        emptyMsg.style.display = '';
        return;
    }

    container.style.display = '';
    emptyMsg.style.display = 'none';

    createDashboardChart('chart-dashboard-categories', {
        type: 'doughnut',
        data: {
            labels: breakdown.map(r => r.group_name),
            datasets: [{
                data: breakdown.map(r => r.purchase_value || 0),
                backgroundColor: REPORT_COLORS
            }]
        },
        options: doughnutChartOptions()
    });
}

function renderLowStockAlerts(data) {
    const container = document.getElementById('low-stock-alerts');
    const items = data.low_stock_items || [];

    if (items.length === 0) {
        container.innerHTML = '<p class="text-muted"><i class="fas fa-check-circle"></i> Todo el inventario está por encima de los niveles mínimos</p>';
        return;
    }

    const shown = items.slice(0, 5);
    const remaining = items.length - shown.length;

    container.innerHTML = shown.map(item => `
        <div class="low-stock-item">
            <div class="activity-info">
                <div class="activity-title">${escapeHtml(item.name)}</div>
                <div class="activity-subtitle">${escapeHtml(item.category_name || 'Sin categoría')} · ${escapeHtml(item.location_name || 'Sin ubicación')}</div>
            </div>
            <span class="badge ${item.quantity === 0 ? 'badge-danger' : 'badge-warning'}">${item.quantity || 0} / ${item.min_quantity || 0}</span>
        </div>
    `).join('') + (remaining > 0
        ? `<p class="text-muted" style="text-align: center; margin-top: 10px;">…y ${remaining} productos más con stock bajo</p>`
        : '');
}

function renderRecentSales(sales) {
    const container = document.getElementById('recent-sales-list');

    if (sales.length === 0) {
        container.innerHTML = '<p class="text-muted">Aún no hay ventas registradas</p>';
        return;
    }

    container.innerHTML = sales.map(sale => `
        <div class="activity-item">
            <div class="activity-info">
                <div class="activity-title">${escapeHtml(sale.item_name)}</div>
                <div class="activity-subtitle">${escapeHtml(sale.customer || 'Sin cliente')} · ${sale.quantity || 0} uds</div>
            </div>
            <div style="text-align: right;">
                <div class="activity-amount">€${(sale.total_price || 0).toFixed(2)}</div>
                <div class="activity-date">${formatActivityDate(sale.sale_date)}</div>
            </div>
        </div>
    `).join('');
}

function renderRecentPurchases(purchases) {
    const container = document.getElementById('recent-purchases-list');

    if (purchases.length === 0) {
        container.innerHTML = '<p class="text-muted">Aún no hay compras registradas</p>';
        return;
    }

    container.innerHTML = purchases.map(purchase => `
        <div class="activity-item activity-purchase">
            <div class="activity-info">
                <div class="activity-title">${escapeHtml(purchase.item_name)}</div>
                <div class="activity-subtitle">${escapeHtml(purchase.vendor || 'Sin proveedor')} · ${purchase.quantity || 0} uds</div>
            </div>
            <div style="text-align: right;">
                <div class="activity-amount">€${(purchase.total_price || 0).toFixed(2)}</div>
                <div class="activity-date">${formatActivityDate(purchase.purchase_date)}</div>
            </div>
        </div>
    `).join('');
}

function formatActivityDate(dateStr, withTime = false) {
    if (!dateStr) return 'N/D';
    // Las cadenas de solo fecha (YYYY-MM-DD) se interpretan en hora local para evitar desplazamientos de zona horaria
    const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    const d = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]) || 0, Number(match[5]) || 0)
        : new Date(dateStr);
    if (isNaN(d)) return 'N/D';
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    if (withTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
    }
    return d.toLocaleDateString('es-ES', options);
}

function destroyDashboardCharts() {
    dashboardCharts.forEach(chart => {
        try { chart.destroy(); } catch (e) { /* ignorar */ }
    });
    dashboardCharts = [];
}

function createDashboardChart(canvasId, config) {
    if (typeof Chart === 'undefined') return null;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const chart = new Chart(canvas, config);
    dashboardCharts.push(chart);
    return chart;
}

// ========================================
// PARTE 6: CARGA DE DATOS
// ========================================

async function loadCategories() {
    try {
        categories = await api.getCategories();
        updateCategoryFilters();
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

async function loadLocations() {
    try {
        locations = await api.getLocations();
        updateLocationFilters();
    } catch (error) {
        console.error('Error loading locations:', error);
    }
}

async function loadConfig() {
    try {
        config = await api.getConfig();
        applyConfig();
    } catch (error) {
        console.error('Error loading config:', error);
    }
}

function updateCategoryFilters() {
    const filter = document.getElementById('filter-category');
    filter.innerHTML = '<option value="">Todas las categorías</option>';
    categories.forEach(cat => {
        filter.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

function updateLocationFilters() {
    const filter = document.getElementById('filter-location');
    filter.innerHTML = '<option value="">Todas las ubicaciones</option>';
    locations.forEach(loc => {
        filter.innerHTML += `<option value="${loc.id}">${loc.name}</option>`;
    });
}

function applyConfig() {
    // Apply theme
    const theme = config.theme || 'dark';
    if (theme === 'auto') {
        applyAutoTheme();
    } else {
        document.body.className = `theme-${theme}`;
    }
    
    // Apply font family and size
    applyFontFamily(config.font_family || 'system-ui, -apple-system, sans-serif');
    applyFontSize(config.font_size || 'medium');
    
    // Apply language (placeholder)
    // Apply field visibility
    updateFieldVisibility();
    
    // Apply dashboard cards visibility
    updateDashboardCardsVisibility();

    // Apply dashboard widgets visibility
    updateDashboardWidgetsVisibility();
}

function updateFieldVisibility() {
    // This will be used to show/hide fields based on config
    // Implementation in item modal and tables
}

// ========================================
// PARTE 7: GESTIÓN DE ARTÍCULOS
// ========================================

async function loadItems() {
    try {
        items = await api.getItems();
        displayItems(items);
    } catch (error) {
        showToast('Error al cargar artículos', 'error');
    }
}

function displayItems(itemsToDisplay) {
    const tbody = document.getElementById('items-tbody');
    
    if (itemsToDisplay.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No hay artículos</td></tr>';
        return;
    }
    
    tbody.innerHTML = itemsToDisplay.map(item => `
        <tr>
            <td>${item.sku || 'N/A'}</td>
            <td>${item.name}</td>
            <td><span class="badge badge-primary" style="background: ${item.category_color || '#3B82F6'}20; color: ${item.category_color || '#3B82F6'}">${item.category_name || 'Sin categoría'}</span></td>
            <td>${item.location_name || 'Sin ubicación'}</td>
            <td>€${(item.purchase_price || 0).toFixed(2)}</td>
            <td>€${(item.sale_price || 0).toFixed(2)}</td>
            <td>
                <span class="badge ${item.quantity <= item.min_quantity ? 'badge-danger' : 'badge-success'}">
                    ${item.quantity}
                </span>
            </td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="editItem(${item.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-secondary" onclick="viewItemQR(${item.id})">
                    <i class="fas fa-qrcode"></i>
                </button>
                <button class="btn btn-sm btn-info" onclick="manageItemPhotos(${item.id})" title="Gestionar fotos">
                    <i class="fas fa-camera"></i>
                </button>
                <button class="btn btn-sm btn-warning" onclick="selectItemForLabel(${item.id})" title="Seleccionar para etiqueta">
                    <i class="fas fa-tag"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="selectItemForAnalysis(${item.id})" title="Seleccionar para análisis">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function filterItems() {
    const searchTerm = document.getElementById('item-search').value.toLowerCase();
    const categoryFilter = document.getElementById('filter-category').value;
    const locationFilter = document.getElementById('filter-location').value;
    
    let filtered = items;
    
    if (searchTerm) {
        filtered = filtered.filter(item => 
            item.name.toLowerCase().includes(searchTerm) ||
            (item.sku && item.sku.toLowerCase().includes(searchTerm)) ||
            (item.description && item.description.toLowerCase().includes(searchTerm))
        );
    }
    
    if (categoryFilter) {
        filtered = filtered.filter(item => item.category_id == categoryFilter);
    }
    
    if (locationFilter) {
        filtered = filtered.filter(item => item.location_id == locationFilter);
    }
    
    displayItems(filtered);
}

async function showItemModal(itemId = null) {
    const item = itemId ? await api.getItem(itemId) : null;
    const title = itemId ? 'Editar Artículo' : 'Nuevo Artículo';
    
    const modalBody = `
        <form id="item-form">
            <div class="form-group">
                <label>SKU</label>
                <input type="text" name="sku" value="${item?.sku || ''}">
            </div>
            <div class="form-group">
                <label>Nombre *</label>
                <input type="text" name="name" value="${item?.name || ''}" required>
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <textarea name="description" rows="3">${item?.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Categoría</label>
                <select name="category_id">
                    <option value="">Seleccionar categoría</option>
                    ${categories.map(cat => 
                        `<option value="${cat.id}" ${item?.category_id == cat.id ? 'selected' : ''}>${cat.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Ubicación</label>
                <select name="location_id">
                    <option value="">Seleccionar ubicación</option>
                    ${locations.map(loc => 
                        `<option value="${loc.id}" ${item?.location_id == loc.id ? 'selected' : ''}>${loc.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Precio de Compra</label>
                <input type="number" name="purchase_price" step="0.01" value="${item?.purchase_price || 0}">
            </div>
            <div class="form-group">
                <label>Precio de Venta</label>
                <input type="number" name="sale_price" step="0.01" value="${item?.sale_price || 0}">
            </div>
            <div class="form-group">
                <label>Vendedor</label>
                <input type="text" name="vendor" value="${item?.vendor || ''}">
            </div>
            <div class="form-group">
                <label>Fecha de Compra</label>
                <input type="date" name="purchase_date" value="${item?.purchase_date || ''}">
            </div>
            <div class="form-group">
                <label>Cantidad</label>
                <input type="number" name="quantity" value="${item?.quantity || 1}">
            </div>
            <div class="form-group">
                <label>Stock Mínimo</label>
                <input type="number" name="min_quantity" value="${item?.min_quantity || 0}">
            </div>
            <div class="form-group">
                <label>Código de Barras</label>
                <input type="text" name="barcode" value="${item?.barcode || ''}">
            </div>
            <div class="form-group">
                <label>Número de Serie</label>
                <input type="text" name="serial_number" value="${item?.serial_number || ''}">
            </div>
            <div class="form-group">
                <label>Notas</label>
                <textarea name="notes" rows="3">${item?.notes || ''}</textarea>
            </div>
            ${item ? `
            <div class="form-group">
                <label>Fotos del Artículo</label>
                <div class="photos-section">
                    <div class="photo-actions">
                        <button type="button" class="btn btn-secondary" onclick="manageItemPhotos(${item.id})">
                            <i class="fas fa-camera"></i> Gestionar Fotos
                        </button>
                    </div>
                    <div class="photo-gallery" id="item-photos-${item.id}">
                        <p class="text-muted">Las fotos se gestionan desde el botón "Gestionar Fotos"</p>
                    </div>
                </div>
            </div>
            ` : `
            <div class="form-group">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    <strong>Nota:</strong> Podrás agregar fotos al artículo después de guardarlo.
                </div>
            </div>
            `}
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
        </form>
    `;
    
    showModal(title, modalBody);
    
    document.getElementById('item-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveItem(itemId, e.target);
    });
}

async function saveItem(itemId, form) {
    const formData = new FormData(form);
    const item = Object.fromEntries(formData);
    
    // Convert numeric fields
    item.purchase_price = parseFloat(item.purchase_price) || 0;
    item.sale_price = parseFloat(item.sale_price) || 0;
    item.quantity = parseInt(item.quantity) || 1;
    item.min_quantity = parseInt(item.min_quantity) || 0;
    
    try {
        if (itemId) {
            await api.updateItem(itemId, item);
            showToast('Artículo actualizado exitosamente', 'success');
        } else {
            await api.createItem(item);
            showToast('Artículo creado exitosamente', 'success');
        }
        
        closeModal();
        loadItems();
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// PARTE 8: FUNCIONES DE ARTÍCULOS (CONTINUACIÓN)
// ========================================

async function editItem(id) {
    showItemModal(id);
}

async function viewItem(id) {
    try {
        const item = await api.getItem(id);
        navigateTo('items');
        setTimeout(() => {
            editItem(id);
        }, 100);
    } catch (error) {
        showToast('Error al cargar artículo', 'error');
    }
}

async function deleteItem(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este artículo?')) {
        return;
    }
    
    try {
        await api.deleteItem(id);
        showToast('Artículo eliminado exitosamente', 'success');
        loadItems();
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// ETIQUETAS Y CÓDIGOS QR
// ========================================

let selectedItemForLabel = null;

function initLabelsSection() {
    // Event listeners
    document.getElementById('generate-label-btn').addEventListener('click', generateLabel);
    document.getElementById('download-label-btn').addEventListener('click', downloadLabel);
    document.getElementById('edit-label-btn').addEventListener('click', editLabel);
    document.getElementById('save-template-btn').addEventListener('click', saveTemplate);
    document.getElementById('cancel-edit-btn').addEventListener('click', cancelEdit);
    
    // Event listeners para las medidas de la etiqueta
    document.getElementById('label-width').addEventListener('input', updateLabelContainerSize);
    document.getElementById('label-height').addEventListener('input', updateLabelContainerSize);
    
    // Cargar plantillas existentes
    loadLabelTemplates();
}

function updateLabelContainerSize() {
    const width = document.getElementById('label-width').value;
    const height = document.getElementById('label-height').value;
    const labelContent = document.getElementById('label-content');
    
    if (width && height) {
        // Convertir mm a píxeles (aproximadamente 3.78px por mm)
        const widthPx = width * 3.78;
        const heightPx = height * 3.78;
        
        labelContent.style.width = widthPx + 'px';
        labelContent.style.height = heightPx + 'px';
        labelContent.style.overflow = 'hidden';
        labelContent.style.position = 'relative';
    }
}

function selectItemForLabel(itemId) {
    selectedItemForLabel = items.find(i => i.id == itemId);
    if (selectedItemForLabel) {
        const display = document.getElementById('selected-item-display');
        display.innerHTML = `<strong>${selectedItemForLabel.name}</strong> (${selectedItemForLabel.sku || 'Sin SKU'})`;
        showToast('Artículo seleccionado para etiqueta', 'success');
    }
}

async function generateLabel() {
    if (!selectedItemForLabel) {
        showToast('Selecciona un artículo primero haciendo clic en el botón de etiqueta', 'error');
        return;
    }
    
    try {
        // Generar etiqueta con QR y datos del artículo
        const item = selectedItemForLabel;
        
        const qrData = await api.getQRCode(item.id);
        
        const labelHTML = `
            <div id="label-container" style="border: 2px solid #333; padding: 20px; background: white; color: black; display: inline-block; text-align: center; position: relative;">
                <h3 style="margin: 0 0 10px 0; font-size: 18px;">${item.name}</h3>
                <p style="margin: 5px 0; font-size: 14px;">SKU: ${item.sku || 'N/A'}</p>
                <img src="${qrData.qr_code}" alt="Código QR" style="max-width: 200px; margin: 15px 0;">
                <p style="margin: 5px 0; font-size: 12px;">${item.category_name || 'Sin categoría'} - ${item.location_name || 'Sin ubicación'}</p>
                <p style="margin: 5px 0; font-size: 12px;">Precio: €${(item.sale_price || 0).toFixed(2)}</p>
                <p style="margin: 5px 0; font-size: 12px;">${item.description ? 'Descripción: ' + item.description : ''}</p>
                <p style="margin: 5px 0; font-size: 12px;">Precio compra: €${(item.purchase_price || 0).toFixed(2)}</p>
                <p style="margin: 5px 0; font-size: 12px;">${item.vendor ? 'Vendedor: ' + item.vendor : ''}</p>
                <p style="margin: 5px 0; font-size: 12px;">${item.purchase_date ? 'Fecha compra: ' + new Date(item.purchase_date).toLocaleDateString() : ''}</p>
                <div class="resize-handle" style="position: absolute; bottom: 0; right: 0; width: 20px; height: 20px; background: #007bff; cursor: se-resize; border: 2px solid white; border-radius: 3px;"></div>
            </div>
        `;
        
        document.getElementById('label-content').innerHTML = labelHTML;
        document.getElementById('label-preview').style.display = 'block';
        document.getElementById('download-label-btn').style.display = 'inline-block';
        document.getElementById('edit-label-btn').style.display = 'inline-block';
        
        // Establecer medidas por defecto si no están establecidas
        const widthInput = document.getElementById('label-width');
        const heightInput = document.getElementById('label-height');
        if (!widthInput.value) widthInput.value = 50; // 50mm por defecto
        if (!heightInput.value) heightInput.value = 30; // 30mm por defecto
        
        // Añadir funcionalidad de redimensionamiento
        setupResizeHandle();
        
        showToast('Etiqueta generada exitosamente', 'success');
    } catch (error) {
        showToast('Error al generar etiqueta: ' + error.message, 'error');
    }
}

function setupResizeHandle() {
    const resizeHandle = document.querySelector('.resize-handle');
    const labelContainer = document.getElementById('label-container');
    
    if (!resizeHandle || !labelContainer) return;
    
    let startX, startY, startWidth, startHeight;
    let isResizing = false;
    
    resizeHandle.addEventListener('mousedown', startResize);
    resizeHandle.addEventListener('touchstart', startResize, { passive: false });
    
    function startResize(e) {
        e.preventDefault();
        e.stopPropagation();
        isResizing = true;
        
        const rect = labelContainer.getBoundingClientRect();
        startWidth = rect.width;
        startHeight = rect.height;
        
        if (e.type === 'touchstart') {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        } else {
            startX = e.clientX;
            startY = e.clientY;
        }
        
        document.addEventListener('mousemove', resize);
        document.addEventListener('touchmove', resize, { passive: false });
        document.addEventListener('mouseup', stopResize);
        document.addEventListener('touchend', stopResize);
    }
    
    function resize(e) {
        if (!isResizing) return;
        
        e.preventDefault();
        
        let currentX, currentY;
        
        if (e.type === 'touchmove') {
            currentX = e.touches[0].clientX;
            currentY = e.touches[0].clientY;
        } else {
            currentX = e.clientX;
            currentY = e.clientY;
        }
        
        const deltaX = currentX - startX;
        const deltaY = currentY - startY;
        
        const newWidth = Math.max(50, startWidth + deltaX);
        const newHeight = Math.max(50, startHeight + deltaY);
        
        labelContainer.style.width = newWidth + 'px';
        labelContainer.style.height = newHeight + 'px';
        
        // Actualizar los campos de medidas (convertir px a mm)
        const widthMm = Math.round(newWidth / 3.78);
        const heightMm = Math.round(newHeight / 3.78);
        
        document.getElementById('label-width').value = widthMm;
        document.getElementById('label-height').value = heightMm;
    }
    
    function stopResize() {
        isResizing = false;
        document.removeEventListener('mousemove', resize);
        document.removeEventListener('touchmove', resize);
        document.removeEventListener('mouseup', stopResize);
        document.removeEventListener('touchend', stopResize);
    }
}

function editLabel() {
    document.getElementById('label-editor').style.display = 'block';
    setupLabelEditor();
}

function setupLabelEditor() {
    const labelContent = document.getElementById('label-content');
    const elementsControls = document.getElementById('label-elements-controls');
    
    // Limpiar controles anteriores
    elementsControls.innerHTML = '';
    
    // Obtener todos los elementos de la etiqueta
    const elements = labelContent.querySelectorAll('h3, p, img');
    
    elements.forEach((element, index) => {
        const elementId = `label-element-${index}`;
        element.id = elementId;
        
        // Configurar el elemento para ser arrastrable (sin cambiar position aún)
        element.style.cursor = 'move';
        element.style.userSelect = 'none';
        
        // Hacer el elemento arrastrable
        makeElementDraggable(element);
        
        // Crear controles para el elemento (compactados)
        const controlHTML = `
            <div class="element-control" style="margin-bottom: 10px; border: 1px solid var(--border); border-radius: 4px;">
                <div class="control-header" style="padding: 10px; background: var(--bg-hover); cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="toggleElementControls('${elementId}')">
                    <span><strong>Elemento ${index + 1}:</strong> ${element.tagName === 'IMG' ? 'Código QR' : element.textContent.substring(0, 30) + '...'}</span>
                    <i class="fas fa-chevron-down" id="icon-${elementId}"></i>
                </div>
                <div class="control-body" id="controls-${elementId}" style="display: none; padding: 10px;">
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="include-${elementId}" checked> Incluir en etiqueta
                        </label>
                    </div>
                    <div class="form-group">
                        <label>Tamaño:</label>
                        <input type="range" min="10" max="50" value="${parseInt(element.style.fontSize) || 16}" 
                               onchange="updateElementSize('${elementId}', this.value)" 
                               style="width: 100%;">
                    </div>
                    <div class="form-group">
                        <label>Posición X:</label>
                        <input type="range" min="0" max="100" value="${parseInt(element.style.left) || 50}" 
                               onchange="updateElementPosition('${elementId}', 'left', this.value)" 
                               style="width: 100%;">
                    </div>
                    <div class="form-group">
                        <label>Posición Y:</label>
                        <input type="range" min="0" max="100" value="${parseInt(element.style.top) || 50}" 
                               onchange="updateElementPosition('${elementId}', 'top', this.value)" 
                               style="width: 100%;">
                    </div>
                </div>
            </div>
        `;
        
        elementsControls.innerHTML += controlHTML;
        
        // Event listener para el checkbox (usando setTimeout para asegurar que el elemento existe)
        setTimeout(() => {
            const checkbox = document.getElementById(`include-${elementId}`);
            if (checkbox) {
                checkbox.addEventListener('change', function() {
                    element.style.display = this.checked ? 'block' : 'none';
                });
            }
        }, 0);
    });
    
    // Añadir campo de texto personalizado
    addCustomTextElement();
}

function addCustomTextElement() {
    const labelContainer = document.getElementById('label-container');
    const customTextHTML = `
        <p id="custom-text-element" contenteditable="true" style="margin: 10px 0 0 0; font-size: 12px; border: 1px dashed #ccc; padding: 5px; cursor: move; color: black; text-align: center; width: 100%; box-sizing: border-box;">Texto personalizado (haz clic para editar)</p>
    `;
    
    labelContainer.insertAdjacentHTML('beforeend', customTextHTML);
    
    // Configurar el elemento personalizado como arrastrable
    const customTextElement = document.getElementById('custom-text-element');
    customTextElement.style.cursor = 'move';
    customTextElement.style.userSelect = 'none';
    makeElementDraggable(customTextElement);
    
    // Añadir controles para el elemento personalizado (compactados)
    const elementsControls = document.getElementById('label-elements-controls');
    const customTextControlHTML = `
        <div class="element-control" style="margin-bottom: 10px; border: 1px solid var(--border); border-radius: 4px;">
            <div class="control-header" style="padding: 10px; background: var(--bg-hover); cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="toggleElementControls('custom-text-element')">
                <span><strong>Texto personalizado:</strong> <span id="custom-text-preview">Texto personalizado</span></span>
                <i class="fas fa-chevron-down" id="icon-custom-text-element"></i>
            </div>
            <div class="control-body" id="controls-custom-text-element" style="display: none; padding: 10px;">
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="include-custom-text" checked> Incluir en etiqueta
                    </label>
                </div>
                <div class="form-group">
                    <label>Editar texto:</label>
                    <input type="text" id="custom-text-input" class="form-control" placeholder="Escribe aquí tu texto personalizado...">
                </div>
                <div class="form-group">
                    <label>Tamaño:</label>
                    <input type="range" min="10" max="50" value="12" 
                           onchange="updateElementSize('custom-text-element', this.value)" 
                           style="width: 100%;">
                </div>
                <div class="form-group">
                    <label>Posición X:</label>
                    <input type="range" min="0" max="100" value="50" 
                           onchange="updateElementPosition('custom-text-element', 'left', this.value)" 
                           style="width: 100%;">
                </div>
                <div class="form-group">
                    <label>Posición Y:</label>
                    <input type="range" min="0" max="100" value="50" 
                           onchange="updateElementPosition('custom-text-element', 'top', this.value)" 
                           style="width: 100%;">
                </div>
            </div>
        </div>
    `;
    
    elementsControls.insertAdjacentHTML('beforeend', customTextControlHTML);
    
    // Event listeners para el elemento personalizado
    const customTextInput = document.getElementById('custom-text-input');
    const customTextPreview = document.getElementById('custom-text-preview');
    const includeCustomTextCheckbox = document.getElementById('include-custom-text');
    
    customTextInput.addEventListener('input', function() {
        customTextElement.textContent = this.value || 'Texto personalizado (haz clic para editar)';
        customTextPreview.textContent = this.value || 'Texto personalizado';
    });
    
    includeCustomTextCheckbox.addEventListener('change', function() {
        customTextElement.style.display = this.checked ? 'block' : 'none';
    });
}

function makeElementDraggable(element) {
    let offsetX, offsetY;
    let isDragging = false;
    
    element.addEventListener('mousedown', dragStart);
    element.addEventListener('touchstart', dragStart, { passive: false });
    
    function dragStart(e) {
        e.preventDefault();
        e.stopPropagation();
        isDragging = true;
        
        // Cambiar a position absolute solo cuando comienza el arrastre
        element.style.position = 'absolute';
        
        const rect = element.getBoundingClientRect();
        const container = element.offsetParent || element.parentElement;
        const containerRect = container.getBoundingClientRect();
        
        if (e.type === 'touchstart') {
            offsetX = e.touches[0].clientX - rect.left;
            offsetY = e.touches[0].clientY - rect.top;
        } else {
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
        }
        
        document.addEventListener('mousemove', drag);
        document.addEventListener('touchmove', drag, { passive: false });
        document.addEventListener('mouseup', dragEnd);
        document.addEventListener('touchend', dragEnd);
    }
    
    function drag(e) {
        if (!isDragging) return;
        
        e.preventDefault();
        
        let clientX, clientY;
        
        if (e.type === 'touchmove') {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        const container = element.offsetParent || element.parentElement;
        const containerRect = container.getBoundingClientRect();
        
        // Calcular la nueva posición relativa al contenedor
        const newX = clientX - containerRect.left - offsetX;
        const newY = clientY - containerRect.top - offsetY;
        
        element.style.left = newX + 'px';
        element.style.top = newY + 'px';
    }
    
    function dragEnd() {
        isDragging = false;
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('mouseup', dragEnd);
        document.removeEventListener('touchend', dragEnd);
    }
}

function toggleElementControls(elementId) {
    const controlBody = document.getElementById(`controls-${elementId}`);
    const icon = document.getElementById(`icon-${elementId}`);
    
    if (controlBody.style.display === 'none') {
        controlBody.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        controlBody.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

function updateElementSize(elementId, size) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.fontSize = size + 'px';
    }
}

function updateElementPosition(elementId, position, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style[position] = value + '%';
    }
}

async function saveTemplate() {
    const templateName = document.getElementById('template-name').value.trim();
    
    if (!templateName) {
        showToast('Ingresa un nombre para la plantilla', 'error');
        return;
    }
    
    try {
        // Guardar la plantilla en la base de datos
        const labelContent = document.getElementById('label-content').innerHTML;
        
        // Guardar también la configuración de los checkboxes (incluir/excluir campos)
        const includeSettings = {};
        const checkboxes = document.querySelectorAll('[id^="include-label-element-"]');
        checkboxes.forEach(checkbox => {
            includeSettings[checkbox.id] = checkbox.checked;
        });
        
        // Guardar las medidas de la etiqueta
        const labelWidth = document.getElementById('label-width').value;
        const labelHeight = document.getElementById('label-height').value;
        
        // Combinar el contenido HTML con la configuración de inclusión y medidas
        const templateData = JSON.stringify({
            html: labelContent,
            includeSettings: includeSettings,
            width: labelWidth,
            height: labelHeight
        });
        
        await api.saveLabelTemplate(templateName, templateData);
        
        showToast('Plantilla guardada exitosamente', 'success');
        loadLabelTemplates();
        cancelEdit();
    } catch (error) {
        showToast('Error al guardar plantilla: ' + error.message, 'error');
    }
}

function cancelEdit() {
    document.getElementById('label-editor').style.display = 'none';
    document.getElementById('template-name').value = '';
}

async function loadLabelTemplates() {
    try {
        const templates = await api.getLabelTemplates();
        const select = document.getElementById('label-template-select');
        
        select.innerHTML = '<option value="">Sin plantilla (predeterminada)</option>' +
            templates.map(template => `<option value="${template.id}">${template.name}</option>`).join('');
        
        // Event listener para cuando se selecciona una plantilla
        select.addEventListener('change', function() {
            if (this.value) {
                const template = templates.find(t => t.id == this.value);
                if (template) {
                    applyTemplate(template);
                }
            }
        });
    } catch (error) {
        console.error('Error cargando plantillas:', error);
    }
}

function applyTemplate(template) {
    try {
        // Parsear los datos de la plantilla
        const templateData = JSON.parse(template.content);
        
        // Aplicar el HTML
        document.getElementById('label-content').innerHTML = templateData.html;
        
        // Aplicar la configuración de inclusión/exclusión
        const includeSettings = templateData.includeSettings || {};
        
        // Aplicar las medidas de la etiqueta
        if (templateData.width) {
            document.getElementById('label-width').value = templateData.width;
        }
        if (templateData.height) {
            document.getElementById('label-height').value = templateData.height;
        }
        
        // Reconfigurar el editor con la nueva plantilla
        setupLabelEditor();
        
        // Aplicar la configuración de inclusión
        Object.keys(includeSettings).forEach(checkboxId => {
            const checkbox = document.getElementById(checkboxId);
            if (checkbox) {
                checkbox.checked = includeSettings[checkboxId];
                checkbox.dispatchEvent(new Event('change'));
            }
        });
        
        showToast('Plantilla cargada exitosamente', 'success');
    } catch (error) {
        console.error('Error aplicando plantilla:', error);
        showToast('Error al cargar la plantilla', 'error');
    }
}

async function downloadLabel() {
    try {
        // Preguntar al usuario el formato de descarga
        const format = prompt('¿En qué formato desea descargar la etiqueta?\n1: PNG (imagen)\n2: PDF\n\nIngrese 1 o 2:', '1');
        
        if (format !== '1' && format !== '2') {
            showToast('Descarga cancelada', 'info');
            return;
        }
        
        const labelElement = document.getElementById('label-content');
        const canvas = await html2canvas(labelElement, {
            backgroundColor: '#ffffff',
            scale: 2 // Mejorar la calidad
        });
        
        if (format === '1') {
            // Descargar como PNG
            canvas.toBlob(function(blob) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `etiqueta-articulo-${Date.now()}.png`;
                a.click();
                URL.revokeObjectURL(url);
            }, 'image/png');
        } else {
            // Descargar como PDF
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
                unit: 'mm',
                format: [canvas.width * 0.264583, canvas.height * 0.264583] // Convertir px a mm
            });
            
            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width * 0.264583, canvas.height * 0.264583);
            pdf.save(`etiqueta-articulo-${Date.now()}.pdf`);
        }
        
        showToast('Etiqueta descargada exitosamente', 'success');
    } catch (error) {
        console.error('Error descargando etiqueta:', error);
        showToast('Error al descargar la etiqueta', 'error');
    }
}

async function viewItemQR(id) {
    try {
        const data = await api.getQRCode(id);
        const modalBody = `
            <div class="text-center">
                <img src="${data.qr_code}" alt="Código QR" style="max-width: 300px; margin-bottom: 20px;">
                <button class="btn btn-primary" onclick="downloadQR('${data.qr_code}', ${id})">
                    <i class="fas fa-download"></i> Descargar QR
                </button>
            </div>
        `;
        showModal('Código QR del Artículo', modalBody);
    } catch (error) {
        showToast('Error al generar código QR', 'error');
    }
}

function downloadQR(qrData, itemId) {
    const link = document.createElement('a');
    link.href = qrData;
    link.download = `qr_item_${itemId}.png`;
    link.click();
}

// ========================================
// GESTIÓN DE FOTOS DE PRODUCTOS
// ========================================

async function manageItemPhotos(itemId) {
    try {
        const photos = await api.getItemPhotos(itemId);
        const item = items.find(i => i.id === itemId);
        const itemName = item ? item.name : `Artículo #${itemId}`;
        
        let photosHtml = '<div class="photo-gallery">';
        
        if (photos.length === 0) {
            photosHtml += '<p class="text-muted">No hay fotos para este artículo</p>';
        } else {
            photos.forEach(photo => {
                photosHtml += `
                    <div class="photo-item ${photo.is_primary ? 'primary' : ''}" data-photo-id="${photo.id}">
                        <img src="${photo.file_path}" alt="${photo.caption || 'Foto del producto'}" 
                             style="max-width: 150px; max-height: 150px; cursor: pointer;"
                             onclick="viewPhoto(${photo.id}, '${photo.file_path}')">
                        <div class="photo-actions">
                            ${!photo.is_primary ? `
                                <button class="btn btn-sm btn-success" onclick="setPrimaryPhoto(${itemId}, ${photo.id})" title="Hacer principal">
                                    <i class="fas fa-star"></i>
                                </button>
                            ` : '<span class="badge badge-primary">Principal</span>'}
                            <button class="btn btn-sm btn-danger" onclick="deletePhoto(${itemId}, ${photo.id})" title="Eliminar">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
        }
        
        photosHtml += '</div>';
        
        const modalBody = `
            <div class="photo-management">
                <div class="upload-section">
                    <h4><i class="fas fa-upload"></i> Subir Nueva Foto</h4>
                    <form id="photo-upload-form" enctype="multipart/form-data">
                        <div class="form-group">
                            <label>Seleccionar archivo:</label>
                            <input type="file" id="photo-file" name="photo" accept="image/*" required>
                        </div>
                        <div class="form-group">
                            <label>Descripción (opcional):</label>
                            <input type="text" id="photo-caption" name="caption" placeholder="Descripción de la foto">
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-upload"></i> Subir Foto
                        </button>
                    </form>
                </div>
                <div class="existing-photos">
                    <h4><i class="fas fa-images"></i> Fotos Existentes (${photos.length})</h4>
                    ${photosHtml}
                </div>
            </div>
        `;
        
        showModal(`Fotos de ${itemName}`, modalBody);
        
        // Agregar event listener para el formulario de subida
        document.getElementById('photo-upload-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await uploadPhoto(itemId);
        });
        
    } catch (error) {
        showToast('Error al cargar fotos', 'error');
    }
}

async function uploadPhoto(itemId) {
    try {
        const fileInput = document.getElementById('photo-file');
        const captionInput = document.getElementById('photo-caption');
        
        if (!fileInput.files[0]) {
            showToast('Selecciona un archivo', 'error');
            return;
        }
        
        const formData = new FormData();
        formData.append('photo', fileInput.files[0]);
        if (captionInput.value) {
            formData.append('caption', captionInput.value);
        }
        
        const response = await fetch(`/api/photos/${itemId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });
        
        if (response.ok) {
            showToast('Foto subida correctamente', 'success');
            manageItemPhotos(itemId); // Recargar la galería
        } else {
            showToast('Error al subir la foto', 'error');
        }
        
    } catch (error) {
        showToast('Error al subir la foto', 'error');
    }
}

async function setPrimaryPhoto(itemId, photoId) {
    try {
        await api.setPrimaryPhoto(itemId, photoId);
        showToast('Foto principal actualizada', 'success');
        manageItemPhotos(itemId); // Recargar la galería
    } catch (error) {
        showToast('Error al actualizar foto principal', 'error');
    }
}

async function deletePhoto(itemId, photoId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta foto?')) {
        return;
    }
    
    try {
        await api.deletePhoto(itemId, photoId);
        showToast('Foto eliminada', 'success');
        manageItemPhotos(itemId); // Recargar la galería
    } catch (error) {
        showToast('Error al eliminar la foto', 'error');
    }
}

function viewPhoto(photoId, filePath) {
    const modalBody = `
        <div class="photo-viewer text-center">
            <img src="${filePath}" alt="Foto del producto" style="max-width: 100%; max-height: 70vh;">
        </div>
    `;
    showModal('Vista de Foto', modalBody);
}

// ========================================
// PARTE 9: GESTIÓN DE VENTAS
// ========================================

async function loadSales() {
    try {
        const sales = await api.getSales();
        displaySales(sales);
    } catch (error) {
        showToast('Error al cargar ventas', 'error');
    }
}

function displaySales(sales) {
    const tbody = document.getElementById('sales-tbody');
    
    if (sales.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay ventas registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = sales.map(sale => `
        <tr>
            <td>${new Date(sale.sale_date).toLocaleDateString()}</td>
            <td>${sale.item_name}</td>
            <td>${sale.quantity}</td>
            <td>€${sale.unit_price.toFixed(2)}</td>
            <td><strong>€${sale.total_price.toFixed(2)}</strong></td>
            <td>${sale.platform || 'N/A'}</td>
            <td>${sale.buyer_name || 'N/A'}</td>
        </tr>
    `).join('');
}

// ========================================
// COMPRAS
// ========================================

async function loadPurchases() {
    try {
        const purchases = await api.getPurchases();
        displayPurchases(purchases);
    } catch (error) {
        showToast('Error al cargar compras', 'error');
    }
}

function displayPurchases(purchases) {
    const tbody = document.getElementById('purchases-tbody');
    
    if (purchases.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay compras registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = purchases.map(purchase => `
        <tr>
            <td>${new Date(purchase.purchase_date).toLocaleDateString()}</td>
            <td>${purchase.item_name}</td>
            <td>${purchase.quantity}</td>
            <td>€${purchase.unit_price.toFixed(2)}</td>
            <td><strong>€${purchase.total_price.toFixed(2)}</strong></td>
            <td>${purchase.platform || 'N/A'}</td>
            <td>${purchase.vendor_name || 'N/A'}</td>
        </tr>
    `).join('');
}

// ========================================
// CONTACTOS
// ========================================

async function loadContacts() {
    try {
        contacts = await api.getContacts();
        displayContacts(contacts);
        initContactLabelsSection();
    } catch (error) {
        showToast('Error al cargar contactos', 'error');
    }
}

function displayContacts(contacts) {
    const container = document.getElementById('contacts-list');
    
    if (contacts.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">No hay contactos registrados</p>';
        return;
    }
    
    container.innerHTML = contacts.map(contact => `
        <div class="card">
            <div class="card-header">
                <h3>
                    <i class="fas fa-${contact.type === 'customer' ? 'user' : 'store'}"></i>
                    ${contact.first_name} ${contact.last_name || ''}
                </h3>
                <span class="badge badge-${contact.type === 'customer' ? 'primary' : 'success'}">
                    ${contact.type === 'customer' ? 'Cliente' : 'Proveedor'}
                </span>
            </div>
            <div class="card-body">
                ${contact.company ? `<p><strong>Empresa:</strong> ${contact.company}</p>` : ''}
                ${contact.email ? `<p><strong>Email:</strong> ${contact.email}</p>` : ''}
                ${contact.phone ? `<p><strong>Teléfono:</strong> ${contact.phone}</p>` : ''}
                ${contact.mobile ? `<p><strong>Móvil:</strong> ${contact.mobile}</p>` : ''}
                ${contact.address ? `<p><strong>Dirección:</strong> ${contact.address}</p>` : ''}
                ${contact.city ? `<p><strong>Ciudad:</strong> ${contact.city}</p>` : ''}
                ${contact.postal_code ? `<p><strong>CP:</strong> ${contact.postal_code}</p>` : ''}
                <div class="card-actions">
                    <button class="btn btn-sm" onclick="editContact(${contact.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteContact(${contact.id})">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="generateShippingLabel(${contact.id})">
                        <i class="fas fa-tag"></i> Etiqueta
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="selectContactForLabel(${contact.id})" title="Seleccionar para etiqueta">
                        <i class="fas fa-tag"></i>
                    </button>
                    ${contact.qr_code ? `
                        <button class="btn btn-sm" onclick="viewContactQR(${contact.id})">
                            <i class="fas fa-qrcode"></i> Ver QR
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

async function generateShippingLabel(contactId) {
    try {
        showToast('Generando etiqueta...', 'info');
        const blob = await api.getShippingLabel(contactId);
        
        // Descargar la etiqueta
        api.downloadBlob(blob, `etiqueta-contacto-${contactId}.pdf`);
        
        showToast('Etiqueta generada correctamente', 'success');
    } catch (error) {
        console.error('Error generando etiqueta:', error);
        showToast('Error al generar la etiqueta', 'error');
    }
}

// ========================================
// ETIQUETAS Y CÓDIGOS QR DE CONTACTOS
// ========================================

let selectedContactForLabel = null;

function initContactLabelsSection() {
    // Event listeners
    document.getElementById('generate-contact-label-btn').addEventListener('click', generateContactLabel);
    document.getElementById('download-contact-label-btn').addEventListener('click', downloadContactLabel);
    document.getElementById('edit-contact-label-btn').addEventListener('click', editContactLabel);
    document.getElementById('save-contact-template-btn').addEventListener('click', saveContactTemplate);
    document.getElementById('cancel-contact-edit-btn').addEventListener('click', cancelContactEdit);
    
    // Event listeners para las medidas de la etiqueta
    document.getElementById('contact-label-width').addEventListener('input', updateContactLabelContainerSize);
    document.getElementById('contact-label-height').addEventListener('input', updateContactLabelContainerSize);
    
    // Cargar plantillas existentes
    loadContactLabelTemplates();
}

function updateContactLabelContainerSize() {
    const width = document.getElementById('contact-label-width').value;
    const height = document.getElementById('contact-label-height').value;
    const labelContent = document.getElementById('contact-label-content');
    
    if (width && height) {
        // Convertir mm a píxeles (aproximadamente 3.78px por mm)
        const widthPx = width * 3.78;
        const heightPx = height * 3.78;
        
        labelContent.style.width = widthPx + 'px';
        labelContent.style.height = heightPx + 'px';
        labelContent.style.overflow = 'hidden';
        labelContent.style.position = 'relative';
    }
}

function selectContactForLabel(contactId) {
    selectedContactForLabel = contacts.find(c => c.id == contactId);
    if (selectedContactForLabel) {
        const display = document.getElementById('selected-contact-display');
        const name = `${selectedContactForLabel.first_name} ${selectedContactForLabel.last_name || ''}`.trim();
        const type = selectedContactForLabel.type === 'customer' ? 'Cliente' : 'Proveedor';
        display.innerHTML = `<strong>${name}</strong> (${type})`;
        showToast('Contacto seleccionado para etiqueta', 'success');
    }
}

async function generateContactLabel() {
    if (!selectedContactForLabel) {
        showToast('Selecciona un contacto primero haciendo clic en el botón de etiqueta', 'error');
        return;
    }
    
    try {
        // Generar etiqueta con QR y datos del contacto
        const contact = selectedContactForLabel;
        
        const qrData = await api.getContactQRCode(contact.id);
        
        const labelHTML = `
            <div id="contact-label-container" style="border: 2px solid #333; padding: 20px; background: white; color: black; display: inline-block; text-align: center; position: relative;">
                <h3 style="margin: 0 0 10px 0; font-size: 18px;">${contact.first_name} ${contact.last_name || ''}</h3>
                ${contact.company ? `<p style="margin: 5px 0; font-size: 14px;"><strong>Empresa:</strong> ${contact.company}</p>` : ''}
                <p style="margin: 5px 0; font-size: 14px;"><strong>Tipo:</strong> ${contact.type === 'customer' ? 'Cliente' : 'Proveedor'}</p>
                <img src="${qrData.qr_code}" alt="Código QR" style="max-width: 200px; margin: 15px 0;">
                ${contact.email ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Email:</strong> ${contact.email}</p>` : ''}
                ${contact.phone ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Teléfono:</strong> ${contact.phone}</p>` : ''}
                ${contact.mobile ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Móvil:</strong> ${contact.mobile}</p>` : ''}
                ${contact.address ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Dirección:</strong> ${contact.address}</p>` : ''}
                ${contact.city ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Ciudad:</strong> ${contact.city}</p>` : ''}
                ${contact.postal_code ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Código Postal:</strong> ${contact.postal_code}</p>` : ''}
                ${contact.country ? `<p style="margin: 5px 0; font-size: 12px;"><strong>País:</strong> ${contact.country}</p>` : ''}
                ${contact.notes ? `<p style="margin: 5px 0; font-size: 12px;"><strong>Notas:</strong> ${contact.notes}</p>` : ''}
                <div class="resize-handle" style="position: absolute; bottom: 0; right: 0; width: 20px; height: 20px; background: #007bff; cursor: se-resize; border: 2px solid white; border-radius: 3px;"></div>
            </div>
        `;
        
        document.getElementById('contact-label-content').innerHTML = labelHTML;
        document.getElementById('contact-label-preview').style.display = 'block';
        document.getElementById('download-contact-label-btn').style.display = 'inline-block';
        document.getElementById('edit-contact-label-btn').style.display = 'inline-block';
        
        // Establecer medidas por defecto si no están establecidas
        const widthInput = document.getElementById('contact-label-width');
        const heightInput = document.getElementById('contact-label-height');
        if (!widthInput.value) widthInput.value = 50; // 50mm por defecto
        if (!heightInput.value) heightInput.value = 30; // 30mm por defecto
        
        // Añadir funcionalidad de redimensionamiento
        setupContactResizeHandle();
        
        showToast('Etiqueta generada exitosamente', 'success');
    } catch (error) {
        showToast('Error al generar etiqueta: ' + error.message, 'error');
    }
}

function setupContactResizeHandle() {
    const resizeHandle = document.querySelector('.resize-handle');
    const labelContainer = document.getElementById('contact-label-container');
    
    if (!resizeHandle || !labelContainer) return;
    
    let startX, startY, startWidth, startHeight;
    let isResizing = false;
    
    resizeHandle.addEventListener('mousedown', startResize);
    resizeHandle.addEventListener('touchstart', startResize, { passive: false });
    
    function startResize(e) {
        e.preventDefault();
        e.stopPropagation();
        isResizing = true;
        
        const rect = labelContainer.getBoundingClientRect();
        startWidth = rect.width;
        startHeight = rect.height;
        
        if (e.type === 'touchstart') {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        } else {
            startX = e.clientX;
            startY = e.clientY;
        }
        
        document.addEventListener('mousemove', resize);
        document.addEventListener('touchmove', resize, { passive: false });
        document.addEventListener('mouseup', stopResize);
        document.addEventListener('touchend', stopResize);
    }
    
    function resize(e) {
        if (!isResizing) return;
        
        e.preventDefault();
        
        let currentX, currentY;
        
        if (e.type === 'touchmove') {
            currentX = e.touches[0].clientX;
            currentY = e.touches[0].clientY;
        } else {
            currentX = e.clientX;
            currentY = e.clientY;
        }
        
        const deltaX = currentX - startX;
        const deltaY = currentY - startY;
        
        const newWidth = Math.max(50, startWidth + deltaX);
        const newHeight = Math.max(50, startHeight + deltaY);
        
        labelContainer.style.width = newWidth + 'px';
        labelContainer.style.height = newHeight + 'px';
        
        // Actualizar los campos de medidas (convertir px a mm)
        const widthMm = Math.round(newWidth / 3.78);
        const heightMm = Math.round(newHeight / 3.78);
        
        document.getElementById('contact-label-width').value = widthMm;
        document.getElementById('contact-label-height').value = heightMm;
    }
    
    function stopResize() {
        isResizing = false;
        document.removeEventListener('mousemove', resize);
        document.removeEventListener('touchmove', resize);
        document.removeEventListener('mouseup', stopResize);
        document.removeEventListener('touchend', stopResize);
    }
}

async function downloadContactLabel() {
    try {
        // Preguntar al usuario el formato de descarga
        const format = prompt('¿En qué formato desea descargar la etiqueta?\n1: PNG (imagen)\n2: PDF\n\nIngrese 1 o 2:', '1');
        
        if (format !== '1' && format !== '2') {
            showToast('Descarga cancelada', 'info');
            return;
        }
        
        const labelElement = document.getElementById('contact-label-content');
        const canvas = await html2canvas(labelElement, {
            backgroundColor: '#ffffff',
            scale: 2 // Mejorar la calidad
        });
        
        if (format === '1') {
            // Descargar como PNG
            canvas.toBlob(function(blob) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `etiqueta-contacto-${Date.now()}.png`;
                a.click();
                URL.revokeObjectURL(url);
            }, 'image/png');
        } else {
            // Descargar como PDF
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
                unit: 'mm',
                format: [canvas.width * 0.264583, canvas.height * 0.264583] // Convertir px a mm
            });
            
            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width * 0.264583, canvas.height * 0.264583);
            pdf.save(`etiqueta-contacto-${Date.now()}.pdf`);
        }
        
        showToast('Etiqueta descargada exitosamente', 'success');
    } catch (error) {
        console.error('Error descargando etiqueta:', error);
        showToast('Error al descargar la etiqueta', 'error');
    }
}

function editContactLabel() {
    document.getElementById('contact-label-editor').style.display = 'block';
    setupContactLabelEditor();
}

function setupContactLabelEditor() {
    const labelContent = document.getElementById('contact-label-content');
    const elementsControls = document.getElementById('contact-label-elements-controls');
    
    // Limpiar controles anteriores
    elementsControls.innerHTML = '';
    
    // Obtener todos los elementos de la etiqueta
    const elements = labelContent.querySelectorAll('h3, p, img');
    
    elements.forEach((element, index) => {
        const elementId = `contact-label-element-${index}`;
        element.id = elementId;
        
        // Configurar el elemento para ser arrastrable (sin cambiar position aún)
        element.style.cursor = 'move';
        element.style.userSelect = 'none';
        
        // Hacer el elemento arrastrable
        makeElementDraggable(element);
        
        // Crear controles para el elemento (compactados)
        const controlHTML = `
            <div class="element-control" style="margin-bottom: 10px; border: 1px solid var(--border); border-radius: 4px;">
                <div class="control-header" style="padding: 10px; background: var(--bg-hover); cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="toggleElementControls('${elementId}')">
                    <span><strong>Elemento ${index + 1}:</strong> ${element.tagName === 'IMG' ? 'Código QR' : element.textContent.substring(0, 30) + '...'}</span>
                    <i class="fas fa-chevron-down" id="icon-${elementId}"></i>
                </div>
                <div class="control-body" id="controls-${elementId}" style="display: none; padding: 10px;">
                    <div class="form-group">
                        <label>
                            <input type="checkbox" id="include-${elementId}" checked> Incluir en etiqueta
                        </label>
                    </div>
                    <div class="form-group">
                        <label>Tamaño:</label>
                        <input type="range" min="10" max="50" value="${parseInt(element.style.fontSize) || 16}" 
                               onchange="updateElementSize('${elementId}', this.value)" 
                               style="width: 100%;">
                    </div>
                    <div class="form-group">
                        <label>Posición X:</label>
                        <input type="range" min="0" max="100" value="${parseInt(element.style.left) || 50}" 
                               onchange="updateElementPosition('${elementId}', 'left', this.value)" 
                               style="width: 100%;">
                    </div>
                    <div class="form-group">
                        <label>Posición Y:</label>
                        <input type="range" min="0" max="100" value="${parseInt(element.style.top) || 50}" 
                               onchange="updateElementPosition('${elementId}', 'top', this.value)" 
                               style="width: 100%;">
                    </div>
                </div>
            </div>
        `;
        
        elementsControls.innerHTML += controlHTML;
        
        // Event listener para el checkbox (usando setTimeout para asegurar que el elemento existe)
        setTimeout(() => {
            const checkbox = document.getElementById(`include-${elementId}`);
            if (checkbox) {
                checkbox.addEventListener('change', function() {
                    element.style.display = this.checked ? 'block' : 'none';
                });
            }
        }, 0);
    });
    
    // Añadir campo de texto personalizado
    addContactCustomTextElement();
}

function addContactCustomTextElement() {
    const labelContainer = document.getElementById('contact-label-container');
    const customTextHTML = `
        <p id="contact-custom-text-element" contenteditable="true" style="margin: 10px 0 0 0; font-size: 12px; border: 1px dashed #ccc; padding: 5px; cursor: move; color: black; text-align: center; width: 100%; box-sizing: border-box;">Texto personalizado (haz clic para editar)</p>
    `;
    
    labelContainer.insertAdjacentHTML('beforeend', customTextHTML);
    
    // Configurar el elemento personalizado como arrastrable
    const customTextElement = document.getElementById('contact-custom-text-element');
    customTextElement.style.cursor = 'move';
    customTextElement.style.userSelect = 'none';
    makeElementDraggable(customTextElement);
    
    // Añadir controles para el elemento personalizado (compactados)
    const elementsControls = document.getElementById('contact-label-elements-controls');
    const customTextControlHTML = `
        <div class="element-control" style="margin-bottom: 10px; border: 1px solid var(--border); border-radius: 4px;">
            <div class="control-header" style="padding: 10px; background: var(--bg-hover); cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="toggleElementControls('contact-custom-text-element')">
                <span><strong>Texto personalizado:</strong> <span id="contact-custom-text-preview">Texto personalizado</span></span>
                <i class="fas fa-chevron-down" id="icon-contact-custom-text-element"></i>
            </div>
            <div class="control-body" id="controls-contact-custom-text-element" style="display: none; padding: 10px;">
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="include-contact-custom-text" checked> Incluir en etiqueta
                    </label>
                </div>
                <div class="form-group">
                    <label>Editar texto:</label>
                    <input type="text" id="contact-custom-text-input" class="form-control" placeholder="Escribe aquí tu texto personalizado...">
                </div>
                <div class="form-group">
                    <label>Tamaño:</label>
                    <input type="range" min="10" max="50" value="12" 
                           onchange="updateElementSize('contact-custom-text-element', this.value)" 
                           style="width: 100%;">
                </div>
                <div class="form-group">
                    <label>Posición X:</label>
                    <input type="range" min="0" max="100" value="50" 
                           onchange="updateElementPosition('contact-custom-text-element', 'left', this.value)" 
                           style="width: 100%;">
                </div>
                <div class="form-group">
                    <label>Posición Y:</label>
                    <input type="range" min="0" max="100" value="50" 
                           onchange="updateElementPosition('contact-custom-text-element', 'top', this.value)" 
                           style="width: 100%;">
                </div>
            </div>
        </div>
    `;
    
    elementsControls.insertAdjacentHTML('beforeend', customTextControlHTML);
    
    // Event listeners para el elemento personalizado
    const customTextInput = document.getElementById('contact-custom-text-input');
    const customTextPreview = document.getElementById('contact-custom-text-preview');
    const includeCustomTextCheckbox = document.getElementById('include-contact-custom-text');
    
    customTextInput.addEventListener('input', function() {
        customTextElement.textContent = this.value || 'Texto personalizado (haz clic para editar)';
        customTextPreview.textContent = this.value || 'Texto personalizado';
    });
    
    includeCustomTextCheckbox.addEventListener('change', function() {
        customTextElement.style.display = this.checked ? 'block' : 'none';
    });
}

async function saveContactTemplate() {
    const templateName = document.getElementById('contact-template-name').value.trim();
    
    if (!templateName) {
        showToast('Ingresa un nombre para la plantilla', 'error');
        return;
    }
    
    try {
        // Guardar la plantilla en la base de datos
        const labelContent = document.getElementById('contact-label-content').innerHTML;
        
        // Guardar también la configuración de los checkboxes (incluir/excluir campos)
        const includeSettings = {};
        const checkboxes = document.querySelectorAll('[id^="include-contact-label-element-"]');
        checkboxes.forEach(checkbox => {
            includeSettings[checkbox.id] = checkbox.checked;
        });
        
        // Guardar las medidas de la etiqueta
        const labelWidth = document.getElementById('contact-label-width').value;
        const labelHeight = document.getElementById('contact-label-height').value;
        
        // Combinar el contenido HTML con la configuración de inclusión y medidas
        const templateData = JSON.stringify({
            html: labelContent,
            includeSettings: includeSettings,
            width: labelWidth,
            height: labelHeight
        });
        
        await api.saveLabelTemplate(templateName, templateData);
        
        showToast('Plantilla guardada exitosamente', 'success');
        loadContactLabelTemplates();
        cancelContactEdit();
    } catch (error) {
        showToast('Error al guardar plantilla: ' + error.message, 'error');
    }
}

function cancelContactEdit() {
    document.getElementById('contact-label-editor').style.display = 'none';
    document.getElementById('contact-template-name').value = '';
}

async function loadContactLabelTemplates() {
    try {
        const templates = await api.getLabelTemplates();
        const select = document.getElementById('contact-label-template-select');
        
        select.innerHTML = '<option value="">Sin plantilla (predeterminada)</option>' +
            templates.map(template => `<option value="${template.id}">${template.name}</option>`).join('');
        
        // Event listener para cuando se selecciona una plantilla
        select.addEventListener('change', function() {
            if (this.value) {
                const template = templates.find(t => t.id == this.value);
                if (template) {
                    applyContactTemplate(template);
                }
            }
        });
    } catch (error) {
        console.error('Error cargando plantillas:', error);
    }
}

function applyContactTemplate(template) {
    try {
        // Parsear los datos de la plantilla
        const templateData = JSON.parse(template.content);
        
        // Aplicar el HTML
        document.getElementById('contact-label-content').innerHTML = templateData.html;
        
        // Aplicar la configuración de inclusión/exclusión
        const includeSettings = templateData.includeSettings || {};
        
        // Aplicar las medidas de la etiqueta
        if (templateData.width) {
            document.getElementById('contact-label-width').value = templateData.width;
        }
        if (templateData.height) {
            document.getElementById('contact-label-height').value = templateData.height;
        }
        
        // Reconfigurar el editor con la nueva plantilla
        setupContactLabelEditor();
        
        // Aplicar la configuración de inclusión
        Object.keys(includeSettings).forEach(checkboxId => {
            const checkbox = document.getElementById(checkboxId);
            if (checkbox) {
                checkbox.checked = includeSettings[checkboxId];
                checkbox.dispatchEvent(new Event('change'));
            }
        });
        
        showToast('Plantilla cargada exitosamente', 'success');
    } catch (error) {
        console.error('Error aplicando plantilla:', error);
        showToast('Error al cargar la plantilla', 'error');
    }
}

async function generateBatchLabels() {
    try {
        const contacts = await api.getContacts();
        
        if (contacts.length === 0) {
            showToast('No hay contactos para generar etiquetas', 'warning');
            return;
        }
        
        // Crear modal para seleccionar contactos
        const modalBody = `
            <form id="batch-labels-form">
                <div class="form-group">
                    <label>Seleccionar contactos para generar etiquetas:</label>
                    <div id="batch-contacts-list" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--border); border-radius: 4px; padding: 10px;">
                        ${contacts.map(contact => `
                            <div style="margin-bottom: 8px;">
                                <label style="display: flex; align-items: center; cursor: pointer;">
                                    <input type="checkbox" class="batch-contact-checkbox" value="${contact.id}" style="margin-right: 8px;">
                                    <span>${contact.first_name} ${contact.last_name || ''} ${contact.company ? `(${contact.company})` : ''}</span>
                                </label>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Generar Etiquetas</button>
                </div>
            </form>
        `;
        
        showModal('Generar Etiquetas en Lote', modalBody);
        
        document.getElementById('batch-labels-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const checkboxes = document.querySelectorAll('.batch-contact-checkbox:checked');
            const contactIds = Array.from(checkboxes).map(cb => parseInt(cb.value));
            
            if (contactIds.length === 0) {
                showToast('Selecciona al menos un contacto', 'warning');
                return;
            }
            
            try {
                showToast('Generando etiquetas en lote...', 'info');
                const blob = await api.getShippingLabelBatch(contactIds);
                
                // Descargar el PDF
                api.downloadBlob(blob, `etiquetas-lote-${Date.now()}.pdf`);
                
                showToast('Etiquetas generadas correctamente', 'success');
                closeModal();
            } catch (error) {
                console.error('Error generando etiquetas en lote:', error);
                showToast('Error al generar las etiquetas', 'error');
            }
        });
    } catch (error) {
        console.error('Error cargando contactos:', error);
        showToast('Error al cargar los contactos', 'error');
    }
}

function showSaleModal() {
    const modalBody = `
        <form id="sale-form">
            <div class="form-group">
                <label>Artículo *</label>
                <select name="item_id" required>
                    <option value="">Seleccionar artículo</option>
                    ${items.map(item => 
                        `<option value="${item.id}">${item.name} (Stock: ${item.quantity})</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Cantidad *</label>
                <input type="number" name="quantity" min="1" value="1" required>
            </div>
            <div class="form-group">
                <label>Precio Unitario *</label>
                <input type="number" name="unit_price" step="0.01" min="0" required>
            </div>
            <div class="form-group">
                <label>Comprador</label>
                <input type="text" name="buyer_name">
            </div>
            <div class="form-group">
                <label>Email del Comprador</label>
                <input type="email" name="buyer_email">
            </div>
            <div class="form-group">
                <label>Teléfono</label>
                <input type="text" name="buyer_phone">
            </div>
            <div class="form-group">
                <label>Fecha de Venta</label>
                <input type="date" name="sale_date" value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label>Plataforma</label>
                <input type="text" name="platform" placeholder="Amazon, eBay, Tienda física...">
            </div>
            <div class="form-group">
                <label>Método de Pago</label>
                <select name="payment_method">
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                    <option value="paypal">PayPal</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notas</label>
                <textarea name="notes" rows="3"></textarea>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Registrar Venta</button>
            </div>
        </form>
    `;
    
    showModal('Nueva Venta', modalBody);
    
    document.getElementById('sale-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveSale(e.target);
    });
}

async function saveSale(form) {
    const formData = new FormData(form);
    const sale = Object.fromEntries(formData);
    
    sale.quantity = parseInt(sale.quantity);
    sale.unit_price = parseFloat(sale.unit_price);
    
    try {
        await api.createSale(sale);
        showToast('Venta registrada exitosamente', 'success');
        closeModal();
        loadSales();
        loadItems();
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// MODAL DE COMPRA
// ========================================

function showPurchaseModal() {
    const modalBody = `
        <form id="purchase-form">
            <div class="form-group">
                <label>Artículo *</label>
                <select name="item_id" required>
                    <option value="">Seleccionar artículo</option>
                    ${items.map(item => 
                        `<option value="${item.id}">${item.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Cantidad *</label>
                <input type="number" name="quantity" min="1" value="1" required>
            </div>
            <div class="form-group">
                <label>Precio Unitario *</label>
                <input type="number" name="unit_price" step="0.01" min="0" required>
            </div>
            <div class="form-group">
                <label>Vendedor</label>
                <input type="text" name="vendor_name">
            </div>
            <div class="form-group">
                <label>Email del Vendedor</label>
                <input type="email" name="vendor_email">
            </div>
            <div class="form-group">
                <label>Teléfono</label>
                <input type="text" name="vendor_phone">
            </div>
            <div class="form-group">
                <label>Fecha de Compra</label>
                <input type="date" name="purchase_date" value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label>Plataforma</label>
                <input type="text" name="platform" placeholder="Amazon, eBay, Proveedor mayorista...">
            </div>
            <div class="form-group">
                <label>Método de Pago</label>
                <select name="payment_method">
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                    <option value="paypal">PayPal</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notas</label>
                <textarea name="notes" rows="3"></textarea>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Registrar Compra</button>
            </div>
        </form>
    `;
    
    showModal('Nueva Compra', modalBody);
    
    document.getElementById('purchase-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await savePurchase(e.target);
    });
}

async function savePurchase(form) {
    const formData = new FormData(form);
    const purchase = Object.fromEntries(formData);
    
    purchase.quantity = parseInt(purchase.quantity);
    purchase.unit_price = parseFloat(purchase.unit_price);
    
    try {
        await api.createPurchase(purchase);
        showToast('Compra registrada exitosamente', 'success');
        closeModal();
        loadPurchases();
        loadItems();
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// MODAL DE CONTACTO
// ========================================

function showContactModal(contact = null) {
    const isEdit = contact !== null;
    const modalBody = `
        <form id="contact-form">
            <div class="form-group">
                <label>Tipo *</label>
                <select name="type" required>
                    <option value="customer" ${contact?.type === 'customer' ? 'selected' : ''}>Cliente</option>
                    <option value="vendor" ${contact?.type === 'vendor' ? 'selected' : ''}>Proveedor</option>
                </select>
            </div>
            <div class="form-group">
                <label>Nombre *</label>
                <input type="text" name="first_name" value="${contact?.first_name || ''}" required>
            </div>
            <div class="form-group">
                <label>Apellidos</label>
                <input type="text" name="last_name" value="${contact?.last_name || ''}">
            </div>
            <div class="form-group">
                <label>Empresa</label>
                <input type="text" name="company" value="${contact?.company || ''}">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" value="${contact?.email || ''}">
            </div>
            <div class="form-group">
                <label>Teléfono</label>
                <input type="text" name="phone" value="${contact?.phone || ''}">
            </div>
            <div class="form-group">
                <label>Móvil</label>
                <input type="text" name="mobile" value="${contact?.mobile || ''}">
            </div>
            <div class="form-group">
                <label>Dirección</label>
                <input type="text" name="address" value="${contact?.address || ''}">
            </div>
            <div class="form-group">
                <label>Ciudad</label>
                <input type="text" name="city" value="${contact?.city || ''}">
            </div>
            <div class="form-group">
                <label>Provincia</label>
                <input type="text" name="province" value="${contact?.province || ''}">
            </div>
            <div class="form-group">
                <label>Código Postal</label>
                <input type="text" name="postal_code" value="${contact?.postal_code || ''}">
            </div>
            <div class="form-group">
                <label>País</label>
                <input type="text" name="country" value="${contact?.country || 'España'}">
            </div>
            <div class="form-group">
                <label>Notas</label>
                <textarea name="notes" rows="3">${contact?.notes || ''}</textarea>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar Cambios' : 'Crear Contacto'}</button>
            </div>
        </form>
    `;
    
    showModal(isEdit ? 'Editar Contacto' : 'Nuevo Contacto', modalBody);
    
    document.getElementById('contact-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const contactData = Object.fromEntries(formData);
        
        try {
            if (isEdit) {
                await api.updateContact(contact.id, contactData);
                showToast('Contacto actualizado exitosamente', 'success');
            } else {
                await api.createContact(contactData);
                showToast('Contacto creado exitosamente', 'success');
            }
            closeModal();
            loadContacts();
        } catch (error) {
            showToast(error.message, 'error');
        }
    });
}

async function editContact(id) {
    try {
        const contact = await api.getContact(id);
        showContactModal(contact);
    } catch (error) {
        showToast('Error al cargar contacto', 'error');
    }
}

async function deleteContact(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este contacto?')) {
        return;
    }
    
    try {
        await api.deleteContact(id);
        showToast('Contacto eliminado exitosamente', 'success');
        loadContacts();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function viewContactQR(id) {
    try {
        const contact = contacts.find(c => c.id === id);
        if (contact && contact.qr_code) {
            showModal('Código QR del Contacto', `
                <div style="text-align: center; padding: 20px;">
                    <h3>${contact.first_name} ${contact.last_name || ''}</h3>
                    ${contact.company ? `<p>${contact.company}</p>` : ''}
                    <img src="${contact.qr_code}" alt="QR Code" style="max-width: 300px; margin: 20px 0;">
                    <div class="form-actions">
                        <button class="btn btn-primary" onclick="downloadQR('${contact.qr_code}', 'contacto_${contact.id}.png')">
                            <i class="fas fa-download"></i> Descargar QR
                        </button>
                    </div>
                </div>
            `);
        }
    } catch (error) {
        showToast('Error al mostrar QR', 'error');
    }
}

// ========================================
// PARTE 10: GESTIÓN DE CATEGORÍAS
// ========================================

async function loadCategoriesList() {
    try {
        const cats = await api.getCategories();
        displayCategoriesList(cats);
    } catch (error) {
        showToast('Error al cargar categorías', 'error');
    }
}

function displayCategoriesList(cats) {
    const container = document.getElementById('categories-list');
    
    if (cats.length === 0) {
        container.innerHTML = '<p class="text-muted">No hay categorías</p>';
        return;
    }
    
    container.innerHTML = cats.map(cat => `
        <div class="grid-card">
            <div class="grid-card-header">
                <div class="grid-card-title" style="color: ${cat.color}">
                    <i class="fas fa-tag"></i> ${cat.name}
                </div>
                <div class="grid-card-actions">
                    <button class="btn btn-sm btn-primary" onclick="editCategory(${cat.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCategory(${cat.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="grid-card-body">
                <p>${cat.description || 'Sin descripción'}</p>
            </div>
            <div class="grid-card-footer">
                <span class="badge badge-primary">${cat.item_count || 0} artículos</span>
            </div>
        </div>
    `).join('');
}

function showCategoryModal(categoryId = null) {
    const category = categoryId ? categories.find(c => c.id === categoryId) : null;
    const title = categoryId ? 'Editar Categoría' : 'Nueva Categoría';
    
    const modalBody = `
        <form id="category-form">
            <div class="form-group">
                <label>Nombre *</label>
                <input type="text" name="name" value="${category?.name || ''}" required>
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <textarea name="description" rows="3">${category?.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Color</label>
                <input type="color" name="color" value="${category?.color || '#3B82F6'}">
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
        </form>
    `;
    
    showModal(title, modalBody);
    
    document.getElementById('category-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveCategory(categoryId, e.target);
    });
}

async function saveCategory(categoryId, form) {
    const formData = new FormData(form);
    const category = Object.fromEntries(formData);
    
    try {
        if (categoryId) {
            await api.updateCategory(categoryId, category);
            showToast('Categoría actualizada', 'success');
        } else {
            await api.createCategory(category);
            showToast('Categoría creada', 'success');
        }
        
        closeModal();
        loadCategories();
        loadCategoriesList();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function editCategory(id) {
    showCategoryModal(id);
}

async function deleteCategory(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta categoría?')) {
        return;
    }
    
    try {
        await api.deleteCategory(id);
        showToast('Categoría eliminada', 'success');
        loadCategories();
        loadCategoriesList();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// PARTE 11: GESTIÓN DE UBICACIONES
// ========================================

async function loadLocationsList() {
    try {
        const locs = await api.getLocations();
        displayLocationsList(locs);
    } catch (error) {
        showToast('Error al cargar ubicaciones', 'error');
    }
}

function displayLocationsList(locs) {
    const container = document.getElementById('locations-list');
    
    if (locs.length === 0) {
        container.innerHTML = '<p class="text-muted">No hay ubicaciones</p>';
        return;
    }
    
    container.innerHTML = locs.map(loc => `
        <div class="grid-card">
            <div class="grid-card-header">
                <div class="grid-card-title">
                    <i class="fas fa-map-marker-alt"></i> ${loc.name}
                </div>
                <div class="grid-card-actions">
                    <button class="btn btn-sm btn-info" onclick="viewLocationQR(${loc.id})" title="Ver código QR">
                        <i class="fas fa-qrcode"></i>
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="editLocation(${loc.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteLocation(${loc.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="grid-card-body">
                <p>${loc.description || 'Sin descripción'}</p>
            </div>
            <div class="grid-card-footer">
                <span class="badge badge-success">${loc.item_count || 0} artículos</span>
            </div>
        </div>
    `).join('');
}

function showLocationModal(locationId = null) {
    const location = locationId ? locations.find(l => l.id === locationId) : null;
    const title = locationId ? 'Editar Ubicación' : 'Nueva Ubicación';
    
    const modalBody = `
        <form id="location-form">
            <div class="form-group">
                <label>Nombre *</label>
                <input type="text" name="name" value="${location?.name || ''}" required>
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <textarea name="description" rows="3">${location?.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label>Ubicación Padre</label>
                <select name="parent_id">
                    <option value="">Ninguna (ubicación raíz)</option>
                    ${locations
                        .filter(l => l.id !== locationId)
                        .map(loc => 
                            `<option value="${loc.id}" ${location?.parent_id == loc.id ? 'selected' : ''}>${loc.name}</option>`
                        ).join('')}
                </select>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                <button type="submit" class="btn btn-primary">Guardar</button>
            </div>
        </form>
    `;
    
    showModal(title, modalBody);
    
    document.getElementById('location-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveLocation(locationId, e.target);
    });
}

async function saveLocation(locationId, form) {
    const formData = new FormData(form);
    const location = Object.fromEntries(formData);
    
    try {
        if (locationId) {
            await api.updateLocation(locationId, location);
            showToast('Ubicación actualizada', 'success');
        } else {
            await api.createLocation(location);
            showToast('Ubicación creada', 'success');
        }
        
        closeModal();
        loadLocations();
        loadLocationsList();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function editLocation(id) {
    showLocationModal(id);
}

async function deleteLocation(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta ubicación?')) {
        return;
    }
    
    try {
        await api.deleteLocation(id);
        showToast('Ubicación eliminada', 'success');
        loadLocations();
        loadLocationsList();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function viewLocationQR(locationId) {
    try {
        const location = locations.find(l => l.id === locationId);
        if (!location) {
            showToast('Ubicación no encontrada', 'error');
            return;
        }
        
        let qrData = null;
        try {
            qrData = await api.getLocationQR(locationId);
        } catch (error) {
            // No tiene QR aún, generar uno
        }
        
        let modalBody = `
            <div class="location-qr-management">
                <div class="qr-section">
                    <h4><i class="fas fa-map-marker-alt"></i> Ubicación: ${location.name}</h4>
                    ${qrData && qrData.qr_code ? `
                        <div class="qr-display" style="text-align: center; margin: 20px 0;">
                            <img src="${qrData.qr_code}" alt="Código QR de la ubicación" style="max-width: 300px; border: 1px solid #ddd; padding: 10px;">
                            <div class="qr-actions" style="margin-top: 15px;">
                                <button class="btn btn-primary" onclick="downloadLocationQR('${qrData.qr_code}', '${location.name.replace(/'/g, "\\'")}')">
                                    <i class="fas fa-download"></i> Descargar QR
                                </button>
                                <button class="btn btn-danger" onclick="deleteLocationQR(${locationId})" style="margin-left: 10px;">
                                    <i class="fas fa-trash"></i> Eliminar QR
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="no-qr" style="text-align: center; margin: 20px 0;">
                            <p>Esta ubicación no tiene código QR generado.</p>
                            <button class="btn btn-primary" onclick="generateLocationQR(${locationId})">
                                <i class="fas fa-qrcode"></i> Generar Código QR
                            </button>
                        </div>
                    `}
                </div>
                <div class="qr-info">
                    <h5><i class="fas fa-info-circle"></i> Información</h5>
                    <p>El código QR contiene la información básica de la ubicación. Puede ser útil para:</p>
                    <ul>
                        <li>Identificación rápida de ubicaciones</li>
                        <li>Inventario con escaneo</li>
                        <li>Gestión de espacio</li>
                    </ul>
                </div>
            </div>
        `;
        
        showModal('Código QR de Ubicación', modalBody);
        
    } catch (error) {
        showToast('Error al cargar información de la ubicación', 'error');
    }
}

async function generateLocationQR(locationId) {
    try {
        showToast('Generando código QR...', 'info');
        
        const response = await fetch(`/api/locations/${locationId}/generate-qr`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            showToast('Código QR generado exitosamente', 'success');
            viewLocationQR(locationId); // Recargar el modal para mostrar el QR
        } else {
            const error = await response.json();
            showToast(error.error || 'Error al generar código QR', 'error');
        }
        
    } catch (error) {
        showToast('Error al generar código QR', 'error');
    }
}

async function deleteLocationQR(locationId) {
    if (!confirm('¿Estás seguro de que quieres eliminar el código QR de esta ubicación?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/locations/${locationId}/qr`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showToast('Código QR eliminado', 'success');
            viewLocationQR(locationId); // Recargar el modal
        } else {
            const error = await response.json();
            showToast(error.error || 'Error al eliminar código QR', 'error');
        }
        
    } catch (error) {
        showToast('Error al eliminar código QR', 'error');
    }
}

function downloadLocationQR(qrData, locationName) {
    const link = document.createElement('a');
    link.href = qrData;
    link.download = `qr_ubicacion_${locationName.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    link.click();
}

// ========================================
// PARTE 12: ESCÁNER QR
// ========================================

// Escáner QR mejorado (v1.4.0): decodificación real con jsQR
let qrStream = null;          // Stream activo de la cámara
let qrScanRAF = null;         // requestAnimationFrame del bucle de escaneo
let lastScannedCode = null;   // Último código detectado (para debounce)
let lastScanTime = 0;         // Timestamp del último escaneo

function startQRScanner() {
    const video = document.getElementById('qr-video');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showQRCameraError('Tu navegador no permite acceder a la cámara. Usa la entrada manual.');
        return;
    }

    updateQRCameraToggle(true);

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
            qrStream = stream;
            video.srcObject = stream;
            return video.play();
        })
        .then(() => {
            const wrapper = document.getElementById('qr-video-wrapper');
            if (wrapper) wrapper.classList.remove('qr-camera-off');
            setQRScanStatus('scanning');
            scanQRFrame();
        })
        .catch(err => {
            console.error('Error accessing camera:', err);
            showQRCameraError('No se pudo acceder a la cámara. Usa la entrada manual.');
        });
}

function stopQRScanner() {
    if (qrScanRAF) {
        cancelAnimationFrame(qrScanRAF);
        qrScanRAF = null;
    }
    if (qrStream) {
        qrStream.getTracks().forEach(track => track.stop());
        qrStream = null;
    }
    updateQRCameraToggle(false);
    const status = document.getElementById('qr-scan-status');
    if (status) status.style.display = 'none';
}

// Bucle de decodificación: dibuja el vídeo en un canvas y busca códigos con jsQR
function scanQRFrame() {
    if (!qrStream) return;

    const video = document.getElementById('qr-video');
    const canvas = document.getElementById('qr-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
        // Reducir resolución para rendimiento (los QR se leen bien a 640px de ancho)
        const scale = Math.min(1, 640 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        if (typeof jsQR !== 'undefined') {
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const result = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });
            if (result && result.data) {
                handleQRDetected(result.data);
                return; // El bucle se reanuda en handleQRDetected
            }
        }
    }
    qrScanRAF = requestAnimationFrame(scanQRFrame);
}

function handleQRDetected(rawData) {
    const now = Date.now();
    // Evitar re-escanear el mismo código en menos de 3 segundos
    if (rawData === lastScannedCode && now - lastScanTime < 3000) {
        qrScanRAF = requestAnimationFrame(scanQRFrame);
        return;
    }
    lastScannedCode = rawData;
    lastScanTime = now;

    // Feedback háptico en móviles
    if (navigator.vibrate) {
        try { navigator.vibrate(100); } catch (e) { /* ignorar */ }
    }

    const code = extractCodeFromQR(rawData);
    setQRScanStatus('found', code);

    scanAndDisplay(code).then(() => {
        // Reanudar el escaneo después de 3 segundos
        setTimeout(() => {
            if (qrStream) {
                setQRScanStatus('scanning');
                qrScanRAF = requestAnimationFrame(scanQRFrame);
            }
        }, 3000);
    });
}

// Los QR generados por MyBox contienen JSON {id, sku, name, barcode} o {id, name, code};
// también se aceptan códigos planos (SKU, barra) de escáneres externos
function extractCodeFromQR(rawData) {
    const trimmed = String(rawData || '').trim();
    if (trimmed.startsWith('{')) {
        try {
            const data = JSON.parse(trimmed);
            return String(data.sku || data.barcode || data.id || data.code || '');
        } catch (e) {
            // No es JSON válido: usar el texto tal cual
        }
    }
    return trimmed;
}

// Busca el artículo por código y muestra el resultado (cámara o entrada manual)
async function scanAndDisplay(code) {
    if (!code) {
        document.getElementById('qr-result').innerHTML =
            '<div class="alert alert-error"><i class="fas fa-exclamation-circle"></i> No se pudo extraer un código válido</div>';
        return;
    }

    const resultDiv = document.getElementById('qr-result');
    resultDiv.innerHTML = '<p class="text-muted"><i class="fas fa-spinner fa-spin"></i> Buscando artículo…</p>';

    try {
        const item = await api.scanCode(code);
        displayQRResult(item);
        showToast('Artículo encontrado', 'success');
    } catch (error) {
        resultDiv.innerHTML =
            `<div class="alert alert-error"><i class="fas fa-exclamation-circle"></i> ${escapeHtml(error.message || 'Artículo no encontrado')}</div>`;
    }

    loadScanHistory();
}

async function handleManualQRScan() {
    const input = document.getElementById('qr-manual-input');
    const code = extractCodeFromQR(input.value);

    if (!code) {
        showToast('Introduce un código', 'warning');
        return;
    }

    await scanAndDisplay(code);
}

function displayQRResult(item) {
    const resultDiv = document.getElementById('qr-result');
    const lowStock = item.quantity <= (item.min_quantity || 0);

    resultDiv.innerHTML = `
        <div class="card mt-3">
            <div class="card-header">
                <h3><i class="fas fa-check-circle"></i> Artículo Encontrado</h3>
            </div>
            <div class="card-body">
                <p><strong>Nombre:</strong> ${escapeHtml(item.name)}</p>
                <p><strong>SKU:</strong> ${escapeHtml(item.sku || 'N/A')}</p>
                <p><strong>Stock:</strong> <span class="badge ${lowStock ? 'badge-warning' : 'badge-success'}">${item.quantity || 0}</span>${lowStock ? ' <span class="text-muted">(stock bajo)</span>' : ''}</p>
                <p><strong>Ubicación:</strong> ${escapeHtml(item.location_name || 'N/A')}</p>
                <p><strong>Precio:</strong> €${(item.purchase_price || 0).toFixed(2)}</p>
                <button class="btn btn-primary mt-2" onclick="viewItem(${item.id})">
                    <i class="fas fa-eye"></i> Ver Detalles
                </button>
            </div>
        </div>
    `;
}

// Estado del escáner: 'scanning' | 'found' | mensaje de error
function setQRScanStatus(state, code) {
    const status = document.getElementById('qr-scan-status');
    if (!status) return;

    status.style.display = '';
    status.className = 'qr-scan-status';

    if (state === 'scanning') {
        status.innerHTML = '<span class="dot"></span> Buscando código QR…';
    } else if (state === 'found') {
        status.classList.add('found');
        status.innerHTML = `<i class="fas fa-check-circle"></i> Código detectado: ${escapeHtml(code || '')}`;
    } else {
        status.classList.add('error');
        status.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${escapeHtml(state)}`;
    }
}

function showQRCameraError(message) {
    setQRScanStatus(message);
    updateQRCameraToggle(false);
    const wrapper = document.getElementById('qr-video-wrapper');
    if (wrapper) wrapper.classList.add('qr-camera-off');
}

function updateQRCameraToggle(active) {
    const btn = document.getElementById('qr-camera-toggle');
    if (!btn) return;
    if (active) {
        btn.innerHTML = '<i class="fas fa-video-slash"></i> Detener cámara';
    } else {
        btn.innerHTML = '<i class="fas fa-video"></i> Iniciar cámara';
    }
}

// Historial de escaneos
async function loadScanHistory() {
    try {
        const data = await api.getScanHistory(10);
        renderScanHistory(data.scans || []);
    } catch (error) {
        console.error('Error loading scan history:', error);
    }
}

function renderScanHistory(scans) {
    const container = document.getElementById('scan-history-list');
    if (!container) return;

    if (scans.length === 0) {
        container.innerHTML = '<p class="text-muted">Aún no hay escaneos registrados</p>';
        return;
    }

    container.innerHTML = scans.map(scan => `
        <div class="activity-item ${scan.found ? '' : 'scan-missing'}">
            <div class="activity-info">
                <div class="activity-title">${scan.found && scan.item_name ? escapeHtml(scan.item_name) : 'Artículo no encontrado'}</div>
                <div class="activity-subtitle">${escapeHtml(scan.code)}</div>
            </div>
            <div class="activity-date">${formatActivityDate(scan.created_at, true)}</div>
        </div>
    `).join('');
}

// ========================================
// PARTE 13: IMPORTAR/EXPORTAR
// ========================================

async function handleExportJSON() {
    try {
        const blob = await api.exportJSON();
        api.downloadBlob(blob, `inventario_${Date.now()}.json`);
        showToast('Exportación completada', 'success');
    } catch (error) {
        showToast('Error al exportar', 'error');
    }
}

async function handleExportCSV() {
    try {
        const blob = await api.exportCSV();
        api.downloadBlob(blob, `inventario_${Date.now()}.csv`);
        showToast('Exportación completada', 'success');
    } catch (error) {
        showToast('Error al exportar', 'error');
    }
}

async function handleImport(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('import-file');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('Selecciona un archivo', 'warning');
        return;
    }
    
    try {
        let result;
        if (file.name.endsWith('.json')) {
            result = await api.importJSON(file);
        } else if (file.name.endsWith('.csv')) {
            result = await api.importCSV(file);
        } else {
            throw new Error('Formato de archivo no soportado');
        }
        
        document.getElementById('import-result').innerHTML = `
            <div class="alert alert-success mt-2">
                <p><strong>Importación completada</strong></p>
                <p>Importados: ${result.imported}</p>
                <p>Omitidos: ${result.skipped}</p>
                ${result.errors && result.errors.length > 0 ? 
                    `<p>Errores: ${result.errors.length}</p>` : ''}
            </div>
        `;
        
        showToast('Importación completada', 'success');
        loadItems();
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================================
// PARTE 14: CONFIGURACIÓN
// ========================================

async function loadSettings() {
    document.getElementById('setting-theme').value = config.theme || 'dark';
    document.getElementById('setting-language').value = config.language || 'es';
    document.getElementById('setting-font-family').value = config.font_family || 'system-ui, -apple-system, sans-serif';
    document.getElementById('setting-font-size').value = config.font_size || 'medium';
    
    // Load field visibility
    try {
        const visibility = await api.getFieldVisibility();
        Object.keys(visibility).forEach(key => {
            const checkbox = document.querySelector(`input[data-field="${key}"]`);
            if (checkbox) {
                checkbox.checked = visibility[key];
            }
        });
    } catch (error) {
        console.error('Error loading field visibility:', error);
    }
    
    // Load dashboard cards visibility
    try {
        const dashboardCards = await api.getFieldVisibility();
        ['dashboard_card_total_items', 'dashboard_card_total_value', 'dashboard_card_sales_today', 
         'dashboard_card_sales_month', 'dashboard_card_low_stock', 'dashboard_card_total_revenue',
         'dashboard_card_revenue_today', 'dashboard_card_revenue_month', 'dashboard_card_total_purchases',
         'dashboard_card_purchase_value', 'dashboard_card_total_quantity',
         'dashboard_widget_sales_chart', 'dashboard_widget_categories_chart', 'dashboard_widget_low_stock',
         'dashboard_widget_recent_sales', 'dashboard_widget_recent_purchases'].forEach(key => {
            const checkbox = document.querySelector(`input[data-field="${key}"]`);
            if (checkbox) {
                // Default to true if not set, otherwise use the stored value
                checkbox.checked = dashboardCards[key] === undefined ? true : dashboardCards[key];
            }
        });
    } catch (error) {
        console.error('Error loading dashboard cards visibility:', error);
    }
}

function handleThemeChange(e) {
    const theme = e.target.value;
    config.theme = theme;
    
    if (theme === 'auto') {
        // Aplicar tema automático según las preferencias del sistema
        applyAutoTheme();
    } else {
        document.body.className = `theme-${theme}`;
    }
    
    saveConfig({ theme });
}

function applyAutoTheme() {
    // Verificar si el sistema prefiere modo oscuro
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = prefersDark ? 'dark' : 'light';
    document.body.className = `theme-${theme}`;
}

function handleLanguageChange(e) {
    const language = e.target.value;
    config.language = language;
    saveConfig({ language });
    showToast('Idioma actualizado (recarga la página para aplicar cambios)', 'info');
}

function handleFontFamilyChange(e) {
    const fontFamily = e.target.value;
    config.font_family = fontFamily;
    saveConfig({ font_family: fontFamily });
    applyFontFamily(fontFamily);
    showToast('Tipo de letra actualizado', 'success');
}

function handleFontSizeChange(e) {
    const fontSize = e.target.value;
    config.font_size = fontSize;
    saveConfig({ font_size: fontSize });
    applyFontSize(fontSize);
    showToast('Tamaño de letra actualizado', 'success');
}

function applyFontFamily(fontFamily) {
    document.body.style.fontFamily = fontFamily;
}

function applyFontSize(fontSize) {
    const sizes = {
        'small': '14px',
        'medium': '16px',
        'large': '18px',
        'xlarge': '20px'
    };
    document.body.style.fontSize = sizes[fontSize] || '16px';
}

async function handleFieldVisibilityChange(e) {
    const field = e.target.dataset.field;
    const value = e.target.checked;
    
    config[field] = value.toString();
    await saveConfig({ [field]: value.toString() });
    updateFieldVisibility();
}

async function handleDashboardCardsChange(e) {
    const field = e.target.dataset.field;
    const value = e.target.checked;
    
    config[field] = value.toString();
    await saveConfig({ [field]: value.toString() });
    updateDashboardCardsVisibility();
}

function updateDashboardCardsVisibility() {
    // Map config keys to card element IDs
    const cardMapping = {
        'dashboard_card_total_items': 'card-total-items',
        'dashboard_card_total_value': 'card-total-value',
        'dashboard_card_sales_today': 'card-sales-today',
        'dashboard_card_sales_month': 'card-sales-month',
        'dashboard_card_low_stock': 'card-low-stock',
        'dashboard_card_total_revenue': 'card-total-revenue',
        'dashboard_card_revenue_today': 'card-revenue-today',
        'dashboard_card_revenue_month': 'card-revenue-month',
        'dashboard_card_total_purchases': 'card-total-purchases',
        'dashboard_card_purchase_value': 'card-purchase-value',
        'dashboard_card_total_quantity': 'card-total-quantity'
    };
    
    // Apply visibility to each card using its ID
    Object.entries(cardMapping).forEach(([configKey, cardId]) => {
        const card = document.getElementById(cardId);
        if (card) {
            // Default to true if not set, hide if explicitly set to 'false'
            const isVisible = config[configKey] !== 'false';
            card.style.display = isVisible ? '' : 'none';
        }
    });
}

async function handleDashboardWidgetsChange(e) {
    const field = e.target.dataset.field;
    const value = e.target.checked;

    config[field] = value.toString();
    await saveConfig({ [field]: value.toString() });
    updateDashboardWidgetsVisibility();
}

function updateDashboardWidgetsVisibility() {
    // Relación entre las claves de configuración y los IDs de los widgets
    const widgetMapping = {
        'dashboard_widget_sales_chart': 'widget-sales-chart',
        'dashboard_widget_categories_chart': 'widget-categories-chart',
        'dashboard_widget_low_stock': 'widget-low-stock',
        'dashboard_widget_recent_sales': 'widget-recent-sales',
        'dashboard_widget_recent_purchases': 'widget-recent-purchases'
    };

    // Aplicar la visibilidad a cada widget usando su ID
    Object.entries(widgetMapping).forEach(([configKey, widgetId]) => {
        const widget = document.getElementById(widgetId);
        if (widget) {
            // Por defecto visible; se oculta solo si está explícitamente en 'false'
            const isVisible = config[configKey] !== 'false';
            widget.style.display = isVisible ? '' : 'none';
        }
    });
}

async function saveConfig(newConfig) {
    try {
        await api.updateConfig(newConfig);
        showToast('Configuración guardada', 'success');
    } catch (error) {
        showToast('Error al guardar configuración', 'error');
    }
}

function toggleTheme() {
    const themes = ['dark', 'light', 'blue', 'green'];
    const currentTheme = config.theme || 'dark';
    const currentIndex = themes.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    const nextTheme = themes[nextIndex];
    
    config.theme = nextTheme;
    document.body.className = `theme-${nextTheme}`;
    document.getElementById('setting-theme').value = nextTheme;
    saveConfig({ theme: nextTheme });
}

// ========================================
// PARTE 15: MODALES Y NOTIFICACIONES
// ========================================

function showModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('modal').classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
    document.getElementById('modal-body').innerHTML = '';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        'success': 'fa-check-circle',
        'error': 'fa-exclamation-circle',
        'warning': 'fa-exclamation-triangle',
        'info': 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${icons[type]}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========================================
// GESTIÓN DE QR DE USUARIO
// ========================================

async function showUserQRModal() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (!user.id) {
            showToast('Error: usuario no identificado', 'error');
            return;
        }
        
        // Verificar si ya tiene QR
        let qrData = null;
        try {
            qrData = await api.getUserQR(user.id);
        } catch (error) {
            // No tiene QR aún, está bien
        }
        
        let modalBody = `
            <div class="user-qr-management">
                <div class="qr-section">
                    <h4><i class="fas fa-user"></i> Usuario: ${user.username}</h4>
                    ${qrData && qrData.qr_code ? `
                        <div class="qr-display" style="text-align: center; margin: 20px 0;">
                            <img src="${qrData.qr_code}" alt="Código QR del usuario" style="max-width: 300px; border: 1px solid #ddd; padding: 10px;">
                            <div class="qr-actions" style="margin-top: 15px;">
                                <button class="btn btn-primary" onclick="downloadUserQR('${qrData.qr_code}', '${user.username}')">
                                    <i class="fas fa-download"></i> Descargar QR
                                </button>
                                <button class="btn btn-danger" onclick="deleteUserQR(${user.id})" style="margin-left: 10px;">
                                    <i class="fas fa-trash"></i> Eliminar QR
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="no-qr" style="text-align: center; margin: 20px 0;">
                            <p>No tienes un código QR generado.</p>
                            <button class="btn btn-primary" onclick="generateUserQR(${user.id})">
                                <i class="fas fa-qrcode"></i> Generar Código QR
                            </button>
                        </div>
                    `}
                </div>
                <div class="qr-info">
                    <h5><i class="fas fa-info-circle"></i> Información</h5>
                    <p>El código QR contiene la información básica de tu usuario (nombre y email). Puede ser útil para:</p>
                    <ul>
                        <li>Identificación rápida</li>
                        <li>Compartir credenciales de forma segura</li>
                        <li>Integración con otros sistemas</li>
                    </ul>
                </div>
            </div>
        `;
        
        showModal('Mi Código QR de Usuario', modalBody);
        
    } catch (error) {
        showToast('Error al cargar información del usuario', 'error');
    }
}

async function generateUserQR(userId) {
    try {
        showToast('Generando código QR...', 'info');
        
        const response = await fetch(`/api/auth/${userId}/generate-qr`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            showToast('Código QR generado exitosamente', 'success');
            showUserQRModal(); // Recargar el modal para mostrar el QR
        } else {
            const error = await response.json();
            showToast(error.error || 'Error al generar código QR', 'error');
        }
        
    } catch (error) {
        showToast('Error al generar código QR', 'error');
    }
}

async function deleteUserQR(userId) {
    if (!confirm('¿Estás seguro de que quieres eliminar tu código QR?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/auth/${userId}/qr`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showToast('Código QR eliminado', 'success');
            showUserQRModal(); // Recargar el modal
        } else {
            const error = await response.json();
            showToast(error.error || 'Error al eliminar código QR', 'error');
        }
        
    } catch (error) {
        showToast('Error al eliminar código QR', 'error');
    }
}

function downloadUserQR(qrData, username) {
    const link = document.createElement('a');
    link.href = qrData;
    link.download = `qr_usuario_${username}.png`;
    link.click();
}

// ========================================
// NOTIFICACIONES
// ========================================

async function loadNotifications() {
    try {
        // Cargar historial de notificaciones
        const notifications = await api.getNotificationsHistory();
        displayNotifications(notifications);
        
        // Cargar configuración SMTP actual
        await loadSMTPConfig();
        
        // Configurar event listeners
        setupNotificationListeners();
    } catch (error) {
        console.error('Error cargando notificaciones:', error);
        document.getElementById('notifications-list').innerHTML = 
            '<p class="text-muted">Error al cargar notificaciones</p>';
    }
}

function displayNotifications(notifications) {
    const container = document.getElementById('notifications-list');
    
    if (!notifications || notifications.length === 0) {
        container.innerHTML = '<p class="text-muted">No hay notificaciones</p>';
        return;
    }
    
    let html = '<div class="notifications-table">';
    
    notifications.forEach(notification => {
        const statusClass = notification.status === 'sent' ? 'status-success' : 'status-error';
        const statusText = notification.status === 'sent' ? 'Enviada' : 'Error';
        const date = new Date(notification.created_at).toLocaleString('es-ES');
        
        html += `
            <div class="notification-item">
                <div class="notification-header">
                    <span class="notification-type">${notification.type || 'General'}</span>
                    <span class="notification-status ${statusClass}">${statusText}</span>
                </div>
                <div class="notification-content">
                    <strong>${notification.subject || 'Sin asunto'}</strong>
                    <p class="notification-recipient">Para: ${notification.recipient || 'N/A'}</p>
                    <small class="notification-date">${date}</small>
                </div>
                ${notification.status !== 'sent' ? `
                    <button class="btn btn-sm btn-secondary" onclick="resendNotification(${notification.id})">
                        <i class="fas fa-redo"></i> Reenviar
                    </button>
                ` : ''}
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

async function loadSMTPConfig() {
    try {
        // Cargar configuración actual desde la API
        const response = await fetch('/api/notifications/smtp-config', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            const config = await response.json();
            
            document.getElementById('smtp-host').value = config.smtp_host || '';
            document.getElementById('smtp-port').value = config.smtp_port || '587';
            document.getElementById('smtp-user').value = config.smtp_user || '';
            document.getElementById('smtp-password').value = config.smtp_password || '';
            document.getElementById('smtp-from').value = config.smtp_from || '';
        }
    } catch (error) {
        console.error('Error cargando configuración SMTP:', error);
    }
}

function setupNotificationListeners() {
    // Botón de actualizar notificaciones
    const refreshBtn = document.getElementById('refresh-notifications-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => loadNotifications());
    }
    
    // Formulario de configuración SMTP
    const smtpForm = document.getElementById('smtp-config-form');
    if (smtpForm) {
        smtpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveSMTPConfig();
        });
    }
    
    // Botón de probar configuración SMTP
    const testSMTPBtn = document.getElementById('test-smtp-btn');
    if (testSMTPBtn) {
        testSMTPBtn.addEventListener('click', testSMTPConnection);
    }
    
    // Botón de probar notificación
    const testNotificationBtn = document.getElementById('test-notification-btn');
    if (testNotificationBtn) {
        testNotificationBtn.addEventListener('click', sendTestNotification);
    }
}

async function saveSMTPConfig() {
    try {
        const config = {
            host: document.getElementById('smtp-host').value,
            port: document.getElementById('smtp-port').value,
            user: document.getElementById('smtp-user').value,
            password: document.getElementById('smtp-password').value,
            from: document.getElementById('smtp-from').value
        };
        
        await api.saveSMTPConfig(config);
        showToast('Configuración SMTP guardada correctamente', 'success');
    } catch (error) {
        console.error('Error guardando configuración SMTP:', error);
        showToast('Error al guardar configuración SMTP', 'error');
    }
}

async function testSMTPConnection() {
    try {
        showToast('Probando configuración SMTP...', 'info');
        await api.testSMTPConfig();
        showToast('Configuración SMTP válida', 'success');
    } catch (error) {
        console.error('Error probando SMTP:', error);
        showToast('Error de configuración SMTP: ' + error.message, 'error');
    }
}

async function sendTestNotification() {
    try {
        const testEmail = prompt('Ingresa un email para la prueba de notificación:');
        if (!testEmail) return;
        
        showToast('Enviando notificación de prueba...', 'info');
        
        const response = await fetch('/api/notifications/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                type: 'test',
                to: testEmail,
                subject: 'Prueba de Notificación - MyBox',
                message: 'Esta es una notificación de prueba del sistema MyBox.',
                data: {}
            })
        });
        
        if (response.ok) {
            showToast('Notificación de prueba enviada correctamente', 'success');
            // Recargar historial
            setTimeout(() => loadNotifications(), 1000);
        } else {
            const error = await response.json();
            showToast('Error: ' + error.error, 'error');
        }
    } catch (error) {
        console.error('Error enviando notificación de prueba:', error);
        showToast('Error al enviar notificación de prueba', 'error');
    }
}

async function resendNotification(notificationId) {
    try {
        showToast('Reenviando notificación...', 'info');
        
        const response = await fetch(`/api/notifications/${notificationId}/resend`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showToast('Notificación reenviada correctamente', 'success');
            // Recargar historial
            setTimeout(() => loadNotifications(), 1000);
        } else {
            const error = await response.json();
            showToast('Error: ' + error.error, 'error');
        }
    } catch (error) {
        console.error('Error reenviando notificación:', error);
        showToast('Error al reenviar notificación', 'error');
    }
}

// ========================================
// REPORTES Y ESTADÍSTICAS (v1.4.0)
// ========================================

let reportListenersReady = false;
let currentReport = null;      // { type, data } del último reporte generado
let reportCharts = [];         // Instancias de Chart.js para destruirlas al regenerar

async function loadReports() {
    // Actualizar tarjetas de resumen
    await loadReportSummary();

    // Rellenar filtros de categoría y ubicación
    populateReportFilters();

    // Mostrar/ocultar filtros según el tipo de reporte
    updateReportFilterVisibility();

    // Configurar listeners solo la primera vez
    if (!reportListenersReady) {
        setupReportListeners();
        reportListenersReady = true;
    }
}

async function loadReportSummary() {
    try {
        const dash = await api.getReportDashboard();
        const m = dash.metrics || {};
        document.getElementById('report-total-items').textContent = m.total_items || 0;
        document.getElementById('report-total-sales').textContent = m.total_sales || 0;
        document.getElementById('report-total-purchases').textContent = m.total_purchases || 0;
        document.getElementById('report-inventory-value').textContent = '€' + (m.inventory_value || 0).toFixed(2);
    } catch (error) {
        console.error('Error cargando resumen de reportes:', error);
    }
}

function setupReportListeners() {
    // Botones de acceso rápido a reportes
    const quickButtons = [
        { id: 'report-inventory-btn', type: 'inventory' },
        { id: 'report-sales-btn', type: 'sales' },
        { id: 'report-purchases-btn', type: 'purchases' },
        { id: 'report-inventory-value-btn', type: 'value' },
        { id: 'report-low-stock-btn', type: 'low-stock' }
    ];
    quickButtons.forEach(({ id, type }) => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', () => {
                document.getElementById('report-type').value = type;
                updateReportFilterVisibility();
                generateReport(type);
            });
        }
    });

    // Botón Generar Reporte
    const generateBtn = document.getElementById('generate-report-btn');
    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            generateReport(document.getElementById('report-type').value);
        });
    }

    // Botón Exportar
    const exportBtn = document.getElementById('export-report-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportCurrentReport);
    }

    // Actualizar visibilidad de filtros al cambiar el tipo
    const typeSelect = document.getElementById('report-type');
    if (typeSelect) {
        typeSelect.addEventListener('change', updateReportFilterVisibility);
    }
}

function updateReportFilterVisibility() {
    const type = document.getElementById('report-type').value;
    const show = (elId, visible) => {
        const el = document.getElementById(elId);
        if (el) el.style.display = visible ? '' : 'none';
    };

    show('report-filter-category', type === 'inventory');
    show('report-filter-location', type === 'inventory');
    show('report-filter-groupby', type === 'value');
    show('report-filter-period', type === 'sales' || type === 'purchases');
}

function populateReportFilters() {
    const categorySelect = document.getElementById('report-category');
    const locationSelect = document.getElementById('report-location');
    if (!categorySelect || !locationSelect) return;

    // Conservar la selección actual si existe
    const currentCategory = categorySelect.value;
    const currentLocation = locationSelect.value;

    categorySelect.innerHTML = '<option value="">Todas las categorías</option>' +
        categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
    locationSelect.innerHTML = '<option value="">Todas las ubicaciones</option>' +
        locations.map(l => `<option value="${l.id}">${escapeHtml(l.name)}</option>`).join('');

    categorySelect.value = currentCategory;
    locationSelect.value = currentLocation;
}

function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDateLocal(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Convierte el período seleccionado en parámetros de fecha para la API
function getReportDateRange(period) {
    const now = new Date();
    const today = formatDateLocal(now);

    switch (period) {
        case 'day':
            return { start_date: today, end_date: today, group_by: 'day' };
        case 'week': {
            // Lunes de la semana actual
            const day = now.getDay(); // 0 = domingo
            const diff = day === 0 ? 6 : day - 1;
            const monday = new Date(now);
            monday.setDate(now.getDate() - diff);
            return { start_date: formatDateLocal(monday), end_date: today, group_by: 'day' };
        }
        case 'month': {
            const first = new Date(now.getFullYear(), now.getMonth(), 1);
            return { start_date: formatDateLocal(first), end_date: today, group_by: 'day' };
        }
        case 'year': {
            const first = new Date(now.getFullYear(), 0, 1);
            return { start_date: formatDateLocal(first), end_date: today, group_by: 'month' };
        }
        case 'all':
        default:
            return { group_by: 'month' };
    }
}

// Elimina parámetros vacíos antes de enviarlos a la API
function cleanParams(params) {
    const clean = {};
    Object.keys(params).forEach(key => {
        const value = params[key];
        if (value !== undefined && value !== null && value !== '') {
            clean[key] = value;
        }
    });
    return clean;
}

// ========================================
// REPORTES: UTILIDADES DE GRÁFICOS
// ========================================

const REPORT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'];

function destroyReportCharts() {
    reportCharts.forEach(chart => {
        try { chart.destroy(); } catch (e) { /* ignorar */ }
    });
    reportCharts = [];
}

function createChart(canvasId, config) {
    if (typeof Chart === 'undefined') return null; // Chart.js no disponible (sin conexión)
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const chart = new Chart(canvas, config);
    reportCharts.push(chart);
    return chart;
}

function baseChartOptions() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#9CA3AF' } }
        },
        scales: {
            x: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(156, 163, 175, 0.15)' } },
            y: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(156, 163, 175, 0.15)' } }
        }
    };
}

function doughnutChartOptions() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom', labels: { color: '#9CA3AF' } }
        }
    };
}

// ========================================
// REPORTES: GENERADOR PRINCIPAL
// ========================================

async function generateReport(type) {
    const content = document.getElementById('report-content');
    const results = document.getElementById('report-results');

    content.innerHTML = '<p class="text-muted" style="text-align: center; padding: 20px;"><i class="fas fa-spinner fa-spin"></i> Generando reporte...</p>';
    results.style.display = '';

    destroyReportCharts();

    try {
        let data;
        switch (type) {
            case 'inventory':
                data = await api.getReportInventory(cleanParams({
                    category_id: document.getElementById('report-category').value,
                    location_id: document.getElementById('report-location').value
                }));
                renderInventoryReport(data);
                break;
            case 'sales':
                data = await api.getReportSales(getReportDateRange(document.getElementById('report-period').value));
                renderSalesReport(data);
                break;
            case 'purchases':
                data = await api.getReportPurchases(getReportDateRange(document.getElementById('report-period').value));
                renderPurchasesReport(data);
                break;
            case 'value':
                data = await api.getReportInventoryValue({
                    group_by: document.getElementById('report-group-by').value
                });
                renderValueReport(data);
                break;
            case 'low-stock':
                data = await api.getReportLowStock();
                renderLowStockReport(data);
                break;
            default:
                throw new Error('Tipo de reporte no reconocido');
        }

        currentReport = { type, data };

        // Actualizar tarjetas de resumen con los datos más recientes
        loadReportSummary();
    } catch (error) {
        console.error('Error generando reporte:', error);
        content.innerHTML = `<p class="text-muted" style="text-align: center; padding: 20px;">Error al generar el reporte: ${escapeHtml(error.message)}</p>`;
        currentReport = null;
        showToast('Error al generar el reporte', 'error');
    }
}

// ========================================
// REPORTES: RENDERIZADORES
// ========================================

function renderInventoryReport(data) {
    const content = document.getElementById('report-content');
    const stats = data.statistics || {};
    const itemsList = data.items || [];

    let html = `
        <div class="report-summary">
            <div class="summary-card">
                <h4>Artículos</h4>
                <div class="value">${stats.total_items || 0}</div>
            </div>
            <div class="summary-card">
                <h4>Unidades</h4>
                <div class="value">${stats.total_quantity || 0}</div>
            </div>
            <div class="summary-card">
                <h4>Valor Compra</h4>
                <div class="value">€${(stats.total_value_purchase || 0).toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <h4>Valor Venta</h4>
                <div class="value">€${(stats.total_value_sale || 0).toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <h4>Stock Bajo</h4>
                <div class="value">${stats.low_stock || 0}</div>
            </div>
            <div class="summary-card">
                <h4>Sin Stock</h4>
                <div class="value">${stats.out_of_stock || 0}</div>
            </div>
        </div>
    `;

    if (itemsList.length === 0) {
        html += '<p class="text-muted">No hay artículos que coincidan con los filtros</p>';
    } else {
        html += `
            <div style="overflow-x: auto;">
            <table class="report-table">
                <thead>
                    <tr>
                        <th>SKU</th>
                        <th>Nombre</th>
                        <th>Categoría</th>
                        <th>Ubicación</th>
                        <th>Cantidad</th>
                        <th>Mínimo</th>
                        <th>P. Compra</th>
                        <th>P. Venta</th>
                        <th>Valor Compra</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsList.map(item => `
                        <tr>
                            <td>${escapeHtml(item.sku || 'N/A')}</td>
                            <td>${escapeHtml(item.name)}</td>
                            <td>${escapeHtml(item.category_name || 'Sin categoría')}</td>
                            <td>${escapeHtml(item.location_name || 'Sin ubicación')}</td>
                            <td>
                                <span class="badge ${item.quantity <= item.min_quantity ? 'badge-danger' : 'badge-success'}">${item.quantity || 0}</span>
                            </td>
                            <td>${item.min_quantity || 0}</td>
                            <td>€${(item.purchase_price || 0).toFixed(2)}</td>
                            <td>€${(item.sale_price || 0).toFixed(2)}</td>
                            <td>€${((item.purchase_price || 0) * (item.quantity || 0)).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            </div>
        `;
    }

    content.innerHTML = html;
}

function renderSalesReport(data) {
    const content = document.getElementById('report-content');
    // Invertir para orden cronológico (la API devuelve DESC)
    const byPeriod = (data.sales_by_period || []).slice().reverse();
    const byPlatform = data.sales_by_platform || [];
    const topProducts = data.top_products || [];

    const totalSales = byPeriod.reduce((sum, p) => sum + (p.sale_count || 0), 0);
    const totalUnits = byPeriod.reduce((sum, p) => sum + (p.total_quantity || 0), 0);
    const totalRevenue = byPeriod.reduce((sum, p) => sum + (p.total_revenue || 0), 0);

    let html = `
        <div class="report-summary">
            <div class="summary-card">
                <h4>Ventas</h4>
                <div class="value">${totalSales}</div>
            </div>
            <div class="summary-card">
                <h4>Unidades Vendidas</h4>
                <div class="value">${totalUnits}</div>
            </div>
            <div class="summary-card">
                <h4>Ingresos</h4>
                <div class="value">€${totalRevenue.toFixed(2)}</div>
            </div>
        </div>
    `;

    if (byPeriod.length === 0) {
        html += '<p class="text-muted">No hay ventas en el período seleccionado</p>';
        content.innerHTML = html;
        return;
    }

    html += `
        <div class="chart-container">
            <canvas id="chart-sales-period"></canvas>
        </div>
        <h4>Ingresos por Período</h4>
        <div style="overflow-x: auto;">
        <table class="report-table">
            <thead>
                <tr>
                    <th>Período</th>
                    <th>Ventas</th>
                    <th>Unidades</th>
                    <th>Ingresos</th>
                    <th>Ticket Medio</th>
                </tr>
            </thead>
            <tbody>
                ${byPeriod.map(p => `
                    <tr>
                        <td>${escapeHtml(p.period)}</td>
                        <td>${p.sale_count || 0}</td>
                        <td>${p.total_quantity || 0}</td>
                        <td>€${(p.total_revenue || 0).toFixed(2)}</td>
                        <td>€${(p.avg_sale_value || 0).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        </div>
    `;

    if (byPlatform.length > 0) {
        html += `
            <h4 style="margin-top: 20px;">Ventas por Plataforma</h4>
            <div class="chart-container" style="height: 250px;">
                <canvas id="chart-sales-platform"></canvas>
            </div>
            <div style="overflow-x: auto;">
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Plataforma</th>
                        <th>Ventas</th>
                        <th>Ingresos</th>
                    </tr>
                </thead>
                <tbody>
                    ${byPlatform.map(p => `
                        <tr>
                            <td>${escapeHtml(p.platform)}</td>
                            <td>${p.sale_count || 0}</td>
                            <td>€${(p.total_revenue || 0).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            </div>
        `;
    }

    if (topProducts.length > 0) {
        html += `
            <h4 style="margin-top: 20px;">Top Productos Más Vendidos</h4>
            <div style="overflow-x: auto;">
            <table class="report-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Producto</th>
                        <th>SKU</th>
                        <th>Unidades</th>
                        <th>Ingresos</th>
                    </tr>
                </thead>
                <tbody>
                    ${topProducts.map((p, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${escapeHtml(p.name)}</td>
                            <td>${escapeHtml(p.sku || 'N/A')}</td>
                            <td>${p.total_sold || 0}</td>
                            <td>€${(p.total_revenue || 0).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            </div>
        `;
    }

    content.innerHTML = html;

    // Gráfico de ingresos por período (barras)
    createChart('chart-sales-period', {
        type: 'bar',
        data: {
            labels: byPeriod.map(p => p.period),
            datasets: [{
                label: 'Ingresos (€)',
                data: byPeriod.map(p => p.total_revenue || 0),
                backgroundColor: '#3B82F6',
                borderRadius: 4
            }]
        },
        options: baseChartOptions()
    });

    // Gráfico de ventas por plataforma (dona)
    if (byPlatform.length > 0) {
        createChart('chart-sales-platform', {
            type: 'doughnut',
            data: {
                labels: byPlatform.map(p => p.platform),
                datasets: [{
                    data: byPlatform.map(p => p.total_revenue || 0),
                    backgroundColor: REPORT_COLORS
                }]
            },
            options: doughnutChartOptions()
        });
    }
}

function renderPurchasesReport(data) {
    const content = document.getElementById('report-content');
    // Invertir para orden cronológico (la API devuelve DESC)
    const byPeriod = (data.purchases_by_period || []).slice().reverse();
    const byVendor = data.purchases_by_vendor || [];

    const totalPurchases = byPeriod.reduce((sum, p) => sum + (p.purchase_count || 0), 0);
    const totalUnits = byPeriod.reduce((sum, p) => sum + (p.total_quantity || 0), 0);
    const totalCost = byPeriod.reduce((sum, p) => sum + (p.total_cost || 0), 0);

    let html = `
        <div class="report-summary">
            <div class="summary-card">
                <h4>Compras</h4>
                <div class="value">${totalPurchases}</div>
            </div>
            <div class="summary-card">
                <h4>Unidades Compradas</h4>
                <div class="value">${totalUnits}</div>
            </div>
            <div class="summary-card">
                <h4>Coste Total</h4>
                <div class="value">€${totalCost.toFixed(2)}</div>
            </div>
        </div>
    `;

    if (byPeriod.length === 0) {
        html += '<p class="text-muted">No hay compras en el período seleccionado</p>';
        content.innerHTML = html;
        return;
    }

    html += `
        <div class="chart-container">
            <canvas id="chart-purchases-period"></canvas>
        </div>
        <h4>Coste por Período</h4>
        <div style="overflow-x: auto;">
        <table class="report-table">
            <thead>
                <tr>
                    <th>Período</th>
                    <th>Compras</th>
                    <th>Unidades</th>
                    <th>Coste</th>
                    <th>Ticket Medio</th>
                </tr>
            </thead>
            <tbody>
                ${byPeriod.map(p => `
                    <tr>
                        <td>${escapeHtml(p.period)}</td>
                        <td>${p.purchase_count || 0}</td>
                        <td>${p.total_quantity || 0}</td>
                        <td>€${(p.total_cost || 0).toFixed(2)}</td>
                        <td>€${(p.avg_purchase_value || 0).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        </div>
    `;

    if (byVendor.length > 0) {
        html += `
            <h4 style="margin-top: 20px;">Compras por Proveedor</h4>
            <div class="chart-container" style="height: 250px;">
                <canvas id="chart-purchases-vendor"></canvas>
            </div>
            <div style="overflow-x: auto;">
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Proveedor</th>
                        <th>Compras</th>
                        <th>Coste Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${byVendor.map(v => `
                        <tr>
                            <td>${escapeHtml(v.vendor)}</td>
                            <td>${v.purchase_count || 0}</td>
                            <td>€${(v.total_cost || 0).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            </div>
        `;
    }

    content.innerHTML = html;

    // Gráfico de coste por período (barras)
    createChart('chart-purchases-period', {
        type: 'bar',
        data: {
            labels: byPeriod.map(p => p.period),
            datasets: [{
                label: 'Coste (€)',
                data: byPeriod.map(p => p.total_cost || 0),
                backgroundColor: '#F59E0B',
                borderRadius: 4
            }]
        },
        options: baseChartOptions()
    });

    // Gráfico de compras por proveedor (dona)
    if (byVendor.length > 0) {
        createChart('chart-purchases-vendor', {
            type: 'doughnut',
            data: {
                labels: byVendor.map(v => v.vendor),
                datasets: [{
                    data: byVendor.map(v => v.total_cost || 0),
                    backgroundColor: REPORT_COLORS
                }]
            },
            options: doughnutChartOptions()
        });
    }
}

function renderValueReport(data) {
    const content = document.getElementById('report-content');
    const breakdown = data.breakdown || [];
    const totals = data.totals || {};

    let html = `
        <div class="report-summary">
            <div class="summary-card">
                <h4>Artículos</h4>
                <div class="value">${totals.total_items || 0}</div>
            </div>
            <div class="summary-card">
                <h4>Unidades</h4>
                <div class="value">${totals.total_quantity || 0}</div>
            </div>
            <div class="summary-card">
                <h4>Valor Compra</h4>
                <div class="value">€${(totals.total_purchase_value || 0).toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <h4>Valor Venta</h4>
                <div class="value">€${(totals.total_sale_value || 0).toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <h4>Beneficio Potencial</h4>
                <div class="value">€${(totals.total_potential_profit || 0).toFixed(2)}</div>
            </div>
        </div>
    `;

    if (breakdown.length === 0) {
        html += '<p class="text-muted">No hay datos de inventario</p>';
        content.innerHTML = html;
        return;
    }

    html += `
        <div class="chart-container">
            <canvas id="chart-value-breakdown"></canvas>
        </div>
        <div style="overflow-x: auto;">
        <table class="report-table">
            <thead>
                <tr>
                    <th>Grupo</th>
                    <th>Artículos</th>
                    <th>Unidades</th>
                    <th>Valor Compra</th>
                    <th>Valor Venta</th>
                    <th>Beneficio Potencial</th>
                </tr>
            </thead>
            <tbody>
                ${breakdown.map(row => `
                    <tr>
                        <td>${escapeHtml(row.group_name)}</td>
                        <td>${row.item_count || 0}</td>
                        <td>${row.total_quantity || 0}</td>
                        <td>€${(row.purchase_value || 0).toFixed(2)}</td>
                        <td>€${(row.sale_value || 0).toFixed(2)}</td>
                        <td>€${(row.potential_profit || 0).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        </div>
    `;

    content.innerHTML = html;

    // Gráfico comparativo valor compra vs venta por grupo (barras agrupadas)
    createChart('chart-value-breakdown', {
        type: 'bar',
        data: {
            labels: breakdown.map(r => r.group_name),
            datasets: [
                {
                    label: 'Valor Compra',
                    data: breakdown.map(r => r.purchase_value || 0),
                    backgroundColor: '#3B82F6',
                    borderRadius: 4
                },
                {
                    label: 'Valor Venta',
                    data: breakdown.map(r => r.sale_value || 0),
                    backgroundColor: '#10B981',
                    borderRadius: 4
                }
            ]
        },
        options: baseChartOptions()
    });
}

// ========================================
// REPORTES: EXPORTACIÓN CSV
// ========================================

function exportCurrentReport() {
    if (!currentReport) {
        showToast('No hay reporte para exportar', 'error');
        return;
    }

    const { type, data } = currentReport;
    let typeName = '';
    let headers = [];
    let rows = [];

    switch (type) {
        case 'inventory':
            typeName = 'inventario';
            headers = ['SKU', 'Nombre', 'Categoría', 'Ubicación', 'Cantidad', 'Mínimo', 'Precio Compra', 'Precio Venta', 'Valor Compra', 'Valor Venta'];
            rows = (data.items || []).map(i => [
                i.sku || '', i.name, i.category_name || '', i.location_name || '',
                i.quantity || 0, i.min_quantity || 0,
                (i.purchase_price || 0).toFixed(2), (i.sale_price || 0).toFixed(2),
                ((i.purchase_price || 0) * (i.quantity || 0)).toFixed(2),
                ((i.sale_price || 0) * (i.quantity || 0)).toFixed(2)
            ]);
            break;
        case 'sales':
            typeName = 'ventas';
            headers = ['Período', 'Ventas', 'Unidades', 'Ingresos', 'Ticket Medio'];
            rows = (data.sales_by_period || []).map(p => [
                p.period, p.sale_count || 0, p.total_quantity || 0,
                (p.total_revenue || 0).toFixed(2), (p.avg_sale_value || 0).toFixed(2)
            ]);
            break;
        case 'purchases':
            typeName = 'compras';
            headers = ['Período', 'Compras', 'Unidades', 'Coste', 'Ticket Medio'];
            rows = (data.purchases_by_period || []).map(p => [
                p.period, p.purchase_count || 0, p.total_quantity || 0,
                (p.total_cost || 0).toFixed(2), (p.avg_purchase_value || 0).toFixed(2)
            ]);
            break;
        case 'value':
            typeName = 'valor-inventario';
            headers = ['Grupo', 'Artículos', 'Unidades', 'Valor Compra', 'Valor Venta', 'Beneficio Potencial'];
            rows = (data.breakdown || []).map(r => [
                r.group_name, r.item_count || 0, r.total_quantity || 0,
                (r.purchase_value || 0).toFixed(2), (r.sale_value || 0).toFixed(2),
                (r.potential_profit || 0).toFixed(2)
            ]);
            break;
        case 'low-stock':
            typeName = 'stock-bajo';
            headers = ['SKU', 'Nombre', 'Categoría', 'Ubicación', 'Cantidad', 'Mínimo', 'Faltante'];
            rows = (data.low_stock_items || []).map(i => [
                i.sku || '', i.name, i.category_name || '', i.location_name || '',
                i.quantity || 0, i.min_quantity || 0,
                (i.min_quantity || 0) - (i.quantity || 0)
            ]);
            break;
        default:
            showToast('Tipo de reporte no reconocido', 'error');
            return;
    }

    if (rows.length === 0) {
        showToast('El reporte no tiene datos para exportar', 'error');
        return;
    }

    // CSV con separador ";" y BOM (compatible con Excel en español)
    const csvContent = '\uFEFF' + [headers, ...rows]
        .map(row => row.map(cell => {
            const str = String(cell === null || cell === undefined ? '' : cell);
            return str.includes(';') || str.includes('"') || str.includes('\n')
                ? '"' + str.replace(/"/g, '""') + '"'
                : str;
        }).join(';'))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const filename = `reporte-${typeName}-${formatDateLocal(new Date())}.csv`;
    api.downloadBlob(blob, filename);
    showToast('Reporte exportado correctamente', 'success');
}

function renderLowStockReport(data) {
    const content = document.getElementById('report-content');
    const items = data.low_stock_items || [];
    const count = data.count || 0;

    let html = `
        <div class="report-summary">
            <div class="summary-card">
                <h4>Productos con Stock Bajo</h4>
                <div class="value">${count}</div>
            </div>
        </div>
    `;

    if (items.length === 0) {
        html += '<p class="text-muted">No hay productos con stock bajo. ¡Buen trabajo!</p>';
    } else {
        html += `
            <div style="overflow-x: auto;">
            <table class="report-table">
                <thead>
                    <tr>
                        <th>SKU</th>
                        <th>Nombre</th>
                        <th>Categoría</th>
                        <th>Ubicación</th>
                        <th>Cantidad</th>
                        <th>Mínimo</th>
                        <th>Faltante</th>
                    </tr>
                </thead>
                <tbody>
                    ${items.map(item => `
                        <tr>
                            <td>${escapeHtml(item.sku || 'N/A')}</td>
                            <td>${escapeHtml(item.name)}</td>
                            <td>${escapeHtml(item.category_name || 'Sin categoría')}</td>
                            <td>${escapeHtml(item.location_name || 'Sin ubicación')}</td>
                            <td><span class="badge ${item.quantity === 0 ? 'badge-danger' : 'badge-warning'}">${item.quantity || 0}</span></td>
                            <td>${item.min_quantity || 0}</td>
                            <td>${(item.min_quantity || 0) - (item.quantity || 0)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            </div>
        `;
    }

    content.innerHTML = html;
}

// ========================================
// ANÁLISIS DE IMÁGENES
// ========================================

let selectedItemIdForAnalysis = null;

function initImageAnalysis() {
    // Event listeners
    document.getElementById('analyze-photos-btn').addEventListener('click', analyzePhotos);
    document.getElementById('save-analysis-btn').addEventListener('click', saveAnalysisDescription);
}

function selectItemForAnalysis(itemId) {
    selectedItemIdForAnalysis = itemId;
    const item = items.find(i => i.id == itemId);
    if (item) {
        const display = document.getElementById('analysis-item-display');
        display.innerHTML = `<strong>${item.name}</strong> (${item.sku || 'Sin SKU'})`;
        showToast('Artículo seleccionado para análisis', 'success');
    }
}

async function analyzePhotos() {
    if (!selectedItemIdForAnalysis) {
        showToast('Selecciona un artículo primero', 'error');
        return;
    }
    
    const photosInput = document.getElementById('analysis-photos');
    const photos = photosInput.files;
    
    if (!photos || photos.length === 0) {
        showToast('Selecciona al menos una foto', 'error');
        return;
    }
    
    if (photos.length > 5) {
        showToast('Máximo 5 fotos permitidas', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('itemId', selectedItemIdForAnalysis);
    for (let i = 0; i < photos.length; i++) {
        formData.append('photos', photos[i]);
    }
    
    try {
        document.getElementById('analysis-loading').style.display = 'block';
        document.getElementById('analysis-result').style.display = 'none';
        
        const response = await fetch('/api/image-analysis/analyze', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('analysis-description').textContent = result.analysis.description;
            document.getElementById('analysis-edit-description').value = result.analysis.description;
            document.getElementById('analysis-result').style.display = 'block';
            document.getElementById('save-analysis-btn').style.display = 'inline-block';
            showToast('Análisis completado', 'success');
        } else {
            showToast('Error en el análisis: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error analizando fotos:', error);
        showToast('Error al analizar las fotos', 'error');
    } finally {
        document.getElementById('analysis-loading').style.display = 'none';
    }
}

async function saveAnalysisDescription() {
    if (!selectedItemIdForAnalysis) {
        showToast('No hay artículo seleccionado', 'error');
        return;
    }
    
    const description = document.getElementById('analysis-edit-description').value.trim();
    
    if (!description) {
        showToast('La descripción no puede estar vacía', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/image-analysis/save-description', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                itemId: selectedItemIdForAnalysis,
                autoDescription: description
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Descripción guardada correctamente', 'success');
            // Recargar la lista de artículos
            loadItems();
        } else {
            showToast('Error al guardar: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error guardando descripción:', error);
        showToast('Error al guardar la descripción', 'error');
    }
}

function toggleAnalysisSection() {
    const body = document.getElementById('analysis-section-body');
    const icon = document.getElementById('analysis-toggle-icon');
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

function toggleLabelsSection() {
    const body = document.getElementById('labels-section-body');
    const icon = document.getElementById('labels-toggle-icon');
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

function toggleContactLabelsSection() {
    const body = document.getElementById('contact-labels-section-body');
    const icon = document.getElementById('contact-labels-toggle-icon');
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

function toggleAIConfig() {
    const body = document.getElementById('ai-config-body');
    const icon = document.getElementById('ai-config-toggle-icon');
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

function initAIConfig() {
    // Cargar configuración existente
    loadAIConfig();
    
    // Event listeners para checkboxes
    const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', handleAIProviderChange);
    });
    
    // Event listener para botón de guardar
    document.getElementById('save-ai-config-btn').addEventListener('click', saveAIConfig);
}

function handleAIProviderChange() {
    const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
    const configs = {
        'google': 'google-vision-config',
        'aws': 'aws-rekognition-config',
        'azure': 'azure-vision-config',
        'openai': 'openai-vision-config'
    };
    
    // Ocultar todas las configuraciones
    Object.values(configs).forEach(configId => {
        document.getElementById(configId).style.display = 'none';
    });
    
    // Mostrar la configuración del proveedor seleccionado
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            const configId = configs[checkbox.value];
            if (configId) {
                document.getElementById(configId).style.display = 'block';
            }
        }
    });
}

async function loadAIConfig() {
    try {
        const response = await fetch('/api/config/ai');
        const config = await response.json();
        
        if (config.success) {
            // Establecer checkboxes
            const provider = config.data.provider || 'google';
            const checkbox = document.querySelector(`input[name="ai-provider"][value="${provider}"]`);
            if (checkbox) {
                checkbox.checked = true;
            }
            
            // Establecer configuraciones específicas
            if (config.data.google) {
                document.getElementById('google-vision-project').value = config.data.google.projectId || '';
            }
            if (config.data.aws) {
                document.getElementById('aws-region').value = config.data.aws.region || 'us-east-1';
            }
            
            // Mostrar configuración del proveedor actual
            handleAIProviderChange();
        }
    } catch (error) {
        console.error('Error cargando configuración de IA:', error);
    }
}

async function saveAIConfig() {
    try {
        const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
        let provider = 'google';
        
        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                provider = checkbox.value;
            }
        });
        
        const config = {
            provider: provider
        };
        
        // Recopilar configuraciones específicas
        if (provider === 'google') {
            config.google = {
                projectId: document.getElementById('google-vision-project').value
            };
        } else if (provider === 'aws') {
            config.aws = {
                accessKeyId: document.getElementById('aws-access-key').value,
                secretAccessKey: document.getElementById('aws-secret-key').value,
                region: document.getElementById('aws-region').value
            };
        } else if (provider === 'azure') {
            config.azure = {
                endpoint: document.getElementById('azure-endpoint').value,
                key: document.getElementById('azure-key').value
            };
        } else if (provider === 'openai') {
            config.openai = {
                apiKey: document.getElementById('openai-api-key').value
            };
        }
        
        const response = await fetch('/api/config/ai', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(config)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Configuración de IA guardada correctamente', 'success');
        } else {
            showToast('Error al guardar configuración: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error guardando configuración de IA:', error);
        showToast('Error al guardar la configuración', 'error');
    }
}

// Actualizar la función handleAIProviderChange para incluir Google Lens
function handleAIProviderChange() {
    const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
    const configs = {
        'google': 'google-vision-config',
        'aws': 'aws-rekognition-config',
        'azure': 'azure-vision-config',
        'openai': 'openai-vision-config',
        'google-lens': 'google-lens-config'
    };
    
    // Ocultar todas las configuraciones
    Object.values(configs).forEach(configId => {
        document.getElementById(configId).style.display = 'none';
    });
    
    // Mostrar la configuración del proveedor seleccionado
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            const configId = configs[checkbox.value];
            if (configId) {
                document.getElementById(configId).style.display = 'block';
            }
        }
    });
}

// Actualizar la función saveAIConfig para incluir Google Lens
async function saveAIConfig() {
    try {
        const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
        let provider = 'google';
        
        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                provider = checkbox.value;
            }
        });
        
        const config = {
            provider: provider
        };
        
        // Recopilar configuraciones específicas
        if (provider === 'google') {
            config.google = {
                projectId: document.getElementById('google-vision-project').value
            };
        } else if (provider === 'aws') {
            config.aws = {
                accessKeyId: document.getElementById('aws-access-key').value,
                secretAccessKey: document.getElementById('aws-secret-key').value,
                region: document.getElementById('aws-region').value
            };
        } else if (provider === 'azure') {
            config.azure = {
                endpoint: document.getElementById('azure-endpoint').value,
                key: document.getElementById('azure-key').value
            };
        } else if (provider === 'openai') {
            config.openai = {
                apiKey: document.getElementById('openai-api-key').value
            };
        } else if (provider === 'google-lens') {
            config.googleLens = {
                apiKey: document.getElementById('google-lens-api-key').value,
                searchType: document.getElementById('google-lens-search-type').value
            };
        }
        
        const response = await fetch('/api/config/ai', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(config)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Configuración de IA guardada correctamente', 'success');
        } else {
            showToast('Error al guardar configuración: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error guardando configuración de IA:', error);
        showToast('Error al guardar la configuración', 'error');
    }
}

// Actualizar la función handleAIProviderChange para incluir nuevos proveedores
function handleAIProviderChange() {
    const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
    const configs = {
        'google': 'google-vision-config',
        'aws': 'aws-rekognition-config',
        'azure': 'azure-vision-config',
        'openai': 'openai-vision-config',
        'google-lens': 'google-lens-config',
        'clarifai': 'clarifai-config',
        'moondream': 'moondream-config',
        'reka': 'reka-config'
    };
    
    // Ocultar todas las configuraciones
    Object.values(configs).forEach(configId => {
        document.getElementById(configId).style.display = 'none';
    });
    
    // Mostrar la configuración del proveedor seleccionado
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            const configId = configs[checkbox.value];
            if (configId) {
                document.getElementById(configId).style.display = 'block';
            }
        }
    });
}

// Actualizar la función saveAIConfig para incluir nuevos proveedores
async function saveAIConfig() {
    try {
        const checkboxes = document.querySelectorAll('input[name="ai-provider"]');
        let provider = 'google';
        
        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                provider = checkbox.value;
            }
        });
        
        const config = {
            provider: provider
        };
        
        // Recopilar configuraciones específicas
        if (provider === 'google') {
            config.google = {
                projectId: document.getElementById('google-vision-project').value
            };
        } else if (provider === 'aws') {
            config.aws = {
                accessKeyId: document.getElementById('aws-access-key').value,
                secretAccessKey: document.getElementById('aws-secret-key').value,
                region: document.getElementById('aws-region').value
            };
        } else if (provider === 'azure') {
            config.azure = {
                endpoint: document.getElementById('azure-endpoint').value,
                key: document.getElementById('azure-key').value
            };
        } else if (provider === 'openai') {
            config.openai = {
                apiKey: document.getElementById('openai-api-key').value
            };
        } else if (provider === 'google-lens') {
            config.googleLens = {
                apiKey: document.getElementById('google-lens-api-key').value,
                searchType: document.getElementById('google-lens-search-type').value
            };
        } else if (provider === 'clarifai') {
            config.clarifai = {
                apiKey: document.getElementById('clarifai-api-key').value
            };
        } else if (provider === 'moondream') {
            config.moondream = {
                apiKey: document.getElementById('moondream-api-key').value
            };
        } else if (provider === 'reka') {
            config.reka = {
                apiKey: document.getElementById('reka-api-key').value
            };
        }
        
        const response = await fetch('/api/config/ai', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(config)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Configuración de IA guardada correctamente', 'success');
        } else {
            showToast('Error al guardar configuración: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error guardando configuración de IA:', error);
        showToast('Error al guardar la configuración', 'error');
    }
}

// ========================================
// CONFIGURACIÓN DE IA
// ========================================

function toggleAISection() {
    const body = document.getElementById('ai-section-body');
    const icon = document.getElementById('ai-section-toggle-icon');
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

function toggleProviderConfig(provider) {
    const body = document.getElementById(`${provider}-config-body`);
    const icon = document.getElementById(`${provider}-config-toggle-icon`);
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}

async function loadAIConfig() {
    try {
        const response = await fetch('/api/config/ai');
        const config = await response.json();
        
        if (config.success) {
            // Establecer IA activa
            const provider = config.data.provider || 'google';
            document.getElementById('active-ai-provider').value = provider;
            
            // Cargar configuraciones específicas
            if (config.data.google) {
                document.getElementById('google-vision-project').value = config.data.google.projectId || '';
            }
            if (config.data.aws) {
                document.getElementById('aws-access-key').value = config.data.aws.accessKeyId || '';
                document.getElementById('aws-secret-key').value = config.data.aws.secretAccessKey || '';
                document.getElementById('aws-region').value = config.data.aws.region || 'us-east-1';
            }
            if (config.data.azure) {
                document.getElementById('azure-endpoint').value = config.data.azure.endpoint || '';
                document.getElementById('azure-key').value = config.data.azure.key || '';
            }
            if (config.data.openai) {
                document.getElementById('openai-api-key').value = config.data.openai.apiKey || '';
            }
            if (config.data.googleLens) {
                document.getElementById('google-lens-api-key').value = config.data.googleLens.apiKey || '';
                document.getElementById('google-lens-search-type').value = config.data.googleLens.searchType || 'visual';
            }
            if (config.data.clarifai) {
                document.getElementById('clarifai-api-key').value = config.data.clarifai.apiKey || '';
            }
            if (config.data.moondream) {
                document.getElementById('moondream-api-key').value = config.data.moondream.apiKey || '';
            }
            if (config.data.reka) {
                document.getElementById('reka-api-key').value = config.data.reka.apiKey || '';
            }
        }
    } catch (error) {
        console.error('Error cargando configuración de IA:', error);
    }
}

async function saveProviderConfig(provider) {
    try {
        const config = {
            provider: document.getElementById('active-ai-provider').value
        };
        
        // Recopilar configuración específica del proveedor
        switch (provider) {
            case 'google':
                config.google = {
                    projectId: document.getElementById('google-vision-project').value
                };
                break;
            case 'aws':
                config.aws = {
                    accessKeyId: document.getElementById('aws-access-key').value,
                    secretAccessKey: document.getElementById('aws-secret-key').value,
                    region: document.getElementById('aws-region').value
                };
                break;
            case 'azure':
                config.azure = {
                    endpoint: document.getElementById('azure-endpoint').value,
                    key: document.getElementById('azure-key').value
                };
                break;
            case 'openai':
                config.openai = {
                    apiKey: document.getElementById('openai-api-key').value
                };
                break;
            case 'google-lens':
                config.googleLens = {
                    apiKey: document.getElementById('google-lens-api-key').value,
                    searchType: document.getElementById('google-lens-search-type').value
                };
                break;
            case 'clarifai':
                config.clarifai = {
                    apiKey: document.getElementById('clarifai-api-key').value
                };
                break;
            case 'moondream':
                config.moondream = {
                    apiKey: document.getElementById('moondream-api-key').value
                };
                break;
            case 'reka':
                config.reka = {
                    apiKey: document.getElementById('reka-api-key').value
                };
                break;
        }
        
        const response = await fetch('/api/config/ai', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(config)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(`Configuración de ${provider} guardada correctamente`, 'success');
        } else {
            showToast('Error al guardar configuración: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('Error guardando configuración de IA:', error);
        showToast('Error al guardar la configuración', 'error');
    }
}

function initAIConfig() {
    // Cargar configuración existente
    loadAIConfig();
    
    // Event listener para cambio de IA activa
    document.getElementById('active-ai-provider').addEventListener('change', function() {
        showToast(`IA activa cambiada a: ${this.value}`, 'info');
    });
}

function toggleSettingsSection(sectionId) {
    const body = document.getElementById(`${sectionId}-section-body`);
    const icon = document.getElementById(`${sectionId}-toggle-icon`);
    
    if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
    } else {
        body.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
    }
}
