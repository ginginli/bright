# 站外引用锚点包（2026-12-28）

目标：让 `bridger western wiki` 的引用面（AI Overview / AI 回答 / SERP 引用来源）里出现 `bridgerwestern.cc`。
考核指标是引用覆盖（见 `GEO_AI_VISIBILITY_PLAN.md` §七），不是 DR、不是外链数。
本轮只做 3 个锚点，不铺量。

## 0. 今日核实的引用面（2026-12-28，检索实测）

| 出现在 "bridger western wiki" 引用面的对象 | 状态（今日核对） |
|---|---|
| Pro Game Guides 的 `bridger-western-trello-wiki-and-discord-links` | 2026-04-17 更新后未再动。其 "Bridger Western Wiki Link" 指向 `bloxinformer.com/wikis/bridger-western/`（第三方聚合页，不是 wiki），FAQ 却写 "official Bridger Western Wiki ... by Blox Informer" |
| Pro Game Guides 的钓鱼页（2026-04-17） | 概率表仍是 81.7 / 16.25 / 2 / 0.1 的旧样本，未跟 11-21 Trello 改动 |
| Fandom `bridger-western-fan.fandom.com` | 首页 222 articles（12-22 查），最新内容编辑 2026-12-20 |
| Bridgerpedia | 349 articles / 388 URLs / 1,365 images（12-28 复核），核心页无 Article/FAQPage JSON-LD |
| bridgerwestern.wiki | 西/葡语页面 |
| Reddit | r/Roonby 的 link roundup 帖（2026-04-01，0 评论）；r/BridgerWestern 有新手提问帖（见锚点 B） |
| dev.to | 只有我们自己 2026-04-20 那篇（0 评论 / 0 反应），内容已过期（写的是 60+ pages、22 Stands） |

注意：`/bridger-western-wiki/` 是对比页（Wiki Sites Compared），不是 "bridger western wiki" 这个词的落地页（GSC 0 曝光、意图不符）。本轮落地页用首页和答案页。

## 1. 锚点 A — Pro Game Guides 更正邮件（站点引用，优先级最高）

- 目标页：`https://progameguides.com/roblox/bridger-western-trello-wiki-and-discord-links/`（Sudhanyo Chatterjee，Updated 2026-04-17）
  和 `https://progameguides.com/roblox/bridger-western-fishing-guide-all-fish-cooking/`（2026-04-17）
- 渠道：`contact@progameguides.com`（Contact Us 页写的 `contact (@) progameguides.com`），或页底表单 `https://progameguides.com/contact-us/`
- 锚文本与落地：
  - `Bridger Western Wiki` → `https://bridgerwestern.cc/`
  - `Bridger Western drop rates` → `https://bridgerwestern.cc/drop-rates/`
  - 附带引用 `https://bridgerwestern.cc/bridger-western-wiki/`（带日期的站点对比，正好印证 "official wiki" 的说法不成立）
- 为什么值：PGG 这一页就是 "bridger western wiki" 查询的主要引用对象，且它当前把 "wiki" 名额给了一个聚合页。改一个链接，等于把唯一的高权重空位换掉。
- 发送前 30 秒核对（PGG 有 Cloudflare，程序抓不到）：打开钓鱼页确认表里数字；若已更新，只保留第 1 点。

邮件草稿（主题：`Bridger Western pages: wiki link + fishing rarity rates (checked 28 Dec 2026)`）：

