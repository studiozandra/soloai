// vite.config.chatbot.js
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { sveltePreprocess }  from 'svelte-preprocess';
import path from 'path';
import { paraglide } from '@inlang/paraglide-sveltekit/vite';
import type { Plugin } from 'vite';
import { translateParaglideMessages } from './translate/generate-paraglide';

const entryPath = path.resolve(__dirname, 'src/chatbot/main.ts');

function generateTranslations(): Plugin {
  return {
    name: 'generate-translations',
    enforce: 'pre', // This ensures our plugin runs before others

		async buildStart() {
      console.log('Translations starting...');
      try {
        await translateParaglideMessages('./messages');
				console.log('Translations generated.');
      } catch (error) {
        console.error('Error generating translations:', error);
        throw error;
      }
    },
  };
}

export default defineConfig({
  build: {
    outDir: 'build/chatbot',
    emptyOutDir: true,
    lib: {
      entry: entryPath,
      name: 'ChatbotWidget',
      fileName: 'chatbot-widget',
      formats: ['iife'],
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css') return 'chatbot-widget.css';
          return assetInfo.name || 'unknown';
        },
      },
      external: [],
    },
  },
  plugins: [
    paraglide({ 
      project: './project.inlang', 
      outdir: './src/lib/paraglide' 
    }),
		generateTranslations(),
    svelte({
      preprocess: sveltePreprocess(),
      emitCss: true,
    }),
  ],
});
