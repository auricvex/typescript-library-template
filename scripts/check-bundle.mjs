// Browser bundle budget: the built ./browser entry plus the core entry
// it imports, gzipped, must stay under the budget, and must not
// reference Node builtins. (Summing the two files a browser consumer
// actually downloads; a bundler would do marginally better.) The budget is
// deliberately small for the example code; raise it only by an explicit
// decision in the same PR that needs the room, never silently.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const BUDGET_BYTES = 10 * 1024;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const entry = resolve(root, 'dist/browser/index.js');
const code = readFileSync(entry, 'utf8');

if (/from\s*['"]node:|import\s*\(\s*['"]node:|require\(\s*['"]node:/.test(code)) {
  console.error('Bundle check failed: dist/browser/index.js references a node: builtin');
  process.exit(1);
}

const core = readFileSync(resolve(root, 'dist/index.js'), 'utf8');
const total = code.length + core.length;
const gzipped = gzipSync(code + core).length;
console.log(`Browser bundle: ${total} bytes, ${gzipped} bytes gzipped (budget ${BUDGET_BYTES})`);
if (gzipped > BUDGET_BYTES) {
  console.error('Bundle check failed: over budget');
  process.exit(1);
}
console.log('Bundle check OK');
