import { ApiResult } from '@customcads/react-sdk';
import { cn } from '@/lib/utils';
import Cart from './cart';
import Empty from './empty';
import { Purchase } from '.';

type Props = {
	purchases: ApiResult<Purchase>;
};
const List = ({ purchases }: Props) => {
	if (!purchases.count) return <Empty media title description link />;

	return (
		<ul
			className={cn(
				'grid', // common
				'grid-cols-1 gap-y-12', // mobile
				'lg:grid-cols-3 lg:gap-x-10 lg:gap-y-10', // non-mobile
			)}
		>
			{purchases.items
				.filter((x) => x.type === 'cart')
				.map((x) => (
					<li key={x.id}>
						<Cart cartId={x.id} />
					</li>
				))}
		</ul>
	);
};

export default List;
