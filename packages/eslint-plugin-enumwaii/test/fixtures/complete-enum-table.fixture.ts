import { em } from "enumwaii";

const roles = em(["ADMIN", "USER", "GUEST"]);
const ROLE = roles.enum;
type Role = (typeof ROLE)[keyof typeof ROLE];

declare const unknownEntries: Record<Role, string>;
declare const untypedEntries: { [key: string]: string };
declare const someRole: Role;

export const completeTable = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
  [ROLE.GUEST]: "g",
} satisfies Record<Role, string>;

export const partialTable = {
  [ROLE.ADMIN]: "a",
} satisfies Partial<Record<Role, string>>;

export const optionalMappedTable: { [KEY in Role]?: string } = {
  [ROLE.ADMIN]: "a",
};

export const plainStringTable = {
  ADMIN: "a",
} satisfies Record<string, string>;

export const plainUnionTable = {
  first: 1,
  // @ts-expect-error TypeScript itself reports this plain-union gap; the rule must stay silent.
} satisfies Record<"first" | "second", number>;

const staffRoles = roles.pick([ROLE.ADMIN, ROLE.USER]);
const STAFF_ROLE = staffRoles.enum;
type StaffRole = (typeof STAFF_ROLE)[keyof typeof STAFF_ROLE];

export const completePickedTable = {
  [STAFF_ROLE.ADMIN]: "a",
  [STAFF_ROLE.USER]: "u",
} satisfies Record<StaffRole, string>;

export const completeSpreadLiteralTable = {
  // oxlint-disable-next-line unicorn/no-useless-spread -- the inline spread is the rule's fixture
  ...{ [ROLE.ADMIN]: "a", [ROLE.USER]: "u" },
  [ROLE.GUEST]: "g",
} satisfies Record<Role, string>;

export const unknownSpreadTable = {
  ...unknownEntries,
  [ROLE.ADMIN]: "a",
} satisfies Record<Role, string>;

export const untypedSpreadTable = {
  ...untypedEntries,
  [ROLE.ADMIN]: "a",
} satisfies Record<Role, string>;

export const variableKeyTable = {
  [someRole]: "a",
} satisfies Record<Role, string>;

export const unannotatedTable = {
  [ROLE.ADMIN]: "a",
};

export const readonlyPartialTable = {
  [ROLE.ADMIN]: "a",
} satisfies Readonly<Partial<Record<Role, string>>>;

export const readonlyPartialAnnotatedTable: Readonly<
  Partial<Record<Role, string>>
> = {
  [ROLE.USER]: "u",
};

export const omittedTable = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
} satisfies Omit<Record<Role, string>, typeof ROLE.GUEST>;

const levels = em(["LOW", "HIGH"]);
const LEVEL = levels.enum;
type Level = (typeof LEVEL)[keyof typeof LEVEL];

export const unionOfEnumsTable = {
  [ROLE.ADMIN]: "a",
} satisfies Partial<Record<Role | Level, string>>;

export const nestedTable = {
  [ROLE.ADMIN]: {
    [LEVEL.LOW]: 1,
  },
} satisfies Partial<Record<Role, Partial<Record<Level, number>>>>;

export function buildGenericTable<TValue>(value: TValue) {
  return {
    [ROLE.ADMIN]: value,
  } satisfies Partial<Record<Role, TValue>>;
}

export const remappedTable = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
} satisfies {
  [KEY in Role as Exclude<KEY, typeof ROLE.GUEST>]: string;
};

export const completePlainKeyTable = {
  ADMIN: "a",
  USER: "u",
  GUEST: "g",
} satisfies Record<Role, string>;

export const completeBracketKeyTable = {
  ["ADMIN"]: "a",
  ["USER"]: "u",
  ["GUEST"]: "g",
} satisfies Record<Role, string>;
