// Mutation testing of the model: Stryker changes the code on purpose (>= into >, + into -, constants)
// and checks that some test fails. `npm run test:mutation` mutates the whole model,
// `npm run test:mutation:changed` only the code changed on the branch (see tools/mutation-changed.js).
//
// MUTATION_BREAK is the score below which the run fails. Whole model: 43 by default (43.7% in December
// 2026; raise it as the tests improve, the target is 80). Changed code: 80.

// 3000 random farms in tests/robustness.test.js would make every mutant run several minutes;
// 200 still reach every slider range.
process.env.RANDOM_SETTINGS_RUNS ??= '200';

const WHOLE_MODEL_BREAK = 43;

/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  testRunner: 'tap',
  tap: { testFiles: ['tests/*.test.js'], forceBail: true },
  // the tests load build/model.js, so every mutant is built into it first
  buildCommand: 'python3 build.py',
  mutate: ['src/model/**/*.js', '!src/model/node-exports.js'],
  // build output; index.html is rebuilt in the sandbox and must not be mutated itself
  ignorePatterns: ['/index.html', '/build'],
  // keep the sources as they are: a "@ts-nocheck" line on top would end up inside index.html
  disableTypeChecks: false,
  coverageAnalysis: 'perTest',
  reporters: ['clear-text', 'progress', 'html', 'json'],
  thresholds: { high: 90, low: 80, break: Number(process.env.MUTATION_BREAK || WHOLE_MODEL_BREAK) },
};
