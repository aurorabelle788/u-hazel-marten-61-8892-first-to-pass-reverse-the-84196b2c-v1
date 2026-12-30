# Reverse the lines of a file

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/aurorabelle788/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c-v1/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/aurorabelle788/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c-v1/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun bounty
[u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c):
write a Node 22 program that reads a text file and writes its lines in
reverse order, byte for byte.

## Approach

`main.ts` works on the raw bytes and never decodes the file as text, so
carriage returns, NULs, a byte-order mark and every multi-byte character
keep exactly the bytes they had. Only LF (`0x0A`) ends a line:

- a trailing LF ends the last line — it does not start a further empty one;
- a last line with no LF is still a line and gains one in the output;
- empty input produces an empty output file, which is still written.

The program records each line's start offset in a typed array with one scan
of the bytes, then copies the lines back to front into one preallocated
output buffer (the
input's length, plus one byte when the input has no final LF) and writes it
with a single synchronous `writeFileSync`. That is linear time and memory
with no per-line writes or inserts, so 1,000,000 lines / 10,000,000 bytes
run in a fraction of a second. Standard output stays silent.

## Run

As the grader runs it (no argument; reads the only `/input/<id>.in`, writes
`/output/<id>.out`):

```sh
node main.ts
```

Locally, point it at your own directories:

```sh
mkdir -p /tmp/in /tmp/out
printf 'one\ntwo\nthree\n' > /tmp/in/demo.in
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/demo.out   # three / two / one
```

## Test

Run it once per public example from the bounty kit and compare bytes:

```sh
for f in examples/input/*.in; do
  id=$(basename "$f" .in)
  rm -rf /tmp/in /tmp/out && mkdir -p /tmp/in /tmp/out
  cp "$f" /tmp/in/
  MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
  cmp "/tmp/out/$id.out" "examples/reference/$id.out" && echo "$id ok"
done
```

MIT licensed.
