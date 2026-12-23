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
