import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, ArrowLeft, Tag } from "lucide-react";
import { renderSafeMarkdown } from "@/lib/markdown";

export const revalidate = 3600; // Cache for 1 hour

export async function generateStaticParams() {
  const db = getDb();
  const posts = await db
    .select({ slug: blogPosts.slug })
    .from(blogPosts)
    .where(eq(blogPosts.published, true));

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const db = getDb();
  const { slug } = await params;
  const [post] = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.slug, slug))
    .limit(1);

  if (!post) {
    return {
      title: "Not Found",
    };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const db = getDb();
  const { slug } = await params;
  const [post] = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.slug, slug))
    .limit(1);

  if (!post || !post.published) {
    notFound();
  }

  const safeContent = post.content ? renderSafeMarkdown(post.content) : "";

  return (
    <article data-reading-article className="flex flex-col gap-8 py-12 px-4 md:px-8 max-w-3xl mx-auto">
      <div className="reading-progress-track" aria-hidden="true">
        <span data-motion="reading-progress" className="reading-progress-bar" />
      </div>
      <div data-motion="hero">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 font-bold hover:text-primary transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Articles</span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-foreground/60 mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""}
          </span>
          {post.tags && (
            <span className="flex items-center gap-1.5 bg-accent/20 border-2 border-foreground px-2 py-0.5 rounded text-foreground">
              <Tag className="h-3 w-3" />
              <span>{post.tags}</span>
            </span>
          )}
        </div>

        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight leading-tight mb-4">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="text-xl font-medium text-foreground/80 leading-relaxed border-l-4 border-primary pl-4 my-6">
            {post.excerpt}
          </p>
        )}
      </div>

      {post.coverImageUrl && (
        <div data-motion="reveal" data-motion-card className="motion-card relative border-4 border-foreground rounded-xl aspect-video overflow-hidden shadow-[6px_6px_0px_0px_rgba(26,26,29,1)]">
          <Image
            src={post.coverImageUrl}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Blog Content */}
      <div
        data-motion="reveal"
        className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-black prose-a:text-secondary prose-strong:text-foreground/90 font-medium leading-relaxed pt-4 border-t border-foreground/10"
        dangerouslySetInnerHTML={{ __html: safeContent }}
      />
    </article>
  );
}
