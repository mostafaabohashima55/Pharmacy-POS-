(function () {
    const STORAGE_KEY = 'pharmacy-theme';

    function getTheme() {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function updateToggleButton(theme) {
        const btn = document.getElementById('themeToggle');
        if (!btn) return;
        const icon = btn.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-fill';
        }
        btn.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('aria-label', btn.getAttribute('title'));
    }

    function applyTheme(theme) {
        const normalized = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', normalized);
        localStorage.setItem(STORAGE_KEY, normalized);
        updateToggleButton(normalized);
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: normalized } }));
    }

    function init() {
        const saved = localStorage.getItem(STORAGE_KEY) || 'light';
        applyTheme(saved);

        document.getElementById('themeToggle')?.addEventListener('click', () => {
            applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.PharmacyTheme = { applyTheme, getTheme };
})();
