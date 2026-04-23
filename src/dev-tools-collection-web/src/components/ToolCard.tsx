import { Card, CardContent } from '@/components/ui/card';
import type { Tool } from '../data/tools';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';

interface ToolCardProps {
	tool: Tool;
}

const ToolCard = ({ tool }: ToolCardProps) => {
	const { t } = useTranslation();
	const label = t(`tools.${tool.id}`);
	const isExternal = Boolean(tool.externalUrl);

	const cardContent = (
		<Card className='hover:border-primary/30 bg-card/50 relative h-full backdrop-blur-[1px] transition-all duration-200 hover:shadow-md'>
			{isExternal && (
				<ExternalLink
					className='text-muted-foreground absolute top-2 right-2 h-3.5 w-3.5'
					aria-hidden='true'
				/>
			)}
			<CardContent className='p-4'>
				<div className='flex flex-col items-center'>
					<div className='bg-accent/70 border-border/50 mb-3 rounded-lg border p-3 shadow-sm'>
						<tool.icon className='text-primary h-5 w-5' />
					</div>
					<h3 className='text-center font-mono text-base font-medium'>
						{label}
					</h3>
				</div>
			</CardContent>
		</Card>
	);

	if (isExternal) {
		return (
			<a
				href={tool.externalUrl}
				target='_blank'
				rel='noopener noreferrer'
				className='block'
				aria-label={`${label} (${t('common.opensInNewTab')})`}
			>
				{cardContent}
			</a>
		);
	}

	return (
		<Link to={tool.url} className='block'>
			{cardContent}
		</Link>
	);
};

export default ToolCard;
