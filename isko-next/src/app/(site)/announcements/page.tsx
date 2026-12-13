import { AnnouncementItem, Empty, PageTitle } from "@/components/ui";
import { announcements } from "@/lib/queries";

export const metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const items = await announcements();
  return (
    <div className="shell space-y-6 pt-10">
      <PageTitle title="Announcements" intro="Schedules, deadlines and updates from the scholarship office." />
      {items.length ? items.map((a) => <AnnouncementItem key={a.id} item={a} />) : <Empty>No announcements yet. Check back soon.</Empty>}
    </div>
  );
}
