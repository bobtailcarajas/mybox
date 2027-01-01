// ========================================
// API CLIENT
// ========================================

class API {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (this.token) {
            config.headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, config);
            
            if (response.status === 401 || response.status === 403) {
                this.clearToken();
                window.location.reload();
                throw new Error('Sesión expirada');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en la solicitud');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Autenticación
    async login(username, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        this.setToken(data.token);
        return data;
    }

    async getProfile() {
        return this.request('/auth/profile');
    }

    async changePassword(currentPassword, newPassword) {
        return this.request('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword })
        });
    }

    // Artículos
    async getItems(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/items?${queryString}`);
    }

    async getItem(id) {
        return this.request(`/items/${id}`);
    }

    async createItem(item) {
        return this.request('/items', {
            method: 'POST',
            body: JSON.stringify(item)
        });
    }

    async updateItem(id, item) {
        return this.request(`/items/${id}`, {
            method: 'PUT',
            body: JSON.stringify(item)
        });
    }

    async deleteItem(id) {
        return this.request(`/items/${id}`, {
            method: 'DELETE'
        });
    }

    async getQRCode(id) {
        return this.request(`/items/${id}/qr`);
    }

    async scanCode(code) {
        return this.request('/items/scan', {
            method: 'POST',
            body: JSON.stringify({ code })
        });
    }

    async getScanHistory(limit = 20) {
        return this.request(`/items/scan-history?limit=${limit}`);
    }

    async getItemStats() {
        return this.request('/items/stats/overview');
    }

    // Categorías
    async getCategories() {
        return this.request('/categories');
    }

    async createCategory(category) {
        return this.request('/categories', {
            method: 'POST',
            body: JSON.stringify(category)
        });
    }

    async updateCategory(id, category) {
        return this.request(`/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify(category)
        });
    }

    async deleteCategory(id) {
        return this.request(`/categories/${id}`, {
            method: 'DELETE'
        });
    }

    // Ubicaciones
    async getLocations() {
        return this.request('/locations');
    }

    async createLocation(location) {
        return this.request('/locations', {
            method: 'POST',
            body: JSON.stringify(location)
        });
    }

    async updateLocation(id, location) {
        return this.request(`/locations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(location)
        });
    }

    async deleteLocation(id) {
        return this.request(`/locations/${id}`, {
            method: 'DELETE'
        });
    }

    async getLocationQR(id) {
        return this.request(`/locations/${id}/qr`);
    }

    async generateLocationQR(id) {
        return this.request(`/locations/${id}/generate-qr`, {
            method: 'POST'
        });
    }

    async deleteLocationQR(id) {
        return this.request(`/locations/${id}/qr`, {
            method: 'DELETE'
        });
    }

    // Ventas
    async getSales(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/sales?${queryString}`);
    }

    async createSale(sale) {
        return this.request('/sales', {
            method: 'POST',
            body: JSON.stringify(sale)
        });
    }

    async getSalesStats(period = 'month') {
        return this.request(`/sales/stats/summary?period=${period}`);
    }

    // Compras
    async getPurchases(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/purchases?${queryString}`);
    }

    async createPurchase(purchase) {
        return this.request('/purchases', {
            method: 'POST',
            body: JSON.stringify(purchase)
        });
    }

    async getPurchasesStats(period = 'month') {
        return this.request(`/purchases/stats/summary?period=${period}`);
    }

    // Contactos
    async getContacts(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/contacts?${queryString}`);
    }

    async getContact(id) {
        return this.request(`/contacts/${id}`);
    }

    async getContactQRCode(id) {
        return this.request(`/contacts/${id}/qr`);
    }

    async createContact(contact) {
        return this.request('/contacts', {
            method: 'POST',
            body: JSON.stringify(contact)
        });
    }

    async updateContact(id, contact) {
        return this.request(`/contacts/${id}`, {
            method: 'PUT',
            body: JSON.stringify(contact)
        });
    }

    async deleteContact(id) {
        return this.request(`/contacts/${id}`, {
            method: 'DELETE'
        });
    }

    // Fotos
    async getItemPhotos(itemId) {
        return this.request(`/photos/item/${itemId}`);
    }

    async uploadPhoto(itemId, formData) {
        const response = await fetch(`${this.baseURL}/photos/item/${itemId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Error al subir foto');
        }
        
        return response.json();
    }

    async deletePhoto(photoId) {
        return this.request(`/photos/${photoId}`, {
            method: 'DELETE'
        });
    }

    async setPrimaryPhoto(photoId) {
        return this.request(`/photos/${photoId}/primary`, {
            method: 'PUT'
        });
    }

    // Actualizaciones
    async checkVersion() {
        return this.request('/updates/version');
    }

    // Comprobar si el servidor se ha reiniciado (nueva compilación disponible)
    async checkBuild() {
        return this.request('/build');
    }

    async checkForUpdates() {
        return this.request('/updates/check');
    }

    async performUpdate() {
        return this.request('/updates/update', {
            method: 'POST'
        });
    }

    // Configuración
    async getConfig() {
        return this.request('/config');
    }

    async updateConfig(config) {
        return this.request('/config', {
            method: 'PUT',
            body: JSON.stringify(config)
        });
    }

    async getFieldVisibility() {
        return this.request('/config/fields/visibility');
    }

    // Exportar/Importar configuración
    async exportConfig() {
        const response = await fetch(`${this.baseURL}/config/export`, {
            headers: {
                'Authorization': `Bearer ${this.token}`
            }
        });
        return response.blob();
    }

    async importConfig(file) {
        const text = await file.text();
        const data = JSON.parse(text);
        
        if (!data.config || typeof data.config !== 'object') {
            throw new Error('Archivo de configuración inválido');
        }
        
        return this.request('/config/import', {
            method: 'POST',
            body: JSON.stringify({ config: data.config })
        });
    }

    // Importar/Exportar
    async exportJSON() {
        const response = await fetch(`${this.baseURL}/import-export/export/json`, {
            headers: {
                'Authorization': `Bearer ${this.token}`
            }
        });
        return response.blob();
    }

    async exportCSV() {
        const response = await fetch(`${this.baseURL}/import-export/export/csv`, {
            headers: {
                'Authorization': `Bearer ${this.token}`
            }
        });
        return response.blob();
    }

    async importJSON(file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${this.baseURL}/import-export/import/json`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.token}`
            },
            body: formData
        });

        return response.json();
    }

    async importCSV(file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${this.baseURL}/import-export/import/csv`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.token}`
            },
            body: formData
        });

        return response.json();
    }

    // Notificaciones
    async getNotificationsHistory() {
        return this.request('/notifications/history');
    }

    async testSMTPConfig() {
        return this.request('/notifications/smtp-test', {
            method: 'POST'
        });
    }

    async saveSMTPConfig(config) {
        return this.request('/notifications/smtp-config', {
            method: 'POST',
            body: JSON.stringify(config)
        });
    }

    async sendTestNotification() {
        return this.request('/notifications/send', {
            method: 'POST',
            body: JSON.stringify({
                recipient: 'admin@example.com',
                subject: 'Prueba de Notificación - MyBox',
                message: 'Esta es una notificación de prueba desde MyBox v1.4.0'
            })
        });
    }

    // Reportes
    async getReportDashboard() {
        return this.request('/reports/dashboard');
    }

    async getReportInventory(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/reports/inventory?${queryString}`);
    }

    async getReportSales(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/reports/sales?${queryString}`);
    }

    async getReportPurchases(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/reports/purchases?${queryString}`);
    }

    async getReportInventoryValue(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/reports/inventory-value?${queryString}`);
    }

    async getReportLowStock() {
        return this.request('/reports/low-stock');
    }

    // Etiquetas de envío
    async getShippingLabel(contactId) {
        const response = await fetch(`${this.baseURL}/shipping-labels/contact/${contactId}`, {
            headers: {
                'Authorization': `Bearer ${this.token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Error al generar etiqueta de envío');
        }
        
        return response.blob();
    }

    async getShippingLabelBatch(contactIds) {
        const response = await fetch(`${this.baseURL}/shipping-labels/batch`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.token}`
            },
            body: JSON.stringify({ contactIds })
        });
        
        if (!response.ok) {
            throw new Error('Error al generar etiquetas en lote');
        }
        
        return response.blob();
    }

    // Plantillas de etiquetas
    async getLabelTemplates() {
        return this.request('/label-templates');
    }

    async saveLabelTemplate(name, content) {
        return this.request('/label-templates', {
            method: 'POST',
            body: JSON.stringify({ name, content })
        });
    }

    async deleteLabelTemplate(id) {
        return this.request(`/label-templates/${id}`, {
            method: 'DELETE'
        });
    }

    // Descargar blob
    downloadBlob(blob, filename) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }
}

// Instancia global
const api = new API();