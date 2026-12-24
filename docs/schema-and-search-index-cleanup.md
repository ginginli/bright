# 结构化数据与搜索索引清理计划（2026-12-24）

依据：`docs/answer-page-spec.md` 第 4、5、6、7、8 节。  
范围：重复 FAQPage / Article 清理 + `search-index.json` 失效锚点清理。  
不修改 `ru/`；未获用户明确要求前不 `git commit` / `git push`。

## 一、重复 FAQPage / Article

### 处理步骤

1. 对下表 21 个页面统一重建 JSON-LD，最终每页只保留：
   - 1 个 `Article`
   - 1 个 `BreadcrumbList`
   - 1 个 `FAQPage`（仅当页面存在可见问答：`#quick-answer` 或 `.faq-item`；否则删除全部 FAQPage）
2. 删除所有重复的 `Article`，以及旧的非目标类型 `TechArticle`、`HowTo`、`Guide`、`WebSite`、`CollectionPage`、`ItemList`（这些页面里它们与 Article 重复或为旧模板残留）。
3. 规范 Article 的生成规则：
   - `headline` = 解码 HTML 实体后的 `<title>` 文本；
   - `description` = 解码后的 `<meta name="description">`；
   - `url` / `mainEntityOfPage` = `<link rel="canonical">`（缺省则按目录生成）；
   - `dateModified` = 该页现有 JSON-LD 中最大的 `dateModified`（没有则用 `data/site-meta.json` 对应日期）；
   - `author` / `publisher` 统一为 `Bridger Western Wiki & Trello`。
4. FAQPage：
   - 有可见问答的页面：删除旧 FAQPage 后运行 `python3 scripts/sync-faq-schema.py <目录...>`，由可见内容重建唯一 FAQPage（脚本同时支持 `.faq-answer` 包裹和 `.faq-item` 内 `<h3>` 后直接跟 `<p>` 两种写法）；
   - 无可见问答但存在旧 FAQPage 的页面（`cards/high-noon/`）：直接删除 FAQPage，不保留页面不可见的问答 schema。
5. 逐页检查 JSON-LD 可解析、类型数量正确、`Article.headline` 与 `<title>` 一致。

### 待处理页面（21 页）

| 页面 | 当前 JSON-LD | FAQ 处理 |
|---|---|---|
| `cards/all-cards/` | ItemList, BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `cards/card-builds/` | HowTo, BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `cards/faq/` | FAQPage ×3, BreadcrumbList, Article ×2 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `cards/high-noon/` | TechArticle, BreadcrumbList, Article ×4, FAQPage ×3 | 无可见问答，删除全部 FAQPage |
| `guides/controls/` | TechArticle, BreadcrumbList, FAQPage, Article ×2 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `guides/faq/` | FAQPage ×2, BreadcrumbList, Article | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `items/dogbane-herb/` | FAQPage ×2, BreadcrumbList, Article | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `items/faq/` | FAQPage ×3, BreadcrumbList, Article ×2 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `items/pickaxe/` | TechArticle, FAQPage ×5, BreadcrumbList, Article ×4 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `items/silver-dagger/` | TechArticle, FAQPage ×5, BreadcrumbList, Article ×4 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `locations/faq/` | FAQPage ×3, BreadcrumbList, Article ×2 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `locations/npcs/` | CollectionPage, BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `locations/red-corner-fight-club/` | TechArticle, BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `stands/discord-coordination/` | Article ×3, BreadcrumbList | 无可见问答，删除 FAQPage |
| `stands/practical-acquisition/` | Guide, WebSite, BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `stands/skins/` | CollectionPage, BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `weapons/faq/` | FAQPage ×3, BreadcrumbList, Article ×2 | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `weapons/mares-leg/` | FAQPage ×2, Article ×3, BreadcrumbList | 有可见问答，`sync-faq-schema.py` 重建 1 个 |
| `weapons/primary-weapons/` | BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `weapons/secondary-weapons/` | BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |
| `weapons/weapon-mechanics/` | BreadcrumbList, Article ×2 | 无可见问答，删除 FAQPage |

## 二、`search-index.json` 失效锚点

### 处理步骤

1. 审计规则：以 `search-index.json` 的每条 `pages[].url` 拆出 `path#anchor`，解析目标文件并检查是否存在 `id="anchor"`；不存在即为失效。当前共 688 条，涉及 33 个路径。
2. 对每个受影响路径：
   - 保留该页主条目（不带 `#`）；`/./` 主条目规范化 URL 为 `/`（原 `/./` 是重复首页条目）；
   - 删除该路径下所有现有子条目（含失效与旧 `#title-N`）；
   - 按页面 HTML 中 `<section id="...">` 实际顺序重建子条目，只使用下表列出的真实内容区块；排除 `page-update-meta`、`main-content`、`related*`、`about-*` 工具/导航区块；
   - 表中标记「无，删除子条目」的路径只保留主条目（`/404.html` 仅保留主条目）。
