/**
 * @file Tree-sitter grammar for ARM64 (AArch64) assembly in GNU as syntax, used by Exercism's representer
 * @author Exercism
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// GNU as lets a symbol contain `\@` (the macro invocation counter) and `\()`
// (an empty separator), and a macro argument such as `\name`, as in
// `.Lloop\@:` and `.copy_\name:` inside a macro body.
const NAME_CHAR = /([A-Za-z0-9_$]|\\@|\\\(\)|\\[A-Za-z_])/.source;

const PREC = {
  logical_or: 1,
  logical_and: 2,
  compare: 3,
  bit_or: 4,
  bit_xor: 5,
  bit_and: 6,
  shift: 7,
  additive: 8,
  multiplicative: 9,
  unary: 10,
};

const SHIFTS = ['lsl', 'lsr', 'asr', 'ror', 'msl'];
const EXTENDS = ['uxtb', 'uxth', 'uxtw', 'uxtx', 'sxtb', 'sxth', 'sxtw', 'sxtx'];
const CONDITIONS = [
  'eq', 'ne', 'cs', 'hs', 'cc', 'lo', 'mi', 'pl',
  'vs', 'vc', 'hi', 'ls', 'ge', 'lt', 'gt', 'le', 'al', 'nv',
];

const caseInsensitive = (word) =>
  new RegExp(word.split('').map((c) => `[${c.toLowerCase()}${c.toUpperCase()}]`).join(''));

module.exports = grammar({
  name: 'arm64_assembly',

  extras: ($) => [/[ \t\f\r]+/, /\\\r?\n/, $.comment],

  rules: {
    source_file: ($) => seq(repeat($._line), optional($._statements)),

    _line: ($) => seq(optional($._statements), $._newline),

    _newline: (_) => /\n/,

    // `;` separates statements on one line.
    _statements: ($) =>
      choice(
        seq($._statement, repeat(seq(';', optional($._statement)))),
        seq(';', repeat(seq(optional($._statement), ';')), optional($._statement)),
      ),

    _statement: ($) =>
      choice(
        seq(repeat1($.label), optional(choice($._item, $.line_comment))),
        $._item,
        $.line_comment,
      ),

    _item: ($) =>
      choice(
        $.instruction,
        $.directive,
        $.symbol_definition,
        $.register_alias,
        $.macro_definition,
      ),

    label: ($) =>
      seq(
        field('name', choice(
          alias($._mnemonic, $.identifier),
          alias($._dot_name, $.identifier),
          alias(/[0-9]+/, $.local_label),
          $.macro_argument,
        )),
        ':',
      ),

    instruction: ($) =>
      seq(
        field('mnemonic', alias($._mnemonic, $.mnemonic)),
        optional(seq(
          field('operand', $._operand),
          repeat(seq(',', field('operand', $._operand))),
        )),
      ),

    directive: ($) =>
      seq(
        field('name', alias($._dot_name, $.directive_name)),
        optional(seq(
          field('argument', $._expression),
          repeat(seq(optional(','), field('argument', $._expression))),
        )),
      ),

    // `.equ NAME, value`, `.set NAME, value` and `NAME = value`
    symbol_definition: ($) =>
      choice(
        seq(
          choice('.equ', '.set', '.eqv', '.equiv'),
          field('name', choice($.identifier, alias($._dot_name, $.identifier), $.macro_argument)),
          ',',
          field('value', $._expression),
        ),
        prec(1, seq(field('name', alias($._mnemonic, $.identifier)), '=', field('value', $._expression))),
      ),

    // `name .req x0`
    register_alias: ($) =>
      seq(
        field('name', alias($._mnemonic, $.identifier)),
        '.req',
        field('register', choice($.register, $.identifier)),
      ),

    macro_definition: ($) =>
      seq(
        '.macro',
        field('name', alias($._mnemonic, $.identifier)),
        optional(field('parameters', $.parameters)),
        $._newline,
        field('body', alias(repeat($._line), $.block)),
        repeat($.label),
        '.endm',
      ),

    parameters: ($) =>
      seq($.parameter, repeat(seq(optional(','), $.parameter))),

    parameter: ($) =>
      seq(
        field('name', $.identifier),
        optional(choice(
          seq(token.immediate(':'), choice('req', 'vararg')),
          seq('=', field('default', $._expression)),
        )),
      ),

    _operand: ($) =>
      choice(
        $._expression,
        $.immediate,
        $.memory,
        $.shift,
        $.extend,
        $.condition,
        $.register_list,
        $.literal_pool,
      ),

    immediate: ($) => seq('#', $._expression),

    // `=label` loads a constant from the literal pool.
    literal_pool: ($) => seq('=', $._expression),

    // `:lo12:label`
    relocation: ($) =>
      prec.right(seq(
        field('specifier', alias(/:[A-Za-z_0-9]+:/, $.relocation_specifier)),
        $._expression,
      )),

    memory: ($) =>
      seq(
        '[',
        field('base', $._expression),
        repeat(seq(',', field('offset', choice($._expression, $.immediate, $.shift, $.extend)))),
        ']',
        optional(field('writeback', alias('!', $.writeback))),
      ),

    shift: ($) =>
      seq(
        field('operator', alias(choice(...SHIFTS.map(caseInsensitive)), $.shift_operator)),
        field('amount', choice($.immediate, $._expression)),
      ),

    extend: ($) =>
      prec.right(seq(
        field('operator', alias(choice(...EXTENDS.map(caseInsensitive)), $.extend_operator)),
        optional(field('amount', choice($.immediate, $._expression))),
      )),

    condition: (_) => choice(...CONDITIONS, ...CONDITIONS.map((c) => c.toUpperCase())),

    register_list: ($) =>
      seq(
        '{',
        $._register_range,
        repeat(seq(',', $._register_range)),
        '}',
        optional(seq('[', field('index', $._expression), ']')),
      ),

    _register_range: ($) => choice($._vector, $.register_range),

    // `v0.16b-v3.16b`
    register_range: ($) => seq(field('first', $._vector), '-', field('last', $._vector)),

    _vector: ($) => choice($.vector_register, $.register, $.identifier),

    // `v0.16b`, `v1.s[1]`, or an alias such as `hist.16b`
    vector_register: ($) =>
      prec.right(seq(
        choice($.register, $.identifier, $.macro_argument),
        field('arrangement', alias(token.immediate(/\.[0-9]*[bhsdqBHSDQ]/), $.arrangement)),
        optional(seq(token.immediate('['), field('index', $._expression), ']')),
      )),

    _expression: ($) =>
      choice(
        $.register,
        $.vector_register,
        $.identifier,
        alias($._dot_name, $.identifier),
        $.local_label_reference,
        $.number,
        $.float,
        $.char,
        $.string,
        $.macro_argument,
        $.location_counter,
        $.relocation,
        $.symbol_with_suffix,
        $.unary_expression,
        $.binary_expression,
        $.parenthesized_expression,
      ),

    // `label@PAGE` (Mach-O relocation)
    symbol_with_suffix: ($) =>
      seq(
        choice($.identifier, alias($._dot_name, $.identifier), $.macro_argument),
        field('suffix', alias(token.immediate(/@[A-Za-z0-9_]+/), $.relocation_specifier)),
      ),

    location_counter: (_) => '.',

    parenthesized_expression: ($) => seq('(', $._expression, ')'),

    unary_expression: ($) =>
      prec(PREC.unary, seq(field('operator', choice('-', '+', '~', '!')), field('argument', $._expression))),

    binary_expression: ($) => {
      const table = [
        [PREC.logical_or, '||'],
        [PREC.logical_and, '&&'],
        [PREC.compare, choice('==', '!=', '<>', '<', '>', '<=', '>=')],
        [PREC.bit_or, '|'],
        [PREC.bit_xor, '^'],
        [PREC.bit_and, '&'],
        [PREC.shift, choice('<<', '>>')],
        [PREC.additive, choice('+', '-')],
        [PREC.multiplicative, choice('*', '/', '%')],
      ];
      return choice(...table.map(([p, op]) =>
        prec.left(p, seq(
          field('left', $._expression),
          field('operator', op),
          field('right', $._expression),
        )),
      ));
    },

    register: (_) =>
      token(choice(
        /[xXwW]([0-9]|[12][0-9]|30)/,
        /[vVqQdDsShHbB]([0-9]|[12][0-9]|3[01])/,
        /[xXwW][zZ][rR]/,
        /[wW]?[sS][pP]/,
        /[lL][rR]/,
        /[fF][pP]/,
      )),

    // `\name` inside a macro body
    macro_argument: ($) =>
      seq('\\', field('name', alias(token.immediate(/[A-Za-z_][A-Za-z0-9_]*/), $.identifier))),

    identifier: (_) => new RegExp(`[A-Za-z_]${NAME_CHAR}*`),

    _mnemonic: (_) => new RegExp(`[A-Za-z_]${NAME_CHAR}*(\\.[A-Za-z0-9_]+)*`),

    _dot_name: (_) => new RegExp(`\\.${NAME_CHAR}+(\\.${NAME_CHAR}+)*`),

    // `1b` and `2f` refer to the nearest local label `1:` before or after.
    local_label_reference: (_) => /[0-9]+[bfBF]/,

    number: (_) => token(choice(/0[xX][0-9a-fA-F]+/, /0[bB][01]+/, /[0-9]+/)),

    float: (_) => /[0-9]+\.[0-9]+([eE][+-]?[0-9]+)?/,

    char: (_) => /'(\\.|[^\\\n])'?/,

    string: ($) =>
      seq(
        '"',
        repeat(choice(alias(token.immediate(prec(1, /[^"\\\n]+/)), $.string_content), $.escape_sequence)),
        token.immediate('"'),
      ),

    escape_sequence: (_) => token.immediate(/\\([0-7]{1,3}|x[0-9a-fA-F]+|.)/),

    // `#` starts a comment when it is the first thing in a statement.
    line_comment: (_) => token(prec(-1, /#[^\n]*/)),

    comment: (_) =>
      token(choice(
        seq('//', /[^\n]*/),
        seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'),
      )),
  },
});
