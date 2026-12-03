import * as THREE from 'three';
import { Coordinates } from '@customcads/react-sdk';
import { type AllowedType } from '@/lib/cad';
import { useThreeJS } from '@/hooks/headless/useThreeJS';
import Model from '../model';

type Props = {
	customization?: { texture: string; color?: string };
	file: { url: string; type: AllowedType | null };
	cam: Coordinates;
	pan: Coordinates;
};
const CartThreeJS = ({ customization, file, cam, pan }: Props) => {
	const threejs = useThreeJS(
		{ url: file.url, type: file.type, coords: { cam, pan } },
		(cad) => {
			if (!customization) return;

			cad.traverse((child) => {
				if (child instanceof THREE.Mesh) {
					child.material.map?.dispose();
					child.material = new THREE.MeshStandardMaterial({
						map: new THREE.TextureLoader().load(
							customization.texture,
						),
						color: customization.color,
					});
				}
			});
		},
	);
	return <Model threejs={threejs} />;
};

export default CartThreeJS;
