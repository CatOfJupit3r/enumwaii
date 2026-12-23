---
"eslint-plugin-enumwaii": minor
---

Add `require-complete-enum-table`. It reports an object table checked against a type that promises an entry for every member of an enumwaii enum (`Record<Role, T>` through `satisfies`, `as const satisfies`, or a variable annotation, also via an alias, `Readonly`, or a mapped type) and names the missing members. TypeScript cannot see these gaps, because branded member keys turn `Record<Role, T>` into an index signature. `Partial` and optional tables, plain-string records, and tables whose keys cannot be known are not reported.

The rule is enabled as an error in `recommended-type-checked` and `flat/recommended-type-checked`, so existing users of those presets may see new errors for tables that already had gaps. Set `"enumwaii/require-complete-enum-table": "off"` to opt out.
