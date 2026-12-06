# QN 文档格式规范

| 项 | 值 |
|---|---|
| 规范名称 | QN 文档格式（QN Document Format） |
| 规范版本 | 1.0-draft |
| 文档模型版本 | 2 |
| 文件扩展名 | `.qn` |
| 格式标识 | `qingji`（冻结，不随规范改名） |
| 状态 | 草案，可评审 |
| 更新日期 | 2026-12-06 |

> 本文把 QNote 当前的 `.qn` 实现固化为可独立实现的标准。
> **规范版本（1.0）**描述本文档本身；**文档模型版本（2）**对应文件中的 `version` 字段。两者独立演进。

---

## 0. 一致性关键词

本文使用 RFC 2119 的关键词：

- **MUST / 必须**：实现必须遵守，否则不算符合本规范。
- **MUST NOT / 禁止**：实现不得出现的行为。
- **SHOULD / 应当**：除非有充分理由，否则应遵守。
- **SHOULD NOT / 不宜**：除非有充分理由，否则不应出现。
- **MAY / 可以**：实现可自由选择。

“实现”指任何读取或写入 `.qn` 的软件，包括编辑器、只读渲染器、转换器、同步工具和校验器。

---

## 1. 定位与设计原则

QN 是**单文件、本地优先、结构化**的笔记文档格式：一个 `.qn` 文件就是一篇笔记，文件本身是唯一事实来源，不依赖账号、数据库或服务端。

设计原则：

1. **文件即真相**：复制、同步、备份 `.qn` 文件即可迁移整篇笔记。
2. **结构化优先**：块级 ID、批注、跨笔记转嵌、版本封存和加密需要稳定寻址，纯文本 Markdown 无法无损表达。
3. **可离开**：所有语义都有明确的 JSON 表达；同时提供有损但通用的 Markdown 导出。
4. **最小核心 + 显式扩展**：核心节点集固定；未识别的节点和属性必须被保护，而不是被静默丢弃。
5. **表示与内容分离**：压缩、加密只改变字节容器，不改变文档语义。

### 1.1 与 Markdown 的关系

- QN **不是 Markdown 的超集**，也不要求 Markdown 渲染器解析 `.qn`。
- `.md` 是 QNote 应用内与 `.qn` 并列的一等纯文本格式，可被直接打开和编辑。
- QN → Markdown 是**单向、允许有损**的导出；不承诺 Markdown → QN → Markdown 的逐字节往返。
- 本规范不定义任何 Markdown 方言。

### 1.2 非目标

协作协议、云端 API、插件运行时、主题与排版样式库、编辑器交互行为。顶层 `style` 只承载文档级最小样式，不承载应用主题。

---

## 2. 术语

| 术语 | 含义 |
|---|---|
| 文档（document） | 一个 `.qn` 文件解码后的 JSON 对象 |
| 节点（node） | 文档树中的块或行内元素，形如 `{type, attrs?, content?}` |
| 文本节点 | `type` 为 `text` 的节点，带 `text` 字段与可选 `marks` |
| 标记（mark） | 附着在文本节点上的行内样式，如加粗、高亮、批注 |
| 属性（attrs） | 节点或标记上的 JSON 对象，承载结构化字段 |
| 块（block） | 可作为 `doc` 直接子节点的节点 |
| 容器（container） | `.qn` 的物理字节形态：明文 JSON 或 QJN2 二进制信封 |
| 信封（envelope） | 带 magic、版本、标志位、可选 nonce 的二进制包装 |
| 笔记库（library） | 用户选择的根目录，包含笔记、`assets/`、`.qingji-vault.json` 等 |
| 资源（asset） | 图片、PDF、HTML 等外部文件，通常位于 `assets/` |

---

## 3. 文件层

### 3.1 扩展名与格式标识

- 笔记文件扩展名 **MUST** 为 `.qn`。
- 写入方 **MUST** 使用小写扩展名；读取方 **SHOULD** 对扩展名做不区分大小写匹配（当前 TS 侧仅匹配小写，见附录 C）。
- 文档对象中的 `format` **MUST** 为字符串 `"qingji"`。该值是历史遗留的格式标识，**已冻结**；不得把它当作版本号，也不得在没有升级文档模型版本的情况下改成 `"qn"`。
- `.md`、`.markdown` 不属于 QN 格式，按 Markdown 笔记处理。
- 建议媒体类型（尚未注册 IANA）：
  - 文本形态：`application/qn+json`
  - 二进制信封：`application/qn`

### 3.2 文件名与目录

- 文件名（去掉 `.qn`）即笔记标题；标题**不**存放在文档对象内。实现 **MUST NOT** 在读取时静默重命名文件。
- 笔记可位于库内任意子目录；目录名与文件名均为 Unicode 文本。
- 约定目录：
  - `assets/`：与笔记同级的资源目录，跨端同步和整库导出依赖该约定。
  - `subpages/`：子页面约定目录，不改变文档格式。
  - `.qingji-vault.json`：库级加密配置，位于库根目录，不属于单篇文档。
- 以 `.` 开头的文件名/目录名保留给实现使用，普通文档 **SHOULD NOT** 依赖它们。

### 3.3 文本编码与 JSON 约束

