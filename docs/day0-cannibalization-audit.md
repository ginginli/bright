# Day 0 诊断：核心主题 Query→Page 映射与自相残杀审计

> 生成日期：2026-12-25 · 基于全站 195 个页面的 title/keywords 静态扫描（未改动任何代码）
> 范围主题：Trello / Cleric / Tusk / Vampire / Tier List

---

## 一、五大主题 Query→Page 映射

### 1️⃣ Trello（“bridger western trello”）

| 意图 | Query 模式 | 目标页面 | 竞争者 | 判定 |
|---|---|---|---|---|
| 找官方 Trello 链接 | `bridger western trello` / `trello bridger western` / `bridger western trello link` | `/bridger-western-trello/`（官方 Board） | ⚠️ 见下 | **OK（唯一 target）** |
| Trello 里的 stands 信息 | `bridger western trello stands` / `bridger:western trello` | `/stands/`（数据库） | 5 个页面 | 🔴 自相残杀 |
| Trello fishing | `bridger western trello fishing` | `/fishing/`（keywords 含 "trello fishing"） | — | ⚠️ 关键词混搭 |
| Trello FAQ | `bridger western trello faq` | `/stands/faq/`（keywords 含 "trello FAQ"、"western bridger trello"） | — | 🔴 错位（FAQ 在 stands 下） |
| Trello stand guide | `bridger western trello stand guide` | `/stands/how-to-get-stand/`（keywords 含 "trello stand guide"） | — | ⚠️ |

**🔴 自相残杀热点：`bridger:western trello` / `western bridger trello` 出现在 4 个页面 keywords：**
- `/stands/`（Stands 数据库）
- `/stands/faq/`
- `/stands/how-to-get-stand/`
- `/stands/stand-tier-list/`

**修复方向（Day 1+）**：所有 "trello" 类 query 统一指向 `/bridger-western-trello/`；其余页面把 trello 词从 keywords/title 收掉，改为内链锚文本指向 Trello 页。

**Day 0 状态（2026-12-25）**：专属页为新页未收录。已验证 sitemap/nav/footer/首页内链齐全、canonical 与 robots 正常；已提交 IndexNow（HTTP 200）；待手动 Request Indexing。收录后观察 1–2 周再决定是否做 canonical 集中改动。变体 query（trello bridger western 等）确认为低频，基线以主 query + 页面级 query 浮现为主。

---

### 2️⃣ Cleric（“bridger western cleric”）

| 意图 | Query 模式 | 目标页面 | 竞争者 | 判定 |
|---|---|---|---|---|
| 转职流程 | `how to become a cleric bridger western` / `cleric npc` | `/guides/cleric/obtainment/` | ⚠️ 2 个页面 | 🔴 自相残杀 |
| 总览/职业介绍 | `cleric bridger western` / `cleric alchemy` | `/guides/cleric/` | — | OK |
| 四系技能 | `ignis / terra / nihil / cantus cleric` | `/guides/cleric/ignis|terra|nihil|cantus/` | — | OK（子主题清晰） |
| 进度/Devotion | `cleric progression / devotion / gate of truth` | `/guides/cleric/progression/` | — | OK |
| 转职NPC/阵亡地点 | `cleric obtainment`（shrine 关键词） | `/guides/cleric/obtainment/` vs `/locations/crucible/`（Divine Ascent） | — | ⚠️ 需分工：obtainment=转职，crucible=后期升华 |
| Cleric 作为阵营 | `bridger western cleric alignment` | `/alignments/` + `/alignments/faq/`（keywords 含 "Cleric how to get"） | 🔴 3 个页面 | 🔴 自相残杀 |

**🔴 热点 1：`how to become a cleric bridger western` 同时出现在：**
- `/guides/cleric/`（主指南）
- `/guides/cleric/obtainment/`（专职页）

**修复方向**：主指南保留介绍性提及；obtainment 页做唯一 canonical target，主指南删除该长尾 keyword、内链给 obtainment。

**🔴 热点 2：Vampire/Cleric 作为 alignment 的获取方法**，同时被 `/alignments/`、`/alignments/faq/`、`/guides/vampire/` 三处抢 → 见主题 4。

---

### 3️⃣ Tusk（“bridger western tusk”）

| 意图 | Query 模式 | 目标页面 | 竞争者 | 判定 |
|---|---|---|---|---|
| Tusk 总览/各 Act | `tusk bridger western` / `tusk act 4` | `/stands/tusk-acts/` | — | OK |
| Super Spin 获取 | `super spin bridger western` / `ball breaker` | `/guides/quests/super-spin/` | ⚠️ | 分工 OK（super-spin=任务，tusk-acts=stand） |
| Tusk 获取总述 | `how to get Tusk` | `/how-to-get-every-stand/`（keywords 含 "how to get Tusk"） | ⚠️ 2 个页面 | ⚠️ 轻度 |
| Corpse Part（Tusk 前置） | `corpse part spawn / locations / guide` | `/stands/corpse-part-guide/` + `/stands/corpse-part-locations/` + `/stands/practical-acquisition/` + `/how-to-get-every-stand/` | 🔴 4 个页面 | 🔴 自相残杀 |

