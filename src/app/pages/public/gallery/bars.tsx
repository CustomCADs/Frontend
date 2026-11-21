import { useState } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { useQuery } from '@customcads/react-sdk';
import { SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFormTranslations } from '@/app/hooks/locales/translations/components';
import Categories from '@/app/components/search/categories';
import Searchbar from '@/app/components/search/searchbar';
import Sortings from '@/app/components/search/sortings';
import { Button } from '@/app/components/ui';
import Tags from './tags';
import Preview from './preview';

const Route = getRouteApi('/_public/gallery/');

const Bars = () => {
	const tPlaceholders = useFormTranslations('placeholders');

	const navigate = Route.useNavigate();
	const search = Route.useSearch();

	const { data: sortings } = useQuery(
		({ products }) => products.gallery.sortings,
	);
	const { data: tags } = useQuery(({ tags }) => tags.all);

	const [showAdditionalBars, setShowAdditionalBars] = useState(false);

	return (
		<div className='flex flex-col gap-y-8'>
			<section className='flex flex-wrap justify-center items-center gap-x-8 md:gap-x-16 gap-y-8'>
				<article>
					<Categories
						getCategory={() => search.categoryName}
						updateCategory={(category) => {
							navigate({
								search: (prev) => ({
									...prev,
									categoryName: category?.name,
								}),
							});
						}}
					/>
				</article>
				<article className='w-full text-center -order-1 md:w-auto md:order-0'>
					<Searchbar
						preview={(search) => <Preview name={search} />}
						placeholder={tPlaceholders('search-products')}
						getSearch={() => search.name}
						updateSearch={(name) => {
							navigate({
								search: (prev) => ({
									...prev,
									// eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
									name: name || undefined,
								}),
							});
						}}
					/>
				</article>
				<article>
					<Sortings
						sortings={sortings}
						getSorting={() => ({
							type: search.sortingType,
							direction: search.sortingDirection,
						})}
						updateSorting={({ type, direction }) => {
							navigate({
								search: (prev) => ({
									...prev,
									sortingType: type ?? prev.sortingType,
									sortingDirection: direction,
								}),
							});
						}}
					/>
				</article>
				<Button
					variant={showAdditionalBars ? 'default' : 'outline'}
					size='lg'
					onClick={() => setShowAdditionalBars((prev) => !prev)}
					className='transition-all duration-200'
				>
					<SlidersHorizontal className='size-6' />
				</Button>
			</section>
			<section
				className={cn(
					'grid transition-[grid-template-rows,opacity,transform] duration-750 ease-in-out',
					showAdditionalBars
						? 'opacity-100 grid-rows-[1fr]'
						: 'opacity-0 grid-rows-[0fr]',
				)}
			>
				<div className='overflow-hidden flex flex-col md:flex-row justify-center items-center gap-x-8 md:gap-x-16 gap-y-8'>
					<article>
						<Tags
							getTags={() => search.tags}
							updateTags={(tags) => {
								navigate({
									search: (prev) => ({ ...prev, tags }),
								});
							}}
						>
							{tags?.map((x) => x.name)}
						</Tags>
					</article>
				</div>
			</section>
		</div>
	);
};

export default Bars;
