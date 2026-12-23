import { AST_NODE_TYPES, ESLintUtils } from "@typescript-eslint/utils";
import type { TSESTree } from "@typescript-eslint/utils";
import { isMappedTypeNode, SyntaxKind, TypeFlags } from "typescript";
import type { Type, TypeChecker } from "typescript";

const createRule = ESLintUtils.RuleCreator(
  (ruleName) =>
    `https://catofjupit3r.github.io/enumwaii/docs/eslint-plugin/#${ruleName}`,
);

function isType(value: unknown): value is Type {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof Reflect.get(value, "flags") === "number"
  );
}

function doesTypeCarryBrand(type: Type): boolean {
  if (type.isUnionOrIntersection()) {
    return type.types.some((member) => doesTypeCarryBrand(member));
  }
  return type
    .getProperties()
    .some((property) =>
      String(property.escapedName).includes("ENUMWAII_BRAND"),
    );
}

function getBrandedMemberName(type: Type): string | undefined {
  if (!type.isIntersection() || !doesTypeCarryBrand(type)) {
    return undefined;
  }
  const literalPart = type.types.find((part) => part.isStringLiteral());
  return literalPart?.isStringLiteral() ? literalPart.value : undefined;
}

function isConstAssertion(node: TSESTree.TSAsExpression): boolean {
  return (
    node.typeAnnotation.type === AST_NODE_TYPES.TSTypeReference &&
    node.typeAnnotation.typeName.type === AST_NODE_TYPES.Identifier &&
    node.typeAnnotation.typeName.name === "const"
  );
}

function findDeclaredTypeNode(
  node: TSESTree.ObjectExpression,
): TSESTree.TypeNode | undefined {
  let current: TSESTree.Node = node;
  while (
    current.parent.type === AST_NODE_TYPES.TSNonNullExpression ||
    (current.parent.type === AST_NODE_TYPES.TSAsExpression &&
      isConstAssertion(current.parent))
  ) {
    current = current.parent;
  }
  const parent = current.parent;
  if (parent.type === AST_NODE_TYPES.TSSatisfiesExpression) {
    return parent.typeAnnotation;
  }
  if (
    parent.type === AST_NODE_TYPES.VariableDeclarator &&
    parent.init === current &&
    parent.id.type === AST_NODE_TYPES.Identifier
  ) {
    return parent.id.typeAnnotation?.typeAnnotation;
  }
  return undefined;
}

function readMappedTypeInternals(checker: TypeChecker, type: Type) {
  const declaration = type.getSymbol()?.declarations?.find(isMappedTypeNode);
  if (!declaration) {
    return undefined;
  }
  checker.getPropertiesOfType(type);
  // WHY(TypeScript): the checker has no public handle on a mapped type's key type; `constraintType` and `modifiersType` are internal fields resolved by the call above.
  const constraintType: unknown = Reflect.get(type, "constraintType");
  const modifiersType: unknown = Reflect.get(type, "modifiersType");
  if (!isType(constraintType)) {
    return undefined;
  }
  return {
    declaration,
    constraintType,
    modifiersType: isType(modifiersType) ? modifiersType : undefined,
  };
}

function isMappedTypeOptional(checker: TypeChecker, type: Type): boolean {
  const mapped = readMappedTypeInternals(checker, type);
  if (!mapped) {
    return false;
  }
  const modifierKind = mapped.declaration.questionToken?.kind;
  if (modifierKind === SyntaxKind.QuestionToken) {
    return true;
  }
  if (modifierKind === SyntaxKind.MinusToken || !mapped.modifiersType) {
    return false;
  }
  return isMappedTypeOptional(checker, mapped.modifiersType);
}

function getRequiredMemberNames(
  checker: TypeChecker,
  declaredType: Type,
): string[] {
  const mapped = readMappedTypeInternals(checker, declaredType);
  if (
    !mapped ||
    mapped.declaration.nameType ||
    isMappedTypeOptional(checker, declaredType)
  ) {
    return [];
  }
  const keyTypes = mapped.constraintType.isUnion()
    ? mapped.constraintType.types
    : [mapped.constraintType];
  return keyTypes.flatMap((keyType) => {
    const memberName = getBrandedMemberName(keyType);
    return memberName === undefined ? [] : [memberName];
  });
}

