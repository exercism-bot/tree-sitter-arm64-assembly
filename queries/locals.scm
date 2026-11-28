; A macro's parameters are visible only inside its body.
(macro_definition) @local.scope

(parameter name: (identifier) @local.definition.parameter)
(macro_argument name: (identifier) @local.reference)

; Labels, constants and register aliases are visible across the whole file.
(label name: (identifier) @local.definition.label)
(symbol_definition name: (identifier) @local.definition.constant)
(register_alias name: (identifier) @local.definition.var)

(identifier) @local.reference
