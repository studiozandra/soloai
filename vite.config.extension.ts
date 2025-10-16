import { defineConfig, Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { resolve } from 'path';
import { createWriteStream, existsSync, readFileSync, unlinkSync } from 'fs';
import { sveltePreprocess } from 'svelte-preprocess';
import archiver from 'archiver';

// Custom plugin to copy manifest.json to build directory
const copyFiles = (originServer: string): Plugin => {
  return {
    name: 'copy-files',
    generateBundle() {
      const files = [
        "manifest.json",
        "icon16.png",
        "icon32.png",
        "icon48.png",
        "icon128.png",
        "background.js"
      ];
      files.forEach(file => {
        const filePath = resolve(__dirname, `src/extension/${file}`);
        let fileContent;
        if (!originServer.includes("localhost")) {
          if (file === "background.js") {
            fileContent = readFileSync(filePath, { encoding: 'utf-8' });
            fileContent = fileContent.replace("http://localhost:5173", originServer);
          } else if (file === "manifest.json") {
            fileContent = readFileSync(filePath, { encoding: 'utf-8' });
            fileContent = fileContent.replaceAll('    "http://localhost:5173/*",', '');
            const jsonArray = fileContent.split("\n").filter(line => line.trim() !== "");
            fileContent = jsonArray.join("\n");
          }
          else {
            fileContent = readFileSync(filePath);
          }
        }
        else {
          fileContent = readFileSync(filePath);
        }
        this.emitFile({
          type: 'asset',
          fileName: file,
          source: fileContent
        });
      });
    }
  };
};

// Custom plugin to zip the extension folder
const zipExtension = (originServer: string): Plugin => {
  return {
    name: 'zip-extension',
    closeBundle() {
      if (originServer.includes("localhost")) {
        // delete the zip file if it exists
        const zipFilePath = resolve(__dirname, 'build/besmartonsocial.zip');
        if (existsSync(zipFilePath)) {
          unlinkSync(zipFilePath);
        }
      } else {
        const output = createWriteStream(resolve(__dirname, 'build/besmartonsocial.zip'));
        const archive = archiver('zip', {
          zlib: { level: 9 } // Set the compression level
        });
  
        output.on('close', () => {
          console.log(`Zip file has been created. Total bytes: ${archive.pointer()}`);
        });
  
        archive.on('error', (err) => {
          throw err;
        });
  
        archive.pipe(output);
        archive.directory(resolve(__dirname, 'build/extension'), false);
        archive.finalize();
      }
    }
  };
};

export default defineConfig(({ mode }) => {
  // Set the authServer based on the mode
  const productionUrl = "https://www.besmartonsocial.com";
  const developmentUrl = "http://localhost:5173";
  const originServer = mode.includes('production') ? productionUrl : developmentUrl;
  
  return {
    build: {
      lib: {
        entry: 'src/extension/index.ts',
        formats: ['es'],
        fileName: 'bundle'
      },
      minify: false,
      outDir: 'build/extension',
      emptyOutDir: true,
    },
    plugins: [
      svelte({
        preprocess: sveltePreprocess(),
        compilerOptions: {
          customElement: false
        }
      }),
      copyFiles(originServer),
      zipExtension(originServer)
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src/extension')
      }
    },
    define: {
      // Inject the authServer value for use in helper.ts and other TypeScript files
      __ORIGIN_SERVER__: JSON.stringify(originServer)
    }
  }
});