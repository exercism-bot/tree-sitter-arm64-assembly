(comment) @comment
(line_comment) @comment

(mnemonic) @function.call
(directive_name) @keyword.directive
[".equ" ".set" ".eqv" ".equiv" ".req" ".macro" ".endm"] @keyword.directive

(label name: (identifier) @label)
(label name: (local_label) @label)
(local_label_reference) @label

(macro_definition name: (identifier) @function)
(parameter name: (identifier) @variable.parameter)
(macro_argument) @variable.parameter

(symbol_definition name: (identifier) @constant)
(register_alias name: (identifier) @variable)

(register) @variable.builtin
(arrangement) @type
(condition) @keyword
(shift_operator) @operator
(extend_operator) @operator
(relocation_specifier) @attribute

(number) @number
(float) @number.float
(char) @character
(string) @string
(escape_sequence) @string.escape

(identifier) @variable

["#" "=" "!"] @punctuation.special
["," ":" ";"] @punctuation.delimiter
["[" "]" "{" "}" "(" ")"] @punctuation.bracket
