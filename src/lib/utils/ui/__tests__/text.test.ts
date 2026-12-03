import { describe, expect, it } from 'vitest';
import {
	hasMatchingStreetNumber,
	toSpacedPascalCase,
} from '../text';

describe('text utility tests', () => {
	describe('toSpacedPascalCase', () => {
		it.each([
			['', ''],
			[undefined, ''],
		])('returns an empty string for %j', (input, expected) => {
			expect(toSpacedPascalCase(input as string)).toBe(expected);
		});

		it('capitalizes a single word and lowercases the rest', () => {
			expect(toSpacedPascalCase('hELLO')).toBe('Hello');
		});

		it('handles a single character', () => {
			expect(toSpacedPascalCase('x')).toBe('X');
		});

		it('capitalizes each word in a multi-word string', () => {
			expect(toSpacedPascalCase('hello world')).toBe('Hello World');
		});

		it('normalizes the casing of every word', () => {
			expect(toSpacedPascalCase('hELLO wORLD')).toBe('Hello World');
		});

		it('keeps already-formatted input unchanged', () => {
			expect(toSpacedPascalCase('Hello World')).toBe('Hello World');
		});

		it('preserves leading and repeated spaces', () => {
			expect(toSpacedPascalCase(' hello')).toBe(' Hello');
			expect(toSpacedPascalCase('hello  world')).toBe('Hello  World');
		});

		it('only splits on spaces, not other whitespace', () => {
			expect(toSpacedPascalCase('hello\tworld')).toBe('Hello\tworld');
		});
	});

	describe('hasMatchingStreetNumber', () => {
		it('returns true when the input contains no numbers', () => {
			expect(hasMatchingStreetNumber('12, Main Street', 'Main Street')).toBe(
				true,
			);
		});

		it('returns true for an empty input', () => {
			expect(hasMatchingStreetNumber('12, Main Street', '')).toBe(true);
		});

		it('returns true when the input number matches the suggested number', () => {
			expect(hasMatchingStreetNumber('12, Main Street', '12')).toBe(true);
		});

		it('returns false when the input number does not match', () => {
			expect(hasMatchingStreetNumber('13, Main Street', '12')).toBe(false);
		});

		it('matches when the number appears among other words', () => {
			expect(hasMatchingStreetNumber('12, Main Street', '12 Main')).toBe(
				true,
			);
		});

		it('returns true if any input number matches', () => {
			expect(hasMatchingStreetNumber('7, Oak Avenue', '5 7')).toBe(true);
		});

		it('returns false when no input number matches', () => {
			expect(hasMatchingStreetNumber('7, Oak Avenue', '5 9')).toBe(false);
		});

		it('ignores zero in the input', () => {
			// 0 is filtered out, so it is treated as "no numbers"
			expect(hasMatchingStreetNumber('7, Oak Avenue', '0')).toBe(true);
		});

		it('supports decimal numbers', () => {
			expect(hasMatchingStreetNumber('12.5, Main Street', '12.5')).toBe(
				true,
			);
		});

		it('uses the number before the first comma of the suggestion', () => {
			expect(hasMatchingStreetNumber('12, 99 Main Street', '99')).toBe(false);
		});

		it('returns false when the suggestion has no leading number', () => {
			expect(hasMatchingStreetNumber('Main Street', '12')).toBe(false);
		});
	});
});
