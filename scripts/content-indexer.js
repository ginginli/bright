#!/usr/bin/env node

/**
 * Content Indexer for Bridger Western Wiki
 * 
 * This script automatically indexes all HTML pages and updates:
 * - llms.txt (simplified content summary for AI)
 * - llms-full.txt (detailed content index)
 * - robots.txt (adds new pages to allow list)
 * - sitemap.xml (updates sitemap with new pages)
 * 
 * Usage: node scripts/content-indexer.js
 */

const fs = require('fs');
const path = require('path');

class ContentIndexer {
    constructor() {
        this.basePath = process.cwd();
        this.siteUrl = 'https://bridgerwestern.cc';
        this.siteMeta = this.loadSiteMeta();
        this.currentDate = (this.siteMeta && this.siteMeta.siteUpdated) || new Date().toISOString().split('T')[0];
    }

    loadSiteMeta() {
        const metaPath = path.join(this.basePath, 'data', 'site-meta.json');
        if (!fs.existsSync(metaPath)) return null;
        try {
            return JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        } catch (error) {
            console.warn('⚠️  Could not read data/site-meta.json:', error.message);
            return null;
        }
    }
    
    /**
     * Main indexing function
     */
    async indexAllContent() {
        console.log('🔍 Starting content indexing...');
        
        try {
            // 1. Find all HTML files
            const htmlFiles = this.findHtmlFiles();
            console.log(`📄 Found ${htmlFiles.length} HTML files`);
            
            // 2. Generate content data for each page
            const pagesData = await this.generatePagesData(htmlFiles);
            
            // 3. Update llms.txt (simplified summary)
            this.updateLlmsTxt(pagesData);
            
            // 4. Update llms-full.txt (detailed index)
            this.updateLlmsFullTxt(pagesData);
            
            // 5. Update robots.txt (add new pages to allow list)
            this.updateRobotsTxt(pagesData);
            
            // 6. Update sitemap.xml
            this.updateSitemap(pagesData);
            
            // 7. Generate content roadmap (if requested)
            this.generateRoadmap(pagesData);
            
            console.log('✅ Content indexing completed successfully!');
            
        } catch (error) {
            console.error('❌ Error during content indexing:', error);
            process.exit(1);
        }
    }
    
    /**
     * Find all HTML files in the project
     */
    findHtmlFiles() {
        const htmlFiles = [];
        const basePath = this.basePath;
        
        function walk(dir) {
            const files = fs.readdirSync(dir);
            
            for (const file of files) {
                const filePath = path.join(dir, file);
                const stat = fs.statSync(filePath);
                
                if (stat.isDirectory()) {
                    // Skip certain directories
                    if (!file.startsWith('.') && file !== 'node_modules' && file !== 'scripts' && file !== 'components' && file !== 'templates') {
                        walk(filePath);
                    }
                } else if (file.endsWith('.html')) {
                    // Skip certain files
                    const relativePath = path.relative(basePath, filePath).replace(/\\/g, '/');
                    const skipFiles = new Set([
                        '404.html',
                        'popup-test.html',
                        'exitlag-preview.html'
                    ]);
                    if (
                        !file.includes('test-') &&
                        !file.includes('backup') &&
                        !skipFiles.has(relativePath) &&
                        !/^yandex_.*\.html$/.test(file)
                    ) {
                        htmlFiles.push(filePath);
                    }
                }
            }
        }
        
        walk(this.basePath);
        return htmlFiles.sort();
    }
    
    /**
     * Generate page data from HTML files
     */
    async generatePagesData(htmlFiles) {
        const pagesData = [];
        
        for (const filePath of htmlFiles) {
            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const relativePath = path.relative(this.basePath, filePath);
                const urlPath = this.getUrlPath(relativePath);
                
                // Extract metadata from HTML
                const metadata = this.extractMetadata(content, urlPath);
                
                pagesData.push({
                    filePath: relativePath,
                    url: `${this.siteUrl}${urlPath}`,
                    title: metadata.title,
                    description: metadata.description,
                    lastModified: this.getCanonicalLastModified(urlPath, filePath, content),
                    content: this.extractContentSummary(content),
                    category: this.getCategory(relativePath)
                });
                
            } catch (error) {
                console.warn(`⚠️  Could not process ${filePath}:`, error.message);
            }
        }
        
