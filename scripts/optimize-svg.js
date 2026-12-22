// Runs the local svgoptimizer/ tool (git-ignored, see AGENTS.md) on a folder of SVGs.
// Usage: npm run svg -- [inputDir] [outputDir] [--watch]
// Defaults: svgoptimizer/input -> svgoptimizer/output
// Local tooling only: never deployed, never part of the site.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'svgoptimizer');

const args = process.argv.slice(2);
const watch = args.includes('--watch');
const [inArg, outArg] = args.filter((a) => !a.startsWith('--'));
const input = path.resolve(inArg ?? path.join(tool, 'input'));
const output = path.resolve(outArg ?? path.join(tool, 'output'));

if (!existsSync(path.join(tool, 'node_modules'))) {
  console.error('svgoptimizer/node_modules missing: run "npm install" inside svgoptimizer/ first.');
  process.exit(1);
}
if (!existsSync(input) || !statSync(input).isDirectory()) {
  console.error(`Input folder not found: ${input}`);
  process.exit(1);
}
if (input === output || output.startsWith(input + path.sep)) {
  console.error('Output folder must not be the same as, or inside, the input folder.');
  process.exit(1);
}

const svgs = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((f) => f.toLowerCase().endsWith('.svg'))
    .map((f) => [f, statSync(path.join(dir, f)).size]);

// The tool only works with paths relative to its own folder (absolute ones silently process nothing).
const child = spawn(
  process.execPath,
  ['index.js', '--input', path.relative(tool, input), '--output', path.relative(tool, output), ...(watch ? ['--watch'] : [])],
  { cwd: tool, stdio: 'inherit' },
);

child.on('exit', (code) => {
  if (code) process.exit(code);
  if (watch) return;
  const kb = (n) => (n / 1024).toFixed(1) + ' KB';
  let before = 0, after = 0;
  for (const [f, size] of svgs(input)) {
    const out = path.join(output, f);
    if (!existsSync(out)) { console.log(`MISSING ${f}`); continue; }
    const o = statSync(out).size;
    before += size; after += o;
    console.log(`${f}: ${kb(size)} -> ${kb(o)} (${Math.round((1 - o / size) * 100)}% smaller)`);
  }
  console.log(`Output: ${output}`);
});
