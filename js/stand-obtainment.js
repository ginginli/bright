/**
 * Render Stand obtainment tables and lists from STAND_OBTAINMENT.
 */
(function () {
    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function yesNoCell(flag) {
        const label = flag ? 'Yes' : 'No';
        const status = flag ? 'status-yes' : 'status-no';
        return '<td class="' + status + '">' + label + '</td>';
    }

    function tableHtml(stands) {
        const rows = stands.map(function (item) {
            return (
                '<tr>' +
                '<td><a href="' + escapeHtml(item.href) + '">' + escapeHtml(item.name) + '</a></td>' +
                yesNoCell(item.arrowShard) +
                yesNoCell(item.corpsePart) +
                '<td>' + escapeHtml(item.specialMethod) + '</td>' +
                '</tr>'
            );
        }).join('');

        return (
            '<div class="data-table-wrapper">' +
            '<table class="data-table">' +
            '<thead><tr>' +
            '<th>Stand</th>' +
            '<th>Arrow Shard</th>' +
            '<th>Corpse Part</th>' +
            '<th>Special Method</th>' +
            '</tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
            '</table></div>'
        );
    }

    function exclusionListHtml(stands) {
        return (
            '<ul>' +
            stands.map(function (item) {
                return '<li><a href="' + escapeHtml(item.href) + '"><strong>' + escapeHtml(item.name) + '</strong></a> — ' + escapeHtml(item.specialMethod) + '</li>';
            }).join('') +
            '</ul>'
        );
    }

    function specialListHtml(stands) {
        return exclusionListHtml(stands);
    }

    function currentStandId() {
        const match = window.location.pathname.match(/\/stands\/([^/]+)\/?$/);
        return match ? match[1] : null;
    }

    function currentStandHtml(item) {
        return (
            '<div class="sketch-card" data-obtainment-source="canonical" style="margin-bottom:16px;">' +
            '<p style="margin:0 0 10px;"><strong>Canonical obtainment fields</strong> from the shared Stand database.</p>' +
            '<div class="data-table-wrapper"><table class="data-table">' +
            '<thead><tr><th>Stand</th><th>Arrow Shard</th><th>Corpse Part</th><th>Special Method</th></tr></thead>' +
            '<tbody><tr>' +
            '<td>' + escapeHtml(item.name) + '</td>' +
            yesNoCell(item.arrowShard) +
            yesNoCell(item.corpsePart) +
            '<td>' + escapeHtml(item.specialMethod) + '</td>' +
            '</tr></tbody></table></div>' +
            '<p style="margin:10px 0 0; font-size:0.9rem;">Full table: <a href="/stands/#stand-obtainment">Stand obtainment database</a>.</p>' +
            '</div>'
        );
    }

    function renderPlaceholders(data) {
        document.querySelectorAll('[data-stand-obtainment]').forEach(function (node) {
            const mode = node.getAttribute('data-stand-obtainment');
            if (mode === 'table') {
                node.innerHTML = tableHtml(data.stands);
            } else if (mode === 'arrow-exclusions') {
                node.innerHTML = exclusionListHtml(data.arrowShardExcluded);
            } else if (mode === 'special-methods') {
                node.innerHTML = specialListHtml(data.specialMethods);
            } else if (mode === 'corpse-special-methods') {
                node.innerHTML = specialListHtml(data.corpseSpecialMethods);
            } else if (mode === 'current') {
                const item = data.byId[node.getAttribute('data-stand-id') || currentStandId()];
                if (item) node.innerHTML = currentStandHtml(item);
            }
        });
    }

    function injectCurrentStand(data) {
        const item = data.byId[currentStandId()];
        if (!item) return;
        if (document.querySelector('[data-stand-obtainment="current"], [data-obtainment-source="canonical"]')) return;

        const obtainHeading = Array.from(document.querySelectorAll('h2')).find(function (heading) {
            return /how to obtain/i.test(heading.textContent || '');
        });
        if (!obtainHeading) return;

        const wrap = document.createElement('div');
        wrap.innerHTML = currentStandHtml(item);
        obtainHeading.insertAdjacentElement('afterend', wrap.firstChild);
    }

    function render() {
        const data = window.STAND_OBTAINMENT;
        if (!data || !Array.isArray(data.stands)) return;
        renderPlaceholders(data);
        injectCurrentStand(data);
    }

    window.StandObtainment = { render: render, tableHtml: tableHtml };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', render);
    } else {
        render();
    }
})();
