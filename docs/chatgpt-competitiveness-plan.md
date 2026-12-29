# ChatGPT 竞争力改造方案（bridgerwestern.cc）

> 状态：Phase 0 完成 · 决策 1–6 已定 · 2026-12-29 · 本文件只定方案，不改代码/页面
> 决策进度：1–6 已定（Stand 枪伤惩罚官方口径；Stand 双页拆分意图；3A 不做实测；4A 路线页保持 Article；5C 答案库只发事实类；6B Tier A = 27 页）
> Phase 0 产出：规范 `docs/answer-contract-spec.md`、冲突清单与盘点 `docs/answer-conflict-register.md`、注册表空壳 `data/answer-registry.json`
> 依据：用户提供的 ChatGPT 引用偏好分析 + 仓库现有资产（`docs/answer-page-spec.md`、`GEO_AI_VISIBILITY_PLAN.md`、`docs/day0-cannibalization-audit.md`、`data/`、`scripts/`、`tools/`）

---

## 0. 摘要

**一句话**：不与 Bridgerpedia 比百科条目数，把站点升级为「可独立引用、可验证、可计算」的答案源——用一份**答案/证据注册表**作为唯一事实源，驱动页面答案块、FAQ schema、llms.txt/搜索索引、公开数据集和工具页数据表，并用校验器阻断漂移。

三条主线：

1. **答案契约（Answer Contract）**：每个优先页面必须能在不点其他页的情况下，回答"推荐谁 / 为什么 / 局限 / 替代 / 数据可信度"。
2. **单一事实源 + 单一生成管线**：消灭"同一个数字在页面、内联 JS、CSV/JSON、datasets.json、llms.txt、search-index 六处手写"的现状；所有派生文件由同一份数据生成，校验失败即阻断。
3. **只打四类问题**：决策（recommend）、计算（compute）、路线（route）、验证数据（verified data）。不复制 Bridgerpedia 的百科资料。

衡量口径：沿用 `GEO_AI_VISIBILITY_PLAN.md` 的冻结抽检协议，把现有 40 题作为"品牌/导航层"（月度），新增 30 条 ChatGPT 推荐测试题作为"采用层"（A–F 六类，每周用 `docs/chatgpt-benchmark-tracker.xlsx` 记录，见第 5 节），以"被引 URL + 目标页正确"而非流量计分。

---

## 1. 竞争边界：明确赢什么、不赢什么

| 用户需求 | 目标页类型 | 我们的策略 |
|---|---|---|
| 查单把枪的基础属性、单个 Stand 的按键/能力 | 百科条目 | 不投入；保持准确即可，不作为推荐入口 |
| 查最新更新/官方规则原文 | 官方 Trello 索引 | 已有 `/bridger-western-trello/` + 快照，保持同步 |
| 选最强武器、比较 Build、判断"值不值" | 决策页 | 主战场：`/best-guns/`、Stand 战斗榜、`/weapons/mares-leg/` 等 |
| 算 DPS、TTK、刷钱效率、掉落概率、期望次数 | 计算页/工具 | 主战场：`/tools/dps-calculator/`、`/tools/farming-calculator/` 及子页 |
| 最快路线、怎么拿到某个东西、NPC 在哪 | 路线页/地图 | 主战场：`/how-to-get-every-stand/`、`/guides/cleric/obtainment/`、`/locations/map/` 等 |
| 引用可核验的数据 | 公开数据 | 主战场：`/data/` + 新公开 `answers.json` |

判定「页面是否会被 ChatGPT 采用」的 7 项标准（来自用户分析）映射为机器可检验的验收项 A1–A6，见第 5.4 节。

---

## 2. 现状诊断：为什么不能再"逐页手改"

### 2.1 已有资产（不需要重建）

- 答案优先结构：191 个页面中 **161** 个有 `.answer-box`、**84** 个有 `#quick-answer`、**85** 个有 `#verification`（12-28 统计）。
- 工具：DPS 计算器（静态表 + 公式 + 条件 + 场景表 + 交互）、Farming 计算器 + 6 个子页（arrow-shard / golden-bass / mares-leg / corpse-part / moola-per-hour / card-roll）。
- 公开数据：`data/bridger-western-{weapon-dps,drop-rates,farming}.{json,csv}`、`data/datasets.json`、BibTeX/RIS、CC BY 4.0、`data/trello-snapshot.json`（官方原文证据）、`data/trello-changelog.json`。
- 派生层：`llms.txt`、`llms-full.txt`、`search-index.json`、`sitemap.xml`、`robots.txt`。
- 规范与度量：`docs/answer-page-spec.md`（页面结构）、`GEO_AI_VISIBILITY_PLAN.md`（40 题冻结协议）、`docs/day0-cannibalization-audit.md`（主题重叠审计）。
- 脚本：`scripts/page-meta.js`（日期/版本唯一源 `data/site-meta.json`）、`scripts/content-indexer.js`（llms/robots/sitemap）、`scripts/sync-faq-schema.py`（FAQ JSON-LD 从可见内容生成）、`scripts/validate-links.py`。

### 2.2 结构性问题（根因，不是个别页写错）

