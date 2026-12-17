import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const web = join(import.meta.dirname, '..');
const out = join(web, '.test-build');
const info = join(out, 'tests.tsbuildinfo');
const inventory = join(out, 'outputs.json');
const emitted = () => readdirSync(out, { recursive: true }).filter(file => file.endsWith('.js')).sort();
const previous = existsSync(out) ? emitted() : [];
let rebuild = !existsSync(inventory) || readFileSync(inventory, 'utf8') !== JSON.stringify(previous);
for (const file of previous) {
  const source = join(web, '..', file.slice(0, -3));
  if (!existsSync(source + '.ts') && !existsSync(source + '.tsx')) {
    rmSync(join(out, file));
    rebuild = true;
  }
}
if (rebuild) rmSync(info, { force: true });
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.test.json'], { cwd: web, stdio: 'inherit' });
const outputs = JSON.stringify(emitted());
if (rebuild || outputs !== JSON.stringify(previous)) writeFileSync(inventory, outputs);
