# AI 答案页改造规范（Batch 2 交接）

适用仓库：`/Users/gingin/Desktop/1127/bright/bright`（bridgerwestern.cc 静态站，纯 HTML，无构建步骤）。

## 1. 硬性原则

1. **回答必须以最新、已验证的数据为准，不能为了关键词而编造数据。**
2. 每个数字、技能名、获取方式都必须能在官方 Trello 快照 `data/trello-snapshot.json` 里找到；找不到的要么删掉，要么明确标成 "community estimate / community tip" 或 "this wiki's editorial pick"。
3. 页面原有的事实如果和 Trello 冲突，以 Trello 为准并改正；同一事实在其他页面出现的错误也要顺手全站修（用 `rg` 搜）。
4. 不要凭记忆写名单或数字。写完后逐条回查快照。
5. 未经用户要求不要 `git commit` / `git push`。
6. 不改 `ru/` 目录。

## 2. 数据源：Trello 快照

`data/trello-snapshot.json` 结构：`{board, fetchedAt, lists, cards}`；每张卡 `{id, shortLink, url, name, list, labels, dateLastActivity, desc}`。`list` 是列表名（如 `Stands`、`Items & Utilities`、`Mechanics`、`Vampire Alignment`、`Cleric Alignment`、`Fishing`）。

常用查询：

```bash
# 按名字找卡
python3 -c "
import json,re
d=json.load(open('data/trello-snapshot.json'))
for c in d['cards']:
    if re.search(r'(?i)vampire', c['name']): print(c['shortLink'], c['list'], c['labels'], c['name'])
"
# 打印某张卡全文
python3 -c "
import json
d=json.load(open('data/trello-snapshot.json'))
print(next(c['desc'] for c in d['cards'] if c['shortLink']=='ASjmceYJ'))
"
# 全文搜关键词
python3 -c "
import json
d=json.load(open('data/trello-snapshot.json'))
for c in d['cards']:
    if 'Dogbane' in c['desc']: print(c['shortLink'], c['name'])
"
```

引用格式：`https://trello.com/c/<shortLink>`。写进页面前用快照确认 shortLink 存在。

### Stand 稀有度规则（看卡片 `labels`）
- `Rare` 标签（10 个）：The World, Star Platinum, King Crimson, TWAU, Mandom, Whitesnake, Gold Experience, Green Day, Weather Report, Soft & Wet。
- `Unique Obtainment`（8 个）：D4C, Tusk, Star Platinum | The World, C-MOON（desc 里写明）, Emperor, White Album, Ball Breaker, Oh Lonesome Me。
- 无标签 = Default。
- Gold Experience Requiem 在 Trello 上没有卡片，只能写"本站数据库"。
- Tusk 在 Trello 的 NONHUMANOID 分组下。

### 已核实的官方事实速查（2026-12-23 快照）
| 事实 | 值 | 卡片 |
|---|---|---|
| Arrow Shard 钓鱼 | 0.1–0.2%/次，standless 使用必得 Stand；~3% 出 rare | Arrow Shards `ejwBKp0q`, Fishing Rod `rF1RWHaF`（Legendary 0.2%，带饵 0.4%） |
| 其他 roll rare 概率 | 5% rare / 95% common | Stand Info `ASjmceYJ` |
| Shiny | 任意 roll 5% | Stand Info |
| Stand Arrow（合成） | 所有 common/rare 等概率，必得 | Stand Arrows `SWSzB0KC` |
| Corpse Part 刷新 | 每 30 秒，3 人 1/150 → 25 人 1/40；光柱 30 秒消失 | Corpse Parts `1YlLMFbn` |
| Corpse Part 融合 | 首次 pulse 0.5%，每次 +0.5%，上限 50%（均值约 17 次 pulse） | Corpse Parts |
| 特殊获取 | Tusk 6%（Left Arm）；D4C 16%（Heart，125+ 击杀 + 15 连杀）；Emperor ~8%（拿枪）；White Album ~8%（冬季）；Ball Breaker 10%（满 spin mastery）；Oh Lonesome Me 100%（拿套索）；SPTW 用 Star's Essence `b5IZvyFq` | 各自卡片 |
| Stand 移除 | Dogbane Herb 找 Mud Witch：2500 Moola / 移除 spin / 年轻 20 岁（最低 18）/ 移除 Stand。掉落：沼泽树 5%、宝箱 4%、保险箱 3%，上限 20 | Dogbane Herb `3ti68ECV` |
| Stand 交易 | 分食 Rokakaka，双方 tier 3 且有 Stand；base Stand 3% 变随机 shiny；不可丢弃，上限 10 | Rokakaka Fruit `AeTaLAUx` |
| 持有 Stand 的枪伤惩罚 | Humanoid −8%，Non-Humanoid −5%（Spin 同理），吸血鬼持 Stand −15% | Stand Info |
| 时停规则 | 时停 Stand 可在别人时停中反时停；时停中伤害 −75% 上限 60；非时停 Stand 无法追踪 | Stand Info；The World `NjPeSxIj`（1–5 秒） |
| 马 | Common 99.92% / LEGENDARY 0.07% / MYTHICAL 0.01%；马厩在 Main Town 与 Outlaw Camp | Horse Stables `43xr7xQb` |

## 3. 页面结构（按顺序）

1. **Direct Answer**：`<div class="answer-box" id="main-content"><span class="answer-label">Direct Answer</span><p>…</p></div>`。3–5 句，直接回答页面主问题，带关键数字。整页只能有一个 `id="main-content"`（skip link 指向它）。
2. **Quick Answer**：`<section id="quick-answer">`，内含 `sketch-card`，4 组 `<h3>问题</h3><p>答案</p>`。这 4 问会被脚本收进 FAQPage schema。
3. **Probability Table**：`<section id="probability">`，只在有真实官方概率时加；列出概率、条件、期望次数（1 ÷ p）或累计概率 1−(1−p)^n。没有真实概率就不加这个模块。
4. 原有正文（保留结构，修正事实）。
5. **Verification & Source**：`<section id="verification">`，固定 6 行表格：
   - Game version（"Bridger: Western II. This wiki labels the current build 2026 Alpha. Official Trello does not publish a version string…"）
   - Drop rate
   - Sample size（没有实测就写 "None…" 并说明社区数字已标注）
   - Data collection method（"Official Trello card text read from a full board snapshot taken December 23, 2026…"）
   - Last verified date
   - Official Trello / in-game source（卡片链接列表）
6. **Sources**：`<section id="sources">`，标题 `📌 Sources &amp; Last Verified`，一段话 + 链接 `/about/`。
7. **Related Questions**：把原来的 Related Guides 区块改 `id="related"`，标题改 "Related Questions"；卡片描述里的错误/夸张说法一并改正。
8. 删除底部关键词堆砌的 SEO 区块（`id="*-seo"`、`.seo-block`、"about-xxx" 段）以及页脚后面游离的 HTML。

参考已完成页面：`stands/faq/`、`locations/horses/`、`stands/stand-tier-list/`、`stands/d4c/`、`stands/arrow-shard/`。

### 页面内样式块（放在 `<link rel="stylesheet" href="/style.css">` 后）
```html
<style>
    #probability .data-table,
    #verification .data-table { min-width: 0; }
    #probability .data-table th,
    #probability .data-table td,
    #verification .data-table td { white-space: normal; overflow-wrap: break-word; vertical-align: top; }
    #verification .data-table td:first-child { width: 34%; }
    #probability .data-table th { letter-spacing: 0.4px; }
    #probability .prob-wide { min-width: 520px; }
    @media (max-width: 600px) { #probability .data-table th { letter-spacing: 0; } }
</style>
```
4 列及以上的表格加 `class="data-table prob-wide"`，手机上横向滚动而不是逐字断行。

## 4. 结构化数据

- 每页只保留：1 个 Article、1 个 BreadcrumbList、1 个 FAQPage。删除重复的 Article。缺 BreadcrumbList 就补。
- 更新 Article 的 `headline` 与 `<title>` 一致。
- FAQPage 一律用脚本从可见内容生成（Quick Answer 的 h3+p，加上 `.faq-item` 的 h3 + `.faq-answer`）：
  ```bash
  python3 scripts/sync-faq-schema.py stands/stand-tier-list   # 可传多个目录
  ```
  每次改动 Quick Answer 或 FAQ 文本后都要重跑。
- 校验 JSON-LD 能解析：
  ```bash
  python3 -c "
  import re,json,sys
  s=open(sys.argv[1]).read()
  print([json.loads(b).get('@type') for b in re.findall(r'<script type=\"application/ld\+json\">(.*?)</script>',s,re.S)])
  " path/index.html
  ```
- `<title>`、meta description、og/twitter description 要与新内容一致，不要写页面上没有的数字。

## 5. 索引同步

每改一页都要同步：
- `llms.txt`：该页一行的标题和描述。
- `llms-full.txt`：该页块的标题行，以及正文摘要段（改成 "Direct Answer: …" 开头的一段，含关键数字和 "Last verified 2026-12-23 against official Trello"）。
- `search-index.json`：主条目的 `title`/`description`；该页的子条目（`url` 带 `#` 的）如果指向已不存在的锚点（大量 `#title-N` 是失效的旧条目），替换成当前真实区块（`#quick-answer`、`#probability`、`#verification` 等）。用 Python `json.load` → 修改 → `json.dumps(d, indent=2, ensure_ascii=False) + '\n'` 写回，格式与原文件一致。

## 6. 验证（每页必做）

```bash
node scripts/page-meta.js touch /stands/xxx/ --date 2026-12-23   # 更新页面日期
node scripts/page-meta.js check
python3 scripts/validate-links.py        # 必须 MISS: 0
python3 -c "import json;json.load(open('search-index.json'))"
rg -n "15-20%|Not yet implemented|permanent" path/index.html   # 抽查常见错误残留
```

