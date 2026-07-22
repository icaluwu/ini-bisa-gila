"use server";

import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { blogPostInputSchema, idSchema, parseInput } from "@/lib/validation";

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

export async function addBlogPost(formData: {
  title: string;
  excerpt?: string;
  content: string;
  coverImageUrl?: string;
  tags?: string;
  metaTitle?: string;
  metaDescription?: string;
  published: boolean;
}) {
  await requireAdmin();
  const db = getDb();
  const input = parseInput(blogPostInputSchema, formData);
  const baseSlug = slugify(input.title);
  // Ensure slug uniqueness by appending timestamp if needed
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  await db.insert(blogPosts).values({
    title: input.title,
    slug,
    excerpt: input.excerpt || null,
    content: input.content,
    coverImageUrl: input.coverImageUrl || null,
    tags: input.tags || null,
    metaTitle: input.metaTitle || input.title,
    metaDescription: input.metaDescription || input.excerpt || null,
    published: input.published,
    publishedAt: input.published ? new Date() : null,
  });

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
}

export async function editBlogPost(
  id: number,
  formData: {
    title: string;
    excerpt?: string;
    content: string;
    coverImageUrl?: string;
    tags?: string;
    metaTitle?: string;
    metaDescription?: string;
    published: boolean;
  }
) {
  await requireAdmin();
  const db = getDb();
  const postId = parseInput(idSchema, id);
  const input = parseInput(blogPostInputSchema, formData);
  // We can fetch the current post to check if publish state is changing
  const [current] = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  
  let publishedAt = current?.publishedAt;
  if (input.published && !current?.published) {
    publishedAt = new Date();
  } else if (!input.published) {
    publishedAt = null;
  }

  await db
    .update(blogPosts)
    .set({
      title: input.title,
      excerpt: input.excerpt || null,
      content: input.content,
      coverImageUrl: input.coverImageUrl || null,
      tags: input.tags || null,
      metaTitle: input.metaTitle || input.title,
      metaDescription: input.metaDescription || input.excerpt || null,
      published: input.published,
      publishedAt,
      updatedAt: new Date(),
    })
    .where(eq(blogPosts.id, postId));

  revalidatePath("/");
  revalidatePath("/blog");
  if (current) {
    revalidatePath(`/blog/${current.slug}`);
  }
}

export async function deleteBlogPost(id: number) {
  await requireAdmin();
  const db = getDb();
  const postId = parseInput(idSchema, id);
  const [current] = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  await db.delete(blogPosts).where(eq(blogPosts.id, postId));
  
  revalidatePath("/");
  revalidatePath("/blog");
  if (current) {
    revalidatePath(`/blog/${current.slug}`);
  }
}
