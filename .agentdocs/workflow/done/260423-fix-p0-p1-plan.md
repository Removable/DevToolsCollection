# P0/P1 修复实施计划

> 本计划配套设计文档 `.agentdocs/workflow/260423-fix-p0-p1-issues.md`。
> 步骤使用复选框（`- [ ]`）跟踪完成情况。
> 项目当前无测试框架，按用户确认本轮不引入 TDD。所有步骤以“改动最小、频繁提交、每阶段验证 lint/build”为准绳。

**目标：** 按既定设计修复 DevToolsCollection Web 前端的 P0/P1 问题，不扩展到 P2。

**架构：** 按三个边界收束修复：应用壳层（主题、元信息、Devtools 隔离）、工具元数据层（去硬编码 + 中英文别名搜索）、页面级缺陷（HTML 预览内存泄漏、Base64 分块、死代码/依赖清理）。

**技术栈：** React 19、TypeScript 5.9、Vite 7、TanStack Router、Tailwind v4、shadcn/ui、i18next、next-themes。

**工作目录：** 前端项目位于 `src/dev-tools-collection-web`；所有 `pnpm` 命令均在该目录执行。

**提交粒度：** 每个 Task 完成后提交一次，commit message 采用仓库现有前缀风格（`fix:` / `feat:` / `refactor:` / `chore:` / `docs:`）。

**完成门槛：** `pnpm lint` 与 `pnpm build` 均通过；对触达文件执行 `pnpm exec prettier --check <files...>`；按设计文档中的手工验收条目逐项确认。

---

## 前置准备

- [ ] **Step 1：确认工作区基线**

  在仓库根执行：

  ```powershell
  git status --short
  ```

  预期：看到与 `ip-info`、`ToolCard.tsx`、`data/tools.ts`、`localization/en.ts`、`localization/zh.ts`、`routeTree.gen.ts` 相关的未提交改动；这些改动是本计划的最新基线，不回退。

- [ ] **Step 2：安装依赖**

  在 `src/dev-tools-collection-web` 执行：

  ```powershell
  pnpm install
  ```

  预期：无新增 lockfile 变化；若变化需在最后一次提交中一并提交。

- [ ] **Step 3：基线自动校验**

  在 `src/dev-tools-collection-web` 执行：

  ```powershell
  pnpm lint
  pnpm build
  ```

  预期：均通过。如不通过，先与用户沟通再继续。

---

## Task 1：应用壳层 — 新增页面元信息 Hook

**Files：**
- Create: `src/dev-tools-collection-web/src/hooks/usePageMetadata.ts`

- [ ] **Step 1：创建 `usePageMetadata.ts`**

  写入：

  ```ts
  import { useEffect } from 'react';
  import { useTranslation } from 'react-i18next';

  interface UsePageMetadataOptions {
  	/** 页面主标题，通常是工具名；为空时使用站点名兜底 */
  	title?: string;
  }

  const SUPPORTED_LANGS = ['zh', 'en'] as const;
  type SupportedLang = (typeof SUPPORTED_LANGS)[number];

  function normalizeLang(raw: string | undefined): SupportedLang {
  	if (!raw) return 'en';
  	const lower = raw.toLowerCase();
  	for (const lang of SUPPORTED_LANGS) {
  		if (lower === lang || lower.startsWith(`${lang}-`)) {
  			return lang;
  		}
  	}
  	return 'en';
  }

  /**
   * 统一同步 document.title 与 <html lang>。
   * - 不阻塞渲染，失败时静默回退。
   * - 标题格式：工具页 `<toolName> | <toolbox>`，无工具名时使用站点名。
   */
  export function usePageMetadata(options: UsePageMetadataOptions = {}): void {
  	const { title } = options;
  	const { i18n, t } = useTranslation();
  	const language = i18n.resolvedLanguage ?? i18n.language;

  	useEffect(() => {
  		const lang = normalizeLang(language);
  		const root = document.documentElement;
  		if (root.lang !== lang) {
  			root.lang = lang;
  		}

  		const siteName = t('common.toolbox') || 'Toolbox';
  		const pageTitle = title?.trim();
  		const finalTitle = pageTitle ? `${pageTitle} | ${siteName}` : siteName;
  		if (document.title !== finalTitle) {
  			document.title = finalTitle;
  		}
  	}, [language, title, t]);
  }

  export default usePageMetadata;
  ```

