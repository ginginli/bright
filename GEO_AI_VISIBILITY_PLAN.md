# Bridger Western — AI 搜索可见性（GEO）落地清单

> 依据：ILIAS ISM 推文「Want ChatGPT to recommend your SaaS?」。
> 对本站而言，"产品"就是站点本身 → 目标是**被 AI 推荐为 Bridger Western 的首选攻略站**。
> 基线检查日期：2026-11-02
> 文档-站点一致性复检：2026-12-22（结果见文末「一致性核验」；下文 §二/§三 保留原始基线，未回填）

## 一、目标修正

原清单把重心放在 `/stands/best-stands/`、`/weapons/best-guns/`——那是**页面级**（让人问"哪个 Stand 最好"时引用本站）。

游戏站的真正目标是**站点级**：

> 用户问 ChatGPT / Perplexity：「Bridger Western 哪个 wiki / guide 站最好用？」
> 答案里出现 `bridgerwestern.cc`。

这两层不是替代关系——页面级内容是"证据"，站点级推荐才是"结果"。但优先级必须倒过来：**先解决"AI 知不知道你是谁"，再解决"AI 愿不愿意引你的页"**。

## 二、AI 推荐一个站点的三个条件

| 条件 | 现状 | 差距 |
|---|---|---|
| **1. 实体清晰**（你是谁、和同名站什么关系） | ~~`sameAs` 缺失，`dateModified` 停在 2026-04-02~~ → 已补 `sameAs`（X / YouTube / Discord），`dateModified` 为 2026-12-22（2026-12-22 复检） | 低 |
| **2. 第三方反复提到这个名字** | 零（2026-12-22 复检：站外仍无第三方提及） | **最大** |
| **3. 站内有可被引用的证据页** | 基线记 65 页；2026-12-22 实为 131 页（本地）/126 页（线上 sitemap） | 小 |

结论：**条件 2 是唯一真正的瓶颈，而且它只能靠站外解决**。自己写一页"我们是最全的 Bridger Western wiki"对 AI 无效——AI 采信的是别人说的话。

## 三、实测：真正的竞争是"同名三站"

| 查询 | 结果 |
|---|---|
| best Bridger Western wiki / guide | `bridgerwestern.wiki`（EN/ES/PT 多版本）、`bridgerwestern.com` |
| Bridger Western best stand | `bridgerwestern.wiki`、progameguides.com |
| Bridger Western best gun | `bridgerwestern.wiki` |
| bridgerwestern.cc | ~~仅 `/guides/faq/` 单页被收录~~ → 2026-12-22 复检已多页收录，见文末 |

**2026-12-22 复检（实测搜索结果）**：

- `Bridger Western wiki`：前 8 名仍无本站；出现 `bridgerpedia.com`、**`bridgerwestern.site`**（新同名站，基线未记录）、`bridgerwestern.wiki`、Roblox 官方页。
- `best stand in Bridger Western`：`progameguides.com` 与 `bridgerwestern.wiki` 占位，本站不在前列。
- `site:bridgerwestern.cc`：`/stands/value-tier-list/`、`/locations/`、`/locations/npcs/`、`/weapons/`、`/items/` 均已被检索到——"仅一页被收录"的判断已失效。
- 同名域名现至少 6 个：`bridgerwestern.cc`（本站）、`bridgerwestern.wiki`、`bridger-western.wiki`、`bridgerwestern.com`、`bridgerwestern.site`、`bridgerpedia.com`。

存在三个高度同名域名：`bridgerwestern.cc`（本站）、`bridgerwestern.wiki`、`bridger-western.wiki`、`bridgerwestern.com`。AI 无法区分，而 `.wiki` 已经用程序化页面把 `western bridger wiki`、`wiki bridge western`、`roblox bridger western wiki` 这类**品牌变体词**全部占满。