- 文本形态 **MUST** 为 UTF-8 编码，**MUST NOT** 带 BOM。
- 换行 **SHOULD** 统一为 LF；写入方 **SHOULD** 在文件末尾保留一个换行（当前实现如此）。
- 顶层 **MUST** 是 JSON 对象；**MUST NOT** 包含注释、尾随逗号或重复键。
- JSON 数字 **MUST** 是有限值；字符串 **MUST** 是合法 Unicode。
- 实现 **SHOULD** 至少支持解压后 32 MiB 的文档；建议上限 64 MiB，并对解压比设置保护（见 4.3）。

---

## 4. 物理容器

### 4.1 三种形态

| 形态 | 名称 | 字节特征 | 说明 |
|---|---|---|---|
| T0 | 明文 JSON | 首字节通常是 `{` | 规范形态，可直接 diff、搜索、被第三方工具处理 |
| T1 | QJN2 压缩 | 前 4 字节 `QJN2`，flags=0x01 | RAW DEFLATE 压缩后的 UTF-8 JSON |
| T2 | QJN2 加密 | 前 4 字节 `QJN2`，flags=0x03 | 压缩后再用 XChaCha20-Poly1305 加密，需要库密钥 |

识别规则：

1. 若字节流长度 ≥ 8 且前 4 字节为 ASCII `QJN2`，按 QJN2 信封解析。
2. 否则按 UTF-8 文本解析为 JSON（兼容历史明文 `.qn`）。
3. 两种情况都失败时，**MUST** 报“格式不支持或已损坏”，**MUST NOT** 覆盖原文件。

### 4.2 QJN2 字节布局

| 偏移 | 长度 | 字段 | 说明 |
|---|---|---|---|
| 0 | 4 | magic | ASCII `QJN2` |
| 4 | 1 | envelopeVersion | 当前为 `0x02` |
| 5 | 1 | flags | bit0=压缩（0x01），bit1=加密（0x02） |
| 6 | 2 | headerLen | 大端 uint16；T1 为 0，T2 为 24 |
| 8 | headerLen | header | T1 为空；T2 为 24 字节 XChaCha20 nonce |
| 8+headerLen | 剩余 | payload | T1：RAW DEFLATE 数据；T2：AEAD 密文（含 16 字节 tag） |

- **MUST** 拒绝未知 `envelopeVersion` 和未知 flags。
- T1 的 payload 是 **RAW DEFLATE（RFC 1951）**，不带 zlib 头；解码后必须是 UTF-8 JSON。
- T2 的 AAD 为**整个头部**（从 magic 到 nonce 结束，即前 `8+headerLen` 字节）；明文为 T1 的 DEFLATE 结果；密文末尾包含 16 字节 Poly1305 tag。

### 4.3 压缩与解压安全

- 压缩算法固定为 RAW DEFLATE；**MUST NOT** 使用预设字典。
- 解压实现 **MUST** 设置输出上限（建议 64 MiB）或流式限长，防止解压炸弹。
- 解压失败、UTF-8 解码失败、AEAD 校验失败均为硬错误，**MUST NOT** 返回部分内容。

### 4.4 加密容器

T2 的密钥来自库级加密的 DEK（见第 10.4 节）。文件本身不保存 salt、KDF 参数或恢复密钥；这些只在 `.qingji-vault.json` 中。

### 4.5 写盘策略

- 未启用库级加密时：写入方 **SHOULD** 默认写 T0 明文 JSON；用户显式开启压缩时 **MAY** 写 T1。
- 启用库级加密时：**MUST** 写 T2。
- 写入方 **MUST NOT** 写“非 QJN2 的自定义二进制格式”。
- 物理形态 **MUST NOT** 影响文档语义；同步与比较 **SHOULD** 在解码后按语义比较，而不是按字节比较（否则 T0/T1 互换会被误判为内容修改）。

> **现状提醒**：桌面端当前对所有 `.qn` 一律写 T1；Android SAF 插件写 T0。两者都符合本规范的读取要求，但写入策略不一致，见附录 C。

---

## 5. 文档对象

### 5.1 顶层结构

| 字段 | 类型 | 必需 | 默认 | 说明 |
|---|---|---|---|---|
| `format` | string | 是 | — | 固定 `"qingji"` |
| `version` | integer | 是 | — | 文档模型版本，当前为 `2` |
| `content` | node | 是 | — | 根节点，`type` 必须是 `"doc"` |
| `style` | object | 否 | 无 | 文档级最小样式，当前仅 `textColor`，保留扩展键 |
| `annotations` | object | 否 | 无 | 批注字典，键为批注 ID，值为批注对象 |
| `qaSet` | boolean | 否 | `false` | 该笔记是否作为“问答集”呈现；纯提示字段 |
| `lock` | object | 否 | 无 | 单篇加密信封；存在时正文被替换为占位空文档 |
| 其他字段 | 任意 | 否 | 无 | 写入方 **SHOULD** 原样保留未识别字段 |

约束：

