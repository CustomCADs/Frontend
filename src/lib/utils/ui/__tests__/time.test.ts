import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getYear } from '../time';

describe('getYear utility tests', () => {
	describe('current', () => {
		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.useRealTimers();
		});

		it('returns the year of the current date', () => {
			// Arrange
			vi.setSystemTime(new Date('2030-06-15T12:00:00Z'));

			// Act
			const result = getYear.current();

			// Assert
			expect(result).toBe(2030);
		});

		it('uses the year boundary correctly', () => {
			// Arrange
			vi.setSystemTime(new Date('2031-01-01T00:00:00Z'));

			// Act
			const result = getYear.current();

			// Assert
			expect(result).toBe(2031);
		});

		it('returns a number, not a string', () => {
			// Act
			const result = getYear.current();

			// Assert
			expect(typeof result).toBe('number');
		});
	});

	describe('customcads_founded_at', () => {
		it('returns the founding year of 2023', () => {
			// Act
			const result = getYear.customcads_founded_at();

			// Assert
			expect(result).toBe(2023);
		});

		it('does not change with the current date', () => {
			// Arrange
			vi.useFakeTimers();
			vi.setSystemTime(new Date('2040-01-01T00:00:00Z'));

			// Act
			const result = getYear.customcads_founded_at();

			// Assert
			expect(result).toBe(2023);

			vi.useRealTimers();
		});
	});
});
