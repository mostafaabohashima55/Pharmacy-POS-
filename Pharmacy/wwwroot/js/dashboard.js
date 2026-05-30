(function () {
    let salesChart = null;

    async function init() {
        await Promise.all([
            loadStats(),
            loadRecentOrders(),
            loadLowStock(),
            loadSalesChart()
        ]);
    }

    async function loadStats() {
        try {
            const today = new Date().toISOString().split('T')[0];
            const [daily, products, lowStock] = await Promise.all([
                PharmacyApi.getDailySales(today),
                PharmacyApi.getProducts(),
                PharmacyApi.getLowStock(5)
            ]);

            document.getElementById('statTodaySales').textContent = daily.orderCount ?? 0;
            document.getElementById('statTodayRevenue').textContent = formatCurrency(daily.totalSales);
            document.getElementById('statTotalProducts').textContent = products.length;
            document.getElementById('statLowStock').textContent = lowStock.length;
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function loadRecentOrders() {
        const tbody = document.getElementById('recentOrdersBody');
        if (!tbody) return;

        try {
            const orders = await PharmacyApi.getOrders(1);
            const recent = orders.slice(0, 8);

            if (!recent.length) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">No orders yet</td></tr>';
                return;
            }

            tbody.innerHTML = recent.map(o => `
                <tr>
                    <td>#${o.id}</td>
                    <td>${formatDate(o.orderDate)}</td>
                    <td>${o.user?.name || '—'}</td>
                    <td>${formatCurrency(o.totalAmount)}</td>
                    <td>${orderStatusBadge(o.status)}</td>
                </tr>`).join('');
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-danger text-center">${e.message}</td></tr>`;
        }
    }

    async function loadLowStock() {
        const list = document.getElementById('lowStockList');
        if (!list) return;

        try {
            const items = await PharmacyApi.getLowStock(5);
            if (!items.length) {
                list.innerHTML = '<li class="list-group-item text-muted text-center">All stock levels OK</li>';
                return;
            }

            list.innerHTML = items.map(p => `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span>${p.productName}</span>
                    <span class="badge bg-danger">${p.quantity} left</span>
                </li>`).join('');
        } catch (e) {
            list.innerHTML = `<li class="list-group-item text-danger">${e.message}</li>`;
        }
    }

    async function loadSalesChart() {
        const canvas = document.getElementById('salesChart');
        if (!canvas || typeof Chart === 'undefined') return;

        const labels = [];
        const data = [];

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            labels.push(d.toLocaleDateString(undefined, { weekday: 'short' }));
            try {
                const report = await PharmacyApi.getDailySales(dateStr);
                data.push(report.totalSales || 0);
            } catch {
                data.push(0);
            }
        }

        if (salesChart) salesChart.destroy();
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
        const tickColor = isDark ? '#9ca3af' : '#6b7280';

        salesChart = new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Revenue (EGP)',
                    data,
                    backgroundColor: isDark ? 'rgba(45, 212, 191, 0.75)' : 'rgba(14, 147, 132, 0.7)',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: gridColor },
                        ticks: { color: tickColor }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: tickColor }
                    }
                }
            }
        });
    }

    document.addEventListener('DOMContentLoaded', init);
    window.addEventListener('themechange', () => loadSalesChart());
})();
