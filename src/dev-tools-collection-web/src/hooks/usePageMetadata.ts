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