浏览器验证（必须）：
- 本地服务：`python3 -m http.server 8766 --bind 127.0.0.1`（在仓库根目录）。
- 浏览器会缓存 `/style.css`，打开页面后用 CDP `Runtime.evaluate` 执行：
  `l=document.querySelector('link[href^="/style.css"]'); l.href='/style.css?v='+Date.now()`
- 分别在 390px（mobile）和 1280px 宽度检查：`document.documentElement.scrollWidth` 必须等于视口宽度；除 `.data-table-wrapper` 内部外不能有元素溢出；截图看概率表和 Verification 表。
- 结束后清除设备模拟（`Emulation.clearDeviceMetricsOverride`）。

## 7. 常见错误清单（已在多页发现）

- Corpse Part "上限 15–20%" → 官方是每 pulse +0.5%，上限 50%；15–20% 只能作为社区估计出现。
- "Stand 是永久的、不能移除/交易" → 错，见 Dogbane / Rokakaka。
- "Tusk Act 4 未实装" → 错，Trello 有 Act 4 全套技能。
- Hey Ya 的 buff 是 healing / speed / auto aim / lucky dodges（没有 damage、accuracy）。
- Silver Chariot：E Barrage, R Flying Star, T Last Gambit, G Circular Slash, V Armor Off。
- Star Platinum：R 是 Ora Punch（Skull Breaker 为低血处决变体），G Stand Jump，G2 Time Stop Movement，V Judgement Grab。
- Gold Experience 是 Rare，不是 Default；变体是 Tree / Eagle / Crocodile（没有 scorpion）。
- King Crimson：G Foresight，V Time Erase（不是 "Epitaph auto-dodge"）。
- Killer Queen：T Primary Bomb，G Secondary Bomb（Sheer Heart Attack），V Bubble Bomb（Stray Cat）。
- "Rare = 时间系 Stand" → 官方说法是 "time-manipulating and other quirk-orientated"。
- 无法验证的说法如 "All S-tier Stands are clan-monopolized"、编造的权重百分比（PvP 40% 等）要删。

## 8. 当前进度（2026-12-24）

已完成并推送：
- `b6cbf24`：Arrow Shard、D4C、The World、Corpse Part Guide、Tusk Acts、Horses、Stands FAQ、导航修复。
- `aee3c47`：`stands/corpse-part-locations/` 改造 + 全站 Corpse Part pulse 事实修正；同一提交已含 `stands/stand-tier-list/`（含 390/1280 双宽度验证）、`stands/gold-experience/` 改 RARE、`stands/index.html` 的 D4C / SPTW / Tusk 改 UNIQUE、`stands/faq/` Rare 名单修正。
- `ae39c3a`：`stands/value-tier-list/` 改造（Direct / Quick Answer、Verification、交易价值与战斗排名口径区分）。
- `8e9860e`：`guides/cleric/obtainment/` 改造（本规范亦在此提交创建）——任务四步、三处圣所、念珠配方、竞技场重试、NPC 位置 `???`；新增 Direct / Quick Answer、Verification（明确「无掉落率」）、Sources、Related Questions；删除底部 SEO 区块与重复 FAQ 问答；390/1280 已验证（scrollWidth 等于视口宽）。
- `43996c7`：`guides/vampire/` 改造（Trello 列表 `Vampire Alignment`）——Direct / Quick Answer、Verification、Core 与血瓶事实对齐官方 Trello；索引已同步。
- `bb0e026`：`guides/quests/road-to-spin/` 改造——Direct Answer、Quick Answer（4 问）、Probability Table（Gyro 1/100 每 90 秒、True Man NPC 10–20% 稀有遭遇）、Verification（固定 6 行，明确无掉落率、Sample size 为 None、5–10 次系 1÷p 派生）、Sources、Related Questions；删重复 FAQPage 与 SEO 区块。事实逐条回查 6 张卡：`oX3MpNXQ`、`sIERgpnd`、`wm3k9pH3`、`mYDl1PdB`、`vJjAZlel`、`JWoWsCjo`。3 列概率表也加 `prob-wide`（390px 横向滚动），补齐概率表样式块两条规则，meta/og/twitter/Article description 与 hero subtitle 同步新文案。索引（llms / llms-full / search-index / sitemap / site-meta）已同步；390/1280 双宽度、`validate-links.py` MISS 0、JSON-LD 三块、FAQPage 6 问均已验证。

- `e644d08`：`guides/quests/road-to-spin/` 概率表 390px 可读性修正（3 列也加 `prob-wide`）与进度记录。
- `e7d714e`：`guides/beginner-guide/` 改造——Direct Answer、Quick Answer（4 问）、Probability Table（钓鱼/Arrow Shard/Mares Leg/马厩，3 列 `prob-wide`）、6 步正文按 Trello 修正、FAQ 2 问、Verification 固定 6 行、Sources、Related Questions；删除 HowTo 与重复 Article，补 FAQPage；同步 llms / llms-full / search-index（11 条真实锚点）。全站顺手修正：`guides/faq/`、`guides/index.html`、`farming-guide/`、`alignments/outlaw/`、`alignments/inlaw/`、`alignments/faq/` 中的 Outlaw/Inlaw 差异、Alignment Swapper 重置 EXP/Tier、800+ 理想马价、Red Corner 钓鱼说法、起始 Moola 标注、四阵营（含 Cleric）。390/1280 双宽度、JSON-LD 三块、`validate-links.py` MISS 0 已验证。

- `4a66089`：`locations/spawn-locations/` 改造——Direct Answer、Quick Answer（4 问）、Probability Table（30% 死亡改点 + 1 of 3 建筑 / 1 of 2 营火 / Sandtown 随机建筑；3 列 `prob-wide`）、7 个出生点概览表与按 Trello 措辞的 INLAW/OUTLAW 详情卡、FAQ 3 问、Verification 固定 6 行、Sources、Related Questions（6 卡）；删除旧 TechArticle、重复 Article、`#related-guides` 重复区块与 `#footer-container`，补 BreadcrumbList 与 FAQPage。无法在 Trello 验证的旧说法（Hotel 标签、靠近商店/Banker、Digsite 孤立、Mud Witch 邻近、要塞保护、Sandtown 沙漠/东部、隧道掩体、反蹲理由）已删除或标注为 "This wiki's note / editorial suggestions"。全站顺手修正：`locations/faq/`（Red Corner Fight Club 在 Red Corner 外而非 Main Town，4 处 schema 与可见文本一致；补阵营锁定说明）、`locations/red-corner-fight-club/`（副标题与 Quick Facts 的位置说明）。索引 llms / llms-full / search-index（entry 312）/ sitemap / site-meta 已同步。390/1280 双宽度、`validate-links.py` MISS 0（164 条，因删重复区块减少 6 条）、JSON-LD 三块已验证。

已完成并提交（`5b10bf6`）：
- `locations/npcs/conspicuous-vampire/`：新增 Direct Answer、Quick Answer（4 问）、Verification 固定 6 行、Sources、Related Questions；无掉落概率，不加 Probability Table。披风卖家在 Travel 到达的 Nether Realm 出生桥起点下方，价格 2,000 Moola、承受 1–2 次命中、70 秒冷却逐条对齐 `CCsFPL7r` / `vRGZQUkt`。纠正 Day Walker Tonic 的“持久保护”说法：`0vdrNqHG` 仅列吸血鬼火焰与银灼烧伤害减半 5 分钟，不是永久免疫。
- `locations/npcs/inconspicuous-vampire/`：新增同样的答案页结构，无掉落概率。按 `fUPbL9tT` / `FdrQh3Sg` / `XaOms9qc` / `9Zd4lxBk` 说明满或接近满血条制作血瓶、消耗血条的 90%、两个对话选项均可制作、死亡与离服保留血瓶；Tier 1 见 Core 前须持有 3 瓶，否则即死。明确卡片未给数值化最低血量和命名地标，不能套用披风卖家的桥下位置。
- `locations/npcs/vampire-insider/`：新增 Direct Answer、Quick Answer（4 问）、Probability Table（3 列 `prob-wide`）、Verification 固定 6 行、Sources、Related Questions。按 `El1B6pYq` / `IDLC0xd5` / `gFgtMVmM` 确认 Autumn only、与 Wekapipo 共用出生地点、1/100 每 90 秒、红色全服提示、每服一个；概率随倒计时增加但未给增长表，离场时间仍为 `???`，不能套用 Wekapipo 的 Winter / 5 分钟。100 次 / 150 分钟仅为独立固定 1% 的假设例子，不是实际等待时间或保证。4 片 Sunblessed Leaves 解锁 Crossbow 购买，不是免费奖品；木桩 100 Moola、银弹箱 10 发逐条对齐物品卡，不编造 Silver Ammo / Crossbow 价格。
- 关联事实修正：血瓶卡同时写“around 40 minimum”与任务费用 3×3、4×6、7×9（算术合计 96），三者所在的 NPC 页、`guides/vampire/` 与索引均明确披露冲突，不把任一数字当作实测或已验证总预算；`alignments/index.html` 删除可靠“40+”预算说法。吸血鬼指南里的 100–150 建议仍标为贡献者提示。
- 三张 NPC 页与吸血鬼指南各保留 Article / BreadcrumbList / FAQPage 三块，FAQPage 均为 6 问且与可见问答一致；删除与公共 `js/search.js` 重复的内联 FAQ 点击处理器。llms / llms-full / search-index / sitemap / site-meta 已同步。
- 验证：三张 NPC 页及吸血鬼指南在独立 Chrome 中 390 / 1280 双宽度实测均满足 innerWidth 与根 scrollWidth 等于目标宽度，无整页溢出；概率表仅在手机端容器内横向滚动，截图已检查。FAQ 鼠标、Enter、空格键开合均通过，未见应用异常。内置预览的点击未到达 FAQ 元素，未计为通过；独立 Chrome 已完成上述交互验证。`page-meta.js check` 通过、`validate-links.py` OK 164 / MISS 0、JSON-LD / 锚点 / 来源卡链接 / 索引解析 / `git diff --check` 均通过。未修改 `ru/`，本批已提交为 `5b10bf6`（10 个文件，含本规范）。提交时未包含 `alignments/index.html` / `alignments/faq/index.html` 的大幅修改，非本轮操作；保留这些内容，不计入本轮交付。

