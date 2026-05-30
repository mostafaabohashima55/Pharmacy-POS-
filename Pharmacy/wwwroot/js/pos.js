(function () {
    let products = [];
    let cart = [];
    let searchTimer = null;
    const checkoutModal = document.getElementById('checkoutModal')
        ? new bootstrap.Modal(document.getElementById('checkoutModal'))
        : null;

    async function init() {
        await loadCategories();
        await loadProducts();
        await loadCart();
        bindEvents();
    }

    async function loadCategories() {
        try {
            const categories = await PharmacyApi.getCategories();
            const select = document.getElementById('categoryFilter');
            categories.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.id;
                opt.textContent = c.name;
                select.appendChild(opt);
            });
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function loadProducts() {
        const search = document.getElementById('productSearch')?.value || '';
        const categoryId = document.getElementById('categoryFilter')?.value || '';
        try {
            products = await PharmacyApi.getProducts(search, categoryId || null);
            renderProducts();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    function renderProducts() {
        const grid = document.getElementById('productGrid');
        if (!products.length) {
            grid.innerHTML = `<div class="empty-state w-100"><i class="bi bi-inbox d-block"></i><p>No products found</p></div>`;
            return;
        }

        grid.innerHTML = products.map(p => {
            const outOfStock = p.quantity <= 0;
            const lowStock = p.quantity > 0 && p.quantity < 5;
            return `
                <div class="product-card ${outOfStock ? 'out-of-stock' : ''}" data-id="${p.id}" title="${outOfStock ? 'Out of stock' : 'Click to add'}">
                    <img src="${productImage(p.imagePath)}" alt="${p.name}" onerror="this.src='/images/default-product.svg'" />
                    <div class="name">${p.name}</div>
                    <div class="price">${formatCurrency(p.price)}</div>
                    <div class="stock ${lowStock ? 'low' : ''}">Stock: ${p.quantity}</div>
                </div>`;
        }).join('');

        grid.querySelectorAll('.product-card:not(.out-of-stock)').forEach(card => {
            card.addEventListener('click', () => addProduct(parseInt(card.dataset.id)));
        });
    }

    async function addProduct(productId) {
        try {
            await PharmacyApi.addToCart(productId, 1);
            showToast('Added to cart');
            await loadCart();
            await loadProducts();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function loadCart() {
        try {
            cart = await PharmacyApi.getCart();
            renderCart();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    function renderCart() {
        const container = document.getElementById('cartItems');
        const totalEl = document.getElementById('cartTotal');
        const checkoutBtn = document.getElementById('checkoutBtn');
        const clearBtn = document.getElementById('clearCartBtn');

        if (!cart.length) {
            container.innerHTML = `<div class="empty-state"><i class="bi bi-cart d-block"></i><p>Cart is empty</p></div>`;
            totalEl.textContent = formatCurrency(0);
            checkoutBtn.disabled = true;
            clearBtn.disabled = true;
            return;
        }

        let total = 0;
        container.innerHTML = cart.map(item => {
            const p = item.product || {};
            const lineTotal = (p.price || 0) * item.quantity;
            total += lineTotal;
            return `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${productImage(p.imagePath)}" alt="" onerror="this.src='/images/default-product.svg'" />
                    <div class="cart-item-info">
                        <div class="title">${p.name || 'Product'}</div>
                        <div class="text-muted small">${formatCurrency(p.price)} each</div>
                        <div class="qty-control mt-1">
                            <button class="btn btn-outline-secondary btn-sm qty-minus" type="button">-</button>
                            <span class="px-1">${item.quantity}</span>
                            <button class="btn btn-outline-secondary btn-sm qty-plus" type="button">+</button>
                        </div>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold">${formatCurrency(lineTotal)}</div>
                        <button class="btn btn-link btn-sm text-danger p-0 remove-item" type="button"><i class="bi bi-x-lg"></i></button>
                    </div>
                </div>`;
        }).join('');

        totalEl.textContent = formatCurrency(total);
        checkoutBtn.disabled = false;
        clearBtn.disabled = false;

        container.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.target.closest('.cart-item').dataset.id);
                const item = cart.find(c => c.id === id);
                if (item.quantity <= 1) await removeItem(id);
                else await updateQty(id, item.quantity - 1);
            });
        });

        container.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.target.closest('.cart-item').dataset.id);
                const item = cart.find(c => c.id === id);
                await updateQty(id, item.quantity + 1);
            });
        });

        container.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = parseInt(e.target.closest('.cart-item').dataset.id);
                await removeItem(id);
            });
        });
    }

    async function updateQty(id, qty) {
        try {
            await PharmacyApi.updateCartQuantity(id, qty);
            await loadCart();
            await loadProducts();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function removeItem(id) {
        try {
            await PharmacyApi.removeFromCart(id);
            await loadCart();
            await loadProducts();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function clearCart() {
        for (const item of [...cart]) {
            await PharmacyApi.removeFromCart(item.id);
        }
        await loadCart();
        await loadProducts();
    }

    function bindEvents() {
        document.getElementById('productSearch')?.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(loadProducts, 300);
        });
        document.getElementById('categoryFilter')?.addEventListener('change', loadProducts);

        document.getElementById('checkoutBtn')?.addEventListener('click', () => {
            document.getElementById('checkoutTotal').textContent =
                document.getElementById('cartTotal').textContent;
            checkoutModal?.show();
        });

        document.getElementById('confirmCheckoutBtn')?.addEventListener('click', async () => {
            const btn = document.getElementById('confirmCheckoutBtn');
            try {
                btn.disabled = true;
                const result = await PharmacyApi.checkout();
                checkoutModal?.hide();
                const orderId = result.orderId ?? result.id;
                showToast(`Sale completed! Order #${orderId} — ${formatCurrency(result.totalAmount)}`);
                cart = [];
                renderCart();
                await loadProducts();
            } catch (e) {
                showToast(e.message, 'danger');
            } finally {
                btn.disabled = false;
            }
        });

        document.getElementById('clearCartBtn')?.addEventListener('click', async () => {
            if (confirm('Clear all items from cart?')) await clearCart();
        });
    }

    document.addEventListener('DOMContentLoaded', init);
})();
