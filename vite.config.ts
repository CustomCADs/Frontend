/// <reference types="vitest/config" />
import * as vite from 'vite';
import * as vitePlugins from './vite.plugins';
import * as viteHelper from './vite.helper';

export default vite.defineConfig(({ mode }) => ({
	plugins: [
		vitePlugins.tanstackStart({ mode }),
		vitePlugins.react(),
		vitePlugins.tailwindcss(),
		vitePlugins.cloudflare({ enable: mode !== 'test' }),
	],
	build: { assetsInlineLimit: 0 },
	test: {
		globals: true,
		environment: 'jsdom',
		coverage: {
			provider: 'v8',
			reporter: ['text', 'html'],
			include: ['src/lib/**/*.{ts,tsx,js,jsx}', 'src/app/utils/**/*.{ts,tsx}'],
			exclude: [
				'src/**/*.d.ts',
				'src/**/index.ts',
				'src/**/*.test.*',
				'src/**/*.spec.*',
				'src/lib/cad/**/**.ts',
				'src/lib/isomorphic/**/**.ts',
				'src/lib/hubs/**/**.ts',
				'src/lib/utils/tooling/**/**.ts',
				'src/app/utils/page.ts',
				'src/app/utils/calculate-3D.ts',
			],
			thresholds: {
				perFile: true,
				lines: 100,
				functions: 100,
				branches: 100,
				statements: 100,
			},
		},
	},
	server: viteHelper.server({ mode }),
	resolve: { tsconfigPaths: true },
}));
