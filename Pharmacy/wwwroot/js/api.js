/**
 * Pharmacy POS API client
 */
const PharmacyApi = (() => {
    const base = '';

    async function request(url, options = {}) {
        const config = {
            credentials: 'same-origin',
            headers: {
                'Accept': 'application/json',
                ...(options.body && !(options.body instanceof FormData)
                    ? { 'Content-Type': 'application/json' }
                    : {}),
                ...options.headers
            },
            ...options
        };

        if (options.body && !(options.body instanceof FormData) && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        const response = await fetch(base + url, config);
        const contentType = response.headers.get('content-type') || '';
        let data = null;

        if (response.status === 204) {
            data = null;
        } else if (contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            if (!response.ok) {
                throw new Error(text || `Request failed (${response.status})`);
            }
            data = text;
        }

        if (!response.ok) {
            const message = data?.message || data?.title
                || (typeof data === 'string' ? data : null)
                || getModelErrors(data)
                || `Request failed (${response.status})`;
            throw new Error(message);
        }

        return data;
    }

    function getModelErrors(data) {
        if (!data?.errors) return null;
        return Object.values(data.errors).flat().join(' ');
    }

    return {
        // Products
        getProducts: (search, categoryId) => {
            const params = new URLSearchParams();
            if (search) params.set('search', search);
            if (categoryId) params.set('categoryId', categoryId);
            const q = params.toString();
            return request(`/api/products${q ? '?' + q : ''}`);
        },
        getProduct: (id) => request(`/api/products/${id}`),
        createProduct: (formData) => request('/api/products', { method: 'POST', body: formData }),
        updateProduct: (id, formData) => request(`/api/products/${id}`, { method: 'PUT', body: formData }),
        deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),

        // Categories
        getCategories: () => request('/api/categories'),
        createCategory: (data) => request('/api/categories', { method: 'POST', body: data }),
        updateCategory: (id, data) => request(`/api/categories/${id}`, { method: 'PUT', body: data }),
        deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),

        // Cart
        getCart: () => request('/api/cart'),
        addToCart: (productId, quantity = 1) =>
            request('/api/cart/add', { method: 'POST', body: { productId, quantity } }),
        updateCartQuantity: (id, quantity) =>
            request(`/api/cart/${id}/quantity`, { method: 'PUT', body: { quantity } }),
        removeFromCart: (id) => request(`/api/cart/${id}`, { method: 'DELETE' }),
        checkout: () => request('/api/cart/checkout', { method: 'POST' }),

        // Orders
        getOrders: (status) => {
            const q = status !== undefined && status !== null ? `?status=${status}` : '';
            return request(`/api/orders${q}`);
        },
        getOrder: (id) => request(`/api/orders/${id}`),

        // Suppliers
        getSuppliers: () => request('/api/suppliers'),
        createSupplier: (data) => request('/api/suppliers', { method: 'POST', body: data }),
        updateSupplier: (id, data) => request(`/api/suppliers/${id}`, { method: 'PUT', body: data }),
        deleteSupplier: (id) => request(`/api/suppliers/${id}`, { method: 'DELETE' }),

        // Purchases
        getPurchases: () => request('/api/purchases'),
        getPurchase: (id) => request(`/api/purchases/${id}`),
        createPurchase: (data) => request('/api/purchases', { method: 'POST', body: data }),

        // Reports
        getDailySales: (date) => {
            const q = date ? `?date=${date}` : '';
            return request(`/api/reports/daily-sales${q}`);
        },
        getMonthlySales: (year, month) =>
            request(`/api/reports/monthly-sales?year=${year}&month=${month}`),
        getBestSelling: (top = 5) => request(`/api/reports/best-selling?top=${top}`),
        getLowStock: (threshold = 5) => request(`/api/reports/low-stock?threshold=${threshold}`)
    };
})();

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) {
        alert(message);
        return;
    }
    const id = 'toast-' + Date.now();
    const bg = type === 'success' ? 'text-bg-success' : type === 'danger' ? 'text-bg-danger' : 'text-bg-warning';
    container.insertAdjacentHTML('beforeend', `
        <div id="${id}" class="toast align-items-center ${bg} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">${message}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>`);
    const el = document.getElementById(id);
    const toast = new bootstrap.Toast(el, { delay: 3500 });
    toast.show();
    el.addEventListener('hidden.bs.toast', () => el.remove());
}

function formatCurrency(amount) {
    return Number(amount || 0).toFixed(2) + ' EGP';
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString();
}

function productImage(path) {
    return path && path.trim() ? path : '/images/default-product.svg';
}

function stockBadgeClass(qty) {
    if (qty <= 0) return 'badge-stock-out';
    if (qty < 5) return 'badge-stock-low';
    return 'badge-stock-ok';
}

function orderStatusBadge(status) {
    const map = { 0: 'warning', 1: 'success', 2: 'danger' };
    const labels = { 0: 'Pending', 1: 'Completed', 2: 'Cancelled' };
    const s = typeof status === 'string' ? parseInt(status) : status;
    return `<span class="badge bg-${map[s] ?? 'secondary'}">${labels[s] ?? status}</span>`;
}
