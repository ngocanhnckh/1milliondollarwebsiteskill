// Bundles ../assets/motion.js (and the lazily imported world.js chunk) into ./dist.
import * as esbuild from 'esbuild';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
await esbuild.build({
  entryPoints: [path.join(here, '../assets/motion.js')], bundle: true, splitting: true, format: 'esm', minify: true,
  outdir: path.join(here, 'dist'), entryNames: '[name]', chunkNames: '[name]-[hash]', nodePaths: [path.join(here, 'node_modules')],
});
console.log('built starter/dist');
