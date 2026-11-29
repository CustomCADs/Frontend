import { type Fingerprint } from '@customcads/react-sdk';
import { useCommonTranslations } from '@/app/hooks/locales/translations/common';
import * as dateTime from '@/app/utils/date-time';
import Remove from './remove';

type Props = { fingerprint: Fingerprint };
const Item = ({ fingerprint }: Props) => {
	const tTime = useCommonTranslations('time');
	return (
		<div className='py-2 text-lg flex justify-between gap-x-6 text-nowrap'>
			<p className='grow flex justify-between gap-x-2 text-nowrap'>
				<span className='grow font-bold'>{fingerprint.device}</span>
				<span>
					{dateTime.formatRelative({
						date: fingerprint.issuedAt,
						limit: 'hour',
						tTime,
					})}
				</span>
			</p>
			<Remove id={fingerprint.id} allow={fingerprint.deleteAllowed} />
		</div>
	);
};

export default Item;