- `content.type` **MUST** 为 `"doc"`，且 `content.content` **MUST** 为数组。
- 顶层字段名区分大小写；**MUST NOT** 出现同名重复键。
- 读取方 **MUST NOT** 因存在未知顶层字段而拒绝打开文件；写入方 **SHOULD** 保留这些字段。
- `lock` 存在时，`content` **MUST** 是占位文档 `{"type":"doc","content":[{"type":"paragraph"}]}`，`annotations` **MUST** 不存在；真实正文在 `lock` 的密文内（见 10.2）。

### 5.2 示例

```json
{
  "format": "qingji",
  "version": 2,
  "content": {
    "type": "doc",
    "content": [
      {
        "type": "heading",
        "attrs": { "level": 1, "blockId": "blk_m5x2k9_k3f9da" },
        "content": [{ "type": "text", "text": "一篇 QN 笔记" }]
      },
      {
        "type": "paragraph",
        "content": [
          { "type": "text", "text": "支持 " },
          { "type": "text", "text": "行内样式", "marks": [{ "type": "bold" }] }
        ]
      },
      {
        "type": "taskList",
        "content": [
          {
            "type": "taskItem",
            "attrs": { "checked": false, "dueDate": "2026-12-31" },
            "content": [
              {
                "type": "paragraph",
                "content": [{ "type": "text", "text": "把格式标准写完" }]
              }
            ]
          }
        ]
      }
    ]
  },
  "style": { "textColor": "#2B332C" },
  "annotations": {
    "an_m5x2k9_ab12c": {
      "id": "an_m5x2k9_ab12c",
      "text": "格式标识保持兼容",
      "quote": "format",
      "targetKind": "inline",
      "color": "crimson",
      "createdAt": 1796515200000,
      "updatedAt": 1796515200000
    }
  },
  "qaSet": false
}
```

---

## 6. 版本与兼容

### 6.1 版本语义

- `version` 表示**文档模型版本**，不是规范版本，不是应用版本，也不是 QJN2 的 `envelopeVersion`。
- 读取方 **MUST** 接受所有 ≤ 当前支持版本的文档，并按阶梯迁移。
- 读取方遇到高于自身支持版本的文档，**MUST** 给出明确错误（“请升级应用”），**MUST NOT** 覆盖或降级写回。
- 写入方 **MUST** 写当前支持的最高版本。

### 6.2 迁移规则

- 迁移必须是**幂等、无损、保留未知字段**的。
- 版本升级链必须逐级执行（如 1 → 2 → 3），不得跳级。
- 当前实现中 v1 → v2 **没有结构差异**，只补 `format` 默认值并写入 `version: 2`；因此 v1 与 v2 的文档树按同一规则解释。

### 6.3 兼容性策略

- **破坏性变更**（删除/重命名字段、改变既有字段语义、改变节点内容表达式、新增必需字段）**MUST** 提升 `version`。
- **兼容性新增**（新增可选属性、新增节点/标记类型）**MAY** 不提升 `version`，前提是实现遵守第 7.7 节的“未知内容保护”规则。
- 任何实现不得因为看到未知属性就拒绝编辑或丢弃内容；正确行为是保留未知内容，或在无法保真时进入只读模式。

> 现状：应用当前采用“任何文档模型改动都升版本”的保守规则，且遇到未知节点/属性会暂停编辑。两者都比规范更严格，见附录 C。

### 6.4 语义等价

JSON 的键顺序、缩进、是否省略默认值不应产生语义差异。语义比较 **SHOULD** 忽略：

- 对象键顺序与空白；
- 值为 `null` / 空字符串 / schema 默认值的可选属性与“属性不存在”的差异；
- 相邻且 marks 相同的文本节点拆分；
- marks 的排列顺序（由 schema 优先级决定）；
- 文档末尾自动补的空段落。

应用内已有 `isEquivalentDocumentContent` 与 `isSameDocumentContent` 两套比较，可作为参考实现。第三方工具若需要稳定摘要，**SHOULD** 先做上述规范化再计算哈希。

---

## 7. 内容模型

### 7.1 节点与文本

节点对象：

```json
{ "type": "paragraph", "attrs": { "textAlign": "center" }, "content": [] }
```

文本节点：

```json
{ "type": "text", "text": "正文", "marks": [{ "type": "bold" }] }
```

规则：

- `type` **MUST** 是非空字符串。
- `attrs` 若存在 **MUST** 是对象；省略与空对象在读取时等价。
- `content` 若存在 **MUST** 是节点数组；`text` 节点 **MUST NOT** 有 `content`。
- `marks` 只允许出现在 `text` 节点上，值是标记数组。
- 行内节点（如 `hardBreak`、`mathFormula`）不要 `content`。

### 7.2 根节点

- 根节点 **MUST** 是 `{"type":"doc","content":[...]}`。
- `doc.content` **SHOULD** 至少包含一个块；空文档建议用单个空段落表示。

### 7.3 属性类型约定

| 类别 | 约定 |
|---|---|
| 布尔 | JSON `true` / `false`，不要用 `"true"` 字符串 |
| 整数 | JSON number；计数、层级、种子等 |
| 时间戳 | epoch 毫秒（UTC），JSON number；如 `createdAt`、`updatedAt` |
| 日历日期 | `YYYY-MM-DD` 字符串，表示本地日历日，不带时区；如 `startDate`、`dueDate` |
| 颜色 | CSS 颜色字符串，或调色板枚举值；具体见各节点 |
| ID | 不透明字符串；不得假设全局唯一，只在约定作用域内唯一 |
| 路径 | 使用 `/` 分隔的相对路径；禁止绝对路径与越界 `..` |
| 富文本片段 | 嵌入的 `JSONContent` 节点（如 `questionDoc`、`snapshot`） |
| 信封字符串 | 字符串化的 JSON（如 `lockedPayload`），消费方需二次解析 |