- [ ] **Step 2：lint 校验**

  ```powershell
  pnpm lint
  ```

  预期：通过。

- [ ] **Step 3：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/hooks/usePageMetadata.ts
  git commit -m "feat: add usePageMetadata hook for document title and html lang sync"
  ```

---

## Task 2：应用壳层 — 接入 ThemeProvider 并隔离 Devtools

**Files：**
- Modify: `src/dev-tools-collection-web/src/main.tsx`
- Modify: `src/dev-tools-collection-web/src/routes/__root.tsx`

- [ ] **Step 1：修改 `main.tsx`，挂载 `ThemeProvider`**

  将文件内容替换为：

  ```tsx
  import { StrictMode } from 'react';
  import { createRoot } from 'react-dom/client';
  import './index.css';
  import { createRouter, RouterProvider } from '@tanstack/react-router';
  import { ThemeProvider } from 'next-themes';
  import { routeTree } from './routeTree.gen';
  import '@/localization/i18n';

  // Create a new router instance
  const router = createRouter({ routeTree });

  // Register the router instance for type safety
  declare module '@tanstack/react-router' {
  	interface Register {
  		router: typeof router;
  	}
  }

  createRoot(document.getElementById('root')!).render(
  	<StrictMode>
  		<ThemeProvider
  			attribute='class'
  			defaultTheme='system'
  			enableSystem
  			disableTransitionOnChange
  		>
  			<RouterProvider router={router} />
  		</ThemeProvider>
  	</StrictMode>
  );
  ```

- [ ] **Step 2：修改 `__root.tsx`，仅在 DEV 渲染 Devtools**

  将文件内容替换为：

  ```tsx
  import { createRootRoute, Outlet } from '@tanstack/react-router';
  import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
  import { Toaster } from '@/components/ui/sonner.tsx';

  export const Route = createRootRoute({
  	component: () => (
  		<>
  			<Outlet />
  			<Toaster />
  			{import.meta.env.DEV && <TanStackRouterDevtools />}
  		</>
  	)
  });
  ```

- [ ] **Step 3：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

  预期：均通过；构建产物不再默认包含 Devtools 主流程代码。

- [ ] **Step 4：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/main.tsx src/dev-tools-collection-web/src/routes/__root.tsx
  git commit -m "feat: mount next-themes ThemeProvider and gate router devtools to DEV"
  ```

---

## Task 3：应用壳层 — 首页与工具页接入页面元信息

**Files：**
- Modify: `src/dev-tools-collection-web/src/routes/index.tsx`
- Modify: `src/dev-tools-collection-web/src/components/ToolPageLayout.tsx`
- Modify: `src/dev-tools-collection-web/index.html`

- [ ] **Step 1：修改 `index.html`，中性静态标题与 lang**

  将 `<html lang="en">` 保留；将 `<title>在线工具箱</title>` 改为：

  ```html
  <title>Toolbox</title>
  ```

  说明：运行时真实 `title` 与 `lang` 由 `usePageMetadata` 接管，此处仅作为首次渲染前的中性 fallback。

