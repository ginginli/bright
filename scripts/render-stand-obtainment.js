#!/usr/bin/env node
/**
 * Print canonical Stand obtainment HTML snippets from js/stand-obtainment-data.js
 * Usage: node scripts/render-stand-obtainment.js [table|arrow-exclusions|special-methods|corpse-special-methods]
 */
const data = require('../js/stand-obtainment-data.js');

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
    return `<td class="${status}">${label}</td>`;
}

function tableHtml(stands) {
    const rows = stands.map((item) => (
        `<tr><td><a href="${escapeHtml(item.href)}">${escapeHtml(item.name)}</a></td>${yesNoCell(item.arrowShard)}${yesNoCell(item.corpsePart)}<td>${escapeHtml(item.specialMethod)}</td></tr>`
    )).join('\n                            ');

    return `<div class="data-table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Stand</th>
                                <th>Arrow Shard</th>
                                <th>Corpse Part</th>
                                <th>Special Method</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </div>`;
}

function listHtml(stands) {
    return `<ul>
                    ${stands.map((item) => `<li><a href="${escapeHtml(item.href)}"><strong>${escapeHtml(item.name)}</strong></a> — ${escapeHtml(item.specialMethod)}</li>`).join('\n                    ')}
                </ul>`;
}

const mode = process.argv[2] || 'table';
if (mode === 'arrow-exclusions') {
    process.stdout.write(listHtml(data.arrowShardExcluded));
} else if (mode === 'special-methods') {
    process.stdout.write(listHtml(data.specialMethods));
} else if (mode === 'corpse-special-methods') {
    process.stdout.write(listHtml(data.corpseSpecialMethods));
} else {
    process.stdout.write(tableHtml(data.stands));
}
