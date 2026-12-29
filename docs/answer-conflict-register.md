# 答案冲突清单与 Tier A 盘点（Phase 0 基线）

> 状态：**冻结（Phase 0 产出）** · 2026-12-29
> 配套：`docs/answer-contract-spec.md`（契约） · `data/answer-registry.json`（空壳） · `docs/chatgpt-competitiveness-plan.md`（方案）
> 方法：静态扫描 Tier A 31 个 URL（answer-box / quick-answer / verification / JSON-LD / 表格 / 日期）+ 核对 `data/trello-snapshot.json`（fetchedAt 2026-12-25T06:07:43Z）与 `data/bridger-western-{weapon-dps,drop-rates,farming}.json`、`data/datasets.json`、`data/site-meta.json`。**未改动任何页面/代码。**

---

## 第一部分：冲突清单（每条含 `preferred`）

| ID | 主题 | 冲突双方（来源与值） | preferred（采用） | 理由 | 影响范围 | 落地阶段 |
|---|---|---|---|---|---|---|
| C-01 | Stand 枪伤惩罚 | ① 官方 Trello `ASjmceYJ`：Humanoid −8% / Non-Humanoid −5% / 吸血鬼持 Stand −15%，部分枪可能不受影响；② 本站 DPS 工具与数据集：统一 ×0.80（20% 社区平均模型）；③ 官方未说明 −15% 是替换还是叠加、未列豁免枪 | **① 官方 Trello 三档为默认**（`stand.humanoid=-8%`, `stand.non_humanoid=-5%`, `stand.vampire_with_stand=-15%`）；20% 仅作明确标注的 legacy 社区模型开关；未说明项记 `unknown` | 决策 1；官方原文优先于社区模型，歧义不得自行补全 | `data/bridger-western-weapon-dps.{json,csv}`、`data/datasets.json`、`/tools/dps-calculator/`、`/best-guns/`、`/best-stand-tier-list/`（仅速答已官方）、`llms*.txt` | Phase 1 数据层 / Phase 2 页面 |
| C-02 | Arrow Shard / Legendary 钓鱼掉率 | ① Fishing Rod `rF1RWHaF`：Legendary 0.2%（带饵 0.4%）；② Arrow Shards `ejwBKp0q`：Legendary fishing (0.1–0.2%)；③ 社区样本（Alpha v0.4，20,000+ pulls）：Legendary 0.1% | **① Fishing Rod 卡为“一次抛竿出 Legendary 的概率” preferred**；② 作为 Arrow Shards 卡原句并列；③ 只作 `community_estimate` 独立标注（n=20,000+），不进入 preferred 结论 | 决策用官方卡原文；两卡口径不同（pull 概率 vs 卡面区间），并列不合并 | `/tools/farming-calculator/` 与 6 子页、`/drop-rates/`、`/stands/arrow-shard/`、`/stands/how-to-get-stand/`、`/how-to-get-every-stand/`、`/farming-guide/`、`/guides/beginner-guide/`、`/data/`（两个数据集）、`llms*` | Phase 1 数据层 / Phase 2–3 页面 |
| C-03 | Corpse Part hold 成功率 | ① Corpse Parts `1YlLMFbn`：首次 pulse 0.5%，每 pulse +0.5%，上限 50%；② 社区报告（How to Get a Stand）：solo 约 15–20%（长按后）、约 5% instant；③ farming calculator 以 15% 作为 “published rate / modeled” | **① 官方 pulse 机制为 preferred（机制真相）**；② 15–20% / 15% / ~5% 仅作 `community_estimate`，必须标“社区报告、无样本量”，不得称 published rate；calculator 新增官方 pulse 期望表，社区模型显式标假设 | 官方卡给出精确机制；15–20% 无样本量且混入“失败/掉落”现实因素 | `/tools/farming-calculator/` + `corpse-part/` + 全部子页脚注、`/drop-rates/`、`/stands/how-to-get-stand/`、`/how-to-get-every-stand/`、`/data/` farming+drop-rates、`llms*` | Phase 1 数据层 / Phase 2 页面 |
| C-04 | Golden Bass 售价 | ① Golden Bass `8xv6nemP`：当前卖 1.5k（bugged），计划提高到 15k，建议存着等修；② 部分页面/数据集把 “15,000 intended” 与当前值并列展示；③ `drop-rates` 数据集 `source` 误写为 Fishing Rod card | **当前 1,500 Moola 为 preferred（today 的收益/模型值）**，必须同时带 “bugged，intended 15,000 later，store it” 的官方原意；15,000 仅作 `intended` 不用于当前收益模型；数据源改为 Golden Bass `8xv6nemP` | 当前可卖出金额是玩家今天能拿到的事实；15k 是未实装意图 | `/farming-guide/`、`/tools/farming-calculator/moola-per-hour/`、`/tools/farming-calculator/golden-bass/`、`/guides/beginner-guide/`、`/drop-rates/`、`/data/`、`llms*` | Phase 1 数据层 / Phase 2–3 页面 |
| C-05 | Card roll 价格、选择数与上限 | ① 旧 wiki 文案 / card-roll 计算器：150 Moola 一次、1-of-3、可持有 **3 张**、25 卡等概率模型（4%/roll，25 rolls，3,750 Moola）；② 官方 Cards `1hmFR4cO` / Mud Witch `Z6LXI7LY` / -SPECIALTY CARDS- `iQBdVDCz`：**未印 roll 价格**；人类在 Tier 2、Tier 3、Tier 3 达 350 EXP 各免费 1-of-3；**当前上限 6 张**；T3 2 legendary + 1 common 或 T6 3 common；specialty 卡需对应 specialty 才能 roll；③ `content-indexer.js` 硬编码 “150 Moola per roll, choose 1 from 3, 3-card maximum” | **官方 Trello 规则为 preferred（上限 6 张；T2/T3/350EXP 免费 1-of-3；specialty 限制）**；**150 Moola / 付费 1-of-3 / 25 卡等概率模型 = 旧 wiki 文案或计算器假设**，必须显式标注 “earlier wiki copy / model, not current Trello”；3,750 Moola 期望成本标为 calculated（依赖该假设），不是官方事实；删除 content-indexer 硬编码 | 官方卡可验证；旧文案与官方 6 张上限直接矛盾 | `/tools/farming-calculator/card-roll/`、`/tools/farming-calculator/`（内联数组与子页脚注）、`/cards/how-to-get-cards/`（已改对，保持）、`/cards/card-builds/`、`data/bridger-western-farming.{json,csv}`、`llms.txt`（硬编码） | Phase 1（生成器删硬编码）/ Phase 2（calculator + 子页） |
| C-06 | Epic 钓鱼池与 Mares Leg | ① Fishing Rod `rF1RWHaF`：Epic 4%，Epic 池含 Snubnose、Mares Leg、Poncho Blueprint、Tackle Bait Can、Urn、Crocodile，**未单列 Mares Leg 概率**；② 社区样本：Mares Leg 2%（Epic 池样本合计 2%）；③ mares-leg 计算器称 “2% Epic fishing drop”、50 casts | **官方 Epic 池 4% 为 preferred**；**Mares Leg 2% 仅作 `community_estimate`（n=20,000+ pulls）**，不得写成官方单件掉率；计算器行保留 2% 但标签为社区样本，并注明官方只给 Epic 池概率 | 官方未印单件概率；社区样本与官方池口径不同 | `/tools/farming-calculator/mares-leg/`、`/tools/farming-calculator/`、`/drop-rates/`、`/stands/how-to-get-stand/`、`data/drop-rates` + `farming` 数据集 | Phase 1 数据层 / Phase 2 页面 |
| C-07 | 页面总数与 version | ① `/about/`：132 pages；② `site-meta.pageCount`：132；③ `site-meta.pages` 键数：**172**；④ 仓库 `index.html`（不含 `ru/`）：**193** 个（`ru/` 4 个）；⑤ 方案 12-28 记录为 about 132 vs site-meta 168 / 191 页 | **不手写页数**：以 `site-meta.json` 生成的计数为 preferred（Phase 1 修 `pageCount` 或改由 generator 计算，Phase 3 `/about/` 改用生成值/去掉数字） | 手工数字已多次漂移；单一所有者原则 | `/about/`、`data/site-meta.json`、`llms.txt`（如含） | Phase 1 / Phase 3 |
| C-08 | 数据集与页面日期/版本漂移 | ① `datasets.json`：`version 2026.12.22`、`dateModified 2026-12-22`；② 三个数据 JSON/CSV：`published 2026-12-22`；③ `/data/`：dateModified 12-22、“Published 22 December 2026”；④ `site-meta.json`：`wikiVersion 2026.12.29`、`siteUpdated 2026-12-29`；⑤ Tier A 页面日期分布 12-22 / 12-23 / 12-25 / 12-28 / 12-29；`/tools/dps-calculator/` 12-23 vs 数据页 12-22 | **`site-meta.json` 为唯一日期/版本源**；数据集 `version`/`dateModified` 与页面 `dateModified`/`Last verified` 由生成器读取 site-meta 派生（随下一次数据/内容变更同步，不在 Phase 0 手改） | 单一所有者；解决 A4 与“互相矛盾降低可引用评分” | `data/datasets.json`、`data/bridger-western-*`、`/data/`、`/tools/dps-calculator/`、`/tools/farming-calculator/` 及全部 Tier A 页面日期 | Phase 1 派生 / Phase 2–3 页面 |
| C-09 | DPS 页“实测”措辞 | ① `/tools/dps-calculator/` 脚注：“Data collected from community gameplay tests and checked against in-game item descriptions. Last published 22 December 2026 (Alpha v0.4)”；② 决策 3A：不做游戏内实测，页面不得出现 “in-game test”/“we tested” 类表述 | **改为社区汇总口径**（“Community-aggregated data; sample size not published; this wiki did not run an independent in-game test”），并删除/改写 “community gameplay tests” 措辞；日期随 site-meta（C-08） | 决策 3A；避免虚假证据声明 | `/tools/dps-calculator/`、`llms*`（如有同句） | Phase 2 |
| C-10 | Stand tier list 双页抢词 | ① `/best-stand-tier-list/`（战斗决策）与 `/stands/stand-tier-list/`（H1 “Stand Tier List 2026”、title 含 Stand Tier List）同时抢 “best stand / tier list”；② 51 处锚文本（48 个 stands 页等） | **决策 2 拆分（preferred）**：`/best-stand-tier-list/` 唯一负责 best/PvP/solo/combat tier list；`/stands/stand-tier-list/` URL/内容基本不动，H1/title/meta → “Stand Rarity & Obtainment Odds”，锚文本改 “Stand Rarity & Odds” 类；GEO 40 题 Q11/Q14/Q20 期望页 → `/best-stand-tier-list/`；两页互链保留 | 已决 2；减少候选页让 ChatGPT 置信下降 | `/best-stand-tier-list/`、`/stands/stand-tier-list/`、48 个 stands 页锚文本、GEO 计划、sitemap/llms/search-index | Phase 2 |
| C-11 | Corpse Part 4 页重叠 | `/stands/corpse-part-guide/`（机制+概率）、`/stands/corpse-part-locations/`（点位）、`/stands/practical-acquisition/`（实战 walkthrough）、`/how-to-get-every-stand/`（汇总）互相竞争 corpse part 结论（day0 审计） | **corpse-part-guide 为机制+概率 canonical**；corpse-part-locations 只负责点位；practical-acquisition 保留独特 walkthrough 并内链；how-to-get-every-stand 只给入口链接；其他 Tier A 页不再复制 corpse part 结论，引 canonical | 单一所有者 + 消除同 query 多候选 | `/how-to-get-every-stand/`、`/stands/how-to-get-stand/`（链接指向）、`/tools/farming-calculator/corpse-part/`（引 canonical 机制） | Phase 2/3 |
| C-12 | Cleric / Vampire 关键词重叠 | ① “how to become a cleric” 同时出现在 `/guides/cleric/` 与 `/guides/cleric/obtainment/`；② “vampire how to get” 同时出现在 `/alignments/`、`/alignments/faq/`、`/guides/vampire/`（day0 审计） | **`/guides/cleric/obtainment/` 为 cleric 获取唯一 canonical**，`/guides/cleric/` 删长尾 keyword 只内链；**`/guides/vampire/` 为 vampire 获取唯一 canonical**，alignments 两页只讲阵营体系/切换与通用问题，keywords 去重、三页互链 | day0 审计；避免自相残杀 | `/guides/cleric/obtainment/`（Tier A）、`/guides/cleric/`、`/guides/vampire/`、`/alignments/`、`/alignments/faq/` | Phase 3（obtainment 页验收）/ 后续 |
| C-13 | 无 `/tools/` 索引页 | 30 题 #5 “website with calculators and interactive tools” 期望 `/tools/dps-calculator/` + `/tools/farming-calculator/`，但站内无 `/tools/` 首页 | **不新建 `/tools/` 薄 hub（preferred）**：#5 目标页 = 两个计算器；两页互链并在答案中同时点名两工具；`/data/` 可承担工具+数据入口引用；仅当 Phase 4 周测显示需要再评估 | 不做清单“不为一题造一页”；避免薄页 | `/tools/dps-calculator/`、`/tools/farming-calculator/`、`/data/` | Phase 2 |
| C-14 | 地图图片日期 vs 页面验证日期 | 地图图片标 “Updated November 4, 2026”，`/locations/map/` 页面 Last verified December 28, 2026；Trello Map 卡 “Labeled Map 5” 快照 12-25 | **两者分开标注（preferred）**：图片 build date Nov 4 保留为图片来源日期；页面验证日期按 site-meta（12-28），HTML 地点表为可抽取正文；不得把图片日期写成页面更新日期 | 两个日期含义不同；A4 要求 Last verified 与 site-meta 一致 | `/locations/map/`、`/locations/npcs/`、`/locations/loot/` | Phase 2 |

