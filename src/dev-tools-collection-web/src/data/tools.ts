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
