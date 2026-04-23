# UI 重设计实施计划（清新活力 · 轻点缀 · 扁平）

> **给执行者**：本计划配套的 Superpowers 子技能为 `superpowers:subagent-driven-development`（推荐）或 `superpowers:executing-plans`，按任务勾选 `- [ ]` 推进。本项目未引入测试框架（见 `AGENTS.md`），验证基线为 **`pnpm lint` + `pnpm build` + 浅/深色模式目视走查**，计划中所有"验证"步骤均以此为准，不要自行引入测试框架。

**目标**：将 DevToolsCollection 前端从"冷峻深蓝灰商务风"重构为"明快蓝+彩色点缀+大圆角+微动效"的清新活力风，保持扁平骨架与既有布局/路由/信息层级不变。

**架构方法**：改动集中在 5 个组件 + 1 份 CSS 变量文件 + 1 份数据文件，不新增组件、不新增依赖。通过 Tailwind v4 `@theme` 注入字体栈与色值变量，通过 `ToolCard` 内置静态颜色映射表保证 Tailwind JIT 能打包彩色 class。

**技术栈**：React 19、TypeScript 5.9、Vite 7、TanStack Router、Tailwind CSS v4（含 `@theme` / `@custom-variant`）、shadcn/ui、i18next。

---

## 文件结构

| 路径 | 责任 | 本次操作 |
|------|------|---------|
| `src/index.css` | 全局 CSS 变量、字体栈、Tailwind 入口 | 修改 |
| `src/data/tools.ts` | 工具元数据与搜索；新增 `color` 字段 | 修改 |
| `src/components/ToolCard.tsx` | 卡片容器 + 图标底块 + 标题；新增静态颜色映射表 | 修改 |
| `src/components/SearchBar.tsx` | 搜索输入框样式（圆角、阴影、focus ring） | 修改 |
| `src/routes/index.tsx` | 首页 Hero（浅底 + 光晕 blob + 副标题）+ 工具网格 | 修改 |
| `src/components/ToolPageHeader.tsx` | 工具详情页顶部（去深色渐变） | 修改 |
| `src/components/Footer.tsx` | 页脚（去 muted 底色 + 去阴影） | 修改 |
| `src/localization/zh.ts` | 新增首页副标题文案（键 `common.tagline`） | 修改 |
| `src/localization/en.ts` | 同上 | 修改 |

**执行工作目录**：所有 `pnpm` 命令在 `src/dev-tools-collection-web/` 下执行。

---

## 阶段 1：配色底座 & 字体栈

### Task 1.1：更新 CSS 变量与字体栈

**Files:**
- Modify: `src/dev-tools-collection-web/src/index.css`

- [ ] **Step 1：打开 `src/index.css`，把整份 `@theme inline`、`:root`、`.dark` 替换为下列内容**

`@theme inline` 块（新增字体栈变量 `--font-sans`、`--font-mono`，其余保持原有映射）：

```css
@theme inline {
	--font-sans:
		Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui,
		sans-serif;
	--font-mono:
		ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas,
		'Liberation Mono', monospace;

	--radius-sm: calc(var(--radius) - 4px);
	--radius-md: calc(var(--radius) - 2px);
	--radius-lg: var(--radius);
	--radius-xl: calc(var(--radius) + 4px);
	--color-background: var(--background);
	--color-foreground: var(--foreground);
	--color-card: var(--card);
	--color-card-foreground: var(--card-foreground);
	--color-popover: var(--popover);
	--color-popover-foreground: var(--popover-foreground);
	--color-primary: var(--primary);
	--color-primary-foreground: var(--primary-foreground);
	--color-secondary: var(--secondary);
	--color-secondary-foreground: var(--secondary-foreground);
	--color-muted: var(--muted);
	--color-muted-foreground: var(--muted-foreground);
	--color-accent: var(--accent);
	--color-accent-foreground: var(--accent-foreground);
	--color-destructive: var(--destructive);
	--color-border: var(--border);
	--color-input: var(--input);
	--color-ring: var(--ring);
	--color-chart-1: var(--chart-1);
	--color-chart-2: var(--chart-2);
	--color-chart-3: var(--chart-3);
	--color-chart-4: var(--chart-4);
	--color-chart-5: var(--chart-5);
	--color-sidebar: var(--sidebar);
	--color-sidebar-foreground: var(--sidebar-foreground);
	--color-sidebar-primary: var(--sidebar-primary);
	--color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
	--color-sidebar-accent: var(--sidebar-accent);
	--color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
	--color-sidebar-border: var(--sidebar-border);
	--color-sidebar-ring: var(--sidebar-ring);
}
```

