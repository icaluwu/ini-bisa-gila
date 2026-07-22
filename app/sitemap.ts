import { MetadataRoute } from "next";
import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: Array<{ slug: string; updatedAt: Date | null }> = [];
  try {
    const db = getDb();
    posts = await db
      .select({ slug: blogPosts.slug, updatedAt: blogPosts.updatedAt })
      .from(blogPosts)
      .where(eq(blogPosts.published, true));
  } catch (error) {
    console.error("Sitemap generation database error:", error);
  }

  const blogEntries = posts.map((post) => ({
    url: `https://icaluwu.site/blog/${post.slug}`,
    lastModified: post.updatedAt || new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    { url: "https://icaluwu.site", lastModified: new Date(), priority: 1 },
    { url: "https://icaluwu.site/about", lastModified: new Date(), priority: 0.8 },
    { url: "https://icaluwu.site/experience", lastModified: new Date(), priority: 0.8 },
    { url: "https://icaluwu.site/certificate", lastModified: new Date(), priority: 0.7 },
    { url: "https://icaluwu.site/blog", lastModified: new Date(), priority: 0.8 },
    { url: "https://icaluwu.site/contact", lastModified: new Date(), priority: 0.6 },
    ...blogEntries,
  ];
}
