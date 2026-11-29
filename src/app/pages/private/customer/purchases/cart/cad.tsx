import { useEffect, useState } from 'react';
import { useQuery } from '@customcads/react-sdk';
import { getCadType } from '@/lib/cad';
import * as file from '@/lib/utils/file';
import { useFetchCad } from '@/app/hooks/features/cads/useFetchCad';
import { useCustomerTranslations } from '@/app/hooks/locales/translations/pages/private';
import { Button } from '@/app/components/ui';
import Preview from '@/app/components/cad';
import PopupOrTooltip from '@/app/components/popup-or-tooltip';

type Props = { cadId: string; name: string; block: boolean };
const Cad = ({ cadId, name, block }: Props) => {
	const [shouldFetch, setShouldFetch] = useState(false);
	const enableFetch = () => !block && setShouldFetch(true);

	const [shouldDownload, setShouldDownload] = useState(false);
	const triggerDownload = () => {
		if (block) return;
		enableFetch();
		setShouldDownload(true);
	};

	const { blobUrl } = useFetchCad(cadId, 'PurchasedCart', shouldFetch);
	const { data: cad } = useQuery(
		({ cads }) => cads.single({ id: cadId }),
		shouldFetch,
	);

	useEffect(() => {
		if (shouldDownload && cad && blobUrl) {
			setShouldDownload(false);
			file.download({
				url: blobUrl,
				name: `${name}.${getCadType(cad.contentType as never)}`,
			});
		}
	}, [block, shouldDownload, cad, blobUrl]);

	const tPurchases = useCustomerTranslations('purchases');

	return (
		<>
			<PopupOrTooltip
				mode='tooltip'
				trigger={
					<Button
						tag='span'
						size='sm'
						variant='success'
						onClick={triggerDownload}
						disabled={block}
					>
						{tPurchases('download-cad')}
					</Button>
				}
				tip={tPurchases('tip-cad')}
				disabled={block}
			/>

			<PopupOrTooltip
				mode='popup'
				trigger={
					<Button
						tag='span'
						size='sm'
						onMouseEnter={enableFetch}
						disabled={block}
					>
						{tPurchases('preview-cad')}
					</Button>
				}
				content={
					<aside className='bg-popover w-full h-full rounded-xl overflow-clip'>
						<Preview cadId={cadId} type='purchase' />
					</aside>
				}
				tip={tPurchases('tip-cad')}
				disabled={block}
			/>
		</>
	);
};

export default Cad;