- [ ] **Step 2：修改 `routes/index.tsx`，接入 hook 并清理死状态**

  将文件内容替换为：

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
  				<section className='from-primary/90 bg-gradient-to-r to-gray-700 py-8 text-white'>
  					<div className='container mx-auto px-4 text-center'>
  						<div className='mb-2 flex flex-row items-end justify-center gap-5'>
  							<img src='/icon.svg' className='size-12' alt='icon-image' />
  							<h1 className='font-mono text-3xl font-bold tracking-tight md:text-4xl'>
  								{t('common.toolbox')}
  							</h1>
  						</div>
  						<div className='mt-6'>
  							<SearchBar onSearchResults={handleSearchResults} />
  						</div>
  					</div>
  				</section>

  				<section className='container mx-auto px-4 py-8'>
  					{searchResults.length > 0 ? (
  						<div>
  							<h2 className='mb-4 text-2xl font-bold'>
  								{t('common.searchResults')}
  							</h2>
  							<div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
  								{searchResults.map(tool => (
  									<ToolCard key={tool.id} tool={tool} />
  								))}
  							</div>
  						</div>
  					) : (
  						<div>
  							<h2 className='mb-4 text-2xl font-bold'>
  								{t('common.allTools')}
  							</h2>
  							<div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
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

  关键变化：删除 `popularTools` 死状态与 `useEffect` 导入，接入 `usePageMetadata()`。

- [ ] **Step 3：修改 `ToolPageLayout.tsx`，用 `usePageMetadata` 替换 `useDocumentTitle`**

  将文件内容替换为：

  ```tsx
  import type { ReactElement, ReactNode } from 'react';
  import Footer from '@/components/Footer.tsx';
  import ToolPageHeader from '@/components/ToolPageHeader.tsx';
  import { useLocation } from '@tanstack/react-router';
  import { toolsData } from '@/data/tools.ts';
  import { useTranslation } from 'react-i18next';
  import { usePageMetadata } from '@/hooks/usePageMetadata';

  function ToolPageLayout(props: ToolPageLayoutProps): ReactElement {
  	const { children } = props;
  	const { t } = useTranslation();

  	const location = useLocation();
  	const toolId = toolsData.find(tool => tool.url === location.pathname)?.id;
  	const toolName = toolId ? t(`tools.${toolId}`) : t('common.tool');

  	usePageMetadata({ title: toolName });

  	return (
  		<div className='flex min-h-full w-full flex-col'>
  			<main className='h-fit min-h-36 w-full flex-grow'>
  				<ToolPageHeader title={toolName} />
  				<section className='container mx-auto w-full px-4 py-8'>
  					{children}
  				</section>
  			</main>
  			<Footer />
  		</div>
  	);
  }

  interface ToolPageLayoutProps {
  	children: ReactNode;
  }

  export default ToolPageLayout;
  ```

- [ ] **Step 4：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

  预期：通过；暂不做运行时验证（后续统一做手工验收）。

- [ ] **Step 5：提交**

  ```powershell
  git add src/dev-tools-collection-web/index.html src/dev-tools-collection-web/src/routes/index.tsx src/dev-tools-collection-web/src/components/ToolPageLayout.tsx
  git commit -m "refactor: wire page metadata through usePageMetadata and drop dead state"
  ```

---

## Task 4：全局偏好区 — 重写 LanguageSwitcher

**Files：**
- Modify: `src/dev-tools-collection-web/src/components/LanguageSwitcher.tsx`

- [ ] **Step 1：替换 `LanguageSwitcher.tsx` 为单向实现**

  将文件内容替换为：

  ```tsx
  import { useTranslation } from 'react-i18next';
  import { Button } from '@/components/ui/button';

  const LANG_LABELS: Record<string, string> = {
  	en: '中文',
  	zh: 'English'
  };

  const LanguageSwitcher = () => {
  	const { i18n } = useTranslation();
  	const current = i18n.resolvedLanguage === 'en' ? 'en' : 'zh';
  	const next = current === 'en' ? 'zh' : 'en';

  	const handleClick = () => {
  		void i18n.changeLanguage(next);
  	};

  	return (
  		<Button
  			variant='ghost'
  			size='sm'
  			onClick={handleClick}
  			className='text-muted-foreground hover:text-foreground'
  		>
  			{LANG_LABELS[current]}
  		</Button>
  	);
  };

  export default LanguageSwitcher;
  ```

  关键变化：
  - 移除 `useState`、`useEffect`、`useToggle`；`i18n.resolvedLanguage` 为唯一真源。
  - 颜色从 `text-gray-500` 替换为语义 token，支持暗色模式。

- [ ] **Step 2：lint 校验**

  ```powershell
  pnpm lint
  ```

- [ ] **Step 3：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/components/LanguageSwitcher.tsx
  git commit -m "refactor: simplify LanguageSwitcher with single source of truth"
  ```

---

## Task 5：全局偏好区 — 新增 ThemeSwitcher

**Files：**
- Create: `src/dev-tools-collection-web/src/components/ThemeSwitcher.tsx`
- Modify: `src/dev-tools-collection-web/src/localization/en.ts`
- Modify: `src/dev-tools-collection-web/src/localization/zh.ts`

- [ ] **Step 1：在 `en.ts` 的 `common` 命名空间中追加主题相关文案**

  在 `common` 对象里追加三个 key，与现有 key 保持一致的风格与顺序（放在 `opensInNewTab` 之后，注意前一行加逗号）：

  ```ts
  opensInNewTab: 'opens in a new tab',
  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System'
  ```

- [ ] **Step 2：在 `zh.ts` 的 `common` 命名空间中追加对应中文文案**

  ```ts
  opensInNewTab: '在新标签页打开',
  theme: '主题',
  themeLight: '浅色',
  themeDark: '深色',
  themeSystem: '跟随系统'
  ```

- [ ] **Step 3：创建 `ThemeSwitcher.tsx`**

  写入：

  ```tsx
  import { useEffect, useState } from 'react';
  import { useTheme } from 'next-themes';
  import { useTranslation } from 'react-i18next';
  import {
  	Select,
  	SelectContent,
  	SelectItem,
  	SelectTrigger,
  	SelectValue
  } from '@/components/ui/select';

  type ThemeValue = 'light' | 'dark' | 'system';

  const VALUES: readonly ThemeValue[] = ['light', 'dark', 'system'] as const;

  function normalizeTheme(raw: string | undefined): ThemeValue {
  	return (VALUES as readonly string[]).includes(raw ?? '')
  		? (raw as ThemeValue)
  		: 'system';
  }

  const ThemeSwitcher = () => {
  	const { t } = useTranslation();
  	const { theme, setTheme } = useTheme();
  	const [mounted, setMounted] = useState(false);

  	useEffect(() => {
  		setMounted(true);
  	}, []);

  	const value = mounted ? normalizeTheme(theme) : 'system';

  	const labels: Record<ThemeValue, string> = {
  		light: t('common.themeLight'),
  		dark: t('common.themeDark'),
  		system: t('common.themeSystem')
  	};

  	return (
  		<Select
  			value={value}
  			onValueChange={next => setTheme(next)}
  			aria-label={t('common.theme')}
  		>
  			<SelectTrigger size='sm' className='h-8 min-w-[7rem]'>
  				<SelectValue placeholder={t('common.theme')} />
  			</SelectTrigger>
  			<SelectContent>
  				{VALUES.map(v => (
  					<SelectItem key={v} value={v}>
  						{labels[v]}
  					</SelectItem>
  				))}
  			</SelectContent>
  		</Select>
  	);
  };

  export default ThemeSwitcher;
  ```

  说明：
  - 通过 `mounted` 防止 SSR/水合不一致；项目为纯客户端应用，也顺手避免初次渲染闪烁。
  - 输入值经 `normalizeTheme` 归一化，异常值回退 `system`，满足设计文档的错误处理策略。

- [ ] **Step 4：lint 校验**

  ```powershell
  pnpm lint
  ```

- [ ] **Step 5：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/components/ThemeSwitcher.tsx src/dev-tools-collection-web/src/localization/en.ts src/dev-tools-collection-web/src/localization/zh.ts
  git commit -m "feat: add ThemeSwitcher with light/dark/system tri-state"
  ```

---

## Task 6：全局偏好区 — Footer 收纳主题切换并适配主题

**Files：**
- Modify: `src/dev-tools-collection-web/src/components/Footer.tsx`

- [ ] **Step 1：替换 `Footer.tsx`**

  将文件内容替换为：

  ```tsx
  import { useTranslation } from 'react-i18next';
  import LanguageSwitcher from './LanguageSwitcher';
  import ThemeSwitcher from './ThemeSwitcher';

  const Footer = () => {
  	const { t } = useTranslation();
  	const currentYear = new Date().getFullYear();

  	return (
  		<footer className='bg-muted/40 text-muted-foreground flex w-screen flex-col items-center justify-between gap-2 border-t px-4 py-3 shadow-sm sm:h-20 sm:flex-row sm:py-0'>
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

  关键变化：
  - 颜色 token 化（`bg-muted/40`、`text-muted-foreground`）以支持暗色。
  - 窄屏下改为纵向排列，避免主题选择器溢出。

- [ ] **Step 2：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

- [ ] **Step 3：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/components/Footer.tsx
  git commit -m "feat: host ThemeSwitcher in footer and tokenize footer colors"
  ```

---

## Task 7：工具元数据与搜索 — 去硬编码 + 中英文别名匹配

**Files：**
- Modify: `src/dev-tools-collection-web/src/data/tools.ts`
- Modify: `src/dev-tools-collection-web/src/components/SearchBar.tsx`

- [ ] **Step 1：重写 `data/tools.ts`**

  将文件内容替换为：

  ```ts
  import {
  	Clock,
  	Braces,
  	type LucideProps,
  	RotateCcwKey,
  	Code,
  	Link,
  	Hash,
  	QrCode,
  	FileCode,
  	Regex,
  	Globe
  } from 'lucide-react';
  import type { ForwardRefExoticComponent, RefAttributes } from 'react';
  import type { i18n as I18nInstance } from 'i18next';

  export interface Tool {
  	id: string;
  	icon: ForwardRefExoticComponent<
  		Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  	>;
  	url: string;
  	popular?: boolean;
  	/** 外链工具：存在时点击卡片在新标签页打开该 URL，不走站内路由 */
  	externalUrl?: string;
  }

  export const toolsData: Tool[] = [
  	{
  		id: 'json-formatter',
  		icon: Braces,
  		url: '/tools/json-formatter',
  		popular: true
  	},
  	{
  		id: 'timestamp',
  		icon: Clock,
  		url: '/tools/timestamp',
  		popular: true
  	},
  	{
  		id: 'uuid-generator',
  		icon: RotateCcwKey,
  		url: '/tools/uuid-generator',
  		popular: true
  	},
  	{
  		id: 'base64-codec',
  		icon: Code,
  		url: '/tools/base64-codec',
  		popular: true
  	},
  	{
  		id: 'url-codec',
  		icon: Link,
  		url: '/tools/url-codec',
  		popular: true
  	},
  	{
  		id: 'qrcode-generator',
  		icon: QrCode,
  		url: '/tools/qrcode-generator',
  		popular: true
  	},
  	{
  		id: 'hash-encoder',
  		icon: Hash,
  		url: '/tools/hash-encoder',
  		popular: true
  	},
  	{
  		id: 'html-preview',
  		icon: FileCode,
  		url: '/tools/html-preview',
  		popular: true
  	},
  	{
  		id: 'regex-tester',
  		icon: Regex,
  		url: '/tools/regex-tester',
  		popular: true
  	},
  	{
  		id: 'ip-info',
  		icon: Globe,
  		url: 'https://ipinfo.io/what-is-my-ip',
  		externalUrl: 'https://ipinfo.io/what-is-my-ip',
  		popular: true
  	}
  ];

  export const getPopularTools = (): Tool[] => {
  	return toolsData.filter(tool => tool.popular);
  };

  const SEARCH_LANGS = ['zh', 'en'] as const;

  function normalize(text: string): string {
  	return text.trim().toLowerCase();
  }

  /**
   * 构建工具在 zh/en 两种语言下的别名集合。
   * 缺失或返回 key 原值（未命中翻译）的候选词会被过滤掉，
   * 不会因单语缺失导致整条工具数据不可搜索。
   */
  function buildAliases(tool: Tool, i18nInstance: I18nInstance): string[] {
  	const key = `tools.${tool.id}`;
  	const aliases = new Set<string>();
  	for (const lang of SEARCH_LANGS) {
  		const translated = i18nInstance.getFixedT(lang)(key);
  		if (typeof translated === 'string' && translated && translated !== key) {
  			aliases.add(normalize(translated));
  		}
  	}
  	return [...aliases];
  }

  export const searchTools = (
  	query: string,
  	i18nInstance: I18nInstance
  ): Tool[] => {
  	const lower = normalize(query);
  	if (!lower) return [];
  	return toolsData.filter(tool =>
  		buildAliases(tool, i18nInstance).some(alias => alias.includes(lower))
  	);
  };
  ```

  关键变化：
  - 删除 `Tool.name` 字段。
  - 新增基于 i18n 实例的 `buildAliases` 与 `searchTools(query, i18n)`。
  - 过滤 `translated === key` 的缺失翻译回落。

- [ ] **Step 2：修改 `SearchBar.tsx` 以传入 i18n 实例**

  将文件内容替换为：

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
  			<div className='relative'>
  				<Search
  					className='text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 transform'
  					size={20}
  				/>
  				<Input
  					type='text'
  					placeholder={t('common.searchPlaceholder')}
  					className='bg-background/80 w-full rounded-lg border py-6 pr-4 pl-10 shadow-sm backdrop-blur-sm'
  					value={query}
  					onChange={e => setQuery(e.target.value)}
  				/>
  			</div>
  		</div>
  	);
  };

  export default SearchBar;
  ```

  关键变化：
  - 把原先写死的 `text-black` 与 `focus-visible:ring-white` 移除，交由 shadcn Input 的默认语义 token 处理，支持暗色。
  - 向 `searchTools` 传入 i18n 实例。

- [ ] **Step 3：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

  预期：通过；若有其他文件引用 `Tool.name` 或 `searchTools(query)` 旧签名，构建会报错，需按错误定位补齐。

- [ ] **Step 4：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/data/tools.ts src/dev-tools-collection-web/src/components/SearchBar.tsx
  git commit -m "fix: drop hardcoded tool names and support bilingual alias search"
  ```

