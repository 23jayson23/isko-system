import { createAnnouncement, deleteAnnouncement } from "@/actions/admin";
import { ActionForm } from "@/components/action-form";
import { AnnouncementItem, Empty, PageTitle } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { announcements } from "@/lib/queries";

export default async function AdminAnnouncements() {
  await requireAdmin();
  const items = await announcements();
  return (
    <>
      <PageTitle title="Announcements" />
      <ActionForm action={createAnnouncement} resetOnSuccess className="card flex flex-col gap-4">
        <label className="field">Title<input className="input" name="title" required maxLength={150} /></label>
        <label className="field">Message<textarea className="input min-h-28" name="body" required maxLength={4000} /></label>
        <label className="field max-w-xs">Event date (optional, shows on student calendars)<input className="input" type="date" name="event_date" /></label>
        <button className="btn-primary self-start">Post</button>
      </ActionForm>
      {items.map((a) => (
        <AnnouncementItem key={a.id} item={a}>
          <ActionForm action={deleteAnnouncement} confirm="Delete this announcement?" className="mt-3">
            <input type="hidden" name="id" value={a.id} /><button className="btn-danger px-4 py-1.5">Delete</button>
          </ActionForm>
        </AnnouncementItem>
      ))}
      {!items.length && <Empty>Nothing posted yet.</Empty>}
    </>
  );
}