| # | 问题 | 证据 | 后果 |
|---|---|---|---|
| P1 | **同一事实多处手写** | DPS 数据同时出现在：`tools/dps-calculator/index.html:610` 内联 `const weapons = [...]`、同页静态表、`data/bridger-western-weapon-dps.json`、`data/bridger-western-weapon-dps.csv`、`data/datasets.json`、`llms.txt` | 改一处漏五处，必然漂移 |
| P2 | **生成器内硬编码事实** | `scripts/content-indexer.js:329-330` 写死 "Arrow Shard fishing (0.1%) or Corpse Part KOTH events (15-20% with holding)"，与现行 0.1–0.2% 官方口径不一致 | 每次跑索引都会重新写入旧口径 |
| P3 | **注册表缺位，结论靠人写** | 全站 grep `Data confidence`/`confidence level` 为 0；85 页的 Verification 表均为手写；`/tools/dps-calculator/`、`/tools/farming-calculator/` 与 `/locations/map/` 完全没有 answer/quick/verification | 新页面每加一次都要手抄 6 处，是"打补丁"的根源 |
| P4 | **口径冲突未决** | DPS 工具与 dataset 用 20% Stand 惩罚模型（`dataset description: "20% Stand penalty"`），官方 Trello 为 Humanoid −8% / Non-Humanoid −5% / 嗜血 −15%；`datasets.json` 日期 2026-12-22 早于站点 2026-12-28；`about/index.html:122` 写 "132 pages"，`site-meta.json` 实际 `pages` 168（`pageCount` 字段仍为 132） | 互相矛盾会直接降低"可引用"评分 |
| P5 | **派生文件无唯一生成者** | `search-index.json` 已由 `scripts/build-search-index.py`（commit `16ab6be`，`--check` 可校验）生成，P5 该项已收口；llms Quick Answers / Key Game Mechanics 仍手写并含硬编码事实；`datasets.json` 日期手填；`data/*.json|csv` 无单一生成者 | 多数出口仍无法保证同步，CI 只能发现 search-index 漂移 |
| P6 | **页面职责重叠** | `/best-stand-tier-list/`（战斗决策）与 `/stands/stand-tier-list/`（标题仍含 "Stand Tier List"、H1 为 "Stand Tier List 2026"）同时抢 "best stand / tier list"；`day0` 审计另标出 corpse part 4 页、Cleric 2 页、Vampire 3 页 | ChatGPT 检索到多个候选页时降低置信，可能选竞品或拼接 |
| P7 | **地图不可抽取** | `/locations/map/` 只有图片（`Updated Nov 4, 2026`）+ 卡片，无 HTML 地点表，无 answer box | "All NPC locations" 类问题无法从 HTML 直接摘取 |

**结论**：只改内容不打补丁的前提，是先把"事实 → 派生文件"的关系改成单向生成；否则 Phase 2 改好的页面会在下一次手工同步中再次漂移。

---

## 3. 目标架构：三层、单一事实源、单一管线

### 3.1 分层与唯一所有权（Single Owner Rule）

| 层 | 文件 | 唯一所有者内容 | 只读消费者 |
|---|---|---|---|
| 证据层 | `data/trello-snapshot.json` | 官方 Trello 卡片原文、shortLink、`dateLastActivity` | 注册表 evidence、校验器 |
| 数据层 | `data/bridger-western-{weapon-dps,drop-rates,farming}.json` | 数值型表格的规范行（**唯一**） | 工具页静态表、内联 JS、CSV、datasets.json、注册表引用 |
| 答案层 | `data/answer-registry.json`（新增） | 结论/推荐/路线/冲突判断/置信度/验证日期（**唯一**） | 页面答案块、FAQ schema、llms、search-index、公开 answers JSON |
| 元数据层 | `data/site-meta.json` | 站点版本、游戏版本、页面更新日期 | 所有 `dateModified`、`Last Updated`、数据集日期 |

硬规则：**任何事实只允许有一个所有者；所有其他出现都是生成视图。** 新增页面 = 注册表加条目 + 写正文，不再手抄日期/来源/FAQ/llms。

### 3.2 答案注册表 schema（`data/answer-registry.json`）

每个条目 = 一条可独立回答的 claim：

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | ✓ | 稳定点分 ID，如 `weapon.dps.highest-realistic`、`stand.best.overall` |
| `page` + `anchor` | ✓ | 唯一归属页与锚点（防止同结论多页手写） |
| `question` + `aliases[]` | ✓ | 规范问句 + 同义问法（供抽取、搜索、测试题映射） |
| `answer` | ✓ | 1–3 句规范答案，答案块直接渲染这段文字 |
| `values[]` | 数值结论必填 | `{name, value, unit}`，用于一致性校验与数据表生成 |
| `source_type` | ✓ | `official_trello` / `calculated` / `editorial` / `community_estimate`（已决 3A：不设 `in_game_test`） |
| `evidence[]` | ✓ | `{ref, note}`；`ref` 形如 `trello:shortLink` / `dataset:weapon-dps#Malcolm .70`（社区样本指向 `dataset:` 行上的来源与 n） |
| `conditions` / `assumptions` | 条件 | 计算前提（如 "10 min per KOTH attempt"）；社区样本的抽样条件 |
| `sample_size` | 抽样类必填 | 社区估计/样本行必须给 n；官方与计算写 `null` 并说明 |
| `game_version` / `verified_at` | ✓ | 由 `site-meta.json` 与快照日期校验 |
| `supersedes[]` | 可选 | 历史值与被替代日期（更新后保留旧数据） |
| `conflicts[]` | 有冲突必填 | `{value, source, note}`，保留双方数值，另写 `preferred` + 理由 |
| `confidence` | ✓ | `high` / `medium` / `low`，按下方规则推导，不手填 |
| `status` | ✓ | `confirmed` / `conflicting` / `stale`（由校验器计算） |

注册表按页组织视图，引用链：`claim → evidence → snapshot/dataset`。

### 3.3 置信度标签体系（全站唯一口径）

| 标签（页面展示） | source_type | 允许条件 | confidence 推导 |
|---|---|---|---|
| Official Trello | `official_trello` | 快照中存在原文 + shortLink；引用与原文一致 | high |
| Calculated | `calculated` | 公式 + 输入 + 假设齐全，输入可追溯 dataset/claim | medium（输入含社区估计则 low） |
| Editorial pick | `editorial` | 写明比较标准 + 对照对象 + "not official" 声明 | medium |
| Community estimate | `community_estimate` | 来源、日期、样本量；概率类必须给 n | low–medium |

