/**
 * Verifies the built package for the only module system it supports: ES modules.
 *
 * 1. The emitted JavaScript must not reference Node built-ins, so it stays usable in
 *    browsers and other JS runtimes.
 * 2. `import 'uuid-generator-ts'` must work from a throwaway consumer directory, so the
 *    `exports` map and the `.js` import specifiers are honoured exactly like after an npm
 *    install.
 *
 * Requires `pnpm run build` to have run before.
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(here, '..');
const distDir = path.join(packageRoot, 'dist');
const entryPoint = path.join(distDir, 'index.js');

if (!fs.existsSync(entryPoint)) {
  console.error(
    `Missing build output: ${entryPoint}. Run "pnpm run build" first.`,
  );
  process.exit(1);
}

let failed = false;

const nodeOnlyPattern = /from\s*['"]node:|require\s*\(/;
const emittedFiles = fs
  .readdirSync(distDir)
  .filter(file => file.endsWith('.js'));
const nodeOnlyFiles = emittedFiles.filter(file =>
  nodeOnlyPattern.test(fs.readFileSync(path.join(distDir, file), 'utf8')),
);

if (nodeOnlyFiles.length > 0) {
  failed = true;
  console.error(
    `FAIL built output is not runtime independent: ${nodeOnlyFiles.join(', ')}`,
  );
} else {
  console.log(
    `ok  built output has no Node.js built-in imports (${emittedFiles.join(', ')})`,
  );
}

const consumer = fs.mkdtempSync(path.join(os.tmpdir(), 'uuid-generator-ts-'));
const nodeModules = path.join(consumer, 'node_modules');
fs.mkdirSync(nodeModules, {recursive: true});
fs.symlinkSync(packageRoot, path.join(nodeModules, 'uuid-generator-ts'));
fs.writeFileSync(
  path.join(consumer, 'package.json'),
  `${JSON.stringify({name: 'consumer', private: true}, null, 2)}\n`,
);

const assertions =
  'if (typeof UUID !== "function") {throw new Error("UUID is not exported");}' +
  'if (!UUID.isValidUUID(new UUID().toString())) {throw new Error("generated UUID is invalid");}';

const label = "import 'uuid-generator-ts'";

try {
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import {UUID} from 'uuid-generator-ts';${assertions}`,
    ],
    {cwd: consumer, stdio: 'pipe'},
  );
  console.log(`ok  ${label}`);
} catch (error) {
  failed = true;
  console.error(`FAIL ${label}`);
  console.error(error.stderr ? error.stderr.toString() : error.message);
}

fs.rmSync(consumer, {recursive: true, force: true});

if (failed) {
  process.exit(1);
}
