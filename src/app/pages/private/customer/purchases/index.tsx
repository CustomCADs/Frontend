import { ApiResult, useSuspenseQuery } from '@customcads/react-sdk';
import { getRouteApi } from '@tanstack/react-router';
import { cn } from '@/lib/utils';
import { useCustomerTranslations } from '@/app/hooks/locales/translations/pages/private';
import * as page from '@/app/utils/page';
import Bars from './bars';
import Pagination from './bars/pagination';
import List from './list';

export type Purchase =
	| { type: 'cart'; id: string }
	| { type: 'custom'; id: string };
const Route = getRouteApi('/_private/purchases');

const Purchases = () => {
	const { requestParams: cartParams } = Route.useLoaderData();
	const { data: cartResult } = useSuspenseQuery(({ purchasedCarts }) =>
		purchasedCarts.all(cartParams),
	);

	const result: ApiResult<Purchase> = {
		count: cartResult.count,
		items: cartResult.items.map((x) => ({ ...x, type: 'cart' as const })),
	};
	const tPurchases = useCustomerTranslations('purchases');

	return (
		<div className={cn(page.className, 'gap-y-12 justify-between')}>
			<Bars>
				<h3 className='font-extrabold md:text-3xl text-2xl text-nowrap'>
					{tPurchases('title')}
				</h3>
			</Bars>
			<List purchases={result} />
			{result.count !== 0 && <Pagination count={result.count} />}
		</div>
	);
};

export default Purchases;