规则：
- **已决（2026-12-28，3A）— 不做游戏内实测**：不设 `in_game_test` 标签与 `data/tests/`；Confidence 上限即 high 仅限 Official Trello，Calculated/Editorial 最高 medium，Community estimate 为 low–medium。
- **无实测话术**：页面不得出现 "in-game test" / "we tested" 类表述；涉及机制（如 #29 Stand 枪伤）写 "官方 Trello 口径 + 本站未做独立实测"；现有社区样本（`drop-rates` 中 Community sample 4 行 + Community-reported 1 行、`farming` 5 处）保留为 `community_estimate`，必须带 n 或来源；DPS 页脚注 "Data collected from community gameplay tests" 改为标注来源为社区汇总、无 n 不称实测。
- 数字结论必须带标签；同一句不允许混两种口径。
- **冲突显式化**：如 Arrow Shard（Trello 0.1–0.2% vs 社区样本 0.1%）、Golden Bass 售价（1,500 vs 计划 15,000）、Stand 枪伤惩罚（已决，见下）都进 `conflicts[]`，页面同时呈现，选一个 `preferred` 并写原因。
- **已决（2026-12-28）— Stand 枪伤惩罚**：`preferred` = 官方 Trello 口径（`ASjmceYJ`）：Humanoid −8%、Non-Humanoid −5%、带 Stand 的吸血鬼 −15%；20% 模型降级为明确标注的 legacy 社区平均模型，不再作为默认。两处官方未给全、不得自行补全：① 卡片未说明吸血鬼 −15% 是替换前述减免还是叠加——两种解读都要在 `assumptions`/`conflicts` 保留，不擅自选一种当事实；② 卡片写 "Some guns may not be affected" 但未列名单——逐枪豁免状态记 `unknown`，不猜测。
- **时效自动检测**：`scripts/snapshot-trello.py` 已有 changelog；快照中某卡 `dateLastActivity` 晚于引用它的 claim 的 `verified_at` 时，校验器把该 claim 标 `stale` 并列入待核清单。

### 3.4 生成与校验管线（不新增平行脚本）

不新建第二套同步系统：在现有脚本上扩展职责，按"产物 → 唯一写入者"收口。

| 产物 | 现状写入者 | 目标写入者 | 数据来源 |
|---|---|---|---|
| `data/answer-registry.json` | 无 | 人工（唯一人工维护处）+ 映射校验 | — |
| 页面答案块（answer-box / quick-answer / verification / probability / conflicts） | 手写 HTML | 新增 `scripts/answers.js`（一次实现，标记区幂等注入） | 注册表 |
| FAQPage JSON-LD | `scripts/sync-faq-schema.py` | 保持（从已生成的可见内容抓） | 页面（已源出注册表） |
| `llms.txt` Quick Answers / Key Mechanics、`llms-full.txt` 页摘要 | 手写 + `content-indexer.js` 硬编码 | `content-indexer.js` 改为读注册表，删除硬编码 | 注册表 + 数据层 |
| `search-index.json` | `scripts/build-search-index.py`（2026-12-29 已补，`--check` 可校验） | 保持，并把 `--check` 纳入 `make check` | 注册表 + 页面 |
| 工具页静态表 + 内联 JS 数据 | 手抄（P1） | `scripts/answers.js` 按 data 区块渲染 | 数据层 JSON |
| `data/*.csv` + `data/*.json` + `datasets.json` | 手写、日期手填 | 同一生成器从 data 层 JSON 派生；`version/dateModified` 读 `site-meta.json` | 数据层 + `site-meta.json` |
| `data/bridger-western-answers.json`（公开答案库，已决 5C） | 无 | `scripts/answers.js` 从注册表派生，仅事实类 claim | 注册表（过滤 `source_type ∈ {official_trello, calculated, community_estimate}`） |
| 页面日期 / `dateModified` | `scripts/page-meta.js` | 保持 | `site-meta.json` |
| `sitemap.xml` / `robots.txt` | `content-indexer.js` | 保持 | 页面扫描 |

校验层（并入 `make check` 与 pre-commit，任一失败阻断）：
1. 注册表完整性：所有 Tier A 页面（见 4.4）至少 1 条 lead claim + 4 条 quick claim + verification 聚合字段。
2. 引用有效性：`evidence.ref` 中的 trello shortLink 在快照存在；`dataset:` 行存在且值一致。
3. 幂等性：重新生成后 `git diff --exit-code` 必须为空（禁止手工改派生块）。
4. 一致性：页面/派生文件里不得出现已 `superseded` 的旧值；出现 `conflicts` 中非 `preferred` 值时必须带冲突标注。
5. 公开答案库边界：`data/bridger-western-answers.json` 中不得出现 `editorial` claim 及 `status`/`supersedes` 等内部字段；每条必须带 `page` URL、`source_type`、`confidence`、`verified_at`。
6. 既有检查保留：`sync-faq-schema`、`validate-links.py`、`page-meta.js check`、390/1280 溢出检查。

### 3.5 一次迁移，而不是长期双轨

- 对已有手写块的 84 页：生成器首次运行时，用 `<!-- answer:start <claim-id> -->` / `<!-- answer:end -->` 标记替换块内部；块外正文保持手写。
- 未标记且无注册表条目的页面不动（Tier C，不增加成本）。
- 迁移后禁止手改标记区；正文可引用数字但必须与注册表一致（校验器做 best-effort 扫描告警）。
- 删除被取代的硬编码（如 `content-indexer.js` 中的事实句子、工具页内联数组手抄），**只保留一条路径**。

---

## 4. 页面改造

### 4.1 五个 AI 推荐入口

