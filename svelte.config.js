import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	// Consult https://kit.svelte.dev/docs/integrations#preprocessors
	// for more information about preprocessors
	vitePlugin: {
		inspector: true
	},
	preprocess:[
		vitePreprocess()
	],
	onwarn: (warning, handler) => {
		if (warning.code === 'css-unused-selector') {
				return;
		}
		handler(warning);
	},
	kit: {
		// adapter-auto only supports some environments, see https://kit.svelte.dev/docs/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://kit.svelte.dev/docs/adapters for more information about adapters.
    adapter: adapter({
      out: 'build',
      precompress: true,
    }),
		alias: {
			$extension: 'src/extension',
			$chatbot: 'src/chatbot',
		},
    csrf: {
      trustedOrigins: [
				'https://www.lupinlearn.org',
				'https://lupinlearn.org',
				'https://www.besmartonsocial.com',
				'https://besmartonsocial.com',
			]
    }
	}
};

export default config;
