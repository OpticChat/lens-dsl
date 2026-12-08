; Syntax highlighting queries for .lens DSL (Core v1.0)

(comment) @comment

(keyword) @keyword
(extension_keyword) @keyword.directive

(surface_role) @constant.builtin
(glass_ref) @type
(param_ref) @variable.member

(kwarg
  key: (identifier) @property)

(call
  function: (identifier) @function.call)

(let_statement
  name: (identifier) @variable)

(number) @number
(range) @number
(string) @string
(comparison_operator) @operator

["(" ")"] @punctuation.bracket
["," "="] @punctuation.delimiter
