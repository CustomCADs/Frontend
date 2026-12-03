import { fromBase } from '@/app/utils/money';
import { useCurrencyStore } from '@/app/hooks/stores/useCurrencyStore';

export const useMoneyFormatter = () => {
	const { current: currency, rates: rates } = useCurrencyStore();

	return (sum: number, fixed?: number) => {
		const { money, symbol } = fromBase({ money: sum, to: currency, rates });
		return `${symbol}${money.toFixed(fixed ?? 2)}`;
	};
};
