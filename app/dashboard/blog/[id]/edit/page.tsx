import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import BlogForm from "../../BlogForm";

interface EditBlogPostPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditBlogPostPage({ params }: EditBlogPostPageProps) {
  const db = getDb();
  const { id } = await params;
  const [post] = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.id, parseInt(id)))
    .limit(1);

  if (!post) {
    notFound();
  }

  return <BlogForm editMode={true} initialData={JSON.parse(JSON.stringify(post))} />;
}
