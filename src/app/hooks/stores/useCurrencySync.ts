import { useEffect } from 'react';
import { useQuery } from '@customcads/react-sdk';
import { useCurrencyStore } from './useCurrencyStore';
import * as store from '@/app/stores/currency';

export const useCurrencySync = () => {
	const { data: rates } = useQuery(({ exchangeRates }) => exchangeRates.all);
	const state = useCurrencyStore();

	useEffect(() => {
		if (rates?.length) {
			store.setAll(Object.entries(rates).map(([, value]) => value));
		}
	}, [rates]);

	return { ...state };
};
