import { Store } from '@tanstack/store';
import { Currency, ExchangeRate } from '@customcads/react-sdk';
import { persistence } from '@/lib/isomorphic';
import { CURRENCY } from '@/app/constants/stores';
import * as money from '@/app/utils/money';

const persist = persistence.create<State>(CURRENCY.store);
const defaultBrowserCurrency = money.resolveCurrency();

type State = {
	current: Currency;
	rates: ExchangeRate[];
};

const loadInitialState = (): State => {
	if (persistence.exists(CURRENCY.store))
		return persistence.get<State>(CURRENCY.store)!;

	return persist({
		rates: [],
		current: defaultBrowserCurrency,
	});
};

export const store = new Store<State>(loadInitialState());
store.subscribe((state) => persist(state));

export const resetStore = () =>
	store.setState(() => ({
		rates: [],
		current: defaultBrowserCurrency,
	}));

export const setAll = (allCurr: ExchangeRate[]) =>
	store.setState((prev) => ({
		...prev,
		rates: allCurr,
	}));

export const setCurrent = (currentCurr: Currency) =>
	store.setState((prev) => ({
		...prev,
		current: currentCurr,
	}));
