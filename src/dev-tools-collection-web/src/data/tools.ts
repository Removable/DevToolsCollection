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
