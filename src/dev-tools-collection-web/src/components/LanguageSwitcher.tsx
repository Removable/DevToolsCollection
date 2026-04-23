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
