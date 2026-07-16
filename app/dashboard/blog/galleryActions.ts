"use server";

import { db } from "@/db";
import { galleryImages } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import path from "path";
import fs from "fs/promises";
import { del } from "@vercel/blob";

export async function getGalleryImages() {
  try {
    return await db.select().from(galleryImages).orderBy(desc(galleryImages.createdAt));
  } catch (error) {
    console.error("Failed to fetch gallery images:", error);
    throw new Error("Failed to fetch gallery images.");
  }
}

export async function addGalleryImage(data: {
  url: string;
  title: string;
  fileSize: number;
}) {
  try {
    const [newImg] = await db
      .insert(galleryImages)
      .values({
        url: data.url,
        title: data.title,
        fileSize: data.fileSize,
      })
      .returning();
    
    revalidatePath("/dashboard/blog");
    return newImg;
  } catch (error) {
    console.error("Failed to add gallery image:", error);
    throw new Error("Failed to upload image.");
  }
}

export async function updateGalleryImage(id: number, title: string) {
  try {
    await db
      .update(galleryImages)
      .set({ title })
      .where(eq(galleryImages.id, id));
    
    revalidatePath("/dashboard/blog");
  } catch (error) {
    console.error("Failed to update gallery image:", error);
    throw new Error("Failed to update image details.");
  }
}

export async function deleteGalleryImage(id: number) {
  try {
    // Get image record first so we can delete the physical file
    const [img] = await db
      .select()
      .from(galleryImages)
      .where(eq(galleryImages.id, id))
      .limit(1);

    // Delete from database
    await db.delete(galleryImages).where(eq(galleryImages.id, id));

    if (img?.url) {
      if (img.url.startsWith("/uploads/")) {
        // Delete local physical file if it's a local upload
        const filename = path.basename(img.url);
        const filePath = path.join(process.cwd(), "public", "uploads", filename);
        try {
          await fs.unlink(filePath);
        } catch {
          // File may not exist (e.g. old base64 records), ignore silently
          console.warn(`Could not delete file: ${filePath}`);
        }
      } else if (process.env.BLOB_READ_WRITE_TOKEN) {
        // Delete from Vercel Blob if token is available
        try {
          await del(img.url);
        } catch (err) {
          console.error("Failed to delete blob from Vercel:", err);
        }
      }
    }

    revalidatePath("/dashboard/blog");
  } catch (error) {
    console.error("Failed to delete gallery image:", error);
    throw new Error("Failed to delete image.");
  }
}