3. 新子条目字段规则：
   - `url` = 主路径 + `#` + 锚点；
   - `title` = 该 section 内首个 `h1`–`h4` 的纯文本（标签转空格、HTML 实体解码、压缩空白）；
   - `description` = `"{title} - {主条目 title}"`；
   - `keywords` = `title.toLowerCase()` 加标题小写分词去重；
   - `category` 继承主条目，`icon` = `⭐`；
   - 子条目紧跟对应主条目之后插入。
4. 用 Python 写回，格式固定为 `json.dumps(d, indent=2, ensure_ascii=False) + '\n'`。

### 待处理路径与目标锚点（33 个路径）

| 路径 | 失效条目数 | 重建使用的真实锚点 |
|---|---:|---|
| `/./` | 28 | `#explore`, `#featured`, `#quick-answers`, `#mechanics`, `#sources` |
| `/404.html` | 5 | （无，删除子条目） |
| `/cards/` | 10 | `#sources` |
| `/cards/all-cards/` | 30 | `#cards-database` |
| `/cards/card-builds/` | 13 | `#bow-build`, `#gun-builds`, `#melee-builds`, `#hybrid-builds`, `#meme-builds` |
| `/cards/faq/` | 35 | `#acquisition-faq`, `#builds-faq`, `#mechanics-faq`, `#beginner-mistakes` |
| `/cards/high-noon/` | 2 | `#card-overview`, `#builds` |
| `/cards/how-to-get-cards/` | 14 | `#quick-answer`, `#basic-info`, `#how-it-works`, `#card-priority`, `#reroll-strategy`, `#moola-farming`, `#verification` |
| `/fishing/` | 11 | `#quick-answer`, `#probability`, `#basics`, `#drop-rates`, `#legendary`, `#cooking`, `#verification` |
| `/fishing/faq/` | 25 | `#faq` |
| `/guides/` | 1 | `#sources` |
| `/guides/controls/` | 3 | `#quick-reference`, `#movement-controls`, `#climbing`, `#combat-controls`, `#horse-controls`, `#ocular-pro-s`, `#stand-controls`, `#climb-faq`, `#sources` |
| `/items/` | 24 | `#items-database`, `#sources` |
| `/items/faq/` | 24 | `#rare-items`, `#combat-items`, `#vampire-hunting`, `#consumables`, `#wearables` |
| `/items/pickaxe/` | 4 | （无，删除子条目） |
| `/items/silver-dagger/` | 21 | （无，删除子条目） |
| `/locations/` | 29 | `#main-town`, `#customization`, `#special`, `#utility`, `#sources` |
| `/locations/faq/` | 35 | `#faq` |
| `/locations/horses/` | 23 | `#quick-answer`, `#probability`, `#horse-stats`, `#horse-rarities`, `#horse-stables`, `#faq`, `#verification`, `#sources` |
| `/locations/map/` | 7 | `#map`, `#locations` |
| `/stands/` | 13 | `#authority-notice`, `#clan-monopoly`, `#quick-start`, `#stand-database`, `#stand-obtainment`, `#sources` |
| `/stands/corpse-part-guide/` | 47 | `#quick-answer`, `#probability`, `#koth-mechanics`, `#probability-system`, `#body-part-system`, `#survival-tactics`, `#route-planning`, `#psychological-warfare`, `#success-optimization`, `#verification`, `#sources` |
| `/stands/discord-coordination/` | 43 | `#clan-monopoly`, `#clan-recruitment`, `#server-flooding`, `#team-koth-strategies`, `#communication-tools` |
| `/stands/faq/` | 39 | `#quick-answer`, `#probability`, `#acquisition-faq`, `#mechanics-faq`, `#troubleshooting`, `#beginner-mistakes`, `#verification`, `#sources` |
| `/stands/how-to-get-stand/` | 47 | `#quick-answer`, `#methods-overview`, `#arrow-shard-fishing`, `#corpse-part-koth`, `#water-escape-tactics`, `#server-selection`, `#special-stand-warnings`, `#common-mistakes`, `#stand-reset`, `#verification` |
| `/stands/practical-acquisition/` | 6 | （无，删除子条目） |
| `/stands/stand-abilities/` | 35 | `#humanoid-stands`, `#the-world`, `#d4c`, `#killer-queen`, `#star-platinum`, `#star-platinum-the-world`, `#king-crimson`, `#gold-experience`, `#gold-experience-requiem`, `#crazy-diamond`, `#tusk-acts`, `#kraftwerk`, `#oyecomova`, `#non-humanoid-stands`, `#hermit-purple`, `#hierophant-green`, `#silver-chariot`, `#magicians-red`, `#purple-haze`, `#green-day`, `#stone-free`, `#twau`, `#tubular-bells`, `#20th-century-boy`, `#hey-ya`, `#mandom`, `#white-album`, `#six-pistols`, `#unobtainable-stands`, `#whitesnake`, `#sources`, `#more-trello-stands` |
| `/weapons/` | 16 | `#core-mechanics`, `#quick-nav`, `#best-guns-cta`, `#primary-preview`, `#secondary-preview`, `#sources` |
| `/weapons/faq/` | 38 | `#tier-faq`, `#weapon-selection`, `#mechanics-faq`, `#beginner-mistakes` |
| `/weapons/mares-leg/` | 23 | `#quick-answer`, `#overview`, `#how-to-get`, `#repair`, `#requirements`, `#faq`, `#verification` |
| `/weapons/primary-weapons/` | 15 | `#weapons-database` |
| `/weapons/secondary-weapons/` | 13 | `#tier-requirement`, `#weapons-database` |
| `/weapons/weapon-mechanics/` | 9 | `#mechanics-details` |