已完成并推送（独立提交）：
- `b585947`：`alignments/index.html` 与 `alignments/faq/index.html` 改造（原为工作区他方改动，经检查后单独入库）——四阵营（新增 Cleric）、Alignment Swapper 500 Moola 并重置 EXP/Tier、Vampire/Cleric 获取与离开、Pucci 3 Arrow Shards、Manual Wipe、Inlaw/Outlaw 与 Vampire/Cleric 出生点等按 `08odeJpH`、`9XorHMHD`、`4oo19qNm`、`sEIeRtwB`、`eXS6kZIQ`、`9Zd4lxBk`、`UWYekK3I`、`XvGhUFpi`、`TRHA6hS8`、`kVrY1oLE`、`SVQIU7Cl` 等卡片；新增 Direct Answer、Quick Answer、Verification 固定 6 行、Sources、Related Questions，删除旧 SEO 区块与重复结构；Article headline 与 `<title>` 对齐；FAQPage 由 `sync-faq-schema.py` 重建为 10 问 / 25 问；索引 llms / llms-full / search-index 已同步。验证：两页 JSON-LD 均为 Article / BreadcrumbList / FAQPage 三块、`sync-faq-schema.py` 幂等、`page-meta.js check` 通过、`validate-links.py` OK 164 / MISS 0、`git diff --check` 通过。未修改 `ru/`。

**Batch 2 页面状态**：
1. ~~`guides/beginner-guide/`~~（已完成，`e7d714e`）
2. ~~`locations/spawn-locations/`~~（已完成，`4a66089`）
3. ~~vampire 相关 NPC 页（`locations/npcs/conspicuous-vampire/`、`inconspicuous-vampire/`、`vampire-insider/`）~~（已完成，`5b10bf6`）

之后：Batch 3 长尾页面；全站审计重复的 FAQPage（例如 `locations/faq/` 有 3 个）和 `search-index.json` 里失效的 `#title-N` 子条目。

### 2026-12-25 缺口补齐 · 第一批：独立商店/服务地点页（`ebcb684`）
- 新增 8 个独立答案页：`locations/gun-store/`、`locations/general-store/`、`locations/bank/`、`locations/tailor/`、`locations/barbershop/`、`locations/outlaw-camp-dealer/`、`locations/sheriff-department/`、`locations/bounty-board/`；每页含 Direct Answer（唯一 `id="main-content"`）、Quick Answer（4 问）、正文事实表、FAQ、Verification 固定 6 行、📌 Sources &amp; Last Verified、Related Questions（6 卡），以及 Article / BreadcrumbList / FAQPage 三块 JSON-LD（FAQPage 由脚本重建，7 问）。
- 事实全部回查 2026-12-23 快照并逐卡引用：Gun Store `yIoWmISm`、Series 1 Blueprint `tJs76HvI`、M1911 `gFKMGCXy`、Nagant M1895 `VRgYSjPw`、Sharps Rifle `NrYFJBco`、Coin Gun `vwfv7Z4q`、Arrow Pack `HtEDRt7L`；General Store `nLlRDpGo`、Seamstress `HJHBVvR1`、Poncho Blueprint `5Xu13WXY`、Hat Vendor `Nx1Kp0Qj`；Bank `xyiRGHxR`、Character Slots `518gs3g5`；Tailor `9h8PHjrD`；Barbershop `Cxsio4JS`；Outlaw Camp Dealer `rcjeoShe`、Steel Wireset `wV5JsEkW`；Sheriff's Department `3gLk1fCi`、Jailer `jApL82PZ`、Wesley `Ezh6U6q3`、Gangs `bDlxgKkX`；Bounty Board `bDmMvahX`。
- 未验证说法的处理：4 把 SERIES-1 枪中快照只有 M1911 / Nagant M1895 / Sharps Rifle 明确写由 Series 1 Blueprint 解锁，页面写明“卡片说共 4 把”但不编第 4 把名称，也不编材料清单；Bank 页明确“当前卡片没有 wipe 规则”，不沿用旧站“wipe 后不保留”说法；Outlaw Camp Dealer 页明确卡片未写阵营限制；Barbershop 页明确卡片未写发型有 gameplay 效果；General Store 卡片未写城镇名，页面说明 Hat Vendor 称其 Coyote General Store、hub 归为 Main Town。
- 补全 Seamstress 相关已核实事实：General Store / Tailor 页加入“在 Coyote General Store 用 1000 Moola + 蓝图也可制作 advanced poncho”；Poncho Blueprint 来源写明 fishing / safes / chest loot pool，且不可丢弃。
- `locations/index.html`：把 8 张商店/服务卡改为指向新独立页的链接（Gun Store / General Store / Bank / Sheriff’s Department / Bounty Board / Tailor | Seamster / Barbershop / Outlaw Camp Dealer），补 “View … Guide →”，删除 Tailor 卡上未经 Trello 支持的 “Clothing changes are purely visual and don't affect gameplay” 说法，改为 Seamstress 说明；Barbershop 的 Shave 一项原本已存在，补注 “removes the beard”。
- 索引同步：`llms.txt` 8 行、`llms-full.txt` 8 个 Direct Answer 块、`search-index.json` 8 主页 + 56 个真实锚点（`#quick-answer`、正文 section、`#faq`、`#verification`、`#sources`、`#related`）、`sitemap.xml` 8 URL、`data/site-meta.json` 全部更新为 2026-12-23。
- 验证：8 页 JSON-LD 均为 Article / BreadcrumbList / FAQPage，FAQPage 7 问，`id="main-content"` / `id="quick-answer"` / `id="verification"` 各 1；4 列 Throwable 表加 `data-table prob-wide`；`page-meta.js check` 通过（9 页）；`validate-links.py` OK 157 / MISS 0；`search-index.json` 652 条、469 个带锚点 URL 全部解析到现有 id（MISS 0）；`git diff --check` 通过。无头 Chrome 对 8 页 + `locations/index.html` 在 390px 与 1280px 实测 `innerWidth == root.scrollWidth`，除屏幕外 skip link 外无元素溢出（Throwable 表仅在 `.data-table-wrapper` 内横滚），截图检查正常。未修改 `ru/`。

### 2026-12-25 缺口补齐 · 第二批：Halloween 2026 内链与过期日期（`8b829c7`）
- Halloween 2026 入口补齐（原先孤立页面 `guides/halloween-2026/`）
  - `guides/index.html`：新增 🎃 Halloween 2026 Archive 卡片（标注 `Archived · not live obtainment`）；meta / og / twitter / CollectionPage description 同步改为覆盖 Bridgmas 2026 与 inactive Halloween archive；CollectionPage `numberOfItems` 13→14 并新增 ListItem 14；页底 Last verified 更新为 December 23, 2026。
  - `stands/skins/index.html`：`#halloween-archive` 区块增加指向 `/guides/halloween-2026/` 的段落（Candy 掉落概率、The Spirit of Halloween 配方 35 Candy + 2 Arrow Shards at Mud Witch、Event NPCs、skins）。
  - 首页 `index.html`：Bridgmas 卡片后新增 `#halloween-2026` 入口区块，概述 archived 状态并链接完整指南。
- 过期日期清理
  - 17 页 `Last verified` 从 November 3, 2026 改为 December 23, 2026：`items/dogbane-herb/`、`items/rokakaka-fruit/`、`guides/index.html` 及 14 个 stands 页（20th-century-boy、crazy-diamond、gold-experience-requiem、hermit-purple、hey-ya、killer-queen、king-crimson、magicians-red、mandom、purple-haze、silver-chariot、stone-free、tubular-bells、whitesnake）。
  - `page-meta.js touch --date 2026-12-23` 更新 26 个路径的 `data/site-meta.json`、页内 `#page-update-meta`、footer、`sitemap.xml` lastmod 与 `llms-full.txt` Last Updated。其中 8 个原本停留在 2026-11-03 的旧页为日期/元数据清理，未做正文重建：`cards/card-builds/`、`cards/high-noon/`、`cards/how-to-get-cards/`、`items/pickaxe/`、`items/silver-dagger/`、`locations/red-corner-fight-club/`、`stands/gold-experience-requiem/`、`stands/practical-acquisition/`；这些仍可作为 Phase 4 结构改造候选。
  - 保留两处合法 November 3, 2026 历史引用：`guides/halloween-2026/` 的卡片最后活动日期说明、`stands/mr-president/` 的 “Trello card last active November 3, 2026”。
