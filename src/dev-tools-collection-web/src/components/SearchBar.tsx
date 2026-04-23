import { useEffect, useState } from 'react';
import { searchTools, type Tool } from '@/data/tools.ts';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input.tsx';
import { useTranslation } from 'react-i18next';

interface SearchBarProps {
	onSearchResults: (results: Tool[]) => void;
}

const SearchBar = ({ onSearchResults }: SearchBarProps) => {
	const { t, i18n } = useTranslation();
	const [query, setQuery] = useState<string>('');

	useEffect(() => {
		const delayDebounce = setTimeout(() => {
			if (query) {
				onSearchResults(searchTools(query, i18n));
			} else {
				onSearchResults([]);
			}
		}, 300);

		return () => clearTimeout(delayDebounce);
	}, [query, onSearchResults, i18n]);

	return (
		<div className='relative mx-auto w-full max-w-3xl'>
			<div className='group relative'>
				<Search
					className='text-muted-foreground group-focus-within:text-primary pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 transform transition-colors duration-200'
					size={20}
				/>
				<Input
					type='text'
					placeholder={t('common.searchPlaceholder')}
					className='bg-background border-border/60 focus-visible:border-primary focus-visible:ring-primary/20 shadow-primary/5 h-14 w-full rounded-2xl border py-6 pr-4 pl-12 text-base shadow-lg transition-all duration-200 focus-visible:ring-4'
					value={query}
					onChange={e => setQuery(e.target.value)}
				/>
			</div>
		</div>
	);
};

export default SearchBar;
