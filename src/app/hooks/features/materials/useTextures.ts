import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@customcads/react-sdk';
import { fetchFile } from '@/lib/utils';
import type { Material } from '@/app/types/printing';

let lastMap: Record<string, Material> = {};
export const useTextures = (enabled?: boolean) => {
	const [map, setMap] = useState<Record<string, Material>>(lastMap);
	const { mutateAsync: bulkDownload } = useMutation(
		({ images }) => images.bulkDownload,
	);

	const { data: materials } = useQuery(
		({ materials }) => materials.all,
		enabled,
	);

	useEffect(() => {
		if (!materials) return;
		let cancelled = false;

		const fetchTextures = async () => {
			const downloads = await bulkDownload({
				ids: materials.map((x) => x.textureId),
				relationType: 'Material',
			});

			const newMap = await Promise.all(
				materials.map(async (data, i) => {
					const { response } = await fetchFile(downloads[i]);

					return {
						id: data.id,
						density: data.density,
						euroPerKg: data.cost,
						blobUrl: URL.createObjectURL(await response.blob()),
					};
				}),
			);

			if (cancelled) {
				newMap.forEach(({ blobUrl }) => URL.revokeObjectURL(blobUrl));
				return;
			}

			const updatedMap = { ...lastMap };
			newMap.forEach(({ id, density, euroPerKg, blobUrl }) => {
				// if (updatedMap[id]) URL.revokeObjectURL(updatedMap[id].blobUrl);
				updatedMap[id] = { density, euroPerKg, blobUrl };
			});

			lastMap = updatedMap;
			setMap(updatedMap);
		};
		fetchTextures();

		return () => {
			cancelled = true;
		};
	}, [materials]);

	return map;
};