**🔴 热点：corpse part 主题 4 页竞争：**
- `/stands/corpse-part-guide/`（spawn rate / 概率）
- `/stands/corpse-part-locations/`（地点）
- `/stands/practical-acquisition/`（fishing + corpse parts 实战）
- `/how-to-get-every-stand/`（全 stand 汇总）

**修复方向**：guide=机制概率，locations=地图点位，practical-acquisition 与 how-to-get-every-stand 收敛（建议 practical-acquisition 并入 or 301 到 stand 总获取页，仅保留独特段落）。

---

### 4️⃣ Vampire（“bridger western vampire”）

| 意图 | Query 模式 | 目标页面 | 竞争者 | 判定 |
|---|---|---|---|---|
| Vampire 职业总览 | `vampire bridger western` | `/guides/vampire/` | — | OK |
| 如何变 Vampire（阵营） | `bridger western vampire how to get` | `/alignments/faq/`（keywords） + `/alignments/` + `/guides/vampire/` | 🔴 3 个页面 | 🔴 自相残杀 |
| Vampire NPC | `conspicuous/inconspicuous vampire npc` | `/locations/npcs/conspicuous-vampire/` + `/locations/npcs/inconspicuous-vampire/` | — | OK |
| 反制 Vampire | `salt / stake / silver dagger` | `/items/salt|wooden-stake|silver-dagger/` | ⚠️ | 分工 OK |
| 杀 Vampire 任务 | `salt quest / kill 10 vampires` | `/guides/quests/salt-quest/` + `/locations/npcs/salt-sensei/` | ⚠️ | 分工 OK（quest=步骤，npc=位置） |
| Hunt The Vampire 任务 | `hunt the vampire quest` | `/guides/quests/hunt-the-vampire/` | — | OK |

**🔴 热点：`bridger western vampire how to get` 在 /alignments/、/alignments/faq/、/guides/vampire/ 三处 keywords 重复。**

**修复方向**：`/guides/vampire/` 作为唯一获取指南 target；alignments 页只讲阵营体系概览，faq 只讲切换 NPC 与通用问题；三页互链、keywords 去重。

---

### 5️⃣ Tier List（“bridger western tier list / best stand”）

| 意图 | Query 模式 | 目标页面 | 竞争者 | 判定 |
|---|---|---|---|---|
| 战斗强度排行 | `bridger western stand tier list` / `best stand` | `/best-stand-tier-list/` | 🔴 2 个页面 | 🔴 自相残杀 |
| 稀有度/分类表 | `stand rarities / rare stands` | `/stands/stand-tier-list/` | 同上 | 🔴 |
| 交易价值榜 | `value list / trading values` | `/stands/value-tier-list/` | — | OK（意图不同） |
| 首页泛词 | `bridger western tier list`（首页 keywords 也含） | `/index.html` | 🔴 3 个页面 | 🔴 |
| 武器排名 | `best gun` | `/best-guns/` | — | OK |

**🔴 热点：`stand tier list` 由 3 页竞争：`/best-stand-tier-list/`（强度）、`/stands/stand-tier-list/`（稀有度）、`/index.html`（首页）。**

**修复方向**：
- 强度榜 = `/best-stand-tier-list/` 唯一 target；
- `/stands/stand-tier-list/` 改聚焦 rarities（keywords 收掉 "tier list"→"rarity list"），或与 best 合并；
- 首页删除 "tier list" keyword，仅内链。

---

## 二、跨主题全局问题（优先级排序）

| # | 问题 | 涉及页面 | 严重度 |
|---|---|---|---|
| 1 | `western bridger trello` 等 trello 变体散落 4+ 页 keywords | stands/、stands/faq/、how-to-get-stand/、stand-tier-list/、fishing/ | 高 |
| 2 | `stand tier list` 3 页竞争 + 首页参战 | best-stand-tier-list、stands/stand-tier-list、index | 高 |
| 3 | `how to become a cleric` 主指南与 obtainment 页重复 | guides/cleric/ + guides/cleric/obtainment | 中 |
| 4 | Vampire 获取方法 3 页竞争 | guides/vampire、alignments/、alignments/faq/ | 中 |
| 5 | Corpse part 4 页竞争 | corpse-part-guide/locations、practical-acquisition、how-to-get-every-stand | 中 |
| 6 | 首页 keywords 堆砌大量子页长尾（D4C、tier list、value list…） | index.html | 中 |
| 7 | `guides/cleric/` keywords 含 "cleric ranked ranks"，与 Trello 页 "bridger western ranked" 轻度重叠 | 低 | 低 |

---

## 三、GSC 基线采集模板

> 目标：在动手改代码前，先拉 3 个月 GSC 数据做 baseline，改动后按周对比。所有主题共用同一模板。

