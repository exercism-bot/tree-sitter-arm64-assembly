# tree-sitter-arm64-assembly

This is a [tree-sitter](https://tree-sitter.github.io/) grammar for ARM64 (AArch64) assembly, written in the GNU assembler (`as`) syntax taught by [Exercism's ARM64 Assembly track](https://github.com/exercism/arm64-assembly).
Exercism's [representer](https://github.com/exercism/representer) uses it to parse students' solutions.

The grammar's language name is `arm64_assembly`.

## What it covers

- Labels, including dot-prefixed local labels (`.loop:`), numeric local labels (`1:`) with `1b` and `1f` references, and labels built from macro arguments (`.copy_\name:`, `.L\@:`).
- Instructions with any mnemonic, including conditional branches such as `b.eq`.
- Operands: registers (`x0`, `w1`, `sp`, `xzr`, `v0` to `v31` and the `q`, `d`, `s`, `h` and `b` views), immediates (`#4`, `#-16`, `#'A'`, `#(A + 1) * 2`), memory operands with offsets and writeback (`[x0, #8]!`, `[x0], #1`, `[x0, x1, lsl #3]`), shifts, extends, condition codes, vector arrangements (`v0.16b`, `v1.s[1]`), register lists (`{v0.16b-v3.16b}`), `:lo12:` relocations, Mach-O `@PAGE` suffixes and `=label` literal pool loads.
- Directives with their arguments, `.equ` and `.set` constants, `NAME = value`, and `.req` register aliases.
- Macro definitions (`.macro` to `.endm`) with their parameters, and `\name` argument references in the body.
- `//` and `/* */` comments, `#` comments at the start of a statement, and `;` between statements on one line.

## What it doesn't parse yet

- The grammar treats `.if`, `.else` and `.endif` as plain directives, so conditional blocks are flat in the tree.
- C preprocessor lines in `.S` files (`#include`, `#define`) parse as `#` comments.
- Armv8 assembler syntaxes other than GNU as (such as armasm) are out of scope.

## Building and testing

The grammar uses tree-sitter CLI 0.25.10, and `src/parser.c` is committed at ABI 15.

```sh
npx tree-sitter-cli@0.25.10 generate
npx tree-sitter-cli@0.25.10 test
npx tree-sitter-cli@0.25.10 parse path/to/file.s
```

The corpus tests in `test/corpus/` use code from the track's example solutions and hand-written snippets.
