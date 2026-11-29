import { Link } from '@tanstack/react-router';
import { PurchasedCartItem, useQuery } from '@customcads/react-sdk';
import { Truck, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMoneyFormatter } from '@/app/hooks/locales/useMoneyFormatter';
import { useCustomerTranslations } from '@/app/hooks/locales/translations/pages/private';
import PresignedImage from '@/app/components/image';
import { Button } from '@/app/components/ui';
import Cad from './cad';

type Props = { item: PurchasedCartItem; paid: boolean };
const Item = ({ item, paid }: Props) => {
	const tPurchases = useCustomerTranslations('purchases');
	const format = useMoneyFormatter();

	const { data: product } = useQuery(({ products }) =>
		products.gallery.single({ id: item.productId, viewed: false }),
	);
	if (!product) return;

	return (
		<section
			className={cn(
				'max-h-72 bg-secondary text-secondary-foreground border rounded-lg shadow-primary shadow-sm',
				'flex flex-col justify-between gap-y-4 p-4',
				// 'hover:brightness-80 hover:shadow-lg transition-normal duration-300',
			)}
		>
			<header className='flex justify-between items-center gap-x-10'>
				<span className='text-lg sm:text-xl truncate font-bold'>
					{product.name}
				</span>
				{item.forDelivery && (
					<div className='flex items-center gap-x-1 text-sm text-green-400 text-nowrap'>
						<Truck className='size-4' />
						<span>{tPurchases('for-delivery')}</span>
					</div>
				)}
			</header>
			<main>
				<PresignedImage
					id='item-image'
					request={{ id: product.imageId, relationType: 'Product' }}
					enabled={!!product}
					className={cn(
						'w-full max-h-30 object-cover rounded-sm select-none',
						'scale-100 hover:scale-160 hover:max-h-52 transition-normal duration-200 delay-0 hover:delay-200',
					)}
					skeleton='w-2xs h-30'
				/>
			</main>
			<footer className='grid gap-y-4'>
				<article className='flex justify-around items-center gap-x-10'>
					<div className='flex items-center select-none'>
						<X className='size-3.5' />
						{item.quantity}
					</div>
					<Button size='sm' variant='link' className='bg-background'>
						<Link
							to='/gallery/$id'
							params={{ id: item.productId }}
							preloadDelay={250}
						>
							{tPurchases('original-product')}
						</Link>
					</Button>
					<div className='flex gap-x-2 select-none'>
						{format(item.price)}
					</div>
				</article>
				<article className='flex justify-between items-center'>
					<Cad cadId={item.cadId} name={product.name} block={!paid} />
				</article>
			</footer>
		</section>
	);
};

export default Item;
