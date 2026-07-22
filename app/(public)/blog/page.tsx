import Link from "next/link";
import Image from "next/image";
import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { FileText, Calendar, Tag } from "lucide-react";

export const revalidate = 60;

export const metadata = {
  title: "Blog",
  description: "Technical articles, notes, and tutorials written by Ical.",
};

export default async function BlogPage() {
  const db = getDb();
  const publishedPosts = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.published, true))
    .orderBy(desc(blogPosts.publishedAt));

  return (
    <div className="flex flex-col gap-12 py-12 px-4 md:px-8 max-w-4xl mx-auto">
      <div data-motion="hero" className="border-b-4 border-foreground pb-4">
        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight uppercase">
          My <span className="text-primary">Blog</span>
        </h1>
      </div>

      {publishedPosts.length === 0 ? (
        <div className="neo-card p-12 text-center flex flex-col items-center justify-center gap-3">
          <FileText className="h-12 w-12 text-foreground/50" />
          <h2 className="text-2xl font-heading font-black">No articles published yet.</h2>
          <p className="text-foreground/75">Articles and tutorials are currently being written. Stay tuned!</p>
        </div>
      ) : (
        <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {publishedPosts.map((post) => (
            <article key={post.id} data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-4">
              {post.coverImageUrl && (
                <div className="relative border-2 border-foreground rounded-lg overflow-hidden aspect-video shadow-[2px_2px_0px_0px_rgba(26,26,29,1)]">
                  <Image
                    src={post.coverImageUrl}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform hover:scale-105"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2 flex-grow">
                <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/60 font-bold">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""}
                  </span>
                  {post.tags && (
                    <span className="flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5" />
                      {post.tags.split(",")[0]}
                    </span>
                  )}
                </div>

                <Link href={`/blog/${post.slug}`}>
                  <h2 className="text-2xl font-heading font-black leading-snug hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h2>
                </Link>

                {post.excerpt && (
                  <p className="text-sm text-foreground/80 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                )}
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="neo-btn-secondary text-sm py-2 text-center font-bold block"
              >
                Read Article
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