- 索引同步：`llms.txt` guides 行、`llms-full.txt` `/guides/` Direct Answer 与 Updated 日期、`search-index.json` guides 描述、`sitemap.xml`。
- 验证：`page-meta.js check` 通过（9 页）；`validate-links.py` OK 157 / MISS 0；全站扫描无残留 `2026-11-03` / `Last verified: November 3, 2026` 页面；`guides/index.html` JSON-LD（CollectionPage / WebSite / BreadcrumbList）解析正常、`numberOfItems` 14 与 14 个 ListItem 一致；sitemap XML 可解析；`git diff --check` 通过。无头 Chrome 对 `/guides/`、`/stands/skins/`、`/`、`/guides/halloween-2026/` 及抽查页（`/stands/whitesnake/`、`/stands/gold-experience-requiem/`、`/items/dogbane-herb/`、`/cards/high-noon/`、`/locations/red-corner-fight-club/`）在 390px 与 1280px 实测 `innerWidth == root.scrollWidth` 且无溢出。未修改 `ru/`。

### 2026-12-25 缺口补齐 · 第三批 A：高价值物品独立页（`f1993cb`）
- 新增 5 个独立答案页：`items/coin/`、`items/lasso/`、`items/salt/`、`items/steel-wireset/`、`items/wooden-stake/`。每页含 Direct Answer（唯一 `id="main-content"`）、Quick Answer（4 问）、正文事实表、FAQ、Verification 固定 6 行、📌 Sources &amp; Last Verified、Related Questions（6 卡），以及 Article / BreadcrumbList / FAQPage 三块 JSON-LD（FAQPage 7 问）。
- 事实全部回查 2026-12-23 快照并逐卡引用：
  - `items/coin/`：General Store `nLlRDpGo` coin trick $125；Coin `gb0a0IVg`（10 Moola、E 键未装备也可丢、glimmer 时射击/近战把 hitscan 弹向最后伤害过的实体、捡回返 10 Moola、无 Coin Roller 一次冷却）；Coin Roller `hkWM41Vl`（Burn 2.4×3 ticks = 7.2、Silver Burn、Explosion 5–6；未写三选一概率）；FAUX: Coin Roller `IQnu7zxG`（自抛自接、10 次 parry 后 enrage、相机重定向、lethal 自动处决、不需要该卡也能接别人扔的 Coin）。
  - `items/lasso/`：General Store $150；Lasso `1UBnC7WQ`（hold 远抛、M2 对 knocked body 抓 30 秒或被抓者/自己 ragdolled、escape UI 只有片段无文字规则）；Jailer `jApL82PZ`、Bounty Board `bDmMvahX`（Bounty Poster、仅 Inlaw、悬赏 ≥100 Moola、2x poster 奖励 + 有机会出 Stand Arrow 的箱子、被关 Outlaw 赎回没收物品）。
  - `items/salt/`：Salt `xjm9GEjl`（$25 General Store、补 1/4 盐槽、携带 8）；Bag of Table Salt `8yGKy8wU`（M1 按光标放盐堆、银弹两发引爆并连锁相邻盐堆、中等伤害且对吸血鬼加成并覆盖盐；M2 连续挥撒、低伤害但每次覆盖吸血鬼、命中后吸血鬼中状态 blur + 吸血、再被银击中会爆炸）；Salt Sensei `fQSu6M8K`（地图左上瀑布、任务后给袋）；Salt Quest `4toWRSHS`（杀 10 名 vampire players → 交谈 → 可选要一袋盐）。卡片无伤害数值与盐槽总量，页面明确未写。
  - `items/steel-wireset/`：Crafting Station `7UxQfPpe`（2x Steel Rod + 2x Steel Spring + 1x Copper Wire；站点含 Ridge B. County 火车站旁仓储楼与 Digsite）；Outlaw Camp Dealer `rcjeoShe`（350 Moola，卡片未写阵营要求）；Steel Wireset `wV5JsEkW`（点击定起点再点击朝光标延伸、右键对应 Twenty Meter Radius Steel）；Silver Wireset `N8dQE8Mo`（“Applies silver damage” 与 Steel 卡的 “silver burn” 措辞差异并列保留；15→7.5 damage reduction downside 在 2026-11-21 更新移除）；Twenty Meter Radius Steel `FQ4bVnqB`（仅有视频，无文字数值，未编造 20 米效果/伤害）。未写线材伤害、持续时间、冷却。
  - `items/wooden-stake/`：Wooden Stake `w29ORoKQ`（4 来源：crafting、Vampire Insider 100 Moola、pine trees 5%、Seasoned Hunter；~10 秒或吸血鬼自行拔出、期间燃烧、对人类伤害极低）；Crafting Station `7UxQfPpe`（1x Wood + Silver Dagger 或 Poaching Blade，工具不消耗）；Vampire Insider `El1B6pYq`（每服一个、每 90 秒 1/100 且仅 Autumn、红色全服提示、与 Wekapipo 同刷新模式、4 Sunblessed Leaves 后可买 Crossbow、消失时间仍 `???`）；Seasoned Hunter `eutZV6qb`（自带木桩、吸血鬼从其取得血液 −45%、最大 HP −10）。未编造木桩伤害/燃烧速率/射程。
- 内链更新：`items/index.html` 的 5 行表格改为链接并补齐事实（Lasso $150、Salt 1/4 槽、Steel Wireset 配方/350、Wooden Stake 配方/条件），`#coin-and-tonics` 的 Coin 标题加链接，Related Item Guides 增加 5 张卡；`locations/general-store/` 价格表链接 Lasso / Coin trick / Salt；`locations/outlaw-camp-dealer/` 正文的 Steel Wireset 加链接。
- 索引同步：`sitemap.xml` 5 URL、`llms.txt` 5 行、`llms-full.txt` 5 个 Direct Answer 块、`search-index.json` 5 主页 + 42 个真实 section 锚点（`#quick-answer`、正文、`#faq`、`#verification`、`#sources`、`#related`，当时共 699 条，511 个带锚点 URL 全部解析成功）；`page-meta.js touch --date 2026-12-23` 同步 8 个路径（含 `/items/`、General Store、Outlaw Camp Dealer）。
- 验证：`page-meta.js check` 通过（9 页）；`validate-links.py` OK 162 / MISS 0；5 页 JSON-LD 均为 Article / BreadcrumbList / FAQPage、FAQPage 7 问、Article headline 与 `<title>` 一致、`id="main-content"` 各 1、id 无重复、页面内部链接目标均存在；sitemap XML 可解析；`git diff --check` 通过。无头 Chrome 对 5 页 + `/items/` + General Store + Outlaw Camp Dealer 在 390px 与 1280px 实测 `innerWidth == root.scrollWidth` 且无元素溢出。未修改 `ru/`。

### 2026-12-25 缺口补齐 · 第三批 B：物品与 Stand Arrow 独立页（`5a28e0c`）
- 新增 5 个独立答案页：`items/stand-discs/`、`items/meteor-shard/`、`items/arrow-pack/`、`items/flame-arrow-pack/`、`stands/stand-arrows/`。每页含 Direct Answer（唯一 `id="main-content"`）、Quick Answer（4 问）、正文事实表、FAQ、Verification 固定 6 行、📌 Sources &amp; Last Verified、Related Questions（6 卡），以及 Article / BreadcrumbList / FAQPage 三块 JSON-LD（FAQPage 7 问）；`stands/stand-arrows/` 面包屑为 Home → Stands → Stand Arrows。
- 事实全部回查 2026-12-23 快照并逐卡引用：
  - `items/stand-discs/`：Stand Discs `Z2F8KCJs`（disc 永久、跨 wipe 后变成空 disc；存于 disc 的 Stand 会随角色 wipe 消失；use 转移/交换当前 Stand 连同 skin；卡片划掉旧句 “refresh your character / return to spawn point if missing hp”，页面按划掉状态标注而非当作现行规则；Pucci 免费给 1 个或 500 Robux 购买且购买有 custom animation；卡片未写 Moola 价或免费 disc 是否可重复）；Pucci `XvGhUFpi`（Moe’s Guns 旁砖楼内；3 Arrow Shards 换 1 个免费 Storage Disc；需 Tier 3 且有 Stand；Whitesnake → C-MOON；vampire 换 disc 后可再交谈恢复人类；对 Whitesnake 用户有特殊对话 “no use yet”）。
  - `items/meteor-shard/`：Meteor Shard `zOQylLgq`（chest 与 mini-safe 掉落池按 Dogbane 同率，另加 Meteor Shower；使用后要么恢复缺失肢体并完全治疗、要么在脸上爆炸并短暂 ragdoll，卡片未给概率或是否消耗；夜间在 Ridge B. County 后方 Moe Wolff’s dwelling 按手持 click 召唤，shard 亮红表示可召唤，事件间 5 分钟冷却，Moe Wolff 最常见）；Seasons And Seasonal Events `p8VGGvzD`（每日 9pm GMT+2 即约每 12 小时换季 Summer → Autumn → Winter → Spring；每季每 2 小时有 “great chance” 触发季节事件；Meteor Shower 文字与季节列表冲突：正文写 “summer + winter and last for 5 minutes”，列表却写 Summer = Meteor Showers（x amount of time）与 Spring = Meteor Showers（x amount of time），页面并列披露、不擅自裁决；Shower 期间 screen shake，随机地图点落 1 个可互动 meteor，采 Meteor Shards 的 QTE 难得多）；Dogbane Herb `3ti68ECV`（4% any chest、3% safes，用于解释 “same rate as Dogbanes”，Meteor Shard 卡未重复印百分比）；Moe Wolff `UWYekK3I`、Brulaques `zKzodJ91`、Thriller Night `uFVXPwyN`（33% 替代 Moe Wolff / 替代 Moe Wolff 或 Brulaques 等各自措辞）；Bosses & Events header `5LVp7iuM`（所有 meteor shard 遭遇 33% 机会，且每次未出 Thriller Night 时提高）。Probability Table 只列已印数字与 “most common，未印 Moe 百分比”，不把两个 33% 算术补成 Moe 的具体概率。
  - `items/arrow-pack/`：Arrow Pack `HtEDRt7L`（5 arrows，5 Moola；Gun Store 货架及地图其他特定位置，卡片未列其他位置、未写 crafting 配方或重生时间）；Gun Store `yIoWmISm`；Crafting Station `7UxQfPpe` 的 “Ammo Pack (5)”（1x Brass Bullet Tip + 1x Brass Casing）是枪械弹药，不与 Arrow Pack 混同；Flame Arrow Pack `znicZ5jC` 对比资料。
  - `items/flame-arrow-pack/`：Flame Arrow Pack `znicZ5jC`（10 flame arrows；chests rare drop；可购于 Moe’s Guns / Gun store；未印 Moola 价格、掉落率和箭矢伤害/点燃时长）；Crafting Station `7UxQfPpe`（1x Arrow Pack + 1x Molotov，crafting 给 EXP，站点含 Ridge B. County 火车站旁仓储楼与 Digsite）。
  - `stands/stand-arrows/`：Stand Arrows `SWSzB0KC`（“Not to be confused with Arrow Shards; this item is the full arrow”；经 Crafting Station 获得；equal odds，可给任何 common/rare Stand regardless of rarity，除 unobtainable 或 specific obtainment 方法者外，且 guaranteed；未列 eligible 名单或数值概率）；Crafting Station `7UxQfPpe`（Stand Arrow: 4x Arrow Shard）；Arrow Shards `ejwBKp0q`（单独写 “Around 3% chance for a rare stand from arrows”，页面分别归因、不合并成统一概率；其 “已有 Stand 不能使用” 规则仅归 Arrow Shards 卡，不套到 Stand Arrows 卡）。
