/**
 * Copy published citation strings. Progressive enhancement only.
 */
(function () {
    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.left = '-9999px';
            document.body.appendChild(area);
            area.select();
            try {
                document.execCommand('copy') ? resolve() : reject();
            } catch (err) {
                reject(err);
            }
            document.body.removeChild(area);
        });
    }

    function bind() {
        document.querySelectorAll('[data-copy]').forEach(function (btn) {
            if (btn.dataset.citeBound) return;
            btn.dataset.citeBound = '1';
            var original = btn.textContent;
            btn.addEventListener('click', function () {
                var target = document.getElementById(btn.getAttribute('data-copy'));
                if (!target) return;
                copyText(target.textContent.trim()).then(function () {
                    btn.textContent = 'Copied';
                    setTimeout(function () { btn.textContent = original; }, 1600);
                }).catch(function () {
                    btn.textContent = 'Copy failed';
                    setTimeout(function () { btn.textContent = original; }, 1600);
                });
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bind);
    } else {
        bind();
    }
})();
