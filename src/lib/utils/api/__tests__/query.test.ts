import { describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryKey } from '@tanstack/react-query';
import { invalidate } from '../query';

describe('invalidate utility tests', () => {
	it('invalidates every provided query key with exact: true', async () => {
		// Arrange
		const queryClient = new QueryClient();
		const spy = vi
			.spyOn(queryClient, 'invalidateQueries')
			.mockResolvedValue(undefined);
		const queries: QueryKey[] = [['users'], ['users', 1], ['posts']];

		// Act
		await invalidate(queryClient, queries);

		// Assert
		expect(spy).toHaveBeenCalledTimes(3);
		expect(spy).toHaveBeenNthCalledWith(1, {
			queryKey: ['users'],
			exact: true,
		});
		expect(spy).toHaveBeenNthCalledWith(2, {
			queryKey: ['users', 1],
			exact: true,
		});
		expect(spy).toHaveBeenNthCalledWith(3, {
			queryKey: ['posts'],
			exact: true,
		});
	});

	it('does not call invalidateQueries when the list is empty', async () => {
		// Arrange
		const queryClient = new QueryClient();
		const spy = vi
			.spyOn(queryClient, 'invalidateQueries')
			.mockResolvedValue(undefined);

		// Act
		await invalidate(queryClient, []);

		// Assert
		expect(spy).not.toHaveBeenCalled();
	});

	it('resolves only after all invalidations have resolved', async () => {
		// Arrange
		const queryClient = new QueryClient();
		const resolved: string[] = [];
		vi.spyOn(queryClient, 'invalidateQueries').mockImplementation(
			async (filters) => {
				if (!filters) throw new Error('No Query Filters specified');
				await new Promise((r) => setTimeout(r, 10));
				resolved.push(JSON.stringify(filters.queryKey));
			},
		);

		// Act
		await invalidate(queryClient, [['a'], ['b']]);

		// Assert
		expect(resolved).toEqual([JSON.stringify(['a']), JSON.stringify(['b'])]);
	});

	it('propagates errors from invalidateQueries', async () => {
		// Arrange
		const queryClient = new QueryClient();
		vi.spyOn(queryClient, 'invalidateQueries').mockRejectedValue(
			new Error('boom'),
		);

		// Act
		// Assert
		await expect(invalidate(queryClient, [['users']])).rejects.toThrow(
			'boom',
		);
	});
});
