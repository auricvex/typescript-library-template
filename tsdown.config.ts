import { defineConfig } from 'tsdown';

// One entry per package.json subpath export. ESM only, declarations and
// source maps published. Output extensions are pinned explicitly so the
// exports map, tarball check, and bundle check point at real filenames
// (.js / .d.ts, never .mjs / .d.mts) regardless of tsdown defaults.
export default defineConfig({
  entry: ['src/index.ts', 'src/node/index.ts', 'src/browser/index.ts'],
  format: ['esm'],
  target: 'es2022',
  platform: 'neutral',
  dts: true,
  sourcemap: true,
  treeshake: true,
  clean: true,
  outDir: 'dist',
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
  // Node builtins stay external (the ./node entry imports node:process);
  // platform 'neutral' would otherwise warn about unresolved imports.
  deps: { neverBundle: [/^node:/] },
});