### 7.4 标识符

| ID | 作用域 | 格式建议 | 说明 |
|---|---|---|---|
| `blockId` | 单文件 | `blk_<base36 时间>_<随机串>` | 可被活引用/版本封存定位；默认不写 |
| `qaBlock.id` | 单文件 | UUID 或 `qa-<base36>-<随机串>` | 问答卡稳定标识 |
| 批注 ID | 单文件 | `an_<base36 时间>_<随机串>` | `annotations` 的键，也是外键值 |
| `transclusion.blockId` | 目标文件 | 同 `blockId` | 指向**来源文件**中的块，不是当前块的 ID |

- 同一文件内 `blockId` **MUST** 唯一。
- `blockId` 只在需要被引用/封存时写入；普通块 **SHOULD NOT** 批量生成。
- 读取方 **MUST NOT** 因 `blockId` 缺失而拒绝文档；引用解析失败时应降级显示快照或占位。

### 7.5 批注

顶层 `annotations` 是字典：`id → NoteAnnotation`。

| 字段 | 类型 | 必需 | 说明 |
|---|---|---|---|
| `id` | string | 是 | 与字典键一致 |
| `text` | string | 是 | 批注正文 |
| `quote` | string | 否 | 被批注的原文摘录 |
| `images` | string[] | 否 | 批注附图，路径相对于当前笔记目录 |
| `targetKind` | `"inline"` \| `"block"` \| `"image"` | 是 | 锚点类型 |
| `color` | `"crimson"` \| `"blue"` \| `"green"` \| `"amber"` \| `"violet"` | 否 | 缺省按 `crimson` |
| `createdAt` | number | 是 | epoch 毫秒 |
| `updatedAt` | number | 是 | epoch 毫秒 |

锚点：

- 行内批注：文本节点上的 mark `annotation`，attrs 为 `annotationId`、`color`。
- 块级/图片批注：块节点上的全局属性 `annotationId`、`annotationColor`（注意：块级用 `annotationColor`，行内 mark 用 `color`）。
- 悬挂引用（有 `annotationId` 但字典无对应项）**MUST** 被容忍，读取方 **SHOULD** 忽略该锚点而不是报错。
- 字典中未被引用的批注 **SHOULD** 被保留，写入方 **MUST NOT** 主动清理。

### 7.6 style 与 qaSet

- `style` 是开放对象；当前定义 `textColor?: string`（CSS 颜色）。未知键 **SHOULD** 原样保留。
- `qaSet` 是布尔提示，缺省等价于 `false`；它不改变文档结构，也不要求正文必须包含 `qaBlock`。

### 7.7 未知内容保护

- 读取方遇到未知节点类型、未知 mark 类型或未知非空属性时，**MUST NOT** 静默丢弃或改写它们。
- 若无法保真编辑，**SHOULD** 以只读方式打开并提示；**MUST NOT** 在用户不知情的情况下写回删减后的内容。
- 写入方在保存时应保留未知的顶层字段、未知块子树和未知属性。
- 当前应用的做法是暂停编辑并保护原文件（`hasUnsupportedSchemaContent`），符合“不丢数据”，但会阻止新扩展的前向兼容，见附录 C。

---

## 8. 节点与标记注册表

> 以下表格是当前 v2 的规范注册表。未列出的类型属于扩展；实现应按第 7.7 节保护。

### 8.1 核心节点

| 类型 | 内容表达式 | 关键属性 |
|---|---|---|
| `doc` | `block+` | 无 |
| `paragraph` | `inline*` | `textAlign`(null)、`indent`(0)、`caption`(false)、`blockId`、`annotationId`、`annotationColor` |
| `heading` | `inline*` | `level`(1–6)、`textAlign`、`indent`、`blockId`、`annotationId`、`annotationColor` |
| `blockquote` | `block+` | `blockId`、`annotationId`、`annotationColor` |
| `bulletList` | `listItem+` | `blockId` |
| `orderedList` | `listItem+` | `start`(1)、`type`、`blockId` |
| `listItem` | `paragraph block*` | 无 |
| `taskList` | `taskItem+` | `blockId` |
| `taskItem` | `paragraph block*` | `checked`(false)、`startDate`(null)、`dueDate`(null)、`goalId`(null) |
| `codeBlock` | `text*` | `language`("plaintext")、`showLineNumbers`(false)、`blockId`、`annotationId`、`annotationColor` |
| `horizontalRule` | 原子 | `blockId` |
| `hardBreak` | 行内原子 | 无 |
| `image` | 原子 | `src`、`alt`、`title`、`width`(null)、`height`(null)、`align`(null)、`caption`(null)、`bordered`(false)、`blockId`、`annotationId`、`annotationColor` |
| `table` | `tableRow+` | `blockId`、`annotationId`、`annotationColor` |
| `tableRow` | `(tableCell \| tableHeader)+` | 无 |
| `tableCell` | `block+` | `colspan`(1)、`rowspan`(1)、`colwidth`(null) |
| `tableHeader` | `block+` | `colspan`(1)、`rowspan`(1)、`colwidth`(null) |
| `text` | 无 | `text` 字段 + `marks` |

