import { useEffect, useState } from 'react';
import { useQuery } from '@customcads/react-sdk';
import { getCadType } from '@/lib/cad';
import * as file from '@/lib/utils/file';
import { useFetchCad } from '@/app/hooks/features/cads/useFetchCad';
import { useCustomerTranslations } from '@/app/hooks/locales/translations/pages/private';
import { Button } from '@/app/components/ui';
import Preview from '@/app/components/cad';
import PopupOrTooltip from '@/app/components/popup-or-tooltip';

type Props = {
	cadId: string;
	customizationId: string | null;
	name: string;
	block: boolean;
};
const Cad = (props: Props) => {
	const [shouldFetch, setShouldFetch] = useState(false);
	const enableFetch = () => !props.block && setShouldFetch(true);

	const [shouldDownload, setShouldDownload] = useState(false);
	const triggerDownload = () => {
		if (props.block) return;
		enableFetch();
		setShouldDownload(true);
	};

	const { blobUrl } = useFetchCad(props.cadId, 'PurchasedCart', shouldFetch);
	const { data: cad } = useQuery(
		({ cads }) => cads.single({ id: props.cadId }),
		shouldFetch,
	);

	useEffect(() => {
		if (shouldDownload && cad && blobUrl) {
			setShouldDownload(false);
			file.download({
				url: blobUrl,
				name: `${props.name}.${getCadType(cad.contentType as never)}`,
			});
		}
	}, [props.block, shouldDownload, cad, blobUrl]);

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
						disabled={props.block}
					>
						{tPurchases('download-cad')}
					</Button>
				}
				tip={tPurchases('tip-cad')}
				disabled={props.block}
			/>

			<PopupOrTooltip
				mode='popup'
				trigger={
					<Button
						tag='span'
						size='sm'
						onMouseEnter={enableFetch}
						disabled={props.block}
					>
						{tPurchases('preview-cad')}
					</Button>
				}
				content={
					<aside className='bg-popover w-full h-full rounded-xl overflow-clip'>
						<Preview type='cart' {...props} />
					</aside>
				}
				tip={tPurchases('tip-cad')}
				disabled={props.block}
				title='CAD Preview'
				description='Renders the 3D Model in a Dialog window'
			/>
		</>
	);
};

export default Cad;
