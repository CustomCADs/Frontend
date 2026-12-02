import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as locale from '@/lib/isomorphic/locale';
import { format, formatRelative } from '../date-time';
import {AllowedLanguage} from "@/types/locale.ts";

vi.mock('@/lib/isomorphic/locale', () => ({
	getLanguageCookie: vi.fn(),
	getTimeZoneCookie: vi.fn(),
}));

const mockedLocale = vi.mocked(locale);

// 14:05:09 UTC on 2 December 2026
const DATE = '2026-12-02T14:05:09Z';

describe('format utility tests', () => {
	beforeEach(() => {
		mockedLocale.getLanguageCookie.mockReturnValue('en-GB');
		mockedLocale.getTimeZoneCookie.mockReturnValue('UTC');
	});

	afterEach(() => {
		vi.clearAllMocks();
	});

	describe('format', () => {
		it('returns null when no date is given', () => {
			expect(format({})).toBeNull();
		});

		it('returns null for an empty string', () => {
			expect(format({ date: '' })).toBeNull();
		});

		it('formats date and time by default', () => {
			expect(format({ date: DATE })).toBe('02/12/2026, 14:05:09');
		});

		it('formats only the date when dateOnly is set', () => {
			expect(format({ date: DATE, dateOnly: true })).toBe('02/12/2026');
		});

		it('formats only the time when timeOnly is set', () => {
			expect(format({ date: DATE, timeOnly: true })).toBe('14:05:09');
		});

		it('accepts a Date object as well as a string', () => {
			expect(format({ date: new Date(DATE) })).toBe('02/12/2026, 14:05:09');
		});

		it('uses the time zone from the cookie', () => {
			// Sofia is UTC+2 in December
			mockedLocale.getTimeZoneCookie.mockReturnValue('Europe/Sofia');
			expect(format({ date: DATE })).toBe('02/12/2026, 16:05:09');
		});

		it('uses the explicit locale over the cookie', () => {
			mockedLocale.getLanguageCookie.mockReturnValue('en-GB');
			// en-US puts the month first
			expect(format({ date: DATE, locale: 'en-US' })).toBe(
				'12/02/2026, 14:05:09',
			);
		});

		it('uses the language cookie when no locale is given', () => {
			mockedLocale.getLanguageCookie.mockReturnValue('en-US' as AllowedLanguage);
			expect(format({ date: DATE })).toBe('12/02/2026, 14:05:09');
		});

		it('uses 24-hour time', () => {
			// 14:05 would be 2:05 PM with hour12 enabled
			expect(format({ date: DATE, timeOnly: true })).not.toMatch(/PM|AM/);
		});

		it('pads single-digit days, months and times', () => {
			expect(format({ date: '2026-01-05T03:04:05Z', dateOnly: false })).toBe(
				'05/01/2026, 03:04:05',
			);
		});

		it('returns "Invalid Date" for an unparseable date string', () => {
			// Documents current behavior: no guard against bad input
			expect(format({ date: 'not a date' })).toBe('Invalid Date');
		});

		it('does not throw when the locale cookie is unset', () => {
			mockedLocale.getLanguageCookie.mockReturnValue(undefined);
			expect(() => format({ date: DATE })).not.toThrow();
		});

		it('returns a date and time when both dateOnly and timeOnly are set', () => {
			// Documents current behavior: both flags suppress every field, so the
			// Intl defaults apply and the output includes both date and time.
			const result = format({ date: DATE, dateOnly: true, timeOnly: true });
			expect(result).toMatch(/2026/);
			expect(result).toMatch(/14:05:09/);
		});
	});
});

describe('formatRelative utility tests', () => {
	const NOW = '2026-12-02T12:00:00Z';
	const tTime = vi.fn(
		(key: string, { count }: { count: number }) => `${count} ${key}`,
	);

	const ago = (ms: number) => new Date(new Date(NOW).getTime() - ms).toISOString();

	const SECOND = 1000;
	const MINUTE = 60 * SECOND;
	const HOUR = 60 * MINUTE;
	const DAY = 24 * HOUR;

	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(NOW));
		tTime.mockClear();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it.each([
		['seconds', 30 * SECOND, 'second', 30],
		['minutes', 5 * MINUTE, 'minute', 5],
		['hours', 3 * HOUR, 'hour', 3],
		['days', 2 * DAY, 'day', 2],
		['weeks', 8 * DAY, 'week', 1],
		['months', 45 * DAY, 'month', 1],
		['years', 400 * DAY, 'year', 1],
	])('uses the largest unit for %s', (_label, offset, interval, count) => {
		const result = formatRelative({ date: ago(offset), tTime });

		expect(tTime).toHaveBeenCalledWith(interval, { count });
		expect(result).toBe(`${count} ${interval}`);
	});

	it('returns "just now" for the current instant', () => {
		expect(formatRelative({ date: NOW, tTime })).toBe('just now');
		expect(tTime).not.toHaveBeenCalled();
	});

	it('returns "just now" for less than a second ago', () => {
		expect(formatRelative({ date: ago(500), tTime })).toBe('just now');
	});

	it('floors partial units', () => {
		// 1.9 seconds is one whole second
		expect(formatRelative({ date: ago(1900), tTime })).toBe('1 second');
	});

	it('uses the minute unit at exactly 60 seconds', () => {
		expect(formatRelative({ date: ago(MINUTE), tTime })).toBe('1 minute');
	});

	it('stays in seconds at 59 seconds', () => {
		expect(formatRelative({ date: ago(59 * SECOND), tTime })).toBe(
			'59 second',
		);
	});

	it('returns "just now" for a future date', () => {
		// Documents current behavior: negative elapsed time gives a negative count,
		// which is skipped, so the result is "just now".
		expect(
			formatRelative({ date: new Date(Date.parse(NOW) + HOUR).toISOString(), tTime }),
		).toBe('just now');
	});

	describe('with limit', () => {
		it('returns the "<1 unit ago" string when elapsed time is under the limit', () => {
			expect(
				formatRelative({ date: ago(30 * SECOND), limit: 'minute', tTime }),
			).toBe('<1 minute ago');
		});

		it('does not call tTime for the under-limit case', () => {
			formatRelative({ date: ago(30 * SECOND), limit: 'minute', tTime });
			expect(tTime).not.toHaveBeenCalled();
		});

		it('uses the normal path once the limit is reached', () => {
			expect(
				formatRelative({ date: ago(MINUTE), limit: 'minute', tTime }),
			).toBe('1 minute');
		});

		it('uses the normal path when elapsed time exceeds the limit', () => {
			expect(
				formatRelative({ date: ago(2 * MINUTE), limit: 'minute', tTime }),
			).toBe('2 minute');
		});

		it('applies the limit to hours', () => {
			expect(
				formatRelative({ date: ago(30 * MINUTE), limit: 'hour', tTime }),
			).toBe('<1 hour ago');
		});

		it('applies the limit to days', () => {
			expect(
				formatRelative({ date: ago(23 * HOUR), limit: 'day', tTime }),
			).toBe('<1 day ago');
		});

		it('applies the limit to seconds', () => {
			expect(
				formatRelative({ date: NOW, limit: 'second', tTime }),
			).toBe('<1 second ago');
		});

		it('ignores the limit when there is no limit', () => {
			expect(formatRelative({ date: ago(30 * SECOND), tTime })).toBe(
				'30 second',
			);
		});
	});
});
