(function () {
    let products = [];
    let lineIndex = 0;
    const detailModalEl = document.getElementById('purchaseDetailModal');
    const detailModal = detailModalEl ? new bootstrap.Modal(detailModalEl) : null;

    async function init() {
        await Promise.all([loadPurchases(), loadSuppliers(), loadProducts()]);
        document.getElementById('addLineBtn')?.addEventListener('click', addLine);
        document.getElementById('purchaseForm')?.addEventListener('submit', submitPurchase);
        addLine();
    }

    async function loadPurchases() {
        const tbody = document.getElementById('purchasesTableBody');
        try {
            const purchases = await PharmacyApi.getPurchases();
            if (!purchases.length) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">No purchases yet</td></tr>';
                return;
            }

            tbody.innerHTML = purchases.map(p => `
                <tr>
                    <td>#${p.id}</td>
                    <td>${formatDate(p.purchaseDate)}</td>
                    <td>${p.supplier?.name || '—'}</td>
                    <td>${formatCurrency(p.totalCost)}</td>
                    <td>${(p.purchaseDetails || []).length} item(s)</td>
                    <td>
                        <button type="button" class="btn btn-sm btn-outline-primary view-purchase-btn" data-id="${p.id}">
                            <i class="bi bi-eye"></i> View
                        </button>
                    </td>
                </tr>`).join('');

            tbody.querySelectorAll('.view-purchase-btn').forEach(btn => {
                btn.addEventListener('click', () => showPurchaseDetails(parseInt(btn.dataset.id)));
            });
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-danger text-center">${e.message}</td></tr>`;
        }
    }

    async function showPurchaseDetails(id) {
        const body = document.getElementById('purchaseDetailBody');
        const title = document.getElementById('purchaseDetailTitle');
        title.textContent = `Purchase #${id}`;
        body.innerHTML = '<p class="text-muted text-center py-4">Loading...</p>';
        detailModal?.show();

        try {
            const p = await PharmacyApi.getPurchase(id);
            const lines = p.purchaseDetails || [];
            let linesTotal = 0;

            const rows = lines.map(line => {
                const lineTotal = line.quantity * line.unitCost;
                linesTotal += lineTotal;
                return `
                    <tr>
                        <td>${line.product?.name || 'Product #' + line.productId}</td>
                        <td class="text-center">${line.quantity}</td>
                        <td class="text-end">${formatCurrency(line.unitCost)}</td>
                        <td class="text-end">${formatCurrency(lineTotal)}</td>
                    </tr>`;
            }).join('');

            body.innerHTML = `
                <div class="row g-3 mb-3">
                    <div class="col-md-6">
                        <p class="mb-1"><strong>Purchase ID:</strong> #${p.id}</p>
                        <p class="mb-1"><strong>Supplier:</strong> ${p.supplier?.name || '—'}</p>
                    </div>
                    <div class="col-md-6">
                        <p class="mb-1"><strong>Date:</strong> ${formatDate(p.purchaseDate)}</p>
                        <p class="mb-0"><strong>Total Cost:</strong> <span class="text-success">${formatCurrency(p.totalCost)}</span></p>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-bordered table-pos mb-0">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th class="text-center">Qty</th>
                                <th class="text-end">Unit Cost</th>
                                <th class="text-end">Line Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows || '<tr><td colspan="4" class="text-center text-muted">No line items</td></tr>'}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colspan="3" class="text-end">Grand Total</th>
                                <th class="text-end">${formatCurrency(p.totalCost)}</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>`;
        } catch (e) {
            body.innerHTML = `<p class="text-danger text-center">${e.message}</p>`;
        }
    }

    async function loadSuppliers() {
        const select = document.getElementById('purchaseSupplierId');
        const suppliers = await PharmacyApi.getSuppliers();
        select.innerHTML = '<option value="">Select supplier</option>' +
            suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    }

    async function loadProducts() {
        products = await PharmacyApi.getProducts();
    }

    function addLine() {
        const container = document.getElementById('purchaseLines');
        const idx = lineIndex++;
        const productOptions = products.map(p =>
            `<option value="${p.id}">${p.name} (stock: ${p.quantity})</option>`).join('');

        const row = document.createElement('div');
        row.className = 'row g-2 mb-2 purchase-line';
        row.dataset.idx = idx;
        row.innerHTML = `
            <div class="col-md-5">
                <select class="form-select product-select" required>
                    <option value="">Select product</option>${productOptions}
                </select>
            </div>
            <div class="col-md-3">
                <input type="number" class="form-control qty-input" min="1" value="1" placeholder="Qty" required />
            </div>
            <div class="col-md-3">
                <input type="number" class="form-control cost-input" step="0.01" min="0.01" placeholder="Unit cost" required />
            </div>
            <div class="col-md-1">
                <button type="button" class="btn btn-outline-danger btn-sm remove-line"><i class="bi bi-x"></i></button>
            </div>`;

        container.appendChild(row);
        row.querySelectorAll('input, select').forEach(el => el.addEventListener('input', updateTotal));
        row.querySelector('.remove-line').addEventListener('click', () => {
            row.remove();
            updateTotal();
        });
        updateTotal();
    }

    function updateTotal() {
        let total = 0;
        document.querySelectorAll('.purchase-line').forEach(row => {
            const qty = parseFloat(row.querySelector('.qty-input')?.value) || 0;
            const cost = parseFloat(row.querySelector('.cost-input')?.value) || 0;
            total += qty * cost;
        });
        document.getElementById('purchaseTotal').textContent = formatCurrency(total);
    }

    async function submitPurchase(e) {
        e.preventDefault();
        const supplierId = parseInt(document.getElementById('purchaseSupplierId').value);
        if (!supplierId) {
            showToast('Select a supplier', 'danger');
            return;
        }

        const lines = [];
        document.querySelectorAll('.purchase-line').forEach(row => {
            const productId = parseInt(row.querySelector('.product-select').value);
            const quantity = parseInt(row.querySelector('.qty-input').value);
            const unitCost = parseFloat(row.querySelector('.cost-input').value);
            if (productId && quantity > 0 && unitCost > 0) {
                lines.push({ productId, quantity, unitCost });
            }
        });

        if (!lines.length) {
            showToast('Add at least one valid line', 'danger');
            return;
        }

        try {
            await PharmacyApi.createPurchase({ supplierId, lines });
            showToast('Purchase created — stock updated');
            document.getElementById('purchaseForm').reset();
            document.getElementById('purchaseLines').innerHTML = '';
            lineIndex = 0;
            addLine();
            await loadPurchases();
            await loadProducts();
            bootstrap.Tab.getOrCreateInstance(document.querySelector('[data-bs-target="#historyTab"]')).show();
        } catch (err) {
            showToast(err.message, 'danger');
        }
    }

    document.addEventListener('DOMContentLoaded', init);
})();