`:root`（浅色模式，主色切换为明快蓝，背景极淡冷白，边框更柔）：

```css
:root {
	--radius: 0.75rem;
	--background: oklch(0.99 0.005 250);
	--foreground: oklch(0.22 0.03 260);
	--card: oklch(1 0 0);
	--card-foreground: oklch(0.22 0.03 260);
	--popover: oklch(1 0 0);
	--popover-foreground: oklch(0.22 0.03 260);
	--primary: oklch(0.62 0.19 250);
	--primary-foreground: oklch(0.99 0.005 250);
	--secondary: oklch(0.97 0.015 250);
	--secondary-foreground: oklch(0.28 0.05 260);
	--muted: oklch(0.97 0.015 250);
	--muted-foreground: oklch(0.52 0.03 255);
	--accent: oklch(0.95 0.03 250);
	--accent-foreground: oklch(0.28 0.05 260);
	--destructive: oklch(0.62 0.22 27);
	--border: oklch(0.93 0.015 250);
	--input: oklch(0.93 0.015 250);
	--ring: oklch(0.62 0.19 250);
	--chart-1: oklch(0.646 0.222 41.116);
	--chart-2: oklch(0.6 0.118 184.704);
	--chart-3: oklch(0.398 0.07 227.392);
	--chart-4: oklch(0.828 0.189 84.429);
	--chart-5: oklch(0.769 0.188 70.08);
	--sidebar: oklch(0.984 0.003 247.858);
	--sidebar-foreground: oklch(0.22 0.03 260);
	--sidebar-primary: oklch(0.62 0.19 250);
	--sidebar-primary-foreground: oklch(0.99 0.005 250);
	--sidebar-accent: oklch(0.95 0.03 250);
	--sidebar-accent-foreground: oklch(0.28 0.05 260);
	--sidebar-border: oklch(0.93 0.015 250);
	--sidebar-ring: oklch(0.62 0.19 250);
}
```

`.dark`（主色提亮，保证深底仍明快）：

```css
.dark {
	--background: oklch(0.16 0.02 260);
	--foreground: oklch(0.97 0.01 250);
	--card: oklch(0.22 0.03 260);
	--card-foreground: oklch(0.97 0.01 250);
	--popover: oklch(0.22 0.03 260);
	--popover-foreground: oklch(0.97 0.01 250);
	--primary: oklch(0.7 0.16 245);
	--primary-foreground: oklch(0.16 0.02 260);
	--secondary: oklch(0.28 0.04 260);
	--secondary-foreground: oklch(0.97 0.01 250);
	--muted: oklch(0.28 0.04 260);
	--muted-foreground: oklch(0.72 0.03 255);
	--accent: oklch(0.28 0.04 260);
	--accent-foreground: oklch(0.97 0.01 250);
	--destructive: oklch(0.7 0.19 22);
	--border: oklch(1 0 0 / 10%);
	--input: oklch(1 0 0 / 15%);
	--ring: oklch(0.7 0.16 245);
	--chart-1: oklch(0.488 0.243 264.376);
	--chart-2: oklch(0.696 0.17 162.48);
	--chart-3: oklch(0.769 0.188 70.08);
	--chart-4: oklch(0.627 0.265 303.9);
	--chart-5: oklch(0.645 0.246 16.439);
	--sidebar: oklch(0.22 0.03 260);
	--sidebar-foreground: oklch(0.97 0.01 250);
	--sidebar-primary: oklch(0.7 0.16 245);
	--sidebar-primary-foreground: oklch(0.16 0.02 260);
	--sidebar-accent: oklch(0.28 0.04 260);
	--sidebar-accent-foreground: oklch(0.97 0.01 250);
	--sidebar-border: oklch(1 0 0 / 10%);
	--sidebar-ring: oklch(0.7 0.16 245);
}
```

说明：`--radius` 从 `0.625rem` 上调到 `0.75rem`，使 `rounded-lg` ≈ 12px、`rounded-xl` ≈ 16px，对齐设计规范的"分层圆角"基线。`:root` 和 `.dark` 块**完全替换**（不要保留旧的深蓝灰主色）。`@layer base`、`html`、`#root, body` 及注释块保持原样不变。

- [ ] **Step 2：运行 lint 和 build 验证无语法错误**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：两条命令均退出码 0，无新增错误。

- [ ] **Step 3：启动 dev 服务器目视走查**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm dev
```
打开首页，确认：
- 背景接近纯白但略有冷调（不是纯白 `#fff`）
- 主按钮/链接/focus ring 的主色调从原来的深蓝灰变为明快蓝
- 切换到深色模式（Footer 的 ThemeSwitcher），深色底上主色是更亮的蓝而非灰白