### 8.2 QN 扩展节点

| 类型 | 内容表达式 | 关键属性 |
|---|---|---|
| `callout` | `block+` | `kind`("note"；已知 `note`/`tip`/`important`/`warning`/`caution`)、`blockId`、`annotationId`、`annotationColor` |
| `toggleBlock` | `block+` | `collapsed`(false)、`lockedPayload`("")、`lockHint`("")、`secretId`(会话态，禁止落盘)、`title`(旧版兼容，空)、`indent`(0)、`blockId`、`annotationId`、`annotationColor` |
| `qaBlock` | `block+` | `id`、`question`("")、`questionDoc`(null)、`collapsed`(false)、`blockId`、`annotationId`、`annotationColor` |
| `tabGroup` | `tabPanel+` | `activeIndex`(0)、`blockId` |
| `tabPanel` | `block+` | `title`("标签 1") |
| `columnGroup` | `columnItem+` | `columns`(2)、`ratios`("")、`blockId` |
| `columnItem` | `block+` | `bg`("") |
| `stepsGroup` | `stepItem+` | `blockId`、`annotationId`、`annotationColor` |
| `stepItem` | `block+` | `title`("") |
| `outlineList` | `outlineItem+` | `viewMode`("outline" \| "mindmap")、`layout`("right" \| "both")、`blockId` |
| `outlineItem` | `paragraph block*` | `collapsed`(false) |
| `todoProgressBar` | 原子 | `title`("本节任务进度")、`scope`("section")、`blockId` |
| `versionBlock` | `block+` | `createdAt`(0, epoch ms)、`collapsed`(true)、`targetBlockId`("")、`blockId` |
| `linkBookmark` | 原子 | `url`("")、`title`("")、`description`("")、`blockId` |
| `imageGrid` | `image+` | `columns`(1)、`blockId`、`annotationId`、`annotationColor` |
| `pageGrid` | `pageCard+` | `columns`(1)、`blockId` |
| `pageCard` | 原子 | `title`("")、`filename`(""，相对当前笔记目录)、`preview`("")、`blockId` |
| `mathFormula` | 行内原子 | `latex`("") |
| `mathBlock` | 原子 | `latex`("")、`blockId` |
| `transclusion` | 原子 | `sourcePath`(库根相对路径)、`blockId`(目标块)、`sourceTitle`、`label`、`snapshot`(单节点 JSON 字符串)、`updatedAt`(epoch ms) |

### 8.3 标记

| 类型 | 属性 | 说明 |
|---|---|---|
| `bold` / `italic` / `strike` | 无 | 标准行内样式 |
| `code` | 无 | 行内代码；QNote 的 `code` 允许与其它 mark 叠加 |
| `link` | `href`、`target`、`rel`、`class` | 标准链接 |
| `textStyle` | `color`、`fontSize`、`fontFamily` | 文字颜色/字号/字体 |
| `highlight` | `color`(null) | 高亮 |
| `underline` | `color`(null)、`style`("solid" \| "wavy")、`thickness`("normal" \| "bold") | 划线 |
| `memoryTape` | `mode`("cover" \| "transparent" \| "cloze")、`color`("cream" \| "mist" \| "sage" \| "pink")、`seed`(7) | 记忆胶带 |
| `annotation` | `annotationId`、`color`("crimson") | 行内批注锚点 |
| `clipMark` | `clipped`(true) | 剪摘模式的原文中划线 |

### 8.4 结构约定

- `toggleBlock`：**第一个子块是标题**，其余子块是正文；不使用 `attrs.title`。`lockedPayload` 非空时，`content` 应只保留标题块，正文在密文内。
- `qaBlock`：`content` 是**答案块**；问题在 `attrs.question`（纯文本回退）和 `attrs.questionDoc`（富文本片段）中，不要重复放进 `content`。
- `outlineItem`：**第一个子段是条目文本**，其余块是条目下的展开内容。
- `versionBlock`：`content` 是封存的历史副本；`targetBlockId` 指向被封存的活块，可为空。
- `transclusion`：`snapshot` 是**字符串化的单个节点 JSON**，不是对象；读取时失败应降级显示 `sourceTitle`/占位。
- 表格单元格使用 `block+`，单元格内可以有段落、列表、代码块等。
- `blockId` 只允许出现在 `BlockId` 扩展声明的块类型上；`transclusion` 上的同名 `blockId` 表示目标，不是自身 ID。

---

## 9. 资源与路径

