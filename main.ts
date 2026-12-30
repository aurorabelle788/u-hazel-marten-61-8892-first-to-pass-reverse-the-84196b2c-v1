// Reverse the lines of a file, byte for byte.
//
// The grader runs this with no argument: the single file /input/<id>.in is
// read and the answer written to /output/<id>.out (the directories may be
// handed over as MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR instead).
//
// Only LF (0x0A) ends a line. A trailing LF ends the last line and does not
// start a further empty one; a last line without an LF is still a line and
// gains one in the output. Empty input gives an empty (but written) output.
// Everything is done on the raw bytes -- the file is never decoded as text --
// so CR, NUL, a byte-order mark and every multi-byte character keep exactly
// the bytes they had, wherever their line lands.
//
// Method: one scan records each line's start offset in a typed array, then
// the lines are copied back to front into a single preallocated output
// buffer and written with one synchronous write. Linear time and memory,
// no per-line writes and no quadratic inserts, so the largest allowed file
// (1,000,000 lines, 10,000,000 bytes) finishes far inside its time cap.
// Standard output stays silent.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The input directory holds exactly one file, <id>.in. Sorting the names
// makes the choice deterministic even if extra .in files ever appear
// (readdir order is filesystem-dependent); with the single grader file
// this changes nothing.
const inputName = readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .sort()[0];
if (!inputName) throw new Error("no .in file in input directory");

const data = readFileSync(join(inputDir, inputName));
const outPath = join(outputDir, inputName.slice(0, -3) + ".out");
mkdirSync(outputDir, { recursive: true });

if (data.length === 0) {
  // Empty input: the empty answer file must still be written.
  writeFileSync(outPath, data);
} else {
  // Record where each line starts: at 0, and just after every LF except a
  // final one (a trailing LF ends the last line; no empty line follows it),
  // which is why the scan stops before the last byte. Offsets fit easily in
  // 32 bits; the array doubles as needed, so no line count is assumed.
  let capacity = 1024;
  let starts = new Uint32Array(capacity);
  let lineCount = 0;
  starts[lineCount++] = 0;
  const lastIndex = data.length - 1;
  for (let i = 0; i < lastIndex; i++) {
    if (data[i] === LF) {
      if (lineCount === capacity) {
        const grown = new Uint32Array(capacity * 2);
        grown.set(starts);
        starts = grown;
        capacity *= 2;
      }
      starts[lineCount++] = i + 1;
    }
  }

  // The answer is the same length as the input, plus one LF when the input
  // does not end with one (every output line is LF-terminated).
  const endsWithLf = data[lastIndex] === LF;
  const out = Buffer.allocUnsafe(data.length + (endsWithLf ? 0 : 1));

  // Copy the lines back to front. `nextStart` is the following line's start
  // (for the last line, a sentinel one past where its content ends), so each
  // line's content is [start, nextStart - 1): the byte before the next line
  // is this line's LF, or the sentinel accounts for a missing final LF.
  let writeAt = 0;
  let nextStart = data.length + (endsWithLf ? 0 : 1);
  for (let i = lineCount - 1; i >= 0; i--) {
    const start = starts[i];
    const end = nextStart - 1;
    if (end > start) data.copy(out, writeAt, start, end);
    writeAt += end - start;
    out[writeAt++] = LF;
    nextStart = start;
  }

  writeFileSync(outPath, out);
}
