#!/usr/bin/env node

/**
 * Unified wiki version, update dates, and page-update workflow.
 *
 * Source of truth: data/site-meta.json
 *
 * Usage:
 *   node scripts/page-meta.js init
 *   node scripts/page-meta.js sync [--priority|--all]
 *   node scripts/page-meta.js touch /stands/faq/ [--date YYYY-MM-DD]
 *   node scripts/page-meta.js check
 */

const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const META_PATH = path.join(ROOT, 'data', 'site-meta.json');
const SITE_URL = 'https://bridgerwestern.cc';
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];
const SKIP_FILES = new Set([
    '404.html',
    'popup-test.html',
    'exitlag-preview.html',
    'test-components.html',
    'test-ad-placement.html'
]);

function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
    fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function loadMeta() {
    if (!fs.existsSync(META_PATH)) {
        throw new Error('Missing data/site-meta.json');
    }
    const meta = readJson(META_PATH);
    meta.pages = meta.pages || {};
    meta.priorityPages = meta.priorityPages || ['/'];
    return meta;
}

function formatLong(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return `${MONTHS[month - 1]} ${day}, ${year}`;
}

function todayIso() {
    return new Date().toISOString().split('T')[0];
}

function urlToFile(urlPath) {
    if (urlPath === '/') return path.join(ROOT, 'index.html');
    const clean = urlPath.replace(/^\//, '').replace(/\/$/, '');
    return path.join(ROOT, clean, 'index.html');
}

function fileToUrl(filePath) {
    let relative = path.relative(ROOT, filePath).replace(/\\/g, '/');
    if (relative === 'index.html') return '/';
    if (relative.endsWith('/index.html')) return `/${relative.slice(0, -10)}`;
    if (relative.endsWith('.html')) return `/${relative.replace(/\.html$/, '/')}`;
    return `/${relative}`;
}

function findHtmlFiles() {
    const files = [];
    function walk(dir) {
        for (const file of fs.readdirSync(dir)) {
            const filePath = path.join(dir, file);
            const stat = fs.statSync(filePath);
            if (stat.isDirectory()) {
                if (!file.startsWith('.') && !['node_modules', 'scripts', 'components', 'templates'].includes(file)) {
                    walk(filePath);
                }
            } else if (file.endsWith('.html')) {
                const relative = path.relative(ROOT, filePath).replace(/\\/g, '/');
                if (
                    !file.includes('test-') &&
                    !file.includes('backup') &&
                    !SKIP_FILES.has(relative) &&
                    !/^yandex_.*\.html$/.test(file)
                ) {
                    files.push(filePath);
                }
            }
        }
    }
    walk(ROOT);
    return files.sort();
}

function extractDateModified(html) {
    const dates = [...html.matchAll(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/g)].map((match) => match[1]);
    return dates.sort().pop() || null;
}

function pageUpdated(meta, urlPath) {
    return (meta.pages[urlPath] && meta.pages[urlPath].updated) || meta.siteUpdated;
}

function countPublishedPages() {
    return findHtmlFiles().filter((filePath) => {
        const relative = path.relative(ROOT, filePath).replace(/\\/g, '/');
        return !relative.startsWith('ru/');
    }).length;
}

function pageCount() {
    return countPublishedPages();
}

function isArchivedPath(urlPath) {
    return urlPath === '/ru/' || urlPath.startsWith('/ru/');
}

function registeredTargets(meta) {
    return Object.keys(meta.pages).filter((urlPath) => (
        !isArchivedPath(urlPath) && fs.existsSync(urlToFile(urlPath))
    ));
}

function metaTargets(meta) {
    const targets = new Set(['/', ...meta.priorityPages]);
    for (const filePath of findHtmlFiles()) {
        const urlPath = fileToUrl(filePath);
        if (/\/faq\/$/.test(urlPath)) targets.add(urlPath);
    }
    return [...targets].filter((urlPath) => fs.existsSync(urlToFile(urlPath)));
}

const DEFAULT_SOURCE_NOTE = 'Facts are checked against the official Bridger: Western II Trello where it covers them; community figures are labelled as such — see <a href="/about/">our methodology</a>. Found something outdated? Reach us via the links in the footer.';

function existingSourceNote(html) {
    const section = html.match(/<section id="page-update-meta"[\s\S]*?<\/section>/)
        || html.match(/<section id="sources"[\s\S]*?<\/section>/);
    if (!section) return null;
    const note = section[0].match(/data-site-updated>[^<]*<\/time>\.\s*([\s\S]*?)<\/p>/);
    return note && note[1].trim() ? note[1].trim() : null;
}

function sourcesBlock(meta, urlPath, note = DEFAULT_SOURCE_NOTE) {
    const updated = pageUpdated(meta, urlPath);
    const longDate = formatLong(updated);
    const siteLong = formatLong(meta.siteUpdated);
    const heading = urlPath === '/' ? '📌 Sources &amp; Last Verified' : '📌 Version &amp; Last Updated';
    const pageLabel = urlPath === '/' ? 'Homepage last updated' : 'Page last updated';
    return `    <section id="page-update-meta" class="section" data-page-meta>
        <div class="container">
            <h2 class="section-title">${heading}</h2>
            <div class="sketch-card">
                <p style="margin:0;"><strong>Wiki version:</strong> <span data-site-version>${meta.wikiVersion}</span>. <strong>Game version:</strong> <span data-game-version>${meta.gameVersion}</span>. <strong>${pageLabel}:</strong> <time datetime="${updated}" data-page-updated>${longDate}</time>. <strong>Site last updated:</strong> <time datetime="${meta.siteUpdated}" data-site-updated>${siteLong}</time>. ${note}</p>
            </div>
        </div>
    </section>
`;
}

function articleSchema(urlPath, updated) {
    const url = `${SITE_URL}${urlPath === '/' ? '/' : urlPath}`;
    return `    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "Article",
        "url": "${url}",
        "mainEntityOfPage": "${url}",
        "dateModified": "${updated}",
        "author": { "@type": "Organization", "name": "Bridger Western Wiki & Trello", "url": "${SITE_URL}/" },
        "publisher": { "@type": "Organization", "name": "Bridger Western Wiki & Trello", "url": "${SITE_URL}/" }
    }
    </script>
`;
}

function footerVersionLine(meta) {
    return `<p data-footer-meta>Wiki version <span data-site-version>${meta.wikiVersion}</span> · Site last updated <time datetime="${meta.siteUpdated}" data-site-updated>${formatLong(meta.siteUpdated)}</time> · Game version <span data-game-version>${meta.gameVersion}</span>.</p>`;
}

function upsertSources(html, meta, urlPath) {
    const block = sourcesBlock(meta, urlPath, existingSourceNote(html) || undefined);
    if (html.includes('id="page-update-meta"')) {
        return html.replace(/[ \t]*<section id="page-update-meta"[\s\S]*?<\/section>\n?/, block);
    }
    if (urlPath === '/' && html.includes('id="sources"')) {
        return html.replace(/[ \t]*<section id="sources"[\s\S]*?<\/section>\n?/, block.replace('id="page-update-meta"', 'id="sources"'));
    }
    const markers = ['<!-- Footer -->', '<footer', '<div id="footer-container"'];
    for (const marker of markers) {
        const index = html.indexOf(marker);
        if (index !== -1) {
            return `${html.slice(0, index)}${block}\n${html.slice(index)}`;
        }
    }
    return html.replace('</body>', `${block}\n</body>`);
}

function upsertFooterVersion(html, meta) {
    if (html.includes('id="footer-container"')) return html;
    const line = footerVersionLine(meta);
    const open = html.indexOf('<div class="footer-bottom">');
    if (open === -1) return html;
    const indentMatch = html.slice(0, open).match(/[ \t]*$/);
    const indent = indentMatch ? indentMatch[0] : '';
    const lineIndent = `${indent}    `;
    if (html.includes('data-footer-meta')) {
        return html.replace(/[ \t]*<p data-footer-meta>[\s\S]*?<\/p>/, `${lineIndent}${line}`);
    }
    const close = html.indexOf('</div>', open);
    if (close === -1) return html;
    const head = html.slice(0, close).replace(/[ \t]*$/, '');
    return `${head}${lineIndent}${line}\n${indent}${html.slice(close)}`;
}

function syncHtml(html, meta, urlPath) {
    const updated = pageUpdated(meta, urlPath);
    const longDate = formatLong(updated);

    if (urlPath === '/') {
        html = html.replace(
            /<p class="hero-label"[^>]*>[\s\S]*?<\/p>/,
            `<p class="hero-label" data-updated="${longDate}">Bridger Western Wiki · ${meta.gameVersion}</p>`
        );
        html = html.replace(
            /UPDATED · [^<]+/,
            `UPDATED · ${formatLong(meta.siteUpdated).replace(/(\w+) (\d+), (\d+)/, (_, month, day, year) => `${month.slice(0, 3)} ${day}, ${year}`)}`
        );
        html = html.replace(/"dateModified":\s*"\d{4}-\d{2}-\d{2}"/g, `"dateModified": "${updated}"`);
    } else {
        html = html.replace(/data-updated="[^"]*"/g, `data-updated="${longDate}"`);
        if (/"dateModified"\s*:/.test(html)) {
            html = html.replace(/"dateModified"\s*:\s*"\d{4}-\d{2}-\d{2}"/g, `"dateModified": "${updated}"`);
        } else {
            html = html.replace('</head>', `${articleSchema(urlPath, updated)}</head>`);
        }
    }

    html = html.replace(/Last Updated:\s*[^<]+/g, `Last Updated: ${longDate}`);
    html = html.replace(/Game Version:\s*Alpha/g, `Game Version: ${meta.gameVersion}`);
    html = syncPageCount(html);
    html = upsertSources(html, meta, urlPath);
    html = upsertFooterVersion(html, meta);
    html = syncPageUpdatedLabels(html, updated);
    html = syncSiteLabels(html, meta);
    return html;
}

function syncPageUpdatedLabels(html, updated) {
    const longDate = formatLong(updated);
    return html.replace(
        /<time\b[^>]*\bdata-page-updated\b[^>]*>[\s\S]*?<\/time>/g,
        `<time datetime="${updated}" data-page-updated>${longDate}</time>`
    );
}

function syncSiteLabels(html, meta) {
    const siteLong = formatLong(meta.siteUpdated);
    html = html.replace(
        /<span\b([^>]*\bdata-site-version\b[^>]*)>[\s\S]*?<\/span>/g,
        `<span$1>${meta.wikiVersion}</span>`
    );
    return html.replace(
        /<time\b([^>]*\bdata-site-updated\b[^>]*)>[\s\S]*?<\/time>/g,
        (match, attrs) => {
            const cleaned = attrs.replace(/\s*\bdatetime="[^"]*"/, '').replace(/\s+$/, '');
            return `<time datetime="${meta.siteUpdated}"${cleaned}>${siteLong}</time>`;
        }
    );
}

function syncPageCount(html) {
    const count = pageCount();
    return html
        .replace(/(Pages:\s*)\d+\+?/g, `$1${count}`)
        .replace(/(across\s+)\d+(\s+pages\b)/g, `$1${count}$2`)
        .replace(/(:\s*)\d+(\s+pages published)/g, `$1${count}$2`);
}

function updateSitemap(urlPath, updated) {
    const sitemapPath = path.join(ROOT, 'sitemap.xml');
    if (!fs.existsSync(sitemapPath)) return;
    const loc = `${SITE_URL}${urlPath === '/' ? '/' : urlPath}`;
    let sitemap = fs.readFileSync(sitemapPath, 'utf8');
    const pattern = new RegExp(`(<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>\\s*<lastmod>)\\d{4}-\\d{2}-\\d{2}(</lastmod>)`);
    if (pattern.test(sitemap)) {
        sitemap = sitemap.replace(pattern, `$1${updated}$2`);
        fs.writeFileSync(sitemapPath, sitemap);
    }
}

function updateLlmsFull(urlPath, updated) {
    const llmsPath = path.join(ROOT, 'llms-full.txt');
    if (!fs.existsSync(llmsPath)) return;
    const url = `${SITE_URL}${urlPath === '/' ? '/' : urlPath}`;
    let content = fs.readFileSync(llmsPath, 'utf8');
    const pattern = new RegExp(`(URL: ${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\nLast Updated: )\\d{4}-\\d{2}-\\d{2}`);
    if (pattern.test(content)) {
        content = content.replace(pattern, `$1${updated}`);
        fs.writeFileSync(llmsPath, content);
    }
}

function updateLlmsTxt(meta) {
    const llmsPath = path.join(ROOT, 'llms.txt');
    if (!fs.existsSync(llmsPath)) return;
    let content = fs.readFileSync(llmsPath, 'utf8');
    content = content.replace(/(- \*\*Last Updated\*\*: )\d{4}-\d{2}-\d{2}/, `$1${meta.siteUpdated}`);
    fs.writeFileSync(llmsPath, content);
}

function updateFooter(meta) {
    const footerPath = path.join(ROOT, 'components', 'footer.html');
    let footer = fs.readFileSync(footerPath, 'utf8');
    const siteLong = formatLong(meta.siteUpdated);
    const versionLine = `<p>Wiki version <span data-site-version>${meta.wikiVersion}</span> · Site last updated <time datetime="${meta.siteUpdated}" data-site-updated>${siteLong}</time> · Game version <span data-game-version>${meta.gameVersion}</span>.</p>`;
    if (footer.includes('data-site-version')) {
        footer = footer.replace(/<p>Wiki version[\s\S]*?<\/p>/, versionLine);
    } else {
        footer = footer.replace(
            /<p>Not affiliated[\s\S]*?<\/p>/,
            `<p>Not affiliated with BRIDGER INC. or Roblox Corporation.</p>\n            ${versionLine}`
        );
    }
    fs.writeFileSync(footerPath, footer);
}

function initMeta() {
    const meta = loadMeta();
    for (const filePath of findHtmlFiles()) {
        const urlPath = fileToUrl(filePath);
        const html = fs.readFileSync(filePath, 'utf8');
        const existing = meta.pages[urlPath] && meta.pages[urlPath].updated;
        const extracted = extractDateModified(html);
        meta.pages[urlPath] = { updated: existing || extracted || meta.siteUpdated };
    }
    const dates = Object.values(meta.pages).map((page) => page.updated).sort();
    if (dates.length) meta.siteUpdated = dates[dates.length - 1];
    meta.wikiVersion = meta.siteUpdated.replace(/-/g, '.');
    writeJson(META_PATH, meta);
    console.log(`Initialized ${Object.keys(meta.pages).length} pages in data/site-meta.json`);
}

function syncPages(scope) {
    const meta = loadMeta();
    if (scope === 'all') {
        for (const filePath of findHtmlFiles()) {
            const urlPath = fileToUrl(filePath);
            if (isArchivedPath(urlPath) || meta.pages[urlPath]) continue;
            const html = fs.readFileSync(filePath, 'utf8');
            meta.pages[urlPath] = { updated: extractDateModified(html) || meta.siteUpdated };
        }
    }
    const targets = scope === 'all'
        ? registeredTargets(meta)
        : metaTargets(meta);

    for (const urlPath of targets) {
        const filePath = urlToFile(urlPath);
        if (!fs.existsSync(filePath)) {
            console.warn(`Skip missing page: ${urlPath}`);
            continue;
        }
        if (!meta.pages[urlPath]) {
            meta.pages[urlPath] = { updated: extractDateModified(fs.readFileSync(filePath, 'utf8')) || meta.siteUpdated };
        }
        const html = fs.readFileSync(filePath, 'utf8');
        const synced = syncHtml(html, meta, urlPath);
        if (synced !== html) fs.writeFileSync(filePath, synced);
        updateSitemap(urlPath, pageUpdated(meta, urlPath));
        updateLlmsFull(urlPath, pageUpdated(meta, urlPath));
        console.log(`Synced ${urlPath} → ${pageUpdated(meta, urlPath)}`);
    }

    updateFooter(meta);
    updateLlmsTxt(meta);
    writeJson(META_PATH, meta);
}

function touchPage(urlPath, date) {
    const meta = loadMeta();
    const normalized = urlPath === '/' ? '/' : `/${urlPath.replace(/^\//, '').replace(/\/$/, '')}/`;
    const updated = date || todayIso();
    meta.pages[normalized] = { updated };
    if (updated > meta.siteUpdated) {
        meta.siteUpdated = updated;
        meta.wikiVersion = updated.replace(/-/g, '.');
    }
    writeJson(META_PATH, meta);
    const htmlPath = urlToFile(normalized);
    if (!fs.existsSync(htmlPath)) {
        throw new Error(`No HTML file for ${normalized}`);
    }
    fs.writeFileSync(htmlPath, syncHtml(fs.readFileSync(htmlPath, 'utf8'), meta, normalized));
    updateSitemap(normalized, updated);
    updateLlmsFull(normalized, updated);
    updateFooter(meta);
    updateLlmsTxt(meta);
    console.log(`Touched ${normalized} → ${updated}; site ${meta.wikiVersion} / ${meta.siteUpdated}`);
}

function sitemapLastmod(urlPath) {
    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    const loc = `${SITE_URL}${urlPath === '/' ? '/' : urlPath}`;
    const match = sitemap.match(new RegExp(`<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>\\s*<lastmod>(\\d{4}-\\d{2}-\\d{2})</lastmod>`));
    return match ? match[1] : null;
}

function llmsLastUpdated(urlPath) {
    const content = fs.readFileSync(path.join(ROOT, 'llms-full.txt'), 'utf8');
    const url = `${SITE_URL}${urlPath === '/' ? '/' : urlPath}`;
    const match = content.match(new RegExp(`URL: ${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\nLast Updated: (\\d{4}-\\d{2}-\\d{2})`));
    return match ? match[1] : null;
}

function checkSiteWideClaims(meta, problems) {
    const count = pageCount();
    for (const urlPath of Object.keys(meta.pages)) {
        if (isArchivedPath(urlPath)) continue;
        const filePath = urlToFile(urlPath);
        if (!fs.existsSync(filePath)) continue;
        const html = fs.readFileSync(filePath, 'utf8');
        const claims = [
            ...html.matchAll(/Pages:\s*(\d+)\+?/g),
            ...html.matchAll(/across\s+(\d+)\s+pages\b/g),
            ...html.matchAll(/(?<!Pages:\s)(\d+)\s+pages published/g)
        ].map((match) => Number(match[1]));
        for (const claim of claims) {
            if (claim !== count) {
                problems.push(`${urlPath} page count ${claim} != ${count}`);
            }
        }
        if (/Last Updated:\s*(April|May|June|July|August|September|October) 2026/.test(html)) {
            problems.push(`${urlPath} still shows an outdated month-year in a Last Updated label`);
        }
    }
}

function checkMeta() {
    const meta = loadMeta();
    const problems = [];
    const footer = fs.readFileSync(path.join(ROOT, 'components', 'footer.html'), 'utf8');
    if (!footer.includes(meta.wikiVersion) || !footer.includes(formatLong(meta.siteUpdated))) {
        problems.push('Shared footer is missing the current wiki version or site last-updated date');
    }

    const targets = registeredTargets(meta);

    for (const urlPath of targets) {
        const filePath = urlToFile(urlPath);
        const html = fs.readFileSync(filePath, 'utf8');
        const updated = pageUpdated(meta, urlPath);
        const longDate = formatLong(updated);
        const modified = [...html.matchAll(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/g)].map((match) => match[1]);

        if (html.includes('data-updated=') && !html.includes(`data-updated="${longDate}"`)) {
            problems.push(`${urlPath} hero date is not ${longDate}`);
        }
        if (!modified.length) {
            problems.push(`${urlPath} is missing dateModified`);
        } else if (modified.some((date) => date !== updated)) {
            problems.push(`${urlPath} dateModified ${[...new Set(modified)].join(', ')} != ${updated}`);
        }
        if (!html.includes(`data-page-updated>${longDate}<`) && !html.includes(`data-page-updated">${longDate}<`)) {
            problems.push(`${urlPath} visible page last-updated date is not ${longDate}`);
        }
        const siteVersions = [...html.matchAll(/data-site-version>([^<]*)</g)].map((match) => match[1].trim());
        if (!siteVersions.length) {
            problems.push(`${urlPath} is missing wiki version ${meta.wikiVersion}`);
        } else if (siteVersions.some((version) => version !== meta.wikiVersion)) {
            problems.push(`${urlPath} shows stale wiki version ${[...new Set(siteVersions)].filter((v) => v !== meta.wikiVersion).join(', ')}`);
        }
        const siteUpdated = [...html.matchAll(/<time\b[^>]*\bdata-site-updated\b[^>]*>([\s\S]*?)<\/time>/g)];
        if (!siteUpdated.length) {
            problems.push(`${urlPath} is missing site last-updated date`);
        } else if (siteUpdated.some((match) => (
            match[1].trim() !== formatLong(meta.siteUpdated) ||
            !match[0].includes(`datetime="${meta.siteUpdated}"`)
        ))) {
            problems.push(`${urlPath} site last-updated date is not ${meta.siteUpdated} / ${formatLong(meta.siteUpdated)}`);
        }
        if (!html.includes('id="footer-container"')) {
            const footerLine = html.match(/<p data-footer-meta>([\s\S]*?)<\/p>/);
            if (!footerLine) {
                problems.push(`${urlPath} footer is missing the wiki version / site last-updated line`);
            } else if (!footerLine[1].includes(meta.wikiVersion) || !footerLine[1].includes(formatLong(meta.siteUpdated))) {
                problems.push(`${urlPath} footer version line is out of date`);
            }
        }
        const lastmod = sitemapLastmod(urlPath);
        if (lastmod && lastmod !== updated) {
            problems.push(`${urlPath} sitemap lastmod ${lastmod} != ${updated}`);
        }
        const llmsDate = llmsLastUpdated(urlPath);
        if (llmsDate && llmsDate !== updated) {
            problems.push(`${urlPath} llms-full Last Updated ${llmsDate} != ${updated}`);
        }
    }

    checkSiteWideClaims(meta, problems);

    if (problems.length) {
        console.error('Page meta check failed:');
        problems.forEach((problem) => console.error(`  - ${problem}`));
        process.exit(1);
    }
    console.log(`Page meta check passed for ${targets.length} pages (${meta.wikiVersion}, ${meta.siteUpdated}).`);
}

function parseArgs(argv) {
    const args = { command: argv[2] || 'check', flags: new Set(), date: null, target: null };
    for (let i = 3; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--date') args.date = argv[++i];
        else if (arg.startsWith('--')) args.flags.add(arg);
        else args.target = arg;
    }
    return args;
}

function main() {
    const args = parseArgs(process.argv);
    if (args.command === 'init') return initMeta();
    if (args.command === 'sync') return syncPages(args.flags.has('--all') ? 'all' : 'priority');
    if (args.command === 'touch') {
        if (!args.target) {
            console.error('Usage: node scripts/page-meta.js touch /path/ [--date YYYY-MM-DD]');
            process.exit(1);
        }
        return touchPage(args.target, args.date);
    }
    if (args.command === 'check') return checkMeta();
    console.error('Unknown command. Use init, sync, touch, or check.');
    process.exit(1);
}

main();