        return pagesData.sort((a, b) => a.category.localeCompare(b.category));
    }
    
    /**
     * Get URL path from file path
     */
    getUrlPath(filePath) {
        // Convert file path to URL path
        let urlPath = filePath.replace(/\\/g, '/');
        
        // Handle index.html
        if (urlPath === 'index.html') {
            urlPath = '/';
        } else if (urlPath.endsWith('/index.html')) {
            urlPath = urlPath.replace('/index.html', '/');
        } else if (urlPath.endsWith('.html')) {
            urlPath = urlPath.replace('.html', '/');
        }
        
        // Ensure leading slash
        if (!urlPath.startsWith('/')) {
            urlPath = '/' + urlPath;
        }
        
        return urlPath;
    }
    
    /**
     * Extract metadata from HTML
     */
    extractMetadata(content, urlPath) {
        // Default values
        let title = this.getPageTitleFromPath(urlPath);
        let description = `Bridger Western wiki page about ${title}`;
        
        // Extract title from <title> tag
        const titleMatch = content.match(/<title>(.*?)<\/title>/i);
        if (titleMatch && titleMatch[1]) {
            title = this.decodeHtmlEntities(titleMatch[1]).trim();
        }
        
        // Extract description from meta tag
        const descMatch = content.match(/<meta name="description" content="(.*?)"/i);
        if (descMatch && descMatch[1]) {
            description = this.decodeHtmlEntities(descMatch[1]).trim();
        }
        
        return { title, description };
    }
    
    /**
     * Decode the HTML entities that show up in <title> and meta description
     */
    decodeHtmlEntities(text) {
        return text
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ');
    }
    
    /**
     * Get page title from URL path
     */
    getPageTitleFromPath(urlPath) {
        // Remove trailing slash and split
        const parts = urlPath.replace(/\/$/, '').split('/').filter(p => p);
        
        if (parts.length === 0) return 'Home';
        
        // Get the last part and format it
        const lastPart = parts[parts.length - 1];
        return lastPart
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
    
    /**
     * Extract content summary from HTML
     */
    extractContentSummary(content) {
        // Remove scripts, styles, and HTML tags
        let text = content
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        
        // Take first 500 characters for summary
        const summary = text.length > 500 ? text.substring(0, 500) + '...' : text;
        return this.decodeHtmlEntities(summary);
    }
    
    /**
     * Get file modification time
     */
    getFileModTime(filePath) {
        const stat = fs.statSync(filePath);
        return stat.mtime.toISOString().split('T')[0];
    }

    /**
     * Prefer the unified page registry, then schema dateModified, then file mtime.
     */
    getCanonicalLastModified(urlPath, filePath, html) {
        const registered = this.siteMeta && this.siteMeta.pages && this.siteMeta.pages[urlPath];
        if (registered && registered.updated) return registered.updated;
        const match = html && html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
        if (match) return match[1];
        return this.getFileModTime(filePath);
    }
    
    /**
     * Get category from file path
     */
    getCategory(filePath) {
        const parts = filePath.split(path.sep);
        
        if (parts.includes('stands')) return 'Stands';
        if (parts.includes('weapons')) return 'Weapons';
        if (parts.includes('cards')) return 'Cards';
        if (parts.includes('items')) return 'Items';
        if (parts.includes('guides')) return 'Guides';
        if (parts.includes('fishing')) return 'Fishing';
        if (parts.includes('locations')) return 'Locations';
        
        return 'Other';
    }
    
    /**
     * Update llms.txt (simplified summary)
     * Incremental: preserves everything except the "## Available Content" list.
     * The header, Quick Answers, Key Game Mechanics etc. are hand-curated and must
     * not be overwritten by the generated page list.
     */
    updateLlmsTxt(pagesData) {
        console.log('📝 Updating llms.txt...');

        const targetPath = path.join(this.basePath, 'llms.txt');
        const existing = fs.existsSync(targetPath)
            ? fs.readFileSync(targetPath, 'utf8')
            : '';

        // Generate the page-list body.
        const categories = {};
        pagesData.forEach(page => {
            if (!categories[page.category]) categories[page.category] = [];
            categories[page.category].push(page);
        });
        let list = '';
        Object.keys(categories).sort().forEach(category => {
            categories[category].forEach(page => {
                list += `- [${page.title}](${page.url}): ${page.description}\n`;
            });
        });

        let content;
        const startMark = '## Available Content';
        const endMark = '\n## Key Game Mechanics';

        if (existing.includes(startMark) && existing.includes(endMark)) {
            // Splice: keep everything before the list and the trailing sections intact.
            const before = existing.slice(0, existing.indexOf(startMark) + startMark.length);
            const after = existing.slice(existing.indexOf(endMark));
            content = `${before}\n\n${list}\n${after}`;
        } else {
            // First run: fall back to full generation.
            content = `# Bridger Western Wiki\n\n`;
            content += `> Complete wiki and survival guide for Bridger Western, a Roblox survival game set in Ridge B Valley. Covers Stands, Weapons, Cards, acquisition methods, tier rankings, clan coordination, and survival mechanics for the ${new Date().getFullYear()} Alpha version.\n\n`;
            content += `## Site Information\n\n`;
            content += `- **URL**: ${this.siteUrl}/\n`;
            content += `- **Type**: Game Wiki & Guide\n`;
            content += `- **Game**: Bridger Western (Roblox)\n`;
            content += `- **Last Updated**: ${this.currentDate}\n`;
            content += `- **Content**: Stands, Weapons, Cards, Guides, Tier Lists\n\n`;
            content += `${startMark}\n\n${list}\n`;
            content += `\n## Key Game Mechanics\n\n`;
            content += `- **Stand Acquisition**: Arrow Shard fishing (0.1%) or Corpse Part KOTH events (15-20% with holding)\n`;
            content += `- **Card Acquisition**: Mud Witch in Swamp reads your fortune; official Trello lists free 1-of-3 choices at Tier 2, Tier 3 and completing Tier 3 at 350 EXP, current max 6 cards (2 legendary + 1 common at Tier 3 or 3 common at Tier 6), no printed roll price, specialty-card restrictions\n`;
        }

        fs.writeFileSync(targetPath, content);
        console.log(`✅ llms.txt updated with ${pagesData.length} pages`);
    }
    
    /**
     * Update llms-full.txt (detailed index)
     * Incremental: preserves the hand-written header (incl. Quick Answers) and
     * any hand-written h2 sections after the auto-generated category blocks.
     * Only the "### <Category> Section" page listings are regenerated.
     */
    updateLlmsFullTxt(pagesData) {
        console.log('📝 Updating llms-full.txt...');

        const targetPath = path.join(this.basePath, 'llms-full.txt');
        const existing = fs.existsSync(targetPath)
            ? fs.readFileSync(targetPath, 'utf8')
            : '';

        // Build the auto-generated body (one section per category).
        const categories = {};
        pagesData.forEach(page => {
            if (!categories[page.category]) categories[page.category] = [];
            categories[page.category].push(page);
        });
        let body = '';
        Object.keys(categories).sort().forEach(category => {
            body += `### ${category} Section\n\n`;
            categories[category].forEach((page, index) => {
                body += `**${page.title}**\n`;
                body += `URL: ${page.url}\n`;
                body += `Last Updated: ${page.lastModified}\n\n`;
                body += `${page.content}\n\n`;
                if (index < categories[category].length - 1) body += `---\n\n`;
            });
            body += `\n`;
        });

        const siteStructureMark = '## Site Structure';
        let content;

        if (existing.includes(siteStructureMark)) {
            // Keep the hand-written header (title, intro, Quick Answers).
            const before = existing.slice(0, existing.indexOf(siteStructureMark) + siteStructureMark.length);

            // Keep any hand-written h2 sections that follow the auto-generated blocks.
            // Auto-generated blocks use "### Category Section" headings; hand-written
            // ones use "## Heading", so the first "## " line after Site Structure
            // marks where the curated tail begins.
            const afterSiteStructure = existing.slice(existing.indexOf(siteStructureMark) + siteStructureMark.length);
            const tailStart = afterSiteStructure.search(/\n## /);
            const after = tailStart !== -1 ? afterSiteStructure.slice(tailStart + 1) : '';

            content = `${before}\n\n${body}${after}`;
        } else {
            // First run: full generation.
            content = `# Bridger Western Wiki - Full Content Index\n\n`;
            content += `> Complete wiki for Bridger Western, a Roblox survival game set in Ridge B Valley. ${new Date().getFullYear()} Alpha version. All content is verified from user-provided gameplay data and community analysis.\n\n`;
            content += `${siteStructureMark}\n\n${body}`;
        }

        fs.writeFileSync(targetPath, content);
        console.log(`✅ llms-full.txt updated with detailed content`);
    }
    
    /**
     * Update robots.txt to include new pages
     */
    updateRobotsTxt(pagesData) {
        console.log('🤖 Updating robots.txt...');
        
        const robotsPath = path.join(this.basePath, 'robots.txt');
        let robotsContent = '';
        
        if (fs.existsSync(robotsPath)) {
            robotsContent = fs.readFileSync(robotsPath, 'utf8');
        } else {
            // Create default robots.txt
            robotsContent = `# robots.txt for Bridger Western Wiki\n\n`;
            robotsContent += `User-agent: *\n`;
            robotsContent += `Allow: /\n`;
            robotsContent += `Disallow: /admin/\n`;
            robotsContent += `Disallow: /private/\n`;
            robotsContent += `Disallow: /.git/\n`;
            robotsContent += `Disallow: /.vscode/\n\n`;
            robotsContent += `Sitemap: ${this.siteUrl}/sitemap.xml\n\n`;
            robotsContent += `# AI Crawlers - Explicitly allow all content\n`;
        }
        
        // Check if AI crawlers section exists
        if (!robotsContent.includes('AI Crawlers')) {
            robotsContent += `\n# AI Crawlers - Explicitly allow all content\n`;
            robotsContent += `User-agent: GPTBot\n`;
            robotsContent += `User-agent: ChatGPT-User\n`;
            robotsContent += `User-agent: CCBot\n`;
            robotsContent += `User-agent: anthropic-ai\n`;
            robotsContent += `User-agent: Claude-Web\n`;
            robotsContent += `User-agent: ClaudeBot\n`;
            robotsContent += `User-agent: Anthropic-AI\n`;
            robotsContent += `Allow: /\n`;
        }
        
        // Add new pages to allow list (if not already there)
        pagesData.forEach(page => {
            // robots.txt matches on path only, so drop the origin from the absolute URL
            const allowPath = new URL(page.url).pathname;
            const allowLine = `Allow: ${allowPath}\n`;
            if (!robotsContent.includes(allowLine)) {
                // Find the last "Allow:" line and insert after it
                const lines = robotsContent.split('\n');
                let lastAllowIndex = -1;
                
                for (let i = 0; i < lines.length; i++) {
                    if (lines[i].startsWith('Allow:')) {
                        lastAllowIndex = i;
                    }
                }
                
                if (lastAllowIndex !== -1) {
                    lines.splice(lastAllowIndex + 1, 0, allowLine.trim());
                    robotsContent = lines.join('\n');
                }
            }
        });
        
        fs.writeFileSync(robotsPath, robotsContent);
        console.log(`✅ robots.txt updated with ${pagesData.length} pages`);
    }
    
    /**
     * Update sitemap.xml
     */
    updateSitemap(pagesData) {
        console.log('🗺️  Updating sitemap.xml...');
        
        let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        sitemap += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
        
        // Add each page to sitemap
        pagesData.forEach(page => {
            sitemap += `  <url>\n`;
            sitemap += `    <loc>${page.url}</loc>\n`;
            sitemap += `    <lastmod>${page.lastModified}</lastmod>\n`;
            sitemap += `    <changefreq>weekly</changefreq>\n`;
            sitemap += `    <priority>${this.getPriority(page.url)}</priority>\n`;
            sitemap += `  </url>\n`;
        });
        
        sitemap += `</urlset>`;
        
        fs.writeFileSync(path.join(this.basePath, 'sitemap.xml'), sitemap);
        console.log(`✅ sitemap.xml updated with ${pagesData.length} URLs`);
    }
    
    /**
     * Get priority for sitemap based on URL
     */
    getPriority(url) {
        if (url === '/' || url === `${this.siteUrl}/`) return '1.0';
        if (url.includes('/stands/')) return '0.9';
        if (url.includes('/weapons/')) return '0.8';
        if (url.includes('/guides/')) return '0.8';
        return '0.7';
    }
    
    /**
     * Generate content roadmap
     */
    generateRoadmap(pagesData) {
        console.log('🗺️  Generating content roadmap...');
        
        let roadmap = `# Content Roadmap - Bridger Western Wiki\n\n`;
        roadmap += `Generated: ${this.currentDate}\n`;
        roadmap += `Total Pages: ${pagesData.length}\n\n`;
        
        // Group by category
        const categories = {};
        pagesData.forEach(page => {
            if (!categories[page.category]) {
                categories[page.category] = [];
            }
            categories[page.category].push(page);
        });
        
        // Generate roadmap for each category
        Object.keys(categories).sort().forEach(category => {
            roadmap += `## ${category} (${categories[category].length} pages)\n\n`;
            
            categories[category].forEach(page => {
                roadmap += `### ${page.title}\n`;
                roadmap += `- **URL**: ${page.url}\n`;
                roadmap += `- **Last Updated**: ${page.lastModified}\n`;
                roadmap += `- **Status**: ✅ Published\n`;
                roadmap += `\n`;
            });
        });
        
        // Add suggested new content
        roadmap += `## Suggested New Content\n\n`;
        roadmap += `### High Priority\n`;
        roadmap += `- [ ] Money Farming Guide\n`;
        roadmap += `- [ ] Horse Racing Guide\n`;
        roadmap += `- [ ] PvP Strategy Guide\n\n`;
        
        roadmap += `### Medium Priority\n`;
        roadmap += `- [ ] Item Crafting Guide\n`;
        roadmap += `- [ ] NPC Relationship Guide\n`;
        roadmap += `- [ ] Weather Effects Guide\n\n`;
        
        roadmap += `### Low Priority\n`;
        roadmap += `- [ ] Easter Eggs Guide\n`;
        roadmap += `- [ ] Historical Lore Guide\n`;
        roadmap += `- [ ] Modding Guide\n`;
        
        const roadmapPath = path.join(this.basePath, 'CONTENT_ROADMAP.md');
        fs.writeFileSync(roadmapPath, roadmap);
        console.log(`✅ Content roadmap generated at CONTENT_ROADMAP.md`);
    }
}

// Run the indexer
const indexer = new ContentIndexer();
indexer.indexAllContent();