/**
 * Report object tables typed over an enumwaii enum that omit some of its
 * members.
 *
 * A table is an object literal checked with `satisfies`, `as const
 * satisfies`, or a variable annotation against a `Record`, `Readonly`,
 * `Required`, `Pick`, or mapped type whose keys are the members of one
 * enumwaii enum. TypeScript cannot flag missing computed member keys, because
 * branded keys widen to an index signature, so this rule reads the keys from
 * the literal and names the missing members. Optional and `Partial` tables,
 * tables over plain strings, and tables whose keys cannot be known (a spread
 * of a value with an index signature, a computed key that is not one member)
 * are not reported.
 *
 * @example Incorrect: `GUEST` has no entry.
 * ```ts
 * const ROLE = em(["ADMIN", "USER", "GUEST"]).enum;
 * type Role = (typeof ROLE)[keyof typeof ROLE];
 * const labels = { [ROLE.ADMIN]: "a", [ROLE.USER]: "u" } satisfies Record<Role, string>;
 * ```
 *
 * @see https://github.com/CatOfJupit3r/enumwaii/blob/main/docs/linting.md
 */
export const requireCompleteEnumTableRule = createRule({
  name: "require-complete-enum-table",
  meta: {
    type: "problem",
    docs: {
      description:
        "Require object tables typed over an enumwaii enum to have an entry for every member",
    },
    messages: {
      missingEnumMembers:
        "This table must have an entry for every member of its enum. Missing: {{members}}.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    const services = ESLintUtils.getParserServices(context);
    const checker = services.program.getTypeChecker();

    function readPropertyNames(type: Type): string[] | undefined {
      const isPlainObject =
        type.flags === TypeFlags.Object &&
        checker.getIndexInfosOfType(type).length === 0 &&
        readMappedTypeInternals(checker, type) === undefined;
      return isPlainObject
        ? checker.getPropertiesOfType(type).map((property) => property.name)
        : undefined;
    }

    function readKeyName(key: TSESTree.Property["key"]): string | undefined {
      const keyType = services.getTypeAtLocation(key);
      return keyType.isStringLiteral()
        ? keyType.value
        : getBrandedMemberName(keyType);
    }

    function readProvidedKeys(
      node: TSESTree.ObjectExpression,
    ): string[] | undefined {
      const names: string[] = [];
      for (const property of node.properties) {
        if (property.type === AST_NODE_TYPES.SpreadElement) {
          const spreadNames =
            property.argument.type === AST_NODE_TYPES.ObjectExpression
              ? readProvidedKeys(property.argument)
              : readPropertyNames(
                  services.getTypeAtLocation(property.argument),
                );
          if (!spreadNames) {
            return undefined;
          }
          names.push(...spreadNames);
          continue;
        }
        if (!property.computed) {
          if (property.key.type === AST_NODE_TYPES.Identifier) {
            names.push(property.key.name);
          } else if (
            property.key.type === AST_NODE_TYPES.Literal &&
            typeof property.key.value === "string"
          ) {
            names.push(property.key.value);
          }
          continue;
        }
        const keyName = readKeyName(property.key);
        if (keyName === undefined) {
          return undefined;
        }
        names.push(keyName);
      }
      return names;
    }

    return {
      ObjectExpression(node) {
        const declaredTypeNode = findDeclaredTypeNode(node);
        if (
          declaredTypeNode?.type !== AST_NODE_TYPES.TSTypeReference &&
          declaredTypeNode?.type !== AST_NODE_TYPES.TSMappedType
        ) {
          return;
        }
        const requiredNames = getRequiredMemberNames(
          checker,
          services.getTypeAtLocation(declaredTypeNode),
        );
        if (requiredNames.length === 0) {
          return;
        }
        const providedNames = readProvidedKeys(node);
        if (!providedNames) {
          return;
        }
        const missingNames = requiredNames.filter(
          (name) => !providedNames.includes(name),
        );
        if (missingNames.length > 0) {
          context.report({
            node,
            messageId: "missingEnumMembers",
            data: { members: missingNames.join(", ") },
          });
        }
      },
    };
  },
});