- 内链更新：`items/index.html` 的 Arrow Pack / Flame Arrow Pack / Meteor Shard / Stand Discs 四行改为链接并补事实，Related Item Guides 增加 4 张卡；`locations/npcs/pucci/` 的 Stand Storage Disc 加链接；`locations/gun-store/` 的 Arrow Pack 改内链并补 Flame Arrow Pack 说明；`guides/bosses/` 三处 Meteor Shard 加链接；`guides/crafting/` 的 Arrows 配方补链接并新增 Flame Arrow Pack 行；`stands/arrow-shard/` 与 `stands/how-to-get-stand/` 的 Stand Arrow 链接到新页。
- 索引同步：`sitemap.xml` 5 URL、`llms.txt` 5 行、`llms-full.txt` 5 个 Direct Answer 块、`search-index.json` 5 主页 + 43 个真实 section 锚点（现 747 条，554 个带锚点 URL 全部解析成功）；`page-meta.js touch --date 2026-12-23` 同步 12 个路径（5 新页 + 7 个改动页）。修正上一批进度记录中的计数：第三批 A 实际新增 42 个 section 锚点，当时带锚点 URL 为 511（不是 694）。
- 验证：`page-meta.js check` 通过（9 页）；`validate-links.py` OK 166 / MISS 0；5 页 JSON-LD 均为 Article / BreadcrumbList / FAQPage、FAQPage 7 问、Article headline 与 `<title>` 一致、`id="main-content"` 各 1、id 无重复、页面内部链接均存在；sitemap XML 可解析；`git diff --check` 通过。无头 Chrome 对 5 新页 + `/items/` + Pucci + Gun Store + Bosses + Crafting + Arrow Shard + How to Get Stand 共 12 路径在 390px 与 1280px 实测 `innerWidth == root.scrollWidth` 且无元素溢出。未修改 `ru/`。

### 2026-12-25 缺口补齐 · 第四批 A：八张旧结构页面重建（`82d2f89`）
- 将 8 张旧结构 / 空壳页面重建为完整答案页：`cards/card-builds/`、`cards/high-noon/`、`cards/how-to-get-cards/`、`items/pickaxe/`、`items/silver-dagger/`、`locations/red-corner-fight-club/`、`stands/gold-experience-requiem/`、`stands/practical-acquisition/`。每页含 Direct Answer（唯一 `id="main-content"`）、Quick Answer（4 问）、正文分节、FAQ `.faq-item`、Verification 固定 6 行、📌 Sources &amp; Last Verified、📚 Related Questions（6 卡），以及 Article / BreadcrumbList / FAQPage 三块 JSON-LD（FAQPage 7–8 问）；旧 HowTo schema、重复 related、ExitLag 推广、lang-redirect 与畸形嵌套 section 一并清除。
- 事实修正与来源（全部回查 2026-12-23 快照）：
  - `cards/card-builds/`：明确所有组合为本站编辑建议，非官方 loadout 或胜率榜；官方 Cards 卡列当前上限 6 张、Tier 3 可带 2 张 legendary + 1 张 common、Tier 6 可带 3 张 common。修正旧错：Archer's Child 是 1.5x 拉弓 / 2x 射速（无 dynamite arrows）；Quick Draw 是装备 fan-firing primary（revolver）进入 Quickdraw（非 fast weapon swap）；Belmont Family Crest 为对吸血鬼 +25% 近战并强化 Whip（非泛用 +25%）；Explosive Specialist 改为 Demolitions Expert + Flesh Automaton + Free Runner；新增 Mounted Gunslinger、High Noon Sniper、Kamikaze Bomber 等 9 组核心并逐卡引用 Trello。
  - `cards/high-noon/`：High Noon `QHumj6cw`（最大 HP -10；游戏内到正午播放音频提示并给 5 秒 auto-aim）与 FAUX: High Noon `psEIzo2d`（最大 HP -10；拥有 High Noon 时在 Ocular Prowess 期间给 auto-aim，代价是显著缩短 Ocular Prowess 时长）。两卡均未印稀有度、roll 价或掉率，页面不擅自补；两卡 -10 是否叠加也未印，页面明确不假设；High Noon Sniper 组合标为编辑建议（去掉旧摘要中的 Evil Eye 错误）。
  - `cards/how-to-get-cards/`：Mud Witch `Z6LXI7LY` 在 Swamp 读 fortune 获得卡；Cards `1hmFR4cO`（多数被动/增益、人类在 Tier 2、Tier 3、Tier 3 完成 350 EXP 时免费 1 选 3、当前上限 6 张、2 legendary + 1 common at T3 或 3 common at T6、列出 5 张 Standless 有额外加成的卡）；-SPECIALTY CARDS- `iQBdVDCz`（无对应 specialty 不能在 Mud Witch roll 到 specialty 卡）；Dogbane Herb `3ti68ECV`（5 个选项：仅已有 Stand 才显示的 Wipe your Path、年龄 -20 且下限 18、2500 Moola、Wipe Specialty (Spin) 连同 EXP/Tier/Mastery、Purchase/Swap Vessel；来源 5% swamp trees / 4% any chest / 3% safes、携带上限 20 等）。**150 Moola / 每轮 3 张选 1** 明确标为旧 wiki 文案，当前 Cards 与 Mud Witch 卡未印 roll 价或选项数量；删除旧页“3 张后必须删一张”、Old Books / 钓鱼 / ranked duel 记忆匹配等无 Trello 依据说法。
  - `items/pickaxe/`：Pickaxe `58jPDLNi`（QTE 是命中绿色小区域，连续 3 次完美则整条矿脉、否则只出 1 个矿；Meteor 的 QTE 难得多）；Pickaxe Girl `xHVBX6N4`（Digsite 售价 250 Moola；12 项资源售价）+ Pickaxe 卡的 13 项资源表（含 Zicardite 0.02%、Meteor 仅 Meteor Shower，Meteor 无售价）；Foundry `T5kSaadM` 冶炼配方（Copper/Iron/Zinc/Silver/Cobalt/Palladium/Gold 锭、Carbon、Pseudo-Glass、Refined Zicardite 等）。修正旧错：删除按键顺序 QTE、Flint 冶炼、未验证的 Coal 爆炸 / 编辑历史表 / 待补 GIF；Flint | Blacksmith `CeQtDqUY` 写明在 Ridge B. County 桥前靠近火车站、给 Can Questline、修 rusted Mares Leg / Snubnose 各 1500。
  - `items/silver-dagger/`：Silver Dagger `axqlfK8P`（chests 未知掉率、safes 1%；8 基础伤害、对吸血鬼已双倍 16；M2 抓取 28 total；timestop 内无伤害；银火只留吸血鬼身上、人类只受伤害，未印 DOT 数值或持续；未印吸血鬼 grab 单独总数，56 只是 28×2 算术）；Silver Prodigy `KRMGY0dd`（银弹上限 35→70、强化银弹伤害、匕首基础 8→9、hitbox 约 +25%、冲刺+M1 lunge、M2 终段 QTE +10 伤害与 50% Anti-Heal 5 秒；未提强化银火）与 Boy With Fists `jdd9nvMP`（近战 +20%、Standless 再增约 10、枪械精度 -35%、可与 Winged Man 叠加）。删除旧 FAQ 的 56 吸血鬼 grab 官方说法、“Silver Prodigy 强化银火”、silent takedown / no block / animation lock 与 Gold Quest 来源。
  - `locations/red-corner-fight-club/`：Red Corner Fight Club `mYDl1PdB`（卡片配图文案 “Outside of the Red Corner”；交互后垫子空置霓虹绿 / 占用霓虹红；两人就绪一起传送到下方 arena；打到对方 0 HP；输掉付 300 Moola；内部禁用 guns, utilities & etc.；外面的人可扔东西进来）；Spawn Locations `sEIeRtwB` 写 Red Corner 是 Outlaw 在 tunnel 的 spawn（删除旧 “Main Town”）；Getting Moola & XP `9R0JMddu` 将其描述为可押钱对打的场所（未印赢家奖金）；Ocular Prowess `s6RyMDoH` 说明其拳头攻速加成对 Red Corner 有用。旧 “Stands still work” 无卡面依据，明确标为未确认；保留 3 张本地图片并确认 200。
  - `stands/gold-experience-requiem/`：GER `zL5YtBIc` 在 Trello 是 “TBA | To be added” 列表中的空描述占位卡；本 wiki 标为 UNOBTAINABLE/SPEC，Arrow Shard / Corpse Part 获取表均为 No（标为 wiki 数据库分类）。True Life Giver（绿条 2.5 倍、可同时放 5 个技能）、E Barrage QTE 7 Page Muda 90 伤害、R 四变体（Life Giver Punch/Tree/Eagle/Scorpion Shot 45）、T 约 50% 治疗+ragdoll、G Return To Zero（5 秒 ragdoll、60 秒 CD、取消时间类能力但 Mandom / Time Erase 除外）、V 切换变体，全部明确标为 wiki 数据库 / 社区条目，非官方 Trello。基础 Gold Experience `Ob9NyEGy` 为独立 RARE 卡；皮肤卡 `R55NETp8` 仅列基础型 4 款皮肤，GER 无皮肤卡；Upcoming 的 2026-11-29 Dev Q&A 仅作社区转述。
  - `stands/practical-acquisition/`：把空壳 video stub 改写为书面 walkthrough。Arrow Shard 路线：Tackle Bait `kP9qGASK`（rod 150 / bait 10，rod 算 Utility 满位会替换物品）、Fishing Rod `rF1RWHaF`（按住点击向光标抛竿，QTE 收线；QTE 长度/难度按稀有度，会抖动，可钓鳄鱼；bait 放包里每次抛竿消耗 1，拉竿时间 2x、提升 Legendary 概率；Legendary 0.2%、带 bait 0.4%、Epic 4%、Rare 32.5%、Common 63.3%；Legendary 池含 Golden Bass 与 Arrow Shard）、Arrow Shards `ejwBKp0q`（Legendary fishing 0.1–0.2%；约 3% 出 rare Stand；不可丢、死亡/离开不丢、可存银行/仓库、已有 Stand 不能用）；Corpse Part 路线：Corpse Parts `1YlLMFbn`（3+ 人；每 30 秒 1/150 @3 人 → 1/40 @25 人；声音+黄色光柱 30 秒后消失；驱散 nearby fire 等负环境；抓握按住并周期性穿墙黄光脉冲；首次 0.5%、每脉冲 +0.5%、上限 50%；body part 被破坏/断肢或被击倒可被打掉；划掉的 vampire batswarm/wallhops/double jump 行按 “currently bugged” 说明）+ Stand Info `ASjmceYJ`（Corpse Part 后 5% rare / 95% common、任意 Stand roll 5% shiny）。概率表逐项标注来源卡；water method 明确标为社区/编辑提示且不写成功率；同步把 `components/nav.html`、`stands/how-to-get-stand/` CTA 与 `how-to-get-every-stand/` 链接文案由 “Video” 改为 “Practical Walkthrough / practical walkthrough”。
