import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AllowedLanguage } from '@/types/locale';
import * as locale from '@/lib/isomorphic/locale';
import {
	currencyToSymbol,
	fromBase,
	resolveCurrency,
	toBase,
} from '../money';

vi.mock('@customcads/react-sdk', () => ({
	EXCHANGE_RATES: {
		EUR: { rate: 1, symbol: '€', language: 'bg-BG' },
		GBP: { rate: 0.5, symbol: '£', language: 'en-GB' },
	},
}));

vi.mock('@/lib/isomorphic/locale', () => ({
	getLanguageCookie: vi.fn(),
	getUserDefaultLanguage: vi.fn(),
	getUserNavigatorLanguage: vi.fn(),
}));

const mockedLocale = vi.mocked(locale);

describe('currency utility tests', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockedLocale.getUserNavigatorLanguage.mockReturnValue(null);
		mockedLocale.getLanguageCookie.mockReturnValue(undefined);
		mockedLocale.getUserDefaultLanguage.mockReturnValue('bg-BG');
	});

	describe('resolveCurrency', () => {
		it('returns the explicit currency without reading the locale', () => {
			expect(resolveCurrency('GBP')).toBe('GBP');
			expect(mockedLocale.getUserNavigatorLanguage).not.toHaveBeenCalled();
			expect(mockedLocale.getLanguageCookie).not.toHaveBeenCalled();
			expect(mockedLocale.getUserDefaultLanguage).not.toHaveBeenCalled();
		});

		it('maps the navigator language to its currency', () => {
			mockedLocale.getUserNavigatorLanguage.mockReturnValue('en-GB');
			expect(resolveCurrency()).toBe('GBP');
		});

		it('prefers the navigator language over the cookie and default', () => {
			mockedLocale.getUserNavigatorLanguage.mockReturnValue('en-GB');
			mockedLocale.getLanguageCookie.mockReturnValue('bg-BG');
			mockedLocale.getUserDefaultLanguage.mockReturnValue('bg-BG');
			expect(resolveCurrency()).toBe('GBP');
		});

		it('falls back to the cookie when the navigator language is unavailable', () => {
			mockedLocale.getLanguageCookie.mockReturnValue('en-GB');
			expect(resolveCurrency()).toBe('GBP');
		});

		it('falls back to the default language when nothing else is set', () => {
			mockedLocale.getUserDefaultLanguage.mockReturnValue('en-GB');
			expect(resolveCurrency()).toBe('GBP');
		});

		it('resolves bg-BG to EUR', () => {
			mockedLocale.getUserDefaultLanguage.mockReturnValue('bg-BG');
			expect(resolveCurrency()).toBe('EUR');
		});

		it('falls back to EUR when the navigator language has no currency', () => {
			// Simulates a runtime value outside AllowedLanguage.
			mockedLocale.getUserNavigatorLanguage.mockReturnValue(
				'fr-FR' as AllowedLanguage,
			);
			expect(resolveCurrency()).toBe('EUR');
		});

		it('does not consult the cookie when the navigator language is unmapped', () => {
			// Documents current behavior: an unmapped navigator language short-circuits
			// the chain to EUR, so a valid cookie is ignored.
			mockedLocale.getUserNavigatorLanguage.mockReturnValue(
				'fr-FR' as AllowedLanguage,
			);
			mockedLocale.getLanguageCookie.mockReturnValue('en-GB');
			expect(resolveCurrency()).toBe('EUR');
		});
	});

	describe('currencyToSymbol', () => {
		it('returns the symbol for an explicit currency', () => {
			expect(currencyToSymbol('GBP')).toBe('£');
		});

		it('resolves the currency from the locale when none is given', () => {
			mockedLocale.getUserNavigatorLanguage.mockReturnValue('en-GB');
			expect(currencyToSymbol()).toBe('£');
		});
	});

	describe('fromBase', () => {
		it('converts using the built-in rate when no rates are provided', () => {
			expect(fromBase({ money: 100, to: 'GBP' })).toEqual({
				money: 50,
				symbol: '£',
			});
		});

		it('returns the same amount for EUR, the base currency', () => {
			expect(fromBase({ money: 100, to: 'EUR' })).toEqual({
				money: 100,
				symbol: '€',
			});
		});

		it('uses the provided rates instead of the built-in rates', () => {
			const rates = [{ currency: 'GBP', rate: 2, date: '' }] as const;
			expect(fromBase({ money: 100, to: 'GBP', rates: [...rates] })).toEqual({
				money: 200,
				symbol: '£',
			});
		});

		it('falls back to the EUR rate and symbol when the currency is missing from rates', () => {
			// Documents current behavior: GBP is absent from `rates`, so the result is
			// base-currency money with the EUR symbol, even though the caller asked for GBP.
			const rates = [{ currency: 'EUR', rate: 1, date: '' }] as const;
			expect(fromBase({ money: 100, to: 'GBP', rates: [...rates] })).toEqual({
				money: 100,
				symbol: '€',
			});
		});

		it('resolves the target currency from the locale when `to` is omitted', () => {
			mockedLocale.getUserNavigatorLanguage.mockReturnValue('en-GB');
			expect(fromBase({ money: 100 })).toEqual({ money: 50, symbol: '£' });
		});
	});

	describe('toBase', () => {
		it('converts using the built-in rate when no rates are provided', () => {
			expect(toBase({ money: 50, from: 'GBP' })).toEqual({
				money: 100,
				symbol: '€',
			});
		});

		it('returns the same amount for EUR, the base currency', () => {
			expect(toBase({ money: 100, from: 'EUR' })).toEqual({
				money: 100,
				symbol: '€',
			});
		});

		it('uses the provided rates instead of the built-in rates', () => {
			const rates = [{ currency: 'GBP', rate: 2, date: '' }] as const;
			expect(toBase({ money: 200, from: 'GBP', rates: [...rates] })).toEqual({
				money: 100,
				symbol: '€',
			});
		});

		it('falls back to the EUR rate when the currency is missing from rates', () => {
			const rates = [{ currency: 'EUR', rate: 1, date: '' }] as const;
			expect(toBase({ money: 100, from: 'GBP', rates: [...rates] })).toEqual({
				money: 100,
				symbol: '€',
			});
		});

		it('resolves the source currency from the locale when `from` is omitted', () => {
			mockedLocale.getUserNavigatorLanguage.mockReturnValue('en-GB');
			expect(toBase({ money: 50 })).toEqual({ money: 100, symbol: '€' });
		});
	});
});