> 说明：方案原列的 4 个重点冲突（Stand 惩罚、Arrow Shard、Golden Bass、页数）对应 C-01 / C-02（及 C-03、C-06）/ C-04 / C-07；其余为 Phase 0 扫描新发现（C-05、C-08～C-14）。

---

## 第二部分：Tier A 31 URL 数字/结论盘点

> 结构缩写：`A`=answer-box，`Q`=`#quick-answer`，`V`=`#verification`，`F`=FAQPage JSON-LD，`Ar`=Article，`B`=BreadcrumbList，`T`=HTML 表格，`S`=Sources，`R`=Related，`P`=Probability Table。
> “缺口”按 A1–A6 对照；未列缺口的即当前结构基本满足，仅需注册表接管与细节修订。

### 入口（5）

**`/best-guns/`**
- 结构：A Q V F Ar B T S R（title “Best Guns & DPS Guide – Ranked 2026”；datePublished 12-22 / dateModified 12-28）
- 主要 claim/数字：Malcolm .70 最佳远程副武器（Trello 卡 `vXKmBpOr`：4 弹、爆头 40 point-blank / 55 max range、$915）；Winchester Repeater 全能（$800、8 弹、realistic DPS 25.1）；Tommy Gun 近战（25 弹、卡面 59.17 DPS、260 stud、$1,049、持 Humanoid Stand 时爆头 7→6）；Mares Leg 性价比（7 弹、钓鱼 2% / Blacksmith 修复 1,500 Moola）；Tier 3 前不可同时带 primary+secondary；Stand 惩罚速答用官方 −8/−5/−15 并称 “less than 20%”，FAQ 说 DPS 计算器 20% 是社区平均模型；Malcolm .70 卡面持 Stand 伤害不变
- 来源类型：官方卡数字 + 本站 `calculated`（DPS）+ `editorial` 排名
- 缺口：主排名表无 Weakness 与 Confidence 列；无 “best shotgun / best PvP gun / beginner” 单句直答；DPS 数字与工具/数据集未同源（C-01/C-02）；FAQ 的 “Malcolm .70 是唯一/例子” 只可按卡面写“该卡未变”，不得外推豁免名单。

