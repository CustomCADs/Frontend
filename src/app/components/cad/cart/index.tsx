import { useQuery } from '@customcads/react-sdk';
import { getCadType } from '@/lib/cad';
import { useFetchCad } from '@/app/hooks/features/cads/useFetchCad';
import Loader from '@/app/components/loading';
import CartThreeJS from './threejs';

const CartCad = ({ cadId }: { cadId: string }) => {
	const { data: cad } = useQuery(({ cads }) => cads.single({ id: cadId }));
	const { blobUrl, progress } = useFetchCad(cadId, 'PurchasedCart');

	return (
		<div className='relative h-full w-full'>
			{!cad || !blobUrl ? (
				<Loader isCad progress={progress} />
			) : (
				<CartThreeJS
					file={{
						url: blobUrl,
						type: getCadType(cad.contentType as never),
					}}
					cam={cad.camCoordinates}
					pan={cad.panCoordinates}
				/>
			)}
		</div>
	);
};

export default CartCad;
