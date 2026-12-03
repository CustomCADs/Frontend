import { describe, expect, it, vi } from 'vitest';
import { generateSteps } from '../multi-step';

type Key = 'account' | 'address' | 'payment';
type Field = 'email' | 'street' | 'city' | 'card';

const params: Record<Key, { label: string; fields: Field[] }> = {
	account: { label: 'Account', fields: ['email'] },
	address: { label: 'Address', fields: ['street', 'city'] },
	payment: { label: 'Payment', fields: ['card'] },
};

describe('generateSteps utility tests', () => {
	it('returns an empty array when there are no steps', () => {
		// Arrange
		// Act
		const result = generateSteps({}, () => false);

		// Assert
		expect(result).toEqual([]);
	});

	it('creates one step per entry, in insertion order', () => {
		// Arrange
		// Act
		const result = generateSteps(params, () => false);

		// Assert
		expect(result.map((step) => step.key)).toEqual([
			'account',
			'address',
			'payment',
		]);
		expect(result.map((step) => step.index)).toEqual([0, 1, 2]);
	});

	it('copies the label and fields onto each step', () => {
		// Arrange
		// Act
		const result = generateSteps(params, () => false);

		// Assert
		expect(result[1]).toMatchObject({
			key: 'address',
			label: 'Address',
			fields: ['street', 'city'],
		});
	});

	it('passes each step its own fields to hasErrors', () => {
		// Arrange
		const hasErrors = vi.fn(() => false);
		const steps = generateSteps(params, hasErrors);

		// Act
		steps[1].validate();

		// Assert
		expect(hasErrors).toHaveBeenCalledTimes(1);
		expect(hasErrors).toHaveBeenCalledWith(['street', 'city']);
	});

	it('does not call hasErrors until validate is invoked', () => {
		// Arrange
		const hasErrors = vi.fn(() => false);

		// Act
		generateSteps(params, hasErrors);

		// Assert
		expect(hasErrors).not.toHaveBeenCalled();
	});

	it('validate returns true when hasErrors reports no errors', () => {
		// Arrange
		const steps = generateSteps(params, () => false);

		// Act
		// Assert
		expect(steps.every((step) => step.validate())).toBe(true);
	});

	it('validate returns false when hasErrors reports errors', () => {
		// Arrange
		const steps = generateSteps(params, () => true);

		// Act
		// Assert
		expect(steps.every((step) => !step.validate())).toBe(true);
	});

	it('validates each step independently based on its own fields', () => {
		// Arrange
		const steps = generateSteps(params, (fields) =>
			fields.includes('city'),
		);

		// Act
		// Assert
		expect(steps[0].validate()).toBe(true);
		expect(steps[1].validate()).toBe(false);
		expect(steps[2].validate()).toBe(true);
	});
});
