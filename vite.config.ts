import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function collectShadixFiles(rootDir: string, currentDir: string): Array<{path: string; content: string; category: string; bytes: number}> {
  const results: Array<{path: string; content: string; category: string; bytes: number}> = [];
  if (!fs.existsSync(currentDir)) return results;

  const entries = fs.readdirSync(currentDir, {withFileTypes: true});
  for (const entry of entries) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectShadixFiles(rootDir, full));
    } else if (entry.isFile()) {
      const rel = 'shadix-soul/' + path.relative(rootDir, full).split(path.sep).join('/');
      const content = fs.readFileSync(full, 'utf8');
      const parts = rel.split('/');
      const category = parts.length > 2 ? parts[1] : 'root';
      results.push({path: rel, content, category, bytes: Buffer.byteLength(content, 'utf8')});
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

export default defineConfig(() => {
  const virtualId = 'virtual:shadix-source';
  const resolvedVirtualId = '\0' + virtualId;
  const shadixDir = path.resolve(__dirname, 'shadix-soul');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'shadix-source-virtual-module',
        resolveId(id) {
          if (id === virtualId) return resolvedVirtualId;
          return null;
        },
        load(id) {
          if (id === resolvedVirtualId) {
            const files = collectShadixFiles(shadixDir, shadixDir);
            return `export const shadixFiles = ${JSON.stringify(files)};`;
          }
          return null;
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