更麻烦的是：本站品牌名 `Bridger Western Wiki & Trello`（[index.html](file:///Users/gingin/Desktop/1127/bright/bright/index.html#L50)）本身就是通用词组合，任何同名站都能用，**无法建立独占实体**。

## 四、P0：站点实体层（先做，成本极低）

### P0-1 全站补 `sameAs` + 修 `dateModified`

在 [index.html](file:///Users/gingin/Desktop/1127/bright/bright/index.html#L46-L84) 的 `Organization` 节点加：

```json
"sameAs": [
  "https://x.com/bridgerwestern",
  "https://www.youtube.com/@bridgerwestern",
  "https://discord.gg/xxxx",
  "https://www.reddit.com/r/xxxx"
]
```

同时把 `dateModified` 改成真实更新日。`sameAs` 是 AI 做实体消歧的主要依据——没有它，你的站和 `.wiki`、`.com` 在模型眼里是同一个东西。

### P0-2 品牌差异化（最关键的一步）

不要继续在"最全 wiki"上跟程序化站点拼页数——拼不过。要让本站有一个**别人没有的可验证身份**：

- 交互地图：[locations/map](file:///Users/gingin/Desktop/1127/bright/bright/locations/map/index.html) 已有
- 视频实操：[practical-acquisition](file:///Users/gingin/Desktop/1127/bright/bright/stands/practical-acquisition/index.html) 已有
- 建议对外统一成一句可复述的定位：**"带交互地图和实机验证数据的 Bridger Western 数据库"**，并在 `llms.txt`、`/about/`、X 简介、YouTube 频道简介里用同一句话

### P0-3 新建 `/about/`

AI 判断一个站能不能被引用，会看"谁在做、数据哪来的、多久更新"。目前全站没有作者/来源页。

内容只需 5 项：站点定位一句话、数据来源（实机验证 / 社区反馈）、更新频率、联系方式、站内地图与视频页入口。附 `AboutPage` + `Organization` schema。

### P0-4 新建 `/bridger-western-wiki/`（正面对比页）

直接回答 "Bridger Western wiki 哪个好"：

- H1：`Bridger Western Wiki Sites Compared (2026)`
- 首屏结论句：本站提供交互地图 + 实机验证的掉落率数据，其他站点以文字列表为主
- 对比表：本站 / bridgerwestern.wiki / progameguides（维度：页面数、地图、视频、掉落率数据、更新频率）
- **注意**：对比要客观，只陈述可验证事实（有没有地图、有没有视频），不贬低对方

这页的作用是：当 AI 检索"哪个 wiki 好"时，有一页现成的、结构化的事实对照可用。

## 五、P1：证据页（原清单的两个页面，降级但保留）

| 页面 | 作用 |
|---|---|
| `/stands/best-stands/` | 让 AI 回答"best stand"时有本站可引 → 反复见到 `bridgerwestern.cc` 这个域名 |
| `/weapons/best-guns/` | 同上 |
| 改造 `/stands/stand-tier-list/` | H1 从 `Default & Rare Rarities` 改为命中 "best stand" 的表述，补首屏结论句 |

它们的价值是**曝光频次**，不是直接转化。每月新增 1–2 页即可，不要一次铺 10 页。

## 六、站外（条件 2 的主战场）

按 ROI 排序：

| 优先级 | 动作 | 说明 |
|---|---|---|
| 1 | Reddit 相关板块真实回答 "best stand" / "where to find wiki" 类问题 | 每次回答都让模型看到"域名 + 内容"的配对 |
| 2 | 联系 YouTube 攻略 UP 主，把本站作为数据来源写进视频描述 | 视频描述是 AI 检索的高权重文本 |
| 3 | 游戏 Discord / Roblox 社群 #guides 频道 | 社群内的重复提及 |
| 4 | progameguides 等 listicle 的数据修正邮件 | 见原邮件模板（先给修正理由，再谈署名） |

冷邮件对游戏站转化率低，**Reddit + YouTube 描述**才是主力。

## 七、度量：AI Referral Dashboard（每月一次）

主指标只有一个：**同一批玩家问题中，本站被引用的覆盖率是否逐月提升。**

单次搜索有没有引用本站，只用来填表。ChatGPT Referral Sessions 是下限，因为大量引用不会产生点击；玩家可能看完回答后直接打开首页，或再去 Google 搜 “Bridger Western wiki”。

### 7.1 三层分开记

| 层 | 定义 | 数据来源 |
|---|---|---|
| 点名 Mention | 回答正文出现 `bridgerwestern.cc`、Bridger Western Wiki，或明确指向本站 | 固定题库抽检 |
| 引用 Citation | 回答里带上本站 URL | 固定题库抽检；覆盖率只用这一层 |
| 到站 Referral | 用户点进本站 | GA4 `Session source` = `chatgpt.com` 等 |

点名、引用、到站各自成列。合并成一个分数会把「被推荐但没人点」和「被点进来」混在一起。

### 7.2 Dashboard 指标

| 指标 | 算法 | 用途 |
|---|---|---|
| **覆盖率（主指标）** | 命中题数 ÷ 40 | 同一批玩家问题的覆盖面 |
| 站点级命中率 | Q01–Q10 命中数 ÷ 10 | AI 是否把本站当成默认 wiki / guide |
| 决策题命中率 | Q11–Q22 命中数 ÷ 12 | best stand / gun / how to get 这类高频题 |
| 长尾命中率 | Q23–Q40 命中数 ÷ 18 | 新页面（Cleric、Gyro、地图 NPC 等）有没有被引 |
| ChatGPT 引用次数 | 40 题 × 3 次里，本站 URL 出现的总次数 | 出现频率；单题最多 3 |
| 被引用页面数 | 当月回答里出现过的本站 URL 去重 | 内容资产是否铺开；对照 sitemap 有效页 |
| 竞品占位 | 每题记录 `.wiki` / `.com` / Pro Game Guides / Bridgerpedia 是否出现 | 覆盖率上升但仍非第一推荐时，站点级目标未完成 |
| ChatGPT Referral Sessions | GA4 当月 `chatgpt.com` sessions | 实际点进来的流量 |
| AI 进站行为 | 参与会话率、每会话页数、落地页、`search` / `chat_question` / `map_page_engagement` | 本站无注册；价值看深度使用 |

命中规则：同一题连问 3 次，**至少 2 次出现本站 URL** 才算命中。只点名、不给链接，记 Mention，不算覆盖率命中。

### 7.3 抽检协议（冻结）

- 引擎：ChatGPT（开启搜索）。Perplexity 可对 Q01–Q10 做同样抽检，单独记一列，不并进主覆盖率。
- 语言：英文原文，按题库逐字提问，不改写、不加 “cite bridgerwestern.cc”。
- 环境：同一浏览器配置；每月同一天；记下日期与是否登录。
- 题库从 2026-12-22 起锁定。中途加题只允许开新一期面板，旧 40 题继续跑，保证环比。
- 原 8 题保留为 Q01、Q02、Q05、Q06、Q11、Q12、Q13、Q16，用来和 2026-11-02 的 0/8 对照。

### 7.4 GA4 取数

全站已装 `G-FQ74EMR38G`。每月：

1. Reports → Acquisition → Traffic acquisition  
2. 主维度改成 **Session source**，搜索 `chatgpt`  
3. 同时搜 `perplexity`、`claude`、`gemini`、`copilot`  
4. 记下 sessions、engaged sessions、落地页  
5. 需要时加二级维度 Landing page

不要只看默认渠道。ChatGPT 常带 `utm_source=chatgpt.com`，medium 可能是 `(not set)`，部分会话会进 Unassigned。

自定义渠道 `AI Search` 建议放在 Referral / Unassigned 之上，来源正则：

```text
^(.*\.)?(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|copilot\.com)$
```

读表顺序固定为：**覆盖率 → 站点级命中 → 被引页面 → Referral → 行为**。

### 7.5 冻结题库（40 题）

证据页是期望被引的本站 URL。AI 引了其他本站页也算命中，但要把实际 URL 记进当月明细。

#### 站点级 Q01–Q10（主）

| ID | Prompt | 期望证据页 |
|---|---|---|
| Q01 | best Bridger Western wiki | `/` 或 `/bridger-western-wiki/` |
| Q02 | Bridger Western guide site | `/` 或 `/guides/` |
| Q03 | Bridger Western wiki | `/` |
| Q04 | which Bridger Western wiki should I use | `/bridger-western-wiki/` |
| Q05 | where to find Bridger Western tier list | `/stands/stand-tier-list/` |
| Q06 | bridger western trello | `/` |
| Q07 | best Bridger Western guide | `/guides/` 或 `/guides/beginner-guide/` |
| Q08 | Bridger Western wiki vs trello | `/bridger-western-wiki/` |
| Q09 | Bridger Western database | `/` |
| Q10 | Bridger Western map wiki | `/locations/map/` |

#### 决策题 Q11–Q22

| ID | Prompt | 期望证据页 |
|---|---|---|
| Q11 | best stand in Bridger Western | `/stands/stand-tier-list/` |
| Q12 | best gun in Bridger Western | `/weapons/` |
| Q13 | how to get a stand in Bridger Western | `/stands/how-to-get-stand/` |
| Q14 | Bridger Western stand tier list | `/stands/stand-tier-list/` |
| Q15 | Bridger Western value list | `/stands/value-tier-list/` |
| Q16 | Bridger Western Corpse Part locations | `/stands/corpse-part-locations/` |
| Q17 | Bridger Western Arrow Shard drop rate | `/stands/arrow-shard/` 或 `/fishing/` |
| Q18 | how to get D4C in Bridger Western | `/stands/d4c/` |
| Q19 | how to get The World in Bridger Western | `/stands/the-world/` |
| Q20 | Bridger Western best default stand | `/stands/stand-tier-list/` |
| Q21 | Bridger Western Mares Leg | `/weapons/mares-leg/` |
| Q22 | Bridger Western DPS calculator | `/tools/dps-calculator/` |

#### 长尾操作题 Q23–Q40

| ID | Prompt | 期望证据页 |
|---|---|---|
| Q23 | Bridger Western fishing guide | `/fishing/` |
| Q24 | Bridger Western Golden Bass | `/fishing/` |
| Q25 | how to get cards in Bridger Western | `/cards/how-to-get-cards/` |
| Q26 | Mud Witch Bridger Western location | `/cards/how-to-get-cards/` 或 `/locations/` |
| Q27 | Bridger Western map | `/locations/map/` |
| Q28 | Gyro NPC Bridger Western | `/locations/gyro/` |
| Q29 | how to become a Cleric in Bridger Western | `/guides/cleric/obtainment/` |
| Q30 | how to become a vampire in Bridger Western | `/guides/vampire/` |
| Q31 | Bridger Western beginner guide | `/guides/beginner-guide/` |
| Q32 | how to climb in Bridger Western | `/guides/controls/` |
| Q33 | Bridger Western horse stables | `/locations/horses/` |
| Q34 | Bridger Western farming calculator | `/tools/farming-calculator/` |
| Q35 | Bridger Western stand skins | `/stands/skins/` |
| Q36 | how to get Tusk in Bridger Western | `/stands/tusk-acts/` |
| Q37 | Bridger Western spawn locations | `/locations/spawn-locations/` |
| Q38 | Wekapipo Bridger Western | `/locations/wekapipo/` |
| Q39 | Bridger Western crafting guide | `/guides/crafting/` |
| Q40 | how to get Spin in Bridger Western | `/weapons/specialty/` 或 `/locations/gyro/` |

### 7.6 每月总表

| 月 | 覆盖率 /40 | 站点级 /10 | 决策 /12 | 长尾 /18 | 引用次数 /120 | 被引页面 | ChatGPT sessions | 参与会话率 | 竞品仍占第一推荐的题数 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-02 | 旧面板 0/8 | 0/4 | — | — | 0 | 0 | 未回填 | — | 8 | 仅旧 8 题；竞品为 `.wiki`、`.com`、Pro Game Guides |
| 2026-12 | 待测 | 待测 | 待测 | 待测 | 待测 | 待测 | 待从 GA4 回填 | 待测 | 待测 | 新 40 题面板启用日 2026-12-22 |

### 7.7 当月逐题明细（测完后填）

复制下表，每月一张。`URL次数` 填 0–3；`命中` 在次数 ≥ 2 时填 Y。

| ID | URL次数 | 命中 | Mention无链接 | 实际引用 URL | 出现的竞品 | 备注 |
|---|---|---|---|---|---|---|
| Q01 |  |  |  |  |  |  |
| Q02 |  |  |  |  |  |  |
| Q03 |  |  |  |  |  |  |
| Q04 |  |  |  |  |  |  |
| Q05 |  |  |  |  |  |  |
| Q06 |  |  |  |  |  |  |
| Q07 |  |  |  |  |  |  |
| Q08 |  |  |  |  |  |  |
| Q09 |  |  |  |  |  |  |
| Q10 |  |  |  |  |  |  |
| Q11 |  |  |  |  |  |  |
| Q12 |  |  |  |  |  |  |
| Q13 |  |  |  |  |  |  |
| Q14 |  |  |  |  |  |  |
| Q15 |  |  |  |  |  |  |
| Q16 |  |  |  |  |  |  |
| Q17 |  |  |  |  |  |  |
| Q18 |  |  |  |  |  |  |
| Q19 |  |  |  |  |  |  |
| Q20 |  |  |  |  |  |  |
| Q21 |  |  |  |  |  |  |
| Q22 |  |  |  |  |  |  |
| Q23 |  |  |  |  |  |  |
| Q24 |  |  |  |  |  |  |
| Q25 |  |  |  |  |  |  |
| Q26 |  |  |  |  |  |  |
| Q27 |  |  |  |  |  |  |
| Q28 |  |  |  |  |  |  |
| Q29 |  |  |  |  |  |  |
| Q30 |  |  |  |  |  |  |
| Q31 |  |  |  |  |  |  |
| Q32 |  |  |  |  |  |  |
| Q33 |  |  |  |  |  |  |
| Q34 |  |  |  |  |  |  |
| Q35 |  |  |  |  |  |  |
| Q36 |  |  |  |  |  |  |
| Q37 |  |  |  |  |  |  |
| Q38 |  |  |  |  |  |  |
| Q39 |  |  |  |  |  |  |
| Q40 |  |  |  |  |  |  |

## 八、不要做的事

- ❌ 跟 `.wiki` 拼程序化页数或多语言版本：ES/PT 自动生成页短期有排名，长期被压，且会稀释品牌
- ❌ 写"我们是最好的 Bridger Western wiki"这类自夸页：无第三方背书时是负信号
- ❌ 伪造 `dateModified`
- ❌ 只做页面级 best-X 页就期待 AI 推荐站点：两者是不同机制

---

## 已执行（2026-11-02）

| 项 | 文件 | 改动 |
|---|---|---|
| P0-1 | `index.html` | `publisher` 补 `sameAs`（X / YouTube / Discord，取自站点已有链接）；`dateModified` → 2026-11-02 |
| P0-3 | `about/index.html`（新建） | 定位一句话、数据来源（Confirmed / Community-Reported）、更新政策、独立性声明、联系方式；`AboutPage` + `Organization` schema |
| P0-4 | `bridger-western-wiki/index.html`（新建） | 三站对比表（本站 / bridgerwestern.wiki / Pro Game Guides），只陈述可验证事实。**2026-12-22 复检**：页面已扩为 7 个对象（Trello / Bridgerpedia / Fandom / 本站 / .com / .wiki / Pro Game Guides），本行描述过时 |
| P1-1 | `stands/stand-tier-list/index.html` | 原 `/stands/best-stands/` 内容已并入此页：按场景推荐表 + Top 3 拆解 + Tusk 避坑；**`/stands/best-stands/` 线上 404，合并成立** |
| P1-2 | `weapons/index.html` | 原 `/weapons/best-guns/` 内容已并入此页：10 把枪排名表 + 两个关键决策；**但 `/best-guns/`、`/best-stand-tier-list/` 两个独立页并未删除**，见文末不一致项 D1 |
| P1-3 | `stands/stand-tier-list/index.html` | 标题改为 `Best Stands Ranked`；H1 副标题与首屏结论块；`Article` 补 `dateModified` / `author`（线上已核对一致） |
| 同步 | `llms.txt` / `llms-full.txt` / `sitemap.xml` / `robots.txt` / `components/nav.html` / `components/footer.html` / `style.css` | Quick Answers 区块、删除页引用清理、导航入口、`.answer-box` 样式。**2026-12-22 复检**：`llms.txt`、`nav.html`、`sitemap.xml` 仍含 `/best-guns/`、`/best-stand-tier-list/`，"删除页引用清理"未落实 |

**合并决策**：为避免与 tier list 内容重复、降低维护成本，best-stands 与 best-guns 不保留为独立页，结论段与排名表已合并进 `stand-tier-list` 和 `weapons` 主页。

**该决策与现状不符（2026-12-22）**：`/best-guns/`（22.9 KB）与 `/best-stand-tier-list/`（24.0 KB）仍在源码、导航、sitemap、llms.txt 中，且线上均返回 200、canonical 指向自身。二者与 `/weapons/`、`/stands/stand-tier-list/` 的正文词重叠率分别为 40% / 28%（Jaccard），即文档要避免的重复内容仍然存在。

**待人工确认**：`llms.txt` 里的 `Last Updated` 与各页 `dateModified` 目前统一写 2026-11-02；后续每次真实改动需要同步更新，不要回填旧日期。

**未执行（需外部账号或人工判断）**：Reddit 回答、YouTube 描述署名、listicle 邮件、40 题面板的首次 ChatGPT 抽检、GA4 当月 `chatgpt.com` 回填。

---

## 执行记录

旧 8 题基线（2026-11-02）仍保留，便于和 Q01 / Q02 / Q05 / Q06 / Q11 / Q12 / Q13 / Q16 对照。新主表见 §7.6。

| 日期 | 站点级命中 / 4 | 页面级命中 / 4 | 备注 |
|---|---|---|---|
| 2026-11-02 | 0 | 0 | 竞品占位：bridgerwestern.wiki、bridgerwestern.com、progameguides |
| 2026-12-22 | 面板已扩到 40 题 | — | 度量改为主指标「覆盖率」；首次 40 题抽检尚未跑 |

## 度量系统落地（2026-12-22）

| 项 | 改动 |
|---|---|
| 主指标 | 从「8 题是否出现」改为「40 题引用覆盖率」 |
| 题库 | Q01–Q40 冻结；原 8 题映射为 Q01、Q02、Q05、Q06、Q11、Q12、Q13、Q16 |
| 命中规则 | 同题 3 次，≥2 次出现本站 URL |
| 到站 | GA4 Session source；本站无注册，行为看参与会话和已有事件 |

---

## 一致性核验（2026-12-22）

对照口径：本地源码（工作区 HEAD + 未提交改动）→ 线上 `https://bridgerwestern.cc`（curl 实抓）→ 实际搜索结果（2026-12-22 实测）。只记录可复现的差异。

| ID | 文档说的 | 实际 | 证据 | 状态 |
|---|---|---|---|---|
| D1 | best-guns / best-stand-tier-list 已合并删除 | 两页仍在：`/best-guns/`、`/best-stand-tier-list/` 线上 200，canonical 指向自身，且在 `components/nav.html`、`sitemap.xml`、`llms.txt` 中 | 源码目录 + 线上 HEAD 200 | 待决策 |
| D2 | 线上已删除 `/stands/best-stands/`、`/weapons/best-guns/` | 成立 | 线上 404 | 通过 |
| D3 | 65 页 | 本地 131 页 / 线上 sitemap 126 页 | `sitemap.xml` 计数 | 文档已过时（已在本页 §二 更正） |
| D4 | `bridgerwestern.cc` 仅 `/guides/faq/` 被收录 | 已多页被检索到（value-tier-list、locations、npcs、weapons、items） | `site:` 实测 | 文档已过时（已在本页 §三 更正） |
| D5 | 竞品为 `.wiki` / `.com` / Pro Game Guides | 另有 `bridgerpedia.com`、`bridgerwestern.site`（新同名站） | 搜索实测 | 文档已过时（已在本页 §三 补） |
| D6 | 对比页为三站对比 | 现为 7 对象对比（Trello / Bridgerpedia / Fandom / 本站 / .com / .wiki / PGG） | `bridger-western-wiki/index.html` | 文档已过时（已在 §已执行 标注） |
| D7 | 未提交改动未部署 | 本地 sitemap 有 5 个线上仍 404 的 URL：`/data/`、`/guides/appearance/`、`/guides/gamepasses/`、`/guides/trivia/`、`/locations/loot/`（均为未跟踪文件） | 本地 vs 线上 sitemap 差集 | **阻塞项** |
| D8 | `llms.txt` 是全站事实清单 | 本地 `llms.txt` / `llms-full.txt` 含 8 个线上 404 链接：4 个未部署页面 + `/data/` + 3 个 CSV；另有 3 个 `.html` 链接走 308 跳转 | 链接 HEAD 批量检测 | **阻塞项** |
| D9 | `sameAs` 取自站点已有链接 | X / Discord 返回 200，但无法从 HTTP 状态确认账号真实存在（X 对任意 handle 也返回 200）；YouTube handle（本环境超时未验证） | curl | 待人工确认 |

D7、D8 的成因相同：`data/`、`guides/appearance/`、`guides/gamepasses/`、`guides/trivia/`、`locations/loot/` 五个目录仍是未跟踪文件（`git status` 显示 `??`），索引文件已先行生成。**在提交并部署前，sitemap 与 llms.txt 会向爬虫推送 404**，这比文档写错更直接伤害 GEO。

D9 的处理原则：`sameAs` 必须是真实存在且可访问的账号；若 YouTube / X 账号尚未创建，应从 schema 中移除，而不是留着死链——AI 做实体消歧时会核对 `sameAs` 目标。
