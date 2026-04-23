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
			<div className='relative'>
				<Search
					className='text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 transform'
					size={20}
				/>
				<Input
					type='text'
					placeholder={t('common.searchPlaceholder')}
					className='bg-background/80 w-full rounded-lg border py-6 pr-4 pl-10 shadow-sm backdrop-blur-sm'
					value={query}
					onChange={e => setQuery(e.target.value)}
				/>
			</div>
		</div>
	);
};

export default SearchBar;
