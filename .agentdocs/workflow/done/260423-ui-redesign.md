# UI 重设计 — 清新活力 · 轻点缀 · 扁平

## 任务目标

保持现有扁平风骨架不变，通过 **配色系统 + 字体 + 圆角 + 微动效** 四个杠杆，把整体气质从"冷峻商务"切换为"明快亲和"。

骨架（布局结构、信息层级、组件划分、路由、间距尺度）不动；不新增组件、不新增依赖。

## 设计方向（已与用户对齐）

- **风格基调**：清新活力型 — 以明快蓝为主色锚点，辅以柔和彩色点缀，对标 Linear / Raycast / Vercel 早期风格
- **装饰丰富度**：轻点缀级 — Hero 加入柔和光晕 blob，卡片图标用彩色 tint，其余区域保持纯净
- **字体与形状**：现代无衬线（Inter 系统栈）+ 更大圆角；font-mono 仅保留给工具内部的代码输入/输出区

## 当前 UI 诊断

- 主色 `oklch(0.208 0.042 265.755)` 是深蓝灰，饱和度极低（chroma 0.042），像企业后台
- 首页 Hero `from-primary/90 to-gray-700` 渐变两端都很暗，白字等宽标题压头
- 10 张工具卡片完全同质（同边框、同色图标底块、同色标题），扫视无法快速识别
- 大量 `font-mono` 用于标题与卡片名称，强化"极客严肃"感
- 缺少任何点缀色、微动效、有色阴影

## 设计规范

### 1. 配色系统（`src/index.css` CSS 变量层）

浅色模式主要变更：

```
--background:      oklch(0.99 0.005 250)   极淡冷白，避免纯白刺眼
--primary:         oklch(0.62 0.19 250)    明快蓝（≈ #3B82F6）
--primary-hover:   oklch(0.56 0.20 250)    hover/active 深一档
--primary-soft:    oklch(0.97 0.03 250)    极淡蓝，用于 Hero 底色与 tint
--border:          oklch(0.94 0.01 250)    柔和冷灰
--accent-cyan:     oklch(0.78 0.13 200)    点缀/成功态
--accent-coral:    oklch(0.72 0.17 30)     警示/强调点缀
```

深色模式主要变更：

```
--primary:         oklch(0.70 0.16 245)    更亮的主色，保证深底上仍明快
```

其余变量保持现有结构，仅按上述主色/边框变化做协调性微调。

### 2. 首页 Hero 与搜索区（`src/routes/index.tsx`）

- Hero 背景：`--primary-soft` 底 + 右上/左下两个柔和径向渐变 blob（蓝/青、`blur-3xl opacity-40`），可叠加极淡点阵（opacity ≤ 0.3）
- Hero 高度：`py-8` → `py-16 md:py-20`
- 标题：去掉 `font-mono`，改为 `font-semibold`，颜色从白字改为 `text-foreground`；图标与标题对齐方式由 `items-end` 改为 `items-center`
- 新增副标题：位于主标题下方，`text-muted-foreground`，例如"10+ 开发者日常工具，开箱即用，无需安装"（i18n 配置，zh/en 各一条）
- 搜索框（`SearchBar.tsx`）：
  - `bg-background/80` → `bg-background`
  - `rounded-lg` → `rounded-2xl`
  - `shadow-sm` → `shadow-lg shadow-primary/5`
  - 边框更淡 `border-border/60`
  - `focus:` 态：边框变 `--primary`，外圈 `ring-4 ring-primary/20`，左侧 Search 图标颜色由 `muted-foreground` 变 `primary`

### 3. 工具卡片（`ToolCard.tsx` + `data/tools.ts`）

**工具主题色分配**：

| 工具 | 主题色 |
|------|-------|
| json-formatter | blue |
| timestamp | amber |
| uuid-generator | violet |
| base64-codec | cyan |
| url-codec | indigo |
| qrcode-generator | pink |
| hash-encoder | emerald |
| html-preview | orange |
| regex-tester | fuchsia |
| ip-info | sky |

**`Tool` 接口扩展**（`data/tools.ts`）：

```ts
export type ToolColor =
  | 'blue' | 'amber' | 'violet' | 'cyan' | 'indigo'
  | 'pink' | 'emerald' | 'orange' | 'fuchsia' | 'sky';

export interface Tool {
  // ... 既有字段
  color: ToolColor;
}
```

**卡片样式变更**：

