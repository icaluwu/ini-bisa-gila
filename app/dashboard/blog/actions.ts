"use server";

import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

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
  const baseSlug = slugify(formData.title);
  // Ensure slug uniqueness by appending timestamp if needed
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  await db.insert(blogPosts).values({
    title: formData.title,
    slug,
    excerpt: formData.excerpt || null,
    content: formData.content,
    coverImageUrl: formData.coverImageUrl || null,
    tags: formData.tags || null,
    metaTitle: formData.metaTitle || formData.title,
    metaDescription: formData.metaDescription || formData.excerpt || null,
    published: formData.published,
    publishedAt: formData.published ? new Date() : null,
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
  // We can fetch the current post to check if publish state is changing
  const [current] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  
  let publishedAt = current?.publishedAt;
  if (formData.published && !current?.published) {
    publishedAt = new Date();
  } else if (!formData.published) {
    publishedAt = null;
  }

  await db
    .update(blogPosts)
    .set({
      title: formData.title,
      excerpt: formData.excerpt || null,
      content: formData.content,
      coverImageUrl: formData.coverImageUrl || null,
      tags: formData.tags || null,
      metaTitle: formData.metaTitle || formData.title,
      metaDescription: formData.metaDescription || formData.excerpt || null,
      published: formData.published,
      publishedAt,
      updatedAt: new Date(),
    })
    .where(eq(blogPosts.id, id));

  revalidatePath("/");
  revalidatePath("/blog");
  if (current) {
    revalidatePath(`/blog/${current.slug}`);
  }
}

export async function deleteBlogPost(id: number) {
  const [current] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
  
  revalidatePath("/");
  revalidatePath("/blog");
  if (current) {
    revalidatePath(`/blog/${current.slug}`);
  }
}
