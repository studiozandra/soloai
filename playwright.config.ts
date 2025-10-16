import type { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
	webServer: {
		command: 'npm run build && npm run preview',
		port: 5173,
		reuseExistingServer: !process.env.CI,
	},
	testDir: 'tests',
	testMatch: /(.+\.)?(test|spec)\.[jt]s/,
	reporter: [
		['html', { outputFolder: 'test-results' }],
		[process.env.CI ? 'github' : 'list'],
	],
	testIgnore: process.env.CI ? '**/dev-*.@(test|spec).[jt]s' : undefined,
};

export default config;
