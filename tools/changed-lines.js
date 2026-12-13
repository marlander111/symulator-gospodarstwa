// Turns `git diff --unified=0` output into Stryker mutate targets ("file:start-end"), so that a
// mutation run checks only the model code a branch has added or changed.

/** Header of a changed file in the diff; deleted files show "+++ /dev/null". */
const NEW_FILE_HEADER = /^\+\+\+ b\/(.+)$/;
/** Hunk header: "@@ -old[,count] +new[,count] @@"; a count of 0 means lines were only removed. */
const HUNK_HEADER = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

const MODEL_DIRECTORY = 'src/model/';
/** Only re-exports the model for Node; it has no logic to mutate. */
const NOT_MUTATED = new Set(['src/model/node-exports.js']);

/**
 * Line ranges added or changed in each file of a diff.
 * @param {string} diffText - output of `git diff --unified=0`
 * @returns {{file: string, start: number, end: number}[]} ranges with first and last line, both included
 */
function changedLineRanges(diffText) {
  const ranges = [];
  let file = null;
  for (const line of diffText.split('\n')) {
    if (line.startsWith('+++ ')) {
      const header = NEW_FILE_HEADER.exec(line);
      file = header ? header[1] : null;
      continue;
    }
    const hunk = HUNK_HEADER.exec(line);
    if (!hunk || file === null) continue;
    const start = Number(hunk[1]);
    const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
    if (count > 0) ranges.push({ file, start, end: start + count - 1 });
  }
  return ranges;
}

/** True for model source files that mutation testing covers. */
function isMutatedModelFile(file) {
  return file.startsWith(MODEL_DIRECTORY) && file.endsWith('.js') && !NOT_MUTATED.has(file);
}

/**
 * Stryker mutate targets: new files whole, changed files by line range; other files are left out.
 * @param {{file: string, start: number, end: number}[]} ranges - from changedLineRanges
 * @param {string[]} newFiles - files not yet known to git
 * @returns {string[]} targets such as "src/model/warnings.js:10-14"
 */
function mutateTargets(ranges, newFiles) {
  const wholeFiles = newFiles.filter(isMutatedModelFile);
  const inWholeFile = new Set(wholeFiles);
  const lineTargets = ranges
    .filter(range => isMutatedModelFile(range.file) && !inWholeFile.has(range.file))
    .map(range => `${range.file}:${range.start}-${range.end}`);
  return [...wholeFiles, ...lineTargets];
}

module.exports = { changedLineRanges, isMutatedModelFile, mutateTargets };
