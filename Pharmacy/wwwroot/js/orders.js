(function () {
    async function init() {
        if (window.orderId) {
            await loadOrderDetails(window.orderId);
        } else {
            await loadOrders();
            document.getElementById('statusFilter')?.addEventListener('change', loadOrders);
        }
    }

    async function loadOrders() {
        const tbody = document.getElementById('ordersTableBody');
        const status = document.getElementById('statusFilter')?.value;

        try {
            const orders = await PharmacyApi.getOrders(status === '' ? null : parseInt(status));

            if (!orders.length) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">No orders found</td></tr>';
                return;
            }

            tbody.innerHTML = orders.map(o => `
                <tr>
                    <td>#${o.id}</td>
                    <td>${formatDate(o.orderDate)}</td>
                    <td>${o.user?.name || '—'}</td>
                    <td>${formatCurrency(o.totalAmount)}</td>
                    <td>${orderStatusBadge(o.status)}</td>
                    <td>
                        <a href="/Orders/Details/${o.id}" class="btn btn-sm btn-outline-primary">
                            <i class="bi bi-eye"></i> View
                        </a>
                    </td>
                </tr>`).join('');
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-danger text-center">${e.message}</td></tr>`;
        }
    }

    async function loadOrderDetails(id) {
        const summary = document.getElementById('orderSummary');
        const tbody = document.getElementById('orderDetailsBody');

        try {
            const order = await PharmacyApi.getOrder(id);

            summary.innerHTML = `
                <h5>Order #${order.id}</h5>
                <hr />
                <p class="mb-1"><strong>Date:</strong> ${formatDate(order.orderDate)}</p>
                <p class="mb-1"><strong>Cashier:</strong> ${order.user?.name || '—'}</p>
                <p class="mb-1"><strong>Status:</strong> ${orderStatusBadge(order.status)}</p>
                <p class="mb-0"><strong>Total:</strong> <span class="text-success fs-5">${formatCurrency(order.totalAmount)}</span></p>`;

            const details = order.orderDetails || [];
            tbody.innerHTML = details.length ? details.map(d => `
                <tr>
                    <td>${d.product?.name || 'Product #' + d.productId}</td>
                    <td>${d.quantity}</td>
                    <td>${formatCurrency(d.unitPrice)}</td>
                    <td>${formatCurrency(d.subTotal)}</td>
                </tr>`).join('') : '<tr><td colspan="4" class="text-center text-muted">No items</td></tr>';
        } catch (e) {
            summary.innerHTML = `<p class="text-danger">${e.message}</p>`;
        }
    }

    document.addEventListener('DOMContentLoaded', init);
})();
