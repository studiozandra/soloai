import { paraglideVitePlugin } from '@inlang/paraglide-js'
import { sveltekit } from '@sveltejs/kit/vite';
import type { Plugin, UserConfig } from 'vite';
import { defineConfig } from 'vite';
import { join, resolve } from 'path';
import { partytownVite } from '@qwik.dev/partytown/utils';
import tailwindcss from '@tailwindcss/vite';
import { translateParaglideMessages } from './translate/generate-paraglide';
import { writeFile } from 'fs/promises';
import { existsSync, mkdirSync } from 'fs';
import dotenv from 'dotenv';

async function generateTranslations(): Promise<Plugin> {
  console.log('Translations starting...');
  try {
    await translateParaglideMessages('./messages');
    console.log('Translations generated.');
  } catch (error) {
    console.error('Error generating translations:', error);
    throw error;
  }
  return {
    name: 'generate-translations',
    enforce: 'pre', // This ensures our plugin runs before others
  };
}

// Plugin to suppress CSS @property warnings
function suppressCSSWarnings(): Plugin {
  return {
    name: 'suppress-css-warnings',
    enforce: 'post',
    configResolved() {
      const originalStderrWrite = process.stderr.write;
      process.stderr.write = function(chunk: any, ...args: any[]): boolean {
        const message = chunk.toString();
        // Filter out @property warnings from lightningcss
        if (message.includes('@property') && message.includes('Unknown at rule')) {
          return true;
        }
        if (message.includes('Found') && message.includes('warning') && message.includes('optimizing generated CSS')) {
          return true;
        }
        return originalStderrWrite.call(process.stderr, chunk, ...args);
      };
    }
  };
}

async function downloadFiles(mode?: string | undefined): Promise<Plugin> {
  const env = process.env.NODE_ENV;
  let files: string[][] = [];
  if (env === 'development' && mode?.includes("lupinlearn") && mode?.includes('development')) {
    files = [
      ["https://mautic-dev.lupinlearn.org/mtc.js", "mtc.js"],
      ["https://www.googletagmanager.com/gtm.js?id=GTM-MVWN76TX", "gtm.js"],
      ["https://www.googletagmanager.com/gtag/js?id=G-SX4P3LJZSL", "js.js"],
    ];
  } else if (env === 'development' && mode?.includes("bsos") && mode?.includes('development')) {
    files = [
      ["https://mautic-dev.lupinlearn.org/mtc.js", "mtc.js"],
      ["https://www.googletagmanager.com/gtm.js?id=GTM-MVWN76TX", "gtm.js"],
      ["https://www.googletagmanager.com/gtag/js?id=G-SX4P3LJZSL", "js.js"],
    ];
  } else if ((env === 'production' || mode?.includes('production')) && mode?.includes("lupinlearn")) {
    files = [
      ["https://mautic.lupinlearn.org/mtc.js", "mtc.js"],
      ["https://www.googletagmanager.com/gtm.js?id=GTM-MVWN76TX", "gtm.js"],
      ["https://www.googletagmanager.com/gtag/js?id=G-SX4P3LJZSL", "js.js"],
    ];
  } else if ((env === 'production' || mode?.includes('production')) && mode?.includes("bsos")) {
    files = [
      ["https://mautic.lupinlearn.org/mtc.js", "mtc.js"],
      ["https://www.googletagmanager.com/gtm.js?id=GTM-MVWN76TX", "gtm.js"],
      ["https://www.googletagmanager.com/gtag/js?id=G-SX4P3LJZSL", "js.js"],
    ];
  }
    
  await Promise.all(files.map(async ([url, filename]) => {
    try {
      const response = await fetch(url);
      const content = await response.text();
      const destPath = join(__dirname, 'static/~partytown', filename);
      await writeFile(destPath, content);
      console.log(`Downloaded ${filename} to ${destPath}`);
    } catch (error) {
      console.error(`Error downloading ${filename}:`, error);
    }
  }));

  return {
    name: 'download-files',
    enforce: 'pre', // This ensures our plugin runs before others
  };
}

// Extract tenant name early and synchronously from mode or process.env
// This ensures cache directory is determined before any async operations
function getTenantName(mode?: string): string {
  // Priority: mode > APP env variable > default
  // Mode format is "tenant.environment" e.g., "bsos.development", "lupinlearn.production"
  if (mode?.includes('.')) {
    return mode.split('.')[0];
  }
  // Fallback to APP env variable or default
  return process.env.APP || 'lupinlearn';
}

export default defineConfig(async ({ mode }): Promise<UserConfig> => {
  // Determine tenant name immediately for cache directory
  const tenantName = getTenantName(mode);
  // Use tenant-specific cache directory for isolation
  // const cacheDir = `node_modules/.vite-${tenantName}`;
  const cacheDir = "node_modules/.vite";

  // Ensure cache directory exists before Vite tries to use it
  if (!existsSync(cacheDir)) {
    mkdirSync(cacheDir, { recursive: true });
    console.log(`Created cache directory: ${cacheDir}`);
  }

  // Load tenant-specific environment file based on mode
  // Mode format: "tenant.environment" e.g., "bsos.development", "lupinlearn.production"
  const envFile = `.env.${mode}`;
  const envPath = resolve(process.cwd(), envFile);

  // Check if tenant-specific env file exists and load it
  if (existsSync(envPath)) {
    console.log(`Loading environment from: ${envFile}`);
    const envConfig = dotenv.config({ path: envPath });

    // Override process.env with the loaded values
    if (!envConfig.error) {
      Object.assign(process.env, envConfig.parsed);
    } else {
      console.warn(`Failed to load ${envFile}:`, envConfig.error);
    }
  } else {
    console.warn(`Environment file not found: ${envFile}, falling back to default .env`);
  }

  const translations = await generateTranslations();
  const downloadPartyTownFiles = await downloadFiles(mode);

  return {
    // Use separate cache directories for each tenant to avoid conflicts
    cacheDir,
    server: {
      sourcemapIgnoreList: () => true,
      fs: {
        allow: ['.'],
        // Serve the custom cache directory for deps
        strict: false
      }
    },
    build: {
      sourcemap: false,
      cssMinify: true,
      // Increase chunk size warning limit - handsontable is intentionally large
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Split Handsontable into its own chunk to reduce main bundle size
            if (id.includes('node_modules/handsontable')) {
              return 'handsontable';
            }
            // Split lucide icons into separate chunk
            if (id.includes('node_modules/lucide-svelte')) {
              return 'lucide';
            }
          }
        }
      }
    },
    plugins: [
      suppressCSSWarnings(),
      translations,
      downloadPartyTownFiles,
      paraglideVitePlugin({
        project: './project.inlang',
        outdir: './src/lib/paraglide',
        strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale']
      }),
      tailwindcss(),
      sveltekit(),
      partytownVite({
        dest: join(__dirname, 'static', '~partytown'),
      }),
    ],
    define: {
      '__TENANT__': JSON.stringify(tenantName)
    },
    resolve: {
      alias: {
        '$tenant': resolve(`./src/lib/tenants/${tenantName}`),
        '$tenant-config': resolve(`./src/lib/tenant/configs/${tenantName}.ts`)
      }
    },
    test: {
      include: ['src/tests/**/*.{test,spec}.{js,ts}']
    }
  }
});
