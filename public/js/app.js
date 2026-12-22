// ========================================
// APLICACIÓN PRINCIPAL - PARTE 1: INICIALIZACIÓN
// ========================================

let currentPage = 'dashboard';
let categories = [];
let locations = [];
let config = {};
let items = [];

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
}

async function loadInitialData() {
    try {
        await Promise.all([
            loadCategories(),
            loadLocations(),
            loadConfig(),
            loadDashboard()
        ]);
    } catch (error) {
        showToast('Error al cargar datos iniciales', 'error');
    }
}

// ========================================
// PARTE 2: EVENT LISTENERS
// ========================================

function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            navigateTo(page);
        });
    });
    
    // Mobile menu
    document.getElementById('mobile-menu-toggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('mobile-open');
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
    
    // Categories
    document.getElementById('add-category-btn').addEventListener('click', () => showCategoryModal());
    
    // Locations
    document.getElementById('add-location-btn').addEventListener('click', () => showLocationModal());
    
    // QR Scanner
    document.getElementById('qr-manual-search').addEventListener('click', handleManualQRScan);
    
    // Import/Export
    document.getElementById('export-json').addEventListener('click', handleExportJSON);
    document.getElementById('export-csv').addEventListener('click', handleExportCSV);
    document.getElementById('import-form').addEventListener('submit', handleImport);
    
    // Settings
    document.getElementById('setting-theme').addEventListener('change', handleThemeChange);
    document.getElementById('setting-language').addEventListener('change', handleLanguageChange);
    document.getElementById('change-password-form').addEventListener('submit', handleChangePassword);
    
    // Field visibility checkboxes
    document.querySelectorAll('#field-visibility input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', handleFieldVisibilityChange);
    });
    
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
// PARTE 4: NAVEGACIÓN
// ========================================

function navigateTo(page) {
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
        'locations': 'Ubicaciones',
        'categories': 'Categorías',
        'qr-scanner': 'Escanear QR',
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
            break;
        case 'sales':
            loadSales();
            break;
        case 'locations':
            loadLocationsList();
            break;
        case 'categories':
            loadCategoriesList();
            break;
        case 'qr-scanner':
            startQRScanner();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// ========================================
// PARTE 5: DASHBOARD
// ========================================

async function loadDashboard() {
    try {
        const stats = await api.getItemStats();
        
        document.getElementById('stat-total-items').textContent = stats.total_items || 0;
        document.getElementById('stat-total-value').textContent = '€' + (stats.total_value || 0).toFixed(2);
        document.getElementById('stat-low-stock').textContent = stats.low_stock || 0;
        document.getElementById('stat-total-sales').textContent = stats.total_sales || 0;
        
        // Load recent items
        const recentItems = await api.getItems({ limit: 5 });
        displayRecentItems(recentItems.slice(0, 5));
    } catch (error) {
        showToast('Error al cargar dashboard', 'error');
    }
}

function displayRecentItems(items) {
    const container = document.getElementById('recent-items');
    
    if (items.length === 0) {
        container.innerHTML = '<p class="text-muted">No hay artículos recientes</p>';
        return;
    }
    
    container.innerHTML = items.map(item => `
        <div class="grid-card">
            <div class="grid-card-header">
                <div class="grid-card-title">${item.name}</div>
                <div class="grid-card-actions">
                    <button class="btn btn-sm" onclick="viewItem(${item.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
            <div class="grid-card-body">
                <p>SKU: ${item.sku || 'N/A'}</p>
                <p>Stock: ${item.quantity}</p>
                <p>Precio: €${item.purchase_price || 0}</p>
            </div>
        </div>
    `).join('');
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
    document.body.className = `theme-${config.theme || 'dark'}`;
    
    // Apply language (placeholder)
    // Apply field visibility
    updateFieldVisibility();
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
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No hay ventas registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = sales.map(sale => `
        <tr>
            <td>${new Date(sale.sale_date).toLocaleDateString()}</td>
            <td>${sale.item_name}</td>
            <td>${sale.quantity}</td>
            <td>€${sale.unit_price.toFixed(2)}</td>
            <td><strong>€${sale.total_price.toFixed(2)}</strong></td>
            <td>${sale.buyer_name || 'N/A'}</td>
        </tr>
    `).join('');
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

// ========================================
// PARTE 12: ESCÁNER QR
// ========================================

let qrStream = null;

function startQRScanner() {
    const video = document.getElementById('qr-video');
    const canvas = document.getElementById('qr-canvas');
    
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
            .then(stream => {
                qrStream = stream;
                video.srcObject = stream;
                video.play();
                
                // Note: For actual QR scanning, you would use a library like jsQR
                // This is a placeholder for manual input
            })
            .catch(err => {
                console.error('Error accessing camera:', err);
                document.getElementById('qr-result').innerHTML = 
                    '<p class="text-muted">No se pudo acceder a la cámara. Usa la entrada manual.</p>';
            });
    }
}

function stopQRScanner() {
    if (qrStream) {
        qrStream.getTracks().forEach(track => track.stop());
        qrStream = null;
    }
}

async function handleManualQRScan() {
    const code = document.getElementById('qr-manual-input').value.trim();
    
    if (!code) {
        showToast('Introduce un código', 'warning');
        return;
    }
    
    try {
        const item = await api.scanCode(code);
        displayQRResult(item);
    } catch (error) {
        document.getElementById('qr-result').innerHTML = 
            `<div class="alert alert-error">${error.message}</div>`;
    }
}

function displayQRResult(item) {
    const resultDiv = document.getElementById('qr-result');
    
    resultDiv.innerHTML = `
        <div class="card mt-3">
            <div class="card-header">
                <h3><i class="fas fa-check-circle"></i> Artículo Encontrado</h3>
            </div>
            <div class="card-body">
                <p><strong>Nombre:</strong> ${item.name}</p>
                <p><strong>SKU:</strong> ${item.sku || 'N/A'}</p>
                <p><strong>Stock:</strong> ${item.quantity}</p>
                <p><strong>Ubicación:</strong> ${item.location_name || 'N/A'}</p>
                <p><strong>Precio:</strong> €${(item.purchase_price || 0).toFixed(2)}</p>
                <button class="btn btn-primary mt-2" onclick="viewItem(${item.id})">
                    <i class="fas fa-eye"></i> Ver Detalles
                </button>
            </div>
        </div>
    `;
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
}

function handleThemeChange(e) {
    const theme = e.target.value;
    config.theme = theme;
    document.body.className = `theme-${theme}`;
    saveConfig({ theme });
}

function handleLanguageChange(e) {
    const language = e.target.value;
    config.language = language;
    saveConfig({ language });
    showToast('Idioma actualizado (recarga la página para aplicar cambios)', 'info');
}

async function handleFieldVisibilityChange(e) {
    const field = e.target.dataset.field;
    const value = e.target.checked;
    
    config[field] = value.toString();
    await saveConfig({ [field]: value.toString() });
    updateFieldVisibility();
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