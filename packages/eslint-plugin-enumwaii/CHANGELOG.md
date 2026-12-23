# eslint-plugin-enumwaii

## 1.3.0

### Minor Changes

- [#55](https://github.com/CatOfJupit3r/enumwaii/pull/55) [`f4c0079`](https://github.com/CatOfJupit3r/enumwaii/commit/f4c0079dde7eff01b1349df8da92b746c6872504) - Add `require-complete-enum-table`. It reports an object table checked against a type that promises an entry for every member of an enumwaii enum (`Record<Role, T>` through `satisfies`, `as const satisfies`, or a variable annotation, also via an alias, `Readonly`, or a mapped type) and names the missing members. TypeScript cannot see these gaps, because branded member keys turn `Record<Role, T>` into an index signature. `Partial` and optional tables, plain-string records, and tables whose keys cannot be known are not reported.

  The rule is opt-in: no preset enables it. Turn it on with `"enumwaii/require-complete-enum-table": "error"` in a configuration with TypeScript parser services, since it needs type information.

### Patch Changes

- [#47](https://github.com/CatOfJupit3r/enumwaii/pull/47) [`ca4c532`](https://github.com/CatOfJupit3r/enumwaii/commit/ca4c5327b665ec530a9e030945372064cc634895) - `no-enumwaii-case-misuse` and `prefer-native-schema-adapters` run their syntactic checks before asking the TypeScript checker for a type. `no-enumwaii-case-misuse` no longer resolves the type of identifiers it never reports (imports, declarations, member objects and properties, parameters and type positions), resolves a member object's type only for member accesses it could report, and remembers its cases-brand decision per TypeScript type. `prefer-native-schema-adapters` resolves a call signature only when the method name is a Zod or Valibot schema factory. Findings are unchanged.

## 1.2.1

### Patch Changes

- [#39](https://github.com/CatOfJupit3r/enumwaii/pull/39) [`40a2adc`](https://github.com/CatOfJupit3r/enumwaii/commit/40a2adc46cb251b0bdaf3c1f089500148f0fbab0) - `emToZodSchema` now returns a native Zod `z.enum` built from the declaration's member object instead of a `z.custom` schema. Its output is still the branded member union, and it now converts with `z.toJSONSchema`, so it works in MCP and model tool definitions without casting a rebuilt `z.enum`.

  Breaking changes for consumers:

  - The `zod` peer range is now `^4.0.0`. Zod 3 is no longer supported by `enumwaii/zod`.
  - The return type is `z.ZodEnum<...>` instead of `z.ZodType<...>`. It is still assignable to `z.ZodType` of the branded union, and it adds `.enum`, `.options`, `.extract()` and `.exclude()`.
  - An invalid value now fails with an `invalid_value` issue (with `values`) instead of a `custom` issue. The message stays `Expected one of: ...`.

  `prefer-native-schema-adapters` now says in its report that the adapter keeps the branded output type.

- [#34](https://github.com/CatOfJupit3r/enumwaii/pull/34) [`9e29667`](https://github.com/CatOfJupit3r/enumwaii/commit/9e296673c3de9cc4036c87b95aed45b37ea5e30c) - Require `@typescript-eslint/utils` 8.71.2 or newer within the 8.x line, matching the version the rules are now built and tested against.

## 1.2.0

### Minor Changes

- [#25](https://github.com/CatOfJupit3r/enumwaii/pull/25) [`f79f616`](https://github.com/CatOfJupit3r/enumwaii/commit/f79f616ff7efd480ec54bebb0457e571a8c7dd26) - Let `enforce-enum-casing` consume the same rationale-required declaration exceptions as `no-object-em` and `no-manual-enum`, so consumers can share one reviewed exception list across rules while retaining existing wildcard options.

- [#25](https://github.com/CatOfJupit3r/enumwaii/pull/25) [`926dfc9`](https://github.com/CatOfJupit3r/enumwaii/commit/926dfc9979731f60a4d3a32f51f96ea8b9684b86) - Add the type-aware `prefer-native-schema-adapters` rule to report Zod and Valibot schemas rebuilt from enumwaii member views and recommend native adapters or Standard Schema instead.

### Patch Changes

- [#25](https://github.com/CatOfJupit3r/enumwaii/pull/25) [`18759a0`](https://github.com/CatOfJupit3r/enumwaii/commit/18759a09568161418aa3545d44610decf7d1fbe1) - Document and test the JSDoc-preserving object declaration form. Allow fully documented object members through `no-object-em`, including identity mappings, because TypeScript cannot propagate tuple-element comments onto generated `.enum` properties.

- [#25](https://github.com/CatOfJupit3r/enumwaii/pull/25) [`61abd63`](https://github.com/CatOfJupit3r/enumwaii/commit/61abd634b45604e864671f80ab48b183afe5123a) - Preserve property-structure derivations whose string-literal key unions select fields from an existing source type, including `Pick`, `Omit`, and equivalent custom utilities.

## 1.1.0

### Minor Changes

- [#19](https://github.com/CatOfJupit3r/enumwaii/pull/19) [`4a0776b`](https://github.com/CatOfJupit3r/enumwaii/commit/4a0776b70d55cfbbf00b0d921758627bae79b60c) - Add object-form declarations to `em({...})` and `new Enumwaii({...})` so developer-facing keys can map to canonical wire values. Mapped values drive identity, parsing, schemas, adapters, iteration, and derivation; `.enum`, `.rawEnum`, and `.cases` retain the declared keys, as do `.pick()` and `.omit()`. `.extend()` preserves existing aliases while assigning identity keys to new values, and `.combine()` intentionally returns value-keyed members. Empty objects and duplicate mapped values are rejected. Export `EnumwaiiIdentityKeyMap` for the default value-to-key type mapping.

  Allow `enforce-enum-casing` to validate tuple members and object values as `CONSTANT_CASE`, kebab-case, or snake_case while keeping object keys in `CONSTANT_CASE`.

- [#19](https://github.com/CatOfJupit3r/enumwaii/pull/19) [`8711751`](https://github.com/CatOfJupit3r/enumwaii/commit/871175195af1a42a503d48624e474c795e979ddb) - Add the public `no-object-em` and type-aware `no-manual-enum` rules. All recommended presets now use `no-object-em` to prefer array declarations while allowing narrowly documented external-contract or compatibility exceptions. The type-checked presets now use `no-manual-enum` to report hand-built string unions, discriminants, and const-container vocabularies that should be owned by enumwaii. Both rules support shared, rationale-required declaration-name exceptions and intentionally provide no autofix.

- [#19](https://github.com/CatOfJupit3r/enumwaii/pull/19) [`0931a45`](https://github.com/CatOfJupit3r/enumwaii/commit/0931a45b1038a4c21dd0a99fb62e2c446cbc104c) - Allow `enforce-enum-casing` to ignore declarations by name or file wildcard patterns.

## 1.0.1

### Patch Changes

- [`a864514`](https://github.com/CatOfJupit3r/enumwaii/commit/a8645147b0a04fbf88a0fd6fd4d12f655ff5c58d) - Refresh the npm package README and allow compatible `@typescript-eslint/utils` 8.x releases to be deduplicated in consumer projects.

## 1.0.0

### Major Changes

- [#8](https://github.com/CatOfJupit3r/enumwaii/pull/8) [`a495b26`](https://github.com/CatOfJupit3r/enumwaii/commit/a495b2697291c01cedf8012b93525cb39239f2f2) - Publish the initial stable releases of enumwaii and its ESLint plugin.
