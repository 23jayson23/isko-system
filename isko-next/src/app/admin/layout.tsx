import type { NavItem } from "@/components/nav-links";
import { PortalShell } from "@/components/portal-shell";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin" };

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "home" },
  { href: "/admin/applications", label: "Applications", icon: "applications" },
  { href: "/admin/scholars", label: "Scholars", icon: "scholars" },
  { href: "/admin/reports", label: "Reports", icon: "reports" },
  { href: "/admin/announcements", label: "Announcements", icon: "announcements" },
  { href: "/forum", label: "Forum", icon: "forum" },
  { href: "/admin/activity", label: "Activity log", icon: "activity" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <PortalShell items={NAV} name={user.username} role="Administrator">{children}</PortalShell>;
}