**`/tools/dps-calculator/`**
- 结构：A（class answer-box 但内容是 Quick Answer 文字）、F、B、T×6（无 Q/V/Ar/S/R）；dateModified 12-23
- 主要 claim/数字：15 把武器表（mag/damage/fire_rate/reload/ideal DPS/realistic DPS/TTK）；公式 ideal = damage×hit_multiplier×fire_rate；realistic = (mag×damage×hit_multiplier)/((mag/fire_rate)+reload+revolver_penalty)；Tommy Gun 最高 ideal 64.0 / realistic 33.8；Winchester 25.1 / 2.00s body TTK；Stand 惩罚 **20%**（×0.80，唯一开关）；“Stand penalty” 条件表已并列官方 −8/−5/−15 与豁免枪；脚注 “Data collected from community gameplay tests…”；内联 `const weapons = [...]` 15 行（name/type/mag/dmg/fr/reload/revolverReload/obtain）+ 静态表 + `data/bridger-western-weapon-dps.json` + CSV 四份重复；`data/*.json` 含 `stand_damage`/`stand_realistic_dps`/`dps_change`/`stand_body_ttk_s`/`stand_head_ttk_s` 全为 20% 模型
- 来源类型：官方卡数值 + `calculated`（公式/假设）
- 缺口：无 Q/V/Ar/S；Stand 惩罚 C-01（默认改三档、20% 降为 legacy 开关、静态表/公式/答案块重算并标 Official Trello，注明叠加与豁免 unknown）；dateModified 12-23 vs published 12-22 vs siteUpdated（C-08）；“community gameplay tests” 措辞（C-09）；数据四份重复（Phase 1 单一来源）。

