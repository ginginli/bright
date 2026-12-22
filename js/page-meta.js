/**
 * Apply wiki version and update dates from /data/site-meta.json.
 * Static HTML already carries the same values for crawlers.
 */
(function () {
    const MONTHS = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    function formatLong(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
        const [year, month, day] = iso.split('-').map(Number);
        return `${MONTHS[month - 1]} ${day}, ${year}`;
    }

    function currentPath() {
        let path = window.location.pathname || '/';
        if (path.endsWith('/index.html')) path = path.slice(0, -10);
        if (!path.endsWith('/')) path += '/';
        if (path === '//') path = '/';
        return path;
    }

    function setText(selector, value) {
        document.querySelectorAll(selector).forEach((el) => {
            if (el.tagName === 'TIME') el.setAttribute('datetime', el.getAttribute('datetime') || '');
            el.textContent = value;
        });
    }

    async function apply() {
        try {
            const response = await fetch('/data/site-meta.json', { cache: 'no-cache' });
            if (!response.ok) return;
            const meta = await response.json();
            const path = currentPath();
            const page = (meta.pages && meta.pages[path]) || {};
            const pageUpdated = page.updated || meta.siteUpdated;
            const pageUpdatedLong = formatLong(pageUpdated);
            const siteUpdatedLong = formatLong(meta.siteUpdated);

            setText('[data-site-version]', meta.wikiVersion);
            setText('[data-game-version]', meta.gameVersion);
            document.querySelectorAll('[data-site-updated]').forEach((el) => {
                if (el.tagName === 'TIME') el.setAttribute('datetime', meta.siteUpdated);
                el.textContent = siteUpdatedLong;
            });
            document.querySelectorAll('[data-page-updated]').forEach((el) => {
                if (el.tagName === 'TIME') el.setAttribute('datetime', pageUpdated);
                el.textContent = pageUpdatedLong;
            });
            document.querySelectorAll('.hero-label[data-updated]').forEach((el) => {
                el.setAttribute('data-updated', pageUpdatedLong);
            });
        } catch (error) {
            console.warn('Page meta could not be loaded:', error);
        }
    }

    window.PageMeta = { apply, formatLong };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', apply);
    } else {
        apply();
    }
})();