- 图片 `image.src`：相对于**当前笔记所在目录**的路径，通常形如 `assets/xxx.png`；也可以是 `http(s)://` 远程地址。
- `pageCard.filename`：相对于当前笔记所在目录。
- 批注 `images[]`：相对于当前笔记所在目录。
- `transclusion.sourcePath`：相对于**笔记库根目录**，如 `B/source.qn`。
- 文档内路径 **MUST** 使用 `/` 分隔；**MUST NOT** 使用绝对路径；解析后 **MUST NOT** 逃逸出笔记库根目录。
- 需要时对路径做百分号编码；不要在路径中写入未转义的控制字符。
- `data:` URI **SHOULD NOT** 出现在持久化文档中；粘贴时应导入为 `assets/` 文件。
- 远程图片 **MAY** 被读取方默认拦截（当前桌面端默认拦截）；不得因远程资源加载失败而修改文档。
- 资源缺失时，读取方 **SHOULD** 显示占位而不是删除引用或改写路径。

---

## 10. 加密与安全

### 10.1 三层加密

| 层级 | 位置 | 算法 | 密钥来源 | 作用 |
|---|---|---|---|---|
| L-A 库级 | QJN2 T2 容器 | XChaCha20-Poly1305 + Argon2id | `.qingji-vault.json` 的 DEK | 整个笔记库静态加密 |
| L-B 单篇 | 顶层 `lock` 字段 | PBKDF2-HMAC-SHA256 + AES-256-GCM | 用户为该篇设置的密码 | 单篇笔记正文与批注加密 |
| L-C 块级 | `toggleBlock.attrs.lockedPayload` | 同 L-B | 用户为该块设置的密码 | 折叠块正文加密 |

三层可以叠加：库级加密保护整篇文件；单篇 `lock` 再保护正文；密钥折叠块再保护局部正文。

### 10.2 单篇锁 `lock`

```json
{
  "alg": "PBKDF2-AES-256-GCM",
  "iter": 600000,
  "saltB64": "16 字节 salt 的 Base64",
  "ivB64": "12 字节 IV 的 Base64",
  "ctB64": "AES-256-GCM 密文（含 16 字节 tag）的 Base64",
  "hint": "可选密码提示"
}
```

- 算法：PBKDF2-HMAC-SHA256 派生 256-bit 密钥；AES-256-GCM 加密；Base64 使用标准字母表并带 padding。
- `iter` **SHOULD** ≥ 600000；读取方 **MUST** 使用文件中的 `iter`，不得写死。
- 明文是 UTF-8 JSON：`{"content": <doc 节点>, "annotations": <批注字典，可省略>}`。
- 加密前，正文中处于已解锁状态的块级密钥折叠（10.3）**SHOULD** 先重新封存为密文，避免把局部明文一起写入 `lock` 的密文内部。
- 存在 `lock` 时：
  - 顶层 `content` **MUST** 是占位空文档；
  - 顶层 `annotations` **MUST** 不存在；
  - 其余顶层字段（`format`、`version`、`style`、`qaSet` 等）保留。
- 当前 v1 信封没有 AAD/上下文绑定；未来新增 `alg` 值时应加入用途绑定，读取方按 `alg` 分派。

### 10.3 块级密钥折叠

- `toggleBlock.attrs.lockedPayload` 是**字符串化**的 L-B 信封 JSON。
- 信封明文是 `{"body": [<被隐藏的块节点数组>]}`。
- 锁定状态下：`content` 只保留标题块，`lockedPayload` 非空，`collapsed` 为 `true`，`lockHint` 可选。
- `secretId` 是**会话内**临时解锁句柄，**MUST NOT** 写入持久化文档；写入前必须剥离。
- 无法取得会话密钥时，写入方 **MUST NOT** 落盘明文正文（当前实现选择报错拒绝保存，符合该要求）。

### 10.4 库级加密 `.qingji-vault.json`

库根配置文件，字段：

| 字段 | 说明 |
|---|---|
| `version` | 库加密版本，当前 `2` |
| `kdf` | 固定 `"argon2id"` |
| `argon2MKiB` / `argon2T` / `argon2P` | Argon2 参数；默认 32768 / 2 / 1 |
| `passwordSaltB64` / `passwordNonceB64` / `passwordWrappedDekB64` | 密码包装 DEK |
| `recoverySaltB64` / `recoveryNonceB64` / `recoveryWrappedDekB64` | 恢复密钥包装 DEK |
| `createdAtMs` | 创建时间，epoch 毫秒 |

- KDF：Argon2id v1.3；DEK 为 32 字节随机数。
- 包装算法：XChaCha20-Poly1305，24 字节 nonce；AAD 分别为 `QJN2-WRAP-PWD-V2` 与 `QJN2-WRAP-REC-V2`。
- 恢复密钥：24 个字符，字母表 `23456789ABCDEFGHJKMNPQRSTUVWXYZ`，按 4 字符分组；校验时忽略大小写、连字符与空白。
- 库加密开启后，所有 `.qn` **MUST** 以 T2 写入；锁定状态下写入方 **MUST** 拒绝落盘。

### 10.5 安全要求

- 使用操作系统安全随机源；禁止可预测的随机数。
- 密码错误与密文损坏应返回可区分但不泄露明文的错误。
- 解压/解密前检查长度与上限；解密后校验 tag；任何失败都不得写回。
- 日志、崩溃报告、同步索引 **MUST NOT** 记录明文正文或密钥。
- 密码提示 `hint` 是明文，**MUST NOT** 包含密码本身。

---

## 11. 与 Markdown 的互操作

### 11.1 定位

