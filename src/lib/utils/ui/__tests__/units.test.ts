import { describe, expect, it } from 'vitest';
import { percentage, size, volume, weight } from '../units';

describe('units utility tests', () => {
	describe('percentage', () => {
		it.each([
			[0, '0.00%'],
			[50, '50.00%'],
			[100, '100.00%'],
			[33.333, '33.33%'],
			[66.666, '66.67%'],
			[-5, '-5.00%'],
		])('formats %s as %s', (input, expected) => {
			expect(percentage(input)).toBe(expected);
		});
	});

	describe('size', () => {
		it('returns the size in mm without conversion', () => {
			expect(size(25.4, 'mm')).toBe('25.4 mm');
		});

		it('converts mm to cm', () => {
			expect(size(100, 'cm')).toBe('10 cm');
		});

		it('converts mm to inches', () => {
			expect(size(25.4, 'inch')).toBe('1 inch');
		});

		it('rounds to 3 decimal places', () => {
			expect(size(1, 'inch')).toBe('0.039 inch');
			expect(size(1234.5678, 'mm')).toBe('1234.568 mm');
		});

		it('drops trailing zeros', () => {
			expect(size(12.5, 'mm')).toBe('12.5 mm');
		});

		it('handles zero', () => {
			expect(size(0, 'cm')).toBe('0 cm');
		});
	});

	describe('volume', () => {
		it('returns the volume in mm³ without conversion', () => {
			expect(volume(1000, 'mm')).toBe('1000 mm³');
		});

		it('converts mm³ to cm³', () => {
			expect(volume(2000, 'cm')).toBe('2 cm³');
		});

		it('converts mm³ to inch³ using the cubed factor', () => {
			expect(volume(16387.064, 'inch')).toBe('1 inch³');
		});

		it('rounds to 3 decimal places', () => {
			// 1 mm³ is about 0.000061 inch³, which rounds to 0
			expect(volume(1, 'inch')).toBe('0 inch³');
		});

		it('handles zero', () => {
			expect(volume(0, 'mm')).toBe('0 mm³');
		});
	});

	describe('weight', () => {
		it('returns grams without conversion', () => {
			expect(weight(1500, 'g')).toBe('1500g');
		});

		it('converts grams to kg', () => {
			expect(weight(2500, 'kg')).toBe('2.5kg');
		});

		it('converts grams to lbs', () => {
			expect(weight(453.59237, 'lbs')).toBe('1lbs');
		});

		it('rounds to 3 decimal places', () => {
			expect(weight(1, 'lbs')).toBe('0.002lbs');
			expect(weight(1234.5678, 'g')).toBe('1234.568g');
		});

		it('handles zero', () => {
			expect(weight(0, 'g')).toBe('0g');
		});
	});
});
