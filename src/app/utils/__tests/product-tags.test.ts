import { describe, expect, it } from 'vitest';
import { is } from '../product-tags';

describe('tags is utility tests', () => {
	it('returns all flags false for an empty list', () => {
		// Arrange
		// Act
		const result = is([]);

		// Assert
		expect(result).toEqual({
			printable: false,
			professional: false,
			popular: false,
		});
	});

	it.each([
		['Printable', { printable: true, professional: false, popular: false }],
		['Professional', { printable: false, professional: true, popular: false }],
		['Popular', { printable: false, professional: false, popular: true }],
	])('sets only the flag for %s', (tag, expected) => {
		// Arrange
		// Act
		const result = is([tag]);

		// Assert
		expect(result).toEqual(expected);
	});

	it('sets every flag when all tags are present', () => {
		// Arrange
		// Act
		const result = is(['Printable', 'Professional', 'Popular']);

		// Assert
		expect(result).toEqual({
			printable: true,
			professional: true,
			popular: true,
		});
	});

	it('ignores unrelated tags', () => {
		// Arrange
		// Act
		const result = is(['Vintage', 'Sale', 'New']);

		// Assert
		expect(result).toEqual({
			printable: false,
			professional: false,
			popular: false,
		});
	});

	it('matches tags case-sensitively', () => {
		// Arrange
		// Act
		const result = is(['printable', 'PROFESSIONAL', 'popular']);

		// Assert
		expect(result).toEqual({
			printable: false,
			professional: false,
			popular: false,
		});
	});

	it('does not match partial tag names', () => {
		// Arrange
		// Act
		const result = is(['Print', 'Pro', 'Pop']);

		// Assert
		expect(result).toEqual({
			printable: false,
			professional: false,
			popular: false,
		});
	});
});