如出现意外颜色回归（例如某处元素变"灰扑扑"），记录具体位置，继续下一阶段再统一修。不要为此阶段额外改代码，除非已经无法看清。

然后按 Ctrl+C 退出 dev 服务器。

- [ ] **Step 4：提交**

```
git add src/dev-tools-collection-web/src/index.css
git commit -m "style: 将主色切换为明快蓝并扩展字体栈与圆角基线"
```

---

## 阶段 2：工具数据扩展

### Task 2.1：为 `Tool` 接口添加 `color` 字段并分配主题色

**Files:**
- Modify: `src/dev-tools-collection-web/src/data/tools.ts`

- [ ] **Step 1：在 `tools.ts` 顶部导出 `ToolColor` 类型，并在 `Tool` 接口中加入 `color` 字段**

在 `tools.ts` 现有 `import` 区块之后、`export interface Tool` 之前，新增类型：

```ts
export type ToolColor =
	| 'blue'
	| 'amber'
	| 'violet'
	| 'cyan'
	| 'indigo'
	| 'pink'
	| 'emerald'
	| 'orange'
	| 'fuchsia'
	| 'sky';
```

在 `Tool` 接口内加入 `color: ToolColor;`（放在 `popular?` 之前、`url` 之后）：

```ts
export interface Tool {
	id: string;
	icon: ForwardRefExoticComponent<
		Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
	>;
	url: string;
	color: ToolColor;
	popular?: boolean;
	/** 外链工具：存在时点击卡片在新标签页打开该 URL，不走站内路由 */
	externalUrl?: string;
}
```

- [ ] **Step 2：按设计文档为 10 个工具各自补上 `color` 字段**

把 `toolsData` 整个数组替换为下列内容（只加了 `color` 字段，其余一字不动）：

```ts
export const toolsData: Tool[] = [
	{
		id: 'json-formatter',
		icon: Braces,
		url: '/tools/json-formatter',
		color: 'blue',
		popular: true
	},
	{
		id: 'timestamp',
		icon: Clock,
		url: '/tools/timestamp',
		color: 'amber',
		popular: true
	},
	{
		id: 'uuid-generator',
		icon: RotateCcwKey,
		url: '/tools/uuid-generator',
		color: 'violet',
		popular: true
	},
	{
		id: 'base64-codec',
		icon: Code,
		url: '/tools/base64-codec',
		color: 'cyan',
		popular: true
	},
	{
		id: 'url-codec',
		icon: Link,
		url: '/tools/url-codec',
		color: 'indigo',
		popular: true
	},
	{
		id: 'qrcode-generator',
		icon: QrCode,
		url: '/tools/qrcode-generator',
		color: 'pink',
		popular: true
	},
	{
		id: 'hash-encoder',
		icon: Hash,
		url: '/tools/hash-encoder',
		color: 'emerald',
		popular: true
	},
	{
		id: 'html-preview',
		icon: FileCode,
		url: '/tools/html-preview',
		color: 'orange',
		popular: true
	},
	{
		id: 'regex-tester',
		icon: Regex,
		url: '/tools/regex-tester',
		color: 'fuchsia',
		popular: true
	},
	{
		id: 'ip-info',
		icon: Globe,
		url: 'https://ipinfo.io/what-is-my-ip',
		externalUrl: 'https://ipinfo.io/what-is-my-ip',
		color: 'sky',
		popular: true
	}
];
```

文件中其余内容（`getPopularTools`、`SEARCH_LANGS`、`normalize`、`buildAliases`、`searchTools`）保持不变。

- [ ] **Step 3：运行 build 验证类型正确**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm build
```
预期：类型检查通过，编译成功。若提示 "Property 'color' is missing"，说明某个 `toolsData` 条目漏了 color 字段，补齐后重试。

- [ ] **Step 4：提交**

```
git add src/dev-tools-collection-web/src/data/tools.ts
git commit -m "feat(tools): 为 Tool 接口添加 color 字段并分配各工具主题色"
```

---

## 阶段 3：ToolCard 彩色化

### Task 3.1：重写 `ToolCard.tsx`，引入颜色映射表

**Files:**
- Modify: `src/dev-tools-collection-web/src/components/ToolCard.tsx`

- [ ] **Step 1：把整份 `ToolCard.tsx` 替换为以下内容**

```tsx
import { Card, CardContent } from '@/components/ui/card';
import type { Tool, ToolColor } from '../data/tools';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';

interface ToolCardProps {
	tool: Tool;
}

// 静态颜色映射表：Tailwind JIT 必须看到完整 class 字符串才能打包，
// 因此这里不能用字符串拼接（如 `bg-${color}-100`），只能逐项列出。
const colorMap: Record<
	ToolColor,
	{
		iconBg: string;
		iconText: string;
		hoverBorder: string;
		hoverShadow: string;
	}
