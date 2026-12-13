import type { NavItem } from "@/components/nav-links";
import { PortalShell } from "@/components/portal-shell";
import { requireStudent } from "@/lib/auth";

export const metadata = { title: "My dashboard" };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/dashboard/programs", label: "Programs", icon: "programs" },
  { href: "/forum", label: "Forum", icon: "forum" },
  { href: "/dashboard/settings", label: "Settings", icon: "settings" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStudent("/dashboard");
  return <PortalShell items={NAV} name={user.username} role="Student">{children}</PortalShell>;
}