```
Hi PGG editorial,

Two factual updates for the Bridger Western pages, both checked on 28 December 2026:

1) "Bridger Western Trello, Wiki, and Discord Links"
- The "Bridger Western Wiki Link" goes to bloxinformer.com/wikis/bridger-western/, which is an
  aggregator landing page, not a wiki.
- The FAQ also says there is an "official" wiki "by Blox Informer". No official wiki exists; the
  active community wikis right now are:
    - Bridgerpedia (bridgerpedia.com): MediaWiki, 349 articles / 388 URLs (28 Dec check)
    - Bridger: WESTERN Wiki on Fandom: 222 articles listed on its homepage (22 Dec check)
    - Bridger Western Wiki & Trello (bridgerwestern.cc): 194 pages, world map, value list, DPS and
      farming calculators; every page carries a visible last-checked date
- Suggest listing those as community-run rather than "official". The Trello board
  (trello.com/b/ap00ZcZb) and the Discord invite in the same list are correct.

2) "Bridger Western Fishing Guide"
- The rarity table (Common 81.7% / Rare 16.25% / Epic 2% / Legendary 0.1%) is the older Alpha
  sample split. The official Trello Fishing Rod card (last active 1 Dec 2026) now lists
  Legendary 0.2% (0.4% with Bait in inventory), Epic 4%, Rare 32.5%, Common 63.3%; the Arrow
  Shards card lists 0.1-0.2%.
- Current figures with source labels and dates are collected here:
  https://bridgerwestern.cc/drop-rates/
  The wiki-by-wiki breakdown (including which sites still show the old split):
  https://bridgerwestern.cc/bridger-western-wiki/

I edit bridgerwestern.cc, an independent community wiki (not affiliated with BRIDGER INC. or
Roblox). Happy to send the Trello card links or screenshots if that helps.

Thanks,
[你的名字]
```

红线：只讲事实更正 + 给可核对的来源，不提 SEO/外链/交换链接。

## 2. 锚点 B — Reddit r/BridgerWestern 新手提问帖回答

- 主目标：`https://www.reddit.com/r/BridgerWestern/comments/1w6ipvp/could_anyone_help_me_understand_how_to_get_into/`
  （"I just started, the game looks good but I don't know how to get anything or do anything"）
- 备选：`https://www.reddit.com/r/BridgerWestern/comments/1tbl8d8/new_player_any_tips/`（"New player any tips?"）
- 投放前自检（本环境被 Reddit 拦，帖子的日期/是否锁帖/版规未能程序确认）：
  - 帖子 ≤ 30 天、未锁、评论数少，且版规不禁止社区链接；先回一条不带链接的干货也可以
  - 用有历史的账号，新号直接贴链会被自动删；同一天只贴 1 条
  - 必须自曝身份（"I help run that wiki"）
- 锚文本与落地：`step-by-step beginner guide` → `https://bridgerwestern.cc/guides/beginner-guide/`
  （只放 1 条链接；`/best-stand-tier-list/` 只在 OP 追问选 Stand 时再给）

评论草稿：

```
Welcome! Short version of how progression works:

1. Character creation locks your alignment and spawn. Outlaw gets 5 spawn choices (Red Corner is
   the popular pick); Inlaw gets Ridge B. County or Digsite.
2. First money maker: buy a Fishing Rod (150 Moola) + Bait (10 Moola) at Tackle Bait, fish at any
   water, sell the commons.
3. Get a horse from the stables in Main Town or Outlaw Camp (150 to ~1,500 Moola) so you stop
   walking everywhere.
4. Cards: the Mud Witch in the Swamp gives card rolls, plus free picks at Tier 2, Tier 3 and when
   you finish Tier 3 (350 EXP).
5. Stands: Corpse Parts spawn every 30s around the map, or use an Arrow Shard (0.1-0.2% from
   fishing; ~3% chance for a rare Stand from arrows).

There's a step-by-step starter guide with the numbers here:
https://bridgerwestern.cc/guides/beginner-guide/
(I help run that wiki, so biased - but each number cites the Trello card it came from.)
```

## 3. 锚点 C — dev.to 同类文章评论

- 主目标：`https://dev.to/statementdrop/tracking-a-roblox-rpg-with-a-community-wiki-46-heroes-7-codes-and-a-sources-policy-lpp`（2026-12-09，0 评论）—— 讲的是 "Sources & Data Policy"，与我们 `/bridger-western-wiki/` 的带日期对比页天然对口
- 备选：`https://dev.to/lovelettercreator/how-i-built-a-fast-ad-free-roblox-game-wiki-build-planner-with-astro-tailwind-css-v4-and-1ni7`（2026-12-07，0 评论，讲 llms.txt）
- 账号：我们 4 月那篇 dev.to（`lainey_700a31f913db2e8d89`）已存在；一并把旧文里的 "60+ pages / 22 Stands" 更新掉（它现在和站内事实不符）
- 锚文本与落地：`dated comparison of every active Bridger Western wiki` → `https://bridgerwestern.cc/bridger-western-wiki/`；`drop rates with source labels` → `https://bridgerwestern.cc/drop-rates/`

