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
				<section className='relative overflow-hidden bg-[oklch(0.97_0.03_250)] py-16 md:py-20 dark:bg-[oklch(0.2_0.04_260)]'>
					{/* 柔和光晕 blob —— 增强明快感但保持扁平 */}
					<div
						aria-hidden='true'
						className='pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-400/30 blur-3xl dark:bg-blue-500/15'
					/>
					<div
						aria-hidden='true'
						className='pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl dark:bg-cyan-500/10'
					/>

					<div className='relative container mx-auto px-4 text-center'>
						<div className='mb-3 flex flex-row items-center justify-center gap-4'>
							<img
								src='/icon.jpg'
								className='size-12 rounded-lg'
								alt='icon-image'
							/>
							<h1 className='text-foreground text-3xl font-semibold tracking-tight md:text-4xl'>
								{t('common.toolbox')}
							</h1>
						</div>
						<p className='text-muted-foreground mb-8 text-sm md:text-base'>
							{t('common.tagline')}
						</p>
						<SearchBar onSearchResults={handleSearchResults} />
					</div>
				</section>

				<section className='container mx-auto px-4 py-10'>
					{searchResults.length > 0 ? (
						<div>
							<h2 className='text-foreground mb-5 text-2xl font-semibold'>
								{t('common.searchResults')}
							</h2>
							<div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
								{searchResults.map(tool => (
									<ToolCard key={tool.id} tool={tool} />
								))}
							</div>
						</div>
					) : (
						<div>
							<h2 className='text-foreground mb-5 text-2xl font-semibold'>
								{t('common.allTools')}
							</h2>
							<div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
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
