(function () {
    const modalEl = document.getElementById('categoryModal');
    const modal = modalEl ? new bootstrap.Modal(modalEl) : null;
    const isAdmin = window.PharmacyApp?.isAdmin;

    async function loadCategories() {
        const tbody = document.getElementById('categoriesTableBody');
        const cols = isAdmin ? 3 : 2;
        try {
            const categories = await PharmacyApi.getCategories();
            if (!categories.length) {
                tbody.innerHTML = `<tr><td colspan="${cols}" class="text-center py-4 text-muted">No categories</td></tr>`;
                return;
            }

            tbody.innerHTML = categories.map(c => `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.name}</td>
                    ${isAdmin ? `
                    <td>
                        <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${c.id}" data-name="${c.name}"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${c.id}"><i class="bi bi-trash"></i></button>
                    </td>` : ''}
                </tr>`).join('');

            if (isAdmin) {
                tbody.querySelectorAll('.edit-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        document.getElementById('categoryModalTitle').textContent = 'Edit Category';
                        document.getElementById('categoryId').value = btn.dataset.id;
                        document.getElementById('categoryName').value = btn.dataset.name;
                        modal?.show();
                    });
                });
                tbody.querySelectorAll('.delete-btn').forEach(btn => {
                    btn.addEventListener('click', () => deleteCategory(parseInt(btn.dataset.id)));
                });
            }
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="${cols}" class="text-danger text-center">${e.message}</td></tr>`;
        }
    }

    async function saveCategory() {
        const id = document.getElementById('categoryId').value;
        const name = document.getElementById('categoryName').value.trim();
        if (!name) return;

        try {
            if (id) {
                await PharmacyApi.updateCategory(id, { id: parseInt(id), name });
                showToast('Category updated');
            } else {
                await PharmacyApi.createCategory({ name });
                showToast('Category created');
            }
            modal?.hide();
            document.getElementById('categoryForm').reset();
            await loadCategories();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    async function deleteCategory(id) {
        if (!confirm('Delete this category?')) return;
        try {
            await PharmacyApi.deleteCategory(id);
            showToast('Category deleted');
            await loadCategories();
        } catch (e) {
            showToast(e.message, 'danger');
        }
    }

    document.getElementById('addCategoryBtn')?.addEventListener('click', () => {
        document.getElementById('categoryModalTitle').textContent = 'Add Category';
        document.getElementById('categoryForm').reset();
        document.getElementById('categoryId').value = '';
    });

    document.getElementById('saveCategoryBtn')?.addEventListener('click', saveCategory);
    document.addEventListener('DOMContentLoaded', loadCategories);
})();
