import { describe, expect, it } from 'vitest';
import { computeRange } from '../pagination';

describe('computeRange utility tests', () => {
	describe('when last is 3 or fewer', () => {
		it.each([
			[1, 1, { start: 1, end: 1 }],
			[1, 2, { start: 1, end: 2 }],
			[2, 2, { start: 1, end: 2 }],
			[2, 3, { start: 1, end: 3 }],
			[3, 3, { start: 1, end: 3 }],
		])(
			'returns the full range for current %i and last %i',
			(current, last, expected) => {
				expect(computeRange(current, last)).toEqual(expected);
			},
		);

		it('returns the full range regardless of current', () => {
			expect(computeRange(1, 3)).toEqual({ start: 1, end: 3 });
			expect(computeRange(2, 3)).toEqual({ start: 1, end: 3 });
			expect(computeRange(3, 3)).toEqual({ start: 1, end: 3 });
		});
	});

	describe('when last is greater than 3', () => {
		it('returns the first three pages when current is first', () => {
			expect(computeRange(1, 10)).toEqual({ start: 1, end: 3 });
		});

		it('returns the last three pages when current is last', () => {
			expect(computeRange(10, 10)).toEqual({ start: 8, end: 10 });
		});

		it('returns a window of one on each side of current in the middle', () => {
			expect(computeRange(5, 10)).toEqual({ start: 4, end: 6 });
		});

		it('returns a window around current when it is next to first', () => {
			expect(computeRange(2, 10)).toEqual({ start: 1, end: 3 });
		});

		it('returns a window around current when it is next to last', () => {
			expect(computeRange(9, 10)).toEqual({ start: 8, end: 10 });
		});

		it('handles the smallest case that uses the windowed logic', () => {
			expect(computeRange(1, 4)).toEqual({ start: 1, end: 3 });
			expect(computeRange(3, 4)).toEqual({ start: 2, end: 4 });
			expect(computeRange(4, 4)).toEqual({ start: 2, end: 4 });
		});
	});

	describe('with a custom first', () => {
		it('anchors the start of the range to first', () => {
			expect(computeRange(5, 10, 5)).toEqual({ start: 5, end: 7 });
		});

		it('returns the last three pages when current is last', () => {
			expect(computeRange(10, 10, 5)).toEqual({ start: 8, end: 10 });
		});

		it('returns a window around current in the middle', () => {
			expect(computeRange(6, 10, 5)).toEqual({ start: 5, end: 7 });
		});

		it('returns the full range when last is 3 or fewer', () => {
			expect(computeRange(2, 3, 2)).toEqual({ start: 2, end: 3 });
		});
	});
});
