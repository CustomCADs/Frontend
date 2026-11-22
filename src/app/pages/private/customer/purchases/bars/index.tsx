import { useState } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { useQuery } from '@customcads/react-sdk';
import { SlidersHorizontal } from 'lucide-react';
import { Children } from '@/types/react';
import { cn } from '@/lib/utils';
import Sortings from '@/app/components/search/sortings';
import Statuses from '@/app/components/search/statuses';
import { Button, DatePicker } from '@/app/components/ui';
import DeliveryToggle from './delivery-toggle';

const Route = getRouteApi('/_private/purchases');

const Bars = ({ children }: Children) => {
	const navigate = Route.useNavigate();
	const search = Route.useSearch();

	const { data: sortings } = useQuery(
		({ purchasedCarts }) => purchasedCarts.sortings,
	);
	const { data: statuses } = useQuery(
		({ purchasedCarts }) => purchasedCarts.paymentStatuses,
	);
	const [showAdditionalBars, setShowAdditionalBars] = useState(false);

	return (
		<div className='flex flex-col gap-y-8'>
			<section className='flex flex-wrap justify-center items-center gap-x-8 lg:gap-x-16 gap-y-8'>
				<article>
					<Statuses
						initial='Payment status'
						statuses={statuses}
						getStatus={() => search.paymentStatus}
						updateStatus={(paymentStatus) => {
							navigate({
								search: (prev) => ({ ...prev, paymentStatus }),
							});
						}}
					/>
				</article>
				<article className='w-full text-center -order-1 lg:w-auto lg:order-0'>
					{children}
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
				<div className='overflow-hidden flex flex-col lg:flex-row justify-center items-center gap-x-8 lg:gap-x-16 gap-y-8'>
					<article>
						<DeliveryToggle
							value={search.delivery ?? 'off'}
							onChange={(delivery) =>
								navigate({
									search: (prev) => ({ ...prev, delivery }),
								})
							}
						/>
					</article>
					<article>
						<DatePicker
							getRange={() => ({
								from: search.start
									? new Date(search.start)
									: undefined,
								to: search.end
									? new Date(search.end)
									: undefined,
							})}
							getLabel={(range) =>
								`Purchased between ${range.start} and ${range.end}`
							}
							onRangeChosen={(range) =>
								navigate({
									search: (prev) => ({ ...prev, ...range }),
								})
							}
						/>
					</article>
				</div>
			</section>
		</div>
	);
};

export default Bars;
