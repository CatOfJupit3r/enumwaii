import { em } from "enumwaii";

const roles = em(["ADMIN", "USER", "GUEST"]);
const ROLE = roles.enum;
type Role = (typeof ROLE)[keyof typeof ROLE];

type RoleTable = Record<Role, string>;
type RoleMappedTable = { [KEY in Role]: string };

export const satisfiesTable = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
} satisfies Record<Role, string>;

export const annotatedTable: Record<Role, string> = {
  [ROLE.ADMIN]: "a",
  [ROLE.GUEST]: "g",
};

export const constSatisfiesTable = {
  [ROLE.USER]: "u",
} as const satisfies Record<Role, string>;

export const aliasedTable: RoleTable = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
};

export const readonlyTable: Readonly<Record<Role, string>> = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
};

export const mappedTable: RoleMappedTable = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
};

export const requiredTable: Required<Partial<Record<Role, string>>> = {
  [ROLE.ADMIN]: "a",
  [ROLE.USER]: "u",
};

export const emptyTable = {} satisfies Record<Role, string>;

export const spreadLiteralTable = {
  // oxlint-disable-next-line unicorn/no-useless-spread -- the inline spread is the rule's fixture
  ...{ [ROLE.ADMIN]: "a" },
  [ROLE.USER]: "u",
} satisfies Record<Role, string>;

const staffRoles = roles.pick([ROLE.ADMIN, ROLE.USER]);
const STAFF_ROLE = staffRoles.enum;
type StaffRole = (typeof STAFF_ROLE)[keyof typeof STAFF_ROLE];

export const pickedTable = {
  [STAFF_ROLE.ADMIN]: "a",
} satisfies Record<StaffRole, string>;

export const inlineMappedTable: { [KEY in Role]: string } = {
  [ROLE.USER]: "u",
};

export const plainKeyTable = {
  ADMIN: "a",
  USER: "u",
} satisfies Record<Role, string>;

export const bracketKeyTable = {
  ["ADMIN"]: "a",
  ["GUEST"]: "g",
} satisfies Record<Role, string>;

export const pickedRoleTable: Pick<
  Record<Role, string>,
  typeof ROLE.ADMIN | typeof ROLE.USER
> = {
  [ROLE.ADMIN]: "a",
};