**`/tools/farming-calculator/`**
- 结构：A（Quick Answer 文字）、F、B、T（无 Q/V/Ar/S/R）；dateModified 12-23
- 主要 claim/数字：Legendary 钓鱼 label 三口径（社区 0.1% / 1,000 casts / 8.3h；Trello 0.2% / 500 casts / 4.2h；带饵 0.4% / 250 casts / 2.1h）；Legendary 可能是 Arrow Shard 或 Golden Bass；Mares Leg 2% → 50 casts（25 分钟）；Corpse Part KOTH solo 15% → 7 attempts / 1.2h（10 min/attempt 模型）；common-fish 约 3,284 Moola/hour；内联 rows 数组（含 corpse-part note “15–20%”、card roll 150 Moola 等）；子页共用脚注含 15–20% 与 150 Moola
- 来源类型：`official_trello` + `community_estimate` + `calculated`
- 缺口：无 Q/V/Ar；C-02/C-03/C-05/C-06 数据口径统一；假设（30s/cast、10 min/attempt、bait 1.50/cast、35 Moola avg fish）集中到条件表；与 `/drop-rates/` 同源。

**`/best-stand-tier-list/`**
- 结构：A Q V F Ar B T S R（dateModified 12-28；Last verified Dec 28）
- 主要 claim/数字：The World 最佳 PvP（Time Stop 1–5s、55s CD、Teleport、60-dmg Knife Throw、Time-Stop Donut）；D4C 最佳 solo（Dimension Hop / Save / Love Train 无队友；Saint's Heart 16%，需 125+ career kills + 15 killstreak）；Killer Queen 最强 Default（Sheer Heart Attack 自动追踪热源 + 炸弹）；唯二时停 Stand：The World 与 TWAU（1–5s、可反时停；时停内伤害 −75%、cap 60）；速答“Does a Stand make my guns stronger?” 用官方 −8/−5/−15 + 部分枪不受影响；排名为 editorial（not official）
- 来源类型：`official_trello`（技能数值）+ `editorial`（排名）
- 缺口：分场景表补 Confidence 列；PvP 直答与证据链接；farming 是否在边界内要说明（30 题 #14 期望 farming Stand 推荐，当前边界为战斗榜）；无 “solo” 之外的 farming/PvE 边界说明；C-10 双页锚文本。

**`/locations/map/`**
- 结构：A Q V F Ar B T S R（dateModified 12-28；Last verified Dec 28；T×2）
- 主要 claim/数字：地图覆盖 Ridge B Valley；命名区域 Main Town (Ridge B. County)、Swamp、Outlaw Camp、Digsite、Outlaw Hideout、Outlaw Hills、Red Corner、Sandtown、Greenlands、Oasis；Trello Map 卡 “Labeled Map 5” 为图片；Spawn Locations 卡列 7 个 spawn：Inlaw—Ridge B. County / Digsite；Outlaw—Campsite / Outlaw Hideout / Outlaw Hills / Red Corner / Sandtown；地图图片 Updated November 4, 2026；HTML 地点索引表（名称/区域/用途/详情链接）
- 来源类型：`official_trello` + `editorial`（区域归类）
- 缺口：C-14 图片日期与页面日期分开标注（当前已分开，保持）；补 cite 行（A6）；确认地点表逐条链详情页且无缺链（Phase 2 验收）。

### 路线（8）

**`/how-to-get-every-stand/`**
- 结构：A Q V F Ar B T S R（12-28）
- 主要 claim/数字：Arrow Shard 必得 standard-pool Stand；Stand Arrow 4x Arrow Shard 合成；Legendary 钓鱼 0.2%/0.4%；社区 0.1%；Legendary 可能是 Arrow Shard 或 Golden Bass；Corpse Part 首次 0.5%，每 pulse +0.5%，上限 50%；每 30s 1/150@3 人 → 1/40@25 人；Unique 8 个：D4C、Tusk、SPTW、C-MOON、Emperor、White Album、Ball Breaker、Oh Lonesome Me；Tusk 6%（Left Arm）、D4C 16%（Heart+击杀要求）；GER 只有 Trello 占位空卡
- 来源：`official_trello`（Stand Info `ASjmceYJ`、Arrow Shards `ejwBKp0q`、Corpse Parts `1YlLMFbn` 等）
- 缺口：Route 结构（Prerequisites/Route table/Failure points/Alternatives/Expected totals/Verification，Phase 3）；最快路线对比（Arrow Shard vs Corpse Part 期望时间，30 题 #24）；C-11 corpse part 只链 canonical 不重复结论；C-02 口径统一。

