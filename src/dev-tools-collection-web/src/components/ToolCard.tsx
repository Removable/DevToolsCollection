import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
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
		hoverBorder:
			'group-hover:border-blue-300 dark:group-hover:border-blue-500/40',
		hoverShadow: 'group-hover:shadow-blue-500/10'
	},
	amber: {
		iconBg: 'bg-amber-100 dark:bg-amber-500/15',
		iconText: 'text-amber-600 dark:text-amber-400',
		hoverBorder:
			'group-hover:border-amber-300 dark:group-hover:border-amber-500/40',
		hoverShadow: 'group-hover:shadow-amber-500/10'
	},
	violet: {
		iconBg: 'bg-violet-100 dark:bg-violet-500/15',
		iconText: 'text-violet-600 dark:text-violet-400',
		hoverBorder:
			'group-hover:border-violet-300 dark:group-hover:border-violet-500/40',
		hoverShadow: 'group-hover:shadow-violet-500/10'
	},
	cyan: {
		iconBg: 'bg-cyan-100 dark:bg-cyan-500/15',
		iconText: 'text-cyan-600 dark:text-cyan-400',
		hoverBorder:
			'group-hover:border-cyan-300 dark:group-hover:border-cyan-500/40',
		hoverShadow: 'group-hover:shadow-cyan-500/10'
	},
	indigo: {
		iconBg: 'bg-indigo-100 dark:bg-indigo-500/15',
		iconText: 'text-indigo-600 dark:text-indigo-400',
		hoverBorder:
			'group-hover:border-indigo-300 dark:group-hover:border-indigo-500/40',
		hoverShadow: 'group-hover:shadow-indigo-500/10'
	},
	pink: {
		iconBg: 'bg-pink-100 dark:bg-pink-500/15',
		iconText: 'text-pink-600 dark:text-pink-400',
		hoverBorder:
			'group-hover:border-pink-300 dark:group-hover:border-pink-500/40',
		hoverShadow: 'group-hover:shadow-pink-500/10'
	},
	emerald: {
		iconBg: 'bg-emerald-100 dark:bg-emerald-500/15',
		iconText: 'text-emerald-600 dark:text-emerald-400',
		hoverBorder:
			'group-hover:border-emerald-300 dark:group-hover:border-emerald-500/40',
		hoverShadow: 'group-hover:shadow-emerald-500/10'
	},
	orange: {
		iconBg: 'bg-orange-100 dark:bg-orange-500/15',
		iconText: 'text-orange-600 dark:text-orange-400',
		hoverBorder:
			'group-hover:border-orange-300 dark:group-hover:border-orange-500/40',
		hoverShadow: 'group-hover:shadow-orange-500/10'
	},
	fuchsia: {
		iconBg: 'bg-fuchsia-100 dark:bg-fuchsia-500/15',
		iconText: 'text-fuchsia-600 dark:text-fuchsia-400',
		hoverBorder:
			'group-hover:border-fuchsia-300 dark:group-hover:border-fuchsia-500/40',
		hoverShadow: 'group-hover:shadow-fuchsia-500/10'
	},
	sky: {
		iconBg: 'bg-sky-100 dark:bg-sky-500/15',
		iconText: 'text-sky-600 dark:text-sky-400',
		hoverBorder:
			'group-hover:border-sky-300 dark:group-hover:border-sky-500/40',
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
			className={cn(
				'bg-card border-border/60 relative h-full rounded-2xl border transition-all duration-200',
				'group-hover:-translate-y-0.5 group-hover:shadow-lg',
				palette.hoverBorder,
				palette.hoverShadow
			)}
		>
			{isExternal && (
				<ExternalLink
					className='text-muted-foreground/60 absolute top-2.5 right-2.5 h-3.5 w-3.5'
					aria-hidden='true'
				/>
			)}
			<CardContent className='p-5'>
				<div className='flex flex-col items-center'>
					<div className={`mb-3.5 rounded-xl p-3.5 ${palette.iconBg}`}>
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
