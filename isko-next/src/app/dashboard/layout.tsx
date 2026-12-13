import { PortalShell } from "@/components/portal-shell";
import { requireStudent } from "@/lib/auth";

export const metadata = { title: "My dashboard" };

const NAV = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard/programs", label: "Programs" },
  { href: "/forum", label: "Forum" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStudent("/dashboard");
  return <PortalShell items={NAV} name={user.username} role="Student">{children}</PortalShell>;
}
