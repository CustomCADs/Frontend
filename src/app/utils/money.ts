import { Currency, ExchangeRate, EXCHANGE_RATES } from '@customcads/react-sdk';
import {
	getLanguageCookie,
	getUserDefaultLanguage,
	getUserNavigatorLanguage,
} from '@/lib/isomorphic/locale';
import { typescript } from '@/lib/utils';

const currencies = typescript.invertBy(EXCHANGE_RATES, 'language');
const { EUR } = EXCHANGE_RATES;

const currencyToRate = (rates: ExchangeRate[], currency: Currency) => {
	const rate = rates.find((x) => x.currency === currency);
	if (!rate) return rate;

	return {
		rate: rate.rate,
		symbol: EXCHANGE_RATES[currency].symbol,
	};
};

export const resolveCurrency = (currency?: Currency) =>
	currency ??
	currencies[
		getUserNavigatorLanguage() ??
			getLanguageCookie() ??
			getUserDefaultLanguage()
	] ??
	'EUR';

export const currencyToSymbol = (currency?: Currency) =>
	EXCHANGE_RATES[resolveCurrency(currency)].symbol;

type FromBaseOptions = { money: number; to?: Currency; rates?: ExchangeRate[] };
export const fromBase = ({ money, to, rates }: FromBaseOptions) => {
	to = resolveCurrency(to);
	if (rates) {
		const result = currencyToRate(rates, to);
		if (!result) return { money: money * EUR.rate, symbol: EUR.symbol };

		const { rate, symbol } = result;
		return { money: money * rate, symbol };
	}

	const { rate, symbol } = EXCHANGE_RATES[to];
	return { money: money * rate, symbol };
};

type ToBaseOptions = { money: number; from?: Currency; rates?: ExchangeRate[] };
export const toBase = ({ money, from, rates }: ToBaseOptions) => {
	from = resolveCurrency(from);
	if (rates) {
		const { rate } = currencyToRate(rates, from) ?? EUR;
		return { money: money / rate, symbol: EUR.symbol };
	}

	const { rate } = EXCHANGE_RATES[from];
	return { money: money / rate, symbol: EUR.symbol };
};