**`/stands/how-to-get-stand/`**
- 结构：A Q V F Ar B P T S R（12-28）
- 主要 claim/数字：同 Arrow Shard / Corpse Part 官方机制；Arrow Shard 约 3% rare Stand；Fishing Rod 各稀有度 0.2/0.4、Epic 4%、Rare 32.5%、Common 63.3%；Corpse Part 后 5% rare / 95% common（`ASjmceYJ`）；任何 roll 5% shiny；专有获取 Tusk 6%、D4C 16%、Emperor ~8%、White Album ~8%（冬季）、Ball Breaker 10%（满 spin mastery）、Oh Lonesome Me 100%（lasso）；移除 Stand：Dogbane Herb → Mud Witch Wipe your Path；交易：Rokakaka（双方 Tier 3 + 有 Stand，3% base→shiny，上限 10）
- 来源：`official_trello`
- 缺口：Route 结构 + 前置清单/失败点/重置（Phase 3）；Corpse Part 15–20% 只在社区口径出现；C-06 单件概率别与 Epic 池混淆；与 `/how-to-get-every-stand/` 分工注明（#23 双目标）。

**`/stands/tusk-acts/`**
- 结构：A Q V F Ar B P T S R（12-28）
- 主要 claim/数字：Tusk = Saint's Left Arm 融合 6%（Unique Obtainment），约 17 次期望；Arrow Shard 不能出；DEFAULT / Non-Humanoid；被动 Crippled（大幅减速、不能冲刺/闪避/用枪、gun cards 50% 效果）、Efficient、Super Spin；Acts 1–4 + 技能表（卡片 `njamTddO` 等）；Act 4 需 Super Spin（Ball Breaker）
- 来源：`official_trello`
- 缺口：作为 Tier A 路线页补 Route 结构（获取步骤、失败点、替代：Corpse Part），确保 Tusk 获取可被 #24 类问题引用；其余保持。

**`/stands/d4c/`**
- 结构：A Q V F Ar B P T S R（12-28）
- 主要 claim/数字：D4C Humanoid + Unique Obtainment；Sandtown 坑献祭（5 Dogbane / 3 Roka / 1 Arrow Shard + 1 Roka 或 Dogbane）→ 下一个 corpse part 为 Saint's Heart；standless + 125+ career kills + 15 current killstreak → 16% 获得 D4C；失败得其他 rare/common Stand；技能 Dimension Hop/Save、Chop Barrage/Chop、Transferring Grab、Clone/Swap/Opponent、Aerial Clone Kick、Dimension Chop、Love Train；Arrow Shard: No
- 来源：`official_trello`（Stand Info D4C 段、D4C 卡）
- 缺口：Route 结构（前置/步骤/失败点/替代）；确认 16% 与 15 killstreak 的卡面原文在 evidence 中固定；其余保持。

**`/guides/cleric/obtainment/`**
- 结构：A Q V F Ar B T S R（12-28）
- 主要 claim/数字：找 Cleric NPC；4 步逐个回报：放倒 8 名 undead/vampire 玩家 → 3 Order 圣所（Hymnal Shrine/Death Valley、Ignis Shrine/Ghost Town、Terra Shrine/Greenlands）→ 制作 Order's Rosary（1 Gold Leaf + 2 Silver Wire + 1 Wood）→ 竞技场赢一次；输可重试；入门 Tier 1 + 第一张卡；NPC 位置 Trello 为 `???`（不写坐标）；无掉落率
- 来源：`official_trello`
- 缺口：Route 结构（步骤 `<ol>`、失败点/重试、替代无）；C-12 主指南降关键词；补 cite 行（A6：`sources` 与 `/data/` 的引用关系）。

**`/cards/how-to-get-cards/`**
- 结构：A Q V F Ar B T S R（12-23）
- 主要 claim/数字：Mud Witch（Swamp）读 fortune 得卡；Cards `1hmFR4cO`：多数被动/增益；人类 Tier 2、Tier 3、Tier 3 达 350 EXP 各免费 1-of-3；当前上限 6 张；T3 2 legendary+1 common / T6 3 common；specialty 卡需对应 specialty（`iQBdVDCz`）；150 Moola / 1-of-3 付费为旧 wiki 文案，当前 Trello 未印价格；无掉落率；无样本
- 来源：`official_trello`
- 缺口：C-05 统一（此页已是 preferred 口径，Phase 2 用它校正 card-roll）；Route 结构轻量（步骤/失败点：specialty 限制）；A6 cite 行。

