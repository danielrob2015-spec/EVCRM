export type NavItem = { href: string; label: string; icon: string };

export const BASE_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/contacts", label: "Contacts", icon: "users" },
  { href: "/customers", label: "Customers", icon: "building" },
  { href: "/query", label: "Query", icon: "search" },
];

export const ADMIN_EXTRA: NavItem = { href: "/team", label: "Team", icon: "shield" };
export const ME_NAV: NavItem = { href: "/settings", label: "Me", icon: "user" };

export function navFor(isAdmin: boolean): NavItem[] {
  return isAdmin ? [...BASE_NAV, ADMIN_EXTRA, ME_NAV] : [...BASE_NAV, ME_NAV];
}
