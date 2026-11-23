import { Coins } from 'lucide-react';
import { CURRENCIES, Currency } from '@customcads/react-sdk';
import { useCurrencyStore } from '@/app/hooks/stores/useCurrencyStore';
import * as currencyStore from '@/app/stores/currency';
import CustomIcon from '@/app/components/icon';
import { currencyToSymbol } from '@/app/utils/money';
import Combobox from './compobox';

const getCurrencySymbol = (currency: Currency) => {
	const symbol = currencyToSymbol(currency);
	return currency === symbol ? null : symbol;
};

type Props = { placeholder?: string };
export const CurrencySelector = ({ placeholder }: Props) => {
	const { current } = useCurrencyStore();
	const symbol = getCurrencySymbol(current);

	return (
		<Combobox
			current={current}
			options={CURRENCIES.map((curr) => ({
				label: curr,
				value: curr,
				symbol: getCurrencySymbol(curr),
			}))}
			placeholder={placeholder}
			trigger={
				<CustomIcon
					Icon={Coins}
					text={symbol ? `${current} (${symbol})` : current}
					className='gap-x-2'
					disableAutoHideText
				/>
			}
			onSelect={currencyStore.setCurrent}
		/>
	);
};

export default CurrencySelector;
