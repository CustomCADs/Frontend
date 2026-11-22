import { useQuery } from '@customcads/react-sdk';
import { CalendarFold, ReceiptEuro } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMoneyFormatter } from '@/app/hooks/locales/useMoneyFormatter';
import { useCustomerTranslations } from '@/app/hooks/locales/translations/pages/private';
import { useCommonTranslations } from '@/app/hooks/locales/translations/common';
import { Button, tooltip } from '@/app/components/ui';
import * as dateTime from '@/app/utils/date-time';
import Item from './item';
import Shipment from './shipment';

type Props = { cartId: string };
const Cart = ({ cartId }: Props) => {
	const tPurchases = useCustomerTranslations('purchases');
	const format = useMoneyFormatter();

	const { data: cart } = useQuery(({ purchasedCarts }) =>
		purchasedCarts.single({ id: cartId }),
	);
	const tTime = useCommonTranslations('time');

	if (!cart) return;

	return (
		<article
			className={cn(
				'bg-accent text-accent-foreground border-2 p-4 rounded-sm shadow-primary shadow-lg',
				'flex flex-col gap-y-2',
			)}
		>
			<section className='flex justify-between'>
				<p className='flex gap-x-1'>
					<ReceiptEuro />
					<span>{format(cart.total)}</span>
				</p>
				<p className='flex gap-x-1'>
					<CalendarFold />
					<tooltip.Root>
						<tooltip.Trigger>
							{dateTime.formatRelative({
								date: cart.purchasedAt,
								tTime,
							})}
						</tooltip.Trigger>
						<tooltip.Content>
							{dateTime.format({ date: cart.purchasedAt })}
						</tooltip.Content>
					</tooltip.Root>
				</p>
			</section>
			<section className='px-6 py-4 flex gap-x-8 overflow-x-scroll overflow-y-hidden has-[.scale-100:hover]:overflow-x-hidden scrollbar-none'>
				{cart.items.slice(0, 3).map((x) => (
					<Item
						key={x.cartId + x.productId}
						item={x}
						paid={cart.paymentStatus === 'Completed'}
					/>
				))}
			</section>
			<footer className='flex justify-center'>
				{!!cart.shipmentId ? (
					<Shipment
						shipmentId={cart.shipmentId}
						paid={cart.paymentStatus === 'Completed'}
					/>
				) : (
					<Button variant='link' className='bg-card' disabled>
						<span>{tPurchases('no-shipment')}</span>
					</Button>
				)}
			</footer>
		</article>
	);
};

export default Cart;