**`/locations/gyro/`**
- 结构：A Q V F Ar B T S R（12-28）
- 主要 claim/数字：Gyro 每服 1 个；1/100 每 90 秒、全服广播、越接近越常见、约每小时必出、5 分钟消失、轮换点位；完成 Road to Spin 后卖 Spin 25,000 Moola；拒绝 >40 岁或未 Battle Hardened（125 kills / Tier 3 / 最高 15 连杀）；任务链：目睹 Sparking Spin 奇迹、与 Gyro 交谈、Battle Hardened、Tusk Acts 1/2/3 或 ≥16 次 Fight Club 胜、Duelist's Mark、25,000 Moola；True Man NPC（原 Duelist）稀有遭遇基础 10–20%，Ringo's Cabin 更高；Ringo's Cabin 相关卡 `sIERgpnd`、`oX3MpNXQ`、`vJjAZlel`、`wm3k9pH3`
- 来源：`official_trello`
- 缺口：Route 结构（Prerequisites/Route table/Failure points：超过 40 岁、未 Battle Hardened、少了 Tusk/Fight Club 步；Alternatives/Expected totals：1/100@90s 期望等待）；15 连杀与 16 次胜利等数字在 evidence 锁定。

**`/farming-guide/`**
- 结构：A Q V F Ar B T S R（12-28）
- 主要 claim/数字：最快可靠 = 钓普通鱼卖钱；Cod $35 / Snapper $25 / Bass $45；Golden Bass 当前 1,500 Moola（Trello 计划 15,000，bugged）；Legendary 池 0.2% / 带饵 0.4%，社区 0.1%；wood $20；Dogbane 换 2,500 Moola；rod 150 Moola / bait 10 Moola；Commons 63.3%（官方）/ 81.7%（社区样本）；Moola/hour 来自计算器模型；Mud Witch rolls 无官方价格
- 来源：`official_trello` + `community_estimate` + `calculated`
- 缺口：Route 结构（路线表：前置/时间/收益；比较路线；显式假设）；C-04 Golden Bass 当前/计划并列（已基本对，固定 evidence 为 `8xv6nemP`）；C-02 数值同源；与 `/farming-guide/` vs calculator vs `/drop-rates/` 互链（C-11 类似分工已在 4.3）。

### 支撑（4）

**`/data/`**
- 结构：A、F、B、R、T（无 Q/V/Ar/S；dateModified 12-22；“Published 22 December 2026”；“Last updated: December 22, 2026”；数据集引用 BibTeX version 2026.12.22）
- 主要 claim/数字：Winchester 25.1 realistic DPS / 2.00s body TTK（无 Stand）；Fishing Rod Legendary 0.2% / 0.4%；社区 0.1%；三个数据集（weapon-dps 15 行、drop-rates 24 行、farming 8 行 + trello-directory 461 行）；CC BY 4.0；`datasets.json` description 含 “20% Stand penalty comparisons”（weapon-dps）与 `version 2026.12.22`/`dateModified 2026-12-22`
- 来源：`official_trello` + `calculated` + `community_estimate`
- 缺口：C-08 日期/版本与 `datasets.json` description 去 20% 表述（决策 1）；无 quick/verification/Article；answers.json 发布与下载条目（Phase 3）；补 cite 行与 `#version-history`（Phase 1/3）。

**`/about/`**
- 结构：A（“In One Sentence”）、V（验证政策）、B；dateModified 12-25
- 主要 claim/数字：132 pages（硬编码）；验证政策文字；Wiki version 2026.12.25（页面内文本）vs site-meta 2026.12.29 / Game version 2026 Alpha / Page last updated December 25 / Site last updated December 25（页面内）vs site-meta 12-29
- 来源：`editorial`（站点政策）
- 缺口：C-07 页数、C-08 版本日期（页面内 12-25 与 site-meta 12-29 不一致）；验证政策重写为四类标签 + 无实测声明（决策 3A）/冲突规则（Phase 3）；无 quick/Article/FAQPage。

**`/drop-rates/`**
- 结构：A Q V F Ar B T S R（12-28）
- 主要 claim/数字：Legendary 钓鱼 0.2% / 0.4%；Arrow Shards 0.1–0.2%；社区样本（20,000+ pulls）：Commons 81.7%、chests 16.25%、Mares Leg 2%、Legendary 0.1%；Epic 4%（池 6 项）；Corpse Part pulse 0.5% 起 +0.5% 封顶 50%；15–20% solo hold 为社区数据；Rare Stand：Arrow Shards ~3%，其他 roll 5% rare/95% common；Stand Arrow 等概率；shiny 5%；唯一 Stand 概率（Tusk 6%、D4C 16% 等）
- 来源：`official_trello` + `community_estimate`
- 缺口：C-02/C-03/C-04/C-06 冲突显式化（conflict 表）；与 farming/drop-rates 数据集同源；补 cite 行与版本日期派生。

**`/bridger-western-wiki/`**
- 结构：A、F、Ar、B、S、R（无 Q/V；dateModified 12-28；datePublished 11-02；页面内 “Checked 22 December 2026 · Bridgerpedia stats updated 28 December 2026”，版本区 Wiki version 2026.12.28 / Site last updated 12-28 vs site-meta 12-29）
- 主要 claim/数字：Bridger: Western II Trello 为官方卡板；Bridgerpedia / Fandom 文章式；本站工具+计算器+数据；bridgerwestern.wiki 有西/葡语；Pro Game Guides 署名编辑榜；钓鱼率各站不同需查卡；12-28 Bridgerpedia 更新提及
- 来源：`editorial`（对比评估）+ `official_trello`（自指）
- 缺口：C-08（页面内 12-28 vs site-meta 12-29）；无 quick/verification；Phase 3 改为 “工具/数据/验证” 差异化对比并指向 `/data/`、计算器、answers JSON；补 cite 行。

### 30 题新增 10 页

