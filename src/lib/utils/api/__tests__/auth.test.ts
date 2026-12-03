import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as isomorphic from '@/lib/isomorphic';
import { auth as src } from '../';

vi.mock('@/lib/isomorphic', async (importOriginal) => ({
	...(await importOriginal<typeof import('@/lib/isomorphic')>()),
	getRoleCookie: vi.fn(),
}));

const mockedGetRoleCookie = vi.mocked(isomorphic.getRoleCookie);

describe('Auth utility tests', () => {
	describe('Is', () => {
		it('returns guest true when not authenticated', () => {
			// Arrange
			// Act
			const result = src.is({ authn: false, authz: null });

			// Assert
			expect(result).toEqual({
				guest: true,
				customer: false,
				contributor: false,
				designer: false,
				admin: false,
				creator: false,
			});
		});

		it('returns correct role when authenticated', () => {
			// Arrange
			const roles = [
				'Customer',
				'Contributor',
				'Designer',
				'Admin',
			] as const;

			// Act
			// Assert
			roles.forEach((role) => {
				const result = src.is({ authn: true, authz: role });
				expect(result.guest).toBe(false);
				expect(result.customer).toBe(role === 'Customer');
				expect(result.contributor).toBe(role === 'Contributor');
				expect(result.designer).toBe(role === 'Designer');
				expect(result.admin).toBe(role === 'Admin');
				expect(result.creator).toBe(
					role === 'Contributor' || role === 'Designer',
				);
			});
		});

		it('returns all false except guest for unknown authz', () => {
			// Arrange
			// Act
			const result = src.is({ authn: true, authz: 'Unknown' as never });

			// Assert
			expect(result).toEqual({
				guest: false,
				customer: false,
				contributor: false,
				designer: false,
				admin: false,
				creator: false,
			});
		});

		describe('without props (reads the role cookie)', () => {
			beforeEach(() => {
				vi.clearAllMocks();
				mockedGetRoleCookie.mockReturnValue(undefined as never);
			});

			it('returns guest true when the cookie is missing', () => {
				// Arrange
				mockedGetRoleCookie.mockReturnValue(undefined as never);

				// Act
				const result = src.is();

				// Assert
				expect(result).toEqual({
					guest: true,
					customer: false,
					contributor: false,
					designer: false,
					admin: false,
					creator: false,
				});
			});

			it('returns guest true when the cookie is null', () => {
				// Arrange
				mockedGetRoleCookie.mockReturnValue(null as never);

				// Act
				const result = src.is();

				// Assert
				expect(result.guest).toBe(true);
				expect(result.creator).toBe(false);
			});

			it('returns guest true when the cookie is an empty string', () => {
				// Arrange
				mockedGetRoleCookie.mockReturnValue('' as never);

				// Act
				const result = src.is();

				// Assert
				expect(result.guest).toBe(true);
			});

			it.each([
				['Customer', { customer: true }],
				['Contributor', { contributor: true, creator: true }],
				['Designer', { designer: true, creator: true }],
				['Admin', { admin: true }],
			])(
				'returns the %s role from the cookie',
				(role, expected) => {
					// Arrange
					mockedGetRoleCookie.mockReturnValue(role as never);

					// Act
					const result = src.is();

					// Assert
					expect(result).toEqual({
						guest: false,
						customer: false,
						contributor: false,
						designer: false,
						admin: false,
						creator: false,
						...expected,
					});
				},
			);

			it('returns all false except guest for an unknown cookie value', () => {
				// Arrange
				mockedGetRoleCookie.mockReturnValue('Unknown' as never);

				// Act
				const result = src.is();

				// Assert
				expect(result).toEqual({
					guest: false,
					customer: false,
					contributor: false,
					designer: false,
					admin: false,
					creator: false,
				});
			});

			it('reads the cookie when props are undefined', () => {
				// Arrange
				mockedGetRoleCookie.mockReturnValue('Admin' as never);

				// Act
				src.is(undefined);

				// Assert
				expect(mockedGetRoleCookie).toHaveBeenCalled();
			});

			it('does not read the cookie when props are given', () => {
				// Arrange
				mockedGetRoleCookie.mockReturnValue('Admin' as never);

				// Act
				const result = src.is({ authn: false, authz: null });

				// Assert
				expect(mockedGetRoleCookie).not.toHaveBeenCalled();
				expect(result.guest).toBe(true);
			});
		});
	});
});
