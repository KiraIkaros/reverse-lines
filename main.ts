import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

function reverseLines(data) {
  const n = data.length;
  if (n === 0) return Buffer.alloc(0);
  // One scan recording each line's start offset. A trailing LF ends the
  // last line; it does not start a further empty one, so a start is only
  // recorded when a byte follows the LF.
  const endsWithLf = data[n - 1] === 10;
  let starts = new Int32Array(1024);
  let lines = 0;
  starts[lines++] = 0;
  for (let i = 0; i < n; i++) {
    if (data[i] === 10 && i + 1 < n) {
      if (lines === starts.length) {
        const bigger = new Int32Array(starts.length * 2);
        bigger.set(starts);
        starts = bigger;
      }
      starts[lines++] = i + 1;
    }
  }
  const out = Buffer.alloc(endsWithLf ? n : n + 1);
  let pos = 0;
  let endExclusive = n;
  for (let line = lines - 1; line >= 0; line--) {
    const start = starts[line];
    let end = endExclusive;
    if (end > start && data[end - 1] === 10) end--;
    if (end > start) data.copy(out, pos, start, end);
    pos += end - start;
    out[pos++] = 10;
    endExclusive = start;
  }
  return out;
}

const arg = process.argv[2];
if (arg !== undefined) {
  writeFileSync(1, reverseLines(readFileSync(arg)));
} else {
  const name = readdirSync("/input", { withFileTypes: true })
    .find((e) => e.isFile() && e.name.endsWith(".in")).name;
  const out = reverseLines(readFileSync("/input/" + name));
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + name.slice(0, -3) + ".out", out);
}
