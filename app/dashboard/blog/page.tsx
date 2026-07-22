import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { desc } from "drizzle-orm";
import Link from "next/link";
import DeleteButton from "./DeleteButton";
import { Plus, Edit3, Eye } from "lucide-react";

export const revalidate = 0;

export default async function BlogDashboard() {
  const db = getDb();
  const posts = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between border-b-2 border-foreground pb-4">
        <div>
          <h1 className="text-3xl font-heading font-black uppercase">Blog Post Manager</h1>
          <p className="text-sm text-foreground/60">Publish and manage technical articles and notes.</p>
        </div>
        <Link
          href="/dashboard/blog/new"
          className="neo-btn-primary px-4 py-2 text-sm flex items-center gap-1.5 font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>New Post</span>
        </Link>
      </div>

      <div className="neo-card p-6 bg-muted">
        <h2 className="text-xl font-heading font-black mb-4">All Posts</h2>
        {posts.length === 0 ? (
          <div className="p-8 text-center text-foreground/60 font-bold bg-background border border-foreground/15 rounded">
            No posts found. Create your first post!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-foreground/30 text-xs uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Published At</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/10 text-sm font-medium">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-background/40">
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className="font-heading font-black text-base line-clamp-1">{post.title}</span>
                        <span className="text-xs text-foreground/50">/{post.slug}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-bold border-2 border-foreground shadow-[1px_1px_0px_0px_rgba(26,26,29,1)] ${
                          post.published ? "bg-accent text-foreground" : "bg-muted text-foreground/50"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-foreground/60">
                      {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "-"}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {post.published && (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="neo-btn-accent text-xs px-2.5 py-1 flex items-center gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>
                        )}
                        <Link
                          href={`/dashboard/blog/${post.id}/edit`}
                          className="neo-btn-secondary text-xs px-2.5 py-1 flex items-center gap-1"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>
                        <DeleteButton id={post.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