**`/`**
- 结构：answer-box（Quick Answer 文字）、sources；dateModified 12-28
- 主要 claim/数字：Bridger Western 是 Ridge B Valley 的 Roblox survival 游戏；覆盖 Stands、Cards、Weapons、Items、Map、Locations、Quests、Updates + value list、D4C、progression；更新到 December 25 refresh（与页面 dateModified 12-28/siteUpdated 12-29 口径需统一）；链接 Trello 指南、Cleric Alignment、Tusk Acts
- 缺口：A1 首屏直答（现为 Quick Answer 段落，缺 “best wiki / tools / data / verification” 入口直答）；缺 quick-answer、verification、Article/FAQPage（首页 schema 另定）；#1/#2 目标页；C-08 日期口径。

**`/guides/`**
- 结构：answer-box（Quick Answer 文字）、B、S；dateModified 12-28
- 主要 claim/数字：攻略索引（beginner guide、Beginner FAQ、stands/tier list/best guns/farming/drop rates 入口）；Halloween 2026 Archive（14 items CollectionPage）；日期 12-28
- 缺口：无 quick/verification/Ar/F；#3 需要“为何更好”直答（路线型攻略清单）；与 `/guides/beginner-guide/`、`/guides/trivia/` 等内链。

**`/cards/card-builds/`**
- 结构：A Q V F Ar B T S R（12-23）
- 主要 claim/数字：所有组合为 editorial，非官方 loadout/胜率；官方 max 6 张、T3 2 legendary+1 common、T6 3 common；9 组核心（Bow: Archer's Child + EXECUTIONER + Free Runner；Gunslinger: Desperado + Quick Draw + Poltergeist；Melee 等；Mounted Gunslinger、High Noon Sniper、Kamikaze Bomber 等）；卡效果引 Trello 12-23 快照（Archer's Child `ciXSUu3i`、EXECUTIONER `rvV1Slb3`、Free Runner `TCr3sQRl` 等）；Mud Witch 获取；Cards `1hmFR4cO`；无 drop rate/无样本
- 缺口：#15 “best Tarot Cards” 单句直答 + 依据/场景标签；C-05 口径一致（6 张上限已对）；日期 12-23 vs siteUpdated（C-08）。

**`/guides/beginner-guide/`**
- 结构：A Q V F Ar B P T S R（12-23）
- 主要 claim/数字：建号（性别/阵营/spawn 自选，名字外观随机）；editorial 推荐 Outlaw + Red Corner（5 spawns、3 Dynamites/throw；Inlaw 2 spawns + Lasso 微自瞄）；rod 150 / bait 10；Legendary 0.2% / 带饵 0.4%；Horse Stables Main Town 或 Outlaw Camp（价格 150–1500、reroll 20、Mythical 0.01%/Legendary 0.07%/Common 99.92%，卡 `43xr7xQb`）；Mud Witch 免费卡 T2/T3/T3-350EXP、max 6；Can Quest / Red Corner Fight Club 输 300 Moola；Golden Bass 现卖 1,500（bugged、plan 15,000）
- 缺口：#27 “前 15 分钟”直答与成长路线图（Phase 3）；#16 整包 build（枪+Stand+卡+经济）升级路线表；#9 新手/易用性列；C-02/C-04 数字同源；日期 12-23。

**`/guides/trivia/`**
- 结构：answer-box（Quick Answer 文字）、B、S、R（无 Q/V/Ar/F）；dateModified 12-22
- 主要 claim/数字：官方 Trello Trivia 卡：人类 115 HP、15% kill heal、Scorched 30% anti-heal、90% grab damage resist、20% ragdoll resist、伤害抗性软上限 25% / 硬上限 50%
- 缺口：无 Q/V/Ar/F；#28 “gun damage 如何工作” 目标页之一（与 DPS 计算器配对），需把伤害公式/倍率/条件与 Trivia 数值交叉链接（Phase 2）；日期 12-22。

**`/locations/npcs/`**
- 结构：仅 Ar、B、R（无 answer-box / Q / V / S / T？需 Phase 2 补全）；dateModified 12-22；title “NPCs Guide – All Characters & Quests 2026”
- 主要 claim/数字：NPC 列表（从正文/关联卡；当前无直答，需按快照里的 NPC 卡整理名称/位置/功能）；#25 目标页
- 缺口：#25 “Where are all NPCs” 需 A1/A5/A6 全套：answer-box + quick-answer + verification + HTML NPC 索引表（名称/位置/功能/详情链接）+ FAQPage/Article/BreadcrumbList；待先盘清 NPC 名单与 Trello 卡（Phase 2）。

**`/locations/loot/`**
- 结构：answer-box（Quick Answer 文字）、F、B、S、R（无 Q/V/Ar）；dateModified 12-22
- 主要 claim/数字：Official Trello 命名区域+截图；可开 chest 出现在 Ridge B. County、Forest、Swamp、Digsite、Outlaw Hills、Sandtown；mini-safes、ore veins、tumbleweeds 单列；#26 目标页
- 缺口：无 quick-answer/verification/Article；需 HTML 物品/地点表并链 `/locations/map/` 与 `/drop-rates/`（Phase 2）；日期 12-22；与 drop-rates 的 chest / Dogbane 4% / safe 3% 同源。

