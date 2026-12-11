// Import-boundary gate. The shared tsconfig includes the DOM lib (the
// ./browser entry needs it), so `document` would typecheck in the core
// entry. This script is what actually keeps the core runtime-agnostic:
//   - core (src/index.ts and its relative imports): no `node:` imports,
//     no bare package imports, no DOM globals.
//   - ./browser entry: no `node:` imports.
//   - ./node entry: unrestricted (it is the Node entry).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOM_GLOBALS =
  /\b(document|window|navigator|localStorage|sessionStorage|location|HTMLElement|customElements)\b/;
const IMPORT_RE =
  /(?:import|export)[^'"]*from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;

function importsOf(file) {
  const source = readFileSync(file, 'utf8');
  const specifiers = [];
  for (const match of source.matchAll(IMPORT_RE)) {
    specifiers.push(match[1] ?? match[2] ?? match[3]);
  }
  return { source, specifiers };
}

function resolveRelative(fromFile, specifier) {
  const base = resolve(dirname(fromFile), specifier);
  for (const candidate of [base.replace(/\.js$/, '.ts'), `${base}.ts`, resolve(base, 'index.ts')]) {
    try {
      readFileSync(candidate, 'utf8');
      return candidate;
    } catch {
      // try next candidate
    }
  }
  return null;
}

const failures = [];

// Core: walk relative imports from src/index.ts.
const seen = new Set();
const queue = [resolve(root, 'src/index.ts')];
while (queue.length > 0) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  const { source, specifiers } = importsOf(file);
  for (const specifier of specifiers) {
    if (specifier.startsWith('node:')) {
      failures.push(`${file}: core must not import '${specifier}'`);
    } else if (specifier.startsWith('.')) {
      const resolved = resolveRelative(file, specifier);
      if (resolved) queue.push(resolved);
      else failures.push(`${file}: cannot resolve relative import '${specifier}'`);
    } else {
      failures.push(`${file}: core must not import package '${specifier}'`);
    }
  }
  // Strip comments and strings before the DOM-global scan so prose like
  // "touch DOM globals" or a message containing "window" cannot trip it.
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/'(?:[^'\\]|\\.)*'/g, "''")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/`(?:[^`\\]|\\.)*`/g, '``');
  const dom = code.match(DOM_GLOBALS);
  if (dom) failures.push(`${file}: core must not reference DOM global '${dom[1]}'`);
}

// Browser entry: no node: imports anywhere in its relative graph
// (excluding the core, which is checked above; re-walking is harmless).
const browserSeen = new Set();
const browserQueue = [resolve(root, 'src/browser/index.ts')];
while (browserQueue.length > 0) {
  const file = browserQueue.pop();
  if (browserSeen.has(file)) continue;
  browserSeen.add(file);
  const { specifiers } = importsOf(file);
  for (const specifier of specifiers) {
    if (specifier.startsWith('node:')) {
      failures.push(`${file}: browser entry must not import '${specifier}'`);
    } else if (specifier.startsWith('.')) {
      const resolved = resolveRelative(file, specifier);
      if (resolved) browserQueue.push(resolved);
    }
  }
}

if (failures.length > 0) {
  console.error('Boundary check failed:');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(
  `Boundary check OK (core files: ${seen.size}, browser graph files: ${browserSeen.size})`,
);