> = {
	blue: {
		iconBg: 'bg-blue-100 dark:bg-blue-500/15',
		iconText: 'text-blue-600 dark:text-blue-400',
		hoverBorder: 'group-hover:border-blue-300 dark:group-hover:border-blue-500/40',
		hoverShadow: 'group-hover:shadow-blue-500/10'
	},
	amber: {
		iconBg: 'bg-amber-100 dark:bg-amber-500/15',
		iconText: 'text-amber-600 dark:text-amber-400',
		hoverBorder: 'group-hover:border-amber-300 dark:group-hover:border-amber-500/40',
		hoverShadow: 'group-hover:shadow-amber-500/10'
	},
	violet: {
		iconBg: 'bg-violet-100 dark:bg-violet-500/15',
		iconText: 'text-violet-600 dark:text-violet-400',
		hoverBorder: 'group-hover:border-violet-300 dark:group-hover:border-violet-500/40',
		hoverShadow: 'group-hover:shadow-violet-500/10'
	},
	cyan: {
		iconBg: 'bg-cyan-100 dark:bg-cyan-500/15',
		iconText: 'text-cyan-600 dark:text-cyan-400',
		hoverBorder: 'group-hover:border-cyan-300 dark:group-hover:border-cyan-500/40',
		hoverShadow: 'group-hover:shadow-cyan-500/10'
	},
	indigo: {
		iconBg: 'bg-indigo-100 dark:bg-indigo-500/15',
		iconText: 'text-indigo-600 dark:text-indigo-400',
		hoverBorder: 'group-hover:border-indigo-300 dark:group-hover:border-indigo-500/40',
		hoverShadow: 'group-hover:shadow-indigo-500/10'
	},
	pink: {
		iconBg: 'bg-pink-100 dark:bg-pink-500/15',
		iconText: 'text-pink-600 dark:text-pink-400',
		hoverBorder: 'group-hover:border-pink-300 dark:group-hover:border-pink-500/40',
		hoverShadow: 'group-hover:shadow-pink-500/10'
	},
	emerald: {
		iconBg: 'bg-emerald-100 dark:bg-emerald-500/15',
		iconText: 'text-emerald-600 dark:text-emerald-400',
		hoverBorder: 'group-hover:border-emerald-300 dark:group-hover:border-emerald-500/40',
		hoverShadow: 'group-hover:shadow-emerald-500/10'
	},
	orange: {
		iconBg: 'bg-orange-100 dark:bg-orange-500/15',
		iconText: 'text-orange-600 dark:text-orange-400',
		hoverBorder: 'group-hover:border-orange-300 dark:group-hover:border-orange-500/40',
		hoverShadow: 'group-hover:shadow-orange-500/10'
	},
	fuchsia: {
		iconBg: 'bg-fuchsia-100 dark:bg-fuchsia-500/15',
		iconText: 'text-fuchsia-600 dark:text-fuchsia-400',
		hoverBorder: 'group-hover:border-fuchsia-300 dark:group-hover:border-fuchsia-500/40',
		hoverShadow: 'group-hover:shadow-fuchsia-500/10'
	},
	sky: {
		iconBg: 'bg-sky-100 dark:bg-sky-500/15',
		iconText: 'text-sky-600 dark:text-sky-400',
		hoverBorder: 'group-hover:border-sky-300 dark:group-hover:border-sky-500/40',
		hoverShadow: 'group-hover:shadow-sky-500/10'
	}
};

const ToolCard = ({ tool }: ToolCardProps) => {
	const { t } = useTranslation();
	const label = t(`tools.${tool.id}`);
	const isExternal = Boolean(tool.externalUrl);
	const palette = colorMap[tool.color];

	const cardContent = (
		<Card
			className={`group bg-card border-border/60 relative h-full rounded-2xl border transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg ${palette.hoverBorder} ${palette.hoverShadow}`}
		>
			{isExternal && (
				<ExternalLink
					className='text-muted-foreground/60 absolute top-2.5 right-2.5 h-3.5 w-3.5'
					aria-hidden='true'
				/>
			)}
			<CardContent className='p-5'>
				<div className='flex flex-col items-center'>
					<div
						className={`mb-3.5 rounded-xl p-3.5 ${palette.iconBg}`}
					>
						<tool.icon className={`h-6 w-6 ${palette.iconText}`} />
					</div>
					<h3 className='text-foreground/90 text-center text-sm font-medium'>
						{label}
					</h3>
				</div>
			</CardContent>
		</Card>
	);

	const wrapperClass = 'group block';

	if (isExternal) {
		return (
			<a
				href={tool.externalUrl}
				target='_blank'
				rel='noopener noreferrer'
				className={wrapperClass}
				aria-label={`${label} (${t('common.opensInNewTab')})`}
			>
				{cardContent}
			</a>
		);
	}

	return (
		<Link to={tool.url} className={wrapperClass}>
			{cardContent}
		</Link>
	);
};

