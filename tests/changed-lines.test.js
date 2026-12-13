// Mutate targets for `npm run test:mutation:changed`, built from `git diff --unified=0`.

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { changedLineRanges, isMutatedModelFile, mutateTargets } = require('../tools/changed-lines.js');

const DIFF = [
  'diff --git a/src/model/warnings.js b/src/model/warnings.js',
  'index 1111111..2222222 100644',
  '--- a/src/model/warnings.js',
  '+++ b/src/model/warnings.js',
  '@@ -10,2 +10,3 @@ function addWarnings(results) {',
  '-old',
  '+new',
  '@@ -40 +41 @@ function other() {',
  '-old line',
  '+new line',
  '@@ -60,4 +62,0 @@',
  '-removed only',
  'diff --git a/src/model/old.js b/src/model/old.js',
  'deleted file mode 100644',
  '--- a/src/model/old.js',
  '+++ /dev/null',
  '@@ -1,5 +0,0 @@',
  '-gone',
].join('\n');

test('changed lines are read from every hunk that adds lines', () => {
  assert.deepEqual(changedLineRanges(DIFF), [
    { file: 'src/model/warnings.js', start: 10, end: 12 },
    { file: 'src/model/warnings.js', start: 41, end: 41 },
  ]);
});

test('an empty diff has no changed lines', () => {
  assert.deepEqual(changedLineRanges(''), []);
});

test('only model sources are mutated, without the Node re-exports', () => {
  assert.equal(isMutatedModelFile('src/model/stages/subsidies.js'), true);
  assert.equal(isMutatedModelFile('src/model/node-exports.js'), false);
  assert.equal(isMutatedModelFile('src/ui/render.js'), false);
  assert.equal(isMutatedModelFile('src/model/data/notes.md'), false);
});

test('new files are mutated whole and changed files by line range', () => {
  const ranges = [
    { file: 'src/model/warnings.js', start: 10, end: 12 },
    { file: 'src/model/land-shortage.js', start: 1, end: 3 },
    { file: 'src/ui/render.js', start: 5, end: 5 },
  ];
  const newFiles = ['src/model/land-shortage.js', 'tests/new.test.js'];
  assert.deepEqual(mutateTargets(ranges, newFiles), [
    'src/model/land-shortage.js',
    'src/model/warnings.js:10-12',
  ]);
});
