---
"enumwaii": minor
---

Export `AnyEnumwaiiBrand`, a widened brand type that every `EnumwaiiBrand<...>` is assignable to. Use it as a generic constraint (`<T extends AnyEnumwaiiBrand>`) for helpers that accept a member of any enumwaii declaration; plain strings are still rejected.
