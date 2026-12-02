import { describe, expect, it } from 'vitest';
import { type MaterialResponse } from '@customcads/react-sdk';
import { format } from '../materials';

const material = {
	name: 'PLA',
	density: 1.24,
	cost: 25,
} as MaterialResponse;

describe('format utility tests', () => {
	it('returns name and density when no cost is provided', () => {
		// Arrange
		// Act
		const result = format({ material });

		// Assert
		expect(result).toBe('PLA: 1.24g/cm³');
	});

	it('ignores material.cost when no cost is provided', () => {
		// Arrange
		const withCost = { ...material, cost: 999 } as MaterialResponse;

		// Act
		const result = format({ material: withCost });

		// Assert
		expect(result).not.toContain('999');
		expect(result).toBe('PLA: 1.24g/cm³');
	});

	it('includes the provided cost when cost is given', () => {
		// Arrange
		// Act
		const result = format({ material, cost: '30€' });

		// Assert
		expect(result).toBe('PLA (30€/kg): 1.24g/cm³');
	});

	it('uses the provided cost verbatim instead of material.cost', () => {
		// Arrange
		// Act
		const result = format({ material, cost: '12.50 EUR' });

		// Assert
		expect(result).toBe('PLA (12.50 EUR/kg): 1.24g/cm³');
	});

	it('treats an empty cost string as absent', () => {
		// Arrange
		// Act
		const result = format({ material, cost: '' });

		// Assert
		expect(result).toBe('PLA: 1.24g/cm³');
	});

	it('keeps a zero cost string, since it is truthy', () => {
		// Arrange
		// Act
		const result = format({ material, cost: '0€' });

		// Assert
		expect(result).toBe('PLA (0€/kg): 1.24g/cm³');
	});

	it('interpolates density as written', () => {
		// Arrange
		const dense = { ...material, density: 7.85 } as MaterialResponse;

		// Act
		const result = format({ material: dense });

		// Assert
		expect(result).toBe('PLA: 7.85g/cm³');
	});
});