- 容器
  - `bg-card/50` → `bg-card`
  - `rounded-xl` → `rounded-2xl`
  - 边框 `border-border/60`
  - 去掉默认 `backdrop-blur-[1px]` 与默认阴影
  - hover：`-translate-y-0.5` + `shadow-lg shadow-<color>-500/10` + 边框色变为 `<color>-300`（见下方映射）
  - 过渡统一 `transition-all duration-200`
- 图标底块
  - `bg-accent/70 border border-border/50 shadow-sm p-3 rounded-lg` → `bg-<color>-100 dark:bg-<color>-500/15 p-3.5 rounded-xl`（无边框、无阴影）
  - 图标尺寸 `h-5 w-5` → `h-6 w-6`
  - 图标颜色 `text-primary` → `text-<color>-600 dark:text-<color>-400`
- 标题
  - `font-mono text-base font-medium` → `text-sm font-medium text-foreground/90`
  - hover 可选：文字颜色变为对应主题色（见实现决策）
- 间距
  - 卡片 `p-4` → `p-5`
  - 图标到文字 `mb-3` → `mb-3.5`
  - 网格 `gap-3` → `gap-4`
- `ExternalLink` 图标颜色由 `muted-foreground` 改为 `muted-foreground/60`

**Tailwind JIT 兼容**：动态颜色 class 必须通过完整字符串映射表声明，不能拼接。在 `ToolCard.tsx` 内置一张静态 `Record<ToolColor, { iconBg, iconText, hoverBorder, hoverShadow }>` 映射表。

### 4. 工具详情页 Header（`ToolPageHeader.tsx`）

- 去除 `from-primary/90 to-gray-700` 渐变背景与白色文字
- 背景改为 `bg-background`，底部加 `border-b border-border/60`
- 高度 `py-4` → `py-5`
- 左侧 Home 按钮：`text-muted-foreground hover:text-primary`
- 中间标题：`text-3xl font-bold`（白） → `text-xl md:text-2xl font-semibold`（深色、无衬线）
- 右侧 `w-16` 占位维持三栏对齐
- 可选增强：在标题左侧加入当前工具的小尺寸主题色图标（和首页卡片的彩色语言呼应）

### 5. Footer（`Footer.tsx`）

- `bg-muted/40` → `bg-background`
- 去掉 `shadow-sm`
- 保留 `border-t border-border/60` 作为分隔
- 结构不变（版权、ThemeSwitcher、LanguageSwitcher）

### 6. 全局约定（`src/index.css` 与组件约束）

- 字体栈：`font-sans` 指向 `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`；`font-mono` 保留给 JSON 编辑器、Base64 输入框、Hash 输出等技术内容
- 过渡动效统一 `transition-all duration-200`，禁止超过 300ms
- 圆角分层：
  - `rounded-md` (6px) — tag、小按钮
  - `rounded-lg` (8px) — 输入框、普通按钮
  - `rounded-xl` (12px) — 图标底块
  - `rounded-2xl` (16px) — 卡片、搜索框
- 阴影策略：静态元素不用阴影；交互元素 hover 时出现带主色/主题色的有色阴影（`shadow-<color>/10`）

## 实现决策待定项

以下两项留到 planning/实现阶段再决定，不阻塞设计：

- 卡片 hover 时标题是否跟随变彩色（可能过于抢眼，实现时 A/B 观察）
- 工具详情 Header 是否显示工具图标（视集成复杂度与视觉效果决定）

## 验证基线

在 `src/dev-tools-collection-web` 目录执行：

```
pnpm lint
pnpm build
```

视觉验证需在浅色模式与深色模式下分别目视检查：首页 / 任一工具详情页。

## 任务拆解 TODO

- [x] **阶段 1：配色底座** — 修改 `index.css` CSS 变量（浅色/深色双模式），确认全站基础色调切换无回归

- [x] **阶段 2：工具数据扩展** — 给 `tools.ts` 的 `Tool` 接口加 `color` 字段并为 10 个工具各分配主题色

- [x] **阶段 3：ToolCard 重构** — 引入颜色映射表，重写卡片样式（容器/图标底块/标题/hover 动效）

- [x] **阶段 4：首页 Hero** — 重写 Hero 背景与光晕、标题字体、副标题、搜索框样式（`index.tsx` + `SearchBar.tsx` + i18n 文案）

- [x] **阶段 5：工具详情 Header** — 去深色条、改浅底标题（`ToolPageHeader.tsx`）

- [x] **阶段 6：Footer + 全局过渡与字体** — Footer 小调 + `index.css` 字体栈

- [x] **阶段 7：验收** — `pnpm lint` + `pnpm build` 通过，浅色/深色模式目视走查首页与全部 10 个工具页

每完成一个阶段，勾选上方对应项，不允许跨阶段累积未验证改动。