export default ToolCard;
```

关键点解释：
- `group` 类放在外层 `<a>` / `<Link>` 上，使内部 Card 能通过 `group-hover:*` 响应外层鼠标状态（原本 `hover:` 只作用于 Card 本身，现在要让多个子元素同步反应）
- 动态 class 通过查表字符串插值，Tailwind JIT 在源码里能看到完整 `bg-blue-100` 等，打包正常
- 过渡统一 `duration-200`，hover 时卡片上浮 2px、加彩色阴影、加彩色边框
- 卡片无默认阴影，符合"静态扁平、交互才出现阴影"的设计策略

- [ ] **Step 2：运行 lint 和 build**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：两条命令均退出码 0。若 ESLint 报 `Unexpected template string` 之类的风格问题，按提示修一下模板字符串换行即可。

- [ ] **Step 3：dev 目视验证卡片**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm dev
```
浏览器访问首页，检查：
- 10 张卡片的图标底块颜色各不相同（蓝/橙/紫/青/靛/粉/翠/橙红/洋红/天蓝）
- 悬停时卡片有明显上浮、带对应色的柔和阴影、边框变为对应色
- 卡片标题改为无衬线字体（不再是等宽字体），字号略小，颜色略柔
- 外链卡片（IP 信息）右上角仍有外链图标，但更淡
- 切深色模式，彩色语言仍清晰可辨，不过度刺眼

按 Ctrl+C 退出。

- [ ] **Step 4：提交**

```
git add src/dev-tools-collection-web/src/components/ToolCard.tsx
git commit -m "feat(tool-card): 引入彩色映射表并启用彩色图标与 hover 微动效"
```

---

## 阶段 4：首页 Hero 与搜索框

### Task 4.1：补充 i18n 文案（副标题）

**Files:**
- Modify: `src/dev-tools-collection-web/src/localization/zh.ts`
- Modify: `src/dev-tools-collection-web/src/localization/en.ts`

- [ ] **Step 1：在 `zh.ts` 的 `common` 对象内加入 `tagline` 字段**

定位到 `common` 对象，在 `description` 之后新增一行（保持键名排序与风格一致）：

```ts
tagline: '10+ 开发者日常工具，开箱即用，无需安装',
```

**完整位置示例**（对照修改）：

```ts
common: {
	toolbox: '在线工具箱',
	description: '提供各种实用工具，提高您的工作效率',
	tagline: '10+ 开发者日常工具，开箱即用，无需安装',
	searchResults: '搜索结果',
	// ... 其余不变
}
```

- [ ] **Step 2：在 `en.ts` 的 `common` 对象内加入 `tagline` 字段**

```ts
tagline: '10+ developer tools, ready to use, no install required',
```

位置同步 `zh.ts`（`description` 之后、`searchResults` 之前）。

- [ ] **Step 3：运行 build 验证**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm build
```
预期：编译通过。

- [ ] **Step 4：提交**

```
git add src/dev-tools-collection-web/src/localization/zh.ts src/dev-tools-collection-web/src/localization/en.ts
git commit -m "i18n: 新增首页副标题文案 common.tagline"
```

### Task 4.2：重写 `SearchBar.tsx` 样式

**Files:**
- Modify: `src/dev-tools-collection-web/src/components/SearchBar.tsx`

- [ ] **Step 1：更新 SearchBar 的 JSX 样式**

只替换 `return (...)` 块，其余逻辑保持不变。整份新 `SearchBar.tsx`：

```tsx
import { useEffect, useState } from 'react';
import { searchTools, type Tool } from '@/data/tools.ts';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input.tsx';
import { useTranslation } from 'react-i18next';

interface SearchBarProps {
	onSearchResults: (results: Tool[]) => void;
}

