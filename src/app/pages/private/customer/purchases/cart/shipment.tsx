import { useQuery, useMutation } from '@customcads/react-sdk';
import { useCustomerTranslations } from '@/app/hooks/locales/translations/pages/private';
import PopupOrTooltip from '@/app/components/popup-or-tooltip';
import { Button } from '@/app/components/ui';

const getSpeedyLink = (referenceId?: string) =>
	referenceId &&
	`https://www.speedy.bg/en/track-shipment?shipmentNumber=${referenceId}`;

type Props = { shipmentId: string; paid: boolean };
const Shipment = ({ shipmentId, paid }: Props) => {
	const { data: shipment } = useQuery(
		({ shipments }) => shipments.single({ id: shipmentId }),
		paid,
	);
	const { data: reference } = useQuery(
		({ shipments }) => shipments.reference({ shipmentId }),
		paid,
	);

	const { mutateAsync: cancelAsync } = useMutation(
		({ shipments }) => shipments.cancel,
	);
	const tPurchases = useCustomerTranslations('purchases');

	// TODO: expand into a popup and reset purchases query
	const cancel = () => {
		if (!paid) return;
		if (!confirm('Are you sure you want to cancel your shipment?')) return;
		cancelAsync({ id: shipmentId, comment: '' });
	};

	const is = {
		cancelled: shipment?.status === 'Cancelled',
		delivered: shipment?.status === 'Delivered',
	};
	const disabled = !paid || is.cancelled;

	return (
		<div className='flex items-center gap-x-4'>
			<PopupOrTooltip
				mode='tooltip'
				trigger={
					<Button
						tag='span'
						variant='link'
						className='bg-card'
						disabled={disabled}
					>
						<a href={getSpeedyLink(reference?.id)} target='_blank'>
							{tPurchases('track-shipment')}
						</a>
					</Button>
				}
				tip={tPurchases('tip-shipment')}
				disabled={disabled}
			/>
			<PopupOrTooltip
				mode='tooltip'
				trigger={
					<Button
						tag='span'
						variant='destructive'
						onClick={cancel}
						disabled={disabled || is.delivered}
					>
						{tPurchases('cancel-shipment')}
					</Button>
				}
				tip={tPurchases('tip-shipment')}
				disabled={disabled}
			/>
		</div>
	);
};

export default Shipment;