---

## Task 8：页面级缺陷 — 修复 HTML 预览 Blob URL 泄漏

**Files：**
- Modify: `src/dev-tools-collection-web/src/routes/tools/html-preview.tsx`

- [ ] **Step 1：重写 `updatePreview` 与相关 `useEffect`**

  定位文件 `html-preview.tsx:150-201` 的整段 `updatePreview` 声明与紧随其后的 `useEffect(() => { updatePreview(code); }, [code, updatePreview])`，替换为以下内容：

  ```tsx
  	// Create a safe HTML preview
  	const [previewSrc, setPreviewSrc] = useState<string>('');

  	// 确保预览 HTML 带有 UTF-8 charset；Blob URL 生命周期由 useEffect 管理
  	useEffect(() => {
  		let processedHtml = code;

  		if (
  			!processedHtml.includes('<meta charset="utf-8"') &&
  			!processedHtml.includes('<meta charset="UTF-8"') &&
  			!processedHtml.includes('charset=utf-8') &&
  			!processedHtml.includes('charset=UTF-8')
  		) {
  			if (processedHtml.includes('<head>')) {
  				processedHtml = processedHtml.replace(
  					'<head>',
  					'<head>\n  <meta charset="UTF-8">'
  				);
  			} else if (processedHtml.includes('<html>')) {
  				processedHtml = processedHtml.replace(
  					'<html>',
  					'<html>\n<head>\n  <meta charset="UTF-8">\n</head>'
  				);
  			} else {
  				processedHtml =
  					'<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="UTF-8">\n</head>\n' +
  					processedHtml;
  			}
  		}

  		let objectUrl: string | null = null;
  		try {
  			const blob = new Blob([processedHtml], {
  				type: 'text/html;charset=UTF-8'
  			});
  			objectUrl = URL.createObjectURL(blob);
  			setPreviewSrc(objectUrl);
  		} catch {
  			// 预览 URL 生成失败时清空，避免展示陈旧预览
  			setPreviewSrc('');
  		}

  		return () => {
  			if (objectUrl) {
  				URL.revokeObjectURL(objectUrl);
  			}
  		};
  	}, [code]);
  ```

  说明：
  - 删除原先返回清理函数但被调用方丢弃的 `updatePreview` useCallback。
  - 每次 `code` 变更生成新 URL，cleanup 负责释放旧 URL；组件卸载时也会释放最后一个 URL。
  - 不改 iframe sandbox 语义。

