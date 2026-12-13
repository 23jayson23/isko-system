import Link from "next/link";
import { createPost } from "@/actions/forum";
import { ActionForm } from "@/components/action-form";
import { Empty, PageTitle } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { formatDate } from "@/lib/constants";
import { all } from "@/lib/db";

export const metadata = { title: "Forum" };

export default async function ForumPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getUser();
  const q = (await searchParams).q?.slice(0, 80) ?? "";
  const posts = await all<{ id: number; title: string; body: string; created_at: string; username: string; replies: number }>(
    `SELECT p.id, p.title, p.body, p.created_at, u.username,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS replies
     FROM posts p JOIN users u ON u.id = p.user_id
     WHERE p.title LIKE ? OR p.body LIKE ? ORDER BY p.id DESC LIMIT 100`,
    `%${q}%`, `%${q}%`,
  );

  return (
    <div className="shell space-y-6 pt-10">
      <PageTitle title="Share your idea" intro="Collaborate with others, share your thoughts or ask a question.">
        <form className="flex gap-2" role="search">
          <input className="input" type="search" name="q" defaultValue={q} placeholder="Search posts" aria-label="Search posts" />
          <button className="btn-outline">Search</button>
        </form>
      </PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
        <section className="card">
          {user ? (
            <ActionForm action={createPost} className="flex flex-col gap-4">
              <label className="field">Title<input className="input" name="title" required maxLength={120} /></label>
              <label className="field">Message<textarea className="input min-h-32" name="body" required maxLength={2000} /></label>
              <button className="btn-primary">Post it</button>
            </ActionForm>
          ) : (
            <p className="text-sm">Please <Link className="font-bold text-navy-700 underline" href="/login?next=/forum">log in</Link> to post or reply.</p>
          )}
        </section>
        <section className="space-y-3" aria-label="Posts">
          {posts.map((p) => (
            <Link key={p.id} href={`/forum/${p.id}`} className="card block transition hover:border-navy-700">
              <h2 className="font-sans text-base font-bold">{p.title}</h2>
              <p className="mt-1 line-clamp-2 break-words text-sm text-slate-600">{p.body}</p>
              <p className="mt-3 text-xs font-semibold text-slate-500">{p.username} · {formatDate(p.created_at)} · {p.replies} {p.replies === 1 ? "reply" : "replies"}</p>
            </Link>
          ))}
          {!posts.length && <Empty>{q ? "No posts match your search." : "No posts yet. Start the first conversation."}</Empty>}
        </section>
      </div>
    </div>
  );
}
