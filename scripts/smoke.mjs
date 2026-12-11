// Clean-room smoke test: pack the tarball, install it into a fresh
// project outside the repo (no workspace links), import every exported
// subpath in Node, and run the example. This proves the package works
// for a consumer and catches phantom dependencies. Importing ./browser
// here is import-only proof that it loads without DOM access at module
// scope; it is not browser end-to-end coverage.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const dir = mkdtempSync(join(tmpdir(), 'library-smoke-'));

try {
  const packOutput = execFileSync('npm', ['pack', '--json', '--pack-destination', dir], {
    cwd: root,
    encoding: 'utf8',
  });
  // npm <= 11 prints an array; npm >= 12 prints an object keyed
  // by package name.
  const parsed = JSON.parse(packOutput);
  const pack = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0];
  const tarball = join(dir, pack.filename);

  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'smoke-consumer', private: true, type: 'module' }, null, 2),
  );
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', tarball], {
    cwd: dir,
    stdio: 'inherit',
  });

  const smoke = `
import { greet, GreetError } from '${pkg.name}';
import { greetFromEnv } from '${pkg.name}/node';
import { greetInDocument } from '${pkg.name}/browser';
import pkgJson from '${pkg.name}/package.json' with { type: 'json' };

if (greet('Ada').message !== 'Hello, Ada!') throw new Error('core greet mismatch');
if (greet('Ada', 'formal').message !== 'Good day, Ada.') throw new Error('formal mismatch');
try {
  greet('');
  throw new Error('empty name should throw');
} catch (error) {
  if (!(error instanceof GreetError) || error.code !== 'empty-name') throw error;
}
process.env.GREET_NAME = 'Grace';
if (greetFromEnv().message !== 'Hello, Grace!') throw new Error('node entry mismatch');
const target = { textContent: null };
greetInDocument('Ada', target);
if (target.textContent !== 'Hello, Ada!') throw new Error('browser entry mismatch');
if (pkgJson.name !== '${pkg.name}') throw new Error('package.json subpath mismatch');
console.log('clean-room smoke OK on', process.version);
`;
  writeFileSync(join(dir, 'smoke.mjs'), smoke);
  execFileSync('node', ['smoke.mjs'], { cwd: dir, stdio: 'inherit' });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