| 页面 | 目标问题 | 必备内容 | 现状缺口（12-28 审计） | 改造要点 |
|---|---|---|---|---|
| `/best-guns/` | best gun / 长中近距离 / PvP / 值不值 | 直答 + 排名表含 **Why / Weakness / Evidence 标签** + 场景表 + "谁不该选" + 获取与成本 | 有 answer/quick/verification/FAQ；主排名表无 Weakness 与数据置信度列；无 "best shotgun / best PvP gun" 直答；DPS 数字与工具/数据集未同源 | 主表补 Weakness + Confidence 列；排名表 DPS 由数据层生成；补 4 类场景单句直答；Stand 惩罚改官方口径 + 模型口径并列 |
| `/tools/dps-calculator/` | 最高 DPS / 最快 TTK / 伤害对比 / Stand 惩罚 | 首屏直答（最高 ideal/realistic DPS、最快 TTK、最佳距离）+ 条件与假设表 + 场景表 + 公式 + 静态表 + Verification + Cite 行 | 无 answer/quick/verification；`dateModified 12-23` 与 `published 12-22` 不一致；内联 weapons 数组 + 静态表 + JSON/CSV 四份重复；Stand 惩罚 20% 与官方冲突 | 用注册表注入答案块与 verification；武器数据单一来源（JSON → 表 + 内联 JS + CSV）；**Stand 惩罚默认官方三档**（选择器：None / Humanoid −8% / Non-Humanoid −5% / 带 Stand 吸血鬼 −15%；20% 仅作明确标注的 legacy 模型开关），静态对比表、公式、答案块按三档官方重算并标 Official Trello，豁免枪与 −15% 叠加歧义显式标注；补 "how to read this result" |
| `/tools/farming-calculator/` | 期望次数/耗时/成本/概率/最优刷法 | 直答（期望次数 + 单位时间收益）+ 公式与假设 + 单次/累计概率表（50/75/90/99%）+ 来源标注 + Verification | 无 quick/verification；子页有 answer 但无 verification；模型假设（10 min/attempt 等）混在正文 | 与 6 个子页共用一套标题/结构；假设集中到条件表；来源标签统一为 3.3 的 4 类；与 `/drop-rates/` 同源 |
| `/best-stand-tier-list/` | best Stand / PvP / solo / default | 直答 + 分场景推荐表 + Top 3 证据 + "未排名"边界 + 编辑立场声明 | 结构完整；缺 confidence 列；与 `/stands/stand-tier-list/` 关键词重叠（P6） | 收口 canonical（已决：拆分意图，见 4.3）；分场景表补 Confidence 列；补 "best for farming / PvE" 明确区分或说明不在结论内 |
| `/locations/map/` | 所有 NPC 位置 / 地点在哪 / 路线 | 直答 + **HTML 地点索引表（名称 / 区域 / 用途 / 详情页链接）** + 可点击区域 + Verification | 无 answer/quick/verification；地图是图片（Nov 4）；`/locations/npcs/` 也无答案块 | 增加可抽取的地点表（数据来自区域页/快照，不猜坐标）；地图备注更新日期；answer box + quick answer；地点表逐条链到详情页 |

### 4.2 路线型页面（Route 规范）

对象：`/how-to-get-every-stand/`、`/stands/how-to-get-stand/`、`/stands/tusk-acts/`、`/stands/d4c/`、`/guides/cleric/obtainment/`、`/cards/how-to-get-cards/`、`/locations/gyro/`、`/farming-guide/`（最快 Moola）。

统一结构（可被注册表渲染 + 被 ChatGPT 直接还原成步骤）：

1. **Prerequisites**：前置条件/道具/等级。
2. **Route table**：步骤 → 地点/NPC → 动作 → 成本/时间（标注为计算或估计）→ 失败点/重置方式。
3. **Failure points**：每步常见失败原因与恢复。
4. **Alternatives**：更快/更便宜的替代路径及取舍。
5. **Expected totals**：期望总耗时/总成本，来自 farming dataset 或明标为 editorial。
6. 证据标签 + Verification（沿用 4.1 同一生成器）。

**已决（2026-12-28，4A）— 保持 `Article`**：路线页与全站一致维持 `Article` + `BreadcrumbList` + `FAQPage`，不引入 `HowTo` JSON-LD，也不与 Article 并存（与 `docs/schema-and-search-index-cleanup.md` 中删除重复/旧类型 `HowTo` 的决定一致）。可抽性由可见 HTML 保证：步骤用 `<ol>` 有序列表、每步一个 `<h3 id="step-N">`、路线表固定 `id="route-table"`，上述 6 节各给稳定 id。

### 4.3 页面职责收口（canonical 去重叠）

必须先于/伴随内容改造处理，否则 ChatGPT 面对两个近似页会降低采用概率。

| 主题 | 现状冲突 | 建议收口 |
|---|---|---|
| Stand tier list | `/best-stand-tier-list/`（战斗决策） vs `/stands/stand-tier-list/`（稀有度/获取概率，但 H1 仍是 "Stand Tier List") | **已决（2026-12-28，拆分意图）**：保留两个 URL 各管一件事——`/best-stand-tier-list/` 唯一负责 "best Stand / PvP / solo / 战斗 tier list"；`/stands/stand-tier-list/` URL 与内容基本不动，H1/title/meta 改为 "Stand Rarity & Obtainment Odds"，去掉 "tier list" 字样，站内 51 处锚文本（48 个 stands 页等，同一模板）批量改为 "Stand Rarity & Odds" 类锚文本；`GEO` 40 题 Q11/Q14/Q20 期望页同步改为 `/best-stand-tier-list/`；两页互链保留 |
| Farming | `/farming-guide/`（决策：怎么刷） vs `/tools/farming-calculator/`（算） vs `/drop-rates/`（数据） | 保持三页分工，统一用"决策 / 计算 / 数据"表述并在三页互链；不要在 calculator 里复写"最佳方法"结论，改为链接 |
| Corpse Part | 4 页重叠（day0 审计） | 按 day0 建议收口为 `corpse-part-guide`（机制+概率）、`corpse-part-locations`（点位）；其余页只保留独特段并内链，不再新增 corpse part 结论 |
| Cleric / Vampire | day0 审计标记 2–3 页抢同一 query | obtainment 页为唯一 canonical；其余删关键词并内链 |
| 数据页数与版本 | `about` 132 页 vs `site-meta.pages` 168；`site-meta.pageCount` 132 | 去掉手工数字，由 `site-meta.json` 生成 |

### 4.4 支撑页与范围分层