const SearchBar = ({ onSearchResults }: SearchBarProps) => {
	const { t, i18n } = useTranslation();
	const [query, setQuery] = useState<string>('');

	useEffect(() => {
		const delayDebounce = setTimeout(() => {
			if (query) {
				onSearchResults(searchTools(query, i18n));
			} else {
				onSearchResults([]);
			}
		}, 300);

		return () => clearTimeout(delayDebounce);
	}, [query, onSearchResults, i18n]);

	return (
		<div className='relative mx-auto w-full max-w-3xl'>
			<div className='group relative'>
				<Search
					className='text-muted-foreground group-focus-within:text-primary pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 transform transition-colors duration-200'
					size={20}
				/>
				<Input
					type='text'
					placeholder={t('common.searchPlaceholder')}
					className='bg-background border-border/60 focus-visible:border-primary focus-visible:ring-primary/20 shadow-primary/5 h-14 w-full rounded-2xl border py-6 pr-4 pl-12 text-base shadow-lg transition-all duration-200 focus-visible:ring-4'
					value={query}
					onChange={e => setQuery(e.target.value)}
				/>
			</div>
		</div>
	);
};

export default SearchBar;
```

说明：
- `focus-visible:ring-4 ring-primary/20` 在聚焦时产生柔和的主色光晕
- 左侧 Search 图标用 `group-focus-within:text-primary` 同步变色
- `shadow-lg shadow-primary/5` 是带色阴影，符合新设计策略
- `h-14` 固定高度，视觉上比原来的 `py-6` 更稳

- [ ] **Step 2：运行 lint 与 build**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：均退出码 0。

- [ ] **Step 3：提交**

```
git add src/dev-tools-collection-web/src/components/SearchBar.tsx
git commit -m "style(search): 放大圆角/采用带主色的有色阴影与 focus ring"
```

### Task 4.3：重写首页 `routes/index.tsx` 的 Hero

**Files:**
- Modify: `src/dev-tools-collection-web/src/routes/index.tsx`

- [ ] **Step 1：把整份 `routes/index.tsx` 替换为下列内容**

```tsx
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { type Tool, toolsData } from '@/data/tools.ts';
import SearchBar from '@/components/SearchBar.tsx';
import ToolCard from '@/components/ToolCard.tsx';
import Footer from '@/components/Footer.tsx';
import { useTranslation } from 'react-i18next';
import { usePageMetadata } from '@/hooks/usePageMetadata';

export const Route = createFileRoute('/')({
	component: Index
});

function Index() {
	const { t } = useTranslation();
	const [searchResults, setSearchResults] = useState<Tool[]>([]);

	usePageMetadata();

	const handleSearchResults = (results: Tool[]) => {
		setSearchResults(results);
	};

	return (
		<div className='flex h-full w-full flex-col'>
			<main className='h-20 w-full flex-grow'>
				<section className='relative overflow-hidden bg-[oklch(0.97_0.03_250)] py-16 md:py-20 dark:bg-[oklch(0.2_0.04_260)]'>
					{/* 柔和光晕 blob —— 增强明快感但保持扁平 */}
					<div
						aria-hidden='true'
						className='pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-400/30 blur-3xl dark:bg-blue-500/15'
					/>
					<div
						aria-hidden='true'
						className='pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl dark:bg-cyan-500/10'
					/>

					<div className='relative container mx-auto px-4 text-center'>
						<div className='mb-3 flex flex-row items-center justify-center gap-4'>
							<img
								src='/icon.svg'
								className='size-12'
								alt='icon-image'
							/>
							<h1 className='text-foreground text-3xl font-semibold tracking-tight md:text-4xl'>
								{t('common.toolbox')}
							</h1>
						</div>
						<p className='text-muted-foreground mb-8 text-sm md:text-base'>
							{t('common.tagline')}
						</p>
						<SearchBar onSearchResults={handleSearchResults} />
					</div>
				</section>

				<section className='container mx-auto px-4 py-10'>
					{searchResults.length > 0 ? (
						<div>
							<h2 className='text-foreground mb-5 text-2xl font-semibold'>
								{t('common.searchResults')}
							</h2>
							<div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
								{searchResults.map(tool => (
									<ToolCard key={tool.id} tool={tool} />
								))}
							</div>
						</div>
					) : (
						<div>
							<h2 className='text-foreground mb-5 text-2xl font-semibold'>
								{t('common.allTools')}
							</h2>
							<div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
								{toolsData.map(tool => (
									<ToolCard key={tool.id} tool={tool} />
								))}
							</div>
						</div>
					)}
				</section>
			</main>

			<Footer />
		</div>
	);
}
```

主要变化：
- Hero 去掉深色渐变，底色改为 Tailwind v4 任意色语法 `bg-[oklch(...)]`（浅/深色各一条）
- 两个 blob 绝对定位、大 blur、低 opacity，装饰但不喧宾夺主
- `aria-hidden='true'` + `pointer-events-none` 让装饰元素不影响可达性与点击
- 标题改为 `font-semibold`（去掉 `font-mono`）+ `text-foreground`（不再是白字）
- 新增副标题 `common.tagline`
- 图标与标题对齐 `items-end` → `items-center`
- 章节标题 `font-bold` → `font-semibold`、`mb-4` → `mb-5`、网格 `gap-3` → `gap-4`
- 外层 section padding `py-8` → `py-10`

- [ ] **Step 2：运行 lint 与 build**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：均退出码 0。

- [ ] **Step 3：dev 目视走查首页**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm dev
```
检查：
- Hero 背景是浅蓝白底，没有深色条
- 右上、左下各有一团柔和的蓝/青光晕
- 标题深色、无衬线、下方有副标题
- 搜索框浮在浅底之上视觉感清晰，点击后有主色光晕 ring
- 切深色模式，Hero 是深蓝黑底 + 低亮度 blob，整体仍和谐
- 滚动到工具网格，卡片间距比原来更宽松