- `.md` 是与 `.qn` 并列的纯文本格式；应用可直接打开、编辑 Markdown 笔记。
- 整库导出将 `.qn` 转为 `.md`，并原样复制已经是 `.md` 的笔记与附件。

### 11.2 导出映射（允许有损）

| QN 结构 | Markdown 输出 | 保真度 |
|---|---|---|
| 段落 / 标题 / 列表 / 引用 / 表格 / 代码块 / 图片 / 链接 | 标准 Markdown | 结构保真，样式细节丢失 |
| `callout` | `> [!KIND]` 引用块 | 结构近似 |
| `toggleBlock` / `versionBlock` | `<details><summary>…</summary>` | 折叠语义近似 |
| `qaBlock` | `问：…` / `答：…` 段落 | 交互语义丢失 |
| `tabPanel` | `### 标签` + 正文 | 分页语义丢失 |
| `columnItem` / `columnGroup` | 顺序拼接正文 | 分栏语义丢失 |
| `stepItem` / `stepsGroup` | 加粗标题 + 正文 | 步骤样式丢失 |
| `outlineItem` / `outlineList` | 列表/缩进文本 | 思维导图视图丢失 |
| `todoProgressBar` | 引用文本（静态） | 动态进度丢失 |
| `linkBookmark` | `[标题](url)` | 卡片样式丢失 |
| `imageGrid` / `pageGrid` / `pageCard` | 子节点顺序输出 / 链接 | 网格布局丢失 |
| `mathFormula` / `mathBlock` | `$…$` / `$$…$$` | 公式保真 |
| `transclusion` | 引用来源链接 | 活引用变为静态链接 |
| `memoryTape` / `underline` / `highlight` / `annotation` | 纯文本或部分样式 | 教学/批注语义丢失 |
| `blockId` / 批注字典 / `style` / 锁定内容 | 不导出 | 明确丢弃 |

导出 **MUST NOT** 声称无损；若未来提供无损交换，应使用 QN JSON，而不是 Markdown。

### 11.3 导入

- `.md` → `.qn` 的导入是**转换**，不是解析同一格式；图片应复制到 `assets/` 并重写为相对路径。
- 导入无法表达的 QN 扩展节点时，应降级为最接近的核心节点，并允许用户事后修正。

---

## 12. 一致性等级与测试

### 12.1 读取器等级

| 等级 | 能力 |
|---|---|
| R0 | 读取 T0 明文 JSON；解析核心节点 |
| R1 | R0 + T1 压缩容器 |
| R2 | R1 + T2 库级加密 + 单篇 `lock` + 块级密钥折叠 |

### 12.2 写入器等级

| 等级 | 能力 |
|---|---|
| W0 | 写 T0；保留未知顶层字段 |
| W1 | W0 + 可写 T1 |
| W2 | W1 + 可写 T2、`lock`、`lockedPayload` |

### 12.3 最低测试集

实现 **SHOULD** 至少覆盖以下夹具：

1. 最小文档（单个空段落）。
2. 包含全部核心节点与扩展节点的文档。
3. Unicode、emoji、组合字符、RTL 文本。
4. v1 历史文件迁移到 v2。
5. 历史无信封明文 `.qn`。
6. T1 压缩文件（含 RAW DEFLATE 边界用例）。
7. T2 加密文件（正确密钥、错误密钥、篡改字节）。
8. 单篇 `lock`（正确/错误密码、占位正文校验）。
9. `lockedPayload` 密钥折叠块。
10. 未知节点/未知属性/未知顶层字段的保留行为。
11. T0 与 T1 表示同一内容时的语义等价判断。
12. 解压炸弹与超长字段的拒绝行为。

### 12.4 机器可读校验

推荐随规范提供：

- `spec/qn.schema.json`：顶层文档与核心属性的 JSON Schema。
- `spec/node-registry.json`：节点/标记注册表与内容表达式。
- `spec/fixtures/`：上述夹具。
- `spec/vectors/`：QJN2 与加密信封的十六进制测试向量。

校验器 **SHOULD** 区分“错误”（无法安全打开/保存）与“警告”（可打开但存在未知扩展）。

---

## 13. 版本记录

| 规范版本 | 日期 | 变更 |
|---|---|---|
| 1.0-draft | 2026-12-06 | 首次把 v2 实现固化为规范；明确容器、文档模型、节点注册表、加密与 Markdown 互操作 |

---

## 附录 A：最小完整示例

```json
{
  "format": "qingji",
  "version": 2,
  "content": {
    "type": "doc",
    "content": [{ "type": "paragraph" }]
  }
}
```

## 附录 B：字段速查

| 字段 | 位置 | 类型 | 备注 |
|---|---|---|---|
| `format` | 顶层 | string | 固定 `"qingji"` |
| `version` | 顶层 | integer | 当前 `2` |
| `content` | 顶层 | node | 根 `doc` |
| `style.textColor` | 顶层 | string | CSS 颜色 |
| `annotations[id].text/quote/images/color` | 顶层 | — | 批注正文/摘录/附图/颜色 |
| `blockId` | 块 attrs | string | 块级稳定 ID |
| `annotationId` / `annotationColor` | 块 attrs | string | 块级批注外键 |
| `annotationId` / `color` | `annotation` mark | string | 行内批注外键 |
| `startDate` / `dueDate` | `taskItem` | `YYYY-MM-DD` | 本地日历日 |
| `createdAt` / `updatedAt` | `versionBlock` / 批注 / 转嵌 | number | epoch 毫秒 |
| `lockedPayload` | `toggleBlock` | string | 字符串化 L-B 信封 |
| `lock` | 顶层 | object | 单篇 L-B 信封 |

