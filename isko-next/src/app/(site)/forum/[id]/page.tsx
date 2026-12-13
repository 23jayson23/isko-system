import Link from "next/link";
import { notFound } from "next/navigation";
import { addComment, deleteComment, deletePost } from "@/actions/forum";
import { ActionForm } from "@/components/action-form";
import { getUser } from "@/lib/auth";
import { formatDate } from "@/lib/constants";
import { all, get } from "@/lib/db";

type Entry = { id: number; title: string; body: string; created_at: string; username: string };

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const post = await get<Entry>("SELECT p.*, u.username FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?", id);
  if (!post) notFound();
  const user = await getUser();
  const replies = await all<Entry>("SELECT c.*, u.username FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.id", id);

  return (
    <div className="shell max-w-3xl space-y-4 pt-10">
      <Link href="/forum" className="text-sm font-semibold text-navy-700 hover:underline">← Back to forum</Link>
      <article className="card">
        <h1 className="break-words font-sans text-2xl font-bold">{post.title}</h1>
        <p className="mt-1 text-xs font-semibold text-slate-500">{post.username} · {formatDate(post.created_at)}</p>
        <p className="mt-4 whitespace-pre-line break-words leading-7">{post.body}</p>
        {user?.role === "admin" && (
          <ActionForm action={deletePost} confirm="Remove this post and its replies?" className="mt-4">
            <input type="hidden" name="id" value={post.id} /><button className="btn-danger">Remove post</button>
          </ActionForm>
        )}
      </article>

      {replies.map((r) => (
        <article key={r.id} className="card ml-4 sm:ml-10">
          <p className="text-xs font-semibold text-slate-500">{r.username} · {formatDate(r.created_at)}</p>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-6">{r.body}</p>
          {user?.role === "admin" && (
            <ActionForm action={deleteComment} confirm="Remove this reply?" className="mt-3">
              <input type="hidden" name="id" value={r.id} /><button className="btn-danger px-3 py-1">Remove</button>
            </ActionForm>
          )}
        </article>
      ))}

      {user ? (
        <ActionForm action={addComment} resetOnSuccess className="card flex flex-col gap-3">
          <input type="hidden" name="post_id" value={post.id} />
          <label className="field">Your reply<textarea className="input min-h-24" name="body" required maxLength={1000} /></label>
          <button className="btn-primary self-start">Reply</button>
        </ActionForm>
      ) : (
        <p className="text-sm">Please <Link className="font-bold text-navy-700 underline" href={`/login?next=/forum/${post.id}`}>log in</Link> to reply.</p>
      )}
    </div>
  );
}
