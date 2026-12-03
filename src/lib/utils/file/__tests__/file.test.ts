import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import * as src from '../';

const BASE_URL =
	'https://845a4abada4f8cc3e189d27901a36eeb.r2.cloudflarestorage.com/customcads-testing-bucket';
const CONTENT_TYPE = 'file/content-type';
const CONTENT_LENGTH = 256;

const cadUrl = `${BASE_URL}/cads/cad.glb`;
const imageUrl = `${BASE_URL}/images/image.png`;
const cases = [[{ url: cadUrl }], [{ url: imageUrl }]];

describe('File utility tests', () => {
	describe('Fetch', () => {
		const response = {
			ok: true,
			headers: {
				get: (key: string) => {
					switch (key) {
						case 'Content-Type':
							return CONTENT_TYPE;
						case 'Content-Length':
							return CONTENT_LENGTH;
						default:
							return undefined;
					}
				},
			},
		};
		const mockResult = { response, length: CONTENT_LENGTH };

		beforeEach(() => {
			vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response));
		});

		it.each(cases)('makes proper call to fetch', async (file) => {
			// Arrange
			// Act
			await src.fetchFile({
				presignedUrl: file.url,
				contentType: CONTENT_TYPE,
			});

			// Assert
			expect(fetch).toHaveBeenCalledWith(file.url, {
				headers: {
					'Content-Type': CONTENT_TYPE,
				},
			});
		});

		it.each(cases)(
			'returns result when fetch is successful',
			async (file) => {
				// Arrange
				// Act
				const result = await src.fetchFile({
					presignedUrl: file.url,
					contentType: CONTENT_TYPE,
				});

				// Assert
				expect(result.length).toEqual(mockResult.length);
				expect(result.response).toEqual(mockResult.response);
			},
		);

		it.each(cases)(
			'propagates error properly when fetch rejects',
			async (file) => {
				// Arrange
				const error = new Error('Fetch failed');
				vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(error));

				// Act + Assert
				await expect(
					src.fetchFile({
						presignedUrl: file.url,
						contentType: CONTENT_TYPE,
					}),
				).rejects.toThrow(error.message);
			},
		);

		it.each(cases)(
			'throws proper errors when fetch is unsuccessful',
			async (file) => {
				// Arrange
				vi.stubGlobal(
					'fetch',
					vi.fn().mockResolvedValueOnce({
						...response,
						ok: false,
						status: 404,
						statusText: 'Not Found',
					}),
				);

				// Act
				// Arrange
				await expect(
					src.fetchFile({
						presignedUrl: file.url,
						contentType: CONTENT_TYPE,
					}),
				).rejects.toThrow('Network response was not ok: 404 Not Found');
			},
		);
	});

	describe('Upload', () => {
		const MOCK_FILE = new File([], 'mock-file.mf', { type: 'mock/file' });
		const response = { ok: true };

		beforeEach(() => {
			vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(response));
		});

		it.each(cases)('makes proper call to fetch', async (file) => {
			// Arrange
			// Act
			await src.uploadFile({
				url: file.url,
				file: MOCK_FILE,
			});

			// Assert
			expect(fetch).toHaveBeenCalledWith(file.url, {
				body: MOCK_FILE,
				method: 'PUT',
				headers: {
					'Content-Type': MOCK_FILE.type,
					'x-amz-meta-file-name': MOCK_FILE.name,
				},
			});
		});

		it.each(cases)(
			'propagates error properly when fetch rejects',
			async (file) => {
				// Arrange
				const error = new Error('Upload failed');
				vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(error));

				// Act
				// Assert
				await expect(
					src.uploadFile({
						url: file.url,
						file: MOCK_FILE,
					}),
				).rejects.toThrow(error.message);
			},
		);

		it.each(cases)(
			'throws error when response not ok',
			async (file) => {
				// Arrange
				const res = { ok: false, status: '404', statusText: 'Not Found' };
				vi.stubGlobal('fetch', vi.fn().mockReturnValue(res));

				// Act
				// Assert
				await expect(
					src.uploadFile({
						url: file.url,
						file: MOCK_FILE,
					}),
				).rejects.toThrow(`Network response was not ok: ${res.status} ${res.statusText}`);
			},
		);
	});

	describe('Download', () => {
		afterEach(() => {
			vi.restoreAllMocks();
		});

		it('creates an anchor with the provided url and name', () => {
			// Arrange
			const clickSpy = vi
				.spyOn(HTMLAnchorElement.prototype, 'click')
				.mockImplementation(() => {});

			// Act
			src.download({ url: 'https://example.com/file.pdf', name: 'file.pdf' });

			// Assert
			expect(clickSpy).toHaveBeenCalledTimes(1);
			const anchor = clickSpy.mock.contexts[0] as HTMLAnchorElement;
			expect(anchor).toBeInstanceOf(HTMLAnchorElement);
			expect(anchor.href).toBe('https://example.com/file.pdf');
			expect(anchor.download).toBe('file.pdf');
		});

		it('appends the anchor to the body before clicking it', () => {
			// Arrange
			const appendSpy = vi.spyOn(document.body, 'appendChild');
			const clickSpy = vi
				.spyOn(HTMLAnchorElement.prototype, 'click')
				.mockImplementation(() => {});

			// Act
			src.download({ url: 'blob:abc', name: 'a.txt' });

			// Assert
			expect(appendSpy).toHaveBeenCalledTimes(1);
			expect(appendSpy.mock.invocationCallOrder[0]).toBeLessThan(
				clickSpy.mock.invocationCallOrder[0],
			);
		});

		it('removes the anchor from the body after clicking it', () => {
			// Arrange
			const clickSpy = vi
				.spyOn(HTMLAnchorElement.prototype, 'click')
				.mockImplementation(() => {});
			const removeSpy = vi.spyOn(document.body, 'removeChild');

			// Act
			src.download({ url: 'blob:abc', name: 'a.txt' });

			// Assert
			expect(removeSpy).toHaveBeenCalledTimes(1);
			expect(removeSpy.mock.invocationCallOrder[0]).toBeGreaterThan(
				clickSpy.mock.invocationCallOrder[0],
			);
			expect(document.body.querySelector('a')).toBeNull();
		});

		it('leaves no anchor behind in the DOM', () => {
			// Arrange
			vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
			const before = document.body.children.length;

			// Act
			src.download({ url: 'blob:abc', name: 'a.txt' });

			// Assert
			expect(document.body.children.length).toBe(before);
		});
	});
});
