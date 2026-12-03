import { useQuery } from '@customcads/react-sdk';
import { getCadType } from '@/lib/cad';
import { useFetchCad } from '@/app/hooks/features/cads/useFetchCad';
import { useTextures } from '@/app/hooks/features/materials/useTextures.ts';
import Loader from '@/app/components/loading';
import CartThreeJS from './threejs';

type Props = { cadId: string; customizationId: string | null };
const CartCad = ({ cadId, customizationId }: Props) => {
	const { data: cad } = useQuery(({ cads }) => cads.single({ id: cadId }));
	const { blobUrl, progress } = useFetchCad(cadId, 'PurchasedCart');

	const { data: customization } = useQuery(
		({ customizations }) => customizations.single({ id: customizationId! }),
		!!customizationId,
	);
	const textures = useTextures(!!customization);

	if (!cad || !blobUrl) return <Loader isCad progress={progress} />;
	const getCustomization = () => {
		if (!customization) return;
		const texture = textures[customization.materialId];

		if (!texture) return;
		return {
			texture: texture.blobUrl,
			color: customization.color,
		};
	};

	return (
		<div className='relative h-full w-full'>
			<CartThreeJS
				file={{
					url: blobUrl,
					type: getCadType(cad.contentType as never),
				}}
				customization={getCustomization()}
				cam={cad.camCoordinates}
				pan={cad.panCoordinates}
			/>
		</div>
	);
};

export default CartCad;