### 3.1 GSC 导出设置（Performance → Search results）
- 日期范围：**近 3 个月**（改动前基线）+ 建议另存 16 个月趋势
- 维度：Query + Page（两次导出，一次按 Query、一次按 Page）
- 过滤：Query contains `bridger western`（站点是品牌+泛词混合，需确认无品牌词总量占比失真）
- 导出为 CSV，命名规范：`gsc-baseline-YYYYMMDD-queries.csv` / `gsc-baseline-YYYYMMDD-pages.csv`

### 3.2 Query 采集清单（每主题跑一次 filter，记录 Impressions/Clicks/Position）

```
主题=Trello   : bridger western trello | trello bridger western | bridger western trello link | bridger:western trello | western bridger trello | bridger western trello stands | bridger western trello fishing
主题=Cleric   : cleric bridger western | how to become a cleric bridger western | bridger western cleric | cleric alchemy bridger western | ignis cleric | terra cleric | nihil cleric | cantus cleric | cleric devotion | gate of truth bridger western
主题=Tusk     : tusk bridger western | tusk act 4 bridger western | bridger western super spin | ball breaker bridger western | how to get tusk bridger western | corpse part bridger western | corpse part spawn bridger western
主题=Vampire  : vampire bridger western | bridger western vampire | how to get vampire bridger western | conspicuous vampire bridger western | salt quest bridger western | hunt the vampire bridger western
主题=TierList : bridger western stand tier list | bridger western tier list | best stand bridger western | bridger western value list | bridger western rare stands | bridger western stand rarities
```

### 3.3 Baseline 记录表（每个 query 一行，填入 GSC 实测值）

| 主题 | Query | 目标页面(期望) | 实际排名页(GSC) | Impr | Clicks | CTR | Pos | 页面数竞争 | 备注 |
|---|---|---|---|---|---|---|---|---|---|
| Trello | bridger western trello | /bridger-western-trello/ | ❌ 首页（Pos 9.47） | 469 | 2 | 0.43% | 9.47 | 113 页 served | 🔴 专属页未参战；首页排名但意图不符。基线 2026-12-25，3M 窗口 |
| Trello | bridger western trello stands | /stands/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| Cleric | how to become a cleric bridger western | /guides/cleric/obtainment/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| Cleric | cleric bridger western | /guides/cleric/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| Tusk | tusk bridger western | /stands/tusk-acts/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| Tusk | corpse part spawn bridger western | /stands/corpse-part-locations/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| Vampire | how to get vampire bridger western | /guides/vampire/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| Vampire | vampire bridger western | /guides/vampire/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| TierList | bridger western stand tier list | /best-stand-tier-list/ | ___ | ___ | ___ | ___ | ___ | ___ | |
| TierList | bridger western value list | /stands/value-tier-list/ | ✅ /stands/value-tier-list/（Pos 1.95） | 523 | 63 | 12.05% | 5.29 | ✅ 定位正确 | 🟢 页面级复查：value-tier-list/ 页 239 impr / 57 clicks / 23.85% CTR / Pos 1.95，为正确 landing。意图错位假设已撤销（2026-12-25） |
| TierList | bridger western tier list | /best-stand-tier-list/ 或 /stands/stand-tier-list/ | /stands/stand-tier-list/（252 imp/ 4 clicks / 1.59% / 7.95） | 138 | 21 | 15.22% | 5.99 | 🟡 | P0-2 转向：stand-tier-list 页高曝光低点击（252/4/1.59%），title/snippet 与 tier intent 不匹配，独立处理 |

> 🔑 关键列是「实际排名页(GSC)」：GSC 里 query 排名的 page ≠ 我们期望的 canonical page，就是自相残杀实锤。一个 query 若在 GSC 中出现 2 个以上 page 有 impressions，即确认 cannibalization。

### 3.4 页面级基线（按 Page 维度导出后摘录核心页）

| 页面 | Impr | Clicks | CTR | Pos | 主要排名 query |
|---|---|---|---|---|---|
| /bridger-western-trello/ | | | | | |
| /guides/cleric/ | | | | | |
| /guides/cleric/obtainment/ | | | | | |
| /stands/tusk-acts/ | | | | | |
| /guides/vampire/ | | | | | |
| /best-stand-tier-list/ | | | | | |
| /stands/stand-tier-list/ | | | | | |
| /stands/value-tier-list/ | | | | | |
| / (首页) | | | | | |

### 3.5 复测节奏
- 基线日期记为 Day 0（本次拉取日）
- 每次合并改动后：第 7 / 14 / 28 天各复测一次，同模板填表，看 Pos 与 Clicks 变化
- 判定成功标准（建议）：目标 query 的 canonical 页面 Pos 上升 ≥2 位且无第二页面挤入前 20

---

## 四、下一步建议（Day 1 起才动代码）

1. **P0**：从 4 个 stands 页面 keywords 中移除 trello 变体，内链改锚文本指向 Trello 页
2. **P0**：确认 `stand tier list` canonical（建议 best-stand-tier-list），其余页 keywords/标题去重
3. **P1**：Cleric obtainment vs 主指南去重；Vampire 三页 keywords 去重
4. **P1**：corpse part 四页收敛方案（建议 practical-acquisition 重定位或 301）
5. **P2**：首页 keywords 瘦身，只留品牌+泛词