按 Ctrl+C 退出。

- [ ] **Step 4：提交**

```
git add src/dev-tools-collection-web/src/routes/index.tsx
git commit -m "style(home): 重写 Hero 为浅底光晕布局并加入副标题"
```

---

## 阶段 5：工具详情页 Header

### Task 5.1：去除深色渐变，改为纯净浅底

**Files:**
- Modify: `src/dev-tools-collection-web/src/components/ToolPageHeader.tsx`

- [ ] **Step 1：把整份 `ToolPageHeader.tsx` 替换为下列内容**

```tsx
import { Link } from '@tanstack/react-router';
import { Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ToolPageHeaderProps {
	title: string;
}

const ToolPageHeader = ({ title }: ToolPageHeaderProps) => {
	const { t } = useTranslation();

	return (
		<section className='bg-background border-border/60 border-b py-5'>
			<div className='container mx-auto flex flex-row items-center justify-between px-4'>
				<div className='w-20'>
					<Link
						to='/'
						className='text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 transition-colors duration-200'
					>
						<Home size={20} />
						<span className='text-sm font-medium'>
							{t('common.home')}
						</span>
					</Link>
				</div>
				<h1 className='text-foreground text-xl font-semibold md:text-2xl'>
					{title}
				</h1>
				<div className='w-20' />
			</div>
		</section>
	);
};

export default ToolPageHeader;
```

关键变化：
- 深色渐变 `from-primary/90 to-gray-700` 去除，背景回归 `bg-background`
- 用 `border-b border-border/60` 做分隔
- 标题字号由 `text-3xl` 降为 `text-xl md:text-2xl`，去 `font-bold` 改 `font-semibold`
- Home 按钮由大号白字改为小号 muted 灰，hover 变主色
- 左右两侧占位宽度从 `w-16` 改为 `w-20`，给 Home 按钮更自然的呼吸感
- 移除原标题多余的 `mb-2`（之前和深色条搭配时需要，扁平化后无意义）

- [ ] **Step 2：运行 lint 与 build**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：均退出码 0。

- [ ] **Step 3：dev 目视走查工具详情页**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm dev
```
依次点进任意两到三个工具（如 JSON 格式化、二维码生成器、IP 信息外链虽然跳外站不需要测），检查：
- 页面顶部不再是深色条，而是一条浅底分隔线
- 工具名称为深色无衬线中号标题，易读
- 左上角 Home 按钮 hover 时变主色蓝
- 深色模式下 Header 背景是深灰，分隔线可见但不突兀

按 Ctrl+C 退出。

- [ ] **Step 4：提交**

```
git add src/dev-tools-collection-web/src/components/ToolPageHeader.tsx
git commit -m "style(tool-header): 去除深色渐变条改为浅底分隔线的轻量顶栏"
```

---

## 阶段 6：Footer 小调

### Task 6.1：去 muted 底色与阴影

**Files:**
- Modify: `src/dev-tools-collection-web/src/components/Footer.tsx`

- [ ] **Step 1：把整份 `Footer.tsx` 替换为下列内容**

```tsx
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';

const Footer = () => {
	const { t } = useTranslation();
	const currentYear = new Date().getFullYear();

	return (
		<footer className='bg-background border-border/60 text-muted-foreground flex w-screen flex-col items-center justify-between gap-2 border-t px-4 py-3 sm:h-20 sm:flex-row sm:py-0'>
			<div className='text-center'>
				<span>{t('common.copyright', { year: currentYear })}</span>
			</div>
			<div className='flex items-center gap-2'>
				<ThemeSwitcher />
				<LanguageSwitcher />
			</div>
		</footer>
	);
};

