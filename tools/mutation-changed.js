// Mutation testing of the model code changed since the branch left the base branch (default
// origin/main; set MUTATION_BASE to change it). Uncommitted changes and new files count too.
// The run fails below a score of 80% (set MUTATION_BREAK to change it).

const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');
const { changedLineRanges, mutateTargets } = require('./changed-lines.js');

const DEFAULT_BASE = 'origin/main';
const DEFAULT_BREAK = '80';
const STRYKER = path.join(__dirname, '..', 'node_modules', '@stryker-mutator', 'core', 'bin', 'stryker.js');

const git = args => execFileSync('git', args, { encoding: 'utf8' });

function changedModelTargets(base) {
  const forkPoint = git(['merge-base', base, 'HEAD']).trim();
  const diff = git(['diff', '--unified=0', '--no-color', '--no-ext-diff', forkPoint, '--', 'src/model']);
  const newFiles = git(['ls-files', '--others', '--exclude-standard', '--', 'src/model'])
    .split('\n')
    .filter(Boolean);
  return mutateTargets(changedLineRanges(diff), newFiles);
}

function main() {
  const base = process.env.MUTATION_BASE || DEFAULT_BASE;
  const targets = changedModelTargets(base);
  if (targets.length === 0) {
    console.log(`No model code changed since ${base}: nothing to mutate.`);
    return 0;
  }
  console.log(`Mutating ${targets.length} changed part(s) of the model since ${base}.`);
  const run = spawnSync(process.execPath, [STRYKER, 'run', '--mutate', targets.join(',')], {
    stdio: 'inherit',
    env: { ...process.env, MUTATION_BREAK: process.env.MUTATION_BREAK || DEFAULT_BREAK },
  });
  return run.status === null ? 1 : run.status;
}

process.exitCode = main();
