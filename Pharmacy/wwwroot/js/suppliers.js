(function () {
    const modalEl = document.getElementById('supplierModal');
    const modal = modalEl ? new bootstrap.Modal(modalEl) : null;

    async function loadSuppliers() {
        const tbody = document.getElementById('suppliersTableBody');
        try {
            const suppliers = await PharmacyApi.getSuppliers();
            if (!suppliers.length) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">No suppliers</td></tr>';
                return;
            }

            tbody.innerHTML = suppliers.map(s => `
                <tr>
                    <td>${s.id}</td>
                    <td>${s.name}</td>
                    <td>${s.phone || '—'}</td>
                    <td>${s.address || '—'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary edit-btn"
                            data-id="${s.id}" data-name="${s.name}"
                            data-phone="${s.phone || ''}" data-address="${s.address || ''}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${s.id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>`).join('');

            tbody.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.getElementById('supplierModalTitle').textContent = 'Edit Supplier';
                    document.getElementById('supplierId').value = btn.dataset.id;
                    document.getElementById('supplierName').value = btn.dataset.name;
                    document.getElementById('supplierPhone').value = btn.dataset.phone;
                    document.getElementById('supplierAddress').value = btn.dataset.address;
                    modal?.show();
                });
            });

            tbody.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', () => deleteSupplier(parseInt(btn.dataset.id)));
            });
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-danger text-center">${e.message}</td></tr>`;
        }
    }

    async function saveSupplier() {
        const id = document.getElementById('supplierId').value;
        const data = {
            name: document.getElementById('supplierName').value.trim(),
            phone: document.getElementById('supplierPhone').value.trim() || null,
            address: document.getElementById('supplierAddress').value.trim() || null
        };

        try {
            if (id) {
                await PharmacyApi.updateSupplier(id, data);
                showToast('Supplier updated');
            } else {
                await PharmacyApi.createSupplier(data);
                showToast('Supplier created');
            }
            modal?.hide();
            document.getElementById('supplierForm').reset();
            await loadSuppliers();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function deleteSupplier(id) {
        if (!confirm('Delete this supplier?')) return;
        try {
            await PharmacyApi.deleteSupplier(id);
            showToast('Supplier deleted');
            await loadSuppliers();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    document.getElementById('addSupplierBtn')?.addEventListener('click', () => {
        document.getElementById('supplierModalTitle').textContent = 'Add Supplier';
        document.getElementById('supplierForm').reset();
        document.getElementById('supplierId').value = '';
    });

    document.getElementById('saveSupplierBtn')?.addEventListener('click', saveSupplier);
    document.addEventListener('DOMContentLoaded', loadSuppliers);
})();