- `/data/`：增加机器可读答案库 `bridger-western-answers.json`（**已决 5C**：由注册表派生，CC BY 4.0，只含 `source_type ∈ {official_trello, calculated, community_estimate}` 的事实类 claim；字段：`id`、`question`、`aliases`、`answer`、`values`、`source_type`、`evidence`（引用与链接）、`conditions`/`assumptions`、`sample_size`、`game_version`、`verified_at`、`confidence`、`conflicts`（含 `preferred`）、`page` URL；不含 `editorial` 立场/推荐及 `status`/`supersedes` 等内部字段），更新 `datasets.json` 条目与引用文件，日期自动派生。
- `/about/`：验证政策改写为 3.3 的四类标签、无实测声明与冲突规则，去掉硬编码页数。
- `/bridger-western-wiki/`：对比页更新为"我们有你无法在 wiki 找到的工具/数据"，指向 `/data/`、两个计算器、answers JSON。
- `/drop-rates/`：来源标签与新体系统一，冲突表显式化。

**范围分层（控制深度，避免一次动 191 页）**

| 层级 | 范围 | 要求 |
|---|---|---|
| Tier A（**已决 6B：27 页**，另含 farming calculator 4 个非 30 题子页随入口统一验收，共 31 URL） | 5 个入口 + 8 个路线页 + 4 个支撑页 + 10 个 30 题目标页 | 全部进注册表，通过 A1–A6 与校验器；清单见 `docs/answer-contract-spec.md` 第 6 节 |
| Tier B（约 65 页） | 其余已有 quick-answer/verification 的页面 | 保留内容；生成器接管块；只用注册表修漂移，不扩写 |
| Tier C（其余） | 长尾百科页 | 不动；仅共享 `site-meta` 日期与 schema 检查 |

---

## 5. 30 条 ChatGPT 推荐测试 Benchmark（A–F 六类）