export default Footer;
```

变化：
- `bg-muted/40` → `bg-background`
- 去掉 `shadow-sm`
- `border-t` → `border-t border-border/60`（更轻）
- 其余结构与类名保持不变

- [ ] **Step 2：运行 lint 与 build**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：均退出码 0。

- [ ] **Step 3：提交**

```
git add src/dev-tools-collection-web/src/components/Footer.tsx
git commit -m "style(footer): 去除 muted 底色与阴影改为轻量分隔线"
```

---

## 阶段 7：整体验收

### Task 7.1：全站完整走查

**Files:** 无（纯验证阶段）

- [ ] **Step 1：完整跑 lint 与 build**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm lint
pnpm build
```
预期：两条命令退出码 0，无任何新增 error/warning。

- [ ] **Step 2：dev 模式下浅色/深色完整走查**

Run (workdir `src/dev-tools-collection-web`):
```
pnpm dev
```
按下列清单逐项目视检查（浅色模式先走一遍，再切深色模式走一遍）：

**首页：**
- [ ] Hero 为浅底 + 光晕 blob，无深色条
- [ ] 主标题无衬线、居中、深色；下方有副标题
- [ ] 搜索框大圆角，focus 时有主色光晕
- [ ] 工具网格 10 张卡片各自带主题色图标
- [ ] hover 任一卡片：上浮 2px、出现带色柔和阴影、边框变为对应主题色
- [ ] 搜索框输入关键词，搜索结果区显示正确的卡片

**工具详情页（任选 3 个：JSON 格式化 / UUID 生成器 / 二维码生成器）：**
- [ ] 顶部为浅底分隔线，不再是深色渐变条
- [ ] 工具名称为深色无衬线中号标题
- [ ] Home 按钮 hover 变主色蓝
- [ ] 工具内部的输入框/代码区仍保持可读（font-mono 只在内部内容区生效，不影响布局组件）
- [ ] 点击左上角 Home 回到首页正常

**Footer：**
- [ ] 浅底 + 顶部细分隔线，无阴影
- [ ] ThemeSwitcher 可切换浅/深色，切换后全站色彩体系协调

**深色模式额外检查：**
- [ ] 主色在深底上是明快蓝（非灰白）
- [ ] 卡片图标底块在深底下饱和度适度（不过度刺眼也不糊成一片）
- [ ] Hero blob 在深底下保持微亮但不反差过强

按 Ctrl+C 退出。

- [ ] **Step 3：若第 2 步发现任何视觉问题**

按问题定位到对应阶段的文件修改、提交修复，修完后重新跑 Step 1 + Step 2。常见修复方向：
- 某处颜色对比不够：调整 `iconBg` 的 `dark:` 变体透明度（例如 `/15` → `/20`）
- Hero blob 太亮/太暗：调 `bg-blue-400/30` 的数值或换 `blur-3xl` 为 `blur-2xl`
- 某个卡片 hover 阴影看不见：检查是否保留了 `group` 类和 `group-hover:` 前缀

所有问题修复后，`git status` 应干净。

- [ ] **Step 4：更新任务文档的 TODO 勾选状态**

打开 `.agentdocs/workflow/260423-ui-redesign.md`，把"任务拆解 TODO"章节里的 7 个条目全部勾上 `- [x]`。

- [ ] **Step 5：把任务文档从"当前任务文档"移动到 done 目录**

```
git mv .agentdocs/workflow/260423-ui-redesign.md .agentdocs/workflow/done/260423-ui-redesign.md
```

同时编辑 `.agentdocs/index.md`，从「当前任务文档」章节下移除对应行（如果该章节变空，保留章节标题即可）。

- [ ] **Step 6：最终提交**

```
git add .agentdocs/workflow/done/260423-ui-redesign.md .agentdocs/index.md
git commit -m "docs: 完成 UI 重设计任务并归档任务文档"
```

---

## 自审备注（写给计划作者的回顾）

- **Spec 覆盖**：设计文档 6 个规范章节（配色、Hero、卡片、详情页 Header、Footer、全局约定）分别对应阶段 1、4、3、5、6、1+3 的具体任务，无遗漏；"实现决策待定项"两条（卡片 hover 标题变色、详情 Header 加图标）均作为可选增强未强制要求，保留给执行时观察后再定。
- **无占位**：所有代码步骤均给出完整可粘贴的代码块，所有命令均给出 workdir 与预期；验证步骤用目视 checklist 明确列出检查点，而不是"确认一切正常"。
- **类型与命名一致性**：`ToolColor` 类型 10 个成员与 `colorMap` 的 10 个 key 一致，与 `toolsData` 中每条 `color` 字段一致；`common.tagline` 在 zh/en 都补齐。
- **项目约束对齐**：所有命令 workdir 明确为 `src/dev-tools-collection-web`；未引入测试框架；文档路径使用项目约定的 `.agentdocs/workflow/`；每阶段独立提交，符合"频繁提交"原则。