## 三、验证

```bash
python3 scripts/sync-faq-schema.py alignments alignments/faq  # 回归确认已改造页仍幂等
node scripts/page-meta.js check
python3 scripts/validate-links.py                  # 必须 MISS: 0
python3 -c "import json;json.load(open('search-index.json'))"
python3 - <<'EOF'
import re, json, os
# 1) 每页 JSON-LD 可解析，待清理页只剩目标类型
for p in ['cards/all-cards','cards/card-builds','cards/faq','cards/high-noon','guides/controls','guides/faq','items/dogbane-herb','items/faq','items/pickaxe','items/silver-dagger','locations/faq','locations/npcs','locations/red-corner-fight-club','stands/discord-coordination','stands/practical-acquisition','stands/skins','weapons/faq','weapons/mares-leg','weapons/primary-weapons','weapons/secondary-weapons','weapons/weapon-mechanics']:
    s=open(p+'/index.html').read()
    objs=[json.loads(b) for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S)]
    types=[o.get('@type') for o in objs]
    assert types.count('Article')==1 and types.count('BreadcrumbList')==1 and types.count('FAQPage')<=1, (p,types)
    assert set(types) <= {'Article','BreadcrumbList','FAQPage'}, (p,types)
    title=re.search(r'<title>(.*?)</title>',s,re.S).group(1)
    art=next(o for o in objs if o.get('@type')=='Article')
    import html as H
    assert art['headline']==H.unescape(title)
# 2) search-index 锚点全部存在
d=json.load(open('search-index.json'))
missing=[]
for e in d['pages']:
    u=e.get('url','')
    if '#' not in u: continue
    path,anchor=u.split('#',1)
    if path=='/': f='index.html'
    elif path.endswith('.html'): f=path.lstrip('/')
    else: f=path.strip('/')+'/index.html'
    if not os.path.exists(f) or f'id="{anchor}"' not in open(f).read():
        missing.append(u)
assert not missing, missing[:10]
print('schema + anchor checks OK')
EOF
git diff --check
```

浏览器验证：本轮只改 `<head>` 内 JSON-LD 与 `search-index.json`，不改可见内容与样式，无需重复 390/1280 截图；`validate-links.py` 与 JSON-LD / 锚点脚本为准。

## 四、执行结果（2026-12-24）

- 21 个页面的 JSON-LD 已按计划重建：每页只剩 1 个 Article + 1 个 BreadcrumbList；10 个有可见问答的页面各有 1 个由可见内容生成的 FAQPage，11 个无可见问答的页面无 FAQPage。
- `scripts/sync-faq-schema.py` 已补充支持 `.faq-item` 内 `<h3>` 后直接跟 `<p>`（无 `.faq-answer` 包裹）的旧写法，使 `guides/faq/`、`items/pickaxe/`、`items/silver-dagger/` 能按可见内容生成 schema。
- `search-index.json`：33 个受影响路径的子条目已按真实锚点重建；`/./` 主条目 URL 规范化为 `/`；`/404.html` 只保留主条目；锚点条目从 851 条（688 条失效）清理为 296 条（0 条失效）。
- 验证通过：`page-meta.js check`、`validate-links.py` OK 164 / MISS 0、JSON-LD 类型与 `Article.headline`、`search-index.json` JSON 解析与锚点校验、`git diff --check`。未修改 `ru/`，未提交或推送。