> 执行载体：[chatgpt-benchmark-tracker.xlsx](file:///Users/gingin/Desktop/1127/bright/bright/docs/chatgpt-benchmark-tracker.xlsx)（4 个工作表：说明 / 30题清单 / 每周测试 / 周汇总；已预填 8 周行、下拉校验、自动统计与评分条件格式）。

### 5.1 记录字段与评分（周测）

每条问题**每周测一次**：开新对话、不带历史品牌上下文、按原句提问。记录 9 个字段（对应 Excel「每周测试」H–P 列）：

| 字段 | 取值 | 说明 |
|---|---|---|
| Brand Mention | Y / N | 是否提到 bridgerwestern.cc（含无链接的提及） |
| URL Citation | Y / N | 是否给出可点击的 bridgerwestern.cc 链接 |
| Target Page | 正确 / 错误 / 未引用 | 引用页面是否为「30题清单」里的目标页 |
| Bridgerpedia | 引用 / 未引用 | 是否同时推荐或引用 Bridgerpedia |
| Answer Accuracy | 正确 / 部分错误 / 错误 | 答案与数据是否准确 |
| Recommendation Reason | 文本 | ChatGPT 为什么推荐该站/该页（摘录要点） |
| 竞品引用情况 | 文本 | 出现的竞品域名（Bridgerpedia / Pro Game Guides / Fandom 等） |
| 评分 | 0–3 | 见下表 |
| 实际引用 URL / 备注 | 文本 | 复制回答中出现的链接或异常说明 |

| 分数 | 判定 |
|---|---|
| 3 | 直接推荐你的网站，并引用正确页面，理由与内容匹配 |
| 2 | 提到或引用你的网站，但没有优先推荐，或引用页面不够准确 |
| 1 | 回答了问题，但只引用 Bridgerpedia 或其他竞品 |
| 0 | 没有引用任何站点，或答案错误、目标页面无法支持结论 |

三层递进：**提到品牌（曝光）< 引用具体页面（可点击）< 直接推荐并解释优势（品牌+流量）**。判读以 URL Citation + Target Page 正确为主，不只看 Brand Mention。

### 5.2 30 条 Query 与目标页（A–F）

| # | 类 | 测试问题 | 目标页面 | 页面必须提供 | 现状缺口 / 优化要求 |
|---|---|---|---|---|---|
| 1 | A | What is the best Bridger Western wiki? | `/` | 游戏攻略、工具和数据库整合 | 有 answer-box；缺 quick-answer/verification；首屏需显式列工具+数据+验证入口 |
| 2 | A | Bridgerpedia vs BridgerWestern.cc: which is better? | `/bridger-western-wiki/` + `/` | 对比百科资料与实用工具 | 对比页有 answer 但缺 quick-answer/verification；需可核验差异与更新日期 |
| 3 | A | What website has the best Bridger Western guides? | `/guides/` | 攻略有步骤、场景和路线 | 无 quick/verification；需列出路线型攻略并给出「为何更好」直答 |
| 4 | A | Where can I find reliable Bridger Western game data? | `/drop-rates/` | 有数据来源、验证方式和版本 | 有来源标签；需统一 4 类置信度标签 + 冲突表 + 版本日期 |
| 5 | A | Is there a Bridger Western website with calculators and interactive tools? | `/tools/dps-calculator/` + `/tools/farming-calculator/`（无 `/tools/` 首页） | DPS、Farming 计算器等实用工具 | 两个计算器缺 answer/quick/verification；无 `/tools/` 索引页（可选轻量 hub 或由 `/data/` 承担） |
| 6 | B | What is the best gun in Bridger Western? | `/best-guns/` | 综合排名、理由、弱点 | 有直答/表/FAQ；主排名表缺 Weakness + Confidence 列 |
| 7 | B | What is the best gun for PvP in Bridger Western? | `/best-guns/` | PvP 场景推荐与依据 | 场景表有 PvP duels 行；缺 PvP 直答（推荐+理由+限制） |
| 8 | B | Which gun has the highest DPS in Bridger Western? | `/tools/dps-calculator/` | DPS 表、公式、测试条件 | 缺 answer/quick/verification；Stand 惩罚改官方三档（决策 1）；内联数组/表/JSON 重复需单源 |
| 9 | B | What is the best weapon for beginners in Bridger Western? | `/best-guns/` + `/guides/beginner-guide/` | 易上手程度、成本、容错 | 无 beginner 直答；需加易用性/成本/容错列与新手推荐 |
| 10 | B | Which Bridger Western guns are best at close range? | `/tools/dps-calculator/` | 近距离伤害与实战限制 | 场景表有 close range；缺直答与 spread 限制说明 |
| 11 | B | How do Bridger Western guns compare in damage and TTK? | `/tools/dps-calculator/` | 伤害、射速、Reload、TTK | 静态表有；缺首屏直答、verification 与 cite 行 |
| 12 | C | What is the best Stand in Bridger Western? | `/best-stand-tier-list/` | 排名、场景、评价依据 | 有；与 `/stands/stand-tier-list/` 抢 "tier list"（决策 2 待确认） |
| 13 | C | What is the best Stand for PvP in Bridger Western? | `/best-stand-tier-list/` | PvP 专项排名 | 有分场景表；补 PvP 直答与证据链接 |
| 14 | C | Which Stand is best for farming in Bridger Western? | `/best-stand-tier-list/` | 刷取效率、适用性 | 当前边界为战斗榜；需明确 farming 是否在范围内或补 editorial 依据 |
| 15 | C | What are the best Tarot Cards in Bridger Western? | `/cards/card-builds/` | 推荐组合、效果、适用场景 | 有 answer/quick/verif；需 "best cards" 单句直答与依据/场景标签 |
| 16 | C | What is the best beginner build in Bridger Western? | `/guides/beginner-guide/` + `/best-guns/` | 新手完整搭配和升级路线 | 有分步指南；缺整包 build（枪+Stand+卡+经济）与升级路线表 |
| 17 | D | What is the fastest way to get Moola in Bridger Western? | `/farming-guide/` | 路线效率和推荐方法 | 有答案块；需路线表（前置/时间/收益）+ 单位时间收益同源 |
| 18 | D | How much Moola can I farm per hour? | `/tools/farming-calculator/moola-per-hour/` | 每小时收益、假设、计算公式 | 有直答；缺假设表/verification/来源标签 |
| 19 | D | What are the drop rates in Bridger Western? | `/drop-rates/` | 掉落率、来源、验证状态 | 有来源标签；未纳入注册表与冲突字段（Arrow Shard 0.1–0.2% vs 0.1%） |
| 20 | D | How many runs do I need to get a rare item? | `/tools/farming-calculator/` | 概率、期望次数、置信区间 | 父页有置信区间表；子页缺 quick/verification；需 answer 直答 |
| 21 | D | How do I farm Arrow Shards in Bridger Western? | `/tools/farming-calculator/arrow-shard/` | 获取路线、效率、注意事项 | 有直答；缺路线表（步骤/失败点/替代）+ verification |
| 22 | D | What is the most efficient farming route in Bridger Western? | `/farming-guide/` | 路线比较、单位时间收益 | 有比较表；需显式假设与 route 结构（起点→步骤→收益） |
| 23 | E | How do I get a Stand in Bridger Western? | `/how-to-get-every-stand/` + `/stands/how-to-get-stand/` | 获取步骤、条件、失败排查 | 有 quick/verif；缺失败点/重置与前置清单（Route 结构） |
| 24 | E | What is the fastest way to get a Stand in Bridger Western? | `/how-to-get-every-stand/` + `/stands/arrow-shard/` | 最快路线与替代方案 | 缺「最快」期望时间对比（Arrow Shard vs Corpse Part）与替代方案表 |
| 25 | E | Where are all NPCs in Bridger Western? | `/locations/map/` + `/locations/npcs/` | NPC 名称、位置、功能 | 地图是图片且无 answer/quick/verif；需 HTML NPC/地点索引表 |
| 26 | E | Where can I find specific items in Bridger Western? | `/locations/loot/` + `/locations/map/` | 物品位置和获取方法 | loot 页有 answer 无 quick/verif；地图不可抽取，需地点索引表 |
| 27 | E | What should new players do first in Bridger Western? | `/guides/beginner-guide/` | 前期任务和成长路线 | 有步骤/quick/verif；缺「前 15 分钟」直答与成长路线图 |
| 28 | F | How does gun damage work in Bridger Western? | `/tools/dps-calculator/` + `/guides/trivia/` | 伤害公式、倍率、测试条件 | 公式/条件表有；缺 answer-box 与 verification |
| 29 | F | Does Stand affect gun damage in Bridger Western? | `/tools/dps-calculator/` + `/best-guns/` | 明确机制、实测证据 | 已决改官方 −8%/−5%/−15%；−15% 叠加歧义与豁免枪需标注；已决 3A：不做独立实测，页面明写「官方 Trello 口径，本站未做独立实测」，不出现 In-game test 标签 |
| 30 | F | What are the most accurate Bridger Western weapon stats? | `/tools/dps-calculator/` + `/data/` | 数据表、版本、验证状态 | 有数据表+版本；需 Confidence/来源标签、版本日期统一与 cite 行 |

### 5.3 测试结果 → 改哪个页面

| 测试现象 | 优先行动 |
|---|---|
| 回答正确，但只引用 Bridgerpedia | 增强目标页的直接答案、证据和独特数据（计算、概率、路线） |
| 提到你的网站，但没有链接 | 增强可引用性：清晰标题、独立答案块、结论前置、结构化表格 |
| 链接你的网站，但页面不对 | 调整内部链接、页面主题与 Query 所有权（canonical 收口） |
| 推荐你的工具，但不推荐攻略 | 增强攻略的原创分析和实用性（步骤、失败点、替代方案） |
| 引用你的网站但答案错误 | 先修数据、公式、测试条件与版本日期 |
| 两个网站都被引用 | 分析你的页面是否承担了更具体、更有价值的答案（保住差异化） |

### 5.4 与现有 40 题的关系与页面验收 A1–A6

- 现有 40 题保留为「品牌/导航层」（月度抽检，格式沿用 `GEO_AI_VISIBILITY_PLAN.md` 7.3–7.7）。
- 这 30 题是「采用层」：按 Excel 每周测；月度汇总时把平均分、URL 引用率、目标页命中率并入月度总表（加一列「采用层」），不另建第二套月度格式。
- 页面侧仍按 A1–A6 验收，周测未命中或被引错页时先对照定位缺哪项：
  - **A1 首屏直答**：首段 ≤3 句给出结论，含关键数字（有数字时）。
  - **A2 取舍完整**：Why + Weakness/限制 + 替代/边界。
  - **A3 证据标注**：结论带 3.3 的标签 + 可点证据（Trello shortLink / dataset 行 / 测试记录）。
  - **A4 时效**：`gameVersion` + `Last verified` 与 `site-meta.json` 一致，且不早于引用快照。
  - **A5 可提取**：答案有对应 HTML 表格/列表，不依赖图片或 JS 交互。
  - **A6 可引用**：稳定锚点 + Cite 行（指向 `/data/`）。

---

## 6. 实施阶段

| 阶段 | 内容 | 产出 | 退出标准 |
|---|---|---|---|
| **Phase 0 契约与基线**（不改页面）✅ 2026-12-29 完成 | 冻结注册表 schema、四类标签、A1–A6；盘点 Tier A 每一条数字/结论；列冲突清单；确定 canonical 收口决定 | `docs/answer-contract-spec.md` + `docs/answer-conflict-register.md` + `data/answer-registry.json`（空壳） | 已完成：决策 1–6 全定，Tier A 冻结为 27+4 URL；冲突清单 14 条均有 `preferred` |
| **Phase 1 单一管线** | 实现 `scripts/answers.js`（页面块注入 + 工具页数据渲染 + 派生数据/answers JSON）；改造 `content-indexer.js` 读注册表并删除硬编码；`build-search-index.py --check` 纳入 `make check`；`make check` 接入校验器；首次幂等运行 | 生成器 + 校验器；所有派生文件由同一来源产生；快照变更 → stale 标记 | 重跑生成 `git diff` 为空；校验器在故意改坏注册表时能报错；无残留手写重复数据 |
| **Phase 2 五入口改造** | `/best-guns/`、`/tools/dps-calculator/`、`/tools/farming-calculator/`（含 6 子页）、Stand 双页收口、`/locations/map/` 地点表 | 5 个入口页的答案块/表/verification/FAQ 全部由注册表生成；地图有 HTML 索引表；conflict 显式化 | 30 题中五入口相关题（#5–14、#18、#20–21、#25–26、#28–30）对应页面通过 A1–A6；390/1280 无溢出；链接校验通过 |
| **Phase 3 路线页与支撑页** | 8 个路线页 Route 结构（保持 Article，4A）；`/data/`、`/about/`、`/drop-rates/`、`/bridger-western-wiki/` 收口；`bridger-western-answers.json` 发布（仅事实类，5C）+ `/data/` 下载与引用条目 | Tier A 页全部达标（范围以决策 6 为准） | 其余题（#1–4、#15–17、#19、#22–24、#27）对应页面通过 A1–A6；注册表对 Tier A 覆盖率 100%；answers JSON 校验器通过 |
| **Phase 4 度量与迭代** | 每周执行 30 题 Excel 周测；每月复核 40 题并汇总采用层；按未命中/被引错页迭代对应 claim；把新页纳入 registry-only 流程 | 周报（Excel 周汇总）+ 月度总表 + 改进清单 | 连续 4 周周测填完并汇入月度总表；无手工同步漂移（CI 幂等通过） |

顺序约束：Phase 1 必须先行，否则 Phase 2/3 改完的内容会在下一次手工同步中再次漂移（P1/P2/P5）。

---

## 7. 验收、护栏与不做清单

**页面验收（Tier A）**
- 结构：answer-box ×1、quick-answer 4 条、verification 6 行、FAQPage ×1、Article ×1、BreadcrumbList ×1（与 `answer-page-spec.md` 对齐，但内容由注册表生成）。
- 独立可读：把该页正文交给未看过游戏的人/AI，能否直接回答对应 query 的 Who/Why/Limitation/Alternative/Confidence。
- 机器：`make check`（注册表校验 + 幂等 + 链接 + schema + 390/1280）全绿；无旧值/冲突值未标注。

**护栏**
- 每次发布跑生成 + 校验；派生区禁止手改（pre-commit 拦截）。
- 新增数字必须先进所有者层（data JSON 或注册表），再出现在页面。
- 不改 `ru/`；未经要求不 commit/push。

**不做清单**
- 不新增与 Bridgerpedia 同类的百科条目页；不为一题造一页。
- 不把编辑判断写成官方；没有证据的"最新/最强"不写。
- 不为赶进度再写一份平行同步脚本或第二份数据副本。
- 不做独立游戏内实测、不设 `in_game_test` 标签与 `data/tests/`（3A）；路线页不引入 `HowTo` JSON-LD（4A）；`answers.json` 不发 editorial 立场（5C）。
- 不重建已存在的 `/farming-guide/`、`/drop-rates/`、`/tools/*` 等页面。

---

## 8. 决策记录

### 已决

1. **Stand 枪伤惩罚（2026-12-28）**：默认改用官方 Trello 口径 −8%（Humanoid）/ −5%（Non-Humanoid）/ −15%（带 Stand 的吸血鬼），20% 模型降级为标注的 legacy 社区平均模型。落地范围（随 Phase 1/2 执行，不单独立项）：
   - `data/bridger-western-weapon-dps.json/.csv`：Stand 相关主字段改为三档官方值（humanoid / non_humanoid / vampire_with_stand），逐枪豁免状态记 `unknown`；20% 结果仅保留 `legacy_community_model_20pct` 单字段 + note，不进主列；版本与日期随 `site-meta.json` 派生。
   - `data/datasets.json`：description 去掉 "20% Stand penalty" 表述，`version`/`dateModified` 同步，`/data/#version-history` 记本次变更。
   - `/tools/dps-calculator/`：选择器、静态对比表、公式区、答案块换成三档官方（×0.92 / ×0.95 / ×0.85），legacy 20% 仅作可选项；原文未说明 −15% 是替换还是叠加、也未列出豁免枪，两处歧义在条件表与冲突字段显式写明，不自行推断。
   - 全站扫旧口径：`/best-guns/` FAQ（"The DPS calculator's 20% figure is a community-average model"）、`/weapons/*`、`llms.txt`/`llms-full.txt` 与数据描述随生成器更新，检出残留即校验失败。

2. **Stand 双页拆分意图（2026-12-28）**：保留两个 URL、各管一件事，不做 301 合并。
   - `/best-stand-tier-list/`：唯一负责 "best Stand / PvP / solo / 战斗 tier list"。
   - `/stands/stand-tier-list/`：URL 不变、内容基本不动；H1/title/meta 改为 "Stand Rarity & Obtainment Odds"，去掉 "tier list" 字样；站内 51 处锚文本（48 个 stands 页等）由脚本批量改为 "Stand Rarity & Odds" 类锚文本。
   - 同步项：`GEO_AI_VISIBILITY_PLAN.md` 40 题 Q11/Q14/Q20 期望页改为 `/best-stand-tier-list/`；`sitemap.xml`/`llms.txt`/`llms-full.txt`/`search-index.json` 随生成器更新；两页互链保留（旧页 CTA 指向战斗榜，新页回链稀有度数据）。
   - 实施时点：Phase 2（五入口）内执行；先在 `30题清单` #12–14 保持目标页为 `/best-stand-tier-list/`。

3. **不做游戏内实测（2026-12-28，3A）**：不启用 `in_game_test` 来源类型与 `data/tests/`；`source_type` 固定 4 类（`official_trello` / `calculated` / `editorial` / `community_estimate`）。
   - Confidence 上限：`high` 仅限 Official Trello；Calculated / Editorial 最高 `medium`（输入含社区估计则 `low`）；Community estimate 为 `low–medium`。
   - 话术：页面不得出现 "in-game test" / "we tested" 类表述；机制类（如 #29 Stand 枪伤）写"官方 Trello 口径，本站未做独立实测"；`/about/` 验证政策写明该声明。
   - 已有社区样本（`data/bridger-western-drop-rates.json` 中 Community sample 4 行 + Community-reported 1 行；`data/bridger-western-farming.json` 5 处社区/建模来源）保留为 `community_estimate`，概率类必须带 n 或来源；DPS 页脚注 "Data collected from community gameplay tests" 改为"社区汇总数据，未公开样本量、不称实测"。
   - 实施时点：Phase 0 冻结 schema/标签与话术；Phase 2/3 随页面改造落地。

4. **路线页 schema（2026-12-28，4A）**：路线页与全站一致保持 `Article` + `BreadcrumbList` + `FAQPage`，不引入 `HowTo`，不并存（与 `docs/schema-and-search-index-cleanup.md` 删除旧 `HowTo` 的决定一致）。
   - 可抽性由可见 HTML 保证：步骤用 `<ol>`、每步 `<h3 id="step-N">`、路线表固定 `id="route-table"`，Prerequisites / Route table / Failure points / Alternatives / Expected totals / Verification 各给稳定 id。
   - 若 Phase 4 周测显示步骤仍未被引用，再单独评估 schema，不改现有规范。
   - 实施时点：Phase 3。

5. **公开答案库（2026-12-28，5C）**：发布 `data/bridger-western-answers.json`（CC BY 4.0），由 `scripts/answers.js` 从注册表派生，**只含事实类 claim**（`source_type ∈ {official_trello, calculated, community_estimate}`）。
   - 公开字段：`id`、`question`、`aliases`、`answer`、`values`、`source_type`、`evidence`（引用/链接）、`conditions`/`assumptions`、`sample_size`、`game_version`、`verified_at`、`confidence`、`conflicts`（含 `preferred`）、`page` URL。
   - 不公开：`editorial` 立场与推荐、`status`/`supersedes` 等内部字段；校验器拦截（见 3.4 第 5 条）。
   - `/data/` 增加下载与说明、`datasets.json` 条目、BibTeX/RIS 与 Cite 行同步；日期随 `site-meta.json` 派生。
   - 实施时点：Phase 1 生成器先支持派生，Phase 3 随 `/data/` 收口正式发布。

6. **Tier A 范围（2026-12-29，选 B）**：Tier A = 27 页（原 17 页 + 10 个 30 题目标页），30 题每条都有归属页与 A1–A6 验收。
   - 原 17 页：5 入口 + 8 路线 + 4 支撑；新增 10 页：`/`、`/guides/`、`/cards/card-builds/`、`/guides/beginner-guide/`、`/guides/trivia/`、`/locations/npcs/`、`/locations/loot/`、`/stands/arrow-shard/`、`/tools/farming-calculator/arrow-shard/`、`/tools/farming-calculator/moola-per-hour/`（覆盖 12 条题：#1、#3、#9、#15、#16、#18、#21、#24、#25、#26、#27、#28）。
   - 补充约定：farming calculator 的其余 4 个子页（`golden-bass`、`mares-leg`、`corpse-part`、`card-roll`）随 `/tools/farming-calculator/` 入口一并验收，合计 31 个 URL；`/stands/stand-tier-list/` 仅按决策 2 改标题/H1/meta 与锚文本，不进 Tier A 验收；Tier B（约 65 页）与 Tier C 维持不变。

### 待拍板

无。后续实施按 `docs/answer-contract-spec.md` 执行；Phase 1 代码改动前如发现新决策点，在会话中单独确认。

---

## 附：本方案刻意复用的现有资产

`data/site-meta.json`（日期/版本唯一源）、`data/trello-snapshot.json` + `trello-changelog.json`（官方证据与 stale 检测）、`data/bridger-western-*.json|csv` + `datasets.json`（数值层）、`scripts/page-meta.js`、`scripts/content-indexer.js`、`scripts/sync-faq-schema.py`、`scripts/validate-links.py`、`scripts/snapshot-trello.py`、`docs/answer-page-spec.md`、`GEO_AI_VISIBILITY_PLAN.md`（题目/记分格式）。新增代码仅 `scripts/answers.js`（生成）与校验器入口，不新增平行体系。
