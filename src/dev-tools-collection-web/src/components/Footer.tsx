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