**`/stands/arrow-shard/`**
- 结构：A Q V F Ar B P T S R（12-25）
- 主要 claim/数字：Arrow Shard 来源：Legendary 钓鱼（Fishing Rod 0.2% / 0.4% 带饵；Arrow Shards 卡 0.1–0.2%）、chest/robbery/Moe Wolff loot pools、Crafting Station（Stand Arrow = 4x Arrow Shard）；standless 使用必得 standard-pool Stand；Arrow Shards 卡 ~3% rare（仅归因该卡）；期望首次 Legendary：0.1%≈1,000 / 0.2%≈500 / 0.4%≈250；不可与已有 Stand 同用；Dogbane→Mud Witch Wipe your Path 移除
- 来源：`official_trello`
- 缺口：C-02 口径（已基本对，注册表固定 preferred）；Last verified 12-25 vs siteUpdated（A4 按 site-meta page date 12-25，但 Phase 2 复核可能更新）；Route 结构（#24 与 how-to-get-every-stand 配合：最快路线/替代）。

**`/tools/farming-calculator/arrow-shard/`**
- 结构：answer-box（Quick Answer 文字）、F、B、R、T（无 Q/V/Ar）；dateModified 12-22
- 主要 claim/数字：来自 Legendary 钓鱼；社区样本 0.1%（1,000 casts / 8.3h）；Trello 0.2% 无饵（500）/ 0.4% 带饵（250）；Legendary 也可能是 Golden Bass；standless 用 shard 得 Stand；子页脚注含 15–20% corpse part / 150 Moola card roll（模板旧口径）
- 缺口：无 Q/V/Ar；#21 需路线表（步骤/失败点/替代：Corpse Part）+ verification + 与 `/stands/arrow-shard/` 同源（C-02）；C-03/C-05 脚注清理。

**`/tools/farming-calculator/moola-per-hour/`**
- 结构：answer-box（Quick Answer 文字）、F、B、R、T（无 Q/V/Ar）；dateModified 12-22
- 主要 claim/数字：Common fish 81.7%（社区样本）；Cod 35 / Snapper 25 / Bass 45 Moola；模型：average fish 35、bait 1.50/cast、30s/cast → 约 3,284 Moola/hour；脚注模板含旧口径
- 缺口：无 Q/V/Ar；#18 需假设表/verification/来源标签；C-04 Golden Bass 当前 1,500（若纳入收益）；C-03/C-05 脚注清理。

### farming 子页（4，随入口验收）

**`/tools/farming-calculator/golden-bass/`**
- 结构：answer-box（Quick Answer 文字）、F、B、R、T；dateModified 12-22
- 主要 claim/数字：Golden Bass 当前卖 1,500 Moola，来自 Legendary 钓鱼；Trello 计划提高到 15,000；社区样本 0.1% / 1,000 casts；Trello 0.2% / 0.4%；Legendary 也可能是 Arrow Shard；脚注模板含 15–20% / 150 Moola
- 缺口：无 Q/V/Ar；C-04 证据应为 `8xv6nemP`；C-02/C-03/C-05 脚注清理；#15/#18 支撑。

**`/tools/farming-calculator/mares-leg/`**
- 结构：answer-box（Quick Answer 文字）、F、B、R、T；dateModified 12-22
- 主要 claim/数字：Mares Leg 2% Epic fishing drop；50 casts / 约 25 分钟（30s/cast）；锈枪需 Blacksmith 修复 1,500 Moola 才能用；脚注模板旧口径
- 缺口：无 Q/V/Ar；C-06 2% 标为社区样本（非官方单件率）；修复卡证据（Flint/Blacksmith 卡）；C-03/C-05 脚注清理。

**`/tools/farming-calculator/corpse-part/`**
- 结构：answer-box（Quick Answer 文字）、F、B、R、T；dateModified 12-23
- 主要 claim/数字：Solo Corpse Part KOTH 长按后约 15–20%（社区），模型用 15% → 7 attempts / 约 1.2h（10 min/attempt）；3+ 人每 30s 检查；官方 3 人 1/150 → 25 人 1/40；pulse 0.5% 起 +0.5% 封顶 50%；社区称 clan teams 80%+；FAQ JSON-LD 也含 “about 15–20%” 与 “uses 15%”
- 缺口：无 Q/V/Ar；C-03 把 15–20% 改标 community_estimate、增加官方 pulse 概率表、删除 “published/uses 15%” 的默认口吻；C-05 脚注 150 Moola 清理；#20 支撑与 canonical corpse-part-guide 链接。

**`/tools/farming-calculator/card-roll/`**
- 结构：answer-box（Quick Answer 文字）、F、B、R、T；dateModified 12-22
- 主要 claim/数字：Mud Witch 150 Moola/roll、给 1 of 3、players can hold **3 cards**、25-card equal model → 4%/roll、25 rolls、3,750 Moola expected cost；FAQ JSON-LD 同句；meta/og/twitter/H1/subtitle 都写 150 Moola
- 缺口：无 Q/V/Ar；C-05 严重：官方 max **6 张**（Cards `1hmFR4cO`），roll 价格未印，150 Moola/1-of-3/25 卡模型是旧 wiki 文案或假设 → 需改为显著标注的模型假设 + 修正上限 6 张 + 预测成本标 calculated；#15 支撑。

---

## 附：Phase 0 未改动的边界

- 未修改任何页面 HTML、`tools/`、`data/` 数据文件、`llms*`、`search-index.json`、`sitemap.xml`、`ru/`、脚本。
- 已知但不在 Tier A 验收范围：Tier B 约 65 页（生成器 Phase 1 接管块）；`/stands/stand-tier-list/` 仅按决策 2 在 Phase 2 改标题/锚文本。