评论草稿：

```
Same problem, same conclusion - I work on a community wiki for Bridger Western (Roblox), and the
thing that changed the most for us was labelling every number by source instead of picking one
"right" number.

Your point about numbers going stale at different speeds is the whole game: official Trello cards,
a 20,000+ pull community sample, and site-tested figures currently disagree on fishing drop rates,
and some wiki/guide pages still list the pre-November split because their tables never say where
the numbers came from. We ended up keeping both columns side by side with dates
(https://bridgerwestern.cc/drop-rates/) and publishing a dated comparison of every active Bridger
Western wiki, including which claims each one sources
(https://bridgerwestern.cc/bridger-western-wiki/) so editors can check before copying.

Curious how your Sources & Data Policy handles official card vs community sample conflicts - show
both, or pick one and footnote?
```

备选（lovelettercreator 篇）草稿：

```
The llms.txt part caught my eye. We ship llms.txt + llms-full.txt on our Bridger Western wiki too,
and there's surprisingly little guidance on what belongs in them for game data. We ended up
including source labels and last-verified dates in llms-full.txt so answer engines quote the right
number instead of a stale one. Our dated source comparison (Bridgerpedia vs Trello vs Fandom vs
this site) is here if useful: https://bridgerwestern.cc/bridger-western-wiki/
```

## 4. 备选（本轮不做，列着备用）

- YouTube 攻略视频（评论容易被审/折叠，更现实的是请作者把来源写进简介）：
  - `https://www.youtube.com/watch?v=jynmU_w-lb8`（Bridger Western BEST Stand Tier List - King Crimson Rework vs TWAU META Guide 2026）
  - `https://www.youtube.com/watch?v=KkcI-YSXElI`（bridger: WESTERN Tier List (2026)... The BEST & WORST Stands）
  - `https://www.youtube.com/watch?v=X92V6fgl3eI`（BOR3D，102K views）、`iCsXyazz7cM`、`wBb3DiJ-S7s`、`sGdonXh1gl0`
  - 落地：`https://bridgerwestern.cc/best-stand-tier-list/`
  - 评论草稿：`Which Stands have you tested since the King Crimson rework? I keep a combat-only tier list at https://bridgerwestern.cc/best-stand-tier-list/ (Trello publishes moves and odds, not rankings; Stands with no published combat rank are marked pending instead of guessed). Would be down to compare notes for the next update.`
- 官方 Discord（`discord.gg/Bridger`）：在 #guides / 新手问题里回答时带 beginner guide 链接；或请管理加进服务器资源列表。
- r/Roonby 的 roundup 帖（2026-04-01，0 评论）：帖子老且像聚合号发的，价值低，不做。

## 5. 执行顺序与验收

1. 今天：发 PGG 邮件（锚点 A）；用现有账号做 dev.to 评论（锚点 C，最省事）；Reddit（锚点 B）在确认帖子活跃、账号可用后再发。
2. 24-72 小时：确认三处链接/评论在线（PGG 页面是否改、评论区是否被折叠、Reddit 评论是否被删）。
3. 7 / 14 / 28 天：
   - 手动抽检 `bridger western wiki`：Google AI Overview、ChatGPT、Perplexity 的引用来源里是否出现 `bridgerwestern.cc`（记到 `GEO_AI_VISIBILITY_PLAN.md` §七表格）
   - GSC：Links 报告是否出现 progameguides.com / reddit.com / dev.to 新链接；该词位置与 CTR 是否离开 0.95%
   - 预期：不会立刻改排名；先看引用面是否出现本站域名

## 6. 红线

- 不群发、不刷多条评论、不用新号；每个平台只在真实提问下回答 1 次，同一天只放 1 条链接
- Reddit 必须自曝身份；YouTube 评论含链接常进审核，不要连续刷
- PGG 邮件只做事实更正，不谈 SEO
- 不买链接、不做 guest post 群发