- 索引同步：`sitemap.xml` 8 个 URL 原本已存在且 lastmod 为 2026-12-23，无需改动；`llms.txt` 更新 8 行标题/描述；`llms-full.txt` 重写 8 个主页块为 Direct Answer 格式，并同步 Card Builds / How to Get Cards / Silver Dagger / Red Corner / GER / High Noon 等汇总段落里的旧错（Evil Eye、Dynamite arrows、Main Town、56 vs vampires、Pay 150 Moola、GER 无来源标注等）；`search-index.json` 重建 8 主页 + 77 个真实 section 锚点（替换旧 24 条），现共 808 条、615 个带锚点 URL 全部解析成功；`page-meta.js touch --date 2026-12-23` 同步 10 个路径（8 页 + `stands/how-to-get-stand/` + `how-to-get-every-stand/`）。
- 验证：`page-meta.js check` 通过（9 页）；`validate-links.py` OK 132 / MISS 0；8 页 JSON-LD 均为 Article / BreadcrumbList / FAQPage，且 FAQPage 7–8 问与可见 Quick+FAQ 一致、Article headline 与 `<title>` 一致、`#main-content` 各 1、id 无重复、Quick Answer 恰 4 组 h3/p、Verification 固定 6 行标签一致、Related 6 卡、内部链接存在；sitemap 未变；`git diff --check` 通过。无头 Chrome 对 8 页 + `stands/how-to-get-stand/` + `how-to-get-every-stand/` 在 390px 与 1280px 实测 `innerWidth == root.scrollWidth` 且无元素溢出；Red Corner 3 张图片本地 200。未修改 `ru/`。


### 2026-12-25 缺口补齐 · 第四批 B：八张物品 / NPC / Stand / Boss 页面补齐 Quick Answer 与 Verification（`7c619e8`）
- 为 8 张已有内容但缺少 Quick Answer / Verification 的独立页面补齐答案页结构：`items/dogbane-herb/`、`items/rokakaka-fruit/`、`items/clockwork-arm/`、`locations/gyro/`、`locations/crucible/`、`locations/wekapipo/`、`stands/c-moon/`、`guides/bosses/`。每页均含 Direct Answer（`answer-label` 由 Quick Answer 改为 Direct Answer，唯一 `id="main-content"`）、Quick Answer 4 组 h3/p、完整正文分节、FAQ `.faq-item` / `.faq-answer`、Verification 固定 6 行、📌 Sources &amp; Last Verified、📚 Related Questions 6 卡，以及 Article / BreadcrumbList / FAQPage 三块 JSON-LD（由 `scripts/sync-faq-schema.py` 按可见 Quick + FAQ 重建，去重后 6–10 问）；同步清除旧 `seo-block`、重复 `related-guides`、`Related` 标题及页尾重复结构；标题 / description / og / twitter / Article 统一为同一套文案。
- 事实修正与来源（全部回查 2026-12-23 快照）：
  - `items/dogbane-herb/`（重建正文）：以 Dogbane Herb `3ti68ECV` 为准——掉落 **5% swamp trees / 4% any chest / 3% safes**；补充 It Blooms `9xhnDCaT` 事件每轮约 **6–9 Dogbanes**（卡片原文分支数写作 “(3?)”）；Mud Witch `Z6LXI7LY` 的 **5 个选项**完整列出：Wipe your Path (Stand，仅拥有 Stand 时出现)、年龄 −20（下限 18，Dogbane 卡写明再小无效）、2500 Moola、Wipe your Specialty (Spin) 连同 EXP/Tier/Mastery（Spin `vJjAZlel` 写明重新获取需再付 25,000 Moola）、Purchase/Swap Vessel；携带上限 **20**，他人丢 Dogbane 可绕过，可丢 / 死亡离开保留 / 可存银行；Axe `Wt9Cjq3G` 确认沼泽树 2 倍血量且 Dogbane 仅沼泽树 5%。删除旧页 “Harvesting tea plants 可挖出 Dogbane”、旧 3 选项 Quick Answer、以及 “Tusk permanently disables walking and weapon use” 错误说法；Tusk 改按 Tusk `njamTddO` 的 Crippled（大幅减速、不能冲刺/闪避/用枪，Super Spin 恢复机动）说明，并注明 Mud Witch/Dogbane 两张卡未列 Stand 例外。
  - `items/rokakaka-fruit/`（重建正文）：Rokakaka Fruit `AeTaLAUx`——不可丢、死亡/离开保留、可存银行、最多携带 **10**（“only 10 will save”）；点击玩家提示对方 optionally “Split”，一次性执行年龄平等、交换 1–2 张卡、交易 Stand、交易时 3% 概率把 base Stand 变为随机 shiny；要求双方均 **Tier 3** 且 **拥有 Stand**。补充获取链：Rokakaka Seeds `9FMBeRfE`（来自 logging；不可丢、死亡/离开保留、可存银行、上限 10；种在 Grasslands 的 Rokakaka ground，约 30 秒发芽再约 30 秒结果，每颗种子结 1–3 果）与 Axe `Wt9Cjq3G`（砍树 **2%** 出 Rokakaka Seeds，swamp/normal 均有）。删除卡片未印的 “一次消耗多个 Rokakaka” 已知 bug 说法、旧答案中的 “1% shiny trade”，并补全 FAQ 与 6 张相关卡。
  - `items/clockwork-arm/`：保留已核对的 Clockwork Arm `BwZhzRvW` 配方（2 Steel Plate、2 Steel Spring、3 Copper Wire、2 Brass Ingot、1 Zinc Ingot）、-INFO- `TRHA6hS8` 增益/代价、Deconstruction | Nihil `0LUYVRZa` 与 Boundary `gu9P4goY` 说明、The Crucible `SVQIU7Cl` 300 Moola 上色与 4 组颜色列表；补 Direct/Quick/Verification/Sources/6 卡 Related；移除页尾 SEO block。
  - `locations/gyro/`：保留并核对 Gyro `sIERgpnd`（每服 1 个、每 90 秒 1/100、全服广播、越接近倒计时越常见、约每小时必出、5 分钟消失、轮换点位）、Road To Spin Quest `oX3MpNXQ`（主动发光 Spin 奇迹、Gyro 拒绝 >40 岁、Battle Hardened 125 kills / Tier 3 / 最高 15 连杀、Tusk Acts 1/2/3 或至少 16 次 Fight Club 胜利、Duelist's Mark、最终 25,000 Moola）、Spin `vJjAZlel` 与 True Man NPC `wm3k9pH3`（Mandom、200 HP、40% 二阶段、10–20% 稀有遭遇替换、Ringo's Cabin 概率更高）；补 Quick 4 问 / Verification / 6 卡相关；保留 12 张本地图片。
  - `locations/crucible/`：保留并核对 The Crucible `SVQIU7Cl`（“Accessed by using divine ascension”）、-INFO- 的 Divine Ascent 送达、Clockwork Arm 300 Moola 上色、Specialty Quests `WlQ6AnJ8` 的 Deacon Hollis / Vesper / Cantor Aurelio / The Arbiter（卡面未写谁在 Crucible）、The Boundary `gu9P4goY` 与 Crucible 为两张独立卡；补 Quick 4 问 / Verification / 6 卡相关。
  - `locations/wekapipo/`：保留 Wekapipo `IDLC0xd5`（仅冬季、每服 1 个、每 90 秒 1/100 + 橙色全服消息、5 分钟消失、轮换点位）、Wrecking Ball Quest `DxVZe7tx`（击杀 6 名不同 Spin 用户后购卡 2000 / 3000 Moola）、Spin: Wrecking Ball `d5RcZHB3`（蓄力直击致盲半屏 2 秒、球速为普通 Spin 80%、移速 +10 而非 +15%）、Wrecking Ball `ZVQphFir` 与 FAUX `HL1Z0EjB`（12 卫星、2–3 伤害 / 暴击 3、轻微追踪、直击 −35%）及 Seasons `p8VGGvzD`；删除卡片未印的 “Wrecking Ball 把 Spin 特效/UI 从绿变橙” 说法；补 Quick 4 问 / Verification / 6 卡相关；保留 4 张本地图片。
  - `stands/c-moon/`：保留 C-MOON `CDMb5Ry1` 全部被动/技能/伤害/冷却及 Extras、C-MOON Quest `wpGwv6c9` / Stand Info `ASjmceYJ` 获取步骤与 Arrow Shard: No / Corpse Part: No；修正 UNIQUE 表述：UNIQUE 是本 wiki Stand Showcase 标签，官方 Stand Info 只列 Default / Rare 为标准池并说明存在特殊获取 Stand，FAQ 不再写 “Official Trello labels C-MOON as UNIQUE”；补 Quick 4 问 / Verification / 6 卡相关（移除旧 4 卡中的无关链接）。
  - `guides/bosses/`：保留 Moe Wolff `UWYekK3I`（Meteor Shard 在 Ridge B. County 旁 arena 召唤、约 5 分钟冷却、白天消失、700 HP + 每多 1 名玩家 +200、30 秒内造成最多或 ≥10% 伤害者可交互、Vampire 满足条件跳过 QTE 自动成功、失败被带入天空变 Vampire、成功得含 Arrow Shard 宝箱、30–60% HP 吸血鬼阶段、Shriek 禁用 Stand 15 秒等）、Brulaques `zKzodJ91`、Thriller Night `uFVXPwyN`、Bosses header `5LVp7iuM`（33% 概率、每次未出 Thriller Night 递增；每个存活玩家各自得宝箱，必得 1–2 Roka seeds，全部宝箱合计最多 3 个）、Train Robbery `MGwaMyQ5`、It Blooms `9xhnDCaT`、True Man NPC `wm3k9pH3`、Bank Robberies `Js9cdJut`；补 Quick 4 问、2 条 FAQ（Meteor Shard Boss 奖励规则、Moe 700+200 HP/人）、Verification 与 6 卡相关（去掉旧页自链 `/guides/bosses/`）。
