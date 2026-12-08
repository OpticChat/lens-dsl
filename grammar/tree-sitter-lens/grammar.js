/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

/**
 * Tree-sitter grammar for the .lens Core optical design language (v1.0-draft).
 * License: Apache-2.0
 */

const CORE_STATEMENTS = [
  'title', 'system', 'units', 'aperture', 'field', 'wave',
  'catalogs', 'agf', 'ray_aim', 'semi_margin', 'apodization',
  'afocal', 'environment', 'env', 'sensor', 'focus', 'param',
  'surf', 'var', 'config', 'mc', 'tol', 'comp',
  'op', 'default', 'table', 'ghost', 'spec',
];

module.exports = grammar({
  name: 'lens',

  extras: _ => [
    /[ \t\r]+/,
  ],

  rules: {
    source_file: $ => repeat(
      choice(
        seq($.statement, /\n/),
        seq($.comment, /\n/),
        /\n/,
        $.statement,
        $.comment,
      )
    ),

    statement: $ => choice(
      $.let_statement,
      $.core_statement,
      $.extension_statement,
    ),

    let_statement: $ => seq(
      field('head', alias(/[lL][eE][tT]/, $.keyword)),
      field('name', $.identifier),
      '=',
      field('expression', $.expression),
      optional($.comment),
    ),

    core_statement: $ => seq(
      field('head', alias(choice(...CORE_STATEMENTS), $.keyword)),
      repeat(seq(optional(','), $._item)),
      optional($.comment),
    ),

    extension_statement: $ => seq(
      field('head', alias($.identifier, $.extension_keyword)),
      repeat(seq(optional(','), $._item)),
      optional($.comment),
    ),

    _item: $ => choice(
      $.kwarg,
      $._value,
    ),

    kwarg: $ => seq(
      field('key', $.identifier),
      '=',
      field('value', $._value),
    ),

    _value: $ => choice(
      $.string,
      $.call,
      $.tuple,
      $.comparison_operator,
      $.range,
      $.number,
      $.surface_role,
      $.glass_ref,
      $.param_ref,
      $.word,
    ),

    call: $ => seq(
      field('function', $.identifier),
      token.immediate('('),
      optional(seq(
        $._item,
        repeat(seq(optional(','), $._item)),
      )),
      ')',
    ),

    tuple: $ => seq(
      '(',
      optional(seq(
        $._value,
        repeat(seq(optional(','), $._value)),
      )),
      ')',
    ),

    range: $ => prec(2, token(seq(
      /[A-Za-z0-9_±+\-.µ%]+/,
      '..',
      /[A-Za-z0-9_±+\-.µ%]+/,
    ))),

    comparison_operator: _ => choice('<=', '>=', '==', '<', '>'),

    number: _ => prec(1, token(seq(
      optional(choice('±', '+-')),
      choice(
        seq(
          optional(/[+-]/),
          choice(
            /\d+\.\d*/,
            /\.\d+/,
            /\d+/,
          ),
          optional(/[eE][+-]?\d+/),
        ),
        /[+-]?([iI][nN][fF]([iI][nN][iI][tT][yY])?)/,
      ),
      optional(/([A-Za-zµ%]*\/)?[A-Za-zµ%]+/),
      optional('*'),
    ))),

    surface_role: _ => choice('OBJ', 'STO', 'IMA', 'stop', 'MIRROR'),

    glass_ref: _ => prec(1, token(/[A-Za-z][A-Za-z0-9_-]*:[A-Za-z0-9_./+-]+/)),

    param_ref: _ => prec(1, token(/[A-Za-z_][A-Za-z0-9_]*@[0-9]+/)),

    string: _ => token(seq(
      '"',
      repeat(choice(
        /\\./,
        /[^"\\\n]/,
      )),
      '"',
    )),

    identifier: _ => /[A-Za-z_][A-Za-z0-9_]*/,

    word: _ => token(/[^\s,()="#<>]+(#[0-9]+[^\s,()="#<>]*)*/),

    expression: _ => token(/[^\n#]+/),

    comment: _ => token(/#[^\n]*/),
  },
});
