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

	const labels: Record<ThemeValue, string> = {
		light: t('common.themeLight'),
		dark: t('common.themeDark'),
		system: t('common.themeSystem')
	};

	return (
		<Select
			value={normalizeTheme(theme)}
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