- 索引同步：`sitemap.xml` 仅 `clockwork-arm/`、`crucible/`、`gyro/`、`wekapipo/` 四处 lastmod 由 2026-12-22 更新为 2026-12-23（其余 4 页原本已是 23）；`llms.txt` 更新 8 行标题/描述；`llms-full.txt` 重写 8 个主页块为 Direct Answer 格式，并修正 Rokakaka / C-MOON / Bosses and Events 汇总段以及 Items、Mud Witch、Locations、Mechanics 等旧汇总里 Dogbane 仅 4% 胸箱 / 3 选项 / 150 Moola 卡价等旧说法；`search-index.json` 重建 8 主页 + 73 个真实 section 锚点（替换旧 13 条），现共 **876** 条、**683** 个带锚点 URL 全部解析成功、无重复 URL；`page-meta.js touch --date 2026-12-23` 同步 8 个路径。
- 验证：`page-meta.js check` 通过（9 页）；`validate-links.py` OK 120 / MISS 0；8 页 JSON-LD 均为 Article / BreadcrumbList / FAQPage、Article headline 与 `<title>` 一致、meta/og/twitter/Article description 一致、`#main-content` 各 1、id 无重复、Quick Answer 恰 4 组 h3/p、Verification 固定 6 行标签一致、Sources 与 Related 标题正确、Related 6 卡、旧 `seo-block` / `related-guides` 已清除；`git diff --check` 通过。无头 Chrome 对 8 页在 390px 与 1280px 实测 `innerWidth == root.scrollWidth` 且无元素溢出（16 项全 OK）；页面引用的 17 张本地图片（Gyro 12、Wekapipo 4、C-MOON 1）全部存在。未修改 `ru/`。

