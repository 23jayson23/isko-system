import { PortalShell } from "@/components/portal-shell";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin" };

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/scholars", label: "Scholars" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/forum", label: "Forum" },
  { href: "/admin/activity", label: "Activity log" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <PortalShell items={NAV} name={user.username} role="Administrator">{children}</PortalShell>;
}