---

## 附录 C：现有实现差距与改造清单（非规范性）

> 本附录说明“规范要求”与“当前代码”的差异，供排期使用；不属于规范正文。

### C.1 P0：不补就无法称为可独立实现的标准

| # | 现状 | 规范要求 | 建议改动 |
|---|---|---|---|
| 1 | 格式常量双实现：TS `CURRENT_DOCUMENT_VERSION`、Rust `QN_DOCUMENT_VERSION`，Rust 还硬编码空文档 JSON | 单一事实来源，避免版本漂移 | 抽出共享 `spec/manifest.json`；Rust 空文档模板由共享数据生成；加契约测试 |
| 2 | 桌面端一律写 T1，Android 写 T0；Android 遇 T2 直接报 `VAULT_LOCKED` | 读取方支持 T0/T1/T2；写入策略一致 | 增加可配置写盘模式；默认 T0（未加密时）；Android 补 T2 或明确“不支持库加密”的等级声明 |
| 3 | 读校验只有浅层 `format/content` 检查；未知属性直接暂停编辑 | 完整结构/属性/内容表达式校验；未知内容可保护 | 引入 JSON Schema + 语义校验器；区分错误/警告；未知节点保留或只读 |
| 4 | v1→v2 只改版本号，无结构差异；版本策略未文档化 | 版本语义、迁移阶梯、兼容性规则明确 | 补齐迁移测试夹具；按 6.3 区分破坏性/兼容性变更 |
| 5 | 单篇 `lock` 信封无版本号、无 AAD；`alg` 字符串混合 KDF 与算法 | 信封可版本化、用途绑定 | 新增 `alg` v2（带 AAD/上下文）；保留 v1 读取；补测试向量 |
| 6 | Rust/Kotlin 解压无输出上限；解压炸弹无保护 | 解压限长、失败不返回部分内容 | 在 `envelope.rs` 与 `NotesSafPlugin.kt` 增加上限与比例保护 |
| 7 | `markdownExport` 的序列化器未注册 `Transclusion`、`VersionBlock`、`MemoryTape`、`Annotation`、`ClipMark`、`TaskItemDates` | 导出映射明确、可预期的有损 | 补齐 `renderMarkdown` 注册；为每个扩展写导出行为测试；在文档中固定“丢失清单” |
| 8 | 资源路径缺少统一校验（绝对路径、`..` 越界、data URI） | 路径相对、不得逃逸库根 | 在校验器与 `read_asset`/Android `readAsset` 两侧统一规则；补负例测试 |
| 9 | 没有机器可读 schema、测试夹具、跨语言向量 | 第三方可独立实现并自测 | 新增 `spec/` 目录（schema、registry、fixtures、vectors）与 CI 校验脚本 |
| 10 | `isQNoteNoteFilename` 大小写敏感，Rust 侧不区分大小写 | 扩展名匹配规则统一 | TS 改为不区分大小写；统一 `.md` 判断 |

### C.2 P1：标准发布后的互操作与维护性

| # | 现状 | 建议 |
|---|---|---|
| 1 | `secretId` 仅在锁定/解封流程中删除，`encodeDocument` 没有防御性剥离 | 在写盘统一入口剥离 `secretId`，并加测试 |
| 2 | `blockId` 缺失唯一性校验 | 校验器检查同文件重复；生成时使用足够随机性 |
| 3 | 批注悬挂引用无提示 | 校验器给警告；UI 忽略但保留数据 |
| 4 | 时间字段分散：`createdAt` 用毫秒、任务日期用本地 `YYYY-MM-DD` | 在规范中固定类型；代码侧集中格式化/解析 |
| 5 | 语义等价只存在于 TS 比较函数 | 提供跨语言规范化算法与测试向量，供同步/外部工具使用 |
| 6 | 顶层未知字段虽被 `encodeDocument` 保留，但 Android/同步路径未验证 | 统一所有写盘路径都经过 `encodeDocument` 或等价保留逻辑 |
| 7 | `.qn` 与 `format:"qingji"` 名称不一致 | 规范中冻结 `qingji`；如未来改名，走 v3 迁移与别名 |
| 8 | README 只描述“.qn 结构化/加密”，没有格式入口 | 在 README 与 docs 中加入本规范链接与一致性等级说明 |

### C.3 需要产品层拍板的两件事

1. **默认写 T0 还是 T1**：T0 对 Git、diff、第三方工具最友好；T1 更省空间。规范建议“未加密默认 T0，压缩可选”。
2. **是否把 `.qn` 改成 Markdown 风格纯文本**：本规范按“结构化 JSON + 可选二进制信封”定稿；若目标是人类可手写的 Markdown 超集，应另立 v3 规范，而不是在 v2 上打补丁。
