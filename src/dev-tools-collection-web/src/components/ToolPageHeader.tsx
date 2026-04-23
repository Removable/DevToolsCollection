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
						<span className='text-sm font-medium'>{t('common.home')}</span>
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
