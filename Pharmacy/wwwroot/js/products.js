(function () {
    let products = [];
    let categories = [];
    let searchTimer = null;
    const modalEl = document.getElementById('productModal');
    const modal = modalEl ? new bootstrap.Modal(modalEl) : null;

    async function init() {
        await loadCategories();
        await loadProducts();
        bindEvents();
    }

    async function loadCategories() {
        categories = await PharmacyApi.getCategories();
        const select = document.getElementById('productCategoryId');
        if (select) {
            select.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        }
    }

    async function loadProducts() {
        const search = document.getElementById('productSearch')?.value || '';
        const tbody = document.getElementById('productsTableBody');
        const isAdmin = window.PharmacyApp?.isAdmin;
        const cols = isAdmin ? 7 : 6;

        try {
            products = await PharmacyApi.getProducts(search);
            if (!products.length) {
                tbody.innerHTML = `<tr><td colspan="${cols}" class="text-center py-4 text-muted">No products</td></tr>`;
                return;
            }

            tbody.innerHTML = products.map(p => `
                <tr>
                    <td><img src="${productImage(p.imagePath)}" width="50" height="50" style="object-fit:contain" onerror="this.src='/images/default-product.svg'" /></td>
                    <td><strong>${p.name}</strong><br><small class="text-muted">${p.description?.substring(0, 50) || ''}</small></td>
                    <td>${p.category?.name || '—'}</td>
                    <td>${formatCurrency(p.price)}</td>
                    <td><span class="badge ${stockBadgeClass(p.quantity)}">${p.quantity}</span></td>
                    <td>${p.expiryDate ? new Date(p.expiryDate).toLocaleDateString() : '—'}</td>
                    ${isAdmin ? `
                    <td>
                        <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${p.id}"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${p.id}"><i class="bi bi-trash"></i></button>
                    </td>` : ''}
                </tr>`).join('');

            if (isAdmin) {
                tbody.querySelectorAll('.edit-btn').forEach(btn =>
                    btn.addEventListener('click', () => openEdit(parseInt(btn.dataset.id))));
                tbody.querySelectorAll('.delete-btn').forEach(btn =>
                    btn.addEventListener('click', () => deleteProduct(parseInt(btn.dataset.id))));
            }
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="${cols}" class="text-danger text-center">${e.message}</td></tr>`;
        }
    }

    function openAdd() {
        document.getElementById('productModalTitle').textContent = 'Add Product';
        document.getElementById('productForm').reset();
        document.getElementById('productId').value = '';
        modal?.show();
    }

    function openEdit(id) {
        const p = products.find(x => x.id === id);
        if (!p) return;
        document.getElementById('productModalTitle').textContent = 'Edit Product';
        document.getElementById('productId').value = p.id;
        document.getElementById('productName').value = p.name;
        document.getElementById('productDescription').value = p.description;
        document.getElementById('productPrice').value = p.price;
        document.getElementById('productQuantity').value = p.quantity;
        document.getElementById('productBuyPrice').value = p.buyPrice ?? '';
        document.getElementById('productCategoryId').value = p.categoryId;
        document.getElementById('productExpiryDate').value = p.expiryDate
            ? new Date(p.expiryDate).toISOString().split('T')[0] : '';
        modal?.show();
    }

    async function saveProduct() {
        const id = document.getElementById('productId').value;
        const formData = new FormData();
        formData.append('Name', document.getElementById('productName').value);
        formData.append('Description', document.getElementById('productDescription').value);
        formData.append('Price', document.getElementById('productPrice').value);
        formData.append('Quantity', document.getElementById('productQuantity').value);
        formData.append('CategoryId', document.getElementById('productCategoryId').value);

        const buyPrice = document.getElementById('productBuyPrice').value;
        if (buyPrice) formData.append('BuyPrice', buyPrice);

        const expiry = document.getElementById('productExpiryDate').value;
        if (expiry) formData.append('ExpiryDate', expiry);

        const image = document.getElementById('productImage').files[0];
        if (image) formData.append('imageFile', image);

        try {
            if (id) {
                formData.append('Id', id);
                await PharmacyApi.updateProduct(id, formData);
                showToast('Product updated');
            } else {
                await PharmacyApi.createProduct(formData);
                showToast('Product created');
            }
            modal?.hide();
            await loadProducts();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function deleteProduct(id) {
        if (!confirm('Delete this product?')) return;
        try {
            await PharmacyApi.deleteProduct(id);
            showToast('Product deleted');
            await loadProducts();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    function bindEvents() {
        document.getElementById('productSearch')?.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(loadProducts, 300);
        });
        document.getElementById('addProductBtn')?.addEventListener('click', openAdd);
        document.getElementById('saveProductBtn')?.addEventListener('click', saveProduct);
    }

    document.addEventListener('DOMContentLoaded', init);
})();