- [ ] **Step 2：检查并确认不再有对旧 `updatePreview` 的引用**

  在 `html-preview.tsx` 中搜索 `updatePreview` 字样，应已无残留。如有，需一并删除。

- [ ] **Step 3：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

- [ ] **Step 4：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/routes/tools/html-preview.tsx
  git commit -m "fix: release html-preview blob url via effect cleanup to stop memory leak"
  ```

---

## Task 9：页面级缺陷 — Base64 文本编码分块

**Files：**
- Modify: `src/dev-tools-collection-web/src/routes/tools/base64-codec.tsx`

- [ ] **Step 1：新增分块工具函数**

  在文件顶部 `function RouteComponent() { ... }` 之前（紧接 `export const Route ...` 之后）插入：

  ```ts
  // 分块将 Uint8Array 转为 Base64，避免 String.fromCharCode(...) 展开大数组触发栈溢出
  function uint8ArrayToBase64(bytes: Uint8Array): string {
  	const chunkSize = 0x8000; // 32KB
  	let binary = '';
  	for (let i = 0; i < bytes.length; i += chunkSize) {
  		const chunk = bytes.subarray(i, i + chunkSize);
  		binary += String.fromCharCode.apply(
  			null,
  			Array.from(chunk) as unknown as number[]
  		);
  	}
  	return btoa(binary);
  }
  ```

- [ ] **Step 2：修改文本编码路径使用分块函数**

  定位原 `encodeBase64` 中：

  ```ts
  let base64String = btoa(String.fromCharCode(...data));
  ```

  替换为：

  ```ts
  let base64String = uint8ArrayToBase64(data);
  ```

- [ ] **Step 3：修改文件编码路径复用相同函数**

  定位原 `handleFileUpload` 中下列片段：

  ```ts
  // Convert bytes to base64 - using chunks to avoid call stack size exceeded
  let binary = '';
  const chunkSize = 1024;
  for (let i = 0; i < bytes.length; i += chunkSize) {
  	const chunk = bytes.slice(i, i + chunkSize);
  	binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  let base64String = btoa(binary);
  ```

  替换为：

  ```ts
  let base64String = uint8ArrayToBase64(bytes);
  ```

- [ ] **Step 4：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

- [ ] **Step 5：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/routes/tools/base64-codec.tsx
  git commit -m "fix: chunk large uint8array when base64-encoding to avoid stack overflow"
  ```

---

## Task 10：低风险残留清理

**Files：**
- Modify: `src/dev-tools-collection-web/src/routes/tools/qrcode-generator.tsx`
- Modify: `src/dev-tools-collection-web/src/routes/tools/timestamp.tsx`

- [ ] **Step 1：清理 `qrcode-generator.tsx` 中的 `console.error`**

  定位 `qrcode-generator.tsx` 中：

  ```ts
  } catch (error) {
  	console.error('QR code generation error:', error);
  	toast.error(t('qrcodeGenerator.generateError'));
  }
  ```

  替换为：

  ```ts
  } catch {
  	toast.error(t('qrcodeGenerator.generateError'));
  }
  ```

- [ ] **Step 2：统一 `timestamp.tsx` 的 clipboard Promise 处理**

  定位 `timestamp.tsx:67-70`：

  ```ts
  const copyTimestamp = () => {
  	navigator.clipboard.writeText(secondLevelTimestamp);
  	toast.success(t('timestampConverter.timestampCopied'));
  };
  ```

  替换为：

  ```ts
  const copyTimestamp = () => {
  	void navigator.clipboard.writeText(secondLevelTimestamp);
  	toast.success(t('timestampConverter.timestampCopied'));
  };
  ```

  对文件内其他使用 `navigator.clipboard.writeText(...)` 而未加 `void` 的地方做同样处理；不调整 toast 文案或其他逻辑。

- [ ] **Step 3：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

- [ ] **Step 4：提交**

  ```powershell
  git add src/dev-tools-collection-web/src/routes/tools/qrcode-generator.tsx src/dev-tools-collection-web/src/routes/tools/timestamp.tsx
  git commit -m "chore: drop stray console.error and void clipboard writes in timestamp tool"
  ```

---

## Task 11：死代码与未使用依赖清理

**Files：**
- Delete: `src/dev-tools-collection-web/src/App.tsx`
- Delete: `src/dev-tools-collection-web/src/assets/react.svg`
- Modify: `src/dev-tools-collection-web/package.json`

- [ ] **Step 1：确认无引用**

  ```powershell
  pnpm exec tsc -b
  ```

  预期：通过。随后用仓库搜索（IDE 或 ripgrep）确认 `App.tsx`、`react.svg`、`uuid` 模块、`html-react-parser` 模块、`@types/json-parse-better-errors` 均无业务引用。若发现引用，先停下来与用户沟通。

- [ ] **Step 2：删除死文件**

  ```powershell
  git rm src/dev-tools-collection-web/src/App.tsx src/dev-tools-collection-web/src/assets/react.svg
  ```

  说明：若 `src/assets/` 目录删空，pnpm/vite 不会介意；无需额外处理。

- [ ] **Step 3：移除未使用依赖**

  在 `src/dev-tools-collection-web` 执行：

  ```powershell
  pnpm remove uuid html-react-parser @types/json-parse-better-errors
  ```

  预期：`package.json` 与 `pnpm-lock.yaml` 均发生变化。

- [ ] **Step 4：lint 与 build 校验**

  ```powershell
  pnpm lint
  pnpm build
  ```

- [ ] **Step 5：提交**

  ```powershell
  git add src/dev-tools-collection-web/package.json src/dev-tools-collection-web/pnpm-lock.yaml
  git commit -m "chore: remove dead app entry, unused asset and unused dependencies"
  ```

  说明：`git rm` 已把删除登记到索引；若首次 `git commit` 时仍有未提交的删除，追加 `git add -A src/dev-tools-collection-web/src` 后再提交一次。

---

## Task 12：格式化与最终验收

- [ ] **Step 1：对本轮触达文件执行 prettier check**

  在 `src/dev-tools-collection-web` 执行：

  ```powershell
  pnpm exec prettier --check src/hooks/usePageMetadata.ts src/main.tsx src/routes/__root.tsx src/routes/index.tsx src/components/ToolPageLayout.tsx src/components/LanguageSwitcher.tsx src/components/ThemeSwitcher.tsx src/components/Footer.tsx src/components/SearchBar.tsx src/data/tools.ts src/routes/tools/html-preview.tsx src/routes/tools/base64-codec.tsx src/routes/tools/qrcode-generator.tsx src/routes/tools/timestamp.tsx src/localization/en.ts src/localization/zh.ts
  ```

  预期：全部通过。若报告问题，执行一次 `pnpm exec prettier --write <files...>` 后重新 check，并在最后一次 commit 内补入。

- [ ] **Step 2：最终 lint 与 build**

  ```powershell
  pnpm lint
  pnpm build
  ```

- [ ] **Step 3：手工验收（按设计文档条目）**

  在本地开发服务器（`pnpm dev`）与生产构建预览（`pnpm preview`）下分别确认：

  - 中文界面搜“JSON”“时间”均命中对应工具；英文界面搜“json”“time”“Base64”“regex”也均命中。
  - 切换语言后，浏览器标签页标题与 `<html lang>` 同步变化；首页标题为站点名，工具页为 `工具名 | 站点名`。
  - 主题在浅色/深色/跟随系统三态间切换：刷新后仍保持；`sonner` toast 外观跟随主题。
  - 开发环境可见 Router Devtools；`pnpm preview` 下 DOM 中不再出现 Devtools。
  - HTML 预览工具连续编辑不出现明显内存增长（DevTools Performance/Memory 抽查 objectUrl 数量稳定）；预览结果正常刷新。
  - Base64 文本编码对较大文本（例如粘贴一段 1–2MB 文本）不再报错；文件编码行为不变。
  - `src/App.tsx`、`src/assets/react.svg` 已在工作区中消失；`package.json` 不再出现 `uuid`、`html-react-parser`、`@types/json-parse-better-errors`。

- [ ] **Step 4：更新文档并提交**

  更新 `.agentdocs/workflow/260423-fix-p0-p1-issues.md` 的 TODO 列表为全部勾选；将“当前任务文档”从 `.agentdocs/index.md` 的列表中移除，把两个文档一并移入 `.agentdocs/workflow/done/`。

  ```powershell
  mkdir .agentdocs/workflow/done
  git mv .agentdocs/workflow/260423-fix-p0-p1-issues.md .agentdocs/workflow/done/260423-fix-p0-p1-issues.md
  git mv .agentdocs/workflow/260423-fix-p0-p1-plan.md .agentdocs/workflow/done/260423-fix-p0-p1-plan.md
  # 再更新 .agentdocs/index.md，移除“当前任务文档”下的相关条目
  git add .agentdocs/index.md
  git commit -m "docs: archive p0/p1 fix workflow after verification"
  ```

---

## 回滚策略

- 每个 Task 为独立 commit，必要时用 `git revert <commit>` 回滚单点。
- 若 Task 7 因第三方引用遗漏导致 build 失败，优先在同一 commit 内补齐引用；不拆成两次不完整提交。
- 若 `pnpm remove` 后 lock 出现无法恢复的异常，可用 `git checkout -- pnpm-lock.yaml && pnpm install` 还原。

## 自检记录

- 规格覆盖：P0/P1 设计条目与 Task 1–12 一一对应（元信息 hook、ThemeProvider、Devtools 隔离、搜索去硬编码与双语匹配、Blob 泄漏、Base64 分块、死代码与未使用依赖、低风险残留清理、主题适配边界）。
- 占位符：已手动复查无 “TBD/TODO/待补/类似前一步” 等模糊项。
- 类型与签名一致性：`Tool` 接口移除 `name` 字段后，所有旧消费者（`ToolCard` 已使用 `t(\`tools.${tool.id}\`)`，`App.tsx` 在 Task 11 删除）均不再依赖它；`searchTools` 新签名在 `SearchBar.tsx` 中同步更新。
- 样式一致性：Footer、LanguageSwitcher、SearchBar 均改为语义 token；未扩展到工具页面内部的大规模改色，符合设计文档第 5 节主题适配边界。
