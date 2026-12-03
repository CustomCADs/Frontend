import { useEffect } from 'react';
import { useSelector } from '@tanstack/react-store';
import { useQuery } from '@customcads/react-sdk';
import { useCheckoutFormContext } from '@/app/contexts/checkout';

const useShipmentService = () => {
	const { form } = useCheckoutFormContext();
	const { destination, country, site, officeId } = useSelector(
		form.store,
		({ values }) => values,
	);

	const has = {
		address: destination === 'address' && !!(country && site),
		office: destination === 'office' && !!officeId,
	};

	const { data, isFetching, error } = useQuery(
		({ activeCarts }) =>
			activeCarts.calculateShipment({
				destination,
				country,
				site,
				officeId,
			}),
		has.address || has.office,
	);

	useEffect(() => {
		if (isFetching) {
			form.setFieldValue('shipmentService', '');
		} else if (data?.length) {
			const [{ service }] = data;
			form.setFieldValue('shipmentService', service);
		}
	}, [isFetching, data]);

	return { error, isFetching };
};

export default useShipmentService;