### 2026-12-25 缺口补齐 · 第四批 C：八张高人气 Stand 详情页重建为答案页（`be6a56d`）
- 重建 8 张高人气 Stand 详情页：`stands/star-platinum/`、`stands/star-platinum-the-world/`、`stands/king-crimson/`、`stands/killer-queen/`、`stands/gold-experience/`、`stands/crazy-diamond/`、`stands/whitesnake/`、`stands/twau/`。每页均含 Direct Answer（`answer-label` 为 Direct Answer，唯一 `id="main-content"`）、Quick Answer 4 组 h3/p、按官方技能表重排的分节正文、FAQ 4 条 `.faq-item` / `.faq-answer`、Verification 固定 6 行、📌 Sources &amp; Last Verified、📚 Related Questions 6 卡，以及 Article / BreadcrumbList / FAQPage 三块 JSON-LD（由 `scripts/sync-faq-schema.py` 按可见 Quick + FAQ 重建，去重后 8 问）；同步清除旧页 `seo-block`、旧 `related-guides`、旧 4 卡 Related 与重复 Head 描述，标题 / description / og / twitter / Article description 统一。旧页缺失 Quick Answer 与 Verification 的问题在本批全部补齐；8 张页不再保留旧版侧栏 All Stands 列表。
- 事实修正与来源（全部回查 2026-12-23 `data/trello-snapshot.json`）：
  - `stands/star-platinum/`（Star Platinum `tX052QeF`）：RARE Humanoid；修正旧页技能：E Barrage 1.1/hit & 12 finisher = 54 总伤 15s；R Ora Punch 8+8+14 = 30 总伤 12s（含 Skull Breaker 处决 “A lot. (10099)”）；T Star Finger 21+1、20s、可鼠标瞄准致晕；G Stand Jump 10、15s（撞墙自身 10 + 短暂 ragdoll）；G2 Time Stop Movement（时间停止中 Stand 必须在外、卡片冷却标为 ??；可在时停中移动/行动、反制时停并在时停结束时免伤）；V Judgement Grab 6+1.3/punch+11 = 32 总伤、空放 9s / 命中约 30s；Humanoid 被动格挡 F。Star's Essence `b5IZvyFq`：用 Star Platinum 的 Time Stop Movement 必得；使用后进化为 Star Platinum: The World；使用时可抽 shiny SPTW，shiny SP 进化后保持 shiny。旧页 “Beatdown grab” 等写法纠正为 Judgement Grab，补 8 个皮肤来源：本地 5 图（HFTF、Intro、Judge、OVA、Strength）与官方 skin 卡 `O80lL2Vs` 的 7 项（OVA、HFTF、Star Potinum、Strength、Intro、Judge、Louvre Platinum）。
  - `stands/star-platinum-the-world/`：修正旧页 DEFAULT 为 **Unique Obtainment**（`30WjhGx6`），不可由 Arrow Shards / Corpse Parts 获得；被动 Heightened Senses：Stand block/guard 开启 0.35 秒 Counter，被攻击时传送并获得短暂加速；E Barrage 1.0/hit & 11 finisher = 37 总伤 15s；R Ora Punch 30、11s（砸地落 debris、ragdoll + Grounded 1s）；T Bearing Shot 7/10×3、12s（7 基础 / 16 爆头，可弹射）；G Time Stop 1–3s（按住决定时长）、30s、可反制时停；V Beatdown 0.4/hit & 15 finisher = 36 总伤 45s；V2 在时停开始 0.8s 内 Beatdown = 24 总伤 45s 并让时停持续整个 Beatdown + 大幅击退。补官方皮肤 `pmI7shlz`（Stone Ocean 改 T 为鱼叉投掷、Final Beatdown、Star Platinum Arcade）与本地 2 图（Final Beatdown、Stone Ocean）。
  - `stands/king-crimson/`（`8LNReVf8`）：RARE Humanoid；Frail −20 max HP；Humanoid M1 13+13+13+18；E Eye Gouge 14（V=19）11s 致盲半屏，HP<50% 时在 Time Erase 中使用会掷血致盲 3–5s；R Heavy Chop 20（V=30）16s 击倒；T Donut 29+5（V=39+5）28s 刺穿投掷并跟随准星；G Foresight 8s（Epitaph 一次 Auto Dodge + 预判移动）；V Time Erase 15s + 每秒 erased 加 2s、上限 40s（原地分身用 KC 攻击、本体无敌隐身、下一击增强，可地面用，不能在 Time Erase 中穿模）；G+V Time Erase 8s（预知并抹除，按速度把附近玩家传送到未来位置，可越障）；隐藏互动：Foresight 生效期间移动并在落地前 Time Erase，会把 KC 传送到最近玩家并跳过前摇。修正旧页 “Epitaph HOLD 自动闪避”“Time Erasure 加速 ~5 秒”等错误，补官方皮肤 `FSfLDPYh`（False Requiem、Manga King Crimson、Chef King Crimson、Monochromatic King Crimson）。
  - `stands/killer-queen/`（`bML8TBfV`）：卡片无 Rare 标签，按 wiki 口径为 Default Humanoid；Frail −20 max HP；Humanoid M1 7+7+7+9；Resounding Blasts：爆炸类技能之间 3s 间隔（与技能自身冷却分开），只 ragdoll 约 1s；Coin utility M2 爆炸；Demolitions Expert 卡 buff 爆炸伤害；E Barrage 0.8/hit & 7 finisher = 13 总伤 15s；R Chop 8+20 = 28、10s（种下炸弹稍后爆炸）；T Primary Bomb 5+39、15s（两段：标记任意表面/玩家/物品，再按 T 引爆；炸弹会消失；物品炸弹碰到玩家会转移）；G Secondary Bomb 1×6 + 19 爆炸 = 每次命中 25 总伤、30s（Sheer Heart Attack 缓慢追踪最近热源如 Flame Arrows/玩家，耗体力，按 G 召回；施加于 SHA 的部分状态会转移给本体）；V Bubble Bomb 28、20s（两段 Stray Cat 空气泡，按躯干相对方向瞄准，不能穿墙/表面，再按 V 引爆）。删旧页 “No skins available”，补官方 skin 卡 `8nTWtMJq`（Clay Killer Queen、Ghostly Killer Queen、Killeluga）。
  - `stands/gold-experience/`（`Ob9NyEGy`）：RARE Humanoid；Humanoid M1 9+9+9+12；旧页 Life Giver 黄色条被动按卡片划掉并注明 “Disabled with rework”；E Barrage 0.8/hit & 9 finisher = 40 总伤 15s；E2 Wry Barrage / 7 Page Muda 0.3/hit & 5 finisher = 40 总伤 25s（Barrage 期间 QTE，重击退消耗全部体力，最长 Barrage，终结不增伤）；T Treebranch Assault 5+1/hit+10 = 39 总伤 18s；V Variant Switcher 0s，循环切换 R/G 的 Life Giver / Plant Life / Animals / Critters。Life Giver：R Life Punch Internal 12、12s（可移动拳，施加短暂完全禁用状态；旧 “反控+模糊” 已划掉）；G Life Giver 35s（自回 25 HP；若贴脸则改为治疗对方并 ragdoll）。Plant Life：R Tree 12 拳 + 1×5 树 = 17、32s（下砸召树抬升周围；树受外部伤害反射给攻击者）；G Vines 15s（在传播距离内缠绕减速，超距断裂）。Animals：R Eagle 3×5 抓击 + 6×3 鹰 = 33、8s（短程自动追踪鹰锁定 3 次后钻地）；G Crocodile 100s（按住、需实地，5–10 每咬，无 deathroll，不能咬肢体）。Critters：R Scorpions 12+9 直拳，蝎子 2.5×4+2.5×4 = 20、10s（每拳召 4 只追踪蝎，直拳本身不召蝎；旧 “不再施毒？” 已划掉）；G Frog 40s（贴躯干 8s，脱离后跳走 12s；蛙受外部伤害反射）。删旧页 “No skins available” 与 ~30 HP 自疗，改正 25 HP；补官方 skin 卡 `R55NETp8`（Toxic、White、Cracked、Silver Gold Experience）并注明 GER 无 skin 卡。
  - `stands/crazy-diamond/`（`PpC2pZ6s`）：卡片无 Rare 标签，按 wiki 口径为 Default Humanoid；Humanoid M1 11+11+11+15；E Barrage 1.0/hit & 11 finisher = 38 总伤 15s；R Range Strike 1.2/hit & 10 finisher = 22 总伤 18s；T Bearing Shot 18 身体 / 27 爆头、8s；G Blood Blade 7、20s（消耗 10 HP，标记敌人）；V Restoration Mode Toggle 1s（光环变化，shiny 不同；常规伤害反向转为治疗；解锁变体）；G+R Reconstruct 20、12s（10% 永久换脸；对地面则造土墙）；G+V Rush 4×5 = 20、22s（有墙则绕墙，或有附近对手时造土陷阱）；V+G+T Restoration Bearing Shot 32、无冷却标注（Restoration 模式下 Blood Slash 命中后自动追踪）；额外终结：Rush 后接 Range Strike（Extras 中写作 “Ranged Strike”）在处决阈值内把对手变成怪异岩石。删旧页 “No skins available”，补官方 skin 卡 `1GsufQ74`（Disco Crazy Diamond 每约 8s 交替配色并改 VFX、Crazy Ruby、Yellow Crazy Diamond、Deimos Crazy Diamond）。
  - `stands/whitesnake/`（`LvKMIMyL`）：RARE Humanoid；Humanoid M1 9+9+9+12；Disc Removal 被动：打完整套 Stand M1 或 Head Grab 成功会摘下对手 Stand disc 使 Stand 失效，直到对方捡回或约 20 秒；E Barrage 0.8/hit & 9 finisher = 17 总伤 15s；R Head Grab 5+15、13s（刺入后 rip disc 禁 Stand）；T Command Disc 13、15s（直击玩家反转控制；击表面爆 13；击敌方实体则转化为友方攻击其他敌人）；G Melt Your Heart 15 + 1.5/tick = 57 总伤、14s（四个酸池 DOT，久留会 Sleep + Hallucination）；V Pilot（仅地面）0s（分魂从远处操控；操控中 E 会拔出左轮若持有，可射击不能装填，否则普通 Stand Barrage，无弹药也 Barrage）。修正旧页把 Pilot 写成 pistol/revolver 的含混说法为卡片所印 revolver；本地 All Star 图路径确认为 `/skin/Star Platinum | The World skins/Whitesnake- All Star.webp`；官方 skin 卡 `wKopdRBP`（All Star Whitesnake、Grimesnake、King Snake）。
  - `stands/twau/`（`U8hwkEU7`）：RARE Humanoid time-manipulating；Humanoid M1 11+11+11+15；Checkmate（用刀时 Stand 同步投掷飞刀 Barrage）；Ol' Reliable（Me Time 中可射左轮，与普通手枪不同；剩余时停设为 1.25 且 TWAU 前冲拳 20+15；100s 冷却）；E Chop 16、8s（击退）；E2 Advancing Muda Punch 14、13s（Chop 命中后在冷却中复用 E 可钩住之前命中的对手）；R Gasoline and Match 5+19+Burn tick | 平均 ~55、最高 140、15s（投油桶浸湿、留油池；再按 R 后撤点火爆炸；浸湿减速并受所有来源增伤）；T Dual Knife Throw 5×4+5×4、12s（需 Knives，鼠标瞄准）；G Barbed Wire 15、20s（伤害+ragdoll，仅时停中减速；可穿行；反弹子弹；旧 “Requires Steel Wireset” 已划掉）；V1 Me Time 11s（按住决定 1–5s 时停，可反制时停）；V3 HP<25% 时 Me Time 30s（近乎瞬发 4s 恐慌时停）。修正旧页 “Short Timestop / Long Timestop ~4s 射 1 发增伤子弹 / Autotracking Chop” 等错误；本地 3 图（Manga、Neo、STW），官方 skin 卡 `MWtnwlgp` 4 项（STW、Manga TWAU、Neo TWAU、UTW / Ultimate The World）。
- 索引同步：`sitemap.xml` 仅 `star-platinum-the-world/` lastmod 由 2026-12-22 更新为 2026-12-23（其余 7 页原本已是 23）；`llms.txt` 更新 8 行标题/描述；`llms-full.txt` 重写 8 个主页块为 Direct Answer 格式，修正 8 个 `## ... Stand Guide` 汇总段，并把快速答案中的 Corpse Part 旧 “15–20% 社区估计” 改为卡片精确值（3+ 玩家每 30s 1/150@3 → 1/40@25；pulse 0.5% +0.5% 封顶 50%）、Killer Queen 最佳 Default 注明是 tier list 选择且卡无 Rare 标签、皮肤汇总按官方 skin 卡补齐/修正这 8 个 Stand；`search-index.json` 重建 8 主页 + 72 个真实 section 锚点（替换旧 8 条），现共 **948** 条、**755** 个带锚点 URL 全部解析成功、无重复 URL；`page-meta.js touch --date 2026-12-23` 同步 8 个路径。
- 验证：`page-meta.js check` 通过（9 页）；`validate-links.py` OK 120 / MISS 0；8 页 JSON-LD 均为 Article / BreadcrumbList / FAQPage、Article headline 与 `<title>` 一致、meta/og/twitter/Article description 一致、`#main-content` 各 1、Quick Answer 恰 4 组 h3、Verification 固定 6 行标签一致、Related 6 卡、FAQ 4 条、无缺失本地图片（共 11 张）；`git diff --check` 通过。无头 Chrome 对 8 页在 390px 与 1280px 实测 `innerWidth == root.scrollWidth` 且无元素溢出（16 项全 OK）。未修改 `ru/`。


## 9. 工作流程建议（每页）

1. 读整页，列出所有数字、技能名、获取方式、名单。
2. 逐条到快照里查；记下 shortLink。
3. 改正文 → 加 Direct Answer / Quick Answer / 概率表（如有）/ Verification / Sources / Related。
4. 跑 `sync-faq-schema.py`，补 BreadcrumbList，删重复 Article。
5. 同步 llms / llms-full / search-index。
6. `page-meta.js touch` → `check` → `validate-links.py`。
7. 浏览器 390 + 1280 验证。
8. 向用户汇报改了什么、哪些说法因无法验证被删或标注；等用户决定是否提交。
